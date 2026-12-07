// Пауза после успеха (автор 01.12, урок 96): «собрал свет — и сразу пауза „ты всё собрал!“, а игрок ещё не осознал».
// Сделал шаг — мир живёт ещё BEAT_T с (Beat в core.js), потом лента главы или стоп-кадр-реакция. Понятие в миг появления
// не откладывается. Школа жестов: сделанный жест живёт SCH_DONE с до следующей сцены.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const ribbon = g => g.ev(`Cine.on ? document.getElementById('cinein').innerHTML : ''`);
// раскачка до вспышки, лента «Свет» и стоп-кадры первого света прошли
const toLight = () => {
  const g = loadGame();
  g.ev(PREP.start); g.ev(PREP.pump());
  for (let i = 0; i < 60 * 8; i++) { g.play(1); g.ev('if (Cine.on) { Cine.t = 99; Cine.skip(); } if (Spot.on) { Spot.t = 1; Spot.skip(); }'); }
  assert.equal(g.ev('G.stage.chap'), 2, 'глава «Свет»');
  return g;
};

test('пауза после успеха: собрал весь свет — глава «Закон» и лавка не сразу, а через BEAT_T с живого мира', () => {
  const g = toLight();
  assert.ok(g.ev('BEAT_T') >= 3 && g.ev('BEAT_T') <= 5, 'просьба: 3–5 с');
  g.ev(`for (const o of G.stage.p) if (o.sp === 'ph') o.dead = true`); // весь свет собран
  g.play(2);
  assert.ok(g.ev('G.stage.outAt >= 0'), 'шаг «Собрать весь свет» сделан');
  assert.equal(g.ev('G.stage.chapOf()'), 3);
  g.play(60 * 2);
  assert.equal(ribbon(g), '', 'через 2 с ленты ещё нет: мир живёт');
  assert.equal(g.ev('G.stage.chap'), 2);
  assert.equal(g.ev('G.stage.shopOk()'), false, 'лавка ждёт главу');
  assert.equal(g.ev('Spot.on'), false, 'и стоп-кадра нет');
  g.play(60 * 2);
  assert.match(ribbon(g), /Глава 1 из 6 · Свет.*Закон/, 'через BEAT_T с — лента главы');
  assert.equal(g.ev('Cine.stop'), true, 'впервые — пауза');
  assert.equal(g.ev('G.stage.shopOk()'), true);
});

test('пауза после успеха: первый закон — кадр «Закон сформирован» через BEAT_T с, свет за это время уже рождается', () => {
  const g = toLight();
  g.ev(`(() => { const S = G.stage; S.kn += 500; S.chap = 3; S.outAt = 0; S.buy(S.shopItems().findIndex(it => it.r && it.r.k === 'ph')); })()`);
  assert.equal(g.ev('G.stage.rs.ph'), 1);
  assert.equal(ribbon(g), '', 'сразу после покупки — без паузы');
  g.play(60 * 2);
  assert.equal(ribbon(g), '');
  assert.ok(g.ev(`G.stage.p.some(o => !o.dead && o.sp === 'ph')`), 'свет рождается сам — его видно до паузы');
  g.play(60 * 2);
  // урок 230 (автор 05.12): карточка слева до крестика, игра идёт; о панели законов — надпись, не пауза
  assert.equal(ribbon(g), '', 'без ленты-паузы');
  assert.equal(g.ev('LawPop.on'), true); assert.match(g.ev(`document.getElementById('law').innerHTML`), /Закон сформирован/);
  assert.equal(g.ev('Spot.on'), false);
  assert.ok(g.ev(`G.stage.capts.some(q => /Здесь собраны твои законы/.test(q.txt))`), 'надпись у панели законов');
});

test('пауза после успеха: под паузой мир стоит — и отсчёт тоже; сменился уровень — отложенное снимается', () => {
  const g = loadGame();
  g.ev(PREP.start); g.ev('Spot.clear()'); // «Зачем качать поле» (урок 174) держит мир
  g.ev(`globalThis.__n = 0; Beat.after(() => __n++)`);
  g.ev('G.paused = true'); g.play(60 * 5); g.ev('G.paused = false');
  assert.equal(g.ev('__n'), 0, 'на паузе не сработало');
  g.play(60 * 4);
  assert.equal(g.ev('__n'), 1);
  g.ev(`Beat.after(() => __n++); const s0 = G.stage; G.stage = STAGES[1]; G.T += 9; Beat.tick(); G.stage = s0`); g.step(60);
  assert.equal(g.ev('__n'), 1, 'другой уровень — не показано');
  assert.equal(g.ev('Beat.busy'), false);
});

test('школа жестов: сделанный жест живёт SCH_DONE с, потом следующая сцена со своим стоп-кадром', () => {
  const g = loadGame();
  g.ev(`document.getElementById('go').onclick()`); g.step(110);
  g.ev('mouse.clicked = true; mouse.down = true'); g.step(1); g.ev('mouse.down = false'); g.step(1);
  assert.ok(g.ev('SCH_DONE') >= 3);
  g.ev('G.stage.schoolOk()');
  g.step(60 * 2.5);
  assert.equal(g.ev('SCHOOL[G.stage.school.i]'), 'move', 'через 2,5 с — ещё та же сцена');
  g.step(60);
  assert.equal(g.ev('SCHOOL[G.stage.school.i]'), 'move9');
});

test('пауза после успеха: сцена закона и снимок нового — стоп-кадры понятий ждут BEAT_T с (не гасят сцену)', () => {
  const g = loadGame();
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light); g.ev('Cine.clear(); Spot.clear(); Beat.clear()');
  // «Свет II»: сцена закона, горячие источники — стоп-кадр «Горячий источник» после сцены, а не поверх неё
  g.ev(`(() => { const S = G.stage; S.kn += 500; S.buy(S.shopItems().findIndex(it => it.r && it.r.k === 'ph')); })()`);
  assert.equal(g.ev('G.stage.rs.ph'), 2);
  assert.equal(g.ev('Beat.busy'), true);
  assert.equal(g.ev(`G.stage.explain({ x: P.x, y: P.y, r: 1 }, 'Проба', 'x')`), false, 'стоп-кадр понятия ждёт');
  g.step(60 * 3.5);
  assert.equal(g.ev('Beat.busy'), false);
  g.ev('Spot.clear(); Cine.clear()'); // стоп-кадр источника мог уже встать (step не держит мир)
  assert.equal(g.ev(`G.stage.explain({ x: P.x, y: P.y, r: 1 }, 'Проба', 'x')`), true, 'сцена прошла — можно');
  g.ev('Spot.clear()');
  // снимок нового: кнопка закона в лавке объясняется после сцены открытия
  g.ev(`(() => { const S = G.stage; S.en = 5; S.mk('e', false, P.x, P.y, 0, .1).born = 1; S.shotCd = 0; S.snapshot(); })()`);
  assert.equal(g.ev(`Codex.has('e')`), true, 'снят');
  assert.equal(g.ev('Beat.busy'), true);
  // снимок сам ставит свои кадры (новая частица, кодекс) — ждёт только кадр закона (урок 277: тест считал все кадры)
  const law = () => g.ev(`Spot.q.some(s => s.txt === 'Лептоны I: что это') || (Spot.on && Spot.txt === 'Лептоны I: что это')`);
  g.ev(`G.stage.teachLaw('e', 'Лептоны I')`);
  assert.equal(law(), false, 'объяснение закона ждёт');
  // кадры снимка закрыты игроком (под ними отсчёт стоит); ждём, пока сцены и смена главы отыграют (Beat), не дольше 40 с
  for (let i = 0; i < 160 && g.ev('Beat.busy'); i++) { g.ev('Spot.clear(); Cine.clear()'); g.step(15); }
  assert.equal(g.ev('Beat.busy'), false);
  g.ev(`G.stage.teachLaw('e', 'Лептоны I')`);
  assert.equal(law(), true, 'после сцены — объясняет');
});
