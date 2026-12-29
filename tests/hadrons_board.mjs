// Доска для тестов правил нити («Адроны», js/s0_thread.js): вход в уровень 2 из «Частиц», клубок TG[2] открыт, нити заданы строкой.
import { loadGame, PREP } from './harness.mjs';

/** массивы из vm — в свои @param {any} g @param {string} e */
export const J = (g, e) => JSON.parse(g.ev(`JSON.stringify(${e})`));
/** board('0u1d2U', …) — нити: цвет цифрой, форма буквой, заглавная — антикварк; длиннее 12 — остальное в мотках. drag([[нить, место], …]) — линия мышью.
 * Главы и подсказки доска выключает: S.teach вернёт Tangle.teach @param {number} [seed] @param {object} [opt] */
export function thr(seed = 3, opt = {}) {
  const g = loadGame({ seed, ...opt });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev('advance(); G.trans = 99'); g.step(2);
  g.ev('Cine.clear(); Spot.clear(); G.stage.banner = 99; globalThis.S = G.stage');
  g.ev(`globalThis.board = (...L) => { S.tickChapter = () => {}; S.teach = () => {}; const T = S.tg[2]; Object.assign(T, { done: false, seen: true, out: false, lay: [], late: [], bd: null, lost: 0, sk: 0, op: 1 });
      S.cur = 2; S.shut = 0; S.hold = null; S.path = []; S.mrg = []; S.chap = S.chap || 1; S.fly = []; S.lay();
      S.spread(T, L.map(s => s.match(/../g).map(x => ({ col: +x[0], fl: x[1].toLowerCase(), anti: x[1] !== x[1].toLowerCase() })))); for (const r of S.bd.rows) for (const q of r.q) { q.gd = 0; q.gz = 0; q.t = 1; } S.lock = 0;
      for (let i = 0; i < 3; i++) { P.x = S.hold.x; P.y = S.hold.y; cam.x = P.x; cam.y = P.y; S.lay(); } for (const r of S.bd.rows) for (const q of r.q) { q.x = q.gx; q.y = q.gy; } };
    globalThis.drag = pts => { const to = ([k, i]) => { const q = S.bd.rows[k].q[i], [x, y] = W2S(q.gx, q.gy); mouse.has = true; mouse.idle = false; mouse.x = x; mouse.y = y; };
      to(pts[0]); mouse.down = mouse.clicked = true; update(1 / 60); for (const p of pts.slice(1)) { to(p); update(1 / 60); } mouse.down = false; update(1 / 60); };
    globalThis.row = k => S.bd ? S.bd.rows[k].q.map(q => q.col + (q.anti ? q.fl.toUpperCase() : q.fl)).join('') : '';`);
  return g;
}
