// Ключи перевода (урок 313, автор 16.12: «давай добавим переключалку языка, пока ru | en»): каждая строка с кириллицей,
// какой её увидит игрок, — ключ словаря. Игра переводит на выводе (js/i18n.js), поэтому ключ — готовая строка:
// - строка или шаблон без подстановок — как есть;
// - шаблон `…${x}…` и сцепка 'Глава ' + n + ' из ' + k — текст с {} на месте подстановок (их кусков отдельно нет);
// - строка с тегами (для страницы) — куски текста между тегами, по одному ключу на кусок;
// - index.html — текст между тегами и title, placeholder, aria-label.
// Ключи памяти и проверок (spot:…, Known.has, startsWith…) не текст для игрока — их нет.
// Запуск: node tools/i18n_keys.mjs → i18n/en/<файл>.json дополняется новыми ключами (пустой перевод), лишние убираются.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const ts = require('typescript');
export const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const CY = /[А-Яа-яЁё]/;
// словари и сам переводчик — не источники ключей
const NOT = new Set(['i18n.js', 'i18n_en.js']);
export const SOURCES = () => fs.readdirSync(ROOT + 'js').filter(f => f.endsWith('.js') && !NOT.has(f)).sort().concat('index.html');

// ключи памяти, телеметрии и проверки строк — не текст для игрока
const TECH = /^(spot|note|hint|lore|gest|law|tel|fin|cx|had|ex|seen|tip|tut|ch|chap|run|rna1|step|org|r1|organics|rna|ps|th|ev|st|tb|at|mol|sch):/;
const SKIP_CALL = /^(Spot\.had|Known\.(has|add|delete)|Tips\.(did|ok|seen)|\w+(\.\w+)*\.(startsWith|endsWith|includes|test|match|indexOf|replace|split)|tel|Tel\.ev|console\.\w+|learntK|Pin\.get|Beat\.\w+|Exam\.\w*[Uu]nit)$/;

// исходник регулярного выражения (имена частиц для значков symText и т. п.) — не текст
const RX = /\(\?[:=!<]|\[[^\]]*[а-яa-z]-[а-яa-z][^\]]*\]|\\[dswbu]|\[\^/;
/** текст с {} на месте подстановок; null — не строка */
function textOf(n, sf) {
  if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return n.text;
  if (ts.isTemplateExpression(n)) return n.head.text + n.templateSpans.map(sp => '{}' + sp.literal.text).join('');
  return null;
}
/** сцепка a + b + … : операнды по порядку */
function flat(n, out = []) {
  if (ts.isParenthesizedExpression(n)) return flat(n.expression, out);
  if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.PlusToken) { flat(n.left, out); flat(n.right, out); return out; }
  out.push(n); return out;
}
const isStr = (n, sf) => textOf(n, sf) != null;

/** вызов, в котором стоит узел (имя функции), — для SKIP_CALL */
function callOf(n, sf) {
  for (let c = n, p = n.parent; p; c = p, p = p.parent) {
    if ((ts.isCallExpression(p) || ts.isNewExpression(p)) && p.expression !== c) return p.expression.getText(sf).replace(/\s+/g, '');
    if (ts.isBlock(p) || ts.isSourceFile(p)) return null;
  }
  return null;
}
/** строка — ключ свойства или сравнение (s === 'текст'), а не вывод */
function isCompare(n) {
  const p = n.parent;
  if (p && ts.isBinaryExpression(p) && [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken].includes(p.operatorToken.kind)) return true;
  if (p && ts.isCaseClause(p) && p.expression === n) return true;
  if (p && ts.isElementAccessExpression(p) && p.argumentExpression === n) return true;
  return false;
}

/** куски текста между тегами; плюс сам текст, если тегов нет */
export function pieces(t) {
  if (!/<[a-z/][^>]*>/i.test(t)) return [t];
  // подписи внутри тегов (title, aria-label…) — свои ключи: страница переводит их отдельно от текста
  const at = [...t.matchAll(/(?:title|aria-label|placeholder|alt)="([^"]*)"/g)].map(m => m[1]).filter(s => CY.test(s) && !s.includes('="'));
  return t.split(/<[^>]*>/).map(s => s.replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&')).filter(s => CY.test(s)).concat(at);
}
/** нормальная форма ключа: края без пробелов (переводчик держит края сам) */
export const norm = t => t.replace(/^\s+|\s+$/g, '');

/** ключи одного js-файла: [{ k, line }] */
export function scanJs(file) {
  const src = fs.readFileSync(ROOT + 'js/' + file, 'utf8');
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const out = [];
  const add = (t, n) => {
    for (const p of pieces(t)) { const k = norm(p); if (CY.test(k) && !TECH.test(k) && !RX.test(k)) out.push({ k, line: sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1 }); }
  };
  const visit = n => {
    // сцепка со строкой: целиком один ключ, подстановки — {}
    if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.PlusToken && !(n.parent && ts.isBinaryExpression(n.parent) && n.parent.operatorToken.kind === ts.SyntaxKind.PlusToken)) {
      const ops = flat(n);
      if (ops.some(o => isStr(o, sf) && CY.test(textOf(o, sf)))) {
        if (!SKIP_CALL.test(callOf(n, sf) || '') && !isCompare(n)) add(ops.map(o => isStr(o, sf) ? textOf(o, sf) : '{}').join(''), n);
        // внутри операндов-выражений могут быть свои строки (условия, вызовы)
        for (const o of ops) if (!isStr(o, sf)) visit(o);
        else if (ts.isTemplateExpression(o)) for (const sp of o.templateSpans) visit(sp.expression);
        return;
      }
    }
    const t = textOf(n, sf);
    if (t != null) {
      // 'кзс'.indexOf(…) — строка как данные, не текст
      if (n.parent && ts.isPropertyAccessExpression(n.parent) && n.parent.expression === n) return;
      if (CY.test(t) && !SKIP_CALL.test(callOf(n, sf) || '') && !isCompare(n)) add(t, n);
      if (ts.isTemplateExpression(n)) for (const sp of n.templateSpans) visit(sp.expression);
      return;
    }
    n.forEachChild(visit);
  };
  visit(sf);
  return out;
}

/** ключи страницы */
export function scanHtml() {
  const src = fs.readFileSync(ROOT + 'index.html', 'utf8').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, m => m.replace(/[^\n]/g, ' '));
  const out = [];
  src.split('\n').forEach((l, i) => {
    for (const m of l.matchAll(/(?:title|placeholder|aria-label|alt|content)="([^"]*[А-Яа-яЁё][^"]*)"/g)) out.push({ k: norm(m[1]), line: i + 1 });
    for (const m of l.replace(/<[^>]*>/g, '\u0001').split('\u0001')) if (CY.test(m)) out.push({ k: norm(m.replace(/&nbsp;/g, ' ')), line: i + 1 });
  });
  return out;
}

/** все ключи по файлам: { 'core.js': [{ k, lines }] } — порядок файла, повторы склеены */
export function allKeys() {
  const res = {};
  for (const f of SOURCES()) {
    const list = f === 'index.html' ? scanHtml() : scanJs(f), m = new Map();
    for (const { k, line } of list) { const e = m.get(k); if (e) e.lines.push(line); else m.set(k, { k, lines: [line] }); }
    res[f] = [...m.values()];
  }
  return res;
}

// запуск: дополнить i18n/en/*.json
if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('tools/i18n_keys.mjs')) {
  const K = allKeys(); let n = 0, fresh = 0;
  fs.mkdirSync(ROOT + 'i18n/en', { recursive: true });
  for (const [f, list] of Object.entries(K)) {
    const p = ROOT + 'i18n/en/' + f.replace(/\.\w+$/, '') + '.json', old = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : {};
    const o = {}; for (const { k } of list) { o[k] = old[k] ?? ''; n++; if (!old[k]) fresh++; }
    if (list.length) fs.writeFileSync(p, JSON.stringify(o, null, 1) + '\n'); else if (fs.existsSync(p)) fs.unlinkSync(p);
  }
  console.log(`ключей ${n}, без перевода ${fresh}`);
  if (process.argv.includes('--ctx')) { // контекст для переводчика: файл, строки, ключ
    const out = process.argv[process.argv.indexOf('--ctx') + 1];
    fs.writeFileSync(out, JSON.stringify(K, null, 1));
  }
}
