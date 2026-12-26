// Остальное по таблицам §2 REVIEW_NEON_6 (§4 п. 13): «Частицы» №7, №10–12 и «Адроны» №10–11 (урок 139); «Ядра» №8, «Звёзды» №1, №4, №9 (урок 140); «Атомы» №3, №9–12, «Молекулы» №4, №7, №8, №11 (урок 141).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { strings } from './jsstrings.mjs';
import { loadGame, PREP } from './harness.mjs';

const toStage = (key, seed = 3) => {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  for (let i = 0; i < 9 && g.ev('G.stage.key') !== key; i++) g.ev('advance(); G.trans = 99');
  g.step(120); g.ev('Cine.clear(); Spot.clear()');
  return g;
};
const higgs = () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump(.9)); g.ev(PREP.light);
  g.ev(`(() => { ['ph', 'e', 'u', 'd', 'g', 'H', 'W', 'Z'].forEach(k => Codex.see(k)); const S = G.stage;
    S.startEpoch(1); S.higT = 99; S.hig = 1; S.learn.pair2 = true; S.T = EPOCHS[1].startT; S.epT = 9; Cine.clear(); Spot.clear(); Beat.clear(); S.chap = 7.5; G.stage.exCh = 7.5; G.stage.exT = 99; })()`);
  g.step(2); g.ev('Cine.clear(); Spot.clear()'); g.step(2); g.ev('Spot.clear()');
  assert.equal(g.ev('G.stage.hg.st'), 1);
  return g;
};

test('новый забег: вспышка ⚡ сброшена; завёрнутый мир переносит и возмущения', () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start);
  assert.equal(g.ev('G.stage.enGain = 5; G.stage.enter(); G.stage.enGain'), -9);
  assert.equal(g.ev('(() => { const S = G.stage; S.perts = [{ z: {}, sp: "ph", x: cam.x + 300, y: cam.y, t: 0 }]; S.wrap(50); return Math.abs(S.perts[0].x - cam.x) <= 50; })()'), true);
});

// ---------- «Звёзды» (урок 140) ----------
test('³¹P и ³²S не стена: плотнее ¹⁶O, но крупнее; лёгкие ядра прежние', () => {
  const g = toStage('stars');
  const r = JSON.parse(g.ev(`JSON.stringify([[2, 2], [8, 8], [15, 16], [16, 16]].map(([Z, N]) => +G.stage.mk(Z, N, 0, 0).rad.toFixed(2)))`));
  assert.deepEqual(r.slice(0, 2), [1.37, 2.53]);
  assert.ok(r[2] > 2.53 && r[2] < 3 && r[3] > r[2] && r[3] < 3, r.join());
});

test('«Звёзды»: пепел прошлой звезды весь в недрах, протоны и гелий рядом с ним есть; доля гелия тора не обнуляется', () => {
  const g = toStage('stars');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; S.starN = 1; S.heP = .25; S.gas = []; const at = (d, m) => { const a = Math.random() * TAU, q = S.puff(P.x + Math.cos(a) * d, P.y + Math.sin(a) * d, 0, 0, 1); if (m) q.m = m; S.gas.push(q); };
    for (let i = 0; i < 30; i++) at(1 + Math.random(), '6,6'); const [hw] = halfView(refZ()); const q = S.puff(cam.x + hw * .9, cam.y, 0, 0, 1); q.m = '15,16'; S.gas.push(q);
    P.x = cam.x; P.y = cam.y; for (let i = 0; i < 12; i++) at(1, null); S.ignite(P.x, P.y, .5);
    const c = k => S.o.filter(o => nkey(o) === k).length; return JSON.stringify({ C: c('6,6'), P: c('15,16'), light: Math.min(12, S.o.filter(o => o.Z <= 2 && Math.hypot(o.x - S.C.x, o.y - S.C.y) < ST_CORE * 1.2).length), he0: S.he0 > 0 }); })()`));
  assert.deepEqual(r, { C: 30, P: 1, light: 12, he0: true });
});

test('«Звёзды»: цель одними словами — C, N, O, P', () => {
  const g = toStage('stars');
  g.ev('G.stage.phase = "core"');
  assert.match(g.ev('G.stage.steps0().find(s => s.ch === 3 && s.s === "цель звезды").h'), /^накопи C, N, O, P/);
  const src = readFileSync(new URL('../js/s_stars.js', import.meta.url), 'utf8');
  const L = strings(src).map(x => x.s).filter(s => /C, N, O(?!, P)/.test(s));
  assert.deepEqual(L, []);
});

// ---------- «Атомы» (урок 141) ----------
test('«Атомы»: «Рекомбинация» приходит сама, когда водород и гелий на счёт собраны, и ✦ не стоит (урок 336)', () => {
  const g = toStage('atoms');
  const f = () => JSON.parse(g.ev(`JSON.stringify([G.stage.rs.rec, G.stage.spent, G.stage.uni.filter(r => r.k === 'rec').length])`));
  g.ev('G.stage.st.scoop = 1; G.stage.caps.hand = 1; G.stage.dressed[1] = G.stage.need[1]; G.stage.dressed[2] = G.stage.need[2] - 1'); g.step(2);
  const sp = f()[1]; assert.equal(f()[0], 0, 'гелия ещё не хватает');
  g.ev('G.stage.dressed[2]++'); g.step(2);
  assert.deepEqual(f(), [1, sp, 1]); assert.equal(g.ev('G.stage.floats.some(f => /Рекомбинация/.test(f.txt))'), true, 'отклик');
});

test('«Атомы»: облако на виду доливает по электрону раз в CLOUD_REF с, а не всё разом', () => {
  const g = toStage('atoms');
  g.ev(`(() => { const S = G.stage; S.ions = []; S.el = []; const c = globalThis.__c = S.clouds[0]; S.clouds = [c]; S.cloudT = 1e9; c.x = P.x + 3; c.y = P.y; c.res = 40; c.full = false; S.vort = []; })()`);
  g.step(2);
  assert.equal(g.ev('G.stage.cloudLive(__c)'), g.ev('CLOUD_LIVE'));
  g.ev('for (const e of G.stage.el) if (e.cl) e.dead = true'); g.step(60);
  const n = g.ev('G.stage.cloudLive(__c)');
  assert.ok(n >= 2 && n <= 4, `за секунду долилось ${n}`);
});

test('«Атомы»: касание короче кадра — горсть, и ровно одна', () => {
  const g = toStage('atoms');
  g.ev('globalThis.__p = 0; { const S = G.stage, p = S.pour; S.pour = function () { __p++; return p.call(this); }; } mouse.down = false; mouse.clicked = true');
  g.step(5);
  assert.equal(g.ev('__p'), 1);
  g.ev('mouse.down = true; mouse.clicked = true'); g.step(3); g.ev('mouse.down = false'); g.step(5);
  assert.equal(g.ev('__p'), 2, 'обычный клик — одна горсть');
});

test('«Атомы»: далеко от своей туманности — стрелка назад; рядом её нет', () => {
  const g = toStage('atoms');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage, out = [], old = edgeArrows; edgeArrows = L => { for (const a of L) out.push(a[2]); }; P.x = S.zc.x; P.y = S.zc.y; S.drawHunt(1); const near = out.includes('твоя туманность'); P.x += 60; S.drawHunt(1); edgeArrows = old; return JSON.stringify([near, out.includes('твоя туманность')]); })()`));
  assert.deepEqual(r, [false, true]);
});

// ---------- «Молекулы» (урок 141) ----------
const mols = () => {
  const g = toStage('molecules');
  g.ev(`G.stage.tide = () => {}; G.stage.autoChem = () => {}; for (const m of G.stage.m) m.dead = true; G.stage.m = [];
  globalThis.__join = (A, ia, B, ib, n = 1) => { const S = G.stage; for (let a = 0; a < A.atoms[ia].b.length; a++) if (A.atoms[ia].b[a] < 0) for (let b = 0; b < B.atoms[ib].b.length; b++) if (B.atoms[ib].b[b] < 0) if (S.bond(A, ia, a, B, ib, b, 'hand', n)) return A.dead ? B : A; return null; }`);
  return g;
};

// ---------- «Органика» (урок 142; тесты уровня матриц «Мира РНК» убраны в уроке 312) ----------
test('прицел «Органики»: сужение до линии броска ничего не меняет (у «Мира РНК» рогатки нет с урока 312)', () => {
  for (const key of ['organics']) {
    const g = toStage(key);
    const r = JSON.parse(g.ev(`(() => { const S = G.stage, real = S.touch; let seen = 0, all = 0, diff = 0, hit = 0;
      if (S.newChain) for (let i = 0; i < 5; i++) S.newChain([...'GACAUG'], P.x + randn() * 12, P.y + randn() * 12, i, true, 0);
      const B = S.bodies().filter(b => !b.s).slice(0, 60);
      for (const b of B) for (let q = 0; q < 4; q++) {
        const a = q * 1.6 + b.x, v = 8 + q * 8, go = () => { const p = S.predict(b, Math.cos(a) * v, Math.sin(a) * v); return JSON.stringify([p.x, p.y, p.label, p.pts.length]); };
        S.touch = function (b, x, y, t, N, C) { all += this.n.length; seen += (N || this.n).length; return real.call(this, b, x, y, t, N, C); }; const p = go();
        S.touch = function (b, x, y, t) { return real.call(this, b, x, y, t); }; if (p !== go()) diff++; if (/\\S/.test(JSON.parse(p)[2])) hit++; }
      S.touch = real; return JSON.stringify({ diff, hit, share: seen / all }); })()`));
    assert.equal(r.diff, 0, key); assert.ok(r.hit > 20, `${key}: ${r.hit}`); assert.ok(r.share < .4, `${key}: смотрит ${r.share.toFixed(2)} всех тел`);
  }
});

test('«Органика»: две собранные буквы не гасят подсказку о третьей; «Самосборка» и «Сахар» платят на прилёте', () => {
  const g = toStage('organics');
  g.ev(`globalThis.__tip = []; tipLine = t => __tip.push(t); ghostSling = () => {}; Spot.clear(); Talk.blocked = () => false;
    { const S = G.stage; S.n = []; for (const l of 'AU') { const s = S.addPart('s', '', P.x, P.y); S.assemble(S.addPart('b', l, P.x, P.y), s, true); }
      S.n = []; S.addPart('b', 'G', P.x, P.y).age = 2; S.addPart('s', '', P.x + 4, P.y).age = 2; S.drawHint(1); }`);
  assert.equal(g.ev('__tip.length'), 1, 'о G и C подсказка ещё жива');
  g.ev(`(() => { const S = G.stage; S.n = []; globalThis.__pay = 0; Uni.pay = () => { __pay++; }; S.made.add('A'); const b = S.addPart('b', 'A', P.x, P.y); S.addPart('s', '', P.x + 3, P.y); b.thrown = 9; S.autoNt(); })()`);
  assert.equal(g.ev('__pay'), 0, 'в полёте ещё не платит');
  g.step(120); assert.equal(g.ev('__pay'), 1);
});
