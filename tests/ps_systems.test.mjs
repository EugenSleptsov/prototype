// Фосфор и сера во всех системах (REVIEW_NEON_6 §4 п. 5, тема Г; урок 128). «Звёзды»: закон до шага фосфора, один
// список ядер звезды (made, reborn, tally, Кодекс), протон из ³¹P — снаружи, предупреждение «фосфор уйдёт в серу»,
// ★ «лёгкая» не в паре с «быстрее»; «Атомы»: ELEM до S, P и S в Кодексе; «Молекулы»: счётчик не прячет HPO₃ / H₂S,
// буква S тёмная, факты H₂S и HPO₃ в Кодексе.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const toStage = (key, seed = 3) => {
  const g = loadGame({ mol0: true, seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  for (let i = 0; i < 9 && g.ev('G.stage.key') !== key; i++) g.ev('advance(); G.trans = 99');
  g.step(240);
  g.ev('Cine.clear(); Spot.clear()');
  return g;
};
const IGN = `(() => { const S = G.stage; S.gas = S.gas.filter(q => !inView(q.x, q.y, 3)); const n = Math.round(lerp(S.lo, S.hi, .5));
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * 1.2; S.gas.push(S.puff(P.x + Math.cos(a) * d, P.y + Math.sin(a) * d, 0, 0, 1)); }
  S.ignite(P.x, P.y, .5); })()`;

test('«Звёзды»: закон «Звёздный синтез» — шагом раньше фосфора', () => {
  const g = toStage('stars');
  const t = g.ev('JSON.stringify(G.stage.steps().map(s => s.t))');
  const L = JSON.parse(t), law = L.findIndex(s => /Звёздный синтез/.test(s)), ph = L.indexOf('Сделать фосфор');
  assert.ok(law >= 0 && ph > law, t);
});

test('«Звёзды»: O + O → ³¹P — протон рождается снаружи фосфора; последний нужный ³¹P — пунктир предупреждает', () => {
  const g = toStage('stars'); g.ev(IGN);
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; S.o = S.o.filter(o => !inView(o.x, o.y, 4));
    const a = S.mk(8, 8, P.x - 2, P.y, 0, 0), b = S.mk(8, 8, P.x, P.y, 0, 0); a.age = b.age = 1;
    const v = (S.vBar(a, b) + S.vMax(a, b)) / 2; S.collide(a, b, v, 'hand');
    const ph = S.o.find(o => !o.dead && nkey(o) === '15,16'), p = S.o.find(o => !o.dead && nkey(o) === '1,0' && Math.hypot(o.x - ph.x, o.y - ph.y) < 6);
    const q = S.mk(1, 0, ph.x + 5, ph.y, 0, 0); q.age = 1;
    const j = S.judge(q, ph, (S.vBar(q, ph) + S.vMax(q, ph)) / 2);
    return JSON.stringify({ d: Math.hypot(p.x - ph.x, p.y - ph.y), rad: ph.rad, label: j.label, made: S.made.hand }); })()`));
  assert.ok(r.d > r.rad, `протон в ${r.d.toFixed(2)} от центра, радиус ³¹P ${r.rad.toFixed(2)}`);
  assert.match(r.label, /^→ ³²S · фосфор уйдёт в серу/, r.label);
  assert.equal(r.made, 1, '³¹P в счёте выкованного');
});

test('«Звёзды»: ³²S и ³¹P в пепле новой звезды — пепел, а не облачко гелия; итог и Кодекс знают серу', () => {
  const g = toStage('stars'); g.ev(IGN);
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; for (const [Z, N] of [[16, 16], [15, 16]]) { const o = S.mk(Z, N, P.x + 1, P.y, 0, 0); o.age = 1; }
    S.reborn(); return JSON.stringify({ m: S.gas.filter(q => q.m).map(q => q.m), tally: S.tally().rows.map(r => r[0]).join('|'), nuc: NUC_ORDER.includes('16,16') && NUC_ORDER.includes('15,16'), fact: !!NUC_FACT['16,16'] }); })()`));
  assert.ok(r.m.includes('16,16') && r.m.includes('15,16'), JSON.stringify(r.m));
  assert.match(r.tally, /³²S/);
  assert.ok(r.nuc && r.fact, 'P и S в Кодексе ядер');
});

test('«Звёзды»: ★ «лёгкая звезда» не выпадает в паре ни с «тяжелее 40», ни с «быстрее»', () => {
  const g = toStage('stars');
  const bad = g.ev(`(() => { let n = 0; for (let i = 0; i < 400; i++) { const t = pickStars(G.stage.starPool()).map(s => s.t).join('|');
    if (/лёгкая/.test(t) && /(тяжелее|быстрее)/.test(t)) n++; } return n; })()`);
  assert.equal(bad, 0);
});

test('«Атомы»: P и S — фосфор и сера (не «магний»), в Кодексе атомов', () => {
  const g = toStage('atoms');
  assert.equal(g.ev('elemOf(15)[1] + "," + elemOf(16)[1] + "," + elemOf(16)[0]'), 'Фосфор,Сера,S');
  assert.equal(g.ev('ATOM_ORDER.includes(15) && ATOM_ORDER.includes(16) && !!ATOM_INFO[15] && !!ATOM_INFO[16]'), true);
});

test('«Молекулы»: HPO₃ и H₂S в счётчике первыми и на узком экране; факты в Кодексе', () => {
  const g = toStage('molecules');
  const rows = JSON.parse(g.ev(`(() => { const S = G.stage; S.found = COMP.map(x => x.f); return JSON.stringify(S.countRows(M_CNT_N).map(r => r.sym)); })()`));
  assert.deepEqual(rows.slice(0, 2).sort(), ['HPO₃', 'H₂S'].sort(), rows.join(' '));
  assert.equal(g.ev(`!!MOL_FACT['HPO₃'] && !!MOL_FACT['H₂S']`), true);
});
