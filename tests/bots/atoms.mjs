// Бот уровня 5 «Атомы» для сквозного прогона (бриф pipeline/BRIEF_BOT.md): играет с кадра входа до выхода с уровня,
// каждый кадр — __frame() из tests/bots/common.mjs (паузы читает и закрывает ✕, лор идёт сам).
// Основа — бот e2e_atoms (лукошко идёт за курсором; мало электронов — к гуще свободных, зажать и подержать сеть, рядом с одетыми
// ионами не дольше 1,5 с; горсти хватает на нужный голый ион целиком — подвести вплотную и кликнуть), плюс главы и проверки:
// «Улов» — сеть за сетью у облака, каждую до UL_N электронов (мелкая даёт одно очко), полное лукошко — горстью на голые ионы; «Волна» — сеть по отсчёту у края,
// чтобы раскрылась к приходу лучей; «Ударная волна» — одевать ионы перед фронтом; «Запас» — любые голые тяжёлые. opt.idle — на вызовах ничего не делает.
// Горячий фронт глав 2 и 3 (урок 356), opt.fr: 'surf' (по умолчанию) — едет перед чертой с раскрытой сетью и черпает гребень, полным лукошком
// уходит вперёд; 'flee' — только уходит от полосы; 'ignore' — фронта не замечает.
// Правила игры бот не трогает; состояние только читает.
export const BOT = `globalThis.__bot_atoms = (maxSec = 900, react = .25, opt = {}) => {
  const S = G.stage, dt = 1 / 60, log = { nets: 0, pours: 0, ulNets: 0, rayNets: 0, law: 0, surf: 0, flee: 0 }, chapters = [];
  const UL_N = opt.ulN ?? 6, FR = opt.fr ?? 'surf'; let lump = 0, mode = 'go', hold = 0, think = 0, tgt = null, f = 0, chap = S.chap, chT = 0, hMax = 0;
  mouse.has = true; mouse.idle = false; mouse.down = false;
  const d = o => Math.hypot(torD(o.x - P.x), torD(o.y - P.y));
  const aim = (x, y) => { const [sx, sy] = W2S(P.x + torD(x - P.x), P.y + torD(y - P.y)); mouse.x = clamp(sx, 10, G.W - 10); mouse.y = clamp(sy, 10, G.H - 10); };
  const free = r => S.el.filter(e => !e.dead && !e.net && e.fly === undefined && d(e) < r);
  // нужен: элемент ещё не набран, ион не одет и хотя бы половину электронов на него посадишь ты (иначе в счёт не пойдёт);
  // на «Запасе» — любой тяжёлый, на «Ударной волне» — любой ион перед фронтом (очки за целый атом)
  const want = () => S.ions.filter(i => !i.dead && !i.dn && i.Z in S.need && ((S.dressed[i.Z] || 0) < S.need[i.Z] || (S.resOn() && i.Z > 2) || (S.exOn('sh') && !S.hotAt(i.x, i.y))) && i.ne + (i.pend || 0) < i.Z && ((i.hN || 0) + i.Z - i.ne) * 2 >= i.Z && !S.hotAt(i.x, i.y));
  // горячий фронт глав: сколько до черты по ходу (впереди неё — плюс) и поперёк
  const chF = () => S.front && S.front.ch && S.front.t >= A_FR_WARN ? S.front : null;
  const along = (o, F) => torD(o.x - F.x) * F.ux + torD(o.y - F.y) * F.uy - F.pos, side = (o, F) => torD(o.y - F.y) * F.ux - torD(o.x - F.x) * F.uy;
  const at = (F, s, l) => aim(F.x + F.ux * (F.pos + s) - F.uy * l, F.y + F.uy * (F.pos + s) + F.ux * l);
  // место на гребне, где электронов больше всего, — не дальше, чем успеть
  const ridge = F => { const E = S.el.filter(e => !e.dead && !e.net && e.sw !== undefined && d(e) < 16); let b = null, bn = 4; for (const e of E) { const l = side(e, F), n = E.filter(q => Math.abs(side(q, F) - l) < 3).length; if (n > bn) { bn = n; b = l; } } return b; };
  // лучи волны, что ещё идут к лукошку (жёсткие, не перечёркнутые)
  const rays = () => S.ph.filter(p => p.wv && p.hard && !p.dead && !p.cut && ((P.x - p.x) * p.vx + (P.y - p.y) * p.vy) > 0 && Math.hypot(torD(p.x - P.x), torD(p.y - P.y)) < 16);
  for (; f < maxSec * 60; f++) {
    if (G.ended || G.stage !== S) break;
    if (S.chap !== chap) { chapters.push({ ch: chap, secs: +((f - chT) / 60).toFixed(1) }); chap = S.chap; chT = f; }
    const held = Lore.run || Cine.stop || Spot.on || G.paused;
    if (S.rs.rec && !log.law) log.law = Math.round(S.clock);
    if (held || S.doneAt !== null || (opt.idle && S.exRun)) { if (S.doneAt !== null || opt.idle) { mouse.down = false; mode = 'go'; } __frame(); continue; }
    const UL = S.exOn('ul'), RY = rays(), FF = FR === 'ignore' ? null : chF(), sP = FF ? along(P, FF) : 99;
    if (FF && mode !== 'surf' && mode !== 'flee' && !mouse.down) {
      const l = FR === 'surf' && BK_CAP - S.bk.n >= 8 && sP > -1 && FF.pos < FF.D ? ridge(FF) : null;
      if (l !== null) { mode = 'surf'; lump = l; hold = 0; tgt = null; log.surf++; }
      else if (sP < 3 && sP > -A_FR_W - .5) { mode = 'flee'; hold = 0; tgt = null; log.flee++; }
    }
    if (mode === 'surf' || mode === 'flee') {
      hold += dt;
      if (!FF || hold > 6) { mouse.down = false; mode = 'go'; think = .1; }
      else if (mode === 'flee') { const fwd = sP > -A_FR_W * .6; at(FF, sP + (fwd ? 8 : -8), side(P, FF)); if (sP > 5 || sP < -A_FR_W - 1) { mode = 'go'; think = 0; } }
      else {
        at(FF, 2.8 + 3, lump);
        if (!mouse.down && Math.abs(side(P, FF) - lump) < 3 && Math.abs(sP - 2.8) < 2) { mouse.down = true; hold = 0; }
        else if (mouse.down && (hold > 2.5 || (!S.net && hold > .1) || S.bk.n + S.el.filter(e => e.net).length >= BK_CAP)) { mouse.down = false; mode = 'go'; think = .3; }
      }
      __frame(); continue;
    }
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
        const F = S.exOn('sh') ? S.front : null, C0 = FF, ttf = i => (torD(i.x - F.x) * F.ux + torD(i.y - F.y) * F.uy - F.pos) / F.V, W0 = want().sort((u, w) => d(u) - d(w));
        const W = F ? W0.filter(i => i.Z > 2 && ttf(i) > d(i) / 10 + 1).sort((u, w) => w.Z - u.Z) : C0 ? W0.filter(i => { const s = along(i, C0); return s < -A_FR_W - 1 || s / C0.V > d(i) / 10 + .8; }) : W0;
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
    fr: S.frN, surf: log.surf, flee: log.flee, ridge: S.st.ridge, boiled: S.st.boiled, stripped: S.st.stripped, nets: log.nets, ulNets: log.ulNets, rayNets: log.rayNets, pours: log.pours, cut: S.st.cut, law: log.law, res: AT_HV.map(Z => atSym(Z) + S.resN(Z)).join(' '), chapters };
};`;
