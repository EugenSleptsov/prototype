// Уровень 3 «Эволюция ядра» (автор 03.12, уроки 156–160): своя частица, рывок, поле, сгустки, схема встреч, шаг назад.
// Здесь же бот «к ближайшему нужному»: путь до ⁴He проходится мышью.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function evo(seed = 3, opt = {}) {
  const g = loadGame({ seed, ...opt });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'nuclei') g.ev('advance(); G.trans = 99');
  g.ev('Cine.clear(); Spot.clear(); G.stage.banner = 99'); g.step(3);
  g.ev('globalThis.S = G.stage; globalThis.quiet = () => { S.o = S.o.filter(o => o === S.me); S.g = []; S.es = []; S.cl = []; S.wells = []; S.light = () => {}; S.repeat = () => {}; globalThis.randn = () => 0; }; globalThis.put = (Z, N, dx, dy = 0) => { const o = S.mk(Z, N, P.x + dx, P.y + dy); o.age = 2; return o; }');
  return g;
}
const be = (g, k) => { g.ev(`S.chap = 3; S.tickChapter = () => {}; S.Tv = 1; S.pick('1,0'); ${k ? `S.become(${k});` : ''} S.inv = 0; S.E = 100; P.vx = P.vy = 0; quiet(); Cine.clear(); Spot.clear(); mouse.idle = true; mouse.down = false`); };
// встреча со скоростью v: тело q перед тобой
const hit = (g, Z, N, v) => g.ev(`(() => { const q = put(${Z}, ${N}, 2); S.meet(q, ${v}); return S.kMe(); })()`);

test('уровень 3 — «Эволюция ядра»: без флагов, в таблицы рекордов идёт; прежнего цикла нет', () => {
  const g = loadGame({ seed: 1 });
  assert.ok(g.ev('STAGES[2] === Evo && typeof EVO === "undefined" && typeof Nuclei.update === "undefined"'));
  const e = evo(); assert.ok(e.ev('S === Evo && !S.cheated')); e.ev('S.cheat()'); assert.ok(e.ev('S.cheated'));
});

// выбор, кем быть (автор 05.12: «случайное движение может сделать выбор протона и нейтрона, и игрок даже не поймет что сделал.
// причем от выбора можно убежать и тоже непонятно что делать»): только клик по телу, понятно что выбрал, уйти некуда
const MID = 'globalThis.mid = () => { const [a, b] = S.choice; return [(a.x + b.x) / 2, (a.y + b.y) / 2]; }; globalThis.at = (x, y) => { const [sx, sy] = W2S(x, y); mouse.has = true; mouse.idle = false; mouse.x = sx; mouse.y = sy; }';
test('выбор: мышь водит над телами без клика — выбора нет и ты не сдвинулся; клик по телу — выбор, стоп-кадр и надпись, кем стал', () => {
  for (const [k, name] of [['1,0', 'Ты протон'], ['0,1', 'Ты нейтрон']]) {
    const g = evo(); g.ev(MID); g.ev(`globalThis.C = S.choice.find(c => c.k === '${k}'); globalThis.O = S.choice.find(c => c !== C); globalThis.M0 = mid()`);
    for (let i = 0; i < 300; i++) { g.ev(`{ const p = [C, O, { x: M0[0] + 5, y: M0[1] - 3 }][${i} % 3 === 0 ? 0 : ${i} % 3 === 1 ? 1 : 2]; at(p.x, p.y); mouse.clicked = false; mouse.down = false; }`); g.step(1, i % 50 === 0); }
    assert.ok(g.ev('!S.me && !!S.choice'), 'движение мыши выбора не делает');
    assert.ok(g.ev('Math.hypot(P.x - M0[0], P.y - M0[1]) < .2'), 'мышь тебя не ведёт: стоишь между телами');
    g.ev('at(C.x, C.y)'); g.step(1, true); assert.ok(g.ev('S.hov() === C'), 'курсор над телом — оно подсвечено');
    g.ev('mouse.clicked = true'); g.step(1);
    assert.equal(g.ev('S.kMe()'), k); assert.ok(g.ev('S.steps()[0].d'));
    assert.ok(g.ev(`Spot.txt === '${name}' || Spot.q.some(s => s.txt === '${name}')`), 'стоп-кадр: что выбрал и что дальше');
    assert.ok(g.ev(`S.floats.some(f => f.txt === '${name.toLowerCase()}')`), 'и надпись у тебя');
    assert.match(g.ev(`Spot.txt === '${name}' ? Spot.sub : Spot.q.find(s => s.txt === '${name}').sub`), /стать дейтерием/);
  }
});

test('выбор: клик мимо тел — подсказка, а не выбор; кнопка выбора, зажатая дольше, рывком не становится', () => {
  const g = evo(); g.ev(MID); g.ev("globalThis.C = S.choice.find(c => c.k === '1,0')");
  g.ev('{ const [x, y] = mid(); at(x, y); mouse.clicked = true; }'); g.step(1);
  assert.ok(g.ev('!S.me && !!S.choice'));
  assert.ok(g.ev("S.floats.some(f => /кликни по самому протону или нейтрону/.test(f.txt))"), 'клик мимо — что сделать иначе');
  assert.equal(g.ev("gestOf('кликни по самому протону или нейтрону').join()"), 'click', 'со значком мыши');
  g.ev('at(C.x, C.y); mouse.down = true; mouse.clicked = true'); g.step(1); assert.equal(g.ev('S.kMe()'), '1,0');
  g.ev('Spot.clear()'); g.step(40); g.ev('mouse.down = false'); g.step(5);
  assert.equal(g.ev('S.st.dash'), 0, 'нажатие выбора — не рывок');
});

test('выбор: уйти от него некуда — сдвинуло, тянет назад; тела в кадре, строка и задание велят кликнуть (тупика нет)', () => {
  const g = evo(); g.ev(MID); g.ev('globalThis.M0 = mid(); P.x += 9; P.y -= 4');
  for (let i = 0; i < 300; i++) { g.ev('mouse.has = true; mouse.idle = false; mouse.x = 2; mouse.y = 2; mouse.clicked = false'); g.step(1, i % 60 === 0); }
  assert.ok(g.ev('!S.me && Math.hypot(P.x - M0[0], P.y - M0[1]) < .2'), 'вернуло на середину выбора');
  assert.ok(g.ev('S.choice.every(c => { const [x, y] = W2S(c.x, c.y); return onScreen(x, y, -20); })'), 'оба тела в кадре');
  assert.match(g.ev('S.how()'), /^кликни по протону или нейтрону, чтобы выбрать, кем быть$/);
  assert.equal(g.ev('gestOf(S.how()).join()'), 'click', 'строка шага — со значком клика');
  assert.match(g.ev('S.steps()[0].hx'), /Кликни по той частице, которой хочешь стать/);
  g.ev("globalThis.C = S.choice.find(c => c.k === '0,1'); at(C.x, C.y)"); g.step(1); g.ev('mouse.clicked = true'); g.step(1);
  assert.equal(g.ev('S.kMe()'), '0,1', 'выбор ждал и сделан кликом');
});

test('выбор на сенсоре: касание, начатое на теле, выбирает; палец, приехавший на тело, — нет', () => {
  const g = evo(3, { touch: true }); g.ev(MID); g.ev("globalThis.C = S.choice.find(c => c.k === '0,1')");
  assert.ok(g.ev('isTouch()'));
  g.ev('{ const [x, y] = mid(); at(x, y); }'); g.step(1);
  for (let i = 0; i < 30; i++) { g.ev('at(C.x, C.y)'); g.step(1); }
  assert.ok(g.ev('!S.me'), 'палец довели до тела — выбора нет');
  g.ev('mouse.idle = true'); g.step(1); g.ev('at(C.x, C.y)'); g.step(1);
  assert.equal(g.ev('S.kMe()'), '0,1');
});

test('выбор: середина кадра расчищена, остальное у краёв; тела выбора на месте; выбрал — расчистки нет (урок 165)', () => {
  for (const [w, h] of [[1280, 720], [375, 812]]) {
    const g = evo(); g.ev(`G.W = ${w}; G.H = ${h}; mouse.idle = true; for (let i = 0; i < 40; i++) S.mk(1, 0, P.x + rnd(-4, 4), P.y + rnd(-4, 4)).age = 2; globalThis.C0 = JSON.stringify(S.choice)`);
    g.step(240); // 4 с: расчистка асимптотическая, хвост у порога зависит от ряда случайных чисел
    const r = JSON.parse(g.ev(`(() => { const [hw, hh] = halfView(refZ()), rx = Math.max(6, hw * .85), ry = Math.max(6, hh * .95), [a, b] = S.choice, cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
      return JSON.stringify([S.o.filter(o => Math.hypot(torD(o.x - cx) / rx, torD(o.y - cy) / ry) < .85).length, !!S.choice && JSON.stringify(S.choice) === C0]); })()`));
    assert.deepEqual(r, [0, true], `${w}×${h}`);
  }
  const g = evo(); g.ev("S.pick('1,0'); globalThis.q = put(1, 0, 3)"); const d0 = g.ev('q.x - P.x'); g.ev('S.clearing(1)'); assert.equal(g.ev('q.x - P.x'), d0);
});

test('схема встреч: касанием с нейтроном, рывком с зарядом, мягкий удар отскакивает', () => {
  let g = evo(); be(g); assert.equal(hit(g, 0, 1, 3), '1,1');
  g = evo(); be(g, '1, 1'); assert.equal(hit(g, 0, 1, 3), '1,2');
  g = evo(); be(g, '1, 1'); assert.equal(hit(g, 1, 0, 4), '1,1', 'мягко: барьер'); g.ev('S.E = 100'); assert.equal(hit(g, 1, 0, 12), '2,1', 'рывком');
  g = evo(); be(g, '1, 1'); assert.match(hit(g, 1, 1, 12), /^(1,2|2,1)$/);
  g = evo(); be(g, '1, 2'); assert.equal(hit(g, 1, 0, 4), '1,2'); assert.equal(hit(g, 1, 0, 12), '2,2');
  g = evo(); be(g, '2, 1'); assert.equal(hit(g, 0, 1, 3), '2,2'); assert.ok(g.ev('S.doneAt === null'), 'впереди ещё главы');
  g = evo(); be(g, '1, 2'); assert.equal(hit(g, 2, 1, 13), '2,2', '³H + ³He — гелий, не литий');
  g = evo(); be(g); assert.equal(hit(g, 1, 0, 12), '1,0', 'p + p не связаны');
});

test('шаг назад: жёсткий свет и слишком сильный удар; ниже нуклона не падают, смерти нет', () => {
  const g = evo(); be(g, '2, 1');
  g.ev('S.back("свет разбил", 0, "light")');
  assert.equal(g.ev('S.kMe()'), '1,1'); assert.equal(g.ev('S.st.back'), 1);
  assert.ok(g.ev('S.o.some(o => o !== S.me && o.Z === 1 && o.N === 0)'), 'осколок рядом');
  g.ev('S.inv = 0; S.back("свет разбил", 0, "light")'); assert.equal(g.ev('S.kMe()'), '1,0');
  g.ev('S.back("свет разбил", 0, "light")'); assert.equal(g.ev('S.kMe()'), '1,0', 'ниже некуда');
  const f = evo(); be(f, '1, 1'); assert.equal(hit(f, 1, 0, 30), '1,0', 'слишком сильно');
  // мягкий луч ядро не берёт, жёсткий — берёт; протону жёсткий луч стоит энергии, нейтрону ничего
  const l = evo(); l.ev('globalThis.LIGHT = Evo.light'); be(l, '1, 1');   l.ev('S.light = LIGHT; S.gT = -1e9; S.g.push({ x: P.x, y: P.y, vx: 1, vy: 0, E: .8, t: 0 })'); l.step(1); assert.equal(l.ev('S.kMe()'), '1,1');
  l.ev('S.g.push({ x: P.x, y: P.y, vx: 1, vy: 0, E: 2, t: 0 })'); l.step(1); assert.equal(l.ev('S.kMe()'), '1,0');
  l.ev('S.inv = 0; S.g.push({ x: P.x, y: P.y, vx: 1, vy: 0, E: 5, t: 0 })'); const e0 = l.ev('S.E'); l.step(1); assert.ok(l.ev('S.E') < e0);
});

test('поле: протон тянет к электрону и отталкивает от протона, нейтрон не чувствует', () => {
  const g = evo(); be(g);
  g.ev('S.es = [{ x: P.x + 2, y: P.y, vx: 0, vy: 0 }]'); assert.ok(g.ev('S.field()[0]') > .5);
  g.ev('S.es = []; put(1, 0, 2)'); assert.ok(g.ev('S.field()[0]') < -.5);
  const n = evo(); n.ev(`S.pick('0,1'); quiet(); put(1, 0, 2)`); assert.deepEqual(n.ev('JSON.stringify(S.field())'), '[0,0]');
});

test('рядом с протонами энергия уходит: чем ближе, тем быстрее; нейтрон, рывок, яма и ведомое ядро — нет; стоп-кадр (урок 166)', () => {
  const lost = (g, dx, pre = '') => g.ev(`(() => { quiet(); S.E = 50; S.inv = 0; S.at = null; P.dashT = -1; put(1, 0, ${dx}); ${pre} S.tickQ(1); return 50 - S.E; })()`);
  const g = evo(); be(g); g.ev('S.qT = 0');
  const far = lost(g, 6), mid = lost(g, 2.4), near = lost(g, 1.1);
  assert.equal(far, 0); assert.ok(mid > 0 && near > mid, `${mid} < ${near}`);
  assert.ok(lost(g, 1.1, 'for (let i = 0; i < 9; i++) put(1, 0, 1.1);') <= g.ev('EV_QM') + 1e-9, 'потолок');
  assert.equal(lost(g, 1.1, 'P.dashT = 1;'), 0, 'рывок'); assert.equal(lost(g, 1.1, 'S.at = {};'), 0, 'яма'); assert.equal(lost(g, 1.1, 'S.cargo = S.o[S.o.length - 1];'), 0, 'ведомое');
  assert.equal(lost(g, 1.1, 'S.cargo = null; S.laws.add("scr");') < near, true, '«Экран» слабит'); g.ev('S.laws.clear()');
  assert.ok(g.ev("Known.has('note:evo:Отталкивание ест энергию') && !Spot.had('Отталкивание ест энергию')"), 'надпись, не пауза (урок 286)');
  g.ev('S.draw(1); S.drawPlayer(1)');
  const n = evo(); be(n, '0, 1'); assert.equal(lost(n, 1.1), 0, 'нейтрон не чувствует');
});

test('нейтрон со временем распадается — протон, в ядре не распадается', () => {
  const g = evo(); g.ev(`S.pick('0,1'); quiet(); Spot.clear(); S.me.life = .05; mouse.idle = true`); g.step(10);
  assert.equal(g.ev('S.kMe()'), '1,0'); assert.equal(g.ev('S.born'), '1,0');
});

test('рывок: держать и отпустить, тратит энергию; отмена без траты; без энергии рывка нет; случайный клик — не рывок', () => {
  const g = evo(); be(g);
  const aim = 'mouse.has = true; mouse.idle = false; { const [x, y] = W2S(P.x + 6, P.y); mouse.x = x; mouse.y = y; }';
  g.ev(aim + 'mouse.down = true'); g.step(40); g.ev('mouse.down = false'); g.step(1);
  assert.ok(g.ev('S.E') < 95); assert.ok(g.ev('P.vx') > 10); assert.equal(g.ev('S.st.dash'), 1);
  const c = evo(); be(c); c.ev(aim + 'mouse.down = true'); c.step(40); assert.ok(c.ev('S.canDrop() && S.drop()')); c.ev('mouse.down = false'); c.step(2);
  assert.equal(c.ev('S.E'), 100); assert.equal(c.ev('S.st.dash'), 0);
  const e = evo(); be(e); e.ev('S.E = 2;' + aim + 'mouse.down = true'); e.step(40); e.ev('mouse.down = false'); e.step(2); assert.equal(e.ev('S.st.dash'), 0);
  const k = evo(); be(k); k.ev(aim + 'mouse.down = true'); k.step(3); k.ev('mouse.down = false'); k.step(2); assert.equal(k.ev('S.st.dash'), 0);
});

test('слияние требует энергии: мало — отскок, хватает — тратится и рассыпает сгустки', () => {
  const g = evo(); be(g); g.ev('S.E = EV_NEED[1] - 1'); assert.equal(hit(g, 0, 1, 3), '1,0');
  g.ev('S.E = EV_NEED[1] + 5'); assert.equal(hit(g, 0, 1, 3), '1,1'); assert.equal(g.ev('S.E'), 5); assert.ok(g.ev('S.cl.length') >= 5);
});

test('сгусток даёт энергию и появляется снова за кадром; полный запас не тратит сгусток зря', () => {
  const g = evo(); be(g); g.ev('S.E = 50; S.clump(P.x, P.y, false)'); g.step(1);
  assert.equal(g.ev('S.E'), 50 + g.ev('EV_GET')); assert.equal(g.ev('S.cl.length'), 1); assert.ok(!g.ev('inView(S.cl[0].x, S.cl[0].y, 0)'));
  g.ev('S.E = 100; S.cl[0].x = P.x; S.cl[0].y = P.y'); g.step(1); assert.equal(g.ev('S.st.got'), 1);
});

test('Вселенная повторяет путь: ²H попадается только после того, как ты им стал; нейтроны не кончаются', () => {
  const g = evo(); g.ev(`S.pick('1,0'); mouse.idle = true; S.contacts = () => {}; Spot.clear()`);
  g.step(300); assert.equal(g.ev('S.o.filter(o => nkey(o) === "1,1").length'), 0);
  g.ev('S.become(1, 1); S.light = () => {}'); g.step(1800);
  assert.ok(g.ev('S.o.filter(o => o !== S.me && nkey(o) === "1,1").length') >= 2);
  g.ev('S.t = 2000; S.o = S.o.filter(o => o.Z || o === S.me)'); g.step(1200);
  assert.ok(g.ev('S.o.filter(o => o.Z === 0).length') >= 3);
});

test('конец: ⁴He, доля гелия для «Звёзд» на местах, наследство снимается', () => {
  const g = evo(); g.ev('S.cheat()'); g.step(300);
  assert.ok(g.ev('S.Y()') >= .2); assert.ok(g.ev('S.o.filter(o => o.Z === 2 && o.N === 2).length') >= 5);
  g.step(200); assert.equal(g.ev('G.stage.key'), 'stars');
  assert.ok(g.ev('G.heir.o.length > 20 && G.heir.y > .19'));
});

// яма в точке (dx, 0) от тебя
const well = (g, dx) => g.ev(`S.wells = [{ x: P.x + ${dx}, y: P.y, a: 0 }]`);
const lead = (g, dx) => { g.ev('mouse.has = true; mouse.idle = false'); return () => { g.ev(`{ const [x, y] = W2S(S.wells[0].x + ${dx}, S.wells[0].y); mouse.x = x; mouse.y = y; }`); g.step(1); }; };
const rW = g => g.ev('Math.hypot(S.wells[0].x - P.x, S.wells[0].y - P.y)');

test('яма: с края уводят рулём, со склона руль не выводит, рывок выводит', () => {
  let g = evo(); be(g, '1, 1'); well(g, 4.6); let go = lead(g, -20); for (let i = 0; i < 180; i++) go();
  assert.ok(rW(g) > g.ev('EV_WR'), 'край отпускает');
  g = evo(); be(g, '1, 1'); well(g, 2.8); go = lead(g, -20); for (let i = 0; i < 60; i++) go();
  assert.ok(rW(g) < 2.8, 'склон не отпускает');
  g = evo(); be(g, '1, 1'); well(g, 2.4); go = lead(g, -20); g.ev('mouse.down = true'); for (let i = 0; i < 50; i++) go();
  g.ev('mouse.down = false'); for (let i = 0; i < 40; i++) go();
  assert.ok(rW(g) > g.ev('EV_W2'), `рывок выводит: ${rW(g)}`); assert.ok(g.ev('S.E') < 90);
});

test('прицел рывка знает яму: обещанная точка — та, куда долетаешь', () => {
  const g = evo(); be(g, '1, 1'); well(g, 4); g.ev('mouse.has = true; mouse.idle = false; { const [x, y] = W2S(P.x, P.y + 8); mouse.x = x; mouse.y = y; } S.ch = { t: 2 }; S.was = true; mouse.down = true; globalThis.A = S.aim()');
  g.ev('mouse.down = false'); g.step(Math.round(g.ev('EV_DT') * 60));
  const e = JSON.parse(g.ev('JSON.stringify(A.pts[A.pts.length - 1])'));
  assert.ok(Math.hypot(e[0] - g.ev('P.x'), e[1] - g.ev('P.y')) < 1, 'сошлось');
});

test('разгон: покружил в крае — рывок бесплатный и работает без энергии', () => {
  const g = evo(); be(g, '1, 1'); well(g, 4.5); const st = () => g.ev('{ const w = S.wells[0], dx = w.x - P.x, dy = w.y - P.y, d = Math.hypot(dx, dy), k = (d - 4.5) * 1.2; const [x, y] = W2S(P.x - dy / d * 6 + dx / d * k * 6 - dx / d * 3, P.y + dx / d * 6 + dy / d * k * 6 - dy / d * 3); mouse.x = x; mouse.y = y; mouse.has = true; mouse.idle = false; }');
  for (let i = 0; i < 200 && g.ev('S.sl') < 1; i++) { st(); g.step(1); }
  assert.ok(g.ev('S.free1()'), 'разогнался');
  g.ev('S.E = 3; mouse.down = true'); for (let i = 0; i < 20; i++) { st(); g.step(1); } g.ev('mouse.down = false'); g.step(1);
  assert.equal(g.ev('S.st.sling'), 1); assert.equal(g.ev('S.st.dash'), 1); assert.ok(g.ev('S.E') > 2.9 && !g.ev('S.free1()'));
});

test('дно: пьёт энергию, без неё затягивает — минус шаг, другое место, игра продолжается', () => {
  const g = evo(); be(g, '2, 1'); well(g, .5); g.ev('S.E = 8; mouse.idle = true'); const x0 = g.ev('P.x');
  g.step(240);
  assert.equal(g.ev('S.st.pit'), 1); assert.equal(g.ev('S.kMe()'), '1,1'); assert.ok(g.ev('!S.wellAt(P.x, P.y)')); assert.ok(g.ev('S.E') > 0);
  const p = evo(); be(p); well(p, .5); p.ev('S.E = 2; mouse.idle = true'); p.step(240);
  assert.equal(p.ev('S.kMe()'), '1,0', 'нуклону терять нечего, кроме места'); assert.equal(p.ev('S.st.back'), 0);
});

test('дно ямы глотает свет: за ней тень', () => {
  const g = evo(); g.ev('globalThis.LIGHT = Evo.light'); be(g, '1, 1'); well(g, 4);
  g.ev('S.light = LIGHT; S.gT = -1e9; S.g.push({ x: P.x + 8, y: P.y, vx: -EV_GV, vy: 0, E: 5, t: 0 }); mouse.idle = true'); g.step(30);
  assert.equal(g.ev('S.g.length'), 0); assert.equal(g.ev('S.kMe()'), '1,1');
});

test('законы: после ²H, три на выбор, за ✦; энергию не трогает, каждый купленный поднимает цену остальным (урок 336)', () => {
  const g = evo(); be(g); assert.equal(g.ev('S.shopItems().length'), 0);
  g.ev('S.become(1, 1); S.E = 100; S.spent = S.kn'); assert.equal(g.ev('S.shopItems().length'), 3); g.ev('S.buy(0)'); assert.equal(g.ev('S.laws.size'), 0, 'за энергию не купить');
  g.ev('globalThis.IT = S.shopItems()[0]; S.kn += IT.c; S.E = 50; S.buy(0)'); assert.ok(g.ev('S.laws.has(IT.k) && S.bal() === 0 && S.E === 50')); assert.ok(g.ev('!S.shopItems().some(r => r.k === IT.k)'));
  assert.ok(g.ev('S.shopItems().every(r => r.c === EV_LAWS[r.k].c + EV_LAWUP)'), 'второй дороже');
  for (let i = 0; i < 5; i++) g.ev('S.kn += 999; S.buy(0)'); assert.equal(g.ev('S.laws.size'), 6); assert.equal(g.ev('S.shopItems().length'), 0);
  assert.equal(g.ev('S.uni.length'), 6);
});

// автор 29.12: «этот магазин в ядрах же должен быть шестиугольниками» (урок 354)
const zones = (g, kn = 0) => { be(g, '1, 1'); g.ev(`S.kn = S.spent + ${kn}; Known.add('note:x')`); g.step(300); };
const fly = (g, i = 0) => { g.ev(`{ const z = S.zs[${i}]; P.x = z.x; P.y = z.y; P.vx = P.vy = 0; }`); g.step(2); };
test('покупки «Ядер» — шестиугольники на поле: внизу лавки нет, их три, первый в кадре, ни одного в яме (урок 354)', () => {
  for (const [seed, touch] of [[1, false], [2, true], [3, false], [4, true]]) {
    const g = evo(seed, { touch }); g.ev('globalThis.W0 = S.wells'); be(g, '1, 1'); g.ev('S.wells = W0'); g.step(1);
    assert.ok(g.ev('!S.renderShop'), 'карточек внизу нет'); assert.equal(g.ev('S.zs.length'), 1);
    assert.ok(g.ev('(() => { const z = S.zs[0], [x, y] = W2S(z.x, z.y), R = EV_SZR * cam.z; return onScreen(x, y, -R) && y < S.schemeY() - R; })()'), 'первый целиком в кадре и не на схеме');
    g.step(300); assert.equal(g.ev('S.zs.length'), 3);
    assert.ok(g.ev('S.zs.every(z => S.wells.every(w => Math.hypot(torD(w.x - z.x), torD(w.y - z.y)) > EV_WR + EV_SZR - .1))'), 'не в яме');
    assert.ok(g.ev('S.zs.slice(1).every(z => !inView(z.x, z.y, 0))'), 'остальные искать по карте');
  }
});
test('влетел в шестиугольник: ✦ хватает — закон твой, мало — он дрожит и ничего не берёт; цены остальных растут на глазах', () => {
  const g = evo(); zones(g, 0); const k = g.ev('S.zs[0].k'); fly(g);
  assert.ok(g.ev('S.laws.size === 0 && S.zs[0].no > 0 && S.zs[0].out < 0'), 'мало ✦ — дрогнул'); assert.ok(g.ev("S.floats.some(f => /^нужно \\d+ ✦$/.test(f.txt))"));
  g.ev('S.kn += S.zs[0].c; globalThis.C1 = S.zs[1].c'); g.step(2); assert.ok(g.ev(`S.laws.has('${k}') && S.bal() === 0`), '✦ накопились, пока стоял в нём, — куплено');
  g.step(60); assert.ok(g.ev(`!S.zs.some(z => z.k === '${k}')`)); assert.equal(g.ev('S.zs[0].c - C1'), g.ev('EV_LAWUP'));
});
test('подарок загорается рядом: шестиугольники «даром» в кадре, берёшь один; во время вызова покупок на поле нет', () => {
  const g = evo(); zones(g); fin(g, 'storm', 2.5); g.step(60); assert.equal(g.ev('S.zs.length'), 0, 'вызов: поле свободно');
  g.ev('S.fin.pass = 9; S.endFin(); Cine.clear(); Spot.clear()'); g.step(300, true); assert.ok(g.ev('S.zs.length === 3 && S.zs.every(z => z.c === 0) && S.zs.filter(z => inView(z.x, z.y, 0)).length >= 2'), 'выбор виден сразу');
  fly(g, 1); assert.deepEqual(JSON.parse(g.ev('JSON.stringify([S.laws.size, S.gift, S.zs.filter(z => z.out < 0).every(z => z.c > 0)])')), [1, 0, true]);
});
test('шестиугольник не нашли за EV_SZO с — на другом месте другой закон', () => {
  const g = evo(); zones(g); const a = g.ev('S.zs[1].k'); g.ev('S.zs[1].t = EV_SZO + 1'); g.step(120);
  assert.ok(g.ev(`S.zs.length === 3 && !S.zs.some(z => z.k === '${a}')`)); assert.equal(g.ev('S.offer[5]'), a, 'ушёл в конец очереди');
});

test('законы работают: Туннель снижает барьер, Экран слабит поле, Связь держит луч раз в 25 с', () => {
  const g = evo(); g.ev('globalThis.LIGHT = Evo.light'); be(g, '1, 1'); g.ev('globalThis.q = put(1, 0, 2)');
  const b0 = g.ev('S.vBar(S.me, q)'), f0 = g.ev('Math.abs(S.field()[0])');
  g.ev('S.laws.add("tun"); S.laws.add("scr")'); assert.equal(g.ev('S.vBar(S.me, q)'), b0 * .75); assert.ok(g.ev('Math.abs(S.field()[0])') < f0 * .6);
  g.ev('quiet(); S.light = LIGHT; S.gT = -1e9; S.laws.add("bond")'); const ray = () => { g.ev('S.inv = 0; S.g.push({ x: P.x, y: P.y, vx: 1, vy: 0, E: 5, t: 0 })'); g.step(1); };
  ray(); assert.equal(g.ev('S.kMe()'), '1,1'); ray(); assert.equal(g.ev('S.kMe()'), '1,0');
});

// залётные частицы (шаг 3, урок 158)
const ex = (g, sp) => g.ev(`(() => { const e = S.addX('${sp}', P.x + .3, P.y, 0, 0); e.age = 1; S.xT = 99; return 1; })()`);

test('пионы и мюон залетают в любом забеге, и в том, что идёт с «Частиц» (их законов вещества больше нет, урок 320)', () => {
  const g = evo(); g.ev('G.laws = { 0: lawSnap(0).filter(r => r.k === "ph"), 1: [] }'); be(g, '1, 1'); g.ev('S.chap = 3; S.xT = 0; globalThis.XS = new Set(); { const a = S.addX.bind(S); S.addX = (sp, ...r) => { XS.add(sp); return a(sp, ...r); }; }');
  for (let i = 0; i < 60; i++) { g.ev('S.ex = []; S.xT = 0; S.inv = 9; Spot.clear()'); g.step(1); }
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify([...XS].sort())')), ['mu', 'pi+', 'pi-']);
  assert.ok(g.ev('S.offer.includes("cat")'), 'мюонный катализ продаётся'); assert.equal(g.ev('Object.keys(EV_LAWS).length'), 6);
  const p = evo(); be(p); p.ev('S.chap = 1; for (let i = 0; i < 50; i++) { S.ex = []; S.spawnX(); }'); assert.deepEqual(JSON.parse(p.ev('JSON.stringify([...S.xSeen].sort())')), ['pi+', 'pi-'], 'до главы 3 — только пионы');
});

test('мюон: у дейтерия пропадает барьер, хватает половины энергии; после слияния вылетает, с законом остаётся; сам распадается', () => {
  const g = evo(); be(g, '1, 1'); ex(g, 'mu'); g.step(1);
  assert.ok(g.ev('S.mu && S.seen.has("mu") && S.need() === EV_NEED[2] / 2')); g.ev('S.E = 34'); assert.equal(hit(g, 1, 0, 2), '2,1', 'касанием');
  assert.ok(g.ev('!S.mu && S.ex.some(e => e.sp === "mu")')); assert.equal(g.ev('S.st.muF'), 1);
  const c = evo(); be(c, '1, 1'); c.ev('S.laws.add("cat")'); ex(c, 'mu'); c.step(1); hit(c, 0, 1, 2); assert.equal(c.ev('S.kMe()'), '1,2'); assert.ok(c.ev('!!S.mu')); c.ev('S.E = 100; S.mu.t = .05; mouse.idle = true'); c.step(10); assert.ok(c.ev('!!S.mu'), 'с законом мюон не распадается');
  c.ev("S.startFin('bar')"); assert.ok(c.ev('!S.mu'), 'в «Барьере» барьер настоящий'); c.ev('S.endFin(); Cine.clear()'); assert.ok(c.ev('!!S.mu'), 'после вызова мюон снова с тобой');
  assert.equal(hit(c, 1, 0, 2), '2,2'); assert.ok(c.ev('!S.mu'), 'гелию-4 он не нужен');
  const d = evo(); be(d, '1, 1'); ex(d, 'mu'); d.step(1); d.ev('S.mu.t = .05; mouse.idle = true'); d.step(10); assert.ok(d.ev('!S.mu')); assert.equal(hit(d, 1, 0, 2), '1,1', 'барьер вернулся');
  const p = evo(); be(p); ex(p, 'mu'); p.step(1); assert.ok(p.ev('!S.mu'), 'протону мюон не поможет');
});

test('пион меняет p и n и тут же даёт два жёстких луча (π⁰ живёт миг), тебя они не задевают; π⁻ сам становится мюоном', () => {
  const g = evo(); be(g); g.ev('S.g = []'); ex(g, 'pi-'); g.step(1); assert.equal(g.ev('S.kMe()'), '0,1'); assert.equal(g.ev('S.born'), '0,1');
  assert.equal(g.ev('S.g.filter(r => r.E === EV_PIE).length'), 2); assert.ok(g.ev('S.inv > .5')); assert.equal(g.ev('S.ex.filter(e => !e.dead).length'), 0, 'π⁰ предметом не летает');
  g.ev('S.ex = []; S.g = []; Spot.clear()'); ex(g, 'pi+'); g.step(1); assert.equal(g.ev('S.kMe()'), '1,0');
  g.ev('S.ex = []; S.addX("pi-", P.x + 5, P.y, 0, 0, .01)'); g.step(2); assert.equal(g.ev('S.ex.map(e => e.sp).join()'), 'mu');
  g.ev('S.ex = []; S.addX("pi+", P.x + 5, P.y, 0, 0, .01)'); g.step(2); assert.equal(g.ev('S.ex.length'), 0);
});

test('заряд залётной тянет', () => {
  const g = evo(); be(g, '1, 1'); g.ev('S.ex = []; S.es = []; S.o = [S.me]; S.addX("mu", P.x + 2, P.y, 0, 0)'); assert.ok(g.ev('S.field()[0]') > 0);
});

// главы и финалы (шаг 4, урок 159)
const fin = (g, k, ch) => g.ev(`S.chap = ${ch}; S.startFin('${k}'); S.fin.wt = 99; Spot.clear()`);

test('главы: пять на экране, финалы — плашкой с кнопкой; карточка говорит главу, слов «эпоха» и «этап» нет', () => {
  const g = evo(); g.ev('globalThis.HT = []; { const f = Cine.show.bind(Cine); Cine.show = (h, ...a) => { HT.push(h); return f(h, ...a); }; } S.chap = 0');
  g.step(60); assert.equal(g.ev('S.chap'), 1); assert.match(g.ev('HT[0]'), /Глава 1 из 5/);
  g.ev("S.pick('1,0'); S.become(1, 1); S.inv = 99; S.contacts = () => {}; mouse.idle = true"); const till = ch => { for (let i = 0; i < 900 && g.ev('S.chap') < ch; i++) { g.step(1); if (g.ev('S.chap') < ch) g.ev('Cine.clear(); Spot.clear()'); } };
  till(2); assert.equal(g.ev('S.chap'), 2, 'после главы 1 — сразу «Горлышко», «Встречи» нет (урок 324)'); g.ev('Cine.clear(); S.shade = EV_SHADE; S.hold = EV_HOLD'); till(2.5);
  assert.equal(g.ev('S.chap'), 2.5); assert.match(g.ev('HT[HT.length - 1]'), /Глава 2 из 5/);
  for (let i = 0; i < 600 && !g.ev('Exam.asking'); i++) { g.step(1); g.ev('Cine.clear(); Spot.clear()'); }
  assert.match(g.ev(`document.getElementById('chal').innerHTML`), /<b>Вызов<\/b>[\s\S]*Гроза света[\s\S]*Принять вызов/);
  g.step(60); assert.equal(g.ev('!!S.fin'), false, 'пока не нажал — не идёт'); g.ev('Exam.accept()'); g.step(2); assert.equal(g.ev('S.fin.k'), 'storm');
  assert.ok(!/эпох|этап/i.test(g.ev('JSON.stringify(EV_CH) + JSON.stringify(S.steps())')));
  assert.equal(g.ev('Object.keys(EV_CH).filter(k => EV_CH[k].fin).every(k => S.steps().some(s => s.ch === +k && s.k))'), true); assert.equal(g.ev('Object.values(EV_CH).filter(c => c.fin).map(c => c.fin).join()'), 'storm,bar,four');
});

test('горлышко: до главы 3 тройка не держится ни у дейтерия, ни у нейтрона; потом держится', () => {
  const g = evo(); be(g, '1, 1'); g.ev('S.chap = 2'); assert.equal(hit(g, 0, 1, 3), '1,1'); assert.equal(g.ev('S.use(put(0, 1, 2))'), 0);
  g.ev('S.become(0, 1); S.E = 100'); assert.equal(hit(g, 1, 1, 3), '0,1'); assert.equal(hit(g, 1, 0, 3), '1,1', 'до дейтерия можно');
  g.ev('S.chap = 3; S.E = 100'); assert.equal(hit(g, 0, 1, 3), '1,2');
});

test('«Четверть»: взял ядро, довёл до гелия — счёт; меньше нормы — ни ✦, ни закона в подарок', () => {
  const g = evo(); be(g, '2, 2'); g.ev("S.seen.add('1,1')"); fin(g, 'four', 4.5);
  g.ev('put(1, 2, .6)'); g.step(1); assert.ok(g.ev('!!S.cargo')); g.ev('put(1, 0, .8)'); g.step(1);
  assert.equal(g.ev('S.fin.n'), 1); assert.ok(g.ev('!S.cargo && S.o.some(o => o !== S.me && o.Z === 2 && o.N === 2)')); assert.equal(g.ev('S.kMe()'), '2,2', 'ты не меняешься');
  g.ev('globalThis.K0 = S.kn; S.fin.t = .01'); g.step(2); assert.equal(g.ev('S.fins.four'), 1); assert.equal(g.ev('S.kn - K0'), 0); assert.ok(g.ev('!S.gift && S.shopItems().every(r => r.c > 0)'));
});

test('вызов по норме: ✦, очки и закон в подарок; меньше нормы — ничего, и шаг без очков; после «Четверти» не дарят (урок 336)', () => {
  const end = (k, ch, n) => { const g = evo(); be(g, '2, 2'); g.ev("S.seen.add('1,1')"); fin(g, k, ch);
    g.ev(`S.fin.${k === 'storm' ? 'pass' : 'n'} = ${n}; globalThis.B0 = [S.kn, G.score]; Cine.clear(); S.endFin()`);
    return JSON.parse(g.ev(`JSON.stringify({ kn: S.kn - B0[0], pts: G.score - B0[1], gift: S.gift, lost: Exam.lost(S, S.steps().find(s => s.ex === '${k}').ex), scr: document.getElementById('cinein').innerHTML, free: S.shopItems().every(r => r.c === 0) })`)); };
  for (const [k, ch] of [['storm', 2.5], ['bar', 3.5], ['four', 4.5]]) {
    const need = evo().ev(`EV_FNEED.${k}`), a = end(k, ch, need), b = end(k, ch, need - 1), gift = k !== 'four';
    assert.deepEqual([a.kn, a.pts, a.gift, a.lost, a.free], [need * 3, 200, +gift, false, gift], k); assert.match(a.scr, /Вызов пройден/);
    assert.deepEqual([b.kn, b.pts, b.gift, b.lost], [0, 0, 0, true], k + ' не добрал'); assert.match(b.scr, new RegExp(`Вызов не пройден[\\s\\S]*цель была ${need}`));
  }
  const g = evo(); be(g, '1, 1'); fin(g, 'storm', 2.5); g.ev('S.fin.pass = 9; S.endFin(); S.E = 0; S.buy(0)');
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify([S.laws.size, S.gift, S.bought, S.shopItems()[0].c > 0])')), [1, 0, 0, true], 'подарок взят, цену он не поднял');
});

test('вдвое больше нормы: «Барьер» и «Четверть» кончаются раньше срока; на плашке кружков столько, сколько норма (урок 336)', () => {
  for (const [k, ch] of [['bar', 3.5], ['four', 4.5]]) {
    const g = evo(); be(g, '2, 2'); fin(g, k, ch); assert.equal(g.ev('S.finHud().marks[0].of'), g.ev(`EV_FNEED.${k}`));
    g.ev(`S.fin.n = EV_FNEED.${k} * EV_FTOP - 1`); g.step(2); assert.ok(g.ev('!!S.fin'), k); g.ev('S.fin.n++'); g.step(2);
    assert.ok(g.ev(`!S.fin && S.fins.${k} === EV_FNEED.${k} * EV_FTOP`), k);
  }
});

test('«Гроза света»: просвет безопасен, вне его волна задевает раз; шага назад нет', () => {
  const run = off => { const g = evo(); g.ev('globalThis.LIGHT = Evo.light'); be(g, '1, 1'); g.ev('S.light = LIGHT; mouse.idle = true'); fin(g, 'storm', 2.5);
    g.ev(`S.waves.push({ x: P.x, y: P.y, a: 0, gap: ${off}, gw: EV_GAP, t: -.1, hit: false, R: 12 })`); g.step(200); return [g.ev('S.fin.pass'), g.ev('S.E') < 100, g.ev('S.kMe()')]; };
  assert.deepEqual(run(0), [1, false, '1,1']); assert.deepEqual(run(5), [0, true, '1,1']);
});

test('«Гроза света»: просвет всегда в стороне, стоя на месте вызов не пройти (урок 336)', () => {
  const g = evo(); be(g, '1, 1'); fin(g, 'storm', 2.5);
  g.ev('globalThis.GP = []; for (let i = 0; i < 200; i++) { S.fin.wn = i % EV_WAVES; S.fin.wt = 0; S.tickWaves(.001, 12); GP.push(...S.waves.map(w => Math.abs(w.gap) - w.gw)); S.waves = []; }');
  assert.ok(g.ev('GP.length === 200 && Math.min(...GP) > 0'), 'луч всегда идёт и через то место, где ты стоишь');
  // и на дне ямы не пересидеть: тень от волны не прячет
  const w = evo(); w.ev('globalThis.LIGHT = Evo.light'); be(w, '1, 1'); fin(w, 'storm', 2.5); well(w, 0); w.ev('S.light = LIGHT; globalThis.HX = 0; { const h = S.waveHit; S.waveHit = function (g) { HX++; h.call(this, g); }; } S.moveMe = () => { S.at = S.wells[0]; }; S.fin.wn = 0; S.fin.wt = 0; mouse.idle = true');
  w.step(60 * 6); assert.ok(w.ev('HX > 0 && S.fin.pass === 0'), 'волна достаёт и в яме');
});

test('«Горлышко»: прожитое дейтерием у ямы идёт в счёт, ждать дважды не нужно (урок 336)', () => {
  const g = evo(); be(g, '1, 1'); well(g, 5); g.ev('S.chap = 2; S.moveMe = () => { S.at = S.wells[0]; }; mouse.idle = true'); g.step(60);
  assert.ok(g.ev('S.shade > .9 && S.hold > .9')); g.ev('S.become(1, 0)'); g.step(30); assert.ok(g.ev('S.hold < 1.1'), 'протоном не считается');
});

test('«Барьер»: протоны вокруг не съедают энергию (урок 336)', () => {
  const g = evo(); be(g, '1, 1'); g.ev('S.o = [S.me]; put(1, 0, 1.2); S.inv = 0; S.E = 50; S.tickQ(1)'); assert.ok(g.ev('S.E') < 50);
  fin(g, 'bar', 3.5); g.ev('S.inv = 0; S.E = 50; S.tickQ(1)'); assert.equal(g.ev('S.E'), 50);
});

test('«Барьер»: слабый удар отскакивает, сильный рывок пробивает, с разгона вдвое', () => {
  const g = evo(); be(g, '1, 1'); fin(g, 'bar', 3.5); const go = (v, sd) => { g.ev(`S.o = [S.me]; put(1, 0, .9); P.vx = ${v}; P.vy = 0; S.me.vx = ${v}; S.me.vy = 0; P.dashT = .4; S.sd = ${sd}; S.contacts(1 / 60)`); return g.ev('S.fin.n'); };
  assert.equal(go(8, false), 0); assert.equal(go(14, false), 1); assert.equal(go(14, true), 3); assert.equal(g.ev('S.kMe()'), '1,1');
});

test('гелий: свет не берёт, яма шага не отнимает; проводник доводит ядро по схеме', () => {
  const g = evo(); be(g, '2, 2'); g.ev('S.chap = 4'); assert.ok(g.ev('!S.hard({ E: 9 })')); g.ev('S.swallow()'); assert.equal(g.ev('S.kMe()'), '2,2'); assert.equal(g.ev('S.st.back'), 0);
  g.ev('S.inv = 0; quiet(); put(1, 1, .6)'); g.step(1); assert.ok(g.ev('!!S.cargo')); g.ev('put(1, 0, .9)'); g.step(1); assert.equal(g.ev('nkey(S.cargo)'), '2,1');
  g.ev('put(0, 1, .9)'); g.step(1); assert.ok(g.ev('!S.cargo && S.st.led === 1'));
  g.ev('put(1, 0, .6)'); g.step(1); assert.ok(g.ev('!S.cargo'), 'одиночный протон не берут');
});

test('«Остывание»: электрон садится, если подержаться рядом не спеша; второй ловится так же, волн нет, два — конец уровня (урок 324)', () => {
  const g = evo(); be(g, '2, 2'); g.ev('S.chap = 5; mouse.idle = true; S.es = [{ x: P.x + 1, y: P.y, vx: 0, vy: 0 }]'); g.step(60 * 3); assert.equal(g.ev('S.en'), 1);
  g.ev('S.es = [{ x: P.x + 1, y: P.y, vx: 0, vy: 0 }]'); assert.equal(g.ev(`S.steps().find(s => s.t === 'Стать атомом гелия').d`), false); g.step(60 * 6);
  assert.equal(g.ev('S.fin'), null); assert.equal(g.ev('S.waves.length'), 0); assert.equal(g.ev('S.en'), 2); assert.ok(g.ev('S.doneAt !== null'));
});

// бот: к ближайшему нужному, ямы обходит; o.dodge — уклоняется от света, o.dive — ныряет в ямы с запасом на выход,
// o.shop — покупает законы. Ведёт мышью, копит рывок, отпускает, когда вердикт «слияние»
export const BOT = `globalThis.bot = (pick, o, max) => {
  const S = G.stage; let n = 0;
  const to = (x, y) => { const [a, b] = W2S(x, y); mouse.x = a; mouse.y = b; };
  const D = q => Math.hypot(q.x - P.x, q.y - P.y), inW = (q, R) => S.wells.find(w => Math.hypot(w.x - q.x, w.y - q.y) < R);
  const near = (L, f) => L.filter(f || (() => true)).sort((a, b) => D(a) - D(b))[0];
  const go = (x, y) => { // в обход ям: по касательной к краю
    const L = Math.hypot(x - P.x, y - P.y) || 1, ux = (x - P.x) / L, uy = (y - P.y) / L;
    for (const w of S.wells) { const rx = w.x - P.x, ry = w.y - P.y, s = rx * ux + ry * uy, c = rx * uy - ry * ux; if (s > 0 && s < L + 2 && s < 9 && Math.abs(c) < EV_W2 + 1.2) { const k = c > 0 ? -1 : 1; return to(P.x + (ux * .4 - uy * k) * 5, P.y + (uy * .4 + ux * k) * 5); } }
    to(x, y);
  };
  const round = w => { const d = D(w); if (d > 5.6) return to(w.x, w.y); const k = d < 4.2 ? -4 : d > 5 ? 2 : 0; to(P.x - (w.y - P.y) / d * 5 + (w.x - P.x) / d * k, P.y + (w.x - P.x) / d * 5 + (w.y - P.y) / d * k); };
  const up = () => { if (mouse.down) { S.drop(); mouse.down = false; } };
  const dodge = () => { const g = S.g.find(g => { if (!S.hard(g) || g.wv) return false; const rx = P.x - g.x, ry = P.y - g.y, s = (rx * g.vx + ry * g.vy) / EV_GV; return s > 0 && s < 9 && Math.abs(rx * g.vy - ry * g.vx) / EV_GV < 1.6; });
    if (g) { const s = (P.x - g.x) * g.vy - (P.y - g.y) * g.vx > 0 ? 1 : -1; to(P.x + g.vy / EV_GV * 5 * s, P.y - g.vx / EV_GV * 5 * s); } };
  const leave = w => { const d = D(w) || 1; to(P.x - (w.x - P.x) / d * 6, P.y - (w.y - P.y) / d * 6); if (!mouse.down && P.dashT < 0) mouse.down = true; else if (mouse.down) { const A = S.aim(), e = A && A.pts[A.pts.length - 1]; if (!S.ch || (e && Math.hypot(e[0] - w.x, e[1] - w.y) > EV_W2 + .5) || (S.ch.t > .3 && (S.q() >= S.qMax() || S.ch.t > 1.2))) mouse.down = false; } };
  mouse.has = true; mouse.idle = false; let buyT = 0; const mark = {};
  while (S.doneAt === null && n++ < max * 60) {
    if (Cine.stop) Cine.skip(); if (Spot.on) { Spot.t = 1; Spot.skip(); } if (Exam.asking) Exam.accept();
    if (!o.br) S.ex = [];
    mark[S.chap] = (mark[S.chap] || 0) + 1 / 60;
    if (S.choice) { const c = S.choice.find(c => c.k === pick); to(c.x, c.y); if (S.hov() === c) mouse.clicked = true; tick(1 / 60); continue; } // навёл и кликнул
    if (o.idle && S.fin) { up(); to(P.x + .1, P.y); tick(1 / 60); continue; } // финалы стоит на месте
    const F = S.fin, w = inW(P, EV_W2), t = near(S.o, q => q !== S.me && !q.dead && S.use(q) && !inW(q, EV_W2 + .5));
    const need = S.need() + (t && S.use(t) === 2 ? 14 : 0);
    if ((o.shop || S.gift) && (buyT -= 1 / 60) < 0) { buyT = 1; const L = S.shopItems(); const i = L.findIndex(it => S.bal() >= it.c); if (i >= 0 && (S.gift || S.st.laws < o.shop)) S.buy(i); }
    const step = S.steps().find(s => !s.d), clump = () => near(S.cl, c => !(c.off > 0) && !c.w && !inW(c, EV_W2 + .6));
    if (w) {
      const c = o.dive && !mouse.down && D(w) > 1.8 && (S.sl >= 1 || S.E > 24) && near(S.cl, c => c.w === w && !(c.off > 0));
      if (c && S.E < 90 && !F) { up(); to(c.x, c.y); } else leave(w);
    } else if (F && F.k === 'storm') {
      up(); const v = S.waves[S.waves.length - 1];
      if (v) { const c = Math.cos(v.a), s = Math.sin(v.a), u = -(P.x - v.x) * s + (P.y - v.y) * c; go(P.x - s * (v.gap - u) * 1.5, P.y + c * (v.gap - u) * 1.5); } else { const c = clump(); if (c) go(c.x, c.y); }
    } else if (S.leads()) { up(); const q = S.cargo ? near(S.o, q => S.partner(q) && !inW(q, EV_W2 + .5)) : near(S.o, q => S.pickable(q) && !inW(q, EV_W2 + .5)); if (q) go(q.x, q.y); }
    else if (F && F.k === 'bar') {
      const q = near(S.o, q => q !== S.me && q.Z && !q.dead && q.nb <= 0 && !inW(q, EV_W2 + .5));
      if (q) { go(q.x, q.y); if (!mouse.down && D(q) < 4.5 && S.E > 12 && P.dashT < -.3) mouse.down = true; else if (mouse.down) { to(q.x, q.y); const A = S.aim(); if (!S.ch || (A && A.q && A.j.kind === 'fuse' && S.dashV(S.q()) > S.finBar(q) + 1) || S.ch.t > 1.6) mouse.down = false; } }
    } else if (S.chap >= 5) { up(); const e = near(S.es, e => !S.wellAt(e.x, e.y)); if (e) { const d = D(e); if (d > 3) go(e.x, e.y); else to(P.x + (e.x - P.x) * .5 + e.vx * .3, P.y + (e.y - P.y) * .5 + e.vy * .3); } }
    else if (S.chap === 2 && S.shade < EV_SHADE) { up(); round(near(S.wells)); }
    else if (S.chap === 3 && S.st.sling <= S.sling0 && step && step.s === 'разгон') { const q = near(S.wells); if (S.sl < 1) { up(); round(q); } else { const d = D(q) || 1; to(P.x - (q.x - P.x) / d * 6, P.y - (q.y - P.y) / d * 6); mouse.down = !(S.ch && S.ch.t > .3); } }
    else if ((S.E < need || (!t && S.E < 95)) && !S.ch) {
      const c = o.dive && near(S.wells) && D(near(S.wells)) < 14 ? near(S.wells) : clump();
      if (c && S.wells.includes(c)) { if (S.sl >= 1) to(c.x, c.y); else round(c); } else if (c) go(c.x, c.y);
      up();
    } else if (t) {
      go(t.x, t.y);
      if (S.use(t) === 2) {
        if (!mouse.down && D(t) < 4.5 && S.E > 12 && P.dashT < -1) mouse.down = true;
        else if (mouse.down) { to(t.x, t.y); const A = S.aim(); if (A && A.q && A.j.kind === 'fuse') mouse.down = false; else if (S.ch && S.ch.t > 2) up(); else if (!S.ch) mouse.down = false; }
      } else up();
    }
    if (o.br && !w && !F && !mouse.down) { const e = near(S.ex, e => S.useX(e) && D(e) < 14 && e.life > D(e) / 4); if (e) go(e.x, e.y); }
    if (o.dodge && !mouse.down && !w && !F) dodge();
    tick(1 / 60);
  }
  return JSON.stringify({ t: Math.round(S.clock), done: S.doneAt !== null, chap: S.chap, step: S.steps().findIndex(s => !s.d), fins: S.fins, mark: Object.fromEntries(Object.entries(mark).map(([k, v]) => [k, Math.round(v)])), Y: S.Y(), ...S.st, path: S.path.join(' ') });
};`;
// без уклонения от света бот ходит по кругу «дейтерий — шаг назад»: из 18 зёрен 2–5 не укладываются в 20 минут (22.12), но не стоят на
// месте; тест о тупике, а не о скорости, поэтому ему — 40 минут
for (const [pick, o] of [['1,0', { max: 2400 }], ['0,1', { dive: true, shop: 2, max: 2400 }], ['1,0', { br: true, dodge: true }], ['1,0', { idle: true }]]) test(`бот проходит уровень: ${o.idle ? 'протон, финалы стоит на месте: тупика нет' : o.br ? 'протон, ловит мюоны и пионы' : pick === '1,0' ? 'протон, ямы обходит' : 'нейтрон, ныряет в ямы и покупает законы'}`, () => {
  const g = evo(7); g.ev(BOT); const r = JSON.parse(g.ev(`bot('${pick}', ${JSON.stringify(o)}, ${o.max || 1200})`));
  assert.ok(r.done, JSON.stringify(r));
});

test('финал: рекорд в браузере и на экране «Проверка»; чит рекорда не пишет; «Из „Адронов“» — репликой, когда выбрал', () => {
  const g = evo(); be(g, '1, 1');
  g.ev(`S.chap = 3.5; S.fin = { k: 'bar', t: 0, n: 4, wn: 0, wt: 0, pass: 0 }; S.endFin()`);
  assert.equal(g.ev(`LB.best('n.bar').s`), 4);
  assert.match(g.ev(`examHtml(EV_CH[3.5], 'n.bar')`), /твой рекорд: 4 ударов/);
  g.ev(`S.cheated = true; S.fin = { k: 'bar', t: 0, n: 9, wn: 0, wt: 0, pass: 0 }; S.endFin()`);
  assert.equal(g.ev(`LB.best('n.bar').s`), 4, 'чит — без рекорда');
  const h = evo(); assert.match(h.ev('S.npMsg'), /^Из «Адронов»/);
  h.ev(`globalThis.said = []; msg = t => said.push(t); S.pick('1,0'); S.clock = 9`); h.step(2);
  assert.equal(h.ev('said.length'), 1); assert.equal(h.ev('S.npMsg'), '');
});

// ревью neon 29.12 (REVIEW_NEON_10 б5, б9, б10, б12, в11)
test('«Гроза света»: на рывке волна тоже бьёт; свет разбил дейтерий до вызова — начинаешь снова дейтерием', () => {
  const g = evo(); g.ev('globalThis.LIGHT = Evo.light'); be(g, '1, 1'); g.ev('S.light = LIGHT; mouse.idle = true'); fin(g, 'storm', 2.5);
  g.ev('S.moveMe = () => { P.dashT = .4; S.me.vx = 22; S.me.vy = 0; }; { const w = { x: P.x, y: P.y, a: Math.PI, gap: 9, gw: EV_GAP, t: 1, hit: false, R: 12 }; S.waves = [w]; S.g = [{ x: P.x + .3, y: P.y, vx: -EV_GV, vy: 0, E: 9, t: 0, dead: false, wv: w }]; }');
  g.step(3); assert.ok(g.ev('S.waves[0].hit && S.fin.pass === 0'), 'рывок сквозь волну не проносит');
  const n = evo(); be(n); n.ev("S.startFin('storm')"); assert.equal(n.ev('S.kMe()'), '1,1');
});

test('рывок с разгона — сразу в полную силу; в «Барьере» гелий-3 бьёт в тот же барьер, что тритий и дейтерий', () => {
  const g = evo(); be(g, '1, 1'); g.ev('S.ch = { t: EV_TAP + .02 }; S.E = 3'); assert.ok(g.ev('S.q() < .2')); g.ev('S.sl = 1'); assert.equal(g.ev('S.q()'), 1); assert.equal(g.ev('S.cost(S.q())'), 0);
  const b = ['1, 1', '1, 2', '2, 1'].map(k => { const e = evo(); be(e, k); fin(e, 'bar', 3.5); return e.ev('S.finBar(put(1, 0, 3))'); });
  assert.equal(new Set(b).size, 1, `барьеры ${b.join(', ')}`);
});

test('гелию не продают «Туннель» и «Катализ»: барьеров и мюона у него больше нет', () => {
  const g = evo(); be(g, '1, 1'); const all = () => JSON.parse(g.ev('JSON.stringify(S.lawsLeft().sort())'));
  assert.equal(all().length, 6); g.ev('S.become(2, 2)'); assert.deepEqual(all(), ['bond', 'pull', 'scr', 'sling']);
  assert.ok(g.ev('S.shopItems().length === 3 && S.shopItems().every(r => !EV_LAWHE.has(r.k))'));
});

test('«Четверть»: фиолетовый луч разбивает только ядро, которое ты ведёшь; рывок и «Связь» его спасают', () => {
  const G = o => { const g = evo(); g.ev('globalThis.LIGHT = Evo.light'); be(g, '2, 2'); fin(g, 'four', 4.5);
    g.ev(`S.light = LIGHT; S.gT = -1e9; S.moveCargo = () => {}; mouse.idle = true; globalThis.CG = put(1, 2, .6); globalThis.FG = put(1, 1, 6); ${o.cargo === false ? '' : 'S.cargo = CG; CG.held = true;'} ${o.pre || ''}
      globalThis.ray = (x, y) => S.g.push({ x, y, vx: EV_GV, vy: 0, E: EV_ERE, t: 0, dead: false, fr: true }); ray(CG.x, CG.y); ray(FG.x, FG.y);`); g.step(1); return g; };
  const a = G({}); assert.ok(a.ev('CG.dead && !S.cargo'), 'твоё ядро разбито'); assert.ok(a.ev('!FG.dead'), 'чужое цело'); assert.equal(a.ev('S.kMe()'), '2,2');
  assert.ok(a.ev("S.capts.some(q => /Фиолетовый луч разобьёт ядро/.test(q.txt)) && !Spot.on"), 'первый луч объяснён надписью, не паузой');
  assert.ok(G({ cargo: false }).ev('!CG.dead'), 'без ядра с тобой луч безвреден');
  assert.ok(G({ pre: 'P.dashT = .4;' }).ev('!CG.dead && !!S.cargo'), 'рывок проносит');
  assert.ok(G({ pre: 'S.laws.add("bond");' }).ev('!CG.dead && S.sh > 0'), 'связь держит');
  const r = evo(); r.ev('globalThis.LIGHT = Evo.light'); be(r, '2, 2'); fin(r, 'four', 4.5); r.ev('S.light = LIGHT; mouse.idle = true; globalThis.RAYN = 0; { const L = S.light; S.light = function (dt, T) { const n = S.g.length; L.call(this, dt, T); RAYN = Math.max(RAYN, S.g.length); }; }'); r.step(300); assert.ok(r.ev("RAYN > 0"), 'лучи идут');
});

test('ступени «Адронов» — законы даром: 48 мест один, 60 мест два; цена 0, письмо о них говорит (в11)', () => {
  for (const [n, k] of [[18, 0], [24, 1], [30, 2]]) {
    const g = loadGame({ seed: 5 }); g.ev(`G.started = true; while (G.stage.key !== 'nuclei') { advance(); G.trans = 99; } G.prev = null; globalThis.S = G.stage; const M = new Map(); for (let i = 0; i < ${n}; i++) M.set(i, { kind: i % 2 ? 'p' : 'n', m: [{ x: i % 6, y: i / 6 | 0 }] }); S.enter({ groups: M });`);
    assert.equal(g.ev('S.gift'), k, `${n} нуклонов`); assert.equal(/даром/.test(g.ev('S.npMsg')), k > 0);
    g.ev("S.pick('1,0'); S.become(1, 1)"); assert.equal(g.ev('S.shopItems().every(r => r.c === 0)'), k > 0);
    for (let i = 0; i < k; i++) g.ev('S.buy(0)');
    assert.deepEqual(JSON.parse(g.ev('JSON.stringify([S.laws.size, S.bought, S.shopItems().every(r => r.c === EV_LAWS[r.k].c + EV_LAWUP * S.bought)])')), [k, k, true], 'законы «Адронов» взяты — остальные дороже, как после покупки');
  }
});
