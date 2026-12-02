// «Ядра»: окно после цели, потолок закона, фон (REVIEW_NEON_6 §4 п. 7, «Ядра» №2, №4 и упущенное; урок 130).
// Окно N_OVER 15 с проваливало ★ «ни один нейтрон не распался» уже после победы; SYN_TOP проверялся только для пары,
// что выбрал закон: брошенное Вселенной задевало ³H / ³He — с заготовкой A = 3 цель бралась без игрока; выросшее из
// фонового ⁴He платило ✦ и открывало ★ «литий».
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const toNuc = (seed = 3) => {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  for (let i = 0; i < 9 && g.ev('G.stage.key') !== 'nuclei'; i++) g.ev('advance(); G.trans = 99');
  g.step(240); g.ev('Cine.clear(); Spot.clear()');
  return g;
};
// пара ²H + ³He у центра, удар посередине окна «слиплись»
const PAIR = `const S = G.stage; S.o = S.o.filter(o => !inView(o.x, o.y, 4));
  const a = S.mk(1, 1, P.x - 1, P.y, 0, 0), b = S.mk(2, 1, P.x, P.y, 0, 0); a.age = b.age = 1;
  const v = (S.vBar(a, b) + S.vMax(a, b)) / 2;`;

test('окно N_OVER: распад, удар γ, отскок и разбитое после цели ★ не проваливают', () => {
  const g = toNuc();
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; const f = S.steps; S.steps = () => [{ t: 'проба', d: true }];
    S.update(1 / 60, true); S.steps = f;
    const at = S.overAt !== null; S.st.decayed++; S.st.broken++; S.st.bounce++; S.st.shat++;
    const bad = S.starPool().filter(s => /нейтрон не распался|γ не разбил|без отскоков|без разбитых/.test(s.t)).map(s => s.bad());
    return JSON.stringify({ at, bad }); })()`));
  assert.equal(r.at, true, 'цель взята — окно открыто');
  assert.deepEqual(r.bad, [false, false, false, false]);
});

test('до цели те же события ★ проваливают', () => {
  const g = toNuc();
  const bad = JSON.parse(g.ev(`(() => { const S = G.stage; S.st.decayed++; return JSON.stringify(S.starPool().filter(s => /нейтрон не распался/.test(s.t)).map(s => s.bad())); })()`));
  assert.deepEqual(bad, [true]);
});

test('SYN_TOP — жёсткий потолок: брошенное Вселенной ⁴He сверх потолка не куёт, рогатка — куёт', () => {
  const g = toNuc();
  g.ev(`(() => { const S = G.stage; S.rs.syn = 1; for (let i = 0; i < 4; i++) S.mk(2, 2, P.x + 30 + i * 2, P.y + 30, 0, 0).age = 1; })()`);
  assert.ok(g.ev('G.stage.Y() >= SYN_TOP'), `доля ${g.ev('G.stage.Y()')}`);
  const auto = JSON.parse(g.ev(`(() => { ${PAIR} const y0 = S.Y(), ok = S.collide(a, b, v, 'auto'); return JSON.stringify({ ok, dy: S.Y() - y0 }); })()`));
  assert.deepEqual(auto, { ok: false, dy: 0 }, 'закон сверх потолка — отскок');
  const hand = JSON.parse(g.ev(`(() => { ${PAIR} const y0 = S.Y(), ok = S.collide(a, b, v, 'hand'); return JSON.stringify({ ok, dy: S.Y() - y0 }); })()`));
  assert.equal(hand.ok, true); assert.ok(hand.dy > 0);
});

test('ниже потолка закон куёт ⁴He как прежде', () => {
  const g = toNuc();
  const r = JSON.parse(g.ev(`(() => { G.stage.rs.syn = 1; ${PAIR} const ok = S.collide(a, b, v, 'auto'); return JSON.stringify({ ok, y: S.Y(), top: SYN_TOP }); })()`));
  assert.equal(r.ok, true, JSON.stringify(r));
});

test('фон: ²H в фоновый ⁴He — ⁶Li без ✦, без «НОВОЕ» и без ★ «литий»', () => {
  const g = toNuc();
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; S.o = S.o.filter(o => !inView(o.x, o.y, 4));
    const a = S.mk(1, 1, P.x - 1, P.y, 0, 0), b = S.mk(2, 2, P.x, P.y, 0, 0); a.age = b.age = 1; b.cos = true;
    const kn = S.kn, hh = S.he.hand, v = (S.vBar(a, b) + S.vMax(a, b)) / 2, ok = S.collide(a, b, v, 'hand');
    const li = S.o.find(o => !o.dead && o.Z === 3);
    const star = S.starPool().find(s => /литий/.test(s.t));
    return JSON.stringify({ ok, li: !!li, cos: li && li.cos, dkn: S.kn - kn, seen: S.seen.has('3,3'), star: star.ok(), dh: S.he.hand - hh }); })()`));
  assert.equal(r.ok, true); assert.equal(r.li, true); assert.equal(r.cos, true);
  assert.equal(r.dkn, 0, '✦ за фон'); assert.equal(r.seen, false); assert.equal(r.star, false); assert.equal(r.dh, 0);
});
