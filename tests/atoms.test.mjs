// «Атомы»: лукошко лептонов (сеть ловит электроны, рогатка рассыпает горсть на голые ионы), УФ гаснет в сети.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function atoms() {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'atoms') g.ev('advance(); G.trans = 99');
  g.step(240);
  // пустой кадр: свои ионы и электроны — только из теста; свет не летит
  g.ev(`for (const i of G.stage.ions) i.dead = true; G.stage.ions = []; G.stage.el = []; G.stage.ph = []; G.stage.phT = -1e9; G.stage.tide = () => {}; G.stage.leak = () => 0`); // утечка лукошка — в своём тесте
  return g;
}
const ionAt = (name, Z, dx = 0, ne = 0) => `globalThis.${name} = G.stage.ion(${Z}, P.x + ${dx}, P.y, 1); ${name}.vx = ${name}.vy = 0; ${name}.ne = ${ne}; G.stage.ions.push(${name})`;

test('атомы: луч УФ влетел в сеть — рассеян (+1 ✦), до иона не долетает', () => {
  const g = atoms();
  g.ev(ionAt('__h', 1, 0, 1));
  g.ev(`G.stage.ph.push(globalThis.__p = { x: __h.x - 3, y: __h.y, vx: 13, vy: 0, t: 0, hard: true, E: 20, life: 3 });
    P.x = __h.x - 2.9; P.y = __h.y; P.vx = P.vy = 0; mouse.idle = true;
    G.stage.net = { x: P.x, y: P.y, t: 0, n: 0, lv: 0, r: 1 }; G.stage.was = true; mouse.down = true`);
  const kn = g.ev('G.stage.kn');
  g.ev('G.stage.update(1 / 60, true)');
  assert.equal(g.ev('__p.hard'), false);
  assert.equal(g.ev('G.stage.st.cut'), 1);
  assert.equal(g.ev('G.stage.kn') - kn, 1);
  g.ev('mouse.down = false'); g.step(30);
  assert.equal(g.ev('__h.ne'), 1, 'водород цел');
});

test('атомы: туман — по доле нейтральных, а не по времени', () => {
  const g = atoms();
  g.ev(ionAt('__o', 8, 0, 0));
  g.ev('G.stage.zFloor = () => 0'); // один ион в кадре — здесь проверяем туман, а не пустоту (её — в logic)
  const fog = () => g.ev('G.stage.fog()');
  const f0 = fog();
  assert.ok(f0 > .1, 'голые ионы — мутно: ' + f0);
  g.ev('__o.ne = 8');
  assert.equal(fog(), 0, 'все нейтральны — прозрачно');
});

test('атомы: «Разлёт туманности» — после первого перечёркнутого луча, необязательный; часть УФ уходит мимо атомов (✦ — Вселенной)', () => {
  const g = atoms();
  assert.equal(g.ev(`G.stage.shopItems().some(it => it.k === 'red')`), false, 'пока не перечёркивал — нет');
  g.ev('G.stage.st.cut = 1; G.stage.kn += 100; G.stage.rs.rec = 1');
  assert.equal(g.ev(`G.stage.shopItems().find(it => it.k === 'red').opt`), true);
  g.ev(`G.stage.buy(G.stage.shopItems().findIndex(it => it.k === 'red'))`);
  assert.equal(g.ev('G.stage.rs.red'), 1);
  g.ev(`G.stage.ph.push(globalThis.__p = { x: P.x + 5, y: P.y + 5, vx: 13, vy: 0, t: 0, hard: true, E: 20, life: 3.4, red: .5 })`);
  g.step(40);
  assert.equal(g.ev('__p.hard'), false, 'ушёл из туманности — безвреден');
  assert.equal(g.ev('__p.esc'), true);
  assert.equal(g.ev(`G.stage.uni.find(r => r.k === 'red').name`), 'Разлёт туманности');
  assert.equal(g.ev(`G.stage.uni.find(r => r.k === 'red').kn`), 1);
  assert.equal(g.ev('G.stage.st.cut'), 1, 'это не перехват игрока');
});

const ionCam = (name, Z, dx = 0, ne = 0) => `globalThis.${name} = G.stage.ion(${Z}, G.stage.bk.x + ${dx}, G.stage.bk.y, 1); ${name}.vx = ${name}.vy = 0; ${name}.ne = ${ne}; G.stage.ions.push(${name})`;

test('лукошко идёт за курсором, как детектор в «Частицах»', () => {
  const g = atoms();
  const x0 = g.ev('G.stage.bk.x');
  g.ev('mouse.has = true; mouse.idle = false; mouse.x = innerWidth * .8; mouse.y = innerHeight * .5'); g.step(60);
  assert.ok(g.ev('G.stage.bk.x') - x0 > 3);
  assert.equal(g.ev('G.stage.bk.x'), g.ev('P.x'));
});

test('лукошко: зажал — сеть вокруг лукошка растёт плавно, ловит электрон; отпустил — улов в лукошке', () => {
  const g = atoms();
  g.ev(`G.stage.el.push(globalThis.__e = { x: G.stage.bk.x + 3.5, y: G.stage.bk.y, vx: 0, vy: 0, k: 0, slow: 0, brk: 0, by: null, age: 1 })`);
  const n0 = g.ev('G.stage.bk.n');
  g.ev('mouse.down = true'); g.step(2);
  assert.ok(g.ev('G.stage.net.r') < 1.2, 'сеть начинается маленькой');
  assert.equal(g.ev('!!__e.net'), false, 'маленькая не достаёт');
  g.step(150);
  assert.ok(g.ev('G.stage.net.r') >= 3.5, 'выросла плавно');
  assert.equal(g.ev('!!__e.net'), true, 'поймала');
  g.ev('mouse.down = false'); g.step(1);
  assert.equal(g.ev('G.stage.net'), null);
  const sc = g.ev('G.stage.st.scoop');
  assert.ok(sc >= 1, 'улов полетел в лукошко'); // из-за края тем временем приплывают и другие электроны
  g.step(40);
  assert.equal(g.ev('__e.dead'), true);
  assert.equal(g.ev('G.stage.bk.n'), n0 + sc);
});

test('лукошко: клик — горсть на голый ион в круге, подпись заранее говорит, кто оденется', () => {
  const g = atoms();
  g.ev(ionCam('__c', 6, 2));
  g.ev('G.stage.bk.n = 10');
  assert.match(g.ev('G.stage.pourPlan().label'), /\+6 → C/);
  g.ev('mouse.down = true'); g.step(3); g.ev('mouse.down = false'); g.step(1);
  assert.equal(g.ev('G.stage.bk.n'), 4, 'взято шесть');
  g.step(120);
  assert.equal(g.ev('__c.ne'), 6, 'углерод одет');
  assert.equal(g.ev('G.stage.caps.hand'), 6);
});

test('лукошко: клик, когда в круге голых ионов нет, — электроны остаются', () => {
  const g = atoms();
  g.ev('G.stage.bk.n = 10');
  assert.equal(g.ev('G.stage.pourPlan()'), null);
  g.ev('mouse.down = true'); g.step(3); g.ev('mouse.down = false'); g.step(2);
  assert.equal(g.ev('G.stage.bk.n'), 10);
  assert.equal(g.ev('G.stage.st.throws'), 0);
});

test('лукошко: одна горсть одела два иона — дуплет, ✦ сверху', () => {
  const g = atoms();
  g.ev(ionCam('__a', 1, 1.5)); g.ev(ionCam('__b', 2, -1.5));
  g.ev('G.stage.bk.n = 10');
  const kn = g.ev('G.stage.kn');
  g.ev('G.stage.pour()'); g.step(120);
  assert.equal(g.ev('__a.ne + __b.ne'), 3);
  assert.equal(g.ev('G.stage.st.multi'), 2);
  assert.ok(g.ev('G.stage.kn') - kn >= 3, 'дуплет платит');
});

test('лукошко: слишком широкая сеть срывает электроны с одетых атомов внутри, узкая — нет', () => {
  const g = atoms();
  g.ev(ionCam('__o', 8, 2.5, 8));
  g.ev('mouse.down = true'); g.step(60);
  assert.equal(g.ev('__o.ne'), 8, 'пока сеть не шире безопасной, атом цел');
  g.step(240);
  assert.ok(g.ev('__o.ne') < 8, 'широкая сеть сорвала электрон');
  assert.ok(g.ev('__o.ne') >= 2, 'K-оболочку не трогает');
  assert.ok(g.ev('G.stage.st.knocked') > 0);
  g.ev('mouse.down = false');
});

test('лукошко: улучшения «одно из трёх» в главах 2 и 3 (А4) — сеть и круг горсти шире; в главе 3 к невзятым «Лукошко больше»', () => {
  const g = atoms();
  g.ev('G.stage.st.scoop = 1; G.stage.st.throws = 1; G.stage.seenN.add(1); G.stage.seenN.add(2); G.stage.kn += 200');
  const shop = () => g.ev('G.stage.shopItems().map(it => it.k).join()'), ups = () => g.ev('G.stage.shopItems().filter(it => it.up).map(it => it.k).join()');
  g.ev('G.stage.chap = 2'); assert.equal(shop(), 'rec', 'до «Рекомбинации» — только она (урок 167)');
  g.ev('G.stage.chap = 1; G.stage.rs.rec = 1'); assert.equal(ups(), '', 'в главе 1 выбора нет');
  g.ev('G.stage.chap = 2'); assert.equal(ups(), 'net,cold,sense');
  assert.equal(g.ev('G.stage.shopItems().find(it => it.up).c'), g.ev('A_SHOP[2][0]'));
  const lv = g.ev('G.stage.netLv()'), r = g.ev('G.stage.pourR()');
  g.ev(`G.stage.buy(G.stage.shopItems().findIndex(it => it.k === 'net'))`);
  assert.equal(g.ev('G.stage.netLv()'), lv + 1);
  assert.ok(g.ev('G.stage.pourR()') > r);
  assert.equal(ups(), '', 'взял одно — остальные ушли');
  g.ev('G.stage.chap = 2.5'); assert.equal(ups(), '', 'и на проверке главы выбора больше нет');
  g.ev('G.stage.chap = 3'); assert.equal(ups(), 'cold,sense,cap', 'в главе 3 — без взятого, с «Лукошком больше»');
  const cap = g.ev('G.stage.cap()');
  g.ev(`G.stage.buy(G.stage.shopItems().findIndex(it => it.k === 'cap'))`);
  assert.equal(g.ev('G.stage.cap()'), cap + 10);
  assert.equal(g.ev('G.stage.spent'), g.ev('A_SHOP[2][0] + A_SHOP[3][0]'));
});

test('лукошко: «Рекомбинация» сажает электроны сама, без горстей, — только на H и He (урок 94)', () => {
  const g = atoms();
  g.ev(ionCam('__h', 2, 2)); g.ev(ionCam('__c', 6, 2.5));
  g.ev('G.stage.rs.rec = 1');
  g.step(240);
  assert.ok(g.ev('__h.ne') > 0, 'гелий закон одевает');
  assert.equal(g.ev('__c.ne'), 0, 'углерод — твой: закон его не трогает');
  assert.equal(g.ev('G.stage.caps.hand'), 0);
});

test('абуз закрыт: сорвал сетью с нейтрального атома и одел снова — не в счёт и без ✦', () => {
  const g = atoms();
  g.ev(ionCam('__c', 6, 2.5, 6));
  g.ev('G.stage.seenN.add(6)'); // «новый атом» +10 — не про это
  const d0 = g.ev('G.stage.dressed[6] || 0'), kn = g.ev('G.stage.kn');
  g.ev('for (let i = 0; i < 4; i++) G.stage.knock(__c)');
  assert.equal(g.ev('__c.ne'), 2); assert.equal(g.ev('__c.debt'), 4);
  g.ev(`for (let i = 0; i < 4; i++) G.stage.seat(__c, 'hand')`);
  assert.equal(g.ev('__c.ne'), 6);
  assert.equal(g.ev('G.stage.dressed[6] || 0'), d0, 'вернуть сорванное — не атом в счёт');
  assert.ok(g.ev('G.stage.kn') - kn < 4, '✦ за нейтральный не платится');
  // честный: голый C, 6 своих — в счёт
  g.ev(ionCam('__d', 6, -2.5, 0)); g.ev(`for (let i = 0; i < 6; i++) G.stage.seat(__d, 'hand')`);
  assert.equal(g.ev('G.stage.dressed[6] || 0'), d0 + 1);
});

test('стратегия: недоодетый C теряет внешний e⁻, одетый целиком держит; лукошко утекает, «холоднее» — медленнее', () => {
  const g = atoms();
  g.ev('Known.add("spot:Недоодетый ион"); Known.add("spot:Электроны утекают")'); // стоп-кадры не останавливают время теста
  g.ev(ionCam('__p', 6, 2.5, 4)); g.ev(ionCam('__f', 8, -2.5, 8));
  g.step(Math.ceil(60 * (g.ev('PART_T') + .5)));
  assert.equal(g.ev('__p.ne'), 3, 'недоодетый потерял внешний');
  assert.equal(g.ev('__f.ne'), 8, 'одетый целиком держит');
  g.ev('G.stage.leak = function () { return BK_LEAK * LEAK_UP ** this.up.cold; }; G.stage.bk.n = 30; G.stage.bk.lk = 0');
  g.step(240);
  const lost = 30 - g.ev('G.stage.bk.n');
  assert.ok(lost >= 1, 'полное лукошко утекает');
  g.ev('G.stage.up.cold = 3; G.stage.bk.n = 30; G.stage.bk.lk = 0'); g.step(240);
  assert.ok(30 - g.ev('G.stage.bk.n') < lost, 'холоднее — медленнее');
});
