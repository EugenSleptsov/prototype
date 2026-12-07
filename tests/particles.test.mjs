// Уровень частиц: пустота, созданный свет, ступени удара, матрица рождения, обучение, регрессии.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const json = (g, expr) => JSON.parse(g.ev(`JSON.stringify(${expr})`));

// забег до открытого поля: старт → раскачка → свет исследован и измерен
function toField(opts = {}) {
  const g = loadGame(opts);
  g.ev(PREP.start); g.ev(PREP.pump(opts.maxA ?? .9)); g.ev(PREP.light);
  g.ev(`Codex.see('ph')`); g.ev(PREP.hit);
  g.ev('G.stage.lvTop = () => LV_N'); // механика ступеней — без потолка «до снимка электрона» (его проверяет first_hits)
  return g;
}

test('пустота: до нажатия нет поля; нажатие проявляет поле — у знающего жесты оно сразу первый толчок', () => {
  const g = loadGame({ storage: { 'proto.known': JSON.stringify(['gest:school']) } });
  g.ev(`document.getElementById('go').onclick()`);
  g.step(60 * 5, true);
  assert.equal(g.ev('G.stage.inVoid'), true);
  assert.equal(g.ev('G.stage.inf.go'), false);
  g.ev('mouse.clicked = true; mouse.down = true'); g.step(1);
  assert.equal(g.ev('G.stage.inVoid'), false);
  assert.equal(g.ev('G.stage.school'), null, 'жесты освоены — школы нет');
  assert.equal(g.ev('G.stage.inf.go'), true);
  assert.equal(g.ev('G.stage.inf.hold'), true);
});

test('пустота: слишком раннее нажатие не считается', () => {
  const g = loadGame();
  g.ev(`document.getElementById('go').onclick()`);
  g.step(10); // 0,17 с: нажатие «Начать» ещё не толчок
  g.ev('mouse.clicked = true; mouse.down = true'); g.step(1);
  assert.equal(g.ev('G.stage.inVoid'), true);
  g.ev('mouse.down = false'); g.step(20); // через VOID_MIN — первое же нажатие проявляет поле (строки не держат)
  g.ev('mouse.clicked = true; mouse.down = true'); g.step(1);
  assert.equal(g.ev('G.stage.inVoid'), false);
});

test('свет: два класса — мягкий и жёсткий; вялая раскачка — жёсткий только редким тепловым хвостом', () => {
  const g = loadGame();
  assert.equal(g.ev('PH_CLS.map(c => c.n).join()'), 'мягкий,жёсткий');
  g.ev(PREP.start); g.step(60 * 25);
  assert.equal(g.ev('G.stage.lit'), true);
  assert.deepEqual(json(g, 'G.stage.madeCls()'), [0], 'создан только мягкий');
  const cls = json(g, '[...Array(2000)].map(() => G.stage.phClass({ p: G.stage.phP() }))');
  const hard = cls.filter(c => c === 1).length / cls.length;
  assert.ok(hard > 0 && hard < .1, `жёсткий — хвост, но есть: ${hard}`);
});

test('свет: сильная раскачка создаёт оба класса, Вселенная повторяет созданные', () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump(.95));
  const made = json(g, 'G.stage.madeCls()');
  assert.deepEqual(made, [0, 1], `создано классов: ${made}`);
  const cls = new Set(json(g, '[...Array(400)].map(() => G.stage.phClass({ p: G.stage.phP() }))'));
  for (const c of cls) assert.ok(made.includes(c), `класс ${c} не создан игроком`);
});

test('пролог: та же чаша, что в «Рогатке», — бросок раскачивает, трение — это разогрев, свет — на проходах дна; перетянул — шарик вывалился', () => {
  const g = loadGame();
  g.ev(`Known.add('gest:school'); document.getElementById('go').onclick()`); g.step(110);
  g.ev('mouse.x = G.W / 2; mouse.clicked = true; mouse.down = true'); g.step(1);
  assert.equal(g.ev('G.stage.inf.hold'), true, 'первое нажатие — шарик пойман');
  assert.equal(g.ev('G.stage.inf.u'), 0);
  assert.equal(g.ev('stCanDrop()'), true, 'держишь — можно передумать');
  g.ev('mouse.x = G.stage.inf.p0[0] + .7 * slingFullPx()'); g.step(1);
  const aim = g.ev('G.stage.bowlAim(G.stage.inf)');
  assert.ok(aim > .5 && aim < 1, 'прицел: докуда долетит — ' + aim);
  g.ev(`globalThis.__pass = 0; const f = G.stage.infBounce.bind(G.stage); G.stage.infBounce = A => { __pass++; f(A); }`);
  const ph0 = g.ev('G.stage.p.length');
  g.ev('mouse.down = false'); g.step(1);
  assert.ok(g.ev('G.stage.inf.v') < 0, 'резинка вправо — шарик летит влево');
  g.step(60 * 4);
  assert.ok(g.ev('__pass') >= 3, 'качается туда-сюда через дно');
  assert.ok(g.ev('G.stage.p.length') > ph0, 'на проходах дна — свет');
  assert.ok(g.ev('G.stage.inf.H') > 0, 'трение разогревает');
  assert.ok(g.ev('G.stage.inf.A') < aim * .7, 'размах тает');
  // перетянул: шарик вывалился, новый — на дне
  g.ev('mouse.x = G.W / 2; mouse.clicked = true; mouse.down = true'); g.step(1);
  g.ev('mouse.x = G.stage.inf.p0[0] + (G.stage.inf.u > 0 ? -1 : 1) * slingFullPx()'); g.step(1);
  assert.ok(g.ev('G.stage.bowlAim(G.stage.inf)') > 1, 'прицел: за край');
  g.ev('mouse.down = false'); g.step(60);
  assert.equal(g.ev('G.stage.inf.snaps'), 1);
  g.step(60 * 1.5);
  assert.equal(g.ev('G.stage.inf.A'), 0, 'новый шарик лежит на дне');
});

test('пролог: не трогаешь — шарик лежит на дне, Вселенная выходит холодной', () => {
  const g = loadGame();
  g.ev(`Known.add('gest:school'); document.getElementById('go').onclick()`); g.step(110);
  g.ev('mouse.clicked = true; mouse.down = true'); g.step(1); g.ev('mouse.down = false'); g.step(1); // пойман и отпущен без резинки
  g.step(60 * 30);
  assert.equal(g.ev('G.stage.lit'), true);
  assert.equal(g.ev('G.stage.inf.H'), 0);
  assert.equal(g.ev('G.stage.inf.pick.i'), 0, 'холодный разогрев');
});

test('глава «Свет»: после вспышки света раскачки — на одну шкалу ⚡ с запасом, каждый созданный класс есть, он летит прочь от чаши; до закона «Свет» нового света нет, после — первые 8 с вспыхивает в кадре', () => {
  const g = loadGame();
  g.ev(PREP.start); g.ev(PREP.pump(.9));
  assert.equal(g.ev('INF.life'), 25);
  const r = json(g, `(() => { const S = G.stage, L = S.p.filter(o => !o.dead && o.sp === 'ph' && !(o.fade >= 0));
    return { e: L.reduce((a, o) => a + PH_CLS[S.phClass(o)].e, 0), cls: [...new Set(L.map(o => S.phClass(o)))].sort(), made: S.madeCls().sort(),
      out: L.every(o => (o.x - P.x) * o.dx + (o.y - P.y) * o.dy >= 0), fading: S.p.filter(o => !o.dead && o.sp === 'ph' && o.fade >= 0).length }; })()`);
  const SE = g.ev('STASH_E');
  assert.ok(r.e >= SE && r.e < SE + 3, `свет на шкалу с запасом: ${r.e} ⚡`);
  assert.deepEqual(r.cls, r.made, 'каждый созданный класс — хотя бы один фотон');
  assert.ok(r.out, 'летит прочь от чаши');
  assert.ok(r.fading > 0, 'лишний свет раскачки остывает в фон, а не исчезает');
  // обучение 28.11: свет вспышки кончается — собрать весь; генерация — только законом
  assert.equal(g.ev('G.stage.qCap()'), 0, 'до закона «Свет» пополнения нет');
  const near = g.ev(`(() => { const S = G.stage; S.rs.ph = 1; S.autoT = 1; const n0 = S.p.length; for (let i = 0; i < 20; i++) S.spawnQuantum(false);
    return S.p.slice(n0).every(o => onScreen(...W2S(o.x, o.y), 0)); })()`);
  assert.equal(near, true, 'закон только что сформирован — свет вспыхивает в кадре: видно, что генерируется');
});

test('круг заряда пары квантов: ступень 1 — пустой круг (0°), дальше по трети, 4 — полный; у тяжёлой пары круг линейный', () => {
  const g = loadGame();
  g.ev(PREP.start); g.ev(PREP.pump());
  const r = json(g, `(() => { const S = G.stage, a = S.mk('ph', false, P.x, P.y, 0, 1), b = S.mk('ph', false, P.x, P.y, 0, 1), m = S.mk('e', false, P.x, P.y, 0, 1);
    const fq = { cap: [a, b] }, fh = { cap: [m, m] };
    return { q: [1, 2, 3, 4].map(k => +S.ringA(k / LV_N, fq).toFixed(3)), h: +S.ringA(.25, fh).toFixed(3) }; })()`);
  assert.deepEqual(r.q, [0, .333, .667, 1]);
  assert.equal(r.h, .25);
});

test('новое понятие — пауза и объяснение: первый горячий источник в кадре ставит стоп-кадр с его описанием (раз за игру), не поверх ленты; до «Света II» источников нет', () => {
  const g = loadGame();
  g.ev(PREP.start); g.ev("Known.add('done:light'); Known.add('spot:Энергия ⚡')"); g.ev(PREP.pump()); g.ev('Cine.clear(); Cine.tick(99); Spot.clear()'); // свет объяснён (урок 69); стоп-кадры первого света сняты (урок 189)
  g.ev('G.stage.tickChapter = () => {}'); g.step(60 * 5);
  assert.equal(g.ev('G.stage.chap'), 1); assert.equal(g.ev('G.stage.hz.length'), 0, 'до закона источников нет');
  g.ev('G.stage.chap = 3; G.stage.rs.ph = 1; G.stage.hzCd = 0'); g.step(60 * 5);
  assert.equal(g.ev('G.stage.hz.length'), 0, 'закон «Свет» I источников не зажигает');
  g.ev('G.stage.chap = 4; G.stage.rs.ph = 2; G.stage.hzSeen = false; G.stage.hzCd = 0; Cine.show("x", 5, 0, true)');
  g.step(60 * 4);
  assert.equal(g.ev('Spot.on'), false, 'поверх ленты стоп-кадра нет');
  g.ev('Cine.clear()'); g.step(2);
  // урок 230 (автор 05.12): не пауза — надпись на источнике висит, пока игрок им не воспользуется
  assert.equal(g.ev('Spot.on'), false, 'источник — без паузы');
  const hzCap = () => g.ev(`(G.stage.capts.find(q => /горячий источник/.test(q.txt)) || {}).txt || ''`);
  assert.match(hzCap(), /потратишь\s1 ⚡, и источник родит свет/);
  g.step(60 * 20);
  assert.match(hzCap(), /горячий источник/, 'висит, пока не воспользовался');
  g.ev('G.stage.learn.pert = true'); g.step(2);
  assert.equal(hzCap(), '', 'воспользовался — надпись ушла');
  g.ev('G.stage.hz = []; G.stage.hzCd = 999; G.stage.rs.g = 1; G.stage.cz = []; G.stage.czSeen = false; G.stage.czCd = 0'); g.step(60 * 4); // закон «Глюоны» — первый цветной вихрь (в кадре есть место)
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Цветной вихрь');
  assert.match(g.ev('Spot.sub'), /за 1 ⚡ родятся новые глюоны/);
});

test('новое понятие — пауза и объяснение: аннигиляция, масса, перекраска — по одному, не посреди зажатия и не до ленты главы; вершина, щит — лентой, волна — надписью (урок 227)', () => {
  const g = loadGame();
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev('Cine.clear(); Spot.clear()');
  const ex = js => g.ev(`(() => { const S = G.stage; Spot.clear(); Cine.clear(); ${js}; S.tickExplain(1 / 60); return Spot.on ? Spot.txt : null; })()`);
  // эпоха 1: частица и античастица встретились в кадре — посреди зажатия пауза ждёт
  g.ev(`(() => { const S = G.stage; S.chap = 3; const a = S.mk('e', false, P.x + .4, P.y, 0, 1), b = S.mk('e', true, P.x + .5, P.y, 0, 1); S.annihilate(a, b, true); })()`);
  assert.equal(ex('S.holding = true'), null, 'посреди зажатия — без паузы (клик «дальше» отпустил бы удар)');
  assert.equal(ex('S.holding = false; S.focus = null'), null, 'посреди главы — ждёт спокойного момента (урок 192)');
  assert.equal(ex('S.chPend = true'), 'Аннигиляция', 'между главами — повтор встречи');
  g.ev('G.stage.chPend = false');
  assert.match(g.ev('Spot.sub'), /античастиц/);
  // эпоха 2, после H: вещество с массой в кадре; до ленты главы 7 — ждёт (отложенный кадр Хиггса снят: Beat.clear, урок 96)
  const e2 = `S.ep = 1; S.hig = 1; S.epDone = false; Codex.see('H'); Beat.clear(); S.p.filter(o => !o.dead && !S.isQ(o)).forEach(o => o.dead = true); const o = S.mk('u', false, P.x + 1, P.y, 0, 1); o.born = 1`;
  assert.equal(ex(e2 + '; S.chap = 6'), null, 'не до ленты главы эпохи');
  assert.equal(ex(e2 + '; S.chap = 7'), 'Масса');
  assert.match(g.ev('Spot.sub'), /Зажми у частицы/);
  // эпоха 3: вершина распада — без кадра, о ней лента «Распады» (урок 227)
  assert.equal(ex(`S.ep = 2; S.chap = 8; S.tracks = []; const b = S.mk('b', false, P.x + 1, P.y, 0, 1); S.event([S.mk('c', false, P.x + 1, P.y, 0, 1)], P.x + 1, P.y, b)`), null);
  // эпоха 4: щит и ядро — лента «Аннигиляция» (урок 227); волна — надпись у неё; глюон, который достроит тройку — кадр
  assert.equal(ex('S.ep = 3; S.chap = 9; S.learn.shield = false'), null);
  assert.equal(ex(`S.learn.shield = true; const w = S.mk('u', true, P.x + 1.5, P.y, Math.PI, .1); w.wave = true`), null);
  assert.match(g.ev('G.stage.capts.map(q => q.txt).join()'), /антивещество/, 'волна — надпись у неё');
  const glu = `S.p.forEach(o => { if (o.wave) o.dead = true; }); S.stock = 2; S.stockQ = [{ fl: 'u', col: 0 }, { fl: 'd', col: 0 }]; const q = S.mk('g', false, P.x + 1.2, P.y, 0, 1); q.col = 1; q.col2 = 0`;
  assert.equal(ex(glu), 'Глюон перекрашивает');
  // каждое — раз за игру
  assert.equal(ex(glu), null, 'во второй раз — без паузы');
});

test('поле (соединение) включается после «Света II», пойманного света источника и «Ливня» (урок 97)', () => {
  const g = loadGame();
  g.ev(PREP.start); g.ev(PREP.pump());
  g.ev(`(() => { const S = G.stage; S.kn += 500; S.chap = 4; S.buy(S.shopItems().findIndex(it => it.r && it.r.k === 'ph')); for (const c of S.madeCls()) S.measure(c); })()`);
  assert.equal(g.ev('G.stage.fieldOn()'), false, 'свет измерен и закон есть — соединять ещё рано');
  g.ev(`(() => { const S = G.stage; S.buy(S.shopItems().findIndex(it => it.r && it.r.k === 'ph')); S.hzCaught = HZ_CATCH; })()`); g.step(2);
  assert.equal(g.ev('G.stage.fieldOn()'), false, 'источник пойман — сначала финал главы, «Ливень»');
  g.ev('G.stage.chap = 4.5; G.stage.exCh = 4.5; G.stage.exT = 99; Cine.clear(); Spot.clear()'); g.step(2);
  assert.equal(g.ev('G.stage.fc.st'), 1, 'ливень идёт');
  g.ev('G.stage.fc.t = FC_T'); g.step(2);
  assert.equal(g.ev('G.stage.fc.st'), 2);
  assert.equal(g.ev('G.stage.fieldOn()'), true, 'ливень кончился — соединение');
});

test('ступени удара: каждая стоит 1 ⚡, одиночный квант не заряжается', () => {
  const g = toField();
  const r = [1, 2, 3, 4].map(k => json(g, `__hit('ph', 'ph', ${k})`));
  r.forEach((x, i) => { assert.equal(x.lv, i + 1); assert.equal(x.spent, i + 1); });
  // один квант в поле — ступени не растут, ⚡ не тратится
  const one = json(g, `(() => { const S = G.stage; S.en = 5; S.hz = []; S.cz = []; S.hzCd = S.czCd = 999; S.populate = () => {}; for (const o of S.p) if (!o.dead && S.isQ(o)) o.dead = true; update(1 / 60);
    const A = S.mk('ph', false, P.x + .5, P.y, 0, S.T); A.born = 1; A.cd = 2; mouse.clicked = true; mouse.down = true; __step(180);
    const r = { cap: S.focus ? S.focus.cap.length : 0, lv: S.focus ? S.focus.lv || 0 : 0, en: S.en }; mouse.down = false; __step(5); return r; })()`);
  assert.deepEqual(one, { cap: 1, lv: 0, en: 5 });
});

test('ступени удара: без энергии заряд встаёт на текущей ступени', () => {
  const g = toField();
  const r = json(g, `(() => { const S = G.stage; S.en = 2; for (const o of S.p) if (!o.dead && S.isQ(o)) o.dead = true; update(1 / 60);
    const A = S.mk('ph', false, P.x + .5, P.y, 0, S.T), B = S.mk('ph', false, P.x - .5, P.y, Math.PI, S.T); A.born = B.born = 1; A.cd = B.cd = 2;
    mouse.clicked = true; mouse.down = true; __step(60 * 5); const r = { lv: S.focus.lv, en: S.en, dry: S.st.dry }; mouse.down = false; __step(5); return r; })()`);
  assert.equal(r.lv, 2); assert.equal(r.en, 0); assert.ok(r.dry >= 1);
});

test('матрица до Хиггса: γ+γ → e, закрытые поколения откатываются вниз, 4 ⚡ — три струи', () => {
  const g = toField();
  assert.deepEqual(json(g, `__hit('ph', 'ph', 0)`).born, ['e', '~e']); // лестница 1–4 без нуля: взял пару — уже ступень 1
  assert.deepEqual(json(g, `__hit('ph', 'ph', 1)`).born, ['e', '~e']);
  assert.deepEqual(json(g, `__hit('ph', 'ph', 2)`).born, ['e', '~e']); // μ закрыт, пока не снят e
  assert.deepEqual(json(g, `__hit('ph', 'ph', 4)`).born, ['g', 'u', '~u']);
});

test('матрица: таблица клеток до и после Хиггса', () => {
  const g = toField();
  const table = () => json(g, `Object.fromEntries(['phph', 'gph', 'gg'].map(kd => [kd, [1, 2, 3, 4].map(k => { const r = G.stage.pickCell(kd, k, G.stage.lvE(k), false); return r.c ? G.stage.cellSym(r) : '—'; })]))`);
  g.ev(`['e', 'u', 'd', 'mu', 'c', 's'].forEach(k => Codex.see(k))`);
  assert.deepEqual(table(), { phph: ['e', 'μ', 'τ', 'u + g'], gph: ['u', 'c', 't', 't + g'], gg: ['d', 's', 'b', 'b'] });
  g.ev('G.stage.ep = 1; G.stage.hig = 1; G.stage.T = 90'); // H — с эпохи Хиггса (урок 242)
  assert.deepEqual(table(), { phph: ['e', 'μ', 'τ', 'W⁺W⁻'], gph: ['u', 'c', 't', 't + g'], gg: ['d', 's', 'b', 'H'] });
});

test('матрица: причина отката называет закрытую клетку', () => {
  const g = toField();
  assert.deepEqual(json(g, `(() => { const r = G.stage.pickCell('phph', 3, G.stage.lvE(3), false); return [r.c, r.k, r.why]; })()`), ['e', 1, 'τ: сначала μ']);
  assert.deepEqual(json(g, `(() => { const r = G.stage.pickCell('gg', 4, G.stage.lvE(4), false); return [r.c, r.why]; })()`), ['d', 'H: после Хиггса']);
});

test('глюон создаётся тремя струями и не рождается сам до создания', () => {
  const g = toField();
  assert.equal(g.ev(`G.stage.p.some(o => !o.dead && o.sp === 'g')`), false);
  // кварки, аннигилируя сами, до создания глюона дают фотоны
  const ann = json(g, `(() => { const S = G.stage, a = S.mk('u', false, 5, 5, 0, 1), b = S.mk('u', true, 5, 5, Math.PI, 1), n = S.p.length; S.annihilate(a, b, true); return S.p.slice(n).map(o => o.sp); })()`);
  assert.deepEqual(ann, ['ph', 'ph']);
  assert.ok(json(g, `__hit('ph', 'ph', 4)`).born.includes('g'));
});

test('счётчик «Поймано γ» растёт при поглощении', () => {
  const g = toField();
  g.ev(`(() => { const S = G.stage; for (const c of [0, 1, 1, 0, 0]) S.absorb(S.mk('ph', false, P.x + 3, P.y, 0, S.T * (PH_CLS[c].x + .5))); })()`);
  assert.deepEqual(json(g, 'G.stage.caught'), [3, 2]);
});

// Вселенная умеет только то, что игрок создал сам: без его ударов тяжёлое (и закрытые поколения) в мире не появляется
const HEAVY = ['H', 'W', 'Z', 't', 'b', 'c', 's', 'mu', 'ta'];
function worldKinds(g, secs) {
  return json(g, `(() => { const seen = new Set(); for (let i = 0; i < 60 * ${secs}; i++) { update(1 / 60); for (const o of G.stage.p) if (!o.dead) seen.add(o.sp); } return [...seen]; })()`);
}

test('Хиггс: H, Z, W сами не рождаются, пока игрок их не создал', () => {
  const g = toField();
  g.ev(`['e', 'u', 'd', 'g'].forEach(k => Codex.see(k)); const S = G.stage; S.rs.g = 1; S.gOn = true; S.rs.coll = 1;
    S.ep = 1; S.newEpochState(1); S.hig = 1; S.higT = 5; S.T = EPOCHS[1].floor * 1.5; S.epT = 60; S.epDone = false;`);
  const kinds = worldKinds(g, 40);
  assert.deepEqual(HEAVY.filter(sp => kinds.includes(sp)), [], `в мире: ${kinds}`);
});

test('Распады: закрытое поколение и не созданное тяжёлое Вселенная за игрока не рождает (и не падает)', () => {
  const g = toField();
  g.ev(`['e', 'u', 'd', 'g', 'H', 'W', 'Z'].forEach(k => Codex.see(k)); const S = G.stage; S.rs.coll = 1; S.ep = 2; S.hig = 1; S.T = 40; S.epT = 50; S.need2 = ['c', 'ta', 't']; S.epDone = false;`);
  assert.equal(g.ev('G.stage.hotTarget()'), null);
  const kinds = worldKinds(g, 20);
  assert.deepEqual(['t', 'c', 's', 'mu', 'ta', 'b'].filter(sp => kinds.includes(sp)), [], `в мире: ${kinds}`);
});

test('Распады: созданное игроком тяжёлое Вселенная повторяет у горячей точки', () => {
  const g = toField();
  g.ev(`['e', 'u', 'd', 'g', 'c', 's', 't'].forEach(k => Codex.see(k)); const S = G.stage; S.ep = 2; S.hig = 1; S.T = 10; S.epT = 5; S.need2 = ['t']; S.epDone = false;`);
  assert.equal(g.ev('G.stage.hotTarget()'), 't'); // руками уже не родить: 2·173 ГэВ больше поля
});

test('Распады: цель t, которого игрок не создал, меняется на выполнимую', () => {
  const g = toField();
  g.ev(`G.stage.need2 = ['b', 'mu', 't']`);
  const n = json(g, 'G.stage.reachNeed2()');
  assert.equal(n.length, 3); assert.ok(!n.includes('t'), String(n));
  g.ev(`Codex.see('t')`);
  assert.ok(json(g, 'G.stage.reachNeed2()').includes('t'));
});

// круг — к точке мира: курсор туда (камера едет за кругом — целимся заново), детектор догоняет
const goTo = (g, wx, wy, n = 70) => { for (let k = 0; k < n; k += 5) { g.ev(`(() => { const [sx, sy] = W2S(${wx}, ${wy}); mouse.x = sx; mouse.y = sy; mouse.has = true; mouse.idle = false; })()`); g.step(5, true); } };
const sch = (g, e) => JSON.parse(g.ev(`JSON.stringify(${e})`));
// школа, сцена «Рогатка»: зажать шарик, оттянуть на k резинки (знак — в какую сторону), отпустить
const sling = (g, k) => { g.ev(`mouse.x = G.W / 2; mouse.clicked = true; mouse.down = true`); g.step(1); g.ev(`mouse.x = G.stage.school.bw.p0[0] + ${k} * slingFullPx()`); g.step(1); const aim = g.ev('G.stage.bowlAim(G.stage.school.bw)'); g.ev('mouse.down = false'); g.step(1); return aim; };
// пройти «Рогатку» (урок 184): слегка, дважды почти до края, потом перетянуть — шарик вывалится; потом поиграть до SCH_PH фотонов (урок 187). Шарик лежит на дне или замер
// на краю хода: поймать и оттянуть (слегка — на 0,15 резинки; до края — по прицелу до 0,93; перетянуть — на всю)
const passSling = g => {
  for (let t = 0; t < 60 * 40 && g.ev(`!!G.stage.school && G.stage.school.i === SCH_I('sling')`); t++) {
    const B = sch(g, '(B => ({ u: B.u, v: B.v, A: B.A, out: B.out }))(G.stage.school.bw)'), sp = g.ev('G.stage.school.sp');
    if (!g.ev('G.stage.school.done') && !B.out && (B.A < .02 || Math.abs(B.v) < .3 && Math.abs(B.u) > .5 || sp === 3 && B.A < .25 && Math.abs(B.v) < .3)) { // поиграть: качание стихло — новый бросок (урок 191)
      if (sp === 0) sling(g, .15);
      else if (sp === 3) sling(g, B.u < 0 ? .5 : -.5); // поиграть: качать, SCH_THR бросков со светом (уроки 187, 191)
      else if (sp === 2) sling(g, 1);
      else {
        g.ev(`mouse.x = G.W / 2; mouse.clicked = true; mouse.down = true`); g.step(1);
        const sg = B.u < 0 ? -1 : 1; let lo = .12, hi = 1;
        for (let j = 0; j < 18; j++) { const k = (lo + hi) / 2; g.ev(`G.stage.school.bw.pull = ${sg} * ${k}`); if (g.ev('G.stage.bowlAim(G.stage.school.bw)') < .93) lo = k; else hi = k; }
        g.ev(`mouse.x = G.stage.school.bw.p0[0] + ${sg * lo} * slingFullPx(); mouse.down = false`);
      }
    }
    g.ev('Spot.q = []'); g.step(1, true);
  }
};
// картинки школы («Ты научился», «Обучение пройдено»): клик — дальше, не раньше 0,8 с
const card = g => { g.step(60); g.ev('mouse.clicked = true'); g.step(1); };
// жест сцены сделан: стоп-кадры сцены сняты, SCH_DONE с — и следующая сцена
const next = g => { g.ev('Spot.q = []'); g.step(Math.ceil(60 * g.ev('Math.max(SCH_DONE, G.stage.school.done || 0)')) + 10, true); }; // «Это фотон γ» — дольше (SCH_LOOK, урок 229)
// зажать на n кадров и отпустить
const press = (g, n) => { g.ev('mouse.clicked = true; mouse.down = true'); g.step(n, true); g.ev('mouse.down = false'); g.step(2, true); };
const near = (g, f) => sch(g, `(() => { const S = G.stage.school, d = b => Math.hypot(b.x - P.x, b.y - P.y); return S.fl.filter(b => !b.dead && (${f})).sort((a, b) => d(a) - d(b)); })()`);
const mid2 = L => ({ x: (L[0].x + L[1].x) / 2, y: (L[0].y + L[1].y) / 2 });
test('школа жестов: впервые пролог учит жесты игры — вести, посмотреть, удар, разжать, рогатка, у каждого второй заход с уроком; без очков; потом раскачка, во второй раз — сразу она', () => {
  const g = loadGame();
  g.ev(`document.getElementById('go').onclick()`); g.step(110);
  g.ev('mouse.clicked = true; mouse.down = true'); g.step(1); g.ev('mouse.down = false'); g.step(1, true);
  assert.ok(g.ev('!!G.stage.school'), 'первое нажатие — школа жестов, а не толчок');
  assert.equal(g.ev('G.stage.inf.go'), false);
  assert.equal(g.ev('G.stage.finger'), false, 'на сенсоре — как в игре: палец ведёт круг, ◉ — действие');
  assert.ok(g.ev(`document.body.classList.contains('tut')`), 'кнопка «пропустить» видна');
  assert.deepEqual(sch(g, 'G.stage.steps().map(s => [s.t, !!s.np])'), [['Вести круг', true], ['Посмотреть', true], ['Удар: 1, 2, 3, 4 ⚡', true], ['Разжать без удара', true], ['Рогатка', true]]);
  const score0 = g.ev('G.score');
  assert.equal(g.ev('G.stage.p.length'), 0, 'до частиц: ни света, ни частиц — только сгустки поля');
  // 1 — вести: круг сквозь три сгустка, похвала; потом девять, и девятый распадается прямо перед кругом
  for (let t = 0; t < 60 && g.ev('G.stage.school.n') < 3; t++) { const b = sch(g, 'G.stage.school.fl.find(b => !b.dead)'); goTo(g, b.x, b.y, 5); } // сгусток дрейфует — круг гонится за ним
  assert.equal(g.ev('G.stage.school.n'), 3);
  next(g); assert.equal(g.ev('SCHOOL[G.stage.school.i]'), 'move9', 'три собраны — второй заход: девять');
  for (let t = 0; t < 200 && !g.ev('G.stage.school.done'); t++) { const b = near(g, '!b.fly')[0]; goTo(g, b.x, b.y, 5); }
  assert.equal(g.ev('G.stage.school.n'), 8, 'девятый не собран');
  assert.match(g.ev('G.stage.capts.map(q => q.txt).join()'), /Всё поймать не успеть/, 'надпись: не всё успеешь (урок 227)');
  next(g); assert.equal(g.ev('SCHOOL[G.stage.school.i]'), 'look');
  // 2 — посмотреть: клик мимо — «пусто», клик с кругом на сгустке — снимок: это фотон; потом каскад распада
  const far = sch(g, 'G.stage.school.fl[0]');
  press(g, 2);
  assert.equal(g.ev('G.stage.school.miss'), 1, 'мимо: сгусток далеко');
  goTo(g, far.x, far.y); press(g, 2);
  assert.ok(g.ev('G.stage.school.done') > 0, 'снимок сгустка');
  assert.equal(g.ev('G.stage.school.fl[0].kd'), 'ph', 'сгусток оказался фотоном');
  assert.ok(g.ev(`Spot.q.some(s => s.txt === 'Это фотон γ')`));
  next(g); assert.equal(g.ev('SCHOOL[G.stage.school.i]'), 'casc'); g.ev('Spot.q = []'); // тяжёлый влетает, когда кадр сцены снят (урок 229)
  for (let t = 0; t < 400 && !g.ev('G.stage.school.done'); t++) {
    const b = near(g, `(CASC[b.kd] || b.kd === 'vtx') && !G.stage.school.got.includes(b.kd)`)[0];
    if (b) { goTo(g, b.x, b.y, 5); press(g, 2); } else g.step(10, true);
  }
  assert.deepEqual(sch(g, 'G.stage.school.got').sort(), ['heavy', 'light', 'mid', 'vtx'], 'снято каждое из каскада и след распада (урок 187)');
  next(g); assert.equal(g.ev('SCHOOL[G.stage.school.i]'), 'join');
  // 3 — удар: 1, 2, 3, 4 ⚡ по порядку; на 4 — квадрат
  for (let L = 1; L <= 4; L++) {
    goTo(g, ...Object.values(mid2(near(g, '!b.fly'))));
    press(g, Math.round(60 * (.25 + (L - 1) * g.ev('LV_T') + .7)));
    assert.equal(g.ev('G.stage.school.n'), L, `удар в ${L} ⚡ засчитан`);
    g.step(100, true);
  }
  assert.ok(g.ev(`G.stage.school.fl.some(b => b.kd === 'sq' && !b.dead)`), 'на 4 ⚡ вылетел квадрат');
  assert.ok(g.ev(`G.stage.capts.some(q => /квадрат/.test(q.txt))`), 'о квадрате — надпись у него (урок 227)');
  g.ev('Spot.q = []'); g.step(Math.ceil(60 * (g.ev('SCH_DONE') + g.ev('SCH_SQ'))) + 10, true); // квадрат можно рассмотреть: сцена ждёт дольше (урок 187)
  assert.equal(g.ev('SCHOOL[G.stage.school.i]'), 'drop');
  // 4 — разжать: поле берёт два фотона; отпустил — удар, их исход, у квадрата двое новых (урок 188); правая кнопка — улетают;
  // дважды — потом квадрат с фотоном
  g.step(120, true);
  press(g, 30);
  assert.equal(g.ev('G.stage.school.miss'), 1, 'отпустил — это удар, а не отмена');
  assert.equal(g.ev(`G.stage.school.fl.filter(b => !b.dead && b.kd === 'circ').length`), 6, 'у квадрата двое новых');
  for (let i = 1; i <= 2; i++) {
    g.step(90, true);
    goTo(g, ...Object.values(mid2(near(g, `b.kd === 'circ' && !b.fly`))));
    g.ev('mouse.clicked = true; mouse.down = true'); g.step(30, true);
    assert.equal(g.ev(`G.stage.school.cap.every(b => b.kd === 'circ')`), true, 'поле взяло два круга');
    assert.equal(g.ev('stCanDrop()'), true, '✕ на сенсоре видна: есть что разжать');
    assert.equal(g.ev('stDrop()'), true); g.step(2, true);
    assert.equal(g.ev('G.stage.school.n'), i);
  }
  g.step(90, true);
  const sq = near(g, `b.kd === 'sq'`)[0]; goTo(g, sq.x, sq.y);
  g.ev('mouse.clicked = true; mouse.down = true'); g.step(30, true);
  assert.equal(g.ev(`G.stage.school.cap && G.stage.school.cap.some(b => b.kd === 'sq')`), true, 'теперь квадрат и круг');
  g.ev('mouse.down = false'); g.step(2, true);
  assert.ok(g.ev('G.stage.school.done') > 0, 'квадрат с кругом столкнулись');
  next(g);
  assert.equal(g.ev('SCHOOL[G.stage.school.i]'), 'sum', 'разжать — освоено; дальше картинки: чему научился');
  g.ev('mouse.clicked = true'); g.step(1);
  assert.equal(g.ev('SCHOOL[G.stage.school.i]'), 'sum', 'сразу клик не уводит: картинки видны хотя бы миг');
  card(g);
  assert.equal(g.ev('SCHOOL[G.stage.school.i]'), 'sling', 'дальше рогатка');
  passSling(g); g.ev('Spot.q = []'); g.step(Math.ceil(60 * g.ev('SCH_DONE')) + 10, true);
  assert.equal(g.ev('SCHOOL[G.stage.school.i]'), 'fin', 'рогатка освоена: «Обучение пройдено»');
  card(g);
  assert.equal(g.ev('G.stage.school'), null, 'жесты освоены — дальше раскачка');
  assert.equal(g.ev('G.score'), score0, 'школа очков не даёт: её проходят не все');
  assert.ok(!g.ev(`document.body.classList.contains('tut')`));
  assert.equal(g.ev('G.stage.inf.go'), false, 'раскачка ждёт первого толчка');
  // во второй раз — школы нет
  const g2 = loadGame({ storage: Object.fromEntries(g.store) });
  g2.ev(`document.getElementById('go').onclick()`); g2.step(110);
  g2.ev('mouse.clicked = true; mouse.down = true'); g2.step(1);
  assert.equal(g2.ev('G.stage.school'), null);
  assert.equal(g2.ev('G.stage.inf.go'), true, 'нажатие — сразу толчок поля');
});

test('школа жестов: Esc — пропустить; задание и подсказки школы без «обучения» в разметке', () => {
  const g = loadGame();
  g.ev(`document.getElementById('go').onclick()`); g.step(110);
  g.ev('mouse.clicked = true; mouse.down = true'); g.step(1); g.ev('mouse.down = false');
  assert.ok(g.ev('!!G.stage.school'));
  g.click('tutskip');
  assert.equal(g.ev('G.stage.school'), null);
  assert.equal(g.ev(`Known.has('gest:school')`), true);
  g.step(60, true);
  assert.equal(g.ev('G.stage.lit'), false, 'дальше — раскачка');
});

test('школа «Рогатка»: та же чаша, что в прологе — шарик сам не движется; бросок — колебание с трением; перетянул — вывалился; у края дважды — освоено', () => {
  const g = loadGame();
  g.ev(`document.getElementById('go').onclick()`); g.step(110);
  g.ev('mouse.clicked = true; mouse.down = true'); g.step(1); g.ev('mouse.down = false'); g.step(1, true);
  g.ev(`G.stage.school.i = SCH_I('sum'); G.stage.schoolNext()`);
  assert.equal(g.ev('SCHOOL[G.stage.school.i]'), 'sling');
  assert.equal(g.ev('G.stage.finger'), true, 'рогатка — пальцем, как в прологе');
  const p0 = sch(g, '[P.x, P.y]');
  g.step(120, true);
  assert.deepEqual(sch(g, '[G.stage.school.bw.u, G.stage.school.bw.v]'), [0, 0], 'не трогаешь — шарик лежит на дне');
  // слабый бросок: колеблется, теряя размах; не у края
  assert.ok(sling(g, .3) < .85, 'прицел: слабо');
  const tops = [];
  g.ev(`globalThis.__t = []; const f = G.stage.bowlTick.bind(G.stage); G.stage.bowlTick = (B, dt, cb) => f(B, dt, { ...cb, top: a => { __t.push(a); cb.top && cb.top(a); } })`);
  g.step(60 * 4, true); tops.push(...sch(g, '__t'));
  assert.ok(tops.length >= 3, 'качается туда-сюда: ' + tops);
  for (let i = 1; i < tops.length; i++) assert.ok(tops[i] < tops[i - 1], 'размах тает: ' + tops);
  assert.equal(g.ev('G.stage.school.n'), 0);
  assert.deepEqual(sch(g, '[P.x, P.y]'), p0, 'круг стоит: чаша неподвижна');
  // тугая резинка (только в школе): с полной резинкой со дна шарик не вываливается — дальше доли kS она тянется туже
  g.step(60 * 6, true);
  g.ev(`mouse.x = G.W / 2; mouse.clicked = true; mouse.down = true`); g.step(1); g.ev(`mouse.x = G.stage.school.bw.p0[0] + slingFullPx()`); g.step(1);
  assert.equal(g.ev('G.stage.school.bw.tight'), true, 'туго');
  assert.ok(g.ev('G.stage.bowlAim(G.stage.school.bw)') < 1, 'со дна не перетянуть');
  assert.ok(g.ev('G.stage.bowlAim(G.stage.school.bw)') >= .85, 'туго — значит у края');
  g.ev('G.stage.bowlCancel(G.stage.school.bw)'); g.step(1);
  // перетянул (резинка обычная, как в игре): прицел красный, шарик вываливается, новый — на дне
  g.ev('G.stage.school.bw.stiff = false; G.stage.school.bw.kS = undefined');
  const aim = sling(g, 1);
  assert.ok(aim > 1, 'прицел: за край — ' + aim);
  g.step(60, true);
  assert.equal(g.ev('G.stage.school.miss'), 1, 'вывалился');
  assert.ok(g.ev('G.stage.school.bw.out') > 0);
  g.step(60 * 1.5, true);
  assert.equal(g.ev('G.stage.school.bw.out'), 0); assert.equal(g.ev('G.stage.school.bw.u'), 0, 'новый шарик — на дне');
  // освоить: размах почти до края дважды
  passSling(g);
  assert.equal(g.ev('SCHOOL[G.stage.school.i]'), 'fin');
  card(g);
  assert.equal(g.ev('G.stage.school'), null, 'рогатка освоена — школа кончилась');
  assert.equal(g.ev(`Known.has('gest:school')`), true);
});

test('рецепт в задании: поколение II — только пара, сила «?»; после двух промахов — целиком; открытое раньше — сразу целиком', () => {
  const setup = g => g.ev(`['e', 'u', 'd', 'g', 'H', 'W', 'Z'].forEach(k => Codex.see(k)); const S = G.stage; S.rs.coll = 1; S.ep = 2; S.hig = 1; S.T = 40; S.epT = 50; S.need2 = ['mu', 'c', 'ta']; S.epDone = false;`);
  const step = g => json(g, `(s => ({ h: s.h, k: s.rx && s.rx.k }))(G.stage.steps()[0])`);
  const g = toField();
  setup(g);
  let s = step(g);
  assert.equal(s.k, -1, 'сила не названа');
  assert.match(s.h, /два фотона, подобрав силу удара/);
  g.ev(`__hit('ph', 'ph', 1)`); // родился e, а не μ — промах
  assert.equal(step(g).k, -1, 'один промах — рецепт ещё наполовину');
  g.ev(`__hit('ph', 'ph', 1)`);
  s = step(g);
  assert.equal(s.k, 2, 'два промаха — рецепт целиком');
  assert.match(s.h, /два фотона на ⚡⚡/);

  const g2 = toField({ storage: { protoCodex: JSON.stringify(['ph', 'mu']) } });
  setup(g2);
  assert.equal(step(g2).k, 2, 'μ уже открыт в прошлом забеге — рецепт сразу целиком');
});

test('частицы: удару не хватает на массу — словами и ⚡, без ГэВ: «остыло» или «сильнее», а не «мало энергии» (запас ⚡ ни при чём)', () => {
  const g = toField();
  g.ev(`(() => { const S = G.stage; S.hig = 1; for (const k of ['e', 'u', 'd', 'mu', 'c', 's', 'ta', 't', 'b']) { Codex.see(k); Codex.run.add(k); G.stage.handSp?.add(k); } })()`);
  g.ev('G.stage.T = 20');
  assert.match(g.ev(`G.stage.cellWhy({ c: 't' }, G.stage.lvE(4), false)`), /^остыло: на неё удара уже не хватит$/);
  g.ev('G.stage.T = 200');
  const why = g.ev(`G.stage.cellWhy({ c: 't' }, G.stage.lvE(1), false)`), k = +(why.match(/^нужен удар сильнее: (\d)⚡$/) || [])[1];
  assert.ok(k > 1, 'подсказка называет ступень ⚡: ' + why);
  assert.equal(g.ev(`G.stage.cellWhy({ c: 't' }, G.stage.lvE(${k}), false)`), '', `на ${k}⚡ уже рождается`);
  assert.notEqual(g.ev(`G.stage.cellWhy({ c: 't' }, G.stage.lvE(${k - 1}), false)`), '', `на ${k - 1}⚡ ещё нет`);
  assert.equal(g.ev(`G.stage.cellWhy({ c: 't' }, G.stage.lvE(4), false)`), '');
});

// Урок 189 (автор 04.12): «когда создали свет об этом надо сообщить игроку… всегда рассказывать зачем»; «подсветить нижнюю
// шкалу и зачем она нужна. Особенно покажи время. Распад поля надо визуально как-то показывать»
test('«Разогрев» (урок 189): первый свет — стоп-кадр «Создан свет», у шкалы и часов надписи без паузы (урок 227); часы рисуются', () => {
  const g = loadGame();
  g.ev(PREP.start); g.ev('Spot.clear()'); g.step(2);
  g.ev('G.stage.inf.go = true; G.stage.infBounce(.6)');
  const all = () => JSON.parse(g.ev('JSON.stringify((Spot.on ? [Spot.txt] : []).concat(Spot.q.map(s => s.txt)))'));
  assert.deepEqual(all(), ['Создан свет']);
  const caps = () => g.ev('G.stage.capts.map(q => q.txt).join("|")');
  assert.match(caps(), /качество разогрева[\s\S]*\|Это часы поля/, 'шкала и часы — надписи');
  assert.match(g.ev('HEAT_SPOT.light[1]'), /фотон даёт ⚡ на удар/); assert.match(g.ev('HEAT_SPOT.scale[1]'), /горячее/); assert.match(g.ev('HEAT_SPOT.clock[1]'), /распадается/);
  g.ev('G.stage.capts = []; G.stage.captAt = {}; G.stage.infBounce(.6)'); assert.equal(all().length, 1, 'второй свет — без новых стоп-кадров');
  assert.equal(caps(), '', '…и без надписей: они раз за забег');
  g.ev('Spot.clear(); G.stage.inf.t = 22; G.stage.caption(atP(), "x"); render()'); // последние секунды: красные часы и искры рисуются без ошибок (и надписи)
  assert.ok(g.ev('G.stage.infClockAt()[0]') <= g.ev('G.W') - 30, 'часы на экране');
});

// Урок 216 (автор 04.12 со снимком: «Тут какая то пустота»; «квадрат это условность для обучения»)
test('урок 216: заголовок стоп-кадра с ⚡ — нарисованные молнии; квадрат в текстах — метка, а не частица', () => {
  const g = loadGame();
  g.ev(PREP.start); g.ev('Spot.clear()'); g.step(1);
  g.ev(`globalThis.__z = 0; const z0 = zapIcon; zapIcon = function (...a) { __z++; return z0(...a); };
    Spot.show({ x: P.x, y: P.y }, '⚡⚡⚡⚡: новое', 'строка без молний', 3); Spot.t = 1; render()`);
  assert.ok(g.ev('Spot.on && Spot.txt') === '⚡⚡⚡⚡: новое');
  assert.equal(g.ev('__z'), 4, 'четыре молнии заголовка нарисованы');
  assert.doesNotMatch(g.ev('HIT_TXT[4]'), /квадрат/);
  assert.match(g.ev('HIT_TXT[4]'), /незнаком/);
});

// Урок 218 (автор 04.12): «Мы всегда говорим лишь о том, что можно сделать в этом забеге!»
test('урок 218: стоп-кадр «Мягкий и жёсткий свет» не зовёт раскачать снова — раскачка позади', () => {
  const g = loadGame();
  const t = g.ev('PH_DIFF[1]');
  assert.doesNotMatch(t, /раскачаешь/i);
  assert.match(t, /лови его первым/);
  assert.doesNotMatch(t, /—/);
});
