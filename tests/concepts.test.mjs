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

test('первый свет: вместо ленты «Новое знание» — стоп-кадр фотона, кодекс — надписью до открытия (уроки 227, 319)', () => {
  const g = lit();
  assert.ok(until(g, 'Фотон γ: частица света'), 'стоп-кадр на фотоне: ' + spots(g));
  assert.ok(g.ev('Codex.has("ph")'), 'фотон в кодексе');
  assert.doesNotMatch(g.ev(`document.getElementById('cinein').innerHTML`), /Новое знание/, 'ленты «Новое знание» нет');
  g.ev('render()');
  assert.ok(!spots(g).includes('Кодекс: всё, что открыто'), 'кодекс — не пауза (урок 319)');
  assert.ok(!spots(g).includes('Лови свет кругом'), 'кадра «Лови свет кругом» нет (урок 227)');
  // кодекс — надпись у кнопки, висит, пока игрок не откроет его (урок 319)
  g.ev("Known.s.delete('cx:open'); if (Spot.on) { Spot.t = 1; Spot.skip(); }"); g.step(2); // PREP.start прячет надпись кодекса
  const cx = () => g.ev(`(G.stage.capts.find(q => /твои открытия/.test(q.txt)) || {}).txt || ''`);
  for (let i = 0; i < 40 && !cx(); i++) { g.step(60); g.ev('if (Spot.on) { Spot.t = 1; Spot.skip(); } if (Cine.stop) { Cine.t = 9; Cine.skip(); }'); } // сперва уходит надпись о задании
  assert.match(cx(), /здесь твои открытия/);
  g.step(60 * 40); assert.match(cx(), /открытия/, 'висит, пока не открыл');
  g.ev('Codex.open(); Codex.close()'); g.step(2);
  assert.equal(cx(), '', 'открыл кодекс — надпись ушла');
  const q = [cx()];
  for (const s of [g.ev('Spot.sub'), ...q]) { assert.doesNotMatch(s, /—/); assert.doesNotMatch(s, /справа|слева|внизу|сверху/); }
});

test('первый свет: объяснение каждый забег, пока свет не собран хоть раз; потом — обычная карточка', () => {
  const g = lit({ 'proto.known': JSON.stringify(['done:light']) });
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

// автор 01.12 (урок 98): «Лептоны II, III и Кварки II, III — тот же жест, нового игрок не узнаёт»: стоп-кадр — только у I
test('новая частица от удара: стоп-кадр говорит, что это (глюон — клей кварков); «Соединение» — надписью', () => {
  const g = lit();
  g.ev('Spot.clear(); Cine.clear(); Cine.tick(99); globalThis.__o = G.stage.mk("g", false, P.x + 1, P.y, 0, G.stage.T); G.stage.spotNew([__o], 2)');
  const sub = g.ev('[Spot.on ? Spot.sub : "", ...Spot.q.map(s => s.sub)].join(" ")');
  assert.match(sub, /Глюон g родился от удара в ⚡⚡/); assert.doesNotMatch(sub, /держит кварки вместе/, 'что это — в кодексе, кадр короткий (урок 192)');
  // «Соединение» — без паузы: надпись у пары фотонов ведёт к первому удару (урок 325)
  assert.match(g.ev('CHAPTERS[5].line'), /Два фотона можно столкнуть/); assert.equal(g.ev('CHAPTERS[5].hint'), true);
});
