// ---------- Языки: ru | en (автор 16.12: «давай добавим переключалку языка, пока ru | en», урок 313) ----------
// Код говорит по-русски, перевод — на выводе: холст (fillText, strokeText, measureText) и страница (наблюдатель за DOM)
// пропускают текст через tr(). Сравнения строк, ключи памяти и тесты от языка не зависят. Словарь — js/i18n_en.js
// (собирает tools/i18n_build.mjs из i18n/en/*.json), грузится, только когда выбран английский. Правда — design/0_i18n.md.
const I18N_CY = /[А-Яа-яЁё]/;
const I18N = {
  /** @type {'ru' | 'en'} */ lang: 'ru',
  /** @type {Map<string, string> | null} */ dict: null,
  /** @type {Record<string, I18nTpl[]>} */ tpl: {},
  /** @type {Map<string, string>} */ memo: new Map(),
  /** строки без перевода (проверка покрытия) @type {Set<string>} */ miss: new Set(),
  /** @type {((lang: string) => void)[]} */ on: [],
  /** словарь из js/i18n_en.js @param {Record<string, string>} o */
  load(o) {
    this.dict = new Map(); this.tpl = {}; this.memo.clear();
    for (const [k, v] of Object.entries(o)) {
      if (!v) continue;
      if (!k.includes('{}')) { this.dict.set(k, v); continue; }
      if (!I18N_CY.test(k.replace(/\{\}/g, ''))) continue;
      this.addTpl(k, v);
      // подстановка на краю могла прийти тегом (на странице её нет в этом узле): ещё и ключ без неё, если перевод позволяет
      if (!/\{\d/.test(v)) {
        if (/^\{\}/.test(k) && /^\{\}/.test(v)) this.addTpl(k.replace(/^\{\}\s*/, ''), v.replace(/^\{\}\s*/, ''));
        if (/\{\}$/.test(k) && /\{\}$/.test(v)) this.addTpl(k.replace(/\s*\{\}$/, ''), v.replace(/\s*\{\}$/, ''));
      }
    }
    // ключ с начальными знаками («· руками {} %») или концевой точкой — ещё и без них, если перевод их повторяет
    for (const [k, v] of Object.entries(o)) {
      if (!v) continue;
      const P = /^[^\p{L}\p{N}«(\[{]+/u.exec(k)?.[0], Q = /[.:!?…]+$/.exec(k)?.[0];
      if (P && v.startsWith(P)) this.addTpl(k.slice(P.length), v.slice(P.length), true);
      if (Q && v.endsWith(Q)) this.addTpl(k.slice(0, -Q.length), v.slice(0, -Q.length), true);
    }
    if (this.lang === 'en') this.apply();
  },
  /** шаблон: куски между {} — буквально, подстановка — любая (и пустая: условный кусок); без {} — в словарь, если там такого нет
   * @param {string} k @param {string} v @param {boolean} [weak] вариант ключа: только если такого шаблона нет */
  addTpl(k, v, weak) {
    k = k.trim(); v = v.trim();
    if (!k.includes('{}') || !I18N_CY.test(k.replace(/\{\}/g, ''))) { if (I18N_CY.test(k) && this.dict && !this.dict.has(k)) this.dict.set(k, v); return; }
    if (weak && Object.values(this.tpl).some(L => L.some(T => T.k === k))) return;
    const ch = k.split('{}'), lit = ch.join('').length, h = ch[0].trim(), t = ch[ch.length - 1].trim(), b = h ? h[0] : '*';
    (this.tpl[b] = this.tpl[b] || []).push({ k, h, t, lit, ch, rx: [], v });
  },
  /** @param {'ru' | 'en'} l */
  set(l) {
    if (l !== 'ru' && l !== 'en') return;
    this.lang = l; this.memo.clear();
    try { localStorage.setItem('proto.lang', l); } catch (e) { /* без памяти — только на этот раз */ }
    if (l === 'en' && !this.dict) { this.fetch(); return; }
    this.apply();
  },
  /** подгрузить словарь (тем же ?v=, что у этого файла) */
  fetch() {
    if (typeof document === 'undefined' || this.dict || document.getElementById('i18n-en')) return;
    const s = document.createElement('script'); s.id = 'i18n-en'; s.src = 'js/i18n_en.js' + I18N_V; document.head.appendChild(s);
  },
  /** язык сменился или словарь пришёл: страница целиком, затем подписчики (меню, переключатели) */
  apply() {
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.lang = this.lang;
      i18nWalk(document.documentElement);
      if (this.lang === 'en' && this.dict) i18nObs?.observe(document.documentElement, I18N_OBS); else i18nObs?.disconnect();
    }
    for (const f of this.on) f(this.lang);
  },
};
const I18N_V = (() => { try { const s = /** @type {HTMLScriptElement | null} */ (document.currentScript); return s && /\?v=\d+/.exec(s.src)?.[0] || ''; } catch (e) { return ''; } })();

/** перевод строки игрока: в русском и без словаря — как есть @template T @param {T} s @returns {T} */
function tr(s) {
  if (I18N.lang === 'ru' || !I18N.dict || typeof s !== 'string' || !I18N_CY.test(s)) return s;
  let r = I18N.memo.get(s); if (r !== undefined) return /** @type {T} */ (/** @type {unknown} */ (r));
  I18N_WORK.clear(); I18N_WORK.n = 0;
  r = i18nAny(s, 0);
  if (I18N_CY.test(r) && I18N.miss.size < 2000) I18N.miss.add(s.trim()); // осталось русское — в список для проверки покрытия
  if (I18N.memo.size > 5000) I18N.memo.clear();
  I18N.memo.set(s, r); return /** @type {T} */ (/** @type {unknown} */ (r));
}
// память одного перевода (частичные куски) и предел работы на строку: длинная сцепка не должна стоить кадра
const I18N_WORK = Object.assign(/** @type {Map<string, string>} */ (new Map()), { n: 0 });
const I18N_WORK_MAX = 1500;
/** с краями: пробелы и переводы строк по краям сохраняются; кусок, который уже искали, — из памяти @param {string} s @param {number} d */
function i18nAny(s, d) {
  const was = I18N.memo.get(s) ?? I18N_WORK.get(s); if (was !== undefined) return was;
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s) || ['', '', s, ''];
  if (!I18N_CY.test(m[2])) return s;
  const r = i18nCore(m[2], d), out = r == null ? s : m[1] + r + m[3];
  if (!I18N_CY.test(out)) I18N.memo.set(s, out); // в общую память — только полный: в глубине поиск короче, сверху найдётся лучше
  else if (r != null || d < 3) I18N_WORK.set(s, out); // частичный — только на этот перевод: куски длинной сцепки не ищутся заново
  // (не найденное в глубине не запоминаем: выше поиск длиннее)
  return out;
}
// куски, на которые режется строка без своего ключа (сцепка нескольких строк): сначала крупные — строки и предложения
const I18N_BIG = [/(\n)/, /((?<=[.!?…»)])\s+(?=[«(А-ЯЁA-Z0-9]))/];
/** разделитель-слово тоже переводится @type {Record<string, string>} */
const I18N_SEP_EN = { ' и ': ' and ' };
const I18N_SEP = [/( · )/, /( \| )/, /(: )/, /(; )/, /(, )/, /( )(?=\()/, /( — | – )/, /( и )/];
/** строка по кускам; null — разрезать нечем или ни один кусок не найден @param {string} s @param {RegExp} sep @param {number} d */
function i18nSplit(s, sep, d) {
  const parts = s.split(sep); if (parts.length < 2) return null;
  let ok = false;
  const out = parts.map((x, i) => { if (i % 2) return I18N_SEP_EN[x] ? (ok = true, I18N_SEP_EN[x]) : x; if (!I18N_CY.test(x)) return x; const r = i18nAny(x, d + 1); if (r !== x) ok = true; return r; });
  return ok ? out.join('') : null;
}
/** перевод без краёв: первый полный (без кириллицы) из способов, иначе лучший частичный @param {string} s @param {number} d @returns {string | null} */
function i18nCore(s, d) {
  const D = /** @type {Map<string, string>} */ (I18N.dict);
  const e = D.get(s); if (e != null) return e;
  if (d > 8 || ++I18N_WORK.n > I18N_WORK_MAX) return null;
  /** @type {string | null} */ let part = null;
  // частичный перевод — запасной: из нескольких тот, где русских букв меньше
  const cy = (/** @type {string} */ r) => (r.match(/[А-Яа-яЁё]/g) || []).length;
  const got = (/** @type {string | null} */ r) => { if (r == null) return false; if (!I18N_CY.test(r)) return true; if (part == null || cy(r) < cy(part)) part = r; return false; };
  /** @type {(() => string | null)[]} */
  const ways = [
    ...I18N_BIG.map(sep => () => i18nSplit(s, sep, d)),
    () => i18nTpl(s, d),
    // ЗАГЛАВНЫМИ (код сам поднял регистр): ищем обычное написание
    () => { if (s !== s.toUpperCase() || s === s.toLowerCase()) return null; const lo = s.toLowerCase(), w = i18nCore(lo[0].toUpperCase() + lo.slice(1), d + 1) ?? i18nCore(lo, d + 1); return w == null ? null : w.toUpperCase(); },
    // первая буква в другом регистре (код поднял её сам: «Из «Молекул»…» при ключе «из «Молекул»…»)
    () => { const c = s[0], o = c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase(); if (o === c || !I18N_CY.test(c)) return null; const w = i18nCore(o + s.slice(1), d + 2); return w == null ? null : (c === c.toUpperCase() ? w[0].toUpperCase() : w[0].toLowerCase()) + w.slice(1); },
    // число со словом («3 кварка»): число как есть, слово по словарю
    () => { const m = /^([+−\-×]?[\d.,]+\s*[%×]?|[+−\-×]?\d+\s*\/\s*\d+)\s+([\s\S]+)$/.exec(s); if (!m || !I18N_CY.test(m[2])) return null; const w = i18nCore(m[2], d + 1); return w == null ? null : m[1] + ' ' + w; },
    // слово с числом после него («Глава 2», «углерод 12»)
    () => { const m = /^([\s\S]+?)\s+([+−\-×]?[\d.,]+(?:\s*\/\s*\d+)?\s*[%×]?)$/.exec(s); if (!m || !I18N_CY.test(m[1])) return null; const w = i18nCore(m[1], d + 1); return w == null ? null : w + ' ' + m[2]; },
    // начальные знаки, которых нет в ключе («✓ Глава 2…», «★ без пустых снимков»)
    () => { const m = /^([^\p{L}\p{N}«(\[]+)([\s\S]+)$/u.exec(s); if (!m) return null; const w = i18nCore(m[2], d + 1); return w == null ? null : m[1] + w; },
    // концевые знаки, которых нет в ключе
    () => { const m = /^([\s\S]+?)([.:!?…,]+)$/.exec(s); if (!m) return null; const w = i18nCore(m[1], d + 1); return w == null ? null : w + m[2]; },
    ...I18N_SEP.map(sep => () => i18nSplit(s, sep, d)),
  ];
  for (const w of ways) { const r = w(); if (got(r)) return r; }
  return part;
}
/** @typedef {{ k: string, h: string, t: string, lit: number, ch: string[], rx: RegExp[], v: string }} I18nTpl */
/** выражение шаблона; mask — какие подстановки жадные (две рядом через пробел можно разделить по-разному)
 * подстановка пустой бывает только вплотную к другой («{}{}»: условный кусок) @param {I18nTpl} T @param {number} mask */
function i18nRe(T, mask) {
  if (T.rx[mask]) return T.rx[mask];
  const esc = (/** @type {string} */ x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), n = T.ch.length - 1;
  let src = '^' + esc(T.ch[0]);
  for (let i = 0; i < n; i++) {
    const opt = (i > 0 && T.ch[i] === '') || (i < n - 1 && T.ch[i + 1] === '');
    src += '([\\s\\S]' + (opt ? '*' : '+') + (mask >> i & 1 ? '' : '?') + ')' + esc(T.ch[i + 1]);
  }
  return (T.rx[mask] = new RegExp(src + '$'));
}
/** перевод по совпавшему шаблону: подставленное — тоже переводом; точка в конце последней подстановки — за перевод
 * @param {I18nTpl} T @param {RegExpExecArray} m @param {number} d */
function i18nFill(T, m, d) {
  const caps = m.slice(1);
  let tail = '';
  if (T.k.endsWith('{}') && T.v.endsWith('{}')) { const q = /[.!?…]+$/.exec(caps[caps.length - 1] || ''); if (q) { tail = q[0]; caps[caps.length - 1] = caps[caps.length - 1].slice(0, -tail.length); } }
  const tc = caps.map(c => (d < 7 && I18N_CY.test(c) ? i18nAny(c, d + 1) : c));
  let i = 0;
  return T.v.replace(/\{(\d*)\}/g, (_, n) => tc[n === '' ? i++ : Number(n)] ?? '').replace(/ {2,}/g, ' ') + tail;
}
/** шаблон с подстановками: по длине букв ключа, первый полный перевод; иначе — с наименьшим русским остатком
 * @param {string} s @param {number} d @returns {string | null} */
function i18nTpl(s, d) {
  /** @type {I18nTpl[]} */ const hit = [];
  for (const b of [s[0], '*']) for (const T of I18N.tpl[b] || []) {
    if (T.h && !s.startsWith(T.h)) continue;
    if (T.t && !s.endsWith(T.t)) continue;
    if (i18nRe(T, 0).test(s)) hit.push(T);
  }
  if (!hit.length) return null;
  hit.sort((a, b) => b.lit - a.lit);
  const cy = (/** @type {string} */ r) => (r.match(/[А-Яа-яЁё]/g) || []).length;
  /** @type {string | null} */ let part = null;
  for (const T of hit.slice(0, 3)) {
    const n = T.ch.length - 1, masks = n <= 4 ? 1 << n : 1;
    for (let mask = 0; mask < masks; mask++) {
      const m = i18nRe(T, mask).exec(s); if (!m) continue;
      const r = i18nFill(T, m, d);
      if (!I18N_CY.test(r)) return r;
      if (part == null || cy(r) < cy(part)) part = r;
    }
  }
  return part;
}

// ---------- Холст: всё, что рисуется и меряется ----------
if (typeof CanvasRenderingContext2D !== 'undefined') {
  const P = CanvasRenderingContext2D.prototype, fT = P.fillText, sT = P.strokeText, mT = P.measureText;
  P.fillText = function (t, x, y, w) { return w === undefined ? fT.call(this, tr(t), x, y) : fT.call(this, tr(t), x, y, w); };
  P.strokeText = function (t, x, y, w) { return w === undefined ? sT.call(this, tr(t), x, y) : sT.call(this, tr(t), x, y, w); };
  P.measureText = function (t) { return mT.call(this, tr(t)); };
}

// ---------- Страница: текст узлов и подписи title, placeholder, aria-label ----------
const I18N_ATTR = ['title', 'placeholder', 'aria-label'];
const I18N_OBS = { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: I18N_ATTR };
/** узел → [русский, английский]: при возврате к русскому — обратно, если код его с тех пор не трогал @type {WeakMap<Node, [string, string]>} */
const i18nTxt = new WeakMap();
/** @type {WeakMap<Element, Record<string, [string, string]>>} */
const i18nAt = new WeakMap();
/** @param {Node} n */
function i18nWalk(n) {
  if (n.nodeType === 3) {
    const v = n.nodeValue || '', was = i18nTxt.get(n);
    if (I18N.lang === 'ru') { if (was && v === was[1]) n.nodeValue = was[0]; i18nTxt.delete(n); return; }
    if (!I18N_CY.test(v)) return;
    const t = tr(v); if (t !== v) { i18nTxt.set(n, [v, t]); n.nodeValue = t; }
    return;
  }
  if (n.nodeType !== 1) return;
  const el = /** @type {Element} */ (n), tag = el.tagName;
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') return;
  for (const a of I18N_ATTR) if (el.hasAttribute(a)) i18nAttr(el, a);
  for (let c = el.firstChild; c; c = c.nextSibling) i18nWalk(c);
}
/** @param {Element} el @param {string} a */
function i18nAttr(el, a) {
  const v = el.getAttribute(a) || '', m = i18nAt.get(el) || {}, was = m[a];
  if (I18N.lang === 'ru') { if (was && v === was[1]) el.setAttribute(a, was[0]); delete m[a]; return; }
  if (!I18N_CY.test(v)) return;
  const t = tr(v); if (t !== v) { m[a] = [v, t]; i18nAt.set(el, m); el.setAttribute(a, t); }
}
const i18nObs = typeof MutationObserver !== 'undefined' ? new MutationObserver(recs => {
  if (I18N.lang !== 'en') return;
  for (const r of recs) {
    if (r.type === 'childList') r.addedNodes.forEach(i18nWalk);
    else if (r.type === 'characterData') i18nWalk(r.target);
    else if (r.type === 'attributes' && r.attributeName) i18nAttr(/** @type {Element} */ (r.target), r.attributeName);
  }
}) : null;

// ---------- Переключатель RU | EN: кнопка-плашка, по клику — другой язык ----------
/** разметка переключателя: активный язык ярче @returns {string} */
const langHtml = () => `<span class="lg${I18N.lang === 'ru' ? ' on' : ''}" data-lang="ru">RU</span><span class="lgs">|</span><span class="lg${I18N.lang === 'en' ? ' on' : ''}" data-lang="en">EN</span>`;
/** @param {HTMLElement} el */
function langSwitch(el) {
  const draw = () => { el.innerHTML = langHtml(); };
  el.onclick = e => {
    e.stopPropagation(); // строка меню вокруг сама переключает — не дважды
    const t = /** @type {HTMLElement} */ (e.target), l = t && t.dataset && t.dataset.lang;
    I18N.set(/** @type {'ru' | 'en'} */ (l || (I18N.lang === 'ru' ? 'en' : 'ru')));
    if (typeof Tel !== 'undefined') Tel.ev('lang', { l: I18N.lang });
  };
  I18N.on.push(draw); draw();
}

// выбор игрока; без выбора — русский. Английский при загрузке: словарь — сразу следом, до остальных скриптов
(() => {
  let l = null; try { l = localStorage.getItem('proto.lang'); } catch (e) { /* нет памяти */ }
  if (l !== 'en') return;
  I18N.lang = 'en';
  if (typeof document !== 'undefined' && document.readyState === 'loading' && typeof document.write === 'function') document.write(`<script id="i18n-en" src="js/i18n_en.js${I18N_V}"><\/script>`);
  else I18N.fetch();
})();
