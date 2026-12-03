-- PROTO // TYPE — убрать из таблиц рекордов строки проверочных прогонов (автор 03.12: «Да, готовь SQL»). Выполнить один раз
-- в SQL Editor. Имена сверены с журналами сессий; игроков список не задевает, забеги (board = 'run') не трогает.
-- Предохранитель: если строк не столько, сколько посчитано 03.12 (level_scores 55, scores 39), — ошибка, и ничего не удалено.
do $$
declare
  nm text[] := array[
    'Новичок29', 'Свет1', 'Свет2', 'Свет3', 'Свет4', 'Свет5', 'Свет6', 'Закон1', 'Закон2', 'Итог1',
    'Тест3011', 'Тест218', 'Новичок1',
    'Пауза0112', 'Задержка0112', 'Тест97', 'Тест97б', 'Тест98', 'Тест98б', 'Тест98в', 'Тест100', 'Тест105',
    'Проба112', 'Проба125', 'Проба262', 'Проба263', 'Проба264', 'Проба277', 'Бульон258',
    'Тест131', 'Тест132', 'Тест133', 'Тест134', 'Тест278', 'Pr281',
    'Тест', 'proverka'];
  t0 timestamptz := '2026-12-03 00:00:00+00'; -- новые строки не трогаем
  a integer; b integer;
begin
  delete from public.level_scores where name = any(nm) and created_at < t0;
  get diagnostics a = row_count;
  delete from public.scores where name = any(nm) and board = 'heat' and created_at < t0;
  get diagnostics b = row_count;
  if a <> 55 or b <> 39 then
    raise exception 'Ожидалось 55 и 39 строк, нашлось % и %: ничего не удалено', a, b;
  end if;
  raise notice 'Удалено: level_scores %, scores %', a, b;
end $$;

-- проверка: сколько строк осталось (03.12 ожидалось не меньше 25 и 97)
select 'level_scores' as t, count(*) from public.level_scores union all select 'scores', count(*) from public.scores;
