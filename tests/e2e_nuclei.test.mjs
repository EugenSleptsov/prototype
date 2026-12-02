// «Ядра» целиком, кадрами игры (tick) и мышью — как у игрока: взять тело, оттянуть резинку, отпустить (урок 137, тема З
// REVIEW_NEON_6: бота «Ядер» через tick не было, бот dominant.test.mjs зовёт launch и update мимо рогатки и пауз).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const nuc = seed => {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  for (let i = 0; i < 9 && g.ev('G.stage.key') !== 'nuclei'; i++) g.ev('advance(); G.trans = 99');
  g.step(120); g.ev('Cine.clear(); Spot.clear()');
  return g;
};

// бросок мышью: нажал на тело → оттянул на p0 + pull → отпустил; pull считается по нужной скорости (k = (v / vmax)^(1/POW))
const BOT = `globalThis.__ncbot = (secs, gap) => {
  const S = G.stage, dt = 1 / 60; let cd = .5, job = null, throws = 0, lost = 0;
  const skip = () => { if (Cine.stop) { Cine.t = 99; Cine.skip(); } if (Spot.on) { Spot.t = 1; Spot.skip(); } };
  const at = (x, y) => { [mouse.x, mouse.y] = W2S(x, y); mouse.has = true; };
  const ok = o => S.free(o) && o.age > .4 && inView(o.x, o.y, -.6);
  const want = [['0,1','1,0'],['0,1','1,1'],['1,0','1,2'],['0,1','2,1'],['1,1','1,1'],['1,1','1,2'],['1,1','2,1'],['1,0','1,1']];
  const aim = (a, b) => { const lo = S.vBar(a, b), hi = Math.min(S.vMax(a, b), S.vmax()), v = (lo + hi) / 2, t = Math.hypot(b.x - a.x, b.y - a.y) / v;
    const tx = b.x + b.vx * t - a.x, ty = b.y + b.vy * t - a.y, L = Math.hypot(tx, ty) || 1; return [tx / L * v, ty / L * v]; };
  const pick = () => {
    for (const [ak, bk] of want) for (const b of S.o.filter(o => ok(o) && nkey(o) === bk))
      for (const a of S.o.filter(o => o !== b && ok(o) && nkey(o) === ak && Math.hypot(o.x - b.x, o.y - b.y) < 8)) {
        if (S.sl.pick(a.x, a.y) !== a) continue; // рядом лежит другое — палец возьмёт не то
        const [vx, vy] = aim(a, b), pr = S.predict(a, vx, vy);
        if (pr.hit && /^→/.test(pr.label) && Math.hypot(pr.x - b.x, pr.y - b.y) < 2) return { a, b, n: 0 };
      }
    return null;
  };
  for (let i = 0; i < secs * 60 && S.doneAt === null; i++) {
    skip();
    if (job) {
      const { a, b } = job;
      if (a.dead || b.dead) { mouse.down = false; mouse.cancel = !!S.sl.held; job = null; cd = .2; lost++; }
      else if (job.n === 0) { at(a.x, a.y); mouse.down = true; mouse.clicked = true; }
      else if (job.n === 1) { if (S.sl.held !== a) { mouse.down = false; job = null; cd = .2; lost++; } else { job.p0 = S.sl.p0; } }
      if (job && job.n >= 1 && job.n <= 3) {
        const [vx, vy] = aim(a, b), v = Math.hypot(vx, vy), k = (v / S.vmax()) ** (1 / SLING_POW), L = k * S.full();
        at(job.p0[0] - vx / v * L, job.p0[1] - vy / v * L);
      }
      if (job && job.n === 3) { mouse.down = false; job = null; cd = gap; throws++; }
      else if (job) job.n++;
    } else if ((cd -= dt) <= 0) { job = pick(); if (!job) cd = .25; }
    tick(dt);
  }
  mouse.down = false;
  return { done: S.doneAt !== null, failed: !!S.failed, Y: +S.Y().toFixed(3), t: Math.round(S.clock), throws, lost, steps: S.steps().map(s => +!!s.d).join('') };
};`;

test('«Ядра» целиком мышью через tick: бот бросает рогаткой, уровень пройден', () => {
  const won = [];
  for (const seed of [3, 7, 11]) {
    const g = nuc(seed); g.ev(BOT);
    const r = JSON.parse(g.ev('JSON.stringify(__ncbot(180, .5))'));
    won.push(`зерно ${seed}: ${JSON.stringify(r)}`);
    assert.ok(r.done && !r.failed, won.join('\n'));
    assert.equal(r.steps, '111', won.join('\n'));
    assert.ok(g.ev('G.stage.sl.shots') >= r.throws && r.throws > 10, `броски шли рогаткой: ${won.join('\n')}`);
  }
});
