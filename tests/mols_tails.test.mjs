// «Молекулы»: ослабил кратную связь — у обоих атомов отрастает хвост сбоку (свободная связь в боковом слоте, а не в слоте
// «на соседа», где её прячет оставшаяся связь), и в этот хвост можно бросить (автор 02.12, урок 118)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toMols(seed = 3) {
  const g = loadGame({ mol0: true, seed, last: 'molecules' });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'molecules') g.ev('advance(); G.trans = 99');
  g.step(240);
  g.ev('G.stage.tide = () => {}; G.stage.autoChem = () => {}');
  return g;
}
// пара X ≡/= Y кратности n посреди пустого поля; потом ослабить по одной, как игрок (зажать на середине связи — lp)
const pair = (a, b, n) => `(() => { const S = G.stage; for (const m of S.m) m.dead = true; S.m = [];
  const A = S.newMol('${a}', P.x, P.y), B = S.newMol('${b}', P.x + 12, P.y); A.age = B.age = 2; A.w = B.w = 0;
  A.a = -A.atoms[0].base; B.a = Math.PI - B.atoms[0].base; A.wp = [S.wpos(A, 0)]; B.wp = [S.wpos(B, 0)];
  S.merge(A, 0, 0, B, 0, 0, null, ${n}); const M = S.m.find(m => !m.dead); M.w = 0; globalThis.__M = M; return S.order(M, 0, 1); })()`;
// у каждого атома пары: связь «на соседа» занята (по ней стоит геометрия), а каждая свободная — не ближе 30° к соседу
const tails = `(() => { const S = G.stage, M = __M, out = [];
  for (const [i, j] of [[0, 1], [1, 0]]) { const p = M.wp[i], q = M.wp[j], d = Math.atan2(q[1] - p[1], q[0] - p[0]);
    const free = M.atoms[i].b.map((x, k) => x < 0 ? Math.abs(angDiff(S.slotAng(M, i, k), d)) : null).filter(x => x !== null);
    const dir = M.atoms[i].b.findIndex((x, k) => Math.abs(angDiff(S.slotAng(M, i, k), d)) < .05);
    out.push({ el: M.atoms[i].el, free: free.length, minDeg: Math.round(Math.min(...free) * 57), dirTaken: dir >= 0 && M.atoms[i].b[dir] === j }); }
  return out; })()`;
const weaken = `(() => { const S = G.stage, M = __M, p = M.wp[0], q = M.wp[1]; return S.lp(M, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); })()`;

for (const [a, b, n] of [['N', 'N', 3], ['C', 'C', 3], ['C', 'N', 3], ['C', 'O', 2], ['O', 'O', 2], ['P', 'O', 2], ['C', 'C', 2]]) {
  test(`хвосты связей: ${a}${n === 3 ? '≡' : '='}${b} — ослабить по одной, свободные связи сбоку`, () => {
    const g = toMols();
    assert.equal(g.ev(pair(a, b, n)), n);
    for (let k = n - 1; k >= 1; k--) {
      assert.equal(g.ev(weaken), true);
      assert.equal(g.ev('G.stage.order(__M, 0, 1)'), k);
      for (const t of g.ev(tails)) {
        assert.ok(t.dirTaken, `${t.el}: связь на соседа должна остаться занятой (${JSON.stringify(t)})`);
        assert.ok(t.minDeg >= 30, `${t.el}: свободная связь спрятана в линии связи, ${t.minDeg}°`);
      }
    }
  });
}

test('хвосты связей: в отросший хвост можно бросить — H садится в боковую связь после N≡N → N=N', () => {
  const g = toMols();
  g.ev(pair('N', 'N', 3)); g.ev(weaken);
  // H — в свободную связь первого азота, по её направлению
  const ok = g.ev(`(() => { const S = G.stage, M = __M, k = M.atoms[0].b.findIndex(x => x < 0), th = S.slotAng(M, 0, k), p = M.wp[0];
    const H = S.newMol('H', p[0] + Math.cos(th) * 26, p[1] + Math.sin(th) * 26); H.age = 2; H.w = 0; M.vx = M.vy = M.w = 0;
    S.hold(H); H.held = false; const pr = S.predict(H, -Math.cos(th) * 40, -Math.sin(th) * 40); S.launch(H, -Math.cos(th) * 40, -Math.sin(th) * 40);
    globalThis.__H = H; return pr.label; })()`);
  assert.equal(ok, 'связь H–N');
  for (let i = 0; i < 120 && !g.ev('__H.dead'); i++) g.ev('__M.w = 0; update(1 / 60)');
  assert.equal(g.ev('__H.dead'), true, 'H связался');
  assert.equal(g.ev(`G.stage.m.find(m => !m.dead && m.atoms.length === 3).atoms.map(a => a.el).sort().join('')`), 'HNN');
});
