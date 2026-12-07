// Честные таблицы (урок 272, REVIEW_NEON_9 а1, в2, в6, в8): чит забега переживает «Продолжить», сохранение у каждого имени своё,
// чит «]» — только при разработке, прежние уровни (?had=0, ?mol=0) мимо таблиц.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { loadGame, PREP } from './harness.mjs';

const key = (/** @type {any} */ g, /** @type {string} */ code) => g.ev(`dispatchEvent({ type: 'keydown', code: '${code}', preventDefault() {} })`);

test('чит «]» в забеге — поле ch в сохранении, после «Продолжить» забег всё ещё с читом и в таблицу не идёт', () => {
  const a = loadGame({ seed: 3 });
  a.ev(PREP.start); a.ev('jumpTo(1)');
  key(a, 'BracketRight');
  assert.equal(a.ev('G.cheat'), true, 'на localhost чит работает и метит забег');
  a.ev('G.trans = 99; Cine.clear(); Spot.clear(); advance()');
  const sv = JSON.parse(a.store.get('proto.save'));
  assert.equal(sv.ch, true);
  const b = loadGame({ seed: 4, storage: { 'proto.save': JSON.stringify(sv) } });
  b.click('cont');
  assert.equal(b.ev('G.cheat'), true, 'перезагрузка чит не стирает');
  assert.equal(b.ev('STAGES.some(s => s.cheated)'), false, 'в памяти новой страницы читов нет — помнит сохранение');
  b.ev('endGame("x")');
  assert.equal(b.ev('Runs.load().length'), 0, 'забег с читом мимо таблицы');
});

test('честный забег: ch false, «Продолжить» без чита', () => {
  const a = loadGame({ seed: 3 });
  a.ev(PREP.start); a.ev('jumpTo(2)');
  assert.equal(JSON.parse(a.store.get('proto.save')).ch, false);
  const b = loadGame({ seed: 4, storage: { 'proto.save': a.store.get('proto.save') } });
  b.click('cont'); assert.equal(b.ev('G.cheat'), false);
});

test('чит «]» вне разработки не работает', () => {
  const src = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(src, /e\.code === 'BracketRight' && DEV/);
  assert.match(src, /const DEV = .*dev=1.*localhost/);
});

test('сохранение у каждого имени своё: другое имя не видит «Продолжить» прошлого', () => {
  const sv = { v: 1, n: 'аня', i: 3, score: 100, lv: [], laws: {}, secs: 5, from: 0, d: 1 };
  const g = loadGame({ storage: { 'proto.name': 'Аня', 'proto.names': '["аня"]', 'proto.save@аня': JSON.stringify(sv) } });
  assert.equal(g.ev('Save.get() && Save.get().i'), 3, 'своё сохранение видно');
  g.ev('Who.use("Боря")');
  assert.equal(g.ev('Save.get()'), null, 'у Бори сохранения нет');
  g.ev('Who.use("Аня")');
  assert.equal(g.ev('Save.get().score'), 100, 'у Ани оно на месте');
});

test('прежних уровней (?had=0, ?mol=0) нет: лестница одна, файлов s0_quarks.js и s3_molecules.js нет (урок 279)', () => {
  const src = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8'), html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /HAD0|MOL0|Quarks|Mols/);
  assert.doesNotMatch(html, /s0_quarks|s3_molecules/);
  assert.equal(existsSync(new URL('../js/s0_quarks.js', import.meta.url)), false);
  assert.equal(existsSync(new URL('../js/s3_molecules.js', import.meta.url)), false);
  const g = loadGame({ seed: 2 });
  assert.equal(g.ev(`STAGES.map(s => s.key).join()`), 'particles,quarks,nuclei,stars,atoms,molecules,organics,rna');
  assert.equal(g.ev(`typeof Quarks + typeof Mols`), 'undefinedundefined');
  g.ev(PREP.start); g.ev(`jumpTo(2); Tally.show(G.stage)`);
  assert.equal(g.ev('!!LB.best("run.nuclei")'), true, 'итог уровня пишется');
});

test('SQL: ★ уровня до 8 (у «Частиц» 4 эпохи по 2)', () => {
  const s = readFileSync(new URL('../supabase/level_scores.sql', import.meta.url), 'utf8'), m = readFileSync(new URL('../supabase/level_stars8.sql', import.meta.url), 'utf8');
  assert.match(s, /stars between 0 and 8/); assert.match(m, /stars between 0 and 8/);
});
