// Лестница «как» в ядре (REVIEW_NEON_6 §4 п. 9, тема Б; урок 132): ключ шага — k, если заголовок живой; у финалов, пока
// идут, wait; таймер сбрасывает любой новый рост (упал и снова вырос — тоже); pr у «Фосфат и сера» и «Достроить копию»;
// «Дождаться тепла» — wait; у шагов «Ядер» hx, пауза не повторяет карточку.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const toStage = (key, seed = 3) => {
  const g = loadGame({ mol0: true, had0: true, seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  for (let i = 0; i < 9 && g.ev('G.stage.key') !== key; i++) g.ev('advance(); G.trans = 99');
  g.step(120); g.ev('Cine.clear(); Spot.clear()');
  return g;
};

test('ключ шага: k вместо живого заголовка; без k — заголовок без цифр', () => {
  const g = loadGame({ mol0: true, had0: true, seed: 1 });
  assert.equal(g.ev(`stepKey({ k: 'Серия', t: 'Серия ×3: +12 ✦, осталось 9 с', s: '', d: false })`), 'step:Серия');
  assert.equal(g.ev(`stepKey({ t: 'Поймать 20 γ', s: '', d: false })`), 'step:Поймать # γ');
});

test('таймер: упало и снова выросло — сброс; падение само — не сброс; новый ключ — сброс', () => {
  const g = loadGame({ mol0: true, had0: true, seed: 1 });
  const r = JSON.parse(g.ev(`(() => { const tk = {}, c = p => ({ t: 'шаг', s: '', d: false, p: [p, 5] }), out = [];
    G.T = 100; taskStuck(tk, 0, c(3)); G.T = 110; out.push(taskStuck(tk, 0, c(3)));
    out.push(taskStuck(tk, 0, c(1)));           // упало — не сброс
    G.T = 112; out.push(taskStuck(tk, 0, c(2))); // выросло после падения — сброс
    G.T = 120; out.push(taskStuck(tk, 0, { k: 'другой', t: 'шаг 7', s: '', d: false, p: [2, 5] })); // ключ сменился — сброс
    return JSON.stringify(out); })()`));
  assert.deepEqual(r, [10, 10, 0, 0]);
});

test('«Адроны»: «Серия» и «Заказ», пока идут, — wait; время вышло («хотя бы одно») — лестница снова', () => {
  const g = toStage('quarks');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage, f = k => S.steps().find(s => s.k === k), out = {};
    S.sr.st = 1; S.sr.t = 1; out.sr1 = f('Серия').wait; S.sr.t = SR_T + 1; out.sr2 = f('Серия').wait;
    S.or.st = 1; S.or.t = 1; out.or1 = f('Заказ').wait; S.or.t = OR_T + 1; out.or2 = f('Заказ').wait;
    return JSON.stringify(out); })()`));
  assert.deepEqual(r, { sr1: true, sr2: false, or1: true, or2: false });
});

test('«Частицы»: финалы с ключом; «Ливень», «Белое», «Хиггс», «Каскад» в бою — wait', () => {
  const g = loadGame({ mol0: true, had0: true, seed: 3 });
  g.ev(PREP.start);
  const r = JSON.parse(g.ev(`(() => { const S = G.stage, out = {}; S.school = false;
    S.ep = 0; S.fc.st = 1; S.wh.st = 1; S.wh.t = 1; let L = S.steps(); out.fc = L.find(s => s.k === 'Ливень').wait; out.wh = L.find(s => s.k === 'Белое').wait; out.bar = !!L.find(s => s.k === 'Ложный вакуум');
    S.ep = 1; S.hg.st = 1; S.hg.t = 1; out.frt = S.steps().find(s => s.k === 'Хиггс').wait;
    S.ep = 2; S.cs.st = 1; S.cs.t = 1; out.cs = S.steps().find(s => s.k === 'Каскад').wait;
    return JSON.stringify(out); })()`));
  assert.deepEqual(r, { fc: true, wh: true, bar: true, frt: true, cs: true });
});

test('«Молекулы»: финал «Первичный бульон» растёт по pr; «Мир РНК»: копия — pr, тепло — wait', () => {
  const m = toStage('molecules');
  const pr = m.ev(`(() => { const S = G.stage; const f = () => S.steps().find(s => s.t.startsWith('Первичный бульон')).pr; const a = f(); S.soupList.push({ f: PHOS }); return [a, f()]; })()`);
  assert.equal(pr[1], pr[0] + 1);
  const r = toStage('rna');
  const st = JSON.parse(r.ev(`JSON.stringify(G.stage.steps().map(s => ({ t: s.t, pr: s.pr, wait: !!s.wait })))`));
  const dup = st.find(s => /Достроить копию/.test(s.t)), heat = st.find(s => /Дождаться тепла/.test(s.t));
  assert.equal(typeof dup.pr, 'number'); assert.equal(heat.wait, true);
});

test('«Ядра»: у шагов hx — пауза «Как выполнить» не повторяет строку карточки', () => {
  const g = toStage('nuclei');
  const L = JSON.parse(g.ev(`JSON.stringify(G.stage.steps().map(s => ({ t: s.t, h: s.h, hx: s.hx })))`));
  for (const s of L) { assert.ok(s.hx && s.hx !== s.h && s.hx.length > s.h.length, s.t); assert.ok(!/справа|внизу|—/.test(s.hx), s.hx); }
});
