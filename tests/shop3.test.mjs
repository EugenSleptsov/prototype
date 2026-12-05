// Магазин «одно из трёх» общим компонентом core.js Shop3 (REVIEW_LEVELS_4_8 С3; автор 04.12: «Звезды, атомы, молекулы, органика
// и мир рнк заметно проседают по наполнению и разнообразию механик по сравнению с Частицы, Адроны, Ядра»): выбор раз в главу, взял
// одно — остальные гаснут и уходят, стоп-кадр «Магазин» при первом показе; «Звёзды» (З5) и «Молекулы» (М3) на нём. «Атомы» (А4) —
// в atoms.test.mjs, «Органика» и «Мир РНК» — в organics_chapters и rna_chapters.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toStage(key, seed = 3) {
  const g = loadGame({ mol0: true, seed, last: key });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== key) g.ev('advance(); G.trans = 99');
  g.ev('Cine.clear(); Spot.clear()');
  return g;
}
const ups = g => g.ev('G.stage.shopItems().filter(it => it.up).map(it => it.k).join()');

test('Shop3: три из списка главы, взял одно — остальные гаснут FADE с и уходят; в следующей главе без взятого; стоп-кадр «Магазин»', () => {
  const g = toStage('molecules');
  g.ev(`globalThis.__S = { chap: 2, picks: new Set(), ups: new Set(), doneAt: null, spent: 0, kn: 100, exCh: 0, exT: 0, exRun: null, fl: [], sp: [],
    float(x, y, t) { this.fl.push(t); }, spot(o, t) { this.sp.push(t); }, bal() { return Math.floor(this.kn - this.spent); }, shopItems() { return Shop3.items(this, __sp); } };
    globalThis.__sp = { ch: { 2: [15, ['a', 'b', 'c']], 3: [25, ['d', 'a', 'b', 'c']] }, at: () => ({ x: 0, y: 0 }), dy: 1,
      up: { a: { ic: 'A', name: 'Альфа', about: 'аа' }, b: { ic: 'B', name: 'Бета', about: 'бб', spot: 'бета взята' }, c: { ic: 'C', name: 'Гамма', about: 'вв' }, d: { ic: 'D', name: 'Дельта', about: 'гг' } } };
    Known.forget('spot:Магазин');`);
  const items = () => g.ev('Shop3.items(__S, __sp).map(it => it.k + it.c).join()');
  assert.equal(items(), 'a15,b15,c15');
  g.ev('__S.chap = 1'); assert.equal(items(), '', 'в главе без списка — нет');
  g.ev('__S.chap = 2.5'); assert.equal(items(), 'a15,b15,c15', 'и на проверке главы');
  // кнопки: метка «одно из трёх», номер и клавиша; проступают через UP_IN с, потом стоп-кадр «Магазин» с calm
  g.ev('globalThis.__el = document.getElementById("shop"); __el._h = ""; Shop3.render(__S, __el, __sp)');
  const html = g.ev('__el.innerHTML');
  assert.equal((html.match(/<u>одно из трёх<\/u>/g) || []).length, 3);
  assert.match(html, /data-i="0" data-k="a" data-up="1"/);
  assert.equal(g.ev('Spot.q.some(s => s.txt === "Магазин")'), false, 'кнопки ещё не проступили');
  g.ev('G.T += Shop3.UP_IN + .05; Shop3.render(__S, __el, __sp)');
  const q = JSON.parse(g.ev('JSON.stringify((s => s && { txt: s.txt, sub: s.sub, o: { calm: !!s.o.calm, sel: s.o.sel } })(Spot.q.find(s => s.txt === "Магазин") || Spot.cur))'));
  assert.ok(q && q.txt === 'Магазин', 'стоп-кадр «Магазин» при первом показе');
  assert.ok(q.o.calm, 'ждёт спокойного момента');
  assert.equal(q.o.sel, '#shop button[data-up="1"]', 'на кнопке выбора');
  assert.match(q.sub, /одно из трёх, раз в главу/);
  // взял одно
  g.ev('Shop3.pick(__S, __sp, Shop3.items(__S, __sp)[1])');
  assert.equal(g.ev('__S.spent'), 15);
  assert.equal(g.ev('[...__S.ups].join()'), 'b');
  assert.equal(g.ev('__S.sp[0]'), 'Бета', 'стоп-кадр взятого — его имя');
  assert.equal(items(), '', 'раз в главу: остальные ушли');
  g.ev('Shop3.render(__S, __el, __sp)');
  const fade = g.ev('__el.innerHTML');
  assert.equal((fade.match(/data-up="0"/g) || []).length, 2, 'два других гаснут');
  assert.doesNotMatch(fade, /data-i=/, 'гаснущие без номера: клик и клавиша их не берут');
  g.ev('G.T += Shop3.FADE + .05; Shop3.render(__S, __el, __sp)');
  assert.equal(g.ev('__el.style.display'), 'none', 'погасли — лавка пуста');
  g.ev('__S.chap = 3'); assert.equal(items(), 'd25,a25,c25', 'в главе 3 — без взятого');
  g.ev('__sp.on = () => false'); assert.equal(items(), '', 'условие уровня (on) закрывает выбор');
  g.ev('__sp.on = null; __S.doneAt = 1'); assert.equal(items(), '', 'уровень кончился — выбора нет');
});

test('«Звёзды» (З5): в недрах глав 2 и 3 — «Долгий бериллий», «Широкое окно», «Конвекция»; в главе 3 первой «Тихая звезда»', () => {
  const g = toStage('stars');
  g.ev('const S = G.stage; S.kn += 200; S.chap = 1');
  assert.equal(ups(g), '', 'в облаке и в главе 1 — нет');
  g.ev('G.stage.chap = 2'); assert.equal(ups(g), '', 'в облаке лавки нет');
  g.ev('G.stage.phase = "core"'); assert.equal(ups(g), 'be,wide,conv');
  assert.equal(g.ev('G.stage.shopItems().find(it => it.up).c'), g.ev('ST_SHOP[2][0]'));
  g.ev('G.stage.buy(G.stage.shopItems().findIndex(it => it.k === "be"))');
  assert.equal(g.ev('G.stage.beLife()'), g.ev('BE_LIFE * ST_BE_K'), '⁸Be живёт дольше');
  assert.equal(ups(g), '');
  g.ev('G.stage.chap = 3'); assert.equal(ups(g), 'quiet,wide,conv');
  const v0 = g.ev('G.stage.vMax({ Z: 2, N: 2 }, { Z: 2, N: 2 }) - G.stage.vBar({ Z: 2, N: 2 }, { Z: 2, N: 2 })'), t0 = g.ev('G.stage.thInt()');
  g.ev('G.stage.ups.add("wide"); G.stage.ups.add("quiet")'); // правила спрашивают ups — проверим оба
  assert.ok(Math.abs(g.ev('G.stage.vMax({ Z: 2, N: 2 }, { Z: 2, N: 2 }) - G.stage.vBar({ Z: 2, N: 2 }, { Z: 2, N: 2 })') - v0 * g.ev('ST_WIDE')) < 1e-9, 'окно слияния шире');
  assert.ok(Math.abs(g.ev('G.stage.thInt()') - t0 * g.ev('ST_QUIET')) < 1e-9, 'беда реже');
  assert.match(g.ev('JSON.stringify(ST_UP)'), /правило игры/, 'стоп-кадры называют правило игры');
});

test('«Молекулы» (М3): в главах 2 и 3 — «Пылинка-катализатор», «Тяжёлая рука», «Сито»; в главе 3 первым «Тихое облако»', () => {
  const g = toStage('molecules');
  g.ev('const S = G.stage; S.kn += 200; S.chap = 1');
  assert.equal(ups(g), '');
  g.ev('G.stage.chap = 2'); assert.equal(ups(g), 'dust,hand,sieve');
  assert.ok(g.ev('G.stage.shopItems().filter(it => !it.up).length') <= 3, 'пока выбор открыт, «Синтезов» до трёх');
  g.ev('G.stage.buy(G.stage.shopItems().findIndex(it => it.k === "dust"))');
  const d = JSON.parse(g.ev('JSON.stringify(G.stage.dust)'));
  assert.ok(d, 'пылинка в кадре');
  assert.equal(g.ev(`G.stage.eaK(${d.x}, ${d.y})`), g.ev('M_DUST_K'), 'у пылинки барьер ниже');
  assert.equal(g.ev(`G.stage.eaK(${d.x} + M_DUST_R + 1, ${d.y})`), 1, 'дальше — как было');
  g.ev('G.stage.dust.x = cam.x + 500; G.stage.dustTick(1)');
  assert.ok(g.ev('G.stage.dust.x') < g.ev('cam.x + 500'), 'ушла за край — плывёт к кадру');
  g.ev('G.stage.chap = 3'); assert.equal(ups(g), 'quiet,hand,sieve');
  assert.equal(g.ev('bondN(27 + 8, 27, 3, G.stage.nK())'), 1, 'без «Тяжёлой руки» удар +8 — одинарная');
  g.ev('G.stage.buy(G.stage.shopItems().findIndex(it => it.k === "hand"))');
  assert.equal(g.ev('G.stage.nK()'), g.ev('M_HAND'));
  assert.equal(g.ev('bondN(27 + 8, 27, 3, G.stage.nK())'), 2, 'с ней — уже двойная');
  assert.equal(g.ev('G.stage.spent'), g.ev('M_SHOP[2][0] + M_SHOP[3][0]'));
});
