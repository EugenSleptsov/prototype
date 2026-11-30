"use strict";
/* Телеметрия (просьба автора 30.11, аудит дизайна: «нет протокола плейтеста и телеметрии»): анонимные события игры
   уходят пачками в Supabase — функция tel() и таблица events (supabase/events.sql). Разбираем потом: сводки tel_*.
   Что уходит: случайный id браузера (proto.tid, не имя), id открытия страницы, сборка, номер и время события, уровень,
   шаг задания, часы уровня и немного данных события. Имени игрока нет. Выключить: меню → «Статистика игры».
   Метка живого теста — из ссылки: …/?pt=метка (латиница и цифры, без имён), уходит с каждой пачкой.
   Пачка уходит, когда накопилось TEL_BATCH событий, раз в TEL_EVERY с и когда страницу сворачивают или закрывают.
   Нет сети или таблицы — события копятся до TEL_KEEP и теряются молча: игре это не мешает.
   События (ev) и их данные (d):
     open — страница открыта: устройство грубо (mob, touch, w, h, dpr), язык, хост, сколько раз открывали (visits)
     run — «Начать»: с какого уровня (from), школа жестов (gest), имя новое (fresh)
     level — уровень начался (how: start | next); level_end — итоги: won, why, secs, score, stars, steps [сделано, всего],
       throws, cancels, fps, slow (доля кадров дольше 1/30 с), zoom, auto (доля Вселенной), cheated
     step — шаг задания сделан: i, t, on (с игры на шаге), n (всего шагов), ch (глава); star — ★ взята: t
     help1 / help2 — лестница «как»: строка «как» раскрылась / кадр-пауза «Как выполнить» (stuck — сколько стоял)
     spot — стоп-кадр снят: k (заголовок), held (с держали); cine — кадр-пауза снята: k, held; task — задание крупно
     tip — подсказка или показ курсором впервые за забег: k; law — закон сформирован: k, name, lv; nofunds — cost, bal
     school — жест школы освоен: i, k; school_end — done (пройдена) или пропущена на жесте k
     menu — меню закрыто: held; codex, controls, help_again, home — кнопки; name — имя сменилось: fresh
     hide / show — страницу свернули / вернули; run_end — конец забега: score, secs; error — m, at */
const TEL = { url: 'rpc/tel', batch: 40, every: 20, keep: 400, max: 200 };
// id — из crypto, без него — из часов; не из Math.random: случайный поток игры (и зерно тестов) телеметрия не трогает
let telSeed = (Date.now() ^ Math.floor((typeof performance !== 'undefined' ? performance.now() : 0) * 1000)) >>> 0;
/** @param {number} n */
const telId = n => {
  const c = typeof crypto !== 'undefined' && crypto.getRandomValues ? crypto.getRandomValues(new Uint32Array(n)) : null;
  let s = '';
  for (let i = 0; i < n; i++) { telSeed = (Math.imul(telSeed, 1664525) + 1013904223) >>> 0; s += 'abcdefghijklmnopqrstuvwxyz0123456789'[(c ? c[i] : telSeed >>> 8) % 36]; }
  return s;
};
/** @param {unknown} x @param {number} [k] десятичных знаков */
const telR = (x, k = 1) => typeof x === 'number' && isFinite(x) ? Math.round(x * 10 ** k) / 10 ** k : null;
const Tel = {
  sid: telId(16), pid: '', tag: '', n: 0, t0: Date.now(), off: false, sending: false, sentAt: Date.now(),
  /** @type {{ n: number, ms: number, ev: string, lvl: string | null, step: number | null, lt: number | null, d?: Record<string, unknown> }[]} */
  q: [],
  /** что уже было за забег (подсказки: одно событие на ключ) @type {Set<string>} */
  seen: new Set(),
  /** счётчики уровня (броски, отмены) @type {Record<string, number>} */
  c: {},
  /** кадры уровня: сколько, сумма времени, сколько долгих */
  fr: { n: 0, s: 0, slow: 0 },
  /** шаг задания: с какого G.T идёт (время на шаге) */
  stepAt: 0,
  init() {
    try {
      this.pid = localStorage.getItem('proto.tid') || ''; if (!this.pid) { this.pid = telId(16); localStorage.setItem('proto.tid', this.pid); }
      this.off = localStorage.getItem('proto.teloff') === '1';
    } catch (e) { this.pid = this.pid || telId(16); }
    const m = /[?&]pt=([A-Za-z0-9_-]{1,32})/.exec(typeof location !== 'undefined' ? location.search || '' : '');
    this.tag = m ? m[1] : '';
  },
  /** где игрок сейчас: уровень, шаг задания, часы уровня */
  where() {
    const S = /** @type {any} */ (typeof G !== 'undefined' ? G.stage : null);
    if (!S || !G.started) return { lvl: null, step: null, lt: null };
    let step = null; try { if (S.steps) { const l = S.steps(); const i = l.findIndex((/** @type {any} */ s) => !s.d); step = i < 0 ? l.length : i; } } catch (e) { /* шагов сейчас нет */ }
    return { lvl: S.key || null, step, lt: telR(S.clock ?? S.t ?? null) };
  },
  /** событие @param {string} ev @param {Record<string, unknown>} [d] */
  ev(ev, d) {
    if (this.off) return;
    const w = this.where();
    this.q.push({ n: ++this.n, ms: Date.now() - this.t0, ev, ...w, ...(d ? { d } : {}) });
    if (this.q.length > TEL.keep) this.q.splice(0, this.q.length - TEL.keep);
    if (this.q.length >= TEL.batch) this.flush();
  },
  /** раз в кадр (из update): пора ли отправить */
  tick() { if (this.q.length && !this.sending && Date.now() - this.sentAt > TEL.every * 1000) this.flush(); },
  /** кадр отрисован за dt с (настоящее время, до обрезки) @param {number} dt */
  frame(dt) { if (!(dt > 0) || dt > 1) return; this.fr.n++; this.fr.s += dt; if (dt > 1 / 30) this.fr.slow++; },
  /** @param {string} k */
  count(k) { this.c[k] = (this.c[k] || 0) + 1; },
  /** уровень начался: счётчики и кадры — с нуля @param {string} how */
  level(how) { this.c = {}; this.fr = { n: 0, s: 0, slow: 0 }; this.stepAt = G.T; this.ev('level', { how }); },
  /** шаг задания сделан (payMilestones) @param {number} i @param {{ t: string }} s @param {number} n @param {unknown} ch */
  step(i, s, n, ch) { const on = G.T - this.stepAt; this.stepAt = G.T; this.ev('step', { i, t: s.t, on: telR(on), n, ...(ch != null ? { ch } : {}) }); },
  /** подсказка впервые за забег @param {string} k */
  tip(k) { const key = 'tip:' + k.replace(/\d+/g, '#'); if (this.seen.has(key)) return; this.seen.add(key); this.ev('tip', { k: k.replace(/\d+/g, '#') }); },
  /** новый забег */
  run() { this.seen.clear(); },
  /** кадры уровня для level_end: средние кадры в секунду и доля долгих */
  fps() { const f = this.fr; return f.n > 30 ? { fps: telR(f.n / f.s), slow: telR(f.slow / f.n, 3) } : {}; },
  /** отправить пачку; keep — страница закрывается (fetch keepalive) @param {boolean} [keep] */
  flush(keep = false) {
    if (this.off || !this.q.length || (this.sending && !keep) || typeof Online === 'undefined' || !Online.on()) return;
    const evs = this.q.splice(0, TEL.max), ver = typeof VERSION !== 'undefined' ? VERSION : '';
    this.sending = true; this.sentAt = Date.now();
    const body = JSON.stringify({ s: { sid: this.sid, pid: this.pid, ver, tag: this.tag }, evs });
    let p;
    try {
      p = fetch(ONLINE.url.replace(/\/+$/, '') + '/rest/v1/' + TEL.url, {
        method: 'POST', keepalive: keep && body.length < 60000, body,
        headers: { apikey: ONLINE.key, ...(ONLINE.key.startsWith('eyJ') ? { Authorization: 'Bearer ' + ONLINE.key } : {}), 'Content-Type': 'application/json' },
      });
    } catch (e) { p = Promise.reject(e); }
    Promise.resolve(p).then(r => { if (r && !r.ok && r.status >= 500) throw new Error('HTTP ' + r.status); }) // 4xx (таблицы ещё нет) — не повторять
      .catch(() => { this.q.unshift(...evs); if (this.q.length > TEL.keep) this.q.splice(TEL.keep); })
      .finally(() => { this.sending = false; });
  },
  /** меню: включить или выключить */
  toggle() {
    this.off = !this.off; if (this.off) this.q = [];
    try { localStorage.setItem('proto.teloff', this.off ? '1' : '0'); } catch (e) { /* без хранилища */ }
  },
};
Tel.init();
// страницу свернули или закрывают — пачку сразу (keepalive доставит и после закрытия)
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { Tel.ev('hide'); Tel.flush(true); } else Tel.ev('show');
});
addEventListener('pagehide', () => Tel.flush(true));
addEventListener('error', (/** @type {any} */ e) => { const m = String(e && e.message || 'error').slice(0, 200); Tel.ev('error', { m, at: `${String(e && e.filename || '').split('/').pop()}:${e && e.lineno}` }); });
