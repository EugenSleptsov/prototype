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

test('звёзды: цель сверхновой — ¹²C 5 · ¹⁶O 5 · ¹⁴N 3 (было 2, 2, 1), строка задания читает ST_NEED', () => {
  const g = toStage('stars'); g.step(240);
  assert.deepEqual(J(g, 'ST_NEED'), { '6,6': 5, '8,8': 5, '7,7': 3 });
  g.ev(IGN(.5));
  const row = () => J(g, 'G.stage.steps()[5].items');
  assert.deepEqual(row(), [['¹²C 0/5', false], ['¹⁶O 0/5', false], ['¹⁴N 0/3', false]]);
  g.ev(give('6,6', 6)); g.ev(give('7,7', 3));
  assert.deepEqual(row(), [['¹²C 5/5', true], ['¹⁶O 0/5', false], ['¹⁴N 3/3', true]], 'сверх цели — не больше цели');
  g.ev("ST_NEED['7,7'] = 4");
  assert.deepEqual(row()[2], ['¹⁴N 3/4', false], 'числа — из ST_NEED, а не вписаны');
  g.ev("ST_NEED['7,7'] = 3");
  assert.equal(g.ev('G.stage.steps()[5].d'), false);
  g.ev(give('8,8', 5));
  assert.equal(g.ev('G.stage.steps()[5].d'), true);
});

test('звёзды: звёзды живут дольше под большую цель; лёгкая — больше вдвое дольше тяжёлой', () => {
  const g = toStage('stars');
  assert.deepEqual(J(g, 'ST_LIFE'), [170, 75]);
});

test('звёзды: закон «Звёздный синтез» куёт углерод туда, чего не хватает — хватает на цель и на недостающие O, N — ждёт', () => {
  const g = toStage('stars'); g.step(240);
  g.ev(IGN(1));
  g.ev(`(() => { const S = G.stage; for (const o of S.o) o.dead = true; S.o = []; S.rs.syn = 1; S.seen.add('4,4'); S.seen.add('6,6'); })()`);
  const fire = () => g.ev(`(() => { const S = G.stage; for (const o of S.o) { o.thrown = null; o.fly = 0; }
    const be = S.mk(4, 4, P.x, P.y); be.age = 2; be.life = 99; const he = S.mk(2, 2, P.x + 2, P.y); he.age = 2;
    S.autoCd = 0; S.autoFuse(1 / 60); const t = S.o.some(o => o.thrown === 'auto'); be.dead = he.dead = true; S.o = S.o.filter(o => !o.dead); return t; })()`);
  assert.equal(fire(), true, 'углерода нет — куёт');
  assert.equal(g.ev('G.stage.cWant()'), 5 + 5 + 3, 'цель C и по одному на каждый недостающий O и N');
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
  assert.deepEqual(J(g, 'G.stage.ownN'), { 6: 6, 7: 2, 8: 10 });
  assert.deepEqual(J(g, 'G.stage.need'), { 1: 10, 2: 5, 6: 6, 7: 3, 8: 8 }, 'C — свои 6; N — не меньше цели «Звёзд» 3; O — не больше AT_HMAX');
  assert.match(g.ev('G.stage.origin'), /^Из твоей звезды: C ×6, N ×2, O ×10\./);
  assert.deepEqual(J(g, 'G.stage.steps()[3].items'), [['H 0/10', false], ['He 0/5', false], ['C 0/6', false], ['N 0/3', false], ['O 0/8', false]]);
  assert.match(g.ev('G.stage.steps()[3].h'), /сколько выковала твоя звезда/);
  // голых H и He на счёт — в зоне счёта с запасом: из-за края ион приходит одетым, как туманность
  for (const Z of [1, 2]) assert.ok(g.ev(`G.stage.ions.filter(i => i.Z === ${Z} && i.ne === 0 && G.stage.inNeb(i.x, i.y)).length`) >= g.ev(`G.stage.need[${Z}] + AT_SPARE`), `Z ${Z}`);
});

test('атомы: одетый ион идёт в счёт раз — свет выбил и одел снова, второго атома нет; в итогах — сколько чего одето', () => {
  const g = toStage('atoms');
  g.ev(enterWith([6, 6, 6, 6, 6, 7, 7, 7, 8, 8, 8, 8, 8, 2, 1]));
  g.ev('G.started = true; G.paused = false');
  const dress = io => g.ev(`(() => { const S = G.stage, io = ${io}; while (io.ne < io.Z) { S.capture(io, { by: 'hand' }); S.relax(io, 'hand'); } return S.dressed[io.Z]; })()`);
  assert.equal(dress('globalThis.__c = G.stage.ions.find(i => i.Z === 6 && i.mine)'), 1);
  assert.equal(g.ev('G.stage.dnOwn'), 1, 'C своей звезды');
  assert.match(g.ev('JSON.stringify(G.stage.floats)'), /C 1\/5/, 'надпись — сколько из скольки');
  g.ev('G.stage.ionize(__c, { vx: 1, vy: 0, hard: true })');
  assert.equal(dress('__c'), 1, 'одел снова — тот же атом');
  assert.deepEqual(J(g, 'G.stage.steps()[3].items')[2], ['C 1/5', false]);
  const rows = J(g, 'G.stage.tally().rows');
  assert.deepEqual(rows.find(r => r[0] === 'одето H · He · C · N · O'), ['одето H · He · C · N · O', '0 · 0 · 1 · 0 · 0']);
  assert.deepEqual(rows.find(r => r[0] === 'C, N, O своей звезды'), ['C, N, O своей звезды', 1]);
  g.ev('G.stage.cheat()');
  assert.equal(g.ev('G.stage.steps()[3].d'), true);
});

test('атомы: с титула (звезды не было) — цель «Звёзд»: тяжёлых по ST_NEED в кадре', () => {
  const g = toStage('atoms');
  g.ev('G.stage.enter(null)');
  assert.deepEqual(J(g, 'G.stage.need'), { 1: 10, 2: 5, 6: 5, 7: 3, 8: 5 });
  // набор по умолчанию в кадре (age ≤ 0 — проявляется; ионы Вселенной за краем — age 1)
  assert.deepEqual(J(g, '[6, 7, 8].map(Z => G.stage.ions.filter(i => i.Z === Z && i.age <= 0).length)'), [5, 3, 5]);
  assert.equal(g.ev('G.stage.origin'), '');
});

test('атомы: своя звезда принесла меньше цели — недостающие несёт пыль, по одному раз в DUST_GAP, пока не хватит на счёт', () => {
  const g = toStage('atoms');
  g.ev(enterWith([6, 6, 7, 7, 7, 8, 8, 8, 8, 8, 2, 1]));
  assert.equal(g.ev('G.stage.alien.join()'), '', 'C свой — не чужой');
  assert.equal(g.ev('G.stage.need[6]'), 5);
  g.ev(`(() => { const S = G.stage; for (const i of S.ions) if (i.Z === 6 && !i.mine) i.dead = true; S.ions = S.ions.filter(i => !i.dead); })()`);
  assert.equal(g.ev('G.stage.shortOf(6)'), 3, '5 нужно, 2 своих рядом');
  g.ev('G.started = true; G.paused = false; G.stage.ph = []; G.stage.phT = -1e9');
  const dustC = () => g.ev('G.stage.ions.filter(i => !i.dead && i.dust && i.Z === 6).length');
  g.ev('G.stage.clock = DUST_T'); g.step(1);
  assert.equal(dustC(), 1, 'первая пыль — через DUST_T');
  assert.equal(g.ev('G.stage.ions.filter(i => i.dust && i.Z !== 6).length'), 0, 'N и O хватает — их не несут');
  assert.match(g.ev('lastMsg'), /Пыль соседних сверхновых: C/);
  g.step(60); assert.equal(dustC(), 1, 'не раньше DUST_GAP');
  g.ev('G.stage.clock += DUST_GAP'); g.step(1); assert.equal(dustC(), 2);
  g.ev('G.stage.clock += DUST_GAP'); g.step(1); assert.equal(dustC(), 3);
  g.ev('G.stage.clock += DUST_GAP'); g.step(1); assert.equal(dustC(), 3, 'хватает на счёт — больше не несут');
  assert.equal(g.ev('G.stage.shortOf(6)'), 0);
  // одел три C — счёт 3 из 5, и рядом ещё два неодетых: недостачи нет
  g.ev(`(() => { const S = G.stage; for (const io of S.ions.filter(i => i.dust && i.Z === 6)) while (io.ne < io.Z) { S.capture(io, { by: 'hand' }); S.relax(io, 'hand'); } })()`);
  assert.equal(g.ev('G.stage.dressed[6]'), 3);
  assert.equal(g.ev('G.stage.shortOf(6)'), 0);
  assert.match(g.ev('G.stage.left()'), /одеть ещё \d+ H, \d+ He, 2 C, 3 N, 5 O/);
});
