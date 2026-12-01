// Сквозной прогон «Органики» (продолжение `e2e_bots`): бот-игрок проходит мир РНК кадрами игры (`tick` — стоп-кадры
// держат мир, бот «кликает дальше»). Раз в 0,8 с один бросок рогаткой — тот, чей пунктир (predict) обещает нужное:
// недостающую букву — в остов; пару — к своей матрице (в прохладе); нуклеотид — в конец своей цепочки (G и C вперёд:
// крепче в тепле); нет своей цепочки — сцепить два нуклеотида; свободных мало — собрать нуклеотид. «Спаривание» — когда хватает ✦.
// Бульон «Молекул» — как у игрока, прошедшего их: M_SOUP соединений, из них фосфатов HPO₃ сколько просит шаг (M_PHOS) и больше.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

const PAUSES = 'if (Cine.stop) Cine.skip(); if (Spot.on) Spot.skip();';
// «Органика» после «Молекул» с бульоном: soup соединений, из них ph фосфатов
function toOrg(seed, soup, ph) {
  const g = loadGame({ seed });
  g.ev('G.started = true; for (let i = 0; i < 5; i++) { advance(); G.trans = 99; }');
  g.ev(`G.stage.soupList = [...Array.from({ length: ${soup - ph} }, () => ({ f: 'CH₃OH', n: 'метанол', v: 150, src: 'hand', star: false })),
    ...Array.from({ length: ${ph} }, () => ({ f: 'HPO₃', n: 'метафосфат', v: 360, src: 'hand', star: false }))]`);
  g.ev('G.stage.endNow(); G.trans = 99');
  assert.equal(g.ev('G.stage.key'), 'organics');
  return g;
}

const OBOT = `globalThis.__obot = (secs, gap = .8, pre = true) => {
  const S = G.stage, dt = 1 / 60; let cd = 1; const log = { thr: 0, ok: 0, miss: {}, buys: [] };
  const free = k => S.n.filter(o => !o.dead && !o.held && o.age > .3 && o.k === k && (k !== 'nt' || o.thrown > 3));
  const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  // бросить a в точку (x, y) так, чтобы пунктир сказал re; перебор силы и упреждения
  const shoot = (a, tx, ty, tvx, tvy, re) => {
    for (const k of [.3, .45, .65, .9]) {
      const v = k * S.vmax(), t = Math.hypot(tx - a.x, ty - a.y) / v, x = tx + tvx * t - a.x, y = ty + tvy * t - a.y, L = Math.hypot(x, y) || 1;
      const pr = S.predict(a, x / L * v, y / L * v);
      if (pr.hit && re.test(pr.label)) { P.x = a.x; P.y = a.y; S.launch(a, x / L * v, y / L * v); log.ok++; return true; }
    }
    log.miss[re.source] = (log.miss[re.source] || 0) + 1; return false;
  };
  const tryAll = (L, f) => { for (const x of L) if (f(x)) return true; return false; };
  const mineTpl = () => S.ch.filter(c => !c.dead && c.mine && S.isTpl(c));
  const nts = () => free('nt');
  const assemble = l => { // буква l (или любая) — в ближайший остов
    const B = free('b').filter(b => !l || b.l === l), SS = free('s');
    return tryAll(B.slice(0, 6), b => tryAll(SS.sort((u, v) => D(u, b) - D(v, b)).slice(0, 3), s => shoot(b, s.x, s.y, s.vx, s.vy, /^нуклеотид/)));
  };
  for (let i = 0; i < secs * 60 && S.doneAt === null; i++) {
    ${PAUSES}
    if ((cd -= dt) <= 0 && !Cine.stop && !Spot.on) {
      cd = gap; log.thr++;
      const it = S.shopItems(), law = it.findIndex(x => x.k === 'pair');
      if (law >= 0 && S.bal() >= it[law].c) { S.buy(law); log.buys.push('pair@' + Math.round(S.clock)); }
      const miss = NT_L.filter(l => !S.made.has(l) && free('b').some(b => b.l === l));
      let done = false;
      if (miss.length) done = assemble(miss[0]);
      // пара к своей матрице, ближайшая подходящая буква (точка пары — через вращение: пунктир это учитывает)
      if (!done && !S.warm) done = tryAll(mineTpl().filter(c => S.nextSlot(c) >= 0), c => {
        const j = S.nextSlot(c), need = PAIR[c.s[j]], [sx, sy] = S.slot(c, j);
        return tryAll(nts().filter(o => S.fits(c, c.s[j], o.l)).sort((u, v) => Math.hypot(u.x - sx, u.y - sy) - Math.hypot(v.x - sx, v.y - sy)).slice(0, 4),
          o => shoot(o, sx, sy, c.vx, c.vy, /^пара/));
      });
      // своя растущая цепочка — в конец, G и C вперёд; копий мало — строить вторую
      if (!done) {
        const grow = S.ch.filter(c => !c.dead && !c.cp && c.mine && c.s.length < O_TPL);
        const want = mineTpl().length < 2 || (S.warm && grow.length);
        if (want && grow.length) done = tryAll(grow, c => {
          const [ex, ey] = S.pos(c, c.s.length);
          return tryAll(nts().sort((u, v) => (pre ? (/[GC]/.test(v.l) - /[GC]/.test(u.l)) * 9 : 0) + Math.hypot(u.x - ex, u.y - ey) / 9 - Math.hypot(v.x - ex, v.y - ey) / 9).slice(0, 5), o => shoot(o, ex, ey, c.vx, c.vy, /^в цепочку/));
        });
        else if (want && !grow.length && mineTpl().length < 1 + (S.st.split > 0)) {
          const N = nts().sort((u, v) => (pre ? (/[GC]/.test(v.l) - /[GC]/.test(u.l)) : 0));
          done = tryAll(N.slice(0, 5), a => tryAll(N.filter(b => b !== a).sort((u, v) => D(u, a) - D(v, a)).slice(0, 3), b => shoot(a, b.x, b.y, b.vx, b.vy, /^связь/)));
        }
      }
      if (!done && nts().length < 8) done = assemble(null);
      if (!done) cd = .3;
    }
    tick(dt);
  }
  return { done: S.doneAt !== null, failed: !!S.failed, t: Math.round(S.clock), steps: S.steps().map(s => +!!s.d).join(''), kin: S.kin(),
    ch: S.ch.map(c => (c.mine ? '' : '·') + c.s.join('') + (c.cp ? '+' + c.cp.length : '') + ':' + c.hp.toFixed(1)).join(' '),
    free: { b: free('b').length, s: free('s').length, nt: nts().length }, st: S.st, ...log };
};`;

test('«Органика» насквозь: бот рогаткой по пунктиру собирает мир РНК (8 матриц) до того, как лужа высохнет', () => {
  const soup = loadGame().ev('M_SOUP'), M = loadGame().ev('M_PHOS'), won = [];
  for (const [seed, ph] of [[3, M], [5, M], [7, M], [3, M + 1]]) {
    const g = toOrg(seed, soup, ph);
    g.ev(OBOT);
    const r = g.ev('__obot(450)');
    won.push(`зерно ${seed}, фосфатов ${ph}: ${JSON.stringify({ done: r.done, failed: r.failed, t: r.t, steps: r.steps, kin: r.kin, free: r.free })}`);
    assert.ok(r.done && !r.failed, won.join('\n'));
  }
});

// Тупик сырья (найден ботом 01.12, ждёт решения автора): приток с берега идёт, только пока в луже меньше O_LOW частей —
// всех вместе: основания, остовы и нуклеотиды (update: this.n.length < O_LOW). Бульон с перекосом — и лишняя половина
// стоит: 1 фосфат из 10 — 54 основания и 18 остовов, остовы кончаются, а 36 оснований держат приток (на 8 матриц по 5
// нужно не меньше 40 нуклеотидов); 4 фосфата — наоборот, кончаются основания. Бот на зёрнах 3 и 5 в обоих случаях
// сохнет с 2–3 матрицами из 8. Когда автор выберет исправление — снять todo: тот же бот с ph = 1 и ph = 4 должен пройти.
test.todo('«Органика»: бульон с перекосом (1 или 4 фосфата из 10) не запирает приток с берега');
