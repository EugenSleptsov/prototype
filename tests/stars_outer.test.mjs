// Прототип уровня 4 с внешним слоем (?stars=1, js/s_star2.js, урок 361): снаружи ты сам звезда — ешь газ и звёзды меньше себя,
// сжимаешься удержанием, ныряешь в недра прежнего уровня и выныриваешь обратно
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadGame, PREP, ROOT } from './harness.mjs';

const PAUSE = 'if (Cine.stop) { Cine.t = 9; Cine.skip(); } if (Spot.on) { Spot.t = 9; Spot.skip(); }';
function outer(seed = 1, chap = 1) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light); g.ev('STAGES[3] = Star2');
  while (g.ev('G.stage.key') !== 'stars') g.ev('advance(); G.trans = 99');
  g.ev(`globalThis.S = G.stage; Lore.run = null; for (let i = 0; i < 400; i++) { ${PAUSE} Lore.run = null; tick(1 / 60); }`);
  g.ev(`S.chap = Math.max(S.chap, ${chap}); mouse.has = true; __still()`.replace('__still()', 'globalThis.still = () => { const [x, y] = W2S(P.x, P.y); mouse.x = x; mouse.y = y; }; still()'));
  g.ev(`globalThis.run = (n, f) => { for (let i = 0; i < n; i++) { ${PAUSE} if (f) f(i); tick(1 / 60); } }; globalThis.bare = () => { S.gas = []; S.bs = []; S.cd2 = 99; S.hole = null; S.snT = 99; }`);
  return g;
}

test('ключ ?stars=1 включает прототип, без него уровень 4 прежний', () => {
  const re = new RegExp(/STAR2 = \/(.+)\/\.test/.exec(fs.readFileSync(path.join(ROOT, 'js/main.js'), 'utf8'))[1]);
  for (const s of ['?stars=1', '?fps=1&stars=1', '?stars=1&fps=1']) assert.ok(re.test(s), s);
  for (const s of ['', '?stars=0', '?stars=10', '?xstars=1']) assert.ok(!re.test(s), s);
  const g = loadGame({ seed: 1 }); assert.equal(g.ev('STAGES[3] === Stars && Star2 !== Stars'), true);
});

test('газ рядом падает на тебя, масса и шар растут; первый газ виден с начала', () => {
  const g = outer(2); assert.equal(g.ev('S.phase'), 'gas'); assert.ok(g.ev('S.gas.filter(q => inView(q.x, q.y, 0)).length') > 3, 'газ в кадре');
  g.ev('bare(); globalThis.m0 = S.m = .02; globalThis.r0 = S.r(); for (let i = 0; i < 12; i++) S.gas.push(S.puff(P.x + 1.2, P.y + i * .05, 0, 0, 1)); run(120, still)');
  assert.ok(g.ev('S.m > m0 * 1.05 && S.r() > r0'), `масса ${g.ev('S.m')}`); assert.equal(g.ev('S.gas.length'), 0);
});

test('сжатие: отпустил на золотой дуге при нужной массе — водород загорелся; рано — ничего; перетянул — вспышка сдула массу, но не ниже набранного', () => {
  const g = outer(3); g.ev('bare(); S.m = .09; run(20, still); S.held0 = false');
  const hold = k => g.ev(`mouse.down = true; run(Math.round(SU_SQT * ${k} * 60) + 1, still); mouse.down = false; run(3, still)`);
  hold(.35); assert.equal(g.ev('S.fuel'), 0, 'рано');
  hold(1.1); assert.equal(g.ev('S.fuel'), 0); assert.equal(g.ev('S.nst.flare'), 1, 'вспышка'); assert.ok(g.ev('S.m >= SU_FUEL[0] && S.m < .09'), 'масса упала, но порог не отнят');
  hold(.8); assert.equal(g.ev('S.fuel'), 1); assert.equal(g.ev('S.phase'), 'gas', 'водород горит снаружи'); assert.ok(g.ev('S.bs.length') > 20, 'вокруг звёзды');
  g.ev('S.cd2 = 99; S.bs = []; S.gas = []; S.m = .1; for (let i = 0; i < 10; i++) S.gas.push(S.puff(P.x + 4, P.y + i * .1, 0, 0, 1)); globalThis.m1 = S.m');
  hold(.8); g.ev('run(40, still)'); assert.ok(g.ev('S.m > m1 && S.gas.filter(q => !q.thin).length === 0'), 'всё в кольце стало твоим');
});

test('звезда меньше тебя — твоя; больше — рвёт газ и отбрасывает; потом миг неуязвим', () => {
  const g = outer(4); g.ev('bare(); S.fuel = 1; S.la.gas = true; S.m = .3; S.star(.2, P.x + S.r() * 1.6, P.y, 0, 0).age = 1; globalThis.m0 = S.m; run(60, still)');
  assert.equal(g.ev('S.nst.eaten'), 1); assert.ok(g.ev('S.m > m0'));
  g.ev('S.bs = []; S.m = .3; S.inv = 0; globalThis.b = S.star(.9, P.x + S.r() + S.rOf(.9) + .6, P.y, 0, 0); b.age = 1; run(20, still)');
  assert.ok(g.ev('S.rob === b || S.nst.hit > 0'), 'рвёт газ'); assert.ok(g.ev('S.m < .3'));
  g.ev('S.m = .3; S.inv = 0; P.x = b.x - .3; P.y = b.y; S.nst.hit = 0; run(1, still)');
  assert.equal(g.ev('S.nst.hit'), 1); assert.ok(g.ev('S.inv > 0 && S.m < .3 && S.m >= SU_FUEL[0]')); g.ev('run(20, still)'); assert.equal(g.ev('S.nst.hit'), 1);
});

test('нырок: гелий загорелся — ты в недрах, рогатка включена; снаружи всё ждёт на месте; вынырнул — и наоборот', () => {
  const g = outer(5, 2); g.ev('S.exRes.clu = 9; S.la.star = true; S.la.gas = true; S.fuel = 1; S.m = .6; S.setMu(); run(5, still); S.held0 = false; globalThis.n0 = S.gas.length');
  assert.equal(g.ev('S.ripe()'), true); g.ev('mouse.down = true; run(Math.round(SU_SQT * .8 * 60), still); mouse.down = false; run(80, still)');
  assert.equal(g.ev('S.phase'), 'core'); assert.equal(g.ev('S.sling'), true); assert.equal(g.ev('S.act'), undefined); assert.ok(g.ev('S.o.filter(o => inRef(o.x, o.y, 0) && nkey(o) === "2,2").length') >= 2, 'гелий в кадре');
  assert.ok(Math.abs(g.ev('S.out.gas.length - n0')) < 30); g.ev('globalThis.o0 = S.o.length; globalThis.out0 = S.out.p.x');
  assert.equal(g.ev('S.steps0().find(s => !s.d).core'), undefined);
  assert.equal(g.ev('S.shopItems()[0].k'), 'up'); g.ev('S.buy(0); run(80)'); assert.equal(g.ev('S.phase'), 'gas'); assert.equal(g.ev('S.sling'), false); assert.ok(g.ev('S.gas.length') > 500);
  assert.match(g.ev('S.steps0().find(s => !s.d).h'), /В недра/, 'задание внутри, а ты снаружи — карточка ведёт к кнопке'); assert.equal(g.ev('S.shopItems()[0].pri'), true);
  g.ev('globalThis.o1 = S.o.length; run(120, still)'); assert.equal(g.ev('S.o.length'), g.ev('o1'), 'недра стоят');
});

test('часы звезды идут и снаружи, а съеденный газ продлевает жизнь', () => {
  const g = outer(6, 2); g.ev('S.exRes.clu = 9; S.la.star = S.la.gas = true; S.fuel = 1; S.m = .6; S.light(); run(80); globalThis.r0 = S.rest(); S.dive("gas"); run(90); bare(); globalThis.r1 = S.rest()');
  assert.ok(g.ev('r1 < r0')); g.ev('S.ignAt = S.clock - S.frz - S.life * .5; globalThis.r2 = S.rest(); for (let i = 0; i < 20; i++) S.gas.push(S.puff(P.x + 1, P.y, 0, 0, 1)); run(30, still)');
  assert.ok(g.ev('S.rest() > r2 + 3'), 'моложе'); assert.ok(g.ev('S.rest() <= S.life + .001'), 'не больше полной');
});

test('фосфор ждёт кислородного огня: O + O до 8 масс не слипаются', () => {
  const g = outer(7, 2); g.ev('S.fuel = 1; S.la.gas = true; S.m = .6; S.light(); run(80); globalThis.a = S.mk(8, 8, 0, 0); globalThis.b = S.mk(8, 8, 1, 0)');
  assert.match(g.ev('S.outcome(a, b).why || ""'), /8/); g.ev('S.fuel = 3'); assert.ok(g.ev('!!S.outcome(a, b).p'));
});

test('чёрная дыра тянет, коснулся — оторвала массу и вышвырнула; густой газ кружит', () => {
  const g = outer(8, 3); g.ev('bare(); S.fuel = 2; S.la.gas = S.la.mid = true; S.m = 3; S.setMu(); S.hole = { x: P.x + 3 * S.vs(), y: P.y, age: 1, dead: false }; globalThis.d0 = 3 * S.vs(); globalThis.lo = 9; run(12, () => { still(); lo = Math.min(lo, S.m); })');
  assert.ok(g.ev('Math.hypot(S.hole.x - P.x, S.hole.y - P.y) < d0 - .3'), 'тянет'); g.ev('run(90, () => { still(); lo = Math.min(lo, S.m); })');
  assert.ok(g.ev('S.nst.hit') >= 1); assert.ok(g.ev('lo < 2.6')); g.ev('run(300, still)'); assert.ok(g.ev('S.gas.some(q => q.orb && q.rich)'), 'диск восполняется');
});

test('взрыв чужой звезды: волна отбрасывает, а съеденный пепел сразу становится ядром недр', () => {
  const g = outer(9, 3); g.ev('bare(); S.fuel = 2; S.la.gas = S.la.mid = true; S.m = 3; S.setMu(); S.o = []; const s = S.star(9, P.x + 6 * S.vs(), P.y, 0, 0); s.sn = .05; run(80, still)');
  assert.equal(g.ev('S.bs.length'), 0); assert.ok(g.ev('S.nst.hit') >= 1, 'волна'); assert.equal(g.ev('S.gas.filter(q => q.m).length'), g.ev('SU_ASH'));
  g.ev('for (const q of S.gas) if (q.m) { q.x = P.x; q.y = P.y; q.age = 1; } run(5, still)'); assert.ok(g.ev('S.cnt("6,6") + S.cnt("8,8")') >= 5);
});

test('горючее кончилось без цели: снова снаружи, вокруг твой пепел, топливо на шаг назад; третья звезда — конец уровня', () => {
  const g = outer(10, 2); g.ev('S.exRes.clu = 9; S.la.star = S.la.gas = true; S.fuel = 1; S.m = .6; S.light(); run(80); for (let i = 0; i < 4; i++) S.mk(6, 6, P.x + i, P.y); S.exRes.be = 1; S.made.hand = 1; S.ignAt = -999; run(3)');
  assert.ok(g.ev('S.failed && S.doneAt !== null')); g.ev('run(60 * (ST_BOOM + 1))');
  assert.equal(g.ev('S.phase'), 'gas'); assert.equal(g.ev('S.starN'), 1); assert.equal(g.ev('S.fuel'), 1); assert.ok(g.ev('S.gas.filter(q => q.m).length + S.nst.ash') >= 4, 'пепел'); assert.equal(g.ev('S.ignAt'), null); assert.ok(g.ev('S.m < SU_FUEL[1]'));
  g.ev('S.starN = ST_TRIES - 1; S.m = .6; S.fuel = 1; S.light(); run(80); S.ignAt = -999; run(60 * (ST_BOOM + 6))'); assert.equal(g.ev('G.stage.key'), 'atoms');
});

test('вызов ждёт в другом слое — кнопка туда есть, тупика нет', () => {
  const g = outer(11, 2); g.ev('S.steps0 = () => [{ t: "x", ch: 2.5, ex: "be" }]; S.fuel = 2; S.ignAt = S.clock; bare()');
  assert.equal(g.ev('S.shopItems()[0].k'), 'down'); g.ev('S.steps0 = () => [{ t: "x", ch: 3.5, ex: "hole" }]'); assert.equal(g.ev('S.shopItems().length'), 0);
  g.ev('S.phase = "core"'); assert.equal(g.ev('S.shopItems()[0].k'), 'up'); g.ev('S.steps0 = () => [{ t: "x", ch: 2.5, ex: "be" }]'); assert.equal(g.ev('S.shopItems().length'), 0);
});

for (const [k, ch, fuel, m] of [['clu', 1.5, 1, .12], ['hole', 3.5, 2, 9]]) test(`вызов «${k}»: стоя на месте нормы не взять`, () => {
  const g = outer(12, 1); g.ev(`S.fuel = ${fuel}; S.la.gas = S.la.mid = S.la.big = true; S.m = ${m}; S.setMu(); S.fillStars(); S.chap = ${ch}; S.steps0 = () => S.exRes.${k} === undefined ? [{ t: 'x', d: false, ch: ${ch}, ex: '${k}', wait: true }] : [{ t: 'y', d: false, ch: ${ch} }]`);
  g.ev(`globalThis.sc = 0; for (let i = 0; i < 60 * 60 && S.exRes.${k} === undefined; i++) { ${PAUSE} if (Exam.asking) Exam.accept(); still(); tick(1 / 60); if (S.exRun) sc = S.exRun.s; }`);
  assert.notEqual(g.ev(`S.exRes.${k}`), undefined, 'вызов прошёл'); const n = g.ev(`S.exRes.${k}`), need = g.ev(`SU_CH[${ch}].need`); console.log(k, n, need); assert.ok(n < need, `${n} из ${need}`);
});
