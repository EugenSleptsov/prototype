"use strict";
/* Кодекс открытий.
   - known: что игрок видел хоть раз в любом забеге (хранится в браузере).
   - run:   что открыто в ЭТОМ забеге. Только открытое в забеге Вселенная умеет рождать сама.
   Открыть = увидеть своими глазами: событие должно случиться внутри круга детектора. */
// Поколения открываются по порядку: тяжёлое поколение — «та же» частица, только тяжелее, и родиться ей
// можно, лишь когда открыто лёгкое. μ — после e, τ — после μ; c и s — после u и d; t и b — после c и s.
/** @type {Record<string, string[]>} */
const GEN_PREV = { mu: ['e'], ta: ['mu'], c: ['u', 'd'], s: ['u', 'd'], t: ['c', 's'], b: ['c', 's'] };
const GEN_N = ['', 'I', 'II', 'III'], GEN_SP = [[], ['u', 'd', 'e'], ['c', 's', 'mu'], ['t', 'b', 'ta']];
// текущее поколение — первое, где открыто ещё не всё (нейтрино не в счёт)
const genCur = () => { for (let g = 1; g <= 3; g++) if (!GEN_SP[g].every(k => Codex.has(k))) return g; return 4; };
const genOpen = sp => (GEN_PREV[sp] || []).every(k => Codex.has(k));
const genNeed = sp => (GEN_PREV[sp] || []).filter(k => !Codex.has(k));
const Codex = {
  known: new Set(), run: new Set(), dirty: true,
  /** что Вселенная рождает сама (исследовано); заводит уровень частиц */
  auto: /** @type {Set<string>} */ (new Set()),
  load() {
    try { const s = JSON.parse(localStorage.getItem(Who.key('protoCodex')) || '[]'); this.known = new Set(s); } catch (e) { this.known = new Set(); }
  },
  save() { try { localStorage.setItem(Who.key('protoCodex'), JSON.stringify([...this.known])); } catch (e) { } },
  has(k) { return this.run.has(k); },
  // Возвращает 'new' (впервые вообще), 'run' (впервые в этом забеге) или false.
  // rx — как родилась: { l: [[символ, вид]], r: [[символ, вид]], k: сила удара } — сцена открытия покажет схему
  see(k, rx) {
    if (this.run.has(k)) return false;
    this.run.add(k); this.dirty = true;
    const first = !this.known.has(k);
    if (first) { this.known.add(k); this.save(); }
    Sfx.play('fresh');
    // открылось следующее поколение — сказать на той же карточке, кто теперь может родиться
    const nx = Object.keys(GEN_PREV).filter(sp => GEN_PREV[sp].includes(k) && !this.run.has(sp) && genOpen(sp));
    const then = G.stage && G.stage.seeNext ? G.stage.seeNext(k) : ''; // уровень подсказывает, что дальше
    // не встречал ни разу — не называть: что родится, игрок узнаёт сам (автор 05.12, урок 242)
    const nxT = nx.every(sp => this.known.has(sp)) ? `теперь в столкновениях могут рождаться ${nx.map(sp => SM[sp].sym).join(' и ')}.` : 'попробуй удары посильнее, и в них родятся новые частицы.';
    showCard(k, first, nx.length ? `Открыто ${GEN_N[SM[nx[0]].gen]} поколение: ${nxT}` : then || '', rx);

    return first ? 'new' : 'run';
  },
  // Сетка Стандартной модели: три поколения материи + бозоны
  LAYOUT: [['u', 'c', 't', 'g', 'H'], ['d', 's', 'b', 'ph', ''], ['e', 'mu', 'ta', 'Z', ''], ['ne', 'nm', 'nt', 'W', '']],
  // всё, что открыто кроме частиц (ядра, атомы, молекулы): ключи 'n:Z,N', 'a:Z', 'm:формула'
  note(k) {
    if (this.run.has(k)) return;
    this.run.add(k); this.dirty = true;
    if (!this.known.has(k)) { this.known.add(k); this.save(); }
  },
  st(k) { return this.run.has(k) ? 'on' : this.known.has(k) ? 'old' : 'off'; },
  // На экране — маленькая сетка (уровень частиц) или фишка «Кодекс» (дальше); клик — окно кодекса
  render(show) {
    const el = document.getElementById('codex');
    if (show === null) { el.style.display = 'none'; this.mode = 'none'; return; } // пока ничего не открыто — кодекса нет
    el.style.display = 'block'; el.classList.toggle('want', !!this.want && !this.isOpen); // ведут в кодекс — панель пульсирует
    const tb = document.getElementById('t-cx'); if (tb) tb.classList.toggle('want', !!this.want && !this.isOpen); // на телефоне — кнопка ⚛
    const mode = show ? 'grid' : 'chip';
    if (!this.dirty && this.mode === mode) return;
    this.dirty = false; this.mode = mode;
    el.className = mode + (this.want ? ' want' : '');
    if (!el.onclick) el.onclick = () => this.open();
    if (mode === 'chip') {
      el.innerHTML = '<b>Кодекс <i>C</i></b>';
      return;
    }
    let n = 0;
    const cells = this.LAYOUT.flat().map(k => {
      if (!k) return '<div></div>';
      const s = SM[k], lock = !this.run.has(k) && !genOpen(k), st = this.run.has(k) ? 'on' : lock ? 'lock' : this.known.has(k) ? 'old' : 'off';
      if (st === 'on') n++;
      const tip = lock ? `откроется после ${genNeed(k).map(x => SM[x].sym).join(' и ')}` : st === 'off' ? '?' : s.name;
      const br = (s.kind === 'lepton' || s.kind === 'nu') && G.stage && G.stage.lepDone ? ' br' : ''; // ветка лептонов завершена — золотом
      return `<div class="cx ${s.kind} ${st}${st === 'on' && this.auto && this.auto.has(k) ? ' auto' : ''}${br}${this.want === k ? ' want' : ''}" title="${tip}">${lock ? '·' : st === 'off' ? '?' : s.sym}</div>`;
    }).join('');
    const gc = genCur(), head = [1, 2, 3].map(g => `<div class="gh ${g < gc ? 'done' : g === gc ? 'cur' : ''}">${g < gc ? '✓' : GEN_N[g]}</div>`).join('') + '<div></div><div></div>';
    el.innerHTML = `<b>Кодекс · ${n}/17 <i>C</i></b><div class="cxg">${head}${cells}</div>`;
  },

  // ---------- окно кодекса ----------
  isOpen: false, tab: 'sm', sel: null,
  /** @type {string | null} — уровень ведёт игрока: выбрать в кодексе эту частицу (золотая клетка) */ want: null,
  open(tab) {
    if (this.isOpen) return;
    if (G.stage && G.stage.sling && mouse.down) mouse.cancel = true; // посреди зажатия — отмена, а не бросок («Звёзды» №5)
    this.isOpen = true; this.wasPaused = G.paused; G.paused = true; mouse.down = false; Tel.ev('codex');
    this.tab = this.want ? 'sm' : tab || (G.stage && CX_TAB_OF[G.stage.key]) || 'sm'; this.sel = null;
    const m = document.getElementById('cxm');
    if (!m.onclick) m.onclick = e => {
      if (e.target === m || e.target.id === 'cxx') return this.close();
      const t = e.target.closest('[data-tab]'); if (t) { this.tab = t.dataset.tab; this.sel = null; return this.draw(); }
      const c = e.target.closest('[data-k]'); if (c) { this.sel = c.dataset.k; this.draw(); }
    };
    m.style.display = 'flex';
    this.draw();
  },
  close() {
    if (!this.isOpen) return;
    this.isOpen = false; G.paused = !!this.wasPaused;
    document.getElementById('cxm').style.display = 'none';
  },
  toggle() { if (this.isOpen) this.close(); else this.open(); },
  draw() {
    const T = CX[this.tab], items = T.items(), real = items.filter(it => !it.gap), on = real.filter(it => it.st === 'on').length, ever = real.filter(it => it.st !== 'off').length;
    document.getElementById('cxtabs').innerHTML = Object.keys(CX).map(k => {
      const its = CX[k].items().filter(it => !it.gap), got = its.filter(it => it.st !== 'off').length;
      return `<button data-tab="${k}" class="${k === this.tab ? 'on' : ''}">${CX[k].n} <span>${got}/${its.length}</span></button>`;
    }).join('');
    document.getElementById('cxt').textContent = `${T.title} · ${on}/${real.length}${ever > on ? ` (за все забеги ${ever})` : ''}`;
    const grid = document.getElementById('cxgrid');
    grid.style.gridTemplateColumns = `repeat(${T.cols}, minmax(0,1fr))`;
    grid.innerHTML = (T.head ? T.head() : '') + items.map(it => it.gap ? '<div></div>' :
      `<button data-k="${it.k}" class="cc ${it.cls || ''} ${it.st}${this.sel === it.k ? ' sel' : ''}${this.want === it.k && this.tab === 'sm' ? ' want' : ''}"><b>${it.st === 'off' ? '?' : it.sym}</b><small>${it.st === 'off' ? (it.hint || '') : it.sub || ''}</small></button>`).join('');
    const it = items.find(x => x.k === this.sel), w = this.want && this.tab === 'sm' ? this.want : null;
    // клетка, к которой вели: сверху — «как создать» и рецепт словами уровня, а не «Ещё не открыто» (урок 283)
    const guide = it && it.k === w && G.stage.cxNote ? `<div class="ch"><span class="cb ${it.cls || ''}">${SM[w].sym}</span><div><b>${SM[w].name}: как создать</b><small>${it.kind || ''}</small></div></div><div class="cfx cgd">${G.stage.cxNote(w)}</div>` : '';
    document.getElementById('cxi').innerHTML = it ? (guide || this.card(it))
      : `<div class="ce">${w ? `<b class="cgd">Выбери ${SM[w].sym}: его клетка подсвечена золотом. В ней написано, как создать ${SM[w].sym} самому</b><br>` : ''}${T.empty}</div>`;
    if (it && it.k === w && G.stage.onCxPick) G.stage.onCxPick(w); // выбрал то, к чему вели
  },
  card(it) {
    if (it.st === 'off') return `<div class="ch"><span class="cb off">?</span><div><b>Ещё не открыто</b><small>${gestHtml(it.how || '')}${it.how || ''}</small></div></div>`;
    const rows = it.rows.filter(r => r[1] !== '' && r[1] != null).map(([a, b]) => `<div><span>${a}</span>${gestHtml(String(b))}${b}</div>`).join('');
    return `<div class="ch"><span class="cb ${it.cls || ''}">${it.sym}</span><div><b>${it.name}</b><small>${it.kind}${it.st === 'old' ? ' · в прошлых забегах' : ''}</small></div></div>` +
      cxLooks(it.k) + `<div class="cr">${rows}</div>` + (it.fact ? `<div class="cfx">${it.fact}</div>` : '');
  },
};
Codex.load();

// ---------- данные окна: вкладки ----------
const fmtMass = m => !m ? '0' : m >= 1 ? m.toFixed(1) + ' ГэВ' : m >= .001 ? (m * 1000).toFixed(1) + ' МэВ' : (m * 1e6).toFixed(0) + ' кэВ';
const fmtQ = q => Math.abs(q) < 1e-6 ? '0' : (q > 0 ? '+' : '−') + ({ '0.33': '⅓', '0.67': '⅔', '1.00': '1' })[Math.abs(q).toFixed(2)];
const SM_KIND = { quark: 'кварк', lepton: 'лептон', nu: 'нейтрино', boson: 'бозон' };
const SM_DEC = {
  t: 't → b + W⁺', b: 'b → c + e⁻ + ν̄e', c: 'c → s + e⁺ + νe', s: 's → u + e⁻ + ν̄e',
  mu: 'μ → e + ν̄e + νμ', ta: 'τ → μ + ν̄μ + ντ', W: 'W⁺ → ℓ⁺ + ν или u + d̄', Z: 'Z → частица + античастица',
  H: 'H → b + b̄ (чаще всего), τ τ̄, c c̄, γγ, gg',
};
const NUC_ORDER = ['1,0', '0,1', '1,1', '1,2', '2,1', '2,2', '4,4', '6,6', '6,7', '7,7', '8,8', '15,16', '16,16']; // фосфор и сера — тоже ядра звезды (REVIEW_NEON_6 тема Г, урок 128)
const NUC_UNST = { '0,1': 'распадается: n → p + e⁻ + ν̄e', '1,2': 'распадается в ³He', '4,4': 'сразу распадается на два ⁴He' };
const NUC_FACT = {
  '1,0': 'Это ядро водорода. Когда оно поймает электрон, получится атом водорода H.',
  '0,1': 'Нейтрон вне ядра живёт около 15 минут, а потом распадается.',
  '1,1': 'Дейтерий хрупкий: пока Вселенная горячая, свет разбивает его. Но без него не обойтись, потому что весь синтез ядер идёт через дейтерий.',
  '1,2': 'Тритий, сверхтяжёлый водород. Он радиоактивен и со временем распадается.',
  '2,1': 'Лёгкий гелий: два протона и один нейтрон.',
  '2,2': 'Очень прочное ядро. Гелий-4 составляет четверть массы обычного вещества.',
  '4,4': 'Бериллий-8 живёт лишь мгновения, но звезда успевает добавить к нему третье ядро гелия.',
  '6,6': 'Из трёх ядер гелия получается одно ядро углерода. Из углерода строится вся органика.',
  '6,7': 'Углерод-13 лежит на пути от углерода к азоту.',
  '7,7': 'Азот получается, когда углерод ловит два протона и один из них становится нейтроном. Азота больше всего в воздухе.',
  '8,8': 'Кислород получается из углерода и гелия. Это третий по количеству элемент во Вселенной.',
  '15,16': 'Фосфор рождается, когда в самой горячей глубине звезды сливаются два ядра кислорода. Он держит остов РНК и ДНК.',
  '16,16': 'Сера получается, когда фосфор ловит протон. Она есть почти в каждом белке.',
};
const ATOM_ORDER = [1, 2, 6, 7, 8, 15, 16];
const ATOM_INFO = {
  1: ['водород', 1, 'Водород состоит из протона и электрона. Это самый частый атом во Вселенной.'],
  2: ['гелий', 0, 'Два электрона заполняют оболочку гелия, поэтому он не образует связей.'],
  6: ['углерод', 4, 'Углерод образует четыре связи и строит из них цепи и кольца. На нём основана вся органика.'],
  7: ['азот', 3, 'Азот образует три связи. Без него нет белков и ДНК.'],
  8: ['кислород', 2, 'Кислород образует две связи. Он входит в воду, и без него нет ни дыхания, ни огня.'],
  15: ['фосфор', 5, 'Фосфор образует пять связей. Фосфат связывает буквы РНК в цепочку.'],
  16: ['сера', 2, 'Сера образует две связи, как кислород. Она входит в сероводород и в белки.'],
};
// неоткрытое — не пустое «собрать из атомов»: какие элементы и сколько атомов (не формула — её откроешь сам)
const molHow = (/** @type {{c: Record<string, number>, mb?: number, cc?: number, ring?: number}} */ c) => {
  const els = Object.keys(c.c), n = els.reduce((s, e) => s + c.c[e], 0), w = n % 10 >= 2 && n % 10 <= 4 && (n < 10 || n > 20) ? 'атома' : 'атомов';
  return `${els.length > 1 ? 'Нужны ' + els.slice(0, -1).join(', ') + ' и ' + els[els.length - 1] : 'Только ' + els[0]}, всего ${n} ${w}.` +
    (c.mb ? ` Нужна ${c.mb === 3 ? 'тройная' : 'двойная'} связь, поэтому бросай атом сильнее, до засечки на дуге.` : '') +
    (c.cc === undefined ? '' : c.cc ? ' Углероды связаны между собой.' : ' Углероды не связаны между собой, оба держатся за кислород.') + // изомеры C₂H₆O
    (c.ring ? ` Углероды замкнуты в кольцо из ${c.ring}. Чтобы замкнуть кольцо на экспериментальном столе, отпусти атом на другом атоме того же куска.` : ''); // урок 255
};
// строение по каркасу SK (chem.js): связи тяжёлых атомов — «–», «=», «≡»; водород — на остальных
/** @param {string} f */
const molSk = f => {
  const sk = typeof SK === 'undefined' ? null : SK[f]; if (!sk) return '';
  const [els, b] = sk, bs = ['', '–', '=', '≡'];
  return (b.length ? b.map(([i, j, o]) => els[i] + bs[o] + els[j]).join(', ') : els[0]) + (f.includes('H') ? '; водород на остальных связях' : '');
};
const MOL_FACT = {
  'H₂': 'Самая простая молекула: два водорода на общей паре электронов.',
  'H₂O': 'Угол 104,5° делает воду полярной, поэтому она растворяет соли, сахара и многое другое.',
  'NH₃': 'Аммиак: азот держит три водорода. Из него получаются аминокислоты.',
  'CH₄': 'Метан: углерод держит четыре водорода, и они стоят по углам тетраэдра.',
  'H₂O₂': 'Связь O–O в перекиси легко рвётся, поэтому перекись отбеливает.',
  'CH₃OH': 'Метанол, простейший спирт. Его нашли в межзвёздных облаках.',
  'C₂H₆': 'В этане углерод впервые связан с углеродом, а из таких связей строятся цепи.',
  'CH₃NH₂': 'Углерод и азот в одной молекуле. Это шаг к аминокислотам.',
  'N₂H₄': 'Гидразин со связью N–N. Его используют как ракетное топливо.',
  'NH₂OH': 'Азот и кислород в одной молекуле.',
  'C₂H₅OH': 'Этанол CH₃–CH₂–OH: углероды связаны между собой, на конце спиртовая группа.',
  'CH₃OCH₃': 'Диметиловый эфир CH₃–O–CH₃: состав тот же, что у этанола, но оба углерода держатся за кислород. Найден в межзвёздных облаках.',
  'O₂': 'Двойная связь O=O: кислород, которым дышат. В первичном бульоне его почти не было.',
  'N₂': 'Тройная связь N≡N одна из самых прочных, поэтому азот воздуха так неохотно вступает в реакции.',
  'CO₂': 'O=C=O: две двойные связи, поэтому молекула прямая. Из неё растения на свету делают сахар.',
  'H₂CO': 'Формальдегид, C=O: из него в первичном бульоне могли собираться сахара.',
  'HCN': 'Циановодород H–C≡N с тройной связью. Из него могли собираться азотистые основания РНК.',
  'C₂H₄': 'Этилен, C=C: двойная связь между углеродами.',
  'C₂H₂': 'Ацетилен: между углеродами тройная связь C≡C. Его нашли в межзвёздных облаках.',
  'HCONH₂': 'Формамид H–C(=O)–NH₂: углерод, азот и кислород в одной молекуле. Найден в межзвёздных облаках и кометах; при нагреве на минералах из него получаются азотистые основания.',
  'HPO₃': 'Метафосфорная кислота: фосфор с тремя кислородами. Из фосфата строится остов РНК, звено к звену.',
  'H₂S': 'Сероводород: сера держит два водорода, как кислород в воде. Пахнет тухлыми яйцами.',
  'NH₂CH₂COOH': 'Глицин NH₂–CH₂–COOH: простейшая аминокислота, аминогруппа и карбоксил на одном углероде. Найден в пыли кометы Чурюмова–Герасименко.',
  'C₆H₆': 'Бензол: шесть углеродов кольцом, у каждого один водород. Двойные связи через одну, а на деле электроны размазаны по всему кольцу поровну.',
  'C₆H₁₂': 'Циклогексан: шесть углеродов кольцом, все связи одинарные. Кольцо не плоское, оно изогнуто креслом.',
};
const HAD_ORDER = ['p', 'n', 'delta', 'meson', 'lam', 'sig', 'xi', 'omega', 'lamc', 'lamb', 'tetra', 'penta', 'hexa'];
const HAD_LIFE = { p: 'стабилен', n: 'в ядре стабилен', delta: 'мгновения → нуклон + пион', meson: 'π⁰ живёт миг, π± дольше',
  lam: 'миг → p⁺ + π⁻', sig: 'миг → нуклон + пион', xi: 'миг → Λ или Σ + пион', omega: 'миг → Λ + K⁻ или Ξ + пион', lamc: 'миг → Λ⁰ + π⁺', lamb: 'миг → Λc⁺ + π⁻', tetra: 'миг → два пиона', penta: 'миг → нуклон + пион', hexa: 'миг → два нуклона' };
const HAD_HOW = {
  p: 'Три кварка трёх цветов R·G·B дают белое: два u ● и один d ◆.', n: 'Три кварка трёх цветов R·G·B дают белое: один u ● и два d ◆.', delta: 'Три кварка трёх цветов, но одного аромата: ● ● ● или ◆ ◆ ◆.', meson: 'Глава «Антинить»: веди от кварка к полому антикварку того же цвета.',
  tetra: 'С законом «Экзотика» веди линию через два кварка и два антикварка тех же цветов.', penta: 'С законом «Экзотика» веди линию через четыре кварка и антикварк.', hexa: 'С законом «Экзотика» веди линию через шесть кварков, по два каждого цвета.',
  lam: 'Закон «Второе поколение» приводит на нить странные кварки ▲ s. Собери из них ● ◆ ▲.', sig: 'С законом «Второе поколение» собери ● ● ▲ или ◆ ◆ ▲.', xi: 'С законом «Второе поколение» собери ● ▲ ▲ или ◆ ▲ ▲.', omega: 'С законом «Второе поколение» собери ▲ ▲ ▲.',
  lamc: 'Закон «Второе поколение» даёт очарованный кварк ■ c. Собери ● ◆ ■.', lamb: 'Закон «Третье поколение» даёт прелестный кварк ⬢ b. Собери ● ◆ ⬢.',
};
const HAD_FACT = {
  p: 'Протон, ядро водорода. Он живёт дольше, чем существует Вселенная.',
  n: 'Нейтрон не несёт заряда. Свободный нейтрон живёт около 15 минут, а в ядре может жить вечно.',
  delta: 'Тяжелее протона на треть и распадается за 10⁻²³ с.',
  meson: 'Пионы держат протоны и нейтроны вместе в ядре. π± перезаряжают нуклон: π⁺ + n → p.',
  tetra: 'Два кварка и два антикварка. Первый такой адрон, X(3872), нашли в 2003 году.', penta: 'Четыре кварка и антикварк. Его увидели на Большом адронном коллайдере в 2015 году.', hexa: 'Шесть кварков вместе. В дейтроне, ядре тяжёлого водорода, тоже шесть кварков, но они разделены на два нуклона.',
  lam: 'Один из первых «странных» адронов: найден в космических лучах в 1950 году. Живёт 2,6·10⁻¹⁰ с, долго для адрона: распад слабый.',
  sig: 'Σ⁰ того же состава, что Λ, но иначе сложены спины. Σ⁰ распадается в Λ и фотон.',
  xi: 'Дважды странный адрон. Он распадается каскадом Ξ → Λ → нуклон, и на каждом шаге меняется один кварк.',
  omega: 'Предсказан по симметрии кварков (Гелл-Манн, 1962) и найден в 1964. После этого в кварки поверили.',
  lamc: 'Самый лёгкий очарованный барион: почти в два с половиной раза тяжелее протона, живёт 2·10⁻¹³ с.',
  lamb: 'Прелестный кварк в нём распадается в очарованный, а тот в странный: каскад b → c → s → u.',
};
const CX_TAB_OF = { particles: 'sm', quarks: 'h', nuclei: 'n', stars: 'n', atoms: 'a', molecules: 'm' };
// Условности игры — честно, в карточке частицы: кто кого рождает и порядок поколений
/** @param {string} k */
const smConv = k => {
  const lep = ['e', 'mu', 'ta'].includes(k), q = ['u', 'c', 't', 'd', 's', 'b'].includes(k);
  if (!lep && !q) return '';
  const who = lep ? ' В игре лептоны рождаются только из γ + γ, а в природе их рождает любое столкновение, где хватает энергии.'
    : ` В игре ${'uct'.includes(k) ? 'u, c, t рождаются из γ + g' : 'd, s, b рождаются из g + g'}, а в природе любое из этих столкновений рождает кварки любого аромата, если хватает энергии.`;
  return who + (SM[k].gen > 1 ? ' Поколения в игре открываются по порядку, а в горячей Вселенной все они рождались сразу.' : '');
};
// Рецепт частицы для кодекса (просьба 28.11: «в кодекс — рецепты»): из чего и с какой силой удара она рождается.
// full = false — сила не названа: у поколений II–III её игрок находит сам (ступень = поколение — это открытие)
/** @param {string} k @param {boolean} full */
function smRecipe(k, full) {
  if (typeof MATRIX === 'undefined') return '';
  if (k === 'ph') return 'раскачай поле рогаткой, и его затухающие колебания станут светом';
  if (k === 'g') return 'γ + γ · 4 ⚡, глюон вылетает третьей струёй';
  if (k === 'W') return 'γ + γ · 4 ⚡, после поля Хиггса';
  if (k === 'Z') return 'частица + античастица (зажми и отпусти, когда шкала в золотой полосе)';
  if (SM[k].kind === 'nu') return 'ударом не создать, нейтрино рождаются только при распадах';
  for (const kd in MATRIX) { const i = MATRIX[kd].indexOf(k); if (i >= 0) return `${PAIR_N[kd]} · ${full || (SM[k].gen ?? 0) < 2 ? zap(i + 1) : 'силу удара подбери'}${k === 'H' ? ', после поля Хиггса' : ''}`; }
  return '';
}
// Шпаргалка удара (второе ревью №15): пара квантов × ступень ⚡ — что рождается (матрица MATRIX уровня частиц).
// Только открытое в забеге, остальное — «?»; пока не открыт свет — шпаргалки нет.
function rxSheet() {
  if (typeof MATRIX === 'undefined' || !Codex.run.has('ph')) return '';
  const has = k => Codex.run.has(k);
  const cell = sp => sp === 'jets' ? (has('g') ? 'u ū g' : '?') + (has('W') ? ' · W⁺W⁻' : '')
    : sp === 'tg' ? (has('t') ? 't t̄ g' : '?') : has(sp) ? SM[sp].sym : '?';
  const head = '<span></span>' + MATRIX.phph.map((_, i) => `<span style="opacity:.6">${i + 1}⚡</span>`).join('');
  const rows = Object.keys(MATRIX).map(kd => `<span style="opacity:.6;text-align:left;white-space:nowrap">${PAIR_N[kd]}</span>` + MATRIX[kd].map(sp => `<b style="opacity:${cell(sp).startsWith('?') ? .45 : 1}">${cell(sp)}</b>`).join('')).join('');
  return `<div class="rxs" style="margin-top:12px;font-size:14px;opacity:.75">Удар: пара квантов × ступень</div>`
    + `<div class="rxs" style="display:grid;grid-template-columns:auto repeat(${MATRIX.phph.length},1fr);gap:5px 10px;margin-top:6px;font-size:15px;text-align:center">${head}${rows}</div>`;
}
const CX = {
  sm: {
    n: 'Частицы', title: 'Стандартная модель', cols: 5, get empty() { return 'Выбери открытую частицу, чтобы узнать её массу, заряд и распады.' + rxSheet(); },
    head: () => { const gc = genCur(); return [1, 2, 3].map(g => `<div class="gh ${g < gc ? 'done' : g === gc ? 'cur' : ''}">${g < gc ? '✓ ' : ''}${GEN_N[g]}</div>`).join('') + '<div class="gh">бозоны</div><div class="gh"></div>'; },
    items: () => Codex.LAYOUT.flat().map(k => {
      if (!k) return { gap: true };
      const s = SM[k], lock = !Codex.run.has(k) && !genOpen(k);
      return {
        k, sym: s.sym, name: s.name, cls: s.kind, kind: SM_KIND[s.kind] + (s.gen ? ` · ${GEN_N[s.gen]} поколение` : ''),
        st: Codex.st(k), sub: s.kind === 'nu' ? 'почти 0' : s.m ? fmtMass(s.m) : '0', hint: lock ? '🔒' : '',
        how: (lock ? `Откроется после ${genNeed(k).map(x => SM[x].sym).join(' и ')}.` : smRecipe(k, Codex.known.has(k) || Codex.want === k) ? `Как создать: ${smRecipe(k, Codex.known.has(k) || Codex.want === k)}. Потом сними частицу в круге детектора.` : 'Поймай частицу в круг детектора.') + smConv(k),
        rows: [['создать', smRecipe(k, true)], ['масса', s.kind === 'nu' ? 'меньше 1 эВ, но не ноль' : fmtMass(s.m)], ['заряд', fmtQ(s.q)], ['живёт', s.life ? 'недолго, распадается' : 'стабильна'], ['распад', SM_DEC[k] || ''],
          ['закон', Codex.auto.has(k) && k !== 'ph' && k !== 'g' ? 'сформирован: рождается в мире' : '']],
        fact: SM_FACT[k],
      };
    }),
  },
  h: {
    n: 'Адроны', title: 'Адронный зоопарк', cols: 4, empty: 'Выбери открытый адрон. Живут только белые адроны: три кварка трёх разных цветов или кварк и антикварк с цветом и его антицветом.',
    items: () => HAD_ORDER.map(k => {
      const [sym, name, comp] = HADRON[k];
      return {
        k: 'h:' + k, sym, name, cls: 'had', kind: TH_EX[k] && k !== 'meson' ? 'экзотика' : HYP_ZOO[k] ? 'гиперон · тяжёлый кварк' : 'адрон',
        st: Codex.st('h:' + k), sub: name, how: HAD_HOW[k], rows: [['состав', comp], ['живёт', HAD_LIFE[k]]], fact: HAD_FACT[k],
      };
    }),
  },
  n: {
    n: 'Ядра', title: 'Ядра', cols: 5, empty: 'Выбери открытое ядро.',
    items: () => NUC_ORDER.filter(k => NUC_NAME && NUC_NAME[k]).map(k => {
      const [Z, N] = k.split(',').map(Number), [sym, name] = NUC_NAME[k];
      return {
        k: 'n:' + k, sym, name, cls: 'nuc', kind: Z + N >= 8 ? 'звёздный синтез' : 'Большой взрыв', st: Codex.st('n:' + k), sub: `${Z}p ${N}n`,
        how: Z + N >= 8 ? 'Куётся в звёздах.' : Z + N === 1 ? 'Рождается в первую долю секунды.' : 'Собирается в первые минуты.',
        rows: [['состав', `${Z} p⁺ + ${N} n⁰`], ['живёт', NUC_UNST[k] || 'стабильно']], fact: NUC_FACT[k],
      };
    }),
  },
  a: {
    n: 'Атомы', title: 'Атомы', cols: 5, empty: 'Выбери открытый атом. В игре у иона те же линия и энергия ионизации, что у нейтрального атома, хотя на деле они другие (у O⁵⁺ энергия выше).',
    items: () => ATOM_ORDER.map(Z => {
      const [name, val, fact] = ATOM_INFO[Z], sym = elemOf(Z)[0];
      return {
        k: 'a:' + Z, sym, name, cls: 'atom', kind: 'атом', st: Codex.st('a:' + Z), sub: 'Z ' + Z, how: Z <= 2 ? 'Атом получается, когда ядро собирает все свои электроны. Первым целым атомом стал гелий, а водород только через 380 000 лет после Большого взрыва.' : 'Атом получается, когда ядро собирает электроны в остывающей туманности сверхновой.',
        rows: [['ядро', `Z = ${Z}`], ['электронов', Z], ['связей', val || 'нет']], fact,
      };
    }),
  },
  m: {
    n: 'Молекулы', title: 'Молекулы', cols: 4, empty: 'Выбери открытую молекулу.',
    items: () => COMP.map(c => ({
      k: 'm:' + c.f, sym: c.f, name: c.n, cls: 'mol', kind: 'молекула', st: Codex.st('m:' + c.f), sub: c.n, hint: '', how: molHow(c),
      rows: [['состав', Object.keys(c.c).map(e => `${e} ×${c.c[e]}`).join(', ')], ...(molSk(c.f) ? [['строение', molSk(c.f)]] : [])], fact: MOL_FACT[c.f],
    })),
  },
};

// ---------- как объект выглядит в игре, со всеми вариациями (автор 02.12: «в кодекс надо добавить, как выглядит тот или иной
// объект (и вариации)», урок 153) ----------
// Рисует тот же код, что и мир (drawBody, drawNuc, drawIon, drawMol, drawSprite), на маленьком холсте: облик в кодексе не
// разойдётся с игрой. Камера и размер экрана подменены на время рисунка.
/** @type {Map<string, string>} */ const CX_IMG = new Map();
/** @param {string} key @param {number} W @param {number} H @param {number} z @param {() => void} fn @returns {string} data URL или '' */
function cxSnap(key, W, H, z, fn) {
  const had = CX_IMG.get(key); if (had !== undefined) return had;
  const s = { W: G.W, H: G.H, x: cam.x, y: cam.y, z: cam.z, has: mouse.has, prev: G.prev };
  let u = '';
  G.W = W; G.H = H; cam.x = cam.y = 0; cam.z = z; mouse.has = false; G.prev = null;
  try { u = snap(W, H, fn); } catch (e) { u = ''; } // нет облика — карточка без него
  finally { G.W = s.W; G.H = s.H; cam.x = s.x; cam.y = s.y; cam.z = s.z; mouse.has = s.has; G.prev = s.prev; }
  CX_IMG.set(key, u); return u;
}
// уровень-заготовка: методы рисунка настоящие, мира нет
/** @param {any} stage @param {object} [own] @returns {any} */
const cxStage = (stage, own) => Object.assign(Object.create(stage), { o: [], m: [], ions: [], id: 0, t: 0, doneAt: 1, clock: 0, C: { x: 0, y: 0 }, sl: {}, hints: [] }, own);
/** @param {string} k @returns {[string, string][]} картинка и подпись */
function cxLookList(k) {
  /** @type {[string, string][]} */ const L = [];
  const [tab, id] = k.includes(':') ? [k.slice(0, k.indexOf(':')), k.slice(k.indexOf(':') + 1)] : ['sm', k];
  if (tab === 'sm' && SM[k]) {
    const add = (/** @type {SprLook} */ lk, /** @type {string} */ n) => L.push([spriteURL(lk), n]), s = SM[k];
    if (k === 'ph') PH_CLS.forEach((c, pc) => add({ sp: 'ph', pc }, c.n));
    else if (k === 'g') for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { if (a !== b) add({ sp: 'g', col: a, col2: b }, `${COL_N[a]} и анти${COL_N[b]}`); }
    else if (s.kind === 'quark') for (const anti of [false, true]) COL_N.forEach((n, col) => add({ sp: k, anti, col }, (anti ? 'анти' : '') + n));
    else if (s.kind === 'boson' && k !== 'W') add({ sp: k, anti: false }, s.name);
    else { const p = Particles; for (const anti of [false, true]) add({ sp: k, anti }, p.lab({ sp: k, anti }) || s.name); }
  } else if (tab === 'h' && TH_EX[id] && id !== 'meson') { // экзотика: кварки по кругу, цвета по составу
    const M = /** @type {Record<string, [string, number][]>} */ ({ tetra: [['u', 0], ['d', 1], ['D', 0], ['U', 1]], penta: [['u', 0], ['u', 1], ['d', 2], ['d', 0], ['U', 0]], hexa: [['u', 0], ['u', 1], ['d', 2], ['d', 0], ['u', 1], ['d', 2]] })[id];
    const img = cxSnap('hx' + id, 110, 110, 46, () => { const [x, y] = W2S(0, 0); M.forEach(([f, c], i) => { const a = i * TAU / M.length - Math.PI / 2; quark(x + Math.cos(a) * 28, y + Math.sin(a) * 28, 11, QCOL[c], f.toLowerCase(), f !== f.toLowerCase(), 1); }); });
    L.push([img, HADRON[id][2]]);
  } else if (tab === 'h') {
    const syms = Object.keys(HYP_SYM).filter(q => HYP_SYM[q][1] === id);
    const want = /** @type {Record<string, string[]>} */ ({ p: ['uud'], n: ['udd'], delta: ['uuu', 'ddd'], meson: ['uD', 'dU', 'uU'], qq: ['ud', 'ud', 'ud'] })[id] || syms;
    want.forEach((q, i) => {
      const draw = (/** @type {number} */ sq) => cxSnap(`h${id}${q}${i}${sq}`, 110, 110, 46, () => { // кварки по кругу, белое — светлым ореолом
        const m = [...q].map((f, c) => ({ fl: f.toLowerCase(), col: id === 'meson' ? i : id === 'qq' ? (i + c) % 3 : c, anti: f !== f.toLowerCase() }));
        const [x, y] = W2S(0, 0), R = m.length > 2 ? 22 : 16;
        if (id !== 'qq') glow(x, y, 46, NP_C[id] || HYP_C[[...q].find(f => HYP_C[f]) || ''] || [255, 255, 235], .22);
        m.forEach((o, k) => { const a = k * TAU / m.length - Math.PI / 2; quark(x + Math.cos(a) * R, y + Math.sin(a) * R, 11, QCOL[o.col], o.fl, o.anti, 1); });
      });
      const nm = id === 'delta' ? ['Δ⁺⁺', 'Δ⁻'][i] : id === 'meson' ? ['π⁺', 'π⁻', 'π⁰'][i] : HYP_SYM[q] ? HYP_SYM[q][0] : id === 'qq' ? ['красный и зелёный', 'зелёный и синий', 'синий и красный'][i] : HADRON[id][0];
      const comp = [...q].map(f => f === f.toLowerCase() ? f : f.toLowerCase() + '̄').join(' ');
      L.push([draw(0), id === 'qq' ? nm : `${nm}: ${comp}`]);
    });
  } else if (tab === 'n') {
    const [Z, N] = id.split(',').map(Number), St = cxStage(Nuclei, { T: () => 1 });
    const draw = (/** @type {string} */ tg, /** @type {object} */ x) => cxSnap('n' + id + tg, 110, 110, 44, () => { const o = Object.assign(St.mk(Z, N, 0, 0), { age: 9, rot: .4 }, x); if (Z + N > 1) { cam.z = 24 / o.rad; o.y = 4 / cam.z; } St.drawNuc(o, 1); });
    L.push([draw('', {}), Z + N === 1 ? (Z ? 'протон' : 'нейтрон') : `красные p⁺: ${Z}, серые n⁰: ${N}`]);
    if (id === '0,1') L.push([draw('l', { life: 60 }), 'свободный нейтрон: дуга показывает, сколько ему осталось жить']);
  } else if (tab === 'a') {
    const Z = +id, St = cxStage(Atoms);
    const draw = (/** @type {number} */ ne) => cxSnap(`a${Z}:${ne}`, 110, 110, Z > 10 ? 17 : Z > 2 ? 20 : 26, () => { const io = Object.assign(St.ion(Z, 0, .25, 9), { ne, hN: ne, rot: .5, lk: 0 }); St.drawIon(io, 1); });
    for (const ne of [...new Set([0, Z > 2 ? 2 : 1, Z - 1, Z])].filter(n => n >= 0 && n <= Z).sort((x, y) => x - y)) L.push([draw(ne), ne === 0 ? 'голое ядро без электронов, розовое' : ne === Z ? 'целый атом со всеми электронами' : `ион, электронов ${ne} из ${Z}`]);
  } else if (tab === 'm') {
    const g = cxMol(id); if (!g) return L;
    const R = Math.max(...g.atoms.map((/** @type {any} */ a) => Math.hypot(a.lx, a.ly) + CHEM[a.el].r));
    const draw = (/** @type {boolean} */ star) => cxSnap('m' + id + star, 120, 96, Math.min(2.2, 34 / R), () => {
      const z = cam.z, hv = g.atoms.findIndex((/** @type {any} */ a) => a.el !== 'H'), mol = { atoms: g.atoms.map((/** @type {any} */ a, /** @type {number} */ i) => ({ ...a, star: star && i === Math.max(0, hv) })), bonds: g.bonds, x: 0, y: 7 / z, a: 0, age: 9, R, wp: g.atoms.map((/** @type {any} */ a) => [a.lx, a.ly + 7 / z]), held: false, unst: null };
      molDraw(mol, 1);
    });
    L.push([draw(false), 'как в бульоне']);
    if (id !== 'H₂') L.push([draw(true), 'золотая искра отмечает атом из твоей звезды']);
  }
  return L.filter(x => x[0]);
}
// раскладка молекулы по каркасу SK: соседи атома — веером, у O и S угол 104,5°, у двух соседей с кратной связью — прямая
/** @param {string} f @returns {any} */
function cxMol(f) {
  const cp = COMP.find(x => x.f === f); if (!cp) return null;
  const sk = SK[f], els = sk ? [...sk[0]] : ['H', 'H'], b = (sk ? sk[1] : [[0, 1, 1]]).map((/** @type {number[]} */ x) => [...x]);
  if (sk) sk[0].forEach((e, i) => { for (let h = VAL[e] - b.reduce((s, x) => s + (x[0] === i || x[1] === i ? x[2] : 0), 0); h > 0; h--) { els.push('H'); b.push([i, els.length - 1, 1]); } });
  const nb = els.map((_, i) => b.filter(x => x[0] === i || x[1] === i).map(x => [x[0] === i ? x[1] : x[0], x[2]]));
  const pos = /** @type {number[][]} */ ([]), root = nb.reduce((r, n, i) => n.length > nb[r].length ? i : r, 0);
  if (cp.ring && sk) { // кольцо (урок 255): углероды правильным многоугольником, водород наружу веером
    const m = cp.ring, L = CHEM.C.r * 2 * .78, R = L / (2 * Math.sin(Math.PI / m));
    for (let k = 0; k < m; k++) { const a = -Math.PI / 2 + k * TAU / m; pos[k] = [Math.cos(a) * R, Math.sin(a) * R]; const hs = nb[k].filter(([j]) => j >= m).map(([j]) => j);
      hs.forEach((j, t) => { const th = a + (t - (hs.length - 1) / 2) * .9, l = (CHEM.C.r + CHEM.H.r) * .78; pos[j] = [pos[k][0] + Math.cos(th) * l, pos[k][1] + Math.sin(th) * l]; }); }
  }
  const go = (/** @type {number} */ i, /** @type {number} */ from, /** @type {number} */ dir) => { // dir — откуда пришли
    const N = nb[i], bent = N.length === 2 && (els[i] === 'O' || els[i] === 'S'), step = bent ? 104.5 * DEG : TAU / Math.max(2, N.length);
    let k = from < 0 ? 0 : 1; const sg = i % 2 ? 1 : -1;
    for (const [j] of N.slice().sort((x, y) => +(els[x[0]] === 'H') - +(els[y[0]] === 'H'))) {
      if (j === from || pos[j]) continue; // уже стоит (кольцо) — не обходить по кругу
      const a = dir + sg * step * k++, L = (CHEM[els[i]].r + CHEM[els[j]].r) * .78;
      pos[j] = [pos[i][0] + Math.cos(a) * L, pos[i][1] + Math.sin(a) * L]; go(j, i, a + Math.PI);
    }
  };
  if (!pos.length) { pos[root] = [0, 0]; go(root, -1, els[root] === 'O' || els[root] === 'S' ? Math.PI / 2 - 52 * DEG : 0); }
  const cx = (Math.min(...pos.map(p => p[0])) + Math.max(...pos.map(p => p[0]))) / 2, cy = (Math.min(...pos.map(p => p[1])) + Math.max(...pos.map(p => p[1]))) / 2;
  return { atoms: els.map((el, i) => ({ el, lx: pos[i][0] - cx, ly: pos[i][1] - cy, base: 0, b: [0], star: false })), bonds: b.flatMap(([i, j, o]) => Array.from({ length: o }, () => [i, j])) };
}
/** @param {string} k */
function cxLooks(k) {
  const L = cxLookList(k); if (!L.length) return '';
  return `<div class="clk"><small>Как выглядит${L.length > 1 ? ' и каким бывает' : ''}</small><div>${L.map(([u, n]) => `<figure><img src="${u}" alt=""><figcaption>${n}</figcaption></figure>`).join('')}</div></div>`;
}

let cardT = 0, cardBig = false;
const SCENE_T = 4.8, SCENE_SLOW = 1.3;
// Схема реакции значками: «γ + γ ▮▯▯▯ → e⁻ e⁺»; me — символ, который только что открыт (подсвечен)
function rxHtml(rx, me) {
  const ic = ([t, kind, lk]) => { const cs = `<span class="cs ${kind}${me && t.startsWith(me) ? ' me' : ''}">${t}</span>`, im = sprImg(lk); return im ? `<span class="ic">${im}${cs}</span>` : cs; }; // спрайт — на тёмном, перед плашкой
  const lv = rx.k ? `<span class="lv" title="сила удара"><small>${rx.k > 0 ? zap(rx.k) : '? ⚡'}</small></span>` : ''; // молнии числом ступеней (урок 192)
  return `<div class="rx">${rx.l.map(ic).join('<i>+</i>')}${lv}<i>→</i>${rx.r.map(ic).join(' ')}</div>`;
}
// спрайт частицы, как она выглядит в мире (урок 106); нет облика или холста — ничего
/** @param {SprLook} [lk] @param {string} [cls] */
function sprImg(lk, cls = 'spr') {
  const u = lk && typeof spriteURL === 'function' ? spriteURL(lk) : '';
  return u ? `<img class="${cls}${lk && (lk.sp === 'ph' || lk.sp === 'g') ? ' q' : ''}" src="${u}" alt="">` : '';
}
// облик открытой частицы для строки имени: свет — созданного класса, остальное — как в мире по умолчанию
/** @param {string} k @returns {SprLook | undefined} */
function sprOf(k) {
  const st = /** @type {any} */ (G.stage);
  if (!SM[k] || !st || st.key !== 'particles') return undefined;
  return k === 'ph' ? { sp: 'ph', pc: st.madeCls ? Math.max(0, ...st.madeCls()) : 0 } : { sp: k, anti: false, col: 0, col2: 1 };
}
const SCENE_READ = .075; // с на знак: ~13 знаков в секунду, медленное чтение (урок 192)
// Сцена: крупно в нижней трети, игру не останавливает; slow — секунды замедления времени
function showScene(html, dur = SCENE_T, slow = 0) {
  const el = document.getElementById('card');
  el.classList.remove('side'); el.classList.add('big'); cardBig = true;
  // сцена держится, пока её можно прочитать: не меньше SCENE_READ с на знак текста (автор 04.12: «там много текста, игрок
  // читает, а оно уже успевает уйти», урок 192)
  const chars = html.replace(/<[^>]*>/g, '').length;
  el.style.top = ''; el.innerHTML = gestBlock(html); el.style.opacity = 1; cardT = Math.max(dur, 2 + chars * SCENE_READ); sceneAbove(el);
  if (slow) G.slowT = Math.max(G.slowT || 0, slow);
}
// Закон сформирован: сцена стоит, пока игрок не закроет крестиком, игра идёт (игрок 03.12, урок 174: «либо продлить, либо
// показывать, пока не нажат крестик, но игру не паузируем»). Новый закон сменяет прежнюю сцену, новый уровень её снимает
const LawPop = {
  on: false, /** @type {Stage | null} */ of: null,
  /** @param {string} html */
  show(html) {
    const el = byId('law'); this.on = true; this.of = G.stage;
    el.innerHTML = gestBlock(html) + '<button class="lx" aria-label="Закрыть" title="Закрыть">✕</button>'; el.style.display = 'block'; sceneAbove(el);
    el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
    el.onclick = e => { if (/** @type {HTMLElement} */ (e.target).closest('.lx')) this.close(); };
  },
  close() { if (!this.on) return; this.on = false; byId('law').style.display = 'none'; },
  tick() { if (!this.on) return; if (this.of !== G.stage || G.ended) this.close(); else sceneAbove(byId('law')); },
};
// сцена — сразу над лавкой (её высота разная: ПК, телефон, свёрнута), чтобы не закрывать детектор
function sceneAbove(el) {
  const r = document.getElementById('shop').getBoundingClientRect();
  const lw = byId('law'), h = el !== lw && LawPop.on && G.W <= 700 ? lw.offsetHeight + 8 : 0; // на узком экране сцена открытия — над сценой закона
  el.style.bottom = r.height > 0 && r.top > G.H * .5 ? Math.round(G.H - r.top + 10 + h) + 'px' : h ? 150 + h + 'px' : '';
}
// Кадр-пауза для важного знания (как в кино): время стоит, сверху и снизу наезжают чёрные полосы,
// поперёк экрана — тёмная лента с открытием, вокруг детектора — светлое пятно (на него и смотреть).
// Сама не уходит (урок 63: пауза ждёт игрока) — клик, тап или клавиша «дальше». Несколько подряд — по очереди.
// Лента без паузы (free) игру не держит — она уходит сама через dur секунд.
// Пауза — только для поворотных моментов (первый свет, поле Хиггса, первый закон): GDD 🔒 «не ставить игру на паузу
// ради объяснений». Остальное (начало уровня, закон глюонов, ветка лептонов) — free: та же лента ниже центра, но игра
// идёт, ввод проходит в игру, полос и затемнения нет.
// Лента без паузы (глава, закон) — про свой уровень: сменился уровень — недосмотренные снимаются (leave), иначе главы 14–15
// «Адронов» шли поверх «Ядер» и откладывали их ленту (REVIEW_NEON_4, «Адроны» №7).
// Экран «Проверка» перед финалом главы (урок 111, автор: «переход к экзамену (Ливень и прочее) не должен быть обычным
// экраном паузы. Нужно обозначить, что сейчас будет проверка»): свой облик (золотая рамка, «ПРОВЕРКА» крупно), правила,
// рекорд игрока и кнопка «Начать проверку» — пауза, как и прежде, снимается только явной кнопкой
/** @type {Record<string, string>} */
const EXAM_U = { shower: 'γ', white: 'троек', 'higgs.t': 'с', cascade: '✦', anti: 'отбитых', series: '✦', order: '✦', 'th.white': 'белых', 'th.order': 'заказов', 'th.rare': 'очков', 'th.zoo': 'очков', 'th.last': 'белых кварков', 'n.meet': 'пар', 'n.storm': 'волн мимо', 'n.bar': 'ударов', 'n.four': 'ядер', 's.col': 'очков', 's.be': 'очков', 's.nova': 'ядер сверх цели' };
/** @param {string} head «Глава M из K · имя» @param {string} name @param {string} line @param {string} key ключ рекорда ('' — без) */
function examHtml(head, name, line, key) {
  const b = key ? LB.best(key) : null;
  const rec = key ? (b ? `твой рекорд: ${b.s} ${EXAM_U[key] || ''}` : 'это первая попытка, рекорда ещё нет') : '';
  return `<div class="exam"><div class="exk">Вызов</div><div class="ck">${head}</div><div class="cn">${name}</div><div class="cp">${symHtml(line)}</div>` +
    (rec ? `<div class="exr">${rec.trim()}</div>` : '') + '</div>';
}
// Лента главы — всегда пауза, и в знакомом забеге (автор 03.12, урок 174: «вот такие есть ГЛАВА, надо обязательно паузу
// показывать»). Сверху — сколько глав пройдено; новая глава называет пройденную (игрок: «между главами нет отклика»).
// exam — ключ рекорда финала ('' — без рекорда), null — обычная глава; was — имя пройденной главы ('' — та же глава)
/** @param {number} n @param {number} N @param {string} sub @param {{ n: string, line: string }} C @param {string | null} exam @param {string} [was] */
function chapCine(n, N, sub, C, exam, was = '') {
  const dots = `<div class="chn">${Array.from({ length: N }, (_, i) => `<i class="${i + 1 < n ? 'was' : i + 1 === n ? 'on' : ''}">${i + 1 < n ? '✓' : i + 1}</i>`).join('')}</div>`;
  const ok = was ? `<div class="chok">✓ ${was}</div>` : '', head = `Глава ${n} из ${N}${sub}`;
  Cine.show(ok + dots + (exam !== null ? examHtml(head, C.n, C.line, exam) : `<div class="ck">${head}</div><div class="cn">${C.n}</div><div class="cp">${symHtml(C.line)}</div>`), CH_T + 2);
}
const Cine = {
  on: false, free: false, t: 0, dur: 0, slow: 0, k: '', /** @type {{html: string, dur: number, slow: number, free: boolean, of: Stage}[]} */ q: [],
  /** @type {Stage | null} */ of: null,
  /** @param {string} html @param {number} [dur] @param {number} [slow] — замедление после паузы, с @param {boolean} [free] без паузы */
  show(html, dur = 6, slow = 0, free = false) {
    this.q.push({ html, dur, slow, free, of: G.stage });
    if (!this.on) this.next();
  },
  // пауза по просьбе игрока (задание крупно): первой в очереди, лента без паузы уступает сразу
  /** @param {string} html */
  now(html) { this.q.unshift({ html, dur: 6, slow: 0, free: false, of: G.stage }); this.next(); },
  // уровень сменился: ленты без паузы прошлого уровня — вон (паузы-открытия досмотреть: это знание)
  leave() {
    this.q = this.q.filter(it => !it.free || it.of === G.stage);
    if (this.on && this.free && this.of !== G.stage) this.next();
  },
  next() {
    const it = this.q.shift(), el = document.getElementById('cine');
    if (!it) { this.on = false; el.classList.remove('show'); setTimeout(() => { if (!this.on) el.classList.remove('on'); }, 400); return; }
    this.on = true; this.free = it.free; this.t = 0; this.dur = it.dur; this.slow = it.slow; this.of = it.of;
    this.k = ((/class="cn">(.*?)<\/div>/.exec(it.html) || /class="ck">(.*?)<\/div>/.exec(it.html) || ['', ''])[1]).replace(/<[^>]*>/g, '').trim().slice(0, 60);
    const was = el.classList.contains('show'), chap = it.html.includes('class="chn"'); // экран главы проявляется по строкам (урок 241)
    el.classList.toggle('chap', chap);
    el.classList.toggle('free', it.free); const exam = it.html.includes('class="exam"'); const exd = it.html.includes('class="exam exd"'); el.classList.toggle('exam', exam || exd); // exd — итог проверки, без кнопки старта (урок 193)
    const [sx, sy] = G.stage.key === 'particles' ? W2S(P.x, P.y) : [G.W / 2, G.H / 2];
    el.style.cssText = `--sx:${Math.round(sx)}px;--sy:${Math.round(sy)}px`; // пятно — на детекторе
    document.getElementById('cinein').innerHTML = gestBlock(it.html) + // значки мыши, если лента велит действие (урок 185)
      (it.free ? '' : '<button class="cx" aria-label="Закрыть" title="Закрыть">✕</button>') + // пауза закрывается только крестиком (автор 01.12: иначе пропускают не читая)
      (exam ? '<button class="cx go">Принять вызов</button>' : ''); // проверка — ещё и явная кнопка старта (урок 111)
    document.getElementById('card').style.opacity = 0; cardT = 0; // маленькая сцена под лентой не нужна
    const inn = document.getElementById('cinein'); inn.classList.remove('fresh'); // экран вслед за экраном — не подмена, а новое проявление
    el.classList.add('on'); void el.offsetWidth; el.classList.add('show'); if (was) inn.classList.add('fresh');
  },
  // кадр стоит, пока идёт пауза; true — игре не двигаться (лента free — не стоит)
  /** @param {number} dt */
  tick(dt) {
    if (!this.on) return false;
    if ((this.t += dt) >= this.dur && this.free) this.done(); // пауза — без срока: снимает только игрок (skip)
    return this.on && !this.free;
  },
  /** идёт пауза, которая ловит ввод (лента free ввод пропускает в игру) */
  get stop() { return this.on && !this.free; },
  done() { if (!this.free) { Tel.ev('cine', { k: this.k, held: telR(this.t) }); Spot.gap = 0; } /* пауза кончилась — стоп-кадр после неё ждёт SPOT_GAP (урок 226) */ if (this.slow) G.slowT = Math.max(G.slowT || 0, this.slow); this.next(); },
  // дальше — не сразу: клик, который как раз родил частицу, не должен смахнуть её открытие
  skip() { if (this.on && this.t > .6) this.done(); },
  clear() { this.q = []; if (this.on) this.next(); },
};
// открытия, ради которых игра встаёт: первый свет и поле Хиггса (остальные — сцена, игра идёт)
const CINE_K = new Set(['ph', 'H']);
function showCard(k, first, extra, rx) {
  const s = SM[k], el = document.getElementById('card');
  const st = /** @type {any} */ (G.stage);
  if (st && st.teachCard && st.teachCard(k)) return; // уровень объясняет сам, стоп-кадрами (первый свет)
  // впервые в жизни: первый свет и поле Хиггса — кадр-пауза на весь экран; остальное — сцена без остановки (с замедлением)
  if (first && !CINE_K.has(k)) {
    showScene(`<div class="ck">Новое знание</div>` + (rx ? rxHtml(rx, s.sym) : '') +
      `<div class="cn">${sprImg(sprOf(k), 'spr big')}<span class="cs ${s.kind}">${s.sym}</span> ${s.name}</div><div class="cp">${symHtml(SM_PLAIN[k] || SM_FACT[k])}</div>` +
      (extra ? `<div class="cg">${extra}</div>` : ''), 6, SCENE_SLOW);
    return;
  }
  if (first) { // снял — сначала мир живёт BEAT_T с (игрок видит снимок), потом пауза (урок 96)
    const html = `<div class="ck">Новое знание</div>` + (rx ? rxHtml(rx, s.sym) : '') +
      `<div class="cn">${sprImg(sprOf(k), 'spr big')}<span class="cs ${s.kind}">${s.sym}</span> ${s.name}</div><div class="cp">${symHtml(SM_PLAIN[k] || SM_FACT[k])}</div>` +
      (extra ? `<div class="cg">${extra}</div>` : '');
    Beat.after(() => Cine.show(html, 6.5, SCENE_SLOW));
    return;
  }
  // открытие в забеге — сцена: «это с тем столкнулось — появилось вот это» и одна строка простыми словами
  if (rx) {
    showScene(`<div class="ck">${first ? 'Новое открытие' : 'Открыто в этом забеге'}</div>` + (rx ? rxHtml(rx, s.sym) : '') +
      `<div class="cn">${sprImg(sprOf(k), 'spr big')}<span class="cs ${s.kind}">${s.sym}</span> ${s.name}</div><div class="cp">${symHtml(SM_PLAIN[k] || SM_FACT[k])}</div>` +
      (extra ? `<div class="cg">${extra}</div>` : ''), extra ? SCENE_T : 3.2);
    return;
  }
  // на широком экране — справа под сеткой Стандартной модели; на узком — под панелью задания
  el.classList.remove('big'); cardBig = false; el.style.bottom = '';
  const cx = document.getElementById('codex'), wide = G.W > 700 && cx.style.display !== 'none';
  el.classList.toggle('side', wide);
  el.style.top = (wide ? cx.getBoundingClientRect().bottom + 10 : Math.max(60, (G.taskY || 0) + 10)) + 'px';
  el.innerHTML = `<div class="cn"><span class="cs ${s.kind}">${s.sym}</span> ${s.name}${s.m ? ` · ${fmtMass(s.m)}` : ''}</div>` + (extra ? `<div class="cg">${extra}</div>` : '');
  el.style.opacity = 1; cardT = extra ? 5.5 : 2.5;
}
function tickCard(dt) {
  if (cardT <= 0) return;
  const el = document.getElementById('card');
  if ((cardT -= dt) <= 0) { el.style.opacity = 0; return; }
  if (cardBig) { sceneAbove(el); return; } // сцена стоит на месте, только держится над лавкой
  // сетка может перерисоваться (или скрыться) — карточка держится под ней, иначе — под панелью задания
  const cx = document.getElementById('codex'), r = cx.getBoundingClientRect(), wide = G.W > 700 && cx.style.display !== 'none' && r.height > 0;
  el.classList.toggle('side', wide);
  el.style.top = (wide ? r.bottom + 10 : Math.max(60, (G.taskY || 0) + 10)) + 'px';
}
