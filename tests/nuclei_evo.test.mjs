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
  g.ev('globalThis.S = G.stage; globalThis.quiet = () => { S.o = S.o.filter(o => o === S.me); S.g = []; S.es = []; S.cl = []; S.light = () => {}; S.repeat = () => {}; globalThis.randn = () => 0; }; globalThis.put = (Z, N, dx, dy = 0) => { const o = S.mk(Z, N, P.x + dx, P.y + dy); o.age = 2; return o; }');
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

// бот «к ближайшему нужному»: ведёт мышью, копит рывок, отпускает, когда вердикт «слияние»; от света не уклоняется
export const BOT = `globalThis.bot = (pick, dodge, max) => {
  const S = G.stage; let n = 0;
  const to = (x, y) => { const [a, b] = W2S(x, y); mouse.x = a; mouse.y = b; };
  mouse.has = true; mouse.idle = false;
  while (S.doneAt === null && n++ < max * 60) {
    if (Cine.stop) Cine.skip(); if (Spot.on) { Spot.t = 1; Spot.skip(); }
    if (S.choice) { const c = S.choice.find(c => c.k === pick); to(c.x, c.y); tick(1 / 60); continue; }
    const D = o => Math.hypot(o.x - P.x, o.y - P.y);
    const L = S.o.filter(q => q !== S.me && !q.dead && S.use(q)).sort((a, b) => D(a) + (S.use(a) === 2 ? 4 : 0) - D(b) - (S.use(b) === 2 ? 4 : 0));
    const t = L[0];
    if ((S.E < S.need() + (t && S.use(t) === 2 ? 14 : 0) || S.E < 12) && !S.ch) { const c = [...S.cl].sort((a, b) => D(a) - D(b))[0]; to(c.x, c.y); }
    else if (t) {
      to(t.x, t.y);
      if (S.use(t) === 2) {
        if (!mouse.down && D(t) < 4.5 && S.E > 12 && P.dashT < -1) mouse.down = true;
        else if (mouse.down) { const A = S.aim(); if (A && A.q && A.j.kind === 'fuse') mouse.down = false; else if (S.ch && S.ch.t > 2) { S.drop(); mouse.down = false; } else if (!S.ch) mouse.down = false; }
      } else if (mouse.down) { S.drop(); mouse.down = false; }
    }
    if (dodge && !mouse.down) { const g = S.g.find(g => { if (!S.hard(g)) return false; const rx = P.x - g.x, ry = P.y - g.y, s = (rx * g.vx + ry * g.vy) / EV_GV; return s > 0 && s < 9 && Math.abs(rx * g.vy - ry * g.vx) / EV_GV < 1.6; });
      if (g) { const s = (P.x - g.x) * g.vy - (P.y - g.y) * g.vx > 0 ? 1 : -1; to(P.x + g.vy / EV_GV * 5 * s, P.y - g.vx / EV_GV * 5 * s); } }
    tick(1 / 60);
  }
  return JSON.stringify({ t: Math.round(S.clock), done: S.doneAt !== null, ...S.st, path: S.path.join(' ') });
};`;
for (const pick of ['1,0', '0,1']) test(`бот проходит уровень: ${pick === '1,0' ? 'протон' : 'нейтрон'}`, () => {
  const g = evo(7); g.ev(BOT); const r = JSON.parse(g.ev(`bot('${pick}', false, 900)`));
  assert.ok(r.done, JSON.stringify(r));
});
