// Бот уровня 8 «Мир РНК» — последнего (бриф pipeline/BRIEF_BOT.md): ведёт до конца игры — G.ended и серия лора итога сыграна
// (экран конца встаёт после неё). Каждый кадр — __frame() из common.mjs; руки — только мышью (жесты GEST из organics.mjs).
//
// Раз в 0,6 с одно дело (приёмы бота e2e_organics, перенесены под мышь и кадр): паразит в кадре — взять и зажать его связь;
// нет буквы, собранной рукой, — собрать; «Длинная нить» — звенья в самую длинную свою цепочку (до O_MAX), нет её — сцепить два;
// в прохладе — пара к своей матрице (ближайшая подходящая буква, пунктир «пара»); копий мало — своя растущая цепочка (G и C
// вперёд: крепче в тепле) или новая из двух; свободных мало — собрать нуклеотид. Закон «Спаривание» — когда хватает ✦.
// Нечего делать в кадре — тянет карту: к паразиту, к своей матрице, к своей цепочке, к нуклеотидам.
// Наследство любое: застывший бульон «Органики» или «с нуля» (по 10 ровных каждой буквы).
import { GEST } from './organics.mjs';

export const BOT = GEST + `
globalThis.__bot_rna = (maxSec = 900) => {
  const S = G.stage, dt = 1 / 60, gap = .6;
  const log = { thr: 0, cancel: 0, clk: 0, lp: 0, pan: 0, lost: 0, nt: 0, bond: 0, ext: 0, pair: 0, pz: 0, wait: 0, buys: [] };
  const E = __gestOR(S, log);
  const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const cur = () => (S.steps().find(s => !s.d) || {}).t || '';
  const vis = (o, m = -1) => inView(o.x, o.y, m);
  const cd0 = (u, v) => Math.hypot(u.x - cam.x, u.y - cam.y) - Math.hypot(v.x - cam.x, v.y - cam.y);
  const grab = o => S.sl.pick(o.x, o.y) === o;
  const KS = [.3, .38, .45, .55, .65, .78, .9];
  // T() — цель сейчас {x, y, vx, vy} или null (её больше нет); бросок, пока пунктир не скажет re
  const aimAt = (a, T, re) => {
    const o = T(); if (!o || !inView(o.x, o.y, 1)) return null;
    for (const k of KS) {
      const v = k * S.vmax(), t = D(a, o) / v, x = o.x + (o.vx || 0) * t - a.x, y = o.y + (o.vy || 0) * t - a.y, L = Math.hypot(x, y) || 1, vx = x / L * v, vy = y / L * v;
      if (!E.ok(a, vx, vy)) continue;
      const pr = S.predict(a, vx, vy);
      if (pr.hit && re.test(pr.label)) return [vx, vy];
    }
    return null;
  };
  const go = (a, T, re, tag) => { if (!aimAt(a, T, re)) return false; E.throw(a, b => aimAt(b, T, re), re, 10); log[tag]++; return true; };
  const tryAll = (L, f) => { for (const x of L) if (f(x)) return true; return false; };
  const free = k => S.n.filter(o => !o.dead && !o.held && !o.fly && o.age > .3 && o.k === k && (k !== 'nt' || o.thrown > 3));
  const inv = L => L.filter(o => vis(o) && grab(o));
  const nts = () => inv(free('nt'));
  const mine = () => S.ch.filter(c => !c.dead && c.mine && !c.pz);
  const mineTpl = () => mine().filter(c => S.isTpl(c));
  const endT = c => () => c.dead || c.cp || c.held || c.s.length >= O_MAX ? null : (([x, y]) => ({ x, y, vx: c.vx, vy: c.vy }))(S.pos(c, c.s.length));
  const GC = o => /[GC]/.test(o.l) ? 1 : 0;
  const NT = /^нуклеотид/, END = /^в цепочку/, BOND = /^связь/, PAIRRE = /^пара/;
  const assemble = l => { // буква l (или любая) — в ближайший остов в кадре
    const B = inv(free('b')).filter(b => !l || b.l === l).sort(cd0), SS = free('s').filter(s => vis(s, 1));
    return tryAll(B.slice(0, 6), b => tryAll(SS.sort((u, v) => D(u, b) - D(v, b)).slice(0, 3), s => go(b, () => (s.dead || s.held ? null : s), NT, 'nt')));
  };
  const bond = gc => { const N = nts().sort((u, v) => (gc ? GC(v) - GC(u) : 0) || cd0(u, v)); return tryAll(N.slice(0, 5), a => tryAll(N.filter(b => b !== a).sort((u, v) => D(u, a) - D(v, a)).slice(0, 3), b => go(a, () => (S.idle(b) ? b : null), BOND, 'bond'))); };
  const extend = (c, gc) => { const T = endT(c), e = T(); if (!e) return false; return tryAll(nts().sort((u, v) => (gc ? (GC(v) - GC(u)) * 9 : 0) + Math.hypot(u.x - e.x, u.y - e.y) / 9 - Math.hypot(v.x - e.x, v.y - e.y) / 9).slice(0, 5), o => go(o, T, END, 'ext')); };
  let cd = 1;
  const decide = () => {
    if (S.doneAt !== null) { cd = .3; return; }
    // закон «Спаривание» — когда хватает ✦ (шаг главы 3)
    const it = S.shopItems(), law = it.findIndex(x => x.k === 'pair');
    if (law >= 0 && S.bal() >= it[law].c) { S.buy(law); log.buys.push('pair@' + Math.round(S.clock)); return; }
    // паразит: взять и зажать связь
    const pz = S.pzOf().sort(cd0);
    for (const c of pz) {
      if (!vis(c, -1)) continue;
      for (let k = 1; k < c.s.length; k++) {
        const [p, q] = [S.pos(c, k - 1), S.pos(c, k)], x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2;
        if (inView(x, y, -1) && S.sl.pick(x, y) === c && S.lpAt(c, x, y)) { E.lp(c, x, y); log.pz++; return; }
      }
    }
    if (pz.length && E.pan(pz[0].x, pz[0].y)) return;
    const miss = NT_L.filter(l => !S.made.has(l) && free('b').some(b => b.l === l));
    if (miss.length && assemble(miss[0])) return;
    // «Длинная нить» (и глава 1 после матрицы): звенья — в самую длинную свою цепочку до O_MAX, нет такой — сцепить два
    if (S.exRun && S.exRun.k === 'long' || (S.chap < 2 && S.st.long >= O_TPL)) {
      const grow = mine().filter(c => !c.cp && c.s.length < O_MAX && vis(c, 2)).sort((u, v) => v.s.length - u.s.length);
      if (tryAll(grow.slice(0, 2), c => extend(c, false)) || bond(false)) return;
    }
    // пара к своей матрице в прохладе (место пары — с вращением: пунктир его учитывает)
    if (!S.warm && tryAll(mineTpl().filter(c => S.nextSlot(c) >= 0 && vis(c, 2)).sort(cd0), c => {
      const j = S.nextSlot(c), T = () => { if (c.dead || S.nextSlot(c) !== j) return null; const [x, y] = S.slot(c, j); return { x, y, vx: c.vx, vy: c.vy }; }, [sx, sy] = S.slot(c, j);
      return tryAll(nts().filter(o => S.fits(c, c.s[j], o.l)).sort((u, v) => (u.cr - v.cr) * 99 + Math.hypot(u.x - sx, u.y - sy) - Math.hypot(v.x - sx, v.y - sy)).slice(0, 4), o => go(o, T, PAIRRE, 'pair'));
    })) return;
    // своя растущая цепочка — в конец, G и C вперёд; копий мало — строить вторую
    const grow = mine().filter(c => !c.cp && c.s.length < O_TPL), want = mineTpl().length < 2 || (S.warm && grow.length);
    if (want && grow.length && tryAll(grow.filter(c => vis(c, 2)), c => extend(c, true))) return;
    if (want && !grow.length && mineTpl().length < 1 + (S.st.split > 0) && bond(true)) return;
    if (nts().length < 8 && assemble(null)) return;
    // в кадре дела нет: карта — к своей матрице (в прохладе), к своей цепочке, к нуклеотидам
    const tp = !S.warm ? mineTpl().filter(c => S.nextSlot(c) >= 0).sort(cd0)[0] : null;
    const gw = want ? grow.slice().sort(cd0)[0] : null;
    const to = tp || gw;
    if (to && !vis(to, -3) && E.pan(to.x, to.y)) return;
    if (!to && nts().length < 3) { const N = free('nt').sort(cd0).slice(0, 5); if (N.length) { const x = N.reduce((t, o) => t + o.x, 0) / N.length, y = N.reduce((t, o) => t + o.y, 0) / N.length; if (E.pan(x, y)) return; } }
    log.wait++; cd = .3;
  };
  const chs = [], chm = {};
  const acc = pz => { const k = G.ended ? 'конец' : S.doneAt !== null ? 'итог' : S.chap; let e = chm[k]; if (!e) { e = chm[k] = { ch: k, f: 0, p: 0 }; chs.push(e); } e.f++; if (!pz) e.p++; };
  let f = 0;
  // до конца: уровень сменился (не бывает: последний) или игра кончилась и серия лора итога сыграна
  while (f < maxSec * 60 && G.stage === S && !(G.ended && !Lore.busy())) {
    const pz = !!(Lore.run || Cine.stop || Spot.on);
    if (!pz && !G.prev && !G.ended) {
      if (E.g) E.step();
      else if ((cd -= dt) <= 0) { cd = gap; decide(); if (E.g) E.step(); }
    }
    acc(pz); __frame(); f++;
  }
  mouse.down = false;
  const ok = G.ended && !S.failed && !Lore.busy();
  const why = ok ? '' : !G.ended ? 'время вышло: шаг «' + cur() + '», часы ' + Math.round(S.clock) + ' из ' + Math.round(S.life) : S.failed ? 'лужа высохла: рода ' + S.kin() + ' из ' + O_GOAL : 'серия лора итога не кончилась';
  return { ok, why, secs: Math.round(f / 60), clock: Math.round(S.doneAt ?? S.clock), ended: !!G.ended, failed: !!S.failed,
    chapters: chs.map(e => ({ ch: e.ch, secs: Math.round(e.f / 6) / 10, play: Math.round(e.p / 6) / 10 })),
    steps: S.steps0().map(s => +!!s.d).join(''), kin: S.kin(), ex: S.exRes, pz: S.st.pz + '/' + S.st.pzKill, ups: [...S.ups],
    st: { bonds: S.st.bonds, hand: S.st.hand, auto: S.st.auto, split: S.st.split, pop: S.st.pop, tear: S.st.tear }, ...log };
};
`;
