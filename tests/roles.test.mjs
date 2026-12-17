// Роль семейства: «Генерация X» не просто ещё один вид в мире — у каждого семейства своя польза.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toField() {
  const g = loadGame();
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light); g.ev(`Codex.see('ph')`);
  return g;
}
// отдать Вселенной рождение вида sp (как купленное исследование)
const give = (g, sp) => g.ev(`Codex.see('${sp}'); Codex.auto.add('${sp}'); G.stage.rs.coll = 1`);

test('e: e⁻ и e⁺ поворачивают друг к другу и гаснут в γγ — свет и ✦', () => {
  const g = toField(); give(g, 'e');
  g.ev(`(() => { const S = G.stage; globalThis.__a = S.mk('e', false, P.x + 1, P.y, Math.PI / 2, 1); globalThis.__b = S.mk('e', true, P.x - 1, P.y, Math.PI / 2, 1);
    for (const o of [__a, __b]) { o.born = 1; o.cd = 0; } globalThis.__kn = S.kn; })()`);
  for (let i = 0; i < 3 * 60 && !g.ev('__a.dead'); i++) g.step(1);
  assert.ok(g.ev('__a.dead && __b.dead'), 'пара встретилась');
  assert.ok(g.ev('G.stage.kn - __kn') >= 1, 'вспышка в кадре дала ✦');
  assert.ok(!g.ev(`G.stage.floats.some(f => f.txt.includes('+1 ✦') || f.txt.includes('+1 ⚡'))`), 'без надписи «+1 ✦ +1 ⚡» — только вспышка и искра');
});

test('e: без исследования параллельные e⁻ и e⁺ друг друга не ищут', () => {
  const g = toField(); g.ev(`Codex.see('e')`);
  g.ev(`(() => { const S = G.stage; globalThis.__a = S.mk('e', false, P.x + 1, P.y, Math.PI / 2, 1); globalThis.__b = S.mk('e', true, P.x - 1, P.y, Math.PI / 2, 1);
    for (const o of [__a, __b]) { o.born = 1; o.cd = 0; } })()`);
  g.step(60);
  assert.ok(g.ev('!__a.dead && !__b.dead'));
});

test('e: вспышка в кадре даёт ещё и ⚡; пара, что родила Z, — не вспышка', () => {
  const g = toField(); give(g, 'e');
  g.ev(`G.stage.en = 0; G.stage.eFl = E_FLASH_N - 1; G.stage.eFlash(P.x + 1, P.y)`); // платит каждая E_FLASH_N-я (урок 195)
  assert.equal(g.ev('G.stage.en'), 1);
  // e⁺e⁻ на резонансе Z (Z исследован) — родился Z, а не свет: ни ✦, ни надписи
  g.ev(`(() => { const S = G.stage; S.hig = 1; give2(); globalThis.__kn = S.kn; S.floats.length = 0;
    S.sqrtS = () => SM.Z.m; const a = S.mk('e', false, P.x + .1, P.y, Math.PI, 1), b = S.mk('e', true, P.x - .1, P.y, 0, 1);
    for (const o of [a, b]) { o.born = 1; o.cd = 0; } })()`.replace('give2();', `Codex.see('Z'); Codex.auto.add('Z');`));
  g.step(1);
  assert.ok(g.ev(`G.stage.p.some(o => o.sp === 'Z' && !o.dead)`), 'родился Z');
  assert.ok(!g.ev(`G.stage.floats.some(f => f.txt.startsWith('e⁺e⁻'))`), 'не γγ — не вспышка');
});

test('u, d: в любом наборе ароматов — столько троек, сколько из него можно сложить', () => {
  const g = toField();
  for (const [res, want] of [[['u', 'u', 'u', 'd'], 1], [['d', 'd', 'u', 'u', 'u'], 1], [['u', 'u', 'd', 'u', 'd', 'u'], 2], [['u', 'u', 'u'], 0]]) {
    g.ev(`G.stage.ep = 2; G.stage.udRes = ${JSON.stringify(res)}; G.stage.stock = 0; G.stage.stockQ = []; G.stage.startEpoch(3)`);
    assert.equal(g.ev('baryonTrios(G.stage.stockQ)'), want, res.join(''));
  }
});

