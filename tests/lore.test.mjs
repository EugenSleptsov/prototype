// Лор (урок 201, design/0_lore.md): пролог до школы жестов один раз за жизнь имени, серия итога в конце каждого уровня,
// театр строк: строки проявляются и тают по одной, кадры идут сами, клик — быстрее, ✕ — закрыть (урок 205); тексты без «эпохи», «этапа», «справа», «внизу» и длинных тире
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

// кадр — связный рассказ (автор 07.12, design/0_voice.md): до 5 строк с ручным переносом, строка не длиннее 60 знаков
test('серия есть у каждого уровня и у пролога: 3–6 кадров, кадр в 1–5 строк до 60 знаков, первый кадр без чисел игрока', () => {
  const g = loadGame({ lore: true });
  const keys = g.ev('STAGES.map(s => s.key)');
  assert.ok(g.ev('LORE_PROLOG.length') >= 3 && g.ev('LORE_PROLOG.length') <= 6);
  for (const k of keys) {
    const n = g.ev(`(LORE_END['${k}'] || []).length`);
    assert.ok(n >= 3 && n <= 6, `${k}: ${n} кадров`);
    assert.equal(g.ev(`typeof LORE_END['${k}'][0].p`), 'string', `${k}: первый кадр повторяет «История Вселенной»`);
  }
  const lines = g.ev(`JSON.stringify([...LORE_PROLOG, ...Object.values(LORE_END).flat()].filter(f => typeof f.p === 'string').map(f => f.p))`);
  for (const p of JSON.parse(lines)) assert.ok(p.split('\n').length <= 5 && p.split('\n').every(l => l.length <= 60), p);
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
  assert.match(all, /1000 ГэВ/); assert.match(all, /21 протон/); assert.match(all, /11 целых атомов из 14/); assert.match(all, /Вселенная не ждёт/); assert.ok(!/Цель уровня не взята|гипотез|[Пп]равило игры|одел/.test(all), 'голос А: без оправданий и «одел» (урок 233)');
});

test('пролог: перед пустотой «Частиц» при первом забеге имени — театр строк, время стоит; строки по одной, кадры сами; второй забег — без пролога', () => {
  const g = loadGame({ lore: true });
  g.ev(`document.getElementById('go').onclick()`);
  assert.equal(g.ev('!!Lore.run'), true, 'пролог идёт');
  assert.equal(g.ev('Lore.run.head'), 'Пролог');
  assert.equal(g.ev('Lore.run.fr[0].t'), 'До начала');
  assert.equal(g.ev('Lore.run.fr[1].fx'), 'quiver'); assert.equal(g.ev('Lore.run.fr[2].fx'), 'inflate');
  assert.equal(g.ev(`Known.has('lore:prolog')`), true);
  // время стоит: пустота «Частиц» не начинается
  g.play(60); assert.equal(g.ev('G.stage.voidT || 0'), 0, 'пустота ждёт пролог');
  // строки по одной: первая — после LORE_IN, вторая — позже
  const at = g.ev('Lore.run.fr[0].at'); assert.ok(at[0] >= .5 && at[1] > at[0] + 1, String(at));
  // клик — все строки кадра; второй — следующий кадр
  g.ev('Lore.hurry()'); assert.ok(g.ev('Lore.run.t') >= at[at.length - 1]);
  g.ev('Lore.hurry()'); g.play(Math.ceil(60 * 1.3)); assert.equal(g.ev('Lore.run.i'), 1, 'кадр сменился сам после таяния');
  // нажатие в театре — не толчок в пустоте после него
  g.ev('mouse.clicked = true'); g.play(1); assert.equal(g.ev('mouse.clicked'), false);
  // без кликов серия идёт сама и кончается
  g.play(60 * 90); assert.equal(g.ev('Lore.busy()'), false, 'пролог кончился сам');
  g.play(60); assert.ok(g.ev('G.stage.voidT') > .5, 'после пролога пустота идёт');
  // тот же игрок, новый забег — пролога нет
  const g2 = loadGame({ lore: true, storage: Object.fromEntries(g.store) });
  g2.ev(`document.getElementById('go').onclick()`);
  assert.equal(g2.ev('Lore.busy()'), false);
});

test('серия итога: advance — «Итог уровня» театром до перехода, переход стоит; ✕ закрывает серию; «История Вселенной»', () => {
  const g = loadGame({ lore: true });
  g.ev(`Known.add('lore:prolog'); G.started = true; advance()`);
  assert.equal(g.ev('G.stageI'), 1);
  assert.equal(g.ev('Lore.run.head'), 'Итог уровня 1 · Частицы');
  assert.equal(g.ev('Lore.run.fr[0].t'), 'Первая микросекунда');
  assert.equal(g.ev(`Lore.run.fr.find(f => f.k === LK.you).fx`), 'you');
  assert.equal(g.ev('Lore.busy()'), true);
  // театр держит мир: переход стоит
  const tr = g.ev('G.trans'); g.play(60); assert.equal(g.ev('G.trans'), tr);
  g.ev('Lore.skip()'); g.play(60);
  assert.equal(g.ev('Lore.busy()'), false, '✕ закрыл серию целиком');
  assert.ok(g.ev('G.trans') > tr, 'переход пошёл');
  // «История Вселенной» из меню: пролог и пройденные уровни
  g.ev('Lore.story()');
  assert.equal(g.ev('Lore.run.head'), 'История Вселенной');
  assert.equal(g.ev('Lore.run.fr.length'), g.ev('LORE_PROLOG.length') + 1);
});

test('в тестах по умолчанию серий нет (harness: lore = false)', () => {
  const g = loadGame();
  g.ev(`G.started = true; advance()`);
  assert.equal(g.ev('Lore.busy()'), false);
});

test('«Частицы», что случилось (урок 243): фон кадров — распады по краям и бой вещества с антивеществом, перевес малый', () => {
  const g = loadGame({ lore: true });
  assert.equal(g.ev(`LORE_FX[LORE_END.particles[0].t]`), 'decay');
  assert.equal(g.ev(`LORE_FX[LORE_END.particles[1].t]`), 'battle');
  const [n, w] = [g.ev('LORE_BAT_N'), g.ev('LORE_BAT_WIN')];
  assert.ok(n >= 300 && n <= 400, `пар ${n}`); assert.ok(w >= 5 && w <= 20 && w < n / 20, `перевес ${w}`);
  g.ev(`Lore.show('Частицы', LORE_END.particles.slice(0, 2))`);
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(Lore.run.fr.map(f => f.fx))')), ['decay', 'battle']);
});

test('«Адроны», итог: свои фоны кадров (кварки сходятся в p⁺ n⁰, твои кучки, слипание, распад нейтрона); отрисовка не бросает и не крадёт ctx игры', () => {
  const g = loadGame({ lore: true });
  g.ev(`Known.add('lore:prolog'); { const st = STAGES.find(s => s.key === 'quarks'); st.np = () => ({ p: 21, n: 4 }); Lore.end(st); }`);
  assert.equal(g.ev('Lore.run.head'), 'Итог уровня 2 · Адроны');
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(Lore.run.fr.map(f => f.fx))')), ['confine', 'np', 'fuse', 'ndecay']);
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(Lore.run.fr[1].np)')), { p: 21, n: 4 }, 'кучки — из того же np(), что текст кадра');
  // холст театра: подписи собираем, ctx игры после кадра — прежний (quark рисует на ctx: подставляем на миг)
  g.ev(`globalThis.__txt = []; { const cv = Lore.el().querySelector('canvas'), k = cv.getContext('2d'); k.fillText = s => __txt.push(String(s)); cv.getContext = () => k; globalThis.__k = k; }`);
  for (let i = 0; i < 4; i++) for (const t of [0, .4, 1.5, 3, 5, 8, 12, 30]) {
    g.ev(`__txt.length = 0; Lore.run.i = ${i}; Lore.run.t = ${t}; Lore.draw()`);
    assert.equal(g.ev('ctx === __k'), false, `кадр ${i}, t ${t}: ctx игры вернулся`);
    if (t === 30) {
      const txt = JSON.parse(g.ev('JSON.stringify(__txt)'));
      if (i === 0) assert.ok(txt.includes('p⁺') && txt.includes('n⁰'), `тройки стали протонами и нейтронами: ${txt}`);
      if (i === 1) assert.ok(txt.includes('p⁺ 21') && txt.includes('n⁰ 4'), `счёт кучек: ${txt}`);
      if (i === 3) assert.ok(!txt.includes('n⁰'), `нейтроны распались: ${txt}`);
    }
  }
  // без данных уровня — небольшие кучки по умолчанию
  g.ev(`Lore.run.fr[1].np = null; __txt.length = 0; Lore.run.i = 1; Lore.run.t = 30; Lore.draw()`);
  assert.ok(g.ev(`__txt.includes('p⁺ ' + LORE_NP_P) && __txt.includes('n⁰ ' + LORE_NP_N)`));
  // пионы в середине кадра успевают распасться: к t 30 подписей π нет, раньше были
  g.ev(`__txt.length = 0; Lore.run.i = 0; Lore.run.t = 30; Lore.draw()`);
  assert.ok(!g.ev(`__txt.some(s => s.startsWith('π'))`));
});
