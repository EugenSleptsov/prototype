// Сквозной бот (бриф BRIEF_BOT 04.12): уровень 2 «Адроны» («Нить») — бот tests/bots/quarks.mjs кадрами __frame() от входа до «Ядер».
// Вход прыжком из «Частиц» (PREP: кварки накачаны, свет куплен — наследство heirOf), лор включён; учёт __R.lv.quarks — в консоль.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';
import { FRAME, novice } from './bots/common.mjs';
import { BOT } from './bots/quarks.mjs';

export function toQuarks(seed) {
  const g = loadGame({ seed, lore: true });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev('advance(); G.trans = 99'); g.ev(FRAME); g.ev(BOT);
  return g;
}

for (const seed of [5, 11, 23]) test(`«Адроны»: бот проходит «Нить» до «Ядер» (зерно ${seed})`, { timeout: 120000 }, () => {
  const g = toQuarks(seed);
  assert.equal(g.ev('G.stage.key'), 'quarks');
  const r = JSON.parse(g.ev('JSON.stringify(__bot_quarks(1800))')), L = JSON.parse(g.ev('JSON.stringify(__R.lv.quarks)'));
  console.log(JSON.stringify({ seed, ...r, lv: L, novice: novice(L, 2) }));
  assert.ok(r.ok, r.why);
  assert.equal(g.ev('G.stage.key'), 'nuclei', 'вышел в «Ядра»');
  assert.ok(r.p + r.n >= 12, 'нуклонов к «Ядрам» хватило');
  assert.ok(L.exams >= 5, `экранов «Вызов»: ${L.exams}`); // пять глав — пять вызовов (урок 249)
});

// Найдено ботом (зерно 4, «Последняя нить»): подсказка экзотики S.exoPath() ведёт линию столбцом от антикварка антинити через
// кварк того же цвета (3:2 → 2:2 → 1:2 → 0:2 → 0:3); ввод на третьей клетке читает её как «пион через нити» (farPi) и сбрасывает
// линию до двух — путь, который рисует подсказка, руками не провести («веди дальше…»). Бот обходит: непринятый ход не повторяет.
test.todo('«Нить»: путь экзотики из подсказки (exoPath) не перехватывается «пионом через нити» (farPi) — сейчас перехватывается');
