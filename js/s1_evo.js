"use strict";
/* Уровень 3. Ядра — «Эволюция ядра» (автор 03.12, уроки 156–160; спецификация — design/3_nuclei_evolution.md).
   Прежний уровень с рогаткой заменён в v294; ядро, барьер и хрупкость — s1_nuclei.js.
   Ты одна частица: выбираешь протон или нейтрон, ведёшь её сам и растёшь по схеме p, n → ²H → ³H / ³He → ⁴He.
   С кем встретился, тем и стал. Жёсткий свет и слишком сильный удар — шаг назад (смерти нет).
   - вести: к курсору или пальцу; рывок: держать и отпустить (сенсор: ◉), тратит энергию;
   - протон и ядра чувствуют поле: к минусу тянет, от плюса отталкивает; нейтрон не чувствует, но живёт EV_NLIFE;
   - сгустки энергии — запас и на рывок, и на слияние (EV_NEED): потратить сейчас или расти. Крупные кружат у электронов;
   - ямы (шаг 2, урок 157): край тянет и разгоняет, со склона выход только рывком, на дне без энергии затягивает; в ямах
     крупные сгустки, за ними тень от лучей. Законы — за ✦, шестиугольниками на поле (урок 354), энергия — только на рывок и слияние (урок 336);
   - залётные частицы (шаг 3, урок 158): пионы меняют p и n местами, мюон закрывает заряд — боковая ветка μD;
   - пять глав (шаг 4, урок 159), у трёх глав вызовы: «Гроза света», «Барьер», «Четверть», у каждого норма EV_FNEED. Ядро тяжелее
     дейтерия держится с главы 3 (дейтериевое горлышко). Гелием ты проводник: берёшь ядро и ведёшь его по той же схеме. В конце
     остывает, и ты ловишь два электрона: это обычные шаги. Вызовов «Встреча» и «Атом» нет (автор 23.12, урок 324): первый учил тому
     же действию, что «Четверть», а во втором исход решал случай;
   - Вселенная повторяет твой путь: чем ты стал, то начинает попадаться.
   Исходы ударов, барьер и хрупкость — Nuclei.judge. */
// плотности на весь тор (сторона ≈ 87): частицы разрознены, в кадре 16:9 — около десятка
const EV_P = 70, EV_N = 20, EV_E = 22, EV_CL = 60;
// ямы: сколько, радиусы края, склона и дна; крупных сгустков в каждой, сколько дают, через сколько секунд вернутся
// яма, проглотив частицу, выбрасывает кольцо жёсткого света (автор 07.12: «ямы если что-то съедают, частицы, то выпускают
// фиолетовые фотоны вокруг, то есть опасность такая есть», урок 286): лучей, их жёсткость, не чаще раза в … с у одной ямы
// замер 120 с у ямы: 23 проглоченных (16 ядер, 7 электронов) — при 3 с и с электронами ~10 выбросов в минуту; теперь только ядра и
// залётные, раз в 20 с у ямы
const EV_ERN = 8, EV_ERE = 9, EV_ERCD = 20, EV_ERW = .8;
const EV_W = 6, EV_WR = 6, EV_W2 = 3.4, EV_W1 = 1.1, EV_WC = 5, EV_GETW = 12, EV_WOFF = 25;
const EV_WE = 5, EV_WS = 6.9, EV_WM = 10; // скорость, с которой тянет: у внутреннего края, в начале склона, потолок у дна
const EV_SL = 1.1, EV_SLT = 2.5, EV_DRAIN = 5; // праща: сколько кружить в крае, сколько хранится; дно пьёт энергии в секунду
// законы: цена в ✦, и каждый купленный поднимает её остальным на EV_LAWUP: сколько ни принеси из «Адронов», на все не хватит.
// Предлагаются по три, в случайном порядке; за обычный забег купишь два, ещё по одному дарят «Гроза» и «Барьер», пройденные по норме,
// и до двух приносят большие клубки в стороне, распутанные в «Адронах» (EV_GIFTN)
// До урока 336 цена была в энергии, а ✦ на уровне потратить было не на что
const EV_LAWUP = 60;
// покупки на поле: радиус шестиугольника, пауза между ними, сколько закон ждёт за кадром, прежде чем уступить место другому
const EV_SZR = 1.6, EV_SZT = 1.2, EV_SZO = 45;
const EV_LAWS = /** @type {Record<string, { ic: string, name: string, about: string, c: number }>} */ ({
  pull: { ic: '◎', name: 'Притяжение', about: 'сгустки рядом летят к тебе', c: 40 },
  sling: { ic: '↻', name: 'Праща', about: 'в яме разгон вдвое быстрее', c: 40 },
  scr: { ic: '▦', name: 'Экран', about: 'чужие заряды толкают слабее и только вблизи', c: 50 },
  tun: { ic: '⇝', name: 'Туннель', about: 'барьер пробивается рывком на четверть слабее', c: 60 },
  bond: { ic: '⛨', name: 'Связь', about: 'раз в 25 с выдержишь удар луча', c: 70 },
  cat: { ic: 'μ', name: 'Мюонный катализ', about: 'мюон остаётся с тобой до гелия-4', c: 50 },
});
// гелию эти законы не нужны: барьеров перед ним больше нет, а мюон он не держит (REVIEW_NEON_10 б9)
const EV_LAWHE = new Set(['tun', 'cat']);
const EV_BOND = 25;
// залётные частицы (урок 158): знак, заряд, сколько живут (с), радиус, вес при выборе; dec — во что распадается. Пион белый (кварк и
// антикварк вместе), мюон — цвета своего поколения. Есть в любом забеге: прежде их открывали законы «Частиц», тех законов больше
// нет, и с v445 не залетало ничего; тау и гипероны (Λ, Σ, Ξ, Ω, Λc, Λb) убраны: они повторяли «Адроны» (автор 22.12, урок 320).
// Упрощение: к третьей минуте их почти не осталось, и живут они доли секунды
const EV_X = /** @type {Record<string, { s: string, q: number, T: number, r: number, w: number, c?: number[], dec?: string }>} */ ({
  mu: { s: 'μ⁻', q: -1, T: 20, r: .2, w: 3, c: [255, 210, 122] },
  'pi-': { s: 'π⁻', q: -1, T: 12, r: .24, w: 1.5, dec: 'mu' },
  'pi+': { s: 'π⁺', q: 1, T: 12, r: .24, w: .8 },
});
const EV_XT = 8, EV_XN = 3, EV_XV = 2.2; // раз в сколько секунд залетает, сколько их разом, скорость
const EV_PIE = 3.2; // жёсткость двух лучей: в них вспыхивает π⁰ после обмена пионом
const EV_V = 6.5, EV_NLIFE = 45; // скорость ведения; жизнь нейтрона: за 90 с распасться не успевал никто, и выбор был без риска (REVIEW_NEON_10 б9)
// поле: сила на единицу заряда, дальность (плазма экранирует); электрон — тот же закон со знаком минус
const EV_K = 13, EV_R = 4.5;
// рядом с чужим плюсом энергия уходит на отталкивание (урок 166): в секунду за заряд вплотную, дальность, потолок
const EV_QD = 1.8, EV_QR = 2, EV_QM = 5;
// в «Адронах» распутаны и клубки в стороне (урок 334): столько энергии на старте за каждый нуклон сверх TH_HAND, и за каждые EV_GIFTN сверх —
// закон даром. Клубок в стороне даёт TG_HANDS = 4 нуклона, значит один клубок — один закон, два и три — два (урок 369)
const EV_OWN = 3, EV_GIFTN = 4;
const EV_CAP = 100, EV_E0 = 10, EV_GET = 2, EV_GETE = 4; // энергия: потолок, запас на старте, сгусток и сгусток у электрона
// сколько энергии нужно для шага вверх (по числу нуклонов): меньше — отскок. Без порога схема проходилась за 7 секунд
// (проба ботом 03.12): встреч вокруг много. Упрощение: в природе слияние энергию отдаёт, здесь запас — это твой разгон
const EV_NEED = /** @type {Record<number, number>} */ ({ 1: 40, 2: 65, 3: 80 });
const EV_HIT = 8, EV_COMP = 2.5; // жёсткий луч бьёт одиночный заряженный протон: −энергия (нейтрон луча не замечает)
const EV_D0 = 9, EV_D1 = 22, EV_DT = .55, EV_CHG = 1.1, EV_DC0 = 6, EV_DC1 = 30; // рывок: скорость, длительность, зарядка, цена
const EV_TAP = .14; // короче — случайное нажатие, не рывок
// выбор, кем быть: клик (касание) не дальше этого от тела выбора — выбор; стоишь посередине, туда тянет, если сдвинуло
const EV_PICKR = 1.6, EV_PICKB = 3;
const EV_G = 2.2, EV_GV = 10, EV_GE = 6; // свет: лучей в секунду на старте, скорость, жёсткость
const EV_INV = 1.6, EV_END = 6;
// вызовы: норма (волн мимо, ударов, ядер). Набрал — ✦, очки и закон в подарок; нет — вызов не пройден, уровень идёт дальше (урок 336).
// Набрал в EV_FTOP раз больше нормы — больше очков уже не будет (Exam.grade), и «Барьер» с «Четвертью» кончаются раньше срока.
// EV_FPAY — ✦ за каждую волну, удар и ядро пройденного вызова
const EV_FNEED = /** @type {Record<string, number>} */ ({ storm: 6, bar: 8, four: 5 }), EV_FTOP = 2, EV_FPAY = 3;
// жёсткий свет «Четверти»: лучей в секунду, опасен только ядру, которое ведёшь (REVIEW_NEON_10 б12: вызов был прогулкой)
const EV_FG = 1.1;
// главы: на экране «Глава M из 5», .5 — вызов главы. EV_TT — сколько осталось от жара в главе (1 — старт)
const EV_CH = /** @type {Record<number, { n: string, line: string, fin?: string, need?: number }>} */ ({
  1: { n: 'Кто я', line: 'Ты одна из частиц в горячей смеси. Выбери, кем начать: протоном или нейтроном. Каждая встреча будет менять тебя.' },
  2: { n: 'Горлышко', line: 'Ты дейтерий, и жёсткий свет может тебя разбить. Продержись, пока не станет холоднее: у края ямы лучей меньше, от фиолетовых уходи.' },
  2.5: { n: 'Гроза света', line: 'На тебя идут десять волн света, и рывком сквозь них не пройти. Пунктир заранее показывает лучи: найди в стене просвет и встань в него.', fin: 'storm', need: EV_FNEED.storm },
  3: { n: 'Развилка', line: 'Стало прохладнее, и дейтерий может расти. Нейтрон сделает его тритием, протон гелием-3. Протон отталкивает, его пробивают рывком.' },
  3.5: { n: 'Барьер', line: 'Пробей рывком как можно больше протонов за 45 секунд. Зажми, наведи курсор и отпусти. Разгон у края ямы удваивает удар.', fin: 'bar', need: EV_FNEED.bar },
  4: { n: 'Гелий', line: 'Гелий-4 самый прочный из лёгких: свет его не разбивает. Стань им, а потом доведи до гелия другие ядра.' },
  4.5: { n: 'Четверть', line: 'Доведи до гелия как можно больше ядер за 60 секунд. Фиолетовый луч разобьёт ядро, которое летит с тобой. Уводи его в сторону или прячься за ямой.', fin: 'four', need: EV_FNEED.four },
  5: { n: 'Остывание', line: 'Стало холодно, и ядро может удержать электроны. Подлети к электрону медленно и побудь рядом. С двумя ты станешь целым атомом.' },
});
const EV_CHN = 5, EV_TT = /** @type {Record<number, number>} */ ({ 0: 1, 1: 1, 2: .92, 2.5: .9, 3: .55, 3.5: .5, 4: .38, 4.5: .36, 5: .04 });
// надписи вместо пауз (автор 07.12: «в уровне Ядра слишком много прерываний в виде пауз», урок 286): бот ловил 17–19 пауз,
// из них 10 за первые 40 с. Пауза осталась новому понятию (кто ты, поле, яма, барьер, повтор Вселенной, редкие частицы) и
// опасности (жёсткий свет); отклик на сделанное («Ты стал …», «Готов к слиянию»), неудача и совет — надпись, игра идёт
const EV_NOTE = new Set(['Сгустки энергии', 'Нужна энергия', 'Слишком горячо', 'Отталкивание ест энергию', 'Готов к слиянию', 'Ты стал дейтерием', 'Ты стал тритием', 'Ты стал гелием-3', 'Ты стал гелием',
  'Шаг назад', 'Энергия кончилась', 'Разгон', 'Затянуло', 'Ты стал протоном', 'Ты стал нейтроном', 'Пион сделал тебя протоном', 'Электрон держится',
  'Холодный электрон', 'Нейтрон не чувствует поля', 'Проводник']);
const EV_NOTE_BAD = new Set(['Нужна энергия', 'Слишком горячо', 'Отталкивание ест энергию', 'Шаг назад', 'Энергия кончилась', 'Затянуло']); // неудача — тёплым красным
const EV_FT = /** @type {Record<string, number>} */ ({ storm: 40, bar: 45, four: 60 }); // секунд вызова: самое большее
// стена волны — во весь кадр и шире: полуширина EV_WALL радиусов кадра. Была ±13,5 при радиусе кадра ~9: до удара 2,3 с,
// бегом и рывком уходили за край стены (автор 07.12: «вызов гроза, там всего 10 лучей, и можно просто убежать вбок», урок 286)
const EV_WALL = 3.8;
const EV_FB = 1.7, EV_WAVES = 10, EV_WEV = 3.2, EV_WARN = 1.4, EV_GAP = 1.9, EV_STEP = 1.5; // волны: сколько, раз в с, предупреждение, полупросвет, шаг лучей
// просвет — в стороне от тебя, не ближе и не дальше: стоишь на месте — волна заденет всегда (раньше без рук проходило 3 из 10, урок 336)
const EV_GAPO = [2.4, 5.5];
const EV_SHADE = 3, EV_HOLD = 15, EV_ED = 1.2, EV_EV = 3.6, EV_ET = [2, 4]; // тень у ямы, удержаться дейтерием; электрон: запас до ядра, скорость, секунды для первого и второго
const EV_FN = /** @type {Record<string, [string, string, string]>} */ ({ storm: ['волна', 'волны', 'волн'], bar: ['удар', 'удара', 'ударов'], four: ['ядро', 'ядра', 'ядер'] });
const evN = (n, f) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? f[0] : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? f[1] : f[2]}`;
const EV_C = [255, 214, 120], EV_HARD = [205, 150, 255];
const EV_FORM = { '1,0': 'протон', '0,1': 'нейтрон', '1,1': 'дейтерий', '1,2': 'тритий', '2,1': 'гелий-3', '2,2': 'гелий-4' };
const EV_SIDE = /** @type {Record<string, string>} */ ({ mu: 'μD', at: 'He' }), evSym = k => EV_SIDE[k] || nsym(k);

const Evo = {
  ...Capts, // надписи без паузы (core.js): отклик на сделанное и неудача — не стоп-кадр (автор 07.12, урок 286)
  key: 'nuclei', name: 'Ядра', bg: [22, 8, 40], act: 'держать: рывок',
  controls: 'Вести частицу · зажать и отпустить: рывок',
  // «Туннель» — барьер ниже для тебя; с мюоном барьера нет
  vBar(a, b) { return this.mu && (a === this.me || b === this.me) ? 0 : Nuclei.vBar(a, b) * (this.has('tun') && (a === this.me || b === this.me) ? .75 : 1); },
  has(k) { return this.laws.has(k); },
  gest() { return { obj: 'лететь в частицу: встреча', empty: isTouch() ? 'палец ведёт, ◉ держать и отпустить: рывок' : 'курсор ведёт, зажать и отпустить: рывок' }; },
  mk: Nuclei.mk, float: Nuclei.float, drawNuc: Nuclei.drawNuc, coulomb: Nuclei.coulomb, split: Nuclei.split, vMax: Nuclei.vMax, fragile: Nuclei.fragile,

  enter(prev) {
    Object.assign(this, { o: [], g: [], es: [], cl: [], el: [], cb: [], floats: [], t: 0, clock: 0, doneAt: null, endCd: -1, kn: 0, spent: 0, uni: [],
      failed: false, banner: -1.5, advanced: false, cheated: false, npMsg: '', capts: [], captAt: {}, gT: 0, tk: {}, seen: new Set(), seenAt: {}, path: [],
      me: null, born: '', E: EV_E0, ch: null, was: false, held0: false, inv: 0, hd: [1, 0], f: [0, 0], cd: 3, w: [0, 0], wells: [], at: null, sl: 0, slT: 0, qd: 0, qT: 0, sd: false, sh: 0, suck: 0, laws: new Set(), offer: [], ex: [], xT: 6, xSeen: new Set(), mu: null, chap: 0, sling0: 0, fin: null, fins: {}, cargo: null, gift: 0, bought: 0, zs: [], zT: 0, zSeen: false, Tv: 1, waves: [], en: 0, eAng: 0, et: 0, eHot: null, shade: 0, hold: 0, he: null, yEnd: null, nLife: EV_NLIFE, idle0: false, giftH: 0,
      st: { back: 0, light: 0, shat: 0, bounce: 0, dash: 0, got: 0, pit: 0, rich: 0, sling: 0, laws: 0, mu: 0, muF: 0, pi: 0, led: 0 } });
    this.offer = Object.keys(EV_LAWS); for (let i = this.offer.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [this.offer[i], this.offer[j]] = [this.offer[j], this.offer[i]]; }
    this.hr = prev && prev.hr != null ? (typeof prev.hr === 'function' ? prev.hr() : prev.hr) : 1.4;
    P.vx = P.vy = 0; P.dashT = 0; if (!prev) P.x = P.y = 0;
    // твои нуклоны из «Адронов» — на своих местах, ×CARRY_K рядом; доля нейтронов среди них — и для Вселенной
    let mp = 0, mn = 0;
    if (prev && prev.groups) for (const grp of prev.groups.values()) {
      if (grp.kind !== 'p' && grp.kind !== 'n') continue;
      const isP = grp.kind === 'p', c = centroid(grp.m); if (isP) mp++; else mn++;
      const o = this.mk(isP ? 1 : 0, isP ? 0 : 1, c.x, c.y); o.src = grp; o.mine = true;
      for (const [x, y] of carryAt(c.x, c.y, 2.4, CARRY_K.nuclei - 1)) this.mk(o.Z, o.N, x, y).mine = true;
    }
    this.nFrac = !prev || !prev.groups ? .25 : mp + mn >= 2 ? clamp(mn / (mp + mn), N_FRAC[0], N_FRAC[1]) : N_FRAC[0];
    this.nWant = Math.round(EV_N * this.nFrac / .25);
    const more = Math.max(0, mp + mn - TH_HAND); this.E = Math.min(EV_CAP, EV_E0 + EV_OWN * more); this.gift = this.giftH = Math.min(2, Math.floor(more / EV_GIFTN));
    // чем «Адроны» отозвались здесь: скажем, когда игрок уже выбрал, кем быть
    if (prev && prev.groups) {
      const pc = Math.round(this.nFrac * 100), few = this.nFrac < .23 ? ', поэтому искать их придётся дольше' : this.nFrac > .27 ? ', поэтому искать их легче' : '';
      this.npMsg = mp + mn ? `Из «Адронов» с тобой пришли протоны и нейтроны: ${CARRY_K.nuclei * (mp + mn)}. Нейтронов в твоей Вселенной ${pc} %, а в нашей около 13 %${few}.${this.giftH ? ` Ты собрал больше обычного, поэтому начинаешь с запасом энергии, а ${this.giftH > 1 ? 'два закона получишь' : 'один закон получишь'} даром.` : more ? ' Ты собрал больше обычного, поэтому начинаешь с запасом энергии.' : ''}` : `Из «Адронов» с тобой никто не пришёл. Нейтронов мало (${pc} %), искать их придётся дольше.`;
    }
    const far = (m = 6) => { let p = torPos(0, true); for (let i = 0; i < 20 && Math.hypot(torD(p[0] - P.x), torD(p[1] - P.y)) < m; i++) p = torPos(0, true); return p; };
    // ямы: не у старта и не впритык друг к другу
    for (let i = 0; i < 400 && this.wells.length < EV_W; i++) { const [x, y] = torPos(0, true), d = o => Math.hypot(torD(o.x - x), torD(o.y - y)); if (d(P) > 15 && this.wells.every(w => d(w) > 20)) this.wells.push({ x, y, a: rnd(0, TAU) }); }
    const cnt = Z => this.o.filter(o => o.Z === Z).length;
    for (let i = cnt(1); i < EV_P; i++) { const [x, y] = far(); this.mk(1, 0, x, y).age = prev ? 1 : -Math.random(); }
    for (let i = cnt(0); i < this.nWant; i++) { const [x, y] = far(); this.mk(0, 1, x, y).age = prev ? 1 : -Math.random(); }
    for (const o of this.o) if (o.N) o.life = rnd(80, 220);
    for (let i = 0; i < EV_E; i++) { const [x, y] = far(); this.es.push({ x, y, vx: 0, vy: 0 }); }
    for (let i = 0; i < EV_CL; i++) { const [x, y] = far(3); this.clump(x, y, i % 2 === 0); }
    for (const w of this.wells) for (let i = 0; i < EV_WC; i++) this.cl.push({ x: w.x, y: w.y, t: rnd(0, 9), w, e: null, a: i * TAU / EV_WC, r: 1.5 + .38 * i, off: 0 });
    // выбор, кем быть: два тела рядом, кликни по одному (на узком экране — одно над другим, иначе подписи налезают)
    const tall = G.W < G.H, d = 3.4;
    this.choice = [['1,0', -1], ['0,1', 1]].map(([k, s]) => ({ k, x: P.x + (tall ? 0 : s * d), y: P.y + (tall ? s * d : 0) }));
  },
  // сгусток энергии: свободный или на орбите электрона (половина)
  clump(x, y, orb) { this.cl.push({ x, y, t: rnd(0, 9), e: orb && this.es.length ? this.es[Math.random() * this.es.length | 0] : null, a: rnd(0, TAU), r: rnd(.9, 1.6) }); },
  // луч волны через край мира не переходит — гаснет: на экранах вытянутее 2:1 (телефон) край стены выходил с другой стороны и бил в просвет
  // (ревью neon 29.12)
  wrap(L) { torWrap(this.g, L, g => { if (g.wv) g.dead = true; }); for (const l of [this.o, this.es, this.cl, this.ex, this.floats, this.wells, this.waves, this.zs]) torWrap(l, L); this.el = this.el.filter(e => !farOff(e)); if (this.choice) torWrap(this.choice, L); },
  T() { return this.Tv; },
  free(o) { return !o.dead && o !== this.me; },
  // пауза — только новому понятию и опасности; отклик на сделанное, неудача и совет — надпись у цели, раз за забег (EV_NOTE)
  spot(o, t, sub, r = 0, ok = null) { if (this.doneAt !== null) return; if (EV_NOTE.has(t)) { this.caption(o, sub, EV_NOTE_BAD.has(t) ? CAP_BAD : CAP_C, 'evo:' + t, CAP_LONG); return; } Spot.show(o, t, sub, r || Math.max(o.rad || 0, NU_R) * 2.4, ok); },
  spotOk() { return !this.ch && !this.advanced && !this.fin; }, // идёт вызов — понятия ждут его конца (урок 321)
  kMe() { return this.me ? nkey(this.me) : ''; },
  need() { return this.me && !(this.hot() && this.me.Z + this.me.N > 1) ? (EV_NEED[this.me.Z + this.me.N] || 0) * (this.mu ? .5 : 1) : 0; },
  // горячо: тяжелее дейтерия не держится (до конца главы 2)
  hot() { return this.chap < 3; },
  hotFor(a, b) { return this.hot() && a.Z + a.N + b.Z + b.N > 2; },
  ready() { return this.E >= this.need(); },

  // ---------- встречи ----------
  // как у «Ядер», но ³H + ³He дают гелий, а не литий: путь уровня ведёт к ⁴He
  outcome(a, b, sure) { return a.Z + b.Z === 3 && a.N + b.N === 3 ? { out: [[2, 2], [1, 0], [0, 1]] } : Nuclei.outcome.call(this, a, b, sure); },
  judge(a, b, v, sure) {
    const j = Nuclei.judge.call(this, a, b, v, sure);
    if (a === this.me && this.hotFor(a, b) && (j.kind === 'fuse' || j.kind === 'bar')) return { kind: 'hot', label: 'слишком горячо: дейтерию пока не вырасти', c: N_NO, why: 'слишком горячо' };
    return j.kind === 'fuse' && a === this.me && !this.ready() ? { kind: 'low', label: 'мало энергии для слияния', c: EV_C } : j;
  },
  // годится ли встреча с q сейчас: 0 — нет, 1 — касанием, 2 — рывком
  use(q) { const r = this.me && !this.fin && !this.hotFor(this.me, q) && this.outcome(this.me, q, .1); return !r || !r.out ? 0 : this.vBar(this.me, q) > 0 ? 2 : 1; },
  become(Z, N, why) {
    const old = this.me, k = Z + ',' + N;
    const o = this.mk(Z, N, P.x, P.y, P.vx, P.vy); o.age = 1; o.mine = true; o.held = true; // held: сила Кулона её не двигает (поле на неё — своё, field)
    if (Z === 0) { o.life = Math.max(EV_NLIFE / 2, this.nLife); o.life0 = EV_NLIFE; }
    if (old) { old.dead = true; old.into = o; }
    this.mu = null;
    this.me = o; this.path.push(k);
    if (!this.seen.has(k)) {
      this.seen.add(k); this.seenAt[k] = this.t; Codex.note('n:' + k);
      if (Z + N > 1) { this.kn += 10; this.float(o.x, o.y - 1, `НОВОЕ ${nsym(k)} ${EV_FORM[k]} +10 ✦`, [255, 215, 110], 16); }
    } else if (why) this.float(o.x, o.y - 1, why, [255, 190, 150], 15);
    return o;
  },
  pick(k) {
    const c = this.choice && this.choice.find(q => q.k === k); if (!c || this.me) return;
    this.born = k; this.choice = null; const [Z, N] = k.split(',').map(Number);
    P.x = c.x; P.y = c.y; P.vx = P.vy = 0; this.become(Z, N); this.inv = EV_INV;
    this.held0 = mouse.down; // кнопка выбора ещё зажата — это не рывок
    for (const q of this.o) if (q !== this.me && Math.hypot(q.x - P.x, q.y - P.y) < 6) q.nb = 3; // сразу после выбора — не встреча, а осмотреться
    fxRing(P.x, P.y, .3, GOLD, 3, .7); Sfx.play('grab'); Tips.did('evo:pick');
    this.float(P.x, P.y - 1.2, Z ? 'ты протон' : 'ты нейтрон', [255, 226, 150], 17);
    // что выбрал и что дальше: стоп-кадр в первый раз (после отпускания кнопки), потом — надпись и карточка шага
    if (Z) this.spot(this.me, 'Ты протон', 'Электроны тебя притягивают, а другие протоны отталкивают.\nЧтобы стать дейтерием, набери энергии до метки и коснись серого нейтрона.');
    else this.spot(this.me, 'Ты нейтрон', 'У тебя нет заряда, и ты летишь прямо. Но меньше чем через минуту ты распадёшься.\nЧтобы стать дейтерием, набери энергии до метки и коснись красного протона.');
    this.spot(this.me, 'Сгустки энергии', 'Золотые огоньки дают энергию: пролетай сквозь них. Сколько её у тебя, показывает кольцо.');
  },
  // встреча с q на скорости v
  meet(q, v) {
    const m = this.me, mu = this.mu, j = this.judge(m, q, v), x = (m.x + q.x) / 2, y = (m.y + q.y) / 2, an = Math.atan2(q.y - m.y, q.x - m.x) + Math.PI / 2;
    q.nb = .8;
    if (j.kind === 'shat') {
      this.st.shat++; this.recoil(q);
      if (j.f === m) this.back('удар слишком сильный', an, 'shat'); else this.split(q, an, `${nsym(nkey(q))} разбился: нужно мягче`);
      return;
    }
    if (j.kind !== 'fuse') {
      this.st.bounce++; this.recoil(q); fxRing(x, y, .2, j.c, 1.2, .5);
      if (G.T - (this.sayT || -9) > 1) { this.sayT = G.T; this.float(x, y - .6, j.kind === 'bar' ? 'барьер: нужен рывок сильнее' : j.kind === 'fast' ? 'слишком сильно: разлетелись' : j.kind === 'low' ? 'мало энергии' : j.why, j.c, 13); }
      if (j.kind === 'low') this.spot(m, 'Нужна энергия', 'Для слияния кольцо энергии должно дойти до метки. Больше всего дают сгустки, что кружат у электронов.');
      if (j.kind === 'hot') this.spot(m, 'Слишком горячо', 'Пока так горячо, свет разбивает дейтерий, и расти он не успевает. Это дейтериевое горлышко: жди холода.');
      if (j.kind === 'bar' && this.chap < 3.5) this.spot({ x: q.x, y: q.y, rad: q.rad }, 'Барьер', isTouch() ? 'Одинаковые заряды отталкиваются, касания мало. Пробей барьер рывком: держи ◉, направь пальцем и отпусти.' : 'Одинаковые заряды отталкиваются, касания мало. Пробей барьер рывком: зажми, наведи курсор на частицу и отпусти.');
      return;
    }
    // слились: ты — самое тяжёлое из того, что вышло, остальное вылетает
    const out = [...j.r.out].sort((a, b) => b[0] + b[1] - a[0] - a[1]), a0 = Math.random() * TAU;
    if (mu && Nuclei.vBar(m, q) > 0) this.st.muF++;
    if (m.Z === 0) this.nLife = m.life;
    this.E -= this.need(); this.burst();
    q.dead = true; const [Z, N] = out.shift(); P.vx *= .4; P.vy *= .4; P.dashT = 0;
    const me = this.become(Z, N); q.into = me; this.inv = Math.max(this.inv, .8);
    if (mu && nkey(me) !== '2,2' && this.has('cat')) this.mu = mu; // с законом мюон остаётся до гелия-4
    else if (mu) this.free2('mu', mu.t);
    out.forEach(([z, n], i) => { const a = a0 + i * TAU / out.length, o = this.mk(z, n, P.x + Math.cos(a), P.y + Math.sin(a), Math.cos(a) * 5, Math.sin(a) * 5); o.age = 1; o.nb = 1.2; if (!z) o.life = rnd(60, 90); });
    fxFlash(P.x, P.y, 1.4, [255, 240, 200], .45); fxRing(P.x, P.y, .3, [255, 220, 150], 3, .7); Sfx.play('segment');
    const k = nkey(me);
    if (k === '1,1') this.spot(me, 'Ты стал дейтерием', 'Протон и нейтрон слились в дейтерий ²H. Он хрупкий: уклоняйся от фиолетовых лучей.');
    if (k === '1,2' || k === '2,1') this.spot(me, k === '1,2' ? 'Ты стал тритием' : 'Ты стал гелием-3', k === '1,2' ? 'Тритий: протон и два нейтрона. До гелия-4 не хватает протона, пробей его рывком.' : 'Гелий-3: два протона и нейтрон. До гелия-4 не хватает нейтрона, его хватит коснуться.');
    if (k === '2,2') this.spot(me, 'Ты стал гелием', 'Гелий-4: самое прочное из лёгких ядер. Свет тебя больше не разбивает.');
  },
  // слияние отдаёт энергию светом: вокруг рассыпаются сгустки, лучи рядом гаснут
  burst() {
    for (let i = 0; i < 5; i++) { const a = rnd(0, TAU), r = rnd(2.5, 5); this.cl.push({ x: P.x + Math.cos(a) * r, y: P.y + Math.sin(a) * r, t: 0, e: null, a: 0, r: 1, once: true }); }
    for (const g of this.g) if (Math.hypot(g.x - P.x, g.y - P.y) < 6) g.dead = true;
  },
  recoil(q) {
    const dx = P.x - q.x, dy = P.y - q.y, d = Math.hypot(dx, dy) || 1; P.dashT = 0;
    P.vx = dx / d * 4.5; P.vy = dy / d * 4.5; q.vx -= dx / d * 3; q.vy -= dy / d * 3;
    Sfx.play('bounce');
  },
  lower() { return this.kMe() === '2,2' ? '2,2' : this.kMe() === '1,1' ? this.born : '1,1'; },
  // шаг назад: остаётся больший осколок, второй улетает
  back(why, an, by) {
    const m = this.me, k = nkey(m), to = this.lower(); if (!N_BIND[k]) return;
    const [Z, N] = to.split(',').map(Number), z = m.Z - Z, n = m.N - N, mu = this.mu, keep = mu && Z > 0 && this.has('cat'); if (mu && !keep) this.free2('mu', mu.t);
    this.st.back++; if (by === 'light') this.st.light++;
    const lost = this.mk(z, n, P.x + Math.cos(an), P.y + Math.sin(an), Math.cos(an) * 4.5, Math.sin(an) * 4.5); lost.age = 1; lost.nb = 1.5; if (!z) lost.life = rnd(60, 90);
    const o = this.become(Z, N, `${why}: ты снова ${nsym(to)}`); this.inv = EV_INV; this.ch = null; if (keep) this.mu = mu;
    fxFlash(P.x, P.y, 1.8, EV_HARD, .5); Sfx.play('decay');
    this.spot(o, 'Шаг назад', 'Ядро развалилось, ты остался большей частью. Набери энергии и соединись снова.');
  },
  finish() {
    this.doneAt = this.clock; this.endCd = EV_END; this.ch = null; this.g = []; Sfx.play('goal');
    this.yEnd = this.Y();
    // Вселенная повторяет твой путь: гелия становится столько, сколько доля (для «Звёзд» — те же ядра на местах)
    const n = Math.round(this.yEnd * Y_B / 4) - 1, ps = this.o.filter(o => !o.dead && o.Z === 1 && o.N === 0).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y));
    this.he = ps.slice(0, n).map((p, i) => ({ p, t: 1 + i * .35, ok: false }));
    fxRing(P.x, P.y, 1, GOLD, viewRadius(), 1.6);
  },
  // доля гелия: 22 %, больше за «Четверть», меньше за шаги назад; от 20 до 30 %
  // предел удара — от полного барьера: «Туннель» и мюон опускают барьер, а не связь ядра. Рывок с разгона ничего не разбивает: ослабить его
  // нельзя, и ²H разбивался о протон ровно тогда, когда игрок делал, что просили (ревью neon 29.12)
  vMax(a, b) { return (this.sd || (this.ch && this.free1())) && (a === this.me || b === this.me) ? Infinity : Nuclei.vMax(a, b); },
  Y() { return this.yEnd ?? (this.seen.has('2,2') ? clamp(.22 + .01 * (this.fins.four || 0) - .005 * this.st.back, .2, .3) : 0); },

  // ---------- рывок ----------
  // разгон из ямы: рывок бесплатный и сразу полной силы — заряжать его уже нечем и незачем (REVIEW_NEON_10 б10)
  free1() { return this.sl >= 1; },
  cost(q) { return this.free1() ? 0 : lerp(EV_DC0, EV_DC1, q); },
  qMax() { return this.free1() ? 1 : clamp((this.E - EV_DC0) / (EV_DC1 - EV_DC0), 0, 1); }, // на сколько хватит энергии
  // сколько силы набрано (0…1): по времени и по запасу
  q() { return !this.ch ? 0 : this.free1() ? 1 : Math.min(clamp(this.ch.t / EV_CHG, 0, 1), this.qMax()); },
  dashV(q) { return lerp(EV_D0, EV_D1, q); },
  dir() { const [mx, my] = S2W(mouse.x, mouse.y), dx = mx - P.x, dy = my - P.y, d = Math.hypot(dx, dy); return !mouse.idle && mouse.has && d > .6 ? [dx / d, dy / d] : this.hd; },
  canDrop() { return !!this.ch && this.ch.t > EV_TAP; },
  drop() { if (!this.ch) return false; this.ch = null; this.held0 = true; return true; },
  tickDash(dt) {
    const down = mouse.down && !!this.me && this.doneAt === null; mouse.clicked = false;
    if (mouse.cancel) { mouse.cancel = false; this.ch = null; this.held0 = down; }
    if (!down) this.held0 = false;
    if (down && !this.was && !this.held0) {
      if (this.E >= EV_DC0 || this.free1()) this.ch = { t: 0 };
      else { // кадр встанет, когда кнопка отпущена
        this.held0 = true; this.float(P.x, P.y - 1, 'нет энергии: собери сгустки', [255, 150, 130], 14); Sfx.play('fizzle');
        this.spot(this.me, 'Энергия кончилась', 'На рывок не хватает энергии. Собери золотые сгустки, и кольцо наполнится.');
      }
    }
    this.was = down;
    const C = this.ch; if (!C) return;
    if (down) { C.t += dt; return; }
    const q = this.q(); this.ch = null; if (C.t < EV_TAP) return;
    const [x, y] = this.dir(), v = this.dashV(q);
    this.E = Math.max(0, this.E - this.cost(q)); this.sd = this.free1(); if (this.sd) { this.st.sling++; this.sl = 0; } P.vx = x * v; P.vy = y * v; P.dashT = EV_DT; this.st.dash++; Tips.did('evo:dash');
    fxRing(P.x, P.y, .2, [255, 255, 255], 1.6, .4); Sfx.play('throw');
  },
  // что впереди на пути рывка (яма его гнёт): точки пути, ближайшее тело и вердикт
  aim() {
    const m = this.me; if (!this.ch || !m || this.ch.t < EV_TAP) return null;
    const [dx, dy] = this.dir(), v = this.dashV(this.q()), dt = 1 / 60, pts = []; let x = P.x, y = P.y;
    const L = this.o.filter(q => this.free(q) && q.age >= .3 && Math.hypot(q.x - x, q.y - y) < v * EV_DT + 3);
    for (let t = 0; t < EV_DT; t += dt) {
      const [wx, wy] = this.pull(x, y), vx = dx * v + wx, vy = dy * v + wy; x += vx * dt; y += vy * dt; pts.push([x, y]);
      const q = L.find(q => Math.hypot(q.x - x, q.y - y) < (q.rad + m.rad) * .85); // вердикт — по той же скорости, что увидит удар
      if (q && this.fin && this.fin.k === 'bar' && q.Z) { const ok = Math.hypot(vx - q.vx, vy - q.vy) >= this.finBar(q); return { dx, dy, pts, q, j: { label: ok ? 'пробьёшь' : 'отскочит: нужно сильнее', c: ok ? N_OK : N_BAR, kind: ok ? 'fuse' : 'bar' } }; }
      if (q) return { dx, dy, pts, q, j: this.judge(m, q, Math.hypot(vx - q.vx, vy - q.vy), .1) };
    }
    return { dx, dy, pts, q: null, j: null };
  },

  // ---------- ямы ----------
  // яма, в которой точка (край и глубже), и снос к её дну — не ускорение: руль и рывок складываются с ним
  wellAt(x, y) { return this.wells.find(w => Math.abs(w.x - x) < EV_WR && Math.abs(w.y - y) < EV_WR && Math.hypot(w.x - x, w.y - y) < EV_WR) || null; },
  pull(x, y) {
    const w = this.wellAt(x, y); if (!w) return [0, 0];
    const dx = w.x - x, dy = w.y - y, r = Math.hypot(dx, dy); if (r < 1e-6) return [0, 0];
    const u = r > EV_W2 ? EV_WE * ((EV_WR - r) / (EV_WR - EV_W2)) ** 1.3 : Math.min(EV_WM, EV_WS * (EV_W2 / r) ** .6) * Math.min(1, r / .4);
    return [dx / r * u, dy / r * u];
  },
  tickWell(dt) {
    const m = this.me, w = m ? this.wellAt(P.x, P.y) : null, r = w ? Math.hypot(w.x - P.x, w.y - P.y) : 99; this.at = w; this.sh -= dt;
    if (P.dashT <= 0) this.sd = false;
    if (!m) return;
    // край: кружишь — копится разгон, потом рывок бесплатный
    if (w && r > EV_W2 && P.dashT <= 0 && Math.hypot(P.vx, P.vy) > 2) {
      const was = this.sl; this.sl = Math.min(1, this.sl + dt / EV_SL * (this.has('sling') ? 2 : 1)); this.slT = EV_SLT;
      if (was < 1 && this.sl >= 1) { fxRing(P.x, P.y, .4, [150, 225, 255], 2, .5); Sfx.play('fresh'); this.spot(m, 'Разгон', 'Ты разогнался у ямы: следующий рывок бесплатный и сразу в полную силу.'); }
    } else if (!w && !this.ch && (this.slT -= dt) <= 0) this.sl = 0;
    if (!w || r > EV_W1 * 1.6) { this.suck = 0; return; }
    // дно: пьёт энергию; кончилась — затягивает
    if (P.dashT <= 0) this.E = Math.max(0, this.E - EV_DRAIN * dt);
    if (this.E < EV_DC0 && !this.free1() && !this.ch && P.dashT <= 0 && (this.suck += dt) > .7) this.swallow();
  },
  swallow() {
    this.st.pit++; this.suck = 0; this.ch = null; fxFlash(P.x, P.y, 2.2, [90, 120, 255], .6); Sfx.play('overheat');
    let best = torPos(6); for (let i = 0; i < 40 && this.wells.some(w => Math.hypot(torD(w.x - best[0]), torD(w.y - best[1])) < EV_WR + 4); i++) best = torPos(6);
    [P.x, P.y] = best; cam.x = P.x; cam.y = P.y; P.vx = P.vy = 0; P.dashT = 0; this.sl = 0; this.g = [];
    const m = this.me; m.x = P.x; m.y = P.y; this.E = EV_E0;
    if (m.Z + m.N > 1 && m.Z + m.N < 4 && !this.fin) { const to = this.lower(), [Z, N] = to.split(',').map(Number); this.st.back++; this.become(Z, N, `яма отняла шаг: ты снова ${nsym(to)}`); }
    this.inv = EV_INV; fxRing(P.x, P.y, .3, [150, 190, 255], 3, .8);
    for (const q of this.o) if (q !== this.me && Math.hypot(q.x - P.x, q.y - P.y) < 5) q.nb = 2;
    if (this.kMe() !== '2,2' && !this.fin) this.spot(this.me, 'Затянуло', 'Яма забрала энергию и выбросила тебя в другом месте. Ныряй, только когда энергии хватит на рывок обратно.');
  },
  // чужое в яме кружит и падает; упавшее — снова где-то во Вселенной
  orbit(o, dt) {
    const w = this.wellAt(o.x, o.y); if (!w) return;
    const dx = w.x - o.x, dy = w.y - o.y, r = Math.hypot(dx, dy) || 1e-6, [ux, uy] = this.pull(o.x, o.y), u = Math.hypot(ux, uy);
    o.x += (ux * .12 - dy / r * u * .35) * dt; o.y += (uy * .12 + dx / r * u * .35) * dt;
    if (r < EV_W1) { [o.x, o.y] = torPos(2); o.vx = o.vy = 0; if (o.age !== undefined) o.age = 0; if (!this.es.includes(o)) this.erupt(w); } // электрон — не повод: его яма глотает часто
  },
  // проглотила — кольцо жёстких лучей от дна во все стороны; свет у дна яма глотает, поэтому лучи рождаются за ним
  erupt(w) {
    if (w.erGo != null || this.t - (w.erT ?? -99) < EV_ERCD || Math.hypot(w.x - P.x, w.y - P.y) > refRadius() * 2.4) return;
    w.erT = this.t; w.erGo = this.t + EV_ERW; // сперва яма тлеет фиолетовым EV_ERW с: успеешь отойти
  },
  /** тлела — выбрасывает кольцо @param {any} w */
  eruptGo(w) {
    w.erGo = null; const a0 = Math.random() * TAU, r0 = EV_W1 + 1;
    for (let i = 0; i < EV_ERN; i++) { const a = a0 + i * TAU / EV_ERN, c = Math.cos(a), s = Math.sin(a); this.g.push({ x: w.x + c * r0, y: w.y + s * r0, vx: c * EV_GV, vy: s * EV_GV, E: EV_ERE, t: 0, dead: false, er: true }); }
    fxFlash(w.x, w.y, 1.6, EV_HARD, .5); fxRing(w.x, w.y, r0, EV_HARD, 3, .5); Sfx.play('decay');
  },

  // ---------- покупки: законы за ✦ ----------
  lawsLeft() { return this.offer.filter(k => !this.laws.has(k) && !(this.seen.has('2,2') && EV_LAWHE.has(k))); },
  shopItems() { return this.seen.has('1,1') && this.doneAt === null && this.chap < 5 ? this.lawsLeft().slice(0, 3).map(k => ({ k, ...EV_LAWS[k], c: this.gift ? 0 : EV_LAWS[k].c + EV_LAWUP * this.bought })) : []; },
  buy(i) {
    const it = this.shopItems()[i]; if (!it || !G.started || G.paused || G.prev) return;
    if (this.bal() < it.c) { this.float(P.x, P.y - 1.5, `нужно ${it.c} ✦`, [255, 150, 130], 14); Sfx.play('fizzle'); noFunds(it.c, this.bal()); return; }
    this.spent += it.c; if (it.c || this.st.laws < this.giftH) this.bought++; /* закон за места «Адронов» цену остальных тоже поднимает: иначе с двумя такими хватало на все шесть */ this.gift = Math.max(0, this.gift - 1); this.laws.add(it.k); this.st.laws++; Sfx.play('upgrade'); Uni.learn(this, it.k, it.ic, it.name, UNI_LVL);
    fxRing(P.x, P.y, 1, GOLD, viewRadius() * .6, 1.2); this.float(P.x, P.y - 1.5, `${it.ic} ${it.name}`, GOLD, 16);
  },
  // покупки — шестиугольники на поле (автор 29.12: «этот магазин в ядрах же должен быть шестиугольниками», урок 354): влетел, ✦ хватает — закон
  // твой. Первый и подаренные загораются рядом, остальные искать по карте. Не нашёл за EV_SZO с — закон уходит в конец очереди, а на другом месте
  // загорается следующий. На время вызова они гаснут: поле занято им
  tickZs(dt) {
    const A = this.fin ? [] : this.shopItems();
    for (const z of this.zs) {
      z.t += dt; z.no = Math.max(0, z.no - dt); if (z.out >= 0) { if ((z.out += dt) > .45) z.dead = true; continue; }
      const i = A.findIndex(r => r.k === z.k); if (i < 0) { z.out = 0; continue; } z.c = A[i].c;
      if (z.t > EV_SZO && !onScreen(...W2S(z.x, z.y), 80)) { this.offer = [...this.offer.filter(k => k !== z.k), z.k]; z.out = 0; continue; }
      const was = z.in; z.in = Particles.hexIn(torD(P.x - z.x), torD(P.y - z.y), EV_SZR + .3); if (!z.in || was && this.bal() < z.c) continue;
      this.buy(i); if (!this.laws.has(z.k)) { z.no = .5; continue; }
      z.got = true; z.out = 0; fxRing(z.x, z.y, .3, GOLD, 4, .8); return; // купил: цены у остальных уже другие
    }
    this.zs = this.zs.filter(z => !z.dead); if ((this.zT -= dt) > 0) return;
    const r = A.find(r => !this.zs.some(z => z.k === r.k)); if (!r) return;
    const p = this.zPos((this.gift > 0 || !this.zSeen) && this.zT > -1); if (!p) return; // рядом места нет (узкий экран, ямы) — через секунду где придётся
    this.zT = EV_SZT; this.zSeen = true; this.zs.push({ k: r.k, c: r.c, x: p[0], y: p[1], t: 0, out: -1, no: 0, in: false });
  },
  /** место покупки: не в яме, не впритык к другой; near — в кадре, не под заданием и выше полосы подсказки. Нет такого — null, попробует в следующем кадре @param {boolean} near */
  zPos(near) {
    for (let n = 0; n < 40; n++) {
      const a = rnd(0, TAU), d = rnd(3.8, 9), [x, y] = near ? [P.x + Math.cos(a) * d, P.y + Math.sin(a) * d] : torPos(EV_SZR + 1), D = o => Math.hypot(torD(o.x - x), torD(o.y - y));
      if (this.wells.some(w => D(w) < EV_WR + EV_SZR) || this.zs.some(z => D(z) < (near ? 4.2 : 12))) continue;
      if (near) { // с подписями: сверху имя, снизу до двух строк
        const [sx, sy] = W2S(x, y), R = EV_SZR * cam.z, K = G.taskRect; if (!onScreen(sx, sy, -R - 30) || G.W <= 700 && sy > G.H * .42 && sx > G.W - R - 100 || this.zs.some(z => { const [a, b] = W2S(z.x, z.y); return Math.abs(a - sx) < 2 * R + 70 && Math.abs(b - sy) < 1.74 * R + 85; }) || sy > this.schemeY() - Math.min(175, G.H * .2) - R * .87 || (K && sx > K[0] - R - 60 && sx < K[0] + K[2] + R + 60 && sy < K[1] + K[3] + R + 30)) continue;
      }
      return [x, y];
    }
    return null;
  },
  // пояснение — у того, что рядом; на узком экране — только у ближайшего
  drawZs(al) { const D = z => Math.hypot(P.x - z.x, P.y - z.y), n = Math.min(...this.zs.map(D)); for (const s of this.zs) { const L = EV_LAWS[s.k]; Particles.hexCard(s, { n: L.name, ab: L.about, ic: L.ic, col: GOLD }, this.bal(), al, EV_SZR, D(s) < EV_SZR + 7 && (G.W > 700 || D(s) === n)); } },

  // поле: ускорение от зарядов рядом («Экран» — слабее и с меньшего расстояния)
  field() {
    const m = this.me, sc = this.has('scr') ? .55 : 1, R = EV_R * sc, K = EV_K * sc; let fx = 0, fy = 0; if (!m || !m.Z) return [0, 0];
    const add = (o, Z) => {
      const dx = m.x - o.x, dy = m.y - o.y, d2 = dx * dx + dy * dy; if (d2 > R * R || d2 < 1e-6) return;
      const k = K * Z * m.Z * (1 / Math.max(d2, .7) - 1 / (R * R)) / (m.Z + m.N) / Math.sqrt(d2); fx += dx * k; fy += dy * k;
    };
    for (const o of this.o) if (o !== m && !o.dead && o.Z) add(o, o.Z);
    if (this.chap < 5) for (const e of this.es) add(e, -1); // в главе 5 электрон сам идёт к тебе: вдвоём вы бы разгоняли друг друга
    for (const e of this.ex) if (EV_X[e.sp].q) add(e, EV_X[e.sp].q);
    return [fx, fy];
  },

  // заряженный рядом с протонами и ядрами теряет энергию на отталкивание: чем ближе и чем больше зарядов, тем быстрее.
  // Нейтрон не теряет; на рывке, после удара (inv) и в яме (там правит она) — нет; ведомое ядро не в счёт; «Экран» вдвое ближе.
  // В «Барьере» тоже нет: там протоны и есть цель, и после трёх промахов запас было не набрать до конца вызова (замер, урок 336)
  /** @param {(o: any, k: number) => void} f каждый чужой заряд рядом и сила 0…1 */
  eachQ(f) {
    const m = this.me, R = EV_QR * (this.has('scr') ? .55 : 1); if (!m || !m.Z) return;
    for (const o of this.o) { if (o === m || o === this.cargo || o.dead || !o.Z) continue; const d = Math.hypot(o.x - m.x, o.y - m.y) - m.rad - o.rad; if (d < R) f(o, clamp(1 - d / R, 0, 1)); }
  },
  tickQ(dt) {
    let s = 0; if (P.dashT <= 0 && this.inv <= 0 && !this.at && this.doneAt === null && !(this.fin && this.fin.k === 'bar')) this.eachQ((o, k) => { s += o.Z * k; });
    this.qd = Math.min(EV_QM, EV_QD * s); if (!(this.qd > 0)) { this.qT = Math.max(0, this.qT - dt); return; }
    const was = this.E; this.E = Math.max(0, this.E - this.qd * dt); this.qT += dt;
    if (this.qT > .6 && was > 0) this.spot(this.me, 'Отталкивание ест энергию', 'Рядом с протонами и ядрами энергия тратится на отталкивание. Подлетай, только когда готов к рывку.');
  },

  // ---------- шаг ----------
  update(dt, act) {
    const live = act && G.started, trans = G.prev && G.prev.key === 'quarks', run = live && !G.prev, Tn = this.T();
    if (run) this.t += dt;
    if (live) { this.banner += dt; if (this.doneAt === null && run) this.clock += dt; }
    for (const f of this.floats) f.t += dt;
    this.floats = this.floats.filter(f => f.t < 1.6); this.tickCaps(dt);
    this.inv -= dt;
    if (run && this.npMsg && this.me && this.clock > 8) { msg(this.npMsg); this.npMsg = ''; }
    if (run) { this.tickChapter(); this.Tv += (EV_TT[this.chap] - this.Tv) * (1 - Math.exp(-dt / 5)); }
    if (run) this.moveMe(dt); else if (live) P.vx = P.vy = 0;
    if (act && !trans) this.coulomb(dt);
    for (const o of this.o) { // вещество: сила Кулона и тепло; нейтрон лёгок на подъём
      if (o.dead) continue;
      o.age += dt; o.nb -= dt; o.rot += dt * .6;
      if (trans && o.src) { const c = centroid(o.src.m); o.x = c.x; o.y = c.y; continue; }
      if (o !== this.me && o !== this.cargo) {
        const j = (o.Z ? .25 + .45 * Tn : 1.1) * Math.sqrt(dt), k = Math.exp(-dt * .9);
        o.vx = (o.vx + randn() * j) * k; o.vy = (o.vy + randn() * j) * k; o.x += o.vx * dt; o.y += o.vy * dt;
        if (run) this.orbit(o, dt);
      }
      if (run && o.Z === 0 && o.N === 1 && (o.life -= dt) <= 0) this.decay(o);
    }
    this.moveE(dt); this.moveCargo();
    for (const e of this.el) { e.age += dt; e.x += e.vx * dt; e.y += e.vy * dt; }
    this.el = this.el.filter(e => e.age < 3);
    if (run) { this.moveX(dt); this.tickZs(dt); }
    if (run && this.doneAt === null) { this.light(dt, Tn); this.energy(dt); if (!this.fin) this.side(dt); this.contacts(dt); this.repeat(dt); this.tickTask(dt); this.teach(); }
    if (this.he) for (const h of this.he) if (!h.ok && (h.t -= dt) <= 0) {
      h.ok = true; const p = h.p; if (p.dead) continue;
      p.dead = true; const o = this.mk(2, 2, p.x, p.y, p.vx, p.vy); o.age = 1; o.mine = true; fxRing(o.x, o.y, .3, [255, 220, 110], 2.4, .7);
    }
    this.o = this.o.filter(o => !o.dead);
    if (!live) return;
    if (this.endCd > 0 && (this.endCd -= dt) <= 0 && !this.advanced) { this.advanced = true; addScore(Math.round(this.Y() * 2000)); advance(); }
  },
  // ты: ведение, рывок, поле (на рывке поле молчит: прицел обещает то, что выйдет)
  moveMe(dt) {
    const m = this.me, A = m ? m.Z + m.N : 1;
    if (!m && this.choice) { this.choose(dt); return; }
    this.tickDash(dt); this.tickWell(dt); this.tickQ(dt); for (const w of this.wells) if (w.erGo != null && this.t >= w.erGo) this.eruptGo(w);
    steer(P, EV_V / A ** .12 * (this.ch ? this.at ? .85 : .55 : 1), 5, dt);
    this.f = P.dashT > 0 ? [0, 0] : this.field(); P.vx += this.f[0] * dt; P.vy += this.f[1] * dt;
    const [wx, wy] = m ? this.pull(P.x, P.y) : [0, 0]; // яма сносит и на рывке
    P.x += (P.vx + wx) * dt; P.y += (P.vy + wy) * dt;
    const sp = Math.hypot(P.vx, P.vy); if (sp > .6) this.hd = [P.vx / sp, P.vy / sp];
    if (m) { m.x = P.x; m.y = P.y; m.vx = P.vx + wx; m.vy = P.vy + wy; }
  },
  // выбор, кем быть (автор 05.12: «случайное движение может сделать выбор протона и нейтрона, и игрок даже не поймет что сделал.
  // причем от выбора можно убежать»): ты стоишь посередине между телами, мышь тебя не ведёт; курсор над телом подсвечивает его
  // и пишет, кем станешь; выбор — только клик (на сенсоре касание, начатое на теле). Клик мимо — подсказка. Сдвинуло — тянет назад
  choose(dt) {
    this.clearing(dt);
    const [a, b] = this.choice, k = 1 - Math.exp(-dt * EV_PICKB);
    P.x += torD((a.x + b.x) / 2 - P.x) * k; P.y += torD((a.y + b.y) / 2 - P.y) * k; P.vx = P.vy = 0; P.dashT = 0;
    const tap = isTouch() ? !mouse.idle && this.idle0 : mouse.clicked, c = this.hov();
    this.idle0 = mouse.idle; mouse.clicked = false; mouse.cancel = false;
    if (!tap) return;
    if (c) { this.pick(c.k); return; }
    const t = isTouch() ? 'коснись самого протона или нейтрона' : 'кликни по самому протону или нейтрону';
    if (mouse.has && !this.floats.some(f => f.txt === t)) { const [x, y] = S2W(mouse.x, mouse.y); this.float(x, y, t, [255, 226, 150], 14); }
  },
  // тело выбора под курсором (пальцем): его и выберет клик
  hov() {
    if (!this.choice || !mouse.has || mouse.idle) return null;
    const [x, y] = S2W(mouse.x, mouse.y); return this.choice.find(c => Math.hypot(torD(c.x - x), torD(c.y - y)) < EV_PICKR) || null;
  },
  // выбор, кем быть: всё из «Адронов» и чужое отходит к краям кадра, в середине — только ты и два тела (автор 03.12, урок 165)
  clearing(dt) {
    if (G.prev || !this.choice) return;
    const [hw, hh] = halfView(refZ()), [a, b] = this.choice, cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, rx = Math.max(6, hw * .85), ry = Math.max(6, hh * .95), k = 1 - Math.exp(-dt * 2.5);
    for (const o of [...this.o, ...this.es]) {
      let dx = torD(o.x - cx), dy = torD(o.y - cy), r = Math.hypot(dx / rx, dy / ry); if (r >= 1) continue;
      if (r < .05) { const t = Math.random() * TAU; dx = Math.cos(t); dy = Math.sin(t); r = Math.hypot(dx / rx, dy / ry); }
      const m = (1 / r - 1) * k; o.x += dx * m; o.y += dy * m; // вдоль луча от середины к краю овала
    }
  },
  moveE(dt) {
    const m = this.me, k = Math.exp(-dt * .8), j = .7 * Math.sqrt(dt);
    for (const e of this.es) {
      e.vx = (e.vx + randn() * j) * k; e.vy = (e.vy + randn() * j) * k; e.x += e.vx * dt; e.y += e.vy * dt; if (G.started && !G.prev) this.orbit(e, dt);
      if (!m) continue;
      if (this.chap >= 5) { // холодно: тянет к тебе, держится, если подлететь не спеша
        const dx = m.x - e.x, dy = m.y - e.y, d2 = dx * dx + dy * dy, d = Math.sqrt(d2) || 1e-6; if (d < EV_R && d > .5) { const a = 5 * (2 - this.en) * (1 / Math.max(d2, 1) - 1 / (EV_R * EV_R)) * dt; e.vx += dx / d * a; e.vy += dy / d * a; } if (d < m.rad + EV_ED) { const q = Math.exp(-dt * 3); e.vx *= q; e.vy *= q; } const R = m.rad + .4; if (d < R) { e.x = m.x - dx / d * R; e.y = m.y - dy / d * R; }
        continue;
      }
      const dx = e.x - m.x, dy = e.y - m.y, d = Math.hypot(dx, dy), R = m.rad + .25; // горячо: не держится, отскакивает
      if (d < R && d > 1e-6) { e.vx += dx / d * 4; e.vy += dy / d * 4; e.x = m.x + dx / d * R; e.y = m.y + dy / d * R; }
    }
  },
  decay(o) {
    const mine = o === this.me; if (o === this.cargo) this.dropCargo(); o.Z = 1; o.N = 0; o.lay[0].t = 'p'; o.life = Infinity;
    const a = Math.random() * TAU; this.el.push({ x: o.x, y: o.y, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, age: 0 });
    fxRing(o.x, o.y, .3, [140, 255, 160], 1.6, .6); this.float(o.x, o.y, 'n → p + e⁻ + ν̄', [255, 150, 130], 13);
    if (!mine) return;
    this.born = '1,0'; this.path.push('1,0'); this.seen.add('1,0');
    this.spot(o, 'Ты стал протоном', 'Нейтрон вне ядра распадается, и ты стал протоном. Теперь электроны тебя притягивают, а протоны отталкивают.');
  },
  // свет: лучи со всех сторон; опасные тебе (жёстче твоей связи) — фиолетовые, с пунктиром вперёд
  light(dt, Tn) {
    const R = refRadius();
    const four = !!this.fin && this.fin.k === 'four';
    if (this.fin && !four) this.gT = 0; else this.gT += dt * (four ? EV_FG : EV_G * Tn * R / 18); // в «Грозе» и «Барьере» — только их лучи
    this.tickWaves(dt, R);
    while (this.gT > 1) {
      this.gT--; const a = Math.random() * TAU, h = a + Math.PI + randn() * .4;
      this.g.push({ x: P.x + Math.cos(a) * R * 1.05, y: P.y + Math.sin(a) * R * 1.05, vx: Math.cos(h) * EV_GV, vy: Math.sin(h) * EV_GV, E: four ? EV_ERE : EV_GE * Tn * Math.random(), t: 0, dead: false, fr: four });
    }
    for (const g of this.g) {
      g.x += g.vx * dt; g.y += g.vy * dt; g.t += dt;
      const m = this.me, gw = this.wellAt(g.x, g.y);
      if (gw && !g.wv && Math.hypot(gw.x - g.x, gw.y - g.y) < EV_W1 + .9) { g.dead = true; continue; } // дно ямы глотает свет: за ней тень; волну «Грозы» — нет: на дне её пересиживали, не шевелясь (урок 336)
      if (g.wv && m && !g.wv.hit && nucHit(m, g, dt, m.rad + .12)) { this.waveHit(g); continue; } // и на рывке: иначе вызов проходили рывками, не глядя (REVIEW_NEON_10 б5)
      if (g.fr) { this.fourHit(g, dt); continue; }
      if (m && !g.wv && !this.fin && this.inv <= 0 && P.dashT <= 0 && this.hard(g) && Math.hypot(g.x - m.x, g.y - m.y) < m.rad * (this.mu ? .5 : 1) + .1) { // рывок проносит сквозь луч
        g.dead = true;
        if (this.has('bond') && this.sh <= 0) { this.sh = EV_BOND; this.inv = .6; fxRing(m.x, m.y, m.rad, [150, 225, 255], 2, .5); this.float(m.x, m.y - 1, 'связь выдержала', [150, 225, 255], 14); Sfx.play('snap'); continue; }
        if (m.Z + m.N === 1) { this.E = Math.max(0, this.E - EV_HIT); this.st.light++; this.inv = .6; P.vx += g.vx * .4; P.vy += g.vy * .4; fxFlash(m.x, m.y, 1.2, EV_HARD, .4); this.float(m.x, m.y - 1, 'луч отнял энергию', [225, 190, 255], 13); Sfx.play('fizzle'); continue; }
        this.back('свет разбил', Math.atan2(g.vy, g.vx) + Math.PI / 2, 'light'); continue;
      }
      if (!g.wv) for (const o of this.o) if (this.free(o) && g.E > (N_BIND[nkey(o)] || 99) && Math.hypot(g.x - o.x, g.y - o.y) < o.rad) { g.dead = true; this.split(o, Math.atan2(g.vy, g.vx) + Math.PI / 2, `луч разбил ${nsym(nkey(o))}`); if (o === this.cargo) { this.cargo = null; this.float(P.x, P.y - 1, 'свет разбил твоё ядро', [225, 190, 255], 14); } break; }
    }
    this.g = this.g.filter(g => !g.dead && g.t < 2.4 * R / EV_GV);
  },
  // луч «Четверти» видит только ядро, которое ты ведёшь; рывок и «Связь» спасают его, как тебя
  fourHit(g, dt) {
    const c = this.cargo; if (!c || !this.hard(g)) return;
    if (!Known.has('note:evo:qBeam') && Math.hypot(g.x - c.x, g.y - c.y) < 9) this.caption(g, 'Фиолетовый луч разобьёт ядро, которое летит с тобой. Уведи его с пути луча или спрячься за ямой.', CAP_C, 'evo:qBeam', CAP_LONG);
    if (P.dashT > 0 || c.age < .3 || !nucHit(c, g, dt, c.rad)) return;
    g.dead = true;
    if (this.has('bond') && this.sh <= 0) { this.sh = EV_BOND; fxRing(c.x, c.y, c.rad, [150, 225, 255], 2, .5); this.float(P.x, P.y - 1, 'связь выдержала', [150, 225, 255], 14); Sfx.play('snap'); return; }
    this.dropCargo(); this.split(c, Math.atan2(g.vy, g.vx) + Math.PI / 2, 'свет разбил твоё ядро'); Sfx.play('decay');
  },
  hard(g) { const k = this.kMe(); if (g.fr) return !!this.cargo && g.E > (N_BIND[nkey(this.cargo)] || 99); if (g.wv) return true; return !!k && g.E > (k === '1,0' ? EV_COMP : N_BIND[k] || 99); },
  energy(dt) {
    const m = this.me;
    for (const c of this.cl) {
      c.t += dt;
      if (c.w) { c.a += dt * 2.2 / c.r; c.x = c.w.x + Math.cos(c.a) * c.r; c.y = c.w.y + Math.sin(c.a) * c.r; if ((c.off -= dt) > 0) continue; }
      else if (m && this.has('pull') && this.E < EV_CAP) { const dx = m.x - c.x, dy = m.y - c.y, d = Math.hypot(dx, dy); if (d < 4.5 && d > 1e-6) { if (c.e) { c.val = EV_GETE; c.e = null; } c.x += dx / d * 5 * dt; c.y += dy / d * 5 * dt; } }
      if (c.e) { c.a += dt * 1.1; c.x = c.e.x + Math.cos(c.a) * c.r; c.y = c.e.y + Math.sin(c.a) * c.r; }
      if (!m || this.E >= EV_CAP || Math.hypot(c.x - m.x, c.y - m.y) > m.rad + .45) continue;
      const was = this.ready(); this.E = Math.min(EV_CAP, this.E + (c.w ? EV_GETW : c.e ? EV_GETE : c.val || EV_GET)); this.st.got++; if (c.w) this.st.rich++;
      if (!was && this.ready()) { fxRing(m.x, m.y, .4, EV_C, 2.2, .6); Sfx.play('fresh'); this.float(m.x, m.y - 1, 'готов к слиянию', EV_C, 15); this.spot(m, 'Готов к слиянию', 'Энергия дошла до метки: теперь встреча изменит тебя. Рывок тратит ту же энергию.'); }
      if (c.once) { c.dead = true; continue; }
      if (c.w) { c.off = EV_WOFF; continue; }
      c.val = 0; fxRing(c.x, c.y, .15, EV_C, 1, .35); Sfx.play('pop');
      // снова появится за кадром: у другого электрона или в другом месте
      if (c.e) { const far = this.es.filter(e => !inView(e.x, e.y, 2)); c.e = far.length ? far[Math.random() * far.length | 0] : null; }
      [c.x, c.y] = torPos(1.5);
    }
    this.cl = this.cl.filter(c => !c.dead);
  },
  contacts(dt) {
    const m = this.me; if (!m) return;
    if (this.leads()) return this.leadContacts();
    if (this.fin) return this.finContacts(dt);
    for (const q of this.o) {
      if (q === m || q.dead || q.age < .3 || q.nb > 0) continue;
      if (!nucHit(m, q, dt, (m.rad + q.rad) * .85)) continue;
      this.meet(q, Math.hypot(m.vx - q.vx, m.vy - q.vy)); return; // одна встреча за кадр
    }
  },
  // ---------- залётные частицы и ветка μD ----------
  addX(sp, x, y, vx, vy, life) { const e = { sp, x, y, vx, vy, age: 0, nb: 0, life: life || EV_X[sp].T * rnd(.85, 1.1), dead: false, rad: EV_X[sp].r }; this.ex.push(e); return e; },
  // вылетает из тебя: назад не прилипает сразу
  free2(sp, life) { const a = Math.random() * TAU; this.addX(sp, P.x + Math.cos(a), P.y + Math.sin(a), Math.cos(a) * 3, Math.sin(a) * 3, Math.max(2, life)).nb = 1; },
  // жёсткие лучи из точки: вспышка распада
  rays(x, y, n) { const a = Math.random() * TAU; for (let i = 0; i < n; i++) { const h = a + i * TAU / n; this.g.push({ x, y, vx: Math.cos(h) * EV_GV, vy: Math.sin(h) * EV_GV, E: EV_PIE, t: 0, dead: false }); } fxRing(x, y, .3, EV_HARD, 2, .5); },
  moveX(dt) {
    for (const e of this.ex) {
      e.age += dt; e.nb -= dt; e.x += e.vx * dt; e.y += e.vy * dt; this.orbit(e, dt);
      const sp = Math.hypot(e.vx, e.vy); if (sp > EV_XV) { const k = Math.exp(-dt); e.vx *= k; e.vy *= k; } // отскок и вылет — быстро, потом своим ходом
      if (this.doneAt === null && (e.life -= dt) <= 0) this.decayX(e);
    }
    this.ex = this.ex.filter(e => !e.dead && (this.doneAt === null || e.age < 60));
  },
  // π⁻ оставляет мюон, мюон — электрон, π⁺ уходит без следа
  decayX(e) {
    const X = EV_X[e.sp], a = Math.random() * TAU; e.dead = true; fxRing(e.x, e.y, .2, [255, 255, 255], 1.2, .5);
    if (X.dec) this.addX(X.dec, e.x + Math.cos(a) * .5, e.y + Math.sin(a) * .5, e.vx * .5 + Math.cos(a) * 1.6, e.vy * .5 + Math.sin(a) * 1.6);
    else if (e.sp === 'mu') this.el.push({ x: e.x, y: e.y, vx: rnd(-2, 2), vy: rnd(-2, 2), age: 0 });
  },
  // что залетит: до главы 3 — только пионы (мюону пока некуда); ещё не виденное — вперёд
  nextX() {
    const L = Object.keys(EV_X).filter(k => this.chap >= 3 || k !== 'mu'), fresh = L.filter(k => !this.xSeen.has(k) && EV_X[k].w > 1);
    const pool = fresh.length ? fresh : L; let w = pool.reduce((s, k) => s + EV_X[k].w, 0) * Math.random();
    for (const k of pool) if ((w -= EV_X[k].w) <= 0) return k;
    return pool[pool.length - 1];
  },
  spawnX() {
    if (this.ex.length >= EV_XN || this.chap >= 4.5) return; const k = this.nextX();
    this.xSeen.add(k); const d = refRadius() * 1.05, a = Math.random() * TAU, h = a + Math.PI + randn() * .35;
    this.addX(k, P.x + Math.cos(a) * d, P.y + Math.sin(a) * d, Math.cos(h) * EV_XV, Math.sin(h) * EV_XV);
  },
  // годится ли залётная частица сейчас
  useX(e) { const k = this.kMe(); return !this.fin && (e.sp === 'mu' ? !this.mu && (k === '1,1' || k === '1,2') : k === (e.sp === 'pi-' ? '1,0' : '0,1')); },
  side(dt) {
    const m = this.me; if (!m) return;
    if ((this.xT -= dt) <= 0) { this.xT = EV_XT; this.spawnX(); }
    if (this.mu && !this.has('cat') && (this.mu.t -= dt) <= 0) { this.mu = null; this.float(m.x, m.y - 1, 'мюон распался', [255, 210, 122], 14); this.el.push({ x: m.x, y: m.y, vx: 3, vy: 1, age: 0 }); }
    for (const e of this.ex) {
      if (e.dead || e.nb > 0 || e.age < .25) continue;
      const dx = e.x - m.x, dy = e.y - m.y, d = Math.hypot(dx, dy) || 1e-6, R = m.rad + e.rad; if (d > R) continue;
      if (this.useX(e)) { this.takeX(e); break; }
      e.vx += dx / d * 4; e.vy += dy / d * 4; e.x = m.x + dx / d * R; e.y = m.y + dy / d * R;
    }
  },
  newSide(k, name) {
    this.path.push(k); if (this.seen.has(k)) return;
    this.seen.add(k); this.seenAt[k] = this.t; this.kn += 10; this.float(P.x, P.y - 1, `НОВОЕ ${evSym(k)} ${name} +10 ✦`, [255, 215, 110], 16);
  },
  takeX(e) {
    const m = this.me, X = EV_X[e.sp]; e.dead = true; fxRing(m.x, m.y, .3, X.c || [255, 255, 255], 2.2, .6); Sfx.play('segment');
    if (e.sp === 'mu') {
      this.mu = { t: e.life }; this.st.mu++;
      if (nkey(m) === '1,1') this.newSide('mu', 'мюонный дейтерий');
      this.spot(m, 'Мюонный катализ', `Мюон закрыл заряд ядра${this.has('cat') ? ' и останется с тобой до гелия-4. Теперь' : '. Двадцать секунд'} протон сливается от касания, и энергии нужно вдвое меньше.`, 0, () => !!this.mu);
    } else {
      this.st.pi++; const n = e.sp === 'pi-'; this.born = n ? '0,1' : '1,0'; this.nLife = EV_NLIFE;
      const o = this.become(n ? 0 : 1, n ? 1 : 0, n ? 'π⁻ + p → n + π⁰' : 'π⁺ + n → p + π⁰'); this.inv = Math.max(this.inv, .8);
      for (const q of this.o) if (q !== o && Math.hypot(q.x - P.x, q.y - P.y) < 2) q.nb = 1; // осмотреться
      this.rays(P.x, P.y, 2); // π⁰ живёт миг: тут же два жёстких луча в разные стороны (тебя держит inv)
      this.spot(o, n ? 'Ты стал нейтроном' : 'Пион сделал тебя протоном', n ? 'Пион забрал твой заряд, и ты стал нейтроном. Коснись протона, пока не распался.' : 'Пион отдал тебе заряд, и ты стал протоном. Ты не распадёшься, но заряды теперь тянут и толкают тебя.');
    }
  },
  // ---------- главы и вызовы ----------
  chapOf() { const cur = this.steps().find(s => !s.d); return cur ? cur.ch : 5; },
  examCh(ch) { return !!EV_CH[ch] && !!EV_CH[ch].fin; },
  tickChapter() {
    if (this.doneAt !== null || this.advanced || G.prev || this.banner < .5) return;
    const F = this.fin;
    if (F) return;
    const c0 = EV_CH[this.chap];
    if (c0 && c0.fin && this.fins[c0.fin] === undefined) { if (Exam.ready(this.chap)) this.startFin(c0.fin); return; }
    const ch = this.chapOf(), n0 = Math.floor(this.chap), was = this.chap && Math.floor(ch) > n0 ? `Глава ${n0} «${EV_CH[n0].n}»` : '';
    if (ch > this.chap) chapPraise(this, ch, was);
    if (!Beat.held('chap', ch > this.chap, this.chap === 0 ? 0 : ch % 1 ? 4 : 3)) return;
    this.chap = ch; this.ch = null;
    const C = EV_CH[ch], n = Math.floor(ch); if (!C) return;
    Known.add('chap:n' + ch); G.taught.push(learntK('chap:n' + ch));
    chapCine(n, EV_CHN, C.fin ? ` · ${EV_CH[n].n}` : '', C, C.fin ? 'n.' + C.fin : null, was);
    if (ch === 3) { this.sling0 = this.st.sling; this.xT = 1; }
    if (ch === 5) this.cool();
  },
  // остыло: лучи гаснут, груз и чужие короткоживущие ушли
  cool() { this.g = []; this.ex = []; this.dropCargo(); fxFlash(P.x, P.y, 20, [255, 200, 150], .25); },
  startFin(k) {
    const b = LB.best('n.' + k), rec = b && b.s <= (k === 'storm' ? EV_WAVES : EV_FNEED[k] * EV_FTOP) ? b.s : 0; // рекорд прежних правил выше потолка — не цель
    const mu = this.has('cat') ? this.mu : null; // с законом мюон ждёт конца вызова
    this.fin = { k, t: EV_FT[k], n: 0, wn: 0, wt: 1.2, pass: 0, rec, mu }; this.g = []; this.waves = []; this.ch = null; this.inv = 1; this.mu = null;
    if (k !== 'four' && this.me.Z + this.me.N < 2) this.become(1, 1, 'протон и нейтрон сошлись'); // свет разбил тебя перед вызовом: начинаешь дейтерием
    if (k === 'bar') this.E = EV_CAP;
    fxRing(P.x, P.y, 1, GOLD, viewRadius(), 1.2); Sfx.play('fresh'); Tel.ev('fin', { k, st: 'go' });
  },
  endFin() {
    const F = this.fin, n = F.k === 'storm' ? F.pass : F.n; this.fin = null; this.fins[F.k] = n; this.waves = []; this.g = []; this.dropCargo(); this.inv = 2; if (F.mu) this.mu = F.mu;
    for (const q of this.o) if (q !== this.me && Math.hypot(q.x - P.x, q.y - P.y) < 4) q.nb = 2;
    const need = EV_FNEED[F.k], g = Exam.grade(n, need), pay = g > 0 ? n * EV_FPAY : 0, pts = Exam.settle(/** @type {any} */ (this), F.k, g), r = Exam.record('n.' + F.k, n, this.cheated);
    this.kn += pay; if (pay) this.float(P.x, P.y - 2, `+${pay} ✦`, GOLD, 18);
    // закон в подарок — только за пройденный вызов; после «Четверти» законов не продают, и дарить нечего
    if (g > 0 && F.k !== 'four' && this.lawsLeft().length > this.gift) this.gift++;
    Sfx.play(r.rec ? 'star' : g > 0 ? 'goal' : 'fizzle'); Tel.ev('fin', { k: F.k, st: 'end', n, rec: r.rec, ok: g > 0 });
    const main = F.k === 'storm' ? `волн мимо: ${n} из ${EV_WAVES}` : F.k === 'bar' ? `ударов: ${n}` : `доведено до гелия: ${n}`;
    Exam.done(/** @type {any} */ (this), Object.values(EV_CH).find(c => c.fin === F.k).n, main + (g >= EV_FTOP ? ', вдвое больше цели' : ''), r.line, { ok: g > 0, pay, pts, need });
  },
  tickTask(dt) {
    const m = this.me; if (!m) return; const F = this.fin;
    if (F && !Cine.on) { F.t -= dt; if (F.t <= 0 || (F.k === 'storm' ? F.wn >= EV_WAVES && !this.waves.length : F.n >= EV_FNEED[F.k] * EV_FTOP)) { this.endFin(); return; } }
    if (this.chap === 2 && !F) {
      if (this.at && Math.hypot(this.at.x - P.x, this.at.y - P.y) < EV_WR) this.shade = Math.min(EV_SHADE, this.shade + dt);
      if (this.kMe() === '1,1') this.hold = Math.min(EV_HOLD, this.hold + dt); // и у ямы тоже: прожитое в тени в счёт (урок 336)
    }
    if (this.chap >= 5) { this.tickE(dt); if (this.en >= 2) this.finish(); }
  },
  // волны лучей: предупреждение пунктиром, потом стена с одним просветом
  tickWaves(dt, R) {
    const F = this.fin;
    if (F && F.k === 'storm' && F.wn < EV_WAVES && (F.wt -= dt) <= 0) {
      F.wt = EV_WEV; F.wn++; const a = Math.random() * TAU; this.waves.push({ x: P.x, y: P.y, a, gap: (Math.random() < .5 ? -1 : 1) * rnd(EV_GAPO[0], EV_GAPO[1]), gw: F.wn > 5 ? EV_GAP - .5 : EV_GAP, t: -EV_WARN, hit: false, R: R * 1.05 });
    }
    for (const w of this.waves) {
      const was = w.t; w.t += dt;
      if (was < 0 && w.t >= 0) this.lanes(w).forEach(([x, y, vx, vy]) => this.g.push({ x, y, vx, vy, E: 9, t: 0, dead: false, wv: w }));
      if (w.t > 2.1 * w.R / EV_GV) { w.dead = true; if (F && !w.hit) { F.pass++; this.float(P.x, P.y - 1.4, 'волна мимо', [150, 235, 255], 14); } }
    }
    this.waves = this.waves.filter(w => !w.dead);
  },
  // дорожки волны: откуда и куда летит каждый луч
  lanes(w) {
    const c = Math.cos(w.a), n = Math.sin(w.a), L = [];
    const H = Math.ceil(w.R * EV_WALL / EV_STEP) * EV_STEP;
    for (let u = -H; u <= H; u += EV_STEP) if (Math.abs(u - w.gap) > w.gw) L.push([w.x - c * w.R - n * u, w.y - n * w.R + c * u, c * EV_GV, n * EV_GV]);
    return L;
  },
  waveHit(g) {
    const m = this.me; g.wv.hit = true; g.dead = true; this.inv = .6; fxFlash(m.x, m.y, 1.4, EV_HARD, .4); Sfx.play('fizzle'); this.st.light++;
    this.E = Math.max(0, this.E - EV_HIT); this.float(m.x, m.y - 1, this.at ? 'волна достаёт и в яме' : 'волна задела', [225, 190, 255], 14);
  },
  // ты — проводник: гелием в главе 4 и в вызове «Четверть»
  leads() { return this.fin ? this.fin.k === 'four' : this.chap >= 4 && this.chap < 5 && this.kMe() === '2,2'; },
  pickable(q) { return q !== this.me && !q.dead && q !== this.cargo && q.Z + q.N <= 3 && !(q.Z === 1 && q.N === 0); },
  partner(q) {
    const c = this.cargo; if (!c || q === c || q === this.me || q.dead) return false;
    const r = this.outcome(c, q, .1); return !!r.out && !r.out.some(([Z, N]) => Z + N > 4) && Math.max(...r.out.map(([Z, N]) => Z + N)) > c.Z + c.N - (r.out.length > 1 ? 1 : 0);
  },
  dropCargo() { const c = this.cargo; if (c) { c.held = false; c.nb = 1; this.cargo = null; } },
  moveCargo() {
    const c = this.cargo, m = this.me; if (!c) return; if (c.dead || !m) { this.cargo = null; return; }
    const a = G.T * 2.4, r = m.rad + c.rad * .6; c.x = P.x + Math.cos(a) * r; c.y = P.y + Math.sin(a) * r; c.vx = P.vx; c.vy = P.vy; c.nb = .5;
  },
  leadContacts() {
    const m = this.me;
    for (const q of this.o) {
      if (q === m || q === this.cargo || q.dead || q.age < .3 || q.nb > 0 || Math.hypot(q.x - m.x, q.y - m.y) > m.rad + q.rad + .25) continue;
      if (!this.cargo) {
        if (!this.pickable(q)) continue;
        this.cargo = q; q.held = true; Sfx.play('grab'); fxRing(q.x, q.y, .2, GOLD, 1.4, .4);
        this.spot(m, 'Проводник', 'Ядро летит с тобой. Подводи его к частицам, на которые указывают стрелки, пока оно не станет гелием.');
        return;
      }
      if (!this.partner(q)) { q.nb = .4; continue; }
      const c = this.cargo, out = [...this.outcome(c, q).out].sort((a, b) => b[0] + b[1] - a[0] - a[1]), [Z, N] = out.shift(); c.dead = q.dead = true;
      const o = this.mk(Z, N, c.x, c.y, 0, 0); o.age = 1; o.mine = true; o.nb = .8;
      out.forEach(([z, n]) => { const a = Math.random() * TAU, e = this.mk(z, n, q.x, q.y, Math.cos(a) * 5, Math.sin(a) * 5); e.age = 1; e.nb = 1.2; if (!z) e.life = rnd(60, 90); });
      fxRing(o.x, o.y, .3, [255, 220, 150], 2, .5); Sfx.play('segment'); this.cargo = null;
      if (nkey(o) === '2,2') {
        const a = Math.atan2(P.y - o.y, P.x - o.x) + Math.PI; o.vx = Math.cos(a) * 4; o.vy = Math.sin(a) * 4; o.nb = 2;
        this.st.led++; if (this.fin) this.fin.n++; this.E = Math.min(EV_CAP, this.E + 6); this.float(o.x, o.y - .6, nsym(nkey(o)) + (this.fin ? ' +1' : ''), GOLD, 16); fxFlash(o.x, o.y, 1.4, [255, 240, 200], .4);
      } else { this.cargo = o; o.held = true; this.float(o.x, o.y - .6, nsym(nkey(o)), [220, 230, 255], 14); }
      return;
    }
  },
  // финал «Барьер»: заряженного пробивают рывком насквозь; остальное в финалах просто расступается
  // в финале барьер выше: случайного рывка мало. Он один для ²H, ³H и ³He: гелию-3 с двумя зарядами удар доставался дороже, а очко то же (REVIEW_NEON_10 б10)
  finBar(q) { return Nuclei.vBar(/** @type {any} */ ({ Z: 1 }), q) * (this.has('tun') ? .75 : 1) * EV_FB; },
  finContacts(dt) {
    const m = this.me;
    for (const q of this.o) {
      if (q === m || q.dead || q.age < .3 || q.nb > 0 || !nucHit(m, q, dt, (m.rad + q.rad) * .85)) continue;
      const v = Math.hypot(m.vx - q.vx, m.vy - q.vy), b = this.finBar(q);
      if (this.fin.k === 'bar' && q.Z) {
        if (v >= b && P.dashT > 0) {
          const k = this.sd ? 2 : 1, d = Math.hypot(P.vx, P.vy) || 1; this.fin.n += k; this.E = Math.min(EV_CAP, this.E + 8); q.nb = 1.5; q.vx = -P.vy / d * 6; q.vy = P.vx / d * 6;
          fxFlash(q.x, q.y, 1.4, [255, 240, 200], .4); fxRing(q.x, q.y, .3, N_OK, 2, .5); this.float(q.x, q.y - .6, k > 1 ? 'пробил с разгона +2' : 'пробил +1', N_OK, 15); Sfx.play('segment'); continue;
        }
        q.nb = .6; this.recoil(q); this.float(q.x, q.y - .6, 'барьер: нужен рывок сильнее', N_BAR, 13); return;
      }
      q.nb = .6; const dx = q.x - m.x, dy = q.y - m.y, d = Math.hypot(dx, dy) || 1; q.vx += dx / d * 3; q.vy += dy / d * 3;
    }
  },
  // глава 5: электрон садится, если подлететь не спеша и подержаться рядом
  eAdd(vx, vy) { const a = Math.random() * TAU; this.es.push({ x: P.x + Math.cos(a) * 2.2, y: P.y + Math.sin(a) * 2.2, vx, vy }); },
  tickE(dt) {
    const m = this.me, e = this.en < 2 ? this.es.map(e => ({ e, d: Math.hypot(e.x - m.x, e.y - m.y) })).sort((a, b) => a.d - b.d)[0] : null;
    const near = e && this.en < 2 && e.d < m.rad + EV_ED, slow = near && Math.hypot(e.e.vx - m.vx, e.e.vy - m.vy) < EV_EV;
    this.eHot = near ? e.e : null; this.et = near && slow ? this.et + dt : Math.max(0, this.et - dt * 1.5); this.eFast = !!near && !slow;
    if (near && !slow && Math.hypot(m.vx, m.vy) > EV_EV && G.T - (this.sayT || -9) > 2) { this.sayT = G.T; this.float(m.x, m.y - 1, 'слишком быстро: подлети медленнее', [255, 190, 150], 13); }
    if (this.et < EV_ET[this.en] || !this.eHot) return;
    this.et = 0; this.es = this.es.filter(q => q !== this.eHot); this.eHot = null; this.en++; this.kn += 5; fxFlash(m.x, m.y, 1.6, N_COL.e, .5); fxRing(m.x, m.y, .4, N_COL.e, 2.4, .7); Sfx.play('segment');
    this.float(m.x, m.y - 1, this.en > 1 ? 'атом гелия' : 'первый электрон твой', N_COL.e, 16);
    if (this.en === 1) this.spot(m, 'Электрон держится', 'Холодно, и электрон уже не выбить. До целого атома гелия нужен ещё один.');
  },
  // Вселенная повторяет твой путь: нейтроны приходят (всё реже), и попадается то, чем ты уже был
  repeat(dt) {
    if ((this.cd -= dt) > 0) return;
    this.cd = 2;
    const cnt = k => this.o.reduce((s, o) => s + (o !== this.me && nkey(o) === k ? 1 : 0), 0);
    const put = (Z, N) => { const [x, y] = torPos(2), o = this.mk(Z, N, x, y); o.age = 1; if (!Z) o.life = rnd(80, 200); };
    if (cnt('0,1') < Math.max(this.chap >= 4 ? 14 : 8, this.nWant * Math.exp(-this.t / 500))) put(0, 1);
    const np = cnt('1,0'); if (np < EV_P * .7) put(1, 0);
    // каждый распавшийся нейтрон прибавляет протон: без предела их за 8 минут становилось 200, и отталкивание съедало всю энергию (урок 334)
    if (np > EV_P) for (const o of this.o.filter(o => o !== this.me && o !== this.cargo && !o.dead && nkey(o) === '1,0' && !inView(o.x, o.y, 2)).sort((a, b) => (a.mine ? 1 : 0) - (b.mine ? 1 : 0)).slice(0, Math.min(3, np - EV_P))) o.dead = true;
    for (const [k, top, per] of [['1,1', 8, 12], ['1,2', 4, 20], ['2,1', 5, 18]]) if (this.seen.has(k) && cnt(k) < Math.min(top, 1 + (this.t - this.seenAt[k]) / per)) { const [Z, N] = k.split(',').map(Number); put(Z, N); }
  },
  // новое понятие — стоп-кадр, по одному (очередь Spot)
  teach() {
    const z = !this.fin && this.zs.find(z => z.out < 0 && z.t > .5 && onScreen(...W2S(z.x, z.y), -60)), ok = () => z.out < 0 && !this.fin; // о покупках — подсказкой в полосе, игра идёт
    if (z && this.gift) Note.how(z, 'Закон в подарок', `${this.st.laws < this.giftH ? `Ты собрал в «Адронах» больше обычного, поэтому ${this.giftH > 1 ? 'два закона достанутся' : 'один закон достанется'} тебе даром.` : 'За пройденный вызов один закон достанется тебе даром.'} Влети в любой шестиугольник.`, EV_SZR, () => ok() && this.gift > 0);
    else if (z) Note.how(z, 'Закон за ✦', 'Влети в шестиугольник, и закон твой до конца уровня. Каждый следующий дороже, а лежат они по всей карте.', EV_SZR, ok);
    const m = this.me; if (!m || !Spot.gapOk()) return; // ищет цель, когда её уже можно показать: за перерыв она ушла бы из кадра
    const clear = q => { const [, y] = W2S(q.x, q.y); return inView(q.x, q.y, -1) && y > (G.taskY || 0) + 20 && y < Math.min(G.H - 150, aboveShop() - 115); }; // не под заданием и не на схеме
    const near = (l, d, f) => l.find(q => q !== m && !q.dead && Math.hypot(q.x - m.x, q.y - m.y) < d && clear(q) && (!f || f(q)));
    if (m.Z && Math.hypot(...this.f) > 1.2 && !Spot.had('Поле')) { const e = near(this.es, 3), q = e || near(this.o, 3, o => o.Z > 0); if (q) this.spot({ x: q.x, y: q.y }, 'Поле', e ? 'У электрона отрицательный заряд, и тебя к нему тянет. А протоны тебя отталкивают.' : 'У протона такой же заряд, как у тебя, и вы отталкиваетесь. А к электрону тебя тянет.', .9); }
    if (!Spot.had('Яма')) { const w = this.wells.find(w => clear(w) && Math.hypot(w.x - m.x, w.y - m.y) < EV_WR + 4); if (w) { this.spot(w, 'Яма', 'Яма затягивает всё, а внутри кружат крупные сгустки энергии. Из-за второго кольца выбраться можно только рывком. Тлеет фиолетовым: сейчас выбросит жёсткий свет, отойди.', EV_W2); return; } }
    if (this.chap >= 5 && !Spot.had('Холодный электрон')) { const e = near(this.es, 7); if (e) { this.spot(e, 'Холодный электрон', 'Электрон больше не отскакивает. Подлети медленно и побудь рядом, пока вокруг него не замкнётся дуга.'); return; } }
    if (this.gift || this.fin) return;
    if (!m.Z && !Spot.had('Нейтрон не чувствует поля') && near(this.o, 4, o => o.Z > 0)) this.spot(m, 'Нейтрон не чувствует поля', 'У тебя нет заряда, и ты летишь прямо. Дуга показывает, сколько осталось до распада.');
    for (const [t, f, txt] of /** @type {[string, (e: any) => boolean, string][]} */ ([
      ['Пион', e => !this.st.pi && e.sp !== 'mu' && this.useX(e), 'Пион превращает протон в нейтрон, а нейтрон в протон. Ловить его или нет, решай сам.'],
      ['Мюон', e => !this.st.mu && e.sp === 'mu' && this.useX(e), 'Мюон похож на электрон, но тяжелее. Догони его, и протон сольётся с тобой от касания.'],
    ])) if (!Spot.had(t)) { const e = near(this.ex, 7, f); if (e) { this.spot(e, t, txt, .9); return; } }
    if (!Spot.had('Жёсткий свет')) { const g = this.g.find(g => this.hard(g) && clear(g) && Math.hypot(g.x - m.x, g.y - m.y) < 8); if (g) this.spot(g, 'Жёсткий свет', (m.Z + m.N > 1 ? 'Фиолетовый луч разобьёт твоё ядро' : 'Фиолетовый луч отнимет у тебя энергию') + '. Пунктир показывает его путь: отойди или пролети сквозь него рывком.', .9); }
    if (!Spot.had('Вселенная повторяет тебя')) { const q = near(this.o, 8, o => N_BIND[nkey(o)] && !o.mine && o.nb <= 0); if (q && this.seen.has(nkey(q))) this.spot(q, 'Вселенная повторяет тебя', 'Готовые ядра теперь появляются и вокруг. Слейся с таким, и путь до гелия станет короче.'); }
  },

  // ---------- задание, итог ----------
  bal() { return Math.floor(this.kn - this.spent); },
  how() {
    const k = this.kMe(), dash = isTouch() ? 'держи ◉ и отпусти' : 'зажми кнопку мыши и отпусти';
    const H = /** @type {Record<string, string>} */ ({ '1,0': 'ты протон. Догони нейтрон, серый шарик, и коснись его', '0,1': 'ты нейтрон. Подлети к любому протону и коснись его',
      '1,1': `коснись нейтрона, и станешь тритием ³H, или пробей протон рывком, и станешь гелием-3 ³He. Для рывка ${dash}`, '1,2': `ты тритий ³H. Пробей протон рывком, и станешь гелием-4. Для рывка ${dash}`, '2,1': 'ты гелий-3 ³He. Коснись нейтрона, и станешь гелием-4', '2,2': 'ты гелий-4 ⁴He' });
    if (this.hot() && k === '1,1') return 'пока слишком горячо, и дейтерию не вырасти. Береги его от фиолетовых лучей';
    if (this.me && this.need() && !this.ready()) return 'собирай золотые сгустки энергии, пока кольцо вокруг тебя не дойдёт до метки';
    if (this.mu) return k === '1,2' || k === '1,1' ? `мюон закрыл твой заряд, и барьера нет. Коснись ${k === '1,1' ? 'протона или нейтрона' : 'протона'}` : H[k];
    return H[k] || `${isTouch() ? 'коснись протона или нейтрона' : 'кликни по протону или нейтрону'}, чтобы выбрать, кем быть`;
  },
  // «Как выполнить» крупно: та же строка и правило, которое за ней стоит
  howX() {
    const k = this.kMe(), n = this.me && this.need() ? ` Сначала собери золотые сгустки: кольцо должно дойти до метки.` : '';
    const R = /** @type {Record<string, string>} */ ({ '1,0': 'У нейтрона нет заряда, поэтому он тебя не отталкивает, и для слияния хватит касания.', '0,1': 'У тебя нет заряда, и хватит касания. Поторопись: меньше чем через минуту нейтрон распадётся.',
      '1,1': 'Нейтрона хватит коснуться, а в протон врежься рывком. Не в полную силу: ядро разобьётся.', '1,2': 'Врежься в протон рывком. Слишком сильный удар разобьёт ядро: цвет прицела подскажет.', '2,1': 'У нейтрона нет заряда, поэтому рывок не нужен.', '2,2': 'Гелий-4 прочнее всех лёгких ядер, и свет его не разбивает.' });
    const a = this.how(); return `${a[0].toUpperCase() + a.slice(1)}. ${R[k] || ''}${/запас|сгустк/.test(a) ? '' : n}`.trim();
  },
  // вызов в карточке — только имя; часы и счёт — плашкой у тебя (Exam.draw), как на других уровнях (урок 280; автор 07.12: «в ядрах опять
  // таймеры вызовов прямо в карточке задания, мы договорились что везде это будет рядом с тобой», урок 286)
  finT(k, idle) { return idle; },
  /** плашка идущего вызова: полоса — остаток времени (у «Грозы» — сколько волн уже пришло), пустые кружки — норма @returns {ExamHud | null} */
  finHud() {
    const F = this.fin; if (!F || Cine.on) return null; const st = F.k === 'storm', m = { ic: st ? '≋' : F.k === 'bar' ? 'p⁺' : '⁴He', n: st ? F.pass : F.n, of: EV_FNEED[F.k], rec: F.rec };
    return st ? { left: null, up: F.wn, T: EV_WAVES, key: F.k, marks: [m] } : { left: F.t, T: EV_FT[F.k], key: F.k, marks: [m] };
  },
  steps() {
    const s = this.seen, h = this.how(), hX = this.howX(), has3 = s.has('1,2') || s.has('2,1') || s.has('2,2'), f = this.fins, run = k => !!this.fin && this.fin.k === k, dash = isTouch() ? 'держи ◉ и отпусти' : 'зажми кнопку мыши и отпусти';
    return [
      { t: 'Выбрать, кем быть', h, hx: `Протон живёт вечно, но заряды его тянут и толкают. Нейтрон летит прямо, но распадается меньше чем через минуту. ${isTouch() ? 'Коснись той частицы' : 'Кликни по той частице'}, которой хочешь стать.`, s: 'выбор сделан', d: !!this.born, ch: 1 },
      { t: 'Стать дейтерием ²H', h, hx: hX, s: 'дейтерий', d: s.has('1,1') || has3, ch: 1 },
      { t: 'Переждать лучи у ямы', h: 'дно ямы поглощает лучи, и за ним тень. Подлети к тёмным кольцам ямы и побудь у края', hx: 'держись у внешнего кольца ямы: лучей там меньше. За второе кольцо не заходи, оттуда выберешься только рывком', p: [Math.floor(this.shade), EV_SHADE], s: 'тень', d: this.shade >= EV_SHADE, ch: 2 },
      { t: `Прожить дейтерием ${EV_HOLD} секунд`, h: this.kMe() === '1,1' ? 'уходи с пути фиолетовых лучей или пролетай сквозь них рывком' : h, hx: this.kMe() === '1,1' ? 'пунктир показывает, куда летит фиолетовый луч: отойди или пролети сквозь него рывком. Разбил: снова стань дейтерием, счёт продолжится' : hX, p: [Math.floor(Math.min(EV_HOLD, this.hold)), EV_HOLD], s: 'дейтерий выжил', d: this.hold >= EV_HOLD, ch: 2 },
      { k: 'Гроза света', ex: 'storm', wait: run('storm'), t: this.finT('storm', 'Гроза света'), h: 'пунктир показывает, где пройдут лучи. Встань туда, где пунктира нет', hx: 'пунктир показывает лучи волны. Найди в стене просвет и встань в него, пока они не долетели. Рывок сквозь них не проносит', s: `«Гроза»: ${evN(f.storm || 0, EV_FN.storm)} мимо`, d: f.storm !== undefined, ch: 2.5 },
      { t: 'Рывок с разгона', h: `покружи у края ямы, пока голубая дуга не замкнётся: следующий рывок будет бесплатным. Для рывка ${dash}`, hx: `покружи между внешним и вторым кольцом, пока голубая дуга не замкнётся. Следующий рывок бесплатный и сразу в полную силу. Для рывка ${dash}.`, s: 'разгон', d: this.chap >= 3 && this.st.sling > this.sling0, ch: 3 },
      { t: 'Стать тритием ³H или гелием-3', h, hx: hX, items: [['³H', s.has('1,2')], ['³He', s.has('2,1')]], s: 'почти гелий', d: has3, ch: 3 },
      { k: 'Барьер', ex: 'bar', wait: run('bar'), t: this.finT('bar', 'Барьер'), h: `пробивай протоны рывком, для этого ${dash}. Удар с разгона у края ямы засчитается за два`, hx: `целься в протон и бей сильнее обычного: барьер здесь выше. Для рывка ${dash}. Разгон у края ямы засчитает удар за два.`, s: `«Барьер»: ${evN(f.bar || 0, EV_FN.bar)}`, d: f.bar !== undefined, ch: 3.5 },
      { t: 'Стать гелием ⁴He', h, hx: hX, s: 'гелий-4', d: s.has('2,2'), ch: 4 },
      { t: 'Провести другое ядро до гелия', h: this.cargo ? `с тобой летит ${nsym(nkey(this.cargo))}. Подлети к частице, на которую указывают стрелки, и коснись её` : 'коснись нейтрона или лёгкого ядра, и оно полетит с тобой', hx: 'коснись нейтрона или лёгкого ядра, и оно полетит с тобой. Веди его к частицам, на которые указывают стрелки', s: 'проводник', d: this.fins.four !== undefined || this.st.led > 0, ch: 4 },
      { k: 'Четверть', ex: 'four', wait: run('four'), t: this.finT('four', 'Четверть'), h: 'бери ядро с собой и доводи его до гелия. Стрелки покажут, кто ему нужен', hx: 'начинай с почти готовых: ³He и ³H не хватает одной встречи, ²H двух. Стрелки показывают, какая частица нужна, а от фиолетовых лучей ядро уводи', s: `«Четверть»: ${evN(f.four || 0, EV_FN.four)}`, d: f.four !== undefined, ch: 4.5 },
      { t: 'Поймать электрон', h: 'подлети медленно к голубому шарику и побудь рядом, пока не замкнётся дуга', hx: 'подлети к голубому электрону медленно и держись рядом, пока вокруг него не замкнётся дуга', s: 'первый электрон', d: this.en > 0, ch: 5 },
      { t: 'Стать атомом гелия', h: 'поймай второй электрон: подлети к нему медленно и побудь рядом', hx: 'нужен второй электрон. Подлети медленно и держись рядом: дуга у него замыкается дольше', s: 'атом гелия', d: this.en > 1, ch: 5 },
    ];
  },
  tally() {
    const st = this.st, p = this.path.map(evSym);
    return { name: 'Ядра', rows: [['⏱ уровень', fmtClock(this.doneAt ?? this.clock)], ['твой путь', p.length > 9 ? p.slice(0, 4).join(' → ') + ' → … → ' + p.slice(-4).join(' → ') : p.join(' → ')], ['твой портрет', this.portrait()], ['«Гроза света»', `${this.fins.storm || 0}/${EV_WAVES}`], ['«Барьер» · «Четверть»', `${this.fins.bar || 0} · ${this.fins.four || 0}`], ['шагов назад', st.back], ['рывков', st.dash], ['сгустков собрано', st.got], ['из них в ямах', st.rich], ['законов взято', st.laws], ['гелия во Вселенной', Math.round(this.Y() * 100) + ' %'], ['очки за гелий', Math.round(this.Y() * 2000)]] };
  },
  // кем ты был на этом пути: самое заметное в забеге
  portrait() {
    const st = this.st;
    return st.muF > 1 ? 'обходил барьеры' : st.sling > 6 ? 'разгонялся у края' : st.back === 0 ? 'ни шагу назад' : st.back > 6 ? 'падал и вставал' : st.rich > 25 ? 'нырял за богатством' : st.laws > 3 ? 'собирал законы' : 'шёл ровно';
  },
  cheat() { this.cheated = true; if (this.choice) this.pick('1,0'); if (this.doneAt === null) { this.become(2, 2); this.fins = { ...EV_FNEED }; this.fin = null; this.chap = 5; this.en = 2; this.finish(); } },

  // ---------- рисование ----------
  draw(al) {
    const z = cam.z;
    for (const w of this.wells) this.drawWell(w, z, al);
    this.drawZs(al);
    for (const w of this.wells) if (w.erGo != null) { // тлеет перед выбросом: поверх темноты ямы, пульс чаще к выбросу
      const [x, y] = W2S(w.x, w.y), k = clamp(1 - (w.erGo - this.t) / EV_ERW, 0, 1), pu = .6 + .4 * Math.sin(G.T * (14 + 26 * k));
      glow(x, y, (EV_W1 + 2.2) * z, EV_HARD, (.35 + .5 * k) * pu * al); ring(x, y, (EV_W1 + .3 + 1.2 * k) * z, EV_HARD, pu * al, 4); ring(x, y, EV_W1 * .6 * z, [255, 220, 255], (.4 + .6 * k) * al, 3);
    }
    for (const c of this.cl) { const [x, y] = W2S(c.x, c.y); if (c.off > 0 || !onScreen(x, y, 30)) continue; const r = ((c.w ? .3 : c.e ? .22 : .14) + .03 * Math.sin(c.t * 3)) * z; glow(x, y, r * 4, EV_C, .4 * al); ball(x, y, Math.max(2, r), [255, 236, 180], al); }
    for (const g of this.g) {
      const [x, y] = W2S(g.x, g.y), hard = this.doneAt === null && this.hard(g); if (!onScreen(x, y, 120)) continue;
      const c = hard ? EV_HARD : [255, 235, 200], k = z / EV_GV;
      if (hard) { line2(x, y, x + g.vx * k * 3.5, y + g.vy * k * 3.5, c, .45 * al); glow(x, y, .55 * z, c, .5 * al); }
      line(x, y, x - g.vx * k * 1.3, y - g.vy * k * 1.3, c, (hard ? .95 : .22) * al, hard ? Math.max(3, .12 * z) : 1.5);
    }
    for (const e of this.es) { const [x, y] = W2S(e.x, e.y); if (!onScreen(x, y, 20)) continue; glow(x, y, .45 * z, N_COL.e, .4 * al); ball(x, y, Math.max(2.5, .14 * z), [200, 235, 255], al); label('e⁻', x, y - .42 * z, 11, N_COL.e, .75 * al, 700); }
    for (const e of this.ex) {
      const [x, y] = W2S(e.x, e.y), X = EV_X[e.sp], c = X.c || [255, 255, 255]; if (!onScreen(x, y, 30)) continue;
      const r = Math.max(3, e.rad * z), bl = e.life < 2 ? .55 + .45 * Math.sin(G.T * 16) : 1; // мигает перед распадом
      glow(x, y, r * 3, c, .45 * bl * al); ball(x, y, r, X.c || [240, 242, 250], bl * al);
      if (X.q) label(X.q > 0 ? '+' : '−', x, y + .5, Math.max(9, r * 1.1), [40, 40, 60], .9 * al, 800);
      label(X.s, x, y - r - 11, 13, c, .95 * al, 800);
      if (this.doneAt === null && this.useX(e)) { const u = e.life / X.T; arc(x, y, r + 7, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(.999, u), N_OK, .85 * al, 2); } // годится тебе: дуга — сколько проживёт
    }
    for (const e of this.el) { const [x, y] = W2S(e.x, e.y); ball(x, y, 2.5, [200, 235, 255], al * (1 - e.age / 3)); }
    for (const [a, b, k] of this.cb) { // поле между зарядами — дуги, как у обычных «Ядер»
      if (a.dead || b.dead) continue;
      const [ax, ay] = W2S(a.x, a.y), [bx, by] = W2S(b.x, b.y), an = Math.atan2(by - ay, bx - ax);
      arc(ax, ay, (a.rad + .16) * z, an - .6, an + .6, N_BAR, .6 * k * al, 2); arc(bx, by, (b.rad + .16) * z, an + Math.PI - .6, an + Math.PI + .6, N_BAR, .6 * k * al, 2);
    }
    for (const o of this.o) if (o !== this.me) this.drawNuc(o, al);
    ctx.globalAlpha = 1;
  },
  // яма: чем глубже, тем толще кольца и темнее
  drawWell(w, z, al) {
    const [x, y] = W2S(w.x, w.y); if (!onScreen(x, y, EV_WR * z + 10)) return;
    const g = ctx.createRadialGradient(x, y, 0, x, y, EV_WR * z);
    g.addColorStop(0, rgb([0, 0, 4], .97 * al)); g.addColorStop(.2, rgb([6, 8, 40], .85 * al)); g.addColorStop(.57, rgb([40, 50, 130], .34 * al)); g.addColorStop(1, rgb([60, 80, 170], 0));
    ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, EV_WR * z, 0, TAU); ctx.fill();
    ring(x, y, EV_WR * z, [130, 150, 255], .3 * al, 1, [4, 8]);
    ring(x, y, EV_W2 * z, [150, 165, 255], .75 * al, 2.5);
    ring(x, y, EV_W1 * z, [200, 160, 255], .9 * al, 4);
    for (let i = 0; i < 3; i++) { const k = ((G.T * .25 + i / 3) % 1), r = lerp(EV_WR, EV_W1, k); ring(x, y, r * z, [130, 150, 255], .22 * Math.sin(k * Math.PI) * al, 1.5); } // кольца бегут внутрь: туда и тянет
  },
  // волна: пунктир — дорожки лучей, просвет виден
  drawWaves(al) {
    for (const w of this.waves) if (w.t < 0) {
      const k = 1 + w.t / EV_WARN, c = Math.cos(w.a), n = Math.sin(w.a);
      for (const [x, y] of this.lanes(w)) { const [a, b] = W2S(x, y), [d, e] = W2S(x + c * w.R * 2, y + n * w.R * 2); line2(a, b, d, e, EV_HARD, (.15 + .4 * k) * al); }
      const gx = w.x - c * w.R - n * w.gap, gy = w.y - n * w.R + c * w.gap, [a, b] = W2S(gx, gy), [d, e] = W2S(gx + c * w.R * 2, gy + n * w.R * 2); line(a, b, d, e, N_OK, .1 * al, w.gw * 1.6 * cam.z); // просвет
    }
  },
  drawPlayer(al) {
    if (this.waves.length) this.drawWaves(al);
    const z = cam.z, m = this.me, [x, y] = W2S(P.x, P.y); ctx.globalAlpha = al;
    const hv = !m && G.started && !G.prev ? this.hov() : null;
    if (this.choice && G.started && !G.prev) for (const c of this.choice) { // под курсором — ярче, с тем, кем станешь; другое тише
      const [cx, cy] = W2S(c.x, c.y), isP = c.k === '1,0', on = c === hv, a = hv && !on ? .55 * al : al;
      if (on) line(x, y, cx, cy, GOLD, .45 * al, 2);
      glow(cx, cy, (on ? 2.3 : 1.8) * z, isP ? NUC_C.p : NUC_C.n, (on ? .5 : .3) * a); ctx.globalAlpha = a; drawNucleon(cx, cy, .75 * z, isP ? 'p' : 'n', G.T); ctx.globalAlpha = al;
      ring(cx, cy, (on ? 1.2 : 1 + .06 * Math.sin(G.T * 4)) * z, GOLD, (on ? 1 : .6) * a, on ? 3 : 2);
      label(isP ? 'протон' : 'нейтрон', cx, cy + 1.35 * z, 17, [255, 255, 255], a, 800);
      label(isP ? 'живёт вечно, но протоны рядом отнимают энергию' : 'летит прямо, но вне ядра живёт недолго', cx, cy + 1.35 * z + 19, 13, [215, 220, 240], .9 * a, 600);
      if (on) labelIn(`${isTouch() ? 'коснись' : 'кликни'}: станешь ${isP ? 'протоном' : 'нейтроном'}`, cx, cy - 1.45 * z - 14, 15, GOLD, al, 800);
    }
    if (this.choice && G.started && !G.prev) edgeArrows(this.choice.map(c => /** @type {[number, number, string]} */ ([c.x, c.y, c.k === '1,0' ? 'p' : 'n'])), 2); // кадр сдвинут — стрелки к выбору
    if (m) this.drawMe(al, x, y, z, m);
    else if (G.started && !G.prev) { // выбор ждёт: строка на месте, пока не выбрал (тупика нет)
      glow(x, y, .8 * z, [255, 255, 255], .5 * al); ball(x, y, .18 * z, [255, 255, 255], al);
      if (this.clock > 1 && !hv && !Talk.blocked()) { Tips.ok('evo:pick'); tipLine(this.how(), al); }
    }
    if (m && this.doneAt === null && !G.prev) this.drawGuide(al, z);
    if (m) Exam.draw(this.finHud());
    for (const fl of this.floats) { const [fx, fy] = W2S(fl.x, fl.y); labelIn(fl.txt, fx, fy - 16 - fl.t * 26, fl.sz, fl.c, clamp(1.6 - fl.t, 0, 1), 700); }
    if (!G.prev) this.drawCaptions();
    ctx.globalAlpha = 1;
  },
  // куда лететь: стрелки у края к тому, с чем можно слиться, кольцо на ближайшем
  drawGuide(al, z) {
    if (this.fin && this.fin.k === 'storm') return;
    if (this.chap >= 5) { const E = this.en < 2 ? this.es.filter(e => !this.wellAt(e.x, e.y)) : []; edgeArrows(E.map(e => [e.x, e.y, 'e⁻', N_COL.e]), 2); if (this.eHot) { const [ex, ey] = W2S(this.eHot.x, this.eHot.y); arc(ex, ey, 13, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(this.et / EV_ET[Math.min(1, this.en)], .001, .999), this.eFast ? [255, 150, 130] : N_OK, .95 * al, 3); ring(ex, ey, 13, [255, 255, 255], .2 * al, 3); } return; }
    if (this.leads()) {
      const L = this.o.filter(q => this.cargo ? this.partner(q) : this.pickable(q)), dP = q => Math.hypot(q.x - P.x, q.y - P.y);
      edgeArrows(L.map(o => [o.x, o.y, o.Z ? nsym(nkey(o)) : N_COL.n]), 2);
      for (const t of L.filter(q => inView(q.x, q.y, -.5)).sort((a, b) => dP(a) - dP(b)).slice(0, 2)) { const [tx, ty] = W2S(t.x, t.y); ring(tx, ty, t.rad * z + 9 + 3 * Math.sin(G.T * 5), this.cargo ? N_OK : GOLD, .8 * al, 2); }
      return;
    }
    if (this.chap === 2 && this.shade < EV_SHADE || this.chap === 3 && this.st.sling <= this.sling0 && this.fins.bar === undefined) {
      const w = [...this.wells].sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0]; if (w && !onScreen(...W2S(w.x, w.y), -EDGE_M)) { edgeArrows([[w.x, w.y, [160, 175, 255]]], 1); const [ax, ay, an] = edgeAt(w.x, w.y); label('яма', ax - Math.cos(an) * 30, ay - Math.sin(an) * 22, 12, [180, 192, 255], .95 * al, 800); } return;
    }
    if (this.fin) return;
    const L1 = this.o.filter(q => this.free(q) && this.use(q) === 1), L = L1.length ? L1 : this.o.filter(q => this.free(q) && this.use(q) === 2);
    if (!this.ready() && Spot.had('Яма')) {
      const w = [...this.wells].sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0];
      if (w && !onScreen(...W2S(w.x, w.y), -EDGE_M)) { edgeArrows([[w.x, w.y, [160, 175, 255]]], 1); const [ax, ay, an] = edgeAt(w.x, w.y); label('яма', ax - Math.cos(an) * 30, ay - Math.sin(an) * 22, 12, [180, 192, 255], .95 * al, 800); }
    }
    const X1 = this.ex.filter(e => this.useX(e)); if (X1.length) edgeArrows(X1.map(e => [e.x, e.y, EV_X[e.sp].s, EV_X[e.sp].c || [255, 255, 255]]), 1);
    if (!this.ready()) return; // пока копишь — ищешь сгустки, а не пару
    edgeArrows(L.map(o => [o.x, o.y, o.Z ? nsym(nkey(o)) : N_COL.n]), 2);
    const vis = q => inView(q.x, q.y, -.5), dP = q => Math.hypot(q.x - P.x, q.y - P.y);
    const t = Pin.get('evo:t', q => this.o.includes(q) && L.includes(q) && vis(q), () => L.filter(vis).sort((a, b) => dP(a) - dP(b))[0]);
    if (!t || !Tips.ok('evo:to' + this.kMe().replace(',', this.born === '1,0' ? 'p' : 'n'))) return;
    const [tx, ty] = W2S(t.x, t.y); ring(tx, ty, t.rad * z + 9 + 3 * Math.sin(G.T * 5), this.use(t) === 1 ? N_OK : N_BAR, .8 * al, 2);
  },
  drawMe(al, x, y, z, m) {
    const R = m.rad * z, q = this.q(), r = R + .7 * z, up = -Math.PI / 2;
    if (P.dashT > 0) line(x, y, x - P.vx * .12 * z, y - P.vy * .12 * z, GOLD, .6 * al, Math.max(3, R * .9));
    glow(x, y, R + 1.3 * z, GOLD, .16 * al);
    m.held = false; this.drawNuc(m, this.inv > 0 ? al * (.65 + .35 * Math.sin(G.T * 22)) : al); m.held = true; ctx.globalAlpha = 1;
    for (let i = 0; i < this.en; i++) { const a = G.T * 2.2 + i * Math.PI, rr = R + 1.05 * z; ring(x, y, rr, N_COL.e, .25 * al, 1); const ex = x + Math.cos(a) * rr, ey = y + Math.sin(a) * rr; glow(ex, ey, .45 * z, N_COL.e, .6 * al); ball(ex, ey, Math.max(3, .15 * z), [200, 235, 255], al); } // твои электроны
    if (this.doneAt !== null) return;
    const side = this.mu ? [this.mu.t / EV_X.mu.T, EV_X.mu.c, R * .9 + 4, 9] : null; // мюон при тебе: сколько осталось
    if (side) {
      const [u, c, rr, w] = /** @type {[number, any, number, number]} */ (side), a = G.T * w, sx = x + Math.cos(a) * rr, sy = y + Math.sin(a) * rr;
      glow(sx, sy, .5 * z, c, .6 * al); ball(sx, sy, .16 * z, c, al); label('μ', sx, sy + .5, 9, [40, 30, 20], al, 800);
      arc(x, y, R + .32 * z, up, up + TAU * clamp(u, .001, .999), c, .95 * al, 3);
    }
    // запас энергии — кольцо вокруг тебя, без цифр
    ring(x, y, r, [255, 255, 255], .14 * al, 4); arc(x, y, r, up, up + TAU * Math.max(.001, this.E / EV_CAP), this.E < EV_DC0 ? [255, 120, 110] : EV_C, .9 * al, 4);
    const nd = this.need(); if (nd) { const a = up + TAU * nd / EV_CAP, c = Math.cos(a), s = Math.sin(a), rd = this.ready(); line(x + c * (r - 6), y + s * (r - 6), x + c * (r + 7), y + s * (r + 7), rd ? N_OK : [255, 255, 255], .95 * al, 3); if (rd) ring(x, y, r + 4, N_OK, (.45 + .25 * Math.sin(G.T * 5)) * al, 1.5); } // метка слияния
    if (this.sl > 0) arc(x, y, r + 5, up, up + TAU * this.sl, [150, 225, 255], (this.sl >= 1 ? .7 + .3 * Math.sin(G.T * 9) : .55) * al, 2.5); // разгон из ямы
    if (this.has('bond') && this.sh <= 0) ring(x, y, R + .25 * z, [150, 225, 255], .7 * al, 1.5, [3, 4]);
    if (this.ch) arc(x, y, r, up + TAU * Math.max(0, this.E - this.cost(q)) / EV_CAP, up + TAU * this.E / EV_CAP, [255, 255, 255], .95 * al, 4); // сколько уйдёт на рывок
    // чужие плюсы рядом: нити отталкивания и красное мигание запаса
    if (this.qd > 0) { this.eachQ((o, k) => { const [ox, oy] = W2S(o.x, o.y); line(x, y, ox, oy, [255, 110, 95], (.35 + .5 * k) * al, 1.5 + 3 * k); }); ring(x, y, r, [255, 110, 95], (.25 + .5 * Math.abs(Math.sin(G.T * 7))) * Math.min(1, this.qd / 3) * al, 4); }
    const fl = Math.hypot(...this.f); // куда тянет поле
    if (fl > .6) { const a = Math.atan2(this.f[1], this.f[0]); arc(x, y, r + 7, a - .35, a + .35, [140, 205, 255], (.3 + .6 * Math.min(1, fl / 5)) * al, 3); }
    const A = this.aim(); if (!A) return;
    const c = A.j ? A.j.c : [255, 255, 255], S2 = A.pts.map(p => W2S(p[0], p[1])).filter(p => Math.hypot(p[0] - x, p[1] - y) > r + 4), [ex, ey] = S2[S2.length - 1] || [x, y];
    ctx.strokeStyle = rgb(c, .85 * al); ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); S2.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]);
    if (A.q) { const [tx, ty] = W2S(A.q.x, A.q.y); ring(tx, ty, A.q.rad * z + 6, c, .9 * al, 2); labelIn(A.j.label, tx, ty - A.q.rad * z - 20, 14, c, .95 * al, 700); } else ball(ex, ey, 3, c, .8 * al);
  },
  /** середина схемы по высоте: у нижнего края, а на узком экране над сводкой законов (урок 336) */
  schemeY() {
    const y = aboveShop() - 58, el = G.W <= 700 ? byId('uni') : null, r = el && el.style.display !== 'none' ? el.getBoundingClientRect() : null;
    return r && r.height > 0 && r.top < y + 34 && r.bottom > y - 53 ? r.top - 40 : y;
  },
  // схема пути (рисунок автора): где ты сейчас
  drawScheme(al) {
    if (Spot.on) al *= .15; // текст стоп-кадра ложится на то же место
    const side = isTouch() ? 92 : 0, dx = Math.min(78, (G.W - side - 56) / 4.2), cx = (G.W - side) / 2, y = this.schemeY(), cur = this.en > 1 ? 'at' : this.mu && this.kMe() === '1,1' ? 'mu' : this.kMe();
    const at = /** @type {Record<string, number[]>} */ ({ '1,0': [0, -1], '0,1': [0, 1], '1,1': [1, 0], '1,2': [2, -1], '2,1': [2, 1], '2,2': [3, 0], at: [4, 0], mu: [1.1, -2.1] });
    const pos = k => [cx + (at[k][0] - 2) * dx, y + at[k][1] * 17];
    for (const [a, b] of [['1,0', '1,1'], ['0,1', '1,1'], ['1,1', '1,2'], ['1,1', '2,1'], ['1,2', '2,2'], ['2,1', '2,2'], ['2,2', 'at']]) {
      const [x1, y1] = pos(a), [x2, y2] = pos(b), on = this.seen.has(a) && this.seen.has(b), l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l * 17, uy = (y2 - y1) / l * 17;
      line(x1 + ux, y1 + uy, x2 - ux, y2 - uy, on ? GOLD : [255, 255, 255], (on ? .7 : .25) * al, 1.5);
    }
    this.laneB = y - 58; // полоса подсказки — над схемой (урок 325)
    for (const [a, b] of [['1,1', 'mu'], ['mu', '1,2']]) { // боковая ветка — пунктиром
      const [x1, y1] = pos(a), [x2, y2] = pos(b), l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l * 17, uy = (y2 - y1) / l * 17, on = this.seen.has(a) && this.seen.has(b);
      ctx.setLineDash([4, 4]); line(x1 + ux, y1 + uy, x2 - ux, y2 - uy, on ? GOLD : [255, 255, 255], (on ? .7 : .35) * al, 1.5); ctx.setLineDash([]);
    }
    for (const k of Object.keys(at)) {
      const [px, py] = pos(k), on = k === cur, was = this.seen.has(k);
      ctx.fillStyle = rgb(on ? GOLD : [14, 12, 26], (on ? .95 : .8) * al); ctx.beginPath(); ctx.arc(px, py, 15, 0, TAU); ctx.fill();
      ring(px, py, 15, on || was ? GOLD : [255, 255, 255], (on ? 1 : was ? .7 : .3) * al, 1.5);
      label(evSym(k), px, py + .5, EV_SIDE[k] ? 10.5 : 12, on ? [30, 20, 8] : [255, 255, 255], (on || was ? 1 : .6) * al, 800);
    }
  },
  overlay(al) {
    if (!G.started) return;
    const end = this.doneAt !== null;
    hudClock(al, (end ? '✓ ' : '') + fmtClock(this.doneAt ?? this.clock), end ? [140, 235, 170] : [255, 255, 255], this.bal(), []);
    if (!G.prev) { hudTask(al, this.tk, `${G.W < 520 ? '' : 'УРОВЕНЬ 3 · '}ГЛАВА ${Math.max(1, Math.floor(this.chap))} ИЗ ${EV_CHN}`, this.steps(), 'Ты стал атомом гелия'); ctx.globalAlpha = 1; this.drawScheme(al); }
    hudBanner(this.banner, 'УРОВЕНЬ 3 · первые минуты', 'Ядра', 'ты одна частица, и каждая встреча меняет тебя', al, 'протон или нейтрон → ядра → гелий → атом');
    ctx.globalAlpha = 1;
  },
  showCodex() { return false; },
  viewR() { return N_VIEW; },
  hud() { return { title: '', sub: this.chap >= 5 ? 'T ≈ 3000 K' : `T ≈ ${(this.T() * 1.2).toFixed(1).replace('.', ',')}·10⁹ K`, lines: [], goal: '', laws: [] }; },
};
// пунктир: ring с dash есть в util.js, отрезка — нет
function line2(x1, y1, x2, y2, c, a) { ctx.setLineDash([5, 6]); line(x1, y1, x2, y2, c, a, 2); ctx.setLineDash([]); }
