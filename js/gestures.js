"use strict";
// Значки жестов (SVG строкой): мышь — вести, клик, зажать, отпустить, колесо; клавиша с любой надписью.
// Белая мышь, нажатое — жёлтым (как золото интерфейса). Один источник: заставка, подсказки управления,
// а файлы gestures/*.svg собирает из этих же функций tools/gestures.mjs.
const GEST_Y = '#ffd27a', GEST_INK = '#0b0f1c', GEST_W = '#f4f6fb';
/** мышь: btn — как нарисовать левую кнопку ('' | 'fill' | 'soft'), wheel — колесо жёлтым, ring — жирная обводка «держу» */
function gestMouse(btn, wheel, ring) {
  const L = 'M24 18 H15 V16 A9 9 0 0 1 24 7 Z';
  return (ring ? `<rect x="11" y="3" width="26" height="38" rx="13" fill="none" stroke="${GEST_Y}" stroke-width="1.4" opacity=".35"/>` +
      `<rect x="13" y="5" width="22" height="34" rx="11" fill="none" stroke="${GEST_Y}" stroke-width="1.8" opacity=".6"/>` : '') +
    `<rect x="15" y="7" width="18" height="30" rx="9" fill="${GEST_W}" stroke="${ring ? GEST_Y : GEST_INK}" stroke-width="${ring ? 3 : 1.6}"/>` +
    (btn ? `<path d="${L}" fill="${GEST_Y}" opacity="${btn === 'soft' ? .35 : 1}"/>` : '') +
    `<path d="M24 7 V18 M15 18 H33" stroke="${GEST_INK}" stroke-width="1.3" fill="none"/>` +
    `<rect x="${wheel ? 22 : 22.6}" y="${wheel ? 9 : 10}" width="${wheel ? 4 : 2.8}" height="${wheel ? 8 : 6}" rx="${wheel ? 2 : 1.4}" fill="${wheel ? GEST_Y : '#9aa3b8'}" stroke="${wheel ? GEST_INK : 'none'}" stroke-width=".8"/>`;
}
const gestSvg = (/** @type {string} */ body, w = 48) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 48" width="${w}" height="48" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const GEST = {
  // вести: мышь и стрелки в стороны
  move: () => gestSvg(gestMouse('', false, false) +
    `<path d="M11 22 H3 M3 22 l3.5 -3.5 M3 22 l3.5 3.5 M37 22 H45 M45 22 l-3.5 -3.5 M45 22 l-3.5 3.5" stroke="${GEST_W}" stroke-width="2.2"/>`),
  // клик: левая кнопка жёлтым и искры щелчка
  click: () => gestSvg(gestMouse('fill', false, false) +
    `<path d="M12 7 l-3.5 -3.5 M10.5 12.5 H5.5 M17.5 3.8 l-.8 -3" stroke="${GEST_Y}" stroke-width="2.2"/>`),
  // зажать: кнопка жёлтым, жирная обводка и ореол — «держу, напряжение»
  hold: () => gestSvg(gestMouse('fill', false, true) +
    `<path d="M7 9 l-3 -1.5 M6 15 H2.5 M7 21 l-3 1.5 M41 9 l3 -1.5 M42 15 H45.5 M41 21 l3 1.5" stroke="${GEST_Y}" stroke-width="2"/>`),
  // отпустить: кнопка отжата (бледная) и стрелка вверх — палец поднят
  release: () => gestSvg(gestMouse('soft', false, false) +
    `<path d="M9 20 V4 M9 4 l-3.5 3.5 M9 4 l3.5 3.5" stroke="${GEST_Y}" stroke-width="2.4"/>`),
  // правая кнопка: правая половина жёлтым, стрелки в стороны — «разжать»
  rclick: () => gestSvg(gestMouse('', false, false) + `<path d="M24 18 H33 V16 A9 9 0 0 0 24 7 Z" fill="${GEST_Y}"/>` +
    `<path d="M24 7 V18 M15 18 H33" stroke="${GEST_INK}" stroke-width="1.3" fill="none"/>` +
    `<path d="M39 10 l5 -4 M40 17 H46 M39 24 l5 4" stroke="${GEST_Y}" stroke-width="2.2"/>`),
  // колесо: колесо жёлтым и стрелки вверх-вниз
  wheel: () => gestSvg(gestMouse('', true, false) +
    `<path d="M37.5 11 l3.5 -3.5 l3.5 3.5 M37.5 17 l3.5 3.5 l3.5 -3.5" stroke="${GEST_Y}" stroke-width="2.2"/>`),
  // клавиша: любая надпись (M, Esc, Shift…) — колпачок шире под длинное слово
  key: (/** @type {string} */ t) => {
    const w = Math.max(40, 18 + t.length * 9.5), fs = t.length > 3 ? 13 : 17;
    return gestSvg(`<rect x="3" y="7" width="${w - 6}" height="35" rx="7" fill="#3a4157" stroke="${GEST_INK}" stroke-width="1.4"/>` +
      `<rect x="6" y="9" width="${w - 12}" height="27" rx="5" fill="${GEST_W}"/>` +
      `<text x="${w / 2}" y="${22.5 + fs * .36}" text-anchor="middle" font-family="system-ui,Segoe UI,sans-serif" font-weight="800" font-size="${fs}" fill="${GEST_INK}">${t}</text>`, w);
  },
};
// значок + подпись для строки управления
/** @param {string} svg @param {string} label */
const gestItem = (svg, label) => `<span class="gest">${svg}<span>${label}</span></span>`;
// тот же значок — на холсте (подсказки у детектора): картинка из SVG, собирается один раз
/** @type {Record<string, HTMLImageElement>} */
const gestImgs = {};
// k — значок GEST ('move', 'click', 'hold', 'release', 'rclick', 'wheel') или клавиша 'key:X'
/** @param {string} k @param {number} x @param {number} y — центр @param {number} h — высота, px @param {number} a */
function gestDraw(k, x, y, h, a) {
  if (typeof Image === 'undefined') return;
  let im = gestImgs[k];
  if (!im) {
    const [g, arg] = k.split(':'), f = /** @type {Record<string, (t?: string) => string>} */ (/** @type {unknown} */ (GEST))[g]; if (!f) return;
    im = gestImgs[k] = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(f(arg));
  }
  if (!im.complete || !im.naturalWidth) return;
  const w = h * im.naturalWidth / im.naturalHeight;
  ctx.globalAlpha = a; ctx.drawImage(im, x - w / 2, y - h / 2, w, h); ctx.globalAlpha = 1;
}

// ---------- Слово действия → значок мыши (автор 04.12, урок 185: «везде где у нас сказано как-то выполнить действие,
// типа кликни или нажми, там всегда нужно иконку мыши рисовать») ----------
// Тестер не понял, какой кнопкой «клик»: на картинках школы правая была нарисована, левая нет. Теперь любая строка,
// которая велит действие (стоп-кадр, карточка шага, подсказка, лента главы, плашка, строка управления), сама получает
// значки по своим словам: клик, зажать, отпустить, правая кнопка, колесо, вести, клавиша. Порядок как в строке, не больше трёх.
// На сенсоре значков нет: там палец и ◉.
/** @type {[string, RegExp][]} */
const GEST_WORDS = [
  ['rclick', /^(?:(?:нажм[а-яё]*|нажать|кликни) )?прав(?:ая|ой|ую) кнопк[а-яё]*|^нажм[а-яё]* правую/],
  ['wheel', /^колес[а-яё]*|^колёсик[а-яё]*/],
  ['hold', /^не отпуска[а-яё]*/],
  ['hold', /^(?:зажм[а-яё]*|зажат[а-яё]*|держи|держать|подержи|подержать|удерживай|удержать|прижми|прижать|оттян[а-яё]*)(?![а-яё])/],
  ['release', /^(?:отпусти|отпустить|отпустите|отпускай)(?![а-яё])/],
  ['click', /^(?:клик|кликни|кликнуть|кликните|щёлкни|щёлкнуть|щелкни|нажми|нажать|нажмите|сними|снять|снимай)(?![а-яё])/],
  ['move', /^(?:наведи|навести|веди|вести|проведи|провести|води|двигай)(?![а-яё])(?! пал)|^за мышью/],
  ['key', /^(?:клавиш[а-яё]*|или) ([A-Z]|[1-9](?:–[1-9])?|Shift|Esc|Q \/ E)(?![A-Za-zа-яё])/],
  // английский текст (урок 313): те же жесты своими словами
  ['rclick', /^right[- ]click[a-z]*|^(?:press |use )?(?:the )?right (?:mouse )?button/],
  ['wheel', /^(?:scroll )?(?:the )?(?:mouse )?wheel/],
  ['hold', /^(?:keep holding|don't let go|hold|holding|pull back|pull)(?![a-z])/],
  ['release', /^(?:release|let go)(?![a-z])/],
  ['click', /^(?:click|clicks|clicking|press)(?![a-z])(?! [a-z1-9](?![a-z]))(?! (?:shift|esc)\b)/],
  ['move', /^(?:move the (?:cursor|mouse)|steer|guide)(?![a-z])/],
  ['key', /^(?:key|or|press) ([A-Z]|[1-9](?:–[1-9])?|Shift|Esc|Q \/ E)(?![A-Za-zа-яё])/],
];
/** @type {Map<string, string[]>} */
const gestMemo = new Map();
/** значки, которых просит строка (для gestDraw) @param {string} t @returns {string[]} */
function gestOf(t) {
  if (!t || (typeof isTouch === 'function' && isTouch())) return [];
  let r = gestMemo.get(t); if (r) return r;
  r = []; const s = t.toLowerCase().replace(/<[^>]*>/g, ' '), S = t.replace(/<[^>]*>/g, ' ');
  for (let i = 0; i < s.length && r.length < 3; i++) {
    if (i && /[а-яёa-z]/.test(s[i - 1])) continue; // только с начала слова
    for (const [k, re] of GEST_WORDS) {
      const m = re.exec(k === 'key' ? S.slice(i).replace(/^(?:Клавиш|ИЛИ|Key|Or|OR|Press)/, w => w.toLowerCase()) : s.slice(i)); if (!m) continue;
      const g = k === 'key' ? 'key:' + m[1] : k;
      if (!r.includes(g)) r.push(g);
      i += m[0].length - 1; break;
    }
  }
  if (gestMemo.size > 500) gestMemo.clear();
  gestMemo.set(t, r); return r;
}
/** ширина ряда значков высотой h @param {string[]} gs @param {number} h */
const gestW = (gs, h) => gs.reduce((n, g) => n + (g.startsWith('key:') ? Math.max(40, 18 + (g.length - 4) * 9.5) / 48 : 1) * h, 0) + Math.max(0, gs.length - 1) * h * .12;
/** ряд значков: x — середина ряда @param {string[]} gs @param {number} x @param {number} y @param {number} h @param {number} a */
function gestRow(gs, x, y, h, a) {
  let cx = x - gestW(gs, h) / 2;
  for (const g of gs) { const w = (g.startsWith('key:') ? Math.max(40, 18 + (g.length - 4) * 9.5) / 48 : 1) * h; gestDraw(g, cx + w / 2, y, h, a); cx += w + h * .12; }
}
/** значки строки для страницы (окно «Управление», кодекс, полоса сообщения): '' — не нужны @param {string} t */
function gestHtml(t) {
  const gs = gestOf(t); if (!gs.length) return '';
  const f = /** @type {Record<string, (t?: string) => string>} */ (/** @type {unknown} */ (GEST));
  return `<span class="gi">${gs.map(g => { const [k, arg] = g.split(':'); return f[k] ? f[k](arg) : ''; }).join('')}</span>`;
}
/** блок страницы (лента главы, сцена, плашка закона): велит действие — ряд значков под текстом @param {string} html */
const gestBlock = html => { const g = gestHtml(html); return g ? html + `<div class="cgi">${g}</div>` : html; };
