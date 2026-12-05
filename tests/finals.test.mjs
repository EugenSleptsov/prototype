// Финалы глав «Частиц» (урок 97): глава 1 «Свет» кончается «Ливнем» (лови сколько успеешь за FC_T с, рекорд в браузере),
// глава 2 «Лептоны» — «Барьером» (лептоны бьют по массе: e 1, μ 3, τ 6; удар в 4 ⚡ — после него),
// глава 3 — «Белым» (урок 98), глава 4 «Масса» — «Фронтом», глава 5 «Распады» — «Каскадом» (урок 99)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const cur = g => g.ev('(G.stage.steps().find(s => !s.d) || {}).t');
const exText = g => g.ev(`[...Cine.q.map(x => x.html), document.getElementById('cinein').innerHTML].join(' ')`); // итог проверки — экраном (урок 193)
const hud = g => g.ev(`(() => { const H = G.stage.exHud(); return H ? (H.left == null ? '' : Math.ceil(H.left) + ' с · ') + H.items.join(' · ') : ''; })()`);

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
  assert.equal(cur(g), 'Задание выполнено', 'перед проверкой — свободная игра (урок 193)');
  assert.equal(g.ev('G.stage.fc.st'), 0, 'лента главы ещё не прошла — ливня нет');
  assert.equal(g.ev('G.stage.fieldOn()'), false);
  g.ev('G.stage.chap = 4.5; G.stage.exCh = 4.5; G.stage.exT = 99; Cine.clear(); Spot.clear()'); g.step(2);
  assert.equal(g.ev('G.stage.fc.st'), 1);
  assert.equal(g.ev('G.stage.p.filter(o => o.fcB != null).length'), g.ev('FC_N'), 'первая вспышка — кольцо из FC_N фотонов');
  g.step(60 * 3);
  assert.ok(g.ev('G.stage.p.filter(o => o.fcB != null && !o.dead).length') > g.ev('FC_N') * 2, 'вспышки идут раз в FC_CD с');
  assert.ok(g.ev('G.stage.p.filter(o => o.fcB != null && !o.dead).every(o => G.stage.t - o.fcB <= FC_LIFE + 1)'), 'кольцо живёт FC_LIFE с, не копится');
  assert.match(cur(g), /^Ливень: поймать как можно больше света за 30 с$/, 'строка задания не меняется (урок 193)');
  assert.match(hud(g), /^2[67] с · γ \d+ · счёт \d+$/, 'время и счёт — плашкой');
});

test('«Ливень»: пойманное считается; в конце ✦ за каждые FC_PAY γ, рекорд в браузере, открывается соединение', () => {
  const g = toShower();
  g.ev('G.stage.chap = 4.5; G.stage.exCh = 4.5; G.stage.exT = 99; Cine.clear(); Spot.clear()'); g.step(2);
  g.ev(`(() => { const S = G.stage; for (let i = 0; i < 10; i++) { const o = S.mk('ph', false, P.x, P.y, 0, S.T); o.born = 1; S.absorb(o); } })()`);
  assert.equal(g.ev('G.stage.fc.n'), 10);
  const kn = g.ev('G.stage.kn');
  const said = g.ev(`(() => { const S = G.stage, out = [], f = S.float; S.float = (x, y, t, ...r) => { out.push(t); return f.call(S, x, y, t, ...r); };
    S.fc.t = FC_T; update(1 / 60); S.float = f; return out; })()`);
  assert.equal(g.ev('G.stage.fc.st'), 2);
  assert.ok(g.ev('G.stage.kn') - kn >= 3, '10 γ подряд — счёт 15, не меньше 3 ✦ сверху');
  const ex = exText(g); assert.match(ex, /Вызов пройден/); assert.match(ex, /поймано 10 γ, счёт 15: \+3 ✦/); assert.match(ex, /первый рекорд/); void said;
  assert.equal(g.ev(`LB.best('shower').s`), 15);
  assert.equal(g.ev('G.stage.fieldOn()'), true);
  assert.equal(cur(g), 'Соединить два фотона: электрон');
  // следующий забег: меньше — рекорд прежний, больше — новый
  const h = toShower(Object.fromEntries(g.store));
  h.ev('G.stage.chap = 4.5; G.stage.exCh = 4.5; G.stage.exT = 99; Cine.clear(); Spot.clear()'); h.step(2);
  h.ev('G.stage.fc.n = 14; G.stage.fc.s = 20'); const s2 = h.ev(`(() => { const S = G.stage, out = [], f = S.float; S.float = (x, y, t, ...r) => { out.push(t); return f.call(S, x, y, t, ...r); }; S.fc.t = FC_T; update(1 / 60); S.float = f; return out; })()`);
  void s2; assert.match(exText(h), /новый рекорд, было 15/);
  assert.doesNotMatch(exText(h).replace(/<[^>]*>/g, ''), /—/, 'без длинного тире');
});

// до «Барьера»: электрон, мюон и тау сняты
const toWall = () => {
  const g = loadGame({ seed: 7 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light); g.ev(PREP.hit);
  g.ev(`(() => { const S = G.stage; S.pairs = 1; S.handSp.add('e'); Codex.see('e'); Codex.see('mu'); Known.add('done:light'); Cine.clear(); Spot.clear(); })()`);
  return g;
};
const shoot = (g, sp, own = true) => g.ev(`(() => { const S = G.stage, W = S.wall, a = Math.atan2(W.y - P.y, W.x - P.x) + .9;
  const o = S.mk('${sp}', false, W.x - Math.cos(a) * 3, W.y - Math.sin(a) * 3, a, 3); o.born = 1; o.own = ${own}; return S.p.length; })()`); // own — рождён твоим ударом (урок 194)

test('глава 2: «Исследовать удары посильнее» (урок 242): оба из двух — дальше сразу; удар не сильнее 3 ⚡, пока барьер цел', () => {
  const g = toWall();
  g.ev(`Codex.run.delete('mu'); Codex.known.delete('mu')`);
  assert.equal(cur(g), 'Исследовать удары посильнее');
  assert.equal(g.ev('G.stage.lvTop()'), 3);
  assert.equal(g.ev('G.stage.steps().find(s => !s.d).items.map(i => i[0]).join()'), '?,?', 'что родится — не сказано');
  g.ev(`Codex.see('mu')`);
  assert.equal(cur(g), 'Исследовать удары посильнее', 'одно нашлось — ещё ищем');
  assert.equal(g.ev('G.stage.tgtLv("phph")'), 3, 'на круге заряда пульсирует ступень 3');
  g.ev(`Codex.see('ta')`);
  assert.equal(cur(g), 'Задание выполнено', 'оба нашлись — свободная игра (урок 193)');
  assert.equal(g.ev('G.stage.chapOf()'), 5.7);
});

test('глава 2: нашёл одно из двух — через STRONG_T с всё равно дальше', () => {
  const g = toWall();
  g.ev(`Codex.run.delete('mu'); Codex.known.delete('mu'); G.stage.handSp.add('ta')`);
  assert.equal(cur(g), 'Исследовать удары посильнее');
  assert.match(g.ev('G.stage.steps().find(s => !s.d).h'), /Дальше через \d+ с/);
  assert.equal(g.ev('G.stage.steps().find(s => !s.d).rx.k'), 2, 'тау есть — пульсирует вторая ступень');
  const T = g.ev('STRONG_T'); assert.ok(T >= 30 && T <= 40);
  g.ev('G.stage.t += STRONG_T - 1'); assert.equal(cur(g), 'Исследовать удары посильнее');
  g.ev('G.stage.t += 1.5'); assert.equal(cur(g), 'Задание выполнено');
});

test('«Барьер»: растёт в кадре после «Проверки»; лептон рядом летит в него; урон e 1 (по максимуму), μ 3, τ 6; зарастает', () => {
  const g = toWall(); g.ev(`Codex.see('ta')`);
  g.step(2); assert.equal(g.ev('G.stage.wall.st'), 0, 'лента главы ещё не прошла');
  g.ev('G.stage.chap = 5.7; G.stage.exCh = 5.7; G.stage.exT = 99; Cine.clear(); Spot.clear()'); g.step(1);
  assert.equal(g.ev('G.stage.wall.st'), .5);
  assert.equal(g.ev('onScreen(...W2S(G.stage.wall.x, G.stage.wall.y), 0)'), true, 'барьер в кадре');
  g.step(100); assert.equal(g.ev('G.stage.wall.st'), 1, 'вырос: барьер живой');
  g.ev('G.stage.wall.idle = 0');
  const hp0 = g.ev('G.stage.wall.hp');
  for (const [sp, dmg] of [['e', 1], ['mu', 3], ['ta', 6]]) {
    const before = g.ev('G.stage.wall.hp');
    shoot(g, sp);
    for (let k = 0; k < 60 * 6 && g.ev(`G.stage.wall.hits.${sp}`) === 0; k++) g.step(1);
    assert.equal(g.ev(`G.stage.wall.hits.${sp}`), 1, `${sp} повернул в барьер и ударил`);
    assert.ok(g.ev('G.T - G.stage.wall.hitT') < 7 && g.ev('G.stage.wall.idle') < 7, 'удар: вспышка барьера и «Бей рядом» не нужен (урок 126)');
    assert.ok(Math.abs(before - g.ev('G.stage.wall.hp') - dmg) < 1.5, `${sp}: урон ${dmg} (${before} → ${g.ev('G.stage.wall.hp')})`);
  }
  const hp1 = g.ev('G.stage.wall.hp'); assert.ok(hp1 < hp0);
  g.step(60 * 3); assert.ok(g.ev('G.stage.wall.hp') > hp1, 'барьер зарастает');
  // часть каждого удара — по максимуму (урок 231; прежде только электрон): зарастает до WALL_HP − e 1 − μ 2 − τ 3
  const scar = g.ev('WALL_SCAR.e + WALL_SCAR.mu + WALL_SCAR.ta'); assert.equal(scar, 6);
  assert.equal(g.ev('G.stage.wall.max'), g.ev('WALL_HP') - scar);
  g.step(60 * 60); assert.equal(g.ev('G.stage.wall.hp'), g.ev('WALL_HP') - scar, 'след ударов не зарос');
});

test('«Барьер»: пробит — +15 ✦, удар в 4 ⚡, дальше глава «Предел»; ушёл из кадра — барьер снова рядом', () => {
  const g = toWall(); g.ev(`Codex.see('ta')`);
  g.ev('G.stage.chap = 5.7; G.stage.exCh = 5.7; G.stage.exT = 99; Cine.clear(); Spot.clear()'); g.step(1); g.ev('Spot.clear()');
  // улетел далеко — через пару секунд барьер снова в кадре
  g.ev('P.x += 40; cam.x += 40'); g.step(60 * 3);
  assert.equal(g.ev('onScreen(...W2S(G.stage.wall.x, G.stage.wall.y), 0)'), true);
  g.ev('G.stage.wall.hp = 5'); const kn = g.ev('G.stage.kn');
  shoot(g, 'ta');
  for (let k = 0; k < 60 * 6 && g.ev('G.stage.wall.st') === 1; k++) g.step(1);
  assert.equal(g.ev('G.stage.wall.st'), 2);
  assert.ok(g.ev('G.stage.kn') - kn >= 15);
  assert.equal(g.ev('G.stage.lvTop()'), 4);
  assert.equal(cur(g), 'Исследовать максимальный удар');
  assert.equal(g.ev('G.stage.chapOf()'), 6);
});

test('«Барьер» (урок 194): чужой лептон не бьёт; копии встают раз в WALL_CP_T с, ползут к детектору, касание забирает ⚡; прочность общая', () => {
  const g = toWall(); g.ev(`Codex.see('ta')`);
  g.ev('G.stage.chap = 5.7; G.stage.exCh = 5.7; G.stage.exT = 99; Cine.clear(); Spot.clear()'); g.step(100); g.ev('Spot.clear()');
  assert.equal(g.ev('G.stage.wall.st'), 1);
  shoot(g, 'ta', false); g.step(60 * 3);
  assert.equal(g.ev('G.stage.wall.hits.ta'), 0, 'лептон Вселенной барьер не бьёт: только твои');
  g.ev('G.stage.wall.cpT = WALL_CP_T - .02'); g.step(2);
  assert.equal(g.ev('G.stage.wall.cps.length'), 1, 'встала копия');
  for (let k = 0; k < 60 * 3 && !(g.ev('Spot.on') && g.ev('Spot.txt') === 'Барьер множится'); k++) { if (g.ev('Spot.on')) g.ev('Spot.clear()'); g.step(1); }
  assert.equal(g.ev('Spot.txt'), 'Барьер множится', 'новое понятие, когда копия выросла — стоп-кадр'); g.ev('Spot.clear()');
  const d0 = g.ev('Math.hypot(P.x - G.stage.wall.cps[0].x, P.y - G.stage.wall.cps[0].y)'); g.step(120);
  assert.ok(g.ev('Math.hypot(P.x - G.stage.wall.cps[0].x, P.y - G.stage.wall.cps[0].y)') < d0, 'ползёт к детектору');
  // копия у детектора: −WALL_DRAIN ⚡ и отскок
  g.ev('(() => { const S = G.stage, c = S.wall.cps[0]; S.en = 5; c.x = P.x + .1; c.y = P.y; c.t = 9; c.cd = 0; })()'); g.step(1);
  assert.equal(g.ev('G.stage.en'), 5 - g.ev('WALL_DRAIN'));
  // трата заметна (урок 231): деление гаснет цветом барьера, шкала мигает, надпись крупно, ⚡ летят в копию
  assert.ok(g.ev('G.stage.spendFx.some(f => f.c === WALL_C)'), 'деление шкалы гаснет кольцом');
  assert.ok(g.ev('G.stage.enFx') > 0, 'шкала мигает');
  assert.ok(g.ev(`G.stage.floats.some(f => /копия барьера: −1 ⚡/.test(f.txt))`), 'надпись у детектора');
  assert.ok(g.ev('G.T - G.stage.wall.cps[0].drT') < .1, 'искры ⚡ в копию');
  assert.ok(g.ev('Math.hypot(P.x - G.stage.wall.cps[0].x, P.y - G.stage.wall.cps[0].y)') > g.ev('G.stage.hr()') + 1, 'отскочила');
  // удар по копии — общий запас
  const hp = g.ev('G.stage.wall.hp');
  g.ev(`(() => { const S = G.stage, c = S.wall.cps[0], o = S.mk('ta', false, c.x + .2, c.y, Math.PI, 1); o.born = 1; o.own = true; })()`); g.step(2);
  assert.ok(g.ev('G.stage.wall.hp') < hp - 5, 'бить можно любую: прочность одна');
  g.ev('G.stage.wall.cpT = 0'); for (let i = 0; i < 6; i++) { g.ev('G.stage.wall.cpT = WALL_CP_T'); g.step(1); g.ev('Spot.clear()'); }
  assert.equal(g.ev('G.stage.wall.cps.length'), g.ev('WALL_CP_MAX'), 'не больше WALL_CP_MAX');
  g.ev('G.stage.wall.hp = 1'); shoot(g, 'ta'); for (let k = 0; k < 60 * 6 && g.ev('G.stage.wall.st') === 1; k++) g.step(1);
  assert.equal(g.ev('G.stage.wall.st'), 2); assert.equal(g.ev('G.stage.wall.cps.length'), 0, 'пробит — копии гаснут');
});

test('шесть глав: части эпохи 1 на экране — главы 1–3', () => {
  const g = loadGame();
  assert.equal(g.ev('[2, 3, 4, 4.5, 5, 5.5, 5.7, 6, 6.5, 7, 7.5, 8, 8.5, 9].map(chOf).join()'), '1,1,1,1,2,2,2,3,3,4,4,5,5,6');
  assert.equal(g.ev('CH_N'), 6);
});

// до «Белого»: барьер пробит, глюон, закон глюонов и первое поколение есть (урок 98)
const toWhite = () => {
  const g = toWall();
  g.ev(`(() => { const S = G.stage; Codex.see('ta'); Codex.see('g'); Codex.see('u'); Codex.see('d'); S.wall.st = 2; S.rs.g = 1; S.need0 = ['u', 'd', 'e']; Cine.clear(); Spot.clear(); })()`);
  return g;
};
const startWhite = g => { g.ev('G.stage.chap = 6.5; G.stage.exCh = 6.5; G.stage.exT = 99; Cine.clear(); Spot.clear()'); g.step(1); g.ev('Spot.clear()'); };
const quarkIn = (g, sp, col, anti = false) => g.ev(`(() => { const S = G.stage, o = S.mk('${sp}', ${anti}, P.x, P.y, 0, .5); o.col = ${col}; o.born = 1; update(1 / 60); return JSON.stringify(S.wh.q.map(q => q.col)); })()`);

test('«Белое»: шаг после первого поколения; идёт после ленты, правило на экране; часы WH_T с', () => {
  const g = toWhite();
  assert.equal(cur(g), 'Задание выполнено');
  assert.equal(g.ev('G.stage.chapOf()'), 6.5);
  g.step(2); assert.equal(g.ev('G.stage.wh.st'), 0, 'лента ещё не прошла');
  g.ev('G.stage.chap = 6.5; G.stage.exCh = 6.5; G.stage.exT = 99; Cine.clear(); Spot.clear()'); g.step(1);
  assert.equal(g.ev('G.stage.wh.st'), 1);
  assert.notEqual(g.ev('Spot.on && Spot.txt'), 'Белое', 'правило — на экране «Проверка», второго кадра нет (урок 226)');
  assert.match(g.ev('CHAPTERS[6.5].line'), /три ячейки/);
  g.ev('Spot.clear()'); g.step(60 * 2);
  assert.match(cur(g), /^Белое: собрать как можно больше белых троек за 60 с$/);
  assert.match(hud(g), /^5[78] с · троек 0$/);
});

test('«Белое»: кварк — в ячейку своего цвета, антикварк — нет; второй такой же отскакивает (тупика нет); три цвета — белое (урок 151)', () => {
  const g = toWhite(); startWhite(g); g.ev('G.stage.wh.cd = 1e9');
  assert.equal(quarkIn(g, 'u', 0, true), '[]', 'антикварк не встаёт');
  assert.equal(quarkIn(g, 'u', 0), '[0]');
  assert.equal(quarkIn(g, 'd', 0), '[0]', 'красный уже есть');
  assert.ok(g.ev(`G.stage.p.some(o => !o.dead && o.sp === 'd' && !o.anti && Math.hypot(o.x - P.x, o.y - P.y) > G.stage.hr() * 1.2)`), 'отскочил, а не пропал');
  assert.ok(g.ev(`G.stage.floats.some(f => f.txt === 'красный уже есть')`));
  assert.equal(quarkIn(g, 'u', 1), '[0,1]');
  const kn = g.ev('G.stage.kn');
  assert.equal(quarkIn(g, 'u', 2), '[]', 'R·G·B ушли белой тройкой');
  assert.equal(g.ev('G.stage.wh.n'), 1);
  assert.ok(g.ev('G.stage.kn') - kn >= g.ev('WH_PAY'));
});

test('«Белое»: материал приносит Вселенная — в кадре все три цвета, бот ловит тройки одним движением круга (урок 151)', () => {
  const g = toWhite(); startWhite(g); g.ev('for (const o of G.stage.p) if (!G.stage.isQ(o)) o.dead = true'); g.step(60 * 4);
  const cols = JSON.parse(g.ev(`JSON.stringify([...new Set(G.stage.p.filter(o => o.whQ && !o.dead).map(o => o.col))].sort())`));
  assert.deepEqual(cols, [0, 1, 2]);
  assert.ok(g.ev(`G.stage.p.filter(o => o.whQ && !o.dead).every(o => o.calm)`), 'поле их не берёт');
  const n = g.ev(`(() => { const S = G.stage; mouse.has = true; mouse.idle = false; for (let i = 0; i < 60 * 40 && S.wh.st === 1; i++) { if (Spot.on) Spot.skip(); if (Cine.on) Cine.clear();
    let b = null, bd = 1e9; for (const o of S.p) if (o.whQ && !o.dead && !S.wh.q.some(q => q.col === o.col)) { const d = Math.hypot(o.x - P.x, o.y - P.y); if (d < bd) { bd = d; b = o; } }
    if (b) [mouse.x, mouse.y] = W2S(b.x, b.y); tick(1 / 60); } return S.wh.n; })()`);
  assert.ok(n >= 4, `бот собрал троек: ${n}`);
});

test('«Белое»: время вышло — итог, рекорд white, эпоха 1 сделана; без единой тройки — ждёт первую без часов', () => {
  const g = toWhite(); startWhite(g);
  g.ev('G.stage.wh.cd = 1e9; G.stage.wh.t = WH_T'); g.step(2);
  assert.equal(g.ev('G.stage.wh.st'), 1, 'троек нет — финал не кончается');
  assert.equal(cur(g), 'Белое: собрать хотя бы одну белую тройку');
  quarkIn(g, 'u', 0); quarkIn(g, 'd', 1);
  g.ev(`(() => { const S = G.stage, o = S.mk('u', false, P.x, P.y, 0, .5); o.col = 2; o.born = 1; update(1 / 60); update(1 / 60); })()`);
  assert.equal(g.ev('G.stage.wh.st'), 2);
  assert.equal(g.ev(`LB.best('white').s`), 1);
  assert.ok(g.ev('G.stage.steps().every(s => s.d)'), 'все шаги эпохи 1 сделаны');
});

// ---------- эпохи 2–3: «Фронт» и «Каскад» (урок 99) ----------
// эпоха ep, все шаги до финала сделаны
const toEp = ep => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump(.9)); g.ev(PREP.light);
  g.ev(`(() => { ['ph', 'e', 'u', 'd', 'g', 'H', 'W', 'Z', 'c', 's', 'b', 't', 'mu', 'ta'].forEach(k => Codex.see(k)); const S = G.stage;
    S.startEpoch(${ep}); S.higT = 99; S.hig = 1; S.learn.pair2 = true; S.T = EPOCHS[${ep}].startT; S.epT = 9;
    for (const sp of [...S.need2, ...CHAINS.flat()].slice(0, DEC_GOAL + 3)) S.decSeen.add(sp); Cine.clear(); Spot.clear(); Beat.clear(); })()`);
  g.step(1);
  return g;
};
const startFin = (g, ch) => { g.ev(`G.stage.chap = ${ch}; G.stage.exCh = ${ch}; G.stage.exT = 99; Cine.clear(); Spot.clear()`); g.step(1); }; // отсчёт проверки прошёл (урок 193)
// частица и античастица у детектора навстречу друг другу, √s = 2p (p = 45,6 — резонанс Z)
const smashAt = (g, p) => g.ev(`(() => { const S = G.stage, a = S.mk('e', false, P.x, P.y, 0, ${p}), b = S.mk('e', true, P.x, P.y, Math.PI, ${p});
  a.born = b.born = 1; const kn = S.kn; S.smash(a, b); return S.kn - kn; })()`);

// всё свободное вещество: по какую сторону линии и что с ним
const sides = g => JSON.parse(g.ev(`JSON.stringify(G.stage.p.filter(o => !o.dead && !o.cap && !(o.flung > 0) && !(o.fade >= 0) && ['quark', 'lepton'].includes(SM[o.sp].kind)).map(o => ({ h: G.stage.frtAhead(o), frz: !!o.frz, fz: !!o.fzF, calm: !!o.calm, v: G.stage.speed(o) })))`));

test('«Фронт»: шаг после Z; правило на экране «Проверка»; правило сторон — для всего вещества, каждый кадр (урок 163)', () => {
  const g = toEp(1);
  assert.equal(cur(g), 'Задание выполнено');
  assert.equal(g.ev('G.stage.chapOf()'), 7.5);
  assert.equal(g.ev('G.stage.frt.st'), 0, 'лента ещё не прошла');
  startFin(g, 7.5);
  assert.equal(g.ev('G.stage.frt.st'), 1);
  assert.notEqual(g.ev('Spot.on && Spot.txt'), 'Линия фронта', 'правило — на экране «Проверка» (урок 226)');
  assert.doesNotMatch(g.ev('CHAPTERS[7.5].line + CHAPTERS[8.5].line'), /—|справа|внизу/);
  g.ev('Spot.clear()');
  // обычное вещество поля — и по ту, и по другую сторону, не от финала
  g.ev(`(() => { const S = G.stage, F = S.frt; for (const k of [-3, -1.5, 2.5, 4]) for (const an of [false, true]) { const o = S.mk('u', an, F.ox + F.nx * (F.s + k) + F.ny, F.oy + F.ny * (F.s + k) - F.nx, 1, 5); o.born = 1; } })()`);
  let fr = 0, fz = 0;
  for (let i = 0; i < 60; i++) {
    g.step(10);
    for (const o of sides(g)) {
      if (Math.abs(o.h) < .3) continue; // у самой линии — до конца кадра
      if (o.h > 0) { fz++; assert.ok(o.fz && o.calm && !o.frz && Math.abs(o.v - 1.2) < 1e-6, 'перед линией — без массы, не взять ' + JSON.stringify(o)); }
      else { fr++; assert.ok(o.frz && !o.calm && o.v < .6, 'за линией — тяжёлое, можно взять ' + JSON.stringify(o)); }
    }
  }
  assert.ok(fr > 50 && fz > 50, `видели обе стороны: ${fr}, ${fz}`);
  assert.match(cur(g), /^Фронт: столкнуть как можно больше пар за 45 с$/);
  assert.match(hud(g), /^3[45] с · \+0 ✦ · Z ×0$/);
});

test('«Фронт»: частица вернулась за линию — снова без массы; поле её не берёт и говорит почему', () => {
  const g = toEp(1); startFin(g, 7.5); g.ev('Spot.clear()');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage, F = S.frt; S.p.length = 0; const o = S.mk('e', false, 0, 0, 0, 1); o.born = 1;
    const at = k => { o.x = F.ox + F.nx * (F.s + k); o.y = F.oy + F.ny * (F.s + k); S.frtRule(); return [!!o.frz, !!o.fzF, !!o.calm]; };
    const out = [at(-1), at(1), at(-1)]; at(1); P.x = o.x; P.y = o.y; const f = { cap: [], q: 0, E: 0, lv: 0, ang: 0, t: 0 };
    out.push(S.pickNext(f) === null); S.focus = f; S.tickFocus(1 / 60); out.push(S.floats.some(x => /без массы: не взять/.test(x.txt)), f.cap.length);
    at(-1); P.x = o.x; P.y = o.y; const q = S.mk('ph', false, P.x, P.y, 0, 1); q.born = 1; o.x += .05; out.push(S.pickNext(f) === o); return JSON.stringify(out); })()`));
  assert.deepEqual(r, [[true, false, false], [false, true, true], [true, false, false], true, true, 0, true]);
});

test('«Фронт»: линия одна на весь финал, стоит, пока нет удара, удар двигает её вперёд (урок 195) и не выводит из кадра; на телефоне тяжёлое снизу; у пары есть вторая', () => {
  const g = toEp(1); startFin(g, 7.5); g.ev('Spot.clear()');
  const n0 = g.ev('[G.stage.frt.nx, G.stage.frt.ny].join()'), o0 = g.ev('G.stage.frtOff()');
  g.step(120); assert.ok(Math.abs(g.ev('G.stage.frtOff()') - o0) < 1e-6, 'без удара стоит');
  smashAt(g, 3); g.step(1); assert.ok(g.ev('G.stage.frtOff()') > o0 + .5, 'удар на золоте двигает линию: золота больше');
  for (const [a, b] of [[40, 60], [-80, 5]]) {
    const r = JSON.parse(g.ev(`(() => { const S = G.stage, F = S.frt; cam.x += F.nx * ${a} - F.ny * ${b}; cam.y += F.ny * ${a} + F.nx * ${b}; S.tickFrt(1 / 60);
      return JSON.stringify([S.frtOff(), S.frtIn(), S.p.filter(o => o.frM).every(o => o.frM.frM === o)]); })()`));
    assert.ok(Math.abs(r[0]) <= r[1] + 1e-6, `линия в кадре: ${r[0]} при ${r[1]}`); assert.ok(r[2]);
  }
  g.step(60 * 10); assert.equal(g.ev('[G.stage.frt.nx, G.stage.frt.ny].join()'), n0, 'сторона не меняется');
  assert.equal(g.ev(`(() => { const w = G.W; G.W = 375; G.H = 812; G.stage.frtLine(); const r = Math.round(G.stage.frt.ny); G.W = w; return r; })()`), -1);
});

test('«Фронт»: аннигиляция пары — 1 ✦, Z — FR_Z ✦; время вышло — итог, рекорд front, эпоха сделана; без удара — ждёт', () => {
  const g = toEp(1); startFin(g, 7.5); g.ev('Spot.clear()');
  g.ev('G.stage.frt.t = FR_T'); g.step(2);
  assert.equal(g.ev('G.stage.frt.st'), 1, 'ни одного удара — финал не кончается');
  assert.equal(cur(g), 'Фронт: столкнуть хотя бы одну пару на золотой стороне');
  assert.equal(smashAt(g, 45.6), g.ev('FR_Z'), 'Z в золотой полосе');
  assert.equal(smashAt(g, 3), 1, 'аннигиляция');
  assert.deepEqual(g.ev('[G.stage.frt.n, G.stage.frt.z, G.stage.frt.a].join()'), '4,1,1');
  g.step(2);
  assert.equal(g.ev('G.stage.frt.st'), 2);
  assert.equal(g.ev(`LB.best('front').s`), 4);
  assert.ok(g.ev('G.stage.p.every(o => !o.fzF && !o.frz)'), 'после финала правила сторон нет');
  assert.ok(g.ev('G.stage.epDone'), 'эпоха 2 сделана: финал — последний шаг');
});

test('«Каскад»: шаг после распадов; правило на экране; Вселенная рождает тяжёлое в кадре', () => {
  const g = toEp(2);
  assert.equal(cur(g), 'Задание выполнено');
  assert.equal(g.ev('G.stage.chapOf()'), 8.5);
  startFin(g, 8.5);
  assert.equal(g.ev('G.stage.cs.st'), 1);
  assert.notEqual(g.ev('Spot.on && Spot.txt'), 'Каскад', 'правило — на экране «Проверка» (урок 226)');
  g.ev('Spot.clear()'); g.step(60);
  assert.ok(g.ev(`G.stage.p.some(o => o.csL && ['t', 'b', 'ta'].includes(o.sp) || o.csL && o.trk)`), 'начало цепочки родилось');
});

test('«Каскад»: снимок вершины — звено, бесплатно; осколок снятой вершины медленнее, его распад — ×2; итог и рекорд', () => {
  const g = toEp(2); startFin(g, 8.5); g.ev('Spot.clear()');
  const r = g.ev(`(() => { const S = G.stage; S.p = []; S.tracks = []; S.cs.cd = 99; S.en = E_CAP;
    const t = S.mk('t', false, P.x, P.y, 0, 10); t.csL = true; S.decay(t);
    const b = S.p.find(o => o.sp === 'b'); S.shotCd = 0; S.snapshot();
    const n1 = S.cs.n, en = S.en, slow = b.p <= S.meff(b) * .8 + .02;
    b.x = P.x; b.y = P.y; S.decay(b); S.shotCd = 0; S.snapshot();
    return JSON.stringify({ n1, en, slow, n2: S.cs.n, k: S.cs.k, v: S.cs.v, en2: S.en }); })()`);
  const o = JSON.parse(r);
  assert.equal(o.n1, 1, 'первое звено: +1 ✦');
  assert.equal(o.en, g.ev('E_CAP'), 'снимок вершины в финале бесплатный');
  assert.ok(o.slow, 'осколок цепочки медленнее');
  assert.equal(o.n2, 3, 'второе звено после снятого: ×2');
  assert.equal(o.k, 2); assert.equal(o.v, 2);
  // при 0 ⚡ снимок вершины тоже бесплатный; звено цепочки и вершина — нужное: золото, не фон (урок 126)
  const z = JSON.parse(g.ev(`(() => { const S = G.stage; S.p = []; S.tracks = []; S.en = 0;
    const t = S.mk('t', false, P.x, P.y, 0, 10); t.csL = true; const want = S.wanted('t', t) && !S.isBg(t); S.decay(t);
    const b = S.p.find(o => o.sp === 'b'), wb = S.wanted('b', b) && !S.isBg(b), wv = S.wanted('t'); const v0 = S.cs.v; S.shotCd = 0; S.snapshot();
    return JSON.stringify({ want, wb, wv, dv: S.cs.v - v0, en: S.en }); })()`));
  assert.deepEqual(z, { want: true, wb: true, wv: true, dv: 1, en: 0 });
  g.ev('G.stage.cs.t = CS_T'); g.step(2);
  assert.equal(g.ev('G.stage.cs.st'), 2);
  assert.equal(g.ev(`LB.best('cascade').s`), 4, 'три звена выше и одно при 0 ⚡');
  assert.ok(g.ev('G.stage.epDone'), 'эпоха 3 сделана');
});

test('«Барьер» (урок 231): одними мюонами пробить можно и при четырёх копиях — часть удара навсегда', () => {
  const g = toWall(); g.ev(`Codex.see('ta')`); // шаги до барьера пройдены; бьём только мюонами
  g.ev('G.stage.chap = 5.7; G.stage.exCh = 5.7; G.stage.exT = 99; Cine.clear(); Spot.clear()'); g.step(100); g.ev('Spot.clear()');
  assert.equal(g.ev('G.stage.wall.st'), 1);
  g.ev('(() => { const W = G.stage.wall; W.cps = []; for (let i = 0; i < WALL_CP_MAX; i++) W.cps.push({ x: P.x + 50, y: P.y + 50 + i, t: 9, cd: 99 }); W.cpT = -1e9; })()');
  // мюон раз в 2 с — медленнее, чем барьер зарастает при четырёх копиях (0,6 × 3 = 1,8 в с > 3 / 2)
  let n = 0;
  for (; n < 60 && g.ev('G.stage.wall.st') === 1; n++) {
    g.ev(`(() => { const S = G.stage, W = S.wall, o = S.mk('mu', false, W.x + WALL_R * .5, W.y, Math.PI, 1); o.born = 1; o.own = true; })()`);
    g.step(120); g.ev('Spot.clear()');
  }
  assert.equal(g.ev('G.stage.wall.st'), 2, `пробит мюонами за ${n} ударов`);
  assert.ok(n <= Math.ceil(g.ev('WALL_HP / WALL_SCAR.mu')), 'не больше WALL_HP / 2 мюонов');
});
