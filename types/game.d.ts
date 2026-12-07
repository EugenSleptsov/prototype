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

/** Испытание ★ (pickStars / tickStars в core.js); st: 0 — идёт, 1 — выполнено, -1 — провалено */
interface Star { t: string; ok?: () => boolean; bad?: () => boolean; atEnd?: boolean; can?: () => boolean; grp?: string | string[]; st: number }

// ---------- общее (core.js) ----------

/** Вспышка или кольцо в мире (fxRing / fxFlash) */
interface Fx { x: number; y: number; r0: number; r1: number; t: number; dur: number; c: RGB; kind: 'ring' | 'flash' }
/** Фишка в строке: [текст, [цвет фона, прозрачность], цвет текста, зачёркнуто] */
type Chip = [string, [RGB, number], RGB, boolean?];
/** Состояние панели задания у этапа (hudTask): прошлые галочки шагов и ★, вспышка «✓ …», когда закрыт шаг */
interface TaskPanel { ds?: boolean[]; ss?: number[]; fl?: { txt: string; c: RGB; at: number }; doneAt?: number;
  /** лестница «как»: ключ шага, с какого G.T стоит, лучшее p и галочки, шаги с показанной паузой «Как выполнить» */
  hk?: string | null; hAt?: number; hp?: number; hi?: number; help?: string[];
  /** телеметрия: для какого шага уже ушло help1 (строка «как» раскрылась) */ h1?: string | null }
/** Строка сводки «Законы Вселенной»: научено (lv раз), ровный доход rate ✦/мин (acc — накоплено до 1 ✦),
 *  сколько принесла ✦ и ⚡, событий n, когда научено t0, последняя выплата fl, выплаты [время, ✦] за минуту */
interface UniRow { k: string; ic: string; name: string; lv: number; rate: number; acc: number; kn: number; en: number; n: number; t0: number; fl: number; log: [number, number][] }

/** Итоги уровня (tally): строки [подпись, значение, класс], доля Вселенной [сама, всего] */
interface TallyData { name: string; rows: [string, string | number, string?][]; auto?: [number, number] | null; stars?: Star[];
  /** портрет (SVG), строка рекорда и текст конца — «Молекулы» (урок 146) */
  svg?: string; rec?: string; foot?: string }

/** Этап лестницы (STAGES в main.js) — то, что main.js и core.js вызывают у уровня. Необязательное — не у всех. */
interface Stage {
  key: string; name: string;
  /** частицы: ветка лептонов (I, II, III) завершена */
  lepDone?: boolean;
  /** цвет фона */
  bg: RGB;
  /** подсказка по управлению (HTML) */
  controls?: string;
  /** очки забега на входе в уровень (ставит advance) */
  scoreAt?: number;
  /** ✦ уровня — валюта (в очки не идут: очки — за вехи, core.js payMilestones) */
  kn?: number;
  /** задание уровня (шаги) и испытания ★ — вехи для очков; эпоха (частицы) */
  steps?(): { t: string; d?: boolean; np?: boolean }[];
  stars?: Star[]; ep?: number;
  /** оплаченные вехи этого забега (payMilestones) */
  paidRun?: number; paid?: Set<unknown>; mile?: { st: number; star: number };
  /** «Законы Вселенной» (core.js Uni): строки научённого; работает ли сейчас; где показать «+1 ✦» */
  uni?: UniRow[];
  uniOn?(k: string): boolean;
  uniOff?: Set<string>;
  doneAt?: number | null;
  uniSet?(k: string, on: boolean): void;
  /** открыто впервые в забеге — что дальше (строка на карточке открытия) */
  seeNext?(k: string): string;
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
  shopBusy?(): boolean;
  /** сколько px над лавкой занимают строки уровня (часы, остаток, счёт): сводка законов встаёт выше (урок 134) */
  restH?(): number;
  /** «Частицы»: школа жестов в прологе (пока идёт) и её конец (done — пройдена, иначе пропущена) */
  school?: unknown;
  endSchool?(done: boolean): void;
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
  /** первая пара e⁻ e⁺ рукой: летит прямо, не аннигилирует */
  calm?: boolean;
  /** родился во вспышке «Ливня» (время мира) — гаснет через FC_LIFE */ fcB?: number;
  /** летит в пузырь «Ложного вакуума» (calm поставил пузырь) */ wallC?: boolean;
  /** рождён твоим ударом: только такие бьют барьер (урок 194) */ own?: boolean;
  /** в стае зоопарка (tickZoo): движет стая, calm поставила она */ zoo?: boolean;
  /** кварк «Белого»: бросила Вселенная */ whQ?: boolean;
  /** «Белое»: когда этот кварк последний раз отскочил повтором (один повтор на кварк за секунду) */ whNo?: number;
  /** вне круга поля Хиггса: без массы, летит со скоростью света (calm поставило поле, урок 244) */ fzF?: boolean;
  /** «Каскад»: звено цепочки, рождённой финалом (осколки медленнее) */ csL?: boolean;
  /** след, в котором родился (звено цепочки распадов) */ trk?: Track;
  /** струя первого глюона, которую не исследовать: гаснет */
  veil?: boolean;
  /** гаснет (−1 — нет); «твоё» на виду, секунды; отброшен щитом; втягивается щитом */
  fade: number; mine: number; rep: number; /** отброшен ударом щита — уходит насовсем */ ej?: boolean; pull: number;
  /** рождена самой Вселенной (исследованное «Генерация X»), а не тобой */
  uni?: boolean;
  /** антикварк волны эпохи 4 */
  wave?: boolean;
  wv?: number;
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

type Prof = typeof PROF[number];
/** Разогрев: зона PROF, температура k (T = k·1 ТэВ), сколько света (heat) */
type Heat = Omit<Prof, 'k'> & { i: number; k: number; heat: number };

/** Пролог: инфлатон в чаше (mkInf) */
/** Чаша с шариком (пролог и «Рогатка» школы): u — положение (доля полуширины, край — 1), v — скорость, A — размах;
 *  hold, p0, pull — рогатка; flash — вспышка дна; snapFx, snaps — вылеты за край; good — размахов у края;
 *  out — сколько ещё падает за краем, ox — за каким; top — докуда долетел в последний раз */
interface Bowl { u: number; v: number; A: number; hold: boolean; p0: [number, number]; pull: number; flash: number; snapFx: number; snaps: number; good: number; out: number; ox: number; top: number; /** прошёл середину чаши с последней остановки */ sw: boolean; /** пойман, долетев от середины: докуда долетел */ cTop: number;
  /** тугая резинка (школа): kS — докуда лёгкая [тянешь влево, вправо], tight — тянешь дальше */ stiff?: boolean; kS?: [number, number]; tight?: boolean }
interface Inf extends Bowl {
  H: number; t: number; idle: number; go: boolean;
  pick: Heat | null; zone: number;
  /** сколько пар создано каждого класса света */
  made: number[];
}

/** След события: вершина с лучами осколков */
interface Track {
  x: number; y: number; t: number; life: number; sps: string[];
  parent: string | undefined; col: RGB | undefined;
  angs: number[]; dsp: [string, boolean, number, number | undefined][];
  rec?: boolean;
  rx?: Rx;
  /** след, где родился распавшийся (звено цепочки) */ src?: Track;
  /** номер звена снятой вершины: 1 + звено снятого родителя */ dep?: number;
}
/** надпись без паузы (урок 227): цель, текст, цвет, возраст */
interface Capt { o: { x: number; y: number; r?: number; rad?: number; dead?: boolean; scr?: () => number[] }; txt: string; c: RGB; t: number; /** сколько живёт, с (Infinity — пока keep) */ L?: number; /** урок 230: висит, пока верно */ keep?: () => boolean }
interface Float { x: number; y: number; t: number; txt: string; c: RGB; sz: number }
interface Hot { x: number; y: number; t: number; sp: string; done?: boolean }
/** горячая область на карте частиц: центр, радиус, возраст и срок */
interface HotZone { x: number; y: number; r: number; t: number; L: number; em?: number; /** первая жизнь: доля остатка — кольцом (урок 191) */ L0?: number }
interface Ripple { x: number; y: number; t: number }
/** возмущение в источнике (урок 108): зона, вид квантов отклика, точка клика, возраст */
interface Pert { z: HotZone; sp: string; x: number; y: number; t: number; done?: boolean }
/** Эпоха 4: волна антивещества (cur — летящая сейчас) */
/** edu — впервые первая волна учебная (две медленные античастицы) */
interface Wave { n: number; cd: number; dir: number | null; cur: { list: Q[]; /** вся волна, с погибшими */ all: Q[]; t: number; eaten0: number; /** съедено антикварками этой волны */ lost: number } | null; edu?: boolean }
/** Тройка, сбережённая Вселенной */
interface Safe { a: number; r: number; w: number; t0: number; q: string[] }
interface Stored { fl: string; col: number; res?: boolean }
interface Handoff { x: number; y: number; vx: number; vy: number; fl: string; col: number }
/** Сгусток поля в школе жестов: k — проявление 0…1, look — его надо «посмотреть», cap — держит поле */
interface FieldBlob { x: number; y: number; vx: number; vy: number; ph: number; k: number; look: boolean; cap: boolean; dead: boolean;
  /** вид (урок 184): '' обычный, look, heavy/mid/light — каскад, ph, sq, circ, bit */ kd?: string; /** сколько ещё живёт и сколько жил всего, с */ life?: number; L?: number; /** летит своим ходом */ fly?: boolean; /** снят в «Распаде» (и квадрат-глюон) */ snap?: boolean; /** вершина (vtx, урок 187): чей распад и лучи осколков */ of?: string; angs?: number[];
  /** частица исхода удара (pt, урок 188): символ, цвет, античастица, струя */ nm?: string; c?: RGB; anti?: boolean; jet?: boolean }
/** Школа жестов (пролог): сцена i (SCHOOL), n — сгустков пройдено, press/hold — нажатие, at — когда взята пара, cap — пара в поле,
 *  lv — ступень силы, done — пауза после жеста, re — новая пара через, miss — промахов */
interface School { i: number; t: number; /** время сцены */ st: number; idle: number; n: number; fl: FieldBlob[]; press: boolean; hold: number; at: number; ang: number; cap: FieldBlob[] | null; lv: number; done: number; re: number; miss: number;
  /** бросков рогатки в сцене */ thr: number; /** разжал: сколько ещё сгустки летят, пока не потянутся обратно */ back: number; /** время сцены, раньше которого стоп-кадр не встанет (надписи стихнут) */ qt: number; /** чаша «Рогатки» */ bw: Bowl | null;
  /** снятые виды каскада */ got: string[]; /** часть «Рогатки»: 0 слегка, 1 до края, 2 перетянуть, 3 вывалился */ sp: number; /** первый разворот после броска */ top1: boolean; /** таймер: новый каскад, ожидание стоп-кадра */ cw: number; /** сцена ждёт свой стоп-кадр */ wait: boolean;
  /** урок 187: квадрат снят (глюон), стоп-кадр следа показан, фотонов «Рогатки», стоп-кадр света показан; sp 3 — играет */ sqG?: boolean; vtx1?: boolean; ph?: number; ph1?: boolean; /** урок 191: бросков со светом в «Рогатке», этот бросок уже засчитан */ pt?: number; ptc?: boolean; /** урок 229: в «Распаде» первый тяжёлый уже влетел (после кадра) */ casc1?: boolean }
interface CoachPick { kind: string; o?: Q; o2?: Q; el?: HTMLElement }
interface Coach { idle: number; t: number; kind: string | null; o?: Q | null; o2?: Q | null; el?: HTMLElement | null }
/** Освоенные жесты (подсказки гаснут) */
interface Learn {
  absorb?: boolean; pert?: boolean; snap?: boolean; snapNew?: boolean; hold?: boolean; smash?: boolean; lv?: boolean; throw?: boolean; drop?: boolean;
  hit?: boolean; heavy?: boolean; pair2?: boolean; ann?: boolean; buy?: boolean; shield?: boolean; pulse?: boolean; recol?: boolean; vtx?: boolean;
  /** первая покупка в лавке показана сценой обучения */
  taught?: boolean;
}
/** Статистика эпохи для испытаний */
interface EpochStat { pairs: number; thr: number; thr2?: number; empty: number; kinds: number; dry: number; eaten: number; recol: number; waves: number; ann?: number }
/** Исследование в лавке ✦ */
interface Research { k: string; ic: string; name: string; cost: number[]; about: (l: number) => string; /** нужно для задания эпохи (порядок в лавке) */ nd?: boolean }
/** Строка лавки: исследование (r) или улучшение детектора за ★ (up); c — цена, pri — нужно для задания */
type ShopItem = { r: Research; c: number; pri: boolean };

/** Состояние уровня частиц: всё, что заводят enter() и эпохи. Объявлено здесь, чтобы tsc ловил опечатки в this.поле. */
interface ParticlesState {
  /** все объекты мира */
  p: Q[];
  /** время уровня, с; температура (ГэВ) и стартовая после разогрева */
  t: number; T: number; T0: number; heat: number;
  /** поле Хиггса 0…1 и его таймер (−1 — ещё не застыло), центр решётки */
  hig: number; higT: number; higC: { x: number; y: number };
  ripples: Ripple[]; ripCd: number;
  /** ускорение времени (Enter — ×4) */
  ff: number;
  /** уровень кончился, идут итоги */
  advanced: boolean;
  gOn: boolean; full: boolean; spCd: number;
  /** свет создан (пролог позади) */
  lit: boolean; litT: number;
  /** уровни исследований (ph, g, coll, cp и «X сам» по видам) */
  rs: Record<string, number> & { ph: number; g: number; coll: number; cp: number };
  safe: Safe[]; saveCd: number; autoT: number;
  inf: Inf;
  heatBest: LBEntry | null; heatRes: { T0: number; pts: number; place: number; n: number; rec: boolean } | null;
  heatWorld: { score: number } | null;
  /** поймано фотонов по классам; последний пойманный — для вспышки в трекере */
  caught: number[]; caughtFx: number; caughtAt: number;
  phSeen: Set<number>;
  /** ✦ добыто и потрачено */
  kn: number; spent: number; uni: UniRow[];
  epClock: number; epKn0: number; doneAt: number | null; lvlTotal: number;
  /** была отладка — без рекордов */
  cheated: boolean;
  school: School | null;
  /** глава эпохи 1, чья лента уже показана */
  chap: number;
  inVoid: boolean; voidT: number;
  focus: Focus | null; holding: boolean; hold: number; shield: number;
  learn: Learn; coach: Coach; coachSeen: Set<string>; hzIdle: number; nudgeT: number; smashN: number; unsnapHits: number;
  /** что уже показано стоп-кадром (Spot) в этом забеге; когда жест «зажми у двух» не вышел */
  spotted: Set<string>; missT: number;
  /** энергия детектора ⚡ */
  en: number; enFx: number; enGain?: number;
  shotCd: number; shotFx: number;
  tracks: Track[]; floats: Float[]; capts: Capt[]; captAt: Record<string, number>;
  seenN: Record<string, number>;
  ejected: number;
  /** эпоха 0…3 */
  /** обучение эпохи 1: свет вспышки (сколько, когда кончился), пойманный после закона и у источника, соединение открыто, вспышки трат ⚡ */
  stashN: number; outAt: number; lawCaught: number; hzCaught: number; joinOk: boolean;
  /** финал главы 1 «Ливень» (ExamRun: s — счёт с комбо, c — цепочка, at — F.t последнего пойманного; Exam.hit/mul): st 0 ждёт, 1 идёт, 2 сделан */ fc: ExamRun & { st: number }; /** закон «Свет» ещё показывают: счёт нового света ждёт */ lawWait: number;
  /** финал главы 3 «Белое»: ячейки цвета q, белых троек n */ wh: { st: number, t: number, n: number, q: { fl: string, col: number }[], idle: number, cd?: number, no?: number, rep?: number, burst?: number, fx?: { t: number, q: { fl: string, col: number }[], b: boolean } };
  /** поле Хиггса кругами и вызов «Хиггс» (урок 244): st 0 — до вызова, 1 — вызов, 2 — поле везде; круги z, доля тора cov, ближайшее место без поля gap; бозонов на вызове n */ hg: { st: number, t: number, n: number, idle: number, cd: number, cov: number, /** скорость роста на вызове */ v?: number, covCd?: number, doneT?: number, /** с вне поля, когда шагу нужно вещество */ out?: number, gap?: { x: number, y: number } | null, z: { x: number, y: number, r: number }[] };
  /** финал главы 5 «Каскад»: ✦ n, снятых вершин v, длиннейшее звено k */ cs: { st: number, t: number, n: number, k: number, v: number, cd: number, idle: number };
  /** финал главы 6 «Волны»: отброшено антикварков n, отбитых волн w, съедено кварков lost; go — задание главы сделано, ждёт проверку */ aw: { st: number, t: number, n: number, w: number, lost: number, go: boolean };
  /** финал главы 2 «Ложный вакуум» (урок 247): пузырь растёт к детектору */ wall: { st: number, x: number, y: number, /** радиус пузыря */ r: number, hp: number, hits: Record<string, number>, fx: number, idle?: number, off?: number, hitT?: number, /** до следующего укуса ⚡, с */ cd?: number, /** забрал ⚡: когда и откуда (урок 231) */ drT?: number, fxX?: number, fxY?: number }
  spendFx: { k: number, t: number, c?: RGB }[];
  ep: number; epDone: boolean; epGap: number; /** пол T передышки, взят на входе в неё */ gapFl: number | null; bannerFor: number; banner: number; epT: number;
  pairs: number; handSp: Set<string>; strongAt: number | null; decSeen: Set<string>; tries: Record<string, number>;
  hot: Hot[]; hotCd: number; hz: HotZone[]; hzCd: number; hzSeen: boolean; annAt: AnnAt | null; /** урок 192: первая аннигиляция ждёт спокойного момента; глава сделана и ждёт ленту; когда началась глава */ annMem?: AnnAt | null; /** урок 193: глава проверки, чей отсчёт идёт; сколько отсчитано */ exCh: number; exT: number; /** урок 195: счёт вспышек e⁺e⁻ закона — платит каждая E_FLASH_N-я */ eFl?: number; chPend?: boolean; chapAt?: number; trioN: number; cz: HotZone[]; czCd: number; czSeen: boolean; perts: Pert[]; uniOff: Set<string>;
  /** эпоха 4: запас кварков в детекторе */
  stock: number; stockQ: Stored[]; soupCd: number;
  /** u и d, что Вселенная накопила к эпохе 4 (фора) */
  udRes: string[]; eRes: number; eN: number; forgedQ: string[];
  /** таймер запаса u/d; когда t Вселенной последний раз зарядил ⚡ (время уровня) */
  udT: number; tAt: number;
  handoff: Handoff[] | null; stockOut: boolean; finale: number;
  /** эпоха 4 остыла, а цели нет — уровень дальше без бонуса */
  failed: boolean;
  /** цели забега: эпоха 1 — что открыть, эпоха 3 — чьи распады снять */
  need0: string[]; need2: string[];
  st: EpochStat;
  /** состояние карточек задания (hudTask) */
  tk: TaskPanel;
  stars: Star[];
  wave?: Wave;
  /** исследование для текущего шага задания (кэш на кадр) */
  _pk: string | null | undefined; cxg: { sp: string, st: number, law?: string } | null; starsShown: boolean; lepDone: boolean; /** «Асимметрия» уже была в лавке эпохи 4 */ cpOpen: boolean;
}

/** Шаг задания эпохи (hudTask в core.js): t — заголовок, h — подсказка, d — выполнен, res — нужное исследование,
 *  items — галочки, p — [сколько, из скольких], s — что написать по выполнении */
/** Шаг задания; rx — рецепт значками (что с чем столкнуть и с какой силой) */
/** аннигиляция в кадре: где и кто с кем (повтор в стоп-кадре) */
interface AnnWho { sp: string; anti: boolean; c: RGB; lab: string }
interface AnnAt { x: number; y: number; r: number; t: number; a: AnnWho; b: AnnWho; q: string; anim: (t: number, x: number, y: number, R: number) => void }
interface Step { t: string; /** значки мыши у заголовка через пробел: 'hold release' */ g?: string; /** ключ шага, когда заголовок живой (счёт, заказ, время): лестница «как» и Known не по заголовку */ k?: string; h?: string | null; /** подробнее, чем h, — для паузы «Как выполнить» */ hx?: string; /** идёт само — без лестницы «как» */ wait?: boolean; /** свободная игра перед проверкой: карточка показывает шаг, а не «Задание выполнено» (урок 193) */ free?: boolean; s: string; d: boolean; /** глава эпохи 1 */ ch?: number; /** какую частицу ждёт шаг (стоп-кадр новой частицы: «шаг пока другой») */ sp?: string; /** без очков забега */ np?: boolean; res?: string | null; items?: [string, boolean][]; p?: [number, number]; /** продвижение без полоски (счётчики, связи, доля): рост сбрасывает лестницу «как» */ pr?: number; /** свои пороги лестницы [строка, пауза] — шаг под часами */ ht?: [number, number]; rx?: Rx }

// ---------- проверка главы (core.js Exam, урок 193 и С1) ----------

/** Идущая проверка: ключ, глава, секунды; счёт s, удач n, цепочка комбо c (лучшая best, последняя удача в at); cd, m — для уровня */
interface ExamRun { k: string; ch: number; t: number; s: number; n: number; c: number; best: number; at: number; cd: number; m: number }
/** Плашка проверки: сколько осталось (null — без срока) и счёт */
interface ExamHud { left: number | null; /** часы с нуля вместо отсчёта (урок 248) */ up?: number; items: string[] }
/** Описание проверки уровня: имя, ключ рекорда LB, срок T (null — без срока: тогда left), что считается (hud, sum, pay) и как идёт
 *  (start, tick, over); hold — экран итога уровень покажет сам (exShow) */
interface ExamSpec { k: string; n: string; lb: string; T: number | null; left?: (R: ExamRun) => number | null;
  start?: (R: ExamRun) => void; tick?: (dt: number, R: ExamRun) => void; over?: (R: ExamRun) => boolean;
  hud: (R: ExamRun) => string[]; sum: (R: ExamRun, pay: number) => string; pay?: (R: ExamRun) => number; hold?: boolean; /** рекорд — меньше лучше (время, урок 263) */ low?: boolean }
/** Уровень с проверками глав: какая глава — проверка, текущая глава и состояние потока (core.js Exam) */
interface ExamStage { chap: number; exCh: number; exT: number; exPreAt?: number; exRun?: ExamRun | null; exRes?: Record<string, number>;
  exShow?: (() => void) | null; examCh(ch: number): boolean; kn?: number; cheated?: boolean }
