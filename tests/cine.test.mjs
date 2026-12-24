// Кадр-пауза важного знания: время стоит только в поворотных моментах — первый свет, поле Хиггса, первый закон.
// Прочие открытия — сцена без остановки; начало уровня и закон глюонов — лента без паузы (free). Клик — дальше, но не сразу.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';
import { readFileSync } from 'node:fs';

const lit = (storage) => {
  const g = loadGame({ storage });
  g.ev(PREP.start); g.ev(PREP.pump());
  g.ev('Cine.clear(); Cine.tick(99); G.stage.chap = 4'); // глава «Закон»: лавка открыта
  return g;
};
const html = g => g.ev(`document.getElementById('cinein').innerHTML`);
const card = g => g.ev(`document.getElementById('card').innerHTML`);

test('кадр-пауза: поле Хиггса впервые в жизни — пауза с лентой, потом замедление; клик раньше 0,6 с не смахивает', () => {
  const g = lit({});
  g.ev(`Codex.see('H')`);
  assert.equal(g.ev('Cine.on'), false, 'снял — сначала мир живёт BEAT_T с (урок 96)');
  g.step(Math.ceil(60 * g.ev('BEAT_T')) + 1);
  assert.equal(g.ev('Cine.on'), true);
  assert.equal(g.ev('Cine.stop'), true);
  assert.match(html(g), /Новое знание/);
  assert.match(html(g), /Хиггс/);
  g.ev('Cine.skip()');
  assert.equal(g.ev('Cine.on'), true, 'тот же клик, что родил частицу, паузу не закрывает');
  g.ev('Cine.tick(.7); Cine.skip()');
  assert.equal(g.ev('Cine.on'), false);
  assert.ok(g.ev('G.slowT') > 0, 'после паузы время ещё миг идёт медленно');
});

test('открытие впервые (не поворотное) — сцена «Новое знание» без остановки, с замедлением; знакомое — тоже без паузы', () => {
  const g = lit({ protoCodex: JSON.stringify(['ph', 'e']) });
  g.ev(`Codex.see('e', G.stage.rxOf('e'))`);
  assert.equal(g.ev('Cine.on'), false, 'знакомое — маленькая сцена, без остановки');
  g.ev(`G.slowT = 0; Codex.see('u'); Codex.see('g')`);
  assert.equal(g.ev('Cine.on'), false, 'новые кварк и глюон — игра не встаёт');
  assert.match(card(g), /Новое знание/);
  assert.match(card(g), /глюон/);
  assert.ok(g.ev('G.slowT') > 0, 'время на миг замедлено — успеть прочесть');
});

test('первый закон — карточка слева без паузы (урок 230), следующие — без неё', () => {
  const g = lit({ protoCodex: JSON.stringify(['ph']) });
  g.ev(`Codex.see('ph'); G.stage.kn += 500; Cine.clear(); Cine.tick(99)`);
  g.ev(`G.stage.buy(G.stage.shopItems().findIndex(it => it.r && it.r.k === 'ph'))`);
  assert.equal(g.ev('Cine.on'), false, 'сначала мир живёт BEAT_T с (урок 96)');
  g.step(Math.ceil(60 * g.ev('BEAT_T')) + 1);
  // урок 230 (автор 05.12: «закон сформирован Свет можно убрать в закрывающуюся подсказку слева»): не пауза — карточка до ✕
  assert.equal(g.ev('Cine.on'), false, 'без ленты-паузы');
  assert.equal(g.ev('LawPop.on'), true); assert.match(g.ev(`document.getElementById('law').innerHTML`), /Закон сформирован/);
  g.ev(`G.stage.buy(G.stage.shopItems().findIndex(it => it.r))`);
  assert.equal(g.ev('Cine.on'), false);
});

test('кадр-пауза: начало нового уровня — один раз, с путём Вселенной и строкой «зачем»', () => {
  const g = loadGame();
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev('Cine.clear(); Cine.tick(99); advance(); G.trans = 99');
  assert.equal(g.ev('G.stage.key'), 'quarks');
  g.step(150, true);
  assert.equal(g.ev('Cine.on'), true);
  assert.match(html(g), /Адроны/);
  assert.equal(g.ev('Cine.stop'), false, 'лента без паузы: игра идёт');
  assert.equal(g.ev('Cine.tick(.1)'), false);
  assert.match(html(g), /class="on">Адроны/, 'на пути подсвечен текущий уровень');
  assert.match(html(g), /поодиночке кварки не выживут/);
  g.ev('Cine.tick(99)');
  g.step(30, true);
  assert.ok(!g.ev('Cine.on') || !/class="on">Адроны/.test(html(g)), 'заголовок уровня не повторяется');
  if (g.ev('Cine.on')) assert.match(html(g), /Глава 1 из 5/, 'за ним — лента первой главы «Адронов» (нумерация — своя у уровня)');
});

test('закон глюонов: карточка сбоку, уходит сама, с тем, что теперь сталкивать: g + γ и g + g', () => {
  const g = lit({ protoCodex: JSON.stringify(['ph', 'g']) });
  g.ev(`Codex.see('ph'); G.stage.kn += 500; G.stage.buy(G.stage.shopItems().findIndex(it => it.r && it.r.k === 'ph')); Cine.clear(); Cine.tick(99)`);
  g.ev(`Codex.see('g'); Cine.clear(); Cine.tick(99); document.getElementById('card').style.opacity = 0`);
  g.ev(`G.stage.buy(G.stage.shopItems().findIndex(it => it.r && it.r.k === 'g'))`);
  assert.equal(g.ev('LawPop.on'), true, 'закон глюонов — карточка сбоку');
  assert.equal(g.ev('Cine.stop'), false, '…игра идёт');
  const h = g.ev(`document.getElementById('law').innerHTML`);
  assert.match(h, /Закон сформирован/);
  assert.doesNotMatch(h, /Их можно сталкивать/, 'строка не повторяет текст закона (урок 192: «перегружено»)');
  g.step(60 * 5); assert.equal(g.ev('LawPop.on'), true, 'время прочесть есть'); g.step(60 * 25); assert.equal(g.ev('LawPop.on'), false, 'потом уходит сама (урок 325)');
  assert.equal((h.match(/class="rx"/g) || []).length, 3, 'значок закона и две схемы');
  assert.match(h, />γ<\/span><i>\+<\/i><span class="cs boson">g</, 'g + γ');
  assert.match(h, />g<\/span><i>\+<\/i><span class="cs boson">g</, 'g + g');
  assert.doesNotMatch(h, /<svg/, 'жест не дважды: он в строке «как» шага (урок 192: «перегружено»)');
});

test('карточка открытия глюона: закон глюонов можно и позже (урок 242)', () => {
  const g = lit({ protoCodex: JSON.stringify(['ph']) });
  g.ev(`Codex.see('ph'); Cine.clear(); Cine.tick(99); Codex.see('g')`);
  assert.match(card(g), /Держит кварки вместе, как клей/);
  assert.doesNotMatch(card(g), /[Зз]акон/, 'закон глюонов карточка не навязывает');
});

// автор 01.12: «закрытие паузы по КРЕСТИКУ, ЯВНО! И ничем другим. Иначе люди просто могут пропустить»
test('пауза и стоп-кадр закрываются только кнопкой ✕: клик мимо и клавиши не снимают', () => {
  const g = loadGame({ seed: 2 });
  g.ev(PREP.start); g.ev('Cine.clear(); Spot.clear()');
  const down = (x) => g.ev(`dispatchEvent({ type: 'pointerdown', pointerType: 'mouse', button: 0, clientX: ${x[0]}, clientY: ${x[1]}, target: { closest: q => ${x[2] ? `q === '#cine .cx' ? {} : null` : 'null'} }, stopPropagation() {}, preventDefault() {} })`);
  const key = code => g.ev(`dispatchEvent(new KeyboardEvent('keydown', { code: '${code}' }))`);
  g.ev('Cine.show("<div class=\\"cn\\">Пауза</div>", 6)'); g.ev('Cine.tick(1)');
  assert.equal(g.ev('Cine.stop'), true);
  assert.match(g.ev(`document.getElementById('cinein').innerHTML`), /class="cx"/, 'у паузы есть ✕');
  down([400, 300]); key('Space'); key('Enter'); key('Escape');
  assert.equal(g.ev('Cine.stop'), true, 'клик мимо и клавиши паузу не снимают');
  down([0, 0, true]);
  assert.equal(g.ev('Cine.on'), false, '✕ закрыл');
  g.ev(`Spot.gap = 99; Spot.show({ x: P.x, y: P.y }, 'Проба', 'текст'); Spot.tick(1); render()`); // без ожидания SPOT_GAP после паузы (урок 226)
  assert.equal(g.ev('Spot.on'), true);
  down([5, 5]); key('Space');
  assert.equal(g.ev('Spot.on'), true, 'стоп-кадр: клик мимо и клавиша не снимают');
  const xb = g.ev('Spot.xb'); assert.ok(xb, 'кнопка ✕ нарисована');
  down([xb[0], xb[1]]);
  assert.equal(g.ev('Spot.on'), false, '✕ закрыл стоп-кадр');
});

test('экран главы: плашка проявляется, текст сразу (урок 245); экран вслед за экраном — заново, не подменой (урок 241)', () => {
  const g = lit({});
  g.ev(`Cine.clear(); document.getElementById('cine').classList.remove('show')`);
  g.ev(`Cine.show('<div class="ck">Тест</div>', 6)`);
  const cls = () => g.ev(`(document.getElementById('cine').classList.contains('chap') ? 'chap ' : '') + (document.getElementById('cinein').classList.contains('fresh') ? 'fresh' : '')`);
  assert.doesNotMatch(cls(), /chap/, 'обычная пауза — не экран главы');
  assert.doesNotMatch(cls(), /fresh/, 'первый экран проявляется своим путём');
  g.ev(`chapCine(2, 4, '', { n: 'Закон', line: 'строка' }, null, 'Вода'); Cine.t = 1; Cine.done()`);
  assert.match(cls(), /chap/, 'экран главы — класс chap');
  assert.match(cls(), /fresh/, 'вслед за другим экраном — проявление заново');
  assert.match(html(g), /Глава 2 из 4/);
  // урок 245 (автор 05.12: «текст не надо так долго фейдить… саму плашку фейд иним»): плашка — прозрачностью, строки без очереди
  const css = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(css, /#cine\.chap \.band\{transform:translateY\(-50%\);opacity:0;transition:opacity \.45s/);
  assert.doesNotMatch(css, /cinUp|nth-child\(\d\)\{animation-delay/, 'строки не проявляются по очереди');
});
