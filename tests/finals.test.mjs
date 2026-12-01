// Финалы глав «Частиц» (урок 97): глава 1 «Свет» кончается «Ливнем» (лови сколько успеешь за FC_T с, рекорд в браузере),
// глава 2 «Лептоны» — «Барьером» (лептоны бьют по массе: e 1, μ 3, τ 6; удар в 4 ⚡ — после него)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const cur = g => g.ev('(G.stage.steps().find(s => !s.d) || {}).t');

// до «Ливня»: «Свет II» куплен, свет источника пойман
const toShower = (storage) => {
  const g = loadGame({ seed: 5, storage });
  g.ev(PREP.start); g.ev(PREP.pump());
  g.ev(`(() => { const S = G.stage; S.kn += 500; S.chap = 4; const ph = () => S.shopItems().findIndex(it => it.r && it.r.k === 'ph');
    S.buy(ph()); for (const c of S.madeCls()) S.measure(c); S.buy(ph()); S.hzCaught = HZ_CATCH; S.lawCaught = LAW_CATCH; })()`);
  g.step(2);
  return g;
};

test('«Ливень»: шаг после света источника; идёт, когда прошла лента главы; вспышки кольцом в кадре', () => {
  const g = toShower();
  assert.match(cur(g), /^Ливень: поймать как можно больше света за 30 с/);
  assert.equal(g.ev('G.stage.fc.st'), 0, 'лента главы ещё не прошла — ливня нет');
  assert.equal(g.ev('G.stage.fieldOn()'), false);
  g.ev('G.stage.chap = 4.5; Cine.clear(); Spot.clear()'); g.step(2);
  assert.equal(g.ev('G.stage.fc.st'), 1);
  assert.equal(g.ev('G.stage.p.filter(o => o.fcB != null).length'), g.ev('FC_N'), 'первая вспышка — кольцо из FC_N фотонов');
  g.step(60 * 3);
  assert.ok(g.ev('G.stage.p.filter(o => o.fcB != null && !o.dead).length') > g.ev('FC_N') * 2, 'вспышки идут раз в FC_CD с');
  assert.ok(g.ev('G.stage.p.filter(o => o.fcB != null && !o.dead).every(o => G.stage.t - o.fcB <= FC_LIFE + 1)'), 'кольцо живёт FC_LIFE с, не копится');
  assert.match(cur(g), /^Ливень: поймано \d+ γ, осталось \d+ с/);
});

test('«Ливень»: пойманное считается; в конце ✦ за каждые FC_PAY γ, рекорд в браузере, открывается соединение', () => {
  const g = toShower();
  g.ev('G.stage.chap = 4.5; Cine.clear(); Spot.clear()'); g.step(2);
  g.ev(`(() => { const S = G.stage; for (let i = 0; i < 10; i++) { const o = S.mk('ph', false, P.x, P.y, 0, S.T); o.born = 1; S.absorb(o); } })()`);
  assert.equal(g.ev('G.stage.fc.n'), 10);
  const kn = g.ev('G.stage.kn');
  const said = g.ev(`(() => { const S = G.stage, out = [], f = S.float; S.float = (x, y, t, ...r) => { out.push(t); return f.call(S, x, y, t, ...r); };
    S.fc.t = FC_T; update(1 / 60); S.float = f; return out; })()`);
  assert.equal(g.ev('G.stage.fc.st'), 2);
  assert.ok(g.ev('G.stage.kn') - kn >= 3, '10 γ — не меньше 3 ✦ сверху');
  assert.ok(said.some(t => /Ливень: 10 γ · \+3 ✦/.test(t)), String(said));
  assert.ok(said.some(t => /первый рекорд/.test(t)), String(said));
  assert.equal(g.ev(`LB.best('shower').s`), 10);
  assert.equal(g.ev('G.stage.fieldOn()'), true);
  assert.equal(cur(g), 'Соединить два фотона: электрон');
  // следующий забег: меньше — рекорд прежний, больше — новый
  const h = toShower(Object.fromEntries(g.store));
  h.ev('G.stage.chap = 4.5; Cine.clear(); Spot.clear()'); h.step(2);
  h.ev('G.stage.fc.n = 14'); const s2 = h.ev(`(() => { const S = G.stage, out = [], f = S.float; S.float = (x, y, t, ...r) => { out.push(t); return f.call(S, x, y, t, ...r); }; S.fc.t = FC_T; update(1 / 60); S.float = f; return out; })()`);
  assert.ok(s2.some(t => /новый рекорд, было 10 γ/.test(t)), String(s2));
  assert.doesNotMatch(s2.join(' '), /—/, 'без длинного тире');
});

// до «Барьера»: электрон, мюон и тау сняты
const toWall = () => {
  const g = loadGame({ seed: 7 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light); g.ev(PREP.hit);
  g.ev(`(() => { const S = G.stage; S.pairs = 1; S.handSp.add('e'); Codex.see('e'); Codex.see('mu'); Known.add('done:light'); Cine.clear(); Spot.clear(); })()`);
  return g;
};
const shoot = (g, sp) => g.ev(`(() => { const S = G.stage, W = S.wall, a = Math.atan2(W.y - P.y, W.x - P.x) + .9;
  const o = S.mk('${sp}', false, W.x - Math.cos(a) * 3, W.y - Math.sin(a) * 3, a, 3); o.born = 1; return S.p.length; })()`);

test('глава 2: после электрона — мюон (2 ⚡) и тау (3 ⚡); удар не сильнее 3 ⚡, пока барьер цел', () => {
  const g = toWall();
  g.ev(`Codex.run.delete('mu'); Codex.known.delete('mu')`);
  assert.equal(cur(g), 'Удар в 2 ⚡: мюон');
  assert.equal(g.ev('G.stage.lvTop()'), 3);
  g.ev(`Codex.see('mu')`);
  assert.equal(cur(g), 'Удар в 3 ⚡: тау-лептон');
  assert.equal(g.ev('G.stage.tgtLv("phph")'), 3, 'на круге заряда пульсирует ступень 3');
  g.ev(`Codex.see('ta')`);
  assert.equal(cur(g), 'Пробить барьер лептонами');
  assert.equal(g.ev('G.stage.chapOf()'), 5.7);
});

test('«Барьер»: встаёт в кадре со стоп-кадром; лептон рядом летит в него; урон e 1, μ 3, τ 6; зарастает', () => {
  const g = toWall(); g.ev(`Codex.see('ta')`);
  g.step(2); assert.equal(g.ev('G.stage.wall.st'), 0, 'лента главы ещё не прошла');
  g.ev('G.stage.chap = 5.7; Cine.clear(); Spot.clear()'); g.step(1);
  assert.equal(g.ev('G.stage.wall.st'), 1);
  assert.equal(g.ev('Spot.on'), true); assert.equal(g.ev('Spot.txt'), 'Барьер', 'новое понятие — стоп-кадр');
  assert.doesNotMatch(g.ev('Spot.sub'), /—|справа|внизу/);
  assert.equal(g.ev('onScreen(...W2S(G.stage.wall.x, G.stage.wall.y), 0)'), true, 'барьер в кадре');
  g.ev('Spot.clear(); G.stage.wall.idle = 0');
  const hp0 = g.ev('G.stage.wall.hp');
  for (const [sp, dmg] of [['e', 1], ['mu', 3], ['ta', 6]]) {
    const before = g.ev('G.stage.wall.hp');
    shoot(g, sp);
    for (let k = 0; k < 60 * 6 && g.ev(`G.stage.wall.hits.${sp}`) === 0; k++) g.step(1);
    assert.equal(g.ev(`G.stage.wall.hits.${sp}`), 1, `${sp} повернул в барьер и ударил`);
    assert.ok(Math.abs(before - g.ev('G.stage.wall.hp') - dmg) < 1.5, `${sp}: урон ${dmg} (${before} → ${g.ev('G.stage.wall.hp')})`);
  }
  const hp1 = g.ev('G.stage.wall.hp'); assert.ok(hp1 < hp0);
  g.step(60 * 3); assert.ok(g.ev('G.stage.wall.hp') > hp1, 'барьер зарастает');
});

test('«Барьер»: пробит — +15 ✦, удар в 4 ⚡, дальше глава «Глюоны»; ушёл из кадра — барьер снова рядом', () => {
  const g = toWall(); g.ev(`Codex.see('ta')`);
  g.ev('G.stage.chap = 5.7; Cine.clear(); Spot.clear()'); g.step(1); g.ev('Spot.clear()');
  // улетел далеко — через пару секунд барьер снова в кадре
  g.ev('P.x += 40; cam.x += 40'); g.step(60 * 3);
  assert.equal(g.ev('onScreen(...W2S(G.stage.wall.x, G.stage.wall.y), 0)'), true);
  g.ev('G.stage.wall.hp = 5'); const kn = g.ev('G.stage.kn');
  shoot(g, 'ta');
  for (let k = 0; k < 60 * 6 && g.ev('G.stage.wall.st') === 1; k++) g.step(1);
  assert.equal(g.ev('G.stage.wall.st'), 2);
  assert.ok(g.ev('G.stage.kn') - kn >= 15);
  assert.equal(g.ev('G.stage.lvTop()'), 4);
  assert.equal(cur(g), 'Удар в 4 ⚡: глюон');
  assert.equal(g.ev('G.stage.chapOf()'), 6);
});

test('шесть глав: части эпохи 1 на экране — главы 1–3', () => {
  const g = loadGame();
  assert.equal(g.ev('[2, 3, 4, 4.5, 5, 5.5, 5.7, 6, 7, 8, 9].map(chOf).join()'), '1,1,1,1,2,2,2,3,4,5,6');
  assert.equal(g.ev('CH_N'), 6);
});

// до «Белого»: барьер пробит, глюон, закон глюонов и первое поколение есть (урок 98)
const toWhite = () => {
  const g = toWall();
  g.ev(`(() => { const S = G.stage; Codex.see('ta'); Codex.see('g'); Codex.see('u'); Codex.see('d'); S.wall.st = 2; S.rs.g = 1; S.need0 = ['u', 'd', 'e']; Cine.clear(); Spot.clear(); })()`);
  return g;
};
const startWhite = g => { g.ev('G.stage.chap = 6.5; Cine.clear(); Spot.clear()'); g.step(1); g.ev('Spot.clear(); Known.add("spot:Глюон перекрашивает")'); };
const quarkIn = (g, sp, col, anti = false) => g.ev(`(() => { const S = G.stage, o = S.mk('${sp}', ${anti}, P.x, P.y, 0, .5); o.col = ${col}; o.born = 1; update(1 / 60); return JSON.stringify(S.wh.q.map(q => q.col)); })()`);

test('«Белое»: шаг после первого поколения; идёт после ленты со стоп-кадром; часы WH_T с', () => {
  const g = toWhite();
  assert.match(cur(g), /^Белое: собрать как можно больше белых троек за 60 с/);
  assert.equal(g.ev('G.stage.chapOf()'), 6.5);
  g.step(2); assert.equal(g.ev('G.stage.wh.st'), 0, 'лента ещё не прошла');
  g.ev('G.stage.chap = 6.5; Cine.clear(); Spot.clear()'); g.step(1);
  assert.equal(g.ev('G.stage.wh.st'), 1);
  assert.equal(g.ev('Spot.txt'), 'Белое', 'новое понятие — стоп-кадр');
  assert.doesNotMatch(g.ev('Spot.sub'), /—|справа|внизу/);
  g.ev('Spot.clear()'); g.step(60 * 2);
  assert.match(cur(g), /^Белое: троек 0, осталось 5[78] с/);
});

test('«Белое»: кварк в круге — в ячейку, антикварк — нет; три разных цвета — белая тройка, +WH_PAY ✦; полно — старый вылетает', () => {
  const g = toWhite(); startWhite(g);
  assert.equal(quarkIn(g, 'u', 0, true), '[]', 'антикварк не встаёт');
  assert.equal(quarkIn(g, 'u', 0), '[0]');
  assert.equal(quarkIn(g, 'd', 0), '[0,0]');
  assert.equal(quarkIn(g, 'u', 1), '[0,0,1]');
  assert.equal(quarkIn(g, 'd', 1), '[0,1,1]', 'полно, цвет не новый — вылетел старший');
  const kn = g.ev('G.stage.kn');
  assert.equal(quarkIn(g, 'u', 2), '[]', 'полно, но синего нет: вылетел лишний зелёный, R·G·B ушли белой тройкой');
  assert.equal(g.ev('G.stage.wh.n'), 1);
  assert.ok(g.ev('G.stage.kn') - kn >= g.ev('WH_PAY'));
});

test('«Белое»: глюон через круг перекрашивает кварк ячейки (антицвет → цвет) и может замкнуть тройку', () => {
  const g = toWhite(); startWhite(g);
  quarkIn(g, 'u', 0); quarkIn(g, 'd', 0); quarkIn(g, 'u', 1);
  // глюон «зелёный → синий»: зелёный один, не лишний — пролетает, ячейки те же
  g.ev(`(() => { const S = G.stage; globalThis.__g0 = S.mk('g', false, P.x, P.y, 0, .5); __g0.col = 2; __g0.col2 = 1; __g0.born = 1; update(1 / 60); })()`);
  assert.equal(g.ev('JSON.stringify(G.stage.wh.q.map(q => q.col))'), '[0,0,1]', 'глюон берёт только лишний цвет');
  assert.equal(g.ev('__g0.dead'), false);
  g.ev('__g0.dead = true');
  // глюон «красный → синий»: забирает красный, даёт синий
  g.ev(`(() => { const S = G.stage, o = S.mk('g', false, P.x, P.y, 0, .5); o.col = 2; o.col2 = 0; o.born = 1; update(1 / 60); })()`);
  assert.equal(g.ev('G.stage.wh.n'), 1, 'R R G → B R G: белое');
  assert.equal(g.ev('JSON.stringify(G.stage.wh.q)'), '[]');
  assert.equal(g.ev('G.stage.wh.rc'), 1);
});

test('«Белое»: время вышло — итог, рекорд white, эпоха 1 сделана; без единой тройки — ждёт первую без часов', () => {
  const g = toWhite(); startWhite(g);
  g.ev('G.stage.wh.t = WH_T'); g.step(2);
  assert.equal(g.ev('G.stage.wh.st'), 1, 'троек нет — финал не кончается');
  assert.equal(cur(g), 'Белое: собрать хотя бы одну белую тройку');
  quarkIn(g, 'u', 0); quarkIn(g, 'd', 1);
  g.ev(`(() => { const S = G.stage, o = S.mk('u', false, P.x, P.y, 0, .5); o.col = 2; o.born = 1; update(1 / 60); update(1 / 60); })()`);
  assert.equal(g.ev('G.stage.wh.st'), 2);
  assert.equal(g.ev(`LB.best('white').s`), 1);
  assert.ok(g.ev('G.stage.steps().every(s => s.d)'), 'все шаги эпохи 1 сделаны');
});
