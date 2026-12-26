// «Органика» в трёх главах с проверками (автор 04.12: «Звезды, атомы, молекулы, органика и мир рнк заметно проседают по
// наполнению и разнообразию механик по сравнению с Частицы, Адроны, Ядра»; REVIEW_LEVELS_4_8 О1–О3, О5): общий поток проверки
// core.js Exam — свободная игра, плашка с кнопкой, итог с нормой и рекордом; поворот остова кликом по желанию; засуха: берег наступает, у берега вмерзает, рогаткой отбить к середине; застывание с рекордом уровня.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

function toOrg(seed = 3) {
  const g = loadGame({ seed });
  g.ev('G.started = true; for (let i = 0; i < 6; i++) { advance(); G.trans = 99; }');
  assert.equal(g.ev('G.stage.key'), 'organics');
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
// буква l рукой в остов: дуга к букве — ровный, от неё — кривой
const HIT = (l, cr = false) => `(() => { const S = G.stage, x = P.x + 3, y = P.y, a = S.addPart('b', '${l}', x - 3, y), s = S.addPart('s', '', x, y);
  s.a = ${cr ? 0 : 'Math.PI'}; s.w = 0; a.vx = 30; S.hit(a, { t: 'nt', o: s, x, y, bx: x - 3, by: y, tt: 0 }); })()`;
// дойти до плашки вызова и нажать кнопку: вызов идёт
function toExam(g, k) {
  const ask = untilAsk(g, 25);
  assert.match(ask, /Принять вызов/, 'плашка вызова');
  assert.equal(g.ev('G.stage.exRun'), null, 'без кнопки вызов не начинается');
  g.ev('Exam.accept()'); g.play(2); g.ev(SKIP);
  assert.equal(g.ev('G.stage.exRun && G.stage.exRun.k'), k, 'нажал — вызов идёт сразу');
  return ask;
}

test('органика: глава 1 «Буквы» — шапка главы, лавка пуста, «Задание выполнено», «Ровно»: ровные подряд с комбо, кривой сбрасывает, итог с рекордом', () => {
  const g = toOrg();
  run(g, 5);
  assert.equal(g.ev('G.stage.chap'), 1);
  for (const l of 'AUGC') g.ev(HIT(l));
  g.ev('G.stage.kn = 100');
  assert.equal(g.ev('G.stage.shopItems().length'), 0, 'глава 1: законов ещё нет');
  g.play(30);
  assert.match(cur(g), /^Задание выполнено$/);
  assert.match(toExam(g, 'even'), /Ровно/);
  for (let i = 0; i < 4; i++) g.ev(HIT('A'));
  assert.equal(g.ev('G.stage.exRun.n'), 4);
  assert.equal(g.ev('G.stage.exRun.s'), 1 + 1 + 1 + 2, 'четвёртый подряд — за два');
  assert.match(g.ev('JSON.stringify(Exam.hud(G.stage, G.stage.exSpec("even")))'), /"mul":2/);
  g.ev(HIT('U', true));
  assert.equal(g.ev('G.stage.exRun.c'), 0, 'кривой — комбо с начала');
  assert.equal(g.ev('G.stage.exRun.s'), 5, 'кривой очков не даёт');
  const kn0 = g.ev('G.stage.kn');
  const done = untilCine(g, 35);
  assert.match(done, /exam exd/); assert.match(done, /Вызов не пройден/); assert.match(done, /цель была 9/, 'норма S_EVEN_NEED (урок 336)'); assert.match(done, /твой первый рекорд/);
  assert.equal(g.ev('G.stage.exRes.even'), 5);
  assert.equal(g.ev('G.stage.kn') - kn0, 0, 'не пройден — ✦ нет');
  assert.equal(g.ev('LB.best("o.even").s'), 5);
  run(g, 14);
  assert.equal(g.ev('G.stage.chap'), 2, 'глава 2 после итога');
  assert.equal(g.ev('G.stage.dryAt'), null, 'засухи ещё нет');
});

test('органика: глава 2 «Законы» — «Самосборка», клик по остову поворачивает дугу за 1 ✦, шага о нём нет (урок 336); вызова нет, сразу глава 3 «Засуха» (урок 324)', () => {
  const g = toOrg();
  run(g, 5);
  g.ev('for (const l of NT_L) G.stage.made.add(l); G.stage.st.ntHand = 4; G.stage.exRes.even = 0; Spot.gap = 99'); run(g, 14);
  assert.equal(g.ev('G.stage.chap'), 2);
  assert.match(g.ev('G.stage.controls'), /клик по остову: поворот/);
  assert.equal(g.ev('G.stage.steps0().some(s => /[Пп]оверн/.test(s.t))'), false, 'поворот — по желанию, не задание');
  // надпись о повороте — после своего кривого, один раз и только когда хватает ✦
  g.ev('globalThis.__tips = []; const t0 = tipMsg; tipMsg = (k, t) => { __tips.push(k); t0(k, t); }');
  g.ev('G.stage.kn = 0; ' + HIT('A', true)); assert.equal(g.ev('__tips.includes("org:turn")'), false, 'без ✦ не предлагаем');
  g.ev('G.stage.kn = 5; ' + HIT('A', true)); assert.equal(g.ev('__tips.includes("org:turn")'), true);
  g.ev('G.stage.kn = 100');
  assert.equal(g.ev('G.stage.shopItems()[0].k'), 'self', 'закон первым: клавиша 1');
  g.ev('G.stage.buy(0)');
  assert.equal(g.ev('G.stage.res.has("self")'), true);
  // клик мышью по остову посреди экрана: четверть оборота, −1 ✦; Вселенная его не трогает
  g.ev(SKIP);
  g.ev(`(() => { const S = G.stage; for (const o of S.n) if (Math.hypot(o.x - cam.x, o.y - cam.y) < 4) o.dead = true; S.n = S.n.filter(o => !o.dead);
    const s = S.addPart('s', '', cam.x, cam.y); s.age = 1; s.w = 0; s.a = 0; globalThis.__s = s; globalThis.__b0 = S.bal(); S.res.delete('self'); })()`);
  g.ev('const [x, y] = W2S(__s.x, __s.y); mouse.x = x; mouse.y = y; mouse.has = true; mouse.down = true; tick(1 / 60); tick(1 / 60); mouse.down = false; tick(1 / 60);');
  assert.ok(Math.abs(g.ev('__s.a') - Math.PI / 2) < 1e-6, `дуга повернулась на четверть: ${g.ev('__s.a')}`);
  assert.equal(g.ev('__b0 - G.stage.bal()'), g.ev('S_TURN'));
  assert.equal(g.ev('G.stage.st.turn'), 1);
  // урок 224: взял остов и сразу отменил (правая кнопка, Esc, второй палец) — не клик: дуга стоит, ✦ цел
  g.ev('globalThis.__b1 = G.stage.bal(); globalThis.__a1 = __s.a; mouse.down = true; tick(1 / 60); tick(1 / 60); G.stage.sl.drop(); tick(1 / 60);');
  assert.equal(g.ev('__s.a'), g.ev('__a1'), 'отмена не поворачивает');
  assert.equal(g.ev('G.stage.bal()'), g.ev('__b1'), 'отмена не стоит ✦');
  g.ev('G.stage.res.add("self")');
  // последний шаг главы — УФ (О4, свой тест organics_uv): звезда взошла, три ровных в тень камня
  g.ev(SKIP); g.play(2); assert.match(cur(g), /^В тень камня/); assert.notEqual(g.ev('G.stage.sunAt'), null);
  g.ev('G.stage.st.shaded = S_SHADE');
  assert.equal(g.ev('G.stage.examCh(2.5)'), false, 'вызова «Пары» нет');
  run(g, 14);
  assert.equal(g.ev('G.stage.exRun'), null);
  assert.equal(g.ev('G.stage.chap'), 3);
  assert.notEqual(g.ev('G.stage.dryAt'), null, 'глава 3 — засуха');
});

test('органика: глава 3 «Засуха» — берег наступает, приток к нынешнему берегу, у берега вмерзает; рогаткой и ударом — к середине; застыло без льда, рекорд уровня', () => {
  const g = toOrg();
  run(g, 5);
  g.ev('G.stage.cheat(); Spot.gap = 99'); run(g, 14);
  assert.equal(g.ev('G.stage.chap'), 3);
  assert.equal(g.ev('G.stage.dryAt !== null'), true);
  const R0 = g.ev('G.stage.poolR()'); run(g, 10);
  assert.ok(g.ev('G.stage.poolR()') < R0 - 3, 'лужа видимо сжимается');
  g.ev('globalThis.__n0 = new Set(G.stage.n); G.stage.dripT = 0'); g.play(2);
  const fresh = JSON.parse(g.ev('JSON.stringify(G.stage.n.filter(o => !__n0.has(o) && o.k !== "nt").map(o => Math.hypot(o.x - G.stage.C.x, o.y - G.stage.C.y) / G.stage.poolR()))'));
  assert.ok(fresh.length >= 1 && fresh.every(d => d > .8 && d <= 1.001), `приток — к нынешнему берегу, в полосу льда: ${fresh}`);
  // у берега часть вмерзает: стоит, Вселенная её не берёт, рогатка — да
  g.ev(`(() => { const S = G.stage, R = S.poolR(); const b = S.addPart('b', 'A', S.C.x + R - .5, S.C.y); b.age = 1; b.thrown = 9; globalThis.__i = b;
    const r = Math.random; Math.random = () => 1e-6; S.update(1 / 60, true); Math.random = r; })()`); // вероятность O_ICE_P в секунду — здесь наверняка
  assert.equal(g.ev('__i.ice'), true, 'вмёрзло');
  const x0 = g.ev('__i.x'); g.play(30);
  assert.equal(g.ev('__i.x'), x0, 'во льду стоит');
  assert.equal(g.ev('G.stage.idle(__i)'), false);
  assert.ok(g.ev('G.stage.bodies().includes(__i)'), 'рогаткой берётся');
  assert.ok(g.ev('G.stage.count().lost') >= 1);
  g.ev('for (const o of G.stage.n) if (o !== __i && Math.abs(o.y - __i.y) < 3) o.dead = true; G.stage.n = G.stage.n.filter(o => !o.dead)'); // на пути никого
  assert.match(g.ev('G.stage.predict(__i, -30, 0).label'), /в бульон|нуклеотид|криво|сцепляются|остову/);
  g.ev('G.stage.hold(__i); G.stage.launch(__i, -30, 0)');
  assert.equal(g.ev('__i.ice'), false, 'брошено — снова в бульоне');
  assert.equal(g.ev('G.stage.st.saved'), 1);
  // брошенная часть выбивает вмёрзший нуклеотид к середине
  g.ev(`(() => { const S = G.stage, R = S.poolR(), o = S.addNt('G', S.C.x, S.C.y + R - .5); S.iceIn(o); globalThis.__o = o;
    const a = S.addPart('s', '', o.x, o.y - 3); a.vx = 0; a.vy = 30; a.thrown = 0; S.hit(a, S.touch(a, o.x, o.y - 1.9, 0, [o])); })()`); // касание только с ним: рядом у берега может стоять другое вмёрзшее (ряд случайных чисел)
  assert.equal(g.ev('__o.ice'), false, 'выбит');
  assert.ok(g.ev('__o.vy') < 0, 'летит к середине');
  assert.equal(g.ev('G.stage.st.saved'), 2);
  // застывание: вмёрзшее в итог не идёт, рекорд уровня — нуклеотиды
  g.ev(`(() => { const S = G.stage, R = S.poolR(), o = S.addNt('C', S.C.x - R + .5, S.C.y); S.iceIn(o); })()`);
  const c = JSON.parse(g.ev('JSON.stringify(G.stage.count())'));
  g.ev('G.stage.clock = G.stage.life'); g.play(2);
  assert.notEqual(g.ev('G.stage.doneAt'), null);
  const f = JSON.parse(g.ev('JSON.stringify(G.stage.frozen)'));
  assert.equal(f.done, c.done); assert.ok(f.lostNt >= 1);
  assert.equal(g.ev('G.stage.rec && G.stage.rec.line'), g.ev('G.stage.cheated') ? 'рекорд: ' + f.done : 'твой первый рекорд');
});
