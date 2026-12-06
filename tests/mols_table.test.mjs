// Уровень 6 «Молекулы» — стол элементов (автор 05.12, уроки 234–235; правда — design/6_molecules.md): сцепление по свободным
// связям, обрывки и изомеры, кратная связь кликом, разрыв, сырьё из шкал (котла нет, урок 254), законы — карточка в «Закон», сваренное в облаке (урок 238),
// перенос из «Атомов», конец без часов и сырьё в «Органику». Прежний уровень с рогаткой — loadGame({ mol0: true }).
import test from 'node:test';
import assert from 'node:assert/strict';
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
const run = (g, n) => { for (let k = 0; k < n; k++) g.ev('if (Cine.stop) Cine.skip(); if (Spot.on) { Spot.t = 1; Spot.skip(); } tick(1 / 60)'); };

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

test('котла нет: сырьё «Органики» — шкалы на конце; фосфор — фосфат, соединение — по тяжёлым атомам (урок 254)', () => {
  const g = table();
  assert.equal(g.ev('typeof Table.potNo'), 'undefined', 'котла нет');
  assert.equal(g.ev('Table.rawSum()'), 5 * TB(g, 'TB_RAW'), 'C, N, O, P, S по полной — по TB_RAW, водород не в счёт');
  const L = g.ev(`Table.rawList().map(x => x.f).join(' ')`);
  assert.equal(L, 'C C N N O O HPO₃ HPO₃ S S');
  g.ev(`Table.bars.push(Table.mkBar(tbComp('NH₂CH₂COOH'), TB_CT, 1, TB_POOL)); Table.dip('C', 25)`);
  assert.equal(g.ev('Table.rawSum()'), 4 * 2 + 0 + 5 * 2, 'глицин — по два за тяжёлый атом; C на дне — round(0,1 × 2) = 0');
  assert.equal(g.ev(`Table.steps0().find(s => s.k === 'Сырьё').t`), `Два соединения в мире · сырьё ${4 * 2 + 5 * 2}`);
});

test('законы (урок 238): карточка в «Закон» — цена 10, 15, 20…; атом — «Приток»; водород нельзя; не больше четырёх; образец остаётся', () => {
  const g = table();
  g.ev(`J('H','H','O','O'); J('H','H','·OH','O')`);
  assert.equal(g.ev('Table.mCost()'), TB(g, 'TB_COST'));
  assert.match(g.ev(`Table.lawNo(Table.slots[fk('H')].p)`), /водорода/);
  g.ev(`Table.teachLaw(fk('O'), 1, 1)`);
  assert.equal(g.ev('Table.res.size'), 1); assert.equal(g.ev('Table.spent'), 10);
  assert.equal(g.ev(`Table.lawName(Table.slots[fk('O')].p)`), 'Приток');
  assert.equal(g.ev(`fk('O') >= 0 && fk('H₂O') >= 0`), true, 'образец остался на столе');
  assert.match(g.ev(`Table.lawNo(Table.slots[fk('O')].p)`), /уже есть/);
  assert.match(g.ev(`Table.lawNo(Table.slots[fk('H₂O')].p)`), /нужно 15 ✦/);
  g.ev(`Table.kn = 500; Table.teachLaw(fk('H₂O'), 1, 1); Table.teachLaw(fk('C'), 1, 1); Table.teachLaw(fk('N'), 1, 1)`);
  assert.equal(g.ev('Table.spent'), 10 + 15 + 20 + 25);
  assert.equal(g.ev('Table.lawsOn().length'), 4);
  assert.match(g.ev(`Table.lawNo(Table.slots[fk('·OH')]?.p || tbMk(['S'], []))`), /не больше 4/);
  assert.equal(g.ev('Table.shopItems().length'), 0, 'в лавке законов нет: только «Дальше» в конце');
});

test('законы рождают своё в облаке и свободных атомов не трогают; несобранного не больше TB_POOL; забрать кликом и зажав', () => {
  const g = table();
  g.ev(`J('H','H','O','O'); J('H','H','·OH','O'); Table.kn = 500; Table.teachLaw(fk('O'), 1, 1); Table.teachLaw(fk('H₂O'), 1, 1)`);
  const freeO = () => g.ev(`Table.cloud.filter(o => Table.isAtom(o, 'O')).length`);
  run(g, 60 * 40);
  assert.equal(g.ev(`Table.cloud.filter(o => !o.dead && o.law === tbMk(['O'], []).k).length`), TB(g, 'TB_POOL'), 'кислорода закона — до TB_POOL, дальше ждёт');
  assert.equal(g.ev(`Table.cloud.filter(o => !o.dead && o.law === tbComp('H₂O').k).length`), TB(g, 'TB_POOL'));
  assert.ok(freeO() >= 1, 'свободный кислород облака на месте');
  const kn = g.ev('Table.kn'); assert.ok(kn > 500 - 25, 'законы платят ✦');
  const n0 = g.ev(`Table.slots[fk('H₂O')].n`);
  g.ev(`(() => { const o = Table.cloud.find(o => !o.dead && o.law === tbComp('H₂O').k); const [x, y] = W2S(o.x, o.y); Table.mine(o, x, y); })()`);
  assert.equal(g.ev(`Table.slots[fk('H₂O')].n`), n0 + 1, 'кликом — на стол, в стопку');
  assert.equal(g.ev('Table.st.took'), 1, 'шаг «Забрать сваренное»');
  // зажать кусок облака и потянуть — он уже в руке; отпустить на атоме C стола — связь C–O
  run(g, 30);
  const r = g.ev(`(() => { const o = Table.cloud.find(o => !o.dead && o.law === tbMk(['O'], []).k); let [x, y] = W2S(o.x, o.y);
    mouse.has = true; mouse.x = x; mouse.y = y; mouse.down = true; mouse.clicked = true; tick(1 / 60); mouse.x += 20; tick(1 / 60);
    const inHand = !!Table.drag; const B = Table.cardPts(fk('C')).pts[0];
    for (let k = 1; k <= 6; k++) { mouse.x += (B[0] - mouse.x) * k / 6; mouse.y += (B[1] - mouse.y) * k / 6; tick(1 / 60); }
    mouse.x = B[0]; mouse.y = B[1]; tick(1 / 60); mouse.down = false; tick(1 / 60); return [inHand, fk('·CO') >= 0 || fk('·OC') >= 0, show()]; })()`);
  assert.equal(r[0], true, 'зажал и потянул — кусок в руке');
  assert.equal(r[1], true, 'отпустил на углероде — связь: ' + r[2]);
});

test('законы: карточку мышью в «Закон» — закон куплен; на столе сразу видно цену', () => {
  const g = table();
  g.ev(`J('H','H','O','O'); J('H','H','·OH','O'); Table.chap = 2`);
  run(g, 30);
  const v = g.ev(`(() => { const A = Table.cardPts(fk('H₂O')).pts[0], L = Table.geo().law, B = [L[0] + L[2] / 2, L[1] + L[3] / 2];
    mouse.has = true; mouse.x = A[0]; mouse.y = A[1]; mouse.down = true; mouse.clicked = true; tick(1 / 60);
    for (let k = 1; k <= 8; k++) { mouse.x = A[0] + (B[0] - A[0]) * k / 8; mouse.y = A[1] + (B[1] - A[1]) * k / 8; tick(1 / 60); }
    const v = Table.verdict(); mouse.down = false; tick(1 / 60); return JSON.stringify(v); })()`);
  assert.deepEqual(JSON.parse(v), ['закон «Синтез H₂O» · 10 ✦', true]);
  assert.equal(g.ev(`Table.res.has(tbComp('H₂O').k)`), true);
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
  assert.match(g.ev(`Table.lawNo(tbComp('H₂S'))`), /S ты не принёс/, 'закон с серой не учится');
  assert.equal(g.ev(`Table.lawNo(tbComp('H₂O'))`), '');
});

test('конец без часов: все шаги — «Дальше» в лавке, уровень ждёт; сырьё из шкал уходит в «Органику»', () => {
  const g = table();
  run(g, 120);
  g.ev('Table.cheat(); Table.chap = 4; Table.cheat()');
  run(g, 240);
  assert.notEqual(g.ev('Table.doneAt'), null);
  assert.equal(g.ev('G.stage === Table'), true, 'сам не уходит');
  assert.equal(g.ev('Table.shopItems()[0].k'), 'next');
  g.ev('Table.buy(0)');
  run(g, 600);
  assert.equal(g.ev('G.stage.key'), 'organics');
  assert.equal(g.ev('G.stage.fromSoup'), 14, 'C, N, O, P, S по 2 и шкалы H₂O и CH₄ по 2');
  assert.equal(g.ev('G.stage.phos'), 2);
});

test('мышь: зажать атом, отпустить на другом — связь; клик по связи — двойная; правая кнопка — разрыв', () => {
  const g = table();
  run(g, 30);
  const drag = (a, b) => g.ev(`(() => { const A = ${a}, B = ${b}; mouse.has = true; mouse.x = A[0]; mouse.y = A[1]; mouse.down = true; mouse.clicked = true; tick(1 / 60);
    for (let k = 1; k <= 8; k++) { mouse.x = A[0] + (B[0] - A[0]) * k / 8; mouse.y = A[1] + (B[1] - A[1]) * k / 8; tick(1 / 60); }
    const v = Table.verdict(); mouse.down = false; tick(1 / 60); return JSON.stringify(v); })()`);
  drag(`Table.cardPts(fk('O')).pts[0]`, `Table.cardPts(fk('O')).pts[0]`);
  assert.equal(g.ev(`fk('·O₂') >= 0`), false, 'без сдвига — клик, а не связь');
  assert.equal(g.ev(`Table.bench.map(o => tbFormula(o.p)).join()`), 'O', 'клик по карточке — кусок лёг на экспериментальный стол (урок 255)');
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

test('урок 240: шаги CO₂, HCN, «Каталог: 12 открытий»; вызов «Мастерская» — глава 4.5, перед ним «Задание выполнено»', () => {
  const g = table();
  const st = JSON.parse(g.ev(`JSON.stringify(Table.steps0().map(s => [s.t, s.ch, !!s.wait]))`));
  const at = t => st.find(s => s[0].startsWith(t));
  assert.equal(at('Собрать углекислый газ')[1], 3);
  assert.equal(at('Собрать циановодород')[1], 4);
  assert.equal(at('Каталог: 12')[1], 4);
  assert.deepEqual(at('Мастерская'), ['Мастерская: разные молекулы за 60 с', 4.5, true], 'вызов — последний шаг, глава 4.5');
  assert.equal(st[st.length - 1][0].startsWith('Мастерская'), true);
  assert.equal(g.ev(`TB_CH[4.5].exam + ' ' + EXAM_U['m.shop'] + ' ' + Table.examCh(4.5) + ' ' + Table.examCh(4)`), 'm.shop очков true false');
  // всё до вызова сделано, экран ещё не показан — шаг «Задание выполнено» без слова о вызове
  g.ev(`(() => { const S = Table; S.chap = 4; for (const f of COMP.map(x => x.f).slice(0, 16)) if (!S.found.includes(f)) S.found.push(f);
    Object.assign(S.st, { bonds: 9, frag: 1, dbl: 1, tri: 1, mined: 1, took: 1, spread: 2 }); S.laws.set('a', {}); S.laws.set('b', {}); S.res.add('a'); S.res.add('b');
    for (const f of ['CO₂', 'HCN', 'HCONH₂', CROWN]) if (!S.found.includes(f)) S.found.push(f);
    })()`);
  const cur = JSON.parse(g.ev(`JSON.stringify(Table.steps().find(s => !s.d) || null)`));
  assert.deepEqual([cur.t, cur.ch], ['Задание выполнено', 4.5]);
});

test('вызов «Мастерская»: разная молекула рукой — очко за тяжёлый атом, та же второй раз не в счёт; конец — рекорд и ✦', () => {
  const g = table();
  g.ev(`(() => { const S = Table; S.chap = 4.5; S.exRun = { k: 'shop', ch: 4.5, t: 0, s: 0, n: 0, c: 0, best: 0, at: -99, cd: 0, m: 0 }; S.exSpec().start(S.exRun); })()`);
  g.ev(`J('H', 'H', 'O', 'O'); J('H', 'H', '·OH', 'O')`); // вода: O — 1 очко
  assert.equal(g.ev('Table.exRun.s + "/" + Table.exRun.n'), '1/1');
  g.ev(`J('H', 'H', 'O', 'O'); J('H', 'H', '·OH', 'O')`); // вода ещё раз — не в счёт
  assert.equal(g.ev('Table.exRun.s + "/" + Table.exRun.n'), '1/1', 'та же молекула второй раз — не в счёт');
  g.ev(`J('H', 'H', 'C', 'C'); J('H', 'H', '·CH', 'C'); J('H', 'H', '·CH₂', 'C'); J('O', 'O', 'H', 'H'); J('·CH₃', 'C', '·OH', 'O')`); // метанол: C и O — 2 очка
  assert.equal(g.ev('Table.exRun.s + "/" + Table.exRun.n'), '3/2');
  assert.equal(g.ev('Table.exMade.has("CH₃OH")'), true);
  const kn = g.ev('Table.kn');
  g.ev('Exam.end(Table, Table.exSpec())');
  assert.equal(g.ev('Table.exRes.shop'), 3);
  assert.equal(g.ev('Table.kn') - kn, 3, 'очки вызова — ✦');
});

test('каталог: с главы 4 после стоп-кадра; широкий — столбец, тесно — значок «каталог N/25», клик раскрывает и закрывает', () => {
  const g = table();
  assert.equal(g.ev('Table.catGeo()'), null, 'до главы 4 каталога нет');
  g.ev(`Table.chap = 4; Known.add('spot:Каталог')`);
  g.ev(`G.W = 1280; G.H = 800`);
  const wide = JSON.parse(g.ev('JSON.stringify(Table.catGeo())'));
  assert.equal(wide.narrow, false, 'на 1280 × 800 — столбец');
  const gg = JSON.parse(g.ev('JSON.stringify(Table.geo())'));
  assert.ok(wide.x > gg.law[0] + gg.law[2], 'столбец правее «Закона»');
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
