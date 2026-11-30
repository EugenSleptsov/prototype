// Рекорды по уровням в общей таблице (просьба автора 30.11): очки уровня уходят в level_scores на конце уровня,
// место в мире — строкой в итогах; на заставке — доска выбранного уровня (браузер, потом мир)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const tick = () => new Promise(r => setTimeout(r, 0));
// сеть: запись — в __sent, чтение доски — __top
const NET = `Online.on = () => true; Online.pending = []; Online.pendingLv = []; globalThis.__sent = []; globalThis.__top = [];
  Online.req = (p, o) => { if (o && o.method === 'POST') { __sent.push([p, JSON.parse(o.body)]); return Promise.resolve(null); }
    return Promise.resolve(p.startsWith('level_best') ? __top : []); }`;

function played(name) {
  const g = loadGame({ seed: 3, storage: name ? { 'proto.name': name } : {} });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'nuclei') g.ev('advance(); G.trans = 99');
  g.ev(NET);
  return g;
}

test('конец уровня: очки уровня, часы и ★ уходят строкой level_scores; место в мире — в итогах', async () => {
  const g = played('Аня');
  g.ev(`globalThis.__rows = []; document.getElementById('tally').insertAdjacentHTML = (w, h) => __rows.push(h);
    __top = [{ name: 'Боб', score: 9000, secs: 70, stars: 2 }, { name: 'аня', score: 800, secs: 80, stars: 1 }];
    G.stage.clock = 83.6; Tally.show(G.stage)`);
  await tick(); await tick(); await tick();
  const sent = g.ev('__sent');
  assert.equal(sent.length, 1, JSON.stringify(sent));
  const [path, b] = sent[0];
  assert.equal(path, 'level_scores');
  assert.equal(b.lvl, 'nuclei'); assert.equal(b.name, 'Аня'); assert.equal(b.secs, 83);
  assert.equal(b.score, g.ev('G.lv[G.stageI]'));
  assert.equal(typeof b.stars, 'number');
  assert.match(g.ev('__rows.join()'), /#2 в мире на этом уровне/);
});

test('без имени уровень ждёт; вписал имя — ушёл под ним. Чит — не уходит', async () => {
  const g = played('');
  g.ev('Tally.show(G.stage)');
  await tick();
  assert.equal(g.ev('__sent.length'), 0, 'безымянное не уходит');
  assert.equal(g.ev('Online.pendingLv.length'), 1);
  g.ev(`localStorage.setItem('proto.name', 'Ева'); Online.flush()`);
  await tick();
  assert.equal(g.ev('JSON.stringify(__sent.map(([p, b]) => [p, b.lvl, b.name]))'), JSON.stringify([['level_scores', 'nuclei', 'Ева']]));
  g.ev('__sent.length = 0; G.stage.cheated = true; Tally.show(G.stage)');
  await tick();
  assert.equal(g.ev('__sent.length'), 0, 'отладочный уровень в рекорды не идёт');
});

test('заставка: доска выбранного уровня — сначала браузер, потом мир; «Жесты» — без доски', async () => {
  const g = loadGame({ seed: 1, storage: { 'proto.name': 'Аня' } });
  g.ev(NET);
  g.ev(`LB.add('run.nuclei', { n: 'Аня', s: 1200, t: 75, d: 1 })`);
  g.ev(`__top = [{ name: 'Боб', score: 9000, secs: 70, stars: 2 }]`);
  g.ev(`document.getElementById('path').onclick({ target: { closest: () => ({ dataset: { i: '2' } }) } })`);
  const el = `document.getElementById('lvtop').innerHTML`;
  assert.match(g.ev(el), /«Ядра».*в этом браузере[\s\S]*Аня[\s\S]*1 200/);
  await tick(); await tick();
  assert.match(g.ev(el), /в мире[\s\S]*Боб[\s\S]*9 000/);
  assert.doesNotMatch(g.ev(el), /—/, 'без тире');
  g.ev(`document.getElementById('path').onclick({ target: { closest: () => ({ dataset: { i: '-1' } }) } })`);
  assert.equal(g.ev(el), '');
});
