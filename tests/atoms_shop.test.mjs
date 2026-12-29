// «Атомы»: покупки за ✦ шестиугольниками, отклик ловли и более злые опасности (автор 29.12: «добавить знания и покупке, через наши
// шестиугольники», «электроны как-то сложно ловить, они почти не дают респонзива», «опасности хороши, но может их стоит сделать еще сложнее»).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const SKIP = 'if (Cine.on) { Cine.t = 9; Cine.skip(); } if (Spot.on) { Spot.t = 9; Spot.skip(); }';
function atoms(ch = 2, seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'atoms') g.ev('advance(); G.trans = 99');
  g.ev(`globalThis.S = G.stage; Cine.clear(); Spot.clear(); for (const k of ['Горячий фронт', 'Электронное облако', 'Жёсткий УФ', 'Лукошко электронов', 'Сеть срывает', 'Электроны утекают', 'Электронов не хватает']) Known.add(Spot.key(k))`);
  for (let i = 0; i < 4; i++) { g.ev(SKIP); g.step(30); }
  g.ev(`globalThis.empty = () => { S.ions = []; S.el = []; S.ph = []; S.clouds = []; S.vort = []; S.fe = []; S.frs = []; S.frT = 999; }; S.chap = ${ch}; S.chapAt = G.T; S.chPend = false; S.tickChapter = () => {}; empty(); S.bk.n = 0; P.vx = P.vy = 0; mouse.idle = true;
    globalThis.put = (Z, ne, dx, dy = 0) => { const o = S.ion(Z, P.x + dx, P.y + dy, 1); o.vx = o.vy = 0; o.ne = ne; S.ions.push(o); return o; };
    globalThis.el = (dx, dy = 0) => { const e = { x: P.x + dx, y: P.y + dy, vx: 0, vy: 0, k: 0, slow: 0, brk: 0, by: null, age: 1 }; S.el.push(e); return e; };
    globalThis.zs = s => { for (let i = 0; i < 60 * s; i++) S.tickZs(1 / 60); };`);
  return g;
}

test('покупки: первая ложится рядом после первого своего атома, лежит до AT_SZN разом, в вызове поле свободно', () => {
  const g = atoms();
  g.ev('S.dressed = {}; S.zs = []; S.zT = 0; S.zSeen = false; zs(3)'); assert.equal(g.ev('S.zs.length'), 0, 'своих атомов нет — покупать рано');
  g.ev('S.dressed[1] = 1; zs(.1)'); assert.equal(g.ev('S.zs.length'), 1); assert.equal(g.ev('S.zs[0].k'), 'mag', 'первый — «Магнит»');
  assert.ok(g.ev('Math.hypot(S.zs[0].x - P.x, S.zs[0].y - P.y)') <= 9 && g.ev('inView(S.zs[0].x, S.zs[0].y, -1)'), 'рядом и на виду');
  g.ev('zs(10); render()'); assert.equal(g.ev('S.zs.length'), g.ev('AT_SZN')); assert.ok(g.ev('S.zs.slice(1).every(z => Math.hypot(torD(z.x - P.x), torD(z.y - P.y)) >= AT_SZD[0] - 1)'), 'прочие ищут по карте');
  g.ev(`S.exRun = { k: 'wv', ch: 2.5, t: 0, s: 0, n: 0, c: 0, best: 0, at: -99, cd: 9, m: 0, rec: 0 }; zs(1)`); assert.equal(g.ev('S.zs.length'), 0, 'вызов'); g.ev('S.exRun = null; zs(6)'); assert.equal(g.ev('S.zs.length'), g.ev('AT_SZN'), 'вызов прошёл — снова лежат');
});

test('покупки: ✦ не хватает — дрожит и говорит сколько; хватает — твоё без паузы, остальные дороже; второй раз не продаётся', () => {
  const g = atoms(); g.ev('S.dressed[1] = 1; S.zs = []; S.zT = 0; S.zSeen = false; S.kn = S.spent + 10; zs(5); globalThis.z = S.zs.find(z => z.k === "mag"); globalThis.o = S.zs.find(z => z !== globalThis.z); globalThis.c0 = o.c; P.x = z.x; P.y = z.y; zs(.05)');
  assert.ok(g.ev('z.no') > 0, 'дрожит'); assert.equal(g.ev('S.has("mag")'), false); assert.ok(g.ev(`S.floats.some(f => /не хватает 30 ✦/.test(f.txt))`), g.ev('S.floats.map(f => f.txt).join("|")'));
  g.ev('S.kn = S.spent + 45; zs(.05)'); assert.equal(g.ev('S.has("mag")'), true, 'накопил, стоя на нём, — взял'); assert.equal(g.ev('S.bal()'), 5); assert.equal(g.ev('Spot.on || Cine.stop'), false, 'без паузы');
  g.ev('zs(1)'); assert.equal(g.ev('o.c - c0'), g.ev('AT_SZUP')); assert.equal(g.ev('S.goods().includes("mag")'), false); g.ev('render()');
  assert.ok(g.ev('S.tally().rows.some(r => r[0] === "куплено за ✦" && r[1] === "Магнит")'));
});

test('покупки: не нашёл за AT_SZO с — на другом месте ложится другая', () => {
  const g = atoms(); g.ev('S.dressed[1] = 1; S.zs = []; S.zT = 0; S.kn = S.spent; zs(6); globalThis.was = S.zs.map(z => z.k)'); g.ev('P.x += 70; cam.x = P.x; zs(AT_SZO + 6)');
  assert.ok(g.ev('S.zs.some(z => !was.includes(z.k))'), g.ev('was + " → " + S.zs.map(z => z.k)')); assert.equal(g.ev('S.zs.length'), g.ev('AT_SZN'));
});

test('каждая покупка что-то делает: магнит, дальняя горсть, ловец света, мягкая сеть, цепная вспышка', () => {
  const g = atoms();
  g.ev('S.bk.x = P.x; S.bk.y = P.y; el(3); step = 0; for (let i = 0; i < 60; i++) S.update(1 / 60, true)'); assert.equal(g.ev('S.bk.n'), 0, 'без магнита сам не падает');
  g.ev('empty(); S.bt.add("mag"); el(3); el(-2, 2); for (let i = 0; i < 90; i++) { S.ph = []; S.update(1 / 60, true); }'); assert.ok(g.ev('S.bk.n') >= 2, 'магнит: ' + g.ev('S.bk.n'));
  g.ev('empty(); globalThis.far = put(1, 0, 6); S.bk.n = 1'); assert.equal(g.ev('S.plan(P.x, P.y, 1, S.pourR()).length'), 0); g.ev('S.bt.add("far")'); assert.equal(g.ev('S.plan(P.x, P.y, 1, S.pourR()).length'), 1, 'дальняя горсть');
  const cut = () => { g.ev('empty(); S.bk.n = 0; S.st.cut = 0; { const p = { x: P.x + 1, y: P.y, vx: -13, vy: 0, hard: true, E: 14, t: 0 }; S.ph.push(p); S.cutUV(p); } for (let i = 0; i < 40; i++) { S.ph = []; S.update(1 / 60, true); }'); return g.ev('S.bk.n'); };
  const c0 = cut(); g.ev('S.bt.add("uv")'); assert.equal(cut() - c0, g.ev('UV_E'), 'ловец света');
  assert.equal(g.ev('S.safeR()'), g.ev('NET_SAFE')); g.ev('S.bt.add("net")'); assert.equal(g.ev('S.safeR()'), Infinity, 'мягкая сеть атомы не рвёт');
  g.ev('empty(); S.bt.add("chn"); globalThis.a = put(1, 0, 1); globalThis.t = [put(2, 0, 3), put(8, 0, 2, 2)]; S.seat(a, "hand"); for (let i = 0; i < 60; i++) { S.ph = []; S.update(1 / 60, true); }');
  assert.ok(g.ev('t[0].ne === 2 && t[1].ne === CHN_E'), 'цепь: ' + g.ev('t.map(i => i.ne)'));
});

test('ловля: сеть тянет электрон издалека и всё быстрее, поймала — вспышка, лукошко дёрнулось, нота выше с каждым подряд', () => {
  const g = atoms(); g.ev(`S.bk.x = P.x; S.bk.y = P.y; globalThis.N = []; { const p = Sfx.play; Sfx.play = (k, ...a) => { if (k === 'note') N.push(a[0]); return p.call(Sfx, k, ...a); }; }
    globalThis.hold = s => { for (let i = 0; i < 60 * s; i++) { G.T += 1 / 60; S.ph = []; S.update(1 / 60, true); } }; mouse.down = true; hold(.1); globalThis.e = el(NET_R0 + 3.5); globalThis.v = []; for (let i = 0; i < 12; i++) { S.update(1 / 60, true); v.push(-e.vx); }`);
  const v = JSON.parse(g.ev('JSON.stringify(v)')); assert.ok(v[0] > 0 && v[11] > v[5] && v[5] > v[1] && v[11] > 3, 'разгоняется: ' + v.map(x => x.toFixed(1)));
  g.ev('for (let i = 0; i < 5; i++) el(2.5 + i * .5, i * .4); hold(.6)'); assert.ok(g.ev('S.net.n') >= 5, 'в сети ' + g.ev('S.net && S.net.n')); assert.ok(g.ev('S.bk.kick') > 0, 'лукошко дёрнулось');
  const n = JSON.parse(g.ev('JSON.stringify(N)')); assert.ok(n.length >= 3 && n.every((x, i) => !i || x > n[i - 1]), 'ноты вверх: ' + n); g.ev('mouse.down = false; hold(.6)'); assert.ok(g.ev('S.bk.n') >= 5, 'улов в лукошке');
});

test('опасности: с главы 2 луч УФ целит в лукошко и выбивает UV_HIT электрона; раскрытая сеть его ловит, щит держит', () => {
  const g = atoms(); const shot = pre => g.ev(`(() => { empty(); S.net = null; mouse.down = false; S.was = false; S.bk.n = 20; S.bk.x = P.x; S.bk.y = P.y; ${pre}; S.ph.push({ x: P.x + 4, y: P.y, vx: -UV_V, vy: 0, hard: true, E: 14, t: 0 }); for (let i = 0; i < 40; i++) S.update(1 / 60, true); return S.bk.n; })()`);
  assert.equal(20 - shot(''), g.ev('UV_HIT')); assert.ok(g.ev(`S.floats.some(f => /луч выбил 4 e⁻/.test(f.txt))`)); assert.equal(20 - shot('S.bt.add("shd")'), 0, 'щит'); g.ev('S.bt.delete("shd")');
  assert.ok(shot('mouse.down = true; for (let i = 0; i < 30; i++) S.update(1 / 60, true)') >= 19, 'сеть: за это время из лукошка мог утечь один'); g.ev('S.chap = 1'); assert.equal(20 - shot(''), 0, 'в главе 1 лукошко лучам не цель');
  assert.ok(g.ev('Array.from({ length: 40 }, () => { S.ph = []; S.chap = 2; S.ray(true, A_UV_AIM); const p = S.ph[0]; return Math.abs((P.x - p.x) * p.vy - (P.y - p.y) * p.vx) / Math.hypot(p.vx, p.vy); }).filter(d => d < 3).length') >= 30, 'летят почти точно в тебя');
});
