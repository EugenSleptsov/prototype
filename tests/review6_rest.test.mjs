// Остальное по таблицам §2 REVIEW_NEON_6 (§4 п. 13): «Частицы» №7, №10–12 и «Адроны» №10–11 (урок 139); «Ядра» №8, «Звёзды» №1, №4, №9 (урок 140); «Атомы» №3, №9–12, «Молекулы» №4, №7, №8, №11 (урок 141).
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

// ---------- «Атомы» (урок 141) ----------
test('«Атомы»: после первой горсти «Рекомбинация» — первая в лавке: «клавиша 1» шага 3 покупает её', () => {
  const g = toStage('atoms');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; S.seenN = new Set(); S.st.throws = 1; S.st.scoop = 1; S.caps.hand = 1; S.kn = S.spent + 40; const k = S.shopItems()[0].k; S.buy(0); return JSON.stringify([k, S.rs.rec, S.up.cap]); })()`));
  assert.deepEqual(r, ['rec', 1, 0]);
});

test('«Атомы»: облако на виду доливает по электрону раз в CLOUD_REF с, а не всё разом', () => {
  const g = toStage('atoms');
  g.ev(`(() => { const S = G.stage; S.ions = []; S.el = []; S.waveAt = 1e9; const c = globalThis.__c = S.clouds[0]; S.clouds = [c]; S.cloudT = 1e9; c.x = P.x + 3; c.y = P.y; c.res = 40; c.full = false; S.vort = []; })()`);
  g.step(2);
  assert.equal(g.ev('G.stage.cloudLive(__c)'), g.ev('CLOUD_LIVE'));
  g.ev('for (const e of G.stage.el) if (e.cl) e.dead = true'); g.step(60);
  const n = g.ev('G.stage.cloudLive(__c)');
  assert.ok(n >= 2 && n <= 4, `за секунду долилось ${n}`);
});

test('«Атомы»: касание короче кадра — горсть, и ровно одна', () => {
  const g = toStage('atoms');
  g.ev('globalThis.__p = 0; { const S = G.stage, p = S.pour; S.pour = function () { __p++; return p.call(this); }; } mouse.down = false; mouse.clicked = true');
  g.step(5);
  assert.equal(g.ev('__p'), 1);
  g.ev('mouse.down = true; mouse.clicked = true'); g.step(3); g.ev('mouse.down = false'); g.step(5);
  assert.equal(g.ev('__p'), 2, 'обычный клик — одна горсть');
});

test('«Атомы»: далеко от своей туманности — стрелка назад; рядом её нет', () => {
  const g = toStage('atoms');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage, out = [], old = edgeArrows; edgeArrows = L => { for (const a of L) out.push(a[2]); }; P.x = S.zc.x; P.y = S.zc.y; S.drawHunt(1); const near = out.includes('твоя туманность'); P.x += 60; S.drawHunt(1); edgeArrows = old; return JSON.stringify([near, out.includes('твоя туманность')]); })()`));
  assert.deepEqual(r, [false, true]);
});

// ---------- «Молекулы» (урок 141) ----------
const mols = () => {
  const g = toStage('molecules');
  g.ev(`G.stage.tide = () => {}; G.stage.autoChem = () => {}; for (const m of G.stage.m) m.dead = true; G.stage.m = [];
  globalThis.__join = (A, ia, B, ib, n = 1) => { const S = G.stage; for (let a = 0; a < A.atoms[ia].b.length; a++) if (A.atoms[ia].b[a] < 0) for (let b = 0; b < B.atoms[ib].b.length; b++) if (B.atoms[ib].b[b] < 0) if (S.bond(A, ia, a, B, ib, b, 'hand', n)) return A.dead ? B : A; return null; }`);
  return g;
};

test('«Молекулы»: лавка — сперва то, чего ждёт шаг, потом открытое последним, водород в конце', () => {
  const g = mols();
  g.ev(`G.stage.found = ['H₂', 'H₂O', 'NH₃', 'CH₄', 'H₂O₂', 'CH₃OH', 'CO₂', 'HPO₃']; G.stage.res = new Set(); G.stage.soupList = []`);
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(G.stage.shopItems().map(x => x.f))')), ['HPO₃', 'CO₂', 'CH₃OH', 'H₂O₂']);
});

test('«Молекулы»: неустойчивое — срок у каждого куска, в руке вдвое медленнее, ставшее устойчивым срок теряет', () => {
  const g = mols();
  // подменённая unstable: правило «что неустойчиво» — свои тесты, тут — сроки
  g.ev(`(() => { const S = G.stage, M = globalThis.__m = [0, 1].map(k => { const m = S.newMol('O', P.x + 60 * k, P.y); m.age = 2; m.atoms.push({ ...m.atoms[0], b: [-1, -1] }, { ...m.atoms[0], b: [-1, -1] }); m.atoms.forEach((a, i) => { a.lx = i * 4; }); m.wp = m.atoms.map((_, i) => S.wpos(m, i)); return m; }); globalThis.__un = true; S.unstable = () => __un; })()`);
  g.step(2);
  assert.ok(g.ev('__m.every(m => m.unst > G.stage.t)'), 'срок пошёл без слияния — обрезок не бессмертен');
  g.ev('__un = false'); g.step(2);
  assert.ok(g.ev('__m.every(m => m.unst == null)'), 'устойчивым — без срока');
  g.ev('__un = true; G.stage.sl.held = __m[0]; G.stage.sl.p0 = [__m[0].x, __m[0].y]; G.stage.sl.was = true; mouse.down = true; [mouse.x, mouse.y] = W2S(__m[0].x, __m[0].y); __m[0].held = true'); g.step(Math.round(g.ev('M_UNST') * 60 * 1.4));
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(__m.map(m => !!m.dead))')), [false, true], 'в руке держится дольше');
  g.step(Math.round(g.ev('M_UNST') * 60 * .8));
  assert.equal(g.ev('__m[0].dead'), true); assert.equal(g.ev('G.stage.sl.held'), null, 'рука пуста');
});

test('«Молекулы»: «−1» до нуля видно и когда открыто больше, чем строк', () => {
  const g = mols();
  g.ev(`G.stage.found = COMP.map(x => x.f); globalThis.__n = { 'H₂O': 1 }; G.stage.inWorld = () => __n; Counts.of = G.stage; Counts.last.clear()`);
  const has = () => g.ev(`G.stage.countRows().some(r => r.sym === 'H₂O')`);
  g.ev(`for (const r of G.stage.countRows()) Counts.note(r.k, r.n)`);
  g.ev('__n = {}'); assert.equal(has(), true, 'строка держится на миг вспышки');
  g.ev(`for (const r of G.stage.countRows()) Counts.note(r.k, r.n)`); assert.equal(has(), true);
  g.ev('G.T += COUNT_FL + .1'); assert.equal(has(), false);
});

// ---------- «Мир РНК» и «Органика» (урок 142) ----------
test('«Мир РНК»: подсказка разрыва не целится в матрицу, только в лишнюю короткую цепочку', () => {
  const g = toStage('rna');
  g.ev(`(() => { const S = G.stage; S.ch = []; S.n = []; S.banner = 9; S.st.bonds = 1; S.st.long = 6; S.st.dup = 1;
    S.newChain([...'GACAUG'], P.x, P.y + 8, 0, true, 0); globalThis.__own = S.newChain([...'GACAU'], P.x, P.y, 0, true, 1); globalThis.__tip = []; tipLine = t => __tip.push(t); ghostLong = () => {}; Spot.clear(); Talk.blocked = () => false; })()`);
  g.ev('G.stage.drawHint(1)');
  assert.equal(g.ev('__tip.some(t => /лишняя/.test(t))'), false, 'своя свежая матрица не лишняя');
  g.ev(`globalThis.__bits = G.stage.newChain(['A', 'U'], P.x + 4, P.y - 6, 0, true, 0); G.stage.drawHint(1)`);
  assert.equal(g.ev('__tip.some(t => /лишняя/.test(t))'), true);
});

test('«Мир РНК»: промахи не гасят подсказку первой цепочки', () => {
  const g = toStage('rna');
  g.ev(`globalThis.__tip = []; tipLine = t => __tip.push(t); ghostSling = () => {}; Spot.clear(); Talk.blocked = () => false;
    for (let i = 0; i < 4; i++) Tips.did('rna:sling'); G.stage.n = [G.stage.addNt('A', P.x, P.y), G.stage.addNt('U', P.x + 5, P.y)]; for (const o of G.stage.n) o.age = 2; G.stage.drawHint(1)`);
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(__tip)')), ['нуклеотид в кольце: оттянуть, отпустить в другой']);
});

test('прицел «Мира РНК» и «Органики»: сужение до линии броска ничего не меняет', () => {
  for (const key of ['rna', 'organics']) {
    const g = toStage(key);
    const r = JSON.parse(g.ev(`(() => { const S = G.stage, real = S.touch; let seen = 0, all = 0, diff = 0, hit = 0;
      if (S.newChain) for (let i = 0; i < 5; i++) S.newChain([...'GACAUG'], P.x + randn() * 12, P.y + randn() * 12, i, true, 0);
      const B = S.bodies().filter(b => !b.s).slice(0, 60);
      for (const b of B) for (let q = 0; q < 4; q++) {
        const a = q * 1.6 + b.x, v = 8 + q * 8, go = () => { const p = S.predict(b, Math.cos(a) * v, Math.sin(a) * v); return JSON.stringify([p.x, p.y, p.label, p.pts.length]); };
        S.touch = function (b, x, y, t, N, C) { all += this.n.length; seen += (N || this.n).length; return real.call(this, b, x, y, t, N, C); }; const p = go();
        S.touch = function (b, x, y, t) { return real.call(this, b, x, y, t); }; if (p !== go()) diff++; if (/\\S/.test(JSON.parse(p)[2])) hit++; }
      S.touch = real; return JSON.stringify({ diff, hit, share: seen / all }); })()`));
    assert.equal(r.diff, 0, key); assert.ok(r.hit > 20, `${key}: ${r.hit}`); assert.ok(r.share < .4, `${key}: смотрит ${r.share.toFixed(2)} всех тел`);
  }
});

test('«Мир РНК»: прицел называет свойство звена до броска; к кривому — слабое', () => {
  const g = toStage('rna');
  const lab = s => g.ev(`(() => { const S = G.stage, c = S.newChain(['G', 'G'], 0, 0, 0, true, 0, [false, ${s}]), b = { k: 'nt', l: 'A' }; return S.verdict(b, { t: 'end', o: c, i: 2 }, O_VMAX)[0]; })()`);
  assert.equal(lab(false), 'в цепочку: 3-й · G–A: магнит');
  assert.equal(lab(true), 'в цепочку: 3-й, к кривому: звено слабое');
  assert.equal(g.ev(`G.stage.verdict({ k: 'nt', l: 'C' }, { t: 'nt', o: { k: 'nt', l: 'G' } }, O_VMAX)[0]`), 'связь C–G: крепко, медленно');
});

test('«Мир РНК»: лужа полна — матрицы не кормят сверх предела; чит закрывает уровень; конец говорит о будущем один раз', () => {
  const g = toStage('rna');
  g.ev(`(() => { const S = G.stage; S.dripT = 1e9; S.n = []; for (let i = 0; i < O_FULL - 2; i++) S.addNt('A', P.x, P.y).thrown = 9; for (let i = 0; i < 8; i++) S.newChain([...'GGGGG'], P.x + i * 3, P.y, 0, true, 0).feedT = O_FEED; S.feed(0); })()`);
  assert.equal(g.ev('G.stage.n.length'), g.ev('O_FULL'));
  g.ev('G.stage.ch = []; G.stage.cheat()'); g.step(2);
  assert.ok(g.ev('G.stage.doneAt !== null && !G.stage.failed'));
  assert.ok(!/разработке/.test(g.ev('G.stage.endText()')));
});

test('«Мир РНК»: о буквах, которых мало, — по правде: G и C крепче, A и U хрупче', () => {
  for (const [poor, re] of [[['G', 'C'], /Матрица из G и C крепче/], [['A', 'U'], /Матрица из A и U копируется быстрее, но хрупче/]]) {
    const g = toStage('rna');
    g.ev(`(() => { const S = G.stage; S.poor = ${JSON.stringify(poor)}; Spot.clear(); globalThis.__s = []; S.spot = (o, t, x) => __s.push(t + ': ' + x); const c = S.newChain(['A', 'G'], 0, 0, 0, true, 0), o = S.addNt('${poor[0]}', 0, 0); o.vx = 30; S.hit(o, { t: 'end', o: c, i: 2, x: 0, y: 0 }, 'hand'); })()`);
    assert.match(g.ev('__s.join("|")'), re);
  }
});

test('«Органика»: две собранные буквы не гасят подсказку о третьей; «Самосборка» и «Сахар» платят на прилёте', () => {
  const g = toStage('organics');
  g.ev(`globalThis.__tip = []; tipLine = t => __tip.push(t); ghostSling = () => {}; Spot.clear(); Talk.blocked = () => false;
    { const S = G.stage; S.n = []; for (const l of 'AU') { const s = S.addPart('s', '', P.x, P.y); S.assemble(S.addPart('b', l, P.x, P.y), s, true); }
      S.n = []; S.addPart('b', 'G', P.x, P.y).age = 2; S.addPart('s', '', P.x + 4, P.y).age = 2; S.drawHint(1); }`);
  assert.equal(g.ev('__tip.length'), 1, 'о G и C подсказка ещё жива');
  g.ev(`(() => { const S = G.stage; S.n = []; globalThis.__pay = 0; Uni.pay = () => { __pay++; }; S.made.add('A'); const b = S.addPart('b', 'A', P.x, P.y); S.addPart('s', '', P.x + 3, P.y); b.thrown = 9; S.autoNt(); })()`);
  assert.equal(g.ev('__pay'), 0, 'в полёте ещё не платит');
  g.step(120); assert.equal(g.ev('__pay'), 1);
});
