// Урок 340 (автор 27.12): поле Хиггса держит вещество, запас кварков из ударов глюонов, каскады длиннее, волны по часам,
// прорыв трясёт детектор, холод ведёт к вызовам, и «Сгусток» — босс главы 5. Пузырь, который может закрыть всё, — в finals.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const ALL = ['ph', 'e', 'u', 'd', 'g', 'H', 'W', 'Z', 'c', 's', 'b', 't', 'mu', 'ta'];
const toEp = (ep, see = ALL, seed = 3) => {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump(.9)); g.ev(PREP.light); g.ev(PREP.hit);
  g.ev(`(() => { ${JSON.stringify(see)}.forEach(k => Codex.see(k)); const S = G.stage;
    if (${ep}) { S.startEpoch(${ep}); S.T = EPOCHS[${ep}].startT; } S.higT = 99; S.hig = 1; S.learn.pair2 = true; S.epT = 9; Cine.clear(); Spot.clear(); Beat.clear(); })()`);
  g.step(1);
  return g;
};
const js = (g, c) => JSON.parse(g.ev(`JSON.stringify(${c})`));

// ------------------------------------------------------------------ поле Хиггса держит вещество
const toField = () => {
  const g = toEp(1);
  g.ev(`(() => { const S = G.stage; S.hg.z = [{ x: P.x, y: P.y, r: 4 }]; S.p = []; S.hgCd = 1e9; P.vx = P.vy = 0; })()`);
  return g;
};

test('поле Хиггса: вошедшее вещество остаётся внутри; свободный свет пролетает насквозь', () => {
  const g = toField();
  g.ev(`(() => { const S = G.stage, z = S.hg.z[0]; globalThis.__m = [0, 1.2, 2.4, 3.9, 5].map((a, i) => { const o = S.mk(['e', 'u', 'd', 'e', 'u'][i], false, z.x + Math.cos(a) * 3, z.y + Math.sin(a) * 3, a, .3); o.born = 1; o.cd = 1e9; o.v = 2; return o; });
    globalThis.__ph = S.mk('ph', false, z.x + 3, z.y, 0, .3); __ph.born = 1; __ph.cd = 1e9; })()`);
  let out = 0, ph = false;
  for (let k = 0; k < 60 * 8; k++) {
    g.step(1);
    const r = js(g, `(() => { const S = G.stage, z = S.hg.z[0], d = o => Math.hypot(torD(o.x - z.x), torD(o.y - z.y)) - z.r; return { m: __m.filter(o => !o.dead && o.inH).map(d), ph: d(__ph) }; })()`);
    out = Math.max(out, ...r.m); if (r.ph > .5) ph = true;
  }
  assert.ok(out < .25, `дальше края не ушло: ${out.toFixed(2)}`);
  assert.ok(ph, 'свет ушёл');
});

test('поле Хиггса: несёшь частицу наружу — у края она выскакивает из руки и остаётся внутри', () => {
  const g = toField();
  g.ev(`(() => { const S = G.stage; S.en = E_CAP; const o = globalThis.__o = S.mk('e', false, P.x + .4, P.y, 0, .2); o.born = 1; o.cd = 1e9; o.inH = true; mouse.x = G.W / 2; mouse.y = G.H / 2; mouse.has = true; mouse.clicked = true; mouse.down = true; })()`);
  g.step(20);
  assert.ok(g.ev('!!(G.stage.focus && G.stage.focus.cap.includes(__o))'), 'в руке');
  let popped = -1;
  for (let k = 0; k < 60 * 12 && popped < 0; k++) { g.ev('mouse.x = G.W * .95; mouse.y = G.H / 2'); g.step(1); if (!g.ev('!!(G.stage.focus && G.stage.focus.cap.includes(__o))')) popped = k; }
  assert.ok(popped > 0, 'выскочила');
  const d = () => g.ev('(() => { const z = G.stage.hg.z[0]; return Math.hypot(torD(__o.x - z.x), torD(__o.y - z.y)) - z.r; })()');
  assert.ok(Math.abs(d()) < .6, `у самого края: ${d().toFixed(2)}`);
  assert.ok(g.ev(`G.stage.capts.some(c => /держит её внутри/.test(c.txt))`), 'надпись сказала почему');
  g.step(60); assert.ok(g.ev('!__o.dead') && d() < .2, `осталась внутри: ${d().toFixed(2)}`);
});

// ------------------------------------------------------------------ глава «Глюоны»
test('глава «Глюоны»: запас кварков из ударов; чем сильнее удар, тем больше; без запаса глава не кончается и холод не торопит', () => {
  const g = toEp(0, ['ph', 'e', 'u', 'd', 'g', 'mu', 'ta', 'c', 's']);
  g.ev('G.stage.wall.st = 2; G.stage.chap = 6; Cine.clear(); Spot.clear()'); g.step(1);
  assert.equal(g.ev('(G.stage.steps().find(s => s.t === "Набрать кварки") || {}).d'), false);
  const got = k => { const a = g.ev('G.stage.gq.length + G.stage.gqFly.length'); g.ev(`__hit('g', 'g', ${k})`); g.ev('Cine.clear(); Spot.clear()'); g.step(70); return g.ev('G.stage.gq.length + G.stage.gqFly.length') - a; };
  const one = got(1), three = got(3);
  assert.ok(one >= 1 && three > one, `слабый удар ${one}, сильный ${three}`);
  g.step(60 * 20); assert.ok(g.ev('G.stage.ep') === 0, 'запас не полон — ждём');
  for (let k = 0; k < 12 && g.ev('G.stage.gq.length < GQ_N'); k++) got(3);
  assert.equal(g.ev('G.stage.gq.length'), g.ev('GQ_N'), 'лишнего не берёт');
  assert.equal(g.ev('(G.stage.steps().find(s => s.t === "Набрать кварки") || {}).d'), true);
});

// ------------------------------------------------------------------ каскады длиннее
test('«Каскад»: длинная цепочка возвращает клик, короткая нет; больше CS_N кликов не бывает; волна цепочки растёт до DK_RMAX', () => {
  const run = n => {
    const g = toEp(2);
    g.ev(`(() => { const S = G.stage; Object.assign(S.cs, { st: 1, t: 0, n: 0, k: 0, left: 5, q: 0, e: 0 }); S.p = []; S.dk.w = []; S.dk.ch = []; S.dk.cd = 1e9; P.vx = P.vy = 0; mouse.x = G.W / 2; mouse.y = G.H / 2; cam.x = P.x; cam.y = P.y; S.focus = null; S.shotCd = 0;
      for (let i = 0; i < ${n}; i++) { const o = S.mk('mu', false, P.x + i * .55, P.y, 0, .1); o.born = 1; o.v = 0; o.cd = 9; } globalThis.__r = 0; S.snapshot(); })()`);
    for (let k = 0; k < 60 * 9; k++) { g.step(1); g.ev('for (const w of G.stage.dk.w) __r = Math.max(__r, w.r)'); }
    return { left: g.ev('G.stage.cs.left'), n: g.ev('G.stage.cs.n'), r: g.ev('__r'), max: g.ev('DK_RMAX'), r1: g.ev('DK_R') };
  };
  const a = run(16), b = run(5);
  assert.equal(a.n, 16); assert.equal(a.left, 5, 'клик ушёл и вернулся');
  assert.equal(b.n, 5); assert.equal(b.left, 4, 'короткая не возвращает');
  assert.ok(a.r > a.r1 && a.r <= a.r1 * a.max + .001, `волна цепочки: ${a.r}`);
});

// ------------------------------------------------------------------ волны по часам, прорыв — физически
test('волны идут по часам: следующая приходит в срок, даже если прежняя ещё летит', () => {
  const g = toEp(3);
  g.ev(`(() => { const S = G.stage, W = S.wave; W.edu = false; W.cd = .1; W.lv = 3; S.stock = 0; S.stockQ = []; const v = S.waveHard; S.waveHard = function (k) { return { ...v.call(this, k), v: .05 }; }; })()`); // антикварки ползут
  g.step(30); assert.equal(g.ev('G.stage.wave.n'), 1);
  const cd = g.ev('G.stage.wave.cd'); g.step(Math.ceil(60 * cd) + 2);
  assert.equal(g.ev('G.stage.wave.n'), 2, `через ${cd.toFixed(1)} с — вторая`);
  assert.equal(g.ev('G.stage.wave.old.length'), 1); assert.ok(g.ev('G.stage.wave.old[0].list.length > 0 && G.stage.wave.cur.list.length > 0'), 'летят обе');
});

test('прорыв трясёт детектор: чем больше сгорело, тем сильнее и дольше; два прорыва подряд складываются до JOLT_MAX', () => {
  const g = toEp(3);
  const amp = n => js(g, `(() => { const S = G.stage; S.jo = null; S.jolt(${n}); return [S.joltK(), S.jo.T]; })()`);
  const a = amp(1), b = amp(3), c = amp(9);
  assert.ok(b[0] > a[0] && c[0] > b[0], `сила ${a[0]} < ${b[0]} < ${c[0]}`); assert.ok(b[1] > a[1] && c[1] > b[1], 'и дольше');
  assert.ok(g.ev('(() => { const S = G.stage; S.jo = null; S.jolt(3); S.jolt(3); return S.joltK(); })()') > b[0], 'складываются');
  assert.equal(g.ev('(() => { for (let k = 0; k < 9; k++) G.stage.jolt(9); return G.stage.joltK(); })()'), g.ev('JOLT_MAX'));
  g.step(60 * 4); assert.equal(g.ev('G.stage.joltK()'), 0, 'улеглось');
});

// ------------------------------------------------------------------ «Сгусток»
const toBoss = (stock = 12) => {
  const g = toEp(3);
  g.ev(`(() => { const S = G.stage; S.wave.edu = false; S.rs.cp = 1; for (let k = 0; k < AUTO_TRIO; k++) S.addSafe(); S.stockQ = Array.from({ length: ${stock} }, (_, i) => ({ fl: i % 3 === 2 ? 'd' : 'u', col: i % 3 })); S.stock = ${stock}; S.aw.go = true; })()`);
  // плашка у вызова одна: кнопка нажата — волны; здесь они уже позади
  for (let k = 0; k < 60 * 20 && g.ev('G.stage.aw.st') === 0; k++) { g.step(1); g.ev('if (Cine.on) Cine.clear(); if (Spot.on) Spot.clear(); if (Exam.asking) Exam.accept();'); }
  g.ev('(() => { const S = G.stage; S.waveOff(); S.aw.k = AW_N; })()');
  for (let k = 0; k < 60 * 20 && !(g.ev('G.stage.bs.up') >= g.ev('BS_UP')); k++) { g.step(1); g.ev('if (Cine.on) Cine.clear(); if (Spot.on) Spot.clear(); if (Exam.asking) Exam.accept();'); }
  assert.equal(g.ev('G.stage.bs.st'), 1, 'начался');
  return g;
};

test('«Сгусток»: один щит его не гасит — оболочка слетает и отрастает, ядро цело; оболочку сбил — кварки летят в ядро', () => {
  const g = toBoss(12), core = () => g.ev('G.stage.bs.core.length'), c0 = core();
  const strike = () => g.ev(`(() => { const S = G.stage, B = S.bs; B.x = P.x + S.pulseR(); B.y = P.y; B.back = 0; S.shield = 1; S.shieldPulse(); })()`);
  assert.equal(c0, g.ev('BS_HIT.reduce((a, b) => a + b)'));
  g.ev('G.stage.bsShoot()'); assert.equal(g.ev('G.stage.stock'), 12, 'пока есть оболочка, кварк не тратится');
  const open = () => { let k = 0; while (!(g.ev('G.stage.bs.open') > 0) && k++ < 12) strike(); return k; };
  assert.ok(open() >= 2, 'одного удара мало');
  // открыто, а игрок не бьёт — закрылось, и ядро целое
  g.step(60 * (g.ev('BS_OPEN') + .5)); assert.equal(core(), c0); assert.ok(g.ev('G.stage.bs.shell.length') > 0, 'новая оболочка');
  open(); g.ev('G.stage.stock = G.stage.stockQ.length');
  const s0 = g.ev('G.stage.stock'); g.ev('G.stage.bs.cd = 0; G.stage.bsShoot()'); assert.equal(g.ev('G.stage.stock'), s0 - 1);
  g.step(90); assert.equal(core(), c0 - 1, 'кварк погас вместе с антикварком ядра');
});

test('«Сгусток» погашен: вспышка дарит кварки, вызов пройден, уровень кончается', () => {
  const g = toBoss(30);
  g.ev(`(() => { const B = G.stage.bs; B.rd = BS_HIT.length - 1; B.core = ['t']; B.hit = BS_HIT[B.rd] - 1; B.shell = []; B.open = 3; B.x = P.x + 4; B.y = P.y; G.stage.bsShoot(); })()`);
  const s0 = g.ev('G.stage.stock');
  for (let k = 0; k < 60 * 8 && g.ev('G.stage.bs.st') === 1; k++) g.step(1);
  assert.equal(g.ev('G.stage.bs.won'), true); assert.equal(g.ev('G.stage.stock'), s0 + g.ev('BS_GIFT'));
  assert.equal(g.ev(`Exam.lost(G.stage, 'boss')`), false);
  for (let k = 0; k < 60 * 12 && !g.ev('G.stage.advanced'); k++) g.step(1);
  assert.equal(g.ev('G.stage.advanced'), true); assert.equal(!!g.ev('G.stage.failed'), false);
});

test('«Сгусток» не погас за BS_T: вызов не пройден, а игра идёт дальше; пустому детектору подлетают свободные кварки', () => {
  const g = toBoss(0);
  g.ev('G.stage.p = G.stage.p.filter(o => o.anti)'); let free = 0, t = 0;
  for (; t < 60 * (g.ev('BS_T') + 2) && g.ev('G.stage.bs.st') === 1; t += 30) { g.step(30); if (g.ev('Cine.stop || Spot.on')) g.ev('Cine.clear(); Spot.clear()'); free = Math.max(free, g.ev(`G.stage.p.filter(o => !o.dead && !o.anti && SM[o.sp].kind === 'quark').length`)); }
  assert.ok(free > 0, 'есть что собрать');
  assert.equal(g.ev('G.stage.bs.st'), 2); assert.equal(g.ev('G.stage.bs.won'), false); assert.equal(g.ev(`Exam.lost(G.stage, 'boss')`), true);
  for (let k = 0; k < 60 * 12 && !g.ev('G.stage.advanced'); k++) g.step(1);
  assert.equal(g.ev('G.stage.advanced'), true, 'уровень кончается, тупика нет');
});

test('холод пришёл раньше задания: последний вызов всё равно играется, и волны, и сгусток, даже с пустым детектором; потом — «Адроны»', () => {
  const g = toEp(3);
  const r = js(g, `(() => { const S = G.stage; S.stock = 0; S.stockQ = []; let t = 0, aw = 0, bs = 0; while (G.stage === S && !S.advanced && t < 300) { update(1 / 60); t += 1 / 60; aw = Math.max(aw, S.aw.st); bs = Math.max(bs, S.bs.st);
    if (Cine.on) Cine.clear(); if (Spot.on) Spot.clear(); if (Exam.asking) Exam.accept(); } return { t, aw, bs, failed: S.failed, adv: S.advanced }; })()`);
  assert.deepEqual([r.aw, r.bs, r.adv, r.failed], [2, 2, true, true], JSON.stringify(r));
});
