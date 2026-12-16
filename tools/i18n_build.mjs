// Словарь игры (урок 313): i18n/en/*.json → js/i18n_en.js — один вызов I18N.load({...}), его грузит js/i18n.js, когда выбран
// английский. Один ключ в разных файлах — первый перевод (повторы печатаются). Подпись внутри ключа (title="…") — ещё и
// отдельным ключом: страница переводит атрибут отдельно от текста. Запуск: node tools/i18n_build.mjs [--check]
// --check — только сравнить с тем, что лежит в js/i18n_en.js (тест: словарь пересобран).
import fs from 'node:fs';
const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const CY = /[А-Яа-яЁё]/;

export function build() {
  const dir = ROOT + 'i18n/en/', all = /** @type {Record<string, string>} */ ({}), clash = [];
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) {
    const o = JSON.parse(fs.readFileSync(dir + f, 'utf8'));
    for (const [k, v] of Object.entries(o)) {
      if (!v) continue;
      if (k in all) { if (all[k] !== v) clash.push(`${f}: ${k.slice(0, 60)}`); continue; }
      all[k] = v;
      // title="…" внутри ключа — и отдельным ключом
      const ka = [...k.matchAll(/(?:title|aria-label|placeholder)="([^"]*)"/g)].map(m => m[1]), va = [...v.matchAll(/(?:title|aria-label|placeholder)="([^"]*)"/g)].map(m => m[1]);
      ka.forEach((a, i) => { if (CY.test(a) && va[i] && !(a in all)) all[a] = va[i]; });
    }
  }
  const js = '// Собрано tools/i18n_build.mjs из i18n/en/*.json — руками не править (урок 313)\nI18N.load(' + JSON.stringify(all) + ');\n';
  return { js, n: Object.keys(all).length, clash };
}

if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('tools/i18n_build.mjs')) {
  const { js, n, clash } = build(), out = ROOT + 'js/i18n_en.js';
  if (process.argv.includes('--check')) {
    const same = fs.existsSync(out) && fs.readFileSync(out, 'utf8') === js;
    console.log(same ? 'js/i18n_en.js собран' : 'js/i18n_en.js устарел: node tools/i18n_build.mjs'); process.exit(same ? 0 : 1);
  }
  fs.writeFileSync(out, js);
  console.log(`ключей ${n}, ${Math.round(js.length / 1024)} КБ` + (clash.length ? `; разные переводы одного ключа (взят первый): ${clash.length}` : ''));
  for (const c of clash.slice(0, 20)) console.log('  ' + c);
}
