// Уроки 358 и 360. Автор 29.12: «давай баланс урона сделаем 1/3/5 для ложного вакуума + пузырь добавь ему немного здоровья и если у него меньше
// 50%, то он начинает активнее стрелять сгустками, после 25% он может стрелять красным сгустком, который забирает всю энергию детектора и
// лечит себя соответственно»; «давай удары будут стоить 1,2,3,5 <- делаем последнее столкновение самое сильное, дороже».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

/** живой пузырь у круга, света нет, шкала 8 ⚡, здоровье hp, стоп-кадры о каплях уже видел (red — и о красной) */
const fight = (hp, red = true) => {
  const g = loadGame({ seed: 7 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light); g.ev(PREP.hit);
  g.ev(`(() => { const S = G.stage; S.pairs = 1; S.handSp.add('e'); for (const k of ['ph', 'e', 'mu', 'ta']) Codex.see(k); Known.add('done:light'); S.chap = 5.7; Cine.clear(); Spot.clear(); })()`);
  g.step(100); g.ev(`(() => { const S = G.stage, W = S.wall; Spot.clear(); Known.add(Spot.key('Пузырь стреляет')); ${red ? 'Known.add(Spot.key(FB_RED));' : ''} S.populate = () => {}; S.p = []; S.en = 8; W.hp = ${hp}; W.fcd = 9; W.sh = []; W.aim = -1; W.vol = 1; P.vx = P.vy = 0; mouse.idle = true; })()`);
  return g;
};
const until = (g, cond, max = 900) => { let k = 0; for (; k < max && !g.ev(cond); k++) g.step(1); return k; };

test('пузырь крепче: 26 бусин, предел 36; урон e 1, μ 3, τ 5', () => {
  const g = loadGame(); assert.deepEqual(JSON.parse(g.ev('JSON.stringify([WALL_HP, WALL_MAX, WALL_DMG])')), [26, 36, { e: 1, mu: 3, ta: 5 }]);
});

test('меньше половины бусин — очереди чаще и по две капли, об этом надпись', () => {
  const gap = hp => { const g = fight(hp); g.ev('G.stage.wall.fcd = 0'); until(g, 'G.stage.wall.aim >= 0'); const n = g.ev('G.stage.wall.left'); until(g, 'G.stage.wall.aim < 0'); return [n, g.ev('G.stage.wall.fcd * G.stage.wall.ease ** 2'), g.ev(`G.stage.capts.some(c => /стреляет чаще/.test(c.txt))`)]; };
  const a = gap(26), b = gap(12), g = loadGame();
  assert.deepEqual(a, [1, g.ev('FB_CD'), false]); assert.equal(b[0], 2); assert.ok(Math.abs(b[1] - g.ev('FB_CD2')) < 1e-9); assert.equal(b[2], true); assert.ok(b[1] < a[1]);
});

test('меньше четверти — первая очередь сразу и красная: одна большая капля, забирает все ⚡ и лечит пузырь на столько же; дальше красная через раз', () => {
  const g = fight(5); g.ev('G.stage.wall.fcd = 9'); const k = until(g, 'G.stage.wall.aim >= 0'); assert.ok(k <= 60 * g.ev('FB_NOW') + 2, `ждали ${k} кадров`);
  assert.equal(g.ev('G.stage.wall.red'), true); assert.equal(g.ev('G.stage.wall.left'), 1); assert.equal(g.ev('G.stage.fbT()'), g.ev('FB_RAIM')); g.step(30); g.ev('render()');
  until(g, 'G.stage.wall.sh.length'); assert.equal(g.ev('G.stage.wall.sh[0].red'), true); g.ev('render()');
  until(g, 'G.stage.wall.got'); assert.equal(g.ev('G.stage.en'), 0, 'шкала пуста'); assert.equal(g.ev('G.stage.wall.hp'), 5 + 8 * g.ev('WALL_HEAL'), 'вылечился на столько же');
  assert.ok(g.ev(`G.stage.floats.some(f => /красная капля: −8 ⚡/.test(f.txt))`)); assert.ok(g.ev(`G.stage.capts.some(c => /Красная капля забрала все ⚡/.test(c.txt))`));
  const h = fight(5), seq = []; for (let i = 0; i < 4; i++) { h.ev('G.stage.wall.fcd = 0; G.stage.en = 8; G.stage.wall.hp = 5'); until(h, 'G.stage.wall.aim >= 0'); seq.push(h.ev('G.stage.wall.red')); until(h, 'G.stage.wall.aim < 0'); h.ev('G.stage.wall.sh = []'); }
  assert.deepEqual(seq, [true, false, true, false]);
});

test('красную капельку можно пропустить мимо: ушёл с пунктира — ⚡ целы', () => {
  const g = fight(5); until(g, 'G.stage.wall.sh.length');
  g.ev('(() => { const s = G.stage.wall.sh[0], R = G.stage.hr() + FB_RR + .2; P.x += -s.dy * R; P.y += s.dx * R; G.stage.wall.fcd = 99; })()'); g.step(Math.ceil(60 * g.ev('FB_L')) + 2);
  assert.equal(g.ev('G.stage.wall.got'), 0); assert.equal(g.ev('G.stage.en'), 8); assert.equal(g.ev('G.stage.wall.hp'), 5);
});

test('первую красную объясняет стоп-кадр, один раз; пока держишь удар, она не вылетает', () => {
  const g = fight(5, false); until(g, 'G.stage.wall.red'); g.ev(`G.stage.explain0 = G.stage.explain; G.stage.explain = () => false`); // держит удар: стоп-кадру не встать
  g.step(60 * 4); assert.equal(g.ev('G.stage.wall.sh.length'), 0, 'ждёт'); assert.equal(g.ev('G.stage.wall.red'), true);
  g.ev('G.stage.explain = G.stage.explain0'); until(g, 'Spot.on', 120); assert.equal(g.ev('Spot.txt'), 'Красная капля'); assert.doesNotMatch(g.ev('Spot.sub'), /—|справа|внизу/);
  g.ev('Spot.clear()'); const n = until(g, 'G.stage.wall.sh.length'); assert.ok(n >= 60 * g.ev('FB_RAIM') - 2, `времени уйти сполна: ${n}`);
});

test('удар: ступени стоят 1, 2, 3 и 5 ⚡; не хватает на последнюю — сила остаётся третьей; разжал — вернулось всё', () => {
  const g = loadGame({ seed: 7 }); g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light); g.ev(PREP.hit); g.ev(`for (const k of ['ph', 'e', 'mu', 'ta', 'u', 'g']) Codex.see(k); G.stage.lvTop = () => LV_N`);
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(LV_COST)')), [0, 1, 2, 3, 5]);
  const hold = en => JSON.parse(g.ev(`(() => { const S = G.stage; S.focus = null; S.holding = false; mouse.down = false; __step(30); for (const o of S.p) if (Math.hypot(o.x - P.x, o.y - P.y) < S.fr() * 1.6) o.dead = true; update(1 / 60); S.en = ${en};
    const A = S.mk('ph', false, P.x + .5, P.y, 0, S.T), B = S.mk('ph', false, P.x - .5, P.y, Math.PI, S.T); A.born = B.born = 1; A.cd = B.cd = 2; mouse.clicked = true; mouse.down = true;
    for (let n = 0; n < 60 * 9; n++) { for (const o of S.p) if (o !== A && o !== B && Math.hypot(o.x - P.x, o.y - P.y) < S.fr() * 1.6) o.dead = true; S.en = Math.min(S.en, ${en}); update(1 / 60); } const r = [S.focus.lv, S.en, S.focus.spent]; S.drop(); r.push(S.en); mouse.down = false; return JSON.stringify(r); })()`));
  assert.deepEqual(hold(6), [4, 1, 5, 6]); const a = hold(4); assert.deepEqual(a, [3, 1, 3, 4], 'на последнюю ступень нужно ещё 2 ⚡');
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify([1, 2, 3, 4].map(zap))')), ['⚡', '⚡⚡', '⚡⚡⚡', '⚡⚡⚡⚡⚡'], 'сила удара — молниями по его цене');
});
