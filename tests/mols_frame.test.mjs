// «Молекулы»: одна рамка притока и закона (REVIEW_NEON_6 §4 п. 6, «Молекулы» №3 и упущенное; урок 129). needEl считал
// тяжёлые в кадре-эталоне +20, закон брал в −5: принесённые висели в буфере между рамками, приток стоял, «Синтез HPO₃»
// за 300 с не варил ни одного. Теперь обе — M_FRAME; принесённый в пути — в счёте, течение несёт его в рамку; стрелки
// у края — к тяжёлым за кадром.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const toMols = (seed = 3) => {
  const g = loadGame({ mol0: true, seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  for (let i = 0; i < 9 && g.ev('G.stage.key') !== 'molecules'; i++) g.ev('advance(); G.trans = 99');
  g.step(240); g.ev('Cine.clear(); Spot.clear(); G.stage.life = 1e4');
  return g;
};

test('тяжёлый в буфере за рамкой закона — не в счёте needEl: приток зовёт его снова', () => {
  const g = toMols();
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; for (const m of S.m) if (m.atoms.length === 1 && m.atoms[0].el === 'P') m.dead = true;
    for (const [el] of M_HEAVY) if (el !== 'P') for (let i = 0; i < 4; i++) S.newMol(el, cam.x + i, cam.y + 1).age = 2; // прочих вдоволь — судим о P
    const [hw] = halfView(refZ()); const o = S.newMol('P', cam.x + hw + 2, cam.y); o.age = 2;
    const out = S.needEl(); o.x = cam.x; const inn = S.needEl(); return JSON.stringify({ out, inn, buf: inRef(cam.x + hw + 2, cam.y, 20) && !inRef(cam.x + hw + 2, cam.y, M_FRAME) }); })()`));
  assert.equal(r.buf, true, 'точка — в старом буфере');
  assert.equal(r.out, 'P', 'P за рамкой закона — его не хватает');
  assert.notEqual(r.inn, 'P', 'P в рамке — хватает');
});

test('принесённый тяжёлый: в пути — в счёте, течение несёт его в рамку закона', () => {
  const g = toMols();
  g.ev(`(() => { const S = G.stage; const [hw] = halfView(refZ()); globalThis.__o = S.newMol('P', cam.x + hw + 12, cam.y); __o.age = 2; __o.gift = S.t; __o.vx = __o.vy = 0; __o.thrown = 9; })()`);
  assert.equal(g.ev(`G.stage.m.filter(m => m === __o).length`), 1);
  g.step(60 * 7);
  assert.equal(g.ev('inRef(__o.x, __o.y, M_FRAME)'), true, `через 7 с в рамке: ${g.ev('(__o.x - cam.x).toFixed(1)')}`);
});

test('«Синтез HPO₃» сам варит фосфат без игрока (раньше за 300 с — ни одного)', () => {
  const g = toMols(3);
  g.ev('G.stage.res.add("HPO₃")');
  g.step(60 * 150);
  const n = g.ev(`(() => { const S = G.stage; return (S.inWorld()['HPO₃'] || 0) + S.inSoup('HPO₃'); })()`);
  assert.ok(n >= 1, `HPO₃ за 150 с: ${n}`);
});

test('стрелки у края — к свободным тяжёлым за кадром', () => {
  const g = toMols();
  const pts = JSON.parse(g.ev(`(() => { const S = G.stage; const [hw] = halfView(cam.z); S.newMol('S', cam.x + hw + 6, cam.y).age = 2;
    let got = null; const f = edgeArrows; edgeArrows = (p, n, sc) => { if (p.some(q => q[2] === 'S')) got = p.map(q => q[2]); return f(p, n, sc); };
    S.overlay(1); edgeArrows = f; return JSON.stringify(got); })()`));
  assert.ok(pts && pts.includes('S'), JSON.stringify(pts));
});
