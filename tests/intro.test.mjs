// Заставка по шагам (просьба игрока 29.11): первый запуск — имя; дальше по центру только «Начать», внизу уровни;
// управление — окном по кнопке «Управление» (и в игре: ☰ → «Управление», K).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadGame, PREP } from './harness.mjs';

const st = g => g.ev(`['name', 'ready'].filter(s => document.getElementById('intro').classList.contains('st-' + s)).join()`);

test('заставка: первый запуск — экран имени; «Дальше» — по центру только «Начать», внизу уровни', () => {
  const g = loadGame({ mol0: true, seed: 1 });
  assert.equal(st(g), 'name', 'встречает экран имени');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ready = html.match(/<section id="ready">([\s\S]*?)<\/section>/)[1].replace(/<[^>]+>/g, '').trim();
  assert.equal(ready, 'Начать', 'в центре — только «Начать», без списка жестов');
  const intro = html.match(/<div id="intro"[\s\S]*?<div id="ctlm">/)[0];
  assert.ok(!/class="[^"]*(gests|gl)/.test(intro), 'управления на заставке нет — оно в окне «Управление»');
  g.ev(`document.getElementById('pname').value = 'Ева'`);
  g.ev(`document.getElementById('nameform').onsubmit({ preventDefault() {} })`);
  assert.equal(st(g), 'ready');
  assert.match(g.ev(`document.getElementById('path').innerHTML`), /Частицы.*Адроны.*Организмы/, 'уровни — внизу');
  assert.equal(g.ev(`localStorage.getItem('proto.name')`), 'Ева');
  g.ev(`document.getElementById('go').onclick()`);
  assert.equal(g.ev('G.started'), true);
});

test('«Управление»: окно с заставки и из игры (☰ → Управление, K); в игре держит паузу', () => {
  const g = loadGame({ mol0: true, seed: 1, storage: { 'proto.name': 'Боб' } });
  assert.notEqual(g.ev(`document.getElementById('ctlm').style.display`), 'flex', 'закрыто');
  g.ev(`document.getElementById('ctl').onclick()`);
  assert.equal(g.ev(`document.getElementById('ctlm').style.display`), 'flex');
  assert.match(g.ev(`document.getElementById('ctlb').innerHTML`), /вести детектор/, 'жесты детектора');
  g.ev(`document.getElementById('ctlm').onclick({ target: { id: 'ctlm', closest: () => null } })`);
  assert.equal(g.ev('Ctl.on'), false);
  g.ev(PREP.start);
  g.ev('Menu.open()');
  g.ev(`document.getElementById('gm').onclick({ target: { id: '', closest: () => ({ id: 'gm-ctl' }) } })`);
  assert.equal(g.ev('Ctl.on && !Menu.on && G.paused'), true, 'из меню — окно, игра стоит');
  assert.match(g.ev(`document.getElementById('ctlb').innerHTML`), /Сейчас: Частицы/);
  const esc = () => g.ev(`dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }))`);
  esc();
  assert.equal(g.ev('!Ctl.on && !G.paused'), true, 'Esc — закрыть, игра идёт');
  g.ev(`dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyK' }))`);
  assert.equal(g.ev('Ctl.on && G.paused'), true, 'K — открыть');
  esc();
});

test('имя позже: пока его нет, общая таблица ждёт; вписал — свои строки переименованы, ждавшее ушло под именем', () => {
  const g = loadGame({ mol0: true, seed: 1 });
  g.ev(`Online.on = () => true; globalThis.__sent = []; Online.req = (p, o) => { __sent.push(JSON.parse(o.body)); return Promise.resolve(null); }`);
  g.ev(`Online.send('heat', 1234); LB.add('run.x', { n: LB.name(), s: 7, t: 10, d: 0 })`);
  assert.equal(g.ev('__sent.length'), 0, 'безымянное в общую таблицу не уходит');
  assert.equal(g.ev('Online.pending.length'), 1);
  assert.equal(g.ev('nameDone()'), false, 'пустое имя — нет');
  g.ev(`document.getElementById('who').onclick(); document.getElementById('pname').value = '  Аня '; nameDone()`);
  assert.equal(st(g), 'ready');
  assert.equal(g.ev(`localStorage.getItem('proto.name')`), 'Аня');
  assert.equal(g.ev('JSON.stringify(__sent.map(x => [x.board, x.name, x.score]))'), JSON.stringify([['heat', 'Аня', 1234]]));
  assert.equal(g.ev(`LB.best('run.x').n`), 'Аня', 'строка браузера — под новым именем');
});

test('заставка: имя уже было — сразу «Начать» и уровни внизу; сменить имя — по кнопке сверху', () => {
  const g = loadGame({ mol0: true, seed: 1, storage: { 'proto.name': 'Боб' } });
  assert.equal(st(g), 'ready');
  assert.equal(g.ev(`document.getElementById('whon').textContent`), 'Боб');
  g.ev(`document.getElementById('who').onclick()`);
  assert.equal(st(g), 'name');
  g.ev(`document.getElementById('pname').value = 'Вера'; nameDone()`);
  assert.equal(st(g), 'ready');
  assert.equal(g.ev(`localStorage.getItem('proto.name')`), 'Вера');
});

test('сенсор: ⟲ ⟳ видны, только пока в руке молекула из нескольких атомов', () => {
  const g = loadGame({ mol0: true, seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'molecules') g.ev('advance(); G.trans = 99');
  g.ev(`document.body.classList.add('touch')`);
  const vis = () => g.ev(`document.getElementById('t-rl').style.display !== 'none' && document.getElementById('t-rr').style.display !== 'none'`);
  g.ev('G.stage.sl.held = null; touchBar()');
  assert.equal(vis(), false, 'в руке ничего — кнопок нет');
  g.ev(`G.stage.sl.held = { atoms: [{}] }; touchBar()`);
  assert.equal(vis(), false, 'один атом — поворачивать нечего');
  g.ev(`G.stage.sl.held = { atoms: [{}, {}, {}] }; touchBar()`);
  assert.equal(vis(), true, 'фрагмент — можно довернуть');
});

test('пустота — старт по первому нажатию, без пузырей про ✦, кодекс и лестницу', () => {
  const g = loadGame({ mol0: true, seed: 3 });
  assert.ok(g.ev('VOID_MIN') <= .5, 'предыстория не держит игрока');
  const src = g.ev(`G.stage.reveal.toString()`);
  for (const k of ["'kn'", "'codex'", "'ladder'"]) assert.ok(!src.includes(`Hint.once(${k}`), k);
});
