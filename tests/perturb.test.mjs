// Возмущение в источниках (урок 108, автор: «клик внутри должен создавать возмущение (тратит 1 энергию), возмущение
// растекается внутри круга, после возмущения откликом рождается несколько квантов»; «с 5 необходимых генераций до 20»).
// Глава «Горячие источники» без паузы до покупки (урок 107): лента идёт поверх игры, пауза — на самом источнике.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

// «Свет II» куплен: источники горят; поле очищено, круг стоит в источнике
const inZone = (sp = 'ph') => {
  const g = loadGame({ seed: 5 });
  g.ev(PREP.start); g.ev(PREP.pump());
  g.ev(`(() => { const S = G.stage; S.kn += 500; S.chap = 4; const ph = () => S.shopItems().findIndex(it => it.r && it.r.k === 'ph');
    S.buy(ph()); PH_CLS.forEach((_, c) => S.measure(c)); S.buy(ph()); })()`);
  g.step(2);
  g.ev(`(() => { const S = G.stage; Cine.clear(); Spot.clear(); Beat.clear(); S.p = []; S.tracks = []; S.hz = []; S.cz = []; S.en = 5; S.shotCd = 0;
    ${sp === 'g' ? 'S.rs.g = 1; S.gOn = true; Codex.run.add("g");' : ''} // вихри — после закона глюонов: глюон уже снят (урок 277)
    S.${sp === 'g' ? 'cz' : 'hz'}.push({ x: P.x + .3, y: P.y, r: HZ_R, t: 10, L: 999 }); })()`);
  return g;
};
const n = (g, sp) => g.ev(`G.stage.p.filter(o => !o.dead && o.sp === "${sp}").length`);

test('возмущение: клик в горячем источнике тратит 1 ⚡, волна бежит, потом источник откликается квантами света', () => {
  const g = inZone();
  assert.equal(g.ev('JSON.stringify(G.stage.zoneHere() && G.stage.zoneHere()[1])'), '"ph"');
  const ph0 = n(g, 'ph');
  g.ev('G.stage.snapshot()');
  assert.equal(g.ev('G.stage.en'), 4, '−1 ⚡');
  assert.equal(g.ev('G.stage.perts.length'), 1);
  assert.equal(n(g, 'ph'), ph0, 'отклик не сразу: волна сперва растекается');
  g.ev('G.stage.tickPert(PERT_T + .01)');
  assert.equal(n(g, "ph"), ph0 + g.ev("PERT_N"), "источник родил PERT_N квантов света");
  const inside = g.ev('G.stage.p.filter(o => !o.dead && o.sp === "ph").every(o => Math.hypot(o.x - G.stage.hz[0].x, o.y - G.stage.hz[0].y) < HZ_R)');
  assert.ok(inside, 'кванты — внутри источника');
});

test('возмущение: знакомая частица в круге не отнимает отклик источника; новая — снимок (урок 277)', () => {
  const g = inZone();
  g.ev('(() => { const S = G.stage; Codex.run.add("e"); S.mk("e", false, P.x + .1, P.y, 0, .01).born = 1; })()');
  g.ev('G.stage.snapshot()');
  assert.equal(g.ev('G.stage.perts.length'), 1, 'знакомый электрон: клик будит источник');
  g.ev('(() => { const S = G.stage; S.shotCd = 0; S.perts = []; Codex.run.delete("mu"); S.mk("mu", false, P.x + .1, P.y, 0, .01).born = 1; })()');
  g.ev('G.stage.snapshot()');
  assert.equal(g.ev('G.stage.perts.length'), 0, 'новый вид — снимок, а не возмущение');
});

test('возмущение: без ⚡ — не выходит; вне источника клик — по-прежнему «снимать нечего»', () => {
  const g = inZone();
  g.ev('G.stage.en = 0'); g.ev('G.stage.snapshot()');
  assert.equal(g.ev('G.stage.perts.length'), 0);
  g.ev('G.stage.en = 3; G.stage.shotCd = 0; G.stage.hz = []'); g.ev('G.stage.snapshot()');
  assert.equal(g.ev('G.stage.perts.length'), 0); assert.equal(g.ev('G.stage.en'), 3, 'пустой клик ⚡ не тратит');
});

test('возмущение: в цветном вихре откликаются ровно PERT_N глюонов, и в чистом поле (урок 126: было 2); стоит PERT_G ⚡ (автор 26.12); остыл — ⚡ назад', () => {
  const g = inZone('g');
  assert.equal(g.ev('JSON.stringify(G.stage.zoneHere() && G.stage.zoneHere()[1])'), '"g"');
  const g0 = n(g, 'g'), e0 = g.ev('G.stage.en');
  g.ev('G.stage.snapshot()'); assert.equal(g.ev('G.stage.en'), e0 - g.ev('PERT_G'), 'вихрь глюонов — 2 ⚡'); g.ev('G.stage.tickPert(PERT_T + .01)');
  assert.equal(n(g, 'g'), g0 + g.ev('PERT_N'), 'вихрь родил PERT_N глюонов');
  g.ev('G.stage.shotCd = 0; G.stage.perts = []; G.stage.snapshot()');
  const en = g.ev('G.stage.en');
  g.ev('G.stage.cz = []; G.stage.tickPert(PERT_T + .01)');
  assert.equal(g.ev('G.stage.en'), en + g.ev('PERT_G'), 'вихрь остыл, пока бежала волна: ⚡ вернулась');
});

test('шаг у источника — 20 γ; глава «Горячие источники» лентой без паузы', () => {
  const g = loadGame({ seed: 5 });
  assert.equal(g.ev('HZ_CATCH'), 20);
  assert.equal(g.ev('!!CHAPTERS[4].stop'), false, 'лента главы не ставит игру на паузу');
  assert.match(g.ev('CHAPTERS[4].line'), /Залети в шестиугольник «Свет II»/);
});

test('чужое огибает: глюон и электрон не входят в горячий источник, фотон входит; в вихрь не входит свет (урок 109)', () => {
  const g = inZone();
  // три частицы слева от источника летят прямо в его центр
  g.ev(`(() => { const S = G.stage, z = S.hz[0]; z.x = P.x + 6; S.cz = []; S.perts = []; // подальше от круга: он ест свет
    for (const [sp, k] of [['g', 'a'], ['e', 'b'], ['ph', 'c']]) { const o = S.mk(sp, false, z.x - z.r * 1.5, z.y + (k === 'c' ? 0 : k === 'a' ? .2 : -.2), 0, S.T * 2); o.v = 2.5; o.qt = -99; o.life = Infinity; globalThis['__' + k] = o; } })()`);
  let minG = 99, minE = 99, minPh = 99;
  for (let i = 0; i < 120; i++) {
    g.step(1);
    const d = JSON.parse(g.ev(`JSON.stringify([__a, __b, __c].map(o => Math.hypot(o.x - G.stage.hz[0].x, o.y - G.stage.hz[0].y)))`));
    minG = Math.min(minG, d[0]); minE = Math.min(minE, d[1]); minPh = Math.min(minPh, d[2]);
  }
  const R = g.ev('G.stage.hz[0].r');
  assert.ok(minG > R * .9, `глюон обогнул (ближе всего ${minG.toFixed(2)} при r ${R})`);
  assert.ok(minE > R * .9, `электрон обогнул (${minE.toFixed(2)})`);
  assert.ok(minPh < R * .5, 'свет прошёл сквозь источник');
});
