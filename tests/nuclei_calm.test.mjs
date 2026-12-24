// «Ядра» без лишних пауз, «Гроза» без обхода сбоку, ямы извергают свет (автор 07.12, урок 286):
// «в уровне Ядра слишком много прерываний в виде пауз»; «вызов гроза, там всего 10 лучей, и можно просто убежать вбок»;
// «ямы если что-то съедают, частицы, то выпускают фиолетовые фотоны вокруг, то есть опасность такая есть».
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadGame, PREP } from './harness.mjs';

function evo(seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'nuclei') g.ev('advance(); G.trans = 99');
  g.ev('Cine.clear(); Spot.clear(); G.stage.banner = 99'); g.step(3);
  g.ev(`globalThis.S = G.stage; S.chap = 3; S.tickChapter = () => {}; S.pick('1,0'); Cine.clear(); Spot.clear(); S.o = S.o.filter(o => o === S.me); S.g = []; S.es = []; S.ex = [];`);
  return g;
}

test('отклик на сделанное и неудача — надпись у цели, игра идёт; новое понятие — пауза', () => {
  const g = evo();
  for (const t of ['Готов к слиянию', 'Ты стал дейтерием', 'Отталкивание ест энергию', 'Шаг назад', 'Сгустки энергии', 'Проводник']) assert.ok(g.ev(`EV_NOTE.has('${t}')`), t);
  for (const t of ['Ты протон', 'Поле', 'Жёсткий свет', 'Яма', 'Барьер', 'Вселенная повторяет тебя']) assert.ok(g.ev(`!EV_NOTE.has('${t}')`), `${t} — пауза`);
  g.ev(`S.spot(S.me, 'Готов к слиянию', 'Запас энергии дошёл до метки.')`); g.step(2);
  assert.ok(g.ev(`!Spot.on && !Spot.had('Готов к слиянию')`), 'мир не стоит');
  assert.ok(g.ev(`S.capts.some(q => q.txt === 'Запас энергии дошёл до метки.') && Known.has('note:evo:Готов к слиянию')`), 'надпись у тебя');
  g.ev(`S.capts = []; S.spot(S.me, 'Готов к слиянию', 'Запас энергии дошёл до метки.')`);
  assert.equal(g.ev('S.capts.length'), 0, 'раз за забег');
  g.ev(`S.spot(S.me, 'Шаг назад', 'Ядро развалилось.')`);
  assert.deepEqual(g.ev('S.capts[0].c'), g.ev('CAP_BAD'), 'неудача — тёплым красным');
  g.ev('S.drawPlayer(1)');
  g.ev(`S.spot(S.me, 'Поле', 'У электрона отрицательный заряд.')`); g.step(1);
  assert.ok(g.ev(`Spot.txt === 'Поле' || Spot.q.some(s => s.txt === 'Поле')`), 'понятие — пауза');
});

test('«Гроза»: стена волны во весь кадр и шире: бегом и полным рывком сбоку не обежать', () => {
  const g = evo();
  const r = JSON.parse(g.ev(`(() => { const R = refRadius(), w = { x: 0, y: 0, a: 0, gap: 5.5, gw: EV_GAP, R: R * 1.05 }, L = S.lanes(w), u = L.map(([x, y]) => y);
    const t = EV_WARN + w.R / EV_GV, run = EV_V * t + EV_D1 * EV_DT; // от места волны до стены: бег всё время и полный рывок
    return JSON.stringify({ lo: Math.min(...u), hi: Math.max(...u), run, n: L.length }); })()`));
  assert.ok(-r.lo > r.run + 2 && r.hi > r.run + 2, `стена ±${r.hi.toFixed(1)}, сбоку успеешь на ${r.run.toFixed(1)}`);
  assert.ok(r.n > 30, `лучей в волне ${r.n}`);
});

test('яма проглотила частицу — сперва тлеет EV_ERW с, потом кольцо жёстких лучей во все стороны; у одной ямы не чаще раза в EV_ERCD с', () => {
  const g = evo();
  g.ev(`S.wells = [{ x: P.x + 4, y: P.y, a: 0 }]; S.g = []; globalThis.W = S.wells[0]; globalThis.eat = (Z, N) => { const q = S.mk(Z, N, W.x + .3, W.y); q.age = 0; S.o.push(q); S.orbit(q, 1 / 60); }; eat(1, 0)`);
  assert.ok(g.ev('S.g.length === 0 && W.erGo != null'), 'сперва тлеет: лучей ещё нет');
  g.ev('S.drawWell(W, cam.z, 1)');
  g.ev('S.t = W.erGo; S.update(1 / 60, true)');
  const n = g.ev('S.g.filter(r => r.er).length');
  assert.equal(n, g.ev('EV_ERN'));
  assert.ok(g.ev('W.erGo == null && S.g.filter(r => r.er).every(r => r.E === EV_ERE && Math.hypot(r.x - W.x, r.y - W.y) > EV_W1 + .9 && (r.x - W.x) * r.vx + (r.y - W.y) * r.vy > 0)'), 'жёсткие, за дном, летят наружу');
  assert.ok(g.ev('S.hard(S.g.find(r => r.er))'), 'для протона — опасный фиолетовый');
  g.ev('eat(1, 0)'); assert.ok(g.ev('W.erGo == null'), 'вторая подряд — без кольца');
  g.ev('S.t += EV_ERCD + .1; { const e = { x: W.x + .3, y: W.y, vx: 0, vy: 0 }; S.es.push(e); S.orbit(e, 1 / 60); }'); assert.ok(g.ev('W.erGo == null'), 'электрон — не повод');
  g.ev('eat(0, 1)'); assert.ok(g.ev('W.erGo != null'), 'после перерыва — снова');
  assert.match(readFileSync(new URL('../js/s1_evo.js', import.meta.url), 'utf8'), /'Яма', '[^']*сейчас выбросит жёсткий свет, отойди/, 'пауза «Яма» говорит об опасности');
});
