// Урок 226 (автор 05.12: «в частицах прерывания происходят чуть ли не каждые 3 секунды», «жесты почти полностью дублируются
// в самой игре с прерываниями»): между паузами не меньше SPOT_GAP с идущего мира, сценки школы — без ожидания; игра не
// повторяет кадры школы; правило проверки — на экране «Проверка», без второго кадра.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function started() {
  const g = loadGame({ had0: true, seed: 3 });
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

test('урок 226: школа — «девять» и «перетяни» без паузы, «зачем» — в кадре «Рогатка»', () => {
  const g = started();
  const T = JSON.parse(g.ev('JSON.stringify(schTxt(false))'));
  assert.equal(T.move9, undefined, '«Ещё раз: девять» — надпись у круга, не кадр');
  assert.equal(T.slingFall, undefined, '«Теперь перетяни» — надпись, карточка велит то же');
  assert.match(T.sling[1], /поле спит/, '«Рогатка» говорит, зачем качать');
});

test('урок 226: правило проверок «Белое», «Хиггс», «Каскад» — в строке экрана', () => {
  const g = started();
  const L = JSON.parse(g.ev('JSON.stringify([CHAPTERS[6.5].line, CHAPTERS[7.5].line, CHAPTERS[8.5].line])'));
  assert.match(L[0], /три ячейки/);
  assert.match(L[1], /там, где поля нет/);
  assert.match(L[2], /×2, ×3, ×4/);
});
