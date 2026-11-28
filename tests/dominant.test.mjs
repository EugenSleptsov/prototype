// Пройти без мастерства (REVIEW_NEON_4 тема В): в «Ядрах» карта, которую водишь, открывала свежую Вселенную со свежими
// нейтронами — Y до 100 %, а стоящему игроку прилив не приносил ничего; фоновый ⁴He «отмывался» в счёт через литий.
// В «Частицах» волна «отбивалась» без щита (увернулся или ядро пустое), а отброшенные щитом антикварки на 16:9
// возвращались бумерангом.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

// ---------- «Частицы», эпоха 4 ----------
function ep4(W, H) {
  const g = loadGame({ seed: 3, storage: { 'proto.known': JSON.stringify(['gest:school', 'chap:9']) } });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev(`Cine.clear(); Spot.clear(); G.stage.startEpoch(3); Cine.clear(); Spot.clear(); G.stage.T = 3`);
  if (W) g.ev(`G.W = ${W}; G.H = ${H}; cam.z = zoomFor(G.stage)`);
  g.ev(`(() => { const S = G.stage; S.wave.cd = 999; S.soupCd = 999; S.p.forEach(o => { if (SM[o.sp].kind === 'quark') o.dead = true; }); S.p = S.p.filter(o => !o.dead); })()`);
  return g;
}
const run = (g, s, body = '') => g.ev(`(() => { for (let i = 0; i < ${Math.round(s * 60)}; i++) { ${body}; update(1 / 60); if (Spot.on) Spot.end(); if (Cine.on) Cine.clear(); } })()`);
// волна из n антикварков на расстоянии d — как её запускает tickWave
const wave = (g, n, d) => g.ev(`(() => { const S = G.stage, list = [];
  for (let k = 0; k < ${n}; k++) { const a = k * .25; const o = S.mk(k % 2 ? 'd' : 'u', true, P.x + Math.cos(a) * ${d}, P.y + Math.sin(a) * ${d}, a + Math.PI, .2); o.wave = true; o.wv = WAVE_V; o.cd = 1.5; o.born = 1; list.push(o); }
  S.wave.n++; S.wave.cur = { list, all: list.slice(), t: 0, eaten0: S.st.eaten }; S.wave.dir = null; })()`);

test('«Частицы»: на 16:9 и телефоне отброшенные щитом антикварки уходят насовсем, а не возвращаются бумерангом', () => {
  for (const [W, H] of [[1600, 900], [1950, 900], [390, 844]]) {
    const g = ep4(W, H);
    g.ev(`(() => { const S = G.stage; S.stockQ = [{ fl: 'u', col: 0 }, { fl: 'd', col: 1 }, { fl: 'u', col: 2 }]; S.stock = 3;
      globalThis.__L = []; for (let k = 0; k < 4; k++) { const a = k * 1.4, o = S.mk('u', true, P.x + Math.cos(a) * S.shR() * .95, P.y + Math.sin(a) * S.shR() * .95, a + Math.PI, .1); o.born = 1; o.cd = 9; o.wave = true; o.wv = WAVE_V; __L.push(o); }
      S.shieldPulse(); })()`);
    run(g, 12);
    assert.equal(g.ev('__L.filter(o => o.dead).length'), 4, `${W}×${H}: ушли за кадр-эталон`);
    assert.equal(g.ev('G.stage.st.eaten'), 0, `${W}×${H}: раньше возвращались и съедали 2 кварка`);
  }
});

// просьба 28.11: «можно просто ждать, и они умрут не долетев» — волна летит, пока не долетит (и вдвое-втрое быстрее)
test('«Частицы»: волна издалека не гаснет в пути — долетает до ядра и ест; не отбита щитом — ни +5 ✦, ни ★', () => {
  const g = ep4();
  g.ev(`(() => { const S = G.stage; S.stockQ = [{ fl: 'u', col: 0 }, { fl: 'd', col: 1 }, { fl: 'u', col: 2 }, { fl: 'd', col: 0 }]; S.stock = 4; })()`);
  wave(g, 4, 30); // далеко: раньше за 10 с не долетали и гасли
  g.ev('globalThis.__W = G.stage.wave.cur.all.slice()');
  run(g, 9, 'if (!G.stage.wave.cur) G.stage.wave.cd = 999');
  assert.equal(g.ev('__W.filter(o => o.fade >= 0).length'), 0, 'ни одна не погасла в пути');
  assert.ok(g.ev('G.stage.st.eaten') >= 1, 'долетели и съели кварк');
  assert.equal(g.ev('G.stage.st.waves'), 0, 'не отбита');
});

test('«Частицы»: волна в пустое ядро — не «отбита»', () => {
  const g = ep4();
  g.ev('G.stage.stockQ = []; G.stage.stock = 0');
  wave(g, 4, 4);
  run(g, 11, 'if (!G.stage.wave.cur) G.stage.wave.cd = 999');
  assert.equal(g.ev('G.stage.st.eaten'), 0);
  assert.equal(g.ev('G.stage.st.waves'), 0, 'раньше антикварки сгорали в пустом ядре, и волна считалась отбитой');
});

test('«Частицы»: волна, отброшенная ударом щита, — «отбита» (+5 ✦)', () => {
  const g = ep4();
  g.ev(`(() => { const S = G.stage; S.stockQ = [{ fl: 'u', col: 0 }, { fl: 'd', col: 1 }, { fl: 'u', col: 2 }]; S.stock = 3; })()`);
  wave(g, 4, 2.6);
  const kn = g.ev('G.stage.kn');
  g.ev('G.stage.shieldPulse()');
  run(g, 11, 'if (!G.stage.wave.cur) G.stage.wave.cd = 999'); // следующая волна не мешает счёту
  assert.equal(g.ev('G.stage.st.eaten'), 0);
  assert.equal(g.ev('G.stage.st.waves'), 1);
  assert.ok(g.ev('G.stage.kn') >= kn + 5);
});

// просьба 28.11: «пока игрок не прокачивает асимметрию, каждая следующая волна сложнее — чтобы не занимался собирательством»
test('«Частицы»: без «Асимметрии» каждая волна больше и быстрее, перерыв короче; с законом — как раньше', () => {
  const g = ep4();
  const next = () => g.ev(`(() => { const S = G.stage, W = S.wave; W.cur = null; W.cd = 0; W.dir = 0; S.tickWave(1 / 60);
    const C = W.cur, r = [C.all.length, C.all[0].wv]; for (const o of C.all) o.dead = true; C.t = 0; S.tickWave(1 / 60); return [...r, W.cd]; })()`);
  const L = []; for (let k = 0; k < 12; k++) L.push(next());
  for (let k = 1; k < L.length; k++) {
    assert.ok(L[k][0] >= L[k - 1][0] && L[k][1] >= L[k - 1][1] && L[k][2] <= L[k - 1][2], `волна ${k + 1} не легче ${k}: ${L[k]} / ${L[k - 1]}`);
  }
  assert.ok(L[11][0] > 8, `больше прежнего потолка 8: ${L[11][0]}`);
  assert.ok(L[11][1] > g.ev('WAVE_V') * 1.4, 'быстрее');
  g.ev('G.stage.rs.cp = 1');
  const c = next();
  assert.equal(c[0], 8); assert.equal(c[1], g.ev('WAVE_V')); assert.equal(c[2], g.ev('WAVE_CD'));
});

// ---------- «Ядра» ----------
function nuc(seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev(`jumpTo(STAGES.findIndex(s => s.key === 'nuclei'))`);
  g.step(120);
  g.ev('Cine.clear(); Spot.clear()');
  return g;
}

test('«Ядра»: выросшее из фонового ⁴He — тоже фон: ²H в него не даёт +15 % к цели', () => {
  const g = nuc();
  g.ev(`(() => { const S = G.stage; for (const o of S.o) o.dead = true; S.o = []; })()`);
  const y0 = g.ev('G.stage.Y()');
  g.ev(`(() => { const S = G.stage, he = S.mk(2, 2, cam.x, cam.y); he.cos = true; he.age = 1; const d = S.mk(1, 1, cam.x - 2, cam.y); d.age = 1;
    globalThis.__ok = S.collide(d, he, (S.vBar(d, he) + Math.min(S.vMax(d, he), S.vmax())) / 2, 'hand'); })()`);
  assert.equal(g.ev('__ok'), true, 'слились');
  assert.equal(g.ev(`G.stage.o.filter(o => !o.dead && o.Z === 3).length`), 1, 'родился литий');
  assert.equal(g.ev('G.stage.o.filter(o => !o.dead && o.Z === 3).every(o => o.cos)'), true, 'он фоновый');
  assert.equal(g.ev('G.stage.Y()'), y0, 'раньше ⁶Li давал +15 % одним броском');
});

test('«Ядра»: тор за кадром — без нейтронов; они приходят только приливом из запаса Вселенной; запас кончился — их нет', () => {
  const g = nuc();
  assert.equal(g.ev(`G.stage.o.filter(o => o.Z === 0 && o.N === 1 && !inRef(o.x, o.y, 2)).length`), 0, 'Вселенная за кадром — без нейтронов: их не набрать, водя карту');
  // кадр забит протонами (как у стоящего игрока), нейтронов нет: прилив их всё равно приносит — из запаса
  g.ev(`(() => { const S = G.stage; for (const o of S.o) o.dead = true; S.o = [];
    for (let i = 0; i < 80; i++) S.mk(1, 0, cam.x + Math.random() * 6 - 3, cam.y + Math.random() * 6 - 3).age = 1;
    S.nBud = 3; })()`);
  const nN = 'G.stage.o.filter(o => !o.dead && o.Z === 0 && o.N === 1).length';
  g.step(60 * 15);
  assert.equal(g.ev(nN), 3, 'раньше кадр, полный протонов, перекрывал прилив');
  assert.equal(g.ev('G.stage.nBud'), 0);
  g.ev(`(() => { for (const o of G.stage.o) if (o.Z === 0) o.dead = true; })()`);
  g.step(60 * 10);
  assert.equal(g.ev(nN), 0, 'запас кончился — нейтронов больше нет');
});

test('«Ядра»: тор — нейтрон за швом тот же: не растворяется и в запас не возвращается', () => {
  const g = nuc();
  g.ev(`(() => { const S = G.stage; S.nBud = 0; globalThis.__n = S.mk(0, 1, cam.x + torL() * .75, cam.y); __n.life = 99; __n.vx = __n.vy = 0; })()`);
  g.step(2);
  assert.equal(g.ev('G.stage.nBud'), 0);
  assert.ok(g.ev('!__n.dead && Math.abs(__n.x - (cam.x - torL() * .25)) < 1'), 'перешёл через шов — с той стороны');
});

// бот рук: раз в gap с бросает лучшую пару к гелию точно в середину окна; pan — водит карту, когда бросить нечего
const BOT = `globalThis.__nbot = (secs, gap, pan) => {
  const S = G.stage, dt = 1 / 60; let cd = .5, dir = 0;
  const ok = o => S.free(o) && o.age > .3 && inView(o.x, o.y, -.5);
  const want = [['0,1','1,0'],['0,1','1,1'],['1,0','1,2'],['0,1','2,1'],['1,1','1,1'],['1,1','1,2'],['1,1','2,1'],['1,0','1,1']];
  const aim = (a, b) => { const lo = S.vBar(a, b), hi = Math.min(S.vMax(a, b), S.vmax()), v = (lo + hi) / 2, t = Math.hypot(b.x - a.x, b.y - a.y) / v;
    const tx = b.x + b.vx * t - a.x, ty = b.y + b.vy * t - a.y, L = Math.hypot(tx, ty) || 1; return [tx / L * v, ty / L * v]; };
  for (let i = 0; i < secs * 60 && S.doneAt === null; i++) {
    if ((cd -= dt) <= 0) {
      cd = gap; let done = false;
      for (const [ak, bk] of want) {
        for (const b of S.o.filter(o => ok(o) && nkey(o) === bk)) {
          for (const a of S.o.filter(o => o !== b && ok(o) && nkey(o) === ak && Math.hypot(o.x - b.x, o.y - b.y) < 8)) {
            const [vx, vy] = aim(a, b), pr = S.predict(a, vx, vy);
            if (pr.hit && /^→/.test(pr.label) && Math.hypot(pr.x - b.x, pr.y - b.y) < 2) { S.launch(a, vx, vy); done = true; break; } }
          if (done) break;
        }
        if (done) break;
      }
      if (!done && pan) { dir += .3; P.x += Math.cos(dir) * pan; P.y += Math.sin(dir) * pan; }
    }
    G.inT = G.T; update(dt);
  }
  return S.Y();
};`;

test('«Ядра»: водить карту — не фарм: бот с картой не набирает 100 % и не обгоняет стоящего вдвое', () => {
  const ys = [];
  for (const pan of [0, 4]) {
    const g = nuc(7); g.ev(BOT);
    ys.push(g.ev('__nbot(115, 1.2, ' + pan + ')'));
  }
  const [still, moving] = ys;
  assert.ok(moving < .95, `с картой Y ${Math.round(moving * 100)} % (раньше 100 %)`);
  assert.ok(still >= .25, `стоящий набрал ${Math.round(still * 100)} % — цель 25 % по силам`);
  assert.ok(moving < still * 2, `с картой ${Math.round(moving * 100)} %, стоя ${Math.round(still * 100)} %`);
});
