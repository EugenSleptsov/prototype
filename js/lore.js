"use strict";
// Лор игры (автор 04.12: «начиная от жестов и заканчивая последним этапом начать прописывать лор игры… каждый этап большой
// завершаем такой же серией, очень важно чтобы игрок понял что произошло, что он сделал и что будет дальше и почему»).
// Правда текстов — design/0_lore.md: правишь строку здесь — перепиши и там.
// Серия — театр строк поверх игры (урок 205, ниже «Показ»), время стоит. Пролог — один раз за жизнь имени (Known 'lore:prolog') перед пустотой «Частиц»;
// серия итога — в advance() и endGame() (main.js) до перехода; повтор — меню → «История Вселенной».

/** @typedef {{ k: string, t: string, p: string | ((d: any) => string), fx?: string, np?: { p: number, n: number } | null }} LoreFrame */
/** n и слово по-русски: loreN(3, ['кварк', 'кварка', 'кварков']) → «3 кварка» @param {number} n @param {string[]} f */
const loreN = (n, f) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? f[0] : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? f[1] : f[2]}`;
/** значение или запасное, если уровень устроен иначе (или его поле сменили) @param {() => any} fn @param {any} dflt */
const loreGet = (fn, dflt) => { try { const v = fn(); return v == null || (typeof v === 'number' && !isFinite(v)) ? dflt : v; } catch (e) { return dflt; } };
// подписи кадров: что случилось · что сделал ты · что дальше · почему
const LK = { what: 'что случилось', you: 'что сделал ты', next: 'что дальше', why: 'почему' };
// неудача — без упрёка и без «цель не взята» (автор 05.12: «не понятно что за цель была, пугаешь игрока», урок 233)
const loreFail = (/** @type {any} */ d) => d.failed ? ' Вселенная не ждёт и идёт дальше с тем, что есть.' : '';

// Пролог: до школы жестов и пустоты «Частиц» (её строки «Ничего нет…» идут сразу после — пролог их не повторяет)
/** @type {LoreFrame[]} */
const LORE_PROLOG = [
  { k: '', t: 'До начала', p: 'Ещё нет ни света, ни вещества.\nНет даже пространства, где они могли бы появиться.' },
  { k: '', t: 'Дрожь', p: 'Но даже такая пустота не бывает спокойной.\nВ ней всё время дрожат поля,\nи из этой дрожи позже возникнет всё вещество.' },
  { k: '', t: 'Инфляция', p: 'Вдруг пространство начинает стремительно раздуваться.\nЭто раздувание называют инфляцией.\nЗа ничтожную долю секунды песчинка успела бы\nвырасти больше Галактики.' },
  { k: '', t: 'Разогрев', p: 'Раздувание кончается,\nи пространство остаётся огромным, пустым и холодным.' },
];

// Серии итога: ключ уровня → кадры. Первый кадр — всегда строка без чисел игрока (его повторяет «История Вселенной»);
// p-функция получает d = { st, h, failed }: st — сам уровень, h — снимок наследства heirOf (main.js). Пустая строка — кадр пропущен
/** @type {Record<string, LoreFrame[]>} */
const LORE_END = {
  particles: [
    { k: LK.what, t: 'Первая микросекунда', p: 'Прошла первая микросекунда, и Вселенная остыла.\nКварки и лептоны получили массу,\nа самые тяжёлые из них распались на более лёгкие.' },
    { k: LK.what, t: 'Вещество победило', p: 'Вещество и антивещество встречались\nи сгорали парами, превращаясь в свет.\nВещества было чуть больше, и на миллиард пар\nуцелела одна лишняя частица вещества.\nИз этого остатка построено всё остальное.' },
    { k: LK.you, t: 'Твой вклад', p: d => {
      const T0 = loreGet(() => Math.round(d.st.heatRes.T0), 0), q = loreGet(() => d.h.handoff.length, 0), e = loreGet(() => d.st.eRes, 0);
      return (T0 ? `Ты разогрел Вселенную до ${T0} ГэВ. ` : '') + (q ? `Ты сберёг ${loreN(q, ['кварк', 'кварка', 'кварков'])}, и они перейдут на следующий уровень.` : 'Твои кварки не уцелели, поэтому дальше пойдут кварки, которые родила сама Вселенная.') +
        (e ? `\nЕщё ты отложил ${loreN(e, ['электрон', 'электрона', 'электронов'])}, и они понадобятся на уровне «Атомы».` : '') + loreFail(d);
    } },
    { k: LK.next, t: 'Дальше: Адроны', p: 'Кварк не может оставаться один.\nЕсли оттащить его от соседей, сила между ними\nне слабеет, а тянет его назад.\nКогда Вселенная ещё немного остынет,\nкварки соберутся по трое в протоны и нейтроны.' },
  ],
  quarks: [
    { k: LK.what, t: 'Кварки заперты', p: 'Кварки больше не летают свободно.\nКаждый из них теперь заперт в протоне или нейтроне.\nПионы, пары из кварка и антикварка, распались почти сразу.' },
    { k: LK.you, t: 'Твой вклад', fx: 'np', p: d => { // фон: твои протоны и нейтроны двумя кучками (автор 05.12)
      const np = loreGet(() => d.st.np(), null); if (!np) return loreFail(d).trim();
      const own = loreGet(() => d.st.st.own, 0);
      return `Ты собрал ${loreN(np.p, ['протон', 'протона', 'протонов'])} и ${loreN(np.n, ['нейтрон', 'нейтрона', 'нейтронов'])}.` +
        (own ? `\n${loreN(own, ['твой кварк', 'твоих кварка', 'твоих кварков'])} из «Частиц» теперь внутри них.` : '') + loreFail(d);
    } },
    { k: LK.next, t: 'Дальше: Ядра', p: 'Проходит несколько минут, и свет остывает.\nТеперь он слишком слаб, чтобы разбить\nпротон и нейтрон, слипшиеся в пару.\nТак рождаются первые атомные ядра.' },
    { k: LK.why, t: 'Почему надо спешить', p: 'Свободный нейтрон нестабилен: вне ядра он живёт\nв среднем около 15 минут, а потом распадается\nна протон, электрон и антинейтрино.\nВ ядре нейтрон живёт вечно,\nпоэтому нейтроны важно успеть собрать в ядра.' },
  ],
  nuclei: [
    { k: LK.what, t: 'Первые минуты', p: 'За первые минуты четверть всего вещества\nпревратилась в гелий.\nПочти всё остальное так и осталось водородом,\nа дейтерия и лития получилось совсем немного.' },
    { k: LK.you, t: 'Твой вклад', p: d => {
      const path = loreGet(() => (d.st.tally().rows.find((/** @type {any[]} */ r) => r[0] === 'твой путь') || [])[1], ''), Y = loreGet(() => Math.round(d.st.Y() * 100), 0);
      return (path ? `Вот кем ты успел побывать: ${path}.` : '') + (Y ? `\nВселенная повторила твой путь, и гелий составил ${Y} % всего её вещества.` : '') + loreFail(d);
    } },
    { k: LK.what, t: '380 000 лет', p: 'Через 380 000 лет Вселенная остыла настолько,\nчто ядра смогли удержать электроны.\nТак появились первые атомы.' },
    { k: LK.next, t: 'Дальше: Звёзды', p: 'Потом на сто миллионов лет наступает темнота,\nпотому что светить ещё нечему.\nСила тяжести понемногу стягивает газ в облака,\nи в самом плотном из них загорается звезда.' },
  ],
  stars: [
    { k: LK.what, t: 'Звезда отгорела', p: 'Звезда сжигала водород, превращая его в гелий,\nа гелий в углерод, кислород и более тяжёлые ядра.\nКогда топливо кончилось, сердцевина звезды\nобрушилась под собственной тяжестью.\nЗвезда взорвалась: это вспышка сверхновой.' },
    { k: LK.you, t: 'Твой вклад', p: d => {
      const L = /** @type {[string, string][]} */ ([['6,6', 'углерод'], ['8,8', 'кислород'], ['7,7', 'азот'], ['15,16', 'фосфор'], ['16,16', 'сера']]);
      const got = L.map(([k, n]) => [n, loreGet(() => d.st.cnt(k), 0)]).filter(([, c]) => c > 0).map(([n, c]) => `${n} ${c}`);
      return (got.length ? `Ты выковал ядра: ${got.join(', ')}.\nВзрыв звезды разнёс их по окружающему газу.` : 'Твоя звезда не успела выковать нужные ядра,\nпоэтому их позже и в меньшем числе принесёт пыль соседних сверхновых.') + loreFail(d);
    } },
    { k: LK.next, t: 'Дальше: Атомы', p: 'Облако газа, выброшенное сверхновой, остывает.\nЯдра в нём ловят свободные электроны\nи становятся целыми атомами.' },
  ],
  atoms: [
    { k: LK.what, t: 'Газ погас', p: 'Ядра поймали электроны, и газ перестал светиться.\nТуманность остыла и стала холодным облаком атомов и пыли.' },
    { k: LK.you, t: 'Твой вклад', p: d => {
      const a = loreGet(() => d.st.aEnd || d.st.atomsN(), null);
      return (a ? `Ты собрал ${loreN(a[0], ['целый атом', 'целых атома', 'целых атомов'])} из ${a[1]} ядер.\nЧасть этих ядер выковала твоя звезда.` : '') + loreFail(d);
    } },
    { k: LK.next, t: 'Дальше: Молекулы', p: 'Атомы начинают сцепляться друг с другом в молекулы.\nВ горячем газе такая связь сразу рвётся,\nа в холодном облаке она держится.' },
    { k: LK.why, t: 'Почему здесь', p: 'Облако медленно сжимается, но пока остаётся холодным.\nПоэтому связи в нём держатся, и в облаке\nпостепенно собираются вода, аммиак и метанол.' },
  ],
  molecules: [
    { k: LK.what, t: 'Новая звезда', p: 'Облако сжалось, и в его центре зажглась новая звезда.\nИз остатков газа и пыли вокруг неё слиплись планеты,\nи твои молекулы попали на одну из них.' },
    { k: LK.you, t: 'Твой вклад', p: d => {
      const f = loreGet(() => d.st.found.length, 0), s = loreGet(() => d.h.soupList.length, 0);
      return (f ? `Ты открыл ${loreN(f, ['соединение', 'соединения', 'соединений'])}.` + (s ? `\nВместе с ними на планету попало сырьё\nдля уровня «Органика», всего ${loreN(s, ['молекула', 'молекулы', 'молекул'])}.` : '') : '') + loreFail(d);
    } },
    { k: LK.next, t: 'Дальше: Органика', p: 'На молодой планете есть вода, тепло и свет звезды.\nВ луже у берега молекулы снова и снова сталкиваются\nи собираются в нуклеотиды, звенья будущих цепочек.' },
  ],
  organics: [
    { k: LK.what, t: 'Бульон застыл', p: 'Лужа высохла, и бульон из молекул застыл.\nВ нём осталось только то, что успело собраться.' },
    { k: LK.you, t: 'Твой вклад', p: d => {
      const n = loreGet(() => d.h.frozen.done, 0);
      return (n ? `Ты собрал ${loreN(n, ['нуклеотид', 'нуклеотида', 'нуклеотидов'])}. Из них сложатся первые цепочки.` : 'Ты не успел собрать нуклеотиды,\nпоэтому цепочки сложатся из тех, что принесёт лужа.') + loreFail(d);
    } },
    { k: LK.next, t: 'Дальше: Мир РНК', p: 'Нуклеотиды сцепляются в цепочки,\nи каждый нуклеотид становится в цепочке буквой.\nК каждой букве прилипает парная: A к U, G к C.\nТак рядом с цепочкой вырастает её копия.' },
    { k: LK.why, t: 'Почему это главное', p: 'Такая цепочка называется РНК.\nПорядок букв в ней хранит информацию,\nа сама цепочка умеет ускорять реакции.\nЦепочка, которая копирует себя, размножается,\nи с этого начинается эволюция.' },
  ],
  rna: [
    { k: LK.what, t: 'Первая копия', p: 'Цепочка скопировала себя, и цепочек стало две,\nпотом четыре, потом восемь.\nКопии иногда ошибаются, поэтому потомки получаются разными.\nТе, что копируются быстрее и надёжнее, вытесняют остальных.' },
    { k: LK.you, t: 'Твой вклад', p: d => {
      // «Путь буквы» (урок 312): семьи, что ушли в пузырьки жиров, твои среди них и сколько раз нити копировали себя
      const F = loreGet(() => d.st.fixed, []), m = F.filter((/** @type {any} */ f) => f.mine).length, c = loreGet(() => d.st.st.split, 0);
      return (F.length ? `В пузырьки жиров ушли ${loreN(F.length, ['семья', 'семьи', 'семей'])} цепочек, ` + (m ? `твоих среди них ${m}` : 'но твоей среди них нет') +
        (c ? `.\nВсего цепочки скопировали себя ${loreN(c, ['раз', 'раза', 'раз'])}.` : '.') : '') + loreFail(d);
    } },
    { k: LK.what, t: 'Весь путь', p: 'Ты прошёл весь путь от пустоты\nдо цепочки, которая копирует себя.\nУ Вселенной на него ушло около десяти миллиардов лет,\nи всё это время ей помогал ты.' },
    { k: LK.next, t: 'Дальше: Протоклетки', p: 'Чтобы цепочки не расплывались по луже,\nим нужен дом: пузырёк с оболочкой из жиров.\nЭтого уровня в игре пока нет.' },
  ],
};

// Показ (автор 04.12: «лор надо не такими экранами показывать, а строчками на экране которые появляются и исчезают, с
// драматизацией. Как у тебя было в жестах, о том что ничего еще нет», урок 205): серия — театр поверх игры, время стоит.
// Облик и ритм — как строки пустоты «Частиц» (автор: «Та же самая идея последовательности, просто для лора»): строки кадра
// проявляются по одной и остаются, шрифт и цвет те же, последняя — золотом, как «Разбудишь её ты». Следующая строка — через
// время по длине прошлой (LORE_CPS знаков в секунду, от LORE_MIN до LORE_MAX с); все показаны — кадр стоит, пока его можно
// дочитать (LORE_READ знаков в секунду, не меньше LORE_HOLD с), и тает за LORE_OUT с; следующий — сам. Под текстом — свой
// фон кадра (fx): дрожь поля, вспышка инфляции, зёрна галактик, тепло разогрева, искры «что сделал ты», поток «что дальше».
// Клик — быстрее (все строки кадра сразу, потом следующий кадр), ✕ — серия закрыта целиком. Кнопок листания нет
const LORE_LN = 44, LORE_IN = .9, LORE_CPS = 22, LORE_MIN = 1.3, LORE_MAX = 3.5, LORE_READ = 15, LORE_HOLD = 2.2, LORE_OUT = 1.1, LORE_FADE = .9;
// фон кадра пролога — по заголовку; кадры итога — по подписи
/** @type {Record<string, string>} */
const LORE_FX = { 'До начала': 'void', 'Дрожь': 'quiver', 'Инфляция': 'inflate', 'Разогрев': 'warm', 'Первая микросекунда': 'decay', 'Вещество победило': 'battle',
  'Кварки заперты': 'confine', 'Дальше: Ядра': 'fuse', 'Почему надо спешить': 'ndecay', [LK.you]: 'you', [LK.next]: 'next' };
// «Частицы», что случилось (автор 05.12, урок 243): распады по краям кадра — тяжёлых LORE_DEC_N; бой — LORE_BAT_N пар, перевес вещества LORE_BAT_WIN
const LORE_DEC_N = 26, LORE_BAT_N = 360, LORE_BAT_WIN = 10;
// «Адроны», итог (автор 05.12: «итог адрорнов тоже надо какой-то последовательностью анимаций, например распад пионов показать или
// как кварки все объединились в протоны и нейтроны»): «Кварки заперты» — LORE_CF_N троек кварков сходятся в протоны и нейтроны,
// LORE_CF_PI пионов распадаются; «Твой вклад» (fx кадра 'np') — протоны и нейтроны игрока двумя кучками, рисуется не больше
// LORE_NP_MAX в кучке, без данных — LORE_NP_P и LORE_NP_N; «Дальше: Ядра» — пара p⁺ n⁰ слипается и ещё LORE_FUSE_N пар по
// краям, свет LORE_FUSE_G штрихов гаснет; «Почему надо спешить» — LORE_ND_N нейтронов по краям распадаются по одному
const LORE_CF_N = 16, LORE_CF_PI = 8, LORE_NP_MAX = 90, LORE_NP_P = 6, LORE_NP_N = 2, LORE_FUSE_N = 4, LORE_FUSE_G = 26, LORE_ND_N = 9;
// цвета кварков (красный, зелёный, синий) и белых частиц — как в «Адронах» (QCOL, NP_C)
/** @type {RGB[]} */
const LORE_QC = [[255, 60, 90], [70, 235, 120], [80, 140, 255]];
/** @type {Record<string, RGB>} */
const LORE_NPC = { p: [255, 125, 105], n: [180, 190, 215] };

/** @typedef {{ k: string, t: string, ln: string[], fx: string, at: number[], all: number, end: number, np?: { p: number, n: number } | null }} LoreShot */
const Lore = {
  off: false, // тесты (harness: lore = false) — без серий: они держали бы ленты и стоп-кадры остальных тестов
  /** @type {{ head: string, fr: LoreShot[], i: number, t: number, out: number, shown: number, seed: number } | null} */ run: null,
  /** @type {{ head: string, fr: LoreFrame[] }[]} */ q: [],
  // пролог: один раз за жизнь имени, перед пустотой «Частиц» (main.js: startRun, забег с первого уровня)
  prolog() {
    if (this.off || Known.has('lore:prolog')) return;
    Known.add('lore:prolog'); Tel.ev('lore', { k: 'prolog' });
    this.show('Пролог', LORE_PROLOG);
  },
  // серия итога уровня st — до перехода (advance) и до экрана конца (endGame)
  /** @param {any} st */
  end(st) {
    const i = STAGES.indexOf(st), L = LORE_END[st && st.key];
    if (this.off || i < 0 || !L) return;
    const d = { st, h: loreGet(() => heirOf(st), {}), failed: !!st.failed };
    const np = typeof st.np === 'function' ? loreGet(() => st.np(), null) : null; // числа игрока для фона кадра 'np' («Адроны»)
    this.show(`Итог уровня ${i + 1} · ${LADDER[i]}`, L.map(f => ({ k: f.k, t: f.t, fx: f.fx, np, p: typeof f.p === 'function' ? loreGet(() => /** @type {Function} */ (f.p)(d), '') : f.p })));
    Tel.ev('lore', { k: st.key });
  },
  // меню → «История Вселенной»: пролог и «что случилось» каждого пройденного уровня
  story() {
    /** @type {LoreFrame[]} */
    const fr = [...LORE_PROLOG];
    for (let i = 0; i < Math.min(G.stageI, STAGES.length); i++) { const L = LORE_END[STAGES[i].key]; if (L) fr.push({ ...L[0], k: `уровень ${i + 1} · ${LADDER[i]}` }); }
    this.show('История Вселенной', fr);
  },
  /** @param {string} head @param {LoreFrame[]} fr */
  show(head, fr) {
    if (!fr.some(f => typeof f.p === 'string' && f.p)) return;
    this.q.push({ head, fr }); if (!this.run) this.next();
  },
  // следующая серия из очереди: расписание строк каждого кадра
  next() {
    const s = this.q.shift(); if (!s) { this.run = null; this.dom(); return; }
    const fr = s.fr.filter(f => typeof f.p === 'string' && f.p).map(f => {
      // строки короткие, как в пустоте: длиннее LORE_LN знаков — по предложениям (после «.», «:», «?», «!»)
      const ln = /** @type {string} */ (tr(f.p)).split('\n').flatMap(l => l.length > LORE_LN ? l.split(/(?<=[.:!?])\s+/) : [l]), at = []; let t = LORE_IN;
      for (const l of ln) { at.push(t); t += Math.max(LORE_MIN, Math.min(LORE_MAX, l.length / LORE_CPS)); }
      const all = at[at.length - 1], read = LORE_IN + ln.join('').length / LORE_READ; // кадр стоит, пока его можно дочитать
      return { k: f.k, t: f.t, ln, fx: f.fx || LORE_FX[f.t] || LORE_FX[f.k] || 'drift', at, all, end: Math.max(all + LORE_HOLD, read), np: f.np };
    });
    this.run = { head: s.head, fr, i: 0, t: 0, out: 0, shown: -1, seed: 1 + this.q.length * 7 + fr.length };
    this.dom();
  },
  /** серия идёт или ждёт в очереди */
  busy() { return !!this.run || this.q.length > 0; },
  /** fn — когда серий не осталось (экран конца игры встаёт после серии последнего уровня) @param {() => void} fn */
  wait(fn) { const go = () => { if (this.busy()) setTimeout(go, 300); else fn(); }; go(); },
  // шаг театра: true — время игры стоит (tick в main.js). Конец кадра — следующий, конец серии — тает за LORE_FADE
  /** @param {number} dt */
  tick(dt) {
    const R = this.run; if (!R) return false;
    mouse.clicked = false; mouse.down = false; // нажатие в театре — не толчок в пустоте после него
    if (G.paused) return true;
    if (R.out > 0) { R.out -= dt; if (R.out <= 0) this.next(); else this.draw(); return true; }
    const F = R.fr[R.i]; R.t += dt;
    if (R.t >= F.end + LORE_OUT) {
      if (R.i < R.fr.length - 1) { R.i++; R.t = 0; R.shown = -1; } else { R.out = LORE_FADE; this.el().classList.remove('on'); return true; }
    }
    this.dom(); this.draw(); return true;
  },
  // клик: строки кадра ещё идут — показать все; показаны — кадр тает и идёт следующий
  hurry() {
    const R = this.run; if (!R || R.out > 0) return;
    const F = R.fr[R.i];
    if (R.t < F.all + .4) R.t = F.all + .4; else if (R.t < F.end) R.t = F.end;
  },
  // ✕: серия закрыта целиком (следующая в очереди — своя)
  skip() { const R = this.run; if (!R || R.out > 0) return; Tel.ev('lore_skip', { i: R.i, n: R.fr.length }); R.out = LORE_FADE; this.el().classList.remove('on'); },
  /** нажатие поверх театра (main.js: pointerdown) @param {EventTarget | null} t */
  hit(t) { const e = /** @type {any} */ (t); if (e && e.closest && e.closest('#lore .lx')) this.skip(); else this.hurry(); },
  el() { return byId('lore'); },
  // DOM кадра: шапка серии, точки кадров, подпись, заголовок, строки; классы on — что уже проявилось
  dom() {
    const R = this.run, el = this.el();
    if (!R) { el.classList.remove('on'); el.style.display = 'none'; return; }
    el.style.display = 'block'; el.classList.add('on');
    const F = R.fr[R.i], n = R.fr.length, fr = /** @type {HTMLElement} */ (el.querySelector('.lfr'));
    if (R.shown !== R.i) {
      R.shown = R.i;
      const dots = n > 1 ? R.fr.map((_, j) => `<i class="${j < R.i ? 'was' : j === R.i ? 'on' : ''}"></i>`).join('') : '';
      /** @type {HTMLElement} */ (el.querySelector('.lhd')).innerHTML = `<div class="lh">${R.head}</div><div class="ldots">${dots}</div>`;
      const you = F.k === LK.you; // числа игрока — золотом
      fr.className = 'lfr fx-' + F.fx;
      fr.innerHTML = `<div class="lt">${F.k ? `<span>${F.k}</span> · ` : ''}${F.t}</div>` +
        F.ln.map((l, j) => `<div class="ln${j === F.ln.length - 1 && F.ln.length > 1 ? ' gold' : ''}">${you ? l.replace(/(\d[\d\s]*(?:[.,]\d+)?\s?%?)/g, '<b>$1</b>') : l}</div>`).join('');
      Sfx.play(F.fx === 'inflate' ? 'ignite' : 'fresh');
    }
    const on = /** @type {any} */ (fr).children || [];
    const t = R.t, gone = t >= F.end;
    fr.classList.toggle('in', t > .05); fr.classList.toggle('out', gone);
    let j = 0; for (const c of on) { if (c.classList && c.classList.contains('ln')) { c.classList.toggle('on', t >= F.at[j]); j++; } }
  },
  // фон кадра на своём холсте: от времени кадра t и его fx
  draw() {
    const R = this.run, cv = /** @type {HTMLCanvasElement} */ (this.el().querySelector('canvas'));
    if (!R || !cv || typeof cv.getContext !== 'function') return;
    const c = cv.getContext('2d'); if (!c) return;
    const W = innerWidth || 800, H = innerHeight || 600; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const F = R.fr[R.i], t = R.t, fade = R.out > 0 ? R.out / LORE_FADE : smooth(F.end, F.end + LORE_OUT, t) > 0 ? 1 - .6 * smooth(F.end, F.end + LORE_OUT, t) : 1;
    c.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2, M = Math.max(W, H);
    let s = R.seed * 9973 + R.i * 131; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; // свой ряд: игра свой rnd не тратит
    const dot = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r, /** @type {string} */ col, /** @type {number} */ a) => { c.globalAlpha = Math.max(0, Math.min(1, a)) * fade; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    const glow = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r, /** @type {string} */ col, /** @type {number} */ a) => {
      const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.globalAlpha = Math.max(0, Math.min(1, a)) * fade; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    };
    // помощники фона «Адронов» (автор 05.12): под строками тише; место в полосе у края (сверху, снизу, слева, справа); кварк
    // формой и цветом «Адронов» (quark из util.js рисует на ctx игры: на миг подставляем свой холст); подпись; белая частица
    const hush = (/** @type {number} */ x, /** @type {number} */ y) => Math.abs(x - cx) < W * .34 && Math.abs(y - H * .42) < H * .17 ? .3 : 1;
    const edge = (/** @type {number} */ side, /** @type {number} */ u0, /** @type {number} */ r1) => [
      side < .6 ? u0 * W : side < .8 ? W * (.03 + .14 * r1) : W * (.83 + .14 * r1),
      side < .3 ? H * (.04 + .14 * r1) : side < .6 ? H * (.8 + .16 * r1) : u0 * H];
    const qk = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r, /** @type {RGB} */ col, /** @type {string} */ fl, /** @type {boolean} */ anti, /** @type {number} */ a) => {
      if (!(a > 0)) return;
      const g0 = ctx; ctx = c; c.globalAlpha = fade;
      try { quark(x, y, r, col, fl, anti, Math.min(1, a)); } finally { ctx = g0; }
    };
    const say = (/** @type {string} */ s, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ px, /** @type {string} */ col, /** @type {number} */ a) => {
      if (!(a > 0)) return;
      c.globalAlpha = Math.min(1, a) * fade; c.fillStyle = col; c.font = `700 ${px}px system-ui,sans-serif`; c.textAlign = 'center'; c.fillText(s, x, y);
    };
    // протон или нейтрон, как в «Адронах»: светлое ядро, кольцо своего цвета, внутри три кварка трёх цветов (u u d или u d d)
    const had = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r, /** @type {string} */ kind, /** @type {number} */ a, /** @type {number} */ rot) => {
      if (!(a > 0) || !(r > 0)) return;
      const cs = `rgb(${LORE_NPC[kind]})`, fl = kind === 'p' ? 'uud' : 'udd';
      glow(x, y, r * 2, cs, .3 * a); dot(x, y, r * .8, '#eef2ff', .5 * a);
      c.globalAlpha = Math.min(1, a) * fade; c.strokeStyle = cs; c.lineWidth = Math.max(1, r * .16); c.beginPath(); c.arc(x, y, r, 0, 6.283); c.stroke();
      if (r >= 6) for (let j = 0; j < 3; j++) { const b = rot + j * 2.094; qk(x + Math.cos(b) * r * .45, y + Math.sin(b) * r * .45, r * .17, mixc(LORE_QC[j], [255, 255, 255], .55), fl[j], false, a); }
    };
    if (F.fx === 'quiver') for (let i = 0; i < 220; i++) { const x = rnd() * W, y = rnd() * H, ph = rnd() * 9, q = Math.sin(t * (6 + ph) + ph); dot(x + q * 1.5, y + Math.cos(t * 7 + ph) * 1.5, .8 + rnd(), '#9fb4ff', smooth(0, 2, t) * (.15 + .35 * Math.max(0, q))); }
    else if (F.fx === 'inflate') {
      const k = Math.pow(Math.min(t, 6) / 6, 2.2); // точки разлетаются от середины всё быстрее
      if (t < .5) { c.globalAlpha = (1 - t / .5) * .9; c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); } // вспышка
      for (let i = 0; i < 260; i++) { const a = rnd() * 6.283, r0 = rnd() * .06 * M, r = r0 * (1 + 40 * k) + k * M * .5 * rnd(); dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, .7 + 1.6 * k * rnd(), '#cfe0ff', .25 + .5 * rnd()); }
      for (let j = 0; j < 3; j++) { const rr = ((t * .5 + j / 3) % 1) * M * .8; c.globalAlpha = .25 * (1 - rr / (M * .8)) * fade; c.strokeStyle = '#8fd0ff'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, rr, 0, 7); c.stroke(); }
    } else if (F.fx === 'seeds') {
      for (let i = 0; i < 9; i++) { const x = rnd() * W, y = rnd() * H; glow(x, y, (40 + rnd() * 90) * (.4 + .6 * smooth(0, 5, t)), 'rgba(150,170,255,.55)', .5 * smooth(0, 3, t)); }
      for (let i = 0; i < 160; i++) dot(rnd() * W, rnd() * H, .7 + rnd(), '#b8c6ff', .12 + .25 * rnd());
    } else if (F.fx === 'warm') {
      glow(cx, cy, M * (.25 + .2 * smooth(0, 5, t)), 'rgba(255,170,90,.55)', .35 + .35 * smooth(0, 4, t) + .06 * Math.sin(t * 3));
      for (let i = 0; i < 90; i++) { const a = rnd() * 6.283, r = rnd() * M * .45; dot(cx + Math.cos(a + t * .05) * r, cy + Math.sin(a + t * .05) * r, .8 + rnd(), '#ffd9a0', .1 + .3 * rnd()); }
    } else if (F.fx === 'you') {
      glow(cx, cy * 1.05, M * .4, 'rgba(255,210,122,.35)', .6);
      for (let i = 0; i < 70; i++) { const x = rnd() * W, v = 18 + rnd() * 40, y = H - ((rnd() * H + t * v) % (H + 20)); dot(x, y, 1 + rnd() * 1.5, '#ffd27a', .2 + .5 * rnd()); }
    } else if (F.fx === 'next') {
      for (let i = 0; i < 140; i++) { const a = rnd() * 6.283, sp = .08 + rnd() * .25, r = ((rnd() + t * sp) % 1) * M * .7; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        c.globalAlpha = .35 * (r / (M * .7)) * fade; c.strokeStyle = '#8fd0ff'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(a) * r * .08, y - Math.sin(a) * r * .08); c.stroke(); }
    } else if (F.fx === 'decay') {
      // распады — по краям кадра, середина под строками чиста (автор 05.12, урок 243): тяжёлая частица дрожит, вспыхивает
      // вершиной и разлетается на две-три лёгких со следами; цикл у каждой свой
      const COLS = ['#ffb36b', '#ff7aa8', '#9fe07a', '#c9a0ff', '#7ad7ff'];
      for (let i = 0; i < LORE_DEC_N; i++) {
        // все случайные числа частицы — сразу и всегда в одном порядке: ряд пересевается каждый кадр, иначе соседи прыгали бы
        const side = rnd(), u0 = rnd(), r1 = rnd(), T = 2.2 + 2 * rnd(), ph = rnd() * T, col = COLS[Math.floor(rnd() * COLS.length)], n = 2 + Math.floor(rnd() * 2), a0 = rnd() * 6.283, dr = rnd();
        // место — в полосе у края: сверху, снизу, слева, справа (середина — под строками)
        const x = side < .6 ? u0 * W : side < .8 ? W * (.03 + .14 * r1) : W * (.83 + .14 * r1);
        const y = side < .3 ? H * (.04 + .14 * r1) : side < .6 ? H * (.8 + .16 * r1) : u0 * H;
        const u = ((t + ph) % T) / T, show = smooth(0, 1.2, t);
        if (u < .55) { // тяжёлая: растёт и дрожит всё чаще
          const f = u / .55, q = Math.sin(t * (10 + 30 * f) + i) * f * 2;
          glow(x + q, y, 16 + 6 * f, col, .35 * show); dot(x + q, y, 4.5, col, .9 * show);
        } else { // распад: вспышка вершины и осколки со следами
          const k = (u - .55) / .45, d = k * (40 + 30 * dr), al = (1 - k) * show;
          if (k < .25) glow(x, y, 22 * (1 - k), '#ffffff', .7 * (1 - k / .25) * show);
          dot(x, y, 2, '#ffd27a', al); // вершина
          for (let j = 0; j < n; j++) {
            const b = a0 + j * 6.283 / n + .3 * Math.sin(i + j), ex = x + Math.cos(b) * d, ey = y + Math.sin(b) * d;
            c.globalAlpha = .45 * al * fade; c.strokeStyle = col; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); c.stroke();
            dot(ex, ey, 2.4, j ? '#dfe8ff' : col, al);
          }
        }
      }
      for (let i = 0; i < 70; i++) dot(rnd() * W, rnd() * H, .6 + rnd(), '#c8d2f0', .08 + .2 * rnd());
    } else if (F.fx === 'battle') {
      // бой вещества с антивеществом (автор 05.12, урок 243): LORE_BAT_N пар сходятся и гаснут вспышками, у вещества перевес
      // LORE_BAT_WIN — они и остаются, золотом; счёт внизу
      const N = LORE_BAT_N, Wn = LORE_BAT_WIN, end = Math.max(3, F.end * .75);
      const q = (/** @type {number} */ x, /** @type {number} */ y) => Math.abs(x - cx) < W * .34 && Math.abs(y - H * .42) < H * .17 ? .3 : 1; // под строками тише
      let m = Wn, an = 0;
      for (let i = 0; i < N; i++) {
        const mx = rnd() * W, my = rnd() * H, ax = rnd() * W, ay = rnd() * H, ti = .8 + (end - .8) * Math.pow(rnd(), .75);
        const ex = (mx + ax) / 2, ey = (my + ay) / 2;
        if (t < ti) {
          m++; an++;
          const k = smooth(0, ti, t) * .85;
          const px = mx + (ex - mx) * k, py = my + (ey - my) * k, qx = ax + (ex - ax) * k, qy = ay + (ey - ay) * k;
          dot(px, py, 2, '#ffd27a', .55 * q(px, py));
          c.globalAlpha = .55 * q(qx, qy) * fade; c.strokeStyle = '#8fd0ff'; c.lineWidth = 1.2; c.beginPath(); c.arc(qx, qy, 2.4, 0, 6.283); c.stroke();
        } else if (t < ti + .5) glow(ex, ey, 10 + 14 * (t - ti), '#ffffff', .6 * q(ex, ey) * (1 - (t - ti) / .5)); // аннигиляция — вспышка
      }
      for (let i = 0; i < Wn; i++) { // перевес: им пары не досталось
        const x = W * (.2 + .6 * rnd()), y = H * (.72 + .14 * rnd()), win = smooth(end * .7, end + .8, t);
        glow(x, y, 8 + 14 * win, '#ffd27a', .25 + .5 * win); dot(x, y, 2.4 + 1.2 * win, '#ffe3a0', .7 + .3 * win);
      }
      c.globalAlpha = .85 * fade; c.fillStyle = '#c8d2f0'; c.font = '600 14px system-ui,sans-serif'; c.textAlign = 'center';
      c.fillText(`вещество ${m}   ·   антивещество ${an}`, cx, H - Math.max(28, H * .06));
    } else if (F.fx === 'confine') {
      // «Кварки заперты» (автор 05.12): суп остывает; кварки трёх цветов мечутся, потом сходятся тройками разных цветов, вспышка,
      // и тройка уже белая: протон p⁺ или нейтрон n⁰ с подписью. LORE_CF_PI пар кварк + антикварк (пионы) слипаются, вспыхивают и
      // распадаются на две лёгких со следом. Все случайные числа частицы — сразу и в одном порядке (ряд пересевается каждый кадр)
      const end = Math.max(3, F.end * .8), T1 = end * .3, sz = Math.max(4, Math.min(7, M * .005)), R = sz * 2.3, show = smooth(0, 1, t);
      glow(cx, cy, M * .7, 'rgba(255,110,130,.45)', .5 * (1 - smooth(0, end * .7, t))); // суп остывает
      const roam = (/** @type {number} */ sx, /** @type {number} */ sy, /** @type {number} */ ph, /** @type {number} */ sp) =>
        [sx + Math.sin(t * sp + ph) * 30 + Math.sin(t * sp * 2.7 + ph * 2) * 10, sy + Math.cos(t * sp * .8 + ph) * 30 + Math.cos(t * sp * 3.1 + ph) * 10]; // мечется
      for (let i = 0; i < LORE_CF_N; i++) {
        const side = rnd(), u0 = rnd(), r1 = rnd(), kind = rnd() < .55 ? 'p' : 'n', ti = T1 + (end - T1) * (.1 + .8 * rnd()), rot = rnd() * 6.283 + t * .8;
        const [hx, hy] = edge(side, u0, r1), fl = kind === 'p' ? 'uud' : 'udd', born = smooth(ti, ti + .3, t), go = smooth(Math.max(.3, ti - 1.6), ti, t);
        for (let j = 0; j < 3; j++) { // кварк j — цвет j: в тройке все три цвета, вместе белые
          const [wx, wy] = roam(rnd() * W, rnd() * H, rnd() * 6.283, 1.6 + rnd() * 2.2), b = rot + j * 2.094;
          const x = wx + (hx + Math.cos(b) * R * .45 - wx) * go, y = wy + (hy + Math.sin(b) * R * .45 - wy) * go;
          qk(x, y, sz * (1 - .6 * go), LORE_QC[j], fl[j], false, .95 * show * (1 - born) * hush(x, y));
        }
        if (t >= ti) {
          const h = hush(hx, hy);
          if (t < ti + .6) glow(hx, hy, R * (1.5 + 4 * (t - ti)), '#ffffff', .85 * (1 - (t - ti) / .6) * h); // вспышка: тройка стала белой
          had(hx, hy, R, kind, born * h, rot);
          say(kind === 'p' ? 'p⁺' : 'n⁰', hx, hy - R - 6, 12, `rgb(${LORE_NPC[kind]})`, .9 * born * h);
        }
      }
      for (let i = 0; i < LORE_CF_PI; i++) { // пион: кварк и антикварк (полый, того же цвета) сходятся в пару, вспышка, распад со следом
        const side = rnd(), u0 = rnd(), r1 = rnd(), col = LORE_QC[Math.floor(rnd() * 3)], up = rnd() < .5, ti = T1 * .6 + (end - T1 * .6) * rnd(), a0 = rnd() * 6.283, d0 = rnd();
        const [wx, wy] = roam(rnd() * W, rnd() * H, rnd() * 6.283, 1.6 + rnd() * 2.2), [vx, vy] = roam(rnd() * W, rnd() * H, rnd() * 6.283, 1.6 + rnd() * 2.2);
        const [px, py] = edge(side, u0, r1), h = hush(px, py);
        if (t < ti) {
          const go = smooth(Math.max(.2, ti - 1.4), ti - .3, t), b = t * 4 + a0, o = sz * 1.2;
          const x1 = wx + (px + Math.cos(b) * o - wx) * go, y1 = wy + (py + Math.sin(b) * o - wy) * go, x2 = vx + (px - Math.cos(b) * o - vx) * go, y2 = vy + (py - Math.sin(b) * o - vy) * go;
          qk(x1, y1, sz * .9, col, up ? 'u' : 'd', false, .9 * show * hush(x1, y1));
          qk(x2, y2, sz * .9, col, up ? 'd' : 'u', true, .9 * show * hush(x2, y2));
          if (go >= 1) say(up ? 'π⁺' : 'π⁻', px, py - o - 9, 11, '#c8d2f0', .8 * h);
        } else { // распад: вспышка вершины, две лёгких разлетаются, след тает дольше них
          const k = smooth(ti, ti + 1, t), d = k * (45 + 30 * d0), tr = .5 * (1 - smooth(ti + .6, ti + 2.4, t)) * h, pa = (1 - smooth(ti + .8, ti + 1.6, t)) * h;
          if (t < ti + .3) glow(px, py, 8 + 40 * (t - ti), '#ffffff', .8 * (1 - (t - ti) / .3) * h);
          for (let j = 0; j < 2; j++) {
            const b = a0 + j * 3.1416 + .4 * Math.sin(i + j), ex = px + Math.cos(b) * d, ey = py + Math.sin(b) * d;
            c.globalAlpha = tr * fade; c.strokeStyle = j ? '#dfe8ff' : '#c9a0ff'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(px, py); c.lineTo(ex, ey); c.stroke();
            dot(ex, ey, 2.2, j ? '#dfe8ff' : '#c9a0ff', pa);
          }
        }
      }
      for (let i = 0; i < 60; i++) dot(rnd() * W, rnd() * H, .6 + rnd(), '#c8d2f0', .06 + .16 * rnd());
    } else if (F.fx === 'np') {
      // «Твой вклад» «Адронов» (автор 05.12): твои протоны и нейтроны слетаются в две кучки, p⁺ и n⁰, по одному; счёт под кучкой
      // растёт до твоего числа (np() уровня, без данных LORE_NP_P и LORE_NP_N); в кучке рисуется не больше LORE_NP_MAX
      const np = F.np || { p: LORE_NP_P, n: LORE_NP_N }, end = Math.max(3, F.end * .7), gy = H * .75, Rm = Math.min(W * .15, H * .11), sz = Math.max(4, Math.min(9, M * .007));
      glow(cx, gy, M * .35, 'rgba(255,210,122,.3)', .5 * smooth(0, 2, t));
      for (const g of [{ kind: 'p', all: np.p, gx: cx - W * .2 }, { kind: 'n', all: np.n, gx: cx + W * .2 }]) {
        const all = Math.max(0, Math.round(+g.all || 0)), N = Math.min(all, LORE_NP_MAX), s = N ? Math.min(sz * 2.3, Rm / Math.sqrt(N)) : sz, r = s * .46, cs = `rgb(${LORE_NPC[g.kind]})`;
        let got = 0;
        for (let i = 0; i < N; i++) {
          const a = rnd() * 6.283, far = M * (.55 + .2 * rnd()), ai = 1 + (end - 1) * (N > 1 ? i / (N - 1) : 0), k = smooth(ai - .9, ai, t);
          if (k <= 0) continue;
          const sa = i * 2.39996, sr = s * Math.sqrt(i + .5), x0 = g.gx + Math.cos(sa) * sr, y0 = gy + Math.sin(sa) * sr; // место в кучке: подсолнух
          const sx = g.gx + Math.cos(a) * far, sy = gy + Math.sin(a) * far, e = 1 - (1 - k) * (1 - k), x = sx + (x0 - sx) * e, y = sy + (y0 - sy) * e;
          if (k >= 1) { got++; if (t < ai + .35) glow(x0, y0, r * 4 + 6, cs, .6 * (1 - (t - ai) / .35)); }
          had(x, y, r, g.kind, (.3 + .7 * k) * hush(x, y), t * .8 + i);
        }
        say(`${g.kind === 'p' ? 'p⁺' : 'n⁰'} ${N ? Math.round(all * got / N) : all}`, g.gx, gy + Rm + 26, 16, cs, .9 * smooth(0, 1, t));
      }
    } else if (F.fx === 'fuse') {
      // «Дальше: Ядра» (автор 05.12): свет (волнистые штрихи) тускнеет; протон и нейтрон сходятся, слипаются со вспышкой и дрожат
      // вместе, свет их больше не разбивает; ещё LORE_FUSE_N пар поменьше по краям, каждая в своё время
      const end = Math.max(3, F.end * .75), cool = smooth(0, end * .7, t);
      for (let i = 0; i < LORE_FUSE_G; i++) {
        const y = rnd() * H, v = 60 + rnd() * 90, x = ((rnd() * (W + 80) + t * v) % (W + 80)) - 40, ph = rnd() * 6;
        c.globalAlpha = .35 * (1 - .7 * cool) * hush(x, y) * fade; c.strokeStyle = '#ffe9a8'; c.lineWidth = 1.2; c.beginPath();
        for (let j = 0; j <= 8; j++) { const xx = x - j * 3, yy = y + Math.sin(j * 1.3 + ph + t * 8) * 3; if (j) c.lineTo(xx, yy); else c.moveTo(xx, yy); }
        c.stroke();
      }
      const pair = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r, /** @type {number} */ tc, /** @type {number} */ d0, /** @type {boolean} */ lab) => {
        const k = smooth(.3, tc, t), gap = d0 + (r * .75 - d0) * k, stuck = t >= tc, wob = stuck ? Math.sin(t * 5) * r * .06 : 0, h = hush(x, y);
        if (stuck) { glow(x, y, r * 3, 'rgba(255,210,122,.8)', .35 * h); if (t < tc + .6) glow(x, y, r * (2 + 5 * (t - tc)), '#ffffff', .9 * (1 - (t - tc) / .6) * h); }
        had(x - gap + wob, y, r, 'p', h, t * .8); had(x + gap - wob, y, r, 'n', h, -t * .8);
        if (lab) { say('p⁺', x - gap, y - r - 8, 13, `rgb(${LORE_NPC.p})`, .9 * h); say('n⁰', x + gap, y - r - 8, 13, `rgb(${LORE_NPC.n})`, .9 * h); }
      };
      pair(cx, H * .76, Math.max(10, Math.min(20, M * .016)), end * .55, W * .3, true);
      for (let i = 0; i < LORE_FUSE_N; i++) { // по краям: сверху, слева, справа (полосу снизу держит главная пара)
        const side = rnd(), u0 = rnd(), r1 = rnd(), tc = end * (.35 + .55 * rnd()), d0 = 40 + 30 * rnd(), [x, y] = edge(side < .5 ? side * .6 : .6 + (side - .5) * .8, u0, r1);
        pair(x, y, Math.max(6, M * .007), tc, d0, false);
      }
    } else if (F.fx === 'ndecay') {
      // «Почему надо спешить» (автор 05.12): LORE_ND_N нейтронов по краям; каждый в своё время дрожит, вспыхивает и становится
      // протоном, электрон e⁻ улетает голубой точкой со следом, антинейтрино полым колечком, след пунктиром
      const end = Math.max(3, F.end * .85), show = smooth(0, 1, t), r = Math.max(8, Math.min(14, M * .011));
      for (let i = 0; i < LORE_ND_N; i++) {
        const side = rnd(), u0 = rnd(), r1 = rnd(), td = 1 + (end - 1) * rnd(), a0 = rnd() * 6.283, da = 2 + rnd() * 1.2, rot = rnd() * 6.283 + t * .8;
        const [x, y] = edge(side, u0, r1), h = hush(x, y) * show, gone = t >= td, sh = smooth(td - 1.5, td, t), q = gone ? 0 : Math.sin(t * (12 + 20 * sh) + i) * 1.5 * sh;
        if (gone) {
          const d = smooth(td, td + 1.2, t) * 70, tr = .5 * (1 - smooth(td + 1, td + 3, t)) * h, pa = (1 - smooth(td + 1, td + 2, t)) * h;
          if (t < td + .5) glow(x, y, r * (2 + 5 * (t - td)), '#ffffff', .9 * (1 - (t - td) / .5) * h);
          const ex = x + Math.cos(a0) * d, ey = y + Math.sin(a0) * d, vx = x + Math.cos(a0 + da) * d * 1.3, vy = y + Math.sin(a0 + da) * d * 1.3;
          c.globalAlpha = tr * fade; c.strokeStyle = '#8fd0ff'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); c.stroke();
          c.setLineDash([3, 4]); c.strokeStyle = '#c9a0ff'; c.beginPath(); c.moveTo(x, y); c.lineTo(vx, vy); c.stroke(); c.setLineDash([]);
          dot(ex, ey, 2.6, '#8fd0ff', pa); say('e⁻', ex, ey - 7, 11, '#8fd0ff', .8 * pa);
          c.globalAlpha = Math.max(0, pa) * fade; c.beginPath(); c.arc(vx, vy, 2.4, 0, 6.283); c.stroke();
        }
        had(x + q, y, r, gone ? 'p' : 'n', h, rot);
        say(gone ? 'p⁺' : 'n⁰', x, y - r - 7, 12, `rgb(${LORE_NPC[gone ? 'p' : 'n']})`, .85 * h);
      }
    } else if (F.fx !== 'void') for (let i = 0; i < 120; i++) dot((rnd() * W + t * (4 + rnd() * 8)) % W, rnd() * H, .6 + rnd(), '#c8d2f0', .1 + .3 * rnd()); // drift — медленные звёзды
    c.globalAlpha = 1;
  },
};

// облик театра: притушенный мир, холст фона, шапка серии, кадр по центру; строки проявляются, как в пустоте
{
  const s = document.createElement('style'), hd = document.head;
  // строки — как у пустоты «Частиц» (drawVoid): 18 px (узкий экран 15), светлые [215, 222, 240], итог — золотом [255, 226, 160]
  s.textContent = '#lore{position:fixed;inset:0;z-index:29;display:none;background:#01020ad9;opacity:0;transition:opacity .9s;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none}' +
    '#lore.on{opacity:1}#lore canvas{position:absolute;inset:0;width:100%;height:100%}' +
    '#lore .lhd{position:absolute;top:max(22px,env(safe-area-inset-top));left:0;right:0;text-align:center;color:#8fa0c8;font:700 12px system-ui,sans-serif;letter-spacing:.28em;text-transform:uppercase}' +
    '#lore .ldots{display:flex;gap:7px;justify-content:center;margin-top:9px}#lore .ldots i{width:6px;height:6px;border-radius:50%;background:#ffffff26}#lore .ldots i.was{background:#ffd27a88}#lore .ldots i.on{background:#ffd27a;box-shadow:0 0 8px #ffd27a}' +
    '#lore .lfr{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);width:min(640px,calc(100vw - 32px));text-align:center;transition:opacity 1.1s}' +
    '#lore .lfr.out{opacity:0}' +
    '#lore .lt{font:700 12px system-ui,sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#aab4d0;margin-bottom:22px;opacity:0;transition:opacity 1s}#lore .lt span{color:#8fd0ff}' +
    '#lore .lfr.in .lt{opacity:.85}' +
    '#lore .ln{font:500 18px/1.35 system-ui,sans-serif;color:rgb(215,222,240);margin:0 0 12px;opacity:0;transition:opacity 1s ease-out}' +
    '#lore .ln.gold{color:rgb(255,226,160);font-weight:700;margin-top:26px}' +
    '#lore .ln.on{opacity:1}#lore .ln b{color:rgb(255,226,160);font-weight:700}' +
    '@media (max-width:519px){#lore .ln{font-size:15px}}' +
    '#lore .lx{position:absolute;top:max(14px,env(safe-area-inset-top));right:max(14px,env(safe-area-inset-right));width:42px;height:42px;border-radius:50%;border:1px solid #ffffff40;background:#04060ccc;color:#c8d2f0;font:700 18px/1 system-ui,sans-serif;cursor:pointer;opacity:.7}' +
    '#lore .lx:hover{opacity:1;border-color:#ffd27a;color:#ffd27a}';
  if (hd && typeof hd.appendChild === 'function') hd.appendChild(s);
  const el = document.createElement('div'); el.id = 'lore';
  el.innerHTML = '<canvas></canvas><div class="lhd"></div><div class="lfr"></div><button class="lx" title="пропустить">✕</button>';
  if (document.body && typeof document.body.appendChild === 'function') document.body.appendChild(el);
  // меню: «История Вселенной» — после «Законов Вселенной»
  const gl = document.getElementById('gm-laws');
  if (gl && typeof gl.insertAdjacentHTML === 'function') gl.insertAdjacentHTML('afterend', '<button id="gm-lore">История Вселенной</button>');
  const gb = document.getElementById('gm-lore');
  if (gb) gb.onclick = e => { e.stopPropagation(); Menu.close(); Lore.story(); };
}
