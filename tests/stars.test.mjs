// Уровень 4 «Звёзды» (js/s_stars.js, правда — design/4_stars.md; урок 367): ты сам звезда. Снаружи ешь газ и звёзды меньше себя, сжимаешься
// удержанием, ныряешь в себя и выныриваешь обратно. Внутри слои жара: ядра идут за тобой горстью и сливаются в своём кольце. Здесь же то, что
// осталось от прежних уровней-облаков: гелий с «Ядер», пепел новой звезды, предел звёзд, ✦ не видно, нормы вызовов
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const PAUSE = 'if (Cine.stop) { Cine.t = 9; Cine.skip(); } if (Spot.on) { Spot.t = 9; Spot.skip(); }';
function outer(seed = 1, chap = 1) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'stars') g.ev('advance(); G.trans = 99');
  g.ev(`globalThis.S = G.stage; Lore.run = null; for (let i = 0; i < 400; i++) { ${PAUSE} Lore.run = null; tick(1 / 60); }`);
  g.ev(`S.chap = Math.max(S.chap, ${chap}); mouse.has = true; __still()`.replace('__still()', 'globalThis.still = () => { const [x, y] = W2S(P.x, P.y); mouse.x = x; mouse.y = y; }; still()'));
  g.ev(`globalThis.run = (n, f) => { for (let i = 0; i < n; i++) { ${PAUSE} if (f) f(i); tick(1 / 60); } }; globalThis.bare = () => { S.gas = []; S.bs = []; S.cd2 = 99; S.hole = null; S.snT = 99; }`);
  return g;
}

test('газ рядом падает на тебя, масса и шар растут; первый газ виден с начала', () => {
  const g = outer(2); assert.equal(g.ev('S.phase'), 'gas'); assert.ok(g.ev('S.gas.filter(q => inView(q.x, q.y, 0)).length') > 3, 'газ в кадре');
  g.ev('bare(); globalThis.m0 = S.m = .02; globalThis.r0 = S.r(); for (let i = 0; i < 12; i++) S.gas.push(S.puff(P.x + 1.2, P.y + i * .05, 0, 0, 1)); run(120, still)');
  assert.ok(g.ev('S.m > m0 * 1.05 && S.r() > r0'), `масса ${g.ev('S.m')}`); assert.equal(g.ev('S.gas.length'), 0);
});

test('сжатие: отпустил на золотой дуге при нужной массе — водород загорелся; рано — ничего; перетянул — вспышка сдула массу, но не ниже набранного', () => {
  const g = outer(3); g.ev('bare(); S.m = .09; run(20, still); S.held0 = false');
  const hold = k => g.ev(`mouse.down = true; run(Math.round(SU_SQT * ${k} * 60) + 1, still); mouse.down = false; run(3, still)`);
  hold(.35); assert.equal(g.ev('S.fuel'), 0, 'рано');
  hold(1.1); assert.equal(g.ev('S.fuel'), 0); assert.equal(g.ev('S.st.flare'), 1, 'вспышка'); assert.ok(g.ev('S.m >= SU_FUEL[0] && S.m < .09'), 'масса упала, но порог не отнят');
  hold(.8); assert.equal(g.ev('S.fuel'), 1); assert.equal(g.ev('S.phase'), 'gas', 'водород горит снаружи'); assert.ok(g.ev('S.bs.length') > 20, 'вокруг звёзды');
  g.ev('S.cd2 = 99; S.bs = []; S.gas = []; S.m = .1; for (let i = 0; i < 10; i++) S.gas.push(S.puff(P.x + 4, P.y + i * .1, 0, 0, 1)); globalThis.m1 = S.m');
  hold(.8); g.ev('run(40, still)'); assert.ok(g.ev('S.m > m1 && S.gas.filter(q => !q.thin).length === 0'), 'всё в кольце стало твоим');
});

test('урок 368: звёзды едят и друг друга, одна пара за раз; едок растёт на всю её массу и потом сыт; подлетел к добыче первым — она твоя', () => {
  const g = outer(4); g.ev(`bare(); S.fuel = 1; S.la.gas = true; S.m = .3; S.inv = 1e9; globalThis.duo = (ma, mb, y = 5) => { bare(); S.fe = null; S.feT = 0; S.m = .3; globalThis.b = S.star(mb, P.x + 5, P.y - y, 0, 0); globalThis.a = S.star(ma, P.x, P.y - y, 0, 0); a.age = b.age = 1; }`);
  g.ev('duo(.1, .9); run(300, still)'); assert.ok(!g.ev('a.dead'), 'пока ты сам не ел звезду, трапез нет');
  g.ev('S.la.star = true; duo(.1, .9); run(300, still)'); assert.ok(g.ev('a.dead && !b.dead'), 'большая съела маленькую'); assert.equal(g.ev('S.st.eaten'), 0);
  assert.ok(g.ev('Math.abs(b.m - 1) < 1e-6'), `едок ${g.ev('b.m')}`); assert.ok(g.ev('S.feT > SU_FE_CD - 5 && S.fe === null'), 'потом покой');
  g.ev('S.star(.1, b.x - 5, b.y, 0, 0).age = 1; S.feT = 0; run(120, still)'); assert.equal(g.ev('S.fe'), null, 'сытая не ест');
  g.ev('duo(.2, .25); S.inv = 0; run(300, still)'); assert.ok(g.ev('a.dead && b.m > S.m'), 'золотая доросла до красной'); assert.ok(g.ev('Known.has("note:stars:over")')); g.ev('S.inv = 1e9');
  // перехват: добыча падает к едоку, ты рядом с ней — она твоя
  g.ev('duo(.1, .9); run(20, still)'); assert.ok(g.ev('S.fe && S.fe.a === a')); g.ev('P.x = a.x - S.r() - 1; P.y = a.y; run(90, still)');
  assert.equal(g.ev('S.st.eaten'), 1, 'успел первым'); assert.ok(g.ev('Math.abs(b.m - .9) < 1e-9'), 'едоку не досталось');
  // на вызове трапез нет
  g.ev('duo(.1, .9); S.exRun = { k: "hole", s: 0, n: 0, t: 0, T: 99, ch: 3.5 }; for (let i = 0; i < 300; i++) S.tickFeast(1 / 60, S.vs()); S.exRun = null'); assert.equal(g.ev('S.fe'), null);
});

test('звезда меньше тебя — твоя; больше — рвёт газ и отбрасывает; потом миг неуязвим', () => {
  const g = outer(4); g.ev('bare(); S.fuel = 1; S.la.gas = true; S.m = .3; S.star(.2, P.x + S.r() * 1.6, P.y, 0, 0).age = 1; globalThis.m0 = S.m; run(60, still)');
  assert.equal(g.ev('S.st.eaten'), 1); assert.ok(g.ev('S.m > m0'));
  g.ev('S.bs = []; S.m = .3; S.inv = 0; globalThis.b = S.star(.9, P.x + S.r() + S.rOf(.9) + .6, P.y, 0, 0); b.age = 1; run(20, still)');
  assert.ok(g.ev('S.rob === b || S.st.hit > 0'), 'рвёт газ'); assert.ok(g.ev('S.m < .3'));
  g.ev('S.m = .3; S.inv = 0; P.x = b.x - .3; P.y = b.y; S.st.hit = 0; run(1, still)');
  assert.equal(g.ev('S.st.hit'), 1); assert.ok(g.ev('S.inv > 0 && S.m < .3 && S.m >= SU_FUEL[0]')); g.ev('run(20, still)'); assert.equal(g.ev('S.st.hit'), 1);
});

test('нырок: гелий загорелся — ты внутри себя; снаружи всё ждёт на месте; вынырнул — и наоборот', () => {
  const g = outer(5, 2); g.ev('S.exRes.clu = 9; S.la.star = true; S.la.gas = true; S.fuel = 1; S.m = .6; S.setMu(); run(5, still); S.held0 = false; globalThis.n0 = S.gas.length');
  assert.equal(g.ev('S.ripe()'), true); g.ev('mouse.down = true; run(Math.round(SU_SQT * .8 * 60), still); mouse.down = false; run(80, still)');
  assert.equal(g.ev('S.phase'), 'core'); assert.ok(g.ev('S.o.filter(o => inView(o.x, o.y, 0) && nkey(o) === "2,2").length') >= 2, 'гелий в кадре');
  assert.ok(Math.abs(g.ev('S.out.gas.length - n0')) < 30); g.ev('globalThis.o0 = S.o.length; globalThis.out0 = S.out.p.x');
  assert.equal(g.ev('S.steps0().find(s => !s.d).core'), undefined);
  assert.equal(g.ev('S.shopItems()[0].k'), 'up'); g.ev('S.buy(0); run(80)'); assert.equal(g.ev('S.phase'), 'gas'); assert.ok(g.ev('S.gas.length') > 500);
  assert.match(g.ev('S.steps0().find(s => !s.d).h'), /В недра/, 'задание внутри, а ты снаружи — карточка ведёт к кнопке'); assert.equal(g.ev('S.shopItems()[0].pri'), true);
  g.ev('globalThis.o1 = S.o.length; run(120, still)'); assert.equal(g.ev('S.o.length'), g.ev('o1'), 'недра стоят');
});

test('часы звезды идут и снаружи, а съеденный газ продлевает жизнь', () => {
  const g = outer(6, 2); g.ev('S.exRes.clu = 9; S.la.star = S.la.gas = true; S.fuel = 1; S.m = .6; S.light(); run(80); S.dive("gas"); run(70); bare(); globalThis.r0 = S.rest(); run(60, still); globalThis.r1 = S.rest()');
  assert.ok(g.ev('r1 < r0')); g.ev('S.ignAt = S.clock - S.frz - S.life * .5; globalThis.r2 = S.rest(); for (let i = 0; i < 20; i++) S.gas.push(S.puff(P.x + 1, P.y, 0, 0, 1)); run(30, still)');
  assert.ok(g.ev('S.rest() > r2 + 3'), 'моложе'); assert.ok(g.ev('S.rest() <= S.life + .001'), 'не больше полной');
});

// недра: ты внутри звезды массы m, поле пустое, жар выключен по желанию; at(r, n) — стоять на радиусе r n кадров
function inner(seed, m = .6, fuel = 2, chap = 2) {
  const g = outer(seed, chap); g.ev(`S.exRes.clu = 9; S.la.star = S.la.gas = true; S.fuel = ${fuel - 1}; S.m = ${m}; S.setMu(); S.light(); run(80); S.fuel = ${fuel}; S.fillIn = () => {}; S.beAt = () => {}; S.steps1 = S.steps0; S.steps0 = () => [{ t: 'x', d: false, ch: ${chap} }]`);
  g.ev(`globalThis.clean = () => { for (const o of S.o) o.dead = true; S.o = []; S.hand = []; S.fz = null; S.ht = 0; S.inv = 0; }; clean();
    globalThis.at = (r, n, f) => { for (let i = 0; i < n; i++) { ${PAUSE} P.x = S.C.x + r; P.y = S.C.y; P.vx = P.vy = 0; still(); if (f) f(); tick(1 / 60); } };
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
  const g = inner(24); g.ev('at(S.edge(1) - .5, 1); give([[6, 6], [2, 2]]); S.pair = () => null; at(S.edge(1) - .5, 60)'); assert.ok(g.ev('S.ht') > .2);
  g.ev('S.ht = .999; at(S.edge(1) - .5, 1)'); assert.equal(g.ev('S.st.hot'), 1); assert.equal(g.ev('S.hand.length'), 0); assert.equal(g.ev('S.o.filter(o => !o.dead).length'), 2, 'ядра целы, их можно собрать снова');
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
  hold(.7); assert.equal(g.ev('S.hand.length'), 3); assert.equal(g.ev('S.st.scoop'), 1); hold(1.1); assert.equal(g.ev('S.hand.length'), 0); assert.equal(g.ev('S.st.flare'), 1);
});

test('чёрная дыра тянет, коснулся — оторвала массу и вышвырнула; густой газ кружит', () => {
  const g = outer(8, 3); g.ev('bare(); S.fuel = 2; S.la.gas = S.la.mid = true; S.m = 3; S.setMu(); S.hole = { x: P.x + 3 * S.vs(), y: P.y, age: 1, dead: false }; globalThis.d0 = 3 * S.vs(); globalThis.lo = 9; run(12, () => { still(); lo = Math.min(lo, S.m); })');
  assert.ok(g.ev('Math.hypot(S.hole.x - P.x, S.hole.y - P.y) < d0 - .3'), 'тянет'); g.ev('run(90, () => { still(); lo = Math.min(lo, S.m); })');
  assert.ok(g.ev('S.st.hit') >= 1); assert.ok(g.ev('lo < 2.6')); g.ev('run(300, still)'); assert.ok(g.ev('S.gas.some(q => q.orb && q.rich)'), 'диск восполняется');
});

test('взрыв чужой звезды: волна отбрасывает, а съеденный пепел сразу становится ядром недр', () => {
  const g = outer(9, 3); g.ev('bare(); S.fuel = 2; S.la.gas = S.la.mid = true; S.m = 3; S.setMu(); S.o = []; const s = S.star(9, P.x + 6 * S.vs(), P.y, 0, 0); s.sn = .05; run(80, still)');
  assert.equal(g.ev('S.bs.length'), 0); assert.ok(g.ev('S.st.hit') >= 1, 'волна'); assert.equal(g.ev('S.gas.filter(q => q.m).length'), g.ev('SU_ASH'));
  g.ev('for (const q of S.gas) if (q.m) { q.x = P.x; q.y = P.y; q.age = 1; } run(5, still)'); assert.ok(g.ev('S.cnt("6,6") + S.cnt("8,8")') >= 5);
});

test('горючее кончилось без цели: снова снаружи, вокруг твой пепел, топливо на шаг назад; третья звезда — конец уровня', () => {
  const g = outer(10, 2); g.ev('S.exRes.clu = 9; S.la.star = S.la.gas = true; S.fuel = 1; S.m = .6; S.light(); run(80); for (let i = 0; i < 4; i++) { const o = S.mk(6, 6, P.x + i, P.y); S.stash(o); S.setSlot(o); } S.exRes.be = 1; S.made = 1; S.ignAt = -999; run(3)');
  assert.ok(g.ev('S.failed && S.doneAt !== null')); g.ev('run(60 * (ST_BOOM + 1))');
  assert.equal(g.ev('S.phase'), 'gas'); assert.equal(g.ev('S.starN'), 1); assert.equal(g.ev('S.fuel'), 1); assert.ok(g.ev('S.gas.filter(q => q.m).length + S.st.ash') >= 4, 'пепел'); assert.equal(g.ev('S.ignAt'), null); assert.ok(g.ev('S.m < SU_FUEL[1]'));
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
  assert.notEqual(g.ev(`S.exRes.${k}`), undefined, 'вызов прошёл'); const n = g.ev(`S.exRes.${k}`), need = g.ev(`ST_CH[${ch}].need`); console.log(k, n, need); assert.ok(n < need, `${n} из ${need}`);
});

// ---------- с «Ядер», часы, пепел, итоги ----------
test('гелий в газе — Y игрока с «Ядер», литий отдельным облачком; твои ядра ×CARRY_K; с нуля 25 %', () => {
  const g = loadGame({ seed: 3 }); g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light); while (g.ev('G.stage.key') !== 'nuclei') g.ev('advance(); G.trans = 99');
  g.step(30); g.ev(`{ const S = G.stage; S.Y = () => .4; S.o.forEach((o, i) => { o.mine = i < 4; }); const li = S.mk(3, 4, P.x + 1, P.y); li.age = 1; li.mine = false; S.doneAt = 0; } advance()`);
  assert.equal(g.ev('G.stage.key'), 'stars'); assert.equal(g.ev('G.stage.heP'), .4); assert.equal(g.ev('G.stage.gas.filter(q => q.own).length'), 4 * g.ev('CARRY_K.stars'));
  const share = g.ev('(() => { let n = 0; for (let i = 0; i < 4000; i++) n += +G.stage.puff(0, 0, 0, 0, 0).he; return n / 4000; })()'); assert.ok(Math.abs(share - .4) < .03, `доля He ${share}`);
  assert.ok(g.ev('G.stage.gas.some(q => q.li && q.he)')); assert.match(g.ev('G.stage.hud().sub'), /гелий 40 %/);
  g.ev('G.prev = null; G.trans = 99; update(1 / 60)'); assert.ok(g.ev(`G.stage.floats.some(f => /гелий из «Ядер»: 40 %/.test(f.txt))`), 'итог «Ядер» показан');
  const h = loadGame({ seed: 4 }); h.ev(`G.fromI = 3; document.getElementById('go').onclick()`); assert.equal(h.ev('G.stage.key'), 'stars'); assert.equal(h.ev('G.stage.heP'), .25); assert.equal(h.ev('G.stage.Yin'), null);
});

test('слияния не теряют нуклонов: сумма ядер равна итогу, из двух кислородов вылетает протон, ¹³N по дороге к ¹³C теряет заряд', () => {
  const g = outer(1); const F = JSON.parse(g.ev('JSON.stringify(ST_FUSE)')); assert.equal(Object.keys(F).length, 7);
  for (const [k, out] of Object.entries(F)) { const s = k.split('+').map(n => n.split(',').map(Number)).reduce((a, n) => [a[0] + n[0], a[1] + n[1]], [0, 0]), p = k === '8,8+8,8' ? 1 : 0, b = k === '1,0+6,6' ? 1 : 0; assert.deepEqual([out[0] + p + b, out[1] - b], s, k); }
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify([ST_NUC.every(k => ST_VAL[k] > 0 && NUC_NAME[k]), Object.keys(ST_NEED).every(k => ST_NUC.includes(k)), SU_SLOT.length])')), [true, true, 14]);
});

test('цель: C 5, O 5, N 3, P 1; строка задания читает места у края, без фосфора цели нет, сера не нужна', () => {
  const g = inner(30, 10, 3, 4); g.ev(`S.steps0 = S.steps1; for (const k of ['clu', 'be', 'hole']) S.exRes[k] = 0; S.la.star = S.la.big = S.la.out3 = S.la.rim = true; for (const k of ['6,6', '8,8', '6,7', '7,7', '15,16']) S.seen.add(k)`);
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(ST_NEED)')), { '6,6': 5, '8,8': 5, '7,7': 3, '15,16': 1 });
  g.ev(`globalThis.lay = (k, n) => { const [z, a] = k.split(',').map(Number); for (let i = 0; i < n; i++) { const o = S.mk(z, a, P.x, P.y); S.stash(o, true); S.setSlot(o); } }; globalThis.row = () => S.steps0().find(s => s.t === 'Заполнить оболочку до взрыва')`);
  g.ev(`lay('6,6', 6); lay('7,7', 3); lay('8,8', 4); lay('16,16', 1)`);
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(row().items)')), [['¹²C', true, 1], ['¹⁶O', false, .8], ['¹⁴N', true, 1], ['³¹P', false, 0]]); assert.equal(g.ev('row().pr'), 12, 'сверх цели — не в счёт');
  g.ev(`lay('8,8', 1)`); assert.equal(g.ev('row().d'), false, 'без фосфора'); g.ev(`lay('15,16', 1)`); assert.equal(g.ev('row().d'), true);
});

test('срок: до 8 масс 170 с, у предела 85; водород выгорает в гелий, у тяжёлой быстрее; цель взята под конец — ещё не меньше ST_NOVA_T', () => {
  const g = inner(31); const at = m => JSON.parse(g.ev(`S.m = ${m}; S.setMu(); JSON.stringify([S.life, S.hTau])`));
  assert.deepEqual(at(3), [170, 60]); assert.deepEqual(at(100), [85, 25]);
  g.ev('S.m = 3; S.setMu(); globalThis.h0 = S.heCore(); S.ignAt -= 60'); assert.ok(g.ev('S.heCore() > h0 + .15 && S.heCore() < ST_HEMAX'));
  g.ev('S.ignAt = S.clock - S.frz - S.life + 5; S.lastT()'); assert.ok(Math.abs(g.ev('S.rest()') - g.ev('ST_NOVA_T')) < .01);
});

test('взорвался с первой звезды — ST_FIRST очков и строка в итогах; со второй — «звёзд до цели», без бонуса', () => {
  for (const n of [0, 1]) {
    const g = inner(32, 10, 3, 4); g.ev(`S.starN = ${n}; S.steps0 = S.steps1; S.cheat(); S.cheated = false; run(2, still); globalThis.sc = G.score; S.ignAt = -999; run(1, still)`);
    assert.equal(g.ev('S.failed'), false); assert.equal(g.ev('S.first'), n === 0); const T = g.ev('JSON.stringify(S.tally().rows)');
    if (n) { assert.ok(g.ev('G.score - sc < ST_FIRST')); assert.match(T, /звёзд до цели/); } else { assert.ok(g.ev('G.score - sc >= ST_FIRST && ST_FIRST >= 2 * LVL_BONUS')); assert.match(T, /с первой звезды/); }
  }
});

test('третья звезда погасла без цели: последняя — стоп-кадром, дальше «Атомы» без бонуса, недостающее приносит пыль', () => {
  const g = inner(33); g.ev('S.starN = ST_TRIES - 2; S.reborn()'); assert.equal(g.ev('S.lastStar() && (Spot.on && Spot.txt === "Последняя звезда" || Spot.q.some(s => s.txt === "Последняя звезда"))'), true);
  g.ev(`S.fuel = 1; S.m = .6; S.light(); run(80); { const o = S.mk(6, 6, P.x, P.y); S.stash(o); S.setSlot(o); } S.seen.add('6,6'); globalThis.sc = G.score; S.ignAt = -999; run(60 * (ST_BOOM + 6))`);
  assert.equal(g.ev('G.stage.key'), 'atoms'); assert.ok(g.ev('G.score - sc < LVL_BONUS'), 'без бонуса уровня'); assert.ok(g.ev('G.stage.fromStars && G.stage.alien.length >= 1')); assert.match(g.ev('G.stage.origin'), /пыль соседних сверхновых/);
});

test('«Бериллий»: углерод подряд набирает комбо, перегрелся — комбо с начала; углерод сам уходит к краю', () => {
  const g = inner(34); g.ev(`S.steps0 = () => S.exRes.be === undefined ? [{ t: 'x', d: false, ch: 2.5, ex: 'be', wait: true }] : [{ t: 'y', d: false, ch: 2.5 }]`);
  g.ev(`for (let i = 0; i < 60 * 40 && !S.exRun; i++) { ${PAUSE} if (Exam.asking) Exam.accept(); still(); tick(1 / 60); }`); assert.equal(g.ev('S.exRun && S.exRun.k'), 'be');
  const c = n => g.ev(`for (let i = 0; i < ${n}; i++) { const o = S.mk(4, 4, P.x, P.y); o.life = 9; const h = S.mk(2, 2, P.x, P.y); S.hand = []; S.take(o); S.take(h); S.fuse([o, h]); }`);
  c(1); assert.equal(g.ev('S.exRun.s'), 1); assert.equal(g.ev('S.kept("6,6")'), 1); c(3); const s = g.ev('S.exRun.s'); assert.ok(s > 4, `комбо: ${s}`);
  g.ev('S.scald()'); c(1); assert.equal(g.ev('S.exRun.s'), s + 1, 'с начала');
});

test('непринятая плашка вызова внутри: часы звезды стоят EX_HOLD с и идут дальше', () => {
  const g = inner(35); g.ev(`S.steps0 = () => [{ t: 'x', d: false, ch: 2.5, ex: 'be', wait: true }]; for (let i = 0; i < 60 * 40 && !(Exam.ask && Exam.ask.of === S); i++) { ${PAUSE} still(); tick(1 / 60); }`);
  assert.ok(g.ev('!!Exam.ask')); g.ev('globalThis.r0 = S.rest(); run(60 * (EX_HOLD - 2), still)'); assert.ok(Math.abs(g.ev('S.rest() - r0')) < .1, 'стоят'); g.ev('run(60 * 6, still)'); assert.ok(g.ev('S.rest() < r0 - 2'), 'пошли');
});

test('✦ не видно нигде — ни на счётчике, ни в надписях, ни в итогах (REVIEW_NEON_10 Б4)', () => {
  const g = inner(36); g.ev(`S.kn += 40; S.float(P.x, P.y, 'с прошлого уровня +5 ✦'); globalThis.TX = []; { const l = label; label = (t, ...a) => { TX.push(String(t)); return l(t, ...a); }; } Cine.clear(); Spot.clear(); render(); globalThis.UE = document.getElementById('uni'); Uni.render(UE); TX.push(UE.innerHTML || '')`);
  g.ev('Tally.show(S); TX.push(document.getElementById("tally").innerHTML || ""); Exam.done(S, "x", "y", "", { ok: true, pay: 7, pts: 50 }); TX.push(document.getElementById("cinein").innerHTML)');
  const T = JSON.parse(g.ev('JSON.stringify(TX)')); assert.ok(T.some(t => /очк/.test(t))); assert.deepEqual(T.filter(t => /✦|ЗНАНИЯ|\/мин/.test(t)), []);
});

test('нормы вызовов — на плашке, в главе и в шаге одни и те же; снаружи играются «Скопление» и «Чёрная дыра»', () => {
  const g = outer(37);
  assert.deepEqual(JSON.parse(g.ev(`JSON.stringify([1.5, 2.5, 3.5, 4.5].map(c => [ST_CH[c].k, ST_CH[c].need === S.exSpec(ST_CH[c].k).need, ST_CH[c].exam === S.exSpec(ST_CH[c].k).lb, S.steps0().find(s => s.ch === c).ex === ST_CH[c].k, !!ST_CH[c].out]))`)),
    [['clu', true, true, true, true], ['be', true, true, true, false], ['hole', true, true, true, true], ['nova', true, true, true, false]]);
});

test('урок 213: итог вызова без очков и без прошлого рекорда — без строки «рекорд: 0»', () => {
  const g = loadGame({ seed: 5 });
  assert.equal(g.ev(`Exam.record('t.zero', 0).line`), ''); assert.equal(g.ev(`Exam.record('t.zero', 4).line`), 'твой первый рекорд');
  assert.equal(g.ev(`Exam.record('t.zero', 0).line`), 'рекорд: 4'); assert.equal(g.ev(`Exam.record('t.zero', 2).line`), 'рекорд: 4');
});

test('урок 368: кнопка «сжаться» под пальцем есть только снаружи; в первый раз входишь в недра так, что центр в кадре', () => {
  const g = outer(41);
  assert.equal(g.ev('S.act'), 'держать: сжаться');
  g.ev(`S.ia = null; S.swap('core')`);
  assert.equal(g.ev('S.act'), ''); assert.ok(g.ev('S.rim() >= 2 * SU_IV'), 'звезда изнутри шире экрана');
  assert.ok(g.ev('inView(S.C.x, S.C.y)'), 'центр виден'); g.ev(`S.swap('gas')`); assert.equal(g.ev('S.act'), 'держать: сжаться');
});
