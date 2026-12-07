// Кодекс показывает, как объект выглядит в игре, со всеми вариациями (автор 02.12, урок 153)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

const at = key => {
  const g = loadGame({ seed: 4 });
  g.ev(`G.started = true; while (G.stage.key !== '${key}') { advance(); G.trans = 99; update(1 / 60); Cine.clear(); Spot.clear(); }`);
  g.ev(`globalThis.__snaps = 0; snap = (w, h, fn) => { fn(); __snaps++; return 'data:image/png;base64,' + __snaps; }; CX_IMG.clear(); SPRITES.clear()`);
  return g;
};

for (const key of ['particles', 'quarks', 'atoms', 'molecules', 'rna']) test(`у каждого объекта кодекса есть облик — с уровня «${key}»`, () => {
  const g = at(key);
  const r = JSON.parse(g.ev(`JSON.stringify(Object.keys(CX).flatMap(t => CX[t].items().filter(i => !i.gap).map(i => [i.k, cxLookList(i.k).map(x => x[1])])))`));
  for (const [k, l] of r) assert.ok(l.length >= 1, `нет облика: ${k}`);
  const by = Object.fromEntries(r);
  assert.equal(by.ph.length, g.ev('PH_CLS.length'), 'свет — по классам');
  assert.equal(by.g.length, 6, 'глюон — цвет и антицвет');
  assert.equal(by.u.length, 6, 'кварк — три цвета и три антицвета');
  assert.deepEqual(by.e, ['e⁻', 'e⁺']);
  assert.equal(by['h:meson'].length, 3); assert.equal(by['h:delta'].length, 2);
  assert.ok(by['a:6'].length >= 4, 'ядро, ионы, атом');
  assert.ok(by['m:H₂O'].some(n => /искра/.test(n)));
  assert.doesNotMatch(JSON.stringify(r), /—|undefined|NaN|справа|внизу/);
});

test('камера и экран после рисунка прежние; карточка несёт картинки; неоткрытое не показано', () => {
  const g = at('molecules');
  const b = g.ev('JSON.stringify([G.W, G.H, cam.x, cam.y, cam.z])');
  g.ev(`for (const t in CX) for (const i of CX[t].items()) if (!i.gap) cxLookList(i.k)`);
  assert.equal(g.ev('JSON.stringify([G.W, G.H, cam.x, cam.y, cam.z])'), b);
  assert.match(g.ev(`Codex.card({ ...CX.h.items()[0], st: 'on' })`), /Как выглядит[\s\S]*<img/); // протон — одна картинка: кварки по кругу (урок 279)
  assert.doesNotMatch(g.ev(`Codex.card({ ...CX.h.items()[0], st: 'off' })`), /<img/);
});

test('молекула в кодексе: связи и атомы сходятся с каталогом, атомы не слипаются', () => {
  const g = at('molecules');
  const r = JSON.parse(g.ev(`JSON.stringify(COMP.map(c => { const m = cxMol(c.f), cnt = {}; m.atoms.forEach(a => cnt[a.el] = (cnt[a.el] || 0) + 1);
    let d = 9; m.atoms.forEach((a, i) => m.atoms.forEach((b, j) => { if (j > i) d = Math.min(d, Math.hypot(a.lx - b.lx, a.ly - b.ly) / (CHEM[a.el].r + CHEM[b.el].r)); }));
    return [c.f, ckey(cnt) === ckey(c.c), +d.toFixed(2), m.atoms.every((a, i) => m.bonds.filter(b => b[0] === i || b[1] === i).length === VAL[a.el])]; }))`));
  for (const [f, ok, d, val] of r) { assert.ok(ok, `${f}: состав`); assert.ok(val, `${f}: валентность`); assert.ok(d > .5, `${f}: атомы слиплись ${d}`); }
});
