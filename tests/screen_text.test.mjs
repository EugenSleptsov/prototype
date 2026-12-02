// Тексты на экране одним проходом (REVIEW_NEON_6 §4 п. 13, тема З; урок 136): длинного тире в строках игры нет (знак
// «—» сам по себе — пустое значение в таблице, можно); «справа» / «внизу» нет; «Уровни 2–N» — по числу уровней;
// «веди к красному кварку», а не «к красный кварку».
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { strings } from './jsstrings.mjs';
import { loadGame } from './harness.mjs';

const dir = new URL('../js/', import.meta.url);
const all = readdirSync(dir).filter(f => f.endsWith('.js')).flatMap(f => strings(readFileSync(new URL(f, dir), 'utf8')).map(x => ({ f, ...x })));

test('разбор строк видит строки, а не комментарии', () => {
  const r = strings("const a = 'один — два'; // три — четыре\nconst b = `x ${c ? `пять — шесть` : 'семь'} y`; /* восемь — */ const re = /—/;");
  assert.deepEqual(r.map(x => x.s), ['один — два', 'пять — шесть', 'семь', 'x ${…} y']);
});

test('длинного тире на экране нет (кроме «—» как пустого значения)', () => {
  const bad = all.filter(x => /—/.test(x.s) && x.s !== '—').map(x => `${x.f}:${x.line}: ${x.s.slice(0, 80)}`);
  assert.deepEqual(bad, []);
});

test('«справа», «слева», «внизу», «вверху» на экране нет', () => {
  const bad = all.filter(x => /справа|слева|внизу|вверху/i.test(x.s)).map(x => `${x.f}:${x.line}: ${x.s.slice(0, 80)}`);
  assert.deepEqual(bad, []);
});

test('«Уровни 2–N» по числу уровней; «веди к …ому кварку»', () => {
  const g = loadGame({ seed: 1 });
  assert.equal(g.ev('STAGES.length'), 8);
  assert.match(readFileSync(new URL('main.js', dir), 'utf8'), /<h4>Уровни 2–\$\{STAGES\.length\}<\/h4>/);
  const q = readFileSync(new URL('s0_quarks.js', dir), 'utf8');
  assert.ok(!/веди к \$\{Q_COLN/.test(q), 'именительный падеж перед «кварку»');
  assert.equal(g.ev('Q_COLD.join()'), 'красному,зелёному,синему');
});
