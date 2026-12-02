-- PROTO // TYPE — правка телеметрии 30.11: пустые step и lt (до старта забега) записывались как 99 и 100000
-- (least / greatest в Postgres пропускают null). Выполнить один раз, если events.sql уже выполнен; в events.sql правка уже есть.

-- число из JSON или null (кривое поле не валит всю пачку)
create or replace function public.tel_num(x jsonb) returns double precision language sql immutable as $$
  select case when jsonb_typeof(x) = 'number' then x::text::double precision end $$;
-- число в пределах; null остаётся null (least / greatest в Postgres null пропускают и вернули бы границу)
create or replace function public.tel_clamp(x double precision, lo double precision, hi double precision) returns double precision
language sql immutable as $$ select case when x is null then null else greatest(lo, least(hi, x)) end $$;

-- пачка событий: s = { sid, pid, ver, tag }, evs = [{ n, ms, ev, lvl, step, lt, d }]; вернёт, сколько записано
create or replace function public.tel(s jsonb, evs jsonb) returns integer
language plpgsql security definer set search_path = public as $$
declare k integer; have integer; v_sid text := s->>'sid';
begin
  if jsonb_typeof(evs) <> 'array' or v_sid is null or v_sid !~ '^[A-Za-z0-9_-]{8,40}$' then return 0; end if;
  select count(*) into have from public.events e where e.sid = v_sid;
  if have >= 20000 then return 0; end if;
  insert into public.events (sid, pid, ver, tag, n, ms, ev, lvl, step, lt, d)
  select v_sid, left(coalesce(s->>'pid', ''), 40), left(s->>'ver', 16), left(s->>'tag', 32),
    greatest(0, least(2000000000, coalesce(tel_num(e->'n'), 0)))::integer,
    tel_clamp(tel_num(e->'ms'), 0, 2000000000)::integer,
    e->>'ev',
    case when e->>'lvl' in ('particles', 'quarks', 'nuclei', 'stars', 'atoms', 'molecules', 'organics', 'rna') then e->>'lvl' end,
    tel_clamp(tel_num(e->'step'), -1, 99)::smallint,
    tel_clamp(tel_num(e->'lt'), -1, 100000)::real,
    case when jsonb_typeof(e->'d') = 'object' and pg_column_size(e->'d') <= 4096 then e->'d'
         when e->'d' is null then null else '{"big": true}'::jsonb end
  from jsonb_array_elements(evs) with ordinality as x(e, i)
  where i <= least(200, 20000 - have) and coalesce(e->>'ev', '') ~ '^[a-z][a-z0-9_]{0,23}$';
  get diagnostics k = row_count;
  return k;
end $$;

-- уже записанное: границы вместо пустых — обратно в null
update public.events set step = null where step = 99;
update public.events set lt = null where lt = 100000;
