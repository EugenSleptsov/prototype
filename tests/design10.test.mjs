// REVIEW_DESIGN §5 п. 10 и ответы автора 30.11: призрак удара шаром в «Адронах» показывает только бросок, который
// и правда долетит (борт отражает шар внутрь, тело на пути перехватит); «Нуклеосинтез» в «Ядрах» — не шаг задания,
// закон по желанию в лавке (вариант B)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function to(key, seed = 5) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== key) g.ev('advance(); G.trans = 99');
  if (key === 'quarks') g.ev('G.stage.skipChapters()');
  g.step(30);
  return g;
}
const empty = g => g.ev(`(() => { const S = G.stage; S.o = []; S.pi = []; S.floats = []; S.stuck = () => false; S.cueC = null; P.vx = P.vy = 0; })()`);
const B = (name, q, dx = 0, dy = 0) => `globalThis.${name} = G.stage.mk(${JSON.stringify(q.map(([col, fl]) => ({ col, fl, anti: false })))}, G.stage.C.x + ${dx}, G.stage.C.y + ${dy}); ${name}.age = 9; ${name}.vx = ${name}.vy = 0`;
const NUC = [[0, 'u'], [1, 'd'], [2, 'd']];
const pick = g => g.ev('(() => { G.stage.cueC = null; const c = G.stage.cueShow(); return c ? [c.q === __a ? "a" : c.q === __b ? "b" : "?", c.cold].join() : null; })()');

test('призрак шара: замерзающий за краем — первая цель и для шара изнутри (урок 149); цель за чужим телом — не показывается', () => {
  const g = to('quarks'); empty(g);
  const R = g.ev('G.stage.hotR()');
  g.ev(B('__n', NUC, 0, R - 2.2)); g.ev('__n.byHand = true');
  g.ev(B('__a', [[0, 'u']], 0, R + 1)); // в холоде прямо за краем: шар изнутри достаёт
  g.ev(B('__b', [[1, 'u']], 0, R - 4.6)); // в тепле, ближе к центру: путь свободен, толчок не в холод
  assert.equal(g.ev('G.stage.inCold(__a)'), true);
  assert.equal(pick(g), 'a,true', 'замерзающий за краем — первым');
  g.ev('__a.dead = true; G.stage.o = G.stage.o.filter(o => !o.dead)');
  assert.equal(pick(g), 'b,false');
  g.ev(B('__w', NUC, 0, R - 3.4)); // белое тело на пути к __b
  assert.equal(pick(g), null, 'путь перехвачен — показа нет');
});

test('призрак шара: шар снаружи за краем летит свободно — замерзающий показан первым, «вернёт в тепло»', () => {
  const g = to('quarks'); empty(g);
  const R = g.ev('G.stage.hotR()');
  g.ev(B('__n', NUC, R + 2.6)); g.ev('__n.byHand = true');
  g.ev(B('__a', [[0, 'u']], R + 1));
  g.ev(B('__b', [[1, 'u']], R + 2.6, 2.4));
  assert.equal(pick(g), 'a,true');
});

test('«Ядра»: закона «Нуклеосинтез» нет в задании, в лавке — по желанию; шаг гелия говорит о законе', () => {
  const g = to('nuclei', 3);
  g.ev('G.stage.seen.add("2,2")');
  assert.ok(!g.ev('G.stage.steps().some(s => /Нуклеосинтез/.test(s.t))'), 'шага закона нет');
  assert.equal(g.ev('G.stage.steps().length'), 3);
  const it = g.ev('G.stage.shopItems()[0]');
  assert.equal(it.name, 'Нуклеосинтез'); assert.equal(it.pri, false, 'не «для задания»'); assert.ok(!it.opt, 'обычная кнопка, не второстепенная (урок 133)');
  assert.match(g.ev(`G.stage.steps().find(s => s.t === 'Набрать 25 % гелия').h`), /Не успеваешь\? Сформируй закон «Нуклеосинтез»/);
  assert.doesNotMatch(g.ev('G.stage.steps().map(s => s.h).join()'), /—/);
});
