// Уроки 349–351 (автор 29.12): рождённая ударом частица отдаёт силу; расколы «Распадов» строят щит для битвы; тяжёлые частицы
// есть повсюду, куда ни лети
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const ALL = ['ph', 'e', 'u', 'd', 'g', 'H', 'W', 'Z', 'c', 's', 'b', 't', 'mu', 'ta'];
const toEp = (ep, see = ALL, seed = 3) => {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump(.9)); g.ev(PREP.light); g.ev(PREP.hit);
  g.ev(`(() => { ${JSON.stringify(see)}.forEach(k => Codex.see(k)); const S = G.stage;
    if (${ep}) { S.startEpoch(${ep}); S.T = EPOCHS[${ep}].startT; S.higT = 99; S.hig = 1; } S.learn.pair2 = true; S.epT = 9; Cine.clear(); Spot.clear(); Beat.clear(); })()`);
  g.step(1); return g;
};
const js = (g, c) => JSON.parse(g.ev(`JSON.stringify(${c})`));

test('сила частицы: знакомый μ из удара удлиняет шкалу ⚡ на 3, энергии не даёт (урок 357); золотые деления тают по одному', () => {
  const g = toEp(0, ['ph', 'e', 'mu']);
  const r = js(g, `__hit('ph', 'ph', 2)`); assert.ok(r.born.includes('mu'), String(r.born));
  const c0 = g.ev('G.stage.eCap()'); assert.ok(c0 >= 12 && c0 <= 13, `шкала ${c0}`);
  g.ev('G.stage.en = 99'); g.step(1); assert.ok(g.ev('G.stage.en <= G.stage.eCap()'), 'лишнее не держится');
  for (const sp of ['mu', 'ta', 'Z']) { const h = toEp(1); h.ev(`G.stage.p = []; G.stage.gfFly = []; G.stage.xc = 0; G.stage.en = 4; G.stage.giftOn('${sp}')`); assert.equal(h.ev('G.stage.en'), 4, sp); assert.ok(h.ev('G.stage.xc') > 2, sp); }
  g.step(60 * (3 * g.ev('XC_T') + 1)); assert.equal(g.ev('G.stage.eCap()'), g.ev('E_CAP')); assert.ok(g.ev('G.stage.en') <= g.ev('E_CAP'));
});

test('незнакомая частица отдаёт силу в миг снимка, рождённая не ударом — никогда', () => {
  const g = toEp(0, ['ph', 'e']);
  g.ev(`__hit('ph', 'ph', 2)`); assert.equal(g.ev('G.stage.xc'), 0, 'ещё не снята');
  g.ev(`(() => { const S = G.stage, o = S.p.find(o => o.sp === 'mu' && !o.dead); o.x = P.x; o.y = P.y; S.en = 5; S.shotCd = 0; S.focus = null; S.snapshot(); })()`); g.step(40);
  assert.equal(g.ev(`Codex.has('mu')`), true); assert.ok(g.ev('G.stage.xc') > 2, 'снята — сила у игрока');
  const h = toEp(0, ['ph', 'e', 'mu']); h.ev(`(() => { const S = G.stage, a = S.mk('ph', false, 5, 5, 0, S.T), b = S.mk('ph', false, 5.1, 5, Math.PI, S.T); S.gift; S.collide(a, b, true); })()`); h.step(60);
  assert.equal(h.ev('G.stage.xc'), 0);
});

test('Z удлиняет шкалу на 5 и энергии не даёт (урок 357); больше XC_MAX золотых делений не бывает', () => {
  const g = toEp(1); g.ev(`G.stage.p = []; G.stage.en = 4; G.stage.gift('Z', P.x, P.y)`); g.step(60);
  assert.equal(g.ev('G.stage.eCap()'), g.ev('E_CAP') + 5); assert.ok(g.ev('G.stage.en') < 7, `шкала сама не наполнилась: ${g.ev('G.stage.en')}`); assert.equal(g.ev(`giftSay('Z')`), 'шкала ⚡ длиннее на 5');
  g.ev(`G.stage.gift('ta', P.x, P.y); G.stage.gift('mu', P.x, P.y); G.stage.gift('Z', P.x, P.y)`); g.step(60); assert.equal(g.ev('G.stage.eCap()'), g.ev('E_CAP + XC_MAX'));
});

test('кварк второго и третьего поколения тянет к кругу дальний свет, W ускоряет набор удара', () => {
  const go = (mag, sp = 'ph') => { const g = toEp(0, ['ph', 'e', 'u', 'd', 'g']); g.ev(`(() => { const S = G.stage; S.p = []; S.mag = ${mag}; S.focus = null; const o = globalThis.__o = S.mk('${sp}', false, P.x + S.hr() * 3.4, P.y, Math.PI / 2, S.T); o.born = 1; mouse.x = G.W / 2; mouse.y = G.H / 2; })()`);
    let m = 99; for (let k = 0; k < 240 && g.ev('!__o.dead'); k++) { g.step(1); m = Math.min(m, g.ev('Math.hypot(__o.x - P.x, __o.y - P.y) / G.stage.hr()')); } return m; };
  const far = go(0), near = go(10); assert.ok(near < 1.2 && far > 2, `с силой ${near.toFixed(1)}, без неё ${far.toFixed(1)} радиуса`);
  const gl = go(10, 'g'); assert.ok(gl > 2, `глюон к кругу не летит (урок 363): ${gl.toFixed(1)}`);
  const t = f => { const g = toEp(0, ['ph', 'e']); g.ev(`G.stage.fast = ${f}`); g.ev(`(() => { const S = G.stage; S.p = []; S.en = 9; const A = S.mk('ph', false, P.x + .5, P.y, 0, S.T), B = S.mk('ph', false, P.x - .5, P.y, Math.PI, S.T); A.born = B.born = 1; A.cd = B.cd = 2; mouse.clicked = true; mouse.down = true; })()`);
    let n = 0; while (n < 900 && g.ev('!(G.stage.focus && G.stage.focus.lv >= 2)')) { g.step(1); n++; } return n; };
  const slow = t(0), fast = t(20); assert.ok(fast < slow * .75, `${slow} кадров, с W ${fast}`);
});

test('щит из расколов: ступень делает его шире и быстрее, в «Каскаде» растёт по SH_NEED и переходит в главу 5', () => {
  const g = toEp(2), at = l => js(g, `(() => { G.stage.sh.lv = ${l}; return [G.stage.shR(), G.stage.shRate()]; })()`);
  const L = [0, 1, 2, 3, 4].map(at); assert.deepEqual(L[0], L[1], 'без расколов — ступень I');
  for (let k = 2; k <= 4; k++) assert.ok(L[k][0] > L[k - 1][0] && L[k][1] > L[k - 1][1]);
  g.ev(`(() => { const S = G.stage; S.sh.lv = 1; S.sh.n = 0; for (let i = 0; i < SH_NEED[2]; i++) S.shAdd(); })()`); assert.equal(g.ev('G.stage.shLv()'), 3);
  g.ev('G.stage.startEpoch(3)'); assert.equal(g.ev('G.stage.shLv()'), 3, 'с ним игрок и выходит против антивещества');
  assert.equal(g.ev('CS_NEED'), g.ev('SH_NEED[1]'), 'норма вызова — вторая ступень');
});

test('«Распады» населены повсюду: лети через весь тор — тяжёлых в кадре столько же, сколько у старта', () => {
  const g = toEp(2); g.step(60 * 10);
  const vis = () => g.ev('G.stage.p.filter(o => !o.dead && HEAVY.includes(o.sp) && inView(o.x, o.y)).length'), n = [];
  for (let s = 0; s < 14; s++) { for (let k = 0; k < 30; k++) { g.ev('mouse.x = G.W * .95; mouse.y = G.H * .5; mouse.has = true; mouse.idle = false; if (Spot.on) Spot.clear(); if (Cine.on) Cine.clear();'); g.step(1); } n.push(vis()); }
  assert.ok(Math.min(...n.slice(4)) >= 5 && n.slice(4).reduce((a, b) => a + b) / 10 >= 11, n.join(' '));
  assert.ok(g.ev('G.stage.p.length') < 330, 'мир держит только то, что рядом');
});

test('волна раскола гаснет за кругом событий: одна цепочка не обходит весь тор', () => {
  for (const seed of [3, 5, 7]) { const g = toEp(2, ALL, seed); g.ev('G.stage.dkR = () => DK_R * DK_DET; Object.assign(G.stage.cs, { st: 1, t: 0, n: 0, k: 0, left: 1, q: 0, e: 0 }); G.stage.sh.lv = 1'); g.step(60 * 6);
    g.ev(`(() => { const S = G.stage, b = S.p.filter(o => HEAVY.includes(o.sp)).sort((u, v) => Math.hypot(u.x - P.x, u.y - P.y) - Math.hypot(v.x - P.x, v.y - P.y))[0]; P.x = b.x; P.y = b.y; S.focus = null; S.shotCd = 0; S.snapshot(); })()`);
    g.step(60 * 45); assert.ok(g.ev('G.stage.cs.st === 2 || !G.stage.dk.ch.some(c => c.end < 0)'), 'цепочка кончилась'); assert.ok(g.ev('G.stage.cs.n') < 400, `расколов ${g.ev('G.stage.cs.n')}`); }
});

test('свет идёт за тобой: лети через весь тор «Хиггса» — в кадре его столько же, а всего не прибавилось; на вызове — нет', () => {
  const fly = st => { const g = toEp(1, ['ph', 'e', 'u', 'd', 'g']); g.ev(`G.stage.rs.ph = 2; G.stage.rs.g = 1; G.stage.higT = -1; G.stage.hig = 0`); g.step(60 * 20); const n = []; let max = 0;
    for (let s = 0; s < 14; s++) { for (let k = 0; k < 30; k++) { g.ev(`mouse.x = G.W * .95; mouse.y = G.H * .5; mouse.has = true; mouse.idle = false; if (Spot.on) Spot.clear(); if (Cine.on) Cine.clear(); ${st}`); g.step(1); }
      n.push(g.ev('G.stage.p.filter(o => !o.dead && G.stage.isQ(o) && inView(o.x, o.y)).length')); if (s > 4) max = Math.max(max, g.ev('G.stage.p.filter(o => !o.dead && G.stage.isQ(o)).length') / g.ev('G.stage.nQ() * G.stage.qShare()')); }
    return { n: n.slice(4), max }; };
  const r = fly(''), avg = r.n.reduce((a, b) => a + b) / r.n.length;
  assert.ok(Math.min(...r.n) >= 3 && avg >= 7, r.n.join(' ')); assert.ok(r.max <= 1.2, `света больше доли в ${r.max.toFixed(2)}`);
});

test('до закона «Свет» свет не переставляется: его ровно столько, сколько дала вспышка', () => {
  const g = loadGame({ seed: 3 }); g.ev(PREP.start); g.ev(PREP.pump(.9)); g.step(60);
  g.ev(`(() => { const S = G.stage, q = S.p.filter(o => S.isQ(o) && !o.dead)[0]; q.x = P.x + torL(S) * .45; q.y = P.y; globalThis.__q = q; P.vx = 7; P.vy = 0; for (let i = 0; i < 300; i++) S.tickAhead(1 / 60); })()`);
  assert.ok(Math.abs(g.ev('__q.x - P.x - torL(G.stage) * .45')) < 1e-6);
});
