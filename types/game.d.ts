// Типы для проверки JS без сборки (tsc --noEmit, см. tsconfig.json). В игру не попадают: браузер грузит только js/*.js.
// Файл глобальный (без import/export) — как и скрипты игры: всё объявленное видно во всех js/*.js.

/** Цвет [r, g, b] (0…255) */
type RGB = number[];

/** Частица Стандартной модели — запись в SM (universe.js) */
interface Species {
  sym: string; name: string;
  kind: 'quark' | 'lepton' | 'nu' | 'boson';
  gen?: number; m: number; q: number;
  /** среднее время жизни, с (нет — стабильна) */
  life?: number;
}

/** Строка таблицы рекордов (localStorage, LB в s_particles.js) */
interface LBEntry { n: string; s: number; t: number | null; d: number; h?: number; p?: number }

// ---------- общее (core.js) ----------

/** Вспышка или кольцо в мире (fxRing / fxFlash) */
interface Fx { x: number; y: number; r0: number; r1: number; t: number; dur: number; c: RGB; kind: 'ring' | 'flash' }
/** Фишка в строке: [текст, [цвет фона, прозрачность], цвет текста, зачёркнуто] */
type Chip = [string, [RGB, number], RGB, boolean?];
/** Состояние панели задания у этапа (hudTask): прошлые галочки шагов и ★, вспышка «✓ …», когда закрыт шаг */
interface TaskPanel { ds?: boolean[]; fl?: { txt: string; c: RGB; at: number }; doneAt?: number;
  /** лестница «как»: ключ шага, с какого G.T стоит, лучшее p и галочки, шаги с показанной паузой «Как выполнить» */
  hk?: string | null; hAt?: number; hp?: number; hi?: number; help?: string[];
  /** телеметрия: для какого шага уже ушло help1 (строка «как» раскрылась) */ h1?: string | null }
/** Строка сводки «Законы Вселенной»: научено (lv раз), ровный доход rate ✦/мин (acc — накоплено до 1 ✦),
 *  сколько принесла ✦ и ⚡, событий n, когда научено t0, последняя выплата fl, выплаты [время, ✦] за минуту */
interface UniRow { k: string; ic: string; name: string; lv: number; rate: number; acc: number; kn: number; en: number; n: number; t0: number; fl: number; log: [number, number][] }

/** Итоги уровня (tally): строки [подпись, значение, класс], доля Вселенной [сама, всего] */
interface TallyData { name: string; rows: [string, string | number, string?][]; auto?: [number, number] | null;
  /** портрет (SVG), строка рекорда и текст конца — «Молекулы» (урок 146) */
  svg?: string; rec?: string; foot?: string }

/** Этап лестницы (STAGES в main.js) — то, что main.js и core.js вызывают у уровня. Необязательное — не у всех. */
interface Stage {
  key: string; name: string;
  /** цвет фона */
  bg: RGB;
  /** подсказка по управлению (HTML) */
  controls?: string;
  /** очки забега на входе в уровень (ставит advance) */
  scoreAt?: number;
  /** ✦ уровня — валюта (в очки не идут: очки — за вехи, core.js payMilestones) */
  kn?: number;
  /** задание уровня (шаги) и испытания ★ — вехи для очков; эпоха (частицы) */
  steps?(): { t: string; d?: boolean; ex?: string }[];
  ep?: number;
  /** оплаченные вехи этого забега (payMilestones) */
  paidRun?: number; paid?: Set<unknown>; mile?: { st: number };
  /** «Законы Вселенной» (core.js Uni): строки научённого; работает ли сейчас; где показать «+1 ✦» */
  uni?: UniRow[];
  uniOn?(k: string): boolean;
  doneAt?: number | null;
  /** открыто впервые в забеге — что дальше (строка на карточке открытия) */
  uniPop?(k: string): boolean;
  cheated?: boolean;
  /** копилка уровня: ✦ на руках; потрачено (в минус — принесено с прошлого уровня, carryIn — ещё не показано) */
  bal?(): number; spent?: number; carryIn?: number;
  /** уровень кончился по времени (или тупику), а цель не выполнена — без бонуса уровня */
  failed?: boolean;
  float?(x: number, y: number, txt: string, c?: RGB, sz?: number): void;
  /** время уровня, с (для таблицы рекордов) */
  clock?: number; t?: number;
  /** уровень управляется рогаткой: палец — сам жест */
  sling?: unknown;
  /** держать ◉ на сенсоре — действие уровня; подпись кнопки («Ядра»: рывок) */
  act?: string;
  /** палец на сенсоре — сам жест (как у рогатки), хотя уровень без рогатки: пролог «Частиц» */
  finger?: boolean;
  /** строка управления (старая, одной строкой) */
  controls?: string;
  /** словарь жестов уровня (разбор дизайна: один словарь на игру) — что значит жест по предмету и по пустому */
  gest?(): { obj?: string; empty?: string; map?: string };
  enter(prev?: Stage | null): void;
  update(dt: number, active: boolean): void;
  viewR(): number;
  /** тор: сторона мира (по умолчанию — от viewR, core.js torL) и перенос всего вещества в образ у камеры (каждый кадр) */
  torL?(): number;
  wrap?(L: number): void;
  draw(alpha: number): void;
  drawPlayer(alpha: number): void;
  overlay?(alpha: number): void;
  hud(): unknown;
  tally?(): TallyData;
  /** сетка кодекса (true), фишка «Кодекс» (false) или пока ничего (null) */
  showCodex?(): boolean | null;
  /** показывать ли путь Вселенной внизу (нет — всегда) */
  showLadder?(): boolean;
  renderUpg?(el: HTMLElement): void;
  renderShop?(el: HTMLElement): void;
  /** игрок занят делом главы — лавка тускнеет (урок 193) */
  /** сколько px над лавкой занимают строки уровня (часы, остаток, счёт): сводка законов встаёт выше (урок 134) */
  restH?(): number;
  /** «Частицы»: школа жестов в прологе (пока идёт) и её конец (done — пройдена, иначе пропущена) */
  dash?(): void;
  /** значок кнопки t-dash на сенсоре (по умолчанию ⇢) и правая кнопка мыши уровня (по умолчанию — отмена stDrop) */
  dashIc?: string;
  rclick?(): void;
  enterKey?(): void;
  detach?(): void;
  /** разжать взятое без удара; true — было что разжимать */
  drop?(): boolean;
  pick?(i: number): void;
  buy?(i: number): void;
  closeCard?(): void;
  cheat?(): void;
}

/** Проверка «этот объект — этап»: @typedef {IsStage<typeof X>} в файле этапа — ошибка, если X не выполняет договор Stage */
type IsStage<T extends Stage> = T;

// ---------- уровень частиц (s_particles.js) ----------

/** Объект мира частиц: квант (γ, g) или частица вещества. Поля после dead — состояние, которое заводят по ходу. */
interface Q {
  sp: string; anti: boolean;
  x: number; y: number; dx: number; dy: number;
  /** импульс (ГэВ) */
  p: number;
  /** цвет кварка (0…2); у глюона — цвет, col2 — антицвет */
  col: number; col2?: number;
  age: number; life: number; born: number; vis?: number; cd: number; dead: boolean;
  /** фаза волны кванта */
  ph: number;
  /** размах волны кванта (у вещества 0); след вещества — только у вещества */
  amp: number; trail?: number[][];
  /** урок 230: рождён в горячем источнике — в шаг «Поймать у источника», где бы ни пойман */
  hz?: boolean;
  /** держит поле детектора */
  cap?: boolean;
  /** летит после отпускания/броска: секунды полёта (0 — не летит), своя скорость */
  flung: number; p0?: number; qt?: number; ql?: number; v?: number; thrown?: boolean; thrHit?: boolean; sib?: Q | null; mate?: Q | null;
  /** ступень удара при отпускании (действует 3 с с lvAt) */
  lv: number | null; lvAt: number;
  /** фотон первой пары: кружит на месте, круг его не ловит (урок 343) */ duo?: boolean;
  /** первая пара e⁻ e⁺ рукой: летит прямо, не аннигилирует */
  calm?: boolean;
  /** получила массу в поле Хиггса: из него не выходит (урок 340) */ inH?: boolean; /** летит в пузырь «Ложного вакуума» (calm поставил пузырь) */ wallC?: boolean; /** сколько уже летит в него, с */ wallT?: number;
  /** рождён твоим ударом: только такие бьют барьер (урок 194) */ own?: boolean;
  /** вне круга поля Хиггса: без массы, летит со скоростью света (calm поставило поле, урок 244) */ fzF?: boolean;
  /** «Распады» (урок 330): через сколько секунд расколется сам и в какой цепочке */ fuse?: number; ch?: Chain | null;
  /** струя первого глюона, которую не исследовать: гаснет */
  veil?: boolean;
  /** гаснет (−1 — нет); «твоё» на виду, секунды; отброшен щитом; втягивается щитом */
  fade: number; mine: number; rep: number; /** отброшен ударом щита — уходит насовсем */ ej?: boolean; /** до осколков, с */ ejT?: number; pull: number;
  /** антикварк волны эпохи 4 */
  wave?: boolean;
  wv?: number;
  /** тяжёлый антикварк (урок 339): сколько ударов щита ещё нужно и сколько было */ hv?: number; hv0?: number;
  /** как родилась — схема для сцены открытия */
  rx?: Rx;
}
/** Схема реакции: что вошло → что вышло ([символ, вид]), k — сила удара (0 — без удара) */
/** k — ступень удара 1–4, 0 — без удара, −1 — сила не названа (игрок подбирает сам) */
interface Rx { l: RxIc[]; r: RxIc[]; k: number }
/** значок схемы: символ, вид (класс CSS) и, если есть, как выглядит в мире — для спрайта (урок 106) */
type RxIc = [string, string] | [string, string, SprLook];
/** То, что нужно для цвета и подписи: частица или её описание в следе */
interface Look { sp: string; anti: boolean; col: number; col2?: number }
/** облик для спрайта: pc — класс фотона (0 мягкий, 1 жёсткий) */
interface SprLook { sp: string; anti?: boolean; col?: number; col2?: number; pc?: number }

/** Клетка матрицы рождения: вид (или 'WW') и третья струя-глюон */
interface Cell { c: string; glu?: boolean }
/** Итог выбора клетки: что родит удар на ступени k (c = null — ничего), why — почему ниже запрошенной */
type Hit = (Cell & { k: number; why: string }) | { c: null; glu?: undefined; k: number; why: string };

/** Поле детектора: захваченные, заряд q (0…1), энергия E, ступень lv */
interface Focus { cap: Q[]; q: number; E: number; lv: number; ang: number; t: number; t2?: number; dry?: boolean; spent?: number; cand?: Q | null; candT?: number; off?: boolean; capT?: number; capSaid?: boolean; /** «Фронт»: сказали «без массы» */ noM?: boolean }


/** След события: вершина с лучами осколков */
interface Track {
  x: number; y: number; t: number; life: number; sps: string[];
  parent: string | undefined; col: RGB | undefined;
  angs: number[]; dsp: [string, boolean, number, number | undefined][];
  rec?: boolean;
  rx?: Rx;
}
/** надпись без паузы (урок 227): цель, текст, цвет, возраст */
interface Capt { o: { x: number; y: number; r?: number; rad?: number; dead?: boolean; scr?: () => number[]; /** элемент страницы: рамка вокруг него */ sel?: string; /** короткая плашка у самого элемента, не в полосе */ near?: boolean }; /** урок: пока не прочли, новая надпись ждёт */ once?: boolean; txt: string; c: RGB; t: number; /** сколько живёт, с (Infinity — пока keep) */ L?: number; /** урок 230: висит, пока верно */ keep?: () => boolean }
interface Float { x: number; y: number; t: number; txt: string; c: RGB; sz: number }
/** цепочка расколов от одного клика (урок 330): длина n, где и когда последний, fin — в счёт «Каскада», end — когда кончилась (−1 — идёт) */
interface Chain { n: number; x: number; y: number; t: number; fin: boolean; end: number }
/** «Распады»: до рождения тяжёлого cd, мир полон full, всего расколов n, лучшая цепочка best, волны w, цепочки ch, осколки в запас fly, конец главы out, встреч duel */
interface Decays { /** где круг был при прошлом заселении */ px: number; py: number; cd: number; full: boolean; n: number; best: number; w: { x: number, y: number, t: number, /** докуда дойдёт волна */ r: number, ch: Chain, x0: number, y0: number }[]; ch: Chain[]; fly: { sp: string, x: number, y: number, t: number, col: number }[]; out: number; duel: number }
/** горячая область на карте частиц: центр, радиус, возраст и срок */
interface HotZone { x: number; y: number; r: number; t: number; L: number; em?: number; /** первая жизнь: доля остатка — кольцом (урок 191) */ L0?: number }
/** возмущение в источнике (урок 108): зона, вид квантов отклика, точка клика, возраст */
interface Pert { z: HotZone; sp: string; x: number; y: number; t: number; done?: boolean }
/** Эпоха 4: волна антивещества (cur — летящая сейчас) */
/** edu — впервые первая волна учебная (две медленные античастицы) */
/** Босс «Сгусток антивещества» (урок 340): st 0 — ждёт, 1 — бой, 2 — позади; rd — заход, hit — погашено в нём, open — ядро открыто ещё столько с,
 *  back — отброшен, wait — до рывка, rush — летит в детектор, dir — куда кружит, spit — до броска антикварка, feed — до нового свободного кварка, cd — до следующего выстрела, gone — секунд после гибели, a — поворот, fx — дрожь от удара */
interface Boss { st: number; /** слипается, с (урок 352) */ up: number; t: number; x: number; y: number; vx: number; vy: number; rd: number; hit: number; open: number; back: number; wait: number; rush: boolean; dir: number; spit: number; feed: number; cd: number; gone: number; a: number; fx: number; won: boolean;
  shell: { a: number, sp: string, col: number, k: number }[]; core: string[]; shots: { x: number, y: number, fl: string, col: number }[]; gift: { x: number, y: number, t: number, fl: string, col: number }[] }
/** Волна антивещества в полёте */
interface WaveRun { /** номер */ n?: number; /** имя в вызове: «волна 2 из 6», «мелкая волна» (урок 352) */ nm?: string; list: Q[]; /** вся волна, с погибшими */ all: Q[]; t: number; eaten0: number; /** съедено антикварками этой волны */ lost: number }
interface Wave { n: number; /** сила следующей волны (урок 340) */ lv: number; /** прорвались подряд */ miss: number; /** до следующей волны, с */ cd: number; dir: number | null; /** вторая сторона (урок 332) */ dir2?: number | null; /** тяжёлые антикварки идущей следом волны (урок 339) */ hv?: string[]; cur: WaveRun | null; /** прежние, ещё в полёте */ old: WaveRun[]; edu?: boolean }
/** Тройка, сбережённая Вселенной */
interface Safe { a: number; r: number; w: number; t0: number; q: string[] }
interface Stored { fl: string; col: number; res?: boolean }
interface Handoff { x: number; y: number; vx: number; vy: number; fl: string; col: number }
interface CoachPick { kind: string; o?: Q; o2?: Q }
interface Coach { idle: number; t: number; kind: string | null; o?: Q | null; o2?: Q | null }
/** Область покупки на поле (урок 342): k — закон, ступень детектора или бонус, c — цена, L — сколько стоит, out — уходит (с), got — куплена, no — ✦ не хватило, in — круг внутри */
interface ShopZone { k: string; c: number; x: number; y: number; r: number; t: number; L: number; out: number; got: boolean; /** ✦ хватало в прошлый кадр */ can: boolean; no: number; in: boolean; dead: boolean }
/** Освоенные жесты (подсказки гаснут) */
interface Learn {
  absorb?: boolean; pert?: boolean; snap?: boolean; snapNew?: boolean; hold?: boolean; smash?: boolean; lv?: boolean; throw?: boolean; drop?: boolean;
  hit?: boolean; heavy?: boolean; pair2?: boolean; ann?: boolean; buy?: boolean; shield?: boolean; pulse?: boolean; glu?: boolean; /** кадр карточки задания поставлен (урок 318) */ card?: boolean;
  /** первая покупка в лавке показана сценой обучения */
  taught?: boolean;
}
/** Статистика эпохи для испытаний */
interface EpochStat { pairs: number; empty: number; dry: number; eaten: number; waves: number; ann?: number }
/** Исследование в лавке ✦ */
interface Research { k: string; ic: string; name: string; cost: number[]; about: (l: number) => string; /** нужно для задания эпохи (порядок в лавке) */ nd?: boolean }
/** Строка лавки: исследование (r) или улучшение детектора за ★ (up); c — цена, pri — нужно для задания */
type ShopItem = { r: Research; c: number; pri: boolean };

/** Состояние уровня частиц: всё, что заводят enter() и эпохи. Объявлено здесь, чтобы tsc ловил опечатки в this.поле. */
interface ParticlesState {
  /** все объекты мира */
  p: Q[];
  /** время уровня, с; температура (ГэВ) */
  t: number; T: number;
  /** «Соединение»: первая пара фотонов, середина её круга и угол; когда вырос детектор (G.T) */
  duo: [Q, Q] | null; duoC: { x: number; y: number; a: number }; detAt: number;
  /** поле Хиггса 0…1 и его таймер (−1 — ещё не застыло), центр решётки */
  hig: number; higT: number; higC: { x: number; y: number };
  /** ускорение времени (Enter — ×4) */
  ff: number;
  /** уровень кончился, идут итоги */
  advanced: boolean;
  gOn: boolean; full: boolean; spCd: number;
  /** вспышка первого света позади */
  lit: boolean; litT: number;
  /** уровни исследований (ph, g, coll, cp) и ступень детектора det */
  rs: Record<string, number> & { ph: number; g: number; coll: number; cp: number; det?: number };
  safe: Safe[]; saveCd: number; autoT: number;
  /** поймано фотонов по классам; последний пойманный — для вспышки в трекере */
  caught: number[]; caughtFx: number; caughtAt: number;
  phSeen: Set<number>;
  /** ✦ добыто и потрачено */
  kn: number; spent: number; uni: UniRow[];
  epClock: number; epKn0: number; doneAt: number | null; lvlTotal: number;
  /** была отладка — без рекордов */
  cheated: boolean;
  /** глава эпохи 1, чья лента уже показана */
  chap: number;
  inVoid: boolean; voidT: number;
  focus: Focus | null; holding: boolean; hold: number; shield: number;
  learn: Learn; coach: Coach; coachSeen: Set<string>; hzIdle: number; smashN: number; unsnapHits: number;
  /** что уже показано стоп-кадром (Spot) в этом забеге; когда жест «зажми у двух» не вышел */
  spotted: Set<string>; missT: number;
  /** энергия детектора ⚡ */
  en: number; enFx: number; enGain?: number;
  /** сила рождённых частиц (урок 349): золотых делений шкалы, сколько ещё тянет свет (и сколько было), сколько ещё ускорен удар, сила в пути, чего ещё не объяснили */
  xc: number; mag: number; mag0: number; fast: number; gfFly: { sp: string, x: number, y: number, t: number }[]; gfNew: string | null;
  /** щит из расколов (урок 350): ступень lv, расколов на следующую n, энергия в пути, когда пришла последняя */ sh: { lv: number, n: number, fly: { x: number, y: number, t: number }[], at: number };
  shotCd: number; shotFx: number;
  tracks: Track[]; floats: Float[]; capts: Capt[]; captAt: Record<string, number>;
  seenN: Record<string, number>;
  ejected: number;
  /** эпоха 0…3 */
  /** обучение эпохи 1: свет вспышки (сколько, когда кончился), пойманный после закона и у источника, соединение открыто, вспышки трат ⚡ */
  stashN: number; outAt: number; lawCaught: number; hzCaught: number; joinOk: boolean;
  /** закон «Свет» ещё показывают: счёт нового света ждёт */ lawWait: number;
  /** поле Хиггса кругами и вызов «Хиггс» (урок 244): st 0 — до вызова, 1 — вызов, 2 — поле везде; круги z, доля тора cov, ближайшее место без поля gap; бозонов на вызове n */ hg: { /** где бозон снят: отсюда пойдёт поле */ at?: { x: number; y: number }; st: number, t: number, n: number, idle: number, cd: number, cov: number, /** скорость роста на вызове */ v?: number, covCd?: number, doneT?: number, /** с вне поля, когда шагу нужно вещество */ out?: number, gap?: { x: number, y: number } | null, z: { x: number, y: number, r: number, /** рождён на самом вызове: на нём растут только такие (урок 324) */ own?: boolean }[] };
  /** финал главы 4 «Каскад»: расколов n, длиннейшая цепочка k, осталось кликов left, в запас кварков q и электронов e */ cs: { st: number, t: number, n: number, k: number, left: number, q: number, e: number }; dk: Decays;
  /** последний вызов «Антивещество» (урок 352): st 0 — до него, 1 — волны, 2 — волны позади; отбито антикварков n, сгорело кварков lost; go — задание главы сделано; k — сколько волн вышло */ aw: { st: number, t: number, n: number, lost: number, go: boolean, k: number };
  /** дрожь круга и мира после прорыва (урок 340) */ jo?: { k: number, t: number, T: number, a: number, /** добрая дрожь: босс погас, трещин нет */ good?: boolean } | null;
  /** босс уровня (урок 340) */ bs: Boss;
  /** области покупок (урок 342), когда каждую стало можно предложить, и зерно их мест */ sz: ShopZone[]; szAt: Record<string, number>; szS: number;
  /** бонусы аннигиляции: ступени «Удар +1», сколько ещё длится замедление, до следующего бонуса, сколько уже было, кварки в пути, что куплено */ sb: { hit: number, slow: number, cd: number, n: number, fly: { x: number, y: number, t: number, fl: string, col: number }[], got: Record<string, number> };
  /** осколки побеждённых антикварков (урок 345) */ shards: { x: number, y: number, vx: number, vy: number, a: number, w: number, r: number, c: RGB, t: number }[]; /** глюон зарядил щит: вспышка дуги, с */ shGl: number;
  /** кварки, сожжённые тяжёлым антикварком: разлетаются и гаснут (урок 339) */ burns: { x: number, y: number, vx: number, vy: number, fl: string, col: number, t: number }[];
  /** финал главы 2 «Ложный вакуум» (урок 247): пузырь растёт к детектору */ wall: { st: number, x: number, y: number, /** радиус пузыря */ r: number, hp: number, hits: Record<string, number>, fx: number, /** проигрышей */ n: number, /** множитель роста */ ease: number, /** когда поглотил фотон (урок 329) */ healT?: number, /** выбитые бусины: место и когда */ lost?: { i: number, t: number }[], idle?: number, off?: number, hitT?: number, /** до следующего укуса ⚡, с */ cd?: number, /** забрал ⚡: когда и откуда (урок 231) */ drT?: number, fxX?: number, fxY?: number, /** капли (урок 344) */ sh: { x: number, y: number, dx: number, dy: number, t: number, hit: boolean, by: boolean, /** красная: забирает всю шкалу (урок 358) */ red: boolean }[], /** вздувается красная */ red: boolean, /** очередей с тех пор, как бусин меньше FB_LOW */ low: number, /** прицел, с; −1 — молчит */ aim: number, /** капель в очереди; меньше нуля — остаток после первой */ left: number, /** до очереди, с */ fcd: number, /** угол бугра */ fa: number, /** очередей было */ vol: number, /** капель поймал */ got: number, /** об этой очереди уже сказано «мимо» */ near?: boolean, /** после стоп-кадра бугор растёт заново */ re?: boolean }
  spendFx: { k: number, t: number, c?: RGB }[];
  ep: number; epDone: boolean; epGap: number; /** пол T передышки, взят на входе в неё */ gapFl: number | null; bannerFor: number; banner: number; epT: number;
  pairs: number; handSp: Set<string>; strongAt: number | null; decSeen: Set<string>;
  hz: HotZone[]; hzCd: number; hzSeen: boolean; /** глава вызова, который сейчас начинается */ exCh: number; chPend?: boolean; chapAt?: number; trioN: number; cz: HotZone[]; czCd: number; czSeen: boolean; perts: Pert[];
  /** эпоха 4: запас кварков в детекторе */
  stock: number; stockQ: Stored[]; soupCd: number;
  /** u и d, что Вселенная накопила к эпохе 4 (фора) */
  udRes: string[]; /** из них получены расколом (урок 330): в эпохе 4 — тройки «вручную» */ udOwn: number; eRes: number; forgedQ: string[];
  /** таймер запаса u/d; когда t Вселенной последний раз зарядил ⚡ (время уровня) */
  handoff: Handoff[] | null; stockOut: boolean; finale: number;
  /** эпоха 4 остыла, а цели нет — уровень дальше без бонуса */
  failed: boolean;
  /** цели забега: эпоха 1 — что открыть */
  need0: string[]; /** запас кварков из ударов глюонов (урок 340) и летящие в него */ gq: string[]; gqFly: { fl: string, x: number, y: number, t: number, col: number }[];
  st: EpochStat;
  /** состояние карточек задания (hudTask) */
  tk: TaskPanel;
  wave?: Wave;
  /** исследование для текущего шага задания (кэш на кадр) */
  _pk: string | null | undefined; /** «Асимметрия» уже была в лавке эпохи 4 */ cpOpen: boolean; /** остыло раньше, чем сделано задание главы 5 */ cold: boolean; /** во сколько раз быстрее догорает Вселенная, когда вызовы главы 5 позади */ endK: number;
}

/** Шаг задания эпохи (hudTask в core.js): t — заголовок, h — подсказка, d — выполнен, res — нужное исследование,
 *  items — галочки, p — [сколько, из скольких], s — что написать по выполнении */
/** Шаг задания; rx — рецепт значками (что с чем столкнуть и с какой силой) */
/** аннигиляция в кадре: где и кто с кем (повтор в стоп-кадре) */
interface Step { t: string; /** ключ вызова, если шаг — вызов: не пройден — очков за шаг нет */ ex?: string; /** счёт шага уровень рисует на поле сам */ on?: boolean; /** значки мыши у заголовка через пробел: 'hold release' */ g?: string; /** ключ шага, когда заголовок живой (счёт, заказ, время): лестница «как» и Known не по заголовку */ k?: string; h?: string | null; /** подробнее, чем h, — для паузы «Как выполнить» */ hx?: string; /** идёт само — без лестницы «как» */ wait?: boolean; /** свободная игра перед проверкой: карточка показывает шаг, а не «Задание выполнено» (урок 193) */ free?: boolean; s: string; d: boolean; /** глава эпохи 1 */ ch?: number; /** какую частицу ждёт шаг (стоп-кадр новой частицы: «шаг пока другой») */ sp?: string; res?: string | null; items?: [string, boolean, number?][]; p?: [number, number]; /** продвижение без полоски (счётчики, связи, доля): рост сбрасывает лестницу «как» */ pr?: number; /** свои пороги лестницы [строка, пауза] — шаг под часами */ ht?: [number, number]; rx?: Rx; /** рецепт картинками (урок 329) */ pic?: PicRx }
/** Рецепт картинками: l сталкиваются, r — что может родиться; у каждого облик, размер и сколько точек под ним */
interface PicRx { l: PicIc[]; r: PicIc[]; c: RGB; /** родится всё сразу («+»), а не что-то одно («/») */ and?: boolean }
type PicIc = [SprLook, number, number?];

// ---------- проверка главы (core.js Exam, урок 193 и С1) ----------

/** Идущая проверка: ключ, глава, секунды; счёт s, удач n, цепочка комбо c (лучшая best, последняя удача в at); cd, m — для уровня */
interface ExamRun { /** рекорд на начало вызова */ rec?: number; /** когда вызов отказал в последний раз (R.t), «Венец» */ no?: number; k: string; ch: number; t: number; s: number; n: number; c: number; best: number; at: number; cd: number; m: number }
/** Плашка проверки: сколько осталось (null — без срока) и счёт */
interface ExamHud { left: number | null; /** часы с нуля вместо отсчёта (урок 248) */ up?: number; /** весь срок: доля полосы */ T?: number; /** ключ счёта (Pips) */ key?: string; marks: Mark[] }
/** Знак счёта вызова (core.js marksDraw): кружки n из of, шкала k с меткой at, множитель mul или слова t; score — главный счёт: на нём отмечен рекорд rec */
interface Mark { ic?: string; n?: number; of?: number; k?: number; at?: number; mul?: number; t?: string; c?: RGB; score?: boolean; rec?: number }
/** Описание проверки уровня: имя, ключ рекорда LB, срок T (null — без срока: тогда left), что считается (hud, sum, pay) и как идёт
 *  (start, tick, over); hold — экран итога уровень покажет сам (exShow) */
interface ExamSpec { k: string; n: string; lb: string; T: number | null; left?: (R: ExamRun) => number | null;
  start?: (R: ExamRun) => void; tick?: (dt: number, R: ExamRun) => void; over?: (R: ExamRun) => boolean;
  hud: (R: ExamRun) => Mark[]; /** итог словами, без ✦ и очков: их припишет Exam.done */ sum: (R: ExamRun) => string; pay?: (R: ExamRun) => number; /** норма: сколько нужно набрать, чтобы вызов был пройден (у low — срок в секундах); нет — хватит 1 */ need?: number; hold?: boolean; /** рекорд — меньше лучше (время, урок 263) */ low?: boolean }
/** Уровень с проверками глав: какая глава — проверка, текущая глава и состояние потока (core.js Exam) */
interface ExamStage { chap: number; exCh: number; exRun?: ExamRun | null; exRes?: Record<string, number>;
  exShow?: (() => void) | null; examCh(ch: number): boolean; kn?: number; cheated?: boolean }
