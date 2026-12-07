// Просьбы 28.11 (урок 63): что поймал — словами в детекторе; не получилось — объяснить стоп-кадром (один раз на причину);
// в кодексе — рецепты; в главе «Распады» — провести через кодекс (выбрать c: «создай сам») и, если закон не сформирован, в лавку,
// добавив недостающие ✦.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const lit = () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light); g.ev('Cine.clear(); Spot.clear()');
  return g;
};
// элементы страницы для стоп-кадра с целью-элементом (в харнессе их нет — у всех нулевой размер)
const els = g => g.ev(`document.querySelector = q => ({ getBoundingClientRect: () => ({ left: 40, top: 40, right: 140, bottom: 80, width: 100, height: 40 }) })`);

test('детектор: что поймано — словами («γ фотон», два одинаковых — «два фотона»)', () => {
  const g = lit(); g.ev(`Codex.see('ph'); Codex.see('g'); Cine.clear()`);
  const t = g.ev(`(() => { const S = G.stage, a = S.mk('ph', false, P.x, P.y, 0, S.T), b = S.mk('ph', false, P.x, P.y, 1, S.T), c = S.mk('g', false, P.x, P.y, 2, S.T);
    const one = S.capTxt({ cap: [a] }), two = S.capTxt({ cap: [a, b] }), mix = S.capTxt({ cap: [a, c] }); return [one, two, mix]; })()`);
  assert.equal(t[0], 'в детекторе: γ фотон · нужен второй');
  assert.equal(t[1], 'в детекторе: γ + γ · два фотона');
  assert.equal(t[2], 'в детекторе: γ фотон + g глюон');
});

// урок 227 (автор 05.12: «давай попробуем по твоему списку как ты предлагаешь с паузами»): неудача — надпись у места, без паузы, каждый раз
test('неудача: ⚡ не хватило, клетка закрыта, ✦ не хватает — надпись с причиной, без паузы; та же — не чаще CAP_CD', () => {
  const g = lit();
  const caps = () => g.ev('G.stage.capts.map(q => q.txt).join("|")');
  g.ev('G.stage.noEnergy()'); g.play(1);
  assert.equal(g.ev('Spot.on'), false, 'без паузы');
  assert.match(caps(), /не хватает ⚡/);
  g.ev(`G.stage.whySpot('c: сначала s', P.x, P.y)`); g.play(1);
  assert.match(caps(), /родить c, сначала открой s[\s\S]*по порядку/);
  g.ev(`G.stage.whySpot('t: нужен удар сильнее: 3⚡', P.x, P.y)`); g.play(1);
  assert.match(caps(), /t тяжелее, чем может родить этот удар[\s\S]*3⚡ на кольце/);
  assert.equal(g.ev('G.stage.capts.length'), 2, 'на экране не больше двух надписей');
  g.ev(`G.stage.kn = G.stage.spent; G.stage.buy(0)`); g.play(1);
  assert.match(caps(), /не хватает ✦: нужно/);
  assert.equal(g.ev('Spot.on || Spot.q.length > 0'), false, 'ни одного кадра');
  assert.equal(g.ev(`G.stage.whySpot('слабый удар', P.x, P.y)`), true);
  assert.equal(g.ev(`G.stage.whySpot('слабый удар', P.x, P.y)`), false, 'та же надпись сразу — нет (CAP_CD)');
  g.ev('G.T += CAP_CD + .1');
  assert.equal(g.ev(`G.stage.whySpot('слабый удар', P.x, P.y)`), true, 'через CAP_CD — снова');
  g.step(Math.ceil(60 * (g.ev('CAP_T') + .1)));
  assert.equal(g.ev('G.stage.capts.some(q => /^слабый удар/.test(q.txt))'), false, 'надпись живёт CAP_T с');
});

test('кодекс: у частицы — рецепт; у поколения II до открытия сила удара не названа', () => {
  const g = lit();
  g.ev(`['u', 'd', 'e', 'g'].forEach(k => Codex.see(k)); Cine.clear()`);
  const row = g.ev(`CX.sm.items().find(it => it.k === 'u').rows.find(r => r[0] === 'создать')[1]`);
  assert.equal(row, 'γ + g · ⚡');
  assert.match(g.ev(`CX.sm.items().find(it => it.k === 'c').how`), /γ \+ g · силу удара подбери/);
  g.ev(`Codex.see('c'); Cine.clear()`);
  assert.equal(g.ev(`CX.sm.items().find(it => it.k === 'c').rows.find(r => r[0] === 'создать')[1]`), 'γ + g · ⚡⚡');
});

test('«Распады»: после первой вершины — стоп-кадр на кодексе, выбрать c, рецепт «создай сам»; закон не сформирован — ✦ в подарок и лавка', () => {
  const g = lit(); els(g);
  g.ev(`['e', 'u', 'd', 'g', 'H', 'W', 'Z', 'mu'].forEach(k => Codex.see(k)); Cine.clear(); Spot.clear();
    const S = G.stage; ['e', 'u', 'd', 'mu'].forEach(k => S.handSp.add(k)); S.rs.coll = 1; S.ep = 2; S.chap = 8; S.hig = 1; S.T = 40; S.epT = 50; S.need2 = ['c', 'ta', 't']; S.epDone = false; Known.add('spot:Вершина распада')`);
  g.play(2);
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Кодекс');
  assert.equal(g.ev('Codex.want'), 'c');
  const T0 = g.ev('G.T'); g.play(60 * 30);
  assert.equal(g.ev('Spot.on && G.T'), T0, 'стоп-кадр ждёт игрока: время стоит');
  g.ev('Spot.t = 1; Spot.skip(); Spot.gap = 99; Codex.open(); Codex.sel = "c"; Codex.draw()');
  assert.match(g.ev(`document.getElementById('cxi').innerHTML`), /c-кварк[^<]*: как создать.*Столкни γ \+ g ударом в 2 ⚡, и родится c.*золотая вершина/s); // урок 283: рецепт и распад, а не «Ещё не открыто»
  assert.match(g.ev(`document.getElementById('cxi').innerHTML`), /перед ним нужен закон «Кварки I»/);
  assert.equal(g.ev(`Known.has('guide:cx')`), true);
  g.ev('G.stage.kn = G.stage.spent; Codex.close()'); g.play(2);
  assert.equal(g.ev('Codex.want'), null);
  assert.equal(g.ev('G.stage.cxg.law'), 'q1');
  const it = g.ev(`(() => { const S = G.stage, it = S.shopItems().find(x => x.r.k === 'q1'); return [it.c, S.bal(), it.pri]; })()`);
  assert.ok(it[1] >= it[0], `✦ хватает на закон: ${it[1]} ≥ ${it[0]}`);
  assert.equal(it[2], true, 'закон — «для задания», первым в лавке');
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Закон «Кварки I»');
  g.ev('Spot.t = 1; Spot.skip(); Spot.gap = 99; G.stage.buy(0)'); g.ev('Cine.clear()'); g.play(2);
  assert.equal(g.ev('G.stage.cxg.st'), 9, '«Кварки II» появится в лавке, только когда c создан руками — проводка закончена');
  assert.match(g.ev(`document.getElementById('cxi').innerHTML`), /появится в лавке, когда ты создашь c своими руками/);
});

// Просьба 28.11: «Свет II» не куплен NUDGE_T с, хотя ✦ хватает, — стрелка к кнопке и просьба нажать, без паузы (урок 107: 4 с, было 10)
test('«Свет II»: через NUDGE_T с шага — стрелка к кнопке и пульс, время идёт; купил — пропала', () => {
  const g = lit();
  g.ev(`(() => { const b = { cls: new Set(), offsetParent: {}, classList: { add: c => b.cls.add(c), remove: c => b.cls.delete(c) },
    getBoundingClientRect: () => ({ left: 300, top: 600, right: 500, bottom: 640, width: 200, height: 40 }) };
    globalThis.BTN = b; document.querySelector = q => q === '#shop button.pri.ok' ? b : null; })()`);
  g.ev(`const S = G.stage; S.outAt = 1; S.rs.ph = 1; S.lawCaught = 15; S.joinOk = false; S.nudgeT = 0; Known.add("done:light"); Cine.clear(); Spot.clear()`); // свет объяснён (урок 69): стоп-кадры фотона не крадут время
  assert.equal(g.ev('G.stage.taskRes()'), 'ph');
  const run = s => { for (let i = 0; i < s * 2; i++) { g.play(30); g.ev('Cine.clear(); Spot.clear()'); } }; // карточка главы — мимо
  run(g.ev('NUDGE_T') - 1);
  assert.equal(g.ev('G.stage.nudgeEl()'), null, 'первые NUDGE_T с — не мешаем');
  const T0 = g.ev('G.T'); run(2);
  assert.equal(g.ev('G.stage.nudgeEl() === BTN'), true);
  assert.equal(g.ev('Spot.on || !!Cine.stop'), false, 'не пауза');
  assert.ok(g.ev('G.T') > T0 + 1, 'время идёт');
  g.ev('G.stage.drawHint(100, 100, 40)');
  assert.equal(g.ev(`BTN.cls.has('point')`), true, 'кнопка пульсирует');
  g.ev('G.stage.rs.ph = 2'); g.play(2);
  assert.equal(g.ev('G.stage.nudgeEl()'), null);
  g.ev('G.stage.drawHint(100, 100, 40)');
  assert.equal(g.ev(`BTN.cls.has('point')`), false);
});

// Просьба 28.11: «можно исследовать кварки I и II, хотя c ни разу не создал» — закон только из сделанного руками
test('лавка: закон поколения — только когда его частица создана своим ударом; снятая в распаде — мало', () => {
  const g = lit();
  g.ev(`['e', 'u', 'd', 'g', 'c', 's', 'mu'].forEach(k => Codex.see(k)); Cine.clear(); const S = G.stage; S.rs.coll = 1; S.pairs = 1; S.rs.q1 = 1; S.rs.e = 1; S.kn += 999`);
  const list = () => g.ev('G.stage.resList().map(r => r.k)');
  assert.ok(!list().includes('q2') && !list().includes('mu'), 'c, s, μ только видел: ' + list().join());
  g.ev(`G.stage.handSp.add('c'); G.stage.handSp.add('mu')`);
  assert.ok(list().includes('q2') && list().includes('mu'), list().join());
  // пометка — в collide у удара игрока (не spont)
  assert.ok(g.ev('G.stage.collide.toString()').includes('if (!spont) { this.pairs++; this.st.pairs++; for (const o of made) { o.mine = 5; o.own = true; this.handSp.add(o.sp); }'));
});

// Просьбы 28.11: полоса сообщения — 6,5 с; цель — строкой у детектора; квантов на треть меньше
test('полоса сообщения держится 6,5 с; строка цели у детектора рисуется; квантов меньше (N_QUANTA 7,5: «слишком пестро», урок 287)', () => {
  const g = lit();
  g.ev(`msg('проверка')`);
  assert.equal(g.ev('msgT'), 6.5);
  assert.equal(g.ev('N_QUANTA'), 7.5);
  const said = g.ev(`(() => { const S = G.stage, L = []; const f = label; globalThis.label = (t, ...r) => { L.push(t); return f(t, ...r); };
    Spot.clear(); Cine.clear(); S.focus = null; S.drawGoal(200, 200, 40); globalThis.label = f; return L; })()`);
  const cur = g.ev('G.stage.steps().find(s => !s.d).t');
  assert.ok(said.some(t => t.startsWith('▸ ') && t.includes(cur.slice(0, 10))), said.join(' | '));
});

test('лестница «как»: шаг стоит 30 с — строка «как» и бывалому; 60 с — пауза «Как выполнить» один раз; продвинулся — заново', () => {
  const g = lit();
  const r = g.ev(`(() => {
    const out = [], L = labelL; labelL = (t, ...a) => { out.push(String(t)); return L(t, ...a); };
    const tk = {}, st = { t: 'Шаг-проба', h: 'короткое как', hx: 'подробное как', s: 'x', d: false, p: [0, 5] };
    Known.add('step:Шаг-проба'); Cine.clear(); Spot.clear();
    const draw = () => { out.length = 0; hudTask(1, tk, 'К', [st], []); return out.includes('короткое как'); };
    const t0 = G.T, res = [];
    res.push(draw()); // бывалый: строки «как» нет
    G.T = t0 + 31; res.push(draw()); // 30 с без продвижения — есть
    res.push(Cine.on); // паузы ещё нет
    G.T = t0 + 61; draw(); res.push(Cine.on && document.getElementById('cinein').innerHTML.includes('подробное как'));
    Cine.clear(); G.T = t0 + 200; draw(); res.push(Cine.on); // второй раз на тот же шаг — нет
    st.p = [1, 5]; res.push(draw()); // продвинулся — строка снова скрыта, счёт заново
    const w = { t: 'Ждать', h: 'идёт само', s: 'y', d: false, wait: true }, tw = {}; Known.add('step:Ждать');
    hudTask(1, tw, 'К', [w], []); G.T += 99; out.length = 0; hudTask(1, tw, 'К', [w], []); res.push(out.includes('идёт само') || Cine.on);
    labelL = L; return JSON.stringify(res);
  })()`);
  assert.equal(r, JSON.stringify([false, true, false, true, false, false, false]));
});
