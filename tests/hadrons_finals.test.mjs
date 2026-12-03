// «Адроны», финалы глав (урок 100, как в «Частицах»): глава 1 «Цвет» кончается «Серией», глава 2 «Аромат» — «Заказом».
// Плазма горячая, часов уровня нет; кварки приходят волнами, белое финала уходит в счёт, кварки плазмы из него
// возвращаются в конце (материал экзамена не тратится).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function hadrons() {
  const g = loadGame({ had0: true, seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'quarks') g.ev('advance(); G.trans = 99');
  g.ev('Cine.clear(); Cine.tick(99)');
  g.step(60 * 3);
  return g;
}
const nuc = (g, k) => g.ev(`(() => { const S = G.stage, o = S.mk(${JSON.stringify(k === 'p' ? ['u', 'u', 'd'] : ['u', 'd', 'd'])}.map((fl, col) => ({ col, fl, anti: false })), S.C.x, S.C.y + 4); o.age = 9; o.byHand = o.mine = true; S.nucleon(o, 'hand'); })()`);
// тело у центра плазмы: q — [[цвет, аромат]], w — из волны финала
const B = (name, q, dx = 0, dy = 0, w = true) => `globalThis.${name} = G.stage.mk(${JSON.stringify(q.map(([col, fl]) => ({ col, fl, anti: false, w })))}, G.stage.C.x + ${dx}, G.stage.C.y + ${dy}); ${name}.age = 9; ${name}.vx = ${name}.vy = 0`;
const hit = (g, a) => { g.ev(`G.stage.launch(${a}, 8, 0)`); g.step(20); };
// финал пошёл: лента сошла, стоп-кадры сняты (в очереди и «Белое!» первого нуклона)
const go = g => { g.ev('Cine.clear()'); g.step(2); g.ev('for (let i = 0; i < 5; i++) { Spot.end(); Spot.pump(); }'); };
// поле пусто, кроме тел теста (волны финала — свои проверки)
const clear = g => g.ev('G.stage.o = []; G.stage.floats = []');

function toSeries() {
  const g = hadrons();
  nuc(g, 'p'); nuc(g, 'n'); nuc(g, 'p'); g.step(60 * 8);
  assert.equal(g.ev('G.stage.chap'), 10.5);
  return g;
}
function toOrder() {
  const g = toSeries();
  g.ev('G.stage.sr.st = 2'); g.step(2);
  nuc(g, 'p'); nuc(g, 'n'); g.step(60 * 8);
  assert.equal(g.ev('G.stage.chap'), 11.5);
  return g;
}

test('финалы «Адронов»: «Серия» — после трёх белых, стоп-кадр, волны кварков; тексты без длинных тире', () => {
  const g = toSeries();
  assert.equal(g.ev('G.stage.sr.st'), 0, 'ждёт ленту');
  go(g);
  assert.equal(g.ev('G.stage.sr.st'), 1);
  assert.equal(g.ev(`Known.has('spot:Серия')`), true, 'стоп-кадр «Серия»');
  assert.equal(g.ev('G.stage.o.filter(o => o.m.some(q => q.w)).length'), 6, 'волна: по два кварка каждого цвета');
  assert.equal(g.ev('G.stage.o.filter(o => o.kind === "q" && !o.m[0].w).length'), 0, 'прежнее цветное отошло за край (урок 164)');
  assert.ok(g.ev('G.stage.finBack.length') > 30 && g.ev('!!G.stage.waveFx'));
  g.ev('G.stage.draw(1); G.stage.overlay(1)'); // рисуется: отход плазмы и вспышка края
  assert.ok(g.ev('G.stage.o.filter(o => o.kind === "q").every(o => Math.hypot(o.x - G.stage.C.x, o.y - G.stage.C.y) > Q_R0 - .5 && (o.x - G.stage.C.x) * o.vx + (o.y - G.stage.C.y) * o.vy < 0 && o.tr)'), 'влетают с края, с треками');
  assert.match(g.ev('G.stage.steps()[1].t'), /^Серия: \+0 ✦, осталось 4[45] с$/);
  assert.equal(g.ev('G.stage.cool'), 0, 'плазма горячая: часы уровня стоят');
  for (const k of [10.5, 11.5]) assert.doesNotMatch(g.ev(`HCHAP[${k}].line`), /—|справа|внизу/);
  assert.doesNotMatch(g.ev('G.stage.steps()[1].h + G.stage.steps()[3].h'), /—/);
});

test('финалы «Адронов»: «Серия» — белое без промаха дороже, промах сжигает серию, белое уходит в счёт', () => {
  const g = toSeries(); go(g); clear(g);
  const kn0 = g.ev('G.stage.kn');
  // первое белое: пара, третий цвет в пару — ×1
  g.ev(B('__a', [[0, 'u']], -2)); g.ev(B('__b', [[1, 'u']])); hit(g, '__a');
  assert.equal(g.ev('G.stage.sr.k'), 0, 'пара серию не двигает');
  g.ev(B('__c', [[2, 'd']], -2)); hit(g, '__c');
  assert.equal(g.ev('G.stage.sr.k'), 1); assert.equal(g.ev('G.stage.sr.n'), 1);
  assert.equal(g.ev('G.stage.kn') - kn0, 1, 'пара в финале не платит (урок 125), белое серии +1, без обычных +10');
  assert.equal(g.ev('G.stage.o.filter(o => o.kind === "p").length'), 1);
  g.step(60 * 2);
  assert.equal(g.ev('G.stage.o.filter(o => o.kind === "p").length'), 0, 'белое финала ушло в счёт');
  // второе подряд — ×2
  g.ev(B('__d', [[0, 'd'], [1, 'u']])); g.ev(B('__e', [[2, 'u']], -2)); hit(g, '__e');
  assert.equal(g.ev('G.stage.sr.k'), 2); assert.equal(g.ev('G.stage.sr.n'), 3);
  // одинаковый цвет — отскок, серия сгорела
  g.ev(B('__f', [[0, 'u']])); g.ev(B('__g', [[0, 'd']], -2)); hit(g, '__g');
  assert.equal(g.ev('G.stage.sr.k'), 0); assert.equal(g.ev('G.stage.sr.best'), 2);
  // пауза дольше SR_GAP — тоже промах (серия снова с нуля). Бросок в пустоту серию не сжигает: кварк ведут на струне,
  // бросают рогаткой только нуклон (урок 137: тест звал launch у кварка, чего в игре нет)
  clear(g); g.ev('G.stage.sr.k = 2; G.stage.sr.gap = 0'); assert.equal(g.ev('G.stage.sr.miss'), 1);
  g.ev('G.stage.sr.t = 1'); g.step(Math.ceil(60 * (g.ev('SR_GAP') + .5)));
  assert.equal(g.ev('G.stage.sr.miss'), 2); assert.equal(g.ev('G.stage.sr.k'), 0);
});

test('финалы «Адронов»: «Серия» — время вышло без белого: ждёт первое; конец — рекорд, диск не заливает разом, дальше «Аромат»', () => {
  const g = toSeries(); go(g);
  g.ev('G.stage.sr.t = SR_T + 1'); g.step(10);
  assert.equal(g.ev('G.stage.sr.st'), 1, 'без единого белого финал ждёт');
  assert.equal(g.ev('G.stage.steps()[1].t'), 'Серия: сложить хотя бы одно белое');
  clear(g);
  const all0 = g.ev('G.stage.finBack.length');
  // белое из одного кварка плазмы (не из волны) и двух из волны: кварк плазмы — в запас
  g.ev(B('__w', [[1, 'd']], 3, 3)); // остаток волны — останется вместо отошедшего
  g.ev(B('__a', [[0, 'u']], -2, 0, false)); g.ev(B('__b', [[1, 'u'], [2, 'd']])); hit(g, '__a');
  g.step(60 * 2);
  assert.equal(g.ev('G.stage.sr.st'), 2);
  assert.equal(g.ev(`LB.best('series').s`), 1, 'рекорд в браузере');
  assert.equal(g.ev('G.stage.o.filter(o => o.m.some(q => q.w)).length'), 0, 'волны ушли');
  assert.equal(g.ev('__w.dead || !!__w.m[0].w'), false, 'остаток волны остался в плазме');
  const col = JSON.parse(g.ev('JSON.stringify(G.stage.colN())'));
  assert.ok(col.every(k => k >= 3 && k <= 5), `в диске немного: ${col}`);
  assert.equal(g.ev('G.stage.finBack.length') + col[0] + col[1] + col[2], all0 + 1, 'материал тот же: ни больше, ни меньше');
  assert.equal(g.ev('G.stage.steps()[1].d'), true);
  g.ev('Cine.clear()'); g.step(2);
  assert.equal(g.ev('G.stage.chap'), 11, 'дальше «Аромат»');
});

test('финалы «Адронов»: «Заказ» — после «Аромата»; заказанный +2 и новый заказ, другой +1, Δ сжигает заказ; конец — рекорд, дальше «Антицвет»', () => {
  const g = toOrder();
  assert.equal(g.ev('G.stage.or.st'), 0);
  go(g);
  assert.equal(g.ev('G.stage.or.st'), 1);
  assert.equal(g.ev(`Known.has('spot:Заказ')`), true);
  assert.equal(g.ev('G.stage.o.filter(o => o.m.some(q => q.w)).length'), 6, 'волна: u и d каждого цвета');
  assert.ok(g.ev('["u","d"].every(fl => [0,1,2].every(c => G.stage.o.some(o => o.m[0].w && o.m[0].col === c && o.m[0].fl === fl)))'));
  clear(g);
  const kn0 = g.ev('G.stage.kn');
  g.ev('G.stage.or.want = "p"');
  g.ev(B('__a', [[0, 'u'], [1, 'u']])); g.ev(B('__b', [[2, 'd']], -2)); hit(g, '__b');
  assert.equal(g.ev('G.stage.or.ok'), 1); assert.equal(g.ev('G.stage.or.n'), 2);
  g.ev('G.stage.or.want = "p"');
  g.ev(B('__c', [[0, 'u'], [1, 'd']])); g.ev(B('__d', [[2, 'd']], -2)); hit(g, '__d');
  assert.equal(g.ev('G.stage.or.ok'), 1, 'нейтрон — не заказ'); assert.equal(g.ev('G.stage.or.n'), 3);
  assert.equal(g.ev('G.stage.or.want'), 'p', 'заказ ждёт');
  assert.equal(g.ev('G.stage.kn') - kn0, 3, 'без обычных +10 за нуклон');
  g.ev(B('__e', [[0, 'u'], [1, 'u']], 0, 3)); g.ev(B('__f', [[2, 'u']], -2, 3)); hit(g, '__f'); // в стороне от белых прошлых бросков
  assert.equal(g.ev('G.stage.or.n'), 3, 'Δ — ничего');
  assert.match(g.ev('G.stage.floats.map(f => f.txt).join("|")'), /заказ p⁺ сгорел/);
  assert.match(g.ev('G.stage.finLabel()'), /^заказ: (p⁺ = ● ● ◆|n⁰ = ● ◆ ◆) · \+3 ✦ · осталось \d+ с$/);
  g.ev('G.stage.or.t = OR_T'); g.step(2);
  assert.equal(g.ev('G.stage.or.st'), 2);
  assert.equal(g.ev(`LB.best('order').s`), 3);
  assert.equal(g.ev('G.stage.steps()[3].d'), true);
  g.ev('Cine.clear()'); g.step(2);
  assert.equal(g.ev('G.stage.chap'), 12, 'дальше «Антицвет»');
});

test('финалы «Адронов»: пропуск глав (чит, тесты механики) — финалы сыграны; шапка — «Глава 1 из 6» и в финале', () => {
  const g = toSeries();
  const kick = () => g.ev(`(() => { let k = ''; const f = hudTask; hudTask = (a, tk, kicker) => { k = kicker; }; G.stage.overlay(1); hudTask = f; return k; })()`);
  assert.equal(kick(), 'УРОВЕНЬ 2 · ГЛАВА 1 ИЗ 6');
  g.ev('G.stage.skipChapters()');
  assert.equal(g.ev('G.stage.sr.st + G.stage.or.st'), 4);
  assert.equal(g.ev('G.stage.steps().slice(0, 4).filter(s => s.ch % 1).every(s => s.d)'), true);
});

test('финалы «Адронов»: отошедшая плазма — по нужде в «Аромате», волнами с «Холода»; пропуск глав возвращает всё; не тупик', () => {
  const g = toSeries(); go(g); g.ev('G.stage.sr.n = 1; G.stage.endSr()');
  g.ev('G.stage.chap = CH_FLAV; G.stage.flowCd = 0'); clear(g);
  g.step(3); assert.deepEqual(JSON.parse(g.ev('JSON.stringify(G.stage.colN())')), [4, 4, 4], 'пусто — пришло по четыре');
  const n0 = g.ev('G.stage.finBack.length'); g.step(60 * 5); assert.equal(g.ev('G.stage.finBack.length'), n0, 'хватает — не приходит');
  g.ev('G.stage.chap = CH_COLD; G.stage.flowCd = 0'); g.step(2);
  assert.equal(g.ev('G.stage.finBack.length'), n0 - 6, 'с «Холода» — волнами по шесть');
  g.ev('G.stage.o.filter(o => o.kind === "q").forEach(o => { o.dead = true; })'); assert.doesNotMatch(g.ev('G.stage.stuckWhy()'), /кварков/, 'отошедшее ещё придёт: не тупик');
  g.ev('G.stage.skipChapters()'); assert.equal(g.ev('G.stage.finBack.length'), 0);
});
