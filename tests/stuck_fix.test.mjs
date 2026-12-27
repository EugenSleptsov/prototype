// Залипания (урок 275, REVIEW_NEON_9 б4, б6, б7; тест паразита уровня матриц «Мира РНК» убран с ним в уроке 312):
// «Взорвать звезду» — без задержки лавки (now). Клик до 1,5 с на застывании «Органики» — в organics.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const at = (/** @type {number} */ i) => { const g = loadGame({ seed: 3 }); g.ev(PREP.start); g.ev(`jumpTo(${i}); G.trans = 99; Cine.clear(); Spot.clear(); G.prev = null`); return g; };

test('«Звёзды»: кнопка с now (Взорвать звезду) — без задержки лавки, прочие ждут Shop.LATE', () => {
  const g = at(3);
  assert.equal(g.ev('G.stage.key'), 'stars');
  g.ev(`(() => { const S = G.stage; S.shopItems = () => [{ k: 'boom', ic: '✸', name: 'Взорвать звезду', about: '', c: 0, now: true }, { k: 'x', ic: '?', name: 'x', about: '', c: 0 }]; S.renderShop(document.getElementById('shop')); })()`);
  assert.equal(g.ev(`Shop.late('boom')`), false, '«Взорвать звезду» — сразу');
  assert.equal(g.ev(`(Shop.mark('x'), Shop.late('x'))`), true, 'остальные — через Shop.LATE');
  assert.match(g.ev('Stars.shopItems.toString()'), /k: 'boom'[^}]*now: true/);
});

// автор 07.12: «Нажми закон свет и ... — надписи и вообще глава про закон появляется раньше чем закон можно купить. то есть
// 3 секунды ничего нельзя сделать»; «текст перекрывается» (урок 287)
test('«Частицы»: область, которую велит купить текущий шаг (shopNow), — сразу, прочие ждут SZ_LATE; строки надписи до 45 знаков', () => {
  const g = loadGame(); g.ev(PREP.start); g.ev(PREP.pump());
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; S.chap = 4; S.lit = true; S.sz = []; S.szAt = {}; S.steps = () => [{ t: 'x', d: false, res: 'ph' }]; const L = () => S.sz.map(z => z.k).join();
    S.shopItems = () => [{ r: { k: 'ph' }, c: 10 }, { r: { k: 'g' }, c: 10 }]; S.tickSz(.01); const a = L(); S.t += SZ_LATE + .1; S.tickSz(.01); return JSON.stringify({ now: S.shopNow(), a, b: L() }); })()`));
  assert.deepEqual(r, { now: 'ph', a: 'ph', b: 'ph,g' }, 'нужная шагу — сразу, прочие ждут SZ_LATE');
  for (const L of JSON.parse(g.ev(`JSON.stringify([CHAPTERS[4].line, PH_DIFF[1]])`))) for (const s of L.split('\n')) assert.ok(s.length <= 45, `строка надписи ${s.length}: ${s}`);
});

test('заголовок шага в карточке переносится поровну: последнее слово не висит одно (урок 287)', () => {
  const g = loadGame();
  const r = JSON.parse(g.ev(`(() => { const t = 'Исследовать максимальный удар', w = ctx.measureText ? 0 : 0; ctx.font = '800 18px system-ui,sans-serif';
    const full = ctx.measureText(t).width, a = wrapText(t, 18, 800, full * .8), b = wrapBal(t, 18, 800, full * .8); return JSON.stringify({ a, b }); })()`));
  assert.equal(r.b.length, r.a.length, 'строк столько же');
  assert.ok(r.b[r.b.length - 1].includes(' ') || r.b.length === 1, `последняя строка: ${r.b.join(' / ')}`);
});
