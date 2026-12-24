// Случайные столкновения повторяют вещество, которое игрок уже создал сам (урок 320); запас u/d складывается в тройки.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toField() {
  const g = loadGame();
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light); g.ev(`Codex.see('ph')`);
  return g;
}
// случайная встреча двух фотонов на ступени, где родится e⁻e⁺ (руками — удар 1 ⚡): родилось ли вещество
const meet = g => g.ev(`(() => { const S = G.stage; S.hz = []; S.hzCd = 999; const n = S.p.filter(o => o.sp === 'e' && !o.dead).length;
  const a = S.mk('ph', false, P.x + 3, P.y, 0, S.lvE(1) / 2), b = S.mk('ph', false, P.x + 3.1, P.y, Math.PI, S.lvE(1) / 2); a.born = b.born = 1;
  a.lv = 1; a.lvAt = S.t; const ok = !!S.collide(a, b, true); return ok && S.p.filter(o => o.sp === 'e' && !o.dead).length === n + 2; })()`);

test('случайный удар: вид, которого ты ещё не создавал, сам не рождается', () => {
  const g = toField();
  assert.equal(meet(g), false);
});

test('случайный удар: вещество, созданное тобой, рождается и само, но не больше MAT_CAP частиц вида', () => {
  const g = toField(); g.ev(`Codex.see('e'); G.stage.collSelf(P.x, P.y)`);
  assert.equal(meet(g), true, 'пара e⁻e⁺ из случайной встречи');
  let n = 0; for (let i = 0; i < 20; i++) if (meet(g)) n++;
  const have = g.ev(`G.stage.p.filter(o => o.sp === 'e' && !o.dead && !(o.fade >= 0)).length`), cap = g.ev('MAT_CAP');
  assert.ok(have >= cap && have <= cap + 1, `в мире ${have} при потолке ${cap}`);
  assert.ok(n < 20, 'дальше кванты просто разлетаются');
});

test('случайный удар: тяжёлое рождаешь только ты — вместо мюона случайная встреча даёт электроны', () => {
  const g = toField(); g.ev(`Codex.see('e'); Codex.see('mu')`);
  assert.equal(g.ev(`G.stage.selfOk('mu')`), false);
  assert.equal(g.ev(`G.stage.pickCell('phph', 2, G.stage.lvE(2), true).c`), 'e');
  assert.equal(g.ev(`G.stage.pickCell('phph', 2, G.stage.lvE(2)).c`), 'mu', 'руками мюон рождается');
});

test('случайный удар: бозоны Вселенная сама не рождает (H — место круга поля, его ставит твой удар)', () => {
  const g = toField();
  g.ev(`for (const k of ['W', 'Z', 'H']) Codex.see(k); G.stage.ep = 2; G.stage.hig = 1`);
  assert.equal(g.ev(`G.stage.cellWhy({ c: 'H' }, 1e4, true)`), 'auto');
  assert.equal(g.ev(`G.stage.cellWhy({ c: 'H' }, 1e4)`), '', 'руками можно');
  assert.equal(g.ev(`(() => { const S = G.stage; S.sqrtS = () => SM.Z.m; const a = S.mk('e', false, P.x + .1, P.y, Math.PI, 1), b = S.mk('e', true, P.x - .1, P.y, 0, 1);
    return S.annihilate(a, b, true).map(o => o.sp).join(); })()`), 'ph,ph', 'на резонансе Z случайная пара гаснет в свет');
});

test('u, d: в любом наборе ароматов — столько троек, сколько из него можно сложить', () => {
  const g = toField();
  for (const [res, want] of [[['u', 'u', 'u', 'd'], 1], [['d', 'd', 'u', 'u', 'u'], 1], [['u', 'u', 'd', 'u', 'd', 'u'], 2], [['u', 'u', 'u'], 0]]) {
    g.ev(`G.stage.ep = 2; G.stage.udRes = ${JSON.stringify(res)}; G.stage.stock = 0; G.stage.stockQ = []; G.stage.startEpoch(3)`);
    assert.equal(g.ev('baryonTrios(G.stage.stockQ)'), want, res.join(''));
  }
});

