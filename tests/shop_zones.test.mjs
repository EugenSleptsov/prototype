// Урок 342 (автор 27.12): в «Частицах» покупают на поле — влетел в шестиугольник, ✦ хватает, куплено; в аннигиляции на поле
// встают бонусы за ✦, а ✦ на них дают удары щита.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const js = (g, c) => JSON.parse(g.ev(`JSON.stringify(${c})`));
// глава 4: свет научен, «Свет II» просит шаг; ✦ — kn
const toLaw = (kn = 100) => {
  const g = loadGame({ seed: 5 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev(`Codex.see('ph'); Cine.clear(); Spot.clear(); Beat.clear(); (() => { const S = G.stage; S.chap = 4; S.rs.ph = 1; S.lawCaught = 99; S.kn = S.spent + ${kn}; S.joinOk = false; S.learn.buy = true; S.sz = []; S.szAt = {}; S.captAt = {}; S.capts = []; P.vx = P.vy = 0; })()`);
  return g;
};
const quiet = g => g.ev('if (Cine.on) Cine.clear(); if (Spot.on) Spot.clear(); for (const o of G.stage.p) if (!o.anti) o.dead = true');
const put = (g, dx) => g.ev(`(() => { const z = G.stage.szOf('ph'); P.x = z.x + ${dx}; P.y = z.y; P.vx = P.vy = 0; mouse.has = false; })()`);
const tickN = (g, n) => { for (let k = 0; k < n; k++) g.ev('G.stage.t += 1 / 60; G.stage.tickSz(1 / 60)'); };

test('область закона: снаружи ничего не куплено, пересёк границу — закон твой, ✦ списаны; карточек и клавиш лавки на уровне нет', () => {
  const g = toLaw(100);
  assert.equal(g.ev('G.stage.renderShop'), undefined); assert.equal(g.ev('G.stage.shopBusy'), undefined);
  tickN(g, 1); assert.ok(g.ev(`!!G.stage.szOf('ph')`), 'шаг просит — встала сразу');
  put(g, g.ev('SZ_R') + .2); tickN(g, 60);
  assert.equal(g.ev('G.stage.rs.ph'), 1, 'рядом, но снаружи');
  const b = g.ev('G.stage.bal()'), c = g.ev(`G.stage.szOf('ph').c`);
  put(g, g.ev('SZ_R') * .8); tickN(g, 1);
  assert.equal(g.ev('G.stage.rs.ph'), 2); assert.equal(g.ev('G.stage.bal()'), b - c);
  tickN(g, 60); assert.equal(g.ev(`G.stage.sz.some(z => z.k === 'ph')`), false, 'купленная ушла');
});

test('✦ мало: область вздрагивает и говорит, сколько не хватает; накопил, стоя в ней, — куплено', () => {
  const g = toLaw(10); tickN(g, 1); put(g, SZ(g)); tickN(g, 40);
  put(g, 0); tickN(g, 2);
  assert.equal(g.ev('G.stage.rs.ph'), 1); assert.ok(g.ev(`G.stage.szOf('ph').no`) > 0);
  assert.ok(g.ev(`G.stage.floats.some(f => /нужно ещё 40 ✦/.test(f.txt))`)); assert.equal(g.ev(`G.stage.capts.filter(q => /не хватает ✦/.test(q.txt)).length`), 1);
  g.ev('G.stage.kn += 40'); tickN(g, 1); assert.equal(g.ev('G.stage.rs.ph'), 2);
});
const SZ = g => g.ev('SZ_R') + 1;

test('место области: в кадре, не на круге и не под карточкой задания — на компьютере и на телефоне', () => {
  for (const touch of [false, true]) {
    const g = loadGame({ seed: 5, touch }); g.ev(PREP.start); g.ev(PREP.pump());
    const r = js(g, `(() => { const S = G.stage, card = G.taskRect = [G.W * .3, 70, G.W * .4, 90]; let bad = 0, near = 0, under = 0; S.sz = [];
      for (let i = 0; i < 120; i++) { const [x, y] = S.szPos(), [sx, sy] = W2S(x, y), R = SZ_R * cam.z; if (sx < R || sy < R || sx > G.W - R || sy > G.H - R) bad++;
        if (Math.hypot(x - P.x, y - P.y) < S.hr() + SZ_R) near++; if (sx > card[0] - R && sx < card[0] + card[2] + R && sy < card[1] + card[3] + R * .8) under++; } return { bad, near, under }; })()`);
    assert.deepEqual(r, { bad: 0, near: 0, under: 0 }, touch ? 'телефон' : 'компьютер');
  }
});

test('улетел далеко: область, на которую хватает, встаёт рядом снова; на которую не хватает — следом не ходит', () => {
  const g = toLaw(100); tickN(g, 60);
  const go = () => g.ev(`(() => { const z = G.stage.sz.find(z => z.out < 0); P.x = z.x + viewRadius() * SZ_FAR + 1; P.y = z.y; cam.x = P.x; cam.y = P.y; })()`);
  go(); tickN(g, 90); assert.ok(g.ev(`(() => { const z = G.stage.szOf('ph'); return !!z && Math.hypot(z.x - P.x, z.y - P.y) < viewRadius(); })()`), 'рядом');
  // ступень детектора не для задания, ✦ мало
  g.ev(`(() => { const S = G.stage; S.rs.ph = 2; S.kn = S.spent; S.sz = []; S.szAt = {}; S.steps = () => []; S.shopItems = () => [{ r: { k: 'det' }, c: 110 }]; })()`);
  tickN(g, 60 * 5); assert.ok(g.ev(`!!G.stage.szOf('det')`)); go(); tickN(g, 120); assert.equal(g.ev(`!!G.stage.szOf('det')`), false, 'следом не ходит');
});

// аннигиляция: «Асимметрия» есть, учебная волна позади
const toWar = (kn = 200) => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump(.9)); g.ev(PREP.light); g.ev(PREP.hit);
  g.ev(`(() => { ['ph', 'e', 'u', 'd', 'g', 'H', 'W', 'Z', 'c', 's', 'b', 't', 'mu', 'ta'].forEach(k => Codex.see(k)); const S = G.stage; S.startEpoch(3); S.T = EPOCHS[3].startT; S.higT = 99; S.hig = 1; S.epT = 9; S.shopItems = () => [];
    S.kn = S.spent + ${kn}; S.rs.cp = 0; S.wave.n = 1; S.wave.edu = false; S.wave.cd = 1e9; Cine.clear(); Spot.clear(); Beat.clear(); S.p = []; })()`);
  return g;
};

test('бонусы: только после «Асимметрии» и первой волны; первый — «Удар +1», дальше не больше SB_N, по карману; нет ✦ — нет бонусов', () => {
  const g = toWar(200); tickN(g, 60 * 6); assert.equal(g.ev('G.stage.sz.length'), 0, 'сперва «Асимметрия»');
  g.ev('G.stage.rs.cp = 1; G.stage.wave.n = 0'); tickN(g, 60); assert.equal(g.ev('G.stage.sz.length'), 0, 'волн ещё не было');
  g.ev('G.stage.wave.n = 1'); tickN(g, 2); assert.deepEqual(js(g, 'G.stage.sz.map(z => z.k)'), ['hit']);
  let top = 0; const seen = new Set(); for (let k = 0; k < 60 * 14; k++) { tickN(g, 1); const L = js(g, 'G.stage.sz.filter(z => z.out < 0).map(z => z.k)'); top = Math.max(top, L.length); L.forEach(k => seen.add(k)); }
  assert.equal(top, g.ev('SB_N')); assert.ok(seen.size >= 3);
  g.ev('G.stage.kn = G.stage.spent + 5'); tickN(g, 60 * 40); assert.equal(g.ev('G.stage.sz.length'), 0, 'растаяли, а новых не по карману нет');
});
const take = (g, k) => g.ev(`(() => { const S = G.stage; S.sz = []; const z = S.szAdd('${k}', S.sbCost('${k}'), SB_L); S.szBuy(z); })()`);

test('«Удар +1»: тяжёлому и сгустку удар снимает больше, кружков даёт столько же; цена растёт, ступеней три', () => {
  const g = toWar(500); g.ev('G.stage.rs.cp = 1');
  const c = js(g, 'SB.hit.c'), b0 = g.ev('G.stage.bal()'); take(g, 'hit');
  assert.equal(g.ev('G.stage.bal()'), b0 - c[0]); assert.equal(g.ev(`G.stage.sbCost('hit')`), c[1]); assert.ok(c[0] < c[1] && c[1] < c[2]);
  const r = js(g, `(() => { const S = G.stage; S.aw.st = 1; S.aw.n = 0; S.shield = 1; const o = S.mk('c', true, P.x + 1.5, P.y, 0, .2); o.born = 1; o.wave = true; o.hv = AH.c.hits; const k0 = S.kn; S.shieldPulse(); return { ej: !!o.ej, n: S.aw.n, pay: S.kn - k0 }; })()`);
  assert.deepEqual(r, { ej: true, n: g.ev('AH.c.hits'), pay: g.ev('AH.c.hits * SB_PAY') }, 'два удара за один: отлетел совсем, оба в счёт и оба с ✦');
  take(g, 'hit'); take(g, 'hit'); assert.equal(g.ev(`G.stage.sbCost('hit')`), 0, 'четвёртой нет');
  const k = g.ev(`(() => { const S = G.stage; S.bsUp(); const B = S.bs; B.rd = 2; S.bsGrow(); B.x = P.x + 1; B.y = P.y; const n = B.shell.length; S.bsKnock(S.pulseR()); return n - B.shell.length; })()`);
  assert.equal(k, g.ev('BS_KNOCK + 3'));
});

test('«Полный щит», «Три кварка», «Замедление», «Вспышка» — делают, что написано', () => {
  const g = toWar(500); g.ev('G.stage.rs.cp = 1; G.stage.shield = .1'); take(g, 'full'); assert.equal(g.ev('G.stage.shield'), 1);
  const s0 = g.ev('G.stage.stock'); take(g, 'trio'); tickN(g, 70); assert.equal(g.ev('G.stage.stock'), s0 + 3);
  assert.deepEqual(js(g, 'G.stage.stockQ.slice(-3).map(q => q.col).sort()'), [0, 1, 2], 'три цвета');
  take(g, 'slow'); assert.equal(g.ev('G.stage.antiK()'), g.ev('SB_SLOW'));
  g.ev('G.stage.wave.cd = 5'); g.ev('G.stage.tickWave(1)'); assert.ok(Math.abs(g.ev('G.stage.wave.cd') - (5 - g.ev('SB_SLOW'))) < 1e-6, 'и часы волн медленнее');
  tickN(g, 60 * g.ev('SB_SLOW_T') + 2); assert.equal(g.ev('G.stage.antiK()'), 1);
  const r = js(g, `(() => { const S = G.stage, L = [2, 4, 5].map((d, i) => { const o = S.mk(i ? 'b' : 'u', true, P.x + d, P.y, Math.PI, .2); o.born = 1; o.wave = true; if (i) o.hv = 3; return o; }), k0 = S.kn; S.sbBlast(); return { away: L.every(o => o.ej && o.dx > 0), pay: S.kn - k0 }; })()`);
  assert.deepEqual(r, { away: true, pay: 0 }, 'отлетели и тяжёлые; ✦ «Вспышка» не платит');
});

test('бонусы лежат по всему полю: за кадром, далеко друг от друга; стрелка — только к ближним (автор 27.12, урок 343)', () => {
  const g = toWar(500); g.ev('G.stage.rs.cp = 1'); tickN(g, 2);
  const R = g.ev('viewRadius()'), L = g.ev('torL()'), at = () => js(g, `G.stage.sz.filter(z => z.out < 0).map(z => [torD(z.x - P.x), torD(z.y - P.y)])`), d = ([x, y]) => Math.hypot(x, y);
  const first = d(at()[0]); assert.ok(first > R * 1.2 && first < R * g.ev('SB_SEE'), 'первый — сразу за краем кадра, стрелка его видит: ' + first.toFixed(1));
  tickN(g, 60 * 14); const Z = at(); assert.equal(Z.length, g.ev('SB_N'));
  assert.ok(Z.every(z => d(z) >= R * g.ev('SB_NEAR') - .01), 'в кадре ни одного');
  const gap = []; for (let i = 0; i < Z.length; i++) for (let j = 0; j < i; j++) { const w = v => v - L * Math.round(v / L); gap.push(Math.hypot(w(Z[i][0] - Z[j][0]), w(Z[i][1] - Z[j][1]))); }
  assert.ok(Math.min(...gap) > R, `не друг за другом: ближе всего ${Math.min(...gap).toFixed(1)} при кадре ${R.toFixed(1)}`);
  // стрелок у края не больше, чем бонусов ближе SB_SEE
  const n = g.ev(`(() => { const S = G.stage, old = edgeArrows; let n = 0; edgeArrows = (L, k) => { n += L.filter(p => p[2] === '✦').length; }; try { S.drawArrows(); } finally { edgeArrows = old; } return n; })()`);
  assert.equal(n, Z.filter(z => d(z) < R * g.ev('SB_SEE')).length);
  g.ev(`(() => { const S = G.stage, z = S.sz.find(z => z.k !== 'hit'); P.x = z.x; P.y = z.y; globalThis.__k = z.k; })()`); tickN(g, 1);
  assert.equal(g.ev('G.stage.sb.got[__k]'), 1, 'долетел — куплен');
});

test('стрелка к тому, что прямо над игроком, — под карточкой задания, а не за ней (урок 343)', () => {
  const g = loadGame(); g.ev('G.started = true; advance(); G.trans = 99; cam.x = P.x; cam.y = P.y');
  const at = card => js(g, `(() => { G.taskRect = ${card}; G.taskRectAt = performance.now(); return [edgeAt(P.x, P.y - 40), edgeAt(P.x + 40, P.y), edgeAt(P.x, P.y + 40), [G.W, G.H]]; })()`);
  const [up, right, down, [W, H]] = at('[G.W / 2 - 220, 78, 440, 110]');
  assert.ok(up[1] > 188 && up[1] < H / 2 && Math.abs(up[0] - W / 2) < 1, 'ниже карточки'); assert.ok(right[0] > W - 40 && down[1] > H - 40, 'в другие стороны — у края');
  const [bare] = at('null'); assert.ok(bare[1] >= 74, 'без карточки — ниже плашки очков');
});
