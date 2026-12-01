// Первые удары «Частиц» без лишних подсказок (просьба 29.11): первая пара e⁻ e⁺ летит прямо и не аннигилирует, пока
// электрон не снят; первый глюон рукой — без кварков u/d (две струи гаснут: «Кварки I» — когда игрок создаст их явно).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function start() {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev('Cine.clear(); Spot.clear()');
  return g;
}
const tag = `o => o.sp + (o.anti ? '~' : '') + (o.calm ? ':calm' : '') + (o.veil ? ':veil' : '')`;
const hit = (g, lv) => g.ev(`(() => { const S = G.stage, E = S.lvE(${lv}) / 2; const a = S.mk('ph', false, P.x - .2, P.y, 0, E), b = S.mk('ph', false, P.x + .2, P.y, Math.PI, E);
  S.p.push(a, b); a.lv = b.lv = ${lv}; a.lvAt = b.lvAt = S.t; const before = new Set(S.p); S.collide(a, b); return JSON.stringify(S.p.filter(o => !before.has(o)).map(${tag})); })()`);
const hitL = (g, lv) => JSON.parse(hit(g, lv));

test('первая пара e⁻ e⁺ рукой: летят прямо и живут, пока электрон не снят', () => {
  const g = start();
  assert.deepEqual(hitL(g, 1).sort(), ['e:calm', 'e~:calm']);
  const dirs = () => g.ev(`JSON.stringify(G.stage.p.filter(o => o.sp === 'e').map(o => [o.dx, o.dy]))`), d0 = dirs();
  for (let i = 0; i < 20; i++) { g.step(30); g.ev('Spot.clear(); Cine.clear()'); }
  assert.equal(g.ev(`G.stage.p.filter(o => !o.dead && o.sp === 'e').length`), 2, 'не аннигилировали');
  assert.equal(dirs(), d0, 'не закрутились');
  assert.equal(g.ev(`G.stage.p.filter(o => !o.dead && o.sp === 'e').some(o => { P.x = o.x; P.y = o.y; o.born = 1; return G.stage.pickNext(null) === o; })`), false, 'поле их не берёт: не столкнуть рукой');
});

test('первый глюон рукой: кварки гаснут, в лавку и снимок не идут', () => {
  const g = start();
  const made = hitL(g, 4);
  assert.ok(made.includes('g'));
  assert.ok(made.filter(s => s !== 'g').every(s => s.endsWith(':veil')), made.join());
  assert.equal(g.ev('[...G.stage.handSp].join()'), 'g', 'u/d не «созданы руками»: «Кварки I» не в лавке');
  g.step(90);
  assert.equal(g.ev(`G.stage.p.filter(o => !o.dead && SM[o.sp].kind === 'quark').length`), 0, 'струи погасли');
});

// живая игра 30.11: в шаге «электрон» уходили зарядкой в глюон и кварки, а электрон потом встречали как первое столкновение
// урок 97: после электрона — до 3 ⚡ (мюон, тау), удар в полную силу — когда барьер пробит
test('до снимка электрона удар только в 1 ⚡; после снимка — до 3 ⚡; барьер пробит — все ступени', () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump(.9)); g.ev(PREP.light); g.ev(`Codex.see('ph')`); g.ev(PREP.hit);
  const hold = () => JSON.parse(g.ev(`(() => { const S = G.stage; S.en = 9; for (const o of S.p) if (!o.dead && S.isQ(o)) o.dead = true; update(1 / 60);
    const A = S.mk('ph', false, P.x + .5, P.y, 0, S.T), B = S.mk('ph', false, P.x - .5, P.y, Math.PI, S.T); A.born = B.born = 1; A.cd = B.cd = 2;
    mouse.clicked = true; mouse.down = true; __step(60 * 9); const r = { lv: S.focus.lv, en: S.en }; mouse.down = false; __step(5); Spot.clear(); Cine.clear(); return JSON.stringify(r); })()`));
  assert.equal(g.ev(`Codex.has('e')`), false);
  assert.deepEqual(hold(), { lv: 1, en: 8 }, 'дальше 1 ⚡ не заряжается и ⚡ не тратит');
  g.ev(`Codex.see('e')`);
  assert.equal(hold().lv, 3, 'электрон снят — зарядка до 3 ⚡');
  g.ev(`G.stage.wall.st = 2`);
  assert.equal(hold().lv, 4, 'барьер пробит — удар в полную силу');
});
