// Пройти без мастерства (REVIEW_NEON_4 тема В): в «Ядрах» карта, которую водишь, открывала свежую Вселенную со свежими
// нейтронами — Y до 100 %, а стоящему игроку прилив не приносил ничего; фоновый ⁴He «отмывался» в счёт через литий.
// В «Частицах» волна «отбивалась» без щита (увернулся или ядро пустое), а отброшенные щитом антикварки на 16:9
// возвращались бумерангом.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

// ---------- «Частицы», эпоха 4 ----------
function ep4(W, H) {
  const g = loadGame({ seed: 3, storage: { 'proto.known': JSON.stringify(['chap:9']) } });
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
  S.wave.n++; S.wave.cur = { n: S.wave.n, list, all: list.slice(), t: 0, eaten0: S.st.eaten, lost: 0 }; S.wave.dir = null; })()`);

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
test('«Частицы»: волна издалека не гаснет в пути — долетает до ядра и ест; не отбита щитом — +5 ✦ нет', () => {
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
test('«Частицы»: каждая волна больше и быстрее, срок до следующей короче — до ступени WAVE_LV, без «Асимметрии» и с ней (уроки 332, 340)', () => {
  const g = ep4();
  const next = () => g.ev(`(() => { const S = G.stage, W = S.wave; W.cur = null; W.old = []; W.cd = 0; W.dir = null; S.tickWave(1 / 60);
    const C = W.cur, r = [C.all.length, C.all[0].wv, W.cd]; W.cur = null; return r; })()`);
  const L = []; for (let k = 0; k < 12; k++) L.push(next());
  for (let k = 1; k < L.length; k++) {
    assert.ok(L[k][0] >= L[k - 1][0] && L[k][1] >= L[k - 1][1] && L[k][2] <= L[k - 1][2], `волна ${k + 1} не легче ${k}: ${L[k]} / ${L[k - 1]}`);
  }
  assert.ok(L[11][0] > 8, `больше прежнего потолка 8: ${L[11][0]}`);
  assert.ok(L[11][1] > g.ev('WAVE_V') * 1.2, 'быстрее');
  assert.deepEqual(L[11], L[4], 'в главе волны растут до ступени WAVE_LV, дальше — только в вызове');
  g.ev('G.stage.rs.cp = 1');
  const c = next();
  assert.ok(c[0] >= L[11][0] && c[1] >= L[11][1] && c[2] <= L[11][2], `закон волн не ослабляет: ${c} / ${L[11]}`);
});
