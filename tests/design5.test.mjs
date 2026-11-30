// REVIEW_DESIGN §5 п. 5, «Частицы»: запас «Кварки I» не засчитывается за тройки вручную; «Асимметрия», раз появившись,
// не пропадает из лавки; быстрый тап по взятой полем паре — снимок, а не удар; ★ «до конца без ошибок» эпохи 4
// засчитаны в миг победы и после неё не теряются
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toField() {
  const g = loadGame();
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light); g.ev(`Codex.see('ph'); Cine.clear(); Spot.clear()`);
  return g;
}
const cpInShop = `G.stage.resList().some(r => r.k === 'cp')`;

test('эпоха 4: запас Вселенной — не «вручную»; «Асимметрия» появляется от своих двух троек и не пропадает', () => {
  const g = toField();
  g.ev(`G.stage.udRes = ['u', 'u', 'd', 'u', 'd', 'd']; G.stage.stock = 0; G.stage.stockQ = []; G.stage.startEpoch(3)`);
  assert.equal(g.ev('baryonTrios(G.stage.stockQ)'), 2, 'запас — две готовые тройки');
  assert.equal(g.ev('G.stage.handTrios()'), 0, '…но не вручную');
  assert.equal(g.ev(cpInShop), false, 'закона ещё нет: руками не сложено');
  g.ev(`for (const fl of ['u', 'u', 'd', 'u', 'd', 'd']) G.stage.stockQ.push({ fl, col: G.stage.stockQ.filter(q => !q.res).length % 3 })`);
  assert.equal(g.ev('G.stage.handTrios()'), 2);
  assert.equal(g.ev(cpInShop), true, 'две тройки руками — закон в лавке');
  g.ev(`G.stage.stockQ = G.stage.stockQ.filter(q => q.res)`); // антикварки съели ручные тройки
  assert.equal(g.ev(cpInShop), true, 'закон не пропал');
});

test('быстрый тап, когда поле уже взяло пару, — снимок: пара отпущена без удара', () => {
  const g = toField();
  g.ev(`(() => { const S = G.stage; S.p = S.p.filter(o => Math.hypot(o.x - P.x, o.y - P.y) > 3);
    const a = S.mk('ph', false, P.x + .3, P.y, 0, 1), b = S.mk('ph', false, P.x - .3, P.y, Math.PI, 1);
    a.cap = b.cap = true; S.focus = { cap: [a, b], q: 0, E: 0, lv: 1, ang: 0, t: 0 }; S.holding = true; S.hold = .2; globalThis.__ab = [a, b];
    globalThis.__n0 = S.p.length; mouse.down = false; S.input(1 / 60); })()`);
  assert.equal(g.ev('G.stage.focus'), null);
  assert.ok(g.ev('__ab.every(o => !o.dead)'), 'фотоны живы: удара не было');
  assert.equal(g.ev('G.stage.p.length'), g.ev('__n0'), 'ничего не родилось');
});

test('эпоха 4 выиграна: «антикварки не съели» засчитана сразу, съеденный потом кварк её не отнимает', () => {
  const g = toField();
  g.ev(`G.stage.startEpoch(3); G.stage.stars = [{ t: 'антикварки не съели ни одного', bad: () => G.stage.st.eaten > 0, atEnd: true, st: 0 }]`);
  g.ev('G.stage.epDone = true; G.stage.failed = false; G.stage.tickStars(false)');
  assert.equal(g.ev('G.stage.stars[0].st'), 1);
  g.ev('G.stage.st.eaten = 1; G.stage.tickStars(false)');
  assert.equal(g.ev('G.stage.stars[0].st'), 1);
});
