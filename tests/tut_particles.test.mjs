// Обучение эпохи 1 «Частиц» (просьба 28.11): каждое действие — отдельно и по порядку.
// Свет вспышки кончается (собрать весь) → закон «Свет» генерирует свет сам → «Свет II» впервые зажигает
// 2 горячих источника → свет из источника открывает соединение → зарядка тратит ⚡ (и возвращает, если разжать).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function lit(seed = 3) {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump());
  g.ev(`Cine.clear(); Spot.clear(); Codex.see('ph')`);
  return g;
}
const first = g => g.ev('(() => { const s = G.stage.steps().find(x => !x.d); return s ? s.t : null; })()');
const nPh = g => g.ev(`G.stage.phLeft()`);

test('обучение: свет вспышки кончается, нового нет и соединять нельзя — пока нет закона «Свет»', () => {
  const g = lit();
  assert.equal(g.ev('G.stage.ep'), 0);
  assert.ok(g.ev('G.stage.stashN') > 0, 'вспышка дала свет');
  assert.equal(first(g), 'Собрать весь свет');
  assert.equal(g.ev('G.stage.fieldOn()'), false, 'соединять пока нельзя');
  assert.equal(g.ev('G.stage.hzN()'), 0, 'горячих источников ещё нет');
  // весь свет пойман: в мире — ни одного фотона, и новые не рождаются
  g.ev('(() => { const S = G.stage; for (const o of S.p) if (o.sp === "ph") o.dead = true; })()');
  g.step(60 * 10);
  assert.equal(nPh(g), 0, 'без закона свет не генерируется');
  assert.ok(g.ev('G.stage.outAt') >= 0, 'свет кончился — замечено');
  assert.equal(first(g), 'Сформировать закон «Свет»');
  assert.ok(g.ev('G.stage.shopOk()'), 'лавка открыта — там закон');
});

test('обучение: закон «Свет» генерирует свет по Вселенной; «Свет II» впервые зажигает 2 источника; свет из них, потом «Ливень» открывают соединение', () => {
  const g = lit();
  g.ev('(() => { const S = G.stage; for (const o of S.p) if (o.sp === "ph") o.dead = true; })()');
  g.step(60 * 5);
  g.ev(`(() => { const S = G.stage; S.kn += 500; S.chap = 3; S.buy(S.shopItems().findIndex(it => it.r && it.r.k === 'ph')); })()`);
  g.ev('Cine.clear(); Spot.clear()');
  assert.equal(g.ev('G.stage.rs.ph'), 1);
  // показ закона короткий (LAW_WAIT): шаг виден сразу после покупки, а не через 6 с (урок 277: тест ждал дольше показа)
  assert.equal(first(g), 'Закон «Свет» работает', 'сперва показ закона (урок 143)');
  g.step(60 * 6);
  assert.ok(nPh(g) > 3, `свет генерируется сам: ${nPh(g)} γ`);
  assert.equal(g.ev('G.stage.hz.length'), 0, 'закон I источников не зажигает');
  for (let k = 0; k < 120; k++) { g.step(1); g.ev('Cine.clear(); Spot.clear()'); }
  assert.equal(first(g), 'Поймать 15 γ нового света');
  // ловля засчитывается
  g.ev('(() => { const S = G.stage; S.lawCaught = 15; })()');
  assert.equal(first(g), 'Ещё больше света: улучшить закон «Свет»');
  assert.equal(g.ev('G.stage.fieldOn()'), false, 'соединять ещё рано');
  assert.equal(g.ev(`G.stage.shopItems().filter(it => it.r && it.r.k === 'ph').length`), 0, '«Свет II» — только когда о нём рассказали (глава 4)');
  g.ev('G.stage.chap = 4');
  g.ev(`(() => { const S = G.stage; S.buy(S.shopItems().findIndex(it => it.r && it.r.k === 'ph')); })()`);
  g.ev('Cine.clear(); Spot.clear()');
  assert.equal(g.ev('G.stage.rs.ph'), 2);
  // «Свет II»: один источник сразу в кадре (не у круга), второй вспыхивает сам по Вселенной (автор 03.12, урок 178)
  assert.equal(g.ev('G.stage.hz.length'), 1, '«Свет II» — сразу источник в кадре');
  assert.equal(g.ev('G.stage.hzN()'), 2);
  assert.equal(first(g), 'Поймать 20 γ у горячего источника');
  // свет у источника: пойманный фотон рядом с пятном
  g.ev(`(() => { const S = G.stage, z = S.hz[0]; P.x = z.x; P.y = z.y; S.hzCaught = HZ_CATCH - 1;
    const o = S.mk('ph', false, z.x, z.y, 0, S.T); o.born = 1; S.absorb(o); })()`);
  g.step(2);
  assert.ok(g.ev('G.stage.hzCaught') >= g.ev('HZ_CATCH'), 'фотон у источника засчитан');
  // урок 97: финал главы 1 — «Ливень»; соединение открывает его конец
  assert.equal(first(g), 'Задание выполнено', 'перед вызовом — свободная игра (урок 228)');
  assert.equal(g.ev('G.stage.fieldOn()'), false, 'сначала ливень');
  g.ev('G.stage.chap = 4.5; G.stage.exCh = 4.5; G.stage.exT = 99; Cine.clear(); Spot.clear()'); g.step(2);
  g.ev('G.stage.fc.t = FC_T'); g.step(2);
  assert.equal(g.ev('G.stage.joinOk'), true);
  assert.equal(g.ev('G.stage.fieldOn()'), true, 'соединение открыто');
  assert.equal(first(g), 'Соединить два фотона: электрон');
});

test('обучение: зарядка тратит ⚡ по ступени и подсвечивает трату на шкале; разжал без удара — ⚡ вернулись', () => {
  const g = lit();
  g.ev(PREP.light); g.ev(PREP.hit);
  g.ev('G.stage.lvTop = () => LV_N');
  g.ev('Cine.clear(); Spot.clear()');
  // зажать пару и держать до ступени 2: шкала потеряла 2 ⚡, два деления вспыхнули
  const r = JSON.parse(g.ev(`(() => { const S = G.stage; S.en = E_CAP;
    for (const o of S.p) if (!o.dead && Math.hypot(o.x - P.x, o.y - P.y) < S.fr() * 1.6) o.dead = true; update(1 / 60);
    const A = S.mk('ph', false, P.x + .5, P.y, 0, S.T), B = S.mk('ph', false, P.x - .5, P.y, Math.PI, S.T); A.born = B.born = 1; A.cd = B.cd = 2;
    mouse.clicked = true; mouse.down = true; let n = 0, fx = 0, t2 = null;
    while (n < 900 && !(S.focus && (S.focus.lv || 0) >= 2)) { update(1 / 60); n++; fx = Math.max(fx, S.spendFx.length); if (S.focus && S.focus.lv >= 1 && t2 === null) t2 = n; }
    const en = S.en; S.drop(); mouse.down = false; update(1 / 60);
    return JSON.stringify({ lv: S.focus ? 1 : 0, spent: E_CAP - en, fx, n, t2, back: S.en }); })()`));
  assert.ok(r.spent >= 2 - 1e-6 && r.spent < 3, `ступень 2 взяла 2 ⚡, взято ${r.spent}`);
  assert.ok(r.fx >= 1, 'трата видна на шкале');
  assert.ok(r.n - r.t2 >= 60 * 1.5, `ступень длится ≥ 1,5 с (медленная зарядка): ${(r.n - r.t2) / 60} с`);
  assert.ok(Math.abs(r.back - 10) < 1e-6, `разжал — ⚡ вернулись: ${r.back}`);
});

// до шага «Поймать 20 γ у горячего источника»: «Свет II» куплен, источники горят
function toHz() {
  const g = lit();
  g.ev('(() => { const S = G.stage; for (const o of S.p) if (o.sp === "ph") o.dead = true; })()');
  g.step(60 * 5);
  g.ev(`(() => { const S = G.stage; S.kn += 900; S.chap = 4; S.buy(S.shopItems().findIndex(it => it.r && it.r.k === 'ph')); S.lawCaught = 15;
    S.buy(S.shopItems().findIndex(it => it.r && it.r.k === 'ph')); })()`);
  g.ev(`Cine.clear(); Cine.tick(99); Spot.clear(); Beat.clear(); Known.add('spot:Горячий источник'); Known.add('spot:Энергия ⚡')`); // шкалу ⚡ объяснили раньше, в главе «Свет»; Beat — сцены законов не ждём (урок 96)
  return g;
}

test('источник (урок 66): шаг стоит HZ_HELP с — надпись «заведи круг в пятно» у источника в кадре; увёл экран — компас у круга и надпись (урок 227)', () => {
  const g = toHz();
  assert.equal(first(g), 'Поймать 20 γ у горячего источника');
  assert.equal(g.ev('G.stage.hzTask()'), true);
  // источник в кадре, круг не в нём, ничего не ловим
  g.ev(`(() => { const S = G.stage, z = S.hz[0]; P.x = z.x + z.r + 1.2; P.y = z.y; cam.x = P.x; cam.y = P.y; })()`);
  const capt = re => g.ev(`G.stage.capts.some(q => ${re}.test(q.txt))`);
  // свет источника гасим: пойманный у пятна — уже «воспользовался» (hzIdle с нуля, урок 230), а тест о простое (урок 277)
  for (let i = 0; i < 60 * 16 && !capt('/оранжевое пятно/'); i++) g.ev(`(() => { const S = G.stage, z = S.hz[0]; P.x = z.x + z.r + 1.2; P.y = z.y; P.vx = P.vy = 0; cam.x = P.x; cam.y = P.y; for (const o of S.p) if (o.sp === 'ph') o.dead = true; Spot.clear(); update(1 / 60); })()`);
  assert.ok(capt('/оранжевое пятно/'), 'надпись у источника');
  // увёл экран: источников в кадре нет — компас
  // второй источник вспыхивает сам где угодно (урок 178) — для проверки компаса один источник и без новых
  g.ev(`(() => { const S = G.stage, z = globalThis.__z || (globalThis.__z = { x: S.hz[0].x, y: S.hz[0].y }); S.hz = [S.hz[0]]; S.hzCd = 1e9; P.x = z.x + 11; P.y = z.y; cam.x = P.x; cam.y = P.y; })()`);
  assert.ok(g.ev('G.stage.hzCompassAt()'), 'компас у круга');
  for (let i = 0; i < 60 * 16 && !capt('/по стрелке/'); i++) g.ev(`(() => { const S = G.stage, z = globalThis.__z || (globalThis.__z = { x: S.hz[0].x, y: S.hz[0].y }); P.x = z.x + 11; P.y = z.y; P.vx = P.vy = 0; cam.x = P.x; cam.y = P.y; S.hzCd = 1e9; for (const o of S.p) if (o.sp === 'ph') o.dead = true; Spot.clear(); update(1 / 60); })()`);
  assert.ok(capt('/по стрелке/'), 'надпись у компаса');
  assert.doesNotMatch(g.ev('G.stage.capts.map(q => q.txt).join()'), /справа|слева|внизу|сверху|—/);
});

test('электрон аннигилировал до снимка — шаг сам говорит, что случилось, и метит 1 ⚡ на круге заряда', () => {
  const g = toHz();
  g.ev(`(() => { const S = G.stage; S.joinOk = true; S.pairs = 1; S.handSp.add('e'); for (const o of S.p) if (o.sp === 'e') o.dead = true; })()`);
  assert.equal(first(g), 'Электрон исчез: создать снова и снять');
  assert.equal(g.ev(`G.stage.tgtLv('phph')`), 1);
  g.ev(`(() => { const S = G.stage, o = S.mk('e', false, P.x + 3, P.y, 0, 1); o.born = 1; })()`);
  assert.equal(first(g), 'Снять электрон', 'электрон есть — снимать');
});

test('аннигиляция в кадре — стоп-кадр с повтором: кто с кем (частица сплошная, античастица полая), имена со значком', () => {
  const g = toHz();
  g.ev(`(() => { const S = G.stage, a = S.mk('e', false, P.x + .1, P.y, 0, .01), b = S.mk('e', true, P.x - .1, P.y, 0, .01); a.born = b.born = 1; S.annihilate(a, b); })()`);
  assert.equal(g.ev('G.stage.annMem.a.anti'), false); assert.equal(g.ev('G.stage.annMem.b.anti'), true);
  assert.equal(g.ev('typeof G.stage.annMem.anim'), 'function');
  g.step(30); assert.equal(g.ev('Spot.on'), false, 'посреди главы — ждёт спокойного момента (урок 192)'); 
  for (let i = 0; i < 60 && g.ev(`Spot.txt`) !== 'Аннигиляция'; i++) { g.ev(`if (Spot.txt !== 'Аннигиляция') Spot.clear(); G.stage.chapAt = G.T`); g.step(1); }
  assert.equal(g.ev('Spot.txt'), 'Аннигиляция');
  assert.match(g.ev('Spot.sub'), /сплошная.*полая/s); assert.match(g.ev('Spot.sub'), /e⁻ и e⁺/);
  g.ev('Spot.o.anim(1, 100, 100, 60); Spot.o.anim(2.4, 100, 100, 60); Spot.o.anim(3, 100, 100, 60)'); // сценка рисуется во всех фазах без ошибок
});

test('стоп-кадр приглушает панели страницы (кроме цели): текст не уходит под «Законы Вселенной»', () => {
  const g = toHz();
  g.ev(`G.started = true; Spot.show({ x: P.x, y: P.y }, 'кадр', '')`);
  assert.equal(g.ev(`document.body.classList.contains('spotting')`), true);
  g.ev('Spot.t = 1; Spot.skip()');
  assert.equal(g.ev(`document.body.classList.contains('spotting')`), false);
});

test('обучение: не раскачал вовсе — вспышка всё равно даёт свет, «Собрать весь свет» не засчитывается сам (урок 105)', () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start);
  // раскачки не было: света нет; вспышка (поле распалось само)
  g.ev('(() => { const S = G.stage; for (const o of S.p) if (o.sp === "ph") o.dead = true; S.inf.made = S.inf.made.map(() => 0); S.ignite(); })()');
  g.ev(`Cine.clear(); Spot.clear()`);
  assert.ok(g.ev('G.stage.stashN') > 0 && g.ev("G.stage.stashN") === g.ev("STASH_E"), 'вспышка дала мягкий свет');
  assert.equal(nPh(g), g.ev('G.stage.stashN'));
  g.step(60 * 5);
  assert.equal(g.ev('G.stage.outAt'), -1, 'свет ещё не собран');
  assert.equal(first(g), 'Собрать весь свет');
  assert.doesNotMatch(g.ev('JSON.stringify(G.stage.steps().find(s => s.t === "Собрать весь свет").p)'), /\[0,0\]/);
});
