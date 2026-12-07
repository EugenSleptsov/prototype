// Сквозной прогон «Органики» и «Мира РНК» (продолжение `e2e_bots`): боты-игроки кадрами игры (`tick` — стоп-кадры
// держат мир, бот «кликает дальше»).
// «Органика» (три главы, REVIEW_LEVELS_4_8 О1–О3, О5): раз в 0,5 с бросок рогаткой — буква, которой ровных меньше всех
// (на «Парах» — буква нужной пары), в ближайший остов так, чтобы пунктир сказал «нуклеотид» (со светлой дуги); в лавке —
// первое, на что хватает ✦; шаг «Повернуть остов» — клик мышью по остову в кадре; шаг «В тень камня» — ровный нуклеотид броском
// в тень камня (пунктир «в тень камня»); в засуху — вмёрзшее броском к середине.
// Проверки идут сами (экран закрывается, как закрыл бы игрок). Бульон застывает — клик дальше, «Мир РНК» берёт застывшие нуклеотиды.
// «Мир РНК»: раз в 0,8 с один бросок — тот, чей пунктир (predict) обещает нужное: пару — к своей матрице (в прохладе);
// нуклеотид — в конец своей цепочки (G и C вперёд: крепче в тепле); нет своей цепочки — сцепить два нуклеотида;
// свободных мало — собрать нуклеотид. «Спаривание» — когда хватает ✦.
// Бульон «Молекул» — как у игрока, прошедшего их: M_SOUP соединений, из них фосфатов HPO₃ сколько просит шаг (M_PHOS) и больше.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

const PAUSES = 'if (Cine.stop) Cine.skip(); if (Spot.on) Spot.skip();';
// «Органика» после «Молекул» с бульоном: soup соединений, из них ph фосфатов
function toOrg(seed, soup, ph) {
  const g = loadGame({ seed });
  g.ev('G.started = true; for (let i = 0; i < 5; i++) { advance(); G.trans = 99; }');
  g.ev(`G.stage.soupList = [...Array.from({ length: ${soup - ph} }, () => ({ f: 'HCN', n: 'циановодород', v: 150, src: 'hand', star: false })),
    ...Array.from({ length: ${ph} * O_RING }, () => ({ f: 'H₂CO', n: 'формальдегид', v: 150, src: 'hand', star: false })), // сахар к каждому фосфату (урок 258)
    ...Array.from({ length: 2 }, () => ({ f: 'H₂O', n: 'вода', v: 60, src: 'hand', star: false })), // вода: лужа полная, O_FULL
    ...Array.from({ length: ${ph} }, () => ({ f: 'HPO₃', n: 'метафосфат', v: 360, src: 'hand', star: false }))]`);
  g.ev('G.stage.advanced = true; advance(); G.trans = 99');
  assert.equal(g.ev('G.stage.key'), 'organics');
  return g;
}

const SBOT = `globalThis.__sbot = (gap = .5) => {
  const S = G.stage, dt = 1 / 60; let cd = 1; const log = { thr: 0, ok: 0, buys: [] };
  const free = k => S.n.filter(o => !o.dead && !o.held && !o.fly && o.age > .3 && o.k === k);
  const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const shoot = (a, s) => {
    for (const k of [.3, .45, .65, .9]) {
      const v = k * S.vmax(), t = D(a, s) / v, x = s.x + s.vx * t - a.x, y = s.y + s.vy * t - a.y, L = Math.hypot(x, y) || 1;
      const pr = S.predict(a, x / L * v, y / L * v);
      if (pr.hit && /^нуклеотид/.test(pr.label)) { P.x = a.x; P.y = a.y; S.launch(a, x / L * v, y / L * v); log.ok++; return true; }
    }
    return false;
  };
  let click = 0;
  for (let i = 0; i < 600 * 60 && G.stage === S; i++) { // до перехода: S — объект «Органики», после него тикать «Мир РНК» не нам
    ${PAUSES}
    if (click > 0 && --click === 0) mouse.down = false; // клик по остову: отпустить
    if (S.doneAt !== null) { if (S.iceT > 2) mouse.clicked = true; }
    else if (!click && !Cine.stop && !Spot.on && /^Повернуть остов/.test((S.steps().find(s => !s.d) || {}).t || '') && S.bal() >= S_TURN) {
      const s = S.n.find(o => S.idle(o) && o.k === 's' && !o.sg && o.age > .5 && inView(o.x, o.y, -2));
      if (s) { const [x, y] = W2S(s.x, s.y); mouse.x = x; mouse.y = y; mouse.has = true; mouse.down = true; click = 2; log.turn = (log.turn || 0) + 1; }
      else { P.x = cam.x = S.C.x; P.y = cam.y = S.C.y; }
    }
    else if ((cd -= dt) <= 0 && !Cine.stop && !Spot.on) {
      cd = gap; log.thr++;
      const it = S.shopItems();
      if (it.length && S.bal() >= it[0].c) { log.buys.push(it[0].k + '@' + Math.round(S.clock)); S.buy(0); }
      // УФ (О4): шаг «В тень камня» — ровный нуклеотид броском в тень ближайшего камня, пока пунктир не скажет «в тень камня»
      if (/^В тень камня/.test((S.steps().find(s => !s.d) || {}).t || '')) {
        let sent = false;
        for (const o of S.n.filter(o => S.idle(o) && o.k === 'nt' && !o.cr && !o.shd && !o.sh && o.age > .3).sort((u, v) => D(u, P) - D(v, P)).slice(0, 6)) {
          for (const [mx, my] of S.rocks.map(r => S.shadeMid(r)).sort((u, v) => Math.hypot(u[0] - o.x, u[1] - o.y) - Math.hypot(v[0] - o.x, v[1] - o.y)).slice(0, 3)) {
            const L = Math.hypot(mx - o.x, my - o.y) || 1;
            for (let v = 3; v <= S.vmax() && !sent; v += 1) if (S.predict(o, (mx - o.x) / L * v, (my - o.y) / L * v).label === 'в тень камня') { S.hold(o); S.launch(o, (mx - o.x) / L * v, (my - o.y) / L * v); sent = true; }
            if (sent) break;
          }
          if (sent) break;
        }
        if (sent) { log.shade = (log.shade || 0) + 1; tick(dt); continue; }
      }
      // засуха: вмёрзшее — броском к середине лужи
      const ic = S.n.find(o => o.ice && !o.dead && !o.held);
      if (ic && S.dryAt !== null) { const dx = S.C.x - ic.x, dy = S.C.y - ic.y, L = Math.hypot(dx, dy) || 1; S.hold(ic); S.launch(ic, dx / L * 14, dy / L * 14); log.ice = (log.ice || 0) + 1; tick(dt); continue; }
      const c = S.count(), R = S.exRun, want = R && R.k === 'pairs' ? O_PAIRS[R.m].filter(l => !S.pHave.has(l)) : [];
      const L = NT_L.slice().sort((u, v) => (want.includes(v) - want.includes(u)) * 99 + c.nt[u] - c.nt[v]), SS = free('s');
      let done = false;
      for (const l of L) {
        for (const b of free('b').filter(b => b.l === l).slice(0, 4)) {
          for (const s of SS.sort((u, v) => D(u, b) - D(v, b)).slice(0, 3)) if ((done = shoot(b, s))) break;
          if (done) break;
        }
        if (done) break;
      }
      if (!done) cd = .2;
    }
    tick(dt);
  }
  return { key: G.stage.key, frozen: S.frozen, failed: S.failed, steps: S.steps().map(s => +!!s.d).join(''), hand: S.st.ntHand, crook: S.st.crook, ex: S.exRes, up: S.up, t: Math.round(S.doneAt ?? S.clock), ...log };
};`;

const G_EX = g => g.ev('JSON.stringify(G.stage.exRes) + " глава " + G.stage.chap + " паразитов " + G.stage.st.pz + "/" + G.stage.st.pzKill');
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
      // паразит (глава 3 и дальше): взять и зажать связь — как игрок
      const pz = S.pzOf();
      if (pz.length) { const c = pz[0], [p, q] = [S.pos(c, 0), S.pos(c, 1)]; done = S.lp(c, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); log.pz = (log.pz || 0) + 1; }
      if (!done && miss.length) done = assemble(miss[0]);
      // «Длинная нить» (и глава 1 после матрицы): звенья — в самую длинную свою цепочку до O_MAX, нет такой — новая
      if (!done && (S.exRun && S.exRun.k === 'long' || (S.chap < 2 && S.st.long >= O_TPL))) {
        const grow = S.ch.filter(c => !c.dead && !c.cp && !c.pz && c.mine && c.s.length < O_MAX).sort((u, v) => v.s.length - u.s.length);
        done = tryAll(grow.slice(0, 2), c => { const [ex, ey] = S.pos(c, c.s.length); return tryAll(nts().sort((u, v) => Math.hypot(u.x - ex, u.y - ey) - Math.hypot(v.x - ex, v.y - ey)).slice(0, 5), o => shoot(o, ex, ey, c.vx, c.vy, /^в цепочку/)); });
        if (!done) { const N = nts(); done = tryAll(N.slice(0, 5), a => tryAll(N.filter(b => b !== a).sort((u, v) => D(u, a) - D(v, a)).slice(0, 3), b => shoot(a, b.x, b.y, b.vx, b.vy, /^связь/))); }
      }
      // пара к своей матрице, ближайшая подходящая буква (точка пары — через вращение: пунктир это учитывает)
      if (!done && !S.warm) done = tryAll(mineTpl().filter(c => S.nextSlot(c) >= 0), c => {
        const j = S.nextSlot(c), need = PAIR[c.s[j]], [sx, sy] = S.slot(c, j);
        return tryAll(nts().filter(o => S.fits(c, c.s[j], o.l)).sort((u, v) => Math.hypot(u.x - sx, u.y - sy) - Math.hypot(v.x - sx, v.y - sy)).slice(0, 4),
          o => shoot(o, sx, sy, c.vx, c.vy, /^пара/));
      });
      // своя растущая цепочка — в конец, G и C вперёд; копий мало — строить вторую
      if (!done) {
        const grow = S.ch.filter(c => !c.dead && !c.cp && !c.pz && c.mine && c.s.length < O_TPL);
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

test('«Органика» и «Мир РНК» насквозь: бот проходит три главы с проверками и засуху, застывший бульон кормит матрицы (8 матриц до того, как лужа высохнет)', () => {
  const soup = 10, M = 2, won = []; // как у прежних «Молекул» (M_SOUP, M_PHOS; уровень убран в уроке 279)
  // 1 и 4 фосфата из 10 — бульон с перекосом: приток считает, сколько выйдет нуклеотидов, и не запирается (01.12)
  for (const [seed, ph] of [[3, M], [9, M + 1], [9, 1]]) {
    const g = toOrg(seed, soup, ph);
    g.ev(SBOT);
    const s = g.ev('__sbot()'), f = s.frozen;
    won.push(`зерно ${seed}, фосфатов ${ph}: бульон ${JSON.stringify({ key: s.key, done: f && f.done, crn: f && f.crn, lost: f && f.lost, rest: f && f.rest, steps: s.steps, hand: s.hand, ex: s.ex, up: s.up, t: s.t, turn: s.turn, ice: s.ice, shade: s.shade, buys: s.buys })}`);
    assert.equal(s.key, 'rna', won.join('\n'));
    assert.ok(!s.failed && f.done >= g.ev('S_POOL_N') && /^1+$/.test(s.steps), won.join('\n'));
    g.ev('G.trans = 99');
    g.ev(OBOT);
    const r = g.ev('__obot(900)'); // часы лужи стоят на проверках (и перед ними): кадров больше, чем R_LIFE
    won.push(`  мир РНК: ${JSON.stringify({ done: r.done, failed: r.failed, t: r.t, steps: r.steps, kin: r.kin, free: r.free, ex: G_EX(g), pz: r.pz })}`);
    assert.ok(r.done && !r.failed, won.join('\n'));
  }
  if (process.env.BOT_LOG) console.log(won.join('\n'));
});
