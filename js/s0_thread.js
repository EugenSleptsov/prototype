"use strict";
/* Уровень 2. Адроны — прототип «Нить» (автор 03.12, уроки 168–169; спецификация — design/2_hadrons_new.md §2–5).
   Включается адресом ?had=1 на месте «Адронов» (main.js); забег с ним в таблицы рекордов не идёт.
   Поле — нить кварков u/d трёх цветов, игра пошаговая. Ход:
   - линия через трёх соседей трёх разных цветов: белое. uud — протон, udd — нейтрон, с законом «Дельта» и uuu / ddd;
   - линия через двух соседей: обмен цветом, тратит глюон (цвет кочует, форма на месте — так кварки и делают на самом деле).
   Взял — нить стянулась к середине. Белое уходит в поле вокруг нитей: это вещество для «Ядер».
   Тупика нет: ходы кончились — нить рвётся, остаток уходит в чужие нити, приходит новая.
   Лавка по одному: «Дельта», «Ещё нить», «Третья нить», «Связь» (три в ряд поперёк и наискосок), «Сдвиг» (1 за ход).
   Линии прямые («3 в ряд»); кнопка над нитями включает ломаные — сравнить (с ними всё складывается почти само, проба ботом).
   Доски глав 1–2 собраны задом наперёд из готового решения (вставить тройку = отменить взятие), из нескольких берётся
   та, которую наугад очищают реже; «Узел» — случайный.
   Чего в прототипе нет: поколений, антинити, холода, кварков из «Частиц». */
const TH_GL0 = 3, TH_GLM = 5; // глюоны: на старте и потолок; каждый p или n даёт ещё один
const TH_PAY = 3, TH_PAYD = 1, TH_CLEAN = 5, TH_DT = 2, TH_HAND = 18; // ✦ за нуклон, за Δ, за чистую доску; ходов живёт Δ; нуклонов в «Ядра» не больше
const TH_LEAD = 14, TH_NEXT = .9, TH_IN = .9, TH_MRG = .55, TH_SH = 3; // подсказка хода через с; пауза между досками; въезд; слияние; сдвиг не дальше
const TH_GOAL = 12, TH_TRY = 14;
const TH_SHOP = /** @type {Record<string, { ic: string, name: string, about: string, c: number }>} */ ({
  delta: { ic: 'Δ', name: 'Дельта', about: 'три одинаковые формы тоже белое', c: 25 },
  row2: { ic: '≡', name: 'Ещё нить', about: 'вторая нить рядом с первой', c: 35 },
  row3: { ic: '☰', name: 'Третья нить', about: 'ещё одна нить', c: 40 },
  link: { ic: '╳', name: 'Связь нитей', about: 'три в ряд и поперёк нитей, и наискосок', c: 40 },
  shift: { ic: '⇄', name: 'Сдвиг', about: 'раз за ход сдвинуть нить на шаг', c: 35 },
});
const TH_CH = /** @type {Record<number, { n: string, line: string, fin?: string }>} */ ({
  1: { n: 'Нить', line: 'Кварки держит струна. Собирай белое из соседей, пока нить не кончится' },
  1.5: { n: 'Белая нить', line: 'Три длинные нити подряд. Сколько очистишь дочиста? Часов нет, думай сколько хочешь', fin: 'white' },
  2: { n: 'Формы', line: 'Форма решает, что выйдет: ● ● ◆ протон, ● ◆ ◆ нейтрон' },
  2.5: { n: 'Заказ', line: 'Вселенная просит 4 протона и 2 нейтрона. Кварков ровно столько, лишних нет', fin: 'order' },
  3: { n: 'Связь', line: 'Нити рядом, и струна может перекинуться с одной на другую' },
  3.5: { n: 'Узел', line: 'Запутанная доска. Собери из неё столько белого, сколько сможешь', fin: 'knot' },
});
const TH_CHN = 3, TH_FIN = /** @type {Record<string, number>} */ ({ white: 3, order: 1, knot: 1 }), TH_ORD = { p: 4, n: 2 };
/** @typedef {{ col: number, fl: string, x: number, y: number, t: number, fl0?: number }} ThQ */

const Thread = {
  key: 'quarks', name: 'Адроны', bg: [34, 6, 26], finger: true,
  controls: 'Вести линию через соседние кварки и отпустить',
  gest() { return { obj: 'зажать и вести через трёх соседей', empty: '' }; },

  enter(prev) {
    Object.assign(this, { t: 0, clock: 0, doneAt: null, endCd: -1, kn: 0, spent: 0, uni: [], uniOff: new Set(), failed: false, banner: -1.5, advanced: false, cheated: true,
      floats: [], tk: {}, bd: null, nextT: 0, lock: 0, mrg: [], pi: [], away: [], white: [], id: 1, path: [], hov: null, gl: TH_GL0, buys: new Set(), straight: true, shiftOk: true, swapOn: false, tearOn: false,
      chap: 0, fin: null, fins: {}, idle: 0, tip: null, mk: null, wasFin: false, deadT: 0,
      made: { p: 0, n: 0, delta: 0 }, st: { turns: 0, swaps: 0, shifts: 0, clean: 0, torn: 0, lost: 0, cross: 0, bad: 0, pure: 0, big: 0 } });
    this.bdSwaps = 0;
    this.hr = prev && prev.hr ? (typeof prev.hr === 'function' ? prev.hr() : prev.hr) : 1.4;
    P.vx = P.vy = 0; if (!prev) P.x = P.y = 0;
    this.C = { x: P.x, y: P.y }; this.u = 1;
    this.stars = pickStars(this.starPool());
  },
  float(x, y, txt, c, sz = 14) { this.floats.push({ x, y, txt, c, sz, t: 0 }); },
  has(k) { return this.buys.has(k); },
  nRows() { return 1 + (this.has('row2') ? 1 : 0) + (this.has('row3') ? 1 : 0); },
  tall() { return G.H > G.W * 1.15; },

  // ---------- доска: нити из кварков, место кварка вдоль нити — off + i ----------
  /** длина нити: на узком экране короче @param {number} n */
  len(n) { return this.tall() ? Math.min(n, 9) : n; },
  /** собрана из решения: тройки вставляются в случайные места @param {number} R @param {number} n @param {string[]} fls формы троек, по порядку вставки */
  gen(R, n, fls) {
    const rows = Array.from({ length: R }, () => []);
    for (const f of fls) {
      const ok = rows.filter(r => r.length + 3 <= n); if (!ok.length) break;
      const r = pick(ok), c = [0, 1, 2], s = [...f];
      for (const a of [c, s]) for (let i = 2; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; }
      r.splice(Math.random() * (r.length + 1) | 0, 0, ...c.map((col, i) => ({ col, fl: s[i] })));
    }
    return rows;
  },
  /** из TH_TRY собранных — самая трудная: наугад её очищают реже всего (hard 0…1 — насколько трудную брать)
   * @param {number} R @param {number} n @param {() => string[]} fls @param {number} hard */
  hard(R, n, fls, hard = 1) {
    const L = Array.from({ length: TH_TRY }, () => {
      const rows = this.gen(R, n, fls()), B = rows.map(q => ({ off: -Math.floor(Math.max(...rows.map(x => x.length)) / 2), q })); let ok = 0;
      for (let i = 0; i < 10; i++) { let b = B; for (;;) { const m = this.moves(b); if (!m.length) break; b = this.without(b, pick(m)); } if (!b.some(x => x.q.length)) ok++; }
      return { rows, ok };
    }).sort((a, b) => a.ok - b.ok);
    return L[Math.round((1 - hard) * (L.length - 1))].rows;
  },
  /** случайная: цветов поровну, форм пополам @param {number} R @param {number} n */
  mix(R, n) {
    const N = R * n, a = Array.from({ length: N }, (_, i) => i % 3), b = Array.from({ length: N }, (_, i) => 'ud'[i % 2]);
    for (const x of [a, b]) for (let i = N - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [x[i], x[j]] = [x[j], x[i]]; }
    return Array.from({ length: R }, (_, r) => Array.from({ length: n }, (_, i) => ({ col: a[r * n + i], fl: b[r * n + i] })));
  },
  forms(n, eq = 0) { return Array.from({ length: n }, () => Math.random() < eq ? pick(['uuu', 'ddd']) : pick(['uud', 'udd'])); },
  /** @param {{ col: number, fl: string }[][]} rows */
  setBoard(rows) {
    const n = Math.max(...rows.map(r => r.length)), h = n % 2 ? 0 : .5;
    this.bd = { n, h, rows: rows.map(q => ({ off: -Math.floor(n / 2), sh: 0, q: q.map(o => ({ ...o, x: 0, y: 0, t: 0 })) })), t: 0 };
    this.lay();
    // въезжают вдоль нити из-за края кадра
    const far = viewRadius() * 1.3;
    this.bd.rows.forEach((r, k) => r.q.forEach(q => { const s = k % 2 ? 1 : -1; if (this.tall()) { q.x = q.gx; q.y = q.gy + s * far; } else { q.x = q.gx + s * far; q.y = q.gy; } }));
    this.lock = TH_IN; this.path = []; this.tip = null; this.idle = 0; this.bdSwaps = 0; this.deadT = 0; this.shiftOk = true; Sfx.play('fresh');
  },
  // где кварки стоят: u — клетка в мире (на экране 26–54 px), C — середина свободного места
  /** @param {number} [k] доля пути середины к новому месту (панель задания меняет высоту — доска не прыгает) */
  lay(k = 1) {
    const B = this.bd, z = refZ(), tall = this.tall(), px = B ? clamp((tall ? G.H - 340 : G.W - (isTouch() ? 150 : 90)) / (B.n + (this.has('shift') ? 2 : 1)), 26, 54) : 50;
    this.u = px / z;
    const top = G.T - (G.taskAt ?? -9) < .5 ? G.taskY : 150, bot = aboveShop() - 20, [cx, cy] = S2W((G.W - (isTouch() && !tall ? 60 : 0)) / 2, (Math.min(top, G.H * .45) + bot) / 2);
    this.C.x += (cx - this.C.x) * k; this.C.y += (cy - this.C.y) * k;
    if (B) B.rows.forEach((r, k) => r.q.forEach((q, i) => { [q.gx, q.gy] = this.at(k, r.off + i); }));
  },
  /** место в мире: нить k, шаг x вдоль неё @param {number} k @param {number} x @returns {[number, number]} */
  at(k, x) {
    const B = this.bd, a = (x + B.h) * this.u, b = (k - (B.rows.length - 1) / 2) * this.u * 1.3;
    return this.tall() ? [this.C.x + b, this.C.y + a] : [this.C.x + a, this.C.y + b];
  },
  left() { return this.bd ? this.bd.rows.reduce((s, r) => s + r.q.length, 0) : 0; },
  /** клетка по месту @param {any[]} rows @param {number} k @param {number} x */
  cell(rows, k, x) { const r = rows[k]; return r && r.q[x - r.off] ? { k, i: x - r.off, x, q: r.q[x - r.off] } : null; },
  /** соседи: в нити — через шаг, с законом «Связь» — и на соседней нити рядом и наискосок */
  near(a, b) { const dk = Math.abs(a.k - b.k), dx = Math.abs(a.x - b.x); return dk + dx > 0 && dx <= 1 && (dk === 0 || dk === 1 && this.has('link')); },
  /** прямая линия: третий продолжает направление @param {any} a @param {any} b @param {any} c */
  lineOk(a, b, c) { return !this.straight || b.k - a.k === c.k - b.k && b.x - a.x === c.x - b.x; },
  /** чем станут три кварка: p, n, delta или '' @param {{ col: number, fl: string }[]} m */
  kind(m) {
    if (m.length !== 3 || new Set(m.map(q => q.col)).size !== 3) return '';
    const u = m.filter(q => q.fl === 'u').length;
    return u === 2 ? 'p' : u === 1 ? 'n' : this.has('delta') && !this.noD ? 'delta' : '';
  },
  /** все ходы-тройки доски @param {any[]} rows @returns {any[][]} */
  moves(rows) {
    const out = [], seen = new Set(), cells = [], link = this.has('link');
    rows.forEach((r, k) => r.q.forEach((q, i) => cells.push({ k, i, x: r.off + i, q })));
    const nb = c => { const L = []; for (let dk = link ? -1 : 0; dk <= (link ? 1 : 0); dk++) for (let dx = -1; dx <= 1; dx++) if (dk || dx) { const o = this.cell(rows, c.k + dk, c.x + dx); if (o) L.push(o); } return L; };
    for (const b of cells) { // b — середина линии
      const L = nb(b);
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
        const a = L[i], c = L[j]; if (!this.lineOk(a, b, c) || !this.kind([a.q, b.q, c.q])) continue;
        const key = [a, b, c].map(o => o.k * 100 + o.i).sort((p, q) => p - q).join(); if (seen.has(key)) continue;
        seen.add(key); out.push([a, b, c]);
      }
    }
    return out;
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
      const key = R.map(r => r.off + ':' + r.q.map(q => q.col + q.fl).join('')).join('|'); if (bad.has(key) || n++ > cap) return false;
      for (const m of this.moves(R)) if (go(this.without(R, m))) return true;
      bad.add(key); return false;
    };
    for (const m of this.moves(rows)) if (go(this.without(rows, m))) return m;
    return null;
  },
  // ходов нет и не будет: троек нет, а обменом не помочь (нет глюонов, осталось меньше трёх или формы одни и те же)
  hopeless() {
    if (!this.bd || this.moves(this.bd.rows).length) return false;
    if (this.gl < 1 || !this.swapOn) return true;
    const L = this.bd.rows.flatMap(r => r.q); if (L.length < 3) return true;
    if (new Set(L.map(q => q.col)).size < 3) return true;
    if (!this.has('delta') && new Set(L.map(q => q.fl)).size < 2) return true;
    // соседей-троек не осталось вовсе (по одному-двум на нити без связи)
    const link = this.has('link'); return link ? false : !this.bd.rows.some(r => r.q.length >= 3);
  },

  // ---------- какая доска следующая ----------
  curStep() { return this.steps().findIndex(s => !s.d); },
  nextBoard() {
    const R = this.nRows();
    if (this.fin) {
      const k = this.fin.k;
      if (k === 'white') return this.setBoard(this.hard(1, this.len(12), () => this.forms(this.len(12) / 3)));
      if (k === 'order') return this.setBoard(this.hard(2, 9, () => this.shuf(['uud', 'uud', 'uud', 'uud', 'udd', 'udd'])));
      return this.setBoard(this.mix(Math.max(3, R), 9));
    }
    const s = this.curStep();
    if (s <= 0) return this.setBoard(this.gen(1, 6, ['udd', 'uud']));
    if (s === 1) return this.setBoard(this.hard(1, 9, () => this.shuf(['uud', 'udd', pick(['uud', 'udd'])]), .5));
    if (s === 3) return this.setBoard(this.gen(R, 9, this.shuf(['uud', 'udd', pick(['uud', 'udd'])])));
    if (s <= 6) return this.setBoard(this.hard(R, 9, () => this.forms(3 * R, this.has('delta') ? .4 : 0), .7));
    return this.setBoard(this.mix(R, 9));
  },
  shuf(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; },
  // доска кончилась: clean — вся белая, иначе порвана
  endBoard(clean) {
    const n = this.left();
    if (clean) {
      this.st.clean++; if (this.bd.n >= 9) this.st.big++; if (!this.bdSwaps) this.st.pure++; this.kn += TH_CLEAN; this.gl = Math.min(TH_GLM, this.gl + 1); Sfx.play('goal');
      this.float(this.C.x, this.C.y, `Нить дочиста +${TH_CLEAN} ✦`, GOLD, 20); fxRing(this.C.x, this.C.y, .5, [255, 255, 255], viewRadius() * .7, 1);
    } else {
      this.st.torn++; this.st.lost += n; Sfx.play('snap');
      this.float(this.C.x, this.C.y, `Нить порвалась: ${n} ${n % 10 === 1 && n % 100 !== 11 ? 'кварк' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? 'кварка' : 'кварков'} в чужие нити`, [200, 210, 240], 16);
      for (const r of this.bd.rows) for (const q of r.q) { const a = Math.random() * TAU; this.away.push({ ...q, vx: Math.cos(a) * 7, vy: Math.sin(a) * 7, t: 0 }); }
    }
    this.bd = null; this.path = []; this.tip = null; this.nextT = TH_NEXT;
    const F = this.fin;
    if (F) {
      F.i++; if (F.k === 'white' && clean) F.n++;
      if (F.k === 'knot') F.n = 27 - n;
      if (F.i >= TH_FIN[F.k]) {
        if (F.k === 'order') F.n = Math.min(TH_ORD.p, this.made.p - F.p0) + Math.min(TH_ORD.n, this.made.n - F.n0);
        this.fins[F.k] = F.n; this.fin = null; const pay = 5 + 3 * Math.min(F.n, 6); this.kn += pay; Sfx.play('star');
        this.float(this.C.x, this.C.y - 1.2, `${TH_CH[this.chap].n}: ${this.finTxt(F.k, F.n)} · +${pay} ✦`, GOLD, 20);
        this.nextT = 2.2;
      }
    }
  },
  finTxt(k, n) { return k === 'white' ? `дочиста ${n} из ${TH_FIN.white}` : k === 'order' ? `${n} из ${TH_ORD.p + TH_ORD.n} заказанных` : `белым стали ${n} кварков`; },

  // ---------- ход ----------
  /** что выйдет из линии: { ok, k, txt } */
  judge() {
    const m = this.path.map(c => c.q);
    if (m.length < 2) return null;
    if (m.length === 2) {
      if (m[0].col === m[1].col) return { ok: false, k: '', txt: 'одинаковый цвет' };
      if (!this.swapOn) return { ok: false, k: 'go', txt: 'веди дальше: нужен третий цвет' };
      return this.gl > 0 ? { ok: true, k: 'swap', txt: 'отпустить: обмен цветом, 1 глюон' } : { ok: false, k: 'go', txt: 'глюонов нет: веди к третьему цвету' };
    }
    const k = this.kind(m);
    if (k) return { ok: true, k, txt: k === 'p' ? '→ протон' : k === 'n' ? '→ нейтрон' : '→ Δ: распадётся через два хода' };
    return { ok: false, k: '', txt: new Set(m.map(q => q.col)).size < 3 ? 'нужны три разных цвета' : 'одинаковые формы: нужен закон «Дельта»' };
  },
  turn() { this.st.turns++; this.shiftOk = true; this.idle = 0; this.tip = null; this.decay(); },
  act() {
    const J = this.judge(), m = this.path; this.path = [];
    if (!J) return;
    if (!J.ok) { if (J.k !== 'go') this.st.bad++; const [x, y] = [m[m.length - 1].q.x, m[m.length - 1].q.y]; this.float(x, y - this.u * .8, J.txt, [255, 150, 130], 14); Sfx.play('fizzle'); return; }
    if (J.k === 'swap') {
      const [a, b] = m.map(c => c.q); [a.col, b.col] = [b.col, a.col]; a.fl0 = b.fl0 = .6;
      this.gl--; this.st.swaps++; this.bdSwaps++; Sfx.play('recolor'); fxRing((a.x + b.x) / 2, (a.y + b.y) / 2, .1, [255, 240, 200], this.u, .5);
      this.turn(); return;
    }
    if (new Set(m.map(c => c.k)).size > 1) this.st.cross++;
    const qs = m.map(c => c.q); this.bd.rows = this.without(this.bd.rows, m);
    this.mrg.push({ q: qs, k: J.k, t: 0, x: qs.reduce((s, q) => s + q.x, 0) / 3, y: qs.reduce((s, q) => s + q.y, 0) / 3 });
    Sfx.play('bond', J.k === 'delta' ? 1 : 3); this.turn(); this.lay(0);
  },
  /** сдвинуть нить k на шаг @param {number} k @param {number} d */
  shift(k, d) {
    const r = this.bd && this.bd.rows[k]; if (!r || !this.has('shift') || !this.shiftOk || Math.abs(r.sh + d) > TH_SH) return false;
    r.off += d; r.sh += d; this.shiftOk = false; this.st.shifts++; this.tip = null; this.idle = 0; Sfx.play('grab'); this.lay(0); return true;
  },
  /** ручки сдвига на концах нитей: [нить, направление, x, y] */
  knobs() {
    if (!this.bd || !this.has('shift') || !this.shiftOk || this.doneAt !== null) return [];
    return this.bd.rows.flatMap((r, k) => r.q.length ? [-1, 1].filter(d => Math.abs(r.sh + d) <= TH_SH).map(d => [k, d, ...this.at(k, d < 0 ? r.off - 1 : r.off + r.q.length)]) : []);
  },
  // белое родилось: тело в поле
  born(m) {
    const a = Math.atan2(m.y - this.C.y, m.x - this.C.x) + rnd(-.5, .5), own = { kind: m.k, x: m.x, y: m.y, vx: Math.cos(a) * 2.5, vy: Math.sin(a) * 2.5, t: 0, dl: m.k === 'delta' ? TH_DT : 0, fl: m.q.map(q => q.fl), id: this.id++, dead: false };
    this.white.push(own); this.made[m.k]++;
    const v = m.k === 'delta' ? TH_PAYD : TH_PAY; this.kn += v;
    if (m.k !== 'delta') this.gl = Math.min(TH_GLM, this.gl + 1);
    fxFlash(m.x, m.y, this.u * .7, [255, 255, 255], .5); Sfx.play('catch', 2);
    this.float(m.x, m.y - this.u * .8, `${HSYM[m.k] || 'Δ'} +${v} ✦`, m.k === 'delta' ? [255, 200, 130] : NP_C[m.k], 16);
    if (G.stage === this) Quarks.zoo.call(this, m.k, m.x, m.y + 1.6);
    if (m.k === 'p') Spot.show(own, 'Протон', 'два кварка ● и один ◆. Белому струна не нужна: оно уходит в поле и ждёт ядер', .9);
    if (m.k === 'n') Spot.show(own, 'Нейтрон', 'один кварк ● и два ◆. Заряда у него нет, но без нейтронов не будет ядер тяжелее водорода', .9);
    if (m.k === 'delta') Spot.show(own, 'Δ живёт два хода', 'три одинаковые формы тяжелее нуклона. Через два хода Δ распадётся в нуклон и пион, ✦ за неё меньше', .9);
  },
  // Δ считает ходы: uuu → p + π⁺, ddd → n + π⁻
  decay() {
    for (const w of this.white) if (w.kind === 'delta' && --w.dl <= 0) {
      const up = w.fl[0] === 'u'; w.kind = up ? 'p' : 'n'; w.fl = up ? ['u', 'u', 'd'] : ['u', 'd', 'd']; const a = Math.random() * TAU;
      this.pi.push({ x: w.x, y: w.y, vx: Math.cos(a) * 5, vy: Math.sin(a) * 5, t: 0, pk: up ? 'pi+' : 'pi-' }); Sfx.play('decay');
      this.float(w.x, w.y - .6, up ? 'Δ → p + π⁺' : 'Δ → n + π⁻', [255, 200, 130], 14);
    }
  },
  // что получат «Ядра»: не больше TH_HAND нуклонов, доля n сохраняется
  get groups() {
    const p = this.white.filter(w => w.kind === 'p'), n = this.white.filter(w => w.kind === 'n' || w.kind === 'delta' && w.fl[0] === 'd'), k = Math.min(1, TH_HAND / Math.max(1, p.length + n.length)), g = new Map();
    for (const [L, kind] of /** @type {[any[], string][]} */ ([[p, 'p'], [n, 'n']])) for (const w of L.slice(0, Math.round(L.length * k))) g.set(w.id, { kind, m: [w] });
    return g;
  },

  // ---------- главы ----------
  chapOf() { const c = this.steps().find(s => !s.d); return c ? c.ch : 3.5; },
  examCh(ch) { return !!TH_CH[ch] && !!TH_CH[ch].fin; },
  tickChapter() {
    if (this.doneAt !== null || this.advanced || G.prev || this.banner < .5 || this.fin) return;
    const c0 = TH_CH[this.chap];
    if (c0 && c0.fin && this.fins[c0.fin] === undefined) { if (!Cine.on && !Spot.on) { this.fin = { k: c0.fin, i: 0, n: 0, p0: this.made.p, n0: this.made.n }; this.nextT = .4; } return; }
    const ch = this.chapOf(), ex = ch % 1 > 0;
    if (ch > this.chap && ex && this.bd) { tipMsg('th:end', 'Доиграй доску или порви нить: впереди проверка'); return; }
    if (!Beat.held('chap', ch > this.chap && !this.mrg.length, this.chap === 0 ? 0 : ex ? 2.5 : 1.2)) return;
    this.chap = ch; const C = TH_CH[ch], n = Math.floor(ch); if (!C) return;
    const seen = Known.has('chap:t' + ch); Known.add('chap:t' + ch);
    if (C.fin) Cine.show(examHtml(`Глава ${n} из ${TH_CHN} · ${TH_CH[n].n}`, C.n, C.line, ''), CH_T + 2);
    else Cine.show(`<div class="ck">Глава ${n} из ${TH_CHN}</div><div class="cn">${C.n}</div><div class="cp">${C.line}</div>`, seen ? CH_T_KNOWN : CH_T, 0, true);
  },
  spotOk() { return !this.advanced && this.lock <= 0; },
  np() { let p = 0, n = 0; for (const w of this.white) if (w.kind === 'p') p++; else if (w.kind === 'n') n++; return { p, n }; },
  steps() {
    const m = this.made, f = this.fins, F = this.fin, b = this.buys, how = 'зажми кварк, веди через двух соседей и отпусти. Цвета должны быть разные: точки · красный, ·· зелёный, ··· синий', shop = isTouch() ? 'в лавке' : 'в лавке или клавишей с цифрой';
    const run = k => !!F && F.k === k, buy = (k, hx) => ({ t: `${TH_SHOP[k].name}: взять в лавке`, h: `${shop} за ${TH_SHOP[k].c} ✦. ✦ дают белое и чистая нить`, hx, s: TH_SHOP[k].name.toLowerCase(), d: b.has(k) });
    const all = m.p + m.n + m.delta, { p, n } = this.np(), N = p + n;
    return [
      { t: 'Собрать белое из трёх соседей', h: how, hx: `${how}. Что выйдет, написано у линии ещё до того, как отпустишь`, s: 'белое', d: all > 0, ch: 1 },
      { t: 'Очистить нить дочиста', h: `собери в белое все кварки нити${this.swapOn ? '. Нет троек: обменяй цвета двух соседей' : ''}`, hx: 'взял тройку, и нить стянулась: кварки по бокам стали соседями. Думай, кто сойдётся после хода. Если троек нет, проведи по двум соседям и отпусти: они обменяются цветом за один глюон', s: 'нить дочиста', d: this.st.big > 0, ch: 1 },
      { k: 'Белая нить', wait: run('white'), t: run('white') ? `Белая нить · ${Math.min(F.i + 1, 3)}/3 · дочиста ${F.n}` : 'Белая нить', h: 'три нити подряд, очисти сколько сможешь', hx: 'смотри на два хода вперёд: кто станет соседом, когда тройка уйдёт', s: 'белая нить', d: f.white !== undefined, ch: 1.5 },
      { t: 'Протон и нейтрон', h: 'формы: ● ● ◆ протон, ● ◆ ◆ нейтрон', hx: 'у кварка есть форма: ● это u, ◆ это d. Два ● и один ◆ дают протон, один ● и два ◆ нейтрон. Что выйдет, написано у линии', items: [['p⁺ = ● ● ◆', !!this.mk && m.p > this.mk.p], ['n⁰ = ● ◆ ◆', !!this.mk && m.n > this.mk.n]], s: 'протон и нейтрон', d: !!this.mk && m.p > this.mk.p && m.n > this.mk.n, ch: 2 },
      { ...buy('delta', 'с «Дельтой» три одинаковые формы тоже станут белыми. Так из нити уходит то, что раньше застревало'), ch: 2 },
      { ...buy('row2', 'рядом встанет вторая нить. Кварков больше, а соседи пока только вдоль своей нити'), ch: 2 },
      { k: 'Заказ', wait: run('order'), t: run('order') ? `Заказ · p⁺ ${Math.max(0, m.p - F.p0)}/${TH_ORD.p} · n⁰ ${Math.max(0, m.n - F.n0)}/${TH_ORD.n}` : 'Заказ', h: '4 протона и 2 нейтрона. Δ портит заказ: кварков ровно столько, сколько нужно', hx: 'каждая тройка должна быть ● ● ◆ или ● ◆ ◆. Если взять Δ, форм на остальное не хватит', s: 'заказ', d: f.order !== undefined, ch: 2.5 },
      { ...buy('row3', 'третья нить встанет рядом. Три нити нужны, чтобы собирать три в ряд поперёк'), ch: 3 },
      { ...buy('link', 'струна перекинется между нитями: три в ряд можно будет собирать поперёк нитей и наискосок'), ch: 3 },
      { t: 'Три в ряд через нити', h: 'веди прямую линию поперёк нитей или наискосок', hx: 'начни на крайней нити и веди прямо через среднюю на третью: поперёк или наискосок. Цвета должны быть разные', p: [Math.min(this.st.cross, 2), 2], s: 'связь', d: this.st.cross >= 2, ch: 3 },
      { ...buy('shift', 'раз за ход нить можно сдвинуть на шаг. Соседи на другой нити станут другими'), ch: 3 },
      { t: 'Сдвинуть нить', h: 'нажми на стрелку у конца нити: она сдвинется на шаг', hx: 'стрелки стоят у концов каждой нити. Сдвиг один за ход и сам хода не тратит: смотри, кто окажется рядом', s: 'сдвиг', d: this.st.shifts > 0, ch: 3 },
      { k: 'Узел', wait: run('knot'), t: 'Узел', h: 'собери из запутанной доски столько белого, сколько сможешь', hx: 'веди линии между нитями, сдвигай нить раз за ход, обменивай цвета. Когда ходов не останется, порви нить', s: 'узел', d: f.knot !== undefined, ch: 3.5 },
      { t: 'Вещество для ядер', h: `${TH_GOAL} нуклонов в поле вокруг нитей`, p: [Math.min(N, TH_GOAL), TH_GOAL], s: 'вещество для ядер', d: N >= TH_GOAL, ch: 3.5 },
    ];
  },
  starPool() {
    return [
      { t: 'три нити дочиста без обмена цветом', ok: () => this.st.pure >= 3 },
      { t: 'заказ точно: 6 из 6', bad: () => this.fins.order !== undefined && this.fins.order < 6, ok: () => this.fins.order >= 6 },
      { t: 'узел почти дочиста', bad: () => this.fins.knot !== undefined && this.fins.knot < 24, ok: () => this.fins.knot >= 24 },
      { t: 'все три «Белые нити» дочиста', bad: () => this.fins.white !== undefined && this.fins.white < 3, ok: () => this.fins.white >= 3 },
    ];
  },
  bal() { return Math.floor(this.kn - this.spent); },
  // ---------- лавка: новое по одному ----------
  shopItems() {
    if (this.doneAt !== null) return [];
    const it = [], add = (k, opt) => it.push({ k, ...TH_SHOP[k], opt }), s = this.curStep();
    if (s >= 4 && !this.has('delta')) add('delta');
    else if (s >= 5 && !this.has('row2') && !this.fin) add('row2');
    else if (s >= 7 && !this.has('row3')) add('row3');
    else if (s >= 8 && !this.has('link')) add('link');
    else if (s >= 10 && !this.has('shift')) add('shift');
    if (this.bd && this.tearOn && this.lock <= 0) it.push({ k: 'tear', ic: '✂', name: 'Порвать нить', about: 'остаток уйдёт в чужие нити, придёт новая', c: 0, opt: true });
    return it;
  },
  buy(i) {
    const it = this.shopItems()[i]; if (!it || !G.started || G.paused || G.prev) return;
    if (it.k === 'tear') { if (this.bd && !this.mrg.length) this.endBoard(false); return; }
    if (this.bal() < it.c) { this.float(this.C.x, this.C.y - 1.5, `нужно ${it.c} ✦`, [255, 150, 130], 14); Sfx.play('fizzle'); noFunds(this.C, it.c, this.bal()); return; }
    this.spent += it.c; this.buys.add(it.k); Sfx.play('upgrade'); this.tip = null; this.idle = 0; this.path = [];
    this.float(this.C.x, this.C.y - 1.5, `${it.ic} ${it.name}`, GOLD, 18); fxRing(this.C.x, this.C.y, .5, GOLD, viewRadius() * .6, 1.2);
    if (it.k === 'row2' || it.k === 'row3') this.addRow();
    const B = this.bd && this.left() ? this.bd.rows.flatMap(r => r.q)[0] : null, at = { x: this.C.x, y: this.C.y };
    if (it.k === 'delta') Spot.show(B || at, 'Закон «Дельта»', 'три одинаковые формы трёх цветов тоже белое: ● ● ● или ◆ ◆ ◆', 1.2);
    if (it.k === 'row2') Spot.show(at, 'Вторая нить', 'пришла ещё одна нить. Соседи пока только вдоль своей нити', 2.4);
    if (it.k === 'link') Spot.show(at, 'Связь нитей', 'струна перекинулась: три в ряд теперь и поперёк нитей, и наискосок', 2.4);
    if (it.k === 'shift') { const k = this.knobs()[0]; Spot.show(k ? { x: k[2], y: k[3] } : at, 'Сдвиг', 'раз за ход нить можно сдвинуть на шаг: нажми стрелку у её конца. Сам сдвиг хода не тратит', .8); }
    if (it.k === 'row3') Spot.show(at, 'Третья нить', 'три нити рядом. Соседи пока только вдоль своей нити', 2.6);
  },
  // новая нить встаёт рядом с той, что на столе
  addRow() {
    const B = this.bd; if (!B) return;
    const r = { off: -Math.floor(B.n / 2), sh: 0, q: this.gen(1, 9, this.forms(3))[0].map(o => ({ ...o, x: 0, y: 0, t: 0 })) };
    r.off = -Math.floor(r.q.length / 2); B.rows.push(r); this.lay();
    for (const q of r.q) { q.x = q.gx + (this.tall() ? 0 : viewRadius() * 1.2); q.y = q.gy + (this.tall() ? viewRadius() * 1.2 : 0); }
    this.lock = TH_IN;
  },
  renderShop(el) {
    const items = this.shopItems(); if (!G.started || this.advanced || G.prev || !items.length) { el.style.display = 'none'; return; }
    const b = this.bal();
    const html = items.map((r, k) => `<button data-i="${k}" data-k="${r.k}" class="res ${r.opt ? 'sec' : 'pri'} ${b >= r.c ? 'ok' : 'no'}" title="${r.name}: ${r.about}">${r.opt ? '' : '<u>для задания</u>'}<span class="k">${k + 1}</span><span class="ic">${r.ic}</span><b>${r.name}</b><i>${r.about}</i><em>${r.c ? `${r.c} ✦` : 'даром'}</em></button>`).join('');
    if (el._h !== html) { el._h = html; el.innerHTML = html; }
    if (!el.onclick) el.onclick = e => { const bt = e.target.closest('button'); if (bt && G.stage.buy) G.stage.buy(+bt.dataset.i); };
    el.style.display = 'flex';
  },

  // ---------- шаг ----------
  canDrop() { return this.path.length > 0; },
  drop() { if (!this.path.length) return false; this.path = []; return true; },
  /** клетка под точкой мира @param {number} x @param {number} y @param {number} k доля клетки */
  pickAt(x, y, k) {
    let best = null, bd = this.u * k;
    if (this.bd) this.bd.rows.forEach((r, kk) => r.q.forEach((q, i) => { const d = Math.hypot(q.gx - x, q.gy - y); if (d < bd) { bd = d; best = { k: kk, i, x: r.off + i, q }; } }));
    return best;
  },
  chip() { return this.has('link') && this.bd ? [G.W / 2, W2S(this.C.x, this.C.y)[1] - (this.tall() ? this.bd.n / 2 + 1.2 : 2.6) * this.u * cam.z] : null; },
  input() {
    const [x, y] = S2W(mouse.x, mouse.y), free = this.bd && this.lock <= 0 && this.doneAt === null;
    this.hov = free && !isTouch() && mouse.has && !mouse.idle ? this.pickAt(x, y, .55) : null;
    if (mouse.cancel) { mouse.cancel = false; this.path = []; }
    if (mouse.clicked) {
      mouse.clicked = false; this.path = [];
      if (free) {
        const c = this.chip(); if (c && Math.abs(mouse.x - c[0]) < 90 && Math.abs(mouse.y - c[1]) < 18) { this.straight = !this.straight; this.tip = null; Sfx.play('pop'); return; }
        const kb = this.knobs().find(k => Math.hypot(k[2] - x, k[3] - y) < this.u * .5);
        if (kb) { this.shift(kb[0], kb[1]); return; }
        const o = this.pickAt(x, y, .62); if (o) { this.path = [o]; this.idle = 0; Sfx.play('grab'); }
      }
    }
    if (!this.path.length) return;
    if (mouse.down) {
      const o = this.pickAt(x, y, .5); if (!o) return;
      const L = this.path, i = L.findIndex(c => c.q === o.q);
      if (i >= 0) { if (i === L.length - 2) L.pop(); return; } // назад по линии
      if (L.length >= 3 || !this.near(L[L.length - 1], o)) return;
      if (L.length === 2 && !this.lineOk(L[0], L[1], o)) return;
      L.push(o); Sfx.play('pert', L.length);
    } else this.act();
  },
  teach(dt) {
    if (!this.bd || this.lock > 0 || this.mrg.length) return;
    const R = this.bd.rows, mv = () => this.moves(R);
    Spot.show(this.mid(), 'Нить кварков', 'кварки не живут поодиночке: их держит струна. Кварков три цвета и две формы', 3);
    const m0 = Spot.had('Белое') ? null : mv()[0];
    if (m0 && Spot.had('Нить кварков')) Spot.show(m0[1].q, 'Белое', 'три соседа трёх разных цветов вместе белые. Зажми одного, проведи линию через двух других и отпусти', 1.2);
    if (!this.swapOn && this.made.p + this.made.n >= 2 && this.left() >= 3) {
      this.swapOn = true; const q = R.flatMap(r => r.q)[1];
      if (q) Spot.show(q, 'Обмен цветом', `проведи от кварка к соседу и отпусти: глюон поменяет их цвета местами. У тебя глюонов ${this.gl}, новый даёт каждый протон и нейтрон`, 1.1);
    }
    // ходы кончились: сказать, а если и обмен не поможет — нить рвётся
    if (!mv().length) {
      if (this.hopeless()) {
        this.tearOn = true; Spot.show(this.mid(), 'Ходов не осталось', 'нить рвётся: что не стало белым, уйдёт в чужие нити, и приходит новая', 2.4, () => this.hopeless());
        if ((this.deadT += dt) > 1.8) this.endBoard(false);
      } else {
        this.tearOn = true; tipMsg('th:swap', 'Троек нет: проведи по двум соседям, и они обменяются цветом');
        Spot.show({ x: 0, y: 0, sel: '#shop [data-k="tear"]' }, 'Порвать нить', 'не хочешь тратить глюоны: порви нить, остаток уйдёт в чужие нити, и придёт новая', 0, () => !!this.bd && !this.moves(this.bd.rows).length);
      }
    } else this.deadT = 0;
    // подсказка хода: долго стоит — светится тройка, ведущая к чистой нити; в проверке вдвое позже
    if (!Talk.blocked()) this.idle += dt;
    const lim = (this.fin ? 2 : 1) * (this.made.p + this.made.n < 3 ? 6 : TH_LEAD);
    if (!this.tip && this.idle > lim && this.gl >= 0) { this.noD = !!this.fin && this.fin.k === 'order'; const s = this.solve(R, 400) || mv()[0]; this.noD = false; if (s) this.tip = s.map(c => c.q); }
  },
  mid() { return this.midO || (this.midO = { x: 0, y: 0 }), Object.assign(this.midO, { x: this.C.x, y: this.C.y }); },
  update(dt, act) {
    const live = act && G.started, run = live && !G.prev;
    if (run) this.t += dt;
    if (live) { this.banner += dt; if (this.doneAt === null && run) this.clock += dt; }
    for (const f of this.floats) f.t += dt;
    this.floats = this.floats.filter(f => f.t < 1.6);
    this.lay(this.path.length ? 0 : 1 - Math.exp(-dt * 4));
    P.vx = P.vy = 0; this.lock -= dt;
    if (this.bd) { this.bd.t += dt; for (const r of this.bd.rows) for (const q of r.q) { const k = 1 - Math.exp(-dt * 9); q.x += (q.gx - q.x) * k; q.y += (q.gy - q.y) * k; q.t += dt; if (q.fl0 > 0) q.fl0 -= dt; } }
    for (const m of this.mrg) if ((m.t += dt) >= TH_MRG) this.born(m);
    this.mrg = this.mrg.filter(m => m.t < TH_MRG);
    for (const o of this.away) { o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; }
    this.away = this.away.filter(o => o.t < 1.5);
    for (const o of this.pi) { o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; }
    this.pi = this.pi.filter(o => o.t < 1.2);
    this.drift(dt);
    if (!run) { if (act) mouse.clicked = false; return; }
    this.tickChapter();
    if (this.doneAt === null) {
      if (this.chap >= 2 && !this.mk) this.mk = { ...this.made };
      const c0 = TH_CH[this.chap], waitFin = c0 && c0.fin && !this.fin && this.fins[c0.fin] === undefined, waitCh = this.chapOf() > this.chap && (this.chapOf() % 1 > 0 || this.chap === 0);
      this.input();
      if (this.bd && !this.left() && !this.mrg.length) this.endBoard(true);
      const all = this.steps().every(s => s.d);
      if (!all && !this.bd && !waitFin && !waitCh && !this.mrg.length && (this.nextT -= dt) <= 0) this.nextBoard();
      if (all && !this.bd && !this.mrg.length && (this.nextT -= dt) <= 0) { this.doneAt = this.clock; this.endCd = 5; this.bd = null; tickStars(this.stars, true, () => { this.kn += 10; }, false); Sfx.play('goal'); this.float(this.C.x, this.C.y - 1, 'вещество для ядер готово ✓', [140, 235, 170], 20); }
      this.teach(dt);
      tickStars(this.stars, false, () => { this.kn += 10; this.float(this.C.x, this.C.y - 2, '★ +10 ✦', GOLD, 17); });
    } else mouse.clicked = false;
    if (this.endCd > 0 && (this.endCd -= dt) <= 0 && !this.advanced) { this.advanced = true; advance(); }
  },
  // поле вокруг нитей: белое плывёт, на нити не заходит, из кадра не уходит
  drift(dt) {
    const B = this.bd, [hw, hh] = halfView(refZ()), tall = this.tall(), z = refZ();
    const L = B ? (B.n / 2 + .9) * this.u : 2, T = B ? (B.rows.length / 2 * 1.3 + .6) * this.u : .8, bx = tall ? T : L, by = tall ? L : T;
    const top = -hh + Math.min((G.taskY || 120) + 34, G.H * .4) / z, bot = hh - (G.H - Math.min(aboveShop(), G.H - 84)) / z - .75; // не под панелью задания и не на строке внизу
    for (const w of this.white) {
      w.t += dt; w.vx += randn() * .35 * Math.sqrt(dt); w.vy += randn() * .35 * Math.sqrt(dt);
      const dx = w.x - this.C.x, dy = w.y - this.C.y, ox = bx + .4 - Math.abs(dx), oy = by + .4 - Math.abs(dy);
      if (ox > 0 && oy > 0) { if (ox < oy || w.t < .6 && bx < by) w.vx += Math.sign(dx || 1) * 6 * dt * (1 + ox); else w.vy += Math.sign(dy || 1) * 6 * dt * (1 + oy); }
      const px = w.x - cam.x, py = w.y - cam.y;
      if (px > hw - .6) w.vx -= 8 * dt; if (px < -hw + .6) w.vx += 8 * dt; if (py > bot) w.vy -= 8 * dt; if (py < top) w.vy += 8 * dt;
      if (isTouch() && px > hw - 84 / z && py > hh - 390 / z) { w.vy -= 10 * dt; w.vx -= 2 * dt; } // не под столбцом кнопок
      const k = Math.exp(-dt * .8); w.vx *= k; w.vy *= k; w.x += w.vx * dt; w.y += w.vy * dt;
    }
    for (let i = 0; i < this.white.length; i++) for (let j = i + 1; j < this.white.length; j++) {
      const a = this.white[i], b = this.white[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6; if (d > .62) continue;
      const f = (.62 - d) * 4 * dt / d; a.vx -= dx * f; a.vy -= dy * f; b.vx += dx * f; b.vy += dy * f;
    }
  },
  tally() {
    const { p, n } = this.np(), s = this.st, f = this.fins;
    return { name: 'Адроны', rows: [['⏱ уровень', fmtClock(this.doneAt ?? this.clock)], ['к ядрам: p⁺ · n⁰', `${p} · ${n}`], ['ходов', s.turns], ['нитей дочиста · порвано', `${s.clean} · ${s.torn}`], ['обменов · сдвигов', `${s.swaps} · ${s.shifts}`], ['ушло в чужие нити', s.lost],
      ['«Белая нить» · «Заказ» · «Узел»', `${f.white ?? 0}/3 · ${f.order ?? 0}/6 · ${f.knot ?? 0}`]], stars: this.stars || [] };
  },
  // чит: все законы, доска узла; ещё раз — конец уровня
  cheat() {
    this.cheated = true; if (this.fins.knot === undefined && this.chap < 3) { for (const k of ['delta', 'row2', 'row3', 'link', 'shift']) this.buys.add(k); this.fins.white = this.fins.white ?? 0; this.fins.order = this.fins.order ?? 0; this.made.p += 4; this.made.n += 3; this.st.clean++; this.st.big++; this.st.cross = 2; this.swapOn = this.tearOn = true; this.mk = { p: 0, n: 0 }; this.fin = null; this.bd = null; this.nextT = .2; this.kn += 100; this.chap = 3; return; }
    while (this.white.length < TH_GOAL) { const a = Math.random() * TAU, k = this.white.length % 4 ? 'p' : 'n'; this.white.push({ kind: k, fl: k === 'p' ? ['u', 'u', 'd'] : ['u', 'd', 'd'], x: this.C.x + Math.cos(a) * 4, y: this.C.y + Math.sin(a) * 3, vx: 0, vy: 0, t: 9, dl: 0, id: this.id++, dead: false }); }
    Object.assign(this.fins, { white: 0, order: 0, knot: 0 }); this.st.shifts++; this.fin = null; this.bd = null;
  },

  // ---------- рисование ----------
  drawQ(q, r, al) {
    const [x, y] = W2S(q.x, q.y), c = QCOL[q.col]; if (!onScreen(x, y, r * 3)) return;
    glow(x, y, r * 2.2, c, .3 * al);
    if (q.fl0 > 0) ring(x, y, r * (1.2 + 1.2 * (.6 - q.fl0)), c, q.fl0 / .6 * al, 3);
    quark(x, y, r, c, q.fl, false, al);
    for (let t = 0; t <= q.col; t++) ball(x + (t - q.col / 2) * r * .42, y, Math.max(1.5, r * .15), [255, 255, 255], .9 * al); // цвет — ещё и точками
  },
  draw(al) {
    ctx.globalAlpha = 1; const z = cam.z, B = this.bd, r = this.u * z * .3;
    for (const w of this.white) this.drawW(w, al);
    for (const o of this.pi) { const [x, y] = W2S(o.x, o.y), a = (1 - o.t / 1.2) * al; glow(x, y, 14, PI_C[o.pk], .6 * a); label(HSYM[o.pk], x, y - 12, 12, PI_C[o.pk], a, 800); }
    for (const o of this.away) this.drawQ(o, r, al * (1 - o.t / 1.5));
    if (B) {
      // связь между нитями: лёгкая сетка
      if (this.has('link')) B.rows.forEach((row, k) => row.q.forEach((q, i) => { for (let dx = -1; dx <= 1; dx++) { const o = this.cell(B.rows, k + 1, row.off + i + dx); if (!o || this.straight && B.rows.length < 3) continue; const [x1, y1] = W2S(q.x, q.y), [x2, y2] = W2S(o.q.x, o.q.y); line(x1, y1, x2, y2, [255, 255, 255], (dx ? .07 : .13) * al, 1); } }));
      B.rows.forEach((row, k) => this.drawStr(row.q, k, al));
      for (const row of B.rows) for (const q of row.q) this.drawQ(q, r, al);
      if (this.tip) for (const q of this.tip) { const [x, y] = W2S(q.x, q.y); ring(x, y, r * (1.55 + .12 * Math.sin(G.T * 6)), GOLD, .8 * al, 2); }
      if (this.hov && !this.path.length) { const [x, y] = W2S(this.hov.q.x, this.hov.q.y); ring(x, y, r * 1.45, [255, 255, 255], .6 * al, 1.5); }
      for (const [k, d, x, y] of this.knobs()) { const [sx, sy] = W2S(x, y), near = mouse.has && Math.hypot(mouse.x - sx, mouse.y - sy) < r * 1.7; ring(sx, sy, r * 1.05, GOLD, (near ? .95 : .45) * al, 1.5); label(this.tall() ? d < 0 ? '↑' : '↓' : d < 0 ? '←' : '→', sx, sy, r * 1.1, GOLD, (near ? 1 : .7) * al, 800); }
    }
    for (const m of this.mrg) {
      const k = smooth(0, 1, m.t / TH_MRG), [cx, cy] = W2S(m.x, m.y); glow(cx, cy, this.u * z * (.8 + .7 * k), [255, 255, 255], .5 * k * al);
      for (const q of m.q) { const o = { ...q, x: lerp(q.x, m.x, k), y: lerp(q.y, m.y, k) }; const [x, y] = W2S(o.x, o.y); line(x, y, cx, cy, [255, 255, 255], .5 * al, 2); this.drawQ(o, r * (1 - .4 * k), al * (1 - .6 * k)); }
    }
    ctx.globalAlpha = 1;
  },
  // струна: волнистая линия через кварки, с хвостами в никуда
  /** @param {any[]} q @param {number} k @param {number} al */
  drawStr(q, k, al) {
    if (!q.length) return;
    const z = cam.z, u = this.u * z, tall = this.tall(), P2 = q.map(o => W2S(o.x, o.y)), a = P2[0], b = P2[P2.length - 1];
    const pts = [tall ? [a[0], a[1] - u * .8] : [a[0] - u * .8, a[1]], ...P2, tall ? [b[0], b[1] + u * .8] : [b[0] + u * .8, b[1]]];
    for (let pass = 0; pass < 2; pass++) {
      ctx.beginPath();
      pts.forEach(([x, y], i) => {
        if (!i) { ctx.moveTo(x, y); return; }
        const [x0, y0] = pts[i - 1], n = 6;
        for (let j = 1; j <= n; j++) { const s = j / n, w = Math.sin(s * TAU + G.T * 3 + i + k) * u * .05 * Math.sin(s * Math.PI); ctx.lineTo(lerp(x0, x, s) + (tall ? w : 0), lerp(y0, y, s) + (tall ? 0 : w)); }
      });
      ctx.strokeStyle = rgb(pass ? [255, 235, 215] : [255, 150, 110], (pass ? .55 : .16) * al); ctx.lineWidth = pass ? 1.6 : u * .22; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    }
  },
  drawW(w, al) {
    const z = cam.z, [x, y] = W2S(w.x, w.y), r = .3 * z * popIn(appear(w.t * 2)), c = w.kind === 'delta' ? [255, 200, 130] : NP_C[w.kind]; if (!onScreen(x, y, r * 3)) return;
    glow(x, y, r * 1.8, c, .22 * al); ball(x, y, r * .8, mixc(c, [255, 255, 255], .25), .5 * al); ring(x, y, r, c, .8 * al, 2);
    w.fl.forEach((f, i) => { const a = G.T * .7 + w.id + i * TAU / 3; quark(x + Math.cos(a) * r * .45, y + Math.sin(a) * r * .45, r * .2, mixc(QCOL[i], [255, 255, 255], .55), f, false, al); });
    tag(w.kind === 'delta' ? `Δ ${w.dl}` : HSYM[w.kind], x, y - r - 10, 12, c, .9 * al, 800);
  },
  drawPlayer(al) {
    const L = this.path, z = cam.z, r = this.u * z * .3, J = this.judge();
    if (L.length) {
      const c = !J ? [255, 255, 255] : J.ok ? J.k === 'swap' ? [255, 222, 120] : Q_OK : J.k === 'go' ? [235, 235, 245] : Q_NO, S = L.map(o => W2S(o.q.x, o.q.y));
      for (let i = 1; i < S.length; i++) line(S[i - 1][0], S[i - 1][1], S[i][0], S[i][1], c, .9 * al, Math.max(4, r * .45));
      if (L.length < 3 && mouse.down) line(S[S.length - 1][0], S[S.length - 1][1], mouse.x, mouse.y, c, .35 * al, 2);
      for (const [x, y] of S) ring(x, y, r * 1.5, c, .95 * al, 2.5);
      if (J) { const mx = S.reduce((s, p) => s + p[0], 0) / S.length, my = Math.min(...S.map(p => p[1])) - r * 2.6 - 8; ctx.font = '800 16px system-ui,sans-serif'; const w = ctx.measureText(J.txt).width / 2 + 16; tag(J.txt, clamp(mx, w, Math.max(w, G.W - w)), my, 16, c, al, 800); }
    } else if (this.tip && !Talk.blocked() && this.made.p + this.made.n < 2 && this.bd) { // призрак жеста: курсор ведёт линию по тройке
      const S = this.tip.map(q => W2S(q.x, q.y)), k = (G.T % 2.4) / 2.4, s = smooth(.15, .75, k) * 2, i = Math.min(1, Math.floor(s)), f = s - i, x = lerp(S[i][0], S[i + 1][0], f), y = lerp(S[i][1], S[i + 1][1], f);
      ghostCursor(x, y, k > .1 && k < .8, al * .85 * smooth(0, .1, k) * (1 - smooth(.88, 1, k)));
    }
    for (const fl of this.floats) { const [fx, fy] = W2S(fl.x, fl.y); labelIn(fl.txt, fx, fy - 16 - fl.t * 26, fl.sz, fl.c, clamp(1.6 - fl.t, 0, 1), 700); }
    ctx.globalAlpha = 1;
  },
  overlay(al) {
    if (!G.started || this.advanced) return;
    const end = this.doneAt !== null, { p, n } = this.np();
    hudClock(al, (end ? '✓ ' : '') + fmtClock(this.doneAt ?? this.clock), end ? [140, 235, 170] : [255, 255, 255], this.bal(), []);
    if (!G.prev) hudTask(al, this.tk, `${G.W < 520 ? '' : 'УРОВЕНЬ 2 · '}ГЛАВА ${Math.max(1, Math.floor(this.chap))} ИЗ ${TH_CHN}`, this.steps(), this.stars, `К ядрам: ${p} p⁺ · ${n} n⁰`);
    if (!G.prev && !end && this.chap >= 1) {
      const y = Math.min(aboveShop() - 2, G.H - (isTouch() ? 114 : 84)), g = this.swapOn ? `глюоны ${'●'.repeat(this.gl)}${'○'.repeat(TH_GLM - this.gl)} · ` : '', s = this.has('shift') ? `сдвиг ${this.shiftOk ? '●' : '○'} · ` : '';
      if (p + n) label(`${g}${s}в поле ${p} p⁺ ${n} n⁰`, G.W / 2, y, G.W < 520 ? 13 : 15, [225, 220, 240], .9 * al, 700);
      const c = this.chip(); if (c) { ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.roundRect(c[0] - 90, c[1] - 15, 180, 30, 15); ctx.fill(); label(`линии: ${this.straight ? 'только прямые' : 'любые'}`, c[0], c[1], 13, GOLD, .9 * al, 700); }
    }
    hudBanner(this.banner, 'УРОВЕНЬ 2 · 10⁻⁶ с', 'Адроны', 'нить кварков: всё должно стать белым', al, 'из кварков выйдут протоны и нейтроны: без них не будет ядер');
    ctx.globalAlpha = 1;
  },
  restH() { return 40; },
  viewR() { return QK_VIEW; },
  showCodex() { return false; },
  hud() { return { title: '', sub: 'T ≈ 150 МэВ', lines: [], goal: '', laws: [] }; },
};
