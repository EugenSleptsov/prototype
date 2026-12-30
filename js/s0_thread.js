"use strict";
/* Правила нити кварков — основа уровня 2 «Адроны» (js/s0_tangle.js; правда уровня — design/2_hadrons.md: правила, числа, решения и
   устройство кода). Сам по себе Thread не уровень: Tangle наследует его и добавляет карту, клубки, мотки, места для белого, покупки, главы.
   До 29.12 «Нить» была уровнем 2 с одной бесконечной доской; автор: «hadron=1 делаем дефолтом, старый уровень убираем» (урок 353).
   Цвета кварков, «адронный зоопарк» HADRON и гипероны — общие, в hadron.js.
   Игра пошаговая. Ход:
   - линия через трёх соседей трёх разных цветов: белое. uud — протон, udd — нейтрон, uuu / ddd — Δ;
   - линия через двух соседей: обмен цветом, тратит глюон (цвет кочует, форма на месте — так кварки и делают на самом деле).
   Антикварк на самой нити рвёт тройки; убрать — пионом со своим цветом рядом. Пион распадается, и его глюон летит в запас у нити;
   обмен берёт глюон оттуда, и тот летит к кваркам (автор 04.12). Взял — нить стянулась и долилась из мотков (feed у клубков).
   Линии прямые («3 в ряд»); кнопки ломаных нет (урок 336: с ними троек вдвое-вчетверо больше, и всё складывается почти само).
   Поколения (урок 171): s, c, b подходят к любой форме — гиперон; каскадом, шаг за ход, он доходит до нуклона; c и b на нити живут
   считанные ходы. s в белом даёт сдвиг нити, c и b — искру: антикварки одной из нитей сами гаснут пионами (урок 336).
   Антинить: q q̄ своего цвета — пион (глюон и ✦); три антикварка — антинуклон, он сжигает твои нуклоны; каждый ход антинить
   сдвигается по кругу, а нет готовой тройки — меняет местами два антикварка; тройка дрожит TH_ANW хода и складывается; пион с ней —
   и через нити. «Экзотика»: линия до шести, после трёх гнётся — тетра 2q 2q̄, пента 4q q̄ (нуклон и пион), гекса 6q (два нуклона).
   Холод: каждый ход застывает конец нити (следующий виден), застывшего не взять, и новые с этого конца не приходят. Пион кладёт тепло
   в запас, клик по застывшему кварку тратит одно и растапливает квадрат 3×3 вокруг него (автор 29.12, урок 353).
   Вызовы: «Заказ», «Редкие», «Зоопарк». */
const TH_GLF = .35; // глюон летит, с: из распавшегося пиона в запас у нити и из запаса к перекрашиваемому кварку (автор 04.12; было .45)
// пион с глюоном распадается через TH_PIG с, прочие пионы живут TH_PIL (автор 07.12: «глюоны очень долго собираются, пока пион не
// долетит», урок 289: было 1,2 с у всех — глюон приходил через 2,2 с после хода, стало ≈ 1,3 с)
const TH_PIG = .4, TH_PIL = 1.2;
const TH_GL0 = 1; // глюон на старте вызова (когда обмен уже есть)
const TH_PAY = 3, TH_PAYD = 1, TH_DT = 2, TH_HAND = 18; // ✦ за нуклон, за Δ; ходов живёт Δ; нуклонов в «Ядра» — не меньше
const TH_LEAD = 14, TH_MRG = .55; // подсказка хода через с; слияние
// ряд одного цвета (автор 26.12: «если подряд стоит 4 и более частиц одного цвета, то она дрожит… а как их становится 6, то нить сама
// взрывается»): дрожит с TH_RUN[0] подряд, с TH_RUN[1] через TH_RUNT с взрывается
const TH_RUN = [4, 6], TH_RUNT = 1.2, TH_RUNR = 6, TH_RUNN = 'Ряд одного цвета'; // TH_RUNR — первую карточку о рядах игрок читает, с: в это время нить не взрывается
const TH_FINP = [5, 2, 12]; // ✦ за пройденный вызов: TH_FINP[0] + TH_FINP[1] × счёт, счёт не больше TH_FINP[2]
const TH_TURNS = 12; // ходов на вызове
const TH_FNO = .7, TH_BAD = /** @type {RGB} */ ([255, 95, 80]); // нужного вызову на нитях нет столько секунд — игра меняет заказ или нити (finHelp); цвет чужого и сгоревшего
const TH_LANE = 156; // px под нитями: строка запасов и карточка подсказки (lay)
// искра (автор 07.12): цвет вспышки и надписей
const TH_FIRE = [255, 150, 80];
// вращение кварков третьего поколения (b, t) на нити, оборотов в секунду (автор 07.12)
const TH_SPIN = .6;
// сила тяжёлого (автор 07.12: «тяжёлый кварк должен автоматически собирать… тройку нейтрон/протон. 3-й по тяжести при этом может
// собрать 2-й по тяжести»): тяжёлый в белом сам собирает с нити ещё одну тройку через TH_PW с; ▲ s — нуклон, ■ c — нуклон или тройку
// с ▲ s, ⬢ b — нуклон или тройку с ■ c; тяжёлый в собранной — следующее звено цепочки, ещё через TH_PW
const TH_PW = .3;
// отклик «Заказа» (автор 07.12: «то что подошло будет туда улетать, заполняя позиции…»), с: кварки вылетают в ячейки друг за другом
// через TH_OA[0], каждый летит TH_OA[1]; к TH_OA[2] старое разлетелось искрами и новый заказ проявился; не тот нуклон — плашка
// вздрагивает TH_OA[3]
const TH_OA = [.1, .32, 1, .35];
// рецепт заказа — треугольник из трёх кварков, вращается, оборотов в секунду (автор 26.12): порядок не важен
const TH_OSP = .08;
// тяжёлые: доля на нити, ✦ сверх нуклона, очки «Редких», сколько ходов живут на нити, во что переходят
const TH_HV = /** @type {Record<string, { kn: number, w: number, life: number, to: string }>} */ ({ s: { kn: 3, w: 1, life: 0, to: 'u' }, c: { kn: 6, w: 2, life: 5, to: 's' }, b: { kn: 10, w: 3, life: 4, to: 'c' } });
const TH_THAWN = 4, TH_OWNX = 2, TH_OWNK = 2; // сколько застывших растопить в главе «Холод»; нуклонов за белое с твоим кварком (автор 26.12: «СВОИ КВАРКИ дают в два раза больше частиц»); ✦ за каждый твой в белом
// тепло пионов (автор 29.12: «они собираются в пул и могут точечно потом использоваться для разогрева области 3х3»): каждый пион кладёт одно
// в запас, помещается TH_HTN; клик по застывшему кварку тратит одно и растапливает всё не дальше TH_HTR клеток от него
const TH_HTN = 3, TH_HTR = 1, TH_WARMC = /** @type {RGB} */ ([255, 165, 85]);
// антинить (автор 04.12): каждый ход складывает тройки антикварков, что дрожат уже TH_ANW хода (не больше TH_ANM), и сдвигается
// на шаг по кругу
// Два хода — иначе петля: погасил одну тройку, и тут же готова другая (автор 26.12: «два хода нужно, чтобы тройка сама построилась,
// показываем это визуально, например пусть дрожат»). Антинуклон сжигает сразу TH_ANB нуклонов, с большим антикварком больше
// («антинуклоны делаем опаснее… игроку будет это заметно»); между сгорающими TH_ANBT с
const TH_ANM = 3, TH_ANW = 2, TH_ANB = 2, TH_ANBT = .16;
// готовой тройки нет — антинить сама меняет местами два антикварка, чтобы она вышла (автор 26.12: «антинить должна пытаться менять
// местами антикварки чтобы появилась цепочка из трех, если активной цепочки из трех сейчас нет»). Обмен виден: через TH_ASD с после
// твоего хода пара перелетает друг через друга за TH_AST с
const TH_ASD = .3, TH_AST = .5;
// большие антикварки (автор 26.12: «на антинити могут быть БОЛЬШИЕ античастицы, которые бьют сильнее! то есть тоже с эффектами»):
// зеркало твоих тяжёлых. ▲ и ■ приходят в главе «Антинить», когда погашено TH_AM (автор 26.12: «чуть раньше
// показывать»), ⬢ — в «Холоде». p — доля на антинити, n — сколько нуклонов сверх TH_ANB сожжёт тройка с ним
// (считается самый тяжёлый), r — во сколько раз крупнее; ▲ s̄ сдвигает твою нить, ■ c̄ и ⬢ b̄ выжигают из неё sp кварков
const TH_AH = /** @type {Record<string, { p: number, n: number, r: number, sp: number }>} */ ({ s: { p: .14, n: 1, r: 1.4, sp: 0 }, c: { p: .08, n: 2, r: 1.45, sp: 2 }, b: { p: .07, n: 4, r: 1.65, sp: 4 } }), TH_AM = 3;
// ноты выбора (автор 05.12, урок 252): каждый взятый кварк — нота выше прежней на шаг его аромата (полутона от TH_ROOT Гц): u — большая
// терция, d — малая, тяжёлый — кварта, антикварк — квинта. Последняя нота протона (uud в любом порядке) — 11, нейтрона (udd) — 10.
// Взял — аккорд по тому, что вышло (TH_CHORD): протон мажорный, нейтрон минорный, Δ⁺⁺ увеличенный, Δ⁻ уменьшённый
const TH_ROOT = 262, TH_NOTE = /** @type {Record<string, number>} */ ({ u: 4, d: 3, s: 5, c: 5, b: 5, anti: 7 });
const TH_CHORD = /** @type {Record<string, number[]>} */ ({ p: [0, 4, 7, 11], n: [0, 3, 7, 10], uuu: [0, 4, 8, 12], ddd: [0, 3, 6, 9], hyp: [0, 5, 7, 12], meson: [0, 7, 12], tetra: [0, 7, 12, 19], penta: [0, 4, 7, 12, 16], hexa: [0, 4, 7, 11, 14, 19], anti: [0, 1, 6] });
const TH_EX = /** @type {Record<string, [string, number, number]>} */ ({ meson: ['π пион', 2, 0], tetra: ['тетракварк', 8, 3], penta: ['пентакварк', 10, 4], hexa: ['гексакварк', 6, 2] }); // имя, ✦, очки «Экзотики»
const TH_GMAX = 5; // запас глюонов не больше: шире его делают покупки на карте (TG_SZ)
// вход из «Частиц» (автор 04.12, урок 198): спасённые кварки разлетаются (на виду не больше TH_FLYN); за TH_GATH с кварки встают на места в нити
const TH_GATH = 1.1, TH_FLYN = 18;
// размер кварка по поколению (автор 04.12, урок 198): u и d мельче, s и c крупнее, b и t ещё крупнее — видно и помимо формы
const TH_QR = /** @type {Record<string, number>} */ ({ u: .85, d: .85, s: 1.1, c: 1.1, b: 1.25, t: 1.25 });
/** @typedef {{ col: number, fl: string, x: number, y: number, t: number, fl0?: number }} ThQ */

const Thread = {
  key: 'quarks', name: 'Адроны', bg: [34, 6, 26], finger: true,
  gest() { return { obj: 'зажать и вести через трёх соседей', empty: '' }; },
  fly: /** @type {any[]} */ ([]), // сцена входа: кварки из «Частиц» в полёте (enter, tickFly)

  enter(prev) {
    Object.assign(this, { t: 0, clock: 0, doneAt: null, endCd: -1, kn: 0, spent: 0, failed: false, banner: -1.5, advanced: false, cheated: false, iceI: 0, pool: [], nOwn: 0,
      floats: [], tk: {}, bd: null, lock: 0, mrg: [], pend: false, pi: [], gf: [], gp: { x: 0, y: 0 }, glNo: 0, glPop: 0, htNo: 0, pPop: {}, pLast: {}, poolBot: 0, an: [], anS: [], anG: [], anNo: -1, arcs: [], anT: 0, away: [], white: [], gOff: 0, id: 1, res: null, lk: null, tipS: false, path: [], hov: null, gl: 0, buys: new Set(['delta']), sh: 0, oa: null, oShake: 0, oPos: null, pw: [], pwFx: [], rp: 0, ht: 0, hp: null, hovI: null, tipW: null, cap: { g: 1, s: 1, r: 1 }, tipK: null, swapOn: false,
      chap: 0, fin: null, fins: {}, idle: 0, tip: null, deadT: 0,
      made: { p: 0, n: 0, delta: 0 }, st: { turns: 0, swaps: 0, shifts: 0, clean: 0, torn: 0, lost: 0, cross: 0, bad: 0, big: 0, glu: 0, am: 0, hb: 0, sw3: 0, brn: 0, warm: 0, thaw: 0 } });
    // из «Частиц»: спасённые кварки, законы поколений
    const src = prev && prev.handoff || [], pr = prev && (typeof prev.heirRs === 'function' ? prev.heirRs() : prev.rs) || {}; // «Частицы» живьём — heirRs, из сохранения — rs
    this.nSaved = src.length; this.pool = this.shuf(src.map(h => ({ col: h.col, fl: h.fl === 't' ? 'b' : h.fl }))); // приходит каждый спасённый: раньше не больше 45, и сколько ни спаси, было одно и то же (урок 336)
    this.nOwn = this.pool.length; this.gk = { s: pr.q2 ? 1.4 : 1, c: pr.q2 ? 1.4 : 1, b: pr.q3 ? 1.5 : 1 };
    this.hr = prev && prev.hr ? (typeof prev.hr === 'function' ? prev.hr() : prev.hr) : 1.4;
    P.vx = P.vy = 0; if (!prev) P.x = P.y = 0;
    this.C = { x: P.x, y: P.y }; this.u = 1;
    // сцена входа: спасённые кварки вырываются из детектора и разлетаются, потом слипаются в клубки (tickFly)
    this.fly = src.filter(h => isFinite(h.x) && isFinite(h.y)).slice(0, TH_FLYN).map(h => {
      const dx = h.x - this.C.x, dy = h.y - this.C.y, a = Math.hypot(h.vx || 0, h.vy || 0) > .01 ? Math.atan2(h.vy, h.vx) : Math.hypot(dx, dy) > .01 ? Math.atan2(dy, dx) : Math.random() * TAU;
      return { col: h.col, fl: h.fl, x: h.x, y: h.y, t: 0, a, rr: rnd(.35, .8), w: rnd(.15, .3) * (Math.random() < .5 ? -1 : 1) };
    });
  },
  float(x, y, txt, c, sz = 14) { this.floats.push({ x, y, txt, c, sz, t: 0 }); },
  has(k) { return this.buys.has(k); },
  lifeOf(fl) { const l = TH_HV[fl] ? TH_HV[fl].life : 0; return l; },
  /** сдвиг, что даст вызову больше, чем есть на нитях сейчас: «Заказ» — заказанную тройку, «Редкие» — тройку из одних тяжёлых */
  bestKnob() {
    const F = this.fin; if (!F || F.k === 'zoo') return null;
    const R = this.bd.rows, val = () => Math.max(0, ...this.moves(R).map(m => this.finV(this.kind(m.map(c => c.q)), m.map(c => c.q))));
    let best = null, v = val();
    for (const [k, d] of this.knobs()) { R[k].off += d; const n = val(); R[k].off -= d; if (n > v) { v = n; best = [k, d]; } }
    return best;
  },
  tall() { return G.H > G.W * 1.15; },

  // ---------- доска: нити из кварков, место кварка вдоль нити — off + i ----------
  /** собрана из решения: тройки вставляются в случайные места @param {number} R @param {number} n @param {string[]} fls формы троек, по порядку вставки */
  gen(R, n, fls) {
    const rows = Array.from({ length: R }, () => []);
    for (const f of fls) {
      if (f === 'π') { const r = pick(rows), c = Math.random() * 3 | 0, a = Math.random() < .5; r.splice(1 + Math.random() * Math.max(1, r.length - 1) | 0, 0, ...[a, !a].map(anti => ({ col: c, fl: pick(['u', 'd']), anti }))); continue; } // пара рвёт тройку: сперва погаси
      const ok = rows.filter(r => r.length + 3 <= n); if (!ok.length) break;
      const r = pick(ok), c = [0, 1, 2], s = [...f];
      for (const a of [c, s]) for (let i = 2; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; }
      r.splice(Math.random() * (r.length + 1) | 0, 0, ...c.map((col, i) => ({ col, fl: s[i] })));
    }
    return rows;
  },
  /** доска, где без обмена не собрать ничего: сперва пион (он даст глюон), потом троек нет, и один обмен открывает всю нить.
   * Автор 03.12 (урок 179): «нить, которая выдаётся, обязала сделать обмен, иначе игрок пропустит идею» */
  swapRow() {
    const T = R => this.moves(R).some(m => m.length === 3);
    for (let n = 0; n < 400; n++) {
      const cs = this.shuf([0, 0, 1, 1, 2, 2]), fs = this.shuf(['u', 'u', 'd', 'u', 'd', 'd']), q = cs.map((col, i) => ({ col, fl: fs[i] })), B = x => [{ off: -3, q: x }];
      if (T(B(q)) || !this.swapOf(B(q), true)) continue;
      for (let k = 0; k < 12; k++) {
        const col = Math.random() * 3 | 0, a = Math.random() < .5, i = 1 + (Math.random() * 5 | 0), w = [...q.slice(0, i), ...[a, !a].map(anti => ({ col, fl: pick(['u', 'd']), anti })), ...q.slice(i)], R = B(w);
        if (T(R) || this.moves(R).some(m => { const r = this.without(R, m); return T(r) || !this.swapOf(r, true); })) continue;
        return w;
      }
    }
    return null;
  },
  /** перелёт антикварка при обмене антинити: ждёт на прежнем месте, потом дугой в сторону от нити на новое @param {any} q @param {number} dt @param {number} k доля пути пружины */
  hopT(q, dt, k) {
    const o = q.hop, t0 = o.t; o.t += dt; if (o.t < 0) { q.x += (o.x - q.x) * k; q.y += (o.y - q.y) * k; return; }
    if (t0 < 0 && o.s > 0) { Sfx.play('grab'); if (this.st.anSw <= 3) this.float((o.x + q.gx) / 2, (o.y + q.gy) / 2 - this.u * .9, 'антинить меняет антикварки местами', [255, 160, 220], 14); }
    const e = smooth(0, TH_AST, o.t), h = Math.sin(e * Math.PI) * this.u * .6 * o.s, tall = this.tall(); q.x = lerp(o.x, q.gx, e) + (tall ? h : 0); q.y = lerp(o.y, q.gy, e) + (tall ? 0 : h);
    if (o.t >= TH_AST) q.hop = null;
  },
  /** от середины до конца нитей со стрелками сдвига, в клетках */
  endW() { return this.bd.n / 2 + .9; },
  /** место в мире: нить k, шаг x вдоль неё @param {number} k @param {number} x @returns {[number, number]} */
  at(k, x) {
    const B = this.bd, a = (x + B.h) * this.u, b = (k - (B.rows.length - 1) / 2) * this.u * 1.3;
    return this.tall() ? [this.C.x + b, this.C.y + a] : [this.C.x + a, this.C.y + b];
  },
  /** клетка по месту @param {any[]} rows @param {number} k @param {number} x */
  cell(rows, k, x) { const r = rows[k]; return r && r.q[x - r.off] ? { k, i: x - r.off, x, q: r.q[x - r.off] } : null; },
  /** соседи: в нити — через шаг, с законом «Связь» — и на соседней нити рядом и наискосок */
  near(a, b) { const dk = Math.abs(a.k - b.k), dx = Math.abs(a.x - b.x); return dk + dx > 0 && dx <= 1 && (dk === 0 || dk === 1 && this.has('link')); },
  /** прямая линия: третий продолжает направление @param {any} a @param {any} b @param {any} c */
  lineOk(a, b, c) { return b.k - a.k === c.k - b.k && b.x - a.x === c.x - b.x; },
  /** чем станут кварки: p, n, delta, hyp, anti, meson, tetra, penta, hexa или '' @param {any[]} m */
  kind(m) {
    const q = m.filter(x => !x.anti), a = m.filter(x => x.anti), cnt = L => [0, 1, 2].map(c => L.filter(x => x.col === c).length), eq = (x, y) => x.every((v, i) => v === y[i]);
    if (m.length === 2) return a.length === 1 && q[0].col === a[0].col ? 'meson' : '';
    if (m.length === 3) {
      if (q.length && a.length || new Set(m.map(x => x.col)).size !== 3) return '';
      if (a.length) return 'anti';
      if (m.some(x => TH_HV[x.fl])) return 'hyp';
      const u = m.filter(x => x.fl === 'u').length;
      return u === 2 ? 'p' : u === 1 ? 'n' : this.has('delta') && !this.noD ? 'delta' : '';
    }
    if (!this.has('exo')) return '';
    if (m.length === 4) return a.length === 2 && eq(cnt(q), cnt(a)) ? 'tetra' : '';
    if (m.length === 5) return a.length === 1 && cnt(q).every((v, c) => v === (c === a[0].col ? 2 : 1)) ? 'penta' : '';
    return m.length === 6 && !a.length && cnt(q).every(v => v === 2) ? 'hexa' : '';
  },
  /** все ходы-тройки доски; only — лишь те, где есть эти кварки @param {any[]} rows @param {Set<any>} [only] @returns {any[][]} */
  moves(rows, only) {
    const out = [], seen = new Set(), cells = [], link = this.has('link');
    rows.forEach((r, k) => r.q.forEach((q, i) => { if (!q.ice) cells.push({ k, i, x: r.off + i, q }); }));
    const nb = c => { const L = []; for (let dk = link ? -1 : 0; dk <= (link ? 1 : 0); dk++) for (let dx = -1; dx <= 1; dx++) if (dk || dx) { const o = this.cell(rows, c.k + dk, c.x + dx); if (o && !o.q.ice) L.push(o); } return L; };
    for (const b of cells) { // b — середина линии
      const L = nb(b), mine = !only || only.has(b.q); if (!mine && !L.some(o => only && only.has(o.q))) continue;
      if (!b.q.anti) for (const o of L) if (o.q.anti && (mine || only && only.has(o.q)) && this.kind([b.q, o.q])) out.push([b, o]);
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
        const a = L[i], c = L[j]; if (!mine && only && !only.has(a.q) && !only.has(c.q) || !this.lineOk(a, b, c) || !this.kind([a.q, b.q, c.q])) continue;
        const key = [a, b, c].map(o => o.k * 100 + o.i).sort((p, q) => p - q).join(); if (seen.has(key)) continue;
        seen.add(key); out.push([a, b, c]);
      }
    }
    const ka = link ? rows.findIndex(r => r.anti) : -1; // пион через нити: кварк любой нити прямо поперёк до антикварка антинити
    if (ka >= 0) for (const c of cells) { const o = Math.abs(c.k - ka) > 1 && this.cell(rows, ka, c.x); if (o && (!only || only.has(c.q) || only.has(o.q)) && this.farPi(rows, c, o)) out.push([c, o]); }
    return out;
  },
  /** ходы игрока: без троек антинити — сложить антинуклон себе во вред, спасением и подсказкой он не бывает @param {any[]} rows @param {Set<any>} [only] */
  plays(rows, only) { return this.moves(rows, only).filter(m => this.kind(m.map(c => c.q)) !== 'anti'); },
  /** что видно на доске сейчас: ходы mv, экзотика exo, обмен fix (0 — нет). Считается раз на положение: подсказка спрашивает каждый кадр */
  look() {
    const key = [this.buys.size, this.chap, this.iceI, this.st.turns, this.fin && this.fin.k + this.fin.want, this.glAv() > 0, this.sh > 0].join() + this.bd.rows.map(r => r.off + ':' + r.q.map(q => `${q.uid ||= ++this.id}.${q.col}${q.fl}${q.ice ? '*' : ''}`).join()).join('|');
    if (!this.lk || this.lk.key !== key) this.lk = { key, mv: this.plays(this.bd.rows), exo: undefined, fix: undefined };
    return this.lk;
  },
  /** ходов нет: ни тройки, ни пиона, ни экзотики */
  stuck() { if (!this.bd) return false; const o = this.look(); if (o.mv.length) return false; if (o.exo === undefined) o.exo = !!(this.has('exo') && this.exoPath(true)); return !o.exo; },
  /** пион через нити (автор 04.12: «с антинити очевидным образом можно добирать пионы с верхних»): антикварк антинити и кварк его
   * цвета на любой нити прямо поперёк; кварки между ними линия перепрыгивает, они остаются @param {any[]} rows @param {any} a @param {any} b */
  farPi(rows, a, b) {
    if (!a || !b || !rows[a.k] || !rows[b.k]) return false;
    const [p, x] = rows[a.k].anti ? [b, a] : [a, b];
    return !!rows[x.k].anti && !rows[p.k].anti && x.q.anti && !p.q.anti && p.x === x.x && Math.abs(p.k - x.k) > 1 && p.q.col === x.q.col && !p.q.ice && !x.q.ice;
  },
  /** доска без этих клеток: нить стягивается к середине @param {any[]} rows @param {any[]} cells */
  without(rows, cells) {
    return rows.map((r, k) => {
      const mine = cells.filter(c => c.k === k); if (!mine.length) return r;
      return { ...r, off: r.off + mine.filter(c => c.x < 0).length, q: r.q.filter((_, i) => !mine.some(c => c.i === i)) };
    });
  },
  /** первый ход решения до чистой доски (перебор с потолком) или null @param {any[]} rows @param {number} [cap] */
  solve(rows, cap = 1500) {
    let n = 0; const bad = new Set();
    const go = R => {
      if (!R.some(r => r.q.length)) return true;
      const key = R.map(r => r.off + ':' + r.q.map(q => q.col + (q.anti ? q.fl.toUpperCase() : q.fl)).join('')).join('|'); if (bad.has(key) || n++ > cap) return false;
      for (const m of this.moves(R)) if (this.kind(m.map(c => c.q)) !== 'anti' && go(this.without(R, m))) return true;
      bad.add(key); return false;
    };
    for (const m of this.moves(rows)) if (this.kind(m.map(c => c.q)) !== 'anti' && go(this.without(rows, m))) return m;
    return null;
  },
  /** ход для подсказки: нужный вызову, после которого ходов больше @param {any[]} rows */
  best(rows) {
    const F = this.fin, val = m => (this.anBreak(m) ? 150 : 0) + (F ? this.finV(this.kind(m.map(c => c.q)), m.map(c => c.q)) * 200 : 0) + (this.chap >= 4 ? 20 * m.filter(c => TH_HV[c.q.fl] && !c.q.anti).length : 0) + (m.some(c => (c.q.run || 0) > TH_RUN[0]) ? 60 : 0) + this.moves(this.without(rows, m)).length;
    return this.plays(rows).map(m => ({ m, v: val(m) })).sort((a, b) => b.v - a.v).map(x => x.m)[0];
  },
  /** линия к экзотике: сперва с антикварками, иначе гекса; на «Зоопарке» — самая дорогая сейчас (one — первая попавшаяся: есть ли вообще)
   * @param {boolean} [one] */
  exoPath(one = false) {
    const R = this.bd.rows, cells = []; let best = null, v = 0, n = 0; R.forEach((r, k) => r.q.forEach((q, i) => { if (!q.ice) cells.push({ k, i, x: r.off + i, q }); }));
    const go = P => {
      if (v >= 4 || one && v || n++ > (one ? 4000 : 30000)) return;
      const k = P.length > 3 && this.kind(P.map(c => c.q)), w = k && TH_EX[k] ? this.fin && this.fin.k === 'zoo' ? this.zooV(k) : TH_EX[k][2] : 0; if (w > v) { best = P; v = w; }
      if (P.length >= 6 || v >= 3 && P.length >= 5) return;
      const l = P[P.length - 1]; for (let dk = -1; dk <= 1; dk++) for (let dx = -1; dx <= 1; dx++) if (dk || dx) { const o = this.cell(R, l.k + dk, l.x + dx); if (o && !o.q.ice && !P.some(p => p.q === o.q) && !(P.length > 1 && P.every(c => c.x === o.x) && this.farPi(R, P[0], o))) go([...P, o]); } // прямо поперёк к кварку цвета антикварка ввод сожмёт в пион через нити (input): такую линию не советовать
    };
    for (const c of cells.reverse()) { n = 0; go([c]); if (v >= 4 || one && v) break; }
    return best;
  },
  /** чем спасти нить без ходов из того, что уже в запасе: сдвиг и тепло хода не тратят, потом обмен — той парой, что даст ход (автор 26.12:
   * «рандомно показывает, где меняешь, и всё равно тройка не складывается, и нить просто сгорает»). wait — первый глюон ещё летит из пиона
   * @returns {{ k: string, d?: any[], p?: any[], m?: any[], c?: any } | null} */
  rescue() {
    const s = this.shiftFix() || this.warmFix(); if (s) return s;
    if (this.warmOn() && this.glIn() > 0 && this.iced()) return { k: 'wait' }; // тепло ещё летит из пиона
    if (this.glAv() + this.glIn() < 1) return null;
    const o = this.look(); if (o.fix === undefined) o.fix = this.swapFix();
    return o.fix && { k: this.glAv() > 0 && this.swapOn ? 'sw' : 'wait', ...o.fix };
  },
  /** сдвиг, после которого на доске есть ход: нить и сторона (d), сам ход (m); тройка дороже пиона */
  shiftFix() {
    let best = null, v = 0; const R = this.bd.rows;
    for (const [k, d] of this.knobs()) {
      R[k].off += d; const L = this.plays(R).filter(m => m.every(c => c.x >= -TG_WIN / 2 && c.x < TG_WIN / 2)); R[k].off -= d; // за краем окна кварк уже ушёл в моток
      const T = L.find(m => m.length === 3), n = (T ? 100 : 0) + L.length; if (n > v) { v = n; best = { k: 'sh', d: [k, d], m: T || L[0] }; }
    }
    return best;
  },
  /** сколько кварков одного цвета подряд на нити @param {any} r */
  runTop(r) { let n = 0, top = 0; r.q.forEach((q, i) => { const o = r.q[i - 1]; n = q.anti ? 0 : o && !o.anti && o.col === q.col ? n + 1 : 1; top = Math.max(top, n); }); return top; },
  /** какой новый ход даст обмен соседей a и b: сам ход и цена (тройка дороже пиона) или null. Обмен — тоже ход: конец, что застынет
   * после него, не в счёт, антинить считается уже сходившей (anNext); ряд из TH_RUN[1] одного цвета взорвал бы нить @param {any} a @param {any} b */
  swapGain(a, b) {
    const R = this.bd.rows, F = this.fin, ice = this.chap >= 6 && this.has('warm') ? this.nextIce() : null, an = this.has('anti'), fold = an && this.anLive().some(t => t.n <= 1);
    const flip = () => { [a.q.col, b.q.col] = [b.q.col, a.q.col]; }, has = (m, c) => m.some(o => o.q === c.q);
    let best = null, v = 0; flip();
    if (![a.k, b.k].some(k => !R[k].anti && this.runTop(R[k]) >= TH_RUN[1])) {
      const N = an ? R.map(r => r.anti && r.q.length > 2 ? { ...r, q: this.anNext(r.q) } : r) : R;
      const L = this.plays(N, new Set([a.q, b.q])).filter(m => !(m.length === 3 && has(m, a) && has(m, b)) && !(ice && m.some(c => c.q === ice.q)) && !(fold && m.some(c => R[c.k].anti)));
      for (const m of L) { const w = (m.length === 3 ? 100 : 0) + (F && this.finV(this.kind(m.map(c => c.q)), m.map(c => c.q)) > 0 ? 50 : 0) + L.length; if (w > v) { v = w; best = m; } }
    }
    flip(); return best && { m: best, v };
  },
  /** обмен, который вернёт ход: пара соседей (p) и ход после него (m) или 0 — такого нет */
  swapFix() {
    const R = this.bd.rows;
    let best = /** @type {any} */ (0), v = 0;
    R.forEach((r, k) => r.q.forEach((q, i) => { if (q.ice) return; for (const [dk, dx] of this.swapD()) {
      const b = this.cell(R, k + dk, r.off + i + dx); if (!b || b.q.ice || b.q.col === q.col || !b.q.anti !== !q.anti) continue;
      const a = { k, i, x: r.off + i, q }, g = this.swapGain(a, b); if (g && g.v > v) { v = g.v; best = { p: [a, b], m: g.m }; }
    } }));
    return best;
  },

  // куда рука меняет цвета: вдоль нити, а с соседней нитью — только со «Связью» (near). Без этой проверки доска главы 2, где помог бы
  // только обмен через нити, считалась живой: ни замены нити, ни подсказки, бот стоял 30 минут (разбор 22.12, урок 320)
  swapD() { return this.has('link') ? [[0, 1], [1, -1], [1, 0], [1, 1]] : [[0, 1]]; },
  canSwap() { const R = this.bd.rows; return R.some((r, k) => r.q.some((q, i) => !q.ice && this.swapD().some(([dk, dx]) => { const o = this.cell(R, k + dk, r.off + i + dx); return o && !o.q.ice && o.q.col !== q.col && !o.q.anti === !q.anti; }))); },
  // ---------- холод и тепло ----------
  // следующий конец: нити по кругу, у каждой то начало, то конец
  /** @param {number} [j] сколько шагов вперёд */
  nextIce(j = 0) {
    const R = this.bd ? this.bd.rows : []; let n = 0;
    for (let i = this.iceI; i < this.iceI + R.length * 2; i++) {
      const r = R[i % R.length], e = Math.floor(i / R.length) % 2, L = r.q.map((q, x) => ({ q, x })).filter(o => !o.q.ice), o = e ? L[L.length - 1] : L[0];
      if (o && n++ === j) return { q: o.q, i };
    }
    return null;
  },
  freeze(n) {
    for (; n > 0; n--) {
      const t = this.nextIce(); if (!t) return; this.iceI = t.i + 1; t.q.ice = ++this.id; t.q.fl0 = .6; Sfx.play('pop');
      Note.show(t.q, 'Застывание', 'Конец нити застыл: этот кварк не взять в линию, и новые за ним не придут. Следующим застынет конец с инеем.', 1.2);
    }
  },
  /** тепло пионов в игре: холод уже пришёл */
  warmOn() { return this.chap >= 6 && this.has('warm'); },
  /** клетки, которые растопит тепло, отданное клетке c: застывшие не дальше TH_HTR от неё, на соседних нитях тоже @param {any} c @returns {any[]} */
  heatOf(c) {
    const L = []; for (let dk = -TH_HTR; dk <= TH_HTR; dk++) for (let dx = -TH_HTR; dx <= TH_HTR; dx++) { const o = this.cell(this.bd.rows, c.k + dk, c.x + dx); if (o && o.q.ice) L.push(o); }
    return L;
  },
  /** застывшая клетка, прогреть которую лучше всего: сперва та, что даст ход (тройка дороже пиона), потом где растает больше; null — льда нет.
   * Считается раз на положение (look) @returns {{ c: any, n: number, m: any[] | null } | null} */
  heatBest() {
    if (!this.bd) return null; const o = this.look(); if (o.heat !== undefined) return o.heat;
    let best = /** @type {any} */ (null), v = 0; const R = this.bd.rows, was = new Set(o.mv.map(m => m.map(c => c.q)).flat());
    R.forEach((r, k) => r.q.forEach((q, i) => {
      if (!q.ice) return; const c = { k, i, x: r.off + i, q }, L = this.heatOf(c), I = L.map(a => a.q.ice); for (const a of L) a.q.ice = 0;
      const mv = this.plays(R, new Set(L.map(a => a.q))), m = mv.find(m => m.length === 3) || mv[0] || null, w = L.length * 4 + (m ? m.length === 3 ? 30 : 12 : 0) + (r.anti ? -20 : 0) - (was.has(q) ? 1 : 0); L.forEach((a, j) => { a.q.ice = I[j]; });
      if (!best || w > v) { v = w; best = { c, n: L.length, m }; }
    }));
    return o.heat = best;
  },
  /** ходов нет, а тепло есть: что прогреть */
  warmFix() { const b = this.ht > 0 ? this.heatBest() : null; return b && { k: 'wm', c: b.c, m: b.m || [] }; },
  /** отдать одно тепло застывшему кварку: тает всё вокруг него, ход не тратится @param {any} c */
  heat(c) {
    const L = this.heatOf(c); if (!L.length) return false;
    if (this.ht < 1) { this.pPop.w = 0; this.htNo = 1; this.float(c.q.x, c.q.y - this.u * .8, 'тепла нет: погаси антикварк, и пион его оставит', [190, 225, 255], 15); Sfx.play('fizzle'); return false; }
    this.ht--; this.st.warm++; this.st.thaw += L.length; const h = this.hp || this.gp; this.arcs.push({ x: h.x, y: h.y, x2: c.q.x, y2: c.q.y, t: 0, c: TH_WARMC });
    for (const o of L) { o.q.ice = 0; o.q.fl0 = .6; fxRing(o.q.x, o.q.y, .1, TH_WARMC, this.u, .6); }
    fxFlash(c.q.x, c.q.y, this.u * 2.2, TH_WARMC, .7); this.float(c.q.x, c.q.y - this.u, `растаяло: ${L.length}`, [255, 205, 140], 17); Sfx.play('recolor');
    for (const k of new Set(L.map(o => o.k))) this.feed(k); // конец оттаял — моток снова пускает кварки
    this.lk = null; this.tip = null; this.tipW = null; this.idle = 0; this.lay(0); return true;
  },
  // ---------- ряд одного цвета (автор 26.12) ----------
  /** у каждого кварка своей нити run — сколько подряд его цвета (антикварк ряд рвёт); меньше TH_RUN[0] — 0 @param {any} r @returns {number} самый длинный ряд */
  runs(r) {
    let top = 0;
    for (let i = 0; i < r.q.length;) {
      let j = i + 1; const q = r.q[i]; if (!q.anti) while (r.q[j] && !r.q[j].anti && r.q[j].col === q.col) j++;
      const n = q.anti ? 0 : j - i; for (let k = i; k < j; k++) r.q[k].run = n >= TH_RUN[0] ? n : 0; top = Math.max(top, n); i = j;
    }
    return top;
  },
  /** ряды на нитях: понятие — живой карточкой, TH_RUN[1] подряд — нить взрывается через TH_RUNT с, если ряд не разбить @param {number} dt */
  tickRuns(dt) {
    if (!this.bd) return;
    for (const r of this.bd.rows) {
      if (r.anti) { for (const q of r.q) q.run = 0; r.hot = 0; continue; }
      const top = this.runs(r);
      if (top >= TH_RUN[0] && this.lock <= 0 && !Note.on && !Note.q.length) { const q = r.q.find(q => q.run === top); if (q) Note.how(q, TH_RUNN, 'Кварки одного цвета отталкиваются. Четыре подряд дрожат, а шесть подряд вылетят из нити: возьми один из них в тройку или обменяй с соседом.', 1.2, () => (q.run || 0) >= TH_RUN[0]); }
      if (top < TH_RUN[1]) { r.hot = 0; continue; }
      if (this.path.length || this.mrg.length || this.lock > 0 || Note.on && Note.t < TH_RUNR) continue; // линия в руке — ещё есть чем разбить; карточку, хоть и о другом, ещё читают
      if ((r.hot = (r.hot || 0) + dt) >= TH_RUNT) this.burst(r);
    }
  },
  // ---------- вызовы ----------
  shuf(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; },
  startFin(k) {
    if (this.swapOn) this.gl = Math.max(this.gl, TH_GL0);
    this.fin = { k, n: 0, left: TH_TURNS, want: pick(['p', 'n']), made: /** @type {Record<string, number>} */ ({}), log: /** @type {string[]} */ ([]), got: /** @type {{ i: number, v: number, k: string }[]} */ ([]), no: 0, rec: (LB.best('tg.' + k) || { s: 0 }).s }; this.path = []; this.tip = null;
    Tel.ev('fin', { k: 'tg.' + k, st: 'go' });
  },
  /** что ход даёт вызову (автор 29.12, урок 365): больше 0 — очки; −1 — чужая белая тройка, она сожжёт последнее собранное; 0 — ни того ни
   * другого (обмен, пион). «Заказ» — заказанный нуклон, «Редкие» — тройка из одних тяжёлых, «Зоопарк» — экзотика @param {string} k @param {any[]} qs */
  finV(k, qs) {
    const F = this.fin, white = ['p', 'n', 'delta', 'hyp'].includes(k); if (!F) return 0;
    const v = F.k === 'order' ? +(k === F.want) : F.k === 'zoo' ? this.zooV(k) : white && qs.every(q => TH_HV[q.fl]) ? qs.reduce((s, q) => s + TH_HV[q.fl].w, 0) : 0;
    return v || (white ? -1 : 0);
  },
  /** ход в счёт вызова; spend — ход потрачен (сила тяжёлого берёт тройку без хода: заказ она закрыть может, сжечь собранное — нет)
   * @param {string} k @param {boolean} cross @param {any[]} [qs] @param {boolean} [spend] */
  finTurn(k, cross, qs = [], spend = true) {
    const F = this.fin; if (!F) return; const v = this.finV(k, qs), burn = v < 0 && spend && !!this.bd && !!this.finWay();
    if (spend) { F.left--; (F.log ||= []).push(v > 0 ? F.k === 'rare' ? qs.map(q => q.fl).join('') : k : ''); } // log — ряд ходов над нитями: что дал ход, '' — ничего, 'x' — сгорело
    if (v > 0 && (spend || F.k === 'order')) {
      F.n += v; (F.got ||= []).push({ i: spend ? F.log.length - 1 : -1, v, k }); if (F.k === 'zoo') F.made[k] = (F.made[k] || 0) + 1;
      if (F.k === 'order') { this.oa = { t: 0, k, q: qs.map(q => ({ col: q.col, fl: q.fl, x: q.x, y: q.y })) }; F.want = pick(['p', 'n']); } // отклик заказа (oa): кварки летят в ячейки
    } else if (v < 0 && spend) { this.oShake = TH_OA[3]; if (burn) this.finBurn(qs); }
  },
  /** чужая белая тройка: последнее собранное сгорает, очки за него уходят; от тройки к его значку бьёт молния @param {any[]} qs */
  finBurn(qs) {
    const F = this.fin, o = (F.got ||= []).pop(), q = qs[1] || this.C; if (!o) { this.float(q.x, q.y - this.u * 1.2, F.k === 'order' ? 'мимо заказа' : 'обычная тройка: не в счёт', TH_BAD, 15); return; }
    F.n -= o.v; this.st.finB = (this.st.finB || 0) + 1; if (F.made && F.made[o.k]) F.made[o.k]--; if (o.i >= 0) F.log[o.i] = 'x';
    this.float(q.x, q.y - this.u * 1.2, `${F.k === 'order' ? 'не по заказу' : 'обычная тройка'}: последнее сгорело, −${o.v}`, TH_BAD, 17); Sfx.play('annih');
    const p = F.lp && F.lp[o.i]; if (!p) return; const [x, y] = S2W(p[0], p[1]);
    this.arcs.push({ x: q.x, y: q.y, x2: x, y2: y, t: 0, c: TH_BAD }); fxFlash(x, y, this.u * 1.3, TH_BAD, .8); fxRing(x, y, .1, TH_BAD, this.u * 1.6, .6);
  },
  /** ход, который даст вызову очко: сейчас (mv), после сдвига (sh) или после обмена (sw), или null. Считается раз на положение
   * @returns {{ k: string, m: any[], d?: any[], p?: any[] } | null} */
  finWay() {
    const F = this.fin, o = this.look(); if (!F) return null; if (o.way !== undefined) return o.way;
    const R = this.bd.rows, top = L => { let b = null, bv = 0; for (const m of L) { const qs = m.map(c => c.q), v = this.finV(this.kind(qs), qs); if (v > bv) { bv = v; b = m; } } return b; };
    let m = F.k === 'zoo' ? this.exoPath(true) : top(o.mv); if (m || F.k === 'zoo') return o.way = m && { k: 'mv', m };
    for (const [k, d] of this.knobs()) { R[k].off += d; m = top(this.plays(R).filter(m => m.every(c => c.x >= -TG_WIN / 2 && c.x < TG_WIN / 2))); R[k].off -= d; if (m) return o.way = { k: 'sh', m, d: [k, d] }; }
    if (this.glAv() > 0 && this.swapOn) for (let k = 0; k < R.length; k++) for (let i = 0; i < R[k].q.length; i++) for (const [dk, dx] of this.swapD()) {
      const a = this.cell(R, k, R[k].off + i), b = this.cell(R, k + dk, R[k].off + i + dx); if (!a || !b || a.q.ice || b.q.ice || a.q.anti || b.q.anti || a.q.col === b.q.col) continue;
      [a.q.col, b.q.col] = [b.q.col, a.q.col]; m = top(this.plays(R, new Set([a.q, b.q]))); [a.q.col, b.q.col] = [b.q.col, a.q.col]; if (m) return o.way = { k: 'sw', m, p: [a, b] };
    }
    return o.way = null;
  },
  /** подсказка на вызове: линия, что даст очко (на «Зоопарке» — самая дорогая), или пара для обмена; сдвиг светится стрелкой сам. Нет ничего —
   * пион: чужую белую игра не советует никогда @param {any[][]} mv */
  finTip(mv) {
    const w = this.finWay(); if (!w) return mv.find(m => m.length === 2) || null; if (w.k === 'sh') { this.tipK = w.d; return null; }
    return w.k === 'sw' ? w.p : this.fin.k === 'zoo' ? this.exoPath() : w.m;
  },
  /** нужного на нитях нет ни ходом, ни сдвигом, ни обменом — игрок тут ни при чём: заказ меняется на другой, а не помогло — кварки ложатся
   * по-новому, без потери хода. Не помогло и это — чужая тройка ничего не сожжёт @param {number} dt @returns {boolean} игра занята заменой */
  finHelp(dt) {
    const F = this.fin; if (!F || F.left <= 0 || this.path.length || this.glIn() > 0 || this.finWay() || F.stop === this.look().key) { if (F) F.no = 0; return false; }
    if ((F.no = (F.no || 0) + dt) < TH_FNO) return true; F.no = 0; this.tip = null; this.idle = 0;
    if (F.k === 'order') { const w = F.want; F.want = w === 'p' ? 'n' : 'p'; if (this.finWay()) { this.st.finW = (this.st.finW || 0) + 1; this.float(this.C.x, this.C.y - this.u * 1.6, 'такого тут не собрать: заказ сменился', [235, 235, 245], 17); Sfx.play('recolor'); return true; } F.want = w; }
    this.st.finR = (this.st.finR || 0) + 1; this.redeal(); if (this.finWay()) this.float(this.C.x, this.C.y - this.u * 1.6, 'нужного на нитях нет: кварки легли по-новому', [215, 195, 255], 17); else F.stop = this.look().key;
    return true;
  },
  /** «Зоопарк»: очков за вид k сейчас, повтор дешевле на одно, но не дешевле одного (урок 324); не на «Зоопарке» и за пион — 0 @param {string} k */
  zooV(k) { const F = this.fin; return F && F.k === 'zoo' && TH_EX[k] && TH_EX[k][2] ? Math.max(1, TH_EX[k][2] - (F.made[k] || 0)) : 0; },
  endFin() {
    const F = this.fin, key = 'tg.' + F.k, need = this.need(F.k), g = Exam.grade(F.n, need), pts = Exam.settle(/** @type {any} */ (this), key, g), pay = g > 0 ? TH_FINP[0] + TH_FINP[1] * Math.min(F.n, TH_FINP[2]) : 0;
    this.fins[F.k] = F.n; this.fin = null; this.kn += pay;
    const r = Exam.record(key, F.n, this.cheated); Sfx.play(r.rec ? 'star' : g > 0 ? 'goal' : 'fizzle');
    Tel.ev('fin', { k: key, st: 'end', n: F.n, rec: r.rec, ok: g > 0 });
    Exam.done(/** @type {any} */ (this), TG_CH[this.chap].n, this.finTxt(F.k, F.n), r.line, { ok: g > 0, pay, pts, need });
  },
  finTxt(k, n) { return k === 'order' ? `заказов ${n} из ${TH_TURNS}` : `очков ${n}`; },

  // ---------- ход ----------
  /** что выйдет из линии: { ok, k, txt } */
  judge() {
    const m = this.path.map(c => c.q);
    if (m.length < 2) return null;
    const k = this.kind(m), T = /** @type {Record<string, string>} */ ({ p: '→ протон', n: '→ нейтрон', delta: '→ Δ', anti: '→ антинуклон: сожжёт твои нуклоны', meson: this.chap >= 2 ? '→ пион: распадётся и оставит глюон' : '→ пион', tetra: '→ тетракварк: два пиона', penta: '→ пентакварк: нуклон и пион', hexa: '→ гексакварк: два нуклона' });
    const zoo = k && this.zooV(k) ? ` · очки: ${this.zooV(k)}` : '';
    if (k && this.finV(k, m) < 0 && this.lineOk(this.path[0], this.path[1], this.path[2])) { const why = this.fin.k === 'order' ? 'не по заказу' : this.fin.k === 'rare' ? 'тут есть лёгкий кварк' : 'это не экзотика'; return { ok: true, k, bad: true, txt: (this.fin.got || []).length ? `${why}, сожжёт последнее` : why }; }
    if (k === 'hyp') return { ok: true, k, txt: `→ ${this.hypSym(m)}: гиперон${this.fin ? ` · очки: ${this.finV(k, m)}` : ''}` };
    if (k === 'meson' && this.farPi(this.bd.rows, this.path[0], this.path[1])) return { ok: true, k, txt: T[k].replace('пион', 'пион через нити') + zoo };
    if (k && !(m.length === 3 && !this.lineOk(this.path[0], this.path[1], this.path[2]))) return { ok: true, k, txt: T[k] + zoo };
    if (m.length === 2) {
      if (!!m[0].anti !== !!m[1].anti) return { ok: false, k: this.has('exo') ? 'go' : '', txt: 'антикварк гасит только кварк своего цвета' };
      if (m[0].col === m[1].col) return { ok: false, k: this.has('exo') ? 'go' : '', txt: 'одинаковый цвет' };
      if (!this.swapOn) return { ok: false, k: 'go', txt: 'веди дальше: нужен третий цвет' };
      if (this.glAv() > 0) { // что даст обмен, видно до отпускания; ходов нет — впустую глюон не уйдёт
        const g = this.swapGain(this.path[0], this.path[1]); if (!g && this.stuck()) return { ok: false, k: '', txt: 'этот обмен тройки не даст' };
        return { ok: true, k: 'swap', g, txt: !g ? 'обмен за 1 глюон, но тройки он не даст' : g.m.length === 3 ? 'отпусти: после обмена будет тройка' : 'отпусти: после обмена можно погасить антикварк' };
      }
      return this.glAv() > 0 ? { ok: true, k: 'swap', txt: '' } : { ok: false, k: 'go', txt: 'запас глюонов пуст: веди к третьему цвету', nogl: true };
    }
    if (this.has('exo')) return { ok: false, k: 'go', txt: 'веди дальше: нужны 2 кварка и 2 антикварка, 4 кварка и антикварк или 6 кварков' };
    return { ok: false, k: '', txt: m.some(x => x.anti) && m.some(x => !x.anti) ? 'кварки и антикварки тройкой не складываются' : new Set(m.map(q => q.col)).size < 3 ? 'нужны три разных цвета' : 'три одинаковые формы пока не складываются' };
  },
  /** имя гиперона по кваркам @param {any[]} m */
  hypSym(m) { const k = m.map(x => x.fl || x).sort((a, b) => QORD.indexOf(a) - QORD.indexOf(b)).join(''); return HYP_SYM[k] ? HYP_SYM[k][0] : k; },
  turn() { this.st.turns++; this.idle = 0; this.tip = null; this.tipS = false; this.decay(); this.age(); },
  // ход прошёл: c и b на нити распадаются по счёту; ход антинити (anTurn)
  age() {
    if (!this.bd) return;
    for (const r of this.bd.rows) for (const q of r.q) if (q.life > 0 && --q.life <= 0) { q.fl = TH_HV[q.fl].to; q.life = this.lifeOf(q.fl); q.fl0 = .6; Sfx.play('decay'); }
    if (this.chap >= 6 && this.has('warm')) this.freeze(1);
    if (this.has('anti')) this.anTurn();
  },
  // ---------- антинить (автор 04.12: «антинить каждый ход будет пытаться собрать 3 тройки, и если может, то делает это и сжигает
  // нуклон. При этом каждый ход её сдвигаем, таким образом мы позволяем ей получать новые комбинации») ----------
  /** какие большие антикварки приходят на антинить: ▲ s̄ и ■ c̄ — когда игрок погасил первые TH_AM, ⬢ b̄ — с главы «Холод» */
  anHeavy() { return this.chap >= 6 ? ['b', 'c', 's'] : this.chap >= 5 && this.st.am >= TH_AM ? ['c', 's'] : []; },
  /** первый ▲ и первый ⬢ не ждут случая: на глазах вырастает антикварк, что уже стоит на антинити, — не из дрожащей тройки, ближний к
   * середине. По одному за ход */
  anGrow() {
    const r = this.bd.rows[this.antiRow()], H = this.anHeavy(), fl = ['s', 'b'].find(f => H.includes(f) && !this.anG.includes(f)); if (!r || !fl) return;
    const mid = (r.q.length - 1) / 2, L = r.q.map((q, i) => ({ q, d: Math.abs(i - mid) })).filter(o => !o.q.ice && !TH_AH[o.q.fl] && !this.anRdy.some(t => t.q.includes(o.q))).sort((a, b) => a.d - b.d);
    if (r.q.some(q => q.fl === fl)) { this.anG.push(fl); return; } if (!L.length) return; // пришёл сам
    const q = L[0].q; this.anG.push(fl); q.fl = fl; q.fl0 = .6; Sfx.play('snap'); this.float(q.x, q.y - this.u * .8, 'антикварк вырос', [255, 160, 220], 15); fxRing(q.x, q.y, .2, [255, 90, 170], this.u * 1.8, .8);
  },
  /** какой обмен даст антинити тройку: места [i, j] двух антикварков или null — тройка уже есть или не выйдет. Ближние важнее, из них — тройка
   * с большим, потом ближе к середине. Без случая: обмен игрока (swapGain) считает его заранее @param {any[]} q @returns {[number, number] | null} */
  anPlan(q) {
    const N = q.length, tri = (L, i) => { const t = L.slice(i, i + 3); return i >= 0 && t.length === 3 && !t.some(o => o.ice) && this.kind(t) === 'anti' ? t : null; };
    for (let i = 0; i + 2 < N; i++) if (tri(q, i)) return null;
    for (let d = 1; d < N; d++) {
      let best = /** @type {[number, number] | null} */ (null), v = -1;
      for (let i = 0; i + d < N; i++) {
        const j = i + d; if (q[i].ice || q[j].ice || q[i].col === q[j].col) continue; const L = [...q]; [L[i], L[j]] = [L[j], L[i]];
        for (const a of [i - 2, i - 1, i, j - 2, j - 1, j]) { const t = tri(L, a); if (!t) continue; const w = this.anBurn(t) * N + N - Math.abs(a + 1 - (N - 1) / 2); if (w > v) { v = w; best = [i, j]; } }
      }
      if (best) return best;
    }
    return null;
  },
  /** антинить после своего хода: сдвиг по кругу и обмен, если готовой тройки нет @param {any[]} q */
  anNext(q) {
    const L = q.length > 1 && !q.some(o => o.ice) ? [q[q.length - 1], ...q.slice(0, -1)] : [...q], s = this.anPlan(L); if (s) [L[s[0]], L[s[1]]] = [L[s[1]], L[s[0]]]; return L;
  },
  /** антинить меняет местами антикварки i и j: hop — перелёт, его ведёт tick @param {number} i @param {number} j */
  anSwap(i, j) {
    const k = this.antiRow(), r = this.bd.rows[k], a = r.q[i], b = r.q[j]; [r.q[i], r.q[j]] = [b, a]; this.st.anSw = (this.st.anSw || 0) + 1;
    for (const [q, n, s] of /** @type {[any, number, number][]} */ ([[a, i, 1], [b, j, -1]])) { const [x, y] = this.at(k, r.off + n); q.hop = { t: -TH_ASD, x, y, s }; }
  },
  /** на антинити кончился один из цветов: тройке не выйти. Это приём игрока, поэтому подпись —
   * первые три раза @param {{ q: any[] }} r */
  anDry(r) {
    const c = [0, 1, 2].find(c => !r.q.some(q => q.col === c)) ?? -1; if (c === this.anNo) return; this.anNo = c; if (c < 0) return;
    this.st.anDry = (this.st.anDry || 0) + 1; if (this.st.anDry > 3) return; const [x, y] = this.at(this.antiRow(), r.off + (r.q.length - 1) / 2);
    this.float(x, y - this.u * .9, ['красных антикварков нет: антинити нечего сложить', 'зелёных антикварков нет: антинити нечего сложить', 'синих антикварков нет: антинити нечего сложить'][c], [170, 240, 200], 15);
  },
  /** самый тяжёлый антикварк тройки: b, c, s или '' @param {any[]} t */
  anTop(t) { return ['b', 'c', 's'].find(k => t.some(q => q.fl === k)) || ''; },
  /** сколько нуклонов сожжёт тройка антикварков @param {any[]} t */
  anBurn(t) { const k = this.anTop(t); return TH_ANB + (k ? TH_AH[k].n : 0); },
  /** большой антикварк в сложенной тройке задевает твою нить: ▲ s̄ сдвигает её на шаг, ■ c̄ и ⬢ b̄ выжигают кварки у места, где тройка
   * сложилась. Чужое действие, поэтому видно: вспышка, луч и надпись @param {any[]} t @param {number} x @param {number} y */
  anHit(t, x, y) {
    const near = this.bd.rows.map((r, k) => ({ r, k })).filter(o => !o.r.anti && o.r.q.length).sort((a, b) => b.k - a.k); if (!near.length) return;
    const pull = t.some(q => q.fl === 's') && near.find(o => !o.r.q.some(q => q.ice)), n = t.reduce((s, q) => Math.max(s, TH_AH[q.fl] ? TH_AH[q.fl].sp : 0), 0);
    if (pull) {
      const d = Math.random() < .5 ? -1 : 1, r = pull.r; r.off += d; r.sh += d; this.feed(pull.k); this.st.pull = (this.st.pull || 0) + 1; Sfx.play('grab');
      for (const q of r.q) q.fl0 = Math.max(q.fl0 || 0, .35); this.float(x, y - this.u * 1.9, 'большой ▲ сдвинул твою нить', [255, 160, 220], 15);
    }
    if (!n) return;
    const { r, k } = near[0], L = r.q.map((q, i) => ({ k, i, x: r.off + i, q })).sort((a, b) => Math.hypot(a.q.x - x, a.q.y - y) - Math.hypot(b.q.x - x, b.q.y - y)).slice(0, n);
    for (const { q } of L) { const a = Math.atan2(q.y - y, q.x - x) + rnd(-.5, .5), v = rnd(5, 9); this.away.push({ ...q, run: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0 }); fxFlash(q.x, q.y, this.u * .6, [255, 150, 215], .5); this.arcs.push({ x, y, x2: q.x, y2: q.y, t: 0 }); }
    this.bd.rows = this.without(this.bd.rows, L); this.feed(k); this.st.lost += L.length; this.st.scorch = (this.st.scorch || 0) + 1; fxRing(x, y, .2, [255, 140, 210], this.u * (2 + n * .6), .7); Sfx.play('snap');
    this.float(x, y - this.u * 1.3, `${this.anTop(t) === 'b' ? 'большой ⬢ выжег' : 'большой ■ выжег'} кварки твоей нити`, [255, 160, 220], 15);
  },
  antiRow() { return this.bd ? this.bd.rows.findIndex(r => r.anti) : -1; },
  /** тройки антинити, что начнут складываться: три соседа трёх цветов, не застывшие, мимо занятых busy; вместе с ними не больше TH_ANM
   * @param {{ q: any[], n: number }[]} [busy] */
  anFind(busy = []) {
    const k = this.antiRow(), out = []; if (k < 0) return out; const q = this.bd.rows[k].q;
    for (let i = 0; i + 2 < q.length && out.length + busy.length < TH_ANM; i++) { const t = q.slice(i, i + 3); if (!t.some(o => o.ice || busy.some(b => b.q.includes(o))) && this.kind(t) === 'anti') { out.push(t); i += 2; } }
    return out;
  },
  /** тройка ещё цела: те же три подряд на антинити, три цвета @param {any[]} t */
  anOk(t) { const k = this.antiRow(), r = k >= 0 ? this.bd.rows[k] : null, i = r ? r.q.indexOf(t[0]) : -1; return !!r && i >= 0 && r.q[i + 1] === t[1] && r.q[i + 2] === t[2] && !t.some(q => q.ice) && this.kind(t) === 'anti'; },
  /** складываются сейчас: q — три антикварка, n — сколько ходов осталось @returns {{ q: any[], n: number }[]} */
  anLive() { return this.bd ? (this.anRdy || []).filter(t => this.anOk(t.q)) : []; },
  /** ход гасит антикварк тройки, что сложится @param {any[]} m */
  anBreak(m) { const L = this.anLive(); return L.length > 0 && m.some(c => c.q.anti && L.some(t => t.q.includes(c.q))); },
  /** новая антинить без готовых троек: первую даст сдвиг, и её видно за ход @param {{ q: any[] }} r */
  anCalm(r) { for (let n = 0; n < 200 && r.q.some((_, i) => i + 2 < r.q.length && this.kind(r.q.slice(i, i + 3)) === 'anti'); n++) r.q = this.shuf(r.q); },
  // ход антинити: тройки, что дрожат TH_ANW хода, складываются в антинуклоны; потом нить сдвигается на шаг по кругу
  // (крайний антикварк уходит на другой конец) — у неё новые соседи, а против твоих нитей новые антикварки. Готовой тройки всё нет —
  // меняет местами два антикварка (anPlan)
  anTurn() {
    let k = this.antiRow(); if (k < 0) return;
    const L = this.anLive(); for (const o of L) o.n--; // погасил пионом или обменом — тройка рассыпалась, её здесь уже нет
    for (const { q: t, n } of L) {
      if (n > 0 || !this.anOk(t)) continue;
      const r = this.bd.rows[k], i = r.q.indexOf(t[0]), m = t.map((q, d) => ({ k, i: i + d, x: r.off + i + d, q }));
      fxRing(t[1].x, t[1].y, .2, [255, 140, 210], this.u * 1.6, .6); Sfx.play('annih');
      if (!this.anTop(t)) this.float(t[1].x, t[1].y - this.u * .8, 'антинить сложила антинуклон', [255, 160, 220], 14); this.take(m, 'anti'); // у большого своя надпись — что он сделал с нитью
      if (this.anTop(t)) this.anHit(t, t[1].x, t[1].y);
    }
    k = this.antiRow(); const r = this.bd.rows[k];
    if (r.q.length > 1 && !r.q.some(q => q.ice)) { const q = r.q[r.q.length - 1]; r.q = [q, ...r.q.slice(0, -1)]; [q.x, q.y] = this.at(k, r.off - 1); q.t = 0; this.st.anSh = (this.st.anSh || 0) + 1; }
    if (r.q.length > 2) { const s = this.anPlan(r.q); if (s) this.anSwap(s[0], s[1]); else this.anDry(r); }
    const old = L.filter(o => o.n > 0 && this.anOk(o.q)); this.anRdy = [...old, ...this.anFind(old).map(q => ({ q, n: TH_ANW }))];
    this.anGrow(); const t0 = this.anRdy[0], q0 = t0 && t0.q[1];
    if (q0) Note.how(q0, 'Антинить складывает', 'Эти антикварки дрожат: через два хода они сложатся в антинуклон. Погаси любой из них своим кварком того же цвета.', 1.2, () => this.anLive().some(t => t.q.includes(q0)));
  },
  goLine() { // не `act`: так зовётся подпись сенсорной кнопки уровня (touchBar)
    const J = this.judge(), m = this.path; this.path = [];
    if (!J) return; // одно нажатие
    if (!J.ok) { if (J.nogl) this.noGlu(); if (J.k !== 'go') this.st.bad++; const [x, y] = [m[m.length - 1].q.x, m[m.length - 1].q.y]; this.float(x, y - this.u * .8, J.txt, [255, 150, 130], 14); Sfx.play('fizzle'); return; }
    if (J.k === 'swap') {
      const a = m[0].q, b = m[m.length - 1].q, lost = this.stuck(); a.was = a.was || { col: a.col }; b.was = b.was || { col: b.col }; [a.col, b.col] = [b.col, a.col]; a.sw = b.sw = true;
      this.glUse([a, b]); this.st.swaps++; this.finTurn('swap', false); // цвета на экране сменятся, когда глюон долетит
      this.turn(); if (J.g && this.look().mv.some(o => J.g.m.every(c => o.some(e => e.q === c.q)))) { this.tip = J.g.m.map(c => c.q); this.tipS = lost; } return; // обмен дал ход — он сразу светится, а нить без ходов ведёт к нему и курсором
    }
    const cross = new Set(m.map(c => c.k)).size > 1; if (cross) this.st.cross++;
    if (J.k === 'meson' && this.bd.rows[m[0].k].anti !== this.bd.rows[m[1].k].anti) this.st.am++; // с антинити
    if (m.length === 3 && !m[0].q.anti && m.some(c => c.q.fl === 'b')) this.st.hb++;
    const hv = m.filter(c => TH_HV[c.q.fl] && !c.q.anti), qs = m.map(c => c.q); // ▲ s тянет нить: сдвиг; ■ c и ⬢ b — искра (автор 07.12)
    if (m.length === 3 && m.some(c => c.q.sw)) this.st.sw3++;
    this.hvGive(hv);
    this.finTurn(J.k, cross, qs); this.take(m, J.k); if (this.oa && this.oa.t === 0) this.mrg[this.mrg.length - 1].ord = true; Sfx.chord(this.chordOf(J.k, m), TH_ROOT);
    if (J.k === 'hyp') { this.spark(qs); this.powQ(qs, 0); }
    this.turn(); this.lay(0);
  },
  // снять с нитей и слить @param {any[]} m @param {string} k
  take(m, k) {
    const qs = m.map(c => c.q), N = qs.length; this.bd.rows = this.without(this.bd.rows, m);
    const own = qs.filter(q => q.own).length; if (own) { this.kn += own * TH_OWNK; this.st.own = (this.st.own || 0) + own; }
    for (const j of new Set(m.map(c => c.k))) this.feed(j);
    this.mrg.push({ q: qs, k, t: 0, x: qs.reduce((s, q) => s + q.x, 0) / N, y: qs.reduce((s, q) => s + q.y, 0) / N });
  },
  /** сдвинуть нить k на шаг @param {number} k @param {number} d */
  shift(k, d) {
    const r = this.bd && this.bd.rows[k]; if (!r || this.sh < 1 || r.q.some(q => q.ice)) return false;
    r.off += d; r.sh += d; this.feed(k); this.sh--; this.tipK = null; this.st.shifts++; this.tip = null; this.idle = 0; Sfx.play('grab'); this.lay(0); return true;
  },
  /** ручки сдвига на концах нитей: [нить, направление, x, y] */
  knobs() {
    if (!this.bd || this.sh < 1 || this.doneAt !== null) return [];
    return this.bd.rows.flatMap((r, k) => r.q.length && !r.anti && !r.q.some(q => q.ice) ? [-1, 1].map(d => [k, d, ...this.at(k, d < 0 ? r.off - 1 : r.off + r.q.length)]) : []);
  },
  // ---------- сила тяжёлого (автор 07.12): тяжёлый в белом сам собирает ещё одну тройку, цепочкой b → c → s → нуклон ----------
  /** в очередь силу каждого тяжёлого из собранной тройки, тяжелейший первым @param {any[]} qs кварки тройки @param {number} d0 задержка сверх TH_PW */
  powQ(qs, d0) {
    const x = qs.reduce((s, q) => s + q.x, 0) / qs.length, y = qs.reduce((s, q) => s + q.y, 0) / qs.length;
    qs.filter(q => TH_HV[q.fl] && !q.anti).sort((a, b) => QORD.indexOf(b.fl) - QORD.indexOf(a.fl)).forEach((q, i) => this.pw.push({ fl: q.fl, x, y, t: -(d0 + (i + 1) * TH_PW) }));
  },
  /** тройка, которую соберёт сила кварка fl от места x, y, или null: допустимая по обычным правилам, без антикварков; сперва с тяжёлым
   * на ступень легче (цепочка идёт), иначе протон или нейтрон; из равных — ближайшая @param {string} fl @param {number} x @param {number} y */
  powPick(fl, x, y) {
    const lv = QORD.indexOf(fl) - 2, top = m => Math.max(-1, ...m.map(c => TH_HV[c.q.fl] ? QORD.indexOf(c.q.fl) - 2 : -1)), d = m => Math.hypot(m.reduce((s, c) => s + c.q.gx, 0) / 3 - x, m.reduce((s, c) => s + c.q.gy, 0) / 3 - y);
    const T = this.moves(this.bd.rows).filter(m => m.length === 3 && !m.some(c => c.q.anti)).map(m => ({ m, k: this.kind(m.map(c => c.q)), t: top(m) }))
      .filter(o => o.t < 0 ? o.k === 'p' || o.k === 'n' : o.k === 'hyp' && o.t === lv - 1 && !(this.fin && this.fin.k === 'rare')) // на «Редких» тяжёлые бережёт: очки дают только взятые ходом
     .sort((a, b) => (b.t >= 0 ? 1 : 0) - (a.t >= 0 ? 1 : 0) || d(a.m) - d(b.m));
    return T.length ? T[0].m : null;
  },
  /** сила срабатывает: ждёт, пока игрок не ведёт линию; тройка берётся как обычная белая, но хода не тратит */
  tickPow(dt) {
    for (const p of this.pw) p.t += dt;
    for (const f of this.pwFx) f.t += dt; this.pwFx = this.pwFx.filter(f => f.t < .8);
    if (this.path.length || !this.bd || this.lock > 0) return;
    const p = this.pw.find(p => p.t >= 0); if (!p) return; this.pw.splice(this.pw.indexOf(p), 1);
    const m = this.powPick(p.fl, p.x, p.y), sym = { s: '▲ s', c: '■ c', b: '⬢ b' }[p.fl] || p.fl;
    if (!m) { if (!this.fin) this.float(p.x, p.y - this.u * 1.2, `кварку ${sym} нечего собрать`, HYP_C[p.fl] || GOLD, 13); return; }
    const qs = m.map(c => c.q), k = this.kind(qs), hv = m.filter(c => TH_HV[c.q.fl]);
    this.pwFx.push({ P: [[p.x, p.y], ...qs.map(q => [q.x, q.y])], t: 0 }); this.st.pow = (this.st.pow || 0) + 1;
    this.hvGive(hv);
    this.finTurn(k, false, qs, false); this.take(m, k); if (this.oa && this.oa.t === 0) this.mrg[this.mrg.length - 1].ord = true;
    Sfx.chord(this.chordOf(k, m), TH_ROOT); this.tip = null; this.tipK = null;
    if (k === 'hyp') { this.spark(qs); this.powQ(qs, 0); }
    const o = { x: qs[1].x, y: qs[1].y };
    Note.how(o, 'Сила тяжёлого кварка', `Тяжёлый кварк в белой тройке сам собирает на нити ещё одну. Она не тратит ход и тоже приносит ✦.`, 1.2);
    this.lay(0);
  },
  /** ▲ s в белом — сдвиг, не больше потолка запаса (автор 07.12) @param {any[]} hv */
  hvGive(hv) {
    const S = hv.filter(c => c.q.fl === 's'), ns = Math.max(0, Math.min(this.cap.s, this.sh + S.length) - this.sh); this.sh += ns;
    if (ns > 0) this.float(S[0].q.x, S[0].q.y - this.u * 1.3, ns < 2 ? '+1 сдвиг' : `+${ns} сдвига`, [190, 220, 255], 15);
  },
  /** пары искры на нити k: каждый незастывший антикварк — с лёгким кварком своего цвета с той же нити, сперва не твоим, потом ближним;
   * антикварк без пары остаётся @param {number} k @returns {any[][]} [[кварк, антикварк], …] клетками { k, i, x, q } */
  burnPairs(k) {
    const r = this.bd && this.bd.rows[k]; if (!r || r.anti) return [];
    const used = new Set(), out = [], C = r.q.map((q, i) => ({ k, i, x: r.off + i, q })).filter(c => !c.q.ice);
    for (const a of C.filter(c => c.q.anti)) {
      const b = C.filter(c => !c.q.anti && !TH_HV[c.q.fl] && c.q.col === a.q.col && !used.has(c)).sort((p, o) => (p.q.own ? 1 : 0) - (o.q.own ? 1 : 0) || Math.abs(p.i - a.i) - Math.abs(o.i - a.i))[0];
      if (b) { used.add(b); out.push([b, a]); }
    }
    return out;
  },
  /** искра (сжигание автора 07.12; сама, без запаса, значка и клика — урок 336): каждый ■ c и ⬢ b белой тройки гасит антикварки той своей
   * нити, где пар больше всего. Пары гаснут пионами, как от руки, и пионы оставляют глюоны; хода не тратит; пар нет — ничего
   * @param {any[]} qs кварки тройки */
  spark(qs) {
    for (const h of qs.filter(q => !q.anti && (q.fl === 'c' || q.fl === 'b'))) {
      const L = this.bd.rows.map((_, k) => this.burnPairs(k)), P = L.reduce((a, b) => b.length > a.length ? b : a, []); if (!P.length) return;
      const k = L.indexOf(P); this.st.brn++; this.bd.rows = this.without(this.bd.rows, P.flat()); this.feed(k);
      for (const [b, a] of P) {
        this.mrg.push({ q: [b.q, a.q], k: 'meson', t: 0, x: (b.q.x + a.q.x) / 2, y: (b.q.y + a.q.y) / 2 }); this.arcs.push({ x: h.x, y: h.y, x2: a.q.x, y2: a.q.y, t: 0, c: TH_FIRE }); fxRing(a.q.x, a.q.y, .1, TH_FIRE, this.u * .9, .5);
      }
      fxFlash(h.x, h.y, this.u * .6, TH_FIRE, .4); Sfx.play('annih');
      this.float(h.x, h.y - this.u * 1.3, P.length < 2 ? 'искра погасила антикварк' : `искра погасила антикварков: ${P.length}`, TH_FIRE, 15);
      Note.show({ x: h.x, y: h.y }, 'Искра', 'Кварки ■ [c] и ⬢ [b] в белой тройке дают искру. Она сама гасит антикварки на одной из нитей, и от них остаются глюоны.', .9);
    }
  },
  // новое в «адронном зоопарке»: в кодекс; гипероны — ещё и ✦ (HYP_ZOO)
  zoo(k, x, y) {
    const key = 'h:' + k; if (Codex.has(key)) return false;
    Codex.note(key);
    const [sym, name] = HADRON[k], pts = HYP_ZOO[k] || 0;
    this.kn += pts;
    this.float(x, y - .6, `${sym} ${name}: в кодексе${pts ? ` +${pts} ✦` : ''}`, pts ? GOLD : [200, 230, 255], pts ? 16 : 13);
    Sfx.play('fresh');
    return true;
  },
  // белое родилось: тело в поле
  born(m) {
    const own2 = m.k !== 'anti' && m.q.some(q => q.own), n0 = this.white.length;
    if (m.ord && this.oPos) [m.x, m.y] = S2W(this.oPos[0], this.oPos[1]); // заказанный нуклон выходит из плашки и плывёт к своей кучке
    const at = { x: m.x, y: m.y }, pion = n => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU; this.pi.push({ x: m.x, y: m.y, vx: Math.cos(a) * 5, vy: Math.sin(a) * 5, t: 0, pk: pick(['pi+', 'pi-', 'pi0']), g: this.chap >= 2 }); } }; // g — распадётся и оставит глюон
    fxFlash(m.x, m.y, this.u * .7, [255, 255, 255], .5); Sfx.play('catch', 2);
    if (m.k === 'anti') { this.an.push({ x: m.x, y: m.y, k: m.q.filter(q => q.fl === 'u').length >= 2 ? 'p' : 'n', t: 0, vx: 0, vy: 0, b: this.anBurn(m.q), hv: this.anTop(m.q), col: (m.q.find(q => q.fl === this.anTop(m.q)) || m.q[0]).col }); Note.show(at, 'Антинуклон', 'Три антикварка разных цветов сложились в антинуклон. Он сжигает сразу несколько твоих протонов и нейтронов. Гаси антикварки, пока они дрожат.', .9); return; }
    if (TH_EX[m.k]) {
      const big = m.q.reduce((s, q) => s + (q.anti && TH_HV[q.fl] ? TH_HV[q.fl].kn : 0), 0), nm = TH_EX[m.k][0], v = TH_EX[m.k][1] + big; this.kn += v; this.st[m.k] = (this.st[m.k] || 0) + 1; if (big) this.st.bigA = (this.st.bigA || 0) + 1; this.float(m.x, m.y - this.u * .8, `${big && m.k === 'meson' ? 'мезон' : nm} +${v} ✦`, big ? GOLD : [255, 225, 160], big ? 19 : 16);
      pion(m.k === 'tetra' ? 2 : m.k === 'hexa' ? 0 : 1);
      if (m.k === 'penta') this.body('', m, m.q.filter(q => !q.anti).slice(0, 3).map(q => q.fl));
      if (m.k === 'hexa') { const u = m.q.filter(q => q.fl === 'u').length; this.body('', m, ['u', u >= 3 ? 'u' : 'd', 'd']); this.body('', m, ['u', u >= 4 ? 'u' : 'd', 'd']); }
      if (own2) this.twin(m, n0);
      if (G.stage === this) this.zoo(m.k, m.x, m.y + 1.6);
      if (m.k === 'meson') Note.show(at, 'Пион', 'Кварк и антикварк одного цвета вместе дают белое. Это пион: он сразу распадается, а его соседи сходятся.', .9);
      if (m.k === 'tetra') Note.show(at, 'Тетракварк', 'Тетракварк: два кварка и два антикварка. Сразу распадается на два пиона.', .9);
      if (m.k === 'penta') Note.show(at, 'Пентакварк', 'Пентакварк: четыре кварка и антикварк. Сразу распадается на нуклон и пион.', .9);
      if (m.k === 'hexa') Note.show(at, 'Гексакварк', 'Гексакварк состоит из шести кварков, по два каждого цвета. Он распадается сразу на два нуклона.', .9);
      return;
    }
    const own = this.body(m.k, m, m.q.map(q => q.fl)); if (own2) this.twin(m, n0);
    const hv = m.q.reduce((s, q) => s + (TH_HV[q.fl] ? TH_HV[q.fl].kn : 0), 0);
    this.made[m.k] = (this.made[m.k] || 0) + 1;
    const v = m.k === 'delta' ? TH_PAYD : TH_PAY + hv; this.kn += v;
    this.float(m.x, m.y - this.u * .8, `${m.k === 'hyp' ? this.hypSym(m.q) : HSYM[m.k] || 'Δ'} +${v} ✦`, own.c || (m.k === 'delta' ? [255, 200, 130] : NP_C[m.k]), 16);
    const hs = m.k === 'hyp' ? HYP_SYM[m.q.map(q => q.fl).sort((a, b) => QORD.indexOf(a) - QORD.indexOf(b)).join('')] : null;
    if (G.stage === this && (m.k !== 'hyp' || hs)) this.zoo(hs ? hs[1] : m.k, m.x, m.y + 1.6);
    if (m.k === 'p') Note.show(own, 'Протон', 'Протон: два кварка ● и один ◆. Белой частице струна не нужна, и она слетает с нити.', .9);
    if (m.k === 'n') Note.show(own, 'Нейтрон', 'Нейтрон: один кварк ● и два ◆. Электрического заряда у него нет.', .9);
    if (m.k === 'delta') Note.show(own, 'Частица Δ', 'Частица Δ: три кварка одной формы. Она тяжелее протона, и ✦ за неё меньше.', .9);
    if (m.k === 'hyp') Note.show(own, 'Гиперон', 'Гиперон: белая тройка с тяжёлым кварком. За него больше ✦. Тройка с ▲ [s] даёт ещё и сдвиг нити, а тройка с ■ [c] сама гасит антикварки.', .9);
  },
  /** белое со своим кварком: каждый его нуклон — TH_OWNX в запас @param {any} m @param {number} n0 сколько белых было до него */
  twin(m, n0) {
    const L = this.white.slice(n0); if (!L.length) return;
    for (const w of L) for (let i = 1; i < TH_OWNX; i++) this.body('', m, w.fl);
    this.float(m.x, m.y + this.u * .9, `твой кварк: ×${TH_OWNX}`, GOLD, 16);
  },
  // ---------- глюоны (автор 04.12): пион распался — глюон летит в запас у нити; обмен берёт глюон оттуда, и тот летит к кваркам ----------
  /** глюонов на пути в запас: в живых пионах и в полёте */
  glIn() { return this.pi.filter(o => o.g).length + this.gf.filter(g => !g.qs && !g.w).length; },
  /** глюонов для обмена: в запасе, а запас пуст — и те, что в пути (автор 26.12: «даём возможность им воспользоваться сразу,
   * траектория пусть меняется в этом случае») */
  glAv() { return this.gl + (this.swapOn ? this.glIn() : 0); },
  poolOn() { return this.swapOn || this.gf.length > 0; },
  // запасы у нити, которые уже в игре: глюоны (с первого обмена), сдвиги и перемотки (с первого случая; урок 289), тепло (в «Холоде»)
  /** @returns {{ k: string, n: number, N: number, sym: string, name: string, c: RGB }[]} */
  pools() {
    const L = /** @type {{ k: string, n: number, N: number, sym: string, name: string, c: RGB }[]} */ ([]);
    if (this.poolOn()) L.push({ k: 'g', n: this.gl, N: this.cap.g, sym: 'g', name: 'глюоны', c: [255, 222, 120] });
    if (this.st.shifts || this.sh) L.push({ k: 's', n: this.sh, N: this.cap.s, sym: '↔', name: 'сдвиги', c: [150, 215, 255] });
    if (this.rp > 0) L.push({ k: 'r', n: this.rp, N: this.cap.r, sym: '↻', name: 'перемотки', c: [215, 195, 255] });
    if (this.warmOn()) L.push({ k: 'w', n: this.ht, N: TH_HTN, sym: '♨', name: 'тепло', c: TH_WARMC });
    return L;
  },
  /** пион распался: его глюон летит в запас, а в «Холоде» следом и тепло (w) @param {any} o */
  gluFrom(o) { this.gf.push({ x0: o.x, y0: o.y, t: 0, qs: null }); if (this.warmOn()) this.gf.push({ x0: o.x, y0: o.y, t: -.15, qs: null, w: true }); fxFlash(o.x, o.y, this.u * .35, [255, 222, 120], .35); Sfx.play('decay'); },
  /** глюон летит к перекрашиваемым кваркам: из запаса, а запас пуст — тот, что в пути, сворачивает к ним (в полёте — раньше, чем в пионе:
   * пион распадается сразу) @param {any[]} qs */
  glUse(qs) {
    Sfx.play('pop');
    if (this.gl > 0) { this.gl--; this.gf.push({ x0: this.gp.x, y0: this.gp.y, t: 0, qs }); return; }
    const g = this.gf.find(g => !g.qs && !g.done && !g.w), o = g ? null : this.pi.find(o => o.g);
    if (g) { const [x, y] = this.gluAt(g); Object.assign(g, { x0: x, y0: y, t: 0, qs }); }
    if (o) { o.g = false; o.t = TH_PIL; const n = this.gf.length; this.gluFrom(o); this.gf[n].qs = qs; }
    if (g || o) this.st.glu++;
  },
  /** обмен без глюона: запас мигает, совет по одной теме */
  noGlu() { this.glNo = 1; tipMsg('th:nogl', 'Для обмена нужен глюон, а запас пуст. Погаси антикварк, и пион оставит глюон.'); },
  /** где летящий глюон: дугой от начала к запасу или к кваркам @param {any} g @returns {[number, number]} */
  gluAt(g) {
    const s = smooth(0, 1, g.t / TH_GLF), N = g.qs ? g.qs.length : 0, p = g.w && this.hp || this.gp, tx = N ? g.qs.reduce((a, q) => a + q.x, 0) / N : p.x, ty = N ? g.qs.reduce((a, q) => a + q.y, 0) / N : p.y, b = Math.sin(Math.PI * s) * .25;
    return [lerp(g.x0, tx, s) - (ty - g.y0) * b, lerp(g.y0, ty, s) + (tx - g.x0) * b];
  },
  tickGlu(dt) {
    const [px, py] = this.poolXY(), k = 1 - Math.exp(-dt * 6); this.gp.x += (px - this.gp.x) * k; this.gp.y += (py - this.gp.y) * k;
    this.glNo -= dt; this.glPop -= dt; this.htNo -= dt;
    for (const [k, v] of /** @type {[string, number][]} */ ([['s', this.sh], ['r', this.rp], ['w', this.ht]])) { if (v > (this.pLast[k] ?? v)) this.pPop[k] = .6; else this.pPop[k] = (this.pPop[k] || 0) - dt; this.pLast[k] = v; } // прибавилось — плашка вспыхивает
    for (const g of this.gf) {
      if ((g.t += dt) < TH_GLF) continue;
      g.done = true; const [x, y] = this.gluAt(g);
      if (g.qs) { for (const q of g.qs) { delete q.was; q.fl0 = .6; } Sfx.play('recolor'); fxRing(x, y, .1, [255, 240, 200], this.u, .5); continue; } // долетел до кварков: цвета на экране сменились
      if (g.w) { if (this.ht < TH_HTN) { this.ht++; fxRing(x, y, .1, TH_WARMC, this.u * .8, .5); } else this.float(x, y - this.u * .7, 'запас тепла полон', TH_WARMC, 13); continue; }
      this.st.glu++; this.swapOn = true; this.glPop = .6;
      if (this.gl < this.cap.g) { this.gl++; Sfx.play('pop'); fxRing(x, y, .1, [255, 222, 120], this.u * .8, .5); }
      else this.float(x, y - this.u * .7, 'запас глюонов полон', [255, 222, 120], 13);
    }
    this.gf = this.gf.filter(g => !g.done);
  },
  // ---------- белое ----------
  /** тело в поле: kind '' — нуклон по формам @param {string} kind @param {any} m @param {string[]} fl */
  body(kind, m, fl) {
    const k0 = kind || (fl.filter(f => f === 'u').length >= 2 ? 'p' : 'n'), h = this.bd ? this.home({ kind: k0 }) : { x: m.x * 2 - this.C.x, y: m.y * 2 - this.C.y }, a = Math.atan2(h.y - m.y, h.x - m.x) + rnd(-.5, .5), w = { kind: k0, x: m.x, y: m.y, vx: Math.cos(a) * 2.5, vy: Math.sin(a) * 2.5, t: 0, dl: kind === 'delta' ? TH_DT : 0, fl, id: this.id++, dead: false, c: null };
    if (!kind) w.fl = w.kind === 'p' ? ['u', 'u', 'd'] : ['u', 'd', 'd'];
    if (kind === 'hyp') w.c = HYP_C[fl.includes('b') ? 'b' : fl.includes('c') ? 'c' : 's'];
    this.white.push(w); return w;
  },
  // Δ считает ходы: uuu → p + π⁺, ddd → n + π⁻; гиперон — шаг каскада за ход
  decay() {
    for (const w of this.white) {
      if (w.kind === 'hyp') {
        if (w.t < .5) continue; // родился этим ходом
        const i = ['b', 'c', 's'].map(k => w.fl.indexOf(k)).find(j => j >= 0), f = w.fl[i], was = this.hypSym([...w.fl]);
        w.fl[i] = TH_HV[f].to; this.pi.push({ x: w.x, y: w.y, vx: randn() * 4, vy: randn() * 4, t: 0, pk: f === 'c' ? 'pi+' : 'pi-' }); Sfx.play('decay'); this.kn += 1; this.st.casc = (this.st.casc || 0) + 1;
        if (w.fl.some(x => TH_HV[x])) { w.c = HYP_C[w.fl.includes('c') ? 'c' : 's']; this.float(w.x, w.y - .6, `${was} → ${this.hypSym([...w.fl])} + π`, w.c, 13); }
        else { w.kind = w.fl.filter(x => x === 'u').length >= 2 ? 'p' : 'n'; w.fl = w.kind === 'p' ? ['u', 'u', 'd'] : ['u', 'd', 'd']; w.c = null; this.float(w.x, w.y - .6, `${was} → ${HSYM[w.kind]} + π`, NP_C[w.kind], 13); }
        continue;
      }
      if (w.kind !== 'delta' || --w.dl > 0) continue;
      const up = w.fl[0] === 'u'; w.kind = up ? 'p' : 'n'; w.fl = up ? ['u', 'u', 'd'] : ['u', 'd', 'd']; const a = Math.random() * TAU;
      this.pi.push({ x: w.x, y: w.y, vx: Math.cos(a) * 5, vy: Math.sin(a) * 5, t: 0, pk: up ? 'pi+' : 'pi-' }); Sfx.play('decay');
      this.float(w.x, w.y - .6, up ? 'Δ → p + π⁺' : 'Δ → n + π⁻', [255, 200, 130], 14);
    }
  },
  /** нуклон сгорел @param {any} w */
  burnW(w) { w.dead = true; this.st.burn = (this.st.burn || 0) + 1; fxFlash(w.x, w.y, 1.2, [255, 255, 255], .6); fxRing(w.x, w.y, .3, [255, 160, 220], 2.4, .7); Sfx.play('annih'); },
  // антинуклоны летят к ближайшему своему нуклону (сперва того же вида) и сгорают вместе с ним; вспышка перекидывается на соседей (anBurn)
  tickAnti(dt) {
    if (this.doneAt !== null) { for (const o of this.an) fxRing(o.x, o.y, .3, [255, 160, 220], 1.6, .6); this.an = []; } // уровень решён: пока ждём перехода, собранное не горит (урок 336)
    for (const o of this.an) {
      o.t += dt; if (o.t < .6) continue;
      if (o.ch) { // цепочка: от сгоревшего к следующему
        if ((o.cd -= dt) > 0) continue;
        const w = o.ch.shift(); if (w && !w.dead) { this.arcs.push({ x: o.x, y: o.y, x2: w.x, y2: w.y, t: 0 }); o.x = w.x; o.y = w.y; o.n++; this.burnW(w); }
        o.cd = TH_ANBT; if (!o.ch.length) { o.dead = true; this.float(o.x, o.y - .7, `${o.hv ? 'большой антинуклон' : o.k === 'p' ? 'антипротон' : 'антинейтрон'}: −${o.n}`, [255, 160, 220], o.hv ? 22 : 18); }
        continue;
      }
      const L = this.white.filter(w => !w.dead && (w.kind === 'p' || w.kind === 'n')), S = L.filter(w => w.kind === o.k), w = (S.length ? S : L).sort((a, b) => Math.hypot(a.x - o.x, a.y - o.y) - Math.hypot(b.x - o.x, b.y - o.y))[0];
      o.w = w; if (!w) { if (o.t > 3) { o.dead = true; fxRing(o.x, o.y, .3, [255, 160, 220], 1.6, .6); } o.ws = []; continue; } // o.w — цель: к ней тянется нить на рисунке, от неё — к соседям (ws), что сгорят следом
      o.ws = L.filter(v => v !== w).sort((a, b) => Math.hypot(a.x - w.x, a.y - w.y) - Math.hypot(b.x - w.x, b.y - w.y)).slice(0, (o.b || TH_ANB) - 1);
      const d = Math.hypot(w.x - o.x, w.y - o.y); o.x += (w.x - o.x) / (d || 1) * 4 * dt; o.y += (w.y - o.y) / (d || 1) * 4 * dt;
      if (d < .5) {
        o.x = w.x; o.y = w.y; o.n = 1; o.ch = o.ws; o.cd = TH_ANBT; o.w = null; this.burnW(w);
        if (o.hv) { // большой: ударная волна раскидывает соседей с мест, и они возвращаются сами
          const R = .9 + .35 * o.b; fxFlash(o.x, o.y, R * 1.3, [255, 170, 225], .8); fxRing(o.x, o.y, .3, [255, 140, 210], R * 1.6, .8); Sfx.play('snap');
          for (const v of L) { const dx = v.x - o.x, dy = v.y - o.y, D = Math.hypot(dx, dy); if (D > .05 && D < R) { const f = (1 - D / R) * (5 + 2 * o.b); v.vx += dx / D * f; v.vy += dy / D * f; v.kick = .5; } }
        }
      }
    }
    for (const a of this.arcs) a.t += dt; this.arcs = this.arcs.filter(a => a.t < .45);
    this.an = this.an.filter(o => !o.dead); this.white = this.white.filter(w => !w.dead);
  },

  // ---------- главы ----------
  chapOf() { const c = this.steps().find(s => !s.d); return c ? c.ch : 6; },
  examCh(ch) { return !!TG_CH[ch] && !!TG_CH[ch].fin; },
  np() { let p = 0, n = 0; for (const w of this.white) if (w.dead) continue; else if (w.kind === 'p') p++; else if (w.kind === 'n') n++; return { p, n }; },
  // какой ход нужен шагу: '' — любой
  wantK() { if (this.fin) return ''; const s = this.steps().find(s => !s.d); return s && s.want && this.chap >= s.ch ? s.want : ''; },
  /** ход под нужду шага или null @param {any[][]} mv */
  wantMove(mv) {
    const w = this.wantK(), T = mv.filter(m => m.length === 3 && !m[0].q.anti);
    if (!this.fin && !w) { // тройка антинити вот-вот сложится: сперва погасить её, самую тяжёлую
      for (const t of this.anLive().filter(t => t.n <= 1).sort((a, b) => this.anBurn(b.q) - this.anBurn(a.q))) { const m = mv.find(m => m.length === 2 && m.some(c => t.q.includes(c.q))); if (m) return m; }
    }
    if (w === 'pi') return mv.find(m => m.length === 2);
    if (w === 'am') return mv.find(m => m.length === 2 && this.bd.rows[m[0].k].anti !== this.bd.rows[m[1].k].anti);
    if (w === 'x') return T.find(m => new Set(m.map(c => c.k)).size > 1);
    if (w === 'hv') return T.find(m => m.some(c => TH_HV[c.q.fl])); if (w === 'b') return T.find(m => m.some(c => c.q.fl === 'b'));
    if (w === 'exo') return this.exoPath();
    return w === 'sw' && this.glAv() > 0 ? this.swapBest() : null;
  },
  swapBest() { return this.swapOf(this.bd.rows, false); },
  /** обмен двух соседей одной нити, после которого троек больше всего, а короткая нить собирается вся
   * @param {any[]} rows @param {boolean} full только тот, после которого нить собирается вся */
  swapOf(rows, full) {
    let best = null, v = full ? 99 : 0; const small = rows.reduce((s, r) => s + r.q.length, 0) < 10;
    rows.forEach((r, k) => r.q.forEach((q, i) => { const a = this.cell(rows, k, r.off + i), b = this.cell(rows, k, r.off + i + 1); if (!b || q.ice || b.q.ice || q.col === b.q.col || !q.anti !== !b.q.anti) return;
      [q.col, b.q.col] = [b.q.col, q.col]; const t = this.moves(rows).filter(m => m.length === 3).length, n = t + (small && t && this.solve(rows, 300) ? 100 : 0); [q.col, b.q.col] = [b.q.col, q.col]; if (n > v) { v = n; best = [a, b]; } }));
    return best;
  },
  bal() { return Math.floor(this.kn - this.spent); },
  // ---------- шаг ----------
  canDrop() { return this.path.length > 0; },
  drop() { if (!this.path.length) return false; this.path = []; return true; },
  /** клетка под точкой мира @param {number} x @param {number} y @param {number} k доля клетки @param {boolean} [ice] застывший */
  pickAt(x, y, k, ice = false) {
    let best = null, bd = this.u * k;
    if (this.bd) this.bd.rows.forEach((r, kk) => r.q.forEach((q, i) => { const d = Math.hypot(q.gx - x, q.gy - y); if (!q.ice === !ice && d < bd) { bd = d; best = { k: kk, i, x: r.off + i, q }; } }));
    return best;
  },
  /** нота линии: сумма шагов ароматов взятых кварков, полутона @param {any[]} L */
  semis(L) { return L.reduce((s, c) => s + (c.q.anti ? TH_NOTE.anti : TH_NOTE[c.q.fl] || TH_NOTE.u), 0); },
  /** аккорд взятого: по тому, что вышло; Δ — по ароматам @param {string} k @param {any[]} m */
  chordOf(k, m) { return k === 'delta' ? TH_CHORD[m.every(c => c.q.fl === 'u') ? 'uuu' : 'ddd'] : TH_CHORD[k] || TH_CHORD.p; },
  /** ширина свободной полосы, где стоят кучки p и n (между стрелками нитей и краем кадра), в мировых единицах */
  band() {
    const B = this.bd, [hw] = halfView(refZ()); if (!B) return 9;
    return hw - (this.tall() ? B.rows.length / 2 * 1.3 + .6 : this.endW()) * this.u - .6; // колонка сбоку (на высоком) или полоса у конца нитей
  },
  /** заказ и линия (урок 252): ячейки рецепта заполняются взятыми кварками; лишнее и повтор цвета — мимо */
  orderFit() {
    const F = this.fin, want = F && F.want === 'n' ? ['u', 'd', 'd'] : ['u', 'u', 'd'], fill = /** @type {any[]} */ ([null, null, null]), extra = /** @type {any[]} */ ([]), cols = new Set();
    for (const c of this.path) { const q = c.q, i = want.findIndex((f, k) => !fill[k] && f === q.fl && !q.anti); if (i >= 0 && !cols.has(q.col)) { fill[i] = q; cols.add(q.col); } else extra.push(q); }
    return { want, fill, extra, ok: !extra.length && fill.every(Boolean) };
  },
  input() {
    const [x, y] = S2W(mouse.x, mouse.y), free = this.bd && this.lock <= 0 && this.doneAt === null && !this.pend;
    this.hov = free && !isTouch() && mouse.has && !mouse.idle ? this.pickAt(x, y, .55) : null;
    this.hovI = free && !isTouch() && mouse.has && !mouse.idle && !this.path.length && this.ht > 0 ? this.pickAt(x, y, .55, true) : null; // что растопит клик
    if (mouse.cancel) { mouse.cancel = false; this.path = []; }
    if (mouse.clicked) {
      mouse.clicked = false; this.path = [];
      if (free) {
        const kb = this.knobs().find(k => Math.hypot(k[2] - x, k[3] - y) < this.u * .5);
        if (kb) { this.shift(kb[0], kb[1]); return; }
        const o = this.pickAt(x, y, .62); if (o) { this.path = [o]; this.idle = 0; Sfx.play('note', this.semis(this.path)); } else { const f = this.pickAt(x, y, .62, true); if (f) this.heat(f); }
      }
    }
    if (!this.path.length) return;
    if (mouse.down) {
      const o = this.pickAt(x, y, .5); if (!o) return;
      const L = this.path, i = L.findIndex(c => c.q === o.q);
      if (i >= 0) { if (i === L.length - 2) L.pop(); return; } // назад по линии
      if (L.every(c => c.x === o.x) && this.farPi(this.bd.rows, L[0], o)) { L.length = 1; L.push(o); Sfx.play('note', this.semis(L)); return; } // пион через нити: средние перепрыгнуть
      if (L.length >= (this.has('exo') ? 6 : 3) || !this.near(L[L.length - 1], o)) return;
      if (L.length === 2 && !this.has('exo') && !this.lineOk(L[0], L[1], o)) return;
      L.push(o); Sfx.play('note', this.semis(L));
    } else this.goLine();
  },
  // живая карточка (урок 289) неактуальна, когда игрок сделал то, о чём она: счётчик st[k] сдвинулся
  /** @param {string} k @returns {() => boolean} */
  after(k) { const st = /** @type {Record<string, number>} */ (this.st), v = st[k] || 0; return () => (st[k] || 0) === v; },
  // …или значение f() изменилось (потратил замену)
  /** @param {() => number} f @returns {() => boolean} */
  keep(f) { const v = f(); return () => f() === v; },
  mid() { return this.midO || (this.midO = { x: 0, y: 0 }), Object.assign(this.midO, { x: this.C.x, y: this.C.y }); },
  update(dt, act) {
    const live = act && G.started, run = live && !G.prev;
    if (run) this.t += dt;
    if (live) { this.banner += dt; if (this.doneAt === null && run) this.clock += dt; }
    for (const f of this.floats) f.t += dt;
    if (this.oa && (this.oa.t += dt) > TH_OA[2]) this.oa = null; this.oShake -= dt;
    this.floats = this.floats.filter(f => f.t < 1.6);
    this.lay(this.path.length ? 0 : 1 - Math.exp(-dt * 4));
    P.vx = P.vy = 0; this.lock -= dt;
    if (this.bd) { this.bd.t += dt; for (const r of this.bd.rows) for (const q of r.q) { const k = 1 - Math.exp(-dt * (q.gz > 0 ? 3 / TH_GATH : 9)); if (q.gz > 0) q.gz -= dt; if (q.hop) this.hopT(q, dt, k); else { q.x += (q.gx - q.x) * k; q.y += (q.gy - q.y) * k; } q.t += dt; if (q.fl0 > 0) q.fl0 -= dt; } }
    for (const m of this.mrg) if ((m.t += dt) >= TH_MRG) this.born(m);
    this.mrg = this.mrg.filter(m => m.t < TH_MRG);
    for (const o of this.away) { o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; }
    this.away = this.away.filter(o => o.t < 1.5);
    this.tickFly(dt); // сцена входа: кварки из «Частиц» разлетаются, пока идёт переход и лента главы
    for (const o of this.pi) { o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; if (o.g && o.t >= TH_PIG) this.gluFrom(o); }
    this.pi = this.pi.filter(o => o.t < (o.g ? TH_PIG : TH_PIL));
    this.tickGlu(dt); this.tickSlots(dt);
    this.drift(dt); this.tickAnti(dt);
    if (!run) { if (act) mouse.clicked = false; return; }
    this.tickChapter(); this.tickGive();
    if (this.doneAt === null) {
      this.input(); this.tickPow(dt); this.tickRuns(dt);
      if (this.bd && !this.left() && !this.mrg.length) this.endBoard(true);
      if (this.finOver()) this.endFin();
      if (this.steps().every(s => s.d) && Beat.held('th:end', !this.mrg.length, 2.5)) { this.doneAt = this.clock; this.endCd = 5; Sfx.play('goal'); this.float(this.C.x, this.C.y - 1, 'протонов и нейтронов хватит ✓', [140, 235, 170], 20); }
      this.teach(dt);
    } else mouse.clicked = false;
    if (this.endCd > 0 && (this.endCd -= dt) <= 0 && !this.advanced) { this.advanced = true; advance(); }
  },

  // ---------- рисование ----------
  /** плашка кварка, та же, что «[b]» в тексте (labelR): буква на цвете кварков @param {string} fl @param {number} x @param {number} y @param {number} px @param {number} al */
  qTag(fl, x, y, px, al) {
    ctx.font = `800 ${px | 0}px system-ui,sans-serif`; const w = ctx.measureText(fl).width + px * .7, h = px * 1.25;
    ctx.fillStyle = rgb(KIND_C.quark, .95 * al); ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, Math.min(5, h / 3)); ctx.fill();
    label(fl, x, y, px * .95, [255, 255, 255], al, 800);
  },
  /** где кварк на экране: в ряду одного цвета он дрожит, и тем сильнее, чем длиннее ряд (автор 26.12) @param {any} q @returns {[number, number]} */
  shakeAt(q) {
    const z = q.anti && this.anS.find(o => o.q.includes(q) && !o.q.some(p => p.hop)), [x, y] = W2S(q.x, q.y), n = Math.max((q.run || 0) - TH_RUN[0] + 1, z ? (TH_ANW - z.n) * 2 + 1 : 0); if (n < 1) return [x, y];
    const a = this.u * cam.z * .035 * Math.min(n, 4) ** 1.4, s = q.gx * 7.3 + q.gy * 3.1; return [x + a * Math.sin(G.T * 43 + s) * Math.cos(G.T * 17 + s * 2), y + a * Math.sin(G.T * 37 + s * 3)];
  },
  drawQ(q, r0, al) {
    const [x, y] = this.shakeAt(q), c = QCOL[q.col], bigA = q.anti && TH_AH[q.fl], r = r0 * (bigA ? bigA.r : TH_QR[q.fl] || 1); if (!onScreen(x, y, r * 3)) return;
    if (q.run >= TH_RUN[0]) { const k = Math.min(3, q.run - TH_RUN[0] + 1) / 3; glow(x, y, r * (2.4 + k), [255, 120, 70], (.2 + .35 * k) * (.7 + .3 * Math.sin(G.T * (6 + 8 * k))) * al); } // чем длиннее ряд, тем жарче
    glow(x, y, r * 2.2, c, .3 * al); if (bigA) glow(x, y, r * (1.9 + .15 * Math.sin(G.T * 4 + q.gx)), [255, 90, 170], .4 * al); // большой антикварк — опасный
    if (q.fl0 > 0) ring(x, y, r * (1.2 + 1.2 * (.6 - q.fl0)), c, q.fl0 / .6 * al, 3);
    if (q.hop) { glow(x, y, r * 2.4, [255, 90, 170], .5 * al); ring(x, y, r * 1.5, [255, 120, 200], .95 * al, 2.5); } // антинить меняет его местом
    // поколение видно и обводкой (автор 07.12: «второй размер будет ещё с обводкой, а третий с обводкой и вращением»): s и c — светлый
    // контур своей формы (r × 1,18, мимо золотого кольца своего кварка r × 1,28), b и t — ещё и вращаются (TH_SPIN об/с); точки и плашка стоят
    const g = TH_QR[q.fl] || 1, spin = g > 1.2 ? G.T * TAU * TH_SPIN : 0, [X, Y] = spin ? [0, 0] : [x, y];
    if (spin) { ctx.save(); ctx.translate(x, y); ctx.rotate(spin); }
    quark(X, Y, r, c, q.fl, !!q.anti, al);
    if (g > 1) { ctx.strokeStyle = rgb(mixc(c, [255, 255, 255], .55), .95 * al); ctx.lineWidth = 2; qPath(X, Y, r * 1.18, Q_SHAPE[q.fl]); ctx.stroke(); }
    if (spin) ctx.restore();
    if (q.own) ring(x, y, r * 1.28, GOLD, .7 * al, 1.5);
    if (q.ice) { ball(x, y, r * 1.15, [150, 215, 255], .5 * al); ring(x, y, r * 1.2, [215, 240, 255], .95 * al, 2.5); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + .3, dx = Math.cos(a) * r * 1.1, dy = Math.sin(a) * r * 1.1; line(x - dx, y - dy, x + dx, y + dy, [235, 248, 255], .55 * al, 1.2); } }
    if (q.life > 0) label(String(q.life), x + r * 1.1, y - r * 1.1, Math.max(11, r * .8), HYP_C[q.fl], .95 * al, 800);
    if (TH_QR[q.fl] > 1) this.qTag(q.fl + (q.anti ? '\u0304' : ''), x + r * 1.05, y + r * 1.05, Math.max(10, r * .72), al); // тяжёлый — с плашкой, как [b] в тексте; у антикварка с чертой
    for (let t = 0; t <= q.col; t++) ball(x + (t - q.col / 2) * r * .42, y, Math.max(1.5, r * .15), [255, 255, 255], .9 * al); // цвет — ещё и точками
  },
  draw(al) {
    ctx.globalAlpha = 1; const z = cam.z, B = this.bd, r = this.u * z * .3; this.anS = this.anLive();
    for (const w of this.white) this.drawW(w, al);
    this.drawHomes(al);
    for (const o of this.pi) { const [x, y] = W2S(o.x, o.y), a = (1 - o.t / (o.g ? TH_PIG : TH_PIL)) * al; glow(x, y, 14, PI_C[o.pk], .6 * a); label(HSYM[o.pk], x, y - 12, 12, PI_C[o.pk], a, 800); }
    for (const o of this.an) if (o.w && !o.w.dead) { // видно, чьи нуклоны сгорят
      const [x, y] = W2S(o.x, o.y), [tx, ty] = W2S(o.w.x, o.w.y), a = (.35 + .2 * Math.sin(G.T * 8)) * al; line(x, y, tx, ty, [255, 140, 210], a, 1.5);
      for (const v of [o.w, ...(o.ws || [])]) if (!v.dead) { const [vx, vy] = W2S(v.x, v.y); if (v !== o.w) line(tx, ty, vx, vy, [255, 140, 210], a * .7, 1.2); ring(vx, vy, .42 * z * (1 + .08 * Math.sin(G.T * 10)), [255, 140, 210], a + .2 * al, 2); }
    }
    for (const c of this.arcs) { // вспышка перекинулась
      const [x, y] = W2S(c.x, c.y), [x2, y2] = W2S(c.x2, c.y2), a = (1 - c.t / .45) * al, nx = (y2 - y) * .12, ny = (x - x2) * .12; ctx.strokeStyle = rgb(c.c || [255, 225, 245], a); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(x, y);
      for (let i = 1; i < 6; i++) { const s = (i % 2 ? 1 : -1) * Math.sin(G.T * 40 + i * 2); ctx.lineTo(lerp(x, x2, i / 6) + nx * s, lerp(y, y2, i / 6) + ny * s); } ctx.lineTo(x2, y2); ctx.stroke();
    }
    for (const o of this.an) { const [x, y] = W2S(o.x, o.y);
      if (o.hv && !o.ch) { const R = (.3 + .07 * (o.b - TH_ANB)) * z * (1 + .06 * Math.sin(G.T * 12)); glow(x, y, R * 2.4, [255, 90, 170], .5 * al); ball(x, y, R, [90, 20, 60], .75 * al); ring(x, y, R, [255, 160, 220], .95 * al, 3); quark(x, y, R * .5, QCOL[o.col], o.hv, true, al); label(`−${o.b}`, x, y - R - 12, 16, [255, 190, 225], al, 800); continue; }
      glow(x, y, 26, [255, 120, 200], .35 * al); ring(x, y, .3 * z, [255, 160, 220], .95 * al, 2); label(o.k === 'p' ? 'p̄' : 'n̄', x, y, 15, [255, 200, 235], al, 800); }
    this.drawGlu(al);
    for (const o of this.away) this.drawQ(o, r, al * (1 - o.t / 1.5));
    for (const o of this.fly) this.drawQ(o, r, Math.min(1, o.t * 3)); // сцена входа видна сразу, не проявляется вместе с уровнем
    if (B) {
      // связь между нитями: лёгкая сетка
      if (this.has('link')) B.rows.forEach((row, k) => row.q.forEach((q, i) => { for (let dx = -1; dx <= 1; dx++) { const o = this.cell(B.rows, k + 1, row.off + i + dx); if (!o || B.rows.length < 3) continue; const [x1, y1] = W2S(q.x, q.y), [x2, y2] = W2S(o.q.x, o.q.y); line(x1, y1, x2, y2, [255, 255, 255], (dx ? .07 : .13) * al, 1); } }));
      B.rows.forEach((row, k) => this.drawStr(row.q, k, al));
      for (const row of B.rows) for (const q of row.q) this.drawQ(q.was ? { ...q, ...q.was } : q, r, al * smooth(0, .5, q.t)); // was — прежний цвет или форма, пока глюон летит из запаса
      if (this.chap >= 6 && this.has('warm')) { const t = this.nextIce(); if (t) { const [x, y] = W2S(t.q.x, t.q.y); ring(x, y, r * (1.35 + .08 * Math.sin(G.T * 3)), [150, 215, 255], .7 * al, 2); } }
      for (const { q, n } of this.anS) { // тройка антинити складывается: дрожит, над ней точки — сколько ходов осталось
        if (q.some(o => o.hop)) continue; // сперва видно обмен, потом тройку
        const P = q.map(o => this.shakeAt(o)), hot = n <= 1, a = (hot ? .75 + .25 * Math.sin(G.T * 11) : .45 + .15 * Math.sin(G.T * 5)) * al, c = hot ? [255, 90, 150] : [255, 160, 220]; line(P[0][0], P[0][1], P[2][0], P[2][1], c, a * .7, hot ? 5 : 2.5);
        for (const [x, y] of P) { if (hot) glow(x, y, r * 2.8, c, .4 * a); ring(x, y, r * 1.5, c, a, hot ? 3.5 : 2); }
        for (let i = 0; i < TH_ANW; i++) { const x = P[1][0] + (i - (TH_ANW - 1) / 2) * 13, y = P[1][1] - r * 2.4 - 6; if (i < n) ball(x, y, 4.5, c, al); else ring(x, y, 4.5, c, .5 * al, 1.2); }
        if (this.anTop(q)) label(`−${this.anBurn(q)}`, P[1][0] - 28, P[1][1] - r * 2.4, 15, c, al, 800); // большая тройка: видно, сколько нуклонов она сожжёт
      }
      if (this.res && this.res.k === 'sw' && !this.path.length) this.drawSwap(this.res, r, al); else if (this.tip) for (const q of this.tip) { const [x, y] = W2S(q.x, q.y); ring(x, y, r * (1.55 + .12 * Math.sin(G.T * 6)), GOLD, .8 * al, 2); }
      const wc = this.hovI || this.tipW || this.res && this.res.k === 'wm' && this.res.c; if (wc && !this.path.length && B.rows[wc.k] && B.rows[wc.k].q.includes(wc.q)) this.drawHeat(wc, r, al);
      if (this.hov && !this.path.length) { const [x, y] = W2S(this.hov.q.x, this.hov.q.y); ring(x, y, r * 1.45, [255, 255, 255], .6 * al, 1.5); }
      for (const [k, d, x, y] of this.knobs()) { const [sx, sy] = W2S(x, y), near = mouse.has && Math.hypot(mouse.x - sx, mouse.y - sy) < r * 1.7; if (this.tipK && this.tipK[0] === k && this.tipK[1] === d) ring(sx, sy, r * (1.5 + .2 * Math.sin(G.T * 6)), GOLD, .95 * al, 3); ring(sx, sy, r * 1.05, GOLD, (near ? .95 : .45) * al, 1.5); label(this.tall() ? d < 0 ? '↑' : '↓' : d < 0 ? '←' : '→', sx, sy, r * 1.1, GOLD, (near ? 1 : .7) * al, 800); }
    }
    for (const f of this.pwFx) { // сила тяжёлого: золотая линия сама проходит от места тяжёлого по трём кваркам
      const S = f.P.map(([x, y]) => W2S(x, y)), u = clamp(f.t / .25, 0, 1) * (S.length - 1), a = (1 - smooth(.45, .8, f.t)) * al;
      for (let i = 1; i <= Math.ceil(u); i++) { const e = Math.min(1, u - i + 1), [x0, y0] = S[i - 1], x1 = lerp(x0, S[i][0], e), y1 = lerp(y0, S[i][1], e); line(x0, y0, x1, y1, GOLD, .9 * a, Math.max(3, r * .4)); }
      for (const [x, y] of S.slice(1)) ring(x, y, r * 1.5, GOLD, .8 * a, 2);
    }
    for (const m of this.mrg) {
      if (m.ord) continue; // кварки заказа летят в плашку (drawOrder)
      const k = smooth(0, 1, m.t / TH_MRG), [cx, cy] = W2S(m.x, m.y); glow(cx, cy, this.u * z * (.8 + .7 * k), [255, 255, 255], .5 * k * al);
      for (const q of m.q) { const o = { ...q, x: lerp(q.x, m.x, k), y: lerp(q.y, m.y, k) }; const [x, y] = W2S(o.x, o.y); line(x, y, cx, cy, [255, 255, 255], .5 * al, 2); this.drawQ(o, r * (1 - .4 * k), al * (1 - .6 * k)); }
    }
    ctx.globalAlpha = 1;
  },
  // запас глюонов у нити: гнёзда по числу, полное — золотой глюон, под ним счёт; пустой мигает красным, когда обмен не вышел.
  // Пион с глюоном светится к распаду; глюоны в полёте — золотые точки
  drawGlu(al) {
    const z = cam.z, Y = [255, 222, 120];
    for (const o of this.pi) if (o.g) { const [x, y] = W2S(o.x, o.y), k = o.t / TH_PIG; ring(x, y, 8 + 8 * k, Y, .6 * k * al, 1.5); }
    // запасы у нити — плашки с гнёздами: глюоны, сдвиги, замены (автор 07.12: «сдвиги и замены должны быть счётчиком
    // как и глюоны», урок 289; были точками в строке под нитями). Глюоны — у точки запаса gp (туда летят), прочие — следом
    const P = this.pools(); this.poolBot = 0; if (P.length) {
      // плашка: гнёзда, справа подпись «глюоны 1 из 3»; плашки в ряд по своей ширине (на высоком экране — столбиком)
      const [x0, y0] = W2S(this.gp.x, this.gp.y), s = clamp(this.u * z * .2, 9, 13), row = this.poolRow && this.tall(), tall = this.tall() && !row, fs = 13, gap = 12; // poolRow: на телефоне в ряд, без подписей (клубки)
      ctx.font = `700 ${fs}px system-ui,sans-serif`;
      const L = P.map(p => { const t = row && P.length > 1 ? '' : tall || row ? p.name : `${p.name} ${p.n} из ${p.N}`, tw = ctx.measureText(t).width; return { p, t, tw, w: p.N * s * 2.4 + tw + s * (t ? 1.6 : .2) }; });
      const tot = L.reduce((a, l) => a + l.w, 0) + gap * (L.length - 1), g0 = L[0].p.k === 'g' ? L[0].w : 0;
      // весь ряд стоит посередине под нитями (автор 26.12: «глюоны и замены не выровнены по центру»); точка запаса gp, куда летят
      // глюоны, — середина их плашки (gOff)
      const cx = W2S(this.C.x, 0)[0]; let off = tall ? 0 : clamp(cx - tot / 2, 8, Math.max(8, G.W - tot - 8)); this.gOff = tall ? 0 : ((g0 ? off + g0 / 2 : cx) - cx) / z;
      for (const l of L) {
        const p = l.p, N = p.N, w = l.w, hot = p.k === 'g' ? clamp(this.glNo, 0, 1) : p.k === 'w' ? clamp(this.htNo, 0, 1) : 0, pop = clamp((p.k === 'g' ? this.glPop : this.pPop[p.k] || 0) / .6, 0, 1), c = hot > 0 ? mixc(p.c, [255, 120, 110], hot) : p.c;
        const xl = tall ? Math.max(8, x0 - w / 2) : off, y = tall ? y0 + off : y0; off += tall ? s * 3.4 : w + gap; if (p.k === 'w') { const [hx, hy] = S2W(xl + N * s * 1.2, y); this.hp = { x: hx, y: hy }; }
        ctx.fillStyle = rgb(c, (.12 + .15 * hot + .12 * pop) * al); ctx.beginPath(); ctx.roundRect(xl, y - s * 1.3, w, s * 2.6, s * 1.3); ctx.fill();
        ctx.strokeStyle = rgb(c, (.45 + .4 * hot + .3 * pop) * al); ctx.lineWidth = 1.5; ctx.stroke();
        for (let i = 0; i < N; i++) { const cx = xl + s * 1.3 + i * s * 2.4; if (i < p.n) { glow(cx, y, s * 2, p.c, (.3 + .3 * pop) * al); ball(cx, y, s * .8, p.c, al); label(p.sym, cx, y, s * 1.1, [40, 25, 10], al, 800); } else ring(cx, y, s * .8, c, (.4 + .5 * hot) * al, 1.5); }
        label(l.t, xl + N * s * 2.4 + s * .6 + l.tw / 2, y, fs, c, .95 * al, 700);
        this.poolBot = Math.max(this.poolBot, y + s * 1.3);
      }
    }
    for (const g of this.gf) { const [x, y] = W2S(...this.gluAt(g)); glow(x, y, 14, g.w ? TH_WARMC : Y, .7 * al); ball(x, y, 4, [255, 245, 210], al); }
    ctx.globalAlpha = 1;
  },
  /** что растопит тепло: рамка 3×3 вокруг застывшего кварка, а в ней тёплые кольца на том, что растает @param {any} c @param {number} r @param {number} al */
  drawHeat(c, r, al) {
    const B = this.bd, L = this.heatOf(c); if (!L.length) return; const k0 = Math.max(0, c.k - TH_HTR), k1 = Math.min(B.rows.length - 1, c.k + TH_HTR), [ax, ay] = W2S(...this.at(k0, c.x - TH_HTR)), [bx, by] = W2S(...this.at(k1, c.x + TH_HTR)), m = r * 1.75, p = .5 + .5 * Math.sin(G.T * 5);
    ctx.beginPath(); ctx.roundRect(Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.abs(bx - ax) + 2 * m, Math.abs(by - ay) + 2 * m, r); ctx.fillStyle = rgb(TH_WARMC, (.08 + .06 * p) * al); ctx.fill(); ctx.strokeStyle = rgb(TH_WARMC, (.6 + .35 * p) * al); ctx.lineWidth = 2.5; ctx.stroke();
    for (const o of L) { const [x, y] = W2S(o.q.x, o.q.y); ring(x, y, r * (1.45 + .1 * p), TH_WARMC, .95 * al, 2.5); }
  },
  /** нить без ходов: кварки, что поменяются цветами, — в золотых кольцах со стрелкой между ними, а тройка, которая после этого встанет
   * рядом, — в белых и на светлой линии (автор 26.12: «рандомно показывает, где меняешь») @param {any} s @param {number} r @param {number} al */
  drawSwap(s, r, al) {
    const M = s.m.map((/** @type {any} */ c) => W2S(c.q.x, c.q.y)), [A, B] = s.p.map((/** @type {any} */ c) => W2S(c.q.x, c.q.y)), k = .5 + .5 * Math.sin(G.T * 6), x = (A[0] + B[0]) / 2, y = (A[1] + B[1]) / 2;
    for (let i = 1; i < M.length; i++) line(M[i - 1][0], M[i - 1][1], M[i][0], M[i][1], [235, 255, 240], .3 * al, r * .5);
    for (const [mx, my] of M) ring(mx, my, r * 1.4, [235, 255, 240], .5 * al, 1.5);
    line(A[0], A[1], B[0], B[1], GOLD, (.5 + .4 * k) * al, 3.5); for (const [px, py] of [A, B]) ring(px, py, r * (1.6 + .16 * k), GOLD, .95 * al, 3);
    ball(x, y, r * .62, [40, 30, 10], .9 * al); label(Math.abs(A[0] - B[0]) >= Math.abs(A[1] - B[1]) ? '⇄' : '⇅', x, y, Math.max(13, r * .95), GOLD, al, 800);
  },
  /** ряд ходов вызова «Заказ» (автор 26.12: «над заказом нужен прогресс… плейсхолдеры для протонов и нейтронов, которые заполняются…
   * будущие шаги рисуй просто шариками, не раскрывая»): исполненный заказ — протон или нейтрон, промах — тусклый с крестом, сейчас — кольцо
   * цвета заказа, дальше — серые шарики. На высоком экране — три в ряд @param {number} X @param {number} y @param {boolean} tall @param {boolean} fly @param {number} al */
  /** частица «Зоопарка» значком: сколько в ней кварков, столько и точек @param {string} k @param {number} x @param {number} y @param {number} r @param {number} a */
  zooIcon(k, x, y, r, a) {
    const n = { meson: 2, tetra: 4, penta: 5, hexa: 6 }[k] || 3; ring(x, y, r, GOLD, .75 * a, 1.4);
    for (let i = 0; i < n; i++) { const t = i * TAU / n + G.T * .4; ball(x + Math.cos(t) * r * .52, y + Math.sin(t) * r * .52, r * (n > 4 ? .22 : .27), QCOL[i % 3], a); }
  },
  /** «Редкие» и «Зоопарк»: над нитями ряд ходов (что дал каждый) и очки кружками с отметкой рекорда; у «Зоопарка» ещё четыре вида
   * частиц и сколько каждая даст сейчас (автор 26.12: «счётчики должны быть на поле… визуально, а не текстово») @param {number} al */
  drawTurns(al) {
    const F = this.fin; if (!F || F.k === 'order' || !this.bd) return;
    const B = this.bd, tall = this.tall(), cz = W2S(this.C.x, this.C.y), zoo = F.k === 'zoo', u = this.u * cam.z, yb = cz[1] - (tall ? this.endW() : B.rows.length / 2 * 1.3 + .6) * u;
    const X = tall ? (cz[0] + (B.rows.length / 2 * 1.3 + .6) * u + G.W) / 2 : G.W / 2, M = [{ ic: '✦', n: F.n, rec: F.rec || 0 }], max = tall ? G.W - 60 : 420, y = tall ? yb + 34 + 96 : yb - (zoo ? 44 : 22);
    marksDraw('tg.' + F.k, M, G.W / 2 - marksW(M, max) / 2, tall ? (G.taskY || 120) + 16 : y - 26, max, al);
    this.drawLog(X + (this.oShake > 0 ? Math.sin(G.T * 70) * 7 * this.oShake / TH_OA[3] : 0), tall ? y - 110 : y, tall, false, al);
    if (zoo) ['hexa', 'tetra', 'penta'].forEach((k, i) => {
      const x = tall ? X : X + (i - 1) * 92, yy = tall ? y + 6 + i * 56 : y + 34, v = this.zooV(k), a = al, V = TH_EX[k][2], hot = this.path.length > 1 && this.kind(this.path.map(c => c.q)) === k;
      if (hot) glow(x, yy, 34, GOLD, .5 * al); this.zooIcon(k, x, yy, 13, a); for (let j = 0; j < V; j++) { const px = x + (j - (V - 1) / 2) * 9, py = yy + 21; if (j < v) ball(px, py, 3.2, GOLD, al); else ring(px, py, 3.2, [200, 195, 215], .4 * al, 1); }
    });
  },
  drawLog(X, y, tall, fly, al) {
    const F = this.fin; F.log ||= []; const rare = F.k === 'rare', zoo = F.k === 'zoo', col = rare || zoo ? GOLD : null; const N = Math.max(TH_TURNS, F.log.length), r = 8, st = 24, now = F.log.length - (fly ? 1 : 0), J = fly || !(F.got || []).length ? null : this.judge(), risk = J && J.bad ? F.got[F.got.length - 1].i : -1; F.lp = [];
    for (let i = 0; i < N; i++) {
      const x = tall ? X + (i % 3 - 1) * st : X + (i - (N - 1) / 2) * st, yy = tall ? y + Math.floor(i / 3) * 21 : y, k = i < now ? F.log[i] : null; F.lp[i] = [x, yy];
      if (i === risk) { const p = .5 + .5 * Math.sin(G.T * 14); glow(x, yy, r * 3, TH_BAD, (.35 + .4 * p) * al); ring(x, yy, r * (1.7 + .25 * p), TH_BAD, .95 * al, 2.5); } // линия в руке сожжёт вот это
      if (k === 'x') { const p = .5 + .5 * Math.sin(G.T * 7 + i); glow(x, yy, r * 1.7, TH_BAD, (.18 + .12 * p) * al); ball(x, yy, r * .8, [58, 22, 24], al); line(x - 4, yy - 4, x + 4, yy + 4, TH_BAD, .95 * al, 2.4); line(x + 4, yy - 4, x - 4, yy + 4, TH_BAD, .95 * al, 2.4); continue; }
      if (k && zoo) { glow(x, yy, r * 2, GOLD, .3 * al); this.zooIcon(k, x, yy, r * 1.15, al); }
      else if (k && rare) { glow(x, yy, r * 2, GOLD, .3 * al); [...k].forEach((f, j) => quark(x + (j - (k.length - 1) / 2) * 7, yy, k.length > 1 ? 5 : 7, HYP_C[f] || GOLD, f, false, al)); }
      else if (k) { glow(x, yy, r * 2, NP_C[k], .35 * al); ball(x, yy, r, NP_C[k], al); label(HSYM[k], x, yy, 10, [20, 16, 36], al, 800); }
      else if (k === '') { ring(x, yy, r * .8, [150, 140, 165], .35 * al, 1.2); line(x - 3, yy - 3, x + 3, yy + 3, [190, 150, 160], .6 * al, 1.5); line(x + 3, yy - 3, x - 3, yy + 3, [190, 150, 160], .6 * al, 1.5); }
      else if (i === now) ring(x, yy, r * (1.05 + .1 * Math.sin(G.T * 5)), col || fly && NP_C[F.log[i]] || NP_C[F.want], .95 * al, 2);
      else ball(x, yy, r * .62, [150, 148, 170], .5 * al);
    }
  },
  // заказ над нитями (автор 05.12, урок 252): что заказано — нуклон и ячейки рецепта; что ведёшь — сразу в ячейках, лишнее красным
  drawOrder(al) {
    const F = this.fin; if (!F || F.k !== 'order' || !this.bd) return;
    // отклик (автор 07.12): пока кварки заказа летят (A.t < TH_MRG) — прежний заказ и ячейки заполняются по очереди; потом старое
    // разлетается искрами, нуклон выходит из плашки к своей кучке (born), новый заказ проявляется
    const A = this.oa, fly = !!A && A.t < TH_MRG, fa = A && !fly ? smooth(TH_MRG, TH_OA[2], A.t) : 1;
    const O = fly ? { want: A.k === 'n' ? ['u', 'd', 'd'] : ['u', 'u', 'd'], fill: [null, null, null], extra: [], ok: true } : this.orderFit(), J = fly ? null : this.judge(); if (J && J.ok && J.k === 'swap') { O.extra = []; O.fill = [null, null, null]; } // обмен — не примерка заказа
    const W = fly ? A.k : F.want, c0 = NP_C[W], s = 13, n = O.extra.length, tall = this.tall(), B = this.bd, cz = W2S(this.C.x, this.C.y);
    const done = !fly && this.path.length >= 3 && J && J.ok, hit = done && J.k === F.want, sk = Math.max(0, this.oShake) / TH_OA[3];
    const edge = fly ? Q_OK : sk > 0 ? Q_NO : !this.path.length ? c0 : n || done && !hit ? Q_NO : O.ok || hit ? Q_OK : [235, 235, 245];
    // на широком — строкой над нитями; на высоком нити во всю высоту — столбиком в правой колонке
    // ширина строки: от значка до последней ячейки и поровну поля с обеих сторон — ячейки и лишнее красным не выскальзывают за край (автор 07.12, урок 285)
    // рецепт — треугольник, который медленно вращается (автор 26.12: «показан один порядок в виде круга и двух ромбов, а оказывается
    // можно как угодно… рисовать в виде треугольника который медленно вращается вокруг общего центра»); лишнее — дальше в ряд, красным
    const step = 34, R3 = 21, T3 = 92, len = tall ? 40 + T3 + n * step : 40 + T3 + n * step + (n ? 8 : 0), cx = tall ? (cz[0] + (B.rows.length / 2 * 1.3 + .6) * this.u * cam.z + G.W) / 2 : G.W / 2;
    const yb = cz[1] - (tall ? this.endW() : B.rows.length / 2 * 1.3 + .6) * this.u * cam.z, y = tall ? yb + 34 + 96 : Math.max((G.taskY || 120) + 84, yb - 36);
    const dx = sk > 0 ? Math.sin(G.T * 70) * 7 * sk : 0, X = cx + dx; // не тот нуклон: плашка вздрагивает
    const ic = tall ? [X, y] : [X - len / 2 + 22, y], tc = tall ? [X, y + 24 + T3 / 2] : [X - len / 2 + 42 + T3 / 2, y];
    const at = /** @param {number} i @returns {[number, number]} */ i => { if (i > 2) return tall ? [X, tc[1] + T3 / 2 + 8 + (i - 3) * step] : [tc[0] + T3 / 2 + 14 + (i - 3) * step, y]; const a = G.T * TH_OSP * TAU + i * TAU / 3; return [tc[0] + Math.cos(a) * R3, tc[1] + Math.sin(a) * R3]; };
    this.oPos = ic;
    ctx.fillStyle = `rgba(20,16,36,${.78 * al})`; ctx.beginPath(); if (tall) ctx.roundRect(X - 42, y - 26, 84, len + 22, 14); else ctx.roundRect(X - len / 2 - 12, y - 42, len + 24, 84, 14);
    ctx.fill(); ctx.strokeStyle = rgb(edge, .8 * al); ctx.lineWidth = 2; ctx.stroke();
    this.drawLog(X - dx, tall ? y - 26 - 84 : y - 42 - 20, tall, !!fly, al);
    const b = al * fa; // содержимое плашки: новый заказ проявляется
    glow(ic[0], ic[1], 26, c0, .25 * b); ring(ic[0], ic[1], 18, c0, .9 * b, 2); label(HSYM[W], ic[0], ic[1], 14, c0, b, 800); label('ЗАКАЗ', ic[0], ic[1] - 32, 10, c0, .8 * al, 800);
    for (let i = 0; i < 3; i++) { const [x1, y1] = at(i), [x2, y2] = at((i + 1) % 3); line(x1, y1, x2, y2, c0, .35 * b, 1.5); }
    O.want.forEach((f, i) => { const [x, yy] = at(i), q = O.fill[i]; if (q) { glow(x, yy, s * 2, QCOL[q.col], .3 * b); quark(x, yy, s, QCOL[q.col], f, false, b); } else quark(x, yy, s, [200, 200, 215], f, true, .55 * b); });
    O.extra.forEach((q, i) => { const [x, yy] = at(3 + i); quark(x, yy, s, QCOL[q.col], q.fl, !!q.anti, al); ring(x, yy, s * 1.4, Q_NO, .9 * al, 2); });
    if (A) { // кварки собранной тройки: каждый в свою ячейку, друг за другом; потом искры из ячеек и кольцо от значка
      const slot = /** @type {any[]} */ ([null, null, null]), rec = A.k === 'n' ? ['u', 'd', 'd'] : ['u', 'u', 'd'];
      A.q.forEach(q => { const i = rec.findIndex((f, k) => !slot[k] && f === q.fl); if (i >= 0) slot[i] = q; });
      slot.forEach((q, i) => {
        if (!q) return; const [tx, ty] = at(i);
        if (fly) {
          const u = smooth(0, 1, (A.t - i * TH_OA[0]) / TH_OA[1]), [sx, sy] = W2S(q.x, q.y), h = Math.hypot(tx - sx, ty - sy) * .18 * Math.sin(Math.PI * u);
          const x = lerp(sx, tx, u), yy = lerp(sy, ty, u) - h; if (u >= 1) glow(tx, ty, s * 2.2, QCOL[q.col], .45 * al); quark(x, yy, s * (1.25 - .25 * u), QCOL[q.col], q.fl, false, al);
        } else { const p = smooth(TH_MRG, TH_OA[2], A.t); for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + i, d = 6 + 26 * p; ball(tx + Math.cos(a) * d, ty + Math.sin(a) * d, 2.4 * (1 - p) + .6, QCOL[q.col], (1 - p) * al); } }
      });
      if (!fly) { const p = smooth(TH_MRG, TH_OA[2], A.t); ring(ic[0], ic[1], 18 + 30 * p, NP_C[A.k], (1 - p) * .9 * al, 2.5); }
    }
    const t = fly || !this.path.length ? '' : hit ? 'подходит ✓' : done ? `это ${HSYM[J.k] || 'не нуклон'}` : n && !(J && J.ok && J.k === 'swap') ? 'не подходит' : '';
    if (t) { const [tx, ty] = tall ? [X, y + len + 14] : [X, y + 58]; tag(t, clamp(tx, 60, G.W - 60), ty, 14, hit ? Q_OK : Q_NO, al, 800); }
  },
  drawPlayer(al) {
    const L = this.path, z = cam.z, r = this.u * z * .3, J = this.judge();
    if (L.length) {
      const c = !J ? [255, 255, 255] : J.ok ? J.k === 'swap' ? [255, 222, 120] : J.bad ? Q_NO : Q_OK : J.k === 'go' ? [235, 235, 245] : Q_NO, S = L.map(o => W2S(o.q.x, o.q.y));
      for (let i = 1; i < S.length; i++) line(S[i - 1][0], S[i - 1][1], S[i][0], S[i][1], c, .9 * al, Math.max(4, r * .45));
      if (L.length < 3 && mouse.down) line(S[S.length - 1][0], S[S.length - 1][1], mouse.x, mouse.y, c, .35 * al, 2);
      if (J && J.g) { const M = J.g.m.map((/** @type {any} */ o) => W2S(o.q.x, o.q.y)); for (let i = 1; i < M.length; i++) line(M[i - 1][0], M[i - 1][1], M[i][0], M[i][1], Q_OK, .45 * al, r * .5); for (const [x, y] of M) ring(x, y, r * 1.75, Q_OK, .8 * al, 2); } // что даст обмен
      if (L.length === 1 && this.res && this.res.k === 'sw') { const o = this.res.p.find((/** @type {any} */ c) => !L.some(l => l.q === c.q)); if (o && this.res.p.some((/** @type {any} */ c) => c.q === L[0].q)) { const [x, y] = W2S(o.q.x, o.q.y); ring(x, y, r * (1.6 + .16 * Math.sin(G.T * 6)), GOLD, .95 * al, 3); } } // взял первый кварк пары — второй светится
      for (const [x, y] of S) ring(x, y, r * 1.5, c, .95 * al, 2.5);
      if (J) { const mx = S.reduce((s, p) => s + p[0], 0) / S.length, my = Math.min(...S.map(p => p[1])) - r * 2.6 - 8; ctx.font = '800 16px system-ui,sans-serif'; const w0 = ctx.measureText(J.txt).width + 32, px = 16 * Math.min(1, G.W / w0), w = w0 / 2 * px / 16; tag(J.txt, clamp(mx, w, Math.max(w, G.W - w)), my, px, c, al, 800); } // на телефоне длинная подпись мельче, но целиком
    } else if (this.bd && !Talk.blocked() && (this.res && this.res.k === 'sw' || this.tip && (this.tipS || this.made.p + this.made.n < 2 || ['pi', 'sw'].includes(this.wantK())))) { // призрак жеста: курсор ведёт линию по тройке или по паре обмена
      const S = (this.res && this.res.k === 'sw' ? this.res.p.map((/** @type {any} */ c) => c.q) : this.tip).map((/** @type {any} */ q) => W2S(q.x, q.y)), k = (G.T % 2.4) / 2.4, s = smooth(.15, .75, k) * (S.length - 1), i = Math.min(S.length - 2, Math.floor(s)), f = s - i, x = lerp(S[i][0], S[i + 1][0], f), y = lerp(S[i][1], S[i + 1][1], f);
      ghostCursor(x, y, k > .1 && k < .8, al * .85 * smooth(0, .1, k) * (1 - smooth(.88, 1, k)));
    }
    for (const fl of this.floats) { const [fx, fy] = W2S(fl.x, fl.y); labelIn(fl.txt, fx, fy - 16 - fl.t * 26, fl.sz, fl.c, clamp(1.6 - fl.t, 0, 1), 700); }
    ctx.globalAlpha = 1;
  },
  restH() { return 40; },
  viewR() { return QK_VIEW; },
  showCodex() { return false; },
  hud() { return { title: '', sub: this.chap >= 6 ? 'T < 150 МэВ' : 'T ≈ 150 МэВ', lines: [], goal: '', laws: [] }; },
};
