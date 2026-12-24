// REVIEW_NEON_4 §4 п. 10, «Частицы»: ★ не про пролог (№5); шаг «соединить: электрон»
// закрывает только электрон (№8); тройка щита — нуклон, не uuu, «+12 %» — правда (№9); в эпохе 4 поднятый щит —
// всегда щит, мёртвой зоны 0,35–0,43 с нет (упущено).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const lit = () => { const g = loadGame({ seed: 3 }); g.ev(PREP.start); g.ev(PREP.pump()); g.ev('Cine.clear(); Spot.clear()'); return g; };
function ep4() {
  const g = loadGame({ seed: 3, storage: { 'proto.known': JSON.stringify(['chap:9']) } });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev(`Cine.clear(); Spot.clear(); G.stage.startEpoch(3); Cine.clear(); Spot.clear(); G.stage.T = 3`);
  g.ev(`(() => { const S = G.stage; S.wave.cd = 999; S.soupCd = 999; S.p.forEach(o => { if (SM[o.sp].kind === 'quark') o.dead = true; }); S.p = S.p.filter(o => !o.dead); })()`);
  return g;
}

test('№5: ★ эпохи 1 — без разогрева и без «поймать жёсткий γ»: их решал пролог (урок 325)', () => {
  const pool = JSON.parse(lit().ev('JSON.stringify(G.stage.starPool(0).filter(s => !s.off).map(s => s.t))'));
  assert.ok(pool.length >= 3, `из чего выбрать три: ${pool}`);
  assert.ok(!pool.some(t => /разогрев|жёсткий/.test(t)), String(pool));
});

test('№8: шаг «Столкнуть два фотона» — до снимка электрона удар не дотянуть до 4 ⚡: родится электрон (30.11)', () => {
  const g = lit();
  g.ev(PREP.light); g.ev(PREP.hit); g.ev('Cine.clear(); Spot.clear()');
  const step = () => g.ev(`G.stage.steps().find(s => s.t === 'Столкнуть два фотона').d`);
  assert.equal(step(), false);
  const r = g.ev(`__hit('ph', 'ph', LV_N)`);
  assert.ok(r.born.includes('e') && !r.born.includes('g'), `родилось: ${r.born}`);
  assert.equal(step(), true);
});

test('№9: тройка щита — нуклон (uuu R·G·B — не тройка); удар щита с нуля — без «заряд +12 %»', () => {
  const g = ep4();
  g.ev(`(() => { const S = G.stage; S.stockQ = [{ fl: 'u', col: 0 }, { fl: 'u', col: 1 }, { fl: 'u', col: 2 }]; S.stock = 3; S.trioN = 0; S.tickShield(1 / 60); })()`);
  assert.equal(g.ev('G.stage.trioN'), 0, 'uuu — не тройка нуклона');
  g.ev(`(() => { const S = G.stage; S.stockQ = [{ fl: 'u', col: 0 }, { fl: 'u', col: 1 }, { fl: 'd', col: 2 }]; S.tickShield(1 / 60); })()`);
  assert.equal(g.ev('G.stage.trioN'), 1, 'uud — тройка');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; S.shield = 0; S.floats = []; for (let k = 0; k < 4; k++) { const o = S.mk('u', true, P.x + .3 + k * .1, P.y, 0, .2); o.born = 1; } S.shieldPulse();
    const t = S.floats.map(f => f.txt).join('|'); S.shield = .6; S.floats = []; for (let k = 0; k < 4; k++) { const o = S.mk('u', true, P.x + .3 + k * .1, P.y, 0, .2); o.born = 1; } S.shieldPulse();
    return JSON.stringify({ sh0: 0, t0: t, t6: S.floats.map(f => f.txt).join('|') }); })()`));
  assert.match(r.t0, /удар щита ×/); assert.doesNotMatch(r.t0, /заряд \+/, 'с нуля заряд не вернулся — и не написано');
  assert.match(r.t6, /заряд \+12 %/);
});

test('упущено: в эпохе 4 нажатие 0,38 с — удар щита, а не тишина (было: ни снимка, ни удара, заряд потрачен)', () => {
  const g = ep4();
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; S.shield = 1; let pulse = 0, snap = 0; const sp = S.shieldPulse.bind(S), sn = S.snapshot.bind(S);
    S.shieldPulse = () => { pulse++; sp(); }; S.snapshot = () => { snap++; sn(); };
    const o = S.mk('u', true, P.x + .6, P.y, 0, .2); o.born = 1;
    mouse.clicked = true; mouse.down = true; for (let i = 0; i < Math.round(.38 * 60); i++) update(1 / 60); mouse.down = false; update(1 / 60);
    return JSON.stringify({ pulse, snap }); })()`));
  assert.deepEqual(r, { pulse: 1, snap: 0 });
});
