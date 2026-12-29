// Все тексты игрока одним списком — на пересмотр (автор 05.12: «мне нужны все тексты и надо будет их пересмотреть»).
// Берёт каждую строку с кириллицей из js/*.js (парсер TypeScript: комментарии не попадают) и из index.html, складывает
// по уровням и по тому, как игрок их видит (пауза, надпись, задание, лента главы…), в порядке файла.
// Запуск: node tools/texts.mjs [--json путь] → TEXTS.md в корне.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const CY = /[А-Яа-яЁё]/;

// уровень и файл — в порядке игры
const FILES = [
  ['lore.js', 'Лор: пролог и итоги уровней'],
  ['s_particles.js', 'Уровень 1 · Частицы'],
  ['s0_tangle.js', 'Уровень 2 · Адроны: клубки'],
  ['s0_thread.js', 'Уровень 2 · Адроны: правила нити'],
  ['s1_evo.js', 'Уровень 3 · Ядра («Эволюция ядра»)'],
  ['s1_nuclei.js', 'Уровни 3–4 · общее о ядрах'],
  ['s_stars.js', 'Уровень 4 · Звёзды'],
  ['s_star2.js', 'Уровень 4 · Звёзды с внешним слоем (?stars=1)'],
  ['s2_atoms.js', 'Уровень 5 · Атомы'],
  ['s3_table.js', 'Уровень 6 · Молекулы («Стол элементов»)'],
  ['chem.js', 'Уровень 6 · Молекулы: каталог соединений (общий)'],
  ['hadron.js', 'Уровень 2 · Адроны: зоопарк адронов (общий)'],
  ['s4_organics.js', 'Уровень 7 · Органика'],
  ['s5_rna.js', 'Уровень 8 · Мир РНК'],
  ['core.js', 'Общее: ядро (проверки, главы, подсказки)'],
  ['main.js', 'Общее: меню, лестница, переходы'],
  ['codex.js', 'Кодекс открытий'],
  ['universe.js', 'Параметры Вселенной (частицы, законы)'],
  ['gestures.js', 'Жесты'], ['sling.js', 'Рогатка'], ['online.js', 'Рекорды онлайн'],
];

// ключи памяти, телеметрии и проверки строк — не текст для игрока
const TECH = /^(spot|note|hint|lore|gest|law|tel|fin|cx|had|ex|seen|tip|tut|ch|run):/;
const SKIP_CALL = /^(Spot\.had|Known\.(has|add)|\w+\.startsWith|\w+\.includes|\w+\.test|\w+\.match|\w+\.indexOf|tel|Tel\.ev|console\.\w+)$/;

const KIND = [
  ['Пауза (стоп-кадр)', s => /(^|\.)spot$|^Spot\.show$|spotEl/i.test(s.call || '') || s.key === 'spot' || /SPOT|_WHY$|^whySpot$|^cellWhy$|^spotNew$|^SCH_MOUSE$/.test(s.owner || '')],
  ['Надпись у цели', s => /^(HIT_TXT|VOID_TXT|CASC_MISS)$/.test(s.owner || '')],
  ['Надпись у цели', s => /caption/i.test(s.call || '')],
  ['Лента и экран главы', s => /(_CH|CHAPTERS|EPOCHS|_CHN?|CH_NAME|Title)$/.test(s.owner || '') || /chapCine|Cine\.show|showScene|chapPraise/.test(s.call || '')],
  ['Задание (карточка, шаги)', s => /^(steps0?|schoolSteps|exSteps|stepsEx|starPool)$/.test(s.owner || '') || /hudTask|Exam\.free/.test(s.call || '')],
  ['Подсказка', s => /(Hint|Talk|Pin)\.|tipLine|tipMsg|^this\.(once|explain|note|say)$/.test(s.call || '') || /hint|Hint|teach|explain|Explain|guide|schTxt|gest$/.test(s.owner || '')],
  ['Всплывающая строка', s => /^(this\.float|float|msg|Tally\.note|pop|this\.pop)$/.test(s.call || '')],
  ['Итог, проверка, рекорд', s => /^(tally|verdict|judge|rec|exEnd|exHud|exSpec|sum|EXAM_U|LORE_END)$/.test(s.owner || '') || /Exam\.(done|end)|this\.exEnd/.test(s.call || '')],
  ['Лавка, законы, улучшения', s => (/(_UP|LAWS|_LAW|grant|shopItems|buy|up|lawsHtml|Uni\w*)$/.test(s.owner || '') || /^(law|LAW_)/.test(s.owner || '')) || /LawPop|Uni\.learn/.test(s.call || '')],
  ['Подпись на экране', s => /^(label|labelIn|labelL|ctx\.fillText|hudBanner|gRow|gestRow|wrapText|Counts\.draw|tag)$/.test(s.call || '')],
];
const kindOf = s => s.file === 'lore.js' ? (s.owner === 'LORE_END' ? 'Лор: итог уровня' : 'Лор: пролог и прочее')
  : (KIND.find(([, f]) => f(s)) || ['Прочее'])[0];

function scan(file) {
  const src = fs.readFileSync(ROOT + 'js/' + file, 'utf8');
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const text = n => {
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return n.text;
    if (ts.isTemplateExpression(n)) {
      let s = n.head.text;
      for (const sp of n.templateSpans) { // подстановка: имя переменной или «…», код целиком читать незачем
        const e = sp.expression.getText(sf).replace(/\s+/g, ' ');
        s += '{' + (/^[\w$.]+$/.test(e) ? e.split('.').pop() : '…') + '}' + sp.literal.text;
      }
      return s;
    }
    return null;
  };
  const out = [];
  const ctx = n => {
    let key = null, owner = null, call = null, grp = null;
    for (let c = n, p = n.parent; p; c = p, p = p.parent) {
      if (!key && ts.isPropertyAssignment(p) && p.initializer === c) key = p.name.getText(sf);
      if (!call && (ts.isCallExpression(p) || ts.isNewExpression(p)) && p.expression !== c) call = p.expression.getText(sf).replace(/\s+/g, '');
      if (grp == null && (ts.isObjectLiteralExpression(p) || ts.isCallExpression(p))) grp = p.getStart(sf);
      if (!owner && (ts.isMethodDeclaration(p) || ts.isFunctionDeclaration(p)) && p.name) owner = p.name.getText(sf);
      if (!owner && ts.isPropertyAssignment(p) && (ts.isArrowFunction(p.initializer) || ts.isFunctionExpression(p.initializer))) owner = p.name.getText(sf);
      if (!owner && ts.isVariableDeclaration(p)) owner = p.name.getText(sf);
    }
    return { key, owner, call, grp };
  };
  const visit = n => {
    const t = text(n);
    if (t != null) {
      if (CY.test(t)) out.push({ file, line: sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1, t, ...ctx(n) });
      return; // шаблон берём целиком, вложенные строки — внутри {…}
    }
    n.forEachChild(visit);
  };
  visit(sf);
  return out.filter(s => !TECH.test(s.t) && !SKIP_CALL.test(s.call || ''));
}

// строки одного объекта или вызова — один пункт (заголовок и строка паузы, t и h шага)
function items(list) {
  const res = [];
  for (const s of list) {
    const last = res[res.length - 1];
    if (last && s.grp != null && last.grp === s.grp) { last.parts.push(s); continue; }
    res.push({ grp: s.grp, line: s.line, owner: s.owner, call: s.call, kind: kindOf(s), parts: [s] });
  }
  for (const it of res) it.kind = it.parts.map(kindOf).find(k => k !== 'Прочее') || 'Прочее';
  return res;
}

function html() {
  const src = fs.readFileSync(ROOT + 'index.html', 'utf8').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, m => m.replace(/[^\n]/g, ' '));
  const lines = src.split('\n'), out = [];
  lines.forEach((l, i) => {
    const bits = [];
    for (const m of l.matchAll(/(?:title|placeholder|aria-label|alt)="([^"]*[А-Яа-яЁё][^"]*)"/g)) bits.push(m[1]);
    for (const m of l.replace(/<[^>]*>/g, '\u0001').split('\u0001')) if (CY.test(m)) bits.push(m.trim());
    if (bits.length) out.push({ line: i + 1, kind: 'Страница (index.html)', owner: '', call: '', parts: bits.map(t => ({ t, key: null })) });
  });
  return out;
}

const esc = t => t.replace(/<\/(div|p|li|h\d|b)>\s*<(div|p|li|h\d|b)[^>]*>/g, ' · ').replace(/<br\s*\/?>/g, ' ⏎ ').replace(/<[^>]+>/g, '')
  .replace(/\n/g, ' ⏎ ').replace(/\s+/g, ' ').trim();
const ORDER = ['Лор: пролог и прочее', 'Лор: итог уровня', 'Лента и экран главы', 'Задание (карточка, шаги)', 'Пауза (стоп-кадр)', 'Надпись у цели', 'Подсказка', 'Всплывающая строка',
  'Лавка, законы, улучшения', 'Итог, проверка, рекорд', 'Подпись на экране', 'Прочее', 'Страница (index.html)'];
const all = [];
let md = `# Все тексты игры\n\nВыгрузка \`node tools/texts.mjs\` (автор 05.12: «мне нужны все тексты и надо будет их пересмотреть, сейчас все выглядит как учебник»).\n` +
  `Каждая строка с кириллицей из кода, по уровням и по тому, как её видит игрок; внутри — в порядке файла. \`стр.\` — строка в js/файле,\n` +
  `\`{…}\` — то, что игра подставляет (число, имя частицы). Части одного пункта (заголовок паузы и её строка, заголовок шага и подсказка)\n` +
  `разделены « ‖ ». Вид определён по коду грубо: часть строк может стоять не в своей группе, «Прочее» — всё, что не распознано.\n`;
const sections = FILES.map(([f, name]) => ({ f, name, its: items(scan(f)) }));
sections.push({ f: 'index.html', name: 'Страница: меню, окна, кнопки', its: html() });
let total = 0;
const bodyOf = it => it.parts.map(p => (p.key && !/^\d/.test(p.key) && it.parts.length > 1 ? `*${p.key}:* ` : '') + esc(p.t)).join(' ‖ ');
for (const s of sections) { // одинаковый текст в одном файле — один пункт, строки через запятую
  const seen = new Map();
  s.its = s.its.filter(it => { const b = bodyOf(it), was = seen.get(b); if (was) { was.lines.push(it.line); return false; } it.lines = [it.line]; seen.set(b, it); return true; });
}
for (const { f, name, its } of sections) {
  if (!its.length) continue;
  md += `\n## ${name} — \`${f}\` (${its.length})\n`;
  for (const k of ORDER) {
    const g = its.filter(it => it.kind === k);
    if (!g.length) continue;
    md += `\n### ${k} (${g.length})\n\n`;
    for (const it of g) {
      md += `- \`${it.lines.join(', ')}\` ${bodyOf(it)}\n`;
      let h = 2166136261; for (const ch of f + bodyOf(it)) h = Math.imul(h ^ ch.codePointAt(0), 16777619) >>> 0; // id по тексту: строки кода сдвигаются, отметки — нет
      all.push({ id: f.replace(/\.\w+$/, '') + '-' + h.toString(36), f, lvl: name, kind: k, lines: it.lines, parts: it.parts.map(p => ({ k: p.key, t: esc(p.t) })) });
      total++;
    }
  }
}
md = md.replace('\n\n## ', `\nВсего пунктов: ${total}.\n\n## `);
fs.writeFileSync(ROOT + 'TEXTS.md', md);
const j = process.argv.indexOf('--json');
if (j > 0) fs.writeFileSync(process.argv[j + 1], JSON.stringify(all));
console.log('пунктов', total);
