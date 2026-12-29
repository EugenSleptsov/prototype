// Урок 356 (автор 29.12: «Да, делай» — второе решение «Атомов»): горячий фронт в главах 2 и 3. Мигает край, черта идёт через кадр, в полосе за
// ней недоодетые теряют всё сверх K-оболочки, лукошко кипит, целые атомы стоят, а перед чертой едет гребень электронов.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const SKIP = 'if (Cine.on) { Cine.t = 9; Cine.skip(); } if (Spot.on) { Spot.t = 9; Spot.skip(); }';
function atoms(ch = 2, seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'atoms') g.ev('advance(); G.trans = 99');
  g.ev(`globalThis.S = G.stage; Cine.clear(); Spot.clear(); for (const k of ['Горячий фронт', 'Электронное облако', 'Жёсткий УФ']) Known.add(Spot.key(k))`);
  for (let i = 0; i < 4; i++) { g.ev(SKIP); g.step(30); }
  // глава ch идёт, время главы стоит, вокруг пусто
  g.ev(`S.chap = ${ch}; S.chapAt = G.T; S.chPend = false; S.tickChapter = () => {}; S.ions = []; S.el = []; S.ph = []; S.clouds = []; S.vort = []; S.fe = []; S.front = null; S.frT = 99; S.bk.n = 0; P.vx = P.vy = 0; mouse.idle = true;
    globalThis.put = (Z, ne, dx, dy = 0, dn = false) => { const o = S.ion(Z, P.x + dx, P.y + dy, 1); o.vx = o.vy = 0; o.ne = ne; if (dn) o.dn = true; S.ions.push(o); return o; };
    globalThis.go = () => { S.frT = 0; S.tickFront(1 / 60); S.front.ux = 1; S.front.uy = 0; }`);
  return g;
}
/** довести фронт до места pos (в главе он идёт вправо) */
const to = (g, pos) => g.ev(`(() => { for (let i = 0; i < 60 * 40 && S.front && !(S.front.t > A_FR_WARN && S.front.pos >= ${pos}); i++) { S.tickFront(1 / 60); } })()`);

test('фронт приходит только в главах 2 и 3: первый через A_FR_T0, край мигает A_FR_WARN с, следующий через A_FR_GAP', () => {
  for (const ch of [1, 2, 3]) {
    const g = atoms(ch); g.ev('S.frT = A_FR_T0'); g.ev('for (let i = 0; i < 60 * (A_FR_T0 - 1); i++) S.tickFront(1 / 60)');
    assert.equal(g.ev('S.front'), null, 'рано'); g.ev('for (let i = 0; i < 90; i++) S.tickFront(1 / 60)');
    assert.equal(g.ev('!!S.front'), ch > 1, `глава ${ch}`); if (ch === 1) continue;
    g.ev('put(6, 4, 1); for (let i = 0; i < 60 * (A_FR_WARN - 1); i++) S.tickFront(1 / 60); render()');
    assert.equal(g.ev('S.hotAt(P.x, P.y)'), false, 'пока мигает — ничего не горит'); assert.equal(g.ev('S.ions[0].ne'), 4);
    g.ev('for (let i = 0; i < 60 * 40 && S.front; i++) S.tickFront(1 / 60)'); assert.equal(g.ev('S.front'), null, 'прошёл'); assert.equal(g.ev('S.frT'), g.ev('A_FR_GAP'));
  }
});

test('в полосе недоодетый теряет всё сверх K-оболочки, целый твой атом стоит; сорванное едет гребнем', () => {
  const g = atoms(); g.ev('globalThis.a = put(8, 5, -1); globalThis.b = put(6, 6, -1, 1, true); globalThis.c = put(2, 1, -1, -1); go()');
  to(g, 0); assert.equal(g.ev('a.ne'), 2, 'O⁵ → K-оболочка'); assert.equal(g.ev('b.ne'), 6, 'целый C'); assert.equal(g.ev('c.ne'), 1);
  assert.equal(g.ev('S.st.stripped'), 3); assert.equal(g.ev('S.el.filter(e => e.sw !== undefined).length'), 3); g.ev('render()');
  assert.ok(g.ev(`S.floats.some(f => /O: фронт сорвал 3 e⁻/.test(f.txt))`), g.ev('S.floats.map(f => f.txt).join("|")'));
});

test('лукошко кипит только в полосе: A_FR_BOIL в секунду, впереди и позади полосы цело', () => {
  const g = atoms(); g.ev('S.bk.n = 30; S.bk.x = P.x; S.bk.y = P.y; go()');
  to(g, -.5); assert.equal(g.ev('S.bk.n'), 30, 'черта ещё не дошла'); to(g, g.ev('A_FR_W') + .5);
  const lost = 30 - g.ev('S.bk.n'), want = g.ev('A_FR_BOIL * A_FR_W / A_FR_V'); assert.ok(Math.abs(lost - want) <= 2, `потеряно ${lost}, ждали ${want}`);
  const n = g.ev('S.bk.n'); to(g, 1e9); assert.equal(g.ev('S.bk.n'), n, 'полоса ушла: газ остыл'); assert.ok(g.ev(`S.floats.some(f => /фронт унёс из лукошка/.test(f.txt))`));
});

test('гребень: свободные электроны и облако черта сгребает перед собой, не больше A_FR_HEAP, и они едут с ней', () => {
  const g = atoms(); g.ev(`for (let i = 0; i < 90; i++) S.el.push({ x: P.x - 3 + (i % 10) * .1, y: P.y - 4 + i * .08, vx: 0, vy: 0, k: 0, slow: 0, brk: 0, by: null, age: 1 }); go()`);
  to(g, 0); const n = g.ev('S.el.filter(e => !e.dead && e.sw !== undefined).length'); assert.ok(n >= 30 && n <= g.ev('A_FR_HEAP'), `в гребне ${n}`);
  const c = atoms(); c.ev('S.addCloudAt(P.x - 2, P.y, 30); go()'); to(c, 0); assert.equal(c.ev('S.clouds.filter(c => c.gone < 0).length'), 0, 'облако сметено');
  assert.equal(c.ev('S.el.filter(e => e.sw !== undefined).length'), c.ev('A_FR_LUMP'));
});

test('самый первый фронт стоит у края, пока его не объяснит стоп-кадр: лукошко не выкипает раньше рассказа', () => {
  const g = atoms(); g.ev(`Known.forget(Spot.key('Горячий фронт')); S.bk.n = 20; go()`);
  g.ev('Spot.gap = 0; S.front.t = A_FR_WARN - .02'); // прошлая пауза была только что
  let k = 0; for (; k < 60 * 20 && !g.ev(`Spot.on && Spot.txt === 'Горячий фронт'`); k++) g.ev(`if (Spot.on && Spot.txt !== 'Горячий фронт') { Spot.t = 9; Spot.skip(); } S.bk.n = 20; tick(1 / 60)`);
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Горячий фронт'); assert.ok(k > 60 * 5, `ждал перерыва: ${(k / 60).toFixed(1)} с`);
  assert.equal(g.ev('S.hotAt(S.bk.x, S.bk.y)'), false, 'до лукошка не дошёл'); assert.equal(g.ev('S.st.boiled'), 0);
  assert.equal(g.ev('inView(...S.frNear(S.front), 0)'), true, 'черта видна'); g.ev('render()');
  // объяснить так и не вышло (кнопка зажата) — дольше A_FR_HOLD он не стоит
  const h = atoms(); h.ev(`Known.forget(Spot.key('Горячий фронт')); go(); S.front.t = A_FR_WARN - .02; Spot.show = () => {}`); h.ev('for (let i = 0; i < 60 * (A_FR_HOLD + 8); i++) S.tickFront(1 / 60)');
  assert.ok(h.ev('!S.front || S.front.pos > 0'), 'пошёл');
});
