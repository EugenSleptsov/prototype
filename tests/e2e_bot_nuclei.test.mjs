// Сквозной бот (бриф BRIEF_BOT 04.12): уровень 3 «Ядра» («Эволюция ядра») — бот tests/bots/nuclei.mjs кадрами __frame() от входа
// до «Звёзд». Вход прыжком (из «Частиц» через «Адроны» без игры: нуклонов из «Нити» нет, доля нейтронов — нижняя) и естественный:
// «Адроны» проходит бот tests/bots/quarks.mjs — нуклоны белого поля приходят наследством. Лор включён; учёт __R.lv.nuclei — в консоль.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';
import { FRAME, novice } from './bots/common.mjs';
import { BOT } from './bots/nuclei.mjs';
import { BOT as QBOT } from './bots/quarks.mjs';

function toNuclei(seed, viaQuarks) {
  const g = loadGame({ seed, lore: true });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev('advance(); G.trans = 99'); g.ev(FRAME); g.ev(QBOT); g.ev(BOT);
  if (viaQuarks) assert.ok(JSON.parse(g.ev('JSON.stringify(__bot_quarks(1800))')).ok, '«Адроны» пройдены');
  else { g.ev('advance(); G.trans = 99'); }
  return g;
}

for (const [seed, pick, via] of [[7, '1,0', 0], [13, '0,1', 0], [5, '1,0', 1]]) test(`«Ядра»: бот проходит «Эволюцию ядра» до «Звёзд» (зерно ${seed}, ${pick === '1,0' ? 'протон' : 'нейтрон'}, вход ${via ? 'из «Нити» ботом' : 'прыжком'})`, { timeout: 180000 }, () => {
  const g = toNuclei(seed, via);
  assert.equal(g.ev('G.stage.key'), 'nuclei');
  const r = JSON.parse(g.ev(`JSON.stringify(__bot_nuclei(1800, '${pick}'))`)), L = JSON.parse(g.ev('JSON.stringify(__R.lv.nuclei)'));
  console.log(JSON.stringify({ seed, via, ...r, lv: L, novice: novice(L, 2) }));
  assert.ok(r.ok, r.why);
  assert.equal(g.ev('G.stage.key'), 'stars', 'вышел в «Звёзды»');
  assert.ok(L.exams >= 3, `экранов «Вызов»: ${L.exams}`); // «Гроза», «Барьер», «Четверть» (урок 324)
  for (const k of ['storm', 'bar', 'four']) assert.ok(r.fins[k] >= g.ev(`EV_FNEED.${k}`), `цель вызова ${k}: ${r.fins[k]}`); // урок 336
  assert.ok(r.st.laws >= 3 && r.st.laws < 6, `законов ${r.st.laws}: выбор остаётся`);
});
