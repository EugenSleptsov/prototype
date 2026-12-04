// Бот уровня 6 «Молекулы» для сквозного прогона (автор 04.12: «Пусть бот пройдет игру от и до и скажите среднее время которое
// потратит новичок»; бриф pipeline/BRIEF_BOT.md). Играет как игрок, каждый кадр — через __frame() из tests/bots/common.mjs.
//
// Глагол — рогатка мышью: нажать на теле (mouse.down), оттянуть (мышь в точку p0 − тяга), отпустить. Тягу бот подбирает по
// пунктиру — S.predict (то же, что рисует прицел): вердикт «связь / двойная / тройная связь X–Y», касание у нужной цели, а засечки
// барьера и кратности (need, needN) говорят, докуда тянуть; бьёт в середину удачного угла. Отпускает, когда пунктир рогатки
// (S.sl.aim) при нынешней тяге говорит то, что надо. У невзятых кандидатов пунктир считается с возвратом угла (predict доворачивает
// тело) — состояние игры бот не меняет.
//
// Что строить — по шагу задания: глава 1 связь (H в H) и вода; «Вода» — вода; глава 2 O=O и N≡N; «Точный удар» — тяжёлый атом
// с меченым, кратность по метке; глава 3 органика (HCN, H₂CO, CH₃OH…) и два закона «Синтез»; «Заказ» — заказанное; бульон —
// HPO₃ ×2, H₂S и любое простое; новое — только после ленты своей главы, своё недостроенное — достроить водородом. Бросок — атом
// или обрывок (OH, CH₃…) в «ядро» или ядро в него: ядро — кусок с главным атомом цели (P у HPO₃, C у органики), одно на цель;
// после связи оно снова часть цели по каркасу (partOf). Путь закрыт или цель далеко — атом мягким броском подвигается к её
// свободной связи, ядро у края — к середине. Радикал, что тянется к твоему недостроенному, бот рвёт зажатием на его связи;
// прилипший (кусок уже не часть каталога) — отрывает. Лавка: «Сито» в главе 2, законы — когда шаг их ждёт (не те, что едят
// кислород), «Синтез HPO₃» / «H₂S» — как только открыты, а бульону их не хватает; «Тихое облако» — когда ✦ с запасом.
// Отладка: если заданы массивы globalThis.__molDbg / __molAim / __molAct, бот пишет в них ход (раз в 10 с, неудачный прицел,
// бросок) — только читая игру, ход прогона от этого не меняется.
//
// Возврат: { ok, why, secs, chapters: [{ ch, secs }], throws, moves, tears, buys, soup, found, exams, clock, failed }.
export const BOT = String.raw`
globalThis.__bot_molecules = (maxSec = 1200) => {
  const S = G.stage, L0 = __lv(), f0 = L0.f, dt = 1 / 60;
  const log = { throws: 0, moves: 0, tears: 0, cancels: 0, aimFail: 0, buys: [] };
  const chF = {}; // кадры по главам (S.chap: 1, 1.5, 2 …)
  let act = null, cd = .6, F = 0;
  const vis = (x, y, r = 0) => onScreen(...W2S(x, y), -r) && inRef(x, y, -4);
  const cur = () => S.steps0().find(s => !s.d);
  const hv = m => m.atoms.some(a => a.el !== 'H');
  const one = m => !m.dead && !m.held && m.atoms.length === 1 && !(m.hand > 0) && !(m.auto > 0) && m.age > .4 && !m.rad && !m.mk && CHEM[m.atoms[0].el].s.length > 0;
  const core = m => !m.dead && !m.held && !(m.hand > 0) && !(m.auto > 0) && m.age > .4 && S.freeSlots(m) > 0 && hv(m) && m.unst == null && !m.rad;
  // пунктир: у невзятого — с возвратом угла; wp2 — где атомы тела, повёрнутого по ходу броска
  const pv = (b, vx, vy) => { if (b.held) { const r = S.predict(b, vx, vy); r.wp2 = b.wp; return r; } const a = b.a, wp = b.wp; const r = S.predict(b, vx, vy); r.wp2 = b.wp; b.a = a; b.wp = wp; return r; };
  // кусок ядра K + кусок X связью кратности n между атомом j ядра и атомом i куска
  const join = (K, j, X, i, n) => { const p = S.piece(K), q = S.piece(X), o = p.el.length; return { el: [...p.el, ...q.el], b: [...p.b, ...q.b.map(x => [x[0] + o, x[1] + o, x[2]]), [j, o + i, n]] }; };
  // обрывок (2–3 атома, не твой и не радикал): OH, CH₃, NH₂ — его тоже можно пристроить к ядру целиком
  const frag = m => !m.dead && !m.held && m.atoms.length >= 2 && m.atoms.length <= 3 && !m.mine && !(m.hand > 0) && !(m.auto > 0) && m.age > .4 && !m.rad && S.freeSlots(m) > 0 && m.unst == null;
  const full = pc => pc.el.every((e, i) => pc.b.reduce((s, x) => s + (x[0] === i || x[1] === i ? x[2] : 0), 0) === VAL[e]);
  const hub = f => SK[f][0].reduce((a, e) => VAL[e] > VAL[a] ? e : a, SK[f][0][0]);
  const slotAl = (B, j, th) => { if (S.freeH(B, j)) return 0; let al = 9; B.atoms[j].b.forEach((x, k) => { if (x < 0) al = Math.min(al, Math.abs(angDiff(S.slotAng(B, j, k), th))); }); return al; };

  // что строить сейчас: [формула, вес]; вес ≥ 7 — дело шага, его тяжёлые атомы прочим не отдаём
  const want = () => {
    const fd = S.found, R = S.exRun, c = cur(), T = [];
    if (R) {
      if (R.k === 'water') T.push(['H₂O', 10]);
      if (R.k === 'order') for (const f of S.ord) T.push([f, 10]);
      // фосфат и сера идут в бульон и на проверке: между делом проверки (вода — нет: там весь кислород её)
      if (R.k !== 'water' && S.chap >= 2.5) { if (S.inSoup(PHOS) < M_PHOS && !T.some(t => t[0] === PHOS)) T.push([PHOS, 3]); if (S.inSoup(SULF) < M_SULF && !T.some(t => t[0] === SULF)) T.push([SULF, 3]); }
      return T;
    }
    // глава шага — с её ленты: новое (кратные, каркас) бот берёт, когда глава объявлена, а не по карточке сразу после проверки
    const ch = c ? Math.min(c.ch, Math.max(1, S.chap)) : 4;
    if (!S.st.bonds) T.push(['H₂', 9]); // шаг 1 — любая связь: H в H, пока тяжёлых в кадре нет
    if (!fd.includes('H₂O') || ch < 1.5) T.push(['H₂O', 10]);
    if (ch >= 2 && !fd.includes('O₂')) T.push(['O₂', 9]);
    if (ch >= 2 && !fd.includes('N₂')) T.push(['N₂', 9]);
    if (ch >= 3 && !ORGANIC.some(f => fd.includes(f))) for (const f of ['HCN', 'H₂CO', 'CH₃OH', 'CH₃NH₂', 'C₂H₆', 'C₂H₂', 'C₂H₄']) T.push([f, 8]);
    if (ch >= 2) { if (S.inSoup(PHOS) < M_PHOS) T.push([PHOS, ch >= 3 ? 7 : 4]); if (S.inSoup(SULF) < M_SULF) T.push([SULF, ch >= 3 ? 7 : 4]); }
    if (S.st.soup < M_SOUP && ch >= 1.5) for (const f of ['H₂O', 'NH₃', 'CH₄', 'HCN', 'H₂CO', 'CO₂']) if (!T.some(t => t[0] === f)) T.push([f, 2]);
    const hot = new Set(); for (const [f, w] of T) if (w >= 7 && SK[f]) for (const e of SK[f][0]) hot.add(e);
    const out = T.filter(([f, w]) => w >= 7 || !SK[f] || !SK[f][0].some(e => hot.has(e)));
    // своё недостроенное — достроить водородом между делом: тяжёлые в нём уже потрачены, а незамкнутое манит радикалы
    for (const m of S.m) if (m.mine && !m.dead && m.atoms.length > 1 && S.freeSlots(m) && hv(m) && vis(m.x, m.y, 10)) {
      const pc = S.piece(m), f = COMP.filter(x => SK[x.f] && partOf(x.f, pc) && pc.el.includes(hub(x.f))).sort((a, b) => Object.values(a.c).reduce((u, v) => u + v, 0) - Object.values(b.c).reduce((u, v) => u + v, 0))[0];
      if (f && !out.some(t => t[0] === f.f)) out.push([f.f, 1, true]);
    }
    return out;
  };

  // броски-кандидаты { A — бросаемое, B — цель, core, j — атом ядра, X — одиночный атом, n, f, w, far, sc }:
  // атом X в атом j ядра (rev = false) или ядро атомом j в X (rev = true); после связи ядро + X — снова часть цели f
  const cands = () => {
    const T = want(), out = [];
    if (S.exRun && S.exRun.k === 'mult') { // «Точный удар»: тяжёлый одиночный с меченым, кратность — как на метке
      const M = S.m.filter(m => !m.dead && m.mk && !m.held && m.atoms.length === 1 && vis(m.x, m.y, 10) && S.freeSlots(m) && !(m.hand > 0));
      for (const B of M) for (const A of S.m) {
        if (!one(A) || A.atoms[0].el === 'H' || !vis(A.x, A.y, 10)) continue;
        const n = B.mk; if (Math.min(S.freeAt(A, 0), S.freeAt(B, 0)) < n) continue;
        const d = Math.hypot(A.x - B.x, A.y - B.y), far = d > 95 || (d > 85 && n === 3), sc = 1000 - d / 2;
        out.push({ A, B, core: B, j: 0, X: A, i: 0, n, f: '', w: 10, far, sc }, { A: B, B: A, core: B, j: 0, X: A, i: 0, n, f: '', w: 10, far, sc: sc - 3, rev: true });
      }
      return out.sort((u, v) => v.sc - u.sc);
    }
    if (!T.length) return out;
    const h2 = T.some(t => t[0] === 'H₂'), Xs = S.m.filter(m => (one(m) || frag(m)) && vis(m.x, m.y, 10));
    const Cs = S.m.filter(m => (core(m) || (h2 && one(m) && m.atoms[0].el === 'H')) && vis(m.x, m.y, 10));
    const top = {}; // одно ядро на цель: начатое (больше всего атомов, трогал за 25 с) достраивать, а не начинать рядом новое —
    // иначе кислород расходится по трём фосфорам
    for (const B of Cs) { const pb = S.piece(B); for (const [f] of T) if (partOf(f, pb) && (!SK[f] || pb.el.includes(hub(f))) && (B.atoms.length < 2 || S.t - (B.mineT ?? -99) < 25)) top[f] = Math.max(top[f] || 0, B.atoms.length); }
    for (const B of Cs) {
      // ядро — кусок с главным атомом цели (P у HPO₃, C у органики): иначе копятся обрывки вроде OH, а собрать их вместе
      // одиночными бросками нельзя (и на них охотятся радикалы)
      const pb = S.piece(B), fs = T.filter(([f, w, ho]) => (!ho || B.mine) && partOf(f, pb) && (!SK[f] || pb.el.includes(hub(f))) && B.atoms.length >= (top[f] || 0)); if (!fs.length) continue;
      for (const X of Xs) {
        if (X === B) continue;
        const d = Math.hypot(X.x - B.x, X.y - B.y), solo = X.atoms.length === 1, xel = S.piece(X).el; if (d < 4 || (d > 95 && solo && X.atoms[0].el === 'H')) continue;
        for (let i = 0; i < X.atoms.length; i++) for (let j = 0; j < B.atoms.length; j++) {
          const fi = S.freeAt(X, i), fj = S.freeAt(B, j); if (!fi || !fj) continue;
          const ea = X.atoms[i].el, eb = B.atoms[j].el, mx = Math.min(fj, fi, 3, ea === 'H' || eb === 'H' ? 1 : 3), pa = X.wp[i], pb = B.wp[j];
          // свободная связь атома j смотрит на X? (цель не доворачивается: удар мимо её связи отскакивает); у брошенного ядра —
          // наоборот, связь атома i куска X должна смотреть на ядро (ядро само повернётся связью по ходу броска)
          const al = slotAl(B, j, Math.atan2(pa[1] - pb[1], pa[0] - pb[0])), alX = slotAl(X, i, Math.atan2(pb[1] - pa[1], pb[0] - pa[0]));
          for (let n = 1; n <= mx; n++) {
            const pc = join(B, j, X, i, n), hit = fs.find(([f, w, ho]) => (!ho || (solo && ea === 'H')) && (solo || !xel.includes(hub(f))) && partOf(f, pc)); if (!hit) continue;
            const [f, w] = hit, base = w * 100 + B.atoms.length * 6 + (solo ? 0 : 5) + (full(pc) ? 15 : 0) + (B.mine ? 4 : 0) - d / 4 - (n === 3 ? 6 : 0);
            if (!(al > .65 && solo && ea === 'H')) out.push({ A: X, B, core: B, j, X, i, n, f, w, far: d > 95 || al > .65 || (n === 3 && d > 85), sc: base - al * 8 });
            if (alX < .65 && d <= 95 && !(n === 3 && d > 85)) out.push({ A: B, B: X, core: B, j, X, i, n, f, w, far: false, sc: base - alX * 8 - 3, rev: true });
          }
        }
      }
    }
    return out.sort((u, v) => v.sc - u.sc);
  };

  // пунктир годен: касание у цели, вердикт — связь той кратности, и после неё ядро + X — часть цели
  const nearB = (pr, B) => pr.hit && Math.hypot(pr.x - B.x, pr.y - B.y) < B.R + 5 + Math.hypot(B.vx, B.vy) * 1.5;
  const okPr = (pr, c) => {
    if (!nearB(pr, c.B)) return false;
    if (!c.f) return pr.label.startsWith(c.n === 3 ? 'тройная связь ' : 'двойная связь ');
    const m = /связь ([A-Z][a-z]?)([–=≡])([A-Z][a-z]?)$/.exec(pr.label); if (!m) return false;
    // какие атомы коснутся: у брошенного — ближайший к касанию того элемента со свободной связью там, где тело будет (повёрнуто
    // по ходу броска), у цели — так же на месте; после связи ядро + кусок — часть цели
    const n = '–=≡'.indexOf(m[2]) + 1, A = c.A, B = c.B, wpA = pr.wp2 || A.wp, last = pr.pts[pr.pts.length - 1], ox = last[0] - A.x, oy = last[1] - A.y;
    const near = (M, wp, dx, dy, el) => { let k = -1, bd = 1e9; M.atoms.forEach((a, i) => { if (a.el !== el || !S.freeAt(M, i)) return; const d = Math.hypot(wp[i][0] + dx - pr.x, wp[i][1] + dy - pr.y); if (d < bd) { bd = d; k = i; } }); return k; };
    const ia = near(A, wpA, ox, oy, m[1]), ib = near(B, B.wp, 0, 0, m[3]); if (ia < 0 || ib < 0) return false;
    const [j, i] = c.rev ? [ia, ib] : [ib, ia];
    return partOf(c.f, join(c.core, j, c.X, i, n));
  };
  // прицел: угол и тяга, чей пунктир годен. Возвращает [vx, vy, pr] или null
  const tgt = c => c.rev ? c.B.wp[c.i] : c.B.wp[c.j];
  const aimFor = c => {
    const A = c.A, B = c.B, V = S.vmax(), [px, py] = tgt(c), d = Math.hypot(px - A.x, py - A.y);
    const [bx, by] = S.ahead(B, d / 40), base = Math.atan2(py + by - B.y - A.y, px + bx - B.x - A.x);
    for (const da of [0, .05, -.05, .11, -.11, .2, -.2]) {
      const ux = Math.cos(base + da), uy = Math.sin(base + da), p0 = pv(A, ux * 45, uy * 45);
      if (!nearB(p0, B) || !/^(связь|двойная|тройная|слабо|на грани)/.test(p0.label)) continue;
      const lo = p0.need, n2 = p0.needN[0], n3 = p0.needN[1];
      let v = c.n === 1 ? Math.min(lo * 1.08 + 1.5, n2 ? (lo + n2) / 2 : 1e9) : c.n === 2 ? (n2 ? n2 + Math.min(4, ((n3 || V * 1.2) - n2) / 2) : 0) : (n3 ? n3 + Math.max(1.5, Math.min(5, (V - n3) * .6)) : 0);
      if (!v) continue;
      for (let k = 0; k < 4; k++) {
        v = Math.min(v, V);
        const pr = pv(A, ux * v, uy * v);
        if (okPr(pr, c)) { // в середину удачного: сосед по углу тоже удачен — цель сдвинется чуть иначе, а связь всё равно выйдет
          const at = e => { const q = pv(A, Math.cos(base + da + e) * v, Math.sin(base + da + e) * v); return okPr(q, c) ? [Math.cos(base + da + e) * v, Math.sin(base + da + e) * v, q] : null; };
          const l = at(-.04), r = at(.04);
          if (l && !r) return at(-.02) || [ux * v, uy * v, pr];
          if (r && !l) return at(.02) || [ux * v, uy * v, pr];
          return [ux * v, uy * v, pr];
        }
        if (/^(слабо|на грани)/.test(pr.label) || (c.n > 1 && /^связь/.test(pr.label)) || (c.n === 3 && /^двойная/.test(pr.label))) { if (v >= V) break; v += 2.5; }
        else if (/^порвёт/.test(pr.label) || (c.n < 3 && /^тройная/.test(pr.label)) || (c.n === 1 && /^двойная/.test(pr.label))) v -= 2.5;
        else break;
      }
    }
    if (globalThis.__molAim) __molAim.push([Math.round(F / 60), c.f || 'mk', c.n, (c.rev ? 'rev ' : '') + A.atoms.map(a => a.el).join(''), B.atoms.map(a => a.el).join(''), Math.round(d)]);
    return null;
  };

  // путь чист: между A и точкой цели ничего (насыщенное в кадре копится — бросок в него отскочит); дешёвая проверка до пунктира
  const clear = (A, B, x, y) => {
    const ax = A.x, ay = A.y, dx = x - ax, dy = y - ay, L2 = dx * dx + dy * dy || 1, rA = A.atoms.length > 1 ? 7 : A.R;
    for (const M of S.m) {
      if (M === A || M === B || M.dead || Math.abs(M.x - (ax + x) / 2) > Math.abs(dx) / 2 + M.R + A.R || Math.abs(M.y - (ay + y) / 2) > Math.abs(dy) / 2 + M.R + A.R) continue;
      for (const w of M.wp) { const t = Math.max(0, Math.min(1, ((w[0] - ax) * dx + (w[1] - ay) * dy) / L2)); if (Math.hypot(ax + dx * t - w[0], ay + dy * t - w[1]) < rA + 2.6) return false; }
    }
    return true;
  };
  // ядро у края кадра: к нему не подойти — мягко отправить к середине
  const homeFor = c => {
    const B = c.core, [hw, hh] = halfView(refZ()); if (Math.abs(B.x - cam.x) < hw * .6 && Math.abs(B.y - cam.y) < hh * .6) return null;
    for (const k of [.3, .2, .45]) { const qx = cam.x + (B.x - cam.x) * k, qy = cam.y + (B.y - cam.y) * k, D = Math.hypot(qx - B.x, qy - B.y), v = D / 3.9, pr = pv(B, (qx - B.x) / D * v, (qy - B.y) / D * v); if (!pr.hit) return [(qx - B.x) / D * v, (qy - B.y) / D * v, pr]; }
    return null;
  };
  // путь закрыт или цель далеко: подвинуть атом X к свободной связи ядра мягким броском — в свободную точку (пунктир ничего
  // не задевает), там он остановится сам; ближе всего — у самой связи, закрыто — хотя бы на полпути (ход за ходом)
  const moveFor = c => {
    const A = c.X, B = c.core, p = B.wp[c.j], Q = [];
    for (const R of [17, 28, 42, 58]) for (let i = 0; i < 16; i++) {
      const ph = i / 16 * TAU, al = slotAl(B, c.j, ph); if (al > (R > 17 ? .8 : .45)) continue;
      const qx = p[0] + Math.cos(ph) * R, qy = p[1] + Math.sin(ph) * R;
      if (Math.hypot(qx - A.x, qy - A.y) > Math.hypot(p[0] - A.x, p[1] - A.y) - 10) continue; // ход должен приближать
      Q.push([qx, qy, R / 20 + al + Math.hypot(qx - A.x, qy - A.y) / 80]);
    }
    Q.sort((u, v) => u[2] - v[2]);
    for (const [qx, qy] of Q) {
      if (!vis(qx, qy, 20)) continue;
      const D = Math.hypot(qx - A.x, qy - A.y); if (D < 12) continue;
      const v = D / 3.9, ux = (qx - A.x) / D, uy = (qy - A.y) / D, pr = pv(A, ux * v, uy * v);
      if (!pr.hit) return [ux * v, uy * v, pr];
    }
    return null;
  };

  // радикал тянется к твоему недостроенному — разорвать (зажать на его связи); прилипший к твоему — оторвать
  const tearJob = () => {
    if (S.chap < 2 || S.radQuiet()) return null;
    for (const r of S.m) if (r.rad && !r.dead && !r.held && r.radT && r.bonds.length && vis(r.x, r.y, 12)) {
      const T = r.radT; if (Math.hypot(T.x - r.x, T.y - r.y) > 55) continue;
      const b = r.bonds[0], p = r.wp[b[0]], q = r.wp[b[1]]; return { m: r, x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2 };
    }
    // прилип — кусок уже не часть ни одного соединения каталога (атомы бывшего радикала в годной молекуле не мешают: рвать нечего)
    for (const m of S.m) if (!m.dead && !m.held && m.mine && !m.rad && vis(m.x, m.y, 12) && m.atoms.some(a => a.ra) && m.atoms.some(a => !a.ra) && !COMP.some(x => SK[x.f] && partOf(x.f, S.piece(m)))) {
      const b = m.bonds.find(x => !!m.atoms[x[0]].ra !== !!m.atoms[x[1]].ra); if (!b) continue;
      const p = m.wp[b[0]], q = m.wp[b[1]]; return { m, x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2 };
    }
    return null;
  };

  // лавка: «Сито» в главе 2; «Синтез HPO₃ / H₂S», пока бульону их не хватает; законы — когда шаг их ждёт; «Тихое облако» — если ✦ с запасом
  const shop = () => {
    if (G.paused || Cine.on || Spot.on || S.sl.held) return;
    const it = S.shopItems(), c = cur(), bal = S.bal(), buy = (i, k) => { S.buy(i); log.buys.push(k + '@' + S.chap); };
    const si = it.findIndex(x => x.up && x.k === 'sieve');
    if (si >= 0 && bal >= it[si].c && Math.floor(S.chap) === 2) return buy(si, 'sieve');
    // фосфат и сера, которых ждёт бульон: открыл рукой — закон доварит недостающее (он идёт в бульон и сверх доли законов)
    const mi = it.findIndex(x => !x.up && ((x.f === PHOS && S.inSoup(PHOS) < M_PHOS) || (x.f === SULF && S.inSoup(SULF) < M_SULF)));
    if (mi >= 0 && S.chap >= 2 && bal >= it[mi].c) return buy(mi, it[mi].f);
    const lawsNow = c && c.ch >= 3 && S.chap >= 3 && S.res.size < 2 && (c.t === 'Сформировать законы' || ORGANIC.some(f => S.found.includes(f)));
    const more = c && c.ch >= 4 && S.res.size < 3 && S.st.soup < M_SOUP;
    if (lawsNow || more) {
      // законы, что не едят кислород: его ждут HPO₃ (три O) и вода на проверках
      const pref = ['CH₄', 'NH₃', 'N₂', 'HCN', 'C₂H₆', 'CH₃NH₂', 'C₂H₂', 'C₂H₄', 'H₂O', 'H₂CO', 'CH₃OH', 'CO₂', 'O₂'];
      let best = -1, bs = 1e9; it.forEach((x, i) => { if (x.up || !x.f) return; const r = pref.indexOf(x.f), s = r < 0 ? 50 : r; if (s < bs) { bs = s; best = i; } });
      if (best >= 0 && bal >= it[best].c) return buy(best, it[best].f);
    }
    const qi = it.findIndex(x => x.up && x.k === 'quiet');
    if (qi >= 0 && S.res.size >= 2 && bal >= it[qi].c + 30) return buy(qi, 'quiet');
  };

  if (globalThis.__molDbg) globalThis.__molX = { cands, clear, moveFor, aimFor, want };
  const press = (x, y) => { __aimW(x, y); mouse.down = true; mouse.clicked = true; };
  for (; F < maxSec * 60; F++) {
    if (G.ended || G.stage !== S) break;
    const chK = Math.max(1, S.chap); chF[chK] = (chF[chK] || 0) + 1;
    if (globalThis.__molDbg && F % 600 === 0) { const c = cur(); __molDbg.push([Math.round(F / 60), S.chap, c ? c.t.slice(0, 24) : '-', S.exRun ? S.exRun.k + ':' + S.exRun.s : '', S.found.join(','), S.st.soup, log.throws, log.moves, S.bal(), Math.round(S.clock), S.m.length, S.m.filter(m => one(m) && vis(m.x, m.y, 10) && m.atoms[0].el !== 'H').map(m => m.atoms[0].el).join(''), S.m.filter(m => !m.dead && m.atoms.length > 1 && S.freeSlots(m) && hv(m) && vis(m.x, m.y, 0)).map(m => S.formula(m) + (m.mine ? '*' : '') + (m.atoms.some(a => a.ra) ? '!' : '') + '@' + Math.round(m.x) + ',' + Math.round(m.y)).join(' ')]); }
    if (S.doneAt !== null || G.prev || !G.started) { act = null; mouse.down = false; __frame(); continue; }
    if (Cine.stop || Spot.on || Lore.run) { __frame(); continue; } // пауза: мышь как была (кадр закроет её ✕)
    if (act && act.k === 'tear') { // зажать на связи и держать, пока не порвётся (LP_T)
      __aimW(act.x, act.y);
      if (act.f === 0) { mouse.down = true; mouse.clicked = true; }
      else if (act.f === 1 && S.sl.held !== act.m) { mouse.down = false; act = null; cd = .3; __frame(); continue; }
      else if (!S.sl.held || act.f > 60) { if (S.sl.held !== act.m) log.tears++; mouse.down = false; act = null; cd = .4; __frame(); continue; }
      act.f++; __frame(); continue;
    }
    if (act) { // бросок: нажать на теле, тянуть по пунктиру, отпустить
      const A = act.c.A;
      if (act.f === 0) { press(A.x, A.y); act.f++; __frame(); continue; }
      if (S.sl.held !== A || A.dead || act.c.B.dead) { mouse.down = false; act = null; cd = .3; log.cancels++; __frame(); continue; }
      const p0 = S.sl.p0;
      // пунктир нынешней тяги (его считает рогатка) — тот, что надо? Нет — перецелиться (цель сдвинулась), не чаще раза в 10 кадров
      const ok = !!S.sl.aim && (act.mv ? !S.sl.aim.hit : okPr(S.sl.aim, act.c)); let fresh = false;
      if (!act.v || (!ok && act.f % 10 === 0)) { fresh = true; const r = act.home ? homeFor(act.c) : act.mv ? moveFor(act.c) : aimFor(act.c); if (r) act.v = r; else if (act.f > 40) act.v = null; }
      if (!act.v && act.f > 40) { __aimW(p0[0], p0[1]); mouse.down = false; act = null; cd = .5; log.aimFail++; __frame(); continue; } // нет пунктира: отпустить без резинки
      if (act.v) {
        const [vx, vy] = act.v, v = Math.hypot(vx, vy), Lp = (v / S.vmax()) ** (1 / SLING_POW) * S.full();
        __aimW(p0[0] - vx / v * Lp, p0[1] - vy / v * Lp);
        if (ok && !fresh && act.f >= 14) {
          if (globalThis.__molAct) __molAct.push([+(F / 60).toFixed(1), act.home ? 'home' : act.mv ? 'move' : act.c.rev ? 'rev' : 'throw', act.c.f || 'mk', act.c.n, act.c.X.atoms[0].el + '>' + S.formula(act.c.core), Math.round(Math.hypot(A.x - act.c.B.x, A.y - act.c.B.y)), S.sl.aim.label, act.f]);
          mouse.down = false; if (act.mv) log.moves++; else log.throws++; act = null; cd = .45; __frame(); continue;
        }
      } else __aimW(p0[0], p0[1]);
      act.f++; __frame(); continue;
    }
    mouse.down = false;
    if ((cd -= dt) > 0) { __frame(); continue; }
    cd = .25; shop();
    const tj = tearJob();
    if (tj) { act = { k: 'tear', m: tj.m, x: tj.x, y: tj.y, f: 0 }; __frame(); continue; }
    // сперва дело шага (высший вес): чистый путь — бросок; закрыт или далеко — подвинуть атом к цели; потом прочее
    const C = cands(), W = C.length ? C[0].w : 0;
    for (const tier of [C.filter(c => c.w >= W), C.filter(c => c.w < W)]) {
      // путь сейчас чист — первыми; закрытый тоже пробуем пунктиром (он видит, куда всё сдвинется за полёт), но реже
      const near = tier.filter(c => !c.far), ord = [...near.filter(c => clear(c.A, c.B, ...tgt(c))).slice(0, 3), ...near.slice(0, 2)];
      for (const c of new Set(ord)) { const r = aimFor(c); if (r) { act = { k: 'throw', c, f: 0, v: r }; break; } }
      if (act) break;
      const mc = tier.find(c => !c.rev && (c.X.atoms.length > 1 || c.X.atoms[0].el !== 'H' || c.w >= 7)), m = mc && moveFor(mc);
      if (m) { act = { k: 'throw', mv: true, c: { ...mc, A: mc.X }, f: 0, v: m }; break; }
      const h = mc && mc.core.atoms.length > 1 && homeFor(mc);
      if (h) { act = { k: 'throw', mv: true, home: true, c: { ...mc, A: mc.core, B: mc.core }, f: 0, v: h }; break; }
    }
    if (act) { __frame(); continue; }
    cd = C.length ? .4 : .25;
    __frame();
  }
  mouse.down = false;
  const c = cur(), secs = Math.round((L0.f - f0) / 60), left = G.stage !== S || G.ended, ok = left && !S.failed;
  const why = ok ? '' : S.failed ? 'облако сжалось: шаг «' + (c ? c.t : '?') + '»' : 'время бота вышло: шаг «' + (c ? c.t : '?') + '»' + (S.exRun ? ' (идёт проверка ' + S.exRun.k + ')' : '');
  const chapters = Object.keys(chF).map(Number).sort((a, b) => a - b).map(ch => ({ ch, secs: Math.round(chF[ch] / 6) / 10 }));
  return { ok, why, secs, chapters, throws: log.throws, moves: log.moves, tears: log.tears, cancels: log.cancels, aimFail: log.aimFail, buys: log.buys,
    soup: S.st.soup + ' (законом ' + S.st.soupU + ', HPO₃ ' + S.inSoup(PHOS) + ', H₂S ' + S.inSoup(SULF) + ') · ' + S.st.soupV, found: S.found.join(' '),
    exams: S.exRes, hand: S.st.hand, rad: S.st.rad + ' (прилипло ' + S.st.radHit + ', разорвано ' + S.st.radCut + ')', clock: Math.round(S.clock), failed: !!S.failed };
};
`;
