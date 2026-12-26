"use strict";
/* Уровень 2. Адроны: «Нить» (автор 03.12, уроки 168–173; правда уровня — design/2_hadrons.md: правила, числа, решения и устройство кода).
   Цвета кварков, «адронный зоопарк» HADRON и гипероны — общие, в hadron.js.
   Поле — нить кварков u/d трёх цветов, игра пошаговая. Ход:
   - линия через трёх соседей трёх разных цветов: белое. uud — протон, udd — нейтрон, с законом «Дельта» и uuu / ddd;
   - линия через двух соседей: обмен цветом, тратит глюон (цвет кочует, форма на месте — так кварки и делают на самом деле).
   Помеха (автор 03.12, урок 176): антикварк на самой нити рвёт тройки; убрать — пионом со своим цветом рядом. Пион распадается, и его глюон летит в запас у нити;
   обмен берёт глюон оттуда, и тот летит к кваркам (автор 04.12).
   Взял — нить стянулась к середине. Белое уходит в поле вокруг нитей: это вещество для «Ядер».
   С главы 2, после учебной нити обмена, нить условно бесконечна (автор 03.12, урок 170): видно окно на TH_LEN кварков, взятое
   восполняется с обоих концов, сдвиг двигает нить сквозь окно (ушедшее за край помнится). «Дочиста» — только в главе 1.
   Тупика нет: ходы кончились — нить рвётся, остаток уходит в чужие нити, приходит новая.
   Лавки нет (автор 03.12, урок 177): новое приходит само, по шагу главы (give → grant): вторая нить, «Дельта», третья, связь
   нитей (три в ряд поперёк и наискосок), поколения, антинить, экзотика, тепло. Сдвиг нити даёт s в белом, а c и b — искру:
   антикварки одной из нитей сами гаснут кварками своего цвета, пионами (автор 07.12; без значка и клика с урока 336).
   Линии прямые («3 в ряд»); кнопки ломаных нет (урок 336: с ними троек вдвое-вчетверо больше, и всё складывается почти само).
   Две учебные доски собраны задом наперёд из готового решения (вставить тройку = отменить взятие), из нескольких берётся
   та, которую наугад очищают реже.
   Поколения (глава 4, урок 171): s, c, b подходят к любой форме — гиперон; каскадом, шаг за ход, он доходит до нуклона; c и b
   на нити живут считанные ходы. Антинить (глава 5): q q̄ своего цвета — пион (глюон и ✦); три антикварка — антинуклон, он сжигает
   твои нуклоны; каждый ход антинить сдвигается по кругу, а нет готовой тройки — меняет местами два антикварка; тройка дрожит TH_ANW
   хода и складывается; пион с ней — и через нити. «Экзотика»: линия до шести, после трёх гнётся — тетра 2q 2q̄,
   пента 4q q̄ (нуклон и пион), гекса 6q (два нуклона).
   Холод (глава 6, урок 172): каждый ход застывает конец нити (следующий виден), застывшего не взять, и новые с этого конца не
   приходят; «Тепло пионов» — пион и экзотика с антикварком оттаивают два конца.
   Вызовы: «Заказ», «Редкие», «Зоопарк». «Белой нити» и «Последней нити» нет (автор 23.12, урок 324): замер показал, что там
   случайные ходы дают столько же, сколько обдуманные.
   Из «Частиц» (урок 173): каждый спасённый кварк приходит на бесконечную нить с золотым кольцом, +TH_OWNK ✦ в белом;
   законы поколений — тяжёлые чаще.
   Чит ] — к главе 4, 5, 6, затем конец. */
const TH_GLF = .35; // глюон летит, с: из распавшегося пиона в запас у нити и из запаса к перекрашиваемому кварку (автор 04.12; было .45)
// пион с глюоном распадается через TH_PIG с, прочие пионы живут TH_PIL (автор 07.12: «глюоны очень долго собираются, пока пион не
// долетит», урок 289: было 1,2 с у всех — глюон приходил через 2,2 с после хода, стало ≈ 1,3 с)
const TH_PIG = .4, TH_PIL = 1.2;
const TH_GL0 = 1, TH_RP = 6; // глюон на старте проверки (когда обмен уже есть); белых на одну замену нити. Запасы глюонов, сдвигов и замен: по одному (автор 03.12, урок 180); запас глюонов расширяют в лавке
const TH_AQ = .17, TH_AQM = 3; // антикварк на своей нити: доля новых и сколько на нить (автор 05.12: больше пионов, урок 249)
const TH_PAY = 3, TH_PAYD = 1, TH_CLEAN = 5, TH_DT = 2, TH_HAND = 18, TH_HANDK = 4; // ✦ за нуклон, за Δ, за чистую доску; ходов живёт Δ; нуклонов в «Ядра»: каждый TH_HANDK-й, что стоит на своём месте, и не меньше TH_HAND
const TH_LEAD = 14, TH_NEXT = .9, TH_IN = .9, TH_MRG = .55, TH_SH = 3; // подсказка хода через с; пауза между досками; въезд; слияние; сдвиг не дальше
// общая цель уровня (автор 26.12: «нужна какая-то общая цель, которая ВИЗУАЛЬНО показывает, сколько нам надо собрать протонов и
// нейтронов… прямо на поле»): столько протонов и столько же нейтронов, у каждого своё место в сетке у нитей (slotFit); TH_CELL — шаг
// сетки не больше, в мировых единицах. Мест по ступеням (автор 26.12: «сперва доступно X слотов… чтобы расширить некий контейнер… в
// магазине нужно докупать… начинаем с 36 и далее 48, 60»): TH_CAPC — цена второй и третьей ступени. Лишних (автор: «excess тоже нужно
// давать иметь, но ограниченно») — не больше TH_XTRA каждого вида россыпью вокруг своей сетки, прочие улетают
const TH_CAP = [36, 48, 60], TH_CAPC = [300, 500], TH_XTRA = 8, TH_EXIT = 7, TH_CELL = .62, TH_TRY = 14, TH_LEN = 12;
// ряд одного цвета (автор 26.12: «если подряд стоит 4 и более частиц одного цвета, то она дрожит… а как их становится 6, то нить сама
// взрывается»): дрожит с TH_RUN[0] подряд, с TH_RUN[1] через TH_RUNT с взрывается
const TH_RUN = [4, 6], TH_RUNT = 1.2;
const TH_ROWN = ['Появилась вторая нить. Тройку пока собирай на одной нити.', 'Рядом появилась третья нить. Тройку по-прежнему собирай из соседей на одной нити.']; // карточки новых нитей
const TH_FINP = [5, 2, 12]; // ✦ за пройденный вызов: TH_FINP[0] + TH_FINP[1] × счёт, счёт не больше TH_FINP[2]
const TH_NEED = { order: 5, rare: 15, zoo: 6 }; // норма вызова: меньше — не пройден, ни ✦, ни очков (урок 336)
const TH_TURNS = 12; // ходов на вызове
// глава 2 по ступеням (автор 07.12: «по сути промежуточного варианта как бы нет»): белых на второй нити, потом на третьей, прежде чем
// придёт следующее; затем по белому на каждой из трёх нитей и только потом связь нитей
const TH_R2 = 3, TH_R3 = 3;
const TH_LANE = 156; // px под нитями: строка запасов и карточка подсказки над лавкой (lay)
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
const TH_HV = /** @type {Record<string, { p: number, kn: number, w: number, life: number, to: string, law: string }>} */ ({ s: { p: .16, kn: 3, w: 1, life: 0, to: 'u', law: 'gen2' }, c: { p: .08, kn: 6, w: 2, life: 5, to: 's', law: 'gen2' }, b: { p: .07, kn: 10, w: 3, life: 4, to: 'c', law: 'gen3' } });
const TH_THAW = 2, TH_THAWN = 4, TH_OWNP = .75, TH_OWNX = 2, TH_OWNK = 2; // концов оттаивает за пион; сколько растопить в главе «Холод»; твой кварк приходит вместо обычного с такой вероятностью, пока они есть; нуклонов за белое с твоим кварком (автор 26.12: «СВОИ КВАРКИ дают в два раза больше частиц»); ✦ за каждый твой в белом
// антинить (автор 04.12): каждый ход складывает тройки антикварков, что дрожат уже TH_ANW хода (не больше TH_ANM), и сдвигается
// на шаг по кругу. Бесконечная, как твои нити: погашенное приходит с концов (автор 05.12, урок 249); осталось меньше трёх (холод) —
// новая через TH_AN ходов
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
// показывать»), ⬢ — в «Холоде». p — доля на антинити (+TH_AHX доли за каждую ступень мест), n — сколько нуклонов сверх TH_ANB сожжёт тройка с ним
// (считается самый тяжёлый), r — во сколько раз крупнее; ▲ s̄ сдвигает твою нить, ■ c̄ и ⬢ b̄ выжигают из неё sp кварков
const TH_AH = /** @type {Record<string, { p: number, n: number, r: number, sp: number }>} */ ({ s: { p: .14, n: 1, r: 1.4, sp: 0 }, c: { p: .08, n: 2, r: 1.45, sp: 2 }, b: { p: .07, n: 4, r: 1.65, sp: 4 } }), TH_AHX = .25, TH_AM = 3;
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
// запас глюонов в лавке одной покупкой: с одного до TH_GMAX за TH_GUP (автор 07.12: «магазин должен позволять покупать улучшение по
// глюонам хотя бы до 5», урок 289). Было четыре ступени на 600 ✦: они съедали ✦ на новые места, а давали полтора процента очков (урок 336)
const TH_GMAX = 5, TH_GUP = 100;
const TH_CH = /** @type {Record<number, { n: string, line: string, fin?: keyof typeof TH_NEED, need?: number }>} */ ({
  1: { n: 'Нить', line: 'Струна выстроила кварки в нить. Проведи линию через три соседних кварка разных цветов: получится белая частица, и она слетит с нити. Через антикварк линию не провести.' },
  2: { n: 'Глюоны', line: 'Погаси антикварк кварком того же цвета: получится пион, а он оставит глюон. Глюон меняет местами цвета двух соседей, и тройку можно сложить самому.' },
  2.5: { n: 'Заказ', line: `Собирай то, что заказано: протон или нейтрон. У тебя ${TH_TURNS} ходов, обмен цветом тоже ход.`, fin: 'order', need: TH_NEED.order },
  4: { n: 'Поколения', line: 'На нити появляются тяжёлые кварки. Им подходят кварки любой формы, нужны только три разных цвета. Цифра у кварка показывает, через сколько ходов он распадётся.' },
  4.5: { n: 'Редкие', line: `Очки дают тяжёлые кварки в белых тройках: [s] 1, [c] 2, [b] 3. У тебя ${TH_TURNS} ходов.`, fin: 'rare', need: TH_NEED.rare },
  5: { n: 'Антинить', line: 'Рядом появилась нить из антикварков. После каждого твоего хода она сдвигается и меняет их местами, чтобы вышли три разных цвета подряд. Такая тройка дрожит и через два хода сожжёт два твоих нуклона. Гаси дрожащие кварками того же цвета.' },
  5.5: { n: 'Зоопарк', line: `Очки дают пион 1, гексакварк 2, тетракварк 3, пентакварк 4. Повтор того же вида на очко дешевле, собирай разные. У тебя ${TH_TURNS} ходов.`, fin: 'zoo', need: TH_NEED.zoo },
  6: { n: 'Холод', line: 'Вселенная остывает, и концы нитей застывают: застывший кварк не взять в линию. Погаси антикварк, и тепло пиона растопит конец.' },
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
    Object.assign(this, { t: 0, clock: 0, doneAt: null, endCd: -1, kn: 0, spent: 0, uni: [], uniOff: new Set(), failed: false, banner: -1.5, advanced: false, cheated: false, iceI: 0, zooK: 0, pool: [], nOwn: 0, far: { p: 0, n: 0 },
      floats: [], tk: {}, bd: null, nextT: 0, lock: 0, mrg: [], pend: false, allD: false, pi: [], gf: [], gp: { x: 0, y: 0 }, glNo: 0, glPop: 0, pPop: {}, pLast: {}, poolBot: 0, an: [], anS: [], anG: [], anNo: -1, arcs: [], anT: 0, away: [], white: [], sg: null, gOff: 0, id: 1, capI: 0, capAsk: -1, go: false, res: null, lk: null, tipS: false, path: [], hov: null, gl: 0, buys: new Set(['delta']), sh: 0, oa: null, oShake: 0, oPos: null, pw: [], pwFx: [], rp: 0, rpN: 0, cap: { g: 1, s: 1, r: 1 }, tipK: null, swapOn: false,
      chap: 0, inf: false, bag: [], fin: null, fins: {}, idle: 0, tip: null, mk: null, wasFin: false, deadT: 0,
      made: { p: 0, n: 0, delta: 0 }, st: { turns: 0, swaps: 0, shifts: 0, clean: 0, torn: 0, lost: 0, cross: 0, bad: 0, big: 0, glu: 0, am: 0, r2: 0, r3: 0, e3: 0, hb: 0, sw3: 0, brn: 0 } });
    // из «Частиц»: спасённые кварки, законы поколений
    const src = prev && prev.handoff || [], pr = prev && (typeof prev.heirRs === 'function' ? prev.heirRs() : prev.rs) || {}; // «Частицы» живьём — heirRs, из сохранения — rs
    this.nSaved = src.length; this.pool = this.shuf(src.map(h => ({ col: h.col, fl: h.fl === 't' ? 'b' : h.fl }))); // приходит каждый спасённый: раньше не больше 45, и сколько ни спаси, было одно и то же (урок 336)
    this.nOwn = this.pool.length; this.gk = { s: pr.q2 ? 1.4 : 1, c: pr.q2 ? 1.4 : 1, b: pr.q3 ? 1.5 : 1 };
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
  lifeOf(fl) { const l = TH_HV[fl] ? TH_HV[fl].life : 0; return l; },
  /** сдвиг, что даст вызову больше, чем есть на нитях сейчас: «Заказ» — заказанную тройку, «Редкие» — тройку дороже (урок 336) */
  bestKnob() {
    const F = this.fin; if (!F || F.k === 'zoo') return null;
    const R = this.bd.rows, val = () => Math.max(0, ...this.moves(R).filter(m => m.length === 3 && !m[0].q.anti).map(m => F.k === 'order' ? +(this.kind(m.map(c => c.q)) === F.want) : m.reduce((s, c) => s + (TH_HV[c.q.fl] ? TH_HV[c.q.fl].w : 0), 0)));
    let best = null, v = val();
    for (const [k, d] of this.knobs()) { R[k].off += d; const n = val(); R[k].off -= d; if (n > v) { v = n; best = [k, d]; } }
    return best;
  },
  needSwap() { return this.chap >= 2 && !this.st.sw3; },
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
    if (!this.bag.length) this.bag = this.shuf([0, 1, 2].flatMap(col => ['u', 'd'].map(fl => ({ col, fl }))));
    const q = { ...this.bag.pop(), x: 0, y: 0, t: 0, anti };
    if (anti) for (const k of this.anHeavy()) if (Math.random() < TH_AH[k].p * (1 + TH_AHX * this.capI)) { q.fl = k; break; }
    if (!anti && this.inf && r && r.q.filter(o => o.anti).length < TH_AQM && Math.random() < (this.wantK() === 'pi' ? .4 : TH_AQ)) { q.anti = true; return q; } // помеха
    if (!anti) for (const k of ['b', 'c', 's']) if (this.has(TH_HV[k].law) && Math.random() < (k === 'b' && this.wantK() === 'b' ? .25 : TH_HV[k].p * this.gk[k])) { q.fl = k; q.life = this.lifeOf(k); break; }
    // твой — вместо обычного, а не вместо помехи или тяжёлого: иначе чем больше спас, тем реже приходили тяжёлые, и «Редкие» выходили хуже (урок 336)
    if (!anti && !TH_HV[q.fl] && this.pool.length && Math.random() < TH_OWNP) {
      const i = this.pool.findIndex(h => !TH_HV[h.fl] || this.has(TH_HV[h.fl].law));
      if (i >= 0) { const h = this.pool.splice(i, 1)[0]; return { ...h, x: 0, y: 0, t: 0, anti, own: true, life: this.lifeOf(h.fl) }; }
    }
    return q;
  },
  /** нить ушла целиком (не вышла при сборке, порвалась): твои кварки с неё придут снова. Раньше перебор первых досок съедал их почти все:
   * из 40 спасённых в белое не попадал ни один (урок 336) */
  ownBack() { if (this.bd) for (const r of this.bd.rows) for (const q of [...r.q, ...(r.L || []), ...(r.R || [])]) if (q.own) this.pool.push({ col: q.col, fl: q.fl }); },
  /** новый кварк к концу нити (d < 0 — к началу): сам он ряд одного цвета длиннее TH_RUN[0] не делает — до взрыва доводит ход, а не
   * случай @param {any} r @param {number} d */
  freshAt(r, d) {
    const q = this.fresh(r.anti, r); if (r.anti || q.anti) return q;
    let n = 0; const L = d < 0 ? r.q : [...r.q].reverse(); while (L[n] && !L[n].anti && L[n].col === q.col) n++;
    if (n >= TH_RUN[0]) q.col = (q.col + 1 + (Math.random() * 2 | 0)) % 3;
    return q;
  },
  /** окно нити k: лишнее — за край (помнится), недостающее — из-за края @param {number} k */
  feed(k) {
    const r = this.bd.rows[k], a = -TH_LEN / 2, b = TH_LEN / 2, add =(q, x) => { q.nw = false; q.t = 0; [q.gx, q.gy] = this.at(k, x); [q.x, q.y] = this.at(k, x + (x < 0 ? -2 : 2)); return q; };
    r.q = [...r.q];
    while (r.off < a) { r.L.push(r.q.shift()); r.off++; }
    while (r.off + r.q.length > b) r.R.push(r.q.pop());
    while (r.off > a && !(r.q[0] && r.q[0].ice)) { r.off--; r.q.unshift(add(r.L.pop() || this.freshAt(r, -1), r.off)); }
    while (r.off + r.q.length < b && !(r.q.length && r.q[r.q.length - 1].ice)) r.q.push(add(r.R.pop() || this.freshAt(r, 1), r.off + r.q.length));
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
  /** перелёт антикварка при обмене антинити: ждёт на прежнем месте, потом дугой в сторону от нити на новое @param {any} q @param {number} dt @param {number} k доля пути пружины */
  hopT(q, dt, k) {
    const o = q.hop, t0 = o.t; o.t += dt; if (o.t < 0) { q.x += (o.x - q.x) * k; q.y += (o.y - q.y) * k; return; }
    if (t0 < 0 && o.s > 0) { Sfx.play('grab'); if (this.st.anSw <= 3) this.float((o.x + q.gx) / 2, (o.y + q.gy) / 2 - this.u * .9, 'антинить меняет антикварки местами', [255, 160, 220], 14); }
    const e = smooth(0, TH_AST, o.t), h = Math.sin(e * Math.PI) * this.u * .6 * o.s, tall = this.tall(); q.x = lerp(o.x, q.gx, e) + (tall ? h : 0); q.y = lerp(o.y, q.gy, e) + (tall ? 0 : h);
    if (o.t >= TH_AST) q.hop = null;
  },
  // где кварки стоят: u — клетка в мире (на экране 26–54 px), C — середина свободного места
  /** @param {number} [k] доля пути середины к новому месту (панель задания меняет высоту — доска не прыгает) */
  lay(k = 1) {
    const B = this.bd, z = refZ(), tall = this.tall(), px = B ? clamp((tall ? G.H - 340 : G.W - (isTouch() ? 150 : 90)) / (B.n + (this.has('gen2') ? 4 : 1)), 26, 54) : 50;
    this.u = px / z;
    const top = G.T - (G.taskAt ?? -9) < .5 ? G.taskY : 150, bot = aboveShop() - 20, t0 = Math.min(top, G.H * .45), ord = !tall && this.fin && B ? t0 + ({ order: 120, rare: 62, zoo: 84 }[this.fin.k] || 0) + (B.rows.length / 2 * 1.3 + .6) * px : 0, half = B ? B.rows.length * .65 * px : 0,
      // под нитями — строка запасов и карточка подсказки (TH_LANE px): на низком экране с лавкой нити встают выше, и карточка их не закрывает
      low = tall ? Infinity : Math.max(bot - TH_LANE - half, t0 + half + 14), [cx, cy] = S2W((G.W - (isTouch() && !tall ? 60 : 0)) / 2, Math.max(Math.min((t0 + bot) / 2, low), ord)); // вызов: над нитями хватает места ряду ходов и плашке
    this.C.x += (cx - this.C.x) * k; this.C.y += (cy - this.C.y) * k;
    if (B) B.rows.forEach((r, k) => r.q.forEach((q, i) => { [q.gx, q.gy] = this.at(k, r.off + i); }));
  },
  /** от середины до конца нитей со стрелками сдвига, в клетках */
  endW() { return this.bd.n / 2 + .9; },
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
    const key = [this.buys.size, this.inf, this.chap, this.iceI, this.st.turns, this.fin && this.fin.k + this.fin.want].join() + this.bd.rows.map(r => r.off + ':' + r.q.map(q => `${q.uid ||= ++this.id}.${q.col}${q.fl}${q.ice ? '*' : ''}`).join()).join('|');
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
  /** ход для подсказки: ведёт к чистой доске; на бесконечной — нужный проверке, после которого ходов больше @param {any[]} rows */
  best(rows) {
    if (!this.inf) return this.solve(rows, 400) || this.moves(rows)[0];
    const F = this.fin, val = m => (this.anBreak(m) ? 150 : 0) + (m.length === 2 && this.zooV('meson') > 0 ? 100 : 0) + (this.chap >= 4 ? 20 * m.filter(c => TH_HV[c.q.fl] && !c.q.anti).length : 0) + (F && F.k === 'order' && this.kind(m.map(c => c.q)) === F.want ? 100 : 0) + (m.some(c => (c.q.run || 0) > TH_RUN[0]) ? 60 : 0) + this.moves(this.without(rows, m)).length;
    return this.plays(rows).map(m => ({ m, v: val(m) })).sort((a, b) => b.v - a.v).map(x => x.m)[0];
  },
  /** линия к экзотике: сперва с антикварками, иначе гекса; на «Зоопарке» — самая дорогая сейчас (all — любая, хоть и без очков)
   * @param {boolean} [all] */
  exoPath(all = false) {
    const R = this.bd.rows, cells = []; let best = null, v = 0, n = 0; R.forEach((r, k) => r.q.forEach((q, i) => { if (!q.ice) cells.push({ k, i, x: r.off + i, q }); }));
    const go = P => {
      if (v >= 4 || n++ > 30000) return;
      const k = P.length > 3 && this.kind(P.map(c => c.q)), w = k && TH_EX[k] ? this.fin && this.fin.k === 'zoo' && !all ? this.zooV(k) : TH_EX[k][2] : 0; if (w > v) { best = P; v = w; }
      if (P.length >= 6 || v >= 3 && P.length >= 5) return;
      const l = P[P.length - 1]; for (let dk = -1; dk <= 1; dk++) for (let dx = -1; dx <= 1; dx++) if (dk || dx) { const o = this.cell(R, l.k + dk, l.x + dx); if (o && !o.q.ice && !P.some(p => p.q === o.q) && !(P.length > 1 && P.every(c => c.x === o.x) && this.farPi(R, P[0], o))) go([...P, o]); } // прямо поперёк к кварку цвета антикварка ввод сожмёт в пион через нити (input): такую линию не советовать
    };
    for (const c of cells.reverse()) { n = 0; go([c]); if (v >= 4) break; }
    return best;
  },
  // ходов нет и не будет: спасти нить нечем
  hopeless() { return this.stuck() && !this.rescue(); },
  /** чем спасти нить без ходов из того, что уже в запасе: сдвиг хода не тратит, потом обмен — той парой, что даст ход (автор 26.12:
   * «рандомно показывает, где меняешь, и всё равно тройка не складывается, и нить просто сгорает»). wait — первый глюон ещё летит из пиона
   * @returns {{ k: string, d?: any[], p?: any[], m?: any[] } | null} */
  rescue() {
    const s = this.shiftFix(); if (s) return s;
    if (this.glAv() + this.glIn() < 1) return null;
    const o = this.look(); if (o.fix === undefined) o.fix = this.swapFix();
    return o.fix && { k: this.glAv() > 0 && this.swapOn ? 'sw' : 'wait', ...o.fix };
  },
  /** сдвиг, после которого на доске есть ход: нить и сторона (d), сам ход (m); тройка дороже пиона */
  shiftFix() {
    let best = null, v = 0; const R = this.bd.rows, h = TH_LEN / 2;
    for (const [k, d] of this.knobs()) {
      R[k].off += d; const L = this.plays(R).filter(m => !this.inf || m.every(c => c.x >= -h && c.x < h)); R[k].off -= d; // за краем бесконечной нити кварк уже ушёл
      const T = L.find(m => m.length === 3), n = (T ? 100 : 0) + L.length; if (n > v) { v = n; best = { k: 'sh', d: [k, d], m: T || L[0] }; }
    }
    return best;
  },
  /** сколько кварков одного цвета подряд на нити @param {any} r */
  runTop(r) { let n = 0, top = 0; r.q.forEach((q, i) => { const o = r.q[i - 1]; n = q.anti ? 0 : o && !o.anti && o.col === q.col ? n + 1 : 1; top = Math.max(top, n); }); return top; },
  /** какой новый ход даст обмен соседей a и b: сам ход и цена (тройка дороже пиона) или null. Обмен — тоже ход: конец, что застынет
   * после него, не в счёт, антинить считается уже сходившей (anNext); ряд из TH_RUN[1] одного цвета взорвал бы нить @param {any} a @param {any} b */
  swapGain(a, b) {
    const R = this.bd.rows, F = this.fin, ice = this.chap >= 6 && this.has('warm') ? this.nextIce() : null, an = this.inf && this.has('anti'), fold = an && this.anLive().some(t => t.n <= 1);
    const flip = () => { [a.q.col, b.q.col] = [b.q.col, a.q.col]; }, has = (m, c) => m.some(o => o.q === c.q);
    let best = null, v = 0; flip();
    if (!this.inf || ![a.k, b.k].some(k => !R[k].anti && this.runTop(R[k]) >= TH_RUN[1])) {
      const N = an ? R.map(r => r.anti && r.q.length > 2 ? { ...r, q: this.anNext(r.q) } : r) : R;
      const L = this.plays(N, new Set([a.q, b.q])).filter(m => !(m.length === 3 && has(m, a) && has(m, b)) && !(ice && m.some(c => c.q === ice.q)) && !(fold && m.some(c => R[c.k].anti)));
      for (const m of L) { const w = (m.length === 3 ? 100 : 0) + (F && F.k === 'order' && this.kind(m.map(c => c.q)) === F.want ? 50 : 0) + L.length; if (w > v) { v = w; best = m; } }
    }
    flip(); return best && { m: best, v };
  },
  /** обмен, который вернёт ход: пара соседей (p) и ход после него (m) или 0 — такого нет. Учебную нить обмен открывает всю (swapBest) */
  swapFix() {
    const R = this.bd.rows, s = this.inf ? null : this.swapBest(), g0 = s && this.swapGain(s[0], s[1]); if (s && g0) return { p: s, m: g0.m };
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
      Note.show(t.q, 'Застывание', 'Конец нити застыл: этот кварк не взять в линию. Следующим застынет конец с инеем.', 1.2);
    }
  },
  thaw() {
    const L = this.bd ? this.bd.rows.flatMap((r, k) => r.q.map(q => ({ q, k }))).filter(o => o.q.ice).sort((a, b) => b.q.ice - a.q.ice).slice(0, TH_THAW) : [];
    for (const { q, k } of L) { q.ice = 0; q.fl0 = .6; fxRing(q.x, q.y, .1, [255, 190, 110], this.u, .6); if (this.inf) this.feed(k); }
    if (L.length) { this.st.thaw = (this.st.thaw || 0) + L.length; this.float(this.C.x, this.C.y - 1.6, 'пион согрел нить', [255, 200, 130], 15); }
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
  /** ряды на бесконечных нитях: понятие — живой карточкой, TH_RUN[1] подряд — нить взрывается через TH_RUNT с, если ряд не разбить @param {number} dt */
  tickRuns(dt) {
    if (!this.bd) return;
    for (const r of this.bd.rows) {
      if (r.anti || !this.inf || this.bd.sw) { for (const q of r.q) q.run = 0; r.hot = 0; continue; }
      const top = this.runs(r);
      if (top >= TH_RUN[0] && this.lock <= 0 && !Note.on && !Note.q.length) { const q = r.q.find(q => q.run === top); if (q) Note.how(q, 'Ряд одного цвета', 'Кварки одного цвета отталкиваются. Четыре подряд дрожат, а шесть подряд взорвут нить: возьми один из них в тройку или обменяй с соседом.', 1.2, () => (q.run || 0) >= TH_RUN[0]); }
      if (top < TH_RUN[1]) { r.hot = 0; continue; }
      if (this.path.length || this.mrg.length || this.lock > 0) continue; // линия в руке — ещё есть чем разбить
      if ((r.hot = (r.hot || 0) + dt) >= TH_RUNT) this.burst(r);
    }
  },
  /** взрыв нити: её кварки разлетаются, приходит новая; в вызове стоит хода @param {any} r */
  burst(r) {
    const k = this.bd.rows.indexOf(r), hot = r.q.filter(q => (q.run || 0) >= TH_RUN[1]), o = hot[hot.length >> 1] || r.q[0], c = QCOL[o.col];
    for (const q of r.q) { const a = Math.atan2(q.y - o.y, q.x - o.x) + rnd(-.9, .9), v = rnd(6, 11); this.away.push({ ...q, run: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0 }); }
    this.st.boom = (this.st.boom || 0) + 1; this.st.lost += r.q.length;
    fxFlash(o.x, o.y, this.u * 2.4, c, .8); fxRing(o.x, o.y, .2, c, this.u * 5, .8); fxRing(o.x, o.y, .1, [255, 255, 255], this.u * 3, .5); Sfx.play('annih'); Sfx.play('snap');
    this.float(o.x, o.y - this.u, this.fin ? 'шесть одного цвета: нить взорвалась, минус ход' : 'шесть одного цвета: нить взорвалась', [255, 170, 130], 17);
    if (this.fin) { this.fin.left--; this.fin.log.push(''); }
    Object.assign(r, { q: [], L: [], R: [], off: 0, sh: 0, hot: 0 }); this.tip = null; this.idle = 0; this.path = [];
    this.lay(0); this.feed(k);
  },
  // ---------- какая доска следующая ----------
  curStep() { return this.steps().findIndex(s => !s.d); },
  nextBoard() {
    const R = this.nRows();
    if (this.chap >= 2 && !this.fin) { // учёба обмена — своя короткая нить, дальше снова бесконечная
      const w = this.needSwap() && this.swapRow(); this.inf = !w;
      if (w) { this.setBoard([w]); this.bd.sw = true; return; }
    }
    if (this.inf) { for (let i = 0; i < 40; i++) { if (i) this.ownBack(); this.setBoard(Array.from({ length: R + (this.has('anti') ? 1 : 0) }, (_, k) => { const r = { q: /** @type {any[]} */ ([]) }; while (r.q.length < TH_LEN) r.q.push(k === R ? this.fresh(true, r) : this.freshAt(r, 1)); if (k === R) this.anCalm(r); return r.q; })); if (this.moves(this.bd.rows).filter(m => m.length === 3).length >= 2) break; } return; }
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
    this.ownBack(); this.bd = null; this.path = []; this.tip = null; this.nextT = TH_NEXT;
  },
  startFin(k) {
    this.inf = true; if (this.swapOn) this.gl = Math.max(this.gl, TH_GL0);
    this.fin = { k, n: 0, left: TH_TURNS, want: pick(['p', 'n']), made: /** @type {Record<string, number>} */ ({}), log: /** @type {string[]} */ ([]), rec: (LB.best('th.' + k) || { s: 0 }).s }; this.nextT = .4; this.path = []; this.tip = null;
    Tel.ev('fin', { k: 'th.' + k, st: 'go' });
  },
  // ход в счёт проверки: что собрано (k) и через сколько нитей
  finTurn(k, cross, qs = [], spend = true) {
    const F = this.fin; if (!F) return;
    if (spend) { F.left--; (F.log ||= []).push(F.k === 'order' ? k === F.want ? k : '' : F.k === 'rare' ? qs.filter(q => !q.anti && TH_HV[q.fl]).map(q => q.fl).join('') : this.zooV(k) > 0 ? k : ''); } // log — ряд ходов над нитями: что дал ход (заказ — p или n, «Редкие» — тяжёлые тройки, «Зоопарк» — вид частицы), '' — ничего; искра и сила тяжёлого считаются, но хода не тратят
    if (F.k === 'order' && k === F.want) { F.n++; this.oa = { t: 0, k, q: qs.map(q => ({ col: q.col, fl: q.fl, x: q.x, y: q.y })) }; F.want = pick(['p', 'n']); } // отклик заказа (oa): кварки летят в ячейки
    else if (F.k === 'order' && ['p', 'n', 'delta', 'hyp'].includes(k)) this.oShake = TH_OA[3]; // не тот нуклон: плашка вздрагивает
    if (F.k === 'rare') F.n += qs.reduce((s, q) => s + (!q.anti && TH_HV[q.fl] ? TH_HV[q.fl].w : 0), 0);
    if (F.k === 'zoo' && TH_EX[k]) { F.n += this.zooV(k); F.made[k] = (F.made[k] || 0) + 1; }
  },
  /** «Зоопарк»: очков за вид k сейчас, повтор дешевле на одно (урок 324: одними пионами набиралось столько же, сколько с умом);
   * не на «Зоопарке» — 0 @param {string} k */
  zooV(k) { const F = this.fin; return F && F.k === 'zoo' && TH_EX[k] ? Math.max(0, TH_EX[k][2] - (F.made[k] || 0)) : 0; },
  finOver() { const F = this.fin; return !!F && !this.mrg.length && F.left <= 0; },
  endFin() {
    const F = this.fin, key = 'th.' + F.k, need = TH_NEED[/** @type {keyof typeof TH_NEED} */ (F.k)], g = Exam.grade(F.n, need), pts = Exam.settle(/** @type {any} */ (this), key, g), pay = g > 0 ? TH_FINP[0] + TH_FINP[1] * Math.min(F.n, TH_FINP[2]) : 0;
    this.fins[F.k] = F.n; this.fin = null; this.nextT = Math.max(this.nextT, 1.6); this.kn += pay;
    if (F.k === 'zoo') this.zooK = Object.keys(F.made).length;
    const r = Exam.record(key, F.n, this.cheated); Sfx.play(r.rec ? 'star' : g > 0 ? 'goal' : 'fizzle');
    Tel.ev('fin', { k: key, st: 'end', n: F.n, rec: r.rec, ok: g > 0 });
    Exam.done(/** @type {any} */ (this), TH_CH[this.chap].n, this.finTxt(F.k, F.n), r.line, { ok: g > 0, pay, pts, need });
  },
  finTxt(k, n) { return k === 'order' ? `заказов ${n} из ${TH_TURNS}` : `очков ${n}`; },

  // ---------- ход ----------
  /** что выйдет из линии: { ok, k, txt } */
  judge() {
    const m = this.path.map(c => c.q);
    if (m.length < 2) return null;
    const k = this.kind(m), T = /** @type {Record<string, string>} */ ({ p: '→ протон', n: '→ нейтрон', delta: '→ Δ', anti: '→ антинуклон: сожжёт твои нуклоны', meson: this.chap >= 2 ? '→ пион: распадётся и оставит глюон' : '→ пион', tetra: '→ тетракварк: два пиона', penta: '→ пентакварк: нуклон и пион', hexa: '→ гексакварк: два нуклона' });
    const zoo = this.fin && this.fin.k === 'zoo' && k && TH_EX[k] ? ` · очки: ${this.zooV(k)}` : '';
    if (k === 'hyp') return { ok: true, k, txt: `→ ${this.hypSym(m)}: гиперон` };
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
    if (this.inf && this.has('anti')) this.anTurn();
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
  /** на антинити кончился один из цветов: тройке не выйти, пока такой антикварк не придёт с конца. Это приём игрока, поэтому подпись —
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
    if (r.q.length < 3) { // погасла: через TH_AN ходов приходит новая, целиком
      if (++this.anT >= TH_AN) {
        this.anT = 0; const old = new Set(r.q); while (r.q.length < TH_LEN) r.q.push(this.fresh(true, r));
        this.anCalm(r); r.off = -TH_LEN / 2; this.lay();
        for (const q of r.q) if (!old.has(q)) { q.x = q.gx + (this.tall() ? 0 : viewRadius() * 1.2); q.y = q.gy + (this.tall() ? viewRadius() * 1.2 : 0); }
        this.float(this.C.x, this.C.y - 1.6, 'пришла новая антинить', [255, 160, 220], 15); Sfx.play('fresh');
      }
    } else { this.anT = 0; const s = this.anPlan(r.q); if (s) this.anSwap(s[0], s[1]); else this.anDry(r); }
    const old = L.filter(o => o.n > 0 && this.anOk(o.q)); this.anRdy = [...old, ...this.anFind(old).map(q => ({ q, n: TH_ANW }))];
    this.anGrow(); const t0 = this.anRdy[0], q0 = t0 && t0.q[1];
    if (q0) Note.how(q0, 'Антинить складывает', 'Эти антикварки дрожат: через два хода они сложатся в антинуклон. Погаси любой из них своим кварком того же цвета.', 1.2, () => this.anLive().some(t => t.q.includes(q0)));
  },
  /** последний шаг на первой ступени мест: антивещество кончилось, антинить гаснет, пока мест не докупят (anBack). Иначе при слабой игре она сжигала бы нуклоны быстрее, чем они
   * копятся, и общая цель не достигалась бы никогда (бот наугад, 26.12) */
  anEnd() {
    const k = this.antiRow(); this.buys.delete('anti'); this.st.anEnd = 1; if (k < 0) return;
    const r = this.bd.rows[k], m = this.at(k, 0);
    for (const q of r.q) { const a = Math.random() * TAU; this.away.push({ ...q, vx: Math.cos(a) * 5, vy: Math.sin(a) * 5, t: 0 }); }
    this.bd.rows.splice(k, 1); this.anRdy = []; this.path = []; this.tip = null; this.lay(0);
    fxRing(m[0], m[1], .3, [255, 160, 220], this.u * 5, 1); Sfx.play('annih');
    Note.show({ x: m[0], y: m[1] }, 'Антивещество кончилось', 'Антинить погасла, и твои протоны и нейтроны никто не сожжёт. Осталось заполнить все места.', 1.4);
  },
  /** мест стало больше — антинить вернулась, и на ней большие антикварки: дальше вещество приходится отстаивать */
  anBack() {
    if (this.has('anti') || !this.st.anEnd) return; this.buys.add('anti'); this.anRdy = []; this.anT = 0; if (this.bd && this.inf) this.addRow(true);
    Note.show(this.mid(), 'Антинить вернулась', 'Теперь больших антикварков на ней ещё больше. Заполненные места уже не сгорят. Уйти к ядрам можно в любой момент: кнопка в лавке.', 2.4);
  },
  // строка под нитями: когда придёт новая антинить (готовые тройки видны сами: дрожат, а над ними точки — сколько ходов осталось)
  anTxt() {
    const k = this.antiRow(), r = k >= 0 ? this.bd.rows[k] : null;
    return r && r.q.length < 3 ? `новая антинить через ${TH_AN - this.anT}` : '';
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
    if (m.some(c => c.q.anti) && J.k !== 'anti') this.thaw();
    if (J.k === 'meson' && this.bd.rows[m[0].k].anti !== this.bd.rows[m[1].k].anti) this.st.am++; // с антинити
    if (m.length === 3 && !m[0].q.anti) { // белое на одной нити: вторая и третья нить приходят по ступеням, затем по белому на каждой (e3 — биты нитей)
      const one = m.every(c => c.k === m[0].k) ? m[0].k : -1;
      if (one === 1) this.st.r2++; if (one === 2) this.st.r3++; if (one >= 0 && one < 3 && this.wantK() === 'e3') this.st.e3 |= 1 << one;
      if (m.some(c => c.q.fl === 'b')) this.st.hb++;
    }
    const hv = m.filter(c => TH_HV[c.q.fl] && !c.q.anti), qs = m.map(c => c.q); // ▲ s тянет нить: сдвиг; ■ c и ⬢ b — искра (автор 07.12)
    if (m.length === 3 && m.some(c => c.q.sw)) this.st.sw3++;
    this.hvGive(hv);
    this.rpAdd(J.k);
    this.finTurn(J.k, cross, qs); this.take(m, J.k); if (this.oa && this.oa.t === 0) this.mrg[this.mrg.length - 1].ord = true; Sfx.chord(this.chordOf(J.k, m), TH_ROOT);
    if (J.k === 'hyp') { this.spark(qs); this.powQ(qs, 0); }
    this.turn(); this.lay(0);
  },
  // снять с нитей и слить @param {any[]} m @param {string} k
  take(m, k) {
    const qs = m.map(c => c.q), N = qs.length; this.bd.rows = this.without(this.bd.rows, m);
    const own = qs.filter(q => q.own).length; if (own) { this.kn += own * TH_OWNK; this.st.own = (this.st.own || 0) + own; }
    if (this.inf) for (const j of new Set(m.map(c => c.k))) this.feed(j);
    this.mrg.push({ q: qs, k, t: 0, x: qs.reduce((s, q) => s + q.x, 0) / N, y: qs.reduce((s, q) => s + q.y, 0) / N });
  },
  /** сдвинуть нить k на шаг @param {number} k @param {number} d */
  shift(k, d) {
    const r = this.bd && this.bd.rows[k]; if (!r || this.sh < 1 || !this.inf && Math.abs(r.sh + d) > TH_SH || r.q.some(q => q.ice)) return false;
    r.off += d; r.sh += d; if (this.inf) this.feed(k); this.sh--; this.tipK = null; this.st.shifts++; this.tip = null; this.idle = 0; Sfx.play('grab'); this.lay(0); return true;
  },
  /** ручки сдвига на концах нитей: [нить, направление, x, y] */
  knobs() {
    if (!this.bd || this.sh < 1 || !Spot.had('Сдвиг') || this.doneAt !== null) return [];
    return this.bd.rows.flatMap((r, k) => r.q.length && !r.anti && !r.q.some(q => q.ice) ?[-1, 1].filter(d => this.inf || Math.abs(r.sh + d) <= TH_SH).map(d => [k, d, ...this.at(k, d < 0 ? r.off - 1 : r.off + r.q.length)]) : []);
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
    this.hvGive(hv);
    this.rpAdd(k); this.finTurn(k, false, qs, false); this.take(m, k); if (this.oa && this.oa.t === 0) this.mrg[this.mrg.length - 1].ord = true;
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
      const k = L.indexOf(P); this.st.brn++; this.bd.rows = this.without(this.bd.rows, P.flat()); if (this.inf) this.feed(k);
      for (const [b, a] of P) {
        this.mrg.push({ q: [b.q, a.q], k: 'meson', t: 0, x: (b.q.x + a.q.x) / 2, y: (b.q.y + a.q.y) / 2 }); this.arcs.push({ x: h.x, y: h.y, x2: a.q.x, y2: a.q.y, t: 0, c: TH_FIRE }); fxRing(a.q.x, a.q.y, .1, TH_FIRE, this.u * .9, .5);
        this.finTurn('meson', false, [b.q, a.q], false); // в счёт вызова, но ход цел
      }
      this.thaw(); fxFlash(h.x, h.y, this.u * .6, TH_FIRE, .4); Sfx.play('annih');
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
      if (G.stage === this) this.zoo('meson', m.x, m.y + 1.6);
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
  glIn() { return this.pi.filter(o => o.g).length + this.gf.filter(g => !g.qs).length; },
  /** глюонов для обмена: в запасе, а запас пуст — и те, что в пути (автор 26.12: «даём возможность им воспользоваться сразу,
   * траектория пусть меняется в этом случае») */
  glAv() { return this.gl + (this.swapOn ? this.glIn() : 0); },
  /** место запаса: у нити, поперёк неё за крайней нитью @returns {[number, number]} */
  poolXY() { const R = this.bd ? this.bd.rows.length : 1, d = ((R - 1) / 2 * 1.3 + 1.25) * this.u; return this.tall() ? [this.bd ? this.home({ kind: 'n', sl: -1 }).x : this.C.x - d, this.C.y + (this.bd ? this.endW() : 5) * this.u * .66] : [this.C.x + this.gOff, this.C.y + d]; }, // на высоком — под сеткой нейтронов
  poolOn() { return this.swapOn || this.gf.length > 0; },
  // запасы у нити, которые уже в игре: глюоны (с первого обмена), сдвиги и замены (с первого случая) — урок 289
  /** @returns {{ k: string, n: number, N: number, sym: string, name: string, c: RGB, more?: string }[]} */
  pools() {
    const L = /** @type {{ k: string, n: number, N: number, sym: string, name: string, c: RGB, more?: string }[]} */ ([]);
    if (this.poolOn()) L.push({ k: 'g', n: this.gl, N: this.cap.g, sym: 'g', name: 'глюоны', c: [255, 222, 120] });
    if (this.st.shifts || this.sh) L.push({ k: 's', n: this.sh, N: this.cap.s, sym: '↔', name: 'сдвиги', c: [150, 215, 255] });
    if (this.st.sw3) L.push({ k: 'r', n: this.rp, N: this.cap.r, sym: '↻', name: 'замены', c: [215, 195, 255], more: this.rp < this.cap.r ? ` · ещё ${TH_RP - this.rpN} белых` : '' });
    return L;
  },
  /** пион распался: его глюон летит в запас @param {any} o */
  gluFrom(o) { this.gf.push({ x0: o.x, y0: o.y, t: 0, qs: null }); fxFlash(o.x, o.y, this.u * .35, [255, 222, 120], .35); Sfx.play('decay'); },
  /** глюон летит к перекрашиваемым кваркам: из запаса, а запас пуст — тот, что в пути, сворачивает к ним (в полёте — раньше, чем в пионе:
   * пион распадается сразу) @param {any[]} qs */
  glUse(qs) {
    Sfx.play('pop');
    if (this.gl > 0) { this.gl--; this.gf.push({ x0: this.gp.x, y0: this.gp.y, t: 0, qs }); return; }
    const g = this.gf.find(g => !g.qs && !g.done), o = g ? null : this.pi.find(o => o.g);
    if (g) { const [x, y] = this.gluAt(g); Object.assign(g, { x0: x, y0: y, t: 0, qs }); }
    if (o) { o.g = false; o.t = TH_PIL; this.gluFrom(o); this.gf[this.gf.length - 1].qs = qs; }
    if (g || o) this.st.glu++;
  },
  /** обмен без глюона: запас мигает, совет по одной теме */
  noGlu() { this.glNo = 1; tipMsg('th:nogl', 'Для обмена нужен глюон, а запас пуст. Погаси антикварк, и пион оставит глюон.'); },
  /** где летящий глюон: дугой от начала к запасу или к кваркам @param {any} g @returns {[number, number]} */
  gluAt(g) {
    const s = smooth(0, 1, g.t / TH_GLF), N = g.qs ? g.qs.length : 0, tx = N ? g.qs.reduce((a, q) => a + q.x, 0) / N : this.gp.x, ty = N ? g.qs.reduce((a, q) => a + q.y, 0) / N : this.gp.y, b = Math.sin(Math.PI * s) * .25;
    return [lerp(g.x0, tx, s) - (ty - g.y0) * b, lerp(g.y0, ty, s) + (tx - g.x0) * b];
  },
  tickGlu(dt) {
    const [px, py] = this.poolXY(), k = 1 - Math.exp(-dt * 6); this.gp.x += (px - this.gp.x) * k; this.gp.y += (py - this.gp.y) * k;
    this.glNo -= dt; this.glPop -= dt;
    for (const [k, v] of /** @type {[string, number][]} */ ([['s', this.sh], ['r', this.rp]])) { if (v > (this.pLast[k] ?? v)) this.pPop[k] = .6; else this.pPop[k] = (this.pPop[k] || 0) - dt; this.pLast[k] = v; } // прибавилось — плашка вспыхивает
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
  // ---------- общая цель уровня (автор 26.12): сетка из capN() мест у протонов и такая же у нейтронов ----------
  /** мест у каждого вида сейчас */
  capN() { return TH_CAP[this.capI]; },
  /** сколько мест уже закреплено: ступень, что была заполнена вся, антинуклоны больше не жгут — сделанное не пропадает */
  safeN() { return this.st.full ? TH_CAP[this.st.full - 1] : 0; },
  /** сетка вида k: середина, столбцы, строки, шаг — самый крупный, что помещается у своего места (полный прямоугольник — охотнее, а число столбцов
   * меняется, только если новое заметно лучше: сетка не перестраивается от каждой карточки) @param {string} k */
  slotFit(k) {
    const was = this.sg ? this.sg[k].c : 0;
    const h = this.home({ kind: k, sl: -1 }), B = this.bd, z = refZ(), [, hh] = halfView(z), tall = this.tall(), W = Math.max(.8, this.band() - .1);
    const top = cam.y - hh + Math.min((G.taskY || 120) + 34, G.H * .4) / z, bot = cam.y + hh - (G.H - Math.min(aboveShop(), G.H - 84)) / z - .75;
    const H = Math.max(1.2, tall ? (B ? this.endW() * this.u : 2) * .6 : 2 * Math.min(this.C.y - top, bot - this.C.y) - .4);
    const N = this.capN(); let best = { c: 1, r: N, s: 0 }, bv = 0; // кайма под лишних (xSpots): по полшага с каждой стороны
    for (let c = 1; c <= N; c++) { const r = Math.ceil(N / c), s = Math.min(TH_CELL, W / (c + 1), H / (r + 1)); const v = s * (N % c ? .84 : 1) * (c === was ? 1.2 : 1); if (v > bv + 1e-6) { bv = v; best = { c, r, s }; } }
    return { x: h.x, y: h.y, ...best };
  },
  /** места для лишних: россыпью вокруг своей сетки (автор 26.12: «лишние тоже должны рисоваться просто вокруг сетки необходимого») — в кадре, не
   * на нитях, не на подписи под сеткой, не на запасах. Порядок такой, что первые уже стоят с разных сторон @param {string} k */
  xSpots(k) {
    const g = this.sg[k], z = refZ(), [hw, hh] = halfView(z), B = this.bd, tall = this.tall(), S = /** @type {{ x: number, y: number }[]} */ ([]);
    const L = B ? this.endW() * this.u : 2, T = B ? (B.rows.length / 2 * 1.3 + .6) * this.u : .8, bx = tall ? T : L, by = tall ? L : T;
    const top = cam.y - hh + Math.min((G.taskY || 120) + 24, G.H * .4) / z, bot = cam.y + hh - (G.H - Math.min(aboveShop(), G.H - 84)) / z - .4;
    const ok = (x, y) => Math.abs(x - cam.x) < hw - .25 && y > top && y < bot && (Math.abs(x - this.C.x) > bx - .1 || Math.abs(y - this.C.y) > by - .1) && !(y > g.y && Math.abs(x - g.x) < 58 / z) &&
      !(this.poolOn() && Math.hypot(x - this.gp.x, y - this.gp.y) < this.u * 1.3) && !(isTouch() && x > cam.x + hw - 84 / z && y > cam.y + hh - 390 / z);
    const add = (cx, cy) => { const n = cx * 3 + cy * 7, x = g.x + (cx + .1 * Math.sin(n * 5.1)) * g.s, y = g.y + (cy + .1 * Math.sin(n * 3.7)) * g.s; if (ok(x, y)) S.push({ x, y }); };
    for (let d = 0; d < 3 && S.length < TH_XTRA; d++) { // ближний ряд занят нитями или краем кадра — следующий, подальше
      const w = g.c / 2 + .55 + d * .8, h = g.r / 2 + .55 + d * .8; S.length = 0;
      for (let i = 0; i < g.c; i++) { add(i - (g.c - 1) / 2, -h); add(i - (g.c - 1) / 2, h); } for (let i = 0; i < g.r; i++) { add(-w, i - (g.r - 1) / 2); add(w, i - (g.r - 1) / 2); }
    }
    S.sort((a, b) => Math.atan2(a.y - g.y, a.x - g.x) - Math.atan2(b.y - g.y, b.x - g.x));
    return Array.from({ length: TH_XTRA }, (_, j) => S.length ? S[Math.floor((j * 3 % TH_XTRA) * S.length / TH_XTRA)] : { x: g.x, y: g.y - (g.r / 2 + .5) * g.s });
  },
  /** место i вида k, мир: в сетке, а с capN() — среди лишних вокруг неё @param {string} k @param {number} i */
  slotAt(k, i) { const g = this.sg[k]; if (i >= this.capN()) return (g.ex ||= this.xSpots(k))[Math.min(i - this.capN(), TH_XTRA - 1)]; return { x: g.x + (i % g.c - (g.c - 1) / 2) * g.s, y: g.y + (Math.floor(i / g.c) - (g.r - 1) / 2) * g.s }; },
  /** сетки идут за нитями плавно; каждому нуклону — первое свободное место, лишние (до TH_XTRA) — вокруг сетки и сразу занимают
   * освободившееся, остальным места нет: они улетают @param {number} dt */
  tickSlots(dt) {
    if (this.bd || !this.sg) { // между досками сетка стоит
      const F = /** @type {any} */ ({ p: this.slotFit('p'), n: this.slotFit('n') }), k = this.sg ? 1 - Math.exp(-dt * 4) : 1;
      if (!this.sg) this.sg = F; else for (const q of ['p', 'n']) { const g = this.sg[q], f = F[q]; g.c = f.c; g.r = f.r; for (const e of ['x', 'y', 's']) g[e] += (f[e] - g[e]) * k; }
    }
    const cap = this.capN(), all = cap + TH_XTRA;
    for (const k of ['p', 'n']) {
      this.sg[k].ex = null; const L = this.white.filter(w => w.kind === k && !w.dead && !w.out), used = new Set();
      for (const w of L) if (w.sl == null || w.sl < 0 || w.sl >= all || used.has(w.sl)) w.sl = -1; else used.add(w.sl);
      const free = (/** @type {number} */ a, /** @type {number} */ b) => { for (; a < b; a++) if (!used.has(a)) return a; return -1; }, sit = (/** @type {any} */ w, /** @type {number} */ s) => { if (s < 0) return false; used.delete(w.sl); w.sl = s; used.add(s); return true; };
      for (const w of L.filter(w => w.sl >= cap).sort((a, b) => a.sl - b.sl)) if (!sit(w, free(0, cap))) break; // место в сетке освободилось — лишний туда
      for (const w of L) if (w.sl < 0 && !sit(w, free(0, all)) && w.t > .8) { // ни места, ни лишнего
        const a = Math.atan2(w.y - this.C.y, w.x - this.C.x) + rnd(-.4, .4); w.out = 1e-6; w.vx = Math.cos(a) * 5; w.vy = Math.sin(a) * 5; this.st.over = (this.st.over || 0) + 1; this.float(w.x, w.y - .6, 'нет места: улетел', [200, 200, 220], 13);
      }
    }
    if (this.white.some(w => w.dead)) this.white = this.white.filter(w => !w.dead);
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
  /** нуклон сгорел @param {any} w */
  burnW(w) { w.dead = true; this.st.burn = (this.st.burn || 0) + 1; fxFlash(w.x, w.y, 1.2, [255, 255, 255], .6); fxRing(w.x, w.y, .3, [255, 160, 220], 2.4, .7); Sfx.play('annih'); },
  // антинуклоны летят к ближайшему своему нуклону (сперва того же вида) и сгорают вместе с ним; вспышка перекидывается на соседей (anBurn)
  tickAnti(dt) {
    if (this.go || this.doneAt !== null) { for (const o of this.an) fxRing(o.x, o.y, .3, [255, 160, 220], 1.6, .6); this.an = []; } // уровень решён: пока ждём перехода, собранное не горит (урок 336)
    for (const o of this.an) {
      o.t += dt; if (o.t < .6) continue;
      if (o.ch) { // цепочка: от сгоревшего к следующему
        if ((o.cd -= dt) > 0) continue;
        const w = o.ch.shift(); if (w && !w.dead) { this.arcs.push({ x: o.x, y: o.y, x2: w.x, y2: w.y, t: 0 }); o.x = w.x; o.y = w.y; o.n++; this.burnW(w); }
        o.cd = TH_ANBT; if (!o.ch.length) { o.dead = true; this.float(o.x, o.y - .7, `${o.hv ? 'большой антинуклон' : o.k === 'p' ? 'антипротон' : 'антинейтрон'}: −${o.n}`, [255, 160, 220], o.hv ? 22 : 18); }
        continue;
      }
      const safe = this.safeN(), L = this.white.filter(w => !w.dead && !w.out && (w.kind === 'p' || w.kind === 'n') && !(w.sl >= 0 && w.sl < safe)), S = L.filter(w => w.kind === o.k), w = (S.length ? S : L).sort((a, b) => Math.hypot(a.x - o.x, a.y - o.y) - Math.hypot(b.x - o.x, b.y - o.y))[0];
      o.w = w; if (!w) { if (o.t > 3) { o.dead = true; fxRing(o.x, o.y, .3, [255, 160, 220], 1.6, .6); if (safe) this.float(o.x, o.y - .6, 'гасить нечего: места закреплены', [140, 235, 170], 14); } o.ws = []; continue; } // o.w — цель: к ней тянется нить на рисунке, от неё — к соседям (ws), что сгорят следом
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
  // что получат «Ядра»: каждый TH_HANDK-й нуклон, что стоит на своём месте (лишние не в счёт), не меньше TH_HAND; доля n сохраняется
  get groups() {
    const p = this.white.filter(w => w.kind === 'p' || w.kind === 'hyp' && w.fl.filter(f => f === 'u').length >= 1), n = this.white.filter(w => w.kind === 'n' || w.kind === 'delta' && w.fl[0] === 'd'), { p: a, n: b } = this.np(), cap = this.capN(), k = Math.min(1, Math.max(TH_HAND, Math.round((Math.min(a, cap) + Math.min(b, cap)) / TH_HANDK)) / Math.max(1, p.length + n.length)), g = new Map();
    for (const [L, kind] of /** @type {[any[], string][]} */ ([[p, 'p'], [n, 'n']])) for (const w of L.slice(0, Math.round(L.length * k))) g.set(w.id, { kind, m: [w] });
    return g;
  },

  // ---------- главы ----------
  chapOf() { const c = this.steps().find(s => !s.d); return c ? c.ch : 6; },
  examCh(ch) { return !!TH_CH[ch] && !!TH_CH[ch].fin; },
  tickChapter() {
    this.pend = false;
    if (this.doneAt !== null || this.advanced || G.prev || this.banner < .5 || this.fin) return;
    const c0 = TH_CH[this.chap];
    if (c0 && c0.fin && this.fins[c0.fin] === undefined) { if (Exam.ready(this.chap)) this.startFin(c0.fin); return; }
    const ch = this.chapOf();
    const n0 = Math.floor(this.chap), was = this.chap && Math.floor(ch) > n0 ? `Глава ${thN(n0)} «${TH_CH[n0].n}»` : '';
    if (ch > this.chap && !this.mrg.length) chapPraise(this, ch, was);
    this.pend = this.inf && ch > this.chap; // нить бесконечна: без остановки рук паузы перед главой не дождаться
    if (!Beat.held('chap', ch > this.chap && !this.mrg.length, this.chap === 0 ? 0 : 3)) return;
    this.chap = ch; this.pend = false; const C = TH_CH[ch], n = Math.floor(ch); if (!C) return;
    Known.add('chap:t' + ch); G.taught.push(learntK('chap:t' + ch));
    chapCine(thN(ch), TH_CHN, C.fin ? ` · ${TH_CH[n].n}` : '', C, C.fin ? 'th.' + C.fin : null, was);
  },
  spotOk() { return !this.advanced && this.lock <= 0 && this.banner > 5.6; }, // заставка уровня ушла: пауза не встаёт под неё (урок 289)
  np() { let p = 0, n = 0; for (const w of this.white) if (w.out || w.dead) continue; else if (w.kind === 'p') p++; else if (w.kind === 'n') n++; return { p, n }; },
  steps() {
    const m = this.made, f = this.fins, F = this.fin, st = this.st, how = 'зажми кварк, проведи линию через два соседних и отпусти. Все три цвета должны быть разными: ими помечены и точки, одна, две или три';
    const run = k => !!F && F.k === k;
    const all = m.p + m.n + m.delta, { p, n } = this.np(), cap = this.capN(), pf = p >= cap, nf = n >= cap;
    // give — что приходит само с началом шага; want — какой ход нужен (подсказка, помеха почаще)
    return [
      { t: 'Собрать белое из трёх соседей', h: how, hx: `${how}. Пока ты ведёшь линию, рядом с ней написано, что получится`, p: [Math.min(all, 2), 2], s: 'белое', d: all > 1, ch: 1 },
      { t: 'Погасить антикварк', h: this.bd && !this.bd.rows.some(r => r.q.some(q => q.anti)) ? 'собери эту нить, и антикварк появится на следующей' : 'антикварк полый. Зажми соседний кварк того же цвета, проведи к антикварку линию и отпусти', hx: 'через полый антикварк линию не провести. Зажми соседний кварк того же цвета, проведи линию на антикварк и отпусти: оба исчезнут', s: 'антикварк', d: (st.meson || 0) > 0, ch: 1, want: 'pi' },
      { t: 'Собрать всю нить без остатка', h: 'собери в белое все кварки нити и погаси антикварк', hx: 'нить стягивается, и соседи меняются. Думай, какие кварки сойдутся после хода', s: 'нить дочиста', d: st.big > 0, ch: 1 },
      { t: 'Получить глюон', h: 'погаси антикварк кварком того же цвета: получится пион, а распадаясь, он оставит глюон', hx: 'зажми кварк, проведи линию к соседнему антикварку того же цвета и отпусти. Пион оставит глюон', s: 'глюон', d: st.glu > 0, ch: 2, want: 'pi' },
      { t: 'Обменом сложить тройку', h: this.glAv() > 0 ? 'проведи линию от кварка к соседу другого цвета: они обменяются цветами. Потом собери тройку' : 'запас глюонов пуст. Погаси антикварк, и пион оставит глюон', hx: 'обмен тратит один глюон и меняет цвета двух соседей. Найди пару, после которой рядом окажутся красный, зелёный и синий', s: 'обмен', d: st.sw3 > 0, ch: 2, want: 'sw' },
      { t: 'Протон и нейтрон', h: 'протон собирается из ● ● ◆, а нейтрон из ● ◆ ◆, в любом порядке', hx: 'два ● и один ◆ дают протон, один ● и два ◆ дают нейтрон. Порядок не важен. Что получится, написано у линии', items: [['p⁺', !!this.mk && m.p > this.mk.p], ['n⁰', !!this.mk && m.n > this.mk.n]], s: 'протон и нейтрон', d: !!this.mk && m.p > this.mk.p && m.n > this.mk.n, ch: 2 },
      { t: 'Собрать белое на второй нити', h: 'собери белые частицы на новой нити так же, как на первой', hx: 'тройка пока собирается только на одной нити. Собери на новой несколько белых частиц', p: [Math.min(st.r2, TH_R2), TH_R2], s: 'вторая нить', d: st.r2 >= TH_R2, ch: 2, give: 'row2', want: 'r2' },
      { t: 'Собрать три одинаковые формы', h: 'собери ● ● ● или ◆ ◆ ◆ трёх разных цветов', hx: 'три кварка одной формы и разных цветов дают тяжёлую Δ. За неё меньше ✦', s: 'одинаковые формы', d: (m.delta || 0) > 0, ch: 2, give: 'delta', want: 'D' },
      { t: 'Собрать белое на третьей нити', h: 'собери белые частицы на новой нити', hx: 'тройка по-прежнему собирается на одной нити. Собери на новой несколько белых частиц', p: [Math.min(st.r3, TH_R3), TH_R3], s: 'третья нить', d: st.r3 >= TH_R3, ch: 2, give: 'row3', want: 'r3' },
      { t: 'Собрать белое на каждой нити', h: 'собери по белой частице на каждой из трёх нитей, в любом порядке', hx: 'собери по белой частице на каждой нити: скоро тройки пойдут и поперёк', items: [['1', !!(st.e3 & 1)], ['2', !!(st.e3 & 2)], ['3', !!(st.e3 & 4)]], s: 'три нити', d: st.e3 === 7, ch: 2, want: 'e3' },
      { t: 'Три в ряд через нити', h: 'проведи прямую линию через три нити, поперёк или наискосок', hx: 'теперь можно и поперёк. Зажми кварк на крайней нити и веди линию через среднюю на третью, прямо или наискосок', s: 'связь', d: st.cross >= 1, ch: 2, give: 'link', want: 'x' },
      { k: 'Заказ', wait: run('order'), t: 'Заказ', h: 'собирай ту частицу, которая заказана сейчас. Порядок кварков не важен. Любая другая тройка тратит ход впустую', hx: 'что собрать, написано на плашке «ЗАКАЗ», порядок кварков любой. Нужной тройки нет: обменяй цвета соседей', s: 'заказ', d: f.order !== undefined, ch: 2.5, ex: 'th.order' },
      { t: 'Собрать две тройки с тяжёлым кварком', h: 'возьми в тройку ▲ [s] или ■ [c]. Форма остальных не важна, важны разные цвета', hx: 'тяжёлому подходят любые кварки других цветов. ▲ [s] даёт сдвиг нити, а ■ [c] сам гасит антикварки рядом. Цифра показывает, сколько ходов ему осталось', p: [Math.min(m.hyp || 0, 2), 2], s: 'гипероны', d: (m.hyp || 0) >= 2, ch: 4, give: 'gen2', want: 'hv' },
      { t: 'Собрать тройку с ⬢ [b]', h: 'тройка с ⬢ [b] сама гасит антикварки на нити и собирает ещё одну тройку. Живёт [b] четыре хода', hx: 'кварк [b] подходит к любым двум других цветов. А [t] распадается раньше, чем найдёт пару', s: 'тройка с b', d: st.hb > 0, ch: 4, give: 'gen3', want: 'b' },
      { k: 'Редкие', wait: run('rare'), t: 'Редкие', h: 'кварк [s] даёт 1 очко, [c] 2 очка, [b] 3 очка. Бери их в тройки, пока они не распались', hx: 'в тройку можно взять даже три тяжёлых. Нет нужного цвета: обменяй соседей или сдвинь нить', s: 'редкие', d: f.rare !== undefined, ch: 4.5, ex: 'th.rare' },
      { t: 'Погасить три антикварка с антинити', h: 'проведи линию от своего кварка к антикварку того же цвета и отпусти, и оба погаснут', hx: 'веди линию от своего кварка к антикварку того же цвета, можно и через другие нити. Первой гаси дрожащую тройку: она вот-вот сложится', p: [Math.min(st.am, TH_AM), TH_AM], s: 'антинить', d: st.am >= TH_AM, ch: 5, give: 'anti', want: 'am' },
      { t: 'Собрать экзотику', h: 'веди линию дальше трёх: 6 кварков, по два каждого цвета, или 2 кварка и 2 антикварка тех же цветов', hx: 'после третьего кварка линия идёт дальше и поворачивает. Отпусти, когда у неё появится имя частицы. Проще всего 6 кварков, по два каждого цвета', s: 'экзотика', d: (st.tetra || 0) + (st.penta || 0) + (st.hexa || 0) > 0, ch: 5, give: 'exo', want: 'exo' },
      { k: 'Зоопарк', wait: run('zoo'), t: 'Зоопарк', h: 'собирай разные частицы: каждая следующая того же вида приносит на одно очко меньше', hx: 'больше всего дают пентакварк и тетракварк: начинай линию у антинити. Нет антикварков рядом: собери 6 своих кварков', s: 'зоопарк', d: f.zoo !== undefined, ch: 5.5, ex: 'th.zoo' },
      { t: 'Растопить четыре застывших конца', h: 'сделай пион или экзотическую частицу с антикварком', hx: 'застывший кварк не взять в линию. Погаси антикварк соседом того же цвета, и пион согреет застывший конец', p: [Math.min(st.thaw || 0, TH_THAWN), TH_THAWN], s: 'тепло', d: (st.thaw || 0) >= TH_THAWN, ch: 6, give: 'warm', want: 'pi' },
      { t: pf && nf ? 'Все места заполнены' : 'Заполнить все места вокруг нитей', h: pf && nf ? 'переходи к ядрам или купи ещё места' : pf ? 'остались нейтроны: ● ◆ ◆ трёх разных цветов' : nf ? 'остались протоны: ● ● ◆ трёх разных цветов' : 'протон собирается из ● ● ◆, а нейтрон из ● ◆ ◆', p: [Math.min(p, cap) + Math.min(n, cap), 2 * cap], s: 'все места заняты', d: this.go, ch: 6, last: true, on: true, want: pf ? nf ? undefined : 'n1' : nf ? 'p1' : undefined },
    ];
  },
  // какой ход нужен шагу: '' — любой
  wantK() { if (this.fin) return ''; const s = this.steps().find(s => !s.d); return s && s.want && this.chap >= s.ch ? s.want : ''; },
  /** ход под нужду шага или null @param {any[][]} mv */
  wantMove(mv) {
    const w = this.wantK(), T = mv.filter(m => m.length === 3 && !m[0].q.anti), all = k => T.find(m => m.every(c => c.k === k));
    if (!this.fin && (!w || w === 'p1' || w === 'n1')) { // тройка антинити вот-вот сложится: сперва погасить её, самую тяжёлую
      for (const t of this.anLive().filter(t => t.n <= 1).sort((a, b) => this.anBurn(b.q) - this.anBurn(a.q))) { const m = mv.find(m => m.length === 2 && m.some(c => t.q.includes(c.q))); if (m) return m; }
    }
    if (w === 'pi') return mv.find(m => m.length === 2);
    if (w === 'am') return mv.find(m => m.length === 2 && this.bd.rows[m[0].k].anti !== this.bd.rows[m[1].k].anti);
    if (w === 'r2') return all(1); if (w === 'r3') return all(2);
    if (w === 'e3') return T.find(m => m.every(c => c.k === m[0].k) && m[0].k < 3 && !(this.st.e3 & 1 << m[0].k));
    if (w === 'D') return T.find(m => this.kind(m.map(c => c.q)) === 'delta');
    if (w === 'x') return T.find(m => new Set(m.map(c => c.k)).size > 1);
    if (w === 'hv') return T.find(m => m.some(c => TH_HV[c.q.fl])); if (w === 'b') return T.find(m => m.some(c => c.q.fl === 'b'));
    if (w === 'exo') return this.exoPath();
    if (w === 'p1' || w === 'n1') return T.find(m => this.kind(m.map(c => c.q)) === w[0]); // общая цель: чего не хватает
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
  // новое приходит само, когда до него дошёл шаг
  tickGive() {
    if (this.needSwap() && this.bd && !this.bd.sw && !this.fin && !this.mrg.length && !this.path.length && !Cine.on) { // чужая нить отошла, пришла учебная
      for (const r of this.bd.rows) for (const q of r.q) { const a = Math.random() * TAU; this.away.push({ ...q, vx: Math.cos(a) * 7, vy: Math.sin(a) * 7, t: 0 }); }
      this.ownBack(); this.bd = null; this.path = []; this.nextT = .8; return;
    }
    if (this.fin || !this.bd || this.lock > 0 || this.mrg.length || this.path.length || Cine.on || Spot.on || Talk.blocked()) return;
    const s = this.steps().find(s => !s.d); if (s && s.give && this.inf && this.chap >= s.ch && !this.has(s.give) && !(s.give === 'anti' && this.st.anEnd)) this.grant(s.give);
    if (s && s.last && this.chap >= s.ch) { if (this.capI < 1 && this.has('anti')) this.anEnd(); else if (this.capI > 0) this.anBack(); }
  },
  /** места заполнены — игрок решает сам (автор 26.12): плашка с кнопкой «К ядрам» и рядом в лавке новые места. На последней ступени
   * докупать нечего, и уровень кончается сам */
  tickExit() {
    if (this.go || this.fin || this.doneAt !== null || this.advanced) return;
    const { p, n } = this.np(), c = this.capN();
    if (p < c || n < c) return;
    if ((this.st.full || 0) <= this.capI) { // ступень заполнена вся: места закреплены
      this.st.full = this.capI + 1; Sfx.play('goal'); if (this.sg) for (const k of /** @type {('p' | 'n')[]} */ (['p', 'n'])) fxRing(this.sg[k].x, this.sg[k].y, .4, [140, 235, 170], 3.4, 1);
      this.float(this.C.x, this.C.y - 1.5, `по ${c} заполнены: эти места антивещество не сожжёт`, [140, 235, 170], 17);
    }
    const s = this.steps().find(s => !s.d); if (!s || !s.last || this.chap < s.ch) return;
    if (this.capI >= TH_CAP.length - 1) { this.go = true; return; }
    if (this.capAsk !== this.capI) { if (Cine.on || Spot.on || this.mrg.length) return; this.capAsk = this.capI; Exam.offer(TH_EXIT, { n: `${c} протонов и ${c} нейтронов`, line: `Можно идти к ядрам. Или купи в лавке ещё ${TH_CAP[this.capI + 1] - c} мест для каждых: чем больше вещества возьмёшь, тем легче строить ядра.${this.capI ? '' : ' Но антинить вернётся.'}`, hd: 'Все места заполнены', go: 'К ядрам' }, ''); return; }
    if (Exam.ready(TH_EXIT)) this.go = true;
  },
  starPool() {
    return [
      { t: '«Заказ»: восемь из двенадцати', bad: () => this.fins.order !== undefined && this.fins.order < 8, ok: () => this.fins.order >= 8 },
      { t: '«Редкие»: тридцать очков', bad: () => this.fins.rare !== undefined && this.fins.rare < 30, ok: () => this.fins.rare >= 30 },
      { t: '«Зоопарк»: все четыре вида частиц', bad: () => this.fins.zoo !== undefined && this.zooK < 4, ok: () => this.zooK >= 4 },
      { t: 'собрать пентакварк', bad: () => this.doneAt !== null && !this.st.penta, ok: () => this.st.penta > 0 },
    ];
  },
  bal() { return Math.floor(this.kn - this.spent); },
  shopItems() {
    if (this.doneAt !== null || !this.bd || this.lock > 0) return [];
    const it = /** @type {any[]} */ ([]);
    if (this.swapOn && !this.fin && this.cap.g < TH_GMAX) it.push({ k: 'gx', ic: 'g', name: 'Запас глюонов', about: `в запасе поместится ${TH_GMAX} глюонов, а не один`, c: TH_GUP });
    if (this.capI < TH_CAP.length - 1 && this.st.full > this.capI && !this.fin) it.push({ k: 'cap', ic: '⊞', name: 'Больше мест', about: `у протонов и у нейтронов станет по ${TH_CAP[this.capI + 1]} мест`, c: TH_CAPC[this.capI] });
    if (this.st.full && !this.go && !Exam.asking && !this.fin) it.push({ k: 'go', ic: '→', name: 'К ядрам', about: 'идти дальше с тем, что собрано', c: 0, opt: true });
    if (this.rp > 0 && !this.needSwap()) it.push({ k: 'tear', ic: '✂', name: 'Заменить нить', about: `есть замен: ${this.rp}`, c: 0, opt: true });
    return it;
  },
  buy(i) {
    const it = this.shopItems()[i]; if (!it || !G.started || G.paused || G.prev || !this.bd) return;
    if (it.k === 'tear') { if (this.mrg.length) return; this.rp--; this.endBoard(false); return; }
    if (this.bal() < it.c) { this.float(this.C.x, this.C.y - 1.5, `нужно ${it.c} ✦`, [255, 150, 130], 14); Sfx.play('fizzle'); noFunds(it.c, this.bal()); return; }
    if (it.k === 'go') { this.go = true; Sfx.play('goal'); return; }
    if (it.k === 'cap') { // сетки перестроятся сами (tickSlots), лишние сразу займут новые места
      this.spent += it.c; this.capI++; Sfx.play('upgrade'); this.path = []; for (const k of /** @type {('p' | 'n')[]} */ (['p', 'n'])) if (this.sg) fxRing(this.sg[k].x, this.sg[k].y, .4, NP_C[k], 3.4, .9);
      this.float(this.C.x, this.C.y - 1.5, `мест стало по ${this.capN()}`, GOLD, 18); return;
    }
    this.spent += it.c; this.cap.g = TH_GMAX; Sfx.play('upgrade'); this.glPop = .6; this.float(this.gp.x, this.gp.y - this.u, `глюонов теперь помещается ${TH_GMAX}`, [255, 222, 120], 16);
  },
  /** новое пришло: поставить и объяснить @param {string} k */
  grant(k) {
    this.buys.add(k); Sfx.play('upgrade'); this.tip = null; this.idle = 0; this.path = [];
    this.float(this.C.x, this.C.y - 1.5, TH_NEW[k], GOLD, 18); fxRing(this.C.x, this.C.y, .5, GOLD, viewRadius() * .6, 1.2);
    if (k === 'row2' || k === 'row3') this.addRow();
    if (k === 'anti') this.addRow(true);
    const at = { x: this.C.x, y: this.C.y }, B = this.left() ? this.bd.rows[0].q : [], q5 = B.find((q, i) => i >= 5 && !q.anti) || B[0];
    if ((k === 'gen2' || k === 'gen3') && q5) { const fl = k === 'gen2' ? 's' : 'b'; q5.fl = fl; q5.life = this.lifeOf(fl); q5.fl0 = .6; Note.show(q5, fl === 's' ? 'Странный кварк' : 'Прелестный кварк', fl === 's' ? 'Кварки второго поколения: странный ▲ [s] и очарованный ■ [c]. Им подходит любая форма, и за тройку с ними больше ✦.' : 'Прелестный кварк ⬢ [b], самый тяжёлый на нити. Белая тройка с ним сама гасит антикварки на одной из нитей. Цифра показывает, сколько ходов он ещё проживёт.', 1); }
    if (k === 'warm') Note.show(at, 'Тепло пионов', 'Пион отдал тепло, и застывший конец оттаял. Тетракварк и пентакварк тоже греют нить.', 2.6);
    if (k === 'exo') Note.how(at, 'Экзотика', 'Линию можно вести до шести кварков, и после третьего она поворачивает. Отпусти, когда у линии появится имя частицы.', 2.6);
    if (k === 'delta') Note.show(B[0] || at, 'Одинаковые формы', 'Три кварка одной формы, ● ● ● или ◆ ◆ ◆, тоже дают белое, если у них три разных цвета.', 1.2);
    if (k === 'row2') Note.how(at, 'Вторая нить', TH_ROWN[0], 2.4, () => !this.has('row3'));
    if (k === 'row3') Note.how(at, 'Третья нить', TH_ROWN[1], 2.6, () => !this.has('link'));
    if (k === 'link') Note.how(at, 'Связь нитей', 'Теперь тройки можно собирать и поперёк нитей, и наискосок.', 2.4);
    if (k === 'anti') { const R = this.bd.rows, q = R[R.length - 1].q[6]; if (q) Note.show({ get x() { return q.x; }, get y() { return q.y; } }, 'Антинить', 'Вся эта нить из антикварков, и ей нужна тройка из трёх разных цветов. Нет готовой: она меняет антикварки местами. Тройка задрожит, а через два хода сожжёт твои нуклоны.', 1.4); }
  },
  // новая нить встаёт рядом с той, что на столе
  addRow(anti = false) {
    const B = this.bd; if (!B) return;
    const r = { off: -TH_LEN / 2, sh: 0, L: [], R: [], anti, q: /** @type {any[]} */ ([]) };
    while (r.q.length < TH_LEN) r.q.push(this.freshAt(r, 1));
    if (anti) { this.anCalm(r); this.anRdy = []; this.anT = 0; }
    B.rows.push(r); this.lay();
    for (const q of r.q) { q.x = q.gx + (this.tall() ? 0 : viewRadius() * 1.2); q.y = q.gy + (this.tall() ? viewRadius() * 1.2 : 0); }
    this.lock = TH_IN;
  },
  /** плашка зовёт в лавку за местами: кнопка нужна сразу, без задержки лавки (урок 287) */
  shopNow() { return Exam.asking && !this.fin ? 'cap' : null; },
  renderShop(el) {
    const items = this.shopItems(); if (!G.started || this.advanced || G.prev || !items.length) { el.style.display = 'none'; return; }
    const html = items.map((r, k) => `<button data-i="${k}" data-k="${r.k}" class="res ${r.opt ? 'sec' : 'pri'} ${this.bal() >= r.c ? 'ok' : 'no'}" title="${r.name}: ${r.about.replace(/[[\]]/g, '')}"><span class="k">${k + 1}</span><span class="ic">${r.ic}</span><b>${r.name}</b><i>${symHtml(r.about)}</i>${r.c ? `<em>${r.c} ✦</em>` : ''}</button>`).join('');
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
    if (this.bd) this.bd.rows.forEach((r, kk) => r.q.forEach((q, i) => { const d = Math.hypot(q.gx - x, q.gy - y); if (!q.ice && d < bd) { bd = d; best = { k: kk, i, x: r.off + i, q }; } }));
    return best;
  },
  /** нота линии: сумма шагов ароматов взятых кварков, полутона @param {any[]} L */
  semis(L) { return L.reduce((s, c) => s + (c.q.anti ? TH_NOTE.anti : TH_NOTE[c.q.fl] || TH_NOTE.u), 0); },
  /** аккорд взятого: по тому, что вышло; Δ — по ароматам @param {string} k @param {any[]} m */
  chordOf(k, m) { return k === 'delta' ? TH_CHORD[m.every(c => c.q.fl === 'u') ? 'uuu' : 'ddd'] : TH_CHORD[k] || TH_CHORD.p; },
  /** место тела в поле (урок 252): группа p, n или тяжёлые; середина свободной полосы между нитями и краем кадра @param {any} w */
  home(w) {
    const g = w.kind === 'p' || w.kind === 'n' ? w.kind : 'h', B = this.bd;
    if (g !== 'h' && w.sl >= 0 && this.sg) return this.slotAt(g, w.sl); // своё место в сетке общей цели
    const [hw, hh] = halfView(refZ()), tall = this.tall(), z = refZ();
    const L = B ? this.endW() * this.u : 2, T = B ? (B.rows.length / 2 * 1.3 + .6) * this.u : .8, bx = tall ? T : L, by = tall ? L : T;
    const top = cam.y - hh + Math.min((G.taskY || 120) + 34, G.H * .4) / z, bot = cam.y + hh - (G.H - Math.min(aboveShop(), G.H - 84)) / z - .75, lf = cam.x - hw + .6, rt = cam.x + hw - .6;
    const up = { x: this.C.x - bx * .6, y: (top + this.C.y - by) / 2 }, l = { x: (lf + this.C.x - bx) / 2, y: this.C.y }, r = { x: (this.C.x + bx + rt) / 2, y: this.C.y };
    if (tall) return { x: g === 'h' ? r.x : l.x, y: this.C.y + by * (g === 'n' ? .2 : g === 'p' ? -.52 : -.45) }; // нити во всю высоту: полос над и под ними нет, кучки в колонках сбоку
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
        const kb = this.knobs().find(k => Math.hypot(k[2] - x, k[3] - y) < this.u * .5);
        if (kb) { this.shift(kb[0], kb[1]); return; }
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
    } else this.goLine();
  },
  // живая карточка (урок 289) неактуальна, когда игрок сделал то, о чём она: счётчик st[k] сдвинулся
  /** @param {string} k @returns {() => boolean} */
  after(k) { const st = /** @type {Record<string, number>} */ (this.st), v = st[k] || 0; return () => (st[k] || 0) === v; },
  // …или значение f() изменилось (потратил замену)
  /** @param {() => number} f @returns {() => boolean} */
  keep(f) { const v = f(); return () => f() === v; },
  teach(dt) {
    this.res = null;
    if (!this.bd || this.lock > 0 || this.mrg.length) return;
    const R = this.bd.rows, mv = () => this.look().mv, no = this.stuck(), res = this.res = no ? this.rescue() : null; // res — чем спасти нить без ходов: светится каждый раз
    const m0 = Spot.had('Белое') ? null : mv().find(m => m.length === 3);
    if (m0) Note.how(m0[1].q, 'Белое', 'Зажми кварк, проведи линию через два соседних других цветов и отпусти: белая частица слетит с нити.', 1.2, this.after('turns')); // сделал ход — уже неактуальна (урок 289)
    const aq = Spot.had('Белое') && !Spot.had('Антикварк') && R.filter(r => !r.anti).flatMap(r => r.q).find(q => q.anti);
    if (aq) Note.how(aq, 'Антикварк', 'Антикварк полый, и линия через него не идёт. Зажми соседний кварк того же цвета, проведи к антикварку линию и отпусти: оба погаснут.', 1.2, () => !!this.bd && this.bd.rows.some(r => r.q.includes(aq)));
    const row = /** @type {Record<string, [string, string]>} */ ({ r2: ['Вторая нить', TH_ROWN[0]], r3: ['Третья нить', TH_ROWN[1]] })[this.wantK()]; if (row && !Spot.had(row[0])) Note.how(this.mid(), row[0], row[1], 2.4, () => !this.has(this.has('row3') && row[1] === TH_ROWN[1] ? 'link' : 'row3')); // очередь карточек была занята — скажет позже
    if (this.st.glu > 0) Note.show(this.gp, 'Глюон', `Пион оставил глюон. Он лежит в запасе у нити и один раз поменяет цвета двух соседей. ${this.cap.g < 2 ? 'Помещается только один' : `Помещается до ${this.cap.g}`}.`, 1);
    if (this.st.glu > 0 && Spot.had('Глюон') && res && res.k === 'sw' && res.p) Note.how(res.p[0].q, 'Обмен цветом', 'Тройки нет, но её можно сделать. Проведи линию между двумя кварками в золотых кольцах и отпусти: глюон поменяет их цвета местами.', 1.1, this.after('swaps'));
    if (this.rp > 0 && 'tear' in Shop.at && !Shop.late('tear')) Note.how({ x: 0, y: 0, sel: '#shop [data-k="tear"]' }, 'Замена нити', `За ${TH_RP} белых частиц у тебя замена нити: все кварки сменятся новыми. Ход она не тратит, береги её для трудного места.`, 0, this.keep(() => this.rp));
    if (this.sh > 0) { const [x, y] = this.at(0, R[0].off - 1); Note.how({ x, y }, 'Сдвиг', 'Кварк ▲ [s] принёс сдвиг. Кликни по стрелке у конца нити, и у её кварков появятся новые соседи. Ход это не тратит.', .8, this.after('shifts')); }
    if (this.has('anti') && Spot.had('Антинить') && this.st.am > 0 && !Spot.had('Пион через нити') && !Spot.on) { // антикварк гасится и с дальней нити
      const f = mv().find(m => m.length === 2 && Math.abs(m[0].k - m[1].k) > 1), a = f && f.find(c => c.q.anti), b = f && f.find(c => !c.q.anti);
      if (a && b) Note.how(a.q, 'Пион через нити', 'Антинить можно гасить с любой нити. Зажми кварк, веди линию прямо поперёк до антикварка того же цвета и отпусти.', 1.2, () => !!this.bd && this.moves(this.bd.rows).some(m => m.length === 2 && m.some(c => c.q === a.q) && m.some(c => c.q === b.q)));
    }
    if (this.inf && this.nOwn && !Spot.had('Твой кварк')) { const q = R.flatMap(r => r.q).find(q => q.own); if (q) Note.how(q, 'Твой кварк', 'Кварк с золотым кольцом ты спас в «Частицах».\nБелая тройка с ним даёт два нуклона вместо одного.', 1.2); }
    if (this.made.p + this.made.n > 0) tipMsg('th:goal', `Общая цель уровня: заполнить все места вокруг нити, ${this.capN()} протонов и ${this.capN()} нейтронов. Из них выйдут ядра.`);
    if (this.white.some(w => w.sl >= this.capN())) tipMsg('th:xtra', 'Лишние ждут рядом и займут места сгоревших.');
    const bq = Spot.had('Большой антикварк') ? null : R.filter(r => r.anti).flatMap(r => r.q).find(q => TH_AH[q.fl] && !q.ice);
    if (bq) Note.how(bq, 'Большой антикварк', 'С ним антинуклон сожжёт больше, а ещё заденет твою нить: ▲ сдвинет её, ■ и ⬢ выжгут кварки. Гаси большие первыми: за них больше ✦.', 1.4, () => !!this.bd && this.bd.rows.some(r => r.q.includes(bq)));
    if (this.inf) tipMsg('th:inf', 'Теперь нить бесконечна: с её концов приходят новые кварки. Кончатся ходы, и придёт новая нить.');
    // ходы кончились: сказать, а если и обмен не поможет — нить рвётся
    if (no) {
      if (res) this.deadT = 0;
      if (!res) {
        Note.show(this.mid(), 'Ходов не осталось', 'Из этой нити больше не собрать ни одной белой частицы, поэтому она рвётся, и её кварки улетят.', 2.4, () => this.hopeless());
        if ((this.deadT += dt) > 1.8) { if (!this.fin) this.float(this.C.x, this.C.y - 1, 'троек здесь больше не собрать', [255, 170, 150], 15); else if (this.rp > 0) { this.rp--; this.float(this.C.x, this.C.y - 1, 'замена нити: ход цел', [160, 235, 190], 15); } else { this.fin.left--; this.fin.log.push(''); this.float(this.C.x, this.C.y - 1, 'разрыв стоил хода', [255, 170, 150], 15); } this.endBoard(false); }
      } else if (res.k === 'sh' && res.d) {
        const [k, d] = res.d, [x, y] = this.at(k, d < 0 ? R[k].off - 1 : R[k].off + R[k].q.length);
        Note.how({ x, y }, 'Троек нет, но есть сдвиг', 'Кликни по стрелке в золотом кольце: нить сдвинется, и у её кварков появятся новые соседи.', .8, () => this.stuck() && this.sh > 0);
      } else if (res.k === 'sw' && res.p && res.m && !this.needSwap()) {
        Note.how(res.p[0].q, 'Троек нет, но есть глюон', `Проведи линию между двумя кварками в золотых кольцах: они обменяются цветами. ${res.m.length === 3 ? 'Рядом встанут три разных цвета, и эту тройку можно собрать.' : 'Рядом с антикварком встанет кварк его цвета, и его можно погасить.'}`, 1.1, () => this.stuck() && this.glAv() > 0);
      }
    } else this.deadT = 0;
    // подсказка хода: долго стоит — светится тройка, ведущая к чистой нити; в проверке вдвое позже
    if (!Talk.blocked()) this.idle += dt;
    if (res && res.k === 'sh' && res.d) this.tipK = /** @type {any} */ (res.d); else if (!this.fin || this.sh < 1) this.tipK = null; else if (!this.tipK && this.idle > 4) this.tipK = this.bestKnob(); // в вызове сдвиг светится, когда даст больше, чем есть
    if (this.tipK && this.fin && !(res && res.k === 'sh')) { const [k, d] = this.tipK, [x, y] = this.at(k, d < 0 ? R[k].off - 1 : R[k].off + R[k].q.length); Note.how({ x, y }, 'Сдвиг для вызова', 'Кликни по стрелке в золотом кольце: нить сдвинется, и сложится тройка дороже.', .8, () => !!this.tipK && this.sh > 0); }
    const exo = !no && !mv().length; // осталась одна экзотика: её глазами не найти, показываем скоро и с курсором
    const lim = exo ? 3 : (this.fin ? 2 : 1) * (this.wantK() === 'sw' ? 5 : this.made.p + this.made.n < 3 ? 6 : TH_LEAD);
    if (!this.tip && this.idle > lim && this.gl >= 0) { this.noD = !!this.fin && this.fin.k === 'order'; const s = this.wantMove(mv()) || this.has('exo') && this.exoPath() || this.best(R); this.noD = false; if (s) { this.tip = s.map(c => c.q); this.tipS = exo; } }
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
    this.tickChapter(); this.tickGive(); this.tickExit();
    if (this.doneAt === null) {
      if (this.chap >= 2 && !this.mk) this.mk = { ...this.made };
      const c0 = TH_CH[this.chap], waitFin = c0 && c0.fin && !this.fin && this.fins[c0.fin] === undefined, waitCh = this.chapOf() > this.chap && (this.chapOf() % 1 > 0 || this.chap === 0 || this.chapOf() === 2);
      this.input(); this.tickPow(dt); this.tickRuns(dt);
      if (this.bd && !this.left() && !this.mrg.length) this.endBoard(true);
      if (this.finOver()) this.endFin();
      const all = this.steps().every(s => s.d);
      if (!all && !this.bd && !waitFin && !waitCh && !this.mrg.length && (this.nextT -= dt) <= 0) this.nextBoard();
      this.allD = all;
      if (all && Beat.held('th:end', !this.mrg.length, 2.5)) { this.doneAt = this.clock; this.endCd = 5; tickStars(this.stars, true, () => { this.kn += 10; }, false); Sfx.play('goal'); this.float(this.C.x, this.C.y - 1, this.capI ? `с тобой больше вещества: ${this.capN()} и ${this.capN()} ✓` : 'протонов и нейтронов хватит ✓', [140, 235, 170], 20); }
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
      if (w.out) { w.x += w.vx * dt; w.y += w.vy * dt; if ((w.out += dt) > 1.4) w.dead = true; continue; } // места нет: улетает
      if (w.kick > 0) w.kick -= dt; // сбит ударной волной: пружина места пока отпустила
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
        const ed = Math.hypot(ex, ey), cap = Math.min(1, 1.5 / (ed || 1)), kh = w.sl >= 0 ? 3 : 1; w.vx += ex * cap * TH_HOME * kh * dt; w.vy += ey * cap * TH_HOME * kh * dt; if (w.sl >= 0 && ed < 1 && !(w.kick > 0)) { const f = Math.exp(-dt * 6), m = 1 - Math.exp(-dt * 3); w.vx *= f; w.vy *= f; w.x += ex * m; w.y += ey * m; } // у своего места встаёт ровно // тяга не больше, чем с 1,5: плывёт, а не летит (антинуклон догоняет)
      }
      const k = Math.exp(-dt * .8); w.vx *= k; w.vy *= k; w.x += w.vx * dt; w.y += w.vy * dt;
    }
    for (let i = 0; i < this.white.length; i++) for (let j = i + 1; j < this.white.length; j++) {
      const a = this.white[i], b = this.white[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6; if (d > .62 || a.sl >= 0 && b.sl >= 0) continue; // в сетке места уже порознь
      const f = (.62 - d) * 4 * dt / d; a.vx -= dx * f; a.vy -= dy * f; b.vx += dx * f; b.vy += dy * f;
    }
  },
  tally() {
    const { p, n } = this.np(), s = this.st, f = this.fins;
    return { name: 'Адроны', rows: [['⏱ уровень', fmtClock(this.doneAt ?? this.clock)], ['к ядрам: p⁺ · n⁰', `${Math.min(p, this.capN())} · ${Math.min(n, this.capN())}`], ['мест у каждых', `${this.capN()} из ${TH_CAP[TH_CAP.length - 1]}`], ['ходов', s.turns], ['нитей порвано', s.torn], ['обменов · сдвигов', `${s.swaps} · ${s.shifts}`], ['кварков улетело', s.lost],
      ['«Заказ»', `${f.order ?? 0}/${TH_TURNS}`], ['«Редкие» · «Зоопарк»', `${f.rare ?? 0} · ${f.zoo ?? 0}`], ['пионы · экзотика', `${s.meson || 0} · ${(s.tetra || 0) + (s.penta || 0) + (s.hexa || 0)}`], ['нуклонов сгорело', s.burn || 0], ['твоих кварков в белом', `${s.own || 0} из ${this.nOwn}`]], stars: this.stars || [] };
  },
  // чит: все законы, доска узла; ещё раз — конец уровня
  cheat() {
    this.cheated = true;
    const open = (K, f) => { for (const k of K) this.buys.add(k); for (const k of f) this.fins[k] = this.fins[k] ?? 0; this.swapOn = this.inf = true; this.fin = null; this.bd = null; this.nextT = .2; this.gl = TH_GL0;
      this.mk = { p: -1, n: -1 }; this.made.p ||= 1; this.made.n ||= 1; this.made.delta ||= 1; Object.assign(this.st, { clean: 1, big: 1, meson: 1, glu: 1, swaps: 1, r2: TH_R2, r3: TH_R3, e3: 7, cross: 2, sw3: 1 }); };
    if (this.chap < 2.5) { open(['delta', 'row2', 'row3', 'link'], []); this.chap = 2.5; return; }
    if (this.chap < 5) { open(['delta', 'row2', 'row3', 'link', 'gen2', 'gen3'], ['order', 'rare']); this.made.hyp = 2; this.st.shifts = this.st.hb = 1; this.sh = 1; this.chap = 4.5; return; }
    if (this.chap < 6) { open(Object.keys(TH_NEW).filter(k => k !== 'warm'), ['order', 'rare', 'zoo']); this.made.hyp = 2; this.st.shifts = this.st.hb = this.st.hexa = 1; this.st.am = 3; this.sh = 1; this.chap = 5.5; return; }
    for (const k of /** @type {('p' | 'n')[]} */ (['p', 'n'])) for (let i = this.np()[k]; i < this.capN(); i++) this.body('', { x: this.C.x, y: this.C.y }, k === 'p' ? ['u', 'u', 'd'] : ['u', 'd', 'd']); // места раздаст tickSlots
    this.go = true;
    open(Object.keys(TH_NEW), ['order', 'rare', 'zoo']); this.made.hyp = 2; Object.assign(this.st, { thaw: TH_THAWN, shifts: 1, hb: 1, am: 3, hexa: 1 });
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
      for (const row of B.rows) for (const q of row.q) this.drawQ(q.was ? { ...q, ...q.was } : q, r, al * (this.inf ? smooth(0, .5, q.t) : 1)); // was — прежний цвет или форма, пока глюон летит из запаса
      if (this.chap >= 6 && this.has('warm')) { const t = this.nextIce(); if (t) { const [x, y] = W2S(t.q.x, t.q.y); ring(x, y, r * (1.35 + .08 * Math.sin(G.T * 3)), [150, 215, 255], .7 * al, 2); } }
      for (const { q, n } of this.anS) { // тройка антинити складывается: дрожит, над ней точки — сколько ходов осталось
        if (q.some(o => o.hop)) continue; // сперва видно обмен, потом тройку
        const P = q.map(o => this.shakeAt(o)), hot = n <= 1, a = (hot ? .75 + .25 * Math.sin(G.T * 11) : .45 + .15 * Math.sin(G.T * 5)) * al, c = hot ? [255, 90, 150] : [255, 160, 220]; line(P[0][0], P[0][1], P[2][0], P[2][1], c, a * .7, hot ? 5 : 2.5);
        for (const [x, y] of P) { if (hot) glow(x, y, r * 2.8, c, .4 * a); ring(x, y, r * 1.5, c, a, hot ? 3.5 : 2); }
        for (let i = 0; i < TH_ANW; i++) { const x = P[1][0] + (i - (TH_ANW - 1) / 2) * 13, y = P[1][1] - r * 2.4 - 6; if (i < n) ball(x, y, 4.5, c, al); else ring(x, y, 4.5, c, .5 * al, 1.2); }
        if (this.anTop(q)) label(`−${this.anBurn(q)}`, P[1][0] - 28, P[1][1] - r * 2.4, 15, c, al, 800); // большая тройка: видно, сколько нуклонов она сожжёт
      }
      if (this.res && this.res.k === 'sw' && !this.path.length) this.drawSwap(this.res, r, al); else if (this.tip) for (const q of this.tip) { const [x, y] = W2S(q.x, q.y); ring(x, y, r * (1.55 + .12 * Math.sin(G.T * 6)), GOLD, .8 * al, 2); }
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
  // струна: волнистая линия через кварки, с хвостами в никуда
  /** @param {any[]} q @param {number} k @param {number} al */
  drawStr(q, k, al) {
    if (!q.length) return;
    const z = cam.z, u = this.u * z, tall = this.tall(), P2 = q.map(o => this.shakeAt(o)), a = P2[0], b = P2[P2.length - 1];
    const tl = u * (this.inf ? 1.5 : .8), pts = [tall ? [a[0], a[1] - tl] : [a[0] - tl, a[1]], ...P2, tall ? [b[0], b[1] + tl] : [b[0] + tl, b[1]]];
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
    // запасы у нити — плашки с гнёздами: глюоны, сдвиги, замены (автор 07.12: «сдвиги и замены должны быть счётчиком
    // как и глюоны», урок 289; были точками в строке под нитями). Глюоны — у точки запаса gp (туда летят), прочие — следом
    const P = this.pools(); this.poolBot = 0; if (P.length) {
      // плашка: гнёзда, справа подпись «глюоны 1 из 3»; плашки в ряд по своей ширине (на высоком экране — столбиком)
      const [x0, y0] = W2S(this.gp.x, this.gp.y), s = clamp(this.u * z * .2, 9, 13), tall = this.tall(), fs = 13, gap = 12;
      ctx.font = `700 ${fs}px system-ui,sans-serif`;
      const L = P.map(p => { const t = tall ? p.name + (p.more || '') : `${p.name} ${p.n} из ${p.N}${p.more || ''}`, tw = ctx.measureText(t).width; return { p, t, tw, w: p.N * s * 2.4 + tw + s * 1.6 }; });
      const tot = L.reduce((a, l) => a + l.w, 0) + gap * (L.length - 1), g0 = L[0].p.k === 'g' ? L[0].w : 0;
      // весь ряд стоит посередине под нитями (автор 26.12: «глюоны и замены не выровнены по центру»); точка запаса gp, куда летят
      // глюоны, — середина их плашки (gOff)
      const cx = W2S(this.C.x, 0)[0]; let off = tall ? 0 : clamp(cx - tot / 2, 8, Math.max(8, G.W - tot - 8)); this.gOff = tall ? 0 : ((g0 ? off + g0 / 2 : cx) - cx) / z;
      for (const l of L) {
        const p = l.p, N = p.N, w = l.w, hot = p.k === 'g' ? clamp(this.glNo, 0, 1) : 0, pop = clamp((p.k === 'g' ? this.glPop : this.pPop[p.k] || 0) / .6, 0, 1), c = hot > 0 ? mixc(p.c, [255, 120, 110], hot) : p.c;
        const xl = tall ? Math.max(8, x0 - w / 2) : off, y = tall ? y0 + off : y0; off += tall ? s * 3.4 : w + gap;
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
  /** нить без ходов: кварки, что поменяются цветами, — в золотых кольцах со стрелкой между ними, а тройка, которая после этого встанет
   * рядом, — в белых и на светлой линии (автор 26.12: «рандомно показывает, где меняешь») @param {any} s @param {number} r @param {number} al */
  drawSwap(s, r, al) {
    const M = s.m.map((/** @type {any} */ c) => W2S(c.q.x, c.q.y)), [A, B] = s.p.map((/** @type {any} */ c) => W2S(c.q.x, c.q.y)), k = .5 + .5 * Math.sin(G.T * 6), x = (A[0] + B[0]) / 2, y = (A[1] + B[1]) / 2;
    for (let i = 1; i < M.length; i++) line(M[i - 1][0], M[i - 1][1], M[i][0], M[i][1], [235, 255, 240], .3 * al, r * .5);
    for (const [mx, my] of M) ring(mx, my, r * 1.4, [235, 255, 240], .5 * al, 1.5);
    line(A[0], A[1], B[0], B[1], GOLD, (.5 + .4 * k) * al, 3.5); for (const [px, py] of [A, B]) ring(px, py, r * (1.6 + .16 * k), GOLD, .95 * al, 3);
    ball(x, y, r * .62, [40, 30, 10], .9 * al); label(Math.abs(A[0] - B[0]) >= Math.abs(A[1] - B[1]) ? '⇄' : '⇅', x, y, Math.max(13, r * .95), GOLD, al, 800);
  },
  // общая цель на поле (автор 26.12): пустые места сеткой у нитей, занятые — нуклонами; под сеткой счёт «p⁺ 12 из 36», лишние — вокруг неё.
  // Δ и гипероны — своей кучкой с подписью, как раньше (урок 252)
  drawHomes(al) {
    if (this.advanced || !this.sg || this.chap < 1) return;
    const { p, n } = this.np(), N = { p, n }, has = { p: new Set(), n: new Set() }, cap = this.capN();
    for (const w of this.white) if (w.sl >= 0 && (w.kind === 'p' || w.kind === 'n')) has[w.kind].add(w.sl);
    for (const k of /** @type {('p' | 'n')[]} */ (['p', 'n'])) {
      const g = this.sg[k], c = NP_C[k], full = N[k] >= cap, r = Math.min(.3, g.s * .44) * cam.z;
      const safe = this.safeN(); if (safe && safe < cap) for (let i = 0; i < safe; i++) { const h = this.slotAt(k, i), [x, y] = W2S(h.x, h.y); ring(x, y, r * 1.12, [140, 235, 170], .55 * al, 1.4); } // закреплены: не сгорят
      for (let i = 0; i < cap; i++) if (!has[k].has(i)) { const h = this.slotAt(k, i), [x, y] = W2S(h.x, h.y); ring(x, y, r * .8, c, .34 * al, 1.2); }
      const [x, y] = W2S(g.x, g.y + g.r / 2 * g.s), w = 62; tag(`${HSYM[k]} ${full ? `${cap} ✓` : `${N[k]} из ${cap}`}`, clamp(x, w, G.W - w), Math.min(y + 14, G.H - 20), 15, full ? [140, 235, 170] : c, .95 * al, 800);
    }
    const hv = this.white.filter(w => w.kind !== 'p' && w.kind !== 'n');
    /** @type {[string, any[], number[]][]} */
    const G3 = [[`${hv.some(w => w.kind === 'hyp') ? 'Δ и гипероны' : 'Δ'} ${hv.length}`, hv, [255, 200, 130]]];
    for (const [t, L, c] of G3) { // подпись у самого места: под теми, кто уже доплыл (отставшие не тянут её на нити)
      if (!L.length) continue;
      const h = this.home(L[0]), near = L.filter(w => Math.hypot(w.x - h.x, w.y - h.y) < 2.6), [x, hy] = W2S(h.x, h.y), y = Math.max(hy, ...near.map(w => W2S(w.x, w.y)[1])) + .3 * cam.z + 22;
      if (y < G.H - 20) tag(t, clamp(x, 40, G.W - 40), y, 13, c, .85 * al, 800);
    }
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
    marksDraw('th.' + F.k, M, G.W / 2 - marksW(M, max) / 2, tall ? (G.taskY || 120) + 16 : y - 26, max, al);
    this.drawLog(X, tall ? y - 110 : y, tall, false, al);
    if (zoo) ['meson', 'hexa', 'tetra', 'penta'].forEach((k, i) => {
      const x = tall ? X + (i % 2 ? 22 : -22) : X + (i - 1.5) * 92, yy = tall ? y + 6 + (i >> 1) * 56 : y + 34, v = this.zooV(k), a = (v ? 1 : .35) * al, V = TH_EX[k][2], hot = this.path.length > 1 && this.kind(this.path.map(c => c.q)) === k;
      if (hot) glow(x, yy, 34, GOLD, .5 * al); this.zooIcon(k, x, yy, 13, a); for (let j = 0; j < V; j++) { const px = x + (j - (V - 1) / 2) * 9, py = yy + 21; if (j < v) ball(px, py, 3.2, GOLD, al); else ring(px, py, 3.2, [200, 195, 215], .4 * al, 1); }
    });
  },
  drawLog(X, y, tall, fly, al) {
    const F = this.fin; F.log ||= []; const rare = F.k === 'rare', zoo = F.k === 'zoo', col = rare || zoo ? GOLD : null; const N = Math.max(TH_TURNS, F.log.length), r = 8, st = tall ? 24 : 24, now = F.log.length - (fly ? 1 : 0);
    for (let i = 0; i < N; i++) {
      const x = tall ? X + (i % 3 - 1) * st : X + (i - (N - 1) / 2) * st, yy = tall ? y + Math.floor(i / 3) * 21 : y, k = i < now ? F.log[i] : null;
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
  drawW(w, al) {
    const z = cam.z, [x, y] = W2S(w.x, w.y), sl = w.sl >= 0 && this.sg ? this.sg[w.kind] : null, near = sl ? clamp(1 - Math.hypot(w.x - this.slotAt(w.kind, w.sl).x, w.y - this.slotAt(w.kind, w.sl).y) / 1.5, 0, 1) : 0, r = lerp(.3, sl ? Math.min(.3, sl.s * .44) : .3, near) * z * popIn(appear(w.t * 2)), c = w.c || (w.kind === 'delta' ? [255, 200, 130] : NP_C[w.kind]); if (!onScreen(x, y, r * 3)) return;
    if (w.out) al *= Math.max(0, 1 - w.out / 1.4);
    glow(x, y, r * 1.8, c, .22 * al); ball(x, y, r * .8, mixc(c, [255, 255, 255], .25), .5 * al); ring(x, y, r, c, .8 * al, 2);
    w.fl.forEach((f, i) => { const a = G.T * .7 + w.id + i * TAU / 3; quark(x + Math.cos(a) * r * .45, y + Math.sin(a) * r * .45, r * .2 * (TH_QR[f] || 1), mixc(QCOL[i], [255, 255, 255], .55), f, false, al); });
    if (near < .5) tag(w.kind === 'delta' ? `Δ ${w.dl}` : w.kind === 'hyp' ? this.hypSym([...w.fl]) : HSYM[w.kind], x, y - r - 10, 12, c, .9 * al, 800);
  },
  drawPlayer(al) {
    const L = this.path, z = cam.z, r = this.u * z * .3, J = this.judge();
    if (L.length) {
      const c = !J ? [255, 255, 255] : J.ok ? J.k === 'swap' ? [255, 222, 120] : Q_OK : J.k === 'go' ? [235, 235, 245] : Q_NO, S = L.map(o => W2S(o.q.x, o.q.y));
      for (let i = 1; i < S.length; i++) line(S[i - 1][0], S[i - 1][1], S[i][0], S[i][1], c, .9 * al, Math.max(4, r * .45));
      if (L.length < 3 && mouse.down) line(S[S.length - 1][0], S[S.length - 1][1], mouse.x, mouse.y, c, .35 * al, 2);
      if (J && J.g) { const M = J.g.m.map((/** @type {any} */ o) => W2S(o.q.x, o.q.y)); for (let i = 1; i < M.length; i++) line(M[i - 1][0], M[i - 1][1], M[i][0], M[i][1], Q_OK, .45 * al, r * .5); for (const [x, y] of M) ring(x, y, r * 1.75, Q_OK, .8 * al, 2); } // что даст обмен
      if (L.length === 1 && this.res && this.res.k === 'sw') { const o = this.res.p.find((/** @type {any} */ c) => !L.some(l => l.q === c.q)); if (o && this.res.p.some((/** @type {any} */ c) => c.q === L[0].q)) { const [x, y] = W2S(o.q.x, o.q.y); ring(x, y, r * (1.6 + .16 * Math.sin(G.T * 6)), GOLD, .95 * al, 3); } } // взял первый кварк пары — второй светится
      for (const [x, y] of S) ring(x, y, r * 1.5, c, .95 * al, 2.5);
      if (J) { const mx = S.reduce((s, p) => s + p[0], 0) / S.length, my = Math.min(...S.map(p => p[1])) - r * 2.6 - 8; ctx.font = '800 16px system-ui,sans-serif'; const w = ctx.measureText(J.txt).width / 2 + 16; tag(J.txt, clamp(mx, w, Math.max(w, G.W - w)), my, 16, c, al, 800); }
    } else if (this.bd && !Talk.blocked() && (this.res && this.res.k === 'sw' || this.tip && (this.tipS || this.made.p + this.made.n < 2 || ['pi', 'sw'].includes(this.wantK())))) { // призрак жеста: курсор ведёт линию по тройке или по паре обмена
      const S = (this.res && this.res.k === 'sw' ? this.res.p.map((/** @type {any} */ c) => c.q) : this.tip).map((/** @type {any} */ q) => W2S(q.x, q.y)), k = (G.T % 2.4) / 2.4, s = smooth(.15, .75, k) * (S.length - 1), i = Math.min(S.length - 2, Math.floor(s)), f = s - i, x = lerp(S[i][0], S[i + 1][0], f), y = lerp(S[i][1], S[i + 1][1], f);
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
      const y = Math.min(Math.max(Math.min(aboveShop() - 2, G.H - (isTouch() ? 114 : 84)), (this.poolBot || 0) + 18), G.H - (isTouch() ? 60 : 30)); // сдвиги и замены — плашки у нити (drawGlu, урок 289); строка — под ними
      const tx = this.has('anti') ? this.anTxt() : ''; // счёт нуклонов — под их сетками
      this.laneB = y - 14; // полоса подсказки — над этой строкой
      if (tx) label(tx, G.W / 2, y, G.W < 520 ? 13 : 15, [225, 220, 240], .9 * al, 700);
    }
    if (!G.prev && this.doneAt === null) { this.drawOrder(al); this.drawTurns(al); }
    hudBanner(this.banner, 'УРОВЕНЬ 2 · 10⁻⁶ с', 'Адроны', 'нить кварков: всё должно стать белым', al, 'поодиночке кварки не выживут, поэтому собирай их по три в белые частицы');
    ctx.globalAlpha = 1;
  },
  restH() { return 40; },
  viewR() { return QK_VIEW; },
  showCodex() { return false; },
  hud() { return { title: '', sub: this.chap >= 6 ? 'T < 150 МэВ' : 'T ≈ 150 МэВ', lines: [], goal: '', laws: [] }; },
};
