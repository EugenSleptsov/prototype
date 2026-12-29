"use strict";
/* Прототип уровня 4 «Звёзды» с внешним слоем (ключ ?stars=1, автор 29.12.2026: «Давай верхний уровень звезд сделаем, а внутренний
   оставим текущим»). Снаружи ты сам звезда: летишь за курсором, ешь газ и звёзды меньше себя, обходишь тех, кто больше. Зажал —
   сжимаешься, и на тебя падает газ со всего кольца; отпустил, пока дуга золотая, — всё в кольце твоё, перетянул — вспышка сдула
   часть массы. Масса открывает топливо: 0,08 Солнца — водород, 0,5 — гелий, 8 — кислород. Гелий и кислород горят в недрах:
   там всё по-прежнему, это уровень Stars (s_stars.js), от которого этот объект унаследован. Нырнул — снаружи время стоит, и наоборот.
   Правда прототипа — design/4_stars_outer.md. */

// масса (Солнце = 1): с чего начинаешь, предел; пороги топлива — водород, гелий, кислород; с какой главы какое зажигается; пока
// следующее не горит, масса не растёт выше SU_OVER его порога: набрал — сжимайся
const SU_M0 = .02, SU_MX = 100, SU_FUEL = [.08, .5, 8], SU_LV = [1, 2, 4], SU_OVER = 1.3;
// вид: обзор у сгустка и у самой тяжёлой звезды; радиус R0 · (m / M0)^RP; скорость там и там; камера отъезжает, пока растёшь
const SU_V0 = 9.5, SU_V1 = 17, SU_R0 = .5, SU_RP = .19, SU_SP = [5.6, 9.5];
// газ: одно облако на SU_CL единиц площади, облачков в облаке; облачко даёт долю SU_GM твоей массы, тяжёлой — меньше (SU_SOFT);
// SU_REACH — докуда газ сам падает на тебя (от края, в масштабе обзора)
const SU_CL = 130, SU_CLN = 10, SU_GM = .0075, SU_SOFT = 60, SU_REACH = 1.5;
// сжатие: полное за SU_SQT с, золотая дуга — с доли SU_BAND; кольцо у сжатого шире на SU_GULP; вспышка уносит долю SU_FL
const SU_SQT = 1.4, SU_BAND = .55, SU_GULP = 4.6, SU_FL = .12;
// звёзды: одна на SU_ST единиц площади, масса от твоей × e^[SU_SM]; меньше SU_OWN твоей — твоя, даёт долю SU_EAT своей массы
const SU_ST = 260, SU_SM = [-1.6, 1.5], SU_OWN = .95, SU_EAT = .15;
// шар чужой звезды — от твоего: (её масса / твоя)^SU_RO, чтобы больше и меньше было видно на глаз
const SU_RO = .42;
// больше тебя: ближе SU_DR рвёт газ (доля SU_DK массы в секунду вплотную) и тянет к себе (SU_PL, u/с), удар стоит SU_HIT; после удара
// SU_INV с тебя не тронут
const SU_DR = 2.6, SU_DK = .12, SU_PL = 3.2, SU_HIT = .18, SU_INV = 1.3;
// чёрная дыра: радиус, тяга на расстоянии 3 (u/с), облачков в диске, во сколько раз густой газ сытнее, сколько массы отрывает
const SU_BHR = 1.3, SU_BHP = 5, SU_BHN = 44, SU_BHX = 1.6, SU_BHL = .25;
// чужой взрыв: раз в SU_SNT с, предупреждение SU_SNW с, скорость волны, докуда идёт, сколько уносит, сколько пепла оставляет
const SU_SNT = 16, SU_SNW = 5, SU_SNV = 10, SU_SNR = 15, SU_SNL = .1, SU_ASH = 6;
// горючее: облачко продлевает жизнь на SU_TG с, звезда — на SU_TS; твоего ⁴He из «Ядер» в недра — не больше SU_HE; нырок длится SU_GO с
const SU_TG = .5, SU_TS = 4, SU_HE = 6, SU_GO = 1;
// вызов «Скопление»: срок, норма (звёзд), раз в сколько секунд прилетает звезда меньше тебя и больше; масса на нём растёт в SU_CLU_M раз
// слабее: вызов — счёт, а не короткая дорога к следующему топливу; потери массы на любом вызове — SU_XL обычных
const SU_CLU_T = 40, SU_CLU_NEED = 16, SU_CLU_CD = 1.1, SU_BIG_CD = 4.5, SU_CLU_M = .15, SU_XL = .3;
// вызов «Чёрная дыра»: срок, норма (порций), облачков в порции, сколько порций отнимает падение
const SU_BH_T = 35, SU_BH_NEED = 16, SU_BH_K = 5, SU_BH_FALL = 3;
Object.assign(EXAM_U, { 's.clu': 'звёзд', 's.hole': 'порций' });

/** @type {typeof ST_CH} */
const SU_CH = {
  1: { n: 'Рождение', line: 'Ты сгусток холодного газа. Лети через облака: весь газ, до которого дотянешься, упадёт на тебя. Наберёшь массу, и в тебе загорится водород. Масса Солнца здесь 1.' },
  1.5: { n: 'Скопление', line: 'Рядом с тобой родились десятки звёзд. За 40 секунд проглоти как можно больше тех, что меньше тебя. Большие обходи: они рвут с тебя газ.', k: 'clu', out: true, exam: 's.clu', need: SU_CLU_NEED },
  2: { n: 'Тройная альфа', line: 'Дорасти до половины массы Солнца и сожмись: загорится гелий, и ты нырнёшь в свои недра. Там бросай ядра друг в друга. Два гелия дают бериллий, а с третьим выходит углерод.' },
  2.5: ST_CH[2.5],
  3: { n: 'Гигант', line: 'Для фосфора нужен жар, а он есть только у тяжёлой звезды. Вернись наружу и дорасти до 8 масс Солнца. Свежий газ продлевает тебе жизнь. Рядом появится чёрная дыра, вокруг неё самый густой газ.' },
  3.5: { n: 'Чёрная дыра', line: 'За 35 секунд съешь как можно больше густого газа вокруг чёрной дыры. Чем ближе к ней, тем сильнее тянет. Упадёшь, и она оторвёт часть массы.', k: 'hole', out: true, exam: 's.hole', need: SU_BH_NEED },
  4: { n: 'Азот и фосфор', line: 'Сожмись в последний раз: загорится кислород. Азот делают из углерода и двух протонов, один за другим. Фосфор делают из двух ядер кислорода, и бросать надо сильно.' },
  4.5: ST_CH[3.5],
};
const SU_CHN = 4;
// цвет звезды по массе, как у настоящих: красный карлик, оранжевая, жёлтая, белая, голубая
/** @type {[number, RGB][]} */
const SU_COL = [[.08, [255, 105, 60]], [.35, [255, 145, 75]], [.9, [255, 200, 105]], [1.6, [255, 236, 170]], [3, [255, 250, 238]], [9, [200, 220, 255]], [35, [150, 185, 255]]];
/** @param {number} m @returns {RGB} */
const suCol = m => {
  let i = 0; while (i < SU_COL.length - 1 && m > SU_COL[i + 1][0]) i++;
  const [a, ca] = SU_COL[i], [b, cb] = SU_COL[Math.min(SU_COL.length - 1, i + 1)];
  return a === b ? ca : /** @type {RGB} */ (mixc(ca, cb, clamp(Math.log(m / a) / Math.log(b / a), 0, 1)));
};
const SU_COLD = /** @type {RGB} */ ([176, 150, 235]), SU_BADC = /** @type {RGB} */ ([255, 80, 105]), SU_ASHC = /** @type {RGB} */ ([130, 240, 170]);
/** радиус по массе @param {number} m */
const suR = m => SU_R0 * (m / SU_M0) ** SU_RP;
/** место массы на пути от сгустка до предела, 0…1 @param {number} m */
const suK = m => clamp(Math.log(m / SU_M0) / Math.log(SU_MX / SU_M0), 0, 1);
/** масса словом: 0,05 · 0,5 · 2,4 · 19 @param {number} m */
const suN = m => (m < .0995 ? (Math.floor(m * 1000 + 1e-6) / 1000).toFixed(3) : m < .995 ? (Math.floor(m * 100 + 1e-6) / 100).toFixed(2).replace(/0$/, '') : m < 9.95 ? (Math.floor(m * 10 + 1e-6) / 10).toFixed(1).replace(/\.0$/, '') : String(Math.floor(m))).replace('.', ',');

const Star2 = {
  __proto__: Stars,
  about: 'Ты сгусток газа. Расти, загорись и выкуй в своих недрах углерод, кислород, азот и фосфор',
  chs: SU_CH, chn: SU_CHN,
  m: SU_M0, fuel: 0,
  // снаружи — руль и сжатие (как у «Ядер»), в недрах — рогатка
  get sling() { return this.phase === 'core'; },
  get act() { return this.phase === 'core' ? undefined : 'держать: сжаться'; },
  get controls() { return this.phase === 'core' ? 'Зажать ядро, оттянуть, отпустить' : 'Лететь за курсором · зажать: сжаться'; },
  gest() { return this.phase === 'core' ? { obj: 'ядро: оттянуть и отпустить в другое', empty: 'тянуть: карта' } : { empty: 'вести: лететь · зажать: сжаться' }; },
  ...Capts,

  enter(prev) {
    this.m = SU_M0; this.fuel = 0; this.phase = 'gas'; this.doneAt = null; // обзор и тор считаются уже здесь
    Stars.enter.call(this, prev);
    this.capts = []; this.captAt = {}; this.capCh = undefined;
    this.bs = []; this.hole = null; this.wave = null; this.snT = SU_SNT; this.sq = null; this.was = false; this.held0 = mouse.down; this.go = null;
    this.mv = { x: 0, y: 0 }; this.inv = 0; this.pop = 0; this.rob = null; this.robT = 0; this.gulpT = 0; this.sick = 0;
    this.out = null; this.inr = null; this.filled = false; this.myHe = 0; this.la = {}; this.cd2 = 0; this.t0 = 0;
    this.nst = { eaten: 0, gas: 0, hit: 0, flare: 0, dive: 0, ash: 0 };
    // тела «Ядер» стали облачками там же, где были; прочее облако — свои кучки, по всему тору
    this.gas = this.gas.filter(g => g.src || g.own); this.ownGas = 0;
    this.cloud(P.x + 5, P.y - 2, 0); this.cloud(P.x - 7, P.y + 4, 0); // первый газ виден сразу
    this.fillGas(true); this.setMu();
  },
  r() { return suR(this.m); },
  /** радиус чужой звезды @param {number} m */
  rOf(m) { return this.r() * clamp((m / this.m) ** SU_RO, .3, 4.2); },
  /** во сколько раз кадр шире начального: расстояния растут вместе с ним */
  vs() { return lerp(SU_V0, SU_V1, suK(this.m)) / SU_V0; },
  torL() { return this.phase === 'core' ? Stars.torL.call(this) : TOR_K * SU_V1 / ZOOM_MIN; },
  viewR() { return this.phase === 'core' ? Stars.viewR.call(this) : lerp(SU_V0, SU_V1, suK(this.m)); },
  wrap(L) {
    if (this.phase === 'core') { Stars.wrap.call(this, L); return; }
    torWrap(this.gas, L); torWrap(this.bs, L); torWrap([this.hole, this.wave], L); torWrap(this.floats, L);
  },
  spotOk() { return !this.go && Stars.spotOk.call(this); },
  // часы звезды: снаружи стоят только в вызове
  frozen() { return this.phase === 'gas' ? !!this.exRun || !!this.go : Stars.frozen.call(this); },

  // ---------- масса и топливо ----------
  /** сколько массы нужно следующему топливу; всё горит — null */
  need() { return this.fuel < SU_FUEL.length ? SU_FUEL[this.fuel] : null; },
  /** ниже этого масса не падает: то, что уже горит, не гаснет, а набранное по заданию не отнять */
  floor() { return this.fuel < 3 && this.la[['gas', 'mid', 'big'][this.fuel]] ? SU_FUEL[this.fuel] : this.fuel ? SU_FUEL[this.fuel - 1] : SU_M0; },
  /** можно зажечь следующее: масса набрана, и глава та */
  ripe() { const n = this.need(); return n !== null && this.m >= n && this.chap >= SU_LV[this.fuel] && !this.exRun && !this.exWait(); },
  grow(d) { const n = this.need(), X = this.exRun; this.m = Math.max(this.m, Math.min(SU_MX, n === null ? SU_MX : n * SU_OVER, this.m + d * (X && X.k === 'clu' ? SU_CLU_M : 1))); this.pop = Math.min(1, this.pop + .25); this.setMu(); },
  lose(d) { this.m = Math.max(this.floor(), this.m - d * (this.exRun ? SU_XL : 1)); this.setMu(); },
  // масса — жар и срок недр, как у прежнего уровня; часы при этом не прыгают: остаётся та же доля горючего
  setMu() {
    const f = this.ignAt !== null ? clamp(this.rest() / this.life, 0, 1) : 1, mu = this.mu = clamp(Math.log(this.m / ST_M0) / Math.log(ST_M1 / ST_M0), 0, 1);
    this.Ms = suN(this.m); this.life = lerp(ST_LIFE[0], ST_LIFE[1], mu); this.bf = lerp(ST_BF[0], ST_BF[1], mu);
    this.hBurn = lerp(ST_HBURN[0], ST_HBURN[1], mu); this.hTau = lerp(ST_HTAU[0], ST_HTAU[1], mu);
    if (this.ignAt !== null) this.ignAt = this.clock - this.frz - (1 - f) * this.life;
  },
  /** свежий водород продлевает жизнь @param {number} s */
  feed(s) { if (this.ignAt !== null) { this.ignAt = Math.min(this.ignAt + s, this.clock - this.frz); if (this.rest() > ST_WARN) this.warned = false; } },

  // ---------- мир снаружи ----------
  /** облако газа: кучка облачков плывёт вместе @param {number} x @param {number} y @param {number} age */
  cloud(x, y, age, n = SU_CLN) {
    const K = this.vs(), vx = randn() * .25, vy = randn() * .25;
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * 2.1 * K; this.gas.push(this.puff(x + Math.cos(a) * d, y + Math.sin(a) * d, vx + randn() * .1, vy + randn() * .1, age - Math.random() * .6)); }
  },
  /** газа в торе всегда поровну: съел — за кадром встаёт новое облако @param {boolean} [init] */
  fillGas(init) {
    const L = torL(this), want = Math.round(L * L / SU_CL) * SU_CLN;
    let n = this.gas.filter(g => !g.orb && !g.m).length;
    for (let k = 0; n < want && k < 400; k++, n += SU_CLN) { const [x, y] = torPos(3, init, L); if (init && Math.hypot(x - P.x, y - P.y) < 3) continue; this.cloud(x, y, init ? 0 : 1); }
  },
  /** звезда массой m @param {number} m @param {number} x @param {number} y */
  star(m, x, y, vx = randn() * .5, vy = randn() * .5) { const s = { x, y, vx, vy, m, age: 0, ph: Math.random() * TAU, dead: false }; this.bs.push(s); return s; },
  /** звёзд в торе поровну, массы — вокруг твоей: одни меньше, другие больше; слишком мелкие и слишком большие за кадром уходят */
  fillStars() {
    const L = torL(this), want = Math.round(L * L / SU_ST);
    for (const s of this.bs) if (!s.sn && (s.m < this.m * .08 || s.m > this.m * 14) && !inView(s.x, s.y, 3)) s.dead = true;
    this.bs = this.bs.filter(s => !s.dead);
    for (let k = 0; this.bs.length < want && k < 200; k++) { const [x, y] = torPos(3, false, L); this.star(clamp(this.m * Math.exp(rnd(SU_SM[0], SU_SM[1])), .03, 160), x, y).age = 1; }
  },
  /** чёрная дыра и её диск, сбоку от тебя: над тобой карточка задания, под тобой кнопка @param {number} d на каком расстоянии */
  mkHole(d) {
    for (const g of this.gas) if (g.orb) g.dead = true;
    const a = (Math.random() < .5 ? 0 : Math.PI) + rnd(.1, .7) * (Math.random() < .5 ? 1 : -1); this.hole = { x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, age: 0, dead: false };
    for (let i = 0; i < SU_BHN; i++) this.disk();
  },
  /** облачко густого газа на своей орбите */
  disk() { const H = this.hole, K = this.vs(), d = lerp(2.5, 6.2, Math.random()) * K, a = Math.random() * TAU, g = this.puff(H.x + Math.cos(a) * d, H.y + Math.sin(a) * d, 0, 0, -Math.random() * .8); g.orb = { d, a, w: 4.2 / d ** .9 }; g.rich = true; this.gas.push(g); },

  // ---------- кадр снаружи ----------
  tickGas(dt, live) {
    const on = live && !this.go && this.doneAt === null, K = this.vs(), far = viewRadius() * 1.3;
    this.pop = Math.max(0, this.pop - dt * 3); this.gulpT -= dt; this.inv -= dt; this.robT -= dt; this.sick = Math.max(0, this.sick - dt * 1.6); this.rob = null;
    if (live) { this.t0 += dt; this.tickCaps(dt); }
    if (on) { P.vx = this.mv.x; P.vy = this.mv.y; this.tickSq(dt); steer(P, lerp(SU_SP[0], SU_SP[1], suK(this.m)) * (this.sq ? .5 : 1), 4, dt); this.tickHole(dt, K); P.x += P.vx * dt; P.y += P.vy * dt; this.mv.x = P.vx; this.mv.y = P.vy; }
    else { mouse.clicked = false; if (!live) this.sq = null; }
    const r = this.r(), q = this.sq ? Math.min(1, this.sq.t / SU_SQT) : 0, reach = r + (SU_REACH + SU_GULP * q) * K, fr = Math.exp(-dt * 2.2), slow = Math.exp(-dt * .5);
    for (const g of this.gas) {
      g.age += dt;
      if (g.src && G.prev) { const [px, py] = toPrev(g.x, g.y); g.src.x = px; g.src.y = py; g.src.vx = g.src.vy = 0; } // тело «Ядер» гаснет там, где проявляется облачко
      if (g.orb) { const o = g.orb, H = this.hole; if (!H || H.dead) { g.orb = null; continue; } o.a += o.w * dt; g.x = H.x + Math.cos(o.a) * o.d; g.y = H.y + Math.sin(o.a) * o.d; }
      const dx = P.x - g.x, dy = P.y - g.y, d = Math.hypot(dx, dy) || 1e-6;
      if (d > far) { g.x += g.vx * dt; g.y += g.vy * dt; continue; }
      if (on && g.age > 0) {
        if (d < r * .95) { this.eatGas(g); continue; }
        if (g.go) { const v = 15 * K; g.vx = dx / d * v; g.vy = dy / d * v; }
        else if (d < reach) {
          if (g.orb) { g.vx = -Math.sin(g.orb.a) * g.orb.w * g.orb.d * .5; g.vy = Math.cos(g.orb.a) * g.orb.w * g.orb.d * .5; g.orb = null; }
          const f = (16 * (1 - d / reach) + 9) * K; g.vx = g.vx * fr + dx / d * f * dt; g.vy = g.vy * fr + dy / d * f * dt;
        }
      }
      if (g.orb) continue;
      if (!g.go && d >= reach) { g.vx *= slow; g.vy *= slow; const j = .22 * Math.sqrt(dt); g.vx += randn() * j; g.vy += randn() * j; }
      g.x += g.vx * dt; g.y += g.vy * dt;
    }
    this.gas = this.gas.filter(g => !g.dead);
    this.tickStars(dt, on, r, reach, K);
    if (!on || G.prev) return;
    this.tickNova(dt, K);
    if ((this.cd2 -= dt) <= 0) { this.cd2 = .5; this.fillGas(); if (this.fuel) this.fillStars(); }
    this.teach();
  },
  // зажал — сжимаешься: кольцо шире, руль слабее. Отпустил на золотой дуге — всё в кольце твоё; набрал массу на новое топливо — загорелось
  tickSq(dt) {
    const down = mouse.down; mouse.clicked = false;
    if (mouse.cancel) { mouse.cancel = false; this.sq = null; this.held0 = down; }
    if (!down) this.held0 = false;
    if (down && !this.was && !this.held0) this.sq = { t: 0 };
    this.was = down;
    const S = this.sq; if (!S) return;
    if (down) { if ((S.t += dt) >= SU_SQT) this.burst(); return; }
    this.sq = null; const q = S.t / SU_SQT;
    if (q >= SU_BAND) this.gulp();
    else if (q > .25) { Sfx.play('fizzle'); if (!this.la.gulp || this.ripe()) this.float(P.x, P.y - this.r() - .8, 'рано: держи до золотой дуги', [200, 210, 235], 14); }
  },
  /** отпустил на золотой дуге */
  gulp() {
    const R = this.r() + (SU_REACH + SU_GULP) * this.vs(); let n = 0;
    for (const g of this.gas) if (!g.dead && g.age > 0 && Math.hypot(g.x - P.x, g.y - P.y) < R) { g.orb = null; g.go = 1; n++; }
    for (const s of this.bs) if (!s.sn && s.m < this.m * SU_OWN && Math.hypot(s.x - P.x, s.y - P.y) < R) { s.go = 1; n++; }
    this.la.gulp = true; this.gulpT = .35; Tips.did('star2:sq'); fxRing(P.x, P.y, R, GOLD, this.r(), .4); Sfx.play('throw');
    if (this.ripe()) this.light();
  },
  /** перетянул: вспышка сдувает газ вокруг и часть массы */
  burst() {
    const lost = this.m - Math.max(this.floor(), this.m * (1 - SU_FL)), R = 6 * this.vs(); this.sq = null; this.held0 = true; this.nst.flare++;
    this.lose(this.m * SU_FL); this.sick = 1;
    for (const L of [this.gas, this.bs]) for (const g of L) { const dx = g.x - P.x, dy = g.y - P.y, d = Math.hypot(dx, dy) || 1e-6; if (d < R && !g.orb) { g.go = 0; const v = 11 * this.vs() * (1 - d / R * .7) * (L === this.bs ? .4 : 1); g.vx += dx / d * v; g.vy += dy / d * v; } }
    this.shed(8, 1);
    fxFlash(P.x, P.y, 2.5 * this.vs(), [255, 210, 180], .5); fxRing(P.x, P.y, .5, SU_BADC, R, .6); Sfx.play('overheat');
    this.float(P.x, P.y - this.r() - .9, lost > .004 ? `вспышка: −${suN(lost)}` : 'вспышка: перетянул', SU_BADC, 15);
    this.caption({ x: 0, y: 0, scr: () => W2S(P.x, P.y) }, 'Перетянул, и вспышка сдула газ. Отпускай, пока дуга золотая.', CAP_BAD, 'star2:burst');
  },
  /** газ, сорванный с тебя, разлетается: его можно собрать снова @param {number} n @param {number} v */
  shed(n, v) { const r = this.r(), K = this.vs(); for (let i = 0; i < n; i++) { const a = TAU * (i + Math.random()) / n, g = this.puff(P.x + Math.cos(a) * r * 1.1, P.y + Math.sin(a) * r * 1.1, Math.cos(a) * 9 * v * K, Math.sin(a) * 9 * v * K, -.5); g.thin = true; this.gas.push(g); } },
  eatGas(g) {
    g.dead = true; this.nst.gas++; Sfx.play('catch', this.m < .5 ? 0 : this.m < 8 ? 1 : 2);
    if (this.nst.gas === 8) Tips.did('star2:fly');
    this.grow(this.m * SU_GM * (g.thin ? .3 : g.rich ? SU_BHX : 1) / (1 + this.m / SU_SOFT)); this.feed(SU_TG);
    if (g.rich && this.exRun && this.exRun.k === 'hole') { const R = /** @type {any} */ (this.exRun); R.g = (R.g || 0) + 1; if (R.g % SU_BH_K === 0) { R.s++; R.n++; fxRing(P.x, P.y, this.r(), GOLD, this.r() + 1.4, .4); } }
    if (g.own && (g.he || g.li) && this.myHe < SU_HE) { this.myHe++; this.caption(this.here(), 'Газ в золотом кольце вырос из твоих ядер. Его гелий окажется в твоих недрах.', CAP_C, 'star2:own'); }
    if (g.m) this.eatAsh(g.m);
  },
  // пепел чужой (или прежней своей) звезды: ядро сразу в недрах — в задании видно, что стало больше
  /** @param {string} k */
  eatAsh(k) {
    const [Z, N] = k.split(',').map(Number), I = this.inr || P, a = Math.random() * TAU, d = rnd(1, ST_CORE * .8), o = this.mk(Z, N, I.x + Math.cos(a) * d, I.y + Math.sin(a) * d); o.age = 0; o.mine = true;
    this.nst.ash++; Codex.note('n:' + k); fxRing(P.x, P.y, this.r(), SU_ASHC, this.r() + 1.6, .5); Sfx.play('segment');
    this.float(P.x, P.y - this.r() - .7, `${NUC_NAME[k][0]} в недрах`, SU_ASHC, 15);
    this.caption(this.here(), 'Это пепел взорвавшейся звезды: готовые ядра. Они уже в твоих недрах.', CAP_C, 'star2:ash');
  },
  here() { return { x: 0, y: 0, scr: () => W2S(P.x, P.y) }; },

  /** @param {number} dt @param {boolean} on @param {number} r @param {number} reach @param {number} K */
  tickStars(dt, on, r, reach, K) {
    const far = viewRadius() * 1.4;
    for (const s of this.bs) {
      s.age += dt; const dx = P.x - s.x, dy = P.y - s.y, d = Math.hypot(dx, dy) || 1e-6, R = this.rOf(s.m), small = s.m < this.m * SU_OWN && !s.sn;
      s.pull = 0; s.rob = 0;
      if (s.fast && d > viewRadius() * 2) { s.dead = true; continue; }
      if (d < far && on && s.age > .2) {
        if (small) {
          if (d < r * .85 + R * .35) { this.swallow(s); continue; }
          if (s.go) { const v = 13 * K; s.vx = dx / d * v; s.vy = dy / d * v; s.pull = 1; }
          else if (d < reach + R) { s.pull = 1 - d / (reach + R); const f = (10 * s.pull + 5) * K; s.vx += dx / d * f * dt; s.vy += dy / d * f * dt; }
        } else if (this.inv <= 0) {
          if (d < (r + R) * .82) this.hit(s, dx / d, dy / d);
          else if (d < r + R + SU_DR * K) { s.rob = 1 - (d - (r + R) * .82) / (SU_DR * K + (r + R) * .18); this.rob = s; this.lose(this.m * SU_DK * s.rob * dt); P.x -= dx / d * SU_PL * s.rob * K * dt; P.y -= dy / d * SU_PL * s.rob * K * dt; if (this.robT <= 0) { this.robT = .5; Sfx.play('fizzle'); } }
        }
      }
      if (!s.fast && !s.go && !s.pull) { const v = Math.hypot(s.vx, s.vy), k = Math.exp(-dt * (v > 1.2 * K ? 1.5 : 0)); s.vx = s.vx * k + randn() * .1 * Math.sqrt(dt); s.vy = s.vy * k + randn() * .1 * Math.sqrt(dt); }
      s.x += s.vx * dt; s.y += s.vy * dt;
    }
    this.bs = this.bs.filter(s => !s.dead);
  },
  swallow(s) {
    s.dead = true; this.nst.eaten++; const d = s.m * SU_EAT / (1 + this.m / SU_SOFT); this.grow(d); this.pop = 1; this.feed(SU_TS); this.la.star = true; Tips.did('star2:star');
    fxFlash(s.x, s.y, 1.2 * this.vs(), suCol(s.m), .45); fxRing(P.x, P.y, this.r(), suCol(this.m), this.r() + 2 * this.vs(), .5); Sfx.play('collide');
    this.float(P.x, P.y - this.r() - .7, `+${suN(Math.max(d, .01))}`, [255, 230, 160], 16);
    const R = this.exRun; if (R && R.k === 'clu') { R.s++; R.n++; Sfx.play('star'); }
  },
  /** врезался в звезду больше себя */
  hit(s, ux, uy) { this.knock(ux, uy, SU_HIT, 'звезда больше тебя'); s.m = Math.min(160, s.m * 1.03); },
  /** отбросило: масса сорвана, миг без руля и SU_INV с неуязвим @param {number} ux @param {number} uy @param {number} share @param {string} why */
  knock(ux, uy, share, why) {
    const was = this.m; this.lose(this.m * share); this.inv = SU_INV; this.sick = 1; this.sq = null; this.held0 = mouse.down; this.nst.hit++;
    const v = 12 * this.vs(); P.vx = this.mv.x = ux * v; P.vy = this.mv.y = uy * v; P.dashT = .3; this.shed(9, .8);
    fxFlash(P.x, P.y, 1.6 * this.vs(), [255, 170, 130], .4); fxRing(P.x, P.y, this.r(), SU_BADC, this.r() + 3 * this.vs(), .5); Sfx.play('jolt', .5);
    this.float(P.x, P.y - this.r() - .8, was - this.m > .004 ? `${why}: −${suN(was - this.m)}` : why, SU_BADC, 15);
  },
  // чёрная дыра тянет тем сильнее, чем ближе; коснулся — оторвала часть массы и вышвырнула. Диск вокруг неё восполняется
  tickHole(dt, K) {
    const H = this.hole; if (!H) return; H.age += dt;
    const dx = H.x - P.x, dy = H.y - P.y, d = Math.hypot(dx, dy) || 1e-6, X = this.exRun && this.exRun.k === 'hole';
    if (d < 9 * K) { const u = Math.min(11, SU_BHP * (3 * K / d) ** 1.5) * K; if (P.dashT <= 0) { P.x += dx / d * u * dt; P.y += dy / d * u * dt; } this.la.hole = true; }
    if (d < SU_BHR * K + this.r() * .55 && this.inv <= 0) { this.knock(-dx / d, -dy / d, SU_BHL, 'дыра оторвала газ'); if (X) { const R = this.exRun; R.s = Math.max(0, R.s - SU_BH_FALL); } }
    if (d < 25 * K && this.gas.filter(g => g.orb).length < SU_BHN && Math.random() < dt * (X ? 9 : 3)) this.disk();
  },
  // чужая звезда раздувается и взрывается: волна бьёт, а на месте остаётся пепел — готовые ядра
  tickNova(dt, K) {
    const W = this.wave;
    if (W) {
      W.r += SU_SNV * K * dt; const dx = P.x - W.x, dy = P.y - W.y, d = Math.hypot(dx, dy) || 1e-6;
      if (!W.hit && W.r > d) { W.hit = true; if (d < SU_SNR * K && this.inv <= 0) this.knock(dx / d, dy / d, SU_SNL, 'волна взрыва'); }
      if (W.r > SU_SNR * K) this.wave = null;
    }
    const s = this.bs.find(s => s.sn);
    if (s) { if ((s.sn -= dt) <= 0) this.explode(s, K); return; }
    if (this.chap < 3 || this.exRun || this.exWait() || this.fuel < 2 || (this.snT -= dt) > 0) return;
    this.snT = SU_SNT;
    const c = this.bs.filter(s => s.m > this.m * 1.2 && inView(s.x, s.y, -2)).sort((a, b) => b.m - a.m)[0], a = Math.random() * TAU, dd = 8 * K, n = c || this.star(Math.max(9, this.m * 2), P.x + Math.cos(a) * dd, P.y + Math.sin(a) * dd, 0, 0);
    n.m = Math.max(n.m, 9); n.sn = SU_SNW; n.vx = n.vy = 0; Sfx.play('rush');
    this.spot(n, 'Чужая сверхновая', 'Эта звезда раздулась и сейчас взорвётся. Отлети подальше от волны.\nПотом вернись: на её месте останется пепел, готовые ядра углерода и кислорода.', this.rOf(n.m) * 1.6, () => !n.dead);
  },
  explode(s, K) {
    s.dead = true; this.wave = { x: s.x, y: s.y, r: .5, hit: false, dead: false };
    for (let i = 0; i < SU_ASH * 2; i++) { const a = TAU * (i + Math.random() * .6) / SU_ASH / 2, v = rnd(2, 4.5) * K, g = this.puff(s.x, s.y, Math.cos(a) * v, Math.sin(a) * v, -.2); if (i % 2) g.m = i % 4 === 1 ? '6,6' : '8,8'; else g.rich = true; this.gas.push(g); }
    fxFlash(s.x, s.y, 7 * K, [255, 245, 220], 1.1); fxRing(s.x, s.y, 1, [255, 220, 160], 8 * K, .9); Sfx.play('collide'); Sfx.play('overheat');
  },
  // ---------- вызовы снаружи ----------
  exSpec(k) {
    if (k === 'clu') return { k, n: 'Скопление', lb: 's.clu', T: SU_CLU_T, need: SU_CLU_NEED, start: R => { R.cd = 0; R.m = 2; }, tick: (dt, R) => this.cluFeed(dt, R),
      hud: R => [{ ic: '★', n: R.s, score: true }], sum: R => `звёзд проглочено: ${R.s}` };
    if (k === 'hole') return { k, n: 'Чёрная дыра', lb: 's.hole', T: SU_BH_T, need: SU_BH_NEED, start: () => { if (!this.hole || Math.hypot(this.hole.x - P.x, this.hole.y - P.y) > 14 * this.vs()) this.mkHole(11 * this.vs()); },
      hud: R => [{ ic: '●', n: R.s, score: true }], sum: R => `порций густого газа: ${R.s}` };
    return Stars.exSpec.call(this, k);
  },
  /** «Скопление»: звёзды летят через кадр, меньше тебя и больше @param {number} dt @param {any} R */
  cluFeed(dt, R) {
    const [hw, hh] = halfView(refZ()), K = this.vs();
    const from = (/** @type {number} */ m, /** @type {number} */ v, /** @type {number} */ w) => { const p = rimPos(1.5, refZ()), tx = cam.x + rnd(-hw, hw) * w - p.x, ty = cam.y + rnd(-hh, hh) * w - p.y, d = Math.hypot(tx, ty) || 1; const s = this.star(m, p.x, p.y, tx / d * v, ty / d * v); s.fast = true; return s; };
    if ((R.cd -= dt) <= 0) { R.cd = SU_CLU_CD; if (this.bs.filter(s => s.m < this.m && inRef(s.x, s.y)).length < 7) from(this.m * Math.exp(rnd(-1.3, -.25)), rnd(1.4, 3) * K, .6); }
    if ((R.m -= dt) <= 0) { R.m = SU_BIG_CD; from(this.m * rnd(1.6, 3.2), rnd(3, 4.5) * K, .35); }
  },

  // ---------- нырок ----------
  /** новое топливо загорелось */
  light() {
    const k = this.fuel++; this.sq = null; this.held0 = true; this.pop = 1;
    fxFlash(P.x, P.y, 5 * this.vs(), [255, 240, 200], .9); fxRing(P.x, P.y, .5, suCol(this.m), 12 * this.vs(), 1.1); fxRing(P.x, P.y, .3, GOLD, 7 * this.vs(), .8); Sfx.play('ignite');
    if (!k) { this.lit1 = true; this.float(P.x, P.y - this.r() - 1, 'водород загорелся: ты звезда', GOLD, 19); msg('В тебе загорелся водород. Теперь ты красный карлик, самая маленькая из звёзд. Расти дальше.'); this.fillStars(); return; }
    this.float(P.x, P.y - this.r() - 1, k === 1 ? 'загорелся гелий' : 'загорелся кислород', GOLD, 19);
    if (this.ignAt !== null) this.ignAt = this.clock - this.frz; // новое топливо — полная полоска
    this.dive('core');
  },
  /** @param {'core' | 'gas'} to */
  dive(to) { if (this.go) return; this.go = { t: 0, to }; this.sq = null; if (this.sl.held) this.sl.drop(); mouse.down = false; this.held0 = true; Sfx.play('throw'); },
  /** смена слоя: другой мир ждёт там же, где ты его оставил @param {'core' | 'gas'} to */
  swap(to) {
    const p = { x: P.x, y: P.y };
    if (to === 'core') {
      this.out = { p, gas: this.gas }; this.gas = []; this.phase = 'core'; this.nst.dive++;
      const I = this.inr || (this.inr = p); P.x = I.x; P.y = I.y; this.C = { x: P.x, y: P.y }; this.ignT = this.t - 1; this.calmAt = G.T;
      if (this.ignAt === null) { this.ignAt = this.clock; this.frz = 0; this.warned = false; this.readyAt = null; }
    } else { this.inr = p; this.phase = 'gas'; this.gas = this.out.gas; P.x = this.out.p.x; P.y = this.out.p.y; this.inv = Math.max(this.inv, 1.5); this.la.up = true; }
    P.vx = P.vy = 0; this.mv = { x: 0, y: 0 }; cam.x = P.x; cam.y = P.y; cam.z = zoomFor(this); this.floats = []; G.fx = []; this.capts = [];
    if (to === 'core' && !this.filled) this.fillCore();
  },
  /** недра: протоны и ⁴He вокруг и по всему тору недр; гелия — доля облака, твой из «Ядер» — сверх неё */
  fillCore() {
    const { x, y } = P, n = Math.round(lerp(ST_NUCN[0], ST_NUCN[1], this.mu)), nHe = Math.min(Math.round(n * ST_HEMAX), Math.max(3, Math.round(this.heP * n)) + this.myHe);
    this.filled = true; this.he0 = this.heP; this.hT = 0; this.beT = 2; this.deepT = 0;
    const put = (/** @type {boolean} */ he, /** @type {number} */ px, /** @type {number} */ py) => this.mk(he ? 2 : 1, he ? 2 : 0, px, py, randn() * .4, randn() * .4);
    for (let i = 0; i < n; i++) { const a = i * 2.4 + Math.random() * .5, d = ST_CORE * Math.sqrt((i + .7) / n) * .95; put(i * nHe % n < nHe, x + Math.cos(a) * d, y + Math.sin(a) * d).age = -Math.random() * .4; }
    const L = torL(this), [cw, ch] = halfView(refZ()), nC = torWant(ST_CORE_D, L) - this.o.length, nh = Math.round(this.he0 * nC);
    for (let i = 0; i < nC; i++) { let px = x, py = y; for (let k = 0; k < 24; k++) { px = x + rnd(-L / 2, L / 2); py = y + rnd(-L / 2, L / 2); if (Math.abs(px - x) > cw + 1 || Math.abs(py - y) > ch + 1) break; } put(i < nh, px, py).age = 1; }
    if (this.myHe) { this.float(x, y + 2.2, `твой гелий из «Ядер»: +${this.myHe} ⁴He`, GOLD, 15); this.floats[this.floats.length - 1].t = -1; }
    Spot.show(REST_AT, 'Горючее звезды', `Полоска показывает, сколько тебе ещё гореть.\nГорючее кончается? Вынырни и поешь газа: свежий водород продлит жизнь.`);
  },
  ignite() { this.fuel = 3; this.m = Math.max(this.m, 12); this.lit1 = true; this.setMu(); this.swap('core'); }, // только для cheat()

  // кислород горит лишь у тяжёлой звезды
  outcome(a, b) { const R = Stars.outcome.call(this, a, b); return R.p && this.fuel < 3 ? { why: 'кислород загорится, когда звезда дорастёт до 8' } : R; },

  update(dt, act) {
    const g = this.go;
    if (g && act) { const a = g.t; g.t += dt / SU_GO; if (a < .5 && g.t >= .5) this.swap(g.to); if (g.t >= 1) this.go = null; }
    Stars.update.call(this, dt, act);
    if (this.phase === 'core' && act) this.tickCaps(dt);
  },
  supernova() {
    if (this.phase === 'gas') this.swap('core'); this.go = null;
    Stars.supernova.call(this);
    if (this.failed && this.m < SU_FUEL[2]) msg(this.lastStar() ? `Горючее кончилось, и звезда погасла без ${ST_GOAL}. Недостающие ядра принесут взрывы других звёзд` : 'Горючее кончилось, и звезда сбросила оболочку. Собери её газ и зажгись снова.');
  },
  // догорел без цели: вокруг твой же пепел, масса — половина порога; наберёшь её снова и нырнёшь в новые недра
  reborn() {
    const ash = this.o.filter(o => !o.dead && ST_NUC.includes(nkey(o))).map(nkey), he = Math.min(ST_HEMAX, (this.heP + this.heCore()) / 2);
    for (const o of this.o) o.dead = true; this.o = []; this.fuel = Math.max(1, this.fuel - 1); this.starN++; this.heP = he;
    Object.assign(this, { doneAt: null, endCd: -1, boom: 0, failed: false, ignAt: null, ignT: null, he0: null, warned: false, frz: 0, readyAt: null, filled: false, autoCd: 1 });
    this.m = SU_FUEL[this.fuel] * .55; this.setMu(); this.swap('gas'); this.inr = null; this.go = null;
    if (Exam.ask && Exam.ask.of === this) Exam.ask.t0 = G.T;
    const K = this.vs(); for (let i = 0; i < ash.length; i++) { const a = i * 2.4, d = (2.5 + 5 * Math.sqrt(i / Math.max(8, ash.length))) * K, g = this.puff(P.x + Math.cos(a) * d, P.y + Math.sin(a) * d, 0, 0, 0); g.m = ash[i]; this.gas.push(g); }
    this.cloud(P.x + 5 * K, P.y, 0); this.cloud(P.x - 4 * K, P.y + 3 * K, 0); Sfx.play('segment');
    Spot.show({ x: P.x, y: P.y }, this.lastStar() ? 'Последняя звезда' : 'Новая звезда из пепла', this.lastStar() ? `Это последняя звезда из ${ST_TRIES}. Догорит без ${ST_GOAL}, и бонуса не будет.\nЗелёный пепел вокруг: твои прежние ядра. Собери их, и они вернутся в недра.`
      : 'Ты снова сгусток, но не с нуля. Зелёный пепел вокруг: твои прежние ядра.\nСобери их, и они вернутся в недра. Потом набери массу и сожмись.', 7 * K);
  },

  // ---------- главы ----------
  onChap(ch) {
    if (ch === 3) this.la.ch3 = true;
    if (ch === 3 && !this.hole && this.phase === 'gas') this.mkHole(16 * this.vs());
  },
  // понятия — стоп-кадром, раз за игру; остальное — надписью
  teach() {
    if (this.chap >= 3 && !this.hole) this.mkHole(16 * this.vs()); // вынырнул в главе 3
    if (this.ripe() && !this.sq) this.spot({ x: P.x, y: P.y }, 'Сжатие', `Массы хватает. ${isTouch() ? 'Держи ◉' : 'Зажми кнопку мыши и держи'}: ты сожмёшься, и внутри станет жарче. Отпусти, когда дуга вокруг тебя станет золотой.\nПеретянешь, и вспышка сдует часть газа.`, this.r() * 2, () => this.ripe());
    if (this.fuel === 1 && !this.exRun && !this.exDue()) {
      const L = this.bs.filter(s => !s.sn && s.age > .5 && inView(s.x, s.y, -1.2)), big = L.filter(s => s.m > this.m)[0], sm = L.filter(s => s.m < this.m * SU_OWN)[0];
      if (big || sm) this.spot(big || sm, 'Другие звёзды', 'Звезда в золотом кольце меньше тебя: догони её, и её газ станет твоим.\nЗвезда в красном кольце больше тебя: рядом с ней ты теряешь газ. Обходи её, пока не подрастёшь.', this.rOf((big || sm).m) * 1.6);
    }
    const H = this.hole; if (H && inView(H.x, H.y, -2)) this.spot(H, 'Чёрная дыра', 'Она осталась от взорвавшейся звезды. Вокруг неё кружит самый густой газ, он питает лучше обычного.\nБери его с краю: у самой дыры не вырваться, и она оторвёт часть твоей массы.', SU_BHR * this.vs() * 3);
    if (this.ignAt !== null && this.la.up && !this.exRun) this.caption(this.here(), 'Полоска горючего растёт, когда ты ешь: в газе свежий водород.', CAP_C, 'star2:fuel');
  },
  latch(k, v) { if (v) this.la[k] = true; return !!this.la[k]; },
  steps0() {
    const S = Stars.steps0.call(this), X = this.exRes, F = this.fuel, sq = isTouch() ? 'держи ◉ и отпусти' : 'зажми, держи и отпусти', p = (/** @type {number} */ a, /** @type {number} */ b) => [Math.round(100 * clamp(Math.log(this.m / a) / Math.log(b / a), 0, 1)), 100];
    const at = (/** @type {string} */ t) => { const s = S.find(s => s.t.startsWith(t)); return this.phase === 'gas' && this.ignAt !== null && !s.d && !s.ex ? { ...s, h: 'ядра сливаются внутри: нажми «В недра»', core: true } : s; }, grow = (/** @type {number} */ m) => (this.m < m ? `дорасти до массы ${suN(m)}, потом ` : '');
    return [
      { t: 'Собрать газ', h: 'лети через облака, и газ упадёт на тебя', p: p(SU_M0, SU_FUEL[0]), s: 'газа хватает', d: this.latch('gas', F > 0 || this.m >= SU_FUEL[0]), ch: 1 },
      { t: 'Зажечь водород', h: `${sq}, когда дуга вокруг тебя станет золотой`, s: 'водород горит', d: F > 0, ch: 1 },
      { t: 'Проглотить звезду', h: 'догони звезду в золотом кольце: она меньше тебя', s: 'звезда проглочена', d: !!this.la.star, ch: 1 },
      { t: `Скопление: проглотить как можно больше звёзд за ${SU_CLU_T} с`, h: 'в золотом кольце те, что меньше тебя. Красных обходи', s: `«Скопление»: счёт ${X.clu ?? 0}`, d: X.clu !== undefined, ch: 1.5, ex: 'clu', wait: true },
      { t: 'Зажечь гелий', h: `${grow(SU_FUEL[1])}сожмись: ${sq} на золотой дуге`, p: p(SU_FUEL[0], SU_FUEL[1]), s: 'гелий горит', d: (this.latch('mid', this.m >= SU_FUEL[1]), F > 1), ch: 2 },
      { ...at('Сделать углерод'), ch: 2 }, { ...at('Сделать кислород'), ch: 2 }, { ...at('Бериллий'), ch: 2.5 },
      { t: 'Вынырнуть наружу', h: 'нажми «Наружу»', s: 'ты снова снаружи', d: this.latch('out3', !!this.la.ch3 && this.phase === 'gas') || F > 2, ch: 3 },
      { t: `Дорасти до массы ${SU_FUEL[2]}`, h: 'ешь газ и звёзды в золотом кольце. Самый густой газ у чёрной дыры', p: p(SU_FUEL[1], SU_FUEL[2]), s: 'ты гигант', d: this.latch('big', F > 2 || this.m >= SU_FUEL[2]), ch: 3 },
      { t: `Чёрная дыра: съесть как можно больше густого газа за ${SU_BH_T} с`, h: 'бери газ с края диска: у самой дыры тянет сильнее', s: `«Чёрная дыра»: счёт ${X.hole ?? 0}`, d: X.hole !== undefined, ch: 3.5, ex: 'hole', wait: true },
      { t: 'Зажечь кислород', h: `${this.phase === 'core' ? 'вынырни наружу, ' : ''}${grow(SU_FUEL[2])}сожмись: ${sq} на золотой дуге`, p: p(SU_FUEL[1], SU_FUEL[2]), s: 'кислород горит', d: F > 2, ch: 4 },
      { ...at('Сделать азот'), ch: 4 }, { ...at('Сделать фосфор'), ch: 4 }, { ...at('Накопить'), ch: 4 }, { ...at('Сверхновая'), ch: 4.5 },
    ];
  },
  /** глава-вызов, до которой дошёл: её плашка ждёт в своём слое; нет такой — null */
  exDue() { return this.exWait() ? this.chs[this.steps0().find(s => !s.d).ch] : null; },
  // одна кнопка: нырнуть или вынырнуть. В вызове и на его плашке её нет
  shopItems() {
    if (this.go || this.exRun || this.doneAt !== null || G.prev || this.fuel < 2 || this.readyAt !== null || this.ignAt === null) return [];
    const up = this.phase === 'core', C = this.exDue(); // вызов ждёт в другом слое — туда и дорога
    if (C && !!C.out !== up) return [];
    return [up ? { k: 'up', ic: '☀', name: 'Наружу', about: 'вынырнуть и поесть газа', c: 0, now: true, pri: !!C || (this.fuel < 3 && this.chap >= 3) } : { k: 'down', ic: '◎', name: 'В недра', about: 'вернуться к ядрам', c: 0, now: true, pri: !!C || !!/** @type {any} */ (this.steps0().find(s => !s.d) || {}).core }];
  },
  renderShop(el) { Shop.render(this, el); },
  buy(i) { const r = this.shopItems()[i]; if (r) this.dive(r.k === 'up' ? 'gas' : 'core'); },

  cheat() { this.exRes.clu ??= 0; this.exRes.hole ??= 0; for (const k of ['gas', 'star', 'out3', 'big', 'up', 'ch3', 'gulp']) this.la[k] = true; if (this.chap < 4) this.chap = 4; Stars.cheat.call(this); },
  tally() {
    const T = Stars.tally.call(this);
    return { ...T, rows: [...T.rows.slice(0, 1), ['масса · проглочено звёзд', `${suN(this.m)} · ${this.nst.eaten}`], ['«Скопление» · «Чёрная дыра»', `${this.exRes.clu ?? 0} · ${this.exRes.hole ?? 0}`], ...T.rows.slice(1).map(r => (/^вызовы: коллапс/.test(String(r[0])) ? ['«Бериллий» · «Сверхновая»', `${this.exRes.be ?? 0} · ${this.exRes.nova ?? 0}`] : r))] };
  },

  // ---------- рисование ----------
  draw(al) {
    if (this.phase === 'core') { Stars.draw.call(this, al); return; }
    const z = cam.z, K = this.vs(), r = this.r();
    // туманность на сетке мира: видно, что летишь
    const gs = 11, gx = Math.round(cam.x / gs), gy = Math.round(cam.y / gs), [hw, hh] = halfView(), nx = Math.ceil(hw / gs) + 1, ny = Math.ceil(hh / gs) + 1;
    for (let i = -nx; i <= nx; i++) for (let j = -ny; j <= ny; j++) {
      const u = gx + i, v = gy + j, h = Math.abs(Math.sin(u * 127.1 + v * 311.7) * 43758.5) % 1; if (h > .55) continue;
      const [sx, sy] = W2S((u + h) * gs, (v + (h * 7.3) % 1) * gs), R = (5 + 8 * h) * z; if (onScreen(sx, sy, R)) glow(sx, sy, R, h < .2 ? [90, 70, 190] : h < .4 ? [150, 60, 120] : [60, 90, 170], .24 * al);
    }
    const H = this.hole; if (H) this.drawHole(H, al, z, K);
    const gz = K ** .5;
    for (const g of this.gas) {
      if (g.dead || g.age <= 0) continue; const [sx, sy] = W2S(g.x, g.y); if (!onScreen(sx, sy, 24)) continue;
      const a = al * appear(g.age), v = Math.hypot(g.vx, g.vy);
      if ((g.go || v > 4 * K) && !g.orb) { const [tx, ty] = W2S(g.x - g.vx * .09, g.y - g.vy * .09); line(tx, ty, sx, sy, g.m ? SU_ASHC : g.he ? [255, 225, 150] : [170, 200, 255], .45 * a, Math.max(1.5, .16 * gz * z)); }
      if (g.m) { glow(sx, sy, .8 * gz * z, SU_ASHC, .5 * a); ball(sx, sy, .22 * gz * z, [200, 255, 215], .95 * a); continue; }
      const c = g.rich ? [255, 170, 90] : g.he || g.li ? [255, 225, 150] : [165, 195, 255], S = (g.thin ? .5 : g.rich ? .8 : 1.45) * gz;
      if (g.own) ring(sx, sy, .34 * gz * z, GOLD, .75 * a, 1.5);
      glow(sx, sy, S * z, c, (g.rich ? .5 : .24) * a); ball(sx, sy, Math.max(1, .09 * gz * z), mixc(c, [255, 255, 255], .55), .85 * a);
    }
    for (const s of this.bs) this.drawBody(s, al, z, K, r);
    const W = this.wave; if (W) { const [sx, sy] = W2S(W.x, W.y), k = 1 - W.r / (SU_SNR * K); ring(sx, sy, W.r * z, [255, 225, 170], .9 * k * al, 7 * k + 2); ring(sx, sy, W.r * z * .93, [255, 140, 90], .5 * k * al, 12 * k + 2); }
    this.drawMe(al, z, r, K); ctx.globalAlpha = 1;
  },
  /** звезда: корона, шар, пятна жара @param {number} sx @param {number} sy @param {number} R в пикселях @param {RGB} c @param {number} a @param {number} ph */
  sun(sx, sy, R, c, a, ph, hot = 1) {
    const tw = 1 + .06 * Math.sin(G.T * 2.3 + ph); glow(sx, sy, R * 2.5 * tw, c, .42 * a * hot); glow(sx, sy, R * 1.5, mixc(c, [255, 255, 255], .4), .5 * a * hot);
    const g = ctx.createRadialGradient(sx, sy, R * .1, sx, sy, R); g.addColorStop(0, rgb(mixc(c, [255, 255, 255], .75), a)); g.addColorStop(.62, rgb(mixc(c, [255, 255, 255], .2), a)); g.addColorStop(1, rgb(mixc(c, [60, 10, 0], .28), a));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, R, 0, TAU); ctx.fill();
    if (R < 13) return;
    ctx.save(); ctx.beginPath(); ctx.arc(sx, sy, R, 0, TAU); ctx.clip();
    for (let i = 0; i < 6; i++) { const w = G.T * (.25 + .07 * i) + ph + i * 1.7, d = R * (.35 + .4 * ((i * .37) % 1)); glow(sx + Math.cos(w) * d, sy + Math.sin(w * .8 + i) * d, R * .42, i % 2 ? mixc(c, [120, 20, 0], .5) : [255, 255, 255], .2 * a); }
    ctx.restore();
  },
  /** ручеёк газа от точки к точке @param {number[]} a @param {number[]} b @param {RGB} c @param {number} k сила 0…1 */
  stream(a, b, c, k, al) {
    const dx = b[0] - a[0], dy = b[1] - a[1], n = 7; if (k <= 0) return;
    for (let i = 0; i < n; i++) { const t = (G.T * 1.5 + i / n) % 1, w = Math.sin(t * Math.PI) * .16; glow(a[0] + dx * t - dy * w, a[1] + dy * t + dx * w, (3 + 5 * k) * (1.2 - .5 * t), c, .75 * al * Math.min(1, k * 2) * Math.sin(t * Math.PI)); }
  },
  drawBody(s, al, z, K, r) {
    const [sx, sy] = W2S(s.x, s.y), R0 = this.rOf(s.m), sn = s.sn ? 1 - s.sn / SU_SNW : 0, R = R0 * (1 + .55 * sn + (sn ? .05 * Math.sin(G.T * (8 + 14 * sn)) : 0)) * z * clamp(s.age * 2, 0, 1);
    if (s.dead || !onScreen(sx, sy, R * 2.6)) return;
    const small = s.m < this.m * SU_OWN && !s.sn, c = s.sn ? /** @type {RGB} */ (mixc([255, 90, 60], [255, 240, 220], sn * sn)) : suCol(Math.max(.08, s.m)), me = W2S(P.x, P.y);
    if (small && s.pull) this.stream([sx, sy], me, c, s.pull, al);
    this.sun(sx, sy, R, c, al, s.ph, s.m < .08 ? .5 : 1);
    if (!this.fuel) return;
    if (s.sn) { const [cx, cy] = [sx, sy]; ring(cx, cy, R + 8 + 30 * (1 - sn), SU_BADC, (.6 + .35 * Math.sin(G.T * 12)) * al, 3); return; }
    if (small) ring(sx, sy, R + 5, GOLD, .75 * al, 2); else ring(sx, sy, R + 6, SU_BADC, (s.rob ? 1 : .8) * al, s.rob ? 4 : 2.5, [9, 6]);
    if (s.rob) { ring(sx, sy, R + SU_DR * K * z, SU_BADC, .2 * al, 1, [4, 6]); this.stream(me, [sx, sy], suCol(this.m), .3 + s.rob, al); }
  },
  drawHole(H, al, z, K) {
    const [sx, sy] = W2S(H.x, H.y), R = SU_BHR * K * z, a = al * clamp(H.age, 0, 1); if (!onScreen(sx, sy, R * 7)) return;
    glow(sx, sy, R * 6, [255, 130, 60], .2 * a);
    for (let i = 0; i < 5; i++) { const w = -G.T * (1.6 - i * .22) + i * 2.1; arc(sx, sy, R * (1.5 + i * .62), w, w + 2.4 - i * .15, i % 2 ? [255, 200, 130] : [255, 140, 70], (.5 - i * .07) * a, (7 - i) * K); }
    ctx.fillStyle = rgb([0, 0, 0], a); ctx.beginPath(); ctx.arc(sx, sy, R, 0, TAU); ctx.fill();
    ring(sx, sy, R * 1.04, [255, 235, 200], .95 * a, 2.5); ring(sx, sy, R * 1.16, [255, 170, 90], .5 * a, 4);
  },
  drawMe(al, z, r, K) {
    const [sx, sy] = W2S(P.x, P.y), S = this.sq, q = S ? Math.min(1, S.t / SU_SQT) : 0, hid = this.inv > 0 && Math.sin(G.T * 30) > .3 ? .45 : 1, a = al * hid;
    const R = r * z * (1 - .3 * q + .1 * this.pop + (q > SU_BAND ? .03 * Math.sin(G.T * 40) : 0)), reach = (r + (SU_REACH + SU_GULP * q) * K) * z;
    if (S || this.gulpT > 0) { ring(sx, sy, reach, q >= SU_BAND ? GOLD : [170, 200, 255], (.25 + .4 * q) * a, 1.5, [5, 7]); glow(sx, sy, reach, q >= SU_BAND ? GOLD : [150, 180, 255], (.06 + .12 * q) * a); }
    if (!this.fuel) { // ещё не звезда: клубок холодного газа, с массой теплеет
      const k = clamp(Math.log(this.m / SU_M0) / Math.log(SU_FUEL[0] / SU_M0), 0, 1), c = /** @type {RGB} */ (mixc(SU_COLD, [255, 130, 80], k * .8 + .2 * q));
      glow(sx, sy, R * 2.6, c, .4 * a);
      for (let i = 0; i < 9; i++) { const w = G.T * (.7 + .5 * q) + i * TAU / 9, d = R * (.62 + .22 * Math.sin(G.T * 1.3 + i * 2)); glow(sx + Math.cos(w) * d, sy + Math.sin(w) * d, R * .75, i % 3 ? c : [170, 200, 255], .5 * a); }
      glow(sx, sy, R * .9, [255, 235, 220], (.35 + .4 * k + .25 * q) * a);
    } else {
      const c = /** @type {RGB} */ (this.sick > 0 ? mixc(suCol(this.m), SU_BADC, this.sick * .7) : suCol(this.m));
      this.sun(sx, sy, R, c, a, 0, 1 + .8 * q + .5 * this.pop);
      for (let i = 0; i < 3; i++) { const w = G.T * .5 + i * 2.2, h = .22 + .1 * Math.sin(G.T * 1.7 + i * 3); arc(sx + Math.cos(w) * R, sy + Math.sin(w) * R, R * h, w - 1.7, w + 1.7, c, .7 * a, Math.max(1.5, R * .05)); }
    }
    if (G.prev || !G.started) return;
    // дуга роста: сколько до следующего топлива; дошла — золотая, пора сжиматься
    const n = this.need(), Rg = Math.max(R, r * z) + 9, top = -Math.PI / 2;
    if (n !== null && !this.exRun) {
      const lo = this.fuel ? SU_FUEL[this.fuel - 1] : SU_M0, k = clamp(Math.log(this.m / lo) / Math.log(n / lo), 0, 1), ripe = this.ripe();
      if (!S) { ring(sx, sy, Rg, [255, 255, 255], .3 * a, 4); arc(sx, sy, Rg, top, top + TAU * k, ripe ? GOLD : [200, 225, 255], (ripe ? .7 + .3 * Math.sin(G.T * 6) : .85) * a, 4); }
    }
    if (S && S.t > .06) { // весы сжатия: золотая часть — отпустить, конец — вспышка
      const A = (/** @type {number} */ u) => top + TAU * u, R2 = Rg + 5, g = q >= SU_BAND;
      arc(sx, sy, R2, A(0), A(SU_BAND), [255, 255, 255], .18 * a, 7); arc(sx, sy, R2, A(SU_BAND), A(.97), GOLD, (.4 + .2 * Math.sin(G.T * 8)) * a, 7); arc(sx, sy, R2, A(.97), A(1), SU_BADC, .9 * a, 9);
      arc(sx, sy, R2, A(0), A(q), g ? [255, 245, 200] : [170, 200, 255], a, 4);
      label(g ? 'отпускай' : 'держи', sx, sy - R2 - 15, 15, g ? GOLD : [205, 215, 240], a, 800);
    } else if (this.ripe()) labelIn(isTouch() ? 'держи ◉: сожмись' : 'зажми и держи: сожмись', sx, sy - Rg - 18, 14, GOLD, (.75 + .25 * Math.sin(G.T * 5)) * a, 800);
    if (n === null || this.exRun) ring(sx, sy, Rg, [255, 255, 255], .55 * a, 2); // ты — в белом кольце, чужие — в золотых и красных
    label(suN(this.m), sx, sy + Rg + 14, 14, [235, 235, 250], .85 * a, 800);
  },
  drawPlayer(al) {
    if (this.phase === 'core') { if (!this.go) Stars.drawPlayer.call(this, al); }
    else {
      if (G.started && !G.paused && !G.prev && !this.go) {
        const gasIn = this.gas.some(g => g.age > 0 && inView(g.x, g.y, -.5));
        if (this.nst.gas < 8 && Tips.ok('star2:fly')) tipLine(isTouch() ? 'веди пальцем: ты полетишь за ним. Собирай газ' : 'веди курсор: ты полетишь за ним. Собирай газ', al);
        else if (this.fuel && this.la.star && !this.la.gulp2 && !this.exRun && Tips.ok('star2:sq')) tipLine(isTouch() ? 'держи ◉ рядом с газом и отпусти на золотой дуге: всё в кольце упадёт на тебя' : 'зажми рядом с газом и отпусти на золотой дуге: всё в кольце упадёт на тебя', al);
        if (!gasIn) { const g = this.gas.filter(g => !g.orb).sort((u, v) => Math.hypot(u.x - P.x, u.y - P.y) - Math.hypot(v.x - P.x, v.y - P.y))[0]; if (g) edgeArrows([[g.x, g.y, 'газ']], 1); }
        if (this.hole && this.chap >= 3 && this.chap < 4) edgeArrows([[this.hole.x, this.hole.y, 'чёрная дыра', [255, 170, 100]]], 1);
        const ash = this.gas.filter(g => g.m && g.age > 0); if (ash.length) { const c = centroid(ash); edgeArrows([[c.x, c.y, 'пепел', SU_ASHC]], 1); }
      }
      for (const f of this.floats) { const [fx, fy] = W2S(f.x, f.y); labelIn(f.txt, fx, fy - 16 - f.t * 26, f.sz, f.c, clamp(1.6 - f.t, 0, 1), 700); }
    }
    if (this.go) this.drawDive(al);
    ctx.globalAlpha = 1;
  },
  // нырок: твой шар растёт и закрывает кадр, под ним мир сменяется, и он тает; наружу — наоборот
  drawDive(al) {
    const g = this.go, k = g.t < .5 ? g.t * 2 : (g.t - .5) * 2, D = Math.hypot(G.W, G.H) * .75, c = suCol(this.m), r0 = this.r() * cam.z, grow = g.to === 'core';
    const ball2 = (/** @type {number} */ R, /** @type {number} */ a) => { const s = ctx.createRadialGradient(G.W / 2, G.H / 2, 0, G.W / 2, G.H / 2, R); s.addColorStop(0, rgb(mixc(c, [255, 255, 255], .8), a)); s.addColorStop(.75, rgb(mixc(c, [255, 255, 255], .25), a)); s.addColorStop(1, rgb(c, 0)); ctx.fillStyle = s; ctx.beginPath(); ctx.arc(G.W / 2, G.H / 2, R, 0, TAU); ctx.fill(); };
    if (grow) { if (g.t < .5) ball2(lerp(r0, D * 1.5, k ** 2.2), al); else ball2(D * 1.5, al * (1 - k)); }
    else if (g.t < .5) ball2(D * 1.5, al * k); else ball2(lerp(D * 1.5, r0, 1 - (1 - k) ** 2.2), al * (1 - k * k));
  },
  overlay(al) { Stars.overlay.call(this, al); if (G.started && !G.prev) this.drawCaptions(); },
  lifeTxt(r, more = '') { if (G.W < 520 && this.phase === 'gas') return `горючего на ${fmtClock(r)}`; return this.m >= SU_FUEL[2] ? Stars.lifeTxt.call(this, r, more) : `масса ${this.Ms} · горючего на ${fmtClock(r)}${more}`; },
  hud() { return this.phase === 'core' ? Stars.hud.call(this) : { title: '', sub: `масса ${suN(this.m)} Солнца · газ: водород и гелий ${Math.round(this.heP * 100)} %`, lines: [], goal: '', laws: [] }; },
};
