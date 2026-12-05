// «Молекулы»: насыщенное не из каталога — не тупик. Пропан, H₂C=N–OH и прочие настоящие вещества идут в бульон вполовину
// (не дороже M_SV_UNK_MAX), без открытия, ✦ и Кодекса; неустойчивое (O–O–O, N–O–O) через M_UNST с распадается на свободные
// атомы со стоп-кадром «Неустойчивое» (автор 02.12, урок 120)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toMols(seed = 3, last = 'molecules') {
  const g = loadGame({ mol0: true, seed, last });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'molecules') g.ev('advance(); G.trans = 99');
  g.step(120);
  g.ev(`G.stage.tide = () => {}; G.stage.autoChem = () => {}`);
  g.ev(`globalThis.__j = { S: G.stage,
    join(A, ia, B, ib, n = 1, src = 'hand') { const S = this.S; for (let a = 0; a < A.atoms[ia].b.length; a++) if (A.atoms[ia].b[a] < 0) for (let b = 0; b < B.atoms[ib].b.length; b++) if (B.atoms[ib].b[b] < 0) if (S.merge(A, ia, a, B, ib, b, src, n)) return A.dead ? B : A; return null; },
    at(el, x = 0) { const m = this.S.newMol(el, P.x + x, P.y + 400); m.age = 2; return m; },
    idx(M, el, k = 0) { return M.atoms.map((a, i) => a.el === el && a.b.some(x => x < 0) ? i : -1).filter(i => i >= 0)[k]; },
    hs(M, el, k) { for (let q = 0; q < k; q++) M = this.join(M, this.idx(M, el), this.at('H', 700 + q * 30), 0); return M; } }`);
  return g;
}
const J = (g, e) => JSON.parse(g.ev(`JSON.stringify(${e})`));

test('не из каталога: пропан рукой — в бульон вполовину, без открытия и ✦; разобрал — из бульона вышел', () => {
  const g = toMols();
  const r = J(g, `(() => { const { S } = __j, J = __j; for (const m of S.m) m.dead = true; S.m = []; S.floats = [];
    const kn = S.kn, found = S.found.length;
    let M = J.join(J.at('C'), 0, J.at('C', 30), 0); M = J.join(M, J.idx(M, 'C'), J.at('C', 60), 0);
    M = J.hs(M, 'C', 8);
    const it = S.soupList[S.soupList.length - 1];
    return { f: S.formula(M), free: S.freeSlots(M), id: S.ident(M), soup: S.st.soup, v: S.st.soupV, it: it && { f: it.f, unk: it.unk, v: it.v },
      kn: S.kn - kn, found: S.found.length - found, fl: S.floats.map(x => x.txt), full: S.soupVal(M, 'hand') }; })()`);
  assert.equal(r.f, 'C₃H₈'); assert.equal(r.free, 0); assert.equal(r.id, null, 'пропана в каталоге нет');
  assert.equal(r.soup, 1, 'пропан — в бульон');
  assert.deepEqual(r.it, { f: 'C₃H₈', unk: true, v: 225 }, '3 тяжёлых × 10 связей × 15 = 450, вполовину — 225');
  assert.equal(r.full, 450);
  assert.equal(r.kn, 0, 'без +15 ✦'); assert.equal(r.found, 0, 'без открытия');
  assert.ok(r.fl.includes('C₃H₈ · бульон +225'), r.fl.join(' | '));
  assert.ok(!r.fl.some(t => /не из бульона/.test(t)));
  // длинная цепь дешевле глицина (750): гексан — потолок M_SV_UNK_MAX
  assert.equal(g.ev(`G.stage.soupVal({ atoms: [...Array(6)].map(() => ({ el: 'C' })).concat([...Array(14)].map(() => ({ el: 'H' }))), bonds: [...Array(19)] }, 'hand', true)`), 300);
  // разобрал — минус
  g.ev(`(() => { const S = G.stage, M = S.m.find(m => !m.dead && m.atoms.length === 11); S.splitBond(M, M.bonds.findIndex(b => M.atoms[b[0]].el === 'H' || M.atoms[b[1]].el === 'H')); })()`);
  assert.equal(g.ev('G.stage.st.soup'), 0); assert.equal(g.ev('G.stage.st.soupV'), 0); assert.equal(g.ev('G.stage.soupList.length'), 0);
});

test('не из каталога: H₂C=N–OH — в бульон и «Органика» берёт его прочим соединением', () => {
  const g = toMols(3, 'organics');
  const r = J(g, `(() => { const { S } = __j, J = __j; for (const m of S.m) m.dead = true; S.m = [];
    let X = J.join(J.at('C', 500), 0, J.at('N', 530), 0, 2); X = J.join(X, J.idx(X, 'N'), J.at('O', 560), 0);
    X = J.join(X, J.idx(X, 'O'), J.at('H', 590), 0); X = J.join(X, J.idx(X, 'C'), J.at('H', 620), 0); X = J.join(X, J.idx(X, 'C'), J.at('H', 650), 0);
    return { f: S.formula(X), unst: S.unstable(X), soup: S.st.soup, list: S.soupList.map(x => [x.f, x.v, x.unk]) }; })()`);
  assert.equal(r.f, 'CH₃NO'); assert.equal(r.unst, false, 'N–O с водородом держится');
  assert.equal(r.soup, 1); assert.deepEqual(r.list, [['CH₃NO', 135, true]]);
  assert.match(g.ev('soupSvg(G.stage.soupList)'), />CH₃NO · 135</, 'портрет бульона — формула без названия');
  // переход: «Органика» считает соединения бульона (кроме фосфата) — неизвестное идёт основаниями, как прочее
  for (let k = 0; k < 5 && g.ev('G.stage.key') !== 'organics'; k++) { g.ev('advance(); G.trans = 99'); g.step(5); }
  assert.equal(g.ev('G.stage.key'), 'organics');
  assert.equal(g.ev('G.stage.fromSoup'), 1);
  assert.equal(g.ev('G.stage.phos'), 0);
});

test('неустойчивое: O–O–O распадается на свободные атомы через M_UNST с со стоп-кадром; перекись и гидразин держатся', () => {
  const g = toMols();
  // H–O–O–O–H: средний кислород между двумя O
  const r = J(g, `(() => { const { S } = __j, J = __j; for (const m of S.m) m.dead = true; S.m = [];
    let M = J.join(J.at('O'), 0, J.at('O', 30), 0); M = J.join(M, J.idx(M, 'O'), J.at('O', 60), 0); M = J.hs(M, 'O', 2);
    M.vx = M.vy = M.w = 0; globalThis.__X = M;
    return { f: S.formula(M), unst: S.unstable(M), soup: S.st.soup, spot: Spot.on || Spot.q.some(s => s.txt === 'Неустойчивое') }; })()`);
  assert.equal(r.f, 'H₂O₃'); assert.equal(r.unst, true); assert.equal(r.soup, 0, 'неустойчивое в бульон не идёт');
  assert.equal(r.spot, true, 'первый раз — стоп-кадр');
  const n0 = g.ev('G.stage.m.filter(m => !m.dead).length');
  g.ev('if (Spot.on) Spot.skip()'); g.step(60);
  assert.equal(g.ev('__X.dead'), false, 'секунду ещё держится');
  g.step(80);
  assert.equal(g.ev('__X.dead'), true, 'через M_UNST — распалось');
  assert.equal(g.ev(`G.stage.m.filter(m => !m.dead && m.atoms.length === 1).map(m => m.atoms[0].el).sort().join('')`), 'HHOOO', 'атомы свободны, не исчезли');
  assert.equal(g.ev('G.stage.m.filter(m => !m.dead).length'), n0 - 1 + 5);
  assert.ok(g.ev(`G.stage.floats.some(f => f.txt === 'H₂O₃ · неустойчиво')`));
  assert.equal(g.ev('G.stage.st.decay'), 1);
  // N–O–O тоже; держатся: H₂O₂, N₂H₄, NH₂OH, CH₃OOCH₃
  const u = J(g, `(() => { const { S } = __j, J = __j; for (const m of S.m) m.dead = true; S.m = [];
    let A = J.join(J.at('N'), 0, J.at('O', 30), 0); A = J.join(A, J.idx(A, 'O'), J.at('O', 60), 0);
    let P2 = J.join(J.at('O', 100), 0, J.at('O', 130), 0); P2 = J.hs(P2, 'O', 2);
    let N2 = J.join(J.at('N', 200), 0, J.at('N', 230), 0); N2 = J.hs(N2, 'N', 4);
    let HA = J.join(J.at('N', 300), 0, J.at('O', 330), 0); HA = J.hs(HA, 'N', 2); HA = J.hs(HA, 'O', 1);
    let PX = J.join(J.at('O', 400), 0, J.at('O', 430), 0); PX = J.join(PX, J.idx(PX, 'O'), J.at('C', 460), 0); PX = J.join(PX, J.idx(PX, 'O'), J.at('C', 490), 0);
    return [S.unstable(A), S.unstable(P2), S.ident(P2) && S.ident(P2).f, S.unstable(N2), S.ident(N2) && S.ident(N2).f, S.unstable(HA), S.unstable(PX)]; })()`);
  assert.deepEqual(u, [true, false, 'H₂O₂', false, 'N₂H₄', false, false]);
});

test('неустойчивое: успел разорвать лишнюю связь — оставшееся держится', () => {
  const g = toMols();
  g.ev(`(() => { const { S } = __j, J = __j; for (const m of S.m) m.dead = true; S.m = [];
    let M = J.join(J.at('O'), 0, J.at('O', 30), 0); M = J.join(M, J.idx(M, 'O'), J.at('O', 60), 0); M.vx = M.vy = M.w = 0; globalThis.__X = M; })()`);
  assert.equal(g.ev('__X.unst != null'), true);
  g.ev('if (Spot.on) Spot.skip(); G.stage.splitBond(__X, 0)');
  g.step(200);
  assert.equal(g.ev('__X.dead'), false, 'O–O осталось');
  assert.equal(g.ev('__X.unst'), null);
  assert.equal(g.ev('G.stage.st.decay'), 0);
});
