// Урок 242 (автор 05.12): шаги-исследования в «Частицах» — что родит удар, игрок узнаёт сам; закон глюонов не обязателен;
// бозон Хиггса — до массы: его снимок и застужает поле; белая тройка «Белого» сходится в белую частицу и тает.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const cur = g => g.ev('(G.stage.steps().find(s => !s.d) || {}).t');

test('эпоха Хиггса: массы нет, пока не снят бозон; шаг — «Исследовать максимальный удар глюонов», итог в рецепте — «?»', () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump(.9)); g.ev(PREP.light); g.ev(PREP.hit);
  g.ev(`(() => { ['ph', 'e', 'u', 'd', 'g', 'mu', 'ta'].forEach(k => Codex.see(k)); const S = G.stage; S.startEpoch(1); S.T = EPOCHS[1].startT; Cine.clear(); Spot.clear(); Beat.clear(); })()`);
  g.step(60 * 5);
  assert.equal(g.ev('G.stage.hig'), 0, 'поле само не застыло');
  assert.equal(g.ev('G.stage.higT'), -1);
  assert.equal(cur(g), 'Исследовать максимальный удар глюонов');
  assert.equal(g.ev(`G.stage.steps().find(s => !s.d).rx.r[0][0]`), '?', 'что родится — не сказано');
  assert.equal(g.ev(`G.stage.grabbable({ sp: 'e' })`), false, 'без массы вещество полем не взять');
  g.ev('Cine.clear(); Spot.clear()');
  const r = g.ev(`__hit('g', 'g', LV_N)`);
  assert.ok(r.born.includes('H'), `два глюона в полную силу родили бозон Хиггса до застывания: ${r.born}`);
  g.ev(`Codex.see('H'); Cine.clear(); Spot.clear()`); g.step(2);
  assert.ok(g.ev('G.stage.higT') >= 0, 'снят — поле застывает');
  g.step(60 * 4);
  assert.equal(g.ev('G.stage.hig'), 1);
  assert.equal(g.ev(`G.stage.grabbable({ sp: 'e' })`), true, 'с массой — взять можно');
  assert.equal(cur(g), 'Удержать вещество');
});

test('«Белое»: белая тройка — кварки сходятся WH_FX с, вспышка и «белое!» — в миг слияния, ✦ сразу', () => {
  const g = loadGame({ seed: 7 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light); g.ev(PREP.hit);
  g.ev(`(() => { const S = G.stage; S.pairs = 1; ['e', 'mu', 'ta', 'g', 'u', 'd'].forEach(k => Codex.see(k)); S.handSp.add('e'); S.wall.st = 2; S.need0 = ['u', 'd', 'e'];
    Known.add('done:light'); S.chap = 6.5; S.exCh = 6.5; S.exT = 99; Cine.clear(); Spot.clear(); })()`);
  g.step(1); g.ev('Spot.clear(); G.stage.wh.cd = 1e9');
  assert.equal(g.ev('G.stage.wh.st'), 1);
  const kn = g.ev('G.stage.kn');
  g.ev(`(() => { const S = G.stage; S.wh.q = [{ fl: 'u', col: 0 }, { fl: 'd', col: 1 }, { fl: 'u', col: 2 }]; S.whTrio(); })()`);
  assert.ok(g.ev('G.stage.kn') - kn >= g.ev('WH_PAY'), '✦ сразу');
  assert.equal(g.ev('G.stage.wh.fx.q.length'), 3, 'три кварка летят к центру');
  assert.equal(g.ev(`G.stage.floats.some(f => /белое!/.test(f.txt))`), false, '«белое!» — когда сойдутся');
  g.step(Math.ceil(60 * g.ev('WH_FX') * .5));
  assert.equal(g.ev('G.stage.wh.fx.b'), true, 'сошлись: вспышка');
  assert.equal(g.ev(`G.stage.floats.some(f => /белое!/.test(f.txt))`), true);
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(G.stage.wh.q)')), [], 'ячейки пусты: можно собирать следующую, пока тает');
});

test('эпоха 3: «Снять разные распады тяжёлых частиц» — любые DEC_GOAL разных, не по списку', () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump(.9)); g.ev(PREP.light);
  g.ev(`(() => { ['ph', 'e', 'u', 'd', 'g', 'H', 'W', 'Z', 'c', 's', 'mu', 'ta'].forEach(k => Codex.see(k)); const S = G.stage;
    S.startEpoch(2); S.higT = 99; S.hig = 1; S.T = EPOCHS[2].startT; S.need2 = ['b', 'c', 'ta']; Cine.clear(); Spot.clear(); Beat.clear(); })()`);
  const st = () => JSON.parse(g.ev('JSON.stringify(G.stage.steps().find(s => !s.d) || {})'));
  assert.equal(st().t, 'Снять разные распады тяжёлых частиц');
  assert.deepEqual(st().p, [0, g.ev('DEC_GOAL')]);
  assert.match(st().h, /^например, b/, 'совет — с чего начать');
  g.ev(`['mu', 's', 'Z'].forEach(k => G.stage.decSeen.add(k))`); // ни одного из need2
  assert.deepEqual(st().p, [3, 4]);
  g.ev(`G.stage.decSeen.add('W')`);
  assert.notEqual(st().t, 'Снять разные распады тяжёлых частиц', 'четыре разных — шаг сделан');
});

test('«Исследовать максимальный удар»: строка не называет итог — ни «три частицы», ни глюон (урок 246)', () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump(.9)); g.ev(PREP.light); g.ev(PREP.hit);
  const h = g.ev(`(() => { const S = G.stage; return S.steps0().find(s => s.t === 'Исследовать максимальный удар').h; })()`);
  assert.doesNotMatch(h, /три частицы|глюон/);
  assert.match(h, /Родится новая частица: .* по ней, чтобы сделать снимок/); // урок 281: без «Что родится? Узнай сам»
  assert.doesNotMatch(g.ev('String(G.stage.drawHint)'), /держать до \$\{zap\(LV_N\)\}: три частицы|кварк излучит глюон/);
});
