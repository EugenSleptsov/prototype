// Сквозные прогоны (REVIEW_FABLE_5 §4 п. 12): бот-игрок проходит уровень кадрами игры (`tick` — ленты глав и стоп-кадры
// держат мир, бот «кликает дальше», как человек), а не шагами механики. «Адроны» — все главы 10–15 рогаткой по пунктиру;
// недра «Звёзд» — при зуме 0,75 и 2,2: счёт от кадра-эталона, зум не решает игру.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadGame, PREP } from './harness.mjs';

function to(key, seed) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== key) g.ev('advance(); G.trans = 99');
  return g;
}
// пауза — «клик дальше», как у человека (не раньше, чем пауза позволит)
const PAUSES = 'if (Cine.stop) Cine.skip(); if (Spot.on) Spot.skip();';

// бот «Адронов»: раз в gap с перебирает броски (тело → ближние цели, две силы, с упреждением) и бросает тот, чей пунктир
// обещает лучшее: белое, мезон, карамболь, пару; разбить пару, вымерзнуть и одинаковый цвет — никогда. Закон — когда
// хватает ✦ и шаг его ждёт; на экзамене «Приток плазмы», когда цветного в тепле меньше 15 кварков (урок 100: с финалами
// глав бот в паузе перед финалом складывает лишние нуклоны из плазмы, а ✦ у него ~300 — живой игрок купил бы приток)
const HBOT = `globalThis.__hbot = (secs, gap) => {
  const S = G.stage, dt = 1 / 60; let cd = 1;
  const score = l => /^карамболь/.test(l) ? 6 : /^→ (p⁺|n⁰)/.test(l) ? 5 : /^→ .* белый/.test(l) ? 4 : /→ … → нуклон/.test(l) ? 4
    : /^→ пара/.test(l) ? 3 : /вернёт в тепло/.test(l) ? 2 : /^→ Δ/.test(l) ? 1 : 0;
  for (let i = 0; i < secs * 60 && S.doneAt === null; i++) {
    ${PAUSES}
    if ((cd -= dt) <= 0 && !Cine.stop && !Spot.on) {
      cd = gap;
      const it = S.shopItems(), law = it.findIndex(x => x.k === 'conf');
      if (law >= 0 && S.bal() >= it[law].c) S.buy(law);
      const gi = it.findIndex(x => x.k === 'gen'), col = S.o.filter(o => !o.dead && (o.kind === 'q' || o.kind === 'pair') && !S.inCold(o)).reduce((n, o) => n + o.m.length, 0);
      if (gi >= 0 && S.chap >= CH_GOAL && col < 15 && S.bal() >= it[gi].c) S.buy(gi);
      let best = null, bs = 0;
      const bodies = S.bodies().sort((u, v) => Math.hypot(u.x - P.x, u.y - P.y) - Math.hypot(v.x - P.x, v.y - P.y)).slice(0, 14);
      for (const a of bodies) {
        const near = S.o.filter(o => o !== a && !o.dead && Math.hypot(o.x - a.x, o.y - a.y) < 7).sort((u, v) => Math.hypot(u.x - a.x, u.y - a.y) - Math.hypot(v.x - a.x, v.y - a.y)).slice(0, 5);
        for (const b of near) for (const k of [.35, .6]) {
          const v = k * S.vmax(), t = Math.hypot(b.x - a.x, b.y - a.y) / v, tx = b.x + (b.vx || 0) * t - a.x, ty = b.y + (b.vy || 0) * t - a.y, L = Math.hypot(tx, ty) || 1;
          const pr = S.predict(a, tx / L * v, ty / L * v), sc = pr.hit ? score(pr.label) : 0;
          if (sc > bs) { bs = sc; best = [a, tx / L * v, ty / L * v]; }
        }
      }
      if (best) S.launch(...best); else cd = .4;
    }
    tick(dt);
  }
  return { done: S.doneAt !== null, failed: !!S.failed, why: S.failWhy || '', ch: S.chapOf ? S.chapOf() : 0, steps: S.steps().map(s => +!!s.d).join(''), t: Math.round(S.clock) };
};`;

test('«Адроны» сквозь все главы 10–15: бот рогаткой по пунктиру, кадрами игры, проходит уровень', () => {
  const won = [];
  // зёрна 7 и 11 (было 3 и 5, урок 96): раньше в «Адроны» переезжал кадр первого закона из PREP.light (пауза и
  // замедление 0,8 с на старте); с паузой после успеха его нет, ход мира другой. С финалами «Серия» и «Заказ» и
  // притоком на экзамене бот проходит 16 зёрен из 16 (без финалов — 15; урок 100)
  for (const seed of [7, 11]) {
    const g = to('quarks', seed);
    g.ev(HBOT);
    const r = g.ev('__hbot(420, .9)');
    won.push(`зерно ${seed}: ${JSON.stringify(r)}`);
    assert.ok(r.done && !r.failed, won.join('\n'));
  }
});

// бот недр «Звёзд» — тот же, что в review2_stars (обычный игрок, бросок раз в 3 с), но кадрами игры
const src = fs.readFileSync(new URL('./review2_stars.test.mjs', import.meta.url), 'utf8');
const grab = name => { const i = src.indexOf(`const ${name} = `), j = src.indexOf('`;', i); return src.slice(src.indexOf('`', i), j + 1); };
const IGN = mu => grab('IGN').replace(/\$\{mu\}/g, String(mu)).replace(/\$\{Y\}/g, '.25').slice(1, -1);
// бот берёт то, что в кадре-эталоне (как считает и игра), а не только видимое при зуме
const SBOT = grab('BOT').slice(1, -1).replace('update(dt);', `${PAUSES} tick(dt);`).replace('inView(o.x, o.y, 4)', 'inRef(o.x, o.y, 1)');

test('недра «Звёзд» при зуме 0,75 и 2,2: обычный игрок на средней звезде успевает к сверхновой', () => {
  for (const z of [.75, 2.2]) {
    const g = to('stars', 3);
    g.ev('Cine.clear(); Spot.clear()'); g.step(240);
    g.ev(SBOT); g.ev(IGN(.5));
    g.ev(`G.zoom = ${z}; for (let i = 0; i < 240; i++) cam.z += (zoomFor(G.stage) - cam.z) * .1`);
    const r = g.ev('__sbot(300, 3, .1, .06)');
    assert.ok(r.done && !r.failed, `зум ${z}: ${JSON.stringify(r)}`);
  }
});
