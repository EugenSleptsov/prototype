// Сквозной бот: «Мир РНК» («Путь буквы», урок 312) — последний уровень — ботом сквозного прогона (tests/bots/rna.mjs) до конца игры: G.ended и серия
// лора итога сыграна. Каждый кадр через __frame() (паузы читает и закрывает ✕, лор идёт сам), руки только мышью.
// Наследство: прыжком «с нуля» (по 14 ровных и 3 кривых каждой буквы) на двух зёрнах и застывший бульон «Органики», сыгранной её ботом
// (organics.mjs; серия лора итога «Органики» идёт уже кадрами «Мира РНК»). Учёт уровня (__R.lv.rna) — в журнал.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';
import { FRAME, novice } from './bots/common.mjs';
import { BOT as ORG } from './bots/organics.mjs';
import { BOT } from './bots/rna.mjs';

/** «Мир РНК» прыжком, без наследства; серии лора идут (кроме прыжка) */
function toRna(seed) {
  const g = loadGame({ seed, lore: true });
  g.ev('Lore.off = true; G.started = true; for (let i = 0; i < 7; i++) { advance(); G.trans = 99; } Lore.off = false');
  assert.equal(g.ev('G.stage.key'), 'rna');
  g.ev(FRAME); g.ev(BOT);
  return g;
}
/** «Органика» ботом (бульон «Молекул» как у игрока), потом «Мир РНК» из её застывшего бульона */
function viaOrg(seed) {
  const g = loadGame({ seed, lore: true }), soup = 10, ph = 2; // бульон, как у прежних «Молекул» (M_SOUP, M_PHOS; уровень убран в уроке 279)
  g.ev('Lore.off = true; G.started = true; for (let i = 0; i < 5; i++) { advance(); G.trans = 99; }');
  g.ev(`G.stage.soupList = [...Array.from({ length: ${soup - ph} }, () => ({ f: 'HCN', n: 'циановодород', v: 150, src: 'hand', star: false })),
    ...Array.from({ length: ${ph} * O_RING }, () => ({ f: 'H₂CO', n: 'формальдегид', v: 150, src: 'hand', star: false })), // сахар к каждому фосфату (урок 258)
    ...Array.from({ length: 2 }, () => ({ f: 'H₂O', n: 'вода', v: 60, src: 'hand', star: false })), // вода: лужа полная, O_FULL
    ...Array.from({ length: ${ph} }, () => ({ f: 'HPO₃', n: 'метафосфат', v: 360, src: 'hand', star: false }))]`);
  g.ev('G.stage.advanced = true; advance(); G.trans = 99; Lore.off = false');
  g.ev(FRAME); g.ev(ORG); g.ev(BOT);
  const o = JSON.parse(g.ev('JSON.stringify(__bot_organics(900))'));
  assert.ok(o.ok && g.ev('G.stage.key') === 'rna', JSON.stringify(o));
  return { g, org: `органика ${o.secs} с, бульон ${JSON.stringify(o.soup)}` };
}

test('сквозной бот «Мира РНК»: мышью проходит четыре главы с вызовами до фиксации и конца игры (экран конца после лора итога)', () => {
  const out = [];
  for (const [seed, how] of [[3, 'с нуля'], [9, 'с нуля'], [5, 'из «Органики»']]) {
    const t0 = Date.now();
    let g, pre = '';
    if (how === 'с нуля') g = toRna(seed); else ({ g, org: pre } = viaOrg(seed));
    const r = JSON.parse(g.ev('JSON.stringify(__bot_rna(1500))')), L = JSON.parse(g.ev('JSON.stringify(__R.lv.rna)'));
    const n = novice(L, 2);
    out.push(`зерно ${seed}, ${how}${pre ? ` (${pre})` : ''}: ${JSON.stringify(r)}\n  учёт ${JSON.stringify(L)}\n  новичок (k=2): ${JSON.stringify(Object.fromEntries(Object.entries(n).map(([k, v]) => [k, Math.round(v)])))} · ${Math.round((Date.now() - t0) / 1000)} с счёта`);
    console.log(out[out.length - 1]);
    assert.ok(r.ok, out.join('\n'));
    assert.ok(g.ev('G.ended') && !g.ev('Lore.busy()'), out.join('\n'));
  }
});
