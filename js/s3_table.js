"use strict";
/* Уровень 6. Молекулы — стол элементов (автор 05.12, уроки 234–235; прежний уровень с рогаткой — s3_molecules.js, ?mol=0).
   Стол посреди облака. Карточка — кусок со строением: атомы, связи, кратность; одинаковые лежат стопкой с числом.
   Точки у атома — свободные связи (валентность VAL: H 1, O 2, N 3, C 4, S 2, P 5).
   Глаголы: зажать карточку за атом и отпустить на атоме другой — связь, если у обоих есть свободная; кликнуть связь —
   кратнее (одинарная → двойная → тройная); правая кнопка по связи (на сенсоре — задержать палец) — разорвать;
   кликнуть атом в облаке — он летит на стол; отпустить готовое в котле — бульон; отпустить в облаке — выбросить.
   Источники карточек: перенос из «Атомов» (CARRY_K.molecules), добыча из облака, свой стол и законы (урок 238): карточку со
   стола отпускаешь в «Закон» — Вселенная сама рождает такие же в облаке (атом — «Приток», остальное — «Синтез»), свободных атомов
   облака не трогает; забирать сваренное — кликом или зажать и тащить на стол. Чего не принёс — под замком: законы его не делают,
   в облаке он редок.
   Часов нет: конец — глицин, двенадцать открытий каталога, полный котёл и вызов «Мастерская» (урок 240). Каталог, каркасы и опознание (COMP, SK, VAL, partOf, ckey, heavy, soupSvg, CHEM),
   ценность бульона (M_SV…) — общие с s3_molecules.js (классические скрипты делят глобальные const). */

// стол: мест TB_SLOTS (стопка — одно место); законов работает не больше TB_LAWS; закон рождает своё раз в TB_LAW_T с, пока
// несобранного в облаке меньше TB_POOL, и платит TB_PAY ✦ за каждое; первый закон стоит TB_COST ✦, каждый следующий на TB_COST_UP
// дороже; водорода на столе с начала TB_H0; с титула — стартовый набор TB_START (без замков)
const TB_SLOTS = 24, TB_LAWS = 4, TB_LAW_T = 7, TB_POOL = 3, TB_PAY = 2, TB_COST = 10, TB_COST_UP = 5, TB_H0 = 10;
const TB_START = /** @type {Record<string, number>} */ ({ C: 4, N: 3, O: 6, P: 2, S: 1 });
// облако: свободного водорода держится TB_H (новый раз в TB_HDRIP с), тяжёлых — по норме TB_HEAVY (недостающий раз в TB_DRIP с);
// чего не принёс — раз в TB_RARE с; всего в облаке не больше TB_CAP кусков; TB_BL — длина связи в мире
const TB_H = 8, TB_HDRIP = 1.5, TB_DRIP = 5, TB_RARE = 30, TB_CAP = 40, TB_BL = 5;
const TB_HEAVY = /** @type {[string, number][]} */ ([['C', 2], ['N', 1], ['O', 2], ['P', 1], ['S', 1]]);
// интенсивность (автор 06.12, урок 253): у каждого элемента шкала 0…1, шанс облака родить атом за dt — шкала × dt / период
// (водород TB_HDRIP, тяжёлые TB_DRIP; не принёс — шкала TB_DRIP / TB_RARE). Забрал из облака атом — его шкала падает на
// TB_IDROP × период / TB_DRIP (за тяжёлый ровно TB_IDROP), не ниже TB_IMIN; сама растёт обратно на TB_IREC в секунду до своего уровня.
// Три одинаковых соединения (TB_THREE), отпущенных в облако, открывают в лавке покупку: TB_BUY ✦ за тяжёлый атом; покупка убирает
// их из облака, роняет шкалы их элементов, как будто столько атомов собрано, и заводит шкалу соединения: по полной оно
// рождается раз в TB_CT с, несобранного не больше TB_POOL. Шкал соединений не больше TB_SPREADS; полоса шкал над столом — TB_BAR_H px
const TB_IDROP = .04, TB_IREC = .003, TB_IMIN = .1, TB_THREE = 3, TB_BUY = 8, TB_CT = 8, TB_SPREADS = 4, TB_BAR_H = 28;
// ввод: дальше TB_DRAG px — перетаскивание, а не клик; задержать палец на связи TB_LP с — разорвать (сенсор)
const TB_DRAG = 8, TB_LP = .5;
// место под лавкой от низа экрана, px: стол встаёт над ним и не прыгает, когда лавка появляется; карточка не шире TB_CW px;
// место «Закон» высотой TB_LAW_H px — под котлом (на узком экране — рядом с ним)
const TB_SHOP_H = 100, TB_CW = 112, TB_LAW_H = 84;
// главы (как у уровней 1–4: похвала, BEAT_T, лента «Глава M из K»); в конце «Венца» — вызов «Мастерская» (автор 05.12, урок 240):
// TB_EX_T с собирай разные молекулы, очко за тяжёлый атом; каталог: TB_FIND открытий из 22 — шаг «Венца»
const TB_CHN = 4, TB_EX_T = 60, TB_FIND = 12;
/** @type {Record<number, { n: string, line: string, k?: string, exam?: string }>} */
const TB_CH = {
  1: { n: 'Стол', line: 'Твои атомы на столе.\nЗажми атом и отпусти на другом.\nОни сцепятся.' },
  2: { n: 'Закон', line: 'Научи Вселенную своему.\nОтпусти карточку в «Закон».\nТакие будут рождаться в облаке сами.' },
  3: { n: 'Связи', line: 'Кликни связь: она станет двойной.\nЕщё раз: тройной.\nГотовое отпускай в котёл.' },
  4: { n: 'Венец', line: 'Венец облака: глицин.\nК нему ведут HCN и формамид.\nКотёл ждёт десять молекул.' },
  4.5: { n: 'Мастерская', line: `${TB_EX_T} секунд. Собирай разные молекулы.\nКаждая: очко за тяжёлый атом в ней.\nОдна и та же второй раз не в счёт.`, k: 'shop', exam: 'm.shop' },
};
Object.assign(EXAM_U, { 'm.shop': 'очков' }); // единица рекорда на экране «Вызов»
// испытание ★: ценность котла
const TB_STAR_V = 1600;

// ---------- кусок: { el: элементы, b: [[i, j, кратность]], k: ключ строения, xy: раскладка, dots: свободные связи } ----------
/** @typedef {{ el: string[], b: number[][], k: string, xy: number[][], dots: number[][], ext: number[] }} TbPiece */
/** шкала интенсивности: id — элемент или ключ строения соединения, v — сейчас, base — к чему растёт, T — период по полной, cap — несобранного в облаке не больше, hit — когда упала
 * @typedef {{ id: string, f: string, p: TbPiece, atom: boolean, v: number, base: number, T: number, cap: number, hit: number }} TbBar */
/** свободных связей у атома i @param {{ el: string[], b: number[][] }} p @param {number} i */
const tbFree = (p, i) => VAL[p.el[i]] - p.b.reduce((s, x) => s + (x[0] === i || x[1] === i ? x[2] : 0), 0);
/** @param {{ el: string[], b: number[][] }} p */
const tbFreeAll = p => p.el.reduce((s, _, i) => s + tbFree(p, i), 0);
/** @param {{ el: string[] }} p */
const tbCounts = p => { /** @type {Record<string, number>} */ const c = {}; for (const e of p.el) c[e] = (c[e] || 0) + 1; return c; };
/** соседи атомов: [j, кратность] @param {{ el: string[], b: number[][] }} p */
const tbNb = p => { const nb = p.el.map(() => /** @type {number[][]} */ ([])); for (const [i, j, o] of p.b) { nb[i].push([j, o]); nb[j].push([i, o]); } return nb; };
// ключ строения: одинаковые куски — одна стопка. Уточнение меток по соседям (как у Вейсфейлера — Лемана), три круга: для
// молекул стола (до двух десятков атомов, без колец) различает изомеры (этанол и эфир, ·CH₂OH и ·OCH₃)
/** @param {{ el: string[], b: number[][] }} p */
function tbKey(p) {
  const nb = tbNb(p); let lab = p.el.slice();
  for (let r = 0; r < 3; r++) { const L = lab; lab = L.map((_, i) => p.el[i] + '(' + nb[i].map(([j, o]) => o + L[j]).sort().join(',') + ')'); }
  return lab.slice().sort().join('|');
}
// раскладка на плоскости: дерево от самого связанного тяжёлого атома; у атома направления поровну — к соседям и свободным
// связям; у атома с двумя направлениями — угол 120° (зигзаг), а не прямая
/** @param {{ el: string[], b: number[][] }} p */
function tbLay(p) {
  const n = p.el.length, nb = tbNb(p), xy = /** @type {number[][]} */ (Array(n)), dots = /** @type {number[][]} */ ([]);
  const hv = (/** @type {number} */ i) => p.el[i] !== 'H';
  let root = 0; for (let i = 1; i < n; i++) if ((hv(i) && !hv(root)) || (hv(i) === hv(root) && nb[i].length > nb[root].length)) root = i;
  xy[root] = [0, 0];
  /** @type {[number, number, number, number][]} */
  const q = [[root, -1, -Math.PI / 2, 0]]; // атом, родитель, направление от родителя, глубина
  while (q.length) {
    const [u, par, ain, dep] = /** @type {[number, number, number, number]} */ (q.shift());
    const kids = nb[u].filter(([j]) => j !== par).sort((a, b) => +hv(b[0]) - +hv(a[0])), fr = tbFree(p, u), m = kids.length + fr + (par >= 0 ? 1 : 0);
    /** @type {number[]} */ const ang = [];
    if (par < 0 && m === 2) ang.push(ain - Math.PI / 3, ain + Math.PI / 3);
    else if (par < 0) for (let k = 0; k < m; k++) ang.push(ain + k * TAU / m);
    else if (m === 2) ang.push(ain + (dep % 2 ? 1 : -1) * (Math.PI / 3));
    else for (let k = 1; k < m; k++) ang.push(ain + Math.PI + k * TAU / m);
    let a = 0;
    for (const [j] of kids) { const th = ang[a++] ?? ain, L = hv(u) && hv(j) ? 1 : .78; xy[j] = [xy[u][0] + Math.cos(th) * L, xy[u][1] + Math.sin(th) * L]; q.push([j, u, th, dep + 1]); }
    for (let f = 0; f < fr; f++) dots.push([u, ang[a++] ?? ain + f]);
  }
  for (let i = 0; i < n; i++) if (!xy[i]) xy[i] = [0, 0];
  const R = .42, ext = [Math.min(...xy.map(v => v[0])) - R, Math.min(...xy.map(v => v[1])) - R, Math.max(...xy.map(v => v[0])) + R, Math.max(...xy.map(v => v[1])) + R];
  return { xy, dots, ext };
}
/** @param {string[]} el @param {number[][]} b @returns {TbPiece} */
function tbMk(el, b) { const p = { el, b }; return /** @type {TbPiece} */ ({ el, b, k: tbKey(p), ...tbLay(p) }); }
/** A[i] + B[j] одинарной связью @param {TbPiece} A @param {number} i @param {TbPiece} B @param {number} j */
function tbJoin(A, i, B, j) { const off = A.el.length; return tbMk([...A.el, ...B.el], [...A.b.map(x => x.slice()), ...B.b.map(x => [x[0] + off, x[1] + off, x[2]]), [i, j + off, 1]]); }
/** готовое соединение каталога: каркас SK, водород на свободных связях @param {string} f */
function tbComp(f) {
  if (!SK[f]) return tbMk(['H', 'H'], [[0, 1, 1]]);
  const [els, sb] = SK[f], el = els.slice(), b = sb.map(x => x.slice());
  for (let i = 0; i < els.length; i++) for (let k = tbFree({ el, b }, i); k > 0; k--) { el.push('H'); b.push([i, el.length - 1, 1]); }
  return tbMk(el, b);
}
/** соединение каталога по составу и строению или null @param {{ el: string[], b: number[][] }} p */
function tbIdent(p) { const k = ckey(tbCounts(p)); return COMP.find(x => ckey(x.c) === k && (!SK[x.f] || partOf(x.f, p))) || null; }
// неустойчиво: кислород между двумя разными O или N (O–O–O, N–O–O) — такую связь стол не ставит
/** @param {{ el: string[], b: number[][] }} p */
const tbUnstable = p => { const nb = tbNb(p); return p.el.some((e, i) => e === 'O' && new Set(nb[i].filter(([j]) => p.el[j] === 'O' || p.el[j] === 'N').map(([j]) => j)).size >= 2); };
/** формула: как в каталоге, иначе по Хиллу (C, H, затем по алфавиту) @param {{ el: string[], b: number[][] }} p */
function tbFormula(p) {
  const cp = tbFreeAll(p) === 0 ? tbIdent(p) : null; if (cp) return cp.f;
  if (tbFreeAll(p) > 0 && p.el.length > 1 && tbHeavyN(p)) return '·' + tbCond(p);
  const c = tbCounts(p), o = (/** @type {string} */ k) => k === 'C' ? 0 : k === 'H' ? 1 : 2; // готовое не из каталога — по Хиллу
  return Object.keys(c).sort((a, b) => o(a) - o(b) || a.localeCompare(b)).map(k => k + (c[k] > 1 ? sub(c[k]) : '')).join('');
}
// обрывок пишется цепочкой от атома со свободной связью: тяжёлый атом и его водороды (·CH₂OH, ·OCH₃, ·COOH, ·NH₂) —
// так изомеры различимы и видно, где цепляться; одинаковые подряд без водорода — числом (·O₂, ·N₂)
/** @param {{ el: string[], b: number[][] }} p */
function tbCond(p) {
  const nb = tbNb(p), hv = (/** @type {number} */ i) => p.el[i] !== 'H', deg = (/** @type {number} */ i) => nb[i].filter(([j]) => hv(j)).length;
  const hs = p.el.map((_, i) => i).filter(hv), fr = hs.filter(i => tbFree(p, i) > 0);
  const st = (fr.length ? fr : hs).sort((a, b) => deg(a) - deg(b) || a - b)[0], seen = new Set(), tok = /** @type {[string, number][]} */ ([]);
  const go = (/** @type {number} */ u) => { seen.add(u); tok.push([p.el[u], nb[u].filter(([j]) => !hv(j)).length]); for (const [j] of nb[u]) if (hv(j) && !seen.has(j)) go(j); };
  go(st);
  /** @type {[string, number, number][]} */ const m = [];
  for (const [e, h] of tok) { const l = m[m.length - 1]; if (l && !h && !l[1] && l[0] === e) l[2]++; else m.push([e, h, 1]); }
  return m.map(([e, h, k]) => e + (k > 1 ? sub(k) : '') + (h ? 'H' + (h > 1 ? sub(h) : '') : '')).join('');
}
/** связь bi: кратная — на одну слабее, одинарная — два куска @param {TbPiece} p @param {number} bi @returns {TbPiece[]} */
function tbCut(p, bi) {
  const [i, j, o] = p.b[bi];
  if (o > 1) return [tbMk(p.el.slice(), p.b.map((x, k) => k === bi ? [i, j, o - 1] : x.slice()))];
  const rest = p.b.filter((_, k) => k !== bi), side = new Set([i]), st = [i];
  while (st.length) { const u = /** @type {number} */ (st.pop()); for (const [a, b2] of rest) for (const [x, y] of [[a, b2], [b2, a]]) if (x === u && !side.has(y)) { side.add(y); st.push(y); } }
  const part = (/** @type {boolean} */ inS) => { const idx = p.el.map((_, k) => k).filter(k => side.has(k) === inS), map = new Map(idx.map((k, n) => [k, n]));
    return tbMk(idx.map(k => p.el[k]), rest.filter(x => side.has(x[0]) === inS).map(x => [/** @type {number} */ (map.get(x[0])), /** @type {number} */ (map.get(x[1])), x[2]])); };
  return [part(true), part(false)];
}
const tbHeavyN = (/** @type {{ el: string[] }} */ p) => p.el.filter(e => e !== 'H').length;

const Table = {
  key: 'molecules', name: 'Молекулы', bg: [6, 24, 44], finger: true,
  get controls() { return 'Зажать атом, отпустить на другом · кликнуть связь: кратнее · ' + (isTouch() ? 'задержать палец на связи' : 'правая кнопка по связи') + ': разорвать · кликнуть атом в облаке: на стол'; },
  gest() { return { obj: 'атом: зажать, отпустить на другом · связь: кликнуть', empty: '' }; },

  enter(prev) {
    Object.assign(this, { t: 0, clock: 0, doneAt: null, kn: 0, spent: 0, uni: [], uniOff: new Set(), res: new Set(), found: [], failed: false, banner: -1.5, advanced: false, cheated: false,
      floats: [], said: false, tk: {}, cloud: [], flyers: [], laws: new Map(), press: null, exCh: 0, exT: 0, exRun: null, exRes: {}, exShow: null, exMade: new Set(), catOpen: false, drag: null, hov: null, idle: 0, chap: 0, praised: 0, crownAt: null, art: null, soupList: [], lawT: {},
      st: { bonds: 0, frag: 0, mined: 0, took: 0, dbl: 0, tri: 0, broke: 0, auto: 0, hand: 0, soup: 0, soupV: 0, soupStar: 0, crownStar: 0, thrown: 0, spread: 0 } });
    this.slots = /** @type {({ p: TbPiece, n: number, ns: number } | null)[]} */ (Array(TB_SLOTS).fill(null));
    P.vx = P.vy = 0; if (!prev) P.x = P.y = 0;
    // brought — сколько твоих C, N, O, P, S пришло из «Атомов» (null — уровень открыт с титула); starN — с искрой твоей звезды
    this.brought = prev && prev.ions ? /** @type {Record<string, number>} */ ({ C: 0, N: 0, O: 0, P: 0, S: 0 }) : null; this.starN = 0;
    this.putN(tbMk(['H'], []), TB_H0, 0);
    /** @type {{ el: string, x: number, y: number, star: boolean }[]} */ const land = [];
    if (prev && prev.ions) {
      rescale(M_U, P.x, P.y, []); // мир растягивается, камера отъезжает столько же: на экране ничего не прыгает (как у прежних «Молекул»)
      for (const io of prev.ions) {
        const el = atSym(io.Z); if (!CHEM[el] || !CHEM[el].s.length || io.dead || io.ne < io.Z) continue; // только нейтральные; гелий не реагирует
        const x = P.x + (io.x - P.x) * M_U, y = P.y + (io.y - P.y) * M_U, mine = el !== 'H' && (!!io.dn || (!!io.mine && io.Z >= 6)), star = !!io.mine && io.Z >= 6;
        if (mine && el in /** @type {Record<string, number>} */ (this.brought)) { const n = CARRY_K.molecules; /** @type {Record<string, number>} */ (this.brought)[el] += n; if (star) this.starN += n; land.push({ el, x, y, star }); }
        else if (this.cloud.length < TB_CAP / 2) this.addCloud(tbMk([el], []), x, y, (io.vx || 0) * M_U * .3, (io.vy || 0) * M_U * .3);
      }
      for (const [el] of TB_HEAVY) { const n = /** @type {Record<string, number>} */ (this.brought)[el]; if (n) this.putN(tbMk([el], []), n, land.filter(o => o.el === el && o.star).length * CARRY_K.molecules); }
    } else for (const el in TB_START) this.putN(tbMk([el], []), TB_START[el], 0);
    // чего не принёс — под замком: законы его не делают, в облаке он редок
    this.locked = new Set(this.brought ? TB_HEAVY.map(([e]) => e).filter(e => !(/** @type {Record<string, number>} */ (this.brought)[e] > 0)) : []);
    // шкалы интенсивности: водород и тяжёлые; чего не принёс — низкая (раз в TB_RARE с по полной своей)
    /** @type {TbBar[]} */
    this.bars = ['H', ...TB_HEAVY.map(([e]) => e)].map(e => this.mkBar(tbMk([e], []), e === 'H' ? TB_HDRIP : TB_DRIP, this.locked.has(e) ? TB_DRIP / TB_RARE : 1, e === 'H' ? TB_H : /** @type {[string, number]} */ (TB_HEAVY.find(q => q[0] === e))[1]));
    this.land = land.slice(0, 24); // сцена входа: твои атомы летят из туманности в свои стопки (когда стол встанет на экран)
    if (!this.cloud.length) { // облако с первой секунды: водород и по атому недостающих (с титула — всех)
      const [hw, hh] = halfView(zoomFor(this));
      for (const e of ['H', 'H', 'H', 'H', 'H', ...TB_HEAVY.map(([q]) => q).filter(q => !this.locked.has(q))]) this.addCloud(tbMk([e], []), P.x + rnd(-hw, hw) * .9, P.y + rnd(-hh, hh) * .8).age = 2;
    }
    this.stars = pickStars(this.starPool());
  },
  float(x, y, txt, c = [140, 220, 255], sz = 14) { this.floats.push({ x, y, t: 0, txt, c, sz }); Fly.from(x, y, txt); },
  /** точка экрана → мир, для всплывающих и стоп-кадров @param {number} sx @param {number} sy @param {number} [r] радиус в px */
  wo(sx, sy, r = 0) { const [x, y] = S2W(sx, sy); return { x, y, R: r / (cam.z || 1) }; },

  // ---------- стол ----------
  /** положить n кусков p (ns из них — с искрой звезды); pref — место, если свободно; -1 — места нет @param {TbPiece} p @param {number} n @param {number} ns @param {number} [pref] */
  putN(p, n, ns, pref = -1) {
    const S = this.slots, i = S.findIndex(s => s && s.p.k === p.k);
    if (i >= 0) { /** @type {any} */ (S[i]).n += n; /** @type {any} */ (S[i]).ns += ns; return i; }
    const j = pref >= 0 && !S[pref] ? pref : S.findIndex(s => !s); if (j < 0) return -1;
    S[j] = { p, n, ns }; return j;
  },
  /** взять один кусок из стопки s: true — он с искрой твоей звезды (такие берутся первыми) @param {number} s */
  take(s) {
    const S = /** @type {{ p: TbPiece, n: number, ns: number }} */ (this.slots[s]), star = S.ns > 0;
    if (star) S.ns--; S.n--; if (S.n <= 0) this.slots[s] = null; return star;
  },
  /** влезут ли новые куски ps, если из стопок uses уйдёт по одному (uses — индексы, можно повторять) @param {TbPiece[]} ps @param {number[]} uses */
  fits(ps, uses) {
    const left = this.slots.map(s => s ? s.n : 0); for (const u of uses) left[u]--;
    const keys = new Set(this.slots.map((s, i) => s && left[i] > 0 ? s.p.k : null).filter(Boolean));
    let free = left.filter((n, i) => !this.slots[i] || n <= 0).length;
    for (const p of ps) if (!keys.has(p.k)) { if (free <= 0) return false; free--; keys.add(p.k); }
    return true;
  },
  /** @param {TbPiece} p @param {number} sx @param {number} sy */
  full(sx, sy) { const o = this.wo(sx, sy); this.float(o.x, o.y, 'стол полон. Готовое отпусти в котле', [255, 170, 140], 14); Sfx.play('fizzle'); tipMsg('tb:full', isTouch() ? 'Стол полон. Готовое отпусти в котле, лишнее в облаке. Задержи палец на связи, и она порвётся' : 'Стол полон. Готовое отпусти в котле, лишнее в облаке. Правая кнопка по связи её рвёт'); },
  /** отказ: строка у места @param {number} sx @param {number} sy @param {string} t */
  no(sx, sy, t) { const o = this.wo(sx, sy); this.float(o.x, o.y, t, [255, 170, 140], 14); Sfx.play('fizzle'); },

  // связь A[i]–B[j] рукой: проверить, взять по одному, положить новое
  /** @param {number} sa @param {number} i @param {number} sb @param {number} j @param {number} sx @param {number} sy */
  join(sa, i, sb, j, sx, sy) {
    const SA = this.slots[sa], SB = this.slots[sb]; if (!SA || !SB) return;
    if (sa === sb && SA.n < 2) return; // сам на себя — отмена
    const A = SA.p, B = SB.p;
    if (tbFree(A, i) < 1) { this.no(sx, sy, `у ${A.el[i]} нет свободной связи`); return; }
    if (tbFree(B, j) < 1) { this.no(sx, sy, `у ${B.el[j]} нет свободной связи`); return; }
    const R = tbJoin(A, i, B, j);
    if (tbUnstable(R)) { this.no(sx, sy, 'так не держится'); return; }
    if (!this.fits([R], [sa, sb])) { this.full(sx, sy); return; }
    const s1 = this.take(sa), s2 = this.take(sb), star = s1 || s2;
    this.putN(R, 1, star ? 1 : 0, this.slots[sb] ? -1 : sb);
    this.st.bonds++; if (A.el.length > 1 && B.el.length > 1) this.st.frag++;
    Sfx.play('snap'); const o = this.wo(sx, sy); fxFlash(o.x, o.y, 6, [190, 230, 255], .35);
    this.made(R, star, sx, sy);
  },
  // клик по связи: кратнее, если у обоих концов есть свободные связи
  /** @param {number} s @param {number} bi @param {number} sx @param {number} sy */
  bondUp(s, bi, sx, sy) {
    const S = this.slots[s]; if (!S) return;
    const p = S.p, [i, j, o] = p.b[bi];
    if (o >= 3) { this.no(sx, sy, 'тройная: крепче не бывает'); return; }
    if (tbFree(p, i) < 1 || tbFree(p, j) < 1) { this.no(sx, sy, `нужны свободные связи у ${p.el[i]} и у ${p.el[j]}`); return; }
    const R = tbMk(p.el.slice(), p.b.map((x, k) => k === bi ? [i, j, o + 1] : x.slice()));
    if (!this.fits([R], [s])) { this.full(sx, sy); return; }
    const star = this.take(s); this.putN(R, 1, star ? 1 : 0, this.slots[s] ? -1 : s);
    if (o + 1 === 2) this.st.dbl++; else this.st.tri++;
    Sfx.play('snap'); const w = this.wo(sx, sy); fxRing(w.x, w.y, 3, [190, 230, 255], 14, .4);
    this.made(R, star, sx, sy);
  },
  // правая кнопка по связи: кратная — слабее, одинарная — два куска
  /** @param {number} s @param {number} bi @param {number} sx @param {number} sy */
  cut(s, bi, sx, sy) {
    const S = this.slots[s]; if (!S) return;
    const parts = tbCut(S.p, bi);
    if (!this.fits(parts, [s])) { this.full(sx, sy); return; }
    const star = this.take(s), big = parts.length > 1 && tbHeavyN(parts[1]) > tbHeavyN(parts[0]) ? 1 : 0; // искра — с тяжёлым куском
    parts.forEach((q, k) => this.putN(q, 1, star && k === big ? 1 : 0, k === 0 && !this.slots[s] ? s : -1));
    this.st.broke++; Sfx.play('decay');
  },
  // новое на столе: насыщенное из каталога — открытие (+15 ✦), венец — сцена; обрывок — стоп-кадр понятия
  /** @param {TbPiece} p @param {boolean} star @param {number} sx @param {number} sy */
  made(p, star, sx, sy) {
    const o = this.wo(sx, sy);
    if (tbFreeAll(p) > 0) { if (p.el.length > 1 && tbHeavyN(p)) this.spot(o, 'Обрывок', 'у куска остались точки.\nЭто обрывок. Цепляй к нему дальше.'); return; }
    const cp = tbIdent(p);
    if (!cp) { if (tbHeavyN(p)) this.spot(o, 'Не из каталога', 'такой молекулы нет в кодексе.\nВ котёл она пойдёт за полцены.'); return; }
    this.st.hand++; Codex.note('m:' + cp.f);
    const R = this.exRun; // вызов «Мастерская»: разная молекула рукой — очко за тяжёлый атом (одна и та же — не в счёт)
    if (R && R.k === 'shop') {
      if (this.exMade.has(cp.f)) this.float(o.x, o.y - 6, `${cp.f}: уже в счёте`, [200, 210, 225], 13);
      else { const m = Math.max(1, tbHeavyN(p)); this.exMade.add(cp.f); R.n++; R.s += m; this.float(o.x, o.y - 6, `+${m} · ${cp.f}`, GOLD, 15 + m); fxRing(o.x, o.y, 5, GOLD, 30, .6); Sfx.play('star'); }
    }
    if (this.found.includes(cp.f)) { this.float(o.x, o.y, `${cp.f} · ${cp.n}`, [140, 235, 170], 13); return; }
    this.found.push(cp.f); this.kn += 15; Sfx.play('fresh');
    this.float(o.x, o.y, `НОВОЕ: ${cp.f} · ${cp.n} +15 ✦`, [255, 215, 110], 16); fxRing(o.x, o.y, 6, GOLD, 40, .9);
    if (cp.f === CROWN) this.crown(o.x, o.y, star);
  },
  // венец: первая аминокислота — сцена с замедлением
  /** @param {number} x @param {number} y @param {boolean} star */
  crown(x, y, star) {
    this.crownAt = this.clock; if (star) this.st.crownStar++; Sfx.play('upgrade');
    fxRing(x, y, 10, GOLD, 90, 1.6); fxFlash(x, y, 30, [255, 240, 190], .8);
    showScene(`<div class="ck">Венец уровня</div><div class="cn">NH₂–CH₂–COOH · глицин</div><div class="cp">Десять атомов держатся вместе.\nСложнее молекулы в облаке нет.</div>` +
      (star ? '<div class="cg">из вещества твоих звёзд</div>' : ''), 6, SCENE_SLOW);
  },

  // ---------- котёл ----------
  /** сколько соединений f в котле @param {string} f */
  inSoup(f) { return this.soupList.filter((/** @type {any} */ x) => x.f === f).length; },
  /** фосфат и сера, пока их не хватает шагу, — в котёл сверх десяти @param {string} f */
  must(f) { return (f === PHOS && this.inSoup(PHOS) < M_PHOS) || (f === SULF && this.inSoup(SULF) < M_SULF); },
  /** ценность: тяжёлые атомы × связи (как у прежних «Молекул»), с искрой звезды дороже, не из каталога — вполовину
   * @param {TbPiece} p @param {boolean} star @param {boolean} unk */
  soupVal(p, star, unk) { const v = M_SV / 2 * tbHeavyN(p) * p.b.length * (star ? M_SV_STAR : 1); return Math.round(unk ? Math.min(M_SV_UNK_MAX, v * M_SV_UNK) : v); },
  /** в котёл (src: hand — рукой; сваренное законом игрок тоже кладёт сам) @param {TbPiece} p @param {any} cp @param {'hand' | 'auto'} src @param {boolean} star */
  toSoup(p, cp, src, star) {
    const unk = !!cp.unk, v = this.soupVal(p, star, unk), h0 = p.el.findIndex(e => e !== 'H');
    this.st.soup++; this.st.soupV += v; if (star) this.st.soupStar++;
    const g = { a: p.el.map((e, i) => [e, p.xy[i][0] * 15, p.xy[i][1] * 15, star && i === h0 ? 1 : 0]), b: p.b.map(x => x.slice()) }; // портрет — в масштабе прежних «Молекул» (связь ~15)
    this.soupList.push({ f: cp.f, n: cp.n, v, src, star, g, unk });
    return v;
  },
  /** котёл примет? '' — да, иначе почему нет @param {TbPiece} p @param {'hand' | 'auto'} [src] */
  potNo(p, src = 'hand') { void src;
    if (tbFreeAll(p) > 0) return 'в котёл только готовое';
    if (!tbHeavyN(p)) return 'H₂ в котёл не идёт';
    const cp = tbIdent(p), f = cp ? cp.f : '';
    if (this.must(f)) return '';
    if (this.st.soup >= M_SOUP) return 'котёл полон';
    return '';
  },
  /** отпустить стопку s в котле @param {number} s @param {number} sx @param {number} sy */
  toPot(s, sx, sy) {
    const S = this.slots[s]; if (!S) return;
    const why = this.potNo(S.p, 'hand'); if (why) { this.no(sx, sy, why); return; }
    const cp = tbIdent(S.p) || { f: tbFormula(S.p), n: tbFormula(S.p), unk: true }, star = this.take(s), v = this.toSoup(S.p, cp, 'hand', star);
    const g = this.geo(), o = this.wo(g.pot[0] + g.pot[2] / 2, g.pot[1] + 20);
    this.float(o.x, o.y, `${cp.f} · бульон +${v}${star ? ' · твоя звезда' : ''}`, [140, 235, 170], 14); Sfx.play('pop');
  },

  // ---------- облако ----------
  /** @param {TbPiece} p @param {number} x @param {number} y @param {number} [vx] @param {number} [vy] */
  addCloud(p, x, y, vx = randn() * 2, vy = randn() * 2) {
    const o = { p, x, y, vx, vy, a: Math.random() * TAU, w: randn() * .2, age: 0, star: false, law: '', sp: '', own: false, dead: false };
    this.cloud.push(o); return o;
  },
  /** свободный атом el в облаке @param {any} o @param {string} el */
  isAtom(o, el) { return !o.dead && !o.law && o.p.el.length === 1 && o.p.el[0] === el; },
  /** новый кусок из-за края кадра, течение несёт внутрь @param {string} el */
  inflow(el) {
    const [hw, hh] = halfView(), a = Math.random() * TAU, ex = Math.cos(a), ey = Math.sin(a), k = 1 / Math.max(Math.abs(ex) / hw, Math.abs(ey) / hh);
    const o = this.addCloud(tbMk([el], []), cam.x + ex * (k + 6), cam.y + ey * (k + 6)); o.vx = -ex * rnd(5, 9); o.vy = -ey * rnd(5, 9); o.age = 0;
  },
  /** прямоугольники экрана, куда облако не заходит: стол, котёл, «Закон», карточка задания */
  keepOut() {
    const g = this.geo(), R = [[g.x - 12, g.y - 32 - TB_BAR_H, g.w + 24, g.h + 56 + TB_BAR_H], [g.pot[0] - 10, g.pot[1] - 10, g.pot[2] + 20, g.pot[3] + 20], [g.law[0] - 10, g.law[1] - 10, g.law[2] + 20, g.law[3] + 20]];
    const tr = /** @type {number[] | undefined} */ (G.taskRect); if (tr) R.push([tr[0] - 8, tr[1] - 8, tr[2] + 16, tr[3] + 16]);
    const C = this.catGeo(); if (C && !C.narrow) R.push([C.x - 8, C.y - 8, C.w + 16, C.h + 16]);
    // столбец кнопок сенсора и панель «Законы Вселенной»: под ними кусок не взять
    for (const id of isTouch() ? ['tbar', 'uni'] : ['uni']) { const el = document.getElementById(id), r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null; if (r && r.width) R.push([r.left - 8, r.top - 8, r.width + 16, r.height + 16]); }
    return R;
  },
  /** @param {number} dt */
  tickCloud(dt) {
    const run = G.started && !G.prev, z = cam.z || 1, R = this.keepOut(), top = 54, bot = Math.min(aboveShop(), G.H - 60) - 14;
    for (const o of this.cloud) {
      o.age += dt; o.a += o.w * dt;
      const j = 1.6 * Math.sqrt(dt); o.vx += randn() * j; o.vy += randn() * j; const dr = Math.exp(-dt * .5); o.vx *= dr; o.vy *= dr;
      if (run && o.age > 1.2) { // в кадре, мимо стола и карточки
        const [sx, sy] = W2S(o.x, o.y), m = 30;
        if (sx < m) o.vx += 14 * dt; if (sx > G.W - m) o.vx -= 14 * dt; if (sy < top) o.vy += 14 * dt; if (sy > bot) o.vy -= 14 * dt;
        for (const [x, y, w, h] of R) if (sx > x && sx < x + w && sy > y && sy < y + h) {
          const l = sx - x, r = x + w - sx, u = sy - y, d = y + h - sy, mn = Math.min(l, r, u, d), f = 40 * dt / z * 6;
          if (mn === l) o.vx -= f; else if (mn === r) o.vx += f; else if (mn === u) o.vy -= f; else o.vy += f;
        }
      }
      o.x += o.vx * dt; o.y += o.vy * dt;
    }
    this.cloud = this.cloud.filter((/** @type {any} */ o) => !o.dead);
    if (!run) return;
    // приток по шкалам интенсивности (урок 253): шанс за dt — шкала × dt / период, пока несобранного меньше нормы; шкала растёт
    // обратно к своему уровню. Свободные атомы — только для игрока: законы их не трогают (урок 238)
    for (const B of this.bars) {
      if (B.v < B.base) B.v = Math.min(B.base, B.v + TB_IREC * dt);
      if (this.inCloud(B) < B.cap && Math.random() < B.v * dt / B.T) this.birth(B);
    }
    // переполнено — старый свободный водород уходит
    while (this.cloud.length > TB_CAP) { const i = this.cloud.findIndex((/** @type {any} */ o) => this.isAtom(o, 'H')); if (i < 0) break; this.cloud.splice(i, 1); }
  },
  /** кусок облака — на стол: место или -1 (стол полон) @param {any} o @param {number} sx @param {number} sy */
  grab(o, sx, sy) {
    if (!this.fits([o.p], [])) { this.full(sx, sy); return -1; }
    o.dead = true; const s = this.putN(o.p, 1, o.star ? 1 : 0);
    this.st.mined++; if (o.law) this.st.took++; Sfx.play('grab');
    if (!o.law && !o.own) this.dip(o.p.el.length === 1 ? o.p.el[0] : o.p.k, 1); // взял из мира — его шкала падает (своё выброшенное и сваренное законом — нет)
    return s;
  },
  /** клик по куску облака — он летит на стол @param {any} o @param {number} sx @param {number} sy */
  mine(o, sx, sy) {
    const s = this.grab(o, sx, sy), g = this.geo(), c = this.cardAt(s); if (s < 0) return;
    this.flyers.push({ p: o.p, x0: sx, y0: sy, x1: c ? c[0] + g.cw / 2 : G.W / 2, y1: c ? c[1] + g.ch / 2 : G.H / 2, t: 0 });
  },
  /** стопка s — один кусок в облако (выбросить) @param {number} s @param {number} sx @param {number} sy */
  toCloud(s, sx, sy) {
    const p = /** @type {any} */ (this.slots[s]).p, star = this.take(s), [x, y] = S2W(sx, sy), o = this.addCloud(p, x, y); o.star = star; o.age = 0; o.own = true; this.st.thrown++; Sfx.play('pop');
    // три одинаковых соединения в облаке — покупка в лавке (урок 253): счёт строкой у места
    if (p.el.length < 2 || !this.barsOn() || this.bar(p.k)) return;
    const n = this.cloud.filter((/** @type {any} */ q) => !q.dead && q.own && q.p.k === p.k).length, f = tbFormula(p), why = this.spreadNo(p);
    if (why) { if (n >= TB_THREE) this.float(x, y - 4, why, [255, 170, 140], 13); return; }
    if (n <= TB_THREE) this.float(x, y - 4, `${f} в облаке ${n}/${TB_THREE}`, [205, 180, 255], 14);
    if (n === TB_THREE) msg(`В лавке: ${f} в мир. Облако будет рождать ${f} само`, 4);
  },

  // ---------- интенсивность (автор 06.12, урок 253) ----------
  /** @param {TbPiece} p @param {number} T @param {number} base @param {number} cap @returns {TbBar} */
  mkBar(p, T, base, cap) { return { id: p.el.length === 1 ? p.el[0] : p.k, f: tbFormula(p), p, atom: p.el.length === 1, v: base, base, T, cap, hit: -9 }; },
  /** шкала элемента или соединения @param {string} id */
  bar(id) { return this.bars.find(B => B.id === id) || null; },
  /** шкалы на экране: с их стоп-кадра */
  barsOn() { return Spot.had('Интенсивность') || (Spot.on && Spot.txt === 'Интенсивность'); },
  /** несобранного этой шкалы в облаке: свободные атомы (без сваренного законом) или рождённое ею соединение @param {TbBar} B */
  inCloud(B) { return this.cloud.filter((/** @type {any} */ o) => B.atom ? this.isAtom(o, B.id) : !o.dead && o.sp === B.id).length; },
  /** шкала родила: атом — из-за края кадра, соединение — в свободном месте кадра @param {TbBar} B */
  birth(B) {
    if (B.atom) { this.inflow(B.id); return; }
    const [x, y] = this.freeSpot(), o = this.addCloud(B.p, x, y, randn() * 1.5, randn() * 1.5); o.sp = B.id; o.age = 0; fxRing(x, y, 3, [205, 180, 255], 16, .6);
  },
  /** из мира взято n штук: шкала падает (за тяжёлый атом — TB_IDROP), не ниже TB_IMIN @param {string} id @param {number} n */
  dip(id, n) { const B = this.bar(id); if (!B) return; B.v = Math.max(TB_IMIN, B.v - n * TB_IDROP * B.T / TB_DRIP); B.hit = G.T; },
  /** соединение можно пустить в мир? '' — да @param {TbPiece} p */
  spreadNo(p) {
    const lk = p.el.find(e => this.locked.has(e)); if (lk) return `${lk} ты не принёс: Вселенная его не делает`;
    if (this.bars.filter(B => !B.atom).length >= TB_SPREADS) return `в мире уже ${TB_SPREADS} соединения`;
    return '';
  },
  /** цена: TB_BUY ✦ за тяжёлый атом @param {TbPiece} p */
  spreadCost(p) { return TB_BUY * Math.max(1, tbHeavyN(p)); },
  /** предложения лавки: по TB_THREE одинаковых твоих соединений в облаке */
  offers() {
    if (!this.barsOn() || G.prev) return [];
    /** @type {Map<string, { p: TbPiece, n: number }>} */ const m = new Map();
    for (const o of this.cloud) if (!o.dead && o.own && o.p.el.length > 1) { const e = m.get(o.p.k) || { p: o.p, n: 0 }; e.n++; m.set(o.p.k, e); }
    return [...m.values()].filter(e => e.n >= TB_THREE && !this.bar(e.p.k) && !this.spreadNo(e.p)).map(e => e.p);
  },
  /** купить: три штуки уходят из облака, шкалы их элементов падают, у соединения — своя шкала @param {string} k */
  spread(k) {
    const p = this.offers().find(q => q.k === k); if (!p) return;
    const c = this.spreadCost(p), g = this.geo(), at = this.wo(g.x + g.w / 2, g.y - 30);
    if (this.bal() < c) { noFunds(at, c, this.bal()); Sfx.play('fizzle'); return; }
    this.spent += c; this.st.spread++;
    for (const o of this.cloud.filter((/** @type {any} */ q) => !q.dead && q.own && q.p.k === k).slice(0, TB_THREE)) { o.dead = true; fxRing(o.x, o.y, 3, [205, 180, 255], 18, .6); }
    const cnt = tbCounts(p); for (const e in cnt) this.dip(e, cnt[e] * TB_THREE);
    const B = this.mkBar(p, TB_CT, 1, TB_POOL); this.bars.push(B);
    const f = B.f; Sfx.play('upgrade'); this.float(at.x, at.y, `${f}: теперь в мире`, [205, 180, 255], 16);
    const bp = this.barAt(this.bars.length - 1);
    if (bp) this.spot(this.wo(bp[0] + bp[2] / 2, bp[1] + bp[3] / 2, Math.max(bp[2] / 2 + 8, 24)), 'Распространение', `три ${f} растворились в мире.\nИх атомов в облаке стало меньше.\nЗато облако рождает ${f} само.`);
  },

  // ---------- законы ----------
  // закон — образец со стола (атом, обрывок, молекула): Вселенная рождает такие в облаке сама, свободных атомов не трогает
  lawsOn() { return [...this.res].filter(k => !Uni.off(this, k)); },
  /** в соединении есть элемент, которого ты не принёс @param {{ c: Record<string, number> }} x */
  lockedIn(x) { return Object.keys(x.c).some(e => this.locked.has(e)); },
  uniSet(k, on) { if (on && this.lawsOn().length > TB_LAWS) { this.uniOff.add(k); msg(`Работают сразу не больше ${TB_LAWS} законов. Выключи другой`, 3); } },
  /** имя закона: атом — «Приток», остальное — «Синтез» @param {TbPiece} p */
  lawName(p) { return p.el.length === 1 ? 'Приток' : 'Синтез'; },
  /** научить можно? '' — да, иначе почему нет @param {TbPiece} p */
  lawNo(p) {
    if (G.prev) return 'не сейчас';
    if (p.el.length === 1 && p.el[0] === 'H') return 'водорода и так полно';
    const lk = p.el.find(e => this.locked.has(e)); if (lk) return `${lk} ты не принёс: Вселенная его не делает`;
    if (this.res.has(p.k)) return 'такой закон уже есть';
    if (this.lawsOn().length >= TB_LAWS) return `работают сразу не больше ${TB_LAWS}`;
    if (this.bal() < this.mCost()) return `нужно ${this.mCost()} ✦`;
    return '';
  },
  /** закон на образец p (без цены: её берёт teach) @param {TbPiece} p */
  addLaw(p) {
    const f = tbFormula(p), cp = !tbFreeAll(p) ? tbIdent(p) : null, name = this.lawName(p);
    this.res.add(p.k); this.laws.set(p.k, { p, f, name }); this.lawT[p.k] = 1.5;
    Uni.learn(this, p.k, f, cp ? `${name}: ${cp.n}` : name, UNI_LVL);
  },
  /** отпустил стопку s в «Законе»: Вселенная учится делать такое же @param {number} s @param {number} sx @param {number} sy */
  teachLaw(s, sx, sy) {
    const S = this.slots[s]; if (!S) return;
    const why = this.lawNo(S.p); if (why) { this.no(sx, sy, why); if (why.startsWith('нужно')) noFunds(this.wo(sx, sy), this.mCost(), this.bal()); return; }
    const c = this.mCost(); this.spent += c; this.addLaw(S.p); Sfx.play('upgrade');
    const o = this.wo(sx, sy); this.float(o.x, o.y, `${this.lawName(S.p)} ${tbFormula(S.p)}: закон Вселенной`, GOLD, 16); fxRing(o.x, o.y, 6, GOLD, 36, .8);
  },
  /** свободная точка облака в кадре, мимо стола, котла и карточки (мир) */
  freeSpot() {
    const R = this.keepOut(), bot = Math.min(aboveShop(), G.H - 60) - 20;
    for (let k = 0; k < 12; k++) {
      const sx = rnd(40, G.W - 40), sy = rnd(70, bot);
      if (!R.some(([x, y, w, h]) => sx > x - 20 && sx < x + w + 20 && sy > y - 20 && sy < y + h + 20) || k === 11) return S2W(sx, sy);
    }
    return [cam.x, cam.y];
  },
  /** законы рождают своё в облаке раз в TB_LAW_T с, пока несобранного меньше TB_POOL; платят TB_PAY ✦ @param {number} dt */
  tickLaws(dt) {
    for (const k of this.lawsOn()) {
      const L = this.laws.get(k); if (!L || (this.lawT[k] = (this.lawT[k] ?? 1) - dt) > 0) continue;
      if (this.cloud.filter((/** @type {any} */ o) => !o.dead && o.law === k).length >= TB_POOL) { this.lawT[k] = 1; continue; } // несобранное ждёт тебя
      this.lawT[k] = TB_LAW_T;
      const [x, y] = this.freeSpot(), o = this.addCloud(L.p, x, y, randn() * 1.5, randn() * 1.5); o.law = k; o.age = 0;
      this.st.auto++; Uni.pay(this, k, TB_PAY); fxRing(x, y, 3, [150, 205, 255], 16, .6); Sfx.play('pop');
    }
  },

  // ---------- раскладка экрана ----------
  // стол — сетка мест над лавкой; справа столбец: котёл, под ним «Закон» (узкий экран — оба под столом рядом); строка венца — под столом
  geo() {
    // на сенсоре справа столбец кнопок (#tbar: 56 px от края 16) — узкий стол встаёт левее него
    // справа внизу — панель «Законы Вселенной» (#uni: 230 px от края 16): широкий стол со столбцом встаёт левее неё
    const narrow = G.W < 700, cols = narrow ? 4 : 6, rows = TB_SLOTS / cols, gap = 8, rail = narrow && isTouch() ? 80 : 0, colW = 170, uniW = narrow ? 0 : 262;
    // стол стоит прямо над лавкой (автор 05.12): низ — по месту лавки, даже пока её нет (стол не прыгает, когда она появится)
    // на узком экране панель законов лежит над лавкой во всю ширину — котёл и «Закон» встают ещё на 40 px выше
    // над столом — полоса шкал интенсивности (урок 253)
    const top = Math.max((G.taskY || 160) + 34 + TB_BAR_H + 6, G.H * .2), botY = G.H - TB_SHOP_H - 30 - (narrow ? 40 : 0), k = narrow ? .86 : .9;
    const byH = ((botY - top - (narrow ? 64 + 40 : 26)) - (rows - 1) * gap) / rows / k; // карточки мельчают, если экран низкий
    const cw = Math.max(narrow ? 40 : 60, Math.min(narrow ? 86 : TB_CW, byH, narrow ? (G.W - 32 - rail - (cols - 1) * gap) / cols : (G.W - uniW - 32 - colW - 18 - (cols - 1) * gap) / cols)), ch = Math.round(cw * k);
    const w = cols * cw + (cols - 1) * gap, h = rows * ch + (rows - 1) * gap, potH = narrow ? 64 : h - TB_LAW_H - 10;
    const full = h + (narrow ? potH + 40 : 26), y = Math.max(top, botY - full);
    const x = narrow ? Math.max(16, (G.W - rail - w) / 2) : Math.max(16, (G.W - uniW - w - colW - 18) / 2);
    const pw = narrow ? Math.round(w * .56) : colW;
    const pot = narrow ? [x, y + h + 34, pw, potH] : [x + w + 18, y, colW, potH];
    const law = narrow ? [x + pw + 8, y + h + 34, w - pw - 8, potH] : [x + w + 18, y + potH + 10, colW, TB_LAW_H];
    return { x, y, w, h, cw, ch, gap, cols, pot, law, narrow };
  },
  // полоса шкал интенсивности над столом (урок 253): на широком — над столом и столбцом, на узком — над столом
  barGeo() {
    const g = this.geo(), w = g.narrow ? g.w + 20 : g.pot[0] + g.pot[2] - g.x + 20;
    return { x: g.x - 10, y: g.y - 26 - TB_BAR_H, w, h: TB_BAR_H, iw: (w - 12) / Math.max(6, this.bars.length) };
  },
  /** место шкалы i в полосе: x, y, w, h (экран) @param {number} i */
  barAt(i) { if (i < 0) return null; const B = this.barGeo(); return [B.x + 6 + i * B.iw, B.y, B.iw, B.h]; },
  // каталог (урок 240): 22 молекулы, несобранные — серым силуэтом с составом. Широкий экран — столбец над «Законами Вселенной»;
  // узкий — значок «каталог N/22» в шапке стола, клик раскрывает список поверх стола
  // столбцу нет места правее котла и «Закона» — значок, как на узком
  catTight() { const g = this.geo(); return g.narrow || G.W - 246 < Math.max(g.pot[0] + g.pot[2], g.law[0] + g.law[2]) + 12; },
  catOn() { return this.chap >= 4 && (Spot.had('Каталог') || (Spot.on && Spot.txt === 'Каталог')); },
  /** @returns {{ x: number, y: number, w: number, h: number, cols: number, rh: number, narrow: boolean, chip: number[] } | null} */
  catGeo() {
    if (!this.catOn()) return null;
    const g = this.geo(), chip = [g.x + g.w - 118, g.y - 21, 118, 20];
    const small = this.catOpen ? { x: g.x - 10, y: g.y - 22, w: g.w + 20, h: g.h + 32, cols: 3, rh: Math.min(22, (g.h + 32 - 52) / 8), narrow: true, chip } : { x: 0, y: 0, w: 0, h: 0, cols: 3, rh: 0, narrow: true, chip };
    if (this.catTight()) return this.exRun ? null : small; // во время вызова плашка счёта в шапке стола — значок прячется
    const el = document.getElementById('uni'), r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null;
    const y = 64, bot = (r && r.height ? r.top : G.H - 110) - 12, rh = Math.min(17, (bot - y - 44) / Math.ceil(COMP.length / 2));
    return rh < 12 ? small : { x: G.W - 246, y, w: 230, h: 44 + rh * Math.ceil(COMP.length / 2), cols: 2, rh, narrow: false, chip };
  },
  /** клетка каталога под точкой: индекс в COMP, -1 — мимо @param {number} x @param {number} y */
  catAt(x, y) {
    const C = this.catGeo(); if (!C || !C.w) return -1;
    const cw = (C.w - 20) / C.cols, c = Math.floor((x - C.x - 10) / cw), r = Math.floor((y - C.y - 26) / C.rh), rows = Math.ceil(COMP.length / C.cols), i = c * rows + r;
    return c >= 0 && c < C.cols && r >= 0 && r < rows && i < COMP.length ? i : -1;
  },
  /** левый верхний угол места s (экран) @param {number} s */
  cardAt(s) { if (s < 0) return null; const g = this.geo(), c = s % g.cols, r = Math.floor(s / g.cols); return [g.x + c * (g.cw + g.gap), g.y + r * (g.ch + g.gap)]; },
  /** раскладка куска в рамке: масштаб и сдвиг @param {TbPiece} p @param {number} x @param {number} y @param {number} w @param {number} h @param {number} [mx] */
  fit(p, x, y, w, h, mx = 34) {
    const [a, b, c, d] = p.ext, s = Math.min(w / (c - a), h / (d - b), mx);
    return { s, ox: x + w / 2 - (a + c) / 2 * s, oy: y + h / 2 - (b + d) / 2 * s };
  },
  /** экранные точки атомов карточки места s @param {number} s */
  cardPts(s) {
    const S = this.slots[s], c = this.cardAt(s); if (!S || !c) return null;
    const g = this.geo(), F = this.fit(S.p, c[0] + 6, c[1] + 6, g.cw - 12, g.ch - 30, g.narrow ? 34 : 38);
    return { F, pts: S.p.xy.map(([u, v]) => [F.ox + u * F.s, F.oy + v * F.s]) };
  },
  // что под точкой экрана: карточка (атом, связь), котёл, кусок облака, пустое место стола, пустота
  /** @param {number} x @param {number} y @param {number} [skip] место, которое сейчас тащат, — его кусок уже в руке */
  hitAt(x, y, skip = -1) {
    const g = this.geo(), CG = this.catGeo();
    if (CG && CG.narrow && !this.drag) { const [cx, cy, cw, chh] = CG.chip; if (this.catOpen || (x > cx && x < cx + cw && y > cy - 6 && y < cy + chh + 6)) return { k: 'cat' }; }
    for (let s = 0; s < TB_SLOTS; s++) {
      const c = /** @type {number[]} */ (this.cardAt(s)); if (x < c[0] || x > c[0] + g.cw || y < c[1] || y > c[1] + g.ch) continue;
      const S = this.slots[s]; if (!S || (s === skip && S.n < 2)) return { k: 'slot', s };
      const C = /** @type {{ F: any, pts: number[][] }} */ (this.cardPts(s)), d = C.pts.map(([px, py]) => Math.hypot(px - x, py - y)), dm = Math.min(...d);
      let i = d.indexOf(dm); // атом без свободной связи сцепить нельзя — берётся ближайший свободный
      const fr = d.map((v, k) => tbFree(S.p, k) > 0 ? v : 1e9), fm = Math.min(...fr); if (fm < 1e9) i = fr.indexOf(fm);
      let bi = -1, bd = 1e9; S.p.b.forEach(([u, v], k) => { const mx = (C.pts[u][0] + C.pts[v][0]) / 2, my = (C.pts[u][1] + C.pts[v][1]) / 2, dd = Math.hypot(mx - x, my - y); if (dd < bd) { bd = dd; bi = k; } });
      if (bd > Math.min(dm, C.F.s * .32)) bi = -1;
      return { k: 'card', s, i, bi };
    }
    const P0 = g.pot; if (x > P0[0] && x < P0[0] + P0[2] && y > P0[1] && y < P0[1] + P0[3]) return { k: 'pot' };
    const L0 = g.law; if (x > L0[0] && x < L0[0] + L0[2] && y > L0[1] && y < L0[1] + L0[3]) return { k: 'law' };
    const BG = this.barsOn() ? this.barGeo() : null;
    if (BG && x > BG.x && x < BG.x + BG.w && y > BG.y && y < BG.y + BG.h) { const b = Math.floor((x - BG.x - 6) / BG.iw); return b >= 0 && b < this.bars.length ? { k: 'bar', b } : { k: 'table' }; }
    if (x > g.x - 10 && x < g.x + g.w + 10 && y > g.y - 10 && y < g.y + g.h + 10) return { k: 'table' };
    let best = null, bd = 1e9;
    for (const o of this.cloud) { if (o.dead) continue; const [sx, sy] = W2S(o.x, o.y), r = (this.cloudR(o) * cam.z) + 12, d = Math.hypot(sx - x, sy - y); if (d < r && d < bd) { bd = d; best = o; } }
    return best ? { k: 'cloud', o: best } : { k: 'void' };
  },
  /** радиус куска облака в мире @param {any} o */
  cloudR(o) { const [a, b, c, d] = o.p.ext; return Math.max(c - a, d - b) / 2 * TB_BL + 2; },

  // ---------- ввод ----------
  /** @param {number} dt */
  input(dt) {
    const mx = mouse.x, my = mouse.y;
    if (mouse.cancel) { mouse.cancel = false; this.drag = null; this.press = null; }
    if (mouse.clicked) { mouse.clicked = false; this.press = { x: mx, y: my, t: 0, hit: this.hitAt(mx, my) }; this.idle = 0; }
    const pr = this.press;
    if (pr) {
      const moved = Math.hypot(mx - pr.x, my - pr.y) > TB_DRAG;
      if (mouse.down) {
        pr.t += dt;
        if (!this.drag && moved && pr.hit.k === 'card') { this.drag = { s: pr.hit.s, i: pr.hit.i, p: /** @type {any} */ (this.slots[pr.hit.s]).p }; Sfx.play('grab'); }
        if (!this.drag && moved && pr.hit.k === 'cloud' && !pr.hit.o.dead) { // зажал кусок облака и потянул — он уже в руке, отпусти на столе
          const o = pr.hit.o, s = this.grab(o, pr.x, pr.y); pr.hit = { k: 'void' };
          if (s >= 0) { const p = /** @type {any} */ (this.slots[s]).p, i = Math.max(0, p.el.findIndex((/** @type {string} */ _, k) => tbFree(p, k) > 0)); this.drag = { s, i, p }; }
        }
        if (!this.drag && !moved && pr.hit.k === 'card' && pr.hit.bi >= 0 && isTouch() && pr.t > TB_LP) { this.cut(pr.hit.s, pr.hit.bi, mx, my); this.press = null; }
      } else {
        if (this.drag) this.dropAt(mx, my); else if (!moved) this.tap(pr.hit, mx, my);
        this.drag = null; this.press = null;
      }
    }
    this.hov = this.drag ? this.hitAt(mx, my, this.drag.s) : !mouse.down && mouse.has && !mouse.idle ? this.hitAt(mx, my) : null;
  },
  /** клик без перетаскивания @param {any} h @param {number} x @param {number} y */
  tap(h, x, y) {
    if (h.k === 'card' && h.bi >= 0) this.bondUp(h.s, h.bi, x, y);
    else if (h.k === 'cloud') this.mine(h.o, x, y);
    else if (h.k === 'cat') { this.catOpen = !this.catOpen; Sfx.play('pop'); }
  },
  /** отпустил перетаскиваемое @param {number} x @param {number} y */
  dropAt(x, y) {
    const D = this.drag, h = this.hitAt(x, y, D.s); if (!this.slots[D.s]) return;
    if (h.k === 'card') this.join(D.s, D.i, h.s, h.i, x, y);
    else if (h.k === 'pot') this.toPot(D.s, x, y);
    else if (h.k === 'law') this.teachLaw(D.s, x, y);
    else if (h.k === 'slot' && h.s !== D.s) { this.slots[h.s] = this.slots[D.s]; this.slots[D.s] = null; } // на пустое место — переложить стопку
    else if (h.k === 'void' || h.k === 'cloud') this.toCloud(D.s, x, y);
  },
  canDrop() { return !!this.drag; },
  // правая кнопка: тащишь — отмена; над связью — разорвать
  drop() {
    if (this.drag) { this.drag = null; this.press = null; return true; }
    const h = this.hitAt(mouse.x, mouse.y); if (h.k === 'card' && h.bi >= 0) { this.cut(h.s, h.bi, mouse.x, mouse.y); return true; }
    return false;
  },
  /** что выйдет, если отпустить здесь: [строка, годится] или null */
  verdict() {
    const D = this.drag, h = this.hov; if (!D || !h) return null;
    if (h.k === 'card') {
      const B = /** @type {any} */ (this.slots[h.s]).p; if (h.s === D.s && /** @type {any} */ (this.slots[D.s]).n < 2) return null;
      if (tbFree(D.p, D.i) < 1) return [`у ${D.p.el[D.i]} нет свободной связи`, false];
      if (tbFree(B, h.i) < 1) return [`у ${B.el[h.i]} нет свободной связи`, false];
      const R = tbJoin(D.p, D.i, B, h.i); if (tbUnstable(R)) return ['так не держится', false];
      return [`связь ${D.p.el[D.i]}–${B.el[h.i]} → ${tbFormula(R)}`, true];
    }
    if (h.k === 'pot') { const why = this.potNo(D.p, 'hand'); return [why || 'в котёл', !why]; }
    if (h.k === 'law') { const why = this.lawNo(D.p); return [why || `закон «${this.lawName(D.p)} ${tbFormula(D.p)}» · ${this.mCost()} ✦`, !why]; }
    if (h.k === 'slot') return h.s === D.s ? null : ['переложить сюда', true];
    if (h.k === 'void' || h.k === 'cloud') return ['в облако', true];
    return null;
  },

  // ---------- главы и задание ----------
  chapOf() { const c = this.steps0().find(s => !s.d); return c ? c.ch : TB_CHN; },
  /** глава-вызов: перед ней свободная игра и экран «Вызов» (core.js Exam) @param {number} ch */
  examCh(ch) { return !!TB_CH[ch] && !!TB_CH[ch].exam; },
  tickChapter() {
    if (this.doneAt !== null || this.exRun || this.banner < .5) return;
    const ch = this.chapOf(), n0 = Math.floor(this.chap), was = this.chap && Math.floor(ch) > n0 ? `Глава ${n0} «${TB_CH[n0].n}»` : '';
    if (ch > this.chap) chapPraise(this, ch, was);
    if (!Beat.held('chap', ch > this.chap && !this.drag, this.chap === 0 ? 0 : Exam.wait(this, ch))) return;
    this.chap = ch; Known.add('chap:tb' + ch); G.taught.push(learntK('chap:tb' + ch));
    const C = TB_CH[ch], n = Math.floor(ch);
    chapCine(n, TB_CHN, C.exam ? ` · ${TB_CH[n].n}` : '', C, C.exam ?? null, was);
  },
  // вызов сейчас: его лента показана, его шаг текущий; иначе 0
  exNow() {
    const C = TB_CH[this.chap]; if (!C || !C.k || this.exRes[C.k] !== undefined || this.doneAt !== null) return 0;
    const c = this.steps0().find(s => !s.d); return c && c.ch === this.chap ? this.chap : 0;
  },
  /** @param {number} dt */
  tickExam(dt) { const R = this.exRun, ch = R ? R.ch : this.exNow(), C = TB_CH[ch]; Exam.tick(this, dt, ch, C && C.k ? this.exSpec() : null); },
  // «Мастерская»: что считается — разные молекулы рукой (made), остальное (отсчёт, плашка, рекорд, итог) у core.js Exam
  /** @returns {ExamSpec} */
  exSpec() {
    return { k: 'shop', n: 'Мастерская', lb: 'm.shop', T: TB_EX_T, start: () => { this.exMade.clear(); this.catOpen = false; },
      hud: R => [`разных ${R.n}`, `счёт ${R.s}`], pay: R => R.s, sum: (R, pay) => `разных молекул ${R.n}: счёт ${R.s}, +${pay} ✦` };
  },
  // глава сделана, впереди вызов, а его экран ещё не показан: шаг «Задание выполнено» (core.js Exam.free)
  steps() { return Exam.free(this, this.steps0()); },
  /** несобранное из каталога, без непринесённого: сначала простое */
  catLeft() { return COMP.filter(x => !this.found.includes(x.f) && !this.lockedIn(x)).sort((a, b) => Object.values(a.c).reduce((s, v) => s + v, 0) - Object.values(b.c).reduce((s, v) => s + v, 0)); },
  steps0() {
    const fd = this.found, st = this.st;
    return [
      { t: 'Сцепить два атома', h: 'зажми атом и отпусти на другом', s: 'первая связь', d: st.bonds > 0, ch: 1 },
      { t: 'Собрать воду', h: 'кислороду нужны два водорода', s: 'вода H₂O', d: fd.includes('H₂O'), ch: 1 },
      { t: 'Сцепить два обрывка', h: 'у обрывка остались точки. Например ·CH₃ и ·OH', s: 'два обрывка', d: st.frag > 0, ch: 1 },
      { t: 'Первый закон', h: `зажми карточку и отпусти в «Закон». Цена ${this.mCost()} ✦`, s: 'первый закон', d: this.res.size > 0, ch: 2 },
      { t: 'Забрать сваренное', h: 'кликни кусок в голубом кольце: он прилетит на стол', s: 'сваренное на столе', d: st.took > 0, ch: 2 },
      { t: 'Два закона', h: `ещё одну карточку в «Закон». Цена ${this.mCost()} ✦`, p: [Math.min(this.res.size, 2), 2], s: 'два закона', d: this.res.size >= 2, ch: 2 },
      { t: 'Двойная связь', h: 'кликни связь, у концов которой есть точки. Например O–O', s: 'двойная связь', d: st.dbl > 0, ch: 3 },
      { t: 'Тройная связь', h: 'кликни двойную связь ещё раз. Например N=N', s: 'тройная связь', d: st.tri > 0, ch: 3 },
      { t: 'Собрать углекислый газ', h: 'O=C=O: к углероду два O, обе связи двойные', s: 'углекислый газ CO₂', d: fd.includes('CO₂'), ch: 3 },
      { t: 'Котёл: пять молекул', h: 'зажми готовую молекулу и отпусти в котле', p: [Math.min(st.soup, 5), 5], s: 'полкотла', d: st.soup >= 5, ch: 3 },
      { t: 'Собрать циановодород', h: 'H–C≡N: к углероду H и N тройной связью', s: 'циановодород HCN', d: fd.includes('HCN'), ch: 4 },
      { t: 'Собрать формамид', h: 'к углероду O двойной связью, ·NH₂ и H', s: 'формамид', d: fd.includes('HCONH₂'), ch: 4 },
      { t: 'Собрать глицин', h: 'NH₂–CH₂–C(=O)–OH. Собери ·NH₂, ·CH₂ и ·COOH, потом сцепи', s: 'венец: глицин', d: fd.includes(CROWN), ch: 4 },
      { t: `Каталог: ${TB_FIND} открытий`, h: `серые в каталоге ещё не собраны. Например ${this.catLeft().slice(0, 3).map(x => x.f).join(', ') || '…'}`, p: [Math.min(fd.length, TB_FIND), TB_FIND], s: `${TB_FIND} открытий`, d: fd.length >= TB_FIND, ch: 4 },
      { k: 'Первичный бульон', t: `Первичный бульон · ценность ${st.soupV}`, h: `HPO₃: к фосфору два O двойной и ·OH. H₂S: к сере два H`,
        items: [[`любых ${Math.min(st.soup, M_SOUP)}/${M_SOUP}`, st.soup >= M_SOUP], [`${PHOS} ${Math.min(this.inSoup(PHOS), M_PHOS)}/${M_PHOS}`, this.inSoup(PHOS) >= M_PHOS], [`${SULF} ${Math.min(this.inSoup(SULF), M_SULF)}/${M_SULF}`, this.inSoup(SULF) >= M_SULF]],
        p: [Math.min(st.soup, M_SOUP), M_SOUP], s: 'бульон готов', d: st.soup >= M_SOUP && this.inSoup(PHOS) >= M_PHOS && this.inSoup(SULF) >= M_SULF, ch: 4 },
      { t: `Мастерская: разные молекулы за ${TB_EX_T} с`, h: 'собирай то, что ещё не собрал в вызове. Кирпичики законов помогают', s: `«Мастерская»: счёт ${this.exRes.shop ?? 0}`, d: this.exRes.shop !== undefined, ch: 4.5, wait: true },
    ];
  },
  starPool() {
    return [
      { t: 'глицин из атома твоей звезды', ok: () => this.st.crownStar > 0, can: () => this.starN > 0 },
      { t: 'шестнадцать открытий', ok: () => this.found.length >= 16 },
      { t: `законов сразу: ${TB_LAWS}`, ok: () => this.lawsOn().length >= TB_LAWS },
      { t: 'этанол и эфир', ok: () => this.found.includes('C₂H₅OH') && this.found.includes('CH₃OCH₃') },
      { t: `ценность котла ${TB_STAR_V}`, ok: () => this.st.soupV >= TB_STAR_V },
    ];
  },
  // новое понятие — стоп-кадр (раз за игру); цель на столе — точка экрана в мир @param {any} o @param {string} t @param {string} sub
  spot(o, t, sub) { Spot.show(o, t, sub, Math.max(o.R || 0, 6) * 1.2); },
  spotOk() { return !this.drag && !this.advanced; },
  teach(dt) {
    if (this.chap < 1 || this.banner < 1) return;
    const g = this.geo(), hs = this.slots.findIndex(s => s && s.p.el.length === 1 && s.p.el[0] === 'H'), c = this.cardAt(hs);
    if (c) this.spot(this.wo(c[0] + g.cw / 2, c[1] + g.ch / 2 - 8, g.cw / 2), 'Свободная связь', 'точка у атома: свободная связь.\nУ H одна, у O две, у N три, у C четыре.\nЗажми атом и отпусти на другом.');
    if (this.locked.size && Spot.had('Свободная связь')) this.spot(this.wo(g.x + g.w / 2, g.y + g.h + 14, 60), 'Не принёс', `${[...this.locked].join(', ')}: этого ты не принёс.\nВ облаке он редок. Законы его не делают.`);
    if (Spot.had('Свободная связь') && (this.st.mined > 0 || Spot.had('Облако'))) { // шкалы — после первой добычи из облака (урок 253)
      const BG = this.barGeo(); this.spot(this.wo(BG.x + BG.w / 2, BG.y + BG.h / 2, Math.min(BG.w / 2, 90)), 'Интенсивность', 'шкала: как часто облако рождает атом.\nЗабрал атом из облака: шкала чуть падает.\nПотом она медленно растёт.');
    }
    if (this.barsOn() && !Spot.on && !this.st.spread && this.slots.some(s => !!s && s.n >= TB_THREE && s.p.el.length > 1 && !this.spreadNo(s.p)))
      tipMsg('tb:three', 'Отпусти в облаке три одинаковых соединения. В лавке появится покупка');
    const ready = this.slots.findIndex(s => s && !this.potNo(s.p, 'hand'));
    if (ready >= 0 && Spot.had('Свободная связь')) this.spot(this.wo(g.pot[0] + g.pot[2] / 2, g.pot[1] + g.pot[3] / 2, Math.min(g.pot[2], g.pot[3]) / 2), 'Котёл', 'готовую молекулу отпусти здесь.\nИз котла выйдет бульон.\nОн нужен следующему уровню.');
    if (this.chap >= 2) {
      this.spot(this.wo(g.law[0] + g.law[2] / 2, g.law[1] + g.law[3] / 2, Math.min(g.law[2], g.law[3]) / 2), 'Закон', `отпусти сюда карточку.\nВселенная будет делать такие сама.\nОни появятся в облаке.`);
      const w = this.cloud.find((/** @type {any} */ q) => !q.dead && q.law && onScreen(...W2S(q.x, q.y), -30));
      if (w) this.spot(w, 'Сварено', 'это сделала Вселенная.\nКликни: оно прилетит на стол.\nИли зажми и тащи прямо к карточке.');
      const o = this.cloud.find((/** @type {any} */ q) => !q.dead && !q.law && q.p.el.length === 1 && q.p.el[0] !== 'H' && onScreen(...W2S(q.x, q.y), -30));
      if (o && Spot.had('Сварено')) this.spot(o, 'Облако', 'тут плавают и свои атомы.\nКликни: атом прилетит на стол.\nЗаконы их не трогают.');
      if (this.st.broke === 0 && this.clock > 150) tipMsg('tb:cut', isTouch() ? 'Задержи палец на связи: она порвётся' : 'Правая кнопка по связи: она порвётся');
    }
    if (this.chap >= 3) {
      const up = this.slots.findIndex(s => s && s.p.b.some(([i, j, k]) => k < 3 && tbFree(s.p, i) > 0 && tbFree(s.p, j) > 0)), uc = this.cardAt(up);
      if (uc) this.spot(this.wo(uc[0] + g.cw / 2, uc[1] + g.ch / 2 - 8, g.cw / 2), 'Кратная связь', 'кликни связь.\nОна станет двойной. Ещё раз: тройной.');
    }
    if (this.chap >= 4) { // каталог — с главы 4, где его шаг (урок 240)
      const tt = this.catTight(), ca = tt ? this.wo(g.x + g.w - 59, g.y - 11, 50) : this.wo(G.W - 131, 64 + 60, 90);
      this.spot(ca, 'Каталог', tt ? `все ${COMP.length} молекулы облака.\nКликни значок: откроется список.\nСерые ты ещё не собирал.` : `все ${COMP.length} молекулы облака.\nСерые ты ещё не собирал: виден состав.\nНаведи: узнаешь имя.`);
    }
    if (!Talk.blocked() && !this.drag) this.idle += dt;
  },
  // призрак жеста: пока нет первой связи — курсор тащит водород на кислород
  ghost(al) {
    if (this.st.bonds > 0 || this.idle < 4 || this.drag || Talk.blocked()) return;
    const one = (/** @type {string} */ e) => this.slots.findIndex(s => !!s && s.p.el.length === 1 && s.p.el[0] === e), a = one('H'), b = one('O');
    const A = this.cardPts(a), B = this.cardPts(b); if (!A || !B) return;
    const k = (G.T % 2.4) / 2.4, f = smooth(.15, .75, k), x = lerp(A.pts[0][0], B.pts[0][0], f), y = lerp(A.pts[0][1], B.pts[0][1], f);
    ghostCursor(x, y, k > .1 && k < .8, al * .85 * smooth(0, .1, k) * (1 - smooth(.88, 1, k)));
  },

  update(dt, act) {
    const live = act && G.started, run = live && !G.prev;
    this.t += dt;
    if (live) { this.banner += dt; if (this.doneAt === null && run) this.clock += dt; }
    for (const f of this.floats) f.t += dt; this.floats = this.floats.filter((/** @type {any} */ f) => f.t < 1.8);
    for (const f of this.flyers) f.t += dt; this.flyers = this.flyers.filter((/** @type {any} */ f) => f.t < .6);
    P.vx = P.vy = 0;
    this.tickCloud(dt);
    if (!run) { if (act) mouse.clicked = false; return; }
    if (this.land.length && this.banner > 0) { // сцена входа: твои атомы летят в свои стопки
      for (const o of this.land) { const s = this.slots.findIndex(q => q && q.p.el.length === 1 && q.p.el[0] === o.el), c = this.cardAt(s), g = this.geo(), [sx, sy] = W2S(o.x, o.y); if (c) this.flyers.push({ p: tbMk([o.el], []), x0: sx, y0: sy, x1: c[0] + g.cw / 2, y1: c[1] + g.ch / 2, t: -Math.random() * .5 }); }
      this.land = [];
    }
    if (!this.said && this.banner > 1) { // что принёс — строкой над столом (с титула — стартовый набор)
      this.said = true; const B = this.brought;
      const got = B ? TB_HEAVY.map(([e]) => e).filter(e => B[e] > 0).map(e => `${e} ×${B[e]}`).join(' · ') : '';
      msg(B ? got ? `Из «Атомов»: ${got}` : 'Из «Атомов» ни C, ни N, ни O. Их принесёт облако' : 'С нуля: стартовый набор', 4);
    }
    this.tickChapter(); this.tickExam(dt); this.input(dt); this.tickLaws(dt); this.teach(dt);
    if (this.doneAt === null) {
      tickStars(this.stars, false, () => { this.kn += 10; this.float(P.x, P.y - 10, '★ +10 ✦', GOLD, 17); });
      if (this.steps().every(s => s.d)) this.finish();
    }
  },
  // всё сделано: бонус, итог в очки; играть можно дальше, кнопка «Дальше» в лавке
  finish() {
    this.doneAt = this.clock; tickStars(this.stars, true, () => { this.kn += 10; }); addScore(Math.max(0, this.st.soupV)); Sfx.play('goal');
    const g = this.geo(), o = this.wo(G.W / 2, g.y - 10); this.float(o.x, o.y, 'Бульон готов. Играй, сколько хочешь', [140, 235, 170], 18);
    msg('Бульон готов. Дальше, когда наиграешься: кнопка «Дальше»', 5);
  },
  next() {
    if (this.advanced || this.doneAt === null) return;
    if (G.stageI < STAGES.length - 1) { this.art = this.endArt(); this.advanced = true; advance(); return; }
    this.advanced = true; Tally.show(this); endGame(this.endText());
  },
  /** @param {boolean} [short] */
  endText(short) {
    const own = [...new Set(this.soupList.filter((/** @type {any} */ x) => x.star).map((/** @type {any} */ x) => x.n))];
    return `Первичный бульон готов · ценность ${this.st.soupV}.` + (!short && this.found.length ? ` Открыто: ${this.found.join(', ')}.` : '') +
      (own.length ? ` Из вещества твоих звёзд: ${own.join(', ')}.` : '') + (this.found.includes(CROWN) ? ' Венец: глицин.' : '');
  },
  endArt() {
    const best = LB.best('soup.molecules'), prev = best ? best.s : null, v = this.st.soupV;
    if (!this.cheated && v > 0) LB.add('soup.molecules', { n: LB.name(), s: v, t: Math.floor(this.doneAt ?? this.clock), d: Date.now() });
    const rec = this.cheated || !v ? '' : prev == null ? 'первый бульон в этом браузере' : v > prev ? `🏆 рекорд бульона: было ${prev}` : `лучший бульон: ${prev}`;
    return { title: 'Первичный бульон', svg: soupSvg(this.soupList), rec };
  },

  // ---------- лавка ----------
  bal() { return Math.floor(this.kn - this.spent); },
  // цена закона: первый TB_COST, каждый следующий на TB_COST_UP дороже
  mCost() { return TB_COST + TB_COST_UP * this.res.size; },
  // законы покупаются на столе (карточка в «Закон»); в лавке — только «Дальше» в конце
  shopItems() {
    if (G.prev || this.advanced) return [];
    const sp = this.offers().map(p => { const f = tbFormula(p); return { k: 'sp:' + p.k, key: p.k, ic: '≋', name: `${f} в мир`, about: `облако будет рождать ${f} само`, c: this.spreadCost(p) }; });
    return /** @type {any[]} */ ([...sp, ...(this.doneAt !== null ? [{ k: 'next', ic: '→', name: 'Дальше', about: 'Органика', c: 0, opt: true }] : [])]);
  },
  buy(i) {
    const it = this.shopItems()[i]; if (!it || !G.started || G.paused) return;
    if (it.k === 'next') this.next();
    else if (it.key) this.spread(it.key);
  },
  renderShop(el) {
    const items = this.shopItems(); if (!G.started || G.prev || !items.length) { el.style.display = 'none'; return; }
    const html = items.map((r, k) => `<button data-i="${k}" data-k="${r.k}" class="res ${r.opt ? 'pri' : 'sec'} ${this.bal() >= r.c ? 'ok' : 'no'}" title="${(r.name + ': ' + r.about).replace(/"/g, '&quot;')}">${r.f ? pmTag(UNI_LVL) : ''}<span class="k">${k + 1}</span><span class="ic">${r.ic}</span><b>${r.name}</b><i>${r.about}</i>${r.c ? `<em>${r.c} ✦</em>` : ''}</button>`).join('');
    if (el._h !== html) { el._h = html; el.innerHTML = html; }
    if (!el.onclick) el.onclick = e => { const bt = e.target.closest('button'); if (bt && G.stage.buy) G.stage.buy(+bt.dataset.i); };
    el.style.display = 'flex';
  },

  // ---------- итоги ----------
  tally() {
    const s = this.st;
    return { name: 'Молекулы', rows: [['⏱ уровень', fmtClock(this.doneAt ?? this.clock)], ['соединений открыто', this.found.length], ['связей рукой', s.bonds], ['из облака на стол', s.mined], ['законов · сварили', `${this.res.size} · ${s.auto}`], ...(s.spread ? [['в мир из лавки', s.spread]] : []), ['вызов: мастерская', this.exRes.shop ?? 'нет'],
      [`бульон ${s.soup} / ${M_SOUP}${s.soupStar ? ` · из твоих звёзд ${s.soupStar}` : ''}`, '+' + s.soupV, 'tb']], auto: [s.took, Math.max(1, s.mined + s.bonds)], stars: this.stars,
      ...(this.art ? { svg: soupSvg(this.soupList, true), foot: this.endText(true), rec: this.art.rec } : {}) };
  },
  cheat() {
    this.cheated = true;
    for (const f of ['H₂O', 'CH₄', 'NH₃', 'O₂', 'N₂', 'CH₃OH', 'HCN']) if (!this.found.includes(f)) this.found.push(f);
    Object.assign(this.st, { bonds: Math.max(1, this.st.bonds), frag: 1, mined: 1, took: 1, dbl: 1, tri: 1 }); for (const f of ['H₂O', 'CH₄']) if (!this.res.has(tbComp(f).k)) this.addLaw(tbComp(f));
    if (this.chap >= 4 || this.st.soup >= 5) { for (const f of ['CO₂', 'HCN', 'HCONH₂', CROWN, 'NH₃', 'CH₄', 'H₂', 'H₂O₂', 'C₂H₆', 'H₂CO']) if (!this.found.includes(f)) this.found.push(f); this.exRes.shop ??= 0; this.exRun = null; this.exCh = 0; for (const f of [PHOS, PHOS, SULF]) if (this.must(f)) this.toSoup(tbComp(f), COMP.find(x => x.f === f), 'hand', false); }
    while (this.st.soup < (this.chap >= 4 ? M_SOUP : 5)) this.toSoup(tbComp('H₂O'), COMP.find(x => x.f === 'H₂O'), 'hand', false);
  },

  // ---------- рисование ----------
  /** кусок: связи, атомы, точки свободных связей; F — масштаб и сдвиг (экран), rot — поворот @param {TbPiece} p @param {{ s: number, ox: number, oy: number }} F @param {number} al @param {{ rot?: number, hi?: number, hiC?: RGB, dots?: boolean, star?: boolean }} [o] */
  drawPiece(p, F, al, o = {}) {
    const r0 = o.rot || 0, cs = Math.cos(r0), sn = Math.sin(r0), at = (/** @type {number} */ i) => { const [u, v] = p.xy[i]; return [F.ox + (u * cs - v * sn) * F.s, F.oy + (u * sn + v * cs) * F.s]; };
    const pts = p.el.map((_, i) => at(i)), rr = (/** @type {string} */ e) => Math.min(16, F.s * (e === 'H' ? .27 : .36));
    for (const [i, j, k] of p.b) {
      const [x1, y1] = pts[i], [x2, y2] = pts[j], L = Math.hypot(x2 - x1, y2 - y1) || 1, gp = Math.max(2.2, F.s * .1);
      for (let q = 0; q < k; q++) { const off = (q - (k - 1) / 2) * gp, ox = -(y2 - y1) / L * off, oy = (x2 - x1) / L * off; line(x1 + ox, y1 + oy, x2 + ox, y2 + oy, k > 1 ? [190, 230, 255] : [220, 230, 245], .85 * al, Math.max(1.2, F.s * (k > 1 ? .05 : .08))); }
    }
    if (o.dots !== false) for (const [i, th] of p.dots) { const [x, y] = pts[i], a = th + r0, R = rr(p.el[i]) + Math.max(3, F.s * .12); glow(x + Math.cos(a) * R, y + Math.sin(a) * R, Math.max(3, F.s * .14), [255, 190, 100], .5 * al); ball(x + Math.cos(a) * R, y + Math.sin(a) * R, Math.max(1.8, F.s * .06), [255, 205, 130], al); }
    p.el.forEach((e, i) => {
      const [x, y] = pts[i], r = rr(e), c = CHEM[e].c;
      ball(x, y, r, c, al);
      if (o.hi === i) ring(x, y, r + 4, o.hiC || [255, 255, 255], .95 * al, 2);
      if (r > 6.5) label(e, x, y + .5, Math.max(9, r * 1.05), e === 'H' || e === 'S' ? [40, 40, 50] : [255, 255, 255], .9 * al, 800);
    });
    if (o.star) { const h = p.el.findIndex(e => e !== 'H'), [x, y] = pts[Math.max(0, h)], r = rr(p.el[Math.max(0, h)]); glow(x + r * .8, y - r * .8, Math.max(5, r * .6), GOLD, .55 * al); ball(x + r * .8, y - r * .8, Math.max(1.8, r * .22), [255, 235, 160], al); }
    return pts;
  },
  draw(al) { // облако: свободные атомы, твоё выброшенное, сваренное законами (в голубом кольце, ждёт тебя)
    const z = cam.z;
    for (const o of this.cloud) {
      const [sx, sy] = W2S(o.x, o.y); if (!onScreen(sx, sy, 60)) continue;
      const a = al * appear(o.age), F = { s: TB_BL * z, ox: sx, oy: sy }, [ea, eb, ec, ed] = o.p.ext; F.ox -= (ea + ec) / 2 * F.s; F.oy -= (eb + ed) / 2 * F.s;
      if (o.law) { glow(sx, sy, this.cloudR(o) * z * 1.7, [150, 205, 255], .2 * a); ring(sx, sy, this.cloudR(o) * z + 4 + Math.sin(G.T * 3 + o.a) * 1.5, [150, 205, 255], .55 * a, 1.4); }
      else if (o.sp) ring(sx, sy, this.cloudR(o) * z + 4, [205, 180, 255], .45 * a, 1.2); // рождено шкалой соединения
      this.drawPiece(o.p, F, a, { rot: o.p.el.length > 1 ? o.a * .3 : 0, dots: o.p.el.length > 1 || this.chap >= 2, star: o.star });
      if (o.law || (o.p.el.length > 1 && (o.own || o.sp || !tbFreeAll(o.p)))) label(tbFormula(o.p), sx, sy - this.cloudR(o) * z - 9, 11, o.law ? [170, 215, 255] : o.sp ? [215, 200, 255] : [190, 235, 210], .8 * a, 700);
      if (this.hov && this.hov.o === o && !this.drag) ring(sx, sy, this.cloudR(o) * z + 6, [255, 255, 255], .7 * al, 1.5);
    }
  },
  drawPlayer(al) {
    if (!G.started) return;
    const g = this.geo(), a = al, D = this.drag, ver = this.verdict();
    ctx.globalAlpha = 1;
    // стол
    ctx.fillStyle = rgb([10, 16, 30], .72 * a); ctx.beginPath(); ctx.roundRect(g.x - 10, g.y - 22, g.w + 20, g.h + 32, 14); ctx.fill();
    ctx.strokeStyle = rgb([150, 205, 255], .25 * a); ctx.lineWidth = 1; ctx.stroke();
    labelL(`стол · ${this.slots.filter(Boolean).length} из ${TB_SLOTS}`, g.x, g.y - 11, 12, [170, 190, 220], .8 * a, 700);
    if (this.barsOn()) this.drawBars(a);
    for (let s = 0; s < TB_SLOTS; s++) {
      const c = /** @type {number[]} */ (this.cardAt(s)), S = this.slots[s], hov = this.hov && this.hov.s === s;
      ctx.fillStyle = rgb([255, 255, 255], (S ? .06 : .025) * a); ctx.beginPath(); ctx.roundRect(c[0], c[1], g.cw, g.ch, 9); ctx.fill();
      if (!S) { if (D && hov) { ctx.strokeStyle = rgb([140, 235, 170], .6 * a); ctx.lineWidth = 1.5; ctx.stroke(); } continue; }
      const sat = !tbFreeAll(S.p), cp = sat ? tbIdent(S.p) : null;
      ctx.strokeStyle = rgb(sat ? cp ? [140, 235, 170] : [175, 185, 205] : [255, 255, 255], (sat ? .55 : .12) * a + (hov ? .25 : 0)); ctx.lineWidth = sat || hov ? 1.5 : 1; ctx.stroke();
      const drag = D && D.s === s, left = drag ? S.n - 1 : S.n, ka = left > 0 ? 1 : .3, C = /** @type {any} */ (this.cardPts(s));
      const h = this.hov, hi = h && h.k === 'card' && h.s === s && h.bi < 0 ? h.i : -1, ok = ver ? ver[1] : true;
      this.drawPiece(S.p, C.F, a * ka, { hi: D || !isTouch() ? hi : -1, hiC: D ? ok ? [140, 235, 170] : [255, 130, 110] : [255, 255, 255], star: S.ns > 0 });
      if (h && h.k === 'card' && h.s === s && h.bi >= 0 && !D) { const [u, v] = S.p.b[h.bi], mx = (C.pts[u][0] + C.pts[v][0]) / 2, my = (C.pts[u][1] + C.pts[v][1]) / 2; ring(mx, my, Math.max(6, C.F.s * .25), GOLD, .9 * a, 1.8); }
      label(tbFormula(S.p), c[0] + g.cw / 2, c[1] + g.ch - 11, 12, sat ? cp ? [170, 245, 205] : [190, 200, 215] : [235, 235, 245], .95 * a * ka, 800);
      labelL(`×${left}`, c[0] + g.cw - 5, c[1] + 10, 12, [220, 225, 240], .9 * a * ka, 800, 'right');
      if (S.ns > 0) { glow(c[0] + 10, c[1] + 10, 6, GOLD, .5 * a); ball(c[0] + 10, c[1] + 10, 2.4, [255, 235, 160], a); labelL(String(S.ns), c[0] + 16, c[1] + 10, 11, GOLD, .9 * a, 800); }
    }
    // строка под столом: венец и чего не принёс
    const road = ['HCN', 'HCONH₂', CROWN].map(f => (this.found.includes(f) ? '✓ ' : '') + (f === CROWN ? 'глицин' : f === 'HCONH₂' ? 'формамид' : f)).join(' → ');
    labelL(`венец: ${road}`, g.x, g.y + g.h + 14, 12, this.found.includes(CROWN) ? GOLD : [200, 190, 150], .85 * a, 700);
    if (this.locked.size) labelL(`не принёс: ${[...this.locked].join(' · ')}`, g.x + g.w, g.y + g.h + 14, 12, [255, 175, 150], .85 * a, 700, 'right');
    if (this.hov && this.hov.k === 'card' && !D) { const S = /** @type {any} */ (this.slots[this.hov.s]), cp = !tbFreeAll(S.p) && tbIdent(S.p); if (cp) label(`${cp.f} · ${cp.n}`, g.x + g.w / 2, g.y + g.h + 30, 12, [190, 235, 210], .85 * a, 700); }
    // котёл
    const [px, py, pw, ph] = g.pot, potOk = D && this.hov && this.hov.k === 'pot' && ver && ver[1];
    ctx.fillStyle = rgb(potOk ? [40, 90, 60] : [24, 30, 44], .78 * a); ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 14); ctx.fill();
    ctx.strokeStyle = rgb(potOk ? [140, 235, 170] : [255, 210, 122], (potOk ? .8 : .35) * a); ctx.lineWidth = potOk ? 2 : 1.2; ctx.stroke();
    labelL('котёл', px + 10, py + 14, 13, GOLD, .9 * a, 800);
    labelL(`бульон ${Math.min(this.st.soup, M_SOUP)}/${M_SOUP}`, px + pw - 10, py + 14, 12, [230, 230, 240], .9 * a, 700, 'right');
    const L = this.soupList.slice(-(g.narrow ? 4 : 8)).map((/** @type {any} */ x) => x.f);
    if (g.narrow) labelL(L.join(' · ') || 'отпусти сюда готовое', px + 10, py + 38, 12, L.length ? [190, 235, 210] : [150, 160, 180], .85 * a, 600);
    else L.forEach((f, k) => labelL(f, px + 12 + (k % 2) * (pw / 2 - 6), py + 38 + Math.floor(k / 2) * 18, 12, [190, 235, 210], .85 * a, 700));
    if (!g.narrow && !L.length) labelL('отпусти сюда', px + 12, py + 38, 12, [150, 160, 180], .8 * a, 600);
    if (!g.narrow) labelL(`${PHOS} ${Math.min(this.inSoup(PHOS), M_PHOS)}/${M_PHOS} · ${SULF} ${Math.min(this.inSoup(SULF), M_SULF)}/${M_SULF}`, px + 12, py + ph - 14, 12, [255, 210, 150], .85 * a, 700);
    // «Закон»: отпусти карточку — Вселенная будет делать такие сама; цена, работающие законы и сколько сваренного ждёт в облаке
    if (this.chap >= 2 || this.res.size) {
      const [lx, ly, lw, lh] = g.law, lv = D && this.hov && this.hov.k === 'law' && ver, lok = lv && ver[1];
      ctx.fillStyle = rgb(lok ? [30, 60, 100] : [18, 26, 46], .8 * a); ctx.beginPath(); ctx.roundRect(lx, ly, lw, lh, 14); ctx.fill();
      ctx.strokeStyle = rgb(lv ? lok ? [150, 205, 255] : [255, 130, 110] : [150, 205, 255], (lv ? .85 : .4) * a); ctx.lineWidth = lv ? 2 : 1.2; ctx.stroke();
      labelL('закон', lx + 10, ly + 14, 13, [170, 215, 255], .95 * a, 800);
      labelL(this.lawsOn().length >= TB_LAWS ? `${TB_LAWS} из ${TB_LAWS}` : `${this.mCost()} ✦`, lx + lw - 10, ly + 14, 12, this.bal() >= this.mCost() ? [230, 230, 240] : [255, 160, 140], .9 * a, 700, 'right');
      const on = [...this.laws.entries()].filter(([k]) => !Uni.off(this, k));
      const wait = (/** @type {string} */ k) => this.cloud.filter((/** @type {any} */ o) => !o.dead && o.law === k).length;
      if (!on.length) labelL('отпусти сюда карточку', lx + 10, ly + 36, 12, [150, 165, 190], .85 * a, 600);
      else on.forEach(([k, L], n) => labelL(`${L.f} ${wait(k)}/${TB_POOL}`, lx + 10 + (n % 2) * (lw / 2 - 4), ly + 34 + Math.floor(n / 2) * (g.narrow ? 14 : 18), g.narrow ? 11 : 12, [170, 215, 255], .9 * a, 700));
    }
    this.drawCat(a);
    // полёт со стола и на стол
    for (const f of this.flyers) { if (f.t < 0) continue; const k = smooth(0, 1, f.t / .6), x = lerp(f.x0, f.x1, k), y = lerp(f.y0, f.y1, k); this.drawPiece(f.p, this.fit(f.p, x - 16, y - 16, 32, 32, 20), a * (1 - k * .4)); }
    // в руке: кусок над курсором (не закрывает атом, на который отпускаешь), от взятого атома к цели — будущая связь
    if (D) {
      const F = this.fit(D.p, 0, 0, 140, 110, 32), [u, v] = D.p.xy[D.i], hx = mouse.x - 16, hy = mouse.y - 26; F.ox = hx - u * F.s; F.oy = hy - v * F.s;
      const h = this.hov, tp = h && h.k === 'card' && this.cardPts(h.s);
      if (tp) { const [tx, ty] = tp.pts[h.i]; line(hx, hy, tx, ty, ver && ver[1] ? [140, 235, 170] : [255, 130, 110], .8 * a, 2); }
      this.drawPiece(D.p, F, a * .9, { hi: D.i, hiC: GOLD });
      if (ver) tag(ver[0], clamp(mouse.x, 110, G.W - 110), mouse.y - 62, 14, ver[1] ? [140, 235, 170] : [255, 150, 130], a, 800);
    }
    this.ghost(a);
    for (const fl of this.floats) { const [fx, fy] = W2S(fl.x, fl.y); labelIn(fl.txt, fx, fy - 16 - fl.t * 26, fl.sz, fl.c, clamp(1.8 - fl.t, 0, 1), 700); }
    ctx.globalAlpha = 1;
  },
  // шкалы интенсивности: формула и полоса; упала — вспыхнула; ниже полного уровня — засечка; наведённая — строка с числами
  /** @param {number} a */
  drawBars(a) {
    const BG = this.barGeo(), h = this.hov;
    ctx.fillStyle = rgb([10, 16, 30], .72 * a); ctx.beginPath(); ctx.roundRect(BG.x, BG.y, BG.w, BG.h, 10); ctx.fill();
    ctx.strokeStyle = rgb([205, 180, 255], .22 * a); ctx.lineWidth = 1; ctx.stroke();
    this.bars.forEach((B, i) => {
      const [x, y, w] = /** @type {number[]} */ (this.barAt(i)), fs = clamp(w / 5.5, 9, 12), c0 = B.atom ? CHEM[B.id].c : [205, 180, 255];
      const c = /** @type {RGB} */ (c0.map(v => Math.round(v + (255 - v) * .35))), fl = clamp(1 - (G.T - B.hit) / .8, 0, 1), bx = x + 3, bw = w - 8, by = y + 18, bh = 5;
      labelL(B.f, bx, y + 9, fs, c, (B.base < 1 ? .6 : .95) * a, 800);
      ctx.fillStyle = rgb([255, 255, 255], .1 * a); ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = rgb(fl > 0 ? [255, 170, 140] : c, (.75 + .25 * fl) * a); ctx.fillRect(bx, by, bw * B.v, bh);
      if (B.base < 1) { ctx.fillStyle = rgb([255, 255, 255], .45 * a); ctx.fillRect(bx + bw * B.base - 1, by - 2, 2, bh + 4); }
    });
    if (h && h.k === 'bar' && !this.drag) { const B = this.bars[h.b]; tag(`${B.f}: интенсивность ${Math.round(B.v * 100)} % · в облаке ${this.inCloud(B)}`, clamp(mouse.x, 150, G.W - 150), BG.y - 14, 13, [215, 200, 255], a, 700); }
  },
  // каталог: собранное зелёным, несобранное серым «C₂H₄ ?», непринесённое тускло с замком; наведённое — имя под списком
  /** @param {number} a */
  drawCat(a) {
    const C = this.catGeo(); if (!C) return;
    const n = this.found.length, head = `каталог ${n}/${COMP.length}`;
    const chip = () => { // значок узкого экрана: «каталог N/23», раскрытый — «закрыть ✕» поверх списка
      const [cx, cy, cw, chh] = C.chip;
      ctx.fillStyle = rgb(this.catOpen ? [40, 60, 90] : [20, 28, 46], .95 * a); ctx.beginPath(); ctx.roundRect(cx, cy, cw, chh, 9); ctx.fill();
      ctx.strokeStyle = rgb([150, 205, 255], .5 * a); ctx.lineWidth = 1; ctx.stroke();
      label(this.catOpen ? 'закрыть ✕' : head, cx + cw / 2, cy + chh / 2 + 1, 11, [200, 225, 255], .95 * a, 700);
    };
    if (C.narrow && !this.catOpen) { chip(); return; }
    ctx.fillStyle = rgb([10, 16, 30], (C.narrow ? .96 : .72) * a); ctx.beginPath(); ctx.roundRect(C.x, C.y, C.w, C.h, 12); ctx.fill();
    ctx.strokeStyle = rgb([150, 205, 255], .25 * a); ctx.lineWidth = 1; ctx.stroke();
    labelL(head, C.x + 10, C.y + 13, 12, [170, 190, 220], .85 * a, 700);
    const rows = Math.ceil(COMP.length / C.cols), cw = (C.w - 20) / C.cols, hi = C.narrow ? -1 : this.catAt(mouse.x, mouse.y);
    COMP.forEach((x, i) => {
      const cx = C.x + 10 + Math.floor(i / rows) * cw, cy = C.y + 26 + (i % rows) * C.rh + C.rh / 2, got = this.found.includes(x.f), lock = !got && this.lockedIn(x);
      const t = got ? x.f : lock ? `${x.f} 🔒` : `${x.f} ?`;
      if (i === hi) { ctx.fillStyle = rgb([255, 255, 255], .08 * a); ctx.fillRect(cx - 4, cy - C.rh / 2, cw - 2, C.rh); }
      const ex = this.exRun && this.exMade.has(x.f); // в идущем вызове уже засчитано — золотом
      labelL(ex ? `${x.f} ✓` : t, cx, cy + 1, Math.min(12, C.rh - 3), ex ? GOLD : got ? x.f === CROWN ? GOLD : [150, 235, 175] : lock ? [120, 110, 120] : [150, 160, 180], (got ? .95 : lock ? .5 : .75) * a, got ? 700 : 600);
    });
    if (hi >= 0) { const x = COMP[hi], got = this.found.includes(x.f); labelL(got ? `${x.f}: ${x.n}` : this.lockedIn(x) ? `${x.n}: нужен атом, которого ты не принёс` : `${x.n}${x.mb ? x.mb > 2 ? ', есть тройная связь' : ', есть двойная связь' : ''}`, C.x + 10, C.y + C.h - 10, 11, [200, 215, 235], .9 * a, 600); }
    if (C.narrow) chip();
  },
  overlay(al) {
    if (!G.started || this.advanced) return;
    const end = this.doneAt !== null;
    hudClock(al, (end ? '✓ ' : '') + fmtClock(this.doneAt ?? this.clock), end ? [140, 235, 170] : [255, 255, 255], this.bal(), []);
    if (!G.prev) hudTask(al, this.tk, `${G.W < 520 ? '' : 'УРОВЕНЬ 6 · '}ГЛАВА ${Math.max(1, Math.floor(this.chap))} ИЗ ${TB_CHN}`, this.steps(), this.stars, 'Первичный бульон готов');
    // вызов: время и счёт плашкой над столом (core.js Exam)
    const EC = TB_CH[this.exRun ? this.exRun.ch : this.exCh];
    if (!G.prev && EC && EC.k && !Spot.on && !Cine.stop) { const g = this.geo(); Exam.draw(this, Exam.hud(this, this.exSpec()), EC.n, g.x + g.w / 2, g.y, 0, g.y - 16); }
    hudBanner(this.banner, 'УРОВЕНЬ 6 · миллиард лет после Большого взрыва', 'Молекулы', 'стол элементов: сцепляй атомы в молекулы', al, 'атомы → молекулы → первые кирпичики жизни');
    ctx.globalAlpha = 1;
  },
  restH() { return 40; },
  viewR() { return M_VIEW; },
  showCodex() { return false; },
  hud() { return { title: '', sub: `облако · T ≈ 30 K${this.starN ? ` · из твоих звёзд: ${this.starN}` : ''}`, lines: [], goal: '', laws: [] }; },
};
