// Сквозной бот уровня 1 «Частицы» (автор 04.12: «Пусть бот пройдет игру от и до и скажите среднее время которое потратит
// новичок»). Новое имя и лор: «Начать» → пролог (лор идёт сам) → пустота → школа жестов мышью (пять жестов, «Рогатка») →
// раскачка поля → шесть глав с проверками → переход в «Адроны». Каждый кадр — __frame() (tests/bots/common.mjs), действия
// только мышью, клавишей X и кнопкой лавки; бот — tests/bots/particles.mjs. Печатает учёт __R.lv.particles, секунды по главам
// и оценку новичка (novice, k = 2).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';
import { FRAME, novice } from './bots/common.mjs';
import { BOT } from './bots/particles.mjs';

for (const seed of [1, 2]) {
  test(`«Частицы» новичком от «Начать» до «Адронов»: школа жестов, раскачка, шесть глав с проверками (зерно ${seed})`, { timeout: 120000 }, () => {
    const g = loadGame({ seed, lore: true });
    g.ev(FRAME); g.ev(BOT);
    g.ev(`document.getElementById('go').onclick()`);
    assert.equal(g.ev('Known.has("gest:school")'), false, 'новое имя: школы жестов ещё не было');
    const r = JSON.parse(g.ev('JSON.stringify(__bot_particles(1800))'));
    const L = JSON.parse(g.ev('JSON.stringify(__R.lv.particles)'));
    const est = novice(L, 2);
    console.log(`particles seed ${seed}: ${JSON.stringify({ ok: r.ok, why: r.why, secs: Math.round(r.secs), chapters: r.chapters, slow: r.log.slow, buys: r.log.buys, end: r.log.end })}`);
    console.log(`particles seed ${seed} учёт: ${JSON.stringify(L)}`);
    console.log(`particles seed ${seed} новичок (k = 2): ${JSON.stringify(Object.fromEntries(Object.entries(est).map(([k, v]) => [k, Math.round(v)])))}`);
    assert.equal(r.ok, true, r.why);
    assert.equal(g.ev('G.stage.key'), 'quarks', 'вышел на «Адроны»');
    assert.equal(r.log.end.failed, false, 'эпоха 4 выполнена, а не «Остывание: цель не выполнена»');
    assert.equal(g.ev('Known.has("gest:school")'), true, 'школа жестов пройдена');
    assert.deepEqual(r.chapters.filter(c => typeof c.ch === 'number').map(c => c.ch), [1, 2, 3, 4, 5, 6], 'все шесть глав');
    assert.ok(L.exams >= 6, `шесть проверок: экранов ${L.exams}`);
    assert.ok(r.secs < 1500, `уровень за ${Math.round(r.secs)} с`);
  });
}
