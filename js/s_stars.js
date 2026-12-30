"use strict";
/* Уровень 4. Звёзды — ~100 млн лет. После Большого взрыва есть только водород, гелий и капля лития; всё тяжелее куют звёзды.
   Ты сам звезда. Слоёв два, руль и сжатие в них одни и те же (автор 29.12.2026: «Давай верхний уровень звезд сделаем», «Делай слои
   жара», «Да, делай основным»; прежний уровень с облаком и рогаткой — design/4_stars_cloud.md).
   Снаружи летишь за курсором, ешь газ и звёзды меньше себя, обходишь тех, кто больше. Зажал — сжимаешься, и на тебя падает газ со
   всего кольца; отпустил, пока дуга золотая, — всё в кольце твоё, перетянул — вспышка сдула часть массы. Масса открывает топливо:
   0,08 Солнца — водород, 0,5 — гелий, 8 — кислород. Доля гелия в газе — твоя Y с «Ядер».
   Внутри — тот же полёт, но в самом себе: звезда круглая, в центре жарче всего, и каждое топливо горит в своём кольце. Ядра, которых
   коснулся, идут за тобой горстью; в кольце они сливаются, что выйдет — решает горсть. Глубже — жарче тебе: перегрелся, и всё из
   горсти разлетелось. Готовое уцелеет только у края звезды, туда его и несут. Нырнул — снаружи время стоит, и наоборот.
   Реакции: ⁴He + ⁴He → ⁸Be, живёт миг; ⁸Be + ⁴He → ¹²C (тройная альфа); ¹²C + ⁴He → ¹⁶O; ¹²C + p → ¹³C, ¹³C + p → ¹⁴N (начало
   CNO-цикла); ¹⁶O + ¹⁶O → ³¹P + p, ³¹P + p → ³²S. Водород звезда жжёт сама: 4p → ⁴He.
   Конец: дальше, до железа, массивная звезда куёт сама, железное ядро схлопывается — сверхновая, и вынесенные к краю ядра становятся
   атомами на следующем уровне. Взрывают звезду не C, N, O, а железо, которое уже не горит. Правда уровня — design/4_stars.md. */

// ---------- звезда, её срок и взрыв ----------
// ⁸Be живёт BE_LIFE с; взрыв разлетается ST_BOOM с
const BE_LIFE = 2.6, ST_BOOM = 2.6;
// не накопил C, N, O, P к взрыву — уровень не кончается: пепел звезды достанется следующей (луп, просьба игрока); успел с первой звезды —
// ST_FIRST очков сверху (обычный бонус уровня — 500). Звёзд — не больше ST_TRIES (REVIEW_NEON_4 §4 п. 9, решение автора: у уровня есть
// конец, урок 50): последняя догорела без цели — ядра уходят в «Атомы» без бонуса, недостающие C, N, O там принесёт пыль соседних сверхновых
const ST_FIRST = 1000, ST_TRIES = 3;
// срок, с: [масса до 8, предел массы]. Доля ⁴He в недрах: начинается с доли в газе (ST_HE0 — если пришёл не из «Ядер») и растёт к ST_HEMAX,
// пока водород выгорает: HEMAX − (HEMAX − Y)·e^(−t/τ), τ = ST_HTAU, тяжёлая жжёт быстрее. ST_WARN с до взрыва — предупреждение
const ST_LIFE = [170, 85], ST_HTAU = [60, 25], ST_HEMAX = .7, ST_HE0 = .25, ST_WARN = 20;
// раз в сколько секунд в кольце гелия сам рождается ⁸Be: [масса до 8, предел]
const ST_BE = [3.6, 1.8];
// цель: столько ядер вынести к краю до взрыва. Фосфор — автор 30.11: «раз есть фосфаты, значит фосфор и серу где-то надо создать»;
// сера — сверх цели, иначе её в «Атомы» несёт пыль соседних сверхновых
const ST_NEED = { '6,6': 5, '8,8': 5, '7,7': 3, '15,16': 1 };
// ядра звезды — один список для счёта, пепла новой звезды и итога: C, ¹³C, N, O, P, S
const ST_NUC = ['6,6', '6,7', '7,7', '8,8', '15,16', '16,16'];
const ST_GOAL = 'C, N, O, P'; // цель уровня словами: серы в ней нет, её к атомам несёт и пыль
/** во что сливаются два ядра (ключ — по возрастанию Z); из двух кислородов вылетает ещё протон @type {Record<string, [number, number]>} */
const ST_FUSE = { '2,2+2,2': [4, 4], '2,2+4,4': [6, 6], '2,2+6,6': [8, 8], '1,0+6,6': [6, 7], '1,0+6,7': [7, 7], '8,8+8,8': [15, 16], '1,0+15,16': [16, 16] };
// цель взята под конец срока — звезда догорает ещё не меньше ST_NOVA_T с; столько же идёт вызов «Сверхновая», и в конце она взрывается
const ST_NOVA_T = 40;
// понятие «по случаю» ждёт спокойного момента: между главами или ST_CALM с после ленты главы (урок 192)
const ST_CALM = 4;
// «Бериллий», вызов главы 2: ST_BEX_T с ⁸Be рождается рядом раз в ST_BEX_CD с (живых до ST_BEX_MAX); ¹²C из него — счёт с комбо: следующий
// не позже ST_BEX_GAP с — цепочка, каждые ST_BEX_STEP подряд множитель +1 до ST_BEX_MUL; перегрелся — с начала. ⁴He в кадре не меньше ST_BEX_HE
const ST_BEX_T = 40, ST_BEX_CD = 1.3, ST_BEX_MAX = 3, ST_BEX_GAP = 5, ST_BEX_STEP = 2, ST_BEX_MUL = 4, ST_BEX_HE = 6;
// «Сверхновая», вызов главы 4: цена ядра, вынесенного к краю, — каждое слияние вперёд дороже того, из чего оно вышло
/** @type {Record<string, number>} */
const ST_VAL = { '6,6': 1, '6,7': 2, '8,8': 2, '7,7': 3, '15,16': 6, '16,16': 7 };
// часы уровня («Звёзды», «Атомы») перед вызовом: стоят, пока его плашки нет, и ещё EX_HOLD с на ней — дальше идут, стоянкой времени не
// выиграть; в самом вызове стоят всегда
const EX_HOLD = 15;
/** @param {any} S */
const exHold = S => { const A = Exam.ask; return !!S.exRun || !(A && A.of === S && G.T - A.t0 > EX_HOLD); };
Object.assign(NUC_NAME, { '4,4': ['⁸Be', 'бериллий-8'], '6,6': ['¹²C', 'углерод-12'], '6,7': ['¹³C', 'углерод-13'], '7,7': ['¹⁴N', 'азот-14'], '8,8': ['¹⁶O', 'кислород-16'], '15,16': ['³¹P', 'фосфор-31'], '16,16': ['³²S', 'сера-32'] });
Object.assign(NUC_HALO, { 15: [255, 160, 60], 16: [250, 230, 70] }); // фосфор оранжевый, сера жёлтая — как атомы «Атомов»

// ---------- ты снаружи ----------
// масса (Солнце = 1): с чего начинаешь, предел; пороги топлива — водород, гелий, кислород; с какой главы какое зажигается; пока
// следующее не горит, масса не растёт выше SU_OVER его порога: набрал — сжимайся
const SU_M0 = .02, SU_MX = 100, SU_FUEL = [.08, .5, 8], SU_LV = [1, 2, 4], SU_OVER = 1.3;
// вид: обзор у сгустка и у самой тяжёлой звезды; радиус R0 · (m / M0)^RP; скорость там и там; камера отъезжает, пока растёшь
const SU_V0 = 9.5, SU_V1 = 17, SU_R0 = .5, SU_RP = .19, SU_SP = [5.6, 9.5];
// газ: одно облако на SU_CL единиц площади, облачков в облаке; облачко даёт долю SU_GM твоей массы, тяжёлой — меньше (SU_SOFT);
// SU_REACH — докуда газ сам падает на тебя (от края, в масштабе обзора)
const SU_CL = 130, SU_CLN = 10, SU_GM = .0075, SU_SOFT = 60, SU_REACH = 1.5;
// сжатие: полное за SU_SQT с, золотая дуга — с доли SU_BAND; кольцо у сжатого шире на SU_GULP; вспышка уносит долю SU_FL
const SU_SQT = 1.4, SU_BAND = .55, SU_GULP = 4.6, SU_FL = .12;
// звёзды: одна на SU_ST единиц площади, масса от твоей × e^[SU_SM]; меньше SU_OWN твоей — твоя, даёт долю SU_EAT своей массы
const SU_ST = 260, SU_SM = [-1.6, 1.5], SU_OWN = .95, SU_EAT = .15;
// шар чужой звезды — от твоего: (её масса / твоя)^SU_RO, чтобы больше и меньше было видно на глаз
const SU_RO = .42;
// больше тебя: ближе SU_DR рвёт газ (доля SU_DK массы в секунду вплотную) и тянет к себе (SU_PL, u/с), удар стоит SU_HIT; после удара
// SU_INV с тебя не тронут
const SU_DR = 2.6, SU_DK = .12, SU_PL = 3.2, SU_HIT = .18, SU_INV = 1.3;
// звёзды едят и друг друга (автор 29.12, урок 368): одна пара за раз, на глазах, потом SU_FE_CD с покоя; между шарами не больше SU_FE_R; падает со
// скоростью SU_FE_V (в начале, в конце; масштаб обзора), не дольше SU_FE_T с. Едоку — вся масса добычи, но потом он SU_FE_F с сыт: иначе одна
// звезда съела бы всех, а дай есть вволю — гигантами стали бы все
const SU_FE_CD = 8, SU_FE_R = 8, SU_FE_V = [.4, 4], SU_FE_T = 7, SU_FE_F = 25;
// чёрная дыра: радиус, тяга на расстоянии 3 (u/с), облачков в диске, во сколько раз густой газ сытнее, сколько массы отрывает
const SU_BHR = 1.3, SU_BHP = 5, SU_BHN = 44, SU_BHX = 1.6, SU_BHL = .25;
// чужой взрыв: раз в SU_SNT с, предупреждение SU_SNW с, скорость волны, докуда идёт, сколько уносит, сколько пепла оставляет
const SU_SNT = 16, SU_SNW = 5, SU_SNV = 10, SU_SNR = 15, SU_SNL = .1, SU_ASH = 6;
// горючее: облачко продлевает жизнь на SU_TG с, звезда — на SU_TS; твоего ⁴He из «Ядер» в недра — не больше SU_HE; нырок длится SU_GO с
const SU_TG = .5, SU_TS = 4, SU_HE = 6, SU_GO = 1;
// вызов «Скопление»: срок, норма (звёзд), раз в сколько секунд прилетает звезда меньше тебя и больше; масса на нём растёт в SU_CLU_M раз
// слабее: вызов — счёт, а не короткая дорога к следующему топливу; потери массы на любом вызове — SU_XL обычных
const SU_CLU_T = 40, SU_CLU_NEED = 16, SU_CLU_CD = 1.1, SU_BIG_CD = 4.5, SU_CLU_M = .15, SU_XL = .3;
// вызов «Чёрная дыра»: срок, норма (порций), облачков в порции, сколько порций отнимает падение
const SU_BH_T = 35, SU_BH_NEED = 16, SU_BH_K = 5, SU_BH_FALL = 3;
// недра: обзор; радиус звезды изнутри у массы 0,5 и у предела — вдвое-втрое больше обзора, звезда шире экрана (автор 29.12, урок 368); внешние края колец — водород, гелий, кислород — долями радиуса, у массы 0,5
// и у предела: тяжелее звезда — шире кольца; сжатие раздвигает их ещё в 1 + SU_SW раз
const SU_IV = 16, SU_IR = [32, 40], SU_LY = [[.62, .7], [.32, .46], [.12, .25]], SU_SW = .3;
// ты внутри: скорость, на сколько её убавляет каждое ядро в горсти; сколько ядер влезает в горсть, пока масса меньше 2, меньше 8 и больше;
// докуда достаёшь касанием и сжатием (к касанию — ещё радиус ядра); одно слияние длится SU_FT с
const SU_ISP = 16, SU_SLOW = .04, SU_HND = [4, 5, 6], SU_TCH = 1.1, SU_IG = 8, SU_FT = .35;
// жар: на сколько в секунду теплеешь у края, в кольце водорода (оба остужают), гелия и кислорода (1 — перегрелся); слияние гелия и кислорода греет ещё на
// SU_HF, вспышка на SU_HB; перегрелся — остыл до SU_HC и вылетел со скоростью SU_HV
const SU_HT = [-.55, -.18, .3, .75], SU_HF = .08, SU_HB = .25, SU_HC = .55, SU_HV = 24;
// кто где плавает: протонов и ⁴He на единицу площади их пояса; раз в сколько секунд звезда жжёт 4p → ⁴He, пока гелия меньше нормы (лёгкая, тяжёлая)
const SU_PD = .034, SU_HD = .036, SU_4P = [1.4, .8];
// край: ближе SU_RIM к нему ядра сами занимают пустые места, по одному в SU_DEP с; прижался ближе SU_PRS — встаёт и лишнее, вторым рядом
const SU_RIM = 5, SU_PRS = 2, SU_DEP = .12;
// нормы вызовов в недрах: «Бериллий» — счёт с комбо, «Сверхновая» — цена вынесенного к краю
const SU_BE_NEED = 20, SU_NOVA_NEED = 10;
/** места в оболочке: по одному на каждое ядро цели (ST_NEED), виды вперемешку по кругу @type {{ k: string, a: number }[]} */
const SU_SLOT = Object.entries(ST_NEED).flatMap(([k, n]) => Array.from({ length: n }, (_, i) => /** @type {[string, number]} */ ([k, (i + .5) / n]))).sort((a, b) => a[1] - b[1]).map(([k], i, A) => ({ k, a: i / A.length * TAU }));


// Главы: .5 — вызов главы (экран «Вызов», рекорд LB по ключу exam, поток core.js Exam); out — он идёт снаружи, а не в недрах
/** @type {Record<number, { n: string, line: string, k?: string, out?: boolean, exam?: string, need?: number }>} */
const ST_CH = {
  1: { n: 'Рождение', line: 'Ты сгусток холодного газа. Лети через облака: весь газ, до которого дотянешься, упадёт на тебя. Наберёшь массу, и в тебе загорится водород. Масса Солнца здесь 1.' },
  1.5: { n: 'Скопление', line: 'Рядом с тобой родились десятки звёзд. За 40 секунд проглоти как можно больше тех, что меньше тебя. Большие обходи: они рвут с тебя газ.', k: 'clu', out: true, exam: 's.clu', need: SU_CLU_NEED },
  2: { n: 'Тройная альфа', line: 'Дорасти до половины массы Солнца и сожмись: загорится гелий, и ты нырнёшь внутрь себя. Там собирай ядра и неси их в жаркое кольцо. Три гелия сольются в углерод, а углерод с гелием дают кислород.' },
  2.5: { n: 'Бериллий', line: 'В жарком кольце гелия рождается бериллий и почти сразу распадается. Влетай в него с гелием, и выйдет углерод. Сделай за 40 секунд как можно больше. Углерод подряд набирает комбо.', k: 'be', exam: 's.be2', need: SU_BE_NEED },
  3: { n: 'Гигант', line: 'Для фосфора нужен жар, а он есть только у тяжёлой звезды. Вернись наружу и дорасти до 8 масс Солнца. Свежий газ продлевает тебе жизнь. Рядом появится чёрная дыра, вокруг неё самый густой газ.' },
  3.5: { n: 'Чёрная дыра', line: 'За 35 секунд съешь как можно больше густого газа вокруг чёрной дыры. Чем ближе к ней, тем сильнее тянет. Упадёшь, и она оторвёт часть массы.', k: 'hole', out: true, exam: 's.hole', need: SU_BH_NEED },
  4: { n: 'Азот и фосфор', line: 'Сожмись в последний раз: загорится кислород. Азот делают из углерода и двух протонов в кольце водорода. Фосфор делают из двух ядер кислорода в самом центре. Там жарче всего, поэтому не задерживайся.' },
  4.5: { n: 'Сверхновая', line: 'Через 40 секунд звезда взорвётся. Вынеси к её краю побольше ядер: чем тяжелее ядро, тем больше очков. Всё, что останется в глубине, станет железом, а вынесенное разлетится и станет атомами.', k: 'nova', exam: 's.nova2', need: SU_NOVA_NEED },
};
const ST_CHN = 4;
// цвет звезды по массе, как у настоящих: красный карлик, оранжевая, жёлтая, белая, голубая
/** @type {[number, RGB][]} */
const SU_COL = [[.08, [255, 105, 60]], [.35, [255, 145, 75]], [.9, [255, 200, 105]], [1.6, [255, 236, 170]], [3, [255, 250, 238]], [9, [200, 220, 255]], [35, [150, 185, 255]]];
/** @param {number} m @returns {RGB} */
const suCol = m => {
  let i = 0; while (i < SU_COL.length - 1 && m > SU_COL[i + 1][0]) i++;
  const [a, ca] = SU_COL[i], [b, cb] = SU_COL[Math.min(SU_COL.length - 1, i + 1)];
  return a === b ? ca : /** @type {RGB} */ (mixc(ca, cb, clamp(Math.log(m / a) / Math.log(b / a), 0, 1)));
};
/** кольца жара: чей огонь и цвет линии @type {{ n: string, c: RGB }[]} */
const SU_RING = [{ n: 'горит водород', c: [255, 150, 95] }, { n: 'горит гелий', c: [255, 222, 120] }, { n: 'горит кислород', c: [215, 230, 255] }];
const SU_COLD = /** @type {RGB} */ ([176, 150, 235]), SU_BADC = /** @type {RGB} */ ([255, 80, 105]), SU_ASHC = /** @type {RGB} */ ([130, 240, 170]);
/** радиус по массе @param {number} m */
const suR = m => SU_R0 * (m / SU_M0) ** SU_RP;
/** место массы на пути от сгустка до предела, 0…1 @param {number} m */
const suK = m => clamp(Math.log(m / SU_M0) / Math.log(SU_MX / SU_M0), 0, 1);
/** масса словом: 0,05 · 0,5 · 2,4 · 19 @param {number} m */
const suN = m => (m < .0995 ? (Math.floor(m * 1000 + 1e-6) / 1000).toFixed(3) : m < .995 ? (Math.floor(m * 100 + 1e-6) / 100).toFixed(2).replace(/0$/, '') : m < 9.95 ? (Math.floor(m * 10 + 1e-6) / 10).toFixed(1).replace(/\.0$/, '') : String(Math.floor(m))).replace('.', ',');

const Stars = {
  key: 'stars', name: 'Звёзды', bg: [26, 10, 18], noKn: true, // ✦ не на что тратить — и не видно (core.js, hideKn)
  about: 'Ты сгусток газа. Расти, загорись и выкуй в своих недрах углерод, кислород, азот и фосфор',
  get act() { return this.phase === 'core' ? '' : 'держать: сжаться'; }, // кнопка под пальцем: в недрах сжиматься нечем, и она только закрывала поле (урок 368)
  controls: 'Лететь за курсором · зажать: сжаться',
  gest() { return { empty: 'вести: лететь · зажать: сжаться' }; },
  phase: 'gas', doneAt: null, m: SU_M0, fuel: 0, // обзор уровня спрашивают и до enter()
  mk: Nuclei.mk, float: Nuclei.float, drawNuc: Nuclei.drawNuc, // ядра — как на уровне 3
  ...Capts,

  enter(prev) {
    this.m = SU_M0; this.fuel = 0; this.phase = 'gas'; this.doneAt = null; this.boom = 0; // по ним обзор и тор считаются уже здесь
    this.o = []; this.floats = []; this.t = 0; this.clock = 0; this.endCd = -1; this.advanced = false; this.cheated = false; this.failed = false;
    this.kn = 0; this.spent = 0; this.banner = -1.5; this.tk = {}; this.seen = new Set(); this.made = 0; this.la = {}; // la — защёлки: что игрок уже сделал
    // часы: загорелся гелий (ignAt), сколько они стояли (frz), цель взята (readyAt); сколько звёзд догорело зря, успел с первой
    this.ignAt = null; this.frz = 0; this.readyAt = null; this.warned = false; this.starN = 0; this.first = false;
    // главы и вызовы (core.js Exam): глава, ждёт ли новая глава ленты, когда была лента; идущий вызов, итоги
    this.chap = 0; this.chPend = false; this.chapAt = -99; this.calmAt = -99; this.praised = 0; this.exCh = 0; this.exRun = null; this.exRes = {}; this.exShow = null;
    this.capts = []; this.captAt = {}; this.capCh = undefined;
    // ты: сжатие (sq), рывок в другой слой (go), неуязвимость, отдача
    this.sq = null; this.was = false; this.held0 = mouse.down; this.go = null; this.inv = 0; this.pop = 0; this.rob = null; this.robT = 0; this.gulpT = 0; this.sick = 0;
    // снаружи: звёзды, дыра, волна чужого взрыва; место и газ, оставленные снаружи, пока ты внутри (out)
    this.bs = []; this.fe = null; this.feT = 3; this.hole = null; this.wave = null; this.snT = SU_SNT; this.cd2 = 0; this.out = null;
    // внутри: горсть, идущее слияние, жар, насколько сжаты кольца, где вынырнул
    this.hand = []; this.fz = null; this.ht = 0; this.sw = 0; this.ia = null; this.depT = 0; this.popT = 0; this.hbT = 1; this.beT = 4; this.filled = false; this.myHe = 0;
    this.st = { eaten: 0, gas: 0, hit: 0, flare: 0, dive: 0, ash: 0, took: 0, hot: 0, kept: 0, scoop: 0 };
    P.vx = P.vy = 0; if (!prev) P.x = P.y = 0;
    this.C = { x: P.x, y: P.y };
    // доля гелия в газе — твоя Y с «Ядер» (с нуля — как в нашей Вселенной, 25 %); показ — в первый живой кадр. Не больше ST_HEMAX:
    // при Y ≈ 1 в недрах не было бы протонов, и азот невозможен. Проваленные «Ядра» несут Y так же
    this.Yin = prev && prev.key === 'nuclei' && typeof prev.Y === 'function' ? clamp(prev.Y(), 0, 1) : null;
    this.heP = this.Yin === null ? ST_HE0 : Math.min(ST_HEMAX, this.Yin); this.yShown = this.Yin === null; this.he0 = null;
    // тела «Ядер» стали облачками там же, где были: за 380 000 лет они поймали электроны. Li и Be — свои облачка, в недрах они сгорают в гелий;
    // чужие — с долей гелия heP. Твоё ядро (own, золотое кольцо) — образец: таких облачков ×CARRY_K, и его гелий в недрах сверх обычного
    this.gas = [];
    if (prev && prev.o) for (const o of prev.o) if (!o.dead) {
      const he = o.Z >= 3 || (o.mine ? o.Z >= 2 : Math.random() < this.heP), li = o.Z >= 3, own = !!o.mine;
      this.gas.push({ x: o.x, y: o.y, vx: o.vx * .5, vy: o.vy * .5, he, li, age: 1, own, src: o });
      if (own) for (const [x, y] of carryAt(o.x, o.y, .7, CARRY_K.stars - 1)) this.gas.push({ x, y, vx: o.vx * .5 + randn() * .1, vy: o.vy * .5 + randn() * .1, he, li, age: 1, own, src: null });
    }
    this.cloud(P.x + 5, P.y - 2, 0); this.cloud(P.x - 7, P.y + 4, 0); // первый газ виден сразу
    this.fillGas(true); this.setMu();
  },
  r() { return suR(this.m); },
  /** радиус чужой звезды @param {number} m */
  rOf(m) { return this.r() * clamp((m / this.m) ** SU_RO, .3, 4.2); },
  /** во сколько раз кадр шире начального: расстояния растут вместе с ним */
  vs() { return lerp(SU_V0, SU_V1, suK(this.m)) / SU_V0; },
  // тор вокруг звезды изнутри такой, что от одного её края не видно другого через шов даже на самом далёком зуме
  torL() { return TOR_K * (this.phase === 'core' ? SU_IV : SU_V1) / ZOOM_MIN; },
  viewR() { return this.phase === 'gas' ? lerp(SU_V0, SU_V1, suK(this.m)) : this.doneAt === null ? SU_IV : lerp(SU_IV, A_VIEW, smooth(0, 1, 1 - this.boom / ST_BOOM)); },
  wrap(L) {
    if (this.phase === 'core') torWrap(this.o, L); else { torWrap(this.gas, L); torWrap(this.bs, L); torWrap([this.hole, this.wave], L); }
    torWrap(this.floats, L);
  },
  // стоп-кадр — когда камера доехала и слой не меняется
  spotOk() { return !this.go && Math.abs(Math.log(cam.z / zoomFor(this))) < .12; },
  // облачко газа Вселенной: атомы водорода и гелия, гелия — доля heP (Y с «Ядер»). Упрощение: доля по числу облачков равна доле по массе
  // (честно атомов He было бы вчетверо меньше) — так твоя Y видна глазом
  puff(x, y, vx, vy, age) { return { x, y, vx, vy, he: Math.random() < this.heP, li: false, age, own: false, src: null }; },

  // ---------- масса и топливо ----------
  /** сколько массы нужно следующему топливу; всё горит — null */
  need() { return this.fuel < SU_FUEL.length ? SU_FUEL[this.fuel] : null; },
  /** ниже этого масса не падает: то, что уже горит, не гаснет, а набранное по заданию не отнять. Новая звезда из пепла легче порога,
      который прежняя уже засчитала: до него она дорастает сама, удар её туда не поднимет (урок 369) */
  floor() { return this.fuel < 3 && this.m >= SU_FUEL[this.fuel] && this.la[['gas', 'mid', 'big'][this.fuel]] ? SU_FUEL[this.fuel] : this.fuel ? SU_FUEL[this.fuel - 1] : SU_M0; },
  /** можно зажечь следующее: масса набрана, и глава та */
  ripe() { const n = this.need(); return n !== null && this.m >= n && this.chap >= SU_LV[this.fuel] && !this.exRun && !this.exWait(); },
  grow(d) { const n = this.need(), X = this.exRun; this.m = Math.max(this.m, Math.min(SU_MX, n === null ? SU_MX : n * SU_OVER, this.m + d * (X && X.k === 'clu' ? SU_CLU_M : 1))); this.pop = Math.min(1, this.pop + .25); this.setMu(); },
  lose(d) { this.m = Math.max(this.floor(), this.m - d * (this.exRun ? SU_XL : 1)); this.setMu(); },
  // масса — срок звезды и то, как быстро в ней выгорает водород (mu: 0 до массы 8, 1 у предела); часы не прыгают: остаётся та же доля горючего
  setMu() {
    const f = this.ignAt !== null ? clamp(this.rest() / this.life, 0, 1) : 1, mu = this.mu = clamp(Math.log(this.m / SU_FUEL[2]) / Math.log(SU_MX / SU_FUEL[2]), 0, 1);
    this.Ms = suN(this.m); this.life = lerp(ST_LIFE[0], ST_LIFE[1], mu); this.hTau = lerp(ST_HTAU[0], ST_HTAU[1], mu);
    if (this.ignAt !== null) this.ignAt = this.clock - this.frz - (1 - f) * this.life;
  },
  /** свежий водород продлевает жизнь @param {number} s */
  feed(s) { if (this.ignAt !== null) { this.ignAt = Math.min(this.ignAt + s, this.clock - this.frz); if (this.rest() > ST_WARN) this.warned = false; } },

  // ---------- мир снаружи ----------
  /** облако газа: кучка облачков плывёт вместе @param {number} x @param {number} y @param {number} age */
  cloud(x, y, age, n = SU_CLN) {
    const K = this.vs(), vx = randn() * .25, vy = randn() * .25;
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * 2.1 * K; this.gas.push(this.puff(x + Math.cos(a) * d, y + Math.sin(a) * d, vx + randn() * .1, vy + randn() * .1, age - Math.random() * .6)); }
  },
  /** газа в торе всегда поровну: съел — за кадром встаёт новое облако @param {boolean} [init] */
  fillGas(init) {
    const L = torL(this), want = Math.round(L * L / SU_CL) * SU_CLN;
    let n = this.gas.filter(g => !g.orb && !g.m).length;
    for (let k = 0; n < want && k < 400; k++, n += SU_CLN) { const [x, y] = torPos(3, init, L); if (init && Math.hypot(x - P.x, y - P.y) < 3) continue; this.cloud(x, y, init ? 0 : 1); }
  },
  /** звезда массой m @param {number} m @param {number} x @param {number} y */
  star(m, x, y, vx = randn() * .5, vy = randn() * .5) { const s = { x, y, vx, vy, m, age: 0, ph: Math.random() * TAU, dead: false }; this.bs.push(s); return s; },
  /** звёзд в торе поровну, массы — вокруг твоей: одни меньше, другие больше; слишком мелкие и слишком большие за кадром уходят */
  fillStars() {
    const L = torL(this), want = Math.round(L * L / SU_ST);
    for (const s of this.bs) if (!s.sn && (s.m < this.m * .08 || s.m > this.m * 14) && !inView(s.x, s.y, 3)) s.dead = true;
    this.bs = this.bs.filter(s => !s.dead);
    for (let k = 0; this.bs.length < want && k < 200; k++) { const [x, y] = torPos(3, false, L); this.star(clamp(this.m * Math.exp(rnd(SU_SM[0], SU_SM[1])), .03, 160), x, y).age = 1; }
  },
  /** чёрная дыра и её диск, сбоку от тебя: над тобой карточка задания, под тобой кнопка @param {number} d на каком расстоянии */
  mkHole(d) {
    for (const g of this.gas) if (g.orb) g.dead = true;
    const a = (Math.random() < .5 ? 0 : Math.PI) + rnd(.1, .7) * (Math.random() < .5 ? 1 : -1); this.hole = { x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, age: 0, dead: false };
    for (let i = 0; i < SU_BHN; i++) this.disk();
  },
  /** облачко густого газа на своей орбите */
  disk() { const H = this.hole, K = this.vs(), d = lerp(2.5, 6.2, Math.random()) * K, a = Math.random() * TAU, g = this.puff(H.x + Math.cos(a) * d, H.y + Math.sin(a) * d, 0, 0, -Math.random() * .8); g.orb = { d, a, w: 4.2 / d ** .9 }; g.rich = true; this.gas.push(g); },

  // ---------- кадр снаружи ----------
  tickGas(dt, live) {
    const on = live && !this.go && this.doneAt === null, K = this.vs(), far = viewRadius() * 1.3;
    this.pop = Math.max(0, this.pop - dt * 3); this.gulpT -= dt; this.inv -= dt; this.robT -= dt; this.sick = Math.max(0, this.sick - dt * 1.6); this.rob = null;
    if (on) { this.tickSq(dt); steer(P, lerp(SU_SP[0], SU_SP[1], suK(this.m)) * (this.sq ? .5 : 1), 4, dt); this.tickHole(dt, K); P.x += P.vx * dt; P.y += P.vy * dt; }
    else { mouse.clicked = false; if (!live) this.sq = null; }
    const r = this.r(), q = this.sq ? Math.min(1, this.sq.t / SU_SQT) : 0, reach = r + (SU_REACH + SU_GULP * q) * K, fr = Math.exp(-dt * 2.2), slow = Math.exp(-dt * .5);
    for (const g of this.gas) {
      g.age += dt;
      if (g.src && G.prev) { const [px, py] = toPrev(g.x, g.y); g.src.x = px; g.src.y = py; g.src.vx = g.src.vy = 0; } // тело «Ядер» гаснет там, где проявляется облачко
      if (g.orb) { const o = g.orb, H = this.hole; if (!H || H.dead) { g.orb = null; continue; } o.a += o.w * dt; g.x = H.x + Math.cos(o.a) * o.d; g.y = H.y + Math.sin(o.a) * o.d; }
      const dx = P.x - g.x, dy = P.y - g.y, d = Math.hypot(dx, dy) || 1e-6;
      if (d > far) { g.x += g.vx * dt; g.y += g.vy * dt; continue; }
      if (on && g.age > 0) {
        if (d < r * .95) { this.eatGas(g); continue; }
        if (g.go) { const v = 15 * K; g.vx = dx / d * v; g.vy = dy / d * v; }
        else if (d < reach) {
          if (g.orb) { g.vx = -Math.sin(g.orb.a) * g.orb.w * g.orb.d * .5; g.vy = Math.cos(g.orb.a) * g.orb.w * g.orb.d * .5; g.orb = null; }
          const f = (16 * (1 - d / reach) + 9) * K; g.vx = g.vx * fr + dx / d * f * dt; g.vy = g.vy * fr + dy / d * f * dt;
        }
      }
      if (g.orb) continue;
      if (!g.go && d >= reach) { g.vx *= slow; g.vy *= slow; const j = .22 * Math.sqrt(dt); g.vx += randn() * j; g.vy += randn() * j; }
      g.x += g.vx * dt; g.y += g.vy * dt;
    }
    this.gas = this.gas.filter(g => !g.dead);
    this.tickStars(dt, on, r, reach, K);
    if (!on || G.prev) return;
    this.tickNova(dt, K); this.tickFeast(dt, K);
    if ((this.cd2 -= dt) <= 0) { this.cd2 = .5; this.fillGas(); if (this.fuel) this.fillStars(); }
    this.teach();
  },
  // зажал — сжимаешься: кольцо шире, руль слабее. Отпустил на золотой дуге — всё в кольце твоё; набрал массу на новое топливо — загорелось
  tickSq(dt) {
    const down = mouse.down; mouse.clicked = false;
    if (mouse.cancel) { mouse.cancel = false; this.sq = null; this.held0 = down; }
    if (!down) this.held0 = false;
    if (down && !this.was && !this.held0) this.sq = { t: 0 };
    this.was = down;
    const S = this.sq; if (!S) return;
    if (down) { if ((S.t += dt) >= SU_SQT) this.burst(); return; }
    this.sq = null; const q = S.t / SU_SQT;
    if (q >= SU_BAND) { if (this.phase === 'core') this.scoop(); else this.gulp(); }
    else if (q > .25) { Sfx.play('fizzle'); if (!this.la.gulp || (this.phase === 'gas' && this.ripe())) this.float(P.x, P.y - this.r() - .8, 'рано: держи до золотой дуги', [200, 210, 235], 14); }
  },
  /** отпустил на золотой дуге */
  gulp() {
    const R = this.r() + (SU_REACH + SU_GULP) * this.vs(); let n = 0;
    for (const g of this.gas) if (!g.dead && g.age > 0 && Math.hypot(g.x - P.x, g.y - P.y) < R) { g.orb = null; g.go = 1; n++; }
    for (const s of this.bs) if (!s.sn && s.m < this.m * SU_OWN && Math.hypot(s.x - P.x, s.y - P.y) < R) { s.go = 1; n++; }
    this.la.gulp = true; this.gulpT = .35; Tips.did('stars:sq'); fxRing(P.x, P.y, R, GOLD, this.r(), .4); Sfx.play('throw');
    if (this.ripe()) this.light();
  },
  /** перетянул: вспышка сдувает газ вокруг и часть массы */
  burst() {
    if (this.phase === 'core') { this.flare(); return; }
    const lost = this.m - Math.max(this.floor(), this.m * (1 - SU_FL)), R = 6 * this.vs(); this.sq = null; this.held0 = true; this.st.flare++;
    this.lose(this.m * SU_FL); this.sick = 1;
    for (const L of [this.gas, this.bs]) for (const g of L) { const dx = g.x - P.x, dy = g.y - P.y, d = Math.hypot(dx, dy) || 1e-6; if (d < R && !g.orb) { g.go = 0; const v = 11 * this.vs() * (1 - d / R * .7) * (L === this.bs ? .4 : 1); g.vx += dx / d * v; g.vy += dy / d * v; } }
    this.shed(8, 1);
    fxFlash(P.x, P.y, 2.5 * this.vs(), [255, 210, 180], .5); fxRing(P.x, P.y, .5, SU_BADC, R, .6); Sfx.play('overheat');
    this.float(P.x, P.y - this.r() - .9, lost > .004 ? `вспышка: −${suN(lost)}` : 'вспышка: перетянул', SU_BADC, 15);
    this.caption({ x: 0, y: 0, scr: () => W2S(P.x, P.y) }, 'Перетянул, и вспышка сдула газ. Отпускай, пока дуга золотая.', CAP_BAD, 'stars:burst');
  },
  /** газ, сорванный с тебя, разлетается: его можно собрать снова @param {number} n @param {number} v */
  shed(n, v) { const r = this.r(), K = this.vs(); for (let i = 0; i < n; i++) { const a = TAU * (i + Math.random()) / n, g = this.puff(P.x + Math.cos(a) * r * 1.1, P.y + Math.sin(a) * r * 1.1, Math.cos(a) * 9 * v * K, Math.sin(a) * 9 * v * K, -.5); g.thin = true; this.gas.push(g); } },
  eatGas(g) {
    g.dead = true; this.st.gas++; Sfx.play('catch', this.m < .5 ? 0 : this.m < 8 ? 1 : 2);
    if (this.st.gas === 8) Tips.did('stars:fly');
    this.grow(this.m * SU_GM * (g.thin ? .3 : g.rich ? SU_BHX : 1) / (1 + this.m / SU_SOFT)); this.feed(SU_TG);
    if (g.rich && this.exRun && this.exRun.k === 'hole') { const R = /** @type {any} */ (this.exRun); R.g = (R.g || 0) + 1; if (R.g % SU_BH_K === 0) { R.s++; R.n++; fxRing(P.x, P.y, this.r(), GOLD, this.r() + 1.4, .4); } }
    if (g.own && (g.he || g.li) && this.myHe < SU_HE) { this.myHe++; this.caption(this.here(), 'Газ в золотом кольце вырос из твоих ядер. Его гелий окажется в твоих недрах.', CAP_C, 'stars:own'); }
    if (g.m) this.eatAsh(g.m, g.back);
  },
  // пепел прежней своей звезды (back): ядро возвращается на место у края. Чужой пепел падает в недра россыпью, к краю его несут рукой:
  // прежде он вставал на места сам, и к главе 4 они бывали заняты без игрока (урок 369)
  /** @param {string} k @param {boolean} [back] */
  eatAsh(k, back) {
    const [Z, N] = k.split(',').map(Number), o = this.mk(Z, N, this.C.x, this.C.y), home = back || !this.filled; o.mine = true;
    if (home) { this.stash(o, true); this.setSlot(o); } else { [o.x, o.y] = this.beltAt(this.belt(o)); o.age = 1; }
    this.st.ash++; Codex.note('n:' + k); fxRing(P.x, P.y, this.r(), SU_ASHC, this.r() + 1.6, .5); Sfx.play('segment');
    this.float(P.x, P.y - this.r() - .7, home ? `${NUC_NAME[k][0]} в оболочке` : `${NUC_NAME[k][0]} упал в недра`, SU_ASHC, 15);
    if (!home) this.caption(this.here(), 'Это пепел взорвавшейся звезды: готовые ядра. Они упали в твои недра. Нырни и вынеси их к краю.', CAP_C, 'stars:ash');
  },
  here() { return { x: 0, y: 0, scr: () => W2S(P.x, P.y) }; },

  /** @param {number} dt @param {boolean} on @param {number} r @param {number} reach @param {number} K */
  tickStars(dt, on, r, reach, K) {
    const far = viewRadius() * 1.4;
    for (const s of this.bs) {
      s.age += dt; const dx = P.x - s.x, dy = P.y - s.y, d = Math.hypot(dx, dy) || 1e-6, R = this.rOf(s.m), small = s.m < this.m * SU_OWN && !s.sn;
      s.pull = 0; s.rob = 0; if (s.fed) s.fed = Math.max(0, s.fed - dt * 1.4); if (s.full > 0) s.full -= dt;
      if (s.fast && d > viewRadius() * 2) { s.dead = true; continue; }
      if (d < far && on && s.age > .2) {
        if (small) {
          if (d < r * .85 + R * .35) { this.swallow(s); continue; }
          if (s.go) { const v = 13 * K; s.vx = dx / d * v; s.vy = dy / d * v; s.pull = 1; }
          else if (d < reach + R) { s.pull = 1 - d / (reach + R); const f = (10 * s.pull + 5) * K; s.vx += dx / d * f * dt; s.vy += dy / d * f * dt; }
        } else if (this.inv <= 0 && !s.fed) { // только что поела и выросла: миг, чтобы отвернуть
          if (d < (r + R) * .82) this.hit(s, dx / d, dy / d);
          else if (d < r + R + SU_DR * K) { s.rob = 1 - (d - (r + R) * .82) / (SU_DR * K + (r + R) * .18); this.rob = s; this.lose(this.m * SU_DK * s.rob * dt); P.x -= dx / d * SU_PL * s.rob * K * dt; P.y -= dy / d * SU_PL * s.rob * K * dt; if (this.robT <= 0) { this.robT = .5; Sfx.play('fizzle'); } }
        }
      }
      if (!s.fast && !s.go && !s.pull) { const v = Math.hypot(s.vx, s.vy), k = Math.exp(-dt * (v > 1.2 * K ? 1.5 : 0)); s.vx = s.vx * k + randn() * .1 * Math.sqrt(dt); s.vy = s.vy * k + randn() * .1 * Math.sqrt(dt); }
      s.x += s.vx * dt; s.y += s.vy * dt;
    }
    this.bs = this.bs.filter(s => !s.dead);
  },
  swallow(s) {
    s.dead = true; this.st.eaten++; const d = s.m * SU_EAT / (1 + this.m / SU_SOFT); this.grow(d); this.pop = 1; this.feed(SU_TS); this.la.star = true; Tips.did('stars:star');
    fxFlash(s.x, s.y, 1.2 * this.vs(), suCol(s.m), .45); fxRing(P.x, P.y, this.r(), suCol(this.m), this.r() + 2 * this.vs(), .5); Sfx.play('collide');
    this.float(P.x, P.y - this.r() - .7, `${G.T - (s.won ?? -9) < 4 ? 'успел первым: ' : ''}+${suN(Math.max(d, .01))}`, [255, 230, 160], 16);
    const R = this.exRun; if (R && R.k === 'clu') { R.s++; R.n++; Sfx.play('star'); }
  },
  // Звёзды едят и друг друга, но редко и только на глазах: меньшая срывается к большей, между ними ручеёк газа. Подлетел к ней первым — твоя,
  // промедлил — едок вырос на всю её массу, и золотая звезда может стать больше тебя.
  // Начинается, когда ты сам уже ел звезду; на вызовах трапез нет: там счёт твой
  tickFeast(dt, K) {
    const F = this.fe;
    if (F) {
      const { a, b } = F, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, v = lerp(SU_FE_V[0], SU_FE_V[1], Math.min(1, F.t / 3)) * K; F.t += dt;
      if (a.pull || a.go) a.won = G.T; // добыча уже падает на тебя
      if (a.pull || a.go || a.dead || b.dead || a.sn || b.sn || this.exRun || F.t > SU_FE_T) { this.fe = null; this.feT = SU_FE_CD; return; }
      a.vx = dx / d * v; a.vy = dy / d * v; F.k = clamp(F.t, 0, 1);
      if (d > this.rOf(b.m) * .85 + this.rOf(a.m) * .35) return;
      a.dead = true; this.bs = this.bs.filter(s => s !== a); this.fe = null; this.feT = SU_FE_CD;
      const was = b.m < this.m * SU_OWN; b.m = Math.min(160, b.m + a.m); b.fed = 1; b.full = SU_FE_F;
      if (was && b.m >= this.m * SU_OWN) this.caption(b, 'Она съела соседку и теперь больше тебя. Обходи её, пока не подрастёшь.', CAP_BAD, 'stars:over');
      fxFlash(a.x, a.y, this.rOf(a.m) * 1.6, suCol(a.m), .35); fxRing(b.x, b.y, this.rOf(b.m), suCol(b.m), this.rOf(b.m) + 1.4 * K, .5); if (inView(a.x, a.y)) Sfx.play('pop');
      return;
    }
    if (!this.la.star || this.exRun || (this.feT -= dt) > 0) return;
    this.feT = .5;
    const L = this.bs.filter(s => !s.sn && !s.fast && !s.go && !s.pull && !s.rob && s.age > .5 && inView(s.x, s.y, -.5)); let g = SU_FE_R * K, A = null, B = null;
    for (const a of L) for (const b of L) if (a.m < b.m * SU_OWN && !(b.full > 0)) { const q = Math.hypot(a.x - b.x, a.y - b.y) - this.rOf(a.m) - this.rOf(b.m); if (q < g) { g = q; A = a; B = b; } }
    if (!A) return;
    this.fe = { a: A, b: B, t: 0, k: 0 };
    if (A.m < this.m * SU_OWN) this.caption(A, 'Звёзды едят и друг друга. Подлети к маленькой первым, и её газ достанется тебе.', CAP_C, 'stars:feast');
  },
  /** врезался в звезду больше себя */
  hit(s, ux, uy) { this.knock(ux, uy, SU_HIT, 'звезда больше тебя'); s.m = Math.min(160, s.m * 1.03); },
  /** отбросило: масса сорвана, миг без руля и SU_INV с неуязвим @param {number} ux @param {number} uy @param {number} share @param {string} why */
  knock(ux, uy, share, why) {
    const was = this.m; this.lose(this.m * share); this.inv = SU_INV; this.sick = 1; this.sq = null; this.held0 = mouse.down; this.st.hit++;
    const v = 12 * this.vs(); P.vx = ux * v; P.vy = uy * v; P.dashT = .3; this.shed(9, .8);
    fxFlash(P.x, P.y, 1.6 * this.vs(), [255, 170, 130], .4); fxRing(P.x, P.y, this.r(), SU_BADC, this.r() + 3 * this.vs(), .5); Sfx.play('jolt', .5);
    this.float(P.x, P.y - this.r() - .8, was - this.m > .004 ? `${why}: −${suN(was - this.m)}` : why, SU_BADC, 15);
  },
  // чёрная дыра тянет тем сильнее, чем ближе; коснулся — оторвала часть массы и вышвырнула. Диск вокруг неё восполняется
  tickHole(dt, K) {
    const H = this.hole; if (!H) return; H.age += dt;
    const dx = H.x - P.x, dy = H.y - P.y, d = Math.hypot(dx, dy) || 1e-6, X = this.exRun && this.exRun.k === 'hole';
    if (d < 9 * K) { const u = Math.min(11, SU_BHP * (3 * K / d) ** 1.5) * K; if (P.dashT <= 0) { P.x += dx / d * u * dt; P.y += dy / d * u * dt; } this.la.hole = true; }
    if (d < SU_BHR * K + this.r() * .55 && this.inv <= 0) { this.knock(-dx / d, -dy / d, SU_BHL, 'дыра оторвала газ'); if (X) { const R = this.exRun; R.s = Math.max(0, R.s - SU_BH_FALL); } }
    if (d < 25 * K && this.gas.filter(g => g.orb).length < SU_BHN && Math.random() < dt * (X ? 9 : 3)) this.disk();
  },
  // чужая звезда раздувается и взрывается: волна бьёт, а на месте остаётся пепел — готовые ядра
  tickNova(dt, K) {
    const W = this.wave;
    if (W) {
      W.r += SU_SNV * K * dt; const dx = P.x - W.x, dy = P.y - W.y, d = Math.hypot(dx, dy) || 1e-6;
      if (!W.hit && W.r > d) { W.hit = true; if (d < SU_SNR * K && this.inv <= 0) this.knock(dx / d, dy / d, SU_SNL, 'волна взрыва'); }
      if (W.r > SU_SNR * K) this.wave = null;
    }
    const s = this.bs.find(s => s.sn);
    if (s) { if ((s.sn -= dt) <= 0) this.explode(s, K); return; }
    if (this.chap < 3 || this.exRun || this.exWait() || this.fuel < 2 || (this.snT -= dt) > 0) return;
    this.snT = SU_SNT;
    const c = this.bs.filter(s => s.m > this.m * 1.2 && inView(s.x, s.y, -2)).sort((a, b) => b.m - a.m)[0], a = Math.random() * TAU, dd = 8 * K, n = c || this.star(Math.max(9, this.m * 2), P.x + Math.cos(a) * dd, P.y + Math.sin(a) * dd, 0, 0);
    n.m = Math.max(n.m, 9); n.sn = SU_SNW; n.vx = n.vy = 0; Sfx.play('rush');
    this.spot(n, 'Чужая сверхновая', 'Эта звезда раздулась и сейчас взорвётся. Отлети подальше от волны.\nПотом вернись: на её месте останется пепел, готовые ядра для твоих недр.', this.rOf(n.m) * 1.6, () => !n.dead);
  },
  explode(s, K) {
    // в пепле только то, чего у звезды ещё не хватает: лишнее заросло бы россыпью, а на «Сверхновой» дало бы очки даром
    const few = (/** @type {string} */ k) => this.o.filter(o => !o.dead && nkey(o) === k).length + this.gas.filter(g => g.m === k).length < ST_NEED[k];
    s.dead = true; this.wave = { x: s.x, y: s.y, r: .5, hit: false, dead: false };
    for (let i = 0; i < SU_ASH * 2; i++) { const a = TAU * (i + Math.random() * .6) / SU_ASH / 2, v = rnd(2, 4.5) * K, g = this.puff(s.x, s.y, Math.cos(a) * v, Math.sin(a) * v, -.2); const k = (i % 4 === 1 ? ['6,6', '8,8'] : ['8,8', '6,6']).find(few); if (i % 2 && k) g.m = k; else g.rich = true; this.gas.push(g); }
    fxFlash(s.x, s.y, 7 * K, [255, 245, 220], 1.1); fxRing(s.x, s.y, 1, [255, 220, 160], 8 * K, .9); Sfx.play('collide'); Sfx.play('overheat');
  },

  // ---------- вызовы ----------
  // что считается и как идёт вызов — всё остальное (плашка с кнопкой, рекорд, итог) у core.js Exam
  /** @param {string} k @returns {ExamSpec} */
  exSpec(k) {
    if (k === 'clu') return { k, n: 'Скопление', lb: 's.clu', T: SU_CLU_T, need: SU_CLU_NEED, start: R => { R.cd = 0; R.m = 2; }, tick: (dt, R) => this.cluFeed(dt, R),
      hud: R => [{ ic: '★', n: R.s, score: true }], sum: R => `звёзд проглочено: ${R.s}` };
    if (k === 'hole') return { k, n: 'Чёрная дыра', lb: 's.hole', T: SU_BH_T, need: SU_BH_NEED, start: () => { if (!this.hole || Math.hypot(this.hole.x - P.x, this.hole.y - P.y) > 14 * this.vs()) this.mkHole(11 * this.vs()); },
      hud: R => [{ ic: '●', n: R.s, score: true }], sum: R => `порций густого газа: ${R.s}` };
    if (k === 'be') return { k, n: 'Бериллий', lb: 's.be2', T: ST_BEX_T, need: SU_BE_NEED, start: R => { R.cd = 0; this.beFeed(0, R); }, tick: (dt, R) => this.beFeed(dt, R),
      hud: R => [{ ic: '¹²C', n: R.s, score: true }, { mul: Exam.mul(R, ST_BEX_GAP, ST_BEX_STEP, ST_BEX_MUL) }], pay: R => R.s, sum: R => `углерод из бериллия ${R.n}, подряд до ${R.best}: счёт ${R.s}` };
    return { k, n: 'Сверхновая', lb: 's.nova2', T: null, hold: true, need: SU_NOVA_NEED,
      // бериллий рождается чаще, как на «Бериллии»; гореть звезде ровно ST_NOVA_T
      start: R => { R.cd = 0; R.m = this.worth(); /** @type {any} */ (R).has = this.kinds(); this.life = this.age() + ST_NOVA_T; }, tick: (dt, R) => { if (this.doneAt === null) this.beFeed(dt, R); }, left: () => Math.max(0, this.rest()),
      over: () => this.doneAt !== null, hud: R => [{ ic: '✸', n: this.novaN(R), score: true }], sum: R => `${/** @type {any} */ (R).got ? /** @type {any} */ (R).got + ': ' : ''}счёт ${R.s}` };
  },
  /** «Скопление»: звёзды летят через кадр, меньше тебя и больше @param {number} dt @param {any} R */
  cluFeed(dt, R) {
    const [hw, hh] = halfView(refZ()), K = this.vs();
    const from = (/** @type {number} */ m, /** @type {number} */ v, /** @type {number} */ w) => { const p = rimPos(1.5, refZ()), tx = cam.x + rnd(-hw, hw) * w - p.x, ty = cam.y + rnd(-hh, hh) * w - p.y, d = Math.hypot(tx, ty) || 1; const s = this.star(m, p.x, p.y, tx / d * v, ty / d * v); s.fast = true; return s; };
    if ((R.cd -= dt) <= 0) { R.cd = SU_CLU_CD; if (this.bs.filter(s => s.m < this.m && inRef(s.x, s.y)).length < 7) from(this.m * Math.exp(rnd(-1.3, -.25)), rnd(1.4, 3) * K, .6); }
    if ((R.m -= dt) <= 0) { R.m = SU_BIG_CD; from(this.m * rnd(1.6, 3.2), rnd(3, 4.5) * K, .35); }
  },

  // ---------- нырок ----------
  /** новое топливо загорелось */
  light() {
    const k = this.fuel++; this.sq = null; this.held0 = true; this.pop = 1;
    fxFlash(P.x, P.y, 5 * this.vs(), [255, 240, 200], .9); fxRing(P.x, P.y, .5, suCol(this.m), 12 * this.vs(), 1.1); fxRing(P.x, P.y, .3, GOLD, 7 * this.vs(), .8); Sfx.play('ignite');
    if (!k) { this.float(P.x, P.y - this.r() - 1, 'водород загорелся: ты звезда', GOLD, 19); msg('В тебе загорелся водород. Теперь ты красный карлик, самая маленькая из звёзд. Расти дальше.'); this.fillStars(); return; }
    this.float(P.x, P.y - this.r() - 1, k === 1 ? 'загорелся гелий' : 'загорелся кислород', GOLD, 19);
    if (this.ignAt !== null) this.ignAt = this.clock - this.frz; // новое топливо — полная полоска
    this.dive('core');
  },
  /** @param {'core' | 'gas'} to */
  dive(to) { if (this.go) return; this.go = { t: 0, to }; this.sq = null; mouse.down = false; this.held0 = true; Sfx.play('throw'); },
  /** смена слоя: другой мир ждёт там же, где ты его оставил @param {'core' | 'gas'} to */
  swap(to) {
    const p = { x: P.x, y: P.y };
    if (to === 'core') {
      this.out = { p, gas: this.gas }; this.gas = []; this.phase = 'core'; this.st.dive++;
      if (!this.filled) this.C = p;
      const a = this.ia ?? (G.W > G.H ? Math.PI : -Math.PI / 2), half = SU_IV * Math.max(G.W, G.H) / Math.max(100, Math.min(G.W, G.H)) / (G.zoom || 1);
      const d = this.ia === null ? Math.min(this.rim() * .8, Math.max(this.edge(1) + 3, half * .8)) : this.rim() * .8; P.x = this.C.x + Math.cos(a) * d; P.y = this.C.y + Math.sin(a) * d; // первый раз центр в кадре, потом — с края
      this.calmAt = G.T; this.ht = 0;
      if (this.ignAt === null) { this.ignAt = this.clock; this.frz = 0; this.warned = false; this.readyAt = null; }
    } else { this.spill(0); this.ia = Math.atan2(p.y - this.C.y, p.x - this.C.x); this.phase = 'gas'; this.gas = this.out.gas; P.x = this.out.p.x; P.y = this.out.p.y; this.inv = Math.max(this.inv, 1.5); this.la.up = true; }
    P.vx = P.vy = 0; cam.x = P.x; cam.y = P.y; cam.z = zoomFor(this); this.floats = []; G.fx = []; this.capts = [];
    if (to === 'core' && !this.filled) this.fillCore();
  },
  /** недра: протоны у края, ⁴He глубже; гелия тем больше, чем больше его в облаке, твой из «Ядер» — сверх */
  fillCore() {
    this.filled = true; this.he0 = this.heP; this.hand = []; this.fz = null; this.beT = 4;
    for (const o of this.o) this.setSlot(o); this.fillIn(true);
    Spot.show({ x: this.C.x, y: this.C.y }, 'Слои жара', `Ты внутри себя. Чем ближе к центру, тем жарче, и в каждом кольце горит своё.\nВлетай в ядра, и они пойдут за тобой. Неси их туда, где они сольются.`, this.edge(1) * 1.15);
  },

  // ---------- недра: слои жара ----------
  /** место массы на пути от гелия до предела, 0…1 */
  ik() { return clamp(Math.log(this.m / SU_FUEL[1]) / Math.log(SU_MX / SU_FUEL[1]), 0, 1); },
  /** радиус звезды изнутри */
  rim() { return lerp(SU_IR[0], SU_IR[1], this.ik()); },
  /** внешний край кольца: 0 — водород, 1 — гелий, 2 — кислород; сжал звезду — кольца шире @param {number} i */
  edge(i) { return this.rim() * lerp(SU_LY[i][0], SU_LY[i][1], this.ik()) * (1 + SU_SW * this.sw); },
  /** слой в точке: 0 — оболочка, 1 — кольцо водорода, 2 — гелия, 3 — кислорода (его нет, пока кислород не горит) */
  lay(x, y) { const d = Math.hypot(x - this.C.x, y - this.C.y); return d < this.edge(2) && this.fuel > 2 ? 3 : d < this.edge(1) ? 2 : d < this.edge(0) ? 1 : 0; },
  /** сколько ядер влезает в горсть: тяжелее звезда — больше */
  cap() { return SU_HND[this.m < 2 ? 0 : this.m < SU_FUEL[2] ? 1 : 2]; },
  loose(o) { return !o.dead && !o.held && o.slot === undefined; },
  /** пояс, где плавает ядро: [ближе к центру, дальше] */
  belt(o) { const R = this.rim(); return o.Z === 1 ? [this.edge(0) * .82, R - 1.5] : o.Z === 4 ? [this.edge(1) * .4, this.edge(1) * .95] : [this.edge(1) * (o.Z === 2 ? 1 : 1.15), this.edge(0) * (o.Z === 2 ? 1 : .9)]; },
  /** точка пояса @param {number[]} b @param {number} [a] угол */
  beltAt(b, a = Math.random() * TAU) { const d = Math.sqrt(lerp(b[0] ** 2, b[1] ** 2, Math.random())); return [this.C.x + Math.cos(a) * d, this.C.y + Math.sin(a) * d]; },
  /** протонов и гелия в поясах поровну: свежий водород приходит с края, гелий звезда жжёт из него сама @param {boolean} [init] */
  fillIn(init) {
    const area = (/** @type {number[]} */ b) => Math.PI * (b[1] ** 2 - b[0] ** 2), L = this.o.filter(o => this.loose(o));
    const ps = L.filter(o => o.Z === 1), hs = L.filter(o => o.Z === 2), bp = this.belt({ Z: 1 }), bh = this.belt({ Z: 2 });
    const wp = Math.round(area(bp) * SU_PD), wh = Math.round(area(bh) * SU_HD * clamp(this.heCore() * 2, .6, 1.3)) + (init ? this.myHe : 0);
    const put = (/** @type {number} */ Z, /** @type {number[]} */ b) => { let q = this.beltAt(b); for (let k = 0; k < 8 && (init ? Math.hypot(q[0] - P.x, q[1] - P.y) < 4 : inView(q[0], q[1], 1)); k++) q = this.beltAt(b); const o = this.mk(Z, Z === 2 ? 2 : 0, q[0], q[1], randn() * .4, randn() * .4); o.age = init ? 1 : 0; return o; };
    if (init) { for (let i = ps.length; i < wp; i++) put(1, bp); for (let i = hs.length; i < wh; i++) put(2, bh); return; }
    if (ps.length < wp) put(1, bp);
    if (hs.length >= wh || this.hbT > 0) return;
    this.hbT = lerp(SU_4P[0], SU_4P[1], this.ik());
    const e = this.edge(0), near = ps.filter(o => o.age > .5 && Math.abs(Math.hypot(o.x - this.C.x, o.y - this.C.y) - e) < 4), p0 = near[Math.random() * near.length | 0];
    const four = p0 ? near.sort((u, v) => Math.hypot(u.x - p0.x, u.y - p0.y) - Math.hypot(v.x - p0.x, v.y - p0.y)).slice(0, 4) : [];
    if (four.length < 4 || Math.hypot(four[3].x - p0.x, four[3].y - p0.y) > 9) { put(2, bh); return; }
    const c = centroid(four), he = this.mk(2, 2, c.x, c.y); four.forEach(o => { o.dead = true; }); he.age = .6;
    fxRing(c.x, c.y, .3, [255, 240, 180], 2.6, .6); if (inView(c.x, c.y)) this.float(c.x, c.y, '4p → ⁴He', [255, 230, 170], 12);
  },

  // ---------- недра: горсть ----------
  take(o) { o.held = true; o.go = 0; o.vx = o.vy = 0; this.hand.push(o); },
  letGo(o) { o.held = false; this.hand = this.hand.filter(q => q !== o); },
  /** горсть разлетелась от тебя @param {number} v скорость */
  spill(v) {
    this.fz = null;
    this.hand.forEach((o, i) => { const a = i / Math.max(1, this.hand.length) * TAU + G.T; o.held = false; o.no = .9; o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v; if (o.Z === 4) o.life = BE_LIFE; }); this.hand = [];
  },
  /** что сольётся в горсти при таком жаре: пара ядер (или четыре протона), ничего — null @param {number} L слой */
  pair(L) {
    const H = this.hand, of = (/** @type {string} */ k) => H.filter(o => nkey(o) === k), he = of('2,2'), be = of('4,4'), c = of('6,6'), p = of('1,0'), ox = of('8,8');
    if (L >= 2) { if (be[0] && he[0]) return [be[0], he[0]]; if (he.length > 2) return [he[0], he[1]]; }
    if (L >= 3 && this.fuel > 2 && ox.length > 1) return [ox[0], ox[1]];
    if (L >= 1 && p[0]) { const t = of('6,7')[0] || c[0] || of('15,16')[0]; if (t) return [t, p[0]]; if (p.length > 3) return p.slice(0, 4); }
    return L >= 2 && c[0] && he[0] ? [c[0], he[0]] : null;
  },
  /** [Z, N] того, что выйдет из ядер горсти @param {any[]} A */
  fusion(A) { return A.length > 2 ? [2, 2] : ST_FUSE[A.slice().sort((a, b) => a.Z - b.Z).map(nkey).join('+')]; },
  /** что горсть даст и в каком кольце: ближайшее к краю кольцо, где в ней есть чему слиться */
  plan() {
    for (let L = 1; L <= 3; L++) { const A = this.pair(L); if (A) return { L, k: A.length < 3 && A[0].Z === 2 && A[1].Z === 2 ? '6,6' : this.fusion(A).join(',') }; } // два гелия дадут бериллий, а с третьим он сразу углерод
    return null;
  },
  /** коснулся свободного ядра: сливается с горстью, если тут жарко, иначе идёт за тобой */
  touch(o) {
    const L = Math.max(this.lay(P.x, P.y), this.lay(o.x, o.y));
    if (o.Z === 4) { const he = this.hand.find(q => nkey(q) === '2,2'); if (he && !this.fz) { this.take(o); this.fz = { L: [o, he], t: 0 }; } return; }
    if (this.hand.length < this.cap()) { this.take(o); this.st.took++; Sfx.play('catch', Math.min(2, this.hand.length >> 1)); fxRing(o.x, o.y, .3, nucHalo(o.Z), 1.8, .3); if (this.st.took === 6) Tips.did('stars:in'); return; }
    // горсть полна: сольётся с тем, что в ней, или отскочит
    if (!this.fz) { this.hand.push(o); const A = this.pair(L); this.hand.pop(); if (A && A.includes(o)) { this.take(o); this.fz = { L: A, t: 0 }; return; } }
    const dx = o.x - P.x, dy = o.y - P.y, d = Math.hypot(dx, dy) || 1; o.go = 0; o.vx += dx / d * 5; o.vy += dy / d * 5; o.no = .4;
  },
  /** отпустил на золотой дуге: всё свободное в кольце летит к тебе */
  scoop() {
    const R = SU_TCH + SU_IG; this.st.scoop++; this.gulpT = .35; Tips.did('stars:scoop'); fxRing(P.x, P.y, R, GOLD, 1.5, .4); Sfx.play('throw');
    const L = this.o.filter(o => this.loose(o) && o.Z !== 4 && o.age > .3 && Math.hypot(o.x - P.x, o.y - P.y) < R).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y));
    for (const o of L.slice(0, Math.max(1, this.cap() - this.hand.length))) { o.go = 1; o.no = 0; }
  },
  /** перетянул: вспышка раскидала горсть и подогрела тебя */
  flare() {
    this.sq = null; this.held0 = true; this.st.flare++; this.spill(9); this.ht = Math.min(.95, this.ht + SU_HB); this.sick = 1;
    fxFlash(P.x, P.y, 4, [255, 210, 180], .5); fxRing(P.x, P.y, .5, SU_BADC, 8, .6); Sfx.play('overheat');
    this.caption(this.here(), 'Перетянул, и вспышка раскидала всё, что ты нёс.', CAP_BAD, 'stars:flare');
  },
  /** перегрелся: горсть разлетелась, тебя вынесло к краю */
  scald() {
    const dx = P.x - this.C.x, dy = P.y - this.C.y, d = Math.hypot(dx, dy) || 1, ux = d > .5 ? dx / d : 0, uy = d > .5 ? dy / d : -1, n = this.hand.length;
    this.spill(7); this.ht = SU_HC; this.inv = SU_INV; this.sick = 1; this.sq = null; this.held0 = mouse.down; this.st.hot++;
    P.vx = ux * SU_HV; P.vy = uy * SU_HV; P.dashT = .55;
    if (this.exRun && this.exRun.k === 'be') Exam.miss(this.exRun);
    fxFlash(P.x, P.y, 5, [255, 150, 110], .6); fxRing(P.x, P.y, .5, SU_BADC, 9, .6); Sfx.play('jolt', .6); Sfx.play('overheat');
    this.float(P.x, P.y - 3, n ? 'перегрелся и всё выронил' : 'перегрелся', SU_BADC, 17);
  },
  /** ядра горсти слились @param {any[]} A */
  fuse(A) {
    const L = this.lay(P.x, P.y), [Z, N] = this.fusion(A);
    for (const o of A) { o.dead = true; this.letGo(o); }
    const o = this.mk(Z, N, P.x, P.y); o.age = 1; o.mine = true; this.take(o); this.made++; if (Z > 2 && Z !== 7 && N !== 7) this.ht = Math.min(1, this.ht + SU_HF);
    if (Z === 15) { const a = Math.atan2(P.y - this.C.y, P.x - this.C.x), q = this.mk(1, 0, P.x, P.y, Math.cos(a) * 14, Math.sin(a) * 14); q.age = 1; q.no = 1; }
    fxFlash(P.x, P.y, 2.6, SU_RING[clamp(L - 1, 0, 2)].c, .5); fxRing(P.x, P.y, .4, nucHalo(Z), 4.5, .5); Sfx.play('segment');
    this.gain(o);
    if (Z === 6 && N === 6) { this.exHit(o); if (this.exRun && this.exRun.k === 'be') this.stash(o, true); }
    if (Z === 6 && N === 7) this.caption(this.here(), 'Углерод поймал протон. Ещё один протон, и выйдет азот.', CAP_C, 'stars:c13');
    if (Z === 15) this.caption(this.here(), 'Фосфор готов. Уходи и обходи протоны: от протона он станет серой.', CAP_C, 'stars:p31');
    if (Z === 16) this.caption(this.here(), 'Протон попал в фосфор, и вышла сера. Она тоже пригодится, но фосфор придётся сделать ещё раз.', CAP_C, 'stars:s32');
  },
  /** новое ядро — подпись с именем, нужное звезде — его знак; ✦ копятся молча */
  gain(o) {
    const k = nkey(o), nm = NUC_NAME[k], isNew = !this.seen.has(k), pts = (isNew ? 10 : 0) + (ST_NEED[k] ? 8 : 0); Codex.note('n:' + k); this.seen.add(k);
    if (!pts) return;
    this.kn += pts; this.float(o.x, o.y - .4, isNew ? `НОВОЕ ${nm[0]} ${nm[1]}` : nm[0], isNew ? [255, 215, 110] : [140, 220, 255], isNew ? 18 : 15);
  },
  beSplit(o, txt) {
    o.dead = true;
    const a = Math.random() * TAU;
    for (const s of [1, -1]) { const n = this.mk(2, 2, o.x + Math.cos(a) * .4 * s, o.y + Math.sin(a) * .4 * s, o.vx + Math.cos(a) * 2.2 * s, o.vy + Math.sin(a) * 2.2 * s); n.age = 1; n.nb = 1; n.mine = o.mine; }
    fxRing(o.x, o.y, .3, [255, 200, 150], 1.6, .5);
    this.float(o.x, o.y, txt, [255, 200, 150], 13);
  },
  cnt(k) { return this.o.filter(o => !o.dead && nkey(o) === k).length; },

  // ---------- недра: места у края ----------
  /** сколько ядер вынесено к краю @param {string} k */
  kept(k) { return this.o.filter(o => !o.dead && o.slot !== undefined && nkey(o) === k).length; },
  /** пустое место для ядра, ближнее к точке; нет — -1 @param {string} k @param {number} a угол */
  slotFor(k, a) { const T = new Set(this.o.map(o => (o.dead ? undefined : o.slot))); let b = -1, bd = 9; SU_SLOT.forEach((s, i) => { const d = Math.abs(Math.atan2(Math.sin(s.a - a), Math.cos(s.a - a))); if (s.k === k && !T.has(i) && d < bd) { b = i; bd = d; } }); return b; },
  /** ядро уходит на своё место; нет пустого — вторым рядом, если any @param {any} o @param {boolean} [any] */
  stash(o, any) {
    const a = Math.atan2(P.y - this.C.y, P.x - this.C.x), i = this.slotFor(nkey(o), a); if (i < 0 && !any) return false;
    this.letGo(o); o.slot = i < 0 ? SU_SLOT.length + this.st.kept : i; o.sa = i < 0 ? a + randn() * .25 : SU_SLOT[i].a; o.row = i < 0 ? 1 : 0; o.in = false; o.age = 1; this.st.kept++;
    if (this.exRun && this.exRun.k === 'nova') { const v = ST_VAL[nkey(o)] || 0; this.float(o.x, o.y - 1, `+${v}`, GOLD, 15 + v); Sfx.play(v > 1 ? 'star' : 'catch'); }
    return true;
  },
  slotXY(o) { const R = this.rim() + o.row * 3.4; return [this.C.x + Math.cos(o.sa) * R, this.C.y + Math.sin(o.sa) * R]; },
  /** на место сразу, без полёта: был снаружи, а край сдвинулся */
  setSlot(o) { if (o.slot === undefined) return; [o.x, o.y] = this.slotXY(o); o.in = true; o.vx = o.vy = 0; },
  /** цель звезды накоплена */
  ready() { return this.phase === 'core' && Object.keys(ST_NEED).every(k => this.kept(k) >= ST_NEED[k]); },
  /** сколько каких ядер у края @returns {Record<string, number>} */
  kinds() { return Object.fromEntries(ST_NUC.map(k => [k, this.kept(k)])); },
  /** их цена в очках «Сверхновой» (ST_VAL) */
  worth() { return ST_NUC.reduce((a, k) => a + this.kept(k) * ST_VAL[k], 0); },
  /** счёт «Сверхновой»: на сколько подорожал край за вызов. Вынесенное раньше (R.m) тоже станет атомами, но вызов за игрока не пройдёт @param {ExamRun} R */
  novaN(R) { return Math.max(0, this.worth() - R.m); },

  // ---------- недра: бериллий ----------
  /** бериллий на миг рождается в кольце гелия @param {number} a угол */
  beAt(a) { const [x, y] = this.beltAt(this.belt({ Z: 4 }), a), o = this.mk(4, 4, x, y, randn() * .3, randn() * .3); o.age = .5; o.life = BE_LIFE; fxRing(x, y, .3, [255, 200, 150], 2.4, .5); return o; },
  /** «Бериллий» и «Сверхновая»: бериллий чаще и с твоей стороны, гелий рядом не кончается @param {number} dt @param {any} R */
  beFeed(dt, R) {
    if ((R.cd -= dt) > 0) return; R.cd = ST_BEX_CD; const a = Math.atan2(P.y - this.C.y, P.x - this.C.x);
    if (this.o.filter(o => this.loose(o) && o.Z === 4).length < ST_BEX_MAX) this.beAt(a + rnd(-.7, .7));
    if (this.o.filter(o => this.loose(o) && o.Z === 2 && inRef(o.x, o.y, -1)).length < ST_BEX_HE) { const e = this.edge(1), [x, y] = this.beltAt([e, Math.min(this.edge(0), e + 6.5)], a + rnd(-.65, .65)); this.mk(2, 2, x, y, 0, 0); }
  },
  /** углерод из ⁸Be на «Бериллии»: комбо @param {{ x: number, y: number }} o */
  exHit(o) {
    const R = this.exRun; if (!R || R.k !== 'be') return;
    const m = Exam.hit(R, ST_BEX_GAP, ST_BEX_STEP, ST_BEX_MUL);
    this.float(o.x, o.y - 1, m > 1 ? `+${m} · комбо ×${m}` : '+1', m > 1 ? GOLD : [255, 236, 170], 14 + 2 * m);
    if (m > 1) { fxRing(o.x, o.y, .4, GOLD, 2.2, .5); Sfx.play('star'); }
  },

  // ---------- кадр внутри ----------
  tickCore(dt, live) {
    if (this.doneAt !== null) { // взорвалась: ядра разлетаются, тормозят и остывают
      const k = Math.exp(-dt * 1.5); for (const o of this.o) if (!o.dead) { o.age += dt; o.rot += dt * .6; o.vx *= k; o.vy *= k; o.x += o.vx * dt; o.y += o.vy * dt; }
      return;
    }
    const on = live && G.started && !this.go && !G.prev, C = this.C, R = this.rim();
    this.gulpT -= dt; this.inv -= dt; this.sick = Math.max(0, this.sick - dt * 1.6); this.hbT -= dt; this.depT -= dt;
    if (on) {
      this.tickSq(dt); steer(P, SU_ISP * (1 - SU_SLOW * this.hand.length) * (this.sq ? .5 : 1), 5, dt); P.x += P.vx * dt; P.y += P.vy * dt;
      const dx = P.x - C.x, dy = P.y - C.y, d = Math.hypot(dx, dy) || 1e-6, m = R - 1.2; // наружу — только кнопкой: край держит
      if (d > m) { P.x = C.x + dx / d * m; P.y = C.y + dy / d * m; const v = (P.vx * dx + P.vy * dy) / d; if (v > 0) { P.vx -= dx / d * v; P.vy -= dy / d * v; } }
    } else { mouse.clicked = false; if (!live) this.sq = null; }
    this.sw += ((this.sq ? Math.min(1, this.sq.t / SU_SQT) : 0) - this.sw) * (1 - Math.exp(-dt * 9));
    const L = this.lay(P.x, P.y), n = this.hand.length, orb = 1.5 + .3 * n, k = 1 - Math.exp(-dt * 16);
    for (const o of this.o) {
      if (o.dead) continue; o.age += dt; o.rot += dt * .6; o.no = (o.no || 0) - dt;
      if (o.slot !== undefined) {
        const [x, y] = this.slotXY(o), q = 1 - Math.exp(-dt * 5); o.x += (x - o.x) * q; o.y += (y - o.y) * q;
        if (!o.in && Math.hypot(x - o.x, y - o.y) < .6) { o.in = true; fxRing(x, y, .5, GOLD, 4, .5); Sfx.play('segment'); }
        continue;
      }
      if (o.held) { // горсть кружит вокруг тебя; то, что сливается, сходится в середину
        const i = this.hand.indexOf(o), a = G.T * 1.2 + i * TAU / Math.max(3, n), d = orb * (this.fz && this.fz.L.includes(o) ? Math.max(0, 1 - this.fz.t * 1.1) : 1);
        o.x += (P.x + Math.cos(a) * d - o.x) * k; o.y += (P.y + Math.sin(a) * d - o.y) * k; continue;
      }
      if (o.Z === 4 && live && (o.life -= dt) <= 0) { this.beSplit(o, 'распался'); continue; }
      const dx = P.x - o.x, dy = P.y - o.y, d = Math.hypot(dx, dy) || 1e-6;
      if (o.go) { o.vx = dx / d * 20; o.vy = dy / d * 20; if (n >= this.cap() || d > SU_IG * 2) { o.go = 0; o.vx *= .1; o.vy *= .1; } }
      else {
        const cx = o.x - C.x, cy = o.y - C.y, c = Math.hypot(cx, cy) || 1e-6, [lo, hi] = this.belt(o), f = c < lo ? Math.min(6, 2 * (lo - c)) : c > hi ? -Math.min(6, 2 * (c - hi)) : 0, j = .7 * Math.sqrt(dt), s = Math.exp(-dt * .9);
        o.vx = (o.vx + cx / c * f * dt + randn() * j) * s; o.vy = (o.vy + cy / c * f * dt + randn() * j) * s;
      }
      o.x += o.vx * dt; o.y += o.vy * dt;
      if (on && o.age > .3 && !(o.no > 0) && this.inv <= SU_INV - .5 && d < SU_TCH + o.rad * .8) this.touch(o);
    }
    if (!live) return;
    if (on) {
      // в кольце гелия протоны срывает с горсти сразу: углерод там чистый, без ¹³C. Слияние: пара сходится SU_FT с
      if (L > 1) for (const o of this.hand.filter(o => o.Z === 1 && !(this.fz && this.fz.L.includes(o)))) { const a = Math.atan2(o.y - C.y, o.x - C.x); this.letGo(o); o.no = 1.2; o.vx = Math.cos(a) * 14; o.vy = Math.sin(a) * 14; }
      if (this.fz) { if (this.fz.L.some(o => o.dead || !o.held)) this.fz = null; else if ((this.fz.t += dt / SU_FT) >= 1) { const A = this.fz.L; this.fz = null; this.fuse(A); } }
      else { const A = this.pair(L); if (A) this.fz = { L: A, t: 0 }; }
      // у края остываешь, и ядра расходятся по местам
      const dr = R - Math.hypot(P.x - C.x, P.y - C.y);
      if (dr < SU_RIM && this.depT <= 0 && !this.fz) { const X = dr < SU_PRS || (this.exRun && this.exRun.k === 'nova'); for (const o of this.hand) if (ST_NUC.includes(nkey(o)) && this.stash(o, X || o.Z === 16)) { this.depT = SU_DEP; break; } }
      this.ht = clamp(this.ht + SU_HT[L] * dt * (L && this.inv > 0 ? 0 : 1), 0, 1); if (this.ht >= 1) this.scald();
    }
    if ((this.popT -= dt) <= 0) { this.popT = .25; this.fillIn(); }
    if (!this.exRun && this.seen.has('6,6') && (this.beT -= dt) <= 0) { this.beT = lerp(ST_BE[0], ST_BE[1], this.mu); if (this.o.filter(o => this.loose(o) && o.Z === 4).length < 2) this.beAt(Math.atan2(P.y - C.y, P.x - C.x) + rnd(-1.4, 1.4)); }
    if (!this.warned && this.rest() < ST_WARN) { this.warned = true; this.float(P.x, P.y - 3, `звезде осталось ${Math.ceil(this.rest())} с до взрыва`, [255, 140, 110], 16); Sfx.play('fizzle'); }
    if (on) this.teachIn(L);
  },
  // понятия недр — стоп-кадром, раз за игру @param {number} L
  teachIn(L) {
    const has = (/** @type {string} */ k) => this.hand.find(o => nkey(o) === k), c = has('6,6');
    if (this.ht > .4) this.spot(this.here(), 'Жар', 'В жарком кольце ты и сам нагреваешься. Красная дуга вокруг тебя показывает, сколько ты ещё выдержишь.\nДойдёт до конца, и ты выронишь всё, что несёшь. Остывают ближе к краю звезды.', 5, () => this.ht > .1);
    if (c && !this.exRun) this.spot(c, 'Оболочка звезды', 'Углерод готов. Если он останется в глубине, то сгорит дальше, а у края звезды уцелеет и разлетится при взрыве.\nНеси его к краю: там его ждёт пустое место.', undefined, () => !!has('6,6'));
    const be = this.o.find(o => this.loose(o) && o.Z === 4 && o.life > 1.5 && inView(o.x, o.y, -2)); if (be && this.kept('6,6')) this.spot(be, 'Бериллий', 'Два гелия слились в бериллий ⁸Be. Он почти сразу распадётся.\nВлети в него хотя бы с одним гелием, и получится углерод.', undefined, () => !be.dead);
    if (this.kept('6,6') && !L) this.spot(REST_AT, 'Горючее звезды', 'Полоска показывает, сколько тебе ещё гореть.\nГорючее кончается? Вынырни и поешь газа: свежий водород продлит жизнь.');
    if (this.plan() && this.st.took > 2) this.caption(this.here(), 'Кольцо мигает: в нём сольётся то, что ты несёшь.', CAP_C, 'stars:ring');
  },

  // ---------- кадр уровня ----------
  update(dt, act) {
    const live = act && G.started, go = this.go;
    if (go && act) { const a = go.t; go.t += dt / SU_GO; if (a < .5 && go.t >= .5) this.swap(go.to); if (go.t >= 1) this.go = null; }
    this.t += dt;
    if (live) { this.banner += dt; if (this.doneAt === null && !G.prev) { this.clock += dt; if (this.ignAt !== null && this.frozen()) this.frz += dt; } } // на вызове часы звезды стоят
    if (live && !this.yShown && !G.prev) { // итог «Ядер»: сколько гелия в газе (подольше обычного всплывающего)
      const y = Math.round(/** @type {number} */ (this.Yin) * 100), cut = y > Math.round(this.heP * 100);
      this.yShown = true; this.float(P.x, P.y + 2.5, `гелий из «Ядер»: ${y} %${cut ? `, в облаке оставлено ${Math.round(this.heP * 100)} %, потому что без водорода не сделать азот` : ''}`, [255, 225, 150], 16); this.floats[this.floats.length - 1].t = -1.4;
    }
    for (const f of this.floats) f.t += dt;
    this.floats = this.floats.filter(f => f.t < 1.6);
    if (this.phase === 'core') this.tickCore(dt, act); else if (act) this.tickGas(dt, live);
    this.o = this.o.filter(o => !o.dead);
    if (!live) return;
    this.tickCaps(dt);
    if (!G.prev) { this.tickChapter(); this.tickExam(dt); }
    if (this.readyAt === null && this.ready()) { this.readyAt = this.age(); this.lastT(); }
    // цель взята — звезда горит дальше («Сверхновая»); срок вышел — взрыв сам: цели так и не было — без бонуса уровня
    if (this.doneAt === null && this.rest() <= 0) { this.failed = this.readyAt === null; this.supernova(); }
    if (this.boom > 0) this.boom -= dt;
    if (this.endCd > 0 && (this.endCd -= dt) <= 0 && !this.advanced) {
      if (this.exShow) { const f = this.exShow; this.exShow = null; f(); this.endCd = .3; return; } // итог «Сверхновой» — когда выброс разлетелся, до перехода
      if (this.failed && !this.lastStar()) this.reborn(); else { this.advanced = true; advance(); } // атомам — эти же ядра, там, куда их вынесло; не успел — новая звезда
    }
  },

  // ---------- часы и взрыв ----------
  // доля ⁴He в недрах: на старте — как в газе, дальше водород выгорает в гелий (тяжёлая — быстрее)
  heCore() {
    if (this.ignAt === null) return this.heP;
    const h0 = this.he0 ?? this.heP, t = Math.max(0, this.age()); // на вызове и перед ним часы стоят — водород не выгорает
    return h0 >= ST_HEMAX ? h0 : ST_HEMAX - (ST_HEMAX - h0) * Math.exp(-t / this.hTau);
  },
  // сколько звезде осталось до взрыва
  rest() { return this.ignAt === null ? Infinity : this.ignAt + this.life + this.frz - this.clock; },
  // сколько звезда горит, без часов вызовов
  age() { return this.ignAt === null ? 0 : this.clock - this.ignAt - this.frz; },
  // глава сделана и впереди её вызов (плашка с кнопкой и он сам) — кроме «Сверхновой»: срок звезды и есть её время
  exWait() { const cur = this.steps0().find(s => !s.d); return !!cur && !!cur.ch && this.examCh(cur.ch) && ST_CH[cur.ch].k !== 'nova'; },
  // часы звезды стоят: снаружи — только в вызове, внутри — в нём и перед ним, на плашке, не дольше EX_HOLD с (exHold)
  frozen() { return this.phase === 'gas' ? !!this.exRun || !!this.go : this.exWait() && exHold(this); },
  // цель взята под самый конец срока: на запас звезда горит ещё не меньше ST_NOVA_T
  lastT() {
    const d = ST_NOVA_T - this.rest(); if (d <= 0) return;
    this.life += d; if (d > 3) this.float(P.x, P.y - 2.5, `цель взята: звезда горит ещё ${ST_NOVA_T} с`, GOLD, 16);
  },
  // эта звезда — последняя попытка (ST_TRIES)
  lastStar() { return this.starN >= ST_TRIES - 1; },
  // Взрыв: что не вынесено к краю, стало железом; звезда схлопнулась к середине, и оттуда всё разлетается — дальнее быстрее (как растёт
  // шар), камера отъезжает вместе с ним к масштабу атомов
  supernova() {
    if (this.phase === 'gas') this.swap('core');
    this.go = null; this.fz = null; this.sq = null; this.hand = [];
    const C = this.C, R = viewRadius(), NR = this.exRun && this.exRun.k === 'nova' ? this.exRun : null, was = this.kinds(), made = NR ? this.novaN(NR) : 0;
    this.doneAt = this.clock; this.endCd = this.boom = ST_BOOM; P.x = cam.x = C.x; P.y = cam.y = C.y; P.vx = P.vy = 0;
    this.o = this.o.filter(o => !o.dead && (o.slot !== undefined || o.Z < 3));
    for (const o of this.o) {
      const dx = (o.x - C.x) * .4, dy = (o.y - C.y) * .4, d = Math.hypot(dx, dy) || 1, v = 1.5 + 5 * Math.min(1.4, d / R * 1.6) + rnd(-.5, .5);
      o.held = false; o.slot = undefined; o.x = C.x + dx; o.y = C.y + dy; o.age = Math.max(1, o.age); o.vx = dx / d * v; o.vy = dy / d * v;
    }
    fxFlash(C.x, C.y, 10, [255, 250, 230], 1.6); fxRing(C.x, C.y, 2, [255, 220, 160], 30, 2); Sfx.play('overheat'); Sfx.play('segment');
    if (this.failed) { // до 8 масс звезда не взрывается: сбрасывает оболочку и гаснет
      const big = this.m >= SU_FUEL[2];
      if (this.lastStar()) msg(big ? `Звезда ${this.starN + 1} взорвалась без ${ST_GOAL}. Недостающие ядра принесут взрывы других звёзд` : `Горючее кончилось, и звезда погасла без ${ST_GOAL}. Недостающие ядра принесут взрывы других звёзд`);
      else msg(big ? `Звезда взорвалась, не успев выковать ${ST_GOAL}. Из её пепла соберётся облако новой звезды` : 'Горючее кончилось, и звезда сбросила оболочку. Собери её газ и зажгись снова.');
      return;
    }
    if (!this.starN && !this.cheated) { this.first = true; addScore(ST_FIRST); this.float(P.x, P.y + 2.6, `с первой звезды: +${ST_FIRST} очков`, GOLD, 18); }
    if (NR) { NR.s = made; NR.got = ST_NUC.map(k => [NUC_NAME[k][0], was[k] - NR.has[k]]).filter(r => r[1] > 0).map(r => `${r[0]} +${r[1]}`).join(' · '); Exam.end(this, this.exSpec('nova')); } else Exam.settle(this, 'nova', 0); // не принял вызов до взрыва — не пройден
    msg('Звезда догорела и взорвалась: это сверхновая! Твои ядра летят по Вселенной');
  },
  // Догорела без цели: ты снова сгусток, вокруг твой же пепел, масса — чуть больше половины порога; наберёшь её и нырнёшь в новые недра.
  // Открытые ядра остаются, пепел богаче гелием
  reborn() {
    const ash = this.o.filter(o => !o.dead && ST_NUC.includes(nkey(o))).map(nkey), he = Math.min(ST_HEMAX, (this.heP + this.heCore()) / 2);
    for (const o of this.o) o.dead = true; // стоп-кадр в очереди Spot не ждёт ядро прежней звезды (урок 127)
    this.o = []; this.fuel = Math.max(1, this.fuel - 1); this.starN++; this.heP = he;
    this.doneAt = null; this.endCd = -1; this.boom = 0; this.failed = false; this.ignAt = null; this.he0 = null; this.warned = false; this.frz = 0; this.readyAt = null; this.filled = false;
    this.m = SU_FUEL[this.fuel] * .55; this.setMu(); this.swap('gas'); this.go = null; this.ia = null; this.hand = []; this.fz = null;
    if (Exam.ask && Exam.ask.of === this) Exam.ask.t0 = G.T; // непринятая плашка прежней звезды: часы новой ждут её заново (exHold)
    const K = this.vs(); for (let i = 0; i < ash.length; i++) { const a = i * 2.4, d = (2.5 + 5 * Math.sqrt(i / Math.max(8, ash.length))) * K, g = this.puff(P.x + Math.cos(a) * d, P.y + Math.sin(a) * d, 0, 0, 0); g.m = ash[i]; g.back = true; this.gas.push(g); }
    this.cloud(P.x + 5 * K, P.y, 0); this.cloud(P.x - 4 * K, P.y + 3 * K, 0); Sfx.play('segment');
    Spot.show({ x: P.x, y: P.y }, this.lastStar() ? 'Последняя звезда' : 'Новая звезда из пепла', this.lastStar() ? `Это последняя звезда из ${ST_TRIES}. Догорит без ${ST_GOAL}, и бонуса не будет.\nЗелёный пепел вокруг: твои прежние ядра. Собери их, и они вернутся в недра.`
      : 'Ты снова сгусток, но не с нуля. Зелёный пепел вокруг: твои прежние ядра.\nСобери их, и они вернутся в недра. Потом набери массу и сожмись.', 7 * K);
  },

  // ---------- главы и вызовы (как у прочих уровней: общие chapCine, chapPraise, поток вызова core.js Exam) ----------
  // глава — первого несделанного шага; всё сделано — последняя
  chapOf() { const cur = this.steps0().find(s => !s.d); return cur && cur.ch || ST_CHN + .5; },
  /** глава-вызов: перед ней свободная игра и плашка @param {number} ch */
  examCh(ch) { return !!ST_CH[ch] && !!ST_CH[ch].exam; },
  // Глава приходит по сделанному шагу: похвала, мир живёт BEAT_T с, потом лента-пауза
  tickChapter() {
    if (this.doneAt !== null || this.advanced || this.exRun || this.banner < .5) return;
    const ch = this.chapOf(), n0 = Math.floor(this.chap), was = this.chap && Math.floor(ch) > n0 ? `Глава ${n0} «${ST_CH[n0].n}»` : '';
    if (ch > this.chap) chapPraise(this, ch, was);
    this.chPend = ch > this.chap; // между главами: сделанное видно, следующая ещё не началась — время для понятий (урок 192)
    if (!Beat.held('chap', ch > this.chap, this.chap === 0 ? 0 : Exam.wait(this, ch))) return;
    this.chap = ch; this.chapAt = G.T; this.chPend = false;
    const C = ST_CH[ch], n = Math.floor(ch); if (!C) return;
    Known.add('chap:s' + ch); G.taught.push(learntK('chap:s' + ch));
    chapCine(n, ST_CHN, C.exam ? ` · ${ST_CH[n].n}` : '', C, C.exam ?? null, was);
    if (ch === 3) { this.la.ch3 = true; if (!this.hole && this.phase === 'gas') this.mkHole(16 * this.vs()); }
  },
  // спокойный момент для понятий «по случаю» (Spot с calm): между главами или ST_CALM с сразу за перерывом SPOT_GAP после ленты
  // главы или нырка (уроки 192, 321)
  calm() { return this.chPend || G.T - this.chapAt < SPOT_GAP + ST_CALM || G.T - this.calmAt < SPOT_GAP + ST_CALM; },
  // вызов главы сейчас: её лента показана, её шаг текущий и слой тот; иначе 0
  exNow() {
    const C = ST_CH[this.chap]; if (!C || !C.k || this.exRes[C.k] !== undefined) return 0;
    const cur = this.steps0().find(s => !s.d); if (!cur || cur.ch !== this.chap) return 0;
    return (C.out ? this.phase === 'gas' : this.phase === 'core' && this.doneAt === null) ? this.chap : 0;
  },
  /** @param {number} dt */
  tickExam(dt) { const R = this.exRun, ch = R ? R.ch : this.exNow(), C = ST_CH[ch]; Exam.tick(this, dt, ch, C && C.k ? this.exSpec(C.k) : null); },
  // новое понятие — стоп-кадр (раз за игру, очередь Spot); живёт в очереди, пока слой тот же (урок 127)
  /** @param {any} o @param {string} t @param {string} sub @param {number} [r] @param {() => boolean} [ok] */
  spot(o, t, sub, r, ok) { const ph = this.phase; Spot.show(o, t, sub, r ?? Math.max(o.rad || 0, NU_R) * 2.4, () => this.phase === ph && (!ok || ok())); },
  // понятия — стоп-кадром, раз за игру; остальное — надписью
  teach() {
    if (this.chap >= 3 && !this.hole) this.mkHole(16 * this.vs()); // вынырнул в главе 3
    if (this.ripe() && !this.sq) this.spot({ x: P.x, y: P.y }, 'Сжатие', `Массы хватает. ${isTouch() ? 'Держи ◉' : 'Зажми кнопку мыши и держи'}: ты сожмёшься, и внутри станет жарче. Отпусти, когда дуга вокруг тебя станет золотой.\nПеретянешь, и вспышка сдует часть газа.`, this.r() * 2, () => this.ripe());
    if (this.fuel === 1 && !this.exRun && !this.exDue()) {
      const L = this.bs.filter(s => !s.sn && s.age > .5 && inView(s.x, s.y, -1.2)), big = L.filter(s => s.m > this.m)[0], sm = L.filter(s => s.m < this.m * SU_OWN)[0];
      if (big || sm) this.spot(big || sm, 'Другие звёзды', 'Звезда в золотом кольце меньше тебя: догони её, и её газ станет твоим.\nЗвезда в красном кольце больше тебя: рядом с ней ты теряешь газ. Обходи её, пока не подрастёшь.', this.rOf((big || sm).m) * 1.6, () => !(big || sm).dead);
    }
    const H = this.hole; if (H && inView(H.x, H.y, -2)) this.spot(H, 'Чёрная дыра', 'Она осталась от взорвавшейся звезды. Вокруг неё кружит самый густой газ, он питает лучше обычного.\nБери его с краю: у самой дыры не вырваться, и она оторвёт часть твоей массы.', SU_BHR * this.vs() * 3);
    if (this.ignAt !== null && this.la.up && !this.exRun) this.caption(this.here(), 'Полоска горючего растёт, когда ты ешь: в газе свежий водород.', CAP_C, 'stars:fuel');
  },
  /** раз сделанное не разучивается @param {string} k @param {boolean} v */
  latch(k, v) { if (v) this.la[k] = true; return !!this.la[k]; },
  // глава сделана, впереди вызов, а его плашки ещё нет: шаг «Задание выполнено» (core.js Exam.free, урок 228)
  steps() { return Exam.free(this, this.steps0()); },
  steps0() {
    const X = this.exRes, F = this.fuel, sq = isTouch() ? 'держи ◉ и отпусти' : 'зажми, держи и отпусти', p = (/** @type {number} */ a, /** @type {number} */ b) => [Math.round(100 * clamp(Math.log(this.m / a) / Math.log(b / a), 0, 1)), 100];
    const has = (/** @type {string} */ k) => this.seen.has(k), inn = (/** @type {any} */ s) => (this.phase === 'gas' && this.ignAt !== null && !s.d ? { ...s, h: 'ядра сливаются внутри: нажми «В недра»', core: true } : s), grow = (/** @type {number} */ m) => (this.m < m ? `дорасти до массы ${suN(m)}, потом ` : '');
    return [
      { t: 'Собрать газ', h: 'лети через облака, и газ упадёт на тебя', p: p(SU_M0, SU_FUEL[0]), s: 'газа хватает', d: this.latch('gas', F > 0 || this.m >= SU_FUEL[0]), ch: 1 },
      { t: 'Зажечь водород', h: `${sq}, когда дуга вокруг тебя станет золотой`, s: 'водород горит', d: F > 0, ch: 1 },
      { t: 'Проглотить звезду', h: 'догони звезду в золотом кольце: она меньше тебя', s: 'звезда проглочена', d: !!this.la.star, ch: 1 },
      { t: `Скопление: проглотить как можно больше звёзд за ${SU_CLU_T} с`, h: 'в золотом кольце те, что меньше тебя. Красных обходи', s: `«Скопление»: счёт ${X.clu ?? 0}`, d: X.clu !== undefined, ch: 1.5, ex: 'clu', wait: true },
      { t: 'Зажечь гелий', h: `${grow(SU_FUEL[1])}сожмись: ${sq} на золотой дуге`, p: p(SU_FUEL[0], SU_FUEL[1]), s: 'гелий горит', d: (this.latch('mid', this.m >= SU_FUEL[1]), F > 1), ch: 2 },
      inn({ t: 'Сделать углерод', h: 'влети в три гелия ⁴He, и они пойдут за тобой. Неси их в кольцо, где горит гелий', s: 'углерод', d: has('6,6'), ch: 2 }),
      inn({ t: 'Вынести углерод к краю', h: 'лети от центра к краю звезды: углерод сам займёт пустое место', s: 'углерод уцелеет', d: this.latch('rim', this.kept('6,6') > 0), ch: 2 }),
      inn({ t: 'Сделать кислород', h: 'неси в кольцо гелия углерод и ещё один гелий. Или сразу четыре гелия', s: 'кислород', d: has('8,8'), ch: 2 }),
      { t: `Бериллий: углерод из бериллия за ${ST_BEX_T} с`, h: `влетай с гелием в бериллий ⁸Be, пока тот не распался. Углероды не реже раза в ${ST_BEX_GAP} с дают комбо`, s: `«Бериллий»: счёт ${X.be ?? 0}`, d: X.be !== undefined, ch: 2.5, ex: 'be', wait: true },
      { t: 'Вынырнуть наружу', h: 'нажми «Наружу»', s: 'ты снова снаружи', d: this.latch('out3', !!this.la.ch3 && this.phase === 'gas') || F > 2, ch: 3 },
      { t: `Дорасти до массы ${SU_FUEL[2]}`, h: 'ешь газ и звёзды в золотом кольце. Самый густой газ у чёрной дыры', p: p(SU_FUEL[1], SU_FUEL[2]), s: 'ты гигант', d: this.latch('big', F > 2 || this.m >= SU_FUEL[2]), ch: 3 },
      { t: `Чёрная дыра: съесть как можно больше густого газа за ${SU_BH_T} с`, h: 'бери газ с края диска: у самой дыры тянет сильнее', s: `«Чёрная дыра»: счёт ${X.hole ?? 0}`, d: X.hole !== undefined, ch: 3.5, ex: 'hole', wait: true },
      { t: 'Зажечь кислород', h: `${this.phase === 'core' ? 'вынырни наружу, ' : ''}${grow(SU_FUEL[2])}сожмись: ${sq} на золотой дуге`, p: p(SU_FUEL[1], SU_FUEL[2]), s: 'кислород горит', d: F > 2, ch: 4 },
      inn({ t: 'Сделать азот', h: 'с углеродом влети в два протона, один за другим, в кольце, где горит водород', items: [['¹³C', has('6,7')], ['¹⁴N', has('7,7')]], s: 'азот', d: has('7,7'), ch: 4 }),
      inn({ t: 'Сделать фосфор', h: 'неси два кислорода в самый центр. Назад лети мимо протонов: от протона фосфор станет серой', s: 'фосфор', d: has('15,16'), ch: 4 }),
      inn({ t: 'Заполнить оболочку до взрыва', h: 'вынеси ядра на все пустые места у края, пока звезда горит', items: Object.entries(ST_NEED).map(([k, m]) => [NUC_NAME[k][0], this.kept(k) >= m, Math.min(this.kept(k), m) / m]), pr: Object.entries(ST_NEED).reduce((a, [k, m]) => a + Math.min(this.kept(k), m), 0), s: 'оболочка полна', d: this.readyAt !== null || this.ready(), ch: 4 }),
      { t: `Сверхновая: вынести к краю как можно больше ядер за ${ST_NOVA_T} с`, h: 'каждое ядро у края даёт очки, фосфор больше всех', s: 'сверхновая', d: X.nova !== undefined || (this.doneAt !== null && !this.failed), ch: 4.5, ex: 'nova', wait: true },
    ];
  },
  /** глава-вызов, до которой дошёл: её плашка ждёт в своём слое; нет такой — null */
  exDue() { return this.exWait() ? ST_CH[this.steps0().find(s => !s.d).ch] : null; },
  // одна кнопка: нырнуть или вынырнуть. В вызове и на его плашке её нет
  shopItems() {
    if (this.go || this.exRun || this.doneAt !== null || G.prev || this.fuel < 2 || this.readyAt !== null || this.ignAt === null) return [];
    const up = this.phase === 'core', C = this.exDue(); // вызов ждёт в другом слое — туда и дорога
    if (C && !!C.out !== up) return [];
    return [up ? { k: 'up', ic: '☀', name: 'Наружу', about: 'вынырнуть и поесть газа', c: 0, now: true, pri: !!C || (this.fuel < 3 && this.chap >= 3) } : { k: 'down', ic: '◎', name: 'В недра', about: 'вернуться к ядрам', c: 0, now: true, pri: !!C || !!/** @type {any} */ (this.steps0().find(s => !s.d) || {}).core }];
  },
  renderShop(el) { Shop.render(this, el); },
  buy(i) { const r = this.shopItems()[i]; if (r) this.dive(r.k === 'up' ? 'gas' : 'core'); },

  bal() { return Math.floor(this.kn - this.spent); },
  cheat() {
    this.cheated = true; this.exRun = null; this.exCh = 0; for (const k of ['clu', 'be', 'hole']) this.exRes[k] ??= 0;
    for (const k of ['gas', 'star', 'mid', 'out3', 'big', 'up', 'ch3', 'gulp', 'rim']) this.la[k] = true;
    this.chap = Math.max(4, this.chap); this.fuel = 3; this.m = Math.max(this.m, 12); this.setMu(); if (this.phase === 'gas') this.swap('core');
    for (const k of ['4,4', ...ST_NUC]) { this.seen.add(k); Codex.note('n:' + k); }
    for (const [k, n] of Object.entries({ ...ST_NEED, '16,16': 1 })) for (let i = 0; i < n; i++) { const [Z, N] = k.split(',').map(Number), o = this.mk(Z, N, P.x, P.y); o.mine = true; this.stash(o, true); this.setSlot(o); }
  },
  tally() {
    const X = this.exRes, v = (/** @type {string} */ k) => X[k] ?? 'нет';
    return { name: 'Звёзды', rows: [['⏱ уровень', fmtClock(this.doneAt ?? this.clock)], ['масса · проглочено звёзд', `${suN(this.m)} · ${this.st.eaten}`], ['¹²C · ¹⁶O · ¹⁴N · ³¹P · ³²S', ['6,6', '8,8', '7,7', '15,16', '16,16'].map(k => this.cnt(k)).join(' · ')], ['выковано ядер', this.made], ['«Скопление» · «Чёрная дыра»', `${v('clu')} · ${v('hole')}`], ['«Бериллий» · «Сверхновая»', `${v('be')} · ${v('nova')}`],
      ...(this.starN ? [[this.failed ? 'звёзд сгорело' : 'звёзд до цели', this.starN + 1]] : []), ...(this.first ? [['с первой звезды', '+' + ST_FIRST, 'tb']] : [])], auto: null, sum: `масса ${suN(this.m)} · выковано ${this.made}` };
  },

  // ---------- рисование ----------
  draw(al) {
    if (this.phase === 'core') { this.drawIn(al); return; }
    const z = cam.z, K = this.vs(), r = this.r();
    // туманность на сетке мира: видно, что летишь
    const gs = 11, gx = Math.round(cam.x / gs), gy = Math.round(cam.y / gs), [hw, hh] = halfView(), nx = Math.ceil(hw / gs) + 1, ny = Math.ceil(hh / gs) + 1;
    for (let i = -nx; i <= nx; i++) for (let j = -ny; j <= ny; j++) {
      const u = gx + i, v = gy + j, h = Math.abs(Math.sin(u * 127.1 + v * 311.7) * 43758.5) % 1; if (h > .55) continue;
      const [sx, sy] = W2S((u + h) * gs, (v + (h * 7.3) % 1) * gs), R = (5 + 8 * h) * z; if (onScreen(sx, sy, R)) glow(sx, sy, R, h < .2 ? [90, 70, 190] : h < .4 ? [150, 60, 120] : [60, 90, 170], .24 * al);
    }
    const H = this.hole; if (H) this.drawHole(H, al, z, K);
    const gz = K ** .5;
    for (const g of this.gas) {
      if (g.dead || g.age <= 0) continue; const [sx, sy] = W2S(g.x, g.y); if (!onScreen(sx, sy, 24)) continue;
      const a = al * appear(g.age), v = Math.hypot(g.vx, g.vy);
      if ((g.go || v > 4 * K) && !g.orb) { const [tx, ty] = W2S(g.x - g.vx * .09, g.y - g.vy * .09); line(tx, ty, sx, sy, g.m ? SU_ASHC : g.he ? [255, 225, 150] : [170, 200, 255], .45 * a, Math.max(1.5, .16 * gz * z)); }
      if (g.m) { glow(sx, sy, .8 * gz * z, SU_ASHC, .5 * a); ball(sx, sy, .22 * gz * z, [200, 255, 215], .95 * a); continue; }
      const c = g.rich ? [255, 170, 90] : g.he || g.li ? [255, 225, 150] : [165, 195, 255], S = (g.thin ? .5 : g.rich ? .8 : 1.45) * gz;
      if (g.own) ring(sx, sy, .34 * gz * z, GOLD, .75 * a, 1.5);
      glow(sx, sy, S * z, c, (g.rich ? .5 : .24) * a); ball(sx, sy, Math.max(1, .09 * gz * z), mixc(c, [255, 255, 255], .55), .85 * a);
    }
    for (const s of this.bs) this.drawBody(s, al, z, K, r);
    const F = this.fe; if (F) { // одна звезда ест другую: газ бежит с края добычи внутрь едока
      const dx = F.b.x - F.a.x, dy = F.b.y - F.a.y, d = Math.hypot(dx, dy) || 1e-6, q = Math.min(d * .45, this.rOf(F.a.m) * .8);
      this.stream(W2S(F.a.x + dx / d * q, F.a.y + dy / d * q), W2S(F.b.x, F.b.y), /** @type {RGB} */ (mixc(suCol(F.a.m), [255, 235, 190], .45)), .5 + .7 * F.k, al);
    }
    const W = this.wave; if (W) { const [sx, sy] = W2S(W.x, W.y), k = 1 - W.r / (SU_SNR * K); ring(sx, sy, W.r * z, [255, 225, 170], .9 * k * al, 7 * k + 2); ring(sx, sy, W.r * z * .93, [255, 140, 90], .5 * k * al, 12 * k + 2); }
    this.drawMe(al, z, r, K); ctx.globalAlpha = 1;
  },
  /** звезда: корона, шар, пятна жара @param {number} sx @param {number} sy @param {number} R в пикселях @param {RGB} c @param {number} a @param {number} ph */
  sun(sx, sy, R, c, a, ph, hot = 1) {
    const tw = 1 + .06 * Math.sin(G.T * 2.3 + ph); glow(sx, sy, R * 2.5 * tw, c, .42 * a * hot); glow(sx, sy, R * 1.5, mixc(c, [255, 255, 255], .4), .5 * a * hot);
    const g = ctx.createRadialGradient(sx, sy, R * .1, sx, sy, R); g.addColorStop(0, rgb(mixc(c, [255, 255, 255], .75), a)); g.addColorStop(.62, rgb(mixc(c, [255, 255, 255], .2), a)); g.addColorStop(1, rgb(mixc(c, [60, 10, 0], .28), a));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, R, 0, TAU); ctx.fill();
    if (R < 13) return;
    ctx.save(); ctx.beginPath(); ctx.arc(sx, sy, R, 0, TAU); ctx.clip();
    for (let i = 0; i < 6; i++) { const w = G.T * (.25 + .07 * i) + ph + i * 1.7, d = R * (.35 + .4 * ((i * .37) % 1)); glow(sx + Math.cos(w) * d, sy + Math.sin(w * .8 + i) * d, R * .42, i % 2 ? mixc(c, [120, 20, 0], .5) : [255, 255, 255], .2 * a); }
    ctx.restore();
  },
  /** ручеёк газа от точки к точке @param {number[]} a @param {number[]} b @param {RGB} c @param {number} k сила 0…1 */
  stream(a, b, c, k, al) {
    const dx = b[0] - a[0], dy = b[1] - a[1], n = 7; if (k <= 0) return;
    for (let i = 0; i < n; i++) { const t = (G.T * 1.5 + i / n) % 1, w = Math.sin(t * Math.PI) * .16; glow(a[0] + dx * t - dy * w, a[1] + dy * t + dx * w, (3 + 5 * k) * (1.2 - .5 * t), c, .75 * al * Math.min(1, k * 2) * Math.sin(t * Math.PI)); }
  },
  drawBody(s, al, z, K, r) {
    const [sx, sy] = W2S(s.x, s.y), R0 = this.rOf(s.m), sn = s.sn ? 1 - s.sn / SU_SNW : 0, R = R0 * (1 + .55 * sn + (sn ? .05 * Math.sin(G.T * (8 + 14 * sn)) : 0) + (s.fed ? .22 * Math.sin(s.fed * Math.PI) : 0)) * z * clamp(s.age * 2, 0, 1);
    if (s.dead || !onScreen(sx, sy, R * 2.6)) return;
    const small = s.m < this.m * SU_OWN && !s.sn, c = s.sn ? /** @type {RGB} */ (mixc([255, 90, 60], [255, 240, 220], sn * sn)) : suCol(Math.max(.08, s.m)), me = W2S(P.x, P.y);
    if (small && s.pull) this.stream([sx, sy], me, c, s.pull, al);
    this.sun(sx, sy, R, c, al, s.ph, s.m < .08 ? .5 : 1);
    if (!this.fuel) return;
    if (s.sn) { const [cx, cy] = [sx, sy]; ring(cx, cy, R + 8 + 30 * (1 - sn), SU_BADC, (.6 + .35 * Math.sin(G.T * 12)) * al, 3); return; }
    if (small) ring(sx, sy, R + 5, GOLD, .75 * al, 2); else ring(sx, sy, R + 6, SU_BADC, (s.rob ? 1 : .8) * al, s.rob ? 4 : 2.5, [9, 6]);
    if (s.rob) { ring(sx, sy, R + SU_DR * K * z, SU_BADC, .2 * al, 1, [4, 6]); this.stream(me, [sx, sy], suCol(this.m), .3 + s.rob, al); }
  },
  drawHole(H, al, z, K) {
    const [sx, sy] = W2S(H.x, H.y), R = SU_BHR * K * z, a = al * clamp(H.age, 0, 1); if (!onScreen(sx, sy, R * 7)) return;
    glow(sx, sy, R * 6, [255, 130, 60], .2 * a);
    for (let i = 0; i < 5; i++) { const w = -G.T * (1.6 - i * .22) + i * 2.1; arc(sx, sy, R * (1.5 + i * .62), w, w + 2.4 - i * .15, i % 2 ? [255, 200, 130] : [255, 140, 70], (.5 - i * .07) * a, (7 - i) * K); }
    ctx.fillStyle = rgb([0, 0, 0], a); ctx.beginPath(); ctx.arc(sx, sy, R, 0, TAU); ctx.fill();
    ring(sx, sy, R * 1.04, [255, 235, 200], .95 * a, 2.5); ring(sx, sy, R * 1.16, [255, 170, 90], .5 * a, 4);
  },
  drawMe(al, z, r, K) {
    const [sx, sy] = W2S(P.x, P.y), S = this.sq, q = S ? Math.min(1, S.t / SU_SQT) : 0, hid = this.inv > 0 && Math.sin(G.T * 30) > .3 ? .45 : 1, a = al * hid;
    const R = r * z * (1 - .3 * q + .1 * this.pop + (q > SU_BAND ? .03 * Math.sin(G.T * 40) : 0)), reach = (r + (SU_REACH + SU_GULP * q) * K) * z;
    if (S || this.gulpT > 0) { ring(sx, sy, reach, q >= SU_BAND ? GOLD : [170, 200, 255], (.25 + .4 * q) * a, 1.5, [5, 7]); glow(sx, sy, reach, q >= SU_BAND ? GOLD : [150, 180, 255], (.06 + .12 * q) * a); }
    if (!this.fuel) { // ещё не звезда: клубок холодного газа, с массой теплеет
      const k = clamp(Math.log(this.m / SU_M0) / Math.log(SU_FUEL[0] / SU_M0), 0, 1), c = /** @type {RGB} */ (mixc(SU_COLD, [255, 130, 80], k * .8 + .2 * q));
      glow(sx, sy, R * 2.6, c, .4 * a);
      for (let i = 0; i < 9; i++) { const w = G.T * (.7 + .5 * q) + i * TAU / 9, d = R * (.62 + .22 * Math.sin(G.T * 1.3 + i * 2)); glow(sx + Math.cos(w) * d, sy + Math.sin(w) * d, R * .75, i % 3 ? c : [170, 200, 255], .5 * a); }
      glow(sx, sy, R * .9, [255, 235, 220], (.35 + .4 * k + .25 * q) * a);
    } else {
      const c = /** @type {RGB} */ (this.sick > 0 ? mixc(suCol(this.m), SU_BADC, this.sick * .7) : suCol(this.m));
      this.sun(sx, sy, R, c, a, 0, 1 + .8 * q + .5 * this.pop);
      for (let i = 0; i < 3; i++) { const w = G.T * .5 + i * 2.2, h = .22 + .1 * Math.sin(G.T * 1.7 + i * 3); arc(sx + Math.cos(w) * R, sy + Math.sin(w) * R, R * h, w - 1.7, w + 1.7, c, .7 * a, Math.max(1.5, R * .05)); }
    }
    if (G.prev || !G.started) return;
    // дуга роста: сколько до следующего топлива; дошла — золотая, пора сжиматься
    const n = this.need(), Rg = Math.max(R, r * z) + 9, top = -Math.PI / 2;
    if (n !== null && !this.exRun) {
      const lo = this.fuel ? SU_FUEL[this.fuel - 1] : SU_M0, k = clamp(Math.log(this.m / lo) / Math.log(n / lo), 0, 1), ripe = this.ripe();
      if (!S) { ring(sx, sy, Rg, [255, 255, 255], .3 * a, 4); arc(sx, sy, Rg, top, top + TAU * k, ripe ? GOLD : [200, 225, 255], (ripe ? .7 + .3 * Math.sin(G.T * 6) : .85) * a, 4); }
    }
    if (S && S.t > .06) { // весы сжатия: золотая часть — отпустить, конец — вспышка
      const A = (/** @type {number} */ u) => top + TAU * u, R2 = Rg + 5, g = q >= SU_BAND;
      arc(sx, sy, R2, A(0), A(SU_BAND), [255, 255, 255], .18 * a, 7); arc(sx, sy, R2, A(SU_BAND), A(.97), GOLD, (.4 + .2 * Math.sin(G.T * 8)) * a, 7); arc(sx, sy, R2, A(.97), A(1), SU_BADC, .9 * a, 9);
      arc(sx, sy, R2, A(0), A(q), g ? [255, 245, 200] : [170, 200, 255], a, 4);
      label(g ? 'отпускай' : 'держи', sx, sy - R2 - 15, 15, g ? GOLD : [205, 215, 240], a, 800);
    } else if (this.ripe()) labelIn(isTouch() ? 'держи ◉: сожмись' : 'зажми и держи: сожмись', sx, sy - Rg - 18, 14, GOLD, (.75 + .25 * Math.sin(G.T * 5)) * a, 800);
    if (n === null || this.exRun) ring(sx, sy, Rg, [255, 255, 255], .55 * a, 2); // ты — в белом кольце, чужие — в золотых и красных
    label(suN(this.m), sx, sy + Rg + 14, 14, [235, 235, 250], .85 * a, 800);
  },
  drawPlayer(al) {
    if (this.phase === 'core') { if (!this.go) this.drawMeIn(al); }
    else {
      if (G.started && !G.paused && !G.prev && !this.go) {
        const gasIn = this.gas.some(g => g.age > 0 && inView(g.x, g.y, -.5));
        if (this.st.gas < 8 && Tips.ok('stars:fly')) tipLine(isTouch() ? 'веди пальцем: ты полетишь за ним. Собирай газ' : 'веди курсор: ты полетишь за ним. Собирай газ', al);
        else if (this.fuel && this.la.star && !this.exRun && Tips.ok('stars:sq')) tipLine(isTouch() ? 'держи ◉ рядом с газом и отпусти на золотой дуге: всё в кольце упадёт на тебя' : 'зажми рядом с газом и отпусти на золотой дуге: всё в кольце упадёт на тебя', al);
        if (!gasIn) { const g = this.gas.filter(g => !g.orb).sort((u, v) => Math.hypot(u.x - P.x, u.y - P.y) - Math.hypot(v.x - P.x, v.y - P.y))[0]; if (g) edgeArrows([[g.x, g.y, 'газ']], 1); }
        if (this.hole && this.chap >= 3 && this.chap < 4) edgeArrows([[this.hole.x, this.hole.y, 'чёрная дыра', [255, 170, 100]]], 1);
        const ash = this.gas.filter(g => g.m && g.age > 0); if (ash.length) { const c = centroid(ash); edgeArrows([[c.x, c.y, 'пепел', SU_ASHC]], 1); }
      }
      for (const f of this.floats) { const [fx, fy] = W2S(f.x, f.y); labelIn(f.txt, fx, fy - 16 - f.t * 26, f.sz, f.c, clamp(1.6 - f.t, 0, 1), 700); }
    }
    if (this.go) this.drawDive(al);
    ctx.globalAlpha = 1;
  },
  // ---------- рисование недр ----------
  /** звезда изнутри: жар от центра, кольца горения, пустые места у края, ядра */
  drawIn(al) {
    const z = cam.z, C = this.C, [cx, cy] = W2S(C.x, C.y), R = this.rim() * z, live = this.doneAt === null, k = (live ? 1 : Math.max(0, this.boom / ST_BOOM)) * al, E = [0, 1, 2].map(i => this.edge(i) * z), me = suCol(this.m), hot = this.fuel > 2;
    if (k > 0) {
      glow(cx, cy, R * 1.45, me, .5 * k);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R), st = (/** @type {number} */ r, /** @type {RGB} */ c, /** @type {number} */ a) => g.addColorStop(clamp(r / R, 0, 1), rgb(c, a * k));
      st(0, hot ? [235, 240, 255] : [255, 236, 190], .95); st(E[2] * .96, hot ? [205, 220, 255] : [255, 226, 160], .88); st(E[2] * 1.06, [255, 214, 130], .8); st(E[1] * .97, [240, 150, 60], .72); st(E[1] * 1.04, [196, 84, 44], .66); st(E[0] * .98, [142, 46, 40], .62); st(E[0] * 1.03, [88, 28, 44], .6); st(R, mixc([58, 18, 40], me, .15), .62);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
      // зёрна: поднимаются от центра и тонут у края — видно, что летишь
      for (let i = 0; i < 46; i++) { const a = i * 2.4 + .15 * Math.sin(G.T * .3 + i), u = ((i * .137 + G.T * (.02 + .012 * (i % 3))) % 1), d = R * (.12 + .85 * u), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, r = (1.2 + 2.2 * ((i * .37) % 1)) * z; if (onScreen(x, y, r)) glow(x, y, r, d < E[1] ? [255, 250, 225] : d < E[0] ? [255, 170, 90] : [230, 90, 80], .16 * Math.sin(u * Math.PI) * k); }
    }
    if (live) {
      const pl = this.hand.length ? this.plan() : null, a0 = Math.atan2(P.y - C.y, P.x - C.x), pu = .5 + .5 * Math.sin(G.T * 6);
      ring(cx, cy, R, me, .9 * k, 3);
      for (let i = 0; i < 3; i++) {
        const c = SU_RING[i].c, off = i === 2 && !hot, on = !!pl && pl.L === i + 1; if (off && this.fuel < 2) continue;
        if (on) { ring(cx, cy, E[i], c, (.35 + .4 * pu) * k, 7 + 5 * pu); glow(cx, cy, E[i] * 1.05, c, .1 * pu * k); }
        ring(cx, cy, E[i], c, (off ? .35 : .9) * k, on ? 3 : 2, off ? [5, 8] : undefined);
        // подпись — внутри кольца, целиком: чем горизонтальнее радиус, тем дальше от линии
        const t = off ? `кислород загорится при массе ${SU_FUEL[2]}` : SU_RING[i].n; ctx.font = '800 13px system-ui,sans-serif'; const tw = ctx.measureText(t).width / 2 + 10;
        const w = a0 + (i % 2 ? -1 : 1) * Math.min(1.1, 95 / Math.max(60, E[i])), wd = Math.max(0, E[i] - Math.max(16, Math.abs(Math.cos(w)) * tw + 6)), lx = cx + Math.cos(w) * wd, ly = cy + Math.sin(w) * wd;
        if (onScreen(lx, ly, -30)) tag(t, lx, ly, 13, on ? [255, 255, 255] : c, (off ? .7 : .95) * k, 800);
      }
      // пустые места: кружок цвета элемента; несёшь такое ядро — место зовёт
      const T = new Set(this.o.map(o => o.slot)), H = new Set(this.hand.map(nkey));
      SU_SLOT.forEach((s, i) => {
        if (T.has(i)) return; const x = cx + Math.cos(s.a) * R, y = cy + Math.sin(s.a) * R, r = 1.7 * z, c = nucHalo(+s.k.split(',')[0]), on = H.has(s.k); if (!onScreen(x, y, r * 2)) return;
        ctx.fillStyle = rgb([14, 6, 18], .75 * k); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); if (on) glow(x, y, r * 2.4, c, (.35 + .4 * pu) * k);
        ring(x, y, r + (on ? 3 * pu : 0), c, (on ? 1 : .7) * k, on ? 3 : 2, on ? undefined : [5, 5]); label(NUC_NAME[s.k][0], x, y, 13, c, (on ? 1 : .8) * k, 800);
      });
    }
    for (const o of this.o) {
      if (o.held) continue; this.drawNuc(o, al);
      if (o.Z === 4 && !o.dead) { const [sx, sy] = W2S(o.x, o.y); arc(sx, sy, (o.rad + .4) * z, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(o.life / BE_LIFE, 0, 1), [255, 140, 110], .95 * al, 3.5); }
    }
    for (const o of this.hand) { const [x, y] = W2S(o.x, o.y), [px, py] = W2S(P.x, P.y); line(px, py, x, y, nucHalo(o.Z), .45 * al, 2); }
    if (live && !this.go) this.drawWhirl(al, z);
    for (const o of this.hand) { o.held = false; this.drawNuc(o, al); o.held = true; }
    ctx.globalAlpha = 1;
  },
  /** ты внутри: вихрь, вокруг — пустые места горсти, дуга жара и весы сжатия */
  drawWhirl(al, z) {
    const [sx, sy] = W2S(P.x, P.y), S = this.sq, q = S ? Math.min(1, S.t / SU_SQT) : 0, a = al * (this.inv > 0 && Math.sin(G.T * 30) > .3 ? .45 : 1), h = this.ht, n = this.hand.length, cap = this.cap(), orb = 1.5 + .3 * n;
    const c = /** @type {RGB} */ (mixc([190, 225, 255], [255, 70, 60], clamp(Math.max(h * 1.1 - .1, this.sick), 0, 1))), sh = h > .7 ? (h - .7) * 9 : 0, x = sx + randn() * sh, y = sy + randn() * sh, r = .85 * z * (1 - .25 * q);
    glow(x, y, r * 3.2, c, .6 * a); ball(x, y, r * .62, mixc(c, [255, 255, 255], .6), .95 * a);
    for (let i = 0; i < 4; i++) { const w = G.T * (3 + 3 * h) + i * TAU / 4; arc(x, y, r * (.8 + .12 * i), w, w + 1.6, mixc(c, [255, 255, 255], .3), .85 * a, 2.5); }
    for (let i = n; i < cap; i++) { const w = G.T * 1.2 + i * TAU / Math.max(3, cap); ring(sx + Math.cos(w) * 1.9 * z, sy + Math.sin(w) * 1.9 * z, .28 * z, [255, 255, 255], .45 * a, 1.5); }
    const Rh = (orb + (n ? 1.6 : 1)) * z + 8, top = -Math.PI / 2;
    if (h > .02) { ring(sx, sy, Rh, [20, 6, 12], .5 * a, 6); arc(sx, sy, Rh, top, top + TAU * h, h > .7 ? SU_BADC : h > .4 ? [255, 160, 80] : [255, 215, 140], (h > .7 ? .7 + .3 * Math.sin(G.T * 14) : .9) * a, 5); }
    if (h > .7) label('перегрев: к краю', sx, sy + Rh + 14, 15, SU_BADC, (.7 + .3 * Math.sin(G.T * 12)) * a, 800);
    if (S && S.t > .06) {
      const A = (/** @type {number} */ u) => top + TAU * u, R2 = Rh + 9, g = q >= SU_BAND, reach = (SU_TCH + SU_IG) * z;
      ring(sx, sy, reach, g ? GOLD : [170, 200, 255], (.25 + .4 * q) * a, 1.5, [5, 7]); glow(sx, sy, reach, g ? GOLD : [150, 180, 255], (.05 + .1 * q) * a);
      arc(sx, sy, R2, A(0), A(SU_BAND), [255, 255, 255], .18 * a, 7); arc(sx, sy, R2, A(SU_BAND), A(.97), GOLD, (.4 + .2 * Math.sin(G.T * 8)) * a, 7); arc(sx, sy, R2, A(.97), A(1), SU_BADC, .9 * a, 9);
      arc(sx, sy, R2, A(0), A(q), g ? [255, 245, 200] : [170, 200, 255], a, 4); label(g ? 'отпускай' : 'держи', sx, sy - R2 - 15, 15, g ? GOLD : [205, 215, 240], a, 800);
    } else if (n && !this.fz) { const pl = this.plan(); if (pl && pl.L > this.lay(P.x, P.y)) label(`→ ${NUC_NAME[pl.k][0]}`, sx, sy - Rh - 14, 16, SU_RING[pl.L - 1].c, .95 * a, 800); }
  },
  drawMeIn(al) {
    if (G.started && !G.paused && !G.prev && this.doneAt === null) {
      if (this.ht > .55) { const g = ctx.createRadialGradient(G.W / 2, G.H / 2, Math.min(G.W, G.H) * .3, G.W / 2, G.H / 2, Math.hypot(G.W, G.H) * .55), a = (this.ht - .55) * 1.3 * (.8 + .2 * Math.sin(G.T * 10)) * al; g.addColorStop(0, rgb([255, 60, 40], 0)); g.addColorStop(1, rgb([255, 60, 40], a)); ctx.fillStyle = g; ctx.fillRect(0, 0, G.W, G.H); }
      if (this.st.took < 6 && Tips.ok('stars:in')) tipLine(isTouch() ? 'веди пальцем: ядра, которых ты коснёшься, пойдут за тобой' : 'веди курсор: ядра, которых ты коснёшься, пойдут за тобой', al);
      else if (!isTouch() && this.kept('6,6') > 1 && !this.st.scoop && !this.exRun && Tips.ok('stars:scoop')) tipLine('зажми и отпусти на золотой дуге: все ядра в кольце прилетят к тебе', al);
      if (!inView(this.C.x, this.C.y, -1)) edgeArrows([[this.C.x, this.C.y, 'центр', [255, 222, 120]]], 1);
      // несёшь готовое, а край за кадром: стрелка к своему месту
      const a = Math.atan2(P.y - this.C.y, P.x - this.C.x), ready = this.hand.find(o => this.slotFor(nkey(o), a) >= 0); if (ready) { const s = SU_SLOT[this.slotFor(nkey(ready), a)], R = this.rim(); edgeArrows([[this.C.x + Math.cos(s.a) * R, this.C.y + Math.sin(s.a) * R, `место для ${NUC_NAME[nkey(ready)][0]}`, GOLD]], 1); }
    }
    for (const f of this.floats) { const [fx, fy] = W2S(f.x, f.y); labelIn(f.txt, fx, fy - 16 - f.t * 26, f.sz, f.c, clamp(1.6 - f.t, 0, 1), 700); }
  },
  // нырок: твой шар растёт и закрывает кадр, под ним мир сменяется, и он тает; наружу — наоборот
  drawDive(al) {
    const g = this.go, k = g.t < .5 ? g.t * 2 : (g.t - .5) * 2, D = Math.hypot(G.W, G.H) * .75, c = suCol(this.m), r0 = this.r() * cam.z, grow = g.to === 'core';
    const ball2 = (/** @type {number} */ R, /** @type {number} */ a) => { const s = ctx.createRadialGradient(G.W / 2, G.H / 2, 0, G.W / 2, G.H / 2, R); s.addColorStop(0, rgb(mixc(c, [255, 255, 255], .8), a)); s.addColorStop(.75, rgb(mixc(c, [255, 255, 255], .25), a)); s.addColorStop(1, rgb(c, 0)); ctx.fillStyle = s; ctx.beginPath(); ctx.arc(G.W / 2, G.H / 2, R, 0, TAU); ctx.fill(); };
    if (grow) { if (g.t < .5) ball2(lerp(r0, D * 1.5, k ** 2.2), al); else ball2(D * 1.5, al * (1 - k)); }
    else if (g.t < .5) ball2(D * 1.5, al * k); else ball2(lerp(D * 1.5, r0, 1 - (1 - k) ** 2.2), al * (1 - k * k));
  },
  overlay(al) {
    if (!G.started) return;
    const ok = this.doneAt !== null && !this.failed, left = ok ? '✓ ' + fmtClock(this.doneAt) : fmtClock(this.clock);
    hudClock(al, left, ok ? [140, 235, 170] : [255, 255, 255], this.bal(), []);
    if (!G.prev) hudTask(al, this.tk, `${G.W < 520 ? '' : 'УРОВЕНЬ 4 · '}ГЛАВА ${Math.max(1, Math.floor(this.chap))} ИЗ ${ST_CHN}`, this.steps(), 'Сверхновая!');
    // вызов: время и счёт плашкой под карточкой задания (core.js Exam)
    const EC = ST_CH[this.exRun ? this.exRun.ch : this.exCh];
    if (EC && EC.k && !G.prev && !Spot.on && !Cine.stop) Exam.draw(Exam.hud(this, this.exSpec(EC.k)));
    // звезда горит: масса и сколько ей осталось, под строкой — полоска горючего (последние ST_WARN с — красным)
    if (this.ignAt !== null && this.doneAt === null && !G.prev) {
      const r = Math.max(0, this.rest()), hot = r < ST_WARN, y = aboveShop() - 6, w = Math.min(240, G.W * .5), f = clamp(r / this.life, 0, 1);
      const c = hot ? [255, 140, 110] : mixc([255, 205, 130], [200, 220, 255], this.mu), a = al * (r < 10 ? .6 + .4 * Math.sin(G.T * 8) : 1);
      label(this.lifeTxt(r, this.frozen() ? ' · во время вызова часы стоят' : ''), G.W / 2, y, hot ? 16 : 14, c, .9 * a, 800);
      ctx.globalAlpha = 1; ctx.fillStyle = rgb([255, 255, 255], .14 * al); ctx.fillRect(G.W / 2 - w / 2, y + 11, w, 4);
      ctx.fillStyle = rgb(c, .85 * a); ctx.fillRect(G.W / 2 - w / 2, y + 11, w * f, 4);
    }
    hudBanner(this.banner, 'УРОВЕНЬ 4 · 100 млн лет', 'Звёзды', this.about, al, 'в жаре звезды лёгкие ядра сливаются в тяжёлые');
    ctx.globalAlpha = 1; if (!G.prev) this.drawCaptions();
  },
  /** подпись часов звезды @param {number} r сколько осталось, с @param {string} [more] */
  lifeTxt(r, more = '') {
    if (G.W < 520 && this.phase === 'gas') return `горючего на ${fmtClock(r)}`;
    return this.m < SU_FUEL[2] ? `масса ${this.Ms} · горючего на ${fmtClock(r)}${more}` : `звезда массой ${this.Ms} · взрыв через ${fmtClock(r)}${more}`;
  },
  showCodex() { return false; },
  hud() { return this.phase === 'core' ? { title: '', sub: `масса ${suN(this.m)} · вынесено к краю ${SU_SLOT.length - SU_SLOT.filter((_, i) => !this.o.some(o => o.slot === i)).length} из ${SU_SLOT.length}`, lines: [], goal: '', laws: [] } : { title: '', sub: `масса ${suN(this.m)} Солнца · газ: водород и гелий ${Math.round(this.heP * 100)} %`, lines: [], goal: '', laws: [] }; },
};
