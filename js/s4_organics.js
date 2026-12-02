"use strict";
/* Уровень 7. Органика — мир РНК (прототип, автор 30.11: «давай прототипировать следующий уровень после молекул»).
   Бульон «Молекул» — сырьё: каждое его соединение здесь — горсть частей (CARRY_K.organics): оснований A, U, G, C и остовов
   (сахар рибоза с фосфатом). Масштаб — лужа на берегу, рогатка та же.
   - Основание в остов — нуклеотид (автор 30.11: «непонятно, как в РНК появились ACGU, будто пропущен этап нуклеотиды»).
     Букву, собранную руками, лужа дальше собирает сама (сделанное — образец); остальные — сначала руками.
   - Сборка с исходом (автор 01.12: «этап искусственный, не предполагает вариаций»; выбрал «дефицит» и «бросок решает»):
     остов крутится, у него светлая дуга-метка; основание со стороны метки — ровный нуклеотид, мимо — кривой. Кривой
     встаёт и в цепочку, и в пару (автор 02.12: «кривые тоже должны встраиваться в матрицу, но с отрицательными эффектами
     и шансом разрыва или распада»): звенья с ним слабые, пара напротив кривого через раз выходит кривой (изъян
     переходит в копию), в тепле кривой в цепочке может распасться на букву и остов и порвать её; свободный кривой
     в тепле распадается всегда. Лужа собирает вслепую: половина кривых.
     В каждой луже одна пара букв частая, другая редкая: копия ест те же буквы, так что матрица из редких крепкая,
     но букв на восемь копий может не хватить. Счёт оснований — над лавкой.
   - Нуклеотид в нуклеотид — связь: цепочка. Нуклеотид в конец цепочки (3′, кольцо) — цепочка длиннее.
   - Цепочка из O_TPL и длиннее — матрица: вдоль неё встают пары, по одной от начала. A пара только U, G — только C;
     не та буква отскакивает. Достроил все пары — двойная нить.
   - Тепло и холод чередуются (сутки, приливы): в тепле двойная нить расходится — копия становится второй цепочкой,
     и обе — матрицы. Так копий 1 → 2 → 4 → 8: самокопирование.
   - Законы: «Спаривание» — Вселенная сама ставит подходящую букву в следующую пару (медленно, только в прохладе);
     «Глина» — сама сцепляет свободные нуклеотиды и наращивает короткие цепочки.
   - Лужа пересыхает за O_LIFE с: не успел — уровень кончается без бонуса. Цель — O_GOAL цепочек твоего рода. */
const NT = /** @type {Record<string, RGB>} */ ({ A: [255, 120, 110], U: [255, 215, 110], G: [120, 230, 150], C: [120, 180, 255] });
const NT_L = ['A', 'U', 'G', 'C'], PAIR = /** @type {Record<string, string>} */ ({ A: 'U', U: 'A', G: 'C', C: 'G' });
// O_R — радиус нуклеотида; O_D — шаг цепочки; O_PW — расстояние до пары; O_POOL — радиус лужи; O_VIEW — поле зрения
const O_R = 1, O_D = 2.2, O_PW = 2.3, O_POOL = 46, O_VIEW = 14, O_MAX = 10, O_TPL = 5;
// бросок: O_VMAX — полная рогатка, O_EA — слабее отскакивает (барьер связи)
const O_VMAX = 36, O_EA = 9;
// тепло и холод: O_COOL с прохлады (пары держатся), O_WARM с тепла (двойные нити расходятся)
const O_COOL = 20, O_WARM = 6;
// сырьё: без «Молекул» — O_START нуклеотидов; меньше O_LOW свободных — приток с берега по одному раз в O_DRIP с
const O_START = 54, O_LOW = 14, O_DRIP = 3;
// приток всегда (автор 02.12: «хочется, чтобы был всегда приток материалов для нуклеотидов, возможно от самих матриц
// или их пар; идея, чтобы бульон весь заполнился в какой-то момент»): берег — часть раз в O_DRIP с, пока мало, и раз
// в O_DRIP_ON с, когда хватает; каждая матрица раз в O_FEED с рождает рядом букву, нужную её копии, и остов (двойная
// нить — вдвое чаще); до O_FULL свободных частей в луже — дальше лужа полна
const O_DRIP_ON = 6, O_FEED = 6, O_FULL = 240;
// остовы — из фосфата бульона (автор 30.11: «раз есть фосфаты, значит фосфор и серу где-то надо создать»): каждый HPO₃
// ×CARRY_K, и в луже он кольцо из трёх фосфатов (триметафосфат) — O_RING остовов; основания — из прочих соединений ×CARRY_K
const O_RING = 3;
// сборка нуклеотидов: собранную руками букву лужа собирает сама — раз в O_NAUTO с, основание и остов не дальше O_NAUTO_R
const O_NAUTO = 1.5, O_NAUTO_R = 8;
// метка остова: O_SOCK — полуширина дуги (рад), O_SPIN — как быстро остов крутится (до, рад/с); O_CROOK — доля кривых у лужи;
// O_CROOK_HP — во сколько слабее звено с кривым нуклеотидом
const O_SOCK = 1.15, O_SPIN = .5, O_CROOK = .5, O_CROOK_HP = .4;
// кривой в цепочке: O_CROOK_COPY — доля кривых пар напротив него; O_CROOK_DECAY — шанс распада за секунду тепла
// (за фазу тепла O_WARM ≈ 30 %)
const O_CROOK_COPY = .5, O_CROOK_DECAY = .06;
// закон «Сахар» (автор 02.12: «бывает, что букв очень много, а остовов у них нет»): раз в O_SUGAR с Вселенная варит остов
// к свободной букве и собирает нуклеотид вслепую — кривой с долей O_CROOK; в лавке после первой цепочки, когда свободных
// букв хотя бы на O_SUGAR_GAP больше, чем остовов
const O_SUGAR = 2, O_SUGAR_GAP = 4;
// дефицит: частая пара букв (A и U или G и C, по забегу) — по O_RICH оснований каждая, редкая — остальное
const O_RICH = .32;
// что Вселенная собирает сама (лужа, «Спаривание», «Глина»), подплывает к месту со скоростью O_FLY_V (автор 01.12:
// «элемент просто исчезает и прикрепляется, кажется, будто отрастает автоматом»)
const O_FLY_V = 20;
// лужа сохнет за 8 минут (было 7: сборка с исходом и дефицит букв — бот проходил на пределе, 01.12)
const O_LIFE = 480, O_WARN = 30, O_GOAL = 8, O_COST = [25, 40, 30], O_AUTO = 2.5;
const O_STAR_T = 300;
// Свойства пары соседних букв — звена цепочки (автор 30.11: «разные матрицы действительно разные»; GA и AG одно и то же).
// hp — прочность (сумма по звеньям: в тепле цепочка тает, на нуле лопается по самому слабому звену), sp — скорость (среднее:
// так быстро закон «Спаривание» копирует эту матрицу, так живо она плавает), mt — плавление (сумма, секунды тепла, чтобы
// двойная нить разошлась: крепкая G–C может пережить целую фазу тепла), rot — вращение (рад/с со знаком, сумма: матрица
// крутится сама; звенья крутят в разные стороны и могут гасить друг друга), fx — особое свойство
const LINK = /** @type {Record<string, { hp: number, sp: number, mt: number, rot: number, n: string, fx?: string }>} */ ({
  CG: { hp: 3, sp: .6, mt: 2, rot: .15, n: 'крепко, медленно' }, GG: { hp: 2.5, sp: .8, mt: 1.5, rot: .25, n: 'крепко' }, CC: { hp: 2.5, sp: .8, mt: 1.5, rot: -.25, n: 'крепко' },
  AU: { hp: 1, sp: 1.5, mt: .5, rot: -.15, n: 'быстро, хрупко' }, AA: { hp: 1, sp: 1.3, mt: .5, rot: .4, n: 'быстро, крутит' }, UU: { hp: 1, sp: 1.3, mt: .5, rot: -.4, n: 'быстро, крутит' },
  AG: { hp: 1.5, sp: 1, mt: 1, rot: .3, n: 'магнит', fx: 'mag' }, AC: { hp: 1.5, sp: 1, mt: 1, rot: -.1, n: 'ремонт', fx: 'fix' },
  GU: { hp: 1.5, sp: 1, mt: 1, rot: .1, n: 'шатание', fx: 'wob' }, CU: { hp: 1.5, sp: 1, mt: 1, rot: -.3, n: 'цепкость', fx: 'grip' },
});
// особые свойства: значок у матрицы, имя и что делает (стоп-кадр при первом появлении)
const FX = /** @type {Record<string, [string, string, string]>} */ ({
  mag: ['◎', 'Магнит', 'звено G–A притягивает нужную букву к паре'],
  fix: ['✚', 'Ремонт', 'звено A–C в прохладе чинит цепочку'],
  wob: ['≈', 'Шатание', 'звено G–U принимает пару G·U: копия легче, но другая'],
  grip: ['⚓', 'Цепкость', 'звено C–U держит недостроенную копию в тепле'],
});
const linkK = (/** @type {string} */ a, /** @type {string} */ b) => [a, b].sort().join('');
// O_HYD — сколько прочности в секунду тепла теряет одиночная цепочка (двойная — вдвое меньше); O_FIX — ремонт за звено A–C в прохладе;
// O_MAG — тяга магнита за звено G–A (радиус O_MAG_R)
const O_HYD = .35, O_FIX = .15, O_MAG = 1.2, O_MAG_R = 10;

const Orgs = {
  key: 'organics', name: 'Органика', bg: [6, 30, 30], sling: true,
  controls: 'Букву в остов: нуклеотид · нуклеотид: в другой, в конец или в пару · зажать связь: разорвать',
  gest() { return { obj: 'буква или нуклеотид: оттянуть, отпустить · связь цепочки: зажать, разорвать', empty: 'тянуть: карта' }; },

  enter(prev) {
    this.n = []; this.ch = []; this.floats = []; this.t = 0; this.clock = 0; this.doneAt = null; this.endCd = -1; this.advanced = false; this.cheated = false; this.failed = false;
    this.kn = 0; this.uni = []; this.uniOff = new Set(); this.spent = 0; this.res = new Set(); this.tk = {}; this.banner = -1.5; this.autoCd = 1; this.dripT = O_DRIP;
    this.st = { bonds: 0, ext: 0, pairs: 0, bad: 0, dup: 0, split: 0, hand: 0, auto: 0, cleanDup: 0, long: 0, tear: 0, pop: 0, best: 0, swept: 0, ntHand: 0, ntAuto: 0, crook: 0, crookAuto: 0, decay: 0, crookCopy: 0 }; this.made = new Set(); this.nAutoT = O_NAUTO; this.sugarT = O_SUGAR; this.sugarSeen = false; this.fullShown = false; this.propsShown = false; this.warm = false; this.cyc = 0; this.warned = false; this.life = O_LIFE;
    P.vx = P.vy = 0; if (!prev) P.x = P.y = 0;
    this.C = { x: P.x, y: P.y };
    // сырьё из бульона: каждое соединение — горсть частей (×CARRY_K): фосфат HPO₃ — остовы (кольцо из O_RING), прочие — основания
    const soup = prev && prev.soupList ? prev.soupList.length : null, K = CARRY_K.organics;
    const phos = prev && prev.soupList ? prev.soupList.filter((/** @type {any} */ x) => x.f === 'HPO₃').length : 0;
    this.fromSoup = soup; this.phos = phos;
    this.startN = soup === null ? O_START : Math.max(O_LOW, (soup - phos) * K);
    this.startS = soup === null ? O_START : phos ? phos * K * O_RING : O_LOW;
    this.rich = Math.random() < .5 ? ['A', 'U'] : ['G', 'C']; this.poor = NT_L.filter(l => !this.rich.includes(l)); this.poorShown = false; this.crookShown = false;
    const at = () => { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * O_POOL * .8; return [this.C.x + Math.cos(a) * d, this.C.y + Math.sin(a) * d]; };
    const nr = Math.round(this.startN * O_RICH), np = Math.floor((this.startN - 2 * nr) / 2); // частых по nr, редких по np, остаток — частым
    const B = [...Array(nr).fill(this.rich[0]), ...Array(nr).fill(this.rich[1]), ...Array(np).fill(this.poor[0]), ...Array(np).fill(this.poor[1])];
    while (B.length < this.startN) B.push(this.rich[B.length % 2]);
    for (const l of B) { const [bx, by] = at(); this.addPart('b', l, bx, by); }
    for (let i = 0; i < this.startS; i++) { const [sx, sy] = at(); this.addPart('s', '', sx, sy); }
    const parts = `оснований ${this.startN}, остовов ${this.startS}`;
    this.startMsg = soup === null ? `с нуля: в луже ${parts}`
      : !soup ? `бульон пуст: ${parts}, остальное принесёт берег`
        : `из бульона ×${K}: ${phos ? `фосфатов ${phos}, каждый кольцом из ${O_RING}: остовов ${this.startS}` : `фосфата нет: остовов ${this.startS}, их принесёт берег`} · прочих соединений ${soup - phos}: оснований ${this.startN}`;
    this.startMsg += ` · много ${this.rich.join(' и ')}, мало ${this.poor.join(' и ')}`;
    this.shown = false;
    this.stars = pickStars(this.starPool());
    this.sl = new Sling(this);
  },
  addNt(l, x, y) { const o = { k: 'nt', l, x, y, vx: randn() * .8, vy: randn() * .8, age: 0, dead: false, thrown: 9, held: false, bad: 0 }; this.n.push(o); return o; },
  // часть нуклеотида: 'b' — основание (буква), 's' — остов (сахар рибоза с фосфатом)
  addPart(k, l, x, y) { const o = this.addNt(l, x, y); o.k = k; if (k === 's') { o.a = Math.random() * TAU; o.w = (Math.random() * 2 - 1) * O_SPIN; } return o; },
  // основание с берега: частые буквы чаще
  letter() { return Math.random() < 2 * O_RICH ? this.rich[Math.floor(Math.random() * 2)] : this.poor[Math.floor(Math.random() * 2)]; },
  // сколько в луже: свободные основания по буквам (с ровными нуклеотидами этой буквы) и остовы
  stock() {
    const n = /** @type {Record<string, number>} */ ({ A: 0, U: 0, G: 0, C: 0 }); let s = 0;
    for (const o of this.n) { if (o.dead) continue; if (o.k === 's') s++; else if (o.k === 'b' || !o.cr) n[o.l]++; }
    return { n, s };
  },
  // основание село в сахар со стороны метки? h.bx, h.by — где был брошенный в миг касания, h.tt — через сколько секунд
  /** @param {any} b @param {any} h */
  straight(b, h) {
    const bx = h.bx ?? b.x, by = h.by ?? b.y, tt = h.tt || 0, sb = b.k === 's', s = sb ? b : h.o;
    const ang = (s.a || 0) + (s.w || 0) * tt, d = sb ? Math.atan2(h.o.y - by, h.o.x - bx) : Math.atan2(by - h.o.y, bx - h.o.x);
    return Math.abs(Math.atan2(Math.sin(d - ang), Math.cos(d - ang))) < O_SOCK;
  },
  // основание + остов — нуклеотид; руками и ровно — буква «сделана»: дальше лужа собирает её сама; cr — кривой
  /** @param {any} a @param {any} o @param {boolean} me @param {boolean} [cr] */
  assemble(a, o, me, cr = false) {
    const l = a.k === 'b' ? a.l : o.l, x = o.x, y = o.y;
    a.dead = o.dead = true; const n = this.addNt(l, x, y); n.age = 1; n.vx = (a.vx + o.vx) * .15; n.vy = (a.vy + o.vy) * .15; n.cr = cr;
    fxRing(x, y, 1.2, cr ? [255, 150, 90] : NT[l], 5, .35); Sfx.play(cr ? 'fizzle' : 'snap');
    if (cr) { if (me) { this.st.crook++; this.float(x, y - 1.5, `кривой ${l}: бей со светлой дуги`, [255, 170, 110], 13); } else this.st.crookAuto++; }
    else if (me) {
      const fresh = !this.made.has(l); this.made.add(l); this.st.ntHand++; this.kn += 1; Tips.did('organics:nt');
      this.float(x, y - 1.5, fresh ? `нуклеотид ${l}: дальше лужа соберёт сама` : `нуклеотид ${l}`, NT[l], 13);
      this.spot(n, 'Нуклеотид', 'основание, сахар и фосфат. Фосфат цепляет сахар соседа: так растёт цепочка');
    } else this.st.ntAuto++;
    return n;
  },
  // лужа повторяет: ближайшие основание сделанной буквы и остов — в нуклеотид
  autoNt() {
    const S = this.n.filter(o => this.idle(o) && o.k === 's' && !(o.res && o.res.fly)); let best = null, bd = O_NAUTO_R;
    for (const b of this.n) { if (!this.idle(b) || b.k !== 'b' || !this.made.has(b.l)) continue; for (const s of S) { const d = Math.hypot(b.x - s.x, b.y - s.y); if (d < bd) { bd = d; best = [b, s]; } } }
    if (!best) return;
    const [b, s] = best; s.res = b;
    this.flyTo(b, () => s.dead || s.held ? null : [s.x, s.y], () => {
      if (s.dead || b.dead) return;
      const n = this.assemble(b, s, false, Math.random() < O_CROOK);
      this.spot(n, 'Лужа повторяет', 'твою букву лужа теперь собирает сама, вслепую: часть выходит кривой. Другие буквы: сначала руками');
    });
  },
  // матрица кормит лужу: рядом рождаются буква, нужная её копии (пара случайной её буквы), и остов
  /** @param {number} dt */
  feed(dt) {
    for (const c of this.ch) {
      if (c.dead || !this.isTpl(c)) continue;
      if ((c.feedT = (c.feedT || 0) + dt * (c.cp && c.cp.length === c.s.length ? 2 : 1)) < O_FEED) continue;
      c.feedT = 0;
      const [x, y] = this.pos(c, Math.floor(Math.random() * c.s.length)), a = Math.random() * TAU, l = PAIR[c.s[Math.floor(Math.random() * c.s.length)]];
      const b = this.addPart('b', l, x + Math.cos(a) * 3.5, y + Math.sin(a) * 3.5), s = this.addPart('s', '', x - Math.cos(a) * 3.5, y - Math.sin(a) * 3.5);
      b.age = s.age = 0; b.thrown = s.thrown = 9;
      if (inView(x, y, 0)) { fxRing(x, y, 2.5, [150, 220, 255], 8, .4); this.spot(b, 'Матрица кормит лужу', 'вокруг матрицы реакции идут быстрее: рядом рождаются буквы для её копии и остовы. Больше матриц, полнее лужа'); }
    }
  },
  // закон «Сахар»: букв больше, чем остовов, — рядом со свободной буквой рождается остов, подплывает и собирает нуклеотид вслепую
  autoSugar() {
    const B = this.n.filter(o => this.idle(o) && o.k === 'b' && o.thrown > 3), ns = this.n.filter(o => this.idle(o) && o.k === 's').length;
    if (B.length <= ns) return; // остовов хватает: их соберёт лужа или рука
    const b = B[Math.floor(Math.random() * B.length)], a = Math.random() * TAU;
    const s = this.addPart('s', '', b.x + Math.cos(a) * 3, b.y + Math.sin(a) * 3); s.age = 0;
    Uni.pay(this, 'sugar', 1);
    this.flyTo(s, () => this.idle(b) ? [b.x, b.y] : null, () => {
      if (s.dead || b.dead || !this.idle(b)) return;
      const n = this.assemble(b, s, false, Math.random() < O_CROOK);
      this.spot(n, 'Сахар', 'Вселенная варит остов к свободной букве и собирает нуклеотид вслепую: половина выходит кривой');
    });
  },
  // подплыть к цели: to() — где она сейчас (null — цели нет, полёт отменён), done — что случится по прибытии
  /** @param {any} o @param {() => number[] | null} to @param {() => void} done */
  flyTo(o, to, done) {
    const p = to(); if (!p) return false;
    o.fly = { t: 0, T: clamp(Math.hypot(p[0] - o.x, p[1] - o.y) / O_FLY_V, .4, 1.2), x0: o.x, y0: o.y, to, done }; return true;
  },
  // свободное: не в руке и не в полёте
  /** @param {any} o */
  idle(o) { return !o.dead && !o.held && !o.fly; },
  float(x, y, txt, c = [140, 220, 255], sz = 13) { this.floats.push({ x, y, t: 0, txt, c, sz }); Fly.from(x, y, txt); },

  // ---------- геометрия цепочки ----------
  // i-й нуклеотид цепочки (x, y — её середина); пара i — сбоку, на расстоянии O_PW
  pos(c, i, a = c.a) { const k = (i - (c.s.length - 1) / 2) * O_D; return [c.x + Math.cos(a) * k, c.y + Math.sin(a) * k]; },
  slot(c, i, a = c.a) { const [x, y] = this.pos(c, i, a); return [x - Math.sin(a) * O_PW, y + Math.cos(a) * O_PW]; },
  isTpl(c) { return c.s.length >= O_TPL; },
  // следующая пара матрицы (индекс) или −1
  nextSlot(c) { return this.isTpl(c) && !this.warm && (!c.cp || c.cp.length < c.s.length) ? (c.cp ? c.cp.length : 0) : -1; },
  // kr — какие буквы цепочки кривые
  newChain(s, x, y, a, mine, gen, kr = s.map(() => false)) {
    const c = { s, kr, x, y, a, vx: 0, vy: 0, w: 0, cp: null, mine, gen, age: 0, dead: false, bad: 0, hand: 0, held: false, thrown: 9, heat: 0, lawT: 0, hp: 0, pr: /** @type {any} */ (null) };
    c.pr = this.props(c); c.hp = c.pr.hp; this.ch.push(c); return c;
  },
  // свойства цепочки по звеньям: прочность, скорость, плавление, особые (сколько звеньев каждого)
  props(c) {
    const L = c.s.slice(1).map((l, i) => LINK[linkK(c.s[i], l)]), fx = /** @type {Record<string, number>} */ ({});
    for (const k of L) if (k.fx) fx[k.fx] = (fx[k.fx] || 0) + 1;
    return { hp: L.reduce((s, k, i) => s + k.hp * this.crK(c, i + 1), 0), sp: L.length ? L.reduce((s, k) => s + k.sp, 0) / L.length : 1, mt: L.reduce((s, k) => s + k.mt, 0), rot: Math.round(L.reduce((s, k) => s + k.rot, 0) * 100) / 100, fx };
  },
  // звено перед буквой i: с кривым нуклеотидом — слабее
  crK(c, i) { return c.kr && (c.kr[i - 1] || c.kr[i]) ? O_CROOK_HP : 1; },
  // буквы, что встают напротив t: своя пара; с шатанием — ещё G·U
  fits(c, t, l) { return l === PAIR[t] || (!!c.pr.fx.wob && ((t === 'G' && l === 'U') || (t === 'U' && l === 'G'))); },
  // разорвать цепочку перед звеном k (1…длина−1): куски — цепочки, одиночки — свободные нуклеотиды; копия — врассыпную; hpK — доля прочности кускам
  cut(c, k, hpK = -1) { return this.pieces(c, [[0, k], [k, c.s.length]], hpK); },
  // цепочка распадается на куски [от, до) — что вне кусков, пропадает (о нём заботится зовущий)
  /** @param {any} c @param {number[][]} R @param {number} [hpK] */
  pieces(c, R, hpK = -1) {
    const pts = c.s.map((/** @type {any} */ _, /** @type {number} */ i) => this.pos(c, i)), frac = hpK >= 0 ? hpK : c.pr.hp > 0 ? clamp(c.hp / c.pr.hp, 0, 1) : 1;
    this.dropCopy(c);
    c.dead = true; this.ch = this.ch.filter(q => q !== c);
    /** @type {any[]} */ const out = [];
    for (const [a, b] of R) {
      if (b <= a) continue;
      const s = c.s.slice(a, b), kr = c.kr.slice(a, b);
      if (s.length === 1) { const o = this.addNt(s[0], pts[a][0], pts[a][1]); o.age = 1; o.vx = randn() * 2; o.vy = randn() * 2; o.cr = kr[0]; continue; }
      const mx = (pts[a][0] + pts[b - 1][0]) / 2, my = (pts[a][1] + pts[b - 1][1]) / 2, d = this.newChain(s, mx, my, c.a, c.mine, c.gen, kr);
      d.hp = d.pr.hp * frac; d.age = 1; d.vx = c.vx + (a ? 1 : -1) * Math.cos(c.a) * 1.5; d.vy = c.vy + (a ? 1 : -1) * Math.sin(c.a) * 1.5; out.push(d);
    }
    return out;
  },
  // недостроенная копия — врассыпную, кривые остаются кривыми
  /** @param {any} c */
  dropCopy(c) {
    if (c.cp) c.cp.forEach((/** @type {string} */ l, /** @type {number} */ i) => { const [x, y] = this.slot(c, i), o = this.addNt(l, x, y); o.age = 1; o.cr = !!(c.cpk && c.cpk[i]); });
    c.cp = null; c.cpk = null;
  },
  // кривой в цепочке распался (тепло): на его месте основание и остов, цепочка рвётся надвое
  /** @param {any} c @param {number} i */
  decay(c, i) {
    const [x, y] = this.pos(c, i), l = c.s[i];
    this.pieces(c, [[0, i], [i + 1, c.s.length]]);
    this.addPart('b', l, x - .6, y).age = 1; this.addPart('s', '', x + .6, y).age = 1;
    this.st.decay++; fxRing(x, y, 1.5, [255, 150, 90], 7, .45); Sfx.play('fizzle');
    if (inView(x, y, 0)) this.float(x, y - 1.5, `кривой ${l} распался: цепочка порвалась`, [255, 160, 120], 13);
    this.spot({ x, y, R: 3 }, 'Распад', 'в тепле кривой нуклеотид может распасться на букву и остов и порвать цепочку. Ровные держатся');
  },
  // твоего рода — матрицы, что вышли из твоих рук (и их копии)
  // кривая матрица тоже в счёт (копируется), но она хрупкая: слабые звенья, распад в тепле
  kin() { return this.ch.filter(c => !c.dead && c.mine && this.isTpl(c)).length; },

  // ---------- рогатка ----------
  bodies() { return this.doneAt !== null ? [] : [...this.n.filter(o => !o.dead && !o.fly && o.age > .3), ...this.ch.filter(c => !c.dead)]; },
  grabR() { return O_R + 14 / cam.z; },
  pickAt(x, y) {
    if (this.doneAt !== null) return null;
    const r = O_R + 14 / cam.z, d = (/** @type {number} */ px, /** @type {number} */ py) => Math.hypot(px - x, py - y);
    const o = this.n.filter(o => !o.dead && !o.fly && o.age > .3 && d(o.x, o.y) < r).sort((u, v) => d(u.x, u.y) - d(v.x, v.y))[0];
    if (o) return o;
    let best = null, bd = O_R + 8 / cam.z;
    for (const c of this.ch) if (!c.dead) for (let i = 0; i < c.s.length; i++) { const [px, py] = this.pos(c, i), q = d(px, py); if (q < bd) { bd = q; best = c; } }
    return best;
  },
  // зажать на связи взятой цепочки — разорвать её
  lpAt(b, x, y) {
    if (!b.s || this.doneAt !== null) return null;
    let k = -1, bd = O_D * .8;
    for (let i = 1; i < b.s.length; i++) { const [p, q] = [this.pos(b, i - 1), this.pos(b, i)], dd = Math.hypot((p[0] + q[0]) / 2 - x, (p[1] + q[1]) / 2 - y); if (dd < bd) { bd = dd; k = i; } }
    if (k < 0) return null;
    const [p, q] = [this.pos(b, k - 1), this.pos(b, k)];
    return { x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2, label: `разорвать ${b.s[k - 1]}–${b.s[k]}`, k };
  },
  lp(b, x, y) {
    const t = this.lpAt(b, x, y); if (!t) return false;
    if (b.kr[t.k - 1] || b.kr[t.k]) Tips.did('organics:crook');
    this.cut(b, t.k); this.st.tear++; Tips.did('organics:tear');
    fxRing(t.x, t.y, 1.2, [255, 170, 120], 6, .4); Sfx.play('snap'); this.float(t.x, t.y - 1.5, `✂ ${t.label.replace('разорвать ', '')}`, [255, 170, 120], 13);
    return true;
  },
  full() { return slingFullPx() / cam.z; },
  vmax() { return O_VMAX; },
  damp() { return .5; },
  hold(b) { b.held = true; b.vx = b.vy = 0; },
  launch(b, vx, vy) { b.held = false; b.vx = vx; b.vy = vy; b.thrown = b.s ? 0 : 0; if (b.s) { b.w = 0; } },
  // во что попадёт нуклеотид, летящий из (x, y): {t: 'nt' | 'end' | 'pair' | 'start', o, i, x, y} или null
  // t — через сколько секунд (пунктир): цепочка повернётся на вращение × t, туда и бить
  // части нуклеотида (основание, остов) и готовое (нуклеотид, цепочка) друг друга не задевают — проходят насквозь
  // (автор 02.12: «основы нуклеотидов и остовы не должны задевать готовые нуклеотиды, сейчас они спотыкаются»)
  touch(b, x, y, t = 0) {
    const r2 = (2 * O_R) * 1.05, part = b.k === 'b' || b.k === 's';
    if (!part) for (const c of this.ch) {
      if (c.dead || c === b) continue;
      const a = c.a + (c.held ? 0 : c.w * t), j = this.nextSlot(c);
      if (j >= 0) { const [sx, sy] = this.slot(c, j, a); if (Math.hypot(sx - x, sy - y) < r2 * 1.15) return { t: 'pair', o: c, i: j, x: sx, y: sy }; }
      if (!c.cp && c.s.length < O_MAX) { const [ex, ey] = this.pos(c, c.s.length, a), [lx, ly] = this.pos(c, c.s.length - 1, a); if (Math.hypot(ex - x, ey - y) < r2 * 1.1 || Math.hypot(lx - x, ly - y) < r2 * .9) return { t: 'end', o: c, i: c.s.length, x: ex, y: ey }; }
      for (let i = 0; i < c.s.length; i++) { const [px, py] = this.pos(c, i, a); if (Math.hypot(px - x, py - y) < r2) return { t: 'side', o: c, i, x: px, y: py }; }
    }
    for (const o of this.n) if (o !== b && this.idle(o) && (o.k === 'nt') === !part && Math.hypot(o.x - x, o.y - y) < r2) return { t: 'nt', o, i: 0, x: o.x, y: o.y, bx: x, by: y, tt: t };
    return null;
  },
  // вердикт удара: [подпись, цвет, получится ли]
  verdict(b, h, v) {
    if (b.k !== 'nt' || (h.t === 'nt' && h.o.k !== 'nt')) { // части нуклеотида: основание только в остов (и наоборот)
      if (h.t !== 'nt') return ['сначала нуклеотид: брось букву в остов', [200, 205, 225], false];
      const ks = [b.k, h.o.k].sort().join('');
      if (ks === 'bs') { const l = b.k === 'b' ? b.l : h.o.l; return v < O_EA ? ['слабо: оттянуть сильнее', [255, 200, 110], false] : this.straight(b, h) ? [`нуклеотид ${l}`, [140, 240, 170], true] : [`криво: ${l} мимо дуги остова`, [255, 170, 110], true]; }
      if (ks === 'bb') return ['буквы не сцепляются: нужен остов', [200, 205, 225], false];
      if (ks === 'ss') return ['остову нужна буква', [200, 205, 225], false];
      return ['сначала нуклеотид: брось букву в остов', [200, 205, 225], false];
    }
    if (h.t === 'side') return ['в бок отскочит: бросай в конец или в пару', [200, 205, 225], false];
    if (h.t === 'pair') {
      const t = h.o.s[h.i], need = PAIR[t];
      if (!this.fits(h.o, t, b.l)) return [`не пара: к ${t} подходит только ${need}`, [255, 140, 120], false];
      if (v < O_EA) return ['слабо: оттянуть сильнее', [255, 200, 110], false];
      if (b.cr) return [`пара ${t}–${b.l}: кривая, слабое звено копии`, [255, 170, 110], true];
      if (h.o.kr[h.i]) return [`пара к кривому ${t}: может выйти кривой`, [255, 200, 130], true];
      return b.l === need ? [`пара ${t}–${b.l}`, [140, 240, 170], true] : [`пара ${t}·${b.l}: шатание, копия выйдет другой`, [130, 220, 255], true];
    }
    if (v < O_EA) return ['слабо: оттянуть сильнее', [255, 200, 110], false];
    if (b.cr || (h.t === 'nt' && h.o.cr)) return h.t === 'end' ? [`криво: ${h.o.s.length + 1}-й, слабое звено`, [255, 170, 110], true] : [`криво: связь ${b.l}–${h.o.l} слабая`, [255, 170, 110], true];
    return h.t === 'end' ? [`в цепочку: ${h.o.s.length + 1}-й`, [140, 240, 170], true] : [`связь ${b.l}–${h.o.l}`, [140, 240, 170], true];
  },
  predict(b, vx, vy) {
    const pts = [[b.x, b.y]], dt = 1 / 60, k = Math.exp(-this.damp() * dt);
    if (b.s) { let x = b.x, y = b.y, ux = vx, uy = vy; for (let n = 0; n < 120; n++) { x += ux * dt; y += uy * dt; ux *= k; uy *= k; if (n % 4 === 3) pts.push([x, y]); } return { pts, x, y, label: 'передвинуть цепочку', c: [200, 205, 225], hit: false }; }
    let x = b.x, y = b.y, ux = vx, uy = vy;
    for (let n = 0; n < 200; n++) {
      x += ux * dt; y += uy * dt; ux *= k; uy *= k;
      if (n % 4 === 3) pts.push([x, y]);
      const h = this.touch(b, x, y, (n + 1) * dt);
      if (h) { pts.push([x, y]); const [label, c] = this.verdict(b, h, Math.hypot(ux, uy)); return { pts, x: h.x, y: h.y, label, c, hit: true }; }
    }
    return { pts, x, y, label: '', c: [200, 205, 225] };
  },

  // ---------- реакции ----------
  /** @param {any} b @param {any} h @param {'hand' | 'auto'} src */
  hit(b, h, src) {
    const v = Math.hypot(b.vx, b.vy), [lab, , ok] = this.verdict(b, h, src === 'auto' ? O_VMAX : v);
    const part = b.k !== 'nt' || (h.t === 'nt' && h.o.k !== 'nt');
    if (ok && part) { this.assemble(b, h.o, src === 'hand', !this.straight(b, h)); return; }
    if (!ok && part && src === 'hand') this.float(h.x, h.y - 1.5, lab, [200, 210, 225], 12);
    if (!ok) { // отскок
      const dx = b.x - h.x, dy = b.y - h.y, L = Math.hypot(dx, dy) || 1; b.vx = dx / L * Math.max(3, v * .4); b.vy = dy / L * Math.max(3, v * .4); b.thrown = 9;
      if (h.t === 'pair' && !this.fits(h.o, h.o.s[h.i], b.l)) { this.st.bad++; h.o.bad++; this.float(h.x, h.y - 1.5, `не пара: к ${h.o.s[h.i]} подходит только ${PAIR[h.o.s[h.i]]}`, [255, 150, 130], 13); this.spot(h.o, 'Пары', 'встаёт только своя пара: A к U, G к C. Так копия повторяет матрицу'); Sfx.play('fizzle'); }
      return;
    }
    b.dead = true; Sfx.play('snap');
    const me = src === 'hand';
    if (h.t === 'nt') { // две буквы — цепочка
      h.o.dead = true; const a = Math.atan2(h.o.y - b.y, h.o.x - b.x);
      const c = this.newChain([b.l, h.o.l], (b.x + h.o.x) / 2, (b.y + h.o.y) / 2, a, me, 0, [!!b.cr, !!h.o.cr]); this.linkNote(c, 1); c.vx = (b.vx + h.o.vx) * .15; c.vy = (b.vy + h.o.vy) * .15; c.hand = me ? 1 : 0;
      this.st.bonds++; this.kn += 1; fxRing(h.x, h.y, 1.5, [140, 240, 170], 6, .4);
      this.float(h.x, h.y - 1.5, `${b.l}–${h.o.l}: цепочка`, [140, 240, 170], 13);
      this.spot(c, 'Цепочка', 'цепочка растёт с одного конца, где кольцо: бросай туда');
    } else if (h.t === 'end') {
      const c = h.o; c.s.push(b.l); c.kr.push(!!b.cr); c.x += Math.cos(c.a) * O_D / 2; c.y += Math.sin(c.a) * O_D / 2; // середина сдвигается: стоящие буквы на местах
      const was = c.pr.hp; c.pr = this.props(c); c.hp += c.pr.hp - was; this.linkNote(c, c.s.length - 1);
      this.st.ext++; this.kn += 1; if (me) c.mine = true; this.st.long = Math.max(this.st.long, c.s.length);
      fxRing(h.x, h.y, 1.2, [140, 240, 170], 5, .35);
      if (me && !this.poorShown && this.poor.includes(b.l)) { this.poorShown = true; const sk = this.stock().n; this.spot(c, 'Редкие буквы', `${this.poor.join(' и ')} мало (${this.poor.map(l => l + ' ' + sk[l]).join(', ')}), ${this.rich.join(' и ')} много. Копия тратит буквы, как в матрице: из редких крепче, но на восемь копий может не хватить. Счёт над лавкой`); }
      if (c.s.length === O_TPL) {
        this.float(h.x, h.y - 1.5, 'матрица: по ней можно копировать', GOLD, 15); this.kn += 5;
        this.spot(c, 'Матрица', `цепочка из ${O_TPL} букв стала образцом. К её буквам встают пары: A к U, G к C`);
      }
    } else if (h.t === 'pair') {
      // пара к кривому через раз выходит кривой: изъян матрицы переходит в копию
      const c = h.o, ck = !!b.cr || (c.kr[h.i] && Math.random() < O_CROOK_COPY); (c.cp || (c.cp = [])).push(b.l); (c.cpk || (c.cpk = [])).push(ck); this.st.pairs++;
      if (ck) { this.st.crookCopy++; if (inView(h.x, h.y, 0)) this.float(h.x, h.y - 1.5, b.cr ? 'кривая пара: слабое звено копии' : `напротив кривого ${c.s[h.i]}: копия кривая`, [255, 170, 110], 12); } this.kn += 2; if (me) this.st.hand++; else this.st.auto++;
      fxRing(h.x, h.y, 1.2, [140, 240, 170], 5, .35);
      if (c.cp.length === c.s.length) {
        this.st.dup++; if (!c.bad) this.st.cleanDup++; this.kn += 10; Sfx.play('upgrade');
        const [mx, my] = this.pos(c, c.s.length / 2); this.float(mx, my - 3, 'двойная нить: в тепле разойдётся надвое', GOLD, 15);
        this.spot(c, 'Двойная нить', 'копия держится за матрицу. В тепле нити разойдутся в две матрицы');
      }
    }
  },
  // звено родилось: подпись свойства; особое — стоп-кадр при первом появлении @param {any} c @param {number} i
  linkNote(c, i) {
    const k = LINK[linkK(c.s[i - 1], c.s[i])], [p, q] = [this.pos(c, i - 1), this.pos(c, i)], x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2;
    if (this.crK(c, i) < 1) { this.float(x, y - 1.2, `${c.s[i - 1]}–${c.s[i]}: кривое, слабое`, [255, 170, 110], 12); return; }
    this.float(x, y - 1.2, `${c.s[i - 1]}–${c.s[i]}: ${k.n}`, k.fx ? [130, 220, 255] : k.hp >= 2.5 ? [200, 220, 255] : [255, 225, 150], 12);
    if (k.fx && this.st.dup > 0) this.spot({ x, y, R: 3 }, FX[k.fx][1], FX[k.fx][2]); // особые звенья — когда копия уже понятна, не стопкой на старте
  },
  // начало тепла: недостроенная копия рассыпается (кроме цепких), её буквы снова свободны
  melt() {
    // свободный кривой нуклеотид распадается обратно: основание и остов
    for (const o of this.n) if (!o.dead && !o.held && o.k === 'nt' && o.cr) { o.dead = true; this.addPart('b', o.l, o.x - .6, o.y).age = 1; this.addPart('s', '', o.x + .6, o.y).age = 1; }
    for (const c of this.ch) if (!c.dead && c.cp && c.cp.length < c.s.length && !c.pr.fx.grip) this.dropCopy(c);
  },
  // двойная нить набрала тепла (плавление) — расходится: копия становится цепочкой (её буквы — пары матрицы), обе — матрицы
  split() { for (const c of [...this.ch]) if (!c.dead && c.cp && c.cp.length === c.s.length) this.splitOne(c); },
  splitOne(c) {
    {
      const nx = -Math.sin(c.a), ny = Math.cos(c.a), sx = c.x + nx * O_PW, sy = c.y + ny * O_PW, d = this.newChain(c.cp.slice(), sx, sy, c.a, c.mine, c.gen + 1, c.cp.map((/** @type {string} */ _, /** @type {number} */ i) => !!(c.cpk && c.cpk[i])));
      d.vx = nx * 2.4; d.vy = ny * 2.4; c.vx -= nx * 1.2; c.vy -= ny * 1.2; c.cp = null; c.cpk = null; c.bad = 0; c.heat = 0;
      this.st.split++; this.kn += 5; fxRing(sx, sy, 2, [255, 190, 120], 9, .5); this.st.best = Math.max(this.st.best, d.pr.hp, c.pr.hp);
      this.float(sx, sy - 3, 'нити разошлись: две матрицы', [255, 210, 150], 14);
      this.spot(d, 'Самокопирование', 'одна цепочка даёт две, две дают четыре: каждая копия тоже матрица');
    }
  },
  // закон «Спаривание»: подходящую букву — в следующую пару ближайшей матрицы; «Глина»: свободное — в цепочку
  autoChem(dt) {
    // «Спаривание»: каждая матрица — в своём темпе (⚡ скорость её звеньев)
    if (this.res.has('pair') && Uni.on(this, 'pair') && !this.warm) for (const c of [...this.ch]) {
      if (c.dead || this.nextSlot(c) < 0) continue;
      if ((c.lawT += dt * c.pr.sp) < O_AUTO || (c.in && c.in.fly)) continue; // темп закона — тот же: часы идут и пока буква в пути
      c.lawT = 0;
      const j = this.nextSlot(c), need = PAIR[c.s[j]], [sx, sy] = this.slot(c, j);
      const o = this.n.filter(o => this.idle(o) && o.k === 'nt' && !o.cr && o.l === need && o.thrown > 3).sort((a, b) => Math.hypot(a.x - sx, a.y - sy) - Math.hypot(b.x - sx, b.y - sy))[0];
      if (o && this.flyTo(o, () => c.dead || this.nextSlot(c) !== j ? null : this.slot(c, j), () => { const [x, y] = this.slot(c, j); this.hit(o, { t: 'pair', o: c, i: j, x, y }, 'auto'); })) { c.in = o; Uni.pay(this, 'pair', 1); }
    }
    if ((this.autoCd -= dt) > 0) return; this.autoCd = O_AUTO;
    if (this.res.has('clay') && Uni.on(this, 'clay')) {
      const c = this.ch.find(c => !c.dead && !c.cp && c.s.length < O_TPL && !(c.in && c.in.fly));
      const free = this.n.filter(o => this.idle(o) && o.k === 'nt' && !o.cr && o.thrown > 3); // глина берёт только ровные
      if (c && free.length) {
        const o = free[Math.floor(Math.random() * free.length)], n = c.s.length;
        if (this.flyTo(o, () => c.dead || c.cp || c.s.length !== n ? null : this.pos(c, n), () => { const [x, y] = this.pos(c, n); this.hit(o, { t: 'end', o: c, i: n, x, y }, 'auto'); })) { c.in = o; Uni.pay(this, 'clay', 1); }
      } else if (free.length >= 2) {
        const o = free[0], q = free.find(x => x !== o && Math.hypot(x.x - o.x, x.y - o.y) < 12);
        if (q && this.flyTo(o, () => this.idle(q) ? [q.x, q.y] : null, () => this.hit(o, { t: 'nt', o: q, i: 0, x: q.x, y: q.y }, 'auto'))) { q.res = o; Uni.pay(this, 'clay', 1); }
      }
    }
  },

  update(dt, act) {
    const live = act && G.started;
    this.t += dt;
    if (live) { this.banner += dt; if (this.doneAt === null) this.clock += dt; }
    if (live && !this.shown && !G.prev) { this.shown = true; msg(this.startMsg[0].toUpperCase() + this.startMsg.slice(1), 6); this.spot({ x: P.x, y: P.y, R: 6 }, 'Основания и остовы', 'основания A, U, G, C сами не сцепляются. Брось букву в остов, сахар с фосфатом, со светлой дуги: выйдет нуклеотид'); }
    // свойства матрицы — после первой копии, в прохладе (не стопкой со «Матрицей»)
    if (live && !this.crookShown && !Spot.on && (this.st.crook > 0 || this.st.ntHand >= 2)) { /* не третьим кадром подряд после первого нуклеотида */ const o = this.n.find(o => !o.dead && o.cr && o.age > .4 && inView(o.x, o.y, 0)); if (o) { this.crookShown = true; this.spot(o, 'Кривой нуклеотид', 'основание село мимо светлой дуги. Кривой встаёт в цепочку и в пару, но звено с ним слабое, изъян переходит в копию, а в тепле кривой может распасться и порвать цепочку'); } }
    if (live && !this.propsShown && this.st.split > 0 && !this.warm && !Spot.on) { this.propsShown = true; const c = this.ch.find(c => !c.dead && this.isTpl(c)); if (c) this.spot(c, 'Свойства матрицы', 'соседние пары букв дают: ♥ прочность, ⚡ скорость копии, ♨ порог тепла, ↻ вращение. Наведи на матрицу, увидишь'); }
    for (const f of this.floats) f.t += dt;
    this.floats = this.floats.filter(f => f.t < 1.8);
    if (live && this.doneAt === null) this.sl.update();
    // тепло и холод
    if (live && this.doneAt === null) {
      this.cyc += dt; const was = this.warm; this.warm = this.cyc % (O_COOL + O_WARM) >= O_COOL;
      if (this.warm && !was) { this.melt(); Sfx.play('segment'); this.spot(REST_AT, 'Тепло и холод', 'в прохладе пары держатся, в тепле нити расходятся и слабеют. Строй, пока прохладно'); }
      for (const c of [...this.ch]) {
        if (c.dead) continue;
        const dup = !!c.cp && c.cp.length === c.s.length;
        if (this.warm) {
          if (dup && (c.heat += dt) >= c.pr.mt) this.splitOne(c);
          if ((c.hp -= O_HYD * dt * (dup ? .5 : 1)) <= 0) { this.pop(c); continue; }
          // кривой в цепочке может распасться (не в руке: что держишь, не рвётся)
          if (!c.held) { const i = c.kr.findIndex((/** @type {boolean} */ k) => k && Math.random() < O_CROOK_DECAY * dt); if (i >= 0) this.decay(c, i); }
        } else if (c.pr.fx.fix) c.hp = Math.min(c.pr.hp, c.hp + O_FIX * c.pr.fx.fix * dt);
      }
    }
    // движение: тепловое дрожание, брошенное летит; лужа держит
    for (const o of this.n) {
      if (o.dead) continue; o.age += dt; o.thrown += dt;
      if (o.k === 's') o.a += o.w * dt; // остов крутится и в руке: метку ловить
      if (o.fly) { // подплывает к месту: плавно, цель могла сдвинуться
        const f = o.fly, p = f.to();
        if (!p) { o.fly = null; continue; }
        f.t += dt; const k = Math.min(1, f.t / f.T), e = k * k * (3 - 2 * k);
        o.x = f.x0 + (p[0] - f.x0) * e; o.y = f.y0 + (p[1] - f.y0) * e; o.vx = o.vy = 0;
        if (k >= 1) { o.fly = null; o.thrown = 9; f.done(); }
        continue;
      }
      if (o.held) continue;
      if (o.thrown < 3) { const k = Math.exp(-dt * this.damp()); o.vx *= k; o.vy *= k; }
      else { const j = 1.6 * Math.sqrt(dt); o.vx += randn() * j; o.vy += randn() * j; const k = Math.exp(-dt * .4); o.vx *= k; o.vy *= k; }
      o.x += o.vx * dt; o.y += o.vy * dt; this.keep(o);
      if (o.thrown < 3 && Math.hypot(o.vx, o.vy) > 1) { const h = this.touch(o, o.x, o.y); if (h) this.hit(o, h, 'hand'); }
    }
    for (const c of this.ch) {
      if (c.dead) continue; c.age += dt; c.thrown += dt;
      if (c.held) continue;
      if (c.thrown < 2) { const k = Math.exp(-dt * this.damp()); c.vx *= k; c.vy *= k; } // брошенная — летит, как показал пунктир
      else { const j = .5 * c.pr.sp * Math.sqrt(dt); c.vx += randn() * j; c.vy += randn() * j; const k = Math.exp(-dt * .8); c.vx *= k; c.vy *= k; }
      c.w = c.pr.rot; // вращение — само, по звеньям (не дрожит: цель на прицеле поворачивается ровно, как предсказал пунктир)
      c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.w * dt; this.keep(c);
      // магнит (звено G–A): нужная буква тянется к следующей паре
      // и подбор: следующее место пары само ловит подходящую букву, которой коснулось (крутится быстрее — метёт больше)
      const j2 = this.nextSlot(c);
      if (j2 >= 0) {
        const [sx, sy] = this.slot(c, j2), mag = c.pr.fx.mag || 0, t = c.s[j2];
        for (const o of this.n) {
          if (!this.idle(o) || o.k !== 'nt' || o.cr || o.thrown < 3 || !this.fits(c, t, o.l)) continue;
          const dx = sx - o.x, dy = sy - o.y, d = Math.hypot(dx, dy);
          if (d < 1.3 * O_R) { this.st.swept++; this.hit(o, { t: 'pair', o: c, i: j2, x: sx, y: sy }, 'auto'); break; }
          if (mag && o.l === PAIR[t] && d < O_MAG_R) { o.vx += dx / d * O_MAG * mag * dt; o.vy += dy / d * O_MAG * mag * dt; }
        }
      }
    }
    this.ch = this.ch.filter(c => !c.dead);
    this.n = this.n.filter(o => !o.dead);
    if (!live || G.prev) return;
    if (this.doneAt === null) {
      this.autoChem(dt);
      if (this.made.size && (this.nAutoT -= dt) <= 0) { this.nAutoT = O_NAUTO; this.autoNt(); }
      if (this.res.has('sugar') && Uni.on(this, 'sugar') && (this.sugarT -= dt) <= 0) { this.sugarT = O_SUGAR; this.autoSugar(); }
      // приток с берега: мало того, из чего выйдут нуклеотиды (ровные + пары основание–остов) — по одной части, чего меньше
      // (бот 01.12: считали все части вместе, и лишняя половина бульона запирала приток навсегда)
      const nb = this.n.filter(o => o.k === 'b').length, ns = this.n.filter(o => o.k === 's').length, nn = this.n.filter(o => o.k === 'nt' && !o.cr).length;
      const room = this.n.length < O_FULL;
      if (room && (this.dripT -= dt) <= 0) {
        this.dripT = nn + Math.min(nb, ns) < O_LOW ? O_DRIP : O_DRIP_ON; const a = Math.random() * TAU, x = this.C.x + Math.cos(a) * O_POOL * .9, y = this.C.y + Math.sin(a) * O_POOL * .9;
        if (nb <= ns) this.addPart('b', this.letter(), x, y); else this.addPart('s', '', x, y);
      }
      if (room) this.feed(dt);
      else if (!this.fullShown) { this.fullShown = true; this.float(cam.x, cam.y - 6, 'лужа полна: буквы и остовы повсюду', [150, 220, 255], 16); }
      this.tickStars(false);
      if (!this.warned && this.rest() < O_WARN) { this.warned = true; this.float(cam.x, cam.y - 6, `лужа высохнет через ${Math.ceil(this.rest())} с`, [255, 140, 110], 16); Sfx.play('fizzle'); }
      if (this.steps().every(s => s.d)) this.finish(false);
      else if (this.rest() <= 0) this.finish(true);
    }
    if (this.endCd > 0 && (this.endCd -= dt) <= 0) this.endNow();
  },
  // прочность кончилась: лопается по самому слабому звену (кускам — половина их прочности)
  pop(c) {
    let k = 1, lo = Infinity;
    for (let i = 1; i < c.s.length; i++) { const h = LINK[linkK(c.s[i - 1], c.s[i])].hp * this.crK(c, i) + Math.random() * .01; if (h < lo) { lo = h; k = i; } }
    const [p, q] = [this.pos(c, k - 1), this.pos(c, k)];
    this.st.pop++; fxRing((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 1.5, [255, 150, 120], 7, .4);
    if (inView(c.x, c.y, 0)) this.float((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 1.5, `лопнула по слабому звену ${c.s[k - 1]}–${c.s[k]}`, [255, 160, 130], 12);
    this.spot(c, 'Прочность', 'в тепле прочность тает, цепочка лопается по слабому звену. G–C держит дольше всех');
    this.cut(c, k, .5);
  },
  // лужа держит: у берега — отражение
  keep(o) {
    const dx = o.x - this.C.x, dy = o.y - this.C.y, d = Math.hypot(dx, dy);
    if (d > O_POOL) { const nx = dx / d, ny = dy / d, vn = o.vx * nx + o.vy * ny; o.x = this.C.x + nx * O_POOL; o.y = this.C.y + ny * O_POOL; if (vn > 0) { o.vx -= 2 * vn * nx; o.vy -= 2 * vn * ny; } }
  },
  rest() { return this.life - this.clock; },
  finish(failed) {
    this.doneAt = this.clock; this.failed = failed; this.sl.held = null; this.tickStars(true);
    this.float(cam.x, cam.y - 6, failed ? 'Лужа высохла: мир РНК не успел' : 'Мир РНК: цепочки копируют себя сами', failed ? [255, 200, 150] : GOLD, 17);
    this.endCd = 3;
  },
  endNow() { if (G.stageI < STAGES.length - 1) { this.advanced = true; advance(); return; } Tally.show(this); endGame(this.endText()); },
  endText() {
    return (this.failed ? `Лужа высохла: твоего рода ${this.kin()} из ${O_GOAL}` : `Мир РНК: ${this.kin()} цепочек твоего рода`) +
      ` · копий ${this.st.split}, пар ${this.st.pairs} (рогаткой ${this.st.hand}). Следующий уровень, протоклетки (мембраны), ещё в разработке.`;
  },
  endArt() {
    const c = this.ch.filter(c => !c.dead && this.isTpl(c)).sort((a, b) => b.s.length - a.s.length)[0]; if (!c) return null;
    const hex = (/** @type {number[]} */ q) => '#' + q.map(x => x.toString(16).padStart(2, '0')).join('');
    const W = 640, H = 200, n = c.s.length, d = Math.min(52, 560 / n), x0 = W / 2 - d * (n - 1) / 2;
    const row = (/** @type {string[]} */ s, /** @type {number} */ y) => s.map((l, i) => `<circle cx="${x0 + i * d}" cy="${y}" r="${d * .36}" fill="${hex(NT[l])}"/><text x="${x0 + i * d}" y="${y + 6}" font-size="${d * .4}" text-anchor="middle" font-weight="700" fill="#102020">${l}</text>`).join('');
    const svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Цепочка ${c.s.join('')} и её копия" font-family="system-ui,sans-serif"><line x1="${x0}" y1="70" x2="${x0 + d * (n - 1)}" y2="70" stroke="#cfe" stroke-width="3"/><line x1="${x0}" y1="130" x2="${x0 + d * (n - 1)}" y2="130" stroke="#cfe" stroke-width="3" stroke-opacity=".5"/>${c.s.map((_, i) => `<line x1="${x0 + i * d}" y1="80" x2="${x0 + i * d}" y2="120" stroke="#fff" stroke-dasharray="3 4" stroke-opacity=".5"/>`).join('')}${row(c.s, 70)}${row(c.s.map(l => PAIR[l]), 130)}</svg>`;
    return { title: this.failed ? 'Лужа высохла' : 'Мир РНК', svg, rec: '' };
  },

  // ---------- лавка: законы ----------
  bal() { return Math.floor(this.kn - this.spent); },
  shopItems() {
    if (this.doneAt !== null) return [];
    const L = [];
    if (!this.res.has('pair') && this.st.pairs > 0) L.push({ k: 'pair', ic: '⇄', name: 'Спаривание', about: 'Вселенная сама ставит пару к матрице', c: O_COST[0] });
    if (!this.res.has('clay') && this.st.bonds > 0) L.push({ k: 'clay', ic: '⬡', name: 'Глина', about: 'Вселенная сама сцепляет нуклеотиды в цепочки', c: O_COST[1] });
    // «Сахар» — в середине уровня (после первой цепочки), когда букв без остовов много; появился — не пропадает
    if (!this.res.has('sugar') && this.st.bonds > 0 && (this.sugarSeen || (this.sugarSeen = this.sugarGap() >= O_SUGAR_GAP))) L.push({ k: 'sugar', ic: '⬠', name: 'Сахар', about: 'Вселенная варит остовы свободным буквам: половина нуклеотидов кривые', c: O_COST[2] });
    return L;
  },
  // на сколько свободных букв больше, чем свободных остовов
  sugarGap() { let d = 0; for (const o of this.n) if (!o.dead && !o.held) d += o.k === 'b' ? 1 : o.k === 's' ? -1 : 0; return d; },
  keyOf() { return this.shopItems().length ? 1 : null; },
  buy(i) {
    const it = this.shopItems()[i];
    if (!it || !G.started || G.paused) return;
    if (this.bal() < it.c) { this.float(P.x, P.y - 4, `нужно ${it.c} ✦`, [255, 150, 130], 13); Sfx.play('fizzle'); noFunds({ x: P.x, y: P.y }, it.c, this.bal()); return; }
    this.spent += it.c; this.res.add(it.k); this.autoCd = .3; Sfx.play('upgrade'); Uni.learn(this, it.k, it.ic, it.name, UNI_LVL);
    this.float(P.x, P.y - 4, `${it.name}: теперь это закон Вселенной`, GOLD, 16);
  },
  renderShop(el) {
    const items = this.shopItems();
    if (!G.started || !items.length) { el.style.display = 'none'; return; }
    const b = this.bal();
    const html = items.map((r, k) => `<button data-i="${k}" class="res ${k === 0 ? 'pri ' : 'sec '}${b >= r.c ? 'ok' : 'no'}"><span class="k">${k + 1}</span><span class="ic">${r.ic}</span><b>${r.name}</b><i>${r.about}</i><em>${r.c} ✦</em></button>`).join('');
    if (el._h !== html) { el._h = html; el.innerHTML = html; }
    if (!el.onclick) el.onclick = e => { const bt = e.target.closest('button'); if (bt && G.stage.buy) G.stage.buy(+bt.dataset.i); };
    el.style.display = 'flex';
  },

  // ---------- задание ----------
  steps() {
    const kin = this.kin();
    return [
      { t: 'Собрать нуклеотиды: A, U, G, C', h: 'брось букву в остов со светлой дуги, мимо выйдет кривой. Каждую букву первый раз собери сам, потом лужа сама', p: [this.made.size, 4], s: 'четыре буквы', d: this.made.size >= 4 },
      { t: 'Сцепить два нуклеотида', h: 'оттянуть нуклеотид, отпустить в другой', s: 'первая цепочка', d: this.st.bonds > 0 },
      { t: `Нарастить цепочку до ${O_TPL}`, h: 'бросай нуклеотиды в кольцо на конце', p: [Math.min(this.st.long || 2 * +(this.st.bonds > 0), O_TPL), O_TPL], s: 'матрица', d: this.st.long >= O_TPL },
      { t: 'Достроить копию: A к U, G к C', h: 'пару бросай в свет напротив матрицы, по порядку', s: 'двойная нить', d: this.st.dup > 0 },
      { t: 'Дождаться тепла: нити расходятся', h: 'в тепле нить делится на две матрицы', s: 'самокопирование', d: this.st.split > 0 },
      { t: 'Сформировать закон «Спаривание»', h: `${isTouch() ? 'в лавке' : 'клавиша 1'}: «Спаривание»`, s: 'закон спаривания', d: this.res.has('pair') },
      { t: `Мир РНК: ${O_GOAL} матриц твоего рода`, h: 'копируй копии: 1 → 2 → 4 → 8', p: [Math.min(kin, O_GOAL), O_GOAL], s: 'мир РНК', d: kin >= O_GOAL },
    ];
  },
  starPool() {
    return [
      { t: 'копия без единой ошибки', ok: () => this.st.cleanDup > 0 && this.st.hand > 0 },
      { t: `мир РНК за ${fmtClock(O_STAR_T)}`, ok: () => this.doneAt !== null && !this.failed && this.doneAt <= O_STAR_T, bad: () => this.clock > O_STAR_T },
      { t: `цепочка из ${O_MAX}`, ok: () => this.st.long >= O_MAX },
      { t: '20 пар рогаткой', ok: () => this.st.hand >= 20 },
      { t: 'копия с прочностью 10', ok: () => this.st.best >= 10 },
    ];
  },
  tickStars(end) { tickStars(this.stars, end, () => { this.kn += 10; this.float(P.x, P.y - 4, '★ +10 ✦', [255, 215, 110], 17); }, this.failed); },
  tally() { return { name: 'Органика', rows: [['⏱ уровень', fmtClock(this.doneAt ?? this.clock)], ['твоего рода', `${this.kin()} / ${O_GOAL}`], ['копий', this.st.split], ['пар рогаткой', this.st.hand], ['пар Вселенной', this.st.auto]], auto: [this.st.auto, this.st.auto + this.st.hand], stars: this.stars }; },
  cheat() { this.cheated = true; this.st.bonds++; this.st.long = O_TPL; this.st.dup++; this.st.split++; this.res.add('pair'); },

  // ---------- рисование ----------
  draw(al) {
    const z = cam.z, [cx, cy] = W2S(this.C.x, this.C.y);
    if (this.warm) { ctx.globalAlpha = 1; ctx.fillStyle = rgb([255, 120, 60], .07 * al); ctx.fillRect(0, 0, G.W, G.H); }
    ring(cx, cy, O_POOL * z, [210, 190, 140], .35 * al, 3); // берег лужи
    this.hov = null; let hd = Infinity; // матрица под курсором (или взятая): её строка свойств — поверх всего, в drawPlayer
    for (const c of this.ch) {
      if (c.dead) continue;
      const a = al * appear(c.age), P0 = c.s.map((_, i) => W2S(...this.pos(c, i))), tpl = this.isTpl(c);
      if (c.held) ring(...W2S(c.x, c.y), (c.s.length * O_D / 2 + O_R) * z, GOLD, .7 * al, 2);
      if (tpl && c.mine) glow(...W2S(...this.pos(c, (c.s.length - 1) / 2)), c.s.length * O_D * z * .7, [140, 235, 170], .1 * a);
      for (let i = 1; i < P0.length; i++) { // звено: толщина — прочность, цвет — свойство (крепкое голубое, быстрое жёлтое, особое — бирюза)
        const k = LINK[linkK(c.s[i - 1], c.s[i])], col = k.fx ? [130, 220, 255] : k.hp >= 2.5 ? [200, 215, 255] : [255, 225, 150];
        line(P0[i - 1][0], P0[i - 1][1], P0[i][0], P0[i][1], col, .85 * a, Math.max(1.2, .14 * k.hp * z));
      }
      if (tpl && onScreen(...P0[0], 40)) { // свойства матрицы и сколько прочности осталось
        const [mx, my] = W2S(...this.pos(c, (c.s.length - 1) / 2)), f = clamp(c.hp / (c.pr.hp || 1), 0, 1), dup = c.cp && c.cp.length === c.s.length;
        const R = ((c.s.length - 1) / 2 * O_D + O_PW + O_R) * z; // круг, который матрица заметает, вращаясь
        const top = Math.min(...c.s.flatMap((_, i) => [W2S(...this.pos(c, i))[1], W2S(...this.slot(c, i))[1]])) - O_R * z - 4; // над верхней буквой
        const d = c.held ? 0 : mouse.has && !mouse.idle ? Math.hypot(mouse.x - mx, mouse.y - my) : Infinity;
        if (d < R && d < hd) { hd = d; this.hov = { c, x: mx, y: top - 10, f, a }; }
        const w = (c.s.length - 1) * O_D * z; ctx.globalAlpha = 1; ctx.fillStyle = rgb([255, 255, 255], .12 * a); ctx.fillRect(mx - w / 2, top - 7, w, 2.5);
        ctx.fillStyle = rgb(f < .3 ? [255, 140, 110] : [140, 235, 170], .7 * a); ctx.fillRect(mx - w / 2, top - 7, w * f, 2.5);
        if (dup && this.warm) label(`расходится ${Math.min(c.heat, c.pr.mt).toFixed(1)} / ${c.pr.mt.toFixed(1)} с`, mx, my + O_PW * z + O_R * z + 14, 11, [255, 190, 140], .85 * a, 700);
      }
      // пары матрицы: стоящие — шарами, следующая — светится нужной буквой, остальные — тенью
      if (tpl) for (let i = 0; i < c.s.length; i++) {
        const [sx, sy] = W2S(...this.slot(c, i)), got = c.cp && c.cp[i], nx = this.nextSlot(c) === i, wob = !!c.pr.fx.wob && (c.s[i] === 'G' || c.s[i] === 'U');
        if (got) { line(P0[i][0], P0[i][1], sx, sy, [255, 255, 255], .35 * a, 1); this.nt(sx, sy, got, a, !!(c.cpk && c.cpk[i])); if (i && c.cp[i - 1]) { const [px, py] = W2S(...this.slot(c, i - 1)); line(px, py, sx, sy, [220, 240, 235], .6 * a, Math.max(1.2, .3 * z)); } }
        else if (nx) { const r = O_R * z * (1.1 + .12 * Math.sin(G.T * 5)); ring(sx, sy, r, NT[PAIR[c.s[i]]], .85 * a, 2); label(PAIR[c.s[i]] + (wob ? '·' + (c.s[i] === 'G' ? 'U' : 'G') : ''), sx, sy, Math.max(9, O_R * z * .9), NT[PAIR[c.s[i]]], .8 * a, 800); }
        else if (!this.warm) ring(sx, sy, O_R * z * .7, [200, 210, 220], .15 * a, 1);
      }
      c.s.forEach((l, i) => this.nt(P0[i][0], P0[i][1], l, a, c.kr[i]));
      if (!c.cp && c.s.length < O_MAX) { const [ex, ey] = W2S(...this.pos(c, c.s.length)); ring(ex, ey, O_R * z * (.8 + .1 * Math.sin(G.T * 4)), [255, 255, 255], .35 * a, 1.5, [3, 4]); }
    }
    for (const o of this.n) {
      const [sx, sy] = W2S(o.x, o.y); if (!onScreen(sx, sy, 20)) continue;
      if (o.fly) { const p = o.fly.to(); if (p) { const [tx, ty] = W2S(p[0], p[1]); line(sx, sy, tx, ty, o.k === 'nt' ? NT[o.l] : [235, 220, 180], .35 * al * (1 - o.fly.t / o.fly.T), 1.2); } }
      this.part(o, sx, sy, al * appear(o.age));
    }
  },
  // основание — плоская буква без шарика; остов — пятиугольник сахара с точкой фосфата и светлой дугой-меткой
  // (основание садится ровно только с её стороны); нуклеотид — шар с буквой, кривой — с рыжим пунктиром
  /** @param {any} o @param {number} sx @param {number} sy @param {number} a */
  part(o, sx, sy, a) {
    if (o.k === 'nt') return this.nt(sx, sy, o.l, a, o.cr);
    const r = O_R * cam.z * .75; ctx.globalAlpha = 1;
    if (o.k === 'b') {
      ctx.beginPath(); ctx.roundRect(sx - r, sy - r * .8, 2 * r, 1.6 * r, r * .3); ctx.fillStyle = rgb(NT[o.l], .35 * a); ctx.fill();
      ctx.strokeStyle = rgb(NT[o.l], .9 * a); ctx.lineWidth = 1.5; ctx.stroke();
      if (r > 5) label(o.l, sx, sy, Math.max(9, r * .9), NT[o.l], a, 800);
      return;
    }
    const ang = o.a || 0;
    ctx.beginPath(); for (let i = 0; i < 5; i++) { const t = ang + i * TAU / 5; ctx.lineTo(sx + Math.cos(t) * r, sy + Math.sin(t) * r); } ctx.closePath();
    ctx.fillStyle = rgb([225, 210, 170], .25 * a); ctx.fill(); ctx.strokeStyle = rgb([235, 220, 180], .85 * a); ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(sx, sy, r * 1.45, ang - O_SOCK, ang + O_SOCK); ctx.strokeStyle = rgb([255, 245, 215], .75 * a); ctx.lineWidth = Math.max(1.5, r * .22); ctx.stroke(); // метка
    ball(sx - Math.cos(ang) * r * 1.15, sy - Math.sin(ang) * r * 1.15, Math.max(2, r * .32), [255, 170, 90], a); // фосфат — напротив метки
  },
  /** @param {number} sx @param {number} sy @param {string} l @param {number} a @param {boolean} [cr] кривой */
  nt(sx, sy, l, a, cr = false) {
    const r = O_R * cam.z; glow(sx, sy, r * 1.4, NT[l], .15 * a); ball(sx, sy, r * .8, NT[l], cr ? .6 * a : a);
    if (r > 7) label(l, sx, sy, Math.max(9, r * .8), [20, 30, 35], .9 * a, 800);
    if (cr) ring(sx, sy, r * 1.05, [255, 150, 90], .95 * a, 2, [3, 3]);
  },
  drawPlayer(al) {
    ctx.globalAlpha = al;
    this.sl.draw(al);
    if (G.started && !G.paused && !G.prev && this.doneAt === null && !this.sl.held) this.drawHint(al);
    for (const fl of this.floats) { const [fx, fy] = W2S(fl.x, fl.y); labelIn(fl.txt, fx, fy - 16 - fl.t * 26, fl.sz, fl.c, clamp(1.8 - fl.t, 0, 1), 700); }
    if (this.hov && !this.hov.c.dead) this.drawStats(this.hov, al);
    ctx.globalAlpha = 1;
  },
  // строка свойств матрицы — слоем поверх, только при наведении (или пока матрица в руке)
  /** @param {{ c: any, x: number, y: number, f: number, a: number }} h @param {number} al */
  drawStats(h, al) {
    const c = h.c, a = al * h.a;
    const t1 = `♥${Math.ceil(c.hp)} ⚡${c.pr.sp.toFixed(1)} ♨${c.pr.mt.toFixed(1)} ${c.pr.rot < 0 ? '↺' : '↻'}${Math.abs(c.pr.rot).toFixed(2)}`;
    const nk = c.kr.filter(Boolean).length;
    const t2 = [...Object.entries(c.pr.fx).map(([k, n]) => `${FX[k][0]} ${FX[k][1].toLowerCase()}${n > 1 ? ' ×' + n : ''}`), ...(nk ? [`✗ кривых ${nk}: слабые звенья, распад в тепле`] : [])].join(' · ');
    ctx.font = '700 13px system-ui,sans-serif'; let w = ctx.measureText(t1).width;
    if (t2) { ctx.font = '700 12px system-ui,sans-serif'; w = Math.max(w, ctx.measureText(t2).width); }
    w += 20; const hh = t2 ? 42 : 26, x = clamp(h.x, w / 2 + 4, G.W - w / 2 - 4), y = clamp(h.y - hh / 2 - 4, hh / 2 + 4, G.H - hh / 2 - 4);
    ctx.globalAlpha = 1; ctx.fillStyle = rgb([14, 12, 26], .88 * a); ctx.beginPath(); ctx.roundRect(x - w / 2, y - hh / 2, w, hh, 9); ctx.fill();
    label(t1, x, y - (t2 ? 8 : 0), 13, h.f < .3 ? [255, 150, 120] : [225, 235, 245], a, 700);
    if (t2) label(t2, x, y + 10, 12, [130, 220, 255], a, 700);
  },
  // подсказка шага: кольцо держится за одну цель (Pin), строка — на месте над лавкой
  drawHint(al) {
    const near = (/** @type {any[]} */ L, /** @type {number} */ x, /** @type {number} */ y) => L.sort((u, v) => Math.hypot(u.x - x, u.y - y) - Math.hypot(v.x - x, v.y - y))[0];
    const free = () => this.n.filter(o => this.idle(o) && o.k === 'nt' && !o.cr && o.age > .5 && onScreen(...W2S(o.x, o.y), -20));
    if (this.made.size < 4 && this.st.bonds === 0) { // сначала нуклеотиды: буква в кольце → остов
      const fb = this.n.filter(o => this.idle(o) && o.k === 'b' && o.age > .5 && onScreen(...W2S(o.x, o.y), -20)), nw = fb.filter(o => !this.made.has(o.l));
      const o = Pin.get('org:b', q => this.n.includes(q) && !this.made.has(q.l) && onScreen(...W2S(q.x, q.y), -20), () => near(nw.length ? nw : fb, P.x, P.y));
      if (!o || !Tips.ok('organics:nt')) return;
      const to = Pin.get('org:s', q => this.n.includes(q) && this.idle(q), () => near(this.n.filter(q => this.idle(q) && q.k === 's' && !(q.res && q.res.fly)), o.x, o.y));
      const [sx, sy] = W2S(o.x, o.y); ring(sx, sy, O_R * cam.z + 8 + 3 * Math.sin(G.T * 5), GOLD, .8 * al, 2);
      tipLine(`собери ${NT_L.filter(l => !this.made.has(l)).join(', ')}: букву в кольце брось в остов со светлой дуги`, al);
      if (to) { const [tx, ty] = W2S(to.x, to.y); if (onScreen(tx, ty, 0)) ghostSling(sx, sy, tx, ty, al); }
      return;
    }
    if (this.st.bonds === 0) {
      const o = Pin.get('org:o', o => this.n.includes(o) && onScreen(...W2S(o.x, o.y), -20), () => near(free(), P.x, P.y));
      if (!o || !Tips.ok('organics:sling')) return;
      const to = Pin.get('org:to', q => q !== o && this.n.includes(q), () => near(free().filter(q => q !== o), o.x, o.y));
      const [sx, sy] = W2S(o.x, o.y); ring(sx, sy, O_R * cam.z + 8 + 3 * Math.sin(G.T * 5), GOLD, .8 * al, 2);
      tipLine('нуклеотид в кольце: оттянуть, отпустить в другой', al);
      if (to) { const [tx, ty] = W2S(to.x, to.y); if (onScreen(tx, ty, 0)) ghostSling(sx, sy, tx, ty, al); }
      return;
    }
    if (this.st.tear === 0 && this.st.long >= O_TPL && this.ch.length >= 2 && Tips.ok('organics:tear')) { // лишняя цепочка мешает: зажать на связи — разорвать
      const best = this.ch.reduce((u, v) => v.s.length > u.s.length ? v : u);
      const x = Pin.get('org:tear', q => !q.dead && this.ch.includes(q) && q !== best && onScreen(...W2S(q.x, q.y), -20), () => near(this.ch.filter(q => q !== best && onScreen(...W2S(q.x, q.y), -20)), P.x, P.y));
      if (x) { const [p, q] = [this.pos(x, 0), this.pos(x, 1)], [bx, by] = W2S((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); tipLine('лишняя цепочка: зажать связь, разорвать', al); ghostLong(bx, by, al); return; }
    }
    const c = Pin.get('org:c', c => !c.dead && this.ch.includes(c) && (this.st.long < O_TPL ? !c.cp && c.s.length < O_MAX : this.nextSlot(c) >= 0), () => this.st.long < O_TPL ? near(this.ch.filter(c => !c.dead && !c.cp), P.x, P.y) : this.ch.find(c => this.nextSlot(c) >= 0));
    if (!c || this.st.dup > 0 || !Tips.ok('organics:grow')) return;
    if (this.st.long < O_TPL) { const [ex, ey] = W2S(...this.pos(c, c.s.length)); ring(ex, ey, O_R * cam.z + 8, GOLD, .8 * al, 2); tipLine(`нуклеотиды в кольцо на конце: до ${O_TPL}`, al); }
    else { const j = this.nextSlot(c), [sx, sy] = W2S(...this.slot(c, j)); ring(sx, sy, O_R * cam.z + 8, GOLD, .8 * al, 2); tipLine(`напротив ${c.s[j]} нужна ${PAIR[c.s[j]]}: брось ${PAIR[c.s[j]]} в кольцо`, al); }
  },
  overlay(al) {
    if (!G.started) return;
    const left = this.doneAt !== null ? (this.failed ? '' : '✓ ') + fmtClock(this.doneAt) : fmtClock(this.clock);
    hudClock(al, left, this.doneAt === null ? [255, 255, 255] : this.failed ? [255, 170, 140] : [140, 235, 170], this.bal(), []);
    if (!G.prev) hudTask(al, this.tk, 'УРОВЕНЬ 7', this.steps(), this.stars, 'Мир РНК');
    if (this.doneAt === null && !G.prev) { // над лавкой: тепло или холод, и сколько до смены; полоса — сколько осталось луже
      const per = O_COOL + O_WARM, ph = this.cyc % per, y = aboveShop() - 6, w = Math.min(240, G.W * .5), r = Math.max(0, this.rest()), hot = r < O_WARN;
      const txt = this.warm ? `тепло: нити расходятся · ещё ${Math.ceil(per - ph)} с` : `прохладно: пары держатся · ещё ${Math.ceil(O_COOL - ph)} с`;
      label(txt, G.W / 2, y - 18, 14, this.warm ? [255, 180, 130] : [150, 220, 255], .9 * al, 800);
      label(`лужа высохнет через ${fmtClock(r)}`, G.W / 2, y, hot ? 15 : 12, hot ? [255, 140, 110] : [190, 205, 215], .8 * al, 700);
      if (this.st.ntHand || this.st.crook) { // счёт букв: редкие — рыжим
        const sk = this.stock(), parts = [...NT_L.map(l => [`${l} ${sk.n[l]}`, this.poor.includes(l) ? [255, 190, 130] : [200, 225, 235]]), [`остовов ${sk.s}`, [225, 210, 170]]];
        ctx.font = '700 13px system-ui,sans-serif'; const gap = 14, W = parts.reduce((s, [t]) => s + ctx.measureText(/** @type {string} */ (t)).width, 0) + gap * (parts.length - 1);
        let x = G.W / 2 - W / 2; for (const [t, c] of parts) { const tw = ctx.measureText(/** @type {string} */ (t)).width; label(/** @type {string} */ (t), x + tw / 2, y - 38, 13, /** @type {RGB} */ (c), .85 * al, 700); x += tw + gap; }
      }
      ctx.globalAlpha = 1; ctx.fillStyle = rgb([255, 255, 255], .14 * al); ctx.fillRect(G.W / 2 - w / 2, y + 11, w, 4);
      ctx.fillStyle = rgb(hot ? [255, 140, 110] : [150, 205, 255], .85 * al); ctx.fillRect(G.W / 2 - w / 2, y + 11, w * clamp(r / this.life, 0, 1), 4);
    }
    hudBanner(this.banner, 'УРОВЕНЬ 7 · 4 миллиарда лет назад', 'Органика', 'сцепить буквы в цепочку, которая копирует себя', al, 'молекулы → цепочки → самокопирование');
    ctx.globalAlpha = 1;
  },
  showCodex() { return false; },
  /** @param {any} o @param {string} t @param {string} sub */
  spot(o, t, sub) { Spot.show(o, t, sub, 6); },
  spotOk() { return this.doneAt === null; },
  viewR() { return O_VIEW; },
  hud() { return { title: '', sub: `лужа на берегу · ${this.warm ? 'тепло' : 'прохладно'}`, lines: [], goal: '', laws: [] }; },
};
