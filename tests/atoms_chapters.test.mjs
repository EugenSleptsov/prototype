// «Атомы» в трёх главах с проверками (автор 04.12: «Звезды, атомы, молекулы, органика и мир рнк заметно проседают
// по наполнению и разнообразию механик по сравнению с Частицы, Адроны, Ядра»; REVIEW_LEVELS_4_8 А1, А2, А3, А5): общий поток
// проверки core.js Exam — свободная игра, экран «Проверка», отсчёт, плашка, экран «Проверка пройдена» с рекордом;
// волны УФ — только на вызове «Волна» (урок 323); финал — ударная волна сверхновой.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toAtoms(seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'atoms') g.ev('advance(); G.trans = 99');
  g.ev('Cine.clear(); Spot.clear()');
  return g;
}
// паузы закрываются, как закрыл бы игрок; плашка вызова — кнопкой «Принять вызов» (урок 325)
const SKIP = 'if (Cine.on) { Cine.t = 9; Cine.skip(); } if (Spot.on) { Spot.t = 9; Spot.skip(); } if (Exam.asking) Exam.accept();';
// секунды игры через tick: ленты и стоп-кадры закрываются, как закрыл бы игрок
const run = (g, s) => { for (let i = 0; i < s; i++) { g.ev(SKIP); g.play(60); } };
// играть до ленты (стоп-кадры закрывая), вернуть её html
const untilCine = (g, secs) => { for (let i = 0; i < secs * 4; i++) { if (g.ev('Cine.on')) return g.ev(`document.getElementById('cinein').innerHTML`); g.ev('if (Spot.on) { Spot.t = 9; Spot.skip(); }'); g.play(15); } return ''; };
// играть до плашки вызова, вернуть её html; мир при этом идёт, вызов — нет
const untilAsk = (g, secs) => { for (let i = 0; i < secs * 4; i++) { if (g.ev('Exam.asking')) return g.ev(`document.getElementById('chal').innerHTML`); g.ev('if (Cine.on) { Cine.t = 9; Cine.skip(); } if (Spot.on) { Spot.t = 9; Spot.skip(); }'); g.play(15); } return ''; };
const cur = g => g.ev('(G.stage.steps().find(s => !s.d) || {}).t');
// глава 1 сделана руками теста: улов, горсть, закон, H и He в счёте
const CH1 = `(() => { const S = G.stage; S.st.scoop = 1; S.caps.hand = 1; S.rs.rec = 1; S.dressed[1] = S.need[1]; S.dressed[2] = S.need[2]; })()`;
const CH2 = `(() => { const S = G.stage; for (const Z of AT_HV) S.dressed[Z] = S.need[Z]; })()`;
const CH3 = `(() => { G.stage.res3 = AT_RES; })()`;
// одеть рукой новый ион Z рядом с лукошком
const HAND = (Z, name = '__n') => `(() => { const S = G.stage, o = globalThis.${name} = S.ion(${Z}, P.x + 1, P.y, 1); o.vx = o.vy = 0; S.ions.push(o); for (let i = 0; i < ${Z}; i++) S.seat(o, 'hand'); })()`;
// сеть у лукошка: n электронов рядом, зажать на сек, отпустить
const NET = n => `(() => { const S = G.stage; ${SKIP} for (let i = 0; i < ${n}; i++) S.el.push({ x: P.x + .4 + i * .05, y: P.y + .3, vx: 0, vy: 0, k: 0, slow: 0, brk: 0, by: null, age: 1 });
  mouse.down = true; for (let i = 0; i < 50; i++) { ${SKIP} tick(1 / 60); } mouse.down = false; for (let i = 0; i < 3; i++) { ${SKIP} tick(1 / 60); } })()`;

test('атомы: глава 1 — лента главы, «Задание выполнено», плашка «Улов» с кнопкой, сеть подряд с комбо, пустая — с начала, итог с рекордом, глава 2', () => {
  const g = toAtoms();
  run(g, 3);
  assert.equal(g.ev('G.stage.chap'), 1);
  g.ev(SKIP); g.ev(CH1); g.play(60);
  assert.match(cur(g), /^Задание выполнено$/);
  assert.equal(g.ev('G.stage.frozen()'), true, 'часы остывания стоят перед вызовом');
  const ask = untilAsk(g, 20);
  assert.match(ask, /Улов/); assert.match(ask, /Принять вызов/);
  g.play(60 * 5); assert.equal(g.ev('G.stage.exRun'), null, 'без кнопки вызов не начинается'); assert.equal(g.ev('Cine.stop'), false, 'и паузы нет');
  g.ev('Exam.accept()'); for (let i = 0; i < 6 && !g.ev('!!G.stage.exRun'); i++) { g.ev(SKIP); g.play(20); }
  assert.equal(g.ev('G.stage.exRun && G.stage.exRun.k'), 'ul', 'нажал — вызов идёт сразу');
  assert.ok(g.ev('G.stage.clouds.some(c => c.res >= A_UL_RES - 20 && inView(c.x, c.y, 0))'), 'облако с запасом рядом');
  g.ev('G.stage.el = G.stage.el.filter(e => Math.hypot(e.x - P.x, e.y - P.y) > 8); G.stage.clouds = []; G.stage.vort = []');
  for (let i = 0; i < 6; i++) { g.ev('G.stage.bk.n = 0'); g.ev(NET(6)); } // золотые сети: по 6 электронов
  const R = g.ev('JSON.stringify(G.stage.exRun)');
  assert.equal(g.ev('G.stage.exRun.n'), 6, R);
  assert.ok(g.ev('G.stage.exRun.m') >= 30, R);
  assert.ok(g.ev('G.stage.exRun.s') > g.ev('G.stage.exRun.m'), `третья подряд — за два: ${R}`);
  g.ev('G.stage.el = []'); g.ev(NET(0));
  assert.equal(g.ev('G.stage.exRun.c'), 0, 'пустая сеть — комбо с начала');
  const s = g.ev('G.stage.exRun.s'), kn0 = g.ev('G.stage.kn');
  const done = untilCine(g, 35);
  assert.match(done, /Вызов пройден/); assert.match(done, /твой первый рекорд/);
  assert.equal(g.ev('G.stage.exRes.ul'), s);
  assert.ok(g.ev('G.stage.kn') - kn0 >= Math.round(s / g.ev('A_UL_PAY')), '✦ = счёт / A_UL_PAY');
  assert.equal(g.ev('LB.best("a.ul").s'), s, 'рекорд в браузере');
  run(g, 14);
  assert.equal(g.ev('G.stage.chap'), 2, 'глава 2 после итога');
});

// дойти до главы n (прошлые главы и их проверки засчитаны)
function toChap(g, n) {
  run(g, 3); g.ev(SKIP);
  g.ev(CH1); g.ev('G.stage.exRes.ul = 0; Spot.gap = 99'); // лента главы ждёт перерыва SPOT_GAP (урок 321) — здесь он прошёл
  if (n >= 3) { g.ev(CH2); g.ev('G.stage.exRes.wv = 0'); }
  run(g, 14);
  assert.equal(g.ev('G.stage.chap'), n);
}

test('атомы: своих волн у глав 2 и 3 нет, они только на вызове (урок 323)', () => {
  const g = toAtoms();
  toChap(g, 2);
  g.ev('globalThis.__w = 0; { const f = G.stage.startWave; G.stage.startWave = function (n) { __w++; return f.call(this, n); }; }');
  run(g, 50); assert.equal(g.ev('__w'), 0, 'глава 2 — без волн');
  assert.doesNotMatch(g.ev('A_CH[2].line + A_CH[3].line'), /волн/, 'лента о волнах не обещает');
  assert.match(g.ev('A_CH[2.5].line'), /волны ультрафиолета[\s\S]*Фиолетовая полоса[\s\S]*раскрой сеть к приходу лучей/, 'что такое волна и чем её гасить — на экране вызова');
  g.ev(CH2); g.ev('G.stage.exRes.wv = 0; Spot.gap = 99');
  run(g, 14); assert.equal(g.ev('G.stage.chap'), 3);
  run(g, 50); assert.equal(g.ev('__w'), 0, 'глава 3 — без волн');
});

test('атомы: «Волна» — волна за волной, очко только за луч, пойманный сетью (урок 324); часы остывания стоят', () => {
  const g = toAtoms();
  toChap(g, 2);
  g.ev('G.stage.clock = A_EARLY + 1; G.stage.neutral = () => .9'); run(g, 1);
  assert.notEqual(g.ev('G.stage.coolAt'), null, 'часы остывания пошли');
  g.ev(CH2); run(g, 1);
  assert.match(cur(g), /^Задание выполнено$/);
  const age = g.ev('G.stage.age()');
  for (let i = 0; i < 40 && !g.ev('G.stage.exRun'); i++) run(g, 1);
  assert.equal(g.ev('G.stage.exRun.k'), 'wv');
  assert.ok(Math.abs(g.ev('G.stage.age()') - age) < .1, 'на свободной игре, экране и отсчёте часы стоят');
  // уцелевшие атомы очков не дают: раньше их считали, и вызов проходил без рук (замер 23.12)
  g.ev(`(() => { const S = G.stage; for (let i = 0; i < 5; i++) { const o = S.ion(6, P.x + 1, P.y + 1, 1); o.ne = 6; o.hN = 6; S.ions.push(o); } })()`);
  for (let i = 0; i < 6 && !g.ev('G.stage.ph.some(p => p.wv && p.hard)'); i++) run(g, 1);
  g.ev('(() => { const S = G.stage, p = S.ph.find(p => p.wv && p.hard); S.cutUV(p); })()');
  assert.equal(g.ev('G.stage.exRun.n'), 1, 'луч волны — очко');
  for (let i = 0; i < 40 && g.ev('G.stage.exRun'); i++) run(g, 1);
  assert.equal(g.ev('G.stage.exRun'), null);
  assert.ok(g.ev('G.stage.exW') >= 4, 'волн за проверку: ' + g.ev('G.stage.exW'));
  assert.equal(g.ev('G.stage.exRes.wv'), 1, 'один пойманный луч, целые атомы не в счёт');
  assert.equal(g.ev('LB.best("a.wv").s'), 1);
});

// REVIEW_NEON_10 Б3: зажатая кнопка раньше держала сеть бесконечно, и «Волну» проходили стоя
test('атомы: сеть закрывается сама через NET_HOLD после полного радиуса, новая — только новым нажатием', () => {
  const g = toAtoms(); run(g, 3); g.ev(SKIP); g.ev('G.stage.vort = []; G.stage.ph = []');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage, T = []; mouse.down = true; let on = 0, shut = 0; for (let i = 0; i < 60 * 8; i++) { ${SKIP} mouse.down = true; tick(1 / 60); if (S.net) on = i; T.push(S.net ? 1 : 0); }
    const again = T.join('').replace(/0+$/, '').replace(/^0+/, ''); const go = n => { for (let i = 0; i < n; i++) { ${SKIP} tick(1 / 60); } }; mouse.down = false; go(20); mouse.down = true; go(20); const re = !!S.net; mouse.down = false; tick(1 / 60);
    return JSON.stringify({ len: again.length / 60, one: !again.includes('0'), re, full: (S.netR() - NET_R0) / NET_GROW }); })()`));
  assert.ok(r.one, 'зажато — сеть была одна: ' + JSON.stringify(r)); assert.ok(Math.abs(r.len - r.full - g.ev('NET_HOLD')) < .1, JSON.stringify(r)); assert.ok(r.re, 'новое нажатие — новая сеть');
});

// REVIEW_NEON_10 Б8: частые мелкие сети давали счёт не хуже честных, а с полным лукошком вызов начинался в тупике
test('атомы: «Улов» — мелкая сеть одно очко и комбо не растит; с полным лукошком рядом стая голого гелия, закон молчит', () => {
  const g = toAtoms(4); run(g, 3); g.ev(SKIP); g.ev(CH1); g.ev('G.stage.bk.n = BK_CAP; Spot.gap = 99');
  for (let i = 0; i < 40 && !g.ev('!!G.stage.exRun'); i++) run(g, 1);
  assert.equal(g.ev('G.stage.exRun.k'), 'ul');
  assert.ok(g.ev('G.stage.ions.filter(i => !i.dead && i.Z === 2 && i.ne === 0 && Math.hypot(i.x - P.x, i.y - P.y) < 14).length') >= g.ev('A_UL_HE') / 2, 'есть куда рассыпать');
  g.ev('G.stage.exRun.s = 0; G.stage.exRun.c = 0');
  g.ev('for (let i = 0; i < 5; i++) G.stage.ulNet(G.stage.exRun, 2, P)'); assert.equal(g.ev('G.stage.exRun.s'), 5, 'пять мелких — пять очков'); assert.equal(g.ev('G.stage.exRun.c'), 0, 'без комбо');
  g.ev('for (let i = 0; i < 3; i++) G.stage.ulNet(G.stage.exRun, A_UL_BIG, P)'); assert.ok(g.ev('G.stage.exRun.s') > 5 + 3 * g.ev('A_UL_BIG'), 'золотые — за каждый электрон и с комбо'); assert.ok(g.ev('G.stage.exRun.c') >= 3);
  assert.match(g.ev('A_CH[1.5].line'), new RegExp('Набралось ' + g.ev('A_UL_BIG')));
});

// REVIEW_NEON_10 Б1: у плашки вызова часы остывания раньше стояли сколько угодно
test('атомы: на непринятой плашке часы остывания стоят EX_HOLD с и идут дальше; остыла — уровень кончается, не висит', () => {
  const g = toAtoms(), CL = SKIP.replace(/ if \(Exam\.asking.*$/, ''), wait = s => { for (let i = 0; i < s; i++) { g.ev(CL); g.play(60); } };
  run(g, 3); g.ev(SKIP); g.ev('G.stage.clock = A_EARLY + 1; G.stage.neutral = () => .9'); run(g, 1); assert.notEqual(g.ev('G.stage.coolAt'), null);
  g.ev(CH1); g.ev('Spot.gap = 99'); for (let i = 0; i < 40 && !g.ev('Exam.asking'); i++) wait(1);
  assert.ok(g.ev('Exam.asking')); const rest = () => g.ev('G.stage.coolLen - (G.stage.age() - G.stage.coolAt)'), r0 = rest();
  wait(10); assert.ok(Math.abs(rest() - r0) < .1, 'стоят'); wait(12); assert.ok(rest() < r0 - 3, 'идут: ' + (r0 - rest()));
  g.ev('G.stage.coolLen = G.stage.age() - G.stage.coolAt + 1'); wait(8);
  assert.equal(g.ev('G.stage.key'), 'molecules', 'остыла — дальше'); assert.ok(!g.ev('Exam.asking'), 'чужая плашка снята');
});

test('атомы: нужного ядра на виду нет — глава 2 ведёт стрелкой к ближайшему (REVIEW_NEON_10 Б11)', () => {
  const g = toAtoms(); toChap(g, 2);
  g.ev(`(() => { const S = G.stage; S.ions = S.ions.filter(i => i.Z !== 16); for (const d of [30, 40]) { const o = S.ion(16, P.x + d, P.y, 0); o.vx = o.vy = 0; S.ions.push(o); } })()`);
  assert.equal(g.ev('G.stage.seekList().filter(i => i.Z === 16).length'), 1); assert.equal(g.ev('G.stage.seekList().find(i => i.Z === 16).x - P.x > 25 && torD(G.stage.seekList().find(i => i.Z === 16).x - P.x) < 35'), true, 'ближайшая');
  g.ev('G.stage.ions.find(i => i.Z === 16).x = P.x + 2'); assert.equal(g.ev('G.stage.seekList().filter(i => i.Z === 16).length'), 0, 'сера на виду — стрелки к ней нет');
});

test('атомы: в «Ударной волне» фосфор и сера стоят у самых фронтов, по разные стороны, и дойдёт он до них раньше всех (REVIEW_NEON_10 Б11)', () => {
  const g = toAtoms();
  for (let k = 0; k < 6; k++) {
    const r = JSON.parse(g.ev(`(() => { const S = G.stage; S.ions = S.ions.filter(i => !i.sh); S.frs = []; S.shStart(); const F = S.frs[0], L = S.ions.filter(i => i.sh).map(i => [i.Z, ((i.x - F.x) * F.ux + (i.y - F.y) * F.uy) / F.D]); S.frs = []; return JSON.stringify(L); })()`));
    const p = r.find(u => u[0] === 15)[1], q = r.find(u => u[0] === 16)[1];
    assert.equal(r.length, g.ev('A_SH_N')); assert.ok(p * q < 0 && Math.abs(p) > .4 && Math.abs(q) > .4, JSON.stringify(r));
  }
});

test('атомы: «Волна» без рук кончается в срок, не пройдена, рекорда нет, уровень идёт дальше (разбор 22.12, урок 320)', () => {
  const g = toAtoms(); toChap(g, 2); g.ev(CH2); run(g, 1);
  for (let i = 0; i < 40 && !g.ev('G.stage.exRun'); i++) run(g, 1);
  assert.equal(g.ev('G.stage.exRun.k'), 'wv');
  g.ev('mouse.down = false; globalThis.HT = []; { const f = Cine.show.bind(Cine); Cine.show = (h, ...a) => { HT.push(h); return f(h, ...a); }; }');
  for (let i = 0; i < 45 && g.ev('G.stage.exRun'); i++) run(g, 1);
  assert.equal(g.ev('G.stage.exRun'), null, 'срок — конец'); assert.equal(g.ev('G.stage.exRes.wv'), 0); assert.ok(g.ev('HT.some(h => /Вызов не пройден/.test(h))')); assert.ok(!g.ev('LB.best("a.wv")'));
  for (let i = 0; i < 40 && g.ev('G.stage.chap') < 3; i++) run(g, 1);
  assert.equal(g.ev('G.stage.chap'), 3);
});

test('атомы: глава «Запас» — тяжёлые сверх цели на выбор: голые ядра обведены, каждый вид есть, шаг считает новые (урок 336)', () => {
  const g = toAtoms(); toChap(g, 3);
  assert.match(cur(g), /^Собрать в запас тяжёлые атомы на выбор$/); assert.equal(g.ev('G.stage.resOn()'), true);
  g.ev('G.stage.ions = G.stage.ions.filter(i => i.Z < 15); G.stage.clock = 99; G.stage.dustAt = {}'); g.step(2);
  assert.ok(g.ev('[15, 16].every(Z => G.stage.ions.some(i => i.Z === Z && i.dust))'), 'чего рядом нет — принесла пыль');
  assert.ok(g.ev('G.stage.huntList().length > 0 && G.stage.huntList().every(i => i.Z > 2)'), 'обведены только тяжёлые');
  g.ev(HAND(6)); assert.equal(g.ev('G.stage.res3'), 1); assert.equal(g.ev('G.stage.resN(6)'), 1);
  // сбитый волной и доодетый снова — запас вернулся, но атом не новый
  g.ev('G.stage.ionize(__n, { vx: 1, vy: 0 })'); assert.equal(g.ev('G.stage.resN(6)'), 0);
  g.ev(`G.stage.seat(__n, 'hand')`); assert.equal(g.ev('G.stage.resN(6)'), 1); assert.equal(g.ev('G.stage.res3'), 1);
  g.ev(HAND(1)); assert.equal(g.ev('G.stage.res3'), 1, 'водород — не тяжёлый');
  g.ev(HAND(8)); g.ev(HAND(7)); g.ev(HAND(15)); assert.equal(g.ev('G.stage.res3'), 4); assert.equal(g.ev('G.stage.resOn()'), false);
  g.ev('Cine.clear(); Spot.clear(); render()'); assert.ok(g.ev('G.stage.laneB') < g.ev('aboveShop() - 50'), 'ряд запаса — над нижним краем, подсказка — над ним');
});

test('атомы → молекулы: лишний атом — ещё CARRY_K.molecules атомов этого вида на столе (урок 336)', () => {
  const n = more => {
    const g = toAtoms(5); g.ev('G.stage.cheat()'); g.ev('for (const i of G.stage.ions) { i.mine = false; i.dn = false; }');
    for (const Z of [6, 6, 8, 15, ...more]) g.ev(HAND(Z));
    g.ev('advance(); G.trans = 99'); g.step(5); assert.equal(g.ev('G.stage.key'), 'molecules');
    return JSON.parse(g.ev('JSON.stringify(G.stage.brought)'));
  };
  const a = n([]), b = n([8, 15]);
  assert.equal(b.O - a.O, 3, JSON.stringify([a, b])); assert.equal(b.P - a.P, 3); assert.equal(b.C, a.C); assert.ok(a.C > 0);
});

test('атомы: нормы вызовов — на плашке, в описании и в шаге одни и те же (урок 336)', () => {
  const g = toAtoms();
  assert.deepEqual(JSON.parse(g.ev(`JSON.stringify([1.5, 2.5, 3.5].map(c => [A_CH[c].k, A_CH[c].need === G.stage.exSpec(A_CH[c].k).need, G.stage.steps0().find(s => s.ch === c).ex === A_CH[c].k, A_CH[c].need > 1]))`)),
    [['ul', true, true, true], ['wv', true, true, true], ['sh', true, true, true]]);
});

test('атомы: финал «Ударная волна» — два фронта сходятся с двух сторон, за ними газ горячий; целый атом до фронта — очков по Z; потом «Молекулы»', () => {
  const g = toAtoms();
  toChap(g, 3);
  g.ev(CH3); run(g, 1);
  assert.match(cur(g), /^Задание выполнено$/);
  for (let i = 0; i < 40 && !g.ev('G.stage.exRun'); i++) run(g, 1);
  assert.equal(g.ev('G.stage.exRun.k'), 'sh');
  assert.equal(g.ev('G.stage.frs.filter(F => !F.ch).length'), 2, 'две черты');
  assert.equal(g.ev('G.stage.frs.filter(F => !F.ch).reduce((a, F) => a + F.ux + F.uy, 0)'), 0, 'навстречу друг другу');
  assert.equal(g.ev('[.5, .3, -.5, .2].every(k => { const S = G.stage, L = torL(S); return S.hotAt(P.x + L * k, P.y) || S.hotAt(P.x, P.y + L * k); })'), true, 'вокруг всё горячее: обойти по карте нельзя');
  assert.equal(g.ev('Spot.had("Ударная волна") || Spot.q.some(s => s.txt === "Ударная волна")'), false, 'о фронте сказал экран вызова: второго кадра нет (урок 321)');
  assert.equal(g.ev('G.stage.ions.filter(i => i.sh && !i.dead).length'), g.ev('A_SH_N'), 'сгусток выброса');
  // ион за фронтом теряет всё сверх ближнего слоя, горсть на него не садится
  g.play(60 * 3);
  g.ev(`(() => { const S = G.stage, F = S.frs.find(F => !F.ch), d = F.pos - .5; const o = globalThis.__h = S.ion(8, F.x + F.ux * d, F.y + F.uy * d, 1); o.ne = 6; o.vx = o.vy = 0; S.ions.push(o); })()`);
  g.ev('G.stage.shTick(G.stage.exRun)');
  assert.equal(g.ev('__h.ne'), 2, 'за фронтом недоодетый теряет всё, кроме ближнего слоя');
  // между фронтами одеть рукой: очков по Z
  g.ev(`(() => { const S = G.stage; const o = globalThis.__c = S.ion(7, P.x + 1, P.y, 1); o.vx = o.vy = 0; S.ions.push(o); for (let i = 0; i < 7; i++) S.seat(o, 'hand'); })()`);
  assert.equal(g.ev('G.stage.exRun.n'), 1);
  assert.equal(g.ev('G.stage.exRun.s'), 7, 'азот — 7 очков');
  assert.equal(g.ev('G.stage.plan(P.x, P.y, 30, 99).some(([i]) => G.stage.hotAt(i.x, i.y))'), false, 'горсть за фронт не садится');
  g.ev(`(() => { const S = G.stage; const o = S.ion(8, P.x + 1, P.y, 1); o.vx = o.vy = 0; S.ions.push(o); for (let i = 0; i < 8; i++) S.seat(o, 'hand');
    const p = S.ion(15, P.x, P.y + 1, 1); p.vx = p.vy = 0; S.ions.push(p); for (let i = 0; i < 15; i++) S.seat(p, 'hand'); })()`);
  assert.ok(g.ev('G.stage.exRun.s') >= g.ev('A_SH_NEED'), 'азот, кислород и фосфор: 7 + 8 + 15');
  const done = untilCine(g, 45);
  assert.match(done, /Вызов пройден/, 'норма A_SH_NEED взята'); assert.match(done, /до фронта/);
  assert.ok(g.ev('G.stage.exRes.sh') >= 30);
  assert.equal(g.ev('G.stage.frs.every(F => F.out !== undefined)'), true, 'черты сошлись и гаснут');
  run(g, 14);
  assert.equal(g.ev('G.stage.key'), 'molecules', 'уровень пройден — «Молекулы»');
});
