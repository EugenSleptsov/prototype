// Финалы глав «Частиц» (урок 97): у главы 1 «Свет» вызова нет («Ливень» убран, урок 325),
// глава 2 «Удары» — «Ложным вакуумом» (лептоны бьют по массе: e 1, μ 3, τ 5; удар в полную силу — после него),
// глава 3 — «Белым» (урок 98), глава 4 «Масса» — «Хиггсом» (урок 244), глава 4 «Распады» — «Каскадом» (урок 330: tests/cracks.test.mjs)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const cur = g => g.ev('(G.stage.steps().find(s => !s.d) || {}).t');
const exText = g => g.ev(`[...Cine.q.map(x => x.html), document.getElementById('cinein').innerHTML].join(' ')`); // итог проверки — экраном (урок 193)
const hud = g => g.ev(`(() => { const H = G.stage.exHud(); return H ? (H.left != null ? Math.ceil(H.left) + ' с · ' : '') + H.marks.map(m => m.ic + ' ' + (m.n ?? Math.floor((m.k || 0) * 100) + ' %')).join(' · ') : ''; })()`);

test('глава 1 «Свет»: вызова нет, после источника сразу глава 2 (урок 325)', () => {
  const g = loadGame({ seed: 5 });
  g.ev(PREP.start); g.ev(PREP.pump());
  g.ev(`(() => { const S = G.stage; S.kn += 500; S.chap = 4; const ph = () => S.shopItems().findIndex(it => it.r && it.r.k === 'ph');
    S.buy(ph()); PH_CLS.forEach((_, c) => S.measure(c)); S.buy(ph()); S.hzCaught = HZ_CATCH; S.joinOk = true; S.lawCaught = LAW_CATCH; })()`);
  g.step(2);
  assert.equal(g.ev('CHAPTERS[4.5]'), undefined); assert.equal(g.ev('G.stage.chapOf()'), 5);
  g.step(60); g.ev('Cine.clear(); Spot.clear()'); g.step(1);
  assert.equal(cur(g), 'Столкнуть два фотона'); assert.equal(g.ev('G.stage.fieldOn()'), true);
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
  assert.match(g.ev('G.stage.steps().find(s => !s.d).h'), /Через \d+ с можно и без неё/);
  assert.equal(g.ev('G.stage.steps().find(s => !s.d).rx.k'), 2, 'тау есть — пульсирует вторая ступень');
  const T = g.ev('STRONG_T'); assert.ok(T >= 30 && T <= 40);
  g.ev('G.stage.t += STRONG_T - 1'); assert.equal(cur(g), 'Исследовать удары посильнее');
  g.ev('G.stage.t += 1.5'); assert.equal(cur(g), 'Задание выполнено');
});

// света нет: пузырь им лечится и подрастает (урок 329), а здесь меряем урон и рост
const dark = g => g.ev(`G.stage.populate = () => {}; G.stage.p = G.stage.p.filter(o => o.sp !== 'ph'); G.stage.wall.hp = WALL_HP`);
const toFv = g => { g.ev(`Codex.see('ta')`); g.ev('G.stage.chap = 5.7; Cine.clear(); Spot.clear()'); };

test('«Ложный вакуум» (урок 247): пузырь вздувается после кнопки вызова и растёт к детектору; лептон у края летит в него; урон e 1, μ 3, τ 5; удар его съёживает', () => {
  const g = toWall(); g.ev(`Codex.see('ta')`);
  g.step(2); assert.equal(g.ev('G.stage.wall.st'), 0, 'лента главы ещё не прошла');
  assert.match(g.ev('CHAPTERS[5.7].n'), /^Ложный вакуум$/);
  assert.doesNotMatch(g.ev('CHAPTERS[5.7].line + CHAPTERS[6].line'), /—|справа|внизу|арьер/);
  g.ev('G.stage.chap = 5.7; Cine.clear(); Spot.clear()'); g.step(1);
  assert.equal(g.ev('G.stage.wall.st'), .5);
  assert.equal(g.ev('onScreen(...W2S(G.stage.wall.x, G.stage.wall.y), 0)'), true, 'пузырь в кадре');
  assert.ok(Math.abs(g.ev('Math.hypot(P.x - G.stage.wall.x, P.y - G.stage.wall.y)') - g.ev('FV_D')) < .01, 'на FV_D от детектора');
  g.step(100); assert.equal(g.ev('G.stage.wall.st'), 1, 'вырос: пузырь живой');
  assert.equal(cur(g), 'Разрушить пузырь'); dark(g);
  const r0 = g.ev('G.stage.wall.r'); g.step(120);
  const gr = g.ev('G.stage.wall.r') - r0; assert.ok(gr >= 2 * (g.ev('FV_V') + g.ev('FV_GR') * r0) - 1e-6 && gr < 2 * g.ev('FV_V') * 1.3, `растёт: ${gr}`);
  g.ev('G.stage.wall.idle = 0');
  for (const [sp, dmg] of [['e', 1], ['mu', 3], ['ta', 5]]) {
    const before = g.ev('G.stage.wall.hp');
    shoot(g, sp);
    let rb = 0; for (let k = 0; k < 60 * 6 && g.ev(`G.stage.wall.hits.${sp}`) === 0; k++) { rb = g.ev('G.stage.wall.r'); g.step(1); }
    assert.equal(g.ev(`G.stage.wall.hits.${sp}`), 1, `${sp} повернул в пузырь и ударил`);
    assert.ok(g.ev('G.T - G.stage.wall.hitT') < 7 && g.ev('G.stage.wall.idle') < 7, 'удар: вспышка пузыря и подсказка не нужна (урок 126)');
    assert.equal(before - g.ev('G.stage.wall.hp'), dmg, `${sp}: урон ${dmg}`);
    assert.ok(rb - g.ev('G.stage.wall.r') > Math.min(dmg * g.ev('FV_PUSH'), rb - g.ev('FV_R0') * .6) * .9, `${sp}: пузырь съёжился`); // меньше .6·FV_R0 не бывает
  }
  assert.equal(g.ev('typeof FV_RMAX'), 'undefined', 'предела роста нет (урок 340)');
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

test('«Ложный вакуум»: лопнул — +15 ✦, удар в полную силу, дальше «Глюоны» без паузы (урок 340); ушёл из кадра — пузырь растёт там же, к нему ведёт стрелка', () => {
  const g = toWall(); toFv(g); g.step(1); g.ev('Spot.clear()');
  g.step(60 * 8); const big = g.ev('G.stage.wall.r'); assert.ok(big > g.ev('FV_R0'));
  g.ev('P.x += 20; cam.x += 20; P.vx = P.vy = 0'); g.step(60 * 3); // 20: полкарты тора — пузырь вне кадра
  assert.ok(g.ev('G.stage.wall.r') > big, 'за кадром растёт так же'); g.ev('P.x -= 20; cam.x -= 20; P.vx = P.vy = 0'); g.step(1);
  g.ev(`Codex.see('ph'); Cine.clear(); Cine.tick(99); Spot.clear(); G.stage.wall.hp = 5`); const kn = g.ev('G.stage.kn');
  shoot(g, 'ta');
  for (let k = 0; k < 60 * 6 && g.ev('G.stage.wall.st') === 1; k++) g.step(1);
  assert.equal(g.ev('G.stage.wall.st'), 2);
  assert.ok(g.ev('G.stage.kn') - kn >= 15);
  assert.equal(g.ev('G.stage.lvTop()'), 4);
  assert.equal(cur(g), 'Исследовать максимальный удар');
  assert.equal(g.ev('G.stage.chapOf()'), 6);
  // паузы «Предел» нет: итог говорит, что открылось, и мир идёт дальше
  let html = ''; for (let k = 0; k < 60 * 12; k++) { g.play(1); assert.equal(g.ev('Cine.stop'), false, 'без паузы'); if (g.ev('Cine.on')) html += g.ev(`document.getElementById('cinein').innerHTML`); g.ev('Spot.clear()'); }
  assert.match(html, /пузырь лопнул[\s\S]*теперь удар набирает до ⚡⚡⚡⚡/);
  assert.equal(g.ev('G.stage.chap'), 6);
});

test('«Ложный вакуум» (урок 338): ⚡, отнятая у детектора, для пузыря — съеденный фотон: +бусина и растёт; нечего отнять или пузырь полон — ничего', () => {
  const g = toWall(); toFv(g); g.step(100); g.ev('Spot.clear()'); dark(g);
  const bite = (en, hp) => JSON.parse(g.ev(`(() => { const S = G.stage, W = S.wall; S.p = []; S.en = ${en}; W.hp = ${hp}; W.r = 2; W.cd = 0; W.healT = -9; P.x = W.x + .3; P.y = W.y; P.vx = P.vy = 0; S.fvTouch(1 / 60); return JSON.stringify([S.en, W.hp, W.r, W.healT === G.T]); })()`));
  const ph = JSON.parse(g.ev(`(() => { const S = G.stage, W = S.wall; W.hp = 10; W.r = 2; S.wallFeed(W.x, W.y, 1); return JSON.stringify([W.hp, W.r]); })()`));
  const b = bite(5, 10); assert.deepEqual(b, [5 - g.ev('FV_DRAIN'), 10 + g.ev('FV_DRAIN * WALL_HEAL'), ph[1], true], 'как фотон: и здоровье, и рост, и вспышка'); assert.equal(b[1], ph[0]);
  assert.deepEqual(bite(0, 10), [0, 10, 2, false], 'шкала пуста — пузырю ничего');
  const M = g.ev('WALL_MAX'); assert.deepEqual(bite(5, M), [5 - g.ev('FV_DRAIN'), M, 2, false], 'полон — не лечится и не растёт'); g.ev('render()');
});

test('«Ложный вакуум» (урок 329): пузырь ест свет и лечится — +WALL_HEAL за фотон, не больше WALL_MAX; без света одними электронами лопнуть можно', () => {
  const g = toWall(); toFv(g); g.step(100); g.ev('Spot.clear()'); dark(g);
  const eat = n => { for (let k = 0; k < n; k++) { g.ev(`(() => { const S = G.stage, W = S.wall; S.p = []; W.cd = 1e9; W.healT = -9; P.x = W.x - W.r - 4; P.y = W.y; const o = S.mk('ph', false, W.x + .1, W.y, 0, 2); o.born = 1; })()`); g.step(2); } };
  eat(2); assert.equal(g.ev('G.stage.wall.hp'), g.ev('WALL_HP + 2 * WALL_HEAL'), 'два фотона — здоровья больше');
  eat(20); assert.equal(g.ev('G.stage.wall.hp'), g.ev('WALL_MAX'), 'потолок');
  // тянет свет к себе: фотон, летящий мимо, поворачивает к пузырю
  const d = JSON.parse(g.ev(`(() => { const S = G.stage, W = S.wall; S.p = []; const o = S.mk('ph', false, W.x + W.r + 1.5, W.y, Math.PI / 2, 2); o.born = 1; for (let i = 0; i < 40; i++) update(1 / 60); return JSON.stringify([o.dead || o.fade >= 0, Math.hypot(o.x - W.x, o.y - W.y) - W.r]); })()`));
  assert.ok(d[0] || d[1] < 1.5, `фотон ближе к краю: ${d}`);
  g.ev('G.stage.wall.hp = WALL_HP'); let n = 0;
  for (; n < 60 && g.ev('G.stage.wall.st') === 1; n++) {
    g.ev(`(() => { const S = G.stage, W = S.wall; S.p = S.p.filter(o => o.sp !== 'ph'); S.populate = () => {}; const o = S.mk('e', false, W.x + W.r + .1, W.y, Math.PI, 1); o.born = 1; o.own = true; P.x = W.x - W.r - 3; P.y = W.y; })()`);
    for (let k = 0; k < 20; k++) { g.ev(`G.stage.p = G.stage.p.filter(o => o.sp !== 'ph')`); g.step(1); }
    g.ev('Spot.clear()');
  }
  assert.equal(g.ev('G.stage.wall.st'), 2, `лопнул за ${n} электронов`);
  assert.equal(n, g.ev('WALL_HP'));
});

test('пять глав: части эпохи 1 на экране — главы 1–3, «Предел» — начало «Массы» (урок 315)', () => {
  const g = loadGame();
  assert.equal(g.ev('[2, 3, 4, 4.5, 5, 5.5, 5.7, 6, 7, 7.5, 8, 8.5, 9, 9.5].map(chOf).join()'), '1,1,1,1,2,2,2,3,3,3,4,4,5,5');
  assert.equal(g.ev('CH_N'), 5);
});







// ---------- эпоха 2: «Хиггс» (урок 244) ----------
// эпоха ep, все шаги до финала сделаны

const toEp = ep => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump(.9)); g.ev(PREP.light);
  g.ev(`(() => { ['ph', 'e', 'u', 'd', 'g', 'H', 'W', 'Z', 'c', 's', 'b', 't', 'mu', 'ta'].forEach(k => Codex.see(k)); const S = G.stage;
    S.startEpoch(${ep}); S.higT = 99; S.hig = 1; S.learn.pair2 = true; S.T = EPOCHS[${ep}].startT; S.epT = 9; Cine.clear(); Spot.clear(); Beat.clear(); })()`);
  g.step(1);
  return g;
};
const startFin = (g, ch) => { g.ev(`G.stage.chap = ${ch}; Cine.clear(); Spot.clear(); Exam.accept()`); g.step(1); }; // кнопка вызова нажата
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
  assert.match(hud(g), /^120 с · H \d+ %$/, 'время до HGX_LIM и доля поля (урок 329)');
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

test('«Хиггс»: часы с нуля; без бозонов поле не растёт, в HGX_LIM — «Вызов не пройден», без рекорда и ✦; бозоны там, где поля нет, закрывают кадр, рекорд — секунды; после — масса везде (уроки 248, 324)', () => {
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
  assert.match(a.ev(`document.getElementById('cinein').innerHTML + Cine.q.map(c => c.html).join('')`), /Вызов не пройден/); assert.ok(a.ev(`Exam.lost(G.stage, 'higgs.t')`));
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

test('урок 340: пузырь закрыл Вселенную — экран «Вселенная погибла», мир стоит; «Ещё раз» — тот же вызов с полной шкалой, и пузырь растёт чуть медленнее', () => {
  const g = toWall(); toFv(g); g.step(100); g.ev('Spot.clear()'); dark(g);
  const v = () => { g.ev('P.x = G.stage.wall.x + 12; P.y = G.stage.wall.y; P.vx = P.vy = 0; G.stage.p = []; G.stage.wall.r = 5'); const a = g.ev('G.stage.wall.r'); g.step(1); return g.ev('G.stage.wall.r') - a; };
  const v0 = v();
  g.ev('G.stage.wall.r = G.stage.fvAll() * FV_WARN + .1'); g.step(2);
  assert.ok(g.ev(`G.stage.capts.some(c => /Пузырь заполняет Вселенную/.test(c.txt))`), 'предупреждение');
  g.ev('G.stage.wall.r = G.stage.fvAll() - .001; G.stage.en = 2'); g.step(3);
  assert.equal(g.ev('G.stage.wall.st'), 3); assert.equal(g.ev('Lose.on'), false, 'сперва видно, как он сходится');
  g.step(Math.ceil(60 * g.ev('FV_END')) + 2); assert.equal(g.ev('Lose.on'), true);
  const t = g.ev('G.stage.t'); g.play(120); assert.equal(g.ev('G.stage.t'), t, 'мир стоит');
  g.ev('Lose.retry()'); assert.equal(g.ev('Lose.on'), false); assert.equal(g.ev('G.stage.en'), g.ev('E_CAP'));
  assert.equal(g.ev('G.stage.wall.st'), .5); assert.equal(g.ev('G.stage.wall.r'), g.ev('FV_R0')); assert.equal(g.ev('G.stage.wall.hp'), g.ev('WALL_HP'));
  g.step(100); assert.equal(g.ev('G.stage.wall.st'), 1); assert.equal(g.ev('G.stage.chap'), 5.7, 'та же часть, а не начало уровня');
  assert.ok(Math.abs(v() / v0 - g.ev('FV_EASE')) < .02, 'медленнее в FV_EASE');
  assert.equal(g.ev('G.ended'), false);
});

test('урок 340: частица, рождённая ударом у пузыря, попадает в него всегда — куда бы ни летела и сколько бы ни жила', () => {
  for (const lv of [1, 2, 3]) {
    const g = toWall(); toFv(g); g.step(100); g.ev('Spot.clear()'); dark(g);
    g.ev('G.stage.wall.ease = 0; G.stage.wall.cd = 1e9'); // не растёт и не толкает: меряем только полёт
    for (let k = 0; k < 6; k++) {
      // круг детектора едва достаёт до пунктира, пузырь каждый раз с другой стороны
      g.ev(`(() => { const S = G.stage, W = S.wall, a = ${k} * TAU / 6, D = W.r + WALL_PULL + S.hr() - .2; W.hp = WALL_HP; P.x = W.x + Math.cos(a) * D; P.y = W.y + Math.sin(a) * D; P.vx = P.vy = 0; cam.x = P.x; cam.y = P.y; S.p = []; })()`);
      const sum = () => g.ev('Object.values(G.stage.wall.hits).reduce((a, b) => a + b)'), h0 = sum(), r = g.ev(`__hit('ph', 'ph', ${lv})`);
      assert.equal(r.lv, lv);
      for (let i = 0; i < 60 * 8 && sum() === h0; i++) g.step(1);
      assert.equal(sum(), h0 + 1, `ступень ${lv}, сторона ${k}: попала`);
    }
  }
});
