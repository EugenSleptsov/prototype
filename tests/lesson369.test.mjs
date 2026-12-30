// Урок 369 (автор 30.12: «Чини поломки сперва») — подтверждённые поломки двенадцатого ревью (REVIEW_NEON_12.md): новая звезда из пепла не
// тяжелеет от удара, чужой пепел не закрывает места у края, подсказка про ◉ не висит там, где кнопки нет, остов «Сахара» не родится за
// берегом, дуга мелкой волны честная, цена удара в ⚡, а не ступенью, причина у Хиггса своя, подпись щита в кадре, собранное до вызова
// бледное и на столе, фронт, который проскочил, позади, клубок в стороне даёт закон даром.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const PAUSE = 'if (Cine.stop) { Cine.t = 9; Cine.skip(); } if (Spot.on) { Spot.t = 9; Spot.skip(); }';
const js = (g, code) => JSON.parse(g.ev(`JSON.stringify(${code})`));
function level(key, o = {}) {
  const g = loadGame({ seed: 5, ...o }); g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== key) g.ev('advance(); G.trans = 99');
  g.ev('globalThis.S = G.stage; Cine.clear(); Spot.clear()'); return g;
}
/** «Звёзды» снаружи, недра уже были: топливо fuel, масса m */
function star(fuel, m, o) {
  const g = level('stars', o);
  g.ev(`Lore.run = null; for (let i = 0; i < 400; i++) { ${PAUSE} Lore.run = null; tick(1 / 60); }`);
  g.ev(`mouse.has = true; globalThis.still = () => { const [x, y] = W2S(P.x, P.y); mouse.x = x; mouse.y = y; }; globalThis.run = n => { for (let i = 0; i < n; i++) { ${PAUSE} still(); tick(1 / 60); } };
    globalThis.bare = () => { S.gas = []; S.bs = []; S.cd2 = 99; S.hole = null; S.snT = 99; }; S.chap = 4; S.exRes.clu = S.exRes.be = S.exRes.hole = 9; S.la.star = S.la.gas = S.la.mid = S.la.big = true;
    S.fuel = ${fuel - 1}; S.m = ${m}; S.setMu(); S.light(); run(80); if (S.phase === 'core') { S.dive('gas'); run(80); } bare()`);
  return g;
}

test('«Звёзды»: удар по новой звезде из пепла отнимает массу, а не поднимает её до порога, который засчитан прежней', () => {
  for (const [fuel, m] of [[3, 12], [2, 6]]) {
    const g = star(fuel, m); g.ev('S.reborn(); run(5); bare(); S.inv = 0; globalThis.m0 = S.m; S.knock(1, 0, SU_HIT, "удар")');
    assert.ok(g.ev('S.m < m0'), `топливо ${fuel}: ${g.ev('m0')} → ${g.ev('S.m')}`); assert.equal(g.ev('S.ripe()'), false);
  }
  const g = star(2, 9); g.ev('S.inv = 0; S.knock(1, 0, SU_HIT, "удар"); S.inv = 0; S.knock(1, 0, SU_HIT, "удар")'); assert.equal(g.ev('S.m'), 8, 'набранное по-прежнему не отнять');
});

test('«Звёзды»: чужой пепел падает в недра россыпью, места у края свободны; пепел своей звезды возвращается на места', () => {
  const g = star(2, 3); const eat = () => g.ev('for (const q of S.gas) if (q.m) { q.x = P.x; q.y = P.y; q.age = 1; } run(5)');
  g.ev('S.o = []; S.explode(S.star(9, P.x + 60, P.y, 0, 0), S.vs())'); assert.equal(g.ev('S.gas.filter(q => q.m).length'), g.ev('SU_ASH'));
  eat(); assert.deepEqual(js(g, '[S.cnt("6,6") + S.cnt("8,8"), S.kept("6,6") + S.kept("8,8")]'), [6, 0], 'в недрах, но не у края');
  assert.ok(g.ev('S.o.filter(o => o.Z > 2).every(o => { const d = Math.hypot(o.x - S.C.x, o.y - S.C.y); return S.loose(o) && d < S.rim() && d > S.edge(1); })'), 'лежит в кольце водорода');
  // чего хватает, того в пепле нет: на «Сверхновой» готовое не донести даром
  g.ev('S.gas = []; while (S.cnt("6,6") < ST_NEED["6,6"]) S.mk(6, 6, S.C.x, S.C.y); S.explode(S.star(9, P.x + 60, P.y, 0, 0), S.vs())');
  assert.deepEqual(js(g, '[S.gas.filter(q => q.m === "6,6").length, S.gas.filter(q => q.m === "8,8").length]'), [0, 2]);
  g.ev('S.gas = []; while (S.cnt("8,8") < ST_NEED["8,8"]) S.mk(8, 8, S.C.x, S.C.y); S.explode(S.star(9, P.x + 60, P.y, 0, 0), S.vs())');
  assert.equal(g.ev('S.gas.filter(q => q.m).length'), 0); assert.ok(g.ev('S.gas.filter(q => q.rich).length') > 0, 'остаётся густой газ');
  // своя прежняя звезда: ядра — обратно на места
  g.ev('S.o = []; S.gas = []; for (const [z, n] of [[6, 6], [7, 7]]) S.mk(z, n, S.C.x, S.C.y); S.reborn(); run(3)'); eat();
  assert.deepEqual(js(g, '[S.kept("6,6"), S.kept("7,7")]'), [1, 1]);
});

test('«Звёзды» на телефоне: в недрах кнопки ◉ нет, и подсказки про неё тоже; с мышью подсказка есть', () => {
  for (const touch of [false, true]) {
    const g = star(2, 3, { touch }); g.ev('S.dive("core"); run(90)'); assert.equal(g.ev('S.phase'), 'core');
    g.ev(`for (let i = 0; i < 2; i++) { const o = S.mk(6, 6, P.x, P.y); S.stash(o); S.setSlot(o); } S.st.took = 9; globalThis.TL = []; { const t0 = tipLine; tipLine = (t, a) => { TL.push(t); return t0(t, a); }; } for (let i = 0; i < 90; i++) { run(1); render(); }`);
    assert.equal(g.ev('TL.some(t => /золотой дуге/.test(t))'), !touch, touch ? 'телефон' : 'мышь'); assert.equal(g.ev('TL.some(t => t.includes("◉"))'), false);
  }
});

test('«Органика»: остов «Сахара» у буквы на берегу рождается в воде и смотрит дугой на неё', () => {
  const g = level('organics'); g.ev(`S.chap = 2; S.res.add('sugar')`);
  const r = js(g, `(() => { let out = 0, off = 0; for (let i = 0; i < 200; i++) { const R = S.poolR(), q = i * .7; S.n = []; const b = S.addPart('b', 'A', S.C.x + Math.cos(q) * (R - .6), S.C.y + Math.sin(q) * (R - .6)); b.thrown = 9; S.autoSugar();
    const s = S.n.find(o => o.k === 's'); if (Math.hypot(s.x - S.C.x, s.y - S.C.y) > R - O_ICE_B) out++; if (Math.hypot(s.x + Math.cos(s.a) * O_SUGAR_D - b.x, s.y + Math.sin(s.a) * O_SUGAR_D - b.y) > .01) off++; } return { out, off }; })()`);
  assert.deepEqual(r, { out: 0, off: 0 });
});

test('«Частицы»: в бою со сгустком дуга обещает столько антикварков, сколько летит', () => {
  const g = loadGame({ seed: 5 }); g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev(`globalThis.S = G.stage; Cine.clear(); Spot.clear(); S.ep = 3; S.wave = { lv: 9, n: 3, cd: .5, dir: 1, dir2: null, hv: [], cur: null, old: [], miss: 0, edu: false }; globalThis.cnt = () => { let n = 0; const q0 = quark; quark = (...a) => { if (a[2] === 6.5) n++; return q0(...a); }; S.drawPlayer(1); quark = q0; return n; }`);
  assert.equal(g.ev('S.waveWarn()'), true);
  assert.equal(g.ev('cnt()'), g.ev('S.waveHard(9).n'), 'обычная волна');
  for (const rd of [0, 1, 2]) { g.ev(`S.bs.st = 1; S.bs.rd = ${rd}`); assert.equal(g.ev('cnt()'), g.ev(`BS_WN[${rd}]`), `заход ${rd + 1}`); }
});

test('«Частицы»: сорвавшийся удар называет цену в ⚡; Хиггс ждёт холода, а не самого себя; подпись щита в кадре', () => {
  const g = loadGame({ seed: 5 }); g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light); g.ev('globalThis.S = G.stage; Cine.clear(); Spot.clear()');
  assert.equal(g.ev('LV_COST.join()'), '0,1,2,3,5');
  g.ev(`globalThis.F = []; globalThis.wh = S.whySpot; S.whySpot = () => false; { const f = S.float; S.float = function (x, y, t, ...a) { F.push(t); return f.call(this, x, y, t, ...a); }; }`);
  g.ev(`S.p = []; { const a = S.mk('ph', false, P.x, P.y), b = S.mk('ph', false, P.x + .1, P.y); for (const k of ['e', 'mu']) Codex.see(k); const pc = S.pickCell; S.pickCell = () => ({ c: 'e', k: 1, why: 'τ: сначала μ' }); a.lv = b.lv = 4; a.lvAt = b.lvAt = S.t; S.collide(a, b, false); S.pickCell = pc; }`);
  assert.ok(g.ev(`F.some(t => t.startsWith('5 ⚡ → 1 ⚡'))`), g.ev('F.join("|")'));
  g.ev('S.whySpot = wh; globalThis.C = []; S.caption = (at, t) => { C.push(t); return true; }; S.whySpot("H: пока слишком жарко", 0, 0); S.whySpot("W⁺W⁻: после Хиггса", 0, 0)');
  assert.match(g.ev('C[0]'), /^H пока не родится: Вселенная ещё слишком горячая/); assert.match(g.ev('C[1]'), /только после поля Хиггса/);
  assert.doesNotMatch(g.ev('smRecipe("H", true)'), /Хиггса/); assert.match(g.ev('smRecipe("W", true)'), /после поля Хиггса/);
  for (const [w, h] of [[1280, 720], [844, 390], [390, 844]]) for (const done of [true, false]) {
    g.ev(`G.W = ${w}; G.H = ${h}; S.epDone = ${done}; S.cs.st = 1; S.sh.lv = ${done ? 4 : 3}; S.sh.n = SH_NEED[2]; S.rs.det = 2; globalThis.L = []; { const l0 = label; label = (t, x, y, ...a) => { if (String(t).startsWith('щит')) L.push(y); return l0(t, x, y, ...a); }; S.drawSh(G.W / 2, G.H / 2, 1); label = l0; }`);
    assert.equal(g.ev('L.length'), 1); assert.ok(g.ev('L[0] <= G.H - 52'), `${w}×${h}: ${g.ev('L[0]')}`);
  }
});

test('«Молекулы»: кусок, собранный до вызова, бледный и на столе, с подписью; новый такой же — нет', () => {
  const g = loadGame({ seed: 3 }); g.ev('G.started = true; jumpTo(5); G.trans = 99; Cine.clear(); Spot.clear(); globalThis.T = Table; T.chap = 3; T.bench = [{ p: tbMk(["O", "H"], [[0, 1, 1]]), star: 0, x: .5, y: .5 }]; T.slots = T.slots.map(() => null)');
  g.ev(`globalThis.see = () => { const A = [], L = [], d = T.drawPiece, l0 = label; T.drawPiece = function (p, F, a, o) { if (o && o.big) A.push(a); return d.call(this, p, F, a, o); }; label = (t, ...a) => { L.push(String(t)); return l0(t, ...a); }; T.drawPlayer(1); T.drawPiece = d; label = l0; return JSON.stringify({ a: A[0], t: L.some(t => t.includes('собрано до вызова')) }); }`);
  assert.deepEqual(JSON.parse(g.ev('see()')), { a: 1, t: false }, 'вызова нет');
  g.ev('T.oldMark(); T.exRun = { k: "crown", t: 0, s: 0, n: 0, m: 0 }'); assert.deepEqual(JSON.parse(g.ev('see()')), { a: .35, t: true });
  g.ev('T.glyOld = {}'); assert.deepEqual(JSON.parse(g.ev('see()')), { a: 1, t: false }, 'собран в вызове');
});

test('«Атомы»: пролетел навстречу фронту — он позади, а не в круге от тебя, и полосы за местом его выхода нет', () => {
  for (const hor of [true, false]) {
    const g = level('atoms'); g.ev(`for (const k of ['Горячий фронт', 'Электронное облако', 'Жёсткий УФ']) Known.add(Spot.key(k)); for (let i = 0; i < 120; i++) { ${PAUSE} if (Exam.asking) Exam.accept(); tick(1 / 60); }`);
    g.ev(`S.chap = 2; S.chapAt = G.T; S.chPend = false; S.tickChapter = () => {}; S.ions = []; S.el = []; S.ph = []; S.clouds = []; S.vort = []; S.fe = []; S.frs = []; S.bk.n = 0; P.vx = P.vy = 0; S.frT = 0; S.tickFront(1 / 60); S.frs = [S.frs[0]]; globalThis.F = S.frs[0]; F.ux = ${hor ? 1 : 0}; F.uy = ${hor ? 0 : 1}`);
    g.ev(`globalThis.back = []; globalThis.pa = 0; for (let k = 0; k < 60 * 12 && !pa; k++) { S.tickFront(1 / 60); if (F.t <= A_FR_WARN) { k--; continue; } P.${hor ? 'x' : 'y'} -= BK_SPD / 60; S.bk.x = P.x; S.bk.y = P.y; back.push(S.frBack(F, P.x, P.y)); if (F.past) pa = k / 60; }`);
    assert.ok(g.ev('pa') > 0 && g.ev('pa') < 3, `миновал за ${g.ev('pa')} с`); assert.ok(g.ev('back.every((b, i) => !i || b > back[i - 1])'), 'без скачка');
    assert.equal(g.ev(`S.hotAt(F.x - F.ux * (F.D + 1), F.y - F.uy * (F.D + 1))`), false, 'за местом выхода не жжёт');
  }
});

test('«Адроны» → «Ядра»: один большой клубок в стороне — один закон даром, два и три — два', () => {
  assert.deepEqual([0, 1, 2, 3].map(k => loadGame().ev(`Math.min(2, Math.floor(TG_HANDS * ${k} / EV_GIFTN))`)), [0, 1, 2, 2]);
});
