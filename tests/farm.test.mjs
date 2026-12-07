// Второе ревью, № 2, № 3, № 14: фермы очков и ✦ закрыты, закон не проходит уровень сам, Кодекс подсказывает состав.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toStage(key, seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== key) g.ev('advance(); G.trans = 99');
  return g;
}

test('фермы: законы Вселенной платят, пока игрок здесь (AFK на ×4 копилку не растит)', () => {
  const g = toStage('quarks');
  const k0 = g.ev('G.stage.kn');
  g.ev(`G.inT = G.T; Uni.pay(G.stage, 'x', 5)`);
  assert.equal(g.ev('G.stage.kn'), k0 + 5);
  g.ev(`G.inT = G.T - UNI_AFK - 1; Uni.pay(G.stage, 'x', 5)`);
  assert.equal(g.ev('G.stage.kn'), k0 + 5, 'игрока нет дольше UNI_AFK — не платят');
  g.ev(`G.stage.uni = [{ k: 'x', ic: '·', name: 'тест', lv: 1, rate: 6, acc: 0, kn: 0, en: 0, n: 0, t0: G.T, fl: G.T, log: [] }]; Uni.render(document.getElementById('uni'))`);
  assert.match(g.ev(`document.getElementById('uni').innerHTML`), /ждут тебя/);
});

test('Кодекс: неоткрытая молекула подсказывает элементы и число атомов (не формулу)', () => {
  const g = loadGame();
  assert.equal(g.ev(`molHow({ c: { H: 2, O: 1 } })`), 'Нужны H и O, всего 3 атома.');
  assert.equal(g.ev(`molHow({ c: { H: 2 } })`), 'Только H, всего 2 атома.');
  assert.match(g.ev(`molHow({ c: { C: 1, O: 2 }, mb: 2 })`), /^Нужны C и O, всего 3 атома\. Нужна двойная связь/);
  assert.equal(g.ev(`molHow({ c: { C: 2, H: 6, O: 1 } })`), 'Нужны C, H и O, всего 9 атомов.');
});
