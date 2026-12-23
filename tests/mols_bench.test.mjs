// Уровень 6 «Молекулы»: лента и экспериментальный стол, кольца (автор 06.12, урок 255; правда — design/6_molecules.md).
// Лента — стопки в один ряд во всю ширину, тесно — сжимается до TB_RIB_MIN, дальше листается стрелками. Над ней стол: куски крупно,
// тут сцепляют, делают кратнее, рвут и замыкают кольцо. Каталог узнаёт кольца: бензол C₆H₆ и циклогексан C₆H₁₂.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadGame } from './harness.mjs';

// known — стоп-кадры обучения уже видены (жесты не встают на паузу); «Кольцо» не в их числе
function table(seed = 3, known = true) {
  const g = loadGame({ seed });
  g.ev(`G.started = true; jumpTo(5); G.trans = 99; Cine.clear(); Spot.clear()`);
  if (known) g.ev(`for (const t of ['Свободная связь', 'Обрывок', 'Не из каталога', 'Интенсивность', 'Кратная связь', 'Распространение', 'Облако', 'Рождено', 'Не принёс']) Known.add('spot:' + t)`);
  g.ev(`(() => { const S = globalThis.S = Table;
    globalThis.fk = f => S.slots.findIndex(s => s && tbFormula(s.p) === f);
    globalThis.bf = () => S.bench.map(o => tbFormula(o.p)).join(' ');
    globalThis.chain = n => tbMk(Array(n).fill('C'), Array.from({ length: n - 1 }, (_, i) => [i, i + 1, 1]));
    globalThis.sat = q => { const el = q.el.slice(), b = q.b.map(x => x.slice()); for (let i = 0; i < q.el.length; i++) for (let k = tbFree({ el, b }, i); k > 0; k--) { el.push('H'); b.push([i, el.length - 1, 1]); } return tbMk(el, b); };
    // жест мышью: нажать в A, вести 8 кадров, отпустить в B
    globalThis.DR = (A, B) => { mouse.has = true; mouse.x = A[0]; mouse.y = A[1]; mouse.down = true; mouse.clicked = true; tick(1 / 60);
      for (let k = 1; k <= 8; k++) { mouse.x = A[0] + (B[0] - A[0]) * k / 8; mouse.y = A[1] + (B[1] - A[1]) * k / 8; tick(1 / 60); }
      const v = S.verdict(); mouse.down = false; tick(1 / 60); return JSON.stringify(v); };
    globalThis.CL = A => { mouse.has = true; mouse.x = A[0]; mouse.y = A[1]; mouse.down = true; mouse.clicked = true; tick(1 / 60); mouse.down = false; tick(1 / 60); };
  })()`);
  return g;
}
const run = (g, n) => { for (let k = 0; k < n; k++) g.ev('if (Cine.stop) Cine.skip(); if (Spot.on) { Spot.t = 1; Spot.skip(); } tick(1 / 60)'); };

test('кольцо в коде: раскладка многоугольником, ключ отличает кольцо от цепочки, разрез раскрывает кольцо одним куском', () => {
  const g = table();
  const r = JSON.parse(g.ev(`JSON.stringify((() => {
    const c6 = chain(6), ring = S.ringed(c6, 0, 5), cy = sat(ring), hex = sat(tbMk(Array(6).fill('C'), [[0, 1, 2], [1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1]]));
    const d = ring.xy.map((p, i) => Math.hypot(p[0] - ring.xy[(i + 1) % 6][0], p[1] - ring.xy[(i + 1) % 6][1]));
    const cut = tbCut(cy, cy.b.findIndex(x => cy.el[x[0]] === 'C' && cy.el[x[1]] === 'C'));
    return { ring: tbRing(ring).length, tree: tbRing(c6).length, side: Math.min(...d), cyF: tbFormula(cy), hexF: tbFormula(hex), same: cy.k === hex.k, cut: cut.length, cutN: cut[0].el.length, cutRing: tbRing(cut[0]).length };
  })())`));
  assert.equal(r.ring, 6, 'в замкнутой цепи кольцо из шести');
  assert.equal(r.tree, 0, 'у цепочки колец нет');
  assert.ok(r.side > .99, `соседи по кольцу на длине связи: ${r.side}`);
  assert.equal(r.cyF, 'C₆H₁₂', 'циклогексан узнан каталогом');
  assert.equal(r.hexF, 'C₆H₁₂', 'гексен того же состава');
  assert.equal(r.same, false, 'ключи строения разные: кольцо не путается с цепочкой');
  assert.deepEqual([r.cut, r.cutN, r.cutRing], [1, 18, 0], 'связь кольца: кусок один, кольца больше нет');
});

test('каталог: бензол и циклогексан — по строению; гексен и раскрытое кольцо — не они', () => {
  const g = table();
  const r = JSON.parse(g.ev(`JSON.stringify((() => {
    const ring = S.ringed(chain(6), 0, 5), cyc = tbRing(ring); let bz = ring;
    for (let k = 0; k < 6; k += 2) { const u = cyc[k], v = cyc[(k + 1) % 6], bi = bz.b.findIndex(x => (x[0] === u && x[1] === v) || (x[0] === v && x[1] === u)); bz = tbMk(bz.el.slice(), bz.b.map((x, n) => n === bi ? [x[0], x[1], 2] : x.slice())); }
    const hex = sat(tbMk(Array(6).fill('C'), [[0, 1, 2], [1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1]]));
    return { cy: tbIdent(sat(ring))?.n, bz: tbIdent(sat(bz))?.n, hex: tbIdent(hex)?.n ?? null, n: COMP.length, ring: COMP.filter(x => x.ring).map(x => x.f).join() };
  })())`));
  assert.equal(r.cy, 'циклогексан');
  assert.equal(r.bz, 'бензол', 'двойные через одну — бензол');
  assert.equal(r.hex, null, 'цепочка C₆H₁₂ с двойной связью в каталоге не бензол и не циклогексан');
  assert.equal(r.n, 25, 'каталог: 23 прежних и два кольца');
  assert.equal(r.ring, 'C₆H₆,C₆H₁₂');
  assert.equal(g.ev(`cxMol('C₆H₁₂').atoms.length`), 18, 'кодекс рисует кольцо и не уходит по кругу');
});

test('стол: карточку на стол, второй атом на первый — связь; клик по связи — кратнее; правая кнопка — разрыв; кусок на ленту', () => {
  const g = table();
  run(g, 60);
  const [bx, by, bw, bh] = g.ev('S.geo().bench');
  g.ev(`DR(S.cardPts(fk('O')).pts[0], [${bx + bw / 2}, ${by + bh / 2}])`);
  assert.equal(g.ev('bf()'), 'O', 'кислород лёг на стол');
  assert.equal(g.ev(`S.slots[fk('O')].n`), 5, 'из стопки ушёл один');
  const v = JSON.parse(g.ev(`DR(S.cardPts(fk('H')).pts[0], S.benchPts(0).pts[0])`));
  assert.deepEqual(v, ['связь H–O → ·OH', true], 'подсказка до отпускания');
  assert.equal(g.ev('bf()'), '·OH');
  assert.equal(g.ev('S.st.bonds'), 1, 'шаг «Сцепить два атома» засчитан со стола');
  run(g, 3);
  g.ev(`DR(S.cardPts(fk('H')).pts[0], S.benchPts(0).pts[S.bench[0].p.el.indexOf('O')])`);
  assert.equal(g.ev('bf()'), 'H₂O');
  assert.ok(g.ev(`S.found.includes('H₂O')`), 'вода на столе — открытие');
  run(g, 3);
  // связь O–O на столе: клик — двойная, правая кнопка — снова одинарная
  g.ev(`S.bench.push({ p: tbMk(['O', 'O'], [[0, 1, 1]]), star: false, x: .8, y: .5 })`);
  const mid = `(() => { const C = S.benchPts(1), [i, j] = S.bench[1].p.b[0]; return [(C.pts[i][0] + C.pts[j][0]) / 2, (C.pts[i][1] + C.pts[j][1]) / 2]; })()`;
  g.ev(`CL(${mid})`);
  assert.ok(g.ev(`S.found.includes('O₂')`), 'клик по связи на столе — двойная');
  run(g, 3);
  g.ev(`(() => { const m = ${mid}; mouse.x = m[0]; mouse.y = m[1]; return S.drop(); })()`);
  assert.equal(g.ev('tbFormula(S.bench[1].p)'), '·O₂', 'правая кнопка по двойной — одинарная');
  g.ev(`(() => { const m = ${mid}; mouse.x = m[0]; mouse.y = m[1]; return S.drop(); })()`);
  assert.equal(g.ev('bf()'), 'H₂O O O', 'одинарная — два куска, оба на столе');
  // готовое со стола — на ленту (шапка ленты)
  const n0 = g.ev(`fk('H₂O') < 0 ? 0 : S.slots[fk('H₂O')].n`), [x, y, w] = g.ev('[S.geo().x, S.geo().y, S.geo().w]');
  const v2 = JSON.parse(g.ev(`DR(S.benchPts(0).pts[0], [${x + w / 2}, ${y - 14}])`));
  assert.deepEqual(v2, ['на ленту', true]);
  assert.equal(g.ev(`S.slots[fk('H₂O')].n`), n0 + 1, 'вода в стопке ленты');
  assert.equal(g.ev('bf()'), 'O O');
});

test('клик по куску стола (урок 265): атом или молекула — весь кусок на ленту, в свою стопку; связь — кратнее; сдвиг — перетаскивание; лента полна — остаётся', () => {
  const g = table();
  run(g, 60);
  // вода и одиночный O на столе
  g.ev(`S.bench.push({ p: tbComp('H₂O'), star: false, x: .3, y: .5 }, { p: tbMk(['O'], []), star: false, x: .7, y: .5 })`);
  const nW = g.ev(`fk('H₂O') < 0 ? 0 : S.slots[fk('H₂O')].n`), nO = g.ev(`S.slots[fk('O')].n`);
  // клик по атому H воды — уходит вся вода
  g.ev(`CL(S.benchPts(0).pts[S.bench[0].p.el.indexOf('H')])`);
  assert.equal(g.ev('bf()'), 'O', 'вода ушла со стола целиком');
  assert.equal(g.ev(`S.slots[fk('H₂O')].n`), nW + 1, 'вода в своей стопке');
  // одиночный атом — в стопку O
  g.ev(`CL(S.benchPts(0).pts[0])`);
  assert.equal(g.ev('bf()'), '', 'атом ушёл со стола');
  assert.equal(g.ev(`S.slots[fk('O')].n`), nO + 1, 'атом лёг стопкой к своим');
  // клик по связи — по-прежнему кратнее, кусок остаётся
  g.ev(`S.bench.push({ p: tbMk(['O', 'O'], [[0, 1, 1]]), star: false, x: .5, y: .5 })`);
  g.ev(`(() => { const C = S.benchPts(0), [i, j] = S.bench[0].p.b[0]; CL([(C.pts[i][0] + C.pts[j][0]) / 2, (C.pts[i][1] + C.pts[j][1]) / 2]); })()`);
  assert.equal(g.ev('bf()'), 'O₂', 'клик по связи — двойная, на столе');
  // нажал и повёл по столу — перетаскивание (переложить), не на ленту
  const [bx, by, bw, bh] = g.ev('S.geo().bench');
  g.ev(`DR(S.benchPts(0).pts[0], [${bx + bw * .8}, ${by + bh * .5}])`);
  assert.equal(g.ev('bf()'), 'O₂', 'сдвиг — переложил, кусок на столе');
  assert.ok(g.ev('S.bench[0].x') > .7, 'кусок переехал');
  // наведение без нажатия — подсказка «кликни: на ленту» (кусок стола под курсором)
  g.ev(`(() => { const p = S.benchPts(0).pts[0]; mouse.has = true; mouse.idle = false; mouse.down = false; mouse.x = p[0]; mouse.y = p[1]; tick(1 / 60); })()`);
  assert.equal(g.ev(`S.hov && S.hov.k === 'bat' && S.hov.bi < 0`), true, 'наведён кусок стола, не связь');
  // лента полна — кусок остаётся, надпись с советом
  g.ev(`S.fits = () => false; CL(S.benchPts(0).pts[0])`);
  assert.equal(g.ev('bf()'), 'O₂', 'лента полна — кусок на столе');
  assert.ok(g.ev(`S.floats.some(f => /лента полна/.test(f.txt))`), 'надпись «лента полна»');
  assert.match(g.ev('S.gest().obj'), /кусок стола: кликнуть/, 'строка жестов знает клик по столу');
});

test('кольцо мышью: атом цепочки на атом того же куска — кольцо, стоп-кадр «Кольцо»; соседей и без точек — нельзя', () => {
  const g = table();
  run(g, 60);
  g.ev(`S.chap = 3; S.bench.push({ p: chain(6), star: false, x: .5, y: .5 })`);
  const deg = `(p, i) => p.b.filter(x => x[0] === i || x[1] === i).length`;
  const ends = g.ev(`(() => { const p = S.bench[0].p, d = ${deg}; return p.el.map((_, i) => i).filter(i => d(p, i) === 1); })()`);
  // соседние атомы — уже связаны
  const nb = g.ev(`(() => { const p = S.bench[0].p, [i, j] = p.b[0]; return S.ringNo(p, i, j); })()`);
  assert.equal(nb, 'они уже связаны: кликни связь, и она станет кратнее');
  assert.equal(g.ev(`S.canRing(S.bench[0].p)`), true, 'подсказка про кольцо может прийти');
  const v = JSON.parse(g.ev(`DR(S.benchPts(0).pts[${ends[0]}], S.benchPts(0).pts[${ends[1]}])`));
  assert.deepEqual(v, ['кольцо из 6 → ·C₆', true]);
  assert.equal(g.ev('tbRing(S.bench[0].p).length'), 6, 'кольцо замкнулось');
  assert.equal(g.ev('S.st.ring'), 1);
  assert.equal(g.ev(`Spot.q.some(s => s.txt === 'Кольцо') || Spot.txt === 'Кольцо'`), true, 'стоп-кадр первого кольца');
  // водород на все точки — циклогексан
  g.ev(`S.bench[0].p = sat(S.bench[0].p); S.made(S.bench[0].p, false, 100, 100)`);
  assert.ok(g.ev(`S.found.includes('C₆H₁₂')`), 'циклогексан открыт');
  // насыщенный атом кольцо не замыкает
  assert.match(g.ev(`S.ringNo(S.bench[0].p, 0, 3)`), /нет свободной связи/);
});

test('стол держит TB_BENCH кусков; полный — карточку не принимает; разрыв на полном — меньший кусок на ленту', () => {
  const g = table();
  run(g, 60);
  g.ev(`S.putN(tbMk(['C'], []), 4, 0)`);
  for (let k = 0; k < 4; k++) g.ev(`S.place(fk('C'), 100, 100)`);
  assert.equal(g.ev('S.bench.length'), g.ev('TB_BENCH'));
  assert.equal(g.ev(`S.place(fk('C'), 100, 100)`), -1, 'пятый не влез');
  assert.ok(g.ev(`S.floats.some(f => f.txt === 'стол полон: кликни готовое, оно уйдёт на ленту')`));
  g.ev(`S.bench[0].p = tbMk(['C', 'O'], [[0, 1, 1]])`);
  const n0 = g.ev(`fk('O') < 0 ? 0 : S.slots[fk('O')].n`);
  g.ev(`S.benchCut(0, 0, 100, 100)`);
  assert.equal(g.ev('S.bench.length'), 4, 'на столе тесно — второй кусок не лёг');
  assert.equal(g.ev(`S.slots[fk('O')].n`), n0 + 1, 'кислород ушёл на ленту');
});

test('лента: один ряд во всю ширину, сжимается до TB_RIB_MIN, дальше стрелки; карточка за краем — null, листание и показ новой', () => {
  const g = table();
  run(g, 30);
  const a = g.ev(`(() => { const G0 = S.geo(); return { y: G0.y, w: G0.w, over: G0.over, n: S.ribList().length, cw: G0.cw, W: G.W }; })()`);
  assert.equal(a.over, false, 'шесть стопок влезают');
  assert.equal(a.w, a.W - 32, 'панели законов нет — лента во всю ширину');
  assert.equal(g.ev('S.geo().bench[2]'), a.w, 'места «Закон» нет (урок 256): на 800 × 600 стол во всю ширину, как лента');
  assert.equal(g.ev(`S.ribList().every(s => S.cardAt(s)[1] === ${a.y})`), true, 'все карточки в одном ряду');
  g.ev(`for (const f of ['H₂O', 'CH₄', 'NH₃', 'CO₂', 'HCN', 'O₂', 'N₂', 'CH₃OH', 'H₂O₂', 'C₂H₆', 'H₂CO', 'C₂H₄', 'C₂H₂']) S.putN(tbComp(f), 1, 0); S.ribOff = 0`);
  const b = g.ev(`(() => { const G0 = S.geo(); return { over: G0.over, cols: G0.cols, cw: G0.cw, n: S.ribList().length }; })()`);
  assert.equal(b.over, true, 'девятнадцать стопок не влезли');
  assert.equal(b.cw, g.ev('TB_RIB_MIN'), 'карточки сжались до TB_RIB_MIN');
  const last = g.ev('S.ribList()[S.ribList().length - 1]');
  assert.equal(g.ev(`S.cardAt(${last})`), null, 'последняя за краем');
  const r = g.ev('S.ribArrow(1)');
  g.ev(`CL([${r[0] + r[2] / 2}, ${r[1] + r[3] / 2}])`);
  assert.equal(g.ev('S.ribOff'), b.cols - 1, 'стрелка листает на страницу');
  g.ev(`S.ribOff = 0; S.ribShow(${last})`);
  assert.ok(g.ev(`!!S.cardAt(${last})`), 'ribShow — карточка видна');
});

test('обучение: что делать со столом, говорит лента главы 1; первый стоп-кадр — «Свободная связь», не раньше SPOT_GAP после неё (урок 321)', () => {
  const g = table(3, false);
  let t0 = null, t1 = null, first = '';
  for (let k = 0; k < 900 && !first; k++) {
    if (g.ev('Spot.on')) { first = g.ev('Spot.txt'); t1 = g.ev('G.T'); }
    g.ev('if (Cine.stop) { Cine.skip(); globalThis.__c = G.T; } tick(1 / 60)');
  }
  t0 = g.ev('globalThis.__c');
  assert.equal(first, 'Свободная связь');
  assert.ok(t1 - t0 >= g.ev('SPOT_GAP') - .1, `между лентой и кадром — перерыв: ${(t1 - t0).toFixed(1)} с`);
  assert.match(g.ev('TB_CH[1].line'), /Кликни атом на ленте, чтобы взять его в руку, а потом кликни по столу/);
});

test('глава 2 «Мир»: стоп-кадры не стеной — «Облако» и «Интенсивность» каждый в свой момент; «Распространение» и «Рождено» сказала лента (уроки 260, 263, 321)', () => {
  const g = table(3, false);
  g.ev(`for (const t of ['Свободная связь', 'Обрывок']) Known.add('spot:' + t);
    Object.assign(S.st, { bonds: 2, frag: 1, multi: 1 }); S.found.push('H₂O', 'CH₄'); S.exRes.shop = 0; Spot.gap = 99`); // глава 1 сделана (три цели из пяти), из облака не брал; «Мастерская» сыграна (урок 271)
  const seen = [], watch = n => { for (let k = 0; k < n; k++) {
    const t = g.ev('Spot.on ? Spot.txt : ""'); if (t && seen[seen.length - 1] !== t) seen.push(t);
    g.ev('if (Cine.stop) Cine.skip(); if (Spot.on) { Spot.t = 1; Spot.skip(); } mouse.has = false; tick(1 / 60)'); } };
  watch(900);
  assert.equal(g.ev('S.chap'), 2);
  assert.deepEqual(seen.filter(t => ['Облако', 'Распространение', 'Интенсивность'].includes(t)), [], 'в начале главы 2 ни одного');
  assert.equal(g.ev('S.barsOn()'), true, 'с главы 2 шкалы на экране');
  g.ev(`S.putN(tbComp('H₂O'), 3, 0); S.toCloud(fk('H₂O'), 300, 300)`); watch(240);
  assert.deepEqual(seen.slice(-1), ['Облако'], 'отпустил своё в облако — «Облако»');
  g.ev(`S.toCloud(fk('H₂O'), 320, 300); S.toCloud(fk('H₂O'), 340, 300)`); watch(240);
  assert.equal(g.ev('S.offers().length > 0 && !Spot.q.some(s => s.txt === "Распространение")'), true, 'покупка зажглась, а о ней уже сказала лента главы');
  assert.equal(g.ev('Spot.had("Интенсивность")'), false, 'из облака ещё не брал');
  g.ev(`(() => { const o = S.cloud.find(q => !q.dead && !q.own && q.p.el.length === 1); const [x, y] = W2S(o.x, o.y); S.mine(o, x, y); })()`); watch(60 * 9);
  assert.deepEqual(seen.slice(-1), ['Интенсивность'], 'забрал атом из облака — «Интенсивность»');
});

test('рука (урок 269): клик по карточке ленты — вещество в руке; клик ставит одну штуку на стол, на атом, в облако, на карточку; правая кнопка — рука пуста', () => {
  const g = table();
  run(g, 400); // глава 1 началась: стоп-кадры учат с главы 1
  const n = f => g.ev(`(S.slots[fk('${f}')] || { n: 0 }).n`), hand = () => g.ev('S.hand ? tbFormula(S.slots[S.hand.s].p) : null');
  const [bx, by, bw, bh] = JSON.parse(g.ev('JSON.stringify(S.geo().bench)'));
  assert.match(g.ev('S.gest().obj'), /^атом на ленте: кликнуть, он в руке/);
  g.ev(`CL(S.cardPts(fk('H')).pts[0])`);
  assert.equal(hand(), 'H', 'клик по карточке — H в руке');
  assert.equal(n('H'), 10, 'из стопки не ушёл');
  assert.equal(g.ev('S.canDrop()'), true, 'в руке — на сенсоре кнопка ✕');
  assert.equal(g.ev('S.gest().obj'), 'клик: поставить · правая кнопка: убрать из руки');
  run(g, 2);
  assert.equal(g.ev('Known.has("msg:tb:hand") && !Spot.had("Рука")'), true, 'первое взятие — строка о руке, без паузы (урок 321)');
  assert.equal(hand(), 'H', 'рука держит');
  g.ev(`CL([${bx + bw / 2}, ${by + bh / 2}])`);
  assert.equal(g.ev('bf()'), 'H', 'клик по столу — одна штука легла');
  assert.deepEqual([n('H'), hand()], [9, 'H'], 'стопка меньше на одну, рука осталась');
  g.ev(`mouse.x = S.benchPts(0).pts[0][0]; mouse.y = S.benchPts(0).pts[0][1]; mouse.down = false; tick(1 / 60)`);
  assert.equal(JSON.parse(g.ev('JSON.stringify(S.verdict())'))[0], 'связь H–H → H₂', 'подсказка-исход та же, что у перетаскивания');
  g.ev(`CL(S.benchPts(0).pts[0])`);
  assert.equal(g.ev('bf()'), 'H₂', 'клик по атому куска стола — связь');
  assert.equal(n('H'), 8);
  g.ev(`mouse.x = S.cardPts(fk('H')).pts[0][0]; mouse.y = S.cardPts(fk('H')).pts[0][1]; tick(1 / 60)`);
  assert.equal(JSON.parse(g.ev('JSON.stringify(S.verdict())'))[0], 'убрать из руки', 'над своей карточкой');
  g.ev('S.cloud = []');
  assert.equal(g.ev('S.hitAt(30, 150).k'), 'void');
  const th = g.ev('S.st.thrown');
  g.ev('CL([30, 150])');
  assert.deepEqual([g.ev('S.st.thrown') - th, n('H'), hand()], [1, 7, 'H'], 'клик в облако — одна штука в облаке');
  g.ev(`CL(S.cardPts(fk('O')).pts[0])`);
  assert.ok(g.ev(`fk('·OH') >= 0`), 'клик по другой карточке — сцепить: ·OH');
  assert.deepEqual([n('H'), hand()], [6, 'H']);
  // правая кнопка в руке: рука пуста, остаток на ленте, связь под курсором не рвётся
  const mid = `(() => { const C = S.benchPts(0); return [(C.pts[0][0] + C.pts[1][0]) / 2, (C.pts[0][1] + C.pts[1][1]) / 2]; })()`;
  g.ev(`(() => { const m = ${mid}; mouse.x = m[0]; mouse.y = m[1]; })()`);
  assert.equal(g.ev('S.drop()'), true);
  assert.deepEqual([hand(), n('H'), g.ev('bf()')], [null, 6, 'H₂'], 'рука пуста, H на ленте, H₂ целый');
  g.ev('S.drop()');
  assert.equal(g.ev('bf()'), 'H H', 'пустая рука: правая кнопка по связи рвёт, как раньше');
  // пустая рука: клик по куску стола — на ленту (урок 265)
  g.ev(`CL(S.benchPts(0).pts[0])`);
  assert.equal(g.ev('S.bench.length'), 1, 'кусок стола ушёл на ленту');
  // та же карточка — рука пуста; пустое место ленты — тоже
  g.ev(`CL(S.cardPts(fk('O')).pts[0])`); assert.equal(hand(), 'O');
  g.ev(`CL(S.cardPts(fk('O')).pts[0])`); assert.equal(hand(), null, 'клик по той же карточке — рука пуста (так и на сенсоре)');
  // стопка кончилась — рука пустеет сама
  g.ev(`CL(S.cardPts(fk('S')).pts[0])`); assert.equal(hand(), 'S');
  g.ev(`CL([${bx + bw * .3}, ${by + bh * .4}])`);
  assert.deepEqual([g.ev(`fk('S')`), hand()], [-1, null], 'последняя S на столе — рука пуста');
  // перетаскивание с ленты — прежний жест, рука пустеет
  g.ev(`CL(S.cardPts(fk('N')).pts[0])`); assert.equal(hand(), 'N');
  g.ev(`DR(S.cardPts(fk('C')).pts[0], [${bx + bw * .7}, ${by + bh * .5}])`);
  assert.equal(hand(), null);
  assert.ok(g.ev(`S.bench.some(o => o.p.el.includes('C'))`), 'зажал и отпустил на столе — C на столе: ' + g.ev('bf()'));
});

test('рука (урок 269): обучение на клик — лента главы 1 и строка о руке, стоп-кадров «Экспериментальный стол» и «Рука» нет (урок 321)', () => {
  const src = readFileSync(new URL('../js/s3_table.js', import.meta.url), 'utf8');
  assert.match(src, /Кликни атом на ленте, чтобы взять его в руку, а потом кликни по столу, чтобы поставить его\. Если кликнуть/);
  assert.match(src, /tipMsg\('tb:hand', `Теперь это вещество у тебя в руке\. Кликни по пустому месту стола, чтобы поставить его, или по атому на столе, чтобы прицепить к нему связью\./);
  assert.match(src, /Чтобы освободить руку, нажми правую кнопку/);
  assert.doesNotMatch(src, /Зажми атом на ленте и отпусти здесь|'Экспериментальный стол'|'Рука',/);
});
