"use strict";
/* Уровень 2. Адроны: «Нить» (автор 03.12, уроки 168–173; правда уровня — design/2_hadrons.md: правила, числа, решения и устройство кода).
   Цвета кварков, «адронный зоопарк» HADRON и гипероны — общие, в hadron.js.
   Поле — нить кварков u/d трёх цветов, игра пошаговая. Ход:
   - линия через трёх соседей трёх разных цветов: белое. uud — протон, udd — нейтрон, с законом «Дельта» и uuu / ddd;
   - линия через двух соседей: обмен цветом, тратит глюон (цвет кочует, форма на месте — так кварки и делают на самом деле).
   Помеха (автор 03.12, урок 176): антикварк на самой нити рвёт тройки; убрать — пионом со своим цветом рядом. Пион распадается, и его глюон летит в запас у нити;
   обмен берёт глюон оттуда, и тот летит к кваркам (автор 04.12).
   Взял — нить стянулась к середине. Белое уходит в поле вокруг нитей: это вещество для «Ядер».
   С проверки «Белая нить» нить условно бесконечна (автор 03.12, урок 170): видно окно на TH_LEN кварков, взятое восполняется
   с обоих концов, сдвиг двигает нить сквозь окно (ушедшее за край помнится). «Дочиста» — только до неё.
   Тупика нет: ходы кончились — нить рвётся, остаток уходит в чужие нити, приходит новая.
   Лавки нет (автор 03.12, урок 177): новое приходит само, по шагу главы (give → grant): вторая нить, «Дельта», третья, связь
   нитей (три в ряд поперёк и наискосок), поколения, антинить, экзотика, тепло. Сдвиг нити даёт s в белом, а c и b — сжигание:
   клик по значку у нити, и каждый её антикварк гаснет кварком своего цвета с той же нити, пионом (автор 07.12).
   Линии прямые («3 в ряд»); кнопка над нитями включает ломаные — сравнить (с ними всё складывается почти само, проба ботом).
   Две учебные доски собраны задом наперёд из готового решения (вставить тройку = отменить взятие), из нескольких берётся
   та, которую наугад очищают реже.
   Поколения (глава 4, урок 171): s, c, b подходят к любой форме — гиперон; каскадом, шаг за ход, он доходит до нуклона; c и b
   на нити живут считанные ходы. Антинить (глава 5): q q̄ своего цвета — пион (глюон и ✦); три антикварка — антипротон, он сжигает
   твой нуклон; антинить каждый ход складывает до TH_ANM троек, видных за ход, и сдвигается по кругу; пион с ней — и через нити. «Экзотика»: линия до шести, после трёх гнётся — тетра 2q 2q̄,
   пента 4q q̄ (нуклон и пион), гекса 6q (два нуклона).
   Холод (глава 6, урок 172): каждый ход застывает конец нити (следующий виден), застывшего не взять, и новые с этого конца не
   приходят; «Тепло пионов» — пион и экзотика с антикварком оттаивают два конца. Проверка «Последняя нить»: новых кварков нет,
   48 на столе, застывает по TH_ICE2 за ход, счёт — сколько кварков стало белым.
   Из «Частиц» (урок 173): спасённые кварки ×CARRY_K.quarks приходят на бесконечную нить с золотым кольцом, +1 ✦ в белом;
   законы поколений — тяжёлые чаще; за каждые TH_HEAT спасённых последняя нить на ход дольше тёплая.
   Чит ] — к главе 4, 5, 6, затем конец. */
const TH_GLF = .35; // глюон летит, с: из распавшегося пиона в запас у нити и из запаса к перекрашиваемому кварку (автор 04.12; было .45)
// пион с глюоном распадается через TH_PIG с, прочие пионы живут TH_PIL (автор 07.12: «глюоны очень долго собираются, пока пион не
// долетит», урок 289: было 1,2 с у всех — глюон приходил через 2,2 с после хода, стало ≈ 1,3 с)
const TH_PIG = .4, TH_PIL = 1.2;
const TH_GL0 = 1, TH_RP = 6; // глюон на старте проверки (когда обмен уже есть); белых на одну замену нити. Запасы глюонов, сдвигов и замен: по одному, магазин даёт 2 и 3 (автор 03.12, урок 180)
const TH_AQ = .17, TH_AQM = 3, TH_LIVES = 3; // антикварк на своей нити: доля новых и сколько на нить (автор 05.12: больше пионов, урок 249); сколько нитей на «Белую нить»
const TH_PAY = 3, TH_PAYD = 1, TH_CLEAN = 5, TH_DT = 2, TH_HAND = 18; // ✦ за нуклон, за Δ, за чистую доску; ходов живёт Δ; нуклонов в «Ядра» не больше
const TH_LEAD = 14, TH_NEXT = .9, TH_IN = .9, TH_MRG = .55, TH_SH = 3; // подсказка хода через с; пауза между досками; въезд; слияние; сдвиг не дальше
const TH_GOAL = 12, TH_TRY = 14, TH_LEN = 12;
const TH_ALLW = 30, TH_FINP = [5, 2, 12]; // ✦ за всё белое в «Последней нити»; за проверку: TH_FINP[0] + TH_FINP[1] × счёт, счёт не больше TH_FINP[2]
// проверки: белых в «Белой нити» не больше; ходов в «Заказе» и других вызовах; глюонов на старте проверки не меньше TH_GL0
const TH_RUN = 15, TH_TURNS = 12;
// «Последняя нить» (автор 07.12: «как теоретически тут вообще можно собрать 48?»): счёт — кварки в белом, все TH_LEN × 4 не успеть
// (нити застывают); испытание ★ — TH_LAST_STAR белых кварков
const TH_LAST_STAR = 30;
/** «N кварк / кварка / кварков» @param {number} n */
const thQN = n => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'кварк' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? 'кварка' : 'кварков'}`;
// глава 2 по ступеням (автор 07.12: «по сути промежуточного варианта как бы нет»): белых на второй нити, потом на третьей, прежде чем
// придёт следующее; затем по белому на каждой из трёх нитей и только потом связь нитей
const TH_R2 = 3, TH_R3 = 3;
// сжигание (автор 07.12): цвет значка у нити, полёта пар и надписей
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
// тяжёлые: доля на нити, ✦ сверх нуклона, очки «Редких», сколько ходов живут на нити, во что переходят
const TH_HV = /** @type {Record<string, { p: number, kn: number, w: number, life: number, to: string, law: string }>} */ ({ s: { p: .16, kn: 3, w: 1, life: 0, to: 'u', law: 'gen2' }, c: { p: .08, kn: 6, w: 2, life: 5, to: 's', law: 'gen2' }, b: { p: .07, kn: 10, w: 3, life: 4, to: 'c', law: 'gen3' } });
const TH_ICE2 = 2, TH_THAW = 2, TH_HEAT = 6, TH_WARM = 6, TH_OWN = 45, TH_SEE = 48; // застывает за ход в «Последней нити»; оттаивает за пион; спасённых кварков на тёплый ход и ходов не больше; своих не больше; белых на виду
// антинить (автор 04.12): каждый ход складывает тройки антикварков, что светились с прошлого хода (не больше TH_ANM), и сдвигается
// на шаг по кругу. Бесконечная, как твои нити: погашенное приходит с концов (автор 05.12, урок 249); осталось меньше трёх (холод «Последней
// нити») — новая через TH_AN ходов
const TH_ANM = 3;
// поле по местам (автор 05.12, урок 252): протоны, нейтроны и тяжёлые (Δ, гипероны) плывут каждый к своему месту у нитей,
// пружина TH_HOME в секунду (дальше 1,5 — как с 1,5); на широком экране p слева, n справа, тяжёлые над нитями левее середины (там кнопка линий и заказ);
// на высоком нити во всю высоту: p в левой колонке сверху, n в ней же снизу, тяжёлые в правой сверху (заказ — там же, столбиком)
const TH_HOME = 1.2;
// ноты выбора (автор 05.12, урок 252): каждый взятый кварк — нота выше прежней на шаг его аромата (полутона от TH_ROOT Гц): u — большая
// терция, d — малая, тяжёлый — кварта, антикварк — квинта. Последняя нота протона (uud в любом порядке) — 11, нейтрона (udd) — 10.
// Взял — аккорд по тому, что вышло (TH_CHORD): протон мажорный, нейтрон минорный, Δ⁺⁺ увеличенный, Δ⁻ уменьшённый
const TH_ROOT = 262, TH_NOTE = /** @type {Record<string, number>} */ ({ u: 4, d: 3, s: 5, c: 5, b: 5, anti: 7 });
const TH_CHORD = /** @type {Record<string, number[]>} */ ({ p: [0, 4, 7, 11], n: [0, 3, 7, 10], uuu: [0, 4, 8, 12], ddd: [0, 3, 6, 9], hyp: [0, 5, 7, 12], meson: [0, 7, 12], tetra: [0, 7, 12, 19], penta: [0, 4, 7, 12, 16], hexa: [0, 4, 7, 11, 14, 19], anti: [0, 1, 6] });
const TH_AN = 6, TH_EX =/** @type {Record<string, [string, number, number]>} */ ({ meson: ['π пион', 2, 1], tetra: ['тетракварк', 8, 3], penta: ['пентакварк', 10, 4], hexa: ['гексакварк', 6, 2] }); // имя, ✦, очки «Экзотики»
// что приходит само по шагу главы
const TH_NEW = /** @type {Record<string, string>} */ ({ row2: '≡ Вторая нить', delta: 'Δ Одинаковые формы', row3: '☰ Третья нить', link: '╳ Связь нитей', gen2: '▲ ■ Второе поколение', shift: '⇄ Сдвиг нити', gen3: '⬢ Третье поколение', anti: '○ Антинить', exo: '✺ Экзотика', warm: '♨ Тепло пионов' });
// магазин: раз в главу одно из трёх (урок 181); g, s, r — запас на один больше
const TH_UP = /** @type {Record<string, { ic: string, name: string, about: string }>} */ ({
  g: { ic: 'g', name: 'Запас глюонов', about: 'удержишь на один глюон больше' },
  see: { ic: '👁', name: 'Взгляд за край', about: 'видно по два кварка за каждым концом нити' },
  r: { ic: '✂', name: 'Запас замен', about: 'удержишь на одну замену нити больше' },
  weak: { ic: 'W', name: 'Слабая сила', about: 'нажми на кварк два раза, и за глюон ● станет ◆, а ◆ станет ●' },
  far: { ic: '↔', name: 'Дальний обмен', about: 'в линии из трёх кварков крайние меняются цветами за глюон' },
  s: { ic: '⇄', name: 'Запас сдвигов', about: 'удержишь на один сдвиг и на одно сжигание больше' },
  life: { ic: '⌛', name: 'Долгая жизнь', about: 'тяжёлые [c] и [b] живут на нити на три хода дольше' },
  inert: { ic: '⇶', name: 'Инерция', about: 'за один сдвиг нить можно двинуть дважды' },
});
const TH_SHOP = /** @type {Record<number, [number, string[]]>} */ ({ 2: [60, ['g', 'see', 'r']], 4: [100, ['s', 'life', 'inert']] }); // глава: цена и что на выбор
// запас глюонов в магазине всегда, помимо выбора главы: до TH_GMAX, цена TH_GUP + TH_GUPS за каждый глюон сверх одного (автор 07.12:
// «магазин должен позволять покупать улучшение по глюонам хотя бы до 5», урок 289)
const TH_GMAX = 5, TH_GUP = 30, TH_GUPS = 15;
const TH_CH = /** @type {Record<number, { n: string, line: string, fin?: string }>} */ ({
  1: { n: 'Нить', line: 'Кварки не могут существовать поодиночке: их удерживает струна, и они выстроились на ней в нить. У каждого кварка один из трёх цветов. Три соседних кварка разных цветов вместе дают белую частицу, а белой частице струна не нужна, поэтому она слетает с нити.\n\nСоединяй линией по три соседних кварка разных цветов. Иногда на нити появляется антикварк: через него линию не провести, поэтому его придётся погасить.' },
  1.5: { n: 'Белая нить', line: `Теперь нить бесконечна: когда ты забираешь тройку, с концов нити приходят новые кварки, а иногда и антикварки. Собери до ${TH_RUN} белых частиц.\n\nЕсли на нити не останется ходов, она порвётся и придёт новая, но всего у тебя ${TH_LIVES} нити.`, fin: 'white' },
  2: { n: 'Глюоны', line: 'Когда ты гасишь антикварк кварком того же цвета, получается пион. Пион живёт мгновение, а распадаясь, по правилам этого уровня оставляет глюон. Глюоны собираются в запас у нити.\n\nОдин глюон меняет местами цвета двух соседних кварков. Так ты сможешь сам сложить тройку разных цветов там, где её не было.' },
  2.5: { n: 'Заказ', line: `Вселенная заказывает то протон, то нейтрон, и засчитывается только та частица, которая заказана сейчас. У тебя ${TH_TURNS} ходов, и обмен цветом тоже тратит ход. Выполни как можно больше заказов.`, fin: 'order' },
  4: { n: 'Поколения', line: 'На нити появляются тяжёлые кварки. Тяжёлый кварк складывается с кварками любой формы, нужны только три разных цвета, и за такую тройку ты получаешь больше ✦. Кроме того, странный кварк ▲ [s] в белой тройке даёт тебе сдвиг нити, а очарованный ■ [c] даёт сжигание, которое разом гасит антикварки на одной нити.\n\nНекоторые тяжёлые кварки живут недолго: цифра рядом с кварком показывает, через сколько ходов он распадётся и станет легче. Поэтому бери их в тройки сразу.' },
  4.5: { n: 'Редкие', line: `У тебя ${TH_TURNS} ходов. Очки приносят только тяжёлые кварки в белых тройках: [s] даёт 1 очко, [c] 2 очка, [b] 3 очка. Набери как можно больше очков, пока тяжёлые кварки не распались.`, fin: 'rare' },
  5: { n: 'Антинить', line: 'Рядом с твоими нитями появляется антинить, целиком из антикварков. После каждого твоего хода она сдвигается на шаг, и три соседних антикварка разных цветов складываются в антинуклон. Антинуклон летит к твоему протону или нейтрону, и при встрече оба сгорают.\n\nГаси антикварки на антинити кварками того же цвета со своих нитей, чтобы она не успевала сложить тройку.' },
  5.5: { n: 'Зоопарк', line: `У тебя ${TH_TURNS} ходов. Очки приносят пионы и экзотические частицы: пион даёт 1 очко, гексакварк 2, тетракварк 3, пентакварк 4. Набери как можно больше очков.`, fin: 'zoo' },
  6: { n: 'Холод', line: 'Вселенная остывает. После каждого твоего хода застывает конец одной из нитей: застывший кварк нельзя взять в линию, и с этого конца больше не приходят новые кварки.\n\nПион отдаёт нити тепло. Погаси антикварк кварком того же цвета, и последние застывшие концы оттают.' },
  6.5: { n: 'Последняя нить', line: `Новые кварки больше не приходят, и на нитях осталось ${TH_LEN * 4}. После каждого хода застывают ${TH_ICE2} конца нитей, поэтому начинай с краёв. Все кварки сделать белыми не успеешь, потому что нити застывают, поэтому сделай белыми как можно больше.`, fin: 'last' },
});
// глав пять: «Связь» (3) ушла в главу 2 — третья нить и связь приходят шагами (автор 05.12, урок 249); номер на экране — thN
const TH_CHN = 5;
/** номер главы на экране: внутренние 4–6 показываются как 3–5 @param {number} ch */
const thN = ch => Math.max(1, Math.floor(ch) - (ch >= 4 ? 1 : 0));
// вход из «Частиц» (автор 04.12, урок 198): спасённые кварки разлетаются за TH_OUT с (на виду не больше TH_FLYN), из них за TH_GATH с собирается первая нить
const TH_OUT = 1.5, TH_GATH = 1.1, TH_FLYN = 18;
// размер кварка по поколению (автор 04.12, урок 198): u и d мельче, s и c крупнее, b и t ещё крупнее — видно и помимо формы
const TH_QR = /** @type {Record<string, number>} */ ({ u: .85, d: .85, s: 1.1, c: 1.1, b: 1.25, t: 1.25 });
/** @typedef {{ col: number, fl: string, x: number, y: number, t: number, fl0?: number }} ThQ */

const Thread = {
  key: 'quarks', name: 'Адроны', bg: [34, 6, 26], finger: true,
  controls: 'Вести линию через соседние кварки и отпустить',
  gest() { return { obj: 'зажать и вести через трёх соседей', empty: '' }; },
  fly: /** @type {any[]} */ ([]), // сцена входа: кварки из «Частиц» в полёте (enter, tickFly, gather)

  enter(prev) {
    Object.assign(this, { t: 0, clock: 0, doneAt: null, endCd: -1, kn: 0, spent: 0, uni: [], uniOff: new Set(), failed: false, banner: -1.5, advanced: false, cheated: false, iceI: 0, warmT: 0, pool: [], nOwn: 0, far: { p: 0, n: 0 },
      floats: [], tk: {}, bd: null, nextT: 0, lock: 0, mrg: [], pend: false, allD: false, pi: [], gf: [], gp: { x: 0, y: 0 }, glNo: 0, glPop: 0, pPop: {}, pLast: {}, poolBot: 0, an: [], anT: 0, away: [], white: [], id: 1, path: [], hov: null, gl: 0, buys: new Set(['delta']), straight: true, sh: 0, bn: 0, bnFl: 'c', burnNo: 0, tipB: -1, oa: null, oShake: 0, oPos: null, pw: [], pwFx: [], rp: 0, rpN: 0, cap: { g: 1, s: 1, r: 1, bn: 1 }, picks: new Set(), wk: null, freeSh: false, shOld: null, tipK: null, swapOn: false,
      chap: 0, inf: false, bag: [], fin: null, fins: {}, idle: 0, tip: null, mk: null, wasFin: false, deadT: 0,
      made: { p: 0, n: 0, delta: 0 }, st: { turns: 0, swaps: 0, shifts: 0, clean: 0, torn: 0, lost: 0, cross: 0, bad: 0, pure: 0, big: 0, glu: 0, am: 0, r2: 0, r3: 0, e3: 0, hb: 0, sw3: 0, sh3: 0, brn: 0 } });
    // из «Частиц»: спасённые кварки, законы поколений, тепло
    const src = prev && prev.handoff || [], pr = prev && (typeof prev.heirRs === 'function' ? prev.heirRs() : prev.rs) || {}; // «Частицы» живьём — heirRs, из сохранения — rs
    this.nSaved = src.length; this.pool = this.shuf(src.slice(0, Math.floor(TH_OWN / CARRY_K.quarks)).flatMap(h => Array.from({ length: CARRY_K.quarks }, () => ({ col: h.col, fl: h.fl === 't' ? 'b' : h.fl }))));
    this.nOwn = this.pool.length; this.warmT = Math.min(TH_WARM, Math.floor(this.nSaved / TH_HEAT)); this.gk = { s: pr.q2 ? 1.4 : 1, c: pr.q2 ? 1.4 : 1, b: pr.q3 ? 1.5 : 1 };
    this.hr = prev && prev.hr ? (typeof prev.hr === 'function' ? prev.hr() : prev.hr) : 1.4;
    P.vx = P.vy = 0; if (!prev) P.x = P.y = 0;
    this.C = { x: P.x, y: P.y }; this.u = 1;
    this.stars = pickStars(this.starPool());
    // сцена входа: спасённые кварки вырываются из детектора и разлетаются, из них соберётся первая нить (gather)
    this.fly = src.filter(h => isFinite(h.x) && isFinite(h.y)).slice(0, TH_FLYN).map(h => {
      const dx = h.x - this.C.x, dy = h.y - this.C.y, a = Math.hypot(h.vx || 0, h.vy || 0) > .01 ? Math.atan2(h.vy, h.vx) : Math.hypot(dx, dy) > .01 ? Math.atan2(dy, dx) : Math.random() * TAU;
      return { col: h.col, fl: h.fl, x: h.x, y: h.y, t: 0, a, rr: rnd(.35, .8), w: rnd(.15, .3) * (Math.random() < .5 ? -1 : 1) };
    });
  },
  /** разлёт: кварк уходит к своему месту на круге вокруг середины, круг медленно вертится @param {number} dt */
  tickFly(dt) {
    if (!this.fly.length) return;
    const [hw, hh] = halfView(refZ()), R = Math.min(hw, hh), k = 1 - Math.exp(-dt * 3 / TH_OUT);
    for (const o of this.fly) { o.t += dt; o.a += o.w * dt; o.x += (this.C.x + Math.cos(o.a) * o.rr * R - o.x) * k; o.y += (this.C.y + Math.sin(o.a) * o.rr * R - o.y) * k; }
  },
  /** первая нить собирается из разлетевшихся: кварк доски летит от такого же (цвет и форма), лишние улетают за край */
  gather() {
    const F = this.fly; this.fly = [];
    if (!this.inf) for (const r of this.bd.rows) for (const q of r.q) {
      const j = F.findIndex(o => o.col === q.col && o.fl === q.fl && !q.anti), o = j >= 0 ? F.splice(j, 1)[0] : { x: this.C.x + rnd(-.3, .3), y: this.C.y + rnd(-.3, .3) };
      q.x = o.x; q.y = o.y; q.gz = TH_GATH;
    }
    for (const o of F) this.away.push({ ...o, vx: Math.cos(o.a) * 6, vy: Math.sin(o.a) * 6, t: 0 });
    if (!this.inf) this.lock = Math.max(this.lock, TH_GATH);
  },
  float(x, y, txt, c, sz = 14) { this.floats.push({ x, y, txt, c, sz, t: 0 }); },
  has(k) { return this.buys.has(k); },
  lifeOf(fl) { const l = TH_HV[fl] ? TH_HV[fl].life : 0; return l && this.has('life') ? l + 3 : l; },
  // тройка поперёк, которой до сдвига не было (shOld — тройки до него)
  bestKnob() {
    const R = this.bd.rows, was = this.shOld, old = this.moves(R).filter(m => m.length === 3).map(m => m.map(c => c.q)); let best = null, v = 0; this.shOld = old;
    for (const [k, d] of this.knobs()) { R[k].off += d; const n = this.moves(R).filter(m => this.newBySh(m)).length; R[k].off -= d; if (n > v) { v = n; best = [k, d]; } }
    this.shOld = was; return best;
  },
  newBySh(m) { return !!this.shOld && m.length === 3 && new Set(m.map(c => c.k)).size > 1 && !this.shOld.some(o => m.every(c => o.includes(c.q))); },
  needSwap() { return this.chap >= 2 && this.fins.white !== undefined && !this.st.sw3; },
  nRows() { return 1 + (this.has('row2') ? 1 : 0) + (this.has('row3') ? 1 : 0); },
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
  /** кварк из соседнего объёма: по мешку — поровну цветов и форм @param {boolean} [anti] @param {any} [r] нить, куда придёт */
  fresh(anti = false, r = null) {
    if (!anti && this.pool.length && Math.random() < .5) {
      const i = this.pool.findIndex(h => !TH_HV[h.fl] || this.has(TH_HV[h.fl].law));
      if (i >= 0) { const h = this.pool.splice(i, 1)[0]; return { ...h, x: 0, y: 0, t: 0, anti, own: true, life: this.lifeOf(h.fl) }; }
    }
    if (!this.bag.length) this.bag = this.shuf([0, 1, 2].flatMap(col => ['u', 'd'].map(fl => ({ col, fl }))));
    const q = { ...this.bag.pop(), x: 0, y: 0, t: 0, anti };
    if (!anti && this.inf && r && r.q.filter(o => o.anti).length < TH_AQM && Math.random() < (this.wantK() === 'pi' ? .4 : TH_AQ)) { q.anti = true; return q; } // помеха
    if (!anti) for (const k of ['b', 'c', 's']) if (this.has(TH_HV[k].law) && Math.random() < (k === 'b' && this.wantK() === 'b' ? .25 : TH_HV[k].p * this.gk[k])) { q.fl = k; q.life = this.lifeOf(k); break; }
    return q;
  },
  /** окно нити k: лишнее — за край (помнится), недостающее — из-за края @param {number} k */
  feed(k) {
    const r = this.bd.rows[k], a = -TH_LEN / 2, b = TH_LEN / 2, add =(q, x) => { q.nw = false; q.t = 0; [q.gx, q.gy] = this.at(k, x); [q.x, q.y] = this.at(k, x + (x < 0 ? -2 : 2)); return q; };
    r.q = [...r.q]; if (this.has('see')) for (const E of [r.L, r.R]) while (E.length < 2 + Math.max(0, r.off - a, b - r.off - r.q.length)) E.unshift(this.fresh(r.anti, r));
    while (r.off < a) { r.L.push(r.q.shift()); r.off++; }
    while (r.off + r.q.length > b) r.R.push(r.q.pop());
    while (r.off > a && !(r.q[0] && r.q[0].ice)) { r.off--; r.q.unshift(add(r.L.pop() || this.fresh(r.anti, r), r.off)); }
    while (r.off + r.q.length < b && !(r.q.length && r.q[r.q.length - 1].ice)) r.q.push(add(r.R.pop() || this.fresh(r.anti, r), r.off + r.q.length));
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
  forms(n, eq = 0) { return Array.from({ length: n }, () => Math.random() < eq ? pick(['uuu', 'ddd']) : pick(['uud', 'udd'])); },
  /** @param {{ col: number, fl: string }[][]} rows */
  setBoard(rows) {
    const n = Math.max(...rows.map(r => r.length)), h = n % 2 ? 0 : .5;
    this.bd = { n, h, rows: rows.map(q => ({ off: -Math.floor(n / 2), sh: 0, L: [], R: [], anti: q.every(o => o.anti), q: q.map(o => ({ ...o, x: 0, y: 0, t: 0 })) })), t: 0 };
    this.lay();
    // въезжают вдоль нити из-за края кадра
    const far = viewRadius() * 1.3;
    this.bd.rows.forEach((r, k) => r.q.forEach(q => { const s = k % 2 ? 1 : -1; if (this.tall()) { q.x = q.gx; q.y = q.gy + s * far; } else { q.x = q.gx + s * far; q.y = q.gy; } }));
    this.lock = TH_IN; this.path = []; this.tip = null; this.idle = 0; this.deadT = 0; Sfx.play('fresh');
    this.pw = []; // сила тяжёлого не переходит на новую доску
    this.anRdy = []; this.anT = 0; // антинить новой доски: готовых троек нет (anCalm)
    if (this.fly.length) this.gather(); // первая доска уровня — из кварков, принесённых из «Частиц»
  },
  // где кварки стоят: u — клетка в мире (на экране 26–54 px), C — середина свободного места
  /** @param {number} [k] доля пути середины к новому месту (панель задания меняет высоту — доска не прыгает) */
  lay(k = 1) {
    const B = this.bd, z = refZ(), tall = this.tall(), px = B ? clamp((tall ? G.H - 340 : G.W - (isTouch() ? 150 : 90)) / (B.n + (this.has('gen2') ? 4 : 1) + (this.has('see') ? 4 : 0)), 26, 54) : 50;
    this.u = px / z;
    const top = G.T - (G.taskAt ?? -9) < .5 ? G.taskY : 150, bot = aboveShop() - 20, [cx, cy] = S2W((G.W - (isTouch() && !tall ? 60 : 0)) / 2, (Math.min(top, G.H * .45) + bot) / 2);
    this.C.x += (cx - this.C.x) * k; this.C.y += (cy - this.C.y) * k;
    if (B) B.rows.forEach((r, k) => r.q.forEach((q, i) => { [q.gx, q.gy] = this.at(k, r.off + i); }));
  },
  /** от середины до конца нитей со стрелками сдвига и значком сжигания (с поколений), в клетках */
  endW() { return this.bd.n / 2 + .9 + (this.has('gen2') ? 1 : 0); },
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
  /** все ходы-тройки доски @param {any[]} rows @returns {any[][]} */
  moves(rows) {
    const out = [], seen = new Set(), cells = [], link = this.has('link');
    rows.forEach((r, k) => r.q.forEach((q, i) => { if (!q.ice) cells.push({ k, i, x: r.off + i, q }); }));
    const nb = c => { const L = []; for (let dk = link ? -1 : 0; dk <= (link ? 1 : 0); dk++) for (let dx = -1; dx <= 1; dx++) if (dk || dx) { const o = this.cell(rows, c.k + dk, c.x + dx); if (o && !o.q.ice) L.push(o); } return L; };
    for (const b of cells) { // b — середина линии
      const L = nb(b);
      if (!b.q.anti) for (const o of L) if (o.q.anti && this.kind([b.q, o.q])) out.push([b, o]);
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
        const a = L[i], c = L[j]; if (!this.lineOk(a, b, c) || !this.kind([a.q, b.q, c.q])) continue;
        const key = [a, b, c].map(o => o.k * 100 + o.i).sort((p, q) => p - q).join(); if (seen.has(key)) continue;
        seen.add(key); out.push([a, b, c]);
      }
    }
    const ka = link ? rows.findIndex(r => r.anti) : -1; // пион через нити: кварк любой нити прямо поперёк до антикварка антинити
    if (ka >= 0) for (const c of cells) { const o = Math.abs(c.k - ka) > 1 && this.cell(rows, ka, c.x); if (o && this.farPi(rows, c, o)) out.push([c, o]); }
    return out;
  },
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
  /** ход для подсказки: ведёт к чистой доске; на бесконечной — нужный проверке, после которого ходов больше @param {any[]} rows */
  best(rows) {
    if (!this.inf) return this.solve(rows, 400) || this.moves(rows)[0];
    const F = this.fin, val = m => (this.kind(m.map(c => c.q)) === 'anti' ? -300 : 0) + (this.anBreak(m) ? 150 : 0) + (F && F.k === 'zoo' && m.length === 2 ? 100 : 0) + (this.chap >= 4 ? 20 * m.filter(c => TH_HV[c.q.fl] && !c.q.anti).length : 0) + (F && F.k === 'order' && this.kind(m.map(c => c.q)) === F.want ? 100 : 0) + this.moves(this.without(rows, m)).length;
    return this.moves(rows).map(m => ({ m, v: val(m) })).sort((a, b) => b.v - a.v).map(x => x.m)[0];
  },
  /** линия к экзотике: сперва с антикварками, иначе гекса */
  exoPath() {
    const R = this.bd.rows, cells = []; let best = null, v = 0, n = 0; R.forEach((r, k) => r.q.forEach((q, i) => { if (!q.ice) cells.push({ k, i, x: r.off + i, q }); }));
    const go = P => {
      if (v >= 4 || n++ > 30000) return;
      const k = P.length > 3 && TH_EX[this.kind(P.map(c => c.q))]; if (k && k[2] > v) { best = P; v = k[2]; }
      if (P.length >= 6 || v >= 3 && P.length >= 5) return;
      const l = P[P.length - 1]; for (let dk = -1; dk <= 1; dk++) for (let dx = -1; dx <= 1; dx++) if (dk || dx) { const o = this.cell(R, l.k + dk, l.x + dx); if (o && !o.q.ice && !P.some(p => p.q === o.q) && !(P.length > 1 && P.every(c => c.x === o.x) && this.farPi(R, P[0], o))) go([...P, o]); } // прямо поперёк к кварку цвета антикварка ввод сожмёт в пион через нити (input): такую линию не советовать
    };
    for (const c of cells.reverse()) { n = 0; go([c]); if (v >= 4) break; }
    return best;
  },
  // ходов нет и не будет: троек нет, а обменом не помочь (нет глюонов, осталось меньше трёх или формы одни и те же)
  hopeless() {
    if (!this.bd || this.moves(this.bd.rows).length) return false;
    if (this.has('exo') && this.exoPath()) return false;
    if (this.burnOk()) return false; // сжигание уберёт антикварки, и у кварков появятся новые соседи
    const free = this.bd.rows.flatMap(r => r.q).filter(q => !q.ice); if (free.length < 3 || free.length < this.left() && this.gl + this.glIn() < 1) return true;
    if (this.lastOn()) return new Set(free.map(q => q.col)).size < 3 || !this.canSwap();
    if (this.gl + this.glIn() < 1 || !this.swapOn && !this.glIn()) return true; // глюон ещё летит из пиона в запас: ждём его
    if (this.inf) return !this.swapHelps(); // обмен есть, но ни один не даст хода — тупик (живой проход 05.12, урок 249)
    const L = this.bd.rows.flatMap(r => r.q); if (L.length < 3) return true;
    if (new Set(L.map(q => q.col)).size < 3) return true;
    if (!this.has('delta') && new Set(L.map(q => q.fl)).size < 2) return true;
    // соседей-троек не осталось вовсе (по одному-двум на нити без связи)
    const link = this.has('link'); return link ? false : !this.bd.rows.some(r => r.q.length >= 3);
  },

  lastOn() { return !!this.fin && this.fin.k === 'last'; },
  // есть два незастывших соседа разного цвета и одного рода (обмену есть что делать)
  // куда рука меняет цвета: вдоль нити, а с соседней нитью — только со «Связью» (near). Без этой проверки доска главы 2, где помог бы
  // только обмен через нити, считалась живой: ни замены нити, ни подсказки, бот стоял 30 минут (разбор 22.12, урок 320)
  swapD() { return this.has('link') ? [[0, 1], [1, -1], [1, 0], [1, 1]] : [[0, 1]]; },
  // есть обмен соседей, после которого на доске появится ход (тройка или пион)
  swapHelps() { const R = this.bd.rows; return R.some((r, k) => r.q.some((q, i) => !q.ice && this.swapD().some(([dk, dx]) => { const o = this.cell(R, k + dk, r.off + i + dx); if (!o || o.q.ice || o.q.col === q.col || !o.q.anti !== !q.anti) return false;
    [q.col, o.q.col] = [o.q.col, q.col]; const n = this.moves(R).length; [q.col, o.q.col] = [o.q.col, q.col]; return n > 0; }))); },
  canSwap() { const R = this.bd.rows; return R.some((r, k) => r.q.some((q, i) => !q.ice && this.swapD().some(([dk, dx]) => { const o = this.cell(R, k + dk, r.off + i + dx); return o && !o.q.ice && o.q.col !== q.col && !o.q.anti === !q.anti; }))); },
  // ---------- холод ----------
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
      Note.show(t.q, 'Застывание', 'Конец нити застыл от холода. Застывший кварк нельзя взять в линию, и с этого конца больше не приходят новые кварки. Конец, который застынет следующим, светится инеем.', 1.2);
    }
  },
  thaw() {
    const L = this.bd ? this.bd.rows.flatMap((r, k) => r.q.map(q => ({ q, k }))).filter(o => o.q.ice).sort((a, b) => b.q.ice - a.q.ice).slice(0, TH_THAW) : [];
    for (const { q, k } of L) { q.ice = 0; q.fl0 = .6; fxRing(q.x, q.y, .1, [255, 190, 110], this.u, .6); if (this.inf && !this.lastOn()) this.feed(k); }
    if (L.length) { this.st.thaw = (this.st.thaw || 0) + L.length; this.float(this.C.x, this.C.y - 1.6, 'пион согрел нить', [255, 200, 130], 15); }
  },
  // ---------- какая доска следующая ----------
  curStep() { return this.steps().findIndex(s => !s.d); },
  nextBoard() {
    const R = this.nRows();
    if (this.fins.white !== undefined && !this.fin) { // учёба обмена — своя короткая нить, дальше снова бесконечная
      const w = this.needSwap() && this.swapRow(); this.inf = !w;
      if (w) { this.setBoard([w]); this.bd.sw = true; return; }
    }
    if (this.inf) { for (let i = 0; i < 40; i++) { this.setBoard(Array.from({ length: R + (this.has('anti') ? 1 : 0) }, (_, k) => { const r = { q: /** @type {any[]} */ ([]) }; while (r.q.length < TH_LEN) r.q.push(this.fresh(k === R, r)); if (k === R) this.anCalm(r); return r.q; })); if (this.moves(this.bd.rows).filter(m => m.length === 3).length >= 2) break; } return; }
    const s = this.curStep();
    if (s <= 0) return this.setBoard(this.gen(1, 6, ['udd', 'uud']));
    if (s === 1) { for (let i = 0; i < 40; i++) { this.setBoard(this.gen(1, 3, ['uud', 'π'])); if (!this.moves(this.bd.rows).some(m => m.length === 3)) break; } return; } // тройка разорвана парой: сначала пион
    return this.setBoard(this.hard(1, 9, () => [...this.shuf(['uud', 'udd', pick(['uud', 'udd'])]), 'π'], .5));
  },
  shuf(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; },
  // доска кончилась: clean — вся белая, иначе порвана
  endBoard(clean) {
    const n = this.left();
    if (clean) {
      this.st.clean++; if (this.bd.n >= 9) this.st.big++; this.kn += TH_CLEAN; Sfx.play('goal');
      this.float(this.C.x, this.C.y, `Нить дочиста +${TH_CLEAN} ✦`, GOLD, 20); fxRing(this.C.x, this.C.y, .5, [255, 255, 255], viewRadius() * .7, 1);
    } else {
      this.st.torn++; this.st.lost += n; Sfx.play('snap');
      this.float(this.C.x, this.C.y, `Нить порвалась, улетело: ${n} ${n % 10 === 1 && n % 100 !== 11 ? 'кварк' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? 'кварка' : 'кварков'}`, [200, 210, 240], 16);
      for (const r of this.bd.rows) for (const q of r.q) { const a = Math.random() * TAU; this.away.push({ ...q, vx: Math.cos(a) * 7, vy: Math.sin(a) * 7, t: 0 }); }
    }
    this.bd = null; this.path = []; this.tip = null; this.nextT = TH_NEXT;
    if (this.fin && this.fin.k === 'last' && clean) { this.kn += TH_ALLW; this.st.allW = 1; this.float(this.C.x, this.C.y + 1, `всё стало белым +${TH_ALLW} ✦`, [255, 255, 255], 22); }
    const F = this.fin; if (F && F.k === 'white' && F.lives === TH_LIVES) this.st.pure = F.n;
    if (F && (F.k === 'last' || F.k === 'white' && --F.lives <= 0)) this.endFin(); // «Последняя нить» — до разрыва, «Белая» — до третьего
  },
  startFin(k) { this.inf = true; if (this.swapOn) this.gl = Math.max(this.gl, TH_GL0); this.wk = null; this.fin = { k, n: 0, left: TH_TURNS, lives: TH_LIVES, want: pick(['p', 'n']) }; this.nextT = .4; this.path = []; this.tip = null;
    if (k === 'last' && this.bd) { // чужие нити отошли, стол — последние 48
      for (const r of this.bd.rows) for (const q of r.q) { const a = Math.random() * TAU; this.away.push({ ...q, vx: Math.cos(a) * 7, vy: Math.sin(a) * 7, t: 0 }); }
      this.bd = null; this.iceI = 0; this.nextT = 1;
    }
    Tel.ev('fin', { k: 'th.' + k, st: 'go' });
  },
  // ход в счёт проверки: что собрано (k) и через сколько нитей
  finTurn(k, cross, qs = [], spend = true) {
    const F = this.fin; if (!F) return;
    if (spend) F.left--; // сжигание и сила тяжёлого считаются, но хода не тратят
    if (F.k === 'white' && ['p', 'n', 'delta', 'hyp'].includes(k)) F.n++;
    if (F.k === 'order' && k === F.want) { F.n++; this.oa = { t: 0, k, q: qs.map(q => ({ col: q.col, fl: q.fl, x: q.x, y: q.y })) }; F.want = pick(['p', 'n']); } // отклик заказа (oa): кварки летят в ячейки
    else if (F.k === 'order' && ['p', 'n', 'delta', 'hyp'].includes(k)) this.oShake = TH_OA[3]; // не тот нуклон: плашка вздрагивает
    if (F.k === 'rare') F.n += qs.reduce((s, q) => s + (!q.anti && TH_HV[q.fl] ? TH_HV[q.fl].w : 0), 0);
    if (F.k === 'last' && k !== 'swap' && k !== 'anti') F.n += qs.length;
    if (F.k === 'zoo' && TH_EX[k]) F.n += TH_EX[k][2];
  },
  finOver() { const F = this.fin; return !!F && !this.mrg.length && (F.k === 'white' ? F.n >= TH_RUN : F.k !== 'last' && F.left <= 0); },
  endFin() {
    const F = this.fin; this.fins[F.k] = F.n; this.fin = null; this.nextT = Math.max(this.nextT, 1.6);
    if (F.k === 'white' && F.lives === TH_LIVES) this.st.pure = F.n;
    const pay = TH_FINP[0] + TH_FINP[1] * Math.min(F.n, TH_FINP[2]), best = LB.best('th.' + F.k), rec = !this.cheated && F.n > 0 && LB.add('th.' + F.k, { n: LB.name(), s: F.n, t: null, d: Date.now() }).place === 0; this.kn += pay; Sfx.play('star');
    if (rec) this.float(this.C.x, this.C.y - .8, best ? `новый рекорд, было ${best.s}` : 'твой первый рекорд', [140, 235, 170], 15);
    Tel.ev('fin', { k: 'th.' + F.k, st: 'end', n: F.n, rec });
    this.float(this.C.x, this.C.y - 1.6, `${TH_CH[this.chap].n}: ${this.finTxt(F.k, F.n)} · +${pay} ✦`, GOLD, 20);
  },
  finTxt(k, n) { return k === 'white' ? `белых ${n}` : k === 'order' ? `заказов ${n} из ${TH_TURNS}` : k === 'last' ? `в белом ${thQN(n)}` : `очков ${n}`; },

  // ---------- ход ----------
  /** что выйдет из линии: { ok, k, txt } */
  judge() {
    const m = this.path.map(c => c.q);
    if (m.length < 2) return null;
    const k = this.kind(m), T = /** @type {Record<string, string>} */ ({ p: '→ протон', n: '→ нейтрон', delta: '→ Δ', anti: '→ антинуклон: сожжёт твой нуклон', meson: this.chap >= 2 ? '→ пион: распадётся и оставит глюон' : '→ пион', tetra: '→ тетракварк: два пиона', penta: '→ пентакварк: нуклон и пион', hexa: '→ гексакварк: два нуклона' });
    if (k === 'hyp') return { ok: true, k, txt: `→ ${this.hypSym(m)}: гиперон` };
    if (k === 'meson' && this.farPi(this.bd.rows, this.path[0], this.path[1])) return { ok: true, k, txt: T[k].replace('пион', 'пион через нити') };
    if (k && !(m.length === 3 && !this.lineOk(this.path[0], this.path[1], this.path[2]))) return { ok: true, k, txt: T[k] };
    if (m.length === 2) {
      if (!!m[0].anti !== !!m[1].anti) return { ok: false, k: this.has('exo') ? 'go' : '', txt: 'антикварк гасит только кварк своего цвета' };
      if (m[0].col === m[1].col) return { ok: false, k: this.has('exo') ? 'go' : '', txt: 'одинаковый цвет' };
      if (!this.swapOn) return { ok: false, k: 'go', txt: 'веди дальше: нужен третий цвет' };
      return this.gl > 0 ? { ok: true, k: 'swap', txt: 'отпусти: обмен цветом за 1 глюон' } : { ok: false, k: 'go', txt: 'запас глюонов пуст: веди к третьему цвету', nogl: true };
    }
    if (m.length === 3 && this.has('far') && !m[0].anti === !m[2].anti && m[0].col !== m[2].col) return this.gl > 0 ? { ok: true, k: 'far', txt: 'отпусти: крайние поменяются цветами за 1 глюон' } : { ok: false, k: 'go', txt: 'запас глюонов пуст', nogl: true };
    if (this.has('exo')) return { ok: false, k: 'go', txt: 'веди дальше: нужны 2 кварка и 2 антикварка, 4 кварка и антикварк или 6 кварков' };
    return { ok: false, k: '', txt: m.some(x => x.anti) && m.some(x => !x.anti) ? 'кварки и антикварки тройкой не складываются' : new Set(m.map(q => q.col)).size < 3 ? 'нужны три разных цвета' : 'три одинаковые формы пока не складываются' };
  },
  /** имя гиперона по кваркам @param {any[]} m */
  hypSym(m) { const k = m.map(x => x.fl || x).sort((a, b) => QORD.indexOf(a) - QORD.indexOf(b)).join(''); return HYP_SYM[k] ? HYP_SYM[k][0] : k; },
  turn() { this.st.turns++; this.freeSh = false; this.wk = null; this.idle = 0; this.tip = null; this.decay(); this.age(); },
  // ход прошёл: c и b на нити распадаются по счёту; ход антинити (anTurn)
  age() {
    if (!this.bd) return;
    for (const r of this.bd.rows) for (const q of r.q) if (q.life > 0 && --q.life <= 0) { q.fl = TH_HV[q.fl].to; q.life = this.lifeOf(q.fl); q.fl0 = .6; Sfx.play('decay'); }
    if (this.lastOn()) { if (this.warmT > 0) { this.warmT--; this.float(this.C.x, this.C.y - 1.6, `твои кварки греют нить, ещё ходов: ${this.warmT}`, [255, 200, 130], 14); } else this.freeze(TH_ICE2); }
    else if (this.chap >= 6 && this.has('warm') && this.st.thaw === undefined) this.freeze(1); // учёба: застывает, пока не оттаял первый раз
    if (this.inf && this.has('anti')) this.anTurn();
  },
  // ---------- антинить (автор 04.12: «антинить каждый ход будет пытаться собрать 3 тройки, и если может, то делает это и сжигает
  // нуклон. При этом каждый ход её сдвигаем, таким образом мы позволяем ей получать новые комбинации») ----------
  antiRow() { return this.bd ? this.bd.rows.findIndex(r => r.anti) : -1; },
  /** тройки антинити, что сложатся после хода: три соседа трёх цветов, не застывшие, не больше TH_ANM */
  anFind() {
    const k = this.antiRow(), out = []; if (k < 0) return out; const q = this.bd.rows[k].q;
    for (let i = 0; i + 2 < q.length && out.length < TH_ANM; i++) { const t = q.slice(i, i + 3); if (!t.some(o => o.ice) && this.kind(t) === 'anti') { out.push(t); i += 2; } }
    return out;
  },
  /** тройка ещё цела: те же три подряд на антинити, три цвета @param {any[]} t */
  anOk(t) { const k = this.antiRow(), r = k >= 0 ? this.bd.rows[k] : null, i = r ? r.q.indexOf(t[0]) : -1; return !!r && i >= 0 && r.q[i + 1] === t[1] && r.q[i + 2] === t[2] && !t.some(q => q.ice) && this.kind(t) === 'anti'; },
  anLive() { return this.bd ? (this.anRdy || []).filter(t => this.anOk(t)) : []; },
  /** ход гасит антикварк тройки, что сложится @param {any[]} m */
  anBreak(m) { const L = this.anLive(); return L.length > 0 && m.some(c => c.q.anti && L.some(t => t.includes(c.q))); },
  /** новая антинить без готовых троек: первую даст сдвиг, и её видно за ход @param {{ q: any[] }} r */
  anCalm(r) { for (let n = 0; n < 200 && r.q.some((_, i) => i + 2 < r.q.length && this.kind(r.q.slice(i, i + 3)) === 'anti'); n++) r.q = this.shuf(r.q); },
  // ход антинити: тройки, что светились с прошлого хода, складываются в антинуклоны; потом нить сдвигается на шаг по кругу
  // (крайний антикварк уходит на другой конец) — у неё новые соседи, а против твоих нитей новые антикварки
  anTurn() {
    let k = this.antiRow(); if (k < 0) return;
    for (const t of this.anRdy || []) {
      if (!this.anOk(t)) continue; // погасил пионом или обменом — тройка рассыпалась
      const r = this.bd.rows[k], i = r.q.indexOf(t[0]), m = t.map((q, d) => ({ k, i: i + d, x: r.off + i + d, q }));
      fxRing(t[1].x, t[1].y, .2, [255, 140, 210], this.u * 1.6, .6); Sfx.play('annih');
      this.float(t[1].x, t[1].y - this.u * .8, 'антинить сложила антинуклон', [255, 160, 220], 14); this.take(m, 'anti');
    }
    k = this.antiRow(); const r = this.bd.rows[k];
    if (r.q.length > 1 && !r.q.some(q => q.ice)) { const q = r.q[r.q.length - 1]; r.q = [q, ...r.q.slice(0, -1)]; [q.x, q.y] = this.at(k, r.off - 1); q.t = 0; this.st.anSh = (this.st.anSh || 0) + 1; }
    if (r.q.length < 3 && !this.lastOn()) { // погасла: через TH_AN ходов приходит новая, целиком
      if (++this.anT >= TH_AN) {
        this.anT = 0; const old = new Set(r.q); while (r.q.length < TH_LEN) r.q.push(this.fresh(true, r));
        this.anCalm(r); r.off = -TH_LEN / 2; this.lay();
        for (const q of r.q) if (!old.has(q)) { q.x = q.gx + (this.tall() ? 0 : viewRadius() * 1.2); q.y = q.gy + (this.tall() ? viewRadius() * 1.2 : 0); }
        this.float(this.C.x, this.C.y - 1.6, 'пришла новая антинить', [255, 160, 220], 15); Sfx.play('fresh');
      }
    } else this.anT = 0;
    this.anRdy = this.anFind();
    const t0 = this.anRdy[0], q0 = t0 && t0[1];
    if (q0) Note.show(q0, 'Антинить складывает', 'Три соседних антикварка разных цветов светятся, потому что после твоего хода они сложатся в антинуклон, а он сожжёт твой протон или нейтрон. Проведи линию от своего кварка к любому из них того же цвета: получится пион, и тройка рассыпется.', 1.2, () => this.anLive().some(t => t.includes(q0)));
  },
  // строка под нитями: сколько антинуклонов сложится после хода или когда придёт новая антинить
  anTxt() {
    const n = this.anLive().length, k = this.antiRow(), r = k >= 0 ? this.bd.rows[k] : null;
    return n ? `антинуклонов после хода: ${n}` : r && r.q.length < 3 && !this.lastOn() ? `новая антинить через ${TH_AN - this.anT}` : '';
  },
  act() {
    const J = this.judge(), m = this.path; this.path = [];
    if (!J) { // одно нажатие: «Слабая сила»
      const q = m[0] && m[0].q; if (!q || !this.has('weak') || !['u', 'd'].includes(q.fl)) return;
      if (this.gl < 1) { this.float(q.x, q.y - this.u * .8, 'запас глюонов пуст', [255, 150, 130], 14); this.noGlu(); return; }
      if (this.wk !== q) { this.wk = q; Sfx.play('pop'); return; }
      q.was = q.was || { fl: q.fl }; q.fl = q.fl === 'u' ? 'd' : 'u'; this.gl--; this.glUse([q]); this.st.weak = (this.st.weak || 0) + 1; this.shOld = null; this.finTurn('swap', false); this.turn(); return;
    }
    this.wk = null;
    if (!J.ok) { if (J.nogl) this.noGlu(); if (J.k !== 'go') this.st.bad++; const [x, y] = [m[m.length - 1].q.x, m[m.length - 1].q.y]; this.float(x, y - this.u * .8, J.txt, [255, 150, 130], 14); Sfx.play('fizzle'); return; }
    if (J.k === 'swap' || J.k === 'far') {
      const a = m[0].q, b = m[m.length - 1].q; a.was = a.was || { col: a.col }; b.was = b.was || { col: b.col }; [a.col, b.col] = [b.col, a.col]; a.sw = b.sw = true; this.shOld = null;
      this.gl--; this.glUse([a, b]); this.st.swaps++; this.finTurn('swap', false); // цвета на экране сменятся, когда глюон долетит
      this.turn(); return;
    }
    const cross = new Set(m.map(c => c.k)).size > 1; if (cross) this.st.cross++;
    if (m.some(c => c.q.anti) && J.k !== 'anti') this.thaw();
    if (J.k === 'meson' && this.bd.rows[m[0].k].anti !== this.bd.rows[m[1].k].anti) this.st.am++; // с антинити
    if (m.length === 3 && !m[0].q.anti) { // белое на одной нити: вторая и третья нить приходят по ступеням, затем по белому на каждой (e3 — биты нитей)
      const one = m.every(c => c.k === m[0].k) ? m[0].k : -1;
      if (one === 1) this.st.r2++; if (one === 2) this.st.r3++; if (one >= 0 && one < 3 && this.wantK() === 'e3') this.st.e3 |= 1 << one;
      if (m.some(c => c.q.fl === 'b')) this.st.hb++;
    }
    const hv = m.filter(c => TH_HV[c.q.fl] && !c.q.anti), last = hv[0]; // ▲ s тянет нить: сдвиг; ■ c и ⬢ b — сжигание (автор 07.12)
    if (m.length === 3 && m.some(c => c.q.sw)) this.st.sw3++;
    if (this.newBySh(m)) { this.st.sh3++; this.float(last ? last.q.x : m[0].q.x, m[0].q.y - this.u * 1.6, 'тройка из сдвига', [190, 220, 255], 15); }
    this.shOld = null;
    if (last) this.hvGive(hv);
    this.rpAdd(J.k);
    this.finTurn(J.k, cross, m.map(c => c.q)); this.take(m, J.k); if (this.oa && this.oa.t === 0) this.mrg[this.mrg.length - 1].ord = true; Sfx.chord(this.chordOf(J.k, m), TH_ROOT);
    if (J.k === 'hyp') this.powQ(m.map(c => c.q), 0);
    this.turn(); this.lay(0);
  },
  // снять с нитей и слить @param {any[]} m @param {string} k
  take(m, k) {
    const qs = m.map(c => c.q), N = qs.length; this.bd.rows = this.without(this.bd.rows, m);
    const own = qs.filter(q => q.own).length; if (own) { this.kn += own; this.st.own = (this.st.own || 0) + own; }
    if (this.inf && !this.lastOn()) for (const j of new Set(m.map(c => c.k))) this.feed(j);
    this.mrg.push({ q: qs, k, t: 0, x: qs.reduce((s, q) => s + q.x, 0) / N, y: qs.reduce((s, q) => s + q.y, 0) / N });
  },
  /** сдвинуть нить k на шаг @param {number} k @param {number} d */
  shift(k, d) {
    const r = this.bd && this.bd.rows[k]; if (!r || this.sh < 1 && !this.freeSh || !this.inf && Math.abs(r.sh + d) > TH_SH || r.q.some(q => q.ice)) return false;
    const old = this.moves(this.bd.rows).filter(m => m.length === 3).map(m => m.map(c => c.q)); this.shOld = this.shOld || old;
    r.off += d; r.sh += d; if (this.inf && !this.lastOn()) this.feed(k); if (this.freeSh) this.freeSh = false; else { this.sh--; this.freeSh = this.has('inert'); } this.tipK = null; this.st.shifts++; this.tip = null; this.idle = 0; Sfx.play('grab'); this.lay(0); return true;
  },
  /** ручки сдвига на концах нитей: [нить, направление, x, y] */
  knobs() {
    if (!this.bd || this.sh < 1 && !this.freeSh || !Spot.had('Сдвиг') || this.doneAt !== null) return [];
    return this.bd.rows.flatMap((r, k) => r.q.length && !r.anti && !r.q.some(q => q.ice) ?[-1, 1].filter(d => this.inf || Math.abs(r.sh + d) <= TH_SH).map(d => [k, d, ...this.at(k, d < 0 ? r.off - 1 - (this.has('see') ? 2 : 0) : r.off + r.q.length + (this.has('see') ? 2 : 0))]) : []);
  },
  /** белое к замене нити (после первой тройки из обмена каждые TH_RP) @param {string} k */
  rpAdd(k) { if (['p', 'n', 'hyp'].includes(k) && this.st.sw3 > 0 && this.rp < this.cap.r && ++this.rpN >= TH_RP) { this.rpN = 0; this.rp++; this.float(this.C.x, this.C.y - 1.6, '+1 замена нити', [160, 235, 190], 16); } },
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
      .filter(o => o.t < 0 ? o.k === 'p' || o.k === 'n' : o.k === 'hyp' && o.t === lv - 1).sort((a, b) => (b.t >= 0 ? 1 : 0) - (a.t >= 0 ? 1 : 0) || d(a.m) - d(b.m));
    return T.length ? T[0].m : null;
  },
  /** сила срабатывает: ждёт, пока игрок не ведёт линию; тройка берётся как обычная белая, но хода не тратит */
  tickPow(dt) {
    for (const p of this.pw) p.t += dt;
    for (const f of this.pwFx) f.t += dt; this.pwFx = this.pwFx.filter(f => f.t < .8);
    if (this.path.length || !this.bd || this.lock > 0) return;
    const p = this.pw.find(p => p.t >= 0); if (!p) return; this.pw.splice(this.pw.indexOf(p), 1);
    const m = this.powPick(p.fl, p.x, p.y), sym = { s: '▲ s', c: '■ c', b: '⬢ b' }[p.fl] || p.fl;
    if (!m) { this.float(p.x, p.y - this.u * 1.2, `кварку ${sym} нечего собрать`, HYP_C[p.fl] || GOLD, 13); return; }
    const qs = m.map(c => c.q), k = this.kind(qs), hv = m.filter(c => TH_HV[c.q.fl]);
    this.pwFx.push({ P: [[p.x, p.y], ...qs.map(q => [q.x, q.y])], t: 0 }); this.st.pow = (this.st.pow || 0) + 1;
    if (hv.length) this.hvGive(hv);
    this.rpAdd(k); this.finTurn(k, false, qs, false); this.take(m, k); if (this.oa && this.oa.t === 0) this.mrg[this.mrg.length - 1].ord = true;
    Sfx.chord(this.chordOf(k, m), TH_ROOT); this.tip = null; this.tipK = null;
    if (k === 'hyp') this.powQ(qs, 0);
    const o = { x: qs[1].x, y: qs[1].y };
    Note.show(o, 'Сила тяжёлого кварка', `Тяжёлый кварк ушёл в белую тройку и сам собрал на нити ещё одну. В этом его сила: странный кварк ▲ [s] собирает протон или нейтрон, а очарованный ■ [c] сначала ищет тройку со ▲ [s], а если её нет, тоже собирает протон или нейтрон. Если в собранной тройке снова есть тяжёлый кварк, его сила срабатывает следом, и так по цепочке. Такие тройки не тратят ход и приносят ✦, как твои. Поэтому бери тяжёлые кварки в тройки там, где рядом есть что собрать.`, 1.2);
    this.lay(0);
  },
  /** тяжёлые в белом (автор 07.12): ▲ s — сдвиг, ■ c и ⬢ b — сжигание; каждого не больше потолка запаса @param {any[]} hv */
  hvGive(hv) {
    const S = hv.filter(c => c.q.fl === 's'), B = hv.filter(c => c.q.fl !== 's');
    const ns = Math.max(0, Math.min(this.cap.s, this.sh + S.length) - this.sh); this.sh += ns;
    if (ns > 0) this.float(S[0].q.x, S[0].q.y - this.u * 1.3, ns < 2 ? '+1 сдвиг' : `+${ns} сдвига`, [190, 220, 255], 15);
    const nb = Math.max(0, Math.min(this.cap.bn, this.bn + B.length) - this.bn); this.bn += nb;
    if (nb > 0) { this.bnFl = B[0].q.fl; this.float(B[0].q.x, B[0].q.y - this.u * (ns > 0 ? 2.1 : 1.3), nb < 2 ? '+1 сжигание' : `+${nb} сжигания`, TH_FIRE, 15); }
  },
  /** пары сжигания на нити k: каждый незастывший антикварк — с кварком своего цвета с той же нити, сперва лёгким, потом ближним;
   * антикварк без пары остаётся @param {number} k @returns {any[][]} [[кварк, антикварк], …] клетками { k, i, x, q } */
  burnPairs(k) {
    const r = this.bd && this.bd.rows[k]; if (!r || r.anti) return [];
    const used = new Set(), out = [], C = r.q.map((q, i) => ({ k, i, x: r.off + i, q })).filter(c => !c.q.ice);
    for (const a of C.filter(c => c.q.anti)) {
      const b = C.filter(c => !c.q.anti && c.q.col === a.q.col && !used.has(c)).sort((p, o) => (TH_HV[p.q.fl] ? 1 : 0) - (TH_HV[o.q.fl] ? 1 : 0) || Math.abs(p.i - a.i) - Math.abs(o.i - a.i))[0];
      if (b) { used.add(b); out.push([b, a]); }
    }
    return out;
  },
  /** есть запас сжиганий и нить, где есть что сжечь */
  burnOk() { return this.bn > 0 && !!this.bd && this.bd.rows.some((r, k) => this.burnPairs(k).length > 0); },
  /** почему на нити k сжечь нечего (пар нет) @param {number} k */
  burnWhy(k) { const r = this.bd.rows[k]; return r.q.some(q => q.anti && !q.ice) ? 'антикварку на этой нити не нашлось кварка своего цвета' : 'на этой нити нет антикварков'; },
  /** сжигание по нити k (автор 07.12): пары гаснут пионами, как в ручном гашении, и пионы по правилам уровня оставляют глюоны;
   * хода не тратит; пар нет — запас цел, сказано почему @param {number} k */
  burn(k) {
    const r = this.bd && this.bd.rows[k]; if (!r || r.anti || this.bn < 1 || this.doneAt !== null) return false;
    const P = this.burnPairs(k), [x0, y0] = this.burnAt(k);
    if (!P.length) { this.float(x0, y0 - this.u * .9, this.burnWhy(k), [255, 150, 130], 14); Sfx.play('fizzle'); this.burnNo = 1; return false; }
    this.bn--; this.st.brn++; this.tip = null; this.idle = 0; this.tipK = null; this.path = [];
    this.bd.rows = this.without(this.bd.rows, P.flat());
    if (this.inf && !this.lastOn()) this.feed(k);
    for (const [b, a] of P) { this.mrg.push({ q: [b.q, a.q], k: 'meson', t: 0, x: (b.q.x + a.q.x) / 2, y: (b.q.y + a.q.y) / 2 }); fxRing(a.q.x, a.q.y, .1, TH_FIRE, this.u * .9, .5); }
    for (const [b, a] of P) this.finTurn('meson', false, [b.q, a.q], false); // в счёт вызова, но ход цел
    this.thaw(); fxFlash(x0, y0, this.u * .6, TH_FIRE, .4); Sfx.play('annih');
    this.float(x0, y0 - this.u * .9, P.length < 2 ? 'сгорела 1 пара' : `сгорело пар: ${P.length}`, TH_FIRE, 15);
    this.lay(0); return true;
  },
  /** место значка сжигания нити k: за стрелкой сдвига у её начала @param {number} k @returns {[number, number]} */
  burnAt(k) { const r = this.bd.rows[k]; return this.at(k, r.off - 2 - (this.has('see') ? 2 : 0)); },
  /** значки сжигания: [нить, x, y, пар] — у своих непустых нитей, когда есть запас и понятие объяснено */
  burnIcons() {
    if (!this.bd || this.bn < 1 || !Spot.had('Сжигание') || this.doneAt !== null) return [];
    return this.bd.rows.flatMap((r, k) => r.q.length && !r.anti ? [[k, ...this.burnAt(k), this.burnPairs(k).length]] : []);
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
    if (m.ord && this.oPos) [m.x, m.y] = S2W(this.oPos[0], this.oPos[1]); // заказанный нуклон выходит из плашки и плывёт к своей кучке
    const at = { x: m.x, y: m.y }, pion = n => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU; this.pi.push({ x: m.x, y: m.y, vx: Math.cos(a) * 5, vy: Math.sin(a) * 5, t: 0, pk: pick(['pi+', 'pi-', 'pi0']), g: this.chap >= 2 }); } }; // g — распадётся и оставит глюон
    fxFlash(m.x, m.y, this.u * .7, [255, 255, 255], .5); Sfx.play('catch', 2);
    if (m.k === 'anti') { this.an.push({ x: m.x, y: m.y, k: m.q.filter(q => q.fl === 'u').length >= 2 ? 'p' : 'n', t: 0, vx: 0, vy: 0 }); Note.show(at, 'Антинуклон', 'Три антикварка разных цветов тоже складываются в белую частицу, антинуклон. Он летит к твоему протону или нейтрону, и при встрече оба сгорают. Чтобы этого не случилось, гаси антикварки кварками того же цвета, пока они не сложились в тройку.', .9); return; }
    if (TH_EX[m.k]) {
      const [nm, v] = TH_EX[m.k]; this.kn += v; this.st[m.k] = (this.st[m.k] || 0) + 1; this.float(m.x, m.y - this.u * .8, `${nm} +${v} ✦`, [255, 225, 160], 16);
      pion(m.k === 'tetra' ? 2 : m.k === 'hexa' ? 0 : 1);
      if (m.k === 'penta') this.body('', m, m.q.filter(q => !q.anti).slice(0, 3).map(q => q.fl));
      if (m.k === 'hexa') { const u = m.q.filter(q => q.fl === 'u').length; this.body('', m, ['u', u >= 3 ? 'u' : 'd', 'd']); this.body('', m, ['u', u >= 4 ? 'u' : 'd', 'd']); }
      if (G.stage === this) this.zoo('meson', m.x, m.y + 1.6);
      if (m.k === 'meson') Note.show(at, 'Пион', 'Кварк и антикварк того же цвета, например красный и антикрасный, вместе тоже дают белое. Такая пара называется пионом. Пион живёт мгновение и распадается, а кварки, стоявшие по бокам от пары, становятся соседями.', .9);
      if (m.k === 'tetra') Note.show(at, 'Тетракварк', 'Тетракварк состоит из двух кварков и двух антикварков, и их цвета гасят друг друга. Он сразу распадается на два пиона.', .9);
      if (m.k === 'penta') Note.show(at, 'Пентакварк', 'Пентакварк состоит из четырёх кварков и одного антикварка. Он сразу распадается на нуклон и пион.', .9);
      if (m.k === 'hexa') Note.show(at, 'Гексакварк', 'Гексакварк состоит из шести кварков, по два каждого цвета. Он распадается сразу на два нуклона.', .9);
      return;
    }
    const own = this.body(m.k, m, m.q.map(q => q.fl)), hv = m.q.reduce((s, q) => s + (TH_HV[q.fl] ? TH_HV[q.fl].kn : 0), 0);
    this.made[m.k] = (this.made[m.k] || 0) + 1;
    const v = m.k === 'delta' ? TH_PAYD : TH_PAY + hv; this.kn += v;
    this.float(m.x, m.y - this.u * .8, `${m.k === 'hyp' ? this.hypSym(m.q) : HSYM[m.k] || 'Δ'} +${v} ✦`, own.c || (m.k === 'delta' ? [255, 200, 130] : NP_C[m.k]), 16);
    const hs = m.k === 'hyp' ? HYP_SYM[m.q.map(q => q.fl).sort((a, b) => QORD.indexOf(a) - QORD.indexOf(b)).join('')] : null;
    if (G.stage === this && (m.k !== 'hyp' || hs)) this.zoo(hs ? hs[1] : m.k, m.x, m.y + 1.6);
    this.crowd();
    if (m.k === 'p') Note.show(own, 'Протон', 'Протон состоит из двух кварков ● и одного ◆. Белой частице струна не нужна, поэтому протон слетает с нити и копится в поле вокруг нитей.', .9);
    if (m.k === 'n') Note.show(own, 'Нейтрон', 'Нейтрон состоит из одного кварка ● и двух ◆. В отличие от протона, у нейтрона нет электрического заряда. Протоны и нейтроны вместе называют нуклонами.', .9);
    if (m.k === 'delta') Note.show(own, 'Частица Δ', 'Три кварка одной формы и разных цветов складываются в частицу Δ. Она тяжелее протона, и за неё ты получаешь меньше ✦, чем за протон или нейтрон.', .9);
    if (m.k === 'hyp') Note.show(own, 'Гиперон', 'Гипероном называют белую тройку, в которой есть тяжёлый кварк. За гиперон ты получаешь больше ✦, чем за протон или нейтрон. Кроме того, странный кварк ▲ [s] в нём даёт тебе сдвиг нити, а очарованный ■ [c] даёт сжигание антикварков, если запас ещё не полон. Первый гиперон каждого вида попадает в кодекс, в «Адронный зоопарк», и приносит ещё ✦.', .9);
  },
  // ---------- глюоны (автор 04.12): пион распался — глюон летит в запас у нити; обмен берёт глюон оттуда, и тот летит к кваркам ----------
  /** глюонов на пути в запас: в живых пионах и в полёте */
  glIn() { return this.pi.filter(o => o.g).length + this.gf.filter(g => !g.qs).length; },
  /** место запаса: у нити, поперёк неё за крайней нитью @returns {[number, number]} */
  poolXY() { const R = this.bd ? this.bd.rows.length : 1, d = ((R - 1) / 2 * 1.3 + 1.25) * this.u; return this.tall() ? [this.C.x - d, this.C.y] : [this.C.x, this.C.y + d]; },
  poolOn() { return this.swapOn || this.gf.length > 0; },
  // запасы у нити, которые уже в игре: глюоны (с первого обмена), сдвиги, сжигания, замены (с первого случая) — урок 289
  /** @returns {{ k: string, n: number, N: number, sym: string, name: string, c: RGB, more?: string }[]} */
  pools() {
    const L = /** @type {{ k: string, n: number, N: number, sym: string, name: string, c: RGB, more?: string }[]} */ ([]);
    if (this.poolOn()) L.push({ k: 'g', n: this.gl, N: this.cap.g, sym: 'g', name: 'глюоны', c: [255, 222, 120] });
    if (this.st.shifts || this.sh) L.push({ k: 's', n: this.sh, N: this.cap.s, sym: '↔', name: 'сдвиги', c: [150, 215, 255] });
    if (this.st.brn || this.bn) L.push({ k: 'b', n: this.bn, N: this.cap.bn, sym: '✹', name: 'сжигания', c: [255, 165, 120] });
    if (this.st.sw3) L.push({ k: 'r', n: this.rp, N: this.cap.r, sym: '↻', name: 'замены', c: [215, 195, 255], more: this.rp < this.cap.r ? ` · ещё ${TH_RP - this.rpN} белых` : '' });
    return L;
  },
  /** пион распался: его глюон летит в запас @param {any} o */
  gluFrom(o) { this.gf.push({ x0: o.x, y0: o.y, t: 0, qs: null }); fxFlash(o.x, o.y, this.u * .35, [255, 222, 120], .35); Sfx.play('decay'); },
  /** глюон из запаса летит к перекрашиваемым кваркам @param {any[]} qs */
  glUse(qs) { this.gf.push({ x0: this.gp.x, y0: this.gp.y, t: 0, qs }); Sfx.play('pop'); },
  /** обмен без глюона: запас мигает, совет по одной теме */
  noGlu() { this.glNo = 1; const f = this.glIn() > 0; tipMsg(f ? 'th:glfly' : 'th:nogl', f ? 'Глюон ещё летит в запас у нити. Подожди мгновение, и обмен заработает.' : 'Для обмена нужен глюон, а запас у нити пуст. Глюоны оставляют пионы, поэтому погаси антикварк кварком того же цвета, и распавшийся пион принесёт глюон.'); },
  /** где летящий глюон: дугой от начала к запасу или к кваркам @param {any} g @returns {[number, number]} */
  gluAt(g) {
    const s = smooth(0, 1, g.t / TH_GLF), N = g.qs ? g.qs.length : 0, tx = N ? g.qs.reduce((a, q) => a + q.x, 0) / N : this.gp.x, ty = N ? g.qs.reduce((a, q) => a + q.y, 0) / N : this.gp.y, b = Math.sin(Math.PI * s) * .25;
    return [lerp(g.x0, tx, s) - (ty - g.y0) * b, lerp(g.y0, ty, s) + (tx - g.x0) * b];
  },
  tickGlu(dt) {
    const [px, py] = this.poolXY(), k = 1 - Math.exp(-dt * 6); this.gp.x += (px - this.gp.x) * k; this.gp.y += (py - this.gp.y) * k;
    this.glNo -= dt; this.glPop -= dt; this.burnNo -= dt;
    for (const [k, v] of /** @type {[string, number][]} */ ([['s', this.sh], ['b', this.bn], ['r', this.rp]])) { if (v > (this.pLast[k] ?? v)) this.pPop[k] = .6; else this.pPop[k] = (this.pPop[k] || 0) - dt; this.pLast[k] = v; } // прибавилось — плашка вспыхивает
    for (const g of this.gf) {
      if ((g.t += dt) < TH_GLF) continue;
      g.done = true; const [x, y] = this.gluAt(g);
      if (g.qs) { for (const q of g.qs) { delete q.was; q.fl0 = .6; } Sfx.play('recolor'); fxRing(x, y, .1, [255, 240, 200], this.u, .5); continue; } // долетел до кварков: цвета на экране сменились
      this.st.glu++; this.swapOn = true; this.glPop = .6;
      if (this.gl < this.cap.g) { this.gl++; Sfx.play('pop'); fxRing(x, y, .1, [255, 222, 120], this.u * .8, .5); }
      else this.float(x, y - this.u * .7, 'запас глюонов полон', [255, 222, 120], 13);
    }
    this.gf = this.gf.filter(g => !g.done);
  },
  // поле не бесконечно: самые старые нуклоны уходят за край, в счёте остаются
  // кучка своего места не больше TH_SEE / 4 и четырёх на единицу ширины свободной полосы (band), не меньше 5; на узком ×0,6, чтобы не наползала на нити (урок 252); счёт под кучкой — все
  crowd() {
    const N = Math.round(clamp(this.band() * 4, 5, TH_SEE / 4) * (G.W < 520 ? .6 : 1)); // узкая свободная полоса — кучка меньше
    for (const k of ['p', 'n']) while (this.white.filter(w => w.kind === k).length > N) {
      const i = this.white.findIndex(w => w.kind === k), w = this.white.splice(i, 1)[0]; this.far[k]++; fxFlash(w.x, w.y, .4, NP_C[k], .4);
    }
  },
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
  // антинуклоны летят к ближайшему своему нуклону (сперва того же вида) и сгорают вместе с ним
  tickAnti(dt) {
    for (const o of this.an) {
      o.t += dt; if (o.t < .6) continue;
      const L = this.white.filter(w => !w.dead && (w.kind === 'p' || w.kind === 'n')), S = L.filter(w => w.kind === o.k), w = (S.length ? S : L).sort((a, b) => Math.hypot(a.x - o.x, a.y - o.y) - Math.hypot(b.x - o.x, b.y - o.y))[0];
      o.w = w; if (!w) { if (o.t > 3) o.dead = true; continue; } // o.w — цель: к ней тянется нить на рисунке
      const d = Math.hypot(w.x - o.x, w.y - o.y); o.x += (w.x - o.x) / (d || 1) * 4 * dt; o.y += (w.y - o.y) / (d || 1) * 4 * dt;
      if (d < .5) { o.dead = w.dead = true; this.st.burn = (this.st.burn || 0) + 1; fxFlash(w.x, w.y, 1, [255, 255, 255], .6); fxRing(w.x, w.y, .3, [255, 160, 220], 2, .7); Sfx.play('annih'); this.float(w.x, w.y - .6, `${o.k === 'p' ? 'антипротон' : 'антинейтрон'} сжёг ${w.kind === 'p' ? 'протон' : 'нейтрон'}`, [255, 160, 220], 14); }
    }
    this.an = this.an.filter(o => !o.dead); this.white = this.white.filter(w => !w.dead);
  },
  // что получат «Ядра»: не больше TH_HAND нуклонов, доля n сохраняется
  get groups() {
    const p = this.white.filter(w => w.kind === 'p' || w.kind === 'hyp' && w.fl.filter(f => f === 'u').length >= 1), n = this.white.filter(w => w.kind === 'n' || w.kind === 'delta' && w.fl[0] === 'd'), k = Math.min(1, TH_HAND / Math.max(1, p.length + n.length)), g = new Map();
    for (const [L, kind] of /** @type {[any[], string][]} */ ([[p, 'p'], [n, 'n']])) for (const w of L.slice(0, Math.round(L.length * k))) g.set(w.id, { kind, m: [w] });
    return g;
  },

  // ---------- главы ----------
  chapOf() { const c = this.steps().find(s => !s.d); return c ? c.ch : 6.5; },
  examCh(ch) { return !!TH_CH[ch] && !!TH_CH[ch].fin; },
  tickChapter() {
    this.pend = false;
    if (this.doneAt !== null || this.advanced || G.prev || this.banner < .5 || this.fin) return;
    const c0 = TH_CH[this.chap];
    if (c0 && c0.fin && this.fins[c0.fin] === undefined) { if (!Cine.on && !Spot.on) { this.startFin(c0.fin); } return; }
    const ch = this.chapOf(), ex = ch % 1 > 0;
    if (ch > this.chap && ex && this.bd && !this.inf) { tipMsg('th:end', 'Дальше вызов. Он начнётся, когда эта нить закончится: собери её до конца, или она порвётся сама, когда ходов не останется.'); return; }
    const n0 = Math.floor(this.chap), was = this.chap && Math.floor(ch) > n0 ? `Глава ${thN(n0)} «${TH_CH[n0].n}»` : '';
    if (ch > this.chap && !this.mrg.length) chapPraise(this, ch, was);
    this.pend = this.inf && ch > this.chap; // нить бесконечна: без остановки рук паузы перед главой не дождаться
    if (!Beat.held('chap', ch > this.chap && !this.mrg.length, this.chap === 0 ? 0 : 3)) return;
    this.chap = ch; this.pend = false; const C = TH_CH[ch], n = Math.floor(ch); if (!C) return;
    Known.add('chap:t' + ch); G.taught.push(learntK('chap:t' + ch));
    chapCine(thN(ch), TH_CHN, C.fin ? ` · ${TH_CH[n].n}` : '', C, C.fin ? 'th.' + C.fin : null, was);
  },
  spotOk() { return !this.advanced && this.lock <= 0 && this.banner > 5.6; }, // заставка уровня ушла: пауза не встаёт под неё (урок 289)
  np() { let { p, n } = this.far; for (const w of this.white) if (w.kind === 'p') p++; else if (w.kind === 'n') n++; return { p, n }; },
  steps() {
    const m = this.made, f = this.fins, F = this.fin, st = this.st, how = 'зажми кварк, проведи линию через два соседних кварка и отпусти. У всех трёх кварков должны быть разные цвета: одна точка означает красный, две точки зелёный, три точки синий';
    const run = k => !!F && F.k === k;
    const all = m.p + m.n + m.delta, { p, n } = this.np(), N = p + n;
    // give — что приходит само с началом шага; want — какой ход нужен (подсказка, помеха почаще)
    return [
      { t: 'Собрать белое из трёх соседей', h: how, hx: `${how}. Пока ты ведёшь линию, рядом с ней написано, что получится`, p: [Math.min(all, 2), 2], s: 'белое', d: all > 1, ch: 1 },
      { t: 'Погасить антикварк', h: this.bd && !this.bd.rows.some(r => r.q.some(q => q.anti)) ? 'собери эту нить, и антикварк появится на следующей' : 'полый кварк, антикварк, разрывает тройку. Зажми соседний кварк того же цвета, проведи линию к антикварку и отпусти', hx: 'антикварк полый, и линию через него не провести. Кварк и антикварк того же цвета вместе дают белое, поэтому зажми соседний кварк того же цвета, проведи линию на антикварк и отпусти. Оба исчезнут, и нить сомкнётся', s: 'антикварк', d: (st.meson || 0) > 0, ch: 1, want: 'pi' },
      { t: 'Собрать всю нить без остатка', h: 'собери в белое все кварки нити и погаси антикварк', hx: 'когда ты забираешь тройку, нить стягивается, и кварки по обе стороны от неё становятся соседями. Поэтому перед каждым ходом думай, какие кварки сойдутся после него и когда лучше погасить антикварк: до тройки или после', s: 'нить дочиста', d: st.big > 0, ch: 1 },
      { k: 'Белая нить', wait: run('white'), t: run('white') ? `Белая нить · ${F.n}/${TH_RUN}` : 'Белая нить', h: 'собирай белое и гаси антикварки, пока есть ходы', hx: 'думай на ход вперёд: какие кварки станут соседями, когда тройка уйдёт. Если антикварк стоит между нужными тебе кварками, погаси его, и они сойдутся', s: 'белая нить', d: f.white !== undefined, ch: 1.5 },
      { t: 'Получить глюон', h: 'погаси антикварк кварком того же цвета: получится пион, а распадаясь, он оставит глюон', hx: 'зажми кварк, проведи линию к соседнему антикварку того же цвета и отпусти. Получится пион, он распадётся, и его глюон улетит в запас у нити', s: 'глюон', d: st.glu > 0, ch: 2, want: 'pi' },
      { t: 'Обменом сложить тройку', h: this.gl > 0 ? 'троек на нити нет. Проведи линию от кварка к соседу другого цвета и отпусти, чтобы они обменялись цветами, а потом собери получившуюся тройку' : this.glIn() ? 'глюон летит в запас у нити, подожди мгновение' : 'запас глюонов пуст. Погаси антикварк, и пион оставит глюон', hx: 'каждый обмен тратит один глюон из запаса у нити. Глюон меняет местами цвета двух соседних кварков, а их формы не меняются. Найди такую пару соседей, после обмена которой рядом окажутся красный, зелёный и синий, и собери эту тройку', s: 'обмен', d: st.sw3 > 0, ch: 2, want: 'sw' },
      { t: 'Протон и нейтрон', h: 'протон собирается из ● ● ◆, а нейтрон из ● ◆ ◆', hx: 'кроме цвета, у кварка есть форма: ● означает кварк [u], ◆ означает кварк [d]. Два ● и один ◆ дают протон, а один ● и два ◆ дают нейтрон. Пока ты ведёшь линию, рядом с ней написано, что получится', items: [['p⁺ = ● ● ◆', !!this.mk && m.p > this.mk.p], ['n⁰ = ● ◆ ◆', !!this.mk && m.n > this.mk.n]], s: 'протон и нейтрон', d: !!this.mk && m.p > this.mk.p && m.n > this.mk.n, ch: 2 },
      { t: 'Собрать белое на второй нити', h: 'собери белые частицы на новой нити так же, как на первой', hx: 'вторая нить лежит рядом с первой, и пока тройку можно собрать только из соседей на одной нити. Собери на новой нити несколько белых частиц, чтобы привыкнуть следить сразу за двумя нитями: где сложилась тройка, а где мешает антикварк. Третья нить придёт, когда ты освоишься со второй', p: [Math.min(st.r2, TH_R2), TH_R2], s: 'вторая нить', d: st.r2 >= TH_R2, ch: 2, give: 'row2', want: 'r2' },
      { t: 'Собрать три одинаковые формы', h: 'собери ● ● ● или ◆ ◆ ◆ трёх разных цветов', hx: 'три кварка одной формы и трёх разных цветов тоже дают белое. Получится тяжёлая частица Δ, и за неё дают меньше ✦, чем за протон или нейтрон', s: 'одинаковые формы', d: (m.delta || 0) > 0, ch: 2, give: 'delta', want: 'D' },
      { t: 'Собрать белое на третьей нити', h: 'собери белые частицы на новой нити', hx: 'третья нить легла рядом, и тройку по-прежнему собирай из соседей на одной нити. С тремя нитями ходов становится больше, но следить приходится за всеми сразу, поэтому сначала собери несколько белых частиц на новой нити', p: [Math.min(st.r3, TH_R3), TH_R3], s: 'третья нить', d: st.r3 >= TH_R3, ch: 2, give: 'row3', want: 'r3' },
      { t: 'Собрать белое на каждой нити', h: 'собери по белой частице на каждой из трёх нитей, в любом порядке', hx: 'скоро струна свяжет нити между собой, и тройки можно будет собирать поперёк них. Чтобы к этому времени держать в голове все три нити, собери по белой частице на каждой из них. Засчитываются тройки, собранные с начала этого шага', items: [['первая нить', !!(st.e3 & 1)], ['вторая нить', !!(st.e3 & 2)], ['третья нить', !!(st.e3 & 4)]], s: 'три нити', d: st.e3 === 7, ch: 2, want: 'e3' },
      { t: 'Три в ряд через нити', h: 'проведи прямую линию через три нити, поперёк или наискосок', hx: 'теперь струна связывает и соседние нити. Зажми кварк на крайней нити и проведи прямую линию через среднюю нить на третью, поперёк или наискосок. Цвета трёх кварков должны быть разными', s: 'связь', d: st.cross >= 1, ch: 2, give: 'link', want: 'x' },
      { t: 'Взять улучшение: одно из трёх', h: `${isTouch() ? 'нажми на улучшение' : 'кликни по улучшению или нажми клавишу 1–3'}. Цена ${TH_SHOP[2][0]} ✦, а два других улучшения исчезнут`, hx: 'купленное улучшение действует до конца уровня. Если ✦ не хватает, собирай белые частицы: за каждую ты получаешь ✦', s: 'улучшение', d: this.picks.has(2), ch: 2 },
      { k: 'Заказ', wait: run('order'), t: run('order') ? `Заказ: ${F.want === 'p' ? 'протон ● ● ◆' : 'нейтрон ● ◆ ◆'} · ходов ${F.left} · есть ${F.n}` : 'Заказ', h: 'собирай ту частицу, которая заказана сейчас. Любая другая тройка тратит ход впустую', hx: 'заказ написан в названии шага и на плашке «ЗАКАЗ». Если нужной тройки нет, обменяй цвета соседей, чтобы она сложилась, но помни, что обмен тоже тратит ход', s: 'заказ', d: f.order !== undefined, ch: 2.5 },
      { t: 'Собрать две тройки с тяжёлым кварком', h: 'возьми в тройку ▲ [s] или ■ [c]. Форма остальных кварков не важна, важно, чтобы цвета были разными', hx: 'тяжёлый кварк складывается с любыми двумя кварками других цветов. За такую тройку ты получаешь больше ✦. Странный ▲ [s] в ней даёт сдвиг нити, а очарованный ■ [c] даёт сжигание: оно гасит антикварки на одной нити. Кроме того, тяжёлый кварк сам собирает на нити ещё одну тройку, и она тоже приносит ✦. ■ [c] живёт на нити пять ходов, и цифра над ним показывает, сколько ходов осталось', p: [Math.min(m.hyp || 0, 2), 2], s: 'гипероны', d: (m.hyp || 0) >= 2, ch: 4, give: 'gen2', want: 'hv' },
      { t: 'Сдвигом сложить тройку', h: this.sh || this.shOld ? 'кликни по стрелке у конца нити, а потом собери поперёк нитей тройку, которой до сдвига не было' : 'собери тройку со странным кварком ▲ [s], и он даст сдвиг', hx: 'сдвиг даёт только странный кварк ▲ [s]: каждый такой кварк в белой тройке приносит один сдвиг, а ■ [c] и ⬢ [b] вместо сдвига дают сжигание. Стрелки стоят у концов каждой нити, и сдвиг не тратит ход. Когда нить сдвигается, у её кварков появляются новые соседи на других нитях, и из них можно собрать тройку поперёк или наискосок', s: 'сдвиг', d: st.sh3 > 0, ch: 4, want: 'sh' },
      { t: 'Собрать тройку с ⬢ [b]', h: '⬢ [b] тяжелее всех кварков на нити и живёт на ней четыре хода', hx: 'кварк [b] тоже подходит к любым двум кваркам других цветов. Кварк [t] ещё тяжелее, но распадается раньше, чем найдёт пару, поэтому на нити его нет', s: 'тройка с b', d: st.hb > 0, ch: 4, give: 'gen3', want: 'b' },
      { t: 'Взять улучшение: одно из трёх', h: `${isTouch() ? 'нажми на улучшение' : 'кликни по улучшению или нажми клавишу 1–3'}. Цена ${TH_SHOP[4][0]} ✦, а два других улучшения исчезнут`, hx: 'купленное улучшение действует до конца уровня. Если ✦ не хватает, собирай белые частицы: за каждую ты получаешь ✦', s: 'улучшение', d: this.picks.has(4), ch: 4 },
      { k: 'Редкие', wait: run('rare'), t: run('rare') ? `Редкие · ходов ${F.left} · очков ${F.n}` : 'Редкие', h: 'кварк [s] даёт 1 очко, [c] 2 очка, [b] 3 очка. Бери их в тройки, пока они не распались', hx: 'в одну тройку можно взять даже три тяжёлых кварка. Если рядом с тяжёлым кварком нет нужного цвета, обменяй цвета соседей или сдвинь нить', s: 'редкие', d: f.rare !== undefined, ch: 4.5 },
      { t: 'Погасить три антикварка с антинити', h: 'проведи линию от своего кварка к антикварку того же цвета и отпусти, и оба погаснут', hx: 'антинить лежит рядом с твоими нитями. Проведи линию от кварка своей нити к антикварку того же цвета: рядом, наискосок или прямо поперёк через другие нити. После каждого хода антинить сдвигается, и три соседних антикварка разных цветов складываются в антинуклон, который сожжёт твой нуклон. Такая тройка начинает светиться за ход до этого, и если погасить в ней любой антикварк, она не сложится', p: [Math.min(st.am, 3), 3], s: 'антинить', d: st.am >= 3, ch: 5, give: 'anti', want: 'am' },
      { t: 'Собрать экзотику', h: 'веди линию дальше трёх кварков: возьми 6 кварков, по два каждого цвета, или 2 кварка и 2 антикварка тех же цветов', hx: 'после третьего кварка линию можно вести дальше и поворачивать. Что получится, написано у линии: отпусти, когда там появится название частицы. Проще всего собрать гексакварк из шести кварков, по два красных, зелёных и синих', s: 'экзотика', d: (st.tetra || 0) + (st.penta || 0) + (st.hexa || 0) > 0, ch: 5, give: 'exo', want: 'exo' },
      { k: 'Зоопарк', wait: run('zoo'), t: run('zoo') ? `Зоопарк · ходов ${F.left} · очков ${F.n}` : 'Зоопарк', h: 'пион даёт 1 очко, гексакварк 2, тетракварк 3, пентакварк 4', hx: 'больше всего очков дают частицы с антикварком, поэтому начинай линию у антинити. Если подходящих антикварков рядом нет, собери гексакварк из кварков своих нитей', s: 'зоопарк', d: f.zoo !== undefined, ch: 5.5 },
      { t: 'Растопить конец нити', h: 'сделай пион или экзотическую частицу с антикварком', hx: 'застывший кварк нельзя взять в линию, и с застывшего конца не приходят новые кварки. Проведи линию от кварка к соседнему антикварку того же цвета: получится пион, и он согреет последние застывшие концы', p: [Math.min(st.thaw || 0, TH_THAW), TH_THAW], s: 'тепло', d: (st.thaw || 0) >= 1, ch: 6, give: 'warm', want: 'pi' },
      { k: 'Последняя нить', wait: run('last'), t: run('last') ? `Последняя нить · в белом ${thQN(F.n)}${this.lastStar() ? `, ★ за ${TH_LAST_STAR}` : ''}` : 'Последняя нить', h: 'новые кварки больше не приходят. Сделай белыми как можно больше кварков', hx: 'концы нитей застывают, поэтому сначала бери кварки с краёв. Длинная линия забирает больше кварков за один ход, а пион растопит застывшие концы. Если собирать больше нечего, закончи вызов кнопкой «Закончить»', s: 'последняя нить', d: f.last !== undefined, ch: 6.5 },
      { t: 'Запас протонов и нейтронов', h: `собери вокруг нитей ${TH_GOAL} протонов и нейтронов`, p: [Math.min(N, TH_GOAL), TH_GOAL], s: 'запас собран', d: N >= TH_GOAL, ch: 6.5 },
    ];
  },
  // какой ход нужен шагу: '' — любой
  wantK() { if (this.fin) return ''; const s = this.steps().find(s => !s.d); return s && s.want && this.chap >= s.ch ? s.want : ''; },
  /** ход под нужду шага или null @param {any[][]} mv */
  wantMove(mv) {
    const w = this.wantK(), T = mv.filter(m => m.length === 3 && !m[0].q.anti), all = k => T.find(m => m.every(c => c.k === k));
    if (w === 'pi') return mv.find(m => m.length === 2);
    if (w === 'am') return mv.find(m => m.length === 2 && this.bd.rows[m[0].k].anti !== this.bd.rows[m[1].k].anti);
    if (w === 'r2') return all(1); if (w === 'r3') return all(2);
    if (w === 'e3') return T.find(m => m.every(c => c.k === m[0].k) && m[0].k < 3 && !(this.st.e3 & 1 << m[0].k));
    if (w === 'D') return T.find(m => this.kind(m.map(c => c.q)) === 'delta');
    if (w === 'x') return T.find(m => new Set(m.map(c => c.k)).size > 1);
    if (w === 'hv') return T.find(m => m.some(c => TH_HV[c.q.fl])); if (w === 'b') return T.find(m => m.some(c => c.q.fl === 'b'));
    if (w === 'exo') return this.exoPath();
    if (w === 'sh') return this.shOld ? T.find(m => this.newBySh(m)) : this.sh ? null : T.find(m => m.some(c => c.q.fl === 's')); // сдвиг — только от ▲ s
    return w === 'sw' && this.gl > 0 ? this.swapBest() : null;
  },
  swapBest() { return this.swapOf(this.bd.rows, false); },
  /** обмен двух соседей одной нити, после которого троек больше всего, а короткая нить собирается вся
   * @param {any[]} rows @param {boolean} full только тот, после которого нить собирается вся */
  swapOf(rows, full) {
    let best = null, v = full ? 99 : -1; const small = rows.reduce((s, r) => s + r.q.length, 0) < 10;
    rows.forEach((r, k) => r.q.forEach((q, i) => { const a = this.cell(rows, k, r.off + i), b = this.cell(rows, k, r.off + i + 1); if (!b || q.ice || b.q.ice || q.col === b.q.col || !q.anti !== !b.q.anti) return;
      [q.col, b.q.col] = [b.q.col, q.col]; const t = this.moves(rows).filter(m => m.length === 3).length, n = t + (small && t && this.solve(rows, 300) ? 100 : 0); [q.col, b.q.col] = [b.q.col, q.col]; if (n > v) { v = n; best = [a, b]; } }));
    return best;
  },
  // новое приходит само, когда до него дошёл шаг
  tickGive() {
    if (this.needSwap() && this.bd && !this.bd.sw && !this.fin && !this.mrg.length && !this.path.length && !Cine.on) { // чужая нить отошла, пришла учебная
      for (const r of this.bd.rows) for (const q of r.q) { const a = Math.random() * TAU; this.away.push({ ...q, vx: Math.cos(a) * 7, vy: Math.sin(a) * 7, t: 0 }); }
      this.bd = null; this.path = []; this.nextT = .8; return;
    }
    if (this.fin || !this.bd || this.lock > 0 || this.mrg.length || this.path.length || Cine.on || Spot.on || Talk.blocked()) return;
    const s = this.steps().find(s => !s.d); if (s && s.give && this.inf && this.chap >= s.ch && !this.has(s.give)) this.grant(s.give);
  },
  starPool() {
    return [
      { t: '«Белая нить»: пять белых, не порвав ни одной нити', bad: () => this.fins.white !== undefined && this.st.pure < 5, ok: () => this.st.pure >= 5 },
      { t: '«Белая нить»: десять белых', bad: () => this.fins.white !== undefined && this.fins.white < 10, ok: () => this.fins.white >= 10 },
      { t: '«Заказ»: шесть из двенадцати', bad: () => this.fins.order !== undefined && this.fins.order < 6, ok: () => this.fins.order >= 6 },
      { t: '«Редкие»: двадцать очков', bad: () => this.fins.rare !== undefined && this.fins.rare < 20, ok: () => this.fins.rare >= 20 },
      { t: '«Последняя нить»: тридцать белых кварков', bad: () => this.fins.last !== undefined && this.fins.last < TH_LAST_STAR, ok: () => this.fins.last >= TH_LAST_STAR },
      { t: 'собрать пентакварк', bad: () => this.doneAt !== null && !this.st.penta, ok: () => this.st.penta > 0 },
    ];
  },
  /** испытание «Последней нити» в этом забеге */
  lastStar() { return !!this.stars && this.stars.some(s => s.t.startsWith('«Последняя нить»')); },
  bal() { return Math.floor(this.kn - this.spent); },
  // магазин: улучшения главы, одно из трёх; и замена нити (заработана белым)
  upCh() { const n = this.chap; return TH_SHOP[n] && !this.picks.has(n) && !this.fin ? n : 0; },
  upStep() { const s = this.steps().find(s => !s.d); return !!s && s.s === 'улучшение'; },
  /** цена следующего глюона в запас (урок 289) */
  gxCost() { return TH_GUP + TH_GUPS * (this.cap.g - 1); },
  shopItems() {
    if (this.doneAt !== null || !this.bd || this.lock > 0) return [];
    const n = this.upCh(), it = /** @type {any[]} */ (n && this.upStep() ? TH_SHOP[n][1].map(k => ({ k, ...TH_UP[k], c: TH_SHOP[n][0] })) : []);
    if (this.swapOn && !this.fin && this.cap.g < TH_GMAX) it.push({ k: 'gx', ic: 'g', name: 'Запас глюонов', about: `мест в запасе станет ${this.cap.g + 1} из ${TH_GMAX}`, c: this.gxCost(), free: true }); // не «одно из трёх»: выбор главы не тратит
    if (this.lastOn()) it.push({ k: 'tear', ic: '✂', name: 'Закончить', about: 'закончить вызов сейчас', c: 0, opt: true });
    else if (this.rp > 0 && !this.needSwap()) it.push({ k: 'tear', ic: '✂', name: 'Заменить нить', about: `есть замен: ${this.rp}`, c: 0, opt: true });
    return it;
  },
  buy(i) {
    const it = this.shopItems()[i]; if (!it || !G.started || G.paused || G.prev || !this.bd) return;
    if (it.k === 'tear') { if (this.mrg.length) return; if (!this.lastOn()) this.rp--; this.endBoard(false); return; }
    if (this.bal() < it.c) { this.float(this.C.x, this.C.y - 1.5, `нужно ${it.c} ✦`, [255, 150, 130], 14); Sfx.play('fizzle'); noFunds(this.C, it.c, this.bal()); return; }
    if (it.k === 'gx') { this.spent += it.c; this.cap.g++; Sfx.play('upgrade'); this.glPop = .6; this.float(this.gp.x, this.gp.y - this.u, `запас глюонов ${this.cap.g} из ${TH_GMAX}`, [255, 222, 120], 16); return; } // выбор главы не тратит
    this.spent += it.c; this.picks.add(this.chap); this.buys.add(it.k); Sfx.play('upgrade'); this.tip = null; this.idle = 0; this.path = [];
    if (this.cap[it.k] && !(it.k === 'g' && this.cap.g >= TH_GMAX)) this.cap[it.k]++; // выбор главы не поднимает запас глюонов выше TH_GMAX
    if (it.k === 's') this.cap.bn++; // запас сдвигов растёт вместе с запасом сжиганий: оба от тяжёлых кварков
    if (it.k === 'see' && this.inf) this.bd.rows.forEach((r, k) => this.feed(k));
    if (it.k === 'life') for (const r of this.bd.rows) for (const q of r.q) if (q.life > 0) q.life += 3;
    this.float(this.C.x, this.C.y - 1.5, `${it.ic} ${it.name}`, GOLD, 18); fxRing(this.C.x, this.C.y, .5, GOLD, viewRadius() * .6, 1.2);
    const at = { x: this.C.x, y: this.C.y }, q = this.bd.rows[0].q.find(q => ['u', 'd'].includes(q.fl) && !q.anti) || at;
    Note.show(it.k === 'weak' ? q : at, it.name, { weak: 'Нажми на кварк ● или ◆ два раза подряд, и за один глюон он сменит форму: ● станет ◆, а ◆ станет ●. Так нейтронную тройку можно превратить в протонную.', far: 'Проведи линию через три кварка подряд и отпусти. За один глюон крайние кварки поменяются цветами, а средний останется прежним.', see: 'Теперь за каждым концом нити видно два кварка, которые придут следующими.', inert: 'Теперь после сдвига нити можно сразу сдвинуть её ещё раз, и второй сдвиг ничего не стоит.', g: `Теперь в запасе у нити помещается больше глюонов: до ${this.cap.g}.`, s: `Теперь можно держать про запас больше сдвигов и сжиганий: до ${this.cap.s} сдвигов и до ${this.cap.bn} сжиганий.`, r: `Теперь можно держать про запас больше замен нити: до ${this.cap.r}.`, life: 'Тяжёлые кварки [c] и [b] теперь живут на нити на три хода дольше, и цифра рядом с каждым из них выросла на три.' }[it.k], 2.4);
  },
  /** новое пришло: поставить и объяснить @param {string} k */
  grant(k) {
    this.buys.add(k); Sfx.play('upgrade'); this.tip = null; this.idle = 0; this.path = [];
    this.float(this.C.x, this.C.y - 1.5, TH_NEW[k], GOLD, 18); fxRing(this.C.x, this.C.y, .5, GOLD, viewRadius() * .6, 1.2);
    if (k === 'row2' || k === 'row3') this.addRow();
    if (k === 'anti') this.addRow(true);
    const at = { x: this.C.x, y: this.C.y }, B = this.left() ? this.bd.rows[0].q : [], q5 = B.find((q, i) => i >= 5 && !q.anti) || B[0];
    if ((k === 'gen2' || k === 'gen3') && q5) { const fl = k === 'gen2' ? 's' : 'b'; q5.fl = fl; q5.life = this.lifeOf(fl); q5.fl0 = .6; Note.show(q5, fl === 's' ? 'Странный кварк' : 'Прелестный кварк', fl === 's' ? 'На нити появились тяжёлые кварки второго поколения: странный ▲ [s] и очарованный ■ [c]. Тяжёлый кварк складывается с кварками любой формы, а за тройку с ним ты получаешь больше ✦.' : 'Прелестный кварк ⬢ [b] относится к третьему поколению, и он тяжелее всех кварков на нити. Цифра рядом с ним показывает, через сколько ходов он распадётся. Как и ■ [c], в белой тройке он даёт тебе сжигание, а своей силой собирает на нити тройку с ■ [c], если она есть.', 1); }
    if (k === 'warm') Note.show(at, 'Тепло пионов', 'Пион отдаёт нити тепло, и последние застывшие концы оттаивают. Тетракварк и пентакварк тоже греют нить, потому что в них есть антикварк.', 2.6);
    if (k === 'exo') Note.show(at, 'Экзотика', 'Теперь линию можно вести дальше трёх кварков, до шести, и после третьего кварка она может поворачивать. Так собираются экзотические частицы. Отпускай линию, когда все кварки в ней вместе дают белое: что получится, написано у линии.', 2.6);
    if (k === 'delta') Note.show(B[0] || at, 'Одинаковые формы', 'Три кварка одной формы, ● ● ● или ◆ ◆ ◆, тоже дают белое, если у них три разных цвета.', 1.2);
    if (k === 'row2') Note.show(at, 'Вторая нить', 'Рядом появилась вторая нить. Пока тройку можно собрать только из соседей на одной нити, линия с нити на нить не переходит.', 2.4);
    if (k === 'row3') Note.show(at, 'Третья нить', 'Рядом появилась третья нить. Тройку по-прежнему собирай из соседей на одной нити.', 2.6);
    if (k === 'link') Note.show(at, 'Связь нитей', 'Теперь струна связывает и соседние нити. Три кварка в ряд можно собирать поперёк нитей и наискосок, а не только вдоль одной нити.', 2.4);
    if (k === 'anti') { const R = this.bd.rows, q = R[R.length - 1].q[6]; if (q) Note.show({ get x() { return q.x; }, get y() { return q.y; } }, 'Антинить', 'Эта нить целиком состоит из антикварков. После каждого твоего хода она сдвигается на шаг по кругу, и три соседних антикварка разных цветов складываются в антинуклон, который сожжёт твой протон или нейтрон. Тройка, которая сложится, начинает светиться за ход до этого.', 1.4); }
  },
  // новая нить встаёт рядом с той, что на столе
  addRow(anti = false) {
    const B = this.bd; if (!B) return;
    const r = { off: -TH_LEN / 2, sh: 0, L: [], R: [], anti, q: /** @type {any[]} */ ([]) };
    while (r.q.length < TH_LEN) r.q.push(this.fresh(anti, r));
    if (anti) { this.anCalm(r); this.anRdy = []; this.anT = 0; }
    B.rows.push(r); this.lay();
    for (const q of r.q) { q.x = q.gx + (this.tall() ? 0 : viewRadius() * 1.2); q.y = q.gy + (this.tall() ? viewRadius() * 1.2 : 0); }
    this.lock = TH_IN;
  },
  renderShop(el) {
    const items = this.shopItems(); if (!G.started || this.advanced || G.prev || !items.length) { el.style.display = 'none'; return; }
    const html = items.map((r, k) => `<button data-i="${k}" data-k="${r.k}" class="res ${r.opt ? 'sec' : 'pri'} ${this.bal() >= r.c ? 'ok' : 'no'}" title="${r.name}: ${r.about.replace(/[[\]]/g, '')}">${r.opt || r.free ? '' : '<u>одно из трёх</u>'}<span class="k">${k + 1}</span><span class="ic">${r.ic}</span><b>${r.name}</b><i>${symHtml(r.about)}</i>${r.c ? `<em>${r.c} ✦</em>` : ''}</button>`).join('');
    if (el._h !== html) { el._h = html; el.innerHTML = html; }
    if (!el.onclick) el.onclick = e => { const bt = e.target.closest('button'); if (bt && G.stage.buy) G.stage.buy(+bt.dataset.i); };
    el.style.display = 'flex';
    for (const r of items) if (r.c && (Shop.of !== G.stage || !(r.k in Shop.at))) { Shop.mark(r.k); Shop.at[r.k] -= Shop.LATE - 1; } // шаг требует покупку: кнопки через секунду
  },

  // ---------- шаг ----------
  canDrop() { return this.path.length > 0; },
  drop() { if (!this.path.length) return false; this.path = []; return true; },
  /** клетка под точкой мира @param {number} x @param {number} y @param {number} k доля клетки */
  pickAt(x, y, k) {
    let best = null, bd = this.u * k;
    if (this.bd) this.bd.rows.forEach((r, kk) => r.q.forEach((q, i) => { const d = Math.hypot(q.gx - x, q.gy - y); if (!q.ice && d < bd) { bd = d; best = { k: kk, i, x: r.off + i, q }; } }));
    return best;
  },
  chip() { return this.has('link') && !this.has('exo') && this.bd ? [G.W / 2, W2S(this.C.x, this.C.y)[1] - (this.tall() ? this.endW() + .3 : 2.6) * this.u * cam.z] : null; },
  /** нота линии: сумма шагов ароматов взятых кварков, полутона @param {any[]} L */
  semis(L) { return L.reduce((s, c) => s + (c.q.anti ? TH_NOTE.anti : TH_NOTE[c.q.fl] || TH_NOTE.u), 0); },
  /** аккорд взятого: по тому, что вышло; Δ — по ароматам @param {string} k @param {any[]} m */
  chordOf(k, m) { return k === 'delta' ? TH_CHORD[m.every(c => c.q.fl === 'u') ? 'uuu' : 'ddd'] : TH_CHORD[k] || TH_CHORD.p; },
  /** место тела в поле (урок 252): группа p, n или тяжёлые; середина свободной полосы между нитями и краем кадра @param {any} w */
  home(w) {
    const g = w.kind === 'p' || w.kind === 'n' ? w.kind : 'h', B = this.bd, [hw, hh] = halfView(refZ()), tall = this.tall(), z = refZ();
    const L = B ? this.endW() * this.u : 2, T = B ? (B.rows.length / 2 * 1.3 + .6) * this.u : .8, bx = tall ? T : L, by = tall ? L : T;
    const top = cam.y - hh + Math.min((G.taskY || 120) + 34, G.H * .4) / z, bot = cam.y + hh - (G.H - Math.min(aboveShop(), G.H - 84)) / z - .75, lf = cam.x - hw + .6, rt = cam.x + hw - .6;
    const up = { x: this.C.x - bx * .6, y: (top + this.C.y - by) / 2 }, l = { x: (lf + this.C.x - bx) / 2, y: this.C.y }, r = { x: (this.C.x + bx + rt) / 2, y: this.C.y };
    if (tall) return { x: g === 'h' ? r.x : l.x, y: this.C.y + by * (g === 'n' ? .35 : -.45) }; // нити во всю высоту: полос над и под ними нет, кучки в колонках сбоку
    return g === 'p' ? l : g === 'n' ? r : up;
  },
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
    const [x, y] = S2W(mouse.x, mouse.y), free = this.bd && this.lock <= 0 && this.doneAt === null && !this.pend && !this.allD;
    this.hov = free && !isTouch() && mouse.has && !mouse.idle ? this.pickAt(x, y, .55) : null;
    if (mouse.cancel) { mouse.cancel = false; this.path = []; }
    if (mouse.clicked) {
      mouse.clicked = false; this.path = [];
      if (free) {
        const c = this.chip(); if (c && Math.abs(mouse.x - c[0]) < 90 && Math.abs(mouse.y - c[1]) < 18) { this.straight = !this.straight; this.tip = null; Sfx.play('pop'); return; }
        const kb = this.knobs().find(k => Math.hypot(k[2] - x, k[3] - y) < this.u * .5);
        if (kb) { this.shift(kb[0], kb[1]); return; }
        const bi = this.burnIcons().find(b => Math.hypot(b[1] - x, b[2] - y) < this.u * .5);
        if (bi) { this.burn(bi[0]); return; }
        const o = this.pickAt(x, y, .62); if (o) { this.path = [o]; this.idle = 0; Sfx.play('note', this.semis(this.path)); }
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
    } else this.act();
  },
  // живая карточка (урок 289) неактуальна, когда игрок сделал то, о чём она: счётчик st[k] сдвинулся
  /** @param {string} k @returns {() => boolean} */
  after(k) { const st = /** @type {Record<string, number>} */ (this.st), v = st[k] || 0; return () => (st[k] || 0) === v; },
  // …или значение f() изменилось (потратил замену)
  /** @param {() => number} f @returns {() => boolean} */
  keep(f) { const v = f(); return () => f() === v; },
  teach(dt) {
    if (!this.bd || this.lock > 0 || this.mrg.length) return;
    const R = this.bd.rows, mv = () => this.moves(R);
    Spot.show(this.mid(), 'Нить кварков', 'Кварки не могут существовать поодиночке: их удерживает струна, и они выстроились на ней в нить. Каждый кварк окрашен в один из трёх цветов: красный, зелёный или синий.', 3);
    const m0 = Spot.had('Белое') ? null : mv().find(m => m.length === 3);
    if (m0 && Spot.had('Нить кварков')) Note.show(m0[1].q, 'Белое', 'Три соседних кварка разных цветов вместе дают белую частицу. Зажми один из них, проведи линию через два других и отпусти, и белая частица слетит с нити.', 1.2, this.after('turns')); // сделал ход — уже неактуальна (урок 289)
    const aq = Spot.had('Белое') && !Spot.had('Антикварк') && R.filter(r => !r.anti).flatMap(r => r.q).find(q => q.anti);
    if (aq) Note.show(aq, 'Антикварк', 'Полый, не закрашенный кварк называется антикварком, и цвет у него обратный: полый красный означает антикрасный. Через антикварк линию не провести, поэтому он разрывает тройки. Чтобы погасить его, зажми соседний кварк того же цвета, проведи линию к антикварку и отпусти.', 1.2, () => !!this.bd && this.bd.rows.some(r => r.q.includes(aq)));
    if (this.st.glu > 0) Note.show(this.gp, 'Глюон', `По правилам этого уровня пион, распадаясь, оставляет глюон. Глюоны копятся здесь, в запасе у нити, а число рядом показывает, сколько их. Каждый глюон позволяет один раз поменять местами цвета двух соседних кварков. Пока в запасе помещается ${this.cap.g < 2 ? 'только один глюон' : `не больше ${this.cap.g} глюонов`}.`, 1);
    if (this.st.glu > 0 && Spot.had('Глюон')) { const s = this.swapBest(); if (s) Note.show(s[0].q, 'Обмен цветом', 'Если на нити нет тройки разных цветов, её можно сложить самому. Проведи линию от кварка к соседу другого цвета и отпусти: глюон из запаса поменяет их цвета местами. Выбирай пару так, чтобы после обмена рядом оказались красный, зелёный и синий.', 1.1, this.after('swaps')); }
    if (this.rp > 0 && 'tear' in Shop.at && !Shop.late('tear')) Note.show({ x: 0, y: 0, sel: '#shop [data-k="tear"]' }, 'Замена нити', `За ${TH_RP} белых частиц ты заработал замену нити. Если нажать на неё, все кварки на нитях улетят и придут новые. Замена не тратит ход, поэтому береги её для трудного места.`, 0, this.keep(() => this.rp));
    if (this.upCh() && this.upStep() && this.shopItems().some(r => r.c && r.k in Shop.at && !Shop.late(r.k))) Note.show({ x: 0, y: 0, sel: '#shop button' }, 'Магазин', 'За ✦ можно купить одно улучшение из трёх, и только один раз за главу. Два других после покупки исчезнут, поэтому выбирай то, что подходит твоей игре.', 0, () => !!this.upCh());
    if (this.sh > 0) { const [x, y] = this.at(0, R[0].off - 1); Note.show({ x, y }, 'Сдвиг', 'Странный кварк ▲ [s] в белой тройке принёс тебе сдвиг. Кликни по стрелке у конца нити, и нить сдвинется на один кварк, а у её кварков появятся новые соседи на других нитях. Сдвиг не тратит ход, а каждый ▲ [s] в белой тройке приносит ещё один.', .8, this.after('shifts')); }
    if (this.bn > 0 && !Spot.had('Сжигание')) { // сжигание (автор 07.12): значок у нити с парами, иначе у первой своей
      const L = R.map((r, k) => [k, r.q.length && !r.anti ? this.burnPairs(k).length : -1]).filter(o => o[1] >= 0).sort((a, b) => b[1] - a[1]), k = L.length ? L[0][0] : 0, [x, y] = this.burnAt(k);
      Note.show({ x, y }, 'Сжигание', `${this.bnFl === 'b' ? 'Прелестный кварк ⬢ [b]' : 'Очарованный кварк ■ [c]'} в белой тройке принёс тебе сжигание. Сжигание гасит антикварки на одной нити: каждый антикварк находит на той же нити кварк своего цвета, и вместе они становятся пионом. Антикварк, которому кварка его цвета не нашлось, остаётся на месте. Кликни по значку ✹ у конца нити, которую хочешь очистить. Сжигание не тратит ход, а каждый пион, распадаясь, оставит глюон.`, .8, this.after('brn'));
    }
    if (this.has('anti') && Spot.had('Антинить') && this.st.am > 0 && !Spot.had('Пион через нити') && !Spot.on) { // антикварк гасится и с дальней нити
      const f = mv().find(m => m.length === 2 && Math.abs(m[0].k - m[1].k) > 1), a = f && f.find(c => c.q.anti), b = f && f.find(c => !c.q.anti);
      if (a && b) Note.show(a.q, 'Пион через нити', 'Антикварк с антинити можно погасить кварком того же цвета с любой твоей нити, а не только с ближней. Зажми кварк, проведи линию прямо поперёк нитей до антикварка и отпусти. Линия перепрыгнет через кварки между ними, и они останутся на месте.', 1.2, () => !!this.bd && this.moves(this.bd.rows).some(m => m.length === 2 && m.some(c => c.q === a.q) && m.some(c => c.q === b.q)));
    }
    if (this.inf && this.nOwn && !Spot.had('Твой кварк')) { const q = R.flatMap(r => r.q).find(q => q.own); if (q) Note.show(q, 'Твой кварк', `Кварк с золотым кольцом ты спас в «Частицах».\nЗа каждый такой кварк в белой тройке ты получишь больше ✦.${this.warmT ? `\nВ последней главе твои кварки согреют нить, и ${this.warmT} ${this.warmT < 2 ? 'ход' : this.warmT < 5 ? 'хода' : 'ходов'} её концы не будут застывать.` : ''}`, 1.2); }
    // ходы кончились: сказать, а если и обмен не поможет — нить рвётся
    if (!mv().length && !(this.has('exo') && this.exoPath())) {
      if (this.hopeless()) {
        Note.show(this.mid(), 'Ходов не осталось', 'Из этой нити больше не собрать ни одной белой частицы, поэтому она рвётся, и её кварки улетят.', 2.4, () => this.hopeless());
        if ((this.deadT += dt) > 1.8) { if (this.fin && !['white', 'last'].includes(this.fin.k)) { this.fin.left--; this.float(this.C.x, this.C.y - 1, 'разрыв стоил хода', [255, 170, 150], 15); } this.endBoard(false); }
      } else if (this.burnOk()) {
        tipMsg('th:burn', 'Троек на нитях нет, но у тебя есть сжигание. Кликни по значку ✹ у нити с антикварками: они погаснут вместе с кварками своего цвета, и у оставшихся кварков появятся новые соседи.');
      } else if (!this.needSwap() && this.gl > 0) {
        tipMsg('th:swap', 'Троек разных цветов на нити нет. Проведи линию через двух соседей разного цвета и отпусти: за один глюон они обменяются цветами.');
      }
    } else this.deadT = 0;
    // подсказка хода: долго стоит — светится тройка, ведущая к чистой нити; в проверке вдвое позже
    if (!Talk.blocked()) this.idle += dt;
    if (this.bn > 0 && !mv().length) { const B = R.map((r, k) => [k, this.burnPairs(k).length]).sort((a, b) => b[1] - a[1])[0]; this.tipB = B && B[1] > 0 ? B[0] : -1; } else this.tipB = -1; // ходов нет: светится значок сжигания
    if (this.wantK() !== 'sh' || this.sh < 1 || this.shOld) this.tipK = null; else if (!this.tipK && this.idle > 4) this.tipK = this.bestKnob();
    const lim = (this.fin ? 2 : 1) * (this.wantK() === 'sw' ? 5 : this.made.p + this.made.n < 3 ? 6 : TH_LEAD);
    if (!this.tip && this.idle > lim && this.gl >= 0) { this.noD = !!this.fin && this.fin.k === 'order'; const s = this.wantMove(mv()) || this.has('exo') && this.exoPath() || this.best(R); this.noD = false; if (s) this.tip = s.map(c => c.q); }
  },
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
    if (this.bd) { this.bd.t += dt; for (const r of this.bd.rows) for (const q of r.q) { const k = 1 - Math.exp(-dt * (q.gz > 0 ? 3 / TH_GATH : 9)); if (q.gz > 0) q.gz -= dt; q.x += (q.gx - q.x) * k; q.y += (q.gy - q.y) * k; q.t += dt; if (q.fl0 > 0) q.fl0 -= dt; } }
    for (const m of this.mrg) if ((m.t += dt) >= TH_MRG) this.born(m);
    this.mrg = this.mrg.filter(m => m.t < TH_MRG);
    for (const o of this.away) { o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; }
    this.away = this.away.filter(o => o.t < 1.5);
    this.tickFly(dt); // сцена входа: кварки из «Частиц» разлетаются, пока идёт переход и лента главы
    for (const o of this.pi) { o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; if (o.g && o.t >= TH_PIG) this.gluFrom(o); }
    this.pi = this.pi.filter(o => o.t < (o.g ? TH_PIG : TH_PIL));
    this.tickGlu(dt);
    this.drift(dt); this.tickAnti(dt);
    if (!run) { if (act) mouse.clicked = false; return; }
    this.tickChapter(); this.tickGive();
    if (this.doneAt === null) {
      if (this.chap >= 2 && !this.mk) this.mk = { ...this.made };
      const c0 = TH_CH[this.chap], waitFin = c0 && c0.fin && !this.fin && this.fins[c0.fin] === undefined, waitCh = this.chapOf() > this.chap && (this.chapOf() % 1 > 0 || this.chap === 0 || this.chapOf() === 2);
      this.input(); this.tickPow(dt);
      if (this.bd && !this.left() && !this.mrg.length) this.endBoard(true);
      if (this.finOver()) this.endFin();
      const all = this.steps().every(s => s.d);
      if (!all && !this.bd && !waitFin && !waitCh && !this.mrg.length && (this.nextT -= dt) <= 0) this.nextBoard();
      this.allD = all;
      if (all && Beat.held('th:end', !this.mrg.length, 2.5)) { this.doneAt = this.clock; this.endCd = 5; tickStars(this.stars, true, () => { this.kn += 10; }, false); Sfx.play('goal'); this.float(this.C.x, this.C.y - 1, 'протонов и нейтронов хватит ✓', [140, 235, 170], 20); }
      this.teach(dt);
      tickStars(this.stars, false, () => { this.kn += 10; this.float(this.C.x, this.C.y - 2, '★ +10 ✦', GOLD, 17); });
    } else mouse.clicked = false;
    if (this.endCd > 0 && (this.endCd -= dt) <= 0 && !this.advanced) { this.advanced = true; advance(); }
  },
  // поле вокруг нитей: белое плывёт, на нити не заходит, из кадра не уходит
  drift(dt) {
    const B = this.bd, [hw, hh] = halfView(refZ()), tall = this.tall(), z = refZ();
    const L = B ? this.endW() * this.u : 2, T = B ? (B.rows.length / 2 * 1.3 + .6) * this.u : .8, bx = tall ? T : L, by = tall ? L : T;
    const top = -hh + Math.min((G.taskY || 120) + 34, G.H * .4) / z, bot = hh - (G.H - Math.min(aboveShop(), G.H - 84)) / z - .75; // не под панелью задания и не на строке внизу
    for (const w of this.white) {
      w.t += dt; w.vx += randn() * .35 * Math.sqrt(dt); w.vy += randn() * .35 * Math.sqrt(dt);
      const dx = w.x - this.C.x, dy = w.y - this.C.y, ox = bx + .4 - Math.abs(dx), oy = by + .4 - Math.abs(dy);
      const h = this.home(w), hx = h.x - this.C.x, hy = h.y - this.C.y, inX = Math.abs(dx) < bx + .6, inY = Math.abs(dy) < by + .6; // своё место (урок 252); в полосе нитей по x и по y
      // на высоком нити во всю высоту, прохода в другую колонку нет: не с той стороны — переплыть поперёк нитей
      const cross = tall && w.t > .4 && Math.abs(hx) > bx && dx * hx < 0;
      if (ox > 0 && oy > 0 && !cross) { if (ox < oy || w.t < .6 && bx < by) w.vx += Math.sign(tall && Math.abs(hx) > bx ? hx : dx || 1) * 6 * dt * (1 + ox); else w.vy += Math.sign(!tall && Math.abs(hy) > by ? hy : dy || 1) * 6 * dt * (1 + oy); } // из нитей — в сторону своего места
      const px = w.x - cam.x, py = w.y - cam.y;
      if (px > hw - .6) w.vx -= 8 * dt; if (px < -hw + .6) w.vx += 8 * dt; if (py > bot) w.vy -= 8 * dt; if (py < top) w.vy += 8 * dt;
      if (isTouch() && px > hw - 84 / z && py > hh - 390 / z) { w.vy -= 10 * dt; w.vx -= 2 * dt; } // не под столбцом кнопок
      if (this.poolOn()) { const gx = w.x - this.gp.x, gy = w.y - this.gp.y, gd = Math.hypot(gx, gy) || 1e-6; if (gd < this.u * 1.3) { w.vx += gx / gd * 6 * dt; w.vy += gy / gd * 6 * dt; } } // не на запасе глюонов
      if (w.t > .4) { // к своему месту; место за нитями — сперва обойти их (на широком есть полосы над и под ними), тяга та же
        let ex = h.x - w.x, ey = h.y - w.y;
        if (cross) { /* прямо */ } else if (inX && !inY && Math.abs(hy) > by && dy * hy < 0) { ex = Math.sign(dx || 1) * 2; ey = 0; } // место по ту сторону: к ближнему концу
        else if (inY && !inX && Math.abs(hx) > bx && dx * hx < 0) { ex = 0; ey = Math.sign(dy || 1) * 2; } // место за другим концом: выйти из полосы
        else if (inY && !inX && Math.abs(hy) > by && Math.abs(hx) < bx) { ex = 0; ey = Math.sign(hy) * 2; } // место над или под нитями: выйти из полосы
        const ed = Math.hypot(ex, ey), cap = Math.min(1, 1.5 / (ed || 1)); w.vx += ex * cap * TH_HOME * dt; w.vy += ey * cap * TH_HOME * dt; // тяга не больше, чем с 1,5: плывёт, а не летит (антинуклон догоняет)
      }
      const k = Math.exp(-dt * .8); w.vx *= k; w.vy *= k; w.x += w.vx * dt; w.y += w.vy * dt;
    }
    for (let i = 0; i < this.white.length; i++) for (let j = i + 1; j < this.white.length; j++) {
      const a = this.white[i], b = this.white[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6; if (d > .62) continue;
      const f = (.62 - d) * 4 * dt / d; a.vx -= dx * f; a.vy -= dy * f; b.vx += dx * f; b.vy += dy * f;
    }
  },
  tally() {
    const { p, n } = this.np(), s = this.st, f = this.fins;
    return { name: 'Адроны', rows: [['⏱ уровень', fmtClock(this.doneAt ?? this.clock)], ['к ядрам: p⁺ · n⁰', `${p} · ${n}`], ['ходов', s.turns], ['нитей порвано', s.torn], ['обменов · сдвигов', `${s.swaps} · ${s.shifts}`], ['кварков улетело', s.lost],
      ['«Белая нить» · «Заказ»', `${f.white ?? 0} · ${f.order ?? 0}/${TH_TURNS}`], ['«Редкие» · «Зоопарк»', `${f.rare ?? 0} · ${f.zoo ?? 0}`], ['пионы · экзотика', `${s.meson || 0} · ${(s.tetra || 0) + (s.penta || 0) + (s.hexa || 0)}`], ['нуклонов сгорело', s.burn || 0], ['«Последняя нить», кварков в белом', `${f.last ?? 0}`], ['твоих кварков в белом', `${s.own || 0} из ${this.nOwn}`]], stars: this.stars || [] };
  },
  // чит: все законы, доска узла; ещё раз — конец уровня
  cheat() {
    this.cheated = true;
    const open = (K, f) => { for (const k of K) this.buys.add(k); for (const k of f) this.fins[k] = this.fins[k] ?? 0; this.swapOn = this.inf = true; for (const n of [2, 4]) this.picks.add(n); this.fin = null; this.bd = null; this.nextT = .2; this.gl = TH_GL0;
      this.mk = { p: -1, n: -1 }; this.made.p ||= 1; this.made.n ||= 1; this.made.delta ||= 1; Object.assign(this.st, { clean: 1, big: 1, meson: 1, glu: 1, swaps: 1, r2: TH_R2, r3: TH_R3, e3: 7, cross: 2, sw3: 1 }); };
    if (this.chap < 2.5) { open(['delta', 'row2', 'row3', 'link'], ['white']); this.chap = 2.5; return; }
    if (this.chap < 5) { open(['delta', 'row2', 'row3', 'link', 'gen2', 'gen3'], ['white', 'order', 'rare']); this.made.hyp = 2; this.st.shifts = this.st.sh3 = this.st.hb = 1; this.sh = 1; this.chap = 4.5; return; }
    if (this.chap < 6) { open(Object.keys(TH_NEW).filter(k => k !== 'warm'), ['white', 'order', 'rare', 'zoo']); this.made.hyp = 2; this.st.shifts = this.st.sh3 = this.st.hb = this.st.hexa = 1; this.st.am = 3; this.sh = 1; this.chap = 5.5; return; }
    while (this.white.length < TH_GOAL) { const a = Math.random() * TAU, k = this.white.length % 4 ? 'p' : 'n'; this.white.push({ kind: k, fl: k === 'p' ? ['u', 'u', 'd'] : ['u', 'd', 'd'], x: this.C.x + Math.cos(a) * 4, y: this.C.y + Math.sin(a) * 3, vx: 0, vy: 0, t: 9, dl: 0, id: this.id++, dead: false }); }
    open(Object.keys(TH_NEW), ['white', 'order', 'rare', 'zoo', 'last']); this.made.hyp = 2; Object.assign(this.st, { thaw: 2, shifts: 1, sh3: 1, hb: 1, am: 3, hexa: 1 });
  },

  // ---------- рисование ----------
  /** плашка кварка, та же, что «[b]» в тексте (labelR): буква на цвете кварков @param {string} fl @param {number} x @param {number} y @param {number} px @param {number} al */
  qTag(fl, x, y, px, al) {
    ctx.font = `800 ${px | 0}px system-ui,sans-serif`; const w = ctx.measureText(fl).width + px * .7, h = px * 1.25;
    ctx.fillStyle = rgb(KIND_C.quark, .95 * al); ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, Math.min(5, h / 3)); ctx.fill();
    label(fl, x, y, px * .95, [255, 255, 255], al, 800);
  },
  drawQ(q, r0, al) {
    const [x, y] = W2S(q.x, q.y), c = QCOL[q.col], r = r0 * (TH_QR[q.fl] || 1); if (!onScreen(x, y, r * 3)) return;
    glow(x, y, r * 2.2, c, .3 * al);
    if (q.fl0 > 0) ring(x, y, r * (1.2 + 1.2 * (.6 - q.fl0)), c, q.fl0 / .6 * al, 3);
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
    if (TH_QR[q.fl] > 1) this.qTag(q.fl, x + r * 1.05, y + r * 1.05, Math.max(10, r * .72), al); // тяжёлый — с плашкой, как [b] в тексте
    for (let t = 0; t <= q.col; t++) ball(x + (t - q.col / 2) * r * .42, y, Math.max(1.5, r * .15), [255, 255, 255], .9 * al); // цвет — ещё и точками
  },
  draw(al) {
    ctx.globalAlpha = 1; const z = cam.z, B = this.bd, r = this.u * z * .3;
    for (const w of this.white) this.drawW(w, al);
    this.drawHomes(al);
    for (const o of this.pi) { const [x, y] = W2S(o.x, o.y), a = (1 - o.t / (o.g ? TH_PIG : TH_PIL)) * al; glow(x, y, 14, PI_C[o.pk], .6 * a); label(HSYM[o.pk], x, y - 12, 12, PI_C[o.pk], a, 800); }
    for (const o of this.an) if (o.w && !o.w.dead) { const [x, y] = W2S(o.x, o.y), [tx, ty] = W2S(o.w.x, o.w.y); line(x, y, tx, ty, [255, 140, 210], (.25 + .15 * Math.sin(G.T * 8)) * al, 1.5); } // видно, чей нуклон сгорит
    for (const o of this.an) { const [x, y] = W2S(o.x, o.y);glow(x, y, 26, [255, 120, 200], .35 * al); ring(x, y, .3 * z, [255, 160, 220], .95 * al, 2); label(o.k === 'p' ? 'p̄' : 'n̄', x, y, 15, [255, 200, 235], al, 800); }
    this.drawGlu(al);
    for (const o of this.away) this.drawQ(o, r, al * (1 - o.t / 1.5));
    for (const o of this.fly) this.drawQ(o, r, Math.min(1, o.t * 3)); // сцена входа видна сразу, не проявляется вместе с уровнем
    if (B) {
      // связь между нитями: лёгкая сетка
      if (this.has('link')) B.rows.forEach((row, k) => row.q.forEach((q, i) => { for (let dx = -1; dx <= 1; dx++) { const o = this.cell(B.rows, k + 1, row.off + i + dx); if (!o || this.straight && B.rows.length < 3) continue; const [x1, y1] = W2S(q.x, q.y), [x2, y2] = W2S(o.q.x, o.q.y); line(x1, y1, x2, y2, [255, 255, 255], (dx ? .07 : .13) * al, 1); } }));
      B.rows.forEach((row, k) => this.drawStr(row.q, k, al));
      for (const row of B.rows) for (const q of row.q) this.drawQ(q.was ? { ...q, ...q.was } : q, r, al * (this.inf ? smooth(0, .5, q.t) : 1)); // was — прежний цвет или форма, пока глюон летит из запаса
      if (this.has('see') && this.inf && !this.lastOn()) B.rows.forEach((row, k) => { for (let j = 0; j < 2; j++) for (const [E, x, end] of /** @type {[any[], number, any][]} */ ([[row.L, row.off - 1 - j, row.q[0]], [row.R, row.off + row.q.length + j, row.q[row.q.length - 1]]])) { const q = E[E.length - 1 - j]; if (q && !(end && end.ice)) { const [X, Y] = this.at(k, x); this.drawQ({ ...q, x: X, y: Y, own: false, life: 0 }, r * .72, (j ? .28 : .42) * al); } } });
      const ni = this.lastOn() && this.warmT < 1 ? TH_ICE2 : this.chap >= 6 && this.has('warm') && !this.lastOn() && this.st.thaw === undefined ? 1 : 0;
      for (let j = 0; j < ni; j++) { const t = this.nextIce(j); if (t) { const [x, y] = W2S(t.q.x, t.q.y); ring(x, y, r * (1.35 + .08 * Math.sin(G.T * 3)), [150, 215, 255], .7 * al, 2); } }
      for (const t of this.anLive()) { // тройка антинити, что сложится после хода
        const P = t.map(q => W2S(q.x, q.y)), a = (.55 + .35 * Math.sin(G.T * 5)) * al; line(P[0][0], P[0][1], P[2][0], P[2][1], [255, 140, 210], a * .7, 3);
        for (const [x, y] of P) ring(x, y, r * 1.5, [255, 140, 210], a, 2.5);
        tag('сложится после хода', P[1][0], P[1][1] - r * 2.4 - 6, 12, [255, 170, 225], .9 * al, 800);
      }
      if (this.tip) for (const q of this.tip) { const [x, y] = W2S(q.x, q.y); ring(x, y, r * (1.55 + .12 * Math.sin(G.T * 6)), GOLD, .8 * al, 2); }
      if (this.hov && !this.path.length) { const [x, y] = W2S(this.hov.q.x, this.hov.q.y); ring(x, y, r * 1.45, [255, 255, 255], .6 * al, 1.5); }
      for (const [k, d, x, y] of this.knobs()) { const [sx, sy] = W2S(x, y), near = mouse.has && Math.hypot(mouse.x - sx, mouse.y - sy) < r * 1.7; if (this.tipK && this.tipK[0] === k && this.tipK[1] === d) ring(sx, sy, r * (1.5 + .2 * Math.sin(G.T * 6)), GOLD, .95 * al, 3); ring(sx, sy, r * 1.05, GOLD, (near ? .95 : .45) * al, 1.5); label(this.tall() ? d < 0 ? '↑' : '↓' : d < 0 ? '←' : '→', sx, sy, r * 1.1, GOLD, (near ? 1 : .7) * al, 800); }
      for (const [k, x, y, n] of this.burnIcons()) { // сжигание: значок за стрелкой у начала нити; наведён — видно, какие пары сгорят
        const [sx, sy] = W2S(x, y), near = mouse.has && !isTouch() && Math.hypot(mouse.x - sx, mouse.y - sy) < r * 1.7, no = this.burnNo > 0 && near, c = no ? [255, 120, 110] : TH_FIRE;
        if (n && this.tipB === k) ring(sx, sy, r * (1.5 + .2 * Math.sin(G.T * 6)), TH_FIRE, .95 * al, 3);
        ring(sx, sy, r * 1.05, c, (n ? near ? .95 : .6 : .25) * al, n ? 2 : 1.2); label('✹', sx, sy, r * 1.2, c, (n ? near ? 1 : .8 : .35) * al, 800);
        if (near && n) for (const [b, a] of this.burnPairs(k)) { const [x1, y1] = W2S(b.q.x, b.q.y), [x2, y2] = W2S(a.q.x, a.q.y); line(x1, y1, x2, y2, TH_FIRE, .7 * al, 2); ring(x1, y1, r * 1.3, TH_FIRE, .8 * al, 2); ring(x2, y2, r * 1.3, TH_FIRE, .8 * al, 2); }
      }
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
  // струна: волнистая линия через кварки, с хвостами в никуда
  /** @param {any[]} q @param {number} k @param {number} al */
  drawStr(q, k, al) {
    if (!q.length) return;
    const z = cam.z, u = this.u * z, tall = this.tall(), P2 = q.map(o => W2S(o.x, o.y)), a = P2[0], b = P2[P2.length - 1];
    const tl = u * (this.inf && !this.lastOn() ? 1.5 : .8), pts = [tall ? [a[0], a[1] - tl] : [a[0] - tl, a[1]], ...P2, tall ? [b[0], b[1] + tl] : [b[0] + tl, b[1]]];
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
  // запас глюонов у нити: гнёзда по числу, полное — золотой глюон, под ним счёт; пустой мигает красным, когда обмен не вышел.
  // Пион с глюоном светится к распаду; глюоны в полёте — золотые точки
  drawGlu(al) {
    const z = cam.z, Y = [255, 222, 120];
    for (const o of this.pi) if (o.g) { const [x, y] = W2S(o.x, o.y), k = o.t / TH_PIG; ring(x, y, 8 + 8 * k, Y, .6 * k * al, 1.5); }
    // запасы у нити — плашки с гнёздами: глюоны, сдвиги, сжигания, замены (автор 07.12: «сдвиги и замены должны быть счётчиком
    // как и глюоны», урок 289; были точками в строке под нитями). Глюоны — у точки запаса gp (туда летят), прочие — следом
    const P = this.pools(); this.poolBot = 0; if (P.length) {
      // плашка: гнёзда, справа подпись «глюоны 1 из 3»; плашки в ряд по своей ширине (на высоком экране — столбиком)
      const [x0, y0] = W2S(this.gp.x, this.gp.y), s = clamp(this.u * z * .2, 9, 13), tall = this.tall(), fs = 13, gap = 12;
      ctx.font = `700 ${fs}px system-ui,sans-serif`;
      const L = P.map(p => { const t = `${p.name} ${p.n} из ${p.N}${p.more || ''}`, tw = ctx.measureText(t).width; return { p, t, tw, w: p.N * s * 2.4 + tw + s * 1.6 }; });
      const tot = L.reduce((a, l) => a + l.w, 0) + gap * (L.length - 1), g0 = L[0].p.k === 'g' ? L[0].w : 0;
      // ряд стоит так, чтобы глюоны (если есть) были у точки запаса gp: туда летят глюоны; не за краем экрана
      let off = tall ? 0 : clamp(x0 - (g0 ? g0 / 2 : tot / 2), 8, G.W - tot - 8);
      for (const l of L) {
        const p = l.p, N = p.N, w = l.w, hot = p.k === 'g' ? clamp(this.glNo, 0, 1) : 0, pop = clamp((p.k === 'g' ? this.glPop : this.pPop[p.k] || 0) / .6, 0, 1), c = hot > 0 ? mixc(p.c, [255, 120, 110], hot) : p.c;
        const xl = tall ? x0 - w / 2 : off, y = tall ? y0 + off : y0; off += tall ? s * 3.4 : w + gap;
        ctx.fillStyle = rgb(c, (.12 + .15 * hot + .12 * pop) * al); ctx.beginPath(); ctx.roundRect(xl, y - s * 1.3, w, s * 2.6, s * 1.3); ctx.fill();
        ctx.strokeStyle = rgb(c, (.45 + .4 * hot + .3 * pop) * al); ctx.lineWidth = 1.5; ctx.stroke();
        for (let i = 0; i < N; i++) { const cx = xl + s * 1.3 + i * s * 2.4; if (i < p.n) { glow(cx, y, s * 2, p.c, (.3 + .3 * pop) * al); ball(cx, y, s * .8, p.c, al); label(p.sym, cx, y, s * 1.1, [40, 25, 10], al, 800); } else ring(cx, y, s * .8, c, (.4 + .5 * hot) * al, 1.5); }
        label(l.t, xl + N * s * 2.4 + s * .6 + l.tw / 2, y, fs, c, .95 * al, 700);
        this.poolBot = Math.max(this.poolBot, y + s * 1.3);
      }
    }
    for (const g of this.gf) { const [x, y] = W2S(...this.gluAt(g)); glow(x, y, 14, Y, .7 * al); ball(x, y, 4, [255, 245, 210], al); }
    ctx.globalAlpha = 1;
  },
  // подписи мест в поле: сколько всего (с ушедшими за край), под кучкой своего цвета (урок 252)
  drawHomes(al) {
    if (!this.white.length || this.advanced) return;
    const { p, n } = this.np(), hv = this.white.filter(w => w.kind !== 'p' && w.kind !== 'n');
    /** @type {[string, any[], number[]][]} */
    const G3 = [[`p⁺ ${p}`, this.white.filter(w => w.kind === 'p'), NP_C.p], [`n⁰ ${n}`, this.white.filter(w => w.kind === 'n'), NP_C.n], [`${hv.some(w => w.kind === 'hyp') ? 'Δ и гипероны' : 'Δ'} ${hv.length}`, hv, [255, 200, 130]]];
    for (const [t, L, c] of G3) { // подпись у самого места: под теми, кто уже доплыл (отставшие не тянут её на нити)
      if (!L.length) continue;
      const h = this.home(L[0]), near = L.filter(w => Math.hypot(w.x - h.x, w.y - h.y) < 2.6), [x, hy] = W2S(h.x, h.y), y = Math.max(hy, ...near.map(w => W2S(w.x, w.y)[1])) + .3 * cam.z + 22;
      const B = this.bd, e = B && !this.tall() ? this.endW() * this.u : 0, k = L[0].kind, lx = !e ? x : k === 'p' ? Math.min(x, W2S(this.C.x - e, 0)[0] - 30) : k === 'n' ? Math.max(x, W2S(this.C.x + e, 0)[0] + 30) : x; // не на стрелках нитей
      const ly = e && k !== 'p' && k !== 'n' ? y : e ? Math.max(y, W2S(0, this.C.y + (B.rows.length / 2 * 1.3 + .6) * this.u)[1] + 16) : y; // сбоку — ниже нижних стрелок
      if (ly < G.H - 20) tag(t, clamp(lx, 40, G.W - 40), ly, 13, c, .85 * al, 800);
    }
  },
  // заказ над нитями (автор 05.12, урок 252): что заказано — нуклон и ячейки рецепта; что ведёшь — сразу в ячейках, лишнее красным
  drawOrder(al) {
    const F = this.fin; if (!F || F.k !== 'order' || !this.bd) return;
    // отклик (автор 07.12): пока кварки заказа летят (A.t < TH_MRG) — прежний заказ и ячейки заполняются по очереди; потом старое
    // разлетается искрами, нуклон выходит из плашки к своей кучке (born), новый заказ проявляется
    const A = this.oa, fly = !!A && A.t < TH_MRG, fa = A && !fly ? smooth(TH_MRG, TH_OA[2], A.t) : 1;
    const O = fly ? { want: A.k === 'n' ? ['u', 'd', 'd'] : ['u', 'u', 'd'], fill: [null, null, null], extra: [], ok: true } : this.orderFit(), J = fly ? null : this.judge();
    const W = fly ? A.k : F.want, c0 = NP_C[W], s = 13, n = O.extra.length, tall = this.tall(), B = this.bd, cz = W2S(this.C.x, this.C.y);
    const done = !fly && this.path.length >= 3 && J && J.ok, hit = done && J.k === F.want, sk = Math.max(0, this.oShake) / TH_OA[3];
    const edge = fly ? Q_OK : sk > 0 ? Q_NO : !this.path.length ? c0 : n || done && !hit ? Q_NO : O.ok || hit ? Q_OK : [235, 235, 245];
    // на широком — строкой над нитями; на высоком нити во всю высоту — столбиком в правой колонке
    // ширина строки: от значка до последней ячейки и поровну поля с обеих сторон — ячейки и лишнее красным не выскальзывают за край (автор 07.12, урок 285)
    const step = 34, len = tall ? 46 + (3 + n) * step - step / 2 : 52 + (3 + n) * step, cx = tall ? (cz[0] + (B.rows.length / 2 * 1.3 + .6) * this.u * cam.z + G.W) / 2 : G.W / 2;
    const yb = cz[1] - (tall ? this.endW() : B.rows.length / 2 * 1.3 + .6) * this.u * cam.z, y = tall ? yb + 34 : Math.max((G.taskY || 120) + 30, yb - 44 - (this.chip() ? 40 : 0));
    const dx = sk > 0 ? Math.sin(G.T * 70) * 7 * sk : 0, X = cx + dx; // не тот нуклон: плашка вздрагивает
    const at = /** @param {number} i @returns {[number, number]} */ i => tall ? [X, y + 46 + i * step] : [X - len / 2 + 22 + 46 + i * step, y], ic = tall ? [X, y] : [X - len / 2 + 22, y];
    this.oPos = ic;
    ctx.fillStyle = `rgba(20,16,36,${.78 * al})`; ctx.beginPath(); if (tall) ctx.roundRect(X - 28, y - 26, 56, len + 30, 14); else ctx.roundRect(X - len / 2 - 12, y - 26, len + 24, 52, 14);
    ctx.fill(); ctx.strokeStyle = rgb(edge, .8 * al); ctx.lineWidth = 2; ctx.stroke();
    const b = al * fa; // содержимое плашки: новый заказ проявляется
    glow(ic[0], ic[1], 26, c0, .25 * b); ring(ic[0], ic[1], 18, c0, .9 * b, 2); label(HSYM[W], ic[0], ic[1], 14, c0, b, 800); label('ЗАКАЗ', ic[0], ic[1] - 32, 10, c0, .8 * al, 800);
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
    const t = fly || !this.path.length ? '' : hit ? 'подходит ✓' : done ? `это ${HSYM[J.k] || 'не нуклон'}` : n ? 'не подходит' : '';
    if (t) { const [tx, ty] = tall ? [X, y + len + 22] : [X, y + 40]; tag(t, clamp(tx, 60, G.W - 60), ty, 14, hit ? Q_OK : Q_NO, al, 800); }
  },
  drawW(w, al) {
    const z = cam.z, [x, y] = W2S(w.x, w.y), r = .3 * z * popIn(appear(w.t * 2)), c = w.c || (w.kind === 'delta' ? [255, 200, 130] : NP_C[w.kind]); if (!onScreen(x, y, r * 3)) return;
    glow(x, y, r * 1.8, c, .22 * al); ball(x, y, r * .8, mixc(c, [255, 255, 255], .25), .5 * al); ring(x, y, r, c, .8 * al, 2);
    w.fl.forEach((f, i) => { const a = G.T * .7 + w.id + i * TAU / 3; quark(x + Math.cos(a) * r * .45, y + Math.sin(a) * r * .45, r * .2 * (TH_QR[f] || 1), mixc(QCOL[i], [255, 255, 255], .55), f, false, al); });
    tag(w.kind === 'delta' ? `Δ ${w.dl}` : w.kind === 'hyp' ? this.hypSym([...w.fl]) : HSYM[w.kind], x, y - r - 10, 12, c, .9 * al, 800);
  },
  drawPlayer(al) {
    const L = this.path, z = cam.z, r = this.u * z * .3, J = this.judge();
    if (L.length) {
      const c = !J ? [255, 255, 255] : J.ok ? J.k === 'swap' ? [255, 222, 120] : Q_OK : J.k === 'go' ? [235, 235, 245] : Q_NO, S = L.map(o => W2S(o.q.x, o.q.y));
      for (let i = 1; i < S.length; i++) line(S[i - 1][0], S[i - 1][1], S[i][0], S[i][1], c, .9 * al, Math.max(4, r * .45));
      if (L.length < 3 && mouse.down) line(S[S.length - 1][0], S[S.length - 1][1], mouse.x, mouse.y, c, .35 * al, 2);
      for (const [x, y] of S) ring(x, y, r * 1.5, c, .95 * al, 2.5);
      if (J) { const mx = S.reduce((s, p) => s + p[0], 0) / S.length, my = Math.min(...S.map(p => p[1])) - r * 2.6 - 8; ctx.font = '800 16px system-ui,sans-serif'; const w = ctx.measureText(J.txt).width / 2 + 16; tag(J.txt, clamp(mx, w, Math.max(w, G.W - w)), my, 16, c, al, 800); }
    } else if (this.tip && !Talk.blocked() && (this.made.p + this.made.n < 2 || ['pi', 'sw'].includes(this.wantK())) && this.bd) { // призрак жеста: курсор ведёт линию по тройке
      const S = this.tip.map(q => W2S(q.x, q.y)), k = (G.T % 2.4) / 2.4, s = smooth(.15, .75, k) * (S.length - 1), i = Math.min(S.length - 2, Math.floor(s)), f = s - i, x = lerp(S[i][0], S[i + 1][0], f), y = lerp(S[i][1], S[i + 1][1], f);
      ghostCursor(x, y, k > .1 && k < .8, al * .85 * smooth(0, .1, k) * (1 - smooth(.88, 1, k)));
    }
    for (const fl of this.floats) { const [fx, fy] = W2S(fl.x, fl.y); labelIn(fl.txt, fx, fy - 16 - fl.t * 26, fl.sz, fl.c, clamp(1.6 - fl.t, 0, 1), 700); }
    ctx.globalAlpha = 1;
  },
  overlay(al) {
    if (!G.started || this.advanced) return;
    const end = this.doneAt !== null, { p, n } = this.np();
    hudClock(al, (end ? '✓ ' : '') + fmtClock(this.doneAt ?? this.clock), end ? [140, 235, 170] : [255, 255, 255], this.bal(), []);
    if (!G.prev) hudTask(al, this.tk, `${G.W < 520 ? '' : 'УРОВЕНЬ 2 · '}ГЛАВА ${thN(this.chap)} ИЗ ${TH_CHN}`, this.steps(), this.stars, `К ядрам: ${p} p⁺ · ${n} n⁰`);
    if (!G.prev && !end && this.chap >= 1) {
      const y = Math.min(Math.max(Math.min(aboveShop() - 2, G.H - (isTouch() ? 114 : 84)), (this.poolBot || 0) + 18), G.H - (isTouch() ? 60 : 30)); // сдвиги, сжигания и замены — плашки у нити (drawGlu, урок 289); строка — под ними
      if (this.wk && this.bd) { const [wx, wy] = W2S(this.wk.x, this.wk.y); ring(wx, wy, this.u * cam.z * .5, GOLD, al, 2.5); tag(`ещё раз: станет ${this.wk.fl === 'u' ? '◆' : '●'}, 1 глюон`, clamp(wx, 110, G.W - 110), wy - this.u * cam.z * .9, 15, GOLD, al, 800); }
      const tx = [G.W < 520 && this.has('anti') ? '' : `в поле ${p} p⁺ ${n} n⁰`, this.has('anti') ? this.anTxt() : ''].filter(Boolean).join(' · ');
      if (p + n) label(tx, G.W / 2, y, G.W < 520 ? 13 : 15, [225, 220, 240], .9 * al, 700);
      const F = this.fin; if (F && this.bd) label(F.k === 'last' ? `в белом ${thQN(F.n)}${this.lastStar() ? ` · ★ за ${TH_LAST_STAR}` : ''}${this.warmT ? ` · тепла на ${this.warmT}` : ''}` : F.k === 'white' ? `белых ${F.n} из ${TH_RUN} · нитей ${F.lives}` : F.k === 'order' ? `заказ: ${F.want === 'p' ? 'протон' : 'нейтрон'} · ходов ${F.left}` : `очков ${F.n} · ходов ${F.left}`, G.W / 2, y - 26, 16, F.k === 'order' ? NP_C[F.want] : GOLD, .95 * al, 800);
      const c = this.chip(); if (c) { ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.roundRect(c[0] - 90, c[1] - 15, 180, 30, 15); ctx.fill(); label(`линии: ${this.straight ? 'только прямые' : 'любые'}`, c[0], c[1], 13, GOLD, .9 * al, 700); }
    }
    if (!G.prev && this.doneAt === null) this.drawOrder(al);
    hudBanner(this.banner, 'УРОВЕНЬ 2 · 10⁻⁶ с', 'Адроны', 'нить кварков: всё должно стать белым', al, 'поодиночке кварки не выживут, поэтому собирай их по три в белые частицы');
    ctx.globalAlpha = 1;
  },
  restH() { return 40; },
  viewR() { return QK_VIEW; },
  showCodex() { return false; },
  hud() { return { title: '', sub: this.chap >= 6 ? 'T < 150 МэВ' : 'T ≈ 150 МэВ', lines: [], goal: '', laws: [] }; },
};
