// Стоп-кадры в ядре (REVIEW_NEON_6 §4 п. 4, тема А; урок 127): мировая цель за экраном — кадр ждёт, следующие идут;
// цель поглощена — кадр переходит на поглотившего (into); погибла без into — снимается; «Звёзды» — кадр живёт, пока фаза
// та же, reborn() снимает кадры о ядрах прежней звезды; «?» возвращает кадры, что раньше держали свои флаги уровня.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadGame, PREP } from './harness.mjs';

const fresh = () => { const g = loadGame({ seed: 5 }); g.ev(PREP.start); g.ev('Cine.clear(); Spot.clear(); mouse.down = false'); return g; };
const queued = (g, t) => g.ev(`Spot.q.some(s => s.txt === ${JSON.stringify(t)})`);

test('цель за экраном: кадр ждёт в очереди, следующий в кадре показан; цель на экране — показан', () => {
  const g = fresh();
  g.ev(`globalThis.__o = { x: cam.x + 5000, y: cam.y }; Spot.show(__o, 'Далеко', 'за экраном')`);
  assert.equal(g.ev('Spot.on'), false, 'пятно за краем не светит');
  assert.ok(queued(g, 'Далеко'), 'кадр ждёт');
  g.ev(`Spot.show({ x: cam.x, y: cam.y }, 'Близко', 'в кадре')`);
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Близко', 'следующий в кадре не ждёт первого');
  g.ev('Spot.t = 1; Spot.skip()');
  g.ev('Spot.tick(0)');
  assert.equal(g.ev('Spot.on'), false, 'цель всё ещё за краем');
  g.ev('__o.x = cam.x; __o.y = cam.y; Spot.tick(0)');
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Далеко', 'цель пришла в кадр — показан');
  // экранные цели (часы, строка остатка) и элементы страницы — всегда «на экране»
  g.ev('Spot.t = 1; Spot.skip()');
  g.ev(`Spot.show(REST_AT, 'Остаток', 'строка')`);
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Остаток');
});

test('цель поглощена: кадр на поглотившем (into); погибла без into — снят', () => {
  const g = fresh();
  g.ev(`mouse.down = true; globalThis.__a = { x: cam.x, y: cam.y }; globalThis.__b = { x: cam.x + 1, y: cam.y };
    Spot.show(__a, 'Слилось', 'на продукте'); Spot.show(__b, 'Пропало', 'без продукта')`);
  assert.equal(g.ev('Spot.on'), false, 'посреди зажатия кадр ждёт');
  g.ev(`globalThis.__c = { x: cam.x - 1, y: cam.y }; __a.dead = true; __a.into = __c; __b.dead = true; mouse.down = false; Spot.tick(0)`);
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Слилось');
  assert.equal(g.ev('Spot.o === __c'), true, 'пятно на том, во что цель перешла');
  assert.equal(queued(g, 'Пропало'), false, 'погибшая без продукта — снят');
});

test('«Звёзды»: кадр о газе не показывается в недрах; reborn() снимает кадры о ядрах прежней звезды', () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'stars') g.ev('advance(); G.trans = 99');
  g.step(240);
  g.ev('Cine.clear(); Spot.clear(); mouse.down = true');
  const ph = g.ev('G.stage.phase');
  g.ev(`G.stage.spot({ x: cam.x, y: cam.y }, 'Проба фазы', 'о газе')`);
  g.ev(`G.stage.phase = ${JSON.stringify(ph === 'gas' ? 'core' : 'gas')}; mouse.down = false; Spot.tick(0)`);
  assert.equal(g.ev('Spot.on'), false, 'фаза сменилась — кадр не нужен');
  assert.equal(queued(g, 'Проба фазы'), false);
  // ядро прежней звезды: reborn() метит dead — кадр о нём снимается
  g.ev(`G.stage.phase = ${JSON.stringify(ph)}; mouse.down = true; globalThis.__n = { x: cam.x, y: cam.y, Z: 2, N: 2, vx: 0, vy: 0 }; G.stage.o.push(__n);
    Spot.show(__n, 'Ядро недр', 'о ядре')`);
  assert.equal(g.ev('__n.dead === true'), false);
  g.ev('G.stage.reborn(); mouse.down = false; Spot.tick(0)');
  assert.equal(g.ev('__n.dead === true'), true, 'reborn() метит ядра');
  assert.equal(g.ev('Spot.on && Spot.txt === "Ядро недр"'), false);
  assert.equal(queued(g, 'Ядро недр'), false);
});

test('«?» возвращает кадры без своих флагов уровня: Spot.had знает и показанные, и усвоенные', () => {
  const g = fresh();
  g.ev(`Spot.show({ x: cam.x, y: cam.y }, 'Свойства матрицы', 'проба')`);
  assert.equal(g.ev(`Spot.had('Свойства матрицы')`), true);
  g.ev('Spot.t = 1; Spot.skip(); helpAgain()');
  assert.equal(g.ev(`Spot.had('Свойства матрицы')`), false, '«?» забыл кадр — уровень покажет его снова');
  // флаги, которых больше нет: «Ядра» (learn.bar / shat / gam, cosSpot, coolSpot), «Мир РНК» (poorShown, crookShown,
  // propsShown), «Органика» (crookShown), «Молекулы» (psSpot, cloudSpot)
  const src = ['s1_evo', 's5_rna', 's4_organics', 's3_molecules'].map(f => readFileSync(new URL(`../js/${f}.js`, import.meta.url), 'utf8')).join('\n');
  for (const f of ['learn.bar', 'learn.shat', 'learn.gam', 'cosSpot', 'coolSpot', 'poorShown', 'crookShown', 'propsShown', 'psSpot', 'cloudSpot']) assert.ok(!src.includes(f), f);
});

test('тексты: клавиш в кадрах нет', () => {
  const pa = readFileSync(new URL('../js/s_particles.js', import.meta.url), 'utf8');
  assert.ok(!/клавиша C\)/.test(pa), 'кадр «Кодекс» без клавиши: под стоп-кадром клавиши не работают');
});

test('недостающие кадры: рывок, срыв сетью, улучшения, «не из каталога»', () => {
  const src = f => readFileSync(new URL(`../js/${f}.js`, import.meta.url), 'utf8');
  assert.match(src('s0_quarks'), /'Струна натянута'/);
  assert.match(src('s2_atoms'), /this\.spot\(io, 'Сеть срывает'/);
  assert.match(src('core'), /'Магазин'/); // улучшения «Атомов» — «одно из трёх» общим Shop3 (REVIEW_LEVELS_4_8 А4, С3)
  assert.match(src('s3_molecules'), /'Не из каталога'/);
});

test('«Атомы»: кадр «Магазин» на кнопке «одно из трёх», пока выбор главы открыт', () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'atoms') g.ev('advance(); G.trans = 99');
  g.step(240);
  g.ev('Cine.clear(); Spot.clear(); Known.forget("spot:Магазин"); mouse.down = true; const S = G.stage; S.st.throws = 1; S.rs.rec = 1; S.chap = 2; S.kn += 500');
  g.ev('G.stage.renderShop(document.getElementById("shop"))'); g.step(70); g.ev('G.stage.renderShop(document.getElementById("shop"))');
  const it = JSON.parse(g.ev(`JSON.stringify(Spot.q.find(s => s.txt === 'Магазин') || null)`) || 'null');
  assert.ok(it, 'кадр встал в очередь');
  assert.equal(it.o.sel, '#shop button[data-up="1"]', 'цель — кнопка «одно из трёх»');
  assert.ok(it.o.calm, 'ждёт спокойного момента');
  g.ev('G.stage.buy(G.stage.shopItems().findIndex(it => it.up)); mouse.down = false; Spot.tick(0)');
  assert.equal(queued(g, 'Магазин'), false, 'выбрал — кадр не нужен');
});
