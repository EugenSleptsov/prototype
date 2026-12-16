// Языки ru | en (урок 313, автор 16.12: «давай добавим переключалку языка, пока ru | en»). Правда — design/0_i18n.md.
// Словарь полон и сверен с кодом, собран в js/i18n_en.js; tr() переводит строку, шаблон, сцепку; русский — как был.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadGame, ROOT } from './harness.mjs';
import { allKeys } from '../tools/i18n_keys.mjs';
import { build } from '../tools/i18n_build.mjs';

const DIR = path.join(ROOT, 'i18n/en');
const dict = () => Object.fromEntries(fs.readdirSync(DIR).map(f => [f.replace(/\.json$/, ''), JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'))]));

test('ключи словаря совпадают со строками кода: node tools/i18n_keys.mjs', () => {
  const K = allKeys(), D = dict();
  for (const [f, list] of Object.entries(K)) {
    const name = f.replace(/\.\w+$/, ''), have = new Set(Object.keys(D[name] || {}));
    const lost = list.map(x => x.k).filter(k => !have.has(k));
    assert.deepEqual(lost.slice(0, 5), [], `${f}: строк нет в i18n/en/${name}.json (${lost.length})`);
  }
});

test('каждая строка переведена по правилам 0_i18n.md §2', () => {
  const bad = [], ph = (/** @type {string} */ s) => (s.match(/\{\d*\}/g) || []).length, nl = (/** @type {string} */ s) => (s.match(/\n/g) || []).length;
  for (const [f, o] of Object.entries(dict())) for (const [k, v] of Object.entries(o)) {
    const why = !v ? 'нет перевода' : /[А-Яа-яЁё]/.test(v) ? 'кириллица' : ph(v) !== ph(k) ? 'подстановки' : nl(v) !== nl(k) ? 'строки'
      : /—/.test(v) && !/—/.test(k) ? 'длинное тире' : /\b(on the right|at the bottom)\b/i.test(v) ? 'справа/внизу' : '';
    if (why) bad.push(`${f}: ${why}: ${k.slice(0, 50)}`);
  }
  assert.deepEqual(bad.slice(0, 10), [], `ошибок ${bad.length}`);
});

test('js/i18n_en.js собран из i18n/en: node tools/i18n_build.mjs', () => {
  assert.equal(fs.readFileSync(path.join(ROOT, 'js/i18n_en.js'), 'utf8'), build().js);
});

/** игра по-английски */
function en() {
  const g = loadGame({ seed: 3 });
  g.ev(fs.readFileSync(path.join(ROOT, 'js/i18n_en.js'), 'utf8'));
  g.ev("I18N.set('en')");
  return g;
}

test('tr: строка, шаблон с подстановкой, сцепка и число со словом; русский — как есть', () => {
  const g = en();
  assert.equal(g.ev("tr('Начать')"), 'Start');
  assert.equal(g.ev("tr('  Начать\\n')"), '  Start\n', 'края строки сохраняются');
  // шаблон: подставленное тоже переводится
  assert.equal(g.ev("tr('начать с уровня «Частицы»')"), g.ev("tr('начать с уровня «{}»'.replace('{}', 'Частицы'))").replace('Частицы', 'Particles'));
  assert.doesNotMatch(g.ev("tr('начать с уровня «Частицы»')"), /[А-Яа-яЁё]/);
  // сцепка двух строк через перевод строки и « · »
  assert.equal(g.ev("tr('Начать\\nКодекс')"), 'Start\nCodex');
  assert.equal(g.ev("tr('Начать · Кодекс')"), 'Start · Codex');
  // без кириллицы и не строка — как есть
  assert.equal(g.ev("tr('PROTO // TYPE')"), 'PROTO // TYPE');
  assert.equal(g.ev('tr(5)'), 5);
  // русский: без перевода
  g.ev("I18N.set('ru')");
  assert.equal(g.ev("tr('Начать')"), 'Начать');
  assert.equal(g.store.get('proto.lang'), 'ru', 'выбор запомнен');
});

test('язык запоминается: при загрузке с proto.lang = en игра по-английски', () => {
  const g = loadGame({ seed: 1, storage: { 'proto.lang': 'en' } });
  assert.equal(g.ev('I18N.lang'), 'en');
  g.ev(fs.readFileSync(path.join(ROOT, 'js/i18n_en.js'), 'utf8'));
  assert.equal(g.ev("tr('Кодекс')"), 'Codex');
  const r = loadGame({ seed: 1 });
  assert.equal(r.ev('I18N.lang'), 'ru', 'без выбора — русский');
});

test('метки частиц и значки мыши работают и в английской строке', () => {
  const g = en();
  assert.match(g.ev("symText('Catch the electron')"), /electron \[e⁻\]/);
  assert.deepEqual(JSON.parse(g.ev("JSON.stringify(gestOf('Hold and release, then right-click'))")), ['hold', 'release', 'rclick']);
  assert.deepEqual(JSON.parse(g.ev("JSON.stringify(gestOf('press X to drop'))")), ['key:X']);
});

test('школа жестов и начало «Частиц» по-английски: всё на холсте и странице есть в словаре', async () => {
  const { cover } = await import('./bots/i18n_cover.mjs');
  const { miss } = await cover(2, 240, ['particles']);
  assert.deepEqual(miss, [], 'строки без перевода');
});
