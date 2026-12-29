"use strict";
// ===================== 2. АДРОНЫ =====================
/* Идея автора 27.12: «Кварки разлетелись и слиплись в клубки из нитей. Мы идём их распутывать по нашим правилам… Затем в конце мы
   распутываем самый сложный последний клубок, и все кварки заперты в нуклоны». С 29.12 это уровень 2 (урок 353), прежней «Нити» нет.
   Правила нити — в s0_thread.js: Tangle наследует Thread и добавляет карту, клубки с конечными мотками, места кольцом у клубка,
   покупки областями на карте, главы и вызовы. Правда уровня — design/2_hadrons.md. */
const TG_V = 11, TG_GAP = [17, 22], TG_FAR = 13, TG_NEAR = 8; // скорость круга; сколько лететь до следующего клубка; ближе друг к другу клубки не лежат; первый виден сразу
const TG_WIN = 12, TG_OVER = 2, TG_STUB = 2; // кварков нити видно сразу, остальное в мотках на концах; на сколько мест короткую нить можно сдвинуть за край; обрывок такой длины цепляется к соседней нити
const TG_OPEN = .9, TG_SHUT = 1.3; // клубок разматывается; распутанный держит камеру, с
const TG_CLEAN = 10, TG_SIDE = 15; // ✦ за клубок дочиста, за клубок в стороне
const TG_VAR = .2, TG_SK = 4, TG_LEN = .3; // клубки с третьего случайны: разброс числа троек; лишних кварков без пары не больше; разброс длины нитей
const TG_SMN = 7, TG_SMT = 4, TG_SMK = 15, TG_SMD = [13, 30], TG_POOR = 25; // маленькие клубки: сколько их на карте, через сколько приходит новый (до главы «Антинить»), ✦ сверху, как далеко от круга; не хватило ✦ — стрелка к ближнему, с
const TG_FLK = [.95, .24], TG_LATE = .5; // не распутанные маленькие слетаются в последний: сколько летит один, через сколько следующий, с; антинить выходит из последнего клубка, когда кварков осталась такая доля
const TG_SPIN = .7, TG_ROLL = 9; // клубок вертится, рад/с: лежит; разматывается
const TG_HANDS = 4; // в «Ядра» идёт TH_HAND нуклонов, и ещё столько за каждый большой клубок в стороне
const TG_GLN = 5, TG_GLR = .5; // глюонов на карте сразу; радиус глюона
const TG_SZR = 1.1, TG_SZN = 3, TG_SZT = 1.5, TG_SZO = 45, TG_CAPS = 3, TG_CAPR = 2, TG_REDO = 3; // области покупок: радиус, сколько сразу, пауза между ними, сколько ждёт за кадром, прежде чем уступить место другой, с; запас сдвигов и перемоток; сколько раз учебная нить придёт снова
const TG_COL = 28; // мест больше — на телефоне они в три столбца, а не в два
const TG_DEAD = 1.8, TG_TELL = 4; // ходов нет: через сколько остаток уходит сам; слова закрытого клубка не чаще
/** клубки по порядку. L — слои, они разматываются по очереди (у последнего слоёв нет: всё смотано в одни нити, knit): t — белых троек, p — пар кварк и антикварк, a — антикварков на антинити, hv — какие
 * тяжёлые встречаются, v — слой случаен (кварки вперемешку, троек больше или меньше, несколько лишних), R — из скольких нитей; R у клубка —
 * нитей рядом; ch — с какой главы открыт; fin — вызов; give — что в нём нового; side — в стороне, без стрелки
 * @type {{ ch: number, R: number, L: any[], fin?: string, give?: string[], side?: boolean, last?: boolean, small?: boolean }[]} */
const TG = [
  { ch: 1, R: 1, L: ['one', 'pair', { t: 8, p: 3 }] },
  { ch: 2, R: 1, L: ['swap', { t: 11, p: 5 }] },
  { ch: 2, R: 3, L: [{ t: 22, p: 7, v: 2 }], give: ['link'] },
  { ch: 2, R: 3, L: [{ t: 24, p: 6, v: 1 }], fin: 'order' },
  { ch: 4, R: 3, L: [{ t: 14, p: 5, hv: 'sc', v: 1, R: [2, 3, 4] }, { t: 16, p: 5, hv: 'scb', v: 1, R: [3, 4] }], give: ['gen2', 'gen3'] },
  { ch: 4, R: 3, L: [{ t: 25, p: 5, hv: 'scb', v: 1, R: [3, 4] }], fin: 'rare' },
  { ch: 5, R: 3, L: [{ t: 20, p: 2, a: 15, hv: 'sc', v: 1 }, { t: 12, p: 5, hv: 'scb', v: 1, R: [2, 3, 4] }], give: ['anti'] },
  { ch: 5, R: 3, L: [{ t: 21, p: 3, a: 18, hv: 'scb', v: 1 }], fin: 'zoo' },
  { ch: 6, R: 3, L: [{ t: 10, p: 7, hv: 'scb', v: 1 }, { t: 12, p: 4, hv: 'scb', v: 1, R: [3, 4] }, { t: 16, p: 0, a: 18, hv: 'scb', v: 1 }], give: ['warm'], last: true },
  { ch: 2.5, R: 3, L: [{ t: 15, p: 5, v: 1 }], side: true },
  { ch: 4.5, R: 3, L: [{ t: 16, p: 4, hv: 'scb', v: 1 }], side: true },
  { ch: 5.5, R: 3, L: [{ t: 15, p: 0, a: 12, hv: 'scb', v: 1 }], side: true },
];
/** маленькие клубки ради ✦ (автор 27.12: «нужно больше простых клубков, чтоб фармить знания»): собраны из готовых троек, без вызова и антинити;
 * need — номер клубка, после которого такой встречается @type {{ need: number, R: number, t: number[], p: number[], hv?: string }[]} */
const TG_SM = [
  { need: 0, R: 1, t: [3, 5], p: [1, 2] },
  { need: 1, R: 1, t: [2, 3], p: [3, 4] },
  { need: 2, R: 3, t: [5, 7], p: [1, 3] },
  { need: 4, R: 3, t: [5, 7], p: [1, 2], hv: 'sc' },
];
const TG_HV = /** @type {Record<string, number>} */ ({ s: .17, c: .1, b: .09 }); // доля тяжёлых среди кварков слоя
const TG_CHN = 5, TG_NEED = /** @type {Record<string, number>} */ ({ order: 6, rare: 30, zoo: 6 }); // глав; нормы вызовов: меньше — не пройден, ни ✦, ни очков (урок 336)
/** номер главы на экране: внутренние 4–6 показываются как 3–5 @param {number} ch */
const thN = ch => Math.max(1, Math.floor(ch) - (ch >= 4 ? 1 : 0));
/** главы: по внутренним номерам живут правила нити (Thread). Своей главы 3 нет: «Связь нитей» ушла в главу 2 (урок 249) @type {Record<number, { n: string, line: string, fin?: string, need?: number }>} */
const TG_CH = {
  1: { n: 'Клубки', line: 'Кварки слиплись в клубки из нитей. Подлети к клубку, и он размотается. Проведи линию через три соседних кварка разных цветов: белая частица слетит с нити и займёт место рядом.' },
  2: { n: 'Глюоны', line: 'Погаси антикварк кварком того же цвета: получится пион, а он оставит глюон. Глюон меняет местами цвета двух соседей, и тройку можно сложить самому.' },
  2.5: { n: 'Заказ', line: `Собирай то, что заказано: протон или нейтрон. У тебя ${TH_TURNS} ходов, обмен цветом тоже ход.`, fin: 'order', need: TG_NEED.order },
  4: { n: 'Поколения', line: 'Дальше в клубках попадаются тяжёлые кварки. Им подходят кварки любой формы, нужны только три разных цвета. Цифра у кварка показывает, через сколько ходов он распадётся.' },
  4.5: { n: 'Редкие', line: `Очки дают тяжёлые кварки в белых тройках: [s] 1, [c] 2, [b] 3. У тебя ${TH_TURNS} ходов.`, fin: 'rare', need: TG_NEED.rare },
  5: { n: 'Антинить', line: 'В следующий клубок вплетена нить из антикварков. После каждого твоего хода она меняет их местами, чтобы вышли три разных цвета подряд. Такая тройка дрожит и через два хода сожжёт два твоих нуклона. Гаси дрожащие кварками того же цвета.' },
  5.5: { n: 'Зоопарк', line: `Очки дают пион 1, гексакварк 2, тетракварк 3, пентакварк 4. Повтор того же вида на очко дешевле, собирай разные. У тебя ${TH_TURNS} ходов.`, fin: 'zoo', need: TG_NEED.zoo },
  6: { n: 'Холод', line: 'Остался последний клубок, самый большой. В нём всё, что ты не распутал, и маленькие клубки с карты слетятся туда же. Вселенная остывает, и концы нитей застывают. Гаси антикварки: пионы оставят тепло, а им ты растопишь застывшее.' },
};
/** покупки на карте навсегда: имя, что даёт, цены (сколько цен, столько раз и купишь), цвет @type {Record<string, { n: string, ab: string, c: number[], col: RGB, ic: string }>} */
const TG_SZ = {
  gx: { n: 'Запас глюонов', ab: 'поместится на два больше', c: [150, 400], col: [255, 222, 120], ic: 'g' },
  rw: { n: 'Перемотка', ab: 'перемотка в каждом новом клубке', c: [250], col: [215, 195, 255], ic: '↻' },
  sh: { n: 'Сдвиг', ab: 'сдвиг в каждом новом клубке', c: [120, 250], col: [150, 215, 255], ic: '↔' },
  hv: { n: 'Долгая жизнь', ab: 'тяжёлые кварки распадаются на ход позже', c: [300, 500], col: [255, 170, 110], ic: '⬢' },
  eye: { n: 'Зоркость', ab: 'стрелки покажут клубки в стороне', c: [250], col: [150, 240, 185], ic: '◎' },
};

const Tangle = Object.create(Thread, Object.getOwnPropertyDescriptors(/** @type {any} */ ({
  controls: 'Лететь кругом, а в клубке вести линию через кварки',
  gest() { return this.cur >= 0 ? Thread.gest.call(this) : { obj: '', empty: isTouch() ? 'палец ведёт круг' : 'курсор ведёт круг' }; },

  enter(prev) {
    Thread.enter.call(this, prev);
    const L = torL(this), src = this.fly.length ? this.fly : Array.from({ length: 16 }, (_, i) => ({ col: i % 3, fl: 'ud'[i % 2], x: P.x, y: P.y, t: 0, a: i * TAU / 16 + rnd(-.2, .2) }));
    Object.assign(this, { tg: [], cur: -1, shut: 0, v: { x: 0, y: 0 }, zs: [], zT: 0, zN: {}, gls: [], glT: 0, eye: false, btn: [], offer: false, tellT: 0, from: null, cr: null, extra: [], capts: [], capAt: {}, smT: 0, poor: 0, less: [0, 0, 0], flk: 0 });
    this.cap.s = TG_CAPS; this.cap.r = TG_CAPR; this.fly = src;
    const far = (x, y, d) => this.tg.every(T => Math.hypot(torD(T.x - x, L), torD(T.y - y, L)) > d);
    TG.forEach((S, i) => {
      let x = P.x, y = P.y; const A = i && !S.side ? this.tg[i - 1] : null;
      if (!i) { const s = Math.random() < .5 ? -1 : 1; if (this.tall()) { x += rnd(-1.5, 1.5); y += s * TG_NEAR; } else { x += s * TG_NEAR; y += rnd(-1.5, 1.5); } }
      else for (let n = 0; n < 300; n++) { // стрелкой — цепочка, в стороне — где свободно
        const a = Math.random() * TAU, d = rnd(TG_GAP[0], TG_GAP[1]), k = 1 - n / 300; x = A ? A.x + Math.cos(a) * d : P.x + rnd(-L / 2, L / 2); y = A ? A.y + Math.sin(a) * d : P.y + rnd(-L / 2, L / 2);
        if (far(x, y, TG_FAR * k) && Math.hypot(torD(x - P.x, L), torD(y - P.y, L)) > TG_FAR * k) break;
      }
      this.tg.push(this.mkT(i, S, x, y));
    });
    this.ownIn(); for (const T of this.tg) T.n = this.want(T);
  },
  mkT(i, S, x, y) {
    const T = { i, S, x, y, a: Math.random() * TAU, op: 0, lay: /** @type {any[]} */ ([]), bd: null, seen: false, done: false, out: false, lost: 0, sk: 0, redo: 0, n: 0, sd: Math.random() * 9, sp: 0, rot: Math.random() * TAU, ex: 0, cl: 0, t: 0, fl: null, ate: false, late: /** @type {any[]} */ ([]), n0: 0 };
    T.lay = S.L.map((l, j) => this.mkLayer(l, S, this.odd(T, l, j))); return T;
  },
  /** лишние кварки случайного клубка: пары им здесь нет. Недостающие цвета лежат в последнем клубке, поэтому во всём уровне цветов поровну.
   * @param {any} T @param {any} l @param {number} j @returns {number[]} сколько каждого цвета добавить в слой */
  odd(T, l, j) {
    const v = [0, 0, 0]; if (T.S.last) return j ? v : this.less; if (!l.v || j || T.S.side) return v;
    const c = Math.random() * 3 | 0, d = (c + 1 + (Math.random() * 2 | 0)) % 3; T.sk = Math.max(l.v > 1 ? l.v : 0, Math.random() * (TG_SK + 1) | 0);
    for (let i = 0; i < T.sk; i++) v[Math.random() < .7 ? c : d]++; const m = Math.max(...v); v.forEach((n, i) => { this.less[i] += m - n; }); return v;
  },
  /** маленькие клубки: за распутанным приходит новый, недалеко от круга, но за кадром. С главы «Антинить» новых нет: что осталось, слетится в
   * последний клубок, и карту можно успеть разобрать @param {number} dt */
  tickSm(dt) {
    if (this.chap < 2 || this.chap >= 5 || this.doneAt !== null || (this.smT -= dt) > 0 || this.tg.filter(T => T.S.small && !T.done).length >= TG_SMN) return;
    const L = torL(this), N = this.tg.filter(T => T.S.small).length, A = TG_SM.filter(o => this.tg[o.need].done), o = N < A.length ? A[A.length - 1 - N] : pick(A), n = a => a[0] + (Math.random() * (a[1] - a[0] + 1) | 0);
    let x = P.x, y = P.y; for (let i = 0; i < 80; i++) {
      const a = Math.random() * TAU, d = rnd(TG_SMD[0], TG_SMD[1]), k = 1 - i / 160; x = P.x + Math.cos(a) * d; y = P.y + Math.sin(a) * d;
      if (this.tg.every(T => Math.hypot(torD(T.x - x, L), torD(T.y - y, L)) > (T.done ? 5 : 8) * k) && this.zs.every(z => Math.hypot(torD(z.x - x, L), torD(z.y - y, L)) > 4 * k)) break;
    }
    const T = this.mkT(this.tg.length, { ch: 2, R: o.R, L: [{ t: n(o.t), p: n(o.p), hv: o.hv }], side: true, small: true }, x, y); T.n = this.want(T); this.tg.push(T); this.smT = N < TG_SMN ? .2 : TG_SMT;
  },
  /** клубок, в котором круг сейчас, или null */
  T() { return this.cur >= 0 ? this.tg[this.cur] : null; },
  /** следующий клубок по порядку: к нему ведёт стрелка */
  next() { return this.tg.find(T => !T.S.side && !T.done) || null; },
  last() { return this.tg.find(T => T.S.last); },
  /** открыт ли клубок: по порядку — следующий, в стороне — с его главы @param {any} T */
  opened(T) { return !T.done && (T.S.side ? this.chap >= T.S.ch : T === this.next()); },
  /** все кварки клубка: на нитях, в мотках и в слоях, что ещё не размотаны @param {any} T */
  all(T) { const B = T.i === this.cur ? this.bd : T.bd; return [...(B ? B.rows.flatMap(r => [...r.q, ...r.L, ...r.R]) : []), ...T.lay.flat(2), ...T.late]; },
  /** сколько кварков в клубке @param {any} T */
  count(T) { const B = T.i === this.cur ? this.bd : T.bd; let n = T.late.length + (T.S.last ? this.extra.length : 0); for (const l of T.lay) for (const r of l) n += r.length; if (B) for (const r of B.rows) n += r.q.length + r.L.length + r.R.length; return n; },
  /** кварков без антикварков, по цветам @param {any[]} Q @returns {number[]} */
  net(Q) { const n = [0, 0, 0]; for (const q of Q) n[q.col] += q.anti ? -1 : 1; return n; },
  /** сколько белых выйдет из того, что осталось @param {any} T */
  want(T) { return Math.max(0, Math.min(...this.net(this.all(T)))); },
  /** можно ли ещё что-то собрать на этих нитях, или остались одни лишние */
  hope() { const Q = this.bd ? this.bd.rows.flatMap(r => [...r.q, ...r.L, ...r.R]) : []; return Math.min(...this.net(Q)) > 0 || Q.some(a => a.anti && Q.some(q => !q.anti && q.col === a.col)); },
  rad(T) { return .7 + .13 * Math.sqrt(this.count(T)); },

  // ---------- из чего клубок: кварки, слои, нити ----------
  /** слой: нити из кварков. Простой сложен из готовых троек, случайный (v) — вперемешку @param {any} l @param {any} S @param {number[]} [odd] лишние кварки по цветам */
  mkLayer(l, S, odd = [0, 0, 0]) {
    const mk = o => ({ col: o.col, fl: o.fl, anti: !!o.anti });
    if (l === 'one') return this.gen(1, 6, ['udd', 'uud']).map(r => r.map(mk));
    if (l === 'pair') { for (let i = 0; ; i++) { const r = this.gen(1, 3, ['uud', 'π']); if (i > 40 || r[0][0].anti !== r[0][r[0].length - 1].anti || !this.moves([{ off: -2, q: r[0] }]).some(m => m.length === 3)) return r.map(x => x.map(mk)); } }
    if (l === 'swap') { const r = this.swapRow(); if (r) return [r.map(mk)]; l = { t: 2, p: 1 }; }
    if (l.v) l = { ...l, t: Math.round(l.t * rnd(1 - TG_VAR, 1 + TG_VAR)), p: l.p && Math.max(2, l.p + Math.round(rnd(-2, 2))) };
    const Q = []; const fl = () => pick(['u', 'd']); odd.forEach((n, col) => { for (let i = 0; i < n; i++) Q.push({ col, fl: fl(), anti: false }); });
    for (let i = 0; i < l.t; i++) this.shuf([...pick(['uud', 'udd'])]).forEach((f, c) => Q.push({ col: c, fl: f, anti: false }));
    for (let i = 0; i < l.p; i++) { const col = i % 3; Q.push({ col, fl: fl(), anti: false }, { col, fl: fl(), anti: true }); }
    const A = []; for (let i = 0; i < (l.a || 0); i++) { Q.push({ col: i % 3, fl: fl(), anti: false }); A.push({ col: i % 3, fl: fl(), anti: true }); } // антинить: против каждого её антикварка есть кварк
    if (A.length && l.v) for (const f of S.last ? 'bcs' : S.fin || S.side ? 'cs' : '') { let n = Math.max(1, Math.round(A.length * TH_AH[f].p)); for (const q of this.shuf(A)) if (n > 0 && !TH_AH[q.fl]) { q.fl = f; n--; } } // большие антикварки: после того, как игрок узнал антинить
    for (const f of l.hv || '') { let n = Math.max(2, Math.round(l.t * 3 * TG_HV[f] * this.gk[f])); for (const q of this.shuf(Q)) if (n > 0 && !q.anti && !TH_HV[q.fl]) { q.fl = f; n--; } }
    return this.wind(Q, l.R ? pick(l.R) : S.R, A, !!l.v);
  },
  /** спасённые в «Частицах» кварки — среди кварков клубков: на место такого же цвета, поэтому собрать всё по-прежнему можно */
  ownIn() {
    const Q = this.shuf(this.tg.flatMap(T => T.lay.flatMap((rows, j) => T.i < 2 && !j ? [] : rows.flat()))).filter(q => !q.anti && !TH_HV[q.fl]);
    for (const h of this.pool) { const q = Q.find(q => !q.own && q.col === h.col); if (q) { q.own = true; if (!TH_HV[h.fl]) q.fl = h.fl; } }
    this.pool = [];
  },
  /** смотать кварки в R нитей так, чтобы их можно было собрать: тройка или пара вставляется целиком в случайное место; из нескольких
   * попыток — та, где нет рядов одного цвета и ходы видны сразу @param {any[]} Q @param {number} R @param {any[]} [A] антинить
   * @param {boolean} [mix] вперемешку: готовых троек нет, нити разной длины */
  wind(Q, R, A = [], mix = false) {
    let best = null, bv = -1e9; const n = Q.length; R = Math.min(R, Math.max(1, Math.ceil(n / 5)));
    for (let t = 0; t < (mix ? 5 : 14); t++) {
      const C = [0, 1, 2].map(c => this.shuf(Q.filter(q => !q.anti && q.col === c))), S = [];
      for (const a of Q.filter(q => q.anti)) { const q = C[a.col].pop(); S.push(q ? Math.random() < .5 ? [a, q] : [q, a] : [a]); }
      while (C.every(c => c.length)) { const m = C.map(c => c.pop()); if (m.every(q => q.fl === m[0].fl)) { const i = C[0].findIndex(q => q.fl !== m[0].fl); if (i >= 0) { const o = C[0][i]; C[0][i] = m[0]; m[0] = o; } } S.push(this.shuf(m)); }
      const W = this.shuf(S).concat(this.shuf(C.flat()).map(q => [q])), rows = Array.from({ length: R }, () => /** @type {any[]} */ ([])), len = rows.map(() => rnd(1 - TG_LEN, 1 + TG_LEN));
      if (mix) for (const q of this.shuf(W.flat())) rows.map((r, k) => ({ r, v: (r.length + 1) / len[k] })).sort((x, y) => x.v - y.v)[0].r.push(q);
      else for (const c of W) { const r = this.shuf(rows).sort((x, y) => x.length - y.length)[0]; r.splice(Math.random() * (r.length + 1) | 0, 0, ...c); }
      const B = rows.map(r => this.row(r)), m = this.moves(B), v = Math.min(3, m.filter(x => x.length === 3).length) * 2 + Math.min(2, m.length) - rows.reduce((s, r) => s + Math.max(0, this.runTop({ q: r }) - TH_RUN[0] + 1) * 4, 0);
      if (v > bv) { bv = v; best = rows; }
    }
    if (A.length) { const r = { q: this.shuf(A) }; this.anCalm(r); best.push(r.q); }
    return best;
  },
  /** нить доски из ряда кварков: середина видна, остальное в мотках @param {any[]} q */
  row(q) {
    const n = q.length, s = Math.max(0, Math.floor((n - TG_WIN) / 2)), w = q.slice(s, s + TG_WIN);
    return { off: n >= TG_WIN ? -TG_WIN / 2 : -Math.floor(n / 2), sh: 0, L: q.slice(0, s), R: q.slice(s + TG_WIN).reverse(), anti: n > 0 && q.every(o => o.anti), q: w };
  },
  /** размотать нити клубка T из ряда рядов @param {any} T @param {any[][]} rows */
  spread(T, rows) {
    this.bd = { n: TG_WIN, h: .5, t: 0, rows: rows.filter(r => r.length).map(r => this.row(r)) };
    for (const r of this.bd.rows) for (const q of [...r.q, ...r.L, ...r.R]) { q.t = 0; q.life = this.lifeOf(q.fl); q.ice = 0; q.run = 0; q.hop = null; q.was = null; q.sw = false; }
    this.fromBall(T); this.anRdy = []; this.anT = 0; this.pw = []; this.deadT = 0; this.anNo = -1; Sfx.play('fresh');
  },
  /** кварки выходят из клубка @param {any} T */
  fromBall(T) {
    this.lay(); const R = this.rad(T) * .8;
    // концы нитей уходят первыми, середина держится за клубок дольше всех
    this.bd.rows.forEach((r, k) => { const m = (r.q.length - 1) / 2; r.q.forEach((q, i) => { q.ba = k * 2.1 + (i - m) * .55; q.br = R; q.gd = m > 0 ? .45 * (1 - Math.abs(i - m) / m) : 0; q.gz = TG_OPEN; q.t = 0; q.x = T.x + Math.cos(q.ba) * R; q.y = T.y + Math.sin(q.ba) * R; }); });
    this.lock = TG_OPEN; this.path = []; this.tip = null; this.tipK = null; this.idle = 0; this.offer = false; this.lk = null;
  },
  /** долить нить из мотков, пока видно меньше TG_WIN; застывший конец моток не пускает @param {any} r */
  fit(r) {
    const b = TG_WIN / 2; if (!r.L.length && !r.R.length) return r;
    for (;;) {
      const q = r.q, l = r.L.length && !(q[0] && q[0].ice), e = r.R.length && !(q.length && q[q.length - 1].ice); if (q.length >= TG_WIN || !l && !e) break;
      if (e && (r.off + q.length < b || !l)) q.push(r.R.pop()); else { q.unshift(r.L.pop()); r.off--; }
    }
    r.off = clamp(r.off, -b, b - r.q.length); return r;
  },
  /** как у «Нити», но нить доливается из мотков: подсказка и перебор видят то же, что будет на доске @param {any[]} rows @param {any[]} cells */
  without(rows, cells) {
    return Thread.without.call(this, rows, cells).map((r, k) => r === rows[k] || !r.L ? r : this.fit({ ...r, L: [...r.L], R: [...r.R] }));
  },
  feed(k) {
    const r = this.bd.rows[k], b = TG_WIN / 2; if (!r) return; r.q = [...r.q];
    if (r.L.length || r.R.length) { while (r.off < -b) { r.L.push(r.q.shift()); r.off++; } while (r.off + r.q.length > b) r.R.push(r.q.pop()); } else r.off = clamp(r.off, -b - TG_OVER, b + TG_OVER - r.q.length);
    this.fit(r);
  },
  take(m, k) { // пион сперва греет конец, и нить доливается из мотка: места кварков линии берём заново
    for (const c of m) { const r = this.bd.rows[c.k], i = r ? r.q.indexOf(c.q) : -1; if (i >= 0) { c.i = i; c.x = r.off + i; } }
    Thread.take.call(this, m, k);
  },
  left() { return this.bd ? this.bd.rows.reduce((s, r) => s + r.q.length + r.L.length + r.R.length, 0) : 0; },
  /** сдвинуть нить можно, пока с той стороны есть моток, а короткую — на TG_OVER мест за край @param {any} r @param {number} d */
  canShift(r, d) { const b = TG_WIN / 2 + TG_OVER; return r.L.length || r.R.length ? (d > 0 ? r.L : r.R).length > 0 : r.off + d >= -b && r.off + d + r.q.length <= b; },
  knobs() { return Thread.knobs.call(this).filter(([k, d]) => this.canShift(this.bd.rows[k], d)); },
  shift(k, d) { const r = this.bd && this.bd.rows[k]; return !!r && this.canShift(r, d) && Thread.shift.call(this, k, d); },
  // ход для подсказки: короткий остаток — перебором до чистого, длинный — как на бесконечной нити
  best(rows) { const n = rows.reduce((s, r) => s + r.q.length + (r.L ? r.L.length + r.R.length : 0), 0); return n <= 24 && !this.fin && this.solve(rows, 300) || Thread.best.call(this, rows); },

  // ---------- вошёл, вышел, распутал ----------
  /** @param {number} i */
  goIn(i) {
    const T = this.tg[i], first = !T.seen; this.cur = i; T.seen = true; this.shut = 0; this.v.x = this.v.y = 0; this.fly = []; Sfx.play('grab'); fxRing(T.x, T.y, .4, [255, 235, 215], this.rad(T) * 3, .7);
    for (const k of first && T.S.give || []) this.buys.add(k);
    if (first && !T.S.small) this.gain();
    if (T.bd) { this.bd = T.bd; T.bd = null; this.fromBall(T); } else if (first && T.S.last) { if (!this.flock(T)) this.knit(T); } else this.unroll(T);
    if (first && (T.S.give || []).includes('link')) Note.how(this.mid(), 'Несколько нитей', 'Здесь нити лежат рядом. Тройку можно собрать и вдоль нити, и поперёк, и наискосок, лишь бы линия была прямой.', 2.4, () => !this.st.cross);
  },
  /** купленное навсегда приходит в каждый новый клубок */
  gain() { this.sh = Math.min(this.cap.s, this.sh + (this.zN.sh || 0)); this.rp = Math.min(this.cap.r, this.rp + (this.zN.rw || 0)); },
  lifeOf(fl) { const l = Thread.lifeOf.call(this, fl); return l ? l + (this.zN.hv || 0) : l; },
  /** кварк ещё на клубке: едет по кругу вместе с ним, пока до него не дошла очередь @param {number} dt */
  tickBall(dt) { const T = this.T(); if (!T || !this.bd) return; for (const r of this.bd.rows) for (const q of r.q) if (q.gd > 0) { q.gd -= dt; const a = q.ba + T.rot, R = q.br * (1 - .5 * T.op); q.x = T.x + Math.cos(a) * R; q.y = T.y + Math.sin(a) * R; } },
  /** следующий слой клубка @param {any} T */
  unroll(T) { this.spread(T, T.lay.shift()); },
  /** последний клубок — одни и те же нити с длинными мотками, без слоёв: новый слой выглядел началом уровня заново (автор 29.12). В него
   * ложится всё неразобранное (extra), а антинить ждёт внутри и выходит, когда кварков останется TG_LATE @param {any} T */
  knit(T) {
    const an = r => r.length > 0 && r.every(q => q.anti), L = T.lay.flat(); T.late = L.filter(an).flat();
    const Q = [...L.filter(r => !an(r)).flat(), ...this.extra].map(o => ({ col: o.col, fl: o.fl, anti: !!o.anti, own: !!o.own })); this.extra = [];
    T.lay = [this.wind(Q, T.S.R, [], true)]; T.n = this.want(T); this.unroll(T); T.n0 = this.left();
  },
  /** антинить выходит из последнего клубка @param {any} T */
  antiIn(T) {
    const r0 = { q: this.shuf(T.late) }; T.late = []; this.anCalm(r0); const r = this.row(r0.q), B = this.bd; B.rows.push(r); this.anRdy = []; this.anNo = -1; this.lk = null; this.tip = null; this.path = []; this.lay(0);
    for (const q of [...r.q, ...r.L, ...r.R]) { q.t = 0; q.life = 0; q.ice = 0; q.run = 0; q.hop = null; q.was = null; q.x = T.x; q.y = T.y; q.gz = TG_OPEN; }
    this.lock = TG_OPEN; this.float(T.x, T.y - 1.4, 'из клубка вышла антинить', [255, 160, 220], 18); Sfx.play('fresh');
  },
  /** маленькие клубки, что остались на карте, слетаются в последний, и он растёт (автор 29.12: «если не распутаны маленькие ненужные клубки,
   * то в вызове замерзания они все придут и увеличат пул») @param {any} T @returns {boolean} есть ли кому лететь */
  flock(T) {
    const L = torL(this), D = viewRadius() * 1.3, S = this.tg.filter(o => o.S.small && !o.done).map(o => ({ o, dx: torD(o.x - T.x, L), dy: torD(o.y - T.y, L) })).sort((a, b) => Math.hypot(a.dx, a.dy) - Math.hypot(b.dx, b.dy));
    S.forEach(({ o, dx, dy }, i) => { const d = Math.hypot(dx, dy) || 1, k = Math.min(1, D / d); o.fl = { dx: dx * k, dy: dy * k, t: -i * TG_FLK[1] - .3 }; }); // издалека — от края кадра, чтобы полёт было видно
    this.flk = S.length; if (S.length) Note.show(T, 'Клубки слетаются', 'Маленькие клубки, которые остались на карте, слетелись в последний. Теперь кварков в нём больше.', .3);
    return S.length > 0;
  },
  tickFlock(dt) {
    const T = this.T(); if (!this.flk || !T) return; let n = 0;
    for (const o of this.tg) {
      const f = o.fl; if (!f) continue; n++; const u = clamp((f.t += dt) / TG_FLK[0], 0, 1), e = 1 - u * u; o.x = T.x + f.dx * e; o.y = T.y + f.dy * e; if (u < 1) continue;
      const Q = this.all(o); this.extra.push(...Q.map(q => ({ col: q.col, fl: q.fl, anti: !!q.anti, own: !!q.own }))); Object.assign(o, { fl: null, done: true, ate: true, op: 1, bd: null, lay: [] });
      T.cl = .6; fxRing(T.x, T.y, this.rad(T), GOLD, this.rad(T) + 1.6, .5); Sfx.play('catch', 2); this.float(T.x + rnd(-1, 1), T.y - this.rad(T) - .4, `+${Q.length}`, [255, 215, 170], 20);
    }
    if (!n) { this.flk = 0; this.knit(T); }
  },
  /** вылететь: клубок сматывается, как был */
  goOut() {
    const T = this.T(); if (!T || this.shut > 0 || this.fin || !this.bd) return;
    T.bd = this.bd; this.bd = null; T.out = true; this.cur = -1; this.path = []; this.tip = null; this.pw = []; this.offer = false; Note.cut(); Sfx.play('snap');
  },
  /** клубок кончился */
  finish() {
    const T = this.T(); if (!T) return; T.done = true; T.bd = null; this.bd = null; this.path = []; this.tip = null; this.shut = TG_SHUT;
    const ok = T.lost <= T.sk, v = T.S.small ? ok ? TG_SMK : 0 : (ok ? TG_CLEAN : 0) + (T.S.side ? TG_SIDE : 0); this.kn += v; if (ok) { this.st.clean++; this.st.big++; } this.st.tg = (this.st.tg || 0) + 1;
    if (T.S.side && !T.S.small) this.float(T.x, T.y - 1, `к ядрам +${TG_HANDS} нуклона`, [160, 235, 190], 18);
    this.float(T.x, T.y, ok ? `Клубок дочиста +${v} ✦` : v ? `Клубок распутан +${v} ✦` : 'Клубок распутан', GOLD, 20); fxRing(T.x, T.y, .5, [255, 255, 255], viewRadius() * .7, 1); Sfx.play('goal');
  },
  /** неразобранные кварки улетают в последний клубок, и он растёт; из самого последнего деться некуда: они ложатся в моток
   * @param {any[]} Q */
  toLast(Q) {
    const E = this.last(), C = this.T(), L = torL(this); if (!E || !Q.length) return;
    for (const q of Q) {
      const o = { col: q.col, fl: q.fl, anti: !!q.anti, own: !!q.own, x: q.x, y: q.y }, dx = torD(E.x - q.x, L), dy = torD(E.y - q.y, L), a = Math.atan2(dy, dx) + rnd(-.25, .25), v = rnd(8, 13);
      if (C === E) { const r = this.bd && this.bd.rows.filter(r => !r.anti).sort((x, y) => x.L.length + x.R.length - y.L.length - y.R.length)[0]; if (r && !o.anti) { r.R.unshift({ ...o, life: this.lifeOf(o.fl), t: 0 }); continue; } }
      else if (C) C.lost++;
      this.extra.push(o); this.away.push({ ...q, run: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0 });
    }
    this.lk = null;
  },
  /** обрывок в один-два кварка цепляется к концу соседней нити, у которой кончился моток: иначе последние кварки лежали бы на разных нитях
   * и ни в какую линию не сошлись */
  stub() {
    const B = this.bd; if (!B || B.rows.length < 2 || this.path.length || this.mrg.length || this.lock > 0) return;
    const o = r => !r.anti && !r.L.length && !r.R.length && !r.q.some(q => q.ice), k = B.rows.findIndex(r => o(r) && r.q.length && r.q.length <= TG_STUB); if (k < 0) return;
    const j = [k - 1, k + 1, k - 2, k + 2].find(j => { const r = B.rows[j]; return r && !r.anti && (!r.L.length || !r.R.length) && r.q.length > 0 && r.q.length + B.rows[k].q.length <= TG_WIN; }); if (j === undefined) return;
    const s = B.rows[k].q, r = B.rows[j], end = r.L.length || !r.R.length && r.off + r.q.length <= -r.off; r.q = end ? [...r.q, ...s] : [...s, ...r.q]; if (!end) r.off -= s.length;
    for (const q of s) q.gz = .5; B.rows = B.rows.filter((_, i) => i !== k); this.feed(B.rows.indexOf(r)); this.lay(0); this.lk = null; this.tip = null; this.tipK = null; this.anRdy = []; this.lock = Math.max(this.lock, .4); Sfx.play('snap');
  },
  /** есть ли на своих нитях лёд */
  iced() { return !!this.bd && this.bd.rows.some(r => !r.anti && r.q.some(q => q.ice)); },
  /** перемотка со льдом: застывшие остаются застывшими на своих местах, живые меняются местами между собой и с мотками, и нить короче не
   * становится и не длиннее (автор 29.12: «при перемотке охлаждённые теряются, и выглядит как будто сброс и облегчение»)
   * @returns {boolean} вышел ли ход */
  redeal() {
    const R = this.bd.rows.filter(r => !r.anti), F = R.flatMap(r => [...r.q.filter(q => !q.ice), ...r.L, ...r.R]); let best = null, bv = 0;
    const put = L => { let n = 0; for (const r of R) { r.q = r.q.map(q => q.ice ? q : L[n++]); r.L = r.L.map(() => L[n++]); r.R = r.R.map(() => L[n++]); } };
    for (let t = 0; t < 14; t++) { const L = this.shuf(F); put(L); const m = this.plays(this.bd.rows), v = m.length ? 9 + Math.min(3, m.filter(x => x.length === 3).length) * 2 - R.reduce((s, r) => s + Math.max(0, this.runTop(r) - TH_RUN[0] + 1) * 4, 0) : 0; if (m.length && (!best || v > bv)) { bv = v; best = L; } }
    put(best || F); this.lk = null; if (!best) return false;
    for (const r of R) { for (const q of r.q) if (!q.ice) q.gz = .7; for (const q of [...r.L, ...r.R]) q.life = this.lifeOf(q.fl); } this.lay(0); this.lock = .7; this.path = []; this.tip = null; this.idle = 0; this.deadT = 0; Sfx.play('fresh'); return true;
  },
  /** ни ходов, ни тепла: застывший конец обламывается вместе с кварками, и моток за ним снова пускает новые. Берётся конец, за которым
   * есть моток, из них — короче лёд @returns {boolean} */
  crack() {
    const E = /** @type {any[]} */ ([]); this.bd.rows.forEach((r, k) => { if (!r.anti) for (const s of [-1, 1]) { const q = s < 0 ? r.q : [...r.q].reverse(); let n = 0; while (q[n] && q[n].ice) n++; if (n) E.push({ r, k, s, n, c: (s < 0 ? r.L : r.R).length ? 0 : 1 }); } });
    const e = E.sort((a, b) => a.c - b.c || a.n - b.n)[0]; if (!e) return false; const { r, k, s, n } = e, Q = s < 0 ? r.q.slice(0, n) : r.q.slice(-n), o = Q[Q.length >> 1];
    r.q = s < 0 ? r.q.slice(n) : r.q.slice(0, -n); if (s < 0) r.off += n; const tall = this.tall();
    for (const q of Q) { const v = rnd(2.5, 5); this.away.push({ ...q, run: 0, vx: (tall ? rnd(-2, 2) : s * v), vy: (tall ? s * v : rnd(-2, 2)), t: 0 }); fxFlash(q.x, q.y, this.u * .7, [200, 235, 255], .5); }
    const T = this.T(); T.lost += n; this.st.lost += n; this.st.crack = (this.st.crack || 0) + 1; this.float(o.x, o.y - this.u, `лёд обломился: −${n}`, [190, 225, 255], 18); Sfx.play('snap'); Sfx.play('annih');
    Note.show({ x: o.x, y: o.y }, 'Лёд обломился', 'Ходов не было, и тепла тоже: застывший конец обломился, его кварки пропали. Копи тепло пионов и прогревай концы заранее.', .3);
    this.feed(k); this.lk = null; this.tip = null; this.path = []; this.idle = 0; this.deadT = 0; this.lock = .5; this.lay(0); return true;
  },
  /** перемотать: те же кварки ложатся по-новому @param {any} T @param {string} txt */
  rewind(T, txt) {
    if (this.iced()) { this.redeal(); this.st.rew = (this.st.rew || 0) + 1; this.float(T.x, T.y - 1.4, 'живые кварки легли по-новому, лёд остался', [215, 195, 255], 17); return; }
    const Q = this.bd.rows.flatMap(r => [...r.q, ...r.L, ...r.R]), an = this.bd.rows.some(r => r.anti), A = an ? Q.filter(q => q.anti) : [];
    if (T.S.last && this.extra.length) { Q.push(...this.extra.filter(q => !an || !q.anti)); A.push(...this.extra.filter(q => an && q.anti)); this.extra = []; }
    this.spread(T, this.wind(Q.filter(q => !A.includes(q)), T.S.R, A)); this.st.rew = (this.st.rew || 0) + 1; this.float(T.x, T.y - 1.4, txt, [215, 195, 255], 17);
  },
  // доска кончилась: clean — вся белая. Иначе перемотка, если есть; учебная нить приходит снова; прочее уходит в последний клубок
  endBoard(clean) {
    const T = this.T(); if (!T || !this.bd) return; this.path = []; this.tip = null; this.offer = false; this.deadT = 0;
    if (!clean) {
      if (this.fin) { this.rewind(T, 'нити легли по-новому'); return; }
      if (T.S.last && this.iced()) { if (this.rp > 0 && this.redeal()) { this.rp--; this.float(T.x, T.y - 1.4, 'перемотка: живые кварки легли по-новому, лёд остался', [215, 195, 255], 17); return; } if (this.crack()) return; }
      const hope = this.hope(); if (this.rp > 0 && hope) { this.rp--; this.rewind(T, 'перемотка: нити легли по-новому'); return; }
      if (T.i === 1 && !this.st.sw3 && T.redo < TG_REDO) { const r = this.swapRow(); if (r) { T.redo++; this.spread(T, [r.map(o => ({ ...o, anti: !!o.anti }))]); this.float(T.x, T.y - 1.4, 'попробуй ещё раз: нить легла по-новому', [215, 195, 255], 17); return; } }
      if (T.S.last) { if (hope && this.bd.rows.some(r => !r.anti && r.q.length) && T.redo++ < 40) { this.rewind(T, 'нити легли по-новому'); return; } this.antiEnd(); }
      else { const Q = this.bd.rows.flatMap(r => [...r.q, ...r.L, ...r.R]); this.st.torn++; this.st.lost += Q.length; this.toLast(Q); this.float(T.x, T.y + 1.4, T.lost <= T.sk ? 'лишние улетели в последний клубок: их пара там' : 'остаток улетел в последний клубок', [200, 210, 240], 17); Sfx.play('snap'); }
    }
    if (T.lay.length) { if (clean) this.float(T.x, T.y - 1.4, 'слой распутан, под ним ещё', [160, 235, 190], 16); this.unroll(T); return; }
    if (T.S.last && this.extra.length) { this.knit(T); return; }
    this.finish();
  },
  /** в последнем клубке остались одни антикварки: они складываются в антинуклоны */
  antiEnd() {
    const C = [0, 1, 2].map(c => this.bd.rows.flatMap(r => [...r.q, ...r.L, ...r.R]).filter(q => q.anti && q.col === c)); this.bd.rows = [];
    while (C.every(c => c.length)) { const q = C.map(c => c.pop()); this.mrg.push({ q, k: 'anti', t: 0, x: q[1].x, y: q[1].y }); }
  },
  endW() { return Thread.endW.call(this) + (this.fin && this.tall() ? 2.2 : 0); }, // на телефоне плашка вызова встаёт над кнопками
  pools() { const z = this.cur < 0 && this.zs.some(z => z.out < 0 && Math.hypot(P.x - z.x, P.y - z.y) < this.hr + TG_SZR + 2); // у покупки запасы не ложатся на её подпись
    return this.doneAt !== null || z ? [] : Thread.pools.call(this); },
  tickGive() { if (this.chap >= 5 && !this.has('exo') && this.st.am >= TH_AM && this.bd && this.lock <= 0 && !this.mrg.length && !this.path.length && !Cine.on && !Spot.on) this.exoIn(); },
  /** три антикварка с антинити погашены: линия стала длиннее */
  exoIn() {
    this.buys.add('exo'); Sfx.play('upgrade'); this.tip = null; this.idle = 0; this.float(this.C.x, this.C.y - 1.5, '✺ Экзотика', GOLD, 18); fxRing(this.C.x, this.C.y, .5, GOLD, viewRadius() * .6, 1.2);
    Note.how({ x: this.C.x, y: this.C.y }, 'Экзотика', 'Линию можно вести до шести кварков, и после третьего она поворачивает. Отпусти, когда у линии появится имя частицы.', 2.6);
  },
  tickRuns(dt) { const T = this.T(); if (T && T.i > 1 && !T.S.small) Thread.tickRuns.call(this, dt); },
  /** шесть одного цвета: ряд выбивает из нити, его кварки летят в последний клубок @param {any} r */
  burst(r) {
    const hot = r.q.filter(q => (q.run || 0) >= TH_RUN[1]), k = this.bd.rows.indexOf(r), o = hot[hot.length >> 1]; if (!o) return; const c = QCOL[o.col];
    this.st.boom = (this.st.boom || 0) + 1; fxFlash(o.x, o.y, this.u * 2.4, c, .8); fxRing(o.x, o.y, .2, c, this.u * 5, .8); Sfx.play('annih'); Sfx.play('snap');
    this.float(o.x, o.y - this.u, this.fin ? 'шесть одного цвета: их выбило, минус ход' : 'шесть одного цвета: их выбило из нити', [255, 170, 130], 17);
    if (this.fin) { this.fin.left--; this.fin.log.push(''); }
    this.bd.rows = this.without(this.bd.rows, hot.map(q => ({ k, i: r.q.indexOf(q), x: r.off + r.q.indexOf(q), q }))); this.bd.rows[k].hot = 0; this.toLast(hot); this.path = []; this.tip = null; this.idle = 0; this.lay(0);
  },
  anHit(t, x, y) { const n = this.away.length; Thread.anHit.call(this, t, x, y); const Q = this.away.splice(n); if (Q.length) this.toLast(Q); }, // выжженное не пропадает
  anTurn() { this.anT = -1e6; Thread.anTurn.call(this); }, // антинить конечна: новая не приходит
  anTxt() { return ''; },
  need(k) { return TG_NEED[k]; },
  endFin() {
    const F = this.fin, ok = Exam.grade(F.n, this.need(F.k)) > 0; Thread.endFin.call(this);
    if (ok && this.rp < this.cap.r) { this.rp++; this.float(this.C.x, this.C.y - 1.6, 'за вызов: +1 перемотка', [215, 195, 255], 17); }
  },
  float(x, y, t, ...a) { if (t.includes('✦') || !this.floats.some(f => f.txt === t && f.t < 1.5)) Thread.float.call(this, x, y, t, ...a); }, // одно и то же три раза подряд не пишем
  finOver() { const F = this.fin; return !!F && !this.mrg.length && (F.left <= 0 || !this.bd); },

  // ---------- белое: кольцо мест вокруг своего клубка ----------
  body(kind, m, fl) { const T = this.T() || this.from, w = Thread.body.call(this, kind, m, fl); w.tg = T ? T.i : 0; w.sl = -1; return w; },
  /** мест у клубка @param {any} T */
  slots(T) { return Math.max(T.n, ...this.white.filter(w => w.tg === T.i && w.sl >= 0).map(w => w.sl + 1), 0); },
  /** место i у клубка T: размотан — двумя дугами по сторонам нитей, смотан — кольцом вокруг @param {any} T @param {number} i @returns {[number, number, number]} x, y, шаг */
  spot(T, i) {
    const N = T.N || 1, M = Math.max(1, Math.ceil(N / 2)), s = i % 2 ? 1 : -1, m = s < 0 ? M : N >> 1, j = i >> 1, v = ((j % 2 ? 1 : -1) * Math.ceil(j / 2) - (m % 2 ? 0 : .5)) / (M / 2); // от середины к краям
    const R = this.rad(T) + .55, a = v * Math.PI / 2 + (s < 0 ? Math.PI : 0) + T.sp, cx = Math.cos(a) * R, cy = Math.sin(a) * R, cs = Math.PI * R / M; if (!(T.op > .001)) return [T.x + cx, T.y + cy, cs];
    const B = this.bd, u = this.u, rh = (B ? B.rows.length : T.S.R) / 2 * 1.3 + .6, [hw] = halfView(refZ()), tall = this.tall(); let ox = 0, oy = 0, os = 0;
    if (tall) { // телефон: столбцы слева, справа кнопки и плашка вызова
      const K = N > TG_COL ? 3 : 2, m = Math.ceil(N / K), j = Math.floor(i / K), g = .8 * u, c = Math.min(hw - .3 - g * (K - 1), (rh + .5) * u);
      ox = -c - (i % K) * g; os = 9.2 * u / m; oy = ((j % 2 ? 1 : -1) * Math.ceil(j / 2) - (m % 2 ? 0 : .5)) * os - .6 * u;
    }
    else { const b = v * .87, rx = Math.min(9.7 * u, hw - .45), ry = Math.max(3, rh * 1.35 + .5) * u; ox = s * Math.cos(b) * rx; oy = Math.sin(b) * ry; os = 1.74 * Math.sqrt((rx * .36) ** 2 + ry * ry) / M; }
    const k = smooth(0, 1, T.op); return [T.x + lerp(cx, ox, k), T.y + lerp(cy, oy, k), lerp(cs, os, k)];
  },
  tickSlots(dt) {
    for (const T of this.tg) {
      const on = T.i === this.cur && this.shut <= 0 && !this.flk, o = this.opened(T), near = o && this.cur < 0 && Math.hypot(torD(T.x - P.x, torL(this)), torD(T.y - P.y, torL(this))) < this.rad(T) + this.hr + 4.5, w = T.op;
      T.op = clamp(T.op + (on ? dt / TG_OPEN : -dt / .8), 0, 1); if (!on) T.sp += dt * .08; T.t += dt; T.cl = Math.max(0, T.cl - dt * 1.6); T.ex += ((near ? 1 : 0) - T.ex) * (1 - Math.exp(-dt * 4)); // ex — круг рядом, cl — закрытый сжался от касания
      T.rot += dt * (TG_SPIN * (o ? 1 + 1.8 * T.ex : .45) + (T.op > w ? TG_ROLL : T.op < w ? -TG_ROLL : 0));
      const L = this.white.filter(w => w.tg === T.i && !w.dead), used = new Set(); for (const w of L) if (w.sl < 0 || used.has(w.sl)) w.sl = -1; else used.add(w.sl);
      for (const w of L) if (w.sl < 0) { let i = 0; while (used.has(i)) i++; w.sl = i; used.add(i); }
      T.N = this.slots(T);
    }
  },
  home(w) {
    if (this.doneAt !== null) { const i = w.fi ??= this.white.indexOf(w), a = i * 2.4 + G.T * .15, r = .5 * Math.sqrt(i + 2); return { x: P.x + Math.cos(a) * r, y: P.y + Math.sin(a) * r }; } // конец: все слетаются к кругу
    const T = this.tg[w.tg ?? (this.T() || this.from || this.tg[0]).i]; if (!T) return { x: this.C.x, y: this.C.y };
    const [x, y] = this.spot(T, Math.max(0, w.sl ?? 0)); return { x, y };
  },
  drift(dt) {
    const L = torL(this), end = this.doneAt !== null;
    for (const w of this.white) {
      w.t += dt; if (w.kick > 0) w.kick -= dt; const h = this.home(w), ex = end ? torD(h.x - w.x, L) : h.x - w.x, ey = end ? torD(h.y - w.y, L) : h.y - w.y, k = w.kick > 0 || w.t < .35 ? 0 : end ? 9 : 22, d = Math.exp(-dt * (w.kick > 0 ? 1 : k ? end ? 4 : 8 : 2));
      w.vx = (w.vx + ex * k * dt) * d; w.vy = (w.vy + ey * k * dt) * d; w.x += w.vx * dt; w.y += w.vy * dt;
    }
  },
  tickAnti(dt) { // горят нуклоны только этого клубка: чужие далеко
    const A = this.white, i = this.cur >= 0 ? this.cur : this.from ? this.from.i : 0; this.white = A.filter(w => w.tg === i); Thread.tickAnti.call(this, dt); const B = this.white; this.white = A.filter(w => !w.dead && (w.tg !== i || B.includes(w)));
  },
  /** сколько нуклонов уйдёт в «Ядра»: главная цепочка даёт TH_HAND, каждый большой клубок в стороне — ещё TG_HANDS */
  hand() { return TH_HAND + TG_HANDS * this.tg.filter(T => T.S.side && !T.S.small && T.done).length; },
  // что получат «Ядра»: доля нейтронов сохраняется
  get groups() {
    const A = this.white.filter(w => !w.dead).map(w => ({ w, kind: w.kind === 'p' || w.kind === 'hyp' && w.fl.includes('u') || w.kind === 'delta' && w.fl[0] === 'u' ? 'p' : 'n' })), k = Math.min(1, this.hand() / Math.max(1, A.length)), g = new Map();
    for (const kind of ['p', 'n']) { const L = A.filter(o => o.kind === kind); for (const o of L.slice(0, Math.round(L.length * k))) g.set(o.w.id, { kind, m: [o.w] }); }
    return g;
  },

  // ---------- карта ----------
  wrap(L) {
    torWrap(this.tg, L, (T, dx, dy) => { for (const w of this.white) if (w.tg === T.i && this.doneAt === null) { w.x += dx; w.y += dy; } });
    for (const a of [this.zs, this.gls, this.floats]) torWrap(a, L); if (this.doneAt !== null) torWrap(this.white, L);
  },
  tickFly(dt) { // сцена входа: спасённые кварки разлетаются и слипаются в клубки
    const T = this.tg[0]; for (const o of this.fly) { const k = smooth(.7, 2.4, o.t += dt), v = 5.5 * (1 - k); if (o.a == null) o.a = Math.random() * TAU; o.x += Math.cos(o.a) * v * dt; o.y += Math.sin(o.a) * v * dt; if (k > 0) { o.x += (T.x - o.x) * k * 5 * dt; o.y += (T.y - o.y) * k * 5 * dt; } }
    this.fly = this.fly.filter(o => o.t < 3 && Math.hypot(o.x - T.x, o.y - T.y) > .6);
  },
  poolRow: true,
  poolXY() { const T = this.T(), o = this.gOff || 0; if (!T || !this.bd) return [P.x + o, P.y + this.hr + .9]; const d = ((this.bd.rows.length - 1) / 2 * 1.3 + 1.25) * this.u; return [this.C.x + o, this.C.y + (this.tall() ? 9.4 * this.u : d)]; },
  // нити стоят там, где лежал клубок, а круг отходит так, чтобы они встали посреди свободного места
  lay(k = 1) {
    const T = this.T(), B = this.bd, z = refZ(), tall = this.tall(), px = clamp(tall ? (G.H - 270) / (TG_WIN + 4.6) : (G.W - (isTouch() ? 150 : 90)) / (TG_WIN + 8), 20, 54); this.u = px / z;
    if (!T) { this.C.x = P.x; this.C.y = P.y; return; }
    this.C.x = T.x; this.C.y = T.y;
    const top = G.T - (G.taskAt ?? -9) < .5 ? G.taskY : 150, bot = G.H - 60, t0 = Math.min(top, G.H * .45), half = (B ? B.rows.length : T.S.R) * .65 * px, ord = !tall && this.fin && B ? t0 + ({ order: 120, rare: 62, zoo: 84 }[this.fin.k] || 0) + half + .6 * px : 0, low = tall ? Infinity : Math.max(bot - TH_LANE - half, t0 + half + 14);
    const sy = Math.max(Math.min((t0 + bot) / 2, low), ord), [wx, wy] = S2W((G.W - (isTouch() && !tall ? 60 : 0)) / 2, sy), q = { x: T.x - (wx - cam.x), y: T.y - (wy - cam.y) }; this.hold = this.hold || q; this.hold.x += (q.x - this.hold.x) * (k || .1); this.hold.y += (q.y - this.hold.y) * (k || .1);
    if (B) B.rows.forEach((r, k) => { r.q.forEach((q, i) => { [q.gx, q.gy] = this.at(k, r.off + i); }); for (const [s, L] of /** @type {[number, any[]][]} */ ([[-1, r.L], [1, r.R]])) if (L.length) { const [x, y] = this.coilAt(k, r, s); for (const q of L) { q.x = x; q.y = y; q.t = 0; } } });
  },
  /** моток на конце нити k: s −1 — начало, 1 — конец @param {number} k @param {any} r @param {number} s @returns {[number, number]} */
  coilAt(k, r, s) { return this.at(k, s < 0 ? r.off - 2.15 : r.off + r.q.length + 1.15); },
  tickMap(dt) {
    const T = this.T(), L = torL(this);
    if (T) { // в клубке: круг стоит, камера у нитей
      if (this.shut > 0 && (this.shut -= dt) <= 0) { this.from = T; this.cur = -1; this.hold = null; }
      else if (this.hold) { const k = 1 - Math.exp(-dt * 5); P.x += (this.hold.x - P.x) * k; P.y += (this.hold.y - P.y) * k; }
      return;
    }
    this.hold = null; P.vx = this.v.x; P.vy = this.v.y; if (this.doneAt === null) steer(P, TG_V, 5, dt); else { P.vx *= Math.exp(-dt * 3); P.vy *= Math.exp(-dt * 3); }
    this.v.x = P.vx; this.v.y = P.vy; P.x += P.vx * dt; P.y += P.vy * dt; this.tellT -= dt;
    const D = o => Math.hypot(torD(o.x - P.x, L), torD(o.y - P.y, L)); if (this.doneAt !== null) return;
    for (const T of this.tg) {
      if (T.done) continue; const d = D(T), R = this.rad(T); if (T.out && d > R + this.hr + .8) T.out = false;
      if (T.out || d > R + .2) continue;
      if (this.opened(T) && this.banner > .5 && !this.fin && !Cine.on) { this.goIn(T.i); return; }
      if (!this.opened(T) && this.tellT <= 0) { this.tellT = TG_TELL; T.cl = 1; Sfx.play('fizzle'); this.float(T.x, T.y - R, 'этот клубок пока слишком плотный', [200, 205, 225], 15); }
    }
    // глюоны на карте
    if (this.swapOn && this.gls.length < TG_GLN && (this.glT -= dt) <= 0) { const [x, y] = torPos(1, false, L); this.gls.push({ x, y, t: 0, a: Math.random() * TAU }); this.glT = .3; }
    for (const g of this.gls) { g.t += dt; g.a += rnd(-2, 2) * dt; g.x += Math.cos(g.a) * .5 * dt; g.y += Math.sin(g.a) * .5 * dt;
      if (D(g) > this.hr + TG_GLR) { g.in = false; continue; }
      if (this.gl < this.cap.g) { this.gl++; this.glPop = .6; g.dead = true; this.glT = 6; Sfx.play('pop'); fxRing(g.x, g.y, .2, [255, 222, 120], 2, .5); this.float(g.x, g.y - .6, '+1 глюон', [255, 222, 120], 16); }
      else if (!g.in) { g.in = true; this.float(g.x, g.y - .6, 'запас глюонов полон', [255, 222, 120], 14); } }
    this.gls = this.gls.filter(g => !g.dead);
    this.poor -= dt; this.tickSm(dt); this.tickZs(dt, D, L);
  },
  /** что можно купить сейчас */
  avail() {
    const o = []; if (!this.swapOn || this.chap < 2) return o; const more = k => (this.zN[k] || 0) < TG_SZ[k].c.length; if (this.cap.g < TH_GMAX) o.push('gx'); if (more('rw')) o.push('rw');
    if (this.st.shifts && more('sh')) o.push('sh'); if (this.has('gen3') && more('hv')) o.push('hv'); if (!this.eye && this.tg.some(T => T.S.side && this.opened(T))) o.push('eye'); return o;
  },
  price(k) { const c = TG_SZ[k].c, n = this.zN[k] || 0; return c[Math.min(n, c.length - 1)]; },
  tickZs(dt, D, L) {
    const A = this.avail(), T = this.next();
    for (const z of this.zs) { z.t += dt; if (z.no > 0) z.no -= dt; if (z.out >= 0) { if ((z.out += dt) > .45) z.dead = true; continue; } if (!A.includes(z.k) || z.t > TG_SZO && A.length > this.zs.length && !onScreen(...W2S(z.x, z.y), 80)) { z.out = 0; z.t = 0; continue; }
      if (Particles.hexIn(torD(P.x - z.x, L), torD(P.y - z.y, L), TG_SZR + .35)) { if (this.bal() >= z.c) this.take2(z); else if (!z.in) { z.in = true; z.no = .5; this.poor = TG_POOR; Sfx.play('fizzle'); this.float(z.x, z.y - TG_SZR, `не хватает ${z.c - this.bal()} ✦`, [255, 170, 150], 16); } } else z.in = false; }
    this.zs = this.zs.filter(z => !z.dead); if ((this.zT -= dt) > 0 || this.zs.length >= TG_SZN) return;
    const k = this.shuf(A.filter(k => !this.zs.some(z => z.k === k)))[0]; if (!k) return; this.zT = TG_SZT;
    let x = 0, y = 0; // первая — у дороги к следующему клубку, прочие — где придётся
    for (let n = 0; n < 60; n++) {
      if (!this.zs.length && T && D(T) > 9) { const s = rnd(.35, .7), dx = torD(T.x - P.x, L), dy = torD(T.y - P.y, L), d = Math.hypot(dx, dy), w = rnd(2.5, 4) * (Math.random() < .5 ? -1 : 1); x = P.x + dx * s - dy / d * w; y = P.y + dy * s + dx / d * w; } else [x, y] = torPos(1, false, L);
      if (this.tg.every(o => Math.hypot(torD(o.x - x, L), torD(o.y - y, L)) > this.rad(o) + 2.6) && this.zs.every(o => Math.hypot(torD(o.x - x, L), torD(o.y - y, L)) > 5) && Math.hypot(x - P.x, y - P.y) > 4) break;
    }
    this.zs.push({ k, c: this.price(k), x, y, t: 0, out: -1, no: 0, in: false });
  },
  take2(z) {
    this.spent += z.c; this.zN[z.k] = (this.zN[z.k] || 0) + 1; z.out = 0; z.got = true; this.zT = 6; Sfx.play('upgrade'); fxRing(z.x, z.y, .3, TG_SZ[z.k].col, 4, .8);
    if (z.k === 'gx') { this.cap.g = Math.min(TH_GMAX, this.cap.g + 2); this.glPop = .6; } if (z.k === 'rw') this.rp = Math.min(this.cap.r, this.rp + 1); if (z.k === 'sh') this.sh = Math.min(this.cap.s, this.sh + 1); if (z.k === 'eye') this.eye = true;
    this.float(z.x, z.y - TG_SZR, z.k === 'gx' ? `глюонов теперь помещается ${this.cap.g}` : z.k === 'rw' ? 'перемотка теперь ждёт в каждом клубке' : z.k === 'sh' ? 'сдвиг теперь ждёт в каждом клубке' : z.k === 'hv' ? 'тяжёлые живут на ход дольше' : 'клубки в стороне теперь со стрелкой', GOLD, 17);
  },

  // ---------- главы и шаги ----------
  tickChapter() {
    this.pend = false; if (this.doneAt !== null || this.advanced || G.prev || this.banner < .5 || this.fin) return;
    const c0 = TG_CH[this.chap], T = this.T();
    if (c0 && c0.fin && this.fins[c0.fin] === undefined) { this.lock = Math.max(this.lock, .15); if (Exam.ready(this.chap)) this.startFin(c0.fin); return; }
    const ch = this.chapOf(), C = TG_CH[ch], n0 = Math.floor(this.chap), was = this.chap && Math.floor(ch) > n0 ? `Глава ${thN(n0)} «${TG_CH[n0].n}»` : '', go = ch > this.chap && !this.mrg.length && this.shut <= 0;
    if (go && C.fin && !(T && T.S.fin === C.fin)) return;
    if (go) chapPraise(this, ch, was); this.pend = go;
    if (!Beat.held('chap', go, this.chap === 0 || C.fin ? 0 : 1.2)) return;
    this.chap = ch; this.pend = false; Known.add('chap:t' + ch); G.taught.push(learntK('chap:t' + ch));
    chapCine(thN(ch), TG_CHN, C.fin ? ` · ${TG_CH[Math.floor(ch)].n}` : '', C, C.fin ? 'tg.' + C.fin : null, was);
  },
  steps() {
    const m = this.made, f = this.fins, F = this.fin, st = this.st, G9 = this.tg, d = i => !!(G9[i] && G9[i].done), T = this.T(), all = m.p + m.n + m.delta, run = k => !!F && F.k === k, pr = Object.values(m).reduce((x, y) => x + y, 0); // pr — собирает и гасит: игрок не застрял
    const how = 'зажми кварк, проведи линию через два соседних и отпусти. Все три цвета должны быть разными: ими помечены и точки, одна, две или три', fl = 'лети по стрелке. Влетишь кругом в клубок, и он размотается';
    const un = (i, h) => T && T.i === i ? h : fl, fin = (i, k) => ({ t: 'Влететь в клубок с вызовом', h: fl, s: 'клубок с вызовом', d: !!(G9[i] && G9[i].seen), pr, ch: Math.floor(TG[i].fin === 'order' ? 2 : TG[i].fin === 'rare' ? 4 : 5), k });
    const small = G9.some(o => o.S.small && !o.done);
    const rest = (i, ch) => ({ t: 'Распутать, что осталось', h: un(i, 'вызов позади. Собери в белое остальные кварки этого клубка'), s: 'остаток клубка', d: d(i), pr, ch });
    return [
      { t: 'Влететь в клубок', h: isTouch() ? 'держи палец там, куда лететь. Влетишь кругом в клубок, и он размотается' : 'круг летит за курсором. Влети им в клубок, и он размотается', s: 'клубок', d: !!(G9[0] && G9[0].seen), ch: 1 },
      { t: 'Собрать белое из трёх соседей', h: how, hx: `${how}. Пока ты ведёшь линию, рядом с ней написано, что получится`, p: [Math.min(all, 2), 2], s: 'белое', d: all > 1 || d(0), ch: 1 },
      { t: 'Погасить антикварк', h: 'антикварк полый. Зажми соседний кварк того же цвета, проведи к антикварку линию и отпусти', hx: 'через полый антикварк линию не провести. Зажми соседний кварк того же цвета, проведи линию на антикварк и отпусти: оба исчезнут', s: 'антикварк', d: (st.meson || 0) > 0 || d(0), ch: 1, want: 'pi' },
      { t: 'Распутать клубок до конца', h: un(0, 'собери в белое все кварки. Новые приходят из мотков на концах нити'), hx: 'нить стягивается, и соседи меняются. Думай, какие кварки сойдутся после хода', s: 'первый клубок', d: d(0), pr, ch: 1 },
      { t: 'Получить глюон', h: un(1, 'погаси антикварк кварком того же цвета: получится пион, а распадаясь, он оставит глюон'), hx: 'зажми кварк, проведи линию к соседнему антикварку того же цвета и отпусти. Пион оставит глюон', s: 'глюон', d: st.glu > 0 || d(1), ch: 2, want: 'pi' },
      { t: 'Обменом сложить тройку', h: un(1, this.glAv() > 0 ? 'проведи линию от кварка к соседу другого цвета: они обменяются цветами. Потом собери тройку' : 'запас глюонов пуст. Погаси антикварк, и пион оставит глюон'), hx: 'обмен тратит один глюон и меняет цвета двух соседей. Найди пару, после которой рядом окажутся красный, зелёный и синий', s: 'обмен', d: st.sw3 > 0 || d(1), ch: 2, want: 'sw' },
      { t: 'Распутать второй клубок', h: un(1, 'чем меньше кварков останется, тем проще будет последний клубок'), s: 'второй клубок', d: d(1), pr, ch: 2 },
      { t: 'Три в ряд через нити', h: un(2, 'проведи прямую линию через три нити, поперёк или наискосок'), hx: 'зажми кварк на крайней нити и веди линию через среднюю на третью, прямо или наискосок', s: 'связь', d: st.cross > 0 || d(2), ch: 2, want: 'x' },
      { t: 'Распутать клубок из трёх нитей', h: un(2, 'собирай тройки вдоль, поперёк и наискосок, пока нити не кончатся'), s: 'три нити', d: d(2), pr, ch: 2 },
      fin(3, 'order'),
      { k: 'Заказ', wait: run('order'), t: 'Заказ', h: 'собирай ту частицу, которая заказана сейчас. Порядок кварков не важен. Любая другая тройка тратит ход впустую', hx: 'что собрать, написано на плашке «ЗАКАЗ», порядок кварков любой. Нужной тройки нет: обменяй цвета соседей', s: 'заказ', d: f.order !== undefined, ch: 2.5, ex: 'tg.order' },
      rest(3, 2.5),
      { t: 'Собрать две тройки с тяжёлым кварком', h: un(4, 'возьми в тройку ▲ [s] или ■ [c]. Форма остальных не важна, важны разные цвета'), hx: 'тяжёлому подходят любые кварки других цветов. ▲ [s] даёт сдвиг нити, а ■ [c] сам гасит антикварки рядом. Цифра показывает, сколько ходов ему осталось', p: [Math.min(m.hyp || 0, 2), 2], s: 'гипероны', d: (m.hyp || 0) >= 2 || d(4), ch: 4, want: 'hv' },
      { t: 'Собрать тройку с ⬢ [b]', h: un(4, 'тройка с ⬢ [b] сама гасит антикварки на нити и собирает ещё одну тройку. Живёт [b] четыре хода'), hx: 'кварк [b] подходит к любым двум других цветов. Не видишь его здесь: он ждёт в следующем слое клубка', s: 'тройка с b', d: st.hb > 0 || d(4), ch: 4, want: 'b' },
      { t: 'Распутать клубок с тяжёлыми', h: un(4, 'собери остальное, пока тяжёлые не распались'), s: 'тяжёлый клубок', d: d(4), pr, ch: 4 },
      fin(5, 'rare'),
      { k: 'Редкие', wait: run('rare'), t: 'Редкие', h: 'кварк [s] даёт 1 очко, [c] 2 очка, [b] 3 очка. Бери их в тройки, пока они не распались', hx: 'в тройку можно взять даже три тяжёлых. Нет нужного цвета: обменяй соседей или сдвинь нить', s: 'редкие', d: f.rare !== undefined, ch: 4.5, ex: 'tg.rare' },
      rest(5, 4.5),
      { t: 'Погасить три антикварка с антинити', h: un(6, 'проведи линию от своего кварка к антикварку того же цвета и отпусти, и оба погаснут'), hx: 'веди линию от своего кварка к антикварку того же цвета, можно и через другие нити. Первой гаси дрожащую тройку: она вот-вот сложится', p: [Math.min(st.am, TH_AM), TH_AM], s: 'антинить', d: st.am >= TH_AM || d(6), ch: 5, want: 'am' },
      { t: 'Собрать экзотику', h: un(6, 'веди линию дальше трёх: 6 кварков, по два каждого цвета, или 2 кварка и 2 антикварка тех же цветов'), hx: 'после третьего кварка линия идёт дальше и поворачивает. Отпусти, когда у неё появится имя частицы. Проще всего 6 кварков, по два каждого цвета', s: 'экзотика', d: (st.tetra || 0) + (st.penta || 0) + (st.hexa || 0) > 0 || d(6), ch: 5, want: 'exo' },
      { t: 'Распутать клубок с антинитью', h: un(6, 'антикварки, которые ты не погасишь, сложатся в антинуклоны и сожгут часть белого'), s: 'клубок с антинитью', d: d(6), pr, ch: 5 },
      fin(7, 'zoo'),
      { k: 'Зоопарк', wait: run('zoo'), t: 'Зоопарк', h: 'собирай разные частицы: каждая следующая того же вида приносит на одно очко меньше', hx: 'больше всего дают пентакварк и тетракварк: начинай линию у антинити. Нет антикварков рядом: собери 6 своих кварков', s: 'зоопарк', d: f.zoo !== undefined, ch: 5.5, ex: 'tg.zoo' },
      rest(7, 5.5),
      { t: 'Растопить четыре застывших кварка', h: T && T.i === 8 ? this.ht > 0 ? 'тепло в запасе. Кликни по застывшему кварку, и растает всё вокруг него, три на три' : 'погаси антикварк: пион оставит тепло в запасе у нити' : small ? 'лети по стрелке в последний клубок. Маленькие с карты слетятся туда же и сделают его больше, так что можно сперва распутать их' : fl, hx: 'застывший кварк не взять в линию, и новые за ним не придут. Погаси антикварк соседом того же цвета, и пион оставит тепло. Потом кликни по застывшему кварку', p: [Math.min(st.thaw || 0, TH_THAWN), TH_THAWN], s: 'тепло', d: (st.thaw || 0) >= TH_THAWN || d(8), ch: 6, want: 'pi' },
      { t: 'Распутать последний клубок', h: un(8, 'в нём все кварки, что остались. Запри их в протоны и нейтроны'), s: 'последний клубок', d: d(8), pr, ch: 6, last: true, on: true },
    ];
  },
  spotOk() { return !this.advanced && this.lock <= 0 && this.shut <= 0 && this.banner > 5.6; },

  // ---------- ввод и подсказки ----------
  input() {
    if (this.cur < 0 || !this.bd) { mouse.clicked = false; mouse.cancel = false; this.hov = null; this.path = []; return; }
    if (mouse.clicked) { const b = this.btn.find(b => Math.abs(mouse.x - b.x) < b.w / 2 && Math.abs(mouse.y - b.y) < b.h / 2); if (b) { mouse.clicked = false; mouse.down = false; if (b.k === 'out') this.goOut(); else this.endBoard(false); return; } }
    Thread.input.call(this);
  },
  teach(dt) {
    this.res = null; const T = this.T();
    if (this.st.glu > 0 && this.swapOn && !T && this.gls.some(g => g.t > .5)) { const g = this.gls.find(g => onScreen(...W2S(g.x, g.y), -40)); if (g) Note.how(g, 'Глюон на карте', 'Пролети через глюон, и он ляжет в запас. За ним можно слетать и посреди клубка.', .9, () => !g.dead && this.cur < 0); }
    if (!T) { const s = this.tg.find(o => o.S.small && !o.done && onScreen(...W2S(o.x, o.y), -50)); if (s) Note.how(s, 'Маленький клубок', 'Распутать его просто, и он приносит ✦ на покупки. Что останется на карте, в конце слетится в последний клубок и сделает его больше.', 1.8, () => !s.done && this.cur < 0); }
    if (!T && this.zs.length) { const z = this.zs.find(z => z.out < 0 && onScreen(...W2S(z.x, z.y), -60)); if (z) Note.how(z, 'Покупка', 'Влети кругом в шестиугольник: хватает ✦, и покупка твоя. Такие места разбросаны по всей карте.', 1.6, () => z.out < 0 && this.cur < 0); }
    if (!this.bd || this.lock > 0 || this.mrg.length) return;
    const R = this.bd.rows, mv = () => this.look().mv, no = this.stuck(), res = this.res = no ? this.rescue() : null, alive = q => () => !!this.bd && this.bd.rows.some(r => r.q.includes(q));
    const m0 = Spot.had('Белое') ? null : mv().find(m => m.length === 3);
    if (m0) Note.how(m0[1].q, 'Белое', 'Зажми кварк, проведи линию через два соседних других цветов и отпусти: белая частица слетит с нити.', 1.2, this.after('turns'));
    const O = R.filter(r => !r.anti).flatMap(r => r.q), aq = Spot.had('Белое') && !Spot.had('Антикварк') && O.find(q => q.anti);
    if (aq) Note.how(aq, 'Антикварк', 'Антикварк полый, и линия через него не идёт. Зажми соседний кварк того же цвета, проведи к антикварку линию и отпусти: оба погаснут.', 1.2, alive(aq));
    const kc = R.findIndex(r => r.L.length + r.R.length > 0); if (kc >= 0 && Spot.had('Антикварк')) { const r = R[kc], [x, y] = this.coilAt(kc, r, r.R.length ? 1 : -1); Note.show({ x, y }, 'Моток', 'Остаток нити лежит в мотках на концах. Соберёшь тройку, и оттуда придут новые кварки. Мотки кончатся, и клубок распутан.', .9); }
    if (this.made.p + this.made.n > 1) { const [x, y] = this.spot(T, 0); Note.show({ x, y }, 'Места для белого', 'Каждая белая частица встаёт на своё место рядом с клубком. Заполнишь все, и клубок распутан дочиста.', 1); }
    if (this.st.glu > 0) Note.show(this.gp, 'Глюон', `Пион оставил глюон. Он лежит в запасе у нити и один раз поменяет цвета двух соседей. ${this.cap.g < 2 ? 'Помещается только один' : `Помещается до ${this.cap.g}`}.`, 1);
    if (this.st.glu > 0 && Spot.had('Глюон') && res && res.k === 'sw' && res.p) Note.how(res.p[0].q, 'Обмен цветом', 'Тройки нет, но её можно сделать. Проведи линию между двумя кварками в золотых кольцах и отпусти: глюон поменяет их цвета местами.', 1.1, this.after('swaps'));
    if (this.rp > 0) Note.show(this.gp, 'Перемотка', 'У тебя есть перемотка. Когда ходов не останется, нити этого клубка сами лягут по-новому.', 1);
    const hq = O.find(q => q.fl === 's' || q.fl === 'c'), bq0 = O.find(q => q.fl === 'b');
    if (hq) Note.show(hq, 'Странный кварк', 'Кварки второго поколения: странный ▲ [s] и очарованный ■ [c]. Им подходит любая форма, и за тройку с ними больше ✦.', 1, alive(hq));
    if (bq0) Note.show(bq0, 'Прелестный кварк', 'Прелестный кварк ⬢ [b], самый тяжёлый на нити. Белая тройка с ним сама гасит антикварки на одной из нитей. Цифра показывает, сколько ходов он ещё проживёт.', 1, alive(bq0));
    if (this.sh > 0) { const kb = this.knobs()[0]; const [x, y] = kb ? [kb[2], kb[3]] : this.at(0, R[0].off - 1); Note.how({ x, y }, 'Сдвиг', 'Кварк ▲ [s] принёс сдвиг. Кликни по стрелке у конца нити, и у её кварков появятся новые соседи. Ход это не тратит.', .8, this.after('shifts')); }
    const ka = this.antiRow(), a6 = ka >= 0 ? R[ka].q[R[ka].q.length >> 1] : null;
    if (a6) Note.show(a6, 'Антинить', 'Вся эта нить из антикварков, и ей нужна тройка из трёх разных цветов. Нет готовой: она меняет антикварки местами. Тройка задрожит, а через два хода сожжёт твои нуклоны.', 1.4, alive(a6));
    if (a6 && Spot.had('Антинить') && this.st.am > 0 && !Spot.had('Пион через нити') && !Spot.on) {
      const f = mv().find(m => m.length === 2 && Math.abs(m[0].k - m[1].k) > 1), a = f && f.find(c => c.q.anti);
      if (a) Note.how(a.q, 'Пион через нити', 'Антинить можно гасить с любой нити. Зажми кварк, веди линию прямо поперёк до антикварка того же цвета и отпусти.', 1.2, alive(a.q));
    }
    const own = !Spot.had('Твой кварк') && this.nOwn && O.find(q => q.own); if (own) Note.how(own, 'Твой кварк', 'Кварк с золотым кольцом ты спас в «Частицах».\nБелая тройка с ним даёт два нуклона вместо одного.', 1.2, alive(own));
    const bq = Spot.had('Большой антикварк') || ka < 0 ? null : R[ka].q.find(q => TH_AH[q.fl] && !q.ice);
    if (bq) Note.how(bq, 'Большой антикварк', 'С ним антинуклон сожжёт больше, а ещё заденет твою нить: ▲ сдвинет её, ■ и ⬢ выжгут кварки. Гаси большие первыми: за них больше ✦.', 1.4, alive(bq));
    const hb = this.warmOn() && this.ht > 0 ? this.heatBest() : null; // тепло в запасе: что прогреть
    if (hb) Note.how(hb.c.q, 'Тепло пионов', 'Пион оставил тепло, оно лежит в запасе у нити. Кликни по застывшему кварку, и растает всё вокруг него, три на три. Ход это не тратит.', .9, this.after('warm'));
    this.tipW = hb && (this.st.warm < 1 || this.idle > 4 && hb.n > 2) ? hb.c : null;
    if (no && !res && !this.fin && !T.S.last && !this.hope()) Note.show({ scr: () => [0, 0, 0] }, 'Лишние кварки', 'В большом клубке цветов не поровну, и этим кваркам пары здесь нет. Они улетят в последний клубок: недостающие цвета лежат там.');
    this.dead(no, res, dt, T);
    if (!Talk.blocked()) this.idle += dt;
    if (res && res.k === 'sh' && res.d) this.tipK = res.d; else if (!this.fin || this.sh < 1) this.tipK = null; else if (!this.tipK && this.idle > 4) { const b = this.bestKnob(); this.tipK = b && this.canShift(R[b[0]], b[1]) ? b : null; }
    const exo = !no && !mv().length, lim = exo ? 3 : (this.fin ? 2 : 1) * (this.wantK() === 'sw' ? 5 : this.made.p + this.made.n < 3 ? 6 : TH_LEAD);
    if (!this.tip && this.idle > lim) { const s = this.wantMove(mv()) || this.best(R) || this.has('exo') && this.exoPath(); if (s) { this.tip = s.map(c => c.q); this.tipS = exo; } }
  },
  /** ходов нет: чем спасти, а нечем — слетать за глюоном или оставить остаток на потом @param {boolean} no @param {any} res @param {number} dt @param {any} T */
  dead(no, res, dt, T) {
    if (!no) { this.deadT = 0; this.offer = false; return; } const R = this.bd.rows;
    if (res) {
      this.deadT = 0; this.offer = false;
      if (res.k === 'sh' && res.d) { const [k, d] = res.d, [x, y] = this.at(k, d < 0 ? R[k].off - 1 : R[k].off + R[k].q.length); Note.how({ x, y }, 'Троек нет, но есть сдвиг', 'Кликни по стрелке в золотом кольце: нить сдвинется, и у её кварков появятся новые соседи.', .8, () => this.stuck() && this.sh > 0); }
      else if (res.k === 'wm') Note.how(res.c.q, 'Троек нет, но есть тепло', 'Кликни по застывшему кварку в рамке: всё вокруг него растает, и нить пойдёт дальше.', .8, () => this.stuck() && this.ht > 0);
      else if (res.k === 'sw' && res.p && res.m) Note.how(res.p[0].q, 'Троек нет, но есть глюон', `Проведи линию между двумя кварками в золотых кольцах: они обменяются цветами. ${res.m.length === 3 ? 'Рядом встанут три разных цвета, и эту тройку можно собрать.' : 'Рядом с антикварком встанет кварк его цвета, и его можно погасить.'}`, 1.1, () => this.stuck() && this.glAv() > 0);
      return;
    }
    this.deadT += dt; const F = this.fin;
    if (!F && !T.S.last && this.rp < 1 && this.swapOn && this.gls.length && this.canSwap() && this.gl < 1 && this.hope()) { // глюон с карты ещё может помочь: решает игрок
      this.offer = this.deadT > .8; if (this.offer) Note.how({ scr: () => [0, 0, 0] }, 'Ходов не осталось', 'Можно слетать на карту за глюоном и вернуться: клубок останется как есть. А можно оставить эти кварки на потом, и они улетят в последний клубок.', 0, () => !!this.bd && this.offer);
      return;
    }
    if (this.deadT <= TG_DEAD * (this.hope() ? 1 : .6)) return;
    if (F && this.rp > 0) this.rp--; else if (F) { F.left--; F.log.push(''); }
    this.endBoard(false);
  },

  // ---------- шаг ----------
  update(dt, act) {
    const run = act && G.started && !G.prev; if (this.hold && this.cur < 0) this.hold = null;
    Thread.update.call(this, dt, act);
    if (run) this.tickFlock(dt); this.tickBall(dt); this.stub();
    const T = this.T(); if (T && T.late.length && this.bd && this.lock <= 0 && !this.path.length && !this.mrg.length && this.left() <= T.n0 * TG_LATE) this.antiIn(T);
    if (this.bd && !this.path.length && !this.mrg.length && this.bd.rows.length > 1 && this.bd.rows.some(r => !r.q.length && !r.L.length && !r.R.length)) { this.bd.rows = this.bd.rows.filter(r => r.q.length || r.L.length || r.R.length); this.lk = null; this.tip = null; this.lay(0); } // нить кончилась: соседние сходятся
    if (this.lock <= 0 || this.cur >= 0 || this.banner > .5) this.tickMap(run ? dt : 0);
  },
  tally() {
    const { p, n } = this.np(), s = this.st, f = this.fins, M = this.tg.filter(T => T.done);
    return { name: 'Адроны', rows: [['⏱ уровень', fmtClock(this.doneAt ?? this.clock)], ['собрано: p⁺ · n⁰', `${p} · ${n}`], ['клубков', `${M.filter(T => !T.S.side).length} из ${TG.filter(S => !S.side).length}`], ['клубков в стороне', M.filter(T => T.S.side && !T.ate).length], ['дочиста', M.filter(T => T.lost <= T.sk && !T.ate).length], ['ходов', s.turns], ['обменов · сдвигов', `${s.swaps} · ${s.shifts}`], ['кварков в последний клубок', s.lost],
      ['«Заказ»', `${f.order ?? 0}/${TH_TURNS}`], ['«Редкие» · «Зоопарк»', `${f.rare ?? 0} · ${f.zoo ?? 0}`], ['пионы · экзотика', `${s.meson || 0} · ${(s.tetra || 0) + (s.penta || 0) + (s.hexa || 0)}`], ['нуклонов сгорело', s.burn || 0], ['твоих кварков в белом', `${s.own || 0} из ${this.nOwn}`]], stars: [] };
  },
  // чит: следующий клубок распутан
  cheat() {
    const T = this.T() && !this.T().done ? this.T() : this.next(); if (!T || this.fin) return; const n = this.want(T); if (!T.S.last) { const v = this.net(this.all(T)), m = Math.min(...v); v.forEach((c, col) => { for (let i = m; i < c; i++) this.extra.push({ col, fl: pick(['u', 'd']), anti: false }); }); } this.cur = T.i; this.bd = null; T.bd = null; T.lay = []; T.late = []; T.seen = true; for (const k of T.S.give || []) this.buys.add(k); if (T.i === 6) this.buys.add('exo');
    if (T.S.fin) this.fins[T.S.fin] ??= 0; for (let i = 0; i < n; i++) this.body('', { x: T.x, y: T.y }, i % 2 ? ['u', 'u', 'd'] : ['u', 'd', 'd']); this.made.p += n; this.made.n += n;
    if (T.i >= 1) { this.swapOn = true; this.gl = Math.max(this.gl, 1); this.st.glu = this.st.sw3 = 1; } if (T.i >= 4) { this.st.shifts = this.st.hb = 1; this.made.hyp = 2; } if (T.i >= 6) this.st.am = TH_AM; this.finish();
  },

  // ---------- рисование ----------
  /** клубок в объёме: n петель струны на шаре, шар вертится. Дальние нити тоньше и темнее, ближние поверх; кварки ползут вдоль струны, по ней
   * пробегают искры глюонов @param {number} x @param {number} y @param {number} R px @param {any[]} Q @param {number} sd @param {number} n петель
   * @param {number} al @param {number} rot поворот @param {boolean} [dim] закрыт @param {number[]} [pull] куда тянутся нити: x, y (единичный вектор × сила) */
  yarn(x, y, R, Q, sd, n, al, rot, dim = false, pull = [0, 0]) {
    if (R < 2 || al <= .01) return; const c0 = /** @type {RGB} */ (dim ? [120, 118, 140] : [255, 150, 110]), c1 = /** @type {RGB} */ (dim ? [150, 148, 170] : [255, 235, 215]), t = G.T * (dim ? .5 : 1) + sd * 3, N = R < 26 ? 28 : 60;
    const ty = Math.sin(rot * .37 + sd) * .6, cy = Math.cos(ty), sy = Math.sin(ty), cr = Math.cos(rot), sr = Math.sin(rot), W = Array.from({ length: n }, (_, j) => { const a = (j + .5) / n * Math.PI + sd, b = 2.4 * j + sd; return [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), 2 + j % 3, j * 1.9 + sd]; });
    const at = (j, s) => { // точка петли j: волна на экваторе, наклон петли, поворот шара, дыхание
      const [ca, sa, cb, sb, m, f] = W[j], a = s * TAU, h = .46 * Math.sin(m * a + f + t * .25), q = 1 / Math.sqrt(1 + h * h); let X = Math.cos(a) * q, Y = Math.sin(a) * q, Z = h * q;
      [Y, Z] = [Y * ca - Z * sa, Y * sa + Z * ca]; [X, Y] = [X * cb - Y * sb, X * sb + Y * cb]; [X, Z] = [X * cr + Z * sr, Z * cr - X * sr]; [Y, Z] = [Y * cy - Z * sy, Y * sy + Z * cy];
      const k = R * (1 + .05 * Math.sin(t * 1.7 + a) + .035 * Math.sin(5 * a + t * 3.1 + f)), e = Math.max(0, X * pull[0] + Y * pull[1]) ** 2 * R * .55; return [x + X * k + pull[0] * e, y + Y * k + pull[1] * e, Z];
    };
    if (!dim) glow(x, y, R * 1.7, c0, (.2 + .05 * Math.sin(t * 1.7)) * al); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const L = W.map((_, j) => Array.from({ length: N + 1 }, (_, i) => at(j, i / N))), m = Math.min(Q.length, 48), r = Math.max(2.6, Math.min(6.5, R * .13));
    const K = Array.from({ length: m }, (_, i) => ({ q: Q[Math.floor(i * Q.length / m)], p: at(i % n, (i / m + .013 * i + t * .012 * (i % n % 2 ? 1 : -1)) % 1) }));
    for (const front of [false, true]) {
      ctx.beginPath(); for (const l of L) { let on = false; for (let i = 1; i <= N; i++) { const a = l[i - 1], b = l[i]; if (a[2] + b[2] > 0 !== front) { on = false; continue; } if (!on) ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); on = true; } }
      if (front) { ctx.strokeStyle = rgb(c0, .2 * al); ctx.lineWidth = Math.max(3, R * .12); ctx.stroke(); } ctx.strokeStyle = rgb(front ? c1 : c0, (front ? dim ? .42 : .75 : dim ? .14 : .26) * al); ctx.lineWidth = front ? 1.7 : 1.1; ctx.stroke();
      if (!dim && front) for (let j = 0; j < n; j++) { const p = at(j, (t * .16 + j * .37) % 1); if (p[2] > 0) { glow(p[0], p[1], r * 1.7, [255, 225, 130], .8 * al * p[2]); ball(p[0], p[1], r * .4, [255, 245, 205], al * p[2]); } }
      for (const { q, p } of K) if (p[2] > 0 === front) { const d = .5 + .5 * p[2], c = QCOL[q.col]; quark(p[0], p[1], r * (.7 + .4 * d) * (TH_QR[q.fl] || 1), dim ? mixc(c, [110, 110, 130], .65) : mixc(c, [22, 10, 26], .5 * (1 - d)), q.fl, !!q.anti, al * (dim ? .3 + .35 * d : .5 + .5 * d)); }
    }
  },
  drawTg(T, al) {
    let [x, y] = W2S(T.x, T.y); const z = cam.z, R = this.rad(T) * z; if (!onScreen(x, y, R * 2.2 + 60) || T.done) return;
    const o = this.opened(T), a = al * (1 - smooth(.55, 1, T.op)); if (a <= .01) return; const Q = this.all(T).concat(T.S.last ? this.extra : []), [px, py] = W2S(P.x, P.y);
    if (!T.op) { x += Math.sin(G.T * .9 + T.sd) * .12 * z; y += Math.cos(G.T * .7 + T.sd * 2) * .12 * z; } if (T.cl > 0) x += Math.sin(G.T * 46) * 5 * T.cl; // лежит — покачивается, закрытый от касания дрожит
    const d = Math.max(R, Math.hypot(px - x, py - y)), e = this.cur < 0 ? T.ex : 0; // нити тянутся к кругу; он внутри — уже нет
    const k = (1 - .8 * smooth(0, 1, T.op)) * (1 - .16 * Math.sin(Math.PI * T.cl)) * (T.S.small ? popIn(Math.min(1, T.t * 2)) : 1); // разматывается — тает
    this.yarn(x, y, R * k, Q, T.sd, clamp(Math.round(Q.length / 14) + 1, 2, 6), a, T.rot, !o, [(px - x) / d * e, (py - y) / d * e]);
    if (o && !T.op && !T.fl && !(this.flk && T.S.last)) { const c = /** @type {RGB} */ (T.S.side ? [150, 240, 185] : GOLD); ctx.lineDashOffset = -G.T * 14; ring(x, y, R + 10 + 5 * Math.sin(G.T * 3), c, .5 * a, T.S.small ? 1.5 : 2, [8, 8]); ctx.lineDashOffset = 0; if (T.S.fin) tag('вызов', x, y - R - 26, 15, GOLD, a, 800); else if (T.S.small) tag('✦', x, y - R - 22, 15, c, .9 * a, 800); else if (T.S.side) tag(`к ядрам +${TG_HANDS}`, x, y - R - 26, 15, c, a, 800); }
  },
  drawHomes(al) {
    if (this.advanced || this.doneAt !== null) return; const z = cam.z;
    for (const T of this.tg) {
      if (!(T.op > 0 || T.done || T.seen)) continue; const [x, y] = W2S(T.x, T.y); if (!onScreen(x, y, 9.5 * this.u * z + 60)) continue;
      const has = new Set(this.white.filter(w => w.tg === T.i).map(w => w.sl)), a = T.done && T.i !== this.cur ? .16 : .42;
      for (let i = 0; i < T.N; i++) if (!has.has(i)) { const [wx, wy, s] = this.spot(T, i), [sx, sy] = W2S(wx, wy); ring(sx, sy, Math.min(.24, s * .36) * z, [210, 215, 240], a * al, 1.2); }
    }
  },
  drawW(w, al) {
    const z = cam.z, [x, y] = W2S(w.x, w.y); if (!onScreen(x, y, 40)) return; const T = this.tg[w.tg], s = T && w.sl >= 0 && this.doneAt === null ? this.spot(T, w.sl)[2] : .62, r = Math.min(.3, s * .46) * z * popIn(appear(w.t * 2)), c = w.c || (w.kind === 'delta' ? [255, 200, 130] : NP_C[w.kind]);
    glow(x, y, r * 1.8, c, .22 * al); ball(x, y, r * .8, mixc(c, [255, 255, 255], .25), .5 * al); ring(x, y, r, c, .8 * al, 2);
    if (r > 6) w.fl.forEach((f, i) => { const a = G.T * .7 + w.id + i * TAU / 3; quark(x + Math.cos(a) * r * .45, y + Math.sin(a) * r * .45, r * .2 * (TH_QR[f] || 1), mixc(QCOL[i], [255, 255, 255], .55), f, false, al); });
    if (w.t < 1.6) tag(w.kind === 'delta' ? `Δ ${w.dl}` : w.kind === 'hyp' ? this.hypSym([...w.fl]) : HSYM[w.kind], x, y - r - 10, 12, c, .9 * al * (1 - smooth(1, 1.6, w.t)), 800);
  },
  // струна нити: концы уходят в мотки, пока в них что-то есть
  drawStr(q, k, al) {
    const r = this.bd && this.bd.rows[k]; if (!r) return; const z = cam.z, u = this.u * z, tall = this.tall(), P2 = q.map(o => this.shakeAt(o)); if (!P2.length) return;
    const end = (s, p) => { if ((s < 0 ? r.L : r.R).length) return W2S(...this.coilAt(k, r, s)); return tall ? [p[0], p[1] + s * u * .7] : [p[0] + s * u * .7, p[1]]; }, pts = [end(-1, P2[0]), ...P2, end(1, P2[P2.length - 1])];
    for (let pass = 0; pass < 2; pass++) {
      ctx.beginPath(); pts.forEach(([x, y], i) => { if (!i) { ctx.moveTo(x, y); return; } const [x0, y0] = pts[i - 1]; for (let j = 1; j <= 6; j++) { const s = j / 6, w = Math.sin(s * TAU + G.T * 3 + i + k) * u * .05 * Math.sin(s * Math.PI); ctx.lineTo(lerp(x0, x, s) + (tall ? w : 0), lerp(y0, y, s) + (tall ? 0 : w)); } });
      ctx.strokeStyle = rgb(pass ? [255, 235, 215] : [255, 150, 110], (pass ? .55 : .16) * al); ctx.lineWidth = pass ? 1.6 : u * .22; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    }
    for (const [s, L] of /** @type {[number, any[]][]} */ ([[-1, r.L], [1, r.R]])) if (L.length) { const [x, y] = W2S(...this.coilAt(k, r, s)); const n = s < 0 ? 'cl' : 'cr'; r[n] = lerp(r[n] ?? L.length, L.length, .1); this.yarn(x, y, u * Math.min(.64, .26 + .1 * Math.sqrt(r[n])), L, k * 3 + s, L.length > 6 ? 3 : 2, al, G.T * .5 - r[n] * 1.1 * s); } // отдаёт кварк — прокручивается
  },
  drawZs(al) {
    const b = this.bal(), z = cam.z;
    for (const s of this.zs) {
      let [x, y] = W2S(s.x, s.y); const S = TG_SZ[s.k], can = b >= s.c, out = s.out >= 0 ? s.out / .45 : 0, R = TG_SZR * z * popIn(smooth(0, .5, s.t)) * (s.got ? 1 + .6 * out : 1 - .3 * out), a = al * smooth(0, .5, s.t) * (1 - out); if (!onScreen(x, y, R + 60) || !(a > 0)) continue;
      const c = /** @type {RGB} */ (can || s.got ? S.col : [150, 158, 180]); if (s.no > 0) x += Math.sin(G.T * 55) * 14 * s.no;
      const g = ctx.createRadialGradient(x, y, R * .1, x, y, R); g.addColorStop(0, rgb([10, 14, 26], .55 * a)); g.addColorStop(.75, rgb(mixc([10, 14, 26], c, .35), .5 * a)); g.addColorStop(1, rgb(c, (can ? .34 : .12) * a)); ctx.fillStyle = g; Particles.hexPath(x, y, R); ctx.fill();
      ctx.lineJoin = 'round'; ctx.strokeStyle = rgb(c, .35 * a); ctx.lineWidth = 2; Particles.hexPath(x, y, R); ctx.stroke(); ctx.strokeStyle = rgb(can ? c : GOLD, .9 * a); ctx.lineWidth = 4; Particles.hexPath(x, y, R, can || s.got ? 1 : b / s.c); ctx.stroke();
      label(S.ic, x, y - R * .2, R * .5, c, a, 800); label(`${s.c} ✦`, x, y + R * .5, clamp(R * .3, 13, 24), can ? [255, 255, 255] : [185, 192, 210], a, 800); if (s.out >= 0 || !onScreen(x, y, -R * .4)) continue;
      Particles.szText(S.n, x, y - R * .87 - 15, 15, c, a); if (Math.hypot(P.x - s.x, P.y - s.y) < this.hr + TG_SZR + 4 || !this.zN[s.k]) Particles.szText(S.ab, x, y + R * .87 + 15, 13, [225, 232, 245], .95 * a);
    }
  },
  draw(al) {
    ctx.globalAlpha = 1; const T = this.T(), z = cam.z; Particles.drawGrid(al);
    for (const o of this.tg) this.drawTg(o, al);
    const m = al * (T ? 1 - .75 * T.op : 1); this.drawZs(m);
    for (const g of this.gls) { const [x, y] = W2S(g.x, g.y), a = m * smooth(0, .6, g.t); if (!onScreen(x, y, 40)) continue; glow(x, y, TG_GLR * z * 1.6, [255, 222, 120], .5 * a); ball(x, y, TG_GLR * z * .42, [255, 222, 120], a); label('g', x, y, TG_GLR * z * .5, [40, 25, 10], a, 800); ring(x, y, TG_GLR * z * (.75 + .08 * Math.sin(G.T * 4)), [255, 222, 120], .6 * a, 1.5); }
    Thread.draw.call(this, al);
  },
  drawPlayer(al) {
    // круг: на карте — детектор, в клубке он сжимается до размера кварка и ходит за рукой
    const T = this.T(), z = cam.z, k = T ? smooth(0, .7, T.op) : 0, [px, py] = W2S(P.x, P.y), on = mouse.has && !mouse.idle, tx = T && on ? lerp(px, mouse.x, k) : px, ty = T && on ? lerp(py, mouse.y, k) : py, r = lerp(this.hr * z, this.u * z * .62, k);
    if (!T || on) {
      glow(tx, ty, r, [255, 255, 255], .05 * al); ring(tx, ty, r, [255, 255, 255], .6 * al, 1.5, [6, 6]); const h = r * 1.12 * .72, L = Math.max(4, r * .2);
      for (let i = 0; i < 4; i++) { const dx = i & 1 ? 1 : -1, dy = i & 2 ? 1 : -1, cx = tx + dx * h, cy = ty + dy * h; line(cx, cy, cx - dx * L, cy, [255, 255, 255], .7 * al, 2); line(cx, cy, cx, cy - dy * L, [255, 255, 255], .7 * al, 2); }
    }
    if (!T && !G.prev && this.doneAt === null) {
      const A = [], n = this.next(), g = this.tg.filter(o => o.S.side && !o.S.small && this.opened(o) && (this.eye || o.seen)), L = torL(this), D = o => Math.hypot(torD(o.x - P.x, L), torD(o.y - P.y, L)), sm = this.tg.filter(o => o.S.small && !o.done).sort((a, b) => D(a) - D(b)); g.push(...sm.filter((o, i) => o.bd || !i && (this.eye || this.poor > 0))); if (n) A.push([n.x, n.y, GOLD]); for (const o of g) A.push([o.x, o.y, [150, 240, 185]]);
      const half = this.tg.some(o => o.bd); if (half && this.gl < 1) { const q = [...this.gls].sort((a, b) => D(a) - D(b))[0]; if (q) A.push([q.x, q.y, [255, 222, 120]]); } // вылетел за глюоном — видно, где ближний
      edgeArrows(A, 5, 1.4);
    }
    Thread.drawPlayer.call(this, al);
  },
  drawBtns(al) {
    this.btn = []; const T = this.T(); if (!T || !this.bd || this.fin || this.shut > 0 || this.lock > 0 || this.pend || G.prev || Exam.asking || this.chap < 2) return;
    const L = [['out', 'На карту']]; if (this.offer) L.push(['drop', 'Оставить на потом']); ctx.font = '700 15px system-ui,sans-serif'; const W = L.map(([, t]) => ctx.measureText(tr(t)).width + 36), tot = W.reduce((a, b) => a + b, 0) + 12 * (L.length - 1), tall = this.tall(), y0 = G.H - (tall ? 122 : isTouch() ? 46 : 32); let x = tall ? 10 : (G.W - tot) / 2;
    L.forEach(([k, t], i) => { const w = W[i], cx = x + w / 2, y = tall ? y0 - i * 44 : y0, hot = mouse.has && Math.abs(mouse.x - cx) < w / 2 && Math.abs(mouse.y - y) < 18, c = this.offer ? GOLD : [200, 210, 235], a = al * (this.offer ? .8 + .2 * Math.sin(G.T * 5) : hot ? .95 : .6); ctx.fillStyle = rgb([14, 12, 26], .8 * al); ctx.beginPath(); ctx.roundRect(x, y - 18, w, 36, 18); ctx.fill(); ctx.strokeStyle = rgb(c, a); ctx.lineWidth = hot ? 2.5 : 1.5; ctx.stroke(); label(t, cx, y, 15, c, a, 700); this.btn.push({ k, x: cx, y, w, h: 36 }); if (!tall) x += w + 12; });
  },
  overlay(al) {
    if (!G.started || this.advanced) return; const end = this.doneAt !== null;
    hudClock(al, (end ? '✓ ' : '') + fmtClock(this.doneAt ?? this.clock), end ? [140, 235, 170] : [255, 255, 255], this.bal(), []);
    if (!G.prev) hudTask(al, this.tk, `${G.W < 520 ? '' : 'УРОВЕНЬ 2 · '}ГЛАВА ${thN(this.chap)} ИЗ ${TG_CHN}`, this.steps(), `Белого собрано: ${this.white.length} · к ядрам уйдёт ${Math.min(this.hand(), this.white.length)}`);
    this.drawBtns(al); this.laneB = G.H - (isTouch() ? 76 : 60);
    if (!G.prev && this.doneAt === null) { this.drawOrder(al); this.drawTurns(al); }
    hudBanner(this.banner, 'УРОВЕНЬ 2 · 10⁻⁶ с', 'Адроны', 'кварки слиплись в клубки: распутай их', al, 'поодиночке кварки не выживут, поэтому собирай их по три в белые частицы');
    ctx.globalAlpha = 1;
  },
})));
