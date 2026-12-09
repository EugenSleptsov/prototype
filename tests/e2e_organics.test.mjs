// Сквозной прогон «Органики» (продолжение `e2e_bots`): боты-игроки кадрами игры (`tick` — стоп-кадры
// держат мир, бот «кликает дальше»).
// «Органика» (три главы, REVIEW_LEVELS_4_8 О1–О3, О5): раз в 0,5 с бросок рогаткой — буква, которой ровных меньше всех
// (на «Парах» — буква нужной пары), в ближайший остов так, чтобы пунктир сказал «нуклеотид» (со светлой дуги); в лавке —
// первое, на что хватает ✦; шаг «Повернуть остов» — клик мышью по остову в кадре; шаг «В тень камня» — ровный нуклеотид броском
// в тень камня (пунктир «в тень камня»); в засуху — вмёрзшее броском к середине.
// Проверки идут сами (экран закрывается, как закрыл бы игрок). Бульон застывает — клик дальше, «Мир РНК» берёт застывшие нуклеотиды.
// «Мир РНК» (с урока 312 — «Путь буквы») здесь только принимает бульон; его бот — tests/bots/rna.mjs (e2e_bot_rna.test.mjs).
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

test('«Органика» насквозь: бот проходит три главы с проверками и засуху; застывший бульон целиком ложится буквами в тор «Мира РНК» (урок 312)', () => {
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
    // «Мир РНК» — «Путь буквы» (урок 312): буквы застывшего бульона ×CARRY_K.rna — осколки и одиночные буквы в торе;
    // уровень до конца проходит его бот (e2e_bot_rna.test.mjs, путь «из «Органики»»)
    const n = g.ev(`G.stage.c.filter(c => c.k === 'frag').reduce((n, c) => n + c.s.length, 0)`), K = g.ev('CARRY_K.rna');
    const want = ['A', 'U', 'G', 'C'].reduce((t, l) => t + ((f.nt || {})[l] || 0) + ((f.cr || {})[l] || 0), 0) * K;
    won.push(`  мир РНК: букв в торе ${n} из ${want}`);
    assert.ok(n > 0 && n === want, won.join('\n'));
  }
  if (process.env.BOT_LOG) console.log(won.join('\n'));
});
