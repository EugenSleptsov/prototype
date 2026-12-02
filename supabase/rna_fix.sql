-- PROTO // TYPE — уровень 8 «Мир РНК» (02.12): «Органика» стала бульоном нуклеотидов на время, матрицы ушли в уровень 8.
-- Выполнить один раз в SQL Editor проекта (после organics_fix.sql или вместо него: правка включает её). В самих файлах
-- leaderboard_lv.sql, level_scores.sql, events.sql, events_fix1.sql она уже есть.
-- Без неё: строка забега из 8 уровней не проходит проверку lv_plausible (игра шлёт её ещё раз без lv, только суммой);
-- очки уровня «Мир РНК» отбрасываются проверкой lvl; события «Мира РНК» пишутся без уровня.

-- матрица рекордов: очки по уровням — до 8
alter table public.scores drop constraint if exists lv_plausible;
alter table public.scores add constraint lv_plausible check (
  lv is null or (board = 'run' and cardinality(lv) between 1 and 8 and 0 <= all(lv) and 200000 >= all(lv))
);

-- рекорды уровней: «Мир РНК» — тоже уровень
alter table public.level_scores drop constraint if exists level_scores_lvl_check;
alter table public.level_scores add constraint level_scores_lvl_check check (lvl in ('particles', 'quarks', 'nuclei', 'stars', 'atoms', 'molecules', 'organics', 'rna'));

-- телеметрия: события «Мира РНК» — со своим уровнем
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

notify pgrst, 'reload schema';
