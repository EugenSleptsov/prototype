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
  buy(g, 'e'); // первый закон вещества — и «Столкновения» строкой
  assert.equal(g.ev(`G.stage.uni.find(r => r.k === 'coll').rate`), 4);
  const k0 = g.ev('G.stage.kn'), u0 = g.ev('Uni.total(G.stage)');
  g.step(60 * 65);
  const got = g.ev('Uni.total(G.stage)') - u0;
  assert.ok(got >= 5, `за минуту свет + столкновения принесли ${got} ✦`);
  assert.ok(g.ev('G.stage.kn') - k0 >= got, 'доход Вселенной — в те же ✦ уровня');
  assert.ok(g.ev(`G.stage.uni.find(r => r.k === 'coll').kn`) >= 3);
});

test('законы Вселенной: лавка говорит, сколько ✦/мин принесёт закон; цена от покупок не растёт, тяжелее поколение — дороже', () => {
  const g = lit();
  g.ev('G.stage.renderShop(document.getElementById("shop"))');
  const sh = g.ev('document.getElementById("shop").innerHTML');
  assert.match(sh, /<s class="pm">\+\d+ ✦\/мин<\/s>/, 'метка в углу кнопки (урок 161)');
  assert.doesNotMatch(sh, /понемногу/, 'фразы о доходе нет');
  const e = buy(g, 'e'), q1 = buy(g, 'q1');
  assert.equal(e, g.ev('LAW_COST.e')); assert.equal(q1, g.ev('LAW_COST.q1'), 'кварки — один закон на поколение: «Кварки I» вместо u и d; цена не выросла от покупки «Лептонов I»');
  assert.equal(buy(g, 'coll'), null, '«Столкновения» в лавке не продаются: пришли с первым законом вещества');
  g.ev("Codex.see('c'); Codex.run.add('c'); G.stage.handSp?.add('c')");
  assert.ok(g.ev(`G.stage.resList().find(r => r.k === 'q2').cost[0]`) > q1, '«Кварки II» дороже «Кварков I»');
  assert.ok(g.ev("Codex.auto.has('u') && Codex.auto.has('d')"), '«Кварки I» — Вселенная рождает и u, и d');
  assert.equal(g.ev(`G.stage.uni.find(r => r.k === 'e').rate`), 3, 'Генерация e: 2 + ценность e');
});

test('законы Вселенной: в эпоху 4 частиц Вселенная не рождает — их строки стоят, свет капает дальше', () => {
  const g = lit();
  buy(g, 'e');
  g.ev('G.stage.ep = 3');
  assert.equal(g.ev(`Uni.perMin(G.stage, G.stage.uni.find(r => r.k === 'e'))`), 0);
  assert.ok(g.ev(`Uni.perMin(G.stage, G.stage.uni.find(r => r.k === 'ph'))`) > 0);
  const e0 = g.ev(`G.stage.uni.find(r => r.k === 'e').kn`);
  g.ev(`Uni.tick(G.stage, 120)`);
  assert.equal(g.ev(`G.stage.uni.find(r => r.k === 'e').kn`), e0);
});

