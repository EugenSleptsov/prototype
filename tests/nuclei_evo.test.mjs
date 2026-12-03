// Прототип «Эволюция ядра» (?evo=1, автор 03.12, урок 156): своя частица, рывок, поле, сгустки, схема встреч, шаг назад.
// Обычный уровень «Ядра» без ?evo=1 не тронут. Здесь же бот «к ближайшему нужному»: путь до ⁴He проходится мышью.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function evo(seed = 3, opt = {}) {
  const g = loadGame({ seed, ...opt });
  g.ev('STAGES[2] = Evo');
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'nuclei') g.ev('advance(); G.trans = 99');
  g.ev('Cine.clear(); Spot.clear(); G.stage.banner = 99'); g.step(3);
  g.ev('globalThis.S = G.stage; globalThis.quiet = () => { S.o = S.o.filter(o => o === S.me); S.g = []; S.es = []; S.cl = []; S.wells = []; S.light = () => {}; S.repeat = () => {}; globalThis.randn = () => 0; }; globalThis.put = (Z, N, dx, dy = 0) => { const o = S.mk(Z, N, P.x + dx, P.y + dy); o.age = 2; return o; }');
  return g;
}
const be = (g, k) => { g.ev(`S.pick('1,0'); ${k ? `S.become(${k});` : ''} S.inv = 0; S.E = 100; P.vx = P.vy = 0; quiet(); Cine.clear(); Spot.clear(); mouse.idle = true; mouse.down = false`); };
// встреча со скоростью v: тело q перед тобой
const hit = (g, Z, N, v) => g.ev(`(() => { const q = put(${Z}, ${N}, 2); S.meet(q, ${v}); return S.kMe(); })()`);

test('без ?evo=1 уровень обычный, прототип в таблицы рекордов не идёт', () => {
  const g = loadGame({ seed: 1 });
  assert.ok(g.ev('STAGES[2] === Nuclei && EVO === false'));
  const e = evo(); assert.ok(e.ev('S === Evo && S.cheated'));
});

test('выбор: долетел до нейтрона — стал нейтроном, до протона — протоном', () => {
  for (const k of ['1,0', '0,1']) {
    const g = evo();
    g.ev(`globalThis.C = S.choice.find(c => c.k === '${k}')`);
    for (let i = 0; i < 240 && !g.ev('!!S.me'); i++) { g.ev('{ const [x, y] = W2S(C.x, C.y); mouse.has = true; mouse.idle = false; mouse.x = x; mouse.y = y; }'); g.step(1); }
    assert.equal(g.ev('S.kMe()'), k);
    assert.ok(g.ev('S.steps()[0].d'));
  }
});

test('схема встреч: касанием с нейтроном, рывком с зарядом, мягкий удар отскакивает', () => {
  let g = evo(); be(g); assert.equal(hit(g, 0, 1, 3), '1,1');
  g = evo(); be(g, '1, 1'); assert.equal(hit(g, 0, 1, 3), '1,2');
  g = evo(); be(g, '1, 1'); assert.equal(hit(g, 1, 0, 4), '1,1', 'мягко: барьер'); g.ev('S.E = 100'); assert.equal(hit(g, 1, 0, 12), '2,1', 'рывком');
  g = evo(); be(g, '1, 1'); assert.match(hit(g, 1, 1, 12), /^(1,2|2,1)$/);
  g = evo(); be(g, '1, 2'); assert.equal(hit(g, 1, 0, 4), '1,2'); assert.equal(hit(g, 1, 0, 12), '2,2');
  g = evo(); be(g, '2, 1'); assert.equal(hit(g, 0, 1, 3), '2,2'); assert.ok(g.ev('S.doneAt !== null'));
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

test('нейтрон через полторы минуты — протон, в ядре не распадается', () => {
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

test('лавка: после ²H, три закона на выбор, за энергию; не хватает — не купить', () => {
  const g = evo(); be(g); assert.equal(g.ev('S.shopItems().length'), 0);
  g.ev('S.become(1, 1); S.E = 10'); assert.equal(g.ev('S.shopItems().length'), 3); g.ev('S.buy(0)'); assert.equal(g.ev('S.laws.size'), 0);
  g.ev('S.E = 100; globalThis.IT = S.shopItems()[0]; S.buy(0)'); assert.ok(g.ev('S.laws.has(IT.k) && S.E === 100 - IT.c')); assert.ok(g.ev('!S.shopItems().some(r => r.k === IT.k)'));
  for (let i = 0; i < 4; i++) g.ev('S.E = 100; S.buy(0)'); assert.equal(g.ev('S.laws.size'), 5); assert.equal(g.ev('S.shopItems().length'), 0);
  assert.equal(g.ev('S.uni.length'), 5);
});

test('законы работают: Туннель снижает барьер, Экран слабит поле, Связь держит луч раз в 25 с, выключенный молчит', () => {
  const g = evo(); g.ev('globalThis.LIGHT = Evo.light'); be(g, '1, 1'); g.ev('globalThis.q = put(1, 0, 2)');
  const b0 = g.ev('S.vBar(S.me, q)'), f0 = g.ev('Math.abs(S.field()[0])');
  g.ev('S.laws.add("tun"); S.laws.add("scr")'); assert.equal(g.ev('S.vBar(S.me, q)'), b0 * .75); assert.ok(g.ev('Math.abs(S.field()[0])') < f0 * .6);
  g.ev('S.uniOff.add("tun")'); assert.equal(g.ev('S.vBar(S.me, q)'), b0);
  g.ev('quiet(); S.light = LIGHT; S.gT = -1e9; S.laws.add("bond")'); const ray = () => { g.ev('S.inv = 0; S.g.push({ x: P.x, y: P.y, vx: 1, vy: 0, E: 5, t: 0 })'); g.step(1); };
  ray(); assert.equal(g.ev('S.kMe()'), '1,1'); ray(); assert.equal(g.ev('S.kMe()'), '1,0');
});

// частицы прошлых уровней (шаг 3, урок 158): laws — что прокачано в «Частицах»
const open3 = (g, laws = 'null') => g.ev(`G.laws = { 0: ${laws} }; if (!${laws}) G.laws = {}; S.unl = S.unlocked()`);
const ex = (g, sp) => g.ev(`(() => { const e = S.addX('${sp}', P.x + .3, P.y, 0, 0); e.age = 1; S.xT = 99; return 1; })()`);

test('залетает только прокачанное в «Частицах»; забег не с них — открыто всё', () => {
  const g = evo(); const u = l => { open3(g, l); return g.ev('Object.keys(S.unl).filter(k => S.unl[k]).join(" ")'); };
  assert.equal(u('[]'), ''); assert.equal(u('[{ k: "q1" }]'), 'pi- pi+ pi0'); assert.equal(u('[{ k: "mu" }]'), 'mu');
  assert.match(u('[{ k: "q1" }, { k: "q2" }]'), /la si\+ si-$/); assert.equal(u('null').split(' ').length, 12);
  be(g); open3(g, '[]'); g.ev('S.become(1, 1); S.xT = 0'); g.step(600); assert.equal(g.ev('S.ex.length'), 0);
  open3(g); g.ev('S.xT = 0; globalThis.XS = new Set(); for (let i = 0; i < 300; i++) { S.ex = []; S.spawnX(); XS.add(S.ex[0].sp); }'); assert.equal(g.ev('XS.size'), 11);
  const p = evo(); be(p); open3(p); p.ev('for (let i = 0; i < 50; i++) { S.ex = []; S.spawnX(); }'); assert.deepEqual(JSON.parse(p.ev('JSON.stringify([...S.xSeen].sort())')), ['pi+', 'pi-'], 'до дейтерия — только пионы');
});

test('мюон: у дейтерия пропадает барьер, хватает половины энергии; после слияния вылетает, с законом остаётся; сам распадается', () => {
  const g = evo(); be(g, '1, 1'); open3(g); ex(g, 'mu'); g.step(1);
  assert.ok(g.ev('S.mu && S.seen.has("mu") && S.need() === EV_NEED[2] / 2')); g.ev('S.E = 34'); assert.equal(hit(g, 1, 0, 2), '2,1', 'касанием');
  assert.ok(g.ev('!S.mu && S.ex.some(e => e.sp === "mu")')); assert.equal(g.ev('S.st.muF'), 1);
  const c = evo(); be(c, '1, 1'); open3(c); c.ev('S.laws.add("cat")'); ex(c, 'mu'); c.step(1); hit(c, 0, 1, 2); assert.equal(c.ev('S.kMe()'), '1,2'); assert.ok(c.ev('!!S.mu')); c.ev('S.E = 100'); assert.equal(hit(c, 1, 0, 2), '2,2');
  const d = evo(); be(d, '1, 1'); open3(d); ex(d, 'mu'); d.step(1); d.ev('S.mu.t = .05; mouse.idle = true'); d.step(10); assert.ok(d.ev('!S.mu')); assert.equal(hit(d, 1, 0, 2), '1,1', 'барьер вернулся');
  const p = evo(); be(p); open3(p); ex(p, 'mu'); p.step(1); assert.ok(p.ev('!S.mu'), 'протону мюон не поможет');
});

test('гиперядро: ждёт 12 с и само становится ³He; луч выбивает Λ, шага назад нет; встреч пока нет', () => {
  const g = evo(); be(g, '1, 1'); open3(g); ex(g, 'la'); g.step(1); g.ev('Spot.clear(); mouse.idle = true; S.laws.add("hyp"); S.E = 10');
  assert.ok(g.ev('!!S.hyp')); assert.equal(hit(g, 0, 1, 2), '1,1'); g.ev('quiet(); S.ex = []'); g.step(750);
  assert.equal(g.ev('S.kMe()'), '2,1'); assert.ok(g.ev('S.E >= 10 && S.st.hyF === 1 && S.ex.some(e => e.sp === "pi-")'));
  const l = evo(); l.ev('globalThis.LIGHT = Evo.light'); be(l, '1, 1'); open3(l); ex(l, 'la'); l.step(1);
  l.ev('S.inv = 0; S.light = LIGHT; S.gT = -1e9; S.g.push({ x: P.x, y: P.y, vx: 1, vy: 0, E: .7, t: 0 })'); l.step(1);
  assert.ok(l.ev('!S.hyp && S.kMe() === "1,1" && S.st.back === 0 && S.ex.some(e => e.sp === "la")'));
});

test('пион меняет p и n; π⁰ вспыхивает двумя лучами; тау становится мюоном; каскад доходит до нуклона', () => {
  const g = evo(); be(g); open3(g); ex(g, 'pi-'); g.step(1); assert.equal(g.ev('S.kMe()'), '0,1'); assert.equal(g.ev('S.born'), '0,1'); assert.ok(g.ev('S.ex.some(e => e.sp === "pi0")'));
  g.ev('S.ex = []; Spot.clear()'); ex(g, 'pi+'); g.step(1); assert.equal(g.ev('S.kMe()'), '1,0');
  g.ev('S.ex = []; S.g = []; const e = S.addX("pi0", P.x + 5, P.y, 0, 0, .01)'); g.step(2); assert.equal(g.ev('S.g.length'), 2);
  g.ev('S.ex = []; S.addX("ta", P.x + 5, P.y, 0, 0, .01)'); g.step(2); assert.equal(g.ev('S.ex.map(e => e.sp).join()'), 'mu');
  g.ev('S.g = []; S.ex = []; S.o = S.o.filter(o => o === S.me); S.addX("lb", P.x + 6, P.y, 0, 0, .01); mouse.idle = true; S.xT = 999');
  for (let i = 0; i < 60; i++) { g.ev('S.ex.forEach(e => e.life = Math.min(e.life, .01)); S.inv = 9; S.g = []'); g.step(1); }
  assert.ok(g.ev('S.o.some(o => o !== S.me && o.Z + o.N === 1)'));
});

test('тяжёлый гиперон — энергия; законы веток продаются только прокачанным; заряд залётной тянет', () => {
  const g = evo(); be(g, '1, 1'); open3(g); g.ev('S.E = 20'); ex(g, 'xi'); g.step(1); assert.ok(g.ev('S.E') > 40);
  open3(g, '[]'); g.ev('S.offer = ["cat", "hyp", "bond"]'); assert.equal(g.ev('S.shopItems().map(r => r.k).join()'), 'bond'); open3(g); assert.equal(g.ev('S.shopItems().length'), 3);
  g.ev('S.ex = []; S.es = []; S.o = [S.me]; S.addX("mu", P.x + 2, P.y, 0, 0)'); assert.ok(g.ev('S.field()[0]') > 0);
});

// бот: к ближайшему нужному, ямы обходит; o.dodge — уклоняется от света, o.dive — ныряет в ямы с запасом на выход,
// o.shop — покупает законы. Ведёт мышью, копит рывок, отпускает, когда вердикт «слияние»
export const BOT = `globalThis.bot = (pick, o, max) => {
  const S = G.stage; let n = 0;
  const to = (x, y) => { const [a, b] = W2S(x, y); mouse.x = a; mouse.y = b; };
  const D = q => Math.hypot(q.x - P.x, q.y - P.y), inW = (q, R) => S.wells.find(w => Math.hypot(w.x - q.x, w.y - q.y) < R);
  const go = (x, y) => { // в обход ям: по касательной к краю
    const L = Math.hypot(x - P.x, y - P.y) || 1, ux = (x - P.x) / L, uy = (y - P.y) / L;
    for (const w of S.wells) { const rx = w.x - P.x, ry = w.y - P.y, s = rx * ux + ry * uy, c = rx * uy - ry * ux; if (s > 0 && s < L + 2 && s < 9 && Math.abs(c) < EV_W2 + 1.2) { const k = c > 0 ? -1 : 1; return to(P.x + (ux * .4 - uy * k) * 5, P.y + (uy * .4 + ux * k) * 5); } }
    to(x, y);
  };
  mouse.has = true; mouse.idle = false; let buyT = 0, out = null;
  while (S.doneAt === null && n++ < max * 60) {
    if (Cine.stop) Cine.skip(); if (Spot.on) { Spot.t = 1; Spot.skip(); }
    if (!o.br) S.ex = [];
    if (S.choice) { const c = S.choice.find(c => c.k === pick); to(c.x, c.y); tick(1 / 60); continue; }
    const w = inW(P, EV_W2), t = S.o.filter(q => q !== S.me && !q.dead && S.use(q) && !inW(q, EV_W2 + .5)).sort((a, b) => D(a) + (S.use(a) === 2 ? 4 : 0) - D(b) - (S.use(b) === 2 ? 4 : 0))[0];
    const need = S.need() + (t && S.use(t) === 2 ? 14 : 0);
    if (o.shop && (buyT -= 1 / 60) < 0) { buyT = 1; const L = S.shopItems(); const i = L.findIndex(it => S.E >= it.c); if (i >= 0 && L.length > 0 && S.st.laws < o.shop) S.buy(i); }
    if (w) { // в склоне: собрать крупные, пока хватает на выход, потом наружу
      const c = o.dive && !mouse.down && D(w) > 1.8 && (S.sl >= 1 || S.E > 24) && S.cl.filter(c => c.w === w && !(c.off > 0)).sort((a, b) => D(a) - D(b))[0];
      if (c && S.E < 90) { if (mouse.down) { S.drop(); mouse.down = false; } to(c.x, c.y); }
      else { const d = D(w) || 1; to(P.x - (w.x - P.x) / d * 6, P.y - (w.y - P.y) / d * 6); if (!mouse.down && P.dashT < 0) mouse.down = true; else if (mouse.down) { const A = S.aim(), e = A && A.pts[A.pts.length - 1]; if (!S.ch || (e && Math.hypot(e[0] - w.x, e[1] - w.y) > EV_W2 + .5) || (S.ch.t > .3 && (S.q() >= S.qMax() || S.ch.t > 1.2))) mouse.down = false; } }
    } else if (S.E < need && !S.ch) {
      const c = S.cl.filter(c => !(c.off > 0) && (c.w ? o.dive : !inW(c, EV_W2 + .6))).sort((a, b) => D(a) - (a.w ? 4 : 0) - D(b) + (b.w ? 4 : 0))[0];
      if (c && c.w) { const d = D(c.w); if (d > 5 || S.sl >= 1) to(c.w.x, c.w.y); else to(P.x - (c.w.y - P.y) / d * 5 + (d < 4.2 ? -(c.w.x - P.x) / d * 4 : 0), P.y + (c.w.x - P.x) / d * 5 + (d < 4.2 ? -(c.w.y - P.y) / d * 4 : 0)); }
      else if (c) { if (c.w) to(c.x, c.y); else go(c.x, c.y); }
      if (mouse.down) { S.drop(); mouse.down = false; }
    } else if (t) {
      go(t.x, t.y);
      if (S.use(t) === 2) {
        if (!mouse.down && D(t) < 4.5 && S.E > 12 && P.dashT < -1) mouse.down = true;
        else if (mouse.down) { to(t.x, t.y); const A = S.aim(); if (A && A.q && A.j.kind === 'fuse') mouse.down = false; else if (S.ch && S.ch.t > 2) { S.drop(); mouse.down = false; } else if (!S.ch) mouse.down = false; }
      } else if (mouse.down) { S.drop(); mouse.down = false; }
    }
    if (o.br && !w && !mouse.down) { const e = S.ex.filter(e => S.useX(e) && D(e) < 14 && e.life > D(e) / 4).sort((a, b) => D(a) - D(b))[0]; if (e) go(e.x, e.y); else if (S.hyp) go(P.x + P.vx + .1, P.y + P.vy); }
    if (o.dodge && !mouse.down && !w) { const g = S.g.find(g => { if (!S.hard(g)) return false; const rx = P.x - g.x, ry = P.y - g.y, s = (rx * g.vx + ry * g.vy) / EV_GV; return s > 0 && s < 9 && Math.abs(rx * g.vy - ry * g.vx) / EV_GV < 1.6; });
      if (g) { const s = (P.x - g.x) * g.vy - (P.y - g.y) * g.vx > 0 ? 1 : -1; to(P.x + g.vy / EV_GV * 5 * s, P.y - g.vx / EV_GV * 5 * s); } }
    tick(1 / 60);
  }
  return JSON.stringify({ t: Math.round(S.clock), done: S.doneAt !== null, ...S.st, path: S.path.join(' ') });
};`;
for (const [pick, o] of [['1,0', {}], ['0,1', { dive: true, shop: 2 }], ['1,0', { br: true, dodge: true }]]) test(`бот проходит уровень: ${o.br ? 'протон, ловит мюоны и гипероны' : pick === '1,0' ? 'протон, ямы обходит' : 'нейтрон, ныряет в ямы и покупает законы'}`, () => {
  const g = evo(7); open3(g); g.ev(BOT); const r = JSON.parse(g.ev(`bot('${pick}', ${JSON.stringify(o)}, 900)`));
  assert.ok(r.done, JSON.stringify(r));
});
