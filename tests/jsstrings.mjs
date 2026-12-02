// Строки JS вне комментариев: '…', "…", `…` (у шаблона — его текстовые куски, код в ${} разбирается как код).
// Для тестов текста на экране (урок 136): тире, «справа» / «внизу», слова единиц игры.
/** @param {string} src @returns {{ line: number, s: string }[]} */
export function strings(src) {
  /** @type {{ line: number, s: string }[]} */
  const out = []; let i = 0, line = 1; const n = src.length;
  const regexOk = () => { let k = i - 1; while (k >= 0 && /\s/.test(src[k])) k--; return k < 0 || /[(,=:[!&|?{};+\-*%<>~^]/.test(src[k]) || /\b(return|typeof|case|in|of)$/.test(src.slice(Math.max(0, k - 6), k + 1)); };
  /** @param {boolean} stopBrace */
  function code(stopBrace) {
    let depth = 0;
    while (i < n) {
      const c = src[i];
      if (c === '\n') { line++; i++; continue; }
      if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
      if (c === '/' && src[i + 1] === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') line++; i++; } i += 2; continue; }
      if (c === '{') { depth++; i++; continue; }
      if (c === '}') { if (stopBrace && depth === 0) { i++; return; } depth--; i++; continue; }
      if (c === '\'' || c === '"') {
        const q = c, l0 = line; let s = ''; i++;
        while (i < n && src[i] !== q && src[i] !== '\n') { if (src[i] === '\\') { s += src[i] + src[i + 1]; i += 2; continue; } s += src[i]; i++; }
        i++; out.push({ line: l0, s }); continue;
      }
      if (c === '`') { tpl(); continue; }
      if (c === '/' && regexOk()) {
        i++;
        while (i < n && src[i] !== '/' && src[i] !== '\n') { if (src[i] === '\\') i++; else if (src[i] === '[') { while (i < n && src[i] !== ']') { if (src[i] === '\\') i++; i++; } } i++; }
        i++; while (/[a-z]/.test(src[i] || '')) i++; continue;
      }
      i++;
    }
  }
  function tpl() {
    const l0 = line; let s = ''; i++;
    while (i < n && src[i] !== '`') {
      if (src[i] === '\\') { s += src[i] + src[i + 1]; i += 2; continue; }
      if (src[i] === '$' && src[i + 1] === '{') { i += 2; s += '${…}'; code(true); continue; }
      if (src[i] === '\n') line++;
      s += src[i]; i++;
    }
    i++; out.push({ line: l0, s });
  }
  code(false);
  return out;
}
