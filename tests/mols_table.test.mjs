// Уровень 6 «Молекулы» — стол элементов (автор 05.12, уроки 234–235; правда — design/6_molecules.md): сцепление по свободным
// связям, обрывки и изомеры, кратная связь кликом, разрыв, котёл, законы «Синтез» (не больше трёх, замок на непринесённое),
// перенос из «Атомов», конец без часов и бульон в «Органику». Прежний уровень с рогаткой — loadGame({ mol0: true }).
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
const run = (g, n) => { for (let k = 0; k < n; k++) g.ev('if (Cine.stop) Cine.skip(); if (Spot.on) { Spot.t = 1; Spot.skip(); } tick(1 / 60)'); };

test('стол: с титула — стартовый набор и водород, замков нет', () => {
  const g = table();
  assert.equal(g.ev('G.stage === Table && Table.key'), 'molecules');
  assert.equal(g.ev('show()'), 'H×10 C×4 N×3 O×6 P×2 S×1');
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

test('котёл: только готовое, без H₂; десять, сверх — фосфат и сера, пока их ждёт шаг', () => {
  const g = table();
  assert.equal(g.ev(`Table.potNo(tbMk(['O', 'H'], [[0, 1, 1]]), 'hand')`), 'в котёл только готовое');
  assert.equal(g.ev(`Table.potNo(tbComp('H₂'), 'hand')`), 'H₂ в котёл не идёт');
  g.ev(`for (let k = 0; k < M_SOUP; k++) Table.toSoup(tbComp('H₂O'), COMP.find(x => x.f === 'H₂O'), 'hand', false)`);
  assert.equal(g.ev(`Table.potNo(tbComp('H₂O'), 'hand')`), 'котёл полон');
  assert.equal(g.ev(`Table.potNo(tbComp('HPO₃'), 'hand')`), '', 'фосфат — сверх десяти');
  assert.equal(g.ev(`Table.potNo(tbComp('H₂S'), 'hand')`), '');
  assert.equal(g.ev(`Table.soupVal(tbComp('H₂O'), false, false)`), 30, 'ценность как у прежних «Молекул»');
  assert.equal(g.ev(`Table.soupVal(tbComp('H₂O'), true, false)`), 45, 'искра твоей звезды');
});

test('законы: в лавке с главы 3, только открытое руками; работают не больше трёх; N₂ варится из облака', () => {
  const g = table();
  g.ev(`J('H','H','O','O'); J('H','H','·OH','O'); J('N','N','N','N'); U('·N₂','N','N'); U('·N₂','N','N'); J('O','O','O','O'); U('·O₂','O','O')`);
  g.ev('Table.chap = 2');
  assert.equal(g.ev('Table.shopItems().length'), 0, 'до главы «Законы» законов нет');
  g.ev('Table.chap = 3; Table.kn = 500');
  assert.deepEqual(g.ev(`JSON.stringify(Table.shopItems().map(i => i.f).sort())`), JSON.stringify(['H₂O', 'N₂', 'O₂'].sort()));
  g.ev(`(() => { for (const f of ['N₂', 'H₂O', 'O₂']) Table.buy(Table.shopItems().findIndex(i => i.f === f)); })()`);
  assert.equal(g.ev('Table.lawsOn().length'), 3);
  g.ev(`Table.found.push('CH₄')`);
  g.ev(`Table.buy(Table.shopItems().findIndex(i => i.f === 'CH₄'))`);
  assert.equal(g.ev(`Table.res.has('CH₄')`), false, 'четвёртый не покупается');
  g.ev(`Table.uniOff.add('O₂'); Table.uniOff.add('H₂O'); for (const o of Table.cloud) o.dead = true; Table.cloud = []`);
  run(g, 60 * 30);
  assert.ok(g.ev(`Table.st.auto`) > 0, 'закон N₂ сварил: в облаке держится два азота');
  assert.ok(g.ev(`Table.soupList.some(x => x.f === 'N₂' && x.src === 'auto')`), 'сваренное долетело в котёл');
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
  g.ev(`Table.found.push('H₂S', 'H₂O'); Table.chap = 3; G.prev = null`);
  assert.deepEqual(g.ev(`JSON.stringify(Table.shopItems().map(i => i.f))`), JSON.stringify(['H₂O']), 'закон с серой не продаётся');
});

test('конец без часов: все шаги — «Дальше» в лавке, уровень ждёт; бульон уходит в «Органику»', () => {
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
  assert.equal(g.ev('G.stage.fromSoup'), 10);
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

test('стол прямо над лавкой: ниже середины, низ у места лавки, с лавкой и без неё — на одном месте (урок 236)', () => {
  const g = table();
  run(g, 30);
  const r = JSON.parse(g.ev(`JSON.stringify((() => { const a = Table.geo(), y0 = a.y; Table.chap = 3; Table.found.push('H₂O'); Table.renderShop(byId('shop')); const b = Table.geo(); return { y0, y1: b.y, bot: a.y + a.h, H: G.H, place: G.H - TB_SHOP_H }; })())`));
  assert.ok(r.y0 > r.H / 2 - 200 && r.bot > r.H / 2, `стол ниже середины: низ ${r.bot} из ${r.H}`);
  assert.ok(r.place - r.bot <= 60 && r.place - r.bot >= 0, `низ стола у места лавки: ${r.bot} и ${r.place}`);
  assert.equal(r.y1, r.y0, 'лавка появилась — стол не прыгнул');
});
