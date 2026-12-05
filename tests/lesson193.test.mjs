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

// урок 228 (автор 05.12: «убираем упоминание что сейчас free play и скоро проверка», «сперва делаем отсчет 5 - 4 - 3 - 2 - 1,
// потом показываем ПРОВЕРКА, а не как сейчас наоборот»)
test('урок 228: перед «Ливнем» — «Задание выполнено», о проверке ни слова; последние EX_GO с — отсчёт, потом экран; закрыл — сразу ливень', () => {
  const g = toShower();
  const cur = () => g.ev('(G.stage.steps().find(s => !s.d) || {})');
  assert.equal(cur().t, 'Задание выполнено');
  assert.ok(!cur().free && !cur().h, 'ни «свободного полёта», ни «скоро проверка»');
  const t0 = g.ev('G.T'); let cnt = -1, n0 = 0;
  for (let k = 0; k < 60 * 25 && g.ev('G.stage.chap') < 4.5; k++) {
    g.step(1); g.ev('Spot.clear(); if (Cine.on && G.stage.chap < 4.5) Cine.clear()');
    if (cnt < 0 && g.ev('Exam.counting(G.stage)')) { cnt = g.ev('G.T') - t0; n0 = Math.ceil(g.ev('Exam.preLeft(G.stage)')); g.ev('render()'); }
  }
  const scr = g.ev('G.T') - t0, FREE = g.ev('EX_FREE'), GO = g.ev('EX_GO');
  assert.ok(Math.abs(scr - cnt - GO) < .3, `отсчёт с ${cnt.toFixed(1)} с, экран на ${scr.toFixed(1)} с`); assert.equal(n0, GO, 'с пяти');
  assert.ok(scr >= FREE - .5, `экран через ${scr.toFixed(1)} с: сначала свободная игра`);
  assert.equal(g.ev('Cine.on'), true); assert.match(g.ev(`document.getElementById('cinein').innerHTML`), /Проверка/, 'после отсчёта — экран «Проверка»');
  assert.equal(g.ev('Exam.counting(G.stage)'), false, 'на экране отсчёта нет');
  g.ev('Cine.clear()'); run(g, 2);
  assert.equal(g.ev('G.stage.fc.st'), 1, 'закрыл экран — ливень сразу, без второго отсчёта');
  assert.equal(cur().t, 'Ливень: поймать как можно больше света за 30 с', 'заголовок не меняется');
  const H = g.ev('G.stage.exHud()');
  assert.ok(H.left > 25 && H.left <= 30); assert.equal(H.items.join(), 'γ 0,счёт 0');
});

test('урок 230: конец проверки — лента «Проверка пройдена» с итогом, без паузы и без кнопки старта', () => {
  const g = toShower();
  g.ev('G.stage.chap = 4.5; G.stage.exCh = 4.5; G.stage.exT = 99; Cine.clear(); Spot.clear()'); g.step(2);
  g.ev('Spot.clear(); G.stage.fc.t = FC_T'); g.step(1);
  assert.equal(g.ev('G.stage.fc.st'), 2);
  assert.equal(g.ev('Cine.on && Cine.free'), true, 'лента без паузы (автор 05.12: «давай не будем делать это паузой»)');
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
