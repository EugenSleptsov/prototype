-- PROTO // TYPE — телеметрия игры: анонимные события для разбора (где застревают, сколько держат паузу, кто пропускает
-- обучение, сколько кадров в секунду на телефоне). Выполнить один раз в SQL Editor того же проекта, где leaderboard.sql.
-- До этого игра копит события в памяти и молча их теряет: игре это не мешает.
--
-- Что уходит (js/online.js, Tel): случайный id браузера (pid, не имя), id открытия страницы (sid), сборка игры (ver),
-- номер события в сессии, миллисекунды от открытия, имя события, уровень, шаг задания, часы уровня и данные события (d).
-- Имени игрока, адреса и точного устройства в событиях нет. Метка живого теста (tag) — из ссылки ?pt=метка.
--
-- Запись — только функцией tel(): она режет пачку до 200 событий, проверяет поля и не пускает больше 20 000 событий
-- на одну сессию. Прямой записи в таблицу нет. Читать можно всё (данные анонимные): игра не читает, читаем мы при разборе.
-- Готовые сводки — представления tel_* в конце файла.

create table if not exists public.events (
  id    bigint generated always as identity primary key,
  at    timestamptz not null default now(),
  sid   text        not null,          -- открытие страницы (сессия)
  pid   text        not null,          -- браузер (случайный id в localStorage, не имя)
  ver   text,                          -- сборка игры, 0.N.0
  tag   text,                          -- метка живого теста (?pt=…)
  n     integer     not null,          -- номер события в сессии
  ms    integer,                       -- мс от открытия страницы
  ev    text        not null,          -- что случилось
  lvl   text,                          -- уровень (ключ)
  step  smallint,                      -- текущий шаг задания (с 0), null — задания нет
  lt    real,                          -- часы уровня, с
  d     jsonb                          -- данные события
);
create index if not exists events_ev on public.events (ev, at);
create index if not exists events_sid on public.events (sid, n);
create index if not exists events_lvl on public.events (lvl, step);

alter table public.events enable row level security;
drop policy if exists "read all" on public.events;
create policy "read all" on public.events for select to anon using (true);
-- insert / update / delete: политик нет — напрямую нельзя, только через tel()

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
revoke all on function public.tel(jsonb, jsonb) from public;
grant execute on function public.tel(jsonb, jsonb) to anon, authenticated;
grant select on public.events to anon;

-- ================= сводки для разбора =================
-- Время на шаге (on) — секунды игры от прошлого шага или от начала уровня; паузы, меню и кодекс не считаются.

-- воронка уровней: сколько браузеров вошло, дошло до конца, прошло; медиана часов уровня
create or replace view public.tel_funnel as
  select lvl,
    count(distinct pid) filter (where ev = 'level') as entered,
    count(distinct pid) filter (where ev = 'level_end') as ended,
    count(distinct pid) filter (where ev = 'level_end' and (d->>'won')::boolean) as won,
    percentile_cont(.5) within group (order by tel_num(d->'secs')) filter (where ev = 'level_end') as secs_med
  from public.events where lvl is not null and ev in ('level', 'level_end')
  group by lvl;

-- шаги задания: сколько раз сделан, сколько секунд на нём (медиана, 75-й и 90-й процентили), сколько раз помогала лестница «как»
create or replace view public.tel_steps as
  with done as (
    select lvl, (d->>'i')::int as i, d->>'t' as title, tel_num(d->'on') as on_s from public.events where ev = 'step'),
  help as (
    select lvl, step as i, count(*) filter (where ev = 'help1') as help1, count(*) filter (where ev = 'help2') as help2
    from public.events where ev in ('help1', 'help2') group by lvl, step)
  select d.lvl, d.i, d.title, count(*) as done,
    round(percentile_cont(.5) within group (order by d.on_s)::numeric, 1) as on_med,
    round(percentile_cont(.75) within group (order by d.on_s)::numeric, 1) as on_p75,
    round(percentile_cont(.9) within group (order by d.on_s)::numeric, 1) as on_p90,
    coalesce(max(h.help1), 0) as help1, coalesce(max(h.help2), 0) as help2
  from done d left join help h on h.lvl = d.lvl and h.i = d.i
  group by d.lvl, d.i, d.title;

-- где бросают: последнее событие каждой сессии (кроме сессий, дошедших до конца забега)
create or replace view public.tel_quit as
  with last as (
    select distinct on (sid) sid, lvl, step, ev, lt from public.events order by sid, n desc)
  select lvl, step, count(*) as sessions, round(avg(lt)::numeric, 1) as lt_avg
  from last where ev <> 'run_end' and lvl is not null
  group by lvl, step;

-- стоп-кадры и кадры-паузы: сколько показано, сколько держат (медиана), доля снятых быстрее 1,5 с (не прочли)
create or replace view public.tel_pauses as
  select ev, lvl, d->>'k' as k, count(*) as shown,
    round(percentile_cont(.5) within group (order by tel_num(d->'held'))::numeric, 1) as held_med,
    round(avg((tel_num(d->'held') < 1.5)::int)::numeric, 2) as fast_share
  from public.events where ev in ('spot', 'cine')
  group by ev, lvl, d->>'k';

-- школа жестов: пройдена или пропущена, на каком жесте
create or replace view public.tel_school as
  select (d->>'done')::boolean as done, d->>'k' as at_gesture, count(*) as n, count(distinct pid) as players
  from public.events where ev = 'school_end'
  group by 1, 2;

-- подсказки и показы курсором: какие сработали за забег
create or replace view public.tel_tips as
  select lvl, d->>'k' as k, count(*) as shown, count(distinct pid) as players
  from public.events where ev = 'tip' group by lvl, d->>'k';

-- ошибки игры
create or replace view public.tel_errors as
  select ver, d->>'m' as message, d->>'at' as at_line, count(*) as n, max(at) as last_at
  from public.events where ev = 'error' group by ver, d->>'m', d->>'at';

-- кадры в секунду по уровню и классу устройства (телефон по userAgent, сенсор)
create or replace view public.tel_perf as
  select e.lvl, coalesce(o.d->>'mob', 'false') as mobile,
    count(*) as levels,
    round(percentile_cont(.5) within group (order by tel_num(e.d->'fps'))::numeric, 1) as fps_med,
    round(percentile_cont(.1) within group (order by tel_num(e.d->'fps'))::numeric, 1) as fps_p10,
    round(avg(tel_num(e.d->'slow'))::numeric, 3) as slow_share
  from public.events e left join lateral (
    select d from public.events o where o.sid = e.sid and o.ev = 'open' limit 1) o on true
  where e.ev = 'level_end'
  group by e.lvl, 2;

grant select on public.tel_funnel, public.tel_steps, public.tel_quit, public.tel_pauses, public.tel_school,
  public.tel_tips, public.tel_errors, public.tel_perf to anon;
notify pgrst, 'reload schema'; -- чтобы REST сразу увидел таблицу и функцию
