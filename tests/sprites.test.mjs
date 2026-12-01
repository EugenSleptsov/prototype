// Спрайты частиц на экранах открытий и законов (урок 106, автор: «все такие экраны надо сопроводить фактическим
// спрайтом того, что используется в игре»): схема реакции несёт облик частицы; без холста (vm) — просто значки.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

test('спрайты: схема несёт облик частиц — свет обоих созданных классов, кварки цветом, глюон; без холста — значки как были', () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump());
  g.ev('G.stage.inf.made = [2, 1]');
  assert.equal(g.ev('JSON.stringify(G.stage.rxOf("ph").r.map(x => x[2].pc))'), '[0,1]', 'поле → мягкий и жёсткий γ');
  assert.equal(g.ev('JSON.stringify(G.stage.rxOf("u").l.map(x => x[2].sp))'), '["ph","g"]');
  assert.equal(g.ev('JSON.stringify(G.stage.rxOf("u").r.map(x => [x[2].sp, x[2].anti]))'), '[["u",false],["u",true]]');
  const look = g.ev('(() => { const S = G.stage, a = S.mk("d", true, 0, 0, 0, 1, 2); a.dead = true; return S.rx([a], [a], 1).l[0][2]; })()');
  assert.equal(look.sp, 'd'); assert.equal(look.anti, true); assert.equal(look.col, 2);
  assert.equal(g.ev('sprImg({ sp: "ph", pc: 1 })'), '', 'в vm холста нет — без картинки');
  assert.match(g.ev('rxHtml(G.stage.rxOf("u"), "u")'), /<span class="cs boson">γ<\/span>/);
  assert.equal(g.ev('typeof G.stage.lawSpr("q1")'), 'string');
});
