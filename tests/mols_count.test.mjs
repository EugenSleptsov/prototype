// «Молекулы»: счётчик «Во Вселенной» (Counts, как в «Частицах»): сколько открытых соединений каталога сейчас в мире.
// Без H₂, недостроенное не в счёт, разобрал — минус; столбик слева вверху, на узком экране — под карточкой задания (автор 02.12, урок 122)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toMols(seed = 3) {
  const g = loadGame({ mol0: true, seed, last: 'molecules' });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'molecules') g.ev('advance(); G.trans = 99');
  g.step(120);
  g.ev(`G.stage.tide = () => {}; G.stage.autoChem = () => {}`);
  g.ev(`globalThis.__j = { S: G.stage,
    join(A, ia, B, ib, n = 1) { const S = this.S; for (let a = 0; a < A.atoms[ia].b.length; a++) if (A.atoms[ia].b[a] < 0) for (let b = 0; b < B.atoms[ib].b.length; b++) if (B.atoms[ib].b[b] < 0) if (S.merge(A, ia, a, B, ib, b, 'hand', n)) return A.dead ? B : A; return null; },
    at(el, x = 0) { const m = this.S.newMol(el, P.x + x, P.y + 400); m.age = 2; return m; },
    hs(M, k) { for (let q = 0; q < k; q++) M = this.join(M, 0, this.at('H', 700 + q * 30), 0); return M; } }`);
  return g;
}
const J = (g, e) => JSON.parse(g.ev(`JSON.stringify(${e})`));
const rows = g => J(g, `G.stage.countRows().map(r => [r.sym, r.n])`);

test('счётчик: открытые соединения в мире — числом; H₂ и недостроенное не в счёт; разобрал — минус', () => {
  const g = toMols();
  g.ev(`(() => { const J = __j, S = J.S; for (const m of S.m) m.dead = true; S.m = []; S.found = [];
    J.hs(J.at('O'), 2); J.hs(J.at('O', 40), 2); J.hs(J.at('C', 80), 4); J.hs(J.at('H', 120), 1);
    J.hs(J.at('N', 160), 2); })()`); // 2 H₂O, CH₄, H₂ и недостроенный NH₂
  assert.deepEqual(J(g, 'G.stage.found'), ['H₂O', 'CH₄', 'H₂']);
  assert.deepEqual(rows(g), [['H₂O', 2], ['CH₄', 1]], 'H₂ — нет, NH₂ — не соединение');
  g.ev(`__j.hs(G.stage.m.find(m => !m.dead && m.atoms[0].el === 'N'), 1)`); // достроил аммиак
  assert.deepEqual(rows(g), [['H₂O', 2], ['NH₃', 1], ['CH₄', 1]], 'порядок каталога');
  g.ev(`(() => { const S = G.stage, M = S.m.find(m => !m.dead && m.atoms.length === 3 && m.atoms.some(a => a.el === 'O')); S.splitBond(M, 0); })()`);
  assert.deepEqual(rows(g), [['H₂O', 1], ['NH₃', 1], ['CH₄', 1]], 'разобрал воду — минус');
  // цвет — главного тяжёлого атома, осветлённый
  assert.deepEqual(J(g, `G.stage.countRows().map(r => r.c.map(Math.round))`), [[247, 153, 148], [159, 181, 255], [167, 167, 173]]);
});

test('счётчик: открыто больше M_CNT — остаются те, что есть в мире', () => {
  const g = toMols();
  g.ev(`(() => { const S = G.stage; for (const m of S.m) m.dead = true; S.m = []; S.found = COMP.map(x => x.f); __j.hs(__j.at('O'), 2); })()`);
  // HPO₃ и H₂S — первыми и всегда (их ждёт шаг «Фосфат и сера», урок 128), прочие — только те, что в мире
  assert.deepEqual(rows(g).slice(2), [['H₂O', 1]]);
  assert.deepEqual(rows(g).slice(0, 2).map(r => r[0]).sort(), ['HPO₃', 'H₂S'].sort());
  g.ev(`G.stage.found = COMP.slice(0, 6).map(x => x.f)`);
  assert.deepEqual(rows(g).map(r => r[0]), ['H₂O', 'NH₃', 'CH₄', 'H₂O₂', 'CH₃OH'], 'не больше M_CNT — все открытые, и нулевые');
  assert.equal(J(g, `G.stage.countRows(3).length`), 1, 'больше max — только те, что в мире');
  g.ev(`G.stage.found = COMP.map(x => x.f)`);
  assert.equal(J(g, `G.stage.countRows(4).length`), 3, 'больше max — в мире и HPO₃, H₂S');
});

test('счётчик: на широком экране — под строкой облака, на узком — под карточкой задания', () => {
  const g = toMols();
  g.ev(`(() => { const S = G.stage; S.found = ['H₂O']; globalThis.__cd = []; const d = Counts.draw; Counts.draw = (...a) => { __cd.push(a.slice(0, 4)); return d.apply(Counts, a); }; })()`);
  const at = (w, h) => J(g, `(() => { G.W = ${w}; G.H = ${h}; __cd = []; G.stage.overlay(1); const c = __cd[0]; return c && [c[0], c[2], c[3], G.taskY]; })()`);
  const wide = at(1280, 800);
  assert.equal(wide[0], 'ВО ВСЕЛЕННОЙ'); assert.deepEqual(wide.slice(1, 3), [16, 56], 'слева от карточки задания');
  const ph = at(375, 812);
  assert.equal(ph[1], 16); assert.equal(ph[2], ph[3] + 14, 'на телефоне — под карточкой');
  assert.ok(ph[2] > 100);
  assert.deepEqual(J(g, `(() => { G.stage.found = []; __cd = []; G.stage.overlay(1); return __cd.length; })()`), 0, 'ничего не открыто — счётчика нет');
});
