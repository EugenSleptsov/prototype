// Главы «Частиц» (урок 42, с урока 97 — шесть на экране): эпоха 1 — главы 1–3 по шагам задания, эпохи 2–4 — глава на эпоху
// (4 Масса, 5 Распады, 6 Аннигиляция; в коде части 7–9). Лента главы без паузы; впервые в забеге — дольше, второй раз в забеге — коротко (урок 66). Норматива времени нет нигде,
// ★ «быстрее» нет. Передышка между эпохами впервые длиннее. Впервые первая волна эпохи 4 — учебная.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const html = g => g.ev(`document.getElementById('cinein').innerHTML`);
// эпоха i сразу: свет есть, лента «Глава» — через 4,5 с после плашки эпохи
// pre — код до начала эпохи (глава уже видена в этом забеге: Known.add('chap:N'))
const toEpoch = (i, storage, pre = '') => {
  const g = loadGame({ storage });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light); if (pre) g.ev(pre);
  g.ev(`Cine.clear(); Cine.tick(99); G.stage.startEpoch(${i}); Cine.clear(); Cine.tick(99)`);
  return g;
};
// кадр-пауза знания (впервые в жизни) идёт раньше — лента главы ждёт в очереди; паузу закрываем кликом
const ribbon = g => { for (let k = 0; k < 60 * 8; k++) { g.step(1); if (g.ev('Cine.on && /Глава/.test(document.getElementById("cinein").innerHTML)')) return html(g); g.ev('if (Cine.stop) { Cine.t = 1; Cine.skip(); }'); } return ''; };

// урок 97: на экране шесть глав — эпоха 1 это главы 1–3 (Свет, Лептоны, Глюоны), эпохи 2–4 — главы 4–6; в коде части 7–9
for (const [i, ch, name, n] of [[1, 7, 'Масса', 4], [2, 8, 'Распады', 5], [3, 9, 'Аннигиляция', 6]]) {
  test(`глава ${n} «${name}»: эпоха ${i + 1} — лента после плашки эпохи, с паузой, всегда (автор 03.12, урок 175); точки глав; шапка «УРОВЕНЬ 1 · ГЛАВА ${n} ИЗ 6»`, () => {
    const g = toEpoch(i);
    assert.equal(g.ev('G.stage.chapOf()'), ch);
    g.step(60 * 2);
    assert.equal(g.ev('G.stage.chap') < ch, true, 'пока идёт плашка эпохи — ленты главы нет');
    const h = ribbon(g);
    assert.match(h, new RegExp(`Глава ${n} из 6`)); assert.match(h, new RegExp(name));
    assert.equal(g.ev('Cine.stop'), true, 'лента главы держит паузу');
    assert.match(h, /class="chn"/, 'точки глав'); assert.match(h, /✓/, 'прошлая глава пройдена');
    assert.equal(g.ev(`Known.has('chap:${ch}')`), true);
    // новый забег (то же хранилище): обучение на забег — лента снова полная (урок 66)
    const g2 = toEpoch(i, Object.fromEntries(g.store));
    assert.match(ribbon(g2), new RegExp(`Глава ${n} из 6`));
    assert.equal(g2.ev('Cine.stop'), true, 'новый забег — снова пауза');
    // в этом забеге глава уже была — коротко
    const g3 = toEpoch(i, undefined, `Known.add('chap:${ch}')`);
    assert.match(ribbon(g3), new RegExp(`Глава ${n} из 6`));
    assert.equal(g3.ev('Cine.stop'), true, 'и знакомая — с паузой');
  });
}

test('шапка задания: «УРОВЕНЬ 1 · ГЛАВА M ИЗ 6» — эпохи на экране нет (уроки 65, 97)', () => {
  const g = toEpoch(1);
  const kick = g.ev(`(() => { let k = ''; const f = hudTask; hudTask = (a, tk, kicker, ...r) => { k = kicker; }; G.stage.drawClock(1); hudTask = f; return k; })()`);
  assert.equal(kick, 'УРОВЕНЬ 1 · ГЛАВА 4 ИЗ 6');
});

test('норматива нет: в итогах эпохи нет строки «быстрее», ★ «быстрее» нет ни в одной эпохе', () => {
  const g = toEpoch(1);
  for (const i of [0, 1, 2, 3]) assert.ok(!g.ev(`G.stage.starPool(${i}).some(s => /быстрее/.test(s.t))`), `эпоха ${i + 1}`);
  const rows = g.ev(`(() => { let r = null; const n = Tally.note; Tally.note = function (k, nm, rows, ...x) { r = rows; return n.call(this, k, nm, rows, ...x); };
    const S = G.stage; S.doneAt = 10; S.showResult(); Tally.note = n; return JSON.stringify(r); })()`);
  assert.ok(!/быстрее/.test(rows), rows);
  assert.equal(g.ev('typeof PAR'), 'undefined');
});

test('передышка между эпохами: впервые — дольше (итоги, Вселенная работает сама), глава знакома — коротко', () => {
  const g = toEpoch(1);
  g.ev(`G.stage.steps = () => [{ t: 'x', s: '', d: true }]; G.stage.checkGoals()`);
  assert.equal(g.ev('G.stage.epGap'), g.ev('GAP_NEW'), 'глава 8 впервые');
  const g2 = toEpoch(1, undefined, `Known.add('chap:8')`);
  g2.ev(`G.stage.steps = () => [{ t: 'x', s: '', d: true }]; G.stage.checkGoals()`);
  assert.equal(g2.ev('G.stage.epGap'), g2.ev('GAP'));
});

test('глава 9: впервые первая волна учебная — две медленные античастицы и подсказка про щит; потом — обычная', () => {
  const g = toEpoch(3);
  const said = [];
  g.ev(`(() => { const S = G.stage, f = S.float; globalThis.__said = []; S.float = function (x, y, t, ...r) { __said.push(t); return f.call(this, x, y, t, ...r); }; })()`);
  assert.equal(g.ev('G.stage.wave.edu'), true);
  assert.ok(g.ev('G.stage.wave.cd') > 8, 'учебная волна — после ленты главы');
  for (let k = 0; k < 60 * 14 && !g.ev('G.stage.wave.cur'); k++) g.step(1);
  assert.equal(g.ev('G.stage.wave.n'), 1);
  assert.equal(g.ev('G.stage.wave.cur.list.length'), 2, 'учебная — две античастицы');
  said.push(...g.ev('__said'));
  assert.ok(said.some(t => /учебная волна/.test(t)), String(said));
  g.step(2);
  const slow = g.ev('Math.max(...G.stage.wave.cur.list.map(o => G.stage.speed(o)))');
  assert.ok(slow <= g.ev('WAVE_V') / 2, `учебная — вдвое медленнее обычной: ${slow}`);
  // глава 9 уже была в этом забеге — первая волна обычная
  const g2 = toEpoch(3, undefined, `Known.add('chap:9')`);
  assert.equal(g2.ev('G.stage.wave.edu'), false);
  assert.equal(g2.ev('G.stage.wave.cd'), 8);
  for (let k = 0; k < 60 * 10 && !g2.ev('G.stage.wave.cur'); k++) g2.step(1);
  assert.equal(g2.ev('G.stage.wave.cur.list.length'), 4, 'первая обычная волна — четыре');
});

test('глава 9: щит понятен — один круг держит и бьёт; разрядился в руке — бьёт сам; без заряда не поднимается; волна быстрая', () => {
  const g = toEpoch(3);
  // волна: обычная — ~2,3 ед/с (от края кадра до ядра ~4 с), учебная — вдвое медленнее
  assert.ok(g.ev('WAVE_V') >= 2 && g.ev('WAVE_V_EDU') <= g.ev('WAVE_V') / 2);
  const hold = (secs, js = '') => g.ev(`(() => { const S = G.stage; S.p.forEach(o => { if (SM[o.sp].kind === 'quark') o.dead = true; }); ${js};
    globalThis.__aq = S.mk('u', true, P.x + S.shR() * 1.5, P.y, Math.PI, .1); __aq.born = 1; __aq.cd = 9; __aq.wave = true;
    mouse.clicked = true; mouse.down = true; for (let i = 0; i < 60 * ${secs}; i++) update(1 / 60);
    return { sh: S.shield, off: !!(S.focus && S.focus.off), d: Math.hypot(__aq.x - P.x, __aq.y - P.y), dead: __aq.dead, R: S.shR(), pR: S.pulseR(), core: S.coreR() }; })()`);
  // щит — стена: антикварк волны толчётся у края, до ядра не доходит; удар достаёт его там
  let r = hold(2, 'G.stage.shield = 1');
  assert.ok(!r.dead && r.d > r.R * .8 && r.d < r.pR && r.sh > .4, JSON.stringify(r));
  g.ev('mouse.down = false; update(1 / 60)');
  assert.ok(g.ev('__aq.rep') > 1.5, 'отпустил — ударная волна отбросила его');
  // продержал до нуля — щит сам ударил и затих (а не погас молча)
  g.ev('mouse.down = false; for (let i = 0; i < 60; i++) update(1 / 60)');
  r = hold(4.5, 'G.stage.shield = 1');
  assert.equal(r.sh, 0); assert.equal(r.off, true);
  g.ev('mouse.down = false; update(1 / 60)');
  // без заряда — не поднимается: антикварк проходит к ядру
  r = hold(2.5, 'G.stage.shield = .1');
  assert.equal(r.off, true); assert.ok(r.sh >= .1 - 1e-9, 'не тратится'); assert.ok(r.dead || r.d < r.core, JSON.stringify(r));
  g.ev('mouse.down = false; update(1 / 60)');
});

test('глава 9: перезарядка щита зависит от игры, но мягко — тройки в ядре до +20 %, точный удар (3+) возвращает заряд', () => {
  const g = toEpoch(3);
  const rate = n => g.ev(`(() => { const S = G.stage; S.stockQ = Array.from({ length: ${n} * 3 }, (_, i) => ({ fl: i % 3 === 2 ? 'd' : 'u', col: i % 3 })); /* тройки — нуклоны uud: uuu не тройка (REVIEW_NEON_4 №9) */ S.stock = ${n} * 3; S.focus = null; S.shield = 0; S.tickShield(1); return S.shield; })()`);
  const r0 = rate(0), r2 = rate(2), r9 = rate(9);
  assert.ok(Math.abs(r0 - .2) < 1e-9, `без троек — 5 с до полного: ${r0}`);
  assert.ok(Math.abs(r2 / r0 - 1.1) < 1e-9, `2 тройки — +10 %: ${r2 / r0}`);
  assert.ok(Math.abs(r9 / r0 - 1.2) < 1e-9, `потолок +20 %: ${r9 / r0}`);
  const pulse = n => g.ev(`(() => { const S = G.stage; S.p.forEach(o => { if (o.anti) o.dead = true; }); for (let k = 0; k < ${n}; k++) { const o = S.mk('u', true, P.x + Math.cos(k) * 2, P.y + Math.sin(k) * 2, 0, .1); o.born = 1; } S.shield = .6; S.shieldPulse(); return S.shield; })()`);
  assert.ok(Math.abs(pulse(1) - .4) < 1e-9, 'удар по одному — −20 %');
  assert.ok(Math.abs(pulse(3) - .52) < 1e-9, 'точный удар по трём — −8 %');
});

test('словарь игрока (урок 65): уровень → глава → шаг; «эпоха» и «этап» на экран не выходят, главы считаются в своём уровне', async () => {
  const { readFileSync } = await import('node:fs');
  const src = ['js/s_particles.js', 'js/s0_quarks.js', 'js/core.js', 'js/main.js', 'index.html'].map(f => readFileSync(new URL('../' + f, import.meta.url), 'utf8')).join('\n');
  const shown = src.split('\n').filter(l => !/^\s*(\/\/|\*|\/\*)/.test(l)).map(l => l.replace(/\/\/.*$/, '')).join('\n');
  for (const re of [/['`"][^'`"\n]*ЭПОХ/, /['`"][^'`"\n]*\b[Ээ]пох[а-я]*\b[^'`"\n]*['`"]/, /[Зз]аконы этапа/, /ПРОЛОГ ·|ДО ЧАСТИЦ ·/]) assert.ok(!re.test(shown), String(re));
  const g = loadGame({ seed: 1 });
  g.ev(PREP.start);
  assert.equal(g.ev('hChap(CH_COLOR) + "/" + HCH_N'), '1/6', '«Адроны»: главы 1–6, а не 10–15');
});

test('урок 237: финал главы на экране — «Вызов», слова «проверка» в строках игры нет', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const dir = new URL('../js/', import.meta.url), bad = [];
  for (const f of readdirSync(dir).filter(f => f.endsWith('.js'))) {
    const s = readFileSync(new URL(f, dir), 'utf8');
    let q = '', cur = '', line = 1;
    for (let i = 0; i < s.length; i++) { // только строки кода: комментарии пропущены
      const c = s[i], n = s[i + 1];
      if (!q && c === '/' && n === '/') { while (i < s.length && s[i] !== '\n') i++; line++; continue; }
      if (!q && c === '/' && n === '*') { i += 2; while (i < s.length && !(s[i] === '*' && s[i + 1] === '/')) { if (s[i] === '\n') line++; i++; } i++; continue; }
      if (!q && (c === "'" || c === '"' || c === '`')) { q = c; cur = ''; continue; }
      if (q) {
        if (c === '\\') { cur += c + n; i++; continue; }
        if (c === q) { if (/проверк/i.test(cur) && !/getElementById/.test(cur)) bad.push(`${f}:${line} ${cur.slice(0, 60)}`); q = ''; continue; }
        cur += c;
      }
      if (c === '\n') line++;
    }
  }
  assert.deepEqual(bad, []);
  const g = loadGame({ seed: 1 });
  assert.match(g.ev(`examHtml('Глава 1 из 6', 'Ливень', 'лови', 'shower')`), /<div class="exk">Вызов<\/div>/);
});
