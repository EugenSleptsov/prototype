"use strict";
/* Химия — общее для «Молекул» (стол элементов, s3_table.js) и кодекса: атомы CHEM, каталог соединений COMP, каркасы SK,
   валентность VAL, опознание куска partOf, ключ состава ckey, портрет бульона soupSvg и рисунок молекулы molDraw.
   Прежний уровень «Молекулы» с рогаткой (?mol=0) убран (урок 279, автор 07.12: «убираем had=0 mol=0 (старые версии)»). */
const CHEM = {
  H: { r: 5.4, c: [235, 235, 240], s: [0], m: 1 },
  He: { r: 6, c: [220, 255, 255], s: [], m: 4 },
  Li: { r: 10.5, c: [200, 120, 255], s: [0], m: 7 },
  Be: { r: 10, c: [190, 255, 120], s: [0, 180], m: 9 },
  B: { r: 10, c: [255, 180, 170], s: [0, 120, 240], m: 11 },
  C: { r: 10, c: [95, 95, 105], s: [0, 90, 180, 270], m: 12 },
  N: { r: 9.6, c: [80, 120, 255], s: [0, 120, 240], m: 14 },
  O: { r: 9.2, c: [240, 70, 60], s: [0, 104.5], m: 16 },
  F: { r: 9, c: [150, 240, 100], s: [0], m: 19 },
  Ne: { r: 9, c: [255, 150, 120], s: [], m: 20 },
  // фосфор — пять связей (в плоскости через 72°), сера — две, как кислород (угол H₂S 92°)
  P: { r: 11, c: [255, 160, 60], s: [0, 72, 144, 216, 288], m: 31 },
  S: { r: 10.6, c: [250, 230, 70], s: [0, 92], m: 32 },
};
// венец уровня — глицин, простейшая аминокислота (его нашли в комете); ступень к нему — формамид (C, N и O в одной молекуле)
const CROWN = 'NH₂CH₂COOH';
// масштаб «Молекул»: мир в M_U раз крупнее «Атомов» (rescale), обзор M_VIEW
const M_U = 5, M_VIEW = 78;
const COMP = [
  { f: 'H₂', n: 'водород', c: { H: 2 } }, { f: 'H₂O', n: 'вода', c: { H: 2, O: 1 } }, { f: 'NH₃', n: 'аммиак', c: { N: 1, H: 3 } },
  { f: 'CH₄', n: 'метан', c: { C: 1, H: 4 } }, { f: 'H₂O₂', n: 'перекись водорода', c: { H: 2, O: 2 } }, { f: 'CH₃OH', n: 'метанол', c: { C: 1, H: 4, O: 1 } },
  { f: 'C₂H₆', n: 'этан', c: { C: 2, H: 6 } }, { f: 'CH₃NH₂', n: 'метиламин', c: { C: 1, N: 1, H: 5 } }, { f: 'N₂H₄', n: 'гидразин', c: { N: 2, H: 4 } },
  { f: 'NH₂OH', n: 'гидроксиламин', c: { N: 1, O: 1, H: 3 } }, { f: 'C₂H₅OH', n: 'этанол', c: { C: 2, H: 6, O: 1 }, cc: 1 },
  // изомеры C₂H₆O: этанол CH₃–CH₂–OH (углероды связаны между собой, cc: 1) и диметиловый эфир CH₃–O–CH₃ (оба углерода — на кислороде, cc: 0)
  { f: 'CH₃OCH₃', n: 'диметиловый эфир', c: { C: 2, H: 6, O: 1 }, cc: 0 },
  { f: 'O₂', n: 'кислород', c: { O: 2 }, mb: 2 }, { f: 'N₂', n: 'азот', c: { N: 2 }, mb: 3 }, { f: 'CO₂', n: 'углекислый газ', c: { C: 1, O: 2 }, mb: 2 },
  { f: 'H₂CO', n: 'формальдегид', c: { C: 1, H: 2, O: 1 }, mb: 2 }, { f: 'HCN', n: 'циановодород', c: { H: 1, C: 1, N: 1 }, mb: 3 },
  { f: 'C₂H₄', n: 'этилен', c: { C: 2, H: 4 }, mb: 2 }, { f: 'C₂H₂', n: 'ацетилен', c: { C: 2, H: 2 }, mb: 3 },
  // этап 3: формамид H–C(=O)–NH₂ и глицин NH₂–CH₂–C(=O)–OH (у составов есть и другие строения — их опознаёт каркас SK)
  { f: 'HCONH₂', n: 'формамид', c: { C: 1, H: 3, N: 1, O: 1 }, mb: 2 }, { f: 'NH₂CH₂COOH', n: 'глицин', c: { C: 2, H: 5, N: 1, O: 2 }, mb: 2 },
  // сера и фосфор: сероводород H–S–H и метафосфат O=P(=O)–OH
  { f: 'H₂S', n: 'сероводород', c: { H: 2, S: 1 } }, { f: 'HPO₃', n: 'метафосфорная кислота', c: { H: 1, P: 1, O: 3 }, mb: 2 },
  // кольца (урок 255): шесть углеродов, концы цепочки сцеплены; собираются только на экспериментальном столе «Молекул» (ring — сколько
  // атомов в кольце). Бензол — по Кекуле: двойные через одну; циклогексан — все одинарные
  { f: 'C₆H₆', n: 'бензол', c: { C: 6, H: 6 }, mb: 2, ring: 6 }, { f: 'C₆H₁₂', n: 'циклогексан', c: { C: 6, H: 12 }, ring: 6 },
];
// Строение соединений — каркас из тяжёлых атомов и связей между ними [i, j, кратность]; водород садится на свободные
// связи каркаса. По нему «Синтез» строит только то, что ведёт к цели: кусок должен быть частью готовой молекулы
// (иначе он лепил тупики вроде HNC для HCN или OH для формальдегида — и тратил редкие C, N, O). H₂ — без каркаса.
/** @type {Record<string, [string[], number[][]]>} */
const SK = {
  'H₂O': [['O'], []], 'NH₃': [['N'], []], 'CH₄': [['C'], []], 'H₂O₂': [['O', 'O'], [[0, 1, 1]]], 'CH₃OH': [['C', 'O'], [[0, 1, 1]]],
  'C₂H₆': [['C', 'C'], [[0, 1, 1]]], 'CH₃NH₂': [['C', 'N'], [[0, 1, 1]]], 'N₂H₄': [['N', 'N'], [[0, 1, 1]]], 'NH₂OH': [['N', 'O'], [[0, 1, 1]]],
  'C₂H₅OH': [['C', 'C', 'O'], [[0, 1, 1], [1, 2, 1]]], 'CH₃OCH₃': [['C', 'O', 'C'], [[0, 1, 1], [1, 2, 1]]],
  'O₂': [['O', 'O'], [[0, 1, 2]]], 'N₂': [['N', 'N'], [[0, 1, 3]]], 'CO₂': [['O', 'C', 'O'], [[0, 1, 2], [1, 2, 2]]], 'H₂CO': [['C', 'O'], [[0, 1, 2]]],
  'HCN': [['C', 'N'], [[0, 1, 3]]], 'C₂H₄': [['C', 'C'], [[0, 1, 2]]], 'C₂H₂': [['C', 'C'], [[0, 1, 3]]],
  'HCONH₂': [['C', 'O', 'N'], [[0, 1, 2], [0, 2, 1]]], 'NH₂CH₂COOH': [['N', 'C', 'C', 'O', 'O'], [[0, 1, 1], [1, 2, 1], [2, 3, 2], [2, 4, 1]]],
  'H₂S': [['S'], []], 'HPO₃': [['P', 'O', 'O', 'O'], [[0, 1, 2], [0, 2, 2], [0, 3, 1]]],
  'C₆H₆': [['C', 'C', 'C', 'C', 'C', 'C'], [[0, 1, 2], [1, 2, 1], [2, 3, 2], [3, 4, 1], [4, 5, 2], [5, 0, 1]]],
  'C₆H₁₂': [['C', 'C', 'C', 'C', 'C', 'C'], [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1], [5, 0, 1]]],
};
const VAL = /** @type {Record<string, number>} */ ({ H: 1, C: 4, N: 3, O: 2, P: 5, S: 2 });
// Кусок {el: [], b: [[i, j, кратность]]} — часть соединения f? Каркас куска ложится на каркас цели (те же элементы, те же
// связи той же кратности, без лишних связей внутри), водорода у каждого тяжёлого — не больше, чем у него в цели.
/** @param {string} f @param {{ el: string[], b: number[][] }} pc */
function partOf(f, pc) {
  const hv = pc.el.map((e, i) => e === 'H' ? -1 : i).filter(i => i >= 0);
  if (!hv.length) return f === 'H₂' ? pc.el.length <= 2 : pc.el.length === 1 && !!COMP.find(x => x.f === f && x.c.H); // один H — годится всюду, где есть H
  const sk = SK[f]; if (!sk) return false;
  const [els, sb] = sk, ord = (/** @type {number} */ i, /** @type {number} */ j) => { const e = sb.find(x => (x[0] === i && x[1] === j) || (x[0] === j && x[1] === i)); return e ? e[2] : 0; };
  const hGoal = els.map((e, i) => VAL[e] - sb.reduce((s, x) => s + (x[0] === i || x[1] === i ? x[2] : 0), 0));
  const hHave = hv.map(i => pc.b.filter(x => (x[0] === i && pc.el[x[1]] === 'H') || (x[1] === i && pc.el[x[0]] === 'H')).length);
  if (pc.b.some(x => pc.el[x[0]] === 'H' && pc.el[x[1]] === 'H')) return false;
  const hh = pc.b.filter(x => pc.el[x[0]] !== 'H' && pc.el[x[1]] !== 'H');
  const used = new Set(), map = /** @type {number[]} */ ([]);
  const ok = () => hv.every((i, k) => hHave[k] <= hGoal[map[k]]) &&
    hh.every(x => ord(map[hv.indexOf(x[0])], map[hv.indexOf(x[1])]) === x[2]) &&
    sb.filter(x => used.has(x[0]) && used.has(x[1])).length === hh.length; // каркас цели без лишних связей внутри куска (кольцо — целиком)
  const go = (/** @type {number} */ k) => {
    if (k === hv.length) return ok();
    for (let t = 0; t < els.length; t++) if (!used.has(t) && els[t] === pc.el[hv[k]]) { used.add(t); map[k] = t; if (go(k + 1)) return true; used.delete(t); }
    return false;
  };
  return go(0);
}
const ckey = c => Object.keys(c).filter(k => c[k]).sort().map(k => k + c[k]).join('');
// Портрет бульона (SVG): молекулы — как в игре (шары, связи, кратные — параллельными линиями, искра — атом твоей звезды),
// самая ценная крупно в центре с названием, остальные — кольцом с формулой и ценностью. Пустой бульон — пусто.
// mini — для итогов уровня (панель 250 px): самая ценная, под ней остальные рядами по три
/** @param {{ f: string, n: string, v: number, star: boolean, unk?: boolean, g?: { a: [string, number, number, number][], b: number[][] } }[]} list @param {boolean} [mini] */
function soupSvg(list, mini) {
  const L = list.filter(x => x.g).slice().sort((a, b) => b.v - a.v).slice(0, 10); if (!L.length) return '';
  const W = 640, H = 360, cx = W / 2, cy = 172, f1 = (/** @type {number} */ x) => x.toFixed(1), out = /** @type {string[]} */ ([]);
  const hex = (/** @type {number[]} */ c) => '#' + c.map(x => Math.round(x).toString(16).padStart(2, '0')).join('');
  const mol = (/** @type {typeof L[number]} */ it, /** @type {number} */ x0, /** @type {number} */ y0, /** @type {number} */ R) => {
    const g = /** @type {{ a: [string, number, number, number][], b: number[][] }} */ (it.g), A = g.a, n = A.length;
    const mx = A.reduce((s, a) => s + a[1], 0) / n, my = A.reduce((s, a) => s + a[2], 0) / n;
    // главная ось — по горизонтали (как лежала в игре — неважно)
    let sxx = 0, syy = 0, sxy = 0; for (const a of A) { const dx = a[1] - mx, dy = a[2] - my; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; }
    const th = -.5 * Math.atan2(2 * sxy, sxx - syy), P = A.map(a => rot(a[1] - mx, a[2] - my, th));
    const ext = Math.max(...P.map((p, i) => Math.hypot(p[0], p[1]) + CHEM[A[i][0]].r * .62), 1), k = Math.min(R / ext, R / 16);
    const at = (/** @type {number} */ i) => [x0 + P[i][0] * k, y0 + P[i][1] * k];
    for (const [i, j, o] of g.b) {
      const [x1, y1] = at(i), [x2, y2] = at(j), dl = Math.hypot(x2 - x1, y2 - y1) || 1, gap = Math.max(2.2, 2.6 * k);
      for (let q = 0; q < o; q++) {
        const off = (q - (o - 1) / 2) * gap, ox = -(y2 - y1) / dl * off, oy = (x2 - x1) / dl * off;
        out.push(`<line x1="${f1(x1 + ox)}" y1="${f1(y1 + oy)}" x2="${f1(x2 + ox)}" y2="${f1(y2 + oy)}" stroke="${o > 1 ? '#bee6ff' : '#dce6f5'}" stroke-width="${f1(Math.max(1.2, 1.8 * k))}" stroke-opacity=".85"/>`);
      }
    }
    A.forEach((a, i) => {
      const [x, y] = at(i), r = CHEM[a[0]].r * .62 * k;
      out.push(`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${hex(CHEM[a[0]].c)}"/>`);
      if (a[0] !== 'H' && r > 6) out.push(`<text x="${f1(x)}" y="${f1(y + r * .36)}" font-size="${f1(r)}" fill="#fff" text-anchor="middle" font-weight="700">${a[0]}</text>`);
      if (a[3]) out.push(`<circle cx="${f1(x + r * .8)}" cy="${f1(y - r * .8)}" r="${f1(Math.max(4, r * .6))}" fill="#ffe26a" fill-opacity=".3"/><circle cx="${f1(x + r * .8)}" cy="${f1(y - r * .8)}" r="${f1(Math.max(1.8, r * .28))}" fill="#ffe7a0"/>`);
    });
  };
  const rest = L.slice(1), m = rest.length;
  if (mini) {
    const h = 118 + Math.ceil(m / 3) * 62; mol(L[0], 120, 44, 40);
    out.push(`<text x="120" y="102" font-size="14" fill="${L[0].star ? '#ffe08c' : '#fff'}" text-anchor="middle" font-weight="700">${L[0].f} · ${L[0].v}</text>`);
    rest.forEach((it, q) => { const x = 40 + 80 * (q % 3), y = 136 + 62 * Math.floor(q / 3); mol(it, x, y, 20);
      out.push(`<text x="${x}" y="${y + 34}" font-size="12" fill="${it.star ? '#ffe08c' : '#c9d3e6'}" text-anchor="middle">${it.f} · ${it.v}</text>`); });
    return `<svg viewBox="0 0 240 ${h}" role="img" aria-label="Портрет бульона: ${L.map(x => x.f).join(', ')}" font-family="system-ui,sans-serif">${out.join('')}</svg>`;
  }
  rest.forEach((it, q) => {
    const t = Math.PI / 2 + .5 + (q + .5) / m * (TAU - 1), x = cx + 245 * Math.cos(t), y = cy + 118 * Math.sin(t); // низ под подписью — пуст
    mol(it, x, y - 6, 30);
    out.push(`<text x="${f1(x)}" y="${f1(y + 34)}" font-size="12" fill="${it.star ? '#ffe08c' : '#c9d3e6'}" text-anchor="middle">${it.f} · ${it.v}</text>`);
  });
  const c0 = L[0]; mol(c0, cx, cy - 12, 70);
  out.push(`<text x="${cx}" y="${cy + 74}" font-size="16" fill="#fff" text-anchor="middle" font-weight="700">${c0.unk ? '' : c0.n + ' '}${c0.f} · ${c0.v}</text>`);
  if (c0.star) out.push(`<text x="${cx}" y="${cy + 92}" font-size="12" fill="#ffe08c" text-anchor="middle">из вещества твоих звёзд</text>`);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Портрет бульона: ${L.map(x => x.f).join(', ')}" font-family="system-ui,sans-serif">${out.join('')}</svg>`;
}

// Молекула кодекса: связи (кратные — параллельными линиями), атомы шарами с буквой, золотая искра — атом из твоей звезды.
// mol: { atoms: [{ el, star }], bonds: [[i, j]…] (кратная — несколько раз), x, y, age, R, wp: [[x, y]…] — точки атомов в мире }
/** @param {any} mol @param {number} al */
function molDraw(mol, al) {
  const z = cam.z, [cx, cy] = W2S(mol.x, mol.y), ka = appear(mol.age), a = al * ka, pts = mol.wp.map((/** @type {number[]} */ p) => W2S(p[0], p[1]));
  if (mol.atoms.length > 1) glow(cx, cy, mol.R * z * 1.4, [140, 235, 170], .12 * a);
  const seen = new Map(), ord = (/** @type {number} */ i, /** @type {number} */ j) => mol.bonds.filter((/** @type {number[]} */ b) => (b[0] === i && b[1] === j) || (b[0] === j && b[1] === i)).length;
  for (const [i, j] of mol.bonds) {
    const key = Math.min(i, j) * 999 + Math.max(i, j), n = ord(i, j), k = seen.get(key) || 0; seen.set(key, k + 1);
    const dx = pts[j][0] - pts[i][0], dy = pts[j][1] - pts[i][1], L = Math.hypot(dx, dy) || 1, o = (k - (n - 1) / 2) * Math.max(2.5, 3.2 * z);
    const ox = -dy / L * o, oy = dx / L * o;
    line(pts[i][0] + ox, pts[i][1] + oy, pts[j][0] + ox, pts[j][1] + oy, n > 1 ? [190, 230, 255] : [220, 230, 245], .85 * a, Math.max(1.2, (n > 1 ? 1.5 : 2.2) * z));
  }
  mol.atoms.forEach((/** @type {any} */ at, /** @type {number} */ i) => {
    const d = CHEM[at.el], [sx, sy] = pts[i], r = d.r * z * popIn(ka);
    glow(sx, sy, r * 1.25, [150, 190, 255], .1 * a);
    ball(sx, sy, r * .62, d.c, a);
    if (at.star) { const qx = sx + r * .5, qy = sy - r * .5; glow(qx, qy, Math.max(5, r * .45), GOLD, .5 * a); ball(qx, qy, Math.max(1.8, r * .14), [255, 235, 160], a); }
    if (r > 9) label(at.el, sx, sy, Math.max(9, r * .5), at.el === 'H' || at.el === 'S' ? [40, 40, 50] : [255, 255, 255], .85 * a);
  });
}
