// Урок 343 (автор 27.12: «первый раз когда нам предлагают столкнуть, механика неочевидна новому игроку»): пара фотонов ждёт на
// поле, полоса и рисунок ведут по одному движению — подвести, зажать, держать, отпустить; хвостов у частиц нет.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const js = (g, c) => JSON.parse(g.ev(`JSON.stringify(${c})`));
const toDuo = (touch = false, seed = 5) => {
  const g = loadGame({ seed, touch });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev(`Codex.see('ph'); Cine.clear(); Spot.clear(); Beat.clear(); (() => { const S = G.stage; S.chap = 5; S.rs.ph = 2; S.joinOk = true; S.pairs = 0; S.en = 10; S.learn.card = true; S.learn.buy = true; S.p = []; S.sz = []; P.vx = P.vy = 0; mouse.has = false; mouse.down = false; })()`);
  g.step(2); return g;
};
/** вести круг к паре; down — кнопка зажата */
const lead = (g, n, down) => { for (let k = 0; k < n; k++) { g.ev(`(() => { const S = G.stage, [x, y] = W2S(S.duoC.x, S.duoC.y); mouse.x = x; mouse.y = y; mouse.has = true; mouse.idle = false; if (${down} && !mouse.down) mouse.clicked = true; mouse.down = ${down}; })()`); g.step(1); } };

test('пара встаёт в кадре, не у круга и не под карточкой; кружит на месте, круг её не съедает', () => {
  for (const touch of [false, true]) for (const seed of [1, 5, 9]) {
    const g = toDuo(touch, seed);
    const r = js(g, `(() => { const S = G.stage, C = S.duoC, [x, y] = W2S(C.x, C.y); return { n: S.duo.length, in: x > 0 && y > 0 && x < G.W && y < G.H, d: Math.hypot(C.x - P.x, C.y - P.y) - S.hr() }; })()`);
    assert.equal(r.n, 2); assert.ok(r.in, 'в кадре'); assert.ok(r.d > 1, 'не у круга');
    g.ev('P.x = G.stage.duoC.x; P.y = G.stage.duoC.y'); g.step(60 * 20);
    assert.equal(g.ev('G.stage.duo.every(o => !o.dead)'), true, 'двадцать секунд в круге, а фотоны на месте');
    assert.ok(g.ev('G.stage.duo.every(o => Math.hypot(o.x - G.stage.duoC.x, o.y - G.stage.duoC.y) < DUO_R + .05)'));
  }
});

test('по одному движению: подведи, зажми, держи, отпусти; первый же удар рождает частицу', () => {
  const g = toDuo(), ph = () => g.ev('G.stage.duoPh()'), say = () => g.ev('G.stage.duoSay()');
  assert.equal(ph(), 1); assert.match(say(), /Подведи к ним круг/);
  lead(g, 90, false); assert.equal(ph(), 2); assert.match(g.ev('G.stage.duoSay()'), /Зажми кнопку мыши и держи/);
  lead(g, 14, true); assert.ok(ph() >= 3); if (ph() === 3) assert.match(g.ev('G.stage.duoSay()'), /не отпускай/);
  lead(g, 60, true); assert.equal(ph(), 4); assert.match(g.ev('G.stage.duoSay()'), /Отпусти, и они столкнутся/);
  g.ev('render()'); lead(g, 40, false);
  assert.equal(g.ev('G.stage.pairs'), 1); assert.equal(ph(), 0); assert.equal(g.ev('G.stage.duo'), null);
});

test('щёлкнул или отпустил рано: сказано, что держать, ⚡ цела, пара снова на месте', () => {
  const g = toDuo(); lead(g, 90, false);
  const en = g.ev('G.stage.en'); lead(g, 5, true); lead(g, 20, false);
  assert.equal(g.ev('G.stage.pairs'), 0); assert.match(g.ev('G.stage.duoSay()'), /Рано отпустил/); assert.equal(g.ev('G.stage.en'), en);
  assert.equal(g.ev(`G.stage.floats.some(f => /снимать нечего/.test(f.txt))`), false, 'щелчок здесь — не снимок');
  g.step(60 * 5); assert.equal(g.ev('G.stage.duoPh()'), 2); assert.match(g.ev('G.stage.duoSay()'), /Зажми кнопку мыши/);
});

test('улетел далеко — пара встаёт рядом снова; на телефоне — про кнопку ◉', () => {
  const g = toDuo(true); g.ev('P.x = G.stage.duoC.x + viewRadius() * SZ_FAR + 2; P.y = G.stage.duoC.y; cam.x = P.x; cam.y = P.y'); g.step(3);
  assert.ok(g.ev('Math.hypot(torD(G.stage.duoC.x - P.x), torD(G.stage.duoC.y - P.y)) < viewRadius()')); assert.equal(g.ev('G.stage.duo.every(o => !o.dead && !(o.fade >= 0))'), true);
  g.ev('P.x = G.stage.duoC.x; P.y = G.stage.duoC.y'); assert.match(g.ev('G.stage.duoSay()'), /Держи кнопку ◉/);
});

test('у e, μ, τ нет светящейся палочки за спиной: путь показывает только след (drawTrail)', () => {
  const g = toDuo();
  const n = g.ev(`(() => { const S = G.stage, old = line, st = ctx.stroke; let n = 0; line = () => { n++; }; try { for (const sp of ['e', 'mu', 'ta']) for (const an of [false, true]) { const o = S.mk(sp, an, P.x, P.y, .5, .3); o.born = 1; S.drawLook(S.look(o), 200, 200, 20, 1, o); } } finally { line = old; } return n; })()`);
  assert.equal(n, 0);
});
