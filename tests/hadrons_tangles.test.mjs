// «Адроны» клубками — уровень 2 (автор 27.12: «Кварки разлетелись и слиплись в клубки из нитей. Мы идём их распутывать по нашим
// правилам»; 29.12: «hadron=1 делаем дефолтом, старый уровень убираем»; уроки 346–348, 353; правда — design/2_hadrons.md). Правила нити —
// hadrons_thread, hadrons_burn, hadrons_feel. В «Холоде»: маленькие клубки слетаются в последний, перемотка не снимает лёд.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadGame, ROOT } from './harness.mjs';
import { FRAME } from './bots/common.mjs';
import { BOT } from './bots/quarks.mjs';

const J = (g, e) => JSON.parse(g.ev(`JSON.stringify(${e})`));
function into(seed = 3, o = {}) {
  const g = loadGame({ seed, ...o });
  g.ev('G.started = true; advance(); G.trans = 99'); g.step(2);
  g.ev('Cine.clear(); Spot.clear(); G.stage.banner = 99; globalThis.S = G.stage;');
  // разность кварков и антикварков каждого цвета во всём уровне: белая тройка и пион её не меняют
  g.ev(`globalThis.bal = () => { const n = [0, 0, 0], add = q => { n[q.col] += q.anti ? -1 : 1; }; for (const T of S.tg) S.all(T).forEach(add); S.extra.forEach(add); return n; };
    globalThis.mk = (col, fl = 'u', anti = false) => ({ col, fl, anti });
    globalThis.idle = n => { for (let i = 0; i < n; i++) { mouse.down = mouse.clicked = false; update(1 / 60); } };`);
  return g;
}

test('клубки: это уровень 2 без ключа, рекорды идут в счёт; прежней «Нити» как уровня нет (автор 29.12, урок 353)', () => {
  const g = loadGame({ seed: 1 }); assert.equal(g.ev('STAGES[1] === Tangle'), true); assert.equal(g.ev('typeof TANGLE + typeof TH_CH'), 'undefinedundefined');
  assert.equal(into().ev('S.cheated'), false); assert.ok(!/hadron=1/.test(fs.readFileSync(`${ROOT}/js/main.js`, 'utf8')));
  assert.equal(g.ev('Object.keys(EXAM_U).filter(k => /^t[gh]\\./.test(k)).join()'), 'tg.order,tg.rare,tg.zoo');
});

test('клубки: во всём уровне цветов поровну; лишние кварки только с третьего, их пара — в последнем; лежат не друг на друге', () => {
  const sizes = new Set(); let odd = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const g = into(seed), b = J(g, 'bal()'), K = g.ev('TG_SK'); assert.deepEqual(b.map(n => n - b[0]), [0, 0, 0], `зерно ${seed}: ${b}`);
    for (const T of J(g, 'S.tg.map(T => ({ i: T.i, n: S.net(S.all(T)), w: T.n, sk: T.sk, side: !!T.S.side, last: !!T.S.last }))')) {
      const m = Math.min(...T.n), x = T.n.reduce((a, n) => a + n - m, 0); assert.equal(T.w, m, `зерно ${seed}, клубок ${T.i}: мест столько, сколько белых сложится`);
      if (T.last) continue; assert.equal(x, T.sk, `зерно ${seed}, клубок ${T.i}: лишние посчитаны`); assert.ok(x <= K); if (T.i < 2 || T.side) assert.equal(x, 0, `клубок ${T.i} распутывается дочиста`); odd += x; if (T.i === 3) sizes.add(T.w);
    }
    assert.ok(g.ev('S.tg.every((A, i) => S.tg.every((B, j) => i === j || Math.hypot(torD(A.x - B.x, torL(S)), torD(A.y - B.y, torL(S))) > S.rad(A) + S.rad(B)))'), `зерно ${seed}: клубки налезли`);
    assert.ok(g.ev('Math.hypot(S.tg[0].x - P.x, S.tg[0].y - P.y) < TG_NEAR * 1.3'), 'первый виден сразу');
  }
  assert.ok(odd > 20, `лишних мало: ${odd}`); assert.ok(sizes.size > 2, 'клубок от забега к забегу разный');
});

test('клубки: открыт только следующий, в стороне — со своей главы; вошёл — нити размотаны, видно TG_WIN, остальное в мотках', () => {
  const g = into();
  assert.deepEqual(J(g, 'S.tg.filter(T => S.opened(T)).map(T => T.i)'), [0]);
  g.ev('S.chap = 2.5; S.tg[0].done = true; S.tg[1].done = true;'); assert.deepEqual(J(g, 'S.tg.filter(T => S.opened(T)).map(T => T.i)'), [2, 9]);
  g.ev('S.goIn(2)'); const R = J(g, 'S.bd.rows.map(r => ({ q: r.q.length, l: r.L.length, r: r.R.length }))');
  assert.equal(R.length, 3); assert.ok(R.every(r => r.q === g.ev('TG_WIN') && r.l + r.r > 0), JSON.stringify(R));
  assert.equal(R.reduce((s, r) => s + r.q + r.l + r.r, 0), g.ev('S.count(S.tg[2])'));
});

test('клубки: вылетел и вернулся — клубок остался как был; вызов бросить вылетом нельзя', () => {
  const g = into(); g.ev('S.chap = 2; S.tg[0].done = S.tg[1].done = true; S.goIn(2); idle(80); globalThis.a = JSON.stringify(S.bd.rows.map(r => r.q.map(q => q.col + q.fl)));');
  g.ev('S.goOut()'); assert.equal(g.ev('S.cur'), -1); assert.equal(g.ev('!!S.tg[2].bd && S.tg[2].out'), true);
  g.ev('P.x = S.tg[2].x; P.y = S.tg[2].y; idle(10)'); assert.equal(g.ev('S.cur'), -1, 'сразу назад не втягивает');
  g.ev('S.goIn(2)'); assert.equal(g.ev('JSON.stringify(S.bd.rows.map(r => r.q.map(q => q.col + q.fl))) === a'), true);
  g.ev('S.fin = { k: "order" }; S.goOut()'); assert.equal(g.ev('S.cur'), 2);
});

test('клубки: остаток уходит в последний клубок, и мест в нём больше; ни один кварк не пропал', () => {
  const g = into(); g.ev('S.chap = 2; S.tg[0].done = S.tg[1].done = true; S.goIn(2); idle(80); globalThis.b0 = bal(); globalThis.w0 = S.want(S.last()); globalThis.n0 = S.left(); S.endBoard(false);');
  assert.equal(g.ev('S.tg[2].done'), true); assert.equal(g.ev('S.extra.length'), g.ev('n0')); assert.deepEqual(J(g, 'bal()'), J(g, 'b0'));
  g.ev('globalThis.w1 = Math.min(...S.net([...S.all(S.last()), ...S.extra])); S.shut = 0; S.cur = -1; for (const T of S.tg) if (!T.S.last) T.done = true; S.chap = 6; S.goIn(8)');
  assert.equal(g.ev('S.extra.length'), 0); assert.equal(g.ev('S.tg[8].n'), g.ev('w1'), 'тройки клубка пришли в последний'); assert.ok(g.ev('w1 - w0') >= 12, g.ev('w1 - w0'));
});

test('клубки: перемотка есть — нити ложатся по-новому, а не улетают; в последнем клубке остаток перематывается сам', () => {
  const g = into(); g.ev('S.chap = 2; S.tg[0].done = S.tg[1].done = true; S.goIn(2); idle(80); S.rp = 1; globalThis.n0 = S.left(); S.endBoard(false);');
  assert.equal(g.ev('S.rp'), 0); assert.equal(g.ev('S.left()'), g.ev('n0')); assert.equal(g.ev('S.tg[2].done'), false);
  g.ev('S.cur = -1; S.bd = null; for (const T of S.tg) if (!T.S.last) T.done = true; S.chap = 6; S.goIn(8); idle(80); n0 = S.left(); S.endBoard(false);');
  assert.equal(g.ev('S.left()'), g.ev('n0')); assert.equal(g.ev('S.tg[8].done'), false);
});

test('клубки: обрывок в один-два кварка цепляется к соседней нити', () => {
  const g = into(); g.ev('S.chap = 2; S.tg[0].done = S.tg[1].done = true; S.teach = () => {}; S.goIn(2); S.spread(S.tg[2], [[mk(0)], [mk(1), mk(2, "d")]]); idle(90);');
  assert.equal(g.ev('S.bd.rows.length'), 1); assert.equal(g.ev('S.bd.rows[0].q.length'), 3); assert.equal(g.ev('S.moves(S.bd.rows).some(m => m.length === 3)'), true, 'тройку можно собрать');
});

test('клубки: нет ходов, а на карте есть глюон — решает игрок: слетать или оставить на потом', () => {
  const g = into(); g.ev('S.chap = 2; S.swapOn = true; S.st.glu = 1; S.tg[0].done = S.tg[1].done = true; S.goIn(2); S.gl = S.rp = 0; S.gls = [{ x: P.x + 20, y: P.y, t: 1, a: 0 }]; S.spread(S.tg[2], [[0, 0, 1], [0, 0, 1], [0, 0, 2]].map(r => r.map((c, i) => mk(c, i % 2 ? "d" : "u"))));');
  g.ev('for (let i = 0; i < 400; i++) { if (Spot.on) Spot.skip(); mouse.down = mouse.clicked = false; update(1 / 60); }');
  assert.equal(g.ev('S.offer'), true); assert.equal(g.ev('S.tg[2].done'), false, 'сам не улетел');
  g.ev('S.gls = []; for (let i = 0; i < 200; i++) { if (Spot.on) Spot.skip(); update(1 / 60); }'); assert.equal(g.ev('S.tg[2].done'), true, 'глюона взять негде: остаток улетел сам');
});

test('клубки: покупка — влететь в шестиугольник; не хватает ✦ — область говорит сколько', () => {
  const g = into(); g.ev('S.chap = 2; S.swapOn = true; S.tg[0].done = S.tg[1].done = true; S.teach = () => {}; S.zs = [{ k: "gx", c: 40, x: P.x, y: P.y, t: 1, out: -1, no: 0, in: false }]; S.kn = 10; globalThis.c0 = S.cap.g; S.tickMap(1 / 60);');
  assert.equal(g.ev('S.cap.g'), g.ev('c0')); assert.match(g.ev('S.floats.map(f => f.txt).join()'), /не хватает 30 ✦/);
  g.ev('S.kn = 45; S.tickMap(1 / 60)'); assert.equal(g.ev('S.cap.g'), g.ev('c0') + 2); assert.equal(g.ev('S.bal()'), 5);
  assert.equal(g.ev('typeof S.shopItems + typeof S.buy'), 'undefinedundefined', 'магазина внизу нет');
});

test('клубки: остались одни лишние — улетают сами, без вопроса и без перемотки, и клубок считается распутанным', () => {
  const g = into(); g.ev('S.chap = 2; S.swapOn = true; S.st.glu = 1; S.tg[0].done = S.tg[1].done = true; S.goIn(2); S.gl = 0; S.rp = 1; S.gls = [{ x: P.x + 20, y: P.y, t: 1, a: 0 }]; S.tg[2].sk = 3; S.spread(S.tg[2], [[mk(0), mk(0)], [mk(1)], []]); globalThis.k0 = S.kn;');
  g.ev('for (let i = 0; i < 300; i++) { if (Spot.on) Spot.skip(); if (S.offer) globalThis.asked = true; mouse.down = mouse.clicked = false; update(1 / 60); }');
  assert.equal(g.ev('S.tg[2].done'), true); assert.equal(g.ev('!!globalThis.asked'), false, 'лететь за глюоном незачем'); assert.equal(g.ev('S.rp'), 1); assert.equal(g.ev('S.extra.length'), 3); assert.ok(g.ev('S.kn - k0') >= g.ev('TG_CLEAN'), 'дочиста');
});

test('клубки: маленькие ради ✦ — с главы 2, за кадром, за распутанным приходит новый; цветов поровну', () => {
  const g = into(); g.ev('globalThis.sm = () => S.tg.filter(T => T.S.small && !T.done); S.chap = 1; idle(60)'); assert.equal(g.ev('sm().length'), 0, 'в первой главе их нет');
  g.ev('S.chap = 2; S.tg[0].done = S.tg[1].done = true; S.cur = -1; for (let i = 0; i < 60 * 4; i++) { S.v.x = S.v.y = 0; S.tickSm(1 / 60); }'); assert.equal(g.ev('sm().length'), g.ev('TG_SMN'));
  assert.ok(g.ev('sm().every(T => { const n = S.net(S.all(T)); return T.n >= 2 && T.n <= 7 && n.every(x => x === T.n) && T.lay[0].length === 1; })'), 'из готовых троек, одна нить');
  assert.ok(g.ev('sm().every(T => Math.hypot(torD(T.x - P.x, torL(S)), torD(T.y - P.y, torL(S))) > TG_SMD[0] - .5)'), 'не под кругом');
  g.ev('globalThis.a = sm()[0]; globalThis.k0 = S.kn; P.x = a.x; P.y = a.y; S.goIn(a.i); idle(70); S.spread(a, [[], [], []]); S.lock = 0; idle(200)');
  assert.equal(g.ev('a.done'), true); assert.equal(g.ev('S.kn - k0'), g.ev('TG_SMK')); g.ev('S.cur = -1; S.shut = 0; for (let i = 0; i < 60 * 6; i++) S.tickSm(1 / 60)'); assert.equal(g.ev('sm().length'), g.ev('TG_SMN'), 'пришёл новый');
  assert.equal(J(g, 'S.tally ? S.tally() : null') && g.ev('JSON.stringify(S.tally()).includes("из 9")'), true, 'в счёт клубков маленькие не идут');
});

test('клубки: вторая ступень дороже первой, купил все — больше не продаётся; не хватило ✦ — стрелка к маленькому клубку', () => {
  const g = into(); for (const k of J(g, 'Object.keys(TG_SZ)')) { const c = J(g, `TG_SZ.${k}.c.map((_, n) => { S.zN.${k} = n; return S.price('${k}'); })`); assert.ok(c.every((x, i) => !i || x > c[i - 1]), `${k}: ${c}`); assert.ok(c[0] >= 120, `${k}: ${c[0]}`); }
  g.ev('S.zN = {}; S.chap = 2; S.swapOn = true; S.tg[0].done = S.tg[1].done = true; S.cur = -1; S.zs = [{ k: "gx", c: 150, x: P.x, y: P.y, t: 1, out: -1, no: 0, in: false }]; S.kn = 10; S.tickMap(1 / 60)'); assert.ok(g.ev('S.poor') > 0);
  g.ev('S.chap = 5; S.swapOn = true; S.st.shifts = 1; S.buys.add("gen3"); S.cap.g = TH_GMAX; S.eye = true; S.zN = {}'); assert.deepEqual(J(g, 'S.avail()'), ['rw', 'sh', 'hv']);
  g.ev('S.zN = { rw: 1, sh: 2, hv: 2 }'); assert.deepEqual(J(g, 'S.avail()'), []);
});

test('клубки: купленное навсегда ждёт в каждом новом клубке; тяжёлые живут на ход дольше (урок 348)', () => {
  const g = into(); g.ev('S.chap = 4; S.swapOn = true; S.tg[0].done = S.tg[1].done = true; S.teach = () => {}; S.sh = S.rp = 0; S.zN = { sh: 1, rw: 1, hv: 1 }; S.goIn(2)');
  assert.equal(g.ev('S.sh'), 1); assert.equal(g.ev('S.rp'), 1); assert.equal(g.ev('S.lifeOf("b")'), g.ev('TH_HV.b.life') + 1); assert.equal(g.ev('S.lifeOf("u")'), 0);
  g.ev('S.goOut(); S.shut = 0; S.goIn(2)'); assert.equal(g.ev('S.sh'), 1, 'вернулся в тот же клубок — второй раз не дают');
});

test('клубки: в «Ядра» идёт TH_HAND нуклонов и по TG_HANDS за каждый большой клубок в стороне (урок 348)', () => {
  const g = into(); g.ev('for (let i = 0; i < 90; i++) S.body("", { x: P.x, y: P.y }, i % 2 ? ["u", "u", "d"] : ["u", "d", "d"])');
  const n = () => g.ev('S.groups.size'), a = n(); assert.equal(a, g.ev('TH_HAND'));
  g.ev('const s = S.tg.filter(T => T.S.side && !T.S.small); s[0].done = s[1].done = true'); assert.equal(n(), a + 2 * g.ev('TG_HANDS'));
});

test('клубки: на антинити бывают все три тяжёлых антикварка, и ■ c̄ тоже (урок 348)', () => {
  const see = new Set(); for (const s of [1, 2, 3, 4]) { const g = into(s); J(g, 'S.tg.flatMap(T => S.all(T)).filter(q => q.anti).map(q => q.fl)').forEach(f => see.add(f)); }
  for (const f of ['s', 'c', 'b']) assert.ok(see.has(f), f);
});

test('клубки: чит проходит клубок за клубком, и цвета сходятся', () => {
  const g = into(5); for (let i = 0; i < 12 && g.ev('G.stage === S && S.doneAt === null'); i++) { g.ev('S.shut = 0; S.lock = 0; S.cheat()'); if (g.ev('!S.last().done')) assert.deepEqual(J(g, 'bal()').map((n, _, a) => n - a[0]), [0, 0, 0], `шаг ${i}`); }
  assert.equal(g.ev('S.last().done'), true);
});

test('клубки: телефон — места слева от нитей, справа пусто для кнопок', () => {
  const g = into(3, { touch: true }); g.ev('G.W = 375; G.H = 812; S.chap = 6; for (const T of S.tg) if (!T.S.last) T.done = true; for (let i = 0; i < 48; i++) S.extra.push(mk(i % 3)); S.goIn(8); idle(120);');
  const xs = J(g, 'Array.from({ length: S.tg[8].N }, (_, i) => S.spot(S.tg[8], i)).map(([x, y]) => W2S(x, y)[0])'), left = g.ev('Math.min(...S.bd.rows.flatMap(r => r.q.map(q => W2S(q.gx, q.gy)[0])))');
  assert.ok(xs.length >= 48 && Math.max(...xs) < left - 8 && Math.min(...xs) > 4, `${Math.min(...xs).toFixed(0)}…${Math.max(...xs).toFixed(0)}, нить с ${left.toFixed(0)}`);
});

// последний клубок: все прежние распутаны, на карте n маленьких
const cold = (seed = 3, n = 0) => { const g = into(seed); g.ev(`S.chap = 2; S.tg[0].done = S.tg[1].done = true; S.cur = -1; for (let i = 0; i < 60 * 4 && S.tg.filter(T => T.S.small).length < ${n}; i++) { S.v.x = S.v.y = 0; S.tickSm(1 / 60); } if (!${n}) S.smT = 1e9;
  for (const T of S.tg) if (!T.S.last && !T.S.small) T.done = true; for (const k of ['link', 'gen2', 'gen3', 'anti', 'exo']) S.buys.add(k); S.chap = 6; S.teach = () => {}; S.tickChapter = () => {}; S.swapOn = true; S.st.sw3 = 1; globalThis.E = S.last(); globalThis.b0 = bal(); globalThis.n0 = S.count(E); P.x = E.x; P.y = E.y; S.goIn(8)`); return g; };

test('холод: маленькие клубки, что остались на карте, слетаются в последний, и он растёт; боковые большие — нет (автор 29.12)', () => {
  const g = cold(3, 7); assert.equal(g.ev('S.flk'), 7); assert.equal(g.ev('S.bd'), null, 'сперва слетаются');
  g.ev('globalThis.m = S.tg.filter(T => T.S.small).reduce((s, T) => s + S.count(T), 0); idle(20)'); assert.ok(g.ev('S.tg.some(T => T.fl && Math.hypot(T.x - E.x, T.y - E.y) > 3)'), 'летят на глазах'); g.ev('render()');
  g.ev('idle(60 * 4)'); assert.equal(g.ev('S.flk'), 0); assert.ok(g.ev('S.tg.filter(T => T.S.small).every(T => T.done && T.ate)')); assert.equal(g.ev('S.count(E)'), g.ev('n0 + m'), 'все их кварки здесь'); assert.ok(g.ev('m') > 60);
  assert.deepEqual(J(g, 'bal()'), J(g, 'b0'), 'ни один не пропал'); assert.ok(g.ev('S.bd && S.bd.rows.length === 3'), 'и размотался'); assert.ok(!JSON.stringify(J(g, 'S.tally()')).includes('клубков в стороне",7'));
  assert.equal(cold(3, 0).ev('S.flk'), 0, 'разобрал всех — лететь некому');
});

test('холод: с главы «Антинить» новые маленькие не приходят — карту можно успеть разобрать', () => {
  const g = into(); g.ev('S.chap = 5; S.tg[0].done = S.tg[1].done = true; S.cur = -1; for (let i = 0; i < 60 * 9; i++) { S.v.x = S.v.y = 0; S.tickSm(1 / 60); }'); assert.equal(g.ev('S.tg.filter(T => T.S.small).length'), 0);
});

test('холод: последний клубок без слоёв — нити одни до конца; антинить выходит, когда кварков осталась TG_LATE доля', () => {
  const g = cold(); g.ev('idle(80)'); assert.equal(g.ev('E.lay.length'), 0); assert.equal(g.ev('S.bd.rows.filter(r => r.anti).length'), 0); assert.ok(g.ev('E.late.length') >= 12);
  g.ev('S.freeze = () => {}; for (const r of S.bd.rows) { r.L.length = Math.min(3, r.L.length); r.R.length = Math.min(2, r.R.length); } idle(10)'); assert.equal(g.ev('S.bd.rows.length'), 4, 'антинить вышла четвёртой'); assert.equal(g.ev('E.late.length'), 0); assert.ok(g.ev('S.antiRow() === 3')); g.ev('render()');
});

test('холод: перемотка не снимает лёд — застывшие на тех же местах, нити не длиннее, живые легли по-новому (автор 29.12: «выглядит как сброс и облегчение»)', () => {
  for (const seed of [3, 4, 5]) {
    const g = cold(seed); g.ev('idle(80); S.freeze(9); S.lk = null; globalThis.ice = () => S.bd.rows.map(r => r.off + ":" + r.q.map(q => q.ice ? "*" + q.col + q.fl : ".").join("")).join("/"); globalThis.i0 = ice(); globalThis.l0 = S.left(); globalThis.live = () => S.bd.rows.map(r => r.q.filter(q => !q.ice).map(q => q.col + q.fl).join("")).join("/"); globalThis.v0 = live(); S.rp = 1; S.ht = 0; S.endBoard(false)');
    assert.equal(g.ev('S.rp'), 0); assert.equal(g.ev('ice()'), g.ev('i0'), 'лёд там же'); assert.equal(g.ev('S.left()'), g.ev('l0')); assert.notEqual(g.ev('live()'), g.ev('v0')); assert.ok(g.ev('S.moves(S.bd.rows).length > 0'), 'ход есть'); assert.equal(g.ev('S.tg[8].done'), false);
  }
});

test('холод: ни ходов, ни тепла, ни перемотки — застывший конец обламывается, и моток за ним снова пускает; тупика нет', () => {
  const g = cold(); g.ev('idle(80); S.freeze(9); S.lk = null; S.rp = 0; S.ht = 0; globalThis.ice = () => S.bd.rows.flatMap(r => r.q).filter(q => q.ice).length; globalThis.i0 = ice(); globalThis.l0 = S.left(); S.endBoard(false)');
  const d = g.ev('l0 - S.left()'); assert.ok(d > 0 && d < g.ev('i0'), `обломился один конец: ${d}`); assert.equal(g.ev('ice()'), g.ev('i0') - d); assert.equal(g.ev('S.st.crack'), 1); assert.match(g.ev('S.floats.map(f => f.txt).join("|")'), /лёд обломился/);
  assert.ok(g.ev('S.bd.rows.some(r => r.q.length === TG_WIN || !r.L.length)')); g.ev('render()');
});

// карточки, которые игрок видит за уровень (очередь одна, поэтому считаем просьбы)
const CARDS = ['Белое', 'Антикварк', 'Глюон', 'Обмен цветом', 'Моток', 'Места для белого', 'Несколько нитей', 'Маленький клубок', 'Странный кварк', 'Прелестный кварк', 'Антинить', 'Экзотика', 'Застывание', 'Тепло пионов', 'Клубки слетаются'];

const run = (seed, o, touch = false) => { const g = loadGame({ seed, touch }); g.ev('globalThis.cards = new Set(); for (const f of ["show", "how"]) { const o = Note[f]; Note[f] = function (...a) { cards.add(a[1]); return o.apply(this, a); }; }'); g.ev(FRAME); g.ev(BOT); g.ev('G.started = true; advance(); G.trans = 99'); return [g, JSON.parse(g.ev(`JSON.stringify(__bot_quarks(900, ${JSON.stringify(o)}))`))]; };
for (const [seed, o, touch, name] of /** @type {[number, any, boolean, string][]} */ ([[5, {}, false, 'по подсказкам'], [8, {}, true, 'на телефоне'], [7, { rnd: 1 }, false, 'наугад'], [6, { rnd: .5, side: 1, farm: 1 }, false, 'с боковыми и маленькими клубками']]))
  test(`клубки: бот проходит уровень до «Ядер» — ${name}`, { timeout: 120000 }, () => {
    const [g, r] = run(seed, o, touch); assert.ok(r.ok, r.why); assert.equal(g.ev('G.stage.key'), 'nuclei');
    assert.ok(r.secs > 215 && r.secs < 560, `${r.secs} с`); const cards = J(g, '[...cards]'); for (const c of CARDS) if (!touch || c !== 'Маленький клубок') assert.ok(cards.includes(c), `карточка «${c}» не показана`); assert.ok(r.groups >= 12 && r.groups <= 30, `в «Ядра» ${r.groups}`);
    assert.ok(r.tangles.filter((_, i) => i < 9).every(t => t.done)); if (o.side) assert.ok(r.tangles.filter(t => !t.small).every(t => t.done), 'боковые тоже'); if (o.farm) assert.ok(r.tangles.filter(t => t.small && t.done).length >= 5 && r.buys >= 1, `маленькие ${r.tangles.filter(t => t.small && t.done).length}, покупок ${r.buys}`);
    if (!o.rnd) { const L = r.tangles.filter(t => t.i !== 8 && t.lost > t.sk); assert.ok(L.length <= 3 && L.every(t => t.lost <= t.sk + 8), `по подсказкам почти всё дочиста: ${JSON.stringify(L)}`); assert.ok(r.heats >= 4 && r.thaw >= 4, `тепло: ${r.heats}`); assert.ok(r.fins.order >= 6 && r.fins.rare >= 30 && r.fins.zoo >= 6, JSON.stringify(r.fins)); }
    assert.ok(JSON.parse(g.ev('JSON.stringify(__R.lv.quarks)')).spot <= 1, 'стоп-кадров почти нет');
  });
