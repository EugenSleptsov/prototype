// Финалы глав «Частиц» (урок 97): глава 1 «Свет» кончается «Ливнем» (лови сколько успеешь за FC_T с, рекорд в браузере),
// глава 2 «Лептоны» — «Ложным вакуумом» (лептоны бьют по массе: e 1, μ 3, τ 6; удар в 4 ⚡ — после него),
// глава 3 — «Белым» (урок 98), глава 4 «Масса» — «Хиггсом» (урок 244), глава 5 «Распады» — «Каскадом» (урок 99)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const cur = g => g.ev('(G.stage.steps().find(s => !s.d) || {}).t');
const exText = g => g.ev(`[...Cine.q.map(x => x.html), document.getElementById('cinein').innerHTML].join(' ')`); // итог проверки — экраном (урок 193)
const hud = g => g.ev(`(() => { const H = G.stage.exHud(); return H ? (H.left != null ? Math.ceil(H.left) + ' с · ' : H.up != null ? Math.floor(H.up) + ' с · ' : '') + H.items.join(' · ') : ''; })()`);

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
  assert.match(cur(g), /^Ливень$/, 'строка задания — имя вызова (уроки 193, 280)');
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

// до «Ложного вакуума»: электрон, мюон и тау сняты
const toWall = () => {
  const g = loadGame({ seed: 7 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light); g.ev(PREP.hit);
  g.ev(`(() => { const S = G.stage; S.pairs = 1; S.handSp.add('e'); Codex.see('e'); Codex.see('mu'); Known.add('done:light'); Cine.clear(); Spot.clear(); })()`);
  return g;
};
const shoot = (g, sp, own = true) => g.ev(`(() => { const S = G.stage, W = S.wall, a = Math.atan2(W.y - P.y, W.x - P.x) + .9, d = W.r + 1.8;
  const o = S.mk('${sp}', false, W.x - Math.cos(a) * d, W.y - Math.sin(a) * d, a, 3); o.born = 1; o.own = ${own}; return S.p.length; })()`); // own — рождён твоим ударом (урок 194)

test('глава 2: «Исследовать удары посильнее» (урок 242): оба из двух — дальше сразу; удар не сильнее 3 ⚡, пока пузырь цел', () => {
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
  assert.match(g.ev('G.stage.steps().find(s => !s.d).h'), /Через \d+ с задание пойдёт дальше/);
  assert.equal(g.ev('G.stage.steps().find(s => !s.d).rx.k'), 2, 'тау есть — пульсирует вторая ступень');
  const T = g.ev('STRONG_T'); assert.ok(T >= 30 && T <= 40);
  g.ev('G.stage.t += STRONG_T - 1'); assert.equal(cur(g), 'Исследовать удары посильнее');
  g.ev('G.stage.t += 1.5'); assert.equal(cur(g), 'Задание выполнено');
});

const toFv = g => { g.ev(`Codex.see('ta')`); g.ev('G.stage.chap = 5.7; G.stage.exCh = 5.7; G.stage.exT = 99; Cine.clear(); Spot.clear()'); };

test('«Ложный вакуум» (урок 247): пузырь вздувается после экрана «Вызов» и растёт к детектору; лептон у края летит в него; урон e 1, μ 3, τ 6; удар его съёживает', () => {
  const g = toWall(); g.ev(`Codex.see('ta')`);
  g.step(2); assert.equal(g.ev('G.stage.wall.st'), 0, 'лента главы ещё не прошла');
  assert.match(g.ev('CHAPTERS[5.7].n'), /^Ложный вакуум$/);
  assert.doesNotMatch(g.ev('CHAPTERS[5.7].line + CHAPTERS[6].line'), /—|справа|внизу|арьер/);
  g.ev('G.stage.chap = 5.7; G.stage.exCh = 5.7; G.stage.exT = 99; Cine.clear(); Spot.clear()'); g.step(1);
  assert.equal(g.ev('G.stage.wall.st'), .5);
  assert.equal(g.ev('onScreen(...W2S(G.stage.wall.x, G.stage.wall.y), 0)'), true, 'пузырь в кадре');
  assert.ok(Math.abs(g.ev('Math.hypot(P.x - G.stage.wall.x, P.y - G.stage.wall.y)') - g.ev('FV_D')) < .01, 'на FV_D от детектора');
  g.step(100); assert.equal(g.ev('G.stage.wall.st'), 1, 'вырос: пузырь живой');
  assert.equal(cur(g), 'Разрушить пузырь лептонами');
  const r0 = g.ev('G.stage.wall.r'); g.step(120);
  assert.ok(Math.abs(g.ev('G.stage.wall.r') - r0 - 2 * g.ev('FV_V')) < 1e-6, 'растёт на FV_V');
  g.ev('G.stage.wall.idle = 0');
  for (const [sp, dmg] of [['e', 1], ['mu', 3], ['ta', 6]]) {
    const before = g.ev('G.stage.wall.hp');
    shoot(g, sp);
    let rb = 0; for (let k = 0; k < 60 * 6 && g.ev(`G.stage.wall.hits.${sp}`) === 0; k++) { rb = g.ev('G.stage.wall.r'); g.step(1); }
    assert.equal(g.ev(`G.stage.wall.hits.${sp}`), 1, `${sp} повернул в пузырь и ударил`);
    assert.ok(g.ev('G.T - G.stage.wall.hitT') < 7 && g.ev('G.stage.wall.idle') < 7, 'удар: вспышка пузыря и подсказка не нужна (урок 126)');
    assert.equal(before - g.ev('G.stage.wall.hp'), dmg, `${sp}: урон ${dmg}`);
    assert.ok(rb - g.ev('G.stage.wall.r') > dmg * g.ev('FV_PUSH') * .9, `${sp}: пузырь съёжился`);
  }
  const hp = g.ev('G.stage.wall.hp'); g.step(60 * 10);
  assert.equal(g.ev('G.stage.wall.hp'), hp, 'не зарастает');
  g.ev('(() => { const W = G.stage.wall; W.r = FV_RMAX - .1; W.cd = 1e9; P.x = W.x + FV_RMAX + 2; P.y = W.y; P.vx = P.vy = 0; cam.x = P.x; cam.y = P.y; })()');
  g.step(60 * 3); assert.equal(g.ev('G.stage.wall.r'), g.ev('FV_RMAX'), 'не больше FV_RMAX');
});

test('«Ложный вакуум»: свет в пузыре гаснет; накрыл детектор — раз в FV_CD с забирает ⚡, толкает прочь, говорит, что делать; чужой лептон не бьёт', () => {
  const g = toWall(); toFv(g); g.step(100); g.ev('Spot.clear()');
  assert.equal(g.ev('G.stage.wall.st'), 1);
  shoot(g, 'ta', false); g.step(60 * 3);
  assert.equal(g.ev('G.stage.wall.hits.ta'), 0, 'лептон Вселенной пузырь не бьёт: только твои');
  const q = g.ev(`(() => { const S = G.stage, W = S.wall, o = S.mk('ph', false, W.x + .2, W.y, 0, 2); o.born = 1; return S.p.length - 1; })()`);
  g.step(2); assert.ok(g.ev(`G.stage.p[${q}].fade >= 0 || G.stage.p[${q}].dead`), 'фотон в пузыре гаснет');
  g.ev('(() => { const S = G.stage, W = S.wall; S.en = 5; P.x = W.x + .3; P.y = W.y; P.vx = P.vy = 0; W.cd = 0; })()'); g.step(1);
  assert.equal(g.ev('G.stage.en'), 5 - g.ev('FV_DRAIN'));
  assert.ok(g.ev('G.stage.spendFx.some(f => f.c === WALL_C)'), 'деление шкалы гаснет кольцом (урок 231)');
  assert.ok(g.ev('G.stage.enFx') > 0, 'шкала мигает');
  assert.ok(g.ev(`G.stage.floats.some(f => /пузырь: −1 ⚡/.test(f.txt))`), 'надпись у детектора');
  assert.ok(g.ev(`G.stage.capts.some(c => /Выйди из него/.test(c.txt))`), 'что делать — надпись');
  assert.ok(g.ev('Math.hypot(P.vx, P.vy)') > 1, 'толкнул прочь');
  const t0 = g.ev('G.stage.wall.drT');
  g.ev('(() => { const W = G.stage.wall; P.x = W.x + .3; P.y = W.y; P.vx = P.vy = 0; })()'); g.step(30);
  assert.equal(g.ev('G.stage.wall.drT'), t0, 'не чаще FV_CD');
  g.ev('(() => { const W = G.stage.wall; P.x = W.x + .3; P.y = W.y; P.vx = P.vy = 0; })()'); g.step(40);
  assert.ok(g.ev('G.stage.wall.drT') > t0, 'через FV_CD — снова');
});

test('«Ложный вакуум»: лопнул — +15 ✦, удар в 4 ⚡, дальше глава «Предел»; ушёл из кадра — пузырь снова рядом и мал', () => {
  const g = toWall(); toFv(g); g.step(1); g.ev('Spot.clear()');
  g.step(60 * 8); const big = g.ev('G.stage.wall.r'); assert.ok(big > g.ev('FV_R0'));
  g.ev('P.x += 20; cam.x += 20; P.vx = P.vy = 0'); g.step(60 * 3); // 20: полкарты тора — пузырь вне кадра
  assert.equal(g.ev('onScreen(...W2S(G.stage.wall.x, G.stage.wall.y), 0)'), true);
  assert.ok(g.ev('G.stage.wall.r') < big, 'встал заново маленьким');
  g.ev('G.stage.wall.hp = 5'); const kn = g.ev('G.stage.kn');
  shoot(g, 'ta');
  for (let k = 0; k < 60 * 6 && g.ev('G.stage.wall.st') === 1; k++) g.step(1);
  assert.equal(g.ev('G.stage.wall.st'), 2);
  assert.ok(g.ev('G.stage.kn') - kn >= 15);
  assert.equal(g.ev('G.stage.lvTop()'), 4);
  assert.equal(cur(g), 'Исследовать максимальный удар');
  assert.equal(g.ev('G.stage.chapOf()'), 6);
});

test('«Ложный вакуум»: одними электронами лопнуть можно — пузырь не зарастает', () => {
  const g = toWall(); toFv(g); g.step(100); g.ev('Spot.clear()');
  let n = 0;
  for (; n < 60 && g.ev('G.stage.wall.st') === 1; n++) {
    g.ev(`(() => { const S = G.stage, W = S.wall, o = S.mk('e', false, W.x + W.r + .1, W.y, Math.PI, 1); o.born = 1; o.own = true; P.x = W.x - W.r - 3; P.y = W.y; })()`);
    g.step(20); g.ev('Spot.clear()');
  }
  assert.equal(g.ev('G.stage.wall.st'), 2, `лопнул за ${n} электронов`);
  assert.equal(n, g.ev('WALL_HP'));
});

test('пять глав: части эпохи 1 на экране — главы 1–3, «Предел» — начало «Массы» (урок 315)', () => {
  const g = loadGame();
  assert.equal(g.ev('[2, 3, 4, 4.5, 5, 5.5, 5.7, 6, 7, 7.5, 8, 8.5, 9, 9.5].map(chOf).join()'), '1,1,1,1,2,2,2,3,3,3,4,4,5,5');
  assert.equal(g.ev('CH_N'), 5);
});







// ---------- эпохи 2–3: «Хиггс» (урок 244) и «Каскад» (урок 99) ----------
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
// вещество у детектора: в круге поля и вне его (урок 244)
const mass = g => JSON.parse(g.ev(`JSON.stringify(G.stage.p.filter(o => !o.dead && !o.cap && !(o.flung > 0) && !(o.fade >= 0) && ['quark', 'lepton'].includes(SM[o.sp].kind)).map(o => ({ in: G.stage.hgIn(o.x, o.y), fz: !!o.fzF, calm: !!o.calm, v: G.stage.speed(o), grab: G.stage.grabbable(o), bg: G.stage.isBg(o) })))`));

test('«Хиггс»: шаг после Z; поле — кругами: в круге масса, ярко, взять можно; вне — без массы, тускло, со скоростью света (урок 244)', () => {
  const g = toEp(1);
  assert.equal(cur(g), 'Задание выполнено');
  assert.equal(g.ev('G.stage.chapOf()'), 7.5);
  assert.equal(g.ev('G.stage.hg.st'), 0, 'лента ещё не прошла');
  assert.equal(g.ev('G.stage.hg.z.length'), 1, 'поле проснулось без бозона рукой — круг у детектора');
  assert.doesNotMatch(g.ev('CHAPTERS[7.5].line + CHAPTERS[8.5].line'), /—|справа|внизу/);
  // вещество — и в круге, и вне его
  g.ev(`(() => { const S = G.stage, c = S.hg.z[0]; for (const k of [-6, -2, 1.5, 7, 9]) for (const an of [false, true]) { const o = S.mk('u', an, c.x + k, c.y + .5, 1, 5); o.born = 1; } })()`);
  let i1 = 0, o1 = 0;
  for (let i = 0; i < 40; i++) {
    g.step(10);
    for (const o of mass(g)) {
      if (o.in) { i1++; assert.ok(!o.fz && !o.calm && o.v < 1.2 && o.grab && !o.bg, 'в круге — масса ' + JSON.stringify(o)); }
      else { o1++; assert.ok(o.fz && o.calm && Math.abs(o.v - 1.2) < 1e-6 && !o.grab && o.bg, 'вне круга — без массы ' + JSON.stringify(o)); }
    }
  }
  assert.ok(i1 > 30 && o1 > 30, `видели оба: ${i1}, ${o1}`);
  const r0 = g.ev('G.stage.hg.z[0].r'); g.step(600);
  assert.ok(Math.abs(g.ev('G.stage.hg.z[0].r') - r0 - 10 * g.ev('HG_V')) < 1e-6, 'до вызова круг растёт медленно, HG_V');
  startFin(g, 7.5);
  assert.equal(g.ev('G.stage.hg.st'), 1);
  assert.equal(cur(g), 'Хиггс');
  assert.match(hud(g), /^0 с · поле \d+ % · бозонов 0$/, 'часы с нуля (урок 248)');
});

test('«Хиггс»: на вызове света в HGX_PH раз меньше числом, глюонов столько же; после вызова свет прежний (автор 07.12, урок 287)', () => {
  const g = toEp(1); g.ev('G.stage.rs.g = 1; G.stage.unlockGluons()'); // в игре к «Хиггсу» глюоны давно во Вселенной
  const cnt = () => JSON.parse(g.ev(`(() => { const c = { ph: 0, g: 0 }; for (const o of G.stage.p) if (!o.dead && !(o.fade >= 0) && o.sp in c) c[o.sp]++; return JSON.stringify(c); })()`));
  const avg = () => { let ph = 0, gl = 0; for (let i = 0; i < 30; i++) { g.step(60); const c = cnt(); ph += c.ph; gl += c.g; } return { ph: ph / 30, g: gl / 30 }; };
  g.step(60 * 20); const a = avg();
  startFin(g, 7.5); assert.equal(g.ev('G.stage.hg.st'), 1);
  assert.ok(Math.abs(g.ev('G.stage.phSh()') * g.ev('HGX_PH') - 5 / 6) < 1e-9);
  g.ev('G.stage.hg.v = 0'); g.step(60 * 20); const b = avg();
  assert.ok(b.ph < a.ph / 2.2, `света было ${a.ph.toFixed(1)}, на вызове ${b.ph.toFixed(1)}`);
  assert.ok(b.ph >= 3, `немного света на ⚡ есть: ${b.ph.toFixed(1)}`);
  assert.ok(b.g > a.g * .7, `глюонов было ${a.g.toFixed(1)}, на вызове ${b.g.toFixed(1)}`);
  g.ev('G.stage.endHg()'); assert.equal(g.ev('G.stage.phOver()'), -Infinity, 'после вызова свет не режется');
});

test('«Хиггс» без закона глюонов: весь запас квантов — свет, на вызове его тоже в HGX_PH раз меньше (урок 287)', () => {
  const g = toEp(1); assert.equal(g.ev('G.stage.gOn'), false);
  const ph = () => g.ev(`G.stage.p.filter(o => !o.dead && !(o.fade >= 0) && o.sp === 'ph').length`);
  g.step(60 * 20); const a = ph();
  startFin(g, 7.5); g.ev('G.stage.hg.v = 0'); g.step(60 * 30); const b = ph();
  assert.ok(b < a / 2.2 && b >= 3, `света было ${a}, на вызове ${b}`);
});

test('«Хиггс»: вне поля поле детектора не берёт и говорит почему; бозон рукой там, где поля нет, — новый круг; в поле — не нужен', () => {
  const g = toEp(1); startFin(g, 7.5); g.ev('Spot.clear()');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage, c = S.hg.z[0], out = []; S.p.length = 0;
    P.x = c.x + c.r + 6; P.y = c.y; const o = S.mk('e', false, P.x, P.y, 0, 1); o.born = 1; S.hgRule(); out.push(!!o.fzF);
    const f = { cap: [], q: 0, E: 0, lv: 0, ang: 0, t: 0 }; out.push(S.pickNext(f) === null); S.focus = f; S.tickFocus(1 / 60);
    out.push(S.floats.some(x => /без массы, поймать нельзя/.test(x.txt))); S.focus = null;
    const n = S.hg.z.length; S.hgAdd(P.x, P.y); out.push(S.hg.z.length - n, S.hg.n, S.hgIn(P.x, P.y));
    S.hgAdd(c.x, c.y); out.push(S.hg.z.length - n, S.hg.n, S.floats.some(x => /здесь поле уже есть/.test(x.txt)));
    return JSON.stringify(out); })()`));
  assert.deepEqual(r, [true, true, true, 1, 1, true, 1, 2, true]);
});

test('«Хиггс»: часы с нуля; без бозонов поле не растёт, в HGX_LIM — «Время вышло» без рекорда и ✦; бозоны там, где поля нет, закрывают кадр, рекорд — секунды; после — масса везде (уроки 248, 324)', () => {
  const run = boson => {
    const g = toEp(1); startFin(g, 7.5); g.ev('Spot.clear()');
    g.ev('globalThis.kn0 = G.stage.kn; globalThis.cov0 = G.stage.hg.cov');
    for (let i = 0; i < 60 * 130 && g.ev('G.stage.hg.st') === 1; i += 60) {
      if (boson && i % 600 === 0) g.ev(`(() => { const S = G.stage; if (S.hg.gap) S.hgAdd(S.hg.gap.x, S.hg.gap.y); })()`);
      g.step(60);
    }
    return g;
  };
  const a = run(false); a.step(2);
  assert.equal(a.ev('G.stage.hg.st'), 2);
  assert.ok(Math.abs(a.ev('G.stage.hg.t') - a.ev('HGX_LIM')) < 1.5, `без бозонов — до срока: ${a.ev('G.stage.hg.t')}`);
  assert.equal(a.ev('G.stage.hg.n'), 0); assert.ok(!a.ev(`LB.best('higgs.t')`), 'рекорда нет');
  assert.match(a.ev(`document.getElementById('cinein').innerHTML + Cine.q.map(c => c.html).join('')`), /Время вышло/);
  assert.ok(a.ev('G.stage.epDone'), 'эпоха 2 сделана: вызов — последний шаг');
  const b = run(true);
  assert.equal(b.ev('G.stage.hg.st'), 2);
  const s = b.ev(`LB.best('higgs.t').s`);
  assert.ok(s <= b.ev('HGX_T'), `бозоны закрыли кадр: ${s} с`);
  assert.match(b.ev(`document.getElementById('cinein').innerHTML + Cine.q.map(c => c.html).join('')`), /твой первый рекорд Хиггса/);
  assert.equal(b.ev(`LB.add('higgs.t', { n: 'x', s: 99, t: null, d: 0 }, true).place`), 1, 'меньше — лучше: 99 с ниже в таблице');
  assert.ok(b.ev('G.stage.hg.n') >= 3);
  assert.ok(b.ev('G.stage.p.every(o => !o.fzF)'), 'после вызова массы нет только у света');
  assert.equal(b.ev('G.stage.hgLive()'), false);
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

test('распад в руке (урок 316): тяжёлая в поле распалась — засчитано без снимка, u в запас, осколок летит DH_NOG с', () => {
  const g = toEp(2);
  const o = JSON.parse(g.ev(`(() => { const S = G.stage; S.p = []; S.tracks = []; S.decSeen.clear(); S.udRes = [];
    const s = S.mk('s', false, P.x, P.y, 0, 1); s.cap = true; s.dk = 1; S.focus = { cap: [s], q: 0, E: 0, lv: 0, ang: 0, t: 0 };
    const kn = S.kn; S.decay(s); const tr = S.tracks[S.tracks.length - 1];
    return JSON.stringify({ dec: [...S.decSeen], rec: tr.rec, dep: tr.dep, ud: S.udRes, dkn: S.kn - kn, kids: S.p.filter(q => !q.dead).map(q => [q.sp, q.dk0, q.nog > S.t]) }); })()`));
  assert.deepEqual(o.dec, ['s'], 'распад засчитан сам');
  assert.equal(o.rec, true); assert.equal(o.dep, 1);
  assert.deepEqual(o.ud, ['u'], 's → u: лёгкий кварк лёг в запас к «Аннигиляции»');
  assert.ok(o.dkn >= 5, 'первый распад вида +5 ✦');
  assert.ok(o.kids.length && o.kids.every(([, k, nog]) => k === 2 && nog), 'осколки — звено 2, пока летят, полю не даются');
});

test('распад в руке: поле берёт тяжёлую, а не свет; держит одну; осколок пойман за DH_CHAIN с — следующее звено', () => {
  const g = toEp(2);
  const o = JSON.parse(g.ev(`(() => { const S = G.stage; S.p = []; S.tracks = [];
    const ph = S.mk('ph', false, P.x + .1, P.y, 0, 1); ph.born = 1; const t = S.mk('t', false, P.x + .8, P.y, 0, 1); t.born = 1;
    const f = { cap: [], q: 0, E: 0, lv: 0, ang: 0, t: 0 }; const first = S.pickNext(f).sp;
    t.cap = true; t.dk = 1; f.cap = [t]; const one = S.pickNext(f); const b0 = S.mk('b', false, P.x, P.y, 0, 1); b0.born = 1; const one2 = S.pickNext(f);
    b0.dead = true; ph.dead = true; S.focus = f; S.decay(t); f.cap = f.cap.filter(q => !q.dead);
    const b = S.p.find(q => q.sp === 'b' && !q.dead); b.x = P.x; b.y = P.y; const early = S.pickNext(f);
    S.t = b.nog + .01; S.tickFocus(1 / 60);
    return JSON.stringify({ first, one: one && one.sp, one2: one2 && one2.sp, early: early && early.sp, got: f.cap.map(q => q.sp), dk: b.dk }); })()`));
  assert.equal(o.first, 't', 'тяжёлая в круге важнее фотона');
  assert.equal(o.one, null); assert.equal(o.one2, null, 'тяжёлая в поле — вторую не берёт: ждём распада');
  assert.equal(o.early, null, 'осколок ещё летит');
  assert.deepEqual(o.got, ['b']); assert.equal(o.dk, 2, 'пойман вовремя — звено 2');
});

test('«Каскад» на распаде в руке: звено ×k, снимок вершины не в счёт; итог и рекорд', () => {
  const g = toEp(2); startFin(g, 8.5); g.ev('Spot.clear()');
  const o = JSON.parse(g.ev(`(() => { const S = G.stage; S.p = []; S.tracks = []; S.cs.cd = 99; S.en = E_CAP;
    const t = S.mk('t', false, P.x, P.y, 0, 10); t.cap = true; t.dk = 1; S.focus = { cap: [t], q: 0, E: 0, lv: 0, ang: 0, t: 0 }; S.decay(t);
    const n1 = S.cs.n; const b = S.p.find(q => q.sp === 'b'); const slow = b.p <= S.meff(b) * .8 + .02;
    b.cap = true; b.dk = 2; S.focus.cap = [b]; S.decay(b);
    const n2 = S.cs.n, k = S.cs.k, v = S.cs.v;
    const c = S.p.find(q => q.sp === 'c' && !q.dead); c.x = P.x; c.y = P.y; S.decay(c); S.shotCd = 0; S.snapshot();
    return JSON.stringify({ n1, slow, n2, k, v, v3: S.cs.v }); })()`));
  assert.equal(o.n1, 1, 'первое звено: +1 ✦');
  assert.ok(o.slow, 'осколок цепочки медленнее');
  assert.equal(o.n2, 3, 'второе звено: ×2'); assert.equal(o.k, 2); assert.equal(o.v, 2);
  assert.equal(o.v3, 2, 'распад вне поля и снимок его вершины в «Каскад» не идут');
  g.ev('G.stage.cs.t = CS_T'); g.step(2);
  assert.equal(g.ev('G.stage.cs.st'), 2);
  assert.equal(g.ev(`LB.best('cascade').s`), 3);
  assert.ok(g.ev('G.stage.epDone'), 'эпоха 3 сделана');
});

