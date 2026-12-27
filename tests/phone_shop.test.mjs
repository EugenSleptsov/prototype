// Телефон (REVIEW_NEON_6 §4 п. 10, тема Е; урок 133): у кнопок лавки на узком экране остаётся название и есть title; сводка законов #uni встаёт над строками уровня
// над лавкой (тест «Коснись матрицы» уровня матриц «Мира РНК» убран с ним в уроке 312).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadGame, PREP } from './harness.mjs';

const src = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const toStage = (key, opt = {}) => {
  const g = loadGame({ seed: 3, ...opt });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  for (let i = 0; i < 9 && g.ev('G.stage.key') !== key; i++) g.ev('advance(); G.trans = 99');
  g.step(120); g.ev('Cine.clear(); Spot.clear()');
  return g;
};

test('узкий экран: название у второстепенных кнопок лавки не прячется; у всех лавок title', () => {
  const html = src('index.html');
  assert.ok(!/#shop button\.sec b\{display:none\}/.test(html), 'sec b не display:none');
  for (const f of ['s1_evo', 's4_organics']) // «Мир РНК» — через Shop.row (core.js); у «Частиц» лавки нет (урок 342)
    assert.match(src(`js/${f}.js`), /class="res [^`]*" title="\$\{/, f);
});

test('#uni — над строками уровня над лавкой (до двух рядов), а не впритык к лавке', () => {
  assert.match(src('js/core.js'), /sh\.getBoundingClientRect\(\)\.top \+ 14 \+ rh\)/);
});

