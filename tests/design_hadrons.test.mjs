// Правда уровня «Адроны» (уроки 183, 353): design/2_hadrons.md — единственное описание клубков и правил нити. Числа §13, константы TG_* и
// TH_* и ссылки сверяет общий design_truth.test.mjs (урок 186); здесь своё: имена глав, вызовов и покупок — те же, что на экране.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadGame, ROOT } from './harness.mjs';

const DOC = fs.readFileSync(path.join(ROOT, 'design/2_hadrons.md'), 'utf8');

test('правда «Адронов»: главы, вызовы и покупки названы как на экране, цены и таблица клубков те же', () => {
  const g = loadGame({ seed: 1 }), J = e => JSON.parse(g.ev(`JSON.stringify(${e})`));
  for (const n of J('Object.values(TG_CH).map(c => c.n)')) assert.ok(DOC.includes(`«${n}»`), `глава или вызов «${n}»`);
  for (const [n, c] of J('Object.values(TG_SZ).map(z => [z.n, z.c.join(", ")])')) assert.match(DOC, new RegExp(`\\| «${n}» \\|[^\n]*\\| ${c} \\|`), `покупка «${n}» за ${c}`);
  assert.equal(g.ev('Object.keys(TG_CH).filter(k => Number.isInteger(+k)).length'), g.ev('TG_CHN'), 'глав столько, сколько TG_CHN');
  const rows = [...DOC.matchAll(/^\| \d \|/gm)].length; assert.equal(rows, g.ev('TG.filter(S => !S.side).length'), 'клубков в таблице §5');
});

test('прежние уровни 2 — архивы, и в них это сказано', () => {
  for (const f of ['2_hadrons_thread.md', '2_hadrons_had0.md']) assert.match(fs.readFileSync(path.join(ROOT, 'design', f), 'utf8').slice(0, 600), /\*\*Архив\.\*\*/);
});
