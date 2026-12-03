"use strict";
/* Уровень 3, прототип новой концепции «Эволюция ядра» (автор 03.12, урок 156): включается адресом ?evo=1, обычный
   уровень (s1_nuclei.js) не тронут. Спецификация и порядок работ: design/3_nuclei_evolution.md, здесь — шаг 1.
   Ты одна частица: выбираешь протон или нейтрон, ведёшь её сам и растёшь по схеме p, n → ²H → ³H / ³He → ⁴He.
   С кем встретился, тем и стал. Жёсткий свет и слишком сильный удар — шаг назад (смерти нет).
   - вести: к курсору или пальцу; рывок: держать и отпустить (сенсор: ◉), тратит энергию;
   - протон и ядра чувствуют поле: к минусу тянет, от плюса отталкивает; нейтрон не чувствует, но живёт EV_NLIFE;
   - сгустки энергии — запас и на рывок, и на слияние (EV_NEED): потратить сейчас или расти. Крупные кружат у электронов;
   - Вселенная повторяет твой путь: чем ты стал, то начинает попадаться.
   Исходы ударов, барьер и хрупкость — те же, что у обычных «Ядер» (Nuclei.judge). */
// плотности на весь тор (сторона ≈ 87): частицы разрознены, в кадре 16:9 — около десятка
const EV_P = 70, EV_N = 20, EV_E = 22, EV_CL = 60;
const EV_V = 6.5, EV_NLIFE = 90, EV_TAU = 150; // скорость ведения; жизнь нейтрона; остывание света
// поле: сила на единицу заряда, дальность (плазма экранирует); электрон — тот же закон со знаком минус
const EV_K = 13, EV_R = 4.5;
const EV_CAP = 100, EV_E0 = 10, EV_GET = 2, EV_GETE = 4; // энергия: потолок, запас на старте, сгусток и сгусток у электрона
// сколько энергии нужно для шага вверх (по числу нуклонов): меньше — отскок. Без порога схема проходилась за 7 секунд
// (проба ботом 03.12): встреч вокруг много. Упрощение: в природе слияние энергию отдаёт, здесь запас — это твой разгон
const EV_NEED = /** @type {Record<number, number>} */ ({ 1: 40, 2: 65, 3: 80 });
const EV_HIT = 8, EV_COMP = 2.5; // жёсткий луч бьёт одиночный заряженный протон: −энергия (нейтрон луча не замечает)
const EV_D0 = 9, EV_D1 = 22, EV_DT = .55, EV_CHG = 1.1, EV_DC0 = 6, EV_DC1 = 30; // рывок: скорость, длительность, зарядка, цена
const EV_TAP = .14; // короче — случайное нажатие, не рывок
const EV_G = 2.2, EV_GV = 10, EV_GE = 6; // свет: лучей в секунду на старте, скорость, жёсткость
const EV_INV = 1.6, EV_END = 6;
const EV_C = [255, 214, 120], EV_HARD = [205, 150, 255];
const EV_FORM = { '1,0': 'протон', '0,1': 'нейтрон', '1,1': 'дейтерий', '1,2': 'тритий', '2,1': 'гелий-3', '2,2': 'гелий-4' };

const Evo = {
  key: 'nuclei', name: 'Ядра', bg: [22, 8, 40], act: 'держать: рывок', evo: true,
  controls: 'Вести частицу · зажать и отпустить: рывок',
  gest() { return { obj: 'лететь в частицу: встреча', empty: isTouch() ? 'палец ведёт, ◉ держать и отпустить: рывок' : 'курсор ведёт, зажать и отпустить: рывок' }; },
  mk: Nuclei.mk, float: Nuclei.float, drawNuc: Nuclei.drawNuc, coulomb: Nuclei.coulomb, split: Nuclei.split, vBar: Nuclei.vBar, vMax: Nuclei.vMax, fragile: Nuclei.fragile,

  enter(prev) {
    Object.assign(this, { o: [], g: [], es: [], cl: [], el: [], cb: [], floats: [], t: 0, clock: 0, doneAt: null, endCd: -1, kn: 0, spent: 0, uni: [], uniOff: new Set(),
      failed: false, banner: -1.5, advanced: false, cheated: true /* прототип: в таблицы рекордов не идёт */, gT: 0, tk: {}, seen: new Set(), seenAt: {}, path: [],
      me: null, born: '', E: EV_E0, ch: null, was: false, held0: false, inv: 0, hd: [1, 0], f: [0, 0], cd: 3, sawT: 0, he: null, yEnd: null, nLife: EV_NLIFE,
      st: { back: 0, light: 0, shat: 0, bounce: 0, dash: 0, got: 0 } });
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
    const far = (m = 6) => { let p = torPos(0, true); for (let i = 0; i < 20 && Math.hypot(torD(p[0] - P.x), torD(p[1] - P.y)) < m; i++) p = torPos(0, true); return p; };
    const cnt = Z => this.o.filter(o => o.Z === Z).length;
    for (let i = cnt(1); i < EV_P; i++) { const [x, y] = far(); this.mk(1, 0, x, y).age = prev ? 1 : -Math.random(); }
    for (let i = cnt(0); i < this.nWant; i++) { const [x, y] = far(); this.mk(0, 1, x, y).age = prev ? 1 : -Math.random(); }
    for (const o of this.o) if (o.N) o.life = rnd(80, 220);
    for (let i = 0; i < EV_E; i++) { const [x, y] = far(); this.es.push({ x, y, vx: 0, vy: 0 }); }
    for (let i = 0; i < EV_CL; i++) { const [x, y] = far(3); this.clump(x, y, i % 2 === 0); }
    // выбор, кем быть: два тела рядом, лети к одному (на узком экране — одно над другим, иначе подписи налезают)
    const tall = G.W < G.H, d = 3.4;
    this.choice = [['1,0', -1], ['0,1', 1]].map(([k, s]) => ({ k, x: P.x + (tall ? 0 : s * d), y: P.y + (tall ? s * d : 0) }));
    this.stars = pickStars(this.starPool());
  },
  // сгусток энергии: свободный или на орбите электрона (половина)
  clump(x, y, orb) { this.cl.push({ x, y, t: rnd(0, 9), e: orb && this.es.length ? this.es[Math.random() * this.es.length | 0] : null, a: rnd(0, TAU), r: rnd(.9, 1.6) }); },
  wrap(L) { for (const l of [this.o, this.g, this.es, this.cl, this.floats]) torWrap(l, L); this.el = this.el.filter(e => !farOff(e)); if (this.choice) torWrap(this.choice, L); },
  T() { return Math.exp(-this.t / EV_TAU); },
  free(o) { return !o.dead && o !== this.me; },
  spot(o, t, sub, r = 0) { if (this.doneAt !== null) return; if (!Spot.had(t)) this.sawT = this.clock; Spot.show(o, t, sub, r || Math.max(o.rad || 0, NU_R) * 2.4); },
  spotOk() { return !this.ch && !this.advanced; },
  kMe() { return this.me ? nkey(this.me) : ''; },
  need() { return this.me ? EV_NEED[this.me.Z + this.me.N] || 0 : 0; },
  ready() { return this.E >= this.need(); },

  // ---------- встречи ----------
  // как у «Ядер», но ³H + ³He дают гелий, а не литий: путь уровня ведёт к ⁴He
  outcome(a, b, sure) { return a.Z + b.Z === 3 && a.N + b.N === 3 ? { out: [[2, 2], [1, 0], [0, 1]] } : Nuclei.outcome.call(this, a, b, sure); },
  judge(a, b, v, sure) {
    const j = Nuclei.judge.call(this, a, b, v, sure);
    return j.kind === 'fuse' && a === this.me && !this.ready() ? { kind: 'low', label: 'мало энергии для слияния', c: EV_C } : j;
  },
  // годится ли встреча с q сейчас: 0 — нет, 1 — касанием, 2 — рывком
  use(q) { const r = this.me && this.outcome(this.me, q, .1); return !r || !r.out ? 0 : this.vBar(this.me, q) > 0 ? 2 : 1; },
  become(Z, N, why) {
    const old = this.me, k = Z + ',' + N;
    const o = this.mk(Z, N, P.x, P.y, P.vx, P.vy); o.age = 1; o.mine = true; o.held = true; // held: сила Кулона её не двигает (поле на неё — своё, field)
    if (Z === 0) o.life = Math.max(30, this.nLife);
    if (old) { old.dead = true; old.into = o; }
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
    P.x = c.x; P.y = c.y; this.become(Z, N); this.inv = EV_INV;
    for (const q of this.o) if (q !== this.me && Math.hypot(q.x - P.x, q.y - P.y) < 6) q.nb = 3; // сразу после выбора — не встреча, а осмотреться
    fxRing(P.x, P.y, .3, GOLD, 3, .7); Sfx.play('grab');
    this.spot(this.me, 'Сгустки энергии', 'золотые огоньки вокруг: пролети сквозь них. Запас энергии показывает кольцо вокруг тебя');
  },
  // встреча с q на скорости v
  meet(q, v) {
    const m = this.me, j = this.judge(m, q, v), x = (m.x + q.x) / 2, y = (m.y + q.y) / 2, an = Math.atan2(q.y - m.y, q.x - m.x) + Math.PI / 2;
    q.nb = .8;
    if (j.kind === 'shat') {
      this.st.shat++; this.recoil(q);
      if (j.f === m) this.back('удар слишком сильный', an, 'shat'); else this.split(q, an, `${nsym(nkey(q))} разбился: нужно мягче`);
      return;
    }
    if (j.kind !== 'fuse') {
      this.st.bounce++; this.recoil(q); fxRing(x, y, .2, j.c, 1.2, .5);
      if (G.T - (this.sayT || -9) > 1) { this.sayT = G.T; this.float(x, y - .6, j.kind === 'bar' ? 'барьер: нужен рывок сильнее' : j.kind === 'fast' ? 'слишком сильно: разлетелись' : j.kind === 'low' ? 'мало энергии' : j.why, j.c, 13); }
      if (j.kind === 'low') this.spot(m, 'Нужна энергия', 'для слияния запас должен дойти до метки на кольце. Собирай сгустки: у электронов они крупнее');
      if (j.kind === 'bar') this.spot({ x: q.x, y: q.y, rad: q.rad }, 'Барьер', isTouch() ? 'заряды отталкиваются. Пробей: держи ◉, пока копится сила, направь пальцем и отпусти' : 'заряды отталкиваются. Пробей рывком: зажми кнопку мыши, пока копится сила, и отпусти');
      return;
    }
    // слились: ты — самое тяжёлое из того, что вышло, остальное вылетает
    const out = [...j.r.out].sort((a, b) => b[0] + b[1] - a[0] - a[1]), a0 = Math.random() * TAU;
    if (m.Z === 0) this.nLife = m.life;
    this.E -= this.need(); this.burst();
    q.dead = true; const [Z, N] = out.shift(); P.vx *= .4; P.vy *= .4; P.dashT = 0;
    const me = this.become(Z, N); q.into = me; this.inv = Math.max(this.inv, .8);
    out.forEach(([z, n], i) => { const a = a0 + i * TAU / out.length, o = this.mk(z, n, P.x + Math.cos(a), P.y + Math.sin(a), Math.cos(a) * 5, Math.sin(a) * 5); o.age = 1; o.nb = 1.2; if (!z) o.life = rnd(60, 90); });
    fxFlash(P.x, P.y, 1.4, [255, 240, 200], .45); fxRing(P.x, P.y, .3, [255, 220, 150], 3, .7); Sfx.play('segment');
    const k = nkey(me);
    if (k === '1,1') this.spot(me, 'Ты стал дейтерием', 'протон и нейтрон держатся вместе. Он хрупкий: фиолетовые лучи его разбивают, уклоняйся');
    if (k === '1,2' || k === '2,1') this.spot(me, k === '1,2' ? 'Ты стал тритием' : 'Ты стал гелием-3', k === '1,2' ? 'до гелия-4 не хватает протона: нужен рывок' : 'до гелия-4 не хватает нейтрона: хватит касания');
    if (k === '2,2') this.finish();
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
  // шаг назад: остаётся больший осколок, второй улетает
  back(why, an, by) {
    const m = this.me, k = nkey(m), to = k === '1,1' ? this.born : '1,1'; if (!N_BIND[k]) return;
    const [Z, N] = to.split(',').map(Number), z = m.Z - Z, n = m.N - N;
    this.st.back++; if (by === 'light') this.st.light++;
    const lost = this.mk(z, n, P.x + Math.cos(an), P.y + Math.sin(an), Math.cos(an) * 4.5, Math.sin(an) * 4.5); lost.age = 1; lost.nb = 1.5; if (!z) lost.life = rnd(60, 90);
    const o = this.become(Z, N, `${why}: ты снова ${nsym(to)}`); this.inv = EV_INV; this.ch = null;
    fxFlash(P.x, P.y, 1.8, EV_HARD, .5); Sfx.play('decay');
    this.spot(o, 'Шаг назад', 'ядро развалилось, ты остался его большей частью. Набери энергии и слейся снова');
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
  // доля гелия: без шагов назад — 30 %, за каждый меньше, но не ниже 20 %
  Y() { return this.yEnd ?? (this.seen.has('2,2') ? clamp(.3 - .015 * this.st.back, .2, .3) : 0); },

  // ---------- рывок ----------
  qMax() { return clamp((this.E - EV_DC0) / (EV_DC1 - EV_DC0), 0, 1); }, // на сколько хватит энергии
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
      if (this.E >= EV_DC0) this.ch = { t: 0 };
      else { // кадр встанет, когда кнопка отпущена
        this.held0 = true; this.float(P.x, P.y - 1, 'нет энергии: собери сгустки', [255, 150, 130], 14); Sfx.play('fizzle');
        this.spot(this.me, 'Энергия кончилась', 'рывок тратит энергию. Собери золотые сгустки, и кольцо вокруг тебя снова наполнится');
      }
    }
    this.was = down;
    const C = this.ch; if (!C) return;
    if (down) { C.t += dt; return; }
    const q = this.q(); this.ch = null; if (C.t < EV_TAP) return;
    const [x, y] = this.dir(), v = this.dashV(q);
    this.E = Math.max(0, this.E - lerp(EV_DC0, EV_DC1, q)); P.vx = x * v; P.vy = y * v; P.dashT = EV_DT; this.st.dash++; Tips.did('evo:dash');
    fxRing(P.x, P.y, .2, [255, 255, 255], 1.6, .4); Sfx.play('throw');
  },
  // что впереди на линии рывка: ближайшее тело и вердикт
  aim() {
    if (!this.ch || !this.me || this.ch.t < EV_TAP) return null;
    const [dx, dy] = this.dir(), v = this.dashV(this.q()); let best = null, bl = v * EV_DT;
    for (const q of this.o) {
      if (!this.free(q) || q.age < .3) continue;
      const rx = q.x - P.x, ry = q.y - P.y, s = rx * dx + ry * dy, R = (q.rad + this.me.rad) * .85;
      if (s <= 0 || s - R > bl || Math.abs(rx * dy - ry * dx) > R) continue;
      best = q; bl = Math.min(bl, s);
    }
    return { dx, dy, L: bl, q: best, j: best && this.judge(this.me, best, Math.hypot(dx * v - best.vx, dy * v - best.vy), .1) };
  },

  // поле: ускорение от зарядов рядом
  field() {
    const m = this.me; let fx = 0, fy = 0; if (!m || !m.Z) return [0, 0];
    const add = (o, Z) => {
      const dx = m.x - o.x, dy = m.y - o.y, d2 = dx * dx + dy * dy; if (d2 > EV_R * EV_R || d2 < 1e-6) return;
      const k = EV_K * Z * m.Z * (1 / Math.max(d2, .7) - 1 / (EV_R * EV_R)) / (m.Z + m.N) / Math.sqrt(d2); fx += dx * k; fy += dy * k;
    };
    for (const o of this.o) if (o !== m && !o.dead && o.Z) add(o, o.Z);
    for (const e of this.es) add(e, -1);
    return [fx, fy];
  },

  // ---------- шаг ----------
  update(dt, act) {
    const live = act && G.started, trans = G.prev && G.prev.key === 'quarks', run = live && !G.prev, Tn = this.T();
    if (run) this.t += dt;
    if (live) { this.banner += dt; if (this.doneAt === null && run) this.clock += dt; }
    for (const f of this.floats) f.t += dt;
    this.floats = this.floats.filter(f => f.t < 1.6);
    this.inv -= dt;
    if (run) this.moveMe(dt); else if (live) P.vx = P.vy = 0;
    if (act && !trans) this.coulomb(dt);
    for (const o of this.o) { // вещество: сила Кулона и тепло; нейтрон лёгок на подъём
      if (o.dead) continue;
      o.age += dt; o.nb -= dt; o.rot += dt * .6;
      if (trans && o.src) { const c = centroid(o.src.m); o.x = c.x; o.y = c.y; continue; }
      if (o !== this.me) {
        const j = (o.Z ? .25 + .45 * Tn : 1.1) * Math.sqrt(dt), k = Math.exp(-dt * .9);
        o.vx = (o.vx + randn() * j) * k; o.vy = (o.vy + randn() * j) * k; o.x += o.vx * dt; o.y += o.vy * dt;
      }
      if (run && o.Z === 0 && o.N === 1 && (o.life -= dt) <= 0) this.decay(o);
    }
    this.moveE(dt);
    for (const e of this.el) { e.age += dt; e.x += e.vx * dt; e.y += e.vy * dt; }
    this.el = this.el.filter(e => e.age < 3);
    if (run && this.doneAt === null) { this.light(dt, Tn); this.energy(dt); this.contacts(dt); this.repeat(dt); this.teach(); }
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
    this.tickDash(dt);
    steer(P, EV_V / A ** .12 * (this.ch ? .55 : 1), 5, dt);
    this.f = P.dashT > 0 ? [0, 0] : this.field(); P.vx += this.f[0] * dt; P.vy += this.f[1] * dt;
    P.x += P.vx * dt; P.y += P.vy * dt;
    const sp = Math.hypot(P.vx, P.vy); if (sp > .6) this.hd = [P.vx / sp, P.vy / sp];
    if (m) { m.x = P.x; m.y = P.y; m.vx = P.vx; m.vy = P.vy; }
    else if (this.choice) { const c = this.choice.find(c => Math.hypot(c.x - P.x, c.y - P.y) < 1.1); if (c) this.pick(c.k); }
  },
  moveE(dt) {
    const m = this.me, k = Math.exp(-dt * .8), j = .7 * Math.sqrt(dt);
    for (const e of this.es) {
      e.vx = (e.vx + randn() * j) * k; e.vy = (e.vy + randn() * j) * k; e.x += e.vx * dt; e.y += e.vy * dt;
      if (!m) continue;
      const dx = e.x - m.x, dy = e.y - m.y, d = Math.hypot(dx, dy), R = m.rad + .25; // горячо: не держится, отскакивает
      if (d < R && d > 1e-6) { e.vx += dx / d * 4; e.vy += dy / d * 4; e.x = m.x + dx / d * R; e.y = m.y + dy / d * R; }
    }
  },
  decay(o) {
    const mine = o === this.me; o.Z = 1; o.N = 0; o.lay[0].t = 'p'; o.life = Infinity;
    const a = Math.random() * TAU; this.el.push({ x: o.x, y: o.y, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, age: 0 });
    fxRing(o.x, o.y, .3, [140, 255, 160], 1.6, .6); this.float(o.x, o.y, 'n → p + e⁻ + ν̄', [255, 150, 130], 13);
    if (!mine) return;
    this.born = '1,0'; this.path.push('1,0'); this.seen.add('1,0');
    this.spot(o, 'Ты стал протоном', 'нейтрон один живёт полторы минуты и распадается. Теперь у тебя заряд плюс: к минусу тянет, от плюса отталкивает');
  },
  // свет: лучи со всех сторон; опасные тебе (жёстче твоей связи) — фиолетовые, с пунктиром вперёд
  light(dt, Tn) {
    const R = refRadius();
    this.gT += dt * EV_G * Tn * R / 18;
    while (this.gT > 1) {
      this.gT--; const a = Math.random() * TAU, h = a + Math.PI + randn() * .4;
      this.g.push({ x: P.x + Math.cos(a) * R * 1.05, y: P.y + Math.sin(a) * R * 1.05, vx: Math.cos(h) * EV_GV, vy: Math.sin(h) * EV_GV, E: EV_GE * Tn * Math.random(), t: 0, dead: false });
    }
    for (const g of this.g) {
      g.x += g.vx * dt; g.y += g.vy * dt; g.t += dt;
      const m = this.me;
      if (m && this.inv <= 0 && P.dashT <= 0 && this.hard(g) && Math.hypot(g.x - m.x, g.y - m.y) < m.rad + .1) { // рывок проносит сквозь луч
        g.dead = true;
        if (m.Z + m.N === 1) { this.E = Math.max(0, this.E - EV_HIT); this.st.light++; this.inv = .6; P.vx += g.vx * .4; P.vy += g.vy * .4; fxFlash(m.x, m.y, 1.2, EV_HARD, .4); this.float(m.x, m.y - 1, 'луч отнял энергию', [225, 190, 255], 13); Sfx.play('fizzle'); continue; }
        this.back('свет разбил', Math.atan2(g.vy, g.vx) + Math.PI / 2, 'light'); continue;
      }
      for (const o of this.o) if (this.free(o) && g.E > (N_BIND[nkey(o)] || 99) && Math.hypot(g.x - o.x, g.y - o.y) < o.rad) { g.dead = true; this.split(o, Math.atan2(g.vy, g.vx) + Math.PI / 2, `γ разбил ${nsym(nkey(o))}`); break; }
    }
    this.g = this.g.filter(g => !g.dead && g.t < 2.4 * R / EV_GV);
  },
  hard(g) { const k = this.kMe(); return !!k && g.E > (k === '1,0' ? EV_COMP : N_BIND[k] || 99); },
  energy(dt) {
    const m = this.me;
    for (const c of this.cl) {
      c.t += dt; if (c.e) { c.a += dt * 1.1; c.x = c.e.x + Math.cos(c.a) * c.r; c.y = c.e.y + Math.sin(c.a) * c.r; }
      if (!m || this.E >= EV_CAP || Math.hypot(c.x - m.x, c.y - m.y) > m.rad + .45) continue;
      const was = this.ready(); this.E = Math.min(EV_CAP, this.E + (c.e ? EV_GETE : EV_GET)); this.st.got++;
      if (!was && this.ready()) { fxRing(m.x, m.y, .4, EV_C, 2.2, .6); Sfx.play('fresh'); this.float(m.x, m.y - 1, 'готов к слиянию', EV_C, 15); this.spot(m, 'Готов к слиянию', 'запас дошёл до метки на кольце. Теперь встреча меняет тебя. Рывок тратит тот же запас: не растрать'); }
      if (c.once) { c.dead = true; continue; } fxRing(c.x, c.y, .15, EV_C, 1, .35); Sfx.play('pop');
      // снова появится за кадром: у другого электрона или в другом месте
      if (c.e) { const far = this.es.filter(e => !inView(e.x, e.y, 2)); c.e = far.length ? far[Math.random() * far.length | 0] : null; }
      [c.x, c.y] = torPos(1.5);
    }
    this.cl = this.cl.filter(c => !c.dead);
  },
  contacts(dt) {
    const m = this.me; if (!m) return;
    for (const q of this.o) {
      if (q === m || q.dead || q.age < .3 || q.nb > 0) continue;
      if (!nucHit(m, q, dt, (m.rad + q.rad) * .85)) continue;
      this.meet(q, Math.hypot(m.vx - q.vx, m.vy - q.vy)); return; // одна встреча за кадр
    }
  },
  // Вселенная повторяет твой путь: нейтроны приходят (всё реже), и попадается то, чем ты уже был
  repeat(dt) {
    if ((this.cd -= dt) > 0) return;
    this.cd = 2;
    const cnt = k => this.o.reduce((s, o) => s + (o !== this.me && nkey(o) === k ? 1 : 0), 0);
    const put = (Z, N) => { const [x, y] = torPos(2), o = this.mk(Z, N, x, y); o.age = 1; if (!Z) o.life = rnd(80, 200); };
    if (cnt('0,1') < Math.max(4, this.nWant * Math.exp(-this.t / 260))) put(0, 1);
    if (cnt('1,0') < EV_P * .7) put(1, 0);
    for (const [k, top, per] of [['1,1', 8, 12], ['1,2', 4, 20], ['2,1', 5, 18]]) if (this.seen.has(k) && cnt(k) < Math.min(top, 1 + (this.t - this.seenAt[k]) / per)) { const [Z, N] = k.split(',').map(Number); put(Z, N); }
  },
  // новое понятие — стоп-кадр, по одному (очередь Spot)
  teach() {
    const m = this.me; if (!m || this.clock - this.sawT < 4) return; // между кадрами — хотя бы 4 с игры
    const clear = q => { const [, y] = W2S(q.x, q.y); return inView(q.x, q.y, -1) && y > (G.taskY || 0) + 20 && y < G.H - 150; }; // не под заданием и не на схеме
    const near = (l, d, f) => l.find(q => q !== m && !q.dead && Math.hypot(q.x - m.x, q.y - m.y) < d && clear(q) && (!f || f(q)));
    if (m.Z && Math.hypot(...this.f) > 1.2 && !Spot.had('Поле')) { const e = near(this.es, 3), q = e || near(this.o, 3, o => o.Z > 0); if (q) this.spot({ x: q.x, y: q.y }, 'Поле', e ? 'электрон: минус. Твой заряд плюс, и тебя к нему тянет. От протонов отталкивает' : 'у протона заряд плюс, у тебя тоже: вы отталкиваетесь. К электрону, минусу, тебя тянет', .9); }
    if (!m.Z && !Spot.had('Нейтрон не чувствует поля') && near(this.o, 4, o => o.Z > 0)) this.spot(m, 'Нейтрон не чувствует поля', 'заряды тебя не тянут и не толкают: лети прямо. Но один ты живёшь полторы минуты, дуга показывает сколько');
    if (!Spot.had('Жёсткий свет')) { const g = this.g.find(g => this.hard(g) && clear(g) && Math.hypot(g.x - m.x, g.y - m.y) < 8); if (g) this.spot(g, 'Жёсткий свет', (m.Z + m.N > 1 ? 'фиолетовый луч разобьёт твоё ядро, остальные' : 'фиолетовый луч отнимает энергию, остальные') + ' тебе не страшны. Пунктир показывает, куда он летит: уйди с пути или пройди насквозь рывком', .9); }
    if (!Spot.had('Вселенная повторяет тебя')) { const q = near(this.o, 8, o => N_BIND[nkey(o)] && !o.mine && o.nb <= 0); if (q && this.seen.has(nkey(q))) this.spot(q, 'Вселенная повторяет тебя', 'чем ты стал, то начинает попадаться вокруг. С готовым ядром можно слиться сразу'); }
  },

  // ---------- задание, ★, итог ----------
  bal() { return Math.floor(this.kn - this.spent); },
  how() {
    const k = this.kMe(), dash = isTouch() ? 'держи ◉ и отпусти' : 'зажми кнопку мыши и отпусти';
    const H = /** @type {Record<string, string>} */ ({ '1,0': 'ты протон: догони нейтрон, серый шарик, и коснись его', '0,1': 'ты нейтрон: коснись любого протона',
      '1,1': `ты ²H: коснись нейтрона (выйдет ³H) или пробей протон рывком (выйдет ³He). Рывок: ${dash}`, '1,2': `ты ³H: пробей протон рывком. Рывок: ${dash}`, '2,1': 'ты ³He: коснись нейтрона', '2,2': 'ты гелий' });
    if (this.me && this.need() && !this.ready()) return 'собирай сгустки энергии: запас должен дойти до метки на кольце';
    return H[k] || 'лети к протону или к нейтрону и коснись';
  },
  steps() {
    const s = this.seen, h = this.how(), has3 = s.has('1,2') || s.has('2,1') || s.has('2,2');
    return [
      { t: 'Выбрать, кем быть', h, hx: 'протон чувствует заряды и живёт вечно. Нейтрон летит сквозь поле прямо, но один живёт полторы минуты', s: 'выбор сделан', d: !!this.born },
      { t: 'Стать дейтерием ²H', h, hx: h, s: 'дейтерий', d: s.has('1,1') || has3 },
      { t: 'Стать тритием ³H или гелием-3', h, hx: h, items: [['³H', s.has('1,2')], ['³He', s.has('2,1')]], s: 'почти гелий', d: has3 },
      { t: 'Стать гелием ⁴He', h, hx: h, s: 'гелий-4', d: s.has('2,2') },
    ];
  },
  starPool() {
    return [
      { t: 'не больше одного шага назад', bad: () => this.st.back > 1, atEnd: true },
      { t: 'ни одного слишком сильного удара', bad: () => this.st.shat > 0, atEnd: true },
      { t: 'побывать и ³H, и ³He', ok: () => this.seen.has('1,2') && this.seen.has('2,1') },
      { t: 'не больше пяти рывков', bad: () => this.st.dash > 5, atEnd: true },
    ];
  },
  tally() {
    const st = this.st, p = this.path.map(nsym);
    return { name: 'Ядра: эволюция', rows: [['⏱ уровень', fmtClock(this.doneAt ?? this.clock)], ['твой путь', p.length > 9 ? p.slice(0, 4).join(' → ') + ' → … → ' + p.slice(-4).join(' → ') : p.join(' → ')], ['шагов назад', st.back], ['рывков', st.dash], ['сгустков собрано', st.got]], stars: this.stars };
  },
  cheat() { if (this.choice) this.pick('1,0'); if (this.doneAt === null) { this.become(2, 2); this.finish(); } },

  // ---------- рисование ----------
  draw(al) {
    const z = cam.z;
    for (const c of this.cl) { const [x, y] = W2S(c.x, c.y); if (!onScreen(x, y, 30)) continue; const r = ((c.e ? .22 : .14) + .03 * Math.sin(c.t * 3)) * z; glow(x, y, r * 4, EV_C, .4 * al); ball(x, y, Math.max(2, r), [255, 236, 180], al); }
    for (const g of this.g) {
      const [x, y] = W2S(g.x, g.y), hard = this.doneAt === null && this.hard(g); if (!onScreen(x, y, 120)) continue;
      const c = hard ? EV_HARD : [255, 235, 200], k = z / EV_GV;
      if (hard) { line2(x, y, x + g.vx * k * 3.5, y + g.vy * k * 3.5, c, .45 * al); glow(x, y, .55 * z, c, .5 * al); }
      line(x, y, x - g.vx * k * 1.3, y - g.vy * k * 1.3, c, (hard ? .95 : .22) * al, hard ? Math.max(3, .12 * z) : 1.5);
    }
    for (const e of this.es) { const [x, y] = W2S(e.x, e.y); if (!onScreen(x, y, 20)) continue; glow(x, y, .45 * z, N_COL.e, .4 * al); ball(x, y, Math.max(2.5, .14 * z), [200, 235, 255], al); label('e⁻', x, y - .42 * z, 11, N_COL.e, .75 * al, 700); }
    for (const e of this.el) { const [x, y] = W2S(e.x, e.y); ball(x, y, 2.5, [200, 235, 255], al * (1 - e.age / 3)); }
    for (const [a, b, k] of this.cb) { // поле между зарядами — дуги, как у обычных «Ядер»
      if (a.dead || b.dead) continue;
      const [ax, ay] = W2S(a.x, a.y), [bx, by] = W2S(b.x, b.y), an = Math.atan2(by - ay, bx - ax);
      arc(ax, ay, (a.rad + .16) * z, an - .6, an + .6, N_BAR, .6 * k * al, 2); arc(bx, by, (b.rad + .16) * z, an + Math.PI - .6, an + Math.PI + .6, N_BAR, .6 * k * al, 2);
    }
    for (const o of this.o) if (o !== this.me) this.drawNuc(o, al);
    ctx.globalAlpha = 1;
  },
  drawPlayer(al) {
    const z = cam.z, m = this.me, [x, y] = W2S(P.x, P.y); ctx.globalAlpha = al;
    if (this.choice && G.started && !G.prev) for (const c of this.choice) {
      const [cx, cy] = W2S(c.x, c.y), isP = c.k === '1,0';
      glow(cx, cy, 1.8 * z, isP ? NUC_C.p : NUC_C.n, .3 * al); drawNucleon(cx, cy, .75 * z, isP ? 'p' : 'n', G.T); ring(cx, cy, (1 + .06 * Math.sin(G.T * 4)) * z, GOLD, .6 * al, 2);
      label(isP ? 'протон' : 'нейтрон', cx, cy + 1.35 * z, 17, [255, 255, 255], al, 800);
      label(isP ? 'чувствует заряды, вечен' : 'летит прямо, живёт 90 с', cx, cy + 1.35 * z + 19, 13, [215, 220, 240], .9 * al, 600);
    }
    if (m) this.drawMe(al, x, y, z, m);
    else if (G.started && !G.prev) { glow(x, y, .8 * z, [255, 255, 255], .5 * al); ball(x, y, .18 * z, [255, 255, 255], al); if (this.clock > 1 && Tips.ok('evo:pick')) tipLine('лети к протону или к нейтрону: кем быть, решаешь ты', al); }
    if (m && this.doneAt === null && !G.prev) this.drawGuide(al, z);
    for (const fl of this.floats) { const [fx, fy] = W2S(fl.x, fl.y); labelIn(fl.txt, fx, fy - 16 - fl.t * 26, fl.sz, fl.c, clamp(1.6 - fl.t, 0, 1), 700); }
    ctx.globalAlpha = 1;
  },
  // куда лететь: стрелки у края к тому, с чем можно слиться, кольцо на ближайшем
  drawGuide(al, z) {
    const L1 = this.o.filter(q => this.free(q) && this.use(q) === 1), L = L1.length ? L1 : this.o.filter(q => this.free(q) && this.use(q) === 2);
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
    if (this.doneAt !== null) return;
    // запас энергии — кольцо вокруг тебя, без цифр
    ring(x, y, r, [255, 255, 255], .14 * al, 4); arc(x, y, r, up, up + TAU * Math.max(.001, this.E / EV_CAP), this.E < EV_DC0 ? [255, 120, 110] : EV_C, .9 * al, 4);
    const nd = this.need(); if (nd) { const a = up + TAU * nd / EV_CAP, c = Math.cos(a), s = Math.sin(a), rd = this.ready(); line(x + c * (r - 6), y + s * (r - 6), x + c * (r + 7), y + s * (r + 7), rd ? N_OK : [255, 255, 255], .95 * al, 3); if (rd) ring(x, y, r + 4, N_OK, (.45 + .25 * Math.sin(G.T * 5)) * al, 1.5); } // метка слияния
    if (this.ch) arc(x, y, r, up + TAU * Math.max(0, this.E - lerp(EV_DC0, EV_DC1, q)) / EV_CAP, up + TAU * this.E / EV_CAP, [255, 255, 255], .95 * al, 4); // сколько уйдёт на рывок
    const fl = Math.hypot(...this.f); // куда тянет поле
    if (fl > .6) { const a = Math.atan2(this.f[1], this.f[0]); arc(x, y, r + 7, a - .35, a + .35, [140, 205, 255], (.3 + .6 * Math.min(1, fl / 5)) * al, 3); }
    const A = this.aim(); if (!A) return;
    const ex = x + A.dx * A.L * z, ey = y + A.dy * A.L * z, c = A.j ? A.j.c : [255, 255, 255];
    line2(x + A.dx * (r + 4), y + A.dy * (r + 4), ex, ey, c, .85 * al);
    if (A.q) { const [tx, ty] = W2S(A.q.x, A.q.y); ring(tx, ty, A.q.rad * z + 6, c, .9 * al, 2); labelIn(A.j.label, tx, ty - A.q.rad * z - 20, 14, c, .95 * al, 700); } else ball(ex, ey, 3, c, .8 * al);
  },
  // схема пути (рисунок автора): где ты сейчас
  drawScheme(al) {
    const side = isTouch() ? 92 : 0, dx = Math.min(84, (G.W - side - 60) / 3.4), cx = (G.W - side) / 2, y = aboveShop() - 26, cur = this.kMe();
    const at = /** @type {Record<string, number[]>} */ ({ '1,0': [0, -1], '0,1': [0, 1], '1,1': [1, 0], '1,2': [2, -1], '2,1': [2, 1], '2,2': [3, 0] });
    const pos = k => [cx + (at[k][0] - 1.5) * dx, y + at[k][1] * 17];
    for (const [a, b] of [['1,0', '1,1'], ['0,1', '1,1'], ['1,1', '1,2'], ['1,1', '2,1'], ['1,2', '2,2'], ['2,1', '2,2']]) {
      const [x1, y1] = pos(a), [x2, y2] = pos(b), on = this.seen.has(a) && this.seen.has(b), l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l * 17, uy = (y2 - y1) / l * 17;
      line(x1 + ux, y1 + uy, x2 - ux, y2 - uy, on ? GOLD : [255, 255, 255], (on ? .7 : .25) * al, 1.5);
    }
    for (const k of Object.keys(at)) {
      const [px, py] = pos(k), on = k === cur, was = this.seen.has(k);
      ctx.fillStyle = rgb(on ? GOLD : [14, 12, 26], (on ? .95 : .8) * al); ctx.beginPath(); ctx.arc(px, py, 15, 0, TAU); ctx.fill();
      ring(px, py, 15, on || was ? GOLD : [255, 255, 255], (on ? 1 : was ? .7 : .3) * al, 1.5);
      label(nsym(k), px, py + .5, 12, on ? [30, 20, 8] : [255, 255, 255], (on || was ? 1 : .6) * al, 800);
    }
  },
  overlay(al) {
    if (!G.started) return;
    const end = this.doneAt !== null;
    hudClock(al, (end ? '✓ ' : '') + fmtClock(this.doneAt ?? this.clock), end ? [140, 235, 170] : [255, 255, 255], this.bal(), []);
    if (!G.prev) { hudTask(al, this.tk, 'УРОВЕНЬ 3', this.steps(), this.stars, 'Ты стал гелием'); ctx.globalAlpha = 1; this.drawScheme(al); }
    hudBanner(this.banner, 'УРОВЕНЬ 3 · первые минуты', 'Ядра', 'ты одна частица: каждая встреча меняет тебя', al, 'протон или нейтрон → ядра → гелий → из него зажгутся звёзды');
    ctx.globalAlpha = 1;
  },
  showCodex() { return false; },
  viewR() { return N_VIEW; },
  hud() { return { title: '', sub: `T ≈ ${(this.T() * 1.2).toFixed(1).replace('.', ',')}·10⁹ K`, lines: [], goal: '', laws: [] }; },
};
// пунктир: ring с dash есть в util.js, отрезка — нет
function line2(x1, y1, x2, y2, c, a) { ctx.setLineDash([5, 6]); line(x1, y1, x2, y2, c, a, 2); ctx.setLineDash([]); }
