// Телефон (REVIEW_NEON_6 §4 п. 10, тема Е; урок 133): у кнопок лавки на узком экране остаётся название и есть title;
// «Нуклеосинтез» — обычная кнопка с описанием (не sec и не «для задания»); сводка законов #uni встаёт над строками уровня
// над лавкой; «Мир РНК» на сенсоре: коснулся матрицы — свойства видны O_PIN с, текст «Коснись», не «Наведи».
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
  for (const f of ['s0_quarks', 's1_nuclei', 's3_molecules', 's4_organics', 's5_rna', 's_particles']) assert.match(src(`js/${f}.js`), /class="res [^`]*" title="\$\{/, f);
});

test('«Ядра»: «Нуклеосинтез» — обычная кнопка с ключом, описанием и title, без «для задания»', () => {
  const g = toStage('nuclei');
  const h = g.ev(`(() => { const S = G.stage; S.seen.add('2,2'); const el = { style: {}, _h: '', innerHTML: '' }; S.renderShop(el); return el.innerHTML; })()`);
  assert.match(h, /data-k="syn"/);
  assert.match(h, /title="Нуклеосинтез: ядра сливаются сами/);
  assert.ok(!/class="res sec/.test(h) && !/class="res pri/.test(h), h.slice(0, 120));
  assert.ok(!/для задания/.test(h));
});

test('#uni — над строками уровня над лавкой (до двух рядов), а не впритык к лавке', () => {
  assert.match(src('js/core.js'), /sh\.getBoundingClientRect\(\)\.top \+ 14 \+ rh\)/);
});

test('«Мир РНК» на сенсоре: коснулся матрицы — свойства держатся O_PIN с; текст «Коснись матрицы»', () => {
  const g = toStage('rna', { touch: true });
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; S.ch = []; const c = S.newChain(['A', 'G', 'C', 'U', 'G'], cam.x, cam.y, 0, true, 0); c.age = 9;
    c.held = true; S.draw(1); const a = !!S.hov && S.hov.c === c;
    c.held = false; mouse.idle = true; S.draw(1); const b = !!S.hov && S.hov.c === c;
    G.T += O_PIN + .1; S.draw(1); const z = !S.hov;
    return JSON.stringify({ a, b, z }); })()`));
  assert.deepEqual(r, { a: true, b: true, z: true });
  assert.match(src('js/s5_rna.js'), /isTouch\(\) \? 'Коснись матрицы' : 'Наведи на матрицу'/);
});
