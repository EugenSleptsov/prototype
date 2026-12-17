// Пустота на сенсоре (REVIEW_NEON_6 «Частицы» №1, урок 126): подсказка не зовёт держать ◉, которой нет.
// (школы жестов нет с урока 318: её тест на сенсоре убран)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('пустота на сенсоре: подсказка — «коснись и держи», без ◉', () => {
  const src = readFileSync(new URL('../js/s_particles.js', import.meta.url), 'utf8');
  assert.match(src, /коснись и держи, чтобы тронуть поле/);
  assert.doesNotMatch(src, /держать ◉: тронуть поле/);
});
