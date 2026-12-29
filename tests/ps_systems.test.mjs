// Фосфор и сера во всех системах (REVIEW_NEON_6 §4 п. 5, тема Г; урок 128). «Звёзды»: один
// список ядер звезды (made, reborn, tally, Кодекс), протон из ³¹P — снаружи, предупреждение «фосфор уйдёт в серу»,
// ★ «лёгкая» не в паре с «быстрее»; «Атомы»: ELEM до S, P и S в Кодексе; «Молекулы»: счётчик не прячет HPO₃ / H₂S,
// буква S тёмная, факты H₂S и HPO₃ в Кодексе.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const toStage = (key, seed = 3) => {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  for (let i = 0; i < 9 && g.ev('G.stage.key') !== key; i++) g.ev('advance(); G.trans = 99');
  g.step(240);
  g.ev('Cine.clear(); Spot.clear()');
  return g;
};
test('«Звёзды»: ³²S и ³¹P в пепле новой звезды — пепел, а не облачко гелия; итог и Кодекс знают серу', () => {
  const g = toStage('stars'); g.ev('G.stage.cheat(); for (const o of G.stage.o) o.dead = true; G.stage.o = []');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; for (const [Z, N] of [[16, 16], [15, 16]]) { const o = S.mk(Z, N, P.x + 1, P.y, 0, 0); o.age = 1; }
    S.reborn(); return JSON.stringify({ m: S.gas.filter(q => q.m).map(q => q.m), tally: S.tally().rows.map(r => r[0]).join('|'), nuc: NUC_ORDER.includes('16,16') && NUC_ORDER.includes('15,16'), fact: !!NUC_FACT['16,16'] }); })()`));
  assert.ok(r.m.includes('16,16') && r.m.includes('15,16'), JSON.stringify(r.m));
  assert.match(r.tally, /³²S/);
  assert.ok(r.nuc && r.fact, 'P и S в Кодексе ядер');
});

test('«Атомы»: P и S — фосфор и сера (не «магний»), в Кодексе атомов', () => {
  const g = toStage('atoms');
  assert.equal(g.ev('elemOf(15)[1] + "," + elemOf(16)[1] + "," + elemOf(16)[0]'), 'Фосфор,Сера,S');
  assert.equal(g.ev('ATOM_ORDER.includes(15) && ATOM_ORDER.includes(16) && !!ATOM_INFO[15] && !!ATOM_INFO[16]'), true);
});

