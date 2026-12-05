// Телеметрия (просьба автора 30.11): анонимные события игры пачками в Supabase (rpc/tel, supabase/events.sql).
// Имени игрока в событиях нет; меню выключает отправку; нет сети — события ждут, игре это не мешает.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const tick = () => new Promise(r => setTimeout(r, 0));
const evs = (g, ev) => JSON.parse(g.ev(`JSON.stringify(Tel.q.filter(e => e.ev === '${ev}'))`));
// сеть: пачки телеметрии — в __tel
const NET = `globalThis.__tel = []; globalThis.fetch = (u, o) => { __tel.push([u, JSON.parse(o.body)]); return Promise.resolve({ ok: true, status: 204 }); }`;

test('страница, забег, уровень, шаг и стоп-кадр: события с уровнем, шагом и часами уровня; имени игрока в них нет', () => {
  const g = loadGame({ seed: 3, storage: { 'proto.name': 'Аня' } });
  assert.equal(evs(g, 'open').length, 1);
  assert.equal(evs(g, 'open')[0].d.named, true);
  g.ev(`document.getElementById('go').onclick()`); g.step(110);
  assert.equal(evs(g, 'run').length, 1);
  const lv = evs(g, 'level'); assert.equal(lv.length, 1); assert.equal(lv[0].lvl, 'particles'); assert.equal(lv[0].d.how, 'start');
  // школа жестов: первое нажатие — поле проявилось; пропуск — на каком жесте
  g.ev('mouse.clicked = true; mouse.down = true'); g.step(1); g.ev('mouse.down = false'); g.step(1);
  g.step(1); g.ev('Cine.t = 1; Cine.skip()'); // экран «Зачем она»
  // сценка «Круг: это ты» — сразу (урок 226); «Задание», «Шаги задания» (урок 191) ждут SPOT_GAP — сняты из очереди
  g.ev(`Known.add('spot:Задание'); Known.add('spot:Шаги задания'); Spot.q = Spot.q.filter(s => !/Задани/.test(s.txt))`); g.play(150);
  assert.equal(g.ev('Spot.txt'), 'Круг: это ты');
  assert.ok(g.ev('Spot.on'));
  g.ev('Spot.t = 2.4; Spot.skip()');
  const sp = evs(g, 'spot'); assert.equal(sp.length, 1); assert.equal(sp[0].d.k, 'Круг: это ты'); assert.equal(sp[0].d.held, 2.4);
  g.ev('G.stage.endSchool(false)');
  const se = evs(g, 'school_end'); assert.equal(se.length, 1); assert.equal(se[0].d.done, false); assert.equal(se[0].d.k, 'move');
  assert.doesNotMatch(g.ev('JSON.stringify(Tel.q)'), /Аня|аня/, 'имени в событиях нет');
  assert.match(g.ev('Tel.pid'), /^[a-z0-9]{16}$/); assert.equal(g.store.get('proto.tid'), g.ev('Tel.pid'), 'id браузера запомнен');
});

test('шаг задания: i, текст, секунды на шаге; ★; конец уровня — итоги, броски, кадры; следующий уровень — level next', () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'nuclei') g.ev('advance(); G.trans = 99');
  g.step(30);
  g.ev('Tel.q = []; Tel.stepAt = G.T - 12.5');
  g.ev("G.stage.pick('1,0')"); g.step(2); // первый шаг «Ядер» — выбрать, кем быть
  const st = evs(g, 'step');
  assert.ok(st.length >= 1, JSON.stringify(g.ev('JSON.stringify(G.stage.steps().map(s => [s.t, !!s.d]))')));
  assert.equal(st[0].lvl, 'nuclei'); assert.equal(typeof st[0].d.t, 'string'); assert.ok(st[0].d.on >= 12.5, String(st[0].d.on));
  g.ev('Tel.count("throw"); Tel.count("throw"); Tel.count("cancel"); for (let i = 0; i < 60; i++) Tel.frame(i % 10 ? 1 / 60 : 1 / 20)');
  g.ev('advance(); G.trans = 99');
  const le = evs(g, 'level_end'); assert.equal(le.length, 1);
  const d = le[0].d;
  assert.equal(le[0].lvl, 'nuclei'); assert.equal(typeof d.won, 'boolean'); assert.equal(d.throws, 2); assert.equal(d.cancels, 1);
  assert.ok(d.fps > 40 && d.fps < 60, String(d.fps)); assert.equal(d.slow, .1);
  assert.ok(Array.isArray(d.steps) && d.steps[1] === 14, JSON.stringify(d.steps));
  const nx = evs(g, 'level'); assert.equal(nx.at(-1).lvl, 'stars'); assert.equal(nx.at(-1).d.how, 'next');
  assert.equal(g.ev('Tel.c.throw'), undefined, 'счётчики нового уровня — с нуля');
});

test('пачка уходит в rpc/tel: сессия, id браузера, сборка; меню выключает отправку; нет сети — события ждут', async () => {
  const g = loadGame({ seed: 3 });
  g.ev(NET);
  g.ev(`document.getElementById('go').onclick()`); g.step(5);
  g.ev('Tel.flush()'); await tick(); await tick();
  const sent = g.ev('__tel');
  assert.equal(sent.length, 1);
  const [url, body] = sent[0];
  assert.match(url, /\/rest\/v1\/rpc\/tel$/);
  assert.equal(body.s.sid, g.ev('Tel.sid')); assert.equal(body.s.pid, g.ev('Tel.pid'));
  assert.equal(body.evs.map(e => e.ev).slice(0, 3).join(), 'open,run,level');
  assert.ok(body.evs.every((e, i) => e.n === i + 1 && typeof e.ms === 'number'));
  assert.equal(g.ev('Tel.q.length'), 0);
  // нет сети: пачка вернулась в очередь
  g.ev(`fetch = () => Promise.reject(new Error('offline'))`);
  g.ev(`Tel.ev('task'); Tel.flush()`); await tick(); await tick(); await tick();
  assert.equal(g.ev('Tel.q.length'), 1);
  // меню: «Статистика игры» — выключить; событий нет, выбор запомнен
  const telBtn = `document.getElementById('gm').onclick({ target: { id: '', closest: () => ({ id: 'gm-tel' }) } })`;
  g.ev('Menu.open()'); g.ev(telBtn);
  assert.equal(g.ev('Tel.off'), true); assert.equal(g.ev('Tel.q.length'), 0);
  assert.match(g.ev(`document.getElementById('gm-tel').textContent`), /не отправляется/);
  g.ev(`Tel.ev('task')`); assert.equal(g.ev('Tel.q.length'), 0);
  assert.equal(g.store.get('proto.teloff'), '1');
  g.ev(telBtn); assert.equal(g.ev('Tel.off'), false);
});

test('лестница «как», задание крупно, кадр-пауза, закон, подсказка: свои события', () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'nuclei') g.ev('advance(); G.trans = 99');
  g.step(30);
  g.ev('Tel.q = []; Cine.clear(); Spot.clear()');
  // шаг стоит: «как» раскрылась (help1) и кадр-пауза «Как выполнить» (help2)
  g.step(1, true); g.ev('G.stage.tk.hAt = G.T - 61'); g.step(1, true);
  assert.ok(evs(g, 'help1').length === 1, 'help1'); assert.ok(evs(g, 'help2').length === 1, 'help2');
  g.ev('Cine.t = 3.2; Cine.skip()');
  const c = evs(g, 'cine'); assert.equal(c.length, 1); assert.equal(c[0].d.held, 3.2); assert.ok(c[0].d.k.length > 0);
  g.ev('taskCard()'); assert.equal(evs(g, 'task').length, 1);
  g.ev(`Cine.clear(); Spot.clear(); Tips.newRun(); Tips.ok('nuclei:demo1'); Tips.ok('nuclei:demo1'); Tips.ok('nuclei:demo2')`);
  assert.equal(evs(g, 'tip').map(e => e.d.k).filter(k => /demo/.test(k)).join(), 'nuclei:demo#', 'одно событие на подсказку за забег');
  g.ev(`Uni.learn(G.stage, 'syn', '☀', 'Нуклеосинтез')`);
  assert.equal(evs(g, 'law')[0].d.name, 'Нуклеосинтез');
});
