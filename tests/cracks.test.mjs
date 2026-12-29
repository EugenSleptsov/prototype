// «Распады» и «Каскад» (автор 26.12, урок 330): тяжёлые частицы заполняют Вселенную, клик раскалывает одну, волна — соседей;
// детектор IV–V (уроки 331, 343); переход к антивеществу и волны, которые растут (урок 332)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const toEp = (ep, seed = 3, see = ['ph', 'e', 'u', 'd', 'g', 'H', 'W', 'Z', 'c', 's', 'b', 't', 'mu', 'ta']) => {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump(.9)); g.ev(PREP.light);
  g.ev(`(() => { ${JSON.stringify(see)}.forEach(k => Codex.see(k)); const S = G.stage;
    S.startEpoch(${ep}); S.higT = 99; S.hig = 1; S.learn.pair2 = true; S.T = EPOCHS[${ep}].startT; S.epT = 9; Cine.clear(); Spot.clear(); Beat.clear(); })()`);
  g.step(1);
  return g;
};
const js = (g, c) => JSON.parse(g.ev(`JSON.stringify(${c})`));
const cur = g => g.ev('(G.stage.steps().find(s => !s.d) || {}).t');
// пустая Вселенная и ряд тяжёлых через d единиц: [вид, анти]
const row = (g, L, d = .8) => g.ev(`(() => { const S = G.stage; S.p = []; S.dk.w = []; S.dk.ch = []; S.dk.cd = 1e9; S.shotCd = 0; S.en = 5; S.focus = null; P.vx = P.vy = 0; mouse.x = G.W / 2; mouse.y = G.H / 2; cam.x = P.x; cam.y = P.y;
  ${JSON.stringify(L)}.forEach(([sp, an], i) => { const o = S.mk(sp, an, P.x + i * ${d}, P.y, 0, .1, i % 3); o.born = 1; o.v = 0; o.cd = 9; }); })()`);

test('«Распады»: тяжёлые частицы заполняют Вселенную и сами не распадаются; глюонов и вихрей на экране нет', () => {
  const g = toEp(2), n = () => g.ev('G.stage.p.filter(o => !o.dead && HEAVY.includes(o.sp) && Math.hypot(o.x - P.x, o.y - P.y) < G.stage.wr()).length');
  g.step(60 * 2); const a = n(); g.step(60 * 10);
  assert.ok(n() > a && n() >= g.ev('DK_N') * .8, `тяжёлых: ${a} → ${n()}`);
  assert.equal(g.ev('G.stage.decSeen.size'), 0, 'без клика ничего не раскололось');
  assert.equal(g.ev('G.stage.czOn()'), false);
  assert.equal(g.ev(`G.stage.p.filter(o => !o.dead && o.sp === 'g').length`), 0);
  assert.equal(cur(g), 'Расколоть тяжёлую частицу');
});

test('клик раскалывает тяжёлую в круге за 1 ⚡: осколки u, d и e⁻ летят в запас, вид засчитан; новый вид открыт', () => {
  const g = toEp(2, 3, ['ph', 'e', 'u', 'd', 'g', 'H']);
  row(g, [['s', false]]);
  const kn = g.ev('G.stage.kn');
  g.ev('G.stage.snapshot()');
  assert.equal(g.ev('G.stage.en'), 4);
  assert.equal(g.ev('G.stage.dk.n'), 1);
  assert.equal(g.ev(`Codex.has('s') && G.stage.decSeen.has('s')`), true);
  assert.ok(g.ev('G.stage.kn') - kn >= 15, '+10 за новое и +5 за первый раскол вида');
  assert.ok(g.ev('G.stage.dk.fly.length') >= 1, 'осколки летят');
  assert.equal(g.ev('G.stage.udRes.length + G.stage.eRes'), 0, 'ещё не долетели');
  g.step(60);
  assert.ok(g.ev(`G.stage.udRes.includes('u') && G.stage.eRes >= 1`), 's → u + e⁻: оба в запасе');
  // пустой клик ничего не тратит и ничего не раскалывает
  row(g, []); g.ev('G.stage.snapshot()');
  assert.equal(g.ev('G.stage.dk.n'), 1); assert.equal(g.ev('G.stage.en'), 5);
  // без ⚡ раскола нет
  row(g, [['s', false]]); g.ev('G.stage.en = 0; G.stage.snapshot()');
  assert.equal(g.ev('G.stage.dk.n'), 1);
});

test('волна раскола идёт по соседям: шесть частиц тесно — цепочка из шести; редко — только одна', () => {
  const g = toEp(2), six = Array.from({ length: 6 }, () => ['mu', false]);
  row(g, six, .8); g.ev('G.stage.snapshot()'); g.step(60 * 5);
  assert.equal(g.ev('G.stage.dk.best'), 6);
  assert.match(cur(g), /Построить щит/, 'шаг с цепочкой сделан'); assert.equal(g.ev('G.stage.sh.n'), 6, 'каждый раскол отдал энергию щиту');
  const h = toEp(2); row(h, six, 2); h.ev('G.stage.snapshot()'); h.step(60 * 3);
  assert.equal(h.ev('G.stage.dk.best'), 1, 'дальше DK_R волна не достаёт');
  // детектор IV: волна дальше
  h.ev('G.stage.rs.det = 3'); assert.equal(h.ev('G.stage.dkR()'), h.ev('DK_R * DK_DET'));
});

test('тяжёлое тяжелее звена: t раскалывается на глазах до самых лёгких', () => {
  const g = toEp(2); row(g, [['t', false]]); g.ev('G.stage.snapshot()'); g.step(60 * 6);
  assert.ok(g.ev('G.stage.dk.best') >= 3, `t → b и W → … : ${g.ev('G.stage.dk.best')}`);
  assert.equal(g.ev('G.stage.p.filter(o => !o.dead && HEAVY.includes(o.sp)).length'), 0, 'тяжёлых не осталось');
});

test('«Построить щит» (урок 350): SH_NEED[0] расколов — щит готов и вызов; u, d и e⁻ копятся сами, ровно по DK_GET', () => {
  const g = toEp(2);
  g.ev(`G.stage.dk.n = 9; G.stage.dk.best = 9; G.stage.sh.n = 0`); g.step(1);
  assert.equal(cur(g), 'Построить щит');
  let n = 0; for (; n < 40 && !g.ev('G.stage.sh.lv'); n++) { row(g, [['s', false], ['c', false], ['mu', false]], .6); g.ev('G.stage.snapshot()'); g.step(70); g.ev('Spot.clear()'); }
  assert.ok(n * 3 >= g.ev('SH_NEED[0]') - 6 && n < 14, `щит готов за ${n} цепочек по три`);
  assert.match(cur(g), /^(Задание выполнено|Каскад)$/);
  const h = g.ev('G.stage.sh.n'); for (let k = 0; k < 14; k++) { row(g, [['s', false], ['c', false], ['mu', false]], .6); g.ev('G.stage.snapshot()'); g.step(70); g.ev('Spot.clear()'); }
  assert.equal(g.ev('G.stage.sh.n'), h, 'дальше щит растёт только в «Каскаде»');
  assert.deepEqual(js(g, `['u', 'd', 'e'].map(k => G.stage.dkHave(k))`), Array(3).fill(g.ev('DK_GET')), 'остальное — в «Каскаде»');
});

test('«Каскад»: десять кликов без ⚡, в счёт каждый раскол; кликов нет и волны улеглись — итог, рекорд и конец главы', () => {
  const g = toEp(2);
  g.ev(`G.stage.dk.n = 9; G.stage.dk.best = 9; G.stage.sh.lv = 1; for (let k = 0; k < DK_GET; k++) { G.stage.dkTake('u'); G.stage.dkTake('d'); G.stage.dkTake('e'); }`); g.step(1);
  g.ev('G.stage.chap = 8.5; Cine.clear(); Spot.clear(); Exam.accept()'); g.step(1);
  assert.equal(g.ev('G.stage.cs.st'), 1); assert.equal(g.ev('G.stage.cs.left'), g.ev('CS_N')); assert.equal(g.ev('CS_N'), 10);
  const en0 = g.ev('(G.stage.en = 3)');
  for (let k = 0; k < 10; k++) {
    row(g, [['mu', false], ['mu', true]], .8); g.ev('G.stage.en = 3; G.stage.snapshot()');
    assert.equal(g.ev('G.stage.en'), en0, 'клик вызова ⚡ не тратит'); assert.equal(g.ev('G.stage.cs.left'), 9 - k);
    g.step(k < 9 ? 90 : 1);
  }
  assert.equal(g.ev('G.stage.cs.st'), 1, 'последняя волна ещё идёт');
  g.step(60 * 2);
  assert.equal(g.ev('G.stage.cs.st'), 2);
  assert.equal(g.ev('G.stage.cs.n'), 20, 'десять пар');
  assert.equal(g.ev(`LB.best('crack').s`), 20); assert.ok(g.ev(`Exam.lost(G.stage, 'crack')`), 'меньше CS_NEED — не пройден');
  assert.ok(g.ev('G.stage.epDone'), 'глава сделана');
});

test('«Каскад» (урок 336): каждый осколок идёт в запас, электроны — до E_FORGE; часы идут с кнопки, без кликов — конец в CS_T и вызов не пройден; норма — ✦ нет, очки есть', () => {
  const g = toEp(2);
  const go = () => { g.ev(`Object.assign(G.stage.cs, { st: 0, t: 0, n: 0, k: 0, left: 0, q: 0, e: 0 }); G.stage.dk.n = 9; G.stage.dk.best = 9; G.stage.sh.lv = 1; while (G.stage.dkHave('u') < DK_GET) G.stage.dkTake('u'); while (G.stage.dkHave('d') < DK_GET) G.stage.dkTake('d'); while (G.stage.dkHave('e') < DK_GET) G.stage.dkTake('e');`); g.step(1); g.ev('G.stage.chap = 8.5; Cine.clear(); Spot.clear(); Exam.accept()'); g.step(1); };
  go(); assert.equal(g.ev('G.stage.cs.st'), 1);
  const have = js(g, `['u', 'd', 'e'].map(k => G.stage.dkHave(k))`);
  row(g, [['s', false], ['c', false], ['mu', false], ['b', false]], .6); g.ev('G.stage.snapshot()'); g.step(200);
  const now = js(g, `['u', 'd', 'e'].map(k => G.stage.dkHave(k))`), cs = js(g, 'G.stage.cs');
  assert.ok(cs.q > 0 && now[0] + now[1] + js(g, 'G.stage.dk.fly').filter(f => f.sp !== 'e').length === have[0] + have[1] + cs.q, `кварков в запас: ${cs.q}, было ${have}, стало ${now}`);
  assert.ok(now[2] <= g.ev('E_FORGE'));
  g.step(60 * (g.ev('CS_T') + 3)); assert.equal(g.ev('G.stage.cs.st'), 2, 'клики остались, а время вышло'); assert.ok(g.ev(`Exam.lost(G.stage, 'crack')`));
  assert.match(g.ev(`document.getElementById('cinein').innerHTML + Cine.q.map(c => c.html).join('')`), /Вызов не пройден/);
});

test('конец «Распадов»: тяжёлое распадается само, остаются кварки и антикварки, пары гаснут на глазах — и только потом глава 5', () => {
  const g = toEp(2); g.step(60 * 8);
  g.ev('G.stage.epDone = true; G.stage.epGap = OUT_GAP; G.stage.dk.cd = 0');
  const n0 = g.ev('G.stage.dk.n'); let anti = 0;
  for (let k = 0; k < 46; k++) { g.step(6); if (g.ev(`G.stage.p.some(o => !o.dead && o.anti && SM[o.sp].kind === 'quark')`)) anti++; }
  assert.equal(g.ev('G.stage.p.filter(o => !o.dead && HEAVY.includes(o.sp)).length'), 0, 'тяжёлых нет');
  assert.equal(g.ev('G.stage.dk.n'), n0, 'само распавшееся — не твой раскол');
  assert.ok(anti > 20, `антикварки остаются на виду: ${(anti / 10).toFixed(1)} с`);
  g.step(60 * 1.4); assert.ok(g.ev('G.stage.dk.duel') > 0, 'пары встречаются');
  assert.ok(g.ev(`Known.has('capt:') || G.stage.capts.some(c => /оба погасли/.test(c.txt))`), 'надпись говорит, зачем беречь вещество');
});

test('детектор: в главах 1 и 2 не продаётся; дальше по одной ступени: после «Глюонов», на «Хиггсе», в «Распадах», после «Асимметрии» (урок 343)', () => {
  const g = toEp(1), det = () => js(g, `G.stage.resList().filter(r => r.k === 'det').map(r => r.name)`);
  const at = (ep, chap, l, rs = '') => { g.ev(`(() => { const S = G.stage; S.rs = { ph: 2, g: 0, coll: 1, cp: 0, det: ${l}${rs} }; if (S.ep !== ${ep}) S.startEpoch(${ep}); S.chap = ${chap}; })()`); return det(); };
  for (const c of [2, 3, 4, 5, 5.5, 5.7]) assert.deepEqual(at(0, c, 0, ', g: 1'), [], `часть ${c}: рано`);
  assert.deepEqual(at(0, 6, 0), [], 'сперва закон «Глюоны»'); assert.deepEqual(at(0, 6, 0, ', g: 1'), ['Детектор II']);
  assert.deepEqual(at(0, 6, 1, ', g: 1'), [], 'второй — позже'); assert.deepEqual(at(1, 7, 0), ['Детектор II'], 'закон так и не взял — ступень не пропала');
  assert.deepEqual(at(1, 7, 1), []); assert.deepEqual(at(1, 7.5, 1), ['Детектор III']); assert.deepEqual(at(1, 7.5, 2), []);
  assert.deepEqual(at(2, 8, 2), ['Детектор IV']); assert.deepEqual(at(2, 8.5, 3), []);
  assert.deepEqual(at(3, 9, 3), [], 'сперва «Асимметрия»'); assert.deepEqual(at(3, 9, 3, ', cp: 1'), ['Детектор V']); assert.deepEqual(at(3, 9, 4, ', cp: 1'), []);
});

test('детектор V: щит держится вдвое дольше', () => {
  const g = toEp(1); g.ev('G.stage.rs.ph = 2; G.stage.startEpoch(3); G.stage.rs.cp = 1');
  const spent = l => g.ev(`(() => { const S = G.stage; S.rs.det = ${l}; S.shield = 1; S.focus = { cap: [], q: 0, E: 0, lv: 0, ang: 0, t: .1 }; S.tickShield(.5); S.focus = null; return 1 - S.shield; })()`);
  const a = spent(3), b = spent(4);
  assert.ok(a > .05 && Math.abs(a / b - g.ev('DET_SH')) < .35, `заряд за секунду: ${a.toFixed(3)} и ${b.toFixed(3)}`);
  assert.ok(g.ev('G.stage.up("r")') > g.ev('DET_UP[2].r') - .2, 'круг шире');
});

test('волны антивещества: каждая больше прежней, с WAVE_TWO — с двух сторон; предупреждение знает, сколько придёт', () => {
  const g = toEp(3); g.ev(`G.stage.wave.edu = false`);
  const L = js(g, `Array.from({ length: 20 }, (_, k) => G.stage.waveHard(k + 1))`);
  for (let k = 1; k < 20; k++) assert.ok(L[k].n >= L[k - 1].n && L[k].v >= L[k - 1].v);
  assert.equal(L[0].n, 4); assert.equal(L[19].n, g.ev('WAVE_N_MAX')); assert.equal(L[19].v, g.ev('WAVE_UP_MAX'));
  const next = () => js(g, `(() => { const S = G.stage, W = S.wave; W.cur = null; W.old = []; W.cd = 0; W.dir = null; const lv = W.lv; S.tickWave(1 / 60); const N = S.waveHard(lv).n;
    const a = W.cur.all.filter(o => !o.hv0).map(o => Math.atan2(o.y - P.y, o.x - P.x)); return { n: a.length, N, spread: Math.max(...a.map(v => Math.cos(v - a[0]))) - Math.min(...a.map(v => Math.cos(v - a[0]))) }; })()`);
  for (let k = 1; k <= 6; k++) { const w = next(); assert.equal(w.n, w.N); assert.equal(w.spread > .8, k >= g.ev('WAVE_TWO'), `волна ${k}: разброс ${w.spread.toFixed(2)}`); }
});

// ------------------------------------------------------------------ тяжёлые антикварки (урок 339)
const hvIn = (g, sp, d = 3) => g.ev(`(() => { const S = G.stage; S.p = []; S.wave.cur = null; S.wave.cd = 99; const o = S.mk('${sp}', true, P.x + ${d}, P.y, Math.PI, .2);
  o.wave = true; o.hv = o.hv0 = AH['${sp}'].hits; o.wv = 1; o.cd = 1.5; o.born = 1; window.HV = o; return S.p.length; })()`);

test('тяжёлые антикварки: c со второй волны, b с четвёртой, дальше больше; t — только в последней волне вызова', () => {
  const g = toEp(3), hv = k => js(g, `G.stage.waveHv(${k})`).join('');
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 9, 20].map(hv), ['', 'c', 'c', 'cb', 'ccb', 'ccb', 'ccb', 'cccbb', 'cccbb']);
  g.ev(`G.stage.aw.st = 1; G.stage.aw.k = AW_N - 1`); assert.equal(hv(7), 'cct');
  g.ev(`G.stage.aw.k = 0`); assert.equal(hv(7), 'ccb');
});

test('тяжёлого антикварка одним ударом не прогнать: отлетает и возвращается, удар вдогонку не в счёт', () => {
  for (const sp of ['c', 'b', 't']) {
    const g = toEp(3), N = g.ev(`AH.${sp}.hits`); hvIn(g, sp); g.ev('G.stage.aw.st = 1; G.stage.aw.n = 0');
    for (let k = 1; k <= N; k++) {
      g.ev(`HV.rep = 0; HV.x = P.x + 3; HV.y = P.y; G.stage.shield = 1; G.stage.shieldPulse()`);
      assert.equal(g.ev('HV.hv'), N - k, `${sp}: удар ${k}`); assert.equal(g.ev('G.stage.aw.n'), k);
      if (k < N) { g.ev('G.stage.shield = 1; G.stage.shieldPulse()'); assert.equal(g.ev('HV.hv'), N - k, 'вдогонку — не в счёт'); assert.equal(g.ev('G.stage.aw.n'), k); }
    }
  }
});

test('тяжёлый антикварк долетел: сгорает несколько кварков сразу, в вызове они идут в итог; пустой запас — без минуса', () => {
  const g = toEp(3);
  const burn = (sp, stock, n) => js(g, `(() => { const S = G.stage; S.stockQ = Array.from({ length: ${stock} }, (_, i) => ({ fl: 'u', col: i % 3 })); S.stock = ${stock}; S.aw.st = 1; S.aw.n = ${n}; S.aw.lost = 0; S.burns = [];
    const o = S.mk('${sp}', true, P.x, P.y, 0, .2); o.hv = o.hv0 = 2; S.burnHv(o); return [S.stock, S.stockQ.length, S.aw.n, S.aw.lost, S.burns.length, !!o.dead]; })()`);
  assert.deepEqual(burn('c', 20, 30), [17, 17, 30, 3, 3, true]);
  assert.deepEqual(burn('b', 20, 30), [15, 15, 30, 5, 5, true]);
  assert.deepEqual(burn('t', 20, 30), [11, 11, 30, 9, 9, true]);
  assert.deepEqual(burn('t', 4, 5), [0, 0, 5, 4, 4, true]);
});

test('вызов «Антивещество»: AW_N волн, за ними сразу слипается сгусток; без рук не пройден, дальше антивещество не приходит (урок 352)', () => {
  const g = toEp(3);
  g.ev(`(() => { const S = G.stage; S.wave.edu = false; S.wave.n = 4; S.wave.lv = AW_LV; S.wave.old = []; S.aw = { st: 1, t: 0, n: 0, lost: 0, go: true, k: 0 }; S.wave.cur = null; S.wave.cd = .1; S.wave.dir = null; globalThis.__p = S; })()`);
  let t = 0; for (; t < 120 && g.ev('G.stage.aw.st') === 1; t++) { g.ev('Cine.stop && Cine.skip(); Spot.on && Spot.skip();'); g.step(60); }
  assert.equal(g.ev('G.stage.aw.st'), 2, `кончился за ${t} с`); assert.equal(g.ev('G.stage.aw.k'), g.ev('AW_N'));
  assert.equal(g.ev('G.stage.bs.st'), 1, 'сгусток — сразу, без второй плашки'); assert.equal(g.ev('!!Exam.asking'), false);
  const n0 = g.ev('G.stage.wave.n'); for (t = 0; t < 120 && g.ev('__p.bs.st') === 1; t++) { g.ev('Cine.stop && Cine.skip(); Spot.on && Spot.skip();'); g.step(60); }
  assert.equal(g.ev('__p.bs.st'), 2); assert.equal(g.ev(`Exam.lost(__p, 'boss')`), true);
  const n = g.ev('__p.wave.n'); assert.ok(n - n0 > 5, `в бою волны не кончаются: ${n - n0}`); g.step(900); assert.equal(g.ev('__p.wave.n'), n);
});
