-- PROTO // TYPE — рекорды каждого уровня отдельно (доска уровня на заставке и место в мире в итогах уровня).
-- Выполнить один раз в SQL Editor того же проекта, где уже выполнен leaderboard.sql. До этого игра пишет рекорды
-- уровней только в браузер, а общую доску уровня не показывает.
-- Строка уходит на конце каждого уровня: и в забеге с начала, и когда уровень выбран на заставке.

create table if not exists public.level_scores (
  id         bigint generated always as identity primary key,
  lvl        text        not null check (lvl in ('particles', 'quarks', 'nuclei', 'stars', 'atoms', 'molecules', 'organics', 'rna')),
  name       text        not null check (char_length(name) between 1 and 24 and name !~ '[<>]'),
  score      integer     not null check (score between 0 and 200000), -- очки уровня (шаги, ★, бонус за уровень)
  secs       integer     check (secs between 0 and 36000),             -- часы уровня, с (на ускорении «Частиц» быстрее стены)
  stars      smallint    check (stars between 0 and 8),                -- взятые испытания ★ (в «Частицах» до 8: 4 эпохи по 2)
  v          integer     not null default 1,                           -- версия правил игры (ONLINE.v в js/online.js)
  created_at timestamptz not null default now()
);
create index if not exists level_scores_lvl_score on public.level_scores (lvl, v, score desc);

alter table public.level_scores enable row level security;
drop policy if exists "read all" on public.level_scores;
create policy "read all" on public.level_scores for select to anon using (true);
drop policy if exists "insert fresh" on public.level_scores;
create policy "insert fresh" on public.level_scores for insert to anon with check (created_at > now() - interval '1 minute');
-- update / delete: политик нет — значит, запрещено

-- не чаще 6 уровней в минуту под одним именем (уровень длится минуты; это от случайного спама)
create or replace function public.level_scores_rate() returns trigger language plpgsql as $$
begin
  if (select count(*) from public.level_scores where lower(name) = lower(new.name) and created_at > now() - interval '1 minute') >= 6 then
    raise exception 'too many scores';
  end if;
  return new;
end $$;
drop trigger if exists level_scores_rate on public.level_scores;
create trigger level_scores_rate before insert on public.level_scores for each row execute function public.level_scores_rate();

-- лучший результат каждого игрока на каждом уровне — это и показывает игра
create or replace view public.level_best with (security_invoker = true) as
  select distinct on (lvl, v, lower(name)) lvl, v, name, score, secs, stars, created_at
  from public.level_scores
  order by lvl, v, lower(name), score desc, created_at;
grant select on public.level_best to anon;
notify pgrst, 'reload schema'; -- чтобы REST сразу увидел таблицу
