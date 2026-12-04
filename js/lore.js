"use strict";
// Лор игры (автор 04.12: «начиная от жестов и заканчивая последним этапом начать прописывать лор игры… каждый этап большой
// завершаем такой же серией, очень важно чтобы игрок понял что произошло, что он сделал и что будет дальше и почему»).
// Правда текстов — design/0_lore.md: правишь строку здесь — перепиши и там.
// Серия — одна пауза Cine с кадрами внутри: «Дальше ›» и «‹ Назад» листают, ✕ закрывает всю серию (урок 101), кнопка
// последнего кадра (.cx.go) закрывает тоже. Пролог — один раз за жизнь имени (Known 'lore:prolog') перед пустотой «Частиц»;
// серия итога — в advance() и endGame() (main.js) до перехода; повтор — меню → «История Вселенной».

/** @typedef {{ k: string, t: string, p: string | ((d: any) => string) }} LoreFrame */
/** n и слово по-русски: loreN(3, ['кварк', 'кварка', 'кварков']) → «3 кварка» @param {number} n @param {string[]} f */
const loreN = (n, f) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? f[0] : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? f[1] : f[2]}`;
/** значение или запасное, если уровень устроен иначе (или его поле сменили) @param {() => any} fn @param {any} dflt */
const loreGet = (fn, dflt) => { try { const v = fn(); return v == null || (typeof v === 'number' && !isFinite(v)) ? dflt : v; } catch (e) { return dflt; } };
// подписи кадров: что случилось · что сделал ты · что дальше · почему
const LK = { what: 'что случилось', you: 'что сделал ты', next: 'что дальше', why: 'почему' };
// неудача — честно, без упрёка: время необратимо
const loreFail = (/** @type {any} */ d) => d.failed ? ' Цель уровня не взята, но время не ждёт: Вселенная идёт дальше с тем, что есть.' : '';

// Пролог: до школы жестов и пустоты «Частиц» (её строки «Ничего нет…» идут сразу после — пролог их не повторяет)
/** @type {LoreFrame[]} */
const LORE_PROLOG = [
  { k: '', t: 'До начала', p: 'Нет вещества, нет света, нет даже места, где им быть.\nЧто было до этого, науке пока неизвестно.' },
  { k: '', t: 'Дрожь', p: 'Квантовая пустота не бывает совсем тихой: поля в ней всё время дрожат.\nПо одной из гипотез, с такой дрожи всё и началось.' },
  { k: '', t: 'Инфляция', p: 'За 10⁻³² с пространство раздулось больше чем в 10²⁶ раз.\nПесчинка за это время стала бы больше Галактики.' },
  { k: '', t: 'Зёрна галактик', p: 'Инфляция растянула и дрожь.\nГде поле было чуть гуще, много позже соберутся звёзды и галактики.' },
  { k: '', t: 'Разогрев', p: 'Инфляция кончилась. Мир пуст и холоден, а вся энергия спит в одном поле.\nРаскачаешь его, и родится первый свет.' },
];

// Серии итога: ключ уровня → кадры. Первый кадр — всегда строка без чисел игрока (его повторяет «История Вселенной»);
// p-функция получает d = { st, h, failed }: st — сам уровень, h — снимок наследства heirOf (main.js). Пустая строка — кадр пропущен
/** @type {Record<string, LoreFrame[]>} */
const LORE_END = {
  particles: [
    { k: LK.what, t: 'Первая микросекунда', p: 'Вселенная остыла до двух триллионов градусов.\nПоле Хиггса дало массу кваркам, лептонам, W и Z. Тяжёлые частицы распались на лёгкие.' },
    { k: LK.what, t: 'Вещество победило', p: 'Вещество и антивещество сгорали парами в свет.\nВещества было больше всего на одну частицу из миллиарда: из этого остатка сделано всё.' },
    { k: LK.you, t: 'Твой вклад', p: d => {
      const T0 = loreGet(() => Math.round(d.st.heatRes.T0), 0), q = loreGet(() => d.h.handoff.length, 0), e = loreGet(() => d.st.eRes, 0);
      return (T0 ? `Ты разогрел Вселенную до ${T0} ГэВ. ` : '') + (q ? `Ты сберёг ${loreN(q, ['кварк', 'кварка', 'кварков'])}: они уйдут дальше с тех же мест.` : 'Твоих кварков не уцелело: дальше пойдут кварки Вселенной.') +
        (e ? `\nУровня «Атомы» ждут твои холодные электроны: ${e}.` : '') + loreFail(d);
    } },
    { k: LK.next, t: 'Дальше: Адроны', p: 'Кварк не бывает один: чем дальше его тянешь, тем крепче его тянет назад.\nОстынет ещё чуть, и уцелеют только белые тройки: протоны и нейтроны.' },
  ],
  quarks: [
    { k: LK.what, t: 'Кварки заперты', p: 'Кварковый суп застыл. Каждый кварк теперь внутри белой частицы:\nпротона, нейтрона или пиона. Пионы скоро распались.' },
    { k: LK.you, t: 'Твой вклад', p: d => {
      const np = loreGet(() => d.st.np(), null); if (!np) return loreFail(d).trim();
      const own = loreGet(() => d.st.st.own, 0);
      return `Ты собрал ${loreN(np.p, ['протон', 'протона', 'протонов'])} и ${loreN(np.n, ['нейтрон', 'нейтрона', 'нейтронов'])}.` +
        (own ? `\n${loreN(own, ['твой кварк', 'твоих кварка', 'твоих кварков'])} из «Частиц» теперь внутри них.` : '') + loreFail(d);
    } },
    { k: LK.next, t: 'Дальше: Ядра', p: 'Прошли секунды, потом минуты. Свет остыл и больше не разбивает пару протон и нейтрон:\nона держится и растёт в ядро.' },
    { k: LK.why, t: 'Почему надо спешить', p: 'Свободный нейтрон живёт в среднем около 15 минут.\nНе попал в ядро, и он распадается на протон, электрон и антинейтрино.' },
  ],
  nuclei: [
    { k: LK.what, t: 'Первые минуты', p: 'За несколько минут четверть всего вещества стала гелием.\nОстальное осталось водородом, с крошкой дейтерия и лития.' },
    { k: LK.you, t: 'Твой вклад', p: d => {
      const path = loreGet(() => (d.st.tally().rows.find((/** @type {any[]} */ r) => r[0] === 'твой путь') || [])[1], ''), Y = loreGet(() => Math.round(d.st.Y() * 100), 0);
      return (path ? `Твой путь: ${path}.` : '') + (Y ? `\nГелия во Вселенной: ${Y} %.` : '') + loreFail(d);
    } },
    { k: LK.why, t: 'Почему не дальше гелия', p: 'Устойчивых ядер из 5 и из 8 частиц не бывает.\nА Вселенная уже слишком холодная и редкая, чтобы перепрыгнуть эту яму.' },
    { k: LK.what, t: '380 000 лет', p: 'Ядра поймали электроны и стали атомами.\nСвет впервые полетел свободно: он виден и сегодня, это реликтовое излучение.' },
    { k: LK.next, t: 'Дальше: Звёзды', p: 'Сто миллионов лет темно. Гравитация стягивает газ в облака, и в самом плотном загорится звезда.\nВ её жаре выйдет то, чего не дали первые минуты.' },
  ],
  stars: [
    { k: LK.what, t: 'Звезда отгорела', p: 'В недрах звезды водород сгорал в гелий, гелий в углерод и кислород.\nТопливо кончилось, ядро рухнуло, и звезда взорвалась сверхновой.' },
    { k: LK.you, t: 'Твой вклад', p: d => {
      const L = /** @type {[string, string][]} */ ([['6,6', 'углерод'], ['8,8', 'кислород'], ['7,7', 'азот'], ['15,16', 'фосфор'], ['16,16', 'сера']]);
      const got = L.map(([k, n]) => [n, loreGet(() => d.st.cnt(k), 0)]).filter(([, c]) => c > 0).map(([n, c]) => `${n} ${c}`);
      return (got.length ? `Ты выковал: ${got.join(', ')}. Взрыв разнёс их по облаку газа.` : 'Твоя звезда не успела выковать нужных ядер: их принесёт пыль соседних сверхновых, позже и реже.') + loreFail(d);
    } },
    { k: LK.why, t: 'Это и про тебя', p: 'Почти весь углерод, азот и кислород твоего тела\nкогда-то выковали звёзды.' },
    { k: LK.next, t: 'Дальше: Атомы', p: 'Облако сверхновой расширяется и остывает. Голые ядра ловят электроны и становятся атомами.\nМолекулы сложатся только из целых атомов.' },
  ],
  atoms: [
    { k: LK.what, t: 'Газ погас', p: 'Ионы оделись электронами, и свечение погасло.\nТуманность стала холодным облаком атомов и пыли.' },
    { k: LK.you, t: 'Твой вклад', p: d => {
      const a = loreGet(() => d.st.aEnd || d.st.atomsN(), null);
      return (a ? `Ты одел ${loreN(a[0], ['атом', 'атома', 'атомов'])} из ${a[1]}. С ними к молекулам уйдут ядра твоей звезды.` : '') + loreFail(d);
    } },
    { k: LK.next, t: 'Дальше: Молекулы', p: 'Атомы сцепляются внешними электронами, у каждого свои свободные места.\nВ горячем газе связь сразу рвётся, в холодном облаке она держится.' },
    { k: LK.why, t: 'Почему здесь', p: 'Облако медленно сжимается к новой звезде.\nПока оно холодное, в нём варятся вода, аммиак, метанол и другие молекулы.' },
  ],
  molecules: [
    { k: LK.what, t: 'Новая звезда', p: 'Облако сжалось, и в его центре зажглась звезда.\nИз остатков вокруг слиплись планеты, и твои молекулы попали на одну из них.' },
    { k: LK.you, t: 'Твой вклад', p: d => {
      const f = loreGet(() => d.st.found.length, 0), s = loreGet(() => d.h.soupList.length, 0);
      return (f ? `Ты открыл ${loreN(f, ['соединение', 'соединения', 'соединений'])}` + (s ? ` и сварил бульон из ${loreN(s, ['молекулы', 'молекул', 'молекул'])}.` : '.') : '') + loreFail(d);
    } },
    { k: LK.next, t: 'Дальше: Органика', p: 'На молодой планете есть вода, тепло и свет. В луже на берегу молекулы встречаются снова и снова\nи собираются в нуклеотиды: сахар, фосфат и основание.' },
    { k: LK.why, t: 'Честно о версии', p: 'Как именно это было на Земле, учёные ещё спорят.\nТёплая лужа на берегу: одна из главных гипотез.' },
  ],
  organics: [
    { k: LK.what, t: 'Бульон застыл', p: 'Лужа высохла и застыла. Что успело собраться, то и осталось.\nПравило игры: засуха длится минуту. В природе лужи сохли и наполнялись годами.' },
    { k: LK.you, t: 'Твой вклад', p: d => {
      const n = loreGet(() => d.h.frozen.done, 0);
      return (n ? `Ты собрал ${loreN(n, ['нуклеотид', 'нуклеотида', 'нуклеотидов'])}. Из них сложатся первые цепочки.` : 'Нуклеотидов почти нет: цепочки сложит то, что принесёт лужа.') + loreFail(d);
    } },
    { k: LK.next, t: 'Дальше: Мир РНК', p: 'Нуклеотиды сцепляются в цепочки. К цепочке липнут пары: A к U, G к C,\nи рядом вырастает её копия.' },
    { k: LK.why, t: 'Почему это главное', p: 'РНК умеет и хранить запись, и ускорять реакции.\nЧто копирует себя, то размножается: отсюда начинается эволюция жизни.' },
  ],
  rna: [
    { k: LK.what, t: 'Первая копия', p: 'Цепочка копировала себя: одна, две, четыре, восемь.\nКопии с ошибками разные, и лучшие копировщики вытесняют остальных.' },
    { k: LK.you, t: 'Твой вклад', p: d => {
      const k = loreGet(() => d.st.kin(), null), g = loreGet(() => O_GOAL, 8), c = loreGet(() => d.st.st.split, 0);
      return (k != null ? `Твоего рода ${k} из ${g}` + (c ? `, копий ${c}.` : '.') : '') + loreFail(d);
    } },
    { k: LK.what, t: 'Весь путь', p: 'От пустоты и первого света до цепочки, которая копирует себя,\nпрошло около десяти миллиардов лет. Каждый шаг этого пути сделал ты.' },
    { k: LK.next, t: 'Дальше: Протоклетки', p: 'Цепочкам нужен дом: пузырёк с жирной оболочкой. В нём копии держатся вместе.\nЭтого уровня в игре ещё нет.' },
  ],
};

const Lore = {
  off: false, // тесты (harness: lore = false) — без серий: они держали бы ленты и стоп-кадры остальных тестов
  n: 0,
  /** @type {Record<number, { head: string, fr: { k: string, t: string, p: string }[], go: string, i: number, at: number }>} */ sets: {},
  // пролог: один раз за жизнь имени, перед пустотой «Частиц» (main.js: startRun, забег с первого уровня)
  prolog() {
    if (this.off || Known.has('lore:prolog')) return;
    Known.add('lore:prolog'); Tel.ev('lore', { k: 'prolog' });
    this.show('Пролог', LORE_PROLOG, 'Начать');
  },
  // серия итога уровня st — до перехода (advance) и до экрана конца (endGame)
  /** @param {any} st */
  end(st) {
    const i = STAGES.indexOf(st), L = LORE_END[st && st.key];
    if (this.off || i < 0 || !L) return;
    const d = { st, h: loreGet(() => heirOf(st), {}), failed: !!st.failed }, last = i >= STAGES.length - 1;
    this.show(`Итог уровня ${i + 1} · ${LADDER[i]}`, L.map(f => ({ k: f.k, t: f.t, p: typeof f.p === 'function' ? loreGet(() => /** @type {Function} */ (f.p)(d), '') : f.p })),
      last ? 'К итогам' : `К уровню «${LADDER[i + 1]}»`);
    Tel.ev('lore', { k: st.key });
  },
  // меню → «История Вселенной»: пролог и «что случилось» каждого пройденного уровня
  story() {
    /** @type {LoreFrame[]} */
    const fr = [...LORE_PROLOG];
    for (let i = 0; i < Math.min(G.stageI, STAGES.length); i++) { const L = LORE_END[STAGES[i].key]; if (L) fr.push({ ...L[0], k: `уровень ${i + 1} · ${LADDER[i]}` }); }
    this.show('История Вселенной', fr, 'Вернуться в игру');
  },
  /** @param {string} head @param {LoreFrame[]} fr @param {string} go */
  show(head, fr, go) {
    const list = fr.filter(f => typeof f.p === 'string' && f.p).map(f => ({ k: f.k, t: f.t, p: /** @type {string} */ (f.p) }));
    if (!list.length) return;
    const id = ++this.n; this.sets[id] = { head, fr: list, go, i: 0, at: 0 };
    Cine.show(`<div class="lore" data-id="${id}">${this.html(id)}</div>`, 6);
  },
  /** кадр серии: шапка, точки кадров, подпись, заголовок, текст, кнопки @param {number} id */
  html(id) {
    const S = this.sets[id], f = S.fr[S.i], n = S.fr.length, last = S.i >= n - 1;
    const dots = n > 1 ? `<div class="chn">${S.fr.map((_, j) => `<i class="${j < S.i ? 'was' : j === S.i ? 'on' : ''}">${j + 1}</i>`).join('')}</div>` : '';
    return `<div class="ck">${S.head}</div>${dots}<div class="lf">${f.k ? `<div class="lk">${f.k}</div>` : ''}<div class="cn">${f.t}</div><div class="cp">${f.p.replace(/\n/g, '<br>')}</div></div>` +
      `<div class="lnav">${S.i ? '<button class="lnx bk" data-d="-1">‹ Назад</button>' : ''}${last ? `<button class="cx go">${S.go}</button>` : '<button class="lnx" data-d="1">Дальше ›</button>'}</div>`;
  },
  // листать: d = +1 / −1; id — серия (по умолчанию та, что на экране)
  /** @param {number} d @param {number} [id] */
  page(d, id) {
    const el = /** @type {HTMLElement | null} */ (document.querySelector('#cinein .lore'));
    const k = id || (el ? +(el.dataset.id || 0) : this.n), S = this.sets[k]; if (!S) return;
    const now = performance.now(); if (now - S.at < 300) return; // двойной клик не перелистывает два кадра
    S.at = now; S.i = Math.max(0, Math.min(S.fr.length - 1, S.i + d));
    if (el) el.innerHTML = this.html(k);
  },
  /** серия на экране или ждёт в очереди лент */
  busy() { return (Cine.on && byId('cinein').innerHTML.includes('class="lore"')) || Cine.q.some(it => it.html.includes('class="lore"')); },
  /** fn — когда серий не осталось (экран конца игры встаёт после серии последнего уровня) @param {() => void} fn */
  wait(fn) { const go = () => { if (this.busy()) setTimeout(go, 300); else fn(); }; go(); },
};

// облик серии: кнопки листания (не .cx: крестик и .cx.go закрывают ленту), подпись кадра, плавный вход кадра
{
  const s = document.createElement('style'), hd = document.head;
  s.textContent = '#cine .lore .lf{min-height:120px;animation:loreIn .35s ease-out}@keyframes loreIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}' +
    '#cine .lore .lk{font-size:13px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#8fd0ff;margin-top:2px}' +
    '#cine .lnav{display:flex;justify-content:center;align-items:center;gap:12px;margin-top:14px}#cine .lnav .cx.go{margin-top:0}' +
    '#cine .lnx{padding:10px 26px;border-radius:999px;border:2px solid #ffd27a;background:#04060ce6;color:#ffd27a;font:800 18px/1.1 system-ui,sans-serif;cursor:pointer}' +
    '#cine .lnx:hover{background:#ffd27a;color:#04060c}#cine .lnx.bk{padding:10px 16px;opacity:.75;border-color:#ffd27a88}';
  if (hd && typeof hd.appendChild === 'function') hd.appendChild(s);
  const ce = document.getElementById('cine');
  if (ce && typeof ce.addEventListener === 'function') ce.addEventListener('click', e => {
    const b = /** @type {HTMLElement} */ (e.target).closest && /** @type {HTMLElement | null} */ (/** @type {HTMLElement} */ (e.target).closest('.lnx'));
    if (b) Lore.page(+(b.dataset.d || 1));
  });
  // меню: «История Вселенной» — после «Законов Вселенной»
  const gl = document.getElementById('gm-laws');
  if (gl && typeof gl.insertAdjacentHTML === 'function') gl.insertAdjacentHTML('afterend', '<button id="gm-lore">История Вселенной</button>');
  const gb = document.getElementById('gm-lore');
  if (gb) gb.onclick = e => { e.stopPropagation(); Menu.close(); Lore.story(); };
}
