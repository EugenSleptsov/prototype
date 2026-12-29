// Аннигиляция (урок 345, автор 27.12): глюон заряжает щит, сам щит заряжается медленнее; побеждённый антикварк разлетается на осколки
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

/** эпоха 4, волн и супа нет, в мире пусто */
const toAnn = () => {
  const g = loadGame({ seed: 5 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(`for (const k of ['ph', 'e', 'u', 'd', 'g', 'H']) Codex.see(k); G.stage.startEpoch(3); Cine.clear(); Spot.clear()`); g.step(2);
  g.ev(`(() => { const S = G.stage; S.chap = 9; S.wave.cd = 1e9; S.soupCd = 1e9; S.populate = () => {}; S.spawnQuantum = () => {}; S.p = []; S.stock = 0; S.stockQ = []; S.trioN = 0; P.vx = P.vy = 0; mouse.idle = true; Cine.clear(); Spot.clear(); })()`);
  return g;
};

test('щит сам заряжается за SH_T с, глюон в круге даёт GLU_SH и тратится; щит полон — глюон летит дальше', () => {
  const g = toAnn(); g.ev('G.stage.sh.lv = 2; G.stage.shield = 0'); g.step(60 * 2); // ступень II — за неё SH_T и назван
  assert.ok(Math.abs(g.ev('G.stage.shield') - 2 / g.ev('SH_T')) < .02, 'сам, но медленно');
  const put = d => g.ev(`(() => { const o = G.stage.mk('g', false, P.x + ${d}, P.y, 0, 1); o.born = 1; globalThis.__g = o; })()`);
  g.ev('G.stage.shield = .2'); put(.3); g.step(1);
  assert.ok(Math.abs(g.ev('G.stage.shield') - .2 - g.ev('GLU_SH')) < .01); assert.equal(g.ev('__g.dead'), true); assert.ok(g.ev('G.stage.shGl') > 0, 'дуга вспыхнула'); g.ev('render()');
  g.ev('G.stage.shield = 1'); put(.3); g.step(1); assert.ok(!g.ev('__g.dead'), 'полному щиту он не нужен');
});

test('щит не полон — глюон рядом сам сворачивает к кругу; щит, разрядившийся в руке, от глюона поднимается снова', () => {
  const g = toAnn(); g.ev('G.stage.shield = .1');
  g.ev(`(() => { const S = G.stage, o = S.mk('g', false, P.x + S.hr() * 1.6, P.y, Math.PI / 2, 1); o.born = 1; globalThis.__g = o; })()`);
  g.step(90); assert.equal(g.ev('__g.dead'), true, 'прилетел в круг');
  g.ev(`(() => { const S = G.stage; S.shield = .02; S.focus = { cap: [], q: 0, lv: 0, ang: 0, t: 1, r: 1 }; mouse.down = true; mouse.idle = false; S.tickShield(.2); })()`);
  assert.equal(g.ev('G.stage.focus.off'), true, 'разрядился в руке');
  g.ev(`G.stage.gluSh(G.stage.mk('g', false, P.x, P.y, 0, 1))`); assert.equal(g.ev('G.stage.shUp()'), true, 'снова поднят');
});

test('отбитый щитом антикварк через EJ_T с разлетается на осколки, осколки гаснут; тяжёлый — только с последнего удара, и осколков больше', () => {
  const g = toAnn(); const put = (sp, hv = 0) => g.ev(`(() => { const S = G.stage, o = S.mk('${sp}', true, P.x + S.hr(), P.y, 0, 1); o.born = 1; o.wave = true; if (${hv}) o.hv = o.hv0 = ${hv}; globalThis.__a = o; })()`);
  put('u'); g.ev('G.stage.shieldPulse()'); assert.equal(g.ev('__a.ej'), true); assert.equal(g.ev('G.stage.shards.length'), 0, 'сперва отлетает');
  g.step(Math.ceil(60 * g.ev('EJ_T[1]')) + 2); assert.equal(g.ev('__a.dead'), true); assert.equal(g.ev('G.stage.shards.length'), g.ev('SHARD_N')); g.ev('render()');
  g.step(Math.ceil(60 * g.ev('SHARD_T')) + 2); assert.equal(g.ev('G.stage.shards.length'), 0);
  put('c', 2); g.ev('G.stage.shield = 1; G.stage.shieldPulse()'); assert.ok(!g.ev('__a.ej'), 'первый удар не добил'); assert.ok(g.ev('G.stage.shards.length') < g.ev('SHARD_N'), 'откололось немного');
  g.ev('G.stage.shards = []; __a.rep = 0; __a.x = P.x + G.stage.hr(); __a.y = P.y; G.stage.shieldPulse()'); g.step(Math.ceil(60 * g.ev('EJ_T[1]')) + 2);
  assert.equal(g.ev('G.stage.shards.length'), g.ev('SHARD_N + SHARD_H')); assert.equal(g.ev('__a.dead'), true);
});

test('осколков не больше SHARD_MAX; о перекраске кварков нигде ни слова', () => {
  const g = toAnn(); g.ev(`for (let i = 0; i < 60; i++) G.stage.shatter(G.stage.mk('u', true, P.x + 2, P.y, 0, 1), SHARD_N)`);
  assert.equal(g.ev('G.stage.shards.length'), g.ev('SHARD_MAX'));
  assert.doesNotMatch(g.ev(`JSON.stringify(G.stage.steps())`), /перекрас/); assert.equal(g.ev('typeof G.stage.recolor'), 'undefined');
});
