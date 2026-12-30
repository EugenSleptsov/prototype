// Урок 356 (автор 29.12: «Да, делай» — второе решение «Атомов») и его переделка в тот же день («опасности хороши, но может их стоит сделать еще
// сложнее», «на каком удалении он исчезает и есть проблема, что к нему можно зайти через наш ограниченный тор»): горячий фронт в главах 2 и 3.
// Тлеет край, замкнутая черта обходит всю карту один раз; в полосе за ней недоодетые теряют всё сверх K-оболочки, лукошко кипит, целые
// атомы стоят, а перед чертой едет гребень электронов. С третьей волны и в главе 3 фронты идут по два, крест-накрест.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const SKIP = 'if (Cine.on) { Cine.t = 9; Cine.skip(); } if (Spot.on) { Spot.t = 9; Spot.skip(); }';
function atoms(ch = 2, seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'atoms') g.ev('advance(); G.trans = 99');
  g.ev(`globalThis.S = G.stage; Cine.clear(); Spot.clear(); for (const k of ['Горячий фронт', 'Электронное облако', 'Жёсткий УФ']) Known.add(Spot.key(k))`);
  for (let i = 0; i < 4; i++) { g.ev(SKIP); g.step(30); }
  // глава ch идёт, время главы стоит, вокруг пусто; go — первый фронт, идёт вправо, без пары
  g.ev(`S.chap = ${ch}; S.chapAt = G.T; S.chPend = false; S.tickChapter = () => {}; S.ions = []; S.el = []; S.ph = []; S.clouds = []; S.vort = []; S.fe = []; S.frs = []; S.frT = 99; S.bk.n = 0; P.vx = P.vy = 0; mouse.idle = true;
    globalThis.put = (Z, ne, dx, dy = 0, dn = false) => { const o = S.ion(Z, P.x + dx, P.y + dy, 1); o.vx = o.vy = 0; o.ne = ne; if (dn) o.dn = true; S.ions.push(o); return o; };
    globalThis.go = () => { S.frT = 0; S.tickFront(1 / 60); S.frs = [S.frs[0]]; const F = globalThis.F = S.frs[0]; F.ux = 1; F.uy = 0; return F; }; globalThis.tk = s => { for (let i = 0; i < 60 * s; i++) S.tickFront(1 / 60); };`);
  return g;
}
/** довести фронт до места pos (в главе он идёт вправо) */
const to = (g, pos) => g.ev(`(() => { for (let i = 0; i < 60 * 60 && !F.dead && F.out === undefined && !(F.t > A_FR_WARN && F.pos >= ${pos}); i++) S.tickFront(1 / 60); })()`);

test('фронт приходит только в главах 2 и 3: край тлеет A_FR_WARN с, следующий — через A_FR_GAP после того, как этот миновал тебя', () => {
  for (const ch of [1, 2, 3]) {
    const g = atoms(ch); g.ev('S.frT = A_FR_T0; tk(A_FR_T0 - 1)');
    assert.equal(g.ev('S.frs.length'), 0, 'рано'); g.ev('tk(1.5)');
    assert.equal(g.ev('S.frs.length'), [0, 1, 2][ch - 1], `глава ${ch}: в третьей сразу два`); if (ch === 1) continue;
    g.ev('put(6, 4, 1); tk(A_FR_WARN - 1); render()');
    assert.equal(g.ev('S.hotAt(P.x, P.y)'), false, 'пока тлеет — ничего не горит'); assert.equal(g.ev('S.ions[0].ne'), 4);
    if (ch === 3) assert.equal(g.ev('S.frs[0].ux * S.frs[1].ux + S.frs[0].uy * S.frs[1].uy'), 0, 'крест-накрест');
    g.ev('for (let i = 0; i < 60 * 40 && S.frs.some(F => !F.past); i++) S.tickFront(1 / 60); S.tickFront(1 / 60)');
    assert.ok(Math.abs(g.ev('S.frT') - g.ev('A_FR_GAP')) < .1, 'миновал: часы до следующего');
    g.ev('S.frT = 0; S.tickFront(1 / 60)'); assert.ok(g.ev('S.frs.at(-1).V > S.frs[0].V && S.frs.at(-1).w > S.frs[0].w'), 'следующий быстрее и шире');
    g.ev('S.frN = A_FR_X - 1; S.frs = []; S.frCome = false; S.frT = 0; S.tickFront(1 / 60)'); assert.equal(g.ev('S.frs.length'), 2, 'с A_FR_X-го — по два');
  }
});

test('черта замкнута: видна от края до края на любом расстоянии, сбоку не обойти, полоса на карте одна, гаснет там, где вышла, и не раньше', () => {
  const g = atoms(); g.ev('go()'); to(g, 0);
  // вся карта вдоль черты: сколько черта прошла здесь, столько же и на любом другом месте поперёк хода
  assert.equal(g.ev('[...Array(40).keys()].every(i => Math.abs(S.frBack(F, F.x, F.y + i * torL(S) / 40) - F.pos) < 1e-6)'), true, 'без концов и разрывов');
  // сразу за полосой, потом дальше и дальше до самого места выхода — нигде нет второй горячей полосы
  assert.equal(g.ev('(() => { const L = torL(S); let n = 0, was = false; for (let i = 0; i <= 2000; i++) { const h = S.hotAt(F.x + F.pos + i / 2000 * L, F.y); if (h && !was) n++; was = h; } return n; })()'), 1, 'полоса на карте одна');
  // обойти карту навстречу: черта встретится лицом (до неё ещё не дошла), а не полосой; место сразу за стартом считается пройденным (урок 369)
  assert.ok(g.ev('S.frBack(F, F.x + F.pos + 8, F.y)') < 0 && g.ev('S.frBack(F, F.x + F.D + 2 - torL(S), F.y)') < 0);
  // рисуется каждая копия на торе: на половине круга черта в кадре того, кто пошёл ей навстречу
  to(g, g.ev('torL(S) / 2')); g.ev('P.x = cam.x = F.x + F.pos - torL(S) + 3; render()'); assert.equal(g.ev('inView(...S.frNear(F), 0)'), true);
  const end = g.ev('(() => { let p = 0; while (F.out === undefined) { S.tickFront(1 / 60); p = F.pos; } return p + F.V * A_FR_OUT; })()');
  assert.ok(Math.abs(end - (g.ev('torL(S)') - g.ev('S.frLag(F)'))) < 1, `обошла карту один раз: ${end}`); assert.equal(g.ev('S.hotAt(F.x + F.pos - 1, F.y)'), false, 'гаснет — не жжёт');
  g.ev('tk(A_FR_OUT + .1)'); assert.equal(g.ev('S.frs.includes(F)'), false);
});

test('в полосе недоодетый теряет всё сверх K-оболочки, целый твой атом стоит и даёт ✦; сорванное едет гребнем', () => {
  const g = atoms(); g.ev('globalThis.a = put(8, 5, -1); globalThis.b = put(6, 6, -1, 1, true); globalThis.c = put(2, 1, -1, -1); go()');
  to(g, 0); assert.equal(g.ev('a.ne'), 2, 'O⁵ → K-оболочка'); assert.equal(g.ev('b.ne'), 6, 'целый C'); assert.equal(g.ev('c.ne'), 1);
  assert.equal(g.ev('S.st.stripped'), 3); assert.equal(g.ev('S.el.filter(e => e.sw !== undefined).length'), 3); g.ev('render()');
  assert.ok(g.ev(`S.floats.some(f => /O: фронт сорвал 3 e⁻/.test(f.txt))`), g.ev('S.floats.map(f => f.txt).join("|")'));
  const k = g.ev('S.kn'); to(g, g.ev('F.w + 2')); assert.equal(g.ev('S.kn') - k, 1, 'один целый выстоял — 1 ✦'); assert.ok(g.ev(`S.floats.some(f => /твои атомы целы \\+1 ✦/.test(f.txt))`));
});

test('лукошко кипит только в полосе: A_FR_BOIL в секунду, впереди и позади полосы цело; «Щит лукошка» держит', () => {
  const g = atoms(); g.ev('S.bk.n = 30; S.bk.x = P.x; S.bk.y = P.y; go()');
  to(g, -.5); assert.equal(g.ev('S.bk.n'), 30, 'черта ещё не дошла'); to(g, g.ev('F.w') + .5);
  const lost = 30 - g.ev('S.bk.n'), want = Math.min(30, g.ev('A_FR_BOIL * F.w / F.V')); assert.ok(Math.abs(lost - want) <= 2, `потеряно ${lost}, ждали ${want}`);
  g.ev('S.bk.n = 12'); to(g, g.ev('F.w') + 20); assert.equal(g.ev('S.bk.n'), 12, 'полоса ушла: газ остыл'); assert.ok(g.ev(`S.floats.some(f => /фронт унёс из лукошка/.test(f.txt))`));
  // черта толкает лукошко вперёд, но один раз: иначе стоящего вынесло бы из полосы даром
  const p = atoms(); p.ev('S.bk.n = 30; S.bk.x = P.x; S.bk.y = P.y; P.vx = P.vy = 0; go()'); to(p, .3); assert.ok(p.ev('P.vx * F.ux + P.vy * F.uy') > p.ev('F.V'), 'толкнула');
  p.ev('P.vx = P.vy = 0; S.boilEnd()'); to(p, 2); assert.equal(p.ev('Math.hypot(P.vx, P.vy)'), 0, 'второй раз не толкает');
  // проскочить поперёк навстречу — дешевле, чем стоять
  const h = atoms(); h.ev('S.bk.n = 30; S.bk.x = P.x; S.bk.y = P.y; go()'); to(h, -1);
  h.ev('while (S.frBack(F, P.x, P.y) < F.w) { P.x -= BK_SPD / 60; S.bk.x = P.x; S.tickFront(1 / 60); }'); assert.ok(30 - h.ev('S.bk.n') < lost / 2, `насквозь: ${30 - h.ev('S.bk.n')} против ${lost}`);
  const u = atoms(); u.ev(`S.bt.add('shd'); S.bk.n = 30; S.bk.x = P.x; S.bk.y = P.y; go()`); to(u, 5); assert.equal(u.ev('S.bk.n'), 30, 'щит');
});

test('гребень: свободные электроны и облако черта сгребает перед собой, не больше A_FR_HEAP, и они едут с ней', () => {
  const g = atoms(); g.ev(`for (let i = 0; i < 90; i++) S.el.push({ x: P.x - 3 + (i % 10) * .1, y: P.y - 4 + i * .08, vx: 0, vy: 0, k: 0, slow: 0, brk: 0, by: null, age: 1 }); go()`);
  to(g, 0); const n = g.ev('S.el.filter(e => !e.dead && e.sw !== undefined).length'); assert.ok(n >= 30 && n <= g.ev('A_FR_HEAP'), `в гребне ${n}`);
  const c = atoms(); c.ev('S.addCloudAt(P.x - 2, P.y, 30); go()'); to(c, 0); assert.equal(c.ev('S.clouds.filter(c => c.gone < 0).length'), 0, 'облако сметено');
  assert.equal(c.ev('S.el.filter(e => e.sw !== undefined).length'), c.ev('A_FR_LUMP'));
});

test('самый первый фронт стоит у края, пока его не объяснит стоп-кадр: лукошко не выкипает раньше рассказа', () => {
  const g = atoms(); g.ev(`Known.forget(Spot.key('Горячий фронт')); S.bk.n = 20; go()`);
  g.ev('Spot.gap = 0; F.t = A_FR_WARN - .02'); // прошлая пауза была только что
  let k = 0; for (; k < 60 * 20 && !g.ev(`Spot.on && Spot.txt === 'Горячий фронт'`); k++) g.ev(`if (Spot.on && Spot.txt !== 'Горячий фронт') { Spot.t = 9; Spot.skip(); } S.bk.n = 20; tick(1 / 60)`);
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Горячий фронт'); assert.ok(k > 60 * 5, `ждал перерыва: ${(k / 60).toFixed(1)} с`);
  assert.equal(g.ev('S.hotAt(S.bk.x, S.bk.y)'), false, 'до лукошка не дошёл'); assert.equal(g.ev('S.st.boiled'), 0);
  assert.equal(g.ev('inView(...S.frNear(F), 0)'), true, 'черта видна'); g.ev('render()');
  // объяснить так и не вышло (кнопка зажата) — дольше A_FR_HOLD он не стоит
  const h = atoms(); h.ev(`Known.forget(Spot.key('Горячий фронт')); go(); F.t = A_FR_WARN - .02; Spot.show = () => {}`); h.ev('tk(A_FR_HOLD + 8)');
  assert.ok(h.ev('F.pos > 0'), 'пошёл');
});
