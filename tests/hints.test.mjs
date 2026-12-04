// Обучение — на забег (урок 66, «каждый забег, пока не сделал»): стоп-кадры, ленты, уроки-сообщения, время подсказок
// в новом забеге снова; сделанное (подсказка сделана, шаг сделан) — помнит навсегда, у каждого имени своё.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

// второй забег — с тем же хранилищем браузера
const again = g => loadGame({ seed: 2, storage: Object.fromEntries(g.store) });

test('подсказки: урок-сообщение и стоп-кадр — раз за забег, в новом забеге снова', () => {
  const g = loadGame({ seed: 1 });
  g.ev(`tipMsg('t:a', 'урок А')`);
  assert.equal(g.ev('lastMsg'), 'урок А');
  g.ev(`lastMsg = ''; tipMsg('t:a', 'урок А')`);
  assert.equal(g.ev('lastMsg'), '', 'второй раз — молчит');
  g.ev(`G.started = true; Spot.show({ x: 0, y: 0 }, 'кадр 1', '')`); // стоп-кадр — только в идущей игре (очередь Spot)
  assert.equal(g.ev('Spot.on'), true);
  g.ev('Spot.t = 1; Spot.skip()'); g.ev(`Spot.show({ x: 0, y: 0 }, 'кадр 2', '')`);
  assert.equal(g.ev('Spot.on'), false, 'тот же стоп-кадр (числа не различаем) в забеге — не показываем');
  assert.equal(g.ev(`Hint.once('k', 'x'); Hint.q.length`), 1);
  assert.equal(g.ev(`Hint.once('k', 'x'); Hint.q.length`), 1, 'Hint.once — раз за забег');
  const h = again(g);
  h.ev(`tipMsg('t:a', 'урок А')`);
  assert.equal(h.ev('lastMsg'), 'урок А', 'новый забег — урок снова');
  h.ev(`G.started = true; Spot.show({ x: 0, y: 0 }, 'кадр 2', '')`);
  assert.equal(h.ev('Spot.on'), true, 'новый забег — стоп-кадр снова');
  assert.equal(h.ev(`Hint.once('k', 'x'); Hint.q.length`), 1, 'Hint.once — снова');
});

test('подсказки: запасной таймер — TIP_T секунд показа за забег, потом молчит; в новом забеге снова', () => {
  const g = loadGame({ seed: 1 });
  const show = gg => gg.ev(`(() => { let n = 0; for (let i = 0; i < 60 * 16; i++) { G.T += 1 / 60; if (Tips.ok('держи 3 ⚡')) n++; } return n; })()`);
  const a = show(g);
  assert.ok(a > 900, 'первые секунды — видна');
  const b = show(g), c = show(g), d = show(g), T = g.ev('TIP_T');
  assert.ok(a + b + c + d <= T * 60 + 2 && d === 0, `всего — не больше TIP_T: ${a} + ${b} + ${c} + ${d}`);
  assert.equal(g.ev(`Tips.ok('держи 5 ⚡')`), false, 'числа в тексте не различаем');
  assert.ok(show(again(g)) > 900, 'новый забег — снова видна (не сделал — учим дальше)');
});

test('подсказки гаснут по делу: дважды сделал — молчит и в новом забеге; «?» (H) возвращает подсказки и строку управления уровня', () => {
  const g = loadGame({ seed: 1 });
  g.ev(PREP.start);
  const ok = gg => gg.ev(`G.T += 1 / 60; Tips.ok('particles:x')`);
  assert.equal(ok(g), true);
  g.ev(`Tips.did('particles:x')`); assert.equal(ok(g), true, 'один раз — ещё видна');
  g.ev(`Tips.did('particles:x')`); assert.equal(ok(g), false, 'дважды — гаснет');
  assert.equal(ok(again(g)), false, 'новый забег помнит');
  g.ev(`G.stage.t = G.stage.clock = CTL_T + 5; G.stage.lit = true; G.stage.controls = 'управление'`); g.step(12, true);
  assert.equal(g.ev(`document.getElementById('controls').style.display`), 'none');
  assert.notEqual(g.ev(`document.getElementById('help').style.display`), 'none', 'кнопка «?» на виду');
  g.ev(`document.getElementById('help').onclick()`);
  assert.equal(ok(g), true, '«?» — подсказка уровня снова');
  g.step(12, true);
  assert.notEqual(g.ev(`document.getElementById('controls').style.display`), 'none', 'строка управления — снова');
  g.ev(`G.T += CTL_T + 1`); g.step(12, true);
  assert.equal(g.ev(`document.getElementById('controls').style.display`), 'none', 'и снова уходит');
});

test('подсказки: строка управления — только первые секунды первого визита на уровень', () => {
  const g = loadGame({ seed: 1 });
  g.ev(PREP.start); g.ev(`G.stage.lit = true; G.stage.controls = 'управление'; G.stage.t = G.stage.clock = 1`);
  g.step(30, true);
  assert.notEqual(g.ev(`document.getElementById('controls').style.display`), 'none', 'в начале — видна');
  g.ev(`G.stage.t = CTL_T + 1; G.stage.clock = CTL_T + 1`); g.step(12, true);
  assert.equal(g.ev(`document.getElementById('controls').style.display`), 'none', 'потом — скрыта');
  const h = again(g);
  h.ev(PREP.start); h.ev(`G.stage.lit = true; G.stage.controls = 'управление'; G.stage.t = G.stage.clock = 1`); h.step(30, true);
  assert.equal(h.ev(`document.getElementById('controls').style.display`), 'none', 'второй забег — сразу без неё');
});

test('подсказки: строка «как» у шага задания — пока шаг ни разу не сделан (и в новом забеге)', () => {
  const run = (gg, d) => gg.ev(`(() => { G.started = true; const seen = [], wt = wrapText; wrapText = (t, ...r) => { seen.push(t); return wt(t, ...r); };
    const tk = globalThis.__tk || (globalThis.__tk = {}); hudTask(1, tk, 'K', [{ t: 'Шаг 2', h: 'как-2', s: 'ok', d: ${d} }, { t: 'Ещё', h: 'как-ещё', s: 'ok', d: false }], [], '');
    wrapText = wt; return seen.join('|'); })()`);
  const g = loadGame({ seed: 1 });
  assert.match(run(g, false), /как-2/, 'шаг не сделан — строка «как» видна');
  run(g, true);
  assert.equal(g.ev(`Known.has('step:Шаг #')`), true, 'сделан — запомнили');
  assert.doesNotMatch(run(again(g), false), /как-2/, 'в новом забеге тот же шаг — без строки «как»');
});

test('игрок по имени (урок 66): новое имя — новичок с чистой памятью; вернулся к старому — его память', () => {
  const g = loadGame({ seed: 1, storage: { 'proto.name': 'Аня', 'proto.known': JSON.stringify(['gest:school']), protoCodex: JSON.stringify(['ph', 'e']) } });
  assert.equal(g.ev(`Known.has('gest:school')`), true, 'память прежней версии — тому, кто уже назвался');
  assert.equal(g.ev(`Codex.known.has('e')`), true);
  g.ev(`Tips.did('x'); Tips.did('x'); Known.add('guide:cx')`);
  assert.equal(g.ev(`Who.use('Боря')`), true, 'новое имя');
  assert.equal(g.ev(`Known.has('gest:school')`), false, 'новичок: школа жестов снова');
  assert.equal(g.ev(`Codex.known.size`), 0, 'кодекс — с чистого листа');
  assert.equal(g.ev(`G.T += 1; Tips.ok('x')`), true, 'подсказки — снова');
  g.ev(`Who.use('аня ')`); // регистр и пробелы — то же имя
  assert.equal(g.ev(`Known.has('gest:school') && Known.has('guide:cx') && Codex.known.has('e')`), true, 'вернулась — её память');
  assert.equal(g.ev(`Tips.ok('x')`), false, 'сделанное помнит');
  const h = loadGame({ seed: 1, storage: { ...Object.fromEntries(g.store), 'proto.name': 'Боря' } });
  assert.equal(h.ev(`Known.has('gest:school')`), false, 'после перезагрузки — память Бори');
  assert.deepEqual(JSON.parse(h.ev(`JSON.stringify(Who.names)`)), ['аня', 'боря']);
});
