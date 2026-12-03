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
// ST_PAR — норматив «быстрее»: с фосфором бот обычного игрока на тяжёлой — 62–77 с недр и фаза газа (урок 128; было 90)
const ST_LIGHT = 15, ST_VIEW = 10.5, ST_PAR = 100, ST_COST = 35, BE_LIFE = 2.6, ST_BOOM = 2.6;
// не накопил C, N, O к сверхновой — уровень не кончается: пепел звезды — облако следующей (луп, просьба игрока);
// успел с первой звезды — ST_FIRST очков сверху (обычный бонус уровня — 500).
// Звёзд — не больше ST_TRIES (REVIEW_NEON_4 §4 п. 9, решение автора: у уровня есть конец, урок 50): последняя догорела
// без цели — ядра уходят в «Атомы» без бонуса, недостающие C, N, O там принесёт пыль соседних сверхновых
const ST_FIRST = 1000, ST_TRIES = 3;
// масса комка — облачка ближе ST_NEAR к яме; полоса зажигания — [ST_LO, ST_HI] × ignN, выше — перебор: ST_OVER с — и свет сдувает газ
// (ST_BLOWV — толчок, ST_BLOWT с яма держит слабо); масса звезды на полосе ST_M0 → ST_M1 M☉ (лог-шкала), mu 0…1;
// тепловое давление — облачка ближе ST_PH расталкиваются (сила ST_PK); не зажёг за ST_AUTO с — облако схлопнулось само, лёгкой звездой
const ST_NEAR = 2.6, ST_LO = 1, ST_HI = 1.6, ST_M0 = 8, ST_M1 = 100, ST_OVER = .35, ST_BLOWV = 10, ST_BLOWT = 1.6, ST_PH = 1.1, ST_PK = 3, ST_AUTO = 60;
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
Object.assign(NUC_NAME, { '4,4': ['⁸Be', 'бериллий-8'], '6,6': ['¹²C', 'углерод-12'], '6,7': ['¹³C', 'углерод-13'], '7,7': ['¹⁴N', 'азот-14'], '8,8': ['¹⁶O', 'кислород-16'], '15,16': ['³¹P', 'фосфор-31'], '16,16': ['³²S', 'сера-32'] });
Object.assign(NUC_HALO, { 15: [255, 160, 60], 16: [250, 230, 70] }); // фосфор оранжевый, сера жёлтая — как атомы «Атомов»

const Stars = {
  key: 'stars', name: 'Звёзды', bg: [26, 10, 18], sling: true,
  get controls() { return this.phase === 'core' ? 'Зажать ядро, оттянуть, отпустить' : 'Зажать и вести: гравитация сгребает газ'; },
  gest() { return this.phase === 'core' ? { obj: 'ядро: оттянуть и отпустить в другое', empty: 'тянуть: карта' }
    : { empty: 'вести: яма сгребает газ · отпустить в золотой полосе' }; },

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
    return { why: 'такие не связываются' };
  },
  // в ядре звезды горячо — барьер ниже (×bf: тяжёлая звезда горячее); в прохладных недрах лёгкой ⁴He + ¹²C → ¹⁶O ещё труднее
  // Горение кислорода — в самой горячей глубине: барьер O + O как у √(Z·Z) = ST_ZZMAX, иначе рогатка лёгкой звезды не добросит
  vBar(a, b) {
    const zz = a.Z * b.Z; if (!zz) return 0;
    const co = (a.Z === 6 && b.Z === 2) || (a.Z === 2 && b.Z === 6) ? lerp(ST_OCOOL, 1, this.mu ?? .5) : 1;
    return (2 + 2.5 * Math.min(Math.sqrt(zz), ST_ZZMAX)) * (this.bf ?? .7) * co * N_SPD;
  },
  vMax(a, b) { return this.vBar(a, b) + 6 * N_SPD * lerp(ST_GAP[0], ST_GAP[1], this.mu ?? .5); }, // окно слияния: в прохладных недрах уже
  fragile(a, b) { return nkey(a) === '4,4' ? a : nkey(b) === '4,4' ? b : null; },
  collide(a, b, v, src) {
    const j = this.judge(a, b, v), hand = src === 'hand';
    if (j.kind === 'bar') { this.bounce(a, b, hand ? 'барьер: нужно сильнее' : ''); if (hand) { this.st.bounce++; if (!this.learn.bar) { this.learn.bar = true; this.spot(b, 'Кулоновский барьер', 'ядра заряжены и толкают друг друга.\nЧем больше заряд, тем выше барьер.\nОттяни сильнее: прицел покажет, хватит ли'); } } return false; }
    if (j.kind === 'no') { this.bounce(a, b, hand ? j.why : '', N_NO); return false; }
    if (j.kind === 'fast') { this.bounce(a, b, hand ? 'слишком сильно: разлетелись' : '', N_BAD); return false; }
    if (j.kind === 'shat') { const be = j.f; this.bounce(a, b, ''); this.beSplit(be, '⁸Be разбился: нужно мягче'); if (hand) this.st.shat++; return false; }
    const [[Z, N]] = j.r.out, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
    a.dead = b.dead = true;
    const o = this.mk(Z, N, x, y, (a.vx + b.vx) / 4, (a.vy + b.vy) / 4); o.age = 1; o.nb = .8; o.mine = true;
    if (Z === 4) { o.life = BE_LIFE; this.spot(o, 'Три гелия', 'два гелия слились в бериллий. Он живёт, пока горит дуга.\nБрось в него ещё гелий: выйдет углерод.\nСильный удар разобьёт'); }
    if (Z === 6 && N === 7) this.spot(o, 'Путь к азоту', 'углерод взял протон и стал тяжелее.\nБрось ещё протон: выйдет азот.\nПротоны выгорают: не тяни');
    if (j.r.p) { const q = this.mk(1, 0, x + o.rad + .6, y, /* протон снаружи ³¹P: внутри он сразу лип обратно (урок 128) */ -o.vy + randn() * .5, o.vx + randn() * .5); q.age = 1; q.nb = .8; q.mine = true; }
    if (Z === 15) this.spot(o, 'Горение кислорода', 'два ¹⁶O дали ³¹P, фосфор, и протон.\nФосфор достаётся трудно: один сбереги.\nПротон в лишний ³¹P даст ³²S, серу');
    const k = nkey(o);
    if (ST_NUC.includes(k)) { if (hand) this.made.hand++; else this.made.auto++; }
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
    this.near = near;
    this.gas = this.gas.filter(g => !g.dead);
    // перебор: держишь комок тяжелее полосы — протозвезда засветилась, и её свет сдувает газ
    if (w && near > this.hi) { if ((this.overT += dt) > ST_OVER) this.blow(w); } else this.overT = 0;
    if (live && this.clock - (this.gasAt || 0) > ST_AUTO && this.phase === 'gas') this.ignite(c.x, c.y, 0, true); // не зажёг — облако схлопнулось само: звезда лёгкая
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
    if (n >= this.lo) { this.ignite(w.x, w.y, this.muOf(n)); return true; }
    if (n >= this.lo * .4) {
      fxRing(w.x, w.y, ST_NEAR, [170, 200, 255], ST_NEAR * 2.2, .6); this.float(w.x, w.y - ST_NEAR, 'мало массы: давление разносит комок', [190, 210, 255], 13);
      this.spot({ x: w.x, y: w.y }, 'Мало газа', 'лёгкий комок разлетается.\nДержи дольше: газа больше, дуга растёт.\nОтпусти в золотой полосе', ST_NEAR * 1.5);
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
    this.spot({ x: w.x, y: w.y }, 'Перебор', 'слишком тяжёлая звезда так ярка,\nчто сдувает свой газ.\nОтпускай, пока дуга в золоте', ST_NEAR * 1.5);
  },
  // Звезда зажглась: камера ныряет в комок. Мир вокруг него растягивается в U раз (на экране — без скачка),
  // газ комка становится ядрами недр на тех же местах (твой — первым), остальной газ комка растворяется в свечении.
  // mu — масса звезды на полосе (0 — лёгкая, 1 — тяжёлая): сколько живёт, насколько горячи недра, сколько в них ядер
  ignite(x, y, mu = .5, auto = false) {
    const ashIn = this.gas.filter(g => g.m && inRef(g.x, g.y)); // кадр-эталон — ещё облака: у недр он втрое уже, и пепел с краёв не падал в комок (урок 140)
    this.phase = 'core'; this.ignAt = this.clock; this.ignT = this.t; this.well = null;
    this.autoIgn = auto; this.mu = mu; this.Ms = this.massOf(mu); this.life = lerp(ST_LIFE[0], ST_LIFE[1], mu); this.bf = lerp(ST_BF[0], ST_BF[1], mu); this.hBurn = lerp(ST_HBURN[0], ST_HBURN[1], mu);
    this.hTau = lerp(ST_HTAU[0], ST_HTAU[1], mu); this.warned = false;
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
    const kind = mu < 1 / 3 ? 'лёгкая, живёт долго' : mu > 2 / 3 ? 'тяжёлая, сгорит быстро' : 'средняя, от жара атомы снова стали ядрами';
    msg(auto ? `Облако схлопнулось само: звезда массой ${this.Ms}. До взрыва ${fmtClock(this.life)}` : `Звезда массой ${this.Ms} зажглась: ${kind}. До взрыва ${fmtClock(this.life)}`);
    this.float(x, y - 1.6, `масса ${this.Ms}`, this.col(1), 20);
    // итог «Ядер» — в недрах: сколько в них гелия на старте (мало — углерод позже: ждать, пока водород выгорит в гелий)
    this.float(x, y + 2.2, `${this.Yin !== null ? 'гелий из «Ядер»' : 'гелий облака'}: ${Math.round(this.heP * 100)} % → в ядре ⁴He ${Math.round(100 * (nLight ? nHe / nLight : this.heP))} %${this.ownHe > 0 ? ` (твоих ⁴He +${this.ownHe})` : ''}`, [255, 225, 150], 15);
    this.floats[this.floats.length - 1].t = -1.4;
    // тор недр: остальные ядра — по плотности ST_CORE_D за кадром, состав — как в недрах (доля ⁴He — he0)
    const Lc = torL(this), [cw, chh] = halfView(Math.min(zoomFor(this), refZ())), nC = torWant(ST_CORE_D, Lc) - this.o.length, nCHe = Math.round(this.he0 * nC);
    for (let i = 0; i < nC; i++) {
      let px = x, py = y; for (let k = 0; k < 24; k++) { px = x + rnd(-Lc / 2, Lc / 2); py = y + rnd(-Lc / 2, Lc / 2); if (Math.abs(px - x) > cw + 1 || Math.abs(py - y) > chh + 1) break; }
      const he = i < nCHe; this.mk(he ? 2 : 1, he ? 2 : 0, px, py, randn() * .4, randn() * .4).age = 1;
    }
    this.spot({ x, y }, 'Звезда горит', `тяжёлая горячее, но живёт мало,\nлёгкая наоборот.\nВзорвётся через ${fmtClock(this.life)}: выкуй ${ST_GOAL}`, ST_CLUMP * U * .6); Spot.show(REST_AT, 'Часы звезды', `полоска кончится, и звезда взорвётся.\nУспей накопить ${ST_GOAL}`);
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
        if (onScreen(...W2S(c.x, c.y), 0) && this.sl.shots > 0) this.spot(he, 'Звезда жжёт водород', 'четыре протона стали ⁴He.\nГелия больше, протонов меньше,\nа без них не сделать азот');
      }
    }
    // гелий изредка слипается в ⁸Be сам — лови его (после того как первый ⁸Be ты слепил сам: первый раз — руками)
    if (this.seen.has('4,4') && (this.beT -= dt) <= 0) {
      this.beT = lerp(ST_BE[0], ST_BE[1], this.mu ?? .5);
      const al = this.o.filter(o => nkey(o) === '2,2' && this.free(o) && o.age > 1 && inRef(o.x, o.y));
      if (al.length >= 4 && this.cnt('4,4') < 2) {
        let best = null, bd = 3.2;
        for (let i = 0; i < al.length; i++) for (let j = i + 1; j < al.length; j++) { const d = Math.hypot(al[i].x - al[j].x, al[i].y - al[j].y); if (d < bd) { bd = d; best = [al[i], al[j]]; } }
        // скорость — внутри окна слияния (барьер растёт вместе с N_SPD); сообщение — только если ⁸Be правда родился
        if (best && this.collide(best[0], best[1], lerp(this.vBar(best[0], best[1]), this.vMax(best[0], best[1]), .3), null) && !this.learn.be) { this.learn.be = true; tipMsg('stars:be', 'бериллий живёт миг: успей бросить в него гелий'); }
      }
    }
    this.autoFuse(dt);
  },
  // «Звёздный синтез»: звезда бросает сама — туда, чего не хватает к сверхновой
  autoFuse(dt) {
    if (!this.rs.syn || Uni.off(this, 'syn') || (this.autoCd -= dt) > 0) return;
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
    if (vis.length < popWant(ST_CORE_D, ST_CORE_CAP, refZ()) && Math.random() < dt * 4) {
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
    if (live) { this.banner += dt; if (this.doneAt === null && !G.prev) this.clock += dt; P.vx = P.vy = 0; }
    if (live && !this.yShown && !G.prev) { // итог «Ядер» — в облаке: сколько в нём гелия (подольше обычного всплывающего)
      const y = Math.round(/** @type {number} */ (this.Yin) * 100), cut = y > Math.round(this.heP * 100);
      this.yShown = true; this.float(P.x, P.y + 2.5, `${this.ownGas ? `твои ядра ×${CARRY_K.stars} · ` : ''}гелий из «Ядер»: ${y} %${cut ? `, в облаке ${Math.round(this.heP * 100)} %: без водорода не сделать азот` : ''}`, [255, 225, 150], 16); this.floats[this.floats.length - 1].t = -1.4;
    }
    // твои ядра — облачка в золотом кольце: понятие, стоп-кадр на ближайшем гелиевом (урок 144)
    if (live && this.phase === 'gas' && this.ownGas && this.yShown && this.clock > 2 && !Spot.had('Твои ядра')) {
      const own = this.gas.filter(g => g.own && (g.he || g.li) && inView(g.x, g.y, -1)).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0];
      if (own) this.spot(own, 'Твои ядра', `облачка в золотом кольце выросли из твоих ядер, каждое ×${CARRY_K.stars}.\nСобери их в комок: твой гелий войдёт в звезду\nсверх гелия Вселенной, и новые ядра пойдут раньше`, ST_NEAR);
    }
    for (const f of this.floats) f.t += dt;
    this.floats = this.floats.filter(f => f.t < 1.6);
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
    this.o = this.o.filter(o => !o.dead);
    if (!live) return;
    if (this.doneAt === null) this.tickStars(false);
    if (this.doneAt === null && (this.steps().every(s => s.d) || this.rest() <= 0)) { this.failed = !this.steps().every(s => s.d); this.supernova(); } // звезда догорела — без бонуса уровня
    if (this.boom > 0) this.boom -= dt;
    if (this.endCd > 0 && (this.endCd -= dt) <= 0 && !this.advanced) { if (this.failed && !this.lastStar()) this.reborn(); else { this.advanced = true; advance(); } } // атомам — эти же ядра, там, куда их вынесло; не успел — новая звезда
  },
  // Сверхновая: недра разлетаются от тебя — дальнее быстрее (как растёт шар), выброс тормозит и остывает;
  // камера отъезжает вместе с ним к масштабу атомов
  supernova() {
    this.st.oc = this.cnt('8,8') > this.cnt('6,6'); // ★ «кислорода больше» — на миг сверхновой, не посреди уровня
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
    if (this.failed && !this.lastStar()) { this.offKeep = new Set(this.uniOff); msg(`Звезда взорвалась без ${ST_GOAL}! Её пепел станет облаком новой`); return; }
    if (this.failed) { // последняя звезда — уровень кончился без цели: ядра — атомам, чего нет — принесёт пыль
      this.tickStars(true);
      msg(`Звезда ${this.starN + 1} сгорела без ${ST_GOAL}, звёзд больше нет. Недостающее потом принесут взрывы других звёзд`);
      return;
    }
    this.tickStars(true);
    if (!this.starN && !this.cheated) { this.first = true; addScore(ST_FIRST); this.float(P.x, P.y + 2.6, `с первой звезды: +${ST_FIRST} очков`, GOLD, 18); }
    msg('Миллионы лет спустя звезда догорела и взорвалась: это сверхновая! Выкованные ядра летят по Вселенной');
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
    this.C = { x: P.x, y: P.y }; Sfx.play('segment');
    this.gasFill(cam.z); // облако новой звезды — снова весь тор (выброс и газ вокруг), за кадром
    if (this.offKeep) { this.uniOff = this.offKeep; this.offKeep = null; } // выключенный закон — выключен и у новой звезды («Звёзды» №9)
    if (!this.lastStar()) msg(`Звезда ${this.starN + 1}: собери облако из пепла прошлой. В нём её ${ST_GOAL} и гелий ${Math.round(he * 100)} %`);
    Spot.show({ x: P.x, y: P.y }, 'Новая звезда из пепла', `собери облако снова.\nЗелёный пепел: ${ST_GOAL} прошлой звезды.\nПеребор его развеет`, ST_NEAR * 2);
    if (this.lastStar()) { // предел кругов — новое понятие: стоп-кадр
      msg(`Звезда ${this.starN + 1} последняя: без ${ST_GOAL} уровень кончится без бонуса`);
      Spot.show({ x: P.x, y: P.y }, 'Последняя звезда', `звёзд всего ${ST_TRIES}. Догорит эта без ${ST_GOAL},\nи уровень кончится без бонуса.\nНедостающее позже принесут взрывы других звёзд`, ST_NEAR * 2);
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
  rest() { return this.ignAt === null ? Infinity : this.ignAt + this.life - this.clock; },
  // цвет звезды по массе: лёгкая — оранжевая, тяжёлая — голубовато-белая (k: 0 — свечение недр, 1 — яркое)
  col(k = 0) { const m = this.mu ?? .5; return k ? mixc([255, 205, 130], [200, 220, 255], m) : mixc([255, 150, 70], [140, 170, 255], m); },

  // ---------- исследование ----------
  bal() { return Math.floor(this.kn - this.spent); },
  shopItems() { return this.phase === 'core' && this.seen.has('6,6') && !this.rs.syn && this.doneAt === null ? [{ ic: '✺', name: 'Звёздный синтез', about: 'звезда куёт углерод', c: ST_COST, pm: UNI_LVL }] : []; },
  keyOf() { return this.shopItems().length ? 1 : null; },
  buy(i) {
    const it = this.shopItems()[i];
    if (!it || !G.started || G.paused) return;
    if (this.bal() < it.c) { this.float(P.x, P.y - 1.5, `нужно ${it.c} ✦`, [255, 150, 130], 13); Sfx.play('fizzle'); noFunds({ x: P.x, y: P.y }, it.c, this.bal()); return; }
    this.spent += it.c; this.rs.syn = 1; this.autoCd = .4; Sfx.play('upgrade'); Uni.learn(this, 'syn', '✺', 'Звёздный синтез', UNI_LVL);
    fxRing(P.x, P.y, 1, GOLD, viewRadius() * .8, 1.4); this.float(P.x, P.y - 1.5, '✺ Звёздный синтез', GOLD, 16);
    this.spot({ x: P.x, y: P.y }, 'Звёздный синтез', 'теперь звезда сама куёт углерод.\nКислород и азот за тобой', 2);
  },
  renderShop: Nuclei.renderShop,

  // ---------- задание ----------
  steps() {
    const s = this.seen, gasP = this.phase === 'gas' ? Math.min(100, Math.round((this.near || 0) / this.lo * 100)) : 100;
    const n = k => this.cnt(k);
    return [
      { t: 'Зажечь звезду', h: 'зажми и веди: газ соберётся в комок. Отпусти в золотой полосе', p: [gasP, 100], s: 'звезда горит', d: this.phase === 'core' },
      { t: 'Сделать углерод', h: `брось гелий ⁴He в гелий, выйдет бериллий ⁸Be. Сразу брось в него ещё гелий${this.phase === 'core' && this.heCore() < .2 ? '. Гелия мало: подожди, водород выгорает в гелий' : ''}`, items: [['⁸Be', s.has('4,4')], ['¹²C', s.has('6,6')]], s: 'углерод', d: s.has('6,6') },
      { t: 'Сделать кислород', h: 'брось гелий ⁴He в углерод ¹²C', s: 'кислород', d: s.has('8,8') },
      { t: 'Сделать азот', h: 'брось протон в углерод ¹²C, потом ещё один', items: [['¹³C', s.has('6,7')], ['¹⁴N', s.has('7,7')]], s: 'азот', d: s.has('7,7') },
      // закон до фосфора (design/4_stars.md §5: закон освобождает руки к O, N и P; REVIEW_NEON_6 «Звёзды» №6, урок 128)
      { t: 'Сформировать закон «Звёздный синтез»', h: `${isTouch() ? 'в лавке' : 'клавиша 1'} за ${ST_COST} ✦`, s: 'звёздный синтез', d: this.rs.syn > 0, res: 'syn' },
      { t: 'Сделать фосфор', h: 'сильно брось кислород в кислород: выйдут фосфор и протон. Один фосфор береги, лишний с протоном даст серу', s: 'фосфор', d: s.has('15,16') },
      { t: 'Накопить ядра до взрыва звезды', h: `${ST_GOAL}: накопи, пока звезда горит${this.rs.syn ? ' (углерод куёт закон, кислород и азот ты)' : ''}. Потом звезда взорвётся и разнесёт их по Вселенной`, items: Object.entries(ST_NEED).map(([k, m]) => [`${NUC_NAME[k][0]} ${Math.min(n(k), m)}/${m}`, n(k) >= m]), pr: Object.entries(ST_NEED).reduce((a, [k, m]) => a + Math.min(n(k), m), 0), s: 'сверхновая', d: Object.keys(ST_NEED).every(k => n(k) >= ST_NEED[k]) },
    ];
  },
  starPool() {
    return [
      { t: 'зажечь звезду за 0:15', ok: () => this.ignAt !== null && this.ignAt <= 15, bad: () => this.ignAt === null && this.clock > 15 },
      { t: 'звезда массой больше 40', ok: () => (this.Ms ?? 0) >= 40, bad: () => this.Ms !== null && this.Ms < 40, grp: 'mass' },
      // лёгкая звезда — своя награда (REVIEW_DESIGN §5 п. 9): недра прохладнее, барьер выше, но успеть к сверхновой — ★.
      // Зажечь своей рукой: схлопнувшееся само облако (8 M☉) не в счёт
      { t: `лёгкая звезда массой до ${ST_LIGHT} дошла до сверхновой`, ok: () => this.doneAt !== null && !this.failed && !this.autoIgn && (this.Ms ?? 99) <= ST_LIGHT, grp: ['mass', 'pace'] },
      { t: 'выковать серу ³²S', ok: () => this.seen.has('16,16') },
      { t: 'без отскоков от барьера', bad: () => this.st.bounce > 0, atEnd: true },
      { t: 'без разбитых ⁸Be', bad: () => this.st.shat > 0, atEnd: true },
      { t: `быстрее ${fmtClock(ST_PAR)}`, bad: () => this.clock > ST_PAR, atEnd: true, grp: 'pace' }, // с «лёгкой» не в паре: та живёт дольше норматива
      { t: 'к сверхновой кислорода больше, чем углерода', bad: () => this.doneAt !== null && !this.st.oc, atEnd: true },
    ];
  },
  tickStars(end) { tickStars(this.stars, end, () => { this.kn += 10; this.float(P.x, P.y - 2, '★ +10 ✦', [255, 215, 110], 17); }, this.failed); },
  tally() {
    const n = this.made.hand + this.made.auto;
    return { name: 'Звёзды', rows: [['⏱ уровень', fmtClock(this.doneAt ?? this.clock)], ['¹²C · ¹⁶O · ¹⁴N · ³¹P · ³²S', `${this.cnt('6,6')} · ${this.cnt('8,8')} · ${this.cnt('7,7')} · ${this.cnt('15,16')} · ${this.cnt('16,16')}`], ['выковано рогаткой', this.made.hand], ['выковано звездой', this.made.auto], ...(this.starN ? [[this.failed ? 'звёзд сгорело' : 'звёзд до цели', this.starN + 1]] : []), ...(this.first ? [['с первой звезды', '+' + ST_FIRST, 'tb']] : [])], auto: [this.made.auto, n], stars: this.stars };
  },
  cheat() {
    this.cheated = true;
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
    if (this.well) this.drawGauge(al);
    for (const o of this.o) {
      this.drawNuc(o, al);
      if (o.Z === 4 && !o.dead) { const [sx, sy] = W2S(o.x, o.y); arc(sx, sy, (o.rad + .25) * z, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(o.life / BE_LIFE, 0, 1), [255, 140, 110], .85 * al, 2.5); }
    }
    ctx.globalAlpha = 1;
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
    const top2 = over ? 'перебор: свет сдует газ' : inB ? `отпускай: звезда массой ${this.massOf(mu)}` : 'мало массы';
    const mineHe = this.gas.reduce((s, g) => s + +(!!g.own && (g.he || g.li) && Math.hypot(g.x - this.well.x, g.y - this.well.y) < ST_NEAR), 0);
    if (mineHe) label(`твоего гелия в комке: ${mineHe}`, wx, wy - R - 32, 12, GOLD, .85 * al, 700);
    label(top2, wx, wy - R - 14, 14, over ? [255, 140, 110] : inB ? GOLD : [200, 210, 230], .9 * al, 800);
    // и сколько она проживёт: выбор массы — это выбор между жаром недр и временем
    const lf = fmtClock(lerp(ST_LIFE[0], ST_LIFE[1], mu));
    if (inB) label(mu < 1 / 3 ? `лёгкая: живёт ${lf}, но кислород сделать трудно` : mu > 2 / 3 ? `тяжёлая: горячо, но живёт ${lf}` : `средняя: живёт ${lf}`, wx, wy + R + 16, 12, c, .8 * al, 700);
  },
  drawPlayer(al) {
    ctx.globalAlpha = al;
    if (this.phase === 'core') this.sl.draw(al);
    if (G.started && !G.paused && !G.prev && this.doneAt === null) {
      if (this.phase === 'gas' && !this.well && Tips.ok('stars:gas')) { labelIn('зажми и веди: газ соберётся в комок, отпусти в золотой полосе', G.W / 2, G.H * .62, 15, [255, 255, 255], (.75 + .2 * Math.sin(G.T * 4)) * al, 700); ghostSweep(G.W / 2, G.H * .62 - 80, al); }
      if (this.phase === 'core' && this.sl.shots === 0 && !this.sl.held) {
        // цель держится, пока жива и видна (Pin): ⁸Be появился — кольцо переходит на него, иначе не прыгает между ⁴He
        const beIn = (/** @type {any} */ o) => o.Z === 4 && inView(o.x, o.y);
        const be = Pin.get('stars:be', o => this.o.includes(o) && inView(o.x, o.y) && (o.Z === 4 || (nkey(o) === '2,2' && !this.o.some(beIn))),
          () => this.o.find(beIn) || this.o.find(o => nkey(o) === '2,2' && o.age > .3 && inView(o.x, o.y)));
        if (!be) labelIn('гелия пока нет: водород выгорает в гелий, жди', G.W / 2, G.H * .62, 14, [255, 225, 150], .8 * al, 700);
        if (be && Tips.ok('stars:sling')) { const [sx, sy] = W2S(be.x, be.y), r = be.rad * cam.z + 8 + 3 * Math.sin(G.T * 5); ring(sx, sy, r, GOLD, .8 * al, 2); tipLine(be.Z === 4 ? 'брось в бериллий в кольце ещё гелий' : 'зажми гелий в кольце, оттяни и отпусти в другой', al);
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
    if (!G.prev) hudTask(al, this.tk, 'УРОВЕНЬ 4', this.steps(), this.stars, 'Сверхновая!');
    // звезда горит: её масса и сколько ей осталось (последние 20 с — красным)
    // под строкой — полоска горючего: у тяжёлой тает на глазах (цейтнот — её цена)
    if (this.phase === 'core' && this.doneAt === null && !G.prev) {
      const r = Math.max(0, this.rest()), hot = r < ST_WARN, y = aboveShop() - 6, w = Math.min(240, G.W * .5), f = clamp(r / this.life, 0, 1);
      const c = hot ? [255, 140, 110] : this.col(1), a = al * (r < 10 ? .6 + .4 * Math.sin(G.T * 8) : 1);
      label(`звезда массой ${this.Ms} · взрыв через ${fmtClock(r)}`, G.W / 2, y, hot ? 16 : 14, c, .9 * a, 800);
      ctx.globalAlpha = 1; ctx.fillStyle = rgb([255, 255, 255], .14 * al); ctx.fillRect(G.W / 2 - w / 2, y + 11, w, 4);
      ctx.fillStyle = rgb(c, .85 * a); ctx.fillRect(G.W / 2 - w / 2, y + 11, w * f, 4);
    }
    hudBanner(this.banner, 'УРОВЕНЬ 4 · 100 млн лет', 'Звёзды', 'Ядра водорода и гелия стали атомами. Сожми их облако в звезду и выкуй новые ядра: углерод, кислород, азот и фосфор', al, 'из лёгких ядер в жаре звезды выйдут тяжёлые');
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
