"use strict";
/* Уровень 6. Молекулы — стол элементов (автор 05.12, уроки 234–235).
   Лента и экспериментальный стол посреди облака (урок 255). Лента — стопки в один ряд во всю ширину над лавкой; карточка — кусок со
   строением: атомы, связи, кратность; одинаковые лежат стопкой с числом. Над лентой — стол: куски крупно, тут собирают.
   Точки у атома — свободные связи (валентность VAL: H 1, O 2, N 3, C 4, S 2, P 5).
   Глаголы: карточку кликнуть — вещество в руке (урок 269), дальше каждый клик ставит одну штуку: на стол, на атом куска (связь),
   в облако, на другую карточку; правая кнопка (на сенсоре ✕ или тап по той же карточке) — рука пуста, стопка кончилась — тоже.
   Карточку зажать за атом и отпустить на столе — кусок ложится на стол; отпустить на атоме куска стола (или
   на атоме другой карточки) — связь, если у обоих есть свободная; на столе атом отпустить на атоме своего же куска — кольцо;
   кликнуть связь — кратнее (одинарная → двойная → тройная); правая кнопка по связи (на сенсоре — задержать палец) — разорвать;
   кусок стола кликнуть или отпустить на ленте — убрать в стопку (клик — урок 265); кликнуть атом в облаке — он летит на ленту; отпустить в облаке — выбросить
   (готовое остаётся в мире, котла нет, урок 254).
   Источники карточек: перенос из «Атомов» (CARRY_K.molecules), добыча из облака, свой стол и распространение (урок 253; законов
   на уровне нет, урок 256): три одинаковых куска (молекулу или обрывок) отпускаешь в облаке — в лавке покупка «в мир», и облако
   рождает такие само по своей шкале, забрал рождённое — ✦ (урок 267); забирать рождённое — кликом или зажать и тащить на стол. Чего не
   принёс — под замком: в мир его не пустить, в облаке он редок.
   Часов нет. Три главы — пулы целей, без рельсов (урок 263): «Руки» и «Мир» — любые три цели из пяти, «Рецепт» — три миски жизни из
   четырёх; цель — состояние мира, а не действие, путь любой. Закрытая глава открывает вызов: кнопка над столом, принять, когда готов. Сырьё «Органики» — шкалы интенсивности на конце уровня (урок 254), каждая кормит свою часть нуклеотида (урок 258: HCN и формамид — основания, H₂CO — сахар, HPO₃ — фосфат, вода — лужа). Каталог, каркасы и опознание (COMP, SK, VAL, partOf, ckey, CHEM),
   портрет сырья (soupSvg) — общие, в chem.js (классические скрипты делят глобальные const). */

// лента: мест TB_SLOTS (стопка — одно место); водорода на ленте с начала TB_H0; с титула — стартовый набор TB_START (без замков)
const TB_SLOTS = 24, TB_H0 = 10;
const TB_START = /** @type {Record<string, number>} */ ({ C: 4, N: 3, O: 6, P: 2, S: 1 });
// облако: свободного водорода держится TB_H (новый раз в TB_HDRIP с), тяжёлых — по норме TB_HEAVY (недостающий раз в TB_DRIP с);
// чего не принёс — раз в TB_RARE с; всего в облаке не больше TB_CAP кусков; TB_BL — длина связи в мире
const TB_H = 8, TB_HDRIP = 1.5, TB_DRIP = 5, TB_RARE = 30, TB_CAP = 40, TB_BL = 5;
const TB_HEAVY = /** @type {[string, number][]} */ ([['C', 2], ['N', 1], ['O', 2], ['P', 1], ['S', 1]]);
// интенсивность (автор 06.12, урок 253): у каждого элемента шкала 0…1, шанс облака родить атом за dt — шкала × dt / период
// (водород TB_HDRIP, тяжёлые TB_DRIP; не принёс — шкала TB_DRIP / TB_RARE). Забрал из облака атом — его шкала падает на
// TB_IDROP × период / TB_DRIP (за тяжёлый ровно TB_IDROP), не ниже TB_IMIN и обратно не растёт (урок 257: атомы в мире кончаются;
// урок 268, автор: «интенсивность должна уходить до минимума в 1%» — при TB_IMIN тяжёлый атом рождается раз в 500 с, водород раз в
// 150 с, соединение раз в 800 с: вычерпать можно по-настоящему, но рождается — тупика нет; каждая покупка заводит новую полную шкалу).
// Три одинаковых куска (TB_THREE: молекула или обрывок), отпущенных в облако, открывают в лавке покупку: TB_BUY ✦ за тяжёлый атом;
// покупка убирает их из облака, роняет шкалы их элементов, как будто столько атомов собрано, и заводит шкалу соединения: по полной
// оно рождается раз в TB_CT с, несобранного не больше TB_POOL; TB_SPAY ✦ — за каждое рождённое, которое ты забрал (урок 267: без кликов
// дохода нет, сбор роняет шкалу — доход конечен; урок 256: доход уровня, прежде — от законов). Шкал соединений сколько угодно (урок 257): облако держит не больше TB_CAP кусков, рождённого каждой — не больше TB_POOL;
// испытание ★ — шкал соединений сразу TB_STAR_SP. Шкала соединения упала ниже TB_REFILL — ту же покупку можно
// сделать снова: шкала опять полная (урок 320; прежде купленное один раз больше не продавалось, и пустую миску нечем было наполнить). Полоса шкал над столом — ряд TB_BAR_H px; тесно — шкала атома TB_BAR_MIN px,
// соединения не уже TB_BAR_CW px, не влезло — следующий ряд (полоса растёт вверх, стол над ней)
const TB_IDROP = .04, TB_IMIN = .01, TB_THREE = 3, TB_BUY = 8, TB_CT = 8, TB_POOL = 3, TB_SPAY = 3, TB_REFILL = .75, TB_STAR_SP = 6, TB_BAR_H = 28, TB_BAR_MIN = 26, TB_BAR_CW = 40;
// ввод: дальше TB_DRAG px — перетаскивание, а не клик; задержать палец на связи TB_LP с — разорвать (сенсор)
const TB_DRAG = 8, TB_LP = .5;
// место под лавкой от низа экрана, px: лента встаёт над ним и не прыгает, когда лавка появляется; карточка ленты не шире TB_CW px
const TB_SHOP_H = 100, TB_CW = 96;
// лента и экспериментальный стол (автор 06.12, урок 255): лента — стопки в один ряд во всю ширину; карточка сжимается до TB_RIB_MIN px
// (на узком экране — до TB_RIB_MIN × 0,8), дальше лента листается стрелками ‹ ›. Стол над лентой держит до TB_BENCH кусков, связь на
// нём — TB_BS px (на узком — TB_BS × 0,8); кольцо замыкается из TB_RING атомов и больше
const TB_RIB_MIN = 62, TB_BENCH = 4, TB_BS = 56, TB_RING = 3;
// главы без рельсов (автор 06.12, урок 263: «чтобы это не ощущалось как рельсы»): три главы, в «Руках» и «Мире» по пять целей —
// глава закрыта любыми TB_POOL_N, порядок свой; в «Рецепте» четыре миски жизни — закрыта любыми TB_BOWL_N. Цель — состояние мира
// (в мире есть, ударила, родилось), путь любой: руками, распространением, молнией. За главой — её вызов (TB_CH[n + .5]), обязательный,
// общим потоком core.js Exam, как на уровнях 1–5, 7, 8 (урок 271): похвала, EX_FREE с свободной игры, отсчёт, экран «Вызов», старт. «Мастерская» — TB_EX_T с разные молекулы, очко за
// тяжёлый атом; «Кислород» — TB_OX_T с O₂ сам в мире, рекорд — сколько процентов углеродных шкал осталось; «Венец» — глицин за
// TB_CROWN_T с любым путём, рекорд — время (меньше лучше). Каталог — на экране с TB_CAT_AT открытий
const TB_CHN = 3, TB_POOL_N = 3, TB_BOWL_N = 3, TB_EX_T = 60, TB_OX_T = 60, TB_CROWN_T = 90, TB_CAT_AT = 3;
/** @type {Record<number, { n: string, line: string, k?: string, exam?: string }>} */
const TB_CH = {
  1: { n: 'Руки', line: 'Твои атомы лежат на ленте, а собирать из них молекулы ты будешь на столе: ставь атомы на стол и соединяй их связями. Что собирать, решаешь ты сам.\n\nВ карточке задания пять целей. Выполни любые три из них, и глава будет пройдена.' },
  1.5: { n: 'Мастерская', line: `За ${TB_EX_T} секунд собери на столе как можно больше разных молекул из каталога. Каждая новая молекула приносит очко за каждый атом в ней, кроме водорода, но не меньше одного очка, поэтому крупные молекулы выгоднее.\n\nЕсли собрать ту же молекулу ещё раз, очков она уже не принесёт.`, k: 'shop', exam: 'm.shop' },
  2: { n: 'Мир', line: 'Облако вокруг стола живёт своей жизнью: в нём сами рождаются атомы, а теперь могут рождаться и молекулы, которые собрал ты. Отпусти в облаке три одинаковые молекулы, и в лавке появится покупка «в мир». Купи её за ✦, и облако начнёт само рождать такую молекулу. Забирай рождённое кликом, и за каждую молекулу ты получишь ✦.\n\nВ карточке снова пять целей. Выполни любые три из них, и глава будет пройдена.' },
  2.5: { n: 'Кислород', line: `В мир пришёл кислород O₂, а кислород сжигает органику, то есть все молекулы с углеродом, кроме CO₂. Пока O₂ в мире, шкалы этих молекул падают, и чем выше шкала O₂, тем быстрее идёт горение.\n\nУ тебя ${TB_OX_T} секунд. Кликай по O₂ в облаке, чтобы забрать его: каждая забранная молекула опускает шкалу O₂. Пускай в мир новые молекулы с углеродом, чтобы углерода стало больше. Рекорд засчитывается по тому, сколько углерода останется к концу вызова.`, k: 'ox', exam: 'm.ox' },
  3: { n: 'Рецепт', line: 'Для будущей жизни нужны четыре части: основания, сахар, фосфат и вода. У каждой части в карточке своя миска, и наполняют её шкалы молекул в мире: HCN даёт основания, H₂CO сахар, HPO₃ фосфат, а H₂O воду.\n\nПусти эти молекулы в мир, и их шкалы начнут наполнять миски. Наполни любые три миски из четырёх, и глава будет пройдена.' },
  3.5: { n: 'Венец', line: `Глицин состоит из десяти атомов: одного N, двух C, двух O и пяти H. Собери его за ${TB_CROWN_T} секунд на столе. Если в мире есть NH₃, H₂CO и HCN, облако иногда рождает глицин само, и тогда его достаточно забрать.\n\nКуски, которые уже лежат на ленте, пригодятся: из готовых обрывков глицин собирается быстрее. Рекорд засчитывается по времени, и чем быстрее, тем лучше.`, k: 'crown', exam: 'm.crown' },
};
Object.assign(EXAM_U, { 'm.shop': 'очков', 'm.ox': '% углерода', 'm.crown': 'с' }); // единица рекорда на экране «Вызов»
// сырьё «Органики» — шкалы интенсивности на конце уровня (автор 06.12, урок 254): шкала тяжёлого атома по полной — TB_RAW единиц,
// шкала соединения — TB_RAW за каждый его тяжёлый атом (водород не в счёт). «Рецепт жизни» (урок 258): часть нуклеотида, которую
// кормит шкала, — по O_LIFE (s4_organics.js): HCN и формамид — основания, H₂CO — сахар, только HPO₃ — фосфат (урок 266:
// шкала атома P фосфат не кормит),
// вода — размер лужи; прочее «Органике» пока не даёт ничего, только очки. Очков за единицу любой шкалы — TB_RAW_PTS; миска главы
// «Рецепт» полна, пока в шкалах TB_RAW_PART единиц своей части: столько и уйдёт в «Органику» (урок 320). Кнопка над столом «Дальше» — шрифт TB_GO_PX
const TB_RAW = 2, TB_RAW_PTS = 60, TB_RAW_PART = 2, TB_GO_PX = 13;
// «Мир реагирует» (слой 2, урок 261) — правила игры с опорой на химию ранней Земли. Молния: пока есть шкалы N₂ и CH₄, раз в
// TB_ZAP_T с (при полных шкалах; реже — по меньшей из двух, с шкалой H₂S в TB_ZAP_HS раза чаще) бьёт молния: шкала HCN растёт на
// TB_ZAP_UP (нет — появляется), N₂ и CH₄ падают на TB_ZAP_DN, рядом рождается HCN. Кислород (только вызов «Кислород», урок 264): шкала O₂ ест шкалы углеродных
// соединений (кроме CO₂) — TB_OX в секунду × шкалу O₂, не ниже TB_IMIN; вне вызова шкалы O₂ нет, купить её нельзя. Штреккер: пока есть шкалы NH₃, H₂CO и HCN, раз в
// TB_STR_T с (по меньшей из трёх) облако рождает глицин, не больше одного сразу
const TB_ZAP_T = 8, TB_ZAP_UP = .25, TB_ZAP_DN = .04, TB_ZAP_HS = 1.5, TB_OX = .01, TB_STR_T = 30;

// ---------- кусок: { el: элементы, b: [[i, j, кратность]], k: ключ строения, xy: раскладка, dots: свободные связи } ----------
/** @typedef {{ el: string[], b: number[][], k: string, xy: number[][], dots: number[][], ext: number[] }} TbPiece */
/** шкала интенсивности: id — элемент или ключ строения соединения, v — сейчас, base — с чего начала, T — период по полной, cap — несобранного в облаке не больше, hit — когда упала
 * @typedef {{ id: string, f: string, p: TbPiece, atom: boolean, v: number, base: number, T: number, cap: number, hit: number, by?: string }} TbBar */
/** свободных связей у атома i @param {{ el: string[], b: number[][] }} p @param {number} i */
const tbFree = (p, i) => VAL[p.el[i]] - p.b.reduce((s, x) => s + (x[0] === i || x[1] === i ? x[2] : 0), 0);
/** @param {{ el: string[], b: number[][] }} p */
const tbFreeAll = p => p.el.reduce((s, _, i) => s + tbFree(p, i), 0);
/** @param {{ el: string[] }} p */
const tbCounts = p => { /** @type {Record<string, number>} */ const c = {}; for (const e of p.el) c[e] = (c[e] || 0) + 1; return c; };
/** соседи атомов: [j, кратность] @param {{ el: string[], b: number[][] }} p */
const tbNb = p => { const nb = p.el.map(() => /** @type {number[][]} */ ([])); for (const [i, j, o] of p.b) { nb[i].push([j, o]); nb[j].push([i, o]); } return nb; };
// ключ строения: одинаковые куски — одна стопка. Уточнение меток по соседям (как у Вейсфейлера — Лемана), три круга: для
// молекул стола (до двух десятков атомов) различает изомеры (этанол и эфир, ·CH₂OH и ·OCH₃) и кольцо от цепочки того же состава
/** @param {{ el: string[], b: number[][] }} p */
function tbKey(p) {
  const nb = tbNb(p); let lab = p.el.slice();
  for (let r = 0; r < 3; r++) { const L = lab; lab = L.map((_, i) => p.el[i] + '(' + nb[i].map(([j, o]) => o + L[j]).sort().join(',') + ')'); }
  return lab.slice().sort().join('|');
}
// раскладка на плоскости: дерево от самого связанного тяжёлого атома; у атома направления поровну — к соседям и свободным
// связям; у атома с двумя направлениями — угол 120° (зигзаг), а не прямая. Кольцо (урок 255) — правильный многоугольник со
// стороной 1, ветви и точки смотрят наружу; от него дерево идёт как обычно. Второе кольцо — просто линия между уже стоящими атомами
/** @param {{ el: string[], b: number[][] }} p */
function tbLay(p) {
  const n = p.el.length, nb = tbNb(p), xy = /** @type {number[][]} */ (Array(n)), dots = /** @type {number[][]} */ ([]);
  const hv = (/** @type {number} */ i) => p.el[i] !== 'H';
  /** @type {[number, number, number, number][]} */
  const q = []; // атом, родитель, направление от родителя, глубина
  const sg = /** @type {number[]} */ (Array(n).fill(0)); // в какую сторону повернёт цепь у атома: +1 / −1
  const cyc = tbRing(p);
  if (cyc.length) {
    const m = cyc.length, R = 1 / (2 * Math.sin(Math.PI / m)), on = new Set(cyc);
    cyc.forEach((u, k) => { const a = -Math.PI / 2 + k * TAU / m; xy[u] = [Math.cos(a) * R, Math.sin(a) * R]; });
    cyc.forEach((u, k) => {
      const a = -Math.PI / 2 + k * TAU / m, outs = nb[u].filter(([j]) => !on.has(j)).sort((x, y) => +hv(y[0]) - +hv(x[0])), fr = tbFree(p, u), c = outs.length + fr;
      const ang = Array.from({ length: c }, (_, t) => a + (t - (c - 1) / 2) * .9);
      let t = 0;
      for (const [j] of outs) { if (xy[j]) { t++; continue; } const th = ang[t++], L = hv(u) && hv(j) ? 1 : .78; xy[j] = [xy[u][0] + Math.cos(th) * L, xy[u][1] + Math.sin(th) * L]; q.push([j, u, th, 1]); }
      for (let f = 0; f < fr; f++) dots.push([u, ang[t++] ?? a]);
    });
  } else {
    let root = 0; for (let i = 1; i < n; i++) if ((hv(i) && !hv(root)) || (hv(i) === hv(root) && nb[i].length > nb[root].length)) root = i;
    xy[root] = [0, 0]; q.push([root, -1, -Math.PI / 2, 0]);
  }
  while (q.length) {
    const [u, par, ain, dep] = /** @type {[number, number, number, number]} */ (q.shift());
    const kids = nb[u].filter(([j]) => j !== par).sort((a, b) => +hv(b[0]) - +hv(a[0])), fr = tbFree(p, u), m = kids.length + fr + (par >= 0 ? 1 : 0);
    const hk = kids.filter(([j]) => hv(j)).length, sgn = sg[u] || 1, two = par < 0 && (m === 2 || hk === 2);
    /** @type {number[]} */ const ang = [];
    // цепь — зигзагом по прямой (урок 255): тяжёлый сосед под 120° к родителю, повороты по очереди в разные стороны; водород и
    // точки — веером в большой дуге. У середины цепи два тяжёлых соседа под 120°, водород и точки — в дуге напротив
    if (two) { ang.push(ain - Math.PI / 3, ain + Math.PI / 3); for (let t = 1; t <= m - 2; t++) ang.push(ain + Math.PI / 3 + 4 * Math.PI / 3 * t / (m - 1)); }
    else if (par < 0) for (let k = 0; k < m; k++) ang.push(ain + k * TAU / m);
    else if (m === 2 || hk === 1) { const tk = ain + sgn * Math.PI / 3; ang.push(tk); for (let t = 1; t <= m - 2; t++) ang.push(tk - sgn * 4 * Math.PI / 3 * t / (m - 1)); }
    else for (let k = 1; k < m; k++) ang.push(ain + Math.PI + k * TAU / m);
    let a = 0;
    for (const [j] of kids) { const th = ang[a] ?? ain, s0 = two ? (a === 0 ? -1 : 1) : -sgn; a++; if (xy[j]) continue; sg[j] = s0; const L = hv(u) && hv(j) ? 1 : .78; xy[j] = [xy[u][0] + Math.cos(th) * L, xy[u][1] + Math.sin(th) * L]; q.push([j, u, th, dep + 1]); } // уже стоит — замыкание кольца
    for (let f = 0; f < fr; f++) dots.push([u, ang[a++] ?? ain + f]);
  }
  for (let i = 0; i < n; i++) if (!xy[i]) xy[i] = [0, 0];
  const R = .42, ext = [Math.min(...xy.map(v => v[0])) - R, Math.min(...xy.map(v => v[1])) - R, Math.max(...xy.map(v => v[0])) + R, Math.max(...xy.map(v => v[1])) + R];
  return { xy, dots, ext };
}
// кольцо куска: атомы по кругу или [] (колец нет). Дерево обхода в ширину; первая связь мимо дерева замыкает кольцо: путь от её
// концов к общему предку
/** @param {{ el: string[], b: number[][] }} p @returns {number[]} */
function tbRing(p) {
  const n = p.el.length; if (p.b.length < n) return []; // связей меньше атомов — дерево (кусок всегда связный)
  const nb = tbNb(p), par = Array(n).fill(-2), dep = Array(n).fill(0); par[0] = -1;
  const q = [0], tree = new Set();
  while (q.length) { const u = /** @type {number} */ (q.shift()); for (const [j] of nb[u]) if (par[j] === -2) { par[j] = u; dep[j] = dep[u] + 1; tree.add(Math.min(u, j) + ':' + Math.max(u, j)); q.push(j); } }
  const e = p.b.find(([i, j]) => !tree.has(Math.min(i, j) + ':' + Math.max(i, j))); if (!e) return [];
  let [a, b] = e; const A = [a], B = [b];
  while (a !== b) { if (dep[a] >= dep[b]) { a = par[a]; A.push(a); } else { b = par[b]; B.push(b); } }
  return [...A, ...B.slice(0, -1).reverse()];
}
/** путь между атомами i и j куска: сколько связей, -1 — не связаны @param {{ el: string[], b: number[][] }} p @param {number} i @param {number} j */
function tbDist(p, i, j) {
  const nb = tbNb(p), d = p.el.map(() => -1), q = [i]; d[i] = 0;
  while (q.length) { const u = /** @type {number} */ (q.shift()); if (u === j) return d[u]; for (const [v] of nb[u]) if (d[v] < 0) { d[v] = d[u] + 1; q.push(v); } }
  return -1;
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
/** связь bi: кратная — на одну слабее, одинарная — два куска (в кольце — раскрытое кольцо) @param {TbPiece} p @param {number} bi @returns {TbPiece[]} */
function tbCut(p, bi) {
  const [i, j, o] = p.b[bi];
  if (o > 1) return [tbMk(p.el.slice(), p.b.map((x, k) => k === bi ? [i, j, o - 1] : x.slice()))];
  const rest = p.b.filter((_, k) => k !== bi), side = new Set([i]), st = [i];
  while (st.length) { const u = /** @type {number} */ (st.pop()); for (const [a, b2] of rest) for (const [x, y] of [[a, b2], [b2, a]]) if (x === u && !side.has(y)) { side.add(y); st.push(y); } }
  if (side.size === p.el.length) return [tbMk(p.el.slice(), rest.map(x => x.slice()))]; // связь кольца: кольцо раскрылось, кусок один (урок 255)
  const part = (/** @type {boolean} */ inS) => { const idx = p.el.map((_, k) => k).filter(k => side.has(k) === inS), map = new Map(idx.map((k, n) => [k, n]));
    return tbMk(idx.map(k => p.el[k]), rest.filter(x => side.has(x[0]) === inS).map(x => [/** @type {number} */ (map.get(x[0])), /** @type {number} */ (map.get(x[1])), x[2]])); };
  return [part(true), part(false)];
}
const tbHeavyN = (/** @type {{ el: string[] }} */ p) => p.el.filter(e => e !== 'H').length;

const Table = {
  key: 'molecules', name: 'Молекулы', bg: [6, 24, 44], finger: true,
  get controls() { return 'Кликнуть атом на ленте: он в руке, клик ставит его на стол, на атом, в облако · ' + (isTouch() ? '✕ или тап по карточке' : 'правая кнопка') + ': убрать из руки · атом с ленты зажать и отпустить на столе · атом на атом: связь · атом на атом своего куска: кольцо · кликнуть связь: кратнее · кликнуть кусок стола: на ленту · ' + (isTouch() ? 'задержать палец на связи' : 'правая кнопка по связи') + ': разорвать · кликнуть атом в облаке: на ленту · три одинаковых в облаке: покупка «в мир»'; },
  gest() {
    if (this.hand) return { obj: isTouch() ? 'тап: поставить · ✕ или тап по карточке: убрать из руки' : 'клик: поставить · правая кнопка: убрать из руки', empty: '' }; // в руке (урок 269)
    return { obj: 'атом на ленте: кликнуть, он в руке · связь: кликнуть · кусок стола: кликнуть, уйдёт на ленту', empty: '' };
  },

  enter(prev) {
    Object.assign(this, { t: 0, clock: 0, doneAt: null, goOn: false, kn: 0, spent: 0, uni: [], uniOff: new Set(), found: [], failed: false, banner: -1.5, advanced: false, cheated: false,
      floats: [], said: false, tk: {}, cloud: [], flyers: [], bench: [], ribOff: 0, ribT: 0, press: null, exCh: 0, exT: 0, exRun: null, exRes: {}, exShow: null, hand: null, oxC0: 1, oxV: new Map(), exMade: new Set(), gl: {}, last3: [], bornK: new Set(), catOpen: false, barTip: null, zaps: [], zapAt: null, drag: null, hov: null, idle: 0, chap: 0, praised: 0, crownAt: null, art: null, soupList: [],
      st: { bonds: 0, frag: 0, mined: 0, took: 0, dbl: 0, tri: 0, broke: 0, auto: 0, hand: 0, held: 0, crownStar: 0, thrown: 0, spread: 0, trio: 0, zap: 0, gly: 0, life: /** @type {Record<string, boolean>} */ ({}), bowls: false, ring: 0, placed: 0, multi: 0, grew: 0, born: 0, paid: 0 }, ptsN: null });
    // карточка — пул целей: подсказка в ней только при застревании (лестница 30/60 с), не с первой секунды (урок 263)
    for (const k of ['tb.pool1', 'tb.pool2', 'tb.bowls']) Known.add('step:' + k);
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
    }
    // стартовый набор: с титула — и если из «Атомов» не пришло ни C, ни N, ни O. С одним водородом под замком всё, и уровень почти
    // вставал: оставалась дорога через H₂, о которой никто не говорил (урок 320)
    const BR = this.brought; this.kit = !BR || !(BR.C || BR.N || BR.O);
    if (this.kit) for (const el in TB_START) if (!BR || !BR[el]) this.putN(tbMk([el], []), TB_START[el], 0);
    // чего не принёс — под замком: в мир его не пустить, в облаке он редок
    this.locked = new Set(this.brought && !this.kit ? TB_HEAVY.map(([e]) => e).filter(e => !(/** @type {Record<string, number>} */ (this.brought)[e] > 0)) : []);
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
  full(sx, sy) { const o = this.wo(sx, sy); this.float(o.x, o.y, 'лента полна. Лишнее отпусти в облаке', [255, 170, 140], 14); Sfx.play('fizzle'); tipMsg('tb:full', 'На ленте больше нет места. Отпусти лишние куски в облаке, и место освободится'); },
  /** отказ: строка у места @param {number} sx @param {number} sy @param {string} t */
  no(sx, sy, t) { const o = this.wo(sx, sy); this.float(o.x, o.y, t, [255, 170, 140], 14); Sfx.play('fizzle'); },
  /** отказ посреди стола: у кнопки или у места броска надпись легла бы на звёзды, каталог или край (уроки 263–265) @param {string} t */
  noMid(t) { const [bx, by, bw, bh] = this.geo().bench; this.no(bx + bw / 2, by + bh * .55, t); },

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
    this.st.bonds++; if (A.el.length > 1 && B.el.length > 1) this.st.frag++; this.grew(A, B);
    Sfx.play('snap'); const o = this.wo(sx, sy); fxFlash(o.x, o.y, 6, [190, 230, 255], .35);
    this.made(R, star, sx, sy);
  },
  // клик по связи: кратнее, если у обоих концов есть свободные связи
  /** @param {number} s @param {number} bi @param {number} sx @param {number} sy */
  bondUp(s, bi, sx, sy) {
    const S = this.slots[s]; if (!S) return;
    const p = S.p, [i, j, o] = p.b[bi];
    if (o >= 3) { this.no(sx, sy, 'связь уже тройная: крепче не бывает'); return; }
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
    this.bornOf(S.p, parts);
    const star = this.take(s), big = parts.length > 1 && tbHeavyN(parts[1]) > tbHeavyN(parts[0]) ? 1 : 0; // искра — с тяжёлым куском
    parts.forEach((q, k) => this.putN(q, 1, star && k === big ? 1 : 0, k === 0 && !this.slots[s] ? s : -1));
    this.st.broke++; Sfx.play('decay');
  },
  // ---------- экспериментальный стол (автор 06.12, урок 255) ----------
  // до TB_BENCH кусков крупно; кусок стола — { p, star, x, y }: x, y — центр в долях стола. Сюда кладут с ленты, тут сцепляют, делают
  // кратнее, рвут и замыкают кольцо; готовое кликом уходит на ленту (урок 265), перетаскиванием — на ленту или в облако
  /** место нового куска на столе: дальше всего от лежащих (доли) */
  benchSpot() {
    let best = [.5, .5], bd = -1;
    for (const x of [.2, .5, .8]) for (const y of [.36, .7]) { const d = Math.min(9, ...this.bench.map(o => Math.hypot(o.x - x, (o.y - y) * .6))); if (d > bd) { bd = d; best = [x, y]; } }
    return best;
  },
  /** точка экрана → доли стола @param {number} sx @param {number} sy */
  benchFr(sx, sy) { const [bx, by, bw, bh] = this.geo().bench; return [clamp((sx - bx) / bw, .08, .92), clamp((sy - by) / bh, .12, .88)]; },
  /** с ленты на стол один кусок стопки s; fr — доли стола (нет — место найдётся само); номер на столе или -1 @param {number} s @param {number} sx @param {number} sy @param {number[] | null} [fr] */
  place(s, sx, sy, fr = null) {
    const S = this.slots[s]; if (!S) return -1;
    if (this.bench.length >= TB_BENCH) { this.no(sx, sy, 'стол полон: кликни готовое, оно уйдёт на ленту'); return -1; }
    const p = S.p, star = this.take(s), [x, y] = fr || this.benchSpot();
    this.bench.push({ p, star, x, y }); this.st.placed++; Sfx.play('pop');
    return this.bench.length - 1;
  },
  /** экранные точки атомов куска b стола и масштаб @param {number} b */
  benchPts(b) {
    const o = this.bench[b]; if (!o) return null;
    const g = this.geo(), [bx, by, bw, bh] = g.bench, [e0, e1, e2, e3] = o.p.ext, s = Math.min(g.narrow ? TB_BS * .8 : TB_BS, (bw - 20) / (e2 - e0), (bh - 34) / (e3 - e1));
    const hw = (e2 - e0) / 2 * s, hh = (e3 - e1) / 2 * s, cx = clamp(bx + o.x * bw, bx + hw + 8, bx + bw - hw - 8), cy = clamp(by + o.y * bh, by + hh + 20, by + bh - hh - 14);
    const F = { s, ox: cx - (e0 + e2) / 2 * s, oy: cy - (e1 + e3) / 2 * s };
    return { F, pts: o.p.xy.map(([u, v]) => [F.ox + u * F.s, F.oy + v * F.s]) };
  },
  /** почему не сцепить A[i] с B[j]: '' — можно @param {TbPiece} A @param {number} i @param {TbPiece} B @param {number} j */
  joinNo(A, i, B, j) {
    if (tbFree(A, i) < 1) return `у ${A.el[i]} нет свободной связи`;
    if (tbFree(B, j) < 1) return `у ${B.el[j]} нет свободной связи`;
    return tbUnstable(tbJoin(B, j, A, i)) ? 'так не держится' : '';
  },
  /** стопка s (атом i) — к куску b стола (атом j); новое лежит на столе @param {number} s @param {number} i @param {number} b @param {number} j @param {number} sx @param {number} sy */
  joinIn(s, i, b, j, sx, sy) {
    const S = this.slots[s], o = this.bench[b]; if (!S || !o) return;
    const A = o.p, B = S.p, why = this.joinNo(B, i, A, j); if (why) { this.no(sx, sy, why); return; }
    const R = tbJoin(A, j, B, i), star = this.take(s); o.p = R; o.star = o.star || star;
    this.st.bonds++; if (A.el.length > 1 && B.el.length > 1) this.st.frag++; this.grew(A, B);
    Sfx.play('snap'); const w = this.wo(sx, sy); fxFlash(w.x, w.y, 6, [190, 230, 255], .35);
    this.made(R, o.star, sx, sy);
  },
  /** кусок a стола (атом i) — к куску b (атом j); новое — на месте b @param {number} a @param {number} i @param {number} b @param {number} j @param {number} sx @param {number} sy */
  joinBench(a, i, b, j, sx, sy) {
    const P = this.bench[a], Q = this.bench[b]; if (!P || !Q || a === b) return;
    const why = this.joinNo(P.p, i, Q.p, j); if (why) { this.no(sx, sy, why); return; }
    const R = tbJoin(Q.p, j, P.p, i), two = P.p.el.length > 1 && Q.p.el.length > 1;
    this.grew(P.p, Q.p); Q.p = R; Q.star = Q.star || P.star; this.bench.splice(a, 1);
    this.st.bonds++; if (two) this.st.frag++;
    Sfx.play('snap'); const w = this.wo(sx, sy); fxFlash(w.x, w.y, 6, [190, 230, 255], .35);
    this.made(R, Q.star, sx, sy);
  },
  /** цель «из рождённого крупнее» (урок 263): к куску, который облако родило, а ты забрал, прицепил ещё @param {TbPiece} A @param {TbPiece} B */
  grew(A, B) { if (this.bornK.has(A.k) || this.bornK.has(B.k)) this.st.grew++; },
  /** части разорванного рождённого — тоже рождённое: облако рождает целые молекулы, прицепить к ним можно, только разорвав связь @param {TbPiece} p @param {TbPiece[]} parts */
  bornOf(p, parts) { if (this.bornK.has(p.k)) for (const q of parts) this.bornK.add(q.k); },
  /** кусок p с замкнутой связью i–j @param {TbPiece} p @param {number} i @param {number} j */
  ringed(p, i, j) { return tbMk(p.el.slice(), [...p.b.map(x => x.slice()), [i, j, 1]]); },
  /** почему не замкнуть кольцо i–j в куске p: '' — можно @param {TbPiece} p @param {number} i @param {number} j */
  ringNo(p, i, j) {
    if (i === j) return 'это тот же атом';
    if (tbFree(p, i) < 1) return `у ${p.el[i]} нет свободной связи`;
    if (tbFree(p, j) < 1) return `у ${p.el[j]} нет свободной связи`;
    const d = tbDist(p, i, j);
    if (d === 1) return 'они уже связаны: кликни связь, и она станет кратнее';
    if (d + 1 < TB_RING) return `в кольце должно быть хотя бы ${TB_RING} атома`;
    return tbUnstable(this.ringed(p, i, j)) ? 'так не держится' : '';
  },
  /** на столе атом i куска b — к его же атому j: кольцо @param {number} b @param {number} i @param {number} j @param {number} sx @param {number} sy */
  ring(b, i, j, sx, sy) {
    const o = this.bench[b]; if (!o) return;
    const why = this.ringNo(o.p, i, j); if (why) { this.no(sx, sy, why); return; }
    const n = tbDist(o.p, i, j) + 1, R = this.ringed(o.p, i, j);
    o.p = R; this.st.bonds++; this.st.ring++;
    Sfx.play('snap'); const w = this.wo(sx, sy); fxRing(w.x, w.y, 4, [190, 230, 255], 22, .5);
    const C = this.benchPts(b), cyc = tbRing(R);
    if (C && cyc.length) { const cx = cyc.reduce((t, k) => t + C.pts[k][0], 0) / cyc.length, cy = cyc.reduce((t, k) => t + C.pts[k][1], 0) / cyc.length;
      this.spot(this.wo(cx, cy, C.F.s * 1.2), 'Кольцо', `Ты соединил концы цепочки, и она замкнулась в кольцо из ${n} атомов. В каталоге есть молекулы с кольцом из шести атомов углерода C.`); }
    this.made(R, o.star, sx, sy);
  },
  /** клик по связи на столе: кратнее @param {number} b @param {number} bi @param {number} sx @param {number} sy */
  benchUp(b, bi, sx, sy) {
    const o = this.bench[b]; if (!o) return;
    const p = o.p, [i, j, k] = p.b[bi];
    if (k >= 3) { this.no(sx, sy, 'связь уже тройная: крепче не бывает'); return; }
    if (tbFree(p, i) < 1 || tbFree(p, j) < 1) { this.no(sx, sy, `нужны свободные связи у ${p.el[i]} и у ${p.el[j]}`); return; }
    o.p = tbMk(p.el.slice(), p.b.map((x, n) => n === bi ? [i, j, k + 1] : x.slice()));
    if (k + 1 === 2) this.st.dbl++; else this.st.tri++;
    Sfx.play('snap'); const w = this.wo(sx, sy); fxRing(w.x, w.y, 3, [190, 230, 255], 14, .4);
    this.made(o.p, o.star, sx, sy);
  },
  /** правая кнопка по связи на столе: кратная — слабее, одинарная — два куска (тесно — меньший на ленту), в кольце — кольцо раскрылось @param {number} b @param {number} bi @param {number} sx @param {number} sy */
  benchCut(b, bi, sx, sy) {
    const o = this.bench[b]; if (!o) return;
    const parts = tbCut(o.p, bi); this.bornOf(o.p, parts);
    if (parts.length > 1) {
      const big = tbHeavyN(parts[1]) > tbHeavyN(parts[0]) ? 1 : 0, sm = parts[1 - big];
      if (this.bench.length >= TB_BENCH) { if (!this.fits([sm], [])) { this.full(sx, sy); return; } this.ribShow(this.putN(sm, 1, 0)); }
      else this.bench.push({ p: sm, star: false, x: clamp(o.x + .2, .08, .92), y: clamp(o.y + .12, .12, .88) });
      o.p = parts[big];
    } else o.p = parts[0];
    this.st.broke++; Sfx.play('decay');
  },
  /** кусок b со стола — на ленту @param {number} b @param {number} sx @param {number} sy */
  store(b, sx, sy) {
    const o = this.bench[b]; if (!o) return;
    if (!this.fits([o.p], [])) { this.full(sx, sy); return; }
    this.bench.splice(b, 1); this.ribShow(this.putN(o.p, 1, o.star ? 1 : 0)); Sfx.play('grab');
  },
  /** кусок b со стола — в облако @param {number} b @param {number} sx @param {number} sy */
  benchOut(b, sx, sy) { const o = this.bench[b]; if (!o) return; this.bench.splice(b, 1); this.release(o.p, o.star, sx, sy); },

  // ---------- лента ----------
  /** места ленты по порядку: только занятые (лента сжата, пустых нет) @returns {number[]} */
  ribList() { /** @type {number[]} */ const L = []; this.slots.forEach((S, i) => { if (S) L.push(i); }); return L; },
  /** листнуть ленту, чтобы стопка s была видна @param {number} s */
  ribShow(s) { if (s < 0) return; const g = this.geo(), k = this.ribList().indexOf(s); if (k < 0) return; if (k < this.ribOff) this.ribOff = k; else if (k >= this.ribOff + g.cols) this.ribOff = k - g.cols + 1; },
  /** листнуть на страницу: d −1 — назад, 1 — вперёд @param {number} d */
  ribScroll(d) { const g = this.geo(), n = this.ribList().length; this.ribOff = clamp(this.ribOff + d * Math.max(1, g.cols - 1), 0, Math.max(0, n - g.cols)); Sfx.play('pop'); },
  /** стрелка ленты (экран): d −1 — ‹, 1 — ›; null — лента видна вся @param {number} d */
  ribArrow(d) { const g = this.geo(); return !g.over ? null : d < 0 ? [g.x, g.y, 20, g.ch] : [g.x + g.w - 20, g.y, 20, g.ch]; },

  // новое на столе: насыщенное из каталога — открытие (+15 ✦), венец — сцена; обрывок — стоп-кадр понятия
  /** @param {TbPiece} p @param {boolean} star @param {number} sx @param {number} sy */
  made(p, star, sx, sy) {
    const o = this.wo(sx, sy);
    if (tbFreeAll(p) > 0) { if (p.el.length > 1 && tbHeavyN(p)) this.spot(o, 'Обрывок', 'У этого куска остались точки, то есть свободные связи. Незаконченный кусок называется обрывком. Прицепи к нему ещё атомы, чтобы занять все связи, и получится целая молекула.'); return; }
    const cp = tbIdent(p);
    if (!cp) { if (tbHeavyN(p)) this.spot(o, 'Не из каталога', `Все связи у этой молекулы заняты, и она держится, но в каталоге такой нет, поэтому открытием она не считается. Чтобы собрать из неё другую, ${isTouch() ? 'задержи палец на связи' : 'кликни правой кнопкой по связи'}, и связь разорвётся.`); return; }
    this.st.hand++; Codex.note('m:' + cp.f);
    if (p.b.some(b => b[2] > 1)) this.st.multi++; // цель «кратная связь»: молекула, в которой она есть
    this.last3 = [...this.last3, cp.f].slice(-3); // цель «три разных подряд»
    const R = this.exRun; // вызов «Мастерская»: разная молекула рукой — очко за тяжёлый атом (одна и та же — не в счёт)
    if (cp.f === CROWN) this.gotGly(o.x, o.y);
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
    showScene(`<div class="ck">Венец уровня</div><div class="cn">NH₂–CH₂–COOH · глицин</div><div class="cp">Ты собрал глицин: десять атомов держатся вместе в одной молекуле. Сложнее этой молекулы в облаке нет.</div>` +
      (star ? '<div class="cg">из вещества твоих звёзд</div>' : ''), 6, SCENE_SLOW);
  },

  // ---------- сырьё «Органики» (урок 254) ----------
  // котла нет (автор 06.12: «необходимость котла убираем, пусть intensity это по сути и есть сырье для котла в следующем этапе»):
  // на конце уровня каждая шкала, кроме водорода, — round(шкала × TB_RAW × тяжёлых атомов) единиц сырья; фосфор и соединение с
  // фосфором — фосфат (остовы «Органики»), прочее — по своей формуле (основания). Вид soupList прежний: «Органика» читает его
  /** @param {TbBar} B */
  rawN(B) { return B.id === 'H' ? 0 : Math.round(B.v * TB_RAW * Math.max(1, tbHeavyN(B.p))); },
  rawSum() { return this.bars.reduce((s, B) => s + this.rawN(B), 0); },
  /** единиц сырья в очки (урок 267): шкалы атомов и соединений каталога; H₂, обрывки и не из каталога — 0 (сырьё «Органики» не трогает) */
  rawPtsN() { return this.bars.reduce((s, B) => s + (B.atom || (tbHeavyN(B.p) > 0 && !tbFreeAll(B.p) && tbIdent(B.p)) ? this.rawN(B) : 0), 0); },
  // «Рецепт жизни» (автор 06.12, урок 258): шкала кормит свою часть нуклеотида в «Органике»
  /** часть, которую кормит шкала: 'b' основания, 's' сахар, 'p' фосфат, 'w' лужа, '' — ничего @param {TbBar} B */
  lifeOf(B) { return O_LIFE[B.f] || ''; }, // фосфат — только шкала HPO₃: атом P миску не наполняет (урок 266)
  /** сырьё жизни сейчас: единиц на каждую часть */
  lifeRaw() { /** @type {Record<string, number>} */ const r = { b: 0, s: 0, p: 0, w: 0 }; for (const B of this.bars) { const k = this.lifeOf(B); if (k) r[k] += this.rawN(B); } return r; },
  /** части, нужные шагу «Сырьё»: основания, сахар, фосфат; фосфор не принёс — без фосфата (остовы принесёт берег «Органики») */
  lifeNeed() { return ['b', 's', 'p'].filter(k => !this.lifeFree(k)); },
  /** часть k не собрать: в каждом её соединении (O_LIFE) есть непринесённый элемент — миска полна сама, «принесёт берег» (уроки 258, 267):
   * без P — фосфат, без C — основания и сахар, без N — основания, без O — сахар, фосфат и вода @param {string} k */
  lifeFree(k) { return Object.keys(O_LIFE).filter(f => O_LIFE[f] === k).every(f => { const x = COMP.find(c => c.f === f); return !x || this.lockedIn(x); }); },
  /** строка «что куда»: HCN → основания · H₂CO → сахар · HPO₃ → фосфат · H₂O → лужа */
  lifeLine() { return /** @type {[string, string, string, string][]} */ ([['b', 'HCN', 'основания', 'основания'], ['s', 'H₂CO', 'сахар', 'сахар'], ['p', 'HPO₃', 'фосфат', 'фосфат'], ['w', 'H₂O', 'лужа', 'воду']]).map(([k, f, t, v]) => this.lifeFree(k) ? `${v} принесёт берег` : `${f} → ${t}`).join(' · '); },
  /** сырьё списком — то, что уходит в «Органику» (heirOf), и портрет итога */
  rawList() {
    /** @type {any[]} */ const L = [];
    for (const B of this.bars) {
      const n = this.rawN(B); if (!n) continue;
      const p = B.p, cp = tbIdent(p); // атом P — просто P (урок 266): фосфат «Органике» несёт только шкала HPO₃
      const g = { a: p.el.map((e, i) => [e, p.xy[i][0] * 15, p.xy[i][1] * 15, 0]), b: p.b.map(x => x.slice()) }; // портрет — в масштабе прежних «Молекул»
      for (let k = 0; k < n; k++) L.push({ f: B.f, n: cp ? cp.n : B.f, v: TB_RAW_PTS, src: 'bar', star: false, g, unk: false });
    }
    return L;
  },

  // ---------- облако ----------
  /** @param {TbPiece} p @param {number} x @param {number} y @param {number} [vx] @param {number} [vy] */
  addCloud(p, x, y, vx = randn() * 2, vy = randn() * 2) {
    const o = { p, x, y, vx, vy, a: Math.random() * TAU, w: randn() * .2, age: 0, star: false, sp: '', own: false, dead: false };
    this.cloud.push(o); return o;
  },
  /** свободный атом el в облаке @param {any} o @param {string} el */
  isAtom(o, el) { return !o.dead && o.p.el.length === 1 && o.p.el[0] === el; },
  /** новый кусок из-за края кадра, течение несёт внутрь. Край — там, где за ним свободно (урок 257): не снизу, где лента и
   * лавка, и не за столом или карточкой @param {string} el */
  inflow(el) {
    const [hw, hh] = halfView(), R = this.keepOut(), bot = Math.min(aboveShop(), G.H - 60) - 14;
    let ex = 0, ey = -1;
    for (let k = 0; k < 12; k++) {
      const a = Math.random() * TAU; ex = Math.cos(a); ey = Math.sin(a);
      if (ey > .35) { ey = -ey; } // снизу — панели: течение идёт сверху и с боков
      const q = 1 / Math.max(Math.abs(ex) / hw, Math.abs(ey) / hh), [sx, sy] = W2S(cam.x + ex * q * .92, cam.y + ey * q * .92);
      if (sy < bot && !R.some(([x, y, w, h]) => sx > x && sx < x + w && sy > y && sy < y + h)) break;
    }
    const k = 1 / Math.max(Math.abs(ex) / hw, Math.abs(ey) / hh);
    const o = this.addCloud(tbMk([el], []), cam.x + ex * (k + 6), cam.y + ey * (k + 6)); o.vx = -ex * rnd(5, 9); o.vy = -ey * rnd(5, 9); o.age = 0;
  },
  /** точка экрана под панелью → ближайшая свободная за краем этой панели (null — точка свободна); pad — радиус куска, px
   * @param {number} sx @param {number} sy @param {number[][]} R @param {number} pad @param {number} top @param {number} bot @returns {number[] | null} */
  outOf(sx, sy, R, pad, top, bot) {
    const inside = (/** @type {number} */ x, /** @type {number} */ y) => R.find(([rx, ry, rw, rh]) => x > rx - pad && x < rx + rw + pad && y > ry - pad && y < ry + rh + pad);
    const r = inside(sx, sy); if (!r) return null;
    const [rx, ry, rw, rh] = r;
    const C = [[rx - pad - 1, sy], [rx + rw + pad + 1, sy], [sx, ry - pad - 1], [sx, ry + rh + pad + 1]].sort((a, b) => Math.hypot(a[0] - sx, a[1] - sy) - Math.hypot(b[0] - sx, b[1] - sy));
    return C.find(([x, y]) => x > 0 && x < G.W && y > top && y < bot && !inside(x, y)) || [sx, ry - pad - 1];
  },
  /** прямоугольники экрана, куда облако не заходит: лента со шкалами, стол, карточка задания, каталог, лавка и кнопки */
  keepOut() {
    const g = this.geo(), [bx, by, bw, bh] = g.bench;
    const R = [[g.x - 12, g.y - 34 - g.barH, g.w + 24, g.h + 46 + g.barH], [bx - 10, by - 26, bw + 20, bh + 36]];
    const tr = /** @type {number[] | undefined} */ (G.taskRect); if (tr) R.push([tr[0] - 8, tr[1] - 8, tr[2] + 16, tr[3] + 16]);
    const C = this.catGeo(); if (C && !C.narrow) R.push([C.x - 8, C.y - 8, C.w + 16, C.h + 16]);
    // столбец кнопок сенсора и панель «Законы Вселенной» (на этом уровне её нет, но прятать облако под ней — правило общее)
    for (const id of isTouch() ? ['tbar', 'uni', 'shop'] : ['uni', 'shop']) { const el = document.getElementById(id), r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null; if (r && r.width) R.push([r.left - 8, r.top - 8, r.width + 16, r.height + 16]); }
    return R;
  },
  /** @param {number} dt */
  tickCloud(dt) {
    const run = G.started && !G.prev, z = cam.z || 1, R = this.keepOut(), top = 54, bot = Math.min(aboveShop(), G.H - 60) - 14;
    for (const o of this.cloud) {
      o.age += dt; o.a += o.w * dt;
      const j = 1.6 * Math.sqrt(dt); o.vx += randn() * j; o.vy += randn() * j; const dr = Math.exp(-dt * .5); o.vx *= dr; o.vy *= dr;
      if (run && o.age > 1.2) { // в кадре: края мягко толкают внутрь
        const [sx, sy] = W2S(o.x, o.y), m = 30;
        if (sx < m) o.vx += 14 * dt; if (sx > G.W - m) o.vx -= 14 * dt; if (sy < top) o.vy += 14 * dt; if (sy > bot) o.vy -= 14 * dt;
      }
      o.x += o.vx * dt; o.y += o.vy * dt;
      // под панели облако не заходит (автор 06.12, урок 257): кусок в кадре под столом, лентой, лавкой, карточкой — выплывает за
      // ближайший свободный край (быстро, но не скачком), скорость внутрь гаснет. Под панелью его не взять — поэтому не пускаем
      if (run) {
        const [sx, sy] = W2S(o.x, o.y);
        if (sx > -10 && sx < G.W + 10 && sy > -10 && sy < G.H + 10) {
          const pad = Math.min(18, this.cloudR(o) * z), to = this.outOf(sx, sy, R, pad, top, bot + 14);
          if (to) {
            const dx = to[0] - sx, dy = to[1] - sy, d = Math.hypot(dx, dy) || 1, st = Math.min(d, 420 * dt);
            o.x += dx / d * st / z; o.y += dy / d * st / z;
            const vn = (o.vx * dx + o.vy * dy) / d; if (vn < 0) { o.vx -= vn * dx / d; o.vy -= vn * dy / d; }
          }
        }
      }
    }
    this.cloud = this.cloud.filter((/** @type {any} */ o) => !o.dead);
    if (!run) return;
    // приток по шкалам интенсивности (урок 253): шанс за dt — шкала × dt / период, пока несобранного меньше нормы и облако не
    // полно (TB_CAP); сама шкала обратно не растёт (урок 257)
    for (const B of this.bars) if (this.cloud.length < TB_CAP && this.inCloud(B) < B.cap && Math.random() < B.v * dt / B.T) this.birth(B);
    // переполнено — старый свободный водород уходит
    while (this.cloud.length > TB_CAP) { const i = this.cloud.findIndex((/** @type {any} */ o) => this.isAtom(o, 'H')); if (i < 0) break; this.cloud.splice(i, 1); }
  },
  /** кусок облака — на стол: место или -1 (стол полон) @param {any} o @param {number} sx @param {number} sy */
  grab(o, sx, sy) {
    if (!this.fits([o.p], [])) { this.full(sx, sy); return -1; }
    o.dead = true; const s = this.putN(o.p, 1, o.star ? 1 : 0);
    this.st.mined++; if (o.sp) { this.st.took++; this.bornK.add(o.p.k); } Sfx.play('grab');
    if (o.sp && this.bar(o.sp)) { this.kn += TB_SPAY; this.st.paid += TB_SPAY; this.float(o.x, o.y - 6, `+${TB_SPAY} ✦`, GOLD, 13); } // рождённое шкалой — +TB_SPAY ✦, искры к счётчику (урок 267)
    const R = this.exRun, O2 = this.barF('O₂');
    if (R && R.k === 'ox' && O2 && o.sp === O2.id) R.n++; // «Кислород»: O₂ из облака — его шкала падает
    if (o.sp === 'gly') this.gotGly(o.x, o.y);
    if (!o.own) this.dip(o.p.el.length === 1 ? o.p.el[0] : o.p.k, 1); // взял из мира — его шкала падает (рождённое шкалой соединения — шкала соединения; своё выброшенное — нет)
    return s;
  },
  /** клик по куску облака — он летит на стол @param {any} o @param {number} sx @param {number} sy */
  mine(o, sx, sy) {
    const s = this.grab(o, sx, sy); if (s < 0) return; this.ribShow(s);
    const g = this.geo(), c = this.cardAt(s);
    this.flyers.push({ p: o.p, x0: sx, y0: sy, x1: c ? c[0] + g.cw / 2 : G.W / 2, y1: c ? c[1] + g.ch / 2 : G.H / 2, t: 0 });
  },
  /** стопка s — один кусок в облако (выбросить) @param {number} s @param {number} sx @param {number} sy */
  toCloud(s, sx, sy) { const p = /** @type {any} */ (this.slots[s]).p, star = this.take(s); this.release(p, star, sx, sy); },
  /** кусок p — в облако (со стопки или со стола) @param {TbPiece} p @param {boolean} star @param {number} sx @param {number} sy */
  release(p, star, sx, sy) {
    const [x, y] = S2W(sx, sy), o = this.addCloud(p, x, y); o.star = star; o.age = 0; o.own = true; this.st.thrown++; Sfx.play('pop');
    // три одинаковых куска в облаке (молекула или обрывок, урок 256) — покупка в лавке (урок 253): счёт строкой у места
    if (p.el.length < 2 || !this.barsOn() || !this.lowSp(p)) return;
    const n = this.cloud.filter((/** @type {any} */ q) => !q.dead && q.own && q.p.k === p.k).length, f = tbFormula(p), why = this.spreadNo(p);
    if (why) { if (n >= TB_THREE) this.noMid(why); return; }
    if (n <= TB_THREE) this.float(x, y - 4, `${f} в облаке ${n}/${TB_THREE}`, [205, 180, 255], 14);
    if (n === TB_THREE) { this.st.trio++; msg(this.bar(p.k) ? `В лавке снова появилась покупка «${f} в мир». Купи её, и шкала ${f} опять станет полной` : `В лавке появилась покупка «${f} в мир». Купи её, и облако будет рождать ${f} само`, 4); }
  },

  // ---------- интенсивность (автор 06.12, урок 253) ----------
  /** @param {TbPiece} p @param {number} T @param {number} base @param {number} cap @returns {TbBar} */
  mkBar(p, T, base, cap) { return { id: p.el.length === 1 ? p.el[0] : p.k, f: tbFormula(p), p, atom: p.el.length === 1, v: base, base, T, cap, hit: -9 }; },
  /** шкала элемента или соединения @param {string} id */
  bar(id) { return this.bars.find(B => B.id === id) || null; },
  /** есть зачем пускать в мир: шкалы ещё нет или она упала ниже TB_REFILL (урок 320) @param {TbPiece} p */
  lowSp(p) { const B = this.bar(p.k); return !B || B.v < TB_REFILL; },
  /** шкалы на экране: с их стоп-кадра или с главы 2 «В мир» (там распространение — единственная дорога, урок 256) */
  barsOn() { return this.chap >= 2 || Spot.had('Интенсивность') || (Spot.on && Spot.txt === 'Интенсивность'); },
  /** несобранного этой шкалы в облаке: свободные атомы или рождённое ею соединение @param {TbBar} B */
  inCloud(B) { return this.cloud.filter((/** @type {any} */ o) => B.atom ? this.isAtom(o, B.id) : !o.dead && o.sp === B.id).length; },
  /** шкала родила: атом — из-за края кадра, соединение — в свободном месте кадра, и тебе TB_SPAY ✦ (урок 256) @param {TbBar} B */
  /** @param {TbBar} B @param {number[]} [at] место в мире (молния) */
  birth(B, at) {
    if (B.atom) { this.inflow(B.id); return null; }
    const [x, y] = at || this.freeSpot(), o = this.addCloud(B.p, x, y, randn() * 1.5, randn() * 1.5); o.sp = B.id; o.age = 0; fxRing(x, y, 3, [205, 180, 255], 16, .6);
    this.st.auto++; if (!at) this.st.born++; // born — облако само по своей шкале, не молния; ✦ — когда заберёшь (урок 267)
    return o;
  },
  // ---------- «Мир реагирует» (слой 2, урок 261) ----------
  /** шкала соединения по формуле @param {string} f */
  barF(f) { return this.bars.find(B => !B.atom && B.f === f) || null; },
  /** @param {number} dt */
  react(dt) {
    const N2 = this.barF('N₂'), CH4 = this.barF('CH₄');
    if (N2 && CH4 && Math.random() < Math.min(N2.v, CH4.v) * (this.barF('H₂S') ? TB_ZAP_HS : 1) * dt / TB_ZAP_T) this.zap(N2, CH4);
    const O2 = this.barF('O₂'); // кислород окисляет: шкалы соединений с углеродом (кроме CO₂) медленно падают
    // сама шкала не ниже TB_IMIN, а «Кислород» видит урон без пола: срезанное полом копится в oxL (урок 270)
    const ox = !!(this.exRun && this.exRun.k === 'ox');
    if (O2) for (const B of this.bars) if (!B.atom && B.f !== 'CO₂' && B.p.el.includes('C')) {
      const want = B.v - TB_OX * O2.v * dt; B.v = Math.max(TB_IMIN, want);
      if (ox) B.oxL = Math.min(B.v, (B.oxL || 0) + B.v - want);
    }
    const A = this.barF('NH₃'), F = this.barF('H₂CO'), H = this.barF('HCN');
    if (A && F && H && this.cloud.length < TB_CAP && !this.cloud.some((/** @type {any} */ o) => !o.dead && o.sp === 'gly') && Math.random() < Math.min(A.v, F.v, H.v) * dt / TB_STR_T) this.strecker();
  },
  // молния: N₂ и CH₄ падают, HCN растёт, рядом рождается HCN; вспышку видно
  /** @param {TbBar} N2 @param {TbBar} CH4 */
  zap(N2, CH4) {
    const [x, y] = this.freeSpot(), hs = !!this.barF('H₂S');
    for (const B of [N2, CH4]) { B.v = Math.max(TB_IMIN, B.v - TB_ZAP_DN); B.hit = G.T; }
    let H = this.barF('HCN'); if (!H) { H = this.mkBar(tbComp('HCN'), TB_CT, 1, TB_POOL); H.v = 0; H.by = 'zap'; this.bars.push(H); } // шкалу завела молния — путь миски оснований (урок 263)
    H.v = Math.min(1, H.v + TB_ZAP_UP);
    const o = this.cloud.length < TB_CAP && this.inCloud(H) < H.cap ? this.birth(H, [x, y]) : null;
    const pts = [[0, 0]]; for (let k = 1; k <= 6; k++) pts.push([randn() * 9, -k * 24]); // зигзаг сверху к месту удара (экран)
    this.zaps.push({ x, y, t: 0, pts: pts.reverse() }); fxRing(x, y, 4, [200, 220, 255], 22, .7); Sfx.play('snap');
    this.float(x, y - 10, hs ? 'молния: N₂ + CH₄ → HCN · с H₂S бьёт чаще' : 'молния: N₂ + CH₄ → HCN', [200, 220, 255], 14);
    this.st.zap++; if (!this.zapAt) this.zapAt = o || { x, y, R: 4 };
  },
  // Штреккер: из NH₃, H₂CO и HCN облако само рождает глицин (в сиреневом кольце, ждёт тебя)
  strecker() {
    const [x, y] = this.freeSpot(), o = this.addCloud(tbComp(CROWN), x, y, randn() * 1.5, randn() * 1.5); o.sp = 'gly'; o.age = 0;
    fxRing(x, y, 3, GOLD, 18, .6); this.st.gly++; this.float(x, y - 8, 'NH₃ + H₂CO + HCN → глицин', GOLD, 14);
  },
  /** что соединение делает в мире — для наведения на шкалу (урок 261) @param {TbBar} B */
  roles(B) {
    const f = B.f, r = [];
    if (f === 'N₂' || f === 'CH₄') r.push('N₂ + CH₄: молния → HCN');
    if (f === 'CH₄' || f === 'CO₂') r.push('парник: держит тепло, и бульон «Органики» проживёт дольше');
    if (f === 'O₂' && this.exRun && this.exRun.k === 'ox') r.push('сжигает органику: шкалы молекул с C падают'); // шкала O₂ — только в вызове (урок 264)
    if (f === 'NH₃' || f === 'H₂CO' || f === 'HCN') r.push('NH₃ + H₂CO + HCN → глицин');
    if (f === 'H₂S') r.push('с ним молния бьёт чаще');
    return r;
  },
  /** из мира взято n штук: шкала падает (за тяжёлый атом — TB_IDROP), не ниже TB_IMIN @param {string} id @param {number} n */
  dip(id, n) { const B = this.bar(id); if (!B) return; B.v = Math.max(TB_IMIN, B.v - n * TB_IDROP * B.T / TB_DRIP); B.hit = G.T; },
  /** кусок (молекулу или обрывок) можно пустить в мир? '' — да. Голый атом — нет: атомы облака и так по шкалам. Сколько соединений
   * уже в мире — не важно (урок 257): сдерживают ✦ и шкалы элементов @param {TbPiece} p */
  spreadNo(p) {
    if (p.el.length < 2) return 'отдельные атомы облако и так рождает само';
    const lk = p.el.find(e => this.locked.has(e)); if (lk) return `${lk} ты не принёс из «Атомов», поэтому в мир это не пустить`;
    if (tbFormula(p) === 'O₂') return 'O₂ в мире не живёт: его связывают железо и камни'; // кислород — только событие вызова (урок 264)
    return '';
  },
  /** цена: TB_BUY ✦ за тяжёлый атом @param {TbPiece} p */
  spreadCost(p) { return TB_BUY * Math.max(1, tbHeavyN(p)); },
  /** предложения лавки: по TB_THREE одинаковых твоих кусков (молекул или обрывков) в облаке */
  offers() {
    if (!this.barsOn() || G.prev) return [];
    /** @type {Map<string, { p: TbPiece, n: number }>} */ const m = new Map();
    for (const o of this.cloud) if (!o.dead && o.own && o.p.el.length > 1) { const e = m.get(o.p.k) || { p: o.p, n: 0 }; e.n++; m.set(o.p.k, e); }
    return [...m.values()].filter(e => e.n >= TB_THREE && this.lowSp(e.p) && !this.spreadNo(e.p)).map(e => e.p);
  },
  /** купить: три штуки уходят из облака, шкалы их элементов падают, у соединения — своя полная шкала @param {string} k */
  spread(k) {
    const p = this.offers().find(q => q.k === k); if (!p) return;
    const c = this.spreadCost(p), g = this.geo(), at = this.wo(g.x + g.w / 2, g.y - 30);
    if (this.bal() < c) { noFunds(at, c, this.bal()); Sfx.play('fizzle'); return; }
    this.spent += c; this.st.spread++;
    for (const o of this.cloud.filter((/** @type {any} */ q) => !q.dead && q.own && q.p.k === k).slice(0, TB_THREE)) { o.dead = true; fxRing(o.x, o.y, 3, [205, 180, 255], 18, .6); }
    const cnt = tbCounts(p); for (const e in cnt) this.dip(e, cnt[e] * TB_THREE);
    const B0 = this.bar(k), B = B0 || this.mkBar(p, TB_CT, 1, TB_POOL), f = B.f; Sfx.play('upgrade');
    if (B0) { B.v = 1; B.by = ''; B.hit = G.T; this.float(at.x, at.y, `${f}: шкала снова полная`, [205, 180, 255], 16); return; }
    this.bars.push(B); this.float(at.x, at.y, `${f}: теперь в мире`, [205, 180, 255], 16);
    msg(`Три ${f} растворились в мире, и теперь облако рождает ${f} само. Забирай рождённое кликом: за каждое ты получишь +${TB_SPAY} ✦`, 5); // понятие объяснил стоп-кадр в начале главы 2
  },

  /** в соединении есть элемент, которого ты не принёс @param {{ c: Record<string, number> }} x */
  lockedIn(x) { return Object.keys(x.c).some(e => this.locked.has(e)); },
  /** свободная точка облака в кадре, мимо стола, ленты и карточки (мир). Стол широкий (урок 256), свободно около трети кадра: проб
   * много, а не нашлось — точка, дальше всех от занятого (не на столе) */
  freeSpot() {
    const R = this.keepOut(), bot = Math.min(aboveShop(), G.H - 60) - 20;
    /** насколько точка внутри занятого, px (0 — свободна) @param {number} sx @param {number} sy */
    const inR = (sx, sy) => Math.max(0, ...R.map(([x, y, w, h]) => Math.min(sx - x + 20, x + w + 20 - sx, sy - y + 20, y + h + 20 - sy)));
    let best = [cam.x, cam.y], bd = 1e9;
    for (let k = 0; k < 40; k++) {
      const sx = rnd(40, G.W - 40), sy = rnd(70, bot), d = inR(sx, sy);
      if (!d) return S2W(sx, sy);
      if (d < bd) { bd = d; best = S2W(sx, sy); }
    }
    return best;
  },

  // ---------- раскладка экрана ----------
  // снизу вверх (урок 255): место лавки, лента в один ряд во всю ширину, полоса шкал, экспериментальный стол. Места «Закон» больше
  // нет (урок 256): стол во всю ширину, на широком экране — левее столбца каталога
  geo() {
    // на сенсоре справа столбец кнопок (#tbar: 56 px от края 16) — узкая лента и стол встают левее него
    const narrow = G.W < 700, gap = 6, arw = 22, rail = narrow && isTouch() ? 80 : 0, k = .9;
    const x = 16, w = G.W - 32 - rail, n = Math.max(1, this.ribList().length);
    // лента стоит прямо над лавкой: низ — по месту лавки, даже пока её нет; на узком экране — ещё 40 px запаса
    const botY = G.H - TB_SHOP_H - 30 - (narrow ? 40 : 0), top = Math.max((G.taskY || 160) + 30, G.H * .16);
    const barH = this.barCells(w + 20).rows * TB_BAR_H, under = 28 + barH + 10, byH = (botY - top - under - (narrow ? 150 : 120)) / k; // стол не ниже 120–150 px
    const mn = Math.max(40, Math.min(narrow ? TB_RIB_MIN * .8 : TB_RIB_MIN, byH)), mx = Math.max(mn, Math.min(TB_CW, byH));
    const cw = clamp((w + gap) / Math.max(n, narrow ? 4 : 8) - gap, mn, mx), ch = Math.round(cw * k);
    let cols = Math.floor((w + gap) / (cw + gap)); const over = n > cols; if (over) cols = Math.max(1, Math.floor((w - 2 * arw + gap) / (cw + gap)));
    const y = botY - ch, by = y - 28 - barH - 10; // низ стола — над полосой шкал
    // столбец каталога (catGeo: 230 px от края 16) стол обходит всегда, когда экран для него широк: стол не прыгает в главе 4
    const bh = clamp(by - top, 90, narrow ? 320 : 280), bw = this.catTight() ? w : G.W - 246 - 12 - x, bench = [x, by - bh, bw, bh];
    return { x, y, w, h: ch, cw, ch, gap, cols, over, cx0: x + (over ? arw : 0), bench, narrow, barH };
  },
  // полоса шкал интенсивности над лентой (урок 253): во всю ширину ленты. Шкал соединений сколько угодно (урок 257): поровну в один
  // ряд, пока шкала не уже 44 px; теснее — атом (одна буква) TB_BAR_MIN, соединение не уже TB_BAR_CW, не влезло — следующий ряд
  // (переносится, а не сжимается: подпись читается). Ряд делит остаток между соединениями (не больше +30 px); подпись длиннее места
  // — «…», целиком — при наведении или касании
  /** @param {number} w ширина полосы @returns {{ rows: number, cells: number[][] }} cells — [сдвиг x, ряд, ширина] */
  barCells(w) {
    const inner = w - 12, n = this.bars.length, iw0 = inner / Math.max(6, n);
    if (iw0 >= 44) return { rows: 1, cells: this.bars.map((_, i) => [i * iw0, 0, iw0]) };
    /** @type {number[][]} */ const rows = [[]]; let used = 0;
    this.bars.forEach((B, i) => { const m = B.atom ? TB_BAR_MIN : TB_BAR_CW; if (used + m > inner + 1e-6 && rows[rows.length - 1].length) { rows.push([]); used = 0; } rows[rows.length - 1].push(i); used += m; });
    const cells = /** @type {number[][]} */ (Array(n));
    rows.forEach((L, r) => {
      const am = L.filter(i => this.bars[i].atom).length, cm = L.length - am, ex = Math.max(0, inner - am * TB_BAR_MIN - cm * TB_BAR_CW);
      const aw = cm ? TB_BAR_MIN : Math.min(44, TB_BAR_MIN + ex / Math.max(1, am)), cw = TB_BAR_CW + (cm ? Math.min(30, ex / cm) : 0); let x = 0;
      for (const i of L) { const ww = this.bars[i].atom ? aw : cw; cells[i] = [x, r, ww]; x += ww; }
    });
    return { rows: rows.length, cells };
  },
  barGeo() {
    const g = this.geo(), w = g.w + 20;
    return { x: g.x - 10, y: g.y - 28 - g.barH, w, h: g.barH };
  },
  /** место шкалы i в полосе: x, y, w, h (экран); атомы — первыми @param {number} i */
  barAt(i) {
    if (i < 0 || i >= this.bars.length) return null; const B = this.barGeo(), c = this.barCells(B.w).cells[i];
    return [B.x + 6 + c[0], B.y + c[1] * TB_BAR_H, c[2], TB_BAR_H];
  },
  /** номер шкалы под точкой экрана или -1 @param {number} x @param {number} y */
  barIdx(x, y) { for (let i = 0; i < this.bars.length; i++) { const r = /** @type {number[]} */ (this.barAt(i)); if (x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3]) return i; } return -1; },
  // каталог (урок 240): все молекулы COMP, несобранные — серым силуэтом с составом. Широкий экран — столбец правее стола;
  // узкий — значок «каталог N/25» в шапке стола, клик раскрывает список поверх стола
  // столбец налез бы на карточку задания (440 px посреди экрана) — значок, как на узком
  catTight() { return G.W < 700 || G.W - 246 < G.W / 2 + 228; },
  catOn() { return this.found.length >= TB_CAT_AT && (Spot.had('Каталог') || (Spot.on && Spot.txt === 'Каталог')); },
  /** @returns {{ x: number, y: number, w: number, h: number, cols: number, rh: number, narrow: boolean, chip: number[] } | null} */
  catGeo() {
    if (!this.catOn()) return null;
    const [bx, by, bw, bh] = this.geo().bench, chip = [bx + bw - 124, by + 4, 118, 20];
    const small = this.catOpen ? { x: bx, y: by, w: bw, h: bh, cols: 3, rh: Math.min(22, (bh - 52) / Math.ceil(COMP.length / 3)), narrow: true, chip } : { x: 0, y: 0, w: 0, h: 0, cols: 3, rh: 0, narrow: true, chip };
    if (this.catTight()) return this.exRun ? null : small; // во время вызова плашка счёта в шапке стола — значок прячется
    const el = document.getElementById('uni'), r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null;
    const g = this.geo(), y = 64, bot = Math.min((r && r.height ? r.top : G.H - 110), g.x + g.w > G.W - 246 ? g.y - 34 - g.barH : 1e9) - 12, rh = Math.min(17, (bot - y - 44) / Math.ceil(COMP.length / 2));
    return rh < 12 ? small : { x: G.W - 246, y, w: 230, h: 44 + rh * Math.ceil(COMP.length / 2), cols: 2, rh, narrow: false, chip };
  },
  /** клетка каталога под точкой: индекс в COMP, -1 — мимо @param {number} x @param {number} y */
  catAt(x, y) {
    const C = this.catGeo(); if (!C || !C.w) return -1;
    const cw = (C.w - 20) / C.cols, c = Math.floor((x - C.x - 10) / cw), r = Math.floor((y - C.y - 26) / C.rh), rows = Math.ceil(COMP.length / C.cols), i = c * rows + r;
    return c >= 0 && c < C.cols && r >= 0 && r < rows && i < COMP.length ? i : -1;
  },
  /** левый верхний угол карточки стопки s на ленте (экран); null — стопки нет или она за краем ленты @param {number} s */
  cardAt(s) { if (s < 0 || !this.slots[s]) return null; const g = this.geo(), k = this.ribList().indexOf(s) - this.ribOff; return k < 0 || k >= g.cols ? null : [g.cx0 + k * (g.cw + g.gap), g.y]; },
  /** раскладка куска в рамке: масштаб и сдвиг @param {TbPiece} p @param {number} x @param {number} y @param {number} w @param {number} h @param {number} [mx] */
  fit(p, x, y, w, h, mx = 34) {
    const [a, b, c, d] = p.ext, s = Math.min(w / (c - a), h / (d - b), mx);
    return { s, ox: x + w / 2 - (a + c) / 2 * s, oy: y + h / 2 - (b + d) / 2 * s };
  },
  /** экранные точки атомов карточки места s @param {number} s */
  cardPts(s) {
    const S = this.slots[s], c = this.cardAt(s); if (!S || !c) return null;
    const g = this.geo(), F = this.fit(S.p, c[0] + 5, c[1] + 5, g.cw - 10, g.ch - 26, g.narrow ? 26 : 30);
    return { F, pts: S.p.xy.map(([u, v]) => [F.ox + u * F.s, F.oy + v * F.s]) };
  },
  // что под точкой экрана: карточка ленты (атом, связь), стрелка ленты, кусок стола (атом, связь), пустой стол, шкала,
  // кусок облака, пустота
  /** @param {number} x @param {number} y @param {number} [skip] стопка, которую сейчас тащат, — её кусок уже в руке */
  hitAt(x, y, skip = -1) {
    const g = this.geo(), CG = this.catGeo();
    if (CG && CG.narrow && !this.drag) { const [cx, cy, cw, chh] = CG.chip; if (this.catOpen || (x > cx && x < cx + cw && y > cy - 6 && y < cy + chh + 6)) return { k: 'cat' }; }
    const GR = this.drag ? null : this.goRect(); if (GR && x > GR[0] - 4 && x < GR[0] + GR[2] + 4 && y > GR[1] - 4 && y < GR[1] + GR[3] + 2) return { k: 'go' };
    for (const s of this.ribList()) {
      const c = this.cardAt(s); if (!c || x < c[0] || x > c[0] + g.cw || y < c[1] || y > c[1] + g.ch) continue;
      const S = /** @type {{ p: TbPiece, n: number }} */ (this.slots[s]); if (s === skip && S.n < 2) return { k: 'slot', s };
      const C = /** @type {{ F: any, pts: number[][] }} */ (this.cardPts(s)), d = C.pts.map(([px, py]) => Math.hypot(px - x, py - y)), dm = Math.min(...d);
      let i = d.indexOf(dm); // атом без свободной связи сцепить нельзя — берётся ближайший свободный
      const fr = d.map((v, k) => tbFree(S.p, k) > 0 ? v : 1e9), fm = Math.min(...fr); if (fm < 1e9) i = fr.indexOf(fm);
      let bi = -1, bd = 1e9; S.p.b.forEach(([u, v], k) => { const mx = (C.pts[u][0] + C.pts[v][0]) / 2, my = (C.pts[u][1] + C.pts[v][1]) / 2, dd = Math.hypot(mx - x, my - y); if (dd < bd) { bd = dd; bi = k; } });
      if (bd > Math.min(dm, C.F.s * .32)) bi = -1;
      return { k: 'card', s, i, bi };
    }
    for (const d of [-1, 1]) { const r = this.ribArrow(d); if (r && x > r[0] - 2 && x < r[0] + r[2] + 2 && y > r[1] - 4 && y < r[1] + r[3] + 4) return { k: 'arrow', d }; }
    if (x > g.x - 10 && x < g.x + g.w + 10 && y > g.y - 22 && y < g.y + g.h + 10) return { k: 'table' };
    const [bx, by, bw, bh] = g.bench;
    if (x > bx && x < bx + bw && y > by && y < by + bh) { // стол: сверху — последний положенный; атом крупный — берётся ближайший
      for (let b = this.bench.length - 1; b >= 0; b--) {
        const C = /** @type {{ F: any, pts: number[][] }} */ (this.benchPts(b)), p = this.bench[b].p, d = C.pts.map(([px, py]) => Math.hypot(px - x, py - y)), dm = Math.min(...d), i = d.indexOf(dm);
        let bi = -1, bd = 1e9; p.b.forEach(([u, v], k) => { const mx = (C.pts[u][0] + C.pts[v][0]) / 2, my = (C.pts[u][1] + C.pts[v][1]) / 2, dd = Math.hypot(mx - x, my - y); if (dd < bd) { bd = dd; bi = k; } });
        if (bd > Math.min(dm, C.F.s * .3)) bi = -1;
        if (dm < C.F.s * .55 || bi >= 0) return { k: 'bat', b, i, bi };
      }
      return { k: 'bench' };
    }
    const BG = this.barsOn() ? this.barGeo() : null;
    if (BG && x > BG.x && x < BG.x + BG.w && y > BG.y && y < BG.y + BG.h) { const b = this.barIdx(x, y); return b >= 0 ? { k: 'bar', b } : { k: 'table' }; }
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
      const moved = Math.hypot(mx - pr.x, my - pr.y) > TB_DRAG, H = pr.hit;
      if (mouse.down) {
        pr.t += dt;
        if (!this.drag && moved && H.k === 'card') { this.hand = null; this.drag = { s: H.s, i: H.i, p: /** @type {any} */ (this.slots[H.s]).p, o: null }; Sfx.play('grab'); } // перетаскивание с ленты — прежний жест, рука пустеет
        if (!this.drag && moved && H.k === 'bat' && this.bench[H.b]) { const o = this.bench[H.b]; this.drag = { s: -1, i: H.i, p: o.p, o }; Sfx.play('grab'); } // со стола: атом в руке, кусок лежит
        if (!this.drag && moved && H.k === 'cloud' && !H.o.dead) { // зажал кусок облака и потянул — он уже в руке, отпусти на ленте или на столе
          const o = H.o, s = this.grab(o, pr.x, pr.y); pr.hit = { k: 'void' };
          if (s >= 0) { const p = /** @type {any} */ (this.slots[s]).p, i = Math.max(0, p.el.findIndex((/** @type {string} */ _, k) => tbFree(p, k) > 0)); this.drag = { s, i, p, o: null }; }
        }
        if (!this.drag && !moved && H.bi >= 0 && isTouch() && pr.t > TB_LP) { // задержал палец на связи — разорвать
          if (H.k === 'card') this.cut(H.s, H.bi, mx, my); else if (H.k === 'bat') this.benchCut(H.b, H.bi, mx, my);
          this.press = null;
        }
      } else {
        if (this.drag) this.dropAt(mx, my); else if (!moved) { if (this.hand) this.handTap(H, mx, my); else this.tap(H, mx, my); }
        this.drag = null; this.press = null;
      }
    }
    this.handOk();
    this.hov = this.drag ? this.hitAt(mx, my, this.drag.s) : !mouse.down && mouse.has && !mouse.idle ? this.hitAt(mx, my) : null;
    // тащишь к краю ленты и держишь у стрелки — лента листается
    if (this.drag && this.hov && this.hov.k === 'arrow') { if ((this.ribT += dt) > .5) { this.ribT = 0; this.ribScroll(this.hov.d); } } else this.ribT = 0;
  },
  /** клик без перетаскивания @param {any} h @param {number} x @param {number} y */
  tap(h, x, y) {
    if (h.k === 'card' && h.bi >= 0) this.bondUp(h.s, h.bi, x, y);
    else if (h.k === 'card') this.take1(h.s, h.i); // клик по карточке — вещество в руке (урок 269; прежде ложилось на стол)
    else if (h.k === 'bat' && h.bi >= 0) this.benchUp(h.b, h.bi, x, y);
    else if (h.k === 'bat') this.store(h.b, x, y); // клик по атому на столе — весь его кусок на ленту, в свою стопку (урок 265)
    else if (h.k === 'arrow') this.ribScroll(h.d);
    else if (h.k === 'cloud') this.mine(h.o, x, y);
    else if (h.k === 'cat') { this.catOpen = !this.catOpen; Sfx.play('pop'); }
    else if (h.k === 'bar') this.barTip = { b: h.b, t: G.T };
    else if (h.k === 'go') this.next();
  },
  // ---------- рука (автор 06.12, урок 269): клик по карточке ленты — вещество в руке; клик рукой ставит одну штуку ----------
  /** взять стопку s в руку, атом i — им цепляется @param {number} s @param {number} i */
  take1(s, i) {
    const S = this.slots[s]; if (!S) return;
    this.hand = { s, i: tbFree(S.p, i) > 0 ? i : Math.max(0, S.p.el.findIndex((_, k) => tbFree(S.p, k) > 0)), k: S.p.k }; this.st.held++; Sfx.play('grab');
  },
  /** стопка в руке кончилась или на её месте другое — рука пуста */
  handOk() { const H = this.hand; if (H && (!this.slots[H.s] || /** @type {any} */ (this.slots[H.s]).p.k !== H.k)) this.hand = null; },
  /** рука как перетаскиваемое с ленты: для подсказки-исхода и рисования @returns {{ s: number, i: number, p: TbPiece, o: null, hand: true } | null} */
  handD() { this.handOk(); const H = this.hand; return H ? { s: H.s, i: H.i, p: /** @type {any} */ (this.slots[H.s]).p, o: null, hand: true } : null; },
  /** клик с веществом в руке: одна штука из стопки — на стол, на атом куска, в облако, на карточку; та же карточка или пустое место
   * ленты — рука пуста; кнопки, стрелки, каталог — как без руки @param {any} h @param {number} x @param {number} y */
  handTap(h, x, y) {
    const R = /** @type {{ s: number, i: number }} */ (this.hand);
    if (h.k === 'card' && h.s === R.s) { this.hand = null; Sfx.play('pop'); return; }
    if (h.k === 'card') this.join(R.s, R.i, h.s, h.i, x, y);
    else if (h.k === 'bat') this.joinIn(R.s, R.i, h.b, h.i, x, y);
    else if (h.k === 'bench') this.place(R.s, x, y, this.benchFr(x, y));
    else if (h.k === 'void' || h.k === 'cloud') this.toCloud(R.s, x, y);
    else if (h.k === 'table' || h.k === 'slot') { this.hand = null; Sfx.play('pop'); return; }
    else { if (h.k === 'go') this.hand = null; this.tap(h, x, y); return; }
    this.handOk();
  },
  /** отпустил перетаскиваемое @param {number} x @param {number} y */
  dropAt(x, y) {
    const D = this.drag, h = this.hitAt(x, y, D.s);
    if (D.o) { // со стола
      const b = this.bench.indexOf(D.o); if (b < 0) return;
      if (h.k === 'bat' && h.b === b) this.ring(b, D.i, h.i, x, y);
      else if (h.k === 'bat') this.joinBench(b, D.i, h.b, h.i, x, y);
      else if (h.k === 'bench') { const [fx, fy] = this.benchFr(x, y); D.o.x = fx; D.o.y = fy; } // переложить на столе
      else if (h.k === 'card' || h.k === 'table' || h.k === 'slot' || h.k === 'arrow') this.store(b, x, y);
      else if (h.k === 'void' || h.k === 'cloud') this.benchOut(b, x, y);
      return;
    }
    if (!this.slots[D.s]) return;
    if (h.k === 'card') this.join(D.s, D.i, h.s, h.i, x, y);
    else if (h.k === 'bat') this.joinIn(D.s, D.i, h.b, h.i, x, y);
    else if (h.k === 'bench') this.place(D.s, x, y, this.benchFr(x, y));
    else if (h.k === 'void' || h.k === 'cloud') this.toCloud(D.s, x, y);
  },
  canDrop() { return !!this.drag || !!this.hand; }, // в руке — на сенсоре кнопка ✕ (урок 269)
  // правая кнопка (X, ✕ на сенсоре): тащишь — отмена; в руке — рука пуста, остаток на ленте, связь не рвётся; над связью — разорвать
  drop() {
    if (this.drag) { this.drag = null; this.press = null; return true; }
    if (this.hand) { this.hand = null; Sfx.play('pop'); return true; }
    const h = this.hitAt(mouse.x, mouse.y);
    if (h.k === 'card' && h.bi >= 0) { this.cut(h.s, h.bi, mouse.x, mouse.y); return true; }
    if (h.k === 'bat' && h.bi >= 0) { this.benchCut(h.b, h.bi, mouse.x, mouse.y); return true; }
    return false;
  },
  /** что выйдет, если отпустить здесь: [строка, годится] или null */
  verdict() {
    const D = this.drag || this.handD(), h = this.hov; if (!D || !h) return null;
    if (!this.drag && (h.k === 'table' || h.k === 'slot' || (h.k === 'card' && h.s === D.s))) return ['убрать из руки', true]; // рука (урок 269)
    /** @param {TbPiece} B @param {number} j @returns {[string, boolean]} */
    const jv = (B, j) => { const why = this.joinNo(D.p, D.i, B, j); return why ? [why, false] : [`связь ${D.p.el[D.i]}–${B.el[j]} → ${tbFormula(tbJoin(B, j, D.p, D.i))}`, true]; };
    const out = /** @returns {[string, boolean] | null} */ () => {
      if (h.k === 'void' || h.k === 'cloud') return ['в облако', true];
      return null;
    };
    if (D.o) { // со стола
      const b = this.bench.indexOf(D.o);
      if (h.k === 'bat' && h.b === b) { if (h.i === D.i) return null; const why = this.ringNo(D.p, D.i, h.i); return why ? [why, false] : [`кольцо из ${tbDist(D.p, D.i, h.i) + 1} → ${tbFormula(this.ringed(D.p, D.i, h.i))}`, true]; }
      if (h.k === 'bat') return jv(this.bench[h.b].p, h.i);
      if (h.k === 'bench') return ['переложить', true];
      if (h.k === 'card' || h.k === 'table' || h.k === 'slot' || h.k === 'arrow') return this.fits([D.p], []) ? ['на ленту', true] : ['лента полна', false];
      return out();
    }
    if (h.k === 'card') {
      const B = /** @type {any} */ (this.slots[h.s]).p; if (h.s === D.s && /** @type {any} */ (this.slots[D.s]).n < 2) return null;
      return jv(B, h.i);
    }
    if (h.k === 'bat') return jv(this.bench[h.b].p, h.i);
    if (h.k === 'bench') return this.bench.length >= TB_BENCH ? ['стол полон: кликни готовое, оно уйдёт на ленту', false] : ['на стол', true];
    return out();
  },

  // ---------- главы: пулы целей и миски (урок 263) ----------
  // Цель — состояние мира, а не действие: путь любой. ok() — каким путём сделано ('' — ещё нет); сделанное запоминается (gl) в
  // любой главе: молния в главе 1 засчитает цель главы 2. h — один путь, строка «как» при застревании; can — путь возможен
  /** @param {number} ch @returns {{ k: string, t: string, h: string, ok: () => string, can?: () => boolean }[]} */
  goals(ch) {
    const fd = this.found, st = this.st, sp = () => this.bars.filter(B => !B.atom);
    if (ch === 1) return [
      { k: 'water', t: 'вода', h: 'у кислорода две свободные связи, поэтому ему нужны два водорода: прицепи H к O, а потом ещё один H', ok: () => fd.includes('H₂O') ? 'руками' : '' },
      { k: 'ch4', t: 'метан или аммиак', h: 'прицепи к углероду C четыре водорода, и получится метан CH₄, или прицепи к азоту N три водорода, и получится аммиак NH₃', ok: () => fd.includes('CH₄') || fd.includes('NH₃') ? 'руками' : '', can: () => !this.locked.has('C') || !this.locked.has('N') },
      { k: 'multi', t: 'кратная связь', h: 'соедини на столе O с O, потом кликни по связи между ними, и она станет двойной', ok: () => st.multi > 0 ? 'руками' : '' },
      { k: 'ring', t: 'кольцо', h: 'собери на столе цепочку хотя бы из трёх атомов так, чтобы у обоих крайних остались свободные связи. Зажми один крайний атом и отпусти его на другом', ok: () => st.ring > 0 ? 'руками' : '' },
      { k: 'three', t: 'три разных подряд', h: 'собери подряд три разные молекулы из каталога, например H₂O, потом O₂, потом H₂O₂', ok: () => new Set(this.last3).size >= 3 ? 'руками' : '' },
    ];
    return [
      { k: 'world', t: 'первое в мире', h: 'отпусти в облаке три одинаковые молекулы, и в лавке появится покупка «в мир». Купи её', ok: () => st.spread > 0 ? 'ты пустил в мир' : '' },
      { k: 'born', t: 'облако родило', h: 'купи в лавке покупку «в мир» и подожди: облако само родит такую молекулу', ok: () => st.born > 0 ? 'облако само' : '' },
      { k: 'zap', t: 'ударила молния', h: 'пусти в мир азот N₂ и метан CH₄: когда в мире есть оба, в облаке бьёт молния', ok: () => st.zap > 0 ? 'молния' : '', can: () => !this.locked.has('N') && !this.locked.has('C') },
      { k: 'grew', t: 'достроить рождённое', h: `кликни по молекуле в сиреневом кольце: её родило облако, и она прилетит на ленту. Поставь её на стол, ${isTouch() ? 'задержи палец на её связи' : 'кликни правой кнопкой по её связи'}, чтобы связь разорвалась, и прицепи к освободившемуся месту новый атом`, ok: () => st.grew > 0 ? 'руками из рождённого' : '' },
      { k: 'two', t: 'две шкалы соединений', h: 'пусти в мир ещё одну молекулу: отпусти в облаке три одинаковые и купи её в лавке', ok: () => sp().length >= 2 ? (st.spread < 2 && sp().some(B => B.by === 'zap') ? 'молния сделала за тебя' : 'ты пустил в мир') : '' },
    ];
  },
  /** миски главы «Рецепт»: часть, сколько единиц сейчас в шкалах, полна ли (шкала упала — миска опустела, урок 320; без нужного элемента — «принесёт берег» «Органики», lifeFree) */
  bowls() {
    const LR = this.lifeRaw();
    return /** @type {[string, string][]} */ ([['b', 'основания'], ['s', 'сахар'], ['p', 'фосфат'], ['w', 'вода']]).map(([k, t]) => {
      const free = this.lifeFree(k), full = free || LR[k] >= TB_RAW_PART;
      return { k, t, n: LR[k], full, free };
    });
  },
  /** чем наполнилась миска k: самая полная шкала этой части @param {string} k */
  bowlBy(k) {
    if (this.lifeFree(k)) return 'даст «Органика»';
    let B = null; for (const x of this.bars) if (this.lifeOf(x) === k && (!B || this.rawN(x) > this.rawN(B))) B = x;
    return !B ? '' : B.by === 'zap' ? 'молния сделала за тебя' : B.atom ? `${B.f} в облаке` : `${B.f} в мире`;
  },
  // сделанная цель запоминается; цель своей главы — вспышка «✓ цель · путь» (путь руками не называется: в главе «Руки» он один)
  latch() {
    for (const ch of [1, 2]) for (const g of this.goals(ch)) {
      if (this.gl[g.k]) continue;
      const w = g.ok(); if (!w) continue;
      this.gl[g.k] = w; if (ch === this.chap && this.doneAt === null) this.cheer(g.t, w === 'руками' ? '' : w);
    }
    // миски — живой счёт (урок 320): наполнилась — похвала, опустела — один раз сказать почему. Глава «Рецепт» закрыта, как только
    // полны TB_BOWL_N разом, и обратно не открывается
    const bw = this.bowls(), on = this.chap === 3 && this.doneAt === null;
    for (const x of bw) {
      const was = !!this.st.life[x.k], now = x.full && !x.free; if (was === now) continue;
      this.st.life[x.k] = now; if (!on) continue;
      if (now) this.cheer(`${x.t}: миска полна`, this.bowlBy(x.k));
      else tipMsg('tb:bowl', 'Шкала упала, и миска снова неполная. Отпусти в облаке ещё три такие молекулы и купи их в лавке, тогда шкала опять станет полной');
    }
    if (this.chap >= 3 && bw.filter(x => x.full).length >= TB_BOWL_N) this.st.bowls = true;
  },
  /** @param {string} t @param {string} w */
  cheer(t, w) { Talk.say({ k: 'flash', t: `✓ ${t}${w ? ' · ' + w : ''}`, c: [140, 235, 170], d: FLASH_T, s: 0 }); Sfx.play('pop'); },
  /** глава ch закрыта @param {number} ch */
  chDone(ch) { const s = this.steps0().find(x => x.ch === ch); return !!s && s.d; },
  // глава — первого несделанного шага (вызов n + .5 — свой шаг); всё сделано — последняя
  chapOf() { const cur = this.steps0().find(s => !s.d); return cur && cur.ch || TB_CHN; },
  /** глава-вызов (n + .5): перед ней свободная игра и экран «Вызов» (core.js Exam) @param {number} ch */
  examCh(ch) { return !!TB_CH[ch] && !!TB_CH[ch].exam; },
  // глава приходит по сделанному шагу: похвала, мир живёт BEAT_T с (перед вызовом — EX_FREE с свободной игры), потом лента-пауза
  tickChapter() {
    if (this.doneAt !== null || this.advanced || this.exRun || this.banner < .5) return;
    const ch = this.chapOf(), n0 = Math.floor(this.chap), was = this.chap && Math.floor(ch) > n0 ? `Глава ${n0} «${TB_CH[n0].n}»` : '';
    if (ch > this.chap) chapPraise(this, ch, was);
    if (!Beat.held('chap', ch > this.chap && !this.drag, this.chap === 0 ? 0 : Exam.wait(this, ch))) return;
    this.chap = ch; Known.add('chap:tb' + ch); G.taught.push(learntK('chap:tb' + ch));
    const C = TB_CH[ch], n = Math.floor(ch);
    chapCine(n, TB_CHN, C.exam ? ` · ${TB_CH[n].n}` : '', C, C.exam ?? null, was);
  },
  // ---------- вызовы: обязательные, общим потоком core.js Exam (урок 271; прежде — по кнопке, урок 263) ----------
  // вызов сейчас: его лента показана, его шаг текущий; иначе 0
  exNow() {
    const C = TB_CH[this.chap]; if (!C || !C.k || this.exRes[C.k] !== undefined || this.doneAt !== null) return 0;
    const cur = this.steps0().find(s => !s.d); return cur && cur.ch === this.chap ? this.chap : 0;
  },
  /** шкалы, которые ест кислород: соединения с углеродом, кроме CO₂ */
  oxBars() { return this.bars.filter(B => !B.atom && B.f !== 'CO₂' && B.p.el.includes('C')); },
  /** «Кислород»: сколько процентов углерода осталось (урок 270). Шкала в счёте — без пола: B.v минус срезанное полом oxL, до нуля.
   * База — углерод в начале; новое за вызов (купленная шкала, рост от молнии, рождённое) входит и в счёт, и в базу поровну:
   * выше 100 % не поднимет, прежний урон не сотрёт, только разбавит */
  oxPct() {
    let s = 0;
    for (const B of this.oxBars()) {
      const v0 = this.oxV.get(B);
      if (v0 == null) this.oxC0 += B.v; else if (B.v > v0) this.oxC0 += B.v - v0;
      this.oxV.set(B, B.v); s += Math.max(0, B.v - (B.oxL || 0));
    }
    return clamp(Math.round(100 * s / Math.max(.01, this.oxC0)), 0, 100);
  },
  /** глицин в идущем «Венце» (руками или из облака): счёт — секунды @param {number} x @param {number} y */
  gotGly(x, y) {
    const R = this.exRun; if (!R || R.k !== 'crown' || R.m) return;
    R.m = 1; R.s = Math.max(1, Math.ceil(R.t)); this.float(x, y - 14, `глицин за ${R.s} с`, GOLD, 18);
  },
  /** @param {number} dt */
  tickExam(dt) {
    const R0 = this.exRun, ch = R0 ? R0.ch : this.exNow(), C = TB_CH[ch];
    Exam.tick(this, dt, ch, C && C.k ? this.exSpec(C.k) : null);
    if (R0 && !this.exRun) this.exDone(R0);
  },
  /** вызов кончился: «Кислород» уводит O₂ из мира; без очка — свой экран (не «пройден»), рекорда нет, уровень идёт дальше (урок 271) @param {ExamRun} R */
  exDone(R) {
    if (R.k === 'ox') {
      const O2 = this.barF('O₂'); // своей шкалы O₂ вне вызова нет (урок 264): уходит вся, с рождённым ею
      if (O2) { this.bars.splice(this.bars.indexOf(O2), 1); for (const o of this.cloud) if (o.sp === O2.id) o.dead = true; }
      msg('O₂ ушёл из мира: его связали железо и камни', 5);
      const f = this.exShow; this.exShow = null; this.oxV = new Map();
      if (R.s > 0 && f) f(); // 0 % — без рекорда (урок 270), дальше — следующая глава (урок 271)
      else Cine.show(`<div class="exam exd"><div class="exk">Весь углерод сгорел</div><div class="cn">Кислород</div><div class="cp">${symHtml('Кислород сжёг весь углерод: шкалы молекул с углеродом упали до нуля.')}</div></div>`, EXD_T, 0, true);
    }
    if (R.k === 'crown' || R.k === 'shop') { // без очка — «Время вышло», рекорда нет, повтора нет: уровень идёт дальше (уроки 267, 271)
      const f = this.exShow; this.exShow = null;
      if (R.s > 0 && f) f();
      else Cine.show(`<div class="exam exd"><div class="exk">Время вышло</div><div class="cn">${R.k === 'shop' ? 'Мастерская' : 'Венец'}</div><div class="cp">${R.k === 'shop' ? `За ${TB_EX_T} секунд на столе не появилось ни одной молекулы из каталога.` : `За ${TB_CROWN_T} секунд глицин так и не появился.`}</div></div>`, 6, 0, true);
    }
  },
  // что считается в вызове, остальное (отсчёт, плашка, рекорд, итог) у core.js Exam
  /** @param {string} k @returns {ExamSpec} */
  exSpec(k) {
    // T: null — кончается по часам и при 0 % (урок 270: счёт без пола, 0 % — «Весь углерод сгорел», рекорда нет)
    if (k === 'ox') return { k, n: 'Кислород', lb: 'm.ox', T: null, hold: true, left: R => Math.max(0, TB_OX_T - R.t), over: R => R.t >= TB_OX_T,
      start: R => { if (!this.barF('O₂')) this.bars.push(this.mkBar(tbComp('O₂'), TB_CT, 1, TB_POOL)); // правило «кислород сжигает органику» — на экране вызова (урок 264)
        if (!this.oxBars().length) { this.bars.push(this.mkBar(tbComp('CH₄'), TB_CT, 1, TB_POOL)); msg('Из недр пришёл метан, и теперь кислороду есть что сжигать', 4); } // вызов обязателен (урок 271): без углерода он был бы пуст
        this.oxC0 = 0; this.oxV = new Map(); for (const B of this.bars) B.oxL = 0; R.s = this.oxPct(); },
      tick: (_dt, R) => { R.s = this.oxPct(); },
      hud: R => [`углерод ${R.s} %`, `O₂ забрал ${R.n}`], pay: R => Math.round(R.s / 5), sum: (R, pay) => `углерода осталось ${R.s} %: +${pay} ✦` };
    if (k === 'crown') return { k, n: 'Венец', lb: 'm.crown', T: null, low: true, hold: true, left: R => Math.max(0, TB_CROWN_T - R.t),
      over: R => R.m > 0 || R.t >= TB_CROWN_T, hud: R => [R.m ? 'глицин!' : 'глицин: руками или из облака'],
      pay: R => R.m ? Math.max(5, Math.round((TB_CROWN_T - R.t) / 3)) : 0, sum: (R, pay) => `глицин за ${R.s} с: +${pay} ✦` };
    return { k: 'shop', n: 'Мастерская', lb: 'm.shop', T: null, hold: true, left: R => Math.max(0, TB_EX_T - R.t), over: R => R.t >= TB_EX_T, start: () => { this.exMade.clear(); this.catOpen = false; },
      hud: R => [`разных ${R.n}`, `счёт ${R.s}`], pay: R => R.s, sum: (R, pay) => `разных молекул ${R.n}: счёт ${R.s}, +${pay} ✦` };
  },
  // вызов впереди, а его экран ещё не показан: шаг «Задание выполнено» (core.js Exam.free, урок 228)
  steps() { return Exam.free(this, this.steps0()); },
  /** несобранное из каталога, без непринесённого: сначала простое */
  catLeft() { return COMP.filter(x => !this.found.includes(x.f) && !this.lockedIn(x)).sort((a, b) => Object.values(a.c).reduce((s, v) => s + v, 0) - Object.values(b.c).reduce((s, v) => s + v, 0)); },
  // карточка: по шагу на главу; «Руки» и «Мир» — пул из пяти целей чипами, «Рецепт» — четыре миски
  steps0() {
    /** @type {Step[]} */ const L = [1, 2].map(ch => {
      const gs = this.goals(ch), n = gs.filter(g => this.gl[g.k]).length, nx = gs.find(g => !this.gl[g.k] && (!g.can || g.can()));
      return { k: 'tb.pool' + ch, t: `Любые ${TB_POOL_N} цели из ${gs.length}`, h: nx ? nx.h : undefined, items: gs.map(g => /** @type {[string, boolean]} */ ([g.t, !!this.gl[g.k]])),
        p: [Math.min(n, TB_POOL_N), TB_POOL_N], s: `глава «${TB_CH[ch].n}»`, d: n >= TB_POOL_N, ch };
    });
    const X = this.exRes, ex = (/** @type {number} */ ch, /** @type {string} */ t, /** @type {string} */ h, /** @type {string} */ s) => /** @type {Step} */ ({ k: 'tb.ex' + ch, t, h, s, d: X[/** @type {string} */ (TB_CH[ch].k)] !== undefined || (ch === 2.5 && this.locked.has('C')), ch, wait: true }); // без принесённого C «Кислороду» жечь нечего — шага нет
    L.splice(1, 0, ex(1.5, `Мастерская: разные молекулы за ${TB_EX_T} с`, 'собирай на столе разные молекулы из каталога: каждая новая приносит очко за каждый атом в ней, кроме водорода, но не меньше одного, а повтор очков не даёт', `«Мастерская»: счёт ${X.shop ?? 0}`));
    L.push(ex(2.5, `Кислород: сбереги углерод ${TB_OX_T} с`, 'кликай по O₂ в облаке, чтобы забрать его и замедлить горение, и пускай в мир новые молекулы с углеродом', `«Кислород»: углерода ${X.ox ?? 0} %`));
    const bw = this.bowls(), full = this.st.bowls ? TB_BOWL_N : bw.filter(x => x.full).length, nx = bw.find(x => !x.full);
    const how = /** @type {Record<string, string>} */ ({ b: 'собери HCN, отпусти три таких в облаке и купи в лавке «HCN в мир»: шкала HCN наполнит миску оснований', s: 'собери H₂CO, отпусти три таких в облаке и купи в лавке «H₂CO в мир»: шкала H₂CO наполнит миску сахара', p: 'собери HPO₃: прицепи к фосфору P два O двойными связями и группу ·OH. Отпусти три таких в облаке и купи «HPO₃ в мир»: шкала HPO₃ наполнит миску фосфата', w: 'отпусти в облаке три молекулы воды H₂O и купи в лавке «H₂O в мир»: шкала воды наполнит её миску' });
    L.push({ k: 'tb.bowls', t: `Миски жизни: любые ${TB_BOWL_N} из 4`, h: nx ? how[nx.k] : undefined,
      items: bw.map(x => /** @type {[string, boolean]} */ ([x.free ? `${x.t}: даст «Органика»` : x.full ? x.t : `${x.t} ${Math.min(x.n, TB_RAW_PART)}/${TB_RAW_PART}`, x.full])),
      p: [Math.min(full, TB_BOWL_N), TB_BOWL_N], s: 'глава «Рецепт»', d: full >= TB_BOWL_N, ch: 3 });
    L.push(ex(3.5, `Венец: глицин за ${TB_CROWN_T} с`, 'собери глицин на столе из одного N, двух C, двух O и пяти H или забери готовый глицин, если его родило облако', X.crown ? `«Венец»: глицин за ${X.crown} с` : '«Венец»'));
    if (this.exRun) for (const x of L) if (!x.d) x.wait = true; // идёт вызов: шаг главы стоит не от застревания — без лестницы «как», её счёт пойдёт заново после
    return L;
  },
  // испытания ★ — потолок глав: все пять целей, шесть шкал, кольцо из шести C, все четыре миски, шестнадцать открытий
  starPool() {
    return [
      { t: 'глицин из атома твоей звезды', ok: () => this.st.crownStar > 0, can: () => this.starN > 0 },
      { t: 'все пять целей главы «Руки»', ok: () => this.goals(1).every(g => !!this.gl[g.k]) },
      { t: `шкал соединений сразу: ${TB_STAR_SP}`, ok: () => this.bars.filter(B => !B.atom).length >= TB_STAR_SP },
      { t: 'все четыре миски жизни', ok: () => this.bowls().every(x => x.full) },
      { t: 'шестнадцать открытий', ok: () => this.found.length >= 16 },
      { t: 'кольцо из шести C', ok: () => this.found.includes('C₆H₆') || this.found.includes('C₆H₁₂'), can: () => !this.locked.has('C') },
    ];
  },
  /** в куске есть два тяжёлых атома с точками не по соседству — можно замкнуть кольцо @param {TbPiece} p */
  canRing(p) {
    const hv = p.el.map((e, i) => e !== 'H' && tbFree(p, i) > 0 ? i : -1).filter(i => i >= 0);
    return hv.some((i, k) => hv.slice(k + 1).some(j => tbDist(p, i, j) + 1 >= Math.max(TB_RING, 3)));
  },
  // новое понятие — стоп-кадр (раз за игру); цель на столе — точка экрана в мир @param {any} o @param {string} t @param {string} sub
  spot(o, t, sub) { Spot.show(o, t, sub, Math.max(o.R || 0, 6) * 1.2); },
  spotOk() { return !this.drag && !this.advanced && !this.exRun; }, // идёт вызов на время — понятия ждут его конца (урок 267)
  teach(dt) {
    if (this.chap < 1 || this.banner < 1 || this.exRun) return; // идёт вызов на время — новое понятие подождёт его конца (урок 263)
    const g = this.geo(), [bx, by, bw, bh] = g.bench, hs = this.slots.findIndex(s => s && s.p.el.length === 1 && s.p.el[0] === 'H'), c = this.cardAt(hs);
    // экспериментальный стол — первым (урок 255): где собирают; потом свободная связь на карточке ленты
    this.spot(this.wo(bx + bw / 2, by + bh / 2, Math.min(bw, bh, 180) / 2), 'Экспериментальный стол', 'На этом столе из атомов собирают молекулы. Кликни атом на ленте, чтобы взять его в руку, а потом кликни по столу, чтобы поставить его.');
    if (c && Spot.had('Экспериментальный стол')) this.spot(this.wo(c[0] + g.cw / 2, c[1] + g.ch / 2 - 6, g.cw / 2), 'Свободная связь', 'Точки вокруг атома показывают его свободные связи: у H одна, у O две, у N три, у C четыре. Два атома можно соединить, только если у каждого из них есть свободная точка.');
    // «Рука» (урок 269): впервые взял вещество в руку — что она делает и как её опустеть; одно понятие, на карточке
    const hc = this.hand ? this.cardAt(this.hand.s) : null;
    if (hc) this.spot(this.wo(hc[0] + g.cw / 2, hc[1] + g.ch / 2 - 6, g.cw / 2), 'Рука', `Теперь это вещество у тебя в руке. Кликни по пустому месту стола, чтобы поставить его, или по атому на столе, чтобы прицепить к нему связью. ${isTouch() ? 'Чтобы освободить руку, нажми ✕ или тапни по карточке ещё раз' : 'Чтобы освободить руку, нажми правую кнопку'}.`);
    if (this.locked.size && Spot.had('Свободная связь')) this.spot(this.wo(bx + bw / 2, by - 12, 60), 'Не принёс', `Элементы ${[...this.locked].join(', ')} ты не принёс из «Атомов». Поэтому в облаке они появляются редко, а молекулы с ними нельзя пустить в мир.`);
    // облако, шкалы, распространение — каждый стоп-кадр в свой момент, не стеной в начале главы 2 (урок 260)
    if (Spot.had('Свободная связь')) {
      // «Облако»: впервые навёл на кусок облака, отпустил в него своё или второй раз забрал из него (на сенсоре наведения нет)
      const hv = this.hov && this.hov.k === 'cloud' && !mouse.down && !this.hov.o.dead ? this.hov.o : null;
      if (hv || this.st.thrown > 0 || this.st.mined >= 2) {
        const vis = (/** @type {any} */ q) => !q.dead && onScreen(...W2S(q.x, q.y), -30);
        const o = hv || this.cloud.find(q => vis(q) && q.own) || this.cloud.find(q => vis(q) && q.p.el.length === 1 && q.p.el[0] !== 'H') || this.cloud.find(vis);
        if (o) this.spot(o, 'Облако', 'В облаке вокруг стола плавают атомы. Кликни по атому, и он прилетит на ленту, или зажми его и перетащи прямо на стол.');
      }
      // «Интенсивность»: впервые забрал атом из облака — его шкала дрогнула; пятно на ней
      if (this.st.mined > 0 && this.bars.length) {
        let bi = 0; this.bars.forEach((B, i) => { if (B.hit > this.bars[bi].hit) bi = i; });
        const BG = this.barGeo(), r = this.barAt(bi), at = r ? this.wo(r[0] + r[2] / 2, r[1] + 12, Math.max(r[2] / 2, 30)) : this.wo(BG.x + BG.w / 2, BG.y + BG.h / 2, Math.min(BG.w / 2, 90));
        this.spot(at, 'Интенсивность', 'Эта шкала показывает, как часто облако рождает такой атом. Каждый раз, когда ты забираешь атом из облака, шкала падает и обратно не растёт, поэтому атомы в мире постепенно кончаются.');
      }
      // «Распространение»: три одинаковых впервые в облаке — в лавке зажглась покупка; пятно на ней
      // слой 2 «Мир реагирует» (урок 261): правило — стоп-кадром в миг, когда оно впервые сработало, на том, что вышло
      const see = (/** @type {any} */ q) => !q.dead && onScreen(...W2S(q.x, q.y), -30), gk = ['CO₂', 'CH₄'].map(f => this.barF(f)).filter(B => !!B).map(B => /** @type {TbBar} */ (B).id);
      if (this.zapAt) this.spot(this.zapAt, 'Молния', 'Когда в мире есть азот N₂ и метан CH₄, в облаке бьёт молния. Она разбивает молекулы азота, и из N₂ и метана получается циановодород HCN. Такие грозы бушевали на ранней Земле.');
      const gh = this.cloud.find(q => see(q) && q.sp && gk.includes(q.sp));
      if (gh) this.spot(gh, 'Парник', 'CO₂ и метан удерживают тепло. Молодое Солнце светит тускло, и без этих газов было бы холодно. Чем выше их шкалы, тем дольше на следующем уровне, в «Органике», проживёт бульон из молекул.');
      const gl = this.cloud.find(q => see(q) && q.sp === 'gly');
      if (gl) this.spot(gl, 'Глицин из облака', 'Когда в мире есть аммиак NH₃, формальдегид H₂CO и циановодород HCN, облако изредка рождает из них глицин. Химики называют такую реакцию синтезом Штреккера. Кликни по глицину, чтобы забрать его.');
      if (this.offers().length) Spot.show({ x: 0, y: 0, sel: '#shop button[data-k^="sp:"]' }, 'Распространение', 'Ты отпустил в облаке три одинаковых куска, и в лавке появилась покупка «в мир». Купи её, и облако начнёт рождать такие куски само.', 0, () => this.offers().length > 0);
    }
    // понятия — событием, в любой главе (урок 263): рождённое — когда облако впервые родило твоё
    const w = this.cloud.find((/** @type {any} */ q) => !q.dead && q.sp && onScreen(...W2S(q.x, q.y), -30));
    if (w && Spot.had('Свободная связь')) this.spot(w, 'Рождено', 'Этот кусок облако родило само. Кликни по нему, и он прилетит на ленту, а ты получишь ✦.');
    if (this.chap >= 2 && this.st.broke === 0 && this.clock > 150) tipMsg('tb:cut', isTouch() ? 'Связь можно разорвать: задержи на ней палец' : 'Связь можно разорвать: кликни правой кнопкой по связи');
    if (this.chap >= 3 && this.barsOn()) { // глава «Рецепт» (уроки 258, 263): миски — что из шкал чем станет
      const c = this.steps().find(s => !s.d);
      if (c && c.k === 'tb.bowls') { const BG = this.barGeo(); this.spot(this.wo(BG.x + BG.w / 2, BG.y + BG.h / 2, Math.min(BG.w / 2, 90)), 'Части жизни', 'Из этих молекул сложится будущая жизнь: HCN даёт основания, H₂CO сахар, HPO₃ фосфат, а вода H₂O наполняет лужу, где они встретятся. Чем выше шкала такой молекулы, тем полнее её миска в карточке.'); }
    }
    const GR = this.goRect(); // кнопка «Дальше» появилась (урок 259) — один раз за игру
    if (GR) this.spot(this.wo(GR[0] + GR[2] / 2, GR[1] + GR[3] / 2, GR[2] / 2), 'Дальше', 'Сырья в шкалах уже хватает, чтобы в мире появилась жизнь. Нажми эту кнопку, когда захочешь перейти в «Органику». Спешить не обязательно: чем выше шкалы к этому моменту, тем больше сырья ты унесёшь с собой.');
    // кратная связь — событием (урок 263): впервые есть что сделать кратнее, на столе; иначе на карточке ленты
    if (Spot.had('Свободная связь') && this.st.bonds > 0) {
      /** @param {TbPiece} p */ const upB = p => p.b.findIndex(([i, j, k]) => k < 3 && tbFree(p, i) > 0 && tbFree(p, j) > 0);
      const ob = this.bench.findIndex(o => upB(o.p) >= 0), C = ob >= 0 ? this.benchPts(ob) : null;
      if (C) { const [i, j] = this.bench[ob].p.b[upB(this.bench[ob].p)]; this.spot(this.wo((C.pts[i][0] + C.pts[j][0]) / 2, (C.pts[i][1] + C.pts[j][1]) / 2, C.F.s * .7), 'Кратная связь', 'Связь между атомами можно сделать кратной, если у обоих атомов остались свободные точки. Кликни по связи, и она станет двойной, а если кликнуть ещё раз, станет тройной.'); }
      else {
        const up = this.slots.findIndex(s => !!s && upB(s.p) >= 0), uc = this.cardAt(up);
        if (uc) this.spot(this.wo(uc[0] + g.cw / 2, uc[1] + g.ch / 2 - 6, g.cw / 2), 'Кратная связь', 'Связь между атомами можно сделать кратной, если у обоих атомов остались свободные точки. Кликни по связи, и она станет двойной, а если кликнуть ещё раз, станет тройной.');
      }
    }
    if (this.found.length >= TB_CAT_AT) { // каталог — с третьего открытия (урок 263; прежде с главы 4)
      const tt = this.catTight(), ca = tt ? this.wo(g.x + g.w - 59, g.y - 11, 50) : this.wo(G.W - 131, 64 + 60, 90);
      const n = COMP.length, mw = n % 10 === 1 && n % 100 !== 11 ? 'молекула' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'молекулы' : 'молекул'; // 25 молекул
      this.spot(ca, 'Каталог', tt ? `В каталоге все ${n} ${mw}, которые можно собрать в облаке. Кликни по значку, чтобы открыть список. Серые молекулы ты ещё не собирал.` : `В каталоге все ${n} ${mw}, которые можно собрать в облаке. Серые ты ещё не собирал, но их состав уже виден. Наведи на молекулу курсор, чтобы узнать её имя.`);
    }
    if (!Talk.blocked() && !this.drag) this.idle += dt;
  },
  // призрак жеста (урок 269): пока нет первой связи — курсор кликает водород на ленте и кликает на столе; на столе уже кусок —
  // второй атом кликом на него; вещество уже в руке — только второй клик
  ghost(al) {
    if (this.st.bonds > 0 || this.idle < 4 || this.drag || Talk.blocked()) return;
    const one = (/** @type {string} */ e) => this.slots.findIndex(s => !!s && s.p.el.length === 1 && s.p.el[0] === e), [bx, by, bw, bh] = this.geo().bench;
    const o = this.bench[0], A = this.cardPts(this.hand ? this.hand.s : one(o && !o.p.el.includes('O') ? 'O' : 'H')); if (!A) return;
    const C = o ? this.benchPts(0) : null, to = C && o ? C.pts[Math.max(0, o.p.el.findIndex((_, i) => tbFree(o.p, i) > 0))] : [bx + bw / 2, by + bh / 2];
    const k = (G.T % 2.4) / 2.4, f = this.hand ? 1 : smooth(.25, .6, k), x = lerp(A.pts[0][0], to[0], f), y = lerp(A.pts[0][1], to[1], f);
    const press = (k > .1 && k < .18 && !this.hand) || (k > .68 && k < .76); // клик по карточке, клик на столе
    ghostCursor(x, y, press, al * .85 * smooth(0, .1, k) * (1 - smooth(.88, 1, k)));
  },

  update(dt, act) {
    const live = act && G.started, run = live && !G.prev;
    this.t += dt;
    if (live) { this.banner += dt; if (this.doneAt === null && run) this.clock += dt; }
    for (const f of this.floats) f.t += dt; this.floats = this.floats.filter((/** @type {any} */ f) => f.t < 1.8);
    for (const zp of this.zaps) zp.t += dt; this.zaps = this.zaps.filter((/** @type {any} */ zp) => zp.t < .8);
    for (const f of this.flyers) f.t += dt; this.flyers = this.flyers.filter((/** @type {any} */ f) => f.t < .6);
    P.vx = P.vy = 0;
    this.tickCloud(dt);
    this.ribOff = clamp(this.ribOff, 0, Math.max(0, this.ribList().length - this.geo().cols)); // стопки ушли — лента не висит пустой
    if (!run) { if (act) mouse.clicked = false; return; }
    if (this.land.length && this.banner > 0) { // сцена входа: твои атомы летят в свои стопки
      for (const o of this.land) { const s = this.slots.findIndex(q => q && q.p.el.length === 1 && q.p.el[0] === o.el), c = this.cardAt(s), g = this.geo(), [sx, sy] = W2S(o.x, o.y); if (c) this.flyers.push({ p: tbMk([o.el], []), x0: sx, y0: sy, x1: c[0] + g.cw / 2, y1: c[1] + g.ch / 2, t: -Math.random() * .5 }); }
      this.land = [];
    }
    if (!this.said && this.banner > 1) { // что принёс — строкой над столом (с титула — стартовый набор)
      this.said = true; const B = this.brought;
      const got = B ? TB_HEAVY.map(([e]) => e).filter(e => B[e] > 0).map(e => `${e} ×${B[e]}`).join(' · ') : '';
      msg(B ? !this.kit ? `Из «Атомов»: ${got}` : 'Из «Атомов» ты не принёс ни C, ни N, ни O, поэтому на ленте лежит стартовый набор атомов' : 'Ты начал прямо с этого уровня, поэтому на ленте лежит стартовый набор атомов', 4);
    }
    this.tickChapter(); this.tickExam(dt); this.input(dt); this.react(dt); this.teach(dt);
    this.latch(); // цели засчитаны, если сделаны хоть раз, в любой главе (уроки 261, 263); миски — живой счёт (урок 320)
    const LR = this.lifeRaw();
    // кнопка «Дальше» (урок 259): в шкалах сырьё на все части нуклеотида (без непринесённого — на те, что можно, lifeNeed) или всё сделано; раз появилась — остаётся
    if (!this.goOn && (this.doneAt !== null || this.lifeNeed().every(k => LR[k] >= TB_RAW_PART))) this.goOn = true;
    // ★ живут до выхода (урок 267): доиграл четвёртую миску после конца глав — засчитана; провал ★ и очки сырья — в next()
    tickStars(this.stars, false, () => { this.kn += 10; this.float(P.x, P.y - 10, '★ +10 ✦', GOLD, 17); });
    if (this.doneAt === null && this.steps().every(s => s.d)) this.finish();
  },
  // главы пройдены: похвала; играть можно дальше, кнопка «Дальше» над столом. ★ и очки сырья — при выходе (next, урок 267)
  finish() {
    this.doneAt = this.clock; Sfx.play('goal');
    const g = this.geo(), o = this.wo(G.W / 2, g.y - 10); this.float(o.x, o.y, 'Мир готов. Играй, сколько хочешь', [140, 235, 170], 18);
    msg('Мир готов. Играй, сколько хочешь, а когда захочешь дальше, нажми кнопку «Дальше»: шкалы уйдут с тобой в «Органику» как сырьё', 5);
  },
  // кнопка «Дальше» (урок 259): уйти можно и раньше, чем сделаны все шаги. Испытания ★ и сырьё в очки — на этот миг (урок 267)
  next() {
    if (this.advanced || (!this.goOn && this.doneAt === null)) return;
    if (this.doneAt === null) this.doneAt = this.clock;
    tickStars(this.stars, true, () => { this.kn += 10; }); this.ptsN = this.rawPtsN(); addScore(this.ptsN * TB_RAW_PTS); Sfx.play('goal');
    this.soupList = this.rawList(); // сырьё «Органики» — шкалы на этот миг (урок 254)
    if (G.stageI < STAGES.length - 1) { this.art = this.endArt(); this.advanced = true; advance(); return; }
    this.advanced = true; Tally.show(this); endGame(this.endText());
  },
  /** @param {boolean} [short] */
  endText(short) {
    const L = this.soupList.length ? this.soupList : this.rawList(), n = (/** @type {string} */ k) => L.filter((/** @type {any} */ x) => O_LIFE[x.f] === k).length;
    const sp = this.bars.filter(B => !B.atom).map(B => B.f);
    return `Сырьё для «Органики»: ${L.length}. Основания ${n('b')} · сахар ${n('s')} · фосфат ${n('p')} · вода ${n('w')}.` + (sp.length ? ` В мире: ${sp.join(', ')}.` : '') + (!short && this.found.length ? ` Открыто: ${this.found.join(', ')}.` : '') +
      (this.st.crownStar ? ' Глицин из вещества твоих звёзд.' : '') + (this.found.includes(CROWN) ? ' Венец: глицин.' : '');
  },
  endArt() {
    // рекорд — в прежней таблице soup.molecules: очки сырья (единицы в очки × TB_RAW_PTS, урок 267)
    const best = LB.best('soup.molecules'), prev = best ? best.s : null, v = (this.ptsN ?? this.rawPtsN()) * TB_RAW_PTS;
    if (!this.cheated && v > 0) LB.add('soup.molecules', { n: LB.name(), s: v, t: Math.floor(this.doneAt ?? this.clock), d: Date.now() });
    const rec = this.cheated || !v ? '' : prev == null ? 'первое сырьё в этом браузере' : v > prev ? `🏆 рекорд сырья: было ${prev}` : `лучшее сырьё: ${prev}`;
    return { title: 'Сырьё для «Органики»', svg: soupSvg(this.soupList), rec };
  },

  // ---------- лавка ----------
  bal() { return Math.floor(this.kn - this.spent); },
  // в лавке — только покупки «в мир» (три одинаковых в облаке, урок 253); «Дальше» — кнопка над столом (урок 259)
  shopItems() {
    if (G.prev || this.advanced) return [];
    return /** @type {any[]} */ (this.offers().map(p => { const f = tbFormula(p); return { k: 'sp:' + p.k, key: p.k, ic: '≋', name: `${f} в мир`, about: this.bar(p.k) ? `шкала ${f} снова станет полной` : `облако будет рождать ${f} само`, c: this.spreadCost(p) }; }));
  },
  buy(i) {
    const it = this.shopItems()[i]; if (!it || !G.started || G.paused) return;
    if (it.key) this.spread(it.key);
  },
  // кнопка «Дальше: Органика» (урок 259): правый край строки над экспериментальным столом — внутри его запретной для облака рамки
  goText() { return this.geo().narrow ? 'Дальше →' : `Дальше: Органика · сырьё ${this.rawSum()} →`; },
  /** @returns {number[] | null} */
  goRect() {
    if (!this.goOn || this.advanced || G.prev || this.exRun || !G.started) return null;
    const [bx, by, bw] = this.geo().bench; ctx.font = `800 ${TB_GO_PX}px system-ui,sans-serif`;
    const w = Math.min(bw, ctx.measureText(this.goText()).width + 26);
    return [bx + bw - w, by - 25, w, 22];
  },
  /** @param {number} a */
  drawGo(a) {
    const r = this.goRect(); if (!r) return;
    const [x, y, w, h] = r, hv = !!this.hov && this.hov.k === 'go', pu = .5 + .5 * Math.sin(G.T * 3);
    glow(x + w / 2, y + h / 2, w * .45, [140, 235, 170], (.12 + .1 * pu) * a);
    ctx.fillStyle = rgb(hv ? [50, 120, 80] : [30, 80, 55], .95 * a); ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
    ctx.strokeStyle = rgb([140, 235, 170], (.6 + .4 * pu) * a); ctx.lineWidth = hv ? 2 : 1.5; ctx.stroke();
    label(this.goText(), x + w / 2, y + h / 2 + 1, TB_GO_PX, [215, 255, 225], a, 800);
    if (hv) { const r = this.lifeRaw(); tag(`основания ${r.b} · сахар ${r.s} · фосфат ${r.p} · вода ${r.w}. Уйти можно и раньше, чем выполнены все шаги`, clamp(x + w / 2, 200, G.W - 200), y - 16, 13, [190, 245, 205], a, 700); }
  },
  renderShop(el) {
    const items = this.shopItems(); if (!G.started || G.prev || !items.length) { el.style.display = 'none'; return; }
    const html = items.map((r, k) => `<button data-i="${k}" data-k="${r.k}" class="res ${r.opt ? 'pri' : 'sec'} ${this.bal() >= r.c ? 'ok' : 'no'}" title="${(r.name + ': ' + r.about).replace(/"/g, '&quot;')}"><span class="k">${k + 1}</span><span class="ic">${r.ic}</span><b>${r.name}</b><i>${r.about}</i>${r.c ? `<em>${r.c} ✦</em>` : ''}</button>`).join('');
    if (el._h !== html) { el._h = html; el.innerHTML = html; }
    if (!el.onclick) el.onclick = e => { const bt = e.target.closest('button'); if (bt && G.stage.buy) G.stage.buy(+bt.dataset.i); };
    el.style.display = 'flex';
  },

  // ---------- итоги ----------
  tally() {
    const s = this.st;
    return { name: 'Молекулы', rows: [['⏱ уровень', fmtClock(this.doneAt ?? this.clock)], ['соединений открыто', this.found.length], ['связей рукой', s.bonds], ['из облака на ленту', s.mined], ['в мир из лавки', s.spread], ['облако родило · ты забрал', `${s.auto} · ${s.took}`], ['вызов: мастерская', this.exRes.shop ?? 'нет'], ['вызов: кислород', this.exRes.ox ? `${this.exRes.ox} %` : 'нет'], ['вызов: венец', this.exRes.crown ? `${this.exRes.crown} с` : 'нет'],
      [`сырьё для «Органики» ${this.soupList.length || this.rawSum()}`, '+' + (this.ptsN ?? this.rawPtsN()) * TB_RAW_PTS, 'tb']], auto: [s.took, Math.max(1, s.mined + s.bonds)], stars: this.stars,
      ...(this.art ? { svg: soupSvg(this.soupList, true), foot: this.endText(true), rec: this.art.rec } : {}) };
  },
  cheat() {
    this.cheated = true;
    for (const f of ['H₂O', 'CH₄', 'NH₃', 'O₂', 'N₂', 'CH₃OH', 'HCN']) if (!this.found.includes(f)) this.found.push(f);
    Object.assign(this.st, { bonds: Math.max(1, this.st.bonds), frag: 1, mined: 1, took: 1, dbl: 1, tri: 1, trio: Math.max(1, this.st.trio), multi: 1, ring: Math.max(1, this.st.ring) });
    const sp = (/** @type {string} */ f) => { if (!this.bar(tbComp(f).k)) { this.bars.push(this.mkBar(tbComp(f), TB_CT, 1, TB_POOL)); this.st.spread++; } };
    sp('H₂O');
    if (this.chap >= 2) { this.exRes.shop ??= 0; sp('CH₄'); this.st.auto = Math.max(1, this.st.auto); this.st.born = Math.max(1, this.st.born); }
    if (this.chap >= 3) { for (const f of ['CO₂', 'HCN', 'HCONH₂', CROWN, 'NH₃', 'H₂', 'H₂O₂', 'C₂H₆', 'H₂CO']) if (!this.found.includes(f)) this.found.push(f); this.exRun = null; this.exCh = 0; this.exRes.shop ??= 0; this.exRes.ox ??= 0; this.exRes.crown ??= 0; this.st.bowls = true; }
  },

  // ---------- рисование ----------
  /** кусок: связи, атомы, точки свободных связей; F — масштаб и сдвиг (экран), rot — поворот, big — крупно (стол) @param {TbPiece} p @param {{ s: number, ox: number, oy: number }} F @param {number} al @param {{ rot?: number, hi?: number, hiC?: RGB, dots?: boolean, star?: boolean, big?: boolean }} [o] */
  drawPiece(p, F, al, o = {}) {
    const r0 = o.rot || 0, cs = Math.cos(r0), sn = Math.sin(r0), at = (/** @type {number} */ i) => { const [u, v] = p.xy[i]; return [F.ox + (u * cs - v * sn) * F.s, F.oy + (u * sn + v * cs) * F.s]; };
    const pts = p.el.map((_, i) => at(i)), rr = (/** @type {string} */ e) => Math.min(o.big ? 22 : 16, F.s * (e === 'H' ? .27 : .36));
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
  draw(al) { // облако: свободные атомы, твоё выброшенное, рождённое шкалой соединения (в сиреневом кольце, ждёт тебя)
    const z = cam.z;
    for (const o of this.cloud) {
      const [sx, sy] = W2S(o.x, o.y); if (!onScreen(sx, sy, 60)) continue;
      const a = al * appear(o.age), F = { s: TB_BL * z, ox: sx, oy: sy }, [ea, eb, ec, ed] = o.p.ext; F.ox -= (ea + ec) / 2 * F.s; F.oy -= (eb + ed) / 2 * F.s;
      if (o.sp) { glow(sx, sy, this.cloudR(o) * z * 1.7, [205, 180, 255], .2 * a); ring(sx, sy, this.cloudR(o) * z + 4 + Math.sin(G.T * 3 + o.a) * 1.5, [205, 180, 255], .55 * a, 1.4); } // рождено шкалой соединения: ждёт тебя
      this.drawPiece(o.p, F, a, { rot: o.p.el.length > 1 ? o.a * .3 : 0, dots: o.p.el.length > 1 || this.chap >= 2, star: o.star });
      if (o.p.el.length > 1 && (o.own || o.sp || !tbFreeAll(o.p))) label(tbFormula(o.p), sx, sy - this.cloudR(o) * z - 9, 11, o.sp ? [215, 200, 255] : [190, 235, 210], .8 * a, 700);
      if (this.hov && this.hov.o === o && !this.drag) ring(sx, sy, this.cloudR(o) * z + 6, [255, 255, 255], .7 * al, 1.5);
    }
    for (const zp of this.zaps) { // молния (урок 261): зигзаг сверху и вспышка в месте удара
      const [sx, sy] = W2S(zp.x, zp.y), k = 1 - zp.t / .8;
      glow(sx, sy, 34, [200, 220, 255], .5 * k * al);
      for (let i = 1; i < zp.pts.length; i++) line(sx + zp.pts[i - 1][0], sy + zp.pts[i - 1][1], sx + zp.pts[i][0], sy + zp.pts[i][1], [225, 235, 255], .95 * k * al, 2.5);
    }
  },
  drawPlayer(al) {
    if (!G.started) return;
    const g = this.geo(), a = al, D = this.drag || this.handD(), ver = this.verdict(), h = this.hov, okC = /** @type {RGB} */ (ver && ver[1] ? [140, 235, 170] : [255, 130, 110]);
    ctx.globalAlpha = 1;
    // экспериментальный стол (урок 255): куски крупно; над ним — дорога к венцу и чего не принёс
    const [bx, by, bw, bh] = g.bench, bv = !!D && !!h && (h.k === 'bench' || h.k === 'bat');
    ctx.fillStyle = rgb([12, 20, 38], .8 * a); ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 14); ctx.fill();
    ctx.strokeStyle = rgb(bv ? okC : [150, 205, 255], (bv ? .75 : .3) * a); ctx.lineWidth = bv ? 2 : 1; ctx.stroke();
    labelL(`стол · ${this.bench.length} из ${TB_BENCH}`, bx + 10, by + 12, 12, [170, 190, 220], .8 * a, 700);
    if (!this.bench.length) labelIn(this.hand ? 'кликни сюда, чтобы поставить' : 'кликни атом на ленте, потом сюда', bx + bw / 2, by + bh / 2, 13, [150, 165, 190], .7 * a, 600);
    this.bench.forEach((o, b) => {
      const C = /** @type {{ F: any, pts: number[][] }} */ (this.benchPts(b)), mine = !!D && D.o === o, hb = !!h && h.k === 'bat' && h.b === b;
      const hi = mine ? D.i : hb && (h.bi < 0 || !!D) ? h.i : -1, hiC = /** @type {RGB} */ (mine ? GOLD : D ? okC : [255, 255, 255]);
      this.drawPiece(o.p, C.F, a * (mine && h && h.k === 'bench' ? .45 : 1), { hi: D || !isTouch() ? hi : -1, hiC, star: o.star, big: true });
      if (hb && h.bi >= 0 && !D) { const [u, v] = o.p.b[h.bi]; ring((C.pts[u][0] + C.pts[v][0]) / 2, (C.pts[u][1] + C.pts[v][1]) / 2, Math.max(7, C.F.s * .25), GOLD, .9 * a, 2); }
      const sat = !tbFreeAll(o.p), cp = sat ? tbIdent(o.p) : null, xs = C.pts.reduce((t, q) => t + q[0], 0) / C.pts.length, ys = Math.max(...C.pts.map(q => q[1]));
      label(cp ? `${cp.f} · ${cp.n}` : tbFormula(o.p), xs, Math.min(by + bh - 8, ys + C.F.s * .3 + 10), 12, sat ? cp ? [170, 245, 205] : [190, 200, 215] : [235, 235, 245], .9 * a, 800);
      if (hb && h.bi < 0 && !D && !isTouch()) labelIn('кликни, чтобы убрать на ленту', xs, Math.max(by + 14, Math.min(...C.pts.map(q => q[1])) - C.F.s * .3 - 12), 12, [200, 225, 255], .9 * a, 700); // урок 265
    });
    const road = ['HCN', 'HCONH₂', CROWN].map(f => (this.found.includes(f) ? '✓ ' : '') + (f === CROWN ? 'глицин' : f === 'HCONH₂' ? 'формамид' : f)).join(' → ');
    const GR = this.goRect(), rx = bx + 4; // «Дальше» — правый край строки, венец — левее
    const rw = (GR ? GR[0] - 8 : bx + bw - 4) - rx;
    if (rw > 60) labelL(fitText(`венец: ${road}`, 12, 700, rw), rx, by - 11, 12, this.found.includes(CROWN) ? GOLD : [200, 190, 150], .85 * a, 700);
    if (this.locked.size && !g.narrow) labelL(`не принёс: ${[...this.locked].join(' · ')}`, GR ? GR[0] - 10 : bx + bw - 4, by - 11, 12, [255, 175, 150], .85 * a, 700, 'right');
    // лента: стопки в один ряд; не влезли — стрелки ‹ › и сколько за краем
    const rl = this.ribList();
    ctx.fillStyle = rgb([10, 16, 30], .72 * a); ctx.beginPath(); ctx.roundRect(g.x - 10, g.y - 22, g.w + 20, g.h + 32, 14); ctx.fill();
    ctx.strokeStyle = rgb([150, 205, 255], .25 * a); ctx.lineWidth = 1; ctx.stroke();
    labelL(`лента · ${rl.length} из ${TB_SLOTS}${this.locked.size && g.narrow ? ` · не принёс: ${[...this.locked].join(' ')}` : ''}`, g.x, g.y - 11, 12, [170, 190, 220], .8 * a, 700);
    if (this.barsOn()) this.drawBars(a);
    for (const s of rl) {
      const c = this.cardAt(s), S = /** @type {{ p: TbPiece, n: number, ns: number }} */ (this.slots[s]); if (!c) continue;
      const hov = !!h && h.s === s && (h.k === 'card' || h.k === 'slot');
      ctx.fillStyle = rgb([255, 255, 255], .06 * a); ctx.beginPath(); ctx.roundRect(c[0], c[1], g.cw, g.ch, 9); ctx.fill();
      const sat = !tbFreeAll(S.p), cp = sat ? tbIdent(S.p) : null;
      ctx.strokeStyle = rgb(sat ? cp ? [140, 235, 170] : [175, 185, 205] : [255, 255, 255], (sat ? .55 : .12) * a + (hov ? .25 : 0)); ctx.lineWidth = sat || hov ? 1.5 : 1; ctx.stroke();
      const inH = !!D && !!D.hand && D.s === s, drag = D && !D.hand && D.s === s, left = drag ? S.n - 1 : S.n, ka = left > 0 ? 1 : .3, C = /** @type {any} */ (this.cardPts(s));
      if (inH) { ctx.strokeStyle = rgb(GOLD, .9 * a); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(c[0] - 2, c[1] - 2, g.cw + 4, g.ch + 4, 10); ctx.stroke(); labelL('в руке', c[0] + (S.ns > 0 ? 24 : 5), c[1] + 9, 10, GOLD, .95 * a, 800); } // внутри карточки: над ней шапка ленты // вещество в руке (урок 269)
      const hi = h && h.k === 'card' && h.s === s && h.bi < 0 ? h.i : -1;
      this.drawPiece(S.p, C.F, a * ka, { hi: D || !isTouch() ? hi : -1, hiC: D ? okC : [255, 255, 255], star: S.ns > 0 });
      if (h && h.k === 'card' && h.s === s && h.bi >= 0 && !D) { const [u, v] = S.p.b[h.bi], mx = (C.pts[u][0] + C.pts[v][0]) / 2, my = (C.pts[u][1] + C.pts[v][1]) / 2; ring(mx, my, Math.max(6, C.F.s * .25), GOLD, .9 * a, 1.8); }
      label(tbFormula(S.p), c[0] + g.cw / 2, c[1] + g.ch - 9, g.cw < 70 ? 11 : 12, sat ? cp ? [170, 245, 205] : [190, 200, 215] : [235, 235, 245], .95 * a * ka, 800);
      labelL(`×${left}`, c[0] + g.cw - 4, c[1] + 9, 11, [220, 225, 240], .9 * a * ka, 800, 'right');
      if (S.ns > 0) { glow(c[0] + 9, c[1] + 9, 6, GOLD, .5 * a); ball(c[0] + 9, c[1] + 9, 2.4, [255, 235, 160], a); labelL(String(S.ns), c[0] + 15, c[1] + 9, 10, GOLD, .9 * a, 800); }
    }
    for (const d of [-1, 1]) {
      const r = this.ribArrow(d); if (!r) continue;
      const hid = d < 0 ? this.ribOff : Math.max(0, rl.length - this.ribOff - g.cols), hv = !!h && h.k === 'arrow' && h.d === d;
      ctx.fillStyle = rgb([255, 255, 255], (hid ? hv ? .2 : .1 : .03) * a); ctx.beginPath(); ctx.roundRect(r[0], r[1], r[2], r[3], 7); ctx.fill();
      label(d < 0 ? '‹' : '›', r[0] + r[2] / 2, r[1] + r[3] / 2 - 4, 20, [220, 230, 245], (hid ? .95 : .25) * a, 800);
      if (hid) label(String(hid), r[0] + r[2] / 2, r[1] + r[3] - 8, 10, [190, 200, 220], .8 * a, 700);
    }
    if (h && h.k === 'card' && !D) { // наведена карточка: в шапке ленты справа — «кликни: в руку» (урок 269), левее — имя готового
      const S = /** @type {any} */ (this.slots[h.s]), cp = !tbFreeAll(S.p) && tbIdent(S.p), tip = h.bi < 0 && !isTouch(), tw = tip ? 150 : 0;
      if (cp) labelL(`${cp.f} · ${cp.n}`, g.x + g.w - tw, g.y - 11, 12, [190, 235, 210], .85 * a, 700, 'right');
      if (tip) labelIn('кликни: в руку', g.x + g.w - tw / 2 + 6, g.y - 11, 12, [200, 225, 255], .9 * a, 700); }
    this.drawCat(a); this.drawGo(a);
    // полёт со стола и на стол
    for (const f of this.flyers) { if (f.t < 0) continue; const k = smooth(0, 1, f.t / .6), x = lerp(f.x0, f.x1, k), y = lerp(f.y0, f.y1, k); this.drawPiece(f.p, this.fit(f.p, x - 16, y - 16, 32, 32, 20), a * (1 - k * .4)); }
    // в руке: с ленты — кусок над курсором (не закрывает атом, на который отпускаешь), от взятого атома к цели — будущая связь;
    // со стола — резинка от взятого атома к цели, кусок у курсора, только когда несёшь его прочь с места
    if (D) {
      const tp = !h ? null : h.k === 'card' ? this.cardPts(h.s) : h.k === 'bat' ? this.benchPts(h.b) : null, tg = tp && h ? tp.pts[h.i] : null;
      const hx = mouse.x - 16, hy = mouse.y - 26, b = D.o ? this.bench.indexOf(D.o) : -1, BC = b >= 0 ? this.benchPts(b) : null;
      if (BC) { const [ax, ay] = BC.pts[D.i], [tx, ty] = tg || [mouse.x, mouse.y]; line(ax, ay, tx, ty, ver ? okC : [220, 230, 245], .85 * a, 2.5); }
      if ((!BC || !h || h.k !== 'bat') && !(D.hand && (isTouch() || !mouse.has || mouse.idle))) { // в руке: призрак у курсора (на сенсоре курсора нет — только карточка «в руке»)
        const F = this.fit(D.p, 0, 0, 140, 110, 32), [u, v] = D.p.xy[D.i]; F.ox = hx - u * F.s; F.oy = hy - v * F.s;
        if (tg && !BC) line(hx, hy, tg[0], tg[1], okC, .8 * a, 2);
        this.drawPiece(D.p, F, a * (BC ? .6 : D.hand ? .55 : .9), { hi: D.i, hiC: GOLD });
      }
      if (ver && !(D.hand && isTouch())) tag(ver[0], clamp(mouse.x, 110, G.W - 110), mouse.y - 62, 14, ver[1] ? [140, 235, 170] : [255, 150, 130], a, 800);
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
      const [x, y, w] = /** @type {number[]} */ (this.barAt(i)), fs = clamp(w / 4.5, 9, 12), c0 = B.atom ? CHEM[B.id].c : [205, 180, 255];
      const c = /** @type {RGB} */ (c0.map(v => Math.round(v + (255 - v) * .35))), fl = clamp(1 - (G.T - B.hit) / .8, 0, 1), bx = x + 3, bw = w - 8, by = y + 18, bh = 5;
      labelL(fitText(B.f, fs, 800, w - 4), bx, y + 9, fs, c, (B.base < 1 ? .6 : .95) * a, 800);
      ctx.fillStyle = rgb([255, 255, 255], .1 * a); ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = rgb(fl > 0 ? [255, 170, 140] : c, (.75 + .25 * fl) * a); ctx.fillRect(bx, by, bw * B.v, bh);
      if (B.base < 1) { ctx.fillStyle = rgb([255, 255, 255], .45 * a); ctx.fillRect(bx + bw * B.base - 1, by - 2, 2, bh + 4); }
    });
    const tb = h && h.k === 'bar' && !this.drag ? h.b : this.barTip && G.T - this.barTip.t < 2.5 ? this.barTip.b : -1; // касание шкалы — строка на 2,5 с
    if (tb >= 0 && this.bars[tb]) { const B = this.bars[tb], lk = this.chap >= 3 || Spot.had('Части жизни') ? this.lifeOf(B) : ''; tag(`${B.f}${lk ? ' → ' + O_LIFE_N[lk] : ''}: интенсивность ${Math.round(B.v * 100)} % · в облаке ${this.inCloud(B)}`, clamp(mouse.x, 150, G.W - 150), BG.y - 14, 13, [215, 200, 255], a, 700);
      const ro = this.roles(B); if (ro.length) tag(ro.join(' · '), clamp(mouse.x, 150, G.W - 150), BG.y - 36, 13, B.f === 'O₂' ? [255, 170, 140] : [200, 235, 255], a, 700); }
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
    if (!G.prev) hudTask(al, this.tk, `${G.W < 520 ? '' : 'УРОВЕНЬ 6 · '}ГЛАВА ${Math.max(1, Math.floor(this.chap))} ИЗ ${TB_CHN}`, this.steps(), this.stars, 'Мир готов');
    // вызов: время и счёт плашкой над экспериментальным столом (core.js Exam)
    const R = this.exRun;
    if (!G.prev && R && !Spot.on && !Cine.stop) { const [bx, by, bw] = this.geo().bench; Exam.draw(this, Exam.hud(this, this.exSpec(R.k)), TB_CH[R.ch].n, bx + bw / 2, by, 0, by - 16); }
    hudBanner(this.banner, 'УРОВЕНЬ 6 · миллиард лет после Большого взрыва', 'Молекулы', 'стол элементов: сцепляй атомы в молекулы', al, 'атомы → молекулы → первые кирпичики жизни');
    ctx.globalAlpha = 1;
  },
  restH() { return 40; },
  viewR() { return M_VIEW; },
  showCodex() { return false; },
  hud() { return { title: '', sub: `облако · T ≈ 30 K${this.starN ? ` · из твоих звёзд: ${this.starN}` : ''}`, lines: [], goal: '', laws: [] }; },
};
