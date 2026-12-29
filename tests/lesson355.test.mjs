// Урок 355 (автор 29.12: «Давай все поправим что можно и пусть неон еще раз посмотрит»): поломки и обходы вызовов, которые нашёл
// второй проход neon (REVIEW_NEON_11.md §1). «Волна» стоя и на полосе — в atoms_flow, «Барьер» — в nuclei_evo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function lvl(/** @type {string} */ key, seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== key) g.ev('advance(); G.trans = 99');
  g.ev('Cine.clear(); Spot.clear(); globalThis.S = G.stage'); g.step(3); return g;
}
/** «Ядра»: ты — ядро k, вокруг пусто */
function nuc(/** @type {string} */ k) {
  const g = lvl('nuclei');
  g.ev(`S.chap = 3; S.tickChapter = () => {}; S.Tv = 1; S.pick('1,0'); S.become(${k}); S.inv = 0; S.E = 100; P.vx = P.vy = 0; S.o = [S.me]; S.g = []; S.es = []; S.cl = []; S.wells = []; S.repeat = () => {}; globalThis.LIGHT = Evo.light; S.light = () => {}; Cine.clear(); Spot.clear(); mouse.idle = true;
    globalThis.put = (Z, N, dx) => { const o = S.mk(Z, N, P.x + dx, P.y); o.age = 2; return o; }`);
  return g;
}

test('«Ядра»: бесплатный рывок с разгона тебя не разбивает, закон «Туннель» и мюон хрупче не делают', () => {
  const m = (/** @type {string} */ how) => { const g = nuc('1, 1'); g.ev(how); return g.ev('S.vMax(S.me, put(1, 0, 2))'); };
  const base = m(''); assert.ok(base > 15 && base < 25, 'предел ²H: ' + base);
  assert.equal(m(`S.laws.add('tun')`), base); assert.equal(m('S.mu = { t: 9 }'), base);
  assert.equal(m('S.sd = true'), Infinity, 'рывок с разгона'); assert.equal(m('S.sl = 1; S.ch = { t: 0 }'), Infinity, 'и на прицеле тоже');
  const hit = (/** @type {boolean} */ sd) => { const g = nuc('1, 1'); g.ev(`S.sd = ${sd}; put(0, 1, 2); S.meet(S.o[S.o.length - 1], 40)`); return g.ev('S.kMe()'); };
  assert.notEqual(hit(false), '1,2', 'обычный удар на 40 разбивает'); assert.equal(hit(true), '1,2', 'рывок с разгона сливает');
});

test('«Гроза»: луч волны у края тора гаснет, на вытянутом экране стоящего в просвете не бьёт', () => {
  for (const [w, h] of [[2100, 900], [900, 2100]]) {
    const g = nuc('1, 1');
    const hits = g.ev(`(() => { G.W = ${w}; G.H = ${h}; S.light = LIGHT; S.chap = 2.5; S.startFin('storm'); Spot.clear(); S.g = []; let hits = 0, t = 0; const H = S.waveHit; S.waveHit = function (g) { hits++; H.call(this, g); };
      while (S.fin && t < 40) { t += 1 / 60; if (Cine.on) Cine.clear(); if (Spot.on) Spot.clear(); S.E = 100; const w = S.waves.find(w => !w.dead && w.t < w.R / EV_GV + .4);
        if (w) { P.x = w.x - Math.sin(w.a) * w.gap; P.y = w.y + Math.cos(w.a) * w.gap; P.vx = P.vy = 0; } tick(1 / 60); } return hits; })()`);
    assert.equal(hits, 0, `${w}×${h}`);
  }
});

test('лавка: действие шага (now) видно сразу, прочие кнопки ждут Shop.LATE — через рисунок лавки, как в игре', () => {
  const g = loadGame({ seed: 3 }); g.ev(PREP.start); g.ev('jumpTo(7); G.trans = 99; Cine.clear(); Spot.clear(); G.prev = null');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage, B = ['boom', 'x'].map(k => ({ dataset: { k }, style: {} })), el = { style: {}, innerHTML: '', querySelectorAll: () => B };
    S.shopItems = () => [{ k: 'boom', ic: '✸', name: 'Действие', about: '', c: 0, now: true }, { k: 'x', ic: '?', name: 'x', about: '', c: 0 }];
    const see = () => { Shop.render(S, el); Shop.tick(el); return B.map(b => b.style.display !== 'none'); }; const a = see(); G.T += Shop.LATE + 1; return JSON.stringify([a, see()]); })()`));
  assert.deepEqual(r, [[true, false], [true, true]]);
});

test('«с прошлого уровня +N ✦» — только там, где ✦ видно и на прошлом уровне, и на этом; из «Звёзд» ✦ не приходят вовсе (урок 362)', () => {
  const say = (/** @type {number} */ from) => { const g = loadGame({ seed: 3 }); g.ev(PREP.start); g.ev(`jumpTo(${from}); G.trans = 99; Cine.clear(); Spot.clear(); G.stage.kn = 900; globalThis.FL = []; for (const s of STAGES) if (s.float) { const f = s.float; s.float = function (x, y, t, ...a) { FL.push(String(t)); return f.call(this, x, y, t, ...a); }; } advance(); G.trans = 99`);
    g.play(60 * 6); return g.ev(`FL.some(t => /прошлого уровня/.test(t))`); };
  assert.equal(say(2), false, '«Звёзды» без ✦'); assert.equal(say(3), false, 'из «Звёзд» нести нечего: их ✦ не видно'); assert.equal(say(4), true, 'из «Атомов» в «Молекулы» — видно (урок 362)');
  const g = loadGame({ seed: 3 }); g.ev(PREP.start); g.ev('jumpTo(3); G.trans = 99; G.stage.kn = 900; G.stage.doneAt = 0; advance(); G.trans = 99'); g.play(120); assert.ok(g.ev('Atoms.bal()') < 20, 'лавка «Атомов» не открыта даром');
  assert.equal(say(1), true, 'из «Адронов» в «Ядра» — видно');
});

test('«Молекулы»: в «Мастерской» куски, собранные до вызова, не в счёт; отдельные атомы — в счёт', () => {
  const g = loadGame({ seed: 3 }); g.ev(`G.started = true; jumpTo(5); G.trans = 99; Cine.clear(); Spot.clear()`);
  const go = (/** @type {number} */ n) => { for (let k = 0; k < n; k++) g.ev('if (Cine.stop) Cine.skip(); if (Spot.on) { Spot.t = 1; Spot.skip(); } if (Exam.asking) Exam.accept(); tick(1 / 60)'); };
  go(400);
  g.ev(`(() => { const S = Table; globalThis.tie = (a, b) => { const f = p => p.el.findIndex((_, i) => tbFree(p, i) > 0), i = S.slots.findIndex(q => q && q.p.k === a.k), j = S.slots.findIndex((q, n) => q && n !== i && q.p.k === b.k); S.join(i, f(a), j, f(b), 0, 0); };
    const p = tbComp('CH₃OH'), k = p.b.findIndex((b, i) => b[2] === 1 && tbCut(p, i).length === 2 && tbCut(p, i).some(x => x.el.length === 1)); [globalThis.PA, globalThis.PB] = tbCut(p, k);
    for (let i = 0; i < S.slots.length; i++) S.slots[i] = null; S.putN(PA, 1, 0, 0); S.putN(PB, 1, 0, 1); Object.assign(S.gl, { water: 'руками', ch4: 'руками', multi: 'руками' }); })()`);
  for (let i = 0; i < 90 && !g.ev(`!!(Table.exRun && Table.exRun.k === 'shop')`); i++) go(60);
  assert.equal(g.ev('Table.exRun && Table.exRun.k'), 'shop');
  g.ev('for (const p of [PA, PB]) if (!Table.slots.some(q => q && q.p.k === p.k)) Table.putN(p, 1, 0, Table.slots.findIndex(q => !q)); tie(PA, PB)');
  assert.equal(g.ev('Table.exRun.s'), 0, 'из заготовки — ноль');
  g.ev(`(() => { const S = Table, O = tbMk(['O'], []), H = tbMk(['H'], []); for (let i = 0; i < S.slots.length; i++) S.slots[i] = null; S.glyOld = {}; S.putN(O, 1, 0, 0); S.putN(H, 2, 0, 1); tie(O, H); const oh = S.slots.find(q => q && q.p.el.length === 2).p; tie(oh, H); })()`);
  assert.equal(g.ev('Table.exRun.s'), 1, 'вода из отдельных атомов — очко');
});

test('«Звёзды»: в «Сверхновой» +1 виден и за ядро, которое звезде не нужно; звезда заново — плашка ждёт с новых часов', () => {
  const g = lvl('stars');
  const n = g.ev(`(() => { S.seen.add('6,7'); globalThis.FL = []; const f = S.float; S.float = function (x, y, t, ...a) { FL.push(String(t)); return f.call(this, x, y, t, ...a); }; S.gain(S.mk(6, 7, P.x, P.y), 'hand', 1); return FL.join('|'); })()`);
  assert.match(n, /¹³C \+1/);
  assert.match(g.ev('S.reborn.toString()'), /Exam\.ask\.t0 = G\.T/);
});

test('«Атомы»: с почти полным лукошком сеть золотой не притворяется — считает только то, что влезет', () => {
  const g = lvl('atoms');
  assert.equal(g.ev('S.bk.n = BK_CAP - 2; S.el = S.el.filter(e => e.fly === undefined); S.room()'), 2);
  assert.equal(g.ev('S.bk.n = BK_CAP; S.room()'), 0);
});

test('«Мир РНК»: в нить своей первой семьи можно пересесть, копии прежнего вида отпущены; пустой лёд — кривой старт', () => {
  const g = loadGame({ seed: 5 }); g.ev(PREP.start); g.ev('jumpTo(7); G.trans = 99; Cine.clear(); Spot.clear(); G.prev = null');
  g.play(30); g.ev('if (G.stage.choice) G.stage.pick("G"); Cine.clear(); Spot.clear()');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage, m = S.me; S.chap = 4; S.warm = false; const set = L => { m.s = [...L]; m.kr = m.s.map(() => false); m.md = m.s.map(() => null); m.p = m.s.map((_, i) => [P.x - i * RV_D, P.y]); m.pr = S.props(m); m.hp = m.pr.hp; m.fed = 1; };
    set('GACA'); S.found(); const a = S.spCur; set('GGCC'); S.found(); const b = S.spCur; S.c = [m];
    const old = S.mkC('kin', [...'GGCC'], [false, false, false, false], P.x + 9, P.y, 0); old.sp = b; const k = S.mkC('wild', [...'GACA'], [false, false, false, false], P.x + 4, P.y + 1, 0); k.sp = -1;
    const other = S.mkC('wild', [...'UUUU'], [false, false, false, false], P.x + 4, P.y - 3, 0); const can = [S.exKin(k), S.exKin(other)]; S.switchTo(k); return JSON.stringify({ can, me: S.me === k, sp: S.spCur === a && a !== b, freed: old.k }); })()`));
  assert.deepEqual(r, { can: [true, false], me: true, sp: true, freed: 'wild' });
  g.ev('G.stage.enter({ frozen: { nt: { A: 0, U: 0, G: 0, C: 0 }, cr: { A: 0, U: 0, G: 0, C: 0 }, b: { A: 3 }, s: 2, done: 0 } })');
  assert.equal(g.ev('G.stage.crookStart'), true, 'ни одного нуклеотида — «Органика» впустую');
});

test('«Частицы»: у пары W⁺W⁻ на круге заряда написано, что даёт W', () => {
  const g = loadGame(); assert.ok(g.ev(`giftSay('W')`)); assert.equal(g.ev(`giftSay('WW')`), '');
  assert.ok(g.ev(`Object.values(Particles).some(f => typeof f === 'function' && String(f).includes('label(giftSay(gk)'))`), 'подпись берёт силу W, а не клетки WW');
});
