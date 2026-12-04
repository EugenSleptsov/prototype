// Правда уровня «Адроны» (урок 183): design/2_hadrons.md — единственное описание «Нити», и оно не должно расходиться с кодом.
// Числа §12 сверяются с выражениями из s0_thread.js, каждая константа TH_* упомянута в документе, имена глав, нового
// и магазина — те же, что на экране; ссылки на документы уровней живые.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadGame, ROOT } from './harness.mjs';

const DOC = fs.readFileSync(path.join(ROOT, 'design/2_hadrons.md'), 'utf8');
const SRC = fs.readFileSync(path.join(ROOT, 'js/s0_thread.js'), 'utf8');

// строки таблицы «Цифры»: | что | `выражение` | значение | роль |
function numbers() {
  const sec = DOC.slice(DOC.indexOf('## 12.'), DOC.indexOf('## 13.'));
  return [...sec.matchAll(/^\| [^|]+ \| `([^`]+)` \| ([^|]+) \|/gm)].map(m => ({ expr: m[1], val: m[2].trim() }));
}

test('правда «Адронов»: числа §12 равны коду', () => {
  const rows = numbers(), g = loadGame({ seed: 1 });
  assert.ok(rows.length >= 40, `строк в таблице: ${rows.length}`);
  for (const { expr, val } of rows) {
    assert.match(val, /^\d+(,\d+)?$/, `${expr}: значение «${val}» — число с запятой`);
    assert.equal(g.ev(expr), +val.replace(',', '.'), `${expr} в коде не ${val}: поправь design/2_hadrons.md §12`);
  }
});

test('правда «Адронов»: каждая константа TH_* из кода есть в документе', () => {
  const names = [...new Set([...SRC.matchAll(/\b(TH_[A-Z0-9]+)\s*=/g)].map(m => m[1]))];
  assert.ok(names.length > 30);
  const miss = names.filter(n => !DOC.includes('`' + n));
  assert.deepEqual(miss, [], 'новые константы — в design/2_hadrons.md (§12, если это число)');
});

test('правда «Адронов»: главы, проверки, новое и магазин названы как на экране', () => {
  const g = loadGame({ seed: 1 });
  const ch = g.ev('Object.values(TH_CH).map(c => c.n)'), news = g.ev('Object.values(TH_NEW).map(s => s.replace(/^[^А-Яа-яЁё]+/, ""))');
  const ups = g.ev('Object.values(TH_UP).map(u => u.name)'), shop = g.ev('Object.entries(TH_SHOP).map(([k, v]) => [k, v[0], v[1].map(x => TH_UP[x].name)])');
  for (const n of ch) assert.ok(DOC.includes(`«${n}»`), `глава или проверка «${n}»`);
  for (const n of news) assert.ok(DOC.toLowerCase().includes(n.toLowerCase()), `приходит само: ${n}`);
  for (const n of ups) assert.ok(DOC.includes(n), `улучшение: ${n}`);
  for (const [k, c, L] of shop) assert.match(DOC, new RegExp(`^\\| ${k} \\| ${c} \\| ${L.join('.*')}`, 'm'), `магазин главы ${k}`);
  assert.ok(g.ev('Object.keys(TH_CH).filter(k => Number.isInteger(+k)).length === TH_CHN'), 'глав столько, сколько TH_CHN');
});

test('ссылки на документы уровней живые', () => {
  const md = fs.readdirSync(ROOT).filter(f => f.endsWith('.md')).map(f => [f, ROOT])
    .concat(fs.readdirSync(path.join(ROOT, 'design')).map(f => [f, path.join(ROOT, 'design')]));
  const dead = [];
  for (const [f, dir] of md) {
    const s = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const m of s.matchAll(/(?:\]\(|`)((?:\.\.\/)?(?:design\/)?\d_[a-z0-9_]+\.md)/g)) {
      if (![dir, ROOT, path.join(ROOT, 'design')].some(d => fs.existsSync(path.resolve(d, m[1])))) dead.push(`${f}: ${m[1]}`);
    }
  }
  assert.deepEqual(dead, []);
});
