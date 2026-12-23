// Бот уровня 4 «Звёзды» для сквозного прогона всей игры (pipeline/BRIEF_BOT.md; автор 04.12: «Пусть бот пройдет игру от и до
// и скажите среднее время которое потратит новичок»). Прыжок на уровень, общий кадр FRAME (паузы читаются и закрываются ✕),
// бот tests/bots/stars.mjs играет мышью и кнопками лавки: облако — яма до золотой полосы, «Коллапс», своя звезда, недра — рогатка
// по пунктиру, «Бериллий», закон, «Сверхновая» — «Взорвать звезду». Печатает учёт __R.lv.stars и главы.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';
import { FRAME } from './bots/common.mjs';
import { BOT } from './bots/stars.mjs';

function toStars(seed) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'stars') g.ev('advance(); G.trans = 99');
  g.ev(FRAME); g.ev(BOT);
  return g;
}

for (const seed of [3, 7, 11]) {
  test(`«Звёзды», зерно ${seed}: бот проходит все главы и проверки и выходит в «Атомы»`, () => {
    const g = toStars(seed);
    const r = g.ev('__bot_stars(900)');
    const L = g.ev('JSON.stringify(__R.lv.stars)');
    console.log(`stars seed ${seed}: ${JSON.stringify(r)}\n  учёт ${L}`);
    assert.ok(r.ok, `${r.why}: ${JSON.stringify(r)}`);
    assert.equal(g.ev('G.stage.key'), 'atoms', 'следующий уровень — «Атомы»');
    assert.deepEqual(Object.keys(JSON.parse(r.ex)).sort(), ['be', 'col', 'nova'], 'все три проверки сыграны');
    assert.ok(r.chapters.length >= 6 && r.chapters.every(c => c.secs >= 0), JSON.stringify(r.chapters));
    assert.ok(r.secs < 600, `${r.secs} с`);
  });
}

// Найдено ботом (заметка, не тупик правил): своя звезда тяжёлого края (бот опция { mu: .9 }), срок 85 с. На зёрнах 1, 2, 3, 5, 7, 11, 13, 17
// бот сжёг все три звезды без цели на 5 и 13 (до урока 323, с ветром, — на шести из восьми). Лёгкая и средняя (по умолчанию mu 0,3) —
// проходит с первой.
test.todo('«Звёзды»: тяжёлая звезда (mu ≥ 0,9) — бот не всегда успевает к цели до срока (зёрна 5 и 13)');
