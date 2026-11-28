// REVIEW_NEON_4 §4 п. 10, «Атомы»: брошенный за край ион в счёте и одетым (№4); «росчерк» — разные электроны (№11);
// выбит пойманный тобой — ручная цена по оставшимся (№12); стоп-кадр возбуждённого атома (№9).
// «Молекулы»: бросок, крученный Q / E, летит без вращения (№9); экран конца ждёт «Венец», кольцо портрета не под
// подписью (№7); «✓» только на победе; стоп-кадры связи и барьера (№8); Кодекс — строение (№8).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toStage(key, seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== key) g.ev('advance(); G.trans = 99');
  g.ev('Cine.clear(); Spot.clear()');
  g.step(60);
  return g;
}
const J = (g, e) => JSON.parse(g.ev(`JSON.stringify(${e})`));
const spots = g => g.ev('Spot.q.map(s => s.txt).concat(Spot.on ? [Spot.txt] : [])');

test('«Атомы» №4: брошенный за край ион в счёте и голым, и одетым до конца', () => {
  const g = toStage('atoms');
  const r = J(g, `(() => { const S = G.stage, io = S.ion(6, S.zc.x + torL() * .5, S.zc.y, 1); S.ions.push(io); io.thr = true;
    const bare = S.counted(io); io.ne = 6; return { bare, full: S.counted(io), out: S.inNeb(io.x, io.y) }; })()`);
  assert.deepEqual(r, { bare: true, full: true, out: false });
});

test('«Атомы» №11: один электрон, пересёкший след четыре раза, — росчерк из одного', () => {
  const g = toStage('atoms');
  const r = J(g, `(() => { const S = G.stage; S.grab = null; S.strokeN = 0; S.strokeE = new Set(); S.st.best = 0;
    const e = { x: P.x, y: P.y, vx: 5, vy: 0 }, f = { x: P.x, y: P.y, vx: 5, vy: 0 };
    for (let i = 0; i < 4; i++) { e.vx = 5; S.brake(e, 'hand'); }
    const one = S.strokeN; S.brake(f, 'hand'); return { one, two: S.strokeN, best: S.st.best }; })()`);
  assert.deepEqual(r, { one: 1, two: 2, best: 2 });
});

test('«Атомы» №12: выбит пойманный тобой электрон — ручная цена по оставшимся', () => {
  const g = toStage('atoms');
  const r = J(g, `(() => { const S = G.stage, p = { vx: 1, vy: 0, hard: true };
    const a = S.ion(2, P.x, P.y, 1); a.ne = 2; a.hN = 2; S.ionize(a, p);
    const b = S.ion(2, P.x, P.y, 1); b.ne = 2; b.ex = 1; b.exH = 1; b.hN = 2; S.ionize(b, p);
    const c = S.ion(2, P.x, P.y, 1); c.ne = 2; c.hN = 1; S.ionize(c, p);
    return [a.hN, b.hN, c.hN]; })()`);
  assert.deepEqual(r, [1, 1, 1], 'второй (не твой) выбит — твой остался');
});

test('«Атомы» №9: поймал следом — стоп-кадр «Возбуждённый атом»', () => {
  const g = toStage('atoms');
  g.ev(`(() => { const S = G.stage, io = S.ion(1, P.x, P.y, 1); S.ions.push(io); S.capture(io, { by: 'hand' }); })()`);
  assert.ok(spots(g).includes('Возбуждённый атом'), spots(g).join());
});

test('«Молекулы» №9: взятое крутили Q / E — отпущенное летит без вращения', () => {
  const g = toStage('molecules');
  assert.equal(g.ev(`(() => { const S = G.stage, m = S.newMol('C', P.x, P.y); m.w = 2.6; S.launch(m, 30, 0); return m.w; })()`), 0);
});

test('«Молекулы» №7: кольцо портрета не заходит под подпись главной молекулы', () => {
  const g = toStage('molecules');
  for (const n of [3, 5, 9, 10]) {
    const svg = g.ev(`soupSvg(Array.from({ length: ${n} }, (_, i) => ({ f: 'X' + i, n: 'x', v: 1000 - i, star: false, g: { a: [['C', 0, 0, 0]], b: [] } })))`);
    const ring = [...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)" font-size="12"[^>]*>X\d/g)].map(m => [+m[1], +m[2]]);
    assert.equal(ring.length, n - 1);
    for (const [x, y] of ring) assert.ok(!(Math.abs(x - 320) < 130 && y > 230), `${n}: подпись кольца под главной (${x}, ${y})`);
  }
});

test('«Молекулы»: провал — без «✓» и не зелёным', () => {
  const g = toStage('molecules');
  g.ev('G.stage.clock = G.stage.life + 1'); g.step(2);
  assert.equal(g.ev('G.stage.failed'), true);
  const r = J(g, `(() => { let a = null; const f = hudClock; hudClock = (al, left, col) => { a = { left, col }; }; G.stage.overlay(1); hudClock = f; return a; })()`);
  assert.ok(!r.left.includes('✓'), r.left);
  assert.notDeepEqual(r.col, [140, 235, 170]);
});

test('«Молекулы» №8: первая связь рукой — стоп-кадр «Связь»; Кодекс говорит о строении', () => {
  const g = toStage('molecules');
  g.ev(`G.stage.tide = () => {}; G.stage.autoChem = () => {}`);
  g.ev(`(() => { const S = G.stage, O = S.newMol('O', P.x, P.y), H = S.newMol('H', P.x + 20, P.y); S.merge(O, 0, 0, H, 0, 0, 'hand', 1); })()`);
  assert.ok(spots(g).includes('Связь'), spots(g).join());
  const row = J(g, `CX.m.items().find(x => x.k === 'm:HCN')`);
  const txt = JSON.stringify(row);
  assert.match(txt, /строение/); assert.match(txt, /C≡N/);
});
