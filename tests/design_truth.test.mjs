// Одна правда уровня (уроки 183, 186): у каждого уровня документ design/N_*.md — единственное описание, и он не расходится
// с кодом. Для каждого уровня: числа таблицы «## N. Цифры» равны выражениям в игре, каждая константа уровня (имя ЗАГЛАВНЫМИ,
// объявленное в начале строки его файла) упомянута в документе как `ИМЯ`. Ссылки на документы уровней живые.
// Один уровень: TRUTH=atoms node --test tests/design_truth.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadGame, ROOT } from './harness.mjs';

// key — для TRUTH; doc — правда уровня; src — его файлы; only — какие константы требовать (по умолчанию все ЗАГЛАВНЫЕ);
// min — строк в таблице не меньше; draft — черновик концепции без пометки правды
export const LEVELS = [
  { key: 'particles', doc: 'design/1_particles.md', src: ['js/s_particles.js'], min: 60 },
  { key: 'hadrons', doc: 'design/2_hadrons.md', src: ['js/s0_thread.js'], only: /^TH_/, min: 40 },
  { key: 'nuclei', doc: 'design/3_nuclei_evolution.md', src: ['js/s1_evo.js', 'js/s1_nuclei.js'], min: 40 },
  { key: 'stars', doc: 'design/4_stars.md', src: ['js/s_stars.js'], min: 30 },
  { key: 'atoms', doc: 'design/5_atoms.md', src: ['js/s2_atoms.js'], min: 40 },
  { key: 'molecules', doc: 'design/6_molecules.md', src: ['js/s3_table.js'], only: /^TB_/, min: 30 },
  { key: 'organics', doc: 'design/7_organics.md', src: ['js/s4_organics.js'], min: 20 },
  { key: 'rna', doc: 'design/8_rna.md', src: ['js/s5_rna.js'], min: 15 },
  // прототип «Путь буквы» (?rna=1, урок 292): концепция — черновик, пометки правды нет, а цифры и константы сверяются
  { key: 'rna1', doc: 'design/8_rna_new.md', src: ['js/s5_rna1.js'], only: /^RV_/, min: 60, draft: true },
];

const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

// константы файла: ЗАГЛАВНЫЕ имена из объявлений с начала строки (`const A = 1, B = 2;`), включая перечисление через запятую
export function declared(src) {
  const out = new Set();
  for (const line of src.split('\n')) {
    if (!/^(?:const|let|var)\s/.test(line)) continue;
    const code = line.replace(/\/\/.*$/, '').replace(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`/g, "''");
    for (const m of code.matchAll(/(?:^(?:const|let|var)\s+|,\s*)([A-Z][A-Z0-9_]+)\s*=(?![=>])/g)) out.add(m[1]);
  }
  return [...out];
}

// строки таблицы «Цифры»: | что | `выражение` | значение | роль |
export function numbers(doc) {
  const at = doc.search(/^## \d+\. Цифры/m);
  if (at < 0) return [];
  const rest = doc.slice(at + 3), end = rest.search(/^## /m), sec = end < 0 ? rest : rest.slice(0, end);
  return [...sec.matchAll(/^\| [^|]+ \| `([^`]+)` \| ([^|]+) \|/gm)].map(m => ({ expr: m[1], val: m[2].trim() }));
}

const only = process.env.TRUTH;
for (const L of LEVELS) {
  if (only && only !== L.key) continue;
  const exists = fs.existsSync(path.join(ROOT, L.doc));

  if (!L.draft) test(`правда «${L.key}»: документ начинается с пометки правды`, () => {
    assert.ok(exists, `нет ${L.doc}`);
    assert.match(read(L.doc).slice(0, 1500), /\*\*Это правда уровня\.\*\*/, `${L.doc}: в шапке «**Это правда уровня.**»`);
  });

  test(`правда «${L.key}»: числа таблицы «Цифры» равны коду`, () => {
    const rows = exists ? numbers(read(L.doc)) : [], g = loadGame({ seed: 1 });
    assert.ok(rows.length >= L.min, `${L.doc}: строк в таблице «Цифры» ${rows.length}, нужно не меньше ${L.min}`);
    for (const { expr, val } of rows) {
      assert.match(val, /^-?\d+(,\d+)?$/, `${expr}: значение «${val}» — число с запятой`);
      assert.equal(g.ev(expr), +val.replace(',', '.'), `${expr} в коде не ${val}: поправь ${L.doc}`);
    }
  });

  test(`правда «${L.key}»: каждая константа уровня есть в документе`, () => {
    const doc = exists ? read(L.doc) : '';
    const names = L.src.flatMap(f => declared(read(f))).filter(n => !L.only || L.only.test(n));
    assert.ok(names.length > 5, `констант в ${L.src}: ${names.length}`);
    const miss = names.filter(n => !doc.includes('`' + n));
    assert.deepEqual(miss, [], `новые константы — в ${L.doc} (в «Цифры», если это число)`);
  });
}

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
