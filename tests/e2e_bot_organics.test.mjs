// Сквозной бот: «Органика» ботом сквозного прогона (tests/bots/organics.mjs) — каждый кадр через __frame() (паузы читает и
// закрывает ✕, лор идёт сам), руки только мышью: рогатка, клик по остову, карта. Вход прыжком: «Молекулы» с бульоном,
// как у игрока, прошедшего их (M_SOUP соединений, из них фосфатов сколько просит шаг и с перекосом), потом их конец.
// Проверка: бот вышел на «Мир РНК», все шаги сделаны, бульон с четырьмя буквами. Учёт уровня (__R.lv.organics) — в журнал.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';
import { FRAME, novice } from './bots/common.mjs';
import { BOT } from './bots/organics.mjs';

/** «Органика» после «Молекул» с бульоном: soup соединений, из них ph фосфатов; серии лора идут (кроме прыжка) */
function toOrg(seed, soup, ph) {
  const g = loadGame({ seed, lore: true });
  g.ev('Lore.off = true; G.started = true; for (let i = 0; i < 5; i++) { advance(); G.trans = 99; }');
  g.ev(`G.stage.soupList = [...Array.from({ length: ${soup - ph} }, () => ({ f: 'HCN', n: 'циановодород', v: 150, src: 'hand', star: false })),
    ...Array.from({ length: ${ph} * O_RING }, () => ({ f: 'H₂CO', n: 'формальдегид', v: 150, src: 'hand', star: false })), // сахар к каждому фосфату (урок 258)
    ...Array.from({ length: 2 }, () => ({ f: 'H₂O', n: 'вода', v: 60, src: 'hand', star: false })), // вода: лужа полная, O_FULL
    ...Array.from({ length: ${ph} }, () => ({ f: 'HPO₃', n: 'метафосфат', v: 360, src: 'hand', star: false }))]`);
  g.ev('G.stage.advanced = true; advance(); G.trans = 99; Lore.off = false');
  assert.equal(g.ev('G.stage.key'), 'organics');
  g.ev(FRAME); g.ev(BOT);
  return g;
}

test('сквозной бот «Органики»: мышью проходит три главы с проверками, УФ и засуху, выходит на «Мир РНК»', () => {
  const soup = 10, M = 2, out = []; // бульон, как у прежних «Молекул» (M_SOUP 10, M_PHOS 2; уровень убран в уроке 279)
  for (const [seed, ph] of [[3, M], [9, M + 1], [5, 1]]) {
    const t0 = Date.now(), g = toOrg(seed, soup, ph);
    const r = JSON.parse(g.ev('JSON.stringify(__bot_organics(900))')), L = JSON.parse(g.ev('JSON.stringify(__R.lv.organics)'));
    const n = novice(L, 2);
    out.push(`зерно ${seed}, фосфатов ${ph}: ${JSON.stringify(r)}\n  учёт ${JSON.stringify(L)}\n  новичок (k=2): ${JSON.stringify(Object.fromEntries(Object.entries(n).map(([k, v]) => [k, Math.round(v)])))} · ${Math.round((Date.now() - t0) / 1000)} с счёта`);
    console.log(out[out.length - 1]);
    assert.ok(r.ok, out.join('\n'));
    assert.equal(g.ev('G.stage.key'), 'rna', out.join('\n'));
  }
});
