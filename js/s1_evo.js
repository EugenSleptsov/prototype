"use strict";
/* Уровень 3. Ядра — «Эволюция ядра» (автор 03.12, уроки 156–160; спецификация — design/3_nuclei_evolution.md).
   Прежний уровень с рогаткой заменён в v294; общее со «Звёздами» (ядро, барьер, хрупкость) — s1_nuclei.js.
   Ты одна частица: выбираешь протон или нейтрон, ведёшь её сам и растёшь по схеме p, n → ²H → ³H / ³He → ⁴He.
   С кем встретился, тем и стал. Жёсткий свет и слишком сильный удар — шаг назад (смерти нет).
   - вести: к курсору или пальцу; рывок: держать и отпустить (сенсор: ◉), тратит энергию;
   - протон и ядра чувствуют поле: к минусу тянет, от плюса отталкивает; нейтрон не чувствует, но живёт EV_NLIFE;
   - сгустки энергии — запас и на рывок, и на слияние (EV_NEED): потратить сейчас или расти. Крупные кружат у электронов;
   - ямы (шаг 2, урок 157): край тянет и разгоняет, со склона выход только рывком, на дне без энергии затягивает; в ямах
     крупные сгустки, за ними тень от лучей. Лавка: законы за ту же энергию;
   - частицы прошлых уровней (шаг 3, урок 158): что прокачано в «Частицах», то и залетает. Мюон и Λ — боковые ветки μD и Λ³H;
   - пять глав (шаг 4, урок 159), у глав финалы-проверки: «Встреча», «Гроза света», «Барьер», «Четверть», «Атом». Ядро тяжелее
     дейтерия держится с главы 3 (дейтериевое горлышко). Гелием ты проводник: берёшь ядро и ведёшь его по той же схеме. В конце
     остывает, и ты ловишь два электрона;
   - Вселенная повторяет твой путь: чем ты стал, то начинает попадаться.
   Исходы ударов, барьер и хрупкость — Nuclei.judge (те же в недрах «Звёзд»). */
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
// законы лавки: цена в энергии. В забеге предлагаются по три, в случайном порядке
const EV_LAWS = /** @type {Record<string, { ic: string, name: string, about: string, c: number, req?: string }>} */ ({
  pull: { ic: '◎', name: 'Притяжение', about: 'сгустки рядом летят к тебе', c: 30 },
  sling: { ic: '↻', name: 'Праща', about: 'в яме разгон вдвое быстрее', c: 25 },
  scr: { ic: '▦', name: 'Экран', about: 'чужие заряды толкают слабее и только вблизи', c: 25 },
  tun: { ic: '⇝', name: 'Туннель', about: 'барьер пробивается рывком на четверть слабее', c: 35 },
  bond: { ic: '⛨', name: 'Связь', about: 'раз в 25 с выдержишь удар луча', c: 45 },
  cat: { ic: 'μ', name: 'Мюонный катализ', about: 'мюон остаётся на три слияния', c: 30, req: 'mu' },
  hyp: { ic: 'Λ', name: 'Гиперон', about: 'распад лямбды в ядре всегда делает тебя гелием-3', c: 25, req: 'la' },
});
const EV_BOND = 25;
// частицы прошлых уровней (урок 158): знак, заряд, сколько живут (с), во что распадаются (вариантов может быть два), открывающий
// их закон «Частиц». Адроны белые (кварки трёх цветов вместе), лептоны — цвета своего поколения. hv — тяжёлые: много энергии,
// распад рядом опасен. Упрощение: к третьей минуте их почти не осталось, и живут они доли секунды
const EV_X = /** @type {Record<string, { s: string, q: number, T: number, r: number, c?: number[], dec?: string[][], need: string, w: number, hv?: boolean }>} */ ({
  mu: { s: 'μ⁻', q: -1, T: 20, r: .2, c: [255, 210, 122], need: 'mu', w: 3 },
  ta: { s: 'τ⁻', q: -1, T: 2.5, r: .28, c: [255, 122, 102], dec: [['mu']], need: 'ta', w: 1.2 },
  'pi-': { s: 'π⁻', q: -1, T: 12, r: .24, dec: [['mu']], need: 'q1', w: 1.5 },
  'pi+': { s: 'π⁺', q: 1, T: 12, r: .24, dec: [[]], need: 'q1', w: .8 },
  pi0: { s: 'π⁰', q: 0, T: 3, r: .24, need: 'q1', w: 0 },
  la: { s: 'Λ', q: 0, T: 14, r: .38, dec: [['p', 'pi-']], need: 'q2', w: 2.2 },
  'si+': { s: 'Σ⁺', q: 1, T: 10, r: .38, dec: [['p', 'pi0'], ['n', 'pi+']], need: 'q2', w: .5 },
  'si-': { s: 'Σ⁻', q: -1, T: 10, r: .38, dec: [['n', 'pi-']], need: 'q2', w: .5 },
  xi: { s: 'Ξ⁻', q: -1, T: 9, r: .42, dec: [['la', 'pi-']], need: 'q3', w: .4, hv: true },
  om: { s: 'Ω⁻', q: -1, T: 9, r: .42, dec: [['xi', 'pi0']], need: 'q3', w: .3, hv: true },
  lc: { s: 'Λc⁺', q: 1, T: 7, r: .42, dec: [['la', 'pi+']], need: 'q3', w: .4, hv: true },
  lb: { s: 'Λb', q: 0, T: 7, r: .42, dec: [['lc', 'pi-']], need: 'q3', w: .3, hv: true },
});
const EV_XT = 4, EV_XN = 5, EV_XV = 2.2; // раз в сколько секунд залетает, сколько их разом, скорость
const EV_HT = 12, EV_HL = .5, EV_HK = .75, EV_HV = 25, EV_PIE = 3.2; // гиперядро: сколько ждать, что выбивает Λ, доля ³He; энергия за тяжёлый гиперон; жёсткость γ от распада
const EV_V = 6.5, EV_NLIFE = 90; // скорость ведения; жизнь нейтрона
// поле: сила на единицу заряда, дальность (плазма экранирует); электрон — тот же закон со знаком минус
const EV_K = 13, EV_R = 4.5;
// рядом с чужим плюсом энергия уходит на отталкивание (урок 166): в секунду за заряд вплотную, дальность, потолок
const EV_QD = 1.8, EV_QR = 2, EV_QM = 5;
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
// главы: на экране «Глава M из 5», .5 — финал главы (экран «Проверка»). EV_TT — сколько осталось от жара в главе (1 — старт)
const EV_CH = /** @type {Record<number, { n: string, line: string, fin?: string }>} */ ({
  1: { n: 'Кто я', line: 'Вокруг тебя горячая смесь протонов, нейтронов и электронов, и ты одна из этих частиц. Выбери, кем начать: протоном или нейтроном. Каждая встреча с другой частицей будет менять тебя.' },
  1.5: { n: 'Встреча', line: 'Свободный нейтрон живёт недолго и распадается, а в ядре вместе с протоном он живёт вечно. У тебя 45 секунд, чтобы спасти как можно больше нейтронов.\n\nКоснись нейтрона, и он полетит вместе с тобой. Приведи его к протону и коснись протона: они соединятся в дейтерий, и пара пойдёт в счёт.', fin: 'meet' },
  2: { n: 'Горлышко', line: 'Вокруг всё ещё очень горячо, и жёсткий свет разбивает дейтерий раньше, чем тот успевает встретить ещё один протон или нейтрон. Поэтому ядра тяжелее дейтерия пока не вырастают.\n\nТебе нужно продержаться дейтерием, пока вокруг не станет холоднее. Дно ямы поглощает лучи, поэтому у края ямы их меньше, а от фиолетовых лучей уходи в сторону.' },
  2.5: { n: 'Гроза света', line: 'На тебя одна за другой идут десять волн жёсткого света. Лучи в волне летят стеной, и в этой стене есть только один просвет.\n\nПеред каждой волной пунктир показывает, где пройдут лучи. Найди просвет и встань в него, и волна пройдёт мимо. Каждая волна, которая тебя не задела, идёт в счёт.', fin: 'storm' },
  3: { n: 'Развилка', line: 'Вокруг стало прохладнее, и свет уже не так часто разбивает дейтерий. Теперь дейтерий может вырасти в ядро из трёх частиц. Если к нему присоединится нейтрон, получится тритий ³H, а если протон, получится гелий-3 ³He.\n\nПротон отталкивает тебя, поэтому пробить его можно только рывком. Рывок после разгона у края ямы не тратит энергию.' },
  3.5: { n: 'Барьер', line: 'Протон отталкивает другие заряды, и пробить его можно только рывком. У тебя 45 секунд, чтобы пробить как можно больше протонов.\n\nЗажми кнопку мыши, пока копится сила, наведи курсор на протон и отпусти. В вызове барьер выше обычного, поэтому бей в полную силу. Если перед рывком покружить у края ямы, удар с разгона засчитается за два.', fin: 'bar' },
  4: { n: 'Гелий', line: 'Гелий-4 ⁴He состоит из двух протонов и двух нейтронов. Это самое прочное из лёгких ядер: свет его не разбивает, и яма не отбрасывает его назад.\n\nСтань гелием-4, а потом помоги другим ядрам пройти тот же путь до гелия.' },
  4.5: { n: 'Четверть', line: 'В эти минуты примерно четверть всего вещества Вселенной превращается в гелий. У тебя 60 секунд, чтобы довести до гелия как можно больше ядер.\n\nКоснись нейтрона или лёгкого ядра, и оно полетит с тобой. Стрелки покажут, какая частица ему нужна: подлети к ней и коснись её. Чем больше ядер станут гелием, тем больше гелия будет во Вселенной.', fin: 'four' },
  5: { n: 'Остывание', line: 'Прошли сотни тысяч лет, и вокруг стало холодно. Раньше электроны отскакивали от ядер, а теперь могут удержаться рядом с ядром.\n\nПодлети к электрону медленно и побудь рядом с ним, и он останется с тобой.' },
  5.5: { n: 'Атом', line: 'Чтобы ядро гелия стало целым атомом, ему нужны два электрона. Поймай второй электрон. Свет ещё жёсткий, и его волны могут сорвать электрон, которого ты уже поймал.\n\nПеред каждой волной пунктир показывает, где пройдут лучи. Встань в просвет между ними, и электрон останется с тобой.', fin: 'atom' },
});
const EV_CHN = 5, EV_TT = /** @type {Record<number, number>} */ ({ 0: 1, 1: 1, 1.5: 1, 2: .92, 2.5: .9, 3: .55, 3.5: .5, 4: .38, 4.5: .36, 5: .04, 5.5: .03 });
// надписи вместо пауз (автор 07.12: «в уровне Ядра слишком много прерываний в виде пауз», урок 286): бот ловил 17–19 пауз,
// из них 10 за первые 40 с. Пауза осталась новому понятию (кто ты, поле, яма, барьер, проводник, повтор Вселенной, редкие частицы) и
// опасности (жёсткий свет); отклик на сделанное («Ты стал …», «Готов к слиянию»), неудача и совет — надпись, игра идёт
const EV_NOTE = new Set(['Сгустки энергии', 'Нужна энергия', 'Слишком горячо', 'Отталкивание ест энергию', 'Готов к слиянию', 'Ты стал дейтерием', 'Ты стал тритием', 'Ты стал гелием-3', 'Ты стал гелием',
  'Шаг назад', 'Энергия кончилась', 'Разгон', 'Затянуло', 'Ты стал протоном', 'Ты стал нейтроном', 'Пион сделал тебя протоном', 'Лямбда распалась', 'Жёсткий свет погас', 'Электрон держится',
  'Холодный электрон', 'Нейтрон не чувствует поля']);
const EV_NOTE_BAD = new Set(['Нужна энергия', 'Слишком горячо', 'Отталкивание ест энергию', 'Шаг назад', 'Энергия кончилась', 'Затянуло']); // неудача — тёплым красным
const EV_FT = /** @type {Record<string, number>} */ ({ meet: 45, storm: 46, bar: 45, four: 60, atom: 999 }); // секунд финала
// стена волны — во весь кадр и шире: полуширина EV_WALL радиусов кадра. Была ±13,5 при радиусе кадра ~9: до удара 2,3 с,
// бегом и рывком уходили за край стены (автор 07.12: «вызов гроза, там всего 10 лучей, и можно просто убежать вбок», урок 286)
const EV_WALL = 3.8;
const EV_UV = 4, EV_FB = 1.4, EV_WAVES = 10, EV_WEV = 4.2, EV_WARN = 1.4, EV_GAP = 1.9, EV_STEP = 1.5; // волны: сколько, раз в с, предупреждение, полупросвет, шаг лучей
const EV_SHADE = 5, EV_HOLD = 30, EV_ED = 1.2, EV_EV = 3.6, EV_ET = [2, 4]; // тень у ямы, удержаться дейтерием; электрон: запас до ядра, скорость, секунды для первого и второго
const EV_FN = /** @type {Record<string, [string, string, string]>} */ ({ meet: ['пара', 'пары', 'пар'], storm: ['волна', 'волны', 'волн'], bar: ['удар', 'удара', 'ударов'], four: ['ядро', 'ядра', 'ядер'], atom: ['', '', ''] });
const evN = (n, f) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? f[0] : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? f[1] : f[2]}`;
const EV_C = [255, 214, 120], EV_HARD = [205, 150, 255];
const EV_FORM = { '1,0': 'протон', '0,1': 'нейтрон', '1,1': 'дейтерий', '1,2': 'тритий', '2,1': 'гелий-3', '2,2': 'гелий-4' };
const EV_SIDE = /** @type {Record<string, string>} */ ({ mu: 'μD', hy: 'Λ³H', at: 'He' }), evSym = k => EV_SIDE[k] || nsym(k);

const Evo = {
  ...Capts, // надписи без паузы (core.js): отклик на сделанное и неудача — не стоп-кадр (автор 07.12, урок 286)
  key: 'nuclei', name: 'Ядра', bg: [22, 8, 40], act: 'держать: рывок',
  controls: 'Вести частицу · зажать и отпустить: рывок',
  // «Туннель» — барьер ниже для тебя; с мюоном барьера нет
  vBar(a, b) { return this.mu && (a === this.me || b === this.me) ? 0 : Nuclei.vBar(a, b) * (this.has('tun') && (a === this.me || b === this.me) ? .75 : 1); },
  has(k) { return this.laws.has(k) && !Uni.off(this, k); },
  gest() { return { obj: 'лететь в частицу: встреча', empty: isTouch() ? 'палец ведёт, ◉ держать и отпустить: рывок' : 'курсор ведёт, зажать и отпустить: рывок' }; },
  mk: Nuclei.mk, float: Nuclei.float, drawNuc: Nuclei.drawNuc, coulomb: Nuclei.coulomb, split: Nuclei.split, vMax: Nuclei.vMax, fragile: Nuclei.fragile,

  enter(prev) {
    Object.assign(this, { o: [], g: [], es: [], cl: [], el: [], cb: [], floats: [], t: 0, clock: 0, doneAt: null, endCd: -1, kn: 0, spent: 0, uni: [], uniOff: new Set(),
      failed: false, banner: -1.5, advanced: false, cheated: false, npMsg: '', capts: [], captAt: {}, gT: 0, tk: {}, seen: new Set(), seenAt: {}, path: [],
      me: null, born: '', E: EV_E0, ch: null, was: false, held0: false, inv: 0, hd: [1, 0], f: [0, 0], cd: 3, sawT: 0, w: [0, 0], wells: [], at: null, sl: 0, slT: 0, qd: 0, qT: 0, sd: false, sh: 0, suck: 0, laws: new Set(), offer: [], ex: [], xT: 6, xSeen: new Set(), mu: null, hyp: null, chap: 0, sling0: 0, fin: null, fins: {}, cargo: null, gift: false, Tv: 1, waves: [], en: 0, eAng: 0, et: 0, eHot: null, shade: 0, hold: 0, he: null, yEnd: null, nLife: EV_NLIFE, idle0: false,
      st: { back: 0, light: 0, shat: 0, bounce: 0, dash: 0, got: 0, pit: 0, rich: 0, sling: 0, slHit: 0, laws: 0, mu: 0, muF: 0, hy: 0, hyF: 0, pi: 0, hv: 0, led: 0 } });
    this.unl = this.unlocked();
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
    // чем «Адроны» отозвались здесь: скажем, когда игрок уже выбрал, кем быть
    if (prev && prev.groups) {
      const pc = Math.round(this.nFrac * 100), few = this.nFrac < .23 ? ', поэтому искать их придётся дольше' : this.nFrac > .27 ? ', поэтому искать их легче' : '';
      this.npMsg = mp + mn ? `Из «Адронов» с тобой пришли протоны и нейтроны, всего ${CARRY_K.nuclei * (mp + mn)}: по ${CARRY_K.nuclei} за каждую частицу, которую ты там собрал. Нейтронов в твоей Вселенной ${pc} %, а в нашей около 13 %${few}.` : `Из «Адронов» ты не принёс ни протонов, ни нейтронов. Нейтронов во Вселенной мало (${pc} %), поэтому искать их придётся дольше.`;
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
    this.stars = pickStars(this.starPool());
  },
  // что прокачано в «Частицах» этого забега; забег начат не с них — открыто всё (уровень пробуют отдельно)
  unlocked() {
    const L = (G.laws || {})[0], has = k => !L || L.some(r => r.k === k), q3 = has('q3'), q2 = has('q2') || q3;
    const U = /** @type {Record<string, boolean>} */ ({ q1: has('q1') || q2, q2, q3, mu: has('mu'), ta: has('ta') });
    return /** @type {Record<string, boolean>} */ (Object.fromEntries(Object.keys(EV_X).map(k => [k, U[EV_X[k].need]])));
  },
  // сгусток энергии: свободный или на орбите электрона (половина)
  clump(x, y, orb) { this.cl.push({ x, y, t: rnd(0, 9), e: orb && this.es.length ? this.es[Math.random() * this.es.length | 0] : null, a: rnd(0, TAU), r: rnd(.9, 1.6) }); },
  wrap(L) { for (const l of [this.o, this.g, this.es, this.cl, this.ex, this.floats, this.wells, this.waves]) torWrap(l, L); this.el = this.el.filter(e => !farOff(e)); if (this.choice) torWrap(this.choice, L); },
  T() { return this.Tv; },
  free(o) { return !o.dead && o !== this.me; },
  // пауза — только новому понятию и опасности; отклик на сделанное, неудача и совет — надпись у цели, раз за забег (EV_NOTE)
  spot(o, t, sub, r = 0) { if (this.doneAt !== null) return; if (EV_NOTE.has(t)) { this.caption(o, sub, EV_NOTE_BAD.has(t) ? CAP_BAD : CAP_C, 'evo:' + t, CAP_LONG); return; } if (!Spot.had(t)) this.sawT = this.clock; Spot.show(o, t, sub, r || Math.max(o.rad || 0, NU_R) * 2.4); },
  spotOk() { return !this.ch && !this.advanced; },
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
    if (this.hyp && a === this.me) return { kind: 'no', label: 'Λ ещё в ядре: подожди', c: N_NO, why: 'Λ ещё в ядре' };
    const j = Nuclei.judge.call(this, a, b, v, sure);
    if (a === this.me && this.hotFor(a, b) && (j.kind === 'fuse' || j.kind === 'bar')) return { kind: 'hot', label: 'слишком горячо: дейтерию пока не вырасти', c: N_NO, why: 'слишком горячо' };
    return j.kind === 'fuse' && a === this.me && !this.ready() ? { kind: 'low', label: 'мало энергии для слияния', c: EV_C } : j;
  },
  // годится ли встреча с q сейчас: 0 — нет, 1 — касанием, 2 — рывком
  use(q) { const r = this.me && !this.hyp && !this.fin && !this.hotFor(this.me, q) && this.outcome(this.me, q, .1); return !r || !r.out ? 0 : this.vBar(this.me, q) > 0 ? 2 : 1; },
  become(Z, N, why) {
    const old = this.me, k = Z + ',' + N;
    const o = this.mk(Z, N, P.x, P.y, P.vx, P.vy); o.age = 1; o.mine = true; o.held = true; // held: сила Кулона её не двигает (поле на неё — своё, field)
    if (Z === 0) o.life = Math.max(30, this.nLife);
    if (old) { old.dead = true; old.into = o; }
    this.mu = this.hyp = null;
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
    if (Z) this.spot(this.me, 'Ты протон', 'Протон живёт вечно. У тебя положительный заряд, поэтому электроны тебя притягивают, а другие протоны отталкивают.\nЧтобы стать дейтерием, набери энергии до метки на кольце и коснись нейтрона, серого шарика.');
    else this.spot(this.me, 'Ты нейтрон', 'У нейтрона нет заряда, поэтому другие заряды тебя не тянут и не толкают, и ты летишь прямо. Вне ядра нейтрон распадается, здесь примерно за полторы минуты.\nЧтобы стать дейтерием, набери энергии до метки на кольце и коснись протона, красного шарика.');
    this.spot(this.me, 'Сгустки энергии', 'Золотые огоньки вокруг называются сгустками энергии. Пролетай сквозь них, и твой запас энергии вырастет. Сколько энергии у тебя есть, показывает кольцо вокруг тебя.');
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
      if (j.kind === 'low') this.spot(m, 'Нужна энергия', 'Чтобы слиться с другой частицей, запас энергии должен дойти до метки на кольце. Собирай золотые сгустки. Сгустки, которые кружат вокруг электронов, дают больше энергии.');
      if (j.kind === 'hot') this.spot(m, 'Слишком горячо', 'Пока вокруг так горячо, свет разбивает дейтерий раньше, чем к нему присоединится третья частица. Это называют дейтериевым горлышком. Ядрам тяжелее дейтерия придётся подождать, пока вокруг не станет холоднее.');
      if (j.kind === 'bar') this.spot({ x: q.x, y: q.y, rad: q.rad }, 'Барьер', isTouch() ? 'Ты и эта частица заряжены одинаково, поэтому вы отталкиваетесь, и касанием вас не соединить. Пробей этот барьер рывком: держи ◉, пока копится сила, направь пальцем и отпусти.' : 'Ты и эта частица заряжены одинаково, поэтому вы отталкиваетесь, и касанием вас не соединить. Пробей этот барьер рывком: зажми кнопку мыши, пока копится сила, наведи курсор на частицу и отпусти.');
      return;
    }
    // слились: ты — самое тяжёлое из того, что вышло, остальное вылетает
    const out = [...j.r.out].sort((a, b) => b[0] + b[1] - a[0] - a[1]), a0 = Math.random() * TAU;
    if (mu && Nuclei.vBar(m, q) > 0) this.st.muF++;
    if (m.Z === 0) this.nLife = m.life;
    if (this.sd && this.vBar(m, q) > 0) this.st.slHit++;
    this.E -= this.need(); this.burst();
    q.dead = true; const [Z, N] = out.shift(); P.vx *= .4; P.vy *= .4; P.dashT = 0;
    const me = this.become(Z, N); q.into = me; this.inv = Math.max(this.inv, .8);
    if (mu && N_BIND[nkey(me)] && this.has('cat') && mu.n < 2) this.mu = { t: mu.t, n: mu.n + 1 };
    else if (mu) this.free2('mu', mu.t);
    out.forEach(([z, n], i) => { const a = a0 + i * TAU / out.length, o = this.mk(z, n, P.x + Math.cos(a), P.y + Math.sin(a), Math.cos(a) * 5, Math.sin(a) * 5); o.age = 1; o.nb = 1.2; if (!z) o.life = rnd(60, 90); });
    fxFlash(P.x, P.y, 1.4, [255, 240, 200], .45); fxRing(P.x, P.y, .3, [255, 220, 150], 3, .7); Sfx.play('segment');
    const k = nkey(me);
    if (k === '1,1') this.spot(me, 'Ты стал дейтерием', 'Протон и нейтрон соединились в ядро дейтерия. Цифра 2 в ²H означает, что в ядре две частицы. Это ядро хрупкое, и фиолетовые лучи его разбивают, поэтому уклоняйся от них.');
    if (k === '1,2' || k === '2,1') this.spot(me, k === '1,2' ? 'Ты стал тритием' : 'Ты стал гелием-3', k === '1,2' ? 'В тритии один протон и два нейтрона. До гелия-4 не хватает протона, а протон тебя отталкивает, поэтому пробей его рывком.' : 'В гелии-3 два протона и один нейтрон. До гелия-4 не хватает нейтрона, а у него нет заряда, поэтому хватит простого касания.');
    if (k === '2,2') this.spot(me, 'Ты стал гелием', 'Два протона и два нейтрона держатся вместе крепче, чем в любом другом лёгком ядре. Свет тебя больше не разбивает, и яма не отбросит тебя назад.');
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
    if (this.mu) this.free2('mu', this.mu.t);
    const [Z, N] = to.split(',').map(Number), z = m.Z - Z, n = m.N - N;
    this.st.back++; if (by === 'light') this.st.light++;
    const lost = this.mk(z, n, P.x + Math.cos(an), P.y + Math.sin(an), Math.cos(an) * 4.5, Math.sin(an) * 4.5); lost.age = 1; lost.nb = 1.5; if (!z) lost.life = rnd(60, 90);
    const o = this.become(Z, N, `${why}: ты снова ${nsym(to)}`); this.inv = EV_INV; this.ch = null;
    fxFlash(P.x, P.y, 1.8, EV_HARD, .5); Sfx.play('decay');
    this.spot(o, 'Шаг назад', 'Твоё ядро развалилось, и ты остался его большей частью. Набери энергии и снова соединись с нужной частицей.');
  },
  finish() {
    this.doneAt = this.clock; this.endCd = EV_END; this.ch = null; this.g = []; Sfx.play('goal');
    this.yEnd = this.Y();
    tickStars(this.stars, true, () => { this.kn += 10; }, false);
    // Вселенная повторяет твой путь: гелия становится столько, сколько доля (для «Звёзд» — те же ядра на местах)
    const n = Math.round(this.yEnd * Y_B / 4) - 1, ps = this.o.filter(o => !o.dead && o.Z === 1 && o.N === 0).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y));
    this.he = ps.slice(0, n).map((p, i) => ({ p, t: 1 + i * .35, ok: false }));
    fxRing(P.x, P.y, 1, GOLD, viewRadius(), 1.6);
  },
  // доля гелия: 22 %, больше за «Четверть», меньше за шаги назад; от 20 до 30 %
  Y() { return this.yEnd ?? (this.seen.has('2,2') ? clamp(.22 + .01 * (this.fins.four || 0) - .005 * this.st.back, .2, .3) : 0); },

  // ---------- рывок ----------
  // разгон из ямы: рывок бесплатный
  free1() { return this.sl >= 1; },
  cost(q) { return this.free1() ? 0 : lerp(EV_DC0, EV_DC1, q); },
  qMax() { return this.free1() ? 1 : clamp((this.E - EV_DC0) / (EV_DC1 - EV_DC0), 0, 1); }, // на сколько хватит энергии
  // сколько силы набрано (0…1): по времени и по запасу
  q() { return this.ch ? Math.min(clamp(this.ch.t / EV_CHG, 0, 1), this.qMax()) : 0; },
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
        this.spot(this.me, 'Энергия кончилась', 'Каждый рывок тратит энергию, и на новый её не хватает. Собери золотые сгустки, и кольцо вокруг тебя снова наполнится.');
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
      if (was < 1 && this.sl >= 1) { fxRing(P.x, P.y, .4, [150, 225, 255], 2, .5); Sfx.play('fresh'); this.spot(m, 'Разгон', 'Ты покружил у края ямы и разогнался, поэтому следующий рывок не потратит энергию. Его силы хватит, чтобы пробить барьер или выбраться из ямы.'); }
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
    if (this.kMe() !== '2,2' && !this.fin) this.spot(this.me, 'Затянуло', 'Дно ямы забирает энергию, и когда она кончилась, яма затянула тебя и выбросила в другом месте. Если ты был ядром, оно потеряло одну частицу. Ныряй в яму, только когда энергии хватит на рывок обратно.');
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

  // ---------- лавка: законы за энергию ----------
  shopItems() { return this.seen.has('1,1') && this.doneAt === null && this.chap < 5 ? this.offer.filter(k => !this.laws.has(k) && (!EV_LAWS[k].req || this.unl[EV_LAWS[k].req])).slice(0, 3).map(k => ({ k, ...EV_LAWS[k], ...(this.gift ? { c: 0 } : {}) })) : []; },
  buy(i) {
    const it = this.shopItems()[i]; if (!it || !G.started || G.paused || G.prev || this.ch) return;
    if (this.E < it.c) { this.float(P.x, P.y - 1.5, `нужно ${it.c} энергии`, [255, 150, 130], 14); Sfx.play('fizzle'); return; }
    this.E -= it.c; this.gift = false; this.laws.add(it.k); this.st.laws++; Sfx.play('upgrade'); Uni.learn(this, it.k, it.ic, it.name, UNI_LVL);
    fxRing(P.x, P.y, 1, GOLD, viewRadius() * .6, 1.2); this.float(P.x, P.y - 1.5, `${it.ic} ${it.name}`, GOLD, 16);
  },
  renderShop(el) {
    const L = this.shopItems(); if (!G.started || this.advanced || G.prev || !L.length) { el.style.display = 'none'; return; }
    const e = Math.floor(this.E);
    const html = L.map((r, i) => `<button data-i="${i}" data-k="${r.k}" class="res ${e >= r.c ? 'ok' : 'no'}" title="${r.name}: ${r.about}">${pmTag(UNI_LVL)}<span class="k">${i + 1}</span><span class="ic">${r.ic}</span><b>${r.name}</b><i>${r.about}</i><em>${r.c === 0 ? 'даром' : `${e >= r.c ? r.c : `${e}/${r.c}`} ⚡`}</em></button>`).join('');
    if (el._h !== html) { el._h = html; el.innerHTML = html; }
    if (!el.onclick) el.onclick = ev => { const b = ev.target.closest('button'); if (b && G.stage.buy) G.stage.buy(+b.dataset.i); };
    el.style.display = 'flex';
  },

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
  // Нейтрон не теряет; на рывке, после удара (inv) и в яме (там правит она) — нет; ведомое ядро не в счёт; «Экран» вдвое ближе
  /** @param {(o: any, k: number) => void} f каждый чужой заряд рядом и сила 0…1 */
  eachQ(f) {
    const m = this.me, R = EV_QR * (this.has('scr') ? .55 : 1); if (!m || !m.Z) return;
    for (const o of this.o) { if (o === m || o === this.cargo || o.dead || !o.Z) continue; const d = Math.hypot(o.x - m.x, o.y - m.y) - m.rad - o.rad; if (d < R) f(o, clamp(1 - d / R, 0, 1)); }
  },
  tickQ(dt) {
    let s = 0; if (P.dashT <= 0 && this.inv <= 0 && !this.at && this.doneAt === null) this.eachQ((o, k) => { s += o.Z * k; });
    this.qd = Math.min(EV_QM, EV_QD * s); if (!(this.qd > 0)) { this.qT = Math.max(0, this.qT - dt); return; }
    const was = this.E; this.E = Math.max(0, this.E - this.qd * dt); this.qT += dt;
    if (this.qT > .6 && was > 0) this.spot(this.me, 'Отталкивание ест энергию', 'Рядом с протонами и другими ядрами твоя энергия тратится на отталкивание. Держись от них подальше и подлетай, только когда готов к рывку. Нейтрона это не касается, потому что у него нет заряда.');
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
    if (run) this.moveX(dt);
    if (run && this.doneAt === null) { this.light(dt, Tn); this.energy(dt); if (!this.fin) this.side(dt); this.contacts(dt); this.repeat(dt); this.tickTask(dt); this.teach(); }
    if (this.he) for (const h of this.he) if (!h.ok && (h.t -= dt) <= 0) {
      h.ok = true; const p = h.p; if (p.dead) continue;
      p.dead = true; const o = this.mk(2, 2, p.x, p.y, p.vx, p.vy); o.age = 1; o.mine = true; fxRing(o.x, o.y, .3, [255, 220, 110], 2.4, .7);
    }
    this.o = this.o.filter(o => !o.dead);
    if (!live) return;
    if (this.doneAt === null) tickStars(this.stars, false, () => { this.kn += 10; });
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
    this.spot(o, 'Ты стал протоном', 'Нейтрон вне ядра распадается. В природе на это уходит около пятнадцати минут, здесь полторы. Ты распался и стал протоном, и теперь у тебя положительный заряд: электроны тебя притягивают, а протоны отталкивают.');
  },
  // свет: лучи со всех сторон; опасные тебе (жёстче твоей связи) — фиолетовые, с пунктиром вперёд
  light(dt, Tn) {
    const R = refRadius();
    if (this.fin) this.gT = 0; else this.gT += dt * EV_G * Tn * R / 18; // в финале — только его лучи
    this.tickWaves(dt, R);
    while (this.gT > 1) {
      this.gT--; const a = Math.random() * TAU, h = a + Math.PI + randn() * .4;
      this.g.push({ x: P.x + Math.cos(a) * R * 1.05, y: P.y + Math.sin(a) * R * 1.05, vx: Math.cos(h) * EV_GV, vy: Math.sin(h) * EV_GV, E: EV_GE * Tn * Math.random(), t: 0, dead: false });
    }
    for (const g of this.g) {
      g.x += g.vx * dt; g.y += g.vy * dt; g.t += dt;
      const m = this.me, gw = this.wellAt(g.x, g.y);
      if (gw && Math.hypot(gw.x - g.x, gw.y - g.y) < EV_W1 + .9) { g.dead = true; continue; } // дно ямы глотает свет: за ней тень
      if (g.wv && m && !g.wv.hit && P.dashT <= 0 && Math.hypot(g.x - m.x, g.y - m.y) < m.rad + .12) { this.waveHit(g); continue; }
      if (m && !g.wv && !this.fin && this.inv <= 0 && P.dashT <= 0 && this.hard(g) && Math.hypot(g.x - m.x, g.y - m.y) < m.rad * (this.mu ? .5 : 1) + .1) { // рывок проносит сквозь луч
        g.dead = true;
        if (this.has('bond') && this.sh <= 0) { this.sh = EV_BOND; this.inv = .6; fxRing(m.x, m.y, m.rad, [150, 225, 255], 2, .5); this.float(m.x, m.y - 1, 'связь выдержала', [150, 225, 255], 14); Sfx.play('snap'); continue; }
        if (this.hyp) { const h = this.hyp; this.hyp = null; this.inv = .8; this.st.light++; this.free2('la', h.l); fxFlash(m.x, m.y, 1.2, EV_HARD, .4); this.float(m.x, m.y - 1, 'луч выбил Λ: ты снова ²H', [225, 190, 255], 14); Sfx.play('decay'); this.path.push('1,1'); continue; }
        if (m.Z + m.N === 1) { this.E = Math.max(0, this.E - EV_HIT); this.st.light++; this.inv = .6; P.vx += g.vx * .4; P.vy += g.vy * .4; fxFlash(m.x, m.y, 1.2, EV_HARD, .4); this.float(m.x, m.y - 1, 'луч отнял энергию', [225, 190, 255], 13); Sfx.play('fizzle'); continue; }
        this.back('свет разбил', Math.atan2(g.vy, g.vx) + Math.PI / 2, 'light'); continue;
      }
      if (!g.wv) for (const o of this.o) if (this.free(o) && g.E > (N_BIND[nkey(o)] || 99) && Math.hypot(g.x - o.x, g.y - o.y) < o.rad) { g.dead = true; this.split(o, Math.atan2(g.vy, g.vx) + Math.PI / 2, `луч разбил ${nsym(nkey(o))}`); if (o === this.cargo) { this.cargo = null; this.float(P.x, P.y - 1, 'свет разбил твой груз', [225, 190, 255], 14); } break; }
    }
    this.g = this.g.filter(g => !g.dead && g.t < 2.4 * R / EV_GV);
  },
  hard(g) { const k = this.kMe(); if (g.wv) return true; return !!k && g.E > (this.hyp ? EV_HL : k === '1,0' ? EV_COMP : N_BIND[k] || 99); },
  energy(dt) {
    const m = this.me;
    for (const c of this.cl) {
      c.t += dt;
      if (c.w) { c.a += dt * 2.2 / c.r; c.x = c.w.x + Math.cos(c.a) * c.r; c.y = c.w.y + Math.sin(c.a) * c.r; if ((c.off -= dt) > 0) continue; }
      else if (m && this.has('pull') && this.E < EV_CAP) { const dx = m.x - c.x, dy = m.y - c.y, d = Math.hypot(dx, dy); if (d < 4.5 && d > 1e-6) { if (c.e) { c.val = EV_GETE; c.e = null; } c.x += dx / d * 5 * dt; c.y += dy / d * 5 * dt; } }
      if (c.e) { c.a += dt * 1.1; c.x = c.e.x + Math.cos(c.a) * c.r; c.y = c.e.y + Math.sin(c.a) * c.r; }
      if (!m || this.E >= EV_CAP || Math.hypot(c.x - m.x, c.y - m.y) > m.rad + .45) continue;
      const was = this.ready(); this.E = Math.min(EV_CAP, this.E + (c.w ? EV_GETW : c.e ? EV_GETE : c.val || EV_GET)); this.st.got++; if (c.w) this.st.rich++;
      if (!was && this.ready()) { fxRing(m.x, m.y, .4, EV_C, 2.2, .6); Sfx.play('fresh'); this.float(m.x, m.y - 1, 'готов к слиянию', EV_C, 15); this.spot(m, 'Готов к слиянию', 'Запас энергии дошёл до метки на кольце, и теперь встреча с нужной частицей изменит тебя. Рывок тратит ту же энергию, поэтому не трать её зря.'); }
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
  // ---------- частицы прошлых уровней и ветки μD, Λ³H ----------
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
  decayX(e) {
    const X = EV_X[e.sp]; e.dead = true; fxRing(e.x, e.y, .2, [255, 255, 255], 1.2, .5);
    if (e.sp === 'pi0') return this.rays(e.x, e.y, 2);
    if (e.sp === 'mu' || !X.dec) { this.el.push({ x: e.x, y: e.y, vx: rnd(-2, 2), vy: rnd(-2, 2), age: 0 }); return; }
    if (X.hv) this.rays(e.x, e.y, 3);
    const L = X.dec[Math.random() * X.dec.length | 0], a = Math.random() * TAU;
    L.forEach((k, i) => {
      const h = a + i * TAU / L.length, vx = e.vx * .5 + Math.cos(h) * 1.6, vy = e.vy * .5 + Math.sin(h) * 1.6, x = e.x + Math.cos(h) * .5, y = e.y + Math.sin(h) * .5;
      if (k === 'p' || k === 'n') { const o = this.mk(k === 'p' ? 1 : 0, k === 'p' ? 0 : 1, x, y, vx, vy); o.age = 1; o.nb = .8; if (k === 'n') o.life = rnd(60, 90); } else if (this.unl[k]) this.addX(k, x, y, vx, vy);
    });
  },
  // что залетит: до главы 3 — только пионы (остальным пока некуда); ещё не виденное — вперёд
  nextX() {
    const L = Object.keys(EV_X).filter(k => this.unl[k] && EV_X[k].w && (this.chap >= 3 || k[0] === 'p')), fresh = L.filter(k => !this.xSeen.has(k) && EV_X[k].w > 1);
    const pool = fresh.length ? fresh : L; let w = pool.reduce((s, k) => s + EV_X[k].w, 0) * Math.random();
    for (const k of pool) if ((w -= EV_X[k].w) <= 0) return k;
    return pool[pool.length - 1];
  },
  spawnX() {
    if (this.ex.length >= EV_XN || this.chap >= 4.5) return; const k = this.nextX(); if (!k) return;
    this.xSeen.add(k); const R = refRadius(), a = Math.random() * TAU, d = k === 'ta' ? R * .55 : R * 1.05, h = a + Math.PI + randn() * .35; // τ живёт миг: вспыхивает уже в кадре
    this.addX(k, P.x + Math.cos(a) * d, P.y + Math.sin(a) * d, Math.cos(h) * EV_XV, Math.sin(h) * EV_XV);
  },
  // годится ли залётная частица сейчас
  useX(e) { const k = this.kMe(); return !this.hyp && !this.fin && (e.sp === 'mu' ? !this.mu && (k === '1,1' || k === '1,2') : e.sp === 'la' ? !this.mu && k === '1,1' : e.sp === 'pi-' ? k === '1,0' : e.sp === 'pi+' ? k === '0,1' : !!EV_X[e.sp].hv); },
  side(dt) {
    const m = this.me; if (!m) return;
    if ((this.xT -= dt) <= 0) { this.xT = EV_XT; this.spawnX(); }
    if (this.mu && (this.mu.t -= dt) <= 0) { this.mu = null; this.float(m.x, m.y - 1, 'мюон распался', [255, 210, 122], 14); this.el.push({ x: m.x, y: m.y, vx: 3, vy: 1, age: 0 }); }
    if (this.hyp) { this.hyp.l -= dt; if ((this.hyp.t -= dt) <= 0) this.hypEnd(); }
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
      this.mu = { t: e.life, n: 0 }; this.st.mu++;
      if (nkey(m) === '1,1') this.newSide('mu', 'мюонный дейтерий');
      this.spot(m, 'Мюонный катализ', 'Мюон прижался к твоему ядру вплотную и закрыл его заряд. Пока мюон с тобой, протон сливается с тобой от простого касания, для слияния хватает половины энергии, а лучам труднее в тебя попасть. Мюон живёт недолго, здесь двадцать секунд.');
    } else if (e.sp === 'la') {
      this.hyp = { t: EV_HT, l: e.life + EV_HT }; this.st.hy++; this.newSide('hy', 'гипертритон');
      this.spot(m, 'Гиперядро', 'Протон, нейтрон и лямбда соединились в гиперядро. Лямбда держится в нём слабо, и её выбьет почти любой луч. Продержись, пока не кончится белая дуга. Тогда лямбда распадётся, и чаще всего ты станешь гелием-3 без рывка и без затрат энергии.');
    } else if (e.sp === 'pi-' || e.sp === 'pi+') {
      this.st.pi++; const n = e.sp === 'pi-'; this.born = n ? '0,1' : '1,0'; this.nLife = EV_NLIFE;
      const o = this.become(n ? 0 : 1, n ? 1 : 0, n ? 'π⁻ + p → n + π⁰' : 'π⁺ + n → p + π⁰'); this.inv = Math.max(this.inv, .8);
      for (const q of this.o) if (q !== o && Math.hypot(q.x - P.x, q.y - P.y) < 2) q.nb = 1; // осмотреться
      const a = Math.atan2(e.vy, e.vx); this.addX('pi0', P.x + Math.cos(a), P.y + Math.sin(a), Math.cos(a) * 5, Math.sin(a) * 5).nb = 1;
      this.spot(o, n ? 'Ты стал нейтроном' : 'Пион сделал тебя протоном', n ? 'Пион забрал твой заряд, и ты стал нейтроном. Протонов вокруг много, и любой из них сольётся с тобой от касания. Поторопись: вне ядра нейтрон распадается, здесь примерно за полторы минуты.' : 'Пион отдал тебе свой заряд, и ты стал протоном. Теперь ты не распадёшься, но другие заряды тянут и отталкивают тебя.');
    } else {
      this.st.hv++; this.E = Math.min(EV_CAP, this.E + EV_HV); this.float(m.x, m.y - 1, `${X.s} +энергия`, EV_C, 15);
    }
  },
  // Λ распалась прямо в ядре: p + π⁻. Протон остался — гелий-3, вылетел — снова дейтерий
  hypEnd() {
    const m = this.me, ok = this.has('hyp') || Math.random() < EV_HK, a = Math.random() * TAU; this.hyp = null;
    this.addX('pi-', P.x + Math.cos(a), P.y + Math.sin(a), Math.cos(a) * 4, Math.sin(a) * 4).nb = 2;
    fxFlash(P.x, P.y, 1.4, [255, 240, 200], .45); fxRing(P.x, P.y, .3, [255, 220, 150], 3, .7); Sfx.play('segment');
    this.inv = Math.max(this.inv, 1);
    if (ok) {
      this.st.hyF++; const me = this.become(2, 1, 'Λ распалась: ты ³He');
      this.spot(me, 'Лямбда распалась', 'Лямбда распалась на протон и пион. Протон остался в твоём ядре, и ты стал гелием-3 без рывка через барьер.');
      return;
    }
    const p = this.mk(1, 0, P.x - Math.cos(a), P.y - Math.sin(a), -Math.cos(a) * 4, -Math.sin(a) * 4); p.age = 1; p.nb = 1.5; this.path.push('1,1');
    this.float(m.x, m.y - 1, 'Λ распалась, протон вылетел, ты снова ²H', [255, 190, 150], 15);
  },
  // ---------- главы и финалы ----------
  chapOf() { const cur = this.steps().find(s => !s.d); return cur ? cur.ch : 5.5; },
  examCh(ch) { return !!EV_CH[ch] && !!EV_CH[ch].fin; },
  tickChapter() {
    if (this.doneAt !== null || this.advanced || G.prev || this.banner < .5) return;
    const F = this.fin;
    if (F) return;
    const c0 = EV_CH[this.chap];
    if (c0 && c0.fin && this.fins[c0.fin] === undefined) { if (!Cine.on && !Spot.on) this.startFin(c0.fin); return; }
    const ch = this.chapOf(), n0 = Math.floor(this.chap), was = this.chap && Math.floor(ch) > n0 ? `Глава ${n0} «${EV_CH[n0].n}»` : '';
    if (ch > this.chap && !this.hyp) chapPraise(this, ch, was);
    if (!Beat.held('chap', ch > this.chap && !this.hyp, this.chap === 0 ? 0 : ch % 1 ? 4 : 3)) return;
    this.chap = ch; this.ch = null;
    const C = EV_CH[ch], n = Math.floor(ch); if (!C) return;
    Known.add('chap:n' + ch); G.taught.push(learntK('chap:n' + ch));
    chapCine(n, EV_CHN, C.fin ? ` · ${EV_CH[n].n}` : '', C, C.fin ? (C.fin === 'atom' ? '' : 'n.' + C.fin) : null, was);
    if (ch === 3) { this.sling0 = this.st.sling; this.xT = 1; }
    if (ch === 5) this.cool();
  },
  // остыло: лучи гаснут, груз и чужие короткоживущие ушли
  cool() { this.g = []; this.ex = []; this.dropCargo(); fxFlash(P.x, P.y, 20, [255, 200, 150], .25); },
  startFin(k) {
    this.fin = { k, t: EV_FT[k], n: 0, wn: 0, wt: k === 'atom' ? .4 : 1.2, pass: 0, hits: 0 }; this.g = []; this.waves = []; this.ch = null; this.inv = 1; this.hyp = this.mu = null;
    if (k === 'bar' && this.me.Z + this.me.N < 2) { this.become(1, 1, 'протон и нейтрон сошлись'); }
    if (k === 'bar') this.E = EV_CAP;
    if (k === 'meet') for (const o of this.o) if (o !== this.me && o.Z === 0) o.life = Math.max(o.life, rnd(18, 50));
    fxRing(P.x, P.y, 1, GOLD, viewRadius(), 1.2); Sfx.play('fresh'); Tel.ev('fin', { k, st: 'go' });
  },
  endFin() {
    const F = this.fin, n = F.k === 'storm' ? F.pass : F.n; this.fin = null; this.fins[F.k] = n; this.waves = []; this.g = []; this.dropCargo(); this.inv = 2;
    for (const q of this.o) if (q !== this.me && Math.hypot(q.x - P.x, q.y - P.y) < 4) q.nb = 2;
    if (F.k !== 'atom') {
      const p = n * 3, best = LB.best('n.' + F.k), N = EV_CH[this.chap] ? EV_CH[this.chap].n : ''; this.kn += p; if (p) this.float(P.x, P.y - 2, `+${p} ✦`, GOLD, 18);
      const rec = !this.cheated && n > 0 && LB.add('n.' + F.k, { n: LB.name(), s: n, t: null, d: Date.now() }).place === 0;
      this.float(P.x, P.y - 1.3, rec ? (best ? `«${N}»: новый рекорд, было ${best.s}` : `«${N}»: твой первый рекорд`) : `«${N}»: рекорд ${best ? best.s : n}`, [255, 236, 170], 13);
      Tel.ev('fin', { k: F.k, st: 'end', n, rec });
      if (this.offer.some(k => !this.laws.has(k) && (!EV_LAWS[k].req || this.unl[EV_LAWS[k].req]))) this.gift = true;
      Sfx.play('goal');
    }
  },
  tickTask(dt) {
    const m = this.me; if (!m) return; const F = this.fin;
    if (F && !Cine.on) { F.t -= dt; if (F.k === 'atom' ? this.en >= 2 : F.t <= 0 || F.k === 'storm' && F.wn >= EV_WAVES && !this.waves.length) { this.endFin(); if (F.k === 'atom') this.finish(); return; } }
    if (this.chap === 2 && !F) {
      if (this.at && Math.hypot(this.at.x - P.x, this.at.y - P.y) < EV_WR) this.shade = Math.min(EV_SHADE, this.shade + dt);
      if (this.shade >= EV_SHADE && this.hold < EV_HOLD) this.hold += this.kMe() === '1,1' ? dt : 0;
    }
    if (this.chap >= 5) this.tickE(dt);
  },
  // волны лучей: предупреждение пунктиром, потом стена с одним просветом
  tickWaves(dt, R) {
    const F = this.fin;
    if (F && (F.k === 'storm' && F.wn < EV_WAVES || F.k === 'atom' && F.hits < EV_UV && F.wn < EV_WAVES) && (F.wt -= dt) <= 0) {
      F.wt = F.k === 'atom' ? 5.5 : EV_WEV; F.wn++; const a = Math.random() * TAU; this.waves.push({ x: P.x, y: P.y, a, gap: rnd(-5.5, 5.5), gw: F.k === 'storm' && F.wn > 5 ? EV_GAP - .5 : EV_GAP, t: -EV_WARN, hit: false, R: R * 1.05 });
    }
    for (const w of this.waves) {
      const was = w.t; w.t += dt;
      if (was < 0 && w.t >= 0) this.lanes(w).forEach(([x, y, vx, vy]) => this.g.push({ x, y, vx, vy, E: 9, t: 0, dead: false, wv: w }));
      if (w.t > 2.1 * w.R / EV_GV) { w.dead = true; if (F && !w.hit) { F.pass++; if (F.k === 'storm') this.float(P.x, P.y - 1.4, 'волна мимо', [150, 235, 255], 14); } }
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
    if (this.fin && this.fin.k === 'atom') { if (++this.fin.hits >= EV_UV) this.spot(m, 'Жёсткий свет погас', 'Вокруг стало ещё холоднее, и волн жёсткого света больше не будет. Теперь лови электроны спокойно.'); if (this.en) { this.en--; this.et = 0; this.eAdd(g.vx * .3, g.vy * .3); this.float(m.x, m.y - 1, 'свет сорвал электрон', [225, 190, 255], 14); } return; }
    this.E = Math.max(0, this.E - EV_HIT); this.float(m.x, m.y - 1, 'волна задела', [225, 190, 255], 14);
  },
  // ты — проводник: в финале «Встреча» и с гелия
  leads() { return !!this.fin && this.fin.k === 'meet' || !this.fin && this.chap >= 4 && this.chap < 5 && this.kMe() === '2,2' && !this.hyp || !!this.fin && this.fin.k === 'four'; },
  goalK() { return this.fin && this.fin.k === 'meet' ? '1,1' : '2,2'; },
  pickable(q) { return q !== this.me && !q.dead && q !== this.cargo && (this.goalK() === '1,1' ? q.Z === 0 : q.Z + q.N <= 3 && !(q.Z === 1 && q.N === 0)); },
  partner(q) {
    const c = this.cargo; if (!c || q === c || q === this.me || q.dead) return false;
    if (this.goalK() === '1,1') return q.Z === 1 && q.N === 0;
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
        this.spot(m, 'Проводник', this.goalK() === '1,1' ? 'Нейтрон летит вместе с тобой. Приведи его к протону и коснись протона, и они станут дейтерием, в котором нейтрон уже не распадётся.' : 'Ядро летит вместе с тобой, и барьер вы проходите вместе. Подводи его к нейтронам и протонам, на которые указывают стрелки, пока оно не станет гелием.');
        return;
      }
      if (!this.partner(q)) { q.nb = .4; continue; }
      const c = this.cargo, out = [...this.outcome(c, q).out].sort((a, b) => b[0] + b[1] - a[0] - a[1]), [Z, N] = out.shift(); c.dead = q.dead = true;
      const o = this.mk(Z, N, c.x, c.y, 0, 0); o.age = 1; o.mine = true; o.nb = .8;
      out.forEach(([z, n]) => { const a = Math.random() * TAU, e = this.mk(z, n, q.x, q.y, Math.cos(a) * 5, Math.sin(a) * 5); e.age = 1; e.nb = 1.2; if (!z) e.life = rnd(60, 90); });
      fxRing(o.x, o.y, .3, [255, 220, 150], 2, .5); Sfx.play('segment'); this.cargo = null;
      if (nkey(o) === this.goalK()) {
        const a = Math.atan2(P.y - o.y, P.x - o.x) + Math.PI; o.vx = Math.cos(a) * 4; o.vy = Math.sin(a) * 4; o.nb = 2;
        this.st.led++; if (this.fin) this.fin.n++; this.E = Math.min(EV_CAP, this.E + 6); this.float(o.x, o.y - .6, nsym(nkey(o)) + (this.fin ? ' +1' : ''), GOLD, 16); fxFlash(o.x, o.y, 1.4, [255, 240, 200], .4);
      } else { this.cargo = o; o.held = true; this.float(o.x, o.y - .6, nsym(nkey(o)), [220, 230, 255], 14); }
      return;
    }
  },
  // финал «Барьер»: заряженного пробивают рывком насквозь; остальное в финалах просто расступается
  finBar(q) { return this.vBar(this.me, q) * EV_FB; }, // в финале барьер выше: случайного рывка мало
  finContacts(dt) {
    const m = this.me;
    for (const q of this.o) {
      if (q === m || q.dead || q.age < .3 || q.nb > 0 || !nucHit(m, q, dt, (m.rad + q.rad) * .85)) continue;
      const v = Math.hypot(m.vx - q.vx, m.vy - q.vy), b = this.finBar(q);
      if (this.fin.k === 'bar' && q.Z) {
        if (v >= b && P.dashT > 0) {
          const k = this.sd ? 2 : 1, d = Math.hypot(P.vx, P.vy) || 1; this.fin.n += k; this.E = Math.min(EV_CAP, this.E + 8); q.nb = 1.5; q.vx = -P.vy / d * 6; q.vy = P.vx / d * 6;
          if (k > 1) this.st.slHit++;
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
    const top = this.fin && this.fin.k === 'atom' ? 2 : 1, near = e && this.en < top && e.d < m.rad + EV_ED, slow = near && Math.hypot(e.e.vx - m.vx, e.e.vy - m.vy) < EV_EV;
    this.eHot = near ? e.e : null; this.et = near && slow ? this.et + dt : Math.max(0, this.et - dt * 1.5); this.eFast = !!near && !slow;
    if (near && !slow && Math.hypot(m.vx, m.vy) > EV_EV && G.T - (this.sayT || -9) > 2) { this.sayT = G.T; this.float(m.x, m.y - 1, 'слишком быстро: подлети медленнее', [255, 190, 150], 13); }
    if (this.et < EV_ET[this.en] || !this.eHot) return;
    this.et = 0; this.es = this.es.filter(q => q !== this.eHot); this.eHot = null; this.en++; this.kn += 5; fxFlash(m.x, m.y, 1.6, N_COL.e, .5); fxRing(m.x, m.y, .4, N_COL.e, 2.4, .7); Sfx.play('segment');
    this.float(m.x, m.y - 1, this.en > 1 ? 'атом гелия' : 'первый электрон твой', N_COL.e, 16);
    if (this.en === 1) this.spot(m, 'Электрон держится', 'Вокруг холодно, и выбить электрон почти нечем. Чтобы стать целым атомом гелия, тебе нужен ещё один электрон.');
  },
  // Вселенная повторяет твой путь: нейтроны приходят (всё реже), и попадается то, чем ты уже был
  repeat(dt) {
    if ((this.cd -= dt) > 0) return;
    this.cd = 2;
    const cnt = k => this.o.reduce((s, o) => s + (o !== this.me && nkey(o) === k ? 1 : 0), 0);
    const put = (Z, N) => { const [x, y] = torPos(2), o = this.mk(Z, N, x, y); o.age = 1; if (!Z) o.life = rnd(80, 200); };
    if (cnt('0,1') < Math.max(this.chap >= 4 ? 14 : 8, this.nWant * Math.exp(-this.t / 500))) put(0, 1);
    if (cnt('1,0') < EV_P * .7) put(1, 0);
    for (const [k, top, per] of [['1,1', 8, 12], ['1,2', 4, 20], ['2,1', 5, 18]]) if (this.seen.has(k) && cnt(k) < Math.min(top, 1 + (this.t - this.seenAt[k]) / per)) { const [Z, N] = k.split(',').map(Number); put(Z, N); }
  },
  // новое понятие — стоп-кадр, по одному (очередь Spot)
  teach() {
    const m = this.me; if (!m || this.clock - this.sawT < 4) return; // между кадрами — хотя бы 4 с игры
    const clear = q => { const [, y] = W2S(q.x, q.y); return inView(q.x, q.y, -1) && y > (G.taskY || 0) + 20 && y < Math.min(G.H - 150, this.unl.mu || this.unl.la ? aboveShop() - 115 : 1e9); }; // не под заданием и не на схеме
    const near = (l, d, f) => l.find(q => q !== m && !q.dead && Math.hypot(q.x - m.x, q.y - m.y) < d && clear(q) && (!f || f(q)));
    if (m.Z && Math.hypot(...this.f) > 1.2 && !Spot.had('Поле')) { const e = near(this.es, 3), q = e || near(this.o, 3, o => o.Z > 0); if (q) this.spot({ x: q.x, y: q.y }, 'Поле', e ? 'У электрона отрицательный заряд, а у тебя положительный, поэтому тебя к нему тянет. А от протонов, у которых заряд положительный, тебя отталкивает.' : 'У протона положительный заряд, как и у тебя, поэтому вы отталкиваетесь. А к электрону, у которого заряд отрицательный, тебя тянет.', .9); }
    if (!Spot.had('Яма')) { const w = this.wells.find(w => clear(w) && Math.hypot(w.x - m.x, w.y - m.y) < EV_WR + 4); if (w) { this.spot(w, 'Яма', 'Яма затягивает всё, что рядом, а внутри неё кружат крупные сгустки энергии. У внешнего кольца яма только тянет, а из-за второго кольца выбраться можно лишь рывком. Ныряй за сгустками, только если энергии хватит на выход. Когда яма глотает частицу, её дно сначала тлеет фиолетовым, а потом выбрасывает во все стороны кольцо жёсткого фиолетового света. Увидел, что яма тлеет, отойди от неё подальше.', EV_W2); return; } }
    if (this.gift && !this.fin && !Spot.had('Закон в подарок') && this.shopItems()[0]) { const it = this.shopItems()[0]; this.spot({ x: 0, y: 0, sel: `#shop button[data-k="${it.k}"]` }, 'Закон в подарок', 'За пройденный вызов ты получаешь один закон бесплатно. Выбери любой закон в лавке.'); return; }
    if (this.chap >= 5 && !Spot.had('Холодный электрон')) { const e = near(this.es, 7); if (e) { this.spot(e, 'Холодный электрон', 'Вокруг стало холодно, и электрон больше не отскакивает от ядра. Подлети к нему медленно и побудь рядом, пока вокруг него не замкнётся дуга, и он останется с тобой.'); return; } }
    if (this.gift || this.fin) return;
    if (!Spot.had('Лавка') && this.shopItems().some(it => this.E >= it.c)) { const i = this.shopItems().findIndex(it => this.E >= it.c), it = this.shopItems()[i]; this.spot({ x: 0, y: 0, sel: `#shop button[data-k="${it.k}"]` }, 'Лавка', 'Законы в лавке покупаются за ту же энергию, которая тратится на слияние и рывок. Закон делает тебя сильнее, но после покупки запас энергии придётся копить заново.'); return; }
    if (!m.Z && !Spot.had('Нейтрон не чувствует поля') && near(this.o, 4, o => o.Z > 0)) this.spot(m, 'Нейтрон не чувствует поля', 'У тебя нет заряда, поэтому другие заряды тебя не тянут и не толкают, и ты летишь прямо. Но вне ядра нейтрон распадается, здесь примерно за полторы минуты. Сколько времени осталось, показывает дуга.');
    for (const [t, f, txt] of /** @type {[string, (e: any) => boolean, string][]} */ ([
      ['Пион', e => !this.st.pi && e.sp !== 'pi0' && e.sp[0] === 'p' && this.useX(e), 'Пион тебе знаком по «Адронам»: это кварк и антикварк вместе. Пион с отрицательным зарядом превращает протон в нейтрон, а пион с положительным превращает нейтрон в протон. Если поймаешь этот пион, он превратит тебя в другую частицу. Ловить его или нет, решай сам.'],
      ['Мюон', e => !this.st.mu && e.sp === 'mu' && this.useX(e), 'Мюон похож на электрон, но тяжелее его. Ты встречал его в «Частицах». Догони мюон, и он закроет заряд твоего ядра, а тогда протон сольётся с тобой от простого касания.'],
      ['Тау', e => e.sp === 'ta', 'Тау тоже похож на электрон, но тяжелее мюона. Он живёт совсем недолго и распадается на мюон. Следи за вспышкой: на её месте появится мюон, которого можно поймать.'],
      ['Лямбда', e => !this.st.hy && e.sp === 'la' && this.useX(e), 'Лямбда относится к гиперонам, частицам со странным кварком s. Коснись лямбды, и вместе с твоим дейтерием она образует гиперядро. Когда лямбда в нём распадётся, ты чаще всего станешь гелием-3.'],
      ['Сигма', e => e.sp[0] === 's', 'Сигма тоже гиперон, но с зарядом, поэтому она отталкивает или притягивает тебя, как протон или электрон. Скоро сигма распадётся на пион и протон или нейтрон.'],
      ['Пион без заряда', e => e.sp === 'pi0', 'Пион без заряда живёт около трёх секунд, а потом вспыхивает двумя жёсткими лучами. Отлети от него подальше, чтобы лучи тебя не задели.'],
      ['Тяжёлый гиперон', e => !this.st.hv && !!EV_X[e.sp].hv, 'Тяжёлые гипероны встречаются редко. Если поймаешь такой гиперон, твой запас энергии сильно вырастет. А если не успеешь, он распадётся, и от распада полетят жёсткие лучи.'],
    ])) if (!Spot.had(t)) { const e = near(this.ex, 7, f); if (e) { this.spot(e, t, txt, .9); return; } }
    if (!Spot.had('Жёсткий свет')) { const g = this.g.find(g => this.hard(g) && clear(g) && Math.hypot(g.x - m.x, g.y - m.y) < 8); if (g) this.spot(g, 'Жёсткий свет', (m.Z + m.N > 1 ? 'Фиолетовый луч разобьёт твоё ядро' : 'Фиолетовый луч отнимет у тебя энергию') + ', а лучи других цветов тебе не страшны. Пунктир показывает, куда летит фиолетовый луч, поэтому уйди с его пути или пролети сквозь него рывком.', .9); }
    if (!Spot.had('Вселенная повторяет тебя')) { const q = near(this.o, 8, o => N_BIND[nkey(o)] && !o.mine && o.nb <= 0); if (q && this.seen.has(nkey(q))) this.spot(q, 'Вселенная повторяет тебя', 'Ядра, которыми ты уже был, теперь появляются и вокруг тебя. С таким готовым ядром можно слиться сразу и сократить путь до гелия.'); }
  },

  // ---------- задание, ★, итог ----------
  bal() { return Math.floor(this.kn - this.spent); },
  how() {
    const k = this.kMe(), dash = isTouch() ? 'держи ◉ и отпусти' : 'зажми кнопку мыши и отпусти';
    const H = /** @type {Record<string, string>} */ ({ '1,0': 'ты протон. Догони нейтрон, серый шарик, и коснись его', '0,1': 'ты нейтрон. Подлети к любому протону и коснись его',
      '1,1': `ты дейтерий ²H. Коснись нейтрона, и станешь тритием ³H, или пробей протон рывком, и станешь гелием-3 ³He. Для рывка ${dash}`, '1,2': `ты тритий ³H. Пробей протон рывком, и станешь гелием-4. Для рывка ${dash}`, '2,1': 'ты гелий-3 ³He. Коснись нейтрона, и станешь гелием-4', '2,2': 'ты гелий-4 ⁴He' });
    if (this.hyp) return 'ты гиперядро Λ³H. Уворачивайся от лучей, пока не кончится белая дуга';
    if (this.hot() && k === '1,1') return 'пока слишком горячо, и дейтерию не вырасти. Береги его от фиолетовых лучей';
    if (this.me && this.need() && !this.ready()) return 'собирай золотые сгустки энергии, пока кольцо вокруг тебя не дойдёт до метки';
    if (this.mu) return k === '1,2' || k === '1,1' ? `мюон закрыл твой заряд, и барьера нет. Коснись ${k === '1,1' ? 'протона или нейтрона' : 'протона'}` : H[k];
    return H[k] || `${isTouch() ? 'коснись протона или нейтрона' : 'кликни по протону или нейтрону'}, чтобы выбрать, кем быть`;
  },
  // «Как выполнить» крупно: та же строка и правило, которое за ней стоит
  howX() {
    const k = this.kMe(), n = this.me && this.need() ? ` Чтобы слиться, нужна энергия. Собирай золотые сгустки, пока кольцо вокруг тебя не дойдёт до метки.` : '';
    const R = /** @type {Record<string, string>} */ ({ '1,0': 'У нейтрона нет заряда, поэтому он тебя не отталкивает, и для слияния хватит касания.', '0,1': 'У тебя нет заряда, поэтому протон тебя не отталкивает, и для слияния хватит касания. Поторопись: вне ядра нейтрон распадается, здесь примерно за полторы минуты.',
      '1,1': 'Нейтрон присоединяется от простого касания. Протон тебя отталкивает, поэтому в него нужно врезаться рывком, но не в полную силу, иначе ядро разобьётся.', '1,2': 'Протон тебя отталкивает, поэтому в него нужно врезаться рывком. Слишком сильный удар разобьёт ядро, и цвет прицела заранее покажет, годится ли сила.', '2,1': 'У нейтрона нет заряда, поэтому рывок не нужен.', '2,2': 'Гелий-4 прочнее всех лёгких ядер, и свет его не разбивает.' });
    if (this.hyp) return `${this.how()[0].toUpperCase() + this.how().slice(1)}. Жёсткий луч выбьет лямбду из ядра, и ты снова станешь дейтерием.`;
    const a = this.how(); return `${a[0].toUpperCase() + a.slice(1)}. ${R[k] || ''}${/запас|сгустк/.test(a) ? '' : n}`.trim();
  },
  // вызов в карточке — только имя; часы и счёт — плашкой у тебя (Exam.draw), как на других уровнях (урок 280; автор 07.12: «в ядрах опять
  // таймеры вызовов прямо в карточке задания, мы договорились что везде это будет рядом с тобой», урок 286)
  finT(k, idle) { return idle; },
  /** плашка идущего вызова: часы (у «Грозы» и «Атома» их нет — там волны) и счёт @returns {ExamHud | null} */
  finHud() { const F = this.fin; if (!F || Cine.on) return null; return F.k === 'storm' ? { left: null, items: [`волна ${Math.min(EV_WAVES, Math.max(1, F.wn))}/${EV_WAVES}`, `мимо ${F.pass}`] } : F.k === 'atom' ? { left: null, items: [`электронов ${this.en}/2`] } : { left: F.t, items: [evN(F.n, EV_FN[F.k])] }; },
  steps() {
    const s = this.seen, h = this.how(), hX = this.howX(), has3 = s.has('1,2') || s.has('2,1') || s.has('2,2'), f = this.fins, run = k => !!this.fin && this.fin.k === k, dash = isTouch() ? 'держи ◉ и отпусти' : 'зажми кнопку мыши и отпусти';
    return [
      { t: 'Выбрать, кем быть', h, hx: `Протон живёт вечно, но другие заряды его притягивают и отталкивают. У нейтрона нет заряда, поэтому он летит прямо, но вне ядра распадается, здесь примерно за полторы минуты. ${isTouch() ? 'Коснись той частицы' : 'Кликни по той частице'}, которой хочешь стать.`, s: 'выбор сделан', d: !!this.born, ch: 1 },
      { t: 'Стать дейтерием ²H', h, hx: hX, s: 'дейтерий', d: s.has('1,1') || has3, ch: 1 },
      { k: 'Встреча', wait: run('meet'), t: this.finT('meet', 'Встреча'), h: this.cargo ? 'веди нейтрон к протону, красному шарику' : 'коснись нейтрона, серого шарика, и он полетит с тобой', hx: 'свободный нейтрон скоро распадается, а в ядре вместе с протоном живёт вечно. Коснись нейтрона, и он полетит с тобой. Приведи его к ближайшему протону и коснись протона, и они станут дейтерием. Каждая такая пара принесёт тебе ✦.', s: `«Встреча»: ${evN(f.meet || 0, EV_FN.meet)}`, d: f.meet !== undefined, ch: 1.5 },
      { t: 'Переждать лучи у ямы', h: 'дно ямы поглощает лучи, и за ним тень. Подлети к тёмным кольцам ямы и побудь у края', hx: 'лучи летят со всех сторон, но дно ямы их поглощает, поэтому возле ямы лучей меньше. Подлети к тёмным кольцам и держись у внешнего кольца. За второе кольцо не заходи, потому что оттуда выбраться можно только рывком.', p: [Math.floor(this.shade), EV_SHADE], s: 'тень', d: this.shade >= EV_SHADE, ch: 2 },
      { t: `Прожить дейтерием ${EV_HOLD} секунд`, h: this.kMe() === '1,1' ? 'уходи с пути фиолетовых лучей или пролетай сквозь них рывком' : h, hx: this.kMe() === '1,1' ? 'дейтерий хрупкий, и фиолетовый луч его разобьёт. Пунктир показывает, куда летит луч, поэтому отойди с его пути или пролети сквозь него рывком. Время в тени у ямы тоже идёт в счёт. Если луч тебя разбил, снова стань дейтерием, и счёт продолжится.' : hX, p: [Math.floor(Math.min(EV_HOLD, this.hold)), EV_HOLD], s: 'дейтерий выжил', d: this.hold >= EV_HOLD, ch: 2 },
      { k: 'Гроза света', wait: run('storm'), t: this.finT('storm', 'Гроза света'), h: 'пунктир показывает, где пройдут лучи. Встань туда, где пунктира нет', hx: 'перед каждой волной пунктир показывает, где пройдут лучи. В стене лучей есть только один просвет: найди его и встань туда, пока лучи не долетели. Если волна тебя задела, она не идёт в счёт, а вызов продолжается.', s: `«Гроза»: ${evN(f.storm || 0, EV_FN.storm)} мимо`, d: f.storm !== undefined, ch: 2.5 },
      { t: 'Рывок с разгона', h: `покружи у края ямы около секунды, пока голубая дуга не замкнётся, и следующий рывок не потратит энергию. Для рывка ${dash}`, hx: `край ямы притягивает и разгоняет тебя. Покружи между внешним и вторым кольцом, пока голубая дуга не замкнётся. Тогда следующий рывок не потратит энергию и будет сильнее обычного. Разгон сохраняется ещё пару секунд после того, как ты покинешь яму. Для рывка ${dash}.`, s: 'разгон', d: this.chap >= 3 && this.st.sling > this.sling0, ch: 3 },
      { t: 'Стать тритием ³H или гелием-3', h, hx: hX, items: [['³H', s.has('1,2')], ['³He', s.has('2,1')]], s: 'почти гелий', d: has3, ch: 3 },
      { k: 'Барьер', wait: run('bar'), t: this.finT('bar', 'Барьер'), h: `пробивай протоны рывком, для этого ${dash}. Удар с разгона у края ямы засчитается за два`, hx: `протоны отталкивают тебя, поэтому пробить их можно только рывком. Для рывка ${dash}. Целься в протон и бей сильнее обычного, потому что в вызове барьер выше. Если перед рывком покружить у края ямы, удар с разгона засчитается за два.`, s: `«Барьер»: ${evN(f.bar || 0, EV_FN.bar)}`, d: f.bar !== undefined, ch: 3.5 },
      { t: 'Стать гелием ⁴He', h, hx: hX, s: 'гелий-4', d: s.has('2,2'), ch: 4 },
      { t: 'Провести другое ядро до гелия', h: this.cargo ? `с тобой летит ${nsym(nkey(this.cargo))}. Подлети к частице, на которую указывают стрелки, и коснись её` : 'коснись нейтрона или лёгкого ядра, и оно полетит с тобой', hx: 'ты гелий-4, и свет тебя не разбивает. Коснись нейтрона или лёгкого ядра, и оно полетит с тобой, а барьер вы будете проходить вместе. Подводи его к частицам, на которые указывают стрелки, и оно будет расти, пока не станет гелием.', s: 'проводник', d: this.fins.four !== undefined || this.st.led > this.led0(), ch: 4 },
      { k: 'Четверть', wait: run('four'), t: this.finT('four', 'Четверть'), h: 'бери ядро с собой и доводи его до гелия. Стрелки покажут, кто ему нужен', hx: 'каждое ядро, которое ты довёл до гелия, идёт в счёт. Быстрее всего начинать с почти готовых ядер: гелию-3 ³He и тритию ³H не хватает одной встречи, а дейтерию ²H двух. Стрелки показывают, какая частица нужна твоему ядру сейчас.', s: `«Четверть»: ${evN(f.four || 0, EV_FN.four)}`, d: f.four !== undefined, ch: 4.5 },
      { t: 'Поймать электрон', h: 'подлети медленно к голубому шарику и побудь рядом, пока не замкнётся дуга', hx: 'вокруг стало холодно, и электроны больше не отскакивают от ядра. Подлети к электрону, голубому шарику, медленно и держись рядом, пока вокруг него не замкнётся дуга, и он останется с тобой. Если пролетишь мимо слишком быстро, дуга растает.', s: 'первый электрон', d: this.en > 0 || f.atom !== undefined || this.chap >= 5.5, ch: 5 },
      { k: 'Атом', wait: run('atom'), t: this.finT('atom', 'Атом'), h: this.en ? 'поймай второй электрон. Пунктир показывает, где пройдёт волна, поэтому вставай в просвет' : 'волна сорвала электрон, поймай его снова', hx: 'чтобы стать атомом гелия, тебе нужны два электрона сразу. Подлетай к ним медленно, а у второго электрона дуга замыкается дольше. Волны жёсткого света срывают пойманный электрон. Пунктир заранее показывает, где пройдёт волна, поэтому вставай в просвет. Волн будет немного, а потом станет тихо.', s: 'атом гелия', d: f.atom !== undefined, ch: 5.5 },
    ];
  },
  led0() { return this.fins.meet || 0; },
  starPool() {
    return [
      { t: 'не больше трёх шагов назад', bad: () => this.st.back > 3, atEnd: true },
      { t: 'ни одного слишком сильного удара', bad: () => this.st.shat > 0, atEnd: true },
      { t: 'побывать и ³H, и ³He', ok: () => this.seen.has('1,2') && this.seen.has('2,1') },
      { t: 'ни разу не затянуло в яму', bad: () => this.st.pit > 0, atEnd: true },
      { t: 'пробить барьер разгоном из ямы', ok: () => this.st.slHit > 0 },
      { t: 'поймать мюон, будучи дейтерием', can: () => this.unl.mu, ok: () => this.seen.has('mu') },
      { t: 'продержаться, пока лямбда в ядре не распадётся', can: () => this.unl.la, ok: () => this.st.hyF > 0 },
      { t: '«Гроза света» без единого попадания', bad: () => this.fins.storm !== undefined && this.fins.storm < EV_WAVES, ok: () => this.fins.storm >= EV_WAVES },
      { t: 'шесть пар во «Встрече»', bad: () => this.fins.meet !== undefined && this.fins.meet < 6, ok: () => this.fins.meet >= 6 },
      { t: 'шесть ядер в «Четверти»', bad: () => this.fins.four !== undefined && this.fins.four < 6, ok: () => this.fins.four >= 6 },
    ];
  },
  tally() {
    const st = this.st, p = this.path.map(evSym);
    return { name: 'Ядра', rows: [['⏱ уровень', fmtClock(this.doneAt ?? this.clock)], ['твой путь', p.length > 9 ? p.slice(0, 4).join(' → ') + ' → … → ' + p.slice(-4).join(' → ') : p.join(' → ')], ['твой портрет', this.portrait()], ['«Встреча» · «Гроза»', `${this.fins.meet || 0} · ${this.fins.storm || 0}/${EV_WAVES}`], ['«Барьер» · «Четверть»', `${this.fins.bar || 0} · ${this.fins.four || 0}`], ['шагов назад', st.back], ['рывков', st.dash], ['сгустков собрано', st.got], ['из них в ямах', st.rich], ['законов взято', st.laws], ['гелия во Вселенной', Math.round(this.Y() * 100) + ' %'], ['очки за гелий', Math.round(this.Y() * 2000)]], stars: this.stars };
  },
  // кем ты был на этом пути: самое заметное в забеге
  portrait() {
    const st = this.st;
    return st.muF + st.hyF > 1 ? 'обходил барьеры' : st.sling > 6 ? 'разгонялся у края' : st.back === 0 ? 'ни шагу назад' : st.back > 6 ? 'падал и вставал' : st.rich > 25 ? 'нырял за богатством' : st.laws > 3 ? 'собирал законы' : 'шёл ровно';
  },
  cheat() { this.cheated = true; if (this.choice) this.pick('1,0'); if (this.doneAt === null) { this.become(2, 2); this.fins = { meet: 3, storm: 6, bar: 4, four: 4, atom: 0 }; this.fin = null; this.chap = 5.5; this.en = 2; this.finish(); } },

  // ---------- рисование ----------
  draw(al) {
    const z = cam.z;
    for (const w of this.wells) this.drawWell(w, z, al);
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
      if (X.hv) ring(x, y, r + 4, EV_C, .7 * bl * al, 1.5);
      if (X.q) label(X.q > 0 ? '+' : '−', x, y + .5, Math.max(9, r * 1.1), [40, 40, 60], .9 * al, 800);
      label(X.s, x, y - r - (X.hv ? 17 : 11), 13, c, .95 * al, 800);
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
    if (m && !G.prev) { const H = this.finHud(); if (H) Exam.draw(/** @type {any} */ (this), H, '', x, y, m.rad * z); }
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
    const side = this.mu ? [this.mu.t / EV_X.mu.T, EV_X.mu.c, R * .9 + 4, 9] : this.hyp ? [this.hyp.t / EV_HT, [255, 255, 255], R * .8, 3] : null; // мюон или Λ при тебе: сколько осталось
    if (side) {
      const [u, c, rr, w] = /** @type {[number, any, number, number]} */ (side), a = G.T * w, sx = x + Math.cos(a) * rr, sy = y + Math.sin(a) * rr;
      glow(sx, sy, .5 * z, c, .6 * al); ball(sx, sy, (this.mu ? .16 : .34) * z, c, al); label(this.mu ? 'μ' : 'Λ', sx, sy + .5, this.mu ? 9 : 13, [40, 30, 20], al, 800);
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
  // схема пути (рисунок автора): где ты сейчас
  drawScheme(al) {
    const side = isTouch() ? 92 : 0, dx = Math.min(78, (G.W - side - 56) / 4.2), cx = (G.W - side) / 2, br = this.unl.mu || this.unl.la, y = aboveShop() - (br ? 58 : 26), cur = this.en > 1 ? 'at' : this.mu && this.kMe() === '1,1' ? 'mu' : this.hyp ? 'hy' : this.kMe();
    const at = /** @type {Record<string, number[]>} */ ({ '1,0': [0, -1], '0,1': [0, 1], '1,1': [1, 0], '1,2': [2, -1], '2,1': [2, 1], '2,2': [3, 0], at: [4, 0] });
    if (this.unl.mu) at.mu = [1.1, -2.1]; if (this.unl.la) at.hy = [1.1, 2.1];
    const pos = k => [cx + (at[k][0] - 2) * dx, y + at[k][1] * 17];
    for (const [a, b] of [['1,0', '1,1'], ['0,1', '1,1'], ['1,1', '1,2'], ['1,1', '2,1'], ['1,2', '2,2'], ['2,1', '2,2'], ['2,2', 'at']]) {
      const [x1, y1] = pos(a), [x2, y2] = pos(b), on = this.seen.has(a) && this.seen.has(b), l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l * 17, uy = (y2 - y1) / l * 17;
      line(x1 + ux, y1 + uy, x2 - ux, y2 - uy, on ? GOLD : [255, 255, 255], (on ? .7 : .25) * al, 1.5);
    }
    for (const [a, b] of [['1,1', 'mu'], ['mu', '1,2'], ['1,1', 'hy'], ['hy', '2,1']]) if (at[a] && at[b]) { // боковые ветки — пунктиром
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
    if (!G.prev) { hudTask(al, this.tk, `${G.W < 520 ? '' : 'УРОВЕНЬ 3 · '}ГЛАВА ${Math.max(1, Math.floor(this.chap))} ИЗ ${EV_CHN}`, this.steps(), this.stars, 'Ты стал атомом гелия'); ctx.globalAlpha = 1; this.drawScheme(al); }
    hudBanner(this.banner, 'УРОВЕНЬ 3 · первые минуты', 'Ядра', 'ты одна частица, и каждая встреча меняет тебя', al, 'протон или нейтрон → ядра → гелий → атом');
    ctx.globalAlpha = 1;
  },
  restH() { return this.unl && (this.unl.mu || this.unl.la) ? 118 : 84; }, // над лавкой — схема пути
  showCodex() { return false; },
  viewR() { return N_VIEW; },
  hud() { return { title: '', sub: this.chap >= 5 ? 'T ≈ 3000 K' : `T ≈ ${(this.T() * 1.2).toFixed(1).replace('.', ',')}·10⁹ K`, lines: [], goal: '', laws: [] }; },
};
// пунктир: ring с dash есть в util.js, отрезка — нет
function line2(x1, y1, x2, y2, c, a) { ctx.setLineDash([5, 6]); line(x1, y1, x2, y2, c, a, 2); ctx.setLineDash([]); }
