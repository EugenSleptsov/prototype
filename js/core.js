// @ts-check
"use strict";
// Общее состояние, камера, ввод, эффекты.
// Типы (Stage — что этап отдаёт main.js, Fx, Step, TaskPanel…) — в types/game.d.ts
const G = { W: 1, H: 1, DPR: 1, T: 0, stageI: 0,
  /** текущий этап; prev — уходящий, пока идёт переход (trans 0…1) */
  stage: /** @type {Stage} */ (/** @type {unknown} */ (null)), prev: /** @type {Stage | null} */ (null), trans: 1,
  started: false, ended: false, paused: false, /** замедление времени (сцена открытия), с */ slowT: 0, fx: /** @type {Fx[]} */ ([]), score: 0,
  /** электроны распадов в руке «Частиц» (урок 317) — ждут «Атомов»; снимаются на выходе из «Частиц», лежат в сохранении */
  eRes: 0,
  /** последняя вспышка fxRing / fxFlash: x, y в мире и когда: оттуда летят искры счёта (pipState) */ fxAt: /** @type {[number, number, number] | null} */ (null),
  /** низ панели задания и когда она рисовалась (заголовки встают ниже) */
  taskY: 0, laneAt: /** @type {number | undefined} */ (undefined), taught: /** @type {string[]} */ ([]), taskBox: /** @type {[number, number, number] | null} */ (null), taskBar: /** @type {[number, number, number] | null} */ (null), taskCard: /** @type {[number, number, number] | null} */ (null), taskAt: /** @type {number | undefined} */ (undefined),
  /** вся панель задания на экране [x, y, w, h], когда рисовалась (performance.now) и что в ней: курсор над ней карту не ведёт, клик — taskCard */
  taskRect: /** @type {[number, number, number, number] | null} */ (null), taskRectAt: 0, taskCur: /** @type {{ kicker: string, steps: Step[], stars: Star[], i: number, after?: string } | null} */ (null),
  /** заводит main.js: масштаб щипком/колесом, начало забега, идёт обучение, ✦ уже обращённые в очки (у какого этапа), лестница */
  zoom: 1, runT0: 0, run: 0, ctlT: 0, /** в забеге был чит «]» (и до «Продолжить»): мимо таблиц */ cheat: false,
  /** очки каждого уровня этого забега (индекс — уровень; матрица рекордов в конце) */ lv: /** @type {(number | null)[]} */ ([]),
  ladP: /** @type {number | null} */ (null), ladT: /** @type {number | undefined} */ (undefined), /** конец перехода: путь всей игры висит ещё LAD_HOLD с (урок 189) */ ladEnd: /** @type {number | undefined} */ (undefined),
  /** единицы уходящего этапа: x_prev = x·s + ox (на переходе со сменой масштаба, см. rescale) */
  prevU: { s: 1, ox: 0, oy: 0 },
  /** когда игрок последний раз касался, жал клавишу или крутил колесо (законы платят, пока он здесь) */ inT: /** @type {number | undefined} */ (undefined) };
// Очки — только для счёта: копятся весь забег, не тратятся (✦ — валюта уровня, её тратят на исследования).
// Очки — за вехи, не за ✦ (payMilestones): шаг задания, испытание ★, пройденный уровень и вехи уровней; ✦ в очки не идут.
/** @param {number} n */
function addScore(n) { G.score += Math.max(0, Math.round(n)); }
const fmtScore = (/** @type {number} */ n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const cam = { x: 0, y: 0, z: 40 };
// idle — палец отпущен: цели нет, тело плавно тормозит (мышь остаётся на месте и ведёт дальше)
const mouse = { x: 0, y: 0, has: false, down: false, idle: false, clicked: false, dbl: false }; // dbl — это нажатие второе подряд (двойной клик)
const keys = new Set();
// P — «точка игрока» в мире. Активный этап держит её в актуальном состоянии.
const P = { x: 0, y: 0, vx: 0, vy: 0, dashCd: 0, dashT: 0 };

function resize() {
  G.DPR = Math.min(2, devicePixelRatio || 1);
  G.W = Math.max(1, innerWidth); G.H = Math.max(1, innerHeight);
  cv.width = G.W * G.DPR; cv.height = G.H * G.DPR;
  cv.style.width = G.W + 'px'; cv.style.height = G.H + 'px';
}
/** @type {(x: number, y: number) => [number, number]} */
const W2S = (x, y) => [G.W / 2 + (x - cam.x) * cam.z, G.H / 2 + (y - cam.y) * cam.z];
/** @type {(sx: number, sy: number) => [number, number]} */
const S2W = (sx, sy) => [(sx - G.W / 2) / cam.z + cam.x, (sy - G.H / 2) / cam.z + cam.y];
/** @type {(sx: number, sy: number, r: number) => boolean} */
const onScreen = (sx, sy, r) => sx > -r && sy > -r && sx < G.W + r && sy < G.H + r;
const viewRadius = () => Math.hypot(G.W, G.H) / 2 / cam.z;

// Плавное управление: тело тянется к курсору. resp — «вязкость» отклика.
/** @param {{ x: number, y: number, vx: number, vy: number }} o @param {number} maxSp @param {number} resp @param {number} dt */
function steer(o, maxSp, resp, dt) {
  if (!G.started || !mouse.has || P.dashT > 0) return;
  const [mx, my] = mouse.idle ? [o.x, o.y] : S2W(mouse.x, mouse.y);
  const dx = mx - o.x, dy = my - o.y, d = Math.hypot(dx, dy) || 1e-9;
  const sp = maxSp * Math.min(1, d / (maxSp * .6));
  const k = Math.min(1, dt * resp);
  o.vx += (dx / d * sp - o.vx) * k; o.vy += (dy / d * sp - o.vy) * k;
}
/** @param {{ x: number, y: number, vx: number, vy: number }} o @param {number} power */
function tryDash(o, power) {
  if (!G.started || P.dashCd > 0 || !mouse.has) return false;
  const [mx, my] = mouse.idle ? [o.x + o.vx, o.y + o.vy] : S2W(mouse.x, mouse.y); // палец отпущен — рывок по ходу
  const dx = mx - o.x, dy = my - o.y, d = Math.hypot(dx, dy) || 1e-9;
  o.vx += dx / d * power; o.vy += dy / d * power;
  P.dashCd = 1.0; P.dashT = .35;
  fxRing(o.x, o.y, 6 / cam.z, [255, 255, 255], 30 / cam.z, .4);
  return true;
}

// ---------- карта на уровнях с рогаткой ----------
// Там палец и мышь заняты жестом (рогатка, след, сгребание газа), поэтому карту двигают отдельно:
// WASD / стрелки, правая (средняя) кнопка мыши, два пальца, а у рогатки — ещё и тяга по пустому месту.
// Двигается «точка игрока» P — за ней камера; мир этапа остаётся на месте.
const PAN_KEYS = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
/** Сдвинуть карту вслед за пальцем: точка мира под пальцем остаётся под ним @param {number} dsx @param {number} dsy — сдвиг на экране, px */
function panBy(dsx, dsy) { const dx = dsx / cam.z, dy = dsy / cam.z; P.x -= dx; P.y -= dy; cam.x -= dx; cam.y -= dy; }
/** Клавиши карты; скорость — доля поля зрения в секунду, на любом масштабе одинаково @param {number} dt */
function tickPan(dt) {
  if (!G.started || G.paused || G.prev || (document.activeElement && document.activeElement.tagName === 'INPUT')) return; // печатают имя — не карта; на переходе карта стоит
  let x = 0, y = 0;
  for (const k of keys) { const v = /** @type {Record<string, number[]>} */ (PAN_KEYS)[k]; if (v) { x += v[0]; y += v[1]; } }
  const L = Math.hypot(x, y); if (!L) return;
  const sp = viewRadius() * 1.1 * dt / L; P.x += x * sp; P.y += y * sp;
}
// Полная резинка рогатки (px на экране): длиннее — точнее; на маленьком экране — сколько помещается
const slingFullPx = () => clamp(Math.min(G.W, G.H) * .42, 170, 340);

// ---------- бесконечный мир: Вселенная вокруг игрока ----------
// У каждого этапа свой масштаб, но мир везде один и без края. Вещество Вселенной приходит из-за края кадра — оттуда,
// где игрок его не видит, — а чужое далеко за краем растворяется. Своё (mine: твоё или выкованное тобой) не исчезает.
/** половина кадра в мире при масштабе z @param {number} [z] @returns {[number, number]} */
const halfView = (z = cam.z) => [G.W / 2 / z, G.H / 2 / z];
/** масштаб, к которому камера тянется на этапе @param {Stage} st */
const zoomFor = st => Math.max(100, Math.min(G.W, G.H)) / 2 / st.viewR() * (G.zoom || 1);
// Кадр-эталон: тот же центр, но масштаб этапа без зума игрока. Всё, что игра СЧИТАЕТ (доход, счётчики целей,
// «Вселенная делает сама», размер мира), меряем по нему, а не по экрану: приблизил или отдалил — видно иначе, считается то же.
const refZ = () => Math.max(100, Math.min(G.W, G.H)) / 2 / G.stage.viewR();
/** @param {number} x @param {number} y @param {number} [m] */
const inRef = (x, y, m = 0) => { const [hw, hh] = halfView(refZ()); return Math.abs(x - cam.x) < hw + m && Math.abs(y - cam.y) < hh + m; };
const refRadius = () => Math.hypot(G.W, G.H) / 2 / refZ();
/** точка в кадре (с запасом m мировых единиц) @param {number} x @param {number} y @param {number} [m] */
const inView = (x, y, m = 0) => { const [hw, hh] = halfView(); return Math.abs(x - cam.x) < hw + m && Math.abs(y - cam.y) < hh + m; };
/** сколько тел держать в кадре: плотность (на единицу площади) × площадь кадра, но не больше cap @param {number} dens @param {number} cap @param {number} [z] */
const popWant = (dens, cap, z) => { const [hw, hh] = halfView(z); return Math.min(cap, Math.round(dens * 4 * hw * hh)); };
/** далеко за краем — тут чужое растворяется @param {{ x: number, y: number }} o @param {number} [k] */
const farOff = (o, k = 1.6) => Math.hypot(o.x - cam.x, o.y - cam.y) > viewRadius() * k;
/** точка сразу за краем кадра (запас m; z — масштаб кадра, по умолчанию нынешний) и направление внутрь
 * @param {number} m @param {number} [z] @returns {{ x: number, y: number, nx: number, ny: number }} */
function rimPos(m, z) {
  const [hw, hh] = halfView(z), s = Math.random() < .5 ? -1 : 1;
  if (Math.random() * (hw + hh) < hw) return { x: cam.x + rnd(-hw, hw), y: cam.y + s * (hh + m), nx: 0, ny: -s };
  return { x: cam.x + s * (hw + m), y: cam.y + rnd(-hh, hh), nx: -s, ny: 0 };
}
// Перенос между уровнями (автор 30.11: «создали не один атом, и он стал всего одним материалом, а нужно количество,
// существенное по здравому смыслу»). Сделанное на прошлом уровне — образец, а не штука: каждый масштаб крупнее прошлого,
// и на следующем уровне сделанного становится ×CARRY_K[key] — рядом с ним, твоё. Фон Вселенной добирает только остаток. Кварки «Частиц»
// в «Адроны» приходят один к одному: их и так 90–190 (урок 336).
const CARRY_K = /** @type {Record<string, number>} */ ({ nuclei: 3, stars: 2, atoms: 2, molecules: 3, organics: 6, rna: 1 });
/** k копий вокруг точки: [[x, y]…] в пределах r @param {number} x @param {number} y @param {number} r @param {number} k */
const carryAt = (x, y, r, k) => Array.from({ length: Math.max(0, k) }, () => { const a = Math.random() * TAU, d = r * (.4 + .6 * Math.random()); return [x + Math.cos(a) * d, y + Math.sin(a) * d]; });
/** Точка в кадре будущего масштаба z1, но за краем нынешнего: туда Вселенная кладёт вещество заранее,
 * и камера, отъезжая, его открывает. anywhere — и в нынешнем кадре (запуск этапа с нуля) @param {number} z1 @param {number} m @param {boolean} [anywhere] @returns {[number, number] | null} */
function beyondPos(z1, m, anywhere) {
  const [hw, hh] = halfView(z1);
  for (let i = 0; i < 12; i++) {
    const x = cam.x + rnd(-hw - m, hw + m), y = cam.y + rnd(-hh - m, hh + m);
    if (anywhere || !inView(x, y, m)) return [x, y];
  }
  return null;
}
// Ободок вокруг кадра (доля меньшей половины кадра): Вселенная держит ту же плотность и там, за краем, —
// сдвинул карту, а там уже не пусто (а не ждать, пока вещество приплывёт от края внутрь).
const HALO = .5;
const haloM = () => { const [hw, hh] = halfView(); return HALO * Math.min(hw, hh); };
/** сколько тел держать в кадре вместе с ободком: та же плотность; потолок — в той же пропорции к площади
 * @param {number} dens @param {number} cap */
const haloWant = (dens, cap) => {
  const [hw, hh] = halfView(), m = haloM(), A = 4 * (hw + m) * (hh + m);
  return Math.min(Math.round(cap * A / (4 * hw * hh)), Math.round(dens * A));
};
/** точка в ободке: за краем кадра, но рядом @returns {[number, number]} */
function haloPos() {
  const [hw, hh] = halfView(), m = haloM();
  for (let i = 0; i < 16; i++) {
    const x = cam.x + rnd(-hw - m, hw + m), y = cam.y + rnd(-hh - m, hh + m);
    if (!inView(x, y, m * .15)) return [x, y]; // не у самой кромки: за кадр не впрыгнет
  }
  const r = rimPos(m / 2); return [r.x, r.y];
}
/** Доливка ободка: в нём меньше, чем положено по плотности, — тела в случайных точках ободка (make кладёт тело),
 * в среднем n·20 в секунду при любой частоте кадров. Твоё в кадре (mine) ободок не отменяет; но если чужого в кадре
 * уже на треть больше нормы — не доливаем: ободок стекает внутрь (облако стягивается), и иначе копилось бы без предела
 * @param {Array<{ x: number, y: number, dead?: boolean, mine?: boolean }>} list @param {number} dens @param {number} cap @param {number} dt
 * @param {(x: number, y: number) => void} make @param {number} [n] */
function haloFill(list, dens, cap, dt, make, n = 3) {
  const m = haloM(), pop = popWant(dens, cap); let ring = 0, inside = 0;
  for (const o of list) if (!o.dead && inView(o.x, o.y, m)) { if (!inView(o.x, o.y)) ring++; else if (!o.mine) inside++; }
  const need = inside > pop * 1.3 ? 0 : haloWant(dens, cap) - pop - ring;
  if (need <= 0) return;
  const k = Math.min(need, Math.floor(n * 20 * dt + Math.random()));
  for (let i = 0; i < k; i++) { const [x, y] = haloPos(); make(x, y); }
}
/** Чужое далеко за краем растворяется (dead), своё и занятое (keep) — нет @template {{ x: number, y: number, mine?: boolean, dead?: boolean }} T
 * @param {T[]} arr @param {(o: T) => boolean} [keep] */
function dissolveFar(arr, keep) { for (const o of arr) if (!o.mine && !o.dead && farOff(o) && !(keep && keep(o))) o.dead = true; }
// ---------- завёрнутая карта (тор) ----------
// Мир уровня конечен и замкнут: квадрат со стороной torL(), края склеены — ушёл вправо, пришёл слева, ушёл кругом —
// вернулся к своему. Сторона — вдвое больше видимого на наибольшем отдалении (ZOOM_MIN), по площади кадра 16:9 (TOR_K):
// мир — от масштаба этапа (viewR), а не от экрана. Тела каждый кадр перекладываются в образ, ближайший к камере
// (torWrap): шов всегда за краем экрана, и расстояния у игрока — обычные, без поправок в физике.
const TOR_K = 2 * 2 * Math.sqrt(16 / 9);
/** сторона тора этапа в мире @param {Stage} [st] */
const torL = (st = G.stage) => { const S = /** @type {any} */ (st); return S.torL ? S.torL() : TOR_K * S.viewR() / ZOOM_MIN; };
/** сдвиг на целое число сторон, переносящий d в [−L/2, L/2] @param {number} d @param {number} L */
const torShift = (d, L) => -L * Math.round(d / L);
/** разность по тору (ближайший образ) @param {number} d @param {number} [L] */
const torD = (d, L = torL()) => d + torShift(d, L);
/** Переложить тела в образ, ближайший к (cx, cy); sub(o, dx, dy) — сдвинуть и то, что к телу привязано (след, точки)
 * @template {{ x: number, y: number }} T @param {T[]} list @param {number} L @param {(o: T, dx: number, dy: number) => void} [sub]
 * @param {number} [cx] @param {number} [cy] */
function torWrap(list, L, sub, cx = cam.x, cy = cam.y) {
  const h = L / 2;
  for (const o of list) {
    if (!o) continue;
    const ex = o.x - cx, ey = o.y - cy;
    if (ex <= h && ex >= -h && ey <= h && ey >= -h) continue; // почти всегда: тело и так в образе у камеры
    const dx = torShift(ex, L), dy = torShift(ey, L);
    if (dx || dy) { o.x += dx; o.y += dy; if (sub) sub(o, dx, dy); }
  }
}
/** след из точек [x, y] — сдвинуть вместе с телом @param {number[][] | null | undefined} tr @param {number} dx @param {number} dy */
const torTrail = (tr, dx, dy) => { if (tr) for (const p of tr) { p[0] += dx; p[1] += dy; } };
/** сколько тел во всём торе при плотности dens @param {number} dens @param {number} [L] */
const torWant = (dens, L = torL()) => Math.round(dens * L * L);
/** Точка тора, равномерно; не в кадре (с запасом m), если не anywhere — туда Вселенная кладёт вещество, не на глазах
 * @param {number} m @param {boolean} [anywhere] @param {number} [L] @returns {[number, number]} */
function torPos(m, anywhere, L = torL()) {
  let x = cam.x, y = cam.y;
  for (let i = 0; i < 24; i++) {
    x = cam.x + rnd(-L / 2, L / 2); y = cam.y + rnd(-L / 2, L / 2);
    if (anywhere || !inView(x, y, m)) break;
  }
  return [x, y];
}
/** Поток к кадру в конечном мире: далёкое чужое тело (за кадром с запасом far, не твоё, ok) переносится к краю кадра
 * и летит внутрь со скоростью sp. Вещество не рождается и не исчезает — Вселенная тора та же, просто течёт к тебе.
 * @template {{ x: number, y: number, vx: number, vy: number, dead?: boolean, mine?: boolean }} T
 * @param {T[]} list @param {(o: T) => boolean} ok @param {number} m — запас за краем @param {number} sp @param {number} [z] @returns {T | null} */
function torFeed(list, ok, m, sp, z) {
  const far = refRadius() * .6; // от кадра-эталона: на телефоне при ×0,55 по viewRadius кандидатов было 35 из 515 (урок 134)
  const c = list.filter(o => !o.dead && !o.mine && ok(o) && !inView(o.x, o.y, far) && !inRef(o.x, o.y, far));
  if (!c.length) return null;
  const o = c[Math.floor(Math.random() * c.length)], r = rimPos(m, z);
  o.x = r.x; o.y = r.y; o.vx = r.nx * sp + randn() * sp * .25; o.vy = r.ny * sp + randn() * sp * .25;
  return o;
}
/** Смена масштаба: мир вокруг (cx, cy) растягивается в U раз, а камера — в 1/U, и на экране ничего не прыгает;
 * дальше камера плавно едет к масштабу этапа. Уходящий этап рисуется в своих прежних единицах (G.prevU)
 * @param {number} U @param {number} cx @param {number} cy @param {Array<Array<{ x: number, y: number, vx?: number, vy?: number }>>} lists */
function rescale(U, cx, cy, lists) {
  const f = (/** @type {{ x: number, y: number }} */ o) => { o.x = cx + (o.x - cx) * U; o.y = cy + (o.y - cy) * U; };
  for (const arr of lists) for (const o of arr) { f(o); if (o.vx != null && o.vy != null) { o.vx *= U; o.vy *= U; } }
  f(cam); f(P); cam.z /= U; P.vx *= U; P.vy *= U;
  for (const fx of G.fx) { f(fx); fx.r0 *= U; fx.r1 *= U; }
  const u = G.prevU; u.ox += cx * (1 - 1 / U) * u.s; u.oy += cy * (1 - 1 / U) * u.s; u.s /= U;
}
/** точка мира в единицах уходящего этапа @param {number} x @param {number} y @returns {[number, number]} */
const toPrev = (x, y) => [x * G.prevU.s + G.prevU.ox, y * G.prevU.s + G.prevU.oy];
/** нарисовать уходящий этап его же камерой (в его единицах) @param {() => void} fn */
function withPrevCam(fn) {
  const { s, ox, oy } = G.prevU, x = cam.x, y = cam.y, z = cam.z;
  cam.x = x * s + ox; cam.y = y * s + oy; cam.z = z / s;
  try { fn(); } finally { cam.x = x; cam.y = y; cam.z = z; }
}

// ---------- эффекты ----------
/** @param {number} x @param {number} y @param {number} r0 @param {RGB} c @param {number} [r1] @param {number} [dur] */
function fxRing(x, y, r0, c, r1 = r0 * 3, dur = .6) { G.fxAt = [x, y, G.T]; G.fx.push({ x, y, r0, r1, t: 0, dur, c, kind: 'ring' }); }
/** @param {number} x @param {number} y @param {number} r @param {RGB} c @param {number} [dur] */
function fxFlash(x, y, r, c, dur = .5) { G.fxAt = [x, y, G.T]; G.fx.push({ x, y, r0: r, r1: r * 1.8, t: 0, dur, c, kind: 'flash' }); }
function drawFx() {
  for (const f of G.fx) {
    const k = f.t / f.dur, [sx, sy] = W2S(f.x, f.y), r = lerp(f.r0, f.r1, k) * cam.z;
    if (f.kind === 'ring') ring(sx, sy, r, f.c, .7 * (1 - k), 2);
    else glow(sx, sy, r, f.c, .8 * (1 - k));
  }
}

// ---------- показать, а не написать: жест проигрывается прямо на поле ----------
// Для тех, кто не читает: у каждой подсказки — значок жеста или призрачный курсор, который сам делает движение.
// На телефоне — палец (круг), на компьютере — стрелка курсора; нажатие — чуть меньше и с кольцом
/** @param {number} x @param {number} y @param {boolean} press @param {number} a */
function ghostCursor(x, y, press, a) {
  if (isTouch()) {
    const r = press ? 11 : 14;
    ctx.globalAlpha = 1; ctx.fillStyle = rgb([255, 255, 255], a * .45); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ring(x, y, r + (press ? 6 : 3), [255, 255, 255], a, 1.5);
    return;
  }
  ctx.save(); ctx.translate(x, y); const s = press ? .85 : 1; ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 17); ctx.lineTo(4.5, 13); ctx.lineTo(8, 20.5); ctx.lineTo(10.8, 19.3); ctx.lineTo(7.3, 12); ctx.lineTo(12.8, 12); ctx.closePath();
  ctx.globalAlpha = 1; ctx.fillStyle = rgb([255, 255, 255], a); ctx.fill(); ctx.strokeStyle = rgb([15, 20, 35], a); ctx.lineWidth = 1.3; ctx.stroke();
  ctx.restore();
  if (press) ring(x, y, 10, [255, 255, 255], a, 2);
}
/** @type {RGB} */ const SHOW_C = [255, 222, 120];
// стрелка с головкой (пунктир — путь, сплошная — «туда»)
/** @param {number} x0 @param {number} y0 @param {number} x1 @param {number} y1 @param {RGB} c @param {number} a @param {boolean} [dash] */
function arrowTo(x0, y0, x1, y1, c, a, dash) {
  const an = Math.atan2(y1 - y0, x1 - x0);
  if (dash) ctx.setLineDash([6, 5]);
  line(x0, y0, x1 - Math.cos(an) * 6, y1 - Math.sin(an) * 6, c, a, 3); ctx.setLineDash([]);
  ctx.fillStyle = rgb(c, a); ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.lineTo(x1 - Math.cos(an - .45) * 14, y1 - Math.sin(an - .45) * 14); ctx.lineTo(x1 - Math.cos(an + .45) * 14, y1 - Math.sin(an + .45) * 14); ctx.fill();
}
// рогатка: курсор берёт тело (a), оттягивает назад от цели (b), отпускает — пунктир полёта в цель; цикл 2,6 с
/** @param {number} ax @param {number} ay @param {number} bx @param {number} by @param {number} [al] */
function ghostSling(ax, ay, bx, by, al = 1) {
  const k = (G.T % 2.6) / 2.6, d = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / d, uy = (by - ay) / d, pull = 58;
  const a = al * .85 * smooth(0, .1, k) * (1 - smooth(.9, 1, k));
  let x = ax, y = ay;
  if (k < .18) { const s = smooth(0, .18, k); x = ax + 34 * (1 - s); y = ay + 30 * (1 - s); }
  else { const s = smooth(.22, .55, k); x = ax - ux * pull * s; y = ay - uy * pull * s; }
  const press = k >= .18 && k < .6;
  if (press) { ctx.setLineDash([3, 4]); line(ax, ay, x, y, [255, 255, 255], .8 * a, 2); ctx.setLineDash([]); }
  if (k >= .6) { const s = smooth(.6, .85, k), L = Math.min(d - 10, d * s); if (L > 8) arrowTo(ax, ay, ax + ux * L, ay + uy * L, SHOW_C, a, true); }
  if (k >= .6 && k < .7) ring(x, y, 6 + 160 * (k - .6), [255, 255, 255], a * (1 - (k - .6) * 10), 2);
  ghostCursor(x, y, press, a);
}
// вести (струна «Адронов», урок 115): курсор зажимает тело (a) и ведёт его к цели (b); у цели струна вспыхивает; цикл 2,6 с
/** @param {number} ax @param {number} ay @param {number} bx @param {number} by @param {number} [al] */
function ghostLead(ax, ay, bx, by, al = 1) {
  const k = (G.T % 2.6) / 2.6, d = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / d, uy = (by - ay) / d, L = Math.max(0, d - 26);
  const a = al * .85 * smooth(0, .1, k) * (1 - smooth(.9, 1, k));
  let x = ax, y = ay;
  if (k < .18) { const s = smooth(0, .18, k); x = ax + 34 * (1 - s); y = ay + 30 * (1 - s); }
  else { const s = smooth(.22, .7, k); x = ax + ux * L * s; y = ay + uy * L * s; }
  const press = k >= .18 && k < .82;
  if (press) { ring(x, y, 11, [255, 255, 255], .6 * a, 2); ctx.setLineDash([3, 4]); line(ax, ay, x, y, SHOW_C, .55 * a, 2); ctx.setLineDash([]); }
  if (k >= .6 && k < .82) { const w = smooth(.6, .7, k); line(x, y, lerp(x, bx, w), lerp(y, by, w), SHOW_C, .9 * a, 3); }
  ghostCursor(x, y, press, a);
}
// провести поперёк пути: курсор зажат и черкает поперёк движения (vx, vy) впереди тела
/** @param {number} ex @param {number} ey @param {number} vx @param {number} vy @param {number} [al] */
function ghostSwipe(ex, ey, vx, vy, al = 1) {
  const k = (G.T % 2) / 2, v = Math.hypot(vx, vy) || 1, ux = vx / v, uy = vy / v, px = ex + ux * 46, py = ey + uy * 46;
  const s = smooth(.2, .7, k), a = al * .85 * smooth(0, .12, k) * (1 - smooth(.85, 1, k));
  const x0 = px + uy * 44, y0 = py - ux * 44, x = lerp(x0, px - uy * 44, s), y = lerp(y0, py + ux * 44, s);
  if (k > .2) line(x0, y0, x, y, SHOW_C, .7 * a, 3);
  ghostCursor(x, y, k > .2 && k < .75, a);
}
// зажми и держи: курсор нажат, кольцо заполняется — и вспышка (долгое нажатие)
/** @param {number} x @param {number} y */
function ghostLong(x, y, al = 1) {
  const k = (G.T % 2.4) / 2.4, a = al * .85 * smooth(0, .1, k) * (1 - smooth(.9, 1, k)), s = smooth(0, .25, k), u = smooth(.3, .75, k);
  if (k > .3) arc(x, y, 13, -Math.PI / 2, -Math.PI / 2 + TAU * u, [255, 170, 120], a, 3);
  if (k > .75) { const w = smooth(.75, .9, k); ring(x, y, 13 + 20 * w, [255, 170, 120], a * (1 - w), 2); }
  ghostCursor(x + 40 * (1 - s), y + 34 * (1 - s), k > .28 && k < .8, a);
}
// зажми и веди: курсор зажат и описывает круг (сгребает)
/** @param {number} cx @param {number} cy @param {number} [al] */
function ghostSweep(cx, cy, al = 1) {
  const k = (G.T % 2.4) / 2.4, an = k * TAU * .8 - 2, R = 44, a = al * .85 * smooth(0, .1, k) * (1 - smooth(.88, 1, k));
  const x = cx + Math.cos(an) * R, y = cy + Math.sin(an) * R;
  arc(cx, cy, R, -2, an, SHOW_C, .55 * a, 3);
  ghostCursor(x, y, k > .08, a);
}
// значки жеста над строкой подсказки: hold, release, click, move; holdrel — «зажми → отпусти» по очереди
// (на телефоне — без значков: мышь там не к месту; показывает курсор-палец)
/** @param {string} kind @param {number} x @param {number} y — центр строки @param {boolean} [hot] для holdrel: сейчас «зажми» @param {number} [h] высота значка */
function hintIcons(kind, x, y, hot, h = 30) {
  if (!kind || kind === 'shop' || isTouch()) return;
  const yy = y - h / 2 - 15, dx = h * .74, pul = .8 + .2 * Math.sin(G.T * 6);
  if (kind === 'holdrel') { const on = hot ?? (G.T % 1.6) < .9; gestDraw('hold', x - dx, yy, h, on ? 1 : .35); gestDraw('release', x + dx, yy, h, on ? .35 : 1); }
  else gestDraw(/** @type {'hold' | 'release' | 'click' | 'move'} */ (kind), x, yy, h, pul);
}
// ---------- лавка: покупка появляется через LATE с после того, как её условия сложились, и проступает (автор 02.12, урок 143) ----------
// Общий слой над renderShop всех уровней: сама лавка (shopItems, buy) не знает о задержке, прячется только кнопка.
// Время мировое (G.T): под паузой стоит. Кнопка ушла и вернулась — ждёт снова; сменился уровень — всё заново.
const Shop = {
  LATE: 4, FADE: .9,
  /** @type {Record<string, number>} */ at: {},
  /** @type {Stage | null} */ of: null,
  /** условие кнопки сложилось @param {string} k */
  mark(k) {
    if (this.of !== G.stage) { this.at = {}; this.of = G.stage; }
    if (!(k in this.at)) this.at[k] = G.T;
  },
  /** кнопка ещё не показана (урок лавки ждёт её) @param {string} k */
  late(k) { return this.of === G.stage && k in this.at && G.T - this.at[k] < this.LATE; },
  /** после renderShop @param {HTMLElement} el */
  tick(el) {
    if (this.of !== G.stage) { this.at = {}; this.of = G.stage; }
    if (el.style.display === 'none') return; // лавка спрятана целиком (финал, пустота) — её кнопки не забыты
    const bs = /** @type {HTMLElement[]} */ ([...el.querySelectorAll('button')]), on = new Set();
    // покупку, которую велит текущий шаг, — сразу, без LATE: глава и надпись «купи закон» не ждут кнопку (автор 07.12: «глава про закон
    // появляется раньше чем закон можно купить. то есть 3 секунды ничего нельзя сделать», урок 287)
    const S = /** @type {any} */ (G.stage), now = S && S.shopNow ? S.shopNow() : null;
    let shown = 0;
    for (const b of bs) {
      const k = b.dataset.k || ''; on.add(k); this.mark(k);
      if (now && k === now && G.T - this.at[k] < this.LATE) this.at[k] = G.T - this.LATE;
      const age = G.T - this.at[k] - this.LATE, d = age < 0 ? 'none' : '', a = age >= 0 && age < this.FADE ? `shopIn ${this.FADE}s ease-out ${(-age).toFixed(2)}s both` : '';
      if (b.style.display !== d) b.style.display = d;
      if (!a) { if (b.style.animation) b.style.animation = ''; } else if (!b.style.animation) b.style.animation = a; // лавка перерисовалась — проступание продолжается с того же места
      if (age >= 0) shown++;
    }
    for (const k in this.at) if (!on.has(k)) delete this.at[k];
    if (bs.length && !shown) el.style.display = 'none';
  },
  /** кнопка i ещё скрыта: клавиша её не покупает @param {number} i */
  hid(i) { const b = /** @type {HTMLElement | null} */ (document.querySelector(`#shop button[data-i="${i}"]`)); return !!b && b.style.display === 'none'; },
  /** кнопка закона или действия уровня (как у «Ядер»): pm — ✦/мин, opt — необязательное, pri: false — не для задания @param {any} r @param {number} k @param {number} b баланс */
  row(r, k, b) {
    return `<button data-i="${k}" data-k="${r.k}" class="res ${r.opt ? 'sec' : r.pri === false ? '' : 'pri'} ${b >= r.c ? 'ok' : 'no'}" title="${(r.name + ': ' + r.about).replace(/"/g, '&quot;')}">${pmTag(r.pm)}${r.opt || r.pri === false ? '' : '<u>для задания</u>'}<span class="k">${k + 1}</span>` +
      `<span class="ic">${r.ic}</span><b>${r.name}</b><i>${r.about}</i><em>${r.c ? r.c + ' ✦' : 'сейчас'}</em></button>`;
  },
  /** вся лавка уровня из его shopItems: общая для «Звёзд», «Атомов», «Органики» и «Мира РНК»; row — своя кнопка уровня
   * @param {any} S @param {HTMLElement & { _h?: string }} el @param {(r: any, k: number, b: number) => string} [row] */
  render(S, el, row) {
    const R = row || this.row, items = S.shopItems(), b = S.bal();
    if (!G.started || S.advanced || !items.length) { el.style.display = 'none'; return; }
    const html = items.map((/** @type {any} */ r, /** @type {number} */ k) => R(r, k, b)).join('');
    if (el._h !== html) { el._h = html; el.innerHTML = html; }
    if (!el.onclick) el.onclick = e => { const bt = /** @type {HTMLElement | null} */ (/** @type {HTMLElement} */ (e.target).closest('button[data-i]')); if (bt && G.stage.buy) G.stage.buy(+(bt.dataset.i || 0)); };
    el.style.display = 'flex';
    // now — кнопка без задержки лавки: «Взорвать звезду» стоит очков каждую секунду (REVIEW_NEON_9 б4, урок 275)
    for (const r of items) if (r.now && (this.of !== G.stage || !(r.k in this.at))) { this.mark(r.k); this.at[r.k] -= this.LATE; }
  },
};

// кнопка лавки, к которой ведёт подсказка: золотая «кивающая» стрелка над ней и пульс (класс point)
/** @type {Element | null} */
let pointEl = null;
/** @param {Element | null} el @param {number} [fromX] @param {number} [fromY] откуда тянуть стрелку (строка подсказки) */
function pointAt(el, fromX, fromY) {
  if (pointEl && pointEl !== el) pointEl.classList.remove('point');
  pointEl = el; if (!el) return;
  el.classList.add('point');
  const r = el.getBoundingClientRect(); if (!r.width) return;
  const tx = r.left + Math.min(r.width / 2, 90), ty = r.top - 6 - 5 * Math.abs(Math.sin(G.T * 5));
  if (fromX !== undefined && fromY !== undefined && fromY < ty - 40) arrowTo(fromX, fromY + 14, tx, ty, SHOW_C, .85, true);
  else arrowTo(tx, ty - 34, tx, ty, SHOW_C, .9);
}

// ---------- стоп-кадр со стрелкой: важное родилось на поле — время на миг стоит, вокруг темнеет ----------
// Светлое пятно на цели, золотая стрелка к ней и короткая строка «что сделать» — для тех, кто не читает,
// хватает стрелки. Сам не уходит (урок 63: пауза ждёт игрока) — закрывается только кнопкой ✕ у заголовка (автор 01.12:
// клик куда угодно или клавиша смахивали паузу не читая; не раньше 0,5 с), потом миг замедления.
// Новое понятие (горячая область, цветной вихрь) — тот же стоп-кадр: пятно размером с область (r — радиус в мире)
// и объяснение в несколько строк (\n в sub).
// Очередь (REVIEW_NEON_4, тема А): стоп-кадр не встаёт под лентой (Cine), посреди зажатия или с телом в рогатке, на переходе
// между уровнями и когда уровень сам просит подождать (spotOk: конец уровня, камера ещё едет). Ждёт без срока; цель
// погибла, уровень сменился или ok() сказал «уже не нужно» — снимается. Known — когда показан, а не когда встал в очередь.
// Лента пришла поверх показанного — стоп-кадр возвращается в начало очереди (раньше — держал мир невидимым).
/** @type {RGB} */ const SPOT_C = [255, 222, 120];
/** цель: точка в мире или элемент страницы (sel — CSS-селектор: кодекс, кнопка лавки); into — во что цель перешла, погибнув
 * (кадр переводится на него, урок 127); ng — значки мыши рисует сама сценка (школа); calm — ждать спокойного момента уровня (урок 192) @typedef {{ x: number, y: number, dead?: boolean, into?: any, sel?: string, ng?: boolean, calm?: boolean, scr?: () => [number, number, number], anim?: (t: number, x: number, y: number, R: number) => void }} SpotAt */
// anim — своя сценка в пятне (повтор аннигиляции замедленно): рисуется поверх темноты, пока стоп-кадр на экране
// Часы уровня (hudClock, сверху по центру) — цель стоп-кадра: показываем, где они, а не пишем «часы — внизу» (урок 66)
// Обучение «пока не сделал» (REVIEW_FABLE_5 тема Д): стоп-кадр понятия и лента главы — каждый забег, пока игрок хоть раз
// не сделал шаг, на котором их показали; потом — «усвоено» на всю жизнь имени (`learnt:<уровень>:…`). «?» забывает усвоенное уровня
/** @param {string} k */
const learntK = k => 'learnt:' + (G.stage ? G.stage.key : '') + ':' + k;
const CLOCK_AT = /** @type {SpotAt} */ ({ x: 0, y: 0, scr: () => [G.W / 2 - Math.min(176, G.W / 2 - 4) * .73, 26, 30] });
// строка остатка над лавкой («сверхновая через», «облако сожмётся через», «остынет через»): часы сверху идут вперёд,
// поэтому стоп-кадр про остаток показывает сюда (REVIEW_FABLE_5, «Звёзды» №2, «Молекулы» №3, «Ядра» №3)
const REST_AT = /** @type {SpotAt} */ ({ x: 0, y: 0, scr: () => [G.W / 2, aboveShop() - 2, Math.min(140, G.W * .3)] });
// карточка текущего шага (hudTask): цель стоп-кадра, когда тело, о котором он, за экраном (REVIEW_FABLE_5, «Ядра» №6)
const TASK_AT = /** @type {SpotAt} */ ({ x: 0, y: 0, scr: () => G.taskBox || [G.W / 2, 120, 80] });
/** @typedef {{ o: SpotAt, txt: string, sub: string, r: number, k: string, of: Stage, ok: (() => boolean) | null, now: boolean, at: number, n: number, how?: boolean }} SpotItem */
// между паузами — не меньше SPOT_GAP с идущего мира: стоп-кадр ждёт, пока игрок поиграет после прошлой паузы (стоп-кадра, ленты,
// лора). Автор 05.12: «в частицах прерывания происходят чуть ли не каждые 3 секунды», урок 226; с урока 321 — на всех уровнях.
// Лента главы ждёт того же (Beat.held). Без ожидания — now: без этого кадра игрок не знает, что делать, или он сам нажал кнопку
const SPOT_GAP = 8;
// карточка стоп-кадра: мир затемнён и стоит, пятно на цели, заголовок, объяснение, стрелка и ✕
/** @param {{ o: SpotAt | null, txt: string, sub: string, r: number, t: number, hot: boolean, xb: [number, number, number] | null }} S */
function spotCard(S) {
    if (!S.o) return;
    const pt = Spot.at(S.o) || [G.W / 2, G.H / 2, 0]; // цель ушла с экрана — пятно посреди: кнопка ✕ всё равно видна
    const [x, y, Re] = pt, a = smooth(0, .25, S.t), R = Math.max(34, Re || Math.min(S.r * cam.z, Math.min(G.W, G.H) * .32)); // мировое пятно — не больше трети экрана (³¹P было 468 px на 800×600, урок 127)
    // объяснение — с переносом по ширине экрана (на телефоне длинная строка уходила за край, REVIEW_NEON_4 «Атомы» №9);
    // строк больше одной — блок текста выше
    const wrap = (/** @type {number} */ w) => symText(S.sub).split('\n').flatMap(s => s ? wrapText(s, 15, 700, w) : ['']);
    let L = wrap(Math.min(G.W - 24, 620)), ex = 19 * (L.length - 1);
    // темнота вокруг, светлое пятно на цели
    ctx.save(); ctx.globalAlpha = .55 * a; ctx.fillStyle = '#04060d';
    ctx.beginPath(); ctx.rect(0, 0, G.W, G.H); ctx.arc(x, y, R + 10, 0, TAU, true); ctx.fill('evenodd'); ctx.restore();
    const p = (S.t * 1.6) % 1;
    ring(x, y, R + 4 * Math.sin(S.t * 6), SPOT_C, .9 * a, 2.5);
    ring(x, y, R + 30 * p, SPOT_C, .5 * a * (1 - p), 2);
    if (S.o.anim) { ctx.save(); ctx.globalAlpha = a; S.o.anim(S.t, x, y, R); ctx.restore(); }
    // строка — над целью (у верха экрана — под ней), стрелка от строки к цели «кивает»
    // не под панелью задания: сверху места нет — строка под целью
    const lo = Math.max(60, G.T - (G.taskAt ?? -9) < .3 ? G.taskY + 30 : 0), bot = Math.min(G.H - 65, aboveShop()) - 20, hi = bot - 15 - ex; // последняя строка (и «дальше» под ней) — над лавкой (на телефоне уходила под неё)
    const up = y > G.H * .35 && !(y - R - 96 - ex < lo && y + R + 96 <= hi), bob = 6 * Math.sin(S.t * 7);
    // строка не уходит за край: середина — не ближе к краю, чем половина самой широкой строки (было 160 px — длинная уходила)
    ctx.font = '800 22px system-ui,sans-serif'; let hw = ctx.measureText(S.txt).width / 2; ctx.font = '700 15px system-ui,sans-serif';
    for (const s of L) hw = Math.max(hw, ctx.measureText(s).width / 2); hw = Math.min(G.W / 2, hw + 14);
    let ty = clamp(up ? y - R - 96 - ex : y + R + 96, lo, hi), tx = clamp(x, hw, G.W - hw);
    let ax0 = tx, ay0 = up ? ty + 30 + ex : ty - 30, ax1 = x, ay1 = up ? y - R - 10 - bob : y + R + 10 + bob;
    // пятно большое, а экран низкий: над и под ним места нет — строка сбоку, стрелка вбок (а не сквозь текст);
    // и сбоку нет — строка у дальнего края экрана, без стрелки (пятно видно и так)
    if (up ? ay0 > ay1 - 20 : ay0 < ay1 + 20) {
      const right = x < G.W / 2, room = right ? G.W - (x + R) : x - R;
      if (room >= 370) { L = wrap(290); ex = 19 * (L.length - 1); } // сбоку — колонка по ширине места
      ty = clamp(y - ex / 2, lo, bot - 15 - ex);
      if (room >= 370) { tx = right ? x + R + 70 + 150 : x - R - 70 - 150; ax0 = right ? tx - 160 : tx + 160; ay0 = ty + ex / 2; ax1 = right ? x + R + 12 + bob : x - R - 12 - bob; ay1 = y; }
      else { ty = y > G.H / 2 ? lo : hi; ax0 = ax1; ay0 = ay1; }
    }
    if (Math.hypot(ax1 - ax0, ay1 - ay0) > 20) {
      const an = Math.atan2(ay1 - ay0, ax1 - ax0);
      line(ax0, ay0, ax1, ay1, SPOT_C, a, 3.5);
      ctx.fillStyle = rgb(SPOT_C, a); ctx.beginPath(); ctx.moveTo(ax1, ay1);
      ctx.lineTo(ax1 - Math.cos(an - .45) * 16, ay1 - Math.sin(an - .45) * 16); ctx.lineTo(ax1 - Math.cos(an + .45) * 16, ay1 - Math.sin(an + .45) * 16); ctx.fill();
    }
    labelR(S.txt, tx, ty - 9, 22, [255, 255, 255], a, 800); // заголовок тоже через labelR: ⚡ нарисованная, на iPhone эмодзи в холсте пропадал (урок 216)
    L.forEach((s, i) => labelR(s, tx, ty + 15 + 19 * i, 15, SPOT_C, a, 700));
    // строка велит действие — значки мыши слева от заголовка, а нет места — над ним (автор 04.12, урок 185)
    const gs = S.o.ng ? [] : gestOf(S.txt + ' ' + S.sub);
    if (gs.length) {
      ctx.font = '800 22px system-ui,sans-serif'; const h2 = ctx.measureText(S.txt).width / 2, gw = gestW(gs, 40), gx = tx - h2 - 12 - gw / 2;
      gestRow(gs, gx - gw / 2 >= 4 ? gx : tx, gx - gw / 2 >= 4 ? ty - 9 : ty - 52, 40, a * (.85 + .15 * Math.sin(S.t * 6)));
    }
    // ждёт игрока: закрыть — только кнопкой ✕ у заголовка (появляется, когда снять уже можно)
    const xr = 18, xx = clamp(tx + hw + 6, xr + 6, G.W - xr - 6), xy = clamp(ty - 14, xr + 6, G.H - xr - 6), xa = smooth(.4, .7, S.t);
    S.xb = xa > .5 ? [xx, xy, xr] : null;
    const hot = S.hot && !!S.xb, xc = hot ? [4, 6, 13] : SPOT_C; // под мышью — кнопка заливается золотом, крестик тёмный
    ctx.save(); ctx.globalAlpha = xa; ctx.fillStyle = hot ? rgb(SPOT_C, 1) : '#04060de6'; ctx.beginPath(); ctx.arc(xx, xy, xr, 0, TAU); ctx.fill(); ctx.restore();
    ring(xx, xy, xr, SPOT_C, xa, 2);
    line(xx - 6, xy - 6, xx + 6, xy + 6, xc, xa, 2.5); line(xx + 6, xy - 6, xx - 6, xy + 6, xc, xa, 2.5);
}
const Spot = {
  on: false, t: 0,
  /** @type {SpotAt | null} */ o: null,
  txt: '', sub: '', r: 0,
  /** @type {SpotItem[]} */ q: [],
  /** @type {SpotItem | null} */ cur: null,
  /** с идущего мира после прошлой паузы (main.js обнуляет, пока время стоит) */ gap: 99,
  /** @param {SpotAt} o — цель в мире или элемент страницы ({ x: 0, y: 0, sel }) @param {string} txt @param {string} sub @param {number} [r] радиус пятна в мире (0 — обычное) @param {(() => boolean) | null} [ok] ещё нужен? @param {boolean} [now] без SPOT_GAP */
  show(o, txt, sub, r = 0, ok = null, now = false) {
    const k = this.key(txt);
    if (Known.has(k) || Known.has(learntK(k)) || (this.on && this.txt === txt)) return;
    // уже ждёт: цель и слова — последние. Перерыв длится секунды, прежняя цель за них уходит из кадра (урок 321). n — сколько кадров
    // подряд его просят: уровень спрашивает каждый кадр, пока повод есть; перестал — повода нет, и кадр из очереди уходит (pump)
    const s = this.q.find(s => s.k === k);
    if (s) { s.o = o; s.sub = sub; s.r = r; s.ok = ok; s.now = s.now || now; if (G.T > s.at) s.n = G.T - s.at < .1 ? s.n + 1 : 0; s.at = G.T; return; }
    this.q.push({ o, txt, sub, r, k, of: G.stage, ok, now, at: G.T, n: 0 });
    this.pump();
  },
  // кадр уже показан (или усвоен) — вместо своего флага уровня: «?» возвращает и его (урок 127)
  /** @param {string} txt */
  had(txt) { const k = this.key(txt); return Known.has(k) || Known.has(learntK(k)); },
  /** ключ кадра в памяти: числа — «#» @param {string} txt */
  key(txt) { return 'spot:' + txt.replace(/\d+/g, '#'); },
  // кадр с calm ждёт спокойного момента: у главы свой игровой фокус, понятие «по случаю» ему не мешает — показ между главами
  // (автор 04.12: «в каждой главе есть игровой фокус и его нельзя терять, нельзя игроку мешать», урок 192). Уровень без calm() — сразу
  calmOk() { const S = /** @type {any} */ (G.stage); return !S || !S.calm || S.calm(); },
  // прошёл ли SPOT_GAP идущего мира после прошлой паузы
  gapOk() { return this.gap >= SPOT_GAP; },
  // понятию без now сейчас не место: не прошёл перерыв, вот-вот встанет лента главы или экран вызова, идёт вызов (урок 321)
  waits() { const S = /** @type {any} */ (G.stage); return !this.gapOk() || Beat.tapeSoon || !!(S && S.exRun); },
  // можно ли сейчас остановить мир: ни ленты, ни зажатия, ни тела в рогатке, ни перехода; уровень не против
  free() {
    const S = /** @type {any} */ (G.stage);
    return G.started && !G.paused && !G.ended && !G.prev && !Cine.on && !mouse.down && !(S.sl && S.sl.held) && (!S.spotOk || S.spotOk());
  },
  pump() {
    if (this.on && this.cur && this.cur.of !== G.stage) this.end(); // кадр ушедшего уровня не держит новый (урок 189)
    if (this.on) return;
    for (const s of this.q) for (let n = 0; s.o.dead && s.o.into && n < 8; n++) s.o = s.o.into; // цель поглощена — кадр на поглотившем (урок 127)
    this.q = this.q.filter(s => s.of === G.stage && !s.o.dead && !Known.has(s.k) && (!s.ok || s.ok()) && !(s.n > 3 && G.T - s.at > .5));
    const i = this.free() ? this.q.findIndex(s => this.seen(s.o) && (!s.o.calm || this.calmOk()) && (s.now || !this.waits())) : -1; if (i < 0) return; // цель ещё не на экране — ждёт, следующие идут
    const s = this.q.splice(i, 1)[0]; Known.add(s.k); this.cur = s; G.taught.push(learntK(s.k)); // усвоено — когда сделан шаг, на котором показан
    this.on = true; this.t = 0; this.o = s.o; this.txt = s.txt; this.sub = s.sub; this.r = s.r; byId('card').style.opacity = '0'; this.dim(true); // карточка открытия поверх холста — не мешает
  },
  /** время стоит, пока true @param {number} dt */
  tick(dt) {
    if (!this.on) { if (!G.paused) this.gap += dt; this.pump(); return this.on; }
    if (this.cur && this.cur.of !== G.stage) { this.end(); this.pump(); return this.on; } // кадр ушедшего уровня не держит новый (урок 189)
    if (Cine.on && this.cur) { const s = this.cur; Known.forget(s.k); s.now = true; this.q.unshift(s); this.on = false; this.o = this.cur = null; this.dim(false); return false; } // лента поверх — покажется после неё
    if (this.cur && this.cur.ok && !this.cur.ok()) { this.end(); return false; } // уже не нужно (сделал то, о чём он: нажал кнопку закона)
    this.t += dt; // без срока: снимает только игрок (skip)
    return this.on;
  },
  skip() { if (this.on && this.t > .5) this.end(); },
  /** @type {[number, number, number] | null} кнопка ✕ на экране: x, y, радиус */ xb: null,
  /** мышь над ✕ (ховер, как у кнопки ✕ ленты-паузы) */ hot: false,
  /** нажатие в кнопку ✕ (с запасом под палец) @param {number} x @param {number} y */
  hitX(x, y) { const b = this.xb; return !!b && Math.hypot(x - b[0], y - b[1]) < b[2] + 12; },
  end() { if (!this.on) return; this.hot = false; Tel.ev('spot', { k: this.txt, held: telR(this.t) }); this.on = false; this.o = this.cur = null; G.slowT = Math.max(G.slowT || 0, 1); this.dim(false); },
  // панели страницы (законы, лавка, кодекс, шкала уровней) лежат поверх холста: на стоп-кадре приглушены, кроме цели
  // (29.11, живая проверка: текст стоп-кадра уходил под «Законы Вселенной» и не читался)
  /** @param {boolean} on */
  dim(on) {
    document.body.classList.toggle('spotting', on); document.body.classList.toggle('spotlock', on); // spotlock — кнопки не жмутся (урок 273)
    for (const el of document.querySelectorAll('.spot-tgt')) el.classList.remove('spot-tgt');
    const sel = on && this.o && this.o.sel; if (sel) for (const q of sel.split(',')) { const el = document.querySelector(q.trim()); if (el) el.classList.add('spot-tgt'); }
  },
  clear() { const s = G.slowT; this.q = []; this.end(); G.slowT = s; }, // сброс без игрока — без замедления после кадра (урок 189)
  // цель видна: элемент страницы — на экране; точка мира — в кадре (иначе пятно светило за краем, а затемнение — на всё;
  // REVIEW_NEON_6 тема А, урок 127). Экранные (scr) — всегда
  /** @param {SpotAt} o */
  seen(o) {
    const p = this.at(o); if (!p) return false;
    if (o.scr || o.sel) return true;
    const m = 8; return p[0] > m && p[0] < G.W - m && p[1] > m && p[1] < G.H - m;
  },
  /** где цель на экране: [x, y, радиус пятна в px] или null (элемента нет на экране) @param {SpotAt} o @returns {[number, number, number] | null} */
  at(o) {
    if (o.scr) return o.scr();
    if (!o.sel) { const [x, y] = W2S(o.x, o.y); return [x, y, 0]; }
    for (const q of o.sel.split(',')) { // несколько через запятую — первый видимый (кодекс: панель на ПК, кнопка ⚛ на телефоне)
      const el = document.querySelector(q.trim()), r = el && el.getBoundingClientRect();
      if (!r || !r.width) continue;
      // широкая (кнопка лавки) — пятно на правой части, где «Сформировать закон · N ✦», размером с высоту
      if (r.width > 2.5 * r.height) return [Math.min(r.right, G.W - 8) - Math.min(100, r.width / 4), r.top + r.height / 2, r.height * .75 + 6];
      return [r.left + r.width / 2, r.top + r.height / 2, Math.hypot(r.width, r.height) / 2 + 6];
    }
    return null;
  },
  draw() {
    if (!this.on || !this.o || Cine.on) { this.xb = null; return; }
    spotCard(this);
  },
};

// ---------- полоса подсказки (автор 24.12: «очень мешают подсказки во всех уровнях когда они возле детектора и заслоняют
// игру», урок 325) ----------
// Одно место на всех уровнях: внизу экрана, над лавкой и строкой состояния. В полосе одна подсказка за раз: живая карточка (Note),
// потом надпись (Capts), потом строка «как» (tipLine). Предмет, о котором она, отмечен кольцом (laneMark), текста у него нет.
const LANE_PX = 15, LANE_W = 640, LANE_C = /** @type {RGB} */ ([255, 210, 122]);
/** где полоса: середина, ширина строки и низ. Панели страницы на той же высоте её сдвигают или поднимают @returns {{ L: number, R: number, b: number }} */
function laneRoom() {
  const S = /** @type {any} */ (G.stage), vis = { law: LawPop.on, card: cardT > 0, controls: true, uni: true };
  let L = 8, R = G.W - 8 - (isTouch() ? 84 : 0), b = Math.min(aboveShop() - (pointEl ? 42 : 18), S.laneB || 1e9); // над кнопкой лавки качается стрелка (pointAt)
  for (const [id, on] of Object.entries(vis)) {
    const el = byId(id); if (!on || el.style.display === 'none') continue;
    const r = el.getBoundingClientRect(), m = r.left + r.width / 2; if (!r.width || r.bottom < b - 90 || r.top > b) continue;
    if (m < G.W * .45 && R - r.right - 8 >= 380) L = Math.max(L, r.right + 8);
    else if (m > G.W * .55 && r.left - 8 - L >= 380) R = Math.min(R, r.left - 8);
    else b = Math.min(b, r.top - 8);
  }
  if (G.T - tagAt < .1) b = Math.min(b, tagTop - 8); // над ярлыком кнопки (телефон)
  return { L, R, b };
}
/** строка в полосе; close — место под ✕, вернёт его точку; g — какой жест показать (hintIcons), без него — по словам строки
 * @param {string} head @param {string} txt @param {RGB} c @param {number} a @param {boolean} [close] @param {string} [g] @param {boolean} [hot] @returns {[number, number, number] | null} */
function laneDraw(head, txt, c, a, close = false, g = '', hot = undefined) {
  G.laneAt = G.T; // полоса занята в этом кадре: соседние строки уровня уступают место
  const { L, R, b } = laneRoom(), px = LANE_PX, lh = px + 5, t = symText(tr(txt)).replace(/\n/g, ' '), gk = g && g !== 'shop' && !isTouch(), gs = gk ? [] : gestOf(tr(head) + ' ' + t), gw = gk ? (g === 'holdrel' ? 76 : 40) : gs.length ? gestW(gs, 30) + 12 : 0, xw = close ? 38 : 0;
  const mw = Math.min(LANE_W, R - L) - 28 - gw - xw, T = wrapText(t, px, 700, mw); // отступы, значки мыши и ✕ — внутри полосы
  ctx.font = `700 ${px}px system-ui,sans-serif`; let w = Math.max(...T.map(s => ctx.measureText(s).width));
  if (head) { ctx.font = `800 ${px + 2}px system-ui,sans-serif`; w = Math.max(w, ctx.measureText(tr(head)).width); }
  w = Math.min(w, mw) + 28 + gw + xw;
  const h = lh * T.length + (head ? lh + 4 : 0) + 16, x = clamp(G.W / 2, L + w / 2, R - w / 2), y = b - h, tx = x + (gw - xw) / 2;
  ctx.save(); ctx.globalAlpha = .88 * a; ctx.fillStyle = '#04060d'; ctx.strokeStyle = rgb(LANE_C, .4); ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, h, 10); ctx.fill(); ctx.stroke(); ctx.restore();
  let ty = y + 8 + lh / 2;
  if (head) { labelR(head, tx, ty, px + 2, [255, 255, 255], a, 800); ty += lh + 4; }
  T.forEach((s, i) => labelR(s, tx, ty + lh * i, px, c, a, 700));
  if (g) hintIcons(g, x - w / 2 + 14 + (gw - 12) / 2, y + h / 2 + 30, hot, 30);
  if (gs.length) gestRow(gs, x - w / 2 + 14 + (gw - 12) / 2, y + h / 2, 30, a);
  ctx.globalAlpha = 1;
  return close ? [x + w / 2 - 20, y + h / 2, 14] : null;
}
/** шаг сделан — подсказки о нём уходят (автор 24.12, урок 325) */
function hintCut() { Note.cut(); const S = /** @type {any} */ (G.stage); if (S.capCut && S.capts) S.capCut(); }
/** занята ли полоса (строка «как» ждёт) */
function laneBusy() { const S = /** @type {any} */ (G.stage); return Note.on || !!(S.capShown && S.capShown()); }
/** отметка предмета, о котором подсказка: рамка у кнопки, кольцо у тела; у своего тела и у точки экрана отметки нет
 * @param {any} o @param {number} t @param {number} a */
function laneMark(o, t, a) {
  const S = /** @type {any} */ (G.stage), k = a * (t < 4 ? .95 : .5), p = 4 * Math.sin(G.T * 5);
  if (o.box) { const b = o.box, q = 5 + p / 2; ctx.strokeStyle = rgb(LANE_C, k); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(b[0] - q, b[1] - q, b[2] + 2 * q, b[3] + 2 * q, 12); ctx.stroke(); return; }
  if (o.sel) {
    const el = document.querySelector(o.sel), r = el && el.getBoundingClientRect(); if (!r || !r.width) return;
    ctx.strokeStyle = rgb(LANE_C, k); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(r.left - 7 - p / 2, r.top - 7 - p / 2, r.width + 14 + p, r.height + 14 + p, 12); ctx.stroke(); return;
  }
  if (o.scr) { const q = o.scr(); if (q[2] > 0 && q[2] <= 80) ring(q[0], q[1], q[2] + p / 2, LANE_C, k * .8, 2); return; }
  if (o === S.me || (S.key === 'particles' && Math.hypot(o.x - P.x, o.y - P.y) < .05)) return;
  const [x, y] = W2S(o.x, o.y), R = Math.max(18, (o.r || o.rad || .6) * cam.z + 8) + p; if (x < -R || y < -R || x > G.W + R || y > G.H + R) return;
  ring(x, y, R, LANE_C, k, 2.5);
}

// ---------- живая карточка: понятие без паузы (автор 07.12 об «Адронах»: «почти полностью убери паузы … там же некуда
// спешить, можно просто ставить там крестики и/или закрывать позднее если уже неактуально», урок 289) ----------
// Мир идёт, карточка стоит в полосе подсказки. Закрывает ✕, ok() стал false, цель исчезла, шаг сделан, уровень сменился или прошло
// NOTE_MAX с. Следующая в очереди сменяет нынешнюю, когда та провисела NOTE_MIN с. Повод прошёл, а очередь не дошла за NOTE_WAIT с —
// карточка не встаёт: про сделанное не рассказывают (автор 24.12: «показали пентакварк, а он уже давно сделан», урок 325); понятие не
// усвоено и покажется в другой раз. Ключ памяти — как у Spot: Spot.had() видит и её.
// Два класса (автор 26.12: «пока я её читал, её закрыла подсказка про гиперон. Я думаю, есть класс подсказок, которые помогают
// игроку»): how — «как играть»: держится до ✕, дела или NOTE_MAX с, другая её не сменяет, и встаёт она раньше прочих; show — «что это
// такое»: уступает место через NOTE_MIN с, как раньше, а не дождалась — покажется в другой раз.
const NOTE_MIN = 5, NOTE_MAX = 14, NOTE_WAIT = 5;
const Note = {
  on: false, t: 0,
  /** @type {SpotAt | null} */ o: null,
  txt: '', sub: '', r: 0,
  /** @type {SpotItem[]} */ q: [],
  /** @type {SpotItem | null} */ cur: null,
  /** @type {[number, number, number] | null} */ xb: null,
  hot: false,
  /** подсказка «как играть»: её не сменит справочная @param {SpotAt} o @param {string} txt @param {string} sub @param {number} [r] @param {(() => boolean) | null} [ok] */
  how(o, txt, sub, r = 0, ok = null) { this.show(o, txt, sub, r, ok, true); },
  /** @param {SpotAt} o @param {string} txt @param {string} sub @param {number} [r] @param {(() => boolean) | null} [ok] ещё нужна? @param {boolean} [how] */
  show(o, txt, sub, r = 0, ok = null, how = false) {
    const k = Spot.key(txt);
    if (Known.has(k) || Known.has(learntK(k)) || Spot.q.some(s => s.k === k)) return;
    const s = this.q.find(s => s.k === k); if (s) { s.o = o; s.sub = sub; s.r = r; s.ok = ok; s.at = G.T; return; } // повод ещё есть
    this.q.push({ o, txt, sub, r, k, of: G.stage, ok, now: true, at: G.T, n: 0, how });
    this.pump();
  },
  /** @param {SpotItem} s */
  live(s) { return s.of === G.stage && !s.o.dead && (!s.ok || s.ok()); },
  pump() {
    if (this.on && this.cur && (!this.live(this.cur) || this.t > NOTE_MAX)) this.end(); // уже неактуальна
    for (const s of this.q) for (let n = 0; s.o.dead && s.o.into && n < 8; n++) s.o = s.o.into;
    this.q = this.q.filter(s => this.live(s) && !Known.has(s.k) && (s.how || G.T - s.at < NOTE_WAIT));
    if (this.on && (this.t < NOTE_MIN || !this.q.length || this.cur && this.cur.how)) return;
    const S = /** @type {any} */ (G.stage);
    if (!G.started || G.paused || G.prev || Cine.on || Spot.on || (S && S.spotOk && !S.spotOk())) return;
    const h = this.q.findIndex(s => s.how && Spot.seen(s.o)), i = h >= 0 ? h : this.q.findIndex(s => Spot.seen(s.o)); if (i < 0) return;
    const s = this.q.splice(i, 1)[0]; Known.add(s.k); G.taught.push(learntK(s.k)); Tel.ev('note', { k: s.txt });
    this.cur = s; this.on = true; this.t = 0; this.o = s.o; this.txt = s.txt; this.sub = s.sub; this.r = s.r; this.hot = false;
  },
  /** мир идёт: только часы карточки @param {number} dt */
  tick(dt) { if (this.on && !Cine.on && !Spot.on && !G.paused) this.t += dt; this.pump(); },
  /** нажатие в ✕ (с запасом под палец) @param {number} x @param {number} y */
  hitX(x, y) { const b = this.xb; return this.on && !!b && Math.hypot(x - b[0], y - b[1]) < b[2] + 12; },
  /** шаг сделан: карточка про него доживает секунду, ждущие в очереди уходят */
  cut() { this.q = this.q.filter(s => s.how || G.T - s.at < .5); if (this.on && !(this.cur && this.cur.how)) this.t = Math.max(this.t, Math.min(NOTE_MAX - 1, this.t + NOTE_MAX - NOTE_MIN)); },
  end() { if (!this.on) return; Tel.ev('note', { k: this.txt, held: telR(this.t) }); this.on = false; this.o = this.cur = null; this.xb = null; this.hot = false; },
  clear() { this.q = []; this.end(); },
  draw() {
    if (!this.on || !this.o || Cine.stop || Spot.on) { this.xb = null; return; }
    const a = clamp(Math.min(this.t * 5, NOTE_MAX - this.t), 0, 1), b = laneDraw(this.txt, this.sub, LANE_C, a, true); laneMark(this.o, this.t, a);
    this.xb = this.t > .4 ? b : null; if (!b) return;
    const [x, y, r] = b, c = /** @type {RGB} */ (this.hot ? [4, 6, 13] : LANE_C); // ✕: под мышью заливается золотом
    if (this.hot) { ctx.fillStyle = rgb(LANE_C, a); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
    ring(x, y, r, LANE_C, a, 1.5); line(x - 5, y - 5, x + 5, y + 5, c, a, 2.2); line(x + 5, y - 5, x - 5, y + 5, c, a, 2.2);
  },
};

// ---------- надпись без паузы: строка в полосе подсказки, игра идёт (урок 227 «Частицы»; общая с урока 286 — «Ядра») ----------
// Пауза — только новому понятию и опасности; повтор, неудача, отклик на сделанное — надпись. Уровень берёт `...Capts`,
// держит capts: [] и captAt: {} (в enter), зовёт tickCaps(dt) в update и drawCaptions() поверх мира. Видна одна: новая сменяет
// прежнюю; урок (once), который ещё не прочли, новая ждёт до CAP_READ с. Сменилась глава или сделан шаг — прежняя уходит (урок 325).
const CAP_T = 7, CAP_LONG = 11, CAP_CD = 10, CAP_READ = 3.5, CAP_C = /** @type {RGB} */ ([255, 225, 150]), CAP_BAD = /** @type {RGB} */ ([255, 175, 145]);
const Capts = {
  /** надписи на экране (уровень заводит свой массив в enter) @type {Capt[]} */ capts: [], /** когда строка была в последний раз @type {Record<string, number>} */ captAt: {},
  // надпись без паузы у цели (точка мира, живой предмет или scr — точка экрана); once — раз за жизнь имени (ключ памяти)
  /** @param {{ x: number, y: number, r?: number, dead?: boolean, scr?: () => number[] }} o @param {string} txt @param {RGB} [c] @param {string} [once] */
  // life — сколько живёт (по умолчанию CAP_T), keep — живёт, пока условие верно (урок 230)
  /** @param {Capt['o']} o @param {string} txt @param {RGB} [c] @param {string} [once] @param {number} [life] */
  caption(o, txt, c = CAP_C, once = '', life = CAP_T) {
    if (once && Known.has('note:' + once)) return false;
    const at = /** @type {Record<string, number>} */ (this.captAt);
    if (G.T - (at[txt] ?? -99) < CAP_CD && G.T >= (at[txt] ?? -99)) return false;
    at[txt] = G.T; if (once) Known.add('note:' + once);
    this.capts = this.capts.filter(q => q.txt !== txt);
    const was = this.capts.filter(q => !q.keep).pop(), hold = was && was.once && c !== CAP_BAD ? Math.max(0, CAP_READ - was.t) : 0;
    this.capts.push({ o, txt, c, t: -hold, L: life, once: !!once }); this.capFit();
    return true;
  },
  // надпись висит, пока keep() верно (автор 05.12, урок 230: «пусть подсказка висит пока игрок не купит свет»); зовут каждый кадр
  /** @param {Capt['o']} o @param {string} txt @param {() => boolean} keep @param {RGB} [c] */
  pin(o, txt, keep, c = CAP_C) {
    if (!keep() || this.capts.some(q => q.txt === txt)) return;
    this.capts.push({ o, txt, c, t: 0, L: Infinity, keep }); this.capFit();
  },
  // не больше двух: уходит старая, а висящая (pin) — последней
  capFit() { while (this.capts.length > 2) { const i = this.capts.findIndex(q => !q.keep); this.capts.splice(i < 0 ? 0 : i, 1); } },
  // точка у элемента страницы (кнопка, панель): над ним; элемента нет — посреди верха
  /** @param {string} sel */
  elAt(sel) { return { x: 0, y: 0, sel, scr: () => { const el = document.querySelector(sel), r = el && el.getBoundingClientRect(); return r && r.width ? [r.left + r.width / 2, r.top, 0] : [G.W / 2, G.H * .3, 0]; } }; },
  // надпись у элемента страницы (кнопка, панель)
  /** @param {string} sel @param {string} txt @param {RGB} [c] @param {string} [once] */
  captionEl(sel, txt, c = CAP_C, once = '', life = CAP_T) { return this.caption(this.elAt(sel), txt, c, once, life); },
  /** какая надпись в полосе: новая из прошедших, без неё — висящая (pin) */
  capShown() { const L = [...this.capts].reverse(); return L.find(q => !q.keep && q.t >= 0) || L.find(q => q.keep && !q.o.near) || null; },
  /** шаг сделан: надпись о нём доживает секунду */
  capCut() { for (const q of this.capts) if (!q.keep) q.L = Math.min(q.L ?? CAP_T, Math.max(CAP_READ, q.t + 1)); },
  /** @param {number} dt */
  tickCaps(dt) {
    const S = /** @type {any} */ (this); if (S.capCh !== S.chap) { S.capCh = S.chap; this.capCut(); } // новая глава — прежние слова уходят
    for (const q of this.capts) q.t += dt;
    const top = [...this.capts].reverse().find(q => !q.keep && q.t >= 0);
    this.capts = this.capts.filter(q => q.t < (q.L ?? CAP_T) && !q.o.dead && (q.keep ? q.keep() : q.t < 0 || q === top));
  },
  drawCaptions() {
    if (Note.on || Cine.stop || Spot.on) return;
    const q = this.capShown();
    if (q) { const a = clamp(Math.min(q.t * 5, ((q.L ?? CAP_T) - q.t) * 1.5), 0, 1); laneDraw('', q.txt, q.c, a); laneMark(q.o, q.t, a); }
    for (const q of this.capts) if (q.o.near) nearTag(q.o, q.txt, clamp(q.t * 3, 0, 1)); // у кнопки на краю экрана: висит, пока её не нажмут
    ctx.globalAlpha = 1;
  },
};
let tagTop = 0, tagAt = -9; // верх ярлыка сбоку от кнопки и когда он рисовался: полоса встаёт над ним
/** короткая плашка у кнопки или панели на краю экрана (кодекс), полосу не занимает @param {any} o @param {string} txt @param {number} a */
function nearTag(o, txt, a) {
  if (cardT > 0) return; // под кодексом стоит карточка открытия
  const [x, y] = o.scr(), t = tr(txt), gs = gestOf(t), gw = gs.length ? gestW(gs, 22) + 6 : 0; ctx.font = '700 13px system-ui,sans-serif';
  // телефон: кнопки стоят столбцом, ярлык — сбоку от своей, иначе он лежит на соседней
  const el = isTouch() && o.sel ? document.querySelector(o.sel) : null, r = el && el.getBoundingClientRect(), side = !!r && r.width > 0 && r.left > G.W / 2;
  const w = ctx.measureText(t).width + gw + 20, bx = side ? r.left - 18 - w / 2 : clamp(x, w / 2 + 8, G.W - w / 2 - 8), ty = side ? r.top + r.height / 2 - 13 : y + 8;
  if (side) { tagTop = ty; tagAt = G.T; }
  ctx.save(); ctx.globalAlpha = .9 * a; ctx.fillStyle = '#04060d'; ctx.strokeStyle = rgb(LANE_C, .7); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(bx - w / 2, ty, w, 26, 8); ctx.fill(); ctx.stroke(); ctx.restore();
  if (gw) gestRow(gs, bx - w / 2 + 10 + (gw - 6) / 2, ty + 13, 22, a);
  label(t, bx + gw / 2, ty + 13, 13, CAP_C, a, 700); laneMark(o, 0, a);
}

// ---------- Пауза после успеха (просьба автора 01.12, урок 96) ----------
// «Собрал свет — и сразу пауза „ты всё собрал!“, а игрок ещё не осознал»: сделал шаг — мир живёт ещё BEAT_T с, игрок
// видит, что сделали его руки, и только потом лента главы или стоп-кадр-реакция. Время мировое (G.T): под паузой, в меню,
// под лентой и стоп-кадром оно стоит. Отложенное — про свой уровень: сменился уровень — снимается.
// Не откладываются стоп-кадры понятия в миг его появления (правило «новое понятие — пауза»): за 3 с оно уходит из кадра.
const BEAT_T = 3.5;
const Beat = {
  /** @type {{ at: number, fn: () => void, of: Stage }[]} */ q: [],
  /** @type {Record<string, number>} */ since: {}, /** когда лента главы ждала в последний раз (G.T) и сколько секунд ей осталось */ tape: -9, tapeIn: 0,
  /** @type {Stage | null} */ of: null,
  /** событие: показать через t с мирового времени @param {() => void} fn @param {number} [t] */
  after(fn, t = BEAT_T) { this.q.push({ at: G.T + t, fn, of: G.stage }); },
  /** условие (опрос каждый кадр): true один раз, когда оно держится t с подряд. Лента главы ('chap', t > 0 — не первая на уровне)
   * — ещё и не раньше SPOT_GAP после прошлой паузы (урок 321) @param {string} k @param {boolean} on @param {number} [t] */
  held(k, on, t = BEAT_T) {
    if (this.of !== G.stage) { this.since = {}; this.of = G.stage; }
    if (!on) { delete this.since[k]; return false; }
    if (!(k in this.since)) this.since[k] = G.T;
    const left = t - (G.T - this.since[k]); if (k === 'chap') { this.tape = G.T; this.tapeIn = left; }
    if (left > 0 || (k === 'chap' && t > 0 && !Spot.gapOk())) return false;
    delete this.since[k]; return true;
  },
  /** лента главы встанет раньше, чем через SPOT_GAP: понятие подождёт, иначе оно встало бы вплотную перед ней (урок 321) */
  get tapeSoon() { return G.T >= this.tape && G.T - this.tape < .25 && this.tapeIn < SPOT_GAP; },
  /** реакция на успех ещё ждёт — стоп-кадры понятий не встают перед ней */
  get busy() { return this.q.some(b => b.of === G.stage) || (this.of === G.stage && Object.keys(this.since).length > 0); },
  // из update (мир идёт): подошедшее — показать по порядку
  tick() {
    if (!this.q.length) return;
    this.q = this.q.filter(b => b.of === G.stage);
    const due = this.q.filter(b => G.T >= b.at); if (!due.length) return;
    this.q = this.q.filter(b => G.T < b.at);
    for (const b of due) b.fn();
  },
  clear() { this.q = []; this.since = {}; },
};

// ---------- Вызов главы: общий поток (урок 193, общий для уровней с урока С1; без паузы — урок 325) ----------
// Автор 24.12: «все вызовы делаем не паузой, а некой плашкой с тем что начнет происходить плюс кнопка "Принять вызов" -- запускаем
// вызов только по нажатию». Поток одинаковый на всех уровнях (на экране «Вызов», в коде — проверка, exam):
// 1. глава сделана — похвала, мир живёт BEAT_T с (Exam.wait), карточка задания — «Задание выполнено» (Exam.free);
// 2. на месте карточки задания — плашка (Exam.offer): имя, что начнётся, рекорд, кнопка «Принять вызов». Мир идёт, срока нет; часы
//    уровня, если они есть, стоят (frozen, coolHold), иначе плашка торопила бы;
// 3. нажал — вызов сразу (Exam.go). Время и счёт — под карточкой задания (Exam.draw), а не у детектора: там идёт игра;
// 4. конец — на том же месте итог, EXD_T с без паузы (Exam.done, урок 230): набрал норму (need) — «Вызов пройден», ✦ и очки EXAM_PTS
//    (вдвое лучше нормы — вдвое больше), не набрал — «Вызов не пройден»: ни ✦, ни очков, ни очков за шаг, а уровень идёт дальше (урок 336),
//    следующая глава — через BEAT_T живого мира.
// Состояние — в уровне (ExamStage): exCh — глава-проверка, чья кнопка нажата, exRun — идущая проверка, exRes — итоги по ключам,
// exShow — экран итога, отложенный уровнем. Уровень отдаёт описание ExamSpec: что считается (hud, sum, pay) и как идёт (start,
// tick, over, T); дальше Exam.tick сам ведёт старт, конец, рекорд и экран итога.
// Нижний слой (wait, free, offer, ready, go, done, record, draw, hit) — для уровня, который ведёт проверки сам («Частицы», «Адроны», «Ядра»).
const EXD_T = 6; // сколько висит итог вызова (без паузы, урок 230)
const EXAM_PTS = 200; // очков за пройденный вызов: ровно норма — столько, вдвое лучше и дальше — вдвое больше (Exam.grade, урок 336)
const Exam = {
  /** плашка с кнопкой: чей вызов, его глава и когда уровень последний раз его ждал (G.T) @type {{ of: Stage, ch: number, n: string, at: number, t0: number } | null} */ ask: null,
  /** низ плашки времени и когда она рисовалась: сообщения встают под неё */ hudB: 0, hudAt: -9,
  /** полный срок вызова, который его не назвал: самый большой остаток */ tm: 0, tmAt: -9,
  /** не пройденные в этом забеге вызовы: «уровень:ключ» */ fails: { run: -1, s: /** @type {Set<string>} */ (new Set()) }, /** нажато «Пропустить»: чей вызов и его глава @type {{ of: Stage, ch: number } | null} */ skip: /** @type {{ of: Stage, ch: number } | null} */ (null),
  /** сколько живому миру ждать до ленты или плашки главы ch @param {ExamStage} _S @param {number} _ch */
  wait(_S, _ch) { return BEAT_T; },
  /** текущий шаг — проверка, а её плашки ещё нет: шаг «Задание выполнено» (урок 228)
   * @param {ExamStage} S @param {Step[]} L @returns {Step[]} */
  free(S, L) {
    const i = L.findIndex(s => !s.d), cur = L[i];
    if (cur && cur.ch && S.examCh(cur.ch) && S.chap < cur.ch) L[i] = { ...cur, t: 'Задание выполнено', h: undefined, hx: undefined, p: undefined, rx: undefined, items: undefined, wait: true };
    return L;
  },
  /** насколько хорош итог вызова: 0 — не пройден, 1 — ровно норма, 2 — вдвое лучше и выше. Норма need — сколько нужно набрать; low — итог в
   * секундах, меньше лучше, need — срок @param {number} s @param {number} [need] @param {boolean} [low] */
  grade(s, need = 1, low = false) { return !(s > 0) || (low ? s > need : s < need) ? 0 : clamp(low ? need / s : s / need, 1, 2); },
  /** вызов кончился: пройден — очки (их и возвращает), нет — записан как не пройденный, и шаг очков не даст @param {Stage} S @param {string} k @param {number} g grade */
  settle(S, k, g) {
    if (g > 0) { const p = Math.round(EXAM_PTS * g / 10) * 10; addScore(p); return p; }
    if (this.fails.run !== G.run) this.fails = { run: G.run, s: new Set() };
    this.fails.s.add(S.key + ':' + k); return 0;
  },
  /** вызов k уровня S в этом забеге не пройден @param {Stage} S @param {string} [k] */
  lost(S, k) { return !!k && this.fails.run === G.run && this.fails.s.has(S.key + ':' + k); },
  /** предложить вызов главы ch: плашка на месте карточки задания; need — норма, skip — подпись второй кнопки (вызов по желанию)
   * @param {number} ch @param {{ n: string, line: string, pic?: string, hd?: string, go?: string, need?: number, skip?: string }} C @param {string} key ключ рекорда ('' — без) */
  offer(ch, C, key) {
    this.ask = { of: G.stage, ch, n: C.n, at: G.T, t0: G.T };
    const el = byId('chal'); el.innerHTML = examHtml(C, key); Sfx.play('fresh');
    if (!el.onclick) el.onclick = e => { const b = /** @type {HTMLElement} */ (e.target).closest('button'); if (b) { if (b.classList.contains('sk')) this.pass(); else this.accept(); } };
  },
  /** можно ли начинать вызов главы ch: ни ленты, ни стоп-кадра, кнопка нажата. Уровень спрашивает каждый кадр, пока вызов его очередной:
   * перестал — плашка уходит (звезда сгорела, шаг снова другой) @param {number} ch */
  ready(ch) {
    if (Cine.on || Spot.on) return false;
    const A = this.ask; if (!A || A.of !== G.stage || A.ch !== ch) return true;
    A.at = G.T; return false;
  },
  /** плашка на экране @returns {boolean} */
  get asking() { const A = this.ask; return !!A && A.of === G.stage && G.T - A.at < .3 && !G.prev && !G.ended; },
  /** «Принять вызов» */
  accept() { const A = this.ask; if (!A) return; Tel.ev('cine', { k: A.n, held: telR(G.T - A.t0) }); this.ask = null; this.tickAsk(); },
  /** «Пропустить» — у вызова по желанию (C.skip): итог 0, уровень идёт дальше */
  pass() { const A = this.ask; if (!A) return; Tel.ev('cine', { k: A.n + ' skip', held: telR(G.T - A.t0) }); this.skip = { of: A.of, ch: A.ch }; this.ask = null; this.tickAsk(); },
  // плашка — элемент страницы на месте карточки задания; карточка под ней не рисуется (hudTask)
  tickAsk() {
    const el = byId('chal'), on = this.asking; if (on === (el.style.display === 'block')) return;
    el.style.display = on ? 'block' : 'none'; el.classList.remove('in'); if (on) { void el.offsetWidth; el.classList.add('in'); }
  },
  /** кнопка нажата — проверке стартовать @param {ExamStage} S @param {number} ch */
  go(S, ch) {
    if (!this.ready(ch)) return false;
    S.exCh = ch; return true;
  },
  /** итог вызова: на месте карточки задания, EXD_T с без паузы. ok — пройден; pay и pts — сколько ✦ и очков дал; need — норма, которой не хватило
   * @param {ExamStage} S @param {string} name @param {string} main @param {string} rec @param {{ ok?: boolean, pay?: number, pts?: number, need?: number }} [r] */
  done(S, name, main, rec, { ok = true, pay = 0, pts = 0, need = 0 } = {}) {
    S.exCh = 0;
    // лента без паузы: «Проверка пройдена — давай не будем делать это паузой» (автор 05.12, урок 230)
    const gain = [pay > 0 ? `+${pay} ✦` : '', pts > 0 ? `+${pts} очков` : ''].filter(Boolean).join(' · ');
    Cine.show(`<div class="exam exd${ok ? '' : ' no'}"><div class="exk">${ok ? 'Вызов пройден' : 'Вызов не пройден'}</div><div class="cn">${name}</div><div class="cp">${symHtml(main)}</div>` +
      (ok ? gain && `<div class="exg">${gain}</div>` : need > 1 ? `<div class="exg">цель была ${need}</div>` : '') + (rec ? `<div class="exr">${rec}</div>` : '') + '</div>', EXD_T, 0, true);
  },
  /** рекорд проверки — в таблицу браузера (LB); строка для экрана итога; low — меньше лучше (урок 248)
   * @param {string} key @param {number} s @param {boolean} [cheated] @param {boolean} [low] */
  record(key, s, cheated = false, low = false) {
    const best = LB.best(key), rec = !cheated && s > 0 && LB.add(key, { n: LB.name(), s, t: null, d: Date.now() }, low).place === 0;
    // без очков и без прошлого рекорда строки нет: «рекорд: 0» — не рекорд (урок 213)
    return { rec, best, line: rec ? (best ? `новый рекорд, было ${best.s}` : 'твой первый рекорд') : best ? `рекорд: ${best.s}` : s > 0 ? `рекорд: ${s}` : '' };
  },
  /** плашка идущей проверки: время и счёт под карточкой задания, одинаково на всех уровнях (автор 24.12: у детектора она заслоняла игру)
   * @param {ExamHud | null} H @param {number} [sx] @param {number} [py] */
  draw(H, sx = G.W / 2, py = (G.taskY || 150) + 20) {
    if (!H || G.prev || Spot.on || Cine.stop) return;
    // время — тающая полоса (часы с нуля — растущая), счёт — кружки (marksDraw): автор 26.12: «желательно, чтобы это было визуально, а не текстово»
    const left = H.left, max = Math.min(420, G.W - 24), M = H.marks, mw = M.length ? marksW(M, max) : 0, T = left != null || H.up != null; if (!M.length && !T) return;
    const w = clamp(mw + 28, 200, G.W - 16), h = (M.length ? 26 : 6) + (T ? 10 : 0), x0 = clamp(sx - w / 2, 8, G.W - w - 8), y0 = py - 18; this.hudB = y0 + h; this.hudAt = G.T;
    if (left != null && !(H.T && H.T > 0)) { if (left > this.tm || G.T - this.tmAt > .5) this.tm = left; this.tmAt = G.T; } // срок не назван — самое большее из виденного
    const hot = left != null && left <= 10, red = left != null && left <= 5, pu = red ? .75 + .25 * Math.sin(G.T * 9) : 1, c = red ? [255, 120, 110] : hot ? [255, 180, 110] : [255, 236, 170];
    ctx.fillStyle = rgb([14, 12, 26], .6); ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 13); ctx.fill();
    if (red) { ctx.strokeStyle = rgb(c, .6 * pu); ctx.lineWidth = 2; ctx.stroke(); }
    if (M.length) marksDraw('ex:' + (H.key || ''), M, x0 + (w - mw) / 2, y0 + 13, max, 1);
    if (T) { const k = left != null ? clamp(left / Math.max(1, H.T || this.tm), 0, 1) : clamp((H.up || 0) / Math.max(1, H.T || 60), 0, 1), y = y0 + h - 10; bar(x0 + 12, y, w - 24, 5, k, c, pu); }
  },
  /** удача на проверке с комбо: следующая не позже gap с — цепочка растёт, каждые step подряд множитель +1 (до top).
   * Возвращает очки этой удачи (они же прибавлены к R.s) @param {ExamRun} R @param {number} gap @param {number} step @param {number} top */
  hit(R, gap, step, top) {
    R.n++; R.c = R.t - R.at <= gap ? R.c + 1 : 1; R.at = R.t; R.best = Math.max(R.best, R.c);
    const m = Math.min(top, 1 + Math.floor((R.c - 1) / step)); R.s += m; return m;
  },
  /** множитель живой цепочки: зазор вышел — снова ×1 @param {ExamRun | null | undefined} R @param {number} gap @param {number} step @param {number} top */
  mul(R, gap, step, top) { return !R || !R.c || R.t - R.at > gap ? 1 : Math.min(top, 1 + Math.floor((R.c - 1) / step)); },
  /** промах рукой: комбо с начала @param {ExamRun | null | undefined} R */
  miss(R) { if (R) R.c = 0; },
  /** Проверка по описанию. ch — глава-проверка, если сейчас её время (плашка показана, шаг текущий), иначе 0: кнопка,
   * старт, ход, конец с рекордом и экраном итога. Возвращает идущую проверку
   * @param {ExamStage} S @param {number} dt @param {number} ch @param {ExamSpec | null} sp @returns {ExamRun | null} */
  tick(S, dt, ch, sp) {
    if (!S.exRun && !ch) { if (S.exCh) S.exCh = 0; return null; } // время проверки ушло (звезда сгорела, шаг снова другой)
    const R = S.exRun;
    if (!R) {
      const K = /** @type {any} */ (this.skip); if (sp && K && K.of === S && K.ch === ch) { this.skip = null; (S.exRes ||= {})[sp.k] = 0; this.settle(K.of, sp.k, 0); return null; } // «Пропустить»
      if (!sp || !this.go(S, ch)) return null;
      const r = S.exRun = { k: sp.k, ch, t: 0, s: 0, n: 0, c: 0, best: 0, at: -99, cd: 0, m: 0 };
      if (sp.start) sp.start(r);
      Sfx.play('ignite'); Tel.ev('fin', { k: sp.k, st: 'go' });
      return r;
    }
    if (!sp || sp.k !== R.k) return R;
    R.t += dt; if (sp.tick) sp.tick(dt, R);
    // время вышло: и без очка конец — «Вызов не пройден», рекорда нет, уровень идёт дальше. Раньше вызов ждал первое очко,
    // а часы уровня на вызове стоят: с нулём их держали сколько угодно (REVIEW_NEON_9 б2, урок 276; «Молекулы» — уроки 267, 271)
    if (sp.T != null && R.t >= sp.T || sp.over && sp.over(R)) this.end(S, sp);
    return S.exRun || null;
  },
  /** конец проверки: норма (need), ✦ и очки, рекорд, экран итога (hold — экран покажет уровень сам: exShow)
   * @param {ExamStage} S @param {ExamSpec} sp */
  end(S, sp) {
    const R = S.exRun; if (!R) return;
    S.exRun = null;
    const g = this.grade(R.s, sp.need, sp.low), pay = g > 0 && sp.pay ? sp.pay(R) : 0, pts = this.settle(/** @type {any} */ (S), sp.k, g); if (pay > 0) S.kn = (S.kn || 0) + pay;
    (S.exRes ||= {})[sp.k] = R.s;
    const r = this.record(sp.lb, R.s, !!S.cheated, !!sp.low);
    Sfx.play(r.rec ? 'star' : g > 0 ? 'goal' : 'fizzle'); Tel.ev('fin', { k: sp.k, st: 'end', s: R.s, n: R.n, best: R.best, rec: r.rec, ok: g > 0 });
    const show = () => this.done(S, sp.n, sp.sum(R), r.line, { ok: g > 0, pay, pts, need: sp.low ? 0 : sp.need });
    if (sp.hold) S.exShow = show; else show();
  },
  /** время и счёт для плашки; null — проверка не идёт @param {ExamStage} S @param {ExamSpec | null} sp @returns {ExamHud | null} */
  hud(S, sp) {
    const R = S.exRun; if (!R || !sp || sp.k !== R.k) return null;
    if (R.rec == null) { const b = sp.low ? null : LB.best(sp.lb); R.rec = b ? b.s : 0; } // рекорд — на начало вызова: его кружок помечен ★
    return { left: sp.T != null ? Math.max(0, sp.T - R.t) : sp.left ? sp.left(R) : null, T: sp.T || undefined, key: sp.k, marks: sp.hud(R).map(m => m.score ? { ...m, of: sp.need || m.of, rec: R.rec } : m) }; // норма — столько пустых кружков
  },
};

// Не хватило ✦ — в первый раз объяснить, почему (просьба 28.11: «не хватило — объясняем»), дальше — только надпись на месте.
// Строкой, не стоп-кадром: неудача — не новое понятие (урок 227), а после перерыва кадр пришёл бы не к месту (урок 321)
/** лавка: на покупку не хватает ✦ @param {number} cost @param {number} bal */
function noFunds(cost, bal) {
  Tel.ev('nofunds', { cost, bal: Math.floor(bal) });
  tipMsg('nofunds', `Не хватает ✦: нужно ${cost}, есть ${Math.max(0, Math.floor(bal))}. Их приносят открытия и шаги задания.`);
}

// ---------- ✦ летят в копилку: заработанное — искрами от места к счётчику «знания» ----------
// Всплыла надпись «+N ✦» — от неё к счётчику наверху летят 1–5 маленьких ✦ (тихо, без звука).
// Счётчик показывает баланс без того, что ещё в полёте, и чуть вспыхивает, когда искра долетела.
// Счётчика на экране нет (пролог, тесты без отрисовки) — ничего не летит, баланс сразу верный.
/** @typedef {{ x: number, y: number, cx: number, cy: number, t: number, d: number, v: number }} Spark */
const FLY_C = /** @type {RGB} */ ([255, 215, 110]);
const FLY_TAIL = 8; // звеньев следа летящей ✦: хвост гнётся по дуге (урок 191)
const Fly = {
  /** @type {Spark[]} */ q: [],
  /** @type {Stage | null} */ of: null,
  tx: 0, ty: 0, seen: -9, pulse: -9, lag: 0, got: 0, gotT: -9, // got — сколько прилетело подряд: «+N» у счётчика
  /** надпись в мире: «+N ✦» в тексте — искры от неё @param {number} wx @param {number} wy @param {string} txt */
  from(wx, wy, txt) { const m = /\+(\d+(?:[.,]\d+)?) ✦/.exec(txt); if (m) this.atW(wx, wy, +m[1].replace(',', '.')); },
  /** без надписи: рутинный доход (пойманный свет, вспышка, закон) — только искры @param {number} wx @param {number} wy @param {number} v */
  atW(wx, wy, v) { const [x, y] = W2S(wx, wy); this.add(x, y - 16, v); },
  /** от элемента страницы (строка «Законов Вселенной»); вернёт, вылетела ли искра (элемент на экране) @param {string} sel @param {number} v @returns {boolean} */
  fromEl(sel, v) { const el = document.querySelector(sel); if (!el) return false; const r = el.getBoundingClientRect(); if (!r.width) return false; this.add(r.left + 14, r.top + r.height / 2, v); return true; },
  /** @param {number} sx @param {number} sy @param {number} v */
  add(sx, sy, v) {
    if (!(v > 0) || G.T - this.seen > .5 || this.of !== G.stage || this.q.length > 60) return;
    const n = Math.min(6, Math.max(1, Math.round(Math.sqrt(v * 1.5))));
    const dx = this.tx - sx, dy = this.ty - sy, L = Math.hypot(dx, dy) || 1, bend = (Math.random() < .5 ? -1 : 1);
    for (let i = 0; i < n; i++) {
      const s = bend * (.18 + Math.random() * .22) * L; // дуга вбок, у каждой искры своя
      this.q.push({ x: sx + (Math.random() - .5) * 12, y: sy + (Math.random() - .5) * 8,
        cx: (sx + this.tx) / 2 - dy / L * s, cy: (sy + this.ty) / 2 + dx / L * s, t: -i * .07, d: .95 + Math.random() * .2 + Math.min(.35, L / 3000), v: v / n });
    }
    this.lag += v;
  },
  /** @param {number} dt */
  tick(dt) {
    if (this.of !== G.stage) { this.q = []; this.lag = 0; this.of = G.stage; }
    for (const f of this.q) if ((f.t += dt) >= f.d) { this.lag -= f.v; if (G.T - this.gotT > 1.1) this.got = 0; this.got += f.v; this.pulse = this.gotT = G.T; this.first(); }
    this.q = this.q.filter(f => f.t < f.d);
    if (!this.q.length || this.lag < 0) this.lag = 0; // всё долетело — без накопленной погрешности
  },
  // первое знание в жизни долетело — стоп-кадр на счётчике: что это и почему важно (игрок 03.12, урок 174)
  first() {
    // надпись, не пауза: «знания тоже можно не паузировать, просто показываем подольше» (автор 05.12, урок 230)
    const S = /** @type {any} */ (G.stage); if (S.key !== 'particles' || S.rs.ph || Spot.had('Знания ✦')) return;
    S.caption({ x: 0, y: 0, scr: () => [G.W / 2, 26, 58] }, 'Это знания ✦: за них покупают законы Вселенной.', undefined, 'knowledge');
  },
  /** что показать на счётчике: баланс без того, что ещё летит @param {number} b */
  shown(b) { return Math.max(0, Math.round(b - this.lag)); },
  /** счётчик нарисован здесь (hudClock) @param {number} x @param {number} y */
  at(x, y) { this.tx = x; this.ty = y; this.seen = G.T; },
  draw() {
    for (const f of this.q) {
      if (f.t < 0) continue;
      const k = smooth(0, 1, f.t / f.d), u = 1 - k, x = u * u * f.x + 2 * u * k * f.cx + k * k * this.tx, y = u * u * f.y + 2 * u * k * f.cy + k * k * this.ty;
      // след — по самой дуге, тоньше и тусклее к хвосту (урок 174: «чтобы прямо заметил, что собирает»). Раньше — один прямой
      // отрезок: хвост не гнулся за дугой, «будто летят не частицы, а стрелы с поворотом» (автор 04.12, урок 191)
      const a = smooth(0, .12, f.t / f.d), at = (/** @type {number} */ s) => { const q = smooth(0, 1, Math.max(0, f.t / f.d - s)), w = 1 - q;
        return [w * w * f.x + 2 * w * q * f.cx + q * q * this.tx, w * w * f.y + 2 * w * q * f.cy + q * q * this.ty]; };
      let [px, py] = [x, y];
      for (let j = 1; j <= FLY_TAIL; j++) {
        const [qx, qy] = at(j * .16 / FLY_TAIL), e = 1 - (j - 1) / FLY_TAIL;
        line(px, py, qx, qy, FLY_C, .55 * a * e, 1 + 3.5 * e); px = qx; py = qy;
      }
      glow(x, y, 20, FLY_C, .45 * a);
      label('✦', x, y, 26 - 6 * k, FLY_C, a, 800);
    }
  }
};

// ---------- общий интерфейс уровней: часы, цели, заголовок, стрелки ----------
// Часы, ✦ и очки забега — сверху по центру, под ними цели «фишками» [текст, выполнено]
/** @param {number} alpha @param {string} left @param {RGB} leftCol @param {number | string} pts @param {[string, boolean][]} chips */
function hudClock(alpha, left, leftCol, pts, chips) {
  const x = G.W / 2, y = 24;
  ctx.globalAlpha = alpha;
  const hw = Math.min(176, G.W / 2 - 4), sx = hw * .73;
  ctx.fillStyle = 'rgba(10,9,18,.55)'; ctx.beginPath(); ctx.roundRect(x - hw, y - 18, hw * 2, 40, 10); ctx.fill();
  label(left, x - sx, y + 2, 20, leftCol, 1, 700);
  // ✦ в полёте ещё не на счётчике; долетела — счётчик чуть вспыхивает
  const shown = typeof pts === 'number' ? Fly.shown(pts) : pts, pl = 1 - smooth(0, .35, G.T - Fly.pulse), kt = `${shown} ✦`;
  // знания — главное: золотая плашка, число крупно; прилетело — вспышка и «+N» (игрок 03.12, урок 174)
  Fly.at(x, y - 1);
  if (pl > 0) glow(x, y + 2, 60, FLY_C, .4 * pl);
  ctx.fillStyle = rgb(FLY_C, .15 + .25 * pl); ctx.strokeStyle = rgb(FLY_C, .75 + .25 * pl); ctx.lineWidth = 1.5 + 1.5 * pl; ctx.beginPath(); ctx.roundRect(x - 54, y - 18, 108, 40, 10); ctx.fill(); ctx.stroke();
  let kp = 24 * (1 + .25 * pl); ctx.font = `800 ${kp}px system-ui,sans-serif`; kp = Math.min(kp, kp * 96 / ctx.measureText(kt).width);
  label(kt, x, y - 3, kp, [255, 225, 130], 1, 800);
  label('ЗНАНИЯ', x, y + 15, 10, [255, 215, 110], .9, 800); // ✦ — знания (их тратят), ⚡ — энергия детектора
  const gk = (G.T - Fly.gotT) / 1.1; if (Fly.got >= 1 && gk < 1) label(`+${Math.round(Fly.got)}`, x + 76, y - 2 - 8 * gk, 17, FLY_C, 1 - smooth(.5, 1, gk), 800);
  label(fmtScore(G.score), x + sx, y - 3, 17, [235, 238, 250], 1, 800);
  label('очки', x + sx, y + 13, 9, [190, 195, 215], .75, 600);
  ctx.font = '700 12px system-ui,sans-serif';
  const ws = chips.map(([t, d]) => ctx.measureText((d ? '✓ ' : '') + t).width + 18), gap = 6;
  let gx = x - (ws.reduce((s, w) => s + w, 0) + gap * (chips.length - 1)) / 2;
  chips.forEach(([t, d], i) => {
    ctx.fillStyle = d ? 'rgba(77,232,155,.25)' : 'rgba(255,255,255,.08)';
    ctx.beginPath(); ctx.roundRect(gx, y + 27, ws[i], 22, 11); ctx.fill();
    label((d ? '✓ ' : '') + t, gx + ws[i] / 2, y + 38.5, 12, d ? [160, 245, 200] : [235, 235, 245], d ? .95 : .85, 700);
    gx += ws[i] + gap;
  });
  ctx.globalAlpha = 1;
}
// Заголовок: всплывает и гаснет, игру не останавливает (b — секунды с начала)
// why — ради чего этот уровень на пути к жизни («из кварков → протоны → без них не будет ядер»): строка золотом.
// Начало нового уровня (не первого) — важное знание: вместо надписи на карте — кадр-пауза с путём Вселенной.
/** @type {Set<string>} */
const bannerCine = new Set();
/** @param {number} b @param {string} kicker @param {string} name @param {string} sub @param {number} alpha @param {string} [why] */
function hudBanner(b, kicker, name, sub, alpha, why) {
  const end = why ? 5.6 : 4.2;
  if (!G.started || b > end) return;
  if (why && G.stageI > 0) {
    if (b < .2 || bannerCine.has(name)) return;
    bannerCine.add(name);
    const path = LADDER.map((n, i) => `<span class="${i < G.stageI ? 'was' : i === G.stageI ? 'on' : ''}">${n}</span>`).join('<i>→</i>');
    Cine.show(`<div class="ck">${kicker}</div><div class="cn lvl">${name}</div><div class="pth">${path}</div>` +
      `<div class="cp">${sub}</div><div class="cg">${why}</div>`, 6.5, 0, true); // начало уровня — лента без паузы: играть можно сразу
    return;
  }
  const a = smooth(0, .4, b) * (1 - smooth(end - 1.2, end, b)) * alpha, y = Math.max(G.H * .3, (G.T - (G.taskAt ?? -9) < .2 ? G.taskY : 0) + 62); // не на карточках задания
  label(kicker, G.W / 2, y - 36, 12, [255, 210, 122], .85 * a, 700);
  label(name, G.W / 2, y, 40, [255, 255, 255], a, 800);
  const maxW = Math.min(640, G.W - 40), ls = wrapText(sub, 15, 500, maxW);
  ls.forEach((l, k) => label(l, G.W / 2, y + 36 + k * 20, 15, [220, 225, 240], .8 * a, 500));
  if (why) wrapText(why, 15, 700, maxW).forEach((l, k) => label(l, G.W / 2, y + 44 + ls.length * 20 + k * 20, 15, [255, 215, 120], .95 * a * smooth(.8, 1.3, b), 700));
}
const EDGE_M = 34;
// где у края экрана стрелка к точке мира за кадром: [x, y, угол] (на неё же может показать стоп-кадр)
/** @param {number} wx @param {number} wy @returns {[number, number, number]} */
function edgeAt(wx, wy) {
  const m = EDGE_M, cx = G.W / 2, cy = G.H / 2, [x, y] = W2S(wx, wy);
  const dx = x - cx, dy = y - cy, k = Math.min((cx - m) / Math.abs(dx || 1e-9), (cy - m) / Math.abs(dy || 1e-9));
  return [cx + dx * k, cy + dy * k, Math.atan2(dy, dx)];
}
// Стрелки у края экрана к целям за кадром: pts = [[x, y, подпись или цвет, цвет подписи?]]; не больше n ближайших
// sc — размер (меньше 1 — мелкие стрелки «всё, что осталось», без подписи; альфа тише)
/** @param {[number, number, (string | RGB)?, RGB?][]} pts @param {number} n @param {number} [sc] */
function edgeArrows(pts, n, sc = 1) {
  const m = EDGE_M, off = pts.filter(([wx, wy]) => !onScreen(...W2S(wx, wy), -m));
  off.sort((u, v) => Math.hypot(u[0] - P.x, u[1] - P.y) - Math.hypot(v[0] - P.x, v[1] - P.y));
  for (const [wx, wy, t, c0] of off.slice(0, n)) {
    const c = Array.isArray(t) ? t : c0 || [255, 226, 106], [ax, ay, an] = edgeAt(wx, wy);
    ctx.globalAlpha = 1; ctx.fillStyle = rgb(c, sc < 1 ? .7 : .9); ctx.beginPath();
    ctx.moveTo(ax + Math.cos(an) * 12 * sc, ay + Math.sin(an) * 12 * sc);
    ctx.lineTo(ax + Math.cos(an + 2.4) * 10 * sc, ay + Math.sin(an + 2.4) * 10 * sc);
    ctx.lineTo(ax + Math.cos(an - 2.4) * 10 * sc, ay + Math.sin(an - 2.4) * 10 * sc); ctx.fill();
    if (typeof t === 'string' && t && sc >= 1) label(t, ax - Math.cos(an) * 16 * sc, ay - Math.sin(an) * 16 * sc, 12 * Math.min(sc, 1.3), c, .95, 800);
  }
}

// ---------- задание и испытания ★ ----------
// Значок частицы рядом с её именем (игрок 03.12, урок 174: «показывать [μ] рядом с названием мюон»): первое упоминание имени
// в тексте получает метку [μ]; на холсте её рисует labelR плашкой, в разметке — symHtml тем же значком, что в кодексе
const SYM_N = /** @type {[string, string, string][]} */ ([['антимюон', 'μ⁺', 'lepton'], ['антитау', 'τ⁺', 'lepton'], ['мюон', 'μ', 'lepton'], ['тау(?:-лептон)?', 'τ', 'lepton'], ['электрон', 'e⁻', 'lepton'], ['позитрон', 'e⁺', 'lepton'],
  ['фотон', 'γ', 'boson'], ['глюон', 'g', 'boson'], ['бозон[а-я]* Хиггса', 'H', 'boson']]).map(([n, s, c]) => /** @type {[RegExp, string, string]} */ ([new RegExp(`(^|[^а-яёА-ЯЁ])(${n}(?:ами|ами|ов|ом|ам|ах|ы|а|у|е)?)(?![а-яёА-ЯЁ-])( ${s.charAt(0)}[⁻⁺]?(?![a-zA-Zа-яё]))?`, 'i'), s, c]))
  // те же имена по-английски: строка переводится до меток (урок 313)
  .concat(/** @type {[string, string, string][]} */ ([['antimuon', 'μ⁺', 'lepton'], ['antitau', 'τ⁺', 'lepton'], ['muon', 'μ', 'lepton'], ['tau(?: lepton)?', 'τ', 'lepton'], ['electron', 'e⁻', 'lepton'], ['positron', 'e⁺', 'lepton'],
    ['photon', 'γ', 'boson'], ['gluon', 'g', 'boson'], ['Higgs boson', 'H', 'boson']]).map(([n, s, c]) => /** @type {[RegExp, string, string]} */ ([new RegExp(`(^|[^a-zA-Z])(${n}s?)(?![a-zA-Z-])( ${s.charAt(0)}[⁻⁺]?(?![a-zA-Zа-яё]))?`, 'i'), s, c])));
// кварки и антикварки по символу: «[u]» в тексте — плашка кварка (автор 04.12: «пропущены иконки для кварков u и ū», урок 191)
const SYM_Q = 'udscbt'.split('').flatMap(q => [q, q + '̄']).map(q => q.normalize('NFC'));
const SYM_K = /** @type {Record<string, string>} */ (Object.fromEntries([...SYM_N.map(([, s, c]) => [s, c]), ...SYM_Q.map(q => [q, 'quark'])]));
/** @param {string} t */
function symText(t) { t = tr(t); for (const [re, s] of SYM_N) t = t.replace(re, (_, a, w) => `${a}${w} [${s}]`); return t; }
// цвет кварка назван словом — слово того же цвета (автор 03.12, урок 178)
const COLW = /(?<![а-яёa-z])((?:красн|зел[её]н|син)(?:ый|ий|ая|яя|ое|ее|ые|ие|ого|его|ому|ему|ую|юю|ой|ей|ых|их|ым|им)|red|green|blue)(?![а-яёa-z])/i;
/** @param {string} s @returns {RGB} */
const colOf = s => QCOL['кзсrgb'.indexOf(s[0].toLowerCase()) % 3];
/** @param {string} t */
const symHtml = t => symText(t).replace(new RegExp(COLW, 'gi'), s => `<b style="color:${rgb(colOf(s))}">${s}</b>`).replace(/ \[([^\]]+)\]/g, (m, s) => SYM_K[s] ? `&nbsp;<span class="cs ${SYM_K[s]}">${s}</span>` : m);
/** строка с метками [μ]: метка — плашкой @param {string} t @param {number} x @param {number} y @param {number} px @param {RGB} c @param {number} a @param {number | string} w @param {'left' | 'center'} [al] */
function labelR(t, x, y, px, c, a, w, al = 'center') {
  t = tr(t); // перевод до разбивки на куски (урок 313)
  const P0 = t.split(/(\[[^\]\s]+\])/).flatMap(s => s.split(COLW)).flatMap(s => s.split(/(⚡)/)).filter(s => s); if (P0.length < 2 && !/^(\[[^\]\s]+\]|⚡)$/.test(t)) return al === 'left' ? labelL(t, x, y, px, c, a, Number(w)) : label(t, x, y, px, c, a, Number(w));
  ctx.font = `${w} ${px}px system-ui,sans-serif`;
  const tk = P0.map(s => { const z = s === '⚡', k = /^\[(.+)\]$/.exec(s), s1 = k && SYM_K[k[1]] ? k[1] : ''; return { s: s1 || s, k: s1 ? SYM_K[s1] : '', z, q: !s1 && COLW.test(s), w: z ? px * .8 : ctx.measureText(s1 || s).width + (s1 ? 10 : 0) }; });
  let cx = al === 'left' ? x : x - tk.reduce((n, p) => n + p.w, 0) / 2;
  for (const p of tk) {
    if (p.z) zapIcon(cx + p.w / 2, y, px, a); // молния — нарисованная (урок 208)
    else if (p.k) { ctx.globalAlpha = 1; ctx.fillStyle = rgb(KIND_C[p.k], .95 * a); ctx.beginPath(); ctx.roundRect(cx + 1, y - px * .62, p.w - 2, px * 1.24, 5); ctx.fill(); label(p.s, cx + p.w / 2, y, px * .95, [255, 255, 255], a, 800); }
    else labelL(p.s, cx, y, px, p.q ? colOf(p.s) : c, a, Number(w));
    cx += p.w; ctx.font = `${w} ${px}px system-ui,sans-serif`;
  }
}
// молния ⚡ контуром: знак-эмодзи в холсте на телефоне (iOS) пропадал из строк стоп-кадра (автор 04.12, урок 208)
/** @param {number} x @param {number} y @param {number} px @param {number} a */
function zapIcon(x, y, px, a) {
  const s = px / 16; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#ffc23a'; ctx.strokeStyle = 'rgba(120,60,0,.55)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x + 2 * s, y - 8 * s); ctx.lineTo(x - 5 * s, y + 1 * s); ctx.lineTo(x - .5 * s, y + 1 * s); ctx.lineTo(x - 2 * s, y + 8 * s);
  ctx.lineTo(x + 5 * s, y - 1.5 * s); ctx.lineTo(x + .5 * s, y - 1.5 * s); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}
/** @param {string} t @param {number} px @param {number | string} weight @param {number} maxW @returns {string[]} */
function wrapText(t, px, weight, maxW) {
  t = tr(t); // перевод до переноса: куски строки в словаре не найти (урок 313)
  ctx.font = `${weight} ${px}px system-ui,sans-serif`;
  const out = []; let line = '';
  // метка частицы [g] держится за своё слово: одна на строке, она рисовалась текстом «[g]» (автор 05.12, урок 242)
  const W = t.split(' ').reduce((/** @type {string[]} */ a, w) => { if (a.length && /^\[[^\]\s]+\]/.test(w)) a[a.length - 1] += ' ' + w; else a.push(w); return a; }, []);
  for (const w of W) {
    const s = line ? line + ' ' + w : w;
    if (line && ctx.measureText(s).width > maxW) { out.push(line); line = w; } else line = s;
  }
  if (line) out.push(line);
  return out;
}
// перенос поровну: столько же строк, что и у wrapText, но самая узкая ширина — последнее слово не висит один (автор 07.12 о
// «Исследовать максимальный / удар»: «тут конец вываливается будто», урок 287)
/** @param {string} t @param {number} px @param {number} weight @param {number} maxW */
function wrapBal(t, px, weight, maxW) {
  const L = wrapText(t, px, weight, maxW); if (L.length < 2) return L;
  let lo = maxW / L.length * .8, hi = maxW;
  for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (wrapText(t, px, weight, m).length > L.length) lo = m; else hi = m; }
  return wrapText(t, px, weight, hi);
}
// Испытания ★ — два случайных из набора эпохи, каждый забег разные.
// ok() — выполнено; bad() — провалено; atEnd — засчитывается в конце, если не провалено.
/** @template {object} T @param {T[]} pool @param {number} [n] @returns {(T & { st: number })[]} */
function pickStars(pool, n = 2) {
  const a = pool.filter(s => { const can = /** @type {{ can?: () => boolean }} */ (s).can; return !can || can(); });
  for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; }
  // off — выключенное испытание (бросок, урок 232): тасуется вместе со всеми, чтобы случайный ряд забега не сдвинулся, и уходит после
  for (let i = a.length - 1; i >= 0; i--) if (/** @type {{ off?: boolean }} */ (a[i]).off) a.splice(i, 1);
  // grp — взаимоисключающие (тяжёлая и лёгкая звезда): из группы — не больше одного; список — в нескольких группах сразу
  // («лёгкая» и с «тяжёлой», и с «быстрее 1:30»: лёгкая живёт дольше норматива, урок 128)
  const g = new Set();
  return a.filter(s => { const k = /** @type {{ grp?: string | string[] }} */ (s).grp; if (!k) return true; const ks = Array.isArray(k) ? k : [k]; if (ks.some(x => g.has(x))) return false; ks.forEach(x => g.add(x)); return true; }).slice(0, n).map(s => ({ ...s, st: 0 }));
}
// end — эпоха закончилась (всё несделанное проваливается); onWin(s) — награда
/** @param {Star[]} stars @param {boolean} end @param {(s: Star) => void} onWin @param {boolean} [failed] цель не выполнена: «до конца без ошибок» не засчитывается */
function tickStars(stars, end, onWin, failed = false) {
  for (const s of stars) {
    if (s.st) continue;
    if (s.bad && s.bad()) s.st = -1;
    else if ((s.ok && s.ok()) || (end && s.atEnd && !failed)) { s.st = 1; onWin(s); } // «до конца без ошибок» — только если цель выполнена
    else if (end) s.st = -1;
  }
}
const starsWon = (/** @type {Star[]} */ stars) => stars.filter(s => s.st === 1).length;
// строка статуса внизу: над лавкой, сколько бы рядов она ни заняла (раньше — фиксированно G.H − 118, и на телефоне — поверх кнопок)
function aboveShop() {
  const el = byId('shop'); if (el.style.display !== 'flex') return G.H - 52;
  const r = el.getBoundingClientRect(); return r.height > 0 ? Math.min(G.H - 52, r.top - 14) : G.H - 118;
}
// Текст слева (или справа) и обрезка с «…» по ширине
/** @param {string} t @param {number} x @param {number} y @param {number} px @param {RGB} c @param {number} [a] @param {number} [weight] @param {CanvasTextAlign} [align] */
function labelL(t, x, y, px, c, a = 1, weight = 600, align = 'left') {
  ctx.fillStyle = rgb(c, a); ctx.font = `${weight} ${px}px system-ui,sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y);
}
/** @param {string} t @param {number} px @param {number} weight @param {number} maxW */
function fitText(t, px, weight, maxW) {
  t = tr(t);
  ctx.font = `${weight} ${px}px system-ui,sans-serif`;
  if (ctx.measureText(t).width <= maxW) return t;
  while (t.length > 1 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
  return t.trimEnd() + '…';
}
// Фишки в строку с переносом: [[текст, цвет фона, цвет текста, зачёркнуто]] → высота; draw=false — только мерить
/** @param {Chip[]} list @param {number} x0 @param {number} y @param {number} maxW @param {number} px @param {boolean} draw @param {number} alpha */
function chipRows(list, x0, y, maxW, px, draw, alpha) {
  ctx.font = `700 ${px}px system-ui,sans-serif`;
  const h = px + 9, gap = 6; let x = x0, rows = list.length ? 1 : 0;
  for (const [t, bg, fg, strike] of list) {
    const w = ctx.measureText(t).width + 16;
    if (x > x0 && x + w > x0 + maxW) { x = x0; y += h + gap; rows++; }
    if (draw) {
      ctx.fillStyle = rgb(bg[0], bg[1] * alpha); ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
      label(t, x + w / 2, y + h / 2 + .5, px, fg, .95 * alpha, 700);
      if (strike) { ctx.fillStyle = rgb(fg, .6 * alpha); ctx.fillRect(x + 8, y + h / 2, w - 16, 1); }
      ctx.font = `700 ${px}px system-ui,sans-serif`;
    }
    x += w + gap;
  }
  return rows ? rows * h + (rows - 1) * gap : 0;
}
// Цвет значка частицы по виду (как .cs в index.html): кварк, лептон, нейтрино, бозон, поле
/** @type {Record<string, RGB>} */
const KIND_C = { quark: [122, 61, 154], lepton: [47, 122, 78], nu: [47, 122, 78], boson: [154, 74, 46], fld: [46, 74, 154] };
// Рецепт значками: «γ + g ▮▮▯▯ 2 ⚡ → c c̄». draw=false — только ширина
/** @param {Rx} rx @param {number} x @param {number} y — верх строки @param {number} a @param {boolean} draw */
function drawRecipe(rx, x, y, a, draw) {
  const h = 22, x0 = x;
  /** @param {RxIc} c */
  const chip = ([t, kind]) => {
    ctx.font = '800 14px system-ui,sans-serif'; const w = Math.max(26, ctx.measureText(t).width + 12);
    if (draw) { ctx.fillStyle = rgb(KIND_C[kind] || KIND_C.boson, .95 * a); ctx.beginPath(); ctx.roundRect(x, y, w, h, 7); ctx.fill(); label(t, x + w / 2, y + h / 2 + .5, 14, [255, 255, 255], a, 800); }
    x += w + 5;
  };
  /** @param {string} t */
  const sign = t => { if (draw) label(t, x + 6, y + h / 2, 14, [220, 225, 240], .7 * a, 600); x += 17; };
  rx.l.forEach((c, i) => { if (i) sign('+'); chip(c); });
  if (rx.k) { // сила удара — молнии числом ступеней (автор 04.12: «не писать число, а буквально количество молний рисовать», урок 192); −1 — не названа
    const t = rx.k > 0 ? zap(rx.k) : '?⚡'; ctx.font = '800 13px system-ui,sans-serif'; const w = ctx.measureText(t).width;
    if (draw) labelL(t, x + 2, y + h / 2 + .5, 13, [255, 210, 122], .95 * a, 800);
    x += w + 8;
  }
  sign('→'); rx.r.forEach(chip);
  return x - x0;
}
// Рецепт картинками: «γ + γ → e / μ / τ» обликом из мира, точки под частицей — сколько бусин она выбьет (автор 26.12: «создавай
// e / mu / tau -- картинками прямо -- сталкивая фотоны», урок 329). Строка высотой PIC_H
const PIC_H = 48;
/** @param {PicRx} p @param {number} x @param {number} y — верх строки @param {number} a */
function drawPic(p, x, y, a) {
  const cy = y + 19;
  const one = (/** @type {PicIc} */ [lk, k, n = 0]) => {
    const w = (lk.sp === 'ph' || lk.sp === 'g' ? 62 : 28) * k; ctx.save(); ctx.globalAlpha = a; ctx.translate(x + w / 2, cy); ctx.scale(k, k); drawSprite(lk, 0, 0); ctx.restore();
    for (let i = 0; i < n; i++) ball(x + w / 2 + (i - (n - 1) / 2) * 7.5, y + PIC_H - 5, 2.8, p.c, a);
    x += w + 5;
  };
  const sign = (/** @type {string} */ t) => { label(t, x + 6, cy, 16, [220, 225, 240], .75 * a, 700); x += 17; };
  p.l.forEach((c, i) => { if (i) sign('+'); one(c); }); sign('→'); p.r.forEach((c, i) => { if (i) sign(p.and ? '+' : '/'); one(c); });
}
// сила удара молниями: 2 → «⚡⚡» (урок 192); энергия числом («+1 ⚡», «8/10») — как была
/** @param {number} n */
function zap(n) { return '⚡'.repeat(Math.max(1, Math.min(4, Math.round(n)))); }
// Лестница «как» (просьба 28.11: «задания слабо объяснены — короткое описание для бывалых»): шаг стоит без продвижения
// (тот же шаг, p не вырос, новых галочек нет) HELP_T1 с — строка «как» снова в карточке (и бывалому, и целиком на узком
// экране), рамка вспыхивает; HELP_T2 с — кадр-пауза «Как выполнить» (раз на шаг за уровень): рецепт и hx — подробнее, чем h.
// Время G.T стоит под паузами, меню и кодексом — считается только игра. Шаги без очков (школа) и wait (идут сами) — без лестницы.
const HELP_T1 = 30, HELP_T2 = 60;
// ключ шага: k, если заголовок живой (счёт финала, заказ, время), иначе заголовок без цифр (урок 132)
/** @param {Step} s */
const stepKey = s => 'step:' + (s.k || s.t.replace(/\d+/g, '#'));
/** @param {TaskPanel} tk @param {number} i @param {Step | null} cur @returns {number} сколько секунд шаг стоит */
function taskStuck(tk, i, cur) {
  if (!cur || cur.wait) { tk.hk = null; return 0; }
  const k = i + ':' + stepKey(cur), pv = (cur.p ? cur.p[0] : 0) + (cur.pr ?? 0), iv = cur.items ? cur.items.filter(x => x[1]).length : 0; // pr — продвижение без полоски (REVIEW_FABLE_5 тема Д)
  if (tk.hk !== k || pv > (tk.hp ?? 0) || iv > (tk.hi ?? 0)) { tk.hk = k; tk.hAt = G.T; tk.hp = pv; tk.hi = iv; }
  else { tk.hp = Math.min(tk.hp ?? 0, pv); tk.hi = Math.min(tk.hi ?? 0, iv); } // упало (распад, потеря) — не сброс, но новый рост сбросит (урок 132)
  return G.T - (tk.hAt ?? G.T);
}
// кадр-пауза «Как выполнить»: не поверх другой паузы и не посреди зажатия (клик «дальше» отпустил бы удар)
/** @param {TaskPanel} tk @param {Step} cur */
function taskHelp(tk, cur) {
  const k = tk.hk; if (!k || (tk.help ??= []).includes(k) || !(cur.hx || cur.h)) return;
  if (Cine.on || Spot.on || Spot.q.length || mouse.down) return;
  tk.help.push(k); Tel.ev('help2', { t: cur.t });
  const its = cur.items ? `<div class="cg">${cur.items.map(([t, d]) => (d ? '✓ ' : '· ') + t).join('   ')}</div>` : '';
  Cine.show(`<div class="ck">Задание</div><div class="cn">${symHtml(cur.t)}</div>${cur.rx ? rxHtml(cur.rx) : ''}${cur.pic ? picHtml(cur.pic) : ''}` + `<div class="cp">${symHtml(cur.hx || cur.h || '')}</div>${its}`);
}
// панель задания под точкой экрана (рисовалась только что, игра идёт): курсор над ней детектор не ведёт, как над лавкой
/** @param {number} x @param {number} y */
function overTask(x, y) {
  const r = G.taskRect;
  return !!r && G.started && !G.paused && !Cine.stop && performance.now() - G.taskRectAt < 1000 && x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];
}
// Задание крупно (30.11, игрок: «задание еще можно раскрыть как попап на середину экрана с более подробным описанием»):
// клик или касание по панели задания — кадр-пауза со всем о шаге (рецепт, как выполнить, что уже есть) и сделанным в этой главе.
// Лента без паузы уступает место сразу: игрок сам попросил
function taskCard() {
  const c = G.taskCur; if (!c || Cine.stop || Spot.on || Spot.q.length) return;
  Tel.ev('task');
  const { kicker, steps, stars, i, after } = c, cur = i < 0 ? null : steps[i], k0 = kicker.split(' · ').slice(1).join(' · ');
  const its = cur && cur.items ? `<div class="cg">${cur.items.map(([t, d]) => (d ? '✓ ' : '· ') + t).join('   ')}</div>` : '';
  const how = cur ? (cur.hx || cur.h ? `<div class="cp">${symHtml(cur.hx || cur.h || '')}</div>` : '') : `<div class="cp">${after || 'Задание выполнено'}</div>`; // метки [b] — плашками, как на панели
  // список — только виденное: сделанные шаги этой главы зачёркнуты, текущий — «▸»; будущих нет, их игрок ещё не видел
  // (автор 04.12: «Весь список не надо цитировать, особенно то что еще не видел игрок. Лучше актуальное и зачеркнутым то что выполнено», урок 217)
  const chOf = (/** @type {Step} */ s) => Math.floor(s.ch || 0), ch = cur && cur.ch ? chOf(cur) : 0;
  const vis = cur ? steps.map((s, k) => /** @type {[Step, number]} */ ([s, k])).filter(([s, k]) => k === i || (s.d && (!ch || chOf(s) === ch))) : [];
  const list = vis.length > 1 ? vis.map(([s, k]) => s.d ? `<s style="opacity:.6">✓ ${k + 1}. ${symHtml(s.t)}</s>` : `▸ ${k + 1}. ${symHtml(s.t)}`).join('<br>') : '';
  const st = stars.length ? `<div class="cg">${stars.map(s => (s.st === 1 ? '★ ' : s.st < 0 ? '✗ ' : '☆ ') + s.t).join('<br>')}</div>` : '';
  const html = `<div class="ck">Задание${k0 ? ' · ' + k0.toLowerCase() : ''}</div><div class="cn">${cur ? `Шаг ${i + 1}: ${symHtml(cur.t)}` : 'Все шаги сделаны'}</div>` +
    (cur && cur.rx ? rxHtml(cur.rx) : '') + (cur && cur.pic ? picHtml(cur.pic) : '') + how + its + (list ? `<div class="cg" style="text-align:left;display:inline-block">${list}</div>` : '') + st;
  Cine.now(html);
}
const TASK_Y = 58; // верх карточки задания
// ---------- счёт на поле (автор 26.12: «задание это задание, там просто текст и всё, без счётчиков… счётчики должны быть на поле, но не
// мешать, чтобы игрок сразу видел, что он делает, и получал отклик, и желательно, чтобы это было визуально, а не текстово») ----------
// Пустые кружки — сколько нужно; сделал — от места дела к своему кружку летит искра, и он загорается. Больше PIP_N штук — полоса.
// Уровень, который рисует счёт сам (сетки «Адронов»), ставит шагу on.
const PIP_N = 30, PIP_T = .55, PIP_C = [255, 210, 122], PIP_OK = [120, 240, 175];
/** @typedef {{ n: number, seen: number, fl: { i: number, t: number, x: number, y: number }[] }} PipState */
/** @type {Map<string, PipState>} */
const Pips = new Map();
/** что стало больше: искры летят оттуда, где только что вспыхнуло, а нет вспышки — от курсора @param {string} key @param {number} n */
function pipState(key, n) {
  let s = Pips.get(key); if (!s || n < s.n || G.T < s.seen || G.T - s.seen > 3) { s = { n, seen: G.T, fl: [] }; Pips.set(key, s); if (Pips.size > 40) Pips.delete(/** @type {string} */ (Pips.keys().next().value)); }
  if (n > s.n) {
    const f = G.fxAt, [x, y] = f && G.T - f[2] < .4 ? W2S(f[0], f[1]) : mouse.has ? [mouse.x, mouse.y] : [G.W / 2, G.H / 2];
    for (let i = s.n; i < Math.min(n, s.n + 8); i++) s.fl.push({ i, t: G.T + (i - s.n) * .07, x: clamp(x, 0, G.W), y: clamp(y, 0, G.H) });
    s.n = n;
  }
  s.seen = G.T; s.fl = s.fl.filter(f => G.T - f.t < PIP_T + .5); return s;
}
/** полоса без цифр @param {number} x @param {number} y @param {number} w @param {number} h @param {number} k 0…1 @param {RGB} c @param {number} a */
function bar(x, y, w, h, k, c, a) {
  ctx.fillStyle = rgb([255, 255, 255], .15 * a); ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  if (k > 0) { ctx.fillStyle = rgb(c, .95 * a); ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * clamp(k, 0, 1)), h, h / 2); ctx.fill(); }
}
/** искры к кружкам: at(i) — где кружок @param {PipState} s @param {(i: number) => [number, number]} at @param {RGB} c @param {number} r @param {number} a */
function pipFly(s, at, c, r, a) {
  for (const f of s.fl) {
    const u = (G.T - f.t) / PIP_T, [tx, ty] = at(f.i); if (u < 0) continue;
    if (u < 1) { const k = smooth(0, 1, u), b = Math.sin(Math.PI * k) * .12, x = lerp(f.x, tx, k) - (ty - f.y) * b, y = lerp(f.y, ty, k) + (tx - f.x) * b; glow(x, y, 13, c, .7 * a); ball(x, y, 3.6, [255, 250, 225], a); }
    else { const k = (G.T - f.t - PIP_T) / .5; ring(tx, ty, r * (1 + 1.8 * k), c, (1 - k) * .9 * a, 2); }
  }
}
/** ещё летит? @param {PipState} s @param {number} i */
const pipAir = (s, i) => s.fl.some(f => f.i === i && G.T - f.t < PIP_T);
/** ряд кружков: n из N горят; rec — отметка рекорда @param {PipState} s @param {number} x левый край @param {number} y @param {number} st шаг @param {number} N @param {RGB} c @param {number} a @param {number} [rec] */
function pipRow(s, x, y, st, N, c, a, rec = 0) {
  const r = Math.min(7, st * .4), at = (/** @type {number} */ i) => /** @type {[number, number]} */ ([x + st * (i + .5), y]);
  for (let i = 0; i < N; i++) {
    const [px] = at(i), on = i < s.n && !pipAir(s, i);
    if (on) { if (r > 4) glow(px, y, r * 2, c, .3 * a); ball(px, y, r, c, a); } else ring(px, y, r, i < rec ? [255, 225, 140] : [235, 235, 245], (i < rec ? .5 : .34) * a, 1.4);
    if (rec > 0 && i === rec - 1) label('★', px, y - r - 6, 9, [255, 225, 140], .9 * a, 800);
  }
  pipFly(s, at, c, r, a);
}
/** один знак счёта вызова: значок и кружки (n из of, а без of — сколько есть и ещё один пустой), шкала k, множитель mul или короткие слова t
 * @param {Mark} m @param {number} max @returns {{ w: number, iw: number, N: number, st: number }} */
function markFit(m, max) {
  ctx.font = '800 14px system-ui,sans-serif'; const iw = m.ic ? ctx.measureText(m.ic).width + 8 : 0;
  if (m.t) { ctx.font = '700 14px system-ui,sans-serif'; return { w: ctx.measureText(m.t).width, iw: 0, N: 0, st: 0 }; }
  if (m.mul) return { w: m.mul > 1 ? 26 : 0, iw: 0, N: 0, st: 0 };
  if (m.k != null) return { w: iw + 150, iw, N: 0, st: 0 };
  const N = Math.max(m.of || (m.n || 0) + 1, m.rec || 0, m.n || 0), st = clamp((max - iw) / N, 3.2, 17); return { w: iw + st * N, iw, N, st };
}
/** @param {Mark[]} L @param {number} max */
const marksFree = (L, max) => { const f = L.map(m => markFit({ ...m, n: 0, of: 1, rec: 0 }, max)), k = L.filter(m => m.n != null).length || 1; return (max - 12 * (L.length - 1) - L.reduce((s, m, i) => s + (m.n != null ? 0 : f[i].w), 0)) / k; };
/** @param {Mark[]} L @param {number} max */
const marksW = (L, max) => { const f = marksFree(L, max); return L.reduce((s, m) => s + markFit(m, m.n != null ? f : max).w, 0) + 12 * Math.max(0, L.length - 1); };
/** счёт вызова в строку @param {string} key @param {Mark[]} L @param {number} x @param {number} y @param {number} max @param {number} a */
function marksDraw(key, L, x, y, max, a) {
  const fr = marksFree(L, max);
  L.forEach((m, j) => {
    const f = markFit(m, m.n != null ? fr : max), c = m.c || PIP_C;
    if (m.t) labelL(m.t, x, y + 1, 14, c, .95 * a, 700);
    else if (m.mul) { if (m.mul > 1) labelL('×' + m.mul, x, y + 1, 17 + Math.sin(G.T * 6), [255, 236, 170], a, 800); }
    else {
      if (m.ic) labelL(m.ic, x, y + 1, 14, c, a, 800);
      if (m.k != null) { bar(x + f.iw, y - 4, 150, 8, m.k, c, a); if (m.at) { const tx = x + f.iw + 150 * m.at; line(tx, y - 8, tx, y + 8, [255, 255, 255], .85 * a, 2); } }
      else pipRow(pipState(key + j, m.n || 0), x + f.iw, y, f.st, f.N, c, a, m.rec || 0);
    }
    x += f.w + 12;
  });
}
/** счёт шага под карточкой: p — кружки или полоса, items — кружки со значком (доля — дугой) или строчки с галочкой; высота строки
 * @param {Step} s @param {number} i @param {number} cx @param {number} y @param {number} W @param {number} a */
function countRow(s, i, cx, y, W, a) {
  if (s.on) return 0; let h = 0; const key = G.run + ':' + i + ':' + stepKey(s);
  if (s.p) {
    const [v, of] = s.p, S = pipState(key, of > PIP_N ? Math.floor(v / of * 100) : v);
    if (of > PIP_N) { const w = Math.min(260, W * .6), x = cx - w / 2; bar(x, y + 6, w, 7, v / of, PIP_C, a); pipFly({ ...S, fl: S.fl.slice(-1) }, () => [x + w * clamp(v / of, 0, 1), y + 9.5], PIP_C, 6, a); }
    else { const st = Math.min(22, W / of); pipRow(S, cx - st * of / 2, y + 10, st, of, PIP_C, a); }
    h += 22;
  }
  const L = s.items || []; if (!L.length) return h;
  if (L.every(o => o[0].length <= 4)) { // короткие — кружки со значком внутри
    const r = 14, st = Math.min(38, W / L.length), x = cx - st * (L.length - 1) / 2, S = pipState(key + 'i', L.filter(o => o[1]).length), Y = y + h + r + 2;
    L.forEach(([t, d, k], j) => {
      const px = x + st * j; if (d) glow(px, Y, r * 1.6, PIP_OK, .3 * a); ctx.fillStyle = rgb(d ? PIP_OK : [14, 12, 26], (d ? .3 : .6) * a); ctx.beginPath(); ctx.arc(px, Y, r, 0, TAU); ctx.fill();
      ring(px, Y, r, d ? PIP_OK : [235, 235, 245], (d ? .95 : .3) * a, d ? 2 : 1.4); if (!d && k) arc(px, Y, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(k, 0, 1), PIP_C, .95 * a, 3);
      label(t, px, Y + .5, t.length > 2 ? 11 : 13, d ? [215, 255, 235] : [235, 235, 245], .95 * a, 800);
    });
    const last = L.map((o, j) => o[1] ? j : -1).filter(j => j >= 0); pipFly(S, () => [x + st * (last[last.length - 1] || 0), Y], PIP_OK, r, a);
    return h + r * 2 + 6;
  }
  /** @type {Chip[]} */
  const C = L.map(([t, d]) => [(d ? '● ' : '○ ') + t, d ? [[77, 232, 155], .28] : [[14, 12, 26], .6], d ? [170, 245, 205] : [225, 228, 240]]);
  return h + chipRows(C, cx - W / 2, y + h + 1, W, 13, true, a) + 6;
}
// Задание — одна карточка под часами (раньше — стопка: выполненные и следующий отвлекали). Шаг: {t: что сделать
// словами, rx: рецепт значками, h: как (мелко), items: [[метка, есть]], p: [сколько, из], s: коротко — вспыхивает
// «✓ s», d: сделано}. В шапке — полоска шагов; испытания ★ — фишками под карточкой.
// tk — состояние панели у этапа (сбрасывать на новой эпохе), after — текст, когда все шаги сделаны.
/** @param {number} alpha @param {TaskPanel} tk @param {string} kicker @param {Step[]} steps @param {Star[]} stars @param {string} [after] */
function hudTask(alpha, tk, kicker, steps, stars, after) {
  if (!G.started) return;
  const ds = steps.map(s => !!s.d), ss = stars.map(s => s.st);
  const pd = tk.ds, ps = tk.ss || [];
  if (pd) {
    const j = ds.findIndex((d, k) => d && !pd[k]);
    if (j >= 0) { if (!Exam.lost(G.stage, steps[j].ex)) Talk.say({ k: 'flash', t: '✓ ' + steps[j].s, c: [140, 235, 170], d: FLASH_T, s: 0 }); tk.doneAt = G.T; hintCut(); Sfx.play('goal'); Known.add(stepKey(steps[j])); const pre = learntK(''); for (const k of G.taught) if (k.startsWith(pre)) Known.add(k); G.taught = []; }
    const w = ss.findIndex((v, k) => v === 1 && ps[k] !== 1);
    if (w >= 0) { Talk.say({ k: 'flash', t: '★ ' + stars[w].t, c: [255, 215, 110], d: FLASH_T, s: 0 }); Sfx.play('star'); }
  }
  tk.ds = ds; tk.ss = ss;
  const i = ds.indexOf(false), n = steps.length, cur = i < 0 ? null : steps[i], a = alpha, small = G.H < 720 || G.W < 520;
  const W = Math.min(440, G.W - 24), x0 = (G.W - W) / 2, pad = 12, GOLD = [255, 210, 122], GREEN = [150, 240, 185];
  // TASK_Y: ниже плашки часов (её низ на 46) с зазором — строка уровня не липнет к часам и знаниям (автор 04.12, урок 188)
  let y = TASK_Y;
  ctx.globalAlpha = 1;
  if (Exam.asking) { // здесь плашка вызова с кнопкой (урок 325)
    const r = byId('chal').getBoundingClientRect(); const b = r.height ? r.bottom : y + 150;
    G.taskY = b + 5; G.taskAt = G.T; G.taskRect = [r.left || (G.W - 440) / 2, y, r.width || 440, b - y]; G.taskRectAt = performance.now(); G.taskCur = null; return;
  }
  // шапка: эпоха и полоска шагов
  labelL(cur ? `${kicker} · ШАГ ${i + 1}/${n}` : `${kicker} · ✓ ВЫПОЛНЕНО`, x0 + 4, y + 8, 12, cur ? GOLD : GREEN, .9 * a, 800);
  const sw = Math.min(18, (W * .4) / n - 3);
  for (let k = 0; k < n; k++) {
    ctx.fillStyle = ds[k] ? rgb([77, 232, 155], .85 * a) : k === i ? rgb(GOLD, .95 * a) : rgb([255, 255, 255], .18 * a);
    ctx.beginPath(); ctx.roundRect(x0 + W - (n - k) * (sw + 3) + 3, y + 6, sw, 4, 2); ctx.fill();
  }
  y += 20;
  // текущий — раскрыт
  const gs = !cur || isTouch() ? [] : cur.g ? cur.g.split(' ') : gestOf(cur.t + ' ' + (cur.h || '')), gw = gs.length * 44; // не задано — по словам шага (урок 185) // что нажать — мышью, а не только словами (игрок 03.12, урок 174)
  const iw = W - pad * 2 - 30 - gw, tx = x0 + pad + 30;
  // задание сделано, «Проверка» ещё не встала: карточка говорит это и молчит о проверке: её экран сам всё скажет (уроки 143, 161)
  const SX = /** @type {any} */ (G.stage), soon = !!(cur && cur.ch && SX.examCh && SX.examCh(cur.ch) && SX.chap < cur.ch);
  const fr = soon && !!cur.free; // уровень назвал свободную игру перед проверкой — её и показать (урок 193)
  const title = wrapBal(soon && !fr ? 'Задание выполнено' : cur ? symText(cur.t) : after || 'Задание выполнено', 18, 800, iw); // шрифты крупнее (просьба 28.11: «шрифт везде маленький»)
  // строка «как» — пока этот шаг ни разу не сделан: потом игрок знает сам (подсказок — к нулю)
  const [t1, t2] = cur && cur.ht || [HELP_T1, HELP_T2]; // шаг под часами — свои пороги
  const stuck = soon ? 0 : taskStuck(tk, i, cur), open = stuck >= t1; // лестница «как»: стоит — раскрыть
  if (cur && stuck >= t2) taskHelp(tk, cur);
  if (cur && open && tk.h1 !== tk.hk) { tk.h1 = tk.hk; Tel.ev('help1', { t: cur.t, stuck: telR(stuck) }); }
  let hint = (!soon || fr) && cur && cur.h && (fr || open || !Known.has(stepKey(cur))) ? wrapText(symText(cur.h), 15, 500, iw) : [];
  if (small && !open && hint.length > 2) { hint = hint.slice(0, 2); hint[1] = hint[1].replace(/[\s,.;:—-]*\S*$/, '') + '…'; }
  const rx = !soon && cur && cur.rx; // счёта в карточке нет: он на поле под ней (countRow)
  const pic = !soon && cur && cur.pic, h = Math.max(gw ? 62 : 0, 12 + title.length * 23 + (rx ? 28 : 0) + (pic ? PIC_H + 4 : 0) + (hint.length ? 3 + hint.length * 19 : 0) + 10);
  ctx.fillStyle = rgb([14, 12, 26], .84 * a); ctx.beginPath(); ctx.roundRect(x0, y, W, h, 12); ctx.fill();
  const fl = open ? 1 - smooth(0, 2.5, stuck - t1) : 0; // раскрылась строка «как» — рамка вспыхивает
  ctx.strokeStyle = rgb(cur ? GOLD : GREEN, (.35 + .55 * fl) * a); ctx.lineWidth = 1 + 1.5 * fl; ctx.stroke();
  // номер шага в кружке
  ctx.fillStyle = rgb(cur && !soon ? GOLD : [77, 232, 155], .95 * a); ctx.beginPath(); ctx.arc(x0 + pad + 11, y + 12 + 10.5, 11, 0, TAU); ctx.fill();
  label(cur && !soon ? String(i + 1) : '✓', x0 + pad + 11, y + 12 + 11, 13, [20, 16, 30], a, 800);
  gs.forEach((g, j) => gestDraw(g, x0 + W - pad - gw + 24 + 44 * j, y + 30, g.startsWith('key:') ? 30 : 40, a * (.8 + .2 * Math.sin(G.T * 6 + j))));
  let cy = y + 12 + 10.5;
  title.forEach(l => { labelR(l, tx, cy, 18, [255, 255, 255], a, 800, 'left'); cy += 23; });
  cy -= 10.5;
  if (rx) { drawRecipe(rx, tx, cy + 4, a, true); cy += 28; }
  if (pic) { drawPic(pic, tx, cy + 3, a); cy += PIC_H + 4; }
  if (hint.length) { cy += 3; hint.forEach(l => { labelR(l, tx, cy + 9.5, 15, [200, 206, 228], .88 * a, 500, 'left'); cy += 19; }); }
  G.taskCard = [x0 + W / 2, y + h / 2, Math.hypot(W / 2, h / 2) + 4];
  G.taskBar = [x0 + W - n * (sw + 3) / 2, TASK_Y + 8, Math.max(26, n * (sw + 3) / 2 + 12)]; // полоска шагов (о ней — в кадре «Задание», урок 227)
  G.taskBox = [x0 + W / 2, y + h / 2, Math.min(W / 2, h) + 6]; // карточка шага: цель стоп-кадра о цели уровня (TASK_AT)
  y += h + 5;
  if (cur && !soon && !cur.wait) y += countRow(cur, i, (G.W) / 2, y + 2, W, a);
  // испытания ★; во время вызова их строк нет: место под карточкой — счёту вызова (урок 329)
  if (stars.length && !(cur && cur.wait && !soon)) {
    /** @type {Chip[]} */
    const st = stars.map(s => s.st === 1 ? ['★ ' + s.t, [[255, 215, 110], .26], [255, 225, 140]]
      : s.st < 0 ? ['✗ ' + s.t, [[255, 255, 255], .05], [150, 150, 165], true] : ['☆ ' + s.t, [[10, 9, 18], .62], [225, 228, 240]]);
    y += chipRows(st, x0, y + 1, W, 13, true, a) + 6;
  }
  G.taskY = y; G.taskAt = G.T; // низ панели — заголовок эпохи встаёт ниже
  if (a > .3) { G.taskRect = [x0, TASK_Y, W, y - TASK_Y]; G.taskRectAt = performance.now(); G.taskCur = { kicker, steps, stars, i, after }; }
  ctx.globalAlpha = 1;
}

// ---------- итоги уровня: ненавязчиво, сбоку, игру не останавливают ----------
// Уровень даёт tally(): { name, rows: [[подпись, значение]], auto: [сама, всего] | null, stars }.
// Здесь же: бонус за пройденный уровень и вехи (шаги, ★); доля Вселенной — только полоской, очков не даёт; рекорд — молча в таблицу.
const TALLY_T = 8, TALLY_ART = 14, LVL_BONUS = 500, STEP_PTS = 150, STAR_PTS = 300;
// ✦ переходят на следующий уровень: остаток ÷ CARRY_DIV (у каждого уровня свои цены — копилка не переносится целиком)
const CARRY_DIV = 10;
/** @param {Stage} st */
const carryOf = st => st.bal ? Math.floor(Math.max(0, st.bal()) / CARRY_DIV) : 0;
// Очки забега — за вехи, не за ✦: ✦ — только валюта уровня, и «копить или тратить» — честный выбор (закон не печатает очки).
// Шаг задания — STEP_PTS, испытание ★ — STAR_PTS (один раз за забег), пройденный уровень — LVL_BONUS.
/** @param {Stage} S */
function payMilestones(S) {
  if (!G.started || G.ended || !S.steps) return;
  if (S.paidRun !== G.run) { S.paidRun = G.run; S.paid = new Set(); S.mile = { st: 0, star: 0 }; }
  const paid = /** @type {Set<unknown>} */ (S.paid), m = /** @type {{ st: number, star: number }} */ (S.mile);
  // шаг-вызов (ex — ключ вызова), который не пройден, очков не даёт (урок 336)
  const sl = S.steps();
  for (const [i, s] of sl.entries()) if (s.d && !Exam.lost(S, s.ex)) { const k = (S.ep ?? '') + ':' + i + ':' + s.t.replace(/\d+/g, '#'); if (!paid.has(k)) { paid.add(k); m.st++; addScore(STEP_PTS); Tel.step(i, s, sl.length, /** @type {any} */ (S).ep ?? /** @type {any} */ (S).chap); } }
  for (const s of S.stars || []) if (s.st === 1 && !paid.has(s)) { paid.add(s); m.star++; addScore(STAR_PTS); Tel.ev('star', { t: s.t }); }
}
const Tally = {
  t: 0,
  // итоги пройденного уровня (из advance)
  /** @param {Stage} st */
  show(st) {
    payMilestones(st); // вехи последнего кадра (испытания «до конца») — в очки до итогов
    /** @type {TallyData} */
    const d = st.tally ? st.tally() : { name: st.name, rows: [] };
    const won = !st.failed, auto = won && d.auto && d.auto[1] > 0 ? clamp(d.auto[0] / d.auto[1], 0, 1) : null;
    if (won) addScore(LVL_BONUS);
    const lvl = Math.round(G.score - (st.scoreAt || 0));
    G.lv[G.stageI] = lvl; // строка забега в матрице рекордов
    /** @type {number | null} */
    let place = null;
    const secs = Math.floor(st.clock ?? st.t ?? 0), m = st.paidRun === G.run && st.mile || { st: 0, star: 0 };
    const off = !!st.cheated; // чит уровня — мимо таблиц
    if (!off) place = LB.add('run.' + st.key, { n: LB.name(), s: lvl, t: secs, d: Date.now() }).place;
    const uk = Math.floor(Uni.total(st));
    /** @type {TallyData['rows']} */
    const rows = [...d.rows];
    if (uk > 0) rows.push(['✦ от Вселенной', uk]);
    // последний уровень — нести ✦ некуда: строки «с собой» нет
    const carry = G.stageI < STAGES.length - 1 ? carryOf(st) : 0; if (carry > 0) rows.push([`✦ с собой (остаток ÷ ${CARRY_DIV})`, '+' + carry, 'tb']);
    const fw = /** @type {any} */ (st).failWhy; // уровень знает, чего не хватило («Адроны» №5)
    rows.push(won ? ['уровень пройден', '+' + LVL_BONUS, 'tb'] : [fw ? `не хватило: ${fw}` : 'уровень не пройден', 'без бонуса', 'tx']);
    if (m.st) rows.push([`шаги задания × ${m.st}`, '+' + m.st * STEP_PTS, 'tb']);
    if (m.star) rows.push([`испытания ★ × ${m.star}`, '+' + m.star * STAR_PTS, 'tb']);
    rows.push(['очки за уровень', fmtScore(lvl), 'tl'], ['всего', fmtScore(G.score), 'tt']);
    this.note(`УРОВЕНЬ ${G.stageI + 1} · ${won ? 'ПРОЙДЕН' : /** @type {any} */ (st).failWhy ? 'ВСЕЛЕННАЯ НЕ ЖДЁТ' : 'ВРЕМЯ ВЫШЛО'}`, d.name, rows, d.stars || [], place, d.foot || '', auto, d.svg, d.rec);
    if (!off) this.world(st.key, lvl, secs, m.star);
    let sd = null; try { const l = st.steps ? st.steps() : []; sd = [l.filter(s => s.d).length, l.length]; } catch (e) { /* шагов нет */ }
    Tel.ev('level_end', { won, why: fw || null, secs, score: lvl, stars: m.star, st: (d.stars || []).map(s => [s.t, s.st]), steps: sd,
      throws: Tel.c.throw || 0, cancels: Tel.c.cancel || 0, ...Tel.fps(), zoom: telR(G.zoom || 1, 2), auto: auto == null ? null : telR(auto, 2), cheated: !!st.cheated });
  },
  /** номер сводки: место в мире дописывается только в ту, к которой относится */
  seq: 0,
  // очки уровня — в общую таблицу уровня; место в мире — строкой в итогах, если они ещё на экране
  /** @param {string} key @param {number} lvl @param {number} secs @param {number} stars */
  async world(key, lvl, secs, stars) {
    const seq = this.seq;
    if (!(await Online.sendLevel(key, lvl, secs, stars))) return;
    const l = await Online.topLevel(key, 100), me = Online.name().toLowerCase();
    const i = l ? l.findIndex(r => r.name.toLowerCase() === me) : -1;
    if (i < 0 || seq !== this.seq) return;
    const el = byId('tally'), row = `<div class="tr">${i === 0 ? '🌍 лучший в мире на этом уровне' : `🌍 #${i + 1} в мире на этом уровне`}</div>`;
    el.insertAdjacentHTML('beforeend', row);
    const end = document.getElementById('endtl'); if (end && end.innerHTML) end.insertAdjacentHTML('beforeend', row); // конец игры уже скопировал итоги
  },
  // любая сводка сбоку: шапка, имя, строки [подпись, значение, класс], ★, место в таблице, сноска, доля Вселенной
  /** @param {string} kick @param {string} name @param {TallyData['rows']} rows @param {Star[]} stars @param {number | null} place @param {string} [foot] @param {number | null} [auto] @param {string} [svg] @param {string} [rec] */
  note(kick, name, rows, stars, place, foot, auto, svg, rec) {
    const row = (/** @type {TallyData['rows'][number]} */ [k, v, c = 'tx']) => `<div class="${c}"><span>${k}</span><b>${v}</b></div>`;
    const el = byId('tally'); this.seq++;
    el.innerHTML = `<div class="tk">${kick}</div><div class="tn">${name}</div>` +
      (auto != null ? `<div class="ta"><i style="width:${Math.round(auto * 100)}%"></i><span>Вселенная: ${Math.round(auto * 100)} %</span></div>` : '') +
      rows.map(row).join('') +
      (stars && stars.length ? `<div class="ts">${stars.map(s => `<em class="${s.st === 1 ? 'y' : 'n'}">${s.st === 1 ? '★' : '✗'} ${s.t}</em>`).join('')}</div>` : '') +
      (svg ? `<div class="tp">${svg}</div>` : '') + (rec ? `<div class="tr">${rec}</div>` : '') +
      (place === 0 ? '<div class="tr">🏆 рекорд</div>' : place != null ? `<div class="tr">#${place + 1} в таблице</div>` : '') +
      (foot ? `<div class="tf">${foot}</div>` : '');
    el.classList.toggle('art', !!svg); // с портретом — выше ленты следующего уровня и целиком на экране (урок 154)
    el.classList.add('on'); this.t = svg ? TALLY_ART : TALLY_T; // портрет рассматривают
  },
  /** @param {number} dt */
  tick(dt) {
    if (this.t <= 0) return;
    const el = byId('tally');
    if ((this.t -= dt) <= 0) { el.classList.remove('on'); return; }
    // на узком экране — компактно под панелью задания (и под карточкой открытия, если она видна)
    if (G.W <= 700) {
      const cd = byId('card'), cv = +cd.style.opacity > 0 && !cd.classList.contains('side') && !cd.classList.contains('big');
      el.style.top = Math.max(60, (G.taskY || 0) + 10 + (cv ? cd.offsetHeight + 8 : 0)) + 'px';
    } else el.style.top = '';
  },
};

// ---------- Счётчик «Во Вселенной»: сколько чего сейчас в мире — числом (общий для уровней) ----------
// Уровень даёт строки { k, sym, c, n, seen }: k — ключ, sym — подпись, c — цвет, n — сколько сейчас, seen — открыто ли
// (не открытое — «?», без числа). Число изменилось — оно на COUNT_FL с вспыхивает (больше — зелёным, меньше — красным),
// а справа на миг всплывает разница «+2» / «−1». Столбцом (draw) или одной строкой (line = true, узкий экран).
const COUNT_FL = 1.2;
/** @typedef {{ k: string, sym: string, c: RGB, n: number, seen: boolean }} CountRow */
const Counts = {
  /** @type {Map<string, { n: number, d: number, t: number }>} */ last: new Map(),
  /** @type {Stage | null} */ of: null,
  /** число строки и его последняя перемена: d — на сколько, a — яркость вспышки 0…1 @param {string} k @param {number} n */
  note(k, n) {
    if (this.of !== G.stage) { this.last.clear(); this.of = G.stage; } // новый уровень — без чужих вспышек
    const r = this.last.get(k);
    if (!r) { this.last.set(k, { n, d: 0, t: -9 }); return { d: 0, a: 0 }; }
    if (n !== r.n) { r.d = n - r.n; r.n = n; r.t = G.T; }
    return { d: r.d, a: clamp(1 - (G.T - r.t) / COUNT_FL, 0, 1) };
  },
  /** @param {string} title @param {CountRow[]} rows @param {number} x @param {number} y @param {number} alpha @param {boolean} [line] */
  draw(title, rows, x, y, alpha, line = false) {
    ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.globalAlpha = alpha * .9; ctx.font = '600 10px system-ui,sans-serif'; ctx.fillStyle = 'rgba(220,225,240,.6)'; ctx.fillText(title, x, y);
    let cx = x + ctx.measureText(title).width + 12;
    // столбиком числа — в колонку за самым длинным символом (формулы «Молекул»: NH₂CH₂COOH), не ближе 30 px
    ctx.font = '600 12px system-ui,sans-serif';
    const cw = Math.max(30, ...rows.map(R => R.seen ? ctx.measureText(R.sym).width + 8 : 0));
    rows.forEach((R, i) => {
      const { d, a } = this.note(R.k, R.n), up = d > 0, fc = R.seen && a > 0 ? mixc([235, 240, 250], up ? [140, 235, 170] : [255, 140, 120], a) : [235, 240, 250];
      const ry = line ? y : y + 16 + i * 16, sx = line ? cx : x;
      ctx.globalAlpha = alpha * (R.seen ? 1 : .45);
      ctx.font = '600 12px system-ui,sans-serif'; ctx.fillStyle = rgb(R.c, 1); ctx.fillText(R.seen ? R.sym : '?', sx, ry);
      if (!R.seen) { if (line) cx += 22; return; }
      const nx = line ? sx + ctx.measureText(R.sym).width + 4 : x + cw;
      ctx.font = `800 ${line ? 12 : 13}px system-ui,sans-serif`; ctx.fillStyle = rgb(fc, 1); ctx.fillText(String(R.n), nx, ry);
      const nw = ctx.measureText(String(R.n)).width;
      if (d && a > 0) { ctx.globalAlpha = alpha * a; ctx.font = '700 10px system-ui,sans-serif'; ctx.fillStyle = rgb(up ? [140, 235, 170] : [255, 140, 120], 1); ctx.fillText(up ? `+${d}` : `−${-d}`, nx + nw + 4, ry - 4 * (1 - a)); }
      if (line) cx = nx + nw + 14;
    });
    ctx.restore();
  },
};

// ---------- Законы Вселенной: чему научил — работает без тебя и понемногу приносит ✦ ----------
// Строка на каждый закон уровня («Сформировать закон»): ровный доход rate (✦/мин, выплачивается по 1 ✦) и всё, что принесла.
// События, за которые Вселенная платит и так (её барионы, вспышки e⁺e⁻, снятые распады…), идут через pay() —
// в ту же строку. Сводка — справа (#uni); в итогах уровня — «✦ от Вселенной».
// Уровень может дать uniOn(k) — работает ли это сейчас — и uniPop(k) — где показать «+1 ✦».
// Закон — тумблер: щелчок по строке выключает/включает его (S.uniOff), уровень спрашивает Uni.off(S, k) там, где закон действует,
// и может дать uniSet(k, on) — что поменять в мире. Уровень (эпоха) завершён — все законы снова включены.
const UNI_WIN = 60, UNI_LVL = 3; // UNI_LVL — ✦/мин от закона на уровнях после частиц (их события платят ещё)
// Вселенная платит, пока ты играешь: UNI_AFK секунд без касания, клавиши, колеса — законы работают, но ✦ не приносят
// (раньше пока эпоха не закрыта, можно было уйти от игры на ×4 и вернуться к бесконечной копилке — а ÷10 из неё — в следующий уровень)
const UNI_AFK = 30;
// доход закона — меткой в углу (кнопки лавки, сцены «Закон сформирован»), а не фразой в каждом тексте (автор 03.12, урок 161)
/** @param {number} [n] */
const pmTag = n => n && n > 0 ? `<s class="pm">+${fmtPm(n)} ✦/мин</s>` : '';
const afk = () => G.inT != null && G.T - G.inT > UNI_AFK;
/** @type {RGB} */
const UNI_C = [140, 235, 170];
const Uni = {
  /** научено (повторно — уровень выше, rate — новый общий доход строки, ✦/мин)
   * @param {Stage} S @param {string} k @param {string} ic @param {string} name @param {number} [rate] @returns {UniRow} */
  learn(S, k, ic, name, rate = 0) {
    const L = S.uni || (S.uni = []);
    let r = L.find(x => x.k === k);
    if (!r) L.push(r = { k, ic, name, lv: 0, rate: 0, acc: 0, kn: 0, en: 0, n: 0, t0: G.T, fl: G.T, log: [] });
    r.lv++; r.rate = rate; r.fl = G.T; Tel.ev('law', { k, name, lv: r.lv });
    if (S.uniOff && S.uniOff.delete(k) && S.uniSet) S.uniSet(k, true); // научил заново — закон снова работает
    return r;
  },
  /** Вселенная сработала сама: +v ✦ уровню (en — ⚡, только для сводки)
   * @param {Stage} S @param {string} k @param {number} v @param {number} [en] */
  pay(S, k, v, en = 0) {
    if (afk()) return;
    S.kn = (S.kn || 0) + v;
    const r = S.uni && S.uni.find(x => x.k === k); if (!r || this.off(S, k)) return; // выключенный закон себе не пишет
    r.kn += v; r.en += en; r.n++; r.fl = G.T;
    if (v) { r.log.push([G.T, v]); if (r.log.length > 400) r.log.splice(0, r.log.length - 300); } // строку не смотрят — журнал всё равно не растёт без предела
  },
  /** @param {Stage} S @param {string} k */
  on(S, k) { return !this.off(S, k) && (!S.uniOn || S.uniOn(k)); },
  /** игрок выключил закон @param {Stage} S @param {string} k */
  off(S, k) { return !!(S && S.uniOff && S.uniOff.has(k)); },
  /** тумблер строки (на финише уровня не переключается — там все включены) @param {Stage} S @param {string} k */
  toggle(S, k) {
    if (!S || S.doneAt != null || !(S.uni || []).some(r => r.k === k)) return;
    const L = S.uniOff || (S.uniOff = new Set()), on = L.has(k);
    if (on) L.delete(k); else L.add(k);
    if (S.uniSet) S.uniSet(k, on);
    const r = /** @type {UniRow} */ ((S.uni || []).find(x => x.k === k)); r.fl = G.T;
    Sfx.play(on ? 'upgrade' : 'fizzle');
    // первое выключение за жизнь имени — стоп-кадр: что выключилось, что из этого следует и зачем (автор 04.12, урок 191).
    // Уровень с надписями без паузы (captionEl, «Частицы») — надпись у строки закона, раз за жизнь (урок 227)
    const Sc = /** @type {any} */ (S);
    if (!on && Sc.captionEl) Sc.captionEl(`#uni .ur[data-k="${k}"]`, `Закон «${r.name}» выключен, ✦ он не приносит.\n${isTouch() ? 'Коснись строки' : 'Щёлкни по строке'}, чтобы включить снова.`, undefined, 'lawoff');
    else if (!on) Spot.show({ x: 0, y: 0, sel: `#uni .ur[data-k="${k}"]` }, 'Закон выключен', `Закон «${r.name}» выключен, ✦ он не приносит.\n${isTouch() ? 'Коснись строки' : 'Щёлкни по строке'}, чтобы включить снова.`, 0, null, true); // сам нажал — сразу
  },
  /** уровень завершён — все законы снова работают @param {Stage} S */
  allOn(S) {
    if (!S.uniOff || !S.uniOff.size) return;
    for (const k of [...S.uniOff]) { S.uniOff.delete(k); if (S.uniSet) S.uniSet(k, true); }
  },
  /** ровный доход: копится и выплачивается по 1 ✦ @param {Stage} S @param {number} dt */
  tick(S, dt) {
    if (S.doneAt != null) this.allOn(S);
    for (const r of S.uni || []) {
      if (!r.rate || !this.on(S, r.k) || (r.acc += r.rate / 60 * dt) < 1) continue;
      r.acc -= 1; this.pay(S, r.k, 1);
      if (!(S.uniPop && S.uniPop(r.k)) && !Fly.fromEl(`#uni .ur[data-k="${r.k}"]`, 1)) Fly.fromEl('#uni .uh', 1); // не на виду — искра из строки закона (свёрнута на телефоне — из фишки)
    }
  },
  /** всего принесла Вселенная на уровне @param {Stage} S */
  total(S) { return (S.uni || []).reduce((s, r) => s + r.kn, 0); },
  /** ✦/мин строки: не меньше ровного дохода; события — за последнюю минуту @param {Stage} S @param {UniRow} r */
  perMin(S, r) {
    if (!this.on(S, r.k)) return 0;
    const t0 = G.T - UNI_WIN; while (r.log.length && r.log[0][0] < t0) r.log.shift();
    const win = clamp(G.T - r.t0, 20, UNI_WIN), ev = r.log.reduce((s, e) => s + (e[0] >= G.T - win ? e[1] : 0), 0) * 60 / win;
    return Math.max(r.rate, ev);
  },
  /** @param {HTMLElement & { _h?: string }} el */
  render(el) {
    const S = G.stage, L = (S && S.uni) || [];
    if (!G.started || G.ended || !L.length) { el.style.display = 'none'; return; }
    let tot = 0;
    const fin = S.doneAt != null;
    const rows = L.map(r => {
      const pm = this.perMin(S, r), dis = this.off(S, r.k); tot += pm;
      const got = `+${Math.floor(r.kn)} ✦` + (r.en >= 1 ? ` <s>+${Math.round(r.en)} ⚡</s>` : '');
      const how = dis ? 'выключен' : pm ? `${fmtPm(pm)} ✦ в минуту` : 'сейчас не работает';
      return `<div data-k="${r.k}" class="ur${G.T - r.fl < .6 ? ' fl' : ''}${pm ? '' : ' off'}${dis ? ' dis' : ''}${fin ? '' : ' tg'}" title="${r.name}: ${how} · принесла ${Math.floor(r.kn)} ✦${fin ? '' : ` · щелчок: ${dis ? 'включить' : 'выключить'}`}">` +
        `<span class="ic">${r.ic}</span><b>${r.name}${r.lv > 1 ? ` <small>×${r.lv}</small>` : ''}</b><em>${got}</em><u class="sw${dis ? '' : ' on'}"></u>` +
        `<i>${dis ? 'выключен (щелчок включает)' : pm ? fmtPm(pm) + '/мин' : 'не сейчас'}</i></div>`;
    }).join('');
    const html = `<div class="uh" title="Законы Вселенной"><span>Законы Вселенной</span><span class="un">Законы · ${L.length}</span><em>${afk() ? 'ждут тебя' : `+${fmtPm(tot)} ✦/мин`}</em></div>` + rows;
    if (el._h !== html) { el._h = html; el.innerHTML = html; }
    // над лавкой (она бывает в два ряда) и не налезая на сетку кодекса сверху
    const sh = byId('shop'), cx = byId('codex');
    const st = /** @type {Stage} */ (G.stage), rh = st.restH ? st.restH() : 34; // и над строками уровня над лавкой (часы, остаток, счёт букв; уроки 133, 134)
    const bot = Math.max(G.W <= 700 ? 96 : 110, sh.style.display === 'none' ? 0 : G.H - sh.getBoundingClientRect().top + 14 + rh);
    const cb = cx.style.display === 'none' ? 0 : cx.getBoundingClientRect().bottom;
    el.style.bottom = bot + 'px'; el.style.maxHeight = Math.max(60, G.H - cb - 10 - bot) + 'px';
    el.style.display = '';
  },
};
const fmtPm = (/** @type {number} */ v) => v >= 10 || v === Math.round(v) ? String(Math.round(v)) : v.toFixed(1).replace('.', ',');

// ---------- подсказок — к нулю: что игрок уже видел, помним навсегда (между забегами и после обучения) ----------
// Known — разовые события (сообщение-урок, стоп-кадр, строка «зачем это», шаг задания): было — больше не показываем.
// Tips — подсказки, что рисуются, пока нужны (строка у детектора, призрачный жест): гаснут по делу — когда игрок
// TIP_DO раз сделал то, о чём подсказка (Tips.did), а запасной таймер — TIP_T секунд показа за всю историю игрока.
// Ключ — сам текст (числа в нём не различаем). Кнопка «?» (H) возвращает подсказки текущего уровня (Tips.again).
const TIP_T = 45, TIP_DO = 2;
/** @param {string} k @param {any} def */
const loadJ = (k, def) => { try { return JSON.parse(localStorage.getItem(k) || '') ?? def; } catch (e) { return def; } };
/** @param {string} k @param {any} v */
const saveJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* без хранилища */ } };
// Игрок — по имени (просьба игрока 29.11, урок 66): память обучения, кодекс и подсказки свои у каждого имени в этом
// браузере. Новое имя (не из списка proto.names) — новичок с чистой памятью; вернулся к старому — его память. Без имени —
// прежние ключи без суффикса; первый, кто назвался, забирает их себе (память прежних версий не теряется).
const WHO_KEYS = ['proto.known', 'proto.tipd', 'proto.tipw', 'protoCodex', 'proto.tut', 'proto.save'];
const Who = {
  n: '', // ключ игрока: имя строчными; '' — без имени
  /** @type {string[]} */ names: [],
  init() {
    let nm = ''; try { nm = localStorage.getItem('proto.name') || ''; } catch (e) { /* без хранилища */ }
    const n = nm.trim().toLowerCase(), L = loadJ('proto.names', null);
    this.names = Array.isArray(L) ? L : [];
    if (n && !this.names.includes(n)) this.adopt(n); // прежняя версия: имя есть, списка нет — память его
    this.n = n;
  },
  /** ключ хранилища этого игрока @param {string} k */
  key(k) { return this.n ? k + '@' + this.n : k; },
  /** завести имя; первое в браузере забирает память без имени @param {string} n */
  adopt(n) {
    if (!this.names.length) for (const k of WHO_KEYS) try {
      const v = localStorage.getItem(k); if (v !== null && localStorage.getItem(k + '@' + n) === null) localStorage.setItem(k + '@' + n, v);
    } catch (e) { /* без хранилища */ }
    this.names.push(n); saveJ('proto.names', this.names);
  },
  /** сменить игрока; true — имя новое (чистая память) @param {string} name */
  use(name) {
    const n = name.trim().toLowerCase(); if (!n || n === this.n) return false;
    const fresh = !this.names.includes(n), had = this.names.length > 0; if (fresh) this.adopt(n);
    this.n = n; Known.load(); Tips.load(); if (typeof Codex !== 'undefined') Codex.load();
    return fresh && had;
  },
};
Who.init();
// Что игрок уже видел. Обучение (стоп-кадры, ленты глав, подсказки, надписи note: урок 227) — на забег: в новом забеге снова (просьба
// игрока 29.11: «каждый забег, пока не сделал»). Сделанное (шаг задания сделан — строки «как» нет, школа жестов
// пройдена, строка управления, «проведён к кодексу») — на всю жизнь игрока, у каждого имени своё.
const RUN_K = /^(spot|chap|hint|msg|note):/;
const Known = {
  s: /** @type {Set<string>} */ (new Set(loadJ(Who.key('proto.known'), []))),
  r: /** @type {Set<string>} */ (new Set()), // на забег
  load() { this.s = new Set(loadJ(Who.key('proto.known'), [])); },
  /** новый забег — обучение снова */
  newRun() { this.r.clear(); },
  /** @param {string} k */
  of(k) { return RUN_K.test(k) ? this.r : this.s; },
  /** @param {string} k */
  has(k) { return this.of(k).has(k); },
  /** @param {string} k */
  add(k) { const s = this.of(k); if (s.has(k)) return; s.add(k); if (s === this.s) saveJ(Who.key('proto.known'), [...s]); },
  /** впервые? — и запомнить @param {string} k */
  first(k) { if (this.has(k)) return false; this.add(k); return true; },
  /** забыть (кнопка «?») @param {string} k */
  forget(k) { const s = this.of(k); if (s.delete(k) && s === this.s) saveJ(Who.key('proto.known'), [...s]); },
  /** забыть всё с началом pre (кнопка «?»: усвоенное уровня) @param {string} pre */
  forgetAll(pre) { const n = this.s.size; for (const k of [...this.s]) if (k.startsWith(pre)) this.s.delete(k); if (this.s.size !== n) saveJ(Who.key('proto.known'), [...this.s]); },
};
// Подсказки: сколько на экране — на забег (в новом забеге снова), сколько раз сделал — на всю жизнь игрока
const Tips = {
  m: /** @type {Record<string, number>} */ ({}), last: /** @type {Record<string, number>} */ ({}),
  d: /** @type {Record<string, number>} */ (loadJ(Who.key('proto.tipd'), {})), w: /** @type {Record<string, string>} */ (loadJ(Who.key('proto.tipw'), {})),
  load() { this.m = {}; this.last = {}; this.d = loadJ(Who.key('proto.tipd'), {}); this.w = loadJ(Who.key('proto.tipw'), {}); },
  newRun() { this.m = {}; this.last = {}; },
  /** показать ли подсказку сейчас (вызывать каждый кадр, пока она на экране) @param {string} key */
  ok(key) {
    if (Talk.blocked()) return false; // под стоп-кадром и лентой строки подсказок молчат (Talk)
    const k = key.replace(/\d+/g, '#'), s = this.m[k] || 0; if (s >= TIP_T || (this.d[k] || 0) >= TIP_DO) return false;
    if (!this.w[k] && G.stage) { this.w[k] = G.stage.key; saveJ(Who.key('proto.tipw'), this.w); } // чей уровень — для «?»
    const l = this.last[k]; this.last[k] = G.T; if (l === undefined) Tel.tip(key);
    this.m[k] = s + (l === undefined ? 0 : clamp(G.T - l, 0, .1));
    return true;
  },
  /** игрок сделал то, о чём подсказка @param {string} key */
  did(key) { const k = key.replace(/\d+/g, '#'); if ((this.d[k] || 0) >= TIP_DO) return; this.d[k] = (this.d[k] || 0) + 1; saveJ(Who.key('proto.tipd'), this.d); },
  /** «?»: подсказки уровня — снова @param {string} stage */
  again(stage) {
    for (const k of Object.keys(this.w)) if (this.w[k] === stage) { delete this.m[k]; delete this.d[k]; }
    saveJ(Who.key('proto.tipd'), this.d);
  },
};
// Подсказка в мире держит одну цель (автор 30.11: «обучающие круги и тултипы скачут по всему экрану»): кольцо не
// перескакивает каждый кадр на ближайшее тело, а держится за прежнее, пока оно живо и годится; строка подсказки — на одном
// месте у низа поля, а не бежит за движущимся телом
const Pin = {
  /** @type {Record<string, any>} */ m: {},
  /** @param {string} k @param {(o: any) => boolean} keep прежняя цель ещё годится? @param {() => any} find новая цель */
  get(k, keep, find) { const o = this.m[k]; if (o && !o.dead && keep(o)) return o; return (this.m[k] = find() || null); },
};
/** строка подсказки «как»: в полосе, когда она свободна @param {string} t @param {number} al @param {string} [g] жест (hintIcons) @param {boolean} [hot] */
function tipLine(t, al, g = '', hot = undefined) { if (!laneBusy()) laneDraw('', t, [255, 255, 255], al, false, g, hot); }
/** сообщение-урок: раз за забег; длинное висит, пока читают (15 знаков в секунду) @param {string} key @param {string} text @param {number} [dur] */
function tipMsg(key, text, dur = Math.max(MSG_T, text.length / 15)) { if (Known.first('msg:' + key)) msg(text, dur); }

let msgT = 0, lastMsg = '';
// полоса сообщения держится MSG_T с (просьба 28.11: 3,8 с — не успевали прочесть); короче — только отклик на клавишу (звук, ×4)
const MSG_T = 6.5;
/** @param {string} t @param {number} [dur] */
function msg(t, dur = MSG_T) {
  lastMsg = t;
  const it = /** @type {TalkItem} */ ({ k: 'msg', t, d: dur, s: 0 });
  if (dur < 3) { if (Talk.cur) Talk.q.unshift(Talk.cur); Talk.q.unshift(it); Talk.cur = null; Talk.gap = 0; Talk.next(); return; } // отклик на клавишу — сразу, прерванная реплика договорит после
  Talk.say(it);
}
// Отклик на пройденную часть: зовётся каждый кадр, пока новая часть ch ждёт своей ленты; срабатывает раз
/** @param {any} S уровень @param {number} ch @param {string} was имя главы, если она пройдена целиком ('' — та же глава) */
function chapPraise(S, ch, was) {
  if (!S.chap || S.praised === ch) return; S.praised = ch;
  Talk.praise(was ? `${was} пройдена!` : 'Отлично!', !!was);
}
/** полоса сообщения на экране @param {string} t */
function showMsg(t) {
  const el = byId('msg');
  const gi = gestHtml(t); if (gi) el.innerHTML = gi + t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); else el.textContent = t; el.style.opacity = '1'; // значки мыши (урок 185)
  msgPlace(el);
}
/** место сообщения: под карточкой задания, а в идущем вызове — и под плашкой времени (урок 326) @param {HTMLElement} el */
function msgPlace(el) {
  let y = Math.max(G.H * .2, (G.taskY || 0) + 14, hudLow() && hudLow() + 8);
  if (G.W <= 700 && Tally.t > 0) { const r = byId('tally').getBoundingClientRect(); if (r.height) y = r.bottom + 8; } // и не поверх итогов
  const t = Math.round(y) + 'px'; if (el.style.top !== t) el.style.top = t;
}
// ---------- Голос игры: посреди экрана одна реплика за раз (автор 30.11: «два типа подсказок не должны закрывать друг друга,
// машина подсказок строго последовательная с очередью») ----------
// Полоса сообщений (msg) и вспышка шага («✓ …», «★ …») идут строго по очереди. Стоп-кадр (Spot) и лента (Cine) важнее:
// пока они на экране, текущая реплика спрятана и стоит, потом договаривает. Строки подсказок (Tips) и «зачем это» (Hint)
// под ними молчат. Ждут несколько — каждая короче (MSG_Q), чтобы очередь не копилась.
const MSG_Q = 3.5, TALK_GAP = .3, FLASH_T = 1.8;
// Похвала за главу или её часть (игрок 03.12, урок 174): крупно, с лучами; строка «✓ шаг» встаёт под неё, а не в очередь
const PRAISE_T = 2.8;
/** @typedef {{ k: 'msg' | 'flash' | 'praise', t: string, d: number, s: number, c?: RGB, sub?: string, big?: boolean }} TalkItem */
/** плашка времени вызова сейчас на экране: её низ, иначе 0 */
const hudLow = () => Math.abs(G.T - Exam.hudAt) < .3 ? Exam.hudB : 0;
/** где вспышка шага и похвала: сразу под карточкой задания, а не на детекторе (урок 325); в идущем вызове — под плашкой времени (урок 326) */
const talkY = () => Exam.asking ? (G.taskY || 0) + 34 : Math.max(Math.min((G.T - (G.taskAt ?? -9) < .3 ? G.taskY || 0 : 110) + 34, G.H * .33), hudLow() && hudLow() + 28);
const Talk = {
  q: /** @type {TalkItem[]} */ ([]), cur: /** @type {TalkItem | null} */ (null), gap: 0,
  blocked() { return Spot.on || Cine.on; },
  /** @param {TalkItem} it */
  say(it) {
    if (it.k === 'flash' && this.cur && this.cur.k === 'praise' && !this.cur.sub) { this.cur.sub = it.t; return; }
    if ((this.cur && this.cur.t === it.t) || this.q.some(x => x.t === it.t)) return; this.q.push(it); if (!this.cur && this.gap <= 0) this.next();
  },
  /** похвала — сразу: прежняя вспышка шага становится её второй строкой @param {string} t @param {boolean} big глава пройдена */
  praise(t, big) {
    if (this.blocked()) return;
    const c = this.cur, sub = c && c.k === 'flash' ? c.t : '';
    if (c && c.k === 'msg') { this.q.unshift(c); byId('msg').style.opacity = '0'; }
    this.cur = { k: 'praise', t, d: PRAISE_T, s: 0, sub, big }; if (big) Sfx.play('segment');
  },
  next() {
    if (this.blocked() || this.cur) return;
    const it = this.cur = this.q.shift() || null; if (!it) return;
    if (it.k === 'msg') { showMsg(it.t); msgT = it.d - it.s; }
  },
  /** зовётся каждый кадр, и когда время стоит (иначе реплика не спряталась бы под стоп-кадр) @param {number} dt */
  tick(dt) {
    const el = byId('msg'), it = this.cur;
    if (this.blocked()) { if (el.style.opacity !== '0') el.style.opacity = '0'; if (it && it.k === 'praise') this.cur = null; return; } // похвала не догоняет после паузы
    if (!it) { if ((this.gap -= dt) <= 0) this.next(); return; }
    if (it.k === 'msg' && el.style.opacity !== '1') showMsg(it.t); // стоп-кадр снят — договаривает
    const lim = this.q.length ? Math.min(it.d, Math.max(it.d > MSG_T ? it.d * .6 : MSG_Q, it.s)) : it.d; // длинная в очереди — всё равно дольше короткой
    it.s += dt; if (it.k === 'msg') { msgT = Math.max(0, lim - it.s); msgPlace(el); }
    if (it.s >= lim) { if (it.k === 'msg') el.style.opacity = '0'; this.cur = null; this.gap = TALK_GAP; }
  },
  // вспышка шага: крупно посреди экрана, всплывает и гаснет
  draw() {
    const it = this.cur; if (!it || it.k === 'msg' || this.blocked() || !G.started) return;
    const k = it.s / it.d;
    if (it.k === 'praise') { this.drawPraise(it, k); return; }
    label(it.t, G.W / 2, talkY() - 8 * k, 20, it.c || [255, 255, 255], (1 - smooth(.6, 1, k)) * smooth(0, .08, k), 800);
    ctx.globalAlpha = 1;
  },
  /** @param {TalkItem} it @param {number} k */
  drawPraise(it, k) {
    const x = G.W / 2, y = talkY() + 8, a = smooth(0, .08, k) * (1 - smooth(.8, 1, k)), R = Math.min(G.W, G.H) * (it.big ? .2 : .12), w = smooth(0, .5, k);
    glow(x, y, R * 1.3, FLY_C, .16 * a);
    for (let i = 0; i < (it.big ? 28 : 16); i++) { // лучи и искры от центра
      const an = i * 2.399963 + .2, r1 = R * w * (.55 + .45 * ((i * 37) % 10) / 10), q = 1 - smooth(.35, .75, k);
      line(x + Math.cos(an) * r1 * .7, y + Math.sin(an) * r1 * .7, x + Math.cos(an) * r1, y + Math.sin(an) * r1, FLY_C, .8 * q, 2.5);
      if (it.big && i % 4 === 0) label('★', x + Math.cos(an) * r1 * 1.12, y + Math.sin(an) * r1 * 1.12, 16, FLY_C, q, 800);
    }
    ring(x, y, R * w, FLY_C, .6 * (1 - w), 3);
    let px = (it.big ? 30 : 24) * (1 + .25 * (1 - smooth(0, .12, k))); ctx.font = `800 ${px}px system-ui,sans-serif`;
    px = Math.min(px, px * (G.W - 32) / ctx.measureText(it.t).width);
    label(it.t, x, y - 6, px, FLY_C, a, 800);
    if (it.sub) label(fitText(it.sub, 16, 700, G.W - 32), x, y + 24, 16, [140, 235, 170], a, 700);
    ctx.globalAlpha = 1;
  },
  clear() { this.q = []; this.cur = null; this.gap = 0; msgT = 0; byId('msg').style.opacity = '0'; },
};

// ---------- «зачем это»: часть экрана появилась впервые — одна строка рядом с ней ----------
// По одной за раз, HINT_T секунд; at() — точка на экране и сторона подписи (1 — ниже точки, −1 — выше), null — пока некуда показать
const HINT_T = 4.2;
/** @typedef {{ text: string, at: () => [number, number, number] | null, t: number }} HintItem */
const Hint = {
  seen: /** @type {Set<string>} */ (new Set()), q: /** @type {HintItem[]} */ ([]), cur: /** @type {HintItem | null} */ (null),
  /** @param {string} key @param {string} text @param {() => [number, number, number] | null} at */
  once(key, text, at) { if (this.seen.has(key) || Known.has('hint:' + key)) return; this.seen.add(key); Known.add('hint:' + key); this.q.push({ text, at, t: 0 }); },
  /** @param {number} dt */
  tick(dt) {
    if (!this.cur) this.cur = this.q.shift() || null;
    if (this.cur && (this.cur.t += dt) > HINT_T) this.cur = null;
  },
  draw() {
    const h = this.cur; if (!h || !G.started || G.paused || Talk.blocked() || (Talk.cur && Talk.cur.k === 'praise')) return; // похвала важнее
    const p = h.at(); if (!p) return;
    const [x, y, side] = p, a = smooth(0, .3, h.t) * (1 - smooth(HINT_T - .6, HINT_T, h.t)), px = 13;
    const gs = gestOf(h.text), gw = gs.length ? gestW(gs, 22) + 6 : 0; // какой кнопкой (урок 185)
    const txt = fitText(h.text, px, 700, G.W - 40 - gw), w = ctx.measureText(txt).width + 22 + gw, hh = 26;
    const bx = clamp(x - w / 2, 8, G.W - w - 8), by = side > 0 ? y + 10 : y - 10 - hh, tx = clamp(x, bx + 12, bx + w - 12);
    ctx.globalAlpha = 1;
    ctx.fillStyle = rgb([20, 16, 8], .92 * a); ctx.strokeStyle = rgb([255, 210, 122], .85 * a); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(bx, by, w, hh, 9); ctx.fill(); ctx.stroke();
    ctx.fillStyle = rgb([255, 210, 122], .9 * a); ctx.beginPath(); // носик к тому, о чём речь
    if (side > 0) { ctx.moveTo(tx - 6, by); ctx.lineTo(tx, by - 7); ctx.lineTo(tx + 6, by); } else { ctx.moveTo(tx - 6, by + hh); ctx.lineTo(tx, by + hh + 7); ctx.lineTo(tx + 6, by + hh); }
    ctx.fill();
    if (gw) gestRow(gs, bx + 11 + (gw - 6) / 2, by + hh / 2, 22, a);
    label(txt, bx + w / 2 + gw / 2, by + hh / 2 + .5, px, [255, 236, 190], a, 700);
  },
};
/** точка у края элемента страницы (для Hint): side 1 — под ним, −1 — над ним @param {string} id @param {number} side @returns {[number, number, number] | null} */
function hintAtEl(id, side) {
  const el = byId(id); if (!el || el.style.display === 'none') return null;
  const r = el.getBoundingClientRect(); if (!r.width) return null;
  return [r.left + r.width / 2, side > 0 ? r.bottom : r.top, side];
}

// ---------- фон: масштабно-инвариантная «пыль» ----------
/** @param {number} a @param {number} b @param {number} c */
function hash(a, b, c) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0;
}
/** @param {RGB} bg */
function drawDust(bg) {
  const R = viewRadius(), base = Math.log(R) / Math.log(4);
  if (!isFinite(base)) return;
  ctx.fillStyle = rgb(mixc(bg, [255, 255, 255], .45));
  for (let k = 0; k < 3; k++) {
    const L = Math.floor(base) - 1 + k, cell = Math.pow(4, L), u = base - L;
    const a = smooth(-1, 0, u) * (1 - smooth(1.2, 2, u)) * .45;
    if (a <= .01) continue;
    const x0 = Math.floor((cam.x - G.W / 2 / cam.z) / cell), x1 = Math.ceil((cam.x + G.W / 2 / cam.z) / cell);
    const y0 = Math.floor((cam.y - G.H / 2 / cam.z) / cell), y1 = Math.ceil((cam.y + G.H / 2 / cam.z) / cell);
    if (!((x1 - x0) * (y1 - y0) < 6000)) continue;
    ctx.globalAlpha = a;
    const sz = clamp(cell * cam.z * .03, 1, 2.5);
    for (let ix = x0; ix <= x1; ix++) for (let iy = y0; iy <= y1; iy++) {
      const h = hash(ix, iy, L); if (h & 1) continue;
      const wx = (ix + ((h >>> 8) & 255) / 255) * cell, wy = (iy + ((h >>> 16) & 255) / 255) * cell;
      ctx.fillRect(G.W / 2 + (wx - cam.x) * cam.z, G.H / 2 + (wy - cam.y) * cam.z, sz, sz);
    }
  }
  ctx.globalAlpha = 1;
}
