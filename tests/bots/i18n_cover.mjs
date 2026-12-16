// Покрытие перевода (урок 313): бот проходит всю игру по-английски, каждая строка холста и страницы идёт через tr(),
// чего нет в словаре — в I18N.miss. Запуск: node tests/bots/i18n_cover.mjs [зерно] [предел, с] → список строк без перевода.
// Холст в харнессе — заглушка: fillText и measureText ловим на ней; страницу — обходом элементов каждые 15 кадров.
import fs from 'node:fs';
import path from 'node:path';
import { loadGame, ROOT } from '../harness.mjs';
import { FRAME } from './common.mjs';

const MODS = ['particles', 'quarks', 'nuclei', 'stars', 'atoms', 'molecules', 'organics', 'rna'];

/** @param {number} seed @param {number} maxSec @param {string[]} [only] уровни (по умолчанию все) */
export async function cover(seed = 1, maxSec = 1500, only = MODS) {
  const g = loadGame({ seed, lore: true });
  g.ev(fs.readFileSync(path.join(ROOT, 'js/i18n_en.js'), 'utf8'));
  g.ev("I18N.set('en')");
  const glob = g.ev('globalThis');
  glob.__els = g.els;
  g.ev(`
    ctx.fillText = t => { tr(String(t)); }; ctx.strokeText = t => { tr(String(t)); };
    { const m = ctx.measureText; ctx.measureText = t => m(tr(String(t))); }
    globalThis.__scanDom = () => { for (const el of __els.values()) for (const h of [el.textContent, el.innerHTML, el.title, el.placeholder]) {
      if (!h || !/[А-Яа-яЁё]/.test(String(h))) continue;
      for (const p of String(h).replace(/&nbsp;/g, ' ').split(/<[^>]*>/)) if (/[А-Яа-яЁё]/.test(p)) tr(p);
      for (const m of String(h).matchAll(/(?:title|aria-label|placeholder)="([^"]*)"/g)) tr(m[1]);
    } };
    { const t0 = tick; let n = 0; tick = function (dt) { t0(dt); if (++n % 15 === 0) __scanDom(); }; }
  `);
  g.ev(FRAME);
  const res = [];
  g.ev("document.getElementById('go').onclick()");
  for (const k of MODS) {
    const at = g.ev('G.stage ? G.stage.key : null');
    if (at !== k) { res.push(`${k}: на входе ${at}`); break; }
    if (!only.includes(k)) { g.ev('advance(); G.trans = 99'); continue; }
    g.ev((await import(`./${k === 'molecules' ? 'table' : k}.mjs`)).BOT);
    const r = JSON.parse(g.ev(`JSON.stringify(__bot_${k}(${maxSec}))`));
    res.push(`${k}: ${r.ok ? 'пройден' : 'СТОП ' + r.why} за ${r.secs} с`);
    if (!r.ok) break;
  }
  g.ev('__scanDom()');
  return { res, miss: /** @type {string[]} */ (JSON.parse(g.ev('JSON.stringify([...I18N.miss])'))) };
}

if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('bots/i18n_cover.mjs')) {
  const seed = Number(process.argv[2]) || 1, max = Number(process.argv[3]) || 1500;
  const only = process.argv[4] ? process.argv[4].split(',') : MODS;
  const t0 = Date.now(), { res, miss } = await cover(seed, max, only);
  console.log(res.join('\n'));
  console.log(`\nбез перевода: ${miss.length} (${Math.round((Date.now() - t0) / 1000)} с счёта)`);
  for (const m of miss) console.log(JSON.stringify(m));
}
