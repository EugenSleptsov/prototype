// Итог уровня решает следующий: доля нейтронов среди барионов «Адронов» — доля нейтронов во Вселенной «Ядер».
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const stub = (p, n) => `({ key: 'quarks', hr: 1.4, groups: new Map([${[...Array(p).fill('p'), ...Array(n).fill('n')].map((k, i) =>
  `[${i}, { kind: '${k}', m: [0, 1, 2].map(j => ({ x: ${i} * 2 + j * .2, y: 0, vx: 0, vy: 0 })) }]`).join(', ')}]) })`;

test('ядра: нейтронов в «Адронах» больше — их больше и во Вселенной (в пределах N_FRAC), без «Адронов» — 1 на 3', () => {
  const g = loadGame({ seed: 4 });
  g.ev(PREP.start);
  const frac = (p, n) => g.ev(`Evo.enter(${stub(p, n)}); Evo.nFrac`);
  assert.equal(frac(3, 3), g.ev('N_FRAC[1]'), 'поровну — потолок');
  assert.ok(Math.abs(frac(5, 1) - 1 / 6) < 1e-9, '1 n на 5 p — шестая часть');
  assert.equal(frac(0, 0), g.ev('N_FRAC[0]'), 'не собрал нуклонов — нейтронов мало');
  assert.equal(g.ev('Evo.enter(null); Evo.nFrac'), .25, 'забег не с «Адронов» — как было');
  const n = (p, k) => g.ev(`(() => { Evo.enter(${stub(p, k)}); return Evo.o.filter(o => o.Z === 0 && !o.mine).length + Evo.o.filter(o => o.Z === 0 && o.mine).length; })()`);
  assert.ok(n(3, 3) > n(5, 1) + 5, 'больше нейтронов из «Адронов» — больше и во Вселенной');
  g.ev(`Evo.enter(${stub(5, 1)})`);
  assert.match(g.ev('Evo.npMsg'), /протоны и нейтроны, всего 18: по 3 за каждую частицу, которую ты там собрал. Нейтронов в твоей Вселенной 17 %, а в нашей около 13 %, поэтому искать их придётся дольше/);
  assert.equal(g.ev('Evo.o.filter(o => o.mine).length'), 18);
});
