// «Звёзды»: луп (просьба игрока) — не накопил C, N, O к сверхновой, уровень не кончается: пепел звезды — облако новой,
// снова сбор газа; C, N, O прошлой — в облаке (во второй звезде они снова ядра). Успел с первой звезды — много очков.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toStars(seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'stars') g.ev('advance(); G.trans = 99');
  g.step(240);
  return g;
}
// зажечь звезду из комка у P (пепел рядом — в комке)
const IGN = mu => `(() => { const S = G.stage; S.gas = S.gas.filter(q => q.m || !inView(q.x, q.y, 3));
  for (const q of S.gas) if (q.m) { q.x = P.x + Math.random() - .5; q.y = P.y + Math.random() - .5; }
  const n = Math.round(lerp(S.lo, S.hi, ${mu}));
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * 1.2; S.gas.push(S.puff(P.x + Math.cos(a) * d, P.y + Math.sin(a) * d, 0, 0, 1)); }
  S.ignite(P.x, P.y, ${mu}); })()`;
const give = (k, n) => `(() => { const S = G.stage, [Z, N] = '${k}'.split(',').map(Number); for (let i = 0; i < ${n}; i++) { const o = S.mk(Z, N, P.x + rnd(-2, 2), P.y + rnd(-2, 2)); o.age = 1; o.mine = true; } })()`;
// вся цель сверхновой (ST_NEED: ¹²C, ¹⁶O, ¹⁴N) — ядрами у P
const NEED = `(() => { const S = G.stage; for (const [k, n] of Object.entries(ST_NEED)) { const [Z, N] = k.split(',').map(Number); for (let i = 0; i < n; i++) { const o = S.mk(Z, N, P.x + rnd(-2, 2), P.y + rnd(-2, 2)); o.age = 1; o.mine = true; } } })()`;

test('не успел к сверхновой — новая звезда из пепла: снова сбор облака, C прошлой — в облаке и в недрах новой', () => {
  const g = toStars();
  g.ev(IGN(1)); g.ev(give('6,6', 1)); const he0 = g.ev('G.stage.heP');
  g.ev('G.stage.life = G.stage.clock - G.stage.ignAt + .05');
  g.step(10);
  assert.equal(g.ev('G.stage.failed'), true); assert.notEqual(g.ev('G.stage.doneAt'), null);
  g.step(60 * 3.5);
  assert.equal(g.ev('G.stage.key'), 'stars', 'уровень не кончился');
  assert.equal(g.ev('G.stage.phase'), 'gas'); assert.equal(g.ev('G.stage.starN'), 1);
  assert.equal(g.ev('G.stage.failed'), false); assert.equal(g.ev('G.stage.doneAt'), null); assert.equal(g.ev('G.stage.advanced'), false);
  assert.equal(g.ev('G.stage.o.length'), 0);
  assert.ok(g.ev('G.stage.gas.some(q => q.m === "6,6")'), 'углерод прошлой звезды — пепел в облаке');
  assert.ok(g.ev('G.stage.heP') >= he0 - 1e-9, 'облако не беднее гелием');
  g.step(60 * 3);
  assert.equal(g.ev('G.stage.phase'), 'gas', 'облако не схлопнулось само сразу (отсчёт — с начала сбора)');
  // вторая звезда: пепел в комке — снова ¹²C в недрах
  g.ev(IGN(.5));
  assert.equal(g.ev('G.stage.phase'), 'core');
  assert.ok(g.ev('G.stage.cnt("6,6")') >= 1, 'углерод прошлой звезды — в недрах новой');
  g.ev(NEED); g.ev('G.stage.seen.add("6,6"); G.stage.seen.add("8,8"); G.stage.seen.add("7,7"); G.stage.seen.add("4,4"); G.stage.seen.add("15,16"); G.stage.rs.syn = 1');
  g.step(5);
  assert.equal(g.ev('G.stage.doneAt'), null, 'цель взята — звезда горит дальше, взрывает игрок');
  assert.equal(g.ev('G.stage.blast()'), true);
  assert.equal(g.ev('G.stage.failed'), false); assert.notEqual(g.ev('G.stage.doneAt'), null);
  assert.equal(g.ev('G.stage.first'), false, 'не с первой — без бонуса');
  assert.ok(g.ev('JSON.stringify(G.stage.tally().rows)').includes('звёзд до цели'));
  g.step(60 * 3.5);
  assert.equal(g.ev('G.stage.key'), 'atoms', 'успел — дальше, к атомам');
});

test('успел с первой звезды — много очков сверху и строка в итогах', () => {
  const g = toStars();
  g.ev(IGN(.5));
  const s0 = g.ev('G.score');
  g.ev(NEED); g.ev('G.stage.seen.add("6,6"); G.stage.seen.add("8,8"); G.stage.seen.add("7,7"); G.stage.seen.add("4,4"); G.stage.seen.add("15,16"); G.stage.rs.syn = 1');
  g.step(5); g.ev('G.stage.blast()');
  assert.equal(g.ev('G.stage.first'), true);
  const mile = g.ev('G.stage.mile.st * STEP_PTS + G.stage.mile.star * STAR_PTS'), early = g.ev('G.stage.early * ST_NOVA_PTS');
  assert.ok(early > 0, 'взорвал раньше срока — очки за секунды до срока');
  assert.equal(g.ev('G.score') - s0 - mile - early, g.ev('ST_FIRST'), 'бонус первой звезды — сверх вех и секунд до срока');
  assert.ok(g.ev('ST_FIRST') >= 2 * g.ev('LVL_BONUS'));
  assert.ok(g.ev('JSON.stringify(G.stage.tally().rows)').includes('с первой звезды'));
});

// REVIEW_NEON_4 §4 п. 9 (решение автора): звёзд — не больше ST_TRIES; последняя догорела без цели — «Атомы» без бонуса,
// чего она не выковала, там приносит пыль соседних сверхновых (ветка урока 35 снова достижима)
test('предел кругов: третья звезда догорела без C, N, O — уровень кончился без бонуса, недостающее в «Атомах» — пылью', () => {
  const g = toStars();
  assert.equal(g.ev('ST_TRIES'), 3);
  const fail = () => { g.ev(IGN(.5)); g.ev('G.stage.life = G.stage.clock - G.stage.ignAt + .05'); g.step(10); assert.equal(g.ev('G.stage.failed'), true); g.step(60 * 3.5); };
  fail(); assert.equal(g.ev('G.stage.starN'), 1);
  g.ev('Spot.clear()');
  fail(); assert.equal(g.ev('G.stage.starN'), 2, 'третья звезда');
  assert.equal(g.ev('G.stage.lastStar()'), true);
  assert.equal(g.ev('Spot.on || Spot.q.some(s => s.txt === "Последняя звезда")'), true, 'последняя звезда — стоп-кадр');
  g.ev('Spot.clear()');
  g.ev(IGN(.5)); g.ev(give('6,6', 1)); g.ev('G.stage.seen.add("6,6")');
  g.ev('G.stage.life = G.stage.clock - G.stage.ignAt + .05'); g.step(10);
  assert.equal(g.ev('G.stage.failed'), true);
  const s0 = g.ev('G.score');
  g.step(60 * 3.5);
  assert.equal(g.ev('G.stage.key'), 'atoms', 'звёзд больше не будет — дальше, к атомам');
  assert.ok(g.ev('G.score') - s0 < g.ev('LVL_BONUS'), 'без бонуса уровня');
  assert.equal(g.ev('G.stage.fromStars'), true);
  assert.ok(g.ev('G.stage.alien.length') >= 1, `чего звезда не выковала — придёт пылью: ${g.ev('JSON.stringify(G.stage.alien)')}`);
  assert.match(g.ev('G.stage.origin'), /пыль соседних сверхновых/);
});

// ответ автора на REVIEW_FABLE_5 §5 в. 3: перебор во второй звезде стоит всего накопленного — пепел развеян
test('перебор у новой звезды развеивает пепел: C, N, O прошлой — простой газ', () => {
  const g = toStars();
  g.ev(IGN(1)); g.ev(give('6,6', 2));
  g.ev('G.stage.life = G.stage.clock - G.stage.ignAt + .05');
  g.step(10); g.step(60 * 3.5);
  g.ev('for (const q of G.stage.gas) if (q.m) { q.x = P.x + rnd(-1, 1); q.y = P.y + rnd(-1, 1); }');
  const n0 = g.ev('G.stage.gas.filter(q => q.m).length');
  assert.ok(n0 >= 2, 'пепел в облаке');
  g.ev('G.stage.blow({ x: P.x, y: P.y })');
  assert.equal(g.ev('G.stage.gas.filter(q => q.m).length'), 0, 'пепла не осталось');
  assert.ok(g.ev(`G.stage.floats.some(f => /пепел/.test(f.txt))`), 'игроку сказано, что пепел сдуло');
});
