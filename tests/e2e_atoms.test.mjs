// Сквозной прогон «Атомов» (продолжение `e2e_bots`): бот-игрок с мышью проходит уровень кадрами игры (`tick` — стоп-кадры
// держат мир, бот «кликает дальше», как человек). Лукошко идёт за курсором; мало электронов — к гуще свободных, зажать
// и подержать (рядом с одетыми ионами — не дольше 1,5 с, пока сеть не шире безопасной), отпустить; хватает горсти на
// нужный голый ион целиком — подвести лукошко вплотную и кликнуть. Улучшения лукошка — за лишние ✦.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function to(key, seed) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== key) g.ev('advance(); G.trans = 99');
  return g;
}
const PAUSES = 'if (Cine.stop) Cine.skip(); if (Spot.on) Spot.skip();';

// lawLast — «Рекомбинацию» купить, когда тяжёлые одеты (закон сам одевает ионы, и ручных тяжёлых не остаётся — см. todo ниже)
const ABOT = `globalThis.__abot = (secs, react = .25, lawLast = false) => {
  const S = G.stage, dt = 1 / 60; let mode = 'go', hold = 0, think = 0, tgt = null; const log = { nets: 0, pours: 0, buys: [] };
  mouse.has = true; mouse.idle = false;
  const d = o => Math.hypot(torD(o.x - P.x), torD(o.y - P.y));
  const aim = (x, y) => { const [sx, sy] = W2S(P.x + torD(x - P.x), P.y + torD(y - P.y)); mouse.x = clamp(sx, 10, G.W - 10); mouse.y = clamp(sy, 10, G.H - 10); };
  const free = r => S.el.filter(e => !e.dead && !e.net && e.fly === undefined && d(e) < r);
  // нужен: элемент ещё не набран, ион не одет и больше половины электронов на него посадишь ты (иначе в счёт не пойдёт)
  const want = () => S.ions.filter(i => !i.dead && !i.dn && i.Z in S.need && (S.dressed[i.Z] || 0) < S.need[i.Z] && i.ne + (i.pend || 0) < i.Z && i.ne * 2 < i.Z);
  const heavyDone = () => AT_NEED.every(Z => Z < 3 || (S.dressed[Z] || 0) >= S.need[Z]);
  for (let i = 0; i < secs * 60 && S.doneAt === null; i++) {
    ${PAUSES}
    if (!Cine.stop && !Spot.on && (think -= dt) <= 0) {
      think = react;
      const it = S.shopItems(), law = it.findIndex(x => x.k === 'rec'), cold = it.findIndex(x => x.k === 'cold'), cap = it.findIndex(x => x.k === 'cap');
      const spare = S.rs.rec || (lawLast && S.bal() >= 60);
      if (law >= 0 && S.bal() >= it[law].c && (!lawLast || heavyDone())) { S.buy(law); log.buys.push('rec@' + Math.round(S.clock)); }
      else if (spare && cold >= 0 && S.bal() >= it[cold].c + 10) { S.buy(cold); log.buys.push('cold@' + Math.round(S.clock)); }
      else if (spare && cap >= 0 && S.bal() >= it[cap].c + 10) { S.buy(cap); log.buys.push('cap@' + Math.round(S.clock)); }
      if (mode === 'go') {
        const W = want().sort((u, v) => d(u) - d(v));
        tgt = W.find(io => io.Z - io.ne - (io.pend || 0) <= S.bk.n) || null;
        if (!tgt) { // горсти не хватает ни на один — к гуще свободных электронов
          const E = free(9); let best = null, bn = 0;
          for (const e of E) { const n = E.filter(f => Math.hypot(f.x - e.x, f.y - e.y) < 3).length; if (n > bn) { bn = n; best = e; } }
          if (best) aim(best.x, best.y); else if (W[0]) aim(W[0].x, W[0].y);
          if (best && d(best) < 4.5) { mode = 'net'; hold = 0; mouse.down = true; log.nets++; }
        } else aim(tgt.x, tgt.y);
      }
    }
    if (mode === 'net') { // держит сеть и ведёт её к ближнему электрону
      hold += dt;
      const E = free(7).sort((u, v) => d(u) - d(v)); if (E[0]) aim(E[0].x, E[0].y);
      const risky = S.ions.some(io => !io.dead && io.ne > 0 && io.Z !== 2 && d(io) < 4.5);
      if (hold > (risky ? 1.5 : 2.6) || S.bk.n + S.el.filter(e => e.net).length >= S.cap()) { mouse.down = false; mode = 'go'; think = .5; }
    } else if (mode === 'go' && tgt && !tgt.dead) {
      aim(tgt.x, tgt.y);
      if (d(tgt) < .9 && !mouse.down) { mouse.down = true; mode = 'tap'; hold = 0; }
    } else if (mode === 'tap' && (hold += dt) > 2 / 60) { mouse.down = false; mode = 'go'; log.pours++; think = .4; tgt = null; }
    tick(dt);
  }
  mouse.down = false;
  return { done: S.doneAt !== null, failed: !!S.failed, t: Math.round(S.clock), steps: S.steps().map(s => +!!s.d).join(''),
    dressed: AT_NEED.map(Z => atSym(Z) + (S.dressed[Z] || 0) + '/' + S.need[Z]).join(' '), ...log, left: S.left() };
};`;

test('«Атомы» насквозь: бот с мышью (сеть, горсть, закон последним) одевает атомы для молекул до остывания', () => {
  const won = [];
  for (const seed of [3, 5, 7]) {
    const g = to('atoms', seed);
    g.ev(ABOT);
    const r = g.ev('__abot(420, .25, true)');
    won.push(`зерно ${seed}: ${JSON.stringify(r)}`);
    assert.ok(r.done && !r.failed, won.join('\n'));
    assert.ok(r.t < 240, `быстрее часов остывания (A_LATE): ${won.join('\n')}`);
  }
});

// Ловушка (найдена ботом 01.12, ждёт решения автора): шаги просят закон третьим, а «Рекомбинация» за секунды одевает
// ионы в счёте доли — и тяжёлые C, N, O, P, S — почти до Z − 1; пыль соседних сверхновых приходит так же (inflow).
// В счёт идёт атом, где половину электронов посадил ты (seat: hN·2 ≥ Z), и shortOf считает эти ионы «рядом» —
// новая пыль не идёт. Бот, купивший закон сразу (тот же, lawLast = false), на зёрнах 3 и 5 остывает на 300 с
// с 0–3 тяжёлыми из 15. Когда автор выберет исправление — снять todo: тот же бот с lawLast = false должен пройти.
test.todo('«Атомы»: закон «Рекомбинация», купленный по порядку шагов, не отнимает у игрока тяжёлые атомы');
