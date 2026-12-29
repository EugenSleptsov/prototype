// «Адроны»: правила нити (js/s0_thread.js; автор 03.12, уроки 168–173, 249–252, 324). Линия, обмен, сдвиг, поколения, антинить, холод и
// тепло — на доске внутри открытого клубка (tests/hadrons_board.mjs). Карта, клубки и бот — hadrons_tangles.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { J, thr } from './hadrons_board.mjs';

test('нить: линия через трёх соседей разных цветов — протон или нейтрон, нить стягивается', () => {
  const g = thr(); g.ev(`board('0u1u2d0d1d2u'); drag([[0, 0], [0, 1], [0, 2]])`);
  assert.equal(g.ev('row(0)'), '0d1d2u'); g.step(60);
  assert.equal(g.ev('S.made.p'), 1); assert.equal(g.ev('S.white.length'), 1);
  g.ev('drag([[0, 2], [0, 1], [0, 0]])'); g.step(60);
  assert.equal(g.ev('S.made.n'), 1, 'в обратную сторону тоже');
});

test('нить: одинаковые цвета — отказ словами; три одинаковые формы складываются с самого начала (урок 249), Δ живёт два хода', () => {
  const g = thr(); g.ev(`board('0u0u1d0u1u2u'); drag([[0, 0], [0, 1], [0, 2]])`);
  assert.equal(g.ev('S.left()'), 6); assert.match(g.ev('S.floats.at(-1).txt'), /три разных цвета|одинаковый цвет/);
  assert.ok(g.ev(`S.has('delta')`), 'одинаковые формы открыты на старте');
  g.ev(`drag([[0, 3], [0, 4], [0, 5]])`); g.step(60);
  assert.equal(g.ev(`S.white[0].kind`), 'delta'); g.ev('S.turn()'); assert.equal(g.ev('S.white[0].kind'), 'delta'); g.ev('S.turn()');
  assert.equal(g.ev('S.white[0].kind'), 'p'); assert.equal(g.ev('S.pi.length'), 1, 'пион улетел');
});

test('нить: линия через двоих — обмен цветом за глюон, формы на местах; без глюонов и до объяснения — нет', () => {
  const g = thr(); g.ev(`board('0u1d2u'); drag([[0, 0], [0, 1]])`); assert.equal(g.ev('row(0)'), '0u1d2u');
  g.ev(`S.swapOn = true; S.gl = 3; drag([[0, 0], [0, 1]])`); assert.equal(g.ev('row(0)'), '1u0d2u'); assert.equal(g.ev('S.gl'), 2);
  g.ev(`S.gl = 0; drag([[0, 0], [0, 1]])`); assert.equal(g.ev('row(0)'), '1u0d2u');
});

test('нить: поперёк и наискосок — только со «Связью»; сдвиг даёт тяжёлый кварк; тройка только прямая (кнопки ломаных нет, урок 336)', () => {
  const g = thr(); g.ev(`board('0u0u0u', '1u1d1u', '2u2d2u'); drag([[0, 0], [1, 0], [2, 0]])`); assert.equal(g.ev('S.left()'), 9);
  g.ev(`S.buys.add('link'); drag([[0, 0], [1, 1], [2, 2]])`); assert.equal(g.ev('S.left()'), 6, 'наискосок'); assert.equal(g.ev('S.st.cross'), 1);
  g.step(60); g.ev(`board('0u1d2u', '1u2d0u', '2u0d1d'); drag([[0, 0], [1, 0], [1, 1]])`); assert.equal(g.ev('S.left()'), 9, 'прямая не гнётся');
  assert.equal(g.ev('S.shift(0, 1)'), false, 'сдвига ещё нет');
  g.ev(`board('0s1d2u', '1u2d0u', '2u0d1d'); S.buys.add('gen2'); S.tickPow = () => {}; drag([[0, 0], [0, 1], [0, 2]])`); assert.equal(g.ev('S.sh'), 1, 'тяжёлый в белом');
  g.step(60); assert.equal(g.ev('S.shift(1, 1)'), true); assert.equal(g.ev('S.sh'), 0); assert.equal(g.ev('S.shift(1, 1)'), false, 'сдвиги кончились');
});

test('нить: видно TG_WIN кварков, взятое доливается из мотков, сдвиг ведёт нить сквозь окно и обратно (урок 170)', () => {
  const g = thr(); g.ev(`board('0u1d2u'.repeat(8))`); const all = '0u1d2u'.repeat(8), n = () => J(g, '[S.bd.rows[0].q.length, S.bd.rows[0].L.length, S.bd.rows[0].R.length]');
  assert.deepEqual(n(), [12, 6, 6]); assert.equal(g.ev('row(0)'), all.slice(12, 36));
  g.ev('drag([[0, 4], [0, 5], [0, 6]])'); assert.deepEqual(n()[0], 12); assert.equal(g.ev('S.left()'), 21); assert.equal(g.ev('S.bd.rows[0].off'), -6);
  const a = g.ev('row(0)'); g.ev('S.sh = 1'); assert.ok(g.ev('S.shift(0, 1)')); assert.equal(g.ev('row(0).slice(2)'), a.slice(0, -2)); g.ev('S.sh = 1; S.shift(0, -1)'); assert.equal(g.ev('row(0)'), a, 'вернулась та же');
  let k = 0; for (; k < 20; k++) { g.ev('S.sh = 1'); if (!g.ev('S.shift(0, 1)')) break; } assert.ok(k > 2 && k < 9, `моток кончился — дальше не сдвинуть: ${k}`);
});

test('вызовы: «Заказ» считает заказанное; «Узла», «Белой нити» и «Последней нити» нет (уроки 249, 324)', () => {
  const g = thr(); g.ev(`board('0u1d2u0u1d2u'); S.st.sw3 = 1; S.chap = 2.5; S.startFin('order'); S.fin.want = 'p'; S.finTurn('n', false)`); assert.equal(g.ev('S.fin.n'), 0);
  g.ev(`S.fin.want = 'p'; S.finTurn('p', false)`); assert.equal(g.ev('S.fin.n'), 1);
  g.ev('S.fin.left = 0'); g.step(1); assert.equal(g.ev('S.fins.order'), 1); assert.equal(g.ev('S.fin'), null);
  assert.equal(g.ev(`Object.values(TG_CH).filter(c => c.fin).map(c => c.fin).join()`), 'order,rare,zoo');
  assert.equal(g.ev(`Object.keys(TG_CH).map(Number).sort((a, b) => a - b).join()`), '1,2,2.5,4,4.5,5,5.5,6');
});

test('«Зоопарк»: повтор того же вида дешевле на очко, до нуля; подсказка и путь ищут то, что сейчас дороже; строка у линии называет цену (урок 324)', () => {
  const g = thr(); g.ev(`board('0u0d1u1d2u2d'); Object.assign(S.st, { sw3: 1 }); for (const k of ['link', 'exo']) S.buys.add(k); S.chap = 5.5; S.startFin('zoo')`);
  const V = () => g.ev(`['meson', 'hexa', 'tetra', 'penta'].map(k => S.zooV(k)).join()`), T = k => g.ev(`S.finTurn('${k}', false), S.fin.n`);
  assert.equal(V(), '1,2,3,4'); assert.equal(T('meson'), 1); assert.equal(T('meson'), 1, 'второй пион очков не даёт');
  assert.equal(T('hexa'), 3); assert.equal(T('hexa'), 4); assert.equal(T('hexa'), 4); assert.equal(T('tetra'), 7); assert.equal(T('penta'), 11); assert.equal(V(), '0,0,2,3');
  assert.equal(T('p'), 11, 'обычное белое не в счёт');
  // на нити есть гексакварк (очков 0) и тетракварк: путь — тетракварк; цена видна у линии
  g.ev(`board('0u0d1u1d2u2d')`); assert.equal(g.ev('S.exoPath()'), null, 'гексакварк уже ничего не даёт'); assert.ok(g.ev('!!S.exoPath(true)'), 'но собрать его можно: ход есть');
  g.ev('globalThis.md = S.fin.made; S.fin.made = {}'); assert.equal(g.ev('S.kind(S.exoPath().map(c => c.q))'), 'hexa'); g.ev('S.path = S.exoPath()'); assert.match(g.ev('S.judge().txt'), /очки: 2/); g.ev('S.path = []; S.fin.made = md');
  g.ev('S.fin.left = 0'); g.step(1); assert.equal(g.ev('S.fins.zoo'), 11);
  assert.equal(g.ev(`S.zooV('penta')`), 0, 'вне вызова цен нет');
});

test('нить: антикварк рвёт тройку, пион его снимает; глюон даёт пион с главы 2 (урок 176)', () => {
  const g = thr(); g.ev(`board('0u1u1d2d'); S.bd.rows[0].q[2].anti = true; drag([[0, 1], [0, 2], [0, 3]])`);
  assert.equal(g.ev('S.left()'), 4, 'тройки через антикварк нет'); assert.ok(!g.ev('S.moves(S.bd.rows).some(m => m.length === 3)'));
  g.ev('S.chap = 1; drag([[0, 1], [0, 2]])'); g.step(60); assert.equal(g.ev('S.left()'), 2); assert.equal(g.ev('[S.st.meson, S.gl, S.st.glu].join()'), '1,0,0', 'в главе 1 без глюона');
  g.ev(`board('0u1u1d2d'); S.bd.rows[0].q[2].anti = true; S.chap = 2; S.st.sw3 = 1; drag([[0, 1], [0, 2]])`); g.step(60); assert.equal(g.ev('[S.gl, S.glIn()].join()'), '0,1', 'глюон ещё в пионе');
  g.step(90); assert.equal(g.ev('[S.gl, S.st.glu, S.glIn()].join()'), '1,1,0', 'пион распался, глюон долетел до запаса');
  g.ev(`board('0u1d2u'); drag([[0, 0], [0, 1], [0, 2]])`); g.step(60); assert.equal(g.ev('S.gl'), 1, 'протон и нейтрон глюона не дают');
});

test('нить: глюон есть, но ни один обмен не даст хода — тупик; до «Связи» обмен через нити не в счёт (уроки 249, 320)', () => {
  const g = thr(); g.ev(`board('1u0U2u2u2u2u1u1d0D1d1u2u'); S.chap = 2; S.swapOn = true; S.gl = 1`);
  assert.equal(g.ev('S.moves(S.bd.rows).length'), 0); assert.ok(g.ev('S.stuck()')); assert.ok(!g.ev('S.rescue()'), 'обмен ничего не даёт');
  g.ev('S.bd.rows[0].q[3].col = 0; S.lk = null'); assert.equal(g.ev('S.moves(S.bd.rows).length'), 0); assert.equal(g.ev('S.rescue().k'), 'sw', 'обмен 0u↔2u даст тройку');
  const h = thr(); h.ev(`board('0u1d0u1d', '2u2u2u2u'); S.chap = 2; S.swapOn = true; S.gl = 3`); assert.equal(h.ev('S.has("link")'), false); assert.ok(!h.ev('S.rescue()'), 'рукой цвет с соседней нити не взять');
  h.ev(`S.buys.add('link'); S.lk = null`); assert.ok(h.ev('!S.stuck() || !!S.rescue()'), 'со «Связью» есть и ход, и обмен');
});

test('нить: учебный клубок на обмен — сперва пион, потом троек нет, и один обмен открывает всё (урок 179)', () => {
  const g = thr(); g.ev(`board('0u1d2u')`);
  for (let i = 0; i < 15; i++) { g.ev(`globalThis.R = [{ off: -4, q: S.swapRow() }]`); assert.equal(g.ev('R[0].q.length'), 8);
    assert.ok(g.ev('S.moves(R).every(m => m.length === 2) && S.moves(R).length > 0'), 'только пион');
    assert.ok(g.ev('R = S.without(R, S.moves(R)[0]), !S.moves(R).length && !!S.swapOf(R, true)')); }
});

test('нить: поколения — тяжёлый подходит к любой форме, гиперон каскадом доходит до нуклона; c на нити распадается', () => {
  const g = thr(); g.ev(`board('0u1u2s0c1u2u0u'); S.bd.rows[0].q[3].life = 2; drag([[0, 0], [0, 1], [0, 2]])`); g.step(90);
  assert.equal(g.ev('S.white[0].kind'), 'hyp'); assert.equal(g.ev('S.kn'), 18, '3 ✦ за белое, 3 за s и 12 за новое в кодексе');
  assert.equal(g.ev('S.bd.rows[0].q[0].fl'), 'c'); g.ev('S.turn()'); assert.equal(g.ev('S.bd.rows[0].q[0].fl'), 's', 'c стал s');
  assert.equal(g.ev('S.white[0].kind'), 'p');
});

test('нить: антинить — пион, антинуклон сжигает нуклон, экзотика по составу; кварк с антикварком тройкой не складываются', () => {
  const g = thr(), K = L => g.ev(`S.kind(${JSON.stringify(L.map(x => ({ col: +x[0], fl: x[1].toLowerCase(), anti: x[1] !== x[1].toLowerCase() })))})`);
  assert.equal(K(['0u', '0D']), 'meson'); assert.equal(K(['0u', '1D']), ''); assert.equal(K(['0U', '1D', '2U']), 'anti'); assert.equal(K(['0u', '1D', '2u']), '');
  assert.equal(K(['0u', '1d', '0U', '1D']), ''); g.ev(`S.buys.add('exo')`);
  assert.equal(K(['0u', '1d', '0U', '1D']), 'tetra'); assert.equal(K(['0u', '1d', '2u', '2d', '2U']), 'penta'); assert.equal(K(['0u', '1d', '2u', '0d', '1u', '2d']), 'hexa'); assert.equal(K(['0u', '0d', '0u', '0d', '1u', '2d']), '');
  g.ev(`board('0u1u'); S.body('', { x: S.C.x + 2, y: S.C.y }, ['u', 'u', 'd']); S.an.push({ x: S.C.x, y: S.C.y, k: 'p', t: 0 })`); g.step(300); // протон уплыл к своему месту, антипротон догоняет
  assert.equal(g.ev('S.white.length + S.an.length'), 0); assert.equal(g.ev('S.st.burn'), 1);
});

test('нить: антинить ходит каждый ход — тройка складывается, сдвиг по кругу, пион через нити; погашенное не приходит, моток конечен (урок 249)', () => {
  const g = thr(); g.ev(`for (const k of ['link', 'anti']) S.buys.add(k); S.st.sw3 = 1; S.chap = 5; board('0u1d2u0d1u2d0u1d2u0d1u2d', '1u2d0u1d2u0d1u2d0u1d2u0d', '2u0d1u2d0u1d2u0d1u2d0u1d', '0U0D1U1D2U2D0U0D1U1D2U2D')`);
  assert.equal(g.ev('S.anFind().length'), 0, 'готовых троек нет'); g.ev('S.sh = 1; Known.add("spot:Сдвиг")'); assert.equal(g.ev('[...new Set(S.knobs().map(k => k[0]))].join()'), '0,1,2', 'у антинити стрелок нет'); g.ev('S.sh = 0');
  g.ev('drag([[1, 3], [2, 3], [3, 3]])'); // кварк второй нити прямо поперёк через третью до антикварка своего цвета
  assert.deepEqual(J(g, '[S.st.am, S.bd.rows[3].q.length, S.bd.rows[2].q.length, S.bd.rows[1].q.length]'), [1, 11, 12, 11], 'пион через нити: средний кварк остался');
  assert.equal(g.ev('S.st.anSh'), 1, 'после хода антинить сдвинулась'); g.step(60);
  g.ev(`S.bd.rows[3].q.forEach((q, i) => { q.col = [0, 1, 2, 0, 0, 1, 1, 2, 2, 0, 0][i]; }); S.anRdy = S.anFind().map(q => ({ q, n: 1 })); S.body('', { x: S.C.x, y: S.C.y + 4 * S.u }, ['u', 'u', 'd'])`);
  g.ev('S.turn()'); assert.equal(g.ev('S.mrg.at(-1).k'), 'anti'); assert.equal(g.ev('S.bd.rows[3].q.length'), 8, 'тройка ушла с антинити');
  g.step(300); assert.equal(g.ev('S.st.burn'), 1, 'антинуклон сжёг протон');
});

test('холод: застывшего не взять, с этого конца новые не приходят, сдвига нет; каждый ход стынет один конец (уроки 172, 324)', () => {
  const g = thr(), L = '0u1d2u'.repeat(8), ice = () => g.ev('S.bd.rows.flatMap(r => r.q).filter(q => q.ice).length');
  g.ev(`for (const k of ['link', 'warm']) S.buys.add(k); board('${L}'); S.chap = 6; S.sh = 3; S.freeze(1)`);
  assert.ok(g.ev('S.bd.rows[0].q[0].ice > 0')); assert.equal(g.ev('S.pickAt(S.bd.rows[0].q[0].gx, S.bd.rows[0].q[0].gy, .62)'), null);
  assert.ok(!g.ev('S.moves(S.bd.rows).some(m => m.some(c => c.q.ice))')); assert.equal(g.ev('S.shift(0, 1)'), false);
  g.ev(`globalThis.l0 = S.bd.rows[0].L.length; drag([[0, 1], [0, 2], [0, 3]])`); assert.equal(g.ev('S.bd.rows[0].L.length'), g.ev('l0'), 'слева моток заперт'); assert.equal(g.ev('S.bd.rows[0].q.length'), 12, 'справа пришли');
  g.ev(`board('${L}', '${L}', '${L}'); S.lk = null`); for (let i = 1; i <= 3; i++) { g.ev('S.turn()'); assert.equal(ice(), i); }
  g.ev('S.chap = 5; S.turn()'); assert.equal(ice(), 3, 'до «Холода» концы не стынут'); g.ev('render()');
});

test('тепло (автор 29.12): пион кладёт одно в запас, не больше TH_HTN; клик по застывшему растапливает квадрат 3×3 и хода не тратит; тепла нет — отказ', () => {
  const g = thr(), L = '0u1d2u'.repeat(4), heat = () => g.ev('S.ht');
  g.ev(`for (const k of ['link', 'warm']) S.buys.add(k); board('${L}', '${L}', '${L}'); S.chap = 6; S.st.sw3 = 1; S.freeze = () => {}; S.st.meson = 9;
    globalThis.hit = (k, i) => { const q = S.bd.rows[k].q[i]; [mouse.x, mouse.y] = W2S(q.gx, q.gy); mouse.has = true; mouse.idle = false; mouse.down = mouse.clicked = true; update(1 / 60); mouse.down = false; update(1 / 60); };
    globalThis.ice = () => S.bd.rows.map(r => r.q.map(q => q.ice ? 1 : 0).join('')).join('/'); for (const [k, i] of [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [2, 0]]) S.bd.rows[k].q[i].ice = 1; S.lk = null`);
  g.ev('hit(0, 0)'); assert.equal(g.ev('ice()'), '111000000000/110000000000/100000000000', 'тепла нет — лёд цел'); assert.match(g.ev('S.floats.map(f => f.txt).join("|")'), /тепла нет/);
  for (let i = 0; i < 5; i++) g.ev('S.gluFrom({ x: S.C.x, y: S.C.y })'); g.step(120); assert.equal(heat(), g.ev('TH_HTN'), 'запас не больше TH_HTN'); assert.match(g.ev('S.pools().map(p => p.name).join()'), /тепло/);
  const t = g.ev('S.st.turns'); g.ev('hit(1, 0)'); assert.equal(g.ev('ice()'), '001000000000/000000000000/000000000000', 'растаяло всё не дальше одной клетки, на трёх нитях'); assert.equal(heat(), g.ev('TH_HTN') - 1); assert.deepEqual(J(g, '[S.st.thaw, S.st.warm, S.st.turns]'), [5, 1, t]);
  g.ev('hit(1, 5)'); assert.equal(heat(), g.ev('TH_HTN') - 1, 'по незастывшему тепло не тратится'); g.ev('render()');
  const h = thr(); h.ev(`for (const k of ['link', 'warm']) S.buys.add(k); board('${L}'); S.chap = 5; S.gluFrom({ x: S.C.x, y: S.C.y })`); h.step(120); assert.equal(h.ev('S.ht'), 0, 'до «Холода» пион тепла не даёт');
});

test('тепло: ходов нет, а оно есть — игра показывает, что прогреть, и после прогрева ход есть', () => {
  const g = thr(); g.ev(`S.buys.add('warm'); board('0u1d2u1u1d'); S.chap = 6; S.st.sw3 = 1; S.gl = 0; S.sh = 0; S.bd.rows[0].q[0].ice = 1; S.ht = 1; S.lk = null`);
  assert.ok(g.ev('S.stuck()')); assert.equal(g.ev('S.rescue().k'), 'wm'); g.ev('S.heat(S.rescue().c)'); assert.ok(!g.ev('S.stuck()')); assert.equal(g.ev('S.ht'), 0);
});

test('заказ над нитями: ячейки рецепта заполняет линия, лишнее и повтор цвета — мимо; рисуется (урок 252)', () => {
  const g = thr(); g.ev(`board('0u1u2d0u1d2d0u1u2d0u1d2d'); S.chap = 2.5; S.startFin('order'); S.fin.want = 'p'`);
  const fit = () => JSON.parse(g.ev('JSON.stringify((({ fill, extra, ok }) => [fill.filter(Boolean).length, extra.length, ok])(S.orderFit()))'));
  g.ev('S.path = [S.cell(S.bd.rows, 0, S.bd.rows[0].off)]'); assert.deepEqual(fit(), [1, 0, false]);
  g.ev('S.path.push(S.cell(S.bd.rows, 0, S.bd.rows[0].off + 1))'); assert.deepEqual(fit(), [2, 0, false]);
  g.ev('S.path.push(S.cell(S.bd.rows, 0, S.bd.rows[0].off + 2))'); assert.deepEqual(fit(), [3, 0, true], 'u u d трёх цветов — протон');
  g.ev(`S.fin.want = 'n'`); assert.deepEqual(fit(), [2, 1, false], 'нейтрону второй u лишний');
  g.ev('render()'); g.ev(`S.path = [S.cell(S.bd.rows, 0, S.bd.rows[0].off), S.cell(S.bd.rows, 0, S.bd.rows[0].off + 3)]`); assert.deepEqual(fit(), [1, 1, false], 'повтор цвета — мимо');
  g.ev('render()');
});

test('ноты выбора: каждый кварк выше прежнего; последняя нота протона 11, нейтрона 10 в любом порядке; аккорды p и n разные (урок 252)', () => {
  const g = thr(); g.ev(`board('0u1u2d0u1d2d0u1u2d0u1d2d'); globalThis.played = []; const p0 = Sfx.play; Sfx.play = (n, v) => { played.push(n + ':' + v); }; globalThis.chords = []; Sfx.chord = (S) => chords.push(S.join())`);
  g.ev('drag([[0, 0], [0, 1], [0, 2]])');
  assert.deepEqual(g.ev(`played.filter(s => s.startsWith('note')).join()`), 'note:4,note:8,note:11', 'u u d: 4, 8, 11');
  assert.equal(g.ev('chords[0]'), '0,4,7,11', 'протон — мажорный септаккорд');
  const sem = g.ev(`[['u','d','u'], ['d','u','u'], ['u','d','d'], ['d','d','u'], ['d','u','d']].map(L => S.semis(L.map(fl => ({ q: { fl } })))).join()`);
  assert.equal(sem, '11,11,10,10,10');
  assert.notEqual(g.ev(`S.chordOf('p', []).join()`), g.ev(`S.chordOf('n', []).join()`));
  assert.equal(g.ev(`S.chordOf('delta', [{ q: { fl: 'd' } }]).join()`), '0,3,6,9');
});
