// «Адроны»: «Нить» (автор 03.12, уроки 168–173). Правила линии, стяжка нити, обмен, сдвиг, помеха, новое по главам,
// тупика нет, и бот мышью проходит до «Ядер».
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function thr(seed = 3, opt = {}) {
  const g = loadGame({ seed, ...opt });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev('advance(); G.trans = 99'); g.step(2);
  g.ev('Cine.clear(); Spot.clear(); G.stage.banner = 99; globalThis.S = G.stage');
  // доска строкой: «R●» нет — цвет цифрой и форма буквой: '0u1d2u'
  g.ev(`globalThis.board = (...L) => { S.tickChapter = () => {}; S.teach = () => {}; S.setBoard(L.map(s => s.match(/../g).map(x => ({ col: +x[0], fl: x[1] })))); S.lock = 0; S.lay(); };
    globalThis.drag = pts => { const to = ([k, i]) => { const q = S.bd.rows[k].q[i], [x, y] = W2S(q.gx, q.gy); mouse.has = true; mouse.idle = false; mouse.x = x; mouse.y = y; };
      to(pts[0]); mouse.down = mouse.clicked = true; update(1 / 60); for (const p of pts.slice(1)) { to(p); update(1 / 60); } mouse.down = false; update(1 / 60); };
    globalThis.row = k => S.bd.rows[k].q.map(q => q.col + q.fl).join('');`);
  return g;
}

test('нить: уровень 2 — «Нить»; прежних «Адронов» нет (урок 279)', () => {
  const g = loadGame({ seed: 1 }); assert.ok(g.ev('STAGES[1] === Thread'));
  assert.equal(g.ev('typeof Quarks'), 'undefined');
  assert.equal(thr().ev('S.cheated'), false);
});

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

test('нить: поперёк и наискосок — только со «Связью»; сдвиг даёт тяжёлый кварк; прямые линии не гнутся, ломаные — кнопкой', () => {
  const g = thr(); g.ev(`board('0u0u0u', '1u1d1u', '2u2d2u'); drag([[0, 0], [1, 0], [2, 0]])`); assert.equal(g.ev('S.left()'), 9);
  g.ev(`S.buys.add('link'); drag([[0, 0], [1, 1], [2, 2]])`); assert.equal(g.ev('S.left()'), 6, 'наискосок'); assert.equal(g.ev('S.st.cross'), 1);
  g.step(60); g.ev(`board('0u1d2u', '1u2d0u', '2u0d1d'); drag([[0, 0], [1, 0], [1, 1]])`); assert.equal(g.ev('S.left()'), 9, 'прямая не гнётся');
  g.ev(`S.straight = false; drag([[0, 0], [1, 0], [1, 1]])`); assert.equal(g.ev('S.left()'), 6);
  assert.equal(g.ev('S.shift(0, 1)'), false, 'сдвига ещё нет');
  g.ev(`S.straight = true; board('0s1d2u', '1u2d0u', '2u0d1d'); S.buys.add('gen2'); drag([[0, 0], [0, 1], [0, 2]])`); assert.equal(g.ev('S.sh'), 1, 'тяжёлый в белом');
  g.step(60); assert.equal(g.ev('S.shift(1, 1)'), true); assert.equal(g.ev('S.sh'), 0); assert.equal(g.ev('S.shift(1, 1)'), false, 'сдвиги кончились');
});

test('нить: учебные доски собраны из решения — чистятся без обмена', () => {
  const g = thr(); g.ev('S.tickChapter = () => {}');
  for (let i = 0; i < 20; i++) assert.ok(g.ev(`S.setBoard(S.hard(1, 9, () => S.forms(3), .5)), !!S.solve(S.bd.rows)`));
});

test('нить: с главы 2 бесконечна — окно 12, взятое восполняется с концов, сдвиг ведёт нить сквозь окно и помнит ушедшее (урок 170)', () => {
  const g = thr(); g.ev(`S.inf = true; board(...['0u1d2u0u1d2u0u1d2u0u1d2u'])`);
  g.ev('drag([[0, 4], [0, 5], [0, 6]])');
  assert.equal(g.ev('S.bd.rows[0].q.length'), 12); assert.equal(g.ev('S.bd.rows[0].off'), -6);
  assert.equal(g.ev('row(0).slice(4, 12) + row(0).slice(12, 20)'), '0u1d2u0u' + '1d2u0u1d'.slice(0, 8), 'стянулась к середине: по два слева и один справа пришли');
  g.ev('S.sh = 1'); const a = g.ev('row(0)');
  assert.ok(g.ev('S.shift(0, 1)')); assert.equal(g.ev('row(0).slice(2)'), a.slice(0, -2)); g.ev('S.sh = 1');
  g.ev('S.shift(0, -1)'); assert.equal(g.ev('row(0)'), a, 'вернулась та же');
  for (let i = 0; i < 9; i++) { g.ev('S.sh = 1'); assert.ok(g.ev('S.shift(0, 1)'), 'сдвигу нет края'); }
});

test('вызовы: «Заказ» считает заказанное; «Узла», «Белой нити» и «Последней нити» нет (уроки 249, 324)', () => {
  const g = thr(); g.ev(`S.tickChapter = () => {}; S.st.sw3 = 1; S.chap = 2.5; S.startFin('order'); S.fin.want = 'p'; S.finTurn('n', false)`); assert.equal(g.ev('S.fin.n'), 0);
  g.ev(`S.fin.want = 'p'; S.finTurn('p', false)`); assert.equal(g.ev('S.fin.n'), 1);
  g.ev('S.fin.left = 0'); g.step(1); assert.equal(g.ev('S.fins.order'), 1); assert.equal(g.ev('S.fin'), null);
  assert.equal(g.ev(`Object.values(TH_CH).filter(c => c.fin).map(c => c.fin).join()`), 'order,rare,zoo');
  assert.equal(g.ev(`Object.keys(TH_CH).map(Number).sort((a, b) => a - b).join()`), '1,2,2.5,4,4.5,5,5.5,6');
});

test('«Зоопарк»: повтор того же вида дешевле на очко, до нуля; подсказка и путь ищут то, что сейчас дороже; строка у линии называет цену (урок 324)', () => {
  const g = thr(); g.ev(`S.tickChapter = () => {}; S.teach = () => {}; Object.assign(S.st, { sw3: 1 }); for (const k of ['delta', 'row2', 'row3', 'link', 'exo']) S.buys.add(k); S.inf = true; S.chap = 5.5; S.startFin('zoo')`);
  const V = () => g.ev(`['meson', 'hexa', 'tetra', 'penta'].map(k => S.zooV(k)).join()`), T = k => g.ev(`S.finTurn('${k}', false), S.fin.n`);
  assert.equal(V(), '1,2,3,4'); assert.equal(T('meson'), 1); assert.equal(T('meson'), 1, 'второй пион очков не даёт');
  assert.equal(T('hexa'), 3); assert.equal(T('hexa'), 4); assert.equal(T('hexa'), 4); assert.equal(T('tetra'), 7); assert.equal(T('penta'), 11); assert.equal(V(), '0,0,2,3');
  assert.equal(T('p'), 11, 'обычное белое не в счёт');
  // на нити есть гексакварк (очков 0) и тетракварк: путь — тетракварк; цена видна у линии
  g.ev(`board('0u0d1u1d2u2d'); S.straight = false`); assert.equal(g.ev('S.exoPath()'), null, 'гексакварк уже ничего не даёт'); assert.ok(g.ev('!!S.exoPath(true)'), 'но собрать его можно: ход есть');
  g.ev('globalThis.md = S.fin.made; S.fin.made = {}'); assert.equal(g.ev('S.kind(S.exoPath().map(c => c.q))'), 'hexa'); g.ev('S.path = S.exoPath()'); assert.match(g.ev('S.judge().txt'), /очки: 2/); g.ev('S.path = []; S.fin.made = md');
  g.ev('S.fin.left = 0'); g.step(1); assert.equal(g.ev('S.fins.zoo'), 11); assert.equal(g.ev('S.zooK'), 4);
  assert.ok(g.ev(`S.starPool().find(s => s.t.startsWith('«Зоопарк»')).ok()`), 'испытание «все четыре вида»'); assert.equal(g.ev(`S.zooV('penta')`), 0, 'вне вызова цен нет');
});

test('нить: ходов нет — нить рвётся, остаток уходит, приходит новая (тупика нет)', () => {
  const g = thr(); g.ev(`globalThis.tc = S.teach; board('0u0u1d1d'); S.chap = 1; S.swapOn = true; S.gl = 0`);
  const h = g.ev('S.hopeless()'); assert.equal(h, true);
  g.ev('S.gl = 3'); assert.equal(g.ev('S.hopeless()'), true, 'двух цветов мало и для обмена');
  g.ev('S.endBoard(false)'); assert.equal(g.ev('S.st.lost'), 4); assert.equal(g.ev('S.bd'), null);
  g.step(120); assert.ok(g.ev('S.bd && S.left() > 0'), 'новая нить');
});

test('бесконечная нить: глюон есть, но ни один обмен не даст хода — тупик, нить рвётся (живой проход 05.12, урок 249)', () => {
  const g = thr(); g.ev(`board('1u0u2u2u2u2u1u1d0d1d1u2u'); S.bd.rows[0].q[1].anti = S.bd.rows[0].q[8].anti = true; S.chap = 2; S.swapOn = S.inf = true; S.gl = 1`);
  assert.equal(g.ev('S.moves(S.bd.rows).length'), 0); assert.equal(g.ev('S.canSwap()'), true);
  assert.equal(g.ev('S.hopeless()'), true, 'обмен ничего не даёт — тупик');
  g.ev(`S.bd.rows[0].q[3].col = 0`); assert.equal(g.ev("S.moves(S.bd.rows).length"), 0); assert.equal(g.ev("S.hopeless()"), false, "обмен 0u↔2u даст тройку");
});

test('до «Связи» обмен через нити не в счёт: помог бы только он — тупик, нить рвётся; со «Связью» ход есть (разбор 22.12, урок 320)', () => {
  const g = thr(); g.ev(`globalThis.tc = S.teach; board('0u1d0u1d', '2u2u2u2u'); S.chap = 2; S.swapOn = S.inf = true; S.gl = 3; S.teach = tc`);
  assert.equal(g.ev('S.has("link")'), false); assert.equal(g.ev('S.moves(S.bd.rows).length'), 0);
  assert.equal(g.ev('S.hopeless()'), true, 'рукой цвет с соседней нити не взять');
  g.ev('globalThis.B0 = S.bd'); for (let i = 0; i < 40 && g.ev('S.bd === B0'); i++) { g.step(15); g.ev('Spot.clear()'); } assert.ok(g.ev('S.bd !== B0'), 'пришла новая доска');
  const l = thr(); l.ev(`S.buys.add('link'); board('0u1d0u1d', '2u2u2u2u'); S.chap = 3; S.swapOn = S.inf = true; S.gl = 3`);
  assert.equal(l.ev('S.hopeless()'), false, 'со «Связью» есть и ход, и обмен');
});

test('нить: лавки главы нет — новое приходит само по шагу главы, карточкой без паузы; внизу запас глюонов и «Порвать нить» (уроки 177, 289)', () => {
  const g = thr(); g.ev(`S.made.p = 2; S.inf = true; S.swapOn = true; Object.assign(S.st, { meson: 1, clean: 1, big: 1, glu: 1, swaps: 1, sw3: 1 }); S.mk = { p: 0, n: 0 }; S.made.n = 2; S.chap = 2; board('0u1d2u'); S.tickGive = Thread.tickGive`);
  assert.equal(g.ev('S.steps()[S.curStep()].s'), 'вторая нить'); g.ev('Talk.clear()'); g.step(3); g.ev('S.teach = () => {}'); g.play(90);
  assert.ok(g.ev(`S.has('row2') && S.bd.rows.length === 2`), 'нить встала сама');
  assert.ok(g.ev(`(Note.on && Note.txt === 'Вторая нить') || Note.q.some(s => s.txt === 'Вторая нить')`), 'карточка «Вторая нить»'); assert.ok(g.ev(`!(Spot.on && Spot.txt === 'Вторая нить')`), 'без паузы');
  g.ev('S.lock = 0; S.rp = 1'); assert.equal(g.ev(`S.shopItems().map(x => x.k).join()`), 'gx,tear', 'запас глюонов покупается всегда (урок 289)');
});

test('нить: антикварк рвёт тройку, пион его снимает; глюон даёт пион с главы 2; на нити их не больше двух (урок 176)', () => {
  const g = thr(); g.ev(`board('0u1u1d2d'); S.bd.rows[0].q[2].anti = true; drag([[0, 1], [0, 2], [0, 3]])`);
  assert.equal(g.ev('S.left()'), 4, 'тройки через антикварк нет'); assert.ok(!g.ev('S.moves(S.bd.rows).some(m => m.length === 3)'));
  g.ev('S.chap = 1; drag([[0, 1], [0, 2]])'); g.step(60); assert.equal(g.ev('S.left()'), 2); assert.equal(g.ev('[S.st.meson, S.gl, S.st.glu].join()'), '1,0,0', 'в главе 1 без глюона');
  g.ev(`board('0u1u1d2d'); S.bd.rows[0].q[2].anti = true; S.chap = 2; S.st.sw3 = 1; drag([[0, 1], [0, 2]])`); g.step(60); assert.equal(g.ev('[S.gl, S.glIn()].join()'), '0,1', 'глюон ещё в пионе');
  g.step(90); assert.equal(g.ev('[S.gl, S.st.glu, S.glIn()].join()'), '1,1,0', 'пион распался, глюон долетел до запаса');
  g.ev(`board('0u1d2u'); drag([[0, 0], [0, 1], [0, 2]])`); g.step(60); assert.equal(g.ev('S.gl'), 1, 'протон и нейтрон глюона не дают');
  g.ev('S.inf = true; for (let i = 0; i < 30; i++) { S.bd = null; S.nextBoard(); if (S.bd.rows.some(r => r.q.filter(q => q.anti).length > TH_AQM)) throw Error("много"); }');
});

test('нить: шаг «Погасить антикварк» — тройка разорвана парой, других ходов нет', () => {
  const g = thr(); g.ev('S.tickChapter = () => {}; S.made.p = 2');
  for (let i = 0; i < 20; i++) { g.ev('S.nextBoard()'); assert.equal(g.ev('S.left()'), 5); assert.equal(g.ev('S.moves(S.bd.rows).every(m => m.length === 2)'), true); assert.ok(g.ev('!!S.solve(S.bd.rows)')); }
});

test('нить: обмен учится на нити, которую без него не собрать: сперва пион, потом троек нет, один обмен открывает всё (урок 179)', () => {
  const g = thr(); g.ev('S.tickChapter = () => {}; S.chap = 2');
  for (let i = 0; i < 15; i++) { g.ev('S.nextBoard()'); assert.equal(g.ev('[S.left(), S.bd.sw, S.inf].join()'), '8,true,false');
    assert.ok(g.ev('S.moves(S.bd.rows).every(m => m.length === 2)'), 'только пион');
    assert.ok(g.ev('S.bd.rows = S.without(S.bd.rows, S.moves(S.bd.rows)[0]), !S.moves(S.bd.rows).length && !!S.swapOf(S.bd.rows, true)')); }
  g.ev('S.lock = 0; S.gl = 1; S.swapOn = true; S.teach = () => {}; S.st.glu = 1; S.lay(); globalThis.b = S.swapBest().map(c => [c.k, c.i]); drag(b)'); assert.equal(g.ev('S.st.sw3'), 0, 'обмен ещё не тройка');
  assert.ok(g.ev('!!S.solve(S.bd.rows)'));
  g.ev('drag(S.moves(S.bd.rows).find(m => m.some(c => c.q.sw)).map(c => [c.k, c.i]))'); assert.equal(g.ev('S.st.sw3'), 1);
  g.ev('S.nextBoard()'); assert.equal(g.ev('S.inf'), true, 'дальше снова бесконечная');
});

test('нить: в «Ядра» уходит не больше 18 нуклонов, доля n сохраняется', () => {
  const g = thr(); g.ev(`for (let i = 0; i < 40; i++) S.white.push({ kind: i % 4 ? 'p' : 'n', fl: ['u', 'u', 'd'], x: 0, y: 0, vx: 0, vy: 0, t: 1, id: 100 + i })`);
  const [p, n] = g.ev(`(() => { const L = [...S.groups.values()]; return [L.filter(x => x.kind === 'p').length, L.filter(x => x.kind === 'n').length]; })()`);
  assert.ok(p + n <= 19 && Math.abs(n / (p + n) - .25) < .06, `${p} ${n}`);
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
  g.ev(`S.white.push({ kind: 'p', fl: ['u', 'u', 'd'], x: S.C.x + 2, y: S.C.y, vx: 0, vy: 0, t: 9, id: 900 }); S.an.push({ x: S.C.x, y: S.C.y, k: 'p', t: 0 })`); g.step(300); // протон уплыл к своему месту в сетке, антипротон догоняет
  assert.equal(g.ev('S.white.length + S.an.length'), 0); assert.equal(g.ev('S.st.burn'), 1);
});

test('нить: холод — застывшего не взять, с этого конца новые не приходят, сдвига нет; «Тепло пионов» оттаивает (урок 172)', () => {
  const g = thr(); g.ev(`S.inf = true; board('0u1d2u0u1d2u0u1d2u0u1d2u'); S.sh = 3; S.freeze(1)`);
  assert.ok(g.ev('S.bd.rows[0].q[0].ice > 0')); assert.equal(g.ev('S.pickAt(S.bd.rows[0].q[0].gx, S.bd.rows[0].q[0].gy, .62)'), null);
  assert.ok(!g.ev('S.moves(S.bd.rows).some(m => m.some(c => c.q.ice))')); assert.equal(g.ev('S.shift(0, 1)'), false);
  g.ev('drag([[0, 1], [0, 2], [0, 3]])'); assert.ok(g.ev('S.bd.rows[0].q[0].ice > 0 && S.bd.rows[0].q.length < 12'), 'слева не пришли');
  g.ev('S.thaw()'); assert.equal(g.ev('S.bd.rows[0].q.length'), 12); assert.equal(g.ev('S.st.thaw'), 1);
});

test('нить: в «Холоде» каждый ход застывает один конец, и после первой оттепели тоже; пион греет два; новые приходят (урок 324)', () => {
  const g = thr(), ice = () => g.ev('S.bd.rows.flatMap(r => r.q).filter(q => q.ice).length');
  g.ev(`S.tickChapter = () => {}; S.teach = () => {}; S.st.sw3 = 1; S.inf = true; for (const k of ['delta', 'row2', 'row3', 'link', 'warm']) S.buys.add(k); S.chap = 6; board('0u1d2u0u1d2u0u1d2u0u1d2u', '1u2d0u1d2u0d1u2d0u1d2u0d', '2u0d1u2d0u1d2u0d1u2d0u1d')`);
  for (let i = 1; i <= 3; i++) { g.ev('S.turn()'); assert.equal(ice(), i); }
  g.ev('S.thaw()'); assert.equal(ice(), 1); assert.equal(g.ev('S.st.thaw'), 2);
  g.ev('S.turn()'); assert.equal(ice(), 2, 'холод не кончился'); g.ev('S.chap = 5; S.turn()'); assert.equal(ice(), 2, 'до «Холода» концы не стынут');
  assert.ok(g.ev(`[Note.txt, ...Note.q.map(n => n.txt)].includes('Застывание')`), 'карточка «Застывание» ждёт очереди');
  g.ev(`globalThis.k0 = S.bd.rows.findIndex(r => !r.q[0].ice && !r.q.at(-1).ice); globalThis.m0 = S.moves(S.bd.rows).find(m => m.length === 3 && m.every(c => c.k === k0)); drag(m0.map(c => [c.k, c.i]))`);
  assert.equal(g.ev('S.bd.rows[k0].q.length'), 12, 'с незастывших концов пришли новые');
  g.ev('render()');
});

test('нить: кварки из «Частиц» приходят своими ×2, в белом +1 ✦; тяжёлый ждёт закона (урок 173)', () => {
  const g = loadGame({ seed: 2 }); g.ev(PREP.start);
  g.ev(`G.stage.handoff = Array.from({ length: 13 }, (_, i) => ({ x: 0, y: 0, vx: 0, vy: 0, col: i % 3, fl: i ? 'u' : 's' })); advance(); G.trans = 99; globalThis.S = G.stage`);
  assert.equal(g.ev('[S.nSaved, S.nOwn].join()'), '13,26');
  g.ev('globalThis.L = Array.from({ length: 200 }, () => S.fresh())'); assert.equal(g.ev('L.filter(q => q.own).length'), 24); assert.ok(g.ev(`L.every(q => q.fl !== 's')`));
  g.ev(`S.buys.add('gen2')`); assert.equal(g.ev('Array.from({ length: 60 }, () => S.fresh()).filter(q => q.own).length'), 2);
});

test('нить: антинить ходит каждый ход — тройка видна за ход и складывается, сдвиг по кругу, пион через нити, погашенное приходит с концов (урок 249), холод — новая через TH_AN', () => {
  const g = thr(), A = s => s.match(/../g).map(x => ({ col: +x[0], fl: x[1].toLowerCase(), anti: x[1] !== x[1].toLowerCase() }));
  g.ev(`for (const k of ['delta', 'row2', 'row3', 'link', 'anti']) S.buys.add(k); S.tickChapter = () => {}; S.teach = () => {}; S.inf = true; S.st.sw3 = 1; S.chap = 5;
    S.setBoard(${JSON.stringify(['0u1d2u0d1u2d0u1d2u0d1u2d', '1u2d0u1d2u0d1u2d0u1d2u0d', '2u0d1u2d0u1d2u0d1u2d0u1d', '0U0D1U1D2U2D0U0D1U1D2U2D'].map(A))}); S.lock = 0; S.lay()`);
  assert.equal(g.ev('S.anFind().length'), 0, 'готовых троек нет'); g.ev('S.sh = 1; Known.add("spot:Сдвиг")'); assert.equal(g.ev('[...new Set(S.knobs().map(k => k[0]))].join()'), '0,1,2', 'у антинити стрелок нет'); g.ev('S.sh = 0');
  g.ev('drag([[1, 3], [2, 3], [3, 3]])'); // кварк второй нити прямо поперёк через третью до антикварка своего цвета
  assert.equal(g.ev('[S.st.am, S.bd.rows[3].q.length, S.bd.rows[2].q.length].join()'), '1,12,12', 'пион через нити: средний кварк остался, антинить пополнилась с конца');
  assert.ok(g.ev('S.bd.rows[3].q.every(q => q.anti)'), 'с конца пришли антикварки');
  assert.equal(g.ev('S.st.anSh'), 1, 'после хода антинить сдвинулась'); g.step(60);
  g.ev(`S.bd.rows[3].q.forEach((q, i) => { q.col = [0, 1, 2, 0, 0, 1, 1, 2, 2, 0, 0, 1][i]; }); S.anRdy = S.anFind().map(q => ({ q, n: 1 }));
    S.white.push({ kind: 'p', fl: ['u', 'u', 'd'], x: S.C.x, y: S.C.y + 4 * S.u, vx: 0, vy: 0, t: 9, id: 900 })`);
  g.ev('S.turn()'); assert.equal(g.ev('S.mrg.at(-1).k'), 'anti'); assert.equal(g.ev('S.bd.rows[3].q.length'), g.ev('TH_LEN'), 'сложила тройку, и антинить снова полная');
  g.step(300); assert.equal(g.ev('S.st.burn'), 1, 'антинуклон сжёг протон');
  g.ev('S.bd.rows[3].q = S.bd.rows[3].q.slice(0, 2); for (let i = 1; i < TH_AN; i++) S.turn()'); assert.equal(g.ev('S.anTxt()'), 'новая антинить через 1');
  g.ev('S.turn()'); assert.ok(g.ev('S.bd.rows[3].q.length === TH_LEN'), 'пришла новая антинить'); assert.equal(g.ev('S.anFind().length'), 0, 'новая без готовых троек');
});

// бот: линии мышью по решению (или первый ход), обмен, если троек нет, лавка, стрелка сдвига
// карточка просится в полосу, а встанет ли — решает очередь (бот ходит раз в 0,7 с, игрок медленнее): список просьб — lines
export const BOT = `(() => { const S = G.stage; let n = 0, w = 0, lines = new Set(), pauses = new Set(); const sh0 = Note.show; Note.show = function (...a) { lines.add(a[1]); return sh0.apply(this, a); };
  const at = (x, y) => { [mouse.x, mouse.y] = W2S(x, y); mouse.has = true; mouse.idle = false; };
  const go = pts => { const L = pts.map(c => c.q); at(L[0].gx, L[0].gy); mouse.down = mouse.clicked = true; tick(1 / 60); for (const q of L.slice(1)) { at(q.gx, q.gy); tick(1 / 60); } mouse.down = false; tick(1 / 60); };
  for (; n < 60 * 60 * 25 && G.stage === S && !S.advanced; n++) {
    if (Cine.stop) { lines.add(Cine.k); Cine.t = 9; Cine.skip(); } if (Spot.on) { lines.add(Spot.txt); pauses.add(Spot.txt); Spot.t = 9; Spot.skip(); } if (Note.on) lines.add(Note.txt);
    if (Exam.asking) { for (const w of ['Заказ', 'Зоопарк', 'Редкие']) if (document.getElementById('chal').innerHTML.includes(w)) lines.add(w); Exam.accept(); } tick(1 / 60); if (n % 30 === 0) { render(); hud(); }
    if (Cine.stop || Spot.on || !S.bd || S.lock > 0 || S.mrg.length || S.doneAt !== null || n % 40) continue;
    const it = S.shopItems(), up = it.findIndex(x => x.k !== 'tear' && S.bal() >= x.c); if (up >= 0) { S.buy(it.length > 2 ? Math.random() * 3 | 0 : up); continue; }
    if (S.sh > 0 && !S.shOld && S.steps()[S.curStep()]?.s === 'сдвиг') { const b = S.bestKnob(), k = b && S.knobs().find(k => k[0] === b[0] && k[1] === b[1]); if (k) { at(k[2], k[3]); mouse.down = mouse.clicked = true; tick(1 / 60); mouse.down = false; tick(1 / 60); continue; } }
    const rows = S.bd.rows, mv = S.moves(rows), wm = S.wantMove(mv), m = wm || S.has('exo') && (SMART || !mv.length) && S.exoPath(!mv.length) || (SMART && S.best(rows)) || mv[Math.random() * mv.length | 0];
    globalThis.opt = globalThis.opt || {}; { const K = S.fin ? S.fin.k : 'ch' + Math.floor(S.chap); (opt[K] = opt[K] || []).push(mv.length); }
    if (m) { go(m); continue; }
    if (S.glAv() > 0 && S.swapOn) { let best = null; rows.forEach((r, k) => r.q.forEach((q, i) => { const a = S.cell(rows, k, r.off + i), b = S.cell(rows, k, r.off + i + 1); if (!b || a.q.col === b.q.col || !a.q.anti !== !b.q.anti || a.q.ice || b.q.ice) return;
      [a.q.col, b.q.col] = [b.q.col, a.q.col]; const c = S.moves(rows).length; [a.q.col, b.q.col] = [b.q.col, a.q.col]; if (!best || c > best[0]) best = [c, a, b]; }));
      if (best && best[0]) { go([best[1], best[2]]); continue; } }
    const t = it.findIndex(x => x.k === 'tear'); if (t >= 0) S.buy(t);
  }
  return JSON.stringify({ t: fmtClock(S.clock), done: S.doneAt !== null, key: G.stage.key, p: S.np().p, n: S.np().n, fins: S.fins, st: S.st, kn: S.kn, bal: S.bal(), buys: [...S.buys], step: S.curStep(), lines: [...lines], pauses: [...pauses], opt: Object.fromEntries(Object.entries(opt).map(([k, v]) => [k, (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) + ' нулей ' + v.filter(x => !x).length + '/' + v.length])) }); })()`;
for (const smart of [1, 0]) test(`нить: бот (${smart ? 'по решению' : 'наугад'}) проходит от начала до «Ядер»`, { timeout: 300000 }, () => {
  const g = loadGame({ seed: 5 + smart }); g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev('advance(); G.trans = 99'); g.ev(`globalThis.SMART = ${smart}`);
  const r = JSON.parse(g.ev(BOT)); if (process.env.BOT) console.log(r);
  assert.ok(r.done, JSON.stringify(r)); assert.ok(r.p + r.n >= 12);
  for (const k of ['Белое', 'Протон', 'Нейтрон', 'Антикварк', 'Глюон', 'Обмен цветом', 'Вторая нить', 'Заказ', 'Третья нить', 'Связь нитей', 'Сдвиг', 'Странный кварк', 'Гиперон', 'Прелестный кварк', 'Антинить', 'Пион', 'Экзотика']) assert.ok(r.lines.includes(k), `карточка «${k}» не показана: ${r.lines}`);
  assert.ok(r.pauses.length <= 2, `пауз почти нет (урок 289): ${r.pauses}`);
  g.play(300); assert.equal(g.ev('G.stage.key'), 'nuclei'); g.ev('render()'); assert.ok(g.ev('G.stage.o.some(o => o.mine)'), 'нуклоны дошли до «Ядер»');
});

test('поле по местам: p к своему месту, n к своему, Δ и гипероны к своему; на широком p слева, n справа, тяжёлые над нитями; на высоком — в колонках сбоку (урок 252)', () => {
  for (const [w, h] of [[1280, 720], [375, 812]]) {
    const g = thr(); g.ev(`G.W = ${w}; G.H = ${h}; board('0u1u2d0u1d2d0u1u2d0u1d2d'); S.white = [];
      for (let i = 0; i < 24; i++) { const k = ['p', 'n', 'delta', 'hyp'][i % 4]; S.body(k === 'p' || k === 'n' ? k : k, { x: S.C.x + rnd(-1, 1), y: S.C.y + rnd(-.3, .3) }, k === 'hyp' ? ['u', 'd', 's'] : k === 'delta' ? ['u', 'u', 'u'] : k === 'p' ? ['u', 'u', 'd'] : ['u', 'd', 'd']); }`);
    g.step(600);
    const r = JSON.parse(g.ev(`JSON.stringify((() => { const m = k => { const L = S.white.filter(w => k === 'h' ? w.kind === 'delta' || w.kind === 'hyp' : w.kind === k); return [L.reduce((s, w) => s + w.x - S.C.x, 0) / L.length, L.reduce((s, w) => s + w.y - S.C.y, 0) / L.length]; }; return { p: m('p'), n: m('n'), h: m('h'), tall: S.tall() }; })())`));
    if (!r.tall) { assert.ok(r.p[0] < -3 && r.n[0] > 3, `${w}×${h}: p слева, n справа ${JSON.stringify(r)}`); assert.ok(r.h[1] < -1 && r.h[0] < -1, `тяжёлые над нитями, левее середины ${JSON.stringify(r)}`); }
    else { assert.ok(r.p[0] < -1 && r.n[0] < -1 && r.p[1] < r.n[1] - 2, `${w}×${h}: p и n в левой колонке, p выше ${JSON.stringify(r)}`); assert.ok(r.h[0] > 1, `тяжёлые в правой колонке ${JSON.stringify(r)}`); }
  }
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
