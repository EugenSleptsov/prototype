// Остальное по таблицам §2 REVIEW_NEON_6 (§4 п. 13): «Частицы» №7, №10–12 и «Адроны» №10–11 (урок 139); «Ядра» №8, «Звёзды» №1, №4, №9 (урок 140).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { strings } from './jsstrings.mjs';
import { loadGame, PREP } from './harness.mjs';

const toStage = (key, seed = 3) => {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  for (let i = 0; i < 9 && g.ev('G.stage.key') !== key; i++) g.ev('advance(); G.trans = 99');
  g.step(120); g.ev('Cine.clear(); Spot.clear()');
  return g;
};
const front = () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump(.9)); g.ev(PREP.light);
  g.ev(`(() => { ['ph', 'e', 'u', 'd', 'g', 'H', 'W', 'Z'].forEach(k => Codex.see(k)); const S = G.stage;
    S.startEpoch(1); S.higT = 99; S.hig = 1; S.learn.pair2 = true; S.T = EPOCHS[1].startT; S.epT = 9; Cine.clear(); Spot.clear(); Beat.clear(); S.chap = 7.5; })()`);
  g.step(2); g.ev('Cine.clear(); Spot.clear()'); g.step(2); g.ev('Spot.clear()');
  assert.equal(g.ev('G.stage.frt.st'), 1);
  return g;
};

test('«Фронт»: пара впереди фронта не в счёт, застуженная фронтом — в счёт', () => {
  const g = front();
  const r = JSON.parse(g.ev(`(() => { const S = G.stage, F = S.frt; F.nx = 1; F.ny = 0; F.ox = 0; F.oy = 0; F.s = -5; const out = [];
    for (const [x, frz] of [[3, false], [3, true], [-8, false]]) { const a = S.mk('e', false, x, 0, 0, 3), b = S.mk('e', true, x, 0, Math.PI, 3); a.born = b.born = 1; a.frz = b.frz = frz; const n = F.n; S.smash(a, b); out.push(F.n - n); }
    return JSON.stringify(out); })()`));
  assert.deepEqual(r, [0, 1, 1], 'впереди фронта — нет; застуженная — да; за фронтом — да');
});

test('«Фронт»: его пары не гаснут сами и «Генерация e» их не сводит', () => {
  const g = front();
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; S.p.length = 0; Codex.auto.add('e'); const mk2 = frz => { const a = S.mk('e', false, 6, 6, 0, .2), b = S.mk('e', true, 6.2, 6, Math.PI, .2); for (const o of [a, b]) { o.born = 2; o.cd = 0; o.mine = 0; o.frz = frz; } return [a, b]; };
    const out = []; for (const frz of [true, false]) { const [a, b] = mk2(frz); S.annihilateMet(); out.push(!!(a.dead || b.dead)); S.p.length = 0; } return JSON.stringify(out); })()`));
  assert.deepEqual(r, [false, true], 'застуженные ждут игрока, прочие гаснут как прежде');
});

test('итог финала не проматывает счётчик назад: искры только у новых ✦', () => {
  const g = front();
  const r = JSON.parse(g.ev(`(() => { const S = G.stage, F = S.frt; Fly.of = S; Fly.seen = G.T; Fly.lag = 0; Fly.q = []; F.n = 30; F.t = FR_T; S.endFrt(); return JSON.stringify({ lag: Fly.lag, said: S.floats.some(f => /^Фронт: .*\\+30 ✦/.test(f.txt)) }); })()`));
  assert.deepEqual(r, { lag: 0, said: true });
  const h = toStage('quarks');
  const s = JSON.parse(h.ev(`(() => { const S = G.stage; Fly.of = S; Fly.seen = G.T; Fly.lag = 0; Fly.q = []; S.sr.st = 1; S.sr.n = 20; S.endSr(); return JSON.stringify({ lag: Fly.lag, said: S.floats.some(f => /^Серия: .*\\+20 ✦/.test(f.txt)) }); })()`));
  assert.deepEqual(s, { lag: 0, said: true });
});

test('новый забег: вспышка ⚡ сброшена; завёрнутый мир переносит и возмущения', () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start);
  assert.equal(g.ev('G.stage.enGain = 5; G.stage.enter(); G.stage.enGain'), -9);
  assert.equal(g.ev('(() => { const S = G.stage; S.perts = [{ z: {}, sp: "ph", x: cam.x + 300, y: cam.y, t: 0 }]; S.wrap(50); return Math.abs(S.perts[0].x - cam.x) <= 50; })()'), true);
});

test('«Адроны»: свой кварк из «Частиц», ушедший в белое финала, возвращается своим; чужой — чужим', () => {
  const g = toStage('quarks');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; S.o.length = 0; S.finBack = []; S.sr.st = 1; S.sr.n = 1;
    const o = S.mk([{ col: 0, fl: 'u', anti: false, own: true }, { col: 1, fl: 'u', anti: false }, { col: 2, fl: 'd', anti: false, w: true }], S.C.x, S.C.y); o.mine = true; o.gone = 1;
    S.endSr(); return JSON.stringify(S.o.map(b => [b.m[0].col, !!b.mine]).sort()); })()`));
  assert.deepEqual(r, [[0, true], [1, false]]);
});

test('«Адроны»: свой кварк помнит себя через слияние и разбитую пару', () => {
  const g = toStage('quarks');
  assert.ok(g.ev('G.stage.o.every(o => !o.mine || o.m.length > 1 || !!o.m[0].own || o.byHand)'), 'кварки из «Частиц» — own');
  const r = g.ev(`(() => { const S = G.stage; S.o.length = 0; const a = S.mk([{ col: 0, fl: 'u', anti: false, own: true }], S.C.x, S.C.y, 1, 0), b = S.mk([{ col: 1, fl: 'd', anti: false }], S.C.x + .3, S.C.y);
    a.age = b.age = 9; const p = S.collide(a, b, 'hand'); const k1 = p.m.filter(q => q.own).length; for (const q of p.m) { q.x = p.x; q.y = p.y; } S.split(p, 1, 0); return [k1, S.o.filter(o => !o.dead && o.m[0].own).length].join(); })()`);
  assert.equal(r, '1,1');
});

test('«Адроны»: призрак говорит о той паре, на которую показывает', () => {
  const g = toStage('quarks');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; S.o.length = 0; S.handN = 0; S.finBack = []; cam.x = S.C.x; cam.y = S.C.y; const P2 = (cols, dx) => { const o = S.mk(cols.map(col => ({ col, fl: 'u', anti: false })), S.C.x + dx, S.C.y); o.age = 9; return o; };
    const q = c => { const o = S.mk([{ col: c, fl: 'd', anti: false }], S.C.x, S.C.y + 2); o.age = 9; return o; };
    const p1 = P2([0, 1], 1), q2 = q(2); Pin.m = {}; const said = []; const old = tipLine; globalThis.__said = said; tipLine = t => said.push(t); Hint.cur = null;
    S.drawShow(1); const p2 = P2([1, 2], .2); q(0); S.drawShow(1); tipLine = old; return JSON.stringify(said); })()`));
  assert.equal(r.length, 2); assert.equal(r[0], r[1], r.join(' | '));
});

test('«Адроны»: отпущенная струна рисуется, пока тянет; заказ подписан и когда над плазмой нет места', () => {
  const g = toStage('quarks');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; S.o.length = 0; const mk = (c, dx) => { const o = S.mk([{ col: c, fl: 'u', anti: false }], S.C.x + dx, S.C.y); o.age = 9; return o; };
    let tubes = 0; const t0 = S.tube; S.tube = (...a) => { tubes++; }; S.reel = { a: mk(0, 0), b: mk(1, 1), t: REEL_T }; S.drawReel(1); S.reel = null; S.drawReel(1); S.tube = t0;
    S.or.st = 1; S.or.want = 'p'; S.or.t = 1; S.sr.st = 2; cam.x = S.C.x; cam.y = S.C.y; cam.z = 60; const said = []; const old = tag; tag = (t, x, y) => said.push([t, y]); S.drawFin(1); tag = old;
    return JSON.stringify({ tubes, said: said.map(([t, y]) => [/^заказ:/.test(t), y > 60 && y < G.H / 2]) }); })()`));
  assert.deepEqual(r, { tubes: 1, said: [[true, true]] });
});

// ---------- «Ядра», «Звёзды» (урок 140) ----------
test('«Ядра»: показ рогатки — только у нейтрона на экране', () => {
  const g = toStage('nuclei');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; S.sl.shots = 0; Pin.m = {}; S.o.length = 0; const n = S.mk(0, 1, cam.x + 400, cam.y), p = S.mk(1, 0, cam.x + 1, cam.y); n.age = p.age = 1;
    const said = [], old = tipLine; tipLine = t => said.push(t); S.drawHint(1); const far = said.length; n.x = cam.x - 1; Pin.m = {}; S.drawHint(1); tipLine = old; return JSON.stringify([far, said.length]); })()`));
  assert.deepEqual(r, [0, 1]);
});

test('³¹P и ³²S не стена: плотнее ¹⁶O, но крупнее; лёгкие ядра прежние', () => {
  const g = toStage('stars');
  const r = JSON.parse(g.ev(`JSON.stringify([[2, 2], [8, 8], [15, 16], [16, 16]].map(([Z, N]) => +G.stage.mk(Z, N, 0, 0).rad.toFixed(2)))`));
  assert.deepEqual(r.slice(0, 2), [1.37, 2.53]);
  assert.ok(r[2] > 2.53 && r[2] < 3 && r[3] > r[2] && r[3] < 3, r.join());
});

test('«Звёзды»: пепел прошлой звезды весь в недрах, протоны и гелий рядом с ним есть; доля гелия тора не обнуляется', () => {
  const g = toStage('stars');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; S.starN = 1; S.heP = .25; S.gas = []; const at = (d, m) => { const a = Math.random() * TAU, q = S.puff(P.x + Math.cos(a) * d, P.y + Math.sin(a) * d, 0, 0, 1); if (m) q.m = m; S.gas.push(q); };
    for (let i = 0; i < 30; i++) at(1 + Math.random(), '6,6'); const [hw] = halfView(refZ()); const q = S.puff(cam.x + hw * .9, cam.y, 0, 0, 1); q.m = '15,16'; S.gas.push(q);
    P.x = cam.x; P.y = cam.y; for (let i = 0; i < 12; i++) at(1, null); S.ignite(P.x, P.y, .5);
    const c = k => S.o.filter(o => nkey(o) === k).length; return JSON.stringify({ C: c('6,6'), P: c('15,16'), light: Math.min(12, S.o.filter(o => o.Z <= 2 && Math.hypot(o.x - S.C.x, o.y - S.C.y) < ST_CORE * 1.2).length), he0: S.he0 > 0 }); })()`));
  assert.deepEqual(r, { C: 30, P: 1, light: 12, he0: true });
});

test('«Звёзды»: цель одними словами — C, N, O, P', () => {
  const g = toStage('stars');
  g.ev('G.stage.phase = "core"');
  assert.match(g.ev('G.stage.steps()[6].h'), /^C, N, O, P нужны жизни/);
  const src = readFileSync(new URL('../js/s_stars.js', import.meta.url), 'utf8');
  const L = strings(src).map(x => x.s).filter(s => /C, N, O(?!, P)/.test(s));
  assert.deepEqual(L, []);
});
