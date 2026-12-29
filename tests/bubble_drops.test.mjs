// Капли пузыря «Ложного вакуума» (урок 344, автор 27.12: «пусть ложный вакуум испускает фиолетовые сгустки которые могут энергию забирать,
// идея что надо уворачиваться»; «пузырь еще не побежден, а уже пишет -- возьми 4 и узнай что родится»)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

/** живой пузырь у круга, света нет, шкала en ⚡, до выстрела wait с */
const toFight = (en = 8, wait = 0) => {
  const g = loadGame({ seed: 7 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light); g.ev(PREP.hit);
  g.ev(`(() => { const S = G.stage; S.pairs = 1; S.handSp.add('e'); for (const k of ['ph', 'e', 'mu', 'ta']) Codex.see(k); Known.add('done:light'); S.chap = 5.7; Cine.clear(); Spot.clear(); })()`);
  g.step(100); g.ev(`(() => { const S = G.stage, W = S.wall; Spot.clear(); S.populate = () => {}; S.p = []; S.en = ${en}; W.hp = WALL_HP; W.fcd = ${wait}; W.sh = []; W.aim = -1; P.vx = P.vy = 0; mouse.idle = true; })()`);
  assert.equal(g.ev('G.stage.wall.st'), 1);
  return g;
};
/** закрыть кадр, если он встал, и идти до условия; сколько кадров прошло */
const until = (g, cond, max = 600) => { let k = 0; for (; k < max && !g.ev(cond); k++) { g.step(1); g.ev('Spot.clear()'); } return k; };

test('капля: край вздувается FB_AIM с, замирает за FB_LOCK с, капля летит по прямой в круг, забирает ⚡ и лечит пузырь', () => {
  const g = toFight(8); g.ev(`Known.add(Spot.key('Пузырь стреляет')); G.stage.wall.hp = 15`);
  g.step(1); assert.ok(g.ev('G.stage.wall.aim') >= 0, 'бугор пошёл'); assert.equal(g.ev('G.stage.wall.sh.length'), 0);
  g.step(Math.round(60 * (g.ev('FB_AIM') - g.ev('FB_LOCK') / 2)));
  const a = g.ev('G.stage.wall.fa'); g.ev('P.y += .4; P.x += .4'); g.step(3); assert.equal(g.ev('G.stage.wall.fa'), a, 'замер: за кругом больше не ведёт'); g.ev('P.y -= .4; P.x -= .4');
  until(g, 'G.stage.wall.sh.length'); assert.equal(g.ev('G.stage.wall.sh.length'), 1);
  const hp = g.ev('G.stage.wall.hp'); g.ev('render()');
  until(g, 'G.stage.wall.got');
  assert.equal(g.ev('G.stage.wall.got'), 1); assert.equal(g.ev('G.stage.en'), 8 - g.ev('FB_DRAIN'));
  assert.equal(g.ev('G.stage.wall.hp'), hp + g.ev('FB_DRAIN * WALL_HEAL'), 'отнятая ⚡ для него как фотон');
  assert.ok(g.ev('G.stage.joltK()') > 0, 'круг вздрогнул'); assert.ok(g.ev(`G.stage.floats.some(f => /капля: −1 ⚡/.test(f.txt))`));
  assert.ok(g.ev(`G.stage.capts.some(c => /уходи вбок/.test(c.txt))`), 'что делать — надпись'); g.ev('render()');
});

test('капля: ушёл вбок — мимо, ⚡ цела; гаснет через FB_L с', () => {
  const g = toFight(8); g.ev(`Known.add(Spot.key('Пузырь стреляет'))`);
  until(g, 'G.stage.wall.sh.length'); g.ev('(() => { const s = G.stage.wall.sh[0], R = G.stage.hr() + FB_R + .2; P.x += -s.dy * R; P.y += s.dx * R; })()');
  g.ev('G.stage.wall.fcd = 99'); g.step(Math.ceil(60 * g.ev('FB_L')) + 2);
  assert.equal(g.ev('G.stage.wall.got'), 0); assert.equal(g.ev('G.stage.en'), 8); assert.equal(g.ev('G.stage.wall.sh.length'), 0);
  assert.ok(g.ev('G.stage.wall.near'), 'сказали «мимо!»');
});

test('первый бугор объясняет стоп-кадр, один раз; после него бугор растёт заново', () => {
  const g = toFight(8);
  let k = 0; for (; k < 120 && !g.ev('Spot.on'); k++) g.step(1);
  assert.equal(g.ev('Spot.on'), true); assert.ok(g.ev('G.stage.wall.aim') > g.ev('FB_AIM') * .5, 'на кадре бугор вырос, пунктир виден'); assert.equal(g.ev('G.stage.wall.sh.length'), 0, 'капля ещё не вылетела');
  g.ev('Spot.clear()'); const n = until(g, 'G.stage.wall.sh.length'); assert.ok(n >= 60 * g.ev('FB_AIM') - 2, `времени уйти сполна: ${n}`);
  g.ev('G.stage.wall.sh = []; G.stage.wall.fcd = 0'); for (let i = 0; i < 80; i++) { g.step(1); assert.equal(g.ev('Spot.on'), false); }
});

test('крепкий пузырь бросает одну каплю, осталась половина бусин — две; у круга меньше FB_EN ⚡ — не стреляет', () => {
  const g = toFight(8); assert.equal(g.ev('G.stage.fbN()'), 1); g.ev(`Known.add(Spot.key('Пузырь стреляет')); G.stage.wall.hp = WALL_HP / 2`); assert.equal(g.ev('G.stage.fbN()'), 2);
  g.step(1); let mx = 0; for (let i = 0; i < 100; i++) { g.ev('G.stage.en = 8; P.x = G.stage.wall.x + G.stage.wall.r + 5; P.y = G.stage.wall.y; P.vx = P.vy = 0'); g.step(1); mx = Math.max(mx, g.ev('G.stage.wall.sh.length')); }
  assert.equal(mx, 2); assert.equal(g.ev('G.stage.wall.vol'), 1, 'это одна очередь');
  const h = toFight(8); h.ev('G.stage.en = FB_EN - 1'); for (let i = 0; i < 200; i++) { h.step(1); h.ev('G.stage.en = FB_EN - 1'); }
  assert.equal(h.ev('G.stage.wall.vol'), 0, 'пустого не добивает');
});

test('пузырь лопнул или закрыл Вселенную — капель нет; «Ещё раз» — первая через FB_FIRST с и дальше реже', () => {
  const g = toFight(8); g.ev(`Known.add(Spot.key('Пузырь стреляет'))`); until(g, 'G.stage.wall.sh.length');
  g.ev('G.stage.wallFull()'); assert.equal(g.ev('G.stage.wall.sh.length'), 0); assert.equal(g.ev('G.stage.wall.aim'), -1);
  g.ev('G.stage.wallAgain()'); assert.equal(g.ev('G.stage.wall.fcd'), g.ev('FB_FIRST')); assert.ok(g.ev('G.stage.wall.ease') < 1);
  const h = toFight(8); h.ev(`Known.add(Spot.key('Пузырь стреляет'))`); until(h, 'G.stage.wall.sh.length'); h.ev(`G.stage.wall.hp = 1; (() => { const S = G.stage, W = S.wall, o = S.mk('e', false, W.x - W.r - .1, W.y, 0, 1); o.born = 1; o.own = true; })()`);
  until(h, 'G.stage.wall.st === 2'); assert.equal(h.ev('G.stage.wall.st'), 2); assert.equal(h.ev('G.stage.wall.sh.length'), 0);
});

test('держишь пару, пузырь цел: о полном ударе ни слова, подсказка — о пузыре; лопнул — «держи до ⚡⚡⚡⚡⚡»', () => {
  const g = toFight(8, 99);
  const say = (lv, near, st = 1) => g.ev(`(() => { const S = G.stage, W = S.wall; W.st = ${st}; S.p = []; S.smashN = 99; S.learn.snap = S.learn.smash = true; S.full = true; const a = S.mk('ph', false, P.x + .1, P.y, 0, 2), b = S.mk('ph', false, P.x - .1, P.y, 0, 2); a.born = b.born = 1; a.cap = b.cap = true;
    S.focus = { cap: [a, b], q: ${lv} / LV_N, lv: ${lv}, ang: 0, t: 1, r: 1 }; W.x = P.x + (${near} ? W.r + 1.2 : W.r + 7); W.y = P.y;
    const L = [], f = tipLine; globalThis.tipLine = (t, ...r) => { L.push(t); return f(t, ...r); }; try { S.drawHint(300, 300, 40); } finally { globalThis.tipLine = f; S.focus = null; } return L.join(' | '); })()`);
  const far = say(1, false), nearLow = say(1, true), top = say(3, true);
  for (const t of [far, nearLow, top]) assert.doesNotMatch(t, /⚡⚡⚡⚡|узнай, что родится/, t);
  assert.match(far, /подведи пару к пузырю/); assert.match(nearLow, /чем дольше держишь/); assert.match(top, /полетит в пузырь/);
  assert.match(say(3, true, 2), /держи до ⚡⚡⚡⚡/);
});
