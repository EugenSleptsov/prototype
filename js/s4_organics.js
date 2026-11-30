"use strict";
/* Уровень 7. Органика — мир РНК (прототип, автор 30.11: «давай прототипировать следующий уровень после молекул»).
   Бульон «Молекул» — сырьё: каждое его соединение здесь — горсть нуклеотидов (CARRY_K.organics), четырёх букв A, U, G, C.
   Масштаб — лужа на берегу: нуклеотиды плавают, рогатка та же.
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
const O_LIFE = 420, O_WARN = 30, O_GOAL = 8, O_COST = [25, 40], O_AUTO = 2.5;
const O_STAR_T = 300;

const Orgs = {
  key: 'organics', name: 'Органика', bg: [6, 30, 30], sling: true,
  controls: 'Зажать нуклеотид, оттянуть, отпустить: в другой, в конец цепочки или в пару',
  gest() { return { obj: 'нуклеотид: оттянуть, отпустить в цепочку или в пару', empty: 'тянуть: карта' }; },

  enter(prev) {
    this.n = []; this.ch = []; this.floats = []; this.t = 0; this.clock = 0; this.doneAt = null; this.endCd = -1; this.advanced = false; this.cheated = false; this.failed = false;
    this.kn = 0; this.uni = []; this.uniOff = new Set(); this.spent = 0; this.res = new Set(); this.tk = {}; this.banner = -1.5; this.autoCd = 1; this.dripT = O_DRIP;
    this.st = { bonds: 0, ext: 0, pairs: 0, bad: 0, dup: 0, split: 0, hand: 0, auto: 0, cleanDup: 0, long: 0 }; this.warm = false; this.cyc = 0; this.warned = false; this.life = O_LIFE;
    P.vx = P.vy = 0; if (!prev) P.x = P.y = 0;
    this.C = { x: P.x, y: P.y };
    // сырьё из бульона: каждое соединение бульона — горсть нуклеотидов (×CARRY_K); органика с азотом — основания, с C и O — сахар
    const soup = prev && prev.soupList ? prev.soupList.length : null;
    this.fromSoup = soup; this.startN = soup === null ? O_START : Math.max(O_LOW, soup * CARRY_K.organics);
    for (let i = 0; i < this.startN; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * O_POOL * .8; this.addNt(NT_L[i % 4], this.C.x + Math.cos(a) * d, this.C.y + Math.sin(a) * d); }
    this.startMsg = soup === null ? `с нуля: в луже ${this.startN} нуклеотидов`
      : soup ? `из бульона: ${soup} соединений, каждое ×${CARRY_K.organics}: ${this.startN} нуклеотидов` : `бульон пуст: в луже ${this.startN} нуклеотидов, остальное принесёт приток с берега`;
    this.shown = false;
    this.stars = pickStars(this.starPool());
    this.sl = new Sling(this);
  },
  addNt(l, x, y) { const o = { k: 'nt', l, x, y, vx: randn() * .8, vy: randn() * .8, age: 0, dead: false, thrown: 9, held: false, bad: 0 }; this.n.push(o); return o; },
  float(x, y, txt, c = [140, 220, 255], sz = 13) { this.floats.push({ x, y, t: 0, txt, c, sz }); Fly.from(x, y, txt); },

  // ---------- геометрия цепочки ----------
  // i-й нуклеотид цепочки; пара i — сбоку, на расстоянии O_PW
  pos(c, i) { return [c.x + Math.cos(c.a) * i * O_D, c.y + Math.sin(c.a) * i * O_D]; },
  slot(c, i) { const [x, y] = this.pos(c, i); return [x - Math.sin(c.a) * O_PW, y + Math.cos(c.a) * O_PW]; },
  isTpl(c) { return c.s.length >= O_TPL; },
  // следующая пара матрицы (индекс) или −1
  nextSlot(c) { return this.isTpl(c) && !this.warm && (!c.cp || c.cp.length < c.s.length) ? (c.cp ? c.cp.length : 0) : -1; },
  newChain(s, x, y, a, mine, gen) { const c = { s, x, y, a, vx: 0, vy: 0, w: 0, cp: null, mine, gen, age: 0, dead: false, bad: 0, hand: 0 }; this.ch.push(c); return c; },
  // твоего рода — матрицы, что вышли из твоих рук (и их копии)
  kin() { return this.ch.filter(c => !c.dead && c.mine && this.isTpl(c)).length; },

  // ---------- рогатка ----------
  bodies() { return this.doneAt !== null ? [] : this.n.filter(o => !o.dead && o.age > .3); },
  grabR() { return O_R + 14 / cam.z; },
  full() { return slingFullPx() / cam.z; },
  vmax() { return O_VMAX; },
  damp() { return .5; },
  hold(b) { b.held = true; b.vx = b.vy = 0; },
  launch(b, vx, vy) { b.held = false; b.vx = vx; b.vy = vy; b.thrown = 0; },
  // во что попадёт нуклеотид, летящий из (x, y): {t: 'nt' | 'end' | 'pair' | 'start', o, i, x, y} или null
  touch(b, x, y) {
    const r2 = (2 * O_R) * 1.05;
    for (const c of this.ch) {
      if (c.dead) continue;
      const j = this.nextSlot(c);
      if (j >= 0) { const [sx, sy] = this.slot(c, j); if (Math.hypot(sx - x, sy - y) < r2 * 1.15) return { t: 'pair', o: c, i: j, x: sx, y: sy }; }
      if (!c.cp && c.s.length < O_MAX) { const [ex, ey] = this.pos(c, c.s.length), [lx, ly] = this.pos(c, c.s.length - 1); if (Math.hypot(ex - x, ey - y) < r2 * 1.1 || Math.hypot(lx - x, ly - y) < r2 * .9) return { t: 'end', o: c, i: c.s.length, x: ex, y: ey }; }
      for (let i = 0; i < c.s.length; i++) { const [px, py] = this.pos(c, i); if (Math.hypot(px - x, py - y) < r2) return { t: 'side', o: c, i, x: px, y: py }; }
    }
    for (const o of this.n) if (o !== b && !o.dead && !o.held && Math.hypot(o.x - x, o.y - y) < r2) return { t: 'nt', o, i: 0, x: o.x, y: o.y };
    return null;
  },
  // вердикт удара: [подпись, цвет, получится ли]
  verdict(b, h, v) {
    if (h.t === 'side') return ['в бок цепочки: отскочит. Бросай в конец или в пару', [200, 205, 225], false];
    if (h.t === 'pair') {
      const need = PAIR[h.o.s[h.i]];
      if (b.l !== need) return [`не пара: к ${h.o.s[h.i]} подходит только ${need}`, [255, 140, 120], false];
      return v >= O_EA ? [`пара ${h.o.s[h.i]}–${b.l}`, [140, 240, 170], true] : ['слабо: оттянуть сильнее', [255, 200, 110], false];
    }
    if (v < O_EA) return ['слабо: оттянуть сильнее', [255, 200, 110], false];
    return h.t === 'end' ? [`в цепочку: ${h.o.s.length + 1}-й`, [140, 240, 170], true] : [`связь ${b.l}–${h.o.l}`, [140, 240, 170], true];
  },
  predict(b, vx, vy) {
    const pts = [[b.x, b.y]], dt = 1 / 60, k = Math.exp(-this.damp() * dt);
    let x = b.x, y = b.y, ux = vx, uy = vy;
    for (let n = 0; n < 200; n++) {
      x += ux * dt; y += uy * dt; ux *= k; uy *= k;
      if (n % 4 === 3) pts.push([x, y]);
      const h = this.touch(b, x, y);
      if (h) { pts.push([x, y]); const [label, c] = this.verdict(b, h, Math.hypot(ux, uy)); return { pts, x: h.x, y: h.y, label, c, hit: true }; }
    }
    return { pts, x, y, label: '', c: [200, 205, 225] };
  },

  // ---------- реакции ----------
  /** @param {any} b @param {any} h @param {'hand' | 'auto'} src */
  hit(b, h, src) {
    const v = Math.hypot(b.vx, b.vy), [, , ok] = this.verdict(b, h, src === 'auto' ? O_VMAX : v);
    if (!ok) { // отскок
      const dx = b.x - h.x, dy = b.y - h.y, L = Math.hypot(dx, dy) || 1; b.vx = dx / L * Math.max(3, v * .4); b.vy = dy / L * Math.max(3, v * .4); b.thrown = 9;
      if (h.t === 'pair' && b.l !== PAIR[h.o.s[h.i]]) { this.st.bad++; h.o.bad++; this.float(h.x, h.y - 1.5, `не пара: к ${h.o.s[h.i]} подходит только ${PAIR[h.o.s[h.i]]}`, [255, 150, 130], 13); this.spot(h.o, 'Пары', 'буква встаёт только напротив своей пары: A напротив U, G напротив C. Так копия повторяет матрицу'); Sfx.play('fizzle'); }
      return;
    }
    b.dead = true; Sfx.play('snap');
    const me = src === 'hand';
    if (h.t === 'nt') { // две буквы — цепочка
      h.o.dead = true; const a = Math.atan2(h.o.y - b.y, h.o.x - b.x);
      const c = this.newChain([b.l, h.o.l], b.x, b.y, a, me, 0); c.vx = (b.vx + h.o.vx) * .15; c.vy = (b.vy + h.o.vy) * .15; c.hand = me ? 1 : 0;
      this.st.bonds++; this.kn += 1; fxRing(h.x, h.y, 1.5, [140, 240, 170], 6, .4);
      this.float(h.x, h.y - 1.5, `${b.l}–${h.o.l}: цепочка`, [140, 240, 170], 13);
      this.spot(c, 'Цепочка', 'нуклеотиды сцепляются в цепочку. Расти она может с одного конца, там кольцо: бросай туда');
    } else if (h.t === 'end') {
      const c = h.o; c.s.push(b.l); this.st.ext++; this.kn += 1; if (me) c.mine = true; this.st.long = Math.max(this.st.long, c.s.length);
      fxRing(h.x, h.y, 1.2, [140, 240, 170], 5, .35);
      if (c.s.length === O_TPL) {
        this.float(h.x, h.y - 1.5, 'матрица: по ней можно копировать', GOLD, 15); this.kn += 5;
        this.spot(c, 'Матрица', `цепочка из ${O_TPL} букв стала образцом. Напротив каждой её буквы встаёт пара: A напротив U, G напротив C`);
      }
    } else if (h.t === 'pair') {
      const c = h.o; (c.cp || (c.cp = [])).push(b.l); this.st.pairs++; this.kn += 2; if (me) this.st.hand++; else this.st.auto++;
      fxRing(h.x, h.y, 1.2, [140, 240, 170], 5, .35);
      if (c.cp.length === c.s.length) {
        this.st.dup++; if (!c.bad) this.st.cleanDup++; this.kn += 10; Sfx.play('upgrade');
        const [mx, my] = this.pos(c, c.s.length / 2); this.float(mx, my - 3, 'двойная нить: в тепле разойдётся надвое', GOLD, 15);
        this.spot(c, 'Двойная нить', 'копия готова и держится за матрицу. В тепле нити разойдутся: станет две цепочки, и обе станут матрицами');
      }
    }
  },
  // тепло: двойные нити расходятся — копия становится цепочкой (её буквы — пары матрицы), обе — матрицы
  split() {
    for (const c of [...this.ch]) {
      if (c.dead || !c.cp || c.cp.length < c.s.length) { if (c.cp && c.cp.length < c.s.length) c.cp = null; continue; } // недостроенная копия в тепле рассыпается
      const [sx, sy] = this.slot(c, 0), d = this.newChain(c.cp.slice(), sx, sy, c.a, c.mine, c.gen + 1);
      const nx = -Math.sin(c.a), ny = Math.cos(c.a); d.vx = nx * 2.4; d.vy = ny * 2.4; c.vx -= nx * 1.2; c.vy -= ny * 1.2; c.cp = null; c.bad = 0;
      this.st.split++; this.kn += 5; fxRing(sx, sy, 2, [255, 190, 120], 9, .5);
      this.float(sx, sy - 3, 'нити разошлись: две матрицы', [255, 210, 150], 14);
      this.spot(d, 'Самокопирование', 'из одной цепочки выходят две, из двух четыре: каждая копия сама становится матрицей');
    }
  },
  // закон «Спаривание»: подходящую букву — в следующую пару ближайшей матрицы; «Глина»: свободное — в цепочку
  autoChem(dt) {
    if ((this.autoCd -= dt) > 0) return; this.autoCd = O_AUTO;
    if (this.res.has('pair') && Uni.on(this, 'pair') && !this.warm) {
      const c = this.ch.find(c => !c.dead && this.nextSlot(c) >= 0); if (c) {
        const j = this.nextSlot(c), need = PAIR[c.s[j]], [sx, sy] = this.slot(c, j);
        const o = this.n.filter(o => !o.dead && !o.held && o.l === need && o.thrown > 3).sort((a, b) => Math.hypot(a.x - sx, a.y - sy) - Math.hypot(b.x - sx, b.y - sy))[0];
        if (o) { this.hit(o, { t: 'pair', o: c, i: j, x: sx, y: sy }, 'auto'); Uni.pay(this, 'pair', 1); }
      }
    }
    if (this.res.has('clay') && Uni.on(this, 'clay')) {
      const c = this.ch.find(c => !c.dead && !c.cp && c.s.length < O_TPL);
      const free = this.n.filter(o => !o.dead && !o.held && o.thrown > 3);
      if (c && free.length) { const [ex, ey] = this.pos(c, c.s.length), o = free[Math.floor(Math.random() * free.length)]; this.hit(o, { t: 'end', o: c, i: c.s.length, x: ex, y: ey }, 'auto'); Uni.pay(this, 'clay', 1); }
      else if (free.length >= 2) { const o = free[0], q = free.find(x => x !== o && Math.hypot(x.x - o.x, x.y - o.y) < 12); if (q) { this.hit(o, { t: 'nt', o: q, i: 0, x: q.x, y: q.y }, 'auto'); Uni.pay(this, 'clay', 1); } }
    }
  },

  update(dt, act) {
    const live = act && G.started;
    this.t += dt;
    if (live) { this.banner += dt; if (this.doneAt === null) this.clock += dt; }
    if (live && !this.shown && !G.prev) { this.shown = true; msg(this.startMsg[0].toUpperCase() + this.startMsg.slice(1), 6); this.spot({ x: P.x, y: P.y, R: 6 }, 'Нуклеотид', 'из бульона вышли буквы будущей жизни: A, U, G, C. Сцепленные в цепочку, они хранят запись'); }
    for (const f of this.floats) f.t += dt;
    this.floats = this.floats.filter(f => f.t < 1.8);
    if (live && this.doneAt === null) this.sl.update();
    // тепло и холод
    if (live && this.doneAt === null) {
      this.cyc += dt; const was = this.warm; this.warm = this.cyc % (O_COOL + O_WARM) >= O_COOL;
      if (this.warm && !was) { this.split(); Sfx.play('segment'); this.spot(REST_AT, 'Тепло и холод', 'в прохладе пары держатся, в тепле двойные нити расходятся. Достраивай копию, пока прохладно'); }
    }
    // движение: тепловое дрожание, брошенное летит; лужа держит
    for (const o of this.n) {
      if (o.dead) continue; o.age += dt; o.thrown += dt;
      if (o.held) continue;
      if (o.thrown < 3) { const k = Math.exp(-dt * this.damp()); o.vx *= k; o.vy *= k; }
      else { const j = 1.6 * Math.sqrt(dt); o.vx += randn() * j; o.vy += randn() * j; const k = Math.exp(-dt * .4); o.vx *= k; o.vy *= k; }
      o.x += o.vx * dt; o.y += o.vy * dt; this.keep(o);
      if (o.thrown < 3 && Math.hypot(o.vx, o.vy) > 1) { const h = this.touch(o, o.x, o.y); if (h) this.hit(o, h, 'hand'); }
    }
    for (const c of this.ch) {
      if (c.dead) continue; c.age += dt;
      const j = .5 * Math.sqrt(dt); c.vx += randn() * j; c.vy += randn() * j; c.w += randn() * .05 * Math.sqrt(dt);
      const k = Math.exp(-dt * .8); c.vx *= k; c.vy *= k; c.w *= k;
      c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.w * dt; this.keep(c);
    }
    this.n = this.n.filter(o => !o.dead);
    if (!live || G.prev) return;
    if (this.doneAt === null) {
      this.autoChem(dt);
      // приток с берега: свободных мало — по одному
      if (this.n.length < O_LOW && (this.dripT -= dt) <= 0) { this.dripT = O_DRIP; const a = Math.random() * TAU; this.addNt(NT_L[Math.floor(Math.random() * 4)], this.C.x + Math.cos(a) * O_POOL * .9, this.C.y + Math.sin(a) * O_POOL * .9); }
      this.tickStars(false);
      if (!this.warned && this.rest() < O_WARN) { this.warned = true; this.float(cam.x, cam.y - 6, `лужа высохнет через ${Math.ceil(this.rest())} с`, [255, 140, 110], 16); Sfx.play('fizzle'); }
      if (this.steps().every(s => s.d)) this.finish(false);
      else if (this.rest() <= 0) this.finish(true);
    }
    if (this.endCd > 0 && (this.endCd -= dt) <= 0) this.endNow();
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
    return L;
  },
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
      { t: 'Сцепить два нуклеотида', h: 'зажать нуклеотид, оттянуть и отпустить в другой', s: 'первая цепочка', d: this.st.bonds > 0 },
      { t: `Нарастить цепочку до ${O_TPL}`, h: 'бросай нуклеотиды в конец цепочки, там кольцо', p: [Math.min(this.st.long || 2 * +(this.st.bonds > 0), O_TPL), O_TPL], s: 'матрица', d: this.st.long >= O_TPL },
      { t: 'Достроить копию: A к U, G к C', h: 'бросай пару в светящееся место напротив матрицы, по одной от начала', s: 'двойная нить', d: this.st.dup > 0 },
      { t: 'Дождаться тепла: нити расходятся', h: 'в тепле двойная нить делится на две матрицы', s: 'самокопирование', d: this.st.split > 0 },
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
    for (const c of this.ch) {
      if (c.dead) continue;
      const a = al * appear(c.age), P0 = c.s.map((_, i) => W2S(...this.pos(c, i))), tpl = this.isTpl(c);
      if (tpl && c.mine) glow(...W2S(...this.pos(c, (c.s.length - 1) / 2)), c.s.length * O_D * z * .7, [140, 235, 170], .1 * a);
      for (let i = 1; i < P0.length; i++) line(P0[i - 1][0], P0[i - 1][1], P0[i][0], P0[i][1], [220, 240, 235], .8 * a, Math.max(1.5, .35 * z));
      // пары матрицы: стоящие — шарами, следующая — светится нужной буквой, остальные — тенью
      if (tpl) for (let i = 0; i < c.s.length; i++) {
        const [sx, sy] = W2S(...this.slot(c, i)), got = c.cp && c.cp[i], nx = this.nextSlot(c) === i;
        if (got) { line(P0[i][0], P0[i][1], sx, sy, [255, 255, 255], .35 * a, 1); this.nt(sx, sy, got, a); if (i && c.cp[i - 1]) { const [px, py] = W2S(...this.slot(c, i - 1)); line(px, py, sx, sy, [220, 240, 235], .6 * a, Math.max(1.2, .3 * z)); } }
        else if (nx) { const r = O_R * z * (1.1 + .12 * Math.sin(G.T * 5)); ring(sx, sy, r, NT[PAIR[c.s[i]]], .85 * a, 2); label(PAIR[c.s[i]], sx, sy, Math.max(9, O_R * z * .9), NT[PAIR[c.s[i]]], .8 * a, 800); }
        else if (!this.warm) ring(sx, sy, O_R * z * .7, [200, 210, 220], .15 * a, 1);
      }
      c.s.forEach((l, i) => this.nt(P0[i][0], P0[i][1], l, a));
      if (!c.cp && c.s.length < O_MAX) { const [ex, ey] = W2S(...this.pos(c, c.s.length)); ring(ex, ey, O_R * z * (.8 + .1 * Math.sin(G.T * 4)), [255, 255, 255], .35 * a, 1.5, [3, 4]); }
    }
    for (const o of this.n) { const [sx, sy] = W2S(o.x, o.y); if (onScreen(sx, sy, 20)) this.nt(sx, sy, o.l, al * appear(o.age)); }
  },
  nt(sx, sy, l, a) {
    const r = O_R * cam.z; glow(sx, sy, r * 1.4, NT[l], .15 * a); ball(sx, sy, r * .8, NT[l], a);
    if (r > 7) label(l, sx, sy, Math.max(9, r * .8), [20, 30, 35], .9 * a, 800);
  },
  drawPlayer(al) {
    ctx.globalAlpha = al;
    this.sl.draw(al);
    if (G.started && !G.paused && !G.prev && this.doneAt === null && !this.sl.held) this.drawHint(al);
    for (const fl of this.floats) { const [fx, fy] = W2S(fl.x, fl.y); labelIn(fl.txt, fx, fy - 16 - fl.t * 26, fl.sz, fl.c, clamp(1.8 - fl.t, 0, 1), 700); }
    ctx.globalAlpha = 1;
  },
  // подсказка шага: кольцо держится за одну цель (Pin), строка — на месте над лавкой
  drawHint(al) {
    const near = (/** @type {any[]} */ L, /** @type {number} */ x, /** @type {number} */ y) => L.sort((u, v) => Math.hypot(u.x - x, u.y - y) - Math.hypot(v.x - x, v.y - y))[0];
    const free = () => this.n.filter(o => !o.dead && !o.held && o.age > .5 && onScreen(...W2S(o.x, o.y), -20));
    if (this.st.bonds === 0) {
      const o = Pin.get('org:o', o => this.n.includes(o) && onScreen(...W2S(o.x, o.y), -20), () => near(free(), P.x, P.y));
      if (!o || !Tips.ok('organics:sling')) return;
      const to = Pin.get('org:to', q => q !== o && this.n.includes(q), () => near(free().filter(q => q !== o), o.x, o.y));
      const [sx, sy] = W2S(o.x, o.y); ring(sx, sy, O_R * cam.z + 8 + 3 * Math.sin(G.T * 5), GOLD, .8 * al, 2);
      tipLine('зажать нуклеотид в кольце, оттянуть, отпустить в другой', al);
      if (to) { const [tx, ty] = W2S(to.x, to.y); if (onScreen(tx, ty, 0)) ghostSling(sx, sy, tx, ty, al); }
      return;
    }
    const c = Pin.get('org:c', c => !c.dead && this.ch.includes(c) && (this.st.long < O_TPL ? !c.cp && c.s.length < O_MAX : this.nextSlot(c) >= 0), () => this.st.long < O_TPL ? near(this.ch.filter(c => !c.dead && !c.cp), P.x, P.y) : this.ch.find(c => this.nextSlot(c) >= 0));
    if (!c || this.st.dup > 0 || !Tips.ok('organics:grow')) return;
    if (this.st.long < O_TPL) { const [ex, ey] = W2S(...this.pos(c, c.s.length)); ring(ex, ey, O_R * cam.z + 8, GOLD, .8 * al, 2); tipLine(`бросай нуклеотиды в кольцо на конце цепочки: до ${O_TPL}`, al); }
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
      ctx.globalAlpha = 1; ctx.fillStyle = rgb([255, 255, 255], .14 * al); ctx.fillRect(G.W / 2 - w / 2, y + 11, w, 4);
      ctx.fillStyle = rgb(hot ? [255, 140, 110] : [150, 205, 255], .85 * al); ctx.fillRect(G.W / 2 - w / 2, y + 11, w * clamp(r / this.life, 0, 1), 4);
    }
    hudBanner(this.banner, 'УРОВЕНЬ 7 · 4 миллиарда лет назад', 'Органика', 'сцепить буквы в цепочку и научить её копировать себя', al, 'молекулы → цепочки → самокопирование');
    ctx.globalAlpha = 1;
  },
  showCodex() { return false; },
  /** @param {any} o @param {string} t @param {string} sub */
  spot(o, t, sub) { Spot.show(o, t, sub, 6); },
  spotOk() { return this.doneAt === null; },
  viewR() { return O_VIEW; },
  hud() { return { title: '', sub: `лужа на берегу · ${this.warm ? 'тепло' : 'прохладно'}`, lines: [], goal: '', laws: [] }; },
};
