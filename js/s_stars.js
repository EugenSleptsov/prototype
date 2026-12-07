"use strict";
/* Уровень 4. Звёзды — ~100 млн лет. После Большого взрыва есть только водород, гелий и капля лития;
   всё тяжелее куют звёзды. Мост от «Ядер»: через ~380 000 лет ядра H и He поймали электроны — первые атомы,
   Вселенная стала прозрачной (реликтовый свет); звезда сжимается из облака этих нейтральных атомов.
   Фаза 1 «Облако»: газ H и He медленно стягивается сам, но тепловое давление расталкивает густое; зажми и веди —
     гравитация сгребает его в комок. Масса комка — масса будущей звезды; отпустил в золотой полосе — звезда зажглась:
     легче полосы — меньше массы Джинса, давление разносит комок; тяжелее — перебор: протозвезда светит так ярко,
     что свет сдувает газ (настоящая беда тяжёлых звёзд). Лёгкая звезда живёт долго, но недра прохладнее (барьер выше,
     кислород трудно); тяжёлая — горячая, но сгорает быстро и взрывается раньше. Доля гелия в облаке — твоя Y с «Ядер».
   Фаза 2 «Ядро звезды»: та же рогатка, что на уровне ядер (методы берём у Nuclei), но реакции звёздные:
   - ⁴He + ⁴He → ⁸Be — живёт миг (дуга) и разваливается обратно; ⁸Be + ⁴He → ¹²C (тройная альфа);
   - ¹²C + ⁴He → ¹⁶O; ¹²C + p → ¹³C (через ¹³N); ¹³C + p → ¹⁴N (начало CNO-цикла).
   - В ядре горячо: барьер ниже, чем на уровне ядер (×ST_BF: .85 у лёгкой, .55 у тяжёлой). ⁸Be хрупкий — сильный удар его разобьёт.
   Живой мир: звезда сама жжёт водород в гелий (4p → ⁴He), конвекция подносит p и ⁴He с краёв,
   ⁴He изредка сами слипаются в ⁸Be — лови его, пока не распался.
   Исследование «Звёздный синтез»: звезда бросает ядра сама — туда, чего не хватает.
   Конец — пропуск времени: дальше (Ne, Mg, Si… до железа) массивная звезда куёт сама, железное ядро схлопывается —
   сверхновая; выкованные ядра разлетаются и становятся атомами на следующем уровне. Взрывают звезду не C, N, O
   (так было в тексте раньше — ревью: физическая неправда), а железо, которое уже не горит.
   Мир без края, как везде: газ — твои ядра с прошлого уровня, теперь атомы (на тех же местах), и Вселенная из-за края кадра.
   Звезда зажглась — камера ныряет в комок: мир растягивается (rescale), в жаре недр атомы комка снова голые ядра. */
// газ: плотность и предел в кадре, обзор, доля газа кадра в комке для зажигания; комок — радиус, из которого газ становится ядрами,
// ST_CORE — во что он растягивается; недра: плотность и предел ядер в кадре
const ST_GAS_D = .09, ST_GAS_CAP = 230, ST_GR = 16, ST_IGN = .5, ST_CLUMP = 3.2, ST_CORE = 7.5, ST_CORE_D = .05, ST_CORE_CAP = 45;
// рядом с пеплом прошлой звезды в недрах не меньше стольких облачков H и He
const ST_FREE = 12;
// ST_PAR — норматив ★ «быстрее»: от зажигания своей звезды до цели, без часов проверок (с главами облако стало главой 1 с проверкой,
// и время уровня больше не про скорость); бот обычного игрока на тяжёлой — 62–77 с недр, на лёгкой ~108 с (урок 128)
const ST_LIGHT = 15, ST_VIEW = 10.5, ST_PAR = 80, ST_COST = 35, BE_LIFE = 2.6, ST_BOOM = 2.6;
// не накопил C, N, O к сверхновой — уровень не кончается: пепел звезды — облако следующей (луп, просьба игрока);
// успел с первой звезды — ST_FIRST очков сверху (обычный бонус уровня — 500).
// Звёзд — не больше ST_TRIES (REVIEW_NEON_4 §4 п. 9, решение автора: у уровня есть конец, урок 50): последняя догорела
// без цели — ядра уходят в «Атомы» без бонуса, недостающие C, N, O там принесёт пыль соседних сверхновых
const ST_FIRST = 1000, ST_TRIES = 3;
// масса комка — облачка ближе ST_NEAR к яме; полоса зажигания — [ST_LO, ST_HI] × ignN, выше — перебор: ST_OVER с — и свет сдувает газ
// (ST_BLOWV — толчок, ST_BLOWT с яма держит слабо); масса звезды на полосе ST_M0 → ST_M1 M☉ (лог-шкала), mu 0…1;
// тепловое давление — облачка ближе ST_PH расталкиваются (сила ST_PK); не зажёг за ST_AUTO с — облако схлопнулось само, лёгкой звездой
const ST_NEAR = 2.6, ST_LO = 1, ST_HI = 1.6, ST_M0 = 8, ST_M1 = 100, ST_OVER = .35, ST_BLOWV = 10, ST_BLOWT = 1.6, ST_PH = 1.1, ST_PK = 3, ST_AUTO = 60;
// Соперник (REVIEW_LEVELS_4_8 З4): с главы 2 в облаке своей звезды через ST_RIV_AT с растёт соседняя протозвезда — яма Вселенной
// в другом месте кадра. Тянет газ ближе ST_RIV_R (сила ST_RIV_F, слабее твоей ямы); её дуга полнится за ST_RIV_T с, когда
// в её комке ST_RIV_K × нижней границы полосы облачков (меньше газа — медленнее). Полна — зажглась и унесла газ своего комка.
// Твоя яма ближе ST_RIV_R к ней — её газ твой, дуга тает. Пепел прошлой звезды она не берёт (луп сходится, урок 140).
// Газа в кадре после неё не меньше ST_RIV_LEFT × нижней границы (подтягивается взамен): лёгкую собрать можно, тяжёлую — уже трудно
const ST_RIV_AT = 3, ST_RIV_R = 6, ST_RIV_F = 3, ST_RIV_K = .5, ST_RIV_T = 12, ST_RIV_LEFT = 1.3;
// звезда по mu: [лёгкая, тяжёлая] — сколько живёт до сверхновой (с), множитель барьера, ширина окна слияния, раз в сколько секунд 4p → ⁴He, ядер в недрах;
// у лёгкой ¹²C + ⁴He → ¹⁶O ещё ×ST_OCOOL (в прохладных недрах гелий горит в углерод, кислород — у тяжёлых).
// Срок жизни — настоящий цейтнот у тяжёлой (второе ревью: прежние 110 с никогда не наступали — цель берётся за 30–45 с,
// и тяжёлая была строго лучше); лёгкая — спокойная, но недра прохладнее и гелий копится медленнее.
// Гелий недр: доля ⁴He в ядре на старте — твоя Y с «Ядер» (раньше недра сами доводили её до ~55 %, и Y ничего не решала);
// дальше водород выгорает в гелий: доля растёт к ST_HEMAX как HEMAX − (HEMAX − Y)·e^(−t/τ), τ = ST_HTAU (тяжёлая жжёт быстрее);
// не выше ST_HEMAX — протоны нужны азоту (¹²C + p, ¹³C + p). ST_WARN с до сверхновой — предупреждение
// ST_LIFE[1]: после фосфора тяжёлая при Y 0 успевала на 4 зёрнах из 8, с 85 с — на 6–7 (бот, урок 128; было 75)
const ST_ZZMAX = 4.6, ST_LIFE = [170, 85], ST_BF = [.85, .55], ST_GAP = [.8, 1.2], ST_HBURN = [5, 2.2], ST_NUCN = [15, 26], ST_OCOOL = 1.15, ST_HE0 = .25;
// тройная альфа сильно зависит от жара: раз в сколько секунд ⁴He сами слипаются в ⁸Be (ST_BE) и бросает закон (ST_3A) — лёгкая реже
const ST_HTAU = [60, 25], ST_HEMAX = .7, ST_WARN = 20, ST_BE = [3.6, 1.8], ST_3A = [2.4, 1.1];
// накопить к сверхновой: ¹²C, ¹⁶O, ¹⁴N. Было 2, 2, 1 — владелец: «это же смешно, очень мало»; цель ×2,5 (13 ядер вместо 5),
// и сроки звёзд выше (ST_LIFE было [130, 50]): обычный игрок успевает на обеих, тяжёлая быстрее, медленный на тяжёлой — нет
// фосфор и сера (автор 30.11: «раз есть фосфаты, значит фосфор и серу где-то надо создать»): горение кислорода
// ¹⁶O + ¹⁶O → ³¹P + p, затем ³¹P + p → ³²S. Цель — один ³¹P (в «Атомах» ×2: фосфат РНК); ³²S — ★ (ещё два ¹⁶O: с серой
// в цели тяжёлая звезда не успевала ни разу из шести), иначе серу в «Атомы» несёт пыль соседних сверхновых
const ST_NEED = { '6,6': 5, '8,8': 5, '7,7': 3, '15,16': 1 };
// ядра звезды — один список для счёта выкованного (made), пепла новой звезды (reborn), итога (tally) и Кодекса: C, ¹³C, N, O, P, S
// (REVIEW_NEON_6 тема Г, урок 128: сера в пепле становилась облачком гелия, итог и счёт расходились)
const ST_NUC = ['6,6', '6,7', '7,7', '8,8', '15,16', '16,16'];
const ST_GOAL = 'C, N, O, P'; // цель уровня словами: сера — ★, её к атомам несёт и пыль
// Главы (автор 04.12: «Звёзды… заметно проседают по наполнению и разнообразию механик по сравнению с Частицы, Адроны, Ядра»):
// глава — новая реакция, .5 — проверка главы тем же умением на счёт (экран «Проверка», рекорд LB по ключу exam, поток core.js Exam)
/** @type {Record<number, { n: string, line: string, k?: string, exam?: string }>} */
const ST_CH = {
  1: { n: 'Облако', line: 'Газ облака притягивается сам к себе, но тепло газа его расталкивает, поэтому облако сжимается медленно. Помоги гравитации: зажми и веди, и газ соберётся в комок там, где ты держишь. Дуга вокруг комка показывает его массу. Отпусти, когда дуга дойдёт до золотой полосы, и комок вспыхнет звездой.' },
  1.5: { n: 'Коллапс', line: 'Облако распадается на отдельные кучки газа, и из них рождается много звёзд. У тебя 30 секунд, чтобы зажечь как можно больше звёзд.\n\nСгребай кучки газа в комок и отпускай его, когда дуга в золотой полосе. Середина полосы подсвечена: звезда, зажжённая там, считается за две.', k: 'col', exam: 's.col' },
  2: { n: 'Тройная альфа', line: 'Теперь ты зажжёшь свою звезду и нырнёшь в её недра. Масса звезды зависит от того, где в золотой полосе ты отпустишь комок. Тяжёлая звезда горячее, и ядра в ней сливаются легче, но она быстро сгорает. Лёгкая звезда живёт долго, но в её недрах прохладнее.\n\nВ недрах ты будешь бросать ядра друг в друга. Два ядра гелия сливаются в бериллий, а если бросить в бериллий третий гелий, получится углерод.' },
  2.5: { n: 'Бериллий', line: 'Бериллий живёт всего несколько секунд и распадается. В этом вызове он рождается в недрах часто, и у тебя 40 секунд, чтобы сделать из него как можно больше углерода.\n\nБросай гелий в бериллий, пока тот не распался. Если делать углерод подряд, без перерывов дольше 5 секунд, набирается комбо, и каждый следующий углерод приносит больше очков. Слишком сильный бросок разбивает бериллий, и комбо начинается заново.', k: 'be', exam: 's.be' },
  3: { n: 'Азот и фосфор', line: 'Звезда может выковать и более тяжёлые ядра: азот и фосфор. Азот получится, если бросить в углерод два протона, один за другим. Фосфор получится, если с силой столкнуть два ядра кислорода.\n\nС этой главы у звезды появляется своя опасность. Если звезда тяжелее средней, она дует звёздным ветром, и ветер уносит ядра с края кадра. Если легче, в ней время от времени вспыхивает гелий, и вспышка разбивает бериллий.' },
  3.5: { n: 'Сверхновая', line: 'Цель звезды выполнена: ты выковал все нужные ядра, а звезда ещё горит. Пока она горит, куй ядра дальше, и каждое ядро сверх цели перейдёт на уровень «Атомы».\n\nКогда решишь, что ядер хватит, взорви звезду сам. Чем раньше до срока ты её взорвёшь, тем больше очков получишь. Если дождаться конца срока, звезда взорвётся сама.', k: 'nova', exam: 's.nova' },
};
const ST_CHN = 3;
// понятие «по случаю» ждёт спокойного момента: между главами или ST_CALM с после ленты главы (урок 192)
const ST_CALM = 4;
// «Коллапс», проверка главы 1: ST_COL_T с облако встаёт кучками — раз в ST_COL_CD с кучка из ST_COL_K × нижней границы полосы
// облачков; звезда из середины полосы (|mu − 0,5| ≤ ST_MID) — 2 очка, остальные в полосе — 1; ✦ = счёт × ST_COL_PAY
const ST_COL_T = 30, ST_COL_CD = 2.2, ST_COL_K = .55, ST_MID = .2, ST_COL_PAY = 2;
// «Бериллий», проверка главы 2: ST_BEX_T с ⁸Be рождается в кадре раз в ST_BEX_CD с (живых до ST_BEX_MAX); ¹²C рукой из ⁸Be — счёт
// с комбо: следующий не позже ST_BEX_GAP с — цепочка, каждые ST_BEX_STEP подряд множитель +1 до ST_BEX_MUL; разбил ⁸Be — с начала;
// ✦ = счёт. Гелия для бросков в кадре не меньше ST_BEX_HE (подвоз с края)
const ST_BEX_T = 40, ST_BEX_CD = 1.3, ST_BEX_MAX = 3, ST_BEX_GAP = 5, ST_BEX_STEP = 2, ST_BEX_MUL = 4, ST_BEX_HE = 6;
// «Сверхновая», проверка главы 3: цель взята — звезда горит дальше, взрывает игрок (ответ на §13 «игрок не решает, когда
// взорвать»); взорвал сам — ST_NOVA_PTS очков за каждую целую секунду до срока; запас сверх цели уходит в «Атомы»
const ST_NOVA_PTS = 5;
// Угроза по массе, с главы 3 (у каждой массы своя беда, а не только срок: «тяжёлая всегда лучше», §13). Тяжелее середины —
// звёздный ветер раз в ST_WIND_T с (середина → тяжёлый край): ядра дальше ST_WIND_R края кадра от его середины сдувает наружу
// (у края — со скоростью ST_WIND_V), вылетевшее из кадра пропало. Легче середины — гелиевая вспышка раз в ST_FLASH_T с
// (середина → лёгкий край): волна со скоростью ST_FLASH_V рвёт ⁸Be, потом ST_FLASH_W с тройная альфа в ST_FLASH_K раза чаще.
// Предупреждение — за ST_PRE с
const ST_WIND_T = [16, 10], ST_WIND_R = .8, ST_WIND_V = 4, ST_FLASH_T = [24, 16], ST_FLASH_V = 8, ST_FLASH_W = 5, ST_FLASH_K = 2, ST_PRE = 1.6;
Object.assign(NUC_NAME, { '4,4': ['⁸Be', 'бериллий-8'], '6,6': ['¹²C', 'углерод-12'], '6,7': ['¹³C', 'углерод-13'], '7,7': ['¹⁴N', 'азот-14'], '8,8': ['¹⁶O', 'кислород-16'], '15,16': ['³¹P', 'фосфор-31'], '16,16': ['³²S', 'сера-32'] });
Object.assign(NUC_HALO, { 15: [255, 160, 60], 16: [250, 230, 70] }); // фосфор оранжевый, сера жёлтая — как атомы «Атомов»
// Магазин «одно из трёх» (REVIEW_LEVELS_4_8 З5, общий core.js Shop3): после глав 1 и 2, то есть в главах 2 и 3 раз в главу, в недрах;
// цена ST_SHOP[глава][0] ✦. Всё это правила игры: «Долгий бериллий» — ⁸Be живёт ×ST_BE_K (в природе ~10⁻¹⁶ с); «Широкое окно» —
// окно слияния (насколько удар может быть сильнее барьера) ×ST_WIDE; «Конвекция» — недра подносят p и ⁴He в ST_CONV раза чаще и
// держат их в кадре во столько же раз больше; в главе 3 первой идёт «Тихая звезда» (беда звезды начинается здесь) — ветер и
// вспышки гелия реже ×ST_QUIET — и две невзятые
const ST_BE_K = 1.6, ST_WIDE = 1.5, ST_CONV = 1.5, ST_QUIET = 1.5;
const ST_UP = /** @type {Record<string, Up3>} */ ({
  be: { ic: '⁸Be', name: 'Долгий бериллий', about: `бериллий живёт ${fmtPm(BE_LIFE * ST_BE_K)} с вместо ${fmtPm(BE_LIFE)}`, spot: 'Бериллий ⁸Be теперь живёт дольше, и ты успеешь бросить в него гелий.\nВ природе бериллий распадается почти сразу, так что это правило игры.' },
  wide: { ic: '⇔', name: 'Широкое окно', about: `сильный удар реже разносит ядра: запас силы ×${fmtPm(ST_WIDE)}`, spot: 'Ядра сливаются, только если удар сильнее барьера, но не слишком силён. Теперь этот промежуток шире, и сильный бросок реже разносит ядра.\nВ природе его задаёт жар недр, так что это правило игры.' },
  conv: { ic: '⟳', name: 'Конвекция', about: `протонов и гелия подносится в ${fmtPm(ST_CONV)} раза больше`, spot: 'Течения в недрах теперь чаще подносят протоны и гелий, и в кадре их становится больше.' },
  quiet: { ic: '☼', name: 'Тихая звезда', about: `ветер и вспышки гелия приходят в ${fmtPm(ST_QUIET)} раза реже`, spot: 'Звёздный ветер тяжёлой звезды и вспышки гелия в лёгкой теперь приходят реже.\nВ природе звезда так не утихает, так что это правило игры.' },
});
const ST_SHOP = /** @type {Record<number, [number, string[]]>} */ ({ 2: [15, ['be', 'wide', 'conv']], 3: [25, ['quiet', 'be', 'wide', 'conv']] });
const ST_SH3 = /** @type {Shop3Spec} */ ({ ch: ST_SHOP, up: ST_UP, at: () => P, dy: 1.5 });

const Stars = {
  key: 'stars', name: 'Звёзды', bg: [26, 10, 18], sling: true,
  get controls() { return this.phase === 'core' ? 'Зажать ядро, оттянуть, отпустить' : 'Зажать и вести: гравитация сгребает газ'; },
  gest() { return this.phase === 'core' ? { obj: 'ядро: оттянуть и отпустить в другое', empty: 'тянуть: карта' }
    : { empty: 'вести: газ стягивается к точке · отпустить в золотой полосе' }; },

  // рогатка и броски — как на уровне ядер
  mk: Nuclei.mk, float: Nuclei.float, free: Nuclei.free, grabR: Nuclei.grabR, full: Nuclei.full, vmax: Nuclei.vmax,
  hold: Nuclei.hold, launch: Nuclei.launch, flyT: Nuclei.flyT, predict: Nuclei.predict, judge: Nuclei.judge, bounce: Nuclei.bounce, drawNuc: Nuclei.drawNuc,

  enter(prev) {
    this.o = []; this.floats = []; this.t = 0; this.clock = 0; this.doneAt = null; this.endCd = -1; this.advanced = false; this.cheated = false;
    this.kn = 0; this.uni = []; this.uniOff = new Set(); this.spent = 0; this.failed = false; this.stuckT = 0; this.rs = { syn: 0 }; this.banner = -1.5; this.learn = {}; this.seen = new Set(); this.tk = {};
    this.st = { bounce: 0, shat: 0, oc: false }; this.made = { hand: 0, auto: 0 }; this.phase = 'gas'; this.igT = 0; this.ignAt = null;
    this.hT = 0; this.beT = 2; this.deepT = 0; this.flowT = 0; this.autoCd = 1; this.boom = 0; this.well = null; this.blown = false;
    this.st.blow = 0; this.overT = 0; this.blowT = 0; this.near = 0; this.mu = .5; this.Ms = null; this.life = lerp(ST_LIFE[0], ST_LIFE[1], .5); this.bf = lerp(ST_BF[0], ST_BF[1], .5);
    this.hTau = lerp(ST_HTAU[0], ST_HTAU[1], .5); this.warned = false; this.he0 = null;
    this.starN = 0; this.first = false; this.gasAt = 0; // сколько звёзд догорело зря; успел с первой; когда начался сбор облака
    // главы и проверки (core.js Exam): глава, ждёт ли новая глава ленты, когда была лента; отсчёт, идущая проверка, итоги
    this.chap = 0; this.chPend = false; this.chapAt = -99; this.praised = 0; this.exCh = 0; this.exT = 0; this.exRun = null; this.exRes = {}; this.exShow = null;
    this.picks = new Set(); this.ups = new Set(); this.gone3 = null; // магазин «одно из трёх» (core.js Shop3): главы выбора, взятое, гаснущие
    this.cl = []; this.lit1 = false; this.ownAt = null; this.frz = 0; this.readyAt = null; this.early = 0; // звёзды облака (глава 1), своя звезда с, часы стоят, цель взята, взорвана за N с до срока
    this.riv = null; this.rivDone = false; this.rivN = 0; // соперник облака (З4): соседняя протозвезда, уже была в этом облаке, сколько газа унесли соседки
    this.thT = 0; this.thPre = 0; this.wave = null; this.hefT = 0; this.windFx = 0; this.lostW = 0; // угроза по массе: до следующей, предупреждение, волна вспышки, окно, ветер
    P.vx = P.vy = 0; if (!prev) P.x = P.y = 0;
    this.C = { x: P.x, y: P.y }; this.ignT = null;
    // доля гелия в облаке — твоя Y с «Ядер» (с нуля — как в нашей Вселенной, 25 %); показ — в первый живой кадр
    this.Yin = prev && prev.key === 'nuclei' && typeof prev.Y === 'function' ? clamp(prev.Y(), 0, 1) : null;
    // в облаке — не больше ST_HEMAX: при Y ≈ 1 в недрах первой звезды не было ни протона, азот невозможен, +1000 «с первой»
    // потеряны (REVIEW_NEON_4 «Ядра» №1). Проваленные «Ядра» несут Y так же: гелий, который ты сделал, есть и без победы
    this.heP = this.Yin === null ? ST_HE0 : Math.min(ST_HEMAX, this.Yin); this.yShown = this.Yin === null;
    // газ — твои ядра с уровня ядер, за 380 000 лет поймавшие электроны: каждое там же, где было (облачко атомов H или He);
    // Li и Be — свои облачка (сиреневые): в недрах звезды они сгорают в гелий (⁷Li + p → 2 ⁴He)
    this.gas = []; this.ownGas = 0; // ownGas — облачков-копий твоих ядер (перенос ×CARRY_K)
    // чужие (не твои) ядра тора — облачка с долей гелия heP, как в подписи: иначе в кадре видно 3–5 % («Ядра» №4)
    if (prev && prev.o) for (const o of prev.o) if (!o.dead) {
      const he = o.Z >= 3 || (o.mine ? o.Z >= 2 : Math.random() < this.heP);
      this.gas.push({ x: o.x, y: o.y, vx: o.vx * .5, vy: o.vy * .5, he, li: o.Z >= 3, age: 1, s: 1, mine: !!o.mine, own: !!o.mine, src: o }); // own — выросло из твоего ядра: в недрах оно сверх гелия Вселенной (урок 144)
      // твоё ядро — образец: таких облачков ×CARRY_K рядом (газ «Звёзд» крупнее ядер); чужое — одно
      if (o.mine) for (const [x, y] of carryAt(o.x, o.y, .7, CARRY_K.stars - 1)) { this.gas.push({ x, y, vx: o.vx * .5 + randn() * .1, vy: o.vy * .5 + randn() * .1, he, li: o.Z >= 3, age: 1, s: 1, mine: true, own: true, src: null }); this.ownGas++; }
    }
    // остальное облако — за краем кадра (камера отъедет и откроет); с нуля — и в кадре
    const z1 = zoomFor(this), want = popWant(ST_GAS_D, ST_GAS_CAP, z1);
    for (let k = 0; this.gas.length < want && k < want * 3; k++) {
      const at = beyondPos(z1, .3, !prev); if (at) this.gas.push(this.puff(at[0], at[1], randn() * .6, randn() * .6, prev ? 1 : -Math.random()));
    }
    this.gasFill(z1);
    this.ignN = clamp(Math.round(want * ST_IGN), 45, 80); // столько газа сгрести в комок
    this.lo = Math.round(this.ignN * ST_LO); this.hi = Math.round(this.ignN * ST_HI); // полоса зажигания
    this.stars = pickStars(this.starPool());
    this.sl = new Sling(this);
  },
  // тор: облако конечно — газ по плотности ST_GAS_D во всём торе, за кадром масштаба z1 (камера отъедет — не на глазах)
  /** @param {number} z1 */
  gasFill(z1) {
    const L = torL(this), [fw, fh] = halfView(z1), n = torWant(ST_GAS_D, L) - this.gas.filter(g => !g.dead).length;
    for (let i = 0; i < n; i++) {
      let x = 0, y = 0; for (let k = 0; k < 24; k++) { x = cam.x + rnd(-L / 2, L / 2); y = cam.y + rnd(-L / 2, L / 2); if (Math.abs(x - cam.x) > fw + .5 || Math.abs(y - cam.y) > fh + .5) break; }
      this.gas.push(this.puff(x, y, randn() * .6, randn() * .6, 1));
    }
  },
  // сторона тора: облако — по кадру облака, недра — по кадру недр (мир растягивается при зажигании — тор свой)
  torL() { return TOR_K * (this.phase === 'gas' ? ST_GR + 1 : ST_VIEW) / ZOOM_MIN; },
  /** @param {number} L */
  wrap(L) { if (this.phase === 'gas') torWrap(this.gas, L); else torWrap(this.o, L); torWrap(this.floats, L); },
  // облачко газа Вселенной: нейтральные атомы водорода и гелия; гелия — доля heP (Y с «Ядер»). Упрощение: доля по числу
  // облачков равна доле по массе (честно атомов He было бы вчетверо меньше) — так твоя Y видна глазом
  puff(x, y, vx, vy, age) { return { x, y, vx, vy, he: Math.random() < this.heP, li: false, age, s: 1, mine: false, src: null }; },
  // масса комка из n облачков: mu 0…1 на полосе зажигания и масса звезды, M☉ (лог-шкала)
  muOf(n) { return clamp((n - this.lo) / Math.max(1, this.hi - this.lo), 0, 1); },
  massOf(mu) { return Math.round(ST_M0 * (ST_M1 / ST_M0) ** mu); },
  T() { return 0; }, // drawNuc: хрупких ореолов «пока горячо» тут нет
  bodies() { return this.phase !== 'core' || this.doneAt !== null ? [] : this.o.filter(o => this.free(o) && o.age > .3); },

  // ---------- реакции в ядре звезды ----------
  outcome(a, b) {
    const ka = nkey(a), kb = nkey(b), has = (x, y) => (ka === x && kb === y) || (ka === y && kb === x);
    if (has('2,2', '2,2')) return { out: [[4, 4]] };
    if (has('4,4', '2,2')) return { out: [[6, 6]] };
    if (has('6,6', '2,2')) return { out: [[8, 8]] };
    if (has('6,6', '1,0')) return { out: [[6, 7]], why2: 'углерод стал тяжелее' };
    if (has('6,7', '1,0')) return { out: [[7, 7]] };
    if (has('8,8', '8,8')) return { out: [[15, 16]], p: 1, why2: '+ протон' };
    if (has('15,16', '1,0')) return { out: [[16, 16]], warn: this.cnt('15,16') <= ST_NEED['15,16'] ? 'фосфор уйдёт в серу' : '' }; // последний нужный ³¹P — предупредить (урок 128)
    if (has('1,0', '1,0')) return { why: 'два протона сливаются слишком долго' };
    if (has('2,2', '1,0')) return { why: 'такое ядро сразу развалится' };
    if (['7,7', '8,8', '15,16', '16,16'].some(k => ka === k || kb === k)) return { why: 'более тяжёлые ядра звезда скуёт сама' };
    return { why: 'такие ядра не сливаются' };
  },
  // в ядре звезды горячо — барьер ниже (×bf: тяжёлая звезда горячее); в прохладных недрах лёгкой ⁴He + ¹²C → ¹⁶O ещё труднее
  // Горение кислорода — в самой горячей глубине: барьер O + O как у √(Z·Z) = ST_ZZMAX, иначе рогатка лёгкой звезды не добросит
  vBar(a, b) {
    const zz = a.Z * b.Z; if (!zz) return 0;
    const co = (a.Z === 6 && b.Z === 2) || (a.Z === 2 && b.Z === 6) ? lerp(ST_OCOOL, 1, this.mu ?? .5) : 1;
    return (2 + 2.5 * Math.min(Math.sqrt(zz), ST_ZZMAX)) * (this.bf ?? .7) * co * N_SPD;
  },
  vMax(a, b) { return this.vBar(a, b) + 6 * N_SPD * lerp(ST_GAP[0], ST_GAP[1], this.mu ?? .5) * (this.ups?.has('wide') ? ST_WIDE : 1); }, // окно слияния: в прохладных недрах уже
  beLife() { return BE_LIFE * (this.ups?.has('be') ? ST_BE_K : 1); }, // сколько живёт ⁸Be («Долгий бериллий» — дольше)
  fragile(a, b) { return nkey(a) === '4,4' ? a : nkey(b) === '4,4' ? b : null; },
  collide(a, b, v, src) {
    const j = this.judge(a, b, v), hand = src === 'hand';
    if (j.kind === 'bar') { this.bounce(a, b, hand ? 'барьер: нужно сильнее' : ''); if (hand) { this.st.bounce++; if (!this.learn.bar) { this.learn.bar = true; this.spot(b, 'Кулоновский барьер', 'Ядра заряжены одинаково и отталкивают друг друга: это кулоновский барьер. Чем больше заряд ядер, тем выше барьер и тем быстрее нужно бросить ядро.\nОттяни ядро сильнее, и прицел покажет, хватит ли силы, чтобы ядра слились.'); } } return false; }
    if (j.kind === 'no') { this.bounce(a, b, hand ? j.why : '', N_NO); return false; }
    if (j.kind === 'fast') { this.bounce(a, b, hand ? 'слишком сильно: разлетелись' : '', N_BAD); return false; }
    if (j.kind === 'shat') { const be = j.f; this.bounce(a, b, ''); this.beSplit(be, '⁸Be разбился: нужно мягче'); if (hand) { this.st.shat++; this.exMiss(be); } return false; }
    const [[Z, N]] = j.r.out, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
    a.dead = b.dead = true;
    const o = this.mk(Z, N, x, y, (a.vx + b.vx) / 4, (a.vy + b.vy) / 4); o.age = 1; o.nb = .8; o.mine = true;
    if (Z === 4) { o.life = this.beLife(); this.spot(o, 'Три гелия', 'Два ядра гелия слились в бериллий ⁸Be. Бериллий скоро распадётся обратно на два гелия, а дуга вокруг него показывает, сколько ему осталось.\nБрось в бериллий ещё один гелий, и получится углерод. Бросай не слишком сильно: сильный удар разобьёт бериллий.'); }
    if (Z === 6 && N === 7) this.spot(o, 'Путь к азоту', 'Углерод поймал протон и стал тяжёлым углеродом ¹³C. Брось в него ещё один протон, и получится азот ¹⁴N.\nНе откладывай: звезда всё время сжигает протоны в гелий, и их становится меньше.');
    if (j.r.p) { const q = this.mk(1, 0, x + o.rad + .6, y, /* протон снаружи ³¹P: внутри он сразу лип обратно (урок 128) */ -o.vy + randn() * .5, o.vx + randn() * .5); q.age = 1; q.nb = .8; q.mine = true; }
    if (Z === 15) this.spot(o, 'Горение кислорода', 'Два ядра кислорода ¹⁶O слились в фосфор ³¹P, и при этом вылетел протон. Фосфор получить трудно, поэтому сбереги хотя бы один для цели.\nЕсли протон попадёт в лишний фосфор, тот станет серой ³²S.');
    const k = nkey(o);
    if (ST_NUC.includes(k)) { if (hand) this.made.hand++; else this.made.auto++; }
    if (hand && k === '6,6' && (a.Z === 4 || b.Z === 4)) this.exHit(o); // «Бериллий»: углерод рукой из ⁸Be — в счёт
    this.gain(o, src);
    fxFlash(x, y, 1.3, [255, 240, 200], .45); fxRing(x, y, .3, [255, 210, 140], 2.4, .6);
    if (j.r.why2) this.float(x, y + .7, j.r.why2, [255, 210, 160], 12);
    if (hand) Sfx.play('segment');
    return true;
  },
  // новое ядро +10 ✦; C, N, O — ещё +5
  gain(o, src) {
    const k = nkey(o), nm = NUC_NAME[k]; let pts = 0, txt = '';
    Codex.note('n:' + k);
    if (!this.seen.has(k)) { this.seen.add(k); pts += 10; txt = `НОВОЕ ${nm[0]} ${nm[1]}`; }
    if (ST_NEED[k]) pts += src === 'hand' ? 8 : 5; // своими руками — дороже
    if (!pts) return;
    if (src === 'auto') Uni.pay(this, 'syn', pts); else this.kn += pts; // звезда куёт сама — в сводку
    this.float(o.x, o.y - .4, `${txt || nm[0]} +${pts} ✦`, txt ? [255, 215, 110] : [140, 220, 255], txt ? 16 : 14);
  },
  beSplit(o, txt) {
    o.dead = true;
    const a = Math.random() * TAU;
    for (const s of [1, -1]) { const n = this.mk(2, 2, o.x + Math.cos(a) * .4 * s, o.y + Math.sin(a) * .4 * s, o.vx + Math.cos(a) * 2.2 * s, o.vy + Math.sin(a) * 2.2 * s); n.age = 1; n.nb = 1; n.mine = o.mine; }
    fxRing(o.x, o.y, .3, [255, 200, 150], 1.6, .5);
    this.float(o.x, o.y, txt, [255, 200, 150], 13);
  },
  cnt(k) { return this.o.filter(o => !o.dead && nkey(o) === k).length; },
  // сколько ¹²C нужно ещё: цель по углероду и по одному на каждый недостающий O и N (¹³C — уже на пути к азоту)
  // и по два O на каждый недостающий ³¹P (³²S — из ³¹P)
  cWant() { const n = k => this.cnt(k), N = ST_NEED, p = Math.max(0, N['15,16'] + Math.max(0, (N['16,16'] || 0) - n('16,16')) - n('15,16')); return N['6,6'] + Math.max(0, N['8,8'] + 2 * p - n('8,8')) + Math.max(0, N['7,7'] - n('7,7') - n('6,7')); },
  // отмена (правая кнопка, X, Esc, ✕): в газе — яма без решения (облако не зажигается), в недрах — бросок рогатки
  drop() { if (this.phase === 'gas') { if (!this.well) return false; mouse.cancel = true; mouse.down = false; return true; } return this.sl.drop(); },
  canDrop() { return this.phase === 'gas' ? !!this.well : this.sl.canDrop(); },

  // ---------- фаза 1: облако ----------
  // зажал — в точке пальца гравитационная яма; масса комка — облачка ближе ST_NEAR; отпустил — решение: зажечь или нет
  tickGas(dt, live) {
    // центр — газа в кадре-эталоне (там, где ты собираешь), а не всего мира: после сдвига карты звезда зажигалась в 7 ед.
    // от камеры, и пепел терялся (REVIEW_NEON_4 «Звёзды» №10)
    const [rw, rh] = halfView(refZ()), inR = (/** @type {{ x: number, y: number }} */ g, /** @type {number} */ m) => Math.abs(g.x - cam.x) < rw + m && Math.abs(g.y - cam.y) < rh + m;
    const vis = this.gas.filter(g => inR(g, .5)), c = vis.length ? centroid(vis) : { x: cam.x, y: cam.y };
    let w = null;
    if (live && mouse.down && !G.paused) { const [wx, wy] = S2W(mouse.x, mouse.y); w = { x: wx, y: wy }; this.learn.grab = true; }
    const was = this.well, cancel = !w && mouse.cancel; // второй палец (щипок) — отмена, а не «отпустил»
    if (cancel) mouse.cancel = false;
    if (w && !was) { Tips.did('stars:gas'); this.blown = false; } // зажал — сделал то, о чём подсказка; новое зажатие — перебор забыт
    this.well = w;
    if (was && !w && live && !cancel && this.release(was)) return; // отпустил в золотой полосе — звезда зажглась
    const hold = (this.blowT -= dt) > 0 ? .25 : 1; // свет перебора ещё дует — яма держит слабо
    let near = 0;
    const [vw, vh] = halfView(), fw = Math.max(rw, vw) + 3, fh = Math.max(rh, vh) + 3, kFar = Math.exp(-dt * .5);
    for (const g of this.gas) {
      g.age += dt;
      // далеко за кадром (тор — тысячи облачков) облако только плывёт: дрожь, стяжение и яма — у кадра, их некому видеть
      if (!g.src && !w && (Math.abs(g.x - cam.x) > fw || Math.abs(g.y - cam.y) > fh)) { g.vx *= kFar; g.vy *= kFar; g.x += g.vx * dt; g.y += g.vy * dt; continue; }
      if (inR(g, .5)) { g.vx += (c.x - g.x) * .05 * dt; g.vy += (c.y - g.y) * .05 * dt; } // газ в кадре стягивается сам — медленно; за краем — свой
      if (w) {
        const dx = w.x - g.x, dy = w.y - g.y, d = Math.hypot(dx, dy) || 1e-6;
        if (d < 6) { const f = (9 * (1 - d / 6) + 2) * hold; g.vx += dx / d * f * dt; g.vy += dy / d * f * dt; }
        if (d < ST_NEAR) near++;
      }
      const j = .9 * Math.sqrt(dt); g.vx += randn() * j; g.vy += randn() * j;
      const k = Math.exp(-dt * (w && hold === 1 && Math.hypot(w.x - g.x, w.y - g.y) < 3 ? 3 : .5)); g.vx *= k; g.vy *= k; // у ямы газ вязнет; сдутый — летит
      g.x += g.vx * dt; g.y += g.vy * dt;
      if (g.src && G.prev) { const [px, py] = toPrev(g.x, g.y); g.src.x = px; g.src.y = py; g.src.vx = g.src.vy = 0; } // ядро гаснет там, где проявляется облачко
    }
    this.pressure(dt);
    if (live) this.tickRival(dt, w);
    this.near = near;
    this.gas = this.gas.filter(g => !g.dead);
    // перебор: держишь комок тяжелее полосы — протозвезда засветилась, и её свет сдувает газ
    if (w && near > this.hi) { if ((this.overT += dt) > ST_OVER) this.blow(w); } else this.overT = 0;
    // не зажёг — облако схлопнулось само: звезда лёгкая. В главе 1 это звезда облака (шаг сделан, застрять нельзя), с главы 2 — своя
    if (live && this.phase === 'gas' && this.clock - (this.gasAt || 0) > ST_AUTO) {
      if (this.chap >= 2) this.ignite(c.x, c.y, 0, true);
      else if (!this.lit1) { this.flare({ x: c.x, y: c.y }, 0, true); this.gasAt = this.clock; }
    }
  },
  // тепловое давление: облачка ближе ST_PH расталкивают друг друга — густой комок без ямы расплывается (сетка ячеек ST_PH)
  pressure(dt) {
    const [rw, rh] = halfView(refZ()), h = ST_PH, cells = new Map(), vis = this.gas.filter(g => Math.abs(g.x - cam.x) < rw + 1 && Math.abs(g.y - cam.y) < rh + 1), key = (/** @type {number} */ i, /** @type {number} */ j) => i * 1e6 + j;
    for (const g of vis) { const k = key(Math.floor(g.x / h), Math.floor(g.y / h)); let cl = cells.get(k); if (!cl) cells.set(k, cl = []); cl.push(g); }
    for (const g of vis) {
      const i = Math.floor(g.x / h), j = Math.floor(g.y / h);
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
        const cl = cells.get(key(i + di, j + dj)); if (!cl) continue;
        for (const q of cl) {
          const dx = g.x - q.x, dy = g.y - q.y, d2 = dx * dx + dy * dy;
          if (q === g || d2 >= h * h || d2 < 1e-12) continue;
          const d = Math.sqrt(d2), f = ST_PK * (1 - d / h) * dt / d; g.vx += dx * f; g.vy += dy * f;
        }
      }
    }
  },
  // отпустил яму: комок в золотой полосе — звезда зажглась его массой; легче — давление разносит комок; тяжелее — перебор
  release(w) {
    // перебор уже сдул: отпустить после него — ни второго перебора, ни звезды из остатка (урок 137)
    if (this.blown) { this.blown = false; return false; }
    const n = this.near || 0;
    if (n > this.hi) { this.blow(w); return false; }
    if (n >= this.lo && this.chap < 2) { this.flare(w, this.muOf(n)); return false; } // глава 1 и «Коллапс»: звезда облака
    if (n >= this.lo) { this.ignite(w.x, w.y, this.muOf(n)); return true; }
    if (n >= this.lo * .4) {
      fxRing(w.x, w.y, ST_NEAR, [170, 200, 255], ST_NEAR * 2.2, .6); this.float(w.x, w.y - ST_NEAR, 'мало массы: тепло газа разносит комок', [190, 210, 255], 13);
      this.spot({ x: w.x, y: w.y }, 'Мало газа', 'В комке слишком мало газа, и тепло разносит его раньше, чем он сожмётся в звезду.\nДержи дольше: чем больше газа соберётся, тем дальше растёт дуга. Отпусти, когда она дойдёт до золотой полосы.', ST_NEAR * 1.5);
    }
    return false;
  },
  // перебор стоит всего накопленного (ответ автора на REVIEW_FABLE_5 §5 в. 3): пепел C, N, O в радиусе света
  // развеян — становится простым газом и улетает с ним; новая звезда соберёт его только как водород
  blow(w) {
    this.overT = 0; this.blowT = ST_BLOWT; this.st.blow++; this.blown = !!this.well;
    let lost = 0;
    for (const g of this.gas) {
      const dx = g.x - w.x, dy = g.y - w.y, d = Math.hypot(dx, dy) || 1e-6;
      if (d < 6 && g.m) { g.m = null; lost++; }
      if (d < 6) { const v = ST_BLOWV * (1 - d / 7), a = d > 1e-3 ? 0 : Math.random() * TAU; g.vx += (d > 1e-3 ? dx / d : Math.cos(a)) * v; g.vy += (d > 1e-3 ? dy / d : Math.sin(a)) * v; }
    }
    fxFlash(w.x, w.y, 3, [255, 210, 180], .6); fxRing(w.x, w.y, .5, [255, 120, 90], 7, .8);
    Sfx.play('fizzle');
    this.float(w.x, w.y - ST_NEAR - 1, lost ? `перебор: свет сдул газ и пепел ×${lost}` : 'перебор: яркий свет сдул газ', [255, 140, 110], 15);
    this.spot({ x: w.x, y: w.y }, 'Перебор', 'Комок стал слишком тяжёлым. Звезда из него светит так ярко, что её свет сдувает собранный газ.\nОтпускай комок, пока дуга в золотой полосе и ещё не дошла до красной части.', ST_NEAR * 1.5);
  },
  // Глава 1 и «Коллапс»: звезда облака. Комок вспыхивает звездой там же и уходит из газа; нырять в недра — со своей звездой
  // в главе 2. Облако дробится на много звёзд (так рождаются скопления): первое зажигание учит полосе без цены, а масса
  // над звездой показывает, что выбор в полосе значит (§13 «первый выбор вслепую»)
  /** @param {{ x: number, y: number }} w @param {number} mu @param {boolean} [auto] */
  flare(w, mu, auto = false) {
    const lump = this.gas.filter(g => !g.dead && Math.hypot(g.x - w.x, g.y - w.y) < ST_CLUMP), Ms = this.massOf(mu), c = this.col(1, mu);
    for (const g of lump) g.dead = true;
    const st = { x: w.x, y: w.y, mu, Ms, t: 0 }; this.cl.push(st); this.lit1 = true;
    fxFlash(w.x, w.y, 2.5, [255, 235, 190], .8); fxRing(w.x, w.y, .4, c, ST_CLUMP * 2.2, .9); Sfx.play('ignite');
    const R = this.exRun && this.exRun.k === 'col' ? this.exRun : null, mid = Math.abs(mu - .5) <= ST_MID, pts = R && !auto ? (mid ? 2 : 1) : 0;
    if (R && pts) { R.n++; R.s += pts; if (mid) R.m++; }
    this.float(w.x, w.y - 1.4, auto ? `облако сжалось само: звезда массой ${Ms}` : `звезда массой ${Ms}${pts ? ` · +${pts}${mid ? ': середина' : ''}` : ''}`, c, pts > 1 ? 18 : 16);
    if (!R) this.refill(w, lump.length); // вне проверки облако подтягивает газ: собирать снова есть из чего
    this.spot(st, 'Звезда зажглась', 'Газ сжался так плотно, что в комке зажглась звезда. Её масса зависит от того, когда ты отпустил комок: раньше в золотой полосе звезда легче, позже тяжелее.\nИз одного облака рождается много звёзд.', ST_CLUMP);
  },
  // газ взамен ушедшего в звезду облака: в кадре-эталоне, не ближе 4 к ней, проявляется
  /** @param {{ x: number, y: number }} w @param {number} n */
  refill(w, n) {
    const [rw, rh] = halfView(refZ());
    for (let i = 0; i < n; i++) {
      let x = cam.x, y = cam.y; for (let k = 0; k < 12; k++) { x = cam.x + rnd(-rw, rw); y = cam.y + rnd(-rh, rh); if (Math.hypot(x - w.x, y - w.y) > 4) break; }
      this.gas.push(this.puff(x, y, randn() * .4, randn() * .4, -Math.random() * 1.5));
    }
  },
  // «Коллапс»: кучка газа встаёт в кадре (ST_COL_K нижней границы полосы — две кучки на звезду), не у ямы; газа в кадре не больше ST_GAS_CAP
  clump() {
    const [rw, rh] = halfView(refZ()), n = Math.round(this.lo * ST_COL_K);
    if (this.gas.filter(g => inRef(g.x, g.y)).length > ST_GAS_CAP) return null;
    let x = cam.x, y = cam.y;
    for (let k = 0; k < 12; k++) { x = cam.x + rnd(-rw * .75, rw * .75); y = cam.y + rnd(-rh * .75, rh * .75); if (!this.well || Math.hypot(x - this.well.x, y - this.well.y) > 5) break; }
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * 1.3; this.gas.push(this.puff(x + Math.cos(a) * d, y + Math.sin(a) * d, randn() * .2, randn() * .2, -Math.random() * .5)); }
    fxRing(x, y, .3, [170, 200, 255], 2.4, .6);
    return { x, y };
  },
  // ---------- соперник (З4): соседняя протозвезда в облаке своей звезды ----------
  // В природе соседние ядра облака и правда делят газ: кто быстрее набрал, тому и досталось. Правило игры — одна соседка на облако,
  // её дуга и то, что газ у твоей ямы ей не достаётся. С главы 2 (глава 1 и «Коллапс» — учёба и счёт без помехи), не на проверке
  rivOn() { return this.phase === 'gas' && this.chap >= 2 && this.doneAt === null && !this.exRun && !Exam.counting(this); },
  // сколько облачков в её комке нужно, чтобы дуга полнилась в полную скорость
  rivNeed() { return Math.max(1, Math.round(this.lo * ST_RIV_K)); },
  /** @param {number} dt @param {{ x: number, y: number } | null} w твоя яма */
  tickRival(dt, w) {
    if (!this.rivOn()) return;
    let R = this.riv;
    if (!R) {
      // одна на облако, через ST_RIV_AT с сбора и не посреди зажатия (понятие — пауза, а при зажатии стоп-кадр ждёт)
      if (this.rivDone || w || this.clock - (this.gasAt || 0) < ST_RIV_AT) return;
      const at = this.rivAt(); if (!at) return;
      R = this.riv = at;
      Spot.show(R, 'Соседняя звезда', 'Рядом растёт ещё одна звезда, и она тоже сгребает газ. Когда её дуга заполнится, она зажжётся и заберёт газ своего комка.\nЗажги свою звезду раньше или зажми рядом с соседкой: твоя гравитация отнимет у неё газ, и её дуга начнёт таять.', ST_RIV_R, () => this.riv === R);
    }
    const mine = !!w && Math.hypot(w.x - R.x, w.y - R.y) < ST_RIV_R; // твоя яма дотянулась: её газ — твой, дуга тает
    let near = 0;
    for (const g of this.gas) {
      if (g.dead || g.m) continue; // пепел прошлой звезды — твой: соседка его не берёт
      const dx = R.x - g.x, dy = R.y - g.y, d = Math.hypot(dx, dy) || 1e-6;
      if (d >= ST_RIV_R) continue;
      if (d < ST_NEAR) near++;
      if (mine) continue;
      const f = ST_RIV_F * (1 - d / ST_RIV_R) + .4; g.vx += dx / d * f * dt; g.vy += dy / d * f * dt;
      if (d < ST_NEAR) { const k = Math.exp(-dt * 2.5); g.vx *= k; g.vy *= k; } // у неё газ вязнет, как у твоей ямы
    }
    R.near = near;
    if (mine) {
      R.p = Math.max(0, R.p - dt / ST_RIV_T);
      if (!R.hit) { R.hit = true; this.float(R.x, R.y - 2, 'ты отбираешь у соседки газ, и её дуга тает', [255, 200, 170], 14); }
    } else R.p += dt / ST_RIV_T * Math.min(1, near / this.rivNeed());
    if (R.p >= 1) this.rivLight(R);
  },
  // где встаёт соседка: в кадре (и в кадре-эталоне), не у середины и не у пальца, где газа гуще
  rivAt() {
    const [rw, rh] = halfView(refZ()), [vw, vh] = halfView(), m = Math.min(rw, rh, vw, vh), [mx, my] = S2W(mouse.x, mouse.y);
    let best = null, bs = -1;
    for (let k = 0; k < 12; k++) {
      const a = Math.random() * TAU, d = m * rnd(.45, .7), x = cam.x + Math.cos(a) * d, y = cam.y + Math.sin(a) * d;
      if (mouse.has && Math.hypot(x - mx, y - my) < ST_RIV_R + 1) continue;
      // не под карточкой задания: соседка и её дуга видны целиком (проход дирижёра v350, урок 220)
      const tr = G.taskRect, [sx, sy] = W2S(x, y), pad = (ST_NEAR * cam.z + 30);
      if (tr && sx > tr[0] - pad && sx < tr[0] + tr[2] + pad && sy > tr[1] - pad && sy < tr[1] + tr[3] + pad) continue;
      const s = this.gas.reduce((n, g) => n + +(!g.m && Math.hypot(g.x - x, g.y - y) < ST_RIV_R), 0);
      if (s > bs) { bs = s; best = { x, y }; }
    }
    return best && { x: best.x, y: best.y, p: 0, near: 0, hit: false, dead: false };
  },
  // дуга полна: соседняя звезда зажглась и унесла газ своего комка (ST_CLUMP, как у звезды облака); светит дальше
  /** @param {{ x: number, y: number, dead: boolean }} R */
  rivLight(R) {
    const lump = this.gas.filter(g => !g.dead && !g.m && Math.hypot(g.x - R.x, g.y - R.y) < ST_CLUMP);
    for (const g of lump) g.dead = true;
    R.dead = true; this.riv = null; this.rivDone = true; this.rivN += lump.length;
    const left = this.gas.filter(g => !g.dead && inRef(g.x, g.y)).length, floor = Math.ceil(this.lo * ST_RIV_LEFT);
    if (left < floor) this.refill(R, floor - left); // нет тупика: облако подтягивает газ, звезда из полосы собирается
    this.cl.push({ x: R.x, y: R.y, mu: 0, Ms: ST_M0, t: 0 });
    fxFlash(R.x, R.y, 2.5, [255, 220, 200], .8); fxRing(R.x, R.y, .4, [255, 130, 150], ST_CLUMP * 2.2, .9); Sfx.play('fizzle');
    this.float(R.x, R.y - 1.6, `соседняя звезда зажглась и унесла газ ×${lump.length}`, [255, 150, 150], 16);
  },
  // твоя звезда зажглась раньше: соседка не успела, её комок расплывается
  rivBeat() {
    const R = this.riv; if (!R) return;
    R.dead = true; this.riv = null; this.rivDone = true;
    fxRing(R.x, R.y, .4, [255, 210, 190], ST_RIV_R, .6); this.float(R.x, R.y - 1.6, 'ты успел раньше соседки', GOLD, 15);
  },
  // соседка на экране: пунктир — докуда тянет, дуга — сколько ей до зажигания (последняя четверть мигает), свечение растёт
  /** @param {number} al */
  drawRival(al) {
    const R = this.riv; if (!R) return;
    const z = cam.z, [sx, sy] = W2S(R.x, R.y), r = ST_NEAR * z + 8, hot = R.p > .75, pu = .5 + .5 * Math.sin(G.T * (hot ? 10 : 3)), c = [255, 130, 150];
    ring(sx, sy, ST_RIV_R * z, c, .14 * al, 1, [4, 8]);
    glow(sx, sy, ST_NEAR * z * (.6 + .7 * R.p), c, (.12 + .3 * R.p) * al);
    arc(sx, sy, r, -Math.PI / 2, 1.5 * Math.PI, [255, 255, 255], .12 * al, 5);
    arc(sx, sy, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(R.p, 0, 1), c, (hot ? .6 + .4 * pu : .8) * al, 5);
    label(hot ? 'соседняя звезда: скоро зажжётся' : 'соседняя звезда', sx, sy + r + 14, 12, c, .85 * al, 700);
  },
  // Звезда зажглась: камера ныряет в комок. Мир вокруг него растягивается в U раз (на экране — без скачка),
  // газ комка становится ядрами недр на тех же местах (твой — первым), остальной газ комка растворяется в свечении.
  // mu — масса звезды на полосе (0 — лёгкая, 1 — тяжёлая): сколько живёт, насколько горячи недра, сколько в них ядер
  ignite(x, y, mu = .5, auto = false) {
    this.rivBeat(); // соседка не успела (З4)
    const ashIn = this.gas.filter(g => g.m && inRef(g.x, g.y)); // кадр-эталон — ещё облака: у недр он втрое уже, и пепел с краёв не падал в комок (урок 140)
    this.phase = 'core'; this.ignAt = this.clock; this.ignT = this.t; this.well = null;
    this.autoIgn = auto; this.mu = mu; this.Ms = this.massOf(mu); this.life = lerp(ST_LIFE[0], ST_LIFE[1], mu); this.bf = lerp(ST_BF[0], ST_BF[1], mu); this.hBurn = lerp(ST_HBURN[0], ST_HBURN[1], mu);
    this.hTau = lerp(ST_HTAU[0], ST_HTAU[1], mu); this.warned = false; this.frz = 0; this.readyAt = null; this.cl = [];
    this.thPre = 0; this.thT = 6; this.wave = null; this.hefT = 0; this.calmAt = G.T; // беда новой звезды — не сразу
    // пепел прошлой звезды в кадре-эталоне падает в комок: новое облако начинается с твоих C, N, O, P («Звёзды» №3)
    for (const g of ashIn) if (Math.hypot(g.x - x, g.y - y) >= ST_CLUMP) {
      const a = Math.random() * TAU, d = ST_CLUMP * Math.sqrt(Math.random()) * .8; g.x = x + Math.cos(a) * d; g.y = y + Math.sin(a) * d; g.vx = g.vy = 0;
    }
    const U = ST_CORE / ST_CLUMP, lump = this.gas.filter(g => Math.hypot(g.x - x, g.y - y) < ST_CLUMP);
    rescale(U, x, y, [this.gas, this.o, this.floats]);
    for (const g of this.gas) g.s = U;
    P.x = x; P.y = y; P.vx = P.vy = 0; this.C = { x, y };
    fxFlash(x, y, 6 * U, [255, 230, 170], 1.2); fxRing(x, y, U, [255, 200, 120], 14 * U, 1.2);
    Sfx.play('ignite');
    const ownHeOf = (/** @type {any} */ g) => +(!!g.own && (g.he || g.li));
    lump.sort((a, b) => +!!b.m - +!!a.m || ownHeOf(b) - ownHeOf(a) || +b.mine - +a.mine || Math.random() - .5); // пепел прошлой звезды — первым
    for (const g of lump) g.core = 1;
    // ядро рождается там, где было облачко, и недра расширяются: k-е от центра уходит на свою долю радиуса (плотный комок не слипается).
    // Комок был жидковат (облако схлопнулось само) — недра всё равно не пустые: добираем до 18 ядер вокруг
    // пепел — весь: срез по ST_NUCN терял его, а пеплом доверху не оставлял ни протона (урок 140)
    const ashN = lump.filter(g => g.m).length, nuc = lump.slice(0, Math.max(Math.round(lerp(ST_NUCN[0], ST_NUCN[1], mu)), ashN + ST_FREE)).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
    /** @type {{ x: number, y: number, vx: number, vy: number, he: boolean, li: boolean, m?: string | null, mine: boolean, own?: boolean, age: number }[]} */
    const slots = nuc.map((g, k) => {
      const dx = g.x - x, dy = g.y - y, d = Math.hypot(dx, dy), an = d > 1e-6 ? Math.atan2(dy, dx) : Math.random() * TAU;
      const push = Math.max(0, ST_CORE * Math.sqrt((k + .5) / nuc.length) - d) * .9; // путь с трением .9 — ровно до места
      return { x: g.x, y: g.y, vx: Math.cos(an) * push, vy: Math.sin(an) * push, he: g.he, li: g.li, m: g.m || null, mine: g.mine, own: !!g.own, age: 0 };
    });
    for (let i = slots.length, n = Math.max(18, ashN + ST_FREE); i < n; i++) {
      const a = Math.random() * TAU, d = ST_CORE * Math.sqrt(Math.random()) * .9;
      slots.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: randn() * .4, vy: randn() * .4, he: false, li: false, mine: false, age: -Math.random() });
    }
    // ⁴He в недрах — ровно доля heP (твоя Y с «Ядер»): гелием становятся прежде всего облачка гелия (и лития — он сгорает в гелий)
    // (доля — среди H и He: пепел C, N, O — сверх них, а не вместо протонов; «Звёзды» №8)
    // твои облачка — сверх Вселенной (автор 02.12: перенос ×2 «сделай настоящим», урок 144): твой гелий весь в недрах, доля heP — о прочих
    const light = slots.filter(q => !q.m), nLight = light.length, nHe0 = Math.round(this.heP * nLight), ownHe = light.filter(q => q.own && (q.he || q.li)).length;
    const nHe = Math.max(nHe0, Math.min(Math.floor(ST_HEMAX * nLight), ownHe + Math.round(this.heP * light.filter(q => !q.own).length)));
    this.ownHe = nHe - nHe0; // сколько твой гелий добавил к доле Вселенной
    const order = slots.map((q, i) => [q.m ? -9 : +(q.he || q.li) + (q.own && (q.he || q.li) ? 1 : 0) + Math.random() * .5, i]).sort((u, v) => v[0] - u[0]);
    const isHe = new Set(order.slice(0, nHe).map(u => u[1]));
    slots.forEach((q, i) => {
      if (q.m) { const [Z, N] = q.m.split(',').map(Number), o = this.mk(Z, N, q.x, q.y, q.vx, q.vy); o.age = q.age; o.mine = true; return; } // пепел прошлой звезды
      const he = isHe.has(i), o = this.mk(he ? 2 : 1, he ? 2 : 0, q.x, q.y, q.vx, q.vy); o.age = q.age; o.mine = q.mine;
      if (q.li) this.float(q.x, q.y - .5, '⁷Li + p → 2 ⁴He', [210, 170, 255], 12); // литий в недрах не живёт: сгорает в гелий
    });
    this.he0 = nLight ? nHe0 / nLight : this.heP; // глубина и подвоз — по Вселенной: твоё — только то, что собрал в комок
    const kind = mu < 1 / 3 ? 'лёгкая, она проживёт долго' : mu > 2 / 3 ? 'тяжёлая, она сгорит быстро' : 'средней массы, она живёт дольше тяжёлой и горячее лёгкой';
    msg(auto ? `Ты не зажёг звезду, и облако сжалось само: зажглась звезда массой ${this.Ms}. Она взорвётся через ${fmtClock(this.life)}` : `Зажглась звезда массой ${this.Ms}: ${kind}. Она взорвётся через ${fmtClock(this.life)}`);
    this.float(x, y - 1.6, `масса ${this.Ms}`, this.col(1), 20);
    // итог «Ядер» — в недрах: сколько в них гелия на старте (мало — углерод позже: ждать, пока водород выгорит в гелий)
    this.float(x, y + 2.2, `${this.Yin !== null ? 'гелий из «Ядер»' : 'гелий облака'}: ${Math.round(this.heP * 100)} %, а в недрах звезды гелия ${Math.round(100 * (nLight ? nHe / nLight : this.heP))} %${this.ownHe > 0 ? ` (твоих ⁴He +${this.ownHe})` : ''}`, [255, 225, 150], 15);
    this.floats[this.floats.length - 1].t = -1.4;
    // тор недр: остальные ядра — по плотности ST_CORE_D за кадром, состав — как в недрах (доля ⁴He — he0)
    const Lc = torL(this), [cw, chh] = halfView(Math.min(zoomFor(this), refZ())), nC = torWant(ST_CORE_D, Lc) - this.o.length, nCHe = Math.round(this.he0 * nC);
    for (let i = 0; i < nC; i++) {
      let px = x, py = y; for (let k = 0; k < 24; k++) { px = x + rnd(-Lc / 2, Lc / 2); py = y + rnd(-Lc / 2, Lc / 2); if (Math.abs(px - x) > cw + 1 || Math.abs(py - y) > chh + 1) break; }
      const he = i < nCHe; this.mk(he ? 2 : 1, he ? 2 : 0, px, py, randn() * .4, randn() * .4).age = 1;
    }
    this.spot({ x, y }, 'Звезда горит', `Тяжёлая звезда горячее, но сгорает быстро, а лёгкая живёт долго.\nЭта звезда взорвётся через ${fmtClock(this.life)}. До взрыва выкуй в её недрах ${ST_GOAL}.`, ST_CLUMP * U * .6); Spot.show(REST_AT, 'Часы звезды', `Полоска показывает, сколько звезде осталось гореть. Когда она кончится, звезда взорвётся.\nУспей накопить ${ST_GOAL} до взрыва.`);
  },

  // ---------- фаза 2: ядро звезды ----------
  tickCore(dt, live) {
    for (const o of this.o) {
      if (o.dead) continue;
      o.age += dt; o.nb -= dt; o.rot += dt * .6;
      if (o.Z === 4 && live && (o.life -= o.held ? dt * .5 : dt) <= 0) { o.held = false; this.beSplit(o, 'бериллий распался'); continue; } // и в руке живёт миг (вдвое дольше — успеть прицелиться)
      if (o.held) continue;
      if (this.doneAt !== null) { const k = Math.exp(-dt * 1.5); o.vx *= k; o.vy *= k; } // выброс сверхновой тормозит и остывает
      else if (o.fly > 0) { if ((o.fly -= dt) <= 0) o.thrown = null; }
      else {
        const j = .55 * Math.sqrt(dt); o.vx += randn() * j; o.vy += randn() * j;
        const k = Math.exp(-dt * .9); o.vx *= k; o.vy *= k;
      }
      o.x += o.vx * dt; o.y += o.vy * dt;
    }
    if (!live) return;
    this.coreTide(dt);
    for (const o of this.o) {
      if (o.dead || !o.thrown) continue;
      for (const q of this.o) {
        if (q === o || q.dead || q.held || q.age < .3) continue;
        if (Math.hypot(q.x - o.x, q.y - o.y) < (o.rad + q.rad) * .8) { this.collide(o, q, Math.hypot(o.vx - q.vx, o.vy - q.vy), o.thrown); break; }
      }
    }
    if (this.doneAt !== null) return;
    // цейтнот: за ST_WARN с до сверхновой — предупреждение (раз), строка внизу краснеет и мигает
    if (!this.warned && this.rest() < ST_WARN) { this.warned = true; this.float(P.x, P.y - 2.5, `звезде осталось ${Math.ceil(this.rest())} с до взрыва`, [255, 140, 110], 16); Sfx.play('fizzle'); }
    // звезда сама жжёт водород: 4p → ⁴He
    if ((this.hT += dt) > (this.hBurn ?? 3.5)) { // тяжёлая звезда жжёт водород быстрее
      const ps = this.o.filter(o => nkey(o) === '1,0' && this.free(o) && o.age > 1 && inRef(o.x, o.y));
      if (ps.length >= 6) {
        this.hT = 0; const p0 = ps[Math.random() * ps.length | 0];
        const four = ps.sort((u, v) => Math.hypot(u.x - p0.x, u.y - p0.y) - Math.hypot(v.x - p0.x, v.y - p0.y)).slice(0, 4);
        const c = centroid(four); four.forEach(p => p.dead = true);
        const he = this.mk(2, 2, c.x, c.y); he.age = .6;
        fxRing(c.x, c.y, .3, [255, 240, 180], 1.8, .6); this.float(c.x, c.y, '4p → ⁴He', [255, 230, 170], 12);
        if (onScreen(...W2S(c.x, c.y), 0) && this.sl.shots > 0) this.spot(Object.assign(he, { calm: true }), 'Звезда жжёт водород', 'Звезда сама сжигает водород: четыре протона слились в ядро гелия ⁴He.\nПоэтому со временем гелия в недрах становится больше, и делать из него углерод легче, а протонов становится меньше.');
      }
    }
    // гелий изредка слипается в ⁸Be сам — лови его (после того как первый ⁸Be ты слепил сам: первый раз — руками)
    const hot = this.hefT > 0 ? ST_FLASH_K : 1; // после гелиевой вспышки тройная альфа чаще
    if (this.seen.has('4,4') && (this.beT -= dt * hot) <= 0) {
      this.beT = lerp(ST_BE[0], ST_BE[1], this.mu ?? .5);
      const al = this.o.filter(o => nkey(o) === '2,2' && this.free(o) && o.age > 1 && inRef(o.x, o.y));
      if (al.length >= 4 && this.cnt('4,4') < 2 + +(hot > 1)) {
        let best = null, bd = 3.2;
        for (let i = 0; i < al.length; i++) for (let j = i + 1; j < al.length; j++) { const d = Math.hypot(al[i].x - al[j].x, al[i].y - al[j].y); if (d < bd) { bd = d; best = [al[i], al[j]]; } }
        // скорость — внутри окна слияния (барьер растёт вместе с N_SPD); сообщение — только если ⁸Be правда родился
        if (best && this.collide(best[0], best[1], lerp(this.vBar(best[0], best[1]), this.vMax(best[0], best[1]), .3), null) && !this.learn.be) { this.learn.be = true; tipMsg('stars:be', 'бериллий живёт совсем недолго: успей бросить в него ещё один гелий, и получится углерод'); }
      }
    }
    this.autoFuse(dt);
  },
  // «Звёздный синтез»: звезда бросает сама — туда, чего не хватает к сверхновой
  autoFuse(dt) {
    if (!this.rs.syn || Uni.off(this, 'syn') || (this.autoCd -= dt * (this.hefT > 0 ? ST_FLASH_K : 1)) > 0) return;
    this.autoCd = lerp(ST_3A[0], ST_3A[1], this.mu ?? .5); // в прохладных недрах тройная альфа идёт реже
    // туда, чего не хватает: углерода хватает на цель и на недостающие O и N — закон ждёт. Иначе при цели 5, 5, 3 он
    // засыпал недра углеродом (до 20 ¹²C), кадр недр полон, и конвекция не подносила протонов азоту
    if (this.cnt('6,6') >= this.cWant()) return;
    // закон куёт только углерод (тройная альфа: ⁸Be + ⁴He); кислород и азот — твоими бросками. Раньше он ковал и их —
    // после трёх бросков и закона уровень доходил до сверхновой сам, а лучшей игрой было убрать руки (разбор ревью)
    const want = [['4,4', '2,2', 5]];
    const f = this.o.filter(o => this.free(o) && o.age > .8 && inRef(o.x, o.y, -1));
    let best = null, bs = -Infinity;
    for (const [tk, bk, w] of want) for (const tg of f) {
      if (nkey(tg) !== tk) continue;
      for (const b of f) { if (nkey(b) !== bk) continue; const d = Math.hypot(b.x - tg.x, b.y - tg.y); if (d < 8 && w * 3 - d > bs) { bs = w * 3 - d; best = [b, tg, d]; } }
    }
    if (!best) return;
    const [a, b, d] = best, v = lerp(this.vBar(a, b), this.vMax(a, b), .4), t = d / v;
    const tx = b.x + b.vx * t - a.x, ty = b.y + b.vy * t - a.y, L = Math.hypot(tx, ty) || 1;
    a.vx = b.vx + tx / L * v; a.vy = b.vy + ty / L * v; a.fly = t + .5; a.thrown = 'auto';
  },

  // недра — тор: конвекция подносит p и ⁴He из глубины недр (далёкое за кадром — к краю кадра) — того, чего вокруг
  // меньше; ничего не рождается и не растворяется. Остаток облака позади гаснет: ты уже внутри звезды
  coreTide(dt) {
    for (const g of this.gas) if (farOff(g)) g.dead = true;
    if (this.doneAt !== null) return;
    // глубина горит так же, как недра у тебя: доля ⁴He за кадром догоняет heCore() (водород выгорает в гелий и там)
    if ((this.deepT -= dt) <= 0) {
      this.deepT = .5;
      const far = this.o.filter(o => !o.dead && this.free(o) && !inView(o.x, o.y, 2) && !inRef(o.x, o.y, 2) && (nkey(o) === '1,0' || nkey(o) === '2,2'));
      const ps = far.filter(o => o.Z === 1);
      for (let n = far.length - ps.length, want = Math.round(far.length * this.heCore()); n < want && ps.length; n++) {
        const p = ps.splice(Math.random() * ps.length | 0, 1)[0]; p.dead = true; this.mk(2, 2, p.x, p.y, p.vx, p.vy).age = 1;
      }
    }
    // по кадру-эталону, как ковка (335, 348, 368): зум только для глаз (REVIEW_FABLE_5, «Звёзды» №1)
    const vis = this.o.filter(o => !o.dead && inRef(o.x, o.y, 1));
    const cv = this.ups.has('conv') ? ST_CONV : 1; // «Конвекция»: чаще и полнее
    if (vis.length < popWant(ST_CORE_D, ST_CORE_CAP, refZ()) * cv && Math.random() < dt * 4 * cv) {
      // подносит то, чего вокруг меньше, чем в составе недр (доля ⁴He — heCore(): с Y «Ядер» и растёт, пока горит водород)
      const nP = vis.filter(o => nkey(o) === '1,0').length, nA = vis.filter(o => nkey(o) === '2,2').length, hs = this.heCore();
      const he = nA + nP ? nA < (nA + nP + 1) * hs : Math.random() < hs;
      // из глубины — p или ⁴He; глубина горит так же: нужен ⁴He, а там протон — он уже выгорел в гелий
      const o = torFeed(this.o, q => (nkey(q) === '1,0' || nkey(q) === '2,2') && this.free(q), 1, rnd(1.2, 2.2), refZ()); // край эталона; при отдалении он виден, тело проявляется (age 0)
      if (o && (o.Z === 2) !== he) { o.dead = true; this.mk(he ? 2 : 1, he ? 2 : 0, o.x, o.y, o.vx, o.vy).age = 0; } else if (o) o.age = 0;
    }
  },

  update(dt, act) {
    const live = act && G.started;
    this.t += dt;
    if (live) {
      this.banner += dt; P.vx = P.vy = 0;
      if (this.doneAt === null && !G.prev) { this.clock += dt; if (this.ignAt !== null && this.frozen()) this.frz += dt; } // на проверке часы звезды стоят
    }
    if (live && !this.yShown && !G.prev) { // итог «Ядер» — в облаке: сколько в нём гелия (подольше обычного всплывающего)
      const y = Math.round(/** @type {number} */ (this.Yin) * 100), cut = y > Math.round(this.heP * 100);
      this.yShown = true; this.float(P.x, P.y + 2.5, `${this.ownGas ? `твои ядра ×${CARRY_K.stars} · ` : ''}гелий из «Ядер»: ${y} %${cut ? `, в облаке оставлено ${Math.round(this.heP * 100)} %, потому что без водорода не сделать азот` : ''}`, [255, 225, 150], 16); this.floats[this.floats.length - 1].t = -1.4;
    }
    // твои ядра — облачка в золотом кольце: понятие, стоп-кадр на ближайшем гелиевом (урок 144)
    if (live && this.phase === 'gas' && this.ownGas && this.yShown && this.clock > 2 && !Spot.had('Твои ядра')) {
      const own = this.gas.filter(g => g.own && (g.he || g.li) && inView(g.x, g.y, -1)).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0];
      if (own) this.spot(own, 'Твои ядра', `Облачка в золотом кольце выросли из ядер, которые ты сделал на уровне «Ядра»: каждое твоё ядро стало ${CARRY_K.stars} облачками.\nСобери их в комок, и твой гелий войдёт в звезду сверх гелия Вселенной. Чем больше в звезде гелия, тем раньше пойдут новые ядра.`, ST_NEAR);
    }
    for (const f of this.floats) f.t += dt;
    this.floats = this.floats.filter(f => f.t < 1.6);
    for (const c of this.cl) c.t += dt;
    if (this.phase === 'gas') { if (act) this.tickGas(dt, live); }
    else {
      if (live && this.doneAt === null) this.sl.update();
      for (const g of this.gas) { // остаток облака; газ комка растворяется в свечении недр
        g.x += g.vx * dt; g.y += g.vy * dt; g.age += dt; g.s += (1 - g.s) * Math.min(1, dt * .8);
        if (g.core && (g.core -= dt * .9) <= 0) g.dead = true;
      }
      this.gas = this.gas.filter(g => !g.dead);
      this.tickCore(dt, act);
    }
    if (live && this.phase === 'core') this.tickThreat(dt);
    this.o = this.o.filter(o => !o.dead);
    if (!live) return;
    if (!G.prev) { this.tickChapter(); this.tickExam(dt); }
    if (this.readyAt === null && this.ready()) this.readyAt = this.age();
    if (this.doneAt === null) this.tickStars(false);
    // цель взята — звезда горит дальше, взрывает игрок («Сверхновая», blast); срок вышел — взрыв сам: без цели — без бонуса уровня
    if (this.doneAt === null && this.rest() <= 0) { this.failed = !this.ready(); this.supernova(); }
    if (this.boom > 0) this.boom -= dt;
    if (this.endCd > 0 && (this.endCd -= dt) <= 0 && !this.advanced) {
      if (this.exShow) { const f = this.exShow; this.exShow = null; f(); this.endCd = .3; return; } // итог «Сверхновой» — когда выброс разлетелся, до перехода
      if (this.failed && !this.lastStar()) this.reborn(); else { this.advanced = true; advance(); } // атомам — эти же ядра, там, куда их вынесло; не успел — новая звезда
    }
  },
  // Сверхновая: недра разлетаются от тебя — дальнее быстрее (как растёт шар), выброс тормозит и остывает;
  // камера отъезжает вместе с ним к масштабу атомов
  /** @param {boolean} [hand] взорвал игрок («Взорвать звезду») */
  supernova(hand = false) {
    this.st.oc = this.cnt('8,8') > this.cnt('6,6'); // ★ «кислорода больше» — на миг сверхновой, не посреди уровня
    const NR = this.exRun && this.exRun.k === 'nova' ? this.exRun : null, extra = this.extra(), early = this.early = hand ? Math.max(0, Math.floor(this.rest())) : 0;
    if (NR && this.failed) { this.exRun = null; this.exCh = 0; } // цель не держится — проверка не засчитана, у новой звезды снова
    this.doneAt = this.clock; this.endCd = ST_BOOM; this.boom = ST_BOOM; this.sl.held = null;
    const cx = P.x, cy = P.y, R = viewRadius();
    this.C = { x: cx, y: cy };
    // выброс — то, что вокруг тебя (кадр с запасом); недра тора дальше — не твоя история: атомам и следующему облаку не идут
    for (const o of this.o) if (!o.mine && !inView(o.x, o.y, 2) && !inRef(o.x, o.y, 2)) o.dead = true;
    this.o = this.o.filter(o => !o.dead);
    for (const o of this.o) {
      o.held = false; o.fly = 0; o.thrown = null;
      const dx = o.x - cx, dy = o.y - cy, d = Math.hypot(dx, dy) || 1, v = 1.5 + 5 * Math.min(1.4, d / R * 1.6) + rnd(-.5, .5);
      o.vx = dx / d * v; o.vy = dy / d * v;
    }
    fxFlash(cx, cy, 10, [255, 250, 230], 1.6); fxRing(cx, cy, 2, [255, 220, 160], 30, 2);
    Sfx.play('overheat'); Sfx.play('segment');
    if (this.failed && !this.lastStar()) { this.offKeep = new Set(this.uniOff); msg(`Звезда взорвалась, не успев выковать ${ST_GOAL}. Из её пепла соберётся облако новой звезды`); return; }
    if (this.failed) { // последняя звезда — уровень кончился без цели: ядра — атомам, чего нет — принесёт пыль
      this.tickStars(true);
      msg(`Звезда ${this.starN + 1} взорвалась, не успев выковать ${ST_GOAL}, и звёзд больше нет. Недостающие ядра позже принесут взрывы других звёзд`);
      return;
    }
    this.tickStars(true);
    if (!this.starN && !this.cheated) { this.first = true; addScore(ST_FIRST); this.float(P.x, P.y + 2.6, `с первой звезды: +${ST_FIRST} очков`, GOLD, 18); }
    if (early > 0) { addScore(early * ST_NOVA_PTS); this.float(P.x, P.y - 2.6, `взорвана за ${early} с до срока: +${early * ST_NOVA_PTS} очков`, GOLD, 17); }
    if (NR) { NR.s = extra; NR.n = early; Exam.end(this, this.exSpec('nova')); }
    msg(hand ? 'Ты взорвал звезду: это сверхновая! Выкованные ядра летят по Вселенной' : 'Миллионы лет спустя звезда догорела и взорвалась: это сверхновая! Выкованные ядра летят по Вселенной');
  },
  // «Взорвать звезду» (проверка «Сверхновая», З2): цель держится — взрыв сейчас; за каждую секунду до срока ST_NOVA_PTS очков
  blast() {
    if (this.phase !== 'core' || this.doneAt !== null || !this.ready()) return false;
    this.failed = false; this.supernova(true); return true;
  },
  // ядер цели сверх ST_NEED и серы — запас, который уйдёт в «Атомы»
  extra() { return Object.entries(ST_NEED).reduce((a, [k, m]) => a + Math.max(0, this.cnt(k) - m), 0) + this.cnt('16,16'); },
  // цель звезды взята: всё, что раньше зажигало сверхновую само (C, O, N, закон, P, запас) — теперь взрывает игрок
  ready() {
    const s = this.seen; return this.phase === 'core' && s.has('6,6') && s.has('8,8') && s.has('7,7') && this.rs.syn > 0 && s.has('15,16') && Object.keys(ST_NEED).every(k => this.cnt(k) >= ST_NEED[k]);
  },
  // Не успел: выброс сверхновой — облако следующей звезды. Мир сжимается обратно к масштабу облака (на экране — без скачка),
  // ядра выброса — облачка газа там же: ⁴He — гелием, водород — водородом, ¹²C, ¹³C, ¹⁴N, ¹⁶O — пеплом (зелёные: во второй
  // звезде они снова ядра недр — цель ближе). Пепел богаче гелием: доля в облаке — между прежней и гелием недр.
  // Знания (открытые ядра, закон, выключенный закон — выключен) остаются; срок и масса — заново для новой звезды,
  // ★ — на весь уровень (решённые не переигрываются, «за 0:15» — о первой звезде)
  reborn() {
    const U = ST_CORE / ST_CLUMP, he = Math.min(ST_HEMAX, (this.heP + this.heCore()) / 2);
    rescale(1 / U, P.x, P.y, [this.gas, this.o, this.floats]);
    for (const g of this.gas) { g.s = 1; g.core = 0; }
    for (const o of this.o) {
      if (o.dead) continue;
      const k = nkey(o), m = ST_NUC.includes(k) ? k : null;
      this.gas.push({ x: o.x, y: o.y, vx: o.vx * .3, vy: o.vy * .3, he: o.Z >= 2, li: false, m, age: 1, s: 1, mine: true, src: null });
    }
    for (const o of this.o) o.dead = true; // стоп-кадр в очереди Spot не ждёт ядро прежней звезды (урок 127)
    this.o = []; this.phase = 'gas'; this.doneAt = null; this.endCd = -1; this.boom = 0; this.failed = false;
    this.ignAt = null; this.ignT = null; this.he0 = null; this.warned = false; this.well = null; this.blown = false; this.near = 0; this.overT = 0; this.blowT = 0;
    this.Ms = null; this.mu = .5; this.hT = 0; this.beT = 2; this.deepT = 0; this.autoCd = 1; this.heP = he; this.gasAt = this.clock; this.starN++;
    this.frz = 0; this.readyAt = null; this.thPre = 0; this.wave = null; this.hefT = 0; this.windFx = 0;
    this.riv = null; this.rivDone = false; // у нового облака — своя соседка
    this.C = { x: P.x, y: P.y }; Sfx.play('segment');
    this.gasFill(cam.z); // облако новой звезды — снова весь тор (выброс и газ вокруг), за кадром
    if (this.offKeep) { this.uniOff = this.offKeep; this.offKeep = null; } // выключенный закон — выключен и у новой звезды («Звёзды» №9)
    if (!this.lastStar()) msg(`Звезда ${this.starN + 1}. Собери облако из пепла прошлой звезды: в нём её ${ST_GOAL} и гелий ${Math.round(he * 100)} %`);
    Spot.show({ x: P.x, y: P.y }, 'Новая звезда из пепла', `Прошлая звезда взорвалась, и из её остатков собирается новое облако. Зелёные облачка в нём называются пеплом: это ${ST_GOAL}, выкованные прошлой звездой.\nСобери облако снова, и в новой звезде пепел опять станет ядрами. Перебор массы развеет пепел.`, ST_NEAR * 2);
    if (this.lastStar()) { // предел кругов — новое понятие: стоп-кадр
      msg(`Звезда ${this.starN + 1} последняя: если она взорвётся без ${ST_GOAL}, уровень кончится без бонуса`);
      Spot.show({ x: P.x, y: P.y }, 'Последняя звезда', `Звёзд всего ${ST_TRIES}, и эта последняя. Если она взорвётся без ${ST_GOAL}, уровень кончится без бонуса.\nТогда недостающие ядра позже принесут взрывы других звёзд.`, ST_NEAR * 2);
    }
  },
  // эта звезда — последняя попытка (ST_TRIES)
  lastStar() { return this.starN >= ST_TRIES - 1; },

  // доля ⁴He в недрах: на старте — Y с «Ядер», дальше водород выгорает в гелий (тяжёлая — быстрее)
  heCore() {
    if (this.ignAt === null) return this.heP;
    const h0 = this.he0 ?? this.heP, t = Math.max(0, this.clock - this.ignAt);
    return h0 >= ST_HEMAX ? h0 : ST_HEMAX - (ST_HEMAX - h0) * Math.exp(-t / (this.hTau || ST_HTAU[0]));
  },
  // сколько звезде осталось до сверхновой (тяжёлая сгорает быстрее)
  rest() { return this.ignAt === null ? Infinity : this.ignAt + this.life + this.frz - this.clock; },
  // сколько звезда горит, без часов проверок (★ «быстрее»)
  age() { return this.ignAt === null ? 0 : this.clock - this.ignAt - this.frz; },
  // часы звезды стоят: глава сделана и впереди её проверка (свободная игра, экран, отсчёт, сама проверка) — кроме «Сверхновой»,
  // где срок звезды и есть время проверки
  frozen() {
    const cur = this.steps0().find(s => !s.d);
    return !!cur && !!cur.ch && this.examCh(cur.ch) && !(this.exRun && this.exRun.k === 'nova') && !(cur.ch === 3.5 && !this.ready());
  },
  // цвет звезды по массе: лёгкая — оранжевая, тяжёлая — голубовато-белая (k: 0 — свечение недр, 1 — яркое)
  /** @param {number} [k] @param {number} [mu] */
  col(k = 0, mu) { const m = mu ?? this.mu ?? .5; return k ? mixc([255, 205, 130], [200, 220, 255], m) : mixc([255, 150, 70], [140, 170, 255], m); },

  // ---------- главы и проверки (как у уровней 1–3: общие chapCine, chapPraise, поток проверки core.js Exam) ----------
  // глава — первого несделанного шага; всё сделано — последняя
  chapOf() { const cur = this.steps0().find(s => !s.d); return cur && cur.ch || ST_CHN + .5; },
  /** глава-проверка: перед ней свободная игра и экран «Проверка» @param {number} ch */
  examCh(ch) { return !!ST_CH[ch] && !!ST_CH[ch].exam; },
  // Глава приходит по сделанному шагу: похвала, мир живёт BEAT_T с (перед проверкой — EX_FREE с свободной игры), потом лента-пауза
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
    if (ch === 2) { this.ownAt = this.clock; this.gasAt = this.clock; } // своя звезда: часы облака и ★ «за 0:15» — с ленты главы 2
    if (ch === 3) this.thT = 3; // беда звезды — вскоре после ленты, пока игрок ещё не занят делом главы
  },
  // спокойный момент для понятий «по случаю» (Spot с calm): между главами, ST_CALM с после ленты главы или зажигания (урок 192)
  calm() { return this.chPend || G.T - this.chapAt < ST_CALM || G.T - (this.calmAt ?? -99) < ST_CALM; },
  // проверка главы сейчас: её лента показана, её шаг текущий и фаза та (облако — «Коллапс», недра — остальные); иначе 0
  exNow() {
    const C = ST_CH[this.chap]; if (!C || !C.k || this.exRes[C.k] !== undefined) return 0;
    const cur = this.steps0().find(s => !s.d); if (!cur || cur.ch !== this.chap) return 0;
    return (C.k === 'col' ? this.phase === 'gas' : this.phase === 'core' && this.doneAt === null) ? this.chap : 0;
  },
  /** @param {number} dt */
  tickExam(dt) { const R = this.exRun, ch = R ? R.ch : this.exNow(), C = ST_CH[ch]; Exam.tick(this, dt, ch, C && C.k ? this.exSpec(C.k) : null); },
  // что считается и как идёт проверка — всё остальное (отсчёт, плашка, рекорд, экран итога) у core.js Exam
  /** @param {string} k @returns {ExamSpec} */
  exSpec(k) {
    if (k === 'col') return { k, n: 'Коллапс', lb: 's.col', T: ST_COL_T,
      start: R => { R.cd = ST_COL_CD; const at = this.clump(); if (at) this.spot(at, 'Кучки газа', 'В облаке появляются кучки газа. Одной кучки хватает только на половину звезды, поэтому сгреби две кучки в один комок и отпусти его в золотой полосе.\nЗвезда из середины полосы считается за две.', 2.2); },
      tick: (dt, R) => { if ((R.cd -= dt) <= 0 && R.t < ST_COL_T - 2) { R.cd = ST_COL_CD; this.clump(); } },
      hud: R => [`звёзд ${R.n}`, `счёт ${R.s}`], pay: R => R.s * ST_COL_PAY,
      sum: (R, pay) => `звёзд ${R.n}, из середины полосы ${R.m}: счёт ${R.s}, +${pay} ✦` };
    if (k === 'be') return { k, n: 'Бериллий', lb: 's.be', T: ST_BEX_T,
      start: R => { R.cd = 0; this.beFeed(0, R); Spot.show({ x: P.x, y: P.y }, 'Комбо', `Делай углерод подряд, не дольше ${ST_BEX_GAP} с между двумя, и набирается комбо: каждые два углерода подряд поднимают цену следующего на одно очко, до ${ST_BEX_MUL}.\nЕсли разобьёшь бериллий слишком сильным броском, комбо начнётся заново.`, 2.5, () => !!this.exRun); },
      tick: (dt, R) => this.beFeed(dt, R),
      hud: R => [`¹²C ${R.n}`, `комбо ×${Exam.mul(R, ST_BEX_GAP, ST_BEX_STEP, ST_BEX_MUL)}`, `счёт ${R.s}`], pay: R => R.s,
      sum: (R, pay) => `углерод из бериллия ${R.n}, подряд до ${R.best}: счёт ${R.s}, +${pay} ✦` };
    return { k, n: 'Сверхновая', lb: 's.nova', T: null, hold: true, left: () => Math.max(0, this.rest()),
      start: () => Spot.show({ x: 0, y: 0, sel: '#shop button[data-k="boom"]' }, 'Взорвать звезду', `Цель звезды выполнена, а звезда ещё горит. Все ядра сверх цели перейдут на уровень «Атомы».\nВзорви звезду этой кнопкой, когда решишь: за каждую секунду, оставшуюся до срока, ты получишь ${ST_NOVA_PTS} очков.`, 0, () => !!this.exRun && this.doneAt === null),
      over: () => this.doneAt !== null,
      hud: () => [`сверх цели ${this.extra()}`, this.ready() ? 'можно взрывать' : 'цель не держится'],
      sum: R => `сверх цели ${R.s} ${R.s % 10 === 1 && R.s % 100 !== 11 ? 'ядро ушло' : 'ядер ушли'} в «Атомы»` + (R.n > 0 ? `. Взорвана за ${R.n} с до срока: +${R.n * ST_NOVA_PTS} очков` : '. Срок кончился, звезда взорвалась сама') };
  },
  // «Бериллий»: ⁸Be рождается в кадре часто (из двух ⁴He кадра, нет их — из глубины), гелия для бросков не меньше ST_BEX_HE
  /** @param {number} dt @param {ExamRun} R */
  beFeed(dt, R) {
    if ((R.cd -= dt) > 0) return; R.cd = ST_BEX_CD;
    const inF = (/** @type {any} */ o) => !o.dead && this.free(o) && inRef(o.x, o.y, -1);
    if (this.o.filter(o => inF(o) && o.Z === 4).length < ST_BEX_MAX) {
      const al = this.o.filter(o => inF(o) && nkey(o) === '2,2' && o.age > .5);
      let best = null, bd = 4;
      for (let i = 0; i < al.length; i++) for (let j = i + 1; j < al.length; j++) { const d = Math.hypot(al[i].x - al[j].x, al[i].y - al[j].y); if (d < bd) { bd = d; best = [al[i], al[j]]; } }
      const use = !!best && al.length > ST_BEX_HE, [rw, rh] = halfView(refZ()); // гелия мало — бериллий из глубины, гелий кадра цел для бросков
      const at = use && best ? { x: (best[0].x + best[1].x) / 2, y: (best[0].y + best[1].y) / 2 } : { x: cam.x + rnd(-rw, rw) * .7, y: cam.y + rnd(-rh, rh) * .7 };
      if (use && best) for (const q of best) q.dead = true;
      const be = this.mk(4, 4, at.x, at.y, randn() * .3, randn() * .3); be.age = .6; be.nb = .8; be.life = this.beLife();
      fxRing(at.x, at.y, .2, [255, 200, 150], 1.4, .5);
    }
    if (this.o.filter(o => inF(o) && nkey(o) === '2,2').length < ST_BEX_HE) {
      const o = torFeed(this.o, q => nkey(q) === '2,2' && this.free(q), 1, rnd(1.2, 2.2), refZ());
      if (o) o.age = 0; else { const r = rimPos(1, refZ()), q = this.mk(2, 2, r.x, r.y, r.nx * 1.8, r.ny * 1.8); q.age = 0; }
    }
  },
  /** углерод рукой из ⁸Be на «Бериллии»: комбо @param {{ x: number, y: number }} o */
  exHit(o) {
    const R = this.exRun; if (!R || R.k !== 'be') return;
    const m = Exam.hit(R, ST_BEX_GAP, ST_BEX_STEP, ST_BEX_MUL);
    this.float(o.x, o.y - 1, m > 1 ? `+${m} · комбо ×${m}` : '+1', m > 1 ? GOLD : [255, 236, 170], 14 + 2 * m);
    if (m > 1) { fxRing(o.x, o.y, .4, GOLD, 2.2, .5); Sfx.play('star'); }
  },
  /** рука разбила ⁸Be на «Бериллии»: комбо с начала @param {{ x: number, y: number }} o */
  exMiss(o) { const R = this.exRun; if (!R || R.k !== 'be' || !R.c) return; Exam.miss(R); this.float(o.x, o.y - 1.2, 'комбо с начала', [255, 150, 120], 14); },

  // ---------- угроза по массе (с главы 3, З3) ----------
  // тяжелее середины — звёздный ветер, легче — гелиевая вспышка; не на проверке и не на её отсчёте (кроме «Сверхновой»:
  // ожидание и должно стоить риска)
  windy() { return (this.mu ?? .5) >= .5; },
  threatOn() { return this.phase === 'core' && this.doneAt === null && this.chap >= 3 && !(this.exRun && this.exRun.k !== 'nova') && !Exam.counting(this); },
  thInt() { const m = this.mu ?? .5; return (this.windy() ? lerp(ST_WIND_T[0], ST_WIND_T[1], (m - .5) * 2) : lerp(ST_FLASH_T[0], ST_FLASH_T[1], (.5 - m) * 2)) * (this.ups.has('quiet') ? ST_QUIET : 1); },
  /** @param {number} dt */
  tickThreat(dt) {
    if (this.hefT > 0) this.hefT -= dt;
    if (this.windFx > 0) this.windFx -= dt;
    this.tickWave(dt);
    // сдутое ветром вылетело из кадра — пропало (тяжёлые ядра — с подписью)
    let left = false;
    for (const o of this.o) if (o.wind > 0) {
      o.wind -= dt; left = true;
      if (!o.dead && !o.held && !inRef(o.x, o.y, .5)) { o.dead = true; if (o.Z >= 6) (this.lostL ||= []).push(NUC_NAME[nkey(o)] ? NUC_NAME[nkey(o)][0] : nsym(nkey(o))); }
    }
    if (!left && this.lostL && this.lostL.length) {
      const L = this.lostL; this.lostL = []; this.lostW += L.length;
      const by = [...new Set(L)].map(t => { const n = L.filter(x => x === t).length; return n > 1 ? `${t} ×${n}` : t; }).join(' · ');
      this.float(P.x, P.y - 2.2, `ветер унёс: ${by}`, [255, 150, 120], 16); Sfx.play('fizzle');
    }
    if (!this.threatOn()) { if (this.thPre > 0 && this.doneAt !== null) this.thPre = 0; return; }
    const wind = this.windy(), name = wind ? 'Звёздный ветер' : 'Гелиевая вспышка';
    if (this.thPre > 0) {
      if (!Spot.had(name)) { this.thSpot(wind, name); return; } // понятие — пауза: до стоп-кадра беда ждёт
      if ((this.thPre -= dt) <= 0) { this.thPre = 0; this.thT = this.thInt(); if (wind) this.gust(); else this.flash(); }
      return;
    }
    if ((this.thT -= dt) <= 0) { this.thPre = ST_PRE; Sfx.play('fizzle'); }
  },
  /** первая беда — стоп-кадр с объяснением @param {boolean} wind @param {string} name */
  thSpot(wind, name) {
    const [rw, rh] = halfView(refZ()), r = Math.min(rw, rh);
    if (wind) this.spot({ x: cam.x, y: cam.y }, name, `Тяжёлая звезда дует звёздным ветром. Раз в ${Math.round(this.thInt())} с ветер сдувает ядра с края кадра наружу, и всё, что вылетело из кадра, пропадает.\nПеред порывом появится предупреждение: бросай нужные ядра раньше, пока их не унесло.`, r);
    else this.spot({ x: cam.x, y: cam.y }, name, `В лёгкой звезде гелий иногда загорается весь разом, и по недрам проходит волна. Волна разбивает бериллий ⁸Be.\nЗато следующие ${ST_FLASH_W} с звезда делает бериллий и углерод вдвое чаще.`, r * .6);
  },
  // звёздный ветер: ядра дальше ST_WIND_R края кадра-эталона от его середины получают толчок наружу (у края — ST_WIND_V)
  gust() {
    const [rw, rh] = halfView(refZ());
    for (const o of this.o) {
      if (o.dead || o.held) continue;
      const dx = o.x - cam.x, dy = o.y - cam.y, q = Math.max(Math.abs(dx) / rw, Math.abs(dy) / rh);
      if (q < ST_WIND_R || q > 1.2) continue;
      const d = Math.hypot(dx, dy) || 1, v = ST_WIND_V * (q - ST_WIND_R) / (1 - ST_WIND_R) + .4;
      o.vx += dx / d * v; o.vy += dy / d * v; o.wind = 1.8;
    }
    this.windFx = 1; Sfx.play('fizzle');
    fxRing(cam.x, cam.y, Math.min(rw, rh) * ST_WIND_R, [170, 220, 255], Math.max(rw, rh) * 1.3, .9);
  },
  // гелиевая вспышка: волна от середины кадра рвёт ⁸Be, прошла — окно ST_FLASH_W с, тройная альфа ×ST_FLASH_K
  flash() { this.wave = { x: cam.x, y: cam.y, r: 0 }; Sfx.play('ignite'); fxFlash(cam.x, cam.y, 4, [255, 225, 150], .7); },
  /** @param {number} dt */
  tickWave(dt) {
    const W = this.wave; if (!W) return;
    const r0 = W.r; W.r += ST_FLASH_V * dt;
    for (const o of this.o) if (!o.dead && !o.held && o.Z === 4) { const d = Math.hypot(o.x - W.x, o.y - W.y); if (d >= r0 - .4 && d < W.r + .4) this.beSplit(o, 'вспышка разбила ⁸Be'); }
    const [rw, rh] = halfView(refZ());
    if (W.r > Math.hypot(rw, rh)) { this.wave = null; this.hefT = ST_FLASH_W; this.float(P.x, P.y - 2, `после вспышки ${ST_FLASH_W} с бериллий и углерод рождаются в ${ST_FLASH_K} раза чаще`, [255, 225, 150], 16); }
  },

  // ---------- исследование ----------
  bal() { return Math.floor(this.kn - this.spent); },
  // закон — после первого своего ¹²C; «Взорвать звезду» — на проверке «Сверхновая», пока цель держится (З2)
  shopItems() {
    if (this.phase !== 'core' || this.doneAt !== null) return [];
    const L = [];
    if (this.seen.has('6,6') && !this.rs.syn) L.push({ k: 'syn', ic: '✺', name: 'Звёздный синтез', about: 'звезда куёт углерод', c: ST_COST, pm: UNI_LVL });
    if (this.exRun && this.exRun.k === 'nova' && this.ready()) L.push({ k: 'boom', ic: '✸', name: 'Взорвать звезду', about: 'сверхновая сейчас', c: 0, now: true }); // сразу: каждая секунда — очки (урок 275)
    return L.concat(Shop3.items(this, ST_SH3)); // и «одно из трёх» в главах 2 и 3 (З5)
  },
  keyOf() { return this.shopItems().length ? 1 : null; },
  buy(i) {
    const it = this.shopItems()[i];
    if (!it || !G.started || G.paused) return;
    if (it.k === 'boom') { this.blast(); return; }
    if (this.bal() < it.c) { this.float(P.x, P.y - 1.5, `нужно ${it.c} ✦`, [255, 150, 130], 13); Sfx.play('fizzle'); noFunds({ x: P.x, y: P.y }, it.c, this.bal()); return; }
    if (it.up) { Shop3.pick(this, ST_SH3, it); return; }
    this.spent += it.c; this.rs.syn = 1; this.autoCd = .4; Sfx.play('upgrade'); Uni.learn(this, 'syn', '✺', 'Звёздный синтез', UNI_LVL);
    fxRing(P.x, P.y, 1, GOLD, viewRadius() * .8, 1.4); this.float(P.x, P.y - 1.5, '✺ Звёздный синтез', GOLD, 16);
    this.spot({ x: P.x, y: P.y }, 'Звёздный синтез', 'Теперь звезда сама делает углерод из бериллия и гелия.\nКислород, азот и фосфор по-прежнему делаешь ты.', 2);
  },
  renderShop(el) { Shop3.render(this, el, ST_SH3); }, // кнопки как у «Ядер» и «одно из трёх» (core.js Shop3)

  // ---------- задание ----------
  // глава сделана, впереди проверка, а её экран ещё не показан: шаг «Задание выполнено» (core.js Exam.free, урок 228)
  steps() { return Exam.free(this, this.steps0(), ch => ST_CH[ch].n); },
  // Шаги по главам (ch): 1 облако, 1.5 «Коллапс», 2 своя звезда и тройная альфа, 2.5 «Бериллий», 3 азот, закон, фосфор и запас,
  // 3.5 «Сверхновая» — взрывает игрок
  steps0() {
    const s = this.seen, X = this.exRes, core = this.phase === 'core', gasP = core ? 100 : Math.min(100, Math.round((this.near || 0) / this.lo * 100));
    const n = (/** @type {string} */ k) => this.cnt(k), bi = this.shopItems().findIndex(it => it.k === 'boom');
    return [
      { t: 'Зажечь звезду', h: 'зажми и веди, и газ соберётся в комок там, где ты держишь. Отпусти, когда дуга дойдёт до золотой полосы, и комок вспыхнет звездой', p: [this.lit1 ? 100 : gasP, 100], s: 'звезда зажглась', d: this.lit1, ch: 1 },
      { t: `Коллапс: зажечь как можно больше звёзд за ${ST_COL_T} с`, h: 'сгребай кучки газа в комок и отпускай его, когда дуга в золотой полосе. Звезда из середины полосы считается за две', s: `«Коллапс»: счёт ${X.col ?? 0}`, d: X.col !== undefined, ch: 1.5, wait: true },
      { t: 'Зажечь свою звезду', h: this.riv ? 'рядом растёт соседняя звезда и сгребает газ к себе. Зажги свою раньше неё или зажми рядом с соседкой: твоя гравитация отнимет у неё газ' : 'собери комок и отпусти его в золотой полосе. Чем дальше по полосе, тем тяжелее звезда: тяжёлая горячее, но сгорает быстрее, лёгкая живёт дольше. Когда звезда зажжётся, ты нырнёшь в её недра', p: [gasP, 100], s: 'звезда горит', d: core, ch: 2 },
      { t: 'Сделать углерод', h: `зажми гелий ⁴He, оттяни и отпусти в другой гелий, и они сольются в бериллий ⁸Be. Бериллий быстро распадается, поэтому сразу брось в него ещё один гелий, и получится углерод ¹²C${core && this.heCore() < .2 ? '. Гелия пока мало: звезда сжигает водород в гелий, подожди немного' : ''}`, items: [['⁸Be', s.has('4,4')], ['¹²C', s.has('6,6')]], s: 'углерод', d: s.has('6,6'), ch: 2 },
      { t: 'Сделать кислород', h: 'брось гелий ⁴He в углерод ¹²C, и получится кислород ¹⁶O', s: 'кислород', d: s.has('8,8'), ch: 2 },
      { t: `Бериллий: углерод из бериллия за ${ST_BEX_T} с`, h: `бросай гелий в бериллий ⁸Be, пока тот не распался. Если между двумя углеродами проходит не больше ${ST_BEX_GAP} с, набирается комбо, и каждый следующий приносит больше очков`, s: `«Бериллий»: счёт ${X.be ?? 0}`, d: X.be !== undefined, ch: 2.5, wait: true },
      { t: 'Сделать азот', h: 'брось протон в углерод ¹²C, и получится тяжёлый углерод ¹³C. Брось в него ещё один протон, и получится азот ¹⁴N', items: [['¹³C', s.has('6,7')], ['¹⁴N', s.has('7,7')]], s: 'азот', d: s.has('7,7'), ch: 3 },
      // закон до фосфора (design/4_stars.md §5: закон освобождает руки к O, N и P; REVIEW_NEON_6 «Звёзды» №6, урок 128)
      { t: 'Сформировать закон «Звёздный синтез»', h: `${isTouch() ? 'нажми кнопку закона в лавке' : 'нажми клавишу 1 или кнопку закона в лавке'}. Закон стоит ${ST_COST} ✦, и с ним звезда сама делает углерод из бериллия и гелия`, s: 'звёздный синтез', d: this.rs.syn > 0, res: 'syn', ch: 3 },
      { t: 'Сделать фосфор', h: 'с силой брось кислород ¹⁶O в другой кислород, и получатся фосфор ³¹P и протон. Один фосфор нужен для цели, поэтому береги его. Лишний фосфор станет серой ³²S, если бросить в него протон', s: 'фосфор', d: s.has('15,16'), ch: 3 },
      { t: 'Накопить ядра до взрыва звезды', h: `накопи ${ST_GOAL}, пока звезда горит${this.rs.syn ? ': углерод делает закон, а кислород, азот и фосфор делаешь ты' : ''}. Когда всё будет готово, звезду взорвёшь ты`, items: Object.entries(ST_NEED).map(([k, m]) => [`${NUC_NAME[k][0]} ${Math.min(n(k), m)}/${m}`, n(k) >= m]), pr: Object.entries(ST_NEED).reduce((a, [k, m]) => a + Math.min(n(k), m), 0), s: 'цель звезды', d: Object.keys(ST_NEED).every(k => n(k) >= ST_NEED[k]), ch: 3 },
      { t: 'Сверхновая: взорвать звезду', h: `${isTouch() ? 'нажми «Взорвать звезду» в лавке' : `нажми клавишу ${bi >= 0 ? bi + 1 : 1} или кнопку «Взорвать звезду» в лавке`}. Чем раньше взорвёшь, тем больше очков, а чем позже, тем больше ядер успеешь выковать для «Атомов». Если срок кончится, звезда взорвётся сама`, s: 'сверхновая', d: X.nova !== undefined || (this.doneAt !== null && !this.failed), ch: 3.5, wait: true },
    ];
  },
  starPool() {
    return [
      // часы — с ленты главы 2 «Тройная альфа» (своя звезда): глава 1 — звёзды облака, учёба без цены
      { t: 'зажечь свою звезду за 0:15', ok: () => this.ignAt !== null && this.ownAt !== null && this.ignAt - this.ownAt <= 15, bad: () => this.ownAt !== null && (this.ignAt === null ? this.clock - this.ownAt : this.ignAt - this.ownAt) > 15 },
      { t: 'звезда массой больше 40', ok: () => (this.Ms ?? 0) >= 40, bad: () => this.Ms !== null && this.Ms < 40, grp: 'mass' },
      // лёгкая звезда — своя награда (REVIEW_DESIGN §5 п. 9): недра прохладнее, барьер выше, но успеть к сверхновой — ★.
      // Зажечь своей рукой: схлопнувшееся само облако (8 M☉) не в счёт
      { t: `лёгкая звезда массой до ${ST_LIGHT} дошла до сверхновой`, ok: () => this.doneAt !== null && !this.failed && !this.autoIgn && (this.Ms ?? 99) <= ST_LIGHT, grp: ['mass', 'pace'] },
      { t: 'выковать серу ³²S', ok: () => this.seen.has('16,16') },
      { t: 'без отскоков от барьера', bad: () => this.st.bounce > 0, atEnd: true },
      { t: 'без разбитых ⁸Be', bad: () => this.st.shat > 0, atEnd: true },
      // от зажигания своей звезды до цели, без часов проверок; с «лёгкой» не в паре: та живёт дольше норматива
      { t: `цель звезды быстрее ${fmtClock(ST_PAR)}`, ok: () => this.readyAt !== null && this.readyAt <= ST_PAR, bad: () => this.ignAt !== null && this.readyAt === null && this.age() > ST_PAR, grp: 'pace' },
      { t: 'к сверхновой кислорода больше, чем углерода', bad: () => this.doneAt !== null && !this.st.oc, atEnd: true },
    ];
  },
  tickStars(end) { tickStars(this.stars, end, () => { this.kn += 10; this.float(P.x, P.y - 2, '★ +10 ✦', [255, 215, 110], 17); }, this.failed); },
  tally() {
    const n = this.made.hand + this.made.auto;
    return { name: 'Звёзды', rows: [['⏱ уровень', fmtClock(this.doneAt ?? this.clock)], ['¹²C · ¹⁶O · ¹⁴N · ³¹P · ³²S', `${this.cnt('6,6')} · ${this.cnt('8,8')} · ${this.cnt('7,7')} · ${this.cnt('15,16')} · ${this.cnt('16,16')}`], ['выковано рогаткой', this.made.hand], ['выковано звездой', this.made.auto], ...(this.starN ? [[this.failed ? 'звёзд сгорело' : 'звёзд до цели', this.starN + 1]] : []), ['вызовы: коллапс · бериллий · сверхновая', ['col', 'be', 'nova'].map(k => this.exRes[k] ?? 'нет').join(' · ')], ...(this.early ? [['взорвана до срока', `${this.early} с: +${this.early * ST_NOVA_PTS}`]] : []), ...(this.first ? [['с первой звезды', '+' + ST_FIRST, 'tb']] : [])], auto: [this.made.auto, n], stars: this.stars };
  },
  cheat() {
    this.cheated = true; this.lit1 = true; this.exRes.col ??= 0; this.exRes.be ??= 0; this.exRun = null; this.exCh = 0; if (this.chap < 2) this.chap = 2;
    if (this.phase === 'gas') this.ignite(P.x, P.y);
    for (const k of ['4,4', '6,6', '6,7', '7,7', '8,8', '15,16', '16,16']) this.seen.add(k);
    for (const k of ['4,4', '6,6', '6,7', '7,7', '8,8', '15,16', '16,16']) Codex.note('n:' + k);
    for (const [k, n] of Object.entries({ ...ST_NEED, '16,16': 1 })) for (let i = 0; i < n; i++) { const [Z, N] = k.split(',').map(Number); const o = this.mk(Z, N, P.x + rnd(-4, 4), P.y + rnd(-4, 4)); o.age = 1; o.mine = true; }
    this.rs.syn = 1;
  },

  // ---------- рисование ----------
  draw(al) {
    const z = cam.z;
    if (this.phase === 'core') { // недра звезды — повсюду вокруг: горячее зернистое свечение (разгорается, гаснет со сверхновой)
      const k = (this.doneAt === null ? 1 : Math.max(0, this.boom / ST_BOOM)) * clamp((this.t - (this.ignT ?? -9)) / 1.5, 0, 1), cx = G.W / 2, cy = G.H / 2, R = Math.hypot(G.W, G.H) / 2;
      glow(cx, cy, R * 1.15, this.col(0), .3 * al * k); // цвет — по массе звезды: лёгкая оранжевая, тяжёлая голубая
      glow(cx, cy, R * .5, this.col(1), .14 * al * k);
      // зёрна конвекции — на сетке мира: плывут вместе с картой
      const gx = Math.round(cam.x / 4) * 4, gy = Math.round(cam.y / 4) * 4;
      for (let i = -4; i <= 4; i++) for (let j = -3; j <= 3; j++) {
        const cx2 = gx + i * 4, cy2 = gy + j * 4, h = (cx2 * 12.9898 + cy2 * 78.233) % TAU;
        const [sx, sy] = W2S(cx2 + Math.cos(h + G.T * .2) * 1.5, cy2 + Math.sin(h * 1.7 + G.T * .2) * 1.5);
        if (onScreen(sx, sy, 2 * z)) glow(sx, sy, 1.8 * z, this.col(1), (.06 + .04 * Math.sin(G.T * 2 + h)) * al * k);
      }
    }
    for (const g of this.gas) {
      const [sx, sy] = W2S(g.x, g.y); if (!onScreen(sx, sy, 10)) continue;
      const a = al * appear(g.age) * (this.phase === 'core' ? .25 + .75 * clamp(g.core || 0, 0, 1) : 1), gs = g.s || 1;
      if (g.m) { glow(sx, sy, Math.max(4, .65 * gs * z), [130, 240, 170], .5 * a); ball(sx, sy, Math.max(1.5, .18 * gs * z), [200, 255, 215], .95 * a); continue; } // пепел прошлой звезды: C, N, O
      if (g.own) ring(sx, sy, Math.max(4, .3 * gs * z), GOLD, .75 * a, 1.5); // твоё ядро
      glow(sx, sy, Math.max(3, .45 * gs * z), g.li ? [200, 150, 255] : g.he ? [255, 225, 150] : [170, 200, 255], .45 * a); ball(sx, sy, Math.max(1, .12 * gs * z), g.li ? [230, 210, 255] : g.he ? [255, 240, 200] : [220, 235, 255], .9 * a);
    }
    // звёзды облака (глава 1 и «Коллапс»): светятся цветом массы там, где зажглись
    if (this.phase === 'gas') for (const c of this.cl) {
      const [sx, sy] = W2S(c.x, c.y); if (!onScreen(sx, sy, 40)) continue;
      const k = clamp(c.t / .6, 0, 1) * al, tw = .85 + .15 * Math.sin(G.T * 3 + c.x * 7);
      glow(sx, sy, Math.max(10, (.9 + c.mu * 1.3) * z), this.col(1, c.mu), .55 * k * tw); ball(sx, sy, Math.max(2, (.16 + .12 * c.mu) * z), [255, 250, 235], .95 * k);
    }
    if (this.phase === 'gas') this.drawRival(al);
    if (this.well) this.drawGauge(al);
    if (this.phase === 'core') this.drawThreat(al);
    for (const o of this.o) {
      this.drawNuc(o, al);
      if (o.Z === 4 && !o.dead) { const [sx, sy] = W2S(o.x, o.y); arc(sx, sy, (o.rad + .25) * z, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(o.life / this.beLife(), 0, 1), [255, 140, 110], .85 * al, 2.5); }
    }
    ctx.globalAlpha = 1;
  },
  // беда звезды на экране: ветер — рамка опасного края и стрелки наружу, ядра у края мигают; вспышка — свечение середины и волна
  /** @param {number} al */
  drawThreat(al) {
    const z = cam.z, [rw, rh] = halfView(refZ()), [cx, cy] = W2S(cam.x, cam.y), pu = .5 + .5 * Math.sin(G.T * 10);
    if (this.thPre > 0 && this.windy()) {
      const w = rw * ST_WIND_R * z, h = rh * ST_WIND_R * z;
      ctx.save(); ctx.setLineDash([8, 8]); ctx.strokeStyle = rgb([170, 220, 255], (.35 + .35 * pu) * al); ctx.lineWidth = 2; ctx.strokeRect(cx - w, cy - h, 2 * w, 2 * h); ctx.restore();
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x0 = cx + ax * (w + 14), y0 = cy + ay * (h + 14); line(x0, y0, x0 + ax * 26, y0 + ay * 26, [170, 220, 255], .7 * al, 3); }
      for (const o of this.o) { if (o.dead || o.held || o.Z < 6) continue; const q = Math.max(Math.abs(o.x - cam.x) / rw, Math.abs(o.y - cam.y) / rh); if (q < ST_WIND_R || q > 1) continue; const [sx, sy] = W2S(o.x, o.y); ring(sx, sy, o.rad * z + 6, [255, 120, 100], (.4 + .5 * pu) * al, 2); }
    }
    if (this.windFx > 0) for (let i = 0; i < 24; i++) { const a = i * TAU / 24 + G.T * .3, r0 = Math.min(rw, rh) * ST_WIND_R * z, r1 = r0 + 60 * (1 - this.windFx); line(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, cx + Math.cos(a) * (r1 + 24), cy + Math.sin(a) * (r1 + 24), [170, 220, 255], .5 * this.windFx * al, 2); }
    if (this.thPre > 0 && !this.windy()) glow(cx, cy, Math.min(rw, rh) * .5 * z, [255, 225, 150], (.15 + .2 * pu) * al);
    if (this.wave) { const [wx, wy] = W2S(this.wave.x, this.wave.y); ring(wx, wy, this.wave.r * z, [255, 225, 150], .8 * al, 4); glow(wx, wy, this.wave.r * z, [255, 225, 150], .08 * al); }
  },
  // весы массы у ямы: дуга-шкала; серое — мало (меньше массы Джинса), золотая полоса — отпустить и зажечь, красное — перебор.
  // Над ней — что будет, если отпустить сейчас (как вердикт у рогатки), под ней — какая выйдет звезда
  drawGauge(al) {
    const z = cam.z, [wx, wy] = W2S(this.well.x, this.well.y), n = this.near || 0, top = this.hi * 1.25, R = ST_NEAR * z + 9;
    const A = (/** @type {number} */ q) => -Math.PI / 2 + TAU * clamp(q / top, 0, 1), inB = n >= this.lo && n <= this.hi, over = n > this.hi, mu = this.muOf(n);
    const c = over ? [255, 110, 90] : inB ? mixc([255, 205, 130], [200, 220, 255], mu) : [190, 200, 225];
    ring(wx, wy, 6 * z, [255, 255, 255], .12 * al, 1, [5, 7]); // докуда тянет яма
    glow(wx, wy, ST_NEAR * z, inB ? c : [255, 200, 120], (.15 + .5 * clamp(n / this.hi, 0, 1)) * al);
    arc(wx, wy, R, A(0), A(this.lo), [255, 255, 255], .14 * al, 7);
    arc(wx, wy, R, A(this.lo), A(this.hi), GOLD, (.3 + .15 * Math.sin(G.T * 5)) * al, 7);
    arc(wx, wy, R, A(this.hi), A(top), [255, 90, 70], .32 * al, 7);
    arc(wx, wy, R, A(0), A(n), c, .95 * al, 3);
    const col = !!this.exRun && this.exRun.k === 'col', mid = inB && Math.abs(mu - .5) <= ST_MID; // «Коллапс»: середина полосы — за две
    if (col) arc(wx, wy, R + 7, A(this.lo + (this.hi - this.lo) * (.5 - ST_MID)), A(this.lo + (this.hi - this.lo) * (.5 + ST_MID)), [255, 250, 210], (.55 + .3 * Math.sin(G.T * 6)) * al, 3);
    const top2 = over ? 'перебор: свет сдует газ' : inB ? `отпускай: звезда массой ${this.massOf(mu)}${col && mid ? ' · середина, за две' : ''}` : 'мало массы';
    const mineHe = this.gas.reduce((s, g) => s + +(!!g.own && (g.he || g.li) && Math.hypot(g.x - this.well.x, g.y - this.well.y) < ST_NEAR), 0);
    if (mineHe) label(`твоего гелия в комке: ${mineHe}`, wx, wy - R - 32, 12, GOLD, .85 * al, 700);
    label(top2, wx, wy - R - 14, 14, over ? [255, 140, 110] : inB ? GOLD : [200, 210, 230], .9 * al, 800);
    // и сколько она проживёт: выбор массы — это выбор между жаром недр и временем
    const lf = fmtClock(lerp(ST_LIFE[0], ST_LIFE[1], mu));
    if (inB) label(mu < 1 / 3 ? `лёгкая: живёт ${lf}, но кислород сделать трудно` : mu > 2 / 3 ? `тяжёлая: горячая, но живёт ${lf}` : `средняя: живёт ${lf}`, wx, wy + R + 16, 12, c, .8 * al, 700);
  },
  drawPlayer(al) {
    ctx.globalAlpha = al;
    if (this.phase === 'core') this.sl.draw(al);
    if (G.started && !G.paused && !G.prev && this.doneAt === null) {
      if (this.phase === 'gas' && !this.well && Tips.ok('stars:gas')) { labelIn('зажми и веди, и газ соберётся в комок. Отпусти в золотой полосе', G.W / 2, G.H * .62, 15, [255, 255, 255], (.75 + .2 * Math.sin(G.T * 4)) * al, 700); ghostSweep(G.W / 2, G.H * .62 - 80, al); }
      if (this.phase === 'core' && this.sl.shots === 0 && !this.sl.held) {
        // цель держится, пока жива и видна (Pin): ⁸Be появился — кольцо переходит на него, иначе не прыгает между ⁴He
        const beIn = (/** @type {any} */ o) => o.Z === 4 && inView(o.x, o.y);
        const be = Pin.get('stars:be', o => this.o.includes(o) && inView(o.x, o.y) && (o.Z === 4 || (nkey(o) === '2,2' && !this.o.some(beIn))),
          () => this.o.find(beIn) || this.o.find(o => nkey(o) === '2,2' && o.age > .3 && inView(o.x, o.y)));
        if (!be) labelIn('гелия пока нет: звезда сжигает водород в гелий, подожди', G.W / 2, G.H * .62, 14, [255, 225, 150], .8 * al, 700);
        if (be && Tips.ok('stars:sling')) { const [sx, sy] = W2S(be.x, be.y), r = be.rad * cam.z + 8 + 3 * Math.sin(G.T * 5); ring(sx, sy, r, GOLD, .8 * al, 2); tipLine(be.Z === 4 ? 'брось ещё один гелий в бериллий, обведённый кольцом' : 'зажми гелий в кольце, оттяни и отпусти в соседний гелий', al);
          // курсор сам бросает ⁴He: в ⁸Be (если он есть) или в соседний ⁴He
          const he = Pin.get('stars:he', o => o !== be && this.o.includes(o) && nkey(o) === '2,2', () => this.o.filter(o => o !== be && nkey(o) === '2,2' && o.age > .3).sort((u, v) => Math.hypot(u.x - be.x, u.y - be.y) - Math.hypot(v.x - be.x, v.y - be.y))[0]);
          if (he) { const [hx, hy] = W2S(he.x, he.y); if (onScreen(hx, hy, 0)) { if (be.Z === 4) ghostSling(hx, hy, sx, sy, al); else ghostSling(sx, sy, hx, hy, al); } } }
      }
    }
    for (const fl of this.floats) { const [fx, fy] = W2S(fl.x, fl.y); labelIn(fl.txt, fx, fy - 16 - fl.t * 26, fl.sz, fl.c, clamp(1.6 - fl.t, 0, 1), 700); }
    ctx.globalAlpha = 1;
  },
  overlay(al) {
    if (!G.started) return;
    const ok = this.doneAt !== null && !this.failed, left = ok ? '✓ ' + fmtClock(this.doneAt) : fmtClock(this.clock);
    hudClock(al, left, ok ? [140, 235, 170] : this.clock > ST_PAR ? [190, 190, 205] : [255, 255, 255], this.bal(), []);
    if (!G.prev) hudTask(al, this.tk, `${G.W < 520 ? '' : 'УРОВЕНЬ 4 · '}ГЛАВА ${Math.max(1, Math.floor(this.chap))} ИЗ ${ST_CHN}`, this.steps(), this.stars, 'Сверхновая!');
    // проверка: время и счёт плашкой под карточкой задания, отсчёт — цифрой посреди кадра (core.js Exam, урок 193)
    const EC = ST_CH[this.exRun ? this.exRun.ch : this.exCh];
    if (EC && EC.k && !G.prev && !Spot.on && !Cine.stop) Exam.draw(this, Exam.hud(this, this.exSpec(EC.k)), EC.n, G.W / 2, G.H / 2, 70, Math.max(G.H * .2, (G.taskY || 150) + 28));
    // беда звезды: предупреждение и окно после вспышки — строкой посреди кадра над звездой
    if (this.phase === 'core' && this.doneAt === null && !G.prev && !Spot.on) {
      const y = G.H / 2 - Math.min(G.H * .22, 150);
      if (this.thPre > 0 && Spot.had(this.windy() ? 'Звёздный ветер' : 'Гелиевая вспышка')) label(this.windy() ? `ветер через ${Math.ceil(this.thPre)} с: ядра у края унесёт` : `вспышка гелия через ${Math.ceil(this.thPre)} с: ⁸Be разобьёт`, G.W / 2, y, 16, this.windy() ? [170, 220, 255] : [255, 225, 150], (.75 + .25 * Math.sin(G.T * 8)) * al, 800);
      else if (this.hefT > 0) label(`бериллий и углерод рождаются в ${ST_FLASH_K} раза чаще · ещё ${Math.ceil(this.hefT)} с`, G.W / 2, y, 15, [255, 225, 150], .9 * al, 800);
    }
    // звезда горит: её масса и сколько ей осталось (последние 20 с — красным)
    // под строкой — полоска горючего: у тяжёлой тает на глазах (цейтнот — её цена)
    if (this.phase === 'core' && this.doneAt === null && !G.prev) {
      const r = Math.max(0, this.rest()), hot = r < ST_WARN, y = aboveShop() - 6, w = Math.min(240, G.W * .5), f = clamp(r / this.life, 0, 1);
      const c = hot ? [255, 140, 110] : this.col(1), a = al * (r < 10 ? .6 + .4 * Math.sin(G.T * 8) : 1);
      label(`звезда массой ${this.Ms} · взрыв через ${fmtClock(r)}${this.frozen() ? ' · во время вызова часы стоят' : ''}`, G.W / 2, y, hot ? 16 : 14, c, .9 * a, 800);
      ctx.globalAlpha = 1; ctx.fillStyle = rgb([255, 255, 255], .14 * al); ctx.fillRect(G.W / 2 - w / 2, y + 11, w, 4);
      ctx.fillStyle = rgb(c, .85 * a); ctx.fillRect(G.W / 2 - w / 2, y + 11, w * f, 4);
    }
    hudBanner(this.banner, 'УРОВЕНЬ 4 · 100 млн лет', 'Звёзды', 'Ядра водорода и гелия стали атомами и собрались в облака газа. Сожми облако в звезду, и в её жарких недрах ты выкуешь новые ядра: углерод, кислород, азот и фосфор', al, 'в жаре звезды лёгкие ядра сливаются в тяжёлые');
    ctx.globalAlpha = 1;
  },
  showCodex() { return false; },
  // закон работает в недрах: в облаке ковать нечего — ровный доход не идёт (после лупа платил в фазе газа, «Звёзды» №9)
  uniOn() { return this.phase === 'core'; },
  // новое понятие — стоп-кадр (раз за игру, очередь Spot) @param {any} o @param {string} t @param {string} sub @param {number} [r]
  // кадр в очереди живёт, пока фаза та же: о газе не показывать после вспышки (урок 127)
  spot(o, t, sub, r) { const ph = this.phase; Spot.show(o, t, sub, r ?? Math.max(o.rad || 0, NU_R) * 2.4, () => this.phase === ph); },
  // стоп-кадр — когда камера доехала (после reborn() мир сжат, камера ещё едет с недр: пятно на пол-экрана, текст внутри)
  spotOk() { return Math.abs(Math.log(cam.z / zoomFor(this))) < .12; },
  // газ — широко; недра — ближе; сверхновая — камера отъезжает с выбросом к масштабу атомов
  viewR() { return this.phase === 'gas' ? ST_GR + 1 : this.doneAt === null ? ST_VIEW : lerp(ST_VIEW, A_VIEW, smooth(0, 1, 1 - this.boom / ST_BOOM)); },
  hud() { return { title: '', sub: this.phase === 'gas' ? `атомы H, He · гелий ${Math.round(this.heP * 100)} %${this.starN ? ' с пеплом' : this.Yin !== null ? ' с «Ядер»' : ''} · T ≈ 200 K` : `масса ${this.Ms} · протонов ${this.o.filter(o => !o.dead && nkey(o) === '1,0' && inRef(o.x, o.y, 1)).length} · T ≈ ${(1 + (this.mu ?? .5)).toFixed(1).replace('.', ',')}·10⁸ K`, lines: [], goal: '', laws: [] }; },
};
