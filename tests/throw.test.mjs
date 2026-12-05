// Отпустил на ходу — удар, а не бросок (автор 05.12, урок 230: «баг, что когда детектор отпускают во время движения, то почему-то
// это срабатывает как отмена столкновения»). Прежде (бросок, THROW) кванты пары улетали вперёд — со стороны это и было «отменой».
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

test('урок 230: отпустил детектор на ходу — пара сталкивается, бросок выключен', () => {
  const g = loadGame({ seed: 5 });
  g.ev(PREP.start); g.ev(PREP.pump(.9)); g.ev(PREP.light); g.ev(`Codex.see('ph')`);
  assert.equal(g.ev('THROW'), false);
  const r = g.ev(`(() => { const S = G.stage; S.en = E_CAP;
    for (const o of S.p) if (!o.dead && Math.hypot(o.x - P.x, o.y - P.y) < S.fr() * 3) o.dead = true; update(1 / 60);
    const A = S.mk('ph', false, P.x + .5, P.y, 0, S.T), B = S.mk('ph', false, P.x - .5, P.y, Math.PI, S.T); A.born = B.born = 1; A.cd = B.cd = 2;
    mouse.clicked = true; mouse.down = true; let n = 0;
    while (n < 600 && !(S.focus && S.focus.cap.length === 2 && (S.focus.lv || 0) >= 1)) { update(1 / 60); n++; }
    const sm = S.smashN;
    P.vx = THROW_V * 2; P.vy = 0; mouse.down = false; update(1 / 60);
    const thrown = !!(A.thrown || B.thrown), mate = A.mate === B;
    P.vx = 0; for (let i = 0; i < 90; i++) update(1 / 60);
    return { thrown, mate, smash: S.smashN - sm }; })()`);
  assert.equal(r.thrown, false, 'не брошены вперёд');
  assert.ok(r.mate, 'летят друг в друга');
  assert.equal(r.smash, 1, 'удар засчитан');
});

test('урок 231: бросок выключен — испытания «пара броском» нет ни в одной главе', () => {
  const g = loadGame({ seed: 5 });
  for (const i of [0, 1, 2]) {
    assert.ok(g.ev(`G.stage.starPool(${i}).filter(s => /броском/.test(s.t)).every(s => s.off)`), `эпоха ${i + 1}: выключено`);
    for (let k = 0; k < 30; k++) assert.ok(!g.ev(`pickStars(G.stage.starPool(${i}), 6).some(s => /броском/.test(s.t))`), `эпоха ${i + 1}: не выпадает`);
  }
});
