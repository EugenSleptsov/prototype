// «Продолжить» входит в уровень так же, как переход: перенесённое ×CARRY_K, доля гелия, бульон и ✦ с собой — из сохранения (урок 112).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

// игра A: уровень from (с нуля), подготовить итог, перейти дальше; вернуть сохранение и то, что увидел следующий уровень
const pass = (from, prep, look) => {
  const a = loadGame({ mol0: true, seed: 5 });
  a.ev(PREP.start);
  if (from > 0) a.ev(`jumpTo(${from})`);
  a.ev(`G.stage.kn = (G.stage.kn || 0) + 400; ${prep}; advance(); G.trans = 99`);
  const save = a.store.get('proto.save'), J = (/** @type {any} */ g) => JSON.parse(g.ev(`JSON.stringify(${look})`)), seen = J(a);
  // игра B: новая страница, то же сохранение, «Продолжить»
  const b = loadGame({ mol0: true, seed: 9, storage: { 'proto.save': save } });
  b.click('cont');
  const got = J(b); b.step(60, true); // продолженный уровень живёт и рисуется
  return { sv: JSON.parse(save), seen, got, a, b };
};

test('сохранение: снимок наследства лежит в proto.save и годится для JSON', () => {
  const { sv } = pass(1, `for (let i = 0; i < 6; i++) G.stage.white.push({ kind: i < 4 ? 'p' : 'n', fl: ['u', 'u', 'd'], x: i, y: 3, vx: 0, vy: 0, t: 9, id: 500 + i })`, '0');
  assert.equal(sv.i, 2); assert.equal(sv.heir.key, 'quarks');
  assert.equal(sv.heir.groups.length, 6);
  assert.ok(sv.carry > 0, '✦ с собой тоже в сохранении');
});

test('«Частицы» → «Адроны»: сбережённые кварки ×2 и поколения — и после «Продолжить»', () => {
  const prep = `G.stage.rs.q2 = 1; G.stage.handoff = [0, 1, 2, 0, 1].map((col, i) => ({ x: i * .3, y: .5, vx: .1, vy: 0, col, fl: i % 2 ? 'd' : 'u' }))`;
  const { seen, got } = pass(0, prep, `[Thread.nSaved, Thread.nOwn, Thread.gk.s, Thread.warmT]`);
  assert.deepEqual(seen, [5, 10, 1.4, 0]); assert.deepEqual(got, seen);
});

test('«Адроны» → «Ядра»: нуклоны ×3 и доля нейтронов', () => {
  const prep = `for (let i = 0; i < 6; i++) G.stage.white.push({ kind: i < 4 ? 'p' : 'n', fl: ['u', 'u', 'd'], x: i, y: 3, vx: 0, vy: 0, t: 9, id: 500 + i })`;
  const { seen, got } = pass(1, prep, `[Evo.o.filter(o => o.mine).length, Evo.nFrac, Evo.npMsg]`);
  assert.equal(seen[0], 6 * 3); assert.deepEqual(got, seen);
});

test('«Ядра» → «Звёзды»: гелий Y и твои ядра ×2', () => {
  const prep = `for (const o of G.stage.o.slice(0, 5)) { o.mine = true; o.Z = 2; o.N = 2; } G.stage.seen.add('2,2')`;
  const { seen, got } = pass(2, prep, `[Stars.Yin, Stars.ownGas, Stars.heP]`);
  assert.ok(seen[0] > 0 && seen[1] > 0); assert.deepEqual(got, seen);
});

test('«Звёзды» → «Атомы»: ядра твоей звезды и ионы ×2', () => {
  const prep = `G.stage.o = [6, 6, 7, 8, 8, 2, 1].map((Z, i) => ({ x: i, y: 0, vx: .2, vy: 0, Z, N: Z, mine: true, dead: false }))`;
  const { seen, got } = pass(3, prep, `[Atoms.fromStars, JSON.stringify(Atoms.ownN), Atoms.ions.filter(i => i.cp).length, Atoms.origin]`);
  assert.equal(seen[0], true); assert.equal(seen[2], 5); assert.deepEqual(got, seen);
});

test('«Атомы» → «Молекулы»: одетые C, N, O ×3', () => {
  const prep = `const S = G.stage; let k = 0; for (const io of S.ions) if (io.Z >= 6 && io.Z <= 8 && k < 4) { io.ne = io.Z; io.dn = 1; k++; }`;
  const { seen, got } = pass(4, prep, `JSON.stringify(Mols.brought)`);
  assert.ok(Object.values(JSON.parse(seen)).reduce((s, v) => s + v, 0) >= 12); assert.equal(got, seen);
});

test('«Молекулы» → «Органика»: бульон даёт основания и остовы', () => {
  const prep = `G.stage.soupList = ['HPO₃', 'HPO₃', 'H₂O', 'NH₃', 'CH₄'].map(f => ({ f, n: f, v: 0, star: false }))`;
  const { seen, got } = pass(5, prep, `[Orgs.fromSoup, Orgs.phos, Orgs.startN, Orgs.startS]`);
  assert.deepEqual(seen.slice(0, 2), [5, 2]); assert.deepEqual(got, seen);
});

test('✦ с собой приходят и в продолженный уровень', () => {
  const { a, b } = pass(2, '0', '0');
  a.step(2); b.step(2);
  assert.ok(a.ev('G.stage.spent') < 0);
  assert.equal(b.ev('G.stage.spent'), a.ev('G.stage.spent'));
});

test('старое сохранение без снимка и забег с выбранного уровня — как раньше, с нуля', () => {
  const b = loadGame({ mol0: true, storage: { 'proto.save': JSON.stringify({ v: 1, n: 'x', i: 3, score: 100, lv: [], laws: {}, secs: 5, from: 0, d: 1 }) } });
  b.click('cont');
  assert.equal(b.ev('G.stage.key'), 'stars'); assert.equal(b.ev('Stars.Yin'), null); assert.equal(b.ev('G.stage.carryIn || 0'), 0);
  b.step(5);
});

test('электроны кузницы «Частиц» доходят до «Атомов» и через «Продолжить»', () => {
  const { sv } = pass(0, `G.stage.eRes = 3`, '0');
  assert.equal(sv.eRes, 3);
  const b = loadGame({ mol0: true, storage: { 'proto.save': JSON.stringify({ ...sv, i: 4, heir: null }) } });
  b.click('cont');
  assert.equal(b.ev('G.stage.key'), 'atoms'); assert.equal(b.ev('Atoms.eForge'), Math.min(3, b.ev('E_FORGE')));
  const c = loadGame({ mol0: true, storage: { 'proto.save': JSON.stringify({ ...sv, i: 4, heir: null, eRes: 0 }) } });
  c.click('cont'); assert.equal(c.ev('Atoms.eForge'), 0, 'без кузницы — пусто');
});
