// Прототип уровня 4 с внешним слоем (?stars=1, js/s_star2.js, урок 361): снаружи ты сам звезда — ешь газ и звёзды меньше себя,
// сжимаешься удержанием, ныряешь в себя и выныриваешь обратно. Внутри слои жара (урок 366): ядра идут за тобой горстью и сливаются в своём кольце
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

test('нырок: гелий загорелся — ты внутри себя, рогатки нет; снаружи всё ждёт на месте; вынырнул — и наоборот', () => {
  const g = outer(5, 2); g.ev('S.exRes.clu = 9; S.la.star = true; S.la.gas = true; S.fuel = 1; S.m = .6; S.setMu(); run(5, still); S.held0 = false; globalThis.n0 = S.gas.length');
  assert.equal(g.ev('S.ripe()'), true); g.ev('mouse.down = true; run(Math.round(SU_SQT * .8 * 60), still); mouse.down = false; run(80, still)');
  assert.equal(g.ev('S.phase'), 'core'); assert.equal(g.ev('S.sling'), false); assert.ok(g.ev('S.o.filter(o => inView(o.x, o.y, 0) && nkey(o) === "2,2").length') >= 2, 'гелий в кадре');
  assert.ok(Math.abs(g.ev('S.out.gas.length - n0')) < 30); g.ev('globalThis.o0 = S.o.length; globalThis.out0 = S.out.p.x');
  assert.equal(g.ev('S.steps0().find(s => !s.d).core'), undefined);
  assert.equal(g.ev('S.shopItems()[0].k'), 'up'); g.ev('S.buy(0); run(80)'); assert.equal(g.ev('S.phase'), 'gas'); assert.ok(g.ev('S.gas.length') > 500);
  assert.match(g.ev('S.steps0().find(s => !s.d).h'), /В недра/, 'задание внутри, а ты снаружи — карточка ведёт к кнопке'); assert.equal(g.ev('S.shopItems()[0].pri'), true);
  g.ev('globalThis.o1 = S.o.length; run(120, still)'); assert.equal(g.ev('S.o.length'), g.ev('o1'), 'недра стоят');
});

test('часы звезды идут и снаружи, а съеденный газ продлевает жизнь', () => {
  const g = outer(6, 2); g.ev('S.exRes.clu = 9; S.la.star = S.la.gas = true; S.fuel = 1; S.m = .6; S.light(); run(80); globalThis.r0 = S.rest(); S.dive("gas"); run(90); bare(); globalThis.r1 = S.rest()');
  assert.ok(g.ev('r1 < r0')); g.ev('S.ignAt = S.clock - S.frz - S.life * .5; globalThis.r2 = S.rest(); for (let i = 0; i < 20; i++) S.gas.push(S.puff(P.x + 1, P.y, 0, 0, 1)); run(30, still)');
  assert.ok(g.ev('S.rest() > r2 + 3'), 'моложе'); assert.ok(g.ev('S.rest() <= S.life + .001'), 'не больше полной');
});

// недра: ты внутри звезды массы m, поле пустое, жар выключен по желанию; at(r, n) — стоять на радиусе r n кадров
function inner(seed, m = .6, fuel = 2, chap = 2) {
  const g = outer(seed, chap); g.ev(`S.exRes.clu = 9; S.la.star = S.la.gas = true; S.fuel = ${fuel - 1}; S.m = ${m}; S.setMu(); S.light(); run(80); S.fuel = ${fuel}; S.fillIn = () => {}; S.beAt = () => {}; S.steps0 = () => [{ t: 'x', d: false, ch: ${chap} }]`);
  g.ev(`globalThis.clean = () => { for (const o of S.o) o.dead = true; S.o = []; S.hand = []; S.fz = null; S.ht = 0; S.inv = 0; }; clean();
    globalThis.at = (r, n, f) => { for (let i = 0; i < n; i++) { ${PAUSE} P.x = S.C.x + r; P.y = S.C.y; S.mv.x = S.mv.y = 0; still(); if (f) f(); tick(1 / 60); } };
    globalThis.give = L => { for (const [z, n] of L) { const o = S.mk(z, n, P.x, P.y); o.age = 1; S.take(o); } };
    globalThis.hand = () => S.hand.map(nkey).join(' ')`);
  return g;
}

test('слои жара: коснулся — ядро идёт за тобой; три гелия сливаются в углерод только в кольце гелия, четыре — в кислород', () => {
  const g = inner(20); g.ev('at(S.edge(0) - 1, 1); for (let i = 0; i < 3; i++) { const o = S.mk(2, 2, P.x + .5, P.y + i * .3); o.age = 1; } at(S.edge(0) - 1, 60)');
  assert.equal(g.ev('hand()'), '2,2 2,2 2,2', 'в кольце водорода гелий не горит'); g.ev('S.ht = 0; at(S.edge(1) - .5, 90)'); assert.equal(g.ev('hand()'), '6,6'); assert.ok(g.ev('S.seen.has("6,6")'));
  g.ev('clean(); give([[2, 2], [2, 2], [2, 2], [2, 2]]); at(S.edge(1) - .5, 130)'); assert.equal(g.ev('hand()'), '8,8');
});

test('углерод и два протона в кольце водорода — азот; в кольце гелия протоны с горсти срывает', () => {
  const g = inner(21); g.ev('at(S.edge(0) - 1, 1); give([[6, 6], [1, 0]]); at(S.edge(0) - 1, 40)'); assert.equal(g.ev('hand()'), '6,7'); g.ev('give([[1, 0]]); at(S.edge(0) - 1, 40)'); assert.equal(g.ev('hand()'), '7,7');
  g.ev('clean(); give([[6, 6], [1, 0]]); at(S.edge(1) - .5, 40)'); assert.equal(g.ev('hand()'), '6,6', 'углерод цел, ¹³C не вышел');
});

test('два кислорода — фосфор, только в самом центре и только у тяжёлой звезды; протон по дороге делает из него серу', () => {
  const g = inner(22, 10, 3, 4); g.ev('at(S.edge(1) - .5, 1); give([[8, 8], [8, 8]]); at(S.edge(1) - .5, 40)'); assert.equal(g.ev('hand()'), '8,8 8,8'); g.ev('S.ht = 0; at(S.edge(2) * .5, 40)'); assert.equal(g.ev('hand()'), '15,16');
  g.ev('S.ht = 0; at(S.edge(0) - 1, 1); give([[1, 0]]); at(S.edge(0) - 1, 40)'); assert.equal(g.ev('hand()'), '16,16');
  const l = inner(23, 3); l.ev('at(S.edge(1) - .5, 1); give([[8, 8], [8, 8]]); at(.5, 40)'); assert.equal(l.ev('hand()'), '8,8 8,8', 'масса 3: кислород не горит');
});

test('жар: в кольцах греешься, перегрелся — горсть разлетелась, и тебя вынесло к краю; в кольце водорода и у края остываешь', () => {
  const g = inner(24); g.ev('at(S.edge(1) - .5, 1); give([[6, 6], [2, 2]]); globalThis.S0 = S.outcome; S.pair = () => null; at(S.edge(1) - .5, 60)'); assert.ok(g.ev('S.ht') > .2);
  g.ev('S.ht = .999; at(S.edge(1) - .5, 1)'); assert.equal(g.ev('S.nst.hot'), 1); assert.equal(g.ev('S.hand.length'), 0); assert.equal(g.ev('S.o.filter(o => !o.dead).length'), 2, 'ядра целы, их можно собрать снова');
  g.ev('const d0 = Math.hypot(P.x - S.C.x, P.y - S.C.y); run(20, still); globalThis.dd = Math.hypot(P.x - S.C.x, P.y - S.C.y) - d0'); assert.ok(g.ev('dd') > 2, 'вынесло');
  g.ev('S.ht = .5; S.inv = 0; at(S.edge(0) - 1, 60)'); const a = g.ev('S.ht'); assert.ok(a < .45, 'кольцо водорода остужает'); g.ev('S.ht = .5; at(S.rim() - 6, 60)'); assert.ok(g.ev('S.ht') < a, 'у края быстрее');
});

test('край: готовое ядро само встаёт на пустое место, лишнее — когда прижался; тупика с полной горстью нет', () => {
  const g = inner(25, 10, 3, 4); g.ev('at(S.edge(1), 1); give([[15, 16], [8, 8]]); at(S.rim() - 4, 60)'); assert.equal(g.ev('S.kept("15,16") + S.kept("8,8")'), 2); assert.equal(g.ev('S.hand.length'), 0);
  g.ev('at(S.edge(0), 1); give([[15, 16]]); at(S.rim() - 4, 60)'); assert.equal(g.ev('hand()'), '15,16', 'места фосфора заняты: не прижался — остался в горсти');
  g.ev('at(S.rim() - 1.3, 60)'); assert.equal(g.ev('S.hand.length'), 0); assert.equal(g.ev('S.kept("15,16")'), 2, 'вторым рядом');
});

test('взрыв: вынесенное к краю разлетается, оставшееся в глубине стало железом', () => {
  const g = inner(26, 10, 3, 4); g.ev('for (const [z, n] of [[6, 6], [6, 6], [8, 8]]) { const o = S.mk(z, n, P.x, P.y); S.stash(o); S.setSlot(o); } S.mk(6, 6, S.C.x, S.C.y); at(S.edge(0), 1); give([[7, 7]]); S.supernova(); run(5)');
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(["6,6", "8,8", "7,7"].map(k => S.cnt(k)))')), [2, 1, 0]);
});

test('сжатие внутри: отпустил на золотой дуге — свободные ядра в кольце летят к тебе; перетянул — вспышка раскидала горсть', () => {
  const g = inner(27); g.ev('at(S.edge(0) - 1, 1); for (let i = 0; i < 3; i++) { const o = S.mk(2, 2, P.x + 5, P.y + i); o.age = 1; } S.held0 = false');
  const hold = k => g.ev(`at(S.edge(0) - 1, Math.round(SU_SQT * ${k} * 60) + 1, () => { mouse.down = true; }); mouse.down = false; at(S.edge(0) - 1, 60)`);
  hold(.7); assert.equal(g.ev('S.hand.length'), 3); assert.equal(g.ev('S.nst.scoop'), 1); hold(1.1); assert.equal(g.ev('S.hand.length'), 0); assert.equal(g.ev('S.nst.flare'), 1);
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
  const g = outer(10, 2); g.ev('S.exRes.clu = 9; S.la.star = S.la.gas = true; S.fuel = 1; S.m = .6; S.light(); run(80); for (let i = 0; i < 4; i++) { const o = S.mk(6, 6, P.x + i, P.y); S.stash(o); S.setSlot(o); } S.exRes.be = 1; S.made.hand = 1; S.ignAt = -999; run(3)');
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
