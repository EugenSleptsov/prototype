// Сквозной бот уровня 6 «Молекулы» — стол элементов (урок 239; уровень — уроки 235, 253, 256). Бот — tests/bots/table.mjs, только
// мышью, каждый кадр через __frame() (tests/bots/common.mjs): перетаскивает карточки, кликает связи и облако, пускает своё в мир
// (три одинаковых в облако, кнопка лавки), играет три вызова, они приходят сами за главами (урок 271), жмёт «Дальше». Два входа, каждый в своём потоке: с титула (стартовый набор) и из «Атомов» с одетыми
// C, N, O (P и S под замком — только редкой добычей) через настоящую ленту перехода. Печатает итог, учёт и оценку новичка по жестам.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { loadGame, PREP } from './harness.mjs';
import { FRAME, CPS, PAUSE_S } from './bots/common.mjs';
import { BOT, handS } from './bots/table.mjs';

function run({ seed, carry }) {
  const g = loadGame({ seed });
  if (carry) {
    g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
    while (g.ev('G.stage.key') !== 'atoms') g.ev('advance(); G.trans = 99');
    g.ev(FRAME);
    g.ev(`(() => { const S = G.stage; for (const i of S.ions) i.ne = 0; let k = 0;
      for (const [Z, n] of [[6, 3], [7, 2], [8, 4]]) for (let j = 0; j < n; j++, k++) S.ions.push(Object.assign(S.ion(Z, P.x + (k % 3 - 1) * 1.2, P.y + ((k / 3 | 0) - 1) * 1.2, 1), { ne: Z, mine: true })); })()`);
    g.ev('advance()');
    for (let i = 0; i < 900 && g.ev('G.stage.key') !== 'molecules'; i++) g.ev('__frame()');
  } else { g.ev('G.started = true; jumpTo(5); G.trans = 99'); g.ev(FRAME); }
  const key = g.ev('G.stage.key'), locked = g.ev('[...G.stage.locked].join()');
  g.ev(BOT);
  const r = JSON.parse(g.ev('JSON.stringify(__bot_molecules(1200))'));
  return { seed, carry, key, locked, r, L: JSON.parse(g.ev('JSON.stringify(__R.lv.molecules)')), next: g.ev('G.stage.key') };
}

if (!isMainThread) parentPort.postMessage(run(workerData));
else {
  const CASES = [{ seed: 3, carry: false }, { seed: 5, carry: true }];
  test('«Молекулы» — стол: бот мышью проходит три главы-пула (урок 263), три вызова, выход в «Органику» (с титула и из «Атомов»)', { timeout: 600e3 }, async () => {
    const res = await Promise.all(CASES.map(c => new Promise((ok, no) => {
      const w = new Worker(new URL(import.meta.url), { workerData: c });
      w.once('message', ok); w.once('error', no);
    })));
    for (const x of res) {
      const read = x.L.chars / CPS + (x.L.cine + x.L.spot) * PAUSE_S, hand = handS(x.r);
      console.log(`зерно ${x.seed} · ${x.carry ? 'из «Атомов», под замком ' + x.locked : 'с титула'}: ${JSON.stringify(x.r)}`);
      console.log(`  учёт: ${JSON.stringify(x.L)}`);
      console.log(`  новичок по жестам: руки ${hand.toFixed(0)} с + чтение ${read.toFixed(0)} с ≈ ${((hand + read) / 60).toFixed(1)} мин`);
    }
    for (const x of res) {
      assert.equal(x.key, 'molecules', `зерно ${x.seed}: вход`);
      assert.ok(x.r.ok, `зерно ${x.seed}: ${x.r.why} ${JSON.stringify(x.r)}`);
      assert.equal(x.next, 'organics', `зерно ${x.seed}: после «Молекул» — «Органика»`);
      assert.ok(x.L.cine >= 3, `зерно ${x.seed}: ленты всех трёх глав встали (${x.L.cine})`);
      assert.ok(x.r.spreads.length >= 2 && /H₂O/.test(x.r.found), `зерно ${x.seed}: два в мире, вода руками`);
      assert.ok(x.L.exams >= 3, `зерно ${x.seed}: три экрана «Вызов» (${x.L.exams})`);
      assert.ok(x.r.shop > 0, `зерно ${x.seed}: «Мастерская» сыграна, счёт ${x.r.shop}`);
      assert.ok(x.r.ox > 0, `зерно ${x.seed}: «Кислород» сыгран, углерода ${x.r.ox} %`);
      assert.ok(x.r.crown > 0, `зерно ${x.seed}: «Венец» пройден (${x.r.crown} с; 0 — три попытки не успел)`);
    }
  });
}
