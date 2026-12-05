// Правда уровня «Адроны» (урок 183): design/2_hadrons.md — единственное описание «Нити». Числа §12, константы TH_* и ссылки
// сверяет общий design_truth.test.mjs (урок 186); здесь своё «Нити»: имена глав, нового и магазина — те же, что на экране.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadGame, ROOT } from './harness.mjs';

const DOC = fs.readFileSync(path.join(ROOT, 'design/2_hadrons.md'), 'utf8');

test('правда «Адронов»: главы, проверки, новое и магазин названы как на экране', () => {
  const g = loadGame({ seed: 1 });
  const ch = g.ev('Object.values(TH_CH).map(c => c.n)'), news = g.ev('Object.values(TH_NEW).map(s => s.replace(/^[^А-Яа-яЁё]+/, ""))');
  const ups = g.ev('Object.values(TH_UP).map(u => u.name)'), shop = g.ev('Object.entries(TH_SHOP).map(([k, v]) => [thN(+k), v[0], v[1].map(x => TH_UP[x].name)])');
  for (const n of ch) assert.ok(DOC.includes(`«${n}»`), `глава или проверка «${n}»`);
  for (const n of news) assert.ok(DOC.toLowerCase().includes(n.toLowerCase()), `приходит само: ${n}`);
  for (const n of ups) assert.ok(DOC.includes(n), `улучшение: ${n}`);
  for (const [k, c, L] of shop) assert.match(DOC, new RegExp(`^\\| ${k} \\| ${c} \\| ${L.join('.*')}`, 'm'), `магазин главы ${k} (номер на экране, thN)`);
  assert.ok(g.ev('Object.keys(TH_CH).filter(k => Number.isInteger(+k)).length === TH_CHN'), 'глав столько, сколько TH_CHN');
});
