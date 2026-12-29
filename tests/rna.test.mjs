// «Мир РНК» «Путь буквы» (js/s5_rna.js, уроки 292–312): нить начинается одной буквой и растёт концами в купленные
// за ✦ места под буквы (одно за раз; от 4 букв — когда семья дала потомка), обычные растут медленно, каждая буква стоит сытости, пища даёт сытость и ✦, элементы развивают буквы, фермент растворяет тех, кто короче, в пищу, буквы A U G C различаются, гибель — продолжение линии;
// вид копирует себя гнёздами боком, тепло делит, перепись семей, финал «Жиры». С урока 312 это единственный уровень 8, ключа ?rna=1 нет.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';
import { FRAME } from './bots/common.mjs';
import { BOT } from './bots/rna.mjs';

/** «Мир РНК» прыжком; mid — механика без пауз: глава задана, бульон пуст (тела ставит тест) */
function toRna(seed = 3, mid = true, touch = false) {
  const g = loadGame({ seed, touch });
  g.ev('G.started = true; for (let i = 0; i < 7; i++) { advance(); G.trans = 99; }');
  assert.equal(g.ev('G.stage === Rna'), true);
  if (mid) g.ev(`(() => { const S = G.stage; Spot.clear(); Cine.clear(); S.shown = true; S.banner = 99; S.pick('G'); S.c = [S.me]; S.pores = []; S.tickChapter = () => {}; S.supply = () => {}; S.teach = () => {}; S.help = () => {}; })()`);
  return g;
}
/** осколок букв s у точки (x, y), голова смотрит по углу a */
const frag = (s, x, y, a = 0, kr = '') => `G.stage.mkC('frag', ${JSON.stringify([...s])}, ${JSON.stringify([...s].map((_, i) => kr[i] === '*'))}, ${x}, ${y}, ${a})`;

test('уровень 8 — «Путь буквы» без ключа: прототипа и прежнего уровня матриц нет (урок 312)', async () => {
  const g = loadGame({ seed: 1 });
  assert.equal(g.ev('STAGES[7] === Rna && STAGES.length === 8 && typeof Rna1 === "undefined" && typeof RNA1 === "undefined"'), true);
  assert.equal(g.ev('typeof Rna.pick === "function" && typeof Rna.census === "function"'), true, 'Rna — «Путь буквы»');
  const fs = await import('node:fs'), html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.equal(/s5_rna1|rna=1/.test(html + fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8') + fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8')), false);
});

test('выбор буквы: нить начинается одной буквой, три невыбранные — обычные сборщики; кривой старт, когда кривых больше половины', () => {
  const g = toRna(3, false);
  assert.equal(g.ev('G.stage.choice.length'), 4);
  g.ev('Spot.clear(); G.stage.pick("C")');
  assert.equal(g.ev('G.stage.me.s.join("")'), 'C');
  assert.equal(g.ev('G.stage.c.filter(c => c.k === "wild" && c.mate).length'), 3);
  g.ev('G.stage.enter({ frozen: { nt: { A: 2, U: 2, G: 2, C: 2 }, cr: { A: 3, U: 3, G: 3, C: 3 }, b: {}, s: 0, done: 20 } })');
  assert.equal(g.ev('G.stage.crookStart'), true, '12 кривых из 20 — все четыре на выборе кривые');
  g.ev('G.stage.enter({ frozen: { nt: { A: 3, U: 3, G: 3, C: 3 }, cr: { A: 2, U: 2, G: 2, C: 2 }, b: {}, s: 0, done: 20 } })');
  assert.equal(g.ev('G.stage.crookStart'), false, '8 кривых из 20 — ровные');
});

test('рост концами: осколок встаёт в места касанием кольца в том порядке, как лежит; длиннее RV_MAX не растёт', () => {
  const g = toRna();
  // кольцо головы — на шаге RV_D впереди; осколок AU лежит ближним концом A к кольцу
  g.ev(`(() => { const S = G.stage, m = S.me, [rx, ry] = S.ringAt(m, 0); m.fed = 1; S.want = ['A', 'U']; const f = ${frag('AU', 'rx', 'ry', 0)}; f.age = 1;
    for (const p of f.p) { p[0] += 0; } S.growEnds(m); })()`);
  assert.equal(g.ev('G.stage.me.s.join("")'), 'UAG', 'дальний конец осколка стал головой');
  assert.equal(g.ev('G.stage.st.links'), 2);
  g.ev(`(() => { const S = G.stage, m = S.me; m.s = [...'GCGCGCGCGCGC']; m.kr = m.s.map(() => false); m.p = m.s.map((_, i) => [-i * RV_D, 0]); S.rope(m); m.pr = S.props(m);
    const [rx, ry] = S.ringAt(m, 1); S.want = ['A']; const f = ${frag('A', 'rx', 'ry')}; f.age = 1; S.growEnds(m); })()`);
  assert.equal(g.ev('G.stage.me.s.length'), 12, 'нить из RV_MAX букв не растёт');
});

test('отсечь: остаётся большая часть, отсечённое плавает осколком и RV_NOG с не пришивается обратно', () => {
  const g = toRna();
  g.ev(`(() => { const S = G.stage, m = S.me; m.s = [...'GACAUGC']; m.kr = m.s.map(() => false); m.p = m.s.map((_, i) => [-i * RV_D, 0]); S.rope(m); m.pr = S.props(m); S.cut(5); })()`);
  assert.equal(g.ev('G.stage.me.s.join("")'), 'GACAU');
  assert.equal(g.ev('G.stage.c.filter(c => !c.dead && c.k === "frag").map(f => f.s.join("") + ":" + (f.nog > 0)).join()'), 'GC:true');
  g.ev('G.stage.growEnds(G.stage.me)');
  assert.equal(g.ev('G.stage.me.s.length'), 5);
});

test('вид: клик по нити от RV_TPL букв — вид; гнёзда ловят пару, не та отскакивает; буква для гнезда не идёт в кольцо; к паре — копия, в тепле она отделяется, пара в пищу', () => {
  const g = toRna();
  g.ev(`(() => { const S = G.stage, m = S.me; S.chap = 2; m.s = [...'GACAU']; m.kr = m.s.map(() => false); m.p = m.s.map((_, i) => [-i * RV_D, 0]); S.rope(m); m.pr = S.props(m); S.found(); })()`);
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
  assert.equal(g.ev('G.stage.st.pair'), 1, 'пара собрана');
  assert.equal(g.ev('G.stage.layer(G.stage.me)'), 3, 'теперь гнёзда копии');
  // тепло, пока копии нет: готовая пара держится
  g.ev(`(() => { const S = G.stage; S.warm = true; S.cyc = RV_COOL + .1; for (let i = 0; i < 60; i++) S.heat(1 / 60); })()`);
  assert.equal(g.ev('G.stage.dbl(G.stage.me)'), true, 'пара пережила тепло');
  // к паре её пары: G A C A U поверх пары
  g.ev(`(() => { const S = G.stage, m = S.me; S.warm = false; S.cyc = 0;
    [...'GACAU'].forEach((l, i) => { const [x, y] = S.slot(m, i, 3); const f = ${frag('l', 'x', 'y')}; f.s = [l]; f.age = 1; S.catchSlots(m); }); })()`);
  assert.equal(g.ev('G.stage.full(G.stage.me)'), true, 'копия готова');
  // тепло: копия отделяется через mt, пара растворяется в пищу
  const food0 = g.ev('G.stage.items.filter(i => i.k === "food" && !i.dead).length');
  g.ev(`(() => { const S = G.stage; S.warm = true; S.cyc = RV_COOL + .1; for (let i = 0; i < 300; i++) S.heat(1 / 60); })()`);
  assert.equal(g.ev('G.stage.st.split'), 1);
  assert.equal(g.ev('G.stage.c.filter(c => c.k === "kin").map(c => c.s.join("")).join()'), 'GACAU', 'копия такая же, как ты');
  assert.equal(g.ev('G.stage.items.filter(i => i.k === "food" && !i.dead).length') - food0, 3, 'пара — пища, шарик на две буквы');
  assert.equal(g.ev('G.stage.me.cp'), null);
});

test('новый вид: копии прежнего становятся обычными с каймой; пересесть — прежняя нить не вид становится обычной', () => {
  const g = toRna();
  g.ev(`(() => { const S = G.stage, m = S.me; S.chap = 3; m.s = [...'GACAU']; m.kr = m.s.map(() => false); m.p = m.s.map((_, i) => [-i * RV_D, 0]); S.rope(m); m.pr = S.props(m); S.found();
    const k = S.mkC('kin', [...'CUGUA'], [false, false, false, false, false], 10, 10, 0); k.sp = S.spCur; S.kinRef = k; })()`);
  g.ev(`(() => { const S = G.stage; S.switchTo(S.kinRef); })()`);
  assert.equal(g.ev('G.stage.me.s.join("")'), 'CUGUA');
  assert.equal(g.ev('G.stage.c.filter(c => c.k === "kin").length'), 1, 'прежняя нить — вид, стала копией');
  // выросла и пересела снова: прежняя нить — не вид, обычная
  g.ev(`(() => { const S = G.stage, m = S.me; m.s.push('G'); m.kr.push(false); m.p.push([m.p[4][0] - RV_D, m.p[4][1]]); m.pr = S.props(m);
    const k = S.c.find(c => c.k === 'kin'); S.switchTo(k); })()`);
  assert.equal(g.ev('G.stage.c.filter(c => c.k === "wild" && c.line === G.stage.spCur).length'), 1);
  // новый вид отпускает копии прежнего
  g.ev(`(() => { const S = G.stage, m = S.me; m.s.push('C'); m.kr.push(false); m.p.push([m.p[4][0] - RV_D, m.p[4][1]]); m.pr = S.props(m);
    S.mkC('kin', [...'GACAU'], [false, false, false, false, false], 20, 20, 0).sp = S.spCur; S.found(); })()`);
  assert.equal(g.ev('G.stage.species.length'), 2);
  assert.equal(g.ev('G.stage.c.filter(c => c.k === "kin").length'), 0);
  assert.equal(g.ev('G.stage.kin() >= 2'), true, 'отпущенные с тем же составом — твоя семья (автор 07.12)');
});

test('паразит: зажим его не рвёт (это жест своей нити), рвёт рывок — голова таранит паразита (урок 309)', () => {
  const g = toRna();
  g.ev(`(() => { const S = G.stage, m = S.me; S.chap = 3; m.s = [...'GACAU']; m.kr = m.s.map(() => false); m.md = m.s.map(() => null); m.p = m.s.map((_, i) => [P.x - i * RV_D, P.y]); S.rope(m); m.pr = S.props(m);
    const z = S.mkC('pz', [...'AAA'], [false, false, false], P.x + 5, P.y, 0); z.p = [[P.x + 5, P.y], [P.x + 5, P.y + RV_D], [P.x + 5, P.y + 2 * RV_D]]; z.vx = z.vy = 0; S.pzRef = z; })()`);
  assert.equal(g.ev('G.stage.under(P.x + 5, P.y)'), null, 'под курсором паразит — не цель зажима: зажим там — рывок');
  // аим: путь рывка показывает, что паразит разорвётся
  g.ev('(() => { const S = G.stage; mouse.has = true; mouse.idle = false; const [sx, sy] = W2S(P.x + 5, P.y); mouse.x = sx; mouse.y = sy; S.ch = { t: RV_CHG }; mouse.down = true; })()');
  assert.equal(g.ev('(() => { const A = G.stage.aim(); return A && A.j && A.j[0]; })()'), 'паразит разорвётся');
  // отпустил — рывок; голова доходит до паразита и рвёт его
  g.ev('(() => { const S = G.stage; S.pzRef.ai = null; mouse.down = false; for (let i = 0; i < 30; i++) { S.tickHand(1 / 60); S.moveMe(1 / 60); P.dashT = Math.max(0, P.dashT - 1 / 60); } })()');
  assert.equal(g.ev('G.stage.st.pzKill'), 1, 'паразит разорван рывком');
  assert.equal(g.ev('G.stage.pzRef.dead'), true);
  assert.equal(g.ev('G.stage.me.s.join("")'), 'GACAU', 'твоя нить цела');
});

test('перепись и фиксация: пять первых по счёту и все со счётом от RV_FIX; в финале — только запертые в пузырьках', () => {
  const g = toRna();
  g.ev(`(() => { const S = G.stage; S.chap = 4; S.c = []; S.me = null;
    const put = (s, n, x) => { for (let i = 0; i < n; i++) S.mkC('wild', [...s], [...s].map(() => false), x + i * 3, 0, 0); };
    put('AAAAA', 7, 0); put('CCCCC', 6, 30); put('GGGGU', 5, 60); put('UUUUC', 4, 90); put('ACACA', 3, 120); put('GAGAG', 2, 150); put('CACAC', 1, 180); })()`);
  assert.equal(g.ev('G.stage.census().length'), 7);
  assert.equal(g.ev('G.stage.fixOf(G.stage.census()).length'), 5, 'семьи меньше порога — только пятёрка');
  // ещё пять семей доросли до порога: шесть семей со счётом от RV_FIX
  g.ev(`(() => { const S = G.stage; [['GGGGU', 1], ['UUUUC', 2], ['ACACA', 3], ['GAGAG', 4]].forEach(([s, n], k) => { for (let i = 0; i < n; i++) S.mkC('wild', [...s], [false, false, false, false, false], 200 + k * 30 + i * 3, 0, 0); }); })()`);
  assert.equal(g.ev('G.stage.fixOf(G.stage.census()).length'), 6, 'дорос до порога — уходит сверх пятёрки');
  // пузырёк: голова внутри — нить заперта, хвост втянут
  // остальные нити — подальше от всех пузырьков (место бульона зависит от случая)
  g.ev(`(() => { const S = G.stage; S.startFat(); const b = S.fat.bub[0], c = S.c[0]; c.p = c.s.map((_, i) => [b.x + i * RV_D, b.y]);
    const far = q => S.fat.bub.every(B => Math.hypot(torD(q[0] - B.x), torD(q[1] - B.y)) > RV_BUB_R + 8);
    let q = [b.x, b.y]; for (let k = 0; k < 500 && !far(q); k++) q = [b.x + (Math.random() - .5) * torL(), b.y + (Math.random() - .5) * torL()];
    for (const o of S.c) if (o !== c) { o.p = o.s.map((_, i) => [q[0] + i * RV_D, q[1]]); o.x = q[0]; o.y = q[1]; }
    S.fat.t = b.T; S.tickFat(0); })()`);
  assert.equal(g.ev('G.stage.c[0].bub'), 0);
  assert.equal(g.ev('G.stage.c[0].p.every(p => Math.hypot(p[0] - G.stage.fat.bub[0].x, p[1] - G.stage.fat.bub[0].y) <= RV_BUB_R)'), true);
  assert.equal(g.ev('G.stage.census(true).length'), 1);
});

test('перепись: при равном счёте выше та, что держится дольше, поровну и это — чужая; свою вперёд не ставит (урок 336)', () => {
  const g = toRna();
  g.ev(`(() => { const S = G.stage; S.chap = 4; S.c = []; S.me = null; S.myKeys.add(rvKey([...'AAAAA']));
    globalThis.__put = (s, n, x) => { for (let i = 0; i < n; i++) S.mkC('wild', [...s], [...s].map(() => false), x + i * 3, 0, 0); };
    __put('AAAAA', 2, 0); __put('CCCCC', 2, 30); S.tickFam(); })()`);
  const top = () => g.ev('G.stage.census()[0].s.join("")');
  assert.equal(top(), 'CCCCC', 'пришли вместе — чужая первой');
  g.ev(`(() => { const S = G.stage; S.c = S.c.filter(c => c.s[0] === 'A'); S.tickFam(); S.clock += 30; __put('CCCCC', 2, 30); S.tickFam(); })()`);
  assert.equal(top(), 'AAAAA', 'чужая пропала и вернулась — счёт её времени с нуля');
  assert.match(g.ev('(() => { const L = G.stage.census(); return G.stage.held(L[0], L); })()'), /⏱ 0:3\d/, 'в строке видно, сколько держится');
  g.ev('__put("CCCCC", 1, 60)');
  assert.equal(g.ev('G.stage.held(G.stage.census()[0], G.stage.census())'), '', 'счёт разный — времени нет');
});

test('исход уровня: вымирание, выживание, доминирование — свои очки, заголовок, картинка; вымирание без бонуса (урок 336)', () => {
  /** семьи в пузырьках: [буквы, нитей, твоя] */
  const run = L => {
    const g = toRna();
    g.ev(`(() => { const S = G.stage; S.chap = 4; S.startFat(); S.c = []; S.me = null; S.species = []; S.myKeys = new Set();
      S.species.push({ id: 0, key: rvKey([...'GACAU']), s: [...'GACAU'], col: [140, 235, 170], from: 0, at: 0, crook: false }); S.spCur = 0;
      for (const [s, n, mine] of ${JSON.stringify(L)}) { if (mine) S.myKeys.add(rvKey([...s])); for (let i = 0; i < n; i++) S.mkC('wild', [...s], [...s].map(() => false), 0, 0, 0).bub = i % RV_BUB; }
      globalThis.__s0 = G.score; S.fatDone = true; S.fix(); globalThis.__s1 = G.score; S.finish(); })()`);
    return JSON.parse(g.ev(`(() => { const S = G.stage, A = S.endArt(); return JSON.stringify({ out: S.out, pts: __s1 - __s0, failed: S.failed, title: A.title, svg: A.svg, text: S.endText(), row: S.tally().rows.at(-1), lost: Exam.lost(S, 'fat') }); })()`));
  };
  const no = run([['CCCCC', 3, 0], ['AAAAA', 1, 0]]), some = run([['CCCCC', 3, 0], ['GACAU', 1, 1], ['AAAAA', 1, 0]]), most = run([['GACAU', 3, 1], ['CCCCC', 1, 0], ['AAAAA', 1, 0], ['GGACA', 1, 1], ['UUUUU', 1, 0]]), none = run([]);
  assert.deepEqual([no.out, some.out, most.out, none.out], [0, 1, 2, 0]);
  assert.deepEqual([no.title, some.title, most.title], ['Вымирание', 'Выживание', 'Доминирование']);
  assert.equal(no.pts, 0); assert.ok(some.pts > 0 && most.pts > some.pts, 'лучше исход — больше очков');
  assert.deepEqual([no.failed, some.failed, most.failed], [true, false, false]);
  assert.deepEqual([no.lost, some.lost], [true, false], 'шаг «заведи своих» без своих не засчитан');
  assert.match(no.text, /остался в луже.*CCCCC/); assert.match(some.text, /GACAU успела.*чужая CCCCC/); assert.match(most.text, /GACAU, .*Твоя первая в переписи/); assert.match(none.text, /пустыми/);
  assert.match(no.svg, /в луже/); assert.doesNotMatch(some.svg, /в луже/); assert.equal(new Set([no.svg, some.svg, most.svg]).size, 3);
  assert.deepEqual(no.row.slice(1), ['без очков', 'tx']); assert.equal(most.row[0], 'исход: доминирование');
  assert.equal(run([['CCCCC', 2, 0], ['GACAU', 1, 1], ['GGACA', 1, 1]]).out, 2, 'своих больше половины');
  assert.equal(run([['GACAU', 5, 1], ['CCCCC', 2, 0], ['AAAAA', 1, 0]]).out, 1, 'первая, но одна среди чужих — выживание');
});

test('лужа высохла раньше: шаги отбора закрыты, но ни «✓», ни очков; потом их не засчитать (урок 336)', () => {
  const g = toRna();
  g.ev(`(() => { const S = G.stage; S.chap = 4; S.got.k3 = true; S.st = new Proxy(S.st, { get: (o, k) => typeof o[k] === 'number' ? Math.max(1, o[k]) : o[k] }); S.exRes.hunt = 30;
    S.st.long = 12; payMilestones(S); globalThis.__m0 = S.mile.st; S.startFat(); payMilestones(S); })()`);
  const L = JSON.parse(g.ev('JSON.stringify(G.stage.steps0().filter(s => s.ch === 4).map(s => [s.ex, !!s.d, Exam.lost(G.stage, s.ex)]))'));
  assert.deepEqual(L, [['top1', true, true], ['top5', true, true], ['fat', false, false]], 'дальше только финал');
  assert.equal(g.ev('G.stage.mile.st'), g.ev('__m0'), 'очков за них нет');
  g.ev(`(() => { const S = G.stage; S.myKeys.add(rvKey([...'GACAU'])); for (let i = 0; i < 5; i++) S.mkC('wild', [...'GACAU'], [...'GACAU'].map(() => false), i * 3, 0, 0); payMilestones(S); })()`);
  assert.equal(g.ev('!!G.stage.got.top1'), false, 'после срока первое место шага не закрывает');
});

test('пузырьки встают там, где своих нитей нет, и не друг на друге (урок 336)', () => {
  for (const seed of [1, 2, 3, 4]) {
    const g = toRna(seed);
    const r = JSON.parse(g.ev(`(() => { const S = G.stage; S.chap = 4; S.c = S.c.filter(c => c === S.me); S.myKeys = new Set([rvKey([...'GACAU'])]);
      for (let i = 0; i < 3; i++) S.mkC('wild', [...'GACAU'], [...'GACAU'].map(() => false), P.x + 14 * Math.cos(i), P.y + 14 * Math.sin(i), 0);
      const own = S.c.filter(c => S.mineC(c)); S.startFat(); const B = S.fat.bub, d = (a, b) => rvD([a.x, a.y], [b.x, b.y]);
      return JSON.stringify({ own: own.length, inside: own.filter(c => B.some(b => S.inBub(c, b))).length, me: Math.min(...B.map(b => d(b, P))) / refRadius(), in1: inView(B[0].x, B[0].y, -2), gap: Math.min(...B.flatMap((b, i) => B.slice(i + 1).map(q => d(b, q)))) }); })()`));
    assert.deepEqual([r.own, r.inside, r.in1], [3, 0, true], 'первый пузырёк в кадре: на нём стоп-кадр «Жиры»');
    assert.ok(r.me >= g.ev('RV_BUB_D[0]') - .01 && r.gap > g.ev('RV_BUB_R') * 2, JSON.stringify(r));
  }
});

test('финал: свои заходят в пузырёк за твоей нитью; стоишь снаружи — ни одна сама не войдёт (урок 336)', () => {
  const run = (lead, seed = 5) => {
    const g = toRna(seed);
    return JSON.parse(g.ev(`(() => { const S = G.stage, m = S.me; S.chap = 4; S.warm = false; m.s = [...'GACA']; m.kr = m.s.map(() => false); m.md = m.s.map(() => null); m.p = m.s.map((_, i) => [P.x - i * RV_D, P.y]); m.pr = S.props(m); m.hp = m.pr.hp; m.fed = 1; S.found(); S.c = [m];
      for (let i = 0; i < 3; i++) S.mkC(i ? 'wild' : 'kin', [...'GACA'], [false, false, false, false], P.x - 12 - i * 5, P.y + 6 * (i - 1), 0).sp = i ? -1 : 0;
      S.startFat(); Spot.clear(); const b = S.fat.bub[0], own = S.c.filter(c => c !== m && S.mineC(c));
      for (let i = 0; i < 60 * (b.T + .5); i++) { if (Spot.on) Spot.skip(); if (${lead}) { P.x = b.x; P.y = b.y; P.vx = P.vy = 0; m.p.forEach(p => { p[0] = b.x; p[1] = b.y; }); } else { P.vx = P.vy = 0; } S.fat.t += 1 / 60; for (const c of own) S.ai(c, 1 / 60); }
      return JSON.stringify([own.length, own.filter(c => S.fat.bub.some(q => S.inBub(c, q))).length]); })()`));
  };
  for (const seed of [1, 2, 4, 5, 6]) assert.deepEqual(run(true, seed), [3, 3], `повёл — все внутри, зерно ${seed}: щель первого пузырька смотрит на них (урок 341)`);
  assert.deepEqual(run(false), [3, 0], 'стоишь — все снаружи');
});

test('закон «Спаривание» приходит сам: RV_LAW пар рукой; в лавке законов нет (урок 336)', () => {
  const g = toRna();
  g.ev(`(() => { const S = G.stage, m = S.me; S.chap = 3; m.s = [...'GACA']; m.kr = m.s.map(() => false); m.md = m.s.map(() => null); m.p = m.s.map((_, i) => [P.x - i * RV_D, P.y]); m.pr = S.props(m); m.hp = m.pr.hp; S.found(); S.st.eat = 1; S.kn = 900; S.st.hand = RV_LAW - 2;
    globalThis.__put = l => { const i = m.s.findIndex((q, j) => PAIR[q] === l && !(m.cp && m.cp[j])), q = S.slot(m, i, 2); S.mkC('frag', [l], [false], q[0], q[1], 0).age = 1; S.catchSlots(m); }; })()`);
  g.ev('__put("C")');
  assert.deepEqual([g.ev('G.stage.st.hand === RV_LAW - 1'), g.ev('G.stage.res.has("pair")')], [true, false], 'рано');
  g.ev('__put("U")');
  assert.equal(g.ev('G.stage.res.has("pair") && G.stage.uni.some(u => u.k === "pair")'), true, 'закон и его строка справа');
  assert.ok(g.ev('G.stage.floats.some(f => /закон Вселенной/.test(f.txt))'), 'видимый отклик');
  g.ev('__put("G")'); assert.equal(g.ev('G.stage.uni.filter(u => u.k === "pair").length'), 1, 'один раз');
  for (const ch of [2, 3, 4]) assert.equal(g.ev(`G.stage.chap = ${ch}, G.stage.shopItems().every(i => /^(sl:.|stop|go|forget)$/.test(i.k))`), true, `глава ${ch}`);
});

test('«Охота за пищей»: норма RV_HUNT_NEED — ниже ни ✦, ни очков, ни шага (урок 336)', () => {
  const g = toRna();
  const end = s => g.ev(`(() => { const S = G.stage; Exam.fails.s.clear(); S.exRes = {}; S.chap = 1.5; const k0 = S.kn, p0 = G.score; S.exRun = { k: 'hunt', ch: 1.5, t: 0, s: ${s}, n: 5, c: 0, best: 2, at: 0, cd: 0, m: 0 }; Exam.end(S, S.exSpec('hunt')); return [S.kn - k0, G.score - p0, Exam.lost(S, 'hunt'), S.exRes.hunt]; })()`);
  const need = g.ev('RV_HUNT_NEED'); assert.equal(g.ev('RV_CH[1.5].need'), need, 'цель — на плашке вызова');
  assert.deepEqual([...end(need - 1)], [0, 0, true, need - 1]);
  const ok = end(need); assert.ok(ok[0] > 0 && ok[1] > 0 && !ok[2]);
  assert.equal(g.ev('G.stage.steps0().find(s => s.wait && s.ch === 1.5).ex'), 'hunt');
});

test('бульон «Органики»: густой держит в луже и в кадре больше букв, чем жидкий, меньше нормы — жиже обычного, и доли букв свои (урок 336, ревью neon 29.12)', () => {
  const g = toRna();
  const soup = nt => { const g = loadGame({ seed: 3 });
    g.ev('G.started = true; for (let i = 0; i < 7; i++) { advance(); G.trans = 99; }');
    g.ev(`(() => { const S = G.stage; S.enter({ frozen: { nt: ${JSON.stringify(nt)}, cr: { A: 1, U: 1, G: 1, C: 1 }, b: {}, s: 0 } }); S.tickChapter = () => {}; S.teach = () => {}; S.pick('G'); for (let i = 0; i < 60 * 180; i++) S.supply(1 / 60); })()`);
    return JSON.parse(g.ev('JSON.stringify({ k: G.stage.soup, n: G.stage.c.filter(c => c.k === "frag").length, msg: G.stage.startMsg, mix: G.stage.mix })')); };
  const poor = soup({ A: 5, U: 5, G: 4, C: 4 }), mid = soup({ A: 11, U: 11, G: 11, C: 11 }), rich = soup({ A: 40, U: 40, G: 20, C: 20 });
  assert.equal(poor.k, g.ev('RV_SOUP_K[0]'), 'снизу есть предел: ниже него уровень не труднее, а дольше'); assert.ok(poor.k < 1 && 1 < mid.k && mid.k < rich.k, 'сделанное меняет густоту в обе стороны');
  const avg = soup({ A: 10, U: 10, G: 10, C: 10 }); assert.equal(avg.k, 1, 'норма — RV_SOUP ровных букв'); assert.equal(g.ev('RV_SOUP'), 40);
  assert.ok(poor.n < mid.n && rich.n >= poor.n * (rich.k - .1), `приток за три минуты разницу не стёр: ${poor.n}, ${mid.n}, ${rich.n}`);
  assert.match(poor.msg, /жидкий/); assert.match(rich.msg, /густой.*Много A и U, мало G и C/); assert.equal(mid.msg, 'Всех букв поровну.');
  assert.ok(rich.mix[0] > rich.mix[2] * 1.5, 'чего в бульоне больше, то и приплывает чаще');
});

test('сытость: тает, длинная нить тратит больше; буква стоит RV_GROW, голодной нити не пришивается; пища даёт сытость и ✦', () => {
  const g = toRna();
  g.ev('G.stage.items = []; G.stage.me.fed = .5; G.stage.body(10)');
  const f1 = g.ev('G.stage.me.fed');
  assert.ok(Math.abs(f1 - (.5 - 10 * g.ev('RV_HUNGER + RV_HUNGER_L'))) < 1e-9, `одна буква: ${f1}`);
  g.ev(`(() => { const S = G.stage, m = S.me; m.fed = RV_GROW * .9; S.want = ['A']; const [rx, ry] = S.ringAt(m, 0); const f = ${frag('A', 'rx', 'ry')}; f.age = 1; S.growEnds(m); })()`);
  assert.equal(g.ev('G.stage.me.s.length'), 1, 'мало сытости: буква не пришилась');
  assert.match(g.ev(`G.stage.verdict(G.stage.me, 0, G.stage.c.find(c => c.k === 'frag'))[0]`), /мало сытости/);
  g.ev('G.stage.me.fed = .5; G.stage.growEnds(G.stage.me)');
  assert.equal(g.ev('G.stage.me.s.length'), 2);
  assert.ok(Math.abs(g.ev('G.stage.me.fed') - (.5 - g.ev('RV_GROW'))) < 1e-9, 'буква стоит RV_GROW');
  const kn = g.ev('G.stage.kn');
  g.ev('(() => { const S = G.stage, m = S.me; m.fed = .1; S.mkI("food", m.p[1][0], m.p[1][1]).age = 1; S.body(1 / 60); })()');
  assert.ok(g.ev('G.stage.me.fed') > .1 + g.ev('RV_EAT') - .01, 'пища любой буквой');
  assert.equal(g.ev('G.stage.kn'), kn + 1);
  assert.equal(g.ev('G.stage.st.eat'), 1);
});

test('место под букву: лавка после первой пищи, ✦ за место, пришивается только купленная буква; место одно, пока буква не пришита; буква места идёт в кольцо, а не в гнездо', () => {
  const g = toRna();
  assert.equal(g.ev('G.stage.shopItems().filter(i => i.k.startsWith("sl:")).length'), 0, 'до первой пищи мест в лавке нет');
  g.ev('(() => { const S = G.stage; S.st.eat = 1; S.kn = 10; S.me.fed = 1; })()');
  assert.equal(g.ev('G.stage.shopItems().slice(0, 4).map(r => r.k).join()'), 'sl:A,sl:U,sl:G,sl:C');
  assert.equal(g.ev('G.stage.buyCost()'), g.ev('RV_BUY'));
  // без места буква не пришивается
  g.ev(`(() => { const S = G.stage, m = S.me, [rx, ry] = S.ringAt(m, 0); const f = ${frag('A', 'rx', 'ry')}; f.age = 1; S.growEnds(m); })()`);
  assert.equal(g.ev('G.stage.me.s.length'), 1);
  assert.match(g.ev(`G.stage.verdict(G.stage.me, 0, G.stage.c.find(c => c.k === 'frag'))[0]`), /нет места/);
  // место под U: A не встаёт, U встаёт
  g.ev('G.stage.buy(1)');
  assert.equal(g.ev('G.stage.want.join()'), 'U');
  assert.equal(g.ev('G.stage.bal()'), 10 - g.ev('RV_BUY'));
  g.ev('G.stage.growEnds(G.stage.me)');
  assert.equal(g.ev('G.stage.me.s.length'), 1, 'место ждёт U');
  g.ev(`(() => { const S = G.stage, m = S.me; for (const f of S.c.filter(f => f.k === 'frag')) f.dead = true; const [rx, ry] = S.ringAt(m, 0); const f = ${frag('U', 'rx', 'ry')}; f.age = 1; S.growEnds(m); })()`);
  assert.equal(g.ev('G.stage.me.s.join("")'), 'UG');
  assert.equal(g.ev('G.stage.want.length'), 0, 'место занято');
  // место одно: следующее не купить, пока буква не пришита; цена растёт с длиной
  assert.equal(g.ev('G.stage.buyCost()'), g.ev('RV_BUY + Math.floor(RV_BUY_L)'));
  g.ev('(() => { const S = G.stage; S.kn = 100; for (let i = 0; i < 5; i++) S.buy(2); })()');
  assert.equal(g.ev('G.stage.want.join()'), 'G');
  assert.equal(g.ev('G.stage.shopItems().filter(i => i.k.startsWith("sl:")).length'), 0, 'место уже куплено');
  assert.equal(g.ev('G.stage.st.buy'), 2);
  // осколок из двух букв в одно место не встаёт
  assert.match(g.ev(`G.stage.verdict(G.stage.me, 0, ${frag('GA', 70, 70)})[0]`), /место одно/);
  // вид: буква, под которую куплено место, идёт в кольцо, а не в гнездо
  g.ev(`(() => { const S = G.stage, m = S.me; S.chap = 2; m.s = [...'GACAU']; m.kr = m.s.map(() => false); m.md = m.s.map(() => null); m.p = m.s.map((_, i) => [-i * RV_D, 0]); S.rope(m); m.pr = S.props(m); S.found(); Spot.clear(); S.want = ['C']; })()`);
  assert.equal(g.ev(`G.stage.forSlot(G.stage.me, ${frag('C', 50, 50)})`), false);
  assert.equal(g.ev(`G.stage.forSlot(G.stage.me, ${frag('U', 60, 60)})`), true);
});

test('потомок: нить от RV_TPL букв покупает место, только когда её семья дала потомка — копия разошлась в тепле', () => {
  const g = toRna();
  g.ev(`(() => { const S = G.stage, m = S.me; S.chap = 2; S.st.eat = 1; S.kn = 100; m.fed = 1; m.s = [...'GACA'].slice(0, g_TPL - 1); m.kr = m.s.map(() => false); m.md = m.s.map(() => null); m.p = m.s.map((_, i) => [-i * RV_D, 0]); S.rope(m); m.pr = S.props(m); })()`.replace('g_TPL', g.ev('RV_TPL')));
  assert.equal(g.ev('G.stage.needKid()'), false, 'короче RV_TPL растёт без потомка');
  assert.equal(g.ev('G.stage.shopItems().filter(i => i.k.startsWith("sl:")).length'), 4);
  g.ev(`(() => { const S = G.stage, m = S.me; m.s.push('U'); m.kr.push(false); m.md.push(null); m.p.push([-m.s.length * RV_D, 0]); S.rope(m); m.pr = S.props(m); })()`);
  assert.equal(g.ev('G.stage.needKid()'), true);
  assert.equal(g.ev('G.stage.shopItems().filter(i => i.k.startsWith("sl:")).length'), 0, 'без потомка места нет');
  assert.match(g.ev(`G.stage.wantMsg(${frag("A", 70, 70)})`), /нужен потомок/);
  // вид, копия собрана, тепло — разошлись: потомок есть
  g.ev(`(() => { const S = G.stage, m = S.me; S.found(); Spot.clear(); m.cp = m.s.map(l => PAIR[l]); m.cpk = m.s.map(() => false); m.c3 = m.s.slice(); m.c3k = m.s.map(() => false); S.splitOne(m); Spot.clear(); })()`);
  assert.equal(g.ev('G.stage.c.filter(c => c.k === "kin").length'), 1);
  assert.equal(g.ev('G.stage.needKid()'), false);
  assert.equal(g.ev('G.stage.shopItems().filter(i => i.k.startsWith("sl:")).length'), 4, 'место снова в лавке');
  // пришил букву — нить другая, снова нужен потомок; копия этой нити, разойдясь, тоже доказывает
  g.ev(`(() => { const S = G.stage, m = S.me; S.buy(0); const [rx, ry] = S.ringAt(m, 1); const f = ${frag('A', 'rx', 'ry')}; f.age = 1; S.growEnds(m); })()`);
  assert.equal(g.ev('G.stage.me.s.length'), g.ev('RV_TPL + 1'));
  assert.equal(g.ev('G.stage.needKid()'), true);
  g.ev(`(() => { const S = G.stage, m = S.me; S.found(); Spot.clear(); const k = S.mkC('kin', m.s.map(l => PAIR[l]), m.s.map(() => false), 30, 30, 0); k.cp = m.s.slice(); k.cpk = m.s.map(() => false); k.c3 = k.s.slice(); k.c3k = k.s.map(() => false); S.splitOne(k); Spot.clear(); })()`);
  assert.equal(g.ev('G.stage.needKid()'), false, 'копия копии — тоже потомок семьи');
});

test('рывок на перезарядке: надпись «перезаряжается» уходит, когда рывок готов, и при новом нажатии показывается снова', () => {
  const g = toRna();
  g.ev('(() => { const S = G.stage; S.dcd = 1.2; S.startDash(); })()');
  assert.equal(g.ev('G.stage.capts.filter(q => q.txt.startsWith("рывок перезаряжается")).length'), 1);
  g.ev('(() => { const S = G.stage; for (let i = 0; i < 80; i++) { S.dcd = Math.max(0, S.dcd - 1 / 60); S.tickCaps(1 / 60); } })()');
  assert.equal(g.ev('G.stage.dcd'), 0);
  assert.equal(g.ev('G.stage.capts.filter(q => q.txt.startsWith("рывок перезаряжается")).length'), 0, 'рывок готов — надписи нет');
  g.ev('(() => { const S = G.stage; S.dcd = 1.2; S.startDash(); })()');
  assert.equal(g.ev('G.stage.capts.filter(q => q.txt.startsWith("рывок перезаряжается")).length'), 1, 'снова нажал на перезарядке — снова видна');
});

test('рывок от букв: A — дальше и чаще, G — короче и реже; длинная нить перезаряжается дольше (урок 303)', () => {
  const g = toRna();
  const set = (/** @type {string} */ s) => g.ev(`(() => { const S = G.stage, m = S.me; m.s = [...'${s}']; m.kr = m.s.map(() => false); m.md = m.s.map(() => null); m.p = m.s.map((_, i) => [P.x - i * RV_D, P.y]); S.rope(m); m.pr = S.props(m); S.dcd = 0; return [S.dashV(1), m.pr.dcd]; })()`);
  const [vA, cA] = set('AAA'), [vG, cG] = set('GGG'), [vA6, cA6] = set('AAAAAA');
  assert.ok(vA > vG * 1.3 && cA * 1.5 < cG, `A: ${vA.toFixed(1)} за ${cA.toFixed(1)} с, G: ${vG.toFixed(1)} за ${cG.toFixed(1)} с`);
  assert.ok(vA6 < vA && cA6 > cA, 'длинная тяжелее: рывок слабее, перезарядка дольше');
  // бросок как у игрока: зажал мимо нити и отпустил — перезарядка той, что сейчас
  set('GGG');
  g.ev('(() => { const S = G.stage; mouse.has = true; mouse.idle = false; S.ch = { t: RV_CHG }; mouse.down = false; S.tickHand(1 / 60); })()');
  assert.equal(g.ev('G.stage.dcd'), cG);
  assert.equal(g.ev('G.stage.dcd0'), cG, 'дуга перезарядки меряет от своей полной');
  assert.match(g.ev(`(() => { const S = G.stage; S.st.eat = 1; return S.shopItems().find(r => r.k === "sl:A").about; })()`), /рывок дальше/);
});

test('гнездо: буква встаёт в ближнее подходящее гнездо, а не отскакивает от соседнего чужого', () => {
  const g = toRna();
  g.ev(`(() => { const S = G.stage, m = S.me; S.chap = 2; m.s = [...'GCGCG']; m.kr = m.s.map(() => false); m.md = m.s.map(() => null); m.p = m.s.map((_, i) => [-i * RV_D, 0]); S.rope(m); m.pr = S.props(m); S.found(); Spot.clear(); })()`);
  // буква C между гнёздами 1 (ждёт G) и 2 (ждёт C), чуть ближе к гнезду 1
  g.ev(`(() => { const S = G.stage, m = S.me, a = S.slot(m, 1), b = S.slot(m, 2); const x = a[0] + (b[0] - a[0]) * .4, y = a[1] + (b[1] - a[1]) * .4; const f = ${frag('C', 'x', 'y')}; f.age = 1; S.catchSlots(m); })()`);
  assert.equal(g.ev('G.stage.me.cp.map(x => x || ".").join("")'), '..C..');
  assert.equal(g.ev('G.stage.st.bad'), 0);
});

test('копия в тепле: достроена и отделяется — потомок плывёт сам, пара — в пищу, буквы не высыпаются к гнёздам (урок 307)', () => {
  const g = toRna();
  g.ev(`(() => { const S = G.stage, m = S.me; S.chap = 2; m.s = [...'GACU']; m.kr = m.s.map(() => false); m.md = m.s.map(() => null); m.p = m.s.map((_, i) => [-i * RV_D, 0]); S.rope(m); m.pr = S.props(m); S.found(); Spot.clear();
    S.chap = 3; m.cp = [...'CUGA']; m.cpk = m.s.map(() => false); m.c3 = ['G', 'A', 'C', null]; m.c3k = m.s.map(() => false); m.cph = 7;
    const sl = S.slot(m, 3, 3); const f = ${frag('U', 'sl[0]', 'sl[1]')}; f.age = 1; S.catchSlots(m); globalThis.ful = S.full(m); S.splitOne(m); })()`); // splitOne зовёт тепло
  assert.equal(g.ev('ful'), true, 'копия достроена'); assert.equal(g.ev('G.stage.me.cp'), null, 'гнёзда пустые');
  assert.equal(g.ev('G.stage.c.filter(c => c.k === "frag" && !c.dead).length'), 0, 'свободных букв у гнёзд нет');
  assert.equal(g.ev('G.stage.c.filter(c => c.k === "kin" && !c.dead).map(c => c.s.join("")).join()'), 'GACU', 'копия отделилась: потомок, такой же, как ты');
  assert.equal(g.ev('G.stage.melts.length'), 1, 'пара растворяется в пищу');
  assert.equal(g.ev('G.stage.st.split'), 1);
});

test('тело червя: на ходу по телу бежит волна размахом до RV_WORM_A, звенья держат шаг; встал — волна гаснет (урок 305)', () => {
  const g = toRna();
  const r = g.ev(`(() => { const S = G.stage, c = S.mkC('wild', [...'ACGUACGU'], Array(8).fill(false), 0, 0, 0); c.p = c.s.map((_, i) => [-i * RV_D, 0]); c.vx = RV_V; c.vy = 0;
    let lat = 0, dmin = 9, dmax = 0;
    for (let f = 0; f < 240; f++) { c.p[0][0] += c.vx / 60; S.worm(c, 1 / 60); if (f > 90) for (let i = 1; i < 8; i++) { lat = Math.max(lat, Math.abs(c.p[i][1])); const sp = (/** @type {number} */ j) => [c.p[j][0] - (c.p[j][2] || 0), c.p[j][1] - (c.p[j][3] || 0)], u = sp(i), w = sp(i - 1), d = Math.hypot(u[0] - w[0], u[1] - w[1]); dmin = Math.min(dmin, d); dmax = Math.max(dmax, d); } }
    c.vx = 0; for (let f = 0; f < 240; f++) S.worm(c, 1 / 60);
    return [lat, dmin, dmax, c.wa, Math.max(...c.p.map(q => Math.abs(q[2] || 0) + Math.abs(q[3] || 0)))]; })()`);
  const [lat, dmin, dmax, wa, off] = r, A = g.ev('RV_WORM_A'), D = g.ev('RV_D'), Sx = g.ev('RV_WORM_S');
  assert.ok(lat > A * .5 && lat < A * 1.2, `волна: размах ${lat.toFixed(2)}`);
  assert.ok(dmin >= D * (1 - Sx) - 1e-9 && dmax <= D * (1 + Sx) + 1e-9, `хребет держит шаг: ${dmin.toFixed(2)}…${dmax.toFixed(2)}`);
  assert.ok(wa < .02 && off < .05, 'встал — волна погасла');
});

test('места под буквы: колец на концах нет, ищем букву к голове или хвосту; с памятью — у каждого конца своё (урок 306)', () => {
  const g = toRna();
  g.ev(`(() => { const S = G.stage, m = S.me; m.s = [...'GAC']; m.kr = m.s.map(() => false); m.md = m.s.map(() => null); m.p = m.s.map((_, i) => [-i * RV_D, 0]); S.rope(m); m.pr = S.props(m); S.want = ['A']; })()`);
  assert.equal(g.ev('G.stage.seekTxt()'), 'ищем A к голове или хвосту');
  g.ev('(() => { const S = G.stage; S.want = []; S.mem = { s: [..."UGACC"], a: 1 }; })()');
  assert.equal(g.ev('G.stage.seekTxt()'), 'ищем U к голове, C к хвосту');
  g.ev('(() => { const S = G.stage; S.mem = { s: [..."GACCU"], a: 0 }; })()');
  assert.equal(g.ev('G.stage.seekTxt()'), 'ищем C к хвосту');
  g.ev('(() => { const S = G.stage; S.mem = null; })()');
  assert.equal(g.ev('G.stage.seekTxt()'), '', 'ничего не ищем — нет и метки');
});

test('укус: рывок головой в чужую нить отламывает букву, в которую ударил; одна за рывок, своя семья не кусается (урок 310)', () => {
  const g = toRna();
  g.ev(`(() => { const S = G.stage, m = S.me; m.s = [...'GA']; m.kr = [false, false]; m.md = [null, null]; m.p = [[P.x, P.y], [P.x - RV_D, P.y]]; S.rope(m); m.pr = S.props(m);
    const w = S.mkC('wild', [...'CUAG'], [false, false, false, false], P.x + 5, P.y - 1.5 * RV_D, 0); w.p = [0, 1, 2, 3].map(i => [P.x + 5, P.y + (i - 1) * RV_D]); w.vx = w.vy = 0; S.wRef = w; })()`);
  // прицел: пунктир пишет, что отломится
  g.ev('(() => { const S = G.stage; mouse.has = true; mouse.idle = false; const [sx, sy] = W2S(P.x + 5, P.y); mouse.x = sx; mouse.y = sy; S.ch = { t: RV_CHG }; mouse.down = true; })()');
  assert.equal(g.ev('(() => { const A = G.stage.aim(); return A && A.j && A.j[0]; })()'), 'отломишь U');
  g.ev('(() => { const S = G.stage; mouse.down = false; for (let i = 0; i < 30; i++) { S.tickHand(1 / 60); S.moveMe(1 / 60); P.dashT = Math.max(0, P.dashT - 1 / 60); } })()');
  assert.equal(g.ev('G.stage.st.nip'), 1, 'один укус за рывок');
  assert.equal(g.ev('G.stage.wRef.dead'), true);
  assert.equal(g.ev('G.stage.c.filter(c => !c.dead && c.k === "frag" && c.s.join("") === "U").length'), 1, 'U свободна');
  assert.equal(g.ev('G.stage.c.filter(c => !c.dead && c.s.join("") === "AG").length'), 1, 'остаток нити — кусок AG');
  assert.equal(g.ev('G.stage.me.s.join("")'), 'GA', 'твоя нить цела');
  // своя семья не кусается
  assert.equal(g.ev(`(() => { const S = G.stage, k = S.mkC('kin', [...'GACU'], [false, false, false, false], P.x, P.y, 0); return S.biteAt(P.x, P.y) === null || S.biteAt(P.x, P.y).c !== k; })()`), true);
});

test('обычные нити: начинают с 2 букв, растут не чаще раза в RV_WGCD с и не длиннее RV_WMAX своей главы', () => {
  const g = toRna(3, false);
  assert.ok(g.ev('G.stage.c.filter(c => c.k === "wild").every(c => c.s.length === 2 && c.gcd > 0)'));
  g.ev('Spot.clear(); G.stage.pick("C"); Spot.clear()');
  assert.equal(g.ev('G.stage.wmax()'), g.ev('RV_WMAX[0]'));
  g.ev(`(() => { const S = G.stage; S.c = S.c.filter(c => c.k === 'me'); const w = S.mkC('wild', ['G'], [false], 40, 40, 0); w.fed = 1; S.st.wildGrow = 0;
    const put = () => { const [rx, ry] = S.ringAt(w, 0); const f = ${frag('A', 'rx', 'ry')}; f.age = 1; };
    put(); S.growEnds(w); put(); S.growEnds(w); })()`);
  assert.equal(g.ev('G.stage.st.wildGrow'), 1, 'после роста — перерыв');
  assert.equal(g.ev('G.stage.c.find(c => c.k === "wild").gcd'), g.ev('RV_WGCD'));
  g.ev('G.stage.chap = 3');
  assert.equal(g.ev('G.stage.wmax()'), g.ev('RV_WMAX[2]'));
});

test('развитие буквы: элемент цепляется к ближней букве без развития и стоит сытости; метил — броня, сера — крепче звенья', () => {
  const g = toRna();
  g.ev(`(() => { const S = G.stage, m = S.me; S.items = []; m.s = [...'GACAU']; m.kr = m.s.map(() => false); m.md = m.s.map(() => null); m.p = m.s.map((_, i) => [-i * RV_D, 0]); S.rope(m); m.pr = S.props(m); m.hp = m.pr.hp; m.fed = .5; })()`);
  const hp0 = g.ev('G.stage.me.pr.hp');
  g.ev('(() => { const S = G.stage, m = S.me; S.mkI("el", m.p[2][0], m.p[2][1] + .5, "me").age = 1; S.body(1 / 60); })()');
  assert.equal(g.ev('G.stage.me.md[2] && G.stage.me.md[2].k'), 'me');
  assert.equal(g.ev('G.stage.me.pr.arm'), g.ev('RV_ARM + RV_NT.C.arm'), 'метил и буква C');
  assert.ok(Math.abs(g.ev('G.stage.me.fed') - (.5 - g.ev('RV_EL_COST')) + g.ev('(RV_HUNGER + 5 * RV_HUNGER_L) / 60')) < 1e-6);
  g.ev('(() => { const S = G.stage, m = S.me; S.mkI("el", m.p[2][0], m.p[2][1] + .5, "s").age = 1; S.body(1 / 60); })()');
  assert.equal(g.ev('G.stage.me.md.filter(Boolean).length'), 2, 'вторая — к соседней букве');
  assert.ok(g.ev('G.stage.me.pr.hp') > hp0, 'сера крепит звенья');
  g.ev('(() => { const S = G.stage, m = S.me; m.fed = .05; S.mkI("el", m.p[0][0], m.p[0][1] + .5, "mg").age = 1; S.body(1 / 60); })()');
  assert.equal(g.ev('G.stage.me.md.filter(Boolean).length'), 2, 'голодной — не цепляется');
  assert.equal(g.ev('G.stage.items.filter(it => !it.dead).length'), 1);
});

test('деление: закреплённое развитие у копии всегда, незакреплённое закрепляется с шансом RV_INH', () => {
  const g = toRna();
  g.ev(`(() => { const S = G.stage, m = S.me; S.chap = 2; m.s = [...'GACAU']; m.kr = m.s.map(() => false); m.md = m.s.map(() => null); m.md[1] = { k: 'en', fx: false }; m.p = m.s.map((_, i) => [-i * RV_D, 0]); S.rope(m); m.pr = S.props(m); S.found(); Spot.clear();
    m.cp = m.s.map(l => PAIR[l]); m.cpk = m.s.map(() => false); m.c3 = m.s.slice(); m.c3k = m.s.map(() => false); const r = Math.random; Math.random = () => .99; S.splitOne(m); Math.random = r; })()`);
  assert.equal(g.ev('G.stage.c.find(c => c.k === "kin").md.filter(Boolean).length'), 0, 'не закрепилось — копия без развития');
  g.ev(`(() => { const S = G.stage, m = S.me; m.cp = m.s.map(l => PAIR[l]); m.cpk = m.s.map(() => false); m.c3 = m.s.slice(); m.c3k = m.s.map(() => false); const r = Math.random; Math.random = () => 1e-9; /* не 0: randn ждёт не ноль */ S.splitOne(m); Math.random = r; Spot.clear(); })()`);
  assert.equal(g.ev('G.stage.me.md[1].fx'), true);
  assert.equal(g.ev('G.stage.c.filter(c => c.k === "kin").at(-1).md[1].k'), 'en', 'закрепилось — копия с ферментом');
  assert.equal(g.ev('G.stage.st.inh'), 1);
});

test('фермент растворяет нить короче в пищу; растворили — ты продолжаешься в копии вида, без копий — видом без последней буквы и без развития', () => {
  const g = toRna();
  g.ev(`(() => { const S = G.stage, m = S.me; S.items = []; S.chap = 2; m.s = [...'GACAU']; m.kr = m.s.map(() => false); m.md = m.s.map(() => null); m.md[0] = { k: 'me', fx: false }; m.p = m.s.map((_, i) => [-i * RV_D, 0]); S.rope(m); m.pr = S.props(m); m.hp = m.pr.hp; S.found(); Spot.clear();
    const w = S.mkC('wild', [...'GGCCGG'], [...'GGCCGG'].map(() => false), 0, .5, 0); w.md[0] = { k: 'en', fx: false }; w.pr = S.props(w); w.fed = .9; S.tryDis(w); })()`);
  const hp = g.ev('G.stage.me.hp'), max = g.ev('G.stage.me.pr.hp');
  assert.ok(Math.abs(max - hp - g.ev('RV_DIS * (1 - G.stage.me.pr.arm)')) < 1e-9, `фермент с бронёй (метил и C): ${max - hp}`);
  assert.ok(g.ev('G.stage.me.pr.arm') > g.ev('RV_ARM'), 'буква C добавляет броню');
  // без копий: растворили — буквы стали пищей, ты — вид без последней буквы, без развития, в другом месте
  g.ev('(() => { const S = G.stage, w = S.c.find(c => c.k === "wild"); S.me.hp = .1; w.bcd = 0; S.tryDis(w); Spot.clear(); })()');
  assert.equal(g.ev('G.stage.items.filter(it => it.k === "food" && !it.dead).length'), 5, 'пять букв — пять шариков пищи');
  assert.equal(g.ev('G.stage.me.s.join("")'), 'GACA');
  assert.equal(g.ev('G.stage.me.md.filter(Boolean).length'), 0);
  assert.equal(g.ev('G.stage.st.death'), 1);
  assert.equal(g.ev('G.stage.gate()'), false, 'не вид: гнёзда закрыты');
  // свободная буква: сытая нить с ферментом её не трогает, голодная растворяет в пищу
  g.ev(`(() => { const S = G.stage, w = S.c.find(c => c.k === 'wild' && !c.dead && c.pr.en); S.items = []; w.bcd = 0; const f = ${frag('A', 'w.p[0][0] + .3', 'w.p[0][1]')}; f.age = 1; S.fRef = f; S.tryDis(w); })()`);
  assert.equal(g.ev('G.stage.fRef.dead'), false, 'сытая — буквы не растворяет');
  g.ev('(() => { const S = G.stage, w = S.c.find(c => c.k === "wild" && !c.dead && c.pr.en); w.fed = .3; w.bcd = 0; S.tryDis(w); })()');
  assert.equal(g.ev('G.stage.fRef.dead'), true, 'голодная растворила букву');
  assert.equal(g.ev('G.stage.items.filter(it => it.k === "food" && !it.dead).length'), 1);
  // с копией: продолжаешься в ней
  g.ev(`(() => { const S = G.stage; const k = S.mkC('kin', [...'AUGUC'], [...'AUGUC'].map(() => false), 30, 30, 0); k.sp = S.spCur; S.die(S.me, 'голод'); Spot.clear(); })()`);
  assert.equal(g.ev('G.stage.me.s.join("")'), 'AUGUC');
  assert.equal(g.ev('G.stage.st.death'), 2);
  assert.equal(g.ev('G.stage.c.filter(c => c.k === "kin").length'), 0);
});

test('буквы различаются: G прочнее и тяжелее, A быстрее, U дешевле и хрупче, C — броня; цена буквы в сытости — по букве', () => {
  const g = toRna();
  const one = l => g.ev(`(() => { const S = G.stage, c = S.mkC('frag', ['${l}'], [false], 50, 50, 0); return [c.pr.hp, c.pr.sp, c.pr.arm, S.growCost(['${l}'])]; })()`);
  const [A, U, Gg, C] = ['A', 'U', 'G', 'C'].map(one);
  assert.ok(Gg[0] > C[0] && C[0] > A[0] && A[0] > U[0], `прочность: ${[Gg[0], C[0], A[0], U[0]]}`);
  assert.ok(A[1] > U[1] && U[1] > C[1] && C[1] > Gg[1], `скорость: ${[A[1], U[1], C[1], Gg[1]]}`);
  assert.ok(U[3] < A[3] && A[3] < Gg[3], 'U дешевле, G дороже');
  assert.ok(C[2] > 0 && A[2] === 0, 'C — броня');
  assert.match(g.ev('(() => { const S = G.stage; S.st.eat = 1; return S.shopItems().find(r => r.k === "sl:G").about; })()'), /крепкая/, 'свойства буквы — в кнопке места');
});

test('фермент — цена силы: нить с ферментом голоднее в RV_EN_HUNGER раз, буквы ей на 10 % дороже (урок 304)', () => {
  const g = toRna();
  const burn = (/** @type {boolean} */ en) => g.ev(`(() => { const S = G.stage, m = S.me; m.md = m.s.map((_, i) => ${en} && i === 0 ? { k: 'en', fx: false } : null); m.pr = S.props(m); m.fed = .8; m.bcd = 99; S.items = []; for (let i = 0; i < 120; i++) S.body(1 / 60); return [.8 - m.fed, S.growCost(['A'])]; })()`);
  const [h0, g0] = burn(false), [h1, g1] = burn(true);
  assert.ok(Math.abs(h1 / h0 - g.ev('RV_EN_HUNGER')) < .05, `голод ${h0.toFixed(4)} → ${h1.toFixed(4)}`);
  assert.ok(Math.abs(g1 / g0 - 1.1) < 1e-9, 'буква на 10 % дороже');
  assert.match(g.ev('(() => { G.stage.st.eat = 1; return G.stage.shopItems().find(r => r.k === "sl:A").about; })()'), new RegExp(`${Math.round(g1 * 100)} %`), 'в лавке — цена с ферментом');
});

test('голод: сытость на нуле — прочность тает, на нуле нить гибнет', () => {
  const g = toRna();
  g.ev('(() => { const S = G.stage; S.items = []; S.me.fed = 0; S.me.hp = .2; S.body(1); Spot.clear(); })()');
  assert.equal(g.ev('G.stage.st.death'), 1);
  assert.equal(g.ev('G.stage.me.s.length'), 1, 'одна буква — снова одна буква');
  assert.equal(g.ev('G.stage.me.fed'), g.ev('RV_FED0'));
});

test('память тела: лопнула — нить помнит целое и тянет потерянную букву; пришита у своего конца — тело восстановлено, вид снова открыт', () => {
  const g = toRna();
  g.ev(`(() => { const S = G.stage, m = S.me; S.chap = 3; m.s = [...'GACAU']; m.kr = m.s.map(() => false); m.md = m.s.map(() => null); m.p = m.s.map((_, i) => [-i * RV_D, 0]); S.rope(m); m.pr = S.props(m); S.found(); Spot.clear(); S.proven.add(rvKey(m.s)); S.st.eat = 1; })()`);
  // лопнула между C и A: ты — бо́льший кусок GAC
  g.ev(`(() => { const S = G.stage, m = S.me; S.pieces(m, [[0, 3], [3, 5]], .5); S.remember([...'GACAU'], S.me.from || 0); Spot.clear(); })()`);
  assert.equal(g.ev('G.stage.me.s.join("")'), 'GAC');
  assert.equal(g.ev('G.stage.mem.s.join("")'), 'GACAU');
  assert.equal(g.ev('G.stage.memAt(1).join("")'), 'AU', 'хвост помнит A, потом U');
  assert.equal(g.ev('G.stage.memAt(0).length'), 0, 'голова цела');
  assert.equal(g.ev('G.stage.shopItems().map(i => i.k).join()'), 'forget', 'в лавке — «Отринуть память», мест нет');
  // чужая буква к хвосту не встаёт, помнимая — встаёт без покупки
  g.ev(`(() => { const S = G.stage, m = S.me; m.fed = 1; for (const f of S.c.filter(f => f.k === 'frag')) f.dead = true; const [rx, ry] = S.ringAt(m, 1); const f = ${frag('G', 'rx', 'ry')}; f.age = 1; S.growEnds(m); })()`);
  assert.equal(g.ev('G.stage.me.s.join("")'), 'GAC', 'G не помнит');
  g.ev(`(() => { const S = G.stage, m = S.me; for (const f of S.c.filter(f => f.k === 'frag')) f.dead = true; const [rx, ry] = S.ringAt(m, 1); const f = ${frag('A', 'rx', 'ry')}; f.age = 1; S.growEnds(m); })()`);
  assert.equal(g.ev('G.stage.me.s.join("")'), 'GACA');
  assert.equal(g.ev('G.stage.memN()'), 1);
  // разворот: память разворачивается вместе с нитью
  g.ev('G.stage.turn()');
  assert.equal(g.ev('G.stage.memAt(0).join("") + "|" + G.stage.memAt(1).join("")'), 'U|', 'после разворота U ждёт у головы');
  // буква памяти тянется к кольцу
  g.ev(`(() => { const S = G.stage, m = S.me, r = S.ringAt(m, 0); const f = ${frag('U', 'r[0] + 5', 'r[1]')}; f.age = 1; f.nog = 0; globalThis.__f = f; })()`);
  g.ev('(() => { for (let i = 0; i < 30; i++) G.stage.memPull(1 / 60); })()');
  assert.ok(g.ev('__f.vx') < 0, 'нить тянет U к себе');
  g.ev(`(() => { const S = G.stage, m = S.me; __f.dead = true; const [rx, ry] = S.ringAt(m, 0); const f = ${frag('U', 'rx', 'ry')}; f.age = 1; S.growEnds(m); })()`);
  assert.equal(g.ev('G.stage.mem'), null, 'тело целое — память гаснет');
  assert.equal(g.ev('G.stage.st.mem'), 1);
  assert.equal(g.ev('rvKey(G.stage.me.s) === G.stage.sp().key'), true, 'снова вид');
  assert.equal(g.ev('G.stage.gate()'), true, 'гнёзда открыты');
});

test('память тела: нить лопнула в тепле — помнит целое; распалась кривая буква — тоже', () => {
  const g = toRna();
  g.ev(`(() => { const S = G.stage, m = S.me; S.chap = 3; m.s = [...'GACAU']; m.kr = m.s.map(() => false); m.md = m.s.map(() => null); m.p = m.s.map((_, i) => [-i * RV_D, 0]); S.rope(m); m.pr = S.props(m); S.found(); Spot.clear(); S.pop(m); Spot.clear(); })()`);
  assert.equal(g.ev('G.stage.mem && G.stage.mem.s.join("")'), 'GACAU');
  assert.equal(g.ev('G.stage.memN() + G.stage.me.s.length'), 5);
  g.ev(`(() => { const S = G.stage; S.forget(); const m = S.me; m.s = [...'GACAU']; m.kr = [false, false, true, false, false]; m.md = m.s.map(() => null); m.p = m.s.map((_, i) => [-i * RV_D, 0]); S.rope(m); m.pr = S.props(m); S.decay(m, 2); Spot.clear(); })()`);
  assert.equal(g.ev('G.stage.mem && G.stage.mem.s.join("")'), 'GACAU');
  assert.equal(g.ev('G.stage.me.s.length'), 2);
});

test('память тела: «Отринуть память» — растёшь нынешним куском; отсечь — память гаснет; гибель без копий — нить помнит последнюю букву вида', () => {
  const g = toRna();
  g.ev(`(() => { const S = G.stage, m = S.me; S.chap = 3; m.s = [...'GACAU']; m.kr = m.s.map(() => false); m.md = m.s.map(() => null); m.p = m.s.map((_, i) => [-i * RV_D, 0]); S.rope(m); m.pr = S.props(m); S.found(); Spot.clear(); S.st.eat = 1; S.kn = 99;
    S.pieces(m, [[0, 2], [2, 5]], .5); S.remember([...'GACAU'], S.me.from || 0); Spot.clear(); })()`);
  assert.equal(g.ev('G.stage.me.s.join("")'), 'CAU');
  assert.equal(g.ev('G.stage.memAt(0).join("")'), 'AG', 'голова помнит A, потом G');
  g.ev('G.stage.buy(G.stage.shopItems().findIndex(i => i.k === "forget"))');
  assert.equal(g.ev('G.stage.mem'), null);
  assert.equal(g.ev('G.stage.st.forget'), 1);
  assert.ok(g.ev('G.stage.shopItems().some(i => i.k.startsWith("sl:"))'), 'места под буквы снова в лавке');
  // отсечь — твой выбор: память гаснет
  g.ev(`(() => { const S = G.stage, m = S.me; m.s = [...'GACAU']; m.kr = m.s.map(() => false); m.md = m.s.map(() => null); m.p = m.s.map((_, i) => [-i * RV_D, 0]); S.rope(m); m.pr = S.props(m);
    S.pieces(m, [[0, 4], [4, 5]], .5); S.remember([...'GACAU'], S.me.from || 0); Spot.clear(); S.cut(2); Spot.clear(); })()`);
  assert.equal(g.ev('G.stage.mem'), null, 'отсёк сам — помнить нечего');
  // гибель без копий: нить вида без последней буквы помнит её
  g.ev(`(() => { const S = G.stage; for (const c of S.c) if (c.k === 'kin') c.dead = true; S.meDie('голод'); Spot.clear(); })()`);
  assert.equal(g.ev('G.stage.me.s.join("")'), 'GACA');
  assert.equal(g.ev('G.stage.memAt(1).join("")'), 'U');
});

test('деление на вид: пара сжимается в точку за RV_MELT с и там становится пищей; копия уже плывёт сама', () => {
  const g = toRna();
  g.ev(`(() => { const S = G.stage, m = S.me; S.chap = 2; m.s = [...'GACU']; m.kr = m.s.map(() => false); m.md = m.s.map(() => null); m.p = m.s.map((_, i) => [-i * RV_D, 0]); S.rope(m); m.pr = S.props(m); S.found(); Spot.clear();
    m.cp = m.s.map(l => PAIR[l]); m.cpk = m.s.map(() => false); m.c3 = m.s.slice(); m.c3k = m.s.map(() => false); S.items = []; S.splitOne(m); Spot.clear(); })()`);
  assert.equal(g.ev('G.stage.c.filter(c => c.k === "kin").length'), 1, 'копия отделилась сразу');
  assert.equal(g.ev('G.stage.melts.length'), 1, 'пара сжимается');
  assert.equal(g.ev('G.stage.items.filter(i => i.k === "food").length'), 0, 'пищи ещё нет');
  g.ev('(() => { for (let i = 0; i < Math.ceil(RV_MELT * 60) + 2; i++) G.stage.heat(1 / 60); })()');
  assert.equal(g.ev('G.stage.melts.length'), 0);
  assert.equal(g.ev('G.stage.items.filter(i => i.k === "food").length'), 2, 'шарик на две буквы');
  assert.ok(g.ev('(() => { const F = G.stage.items.filter(i => i.k === "food"); return Math.hypot(torD(F[0].x - F[1].x), torD(F[0].y - F[1].y)); })()') < 2.5, 'пища — в одной точке');
});

test('бросить копию: слои рассыпаются, гнёзда закрыты, концы растут; клик по своей нити — гнёзда снова открыты', () => {
  const g = toRna();
  g.ev(`(() => { const S = G.stage, m = S.me; S.chap = 2; m.s = [...'GACU']; m.kr = m.s.map(() => false); m.md = m.s.map(() => null); m.p = m.s.map((_, i) => [-i * RV_D, 0]); S.rope(m); m.pr = S.props(m); S.found(); Spot.clear(); S.st.eat = 1; S.kn = 99; S.proven.add(rvKey(m.s));
    m.cp = ['C', 'U', null, null]; m.cpk = m.s.map(() => false); })()`);
  assert.equal(g.ev('G.stage.grows(G.stage.me)'), false, 'слой начат — концы закрыты');
  assert.ok(g.ev('G.stage.shopItems().some(i => i.k === "stop")'));
  g.ev('G.stage.buy(G.stage.shopItems().findIndex(i => i.k === "stop"))');
  assert.equal(g.ev('G.stage.me.cp'), null);
  assert.equal(g.ev('G.stage.gate()'), false, 'гнёзда закрыты');
  assert.equal(g.ev('G.stage.grows(G.stage.me)'), true, 'концы открыты');
  assert.equal(g.ev('G.stage.c.filter(c => c.k === "frag" && !c.dead).length'), 2, 'буквы пары свободны');
  // буква для бывшего гнезда теперь идёт в кольцо: место под U, U у кольца — пришита
  g.ev(`(() => { const S = G.stage, m = S.me; for (const f of S.c.filter(f => f.k === 'frag')) f.dead = true; S.buy(S.shopItems().findIndex(i => i.k === 'sl:U')); m.fed = 1; const [rx, ry] = S.ringAt(m, 1); const f = ${frag('U', 'rx', 'ry')}; f.age = 1; S.growEnds(m); })()`);
  assert.equal(g.ev('G.stage.me.s.join("")'), 'GACUU');
  // отсечь лишнее и кликнуть по себе — тот же вид, гнёзда снова открыты
  g.ev(`(() => { const S = G.stage; S.cut(4); Spot.clear(); })()`);
  assert.equal(g.ev('G.stage.me.s.join("")'), 'GACU');
  assert.ok(g.ev('G.stage.shopItems().some(i => i.k === "go")'), '«Копировать снова» в лавке');
  g.ev('G.stage.found()');
  assert.equal(g.ev('G.stage.noCopy'), false);
  assert.equal(g.ev('G.stage.gate()'), true);
});

test('обучение коротко: стоп-кадров пять, тексты в две фразы, прочее — надпись без паузы (уроки 311, 321)', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../js/s5_rna.js', import.meta.url), 'utf8');
  const T = new Set([...src.matchAll(/(?:this\.spot|Spot\.show)\([^\n]{0,200}?, '([А-ЯЁ][^']+)', /g)].map(m => m[1]));
  assert.deepEqual([...T].sort(), ['Вид', 'Жиры', 'Рывок', 'Сытость', 'Фермент'].sort());
  const g = toRna(3, false);
  g.ev('Spot.clear(); Cine.clear(); G.stage.shown = true; G.stage.banner = 99; G.stage.pick("C"); Spot.clear()');
  // главы: две-три фразы
  assert.equal(g.ev('Object.keys(RV_CH).filter(k => RV_CH[k].k).join()'), '1.5', 'вызов один: «Охота за пищей» (урок 324)');
  for (const ch of [1, 1.5, 2, 3, 4]) assert.ok(g.ev(`RV_CH[${ch}].line.length`) < 260, `глава ${ch} длинная`);
  // пища рядом — надпись, мир идёт
  g.ev('(() => { const S = G.stage, m = S.me; S.chap = 1; S.sawT = -9; const it = S.mkI("food", m.p[0][0] + 4, m.p[0][1]); it.age = 1; S.teach(); })()');
  assert.ok(g.ev('G.stage.capts.some(c => c.txt.startsWith("пища"))'), 'надпись о пище');
  assert.equal(g.ev('Spot.on || Spot.q.length > 0'), false, 'без стоп-кадра');
  assert.equal(g.ev('G.stage.noted("food")'), true, 'один раз');
});

test('бот: уровень до конца — фиксация и итог игры (зерно 3)', () => {
  const g = loadGame({ seed: 3, lore: true });
  g.ev('Lore.off = true; G.started = true; for (let i = 0; i < 7; i++) { advance(); G.trans = 99; } Lore.off = false');
  g.ev(FRAME); g.ev(BOT);
  const r = JSON.parse(g.ev('JSON.stringify(__bot_rna(1500))'));
  assert.ok(r.ended, `не дошёл до конца: глава ${r.chap}, вызовы ${JSON.stringify(r.ex)}`);
  assert.deepEqual(Object.keys(r.ex), ['hunt']);
  assert.ok(r.species >= 2, 'два вида и больше');
  assert.ok(r.st.eat > 0 && r.st.el > 0, 'ел и развивал букву');
  assert.ok(r.fixed.some(f => f.endsWith('*')) && r.out >= 1, 'своя семья в «Протоклетках»: выживание или доминирование');
});

// ---------- ревью neon 29.12 ----------
/** нить игрока из букв s в покое; глава ch */
const strand = (s, ch) => `(() => { const S = G.stage, m = S.me; S.chap = ${ch}; m.s = [...'${s}']; m.kr = m.s.map(() => false); m.md = m.s.map(() => null); m.p = m.s.map((_, i) => [-i * RV_D, 0]); S.rope(m); m.pr = S.props(m); m.hp = m.pr.hp; m.fed = 1; })()`;

test('тепло главы 3 опасно: слабая одиночная нить на свету тепла лопается, крепкая, спаренная и та, что в поре, — нет', () => {
  const run = (s, how = '') => { const g = toRna(); g.ev(strand(s, 3)); g.ev(how);
    return JSON.parse(g.ev(`(() => { const S = G.stage; S.cyc = 0; for (let i = 0; i < 60 * (RV_COOL + RV_WARM + 1); i++) { S.heat(1 / 60); } return JSON.stringify([S.me ? S.me.s.length : 0, S.st.pop, S.st.heatOk]); })()`)); };
  const PORE = 'G.stage.pores = [{ x: G.stage.me.p[1][0], y: G.stage.me.p[1][1], vx: 0, vy: 0 }]';
  for (const s of ['UUUU', 'AUAU']) {
    const [n, pop, ok] = run(s); assert.ok(n < 4 && pop >= 1, `${s} вне поры лопнула: ${n}`); assert.equal(ok, 0, 'и шаг «Пережить тепло» не засчитан');
    assert.deepEqual(run(s, PORE), [4, 0, 1], s + ' в поре цела');
  }
  assert.deepEqual(run('GACA'), [4, 0, 1], 'нить с G и C держится одно тепло');
  assert.deepEqual(run('GGCC'), [4, 0, 1]);
  assert.ok(run('GAGU', 'G.stage.me.hp *= .5')[1] >= 1 && run('GAGU')[1] === 0, 'целая держится, раненая лопается');
  assert.deepEqual(run('G'), [1, 0, 0], 'одной буквой тепло не переживают: рваться нечему, но и шаг не засчитан');
  // недостроенная пара держит крепче: урон вдвое меньше
  const g = toRna(); g.ev(strand('AUAU', 3));
  assert.equal(g.ev(`(() => { const S = G.stage, m = S.me; S.dbl = c => c === m; S.full = () => false; S.cyc = 0; for (let i = 0; i < 60 * (RV_COOL + RV_WARM + 1); i++) S.heat(1 / 60); return S.st.pop; })()`), 0, 'спаренная цела');
});

test('до тепла главы 3 игра зовёт в пору за RV_SOON с: копии плывут туда сами', () => {
  const g = toRna(); g.ev(strand('GACA', 3));
  g.ev('G.stage.pores = [{ x: 12, y: 0, vx: 0, vy: 0 }]; G.stage.cyc = RV_COOL - RV_SOON - .1');
  assert.equal(g.ev('G.stage.soon()'), false);
  g.ev('G.stage.cyc += .2'); assert.equal(g.ev('G.stage.soon()'), true);
  g.ev('G.stage.chap = 2'); assert.equal(g.ev('G.stage.soon()'), false, 'в главе 2 тепло не жжёт');
  assert.ok(g.ev('RV_SOON * 5') > g.ev('RV_PORE_R * 3'), 'за это время нить доплывает от края кадра');
});

test('пузырёк сомкнулся: клик по копии своего вида снаружи пересаживает, мышью и пальцем; своё звено и рывок изнутри молчат', () => {
  for (const touch of [false, true]) {
    const g = toRna(3, true, touch); g.ev(strand('GACA', 4)); g.ev('G.stage.found()');
    g.ev(`(() => { const S = G.stage, m = S.me; S.startFat(); Spot.clear(); Cine.clear(); m.bub = 0; const k = S.mkC('kin', [...'GACA'], [false, false, false, false], P.x + 4.5, P.y + 2, 0); k.sp = S.spCur; globalThis.__k = k; globalThis.__m = m;
      mouse.has = true; mouse.down = false; mouse.idle = true; S.tickHand(1 / 60);
      globalThis.__tap = (x, y) => { [mouse.x, mouse.y] = W2S(x, y); mouse.down = ${!touch}; mouse.idle = false; S.tickHand(1 / 60); S.tickHand(1 / 60); mouse.down = false; mouse.idle = true; S.tickHand(1 / 60); }; })()`);
    const n = g.ev('G.stage.species.length');
    g.ev('__tap(__m.p[1][0], __m.p[1][1])');
    assert.equal(g.ev('G.stage.me === __m && !G.stage.press'), true, 'по своей нити изнутри — ничего'); assert.equal(g.ev('G.stage.species.length'), n);
    g.ev('mouse.down = true; G.stage.tickHand(1 / 60); G.stage.tickHand(.3)'); assert.equal(g.ev('G.stage.ch'), null, 'рывка изнутри нет');
    g.ev('mouse.down = false; G.stage.tickHand(1 / 60)');
    g.ev('__tap(__k.p[1][0], __k.p[1][1])');
    assert.equal(g.ev('G.stage.me === __k'), true, `пересел в копию снаружи (${touch ? 'палец' : 'мышь'})`);
  }
});

test('перепись считает буквы, а не копии: после четвёртой буква — за RV_LONG; любая копия отделяется за одно тепло', () => {
  const g = toRna();
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify([4, 5, 6, 8].map(n => G.stage.wOf(n)))')), [4, 6, 8, 12]);
  g.ev(`(() => { const S = G.stage; S.chap = 4; S.c = []; S.me = null; const put = (s, n, x) => { for (let i = 0; i < n; i++) S.mkC('wild', [...s], [...s].map(() => false), x + i * 3, 0, 0); };
    put('AAAA', 5, 0); put('GACAGACA', 2, 60); })()`);
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(G.stage.census().map(f => [f.s.length, f.n, f.w]))')), [[8, 2, 24], [4, 5, 20]], 'две длинные выше пяти коротких');
  assert.equal(g.ev('G.stage.fixOf(G.stage.census()).filter(f => f.w >= RV_FIX).length'), 1);
  assert.ok(g.ev(`G.stage.props({ s: [...'GCGCGCGC'], kr: [] }).mt`) <= g.ev('RV_MT') && g.ev('RV_MT') < g.ev('RV_WARM'), 'нить из 8 букв делится за одно тепло');
});

test('фермент ✺ садится только на голову своей нити, прочие элементы — на любую букву', () => {
  const g = toRna(); g.ev(strand('GACAU', 2)); g.ev('G.stage.items = []');
  const put = (e, i) => g.ev(`(() => { const S = G.stage, m = S.me; S.items = []; m.fed = 1; S.mkI('el', m.p[${i}][0], m.p[${i}][1] + .3, '${e}').age = 1; S.body(1 / 60); return m.md.filter(q => q && q.k === '${e}').length; })()`);
  assert.equal(put('en', 3), 0, 'проплыл мимо хвостом — не сел');
  assert.equal(put('en', 0), 1, 'коснулся головой — сел');
  assert.equal(put('me', 3), 1);
});

test('конец игры: содержательная точка о первой протоклетке, а в портрете забега у «Молекул» и «Мира РНК» — свой итог вместо «·»', () => {
  const g = toRna(3);
  const L = JSON.parse(g.ev('JSON.stringify(LORE_END.rna.map(f => [f.t, typeof f.p === "string" ? f.p : ""]))')), end = L[L.length - 1];
  assert.equal(end[0], 'Первая протоклетка'); assert.match(end[1], /предок всего живого/); assert.ok(!/пока нет|в разработке/.test(end[1]));
  g.ev('G.lv[5] = 1200; G.lv[7] = 900; G.stage.out = 2; G.stage.st.split = 12; STAGES[5].found = ["H₂O", "HCN"]; STAGES[5].soupList = [1, 2, 3]');
  const html = g.ev('runPortrait()');
  assert.match(html, /Молекулы<\/b>.*?<i>бульон 3 · открыто 2<\/i>/); assert.match(html, /Мир РНК<\/b>.*?<i>Доминирование · копий 12<\/i>/);
});
