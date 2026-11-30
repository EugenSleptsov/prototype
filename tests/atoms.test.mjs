// «Атомы»: лукошко лептонов (росчерк зачерпывает, рогатка рассыпает горсть на голые ионы), перехват УФ следом.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function atoms() {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'atoms') g.ev('advance(); G.trans = 99');
  g.step(240);
  // пустой кадр: свои ионы и электроны — только из теста; свет не летит
  g.ev(`for (const i of G.stage.ions) i.dead = true; G.stage.ions = []; G.stage.el = []; G.stage.ph = []; G.stage.phT = -1e9; G.stage.tide = () => {}`);
  return g;
}
const ionAt = (name, Z, dx = 0, ne = 0) => `globalThis.${name} = G.stage.ion(${Z}, P.x + ${dx}, P.y, 1); ${name}.vx = ${name}.vy = 0; ${name}.ne = ${ne}; G.stage.ions.push(${name})`;

test('атомы: след поперёк луча УФ — рассеян (+1 ✦), до иона не долетает', () => {
  const g = atoms();
  g.ev(ionAt('__h', 1, 0, 1));
  g.ev(`G.stage.ph.push(globalThis.__p = { x: __h.x - 3, y: __h.y, vx: 13, vy: 0, t: 0, hard: true, E: 20, life: 3 });
    G.stage.tr = [{ x: __h.x - 2.9, y: __h.y - 1, t: G.T }, { x: __h.x - 2.9, y: __h.y + 1, t: G.T }]`);
  const kn = g.ev('G.stage.kn');
  g.ev('G.stage.update(1 / 60, true)');
  assert.equal(g.ev('__p.hard'), false);
  assert.equal(g.ev('G.stage.st.cut'), 1);
  assert.equal(g.ev('G.stage.kn') - kn, 1);
  g.ev('G.stage.tr = []'); g.step(30);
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
  g.ev('G.stage.st.cut = 1; G.stage.kn += 100');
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

// горсть из лукошка (оно у камеры) до иона в dx по x: скорость, с которой горсть встаёт у него
const throwTo = dx => `G.stage.throwHf(${dx} * HF_DRAG + HF_STOP, 0)`;
const ionCam = (name, Z, dx = 0, ne = 0) => `globalThis.${name} = G.stage.ion(${Z}, cam.x + ${dx}, cam.y, 1); ${name}.vx = ${name}.vy = 0; ${name}.ne = ${ne}; G.stage.ions.push(${name})`;

test('лукошко: росчерк через электрон — зачерпнул, электрон долетел в лукошко', () => {
  const g = atoms();
  g.ev(`G.stage.el.push(globalThis.__e = { x: cam.x + 3, y: cam.y, vx: 0, vy: 0, k: 1, slow: 0, brk: 0, by: null, age: 1 });
    G.stage.tr = [{ x: cam.x + 3, y: cam.y - 1, t: G.T }, { x: cam.x + 3, y: cam.y + 1, t: G.T }]`);
  const n0 = g.ev('G.stage.bk.n');
  g.ev('G.stage.update(1 / 60, true)');
  assert.equal(g.ev('G.stage.st.scoop'), 1);
  assert.notEqual(g.ev('__e.fly'), undefined, 'летит в лукошко');
  g.ev('G.stage.tr = []'); g.step(40);
  assert.equal(g.ev('__e.dead'), true);
  assert.equal(g.ev('G.stage.bk.n'), n0 + 1);
});

test('лукошко: пунктир говорит, кто оденется; горсть берёт ровно столько и одевает ион', () => {
  const g = atoms();
  g.ev(ionCam('__c', 6, 6));
  g.ev('G.stage.bk.n = 10');
  const pr = g.ev(`G.stage.predict(G.stage.bk, 6 * HF_DRAG + HF_STOP, 0)`);
  assert.equal(pr.hit, true);
  assert.match(pr.label, /\+6 → C/);
  g.ev(throwTo(6));
  assert.equal(g.ev('G.stage.bk.n'), 4, 'взято шесть');
  g.step(120);
  assert.equal(g.ev('__c.ne'), 6, 'углерод одет');
  assert.equal(g.ev('G.stage.caps.hand'), 6);
  assert.equal(g.ev('G.stage.st.lost'), 0);
});

test('лукошко: туда, где голых ионов нет, горсть не летит, электроны остаются', () => {
  const g = atoms();
  g.ev('G.stage.bk.n = 10');
  assert.equal(g.ev(`G.stage.predict(G.stage.bk, 6 * HF_DRAG + HF_STOP, 0)`).hit, false);
  g.ev(throwTo(6));
  assert.equal(g.ev('G.stage.bk.n'), 10);
  assert.equal(g.ev('G.stage.hfs.length'), 0);
});

test('лукошко: одна горсть одела два иона — дуплет, ✦ сверху', () => {
  const g = atoms();
  g.ev(ionCam('__a', 1, 6)); g.ev(ionCam('__b', 2, 6.8));
  g.ev('G.stage.bk.n = 10');
  const kn = g.ev('G.stage.kn');
  g.ev(throwTo(6.4)); g.step(120);
  assert.equal(g.ev('__a.ne + __b.ne'), 3);
  assert.equal(g.ev('G.stage.st.multi'), 2);
  assert.ok(g.ev('G.stage.kn') - kn >= 3, 'дуплет платит');
});

test('лукошко: «Рекомбинация» сажает электроны сама, без горстей', () => {
  const g = atoms();
  g.ev(ionCam('__c', 6, 2));
  g.ev('G.stage.rs.rec = 1');
  g.step(240);
  assert.ok(g.ev('__c.ne') > 0);
  assert.equal(g.ev('G.stage.caps.hand'), 0);
});
