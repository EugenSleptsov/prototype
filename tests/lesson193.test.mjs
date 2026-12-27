// Поток вызова (урок 193, без паузы — урок 325): «Задание выполнено», плашка с кнопкой, плашка счёта, итог без паузы; лавка тускнеет в волну
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

// «Ложный вакуум»: шаги главы 2 сделаны, его плашки ещё нет
const toWall = () => {
  const g = loadGame({ seed: 7 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev(`(() => { const S = G.stage; S.pairs = 1; S.handSp.add('e'); for (const k of ['e', 'mu', 'ta']) Codex.see(k); Known.add('done:light'); S.chap = 5.5; Beat.clear(); Cine.clear(); Spot.clear(); })()`);
  return g;
};
const run = (g, n, ok = 'false') => { for (let k = 0; k < n && !g.ev(ok); k++) { g.ev('Spot.clear(); if (Cine.stop) Cine.clear()'); g.step(1); } };

test('урок 325: до плашки — «Задание выполнено», на её месте — имя, что начнётся и кнопка; карточка задания не рисуется; нажал — вызов сразу', () => {
  const g = toWall(), cur = () => g.ev('(G.stage.steps().find(s => !s.d) || {})');
  assert.equal(cur().t, 'Задание выполнено'); assert.ok(!cur().h, 'о вызове ни слова (урок 228)');
  run(g, 60 * 12, 'Exam.asking');
  assert.equal(g.ev('Exam.asking'), true); assert.equal(g.ev('Cine.stop'), false, 'паузы нет');
  const h = g.ev(`document.getElementById('chal').innerHTML`);
  assert.match(h, /Вызов/); assert.match(h, /Ложный вакуум/); assert.match(h, /<button>Принять вызов<\/button>/);
  for (const [n, d] of [['электрон', 1], ['мюон', 3], ['тау', 6]]) assert.match(h, new RegExp(n + '</b><i>−' + d + '<'), n + ' — картинкой с уроном');
  assert.equal(g.ev('G.stage.exHud()'), null, 'счёта ещё нет');
  g.ev('Exam.accept()'); g.step(2);
  assert.equal(g.ev('G.stage.wall.st'), .5); assert.equal(g.ev(`document.getElementById('chal').style.display`), 'none');
});

test('урок 327: «лептоны» игроку не говорим — на плашке частицы; во всех строках игры слово только меткой вида в кодексе', () => {
  const line = toWall().ev('CHAPTERS[5.7].line');
  assert.match(line, /рождённые частицы полетят внутрь и разрушат его/); assert.doesNotMatch(line, /лептон|К тебе/);
  const dir = new URL('../i18n/en/', import.meta.url), keys = fs.readdirSync(dir).filter(f => f.endsWith('.json')).flatMap(f => Object.keys(JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'))));
  assert.deepEqual([...new Set(keys.filter(k => /лептон/i.test(k)))], ['лептон']);
});

test('урок 325: уровень перестал ждать вызова — плашка уходит сама', () => {
  const g = toWall(); run(g, 60 * 12, 'Exam.asking');
  g.ev('G.stage.finOn = () => false'); g.step(40); g.ev('Exam.tickAsk()');
  assert.equal(g.ev('Exam.asking'), false); assert.equal(g.ev(`document.getElementById('chal').style.display`), 'none');
});

test('урок 230: конец вызова — «Вызов пройден» без паузы и без кнопки', () => {
  const g = toWall(); run(g, 60 * 12, 'Exam.asking'); g.ev('Exam.accept()'); g.step(110);
  g.ev('G.stage.wall.hp = 1'); assert.equal(g.ev('G.stage.wall.st'), 1);
  g.ev(`(() => { const S = G.stage, W = S.wall, o = S.mk('e', false, W.x + W.r + .1, W.y, Math.PI, 1); o.born = 1; o.own = true; P.x = W.x - W.r - 3; P.y = W.y; })()`);
  run(g, 120, 'G.stage.wall.st === 2');
  assert.equal(g.ev('G.stage.wall.st'), 2); g.step(1);
  assert.equal(g.ev('Cine.on && Cine.free'), true, 'лента без паузы (автор 05.12: «давай не будем делать это паузой»)');
  const h = g.ev(`document.getElementById('cinein').innerHTML`);
  assert.match(h, /Вызов пройден/); assert.match(h, /Ложный вакуум/); assert.doesNotMatch(h, /Принять вызов/);
  assert.equal(g.ev(`document.getElementById('cine').classList.contains('exam')`), true, 'рамка вызова');
});

test('урок 193: волна антивещества — лавка тускнеет (shopBusy), между волнами — нет', () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start);
  assert.equal(g.ev('G.stage.shopBusy()'), false);
  assert.equal(g.ev(`(() => { const S = G.stage; S.ep = 3; S.wave = { n: 1, lv: 1, miss: 0, cd: 5, dir: null, cur: { list: [] }, old: [], edu: false }; return S.shopBusy(); })()`), true);
  assert.equal(g.ev(`(() => { const S = G.stage; S.wave.cur = null; S.wave.cd = 5; return S.shopBusy(); })()`), false);
});
