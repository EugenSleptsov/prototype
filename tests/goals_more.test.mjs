// Цели «Звёзд» и «Атомов» больше (владелец 29.11: «2, 2, 1 — это же смешно, очень мало»; «5/5 — очень мало, хочется
// больше взаимодействий, больше результатов»): сверхновой нужно ¹²C 5 · ¹⁶O 5 · ¹⁴N 3, а «Одеть ядра» — счётчики:
// H, He — по AT_HHE, C, N, O — сколько принесла твоя звезда (не меньше цели «Звёзд», не больше AT_HMAX).
// Цель не снижали — звёзды живут дольше (ST_LIFE), закон куёт углерод только до нужного; недостающее в «Атомах» — пылью.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toStage(key, seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== key) g.ev('advance(); G.trans = 99');
  return g;
}
const IGN = mu => `(() => { const S = G.stage; S.gas = S.gas.filter(q => !inView(q.x, q.y, 3));
  const n = Math.round(lerp(S.lo, S.hi, ${mu}));
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * 1.2; S.gas.push(S.puff(P.x + Math.cos(a) * d, P.y + Math.sin(a) * d, 0, 0, 1)); }
  S.ignite(P.x, P.y, ${mu}); })()`;
const give = (k, n) => `(() => { const S = G.stage, [Z, N] = '${k}'.split(',').map(Number); for (let i = 0; i < ${n}; i++) { const o = S.mk(Z, N, P.x + rnd(-2, 2), P.y + rnd(-2, 2)); o.age = 1; o.mine = true; } })()`;
// войти в «Атомы» с выдуманной звездой: ядра Z в кадре
const enterWith = Zs => `G.stage.enter({ o: [${Zs.map((Z, k) => `{ Z: ${Z}, x: P.x + ${k % 6 - 3} * 1.6, y: P.y + ${Math.floor(k / 6) - 1} * 1.6, vx: 0, vy: 0 }`).join(', ')}] })`;
const J = (g, e) => JSON.parse(g.ev(`JSON.stringify(${e})`));

test('звёзды: цель сверхновой — ¹²C 5 · ¹⁶O 5 · ¹⁴N 3 · ³¹P 1 (³²S — ★), строка задания читает ST_NEED', () => {
  const g = toStage('stars'); g.step(240);
  assert.deepEqual(J(g, 'ST_NEED'), { '6,6': 5, '8,8': 5, '7,7': 3, '15,16': 1 });
  g.ev(IGN(.5));
  const row = () => J(g, 'G.stage.steps0().find(s => s.ch === 3 && s.s === "цель звезды").items');
  assert.deepEqual(row(), [['¹²C 0/5', false], ['¹⁶O 0/5', false], ['¹⁴N 0/3', false], ['³¹P 0/1', false]]);
  g.ev(give('6,6', 6)); g.ev(give('7,7', 3));
  assert.deepEqual(row().slice(0, 3), [['¹²C 5/5', true], ['¹⁶O 0/5', false], ['¹⁴N 3/3', true]], 'сверх цели — не больше цели');
  g.ev("ST_NEED['7,7'] = 4");
  assert.deepEqual(row()[2], ['¹⁴N 3/4', false], 'числа — из ST_NEED, а не вписаны');
  g.ev("ST_NEED['7,7'] = 3");
  assert.equal(g.ev('G.stage.steps0().find(s => s.ch === 3 && s.s === "цель звезды").d'), false);
  g.ev(give('8,8', 5));
  assert.equal(g.ev('G.stage.steps0().find(s => s.ch === 3 && s.s === "цель звезды").d'), false, 'без фосфора — нет');
  g.ev(give('15,16', 1));
  assert.equal(g.ev('G.stage.steps0().find(s => s.ch === 3 && s.s === "цель звезды").d'), true, 'сера — не цель, а ★');
});

test('звёзды: горение кислорода — ¹⁶O + ¹⁶O → ³¹P и протон, ³¹P + p → ³²S; сильный бросок, но в окне рогатки и у лёгкой звезды', () => {
  const g = toStage('stars'); g.step(240);
  for (const mu of [0, 1]) {
    g.ev(IGN(mu));
    const r = J(g, `(() => { const S = G.stage; for (const o of S.o) o.dead = true; S.o = [];
      const a = S.mk(8, 8, P.x, P.y), b = S.mk(8, 8, P.x + 1, P.y); a.age = b.age = 2;
      const vb = S.vBar(a, b), ok = S.collide(a, b, (vb + Math.min(S.vMax(a, b), S.vmax())) / 2, 'hand');
      const p1 = S.o.find(o => !o.dead && nkey(o) === '15,16'), pr = S.o.filter(o => !o.dead && nkey(o) === '1,0').length;
      const q = S.mk(1, 0, p1.x + 1, p1.y); q.age = 2; const ok2 = S.collide(p1, q, S.vBar(p1, q) + .5, 'hand');
      return { lo: vb < S.vmax() - 2, hi: vb > S.vBar(S.mk(2, 2, 0, 0), S.mk(6, 6, 0, 0)), ok, pr, ok2, s: S.cnt('16,16'), st: S.steps().find(s => s.t === 'Сделать фосфор').d }; })()`);
    assert.deepEqual(r, { lo: true, hi: true, ok: true, pr: 1, ok2: true, s: 1, st: true }, `mu ${mu}`);
  }
});

test('звёзды: звёзды живут дольше под большую цель; лёгкая — больше вдвое дольше тяжёлой', () => {
  const g = toStage('stars');
  assert.deepEqual(J(g, 'ST_LIFE'), [170, 85]); // тяжёлая 75 → 85 после фосфора (бот, урок 128)
});

test('звёзды: закон «Звёздный синтез» куёт углерод туда, чего не хватает — хватает на цель и на недостающие O, N — ждёт', () => {
  const g = toStage('stars'); g.step(240);
  g.ev(IGN(1));
  g.ev(`(() => { const S = G.stage; for (const o of S.o) o.dead = true; S.o = []; S.rs.syn = 1; S.seen.add('4,4'); S.seen.add('6,6'); })()`);
  const fire = () => g.ev(`(() => { const S = G.stage; for (const o of S.o) { o.thrown = null; o.fly = 0; }
    const be = S.mk(4, 4, P.x, P.y); be.age = 2; be.life = 99; const he = S.mk(2, 2, P.x + 2, P.y); he.age = 2;
    S.autoCd = 0; S.autoFuse(1 / 60); const t = S.o.some(o => o.thrown === 'auto'); be.dead = he.dead = true; S.o = S.o.filter(o => !o.dead); return t; })()`);
  assert.equal(fire(), true, 'углерода нет — куёт');
  assert.equal(g.ev('G.stage.cWant()'), 5 + 5 + 3 + 2, 'цель C и по одному на каждый недостающий O и N; ³¹P — два O');
  g.ev(give('15,16', 1));
  assert.equal(g.ev('G.stage.cWant()'), 5 + 5 + 3, 'P есть');
  g.ev(give('6,6', 13));
  assert.equal(fire(), false, 'углерода хватает на всё — ждёт');
  g.ev(give('8,8', 5)); g.ev(give('7,7', 3));
  assert.equal(g.ev('G.stage.cWant()'), 5);
  g.ev('for (const o of G.stage.o) if (nkey(o) === "6,6") o.dead = true; G.stage.o = G.stage.o.filter(o => !o.dead)'); g.ev(give('6,6', 4));
  assert.equal(fire(), true, 'O и N есть, C 4 из 5 — куёт');
});

test('атомы: «Одеть ядра» — счётчики; C, N, O — сколько принесла звезда (в пределах [цель «Звёзд»; AT_HMAX])', () => {
  const g = toStage('atoms');
  g.ev(enterWith([6, 6, 6, 6, 6, 6, 7, 7, ...Array(10).fill(8), 2, 1, 1]));
  assert.deepEqual(J(g, 'G.stage.ownN'), { 6: 6, 7: 2, 8: 10, 15: 0, 16: 0 });
  assert.deepEqual(J(g, 'G.stage.need'), { 1: 10, 2: 5, 6: 6, 7: 3, 8: 8, 15: 1, 16: 1 }, 'C — свои 6; N — не меньше цели «Звёзд» 3; O — не больше AT_HMAX; P, S — цель «Звёзд»');
  assert.match(g.ev('G.stage.origin'), /^Из твоей звезды: C ×6, N ×2, O ×10\. За атомы из этих ядер ты получишь вдвое больше ✦\. P, S она не выковала/);
  // счётчики по главам (REVIEW_LEVELS_4_8 А1): H и He — глава 1, C, N, O — 2, P и S — 3
  assert.deepEqual(J(g, 'G.stage.steps0().filter(s => s.items).flatMap(s => s.items)'), [['H 0/10', false], ['He 0/5', false], ['C 0/6', false], ['N 0/3', false], ['O 0/8', false], ['P 0/1', false], ['S 0/1', false]]);
  assert.match(g.ev('G.stage.steps0().find(s => s.s === "углерод, азот и кислород").h'), /сколько ядер выковала твоя звезда, и ещё несколько из пыли соседних сверхновых/);
  // голых H и He на счёт — в зоне счёта с запасом: из-за края ион приходит одетым, как туманность
  for (const Z of [1, 2]) assert.ok(g.ev(`G.stage.ions.filter(i => i.Z === ${Z} && i.ne === 0 && G.stage.inNeb(i.x, i.y)).length`) >= g.ev(`G.stage.need[${Z}] + AT_SPARE`), `Z ${Z}`);
});

test('атомы: с титула (звезды не было) — цель «Звёзд»: тяжёлых по ST_NEED в кадре', () => {
  const g = toStage('atoms');
  g.ev('G.stage.enter(null)');
  assert.deepEqual(J(g, 'G.stage.need'), { 1: 10, 2: 5, 6: 5, 7: 3, 8: 5, 15: 1, 16: 1 });
  // набор по умолчанию в кадре (age ≤ 0 — проявляется; ионы Вселенной за краем — age 1)
  assert.deepEqual(J(g, '[6, 7, 8, 15, 16].map(Z => G.stage.ions.filter(i => i.Z === Z && i.age <= 0).length)'), [5, 3, 5, 1, 1]);
  assert.equal(g.ev('G.stage.origin'), '');
});
