"use strict";
/* Уровень 2. Адроны — «всё должно стать белым».
   Кварк-глюонная плазма остывает: горячий диск сжимается, и за его краем цветное не живёт.
   Цвет кварка — заряд сильного взаимодействия; в холоде выживает только бесцветное (белое):
   - три кварка трёх разных цветов (R·G·B) — барион: ● ● ◆ (uud) — протон, ● ◆ ◆ (udd) — нейтрон,
     ● ● ● / ◆ ◆ ◆ — Δ, тяжелее нуклона: тут же распадается в нуклон и пион;
   - кварк и антикварк (полый) своего цвета — мезон, пион: белый, но живёт миг.
   Аромат — форма: u — круг ●, d — ромб ◆; тяжёлые (законы «Кварки II / III» уровня частиц) — ▲ s, ■ c, ⬢ b:
   тройка с тяжёлым — гиперон, он распадается слабо, по шагу на кварк (b → c → s → u), и выходит нуклон.
   Глагол — струна (урок 115, по образцу protot): зажатое цветное идёт за пальцем; рядом с подходящим цветом цепляется
   струна и стягивает их (у цели написано, что выйдет: «→ p⁺ белый», «пара: ждёт синий»; неподходящее — красным).
   Рывок за кварк пары рвёт струну: из вакуума пара q′ q̄′, твой кварк уходит мезоном, в паре — q′ того же цвета,
   другого аромата (u ↔ d). Рогатка осталась шару: готовый нуклон в главе «Холод» бьют, как в бильярде.
   Остывание — часы уровня: цветное, что осталось за краем горячего диска, через миг вымерзает: струна рвётся,
   из вакуума — пара q q̄; кварк уходит в мезоне (пара — в барионе), а новый кварк того же цвета остаётся в плазме
   (одинокий кварк не может просто стать пионом: заряд и барионное число сохраняются). Твой кварк — потерян.
   В холоде цветное рукой не взять — вернуть его в тепло можно только ударом готового нуклона (бильярд): шар летит за край,
   сбитый кварк сам летит к подходящему цвету (карамболь) или к центру (урок 149).
   Сбережённое в «Частицах» греет плазму: каждый твой кварк — плазма остынет позже (HEAT_PER, не больше HEAT_MAX).
   Закон «Конфайнмент»: Вселенная сама бросает кварки к соседям — барионы собираются повсюду.
   Цель — вещество для ядер: 12 нуклонов, среди них нейтроны, пока плазма не остыла.
   Главы 10–15 (как эпоха 1 «Частиц»: уровень пролетал за минуту и ничему не учил — просьба игрока растянуть):
   одна мысль на главу, лента без паузы, новое понятие — стоп-кадр. До главы «Холод» плазма горячая и держит всё
   (не остывает, не вымерзает), антикварки приходят только в главе «Антицвет», нуклон-шар — с «Холода». */
const QCOL = [[255, 60, 90], [70, 235, 120], [80, 140, 255]];
const QANTI = [[60, 230, 240], [240, 90, 240], [250, 225, 70]]; // антицвет глюона (уровень частиц)
const Q_COLN = ['красный', 'зелёный', 'синий'], Q_COLD = ['красному', 'зелёному', 'синему'], Q_ANTN = ['антикрасный', 'антизелёный', 'антисиний'];
// размеры — на пятую меньше (автор 02.12: «поле хоть и большое, сами кварки тоже большие», урок 149): кварк .26 → .2, пара и барион теснее
const QR = .2, Q_MINPX = 7; // радиус кварка; цветное на экране не мельче (px)
// плазма: радиус в начале, обзор этапа, сколько остывает (с), эталон времени; сколько цветное терпит холод
const Q_R0 = 6.4, QK_VIEW = 7.4, Q_COOL = 120, FREEZE_T = 4; // 2,5 → 4: успеть бросить шар за край (урок 149)
// сбережённое в «Частицах» греет плазму: каждый твой кварк — ещё HEAT_PER с до остывания, всего не больше HEAT_MAX.
// Потолок — у сильной победы (60 кварков); было 1,5 — потолок брала любая победа, от 30 (REVIEW_NEON_4 «Адроны» №10)
const HEAT_PER = .75, HEAT_MAX = 45;
// материал: кварков не меньше (поровну цветов), пар антикварк + кварк; доля u среди лёгких
const Q_TOTAL = 54, ANTI_N = 6, U_SHARE = .6, Q_OWN_MAX = 90; // Q_OWN_MAX — больше своих кварков плазма не берёт (перенос ×CARRY_K)
// бросок: скорость полной резинки, сколько пролетает самое меньшее, сколько летит самое меньшее
const Q_VMAX = 13, Q_REACH = 6, Q_FLY = .8;
const DELTA_T = 1.6, MESON_T = 2.6; // жизнь Δ и пиона
// белое схлопывается: за SQ_T кварки стягиваются к центру (до SQ_K раскладки: 45 %), цвета сливаются в белый
const SQ_T = .5, SQ_K = .45, SQ_RAD = .25; // SQ_K .45: внутри белого видны три струны буквой Y (урок 113)
// бильярд: готовый нуклон — шар; упругость удара (масса — число кварков), сбитое быстрее полной резинки не летит
const Q_REST = .8, SPLIT_V = 5; // упругость; с какой скорости удара шар разбивает пару
// шар спасает (урок 149): край плазмы шара не держит, борт — далеко за ним (Q_WALL за начальным диском); сбитый кварк летит к
// ближайшему подходящему не дальше KN_R (из холода — в любую сторону, в тепле — в пределах KN_A от удара) и мимо чужих;
// из холода без подходящего — к центру, не медленнее KN_V
const Q_WALL = 1.5, KN_R = 5, KN_A = 1.2, KN_V = 6, SAVE_PAY = 4;
const CUE_SHOW_T = .4; // призрак удара шаром: как часто перепроверять бросок (симуляция пути — не каждый кадр)
// струна (урок 115): одиночку палец ведёт быстро, пару — медленнее (у неё инерция: рывок за кварк растягивает струну);
// подходящее в ATT_R от края цепляется и подтягивается (TIE_A, не быстрее TIE_V); отпустил у подходящего — струна
// стягивает ещё REEL_T с; кварк пары дальше YANK_D от второго — струна рвётся. Что лежало рядом в миг нажатия, струна
// не цепляет, пока тело не отведено на FREE_D (в плотной плазме сосед есть всегда — без этого струна хватала его сама,
// и кварк, пара и белое складывались за полсекунды без выбора игрока)
const FREE_D = .6;
// струна стягивает, когда подвёл и притормозил (тело медленнее SLOW_V) или отпустил; на ходу — только показывает, что
// выйдет: иначе путь через плотную плазму цеплял всё встречное
const SLOW_V = 2.5;
const LEAD_V = 14, PAIR_V = 5, LEAD_K = 12, ATT_R = .9, TIE_A = 40, TIE_V = 7, REEL_T = 1, YANK_D = 1.9, PAIR_L = .68;
// рывок — намеренный (урок 131, REVIEW_NEON_6 «Адроны» №7): зажал кварк пары и YANK_HOLD с держишь палец на месте
// (в YANK_STILL px) — кварк вспыхивает золотом, теперь рывок рвёт струну. Повёл сразу — ведёшь пару, струна не рвётся:
// пара идёт следом на натянутой струне (обычный свайп 300 px/с рвал её за 0,1 с)
const YANK_HOLD = .45, YANK_STILL = 16;
// нуклон из распада Δ — меньше чистого (Δ — ошибка, не выгода); вакуум рождает пару q q̄, если антикварков не осталось
const DELTA_PTS = 6, VAC_CD = 4;
// «Приток плазмы» — повторяемое в лавке: по GEN_PER кварков каждого цвета из соседнего объёма (было 5 — заливка материалом);
// цена растёт квадратично: GEN_C0 + k·(k + 4) — 12, 17, 24, 33, 44, 57, 72…
const GEN_PER = 2, GEN_C0 = 12;
// цель, своих нуклонов в цели, нейтронов в цели, барионов рогаткой до закона, цена закона, как часто бросает Вселенная
// смычка с «Ядрами» (урок 89): нуклон здесь — ×CARRY_K.nuclei там; GOAL_NN = 4 → 12 n⁰; доля n среди них — и доля нейтронов во Вселенной «Эволюции ядра»
const GOAL_N = 12, OWN_N = 5, GOAL_NN = 4, HAND_Q = 2, CONF_COST = 25, AUTO_CD = 1.6;
// главы: 10 «Цвет» — WHITE_N барионов руками; 11 «Аромат» — ещё p⁺ и n⁰, уже зная формы; 12 «Антицвет» — антикварки
// приходят только теперь, погасить MESON_N; 13 «Холод» — плазма начинает остывать, нуклон — шар; 14 «Закон»; 15 — экзамен
const CH_COLOR = 10, CH_FLAV = 11, CH_ANTI = 12, CH_COLD = 13, CH_LAW = 14, CH_GOAL = 15, WHITE_N = 3, MESON_N = 2;
// Финалы глав (урок 100, как в «Частицах»): то же умение на счёт. Части 10.5 «Серия» и 11.5 «Заказ» — плазма горячая,
// часов уровня нет. На время финала цветное плазмы отходит за край (this.finBack), волны летят с края в пустой диск раз в
// FIN_CD с (в живых не больше FIN_CAP); белое финала уходит в счёт за FIN_GONE с. После финала остаток волн остаётся (вместо
// такого же отошедшего), остальное не заливает диск разом: в «Аромате» и «Антицвете» приходит по нужде (FLY_MIN на цвет),
// с «Холода» — волнами (урок 164; было: волна в три кварка терялась среди 54, а в конце всё возвращалось)
// «Серия»: белое без промаха дороже — ×1, ×2… до SR_MAX ✦; одинаковый цвет или пауза дольше SR_GAP с — серия сгорает
// (урок 115: бросков больше нет — «мимо» стало «пауза»).
// «Заказ»: Вселенная просит p⁺ или n⁰; заказанный — OR_HIT ✦, другой нуклон — 1 ✦, Δ сжигает заказ
const SR_T = 45, OR_T = 45, FIN_CD = 4.5, FIN_CAP = 18, FLY_MIN = 3, FLY_V = 7, FIN_GONE = 1.4, FIN_IDLE = 15, SR_MAX = 5, OR_HIT = 2, SR_GAP = 8;
/** @type {Record<number, { n: string, line: string, stop?: boolean, exam?: string }>} exam — финал-проверка: ключ рекорда ('' — без рекорда), экран «Проверка» (урок 111) */
const HCHAP = {
  10: { n: 'Цвет', line: 'Цвет: заряд кварка. Три разных цвета дают белое, и только оно переживёт остывание' },
  10.5: { n: 'Серия', line: 'Плазма отступила, новые кварки влетают волнами с края. 45 секунд складывай белое, одно за другим', stop: true, exam: 'series' }, // 45 — SR_T
  11: { n: 'Аромат', line: 'Форма: аромат, ● u и ◆ d. Протон ● ● ◆, нейтрон ● ◆ ◆. Три одинаковых: Δ, распадётся' },
  11.5: { n: 'Заказ', line: 'Вселенная заказывает p⁺ или n⁰. 45 секунд собирай заказанное по формам ● и ◆', stop: true, exam: 'order' }, // 45 — OR_T
  12: { n: 'Антицвет', line: 'Пришли полые антикварки. С кварком своего цвета они дают белый мезон' },
  13: { n: 'Холод', line: 'Плазма остывает: за краем цветное вымерзает. Сбей его обратно нуклоном, как шаром' },
  14: { n: 'Закон', line: 'Отдай ✦ закону «Конфайнмент», и белое Вселенная станет собирать сама' },
  15: { n: 'Вещество для ядер', line: `Экзамен: ${GOAL_N} нуклонов до остывания, с нейтронами и ${OWN_N} собранными сейчас. Из них будут ядра` },
};
// на экране главы уровня — с 1 (урок 65: глава нумеруется в своём уровне); в коде и Known — сквозные 10–15
// части 10.5 и 11.5 (финалы) — в своей главе: «Глава 1 из 6 · Цвет» / «Серия»
const HCH_N = Object.keys(HCHAP).filter(k => +k % 1 === 0).length, hChap = (/** @type {number} */ ch) => Math.floor(ch) - CH_COLOR + 1;
// «Адронный зоопарк» — ключи кодекса 'h:…'
const HADRON = {
  p: ['p⁺', 'протон', 'uud'], n: ['n⁰', 'нейтрон', 'udd'], delta: ['Δ', 'дельта-барион', 'uuu (Δ⁺⁺) или ddd (Δ⁻)'], meson: ['π', 'пион', 'u d̄ (π⁺) · d ū (π⁻) · u ū, d d̄ (π⁰)'],
  qq: ['qq', 'дикварк', 'два кварка разных цветов'],
  tetra: ['q²q̄²', 'тетракварк', '2 кварка и 2 антикварка'], penta: ['q⁴q̄', 'пентакварк', '4 кварка и антикварк'], hexa: ['q⁶', 'гексакварк', '6 кварков'],
  lam: ['Λ⁰', 'лямбда-гиперон', 'uds'], sig: ['Σ', 'сигма-гиперон', 'uus (Σ⁺) · dds (Σ⁻)'], xi: ['Ξ', 'кси-гиперон', 'uss (Ξ⁰) · dss (Ξ⁻)'],
  omega: ['Ω⁻', 'омега-гиперон', 'sss'], lamc: ['Λc⁺', 'очарованный барион', 'udc (и другие с c)'], lamb: ['Λb⁰', 'прелестный барион', 'udb (и другие с b)'],
};
// Тяжёлые кварки — от законов «Кварки II / III» уровня частиц: странный s ▲, очарованный c ■, прелестный b ⬢.
const HEAVY = { s: 1, c: 2, b: 3 }, QORD = 'udscb';
/** @type {Record<string, number>} */
const QCH = { u: 2, c: 2, t: 2, d: -1, s: -1, b: -1 }; // заряд кварка в третях
/** @type {Record<string, number>} */
const HYP_T = { s: 2.4, c: 1.6, b: 1.6 }; // сколько живёт гиперон с таким самым тяжёлым кварком
/** @type {Record<string, number>} */
const HYP_ZOO = { lam: 12, sig: 12, xi: 12, omega: 15, lamc: 20, lamb: 30 }; // первое открытие — ✦
/** @type {Record<string, RGB>} */
const HYP_C = { s: [255, 215, 100], c: [255, 160, 70], b: [255, 110, 150] };
/** @type {Record<string, string[]>} */
const HYP_SYM = { uds: ['Λ⁰', 'lam'], uus: ['Σ⁺', 'sig'], dds: ['Σ⁻', 'sig'], uss: ['Ξ⁰', 'xi'], dss: ['Ξ⁻', 'xi'], sss: ['Ω⁻', 'omega'],
  udc: ['Λc⁺', 'lamc'], uuc: ['Σc⁺⁺', 'lamc'], ddc: ['Σc⁰', 'lamc'], usc: ['Ξc⁺', 'lamc'], dsc: ['Ξc⁰', 'lamc'], ssc: ['Ωc⁰', 'lamc'],
  udb: ['Λb⁰', 'lamb'], uub: ['Σb⁺', 'lamb'], ddb: ['Σb⁻', 'lamb'], usb: ['Ξb⁰', 'lamb'], dsb: ['Ξb⁻', 'lamb'] };
// протон и нейтрон — разного цвета (как в «Ядрах»: p — красный, n — серый), подпись на плашке
/** @type {Record<string, RGB>} */
const NP_C = { p: [255, 125, 105], n: [180, 190, 215] };
const HSYM = { p: 'p⁺', n: 'n⁰', 'pi+': 'π⁺', 'pi-': 'π⁻', pi0: 'π⁰' };
/** @type {Record<string, RGB>} */
const PI_C = { 'pi+': [255, 185, 120], 'pi-': [130, 180, 255], pi0: [255, 255, 235] };
const Q_OK = [150, 245, 190], Q_NO = [255, 150, 130], Q_ICE = [150, 215, 255], Q_HOT = [255, 150, 80];
// белое (бесцветное) — то, что переживёт остывание
const WHITE = { p: 1, n: 1, delta: 1, hyp: 1, meson: 1 };
const isWhite = (/** @type {any} */ o) => !!WHITE[o.kind];
const isNuc = (/** @type {any} */ o) => o.kind === 'p' || o.kind === 'n';
// значок кварка в тексте: аромат — форма, антикварк — полый
/** @type {Record<string, string[]>} */
const QGLYPH = { u: ['●', '○'], d: ['◆', '◇'], s: ['▲', '△'], c: ['■', '□'], b: ['⬢', '⬡'] };
const qGlyph = (/** @type {any} */ o) => (QGLYPH[o.fl] || QGLYPH.u)[o.anti ? 1 : 0];

const Quarks = {
  key: 'quarks', name: 'Адроны', bg: [34, 6, 26], sling: true,
  controls: 'Зажать кварк и вести к другому цвету: струна стянет. Зажать кварк пары, подержать и рвануть: струна порвётся',
  gest() { return { obj: 'кварк: вести к другому цвету; кварк пары подержать и рвануть: струна порвётся; нуклон: оттянуть, отпустить', empty: 'тянуть: карта' }; },

  enter(prev) {
    this.o = []; this.pi = []; this.away = []; this.floats = []; this.id = 1; this.t = 0; this.cool = 0; this.clock = 0; this.doneAt = null; this.endCd = -1; this.failWhy = '';
    this.kn = 0; this.uni = []; this.uniOff = new Set(); this.spent = 0; this.failed = false; this.rs = { conf: 0 }; this.banner = -1.5; this.learn = {};
    this.advanced = false; this.cheated = HAD0; this.res = null; this.autoCd = 1; this.vacCd = VAC_CD; this.stuckT = 0; this.tk = {}; this.msgs = new Set();
    this.made = { p: 0, n: 0 }; this.pure = { p: 0, n: 0 }; this.handN = 0; this.autoN = 0; this.goneWhite = 0;
    this.chap = CH_COLOR - 1; this.mk11 = null; this.antiIn = false; // глава; p⁺ и n⁰ к началу «Аромата»; антикварки пришли
    // финалы глав: st 0 — ждёт, 1 — идёт, 2 — сделан; finBack — цветное, отошедшее на время финала (вернёт flow)
    this.sr = { st: 0, t: 0, n: 0, k: 0, best: 0, w: 0, miss: 0, cd: 0, idle: 0, gap: 0 }; this.reel = null; this.or = { st: 0, t: 0, n: 0, ok: 0, want: 'p', cd: 0, idle: 0 }; this.finBack = []; this.flowCd = 0; this.waveFx = null;
    this.st = { cueQ: 0, yank: 0, frozen: 0, frozenMine: 0, mesons: 0, delta: 0, deltaG: 0, hyp: 0, hypN: 0, bCasc: 0, pairThrow: 0, bounce: 0, miss: 0, strikes: 0, carom: 0, saved: 0, bank: 0, gen: 0, split: 0, vac: 0 };
    const pr = prev && prev.rs || {};
    this.gen2 = pr.q2 > 0 || pr.q3 > 0; this.gen3 = pr.q3 > 0;
    this.hr = prev && prev.hr ? (typeof prev.hr === 'function' ? prev.hr() : prev.hr) : 1.4;
    P.vx = P.vy = 0;
    const src = prev && prev.handoff || [];
    if (!prev) P.x = P.y = 0;
    this.C = { x: P.x, y: P.y };
    // сбережённые кварки вырываются из детектора там же, где кружили, оставляя треки
    for (const h of src) { const o = this.mk([{ col: h.col, fl: h.fl, anti: false, own: true }], h.x, h.y, h.vx, h.vy); o.age = 1; o.mine = true; o.tr = [[h.x, h.y]]; }
    this.nSaved = src.length;
    // сбережённый кварк — образец: в плазме таких ×CARRY_K (того же цвета и аромата, рядом, твои); плазма растёт, если сберёг много
    for (const h of src.slice(0, Q_OWN_MAX / CARRY_K.quarks)) for (const [x, y] of carryAt(h.x, h.y, .35, CARRY_K.quarks - 1)) { const o = this.mk([{ col: h.col, fl: h.fl, anti: false, own: true }], x, y, h.vx + randn() * .2, h.vy + randn() * .2); o.age = 1; o.mine = true; }
    this.nOwn = this.o.length;
    // итог «Частиц» решает, сколько живёт плазма: твоё вещество горячее — остынет позже (с титула — как было)
    this.heat = Math.round(Math.min(HEAT_MAX, HEAT_PER * this.nSaved)); this.coolT = Q_COOL + this.heat;
    this.heatMsg = !prev ? null : this.nSaved
      ? `Из «Частиц» ${this.nSaved} кварков ×${CARRY_K.quarks}: ${this.nOwn} твоих. Плазма остынет за ${fmtClock(this.coolT)} (+${this.heat} с)`
      : `Из «Частиц» кварков нет, плазме нечем греться: остынет за ${fmtClock(this.coolT)}`;
    // остальная плазма — поровну трёх цветов (иначе кому-то не хватит пары), лёгкие — с долей u
    // законы поколений: в плазме и тяжёлые кварки (у разных цветов, из добавленных) — добавленных у цвета не меньше,
    // чем тяжёлых ему (раньше при переносе 51–54 добавленных не хватало — тяжёлых не было, ★ «гиперон», «каскад» — мёртвые)
    const heavy = this.gen2 ? (this.gen3 ? ['s', 's', 'c', 'b'] : ['s', 's', 's', 'c']) : [];
    const hv = [0, 1, 2].map(c => heavy.filter((_, i) => i % 3 === c).length);
    const per = [0, 1, 2].map(c => this.o.filter(o => o.m[0].col === c).length), N = Math.max(Math.ceil(Q_TOTAL / 3), ...per.map((p, c) => p + hv[c]));
    const add = [];
    for (let c = 0; c < 3; c++) for (let i = per[c]; i < N; i++) add.push(c);
    let nu = this.o.filter(o => o.m[0].fl === 'u').length, nl = this.o.filter(o => !HEAVY[o.m[0].fl]).length;
    const born = [];
    for (const c of add) {
      const fl = (nu + 1) / (nl + 1) <= U_SHARE ? 'u' : 'd'; nu += +(fl === 'u'); nl++;
      const [x, y] = this.inDisk(.92); const o = this.mk([{ col: c, fl, anti: false }], x, y, randn() * .3, randn() * .3);
      o.age = prev ? -Math.random() * 1.2 : 0; born.push(o);
    }
    heavy.forEach((fl, i) => { const o = born.find(b => b.m[0].col === i % 3 && !HEAVY[b.m[0].fl]); if (o) o.m[0].fl = fl; });
    this.Q0 = this.o.reduce((s, o) => s + o.m.length, 0); // антикварки — в главе «Антицвет» (addAnti)
    this.stars = pickStars(this.starPool());
    this.sl = new Sling(this);
  },
  // вакуум: пары кварк + антикварк — антикварк надо погасить в кварк своего цвета (мезон), иначе вымерзнет.
  // Приходят в главе «Антицвет» (раньше — с первой секунды: всё сразу, ни одной мысли по отдельности)
  addAnti() {
    if (this.antiIn) return; this.antiIn = true;
    for (let i = 0; i < ANTI_N; i++) {
      const c = i % 3;
      for (const anti of [false, true]) { const [x, y] = this.inDisk(.8, this.hotR()); const o = this.mk([{ col: c, fl: Math.random() < .5 ? 'u' : 'd', anti }], x, y, randn() * .3, randn() * .3); o.age = -Math.random() * .8; if (anti) fxFlash(x, y, .6, QANTI[c], .5); }
    }
    this.Q0 += ANTI_N * 2; Sfx.play('fresh');
  },
  // ---------- главы ----------
  // глава — по первому невыполненному шагу; новая — лента с названием и одной мыслью (игра идёт), после плашки уровня
  chapOf() { const cur = this.steps().find(s => !s.d); return cur ? cur.ch : CH_GOAL; },
  tickChapter() {
    if (this.doneAt !== null || this.advanced || G.prev || this.banner < .5) return;
    // финал главы (10.5, 11.5) — по сделанному шагу, через паузу: сначала игрок видит своё белое (урок 96)
    const ch = this.chapOf(); if (!Beat.held('chap', ch > this.chap, ch % 1 ? EXAM_T : 0)) return;
    this.chap = ch;
    if (ch >= CH_FLAV && !this.mk11) this.mk11 = { ...this.pure }; // «Аромат»: p⁺ и n⁰ — новые, уже зная формы
    if (ch >= CH_ANTI) this.addAnti();
    const C = HCHAP[ch];
    if (C) {
      const seen = Known.has('chap:' + ch) || Known.has(learntK('chap:' + ch)); Known.add('chap:' + ch); G.taught.push(learntK('chap:' + ch));
      const sub = ch % 1 ? ` · ${HCHAP[Math.floor(ch)].n}` : ''; // финал — с именем главы: «Глава 1 из 6 · Цвет» / «Серия»
      if (C.exam !== undefined) Cine.show(examHtml(`Глава ${hChap(ch)} из ${HCH_N}${sub}`, C.n, C.line, C.exam), CH_T + 2); // финал — экран «Проверка» (урок 111)
      else Cine.show(`<div class="ck">Глава ${hChap(ch)} из ${HCH_N}${sub}</div><div class="cn">${C.n}</div><div class="cp">${C.line}</div>`, seen ? CH_T_KNOWN : C.stop ? CH_T + 2 : CH_T, 0, seen || !C.stop);
    }
    // стоп-кадры главы — после ленты: иначе кадр мигал и уступал ей, пряча карточку («Адроны» №10); антикварк — ближайший к центру, хоть и проявляется
    if (ch === CH_ANTI) { const aq = this.o.filter(o => o.kind === 'aq' && !o.dead).sort((a, b) => Math.hypot(a.x - this.C.x, a.y - this.C.y) - Math.hypot(b.x - this.C.x, b.y - this.C.y))[0]; if (aq) this.spot(aq, 'Антикварк', 'полый: гасит кварк своего цвета, вместе они белый мезон'); }
    if (ch === CH_COLD) { const nu = this.nearBody(o => isNuc(o) && o.byHand, this.C.x, this.C.y); if (nu) this.spot(nu, 'Нуклон как шар', 'зажми нуклон и бей: собьёшь кварк в пару, барион или в тепло'); }
  },
  /** глава-финал: перед ней экран «Проверка» @param {number} ch */
  examCh(ch) { return !!HCHAP[ch] && HCHAP[ch].exam !== undefined; },
  // плазма ещё горячая (до «Холода»): не остывает, край держит и цветное, ничего не вымерзает
  warm() { return this.chap < CH_COLD; },
  // новое понятие — стоп-кадр (раз за игру), через очередь Spot: под лентой главы и с телом в руке ждёт без срока
  // (раньше своя очередь жила 6 с и сгорала под лентой 6,5 с — «Антикварк» и «Нуклон как шар» не показывались никогда)
  /** @param {any} o @param {string} t @param {string} sub */
  spot(o, t, sub) { Spot.show(o, t, sub, o.rad * 2.2); },
  spotOk() { return this.doneAt === null && !this.advanced; },
  // пропустить главы (чит и тесты механики): сразу экзамен — антикварки в плазме, остывание идёт
  skipChapters() { this.chap = CH_GOAL; this.addAnti(); this.mk11 = this.mk11 || { p: -1, n: -1 }; this.sr.st = this.or.st = 2; this.flowAll(); },
  // ---------- финалы глав (урок 100): 10.5 «Серия», 11.5 «Заказ» ----------
  finAct() { return this.sr.st === 1 || this.or.st === 1; },
  // текущий шаг — этот финал, его лента прошла
  /** @param {number} ch */
  finOn(ch) { return this.chapOf() === ch && this.chap >= ch && !Cine.on && !Spot.on && this.spotOk(); },
  // волна: шесть кварков из соседнего объёма горячей плазмы (q.w) влетают с края, в живых из волн не больше FIN_CAP.
  // both — по u и d каждого цвета («Заказ»: из волны выходит и протон, и нейтрон), иначе по два кварка на цвет
  /** @param {boolean} both */
  finWave(both) {
    const live = this.o.reduce((n, o) => n + (o.dead ? 0 : o.m.filter(q => q.w).length), 0);
    const add = []; for (let c = 0; c < 3; c++) for (let k = 0; k < 2; k++) add.push({ col: c, fl: both ? 'ud'[k] : Math.random() < U_SHARE ? 'u' : 'd', anti: false, w: true });
    if (live + add.length > FIN_CAP) return;
    this.fly(add);
  },
  // кварки влетают гурьбой с края диска, с треками: приход видно (не сверху: там карточка задания)
  /** @param {any[]} list */
  fly(list) {
    const a = rnd(-.2, Math.PI + .2), R = this.hotR() + (this.warm() ? .9 : -.4), ux = Math.cos(a), uy = Math.sin(a), v = FLY_V * Math.min(1, R / Q_R0);
    list.forEach((q, i) => {
      const t = (i - (list.length - 1) / 2) * .62, d = R + rnd(-.15, .15);
      const x = this.C.x + ux * d - uy * t, y = this.C.y + uy * d + ux * t, o = this.mk([q], x, y, -ux * v * rnd(.7, 1.1), -uy * v * rnd(.7, 1.1));
      o.tr = [[x, y]]; if (q.own) o.mine = true; fxFlash(x, y, .6, QCOL[q.col], .4);
    });
    this.waveFx = { a, t: 0 }; Sfx.play('fresh');
  },
  // начало финала: всё цветное отходит за край (вернётся по нужде и с «Холода»)
  finAside() {
    let n = 0;
    for (const o of this.o) {
      if (o.dead || isWhite(o) || o.m.some(q => q.anti)) continue;
      if (o.held) this.unhold(o);
      this.finKeep(o); o.dead = true; n++;
      for (const q of o.m) { const d = Math.hypot(q.x - this.C.x, q.y - this.C.y) || 1; this.away.push({ x: q.x, y: q.y, vx: (q.x - this.C.x) / d * 9, vy: (q.y - this.C.y) / d * 9, c: QCOL[q.col], t: 0 }); }
    }
    if (n) this.float(this.C.x, this.C.y + 1.2, 'твоя плазма отошла за край', [255, 225, 190], 13);
    this.o = this.o.filter(o => !o.dead);
  },
  // из отошедшего — по k кварков каждого цвета (лёгкие вперёд; чего в диске меньше, u или d, то и приходит)
  /** @param {number[]} need сколько каждого цвета */
  flow(need) {
    const B = this.finBack, out = [];
    let u = 0, d = 0; for (const o of this.o) if (!o.dead && !isWhite(o)) for (const q of o.m) if (q.fl === 'u') u++; else if (q.fl === 'd') d++;
    need.forEach((k, c) => { for (; k > 0; k--) {
      const want = d * U_SHARE <= u * (1 - U_SHARE) ? 'd' : 'u', f = (/** @type {(q: any) => boolean} */ t) => B.findIndex(q => q.col === c && t(q));
      let i = f(q => q.fl === want); if (i < 0) i = f(q => !HEAVY[q.fl]); if (i < 0) i = f(() => true); if (i < 0) break;
      const q = B.splice(i, 1)[0]; if (q.fl === 'u') u++; else if (q.fl === 'd') d++; out.push(q);
    } });
    if (out.length) this.fly(out);
    return out.length;
  },
  // свободно в диске: цветных кварков каждого цвета
  colN() { const c = [0, 0, 0]; for (const o of this.o) if (!o.dead && !isWhite(o) && !this.inCold(o)) for (const q of o.m) if (!q.anti) c[q.col]++; return c; },
  /** @param {number} dt */
  tickFlow(dt) {
    if (!this.finBack.length || this.finAct() || this.doneAt !== null || (this.flowCd -= dt) > 0) return;
    if (this.chap < CH_COLD) { const n = this.colN().map(k => k < FLY_MIN ? FLY_MIN + 1 - k : 0); this.flowCd = 1.5; if (n.some(k => k > 0)) this.flow(n); }
    else { this.flowCd = FIN_CD; this.flow([2, 2, 2]); }
  },
  // всё отошедшее — сразу и на место (пропуск глав)
  flowAll() { const B = this.finBack; this.finBack = []; for (const q of B) { const [x, y] = this.inDisk(.8, this.hotR()); const o = this.mk([q], x, y, randn() * .3, randn() * .3); if (q.own) o.mine = true; } },
  srTitle() {
    const S = this.sr;
    if (S.st === 2) return `Серия: +${S.n} ✦, лучшая ×${S.best}`;
    if (S.st === 1 && S.t >= SR_T) return 'Серия: сложить хотя бы одно белое';
    return S.st === 1 ? `Серия${S.k ? ` ×${S.k}` : ''}: +${S.n} ✦, осталось ${Math.ceil(Math.max(0, SR_T - S.t))} с` : `Серия: белое за белым, ${SR_T} с`;
  },
  orTitle() {
    const O = this.or;
    if (O.st === 2) return `Заказ: выполнено ${O.ok}, +${O.n} ✦`;
    if (O.st === 1 && O.t >= OR_T) return 'Заказ: сложить хотя бы один нуклон';
    return O.st === 1 ? `Заказ ${HSYM[O.want]}: +${O.n} ✦, осталось ${Math.ceil(Math.max(0, OR_T - O.t))} с` : `Заказ: протон или нейтрон, ${OR_T} с`;
  },
  // строка над лавкой, пока идёт финал: счёт, заказ, время
  finLabel() {
    const S = this.sr, O = this.or, left = (/** @type {number} */ t, /** @type {number} */ T) => t < T ? ` · осталось ${Math.ceil(T - t)} с` : '';
    if (S.st === 1) return `серия${S.k ? ` ×${S.k}` : ''} · +${S.n} ✦${left(S.t, SR_T)}`;
    if (O.st === 1) return `заказ: ${HSYM[O.want]} = ${O.want === 'p' ? '● ● ◆' : '● ◆ ◆'} · +${O.n} ✦${left(O.t, OR_T)}`;
    return '';
  },
  // «Серия», финал главы 1 «Цвет»: SR_T с волны кварков; белое рукой — ✦ по серии (×1, ×2… до SR_MAX), промах
  // (одинаковый цвет) и пауза дольше SR_GAP с её сжигают.
  // Время вышло без единого белого — финал ждёт первое, волны идут (тупика нет). Рекорд — 'series'
  /** @param {number} dt */
  tickSr(dt) {
    const S = this.sr; if (S.st === 2) return;
    if (S.st === 0) {
      if (!this.finOn(CH_COLOR + .5)) return;
      S.st = 1; S.t = 0; S.cd = FIN_CD; S.idle = 0; S.gap = 0; this.finAside(); this.finWave(false); Tel.ev('fin', { k: 'series', st: 'go' });
      Spot.show({ x: this.C.x, y: this.C.y }, 'Серия', `каждое белое подряд дороже: ×1, ×2, до ×${SR_MAX}.\nСерия сгорает, если свести одинаковый цвет\nили ждать дольше ${SR_GAP} с`, 2.5);
      return;
    }
    S.t += dt; S.idle += dt;
    if (S.t >= SR_T && S.n > 0) { this.endSr(); return; }
    if (S.k > 0 && (S.gap += dt) > SR_GAP) { this.float(this.C.x, this.C.y - 1.2, S.k > 1 ? `пауза: серия ×${S.k} сгорела` : 'пауза: серия сгорела', Q_NO, 14); S.k = 0; S.miss++; }
    if (Math.min(...this.colN()) < 1) S.cd = Math.min(S.cd, .6); // складывать не из чего: волна сразу
    if ((S.cd -= dt) <= 0 && (S.t < SR_T - 1 || !S.n)) { S.cd = FIN_CD; this.finWave(false); }
    if (S.idle > FIN_IDLE) { const q = this.nearBody(o => o.kind === 'q' && !!o.m[0].w); if (q) { S.idle = 0; this.spot(q, 'Белое из волны', 'зажми кварк и веди\nк кварку другого цвета: струна стянет. Третий цвет\nпокажет пустой кружок у пары'); } }
  },
  // «Заказ», финал главы 2 «Аромат»: OR_T с Вселенная просит p⁺ или n⁰; волна — u и d каждого цвета.
  // Заказанный нуклон — OR_HIT ✦ и новый заказ, другой — 1 ✦, Δ сжигает заказ. Рекорд — 'order'
  /** @param {number} dt */
  tickOr(dt) {
    const O = this.or; if (O.st === 2) return;
    if (O.st === 0) {
      if (!this.finOn(CH_FLAV + .5)) return;
      O.st = 1; O.t = 0; O.cd = FIN_CD; O.idle = 0; O.want = Math.random() < .5 ? 'p' : 'n'; this.finAside(); this.finWave(true); Tel.ev('fin', { k: 'order', st: 'go' });
      Spot.show({ x: this.C.x, y: this.C.y }, 'Заказ', `Вселенная просит протон или нейтрон.\nПротон ● ● ◆, нейтрон ● ◆ ◆.\nЗаказанный: ${OR_HIT} ✦, другой: 1 ✦. Δ сжигает заказ`, 2.5);
      return;
    }
    O.t += dt; O.idle += dt;
    if (O.t >= OR_T && O.n > 0) { this.endOr(); return; }
    if (Math.min(...this.colN()) < 1) O.cd = Math.min(O.cd, .6);
    if ((O.cd -= dt) <= 0 && (O.t < OR_T - 1 || !O.n)) { O.cd = FIN_CD; this.finWave(true); }
    if (O.idle > FIN_IDLE) { const q = this.nearBody(o => o.kind === 'q' && !!o.m[0].w); if (q) { O.idle = 0; this.spot(q, 'Читай формы', 'протон: ● ● ◆, нейтрон: ● ◆ ◆.\nЦвета всё так же три разных.\nЗаказ виден над лавкой'); } }
  },
  // белое рукой во время финала: счёт финала вместо обычных ✦
  /** @param {any} o */
  finScore(o) {
    const sym = this.symOf(o);
    if (this.sr.st === 1) {
      const S = this.sr; S.k++; S.w++; S.idle = 0; S.gap = 0; S.best = Math.max(S.best, S.k);
      const pay = Math.min(S.k, SR_MAX); S.n += pay; this.kn += pay;
      this.float(o.x, o.y - .6, `${sym} белый ×${S.k} +${pay} ✦`, GOLD, 15 + pay);
      if (S.k >= 2) fxRing(o.x, o.y, .3, GOLD, 1.4 + .3 * pay, .6);
      return;
    }
    const O = this.or; O.idle = 0;
    if (o.kind === 'delta') { this.float(o.x, o.y - .6, `${sym}: заказ ${HSYM[O.want]} сгорел`, Q_NO, 15); O.want = Math.random() < .5 ? 'p' : 'n'; return; }
    const k = o.kind === 'hyp' ? this.fate(o) : o.kind;
    if (k === O.want) {
      O.ok++; O.n += OR_HIT; this.kn += OR_HIT; Sfx.play('goal');
      this.float(o.x, o.y - .6, `заказ ${HSYM[k]} ✓ +${OR_HIT} ✦`, GOLD, 17); fxRing(o.x, o.y, .3, GOLD, 2, .7);
      O.want = Math.random() < .6 ? (k === 'p' ? 'n' : 'p') : k; // чаще — другой: читать формы, а не повторять сборку
    } else { O.n += 1; this.kn += 1; this.float(o.x, o.y - .6, `${HSYM[k]} +1 ✦ · заказан ${HSYM[O.want]}`, NP_C[k] || [235, 235, 245], 14); }
  },
  // рукой — в одинаковый цвет (или бросок мимо): серия сгорает
  /** @param {any} o */
  finMiss(o) {
    const S = this.sr; if (S.st !== 1) return;
    S.miss++;
    if (S.k > 0) { this.float(o.x, o.y - .9, S.k > 1 ? `серия ×${S.k} сгорела` : 'серия сгорела', Q_NO, 14); S.k = 0; }
  },
  // кварки плазмы — в запас возврата; твой (q.own, из «Частиц») вернётся твоим: иначе ★ «ни один твой
  // кварк не вымерз» засчитывалась даром (REVIEW_NEON_6 «Адроны» №10, урок 139)
  /** @param {any} o */
  finKeep(o) { for (const q of o.m) if (!q.w) this.finBack.push({ col: q.col, fl: q.fl, anti: q.anti, paid: q.paid, saved: q.saved, own: q.own }); },
  // белое финала ушло в счёт
  /** @param {any} o */
  finGone(o) {
    o.dead = true;
    this.finKeep(o);
    fxRing(o.x, o.y, .2, GOLD, 1.2, .5); fxFlash(o.x, o.y, .5, [255, 255, 255], .3);
  },
  // конец финала: уходящее белое — в счёт; остаток волн остаётся в плазме вместо таких же отошедших кварков (материала не
  // больше, чем было), без замены — уходит; чего не хватает, приходит по нужде
  finEnd() {
    for (const o of this.o) {
      if (o.dead) continue;
      if (o.gone !== undefined) { this.finGone(o); continue; }
      const w = o.m.filter(q => q.w); if (!w.length) continue;
      const B = this.finBack, own = o.m.some(q => q.own), got = [];
      for (const q of w) { const i = B.findIndex(b => b.col === q.col && b.fl === q.fl && !b.own && !b.anti); if (i < 0) break; got.push(B.splice(i, 1)[0]); }
      if (got.length === w.length) { for (const q of w) q.w = false; o.mine = own; continue; }
      B.push(...got);
      if (o.held) this.unhold(o);
      o.dead = true; fxFlash(o.x, o.y, .4, QCOL[o.m[0].col], .3);
      this.finKeep(o);
    }
    this.o = this.o.filter(o => !o.dead);
    this.flowCd = 0; this.tickFlow(0);
  },
  endSr() {
    const S = this.sr, best = LB.best('series');
    S.st = 2; this.finEnd();
    const rec = !this.cheated && LB.add('series', { n: LB.name(), s: S.n, t: null, d: Date.now() }).place === 0;
    fxRing(this.C.x, this.C.y, 1, GOLD, Q_R0, 1.2); Sfx.play(rec ? 'star' : 'goal');
    this.note(this.C.x, this.C.y - 1.6, `Серия: белых ${S.w}, лучшая ×${S.best} · +${S.n} ✦`, GOLD, 17);
    this.float(this.C.x, this.C.y - 1, rec ? (best ? `новый рекорд, было ${best.s} ✦` : 'твой первый рекорд серии') : `рекорд: ${best ? best.s : S.n} ✦`, [255, 236, 170], 13);
    Tel.ev('fin', { k: 'series', st: 'end', n: S.n, w: S.w, best: S.best, miss: S.miss, rec });
  },
  endOr() {
    const O = this.or, best = LB.best('order');
    O.st = 2; this.finEnd();
    const rec = !this.cheated && LB.add('order', { n: LB.name(), s: O.n, t: null, d: Date.now() }).place === 0;
    fxRing(this.C.x, this.C.y, 1, GOLD, Q_R0, 1.2); Sfx.play(rec ? 'star' : 'goal');
    this.note(this.C.x, this.C.y - 1.6, `Заказ: выполнено ${O.ok} · +${O.n} ✦`, GOLD, 17);
    this.float(this.C.x, this.C.y - 1, rec ? (best ? `новый рекорд, было ${best.s} ✦` : 'твой первый рекорд заказа') : `рекорд: ${best ? best.s : O.n} ✦`, [255, 236, 170], 13);
    Tel.ev('fin', { k: 'order', st: 'end', n: O.n, ok: O.ok, rec });
  },
  // время финала — дугой вокруг плазмы; заказ — крупно над ней
  /** @param {number} al */
  drawFin(al) {
    const F = this.sr.st === 1 ? [this.sr, SR_T] : this.or.st === 1 ? [this.or, OR_T] : null; if (!F) return;
    const [X, T] = /** @type {[any, number]} */ (F), [cx, cy] = W2S(this.C.x, this.C.y), r = Q_R0 * cam.z + 8;
    if (X.t < T) arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - X.t / T), T - X.t < 5 ? [255, 170, 140] : GOLD, .6 * al, 3);
    // над плазмой нет места (ПК: плазма выше кадра) — у верхнего края, под часами, на тёмной плашке (урок 139)
    if (X === this.or) { const w = this.or.want; tag(`заказ: ${HSYM[w]} = ${w === 'p' ? '● ● ◆' : '● ◆ ◆'}`, cx, Math.max(cy - r - 16, G.W <= 700 ? (G.taskY || 0) + 30 : 96), 18, NP_C[w], .95 * al, 800); }
  },
  // точка в горячем диске (доля радиуса), подальше от уже лежащих
  inDisk(k, R0 = Q_R0) {
    let best = [this.C.x, this.C.y], bd = -1;
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * R0 * k, x = this.C.x + Math.cos(a) * r, y = this.C.y + Math.sin(a) * r;
      let d = Infinity; for (const o of this.o) d = Math.min(d, Math.hypot(o.x - x, o.y - y));
      if (d > bd) { bd = d; best = [x, y]; }
    }
    return best;
  },
  // тело — кварк, пара или адрон: члены уложены вокруг центра (у каждого — своё место в мире: так их видят «Ядра»)
  mk(m, x, y, vx = 0, vy = 0) {
    const o = { id: this.id++, m: m.map(q => ({ ...q, lx: 0, ly: 0, x, y, vx, vy })), x, y, vx, vy, kind: 'q', rad: QR, age: 0, dead: false, nb: 0, fly: 0, thrown: null, held: false,
      rot: Math.random() * TAU, cold: 0, mine: false, byHand: false, t: 0, T: 0, sym: '', top: '', dq: '', pk: '', tr: null, sq: 0, r0: QR, rescue: false, by: null };
    this.lay(o); this.classify(o); this.o.push(o); return o;
  },
  lay(o) {
    const n = o.m.length, R = n === 1 ? 0 : n === 2 ? .34 : .31; // кварки врозь: между ними видна струна (урок 113; o.rad, удары — те же)
    o.m.forEach((q, k) => { const a = -Math.PI / 2 + k * TAU / n; q.lx = Math.cos(a) * R; q.ly = Math.sin(a) * R; });
    o.r0 = o.rad = n === 1 ? QR : n === 2 ? .39 : .45;
    this.place(o);
  },
  place(o) {
    const e = smooth(0, 1, o.sq), f = 1 - (1 - SQ_K) * e, c = Math.cos(o.rot) * f, s = Math.sin(o.rot) * f;
    o.rad = lerp(o.r0, SQ_RAD, e);
    for (const q of o.m) { q.x = o.x + q.lx * c - q.ly * s; q.y = o.y + q.lx * s + q.ly * c; q.vx = o.vx; q.vy = o.vy; }
    if (o.held && o.hq >= 0 && o.yk) { const q = o.m[o.hq]; q.x = o.yk[0]; q.y = o.yk[1]; } // держишь кварк пары — он у пальца, струна тянется
  },
  float(x, y, txt, c = [140, 220, 255], sz = 14) { this.note(x, y, txt, c, sz); Fly.from(x, y, txt); },
  // надпись без искр: ✦ в ней уже заплачены (итог финала), счётчик не проматывается назад (урок 139)
  note(x, y, txt, c = [140, 220, 255], sz = 14) { this.floats.push({ x, y, t: 0, txt, c, sz }); },
  once(k, txt) { if (!this.msgs.has(k)) { this.msgs.add(k); tipMsg(this.key + ':' + k, txt); } }, // урок — раз за всю игру
  // барионы для «Ядер»: те же тела, члены — с координатами в мире
  get groups() { const g = new Map(); for (const o of this.o) if (!o.dead && isNuc(o)) g.set(o.id, o); return g; },

  // ---------- что из чего ----------
  /** @param {any[]} m */
  hypOf(m) {
    const top = m.reduce((t, o) => (HEAVY[o.fl] || 0) > (HEAVY[t] || 0) ? o.fl : t, 'u');
    if (!HEAVY[top]) return null;
    const key = m.map(o => o.fl).sort((a, b) => QORD.indexOf(a) - QORD.indexOf(b)).join(''), Q = m.reduce((s, o) => s + QCH[o.fl], 0) / 3;
    const [sym, hk] = HYP_SYM[key] || [key + (Q > 1 ? '⁺⁺' : Q > 0 ? '⁺' : Q < 0 ? '⁻' : '⁰'), top === 's' ? 'lam' : top === 'c' ? 'lamc' : 'lamb'];
    return { top, sym, hk };
  },
  // вид тела по составу (без побочных эффектов)
  /** @param {any[]} m */
  kindOf(m) {
    if (m.length === 1) return { kind: m[0].anti ? 'aq' : 'q' };
    if (m.length === 2 && m[0].anti !== m[1].anti) {
      const q = m[0].anti ? m[1] : m[0], aq = m[0].anti ? m[0] : m[1];
      return { kind: 'meson', pk: q.fl === aq.fl ? 'pi0' : q.fl === 'u' ? 'pi+' : 'pi-' };
    }
    if (m.length === 2) return { kind: 'pair' };
    const h = this.hypOf(m);
    if (h) return { kind: 'hyp', ...h };
    const u = m.filter(x => x.fl === 'u').length;
    return u === 2 ? { kind: 'p' } : u === 1 ? { kind: 'n' } : { kind: 'delta', dq: u === 3 ? '++' : '-' };
  },
  classify(o) {
    const k = this.kindOf(o.m);
    o.kind = k.kind; o.pk = k.pk || ''; o.dq = k.dq || ''; o.sym = k.sym || ''; o.top = k.top || '';
    if (o.kind === 'meson') o.t = o.T = MESON_T;
    else if (o.kind === 'delta') o.t = o.T = DELTA_T;
    else if (o.kind === 'hyp') o.t = o.T = HYP_T[o.top];
    return k;
  },
  // недостающие цвета у цветного тела (пары или одиночки)
  missing(o) { const has = new Set(o.m.map(q => q.col)); return [0, 1, 2].filter(c => !has.has(c)); },
  // Удар a в b: что выйдет. {ok, kind, label, c}
  judge(a, b) {
    if (isWhite(b)) return { ok: false, label: `${this.symOf(b)} уже белый`, c: [215, 220, 235], why: 'white' };
    const all = [...a.m, ...b.m], anti = all.filter(q => q.anti), qs = all.filter(q => !q.anti);
    if (anti.length) {
      if (anti.length > 1) return { ok: false, label: 'два антикварка не гасят друг друга', c: Q_NO, why: 'anti2' };
      if (qs.length > 1) return { ok: false, label: 'антикварк гасит один кварк, не пару', c: Q_NO, why: 'antipair' };
      const q = qs[0], aq = anti[0];
      if (q.col !== aq.col) return { ok: false, label: `${Q_ANTN[aq.col]} гасит только ${Q_COLN[aq.col]}`, c: Q_NO, why: 'anticol' };
      if (HEAVY[q.fl] || HEAVY[aq.fl]) return { ok: false, label: 'тяжёлый кварк: только в барион', c: Q_NO, why: 'heavy' };
      const k = this.kindOf(all);
      return { ok: true, kind: 'meson', label: `→ ${HSYM[k.pk]} белый`, c: PI_C[k.pk] };
    }
    if (all.length > 3) return { ok: false, label: 'больше трёх не бывает', c: Q_NO, why: 'many' };
    const cols = new Set(all.map(q => q.col));
    if (cols.size < all.length) return { ok: false, label: `одинаковый цвет: нужен ${this.missing(b).map(c => Q_COLN[c]).join(' или ')}`, c: Q_NO, why: 'same' };
    if (all.length === 2) return { ok: true, kind: 'pair', label: `→ пара, ждёт ${Q_COLN[3 - all[0].col - all[1].col]}`, c: mixc(QCOL[all[0].col], QCOL[all[1].col], .5) };
    const k = this.kindOf(all);
    if (k.kind === 'hyp') return { ok: true, kind: 'hyp', label: `→ ${k.sym} → … → нуклон`, c: HYP_C[k.top] };
    if (k.kind === 'delta') return { ok: true, kind: 'delta', label: `→ Δ${k.dq === '++' ? '⁺⁺ → p⁺' : '⁻ → n⁰'} + π`, c: [255, 200, 130] };
    return { ok: true, kind: k.kind, label: `→ ${HSYM[k.kind]} белый`, c: NP_C[k.kind] };
  },
  symOf(o) { return o.kind === 'hyp' ? o.sym : o.kind === 'delta' ? (o.dq === '++' ? 'Δ⁺⁺' : 'Δ⁻') : o.kind === 'meson' ? HSYM[o.pk] : HSYM[o.kind] || ''; },

  // ---------- рука: струна (цветное) и рогатка (нуклон-шар) ----------
  // берётся цветное (его ведут на струне) и готовый нуклон (он — шар бильярда); Δ, гипероны и мезоны живут миг — их не берут.
  // Цветное в холоде за краем рукой не взять: вернуть его в тепло можно только ударом нуклона-шара
  bodies() { return G.prev || this.doneAt !== null ? [] : this.o.filter(o => !o.dead && ((isNuc(o) && !this.warm()) || (!isWhite(o) && !this.inCold(o))) && !(o.fly > 0) && o.age > .3); }, // шар — с главы «Холод»
  // нажал мимо — не на цветное ли в холоде: сказать, почему не берётся
  coldTap() {
    const [mx, my] = S2W(mouse.x, mouse.y), o = this.o.find(o => !o.dead && !isWhite(o) && this.inCold(o) && Math.hypot(o.x - mx, o.y - my) < this.grabR(o));
    if (!o) return;
    const ball = this.o.some(b => !b.dead && isNuc(b));
    this.float(o.x, o.y - .7, ball ? 'в холоде рукой не взять: сбей шаром' : 'в холоде рукой не взять', Q_ICE, 13);
    this.once('coldgrab', 'За краем плазмы рукой не взять. Зажми нуклон, как шар, и сбей кварк обратно в тепло');
  },
  grabR(b) { return b.rad + 16 / cam.z; },
  // что взять: ближнее по своей частице под пальцем, а не по центру. Кварк пары стоит сбоку от центра пары, и сосед,
  // чей центр ближе, иначе перехватывал нажатие на него (рывок за кварк пары)
  /** @param {number} x @param {number} y */
  pickAt(x, y) {
    let best = null, bd = Infinity;
    for (const b of this.bodies()) {
      let d = Math.hypot(b.x - x, b.y - y); if (d >= this.grabR(b)) continue;
      if (b.m.length > 1 && !isWhite(b)) for (const q of b.m) if (Number.isFinite(q.x)) d = Math.min(d, Math.hypot(q.x - x, q.y - y));
      if (d < bd) { bd = d; best = b; }
    }
    return best;
  },
  full() { return slingFullPx() / cam.z; },
  vmax() { return Q_VMAX; },
  hold(b) {
    b.held = true; b.vx = b.vy = 0; b.rescue = false; b.home = null; this.learn.grab = true;
    if (!this.lead(b)) return;
    // цветное ведут: где зажал — там и держишь; зажал кварк пары (не тяжёлый) — держишь его, пара тянется следом
    const [px, py] = this.sl.p0; b.off = [b.x - px, b.y - py]; b.hq = -1; b.yk = null; b.tie = null; b.bad = null; b.str = 0; b.arm = false; b.hT = 0;
    if (b.m.length === 2) {
      let bd = QR * 1.5;
      b.m.forEach((q, i) => { const d = Math.hypot(q.x - px, q.y - py); if (d < bd && !HEAVY[q.fl]) { bd = d; b.hq = i; } });
      if (b.hq >= 0) { b.yk = [px, py]; b.yk0 = [px, py]; }
    }
    if (this.reel && (this.reel.a === b || this.reel.b === b)) this.reel = null;
    this.mark0(b);
  },
  // запомнить, что рядом в миг взятия: его струна не цепляет, пока тело не отведено на FREE_D. Касается в миг
  // взятия (t0) — не сливается, пока не разошлись; подвинуть на соседа рукой можно сразу
  /** @param {any} b */
  mark0(b) {
    b.p0 = [b.x, b.y]; b.near0 = new Set(this.o.filter(o => o !== b && !o.dead && Math.hypot(o.x - b.x, o.y - b.y) - b.rad - o.rad < ATT_R).map(o => o.id));
    b.t0 = new Set(this.o.filter(o => o !== b && !o.dead && this.touch(b, o)).map(o => o.id));
  },
  // ---------- струна (урок 115, по образцу protot) ----------
  // цветное не бросают — ведут; нуклон-шар — рогаткой
  /** @param {any} b */
  lead(b) { return !isNuc(b); },
  /** @param {any} b @param {number} x @param {number} y */
  leadTo(b, x, y) { b.goal = [x + b.off[0], y + b.off[1]]; if (b.hq >= 0) b.yk = [x, y]; },
  // отпустил: у подходящего — струна стягивает ещё REEL_T с; отмена — просто разжать
  /** @param {any} b @param {boolean} cancel */
  release(b, cancel) {
    const t = b.tie; this.unhold(b); b.vx *= .3; b.vy *= .3;
    if (!cancel && t && !t.dead) this.reel = { a: b, b: t, t: REEL_T };
  },
  // разжать без последствий (отпустил, край ушёл из-под руки, финал кончился)
  /** @param {any} b */
  unhold(b) { b.held = false; b.goal = null; b.yk = null; b.hq = -1; b.arm = false; b.hT = 0; b.tie = null; b.bad = null; b.str = 0; b.near0 = b.t0 = null; if (this.sl.held === b) this.sl.held = null; },
  // что цепляет струна: ближнее подходящее в ATT_R от края (и ближнее неподходящее — показать красным, почему нет)
  /** @param {any} H @returns {[any, any]} */
  tieOf(H) {
    let best = null, bd = Infinity, bad = null, bb = Infinity;
    for (const o of this.o) {
      if (o === H || o.dead || o.held || o.age < .3 || isWhite(o) || o.fly > 0 || this.inCold(o) || (H.near0 && H.near0.has(o.id))) continue;
      const d = Math.hypot(o.x - H.x, o.y - H.y) - H.rad - o.rad; if (d > ATT_R) continue;
      if (this.judge(H, o).ok) { if (d < bd) { bd = d; best = o; } } else if (d < bb) { bb = d; bad = o; }
    }
    return [best, bad];
  },
  // струна подтягивает b к a (не быстрее TIE_V)
  /** @param {any} a @param {any} b @param {number} dt @param {number} k */
  reelIn(a, b, dt, k = 1) {
    const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 1e-6;
    b.vx += dx / d * TIE_A * k * dt; b.vy += dy / d * TIE_A * k * dt; b.fly = 0; b.thrown = null;
    const s = Math.hypot(b.vx, b.vy); if (s > TIE_V) { b.vx *= TIE_V / s; b.vy *= TIE_V / s; }
  },
  // касание: подходящее сливается (collide рукой), неподходящее отскакивает с подписью (серия сгорает)
  /** @param {any} a @param {any} b */
  touch(a, b) { return Math.hypot(a.x - b.x, a.y - b.y) < (a.rad + b.rad) * .85; },
  // шаг ведомого тела: струна цепляет и тянет, касание сливает; рывок за кварк пары рвёт струну
  /** @param {any} H @param {number} dt */
  leadStep(H, dt) {
    if (H.hq >= 0 && H.yk) {
      const B = H.m[1 - H.hq], L = Math.hypot(H.yk[0] - B.x, H.yk[1] - B.y);
      if (!H.arm && H.hT >= 0) { // взвод: палец стоит на кварке YANK_HOLD с
        if (Math.hypot(H.yk[0] - H.yk0[0], H.yk[1] - H.yk0[1]) * cam.z > YANK_STILL) H.hT = -1; // повёл — ведёшь пару
        else if ((H.hT += dt) >= YANK_HOLD) { H.arm = true; const A = H.m[H.hq]; fxRing(A.x, A.y, .2, GOLD, 1.1, .45); Sfx.play('snap'); }
      }
      if (L > YANK_D && !H.arm) { // не взведён — струна не рвётся, пара идёт следом
        const ux = (H.yk[0] - B.x) / L, uy = (H.yk[1] - B.y) / L, k = L - YANK_D * .97;
        H.x += ux * k; H.y += uy * k; for (const q of H.m) if (Number.isFinite(q.x)) { q.x += ux * k; q.y += uy * k; }
      }
      H.str = clamp((Math.min(L, H.arm ? L : YANK_D * .97) - PAIR_L) / (YANK_D - PAIR_L), 0, 1);
      if (L > YANK_D && H.arm) { this.yank(H); return; }
      // рывку учат до первого разрыва (REVIEW_NEON_6 «Адроны» №7, урок 127): струна натянута наполовину — кадр встанет, когда отпустишь
      if (H.str > .5 && !this.st.yank && !Spot.had('Струна натянута')) this.spot(H, 'Струна натянута', 'тянешь пару за кварк: струна натянута, пара идёт следом.\nПорвать её: зажми кварк и подержи, пока не вспыхнет золотом,\nпотом рвани. Из вакуума родится новая пара');
    }
    if (H.near0 && Math.hypot(H.x - H.p0[0], H.y - H.p0[1]) > FREE_D) H.near0 = null; // отвёл — соседи снова в счёт
    const [tie, bad] = this.tieOf(H); H.tie = tie; H.bad = tie ? null : bad;
    H.pull = !!tie && Math.hypot(H.vx, H.vy) < SLOW_V;
    if (H.pull) this.reelIn(H, tie, dt);
    for (const q of this.o) {
      if (q === H || q.dead || q.held || q.age < .3 || isWhite(q)) continue;
      if (!this.touch(H, q)) { if (H.t0) H.t0.delete(q.id); continue; }
      if (H.t0 && H.t0.has(q.id)) continue;
      if (!this.judge(H, q).ok) { if (H.nb <= 0 && q.nb <= 0) this.collide(H, q, 'hand'); continue; }
      const [mx, my] = S2W(mouse.x, mouse.y), o = this.collide(H, q, 'hand');
      this.sl.held = null;
      // сложилась пара — она остаётся в руке: веди к третьему цвету. Первая за игру — из руки: понятие — пауза,
      // кадр «Пара: ещё не белое» встаёт, как отпустишь (урок 131; раньше довёл до белого в руке — кадра не было)
      if (o && !o.dead && o.kind === 'pair' && mouse.down && Spot.had('Пара: ещё не белое')) { this.sl.held = o; o.held = true; o.vx = o.vy = 0; o.off = [o.x - mx, o.y - my]; o.hq = -1; o.yk = null; o.tie = o.bad = null; o.str = 0; this.mark0(o); }
      return;
    }
  },
  // отпустил у подходящего: струна стягивает обоих
  /** @param {number} dt */
  reelStep(dt) {
    const R = this.reel; if (!R) return;
    const { a, b } = R;
    if ((R.t -= dt) <= 0 || a.dead || b.dead || a.held || b.held || !this.judge(a, b).ok) { this.reel = null; return; }
    this.reelIn(a, b, dt); this.reelIn(b, a, dt, .5);
    if (this.touch(a, b)) { this.reel = null; this.collide(a, b, 'hand'); }
  },
  // Рывок рвёт струну пары: из вакуума пара q′ q̄′ цвета вырванного кварка. Вырванный q с q̄′ уходит мезоном туда,
  // куда рванул; в паре остаётся q′ — того же цвета, другого аромата (u ↔ d, как при вымерзании). Цвет, заряд
  // и барионное число сохраняются; ✦ не даёт (иначе ферма мезонов), ★ — за первый
  /** @param {any} H */
  yank(H) {
    const A = H.m[H.hq], B = H.m[1 - H.hq], fl = A.fl === 'u' ? 'd' : 'u', [ax, ay] = /** @type {number[]} */ (H.yk);
    const d = Math.hypot(ax - B.x, ay - B.y) || 1, ux = (ax - B.x) / d, uy = (ay - B.y) / d, mx = (ax + B.x) / 2, my = (ay + B.y) / 2, bx = B.x, by = B.y;
    this.unhold(H); H.dead = true; this.st.yank++; this.Q0 += 2;
    const m = this.mk([{ col: A.col, fl: A.fl, anti: false, w: A.w }, { col: A.col, fl, anti: true, w: A.w }], ax, ay, ux * 4, uy * 4);
    m.age = 9; m.mine = H.mine; m.byHand = true; m.src = 'hand';
    const p = this.mk([{ col: B.col, fl: B.fl, anti: false, paid: B.paid, saved: B.saved, w: B.w, own: B.own }, { col: A.col, fl, anti: false, paid: A.paid, saved: A.saved, w: A.w, own: A.own }], bx + ux * PAIR_L / 2, by + uy * PAIR_L / 2);
    p.age = 9; p.mine = H.mine; p.byHand = H.byHand; p.hc = H.hc; p.rot = Math.atan2(-ux, uy); p.nb = .5; this.place(p);
    fxFlash(mx, my, .8, GOLD, .45); fxRing(mx, my, .3, GOLD, 1.6, .55); Sfx.play('pop');
    fxRing(ax, ay, .3, PI_C[m.pk], 1.8, .6);
    this.zoo('meson', ax, ay);
    this.float(mx, my - .6, `разрыв струны: ${A.fl} ушёл в ${HSYM[m.pk]}, в паре ${fl}`, GOLD, 14);
    this.spot(p, 'Разрыв струны', `рывок рвёт струну: из вакуума пара ${fl} ${fl}̄.\nТвой ${A.fl} ушёл мезоном ${HSYM[m.pk]}, а в паре теперь ${fl}:\nцвет тот же, аромат другой`);
  },
  launch(b, vx, vy) {
    b.held = false; b.vx = vx; b.vy = vy; b.by = null;
    const v = Math.hypot(vx, vy);
    if (v > .5) { b.fly = this.flyT(v); b.thrown = 'hand'; this.learn.throw = true; }
  },
  flyT(v) { return clamp(Q_REACH / Math.max(v, 1e-6), Q_FLY, 3); },
  // путь броска (цели дрейфуют по прямой) и вердикт у первой встречной; мимо и за край — вымерзнет
  // нуклоном — удар: путь шара до первого встречного, потом пунктир — куда покатится сбитое и во что попадёт
  predict(b, vx, vy) {
    const R = this.hotR(), C = this.C, cold = (/** @type {number} */ x, /** @type {number} */ y) => !this.warm() && Math.hypot(x - C.x, y - C.y) > R;
    const cue = isNuc(b), s = this.sim(b, b.x, b.y, vx, vy, 0, [b], cue);
    if (!s.q) {
      const out = !cue && cold(s.x, s.y);
      return { pts: s.pts, x: s.x, y: s.y, label: out ? 'мимо, в холод: вымерзнет' : 'мимо', c: out ? Q_ICE : [200, 205, 225] };
    }
    const q = s.q;
    if (!cue) { const j = this.judge(b, q); return { pts: s.pts, x: s.qx, y: s.qy, label: j.label, c: j.c, hit: true }; }
    const v = this.impulse(s.x, s.y, s.vx, s.vy, b.m.length, s.qx, s.qy, q.vx, q.vy, q.m.length);
    if (!v) return { pts: s.pts, x: s.qx, y: s.qy, label: 'вскользь', c: [200, 205, 225], hit: true };
    if (q.kind === 'pair' && !cold(s.qx, s.qy) && this.hitV({ x: s.x, y: s.y, vx: s.vx, vy: s.vy }, { x: s.qx, y: s.qy, vx: q.vx, vy: q.vy }) >= SPLIT_V) return { pts: s.pts, x: s.qx, y: s.qy, label: 'разобьёт пару', c: [235, 235, 245], hit: true };
    const white = isWhite(q), k = this.knock(q, s.qx, s.qy, v[2], v[3], s.t, b), s2 = this.sim(q, s.qx, s.qy, k[0], k[1], s.t, [b, q], isNuc(q));
    let label = `толкнёт ${this.symOf(q)}`, c = [235, 235, 245];
    if (s2.q && !white) { const j = this.judge(q, s2.q); label = (j.ok ? 'карамболь ' : 'собьёт, но ') + j.label; c = j.ok ? GOLD : j.c; }
    else if (!white && cold(s2.x, s2.y)) { label = 'собьёт в холод: вымерзнет'; c = Q_ICE; }
    else if (!white) { label = cold(s.qx, s.qy) ? 'вернёт в тепло' : 'толкнёт мимо'; c = cold(s.qx, s.qy) ? Q_OK : [200, 205, 225]; }
    return { pts: s.pts, x: s.qx, y: s.qy, label, c, hit: true, then: s2.pts, c2: c };
  },
  // полёт тела (другие дрейфуют по прямой) до первого встречного; шар отскакивает от края горячего диска
  sim(who, x, y, vx, vy, t0, skip, cush) {
    const p = { x, y, vx, vy, rad: who.rad }, pts = [[x, y]], dt = 1 / 60, R = this.wallR(), N = Math.round(this.flyT(Math.hypot(vx, vy)) * 60);
    // сбитое шаром цветное летит мимо чужих: только к подходящему (урок 149)
    const pass = !isWhite(who), others = this.o.filter(q => !skip.includes(q) && !q.dead && !q.held && q.age > .3 && (!pass || this.judge(who, q).ok));
    for (let n = 1; n <= N; n++) {
      if (cush) this.cushion(p, R);
      p.x += p.vx * dt; p.y += p.vy * dt;
      const t = t0 + n * dt;
      if (n % 4 === 0) pts.push([p.x, p.y]);
      for (const q of others) {
        const qx = q.x + q.vx * t, qy = q.y + q.vy * t;
        if (Math.hypot(qx - p.x, qy - p.y) < (who.rad + q.rad) * .85) { pts.push([p.x, p.y]); return { pts, x: p.x, y: p.y, vx: p.vx, vy: p.vy, t, q, qx, qy }; }
      }
    }
    pts.push([p.x, p.y]);
    return { pts, x: p.x, y: p.y, vx: p.vx, vy: p.vy, t: t0 + N * dt, q: null, qx: 0, qy: 0 };
  },
  // куда полетит сбитое шаром цветное: к ближайшему подходящему, из холода без него — к центру. [vx, vy, цель]
  /** @param {any} b @param {number} x @param {number} y @param {number} vx @param {number} vy @param {number} t @param {any} ball @returns {[number, number, any]} */
  knock(b, x, y, vx, vy, t, ball) {
    const s = Math.hypot(vx, vy); if (isWhite(b) || s < 1e-6) return [vx, vy, null];
    const cold = !this.warm() && Math.hypot(x - this.C.x, y - this.C.y) > this.hotR() + b.rad * .3, v = cold ? Math.max(s, KN_V) : s;
    let best = null, bd = KN_R;
    for (const o of this.o) {
      if (o === b || o === ball || o.dead || o.held || o.age < .3 || o.fly > 0 || isWhite(o) || this.inCold(o) || !this.judge(b, o).ok) continue;
      const dx = o.x + o.vx * t - x, dy = o.y + o.vy * t - y, d = Math.hypot(dx, dy); if (d >= bd) continue;
      if (!cold && Math.acos(clamp((dx * vx + dy * vy) / (d * s || 1), -1, 1)) > KN_A) continue;
      bd = d; best = o;
    }
    if (!best && !cold) return [vx, vy, null];
    const tx = best ? best.x + best.vx * t : this.C.x, ty = best ? best.y + best.vy * t : this.C.y, L = Math.hypot(tx - x, ty - y) || 1;
    return [(tx - x) / L * v, (ty - y) / L * v, best];
  },
  // борт шара — за холодом, а не край горячего диска: за краем и нужно достать (урок 149)
  wallR() { return Math.max(this.hotR(), Q_R0) + Q_WALL; },
  // борт: брошенный шар отражается внутрь (кто начал полёт далеко за бортом — летит свободно)
  cushion(p, R) {
    const dx = p.x - this.C.x, dy = p.y - this.C.y, d = Math.hypot(dx, dy) || 1e-6, nx = dx / d, ny = dy / d, vn = p.vx * nx + p.vy * ny;
    if (d > R - p.rad && d < R + 1 && vn > 0) { p.vx -= 2 * vn * nx; p.vy -= 2 * vn * ny; return true; }
    return false;
  },
  // скорость сближения вдоль линии центров
  hitV(a, b) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6; return ((a.vx - b.vx) * dx + (a.vy - b.vy) * dy) / d; },
  // шар разбил пару: два кварка разлетаются в стороны от удара — их снова можно сложить по-другому
  split(b, vx, vy) {
    b.dead = true; this.st.split++; this.st.strikes++;
    const s = Math.hypot(vx, vy) || 1, px = -vy / s, py = vx / s;
    b.m.forEach((q, i) => { const k = i ? 1 : -1, o = this.mk([{ col: q.col, fl: q.fl, anti: q.anti, paid: q.paid, saved: q.saved, w: q.w, own: q.own }], q.x, q.y, vx * .5 + px * k * 2.5, vy * .5 + py * k * 2.5); o.age = 9; o.mine = b.mine; o.nb = .6; });
    fxRing(b.x, b.y, .2, [255, 255, 255], 1.6, .5); Sfx.play('pop');
    this.float(b.x, b.y - .7, 'пара разбита', [235, 235, 245], 13);
  },
  // упругий удар двух тел (масса — число кварков): новые скорости обоих или null, если расходятся
  impulse(ax, ay, avx, avy, ma, bx, by, bvx, bvy, mb) {
    const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1e-6, nx = dx / d, ny = dy / d, vn = (avx - bvx) * nx + (avy - bvy) * ny;
    if (vn <= 0) return null;
    const J = (1 + Q_REST) * vn / (1 / ma + 1 / mb);
    let cx = bvx + J / mb * nx, cy = bvy + J / mb * ny; const s = Math.hypot(cx, cy);
    if (s > Q_VMAX) { cx *= Q_VMAX / s; cy *= Q_VMAX / s; }
    return [avx - J / ma * nx, avy - J / ma * ny, cx, cy];
  },
  // шар попал: сбитое летит дальше само (src 'cue' — твой удар); спасённое из холода — в зачёт
  strike(a, b) {
    const v = this.impulse(a.x, a.y, a.vx, a.vy, a.m.length, b.x, b.y, b.vx, b.vy, b.m.length);
    if (!v) return false;
    if (b.kind === 'pair' && !this.inCold(b) && this.hitV(a, b) >= SPLIT_V) { // разбил пару (в холоде — спасает целой) — тоже удар по цветному: шаг «Холода» («Адроны» №5)
      [a.vx, a.vy] = v; this.split(b, v[2], v[3]); Tips.did('quarks:cue'); if (a.thrown === 'hand') this.st.cueQ++; return true;
    }
    [a.vx, a.vy, b.vx, b.vy] = v;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, over = (a.rad + b.rad) * .85 - d;
    if (over > 0) { b.x += dx / d * over; b.y += dy / d * over; }
    const s = Math.hypot(b.vx, b.vy);
    if (s > .5 || (!isWhite(b) && this.inCold(b))) {
      const [kx, ky, to] = this.knock(b, b.x, b.y, b.vx || 1e-3, b.vy, 0, a); b.vx = kx; b.vy = ky; b.home = to;
      b.fly = this.flyT(Math.hypot(kx, ky)); b.thrown = 'cue'; b.nb = 0; b.by = a;
      if (!isWhite(b) && this.inCold(b)) b.rescue = true;
    }
    this.st.strikes++; Tips.did("quarks:cue"); if (!isWhite(b) && a.thrown === 'hand') this.st.cueQ++; // шаг главы «Холод»: шаром — по цветному
    fxRing((a.x + b.x) / 2, (a.y + b.y) / 2, .15, [255, 255, 255], 1.2, .4); Sfx.play('pop');
    return true;
  },

  // ---------- реакции ----------
  bounce(a, b, txt, c = Q_NO) {
    const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    for (const [o, s] of [[a, -1], [b, 1]]) { if (isWhite(o) && o !== a) { o.vx += s * dx / d * .6; o.vy += s * dy / d * .6; continue; } o.vx = s * dx / d * 1.8; o.vy = s * dy / d * 1.8; o.fly = 0; o.thrown = null; o.nb = .8; }
    fxRing(x, y, .2, c, 1, .45);
    if (txt) this.float(x, y, txt, c, 13);
  },
  // a врезался в b; src — 'hand' (рукой: струна или рогатка), 'cue' (сбит твоим нуклоном — тоже твой), 'auto' (Вселенная) или null.
  // Сложилось — новое тело, иначе false
  collide(a, b, src) {
    const carom = src === 'cue'; if (carom) src = 'hand';
    const j = this.judge(a, b), hand = src === 'hand';
    if (!j.ok) {
      this.bounce(a, b, hand ? j.label : '');
      if (hand) { this.st.bounce++; this.finMiss(a); if (j.why === 'same') this.once('same', 'Одинаковые цвета не складываются: нужны красный, зелёный и синий'); }
      return false;
    }
    // paid — кварк уже был в оплаченной паре, saved — уже спасён за ✦: «сложил → разбил нуклоном → сложил» ✦ не печатает
    const o = this.mk([...b.m, ...a.m].map(q => ({ col: q.col, fl: q.fl, anti: q.anti, paid: q.paid, saved: q.saved, w: q.w, own: q.own })), (a.x + b.x) / 2, (a.y + b.y) / 2, (a.vx + b.vx) / 4, (a.vy + b.vy) / 4);
    o.age = 9; o.nb = .5; o.rot = b.rot; o.mine = a.mine || b.mine || hand; o.byHand = hand || a.byHand || b.byHand;
    o.hc = hand ? this.chap : Math.max(a.hc ?? -1, b.hc ?? -1); // глава последней работы руками: пара из «Антицвета» + закон на экзамене — не «своя» (REVIEW_FABLE_5, «Адроны» №1)
    o.cold = Math.min(a.cold, b.cold); o.src = src;
    a.dead = b.dead = true; this.place(o);
    fxFlash(o.x, o.y, .7, isWhite(o) ? [255, 255, 255] : j.c, .35);
    if (hand) Sfx.play('segment');
    const fresh = o.kind !== 'pair' || !o.m.some(q => q.paid); // белое — всегда в первый раз (его не разбить)
    if (carom) { this.st.carom++; if (fresh) this.kn += 4; this.float(o.x, o.y - 1.1, fresh ? 'карамболь +4 ✦' : 'карамболь', GOLD, 15); fxRing(o.x, o.y, .3, GOLD, 2, .7); }
    if (o.kind === 'pair') {
      this.zoo('qq', o.x, o.y);
      // в финале пара не платит: счёт финала — только белое (урок 125: пары «Серии» и Δ «Заказа» были фермой ✦)
      const pay = hand && fresh && !this.finAct();
      if (hand) { if (pay) { this.kn += 2; for (const q of o.m) q.paid = true; } this.float(o.x, o.y - .5, `пара: ждёт ${Q_COLN[this.missing(o)[0]]}${pay ? ' +2 ✦' : ''}`, j.c, 13); this.spot(o, 'Пара: ещё не белое', 'два цвета из трёх. Пустой кружок: нужный третий'); }
    }
    else this.onWhite(o, src, hand && a.kind === 'pair');
    if (carom && !isWhite(o) && !this.warm() && this.inCold(o)) { // пара карамболя сложилась за краем: шар несёт её в тепло, а не оставляет вымерзать (урок 154)
      const [kx, ky, to] = this.knock(o, o.x, o.y, 1e-3, 0, 0, null); o.vx = kx; o.vy = ky; o.home = to; o.fly = this.flyT(Math.hypot(kx, ky)); o.thrown = 'cue'; o.rescue = true; o.nb = 0;
    }
    if (hand) Tips.did('quarks:sling'); // сложил рукой — показ «как» гаснет по делу
    return o;
  },
  // родилось белое: барион — нуклон (или Δ, гиперон — скоро станет нуклоном), мезон — вспыхнет
  onWhite(o, src, pairThrow = false) {
    const hand = src === 'hand', conf = this.rs.conf && !Uni.off(this, 'conf');
    fxRing(o.x, o.y, .4, [255, 255, 255], 2.4, .9);
    if (o.kind === 'meson') {
      this.zoo('meson', o.x, o.y);
      if (hand) { this.st.mesons++; Tips.did('quarks:anti'); this.kn += 4; this.float(o.x, o.y - .4, `${HSYM[o.pk]} белый +4 ✦`, PI_C[o.pk], 15); this.spot(o, 'Мезон', 'цвет и антицвет: тоже белое, но живёт миг. Для ядер мезон не годится'); }
      else if (onScreen(...W2S(o.x, o.y), 0)) this.float(o.x, o.y - .4, HSYM[o.pk], PI_C[o.pk], 12);
      return;
    }
    if (hand && pairThrow) this.st.pairThrow++;
    if (hand && this.finAct()) { o.fin = true; o.gone = FIN_GONE; this.finScore(o); } // белое финала: в счёт и уходит
    if (o.kind === 'delta') { this.zoo('delta', o.x, o.y); if (hand) { this.st.delta++; if (this.chap >= CH_GOAL) this.st.deltaG++; this.float(o.x, o.y - .5, `${this.symOf(o)}: распадётся`, [255, 200, 130], 14); this.spot(o, 'Δ: тяжёлый барион', 'три одинаковых аромата: распадается в нуклон и пион, такой нуклон дешевле'); } return; }
    if (o.kind === 'hyp') {
      this.zoo(o.top === 's' ? this.hypOf(o.m).hk : o.top === 'c' ? 'lamc' : 'lamb', o.x, o.y); if (o.top === 'b') o.hadB = true;
      if (hand && !o.fin) { this.st.hyp++; this.kn += 6; this.float(o.x, o.y - .5, `${o.sym} +6 ✦`, HYP_C[o.top], 15); this.once('hyp', `${o.sym}: гиперон с тяжёлым кварком. Распадаясь, кварк легчает и выпускает пион, в конце выходит нуклон`); }
      return;
    }
    this.nucleon(o, src);
  },
  // нуклон готов: твой — +10 ✦, Вселенной — в строку закона
  nucleon(o, src) {
    const hand = src === 'hand' || o.byHand, conf = this.rs.conf && !Uni.off(this, 'conf');
    this.made[o.kind]++; if (!o.fromD && !o.fromH) this.pure[o.kind]++;
    const pts = o.fin ? 0 : o.fromD ? DELTA_PTS : 10; // белое финала платит счётом финала
    if (src === 'hand' && o.hc === undefined) o.hc = this.chap; // «свои» экзамена — где руки работали с главы 15 (ownN); hc ставит collide
    if (hand) { this.handN++; Tips.did('quarks:pair'); this.kn += pts; this.learn.bar = true; if (this.handN === 1) this.spot(o, 'Белое!', 'три цвета вместе: бесцветное ядрышко. Белое переживёт остывание'); }
    else if (conf) { this.autoN++; Uni.pay(this, 'conf', 3); }
    this.zoo(o.kind, o.x, o.y - .5);
    if (hand && !o.fin) this.float(o.x, o.y, `${HSYM[o.kind]} белый +${pts} ✦`, GOLD, 16);
    else if (onScreen(...W2S(o.x, o.y), 0)) this.float(o.x, o.y, `${HSYM[o.kind]}${conf ? ' +3 ✦' : ''}`, [200, 220, 240], 12);
  },
  // новое в «зоопарке» адронов: в кодекс; гипероны — ещё и ✦
  zoo(k, x, y) {
    const key = 'h:' + k; if (Codex.has(key)) return false;
    Codex.note(key);
    const [sym, name] = HADRON[k], pts = HYP_ZOO[k] || 0;
    this.kn += pts;
    this.float(x, y - .6, `${sym} ${name}: в кодексе${pts ? ` +${pts} ✦` : ''}`, pts ? GOLD : [200, 230, 255], pts ? 16 : 13);
    Sfx.play('fresh');
    return true;
  },
  // пион из распада — только след: летит и гаснет (вещество не уносит)
  emitPion(x, y, pk) { const a = Math.random() * TAU; this.pi.push({ x, y, vx: Math.cos(a) * 5, vy: Math.sin(a) * 5, t: 0, pk }); },
  // Δ: Δ⁺⁺ (uuu) → p⁺ + π⁺, Δ⁻ (ddd) → n⁰ + π⁻
  decayDelta(o) {
    const up = o.dq === '++';
    pick(o.m).fl = up ? 'd' : 'u';
    this.classify(o); o.fromD = true; this.emitPion(o.x, o.y, up ? 'pi+' : 'pi-');
    fxRing(o.x, o.y, .4, [255, 200, 120], 2.4, .6); Sfx.play('throw');
    this.float(o.x, o.y + .5, `Δ${up ? '⁺⁺ → p⁺ + π⁺' : '⁻ → n⁰ + π⁻'}`, [255, 200, 130], 13);
    this.nucleon(o, o.byHand ? 'hand' : o.src);
  },
  // Слабый распад гиперона: самый тяжёлый кварк → легче (b → c, c → s, s → u; у uus — s → d, иначе вышла бы Δ⁺⁺)
  // шаг распада: самый тяжёлый кварк и во что он станет
  /** @param {any[]} m @returns {[any, string]} */
  hypStep(m) {
    const x = m.reduce((b, q) => (HEAVY[q.fl] || 0) > (HEAVY[b.fl] || 0) ? q : b), from = x.fl;
    return [x, from === 'b' ? 'c' : from === 'c' ? 's' : m.filter(q => q !== x).every(q => q.fl === 'u') ? 'd' : 'u'];
  },
  // каким нуклоном кончится Δ или гиперон (те же распады, без побочных эффектов): 'p' или 'n'
  fate(o) {
    if (o.kind === 'delta') return o.dq === '++' ? 'p' : 'n';
    const m = o.m.map(q => ({ fl: q.fl }));
    for (let i = 0; i < 9 && this.hypOf(m); i++) { const [x, to] = this.hypStep(m); x.fl = to; }
    return m.filter(q => q.fl === 'u').length >= 2 ? 'p' : 'n';
  },
  decayHyp(o) {
    const [x, to] = this.hypStep(o.m), from = x.fl;
    const dq = (QCH[from] - QCH[to]) / 3, was = o.sym;
    x.fl = to;
    const k = this.classify(o), pk = dq > 0 ? 'pi+' : dq < 0 ? 'pi-' : 'pi0';
    this.emitPion(o.x, o.y, pk);
    if (k.kind === 'hyp') this.zoo(k.hk, o.x, o.y);
    fxRing(o.x, o.y, .4, HYP_C[from], 2.2, .6);
    if (o.byHand || onScreen(...W2S(o.x, o.y), 0)) this.float(o.x, o.y + .5, `${was} → ${this.symOf(o)} + ${HSYM[pk]}`, HYP_C[from], o.byHand ? 14 : 12);
    if (isNuc(o)) {
      o.fromH = true;
      if (o.byHand) { this.st.hypN++; if (o.hadB) { this.st.bCasc++; this.once('bcasc', `Каскад b → c → s → ${to}: три слабых распада подряд, кварк трижды стал легче, и вышел нуклон`); } }
      this.nucleon(o, o.byHand ? 'hand' : o.src);
    }
  },
  // Цветное в холоде: струна рвётся, рождаются пионы — кварки потеряны
  // Вымерзание — разрыв струны: из вакуума пара q′ q̄′. Кварк q берёт q̄′ и уходит мезоном (u d̄ — π⁺, d ū — π⁻;
  // тяжёлый — каоном, рисуется как π⁰); пара qq берёт q′ третьего цвета и уходит барионом. Второй из вакуумной пары
  // остаётся: у кварка — кварк того же цвета (u ↔ d), у пары — антикварк, чей антицвет — недостающий цвет.
  // Так цвет, заряд и барионное число сохраняются, а не «один кварк → один пион». all — плазма остыла вся: адронизуется всё.
  freeze(o, all = false) {
    o.dead = true;
    const n = o.m.length; this.st.frozen += n; if (o.mine) this.st.frozenMine += n;
    const left = [];
    if (n === 1) {
      const q = o.m[0], up = q.fl === 'u', light = up || q.fl === 'd';
      this.emitPion(o.x, o.y, !light ? 'pi0' : up !== q.anti ? 'pi+' : 'pi-');
      left.push({ col: q.col, fl: up ? 'd' : 'u', anti: q.anti });
    } else {
      const miss = [0, 1, 2].find(c => !o.m.some(q => q.col === c)) ?? 0;
      left.push({ col: miss, fl: Math.random() < U_SHARE ? 'u' : 'd', anti: true });
    }
    fxFlash(o.x, o.y, .9, Q_ICE, .45); fxRing(o.x, o.y, .3, Q_ICE, 1.6, .6); Sfx.play('fizzle');
    const C = this.C, d = Math.hypot(o.x - C.x, o.y - C.y) || 1, ux = (C.x - o.x) / d, uy = (C.y - o.y) / d;
    // струна к теплу рвётся: золотая вспышка там, где из вакуума родилась пара
    if (!all) { const r = Math.max(0, d - Math.min(this.hotR(), d)) / 2; fxFlash(o.x + ux * r, o.y + uy * r, .7, GOLD, .4); }
    if (!all) for (const q of left) { // второй из вакуумной пары — внутрь, к теплу
      const b = this.mk([q], o.x + ux * 1.2, o.y + uy * 1.2, ux * 1.6, uy * 1.6); b.age = .3; this.Q0 += 1;
    }
    const sym = (/** @type {{fl: string, anti: boolean}} */ q) => q.fl + (q.anti ? '̄' : '');
    if (o.mine || onScreen(...W2S(o.x, o.y), 0)) this.float(o.x, o.y, all ? (n === 1 ? 'ушёл в мезон' : 'ушла в барион') : n === 1 ? `ушёл в мезон · в плазме остался ${sym(left[0])}` : `пара ушла в барион · остался ${sym(left[0])}`, Q_ICE, o.mine ? 14 : 12);
    this.once('freeze', 'За краем плазмы струна рвётся: из вакуума рождается пара. Кварк уходит в мезоне (пара в барионе), а второй, того же цвета, остаётся в плазме. Кварк потерян, цвет нет');
  },

  // ---------- Вселенная бросает сама («Конфайнмент») ----------
  // запас на экзамене: «свои» считаются с главы 15, и закон, собирая соседей, съедал материал — медленному игроку не
  // из чего было сложить свои 5 (бот: нуклон раз в 15 с — провал при 150 ✦). Закон не бросает, пока по какому-то цвету
  // в тёплом диске кварков не больше, чем тебе ещё сложить своих (как SYN_TOP «Ядер» и REC_TOP «Атомов»: часть — тебе)
  reserve() {
    if (this.chap < CH_GOAL) return false;
    let need = OWN_N - this.ownN(); const cc = [0, 0, 0];
    for (const o of this.o) {
      if (o.dead) continue;
      if ((o.kind === 'delta' || o.kind === 'hyp') && o.byHand) need--; // твой Δ или гиперон станет твоим нуклоном
      else if ((o.kind === 'q' || o.kind === 'pair') && !this.inCold(o)) for (const q of o.m) if (!q.anti && !HEAVY[q.fl]) cc[q.col]++;
    }
    return need > 0 && Math.min(...cc) <= need;
  },
  // выбирает ближнюю пару, из которой выйдет пара или нуклон (не Δ, без тяжёлых и антикварков), и бросает к ней
  autoThrow(dt) {
    if (!this.rs.conf || Uni.off(this, 'conf') || this.doneAt !== null || G.prev || (this.autoCd -= dt) > 0) return;
    this.autoCd = AUTO_CD;
    if (this.reserve()) { this.once('reserve', 'Закон оставил кварки на твои нуклоны. Ещё: «Приток плазмы»'); return; }
    const R = this.hotR(), f = this.o.filter(o => !o.dead && !o.held && !(o.fly > 0) && o.age > 1 && o.nb <= 0 && (o.kind === 'q' || o.kind === 'pair') &&
      !o.m.some(q => HEAVY[q.fl]) && Math.hypot(o.x - this.C.x, o.y - this.C.y) < R - .3);
    const { n } = this.liveNP(), wantN = n < GOAL_NN + 1;
    let best = null, bs = -Infinity;
    for (const a of f) for (const b of f) {
      if (a === b || a.m.length > b.m.length) continue; // бросают меньшее в большее
      const d = Math.hypot(a.x - b.x, a.y - b.y); if (d > 3.5) continue;
      const j = this.judge(a, b); if (!j.ok || j.kind === 'delta') continue;
      const s = (j.kind === 'pair' ? 0 : 6) + (j.kind === 'n' && wantN ? 3 : 0) - d + Math.random() * .5;
      if (s > bs) { bs = s; best = [a, b, d]; }
    }
    if (!best) return;
    const [a, b, d] = best, v = clamp(d * 2.2, 3, 8), t = d / v;
    const tx = b.x + b.vx * t - a.x, ty = b.y + b.vy * t - a.y, L = Math.hypot(tx, ty) || 1;
    a.vx = tx / L * v; a.vy = ty / L * v; a.fly = t + .5; a.thrown = 'auto';
  },

  // ---------- шаг ----------
  hotR() { return Q_R0 * Math.sqrt(clamp(1 - this.cool / this.coolT, 0, 1)); },
  // цветное за краем горячего диска — в холоде: мёрзнет, рукой его не взять (только сбить шаром)
  inCold(o) { return !this.warm() && Math.hypot(o.x - this.C.x, o.y - this.C.y) > this.hotR() + o.rad * .3; },
  update(dt, act) {
    const live = act && G.started, run = live && !G.prev && this.doneAt === null;
    this.t += dt;
    if (live) {
      this.banner += dt;
      if (this.doneAt === null && !G.prev) this.clock += dt;
      const was = this.sl.was; this.sl.update();
      if (!was && this.sl.pan && !G.prev && this.doneAt === null) this.coldTap(); // нажал мимо тела
      if (this.heatMsg && !this.warm() && this.cool > 2.5 && !G.prev) { msg(this.heatMsg); this.heatMsg = null; } // чем «Частицы» отозвались здесь — когда плазма начала остывать
      P.vx = P.vy = 0;
    }
    if (run && !this.warm()) this.cool += dt; // остывает — с главы «Холод»
    for (const f of this.floats) f.t += dt;
    this.floats = this.floats.filter(f => f.t < 1.6);
    for (const p of this.pi) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    this.pi = this.pi.filter(p => p.t < 1.4);
    for (const p of this.away) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    this.away = this.away.filter(p => p.t < .9);
    if (this.waveFx && (this.waveFx.t += dt) > 1.2) this.waveFx = null;
    const R = this.hotR(), C = this.C, warm = this.warm();
    for (const o of this.o) {
      if (o.dead) continue;
      o.age += dt; o.nb -= dt; if (!o.held) o.rot += dt * (isWhite(o) ? .8 : .4);
      if (isWhite(o) && o.sq < 1) o.sq = Math.min(1, o.sq + dt / SQ_T);
      if (o.tr) { if (o.age < 3.5) { o.tr.push([o.x, o.y]); if (o.tr.length > 40) o.tr.shift(); } else o.tr = null; }
      if (o.held && o.goal) { // ведомое: идёт к пальцу (пара — медленнее; держишь её кварк — к пальцу тянется он)
        let [gx, gy] = o.goal;
        if (o.hq >= 0 && o.yk) { const q = o.m[o.hq], c = Math.cos(o.rot), s = Math.sin(o.rot); gx = o.yk[0] - (q.lx * c - q.ly * s); gy = o.yk[1] - (q.lx * s + q.ly * c); }
        const dx = gx - o.x, dy = gy - o.y, d = Math.hypot(dx, dy), v = Math.min(o.m.length > 1 ? PAIR_V : LEAD_V, d * LEAD_K);
        o.vx = d > 1e-6 ? dx / d * v : 0; o.vy = d > 1e-6 ? dy / d * v : 0;
        o.x += o.vx * dt; o.y += o.vy * dt;
      }
      else if (!o.held) {
        if (o.fly > 0) {
          if (o.home) { // сбитый шаром ведёт себя к подходящему: цель дрейфует
            const h = o.home, s = Math.hypot(o.vx, o.vy), dx = h.x - o.x, dy = h.y - o.y, d = Math.hypot(dx, dy) || 1e-6;
            if (o.thrown !== 'cue' || h.dead || h.held || this.inCold(h)) o.home = null; else { o.vx = dx / d * s; o.vy = dy / d * s; }
          }
          if (isNuc(o) && this.cushion(o, this.wallR())) { this.st.bank++; fxRing(o.x, o.y, .15, [255, 235, 200], 1, .35); }
          if ((o.fly -= dt) <= 0) { o.thrown = null; o.by = null; } // долетел ни во что (рогаткой бросают только нуклон)
        }
        else {
          const j = .35 * Math.sqrt(dt); o.vx += randn() * j; o.vy += randn() * j; // тепловое дрожание
          const k = Math.exp(-dt * 1.4); o.vx *= k; o.vy *= k;
          // у края горячего диска плазма тянет внутрь (кто не брошен прочь — остаётся в тепле)
          // белое держится в диске; цветное край не втягивает — остывание само отнимает тех, кто у края
          const dx = o.x - C.x, dy = o.y - C.y, d = Math.hypot(dx, dy) || 1e-6, w = isWhite(o) || warm, edge = d - (w ? Q_R0 - .6 : R - .3);
          // белое плазма держит у края; цветное — лишь слабо, от теплового дрейфа: брошенное и сбитое мимо уходит в холод
          if (edge > 0 && (w || d < R + .1)) { const f = Math.min(w ? 4 : 1.2, (w ? 2.2 : 1.5) * edge) * dt; o.vx -= dx / d * f; o.vy -= dy / d * f; }
        }
        const s = Math.hypot(o.vx, o.vy); if (s > 30) { o.vx *= 30 / s; o.vy *= 30 / s; }
        o.x += o.vx * dt; o.y += o.vy * dt;
      }
      this.place(o);
    }
    if (act && !G.prev) {
      // брошенное — во что попало
      for (const o of this.o) {
        if (o.dead || !o.thrown) continue;
        for (const q of this.o) {
          if (q === o || q === o.by || q.dead || q.held || q.age < .3) continue;
          if (Math.hypot(q.x - o.x, q.y - o.y) >= (o.rad + q.rad) * .85) continue;
          if (isNuc(o)) { if (this.strike(o, q)) break; continue; } // нуклон — шар: бьёт, не слипается
          if (o.thrown === 'cue' && !this.judge(o, q).ok) continue; // сбитое — мимо чужих (урок 149)
          this.collide(o, q, o.thrown); break;
        }
      }
      const H = this.sl.held;
      if (H && !H.dead && H.held && this.lead(H) && this.doneAt === null) this.leadStep(H, dt);
      this.reelStep(dt);
      this.passive();
      if (this.doneAt === null) {
        if (this.antiIn && this.st.mesons < MESON_N && !this.o.some(o => !o.dead && o.m.some(q => q.anti)) && (this.vacCd -= dt) <= 0) this.vacPair();
        // цветное за краем горячего диска мёрзнет
        for (const o of this.o) {
          if (o.dead || isWhite(o) || o.age < .3) continue;
          if (o.held) { // край ушёл из-под руки: в холоде цветное не удержать
            if (this.inCold(o)) { this.unhold(o); this.float(o.x, o.y - .7, 'в холоде рукой не удержать', Q_ICE, 13); }
            continue;
          }
          if (this.inCold(o)) { if (!o.cold) this.spot(o, 'Холод', 'за краем плазмы цветное вымерзает за секунды. Рукой не взять.\nБрось в него готовый нуклон: кварк отскочит в тепло\nи сам найдёт подходящий цвет'); if ((o.cold += dt) > FREEZE_T) this.freeze(o); }
          else {
            o.cold = Math.max(0, o.cold - dt * 2);
            if (o.rescue) { // спасённое платит раз на кварк: «выбил за край — вернул шаром» не ферма
              o.rescue = false; this.st.saved++; const nw = !o.m.some(q => q.saved);
              if (nw) { this.kn += SAVE_PAY; for (const q of o.m) q.saved = true; }
              this.float(o.x, o.y - .6, nw ? `спасён +${SAVE_PAY} ✦` : 'спасён', Q_OK, 13);
            }
          }
        }
        this.autoThrow(dt);
      }
      // белое финала уходит в счёт: кварки плазмы из него вернутся в конце финала
      for (const o of this.o) if (!o.dead && o.gone !== undefined && (o.gone -= dt) <= 0) this.finGone(o);
      // нестабильное белое: Δ и гипероны распадаются в нуклоны, пионы вспыхивают
      for (const o of this.o) {
        if (o.dead || !(o.kind === 'delta' || o.kind === 'hyp' || o.kind === 'meson') || (o.t -= dt) > 0) continue;
        if (o.kind === 'delta') this.decayDelta(o);
        else if (o.kind === 'hyp') this.decayHyp(o);
        else {
          o.dead = true; this.goneWhite += 2;
          fxFlash(o.x, o.y, 1.1, PI_C[o.pk], .5); fxRing(o.x, o.y, .3, PI_C[o.pk], 2.2, .6); Sfx.play('pop');
          if (onScreen(...W2S(o.x, o.y), 0)) this.float(o.x, o.y, o.pk === 'pi0' ? 'π⁰ → γγ' : o.pk === 'pi+' ? 'π⁺ → μ⁺ ν' : 'π⁻ → μ⁻ ν̄', [255, 240, 200], 11);
        }
      }
    }
    this.o = this.o.filter(o => !o.dead);
    if (!live) return;
    this.tickChapter();
    if (this.doneAt === null && !G.prev) { this.tickSr(dt); this.tickOr(dt); this.tickFlow(dt); }
    if (this.doneAt === null) {
      this.tickStars(false);
      const goal = this.steps().every(s => s.d) && !this.o.some(o => o.kind === 'delta' || (o.kind === 'hyp' && o.byHand));
      this.stuckT = this.stuck() ? this.stuckT + dt : 0;
      const cold = this.cool >= this.coolT;
      if (goal || cold || this.stuckT > 3) {
        const why = goal || cold ? '' : this.stuckWhy();
        if (!goal) this.failWhy = this.lack(); // в итоге — что не сделано, а не только «время вышло» («Адроны» №5)
        this.doneAt = this.clock; this.endCd = goal ? 1.6 : 2.4; this.sl.held = null; this.failed = !goal; this.reel = null;
        for (const o of this.o) { this.unhold(o); if (o.kind === 'delta') this.decayDelta(o); while (o.kind === 'hyp') this.decayHyp(o); }
        if (cold) for (const o of [...this.o]) if (!isWhite(o)) this.freeze(o, true); // остыло всё — адронизуется всё
        this.o = this.o.filter(o => !o.dead);
        this.tickStars(true);
        this.float(C.x, C.y - 1.5, goal ? 'вещество для ядер готово ✓' : cold ? `плазма остыла: не хватило ${this.failWhy}` : why || 'кварков на нуклоны больше нет', goal ? [140, 235, 170] : [200, 210, 240], 17);
      }
    }
    if (this.endCd > 0 && (this.endCd -= dt) <= 0 && !this.advanced) { this.advanced = true; advance(); }
  },
  // тела не налезают друг на друга (сами не слипаются: белое собирают рогатка и «Конфайнмент»; антикварк гасишь ты)
  passive() {
    const L = this.o;
    for (let i = 0; i < L.length; i++) {
      const a = L[i]; if (a.dead) continue;
      for (let j = i + 1; j < L.length; j++) {
        const b = L[j]; if (b.dead) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, rr = a.rad + b.rad;
        if (d > rr) continue;
        const f = (rr - d) * 3; // мягко расталкиваются
        if (!a.held) { a.x -= dx / d * f * .016; a.y -= dy / d * f * .016; }
        if (!b.held) { b.x += dx / d * f * .016; b.y += dy / d * f * .016; }
      }
    }
  },
  // тупик: цель уже не выполнить из того, что есть (пока на приток хватает ✦ — не тупик)
  stuck() { return !this.warm() && !!this.stuckWhy(); }, // до «Холода» тупика нет: плазма горячая
  // почему тупик ('' — не тупик). Оценка сверху — тупик только наверняка:
  // · нуклонов: живые + Δ и гипероны (станут нуклонами) + барионы из цветного — по самому редкому цвету;
  // · пары без нуклона заперты: две пары не складываются, а разбить их нечем — нужна одиночка недостающего цвета
  //   (или три одиночки трёх цветов: из них барион, а он — шар); пока мезона не было, вакуум ещё родит одиночку;
  // · нейтронов: в n⁰ два d разных цветов (тяжёлый в распаде становится u — нейтрону d не даст; Δ⁺⁺ — только p⁺);
  //   d даёт и холод: одинокий u, что уже мёрзнет, оставит в плазме d своего цвета; пока мезона не было — и вакуум;
  // · своих: твои нуклоны + твои Δ и гипероны + всё, что ещё можно сложить рукой.
  stuckWhy() {
    if (this.shopItems().some(x => x.k === 'gen' && this.bal() >= x.c)) return ''; // хватает ✦ на приток плазмы
    if (!this.rs.conf && this.bal() >= CONF_COST + GEN_C0) return ''; // закон не куплен, а ✦ хватает на него и первый приток («Адроны» №3)
    const np = this.liveNP(), vac = this.st.mesons === 0;
    let n = np.n, own = this.ownN(), pend = 0;
    const cc = [0, 0, 0], dc = [0, 0, 0], one = [0, 0, 0], pairs = [];
    for (const o of this.o) {
      if (o.dead) continue;
      if (o.kind === 'delta' || o.kind === 'hyp') { pend++; if (this.fate(o) === 'n') n++; if (o.byHand) own++; continue; }
      if (isWhite(o)) continue;
      const qs = o.m.filter(q => !q.anti);
      for (const q of qs) { cc[q.col]++; if (q.fl === 'd') dc[q.col]++; }
      if (o.kind === 'q') { one[o.m[0].col]++; if (o.m[0].fl === 'u' && o.cold > 0) dc[o.m[0].col]++; }
      else if (o.kind === 'pair') { pairs.push(o); for (const q of qs) if (q.fl === 'u') dc[q.col]++; } // рывок за u пары оставит в ней d того же цвета (урок 131)
    }
    for (const q of this.finBack) { cc[q.col]++; one[q.col]++; if (q.fl === 'd') dc[q.col]++; } // отошедшее ещё придёт (flow)
    const nuc = np.p + np.n + pend, all = Math.min(...cc);
    const free = nuc > 0 || vac || one.every(k => k > 0) || pairs.some(o => one[this.missing(o)[0]] > 0) || !pairs.length;
    const can = free ? all : 0, D = dc[0] + dc[1] + dc[2];
    if (nuc + can < GOAL_N) return free || nuc + all < GOAL_N ? 'кварков на нуклоны больше нет' : 'кварки заперты в парах, разбить их нечем';
    if (!vac && n + Math.min(can, Math.floor(D / 2), D - Math.max(...dc)) < GOAL_NN) return 'на нейтроны не осталось d-кварков';
    if (own + can < OWN_N) return 'своих нуклонов уже не собрать';
    return '';
  },
  // чего не хватило до цели: «своих 3/5, n⁰ 1/2»
  lack() {
    const np = this.liveNP(), N = np.p + np.n, own = this.ownN(), L = [];
    if (N < GOAL_N) L.push(`нуклонов ${N}/${GOAL_N}`); if (np.n < GOAL_NN) L.push(`n⁰ ${np.n}/${GOAL_NN}`); if (own < OWN_N) L.push(`своих ${own}/${OWN_N}`);
    return L.join(', ') || 'цель не взята';
  },
  liveNP() { let p = 0, n = 0; for (const o of this.o) if (!o.dead) { if (o.kind === 'p') p++; else if (o.kind === 'n') n++; } return { p, n }; },
  // свои нуклоны экзамена — сложенные рукой уже в главе 15 (как mk11 в «Аромате»): нуклоны глав 10–11 белые и не
  // вымерзают, и раньше они закрывали «5 своих» заранее — после «Конфайнмента» цель брал закон без рук (REVIEW_NEON_4 №2)
  ownN() { return this.o.filter(o => !o.dead && isNuc(o) && o.byHand && o.hc >= CH_GOAL).length; },
  // доля белого: кварки в белом сейчас и в погасших пионах — от всего, что было в плазме
  white() { let w = this.goneWhite; for (const o of this.o) if (!o.dead && isWhite(o)) w += o.m.length; return this.Q0 ? clamp(w / this.Q0, 0, 1) : 0; },
  progress() { const { p, n } = this.liveNP(), s = this.steps(); return (s.filter(x => x.d).length + Math.min(1, (p + n) / GOAL_N)) / (s.length + 1); },

  // ---------- закон — в лавке ✦ ----------
  bal() { return Math.floor(this.kn - this.spent); },
  // закон (для задания) и повторяемый «Приток плазмы» — после закона: раньше «Приток» открывался в «Холоде»,
  // и закон сдвигал его с клавиши 1 на 2 («Адроны» №8, REVIEW_DESIGN №4)
  shopItems() {
    if (this.doneAt !== null) return [];
    const it = [];
    if (!this.rs.conf && this.chap >= CH_LAW) it.push({ k: 'conf', ic: '◬', name: 'Конфайнмент', about: 'сборка белого: соседние цвета сливаются в бесцветное', c: CONF_COST, pm: UNI_LVL });
    if (this.rs.conf) it.push({ k: 'gen', ic: '≋', name: 'Приток плазмы', about: `+${GEN_PER} кварков каждого цвета`, c: this.genCost(), opt: true });
    return it;
  },
  genCost() { const k = this.st.gen; return GEN_C0 + k * (k + 4); },
  keyOf(k) { const i = this.shopItems().findIndex(x => x.k === k); return i < 0 ? null : i + 1; },
  buy(i) {
    const it = this.shopItems()[i];
    if (!it || !G.started || G.paused || this.doneAt !== null) return;
    if (this.bal() < it.c) { this.float(this.C.x, this.C.y - 1.5, `нужно ${it.c} ✦`, Q_NO, 13); Sfx.play('fizzle'); noFunds(this.C, it.c, this.bal()); return; }
    if (it.k === 'gen') { this.spent += it.c; this.gen(); return; }
    this.spent += it.c; this.rs[it.k] = 1; this.autoCd = .5; Sfx.play('upgrade'); Uni.learn(this, it.k, it.ic, it.name, UNI_LVL);
    fxRing(this.C.x, this.C.y, 1, GOLD, Q_R0, 1.4);
    this.float(this.C.x, this.C.y - 1.5, `${it.ic} ${it.name}`, GOLD, 16);
    msg('Конфайнмент: соседние цвета сами сводятся в белое');
  },
  // вакуум рождает пару: антикварк и кварк того же цвета — рядом, в горячем диске (шаг «погасить антикварк» всегда выполним)
  vacPair() {
    this.vacCd = VAC_CD; this.st.vac++;
    const c = Math.random() * 3 | 0, fl = Math.random() < .5 ? 'u' : 'd', [x, y] = this.inDisk(.5, this.hotR());
    for (const [anti, s] of [[true, -1], [false, 1]]) this.mk([{ col: c, fl, anti }], x + s * .45, y, s * .6, 0);
    this.Q0 += 2; fxRing(x, y, .2, [255, 240, 220], 1.2, .6); Sfx.play('fresh');
    this.float(x, y - .8, 'вакуум: пара кварк-антикварк', [255, 235, 210], 13);
  },
  // приток плазмы: по GEN_PER кварков каждого цвета вспыхивают по горячему диску (не хватает нейтронов — среди них d)
  gen() {
    const R = this.hotR(), N = GEN_PER * 3;
    for (let k = 0; k < N; k++) {
      const c = k % 3, [x, y] = this.inDisk(.85, R);
      // первым в каждом цвете — d, если нейтронов не хватает
      const fl = k < 3 && this.liveNP().n < GOAL_NN + 1 ? 'd' : Math.random() < U_SHARE ? 'u' : 'd';
      this.mk([{ col: c, fl, anti: false }], x, y, randn() * .3, randn() * .3);
      fxFlash(x, y, .5, QCOL[c], .4);
    }
    this.Q0 += N; this.st.gen++;
    fxRing(this.C.x, this.C.y, .5, [255, 230, 200], R, 1); Sfx.play('fresh');
    this.float(this.C.x, this.C.y - 1.5, `≋ приток плазмы: +${N} кварков`, [255, 225, 190], 15);
    this.once('gen', `Приток плазмы: пришли ${N} кварков, по ${GEN_PER} каждого цвета`);
  },
  renderShop(el) {
    const items = this.shopItems();
    if (!G.started || this.advanced || !items.length) { el.style.display = 'none'; return; }
    const b = this.bal();
    const html = items.map((r, k) => `<button data-i="${k}" data-k="${r.k}" class="res ${r.opt ? 'sec' : 'pri'} ${b >= r.c ? 'ok' : 'no'}" title="${r.name}: ${r.about}">${pmTag(r.pm)}${r.opt ? '' : '<u>для задания</u>'}<span class="k">${k + 1}</span>` +
      `<span class="ic">${r.ic}</span><b>${r.name}</b><i>${r.about}</i><em>${r.c} ✦</em></button>`).join('');
    if (el._h !== html) { el._h = html; el.innerHTML = html; }
    if (!el.onclick) el.onclick = e => { const bt = e.target.closest('button'); if (bt && G.stage.buy) G.stage.buy(+bt.dataset.i); };
    el.style.display = 'flex';
  },
  tally() {
    const np = this.liveNP();
    return {
      name: 'Адроны', rows: [['⏱ уровень', fmtClock(this.doneAt ?? this.clock)], ['к ядрам: p⁺ · n⁰', `${np.p} · ${np.n}`], ['белое', Math.round(this.white() * 100) + ' %'],
        ['нуклоны рукой', this.handN], ['разрывы струны', this.st.yank], ['нуклоны Вселенной', this.autoN], ['мезоны', this.st.mesons], ['вымерзло кварков · твоих', `${this.st.frozen} · ${this.st.frozenMine}`], ...(this.nSaved ? [['тепло твоих кварков', `${this.nSaved} → +${this.heat} с`]] : []), ...(this.st.gen ? [['приток плазмы', this.st.gen + ' × ' + GEN_PER * 3 + ' кварков']] : []), ...(this.gen2 ? [['гипероны рукой', this.st.hyp]] : [])],
      auto: [this.autoN, this.handN + this.autoN], stars: this.stars || [],
    };
  },

  // ---------- задание и испытания ★ ----------
  starPool() {
    const st = this.st;
    return [
      { t: 'ни один твой кварк не вымерз', bad: () => st.frozenMine > 0, atEnd: true }, // все вымерзшие — 2 прогона из 36 (REVIEW_DESIGN тема Е)
      // Δ глав 10–11 — урок «Аромата», не провал ★; мезоны — все антикварки, не третий из шести (подарок)
      { t: 'экзамен без Δ', bad: () => st.deltaG > 0, atEnd: true },
      { t: `${ANTI_N} мезонов рукой`, ok: () => st.mesons >= ANTI_N },
      // было «пару — в третий цвет» (бросок пары рогаткой); пару теперь и так ведут к третьему цвету — вместо неё рывок
      // (тот же размер набора: pickStars тасует его общим генератором, и миры следующих уровней не сдвигаются)
      { t: 'рывком порвать струну пары', ok: () => st.yank > 0 },
      { t: 'карамболь: нуклоном сбить кварк в пару или барион', ok: () => st.carom > 0 },
      ...(this.gen2 ? [{ t: 'гиперон распался в нуклон', ok: () => st.hypN > 0 }] : []),
      ...(this.gen3 ? [{ t: 'каскад b → c → s → u', ok: () => st.bCasc > 0 }] : []),
    ];
  },
  tickStars(end) { tickStars(this.stars, end, () => { this.kn += 10; this.float(this.C.x, this.C.y - 2, '★ +10 ✦', [255, 215, 110], 17); }, this.failed); },
  steps0() { return this.made.p > 0 && this.made.n > 0; },
  steps() {
    const touch = isTouch(), np = this.liveNP(), N = np.p + np.n, own = this.ownN(), m11 = this.mk11;
    // «Аромат»: новые, уже зная формы — сложенные сразу нуклоном (из распада Δ или гиперона — не в счёт, «Адроны» №9)
    const fl = { p: !!m11 && this.pure.p > m11.p, n: !!m11 && this.pure.n > m11.n };
    return [
      { t: 'Собрать белое из трёх цветов', h: 'зажать кварк и вести к другому цвету: струна стянет; третьим недостающий. Точки: · красный, ·· зелёный, ··· синий', p: [Math.min(this.handN, WHITE_N), WHITE_N], s: 'белое', d: this.handN >= WHITE_N, ch: CH_COLOR },
      { k: 'Серия', wait: this.sr.st === 1 && this.sr.t < SR_T, t: this.srTitle(), h: `складывай белое из волн: без пауз и промахов каждое следующее дороже, до ×5. Пауза дольше ${SR_GAP} с сжигает серию`, s: 'серия', d: this.sr.st === 2, ch: CH_COLOR + .5 },
      { t: 'Протон и нейтрон', h: `формы: ● u, ◆ d. Протон ● ● ◆, нейтрон ● ◆ ◆${this.gen2 ? `; тяжёлые ▲ s, ■ c${this.gen3 ? ', ⬢ b' : ''} дают гиперон` : ''}`,
        items: [['p⁺ = ● ● ◆', fl.p], ['n⁰ = ● ◆ ◆', fl.n]], s: 'протон и нейтрон', d: fl.p && fl.n, ch: CH_FLAV },
      { k: 'Заказ', wait: this.or.st === 1 && this.or.t < OR_T, t: this.orTitle(), h: `протон ● ● ◆, нейтрон ● ◆ ◆. Заказанный: ${OR_HIT} ✦, другой: 1 ✦, Δ сжигает заказ`, s: 'заказ', d: this.or.st === 2, ch: CH_FLAV + .5 },
      { t: 'Погасить антикварк', h: 'полый: антикварк. Веди к кварку своего цвета: белый мезон', p: [Math.min(this.st.mesons, MESON_N), MESON_N], s: 'мезон', d: this.st.mesons >= MESON_N, ch: CH_ANTI },
      { ht: [15, 30], t: 'Нуклон как шар: сбить кварк', h: 'зажать нуклон, отпустить в кварк, хоть за край: он отлетит к подходящему цвету, а из холода вернётся в тепло', s: 'бильярд', d: this.st.cueQ > 0, ch: CH_COLD },
      { t: 'Сформировать закон «Конфайнмент»', h: `${touch || !this.keyOf('conf') ? 'в лавке' : `клавиша ${this.keyOf('conf')}`} за ${CONF_COST} ✦`, s: 'конфайнмент', d: this.rs.conf > 0, ch: CH_LAW },
      { ht: [15, 30], pr: N + own, t: 'Вещество для ядер', ch: CH_GOAL, h: `${GOAL_N} нуклонов до остывания: от ${GOAL_NN} нейтронов и ${OWN_N} своих, сложенных рукой сейчас. В «Ядрах» каждый станет тремя, и чем больше среди них n⁰, тем легче искать нейтрон`, p: [Math.min(N, GOAL_N), GOAL_N],
        items: [[`≥ ${GOAL_NN} n⁰`, np.n >= GOAL_NN], [`своих ${Math.min(own, OWN_N)}/${OWN_N}`, own >= OWN_N]], s: 'вещество для ядер готово', d: N >= GOAL_N && np.n >= GOAL_NN && own >= OWN_N },
    ];
  },

  closeCard() {
    const el = document.getElementById('epoch');
    if (el.style.display !== 'flex') return;
    el.style.display = 'none'; G.paused = false;
    if (this.res && !this.advanced) { this.advanced = true; this.res = null; advance(); }
  },
  // чит: закон и вещество для ядер у центра — 10 p⁺ и 2 n⁰, все твои
  cheat() {
    this.cheated = true; this.skipChapters(); this.rs.conf = 1; this.st.mesons = Math.max(MESON_N, this.st.mesons); this.st.cueQ = Math.max(1, this.st.cueQ);
    for (let i = 0; i < GOAL_N; i++) {
      const fl = i < GOAL_N - GOAL_NN ? ['u', 'u', 'd'] : ['u', 'd', 'd'], r = 1 + Math.sqrt(i) * 1.1, a = i * 2.4;
      const o = this.mk(fl.map((f, c) => ({ col: c, fl: f, anti: false })), this.C.x + Math.cos(a) * r, this.C.y + Math.sin(a) * r);
      o.mine = o.byHand = true; o.age = 9; this.nucleon(o, 'hand');
    }
  },

  // ---------- рисование ----------
  // струна — волна, прибитая к концам, с переливом от цвета одного конца (c1) к другому (c2). Натяжение t (0…1):
  // дрожит чаще и шире, толще и ярче; у разрыва середина белеет, свечение золотое (по образцу protot, урок 113)
  tube(x1, y1, x2, y2, c1, c2, w, al, t = 0, ph = 0) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy); if (L < 1 || !(al > 0)) return;
    const px = -dy / L, py = dx / L, amp = Math.min(L * .15, 2 + 5 * t), k = 1 + 1.6 * t, sp = 5 + 20 * t, N = 14, lw = clamp(w * .4, 1.6, 3) * (1 + .8 * t); // толщина и размах — в пикселях: на любом зуме струна тонкая
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const u = i / N, wv = Math.sin(u * TAU * k - G.T * sp + ph) * amp * Math.sin(u * Math.PI);
      const x = x1 + dx * u + px * wv, y = y1 + dy * u + py * wv; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    const hot = clamp((t - .55) / .45, 0, 1), mid = mixc(mixc(c1, c2, .5), [255, 255, 255], hot);
    const grad = (/** @type {number} */ a, /** @type {RGB | null} */ tint) => {
      const g = ctx.createLinearGradient(x1, y1, x2, y2), f = (/** @type {RGB} */ c) => rgb(tint ? mixc(c, tint, hot * .7) : c, a);
      g.addColorStop(0, f(c1)); g.addColorStop(.5, f(mid)); g.addColorStop(1, f(c2)); return g;
    };
    ctx.lineCap = 'round';
    ctx.strokeStyle = grad((.16 + .22 * t) * al, GOLD); ctx.lineWidth = lw * 3.2; ctx.stroke(); // свечение
    ctx.strokeStyle = grad((.75 + .25 * t) * al, null); ctx.lineWidth = lw; ctx.stroke();
    ctx.lineCap = 'butt';
  },
  drawPlasma(al) {
    const z = cam.z, [cx, cy] = W2S(this.C.x, this.C.y), R = this.hotR() * z, R0 = Q_R0 * z, u = clamp(this.cool / this.coolT, 0, 1);
    // холод за краем: голубоватая изморозь до бывшего края
    if (R0 > R + 2) {
      const g = ctx.createRadialGradient(cx, cy, R, cx, cy, R0 + 30);
      g.addColorStop(0, rgb([90, 150, 220], .14 * al)); g.addColorStop(1, rgb([60, 100, 180], 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R0 + 30, 0, TAU); ctx.fill();
    }
    if (R > 1) {
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
      g.addColorStop(0, rgb([255, 150, 80], (.22 - .08 * u) * al)); g.addColorStop(.75, rgb([230, 80, 70], .12 * al)); g.addColorStop(1, rgb([200, 50, 80], .05 * al));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
      // глюонные искры: тут кварки свободны
      const n = Math.min(50, R * R / 900) | 0;
      ctx.strokeStyle = rgb([255, 220, 180], .22 * al); ctx.lineWidth = 1; ctx.beginPath();
      for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * R, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, b = Math.random() * TAU, l = 3 + Math.random() * 7; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); }
      ctx.stroke();
      // фронт остывания (до «Холода» плазма горячая и держит всё: край тёплый, без льда)
      if (this.warm()) { ring(cx, cy, R, [255, 170, 110], (.3 + .1 * Math.sin(G.T * 2)) * al, 2); return; }
      ring(cx, cy, R, Q_ICE, (.45 + .15 * Math.sin(G.T * 3)) * al, 2, [7, 6]);
      if (!G.prev && this.doneAt === null) label('край плазмы: дальше холод', cx, cy - R - 10, 11, Q_ICE, .55 * al, 700);
    }
  },
  draw(al) {
    const z = cam.z;
    ctx.globalAlpha = 1;
    this.drawPlasma(al); this.drawFin(al);
    // треки вылета из детектора
    for (const o of this.o) {
      if (!o.tr || o.tr.length < 2) continue;
      ctx.strokeStyle = rgb(QCOL[o.m[0].col], .55 * clamp(1 - (o.age - 1) / 2.5, 0, 1)); ctx.lineWidth = 2; ctx.beginPath();
      o.tr.forEach(([x, y], i) => { const [sx, sy] = W2S(x, y); if (i) ctx.lineTo(sx, sy); else ctx.moveTo(sx, sy); });
      ctx.stroke();
    }
    for (const p of this.pi) { const [sx, sy] = W2S(p.x, p.y), a = (1 - p.t / 1.4) * al; glow(sx, sy, 10, PI_C[p.pk], .5 * a); ball(sx, sy, 3, PI_C[p.pk], a); }
    for (const p of this.away) { const [sx, sy] = W2S(p.x, p.y), a = (1 - p.t / .9) * al; line(sx, sy, sx - p.vx * z * .06, sy - p.vy * z * .06, p.c, .5 * a, 2); ball(sx, sy, QR * z * .8, p.c, a); }
    // волна: вспышка края, откуда влетели
    if (this.waveFx) { const f = this.waveFx, a = (1 - f.t / 1.2) * al, [cx, cy] = W2S(this.C.x, this.C.y), R = this.hotR() * z; arc(cx, cy, R + 12 + 10 * f.t, f.a - .45, f.a + .45, GOLD, .9 * a, 6); arc(cx, cy, R + 24 + 22 * f.t, f.a - .3, f.a + .3, GOLD, .5 * a, 3); }
    for (const o of this.o) this.drawBody(o, al);
    ctx.globalAlpha = 1;
  },
  drawBody(o, al) {
    const z = cam.z, [sx, sy] = W2S(o.x, o.y);
    if (!onScreen(sx, sy, o.rad * z + 40)) return;
    const k = appear(o.age), a = (o.mine && G.prev && G.prev !== this ? 1 : al) * k * (o.gone !== undefined ? clamp(o.gone / .6, 0, 1) : 1), zs = z * popIn(k); // белое финала тает, уходя в счёт // сбережённые видны всю смену уровня
    if (a <= 0) return;
    const w = QR * z * .4, white = isWhite(o), e = white ? smooth(0, 1, o.sq) : 0, rr = lerp(.58, .35, e);
    // белое медленно кружит: кварки внутри адрона вращаются (только рисунок: раскладка и удары — по o.rot)
    const sp = white ? G.T * .7 + o.id : 0, cs0 = Math.cos(sp), sn0 = Math.sin(sp);
    const pts = o.m.map(q => { const lx = (q.x - o.x) * zs, ly = (q.y - o.y) * zs; return [sx + lx * cs0 - ly * sn0, sy + lx * sn0 + ly * cs0]; });
    if (o.thrown) { const c = o.thrown === 'hand' ? GOLD : [150, 205, 255]; line(sx, sy, sx - o.vx * .1 * z, sy - o.vy * .1 * z, c, .5 * a, Math.max(2, o.rad * z * .7)); }
    // струны и свечение: белое — белое; цветное — смесь своих цветов
    const c = white ? (isNuc(o) ? NP_C[o.kind] : o.kind === 'meson' ? PI_C[o.pk] : o.kind === 'hyp' ? HYP_C[o.top] : [255, 200, 130]) : o.m.length === 2 ? mixc(QCOL[o.m[0].col], QCOL[o.m[1].col], .5) : QCOL[o.m[0].col];
    const qcs = o.m.map(q => mixc(QCOL[q.col], [255, 255, 255], .85 * e)); // цвет кварка; в белом тает в белый
    // натяжение: цветное за краем плазмы вымерзает, струна тянется к теплу и рвётся (FREEZE_T)
    // и рывок: держишь кварк пары — струна между ними натягивается до разрыва (YANK_D)
    const ten = Math.max(!white && o.cold > 0 && this.doneAt === null ? clamp(o.cold / FREEZE_T, 0, 1) : 0, o.held ? o.str || 0 : 0);
    // размер кварка на экране: в белом сжимается; цветное не мельче Q_MINPX (форма и подпись читаются и на телефоне)
    const qr = white ? QR * zs * .9 * (1 - .5 * e) : Math.max(Q_MINPX, QR * zs * .9);
    if (!white) glow(sx, sy, (o.m.length === 2 ? .95 : .7) * zs, c, .32 * a);
    pts.forEach((p, i) => glow(p[0], p[1], qr * 2.6, qcs[i], (white ? .2 * (1 - .6 * e) : .4) * a)); // свечение — под струнами: струна видна
    if (ten > 0) {
      const C = this.C, d = Math.hypot(o.x - C.x, o.y - C.y) || 1, R = Math.min(this.hotR(), d), [ex, ey] = W2S(C.x + (o.x - C.x) / d * R, C.y + (o.y - C.y) / d * R);
      this.tube(ex, ey, sx, sy, [255, 150, 80], c, w, .9 * a, ten, o.id * 1.7);
    }
    // барион — три струны сходятся в центре (Y), мезон и пара — одна
    if (pts.length === 3) { const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3; pts.forEach((p, i) => this.tube(cx, cy, p[0], p[1], [255, 255, 255], qcs[i], w, a, ten, o.id + i * 2.1)); }
    else if (pts.length === 2) this.tube(pts[0][0], pts[0][1], pts[1][0], pts[1][1], qcs[0], qcs[1], w, a, ten, o.id);
    if (white) {
      glow(sx, sy, rr * 1.9 * zs, c, .16 * a); // оболочка цвета адрона
      glow(sx, sy, lerp(1.2, .9, e) * zs, [255, 255, 255], (.28 + .2 * e) * a);
      ball(sx, sy, rr * .62 * zs, [255, 255, 255], .3 * e * a); // схлопнулась — одно белое ядрышко
      ring(sx, sy, rr * zs, c, .7 * a, 2.5);
      if (o.kind === 'delta' || o.kind === 'hyp' || o.kind === 'meson') arc(sx, sy, (rr + .14) * zs, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(o.t / o.T, 0, 1), c, .8 * a, 2);
      tag(this.symOf(o), sx, sy - rr * zs - 13, clamp(.22 * z, 12, 20), c, .95 * a, 800);
    } else {
      // пара: на пустом месте — кружок недостающего цвета (сбоку от струны: с парой — треугольник, как у бариона)
      if (o.m.length === 2) {
        const miss = this.missing(o)[0], cs = Math.cos(o.rot), sn = Math.sin(o.rot), lx = .5, ly = 0;
        const mx = sx + (lx * cs - ly * sn) * zs, my = sy + (lx * sn + ly * cs) * zs;
        ring(mx, my, QR * zs * (1 + .12 * Math.sin(G.T * 5)), QCOL[miss], .75 * a, 2, [3, 3]);
      }
    }
    o.m.forEach((q, i) => {
      // в белом цвет кварка тает в белый, сам кварк сжимается
      // цветное не мельче Q_MINPX на экране: форма и подпись читаются и на телефоне
      const [px, py] = pts[i], r = qr, qc = qcs[i];
      quark(px, py, r, qc, q.fl, q.anti, a);
      if (!white) {
        // цвет — не только оттенком: точки над кварком (1 — красный, 2 — зелёный, 3 — синий)
        for (let t = 0; t <= q.col; t++) { const an = -Math.PI / 2 + (t - q.col / 2) * .55; ball(px + Math.cos(an) * r * 1.5, py + Math.sin(an) * r * 1.5, Math.max(1.4, r * .15), [255, 255, 255], .85 * a); }
        label(q.anti ? `${q.fl}̄` : q.fl, px, py + r * 1.9, Math.max(10, r * .85), HEAVY[q.fl] ? HYP_C[q.fl] : [255, 255, 255], .75 * a);
      }
    });
    // в холоде: ледяная дуга — сколько осталось до вымерзания
    if (!white && o.cold > 0 && this.doneAt === null) {
      const f = clamp(o.cold / FREEZE_T, 0, 1);
      arc(sx, sy, o.rad * zs + 6, -Math.PI / 2, -Math.PI / 2 + TAU * f, Q_ICE, (.6 + .4 * Math.sin(G.T * 14)) * a, 3);
      // рукой его уже не взять — только сбить шаром, если шар есть
      if (o.mine || f > .3) label(this.o.some(b => !b.dead && isNuc(b)) ? 'вымерзнет: сбей шаром' : 'вымерзнет', sx, sy + o.rad * zs + 18, 11, Q_ICE, .9 * a, 800);
    }
    const near = mouse.has && !isTouch() && !this.sl.held && this.doneAt === null && !G.prev && (() => { const [mx, my] = S2W(mouse.x, mouse.y); return Math.hypot(mx - o.x, my - o.y) < this.grabR(o); })();
    if (o.held) ring(sx, sy, o.rad * zs + 5, GOLD, .9 * al, 2);
    // курсор над цветным в холоде — не берётся: ледяное кольцо пунктиром и подсказка «сбей шаром»
    else if (!white && near && this.inCold(o)) { ring(sx, sy, o.rad * zs + 7, Q_ICE, .75 * al, 1.5, [2, 4]); label('рукой не взять: сбей шаром', sx, sy - o.rad * zs - 16, 11, Q_ICE, .85 * al, 700); }
    // курсор над готовым нуклоном — его можно взять: это шар бильярда
    else if (isNuc(o) && near && !this.warm()) { /* шар — с «Холода»: раньше зажатие тянет карту («Адроны» №6) */ ring(sx, sy, o.rad * zs + 7, [235, 235, 245], .75 * al, 1.5, [3, 4]); label('шар: зажми и бей', sx, sy + o.rad * zs + 22, 11, [235, 235, 245], .85 * al, 700); }
  },
  // отпустил у подходящего: струна ещё тянет — видно, что она работает (раньше тела сползались сами по себе, урок 139)
  /** @param {number} al */
  drawReel(al) {
    const R = this.reel; if (!R || R.a.dead || R.b.dead) return;
    const [ax, ay] = W2S(R.a.x, R.a.y), [bx, by] = W2S(R.b.x, R.b.y), j = this.judge(R.a, R.b), k = clamp(R.t / REEL_T, 0, 1);
    const col = (/** @type {any} */ o) => o.m.length === 2 ? mixc(QCOL[o.m[0].col], QCOL[o.m[1].col], .5) : o.m[0].anti ? QANTI[o.m[0].col] : QCOL[o.m[0].col];
    this.tube(ax, ay, bx, by, col(R.a), col(R.b), QR * cam.z * .4, (.35 + .6 * k) * al, .5 * k, R.a.id);
    ring(bx, by, R.b.rad * cam.z + 7, j.c, .7 * k * al, 2);
  },
  // в руке цветное: струна к тому, что цепляется (у цели — что выйдет), неподходящее рядом — красным с причиной;
  // держишь кварк пары — натяжение до разрыва
  /** @param {any} b @param {number} al */
  drawLead(b, al) {
    const z = cam.z, [sx, sy] = W2S(b.x, b.y), col = (/** @type {any} */ o) => o.m.length === 2 ? mixc(QCOL[o.m[0].col], QCOL[o.m[1].col], .5) : o.m[0].anti ? QANTI[o.m[0].col] : QCOL[o.m[0].col];
    if (b.tie && !b.tie.dead) {
      const t = b.tie, [tx, ty] = W2S(t.x, t.y), j = this.judge(b, t), gap = Math.hypot(t.x - b.x, t.y - b.y) - b.rad - t.rad;
      this.tube(sx, sy, tx, ty, col(b), col(t), QR * z * .4, (b.pull ? .95 : .45) * al, b.pull ? .2 + .4 * clamp(1 - gap / ATT_R, 0, 1) : 0, b.id); // на ходу — бледная: остановись, и стянет
      ring(tx, ty, t.rad * z + 7 + 2 * Math.sin(G.T * 8), j.c, .85 * al, 2);
      label(j.label, tx, ty - t.rad * z - 16, 14, j.c, al, 800);
    } else if (b.bad && !b.bad.dead) {
      const o = b.bad, [ox, oy] = W2S(o.x, o.y), r = o.rad * z + 6, j = this.judge(b, o);
      ring(ox, oy, r, Q_NO, .8 * al, 2, [4, 3]);
      line(ox - r * .5, oy - r * .5, ox + r * .5, oy + r * .5, Q_NO, .8 * al, 2); line(ox - r * .5, oy + r * .5, ox + r * .5, oy - r * .5, Q_NO, .8 * al, 2);
      label(j.label, ox, oy - r - 12, 13, Q_NO, .95 * al, 700);
    } else if (!(b.hq >= 0)) label(b.m.length === 2 ? `веди к ${Q_COLD[this.missing(b)[0]]} кварку` : b.m[0].anti ? `веди к ${Q_COLD[b.m[0].col]} кварку` : 'веди к другому цвету', sx, sy - b.rad * z - 18, 12, [235, 235, 245], .8 * al, 700);
    if (b.hq >= 0 && b.arm) { const [qx, qy] = W2S(b.m[b.hq].x, b.m[b.hq].y); label('рвани: струна порвётся', qx, qy - 22, 13, GOLD, al, 800); }
    else if (b.hq >= 0 && b.str > .25) { const [qx, qy] = W2S(b.m[b.hq].x, b.m[b.hq].y); label(`натяжение ${Math.round(b.str * 100)} %`, qx, qy - 22, 13, mixc([255, 235, 170], [255, 255, 255], b.str), al, 800); }
  },
  drawPlayer(al) {
    ctx.globalAlpha = al;
    this.drawReel(al);
    this.sl.draw(al);
    this.drawShow(al);
    this.drawArrows();
    for (const fl of this.floats) { const [fx, fy] = W2S(fl.x, fl.y); labelIn(fl.txt, fx, fy - 16 - fl.t * 26, fl.sz, fl.c, clamp(1.6 - fl.t, 0, 1), 700); }
    ctx.globalAlpha = 1;
  },
  // призрак удара шаром: свой нуклон и цветная цель, до которой прямой бросок долетает (без борта и без другого тела
  // по пути) и не губит её: не в холод, не разбить пару. Замерзающая цель — первой. Пересчёт раз в CUE_SHOW_T с
  cueShow() {
    const c = this.cueC;
    if (c && G.T - c.at < CUE_SHOW_T && (!c.nu || (!c.nu.dead && !c.q.dead))) return c.nu ? c : null;
    const nu = this.nearBody(o => isNuc(o) && o.byHand);
    /** @type {{ at: number, nu: any, q: any, cold: boolean }} */
    const r = { at: G.T, nu: null, q: null, cold: false };
    if (nu) {
      const cand = this.o.filter(o => !o.dead && !o.held && o.age > .5 && !isWhite(o) && !o.m.some(x => x.anti) && Math.hypot(o.x - nu.x, o.y - nu.y) < 6)
        .map(o => ({ o, cold: this.inCold(o) }))
        .sort((u, v) => (+v.cold - +u.cold) || Math.hypot(u.o.x - nu.x, u.o.y - nu.y) - Math.hypot(v.o.x - nu.x, v.o.y - nu.y)).slice(0, 6);
      for (const { o, cold } of cand) {
        const d = Math.hypot(o.x - nu.x, o.y - nu.y) || 1, v = .5 * this.vmax(), s = this.sim(nu, nu.x, nu.y, (o.x - nu.x) / d * v, (o.y - nu.y) / d * v, 0, [nu], true);
        if (s.q !== o) continue;
        const pr = this.predict(nu, (o.x - nu.x) / d * v, (o.y - nu.y) / d * v);
        if (/холод|разобьёт|собьёт, но|вскользь/.test(pr.label)) continue;
        r.nu = nu; r.q = o; r.cold = cold; break;
      }
    }
    this.cueC = r;
    return r.nu ? r : null;
  },
  // ближайшее к центру кадра тело, подходящее под условие
  nearBody(f, x = cam.x, y = cam.y) {
    let best = null, bd = Infinity;
    for (const o of this.o) if (!o.dead && !o.held && !(o.fly > 0) && o.age > .5 && f(o)) { const d = Math.hypot(o.x - x, o.y - y); if (d < bd) { bd = d; best = o; } }
    return best;
  },
  // показ в мире: призрачный бросок к цели — что с чем складывать; стрелка к лавке
  drawShow(al) {
    if (!G.started || G.paused || G.prev || this.doneAt !== null || Spot.on || this.sl.held) { pointAt(null); return; }
    const z = cam.z, a = .9 * al;
    // пара «что → куда» держится, пока оба живы, на экране и подходят (Pin): не перескакивает на ближайших каждый кадр
    const live = (/** @type {any} */ o) => o && !o.dead && !o.held && !(o.fly > 0) && this.o.includes(o) && onScreen(...W2S(o.x, o.y), 0);
    const ghost = (/** @type {any} */ from, /** @type {any} */ to, /** @type {(f: any, t: any) => string} */ txt, /** @type {string} */ tip) => {
      const pp = Pin.get('q:' + tip, p => live(p[0]) && live(p[1]) && (tip === 'quarks:cue' ? !!(from && to) : fits(p[0], p[1])), () => from && to ? [from, to] : null);
      if (!pp || !Tips.ok(tip)) return;
      [from, to] = pp;
      const [fx, fy] = W2S(from.x, from.y), [tx, ty] = W2S(to.x, to.y);
      if (!onScreen(fx, fy, 0) || !onScreen(tx, ty, 0)) return;
      ring(fx, fy, from.rad * z + 8 + 3 * Math.sin(G.T * 5), GOLD, .8 * a, 2);
      if (isNuc(from)) ghostSling(fx, fy, tx, ty, al); else ghostLead(fx, fy, tx, ty, al); // шар — рогаткой, цветное — ведут
      tipLine(txt(from, to), al); // текст — о той паре, на которую показывает призрак (Pin держит прежнюю, урок 139)
    };
    const fits = (/** @type {any} */ x, /** @type {any} */ y) => x !== y && this.judge(x, y).ok;
    if (this.handN === 0) { // не shots: «?» обнуляет броски — призрак показывал бы базовый бросок вместо удара нуклоном («Адроны» №7)
      // пара есть — к ней недостающий цвет; иначе — кварк в кварк другого цвета
      const pr = this.nearBody(o => o.kind === 'pair' && !o.m.some(q => HEAVY[q.fl]));
      const q = pr ? this.nearBody(o => o.kind === 'q' && fits(o, pr), pr.x, pr.y) : this.nearBody(o => o.kind === 'q' && !HEAVY[o.m[0].fl]);
      const to = pr || (q && this.nearBody(o => o.kind === 'q' && fits(q, o), q.x, q.y));
      ghost(q, to, (f, t) => t.kind === 'pair' ? `паре нужен ${Q_COLN[this.missing(t)[0]]}: веди его к паре` : 'зажать кварк и вести к другому цвету: струна стянет', pr ? 'quarks:pair' : 'quarks:sling');
    } else if (this.st.mesons === 0 && this.antiIn) {
      const aq = this.nearBody(o => o.kind === 'aq'), q = aq && this.nearBody(o => o.kind === 'q' && fits(aq, o), aq.x, aq.y);
      ghost(aq, q, f => `полый кружок: антикварк, веди к ${Q_COLD[f.m[0].col]} кварку`, 'quarks:anti');
    } else if (this.st.cueQ === 0 && !this.warm()) {
      // нуклон — шар: сбить им ближний цветной
      // замерзающий рядом — первым: его рукой уже не взять, только сбить обратно в тепло
      // цель — только та, куда прямой бросок и правда доходит и не губит её (REVIEW_DESIGN §5 п. 10: у борта шар отражается)
      const c = this.cueShow(), nu = c && c.nu, q = c && c.q;
      ghost(nu, q, (f, t) => this.inCold(t) ? 'мёрзнет, рукой не взять: сбей шаром в тепло' : 'нуклон как шар: сбитый кварк летит к подходящему цвету', 'quarks:cue');
    }
    const it = this.shopItems()[0];
    pointAt(it && this.bal() >= it.c ? document.querySelector('#shop button.pri.ok') : null);
  },
  // стрелки к цветному за краем экрана (что ещё не белое)
  drawArrows() {
    if (this.doneAt !== null) return;
    edgeArrows(this.o.filter(o => !isWhite(o)).map(o => [o.x, o.y, QCOL[o.m[0].col]]), 3);
  },
  overlay(al) {
    if (!G.started || this.advanced) return;
    const left = this.doneAt !== null ? '✓ ' + fmtClock(this.doneAt) : fmtClock(this.clock), { p, n } = this.liveNP();
    hudClock(al, left, this.doneAt !== null ? [140, 235, 170] : [255, 255, 255], this.bal(), []);
    if (!G.prev) hudTask(al, this.tk, `УРОВЕНЬ 2 · ГЛАВА ${hChap(Math.max(CH_COLOR, this.chapOf()))} ИЗ ${HCH_N}`, this.steps(), this.stars, `К ядрам: ${p} p⁺ · ${n} n⁰`);
    if (!G.prev && this.doneAt === null) {
      const rest = Math.max(0, this.coolT - this.cool), c = rest < 20 ? [255, 140, 120] : [205, 200, 230];
      // «белое %» — пока учат цвет (тёплые главы); с «Холода» — то, что считает цель (ответ автора, REVIEW_FABLE_5 §5 в. 7)
      const fin = this.finLabel();
      if (fin) label(fin, G.W / 2, aboveShop(), 16, this.or.st === 1 ? NP_C[this.or.want] : GOLD, .95 * al, 800); // финал главы: счёт и время
      else label(this.warm() ? `белое ${Math.round(this.white() * 100)} % · плазма горячая: держит всё` : `${this.chap >= CH_GOAL ? `своих ${Math.min(this.ownN(), OWN_N)}/${OWN_N} · ` : ''}нуклонов ${p + n}/${GOAL_N} · остынет через ${fmtClock(rest)}`, G.W / 2, aboveShop(), 13, this.warm() ? [255, 205, 170] : c, .85 * al, 700);
    }
    hudBanner(this.banner, 'УРОВЕНЬ 2 · 10⁻⁶ с', 'Адроны', this.nSaved ? `${this.nSaved} сбережённых кварков: всё должно стать белым` : 'всё должно стать белым: три цвета или цвет и антицвет', al, 'из кварков → протоны и нейтроны → без них не будет ни одного ядра');
    ctx.globalAlpha = 1;
  },
  viewR() { return QK_VIEW; },
  // тор: горячий диск C — в образ у камеры, тела у диска — в образ у диска (шов, проходя через далёкий диск, не рвёт его:
  // расстояния до C — обычные), прочие тела, следы, пионы и надписи — в образ у камеры
  /** @param {number} L */
  wrap(L) {
    torWrap([this.C], L);
    const C = this.C, R = Q_R0 + 3, near = [], far = [];
    for (const o of this.o) (Math.hypot(torD(o.x - C.x, L), torD(o.y - C.y, L)) < R ? near : far).push(o);
    const sub = (/** @type {any} */ o, /** @type {number} */ dx, /** @type {number} */ dy) => torTrail(o.tr, dx, dy);
    torWrap(near, L, sub, C.x, C.y); torWrap(far, L, sub); torWrap(this.pi, L); torWrap(this.floats, L);
  },
  hud() { return { title: '', sub: `T ≈ ${fmtGeV(.19 - .04 * clamp(this.cool / this.coolT, 0, 1))} · плазма ${this.warm() ? 'горячая' : 'остывает'}`, lines: [], goal: '', laws: [] }; },
};
