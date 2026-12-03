// REVIEW_NEON_4 §4 п. 10, «Звёзды»: Кодекс посреди ямы — отмена, а не зажигание (№5); стоп-кадры понятий (№7); ⁴He недр
// — доля облака и с пеплом (№8); хвосты лупа: закон не платит в газе, выключенный — выключен, HUD не «с «Ядер»» (№9);
// «?» возвращает показ броска (№11).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toStars(seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'stars') g.ev('advance(); G.trans = 99');
  g.ev('Cine.clear(); Spot.clear()');
  g.step(240);
  return g;
}
const IGN = mu => `(() => { const S = G.stage; S.gas = S.gas.filter(q => q.m || !inView(q.x, q.y, 3));
  for (const q of S.gas) if (q.m) { q.x = P.x + Math.random() - .5; q.y = P.y + Math.random() - .5; }
  const n = Math.round(lerp(S.lo, S.hi, ${mu}));
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * 1.2; S.gas.push(S.puff(P.x + Math.cos(a) * d, P.y + Math.sin(a) * d, 0, 0, 1)); }
  S.ignite(P.x, P.y, ${mu}); })()`;

test('№5: держишь яму с комком в полосе, открыл и закрыл Кодекс — звезда не зажглась (отмена)', () => {
  const g = toStars();
  g.ev(`(() => { const S = G.stage; S.gas = S.gas.filter(q => !inView(q.x, q.y, 3)); const n = Math.round((S.lo + S.hi) / 2);
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * 1.2; S.gas.push(S.puff(P.x + Math.cos(a) * d, P.y + Math.sin(a) * d, 0, 0, 1)); }
    const [sx, sy] = W2S(P.x, P.y); mouse.x = sx; mouse.y = sy; mouse.down = true; for (let i = 0; i < 30; i++) update(1 / 60); })()`);
  assert.ok(g.ev('G.stage.near >= G.stage.lo && G.stage.near <= G.stage.hi'), `комок в полосе: ${g.ev('G.stage.near')}`);
  g.ev('Codex.open(); Codex.close(); for (let i = 0; i < 10; i++) update(1 / 60)');
  assert.equal(g.ev('G.stage.phase'), 'gas', 'Кодекс — не «отпустил»');
  assert.equal(g.ev('G.stage.well'), null);
});

test('№8: пепел в недрах не вытесняет протоны — ⁴He среди H и He ровно доля облака, строка о том же', () => {
  const g = toStars();
  g.ev(`(() => { const S = G.stage; for (let i = 0; i < 8; i++) S.gas.push({ x: P.x + rnd(-.5, .5), y: P.y + rnd(-.5, .5), vx: 0, vy: 0, he: true, li: false, m: '6,6', age: 1, s: 1, mine: true, src: null }); S.heP = .44; })()`);
  g.ev(IGN(.5));
  const r = JSON.parse(g.ev(`(() => { const C = G.stage.o.filter(o => Math.hypot(o.x - P.x, o.y - P.y) < ST_CORE * 1.05); return JSON.stringify({ he: C.filter(o => nkey(o) === '2,2').length, p: C.filter(o => nkey(o) === '1,0').length, c: C.filter(o => nkey(o) === '6,6').length, he0: G.stage.he0 }); })()`));
  assert.ok(r.c >= 1, 'пепел — в недрах');
  assert.ok(Math.abs(r.he / (r.he + r.p) - .44) < .05, JSON.stringify(r));
  assert.ok(Math.abs(r.he0 - r.he / (r.he + r.p)) < 1e-9, 'строка — та же доля');
});

test('№9: после лупа закон не платит в облаке, выключенный — выключен, гелий облака — «с пеплом»', () => {
  const g = toStars();
  g.ev(IGN(1));
  g.ev(`(() => { const S = G.stage; S.seen.add('6,6'); S.kn = 999; G.started = true; G.paused = false; S.buy(0); Uni.toggle(S, 'syn'); })()`);
  assert.equal(g.ev(`Uni.off(G.stage, 'syn')`), true);
  g.ev('G.stage.life = G.stage.clock - G.stage.ignAt + .05'); g.step(60 * 4);
  assert.equal(g.ev('G.stage.phase'), 'gas'); assert.equal(g.ev('G.stage.starN'), 1);
  assert.equal(g.ev(`Uni.off(G.stage, 'syn')`), true, 'выключенный закон — выключен и у новой звезды');
  g.ev(`Uni.toggle(G.stage, 'syn')`);
  const kn = g.ev('G.stage.kn'); g.ev('G.inT = G.T'); g.step(60 * 30);
  assert.equal(g.ev('G.stage.kn'), kn, 'в облаке закон ✦ не приносит');
  assert.match(g.ev('G.stage.hud().sub'), /с пеплом/);
});

test('№7: в недрах — стоп-кадры «Звезда горит», «Три гелия», «Путь к азоту»', () => {
  const g = toStars();
  g.ev(IGN(.5));
  g.ev(`(() => { const S = G.stage; const a = S.mk(2, 2, P.x, P.y), b = S.mk(2, 2, P.x + 1, P.y); a.age = b.age = 9; S.collide(a, b, (S.vBar(a, b) + S.vMax(a, b)) / 2, 'hand');
    const c = S.mk(6, 6, P.x + 3, P.y), p = S.mk(1, 0, P.x + 4, P.y); c.age = p.age = 9; S.collide(p, c, (S.vBar(p, c) + S.vMax(p, c)) / 2, 'hand'); })()`);
  const q = g.ev('Spot.q.map(s => s.txt).concat(Spot.on ? [Spot.txt] : [])');
  for (const t of ['Звезда горит', 'Три гелия', 'Путь к азоту']) assert.ok(q.includes(t), `${t}: ${q.join()}`);
});

test('№11: «?» возвращает показ броска в недрах (он — до первого броска)', () => {
  const g = toStars();
  g.ev(IGN(.5));
  g.ev('G.stage.sl.shots = 3');
  g.ev('helpAgain()');
  assert.equal(g.ev('G.stage.sl.shots'), 0);
});
