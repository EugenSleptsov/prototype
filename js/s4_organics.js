"use strict";
/* Уровень 7. Органика — бульон нуклеотидов на время (автор 02.12: «для РНК меняем полностью концепцию. Первичный бульон
   как есть, собираем рогаткой. Игрок варится в бульоне и собирает буквы, дефектные и не дефектные. Несколько мелких
   шагов и покупок, но это происходит ограниченное время. По окончании времени бульон нуклеотидов застывает»).
   Бульон «Молекул» — сырьё: каждое его соединение здесь — горсть частей (CARRY_K.organics): оснований A, U, G, C и остовов
   (сахар рибоза с фосфатом). Масштаб — лужа на берегу, рогатка та же.
   - Основание в остов — нуклеотид. Остов крутится, у него светлая дуга-метка: основание со стороны метки — ровный
     нуклеотид, мимо — кривой (дефектный). Нуклеотиды дальше не сцепляются: цепочки и матрицы — уровень 8 «Мир РНК».
   - Законы (лавка): «Самосборка» — лужа повторяет буквы, собранные тобой, вслепую (половина кривых); «Сахар» — сырьё:
     к букве без остова рождается остов, дугой к ней и не крутится (с ним и рука, и «Самосборка» собирают ровно; урок 148).
     Прежде «Сахар» собирал нуклеотид сам, вслепую, и от «Самосборки» не отличался.
   - Приток с берега всегда: по части, чего меньше, пока в луже не O_FULL частей.
   - Через S_LIFE с бульон застывает. Итог (frozen) — сырьё уровня 8: сколько нуклеотидов собрано, как они по буквам,
     сколько из них кривых по буквам, и остаток — недособранные основания и остовы на один готовый нуклеотид. */
const NT = /** @type {Record<string, RGB>} */ ({ A: [255, 120, 110], U: [255, 215, 110], G: [120, 230, 150], C: [120, 180, 255] });
const NT_L = ['A', 'U', 'G', 'C'], PAIR = /** @type {Record<string, string>} */ ({ A: 'U', U: 'A', G: 'C', C: 'G' });
// O_R — радиус нуклеотида; O_POOL — радиус лужи; O_VIEW — поле зрения (общие с «Миром РНК», s5_rna.js)
const O_R = 1, O_POOL = 46, O_VIEW = 14;
// бросок: O_VMAX — полная рогатка, O_EA — слабее отскакивает
const O_VMAX = 36, O_EA = 9;
// сырьё: без «Молекул» — O_START оснований и остовов; меньше O_LOW того, из чего выйдут нуклеотиды, — приток раз в O_DRIP с,
// иначе раз в O_DRIP_ON с; до O_FULL частей в луже (автор 02.12: «чтобы бульон весь заполнился в какой-то момент»)
const O_START = 54, O_LOW = 14, O_DRIP = 3, O_DRIP_ON = 6, O_FULL = 240;
// остовы — из фосфата бульона: каждый HPO₃ ×CARRY_K, и в луже он кольцо из трёх фосфатов (триметафосфат) — O_RING остовов
const O_RING = 3;
// «Самосборка»: буквы, собранные руками, лужа собирает сама — раз в O_NAUTO с, основание и остов не дальше O_NAUTO_R
const O_NAUTO = 1.5, O_NAUTO_R = 8;
// метка остова: O_SOCK — полуширина дуги (рад), O_SPIN — как быстро остов крутится (до, рад/с); O_CROOK — доля кривых у Вселенной
const O_SOCK = 1.15, O_SPIN = .5, O_CROOK = .5;
// дефицит: частая пара букв (A и U или G и C, по забегу) — по O_RICH оснований каждая, редкая — остальное
const O_RICH = .32;
// что Вселенная собирает сама, подплывает к месту со скоростью O_FLY_V (автор 01.12: «элемент просто исчезает и прикрепляется»)
const O_FLY_V = 20;
// «Сахар»: раз в O_SUGAR с остов к свободной букве; в лавке после первого нуклеотида, когда букв на O_SUGAR_GAP больше остовов
const O_SUGAR = 2, O_SUGAR_GAP = 4, O_SUGAR_D = 4; // O_SUGAR_D — на сколько от буквы рождается остов
// время бульона (4 минуты → 2:30, автор 02.12: «бульон очень долго живёт, я уже почти всё собрал, а у меня ещё 2 минуты»), предупреждение; цены «Самосборки» и «Сахара»; ✦ за ровный рукой
const S_LIFE = 150, S_WARN = 30, S_COST = [20, 30], S_KN = 2;
// шаги: ровных рогаткой; нуклеотидов в бульоне; итог на экране после застывания (с), клик раньше — дальше
const S_HAND = 15, S_POOL_N = 60, S_FREEZE = 9;

// 1 нуклеотид, 2 нуклеотида, 5 нуклеотидов
/** @param {number} n @param {string} one @param {string} few @param {string} many */
const ruN = (n, one, few, many) => { const a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? many : b === 1 ? one : b > 1 && b < 5 ? few : many; };

const Orgs = {
  key: 'organics', name: 'Органика', bg: [6, 30, 30], sling: true,
  controls: 'Букву в остов в светлую дугу: нуклеотид · мимо дуги: кривой · тянуть: карта',
  gest() { return { obj: 'буква или остов: оттянуть, отпустить', empty: 'тянуть: карта' }; },

  enter(prev) {
    for (const o of this.n || []) o.dead = true; // стоп-кадр в очереди о части прошлого захода («Продолжить») снимается
    this.n = []; this.floats = []; this.t = 0; this.clock = 0; this.doneAt = null; this.endCd = -1; this.advanced = false; this.cheated = false; this.failed = false; this.failWhy = '';
    this.kn = 0; this.uni = []; this.uniOff = new Set(); this.spent = 0; this.res = new Set(); this.tk = {}; this.banner = -1.5; this.dripT = O_DRIP;
    this.st = { ntHand: 0, ntAuto: 0, crook: 0, crookAuto: 0, sugar: 0 }; this.made = new Set(); this.nAutoT = O_NAUTO; this.sugarT = O_SUGAR; this.sugarSeen = false;
    this.fullShown = false; this.warned = false; this.life = S_LIFE; this.frozen = null; this.iceT = 0;
    P.vx = P.vy = 0; if (!prev) P.x = P.y = 0;
    this.C = { x: P.x, y: P.y };
    // сырьё из бульона: каждое соединение — горсть частей (×CARRY_K): фосфат HPO₃ — остовы (кольцо из O_RING), прочие — основания
    const soup = prev && prev.soupList ? prev.soupList.length : null, K = CARRY_K.organics;
    const phos = prev && prev.soupList ? prev.soupList.filter((/** @type {any} */ x) => x.f === 'HPO₃').length : 0;
    this.fromSoup = soup; this.phos = phos;
    this.startN = soup === null ? O_START : Math.max(O_LOW, (soup - phos) * K);
    this.startS = soup === null ? O_START : phos ? phos * K * O_RING : O_LOW;
    this.rich = Math.random() < .5 ? ['A', 'U'] : ['G', 'C']; this.poor = NT_L.filter(l => !this.rich.includes(l));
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
  addNt(l, x, y) { const o = { k: 'nt', l, x, y, vx: randn() * .8, vy: randn() * .8, age: 0, dead: false, thrown: 9, held: false, cr: false }; this.n.push(o); return o; },
  // часть нуклеотида: 'b' — основание (буква), 's' — остов (сахар рибоза с фосфатом)
  addPart(k, l, x, y) { const o = this.addNt(l, x, y); o.k = k; if (k === 's') { o.a = Math.random() * TAU; o.w = (Math.random() * 2 - 1) * O_SPIN; } return o; },
  // основание с берега: частые буквы чаще
  letter() { return Math.random() < 2 * O_RICH ? this.rich[Math.floor(Math.random() * 2)] : this.poor[Math.floor(Math.random() * 2)]; },
  // что в луже: ровные и кривые нуклеотиды по буквам, свободные основания по буквам, остовы; rest — остаток на нуклеотид
  count() {
    const Z = () => /** @type {Record<string, number>} */ ({ A: 0, U: 0, G: 0, C: 0 }), nt = Z(), cr = Z(), b = Z(); let s = 0;
    for (const o of this.n) { if (o.dead) continue; if (o.k === 's') s++; else if (o.k === 'b') b[o.l]++; else if (o.cr) cr[o.l]++; else nt[o.l]++; }
    const sum = (/** @type {Record<string, number>} */ r) => NT_L.reduce((t, l) => t + r[l], 0), done = sum(nt) + sum(cr), left = sum(b) + s;
    return { nt, cr, b, s, done, crn: sum(cr), left, rest: Math.round(left / Math.max(1, done) * 100) / 100 };
  },
  // основание село в сахар со стороны метки? h.bx, h.by — где был брошенный в миг касания, h.tt — через сколько секунд
  /** @param {any} b @param {any} h */
  straight(b, h) {
    const bx = h.bx ?? b.x, by = h.by ?? b.y, tt = h.tt || 0, sb = b.k === 's', s = sb ? b : h.o;
    const ang = (s.a || 0) + (s.w || 0) * tt, d = sb ? Math.atan2(h.o.y - by, h.o.x - bx) : Math.atan2(by - h.o.y, bx - h.o.x);
    return Math.abs(Math.atan2(Math.sin(d - ang), Math.cos(d - ang))) < O_SOCK;
  },
  // основание + остов — нуклеотид; me — руками; cr — кривой
  /** @param {any} a @param {any} o @param {boolean} me @param {boolean} [cr] */
  assemble(a, o, me, cr = false) {
    const l = a.k === 'b' ? a.l : o.l, x = o.x, y = o.y;
    if ((a.k === 's' ? a : o).sg) Uni.pay(this, 'sugar', 1); // остов «Сахара» пригодился
    a.dead = o.dead = true; const n = this.addNt(l, x, y); a.into = o.into = n; // кадр о части — на нуклеотиде (урок 127)
    n.age = 1; n.vx = (a.vx + o.vx) * .15; n.vy = (a.vy + o.vy) * .15; n.cr = cr;
    fxRing(x, y, 1.2, cr ? [255, 150, 90] : NT[l], 5, .35); Sfx.play(cr ? 'fizzle' : 'snap');
    if (cr) { if (me) { this.st.crook++; this.float(x, y - 1.5, `кривой ${l}: целься в светлую дугу`, [255, 170, 110], 13); } else this.st.crookAuto++; }
    else if (me) {
      const fresh = !this.made.has(l); this.made.add(l); this.st.ntHand++; this.kn += S_KN; Tips.did('organics:nt:' + l); Tips.did('organics:nt');
      this.float(x, y - 1.5, fresh ? `нуклеотид ${l}: новая буква` : `нуклеотид ${l} · +${S_KN} ✦`, NT[l], 13);
      this.spot(n, 'Нуклеотид', 'буква, севшая на остов. Набери их побольше, пока лужа не застыла: дальше из них вырастут цепочки');
    } else this.st.ntAuto++;
    return n;
  },
  // «Самосборка»: ближайшие основание сделанной тобой буквы и остов — в нуклеотид, вслепую
  autoNt() {
    const S = this.n.filter(o => this.idle(o) && o.k === 's' && !(o.res && o.res.fly)); let best = null, bd = O_NAUTO_R;
    for (const b of this.n) { if (!this.idle(b) || b.k !== 'b' || !this.made.has(b.l)) continue; for (const s of S) { const d = Math.hypot(b.x - s.x, b.y - s.y); if (d < bd) { bd = d; best = [b, s]; } } }
    if (!best) return;
    const [b, s] = best; s.res = b; const sg = s.sg; // остов «Сахара» ждёт дугой к букве: ровно
    this.flyTo(b, () => s.dead || s.held ? null : [s.x, s.y], () => {
      if (s.dead || b.dead) return;
      const n = this.assemble(b, s, false, !sg && Math.random() < O_CROOK);
      Uni.pay(this, 'self', 1); // на прилёте: недолетевшее не платит (урок 124)
      this.spot(n, 'Самосборка', 'лужа сама соединяет букву с остовом, вслепую: половина выходит кривой. Только те буквы, что ты уже собрал руками');
    });
  },
  // «Сахар»: букв больше, чем остовов, — рядом со свободной буквой рождается остов, дугой к ней; соединяет рука или «Самосборка»
  autoSugar() {
    const B = this.n.filter(o => this.idle(o) && o.k === 'b' && o.thrown > 3), ns = this.n.filter(o => this.idle(o) && o.k === 's').length;
    if (B.length <= ns) return; // остовов хватает: их соберёт лужа или рука
    const b = B[Math.floor(Math.random() * B.length)], a = Math.random() * TAU;
    const s = this.addPart('s', '', b.x + Math.cos(a) * O_SUGAR_D, b.y + Math.sin(a) * O_SUGAR_D); s.age = 0; s.sg = b; s.w = 0; s.a = a + Math.PI; s.vx = s.vy = 0;
    this.st.sugar++; fxRing(s.x, s.y, 2.5, [235, 220, 180], 4, .5);
    this.spot(s, 'Сахар', 'Вселенная варит остовы для букв, которым их не хватает. Сама не соединяет: остов стоит и смотрит дугой на свою букву. С ним и ты, и «Самосборка» собираете ровно');
  },
  // на сколько свободных букв больше, чем свободных остовов
  sugarGap() { let d = 0; for (const o of this.n) if (!o.dead && !o.held) d += o.k === 'b' ? 1 : o.k === 's' ? -1 : 0; return d; },
  // подплыть к цели: to() — где она сейчас (null — цели нет, полёт отменён), done — что случится по прибытии
  /** @param {any} o @param {() => number[] | null} to @param {() => void} done */
  flyTo(o, to, done) {
    const p = to(); if (!p) return false;
    o.fly = { t: 0, T: clamp(Math.hypot(p[0] - o.x, p[1] - o.y) / O_FLY_V, .4, 1.2), x0: o.x, y0: o.y, to, done }; return true;
  },
  // остов ближе всех к центру экрана, у которого рядом буква: цель первого стоп-кадра (на экране и то, и другое)
  near() {
    const S = this.n.filter(o => !o.dead && o.k === 's'), d = (/** @type {any} */ o) => Math.hypot(o.x - cam.x, o.y - cam.y);
    const ok = S.filter(s => this.n.some(b => !b.dead && b.k === 'b' && Math.hypot(b.x - s.x, b.y - s.y) < 6)).sort((u, v) => d(u) - d(v));
    return ok[0] || S.sort((u, v) => d(u) - d(v))[0] || { x: P.x, y: P.y, R: 6 };
  },
  // свободное: не в руке и не в полёте
  /** @param {any} o */
  idle(o) { return !o.dead && !o.held && !o.fly; },
  float(x, y, txt, c = [140, 220, 255], sz = 13) { this.floats.push({ x, y, t: 0, txt, c, sz }); Fly.from(x, y, txt); },

  // ---------- рогатка: берутся только части (основание, остов); нуклеотид готов, его не бросают ----------
  bodies() { return this.doneAt !== null ? [] : this.n.filter(o => !o.dead && !o.fly && o.age > .3 && o.k !== 'nt'); },
  grabR() { return O_R + 14 / cam.z; },
  full() { return slingFullPx() / cam.z; },
  vmax() { return O_VMAX; },
  damp() { return .5; },
  hold(b) { b.held = true; b.vx = b.vy = 0; },
  launch(b, vx, vy) { b.held = false; b.vx = vx; b.vy = vy; b.thrown = 0; },
  // во что попадёт часть, летящая из (x, y): другая часть {t: 'nt', o, x, y, bx, by, tt} или null; нуклеотиды — насквозь
  // tt — через сколько секунд (пунктир): остов повернётся на вращение × tt, метку ловить там
  // N — среди кого искать (predict сужает до тех, кто у линии броска)
  touch(b, x, y, t = 0, N = this.n) {
    const r2 = (2 * O_R) * 1.05;
    for (const o of N) if (o !== b && this.idle(o) && o.k !== 'nt' && Math.hypot(o.x - x, o.y - y) < r2) return { t: 'nt', o, x: o.x, y: o.y, bx: x, by: y, tt: t };
    return null;
  },
  // вердикт удара: [подпись, цвет, получится ли]
  verdict(b, h, v) {
    const ks = [b.k, h.o.k].sort().join('');
    if (ks === 'bs') { const l = b.k === 'b' ? b.l : h.o.l; return v < O_EA ? ['слабо: оттянуть сильнее', [255, 200, 110], false] : this.straight(b, h) ? [`нуклеотид ${l}`, [140, 240, 170], true] : [`криво: ${l} мимо дуги остова`, [255, 170, 110], true]; }
    if (ks === 'bb') return ['буквы не сцепляются: нужен остов', [200, 205, 225], false];
    return ['остову нужна буква', [200, 205, 225], false];
  },
  // кто у линии броска: полёт прямой, дальше v·dt·k / (1 − k) тело не улетит; R — сколько до центра (урок 142: перебор 240 тел
  // на каждом из 200 шагов стоил 6–7 мс)
  /** @param {any} b @param {number} vx @param {number} vy @param {number} k @returns {(o: any, R: number) => boolean} */
  nearLine(b, vx, vy, k) {
    const L = Math.hypot(vx, vy) / 60 / (1 - k) + 1, V = Math.hypot(vx, vy) || 1, nx = vx / V, ny = vy / V;
    return (o, R) => { const dx = o.x - b.x, dy = o.y - b.y, t = clamp(dx * nx + dy * ny, 0, L); return Math.hypot(dx - nx * t, dy - ny * t) < R; };
  },
  predict(b, vx, vy) {
    const pts = [[b.x, b.y]], dt = 1 / 60, k = Math.exp(-this.damp() * dt);
    let x = b.x, y = b.y, ux = vx, uy = vy;
    const at = this.nearLine(b, vx, vy, k), N = this.n.filter(o => at(o, 2.2 * O_R));
    for (let n = 0; n < 200; n++) {
      x += ux * dt; y += uy * dt; ux *= k; uy *= k;
      if (n % 4 === 3) pts.push([x, y]);
      const h = this.touch(b, x, y, (n + 1) * dt, N);
      if (h) { pts.push([x, y]); const [label, c] = this.verdict(b, h, Math.hypot(ux, uy)); return { pts, x: h.x, y: h.y, label, c, hit: true }; }
    }
    return { pts, x, y, label: '', c: [200, 205, 225] };
  },
  /** @param {any} b @param {any} h */
  hit(b, h) {
    const v = Math.hypot(b.vx, b.vy), [lab, , ok] = this.verdict(b, h, v);
    if (ok) { this.assemble(b, h.o, true, !this.straight(b, h)); return; }
    this.float(h.x, h.y - 1.5, lab, [200, 210, 225], 12);
    const dx = b.x - h.x, dy = b.y - h.y, L = Math.hypot(dx, dy) || 1; b.vx = dx / L * Math.max(3, v * .4); b.vy = dy / L * Math.max(3, v * .4); b.thrown = 9; // отскок
  },

  update(dt, act) {
    const live = act && G.started;
    this.t += dt;
    if (live) { this.banner += dt; if (this.doneAt === null && !G.prev) this.clock += dt; }
    if (live && !this.shown && !G.prev) { this.shown = true; msg(this.startMsg[0].toUpperCase() + this.startMsg.slice(1), 6); this.spot(this.near(), 'Основания и остовы', 'буквы A, U, G, C сами не сцепляются, им нужен остов. Брось букву прямо в светлую дугу остова: выйдет нуклеотид'); }
    if (live && !Spot.had('Кривой нуклеотид') && !Spot.on && (this.st.crook > 0 || this.st.ntHand >= 2)) { const o = this.n.find(o => !o.dead && o.k === 'nt' && o.cr && o.age > .4 && inView(o.x, o.y, 0)); if (o) { this.spot(o, 'Кривой нуклеотид', 'буква села мимо светлой дуги. Кривой тоже в счёт, но он слабее. В итоге ровные и кривые посчитают отдельно'); } }
    for (const f of this.floats) f.t += dt;
    this.floats = this.floats.filter(f => f.t < 1.8);
    if (this.doneAt !== null) { // застыл: ничего не движется, итог на экране; клик — дальше
      this.iceT += dt;
      if (live && this.endCd > 0 && this.iceT > 1.5 && mouse.clicked) { mouse.clicked = false; this.endCd = .01; }
      if (this.endCd > 0 && (this.endCd -= dt) <= 0) this.endNow();
      return;
    }
    if (live) this.sl.update();
    // движение: тепловое дрожание, брошенное летит; лужа держит
    for (const o of this.n) {
      if (o.dead) continue; o.age += dt; o.thrown += dt;
      if (o.k === 's') { if (o.sg && !o.sg.dead) { if (!o.held) o.a = Math.atan2(o.sg.y - o.y, o.sg.x - o.x); } else o.a += o.w * dt; } // остов крутится и в руке: метку ловить; остов «Сахара» смотрит на свою букву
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
      if (o.k !== 'nt' && o.thrown < 3 && Math.hypot(o.vx, o.vy) > 1) { const h = this.touch(o, o.x, o.y); if (h) this.hit(o, h); }
    }
    this.n = this.n.filter(o => !o.dead);
    if (!live || G.prev) return;
    if (this.res.has('self') && Uni.on(this, 'self') && this.made.size && (this.nAutoT -= dt) <= 0) { this.nAutoT = O_NAUTO; this.autoNt(); }
    if (this.res.has('sugar') && Uni.on(this, 'sugar') && (this.sugarT -= dt) <= 0) { this.sugarT = O_SUGAR; this.autoSugar(); }
    // приток с берега: мало того, из чего выйдут нуклеотиды (пары основание–остов), — чаще; по одной части, чего меньше
    const nb = this.n.filter(o => o.k === 'b').length, ns = this.n.filter(o => o.k === 's').length;
    if (this.n.length < O_FULL) {
      if ((this.dripT -= dt) <= 0) {
        this.dripT = Math.min(nb, ns) < O_LOW ? O_DRIP : O_DRIP_ON; const a = Math.random() * TAU, x = this.C.x + Math.cos(a) * O_POOL * .9, y = this.C.y + Math.sin(a) * O_POOL * .9;
        if (nb <= ns) this.addPart('b', this.letter(), x, y); else this.addPart('s', '', x, y);
      }
    } else if (!this.fullShown) { this.fullShown = true; msg('Лужа полна: буквы и остовы повсюду', 4); }
    this.tickStars(false);
    if (!this.warned && this.rest() < S_WARN) { this.warned = true; msg(`Бульон застынет через ${Math.ceil(this.rest())} с: что не собрано, останется частями`, 4); Sfx.play('fizzle'); }
    if (this.rest() <= 0) this.freeze();
  },
  // лужа держит: у берега — отражение
  keep(o) {
    const dx = o.x - this.C.x, dy = o.y - this.C.y, d = Math.hypot(dx, dy);
    if (d > O_POOL) { const nx = dx / d, ny = dy / d, vn = o.vx * nx + o.vy * ny; o.x = this.C.x + nx * O_POOL; o.y = this.C.y + ny * O_POOL; if (vn > 0) { o.vx -= 2 * vn * nx; o.vy -= 2 * vn * ny; } }
  },
  rest() { return this.life - this.clock; },
  // время вышло: бульон застывает — что в руке и в полёте, остаётся частью; итог — сырьё «Мира РНК»
  freeze() {
    if (this.sl.held) { this.sl.held.held = false; this.sl.held = null; }
    for (const o of this.n) { o.fly = null; o.held = false; o.vx = o.vy = 0; }
    this.frozen = this.count(); this.doneAt = this.clock; this.iceT = 0;
    const miss = NT_L.filter(l => !this.frozen.nt[l] && !this.frozen.cr[l]);
    this.failed = miss.length > 0; this.failWhy = this.failed ? `нуклеотидов ${miss.join(', ')}` : '';
    this.tickStars(true); Sfx.play('segment');
    this.endCd = S_FREEZE;
  },
  endNow() { if (G.stageI < STAGES.length - 1) { this.advanced = true; advance(); return; } Tally.show(this); endGame(this.endText()); },
  endText() {
    const f = this.frozen || this.count();
    return `Бульон застыл: нуклеотидов ${f.done}, из них кривых ${f.crn} · остаток ${f.left} частей. Следующий уровень, мир РНК, ещё в разработке.`;
  },

  // ---------- лавка: законы ----------
  bal() { return Math.floor(this.kn - this.spent); },
  shopItems() {
    if (this.doneAt !== null) return [];
    const L = [];
    if (!this.res.has('self') && this.made.size > 0) L.push({ k: 'self', ic: '♻', name: 'Самосборка', about: 'лужа сама собирает те буквы, что уже собрал ты, но вслепую: половина кривые', c: S_COST[0] });
    // «Сахар» — когда букв без остовов много; появился — не пропадает
    if (!this.res.has('sugar') && this.made.size > 0 && (this.sugarSeen || (this.sugarSeen = this.sugarGap() >= O_SUGAR_GAP))) L.push({ k: 'sugar', ic: '⬠', name: 'Сахар', about: 'Вселенная варит недостающие остовы, дугой к букве: с ними всё выходит ровно', c: S_COST[1] });
    return L;
  },
  keyOf() { return this.shopItems().length ? 1 : null; },
  buy(i) {
    const it = this.shopItems()[i];
    if (!it || !G.started || G.paused) return;
    if (this.bal() < it.c) { this.float(P.x, P.y - 4, `нужно ${it.c} ✦`, [255, 150, 130], 13); Sfx.play('fizzle'); noFunds({ x: P.x, y: P.y }, it.c, this.bal()); return; }
    this.spent += it.c; this.res.add(it.k); this.nAutoT = .3; this.sugarT = .3; Sfx.play('upgrade'); Uni.learn(this, it.k, it.ic, it.name, UNI_LVL);
    this.float(P.x, P.y - 4, `${it.name}: теперь это закон Вселенной`, GOLD, 16);
  },
  restH() { return this.st.ntHand || this.st.crook ? 40 : 34; }, // строки над лавкой: часы и счёт букв (урок 134)
  renderShop(el) {
    const items = this.shopItems();
    if (!G.started || !items.length) { el.style.display = 'none'; return; }
    const b = this.bal();
    const html = items.map((r, k) => `<button data-i="${k}" data-k="${r.k}" class="res ${k === 0 ? 'pri ' : 'sec '}${b >= r.c ? 'ok' : 'no'}" title="${(r.name + ': ' + r.about).replace(/"/g, '&quot;')}">${pmTag(UNI_LVL)}<span class="k">${k + 1}</span><span class="ic">${r.ic}</span><b>${r.name}</b><i>${r.about}</i><em>${r.c} ✦</em></button>`).join('');
    if (el._h !== html) { el._h = html; el.innerHTML = html; }
    if (!el.onclick) el.onclick = e => { const bt = e.target.closest('button'); if (bt && G.stage.buy) G.stage.buy(+bt.dataset.i); };
    el.style.display = 'flex';
  },

  // ---------- задание ----------
  steps() {
    const c = this.count();
    return [
      { t: 'Собрать нуклеотид: букву в остов', h: 'оттяни букву и отпусти в светлую дугу остова', s: 'первый нуклеотид', d: this.st.ntHand + this.st.crook > 0 },
      { t: 'Все четыре буквы: A, U, G, C', h: 'каждую букву собери сам и ровно: прямо в светлую дугу', p: [this.made.size, 4], s: 'четыре буквы', d: this.made.size >= 4 },
      { t: 'Сформировать закон «Самосборка»', h: `${isTouch() ? 'в лавке' : 'клавиша 1'}: «Самосборка»`, s: 'закон самосборки', d: this.res.has('self') },
      { t: `Ровных рогаткой: ${S_HAND}`, h: 'целься в светлую дугу: ровные крепче кривых', p: [Math.min(this.st.ntHand, S_HAND), S_HAND], s: 'ровная рука', d: this.st.ntHand >= S_HAND },
      { t: `Нуклеотидов в бульоне: ${S_POOL_N}`, h: 'рогатка, «Самосборка» и «Сахар»: пока бульон не застыл', p: [Math.min(c.done, S_POOL_N), S_POOL_N], s: 'полный бульон', d: c.done >= S_POOL_N },
    ];
  },
  starPool() {
    const end = () => this.frozen;
    return [
      { t: `${2 * S_HAND} ровных рогаткой`, ok: () => this.st.ntHand >= 2 * S_HAND },
      { t: 'кривых не больше четверти', ok: () => { const f = end(); return !!f && f.done >= 20 && f.crn * 4 <= f.done; } },
      { t: 'каждой буквы по 10 ровных', ok: () => { const c = this.count(); return NT_L.every(l => c.nt[l] >= 10); } },
      { t: 'лишних частей вдвое меньше, чем нуклеотидов', ok: () => { const f = end(); return !!f && f.done >= 20 && f.rest < .5; } },
    ];
  },
  tickStars(end) { tickStars(this.stars, end, () => { this.kn += 10; this.float(P.x, P.y - 4, '★ +10 ✦', [255, 215, 110], 17); }, this.failed); },
  // буквы строкой: «A 12 · U 9 · G 4 · C 3»
  /** @param {Record<string, number>} r */
  byL(r) { return NT_L.map(l => `${l} ${r[l]}`).join(' · '); },
  tally() {
    const f = this.frozen || this.count(), auto = this.st.ntAuto + this.st.crookAuto;
    return { name: 'Органика', rows: [['⏱ уровень', fmtClock(this.doneAt ?? this.clock)], ['нуклеотидов', f.done], ['ровные', this.byL(f.nt)], ['кривые', this.byL(f.cr)],
      ['остаток бульона', `${f.left} · ${f.rest.toFixed(2).replace('.', ',')} на нуклеотид`], ['рогаткой', this.st.ntHand + this.st.crook], ['Вселенной', auto]],
    auto: [auto, auto + this.st.ntHand + this.st.crook], stars: this.stars };
  },
  cheat() { this.cheated = true; for (const l of NT_L) this.made.add(l); this.st.ntHand = Math.max(this.st.ntHand, 1); this.res.add('self'); },

  // ---------- рисование ----------
  draw(al) {
    const z = cam.z, [cx, cy] = W2S(this.C.x, this.C.y), ice = this.doneAt !== null ? clamp(this.iceT / 1.2, 0, 1) : 0;
    ring(cx, cy, O_POOL * z, ice ? mixc([210, 190, 140], [200, 235, 255], ice) : [210, 190, 140], (.35 + .3 * ice) * al, 3); // берег лужи
    for (const o of this.n) {
      const [sx, sy] = W2S(o.x, o.y); if (!onScreen(sx, sy, 20)) continue;
      if (o.fly) { const p = o.fly.to(); if (p) { const [tx, ty] = W2S(p[0], p[1]); line(sx, sy, tx, ty, [235, 220, 180], .35 * al * (1 - o.fly.t / o.fly.T), 1.2); } }
      // застыл: недособранное тускнеет, нуклеотиды остаются — это и есть итог
      this.part(o, sx, sy, al * appear(o.age) * (o.k === 'nt' ? 1 : 1 - .55 * ice));
    }
    if (ice) { ctx.globalAlpha = 1; ctx.fillStyle = rgb([170, 215, 255], .1 * ice * al); ctx.beginPath(); ctx.arc(cx, cy, O_POOL * z, 0, TAU); ctx.fill(); } // лёд поверх лужи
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
    if (this.doneAt === null) this.sl.draw(al);
    if (G.started && !G.paused && !G.prev && this.doneAt === null && !this.sl.held) this.drawHint(al);
    for (const fl of this.floats) { const [fx, fy] = W2S(fl.x, fl.y); labelIn(fl.txt, fx, fy - 16 - fl.t * 26, fl.sz, fl.c, clamp(1.8 - fl.t, 0, 1), 700); }
    ctx.globalAlpha = 1;
  },
  // подсказка: буква в кольце (сначала ещё не собранная) → ближайший остов; Pin держит цель
  drawHint(al) {
    if (this.made.size >= 4 && this.st.ntHand >= 3) return;
    const near = (/** @type {any[]} */ L, /** @type {number} */ x, /** @type {number} */ y) => L.sort((u, v) => Math.hypot(u.x - x, u.y - y) - Math.hypot(v.x - x, v.y - y))[0];
    const fb = this.n.filter(o => this.idle(o) && o.k === 'b' && o.age > .5 && onScreen(...W2S(o.x, o.y), -20)), nw = fb.filter(o => !this.made.has(o.l));
    const o = Pin.get('org:b', q => this.n.includes(q) && this.idle(q) && (this.made.size >= 4 || !this.made.has(q.l)) && onScreen(...W2S(q.x, q.y), -20), () => near(nw.length ? nw : fb, P.x, P.y));
    if (!o || !Tips.ok(this.made.size < 4 ? 'organics:nt:' + o.l : 'organics:nt')) return; // своя на каждую букву: две первые не гасят остальные (урок 142)
    const to = Pin.get('org:s', q => this.n.includes(q) && this.idle(q), () => near(this.n.filter(q => this.idle(q) && q.k === 's' && !(q.res && q.res.fly)), o.x, o.y));
    const [sx, sy] = W2S(o.x, o.y); ring(sx, sy, O_R * cam.z + 8 + 3 * Math.sin(G.T * 5), GOLD, .8 * al, 2);
    tipLine(this.made.size < 4 ? `собери ${NT_L.filter(l => !this.made.has(l)).join(', ')}: букву в кольце брось в светлую дугу остова` : 'букву в кольце брось в светлую дугу остова', al);
    if (to) { const [tx, ty] = W2S(to.x, to.y); if (onScreen(tx, ty, 0)) ghostSling(sx, sy, tx, ty, al); }
  },
  // «Во Вселенной»: ровные нуклеотиды по буквам и кривые
  countRows() {
    const c = this.count();
    return [...NT_L.map(l => ({ k: l, sym: l, c: NT[l], n: c.nt[l], seen: true })), { k: 'cr', sym: 'кривые', c: /** @type {RGB} */ ([255, 170, 110]), n: c.crn, seen: true }];
  },
  overlay(al) {
    if (!G.started) return;
    const left = this.doneAt !== null ? '✓ ' + fmtClock(this.doneAt) : fmtClock(this.clock);
    hudClock(al, left, this.doneAt === null ? [255, 255, 255] : [170, 215, 255], this.bal(), []);
    if (!G.prev && this.doneAt === null) {
      hudTask(al, this.tk, 'УРОВЕНЬ 7', this.steps(), this.stars, 'Бульон нуклеотидов');
      const x0 = (G.W - Math.min(440, G.W - 24)) / 2, under = x0 < 170 && G.T - (G.taskAt ?? -9) < .2;
      if (this.st.ntHand + this.st.crook > 0) Counts.draw('ВО ВСЕЛЕННОЙ', this.countRows(), 16, under ? G.taskY + 14 : 56, al);
      // над лавкой: сколько осталось до застывания (полоса), свободные основания по буквам и остовы
      const y = aboveShop() - 6, w = Math.min(240, G.W * .5), r = Math.max(0, this.rest()), hot = r < S_WARN;
      label(`бульон застынет через ${fmtClock(r)}`, G.W / 2, y, hot ? 15 : 12, hot ? [150, 215, 255] : [190, 205, 215], .85 * al, 700);
      if (this.st.ntHand || this.st.crook) {
        const c = this.count(), parts = [...NT_L.map(l => [`${l} ${c.b[l]}`, this.poor.includes(l) ? [255, 190, 130] : [200, 225, 235]]), [`остовов ${c.s}`, [225, 210, 170]]];
        ctx.font = '700 13px system-ui,sans-serif'; const gap = 14, W = parts.reduce((s, [t]) => s + ctx.measureText(/** @type {string} */ (t)).width, 0) + gap * (parts.length - 1);
        let x = G.W / 2 - W / 2; for (const [t, cc] of parts) { const tw = ctx.measureText(/** @type {string} */ (t)).width; label(/** @type {string} */ (t), x + tw / 2, y - 20, 13, /** @type {RGB} */ (cc), .85 * al, 700); x += tw + gap; }
      }
      ctx.globalAlpha = 1; ctx.fillStyle = rgb([255, 255, 255], .14 * al); ctx.fillRect(G.W / 2 - w / 2, y + 11, w, 4);
      ctx.fillStyle = rgb([150, 205, 255], .85 * al); ctx.fillRect(G.W / 2 - w / 2, y + 11, w * clamp(r / this.life, 0, 1), 4);
    }
    if (this.doneAt !== null && !G.prev) this.drawFrozen(al);
    hudBanner(this.banner, 'УРОВЕНЬ 7 · лужа на молодой планете у молодой звезды', 'Органика', 'собрать нуклеотиды, пока бульон не застыл', al, 'молекулы → буквы → нуклеотиды');
    ctx.globalAlpha = 1;
  },
  // итог застывшего бульона посреди экрана: сколько нуклеотидов, ровные и кривые по буквам, остаток
  drawFrozen(al) {
    const f = this.frozen; if (!f) return;
    const a = al * clamp((this.iceT - .6) / .6, 0, 1); if (a <= 0) return;
    const W = Math.min(400, G.W - 32), H = 252, x0 = (G.W - W) / 2, y0 = G.W < 600 ? 64 : Math.max(60, (G.H - H) / 2 - 20); // телефон: сверху, кнопки меню у края ниже
    ctx.globalAlpha = 1; ctx.fillStyle = rgb([10, 22, 34], .9 * a); ctx.beginPath(); ctx.roundRect(x0, y0, W, H, 14); ctx.fill();
    ctx.strokeStyle = rgb([170, 215, 255], .5 * a); ctx.lineWidth = 1.5; ctx.stroke();
    label('БУЛЬОН ЗАСТЫЛ', G.W / 2, y0 + 22, 12, [170, 215, 255], .9 * a, 800);
    label(`${f.done} ${ruN(f.done, 'нуклеотид', 'нуклеотида', 'нуклеотидов')}`, G.W / 2, y0 + 50, 22, [235, 245, 255], a, 800);
    // по буквам: полоса ровных цветом буквы, кривых — рыжим, длина от самой полной буквы
    const mx = Math.max(1, ...NT_L.map(l => f.nt[l] + f.cr[l])), bx = x0 + 44, bw = W - 44 - 110;
    NT_L.forEach((l, i) => {
      const y = y0 + 84 + i * 26, w1 = bw * f.nt[l] / mx, w2 = bw * f.cr[l] / mx;
      label(l, x0 + 26, y, 15, NT[l], a, 800);
      ctx.globalAlpha = 1; ctx.fillStyle = rgb([255, 255, 255], .07 * a); ctx.fillRect(bx, y - 7, bw, 14);
      ctx.fillStyle = rgb(NT[l], .85 * a); ctx.fillRect(bx, y - 7, w1, 14);
      ctx.fillStyle = rgb([255, 150, 90], .7 * a); ctx.fillRect(bx + w1, y - 7, w2, 14);
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = '700 12px system-ui,sans-serif';
      ctx.fillStyle = rgb([225, 235, 245], a); ctx.fillText(String(f.nt[l]), bx + bw + 8, y);
      const tw = ctx.measureText(String(f.nt[l])).width; ctx.fillStyle = rgb([255, 170, 110], a); ctx.fillText(f.cr[l] ? `+${f.cr[l]} ${ruN(f.cr[l], 'кривой', 'кривых', 'кривых')}` : '', bx + bw + 12 + tw, y);
    });
    label(`остаток: ${f.left} ${ruN(f.left, 'часть', 'части', 'частей')}, ${f.rest.toFixed(2).replace('.', ',')} на нуклеотид`, G.W / 2, y0 + 194, 12, [200, 210, 220], .9 * a, 700);
    label(this.failed ? `нет букв: ${NT_L.filter(l => !f.nt[l] && !f.cr[l]).join(', ')}. Дальше нужны все четыре` : 'из них дальше вырастут цепочки', G.W / 2, y0 + 216, 12, this.failed ? [255, 180, 140] : [140, 235, 170], .9 * a, 700);
    if (this.iceT > 1.5) labelIn(isTouch() ? 'коснись: дальше' : 'клик: дальше', G.W / 2, y0 + 238, 11, [170, 185, 200], .7 * a, 600);
  },
  showCodex() { return false; },
  /** @param {any} o @param {string} t @param {string} sub */
  spot(o, t, sub) { Spot.show(o, t, sub, 6); },
  spotOk() { return this.doneAt === null; },
  viewR() { return O_VIEW; },
  hud() { return { title: '', sub: 'лужа на берегу', lines: [], goal: '', laws: [] }; },
};
