"use strict";
/* Ядра: общее для уровня 3 («Эволюция ядра», s1_evo.js) и недр «Звёзд» (s_stars.js). До v294 здесь был прежний уровень 3
   с рогаткой и долей гелия 25 %; автор 03.12 заменил его «Эволюцией ядра» (урок 160), старый цикл остался в истории git.
   Правила удара — одни на оба уровня:
   - нейтрон без заряда — сливается от мягкого касания;
   - заряженным нужен сильный удар: кулоновский барьер ~ Z₁·Z₂ («отскочит — барьер»);
   - слишком сильно — хрупкое ядро (²H, ³H, ³He) разобьётся.
   Реакции: n + p → ²H; ²H + n → ³H; ²H + p → ³He; ³H + p, ³He + n → ⁴He; ²H + ²H → ³He + n или ³H + p;
     ³H + ²H → ⁴He + n; ³He + ²H → ⁴He + p; ³He + ³He → ⁴He + 2p; ³H + ³H → ⁴He + 2n.
     Ядер с массой 5 нет; ⁸Be сразу разваливается; p + p и n + n не связаны.
   Рогатка (hold, launch, predict) нужна «Звёздам»: методы берут оттуда же. */
const ELEM = [['n', 'Нейтрон', 0], ['H', 'Водород', 1], ['He', 'Гелий', 0], ['Li', 'Литий', 1], ['Be', 'Бериллий', 2], ['B', 'Бор', 3],
  ['C', 'Углерод', 4], ['N', 'Азот', 3], ['O', 'Кислород', 2], ['F', 'Фтор', 1], ['Ne', 'Неон', 0], ['Na', 'Натрий', 1], ['Mg', 'Магний', 2],
  ['Al', 'Алюминий', 3], ['Si', 'Кремний', 4], ['P', 'Фосфор', 5], ['S', 'Сера', 2]]; // до серы: P и S не «магний» (урок 128)
const elemOf = Z => ELEM[clamp(Z, 0, ELEM.length - 1)];
const NR = .8; // радиус нуклона в масштабе уровня атомов (части ядра передаются туда)
// N_FLY — сколько летит брошенное (минимум), N_REACH — сколько оно пролетает самое меньшее: мягкий бросок летит дольше и долетает
// Y_B — проба Вселенной: доля гелия — нуклоны в ⁴He на Y_B нуклонов пробы (столько ядер гелия уходит в «Звёзды»)
const Y_B = 80;
const N_FRAC = [.15, .4]; // доля нейтронов во Вселенной: по итогу «Адронов» — не меньше и не больше
// сила Кулона (автор 03.12, урок 155): заряженные отталкиваются ~ Z₁·Z₂/d², тяжёлое разгоняется хуже. Плазма экранирует:
// дальше CB_R силы нет. Нейтрон её не чувствует, брошенное летит по прямой (обещание прицела), ядро в руке отталкивает, само стоит
const CB_K = 5, CB_R = 3, CB_SEE = 2.5;
const NU_R = .42, N_VIEW = 9, N_FLY = 1.3, N_REACH = 11, N_SPD = 1.75, N_VMAX = 15 * N_SPD;
const NUC_NAME = {
  '1,0': ['p', 'протон'], '0,1': ['n', 'нейтрон'], '1,1': ['²H', 'дейтерий'], '1,2': ['³H', 'тритий'], '2,1': ['³He', 'гелий-3'],
  '2,2': ['⁴He', 'гелий-4'], '3,3': ['⁶Li', 'литий-6'], '3,4': ['⁷Li', 'литий-7'], '4,3': ['⁷Be', 'бериллий-7'],
};
// ореол элемента: у каждого ядра (A ≥ 2) свой цвет — в недрах звезды по нему видно, где гелий, где углерод.
// H, He, Li — как облачка газа «Звёзд»; N и O — как атомы «Атомов»; C — белый (в недрах самый важный)
const NUC_HALO = { 1: [170, 200, 255], 2: [255, 220, 110], 3: [200, 150, 255], 4: [120, 240, 150], 5: [255, 150, 210], 6: [245, 245, 250],
  7: [110, 150, 255], 8: [255, 100, 80], 9: [200, 255, 120], 10: [255, 150, 60], 11: [255, 235, 90], 12: [90, 220, 230] };
const nucHalo = Z => NUC_HALO[Z] || [220, 220, 230];
const NUC_PACK = .8; // ядро рисуется плотнее, чем раскладка для столкновений: нуклоны касаются — шарик, а не россыпь
const N_BIND = { '1,1': 1, '1,2': 2.6, '2,1': 2.4 }; // энергия связи хрупких ядер: γ (или удар) сильнее — разбивает
const nkey = o => o.Z + ',' + o.N;
// брошенное o задело q за шаг dt: ближайшее сближение на отрезке пути (на лаге 1/20 с бросок пролетал ядро насквозь)
/** @param {any} o @param {any} q @param {number} dt @param {number} R */
function nucHit(o, q, dt, R) {
  const ux = (o.vx - (q.held ? 0 : q.vx)) * dt, uy = (o.vy - (q.held ? 0 : q.vy)) * dt, x0 = o.x - q.x - ux, y0 = o.y - q.y - uy, L2 = ux * ux + uy * uy;
  const t = L2 > 1e-12 ? clamp(-(x0 * ux + y0 * uy) / L2, 0, 1) : 1;
  return Math.hypot(x0 + ux * t, y0 + uy * t) < R;
}
const nsym = k => (NUC_NAME[k] || ['?'])[0];
const N_COL = { n: [170, 170, 185], e: [140, 205, 255] };
const N_OK = [120, 240, 160], N_BAR = [255, 190, 100], N_BAD = [255, 120, 110], N_NO = [200, 175, 190];

const Nuclei = {
  float(x, y, txt, c = [140, 220, 255], sz = 13) { this.floats.push({ x, y, t: 0, txt, c, sz }); Fly.from(x, y, txt); },
  // ядро: Z протонов, N нейтронов; нуклоны уложены спиралью
  mk(Z, N, x, y, vx = 0, vy = 0) {
    const A = Z + N, parts = [];
    for (let k = 0, p = Z, n = N; k < A; k++) { const t = (k % 2 === 0 ? p > 0 : n <= 0) ? 'p' : 'n'; if (t === 'p') p--; else n--; parts.push(t); }
    // тяжелее ¹⁶O укладка плотнее: ³¹P радиусом 3,4 был стеной в недрах, а его пятно стоп-кадра — в полэкрана (урок 140)
    const pk = A > 16 ? Math.sqrt(15 / (A - 1)) * (A / 16) ** .2 : 1;
    const lay = parts.map((t, k) => { const r = k ? NU_R * 1.3 * pk * Math.sqrt(k) : 0, a = k * 2.4; return { t, lx: Math.cos(a) * r, ly: Math.sin(a) * r }; });
    const o = { Z, N, x, y, vx, vy, lay, rad: Math.max(...lay.map(p => Math.hypot(p.lx, p.ly))) + NU_R, age: 0, dead: false, nb: 0, fly: 0, rot: Math.random() * TAU, life: Infinity };
    this.o.push(o); return o;
  },
  free(o) { return !o.dead && !o.held && !(o.fly > 0); },

  // ---------- сила Кулона ----------
  // свободные заряженные расходятся; пары ближе CB_SEE — в this.cb, рисуются щитками поля (draw)
  coulomb(dt) {
    this.cb = [];
    const f = this.o.filter(o => !o.dead && o.Z > 0 && !(o.fly > 0) && o.age > 0).sort((a, b) => a.x - b.x); // по x: тор — сотни тел, пар вблизи мало
    for (let i = 0; i < f.length; i++) {
      const a = f[i];
      for (let j = i + 1; j < f.length && f[j].x - a.x < CB_R; j++) {
        const b = f[j], dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy;
        if (d2 >= CB_R * CB_R || d2 < 1e-9) continue;
        const d = Math.sqrt(d2), k = CB_K * a.Z * b.Z * (1 / Math.max(d2, .36) - 1 / (CB_R * CB_R)) * dt / d;
        if (!a.held) { a.vx -= dx * k / (a.Z + a.N); a.vy -= dy * k / (a.Z + a.N); }
        if (!b.held) { b.vx += dx * k / (b.Z + b.N); b.vy += dy * k / (b.Z + b.N); }
        if (d < CB_SEE) this.cb.push([a, b, Math.min(1, (CB_SEE - d) / .5)]);
      }
    }
  },
  grabR(b) { return b.rad + 16 / cam.z; },
  full() { return slingFullPx() / cam.z; },
  vmax() { return N_VMAX; },
  hold(b) { b.held = true; b.vx = b.vy = 0; this.learn.grab = true; },
  launch(b, vx, vy) {
    b.held = false; b.vx = vx; b.vy = vy;
    const v = Math.hypot(vx, vy);
    if (v > .5) { b.fly = this.flyT(v); b.thrown = 'hand'; this.learn.throw = true; }
  },
  // время полёта броска со скоростью v: не меньше N_FLY и не короче N_REACH по пути (но не дольше 5 с)
  flyT(v) { return clamp(N_REACH / Math.max(v, 1e-6), N_FLY, 5); },
  // путь броска (цели движутся по прямой) и вердикт у первой встречной
  predict(b, vx, vy) {
    // тор — сотни тел: в расчёт только те, кого бросок за время полёта может догнать (REVIEW_FABLE_5, «Ядра» №1)
    const v = Math.hypot(vx, vy), T = this.flyT(v), pts = [[b.x, b.y]], dt = 1 / 60;
    const others = this.o.filter(q => q !== b && !q.dead && q.age > .3 && Math.hypot(q.x - b.x, q.y - b.y) < (v + Math.hypot(q.vx, q.vy)) * T + b.rad + q.rad + 1);
    for (let n = 1; n <= T * 60; n++) {
      const t = n * dt, x = b.x + vx * t, y = b.y + vy * t;
      if (n % 4 === 0) pts.push([x, y]);
      for (const q of others) {
        const qx = q.x + (q.held ? 0 : q.vx * t), qy = q.y + (q.held ? 0 : q.vy * t);
        if (Math.hypot(qx - x, qy - y) < (b.rad + q.rad) * .8) {
          pts.push([x, y]);
          const j = this.judge(b, q, Math.hypot(vx - q.vx, vy - q.vy), true);
          return { pts, x: qx, y: qy, label: j.label, c: j.c, hit: true };
        }
      }
    }
    const [lx, ly] = pts[pts.length - 1];
    return { pts, x: lx, y: ly, label: 'мимо', c: [200, 205, 225] };
  },

  // ---------- реакции ----------
  // что получится из a + b: продукты [Z, N] или причина, почему не связались
  outcome(a, b, sure) {
    const Z = a.Z + b.Z, N = a.N + b.N, A = Z + N, k = Z + ',' + N, he = o => o.Z === 2 && o.N === 2, d = o => o.Z === 1 && o.N === 1;
    if (A === 2 && Z !== 1) return { why: Z ? 'два протона не удержатся вместе' : 'два нейтрона не удержатся вместе' };
    if (d(a) && d(b)) return { out: (sure ? .5 : Math.random()) < .5 ? [[2, 1], [0, 1]] : [[1, 2], [1, 0]], dd: true };
    if (A === 5) return he(a) || he(b) ? { why: 'такое ядро сразу развалится' } : { out: [[2, 2], Z === 3 ? [1, 0] : [0, 1]] };
    if (k === '4,2') return { out: [[2, 2], [1, 0], [1, 0]] };
    if (k === '2,4') return { out: [[2, 2], [0, 1], [0, 1]] };
    if (k === '4,4') return he(a) && he(b) ? { why: 'такое ядро тут же развалится обратно' } : { out: [[2, 2], [2, 2]], why2: 'выйдут два ядра гелия' }; // ⁷Li + p — да, ⁴He + ⁴He — ничего
    if (NUC_NAME[k] && A <= 7) return { out: [[Z, N]] };
    return { why: 'такие не связываются' };
  },
  // скорость, нужная, чтобы пробить кулоновский барьер (с нейтроном — 0)
  // (N_SPD — бросок быстрее и резче, пороги — вместе с ним: какая доля резинки нужна, не изменилось)
  vBar(a, b) { const zz = a.Z * b.Z; return zz ? (2 + 2.5 * Math.sqrt(zz)) * N_SPD : 0; },
  // скорость, выше которой хрупкое ядро разобьётся (или нуклоны просто разлетятся)
  vMax(a, b) { const f = [N_BIND[nkey(a)], N_BIND[nkey(b)]].filter(Boolean); return this.vBar(a, b) + (5 + 1.5 * (f.length ? Math.min(...f) : 2)) * N_SPD; },
  fragile(a, b) { const fa = N_BIND[nkey(a)], fb = N_BIND[nkey(b)]; return fa && (!fb || fa <= fb) ? a : fb ? b : null; },
  // вердикт удара со скоростью v: {kind, label, c}
  judge(a, b, v, sure) {
    const r = this.outcome(a, b, sure);
    if (!r.out) return { kind: 'no', label: '✗ ' + r.why, c: N_NO, why: r.why };
    if (v < this.vBar(a, b)) return { kind: 'bar', label: 'отскочит от барьера: нужно сильнее', c: N_BAR };
    if (v > this.vMax(a, b)) {
      const f = this.fragile(a, b);
      return f ? { kind: 'shat', label: `разобьёт ${nsym(nkey(f))}: нужно мягче`, c: N_BAD, f } : { kind: 'fast', label: 'разлетятся: нужно мягче', c: N_BAD };
    }
    const out = r.dd ? '³He + n или ³H + p' : r.out.map(([Z, N]) => nsym(Z + ',' + N)).join(' + ');
    return { kind: 'fuse', label: '→ ' + out + (r.warn ? ' · ' + r.warn : ''), c: r.warn ? N_BAR : N_OK, r }; // warn: слияние съест нужное («Звёзды»: последний ³¹P, урок 128)
  },
  bounce(a, b, txt, c = N_BAR) {
    const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    for (const [o, s] of [[a, -1], [b, 1]]) { o.vx = s * dx / d * 2.4; o.vy = s * dy / d * 2.4; o.fly = 0; o.thrown = null; o.nb = 1; }
    fxRing(x, y, .2, c, 1.2, .5);
    if (txt) this.float(x, y, txt, c, 13);
  },
  // хрупкое ядро разлетается на части (γ или слишком сильный удар)
  split(o, a, txt) {
    const k = nkey(o);
    o.dead = true;
    const parts = k === '1,1' ? [[1, 0], [0, 1]] : k === '1,2' ? [[1, 1], [0, 1]] : [[1, 1], [1, 0]];
    parts.forEach(([Z, N], i) => {
      const s = i ? -1 : 1, n = this.mk(Z, N, o.x + Math.cos(a) * .3 * s, o.y + Math.sin(a) * .3 * s, o.vx + Math.cos(a) * 2.5 * s, o.vy + Math.sin(a) * 2.5 * s);
      n.age = 1; n.nb = 1; n.mine = o.mine; if (Z === 0) n.life = rnd(45, 65);
    });
    fxFlash(o.x, o.y, 1.4, [255, 255, 230], .4);
    this.float(o.x, o.y, txt, [255, 240, 170], 14);
  },
  renderShop(el) {
    const items = this.shopItems();
    if (!G.started || this.advanced || !items.length) { el.style.display = 'none'; return; }
    const b = this.bal();
    const html = items.map((r, k) => `<button data-i="${k}" data-k="${r.k}" class="res ${r.opt ? 'sec' : r.pri === false ? '' : 'pri'} ${b >= r.c ? 'ok' : 'no'}" title="${(r.name + ': ' + r.about).replace(/"/g, '&quot;')}">${pmTag(r.pm)}${r.opt || r.pri === false ? '' : '<u>для задания</u>'}<span class="k">${k + 1}</span>` +
      `<span class="ic">${r.ic}</span><b>${r.name}</b><i>${r.about}</i><em>${r.c ? r.c + " ✦" : "сейчас"}</em></button>`).join('');
    if (el._h !== html) { el._h = html; el.innerHTML = html; }
    if (!el.onclick) el.onclick = e => { const bt = e.target.closest('button'); if (bt && G.stage.buy) G.stage.buy(+bt.dataset.i); };
    el.style.display = 'flex';
  },

  // ---------- рисование ----------
  drawNuc(o, al) {
    const [sx, sy] = W2S(o.x, o.y), z = cam.z;
    if (!onScreen(sx, sy, o.rad * z + 40)) return;
    const k = appear(o.age + (o.src ? APPEAR_T : 0)), zs = z * popIn(k); // новое — проявляется и подрастает
    const a = al * k;
    if (a <= 0) return;
    if (o.thrown) { // след броска: золото — твой, голубой — Вселенной
      const c = o.thrown === 'hand' ? GOLD : [150, 205, 255];
      line(sx, sy, sx - o.vx * .12 * z, sy - o.vy * .12 * z, c, .5 * a, Math.max(2, o.rad * z * .8));
    }
    ctx.globalAlpha = a;
    const c = Math.cos(o.rot), s = Math.sin(o.rot), A = o.Z + o.N, hc = nucHalo(o.Z);
    if (A === 1) drawNucleon(sx, sy, NU_R * zs, o.lay[0].t, G.T * .8); // одиночный протон или нейтрон — как был, с кварками
    else { // ядро — шарик из нуклонов: плотная укладка, дальние темнее (объём), под ним — ореол цвета элемента
      const pts = o.lay.map(p => { const lx = p.lx * NUC_PACK, ly = p.ly * NUC_PACK; return { t: p.t, x: lx * c - ly * s, y: lx * s + ly * c, d: Math.hypot(lx, ly) }; }).sort((u, v) => v.d - u.d);
      const dm = Math.max(...pts.map(p => p.d), 1e-6), pr = NU_R * zs * 1.12, R = dm * zs + pr * .92;
      glow(sx, sy, R * 2.1, hc, .4);
      ball(sx, sy, R, mixc(hc, [0, 0, 0], .3)); // тело шарика — тоже цвета элемента (ball затемняет край)
      for (const p of pts) ball(sx + p.x * zs, sy + p.y * zs, pr, mixc(NUC_C[p.t], [0, 0, 0], .38 * p.d / dm));
      ring(sx, sy, R + 1, hc, .85, 2);
    }
    ctx.globalAlpha = 1;
    if (A > 1) label(nsym(nkey(o)), sx, sy - (o.rad + .3) * z, 13, mixc(hc, [255, 255, 255], .35), .95 * a, 700);
    // свободный нейтрон: дуга оставшейся жизни, последние 15 с — красная
    if (o.Z === 0 && o.life < Infinity) {
      const k = clamp(o.life / 100, 0, 1), warn = o.life < 15;
      arc(sx, sy, (NU_R + .16) * z, -Math.PI / 2, -Math.PI / 2 + TAU * k, warn ? [255, 120, 110] : N_COL.n, (warn ? .6 + .4 * Math.sin(G.T * 10) : .6) * a, 2);
    }
    if (o.held) ring(sx, sy, o.rad * z + 5, GOLD, .9 * al, 2);
    else if (N_BIND[nkey(o)] && this.T() > .3 && this.doneAt === null) ring(sx, sy, o.rad * z + 3, [255, 240, 170], .18 * a, 1, [3, 4]); // хрупкое, пока горячо
  },
};
