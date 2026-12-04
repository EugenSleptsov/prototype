// Урок 193: поток проверки — свободная игра, экран, отсчёт, плашка времени и счёта, экран итога; лавка тускнеет в волну
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const toShower = () => {
  const g = loadGame({ seed: 5 });
  g.ev(PREP.start); g.ev(PREP.pump());
  g.ev(`(() => { const S = G.stage; S.kn += 500; S.chap = 4; const ph = () => S.shopItems().findIndex(it => it.r && it.r.k === 'ph');
    S.buy(ph()); for (const c of S.madeCls()) S.measure(c); S.buy(ph()); S.hzCaught = HZ_CATCH; S.lawCaught = LAW_CATCH; })()`);
  g.step(2);
  return g;
};
const run = (g, n) => { for (let k = 0; k < n; k++) { g.ev('Spot.clear(); Cine.clear()'); g.step(1); } }; // стоп-кадры и ленты отсчёт держат — здесь их снимаем

test('урок 193: перед «Ливнем» — «Свободный полёт», карточка его показывает; отсчёт держит старт; плашка — время и счёт', () => {
  const g = toShower();
  const cur = () => g.ev('(G.stage.steps().find(s => !s.d) || {})');
  assert.equal(cur().t, 'Свободный полёт: скоро проверка «Ливень»');
  assert.equal(cur().free, true, 'карточка показывает шаг, а не «Задание выполнено»');
  g.ev('G.stage.chap = 4.5; Cine.clear(); Spot.clear()');
  run(g, 60 * 3);
  assert.equal(g.ev('G.stage.fc.st'), 0, 'отсчёт идёт');
  assert.equal(g.ev('G.stage.exCh'), 4.5);
  assert.equal(g.ev('G.stage.exHud()'), null, 'до старта плашки нет');
  run(g, 60 * 2.5);
  assert.equal(g.ev('G.stage.fc.st'), 1, 'отсчёт кончился — ливень ' + g.ev('JSON.stringify([G.stage.exCh, G.stage.exT, (G.stage.steps().find(s => !s.d) || {}).ch, G.stage.chap])'));
  assert.equal(cur().t, 'Ливень: поймать как можно больше света за 30 с', 'заголовок не меняется');
  const H = g.ev('G.stage.exHud()');
  assert.ok(H.left > 25 && H.left <= 30); assert.equal(H.items.join(), 'γ 0,счёт 0');
});

test('урок 193: конец проверки — экран «Проверка пройдена» с итогом до крестика, без кнопки старта', () => {
  const g = toShower();
  g.ev('G.stage.chap = 4.5; G.stage.exCh = 4.5; G.stage.exT = 99; Cine.clear(); Spot.clear()'); g.step(2);
  g.ev('Spot.clear(); G.stage.fc.t = FC_T'); g.step(1);
  assert.equal(g.ev('G.stage.fc.st'), 2);
  assert.equal(g.ev('Cine.on && !Cine.free'), true, 'пауза до крестика');
  const h = g.ev(`document.getElementById('cinein').innerHTML`);
  assert.match(h, /Проверка пройдена/); assert.match(h, /Ливень/); assert.doesNotMatch(h, /Начать проверку/);
  assert.equal(g.ev(`document.getElementById('cine').classList.contains('exam')`), true, 'рамка проверки');
});

test('урок 193: волна антивещества — лавка тускнеет (shopBusy), между волнами — нет', () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start);
  assert.equal(g.ev('G.stage.shopBusy()'), false);
  assert.equal(g.ev(`(() => { const S = G.stage; S.ep = 3; S.wave = { n: 1, cd: 5, dir: null, cur: { list: [] }, edu: false }; return S.shopBusy(); })()`), true);
  assert.equal(g.ev(`(() => { const S = G.stage; S.wave.cur = null; S.wave.cd = 5; return S.shopBusy(); })()`), false);
});
