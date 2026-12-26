// Урок 226 (автор 05.12: «в частицах прерывания происходят чуть ли не каждые 3 секунды», «жесты почти полностью дублируются
// в самой игре с прерываниями»): между паузами не меньше SPOT_GAP с идущего мира, сценки школы — без ожидания; игра не
// повторяет кадры школы; правило проверки — на экране «Проверка», без второго кадра.
// Урок 321 (автор 23.12: «да, берись» на «ввёл бы это правило везде»): перерыв — на всех уровнях, его ждёт и лента главы, понятие не
// встаёт посреди вызова и перед его экраном; бот каждого уровня меряет паузы на ходу.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';
import { FRAME } from './bots/common.mjs';

function started() {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev('Cine.clear(); Spot.clear(); Spot.gap = 99');
  // ленты глав пролога не встают посреди теста: здесь проверяется только очередь стоп-кадров
  g.ev('globalThis.__cineShow = Cine.show; Cine.show = () => {}');
  return g;
}
const close = g => { g.play(40); g.ev('Spot.skip()'); g.play(1); };

test('урок 226: после паузы следующий стоп-кадр ждёт SPOT_GAP с игры', () => {
  const g = started();
  const gap = g.ev('SPOT_GAP');
  assert.ok(gap >= 6, 'промежуток — секунды, не доли');
  g.ev('Spot.show(atP(), "Понятие А", "")'); g.play(1);
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Понятие А', 'первый — сразу');
  close(g);
  g.ev('Spot.show(atP(), "Понятие Б", "")');
  g.play(60 * (gap - 1.5));
  assert.equal(g.ev('Spot.on'), false, 'рано: игрок ещё не поиграл после паузы');
  g.play(60 * 2);
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Понятие Б', 'промежуток прошёл — показан');
});

test('урок 226: лента-пауза тоже пауза — стоп-кадр после неё ждёт; now — без ожидания', () => {
  const g = started();
  g.ev('__cineShow.call(Cine, "лента", 1); Spot.show(atP(), "Понятие В", "")'); g.play(50); g.ev('Cine.skip()'); g.play(1);
  assert.equal(g.ev('Cine.stop'), false);
  g.play(60 * 3);
  assert.equal(g.ev('Spot.on'), false, 'сразу за лентой — не встаёт');
  g.ev('Spot.show(atP(), "Сценка", "", 0, null, true)'); g.play(1);
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Сценка', 'now (сценка школы) — сразу');
});

test('урок 226: цель «у круга» живая — ждущий кадр встаёт там, где круг сейчас', () => {
  const g = started();
  assert.deepEqual(JSON.parse(g.ev('const o = atP(); P.x += 7; JSON.stringify([o.x === P.x, o.y === P.y])')), [true, true]);
});

test('урок 226: игра не повторяет школу — прошёл сцену, её кадр в игре не встаёт', () => {
  const g = started();
  const shown = js => g.ev(`Spot.clear(); Known.forget('spot:Фотон γ: частица света'); Known.forget('spot:Лови свет кругом'); Known.forget('done:light');
    ${js}; (() => { const S = G.stage; S.ep = 0; S.teachCard('ph'); return Spot.q.map(s => s.txt).concat(Spot.on ? [Spot.txt] : []).join('|'); })()`);
  const fresh = shown(`Known.forget('spot:Это фотон γ'); Known.forget('spot:Круг: это ты')`);
  assert.match(fresh, /Фотон γ: частица света/, 'без школы — кадр игры на месте');
  assert.doesNotMatch(fresh, /Лови свет кругом/, 'урок 227: кадра нет, лента «Свет» говорит то же');
  const sch = shown(`Known.add('spot:Это фотон γ'); Known.add('spot:Круг: это ты')`);
  assert.doesNotMatch(sch, /Фотон γ: частица света/, 'школа сняла фотон — повтора нет');
  assert.doesNotMatch(sch, /Лови свет кругом/, '«Круг: это ты» уже сказал, что круг ловит');
});

test('урок 226: правило проверок «Хиггс», «Каскад» — в строке экрана', () => {
  const g = started();
  const L = JSON.parse(g.ev('JSON.stringify([CHAPTERS[7.5].line, CHAPTERS[8.5].line])'));
  assert.match(L[0], /[Тт]ам, где поля нет/); assert.match(L[0], /вокруг каждого бозона \[H\] вырастет новый круг/, 'поле растёт от бозонов (урок 324)');
  assert.match(L[1], /Кликов всего \d+/, 'сколько кликов (урок 330)'); assert.match(L[1], /каждый осколок твой/, 'зачем: осколки идут в запас (урок 336)');
});

// уровень i с чистой памятью: вход сразу в него, ленты и кадры сняты
function level(i, seed = 3) {
  const g = loadGame({ seed });
  g.ev(`G.started = true; jumpTo(${i}); G.trans = 99; Cine.clear(); Spot.clear(); Spot.gap = 99`);
  return g;
}

test('урок 321: лента главы тоже ждёт перерыва и идёт раньше понятий, что стоят в очереди', () => {
  const g = level(3);
  g.ev('Cine.show = (() => { const f = Cine.show; return function (...a) { globalThis.__cn = (globalThis.__cn || 0) + 1; return f.apply(this, a); }; })()');
  g.ev('Spot.gap = 0; Beat.since = {}; Beat.of = G.stage');
  const held = () => g.ev("Beat.held('chap', true, 2)");
  let t = 0; for (; t < 60 * 12 && !held(); t++) g.ev('G.T += 1 / 60; Spot.gap += 1 / 60');
  assert.ok(t / 60 >= g.ev('SPOT_GAP') - .1 && t / 60 < g.ev('SPOT_GAP') + .5, `лента — через SPOT_GAP, а не через свои 2 с: ${(t / 60).toFixed(1)}`);
  // лента вот-вот: понятие не встаёт вплотную перед ней
  g.ev("Spot.gap = 99; Beat.since = {}; Beat.held('chap', true, 2)");
  assert.equal(g.ev('Spot.waits()'), true, 'ленту пропускают вперёд');
  g.ev('G.T += 1');
  assert.equal(g.ev('Spot.waits()'), false, 'лента прошла — очередь идёт');
  assert.equal(g.ev("Beat.since = {}, Beat.held('chap', true, 0)"), true, 'первая лента уровня — сразу');
});

test('урок 321: посреди вызова и меньше чем за SPOT_GAP до его плашки понятие ждёт; now — нет', () => {
  const g = level(4);
  g.ev('G.stage.exRun = { k: "ul", s: 0, n: 0, c: 0 }');
  assert.equal(g.ev('Spot.waits()'), true, 'вызов идёт');
  g.ev('G.stage.exRun = null');
  assert.equal(g.ev('Spot.waits()'), false);
  const at = left => g.ev(`Beat.of = G.stage; Beat.since = { chap: G.T - (20 - ${left}) }; Beat.held('chap', true, 20); Spot.waits()`);
  assert.equal(at(12), false, 'до плашки далеко — можно');
  assert.equal(at(5), true, 'плашка вот-вот — подождёт');
});

test('урок 321: кадр ждёт в очереди — цель и слова берутся последние', () => {
  const g = started();
  g.ev('Spot.gap = 0; globalThis.__a = { x: P.x, y: P.y }; globalThis.__b = { x: P.x + 1, y: P.y }; Spot.show(__a, "Понятие Д", "старое"); Spot.show(__b, "Понятие Д", "новое")');
  assert.equal(g.ev('Spot.q.filter(s => s.txt === "Понятие Д").length'), 1);
  g.play(60 * (g.ev('SPOT_GAP') + 1));
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify([Spot.on, Spot.o === __b, Spot.sub])')), [true, true, 'новое']);
});

test('урок 321: повод прошёл, пока кадр ждал, — кадр из очереди уходит; о событии просят раз, и он дожидается', () => {
  const g = started();
  const ask = (t, n) => { for (let i = 0; i < n; i++) { g.ev(`Spot.show(atP(), "${t}", "")`); g.play(1); } };
  g.ev('Spot.gap = 0; Spot.show(atP(), "Событие", "")');
  ask('Пока рядом', 30);
  assert.equal(g.ev('Spot.q.some(s => s.txt === "Пока рядом")'), true, 'повод есть — ждёт');
  g.play(60);
  assert.equal(g.ev('Spot.q.some(s => s.txt === "Пока рядом")'), false, 'уровень перестал просить — повода нет');
  assert.equal(g.ev('Spot.had("Пока рядом")'), false, 'не показан: вернётся с поводом');
  g.play(60 * g.ev('SPOT_GAP'));
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Событие');
});

test('урок 321: опоздавшее не встаёт — «Три гелия» после первого углерода, «Обрывок» без своего куска на столе', () => {
  const s = level(3);
  s.ev('G.stage.phase = "core"; Spot.gap = 0; G.stage.spotOk = () => true; Spot.show(atP(), "Три гелия", "", 0, () => !G.stage.seen.has("6,6"))');
  assert.match(s.ev('G.stage.collide.toString()'), /Три гелия[\s\S]*\(\) => !this\.seen\.has\('6,6'\)/);
  s.ev('G.stage.seen.add("6,6"); Spot.gap = 99; Spot.pump()');
  assert.equal(s.ev('Spot.on || Spot.q.some(q => q.txt === "Три гелия")'), false);
  const m = level(5);
  m.ev(`Known.add('spot:Свободная связь'); Spot.gap = 0; G.stage.bench = [{ p: tbMk(['C', 'H'], [[0, 1, 1]]), star: false }]; G.stage.made(G.stage.bench[0].p, false, 300, 300)`);
  assert.equal(m.ev('Spot.q.some(q => q.txt === "Обрывок")'), true);
  m.ev('G.stage.bench = []; Spot.pump()');
  assert.equal(m.ev('Spot.q.some(q => q.txt === "Обрывок")'), false, 'куска нет — и кадра нет');
});

// бот уровня играет первые две с половиной минуты (SECS — меньше): каждая пауза — не раньше SPOT_GAP после прошлой. Без перерыва встают только кадры now и первая
// лента уровня (в «Частицах» это лента «Свет»: она следом за кадром о круге)
const MODS = ['particles', 'quarks', 'nuclei', 'stars', 'atoms', 'molecules', 'organics', 'rna'], SECS = { stars: 80, atoms: 60 }; // эти два бота считают бросок дольше всех
MODS.forEach((k, i) => test(`урок 321: «${k}» — между паузами не меньше SPOT_GAP игры`, { timeout: 120000 }, async () => {
  const g = loadGame({ seed: 2 });
  g.ev(FRAME); g.ev((await import(`./bots/${k === 'molecules' ? 'table' : k}.mjs`)).BOT);
  g.ev(`globalThis.__P = []; { const f0 = __frame; let was = '', pl = 99 * 60, tapes = 0;
    globalThis.__frame = () => { f0(); const id = Spot.on ? 'S:' + Spot.txt : Cine.stop ? 'C:' + Cine.k + document.getElementById('cinein').innerHTML.length : '';
      if (id && id !== was && G.stage.key === '${k}') { const tape = !Spot.on; if (tape) tapes++;
        __P.push({ t: id, gap: +(pl / 60).toFixed(1), free: tape ? tapes === 1 : !!Spot.cur.now }); pl = 0; }
      if (!id && !Lore.run) pl++; was = id; }; }`);
  g.ev("document.getElementById('go').onclick()"); if (i) g.ev(`jumpTo(${i}); G.trans = 99; Cine.clear(); Spot.clear()`);
  g.ev(`__bot_${k}(${SECS[k] || 150})`);
  const P = JSON.parse(g.ev('JSON.stringify(__P)')), gap = g.ev('SPOT_GAP');
  assert.ok(P.length >= 2, `бот дошёл до пауз: ${P.length}`);
  assert.deepEqual(P.filter(p => !p.free && p.gap < gap - .1), [], 'паузы вплотную');
}));
