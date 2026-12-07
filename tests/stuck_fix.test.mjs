// Залипания (урок 275, REVIEW_NEON_9 б4, б6, б7): паразит «Мира РНК» не замирает, когда его кривая буква растаяла;
// «Взорвать звезду» — без задержки лавки (now). Клик до 1,5 с на застывании «Органики» — в organics.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const at = (/** @type {number} */ i) => { const g = loadGame({ seed: 3 }); g.ev(PREP.start); g.ev(`jumpTo(${i}); G.trans = 99; Cine.clear(); Spot.clear(); G.prev = null`); return g; };

test('«Мир РНК»: кривая буква растаяла в полёте к паразиту — полёт снят, паразит берёт дальше', () => {
  const g = at(7);
  assert.equal(g.ev('G.stage.key'), 'rna');
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; S.chap = 3; S.pzT = 1e9; S.spawnPz(); const c = S.pzOf()[0];
    const o = S.addNt('A', c.x + 2, c.y); o.cr = true; o.fly = { x0: o.x, y0: o.y, t: 0, T: 9, to: () => [c.x, c.y], done() {} }; c.in = o;
    S.melt(); const fly = o.fly, dead = o.dead; c.lawT = 99; S.tickPz(1 / 60);
    return JSON.stringify({ fly, dead, lawT: c.lawT }); })()`));
  assert.equal(r.dead, true); assert.equal(r.fly, null, 'полёт мёртвой буквы снят');
  assert.ok(r.lawT < 99, 'паразит не стоит на мёртвой букве');
});

test('«Звёзды»: кнопка с now (Взорвать звезду) — без задержки лавки, прочие ждут Shop.LATE', () => {
  const g = at(3);
  assert.equal(g.ev('G.stage.key'), 'stars');
  g.ev(`(() => { const S = G.stage; S.shopItems = () => [{ k: 'boom', ic: '✸', name: 'Взорвать звезду', about: '', c: 0, now: true }, { k: 'x', ic: '?', name: 'x', about: '', c: 0 }]; S.renderShop(document.getElementById('shop')); })()`);
  assert.equal(g.ev(`Shop.late('boom')`), false, '«Взорвать звезду» — сразу');
  assert.equal(g.ev(`(Shop.mark('x'), Shop.late('x'))`), true, 'остальные — через Shop.LATE');
  assert.match(g.ev('Stars.shopItems.toString()'), /k: 'boom'[^}]*now: true/);
});
