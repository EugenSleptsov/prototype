// Новое понятие объяснено (29.11, игрок: «Новое знание / поле → фотон: непонятно, что мне показали»; «каждое новое
// понятие должно быть объяснено: Лептоны I, II, Кварки I; хотя бы первый уровень, может прямо с кодексом»). Урок GDD 69.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadGame, PREP } from './harness.mjs';

const lit = (storage = {}) => { const g = loadGame({ storage }); g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light); return g; };
const spots = g => JSON.parse(g.ev('JSON.stringify([Spot.on ? Spot.txt : null, ...Spot.q.map(s => s.txt)])'));
// дождаться стоп-кадра с таким заголовком (снимая остальные)
const until = (g, t, n = 60 * 8) => {
  for (let i = 0; i < n; i++) {
    g.play(1);
    if (g.ev('Cine.on && Cine.stop')) g.ev('Cine.t = 1; Cine.skip()');
    if (g.ev('Spot.on')) { if (g.ev('Spot.txt') === t) return true; g.ev('Spot.t = 1; Spot.skip()'); }
  }
  return false;
};

test('первый свет: вместо ленты «Новое знание» — стоп-кадры: фотон, как ловить свет, кодекс', () => {
  const g = lit();
  assert.ok(until(g, 'Фотон γ: частица света'), 'стоп-кадр на фотоне: ' + spots(g));
  assert.ok(g.ev('Codex.has("ph")'), 'фотон в кодексе');
  assert.doesNotMatch(g.ev(`document.getElementById('cinein').innerHTML`), /Новое знание/, 'ленты «Новое знание» нет');
  g.ev('render()');
  for (const t of ['Лови свет кругом', 'Кодекс: всё, что открыто']) assert.ok(spots(g).includes(t), t);
  g.ev('Spot.t = 1; Spot.skip()');
  assert.ok(until(g, 'Лови свет кругом'));
  g.play(30, true); g.ev('render()'); // сценка «круг ловит свет» рисуется без ошибок
  assert.match(g.ev('Spot.sub'), /⚡/); assert.match(g.ev('Spot.sub'), /✦/);
  const q = JSON.parse(g.ev('JSON.stringify(Spot.q.filter(s => /Кодекс/.test(s.txt)).map(s => s.sub))'));
  assert.ok(q.some(s => /поле → γ γ/.test(s) && /два фотона/.test(s)), 'кодекс объясняет запись «поле → γ γ»');
  for (const s of [g.ev('Spot.sub'), ...q]) { assert.doesNotMatch(s, /—/); assert.doesNotMatch(s, /справа|слева|внизу|сверху/); }
});

test('первый свет: объяснение каждый забег, пока свет не собран хоть раз; потом — обычная карточка', () => {
  const g = lit({ 'proto.known': JSON.stringify(['gest:school', 'done:light']) });
  g.ev(`globalThis.__s = []; const f = Spot.show.bind(Spot); Spot.show = (o, t, ...r) => { __s.push(t); return f(o, t, ...r); }; globalThis.__c = ''`);
  for (let i = 0; i < 60 * 8 && !g.ev('Codex.has("ph")'); i++) { g.play(1); if (g.ev('Spot.on')) g.ev('Spot.t = 1; Spot.skip()'); if (g.ev('Cine.on && Cine.stop')) g.ev('Cine.t = 1; Cine.skip()'); }
  assert.ok(!JSON.parse(g.ev('JSON.stringify(__s)')).includes('Фотон γ: частица света'), 'свет уже собирал: без стоп-кадров');
  assert.ok(g.ev('Codex.has("ph")')); g.play(Math.ceil(60 * g.ev('BEAT_T')) + 1); // кадр открытия — через BEAT_T с (урок 96)
  assert.match(g.ev(`document.getElementById('cinein').innerHTML`), /фотон/, 'обычная карточка');
  // свет собран — запомнено по имени игрока
  const h = lit();
  h.ev('G.stage.outAt = -1; G.stage.litT = 5; G.stage.phLeft = () => 0; G.stage.rs.ph = 0'); h.step(2);
  assert.ok(h.ev(`Known.has('done:light')`));
});

test('закон вещества впервые в лавке: сетка поколений, как в кодексе, потом стоп-кадр на кнопке закона', () => {
  const g = lit();
  g.ev('Spot.clear(); Cine.clear(); Cine.tick(99)');
  g.ev(`G.stage.chPend = true; G.stage.teachLaw('q1', 'Кварки I')`); // сетка поколений — в спокойный момент, между главами (урок 192)
  const s = spots(g).filter(Boolean);
  assert.deepEqual(s.slice(0, 2), ['Три поколения вещества', 'Кварки I: что это']);
  if (g.ev('Spot.on')) { g.ev('render()'); }
  const sub = JSON.parse(g.ev('JSON.stringify([Spot.on ? Spot.sub : "", ...Spot.q.map(s => s.sub)])')).join('\n');
  assert.match(sub, /поколения I, II и III/); assert.match(sub, /u и d/);
  // лептоны — тот же разбор, своя кнопка; сетка — один раз
  g.ev(`G.stage.teachLaw('e', 'Лептоны I')`);
  assert.equal(spots(g).filter(t => t === 'Три поколения вещества').length, 1);
  assert.ok(spots(g).includes('Лептоны I: что это'));
  // сформировал — больше не объясняем
  g.ev(`Spot.clear(); G.stage.research({ k: 'e', ic: 'e', name: 'Лептоны I', cost: [1], about: () => '' })`);
  assert.ok(g.ev(`Known.has('done:e') && Known.has('done:gen')`));
  g.ev('Known.newRun()'); g.ev(`G.stage.teachLaw('e', 'Лептоны I')`);
  assert.ok(!spots(g).includes('Лептоны I: что это'));
  assert.ok(!spots(g).includes('Три поколения вещества'));
});

// автор 01.12 (урок 98): «Лептоны II, III и Кварки II, III — тот же жест, нового игрок не узнаёт»: стоп-кадр — только у I
test('стоп-кадр «что это» — только у Кварков I и Лептонов I; ступени II и III — без паузы', () => {
  const g = lit();
  g.ev('G.stage.chap = 4; G.stage.pairs = 1');
  const called = g.ev(`(() => { const S = G.stage, out = [], t = S.teachLaw, si = S.shopItems;
    const mk = (k, name) => ({ r: { k, name, ic: k, about: () => '', cost: [1] }, c: 1, pri: false });
    S.shopItems = () => ['q1', 'q2', 'q3', 'e', 'mu', 'ta'].map(k => mk(k, k)); S.teachLaw = k => out.push(k);
    try { S.renderShop(document.getElementById('shop')); } finally { S.teachLaw = t; S.shopItems = si; } return out.join(); })()`);
  assert.equal(called, 'q1,e');
});

test('сетка поколений рисуется без ошибок; кнопка лавки помечена законом (data-k)', () => {
  const g = lit();
  g.ev(`genGrid(1, 200, 200, 120, 'l', 2); genGrid(0, 200, 200, 120, 'q', 1)`);
  g.ev('G.stage.chap = 4; G.stage.pairs = 1; G.stage.handSp.add("e"); Codex.run.add("e")');
  g.ev(`G.stage.renderShop(document.getElementById('shop'))`);
  assert.match(g.ev(`document.getElementById('shop').innerHTML`), /data-k="/);
});

test('новая частица от удара: стоп-кадр говорит, что это (глюон — клей кварков); «Соединение» объясняет слово «квант»', () => {
  const g = lit();
  g.ev('Spot.clear(); Cine.clear(); Cine.tick(99); globalThis.__o = G.stage.mk("g", false, P.x + 1, P.y, 0, G.stage.T); G.stage.spotNew([__o], 2)');
  const sub = g.ev('[Spot.on ? Spot.sub : "", ...Spot.q.map(s => s.sub)].join(" ")');
  assert.match(sub, /Глюон g родился от удара в ⚡⚡/); assert.doesNotMatch(sub, /Клей, который/, 'что это — в кодексе, кадр короткий (урок 192)');
  // «Соединение»: стоп-кадр на двух фотонах говорит, кто такие кванты (слово дальше в подсказках шагов)
  const src = readFileSync(new URL('../js/s_particles.js', import.meta.url), 'utf8');
  const join = src.split('\n').find(l => /this\.explain\(.*'Соединение'/.test(l));
  assert.match(join, /Фотон и глюон зовутся квантами/);
  assert.doesNotMatch(join, /—/);
});
