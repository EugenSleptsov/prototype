// «Законы Вселенной»: чему научил — работает без тебя и понемногу приносит ✦; сводка справа и строка в итогах.
// Цена закона от покупок не растёт; «Столкновения» приходят строкой вместе с первым законом вещества.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const lit = () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  g.ev(`Cine.clear(); Cine.tick(99); ['e', 'u', 'd', 'g'].forEach(k => { Codex.see(k); G.stage.handSp.add(k); }); G.stage.pairs = 1; G.stage.kn += 2000; Cine.clear(); Cine.tick(99)`);
  return g;
};
const buy = (g, k) => g.ev(`(() => { const S = G.stage, it = S.shopItems(), i = it.findIndex(x => x.r && x.r.k === '${k}'); const c = i >= 0 ? it[i].c : null; S.buy(i); Cine.clear(); Cine.tick(99); return c; })()`);

test('законы Вселенной: каждый закон — строка в сводке; ровный доход капает в ✦ уровня', () => {
  const g = lit();
  assert.equal(g.ev(`G.stage.uni.map(r => r.k).join()`), 'ph', 'свет научен в PREP.light');
  g.ev('G.stage.collSelf(P.x, P.y)'); // первое вещество руками — и «Столкновения» строкой (урок 317)
  assert.equal(g.ev(`G.stage.uni.find(r => r.k === 'coll').rate`), 4);
  const k0 = g.ev('G.stage.kn'), u0 = g.ev('Uni.total(G.stage)');
  g.step(60 * 65);
  const got = g.ev('Uni.total(G.stage)') - u0;
  assert.ok(got >= 5, `за минуту свет + столкновения принесли ${got} ✦`);
  assert.ok(g.ev('G.stage.kn') - k0 >= got, 'доход Вселенной — в те же ✦ уровня');
  assert.ok(g.ev(`G.stage.uni.find(r => r.k === 'coll').kn`) >= 3);
});

test('законы Вселенной: лавка говорит, сколько ✦/мин принесёт закон; «Столкновения» не продаются, законов вещества нет', () => {
  const g = lit();
  const sh = g.ev(`(() => { const S = G.stage, t = [], l = label; label = (...a) => { t.push(a[0]); l(...a); }; S.sz = []; S.szAdd('ph', 40).t = 2; S.drawSz(1); label = l; return t.join('|'); })()`);
  assert.match(sh, /\+\d+ ✦\/мин/, 'доход закона — на его области (уроки 161, 342)');
  assert.equal(buy(g, 'coll'), null, '«Столкновения» в лавке не продаются: приходят с первым веществом руками (урок 317)');
  assert.ok(g.ev(`G.stage.resList().every(r => ['ph', 'g', 'cp', 'det'].includes(r.k))`), 'законов вещества в лавке нет (урок 317)');
});

test('законы Вселенной: в эпоху 4 частиц Вселенная не рождает — их строки стоят, свет капает дальше', () => {
  const g = lit();
  g.ev('G.stage.collSelf(P.x, P.y)'); // первое вещество руками — «Столкновения» (урок 317)
  g.ev('G.stage.ep = 3');
  assert.equal(g.ev(`Uni.perMin(G.stage, G.stage.uni.find(r => r.k === 'coll'))`), 0);
  assert.ok(g.ev(`Uni.perMin(G.stage, G.stage.uni.find(r => r.k === 'ph'))`) > 0);
  const e0 = g.ev(`G.stage.uni.find(r => r.k === 'coll').kn`);
  g.ev(`Uni.tick(G.stage, 120)`);
  assert.equal(g.ev(`G.stage.uni.find(r => r.k === 'coll').kn`), e0);
});

