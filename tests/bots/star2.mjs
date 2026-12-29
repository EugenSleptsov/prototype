// Бот прототипа уровня 4 с внешним слоем (?stars=1, s_star2.js). Недра играет бот «Звёзд» (tests/bots/stars.mjs) — тот же код,
// снаружи — свой: летит к ближней гуще газа или к звезде меньше себя, обходит больших, дыру и волну; зажимает, когда набрал
// массу на новое топливо или когда газа в кольце много, отпускает на золотой дуге (доля opt.at). Ныряет и выныривает кнопкой (S.buy),
// выныривает по заданию и когда горючего мало. opt.idle — на вызовах ничего не делает; opt.lazy — не сжимается без нужды.
import { BOT } from './stars.mjs';

const OUT = `const gasAct = S => {
    job = null; R.outT = (R.outT || 0) + dt;
    if (S.go) { mouse.down = false; return; }
    const r = S.r(), K = S.vs(), at = opt.at ?? .76, D = o => Math.hypot(o.x - P.x, o.y - P.y), clu = S.exRun && S.exRun.k === 'clu', bh = S.exRun && S.exRun.k === 'hole';
    // сжатие: держать до золотой дуги
    if (S.sq) { mouse.down = S.sq.t / SU_SQT < at; }
    else {
      const ring = r + (SU_REACH + SU_GULP) * K, nG = S.gas.filter(g => g.age > 0 && D(g) < ring).length, nS = S.bs.filter(s => !s.sn && s.m < S.m * SU_OWN && D(s) < ring).length;
      const calm = !S.rob && S.inv <= 0 && !S.bs.some(s => s.m >= S.m && D(s) < S.rOf(s.m) + r + 4 * K);
      mouse.down = !S.held0 && (S.ripe() || (!opt.lazy && calm && (gT -= dt) <= 0 && (nG > 8 || nS > 1)));
      if (mouse.down) { gT = 3.5; R.sq = (R.sq || 0) + 1; }
    }
    // куда лететь
    if ((gRt -= dt) <= 0) {
      gRt = .2; let b = null, bs = -1; const far = 18 * K;
      const near = S.gas.filter(g => g.age > 0 && D(g) < far);
      for (const g of near) { const d = D(g); let n = 0; for (const h of near) if (Math.abs(h.x - g.x) + Math.abs(h.y - g.y) < 2 * K) n++; if (bh && !g.rich) continue; const v = (g.m ? 30 : g.rich ? n * 2 : n) / (2 * K + d) * (clu ? .05 : 1); if (v > bs) { bs = v; b = g; } }
      for (const s of S.bs) { if (s.sn || s.m >= S.m * SU_OWN) continue; const d = D(s); if (d > far || bh) continue; const v = (S.need() !== null && s.m < S.m * .1 && !clu ? 4 : 22) / (2 * K + d); if (v > bs) { bs = v; b = s; } }
      gt = b;
    }
    let vx = 0, vy = 0; if (gt) { const d = D(gt) || 1; vx = (gt.x - P.x) / d; vy = (gt.y - P.y) / d; }
    const away = (o, safe, k) => { const d = D(o) || 1e-6; if (d < safe) { const w = k * (1 - d / safe); vx += (P.x - o.x) / d * w; vy += (P.y - o.y) / d * w; } };
    for (const s of S.bs) if (s.m >= S.m * SU_OWN || s.sn) away(s, S.rOf(s.m) + r + (s.sn ? 12 : 4) * K, 4);
    if (S.hole) away(S.hole, (opt.hole ?? 4) * K, 7);
    if (S.wave && !S.wave.hit) away(S.wave, 15 * K, 3);
    const L = Math.hypot(vx, vy) || 1; __aimW(P.x + vx / L * 7 * K, P.y + vy / L * 7 * K);
    if (S.fuel >= 2 && S.rest() > S.life * .8) { const cur = S.steps0().find(s => !s.d); if (cur && !S.sq && !/масс|Зажечь|дыра/i.test(cur.t) && S.shopItems().length) S.buy(0); }
    if (S.exDue() && !S.exRun && !S.exDue().out && S.shopItems().length) S.buy(0);
  };
  // ---- недра`;
const UP = `const coreAct = S => {
    if (S.go) { mouse.down = false; job = null; return; }
    if (!job && S.doneAt === null) { const cur = S.steps0().find(s => !s.d); if ((cur && /Вынырнуть|Дорасти|Зажечь/.test(cur.t)) || (S.rest() < 20 && !S.exRun && S.readyAt === null) || (S.exDue() && S.exDue().out)) { mouse.down = false; if (S.shopItems().length) { S.buy(0); return; } } }`;
export const BOT2 = BOT.replace('__bot_stars', '__bot_star2').replace(/const gasAct = S => \{[\s\S]*?\n {2}\};\n {2}\/\/ ---- недра/, () => OUT).replace('const coreAct = S => {', () => UP)
  .replace("made: JSON", "m: +S0.m.toFixed(2), out: Math.round(R.outT || 0), sq: R.sq || 0, nst: JSON.stringify(S0.nst), made: JSON");
