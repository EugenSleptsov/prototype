// Уровень 6 «Молекулы» — стол элементов (автор 05.12, уроки 234–235; правда — design/6_molecules.md): сцепление по свободным
// связям, обрывки и изомеры, кратная связь кликом, разрыв, сырьё из шкал (котла нет, урок 254), законов нет: распространение обрывка и ✦ от шкалы (урок 256),
// перенос из «Атомов», конец без часов и сырьё в «Органику». Прежний уровень с рогаткой — loadGame().
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadGame, PREP } from './harness.mjs';

// уровень с титула, стоп-кадры и ленты сняты; помощники в игре: fk(формула) — место стопки, J — сцепить по элементам
function table(seed = 3) {
  const g = loadGame({ seed });
  g.ev(`G.started = true; jumpTo(5); G.trans = 99; Cine.clear(); Spot.clear()`);
  g.ev(`(() => { const S = Table;
    globalThis.fk = f => S.slots.findIndex(s => s && tbFormula(s.p) === f);
    globalThis.at = (s, e) => S.slots[s].p.el.findIndex((x, i) => x === e && tbFree(S.slots[s].p, i) > 0);
    globalThis.J = (fa, ea, fb, eb) => { const a = fk(fa), b = fk(fb); if (a < 0 || b < 0) throw new Error('нет ' + (a < 0 ? fa : fb)); S.join(a, at(a, ea), b, at(b, eb), 1, 1); };
    globalThis.U = (f, ea, eb) => { const s = fk(f), p = S.slots[s].p, bi = p.b.findIndex(([i, j]) => [p.el[i], p.el[j]].sort().join() === [ea, eb].sort().join() && tbFree(p, i) > 0 && tbFree(p, j) > 0); S.bondUp(s, bi, 1, 1); };
    globalThis.show = () => S.slots.filter(Boolean).map(s => tbFormula(s.p) + '×' + s.n).join(' ');
    globalThis.H = n => S.putN(tbMk(['H'], []), n, 0); })()`);
  return g;
}
const TB = (g, k) => g.ev(k);
const tbF = (g, f) => g.ev(`tbFormula(tbComp('${f}'))`);
const run = (g, n) => { for (let k = 0; k < n; k++) g.ev('if (Cine.stop) Cine.skip(); if (Spot.on) { Spot.t = 1; Spot.skip(); } tick(1 / 60)'); };
// дойти до идущего вызова k общим потоком (урок 271): свободная игра, отсчёт, экран «Вызов» — ленты и стоп-кадры закрывает run
const toEx = (g, k, max = 60 * 90) => { for (let i = 0; i < max && !g.ev(`!!(Table.exRun && Table.exRun.k === '${k}')`); i++) { g.ev('if (Exam.asking) Exam.accept()'); run(g, 1); } return g.ev('Table.exRun && Table.exRun.k'); };

test('стол: с титула — стартовый набор и водород, замков нет', () => {
  const g = table();
  assert.equal(g.ev('G.stage === Table && Table.key'), 'molecules');
  assert.equal(g.ev('show()'), 'H×10 C×4 N×3 O×6 P×2 S×1');
  assert.equal(g.ev('TB_SLOTS'), 24, 'стол больше: 24 места (урок 238)');
  assert.equal(g.ev('Table.locked.size'), 0);
});

test('стол: сцепление по свободным связям — ·OH, вода (+15 ✦), к насыщенному не цепляется', () => {
  const g = table();
  g.ev(`J('H', 'H', 'O', 'O')`);
  assert.match(g.ev('show()'), /H×9 .*O×5 .*·OH×1/);
  g.ev(`J('H', 'H', '·OH', 'O')`);
  assert.equal(g.ev('Table.found.join()'), 'H₂O');
  assert.equal(g.ev('Table.kn'), 15);
  assert.equal(g.ev(`tbFreeAll(Table.slots[fk('H₂O')].p)`), 0, 'у воды точек нет');
  const before = g.ev('show()');
  g.ev(`Table.join(fk('H₂O'), 0, fk('H'), 0, 1, 1)`);
  assert.equal(g.ev('show()'), before, 'насыщенное не сцепилось');
  assert.ok(g.ev(`Table.floats.some(f => /нет свободной связи/.test(f.txt))`), 'отказ строкой');
});

test('стол: обрывки пишутся от свободной связи, изомеры различаются (этанол и эфир)', () => {
  const g = table();
  const f = g.ev(`(() => {
    const C = () => tbMk(['C'], []), O = () => tbMk(['O'], []), Hh = () => tbMk(['H'], []);
    let ch3 = C(); for (let k = 0; k < 3; k++) ch3 = tbJoin(Hh(), 0, ch3, ch3.el.indexOf('C'));
    const oh = tbJoin(Hh(), 0, O(), 0);
    let ch2oh = tbJoin(tbJoin(Hh(), 0, C(), 0), 1, oh, 1); ch2oh = tbJoin(Hh(), 0, ch2oh, ch2oh.el.indexOf('C'));
    const och3 = tbJoin(O(), 0, ch3, ch3.el.indexOf('C'));
    const etoh = tbJoin(ch3, ch3.el.indexOf('C'), ch2oh, ch2oh.el.indexOf('C'));
    const ether = tbJoin(tbJoin(Hh(), 0, C(), 0), 1, och3, 0);
    for (let k = 0; k < 2; k++) { const i = ether.el.findIndex((e, n) => e === 'C' && tbFree(ether, n) > 0); ether.b.push([i, ether.el.length, 1]); ether.el.push('H'); }
    const eth = tbMk(ether.el, ether.b);
    return [tbFormula(ch3), tbFormula(oh), tbFormula(ch2oh), tbFormula(och3), tbFormula(etoh), tbFormula(eth), etoh.k === eth.k, ch2oh.k === och3.k].join(' ');
  })()`);
  assert.equal(f, '·CH₃ ·OH ·CH₂OH ·OCH₃ C₂H₅OH CH₃OCH₃ false false');
});

test('стол: два обрывка → метанол; клик по связи — двойная и тройная; тройная — предел', () => {
  const g = table();
  g.ev(`J('H','H','C','C'); J('H','H','·CH','C'); J('H','H','·CH₂','C'); J('H','H','O','O'); J('·CH₃','C','·OH','O')`);
  assert.equal(g.ev('Table.found.join()'), 'CH₃OH');
  assert.equal(g.ev('Table.st.frag'), 1, 'шаг «Сцепить два обрывка»');
  g.ev(`J('O','O','O','O'); U('·O₂','O','O')`);
  assert.ok(g.ev(`Table.found.includes('O₂')`)); assert.equal(g.ev('Table.st.dbl'), 1);
  g.ev(`J('N','N','N','N'); U('·N₂','N','N'); U('·N₂','N','N')`);
  assert.ok(g.ev(`Table.found.includes('N₂')`)); assert.equal(g.ev('Table.st.tri'), 1);
  g.ev(`Table.bondUp(fk('N₂'), 0, 1, 1)`);
  assert.ok(g.ev(`fk('N₂') >= 0 && Table.floats.some(f => /крепче не бывает/.test(f.txt))`));
});

test('стол: разрыв — одинарная на два обрывка, кратная слабеет; O–O–O не держится', () => {
  const g = table();
  g.ev(`J('H','H','C','C'); J('H','H','·CH','C'); J('H','H','·CH₂','C'); J('H','H','O','O'); J('·CH₃','C','·OH','O')`);
  g.ev(`(() => { const s = fk('CH₃OH'), p = Table.slots[s].p; Table.cut(s, p.b.findIndex(([i, j]) => p.el[i] !== 'H' && p.el[j] !== 'H'), 1, 1); })()`);
  assert.ok(g.ev(`fk('·CH₃') >= 0 && fk('·OH') >= 0 && fk('CH₃OH') < 0`));
  g.ev(`J('O','O','O','O'); U('·O₂','O','O'); Table.cut(fk('O₂'), 0, 1, 1)`);
  assert.ok(g.ev(`fk('·O₂') >= 0`), 'двойная стала одинарной');
  const before = g.ev('show()');
  g.ev(`J('O','O','·O₂','O')`);
  assert.equal(g.ev('show()'), before);
  assert.ok(g.ev(`Table.floats.some(f => /не держится/.test(f.txt))`));
});

test('котла нет: сырьё «Органики» — шкалы на конце; соединение — по тяжёлым атомам (урок 254); фосфор — просто P (урок 266)', () => {
  const g = table();
  assert.equal(g.ev('typeof Table.potNo'), 'undefined', 'котла нет');
  assert.equal(g.ev('Table.rawSum()'), 5 * TB(g, 'TB_RAW'), 'C, N, O, P, S по полной — по TB_RAW, водород не в счёт');
  const L = g.ev(`Table.rawList().map(x => x.f).join(' ')`);
  assert.equal(L, 'C C N N O O P P S S', 'атом P — не фосфат (урок 266)');
  g.ev(`Table.bars.push(Table.mkBar(tbComp('NH₂CH₂COOH'), TB_CT, 1, TB_POOL)); Table.dip('C', 25)`);
  assert.equal(g.ev('Table.rawSum()'), 5 * 2 + 5 * 2, 'глицин — по два за тяжёлый атом; C вычерпан до дна, а в сырьё идёт наибольшее (ревью neon 29.12)');
});

test('«Рецепт жизни» (уроки 258, 263, 266): HCN и формамид — основания, H₂CO — сахар, только HPO₃ — фосфат, вода — лужа; миски — любые 3 из 4', () => {
  const g = table();
  const sp = f => g.ev(`Table.bars.push(Table.mkBar(tbComp('${f}'), TB_CT, 1, TB_POOL))`);
  assert.equal(g.ev(`JSON.stringify(Table.lifeRaw())`), JSON.stringify({ b: 0, s: 0, p: 0, w: 0 }), 'с титула: шкала P фосфат не кормит (урок 266)');
  const step = () => JSON.parse(g.ev(`JSON.stringify(Table.steps0().find(s => s.k === 'tb.bowls'))`));
  const bowl = () => JSON.parse(g.ev('JSON.stringify(Table.bowls())'));
  assert.equal(step().t, 'Миски жизни: любые 3 из 4 до черты');
  assert.equal(step().items || step().p, undefined, 'счёт — на самих мисках, на карточке только текст (урок 336)');
  assert.deepEqual(bowl().map(x => [x.t, x.n]), [['основания', 0], ['сахар', 0], ['фосфат', 0], ['вода', 0]], 'ещё ничего не засчитано');
  assert.match(step().h, /^собери HCN, отпусти три в облаке и купи в лавке «HCN в мир»$/, 'строка «как» — один путь к первой пустой миске');
  sp('HCN'); sp('CH₄');
  assert.equal(g.ev(`JSON.stringify(Table.lifeRaw())`), JSON.stringify({ b: 4, s: 0, p: 0, w: 0 }), 'HCN — 4 основания, метан — ничего');
  g.ev('Table.chap = 3; Table.update(1 / 60, true)');
  assert.deepEqual([step().pr, step().d], [1, false], 'только основания: одной миской главу не закрыть');
  sp('H₂O'); g.ev('Table.update(1 / 60, true)');
  assert.equal(step().pr, 2, 'основания и вода');
  assert.equal(step().d, false);
  assert.match(step().h, /^собери H₂CO, .*«H₂CO в мир»$/, 'строка «как» — к первой пустой миске');
  sp('HPO₃'); g.ev('Table.update(1 / 60, true)');
  assert.equal(g.ev('Table.lifeRaw().p'), 2 * 4, 'HPO₃ — по два за тяжёлый атом');
  assert.equal(step().d, true, 'HPO₃ в мире — третья миска: глава закрыта, сахар не обязателен');
  g.ev(`Table.dip(Table.barF('HCN').id, 99); Table.update(1 / 60, true)`);
  assert.equal(step().d, true, 'закрытая глава обратно не открывается');
  assert.deepEqual([bowl()[0].n, bowl()[0].full], [4, true], 'и миска не пустеет: сбор роняет шкалу, а не сырьё (ревью neon 29.12)');
  // список «Органике» и строка итога
  assert.match(g.ev('Table.endText(true)'), /Основания 4 · сахар 0 · фосфат 8 · вода 2\./, 'HCN на дне, а сырьё — по наибольшему');
  // фосфор не принёс — миска фосфата полна сама: фосфат принесёт берег
  g.ev(`Table.locked = new Set(['P'])`);
  assert.deepEqual([bowl()[2].free, bowl()[2].full], [true, true]);
  assert.match(g.ev(`(() => { Table.barTip = { b: Table.bars.findIndex(b => b.f === 'HCN'), t: G.T }; return Table.lifeOf(Table.bars[Table.barTip.b]); })()`), /^b$/);
});

test('миски — состав бульона (урок 336): у каждой видно, сколько букв, остовов и мест она даст, и поровну ли их; каждая единица сверх черты прибавляет', () => {
  const g = table(); run(g, 5);
  g.ev(`Table.chap = 3; Known.add('spot:Дальше'); globalThis.said = []; label = labelL = t => said.push(t)`);
  const seen = () => { g.ev('said.length = 0; G.taskY = 100; Table.drawBowls(1)'); return g.ev('said.join("|")'); };
  const sp = f => g.ev(`Table.bars.push(Table.mkBar(tbComp('${f}'), TB_CT, 1, TB_POOL))`);
  assert.match(seen(), /^основания\|из HCN\|сахар\|из H₂CO\|фосфат\|из HPO₃\|вода\|из H₂O\|Букв 14, остовов 14\. Поровну, лишнего нет$/, 'пустая говорит, из чего её наполнить');
  assert.ok(g.ev('G.taskY') > 130, 'миски занимают место под карточкой: стол встаёт ниже');
  sp('HCN'); assert.match(seen(), /\+24 буквы/); assert.match(seen(), /Букв 38, остовов 14\. Нужно поровну: добавь H₂CO/);
  sp('H₂CO'); assert.match(seen(), /сахар\|\+24 остова/); assert.match(seen(), /Букв 38, остовов 38\. Поровну/);
  sp('HPO₃'); assert.match(seen(), /фосфат\|\+24 остова/); assert.match(seen(), /Букв 38, остовов 62\. Нужно поровну: добавь HCONH₂/, 'HCN в мире уже по полной');
  sp('HCONH₂'); assert.match(seen(), /основания\|\+60 букв/); assert.match(seen(), /Букв 74, остовов 62\. Недостающее принесёт берег/, 'добавлять нечего');
  sp('H₂O'); assert.match(seen(), /\+120 мест/);
  for (const k of ['b', 's', 'p', 'w']) assert.equal(g.ev(`Table.bowls().find(x => x.k === '${k}').n`), g.ev(`Table.lifeMax('${k}')`), 'верх миски — всё по полной');
  // шкалы упали — букв столько же
  g.ev(`Table.dip(Table.barF('HCN').id, 9); Table.dip(Table.barF('HCONH₂').id, 9)`); assert.match(seen(), /Букв 74, остовов 62\./);
  // что на мисках, то и на кнопке, и на старте «Органики»
  g.ev('Table.update(1 / 60, true)');
  const o = JSON.parse(g.ev('JSON.stringify(orgStart(Table.lifeRaw()))'));
  assert.equal(g.ev('Table.goText()'), `Дальше: Органика · букв ${o.n} · остовов ${o.s} →`);
  g.ev('Table.chap = 2'); assert.equal(seen(), '', 'до главы «Рецепт» мисок нет');
  g.ev('Spot.clear(); Cine.clear(); Table.next(); G.trans = 99');
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify([G.stage.key, G.stage.startN, G.stage.startS, G.stage.cap])')), ['organics', o.n, o.s, o.cap]);
});

test('глава 1, шкал ещё не видно: три одинаковых в облаке — строка, что покупка будет в главе 2, а не тишина (ревью neon 29.12)', () => {
  const g = table(); g.ev('Table.chap = 1');
  assert.equal(g.ev('Table.barsOn()'), false);
  g.ev(`globalThis.no = []; Table.noMid = t => no.push(t); for (let i = 0; i < 2; i++) Table.release(tbComp('H₂O'), false, 300, 200)`); assert.equal(g.ev('no.length'), 0);
  g.ev(`Table.release(tbComp('H₂O'), false, 300, 200)`); assert.match(g.ev('no.join()'), /^три H₂O в облаке: в главе 2 купишь «в мир»$/);
  assert.equal(g.ev('Table.offers().length'), 0); g.ev('Table.chap = 2'); assert.equal(g.ev('Table.offers().length'), 1, 'в главе 2 покупка сразу есть');
});

test('сбор рождённого не отнимает сырьё, миски и очки: шкала падает, счёт — по наибольшему (ревью neon 29.12); упавшую шкалу можно наполнить снова (урок 320)', () => {
  const g = table(); g.ev(`Known.add('spot:Интенсивность'); Table.chap = 3; Table.kn = 200; globalThis.tips = []; tipMsg = (k, t) => tips.push(k); Table.bars.push(Table.mkBar(tbComp('H₂CO'), TB_CT, 1, TB_POOL)); Table.latch()`);
  const sug = () => g.ev(`Table.bowls().find(x => x.k === 's').full`), three = () => g.ev(`for (let i = 0; i < 3; i++) Table.release(tbComp('H₂CO'), false, 300, 200); Table.shopItems().map(x => x.name).join()`);
  assert.equal(sug(), true); assert.equal(three(), '', 'шкала полная — покупать незачем');
  // двенадцать раз забрал рождённое кликом: ✦ пришли, рождается реже, а миска, сырьё и очки те же
  const was = JSON.parse(g.ev('JSON.stringify([Table.rawSum(), Table.rawPtsN(), Table.kn, Table.barF("H₂CO").v])'));
  g.ev(`for (let i = 0; i < 12; i++) { const o = Table.birth(Table.barF('H₂CO')); Table.grab(o, 1, 1); Table.latch(); }`);
  const now = JSON.parse(g.ev('JSON.stringify([Table.rawSum(), Table.rawPtsN(), Table.kn, Table.barF("H₂CO").v])'));
  assert.deepEqual(now.slice(0, 2), was.slice(0, 2), 'сырьё и очки не убыли'); assert.equal(now[2] - was[2], 12 * g.ev('TB_SPAY')); assert.ok(now[3] < .3, `шкала упала: ${now[3]}`);
  assert.equal(sug(), true, 'миска полна'); assert.equal(g.ev('tips.join()'), '', 'и жаловаться не на что');
  assert.equal(g.ev('Table.shopItems().map(x => x.name + " | " + x.about).join()'), 'H₂CO в мир | шкала H₂CO снова станет полной');
  const bal = g.ev('Table.bal()'), n = g.ev('Table.bars.length'); g.ev('Table.buy(0); Table.latch()');
  assert.equal(g.ev(`Table.barF('H₂CO').v`), 1); assert.equal(g.ev('Table.bars.length'), n, 'второй шкалы нет'); assert.equal(bal - g.ev('Table.bal()'), g.ev('TB_BUY * 2'), 'два тяжёлых атома'); assert.equal(sug(), true);
  assert.equal(g.ev('Table.st.bowls'), false, 'одна миска главу не закрывает');
});

test('из «Атомов» ни C, ни N, ни O — на ленте стартовый набор, как с титула, и замков нет (разбор 22.12, урок 320)', () => {
  const kit = g => g.ev(`Object.keys(TB_START).map(e => (Table.slots.find(s => s && s.p.k === tbMk([e], []).k) || { n: 0 }).n).join()`);
  const g = fromAtoms([1, 1]); assert.equal(g.ev('Table.locked.size'), 0); assert.equal(kit(g), '4,3,6,2,1');
  g.ev('globalThis.said = []; msg = t => said.push(t); Table.said = false'); run(g, 240); assert.ok(g.ev('said.some(t => /ни C, ни N, ни O, поэтому на ленте лежит стартовый набор/.test(t))'));
  const p = fromAtoms([1, 15]); assert.equal(p.ev('Table.locked.size'), 0); assert.equal(kit(p), '4,3,6,3,1', 'принесённый P свой, прочее — из набора');
  const o = fromAtoms([1, 8]); assert.equal(o.ev('[...Table.locked].join()'), 'C,N,P,S', 'принёс хоть кислород — замки как были');
});

test('законов нет (урок 256): ни «Закона», ни шагов о нём; глава 2 «Мир» — распространение и что мир делает сам', () => {
  const g = table();
  assert.equal(g.ev('[typeof Table.teachLaw, typeof Table.mCost, typeof Table.tickLaws, typeof Table.geo().law].join()'), 'undefined,undefined,undefined,undefined');
  assert.equal(g.ev('TB_CH[2].n'), 'Мир');
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(Table.goals(2).map(x => x.t))')), ['первое в мире', 'облако родило', 'ударила молния', 'достроить рождённое', 'две шкалы соединений']);
  assert.equal(g.ev('Table.shopItems().length'), 0, 'в лавке пусто, пока нет трёх одинаковых в облаке');
});

test('распространение обрывка: три ·OH в облако — «·OH в мир»; облако рождает ·OH, забрал — TB_SPAY ✦ (урок 267); забрать кликом и зажав', () => {
  const g = table();
  g.ev(`Known.add('spot:Интенсивность'); Table.chap = 2; Table.kn = 100`);
  g.ev(`J('H','H','O','O'); J('H','H','O','O'); J('H','H','O','O')`);
  assert.equal(g.ev(`Table.slots[fk('·OH')].n`), 3);
  assert.equal(g.ev(`Table.spreadNo(tbMk(['O'], []))`), 'отдельные атомы облако и так рождает само');
  g.ev(`for (let k = 0; k < 3; k++) Table.toCloud(fk('·OH'), 300 + k * 20, 300)`);
  assert.equal(g.ev('Table.st.trio'), 1, 'шаг «Три одинаковых в облако»');
  const it = g.ev('Table.shopItems()[0]');
  assert.equal(it.name, '·OH в мир'); assert.equal(it.c, TB(g, 'TB_BUY'), 'обрывок — тоже по TB_BUY за тяжёлый атом');
  g.ev('Table.buy(0)');
  assert.equal(g.ev('Table.st.spread'), 1);
  assert.equal(g.ev(`Table.bars[Table.bars.length - 1].f`), '·OH');
  run(g, 60 * 40);
  const born = g.ev('Table.st.auto');
  assert.ok(born >= 1 && born <= TB(g, 'TB_POOL'), `рождено: ${born}, несобранного не больше TB_POOL`);
  assert.equal(g.ev('Table.cloud.filter(o => !o.dead && o.sp).length'), born);
  assert.equal(g.ev('Table.st.paid'), 0, 'рождённое само ✦ не платит (урок 267)');
  const n0 = g.ev(`Table.slots[fk('·OH')]?.n || 0`), kn1 = g.ev('Table.kn');
  g.ev(`(() => { const o = Table.cloud.find(o => !o.dead && o.sp); const [x, y] = W2S(o.x, o.y); Table.mine(o, x, y); })()`);
  assert.equal(g.ev(`Table.slots[fk('·OH')].n`), n0 + 1, 'кликом — на ленту, в стопку');
  assert.equal(g.ev('Table.kn') - kn1, TB(g, 'TB_SPAY'), 'забрал рождённое — +TB_SPAY ✦');
  assert.equal(g.ev('Table.st.took'), 1, 'шаг «Забрать рождённое»');
  // зажать рождённое и потянуть — оно уже в руке; отпустить на атоме C ленты — связь C–O
  run(g, 30);
  const r = g.ev(`(() => { const o = Table.cloud.find(o => !o.dead && o.sp); let [x, y] = W2S(o.x, o.y);
    mouse.has = true; mouse.x = x; mouse.y = y; mouse.down = true; mouse.clicked = true; tick(1 / 60); mouse.x += 20; tick(1 / 60);
    const inHand = !!Table.drag; const B = Table.cardPts(fk('C')).pts[0];
    for (let k = 1; k <= 6; k++) { mouse.x += (B[0] - mouse.x) * k / 6; mouse.y += (B[1] - mouse.y) * k / 6; tick(1 / 60); }
    mouse.x = B[0]; mouse.y = B[1]; tick(1 / 60); mouse.down = false; tick(1 / 60);
    return [inHand, Table.slots.some(s => s && s.p.el.length === 3 && s.p.el.includes('C') && s.p.el.includes('O')), show()]; })()`);
  assert.equal(r[0], true, 'зажал и потянул — кусок в руке');
  assert.equal(r[1], true, 'отпустил на углероде — связь: ' + r[2]);
});

test('перенос из «Атомов»: твои атомы ×3 стопками с искрами, непринесённое под замком и не продаётся', () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'atoms') g.ev('advance(); G.trans = 99');
  g.ev('Cine.clear(); Spot.clear()'); g.step(60);
  g.ev(`(() => { const S = G.stage; for (const i of S.ions) i.dead = true;
    S.ions = [1, 6, 6, 8, 8, 8, 7].map((Z, k) => { const i = S.ion(Z, P.x + k * 3, P.y, 1); i.ne = Z; i.mine = Z !== 7; i.dn = Z === 7; return i; }); })()`);
  g.ev('advance(); G.trans = 99');
  assert.equal(g.ev('G.stage === Table'), true);
  assert.equal(g.ev('JSON.stringify(Table.brought)'), JSON.stringify({ C: 6, N: 3, O: 9, P: 0, S: 0 }));
  assert.equal(g.ev(`Table.slots.filter(Boolean).map(s => tbFormula(s.p) + s.n + '/' + s.ns).join(' ')`), 'H10/0 C6/6 N3/0 O9/9', 'искры — у атомов твоих звёзд');
  assert.equal(g.ev('[...Table.locked].join()'), 'P,S');
  g.ev(`Table.kn = 100; G.prev = null`);
  assert.match(g.ev(`Table.spreadNo(tbComp('H₂S'))`), /S ты не принёс/, 'с серой в мир не пустить');
  assert.equal(g.ev(`Table.spreadNo(tbComp('H₂O'))`), '');
});

test('конец без часов: все шаги — кнопка «Дальше» над столом, уровень ждёт; сырьё из шкал уходит в «Органику»', () => {
  const g = table();
  run(g, 120);
  g.ev('Table.cheat(); Table.chap = 3; Table.cheat()');
  run(g, 240);
  assert.notEqual(g.ev('Table.doneAt'), null);
  assert.equal(g.ev('G.stage === Table'), true, 'сам не уходит');
  assert.equal(g.ev('Table.shopItems().some(i => i.k === "next")'), false, 'в лавке «Дальше» нет (урок 259)');
  const [x, y] = JSON.parse(g.ev('JSON.stringify((r => [r[0] + r[2] / 2, r[1] + r[3] / 2])(Table.goRect()))'));
  assert.equal(g.ev(`Table.hitAt(${x}, ${y}).k`), 'go');
  g.ev(`mouse.has = true; mouse.x = ${x}; mouse.y = ${y}; mouse.down = true; mouse.clicked = true`); run(g, 1);
  g.ev('mouse.down = false'); run(g, 600);
  assert.equal(g.ev('G.stage.key'), 'organics');
  assert.equal(g.ev('G.stage.fromSoup'), 14, 'C, N, O, P, S по 2 и шкалы H₂O и CH₄ по 2');
  assert.equal(g.ev('G.stage.phos'), 0, 'фосфат — только от HPO₃ (урок 266): шкала атома P его не даёт');
});

test('кнопка «Дальше» (урок 259): появляется, когда в шкалах сырьё на все части нуклеотида; стоп-кадр; уйти можно раньше', () => {
  const g = table();
  const sp = f => g.ev(`Table.bars.push(Table.mkBar(tbComp('${f}'), TB_CT, 1, TB_POOL))`);
  run(g, 400); // глава 1 началась: стоп-кадры учат с главы 1
  assert.equal(g.ev('Table.goRect()'), null, 'с титула: сырья на основания и сахар нет');
  assert.equal(g.ev('Table.next(); Table.advanced'), false, 'кнопки нет — и уйти нельзя');
  sp('HCN'); run(g, 2);
  assert.equal(g.ev('Table.goOn'), false, 'сахара нет');
  sp('H₂CO'); run(g, 2);
  assert.equal(g.ev('Table.goOn'), false, 'фосфата нет: шкала атома P его не даёт (урок 266)');
  sp('HPO₃'); run(g, 2);
  assert.equal(g.ev('Table.goOn'), true, 'основания, сахар и фосфат есть');
  assert.equal(g.ev('Table.doneAt'), null, 'шаги не сделаны');
  for (let i = 0; i < 6 && !g.ev('Spot.had("Дальше")'); i++) { g.ev('Spot.gap = SPOT_GAP'); run(g, 120); } // перерыв между паузами прошёл (урок 321)
  assert.equal(g.ev('Spot.had("Дальше")'), true, 'первое появление — стоп-кадр');
  assert.match(g.ev('Table.goText()'), /^Дальше: Органика · букв 38 · остовов 62 →$/);
  g.ev(`for (const B of Table.bars) if (!B.atom) B.v = TB_IMIN`); run(g, 2);
  assert.notEqual(g.ev('Table.goRect()'), null, 'шкалы упали — кнопка остаётся');
  g.ev('Spot.clear(); Table.next()'); run(g, 600);
  assert.equal(g.ev('G.stage.key'), 'organics', 'ушёл раньше всех шагов');
});

test('«Мир реагирует» (урок 261): молния N₂ + CH₄ → HCN, Штреккер рождает глицин, роли на шкале', () => {
  const g = table();
  const sp = f => g.ev(`Table.bars.push(Table.mkBar(tbComp('${f}'), TB_CT, 1, TB_POOL))`), v = f => g.ev(`Table.barF('${f}') ? +Table.barF('${f}').v.toFixed(3) : null`);
  // молния: шкалы HCN нет — появляется; N₂ и CH₄ падают; рядом рождённый HCN; первая — стоп-кадр на нём
  sp('N₂'); sp('CH₄');
  g.ev(`Table.zap(Table.barF('N₂'), Table.barF('CH₄'))`);
  assert.equal(v('HCN'), g.ev('TB_ZAP_UP'), 'шкала HCN появилась на TB_ZAP_UP');
  assert.equal(v('N₂'), 1 - g.ev('TB_ZAP_DN'));
  assert.equal(v('CH₄'), 1 - g.ev('TB_ZAP_DN'));
  assert.equal(g.ev(`Table.cloud.filter(o => !o.dead && o.sp === Table.barF('HCN').id).length`), 1, 'рядом родился HCN');
  assert.equal(g.ev('Table.st.zap'), 1);
  assert.notEqual(g.ev('Table.zapAt'), null);
  run(g, 60 * 60);
  assert.ok(g.ev('Table.st.zap') >= 2, `молния бьёт сама: ${g.ev('Table.st.zap')}`);
  assert.equal(g.ev('Spot.had("Молния")'), true, 'первая молния — стоп-кадр');
  sp('H₂CO');
  // Штреккер: NH₃ + H₂CO + HCN — глицин в облаке, не больше одного сразу
  sp('NH₃'); g.ev(`Table.barF('H₂CO').v = 1; Table.barF('HCN').v = 1`);
  g.ev('Table.strecker()');
  assert.equal(g.ev(`Table.cloud.filter(o => !o.dead && o.sp === 'gly').map(o => tbFormula(o.p)).join()`), tbF(g, 'NH₂CH₂COOH'));
  for (let k = 0; k < 600; k++) g.ev('Table.react(1 / 60)');
  assert.equal(g.ev(`Table.cloud.filter(o => !o.dead && o.sp === 'gly').length`), 1, 'второй не родится, пока первый не взят');
  // роли на шкале
  assert.match(g.ev(`Table.roles(Table.barF('N₂')).join()`), /N₂ \+ CH₄: молния → HCN/);
  assert.doesNotMatch(g.ev(`Table.roles(Table.barF('CH₄')).join()`), /парник/, 'парника нет (урок 323)');
  assert.match(g.ev(`Table.roles(Table.barF('HCN')).join()`), /NH₃ \+ H₂CO \+ HCN → глицин/);
});

test('O₂ в мир не пустить (уроки 264, 323): три O₂ в облаке — покупки нет, шкалы нет, стоп-кадра нет; миски засчитываются и до главы «Рецепт»', () => {
  const g = table();
  g.ev(`Known.add('spot:Интенсивность'); Table.chap = 2; Table.kn = 100; Table.putN(tbComp('O₂'), 3, 0)`);
  g.ev(`for (let k = 0; k < 3; k++) Table.toCloud(fk('O₂'), 300 + k * 20, 300)`);
  assert.equal(g.ev(`Table.cloud.filter(o => !o.dead && o.own && tbFormula(o.p) === 'O₂').length`), 3, 'три O₂ в облаке');
  assert.equal(g.ev(`Table.offers().length + Table.shopItems().length`), 0, 'O₂ в мир не купить');
  assert.match(g.ev(`Table.spreadNo(tbComp('O₂'))`), /железо и камни/);
  run(g, 120);
  assert.equal(g.ev(`Table.barF('O₂')`), null, 'своей шкалы O₂ нет: пущенный O₂ ничего не ест');
  assert.equal(g.ev('Spot.had("Кислород")'), false, 'O₂ в облаке — без паузы');
  const h = loadGame({ seed: 3 }); h.ev(`G.started = true; jumpTo(5); G.trans = 99; Cine.clear(); Spot.clear()`);
  h.ev(`Table.bars.push(Table.mkBar(tbComp('HCN'), TB_CT, 1, TB_POOL))`); run(h, 5);
  assert.equal(h.ev('Table.chap < 3 && Table.bowls()[0].full'), true, 'миска оснований полна и в главе 1');
});

test('мышь: зажать атом, отпустить на другом — связь; клик по связи — двойная; правая кнопка — разрыв', () => {
  const g = table();
  run(g, 30);
  const drag = (a, b) => g.ev(`(() => { const A = ${a}, B = ${b}; mouse.has = true; mouse.x = A[0]; mouse.y = A[1]; mouse.down = true; mouse.clicked = true; tick(1 / 60);
    for (let k = 1; k <= 8; k++) { mouse.x = A[0] + (B[0] - A[0]) * k / 8; mouse.y = A[1] + (B[1] - A[1]) * k / 8; tick(1 / 60); }
    const v = Table.verdict(); mouse.down = false; tick(1 / 60); return JSON.stringify(v); })()`);
  drag(`Table.cardPts(fk('O')).pts[0]`, `Table.cardPts(fk('O')).pts[0]`);
  assert.equal(g.ev(`fk('·O₂') >= 0`), false, 'без сдвига — клик, а не связь');
  assert.equal(g.ev('Table.hand && Table.hand.s'), g.ev(`fk('O')`), 'клик по карточке — вещество в руке (урок 269)');
  g.ev(`(() => { const [bx, by, bw, bh] = Table.geo().bench; mouse.x = bx + bw / 2; mouse.y = by + bh / 2; mouse.down = true; mouse.clicked = true; tick(1 / 60); mouse.down = false; tick(1 / 60); })()`);
  assert.equal(g.ev(`Table.bench.map(o => tbFormula(o.p)).join()`), 'O', 'клик рукой по столу — кусок лёг на экспериментальный стол');
  g.ev('Table.drop()'); assert.equal(g.ev('Table.hand'), null, 'правая кнопка — рука пуста');
  g.ev(`(() => { const p = Table.cardPts(fk('O')).pts[0]; mouse.x = p[0]; mouse.y = p[1]; mouse.down = true; mouse.clicked = true; tick(1 / 60); mouse.x += 30; tick(1 / 60); mouse.x = p[0]; tick(1 / 60); mouse.down = false; tick(1 / 60); })()`);
  assert.ok(g.ev(`fk('·O₂') >= 0`), 'O на O из той же стопки');
  run(g, 3); // стоп-кадр «Обрывок» — как игрок, закрыть
  const mid = `(() => { const s = fk('·O₂'), C = Table.cardPts(s), [i, j] = Table.slots[s].p.b[0]; return [(C.pts[i][0] + C.pts[j][0]) / 2, (C.pts[i][1] + C.pts[j][1]) / 2]; })()`;
  g.ev(`(() => { const m = ${mid}; mouse.x = m[0]; mouse.y = m[1]; mouse.down = true; mouse.clicked = true; tick(1 / 60); mouse.down = false; tick(1 / 60); })()`);
  assert.ok(g.ev(`Table.found.includes('O₂')`), 'клик по связи — двойная');
  run(g, 3);
  g.ev(`(() => { const s = fk('O₂'), C = Table.cardPts(s), [i, j] = Table.slots[s].p.b[0]; mouse.x = (C.pts[i][0] + C.pts[j][0]) / 2; mouse.y = (C.pts[i][1] + C.pts[j][1]) / 2; return Table.drop(); })()`);
  assert.ok(g.ev(`fk('·O₂') >= 0`), 'правая кнопка по двойной — одинарная');
  const v2 = drag(`Table.cardPts(fk('H')).pts[0]`, `Table.cardPts(fk('N')).pts[0]`);
  assert.equal(JSON.parse(v2)[0], 'связь H–N → ·NH');
  assert.ok(g.ev(`fk('·NH') >= 0`));
});

test('лента прямо над лавкой: ниже середины, низ у места лавки, с лавкой и без неё — на одном месте (уроки 236, 255)', () => {
  const g = table();
  run(g, 30);
  const r = JSON.parse(g.ev(`JSON.stringify((() => { const a = Table.geo(), y0 = a.y; Table.chap = 3; Table.found.push('H₂O'); Table.renderShop(byId('shop')); const b = Table.geo(); return { y0, y1: b.y, bot: a.y + a.h, H: G.H, place: G.H - TB_SHOP_H }; })())`));
  assert.ok(r.y0 > r.H / 2 - 200 && r.bot > r.H / 2, `стол ниже середины: низ ${r.bot} из ${r.H}`);
  assert.ok(r.place - r.bot <= 60 && r.place - r.bot >= 0, `низ стола у места лавки: ${r.bot} и ${r.place}`);
  assert.equal(r.y1, r.y0, 'лавка появилась — стол не прыгнул');
});

test('главы без рельсов (урок 263): три главы; «Руки» и «Мир» — любые 3 цели из 5 в любом порядке, сделанное засчитано заранее', () => {
  const g = table();
  assert.equal(g.ev('TB_CHN'), 3);
  const st = () => JSON.parse(g.ev('JSON.stringify(Table.steps0())'));
  assert.deepEqual(st().map(s => [s.k, s.ch]), [['tb.pool1', 1], ['tb.ex1.5', 1.5], ['tb.pool2', 2], ['tb.bowls', 3], ['tb.ex3.5', 3.5]], 'вызовы — после глав 1 и 3; «Кислорода» нет (урок 323)');
  assert.deepEqual(st()[0].items.map(x => x[0]), ['вода', 'метан или аммиак', 'кратная связь', 'кольцо', 'три разных подряд']);
  assert.equal(st()[0].t, 'Любые 3 цели из 5');
  assert.equal(g.ev('Known.has("step:tb.pool1") && Known.has("step:tb.bowls")'), true, 'строка «как» — только при застревании (лестница 30/60 с)');
  assert.equal(g.ev('[TB_CH[1].n, TB_CH[2].n, TB_CH[3].n].join()'), 'Руки,Мир,Рецепт');
  run(g, 400); assert.equal(g.ev('Table.chap'), 1);
  // кратная связь рукой: O–O, клик по связи — O₂; молния в главе 1 — цель главы 2 запомнена молча
  g.ev(`J('O', 'O', 'O', 'O'); U('·O₂', 'O', 'O')`);
  g.ev(`Table.bars.push(Table.mkBar(tbComp('N₂'), TB_CT, 1, 0), Table.mkBar(tbComp('CH₄'), TB_CT, 1, 0)); Table.zap(Table.barF('N₂'), Table.barF('CH₄'))`); // cap 0 — сами не рождают
  g.ev('Table.update(1 / 60, true)');
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(Table.gl)')), { multi: 'руками', zap: 'молния', two: 'молния сделала за тебя' }, 'путь запомнен: молния сделала за тебя');
  const said = () => g.ev('[Talk.cur, ...Talk.q].filter(Boolean).map(x => x.t).join("|")');
  assert.match(said(), /✓ кратная связь/); assert.doesNotMatch(said(), /молния/, 'цель чужой главы — без вспышки');
  // кольцо и три разных подряд — без воды и метана: глава закрыта, порядок свой
  g.ev(`Table.st.ring = 1; Table.last3 = ['O₂', 'H₂O₂', 'N₂']; Table.update(1 / 60, true)`);
  assert.equal(g.ev('Table.chDone(1)'), true, 'любые три из пяти');
  g.ev('Table.exRes.shop = 0'); // «Мастерская» сыграна (её поток — в тесте урока 271)
  run(g, 60 * 5);
  assert.equal(g.ev('Table.chap'), 2, 'глава 2 «Мир»');
  const pre = st()[2].items.filter(x => x[1]).map(x => x[0]);
  assert.ok(pre.includes('ударила молния') && pre.includes('две шкалы соединений') && !pre.includes('первое в мире'), `сделанное заранее — уже отмечено: ${pre}`);
  assert.equal(st()[2].h, 'отпусти в облаке три одинаковые молекулы, и в лавке появится покупка «в мир». Купи её', 'строка «как» — один путь');
  assert.equal(g.ev(`Table.bowlBy('b')`), 'молния сделала за тебя', 'миска оснований от молнии называет путь');
});

test('вызовы общим потоком (урок 271): глава закрыта — «Задание выполнено», через BEAT_T с плашка с кнопкой (урок 325); без очка — «Вызов не пройден», дальше глава 2', () => {
  const g = table();
  run(g, 400);
  assert.equal(g.ev('typeof Table.exRects + typeof Table.arm + typeof Table.exList'), 'undefinedundefinedundefined', 'кнопок вызова над столом нет');
  g.ev(`Table.found.push('H₂O', 'CH₄'); Table.st.multi = 1`);
  run(g, 60 * 2);
  assert.equal(g.ev('Table.chap'), 1, 'свободная игра: глава 1 ещё на карточке');
  assert.equal(g.ev('Table.steps().find(x => !x.d).t'), 'Задание выполнено', 'о вызове ни слова до его экрана (урок 228)');
  assert.equal(g.ev('Table.exRun'), null);
  let n = 120; while (!g.ev('Exam.asking') && n < 60 * 40) { g.ev('if (Spot.on) { Spot.t = 1; Spot.skip(); } tick(1 / 60)'); n++; }
  assert.ok(n < 60 * 14, `плашка — вскоре после главы: ${(n / 60).toFixed(1)} с`);
  assert.equal(g.ev('Table.chap'), 1.5);
  const html = g.ev(`document.getElementById('chal').innerHTML`);
  assert.match(html, /Вызов/); assert.match(html, /Мастерская/); assert.match(html, /Принять вызов/);
  for (let k = 0; k < 120; k++) g.ev('tick(1 / 60)');
  assert.equal(g.ev('Table.exRun'), null, 'пока не нажал — не идёт'); assert.equal(g.ev('Cine.stop'), false, 'паузы нет');
  g.ev('Exam.accept()'); run(g, 2);
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify([Table.exRun.k, Table.exRun.ch])')), ['shop', 1.5], 'нажал — старт, как на других уровнях');
  assert.equal(g.ev(`TB_CH[1.5].exam + ' ' + EXAM_U['m.shop'] + ' ' + Table.examCh(1.5) + ' ' + Table.examCh(1)`), 'm.shop очков true false');
  run(g, 60 * g.ev('TB_EX_T') + 120);
  assert.equal(g.ev('Table.exRun'), null);
  assert.equal(g.ev('Table.exRes.shop'), 0);
  const end = g.ev(`[document.getElementById('cinein').innerHTML, ...Cine.q.map(x => x.html)].join()`);
  assert.match(end, /Вызов не пройден/); assert.match(end, /цель была 7/, 'общий экран итога (урок 336)'); assert.doesNotMatch(end, /Вызов ждёт|кнопка над столом/, 'повтора нет');
  run(g, 60 * 8);
  assert.equal(g.ev('Table.chap'), 2, 'неудача не тупик: следующая глава');
});

test('вызов «Венец» (уроки 263, 271): глицин за TB_CROWN_T с любым путём; рекорд — время, меньше лучше; не успел — «Вызов не пройден», главы кончились; можно пропустить (урок 336)', () => {
  const ready = () => { const g = table(); run(g, 400);
    g.ev(`Object.assign(Table.st, { multi: 1, born: 1, spread: 2, bowls: true }); Table.found.push('H₂O', 'CH₄'); Object.assign(Table.exRes, { shop: 0 });
      for (const f of ['H₂O', 'CH₄']) Table.bars.push(Table.mkBar(tbComp(f), TB_CT, 1, TB_POOL))`);
    return g; };
  assert.match(TB(table(), 'TB_CH[3.5].line'), /один N, два C, два O и пять H\. Куски, собранные до вызова, не в счёт: бери отдельные атомы и то, что родит облако\./, 'на экране вызова — что нужно (урок 271)');
  assert.match(TB(table(), 'TB_CH[3.5].line'), /Бульону он не нужен/, 'и честно: в сырьё он не идёт (урок 336)');
  const g = ready();
  assert.equal(toEx(g, 'crown'), 'crown', 'глава «Рецепт» закрыта — «Венец» сам');
  run(g, 60 * (g.ev('TB_CROWN_T') + 1));
  assert.equal(g.ev('Table.exRes.crown'), 0, 'глицина нет');
  assert.match(g.ev(`[document.getElementById('cinein').innerHTML, ...Cine.q.map(x => x.html)].join()`), /Вызов не пройден[\s\S]*глицин так и не появился/);
  assert.equal(g.ev(`LB.best('m.crown')`), null, 'рекорда нет');
  run(g, 60 * 3);
  assert.notEqual(g.ev('Table.doneAt'), null, 'повтора нет: главы кончились');
  // глицин облака (Штреккер) — тоже путь
  const h = ready();
  toEx(h, 'crown'); run(h, 60 * 20);
  h.ev(`Table.strecker(); (() => { const o = Table.cloud.find(q => !q.dead && q.sp === 'gly'); const [x, y] = W2S(o.x, o.y); Table.mine(o, x, y); })()`); run(h, 2);
  const t1 = h.ev('Table.exRes.crown');
  assert.ok(t1 >= 20 && t1 <= 22, `глицин за ${t1} с`);
  assert.equal(h.ev(`LB.best('m.crown').s`), t1);
  assert.equal(h.ev('Exam.record("m.crown", 12, false, true).rec'), true, 'меньше — новый рекорд');
  assert.equal(h.ev(`LB.best('m.crown').s`), 12);
  // «Пропустить»: вызов не начинается, экрана итога нет, главы кончаются; у «Мастерской» такой кнопки нет
  const s = ready();
  for (let i = 0; i < 60 * 40 && !s.ev('Exam.asking'); i++) run(s, 1);
  assert.match(s.ev(`document.getElementById('chal').innerHTML`), /Пропустить/);
  assert.equal(s.ev('TB_CH[1.5].skip'), undefined);
  s.ev('Exam.pass()'); run(s, 60 * 3);
  assert.equal(s.ev('Table.exRun'), null); assert.equal(s.ev('Table.exRes.crown'), 0);
  assert.notEqual(s.ev('Table.doneAt'), null, 'пропустил — уровень идёт к концу');
});

test('«Венец» (урок 326): собранный обратно из разобранного глицин не в счёт, куски из других рук и отдельные атомы — в счёт', () => {
  const GLY = 'NH₂CH₂COOH';
  // вызов идёт, на ленте один готовый глицин; cutB(связь) — разорвать её у куска стопки, где она есть
  const ready = () => { const g = table(); run(g, 400);
    g.ev(`Object.assign(Table.st, { multi: 1, born: 1, spread: 2, bowls: true }); Table.found.push('H₂O', 'CH₄', '${GLY}'); Object.assign(Table.exRes, { shop: 0 });
      for (const f of ['H₂O', 'CH₄']) Table.bars.push(Table.mkBar(tbComp(f), TB_CT, 1, TB_POOL));
      Table.slots.forEach((s, i) => { if (s && s.p.el.length > 1) Table.slots[i] = null; }); Table.bench.length = 0; Table.cloud.length = 0; Table.putN(tbComp('${GLY}'), 1, 0);
      globalThis.cutB = (s, a, b) => Table.cut(s, Table.slots[s].p.b.findIndex(([i, j]) => [Table.slots[s].p.el[i], Table.slots[s].p.el[j]].sort().join('') === a + b), 1, 1);
      globalThis.big = () => Table.slots.findIndex(s => s && tbHeavyN(s.p) > 1 && tbFreeAll(s.p) > 0);`);
    return g; };
  const won = g => g.ev('Table.exRun ? Table.exRun.m > 0 : Table.exRes.crown > 0');
  const inEx = g => { assert.equal(toEx(g, 'crown'), 'crown'); g.ev('Table.cloud.length = 0'); };
  const inEx2 = g => assert.equal(toEx(g, 'crown'), 'crown'); // облако не трогает
  // отщипнул H и вернул: на ленте
  let g = ready(); inEx(g);
  g.ev(`cutB(fk('${GLY}'), 'H', 'O')`); assert.equal(g.ev(`fk('${GLY}')`), -1, 'глицин разорван');
  g.ev(`Table.join(fk('H'), 0, big(), at(big(), 'O'), 1, 1)`);
  assert.ok(g.ev(`fk('${GLY}')`) >= 0, 'снова целый'); assert.equal(won(g), false, 'не в счёт');
  assert.match(g.ev('Table.floats.map(f => f.txt).join()'), /в нём кусок, собранный до вызова/, 'у места — почему');
  const hud = () => g.ev("Exam.hud(Table, Table.exSpec('crown')).marks.map(m => m.t || m.ic).join()");
  assert.match(hud(), /бери отдельные атомы и новое из облака/, 'на плашке времени — что делать'); run(g, 60 * 9); assert.match(hud(), /^глицин$/, 'и уходит');
  // то же на столе и через облако
  g = ready(); inEx(g);
  g.ev(`Table.place(fk('${GLY}'), 1, 1); (() => { const o = Table.bench[0], bi = o.p.b.findIndex(([i, j]) => o.p.el[i] === 'C' && o.p.el[j] === 'C'); Table.benchCut(0, bi, 1, 1); })()`);
  assert.equal(g.ev('Table.bench.length'), 2, 'две половины');
  g.ev(`Table.benchOut(1, 640, 200); (() => { const o = Table.cloud.find(q => q.own); Table.grab(o, 1, 1); })(); Table.joinIn(big(), at(big(), 'C'), 0, Table.bench[0].p.el.findIndex((e, i) => e === 'C' && tbFree(Table.bench[0].p, i) > 0), 1, 1)`);
  assert.equal(g.ev('tbFormula(Table.bench[0].p)'), GLY, 'целый на столе'); assert.equal(won(g), false, 'и на столе, и через облако — не в счёт');
  // разорвал ещё до вызова
  g = ready(); g.ev(`cutB(fk('${GLY}'), 'H', 'O')`); inEx(g);
  g.ev(`Table.join(fk('H'), 0, big(), at(big(), 'O'), 1, 1)`); assert.equal(won(g), false, 'разорвал до вызова — тоже не в счёт');
  // такой же кусок не из глицина рядом с помеченным — в счёт
  g = ready(); inEx(g);
  g.ev(`cutB(fk('${GLY}'), 'H', 'O'); Table.putN(Table.slots[big()].p, 1, 0); Table.join(fk('H'), 0, big(), at(big(), 'O'), 1, 1)`);
  assert.equal(won(g), true, 'есть непомеченный — тратится он');
  // разобран до атомов и собран заново — честная сборка
  g = ready(); inEx(g);
  g.ev(`for (let k = 0; k < 20; k++) { const s = Table.slots.findIndex(q => q && q.p.el.length > 1); if (s < 0) break; Table.cut(s, 0, 1, 1); }`);
  assert.equal(g.ev('Table.slots.some(q => q && q.p.el.length > 1)'), false, 'одни атомы');
  g.ev(`J('N', 'N', 'H', 'H'); J('·NH', 'N', 'H', 'H'); J('C', 'C', 'H', 'H'); J('·CH', 'C', 'H', 'H'); J('·NH₂', 'N', '·CH₂', 'C')`);
  g.ev(`J('C', 'C', 'O', 'O'); U('·CO', 'C', 'O'); J('O', 'O', 'H', 'H'); J('·CO', 'C', '·OH', 'O'); Table.join(big(), at(big(), 'C'), Table.slots.findIndex((s, i) => s && i !== big() && tbHeavyN(s.p) === 3), 0, 1, 1)`);
  assert.ok(g.ev(`fk('${GLY}')`) >= 0, 'глицин из атомов'); assert.equal(won(g), true, 'из отдельных атомов — в счёт');
  // половины собраны до «Принять вызов» и сцеплены сразу — не в счёт (ревью neon 29.12), карточка такого куска бледная; глицин, ждавший в облаке, тоже
  g = ready(); g.ev(`cutB(fk('${GLY}'), 'C', 'C')`); g.ev('Table.glyOld = {}'); g.ev(`Table.strecker()`); inEx2(g);
  const half = () => g.ev('Table.slots.map((s, i) => s && tbHeavyN(s.p) > 1 ? Table.staleCard(i) : null).filter(x => x !== null).join()');
  assert.equal(half(), 'true,true', 'обе половины помечены');
  g.ev(`(() => { const L = Table.slots.map((s, i) => s && tbHeavyN(s.p) > 1 ? i : -1).filter(i => i >= 0); Table.join(L[0], at(L[0], 'C'), L[1], at(L[1], 'C'), 1, 1); })()`);
  assert.ok(g.ev(`fk('${GLY}')`) >= 0); assert.equal(won(g), false, 'заготовка до вызова — не в счёт');
  g.ev(`Table.grab(Table.cloud.find(o => o.sp === 'gly' && o.old), 1, 1)`); assert.equal(won(g), false, 'глицин, родившийся до вызова, — не в счёт');
  g.ev(`Table.strecker(); Table.grab(Table.cloud.find(o => o.sp === 'gly' && !o.dead), 1, 1)`); assert.equal(won(g), true, 'а родившийся в вызове — в счёт');
  // помеченный кусок ушёл насовсем — метка не достаётся такому же новому
  g = ready(); inEx(g);
  g.ev(`cutB(fk('${GLY}'), 'H', 'O'); globalThis.pc = Table.slots[big()].p; Table.toCloud(big(), 640, 200); Table.cloud.length = 0; Table.oldFix(pc.k); Table.putN(pc, 1, 0); Table.join(fk('H'), 0, big(), at(big(), 'O'), 1, 1)`);
  assert.equal(won(g), true, 'метка ушла вместе с куском');
});

test('урок 326: в идущем вызове сообщение и вспышка «✓ шаг» стоят под плашкой времени, без вызова — на прежнем месте', () => {
  const g = table(); run(g, 400);
  const top = () => { g.ev(`Talk.clear(); msg('Проверка места', 6)`); for (let i = 0; i < 6; i++) { g.ev('render()'); run(g, 1); } return parseFloat(g.ev(`document.getElementById('msg').style.top`)); };
  const free = top(), y0 = g.ev('talkY()');
  g.ev(`Object.assign(Table.st, { multi: 1, born: 1, spread: 2, bowls: true }); Table.found.push('H₂O', 'CH₄'); Object.assign(Table.exRes, { shop: 0 });
    for (const f of ['H₂O', 'CH₄']) Table.bars.push(Table.mkBar(tbComp(f), TB_CT, 1, TB_POOL))`);
  assert.equal(toEx(g, 'crown'), 'crown');
  const t = top(), b = g.ev('Exam.hudB');
  assert.ok(b > 0 && t >= b + 8, `сообщение ${t} ниже плашки ${b}`); assert.ok(g.ev('talkY()') >= b + 20, 'вспышка тоже ниже');
  g.ev('G.T += 1'); assert.ok(g.ev('talkY()') <= Math.max(y0, g.ev('G.H * .33')) && free > 0, 'плашки нет — прежнее место');
});

test('урок 326: связь порвалась под курсором — кадр рисуется, наведение на неё не роняет стол', () => {
  const g = table(); run(g, 200);
  g.ev(`Table.putN(tbComp('CH₃OH'), 1, 0); Table.place(fk('CH₃OH'), 300, 300); Table.putN(tbComp('CH₃OH'), 1, 0); Spot.clear(); Cine.clear()`);
  g.ev(`(() => { const s = fk('CH₃OH'), n = Table.slots[s].p.b.length - 1; Table.hov = { k: 'card', s, b: -1, i: 0, bi: n }; Table.cut(s, n, 1, 1); render(); })()`);
  g.ev(`(() => { const n = Table.bench[0].p.b.length - 1; Table.hov = { k: 'bat', s: -1, b: 0, i: 0, bi: n }; Table.benchCut(0, n, 1, 1); render(); })()`);
});

test('урок 263, плейтест: рождённое — целые молекулы, «крупнее» из его куска; на время вызова лестница «как» и стоп-кадры ждут', () => {
  const g = table();
  run(g, 400);
  g.ev(`Table.found.push('H₂O', 'CH₄'); Table.st.multi = 1`);
  // забранная рождённая вода на столе: к ней не прицепить, разорвал связь — куски тоже рождённые, прицепил C — цель
  const grow = born => { const h = table(); run(h, 400);
    h.ev(`Table.putN(tbComp('H₂O'), 1, 0); ${born ? "Table.bornK.add(tbComp('H₂O').k);" : ''} Table.place(fk('H₂O'), 300, 300); Table.benchCut(0, 0, 1, 1)`);
    h.ev(`(() => { const b = Table.bench.findIndex(o => o.p.el.includes('O')), j = Table.bench[b].p.el.findIndex((e, i) => e === 'O' && tbFree(Table.bench[b].p, i) > 0), s = fk('C'); Table.joinIn(s, at(s, 'C'), b, j, 1, 1); })()`);
    return h.ev(`[Table.st.grew, Table.goals(2).find(x => x.k === 'grew').ok()]`); };
  assert.deepEqual([...grow(true)], [1, 'руками из рождённого'], 'кусок разорванного рождённого — тоже рождённое');
  assert.deepEqual([...grow(false)], [0, ''], 'своя вода — не «из рождённого»');
  // идёт вызов: у шага главы wait (лестницы «как» нет), новое понятие ждёт конца
  assert.equal(toEx(g, 'shop'), 'shop');
  assert.equal(g.ev('Table.steps().find(x => !x.d).wait'), true, 'шаг стоит не от застревания');
  g.ev(`Table.found.push('O₂')`); run(g, 60);
  const cat = () => g.ev(`Spot.had('Каталог') || Spot.q.some(x => /Каталог/.test(x.k)) || (Spot.on && /Каталог/.test(Spot.txt))`);
  assert.equal(cat(), false, 'третье открытие посреди вызова — стоп-кадр «Каталог» ждёт');
  g.ev('Table.exRun.s = 1'); run(g, 60 * (g.ev('TB_EX_T') + 1));
  assert.equal(g.ev('Table.exRun'), null);
  assert.equal(!!g.ev('Table.steps().find(x => !x.d).wait'), false, 'вызов кончился — лестница снова');
  assert.equal(cat(), true, 'после вызова — стоп-кадр «Каталог»');
});

test('вызов «Мастерская»: разная молекула рукой — очко за тяжёлый атом, та же второй раз не в счёт; конец — рекорд и ✦', () => {
  const g = table();
  g.ev(`(() => { const S = Table; S.chap = 2; S.exRun = { k: 'shop', ch: 1.5, t: 0, s: 0, n: 0, c: 0, best: 0, at: -99, cd: 0, m: 0 }; S.exSpec('shop').start(S.exRun); })()`);
  g.ev(`J('H', 'H', 'O', 'O'); J('H', 'H', '·OH', 'O')`); // вода: O — 1 очко
  assert.equal(g.ev('Table.exRun.s + "/" + Table.exRun.n'), '1/1');
  g.ev(`J('H', 'H', 'O', 'O'); J('H', 'H', '·OH', 'O')`); // вода ещё раз — не в счёт
  assert.equal(g.ev('Table.exRun.s + "/" + Table.exRun.n'), '1/1', 'та же молекула второй раз — не в счёт');
  g.ev(`J('H', 'H', 'C', 'C'); J('H', 'H', '·CH', 'C'); J('H', 'H', '·CH₂', 'C'); J('O', 'O', 'H', 'H'); J('·CH₃', 'C', '·OH', 'O')`); // метанол: C и O — 2 очка
  assert.equal(g.ev('Table.exRun.s + "/" + Table.exRun.n'), '3/2');
  assert.equal(g.ev('Table.exMade.has("CH₃OH")'), true);
  const kn = g.ev('Table.kn');
  g.ev(`Table.exRun.s = TB_SHOP_NEED; Exam.end(Table, Table.exSpec('shop'))`);
  assert.equal(g.ev('Table.exRes.shop'), 7, 'норма 7: вода, O₂ и N₂ дают пять (ревью neon 29.12)');
  assert.equal(g.ev('Table.kn') - kn, 7, 'очки вызова — ✦');
});

test('каталог: с третьего открытия после стоп-кадра (урок 263); широкий — столбец, тесно — значок «каталог N/25», клик раскрывает и закрывает', () => {
  const g = table();
  g.ev(`Known.add('spot:Каталог'); Table.found.push('H₂O', 'CH₄')`);
  assert.equal(g.ev('Table.catGeo()'), null, 'два открытия — каталога нет');
  g.ev(`Table.found.push('NH₃')`);
  g.ev(`G.W = 1280; G.H = 800`);
  const wide = JSON.parse(g.ev('JSON.stringify(Table.catGeo())'));
  assert.equal(wide.narrow, false, 'на 1280 × 800 — столбец');
  const gg = JSON.parse(g.ev('JSON.stringify(Table.geo())'));
  assert.ok(wide.x > gg.bench[0] + gg.bench[2], 'столбец правее стола');
  assert.equal(g.ev(`Table.catAt(${wide.x + 15}, ${wide.y + 26 + wide.rh / 2})`), 0, 'первая клетка — H₂');
  g.ev(`G.W = 800; G.H = 600`);
  assert.equal(g.ev('Table.catTight()'), true, 'на 800 × 600 столбец налез бы на карточку задания — значок');
  const C = JSON.parse(g.ev('JSON.stringify(Table.catGeo())'));
  const [x, y, w, h] = C.chip;
  g.ev(`mouse.has = true; mouse.x = ${x + w / 2}; mouse.y = ${y + h / 2}; mouse.down = true; mouse.clicked = true`); run(g, 2); g.ev('mouse.down = false'); run(g, 2);
  assert.equal(g.ev('Table.catOpen'), true, 'клик по значку раскрыл список');
  g.ev(`mouse.x = 100; mouse.y = 300; mouse.down = true; mouse.clicked = true`); run(g, 2); g.ev('mouse.down = false'); run(g, 2);
  assert.equal(g.ev('Table.catOpen'), false, 'клик по списку закрыл его');
});

// ---------- урок 267: семь находок neon (REVIEW_NEON_8.md §2) ----------
// вход из «Атомов» с атомами Zs (все твои): уровень «Молекулы» с замками на непринесённое
function fromAtoms(Zs) {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'atoms') g.ev('advance(); G.trans = 99');
  g.ev('Cine.clear(); Spot.clear()'); g.step(60);
  g.ev(`(() => { const S = G.stage; for (const i of S.ions) i.dead = true;
    S.ions = ${JSON.stringify(Zs)}.map((Z, k) => { const i = S.ion(Z, P.x + k * 3, P.y, 1); i.ne = Z; i.mine = true; return i; }); })()`);
  g.ev('advance(); G.trans = 99; Cine.clear(); Spot.clear(); G.prev = null'); // итоги «Атомов» закрыты: уровень живёт
  return g;
}
const bowlStep = g => JSON.parse(g.ev('JSON.stringify(Table.steps().find(s => s.ch === 3))'));
test('атомы сверх цели «Атомов» (урок 336): каждый — ещё CARRY_K в стопку, потолка нет', () => {
  const n = (g, e) => g.ev(`(Table.slots.find(s => s && s.p.k === tbMk(['${e}'], []).k) || { n: 0 }).n`);
  const base = [1, 1, 6, 7, 8, 15, 16], K = TB(table(), 'CARRY_K.molecules');
  const a = fromAtoms(base), b = fromAtoms([...base, 6, 15]), c = fromAtoms([...base, ...Array(20).fill(6)]);
  assert.deepEqual([n(a, 'C'), n(a, 'P')], [K, K]);
  assert.deepEqual([n(b, 'C'), n(b, 'P'), n(b, 'N')], [2 * K, 2 * K, K], 'лишние C и P');
  assert.equal(n(c, 'C'), 21 * K, 'двадцать лишних — все в стопке');
  assert.equal(c.ev('Table.brought.C'), 21 * K);
});

const freeB = g => JSON.parse(g.ev('JSON.stringify(Table.bowls().map(x => x.free))'));
const lifeFree = g => JSON.parse(g.ev(`JSON.stringify(['b', 's', 'p', 'w'].map(k => Table.lifeFree(k)))`));

test('урок 267: вход без C — основания и сахар «принесёт берег», третья миска — фосфат или вода; «Дальше» достижима', () => {
  const g = fromAtoms([1, 8, 8, 8, 7, 15]);
  assert.equal(g.ev('G.stage === Table'), true);
  assert.equal(g.ev('[...Table.locked].join()'), 'C,S');
  assert.deepEqual(lifeFree(g), [true, true, false, false], 'всё с основаниями и сахаром — с углеродом');
  assert.equal(g.ev('Table.lifeNeed().join()'), 'p', '«Дальше» ждёт только фосфат');
  g.ev('Table.chap = 3; Table.update(1 / 60, true)');
  let st = bowlStep(g);
  assert.deepEqual(freeB(g), [true, true, false, false]);
  assert.deepEqual([st.pr, st.d], [2, false], 'две миски полны сами: одной не хватает');
  assert.equal(g.ev(`Table.spreadNo(tbComp('HPO₃')) + '|' + Table.spreadNo(tbComp('H₂O'))`), '|', 'HPO₃ и воду пустить в мир можно');
  assert.match(g.ev(`Table.spreadNo(tbComp('HCN'))`), /C ты не принёс/, 'HCN — нет');
  assert.equal(g.ev('Table.goOn'), false);
  g.ev(`Table.bars.push(Table.mkBar(tbComp('HPO₃'), TB_CT, 1, TB_POOL)); Table.update(1 / 60, true)`);
  st = bowlStep(g);
  assert.equal(st.d, true, 'HPO₃ в мире — третья миска: глава закрыта');
  assert.equal(g.ev('Table.goOn'), true, 'и кнопка «Дальше» есть');
});

test('урок 267: вход без O — сахар, фосфат и вода «принесёт берег», глава «Рецепт» полна сама; «Дальше» — от HCN', () => {
  const g = fromAtoms([1, 6, 6, 7, 7]);
  assert.equal(g.ev('[...Table.locked].join()'), 'O,P,S');
  assert.deepEqual(lifeFree(g), [false, true, true, true]);
  assert.equal(g.ev('Table.lifeNeed().join()'), 'b');
  g.ev('Table.chap = 3; Table.update(1 / 60, true)');
  const st = bowlStep(g);
  assert.deepEqual(freeB(g), [false, true, true, true]);
  assert.equal(st.d, true, 'три миски из четырёх полны сами');
  assert.equal(g.ev(`Table.spreadNo(tbComp('HCN'))`), '', 'HCN пустить в мир можно: H, C и N принесены');
  assert.equal(g.ev('Table.goOn'), false, 'сырья на основания ещё нет');
  g.ev(`Table.bars.push(Table.mkBar(tbComp('HCN'), TB_CT, 1, TB_POOL)); Table.update(1 / 60, true)`);
  assert.equal(g.ev('Table.goOn'), true, 'HCN в мире — кнопка «Дальше»');
});

test('урок 267: без N — основания «принесёт берег» (HCN и формамид с азотом); нужны сахар и фосфат', () => {
  const g = table();
  g.ev(`Table.locked = new Set(['N'])`);
  assert.deepEqual(lifeFree(g), [true, false, false, false]);
  assert.equal(g.ev('Table.lifeNeed().join()'), 's,p');
  assert.deepEqual(freeB(g), [true, false, false, false]);
  g.ev('Table.chap = 3; Table.update(1 / 60, true)');
  assert.equal(bowlStep(g).pr, 1);
});

test('урок 267: очки сырья — в миг «Дальше», а не на конце глав', () => {
  const g = table();
  run(g, 120);
  g.ev(`Table.cheat(); Table.chap = 2; Table.cheat(); Table.chap = 3; Table.st.bowls = true; Object.assign(Table.exRes, { crown: 0 })`);
  g.ev('globalThis.__sc = []; const a0 = addScore; addScore = n => { __sc.push(n); a0(n); }'); // очки по одному начислению
  run(g, 60);
  assert.notEqual(g.ev('Table.doneAt'), null, 'три миски — главы пройдены');
  assert.equal(g.ev('__sc.every(n => n === STEP_PTS)'), true, 'на конце глав — только вехи шагов, очков сырья нет: ' + g.ev('__sc.join()'));
  assert.equal(g.ev('Table.ptsN'), null);
  g.ev(`for (const f of ['HCN', 'H₂CO', 'HPO₃']) Table.bars.push(Table.mkBar(tbComp(f), TB_CT, 1, TB_POOL))`); run(g, 2);
  const pts = g.ev('Table.rawPtsN()');
  assert.ok(pts > 0);
  g.ev('__sc.length = 0; Spot.clear(); Table.next()');
  assert.equal(g.ev('Table.ptsN'), pts);
  assert.equal(g.ev('__sc[0]'), pts * TB(g, 'TB_RAW_PTS'), 'очки сырья — при выходе, первым начислением');
});

test('урок 267: стоп-кадры ждут вызова — с урока 321 общее правило ядра, Spot.waits()', () => {
  const g = table(); g.ev('Spot.gap = SPOT_GAP; Beat.tape = -9');
  assert.equal(g.ev('Spot.waits()'), false);
  g.ev(`Table.exRun = { k: 'shop', ch: 1.5, t: 0, s: 0, n: 0, c: 0, best: 0, at: -99, cd: 0, m: 0 }`);
  assert.equal(g.ev('Spot.waits()'), true, 'exRun');
  g.ev('Table.exRun = null');
  assert.equal(g.ev('Spot.waits()'), false);
});

test('урок 267: «Мастерская» без очка — по часам «Вызов не пройден», рекорда нет; повтора нет, уровень идёт дальше (урок 271)', () => {
  const g = table();
  run(g, 400);
  g.ev(`Table.found.push('H₂O', 'CH₄'); Table.st.multi = 1`);
  assert.equal(toEx(g, 'shop'), 'shop');
  const left = g.ev(`Exam.hud(Table, Table.exSpec('shop')).left`);
  assert.ok(left > TB(g, 'TB_EX_T') - 1 && left <= TB(g, 'TB_EX_T'), `часы идут: ${left}`);
  run(g, 60 * TB(g, 'TB_EX_T') + 30);
  assert.equal(g.ev('Table.exRun'), null, 'время вышло — вызов кончился, хоть очков 0');
  assert.equal(g.ev('Table.exRes.shop'), 0);
  assert.equal(g.ev(`LB.best('m.shop')`), null, 'рекорда 0 нет');
  const html = g.ev(`document.getElementById('cinein').innerHTML`);
  assert.match(html, /Вызов не пройден/); assert.match(html, /Мастерская/); assert.match(html, /разных молекул 0: счёт 0/);
  assert.equal(g.ev('Table.chDone(1.5)'), true, 'шаг вызова сделан: дальше глава 2');
});

test('урок 267: очки сырья — шкалы атомов и соединений каталога; H₂ и обрывки — 0, сырьё «Органики» то же', () => {
  const g = table();
  const n0 = g.ev('Table.rawPtsN()'), raw0 = g.ev('Table.rawSum()');
  assert.equal(n0, raw0, 'с титула — атомы: очки и сырьё совпадают');
  g.ev(`for (const f of ['H₂', '·OH']) Table.bars.push(Table.mkBar(tbComp(f), TB_CT, 1, TB_POOL))`);
  assert.equal(g.ev('Table.rawPtsN()'), n0, 'H₂ и обрывок очков не дают');
  assert.ok(g.ev('Table.rawSum()') > raw0, 'а в сырьё идут, как было');
  g.ev(`Table.bars.push(Table.mkBar(tbComp('H₂O'), TB_CT, 1, TB_POOL))`);
  assert.equal(g.ev('Table.rawPtsN()'), n0 + TB(g, 'TB_RAW'), 'вода — молекула каталога: TB_RAW единиц за тяжёлый атом');
});

test('урок 267: «Молния» — правило, не опыт Миллера', () => {
  const src = readFileSync(new URL('../js/s3_table.js', import.meta.url), 'utf8');
  assert.match(src, /В мире есть N₂ и CH₄, и в облаке бьёт молния: из них получается циановодород HCN\./);
  assert.doesNotMatch(src, /опыте Миллера/);
});
