// Кадр-эталон снова решает (REVIEW_NEON_6 §4 п. 11, тема Д; урок 134): «Фронт» и его пары — от refZ(), ★ нейтронов
// «Ядер» — по inRef, «Атомы» (счёт «рядом», приток ионов и электронов) — от эталона, torFeed — от refRadius(),
// «Мир РНК» — камера в луже, стрелки к своим матрицам; #uni — над строками уровня по restH().
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadGame, PREP } from './harness.mjs';

const toStage = (key, seed = 3) => {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  for (let i = 0; i < 9 && g.ev('G.stage.key') !== key; i++) g.ev('advance(); G.trans = 99');
  g.step(120); g.ev('Cine.clear(); Spot.clear()');
  return g;
};

test('«Частицы»: край фронта не зависит от зума игрока', () => {
  const g = loadGame({ seed: 3 }); g.ev(PREP.start);
  const d = JSON.parse(g.ev(`(() => { const S = G.stage; S.frt.nx = 1; S.frt.ny = 0; const out = [];
    for (const k of [2.2, 1, .55]) { cam.z = refZ() * k; out.push(+S.frtD().toFixed(3)); } return JSON.stringify(out); })()`));
  assert.equal(new Set(d).size, 1, JSON.stringify(d));
});

test('«Ядра»: распад чужого нейтрона в кадре-эталоне ★ судит, даже если экран увеличен и его не видно', () => {
  const g = toStage('nuclei');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; const [hw] = halfView(refZ()); cam.z = refZ() * 3;
    const o = S.mk(0, 1, cam.x + hw * .9, cam.y, 0, 0); o.mine = false; const vis = onScreen(...W2S(o.x, o.y), 0);
    S.st.decayed = 0; S.decayN(o); return JSON.stringify({ vis, dec: S.st.decayed }); })()`));
  assert.deepEqual(r, { vis: false, dec: 1 });
});

test('«Атомы»: «сколько не хватает» не зависит от зума', () => {
  const g = toStage('atoms');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage, out = []; for (const k of [2.5, 1, .5]) { cam.z = refZ() * k; out.push(AT_NEED.map(Z => S.shortOf(Z)).join(',')); } return JSON.stringify(out); })()`));
  assert.equal(new Set(r).size, 1, JSON.stringify(r));
});

test('torFeed — от кадра-эталона, не от зума', () => {
  assert.match(readFileSync(new URL('../js/core.js', import.meta.url), 'utf8'), /function torFeed\([^)]*\) \{\n  const far = refRadius\(\) \* \.6;/);
});

test('«Мир РНК»: камера не уходит из лужи; к своим матрицам за кадром — стрелки', () => {
  const g = toStage('rna');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; S.ch = []; P.x = S.C.x + O_POOL * 3; P.y = S.C.y; S.update(1 / 60, true);
    const d = Math.hypot(P.x - S.C.x, P.y - S.C.y);
    P.x = S.C.x; P.y = S.C.y; cam.x = P.x; cam.y = P.y; const c = S.newChain(['A', 'G', 'C', 'U', 'G'], S.C.x + O_POOL * .7, S.C.y, 0, true, 0); c.age = 9;
    let got = null; const f = edgeArrows; edgeArrows = (p, n, sc) => { if (p.length) got = p.length; return f(p, n, sc); };
    S.overlay(1); edgeArrows = f; return JSON.stringify({ d, lim: O_POOL * O_CAM, got, restH: S.restH() }); })()`));
  assert.ok(r.d <= r.lim + 1e-6, JSON.stringify(r));
  assert.equal(r.got, 1, 'стрелка к своей матрице');
  assert.ok(r.restH >= 40);
});
