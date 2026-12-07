-- PROTO // TYPE — урок 272 (REVIEW_NEON_9 в2, в9): «Частицы» дают до 8 ★ (4 эпохи по 2), а таблица принимала до 6 —
-- лучший результат уровня база отвергала (HTTP 400). Часы уровня на ускорении «Частиц» идут быстрее стены: предел 7200 с
-- мал. Выполнить один раз в SQL Editor того же проекта, где выполнен level_scores.sql.
alter table public.level_scores drop constraint if exists level_scores_stars_check;
alter table public.level_scores add constraint level_scores_stars_check check (stars between 0 and 8);
alter table public.level_scores drop constraint if exists level_scores_secs_check;
alter table public.level_scores add constraint level_scores_secs_check check (secs between 0 and 36000);
notify pgrst, 'reload schema';
