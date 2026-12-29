// Бот уровня 5 «Атомы» для сквозного прогона (бриф pipeline/BRIEF_BOT.md): играет с кадра входа до выхода с уровня,
// каждый кадр — __frame() из tests/bots/common.mjs (паузы читает и закрывает ✕, лор идёт сам).
// Основа — бот e2e_atoms (лукошко идёт за курсором; мало электронов — к гуще свободных, зажать и подержать сеть, рядом с одетыми
// ионами не дольше 1,5 с; горсти хватает на нужный голый ион целиком — подвести вплотную и кликнуть), плюс главы и проверки:
// «Улов» — сеть за сетью у облака, каждую до UL_N электронов (мелкая даёт одно очко), полное лукошко — горстью на голые ионы; «Волна» — сеть по отсчёту у края,
// чтобы раскрылась к приходу лучей; «Ударная волна» — одевать ионы перед фронтом; «Запас» — любые голые тяжёлые. opt.idle — на вызовах ничего не делает.
// Правила игры бот не трогает; состояние только читает.
export const BOT = `globalThis.__bot_atoms = (maxSec = 900, react = .25, opt = {}) => {
  const S = G.stage, dt = 1 / 60, log = { nets: 0, pours: 0, ulNets: 0, rayNets: 0, law: 0 }, chapters = [];
  const UL_N = opt.ulN ?? 6; let mode = 'go', hold = 0, think = 0, tgt = null, f = 0, chap = S.chap, chT = 0, hMax = 0;
  mouse.has = true; mouse.idle = false; mouse.down = false;
  const d = o => Math.hypot(torD(o.x - P.x), torD(o.y - P.y));
  const aim = (x, y) => { const [sx, sy] = W2S(P.x + torD(x - P.x), P.y + torD(y - P.y)); mouse.x = clamp(sx, 10, G.W - 10); mouse.y = clamp(sy, 10, G.H - 10); };
  const free = r => S.el.filter(e => !e.dead && !e.net && e.fly === undefined && d(e) < r);
  // нужен: элемент ещё не набран, ион не одет и хотя бы половину электронов на него посадишь ты (иначе в счёт не пойдёт);
  // на «Запасе» — любой тяжёлый, на «Ударной волне» — любой ион перед фронтом (очки за целый атом)
  const want = () => S.ions.filter(i => !i.dead && !i.dn && i.Z in S.need && ((S.dressed[i.Z] || 0) < S.need[i.Z] || (S.resOn() && i.Z > 2) || (S.front && !S.hotAt(i.x, i.y))) && i.ne + (i.pend || 0) < i.Z && ((i.hN || 0) + i.Z - i.ne) * 2 >= i.Z && !S.hotAt(i.x, i.y));
  // лучи волны, что ещё идут к лукошку (жёсткие, не перечёркнутые)
  const rays = () => S.ph.filter(p => p.wv && p.hard && !p.dead && !p.cut && ((P.x - p.x) * p.vx + (P.y - p.y) * p.vy) > 0 && Math.hypot(torD(p.x - P.x), torD(p.y - P.y)) < 16);
  for (; f < maxSec * 60; f++) {
    if (G.ended || G.stage !== S) break;
    if (S.chap !== chap) { chapters.push({ ch: chap, secs: +((f - chT) / 60).toFixed(1) }); chap = S.chap; chT = f; }
    const held = Lore.run || Cine.stop || Spot.on || G.paused;
    if (S.rs.rec && !log.law) log.law = Math.round(S.clock);
    if (held || S.doneAt !== null || (opt.idle && S.exRun)) { if (S.doneAt !== null || opt.idle) { mouse.down = false; mode = 'go'; } __frame(); continue; }
    const UL = S.exOn('ul'), RY = rays();
    if (mode === 'go' && (think -= dt) <= 0) {
      think = react;
      const HE = UL && S.bk.n >= 20 ? S.ions.filter(i => !i.dead && i.ne + (i.pend || 0) < i.Z && d(i) < 14).sort((u, w) => d(u) - d(w))[0] : null;
      tgt = null; if (HE) { tgt = HE; aim(HE.x, HE.y); } // лукошко полно — рассыпать
      else if (UL) { // «Улов»: к облаку, где больше электронов, — и сеть
        const C = S.clouds.filter(c => c.gone < 0 && S.cloudLive(c) > 0).sort((u, w) => d(u) - d(w))[0];
        if (C) { aim(C.x, C.y); if (d(C) < C.r * .8) { mode = 'ul'; hold = 0; hMax = 2.6; mouse.down = true; log.ulNets++; } }
        else { const E = free(9).sort((u, w) => d(u) - d(w)); if (E[0]) { aim(E[0].x, E[0].y); if (d(E[0]) < 2) { mode = 'ul'; hold = 0; hMax = 2.6; mouse.down = true; log.ulNets++; } } }
      } else if (S.exOn('wv')) { if (S.wave) aim(S.wave.x, S.wave.y); else { mouse.x = G.W / 2; mouse.y = G.H / 2; } // «Волна»: встать на полосу, сеть — по отсчёту у края, чтобы она раскрылась к приходу лучей; без волны — стоять
        if (S.wave && S.wave.t > 2.4) { mode = 'ray'; hold = 0; mouse.down = true; log.rayNets++; }
      } else if (RY.length) { // лучи волны идут: встать на путь ближнего и держать сеть
        const p = RY.sort((u, w) => d(u) - d(w))[0], L = Math.hypot(p.vx, p.vy) || 1, ux = p.vx / L, uy = p.vy / L, s = (P.x - p.x) * ux + (P.y - p.y) * uy;
        aim(p.x + ux * s, p.y + uy * s);
        if (d(p) < 9) { mode = 'ray'; hold = 0; mouse.down = true; log.rayNets++; }
      } else {
        // «Ударная волна»: к каждому, до кого фронт не дойдёт раньше, — сначала тяжёлый; электронов мало — к облаку, пока не хватит хоть на углерод
        const F = S.front, ttf = i => (torD(i.x - F.x) * F.ux + torD(i.y - F.y) * F.uy - F.pos) / F.V, W0 = want().sort((u, w) => d(u) - d(w));
        const W = F ? W0.filter(i => i.Z > 2 && ttf(i) > d(i) / 10 + 1).sort((u, w) => w.Z - u.Z) : W0;
        tgt = W.find(io => io.Z - io.ne - (io.pend || 0) <= S.bk.n) || null;
        if (!tgt) { // горсти не хватает ни на один — к гуще свободных электронов (облако — гуще всего)
          const E = free(9); let best = null, bn = 0;
          for (const e of E) { const n = E.filter(q => Math.hypot(q.x - e.x, q.y - e.y) < 3).length; if (n > bn) { bn = n; best = e; } }
          const C = S.clouds.filter(c => c.gone < 0 && S.cloudLive(c) > 3 && d(c) < 14 && !S.hotAt(c.x, c.y)).sort((u, w) => d(u) - d(w))[0];
          if (C && (!best || bn < 4)) { aim(C.x, C.y); if (d(C) < C.r * .8) { mode = 'net'; hold = 0; mouse.down = true; log.nets++; } }
          else { if (best) aim(best.x, best.y); else if (W[0]) aim(W[0].x, W[0].y);
            if (best && d(best) < 4.5) { mode = 'net'; hold = 0; mouse.down = true; log.nets++; } }
        } else aim(tgt.x, tgt.y);
      }
    }
    const risky = () => S.ions.some(io => !io.dead && io.ne > 0 && io.Z !== 2 && d(io) < 4.5);
    if (mode === 'net') { // держит сеть и ведёт её к ближнему электрону
      hold += dt;
      const E = free(7).sort((u, w) => d(u) - d(w)); if (E[0]) aim(E[0].x, E[0].y);
      if (hold > (risky() ? 1.5 : 2.6) || S.bk.n + S.el.filter(e => e.net).length >= BK_CAP) { mouse.down = false; mode = 'go'; think = .4; }
    } else if (mode === 'ul') { // сеть у облака — коротко, чтобы следующая успела в комбо
      hold += dt;
      if (hold > .3 && S.net && S.net.n >= UL_N || hold > hMax || !S.net && hold > .1) { mouse.down = false; mode = 'go'; think = .3; }
    } else if (mode === 'ray') { // держит сеть, пока лучи идут мимо (рядом с одетыми — не шире безопасной)
      hold += dt;
      const R2 = rays(), WV = S.exOn('wv'); if (R2.length && !WV) { const p = R2.sort((u, w) => d(u) - d(w))[0], L = Math.hypot(p.vx, p.vy) || 1, ux = p.vx / L, uy = p.vy / L, s = (P.x - p.x) * ux + (P.y - p.y) * uy; aim(p.x + ux * s, p.y + uy * s); }
      if (WV ? !S.net && hold > .1 : !R2.length || hold > (risky() ? 1.6 : 2.6)) { mouse.down = false; mode = 'go'; think = .2; }
    } else if (mode === 'go' && tgt && !tgt.dead) {
      aim(tgt.x, tgt.y);
      if (d(tgt) < .9 && !mouse.down) { mouse.down = true; mode = 'tap'; hold = 0; }
    } else if (mode === 'tap' && (hold += dt) > 2 / 60) { mouse.down = false; mode = 'go'; log.pours++; think = .4; tgt = null; }
    __frame();
  }
  mouse.down = false;
  chapters.push({ ch: chap, secs: +((f - chT) / 60).toFixed(1) });
  const left = G.ended || G.stage !== S, cur = (S.steps().find(s => !s.d) || {}).t || '';
  return { ok: left && !S.failed, why: !left ? 'не вышел за ' + maxSec + ' с: ' + cur : S.failed ? 'туманность остыла сама: ' + cur : '', secs: +(f / 60).toFixed(1),
    age: Math.round(S.age()), ex: JSON.stringify(S.exRes), dressed: AT_NEED.map(Z => atSym(Z) + (S.dressed[Z] || 0) + '/' + S.need[Z]).join(' '),
    nets: log.nets, ulNets: log.ulNets, rayNets: log.rayNets, pours: log.pours, cut: S.st.cut, law: log.law, res: AT_HV.map(Z => atSym(Z) + S.resN(Z)).join(' '), chapters };
};`;
