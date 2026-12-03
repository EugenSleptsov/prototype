"use strict";
/* Уровень 3. Ядра — нуклеосинтез, первые три минуты после Большого взрыва.
   Материал — твои протоны и нейтроны с уровня адронов (на тех же местах) и вся Вселенная вокруг:
   на одного нейтрона — три протона (или сколько вышло у тебя в «Адронах»: доля нейтронов среди твоих барионов задаёт
   её и для всей Вселенной, N_FRAC — пределы). Цель — гелий: 25 % массы, как в нашей Вселенной; нейтронов больше — гелий
   даётся легче (весь гелий держится на нейтронах), меньше — труднее.
   Глагол — рогатка (sling.js): зажми ядро — оно замирает; оттяни и отпусти — полетит в обратную сторону.
   Сила удара решает всё, и пунктир заранее пишет у цели, что выйдет:
   - нейтрон без заряда — сливается от мягкого броска;
   - заряженным нужен сильный удар: кулоновский барьер ~ Z₁·Z₂ («отскочит — барьер»);
   - слишком сильно — хрупкое ядро (²H, ³H, ³He) разобьётся.
   Реакции: n + p → ²H; ²H + n → ³H; ²H + p → ³He; ³H + p, ³He + n → ⁴He; ²H + ²H → ³He + n или ³H + p;
     ³H + ²H → ⁴He + n; ³He + ²H → ⁴He + p; ³He + ³He → ⁴He + 2p; ³H + ³H → ⁴He + 2n;
     ⁴He + ²H → ⁶Li; ⁴He + ³H → ⁷Li; ⁴He + ³He → ⁷Be; ⁷Li + p → две альфы.
     Ядер с массой 5 нет; ⁸Be сразу разваливается; p + p и n + n не связаны.
   Живой мир:
   - заряженные отталкиваются (сила Кулона): протоны сами не сходятся, нейтрон её не чувствует;
   - жёсткие γ разбивают хрупкие ядра, пока горячо («бутылочное горлышко» дейтерия); ядро в руке γ не трогают;
   - свободный нейтрон распадается (n → p + e⁻ + ν̄) — у него видна дуга оставшейся жизни;
   - нейтроны сами липнут к ядрам (барьера нет), когда ты уже сделал первую реакцию;
   - исследование «Нуклеосинтез»: Вселенная бросает ядра — с тем же барьером и той же хрупкостью;
   - окно синтеза ~2 минуты: Вселенная остывает, и реакции прекращаются.
   Мир без края: Вселенная приносит протоны и нейтроны из-за края кадра, чужое вдали растворяется (core.js). */
const ELEM = [['n', 'Нейтрон', 0], ['H', 'Водород', 1], ['He', 'Гелий', 0], ['Li', 'Литий', 1], ['Be', 'Бериллий', 2], ['B', 'Бор', 3],
  ['C', 'Углерод', 4], ['N', 'Азот', 3], ['O', 'Кислород', 2], ['F', 'Фтор', 1], ['Ne', 'Неон', 0], ['Na', 'Натрий', 1], ['Mg', 'Магний', 2],
  ['Al', 'Алюминий', 3], ['Si', 'Кремний', 4], ['P', 'Фосфор', 5], ['S', 'Сера', 2]]; // до серы: P и S не «магний» (урок 128)
const elemOf = Z => ELEM[clamp(Z, 0, ELEM.length - 1)];
const NR = .8; // радиус нуклона в масштабе уровня атомов (части ядра передаются туда)
// N_FLY — сколько летит брошенное (минимум), N_REACH — сколько оно пролетает самое меньшее: мягкий бросок летит дольше и долетает
// Y_B — проба Вселенной: доля гелия — нуклоны в ⁴He (и том, что из него выросло) на Y_B нуклонов пробы. Не по кругу
// и не по кадру: вещество в мире подсыпается и растворяется по камере, и доля зависела от зума и положения карты.
// Гелий, пришедший из-за края готовым (после «Нуклеосинтеза», `cos`), — фон Вселенной, не в счёт
const Y_B = 80; // 40 → 80: цель — пять ⁴He, а не три; закон и остывание успевают сыграть (REVIEW_FABLE_5, «Ядра» №2)
const N_FRAC = [.15, .4]; // доля нейтронов во Вселенной: по итогу «Адронов» — не меньше и не больше
// «Нуклеосинтез» сам доводит гелий лишь до SYN_TOP — дальше ⁴He куёт Вселенная только до A = 3 (²H, ³H, ³He — заготовки),
// последний шаг до 25 % — твоими бросками (как REC_TOP в «Атомах»): иначе после закона лучшей игрой было убрать руки
// пересчёт под Y_B 80 (автор 02.12, урок 144): закон куёт 3 ⁴He из 5 (был 4), два последних — рукой, как треть цели при Y_B 40
const SYN_TOP = .12;
// доля растёт ступенями: ⁴He — 4 нуклона пробы, +HE_STEP %; закон доводит до SYN_END — первой ступени не ниже SYN_TOP
// (подписи «до 17 %», «из 25 %» ступеням не совпадали, REVIEW_NEON_4 «Ядра» №3)
const HE_STEP = Math.round(400 / Y_B), SYN_END = Math.ceil(SYN_TOP * 100 / HE_STEP) * HE_STEP;
// Мир — тор (core.js torL): Вселенная конечна, ничего не растворяется вдали — ушёл кругом, вернулся к своему.
// Протоны — по плотности N_DENS во всём торе; нейтроны — те, что в кадре на входе, и запас Вселенной N_BUD · Y_B · nFrac:
// он приходит по кадру-эталону (N_NT — не чаще), пока нейтронов в нём меньше доли nFrac·e^(−t/150). Водил карту —
// свежих нейтронов не больше запаса (бесконечный подвоз давал Y 80–100 %, REVIEW_NEON_4 «Ядра» №1); стоящему прилив
// их приносит, когда кадр забит протонами
// 1,5 → 2 (урок 144): бот среднего игрока при бедных «Адронах» (nFrac 0,15) оставался без нейтронов в 3 забегах из 6
const N_BUD = 2, N_NT = 1.5;
// N_OVER — окно после цели: ещё столько секунд добирать гелий, каждый ⁴He сверху — в очки (REVIEW_DESIGN §5 п. 8: мгновенный
// финиш наказывал за то, что цель взята, и толкал тянуть с законом)
const N_OVER = 15;
// стоп-кадр распада нейтрона: и до (дуга покраснела), и при распаде — один на игру (урок 127)
const N_DEC = 'Нейтрон распадается', N_DEC_T = 'свободный нейтрон за полторы минуты становится протоном: дуга краснеет за 15 с до распада. В ядре он цел: успей пристроить';
// сила Кулона (автор 03.12, урок 155): заряженные отталкиваются ~ Z₁·Z₂/d², тяжёлое разгоняется хуже. Плазма экранирует:
// дальше CB_R силы нет. Нейтрон её не чувствует, брошенное летит по прямой (обещание прицела), ядро в руке отталкивает, само стоит
const CB_K = 5, CB_R = 3, CB_SEE = 2.5, CB_T = 'Заряды отталкиваются';
const NU_R = .42, N_WIN = 120, N_PAR = 75, N_VIEW = 9, N_DENS = .075, N_CAP = 60, N_FLY = 1.3, N_REACH = 11, N_SPD = 1.75, N_VMAX = 15 * N_SPD, SYN_COST = 30, Y_GOAL = .25;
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
  key: 'nuclei', name: 'Ядра', bg: [22, 8, 40], sling: true,
  controls: 'Зажать ядро, оттянуть, отпустить',
  gest() { return { obj: 'ядро: оттянуть и отпустить в другое', empty: 'тянуть: карта' }; },

  enter(prev) {
    this.o = []; this.g = []; this.el = []; this.floats = []; this.t = 0; this.clock = 0; this.doneAt = null; this.overAt = null; this.stAt = null; this.endCd = -1;
    this.kn = 0; this.uni = []; this.uniOff = new Set(); this.spent = 0; this.failed = false; this.stuckT = 0; this.rs = { syn: 0 }; this.banner = -1.5; this.learn = {}; this.autoCd = 1;
    this.advanced = false; this.cheated = false; this.gT = 0; this.spCd = 0; this.seen = new Set(); this.selfSeen = new Set(); this.tk = {}; this.cosCd = 1; this.failWhy = '';
    this.cb = []; this.st = { decayed: 0, broken: 0, bounce: 0, shat: 0 }; this.he = { hand: 0, auto: 0 };
    this.hr = prev && prev.hr != null ? (typeof prev.hr === 'function' ? prev.hr() : prev.hr) : 1.4;
    P.vx = P.vy = 0;
    if (!prev) P.x = P.y = 0;
    this.yEnd = null; // доля гелия на финише — застывает
    // итог «Адронов» решает состав Вселенной: доля нейтронов среди твоих барионов (не собрал — нейтронов мало)
    let mp = 0, mn = 0;
    if (prev && prev.groups) for (const grp of prev.groups.values()) { if (grp.kind === 'p') mp++; else if (grp.kind === 'n') mn++; }
    this.nFrac = !prev || !prev.groups ? .25 : mp + mn >= 2 ? clamp(mn / (mp + mn), N_FRAC[0], N_FRAC[1]) : N_FRAC[0];
    this.npMsg = prev && prev.groups ? (mp + mn >= 2
      ? `Из «Адронов»: ${mn} n⁰ на ${mp} p⁺, нейтронов ${Math.round(this.nFrac * 100)} %${this.nFrac > .27 ? ': гелий дастся легче' : this.nFrac < .23 ? ': гелий дастся труднее' : ''}`
      : `Из «Адронов» нуклонов почти нет, нейтронов мало (${Math.round(this.nFrac * 100)} %): гелий дастся труднее`) : null;
    // барионы уровня адронов становятся нуклонами там же, где были
    if (prev && prev.groups) for (const grp of prev.groups.values()) {
      if (grp.kind !== 'p' && grp.kind !== 'n') continue;
      const c = centroid(grp.m), v = grp.m.reduce((s, q) => [s[0] + q.vx / 3, s[1] + q.vy / 3], [0, 0]);
      const o = this.mk(grp.kind === 'p' ? 1 : 0, grp.kind === 'n' ? 1 : 0, c.x, c.y, v[0], v[1]); o.src = grp; o.mine = true;
      // барион — образец: нуклонов такого сорта ×CARRY_K рядом, твои (фон Вселенной добирает только остаток кадра)
      for (const [x, y] of carryAt(c.x, c.y, 1.6, CARRY_K.nuclei - 1)) { const q = this.mk(o.Z, o.N, x, y, v[0] + randn() * .3, v[1] + randn() * .3); q.mine = true; }
    }
    if (this.npMsg && mp + mn) this.npMsg = `Каждый барион ×${CARRY_K.nuclei}: ${CARRY_K.nuclei * (mp + mn)} нуклонов твои. ` + this.npMsg;
    // остальная Вселенная — за краем кадра: камера отъедет к масштабу ядер и откроет её (с нуля — она и в кадре, из тумана)
    const z1 = zoomFor(this), want = popWant(N_DENS, N_CAP, z1);
    for (let i = this.o.length, k = 0; i < want && k < want * 3; k++) {
      const at = beyondPos(z1, .5, !prev); if (!at) continue;
      const o = this.cosmic(at[0], at[1], randn() * .4, randn() * .4); o.age = prev ? 1 : -Math.random() * 1.5; i++;
    }
    if (this.o.filter(o => o.N).length < 3) for (let i = 0; i < 3; i++) { const at = beyondPos(z1, .5, true); if (at) this.mk(0, 1, at[0], at[1]).age = prev ? 1 : -Math.random(); }
    this.nB = this.o.length; this.nN = this.o.filter(o => o.N).length;
    this.nBud = Math.round(N_BUD * Y_B * this.nFrac); this.nCd = N_NT; this.nBud0 = this.nBud;
    // и весь тор за кадром — протоны по плотности (нейтроны — запасом, приливом)
    const L = torL(this), [fw, fh] = halfView(z1);
    for (let i = 0, n = torWant(N_DENS, L) - this.o.length; i < n; i++) {
      let x = 0, y = 0; for (let k = 0; k < 24; k++) { x = cam.x + rnd(-L / 2, L / 2); y = cam.y + rnd(-L / 2, L / 2); if (Math.abs(x - cam.x) > fw + 1 || Math.abs(y - cam.y) > fh + 1) break; }
      this.mk(1, 0, x, y, randn() * .4, randn() * .4).age = 1;
    }
    for (const o of this.o) if (o.N) o.life = rnd(70, 100);
    for (const o of this.o) { this.seen.add(nkey(o)); Codex.note('n:' + nkey(o)); }
    this.stars = pickStars(this.starPool());
    this.sl = new Sling(this);
  },
  float(x, y, txt, c = [140, 220, 255], sz = 13) { this.floats.push({ x, y, t: 0, txt, c, sz }); Fly.from(x, y, txt); },
  // вещество Вселенной: на нейтрон — три протона (свободные нейтроны со временем распадаются, их всё меньше);
  // после «Нуклеосинтеза» гелий рождается повсюду — и приходит уже с той же долей, что вокруг тебя
  cosmic(x, y, vx, vy) {
    // доля Y — по массе; ядер гелия по числу — y/(4 − 3y): тогда приходящее не меняет долю вокруг, а лишь держит её
    const Y = this.rs.syn && !Uni.off(this, 'syn') ? this.Y() : 0;
    if (Y > 0 && Math.random() < Y / (4 - 3 * Y)) { const o = this.mk(2, 2, x, y, vx, vy); o.cos = true; return o; }
    const isN = Math.random() < (this.nFrac ?? .25) * Math.exp(-this.t / 150), o = this.mk(isN ? 0 : 1, isN ? 1 : 0, x, y, vx, vy);
    if (isN) o.life = rnd(60, 100);
    return o;
  },
  // прилив нейтронов из запаса — по кадру-эталону, из-за края того, что дальше (эталона или экрана): не на глазах и не от зума
  tide(dt) {
    if (this.doneAt !== null) return;
    const nIn = this.o.filter(o => this.isN(o) && inRef(o.x, o.y)).length;
    if (this.nBud > 0 && nIn < Math.round(popWant(N_DENS, N_CAP, refZ()) * this.nFrac * Math.exp(-this.t / 150)) && (this.nCd -= dt) <= 0) {
      this.nCd = N_NT; this.nBud--;
      const r = rimPos(.6, refZ()), // край эталона всегда: иначе при отдалении счёт не растёт и запас высыпается (REVIEW_FABLE_5, «Ядра» №7)
         sp = rnd(1.5, 2.5), o = this.mk(0, 1, r.x, r.y, r.nx * sp + randn() * .4, r.ny * sp + randn() * .4);
      o.life = rnd(60, 100); o.age = cam.z < refZ() ? -.6 : 0; // край эталона на виду — проявляется
    }
    // фоновый гелий — картинка «синтез идёт повсюду»: при живом законе часть чужих протонов вдали (вне экрана и эталона)
    // становится бледным ⁴He той же доли, что у тебя. В счёт не идёт (heOf), Y не меняет (REVIEW_FABLE_5, «Ядра» №9)
    if (this.rs.syn && !Uni.off(this, 'syn') && (this.cosCd -= dt) <= 0) {
      this.cosCd = 1;
      const far = o => !o.dead && !inView(o.x, o.y, 2) && !inRef(o.x, o.y, 2);
      const ps = this.o.filter(o => far(o) && o.Z === 1 && o.N === 0 && !o.mine && !o.cos && this.free(o) && !o.thrown);
      const cos = this.o.filter(o => far(o) && o.cos).length, Y = this.Y();
      for (let k = Math.round((ps.length + cos) * Y / (4 - 3 * Y)) - cos, i = 0; k > 0 && i < 3 && ps.length; k--, i++) {
        const p = ps.splice(Math.floor(Math.random() * ps.length), 1)[0]; p.dead = true;
        const h = this.mk(2, 2, p.x, p.y, p.vx, p.vy); h.cos = true; h.age = 1;
      }
    }
  },
  // тор: всё вещество — в образ у камеры; электроны распада — украшение: далеко — гаснут
  /** @param {number} L */
  wrap(L) { torWrap(this.o, L); torWrap(this.g, L); this.el = this.el.filter(e => !farOff(e)); torWrap(this.floats, L); },
  /** @param {any} o свободный нейтрон */
  isN(o) { return !o.dead && o.Z === 0 && o.N === 1; },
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
  T() { return Math.exp(-this.t / 40); }, // температура в долях от начальной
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

  // ---------- рогатка ----------
  bodies() { return G.prev || this.doneAt !== null ? [] : this.o.filter(o => this.free(o) && o.age > .3); },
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
    if (A === 2 && Z !== 1) return { why: Z ? 'p + p не связаны' : 'n + n не связаны' };
    if (d(a) && d(b)) return { out: (sure ? .5 : Math.random()) < .5 ? [[2, 1], [0, 1]] : [[1, 2], [1, 0]], dd: true };
    if (A === 5) return he(a) || he(b) ? { why: 'ядер с массой 5 нет' } : { out: [[2, 2], Z === 3 ? [1, 0] : [0, 1]] };
    if (k === '4,2') return { out: [[2, 2], [1, 0], [1, 0]] };
    if (k === '2,4') return { out: [[2, 2], [0, 1], [0, 1]] };
    if (k === '4,4') return he(a) && he(b) ? { why: '⁸Be тут же распадается обратно' } : { out: [[2, 2], [2, 2]], why2: '⁸Be → две альфы' }; // ⁷Li + p — да, ⁴He + ⁴He — ничего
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
  // удар a в b со скоростью v; src — 'hand' (рогатка), 'auto' (Вселенная) или null (тепловое слипание)
  collide(a, b, v, src) {
    const j = this.judge(a, b, v), hand = src === 'hand';
    if (j.kind === 'bar') {
      this.bounce(a, b, hand ? 'барьер: нужно сильнее' : '');
      if (hand) { this.st.bounce++; this.spot({ x: b.x, y: b.y, rad: b.rad }, 'Кулоновский барьер', 'заряженные ядра отталкиваются: ²H или ³H бросай сильнее. Два протона не слипаются вовсе. Пунктир у цели подскажет'); /* повтор — Known, «?» возвращает (урок 127) */ }
      return false;
    }
    if (j.kind === 'no') { this.bounce(a, b, hand ? j.why : '', N_NO); return false; }
    if (j.kind === 'fast') { this.bounce(a, b, hand ? 'слишком сильно: разлетелись' : '', N_BAD); return false; }
    // SYN_TOP — жёсткий потолок закона: и для попутного удара брошенного Вселенной, и для пары, что долетела после того,
    // как доля дошла до потолка (с заготовкой A = 3 закон брал цель без игрока; REVIEW_NEON_6 «Ядра» №4, урок 130)
    if (src === 'auto' && this.rs.syn && this.Y() >= SYN_TOP && j.r && j.r.out && j.r.out.some(([Z, N]) => Z === 2 && N === 2)) { this.bounce(a, b, ''); return false; }
    if (j.kind === 'shat') {
      const other = j.f === a ? b : a, an = Math.atan2(other.y - j.f.y, other.x - j.f.x) + Math.PI / 2;
      other.vx *= -.4; other.vy *= -.4; other.fly = 0; other.thrown = null; other.nb = 1;
      this.split(j.f, an, `${nsym(nkey(j.f))} разбился${hand ? ': нужно мягче' : ''}`); // бросок Вселенной — без совета игроку
      if (hand) { this.st.shat++; { this.spot({ x: other.x, y: other.y, rad: other.rad }, 'Хрупкое ядро', '²H, ³H и ³He хрупкие: сильный удар их разобьёт. Пунктир у цели скажет «нужно мягче»'); } }
      return false;
    }
    const r = j.r, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, vx = (a.vx + b.vx) / 4, vy = (a.vy + b.vy) / 4;
    a.dead = b.dead = true;
    // выросшее из фонового гелия — тоже фон: ²H в фоновый ⁴He давал ⁶Li и +15 % к цели одним броском (REVIEW_NEON_4 «Ядра» №2)
    const cos = a.cos || b.cos;
    const a0 = Math.random() * TAU, n = r.out.length;
    r.out.forEach(([Z, N], i) => {
      const an = a0 + i * TAU / n, sp = n > 1 ? 2.4 : 0, off = n > 1 ? .3 : 0;
      const o = this.mk(Z, N, x + Math.cos(an) * off, y + Math.sin(an) * off, vx + Math.cos(an) * sp, vy + Math.sin(an) * sp);
      o.age = 1; o.nb = .8; o.mine = true; if (cos) o.cos = true; if (Z === 0) o.life = Math.min(a.life, b.life, rnd(50, 70));
      if (Z === 2 && N === 2) {
        if (!cos) { if (src === 'hand') this.he.hand++; else this.he.auto++; } // фон — не твой и не закона
        if (!cos) Spot.show(onScreen(...W2S(o.x, o.y), 0) ? o : TASK_AT, 'Доля гелия', `⁴He: 4 нуклона из ${Y_B}, +${HE_STEP} % к доле. Цель: ${Y_GOAL * 100} %, как в нашей Вселенной`, onScreen(...W2S(o.x, o.y), 0) ? Math.max(o.rad, NU_R) * 2.4 : 0);
      }
      if (!i) a.into = b.into = o; // стоп-кадр о слившемся — на продукте (урок 127)
      this.made(o, i, src);
    });
    fxFlash(x, y, 1.2, [255, 240, 200], .45);
    fxRing(x, y, .3, [255, 220, 150], 2.2, .6);
    if (r.why2) this.float(x, y + .6, r.why2, [255, 200, 150], 13);
    if (src) this.learn.smash = true;
    if (hand) Sfx.play('segment');
    return true;
  },
  // родилось ядро: новое — +10 ✦, гелий — +5, литий и бериллий — +15
  made(o, i, src) {
    const k = nkey(o), nm = NUC_NAME[k];
    if (!nm || o.Z + o.N < 2) return;
    Codex.note('n:' + k);
    if (o.cos) return; // выросшее из фона — фон: ни ✦, ни «НОВОЕ», ни ★ «литий» (²H в фоновый ⁴He давал +25 ✦; урок 130)
    let pts = 0, txt = '';
    if (!this.seen.has(k)) { if (src) this.seen.add(k); pts += 10; txt = `НОВОЕ ${nm[0]} ${nm[1]}`; }
    if (k === '2,2') pts += src === 'hand' ? 8 : 5; else if (o.Z >= 3) pts += 15;
    if (!pts) return;
    if (!src) { if (txt && !this.selfSeen.has(k)) this.selfSeen.add(k), this.float(o.x, o.y - .3 * i, txt, [255, 215, 110], 15); return; } // слиплось само: новое — в кодекс, но ✦ — за броски
    if (src === 'auto') Uni.pay(this, 'syn', pts); else this.kn += pts; // ядра Вселенной — в сводку
    this.float(o.x, o.y - .3 * i, `${txt || nm[0]} +${pts} ✦`, txt ? [255, 215, 110] : [140, 220, 255], txt ? 16 : 14);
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
  photodis(o, g) {
    const k = nkey(o);
    if (!(g.E > N_BIND[k])) return false;
    this.split(o, Math.atan2(g.vy, g.vx) + Math.PI / 2, `γ разбил ${nsym(k)}`);
    if (o.mine || inRef(o.x, o.y, 0)) this.st.broken++; // ★ — по твоим и видимым, не по чужим вдали (REVIEW_DESIGN тема Е)
    if (onScreen(...W2S(o.x, o.y), 0)) { this.spot({ x: o.x, y: o.y, rad: o.rad }, 'Свет разбивает ядра', 'пока горячо, γ разбивают хрупкие ²H, ³H, ³He, а ⁴He им не по силам. Ядро в руке γ не тронет. Достраивай до гелия быстрее'); }
    return true;
  },
  decayN(o) {
    o.Z = 1; o.N = 0; o.lay[0].t = 'p'; o.life = Infinity;
    const a = Math.random() * TAU;
    this.el.push({ x: o.x, y: o.y, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, age: 0 });
    fxRing(o.x, o.y, .3, [140, 255, 160], 1.6, .6);
    this.float(o.x, o.y, 'n → p + e⁻ + ν̄', [255, 150, 130], 13);
    if (o.mine || inRef(o.x, o.y, 0)) this.st.decayed++; // в кадре-эталоне, не на экране: увёл карту — ★ всё равно судит (урок 134)
    if (onScreen(...W2S(o.x, o.y), 0)) this.spot(o, N_DEC, N_DEC_T);
  },
  // новое понятие — стоп-кадр (раз за игру, очередь Spot); после конца уровня — уже не нужно
  /** @param {any} o @param {string} t @param {string} sub */
  spot(o, t, sub) { Spot.show(o, t, sub, Math.max(o.rad || 0, NU_R) * 2.4); },
  spotOk() { return this.doneAt === null && !this.advanced; },

  // ---------- Вселенная бросает сама («Синтез сам») ----------
  // выбирает пару, которая продвигает цепочку к гелию, и бросает с нужной силой — в окно между барьером и хрупкостью
  autoFuse(dt) {
    if (!this.rs.syn || Uni.off(this, 'syn') || this.doneAt !== null || (this.autoCd -= dt) > 0) return;
    this.autoCd = 1.8 / Math.max(.35, this.T());
    const f = this.o.filter(o => this.free(o) && o.age > 1 && o.nb <= 0 && inRef(o.x, o.y, -1)); // в кадре-эталоне: видно, как Вселенная куёт, а зум не ускоряет
    let best = null, bs = -Infinity;
    const top = this.Y() >= SYN_TOP;
    for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) {
      const a = f[i], b = f[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d > 7) continue;
      const r = this.outcome(a, b, true);
      if (!r.out) continue;
      const A = a.Z + a.N + b.Z + b.N, he = r.out.some(([Z, N]) => Z === 2 && N === 2);
      if (A > 5 && !he) continue; // литий — только руками (испытание ★)
      if (he && top) continue; // свою долю закон набрал — гелий дальше за тобой
      const sc = (he ? 10 : 0) + A * 2 - d - (a.Z * b.Z) * .5 + Math.random();
      if (sc > bs) { bs = sc; best = [a, b, d]; }
    }
    if (!best) return;
    let [a, b, d] = best;
    if (a.Z + a.N > b.Z + b.N) [a, b] = [b, a]; // бросают лёгкое
    const v = Math.max(3, lerp(this.vBar(a, b), this.vMax(a, b), .4)), t = d / v;
    const tx = b.x + b.vx * t - a.x, ty = b.y + b.vy * t - a.y, L = Math.hypot(tx, ty) || 1;
    a.vx = b.vx + tx / L * v; a.vy = b.vy + ty / L * v; a.fly = t + .5; a.thrown = 'auto';
  },
  // после твоей первой реакции нейтроны изредка липнут к ядрам и сами (барьера нет)
  spontaneous(dt) {
    if (!this.learn.smash || (this.spCd -= dt) > 0) return;
    // пара без нейтрона не липнет (барьер): перебор — от нейтронов, по квадрату расстояния (тор — сотни тел, «Ядра» №1)
    const f = this.o.filter(o => this.free(o) && o.nb <= 0 && o.age > 1), ns = f.filter(o => o.Z === 0);
    for (let i = 0; i < ns.length; i++) for (const b of f) {
      const a = ns[i], dx = a.x - b.x, dy = a.y - b.y, rr = (a.rad + b.rad) * .8;
      if (b === a || dx * dx + dy * dy > rr * rr || (b.Z === 0 && ns.indexOf(b) < i)) continue;
      a.nb = b.nb = 1;
      const r = Math.random() < .35 && this.outcome(a, b);
      if (r && r.out && this.rs.syn && this.Y() >= SYN_TOP && r.out.some(([Z, N]) => Z === 2 && N === 2)) continue; // и сам по себе не доводит
      if (r && r.out) { this.collide(a, b, 1, this.rs.syn && !Uni.off(this, 'syn') ? 'auto' : null); this.spCd = 3; return; }
    }
  },

  // ---------- шаг ----------
  update(dt, act) {
    const live = act && G.started;
    this.t += dt;
    if (live && this.npMsg && this.clock > 2.5 && !G.prev) { msg(this.npMsg); this.npMsg = null; } // чем «Адроны» отозвались здесь
    if (live) {
      this.banner += dt;
      if (this.doneAt === null && !G.prev) this.clock += dt; // на переходе из «Адронов» синтез ещё не начался
      this.sl.update();
      P.vx = P.vy = 0;
    }
    for (const f of this.floats) f.t += dt;
    this.floats = this.floats.filter(f => f.t < 1.6);
    const Tn = this.T(), trans = G.prev && G.prev.key === 'quarks';
    // γ-кванты: чем горячее, тем чаще и жёстче
    if (live && this.doneAt === null) {
      this.gT += dt * 3.5 * Tn;
      while (this.gT > 1) {
        this.gT--;
        // от кадра-эталона: от зума зависело число попаданий (4 / 14 / 28 за 30 с при ×0,55 / 1 / 2,2), свой ²H за кадром был неуязвим
        const R = refRadius(), a = Math.random() * TAU, h = a + Math.PI + randn() * .35;
        this.g.push({ x: P.x + Math.cos(a) * R * 1.05, y: P.y + Math.sin(a) * R * 1.05, vx: Math.cos(h) * 18, vy: Math.sin(h) * 18, E: 3.5 * Tn * Math.random(), t: 0 });
      }
    }
    for (const g of this.g) {
      g.x += g.vx * dt; g.y += g.vy * dt; g.t += dt;
      if (!act || g.dead) continue;
      for (const o of this.o) if (this.free(o) && N_BIND[nkey(o)] && (o.x - g.x) ** 2 + (o.y - g.y) ** 2 < o.rad * o.rad) { if (this.photodis(o, g)) { g.dead = true; break; } }
      // γ летит в хрупкое на виду — кадр до удара, а не после проваленной ★ (урок 127)
      if (!g.dead && this.doneAt === null && !Spot.had('Свет разбивает ядра')) for (const o of this.o) if (this.free(o) && g.E > (N_BIND[nkey(o)] || 99) && (o.x - g.x) ** 2 + (o.y - g.y) ** 2 < 9 && onScreen(...W2S(o.x, o.y), 0)) { this.spot(o, 'Свет разбивает ядра', 'пока горячо, γ разбивают хрупкие ²H, ³H, ³He, а ⁴He им не по силам. Ядро в руке γ не тронет. Достраивай до гелия быстрее'); break; }
    }
    this.g = this.g.filter(g => !g.dead && g.t < 2.5);
    for (const e of this.el) { e.age += dt; e.x += e.vx * dt; e.y += e.vy * dt; const k = Math.exp(-dt * .5); e.vx *= k; e.vy *= k; }
    // ядра: сила Кулона и тепловое дрожание; брошенное летит по прямой
    if (act && !trans) this.coulomb(dt); // пока гаснут кварки, нуклон стоит на месте бариона
    for (const o of this.o) {
      if (o.dead) continue;
      o.age += dt; o.nb -= dt; o.rot += dt * .6;
      if (trans && o.src) { const c = centroid(o.src.m); o.x = c.x; o.y = c.y; continue; } // пока гаснут кварки — нуклон на месте бариона
      if (o.held) continue;
      if (o.fly > 0) { if ((o.fly -= dt) <= 0) o.thrown = null; }
      else {
        const j = (.25 + .45 * Tn) * Math.sqrt(dt); o.vx += randn() * j; o.vy += randn() * j;
        const k = Math.exp(-dt * .9); o.vx *= k; o.vy *= k;
      }
      o.x += o.vx * dt; o.y += o.vy * dt;
      if (act && o.Z === 0 && o.N === 1 && (o.life -= dt) <= 0) this.decayN(o);
      // до первого распада, а не после проваленной ★: дуга покраснела — кадр (REVIEW_NEON_6 «Ядра» №9, урок 127)
      if (act && o.Z === 0 && o.N === 1 && o.life < 15 && this.doneAt === null && !Spot.had(N_DEC) && onScreen(...W2S(o.x, o.y), 0)) this.spot(o, N_DEC, N_DEC_T);
    }
    if (act) {
      for (const o of this.o) {
        if (o.dead || !o.thrown) continue;
        for (const q of this.o) {
          if (q === o || q.dead || q.held || q.age < .3) continue;
          if (nucHit(o, q, dt, (o.rad + q.rad) * .8)) { this.collide(o, q, Math.hypot(o.vx - q.vx, o.vy - q.vy), o.thrown); break; }
        }
      }
      if (this.doneAt === null) { this.spontaneous(dt); this.autoFuse(dt); }
      this.tide(dt);
    }
    this.o = this.o.filter(o => !o.dead);
    if (!live) return;
    if (this.doneAt === null) this.tickStars(false);
    if (this.doneAt === null && this.clock > 3 && !Spot.had(CB_T)) { const q = this.cb.find(([a, b]) => a.Z === 1 && b.Z === 1 && Math.hypot(a.x - cam.x, a.y - cam.y) < 5); if (q) this.spot({ x: (q[0].x + q[1].x) / 2, y: (q[0].y + q[1].y) / 2, rad: .75 }, CB_T, 'два протона заряжены одинаково: сами друг к другу не подойдут. У нейтрона заряда нет, ему ничто не мешает'); }
    // фоновый гелий и остывание — тоже понятия: стоп-кадр при первой встрече
    if (this.doneAt === null && this.rs.syn && !Spot.had('Фоновый гелий')) { const c = this.o.find(o => o.cos && !o.dead && inView(o.x, o.y, 0)); if (c) { this.spot(c, 'Фоновый гелий', 'полупрозрачный, с пунктиром: дальний гелий Вселенной. Он и его потомки не в счёте доли'); } }
    if (this.doneAt === null && this.clock >= N_PAR) Spot.show(REST_AT, 'Вселенная остывает', 'скоро синтез кончится: что не гелий, останется водородом. Строка считает, сколько осталось'); // срок не в тексте: кадр мог ждать в очереди (урок 127)
    if (this.doneAt === null && this.overAt === null && this.steps().every(s => s.d)) {
      this.overAt = this.clock; this.stAt = { ...this.st }; Sfx.play('goal'); // ★ судят по цели: окно N_OVER их не проваливает (урок 130)
      this.float(P.x, P.y - 2.4, `цель! ещё ${N_OVER} с: каждый ⁴He сверху идёт в очки`, [140, 235, 170], 17);
    }
    const goal = this.overAt !== null; // взятая цель не теряется, даже если гелий уплыл из круга
    this.stuckT = this.doneAt === null && this.stuck() ? (this.stuckT || 0) + dt : 0;
    if (this.doneAt === null && ((goal && (this.cheated || this.clock - this.overAt >= N_OVER)) || this.stuckT > 4 || this.clock > N_WIN)) {
      this.doneAt = this.clock; this.endCd = 2; this.sl.held = null; this.failed = !goal; this.yEnd = this.Y(); if (!goal && this.clock <= N_WIN) this.failWhy = 'нейтронов'; // очки и гелий «Звёзд» — по доле на финише, а не через 2 с
      for (const o of this.o) o.held = false;
      if (!goal) this.float(P.x, P.y - 2, this.clock > N_WIN ? 'остывание: синтез окончен' : 'нейтронов больше нет, синтез окончен', [200, 210, 240], 16);
      this.tickStars(true);
    }
    if (this.endCd > 0 && (this.endCd -= dt) <= 0 && !this.advanced) { this.advanced = true; if (!this.failed) addScore(Math.round(this.Y() * 2000)); advance(); } // звёздам — твои же ядра, на тех же местах // итоги — сбоку, без паузы
  },
  counts() {
    const c = { n: 0, mid: 0, he: 0, p: 0, he3: 0 };
    for (const o of this.o) { const k = nkey(o); if (k === '0,1') c.n++; else if (k === '1,0') c.p++; else if (k === '2,2') c.he++; else if (N_BIND[k]) { c.mid++; if (k === '2,1') c.he3++; } }
    return c;
  },
  // гелию больше не из чего взяться: во всём торе нет свободных нейтронов, ²H, ³H и пары ³He, и запас пуст
  // (⁷Li + p — две альфы и без нейтрона: не тупик, REVIEW_NEON_4 «Ядра» №5)
  stuck() {
    const c = this.counts();
    return this.clock > 60 && c.n === 0 && c.mid - c.he3 === 0 && c.he3 < 2 && this.nBud <= 0 && !this.o.some(o => !o.dead && o.Z === 3 && o.N === 4);
  },
  // нуклоны ядра в счёте гелия: ⁴He и всё, что из него выросло (³He не в счёт — «недостроен»; фоновый гелий — тоже)
  heOf(o) { return !o.dead && !o.cos && o.Z >= 2 && o.Z + o.N >= 4 ? o.Z + o.N : 0; },
  // доля массы в гелии на пробу Вселенной Y_B: где бы ни был гелий и как бы ни стояла камера — одно и то же.
  // Уровень кончился — доля застыла (yEnd)
  Y() {
    if (this.yEnd != null) return this.yEnd;
    let m = 0; for (const o of this.o) m += this.heOf(o);
    return Math.min(1, m / Y_B);
  },

  // ---------- исследование — в лавке ✦ ----------
  bal() { return Math.floor(this.kn - this.spent); },
  shopItems() { return this.seen.has('2,2') && !this.rs.syn && this.doneAt === null ? [{ k: 'syn', ic: '☀', name: 'Нуклеосинтез', about: `ядра сливаются сами, до ${SYN_END} % гелия`, c: SYN_COST, pri: false }] : []; },
  keyOf() { return this.shopItems().length ? 1 : null; },
  buy(i) {
    const it = this.shopItems()[i];
    if (!it || !G.started || G.paused) return;
    if (this.bal() < it.c) { this.float(P.x, P.y - 1.5, `нужно ${it.c} ✦`, [255, 150, 130], 13); Sfx.play('fizzle'); noFunds({ x: P.x, y: P.y }, it.c, this.bal()); return; }
    this.spent += it.c; this.rs.syn = 1; this.autoCd = .5; Sfx.play('upgrade'); Uni.learn(this, 'syn', '☀', 'Нуклеосинтез', UNI_LVL);
    fxRing(P.x, P.y, 1, GOLD, viewRadius() * .8, 1.4);
    this.float(P.x, P.y - 1.5, '☀ Нуклеосинтез', GOLD, 16);
    this.spot({ x: P.x, y: P.y, rad: 1.5 }, 'Нуклеосинтез', `Вселенная бросает ядра по тем же правилам до ${SYN_END} % гелия. Дальше бросаешь ты`);
  },
  renderShop(el) {
    const items = this.shopItems();
    if (!G.started || this.advanced || !items.length) { el.style.display = 'none'; return; }
    const b = this.bal();
    const html = items.map((r, k) => `<button data-i="${k}" data-k="${r.k}" class="res ${r.opt ? 'sec' : r.pri === false ? '' : 'pri'} ${b >= r.c ? 'ok' : 'no'}" title="${(r.name + ': ' + r.about).replace(/"/g, '&quot;')}">${r.opt || r.pri === false ? '' : '<u>для задания</u>'}<span class="k">${k + 1}</span>` +
      `<span class="ic">${r.ic}</span><b>${r.name}</b><i>${r.about}</i><em>${r.c} ✦</em></button>`).join('');
    if (el._h !== html) { el._h = html; el.innerHTML = html; }
    if (!el.onclick) el.onclick = e => { const bt = e.target.closest('button'); if (bt && G.stage.buy) G.stage.buy(+bt.dataset.i); };
    el.style.display = 'flex';
  },

  // ---------- задание и испытания ★ ----------
  steps() {
    const s = this.seen, touch = isTouch(), Y = Math.round(this.Y() * 100);
    return [
      { t: 'Слить нейтрон с протоном', h: 'зажать нейтрон, оттянуть и отпустить в протон',
        hx: 'нейтрон n⁰ без заряда, барьера у него нет: бросай мягко. Зажми нейтрон, оттяни от протона и отпусти: пунктир покажет путь, а у цели скажет, что выйдет. Нейтрон живёт недолго: дуга вокруг него краснеет', s: 'дейтерий ²H', d: s.has('1,1') },
      { t: 'Собрать гелий-4', h: 'к ²H нейтрон, потом протон (бросать сильнее)',
        hx: 'гелий собирают по ядру за бросок: в ²H нейтрон, выйдет ³H; в ³H протон, выйдет ⁴He. Или в ²H протон (³He), а в него нейтрон. Заряд в заряд бросай сильнее, но не слишком: ²H, ³H и ³He хрупкие. Пунктир у цели скажет «нужно сильнее» или «нужно мягче»',
        items: [['²H', s.has('1,1')], ['³H или ³He', s.has('1,2') || s.has('2,1')], ['⁴He', s.has('2,2')]], s: 'гелий-4', d: s.has('2,2') },
      // закон «Нуклеосинтез» — не шаг задания (ответ автора 30.11, вариант B): он в лавке по желанию, руками гелий берут и без него
      { t: 'Набрать 25 % гелия', hx: `доля гелия: сколько нуклонов пробы собрано в ⁴He, каждый ⁴He даёт +${HE_STEP} %. Собирай ⁴He, как в прошлом шаге, пока нейтроны живы: заготовки ²H, ³H, ³He береги, из них ⁴He за один бросок. Строка над лавкой считает, сколько осталось до остывания`, h: this.rs.syn ? `как в нашей Вселенной; ⁴He даёт +${HE_STEP} %; «Нуклеосинтез» доводит до ${SYN_END} %, дальше ⁴He твоими бросками` : `как в нашей Вселенной; ⁴He даёт +${HE_STEP} %. Не успеваешь? Сформируй закон «Нуклеосинтез» ${touch ? 'в лавке' : 'клавишей 1'} за ${SYN_COST} ✦`, p: [Math.min(Y, 25), 25], s: 'гелий как в нашей Вселенной', d: this.Y() >= Y_GOAL },
    ];
  },
  starPool() {
    const st = this.st;
    return [
      { t: 'ни один нейтрон не распался', bad: () => (this.stAt || st).decayed > 0, atEnd: true },
      { t: 'γ не разбил ни одного ядра', bad: () => (this.stAt || st).broken > 0, atEnd: true },
      { t: 'без отскоков от барьера', bad: () => (this.stAt || st).bounce > 0, atEnd: true },
      { t: 'без разбитых ядер', bad: () => (this.stAt || st).shat > 0, atEnd: true },
      { t: `быстрее ${fmtClock(N_PAR)}`, bad: () => (this.overAt ?? this.clock) > N_PAR, atEnd: true }, // время — до цели, не с окном
      { t: 'получить литий или бериллий', ok: () => ['3,3', '3,4', '4,3'].some(k => this.seen.has(k)), can: () => this.nN >= 3 },
      { t: 'гелий 25 % без закона', ok: () => this.byHand(), bad: () => this.rs.syn > 0, can: () => this.nN + this.nBud0 >= Y_GOAL * Y_B / 2 * 3 }, // руками до цели — закон не нужен, уровень кончается
    ];
  },
  tickStars(end) { tickStars(this.stars, end, () => { this.kn += 10; this.float(P.x, P.y - 2, '★ +10 ✦', [255, 215, 110], 17); }, this.failed); },
  // цель взята руками, закона нет — он не нужен (шаг закона закрыт, ★ «без закона»)
  byHand() { return !this.rs.syn && this.Y() >= Y_GOAL; },

  tally() {
    const c = this.counts(), n = this.he.hand + this.he.auto;
    return { name: 'Ядра', rows: [['⏱ уровень', fmtClock(this.doneAt ?? this.clock)], ['гелий по массе', Math.round(this.Y() * 100) + ' %'], ['⁴He рогаткой', this.he.hand], ['⁴He от Вселенной', this.he.auto], ['водород p', c.p], ['очки за гелий', this.failed ? '0: провал' : Math.round(this.Y() * 2000)]], auto: [this.he.auto, n], stars: this.stars };
  },
  cheat() {
    this.cheated = true;
    for (const o of this.o) o.dead = true;
    this.o = [];
    // гелия — на Y ≥ 25 % пробы, всё — плотно вокруг тебя, а не цепочкой за край
    const nHe = Math.max(Math.floor(this.nN / 2), Math.ceil(Y_B * Y_GOAL / 4)), nP = Math.max(0, this.nB - nHe * 4);
    const at = i => { const r = 1.5 + Math.sqrt(i) * 1.1, a = i * 2.4; return [cam.x + Math.cos(a) * r, cam.y + Math.sin(a) * r]; };
    for (let i = 0; i < nHe; i++) { const [x, y] = at(i); this.made(this.mk(2, 2, x, y), 0); }
    for (let i = 0; i < nP; i++) { const [x, y] = at(nHe + i); this.mk(1, 0, x, y); }
    this.seen.add('1,1'); this.seen.add('1,2'); this.seen.add('2,2'); this.rs.syn = 1; this.he.hand += nHe;
  },

  // ---------- рисование ----------
  drawNuc(o, al) {
    const [sx, sy] = W2S(o.x, o.y), z = cam.z;
    if (!onScreen(sx, sy, o.rad * z + 40)) return;
    const k = appear(o.age + (o.src ? APPEAR_T : 0)), zs = z * popIn(k); // новое — проявляется и подрастает
    let a = al * k;
    if (a <= 0) return;
    if (o.thrown) { // след броска: золото — твой, голубой — Вселенной
      const c = o.thrown === 'hand' ? GOLD : [150, 205, 255];
      line(sx, sy, sx - o.vx * .12 * z, sy - o.vy * .12 * z, c, .5 * a, Math.max(2, o.rad * z * .8));
    }
    if (o.cos) a *= .35; // фоновый гелий — полупрозрачный, без ореола и с пунктиром: он не твой и не в счёте
    ctx.globalAlpha = a;
    const c = Math.cos(o.rot), s = Math.sin(o.rot), A = o.Z + o.N, hc = nucHalo(o.Z);
    if (A === 1) drawNucleon(sx, sy, NU_R * zs, o.lay[0].t, G.T * .8); // одиночный протон или нейтрон — как был, с кварками
    else { // ядро — шарик из нуклонов: плотная укладка, дальние темнее (объём), под ним — ореол цвета элемента
      const pts = o.lay.map(p => { const lx = p.lx * NUC_PACK, ly = p.ly * NUC_PACK; return { t: p.t, x: lx * c - ly * s, y: lx * s + ly * c, d: Math.hypot(lx, ly) }; }).sort((u, v) => v.d - u.d);
      const dm = Math.max(...pts.map(p => p.d), 1e-6), pr = NU_R * zs * 1.12, R = dm * zs + pr * .92;
      if (!o.cos) glow(sx, sy, R * 2.1, hc, .4);
      ball(sx, sy, R, mixc(hc, [0, 0, 0], .3)); // тело шарика — тоже цвета элемента (ball затемняет край)
      for (const p of pts) ball(sx + p.x * zs, sy + p.y * zs, pr, mixc(NUC_C[p.t], [0, 0, 0], .38 * p.d / dm));
      ring(sx, sy, R + 1, hc, .85, 2, o.cos ? [3, 4] : undefined);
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
  draw(al) {
    const z = cam.z;
    for (const g of this.g) {
      const [sx, sy] = W2S(g.x, g.y), c = g.E > 2.4 ? [220, 200, 255] : g.E > 1 ? [255, 255, 230] : [255, 190, 120];
      line(sx, sy, sx - g.vx * .1 * z, sy - g.vy * .1 * z, c, .6 * al, Math.max(1.5, z * .05));
    }
    for (const e of this.el) { const [sx, sy] = W2S(e.x, e.y); glow(sx, sy, 8, N_COL.e, .5 * al); ball(sx, sy, 2.5, [200, 235, 255], al); }
    for (const [a, b, k] of this.cb || []) { // поле между двумя зарядами: щитки друг против друга, ближе — ярче
      if (a.dead || b.dead) continue;
      const [ax, ay] = W2S(a.x, a.y), [bx, by] = W2S(b.x, b.y), an = Math.atan2(by - ay, bx - ax);
      arc(ax, ay, (a.rad + .16) * z, an - .6, an + .6, N_BAR, .6 * k * al, 2);
      arc(bx, by, (b.rad + .16) * z, an + Math.PI - .6, an + Math.PI + .6, N_BAR, .6 * k * al, 2);
    }
    for (const o of this.o) this.drawNuc(o, al);
    ctx.globalAlpha = 1;
  },
  drawPlayer(al) {
    ctx.globalAlpha = al;
    this.sl.draw(al);
    this.drawHint(al);
    this.drawArrows();
    for (const fl of this.floats) { const [fx, fy] = W2S(fl.x, fl.y); labelIn(fl.txt, fx, fy - 16 - fl.t * 26, fl.sz, fl.c, clamp(1.6 - fl.t, 0, 1), 700); }
    ctx.globalAlpha = 1;
  },
  // подсказка новичку: мерцающее кольцо на ближайшем нейтроне, пока не бросил ни разу
  drawHint(al) {
    if (!G.started || G.paused || this.doneAt !== null || G.prev || this.sl.held || this.sl.shots > 0) return;
    // цель держится, пока жива и на экране (Pin): кольцо не перескакивает на ближайший нейтрон каждый кадр
    const best = Pin.get('nuclei:n', o => this.o.includes(o) && o.Z === 0 && this.free(o) && onScreen(...W2S(o.x, o.y), -20), () => {
      let b = null, bd = Infinity;
      for (const o of this.o) if (o.Z === 0 && this.free(o) && o.age > .3 && onScreen(...W2S(o.x, o.y), -20)) { const d = Math.hypot(o.x - P.x, o.y - P.y); if (d < bd) { bd = d; b = o; } } // за экраном кольца не видно (урок 140)
      return b;
    });
    if (!best || !Tips.ok('nuclei:sling')) return;
    const [sx, sy] = W2S(best.x, best.y), r = best.rad * cam.z + 8 + 3 * Math.sin(G.T * 5);
    ring(sx, sy, r, GOLD, .8 * al, 2);
    tipLine('зажать нейтрон в кольце, оттянуть, отпустить в протон', al);
    // показать, а не только написать: курсор сам делает бросок в протон (тот же, пока жив)
    const pr = Pin.get('nuclei:p', o => this.o.includes(o) && o.Z === 1 && o.N === 0 && this.free(o), () => {
      let b = null, pd = Infinity;
      for (const o of this.o) if (o.Z === 1 && o.N === 0 && this.free(o)) { const d = Math.hypot(o.x - best.x, o.y - best.y); if (d < pd) { pd = d; b = o; } }
      return b;
    });
    if (pr) { const [px, py] = W2S(pr.x, pr.y); if (onScreen(px, py, 0)) ghostSling(sx, sy, px, py, al); }
  },
  drawArrows() {
    if (this.doneAt !== null) return;
    edgeArrows(this.o.filter(o => o.Z === 0 || N_BIND[nkey(o)]).map(o => [o.x, o.y, o.Z === 0 ? N_COL.n : nsym(nkey(o))]), 3);
  },
  overlay(al) {
    if (!G.started) return;
    const left = this.doneAt !== null ? (this.failed ? '' : '✓ ') + fmtClock(this.doneAt) : fmtClock(this.clock);
    hudClock(al, left, this.doneAt === null ? [255, 255, 255] : this.failed ? [255, 170, 140] : [140, 235, 170], this.bal(), []);
    if (!G.prev) hudTask(al, this.tk, 'УРОВЕНЬ 3', this.steps(), this.stars, `Гелий по массе: ${Math.round(this.Y() * 100)} %${this.overAt !== null && this.doneAt === null ? ` · добирай ещё ${Math.max(0, Math.ceil(N_OVER - (this.clock - this.overAt)))} с` : ''}`);
    if (!G.prev && this.doneAt === null) {
      const rest = Math.max(0, N_WIN - this.clock), c = rest < 20 ? [255, 140, 120] : [205, 200, 230];
      const late = rest <= N_WIN - N_PAR; // узкий экран: с часами строка шире кадра, цена ⁴He уступает место (урок 140)
      labelIn(`гелий ${Math.round(this.Y() * 100)} % из 25${late && G.W <= 700 ? '' : ` · ⁴He: +${HE_STEP} %`}${late ? ` · остынет через ${fmtClock(rest)}` : ''}`, G.W / 2, aboveShop(), 13, c, .85 * al, 700);
    }
    hudBanner(this.banner, 'УРОВЕНЬ 3 · первые 3 минуты', 'Ядра', `собрать гелий, пока Вселенная горячая: ${fmtClock(N_WIN)}`, al, 'протоны + нейтроны → ядра → из гелия зажгутся звёзды');
    ctx.globalAlpha = 1;
  },
  showCodex() { return false; },
  viewR() { return N_VIEW; },
  hud() { return { title: '', sub: `T ≈ ${(this.T() * 1.2).toFixed(1).replace('.', ',')}·10⁹ K`, lines: [], goal: '', laws: [] }; },
};
