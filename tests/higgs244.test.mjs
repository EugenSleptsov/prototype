// Урок 244 (автор 05.12): поле Хиггса растекается кругами от мест, где рукой рождён бозон Хиггса; вне круга массы нет.
// Вызов главы 4 — «Хиггс» (сам вызов — в finals.test.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const toH = () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump(.9)); g.ev(PREP.light); g.ev(PREP.hit);
  g.ev(`(() => { ['ph', 'e', 'u', 'd', 'g', 'mu', 'ta'].forEach(k => Codex.see(k)); const S = G.stage; S.startEpoch(1); S.T = EPOCHS[1].startT; Cine.clear(); Spot.clear(); Beat.clear(); })()`);
  g.step(60);
  return g;
};

test('первый круг поля встаёт там, где бозон Хиггса снят, а не где родился; без снимка поля нет; Вселенная сама кругов не ставит (урок 343)', () => {
  const g = toH();
  g.ev('P.x = 3; P.y = -2; cam.x = 3; cam.y = -2');
  const r = g.ev(`__hit('g', 'g', LV_N)`);
  assert.ok(r.born.includes('H'));
  assert.equal(g.ev('G.stage.hg.z.length'), 0, 'родился — поля ещё нет'); assert.equal(g.ev('G.stage.higT'), -1);
  // бозон улетел, игрок догнал и снял его там
  g.ev(`(() => { const S = G.stage; S.p = S.p.filter(o => o.sp === 'H'); const o = S.p[0]; o.x = 9; o.y = 4; o.born = 1; o.sp === 'H' && (o.life = 99); P.x = 9.2; P.y = 4; cam.x = P.x; cam.y = P.y; P.vx = P.vy = 0; mouse.has = false; S.en = 5; S.shotCd = 0; S.snapshot(); })()`);
  assert.ok(g.ev(`Codex.has('H')`), 'снят');
  g.ev('Cine.clear(); Spot.clear()'); g.step(60 * 4);
  const z = JSON.parse(g.ev('JSON.stringify(G.stage.hg.z)'));
  assert.equal(z.length, 1); assert.ok(Math.hypot(z[0].x - 9, z[0].y - 4) < .1, `круг — у места снимка: ${z[0].x}, ${z[0].y}`);
  assert.ok(z[0].r > g.ev('HG_R0'), 'снят — растёт'); assert.ok(g.ev('G.stage.hgLive()'));
  g.ev(`(() => { const S = G.stage, a = S.mk('g', false, 20, 20, 0, 3), b = S.mk('g', false, 20, 20, Math.PI, 3); a.born = b.born = 1; S.collide(a, b, true); })()`);
  assert.equal(g.ev('G.stage.hg.z.length'), 1, 'бозон от Вселенной — без круга');
});

test('круг поля — стоп-кадр «Поле Хиггса»: и круг, и масса, и что с ней делать (урок 321: отдельного кадра «Масса» нет)', () => {
  const g = toH();
  g.ev(`__hit('g', 'g', LV_N)`); g.ev(`Codex.see('H'); Cine.clear(); Spot.clear()`);
  let seen = null;
  for (let i = 0; i < 60 * 30 && !seen; i++) { g.play(1); if (g.ev('Spot.on')) seen = g.ev('Spot.txt'); if (g.ev('Cine.stop')) g.ev('Cine.skip()'); }
  assert.equal(seen, 'Поле Хиггса');
  assert.match(g.ev('Spot.sub'), /Внутри золотого круга[\s\S]*есть масса[\s\S]*зажми у частицы[\s\S]*веди её за собой/);
});

test('шагу нужно вещество, а детектор вне поля — надпись «вернись в золотой круг»', () => {
  const g = toH();
  g.ev(`__hit('g', 'g', LV_N)`); g.ev(`Codex.see('H'); Cine.clear(); Spot.clear()`); g.step(60 * 4);
  g.ev(`(() => { Known.add('spot:Поле Хиггса'); const S = G.stage, c = S.hg.z[0]; P.x = c.x + c.r + 8; P.y = c.y; cam.x = P.x; cam.y = P.y; })()`);
  assert.equal(g.ev('(G.stage.steps().find(s => !s.d) || {}).t'), 'Удержать вещество');
  g.step(60 * (g.ev('HG_OUT') + 1));
  assert.ok(g.ev(`G.stage.capts.some(c => /нет поля Хиггса/.test(c.txt))`), 'надпись есть');
  assert.ok(g.ev('!!G.stage.hgNear()'), 'ближайший круг известен: к нему — стрелка');
});
