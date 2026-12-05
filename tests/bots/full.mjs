// Сквозной прогон всей игры ботом (автор 04.12: «Пусть бот пройдет игру от и до и скажите среднее время которое потратит новичок»).
// Запуск: node tests/bots/full.mjs [зёрна…] (по умолчанию 1 2 3). Новое имя (чистая память), экран «Начать», пролог, школа жестов,
// восемь уровней подряд с естественными переходами (наследство уровня), до экрана конца и серии лора итога. Каждый уровень играет
// свой бот (tests/bots/<key>.mjs) через общий кадр __frame() (common.mjs). Печать: по уровням — время бота, из него игра, паузы,
// лор; оценка новичка: чтение пауз по знакам, лор как идёт, игра бота × k (k = 1,5 / 2 / 3 — допущение, не мера).
import { loadGame } from '../harness.mjs';
import { FRAME, novice } from './common.mjs';

const MODS = ['particles', 'quarks', 'nuclei', 'stars', 'atoms', 'molecules', 'organics', 'rna'];
const NAMES = { particles: 'Частицы', quarks: 'Адроны', nuclei: 'Ядра', stars: 'Звёзды', atoms: 'Атомы', molecules: 'Молекулы', organics: 'Органика', rna: 'Мир РНК' };
const bots = {};
for (const k of MODS) bots[k] = (await import(`./${k}.mjs`)).BOT;

/** @param {number} seed */
export function runFull(seed, maxSec = 1800) {
  const g = loadGame({ seed, lore: true, mol0: true }); // уровень 6 — прежние «Молекулы»: бота стола (урок 235) ещё нет
  g.ev(FRAME);
  for (const k of MODS) g.ev(bots[k]);
  const res = [];
  g.ev("document.getElementById('go').onclick()");
  for (const k of MODS) {
    const at = g.ev('G.stage ? G.stage.key : null');
    if (at !== k) { res.push({ key: k, ok: false, why: `на входе уровень ${at}` }); break; }
    const r = JSON.parse(g.ev(`JSON.stringify(__bot_${k}(${maxSec}))`));
    res.push({ key: k, ...r });
    if (!r.ok) break;
  }
  const R = JSON.parse(g.ev('JSON.stringify(__R)'));
  return { seed, res, R, ended: g.ev('!!G.ended') };
}

const fmt = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1].endsWith('full.mjs')) {
  const seeds = process.argv.slice(2).map(Number).filter(Boolean);
  const all = [];
  for (const seed of seeds.length ? seeds : [1, 2, 3]) {
    const t0 = Date.now(), run = runFull(seed);
    all.push(run);
    console.log(`\nзерно ${seed}: ${run.ended ? 'игра пройдена до конца' : 'НЕ до конца'} (${Math.round((Date.now() - t0) / 1000)} с счёта)`);
    for (const r of run.res) console.log(`  ${NAMES[r.key]}: ${r.ok ? 'пройден' : 'СТОП ' + r.why} за ${r.secs} с`);
    let tot = { bot: 0, play: 0, read: 0, lore: 0, k15: 0, k2: 0, k3: 0 };
    console.log('  уровень     бот    игра  чтение  лор   новичок ×1,5 / ×2 / ×3   пауз  знаков  проверок');
    for (const k of MODS) {
      const L = run.R.lv[k]; if (!L) continue;
      const a = novice(L, 1.5), b = novice(L, 2), c = novice(L, 3);
      tot.bot += a.bot; tot.play += a.play; tot.read += a.read; tot.lore += a.lore; tot.k15 += a.est; tot.k2 += b.est; tot.k3 += c.est;
      console.log(`  ${NAMES[k].padEnd(10)} ${fmt(a.bot).padStart(6)} ${fmt(a.play).padStart(6)} ${fmt(a.read).padStart(6)} ${fmt(a.lore).padStart(5)}   ${fmt(a.est).padStart(6)} / ${fmt(b.est).padStart(6)} / ${fmt(c.est).padStart(6)}   ${String(L.cine + L.spot).padStart(4)}  ${String(L.chars).padStart(6)}  ${L.exams}`);
    }
    console.log(`  ВСЕГО      ${fmt(tot.bot).padStart(6)} ${fmt(tot.play).padStart(6)} ${fmt(tot.read).padStart(6)} ${fmt(tot.lore).padStart(5)}   ${fmt(tot.k15).padStart(6)} / ${fmt(tot.k2).padStart(6)} / ${fmt(tot.k3).padStart(6)}`);
  }
  console.log('\nJSON ' + JSON.stringify(all.map(r => ({ seed: r.seed, ended: r.ended, res: r.res.map(x => ({ key: x.key, ok: x.ok, secs: x.secs, why: x.why })), lv: r.R.lv }))));
}
