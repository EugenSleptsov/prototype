// Прототип «Мира РНК» «Путь буквы» (?rna=1, js/s5_rna1.js, урок 292): ты буква, нить растёт концами из осколков, вид копирует
// себя гнёздами боком, тепло делит, перепись семей, финал «Жиры». По умолчанию уровень 8 — прежний (s5_rna.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';
import { FRAME } from './bots/common.mjs';
import { BOT1 } from './bots/rna1.mjs';

/** «Мир РНК» прототипа прыжком; mid — механика без пауз: глава задана, бульон пуст (тела ставит тест) */
function toRna1(seed = 3, mid = true) {
  const g = loadGame({ seed });
  g.ev('STAGES[7] = Rna1; G.started = true; for (let i = 0; i < 7; i++) { advance(); G.trans = 99; }');
  assert.equal(g.ev('G.stage === Rna1'), true);
  if (mid) g.ev(`(() => { const S = G.stage; Spot.clear(); Cine.clear(); S.shown = true; S.banner = 99; S.pick('G'); S.c = [S.me]; S.pores = []; S.tickChapter = () => {}; S.supply = () => {}; S.teach = () => {}; S.help = () => {}; })()`);
  return g;
}
/** осколок букв s у точки (x, y), голова смотрит по углу a */
const frag = (s, x, y, a = 0, kr = '') => `G.stage.mkC('frag', ${JSON.stringify([...s])}, ${JSON.stringify([...s].map((_, i) => kr[i] === '*'))}, ${x}, ${y}, ${a})`;

test('прототип: по умолчанию уровень 8 прежний, Rna1 — рядом', () => {
  const g = loadGame({ seed: 1 });
  assert.equal(g.ev('STAGES[7] === Rna && typeof Rna1 === "object" && !RNA1'), true);
});

test('выбор буквы: ты одна буква, три невыбранные — обычные сборщики; кривой старт, когда кривых больше половины', () => {
  const g = toRna1(3, false);
  assert.equal(g.ev('G.stage.choice.length'), 4);
  g.ev('Spot.clear(); G.stage.pick("C")');
  assert.equal(g.ev('G.stage.me.s.join("")'), 'C');
  assert.equal(g.ev('G.stage.c.filter(c => c.k === "wild" && c.mate).length'), 3);
  g.ev('G.stage.enter({ frozen: { nt: { A: 2, U: 2, G: 2, C: 2 }, cr: { A: 3, U: 3, G: 3, C: 3 }, b: {}, s: 0, done: 20 } })');
  assert.equal(g.ev('G.stage.crookStart'), true, '12 кривых из 20 — все четыре на выборе кривые');
  g.ev('G.stage.enter({ frozen: { nt: { A: 3, U: 3, G: 3, C: 3 }, cr: { A: 2, U: 2, G: 2, C: 2 }, b: {}, s: 0, done: 20 } })');
  assert.equal(g.ev('G.stage.crookStart'), false, '8 кривых из 20 — ровные');
});

test('рост концами: осколок пришивается касанием кольца в том порядке, как лежит; длиннее RV_MAX не растёт', () => {
  const g = toRna1();
  // кольцо головы — на шаге O_D впереди; осколок AU лежит ближним концом A к кольцу
  g.ev(`(() => { const S = G.stage, m = S.me, [rx, ry] = S.ringAt(m, 0); const f = ${frag('AU', 'rx', 'ry', 0)}; f.age = 1;
    for (const p of f.p) { p[0] += 0; } S.growEnds(m); })()`);
  assert.equal(g.ev('G.stage.me.s.join("")'), 'UAG', 'дальний конец осколка стал головой');
  assert.equal(g.ev('G.stage.st.links'), 2);
  g.ev(`(() => { const S = G.stage, m = S.me; m.s = [...'GCGCGCGCGCGC']; m.kr = m.s.map(() => false); m.p = m.s.map((_, i) => [-i * O_D, 0]); S.rope(m); m.pr = S.props(m);
    const [rx, ry] = S.ringAt(m, 1); const f = ${frag('A', 'rx', 'ry')}; f.age = 1; S.growEnds(m); })()`);
  assert.equal(g.ev('G.stage.me.s.length'), 12, 'нить из RV_MAX букв не растёт');
});

test('отсечь: остаётся большая часть, отсечённое плавает осколком и RV_NOG с не пришивается обратно', () => {
  const g = toRna1();
  g.ev(`(() => { const S = G.stage, m = S.me; m.s = [...'GACAUGC']; m.kr = m.s.map(() => false); m.p = m.s.map((_, i) => [-i * O_D, 0]); S.rope(m); m.pr = S.props(m); S.cut(5); })()`);
  assert.equal(g.ev('G.stage.me.s.join("")'), 'GACAU');
  assert.equal(g.ev('G.stage.c.filter(c => !c.dead && c.k === "frag").map(f => f.s.join("") + ":" + (f.nog > 0)).join()'), 'GC:true');
  g.ev('G.stage.growEnds(G.stage.me)');
  assert.equal(g.ev('G.stage.me.s.length'), 5);
});

test('вид: клик по нити из 5 — вид; гнёзда ловят пару, не та отскакивает; буква для гнезда не идёт в кольцо; копия расходится в тепле', () => {
  const g = toRna1();
  g.ev(`(() => { const S = G.stage, m = S.me; S.chap = 2; m.s = [...'GACAU']; m.kr = m.s.map(() => false); m.p = m.s.map((_, i) => [-i * O_D, 0]); S.rope(m); m.pr = S.props(m); S.found(); })()`);
  assert.equal(g.ev('G.stage.species.length'), 1);
  assert.equal(g.ev('G.stage.gate()'), true);
  // не та буква в гнездо 0 (к G встаёт C): отскок и промах
  g.ev(`(() => { const S = G.stage, m = S.me, [x, y] = S.slot(m, 0); const f = ${frag('A', 'x', 'y')}; f.age = 1; S.catchSlots(m); })()`);
  assert.equal(g.ev('G.stage.st.bad'), 1);
  assert.equal(g.ev('!!G.stage.me.cp && G.stage.me.cp.some(Boolean)'), false);
  // C у кольца головы не пришивается к концу: её ждёт гнездо
  g.ev(`(() => { const S = G.stage, m = S.me, [rx, ry] = S.ringAt(m, 0); const f = ${frag('C', 'rx', 'ry')}; f.age = 1; S.growEnds(m); })()`);
  assert.equal(g.ev('G.stage.me.s.join("")'), 'GACAU');
  // пары по гнёздам: C U G U A
  g.ev(`(() => { const S = G.stage, m = S.me; for (const f of S.c.filter(f => f.k === 'frag')) f.dead = true;
    [...'CUGUA'].forEach((l, i) => { const [x, y] = S.slot(m, i); const f = ${frag('l', 'x', 'y')}; f.s = [l]; f.age = 1; S.catchSlots(m); }); })()`);
  assert.equal(g.ev('G.stage.dbl(G.stage.me)'), true, 'двойная нить');
  assert.equal(g.ev('G.stage.st.hand'), 5);
  // тепло: расходится через mt; копия — копия вида
  g.ev(`(() => { const S = G.stage; S.warm = true; S.cyc = S.coolT() + .1; for (let i = 0; i < 300; i++) S.heat(1 / 60); })()`);
  assert.equal(g.ev('G.stage.st.split'), 1);
  assert.equal(g.ev('G.stage.c.filter(c => c.k === "kin").map(c => c.s.join("")).join()'), 'CUGUA');
  assert.equal(g.ev('rvKey([..."CUGUA"]) === rvKey([..."GACAU"])'), true, 'нить и её копия — одна семья');
});

test('новый вид: копии прежнего становятся обычными с каймой; пересесть — прежняя нить не вид становится обычной', () => {
  const g = toRna1();
  g.ev(`(() => { const S = G.stage, m = S.me; S.chap = 3; m.s = [...'GACAU']; m.kr = m.s.map(() => false); m.p = m.s.map((_, i) => [-i * O_D, 0]); S.rope(m); m.pr = S.props(m); S.found();
    const k = S.mkC('kin', [...'CUGUA'], [false, false, false, false, false], 10, 10, 0); k.sp = S.spCur; S.kinRef = k; })()`);
  g.ev(`(() => { const S = G.stage; S.switchTo(S.kinRef); })()`);
  assert.equal(g.ev('G.stage.me.s.join("")'), 'CUGUA');
  assert.equal(g.ev('G.stage.c.filter(c => c.k === "kin").length'), 1, 'прежняя нить — вид, стала копией');
  // выросла и пересела снова: прежняя нить — не вид, обычная
  g.ev(`(() => { const S = G.stage, m = S.me; m.s.push('G'); m.kr.push(false); m.p.push([m.p[4][0] - O_D, m.p[4][1]]); m.pr = S.props(m);
    const k = S.c.find(c => c.k === 'kin'); S.switchTo(k); })()`);
  assert.equal(g.ev('G.stage.c.filter(c => c.k === "wild" && c.line === G.stage.spCur).length'), 1);
  // новый вид отпускает копии прежнего
  g.ev(`(() => { const S = G.stage, m = S.me; m.s.push('C'); m.kr.push(false); m.p.push([m.p[4][0] - O_D, m.p[4][1]]); m.pr = S.props(m);
    S.mkC('kin', [...'GACAU'], [false, false, false, false, false], 20, 20, 0).sp = S.spCur; S.found(); })()`);
  assert.equal(g.ev('G.stage.species.length'), 2);
  assert.equal(g.ev('G.stage.c.filter(c => c.k === "kin").length'), 0);
  assert.equal(g.ev('G.stage.kin() >= 2'), true, 'отпущенные с тем же составом — твоя семья (автор 07.12)');
});

test('паразит у твоей нити: зажим берёт паразита, а не твоё звено', () => {
  const g = toRna1();
  g.ev(`(() => { const S = G.stage, m = S.me; S.chap = 3; m.s = [...'GACAU']; m.kr = m.s.map(() => false); m.p = m.s.map((_, i) => [-i * O_D, 0]); S.rope(m); m.pr = S.props(m);
    const z = S.mkC('pz', [...'AAA'], [false, false, false], -2 * O_D, .9, 0); z.p = [[-1.5 * O_D, .9], [-2.5 * O_D, .9], [-3.5 * O_D, .9]]; S.pzRef = z; })()`);
  assert.equal(g.ev('G.stage.under(-2 * O_D, .9).k'), 'pz', 'курсор у звена паразита над твоей нитью');
  assert.equal(g.ev('G.stage.under(-3 * O_D, 0).k'), 'own');
  g.ev('G.stage.killPz(G.stage.pzRef)');
  assert.equal(g.ev('G.stage.st.pzKill'), 1);
  assert.equal(g.ev('G.stage.me.s.join("")'), 'GACAU');
});

test('перепись и фиксация: пять самых частых и все от RV_FIX копий; в финале — только запертые в пузырьках', () => {
  const g = toRna1();
  g.ev(`(() => { const S = G.stage; S.chap = 4; S.c = []; S.me = null;
    const put = (s, n, x) => { for (let i = 0; i < n; i++) S.mkC('wild', [...s], [...s].map(() => false), x + i * 3, 0, 0); };
    put('AAAAA', 7, 0); put('CCCCC', 6, 30); put('GGGGU', 5, 60); put('UUUUC', 4, 90); put('ACACA', 3, 120); put('GAGAG', 2, 150); put('CACAC', 1, 180); })()`);
  assert.equal(g.ev('G.stage.census().length'), 7);
  assert.equal(g.ev('G.stage.fixOf(G.stage.census()).length'), 5, 'семьи меньше порога — только пятёрка');
  // ещё пять семей доросли до порога: шесть семей от RV_FIX копий
  g.ev(`(() => { const S = G.stage; [['GGGGU', 1], ['UUUUC', 2], ['ACACA', 3], ['GAGAG', 4]].forEach(([s, n], k) => { for (let i = 0; i < n; i++) S.mkC('wild', [...s], [false, false, false, false, false], 200 + k * 30 + i * 3, 0, 0); }); })()`);
  assert.equal(g.ev('G.stage.fixOf(G.stage.census()).length'), 6, 'дорос до порога — уходит сверх пятёрки');
  // пузырёк: голова внутри — нить заперта, хвост втянут
  g.ev(`(() => { const S = G.stage; S.startFat(); const b = S.fat.bub[0], c = S.c[0]; c.p = c.s.map((_, i) => [b.x + i * O_D, b.y]); S.fat.t = b.T; S.tickFat(0); })()`);
  assert.equal(g.ev('G.stage.c[0].bub'), 0);
  assert.equal(g.ev('G.stage.c[0].p.every(p => Math.hypot(p[0] - G.stage.fat.bub[0].x, p[1] - G.stage.fat.bub[0].y) <= RV_BUB_R)'), true);
  assert.equal(g.ev('G.stage.census(true).length'), 1);
});

test('бот прототипа: главы 1–2 и вызовы «Охота» и «Зеркало» за 6 минут часов уровня (зерно 3)', () => {
  const g = loadGame({ seed: 3, lore: true });
  g.ev('Lore.off = true; STAGES[7] = Rna1; G.started = true; for (let i = 0; i < 7; i++) { advance(); G.trans = 99; } Lore.off = false');
  g.ev(FRAME); g.ev(BOT1);
  const r = JSON.parse(g.ev('JSON.stringify(__bot_rna1(360))'));
  assert.ok(r.chap >= 3, `глава ${r.chap}`);
  assert.deepEqual(Object.keys(r.ex).sort(), ['hunt', 'mir']);
  assert.ok(r.species >= 1, 'вид есть');
});

// глава 3 у бота затягивается (зерно 3: 40 мин часов уровня без «Жары»); прототип переделывается по замечаниям автора 07.12
test.todo('бот прототипа: уровень до конца — фиксация и итог игры');
