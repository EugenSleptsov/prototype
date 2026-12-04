// «Атомы» после второго ревью: подсказка захвата — только след (№7); финал 65 → 90 % — охота, а не ожидание:
// приток из-за края нейтрален, как кадр, последние голые ионы отмечены, за краем — стрелки (№12); прошлый уровень весом:
// C, N, O, что звезда не выковала, — пыль соседних сверхновых, позже и реже, строка на старте — что из твоей звезды (№6).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toStage(key, seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== key) g.ev('advance(); G.trans = 99');
  return g;
}
// доля тяжёлых среди ионов Вселенной (cosmicZ) на n пробах
const heavyShare = (g, n = 6000) => g.ev(`(() => { let h = 0; for (let i = 0; i < ${n}; i++) if (G.stage.cosmicZ() >= 6) h++; return h / ${n}; })()`);
// войти в «Атомы» с выдуманной звездой: ядра Z в кадре (prev.o — всё, что «Атомы» берут со «Звёзд»)
const enterWith = Zs => `G.stage.enter({ o: [${Zs.map((Z, k) => `{ Z: ${Z}, x: P.x + ${k % 5 - 2} * 2, y: P.y + ${Math.floor(k / 5)} * 2, vx: 0, vy: 0 }`).join(', ')}] })`;

// урок 94: тяжёлый ион из-за края — голый всегда (закон их не одевает, и за краем их никто не одел)
test('№12: выше REC_TOP H и He из-за края одеты на долю нейтральных — и без закона; ниже — как раньше; тяжёлые голые', () => {
  const g = toStage('atoms'); g.step(60);
  const r = g.ev(`(() => { const S = G.stage, n0 = S.neutral; S.neutral = () => .85;
    const O = Array.from({ length: 400 }, () => S.inflow(S.ion(8, 0, 0, 0))), H = Array.from({ length: 400 }, () => S.inflow(S.ion(1, 0, 0, 0)));
    S.neutral = () => .5; const low = Array.from({ length: 200 }, () => S.inflow(S.ion(8, 0, 0, 0)));
    S.rs.rec = 1; const rec = Array.from({ length: 400 }, () => S.inflow(S.ion(8, 0, 0, 0))); S.rs.rec = 0; S.neutral = n0;
    return { oMean: O.reduce((s, i) => s + i.ne, 0) / O.length / 8, oMin: Math.min(...O.map(i => i.ne)), oK: O.every(i => i.kDone),
      hN: H.filter(i => i.ne === 1).length / H.length, low: low.every(i => i.ne === 0),
      recAll: rec.every(i => i.ne === 0 || i.ne === 8), recN: rec.filter(i => i.ne === 8).length / rec.length }; })()`);
  assert.equal(r.oMean, 0, 'тяжёлый O из-за края голый и выше REC_TOP: одеть его — твоя работа');
  assert.ok(Math.abs(r.hN - .85) < .06, `H: ${r.hN}`);
  assert.ok(r.low, 'без «Рекомбинации» ниже REC_TOP приток голый');
  assert.ok(r.recAll && r.recN === 0, `с законом ниже REC_TOP тяжёлый всё равно голый: ${r.recN}`);
});

test('№12: набранные ~90 % дрейф из-за края не откатывает (далёкое остывает так же — одето на долю кадра)', () => {
  const g = toStage('atoms'); g.step(240);
  // в счёте все одеты, за кадром — голые: тор их одевает на долю нейтральных, приплывут уже такими
  g.ev(`(() => { const S = G.stage; S.phT = -1e9; S.ph = []; S.el = []; for (const i of S.ions) { if (S.counted(i)) { i.ne = i.Z; i.ex = 0; } else i.ne = 0; }
    globalThis.__far = S.ions.filter(i => !i.mine && !i.dust && !S.counted(i) && !inView(i.x, i.y, 3)); })()`);
  const n0 = g.ev('G.stage.neutral()');
  g.step(120);
  const r = g.ev(`(() => { const S = G.stage, nw = __far.filter(i => !i.dead);
    return { k: nw.length, share: nw.reduce((s, i) => s + i.ne, 0) / Math.max(1, nw.reduce((s, i) => s + i.Z, 0)), n: S.neutral() }; })()`);
  assert.ok(r.k >= 50, `за кадром ${r.k}`);
  assert.ok(r.share > .85, `далёкие одеты на ${Math.round(r.share * 100)} %`);
  assert.ok(r.n > n0 - .06 && r.n > .85, `доля ${n0} → ${r.n}`);
});

test('№6: звезда выковала C, N, O — чужих нет, строка «из твоей звезды», тяжёлые в притоке сразу', () => {
  const g = toStage('stars');
  g.ev('G.stage.cheat(); G.stage.supernova()');
  g.step(2.7 * 60);
  assert.equal(g.ev('G.stage.key'), 'atoms');
  assert.equal(g.ev('G.stage.alien.join()'), '');
  assert.match(g.ev('G.stage.origin'), /^Из твоей звезды: C ×\d+, N ×\d+, O ×\d+, P ×\d+, S ×\d+ \(в туманности каждого ×2\)\./, 'сколько чего принесла звезда');
  const h = heavyShare(g);
  assert.ok(h > .08 && h < .12, `${h}`);
  assert.doesNotMatch(g.ev('G.stage.steps0().filter(s => s.items).map(s => s.h).join()'), /пыль/);
});

test('№6: выковал только C — N, O пылью; с титула (звезды не было) — набор по умолчанию, без строки и без задержки', () => {
  const g = toStage('atoms');
  g.ev(enterWith([6, 6, 2, 1, 1, 1]));
  assert.equal(g.ev('G.stage.alien.join()'), '7,8,15,16');
  assert.match(g.ev('G.stage.origin'), /Из твоей звезды: C .*N, O, P, S она не выковала/);
  assert.equal(g.ev('G.stage.ions.filter(i => i.Z > 6).length'), 0);
  assert.ok(g.ev('G.stage.ions.some(i => i.Z === 6)'));
  g.ev('G.stage.enter(null)');
  assert.equal(g.ev('G.stage.alien.join()'), '');
  assert.equal(g.ev('G.stage.origin'), '');
  assert.ok(g.ev('AT_NEED.every(Z => G.stage.ions.some(i => i.Z === Z))'), 'каждого нужного — хотя бы по одному');
  const h = heavyShare(g);
  assert.ok(h > .08 && h < .12, `${h}`);
});
