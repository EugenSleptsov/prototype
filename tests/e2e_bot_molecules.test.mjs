// Сквозной бот уровня 6 «Молекулы» (автор 04.12: «Пусть бот пройдет игру от и до и скажите среднее время которое потратит
// новичок»; бриф pipeline/BRIEF_BOT.md). Бот — tests/bots/molecules.mjs, каждый кадр через __frame() из tests/bots/common.mjs:
// рогатка мышью по пунктиру (S.predict), все четыре главы и три проверки («Вода», «Точный удар», «Заказ»), законы и «одно из
// трёх» в лавке, радикалы рвёт зажатием; уровень кончается переходом в «Органику».
// Два входа, каждый в своём потоке (кадр «Молекул» дорог: ~450 молекул на торе, прогон уровня — 2–3 мин): прыжок с пустым
// переносом (тяжёлые атомы только притоком) и вход из «Атомов» с одетыми C, N, O (их ×3 у тебя) через настоящую ленту перехода.
// Печатает итог бота (секунды, главы), учёт __R.lv.molecules и оценку новичка.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { loadGame, PREP } from './harness.mjs';
import { FRAME, novice } from './bots/common.mjs';
import { BOT } from './bots/molecules.mjs';

// один прогон уровня: дойти до «Молекул» (прыжком, как соседние тесты), дать боту играть, вернуть итог и учёт
function run({ seed, carry }) {
  const g = loadGame({ mol0: true, seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'atoms') g.ev('advance(); G.trans = 99');
  g.ev(FRAME);
  if (carry) {
    // итог «Атомов»: ионы голые, кроме девяти одетых тобой (C ×3, N ×2, O ×4); переход — настоящей лентой, бот ждёт её конца
    g.ev(`(() => { const S = G.stage; for (const i of S.ions) i.ne = 0; let k = 0;
      for (const [Z, n] of [[6, 3], [7, 2], [8, 4]]) for (let j = 0; j < n; j++, k++) S.ions.push(Object.assign(S.ion(Z, P.x + (k % 3 - 1) * 1.2, P.y + ((k / 3 | 0) - 1) * 1.2, 1), { ne: Z, mine: true })); })()`);
    g.ev('advance()');
  } else g.ev('advance(); G.trans = 99');
  const key = g.ev('G.stage.key'), brought = g.ev('JSON.stringify(G.stage.brought)');
  g.ev(BOT);
  const r = JSON.parse(g.ev('JSON.stringify(__bot_molecules(900))'));
  return { seed, carry, key, brought, r, L: JSON.parse(g.ev('JSON.stringify(__R.lv.molecules)')), next: g.ev('G.stage.key') };
}

if (!isMainThread) parentPort.postMessage(run(workerData));
else {
  const CASES = [{ seed: 3, carry: false }, { seed: 5, carry: true }];
  test('«Молекулы»: бот-игрок проходит уровень кадрами игры — все главы и проверки, выход в «Органику» (прыжок и вход из «Атомов»)', { timeout: 900e3 }, async () => {
    const res = await Promise.all(CASES.map(c => new Promise((ok, no) => {
      const w = new Worker(new URL(import.meta.url), { workerData: c });
      w.once('message', ok); w.once('error', no);
    })));
    for (const x of res) {
      const n = novice(x.L, 2);
      console.log(`зерно ${x.seed} · ${x.carry ? 'из «Атомов» ' + x.brought : 'прыжок, перенос пуст'}: ${JSON.stringify(x.r)}`);
      console.log(`  учёт: ${JSON.stringify(x.L)}`);
      console.log(`  новичок (игра ×2): игра ${n.play.toFixed(0)} с, чтение ${n.read.toFixed(0)} с, лор ${n.lore.toFixed(0)} с, бот ${n.bot.toFixed(0)} с → ≈ ${n.est.toFixed(0)} с`);
    }
    for (const x of res) {
      assert.equal(x.key, 'molecules', `зерно ${x.seed}: вход`);
      assert.ok(x.r.ok, `зерно ${x.seed}: ${x.r.why} ${JSON.stringify(x.r)}`);
      assert.equal(x.next, 'organics', `зерно ${x.seed}: после «Молекул» — «Органика»`);
      assert.deepEqual(Object.keys(x.r.exams).sort(), ['mult', 'order', 'water'], `зерно ${x.seed}: три проверки сыграны`);
      assert.ok(x.L.play > 0 && x.L.exams >= 3, `зерно ${x.seed}: учёт ${JSON.stringify(x.L)}`);
    }
  });
}
