// Сквозные прогоны (REVIEW_FABLE_5 §4 п. 12): бот-игрок проходит уровень кадрами игры (`tick` — ленты глав и стоп-кадры
// держат мир, бот «кликает дальше», как человек), а не шагами механики. «Адроны» — все главы 10–15: цветное ведут на струне, нуклон-шар — рогаткой;
// недра «Звёзд» — при зуме 0,75 и 2,2: счёт от кадра-эталона, зум не решает игру.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadGame, PREP } from './harness.mjs';

function to(key, seed) {
  const g = loadGame({ had0: true, seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== key) g.ev('advance(); G.trans = 99');
  return g;
}
// пауза — «клик дальше», как у человека (не раньше, чем пауза позволит)
const PAUSES = 'if (Cine.stop) Cine.skip(); if (Spot.on) Spot.skip();';

// бот «Адронов» (урок 115 — струна): раз в gap с выбирает, что с чем свести (белое, мезон, пару; Δ — если больше нечего),
// зажимает мышью цветное и ведёт к цели, как рука (6 ед/с); сложилась пара — ведёт её к третьему цвету. Нуклон-шар
// в «Холоде» — рогаткой по пунктиру (карамболь, вернуть в тепло). Закон — когда хватает ✦ и шаг его ждёт; на экзамене
// «Приток плазмы», когда цветного в тепле меньше 15 кварков (урок 100)
const HBOT = `globalThis.__hbot = (secs, gap) => {
  const S = G.stage, dt = 1 / 60; let cd = 1, job = null;
  const sc = j => !j.ok ? 0 : j.kind === 'p' || j.kind === 'n' ? 5 : j.kind === 'hyp' || j.kind === 'meson' ? 4 : j.kind === 'pair' ? 3 : 1;
  const cue = l => /^карамболь/.test(l) ? 6 : /вернёт в тепло/.test(l) ? 2 : 0;
  const free = o => !o.dead && !o.held && !isWhite(o) && !S.inCold(o) && !(o.fly > 0) && o.age > .5;
  const aim = (x, y) => { const [sx, sy] = W2S(x, y); mouse.x = sx; mouse.y = sy; mouse.has = true; };
  const pickTo = H => { let b = null, bs = 0; for (const o of S.o) { if (o === H || !free(o)) continue; const d = Math.hypot(o.x - H.x, o.y - H.y); if (d > 12) continue; const s = sc(S.judge(H, o)) - d * .05; if (s > bs) { bs = s; b = o; } } return b; };
  for (let i = 0; i < secs * 60 && S.doneAt === null; i++) {
    ${PAUSES}
    if (job) {
      const H = S.sl.held;
      if (!H || H.dead || (job.t -= dt) <= 0 || Cine.stop || Spot.on) { mouse.down = false; job = null; cd = gap; }
      else {
        if (!job.to || job.to.dead || !S.judge(H, job.to).ok) job.to = pickTo(H);
        if (!job.to) { mouse.down = false; job = null; cd = gap; }
        else { const [mx, my] = S2W(mouse.x, mouse.y), dx = job.to.x - mx, dy = job.to.y - my, d = Math.hypot(dx, dy), s = Math.min(d, 6 * dt) / (d || 1); aim(mx + dx * s, my + dy * s); }
      }
    } else if ((cd -= dt) <= 0 && !Cine.stop && !Spot.on) {
      cd = gap;
      const it = S.shopItems(), law = it.findIndex(x => x.k === 'conf');
      if (law >= 0 && S.bal() >= it[law].c) S.buy(law);
      const gi = it.findIndex(x => x.k === 'gen'), col = S.o.filter(o => !o.dead && (o.kind === 'q' || o.kind === 'pair') && !S.inCold(o)).reduce((n, o) => n + o.m.length, 0);
      if (gi >= 0 && S.chap >= CH_GOAL && col < 15 && S.bal() >= it[gi].c) S.buy(gi);
      let best = null, bs = 0;
      const bodies = S.bodies().sort((u, v) => Math.hypot(u.x - P.x, u.y - P.y) - Math.hypot(v.x - P.x, v.y - P.y)).slice(0, 14);
      for (const a of bodies) {
        if (S.lead(a)) { const b = pickTo(a); if (b) { const s = sc(S.judge(a, b)) + (b.kind === 'pair' ? .5 : 0); if (s > bs) { bs = s; best = { a, b }; } } continue; }
        const near = S.o.filter(o => o !== a && !o.dead && Math.hypot(o.x - a.x, o.y - a.y) < 7).sort((u, v) => Math.hypot(u.x - a.x, u.y - a.y) - Math.hypot(v.x - a.x, v.y - a.y)).slice(0, 5);
        for (const b of near) for (const k of [.35, .6]) {
          const v = k * S.vmax(), t = Math.hypot(b.x - a.x, b.y - a.y) / v, tx = b.x + (b.vx || 0) * t - a.x, ty = b.y + (b.vy || 0) * t - a.y, L = Math.hypot(tx, ty) || 1;
          const pr = S.predict(a, tx / L * v, ty / L * v), s = pr.hit ? cue(pr.label) : 0;
          if (s > bs) { bs = s; best = { a, v: [tx / L * v, ty / L * v] }; }
        }
      }
      if (best && best.b) { aim(best.a.x, best.a.y); mouse.down = true; mouse.clicked = true; job = { to: best.b, t: 5 }; }
      else if (best) S.launch(best.a, ...best.v); else cd = .4;
    }
    tick(dt);
  }
  mouse.down = false;
  return { done: S.doneAt !== null, failed: !!S.failed, why: S.failWhy || '', ch: S.chapOf ? S.chapOf() : 0, steps: S.steps().map(s => +!!s.d).join(''), t: Math.round(S.clock) };
};`;

test('«Адроны» сквозь все главы 10–15: бот ведёт кварки мышью на струне, кадрами игры, проходит уровень', () => {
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
