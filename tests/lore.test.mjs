// Лор (урок 196, design/0_lore.md): пролог до школы жестов один раз за жизнь имени, серия итога в конце каждого уровня,
// листается кнопками, закрывается крестиком; тексты без «эпохи», «этапа», «справа», «внизу» и длинных тире
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

const cine = g => g.ev(`document.getElementById('cinein').innerHTML`);

test('серия есть у каждого уровня и у пролога: 3–6 кадров, кадр в 1–3 строки, первый кадр без чисел игрока', () => {
  const g = loadGame({ lore: true });
  const keys = g.ev('STAGES.map(s => s.key)');
  assert.ok(g.ev('LORE_PROLOG.length') >= 3 && g.ev('LORE_PROLOG.length') <= 6);
  for (const k of keys) {
    const n = g.ev(`(LORE_END['${k}'] || []).length`);
    assert.ok(n >= 3 && n <= 6, `${k}: ${n} кадров`);
    assert.equal(g.ev(`typeof LORE_END['${k}'][0].p`), 'string', `${k}: первый кадр повторяет «История Вселенной»`);
  }
  const lines = g.ev(`JSON.stringify([...LORE_PROLOG, ...Object.values(LORE_END).flat()].filter(f => typeof f.p === 'string').map(f => f.p))`);
  for (const p of JSON.parse(lines)) assert.ok(p.split('\n').length <= 3, p);
});

test('одна правда лора: заголовок и неизменный текст каждого кадра есть в design/0_lore.md', async () => {
  const { readFileSync } = await import('node:fs');
  const doc = readFileSync(new URL('../design/0_lore.md', import.meta.url), 'utf8');
  const g = loadGame({ lore: true });
  const fr = JSON.parse(g.ev(`JSON.stringify([...LORE_PROLOG, ...Object.values(LORE_END).flat()].map(f => [f.t, typeof f.p === 'string' ? f.p : '']))`));
  for (const [t, p] of fr) {
    assert.ok(doc.includes(`| ${t} |`), `кадр «${t}» — в design/0_lore.md`);
    if (p) assert.ok(doc.includes(p.replace(/\n/g, ' ')), `текст кадра «${t}» в документе другой`);
  }
});

test('тексты лора: нет «эпохи», «этапа», «справа», «внизу», длинного тире; и с числами игрока', () => {
  const g = loadGame({ lore: true });
  // все строки: неизменные и собранные из чисел (уровни подставлены условно: функции берут что есть, иначе пропускают)
  const all = g.ev(`(() => { const fake = { st: { heatRes: { T0: 1000 }, eRes: 3, np: () => ({ p: 21, n: 4 }), st: { own: 2, split: 7 }, tally: () => ({ rows: [['твой путь', 'p → ²H → ⁴He']] }), Y: () => .25,
      cnt: () => 2, aEnd: [11, 14], found: [1, 2, 3], kin: () => 8 }, h: { handoff: [1, 2, 3], soupList: [1, 2], frozen: { done: 9 } }, failed: true };
    const out = []; for (const f of [...LORE_PROLOG, ...Object.values(LORE_END).flat()]) { out.push(f.t, f.k); out.push(typeof f.p === 'function' ? f.p(fake) : f.p); }
    return out.join('\\n'); })()`);
  for (const re of [/[Ээ]пох/, /[Ээ]тап/, /справа/i, /внизу/i, /—/]) assert.ok(!re.test(all), String(re));
  assert.match(all, /1000 ГэВ/); assert.match(all, /21 протон/); assert.match(all, /11 атомов из 14/); assert.match(all, /Цель уровня не взята/);
});

test('пролог: перед пустотой «Частиц» при первом забеге имени, пауза; листается; второй забег — без пролога', () => {
  const g = loadGame({ lore: true });
  g.ev(`document.getElementById('go').onclick()`);
  assert.equal(g.ev('Cine.stop'), true, 'пролог — пауза');
  assert.match(cine(g), /Пролог/); assert.match(cine(g), /До начала/); assert.match(cine(g), /Дальше ›/);
  assert.equal(g.ev(`Known.has('lore:prolog')`), true);
  const n = g.ev('LORE_PROLOG.length');
  for (let i = 1; i < n; i++) g.ev(`Lore.sets[Lore.n].at = -1e9; Lore.page(1, Lore.n)`);
  assert.equal(g.ev('Lore.sets[Lore.n].i'), n - 1);
  assert.match(g.ev('Lore.html(Lore.n)'), /class="cx go">Начать/, 'последний кадр закрывает ленту кнопкой');
  g.play(60); g.ev('Cine.skip()'); assert.equal(g.ev('Cine.on && /class="lore"/.test(document.getElementById("cinein").innerHTML)'), false);
  // тот же игрок, новый забег — пролога нет
  const g2 = loadGame({ lore: true, storage: Object.fromEntries(g.store) });
  g2.ev(`document.getElementById('go').onclick()`);
  assert.equal(g2.ev('Lore.busy()'), false);
});

test('серия итога: advance показывает «Итог уровня» паузой до перехода, переход стоит; «История Вселенной»', () => {
  const g = loadGame({ lore: true });
  g.ev(`Known.add('lore:prolog'); G.started = true; advance()`);
  assert.equal(g.ev('G.stageI'), 1);
  assert.equal(g.ev('Cine.stop'), true);
  assert.match(cine(g), /Итог уровня 1 · Частицы/); assert.match(cine(g), /Первая микросекунда/);
  assert.match(g.ev(`Lore.sets[Lore.n].go`), /К уровню «Адроны»/);
  assert.equal(g.ev('Lore.busy()'), true);
  // пауза держит мир: переход стоит, пока серия не закрыта
  const tr = g.ev('G.trans'); g.play(60); assert.equal(g.ev('G.trans'), tr);
  g.ev('Cine.skip()'); g.play(1);
  assert.equal(g.ev('Lore.busy()'), false);
  // «История Вселенной» из меню: пролог и пройденные уровни
  g.ev('Lore.story()');
  assert.match(cine(g), /История Вселенной/);
  assert.equal(g.ev('Lore.sets[Lore.n].fr.length'), g.ev('LORE_PROLOG.length') + 1);
});

test('в тестах по умолчанию серий нет (harness: lore = false)', () => {
  const g = loadGame();
  g.ev(`G.started = true; advance()`);
  assert.equal(g.ev('Lore.busy()'), false);
});
