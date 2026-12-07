"use strict";
/* Уровень 8. Мир РНК — матрицы и самокопирование (прототип, автор 30.11: «давай прототипировать следующий уровень после
   молекул»). С 02.12 уровень 7 «Органика» — бульон нуклеотидов на время (автор: «для РНК меняем полностью концепцию»):
   там собирают буквы, бульон застывает, и его итог — сырьё здесь: ровные и кривые нуклеотиды по буквам и недособранный
   остаток (основания и остовы). Это временная половина: потом её заменит конструктор матриц (автор: «в основу берём роль
   матриц, которые можно будет собрать только там»). Масштаб — лужа на берегу, рогатка та же.
   - Основание в остов — нуклеотид (автор 30.11: «непонятно, как в РНК появились ACGU, будто пропущен этап нуклеотиды»).
     Букву, собранную руками, лужа дальше собирает сама (сделанное — образец); остальные — сначала руками.
   - Сборка с исходом (автор 01.12: «этап искусственный, не предполагает вариаций»; выбрал «дефицит» и «бросок решает»):
     остов крутится, у него светлая дуга-метка; основание со стороны метки — ровный нуклеотид, мимо — кривой. Кривой
     встаёт и в цепочку, и в пару (автор 02.12: «кривые тоже должны встраиваться в матрицу, но с отрицательными эффектами
     и шансом разрыва или распада»): звенья с ним слабые, пара напротив кривого через раз выходит кривой (изъян
     переходит в копию), в тепле кривой в цепочке может распасться на букву и остов и порвать её; свободный кривой
     в тепле распадается всегда. Лужа собирает вслепую: половина кривых. Собирать буквы учит «Органика»: здесь лужа
     собирает все четыре сама с начала.
     В каждой луже одна пара букв частая, другая редкая: копия ест те же буквы, так что на матрицу из редких
     букв на восемь копий может не хватить (из G и C она крепче, из A и U — быстрее и хрупче). Счёт оснований — над лавкой.
   - Нуклеотид в нуклеотид — связь: цепочка. Нуклеотид в кольцо на любом конце цепочки — цепочка длиннее (с обеих сторон, урок 290).
   - Цепочка из O_TPL и длиннее — матрица: вдоль неё встают пары, по одной от начала. A пара только U, G — только C;
     не та буква отскакивает. Достроил все пары — двойная нить.
   - Тепло и холод чередуются (сутки, приливы): в тепле двойная нить расходится — копия становится второй цепочкой,
     и обе — матрицы. Так копий 1 → 2 → 4 → 8: самокопирование.
   - Законы: «Спаривание» — Вселенная сама ставит подходящую букву в следующую пару (медленно, только в прохладе);
     «Глина» — сама сцепляет свободные нуклеотиды и наращивает короткие цепочки.
   - Лужа пересыхает за R_LIFE с: не успел — уровень кончается без бонуса. Цель — O_GOAL цепочек твоего рода.
   - Главы по удвоению (REVIEW_LEVELS_4_8 Р1–Р3): 1 «Цепочка» → «Длинная нить», 2 «Копия» (1 → 2) → «Без ошибки», 3 «Тепло»
     (тепло жжёт, паразиты, RX_MID матрицы) → «Жара», 4 «Род» (O_GOAL). Паразит — короткая чужая цепочка, ест буквы, рвётся
     зажимом; магазин «одно из трёх» в главах 2 и 3. Правда уровня — design/8_rna.md. */
// буквы, лужа, рогатка, метка остова, приток с берега — общие с «Органикой» (s4_organics.js: NT, PAIR, O_R, O_POOL, O_SOCK…)
// O_D — шаг цепочки; O_PW — расстояние до пары
const O_D = 2.2, O_PW = 2.3, O_MAX = 10, O_TPL = 5;
// тепло и холод: O_COOL с прохлады (пары держатся), O_WARM с тепла (двойные нити расходятся)
const O_COOL = 20, O_WARM = 6;
// приток с берега — как в «Органике» (O_LOW, O_DRIP, O_DRIP_ON, O_FULL); здесь ещё каждая матрица раз в O_FEED с рождает
// рядом букву, нужную её копии, и остов (двойная нить — вдвое чаще) (автор 02.12: «приток материалов от самих матриц»)
const O_FEED = 6;
// на сенсоре: коснулся матрицы — её свойства видны ещё O_PIN с (наведения нет, а долгий зажим на звене рвёт его; урок 133)
const O_PIN = 2.5;
// Поле — тор, как на других уровнях (автор 07.12: «вообще поле можно сделать тором как везде», урок 291): сторона torL() по общему
// правилу core.js (вдвое больше видимого на наибольшем отдалении), берега нет, камера ходит везде; к своим матрицам за кадром —
// стрелки у края (урок 134). Вещество в торе реже, чем было в луже, поэтому оно течёт к кадру (torFeed): раз в RX_FLOW с, пока
// ровных свободных нуклеотидов в кадре меньше RX_NEAR, далёкий из них приплывает из-за края. Приток новых частей — тоже из-за края.
const RX_FLOW = 1, RX_NEAR = 10;
// Части (основания и остовы) не мешают руке (автор 07.12: «в рнк остовы и части сильно мешают»): рогатка берёт часть, только если
// рядом нет нуклеотида и цепочки; части рисуются мельче и тусклее; лужа собирает их в нуклеотиды раз в RX_NAUTO с (в «Органике» O_NAUTO)
const RX_NAUTO = .75;
// O_CROOK_HP — во сколько слабее звено с кривым нуклеотидом
const O_CROOK_HP = .4;
// кривой в цепочке: O_CROOK_COPY — доля кривых пар напротив него; O_CROOK_DECAY — шанс распада за секунду тепла
// (за фазу тепла O_WARM ≈ 30 %)
const O_CROOK_COPY = .5, O_CROOK_DECAY = .06;
// закон «Сахар» ушёл в «Органику» (02.12): букв без остовов там, где их собирают
// лужа сохнет за 8 минут (было 7: сборка с исходом и дефицит букв — бот проходил на пределе, 01.12)
const R_LIFE = 480, R_WARN = 30, O_GOAL = 8, R_COST = [25, 40], O_AUTO = 2.5;
const R_STAR_T = 300;
// Главы по удвоению 1 → 2 → 4 → 8 (автор 04.12: «Звезды, атомы, молекулы, органика и мир рнк заметно проседают по наполнению
// и разнообразию механик по сравнению с Частицы, Адроны, Ядра»; REVIEW_LEVELS_4_8 Р1): глава — новая вещь, .5 — проверка главы
// тем же умением на счёт (экран «Проверка», рекорд LB по ключу exam, общий поток core.js Exam). На проверке и перед ней
// (свободная игра, экран, отсчёт) лужа не сохнет и прохладно; глава 1 без тепла, с главы 3 тепло жжёт (прочность, распад)
// «Длинная нить», проверка главы 1: RX_LONG_T с звенья рукой, звено в цепочку из O_TPL букв и длиннее — за 2; свободных ровных
// нуклеотидов в луже не меньше RX_LONG_NT (берег подносит готовые раз в RX_EX_CD с)
const RX_LONG_T = 40, RX_LONG_NT = 10, RX_EX_CD = 1;
// «Без ошибки», проверка главы 2: RX_ERR_T с пары рукой с комбо (следующая не позже RX_ERR_GAP с — цепочка, каждые RX_ERR_STEP
// подряд множитель +1 до RX_ERR_MUL), не та буква — комбо с начала; копия целиком рукой без ошибки +RX_ERR_DUP. Правило проверки:
// готовая копия засчитывается и рассыпается в буквы, матрица снова пустая (иначе на двух матрицах кончились бы места пар)
const RX_ERR_T = 40, RX_ERR_GAP = 6, RX_ERR_STEP = 3, RX_ERR_MUL = 3, RX_ERR_DUP = 3;
// «Жара», проверка главы 3: тепло без перерыва RX_HOT_T с; счёт — матрицы твоего рода, что уцелели; ✦ = счёт × RX_HOT_PAY.
// Правило проверки: жара начинается с одиночных нитей, копии рассыпаются (иначе двойные нити разошлись бы 4 → 8, и глава 4 «Род»
// кончалась бы, не начавшись)
const RX_HOT_T = 20, RX_HOT_PAY = 5;
// матриц твоего рода — цель главы 3 (цель уровня O_GOAL — глава 4)
const RX_MID = 4;
/** @type {Record<number, { n: string, line: string, k?: string, exam?: string }>} */
const RX_CH = {
  1: { n: 'Цепочка', line: `В луже плавают нуклеотиды из твоего бульона. Их остовы умеют сцепляться друг с другом, поэтому из нуклеотидов можно собрать цепочку РНК. Оттяни нуклеотид и отпусти в другой, и они сцепятся. Потом добавляй новые нуклеотиды в кольца на концах цепочки: расти она может в обе стороны. Когда в ней будет ${O_TPL} букв, цепочка станет матрицей, то есть образцом, по которому собирают копию.` },
  1.5: { n: 'Длинная нить', line: `У тебя ${RX_LONG_T} секунд, чтобы сцепить как можно больше нуклеотидов. Каждое новое звено приносит очко, а звено, добавленное к цепочке из ${O_TPL} букв или длиннее, приносит два. Цепочка может вырасти до ${O_MAX} букв.`, k: 'long', exam: 'r.long' },
  2: { n: 'Копия', line: 'Теперь по матрице можно собрать копию. Напротив каждой буквы матрицы встаёт только её пара: напротив A встаёт U, напротив G встаёт C, и наоборот. Ставь нужные нуклеотиды напротив букв матрицы, пока копия не будет готова, и вместе они станут двойной нитью. Прохлада и тепло в луже сменяют друг друга, и в тепле двойная нить расходится: из одной матрицы выходят две.' },
  2.5: { n: 'Без ошибки', line: `У тебя ${RX_ERR_T} секунд, чтобы поставить как можно больше пар к матрицам. Каждая пара, поставленная тобой, приносит очко, а пары подряд без ошибки идут с комбо и стоят дороже. Не та буква сбрасывает комбо. Пока идёт вызов, в луже прохладно, а готовая копия засчитывается и рассыпается обратно на нуклеотиды, чтобы матрицу можно было копировать снова.`, k: 'err', exam: 'r.err' },
  3: { n: 'Тепло', line: `Теперь тепло вредит цепочкам. В тепле их прочность убывает, и цепочка, у которой она кончилась, лопается, а кривые нуклеотиды могут распасться. В лужу начинают приплывать паразиты, короткие чужие цепочки, которые забирают буквы из лужи для своих копий. Зажми связь между буквами паразита и держи, не оттягивая, и он разорвётся.\n\nТвой род составляют матрицы, которые ты собрал сам и уже скопировал, и их копии, в которые ты сам поставил хотя бы одну пару. Вырасти род до ${RX_MID} матриц.` },
  3.5: { n: 'Жара', line: `Сейчас начнётся жара, и ${RX_HOT_T} секунд она не прервётся. В начале жары все копии рассыпаются, и матрицы остаются одиночными нитями. В жару прочность цепочек убывает: слабые лопнут, а кривые нуклеотиды могут распасться. Добавляй нуклеотиды в кольца на концах своих матриц, потому что каждое новое звено прибавляет цепочке прочности. В счёт пойдут матрицы твоего рода, которые переживут жару.`, k: 'hot', exam: 'r.hot' },
  4: { n: 'Род', line: `Это последняя глава. Каждая копия твоей матрицы становится новой матрицей, поэтому род удваивается: 1 → 2 → 4 → 8. Вырасти род до ${O_GOAL} матриц. Паразитов теперь больше, и копируются они быстрее. Лужа понемногу высыхает, и когда она высохнет, уровень закончится.` },
};
const RX_CHN = 4;
Object.assign(EXAM_U, { 'r.long': 'очков', 'r.err': 'очков', 'r.hot': 'матриц' });
// Паразит (REVIEW_LEVELS_4_8 Р2): короткая чужая цепочка из RX_PZ_LEN букв приплывает с берега с главы 3 (раз в RX_PZ_CD с, пока
// их меньше RX_PZ_MAX; [глава 3, глава 4]), раз в RX_PZ_EAT с тянет к себе из лужи букву своей копии; копия готова — расходится
// сразу, без тепла: новый паразит. Тепла не боится (правило игры). Зажал его связь — разорван: его буквы и копия вернулись в лужу,
// +RX_PZ_PAY ✦. Физика: короткие цепочки и правда копируются быстрее и вытесняют длинные (опыты Шпигельмана); что паразит ест
// буквы и не боится тепла — правило игры
const RX_PZ_LEN = 3, RX_PZ_MAX = [3, 6], RX_PZ_CD = [40, 25], RX_PZ_EAT = [1.6, 1.1], RX_PZ_PAY = 2;
// Магазин «одно из трёх» (REVIEW_LEVELS_4_8 Р3): в главах 2 и 3 раз в главу, цена — RX_SHOP[глава][0] ✦. «Лёд» — прохлада ×RX_ICE,
// «Пора глины» — в тепле твои матрицы тают ×RX_PORE, «Крепкое звено» — прочность звеньев ×RX_HPK, «Сито берега» — редкие буквы
// с берега наравне с частыми
const RX_ICE = 1.5, RX_PORE = .5, RX_HPK = 1.3;
const RX_UP = /** @type {Record<string, { ic: string, name: string, about: string }>} */ ({
  ice: { ic: '❄', name: 'Лёд', about: `прохлада дольше: ${O_COOL * RX_ICE} с вместо ${O_COOL}` },
  pore: { ic: '◫', name: 'Пора глины', about: 'в тепле твои матрицы тают вдвое медленнее' },
  hp: { ic: '♥', name: 'Крепкое звено', about: `прочность звеньев ×${String(RX_HPK).replace('.', ',')}` },
  rich: { ic: '⚖', name: 'Сито берега', about: 'приток приносит редкие буквы наравне с частыми' },
});
const RX_SHOP = /** @type {Record<number, [number, string[]]>} */ ({ 2: [15, ['ice', 'pore', 'hp']], 3: [25, ['ice', 'pore', 'hp', 'rich']] });
// магазин — общий компонент core.js Shop3; «Крепкое звено» сразу крепит и живые цепочки
const RX_SH3 = /** @type {Shop3Spec} */ ({ ch: RX_SHOP, up: RX_UP, at: () => P, dy: 4,
  took: (S, k) => { if (k === 'hp') for (const c of S.ch) { const was = c.pr.hp; c.pr = S.props(c); if (was > 0) c.hp *= c.pr.hp / was; } } });
// Свойства пары соседних букв — звена цепочки (автор 30.11: «разные матрицы действительно разные»; GA и AG одно и то же).
// hp — прочность (сумма по звеньям: в тепле цепочка тает, на нуле лопается по самому слабому звену), sp — скорость (среднее:
// так быстро закон «Спаривание» копирует эту матрицу, так живо она плавает), mt — плавление (сумма, секунды тепла, чтобы
// двойная нить разошлась: крепкая G–C может пережить целую фазу тепла), rot — вращение (рад/с со знаком, сумма: матрица
// крутится сама; звенья крутят в разные стороны и могут гасить друг друга), fx — особое свойство
const LINK = /** @type {Record<string, { hp: number, sp: number, mt: number, rot: number, n: string, fx?: string }>} */ ({
  CG: { hp: 3, sp: .6, mt: 2, rot: .15, n: 'крепко, медленно' }, GG: { hp: 2.5, sp: .8, mt: 1.5, rot: .25, n: 'крепко' }, CC: { hp: 2.5, sp: .8, mt: 1.5, rot: -.25, n: 'крепко' },
  AU: { hp: 1, sp: 1.5, mt: .5, rot: -.15, n: 'быстро, хрупко' }, AA: { hp: 1, sp: 1.3, mt: .5, rot: .4, n: 'быстро, крутит' }, UU: { hp: 1, sp: 1.3, mt: .5, rot: -.4, n: 'быстро, крутит' },
  AG: { hp: 1.5, sp: 1, mt: 1, rot: .3, n: 'магнит', fx: 'mag' }, AC: { hp: 1.5, sp: 1, mt: 1, rot: -.1, n: 'ремонт', fx: 'fix' },
  GU: { hp: 1.5, sp: 1, mt: 1, rot: .1, n: 'шатание', fx: 'wob' }, CU: { hp: 1.5, sp: 1, mt: 1, rot: -.3, n: 'цепкость', fx: 'grip' },
});
// особые свойства: значок у матрицы, имя и что делает (стоп-кадр при первом появлении)
const FX = /** @type {Record<string, [string, string, string]>} */ ({
  mag: ['◎', 'Магнит', 'звено G–A притягивает к матрице букву, нужную для следующей пары'],
  fix: ['✚', 'Ремонт', 'в прохладе звено A–C понемногу восстанавливает прочность цепочки'],
  wob: ['≈', 'Шатание', 'звено G–U позволяет поставить G напротив U. Копию так собрать легче, но она выйдет не такой, как матрица'],
  grip: ['⚓', 'Цепкость', 'звено C–U не даёт недостроенной копии рассыпаться в тепле'],
});
const linkK = (/** @type {string} */ a, /** @type {string} */ b) => [a, b].sort().join('');
// O_HYD — сколько прочности в секунду тепла теряет одиночная цепочка (двойная — вдвое меньше); O_FIX — ремонт за звено A–C в прохладе;
// O_MAG — тяга магнита за звено G–A (радиус O_MAG_R)
const O_HYD = .35, O_FIX = .15, O_MAG = 1.2, O_MAG_R = 10;

const Rna = {
  key: 'rna', name: 'Мир РНК', bg: [6, 30, 30], sling: true,
  controls: 'Букву в остов: нуклеотид · нуклеотид: в другой, в конец или в пару · зажать связь: разорвать',
  gest() { return { obj: 'буква или нуклеотид: оттянуть, отпустить · связь цепочки: зажать, разорвать', empty: 'тянуть: карта' }; },

  enter(prev) {
    this.n = []; this.ch = []; this.floats = []; this.t = 0; this.clock = 0; this.doneAt = null; this.endCd = -1; this.advanced = false; this.cheated = false; this.failed = false;
    this.kn = 0; this.uni = []; this.uniOff = new Set(); this.spent = 0; this.res = new Set(); this.tk = {}; this.banner = -1.5; this.autoCd = 1; this.dripT = O_DRIP;
    this.st = { bonds: 0, ext: 0, pairs: 0, bad: 0, dup: 0, split: 0, hand: 0, auto: 0, cleanDup: 0, long: 0, tear: 0, pop: 0, best: 0, swept: 0, ntHand: 0, ntAuto: 0, crook: 0, crookAuto: 0, decay: 0, crookCopy: 0, pz: 0, pzKill: 0, pzEat: 0 }; this.made = new Set(NT_L); this.nAutoT = RX_NAUTO; this.flowT = RX_FLOW; this.fullShown = false; this.warm = false; this.cyc = 0; this.warned = false; this.life = R_LIFE;
    P.vx = P.vy = 0; if (!prev) P.x = P.y = 0;
    this.C = { x: P.x, y: P.y };
    // сырьё — застывший бульон «Органики» (prev.frozen): ровные и кривые нуклеотиды по буквам, свободные основания и остовы ×CARRY_K.rna;
    // без него (уровень с нуля) — бульон по умолчанию: по 10 ровных и по 2 кривых каждой буквы, по 5 оснований, 20 остовов
    const fz = prev && prev.frozen ? prev.frozen : null, K = CARRY_K.rna;
    const Z = () => /** @type {Record<string, number>} */ ({ A: 0, U: 0, G: 0, C: 0 });
    const nt = Z(), cr = Z(), bs = Z(); let ns = 0;
    if (fz) { for (const l of NT_L) { nt[l] = (fz.nt[l] || 0) * K; cr[l] = (fz.cr[l] || 0) * K; bs[l] = (fz.b[l] || 0) * K; } ns = (fz.s || 0) * K; }
    else { for (const l of NT_L) { nt[l] = 10; cr[l] = 2; bs[l] = 5; } ns = 20; }
    this.fromSoup = fz ? fz.done : null;
    // частая пара букв — та, которой в бульоне больше (A–U или G–C): копия ест те же буквы
    const sum = (/** @type {string[]} */ L) => L.reduce((t, l) => t + nt[l] + cr[l] + bs[l], 0);
    this.rich = sum(['A', 'U']) >= sum(['G', 'C']) ? ['A', 'U'] : ['G', 'C']; this.poor = NT_L.filter(l => !this.rich.includes(l));
    const at = () => { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * O_POOL * .8; return [this.C.x + Math.cos(a) * d, this.C.y + Math.sin(a) * d]; };
    for (const l of NT_L) {
      for (let i = 0; i < nt[l]; i++) this.addNt(l, ...at());
      for (let i = 0; i < cr[l]; i++) this.addNt(l, ...at()).cr = true;
      for (let i = 0; i < bs[l]; i++) this.addPart('b', l, ...at());
    }
    for (let i = 0; i < ns; i++) this.addPart('s', '', ...at());
    this.startN = NT_L.reduce((t, l) => t + bs[l], 0); this.startS = ns; // для притока: сколько частей было в начале
    const tot = NT_L.reduce((t, l) => t + nt[l] + cr[l], 0), nc = NT_L.reduce((t, l) => t + cr[l], 0);
    this.startMsg = (fz ? `из застывшего бульона${K > 1 ? ` ×${K}` : ''}: ` : 'с нуля: ') + `нуклеотидов ${tot} (кривых ${nc}) · оснований ${this.startN}, остовов ${ns}` +
      ` · много ${this.rich.join(' и ')}, мало ${this.poor.join(' и ')}`;
    this.shown = false;
    // главы и проверки (core.js Exam), паразиты, магазин «одно из трёх»
    this.chap = 0; this.chapAt = -99; this.praised = 0; this.exCh = 0; this.exT = 0; this.exRun = null; this.exRes = {}; this.exShow = null;
    this.got = {}; this.pzT = 4; this.picks = new Set(); this.ups = new Set(); this.exFeedT = 0;
    this.stars = pickStars(this.starPool());
    this.sl = new Sling(this);
  },
  addNt(l, x, y) { const o = { k: 'nt', l, x, y, vx: randn() * .8, vy: randn() * .8, age: 0, dead: false, thrown: 9, held: false, bad: 0 }; this.n.push(o); return o; },
  // часть нуклеотида: 'b' — основание (буква), 's' — остов (сахар рибоза с фосфатом)
  addPart(k, l, x, y) { const o = this.addNt(l, x, y); o.k = k; if (k === 's') { o.a = Math.random() * TAU; o.w = (Math.random() * 2 - 1) * O_SPIN; } return o; },
  // основание с берега: частые буквы чаще
  letter() { return Math.random() < (this.ups && this.ups.has('rich') ? .5 : 2 * O_RICH) ? this.rich[Math.floor(Math.random() * 2)] : this.poor[Math.floor(Math.random() * 2)]; },
  // сколько в луже: свободные основания по буквам (с ровными нуклеотидами этой буквы) и остовы
  stock() {
    const n = /** @type {Record<string, number>} */ ({ A: 0, U: 0, G: 0, C: 0 }); let s = 0;
    for (const o of this.n) { if (o.dead) continue; if (o.k === 's') s++; else if (o.k === 'b' || !o.cr) n[o.l]++; }
    return { n, s };
  },
  // основание село в сахар со стороны метки? h.bx, h.by — где был брошенный в миг касания, h.tt — через сколько секунд
  /** @param {any} b @param {any} h */
  straight(b, h) {
    const bx = h.bx ?? b.x, by = h.by ?? b.y, tt = h.tt || 0, sb = b.k === 's', s = sb ? b : h.o;
    const ang = (s.a || 0) + (s.w || 0) * tt, d = sb ? Math.atan2(h.o.y - by, h.o.x - bx) : Math.atan2(by - h.o.y, bx - h.o.x);
    return Math.abs(Math.atan2(Math.sin(d - ang), Math.cos(d - ang))) < O_SOCK;
  },
  // основание + остов — нуклеотид; руками и ровно — буква «сделана»: дальше лужа собирает её сама; cr — кривой
  /** @param {any} a @param {any} o @param {boolean} me @param {boolean} [cr] */
  assemble(a, o, me, cr = false) {
    const l = a.k === 'b' ? a.l : o.l, x = o.x, y = o.y;
    a.dead = o.dead = true; const n = this.addNt(l, x, y); a.into = o.into = n; // кадр о части — на нуклеотиде (урок 127)
    n.age = 1; n.vx = (a.vx + o.vx) * .15; n.vy = (a.vy + o.vy) * .15; n.cr = cr;
    fxRing(x, y, 1.2, cr ? [255, 150, 90] : NT[l], 5, .35); Sfx.play(cr ? 'fizzle' : 'snap');
    if (cr) { if (me) { this.st.crook++; this.float(x, y - 1.5, `кривой ${l}: целься в светлую дугу`, [255, 170, 110], 13); } else this.st.crookAuto++; }
    else if (me) {
      const fresh = !this.made.has(l); this.made.add(l); this.st.ntHand++; this.kn += 1;
      this.float(x, y - 1.5, fresh ? `нуклеотид ${l}: дальше лужа соберёт сама` : `нуклеотид ${l}`, NT[l], 13);
      this.spot(n, 'Нуклеотид', 'буква соединилась с остовом, и получился нуклеотид. Остовы нуклеотидов умеют сцепляться друг с другом, и так растёт цепочка.');
    } else this.st.ntAuto++;
    return n;
  },
  // лужа повторяет: ближайшие основание сделанной буквы и остов — в нуклеотид
  autoNt() {
    const S = this.n.filter(o => this.idle(o) && o.k === 's' && !(o.res && o.res.fly)); let best = null, bd = O_NAUTO_R;
    for (const b of this.n) { if (!this.idle(b) || b.k !== 'b' || !this.made.has(b.l)) continue; for (const s of S) { const d = Math.hypot(b.x - s.x, b.y - s.y); if (d < bd) { bd = d; best = [b, s]; } } }
    if (!best) return;
    const [b, s] = best; s.res = b;
    this.flyTo(b, () => s.dead || s.held ? null : [s.x, s.y], () => {
      if (s.dead || b.dead) return;
      const n = this.assemble(b, s, false, Math.random() < O_CROOK);
      this.spot(n, 'Лужа повторяет', 'лужа сама соединяет буквы с остовами в нуклеотиды, но вслепую, поэтому часть нуклеотидов выходит кривой.');
    });
  },
  // матрица кормит лужу: рядом рождаются буква, нужная её копии (пара случайной её буквы), и остов
  /** @param {number} dt */
  feed(dt) {
    for (const c of this.ch) {
      if (c.dead || !this.isTpl(c)) continue;
      if (this.n.length >= O_FULL) return; // матриц много: каждое рождение смотрит, есть ли место (урок 142)
      if ((c.feedT = (c.feedT || 0) + dt * (c.cp && c.cp.length === c.s.length ? 2 : 1)) < O_FEED) continue;
      c.feedT = 0;
      const [x, y] = this.pos(c, Math.floor(Math.random() * c.s.length)), a = Math.random() * TAU, l = PAIR[c.s[Math.floor(Math.random() * c.s.length)]];
      const b = this.addPart('b', l, x + Math.cos(a) * 3.5, y + Math.sin(a) * 3.5), s = this.addPart('s', '', x - Math.cos(a) * 3.5, y - Math.sin(a) * 3.5);
      b.age = s.age = 0; b.thrown = s.thrown = 9;
      if (inView(x, y, 0)) { fxRing(x, y, 2.5, [150, 220, 255], 8, .4); this.spot(b, 'Матрица кормит лужу', 'вокруг матрицы реакции идут быстрее, и рядом с ней появляются остовы и буквы, нужные для её копии. Чем больше у тебя матриц, тем больше нового материала в луже.'); }
    }
  },
  // подплыть к цели: to() — где она сейчас (null — цели нет, полёт отменён), done — что случится по прибытии
  /** @param {any} o @param {() => number[] | null} to @param {() => void} done */
  flyTo(o, to, done) {
    const p = to(); if (!p) return false;
    o.fly = { t: 0, T: clamp(Math.hypot(p[0] - o.x, p[1] - o.y) / O_FLY_V, .4, 1.2), x0: o.x, y0: o.y, to, done }; return true;
  },
  // свободное: не в руке и не в полёте
  /** @param {any} o */
  idle(o) { return !o.dead && !o.held && !o.fly; },
  float(x, y, txt, c = [140, 220, 255], sz = 13) { this.floats.push({ x, y, t: 0, txt, c, sz }); Fly.from(x, y, txt); },

  // ---------- геометрия цепочки ----------
  // i-й нуклеотид цепочки (x, y — её середина); пара i — сбоку, на расстоянии O_PW
  pos(c, i, a = c.a) { const k = (i - (c.s.length - 1) / 2) * O_D; return [c.x + Math.cos(a) * k, c.y + Math.sin(a) * k]; },
  slot(c, i, a = c.a) { const [x, y] = this.pos(c, i, a); return [x - Math.sin(a) * O_PW, y + Math.cos(a) * O_PW]; },
  isTpl(c) { return c.s.length >= O_TPL && !c.pz; },
  // следующая пара матрицы (индекс) или −1; в главе 1 пар ещё нет (копия — глава 2)
  nextSlot(c) { return this.isTpl(c) && !this.warm && this.chap >= 2 && (!c.cp || c.cp.length < c.s.length) ? (c.cp ? c.cp.length : 0) : -1; },
  // kr — какие буквы цепочки кривые
  newChain(s, x, y, a, mine, gen, kr = s.map(() => false)) {
    const c = { s, kr, x, y, a, vx: 0, vy: 0, w: 0, cp: null, cph: 0, mine, gen, age: 0, dead: false, bad: 0, hand: 0, held: false, thrown: 9, heat: 0, lawT: 0, hp: 0, pr: /** @type {any} */ (null) };
    c.pr = this.props(c); c.hp = c.pr.hp; this.ch.push(c); return c;
  },
  // свойства цепочки по звеньям: прочность, скорость, плавление, особые (сколько звеньев каждого)
  props(c) {
    const L = c.s.slice(1).map((l, i) => LINK[linkK(c.s[i], l)]), fx = /** @type {Record<string, number>} */ ({});
    for (const k of L) if (k.fx) fx[k.fx] = (fx[k.fx] || 0) + 1;
    return { hp: L.reduce((s, k, i) => s + k.hp * this.crK(c, i + 1), 0) * (this.ups && this.ups.has('hp') ? RX_HPK : 1), sp: L.length ? L.reduce((s, k) => s + k.sp, 0) / L.length : 1, mt: L.reduce((s, k) => s + k.mt, 0), rot: Math.round(L.reduce((s, k) => s + k.rot, 0) * 100) / 100, fx };
  },
  // звено перед буквой i: с кривым нуклеотидом — слабее
  crK(c, i) { return c.kr && (c.kr[i - 1] || c.kr[i]) ? O_CROOK_HP : 1; },
  // буквы, что встают напротив t: своя пара; с шатанием — ещё G·U
  fits(c, t, l) { return l === PAIR[t] || (!!c.pr.fx.wob && ((t === 'G' && l === 'U') || (t === 'U' && l === 'G'))); },
  // разорвать цепочку перед звеном k (1…длина−1): куски — цепочки, одиночки — свободные нуклеотиды; копия — врассыпную; hpK — доля прочности кускам
  cut(c, k, hpK = -1) { return this.pieces(c, [[0, k], [k, c.s.length]], hpK); },
  // цепочка распадается на куски [от, до) — что вне кусков, пропадает (о нём заботится зовущий)
  /** @param {any} c @param {number[][]} R @param {number} [hpK] */
  pieces(c, R, hpK = -1) {
    const pts = c.s.map((/** @type {any} */ _, /** @type {number} */ i) => this.pos(c, i)), frac = hpK >= 0 ? hpK : c.pr.hp > 0 ? clamp(c.hp / c.pr.hp, 0, 1) : 1;
    this.dropCopy(c);
    c.dead = true; this.ch = this.ch.filter(q => q !== c);
    /** @type {any[]} */ const out = [];
    // род (gen, cpd) — одному, большему куску (при равных — первому): иначе разрыв матрицы рода давал две матрицы рода (REVIEW_NEON_9 б3, урок 276)
    const big = R.reduce((m, r, i) => (r[1] - r[0] > R[m][1] - R[m][0] ? i : m), 0);
    for (const [ri, [a, b]] of R.entries()) {
      if (b <= a) continue;
      const s = c.s.slice(a, b), kr = c.kr.slice(a, b);
      if (s.length === 1) { const o = this.addNt(s[0], pts[a][0], pts[a][1]); o.age = 1; o.vx = randn() * 2; o.vy = randn() * 2; o.cr = kr[0]; continue; }
      const mx = (pts[a][0] + pts[b - 1][0]) / 2, my = (pts[a][1] + pts[b - 1][1]) / 2, d = this.newChain(s, mx, my, c.a, c.mine, ri === big ? c.gen : 0, kr); if (ri === big && c.cpd) d.cpd = true; if (c.tplPaid) d.tplPaid = true;
      d.hp = d.pr.hp * frac; d.age = 1; d.vx = c.vx + (a ? 1 : -1) * Math.cos(c.a) * 1.5; d.vy = c.vy + (a ? 1 : -1) * Math.sin(c.a) * 1.5; out.push(d);
    }
    if (out[0]) c.into = out[0]; // стоп-кадр о лопнувшей цепочке — на её куске (урок 127)
    return out;
  },
  // недостроенная копия — врассыпную, кривые остаются кривыми
  /** @param {any} c */
  dropCopy(c) {
    if (c.cp) c.cp.forEach((/** @type {string} */ l, /** @type {number} */ i) => { const [x, y] = this.slot(c, i), o = this.addNt(l, x, y); o.age = 1; o.cr = !!(c.cpk && c.cpk[i]); });
    c.cp = null; c.cpk = null; c.cph = 0;
  },
  // кривой в цепочке распался (тепло): на его месте основание и остов, цепочка рвётся надвое
  /** @param {any} c @param {number} i */
  decay(c, i) {
    const [x, y] = this.pos(c, i), l = c.s[i];
    this.pieces(c, [[0, i], [i + 1, c.s.length]]);
    this.addPart('b', l, x - .6, y).age = 1; this.addPart('s', '', x + .6, y).age = 1;
    this.st.decay++; fxRing(x, y, 1.5, [255, 150, 90], 7, .45); Sfx.play('fizzle');
    if (inView(x, y, 0)) this.float(x, y - 1.5, `кривой ${l} распался: цепочка порвалась`, [255, 160, 120], 13);
    this.spot({ x, y, R: 3 }, 'Распад', 'в тепле кривой нуклеотид может распасться на букву и остов, и тогда цепочка рвётся в этом месте. Ровные нуклеотиды в тепле не распадаются.');
  },
  // твоего рода — матрицы, что вышли из твоих рук и уже копировались (cpd), и их копии с твоей парой (gen > 0): род растёт
  // удвоением 1 → 2 → 4 → 8, а не цепочками рукой (с глав, урок NNN: «Длинная нить» строит их десятками).
  // Кривая матрица тоже в счёт (копируется), но она хрупкая: слабые звенья, распад в тепле
  kin() { return this.ch.filter(c => this.isKin(c)).length; },
  /** @param {any} c */
  isKin(c) { return !c.dead && c.mine && this.isTpl(c) && (c.gen > 0 || !!c.cpd); },

  // ---------- рогатка ----------
  bodies() { return this.doneAt !== null ? [] : [...this.n.filter(o => !o.dead && !o.fly && o.age > .3), ...this.ch.filter(c => !c.dead)]; },
  grabR() { return O_R + 14 / cam.z; },
  pickAt(x, y) {
    if (this.doneAt !== null) return null;
    const r = O_R + 14 / cam.z, d = (/** @type {number} */ px, /** @type {number} */ py) => Math.hypot(px - x, py - y);
    const near = this.n.filter(o => !o.dead && !o.fly && o.age > .3 && d(o.x, o.y) < r).sort((u, v) => d(u.x, u.y) - d(v.x, v.y)), o = near.find(o => o.k === 'nt');
    if (o) return o;
    let best = null, bd = O_R + 8 / cam.z;
    for (const c of this.ch) if (!c.dead) for (let i = 0; i < c.s.length; i++) { const [px, py] = this.pos(c, i), q = d(px, py); if (q < bd) { bd = q; best = c; } }
    return best || near[0] || null; // часть (основание, остов) — только если рядом нет нуклеотида и цепочки
  },
  // зажать на связи взятой цепочки — разорвать её
  lpAt(b, x, y) {
    if (!b.s || this.doneAt !== null) return null;
    let k = -1, bd = O_D * .8;
    for (let i = 1; i < b.s.length; i++) { const [p, q] = [this.pos(b, i - 1), this.pos(b, i)], dd = Math.hypot((p[0] + q[0]) / 2 - x, (p[1] + q[1]) / 2 - y); if (dd < bd) { bd = dd; k = i; } }
    if (k < 0) return null;
    const [p, q] = [this.pos(b, k - 1), this.pos(b, k)];
    return { x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2, label: b.pz ? 'разорвать паразита' : `разорвать ${b.s[k - 1]}–${b.s[k]}`, k };
  },
  lp(b, x, y) {
    const t = this.lpAt(b, x, y); if (!t) return false;
    if (b.pz) { this.killPz(b); return true; }
    if (b.kr[t.k - 1] || b.kr[t.k]) Tips.did('rna:crook');
    this.cut(b, t.k); this.st.tear++; Tips.did('rna:tear');
    fxRing(t.x, t.y, 1.2, [255, 170, 120], 6, .4); Sfx.play('snap'); this.float(t.x, t.y - 1.5, `✂ ${t.label.replace('разорвать ', '')}`, [255, 170, 120], 13);
    return true;
  },
  full() { return slingFullPx() / cam.z; },
  vmax() { return O_VMAX; },
  damp() { return .5; },
  hold(b) { b.held = true; b.vx = b.vy = 0; },
  launch(b, vx, vy) { b.held = false; b.vx = vx; b.vy = vy; b.thrown = b.s ? 0 : 0; if (b.s) { b.w = 0; } },
  // во что попадёт нуклеотид, летящий из (x, y): {t: 'nt' | 'end' | 'start' | 'pair' | 'side', o, i, x, y} или null;
  // 'end' — кольцо за последней буквой, 'start' — кольцо перед первой (i = −1): цепочка растёт с обоих концов (автор 07.12, урок 290)
  // t — через сколько секунд (пунктир): цепочка повернётся на вращение × t, туда и бить
  // части нуклеотида (основание, остов) и готовое (нуклеотид, цепочка) друг друга не задевают — проходят насквозь
  // (автор 02.12: «основы нуклеотидов и остовы не должны задевать готовые нуклеотиды, сейчас они спотыкаются»)
  // N, C — среди кого искать (predict сужает до тех, кто у линии броска)
  touch(b, x, y, t = 0, N = this.n, C = this.ch) {
    const r2 = (2 * O_R) * 1.05, part = b.k === 'b' || b.k === 's';
    if (!part) for (const c of C) {
      if (c.dead || c === b) continue;
      const a = c.a + (c.held ? 0 : c.w * t), j = this.nextSlot(c);
      if (c.pz) { for (let i = 0; i < c.s.length; i++) { const [px, py] = this.pos(c, i, a); if (Math.hypot(px - x, py - y) < r2) return { t: 'side', o: c, i, x: px, y: py }; } continue; } // паразит: только отскок
      if (j >= 0) { const [sx, sy] = this.slot(c, j, a); if (Math.hypot(sx - x, sy - y) < r2 * 1.15) return { t: 'pair', o: c, i: j, x: sx, y: sy }; }
      if (!c.cp && c.s.length < O_MAX) {
        const [ex, ey] = this.pos(c, c.s.length, a), [lx, ly] = this.pos(c, c.s.length - 1, a); if (Math.hypot(ex - x, ey - y) < r2 * 1.1 || Math.hypot(lx - x, ly - y) < r2 * .9) return { t: 'end', o: c, i: c.s.length, x: ex, y: ey };
        const [bx, by] = this.pos(c, -1, a), [fx, fy] = this.pos(c, 0, a); if (Math.hypot(bx - x, by - y) < r2 * 1.1 || Math.hypot(fx - x, fy - y) < r2 * .9) return { t: 'start', o: c, i: -1, x: bx, y: by };
      }
      for (let i = 0; i < c.s.length; i++) { const [px, py] = this.pos(c, i, a); if (Math.hypot(px - x, py - y) < r2) return { t: 'side', o: c, i, x: px, y: py }; }
    }
    for (const o of N) if (o !== b && this.idle(o) && (o.k === 'nt') === !part && Math.hypot(o.x - x, o.y - y) < r2) return { t: 'nt', o, i: 0, x: o.x, y: o.y, bx: x, by: y, tt: t };
    return null;
  },
  // вердикт удара: [подпись, цвет, получится ли]
  verdict(b, h, v) {
    if (b.k !== 'nt' || (h.t === 'nt' && h.o.k !== 'nt')) { // части нуклеотида: основание только в остов (и наоборот)
      if (h.t !== 'nt') return ['сначала нуклеотид: брось букву в остов', [200, 205, 225], false];
      const ks = [b.k, h.o.k].sort().join('');
      if (ks === 'bs') { const l = b.k === 'b' ? b.l : h.o.l; return v < O_EA ? ['слабо: оттянуть сильнее', [255, 200, 110], false] : this.straight(b, h) ? [`нуклеотид ${l}`, [140, 240, 170], true] : [`криво: ${l} мимо дуги остова`, [255, 170, 110], true]; }
      if (ks === 'bb') return ['буквы не сцепляются: нужен остов', [200, 205, 225], false];
      if (ks === 'ss') return ['остову нужна буква', [200, 205, 225], false];
      return ['сначала нуклеотид: брось букву в остов', [200, 205, 225], false];
    }
    if (h.t === 'side') return h.o.pz ? ['отскочит: паразита можно только разорвать, зажав его связь', [255, 130, 170], false] : ['в бок отскочит: бросай в конец или в пару', [200, 205, 225], false];
    if (h.t === 'pair') {
      const t = h.o.s[h.i], need = PAIR[t];
      if (!this.fits(h.o, t, b.l)) return [`не пара: к ${t} подходит только ${need}`, [255, 140, 120], false];
      if (v < O_EA) return ['слабо: оттянуть сильнее', [255, 200, 110], false];
      if (b.cr) return [`пара ${t}–${b.l}: кривая, слабое звено копии`, [255, 170, 110], true];
      if (h.o.kr[h.i]) return [`пара к кривому ${t}: может выйти кривой`, [255, 200, 130], true];
      return b.l === need ? [`пара ${t}–${b.l}`, [140, 240, 170], true] : [`пара ${t}·${b.l}: шатание, копия выйдет другой`, [130, 220, 255], true];
    }
    if (v < O_EA) return ['слабо: оттянуть сильнее', [255, 200, 110], false];
    const e = h.t === 'end', st = h.t === 'start', at = st ? 'в начало цепочки' : e ? `в цепочку: ${h.o.s.length + 1}-й` : '';
    if (b.cr || (h.t === 'nt' && h.o.cr)) return e || st ? [`криво: ${at.replace('в цепочку: ', '')}, слабое звено`, [255, 170, 110], true] : [`криво: связь ${b.l}–${h.o.l} слабая`, [255, 170, 110], true];
    // что выйдет за звено — до броска: свойство решает, какую букву брать (урок 142)
    const p = e ? h.o.s[h.o.s.length - 1] : b.l, q = e ? b.l : st ? h.o.s[0] : h.o.l, lk = `${p}–${q}: ${LINK[linkK(p, q)].n}`;
    if ((e && h.o.kr[h.o.s.length - 1]) || (st && h.o.kr[0])) return [`${at}, к кривому: звено слабое`, [255, 170, 110], true];
    return e || st ? [`${at} · ${lk}`, [140, 240, 170], true] : [`связь ${lk}`, [140, 240, 170], true];
  },
  // кто у линии броска: полёт прямой, дальше v·dt·k / (1 − k) тело не улетит; R — сколько до центра (урок 142: перебор 240 тел
  // на каждом из 200 шагов стоил 6–7 мс)
  nearLine: Orgs.nearLine,
  predict(b, vx, vy) {
    const pts = [[b.x, b.y]], dt = 1 / 60, k = Math.exp(-this.damp() * dt);
    if (b.s) { let x = b.x, y = b.y, ux = vx, uy = vy; for (let n = 0; n < 120; n++) { x += ux * dt; y += uy * dt; ux *= k; uy *= k; if (n % 4 === 3) pts.push([x, y]); } return { pts, x, y, label: 'передвинуть цепочку', c: [200, 205, 225], hit: false }; }
    let x = b.x, y = b.y, ux = vx, uy = vy;
    const at = this.nearLine(b, vx, vy, k), N = this.n.filter(o => at(o, 2.2 * O_R)), C = this.ch.filter(c => at(c, (c.s.length + 1) / 2 * O_D + O_PW + 3 * O_R));
    for (let n = 0; n < 200; n++) {
      x += ux * dt; y += uy * dt; ux *= k; uy *= k;
      if (n % 4 === 3) pts.push([x, y]);
      const h = this.touch(b, x, y, (n + 1) * dt, N, C);
      if (h) { pts.push([x, y]); const [label, c] = this.verdict(b, h, Math.hypot(ux, uy)); return { pts, x: h.x, y: h.y, label, c, hit: true }; }
    }
    return { pts, x, y, label: '', c: [200, 205, 225] };
  },

  // ---------- реакции ----------
  /** @param {any} b @param {any} h @param {'hand' | 'auto'} src */
  hit(b, h, src) {
    const v = Math.hypot(b.vx, b.vy), [lab, , ok] = this.verdict(b, h, src === 'auto' ? O_VMAX : v);
    const part = b.k !== 'nt' || (h.t === 'nt' && h.o.k !== 'nt');
    if (ok && part) { this.assemble(b, h.o, src === 'hand', !this.straight(b, h)); return; }
    if (!ok && part && src === 'hand') this.float(h.x, h.y - 1.5, lab, [200, 210, 225], 12);
    if (!ok) { // отскок
      const dx = b.x - h.x, dy = b.y - h.y, L = Math.hypot(dx, dy) || 1; b.vx = dx / L * Math.max(3, v * .4); b.vy = dy / L * Math.max(3, v * .4); b.thrown = 9;
      if (h.t === 'pair' && !this.fits(h.o, h.o.s[h.i], b.l)) { this.st.bad++; h.o.bad++; this.exMiss(h); this.float(h.x, h.y - 1.5, `не пара: к ${h.o.s[h.i]} подходит только ${PAIR[h.o.s[h.i]]}`, [255, 150, 130], 13); this.spot(h.o, 'Пары', 'напротив буквы матрицы встаёт только её пара: напротив A встаёт U, напротив G встаёт C, и наоборот. Поэтому копия повторяет матрицу.'); Sfx.play('fizzle'); }
      return;
    }
    b.dead = true; Sfx.play('snap');
    const me = src === 'hand';
    if (h.t === 'nt') { // две буквы — цепочка
      h.o.dead = true; const a = Math.atan2(h.o.y - b.y, h.o.x - b.x);
      const c = this.newChain([b.l, h.o.l], (b.x + h.o.x) / 2, (b.y + h.o.y) / 2, a, me, 0, [!!b.cr, !!h.o.cr]); this.linkNote(c, 1); c.vx = (b.vx + h.o.vx) * .15; c.vy = (b.vy + h.o.vy) * .15; c.hand = me ? 1 : 0;
      this.st.bonds++; if (me) { this.kn += 1; Tips.did('rna:bond'); this.exLink(h, 1, 2); } else Uni.pay(this, 'clay', 1); fxRing(h.x, h.y, 1.5, [140, 240, 170], 6, .4);
      this.float(h.x, h.y - 1.5, `${b.l}–${h.o.l}: цепочка`, [140, 240, 170], 13);
      this.spot(c, 'Цепочка', 'два нуклеотида сцепились в цепочку. На обоих её концах светятся кольца: отпускай новые нуклеотиды в любое из них, и цепочка вырастет с этой стороны.');
    } else if (h.t === 'end' || h.t === 'start') {
      const c = h.o, sg = h.t === 'end' ? 1 : -1; // середина сдвигается к новой букве: стоящие буквы на местах
      if (sg > 0) { c.s.push(b.l); c.kr.push(!!b.cr); } else { c.s.unshift(b.l); c.kr.unshift(!!b.cr); }
      c.x += sg * Math.cos(c.a) * O_D / 2; c.y += sg * Math.sin(c.a) * O_D / 2;
      const was = c.pr.hp; c.pr = this.props(c); c.hp += c.pr.hp - was; this.linkNote(c, sg > 0 ? c.s.length - 1 : 1);
      this.st.ext++; if (me) { this.kn += 1; c.mine = true; Tips.did('rna:grow'); this.exLink(h, c.s.length > O_TPL ? 2 : 1, c.s.length); } else Uni.pay(this, 'clay', 1); this.st.long = Math.max(this.st.long, c.s.length);
      fxRing(h.x, h.y, 1.2, [140, 240, 170], 5, .35);
      if (me && !Spot.had('Букв мало') && this.poor.includes(b.l)) { const sk = this.stock().n; this.spot(c, 'Букв мало', `в этой луже мало букв ${this.poor.join(' и ')} (${this.poor.map(l => l + ' ' + sk[l]).join(', ')}) и много ${this.rich.join(' и ')}. Копия матрицы из ${this.poor.join(' и ')} тоже собирается из ${this.poor.join(' и ')}, потому что эти буквы пары друг другу. Такая матрица ${this.poor.includes('G') ? 'крепче других' : 'копируется быстрее других, но она хрупче'}, однако букв на все её копии может не хватить. Сколько букв осталось, написано над лавкой.`); }
      if (c.s.length === O_TPL) {
        this.float(h.x, h.y - 1.5, 'матрица готова, по ней можно собрать копию', GOLD, 15); if (me && !c.tplPaid) { this.kn += 5; c.tplPaid = true; } // +5 ✦ — раз на цепочку и её куски (урок 276)
        this.spot(c, 'Матрица', `в цепочке ${O_TPL} букв, и она стала матрицей, то есть образцом для копии. Копию собирают, ставя напротив каждой буквы матрицы её пару: напротив A встаёт U, напротив G встаёт C. Собирать копию ты научишься в следующей главе.`);
      }
    } else if (h.t === 'pair') {
      // пара к кривому через раз выходит кривой: изъян матрицы переходит в копию
      const c = h.o, ck = !!b.cr || (c.kr[h.i] && Math.random() < O_CROOK_COPY); (c.cp || (c.cp = [])).push(b.l); (c.cpk || (c.cpk = [])).push(ck); this.st.pairs++;
      if (ck) { this.st.crookCopy++; if (inView(h.x, h.y, 0)) this.float(h.x, h.y - 1.5, b.cr ? 'кривая пара: слабое звено копии' : `напротив кривого ${c.s[h.i]}: копия кривая`, [255, 170, 110], 12); }
      if (me) { this.kn += 2; this.st.hand++; Tips.did('rna:pair'); c.cph = (c.cph || 0) + 1; this.exPair(h); } else { this.st.auto++; Uni.pay(this, 'pair', 1); } // автоматика — через закон, на прилёте (урок 124)
      fxRing(h.x, h.y, 1.2, [140, 240, 170], 5, .35);
      if (c.cp.length === c.s.length) {
        this.st.dup++; if (!c.bad && c.cph === c.s.length) this.st.cleanDup++;
        if (this.exRun && this.exRun.k === 'err') { this.exDup(c); return; } // «Без ошибки»: копия засчитана и рассыпалась
        if (c.cph) this.kn += 10; Sfx.play('upgrade'); // ★ и ✦ — копии с твоей рукой
        const [mx, my] = this.pos(c, c.s.length / 2); this.float(mx, my - 3, 'двойная нить готова и в тепле разойдётся надвое', GOLD, 15);
        this.spot(c, 'Двойная нить', 'копия готова и держится за матрицу, вместе они образуют двойную нить. Когда придёт тепло, нити разойдутся, и каждая станет отдельной матрицей.');
      }
    }
  },
  // звено родилось: подпись свойства; особое — стоп-кадр при первом появлении @param {any} c @param {number} i
  linkNote(c, i) {
    const k = LINK[linkK(c.s[i - 1], c.s[i])], [p, q] = [this.pos(c, i - 1), this.pos(c, i)], x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2;
    if (this.crK(c, i) < 1) { this.float(x, y - 1.2, `${c.s[i - 1]}–${c.s[i]}: кривое, слабое`, [255, 170, 110], 12); return; }
    this.float(x, y - 1.2, `${c.s[i - 1]}–${c.s[i]}: ${k.n}`, k.fx ? [130, 220, 255] : k.hp >= 2.5 ? [200, 220, 255] : [255, 225, 150], 12);
    if (k.fx && this.st.dup > 0) this.spot({ x, y, R: 3 }, FX[k.fx][1], FX[k.fx][2]); // особые звенья — когда копия уже понятна, не стопкой на старте
  },
  // начало тепла: недостроенная копия рассыпается (кроме цепких), её буквы снова свободны
  melt() {
    // свободный кривой нуклеотид распадается обратно: основание и остов
    for (const o of this.n) if (!o.dead && !o.held && o.k === 'nt' && o.cr) { o.dead = true; o.fly = null; this.addPart('b', o.l, o.x - .6, o.y).age = 1; this.addPart('s', '', o.x + .6, o.y).age = 1; }
    for (const c of this.ch) if (!c.dead && !c.pz && c.cp && c.cp.length < c.s.length && !c.pr.fx.grip) this.dropCopy(c);
  },
  // двойная нить набрала тепла (плавление) — расходится: копия становится цепочкой (её буквы — пары матрицы), обе — матрицы
  split() { for (const c of [...this.ch]) if (!c.dead && c.cp && c.cp.length === c.s.length) this.splitOne(c); },
  splitOne(c) {
    {
      // копия твоего рода — если в ней есть хоть одна твоя пара (урок 124: закон помогает, но мир РНК строит рука)
      const kin = c.mine && (c.cph || 0) > 0;
      const nx = -Math.sin(c.a), ny = Math.cos(c.a), sx = c.x + nx * O_PW, sy = c.y + ny * O_PW, d = this.newChain(c.cp.slice(), sx, sy, c.a, kin, c.gen + 1, c.cp.map((/** @type {string} */ _, /** @type {number} */ i) => !!(c.cpk && c.cpk[i])));
      d.age = 1; // копия была видна второй нитью: не проявляется заново (под стоп-кадром мир стоит, с age 0 её не видно)
      d.vx = nx * 2.4; d.vy = ny * 2.4; c.vx -= nx * 1.2; c.vy -= ny * 1.2; c.cp = null; c.cpk = null; c.cph = 0; c.bad = 0; c.heat = 0; c.cpd = true;
      this.st.split++; if (kin) this.kn += 5; fxRing(sx, sy, 2, [255, 190, 120], 9, .5); this.st.best = Math.max(this.st.best, d.pr.hp, c.pr.hp);
      if (kin || !c.mine) this.float(sx, sy - 3, 'нити разошлись: две матрицы', [255, 210, 150], 14);
      else { this.st.alien = (this.st.alien || 0) + 1; this.float(sx, sy - 3, 'в этой копии нет твоих пар: она чужая', [255, 190, 150], 14);
        this.spot(d, 'Твой род', 'эту копию целиком собрал закон, поэтому она не твоего рода и в цель не идёт. Поставь в копию хотя бы одну пару сам, и она будет твоей, а остальные пары достроит закон.'); }
      this.spot(d, 'Самокопирование', 'двойная нить разошлась, и из одной матрицы стало две. Каждая копия тоже становится матрицей, поэтому из двух выйдет четыре, а из четырёх восемь.');
    }
  },
  // закон «Спаривание»: подходящую букву — в следующую пару ближайшей матрицы; «Глина»: свободное — в цепочку
  autoChem(dt) {
    // «Спаривание»: каждая матрица — в своём темпе (⚡ скорость её звеньев)
    if (this.exRun) return; // на проверке законы ждут: рука соревнуется с собой, а не с законом
    if (this.res.has('pair') && Uni.on(this, 'pair') && !this.warm) for (const c of [...this.ch]) {
      if (c.dead || this.nextSlot(c) < 0) continue;
      if ((c.lawT += dt * c.pr.sp) < O_AUTO || (c.in && c.in.fly)) continue; // темп закона — тот же: часы идут и пока буква в пути
      c.lawT = 0;
      const j = this.nextSlot(c), need = PAIR[c.s[j]], [sx, sy] = this.slot(c, j);
      const o = this.n.filter(o => this.idle(o) && o.k === 'nt' && !o.cr && o.l === need && o.thrown > 3).sort((a, b) => Math.hypot(a.x - sx, a.y - sy) - Math.hypot(b.x - sx, b.y - sy))[0];
      if (o && this.flyTo(o, () => c.dead || this.nextSlot(c) !== j ? null : this.slot(c, j), () => { const [x, y] = this.slot(c, j); this.hit(o, { t: 'pair', o: c, i: j, x, y }, 'auto'); })) c.in = o;
    }
    if ((this.autoCd -= dt) > 0) return; this.autoCd = O_AUTO;
    if (this.res.has('clay') && Uni.on(this, 'clay')) {
      const c = this.ch.find(c => !c.dead && !c.pz && !c.cp && c.s.length < O_TPL && !(c.in && c.in.fly));
      const free = this.n.filter(o => this.idle(o) && o.k === 'nt' && !o.cr && o.thrown > 3); // глина берёт только ровные
      if (c && free.length) {
        const o = free[Math.floor(Math.random() * free.length)], n = c.s.length;
        if (this.flyTo(o, () => c.dead || c.cp || c.s.length !== n ? null : this.pos(c, n), () => { const [x, y] = this.pos(c, n); this.hit(o, { t: 'end', o: c, i: n, x, y }, 'auto'); })) c.in = o;
      } else if (free.length >= 2) {
        const o = free[0], q = free.find(x => x !== o && Math.hypot(x.x - o.x, x.y - o.y) < 12);
        if (q && this.flyTo(o, () => this.idle(q) ? [q.x, q.y] : null, () => this.hit(o, { t: 'nt', o: q, i: 0, x: q.x, y: q.y }, 'auto'))) q.res = o;
      }
    }
  },

  update(dt, act) {
    const live = act && G.started;
    this.t += dt;
    if (live) { this.banner += dt; if (this.doneAt === null && !G.prev && !this.frozen()) this.clock += dt; } // на проверке лужа не сохнет
    if (live && !this.shown && !G.prev) { this.shown = true; msg(this.startMsg[0].toUpperCase() + this.startMsg.slice(1), 6); this.spot({ x: P.x, y: P.y, R: 6 }, 'Мир РНК', 'в луже плавают нуклеотиды из твоего бульона. Оттяни нуклеотид и отпусти в другой, и они сцепятся в цепочку РНК. Когда в цепочке будет пять букв, она станет образцом, по которому собирают копии.'); }
    // свойства матрицы — после первой копии, в прохладе (не стопкой со «Матрицей»)
    if (live && !Spot.had('Кривой нуклеотид') && !Spot.on && (this.st.crook > 0 || this.st.ntHand >= 2)) { /* не третьим кадром подряд после первого нуклеотида */ const o = this.n.find(o => !o.dead && o.cr && o.age > .4 && inView(o.x, o.y, 0)); if (o) { this.spot(o, 'Кривой нуклеотид', 'этот нуклеотид кривой: его буква села на остов мимо светлой дуги. Кривой тоже встаёт в цепочку и в пару, но звено с ним слабое, и изъян может перейти в копию. В тепле кривой нуклеотид может распасться и порвать цепочку.'); } }
    if (live && !Spot.had('Свойства матрицы') && this.st.split > 0 && !this.warm && !Spot.on) { const c = this.ch.find(c => !c.dead && this.isTpl(c)); if (c) this.spot(c, 'Свойства матрицы', `свойства матрицы зависят от того, какие буквы стоят в ней рядом: ♥ прочность, ⚡ скорость копирования, ♨ сколько секунд тепла нужно, чтобы двойная нить разошлась, ↻ вращение. ${isTouch() ? 'Коснись матрицы' : 'Наведи курсор на матрицу'}, чтобы увидеть их.`); }
    for (const f of this.floats) f.t += dt;
    this.floats = this.floats.filter(f => f.t < 1.8);
    if (live && this.doneAt === null) this.sl.update();
    // тепло и холод
    if (live && this.doneAt === null) {
      // глава 1 — без тепла; перед проверкой и на ней (кроме «Жары») цикл ждёт в прохладе; «Жара» — тепло без перерыва
      const was = this.warm, hot = !!this.exRun && this.exRun.k === 'hot';
      if (this.chap < 2) this.cyc = 0;
      else if (!hot && !(this.frozen() && !this.warm)) this.cyc += dt;
      this.warm = hot || (this.chap >= 2 && this.cyc % (this.coolT() + O_WARM) >= this.coolT());
      if (this.warm && !was) { this.melt(); Sfx.play('segment'); this.spot(REST_AT, 'Тепло и холод', 'в луже сменяют друг друга прохлада и тепло. В прохладе пары держатся на матрице. В тепле готовая двойная нить расходится на две матрицы, а недостроенная копия рассыпается. Поэтому достраивай копию, пока прохладно.'); }
      for (const c of [...this.ch]) {
        if (c.dead || c.pz) continue; // паразит тепла не боится (правило игры)
        const dup = !!c.cp && c.cp.length === c.s.length;
        if (this.warm) {
          if (dup && (c.heat += dt) >= c.pr.mt) this.splitOne(c);
          if (this.chap < 3) continue; // с главы 3 «Тепло» тепло жжёт: прочность тает, кривые распадаются
          if ((c.hp -= O_HYD * dt * (dup ? .5 : 1) * (c.mine && this.ups.has('pore') ? RX_PORE : 1)) <= 0) { this.pop(c); continue; }
          // кривой в цепочке может распасться (не в руке: что держишь, не рвётся)
          if (!c.held) { const i = c.kr.findIndex((/** @type {boolean} */ k) => k && Math.random() < O_CROOK_DECAY * dt); if (i >= 0) this.decay(c, i); }
        } else if (c.pr.fx.fix) c.hp = Math.min(c.pr.hp, c.hp + O_FIX * c.pr.fx.fix * dt);
      }
    }
    // движение: тепловое дрожание, брошенное летит; лужа держит
    for (const o of this.n) {
      if (o.dead) continue; o.age += dt; o.thrown += dt;
      if (o.k === 's') o.a += o.w * dt; // остов крутится и в руке: метку ловить
      if (o.fly) { // подплывает к месту: плавно, цель могла сдвинуться
        const f = o.fly, p = f.to();
        if (!p) { o.fly = null; continue; }
        f.t += dt; const k = Math.min(1, f.t / f.T), e = k * k * (3 - 2 * k);
        o.x = f.x0 + torD(p[0] - f.x0) * e; o.y = f.y0 + torD(p[1] - f.y0) * e; o.vx = o.vy = 0; // цель за швом тора — ближний образ
        if (k >= 1) { o.fly = null; o.thrown = 9; f.done(); }
        continue;
      }
      if (o.held) continue;
      if (o.thrown < 3) { const k = Math.exp(-dt * this.damp()); o.vx *= k; o.vy *= k; }
      else { const j = 1.6 * Math.sqrt(dt); o.vx += randn() * j; o.vy += randn() * j; const k = Math.exp(-dt * .4); o.vx *= k; o.vy *= k; }
      o.x += o.vx * dt; o.y += o.vy * dt;
      if (o.thrown < 3 && Math.hypot(o.vx, o.vy) > 1) { const h = this.touch(o, o.x, o.y); if (h) this.hit(o, h, 'hand'); }
    }
    for (const c of this.ch) {
      if (c.dead) continue; c.age += dt; c.thrown += dt;
      if (c.held) continue;
      if (c.thrown < 2) { const k = Math.exp(-dt * this.damp()); c.vx *= k; c.vy *= k; } // брошенная — летит, как показал пунктир
      else { const j = .5 * c.pr.sp * Math.sqrt(dt); c.vx += randn() * j; c.vy += randn() * j; const k = Math.exp(-dt * .8); c.vx *= k; c.vy *= k; }
      c.w = c.pr.rot; // вращение — само, по звеньям (не дрожит: цель на прицеле поворачивается ровно, как предсказал пунктир)
      c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.w * dt;
      // магнит (звено G–A): нужная буква тянется к следующей паре
      // и подбор: следующее место пары само ловит подходящую букву, которой коснулось (крутится быстрее — метёт больше)
      const j2 = this.nextSlot(c);
      if (j2 >= 0) {
        const [sx, sy] = this.slot(c, j2), mag = c.pr.fx.mag || 0, t = c.s[j2];
        for (const o of this.n) {
          if (!this.idle(o) || o.k !== 'nt' || o.cr || o.thrown < 3 || !this.fits(c, t, o.l)) continue;
          const dx = sx - o.x, dy = sy - o.y, d = Math.hypot(dx, dy);
          if (d < 1.3 * O_R) { this.st.swept++; this.hit(o, { t: 'pair', o: c, i: j2, x: sx, y: sy }, 'auto'); break; }
          if (mag && o.l === PAIR[t] && d < O_MAG_R) { o.vx += dx / d * O_MAG * mag * dt; o.vy += dy / d * O_MAG * mag * dt; }
        }
      }
    }
    this.ch = this.ch.filter(c => !c.dead);
    this.n = this.n.filter(o => !o.dead);
    if (!live || G.prev) return;
    if (this.doneAt === null) {
      this.tickChapter(); this.tickExam(dt); this.tickPz(dt);
      this.autoChem(dt);
      if (this.made.size && (this.nAutoT -= dt) <= 0) { this.nAutoT = RX_NAUTO; this.autoNt(); }
      if ((this.flowT -= dt) <= 0) { // тор: ровные нуклеотиды текут к кадру, если их в кадре мало
        this.flowT = RX_FLOW; const free = (/** @type {any} */ o) => o.k === 'nt' && !o.cr && this.idle(o) && !o.res && o.thrown > 3;
        if (this.n.filter(o => free(o) && inView(o.x, o.y, 0)).length < RX_NEAR) torFeed(this.n, free, 2, 3);
      }
      // приток с берега: мало того, из чего выйдут нуклеотиды (ровные + пары основание–остов) — по одной части, чего меньше
      // (бот 01.12: считали все части вместе, и лишняя половина бульона запирала приток навсегда)
      const nb = this.n.filter(o => o.k === 'b').length, ns = this.n.filter(o => o.k === 's').length, nn = this.n.filter(o => o.k === 'nt' && !o.cr).length;
      const room = this.n.length < O_FULL;
      if (room && (this.dripT -= dt) <= 0) {
        this.dripT = nn + Math.min(nb, ns) < O_LOW ? O_DRIP : O_DRIP_ON; const r = rimPos(2); // из-за края кадра, внутрь
        const o = nb <= ns ? this.addPart('b', this.letter(), r.x, r.y) : this.addPart('s', '', r.x, r.y); o.vx = r.nx * 2 + randn() * .5; o.vy = r.ny * 2 + randn() * .5;
      }
      if (room) this.feed(dt);
      else if (!this.fullShown) { this.fullShown = true; this.float(cam.x, cam.y - 6, 'лужа полна, и пока в ней тесно, новые буквы и остовы не появляются', [150, 220, 255], 16); }
      this.tickStars(false);
      if (!this.warned && this.rest() < R_WARN) { this.warned = true; this.float(cam.x, cam.y - 6, `лужа высохнет через ${Math.ceil(this.rest())} с`, [255, 140, 110], 16); Sfx.play('fizzle'); }
      if (this.steps().every(s => s.d)) this.finish(false);
      else if (this.rest() <= 0) this.finish(true);
    }
    if (this.endCd > 0 && (this.endCd -= dt) <= 0) this.endNow();
  },
  // прочность кончилась: лопается по самому слабому звену (кускам — половина их прочности)
  pop(c) {
    let k = 1, lo = Infinity;
    for (let i = 1; i < c.s.length; i++) { const h = LINK[linkK(c.s[i - 1], c.s[i])].hp * this.crK(c, i) + Math.random() * .01; if (h < lo) { lo = h; k = i; } }
    const [p, q] = [this.pos(c, k - 1), this.pos(c, k)];
    this.st.pop++; if (this.exRun && this.exRun.k === 'hot' && this.isKin(c)) this.exRun.m++; fxRing((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 1.5, [255, 150, 120], 7, .4);
    if (inView(c.x, c.y, 0)) this.float((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 1.5, `лопнула по слабому звену ${c.s[k - 1]}–${c.s[k]}`, [255, 160, 130], 12);
    this.spot(c, 'Прочность', 'в тепле прочность цепочки убывает, и когда она кончается, цепочка лопается по самому слабому звену. Дольше всех держится звено G–C.');
    this.cut(c, k, .5);
  },
  // тор: всё — в образ у камеры (main.js зовёт каждый кадр); подлёт помнит, откуда начал
  /** @param {number} L */
  wrap(L) {
    torWrap(this.n, L, (o, dx, dy) => { if (o.fly) { o.fly.x0 += dx; o.fly.y0 += dy; } });
    torWrap(this.ch, L); torWrap(this.floats, L);
  },
  rest() { return this.life - this.clock; },
  finish(failed) {
    this.doneAt = this.clock; this.failed = failed; this.sl.held = null; this.tickStars(true);
    this.float(cam.x, cam.y - 6, failed ? 'Лужа высохла, и Вселенная идёт дальше с тем, что есть' : 'Мир РНК: цепочки копируют себя сами', failed ? [255, 200, 150] : GOLD, 17);
    this.endCd = 3;
  },
  endNow() { if (G.stageI < STAGES.length - 1) { this.advanced = true; advance(); return; } Tally.show(this); endGame(this.endText()); },
  endText() {
    return (this.failed ? `Лужа высохла: твоего рода ${this.kin()} из ${O_GOAL}` : `Мир РНК: ${this.kin()} цепочек твоего рода`) +
      ` · копий ${this.st.split}, пар ${this.st.pairs} (рогаткой ${this.st.hand}).`; // что дальше — строкой экрана конца (index.html)
  },
  endArt() {
    const c = this.ch.filter(c => !c.dead && this.isTpl(c)).sort((a, b) => b.s.length - a.s.length)[0]; if (!c) return null;
    const hex = (/** @type {number[]} */ q) => '#' + q.map(x => x.toString(16).padStart(2, '0')).join('');
    const W = 640, H = 200, n = c.s.length, d = Math.min(52, 560 / n), x0 = W / 2 - d * (n - 1) / 2;
    const row = (/** @type {string[]} */ s, /** @type {number} */ y) => s.map((l, i) => `<circle cx="${x0 + i * d}" cy="${y}" r="${d * .36}" fill="${hex(NT[l])}"/><text x="${x0 + i * d}" y="${y + 6}" font-size="${d * .4}" text-anchor="middle" font-weight="700" fill="#102020">${l}</text>`).join('');
    const svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Цепочка ${c.s.join('')} и её копия" font-family="system-ui,sans-serif"><line x1="${x0}" y1="70" x2="${x0 + d * (n - 1)}" y2="70" stroke="#cfe" stroke-width="3"/><line x1="${x0}" y1="130" x2="${x0 + d * (n - 1)}" y2="130" stroke="#cfe" stroke-width="3" stroke-opacity=".5"/>${c.s.map((_, i) => `<line x1="${x0 + i * d}" y1="80" x2="${x0 + i * d}" y2="120" stroke="#fff" stroke-dasharray="3 4" stroke-opacity=".5"/>`).join('')}${row(c.s, 70)}${row(c.s.map(l => PAIR[l]), 130)}</svg>`;
    return { title: this.failed ? 'Лужа высохла' : 'Мир РНК', svg, rec: '' };
  },

  // ---------- главы и проверки (как у уровней 1–4: общие chapCine, chapPraise, поток проверки core.js Exam) ----------
  // прохлада: «Лёд» дольше
  coolT() { return O_COOL * (this.ups && this.ups.has('ice') ? RX_ICE : 1); },
  // лужа ждёт: глава сделана и впереди её проверка (свободная игра, экран, отсчёт, сама проверка) — часы лужи стоят, цикл
  // тепла ждёт в прохладе (кроме «Жары»: она сама тепло)
  frozen() { const cur = this.steps0().find(s => !s.d); return !!cur && !!cur.ch && this.examCh(cur.ch); },
  // шаг сделан навсегда: род может и убыть (жара, распад), а глава назад не идёт @param {string} k @param {boolean} v
  latch(k, v) { if (v) this.got[k] = true; return !!this.got[k]; },
  // глава — первого несделанного шага
  chapOf() { const cur = this.steps0().find(s => !s.d); return cur && cur.ch || RX_CHN; },
  /** глава-проверка: перед ней свободная игра и экран «Проверка» @param {number} ch */
  examCh(ch) { return !!RX_CH[ch] && !!RX_CH[ch].exam; },
  // глава приходит по сделанному шагу: похвала, мир живёт BEAT_T с (перед проверкой — EX_FREE с свободной игры), потом лента-пауза
  tickChapter() {
    if (this.doneAt !== null || this.advanced || this.exRun || this.banner < .5) return;
    const ch = this.chapOf(), n0 = Math.floor(this.chap), was = this.chap && Math.floor(ch) > n0 ? `Глава ${n0} «${RX_CH[n0].n}»` : '';
    if (ch > this.chap) chapPraise(this, ch, was);
    if (!Beat.held('chap', ch > this.chap, this.chap === 0 ? 0 : Exam.wait(this, ch))) return;
    this.chap = ch; this.chapAt = G.T;
    const C = RX_CH[ch], n = Math.floor(ch); if (!C) return;
    Known.add('chap:r' + ch); G.taught.push(learntK('chap:r' + ch));
    chapCine(n, RX_CHN, C.exam ? ` · ${RX_CH[n].n}` : '', C, C.exam ?? null, was);
    if (ch === 3) this.pzT = 4; // первый паразит — вскоре после ленты
  },
  // проверка главы сейчас: её лента показана и её шаг текущий; иначе 0
  exNow() {
    const C = RX_CH[this.chap]; if (!C || !C.k || this.exRes[C.k] !== undefined || this.doneAt !== null) return 0;
    const cur = this.steps0().find(s => !s.d); return cur && cur.ch === this.chap ? this.chap : 0;
  },
  /** @param {number} dt */
  tickExam(dt) { const R = this.exRun, ch = R ? R.ch : this.exNow(), C = RX_CH[ch]; Exam.tick(this, dt, ch, C && C.k ? this.exSpec(C.k) : null); },
  // что считается и как идёт проверка — всё остальное (отсчёт, плашка, рекорд, экран итога) у core.js Exam
  /** @param {string} k @returns {ExamSpec} */
  exSpec(k) {
    if (k === 'long') return { k, n: 'Длинная нить', lb: 'r.long', T: RX_LONG_T,
      start: R => { R.cd = 0; }, tick: (dt, R) => this.exFeed(dt, R),
      hud: R => [`звеньев ${R.n}`, `длиннейшая ${R.m}`, `счёт ${R.s}`], pay: R => R.s,
      sum: (R, pay) => `звеньев ${R.n}, длиннейшая цепочка ${R.m}: счёт ${R.s}, +${pay} ✦` };
    if (k === 'err') return { k, n: 'Без ошибки', lb: 'r.err', T: RX_ERR_T,
      start: R => {
        R.cd = 0; // проверка — с пустых матриц: копии (и недостроенные) рассыпаются, ошибки — с нуля
        for (const c of this.ch) if (!c.dead && this.isTpl(c)) { if (c.cp) this.scatterCopy(c); c.bad = 0; }
        Spot.show({ x: P.x, y: P.y }, 'Комбо', `ставь пары одну за другой, не дольше ${RX_ERR_GAP} с\nмежду ними, и они пойдут дороже:\nсначала за две, потом за три.\nНе та буква сбрасывает комбо.`, 2.5, () => !!this.exRun);
      },
      tick: (dt, R) => this.exFeed(dt, R),
      hud: R => [`пар ${R.n}`, `комбо ×${Exam.mul(R, RX_ERR_GAP, RX_ERR_STEP, RX_ERR_MUL)}`, `счёт ${R.s}`], pay: R => R.s,
      sum: (R, pay) => `пар рукой ${R.n}, подряд до ${R.best}, копий без ошибки ${R.m}: счёт ${R.s}, +${pay} ✦` };
    return { k, n: 'Жара', lb: 'r.hot', T: null, left: R => Math.max(0, RX_HOT_T - R.t),
      start: R => { for (const c of this.ch) if (!c.dead && !c.pz && c.cp) this.scatterCopy(c); R.s = R.n = this.kin(); }, // с одиночных нитей
      tick: (dt, R) => { R.s = this.kin(); if (R.t >= RX_HOT_T) this.cyc = 0; }, // жара кончилась — прохлада с начала
      over: R => R.t >= RX_HOT_T,
      hud: R => [`твоего рода ${R.s} из ${R.n}`, ...(R.m ? [`лопнуло ${R.m}`] : [])], pay: R => R.s * RX_HOT_PAY,
      sum: (R, pay) => R.s ? `уцелело матриц твоего рода ${R.s} из ${R.n}: +${pay} ✦` : 'жару не пережила ни одна матрица твоего рода. Собери матрицу и её копию, и род начнётся снова' };
  },
  // на «Длинной нити» и «Без ошибки» буквы не кончаются: ровных свободных меньше RX_LONG_NT — рядом встаёт готовый нуклеотид
  // (на «Без ошибки» — нужный какой-нибудь матрице) @param {number} dt @param {ExamRun} R
  exFeed(dt, R) {
    if ((R.cd -= dt) > 0) return; R.cd = RX_EX_CD;
    if (this.n.length >= O_FULL || this.n.filter(o => this.idle(o) && o.k === 'nt' && !o.cr).length >= RX_LONG_NT) return;
    const T = this.ch.filter(c => this.nextSlot(c) >= 0), c = T[Math.floor(Math.random() * T.length)];
    const l = R.k === 'err' && c ? PAIR[c.s[this.nextSlot(c)]] : this.letter(), a = Math.random() * TAU, d = 7 + Math.random() * 6;
    const o = this.addNt(l, P.x + Math.cos(a) * d, P.y + Math.sin(a) * d); o.age = 0;
  },
  /** «Длинная нить»: звено рукой — очко, в цепочку из O_TPL и длиннее — два @param {any} h @param {number} k @param {number} len */
  exLink(h, k, len) {
    const R = this.exRun; if (!R || R.k !== 'long') return;
    R.n++; R.s += k; R.m = Math.max(R.m, len);
    this.float(h.x, h.y - 2.4, k > 1 ? `+${k} · длинная` : '+1', k > 1 ? GOLD : [255, 236, 170], 14 + 2 * k);
  },
  /** «Без ошибки»: пара рукой — с комбо @param {any} h */
  exPair(h) {
    const R = this.exRun; if (!R || R.k !== 'err') return;
    const m = Exam.hit(R, RX_ERR_GAP, RX_ERR_STEP, RX_ERR_MUL);
    this.float(h.x, h.y - 2.4, m > 1 ? `+${m} · комбо ×${m}` : '+1', m > 1 ? GOLD : [255, 236, 170], 14 + 2 * m);
    if (m > 1) { fxRing(h.x, h.y, .4, GOLD, 2.2, .5); Sfx.play('star'); }
  },
  /** «Без ошибки»: не та буква — комбо с начала @param {any} h */
  exMiss(h) { const R = this.exRun; if (!R || R.k !== 'err' || !R.c) return; Exam.miss(R); this.float(h.x, h.y - 3, 'комбо с начала', [255, 150, 120], 14); },
  /** «Без ошибки»: копия готова — засчитана (целиком рукой без ошибки — +RX_ERR_DUP) и рассыпалась, матрица снова пустая @param {any} c */
  exDup(c) {
    const R = this.exRun; if (!R) return;
    const clean = !c.bad && c.cph === c.s.length, [mx, my] = this.pos(c, c.s.length / 2);
    if (clean) { R.s += RX_ERR_DUP; R.m++; }
    this.float(mx, my - 3, clean ? `копия без ошибки +${RX_ERR_DUP}` : 'копия засчитана', clean ? GOLD : [200, 230, 240], 15); Sfx.play(clean ? 'upgrade' : 'snap');
    this.scatterCopy(c);
  },
  // копия рассыпается в свободные буквы прочь от матрицы (не в места пар: их бы сразу подобрала сама матрица)
  /** @param {any} c */
  scatterCopy(c) {
    const nx = -Math.sin(c.a), ny = Math.cos(c.a);
    if (c.cp) c.cp.forEach((/** @type {string} */ l, /** @type {number} */ i) => { const [x, y] = this.slot(c, i), o = this.addNt(l, x + nx * 2.5, y + ny * 2.5); o.vx = nx * 3 + randn(); o.vy = ny * 3 + randn(); o.age = 1; o.cr = !!(c.cpk && c.cpk[i]); });
    c.cp = null; c.cpk = null; c.cph = 0; c.bad = 0; c.heat = 0;
  },

  // ---------- паразит (Р2) ----------
  pzOf() { return this.ch.filter(c => !c.dead && c.pz); },
  pzI() { return this.chap >= 4 ? 1 : 0; },
  // приплывает короткая чужая цепочка: из-за края кадра к середине, чтобы игрок её увидел
  spawnPz() {
    const a = Math.random() * TAU, x = P.x + Math.cos(a) * O_VIEW * 1.15, y = P.y + Math.sin(a) * O_VIEW * 1.15;
    const c = this.newChain(Array.from({ length: RX_PZ_LEN }, () => NT_L[Math.floor(Math.random() * 4)]), x, y, Math.random() * TAU, false, 0);
    c.pz = true; c.age = 0; c.vx = -Math.cos(a) * 3.5; c.vy = -Math.sin(a) * 3.5; c.thrown = 0; this.st.pz++;
    if (inView(x, y, 0)) this.float(x, y - 3, 'приплыл паразит', [255, 130, 170], 14);
  },
  // паразиты: приплывают, тянут буквы своей копии, копия готова — расходятся сразу; их больше и они быстрее с главы 4
  /** @param {number} dt */
  tickPz(dt) {
    if (this.chap < 3) return;
    const i = this.pzI(), L = this.pzOf();
    if ((this.pzT -= dt) <= 0) { this.pzT = RX_PZ_CD[i]; if (L.length < RX_PZ_MAX[i]) { this.spawnPz(); return; } }
    // стоп-кадр — когда первый паразит уже в кадре, а не у края: круг и цепочка видны целиком (урок 215)
    if (!Spot.had('Паразит')) { const c = L.find(c => c.age > 1 && onScreen(...W2S(c.x, c.y), -90)); if (c) this.spot(c, 'Паразит', 'это паразит, короткая чужая цепочка. Он копируется быстрее твоих матриц, потому что короче, а его копия отделяется сразу, без тепла. Для своих копий паразит забирает буквы из лужи.\nЗажми связь между его буквами и держи, не оттягивая: паразит разорвётся, и его буквы вернутся в лужу.'); }
    let n = L.length;
    for (const c of L) {
      if (c.cp && c.cp.length === c.s.length) { if (n < RX_PZ_MAX[i]) { this.pzSplit(c); n++; } continue; } // мест нет — держит копию
      if (c.in && !c.in.dead && c.in.fly) continue; // буква ещё летит; растаяла по дороге — паразит берёт следующую (REVIEW_NEON_9 б6, урок 275)
      if ((c.lawT += dt) < RX_PZ_EAT[i]) continue;
      c.lawT = 0;
      const j = c.cp ? c.cp.length : 0, need = PAIR[c.s[j]], [sx, sy] = this.slot(c, j);
      const o = this.n.filter(o => this.idle(o) && o.k === 'nt' && o.l === need && !o.res && o.thrown > 3).sort((a, b) => Math.hypot(a.x - sx, a.y - sy) - Math.hypot(b.x - sx, b.y - sy))[0];
      if (o && this.flyTo(o, () => c.dead || (c.cp ? c.cp.length : 0) !== j ? null : this.slot(c, j), () => { if (c.dead || o.dead) return; o.dead = true; (c.cp ||= []).push(o.l); (c.cpk ||= []).push(!!o.cr); this.st.pzEat++; })) c.in = o;
    }
  },
  // копия паразита готова — расходится сразу: новый паразит рядом
  /** @param {any} c */
  pzSplit(c) {
    const nx = -Math.sin(c.a), ny = Math.cos(c.a), d = this.newChain(c.cp.slice(), c.x + nx * O_PW, c.y + ny * O_PW, c.a, false, c.gen + 1, c.cp.map((/** @type {string} */ _, /** @type {number} */ i) => !!(c.cpk && c.cpk[i])));
    d.pz = true; d.age = 1; d.vx = nx * 2.4; d.vy = ny * 2.4; c.vx -= nx * 1.2; c.vy -= ny * 1.2; c.cp = null; c.cpk = null; this.st.pz++;
    fxRing(d.x, d.y, 1.5, [255, 110, 160], 6, .45);
    if (inView(d.x, d.y, 0)) this.float(d.x, d.y - 3, 'паразит скопировался', [255, 130, 170], 13);
  },
  // разорван: его буквы и копия — свободные нуклеотиды в луже, +RX_PZ_PAY ✦
  /** @param {any} c */
  killPz(c) {
    const out = [...c.s.map((/** @type {string} */ l, /** @type {number} */ i) => [l, ...this.pos(c, i), !!c.kr[i]]), ...(c.cp || []).map((/** @type {string} */ l, /** @type {number} */ i) => [l, ...this.slot(c, i), !!(c.cpk && c.cpk[i])])];
    c.dead = true; this.ch = this.ch.filter(q => q !== c);
    for (const [l, x, y, cr] of out) { const o = this.addNt(/** @type {string} */ (l), /** @type {number} */ (x), /** @type {number} */ (y)); o.age = 1; o.cr = !!cr; o.vx = randn() * 2.5; o.vy = randn() * 2.5; }
    this.st.pzKill++; this.kn += RX_PZ_PAY; Tips.did('rna:pz');
    fxRing(c.x, c.y, 1.5, [255, 110, 160], 8, .5); Sfx.play('snap');
    this.float(c.x, c.y - 2, `паразит разорван: +${RX_PZ_PAY} ✦, буквы вернулись в лужу`, [255, 170, 200], 14);
  },

  // ---------- лавка: законы ----------
  bal() { return Math.floor(this.kn - this.spent); },
  // магазин «одно из трёх» (Р3, общий core.js Shop3): в главах 2 и 3 раз в главу; взятое не предлагается снова
  upCh() { return Shop3.ch(this, RX_SH3); },
  shopItems() {
    if (this.doneAt !== null) return [];
    /** @type {any[]} */ const L = [];
    if (!this.res.has('pair') && this.st.pairs > 0) L.push({ k: 'pair', ic: '⇄', name: 'Спаривание', about: 'Вселенная сама ставит пару к матрице', c: R_COST[0] });
    if (!this.res.has('clay') && this.st.bonds > 0) L.push({ k: 'clay', ic: '⬡', name: 'Глина', about: 'Вселенная сама сцепляет нуклеотиды в цепочки', c: R_COST[1] });
    return L.concat(Shop3.items(this, RX_SH3));
  },
  keyOf() { return this.shopItems().length ? 1 : null; },
  buy(i) {
    const it = this.shopItems()[i];
    if (!it || !G.started || G.paused) return;
    if (this.bal() < it.c) { this.float(P.x, P.y - 4, `нужно ${it.c} ✦`, [255, 150, 130], 13); Sfx.play('fizzle'); noFunds({ x: P.x, y: P.y }, it.c, this.bal()); return; }
    if (it.up) { Shop3.pick(this, RX_SH3, it); return; }
    this.spent += it.c; this.res.add(it.k); this.autoCd = .3; Sfx.play('upgrade'); Uni.learn(this, it.k, it.ic, it.name, UNI_LVL);
    this.float(P.x, P.y - 4, `${it.name}: теперь это закон Вселенной`, GOLD, 16);
  },
  restH() { return this.st.ntHand || this.st.crook || this.st.pz ? 58 : 40; }, // тепло, часы лужи и счёт букв (урок 134)
  // лавка — общий core.js Shop3.render (улучшения, гаснущие, стоп-кадр «Магазин»); законы — свои кнопки
  renderShop(el) {
    Shop3.render(this, el, RX_SH3, (r, k, b) => `<button data-i="${k}" data-k="${r.k}" class="res ${k === 0 ? 'pri ' : 'sec '}${b >= r.c ? 'ok' : 'no'}" title="${(r.name + ': ' + r.about).replace(/"/g, '&quot;')}">${pmTag(UNI_LVL)}<span class="k">${k + 1}</span><span class="ic">${r.ic}</span><b>${r.name}</b><i>${r.about}</i><em>${r.c} ✦</em></button>`);
  },

  // ---------- задание ----------
  // глава сделана, впереди проверка, а её экран ещё не показан: шаг «Задание выполнено» (core.js Exam.free, урок 228)
  steps() {
    const cur = this.steps0().find(s => !s.d), H = /** @type {Record<number, string>} */ ({ 1.5: 'глава пройдена. До вызова можно свободно сцеплять и разрывать цепочки и пробовать разные буквы', 2.5: 'глава пройдена. До вызова можно свободно поиграть, и всё это время в луже прохладно', 3.5: 'глава пройдена. Перед жарой нарасти свои матрицы: в жару их прочность убывает, а каждое новое звено её прибавляет' });
    return Exam.free(this, this.steps0(), ch => RX_CH[ch].n, cur && cur.ch && H[cur.ch] || undefined);
  },
  // Шаги по главам (ch): 1 цепочка и матрица, 1.5 «Длинная нить», 2 копия и тепло (1 → 2), 2.5 «Без ошибки», 3 паразит, закон,
  // RX_MID матриц рода, 3.5 «Жара», 4 «Род»: O_GOAL матриц
  steps0() {
    const kin = this.kin(), X = this.exRes;
    return [
      { t: 'Сцепить два нуклеотида', h: 'оттяни нуклеотид и отпусти в другой нуклеотид', s: 'первая цепочка', d: this.st.bonds > 0, ch: 1 },
      { t: `Нарастить цепочку до ${O_TPL}`, h: `оттяни нуклеотид и отпусти в кольцо на любом конце цепочки. Повторяй, пока в ней не станет ${O_TPL} букв`, p: [Math.min(this.st.long || 2 * +(this.st.bonds > 0), O_TPL), O_TPL], s: 'матрица', d: this.st.long >= O_TPL, ch: 1 },
      { t: `Длинная нить: звенья за ${RX_LONG_T} с`, h: `сцепляй нуклеотиды сам. Звено, добавленное к цепочке из ${O_TPL} букв или длиннее, приносит два очка`, s: `«Длинная нить»: счёт ${X.long ?? 0}`, d: X.long !== undefined, ch: 1.5, wait: true },
      { pr: this.st.hand, t: 'Достроить копию: A к U, G к C', h: 'оттяни нуклеотид с нужной буквой и отпусти в светлое место напротив матрицы. Места заполняются по порядку', s: 'двойная нить', d: this.st.dup > 0, ch: 2 },
      { wait: true, t: 'Дождаться тепла, чтобы нити разошлись', h: 'в тепле двойная нить расходится, и из неё выходят две матрицы', s: 'самокопирование', d: this.st.split > 0, ch: 2 },
      { t: `Без ошибки: пары за ${RX_ERR_T} с`, h: `ставь пары сам, и если между ними проходит не больше ${RX_ERR_GAP} с, растёт комбо. Не та буква сбрасывает комбо`, s: `«Без ошибки»: счёт ${X.err ?? 0}`, d: X.err !== undefined, ch: 2.5, wait: true },
      { t: 'Разорвать паразита', h: 'зажми связь между буквами паразита и держи, не оттягивая, пока он не разорвётся', s: 'паразит', d: this.st.pzKill > 0, ch: 3 },
      { t: 'Сформировать закон «Спаривание»', h: `${isTouch() ? 'в лавке' : 'клавиша 1'}: «Спаривание»`, s: 'закон спаривания', d: this.res.has('pair'), ch: 3 },
      { t: `Твой род: ${RX_MID} матрицы`, h: 'поставь в каждую копию хотя бы одну пару сам, и копия будет твоего рода. Остальные пары достроит закон, а в тепле нити разойдутся', p: [Math.min(kin, RX_MID), RX_MID], s: `${RX_MID} матрицы рода`, d: this.latch('mid', kin >= RX_MID), ch: 3 },
      { t: `Жара: уцелеть ${RX_HOT_T} с`, h: 'наращивай свои матрицы новыми нуклеотидами, потому что каждое звено прибавляет цепочке прочности', s: `«Жара»: уцелело ${X.hot ?? 0}`, d: X.hot !== undefined, ch: 3.5, wait: true },
      { t: `Мир РНК: ${O_GOAL} матриц твоего рода`, h: 'поставь в каждую копию хотя бы одну пару сам, остальное достроит закон. Каждая копия удваивает род: 1 → 2 → 4 → 8', p: [Math.min(kin, O_GOAL), O_GOAL], s: 'мир РНК', d: kin >= O_GOAL, ch: 4 },
    ];
  },
  starPool() {
    return [
      { t: 'копия без единой ошибки', ok: () => this.st.cleanDup > 0 && this.st.hand > 0 },
      { t: `мир РНК за ${fmtClock(R_STAR_T)}`, ok: () => this.doneAt !== null && !this.failed && this.doneAt <= R_STAR_T, bad: () => this.clock > R_STAR_T },
      { t: `цепочка из ${O_MAX}`, ok: () => this.st.long >= O_MAX },
      { t: '20 пар рогаткой', ok: () => this.st.hand >= 20 },
      { t: 'копия с прочностью 10', ok: () => this.st.best >= 10 },
    ];
  },
  tickStars(end) { tickStars(this.stars, end, () => { this.kn += 10; this.float(P.x, P.y - 4, '★ +10 ✦', [255, 215, 110], 17); }, this.failed); },
  tally() { return { name: 'Мир РНК', rows: [['⏱ уровень', fmtClock(this.doneAt ?? this.clock)], ['твоего рода', `${this.kin()} / ${O_GOAL}`], ['копий', this.st.split], ['пар рогаткой', this.st.hand], ['пар Вселенной', this.st.auto], ['вызовы: длинная нить · без ошибки · жара', ['long', 'err', 'hot'].map(k => this.exRes[k] ?? 'нет').join(' · ')], ...(this.st.pz ? [['паразитов разорвано', `${this.st.pzKill} из ${this.st.pz}`]] : [])], auto: [this.st.auto, this.st.auto + this.st.hand], stars: this.stars }; },
  cheat() {
    this.cheated = true; this.st.bonds++; this.st.long = Math.max(this.st.long, O_TPL); this.st.dup++; this.st.split++; this.res.add('pair');
    this.st.pzKill = Math.max(1, this.st.pzKill); this.got.mid = true; for (const k of ['long', 'err', 'hot']) this.exRes[k] ??= 0; this.exRun = null; this.exCh = 0; this.chap = Math.max(this.chap, RX_CHN);
    for (let i = this.kin(); i < O_GOAL; i++) { const a = i * TAU / O_GOAL; this.newChain([...'GACAU'], this.C.x + Math.cos(a) * 14, this.C.y + Math.sin(a) * 14, a, true, 1); }
  },

  // ---------- рисование ----------
  draw(al) {
    const z = cam.z;
    if (this.warm) { ctx.globalAlpha = 1; ctx.fillStyle = rgb([255, 120, 60], .07 * al); ctx.fillRect(0, 0, G.W, G.H); }
    this.hov = null; let hd = Infinity; // матрица под курсором (или взятая): её строка свойств — поверх всего, в drawPlayer
    for (const c of this.ch) {
      if (c.dead) continue;
      const a = al * appear(c.age), P0 = c.s.map((_, i) => W2S(...this.pos(c, i))), tpl = this.isTpl(c);
      if (c.held) ring(...W2S(c.x, c.y), (c.s.length * O_D / 2 + O_R) * z, GOLD, .7 * al, 2);
      if (tpl && c.mine) glow(...W2S(...this.pos(c, (c.s.length - 1) / 2)), c.s.length * O_D * z * .7, [140, 235, 170], .1 * a);
      for (let i = 1; i < P0.length; i++) { // звено: толщина — прочность, цвет — свойство (крепкое голубое, быстрое жёлтое, особое — бирюза)
        const k = LINK[linkK(c.s[i - 1], c.s[i])], w = this.crK(c, i), col = c.pz ? [255, 100, 160] : w < 1 ? [255, 150, 90] : k.fx ? [130, 220, 255] : k.hp >= 2.5 ? [200, 215, 255] : [255, 225, 150];
        line(P0[i - 1][0], P0[i - 1][1], P0[i][0], P0[i][1], col, .85 * a, Math.max(1.2, .14 * k.hp * w * z)); // с кривым — тоньше и рыжее
      }
      if (tpl && onScreen(...P0[0], 40)) { // свойства матрицы и сколько прочности осталось
        const [mx, my] = W2S(...this.pos(c, (c.s.length - 1) / 2)), f = clamp(c.hp / (c.pr.hp || 1), 0, 1), dup = c.cp && c.cp.length === c.s.length;
        const R = ((c.s.length - 1) / 2 * O_D + O_PW + O_R) * z; // круг, который матрица заметает, вращаясь
        const top = Math.min(...c.s.flatMap((_, i) => [W2S(...this.pos(c, i))[1], W2S(...this.slot(c, i))[1]])) - O_R * z - 4; // над верхней буквой
        if (c.held) { this.tapC = c; this.tapT = G.T; } // на сенсоре наведения нет: коснулся — свойства держатся O_PIN с (урок 133)
        const pin = isTouch() && this.tapC === c && G.T - (this.tapT ?? -1e9) < O_PIN;
        const d = c.held || pin ? 0 : mouse.has && !mouse.idle ? Math.hypot(mouse.x - mx, mouse.y - my) : Infinity;
        if (d < R && d < hd) { hd = d; this.hov = { c, x: mx, y: top - 10, f, a }; }
        const w = (c.s.length - 1) * O_D * z; ctx.globalAlpha = 1; ctx.fillStyle = rgb([255, 255, 255], .12 * a); ctx.fillRect(mx - w / 2, top - 7, w, 2.5);
        ctx.fillStyle = rgb(f < .3 ? [255, 140, 110] : [140, 235, 170], .7 * a); ctx.fillRect(mx - w / 2, top - 7, w * f, 2.5);
        if (dup && this.warm) label(`расходится ${Math.min(c.heat, c.pr.mt).toFixed(1)} / ${c.pr.mt.toFixed(1)} с`, mx, my + O_PW * z + O_R * z + 14, 11, [255, 190, 140], .85 * a, 700);
      }
      // пары матрицы: стоящие — шарами, следующая — светится нужной буквой, остальные — тенью
      if (c.pz) { // паразит: красная тень, подпись, его копия встаёт рядом
        const [mx, my] = W2S(c.x, c.y); glow(mx, my, (c.s.length * O_D * .8 + O_R) * z, [255, 80, 140], .16 * a);
        if (c.cp) c.cp.forEach((/** @type {string} */ l, /** @type {number} */ i) => { const [sx, sy] = W2S(...this.slot(c, i)); line(P0[i][0], P0[i][1], sx, sy, [255, 140, 180], .4 * a, 1); this.nt(sx, sy, l, .8 * a, !!(c.cpk && c.cpk[i])); });
        if (onScreen(mx, my, 40)) label('паразит', mx, my - (O_PW + O_R) * z - 10, 11, [255, 140, 180], .8 * a, 700);
      }
      if (tpl && this.chap >= 2) for (let i = 0; i < c.s.length; i++) {
        const [sx, sy] = W2S(...this.slot(c, i)), got = c.cp && c.cp[i], nx = this.nextSlot(c) === i, wob = !!c.pr.fx.wob && (c.s[i] === 'G' || c.s[i] === 'U');
        if (got) { line(P0[i][0], P0[i][1], sx, sy, [255, 255, 255], .35 * a, 1); this.nt(sx, sy, got, a, !!(c.cpk && c.cpk[i])); if (i && c.cp[i - 1]) { const [px, py] = W2S(...this.slot(c, i - 1)); line(px, py, sx, sy, [220, 240, 235], .6 * a, Math.max(1.2, .3 * z)); } }
        else if (nx) { const r = O_R * z * (1.1 + .12 * Math.sin(G.T * 5)); ring(sx, sy, r, NT[PAIR[c.s[i]]], .85 * a, 2); label(PAIR[c.s[i]] + (wob ? '·' + (c.s[i] === 'G' ? 'U' : 'G') : ''), sx, sy, Math.max(9, O_R * z * .9), NT[PAIR[c.s[i]]], .8 * a, 800); }
        else if (!this.warm) ring(sx, sy, O_R * z * .7, [200, 210, 220], .15 * a, 1);
      }
      c.s.forEach((l, i) => this.nt(P0[i][0], P0[i][1], l, a, c.kr[i]));
      if (!c.cp && !c.pz && c.s.length < O_MAX) for (const i of [c.s.length, -1]) { const [ex, ey] = W2S(...this.pos(c, i)); ring(ex, ey, O_R * z * (.8 + .1 * Math.sin(G.T * 4)), [255, 255, 255], .35 * a, 1.5, [3, 4]); } // кольца на обоих концах
    }
    for (const o of this.n) {
      const [sx, sy] = W2S(o.x, o.y); if (!onScreen(sx, sy, 20)) continue;
      if (o.fly) { const p = o.fly.to(); if (p) { const [tx, ty] = W2S(p[0], p[1]); line(sx, sy, tx, ty, o.k === 'nt' ? NT[o.l] : [235, 220, 180], .35 * al * (1 - o.fly.t / o.fly.T), 1.2); } }
      this.part(o, sx, sy, al * appear(o.age));
    }
  },
  // основание — плоская буква без шарика; остов — пятиугольник сахара с точкой фосфата и светлой дугой-меткой
  // (основание садится ровно только с её стороны); нуклеотид — шар с буквой, кривой — с рыжим пунктиром
  /** @param {any} o @param {number} sx @param {number} sy @param {number} a */
  part(o, sx, sy, a) {
    if (o.k === 'nt') return this.nt(sx, sy, o.l, a, o.cr);
    const r = O_R * cam.z * .6; a *= .55; ctx.globalAlpha = 1; // мельче и тусклее нуклеотидов: части — сырьё, не цель руки
    if (o.k === 'b') {
      ctx.beginPath(); ctx.roundRect(sx - r, sy - r * .8, 2 * r, 1.6 * r, r * .3); ctx.fillStyle = rgb(NT[o.l], .35 * a); ctx.fill();
      ctx.strokeStyle = rgb(NT[o.l], .9 * a); ctx.lineWidth = 1.5; ctx.stroke();
      if (r > 5) label(o.l, sx, sy, Math.max(9, r * .9), NT[o.l], a, 800);
      return;
    }
    const ang = o.a || 0;
    ctx.beginPath(); for (let i = 0; i < 5; i++) { const t = ang + i * TAU / 5; ctx.lineTo(sx + Math.cos(t) * r, sy + Math.sin(t) * r); } ctx.closePath();
    ctx.fillStyle = rgb([225, 210, 170], .25 * a); ctx.fill(); ctx.strokeStyle = rgb([235, 220, 180], .85 * a); ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(sx, sy, r * 1.45, ang - O_SOCK, ang + O_SOCK); ctx.strokeStyle = rgb([255, 245, 215], .75 * a); ctx.lineWidth = Math.max(1.5, r * .22); ctx.stroke(); // метка
    ball(sx - Math.cos(ang) * r * 1.15, sy - Math.sin(ang) * r * 1.15, Math.max(2, r * .32), [255, 170, 90], a); // фосфат — напротив метки
  },
  /** @param {number} sx @param {number} sy @param {string} l @param {number} a @param {boolean} [cr] кривой */
  nt(sx, sy, l, a, cr = false) {
    const r = O_R * cam.z; glow(sx, sy, r * 1.4, NT[l], .15 * a); ball(sx, sy, r * .8, NT[l], cr ? .6 * a : a);
    if (r > 7) label(l, sx, sy, Math.max(9, r * .8), [20, 30, 35], .9 * a, 800);
    if (cr) ring(sx, sy, r * 1.05, [255, 150, 90], .95 * a, 2, [3, 3]);
  },
  drawPlayer(al) {
    ctx.globalAlpha = al;
    this.sl.draw(al);
    if (G.started && !G.paused && !G.prev && this.doneAt === null && !this.sl.held) this.drawHint(al);
    for (const fl of this.floats) { const [fx, fy] = W2S(fl.x, fl.y); labelIn(fl.txt, fx, fy - 16 - fl.t * 26, fl.sz, fl.c, clamp(1.8 - fl.t, 0, 1), 700); }
    if (this.hov && !this.hov.c.dead) this.drawStats(this.hov, al);
    ctx.globalAlpha = 1;
  },
  // строка свойств матрицы — слоем поверх, только при наведении (или пока матрица в руке)
  /** @param {{ c: any, x: number, y: number, f: number, a: number }} h @param {number} al */
  drawStats(h, al) {
    const c = h.c, a = al * h.a;
    const t1 = `♥${Math.ceil(c.hp)} ⚡${c.pr.sp.toFixed(1)} ♨${c.pr.mt.toFixed(1)} ${c.pr.rot < 0 ? '↺' : '↻'}${Math.abs(c.pr.rot).toFixed(2)}`;
    const nk = c.kr.filter(Boolean).length;
    const t2 = [...Object.entries(c.pr.fx).map(([k, n]) => `${FX[k][0]} ${FX[k][1].toLowerCase()}${n > 1 ? ' ×' + n : ''}`), ...(nk ? [`✗ кривых ${nk}: слабые звенья, распад в тепле`] : [])].join(' · ');
    ctx.font = '700 13px system-ui,sans-serif'; let w = ctx.measureText(t1).width;
    if (t2) { ctx.font = '700 12px system-ui,sans-serif'; w = Math.max(w, ctx.measureText(t2).width); }
    w += 20; const hh = t2 ? 42 : 26, x = clamp(h.x, w / 2 + 4, G.W - w / 2 - 4), y = clamp(h.y - hh / 2 - 4, hh / 2 + 4, G.H - hh / 2 - 4);
    ctx.globalAlpha = 1; ctx.fillStyle = rgb([14, 12, 26], .88 * a); ctx.beginPath(); ctx.roundRect(x - w / 2, y - hh / 2, w, hh, 9); ctx.fill();
    label(t1, x, y - (t2 ? 8 : 0), 13, h.f < .3 ? [255, 150, 120] : [225, 235, 245], a, 700);
    if (t2) label(t2, x, y + 10, 12, [130, 220, 255], a, 700);
  },
  // подсказка шага: кольцо держится за одну цель (Pin), строка — на месте над лавкой
  drawHint(al) {
    const near = (/** @type {any[]} */ L, /** @type {number} */ x, /** @type {number} */ y) => L.sort((u, v) => Math.hypot(u.x - x, u.y - y) - Math.hypot(v.x - x, v.y - y))[0];
    const free = () => this.n.filter(o => this.idle(o) && o.k === 'nt' && !o.cr && o.age > .5 && onScreen(...W2S(o.x, o.y), -20));
    if (this.st.bonds === 0) {
      const o = Pin.get('org:o', o => this.n.includes(o) && onScreen(...W2S(o.x, o.y), -20), () => near(free(), P.x, P.y));
      if (!o || !Tips.ok('rna:bond')) return;
      const to = Pin.get('org:to', q => q !== o && this.n.includes(q), () => near(free().filter(q => q !== o), o.x, o.y));
      const [sx, sy] = W2S(o.x, o.y); ring(sx, sy, O_R * cam.z + 8 + 3 * Math.sin(G.T * 5), GOLD, .8 * al, 2);
      tipLine('оттяни нуклеотид в кольце и отпусти в другой нуклеотид', al);
      if (to) { const [tx, ty] = W2S(to.x, to.y); if (onScreen(tx, ty, 0)) ghostSling(sx, sy, tx, ty, al); }
      return;
    }
    if (this.st.pzKill === 0 && this.chap >= 3) { // паразит: взять и зажать связь
      const pz = (/** @type {any} */ q) => !q.dead && q.pz && this.ch.includes(q) && onScreen(...W2S(q.x, q.y), -20);
      const x = Pin.get('rna:pz', pz, () => near(this.ch.filter(pz), P.x, P.y));
      if (x && Tips.ok('rna:pz')) { const [p, q] = [this.pos(x, 0), this.pos(x, 1)], [bx, by] = W2S((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); tipLine('зажми связь паразита и держи, не оттягивая, пока он не разорвётся', al); ghostLong(bx, by, al); return; }
    }
    if (this.st.tear === 0 && this.st.long >= O_TPL) { // лишняя цепочка мешает: зажать на связи — разорвать; матрицы не лишние (урок 142)
      const spare = (/** @type {any} */ q) => !q.dead && !q.pz && this.ch.includes(q) && !this.isTpl(q) && onScreen(...W2S(q.x, q.y), -20);
      const x = Pin.get('org:tear', spare, () => near(this.ch.filter(spare), P.x, P.y));
      if (x && Tips.ok('rna:tear')) { const [p, q] = [this.pos(x, 0), this.pos(x, 1)], [bx, by] = W2S((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); tipLine('лишнюю цепочку можно разорвать: зажми её связь и держи, не оттягивая', al); ghostLong(bx, by, al); return; }
    }
    const c = Pin.get('org:c', c => !c.dead && this.ch.includes(c) && (this.st.long < O_TPL ? !c.cp && !c.pz && c.s.length < O_MAX : this.nextSlot(c) >= 0), () => this.st.long < O_TPL ? near(this.ch.filter(c => !c.dead && !c.cp && !c.pz), P.x, P.y) : this.ch.find(c => this.nextSlot(c) >= 0));
    if (!c || this.st.dup > 0 || !Tips.ok(this.st.long < O_TPL ? 'rna:grow' : 'rna:pair')) return;
    if (this.st.long < O_TPL) { for (const i of [c.s.length, -1]) { const [ex, ey] = W2S(...this.pos(c, i)); ring(ex, ey, O_R * cam.z + 8, GOLD, .8 * al, 2); } tipLine(`оттяни нуклеотид и отпусти в кольцо на любом конце, пока в цепочке не станет ${O_TPL} букв`, al); }
    else { const j = this.nextSlot(c), [sx, sy] = W2S(...this.slot(c, j)); ring(sx, sy, O_R * cam.z + 8, GOLD, .8 * al, 2); tipLine(`напротив ${c.s[j]} встаёт ${PAIR[c.s[j]]}. Оттяни нуклеотид ${PAIR[c.s[j]]} и отпусти в кольцо`, al); }
  },
  overlay(al) {
    if (!G.started) return;
    const left = this.doneAt !== null ? (this.failed ? '' : '✓ ') + fmtClock(this.doneAt) : fmtClock(this.clock);
    hudClock(al, left, this.doneAt === null ? [255, 255, 255] : this.failed ? [255, 170, 140] : [140, 235, 170], this.bal(), []);
    if (!G.prev) hudTask(al, this.tk, `${G.W < 520 ? '' : 'УРОВЕНЬ 8 · '}ГЛАВА ${Math.max(1, Math.floor(this.chap))} ИЗ ${RX_CHN}`, this.steps(), this.stars, 'Мир РНК');
    // проверка: время и счёт плашкой под карточкой задания, отсчёт — цифрой посреди кадра (core.js Exam, урок 193)
    const EC = RX_CH[this.exRun ? this.exRun.ch : this.exCh];
    if (EC && EC.k && !G.prev && !Spot.on && !Cine.stop) Exam.draw(this, Exam.hud(this, this.exSpec(EC.k)), EC.n, G.W / 2, G.H / 2, 70, Math.max(G.H * .2, (G.taskY || 150) + 28));
    if (this.doneAt === null && !G.prev) { // над лавкой: тепло или холод, и сколько до смены; полоса — сколько осталось луже
      const per = this.coolT() + O_WARM, ph = this.cyc % per, y = aboveShop() - 6 - (this.upCh() ? 8 : 0), w = Math.min(240, G.W * .5), r = Math.max(0, this.rest()), hot = r < R_WARN, fr = this.frozen();
      const HR = this.exRun && this.exRun.k === 'hot' ? this.exRun : null;
      const txt = HR ? `жара: нити расходятся, цепочки слабеют · ещё ${Math.ceil(Math.max(0, RX_HOT_T - HR.t))} с` : this.warm ? `тепло: нити расходятся · ещё ${Math.ceil(per - ph)} с` : fr ? 'прохладно: пары держатся · перед вызовом тепло ждёт' : `прохладно: пары держатся · ещё ${Math.ceil(this.coolT() - ph)} с`;
      if (this.chap >= 2) label(txt, G.W / 2, y - 18, 14, this.warm ? [255, 180, 130] : [150, 220, 255], .9 * al, 800); // в главе 1 тепла ещё нет
      label(`лужа высохнет через ${fmtClock(r)}${fr ? ' · до конца вызова не сохнет' : ''}`, G.W / 2, y, hot ? 15 : 12, hot ? [255, 140, 110] : [190, 205, 215], .8 * al, 700);
      const npz = this.pzOf().length;
      if (this.st.ntHand || this.st.crook || npz) { // счёт букв: редкие — рыжим; паразиты — красным
        const sk = this.stock(), parts = [...NT_L.map(l => [`${l} ${sk.n[l]}`, this.poor.includes(l) ? [255, 190, 130] : [200, 225, 235]]), [`остовов ${sk.s}`, [225, 210, 170]], ...(npz ? [[`паразитов ${npz}`, [255, 120, 160]]] : [])];
        ctx.font = '700 13px system-ui,sans-serif'; const gap = 14, W = parts.reduce((s, [t]) => s + ctx.measureText(/** @type {string} */ (t)).width, 0) + gap * (parts.length - 1);
        let x = G.W / 2 - W / 2; for (const [t, c] of parts) { const tw = ctx.measureText(/** @type {string} */ (t)).width; label(/** @type {string} */ (t), x + tw / 2, y - 38, 13, /** @type {RGB} */ (c), .85 * al, 700); x += tw + gap; }
      }
      ctx.globalAlpha = 1; ctx.fillStyle = rgb([255, 255, 255], .14 * al); ctx.fillRect(G.W / 2 - w / 2, y + 11, w, 4);
      ctx.fillStyle = rgb(hot ? [255, 140, 110] : [150, 205, 255], .85 * al); ctx.fillRect(G.W / 2 - w / 2, y + 11, w * clamp(r / this.life, 0, 1), 4);
    }
    if (this.doneAt === null && !G.prev) edgeArrows([...this.ch.filter(c => !c.dead && c.mine && this.isTpl(c)).map(c => [c.x, c.y, '', /** @type {RGB} */ ([140, 235, 170])]), ...this.pzOf().map(c => [c.x, c.y, '', /** @type {RGB} */ ([255, 110, 160])])], 4); // к своим — зелёные, к паразитам — красные
    hudBanner(this.banner, 'УРОВЕНЬ 8 · та же лужа, много лет спустя', 'Мир РНК', 'сцепить буквы в цепочку, которая копирует себя', al, 'нуклеотиды → цепочки → самокопирование');
    ctx.globalAlpha = 1;
  },
  showCodex() { return false; },
  /** @param {any} o @param {string} t @param {string} sub */
  spot(o, t, sub) { Spot.show(o, t, sub, 6); },
  spotOk() { return this.doneAt === null; },
  viewR() { return O_VIEW; },
  hud() { return { title: '', sub: `лужа на берегу · ${this.warm ? 'тепло' : 'прохладно'}`, lines: [], goal: '', laws: [] }; },
};
