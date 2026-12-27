// Учит действием, а не текстом: пустой клик не тратит ⚡, важное родилось — стоп-кадр со стрелкой,
// жест «зажми у двух» не вышел — его сразу показывают снова. Тексты законов — без «без тебя».
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const lit = (storage) => {
  const g = loadGame({ seed: 7, storage });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light); g.ev(PREP.hit);
  g.ev(`G.stage.chap = 6; G.stage.wall.st = 2; Cine.clear(); Cine.tick(99); Spot.clear()`); // глава «Глюоны»: её лента — не этот урок; барьер пробит — удар в полную силу (урок 97)
  return g;
};
// вокруг детектора — пусто (или только то, что поставили)
const clear = `for (const o of G.stage.p) if (Math.hypot(o.x - P.x, o.y - P.y) < G.stage.hr() * 2) o.dead = true; G.stage.tracks = [];`;
// зажать поле на полсекунды там, где ловить нечего (кванты рядом гасим каждый кадр), и отпустить
const holdEmpty = `mouse.clicked = true; mouse.down = true; for (let i = 0; i < 30; i++) { for (const o of G.stage.p) if (Math.hypot(o.x - P.x, o.y - P.y) < G.stage.fr() * 3) o.dead = true; update(1 / 60); } mouse.down = false; update(1 / 60)`;

test('пустой клик и клик по знакомому свету — ⚡ цела, подсказка: свет ловится кругом', () => {
  const g = lit();
  g.ev(`${clear} G.stage.en = 5; G.stage.shotCd = 0; G.stage.snapshot()`);
  assert.equal(g.ev('G.stage.en'), 5, 'пусто — без траты');
  assert.equal(g.ev('G.stage.st.empty'), 1);
  g.ev(`G.stage.shotCd = 0; const o = G.stage.mk('ph', false, P.x + .1, P.y, 0, 1); o.born = 1; G.stage.snapshot()`);
  assert.equal(g.ev('G.stage.en'), 5, 'знакомый фотон в круге — снимать нечего');
  assert.ok(g.ev(`G.stage.floats.some(f => /свет ловится кругом/.test(f.txt))`), 'подсказка: кликать по свету не нужно');
  g.ev(`G.stage.shotCd = 0; const q = G.stage.mk('e', false, P.x - .1, P.y, 0, 1); q.born = 1; G.stage.snapshot()`);
  assert.equal(g.ev('G.stage.en'), 4, 'новое в круге — снимок стоит 1 ⚡');
});

test('тексты законов — без «без тебя»', () => {
  const g = loadGame({ seed: 7 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  assert.doesNotMatch(g.ev(`document.getElementById('cinein').innerHTML`), /без тебя/);
  assert.doesNotMatch(g.ev(`G.stage.steps().map(s => s.h + s.t).join()`), /без тебя/);
});

test('стоп-кадр: глюон третьей струи впервые в жизни — время стоит, стрелка к нему; второй раз — нет', () => {
  const g = lit({ protoCodex: JSON.stringify(['ph', 'e']) });
  g.ev(`G.stage.pairs = 1; Codex.see('e'); Known.add('spot:Горячий источник'); Known.add('spot:Удар стоит энергии'); Known.add('done:light'); Spot.clear()`); // источник и трата ⚡ — не этот урок (их стоп-кадры ждали бы в очереди первыми)
  const r = g.ev(`__hit('ph', 'ph', LV_N)`);
  assert.ok(r.born.includes('g'), `родилось: ${r.born}`);
  assert.equal(g.ev('Spot.on'), true);
  assert.match(g.ev('Spot.txt'), /глюон/);
  assert.equal(g.ev(`Spot.o.sp`), 'g', 'стрелка — на глюон');
  g.ev('Spot.skip()'); assert.equal(g.ev('Spot.on'), true, 'клик в первые 0,5 с не смахивает');
  g.ev('Spot.tick(.6); Spot.skip()'); assert.equal(g.ev('Spot.on'), false);
  g.ev(`__hit('ph', 'ph', LV_N)`);
  assert.doesNotMatch(g.ev('Spot.on ? Spot.txt : ""'), /глюон/, 'глюон — один раз за забег (дальше — следующая новая: кварк u)');
});

test('стоп-кадр новой частицы: снята в этом забеге — без остановки; знакома по прошлым, но не снята — снова (урок 66)', () => {
  const g = lit({ protoCodex: JSON.stringify(['ph', 'e', 'g']) });
  g.ev(`G.stage.pairs = 1; Codex.see('e'); Codex.see('g'); Known.add('spot:Горячий источник'); Known.add('spot:Удар стоит энергии')`);
  g.ev(`Codex.see('u'); __hit('ph', 'ph', LV_N)`);
  assert.equal(g.ev('Spot.on'), false, 'снят в забеге');
  const h = lit({ protoCodex: JSON.stringify(['ph', 'e', 'g']) });
  h.ev(`G.stage.pairs = 1; Codex.see('e'); Known.add('spot:Горячий источник'); Known.add('spot:Удар стоит энергии')`);
  h.ev(`__hit('ph', 'ph', LV_N)`);
  assert.equal(h.ev('Spot.on'), true, 'в прошлом забеге снимал — в этом снова учим');
});

test('стоп-кадр новой частицы: что родилось и от какого удара; не та, что ждёт шаг, — «шаг пока другой»', () => {
  const g = lit();
  // урок 97: после электрона шаг ждёт мюон (глава 2); удар в полную силу — уже после барьера (lit его пробивает)
  g.ev(`G.stage.pairs = 1; Codex.see('e'); Known.add('spot:Горячий источник'); Known.add('spot:Удар стоит энергии'); Known.add('done:light'); Spot.clear()`);
  assert.equal(g.ev('G.stage.steps().find(s => !s.d).t'), 'Исследовать удары посильнее', 'шаг ждёт мюон или тау (урок 242)');
  const r = g.ev(`__hit('ph', 'ph', LV_N)`);
  assert.ok(r.born.includes('g'), `родилось: ${r.born}`);
  assert.equal(g.ev('Spot.on'), true);
  assert.match(g.ev('Spot.txt'), /глюон/);
  const sub = g.ev('Spot.sub');
  assert.match(sub, /удара в ⚡⚡⚡⚡/); assert.match(sub, /снимок/); assert.match(sub, /Шаг задания пока другой/);
  assert.doesNotMatch(sub, /—/, 'без длинного тире');
});

test('шаг «Соединить два фотона: электрон» — сделал, и он сделан, даже когда e⁻ улетел', () => {
  const g = lit();
  g.ev(`G.stage.pairs = 1; G.stage.handSp.add('e')`);
  assert.notEqual(g.ev('G.stage.steps().find(s => !s.d).t'), 'Соединить два фотона: электрон');
});

test('удары посильнее: на круге заряда пульсирует ступень, которую ещё не пробовал (tgtLv), у фотонов — 2, потом 3', () => {
  const g = lit();
  g.ev(`(() => { const S = G.stage; S.pairs = 1; Codex.see('e'); Codex.see('g'); S.handSp.add('e'); })()`);
  assert.equal(g.ev('G.stage.steps().find(s => !s.d).t'), 'Исследовать удары посильнее');
  assert.equal(g.ev(`G.stage.tgtLv('phph')`), 2);
  g.ev(`G.stage.handSp.add('mu')`);
  assert.equal(g.ev(`G.stage.tgtLv('phph')`), 3, 'мюон есть — пульсирует третья ступень');
  g.ev(`G.stage.handSp.delete('mu')`);
  assert.equal(g.ev(`G.stage.tgtLv('gg')`), 0, 'другая пара — без метки');
});

test('жест не вышел (зажал — пары нет): подсказка с жестом и курсор-подсказка — сразу', () => {
  const g = lit();
  assert.equal(g.ev('G.stage.fieldOn()'), true);
  g.ev(`G.stage.learn.smash = false; G.stage.coach.idle = 0; ${holdEmpty}`);
  assert.ok(g.ev('G.stage.t - G.stage.missT') < .1, 'промах замечен');
  assert.ok(g.ev('G.stage.coach.idle') >= g.ev('COACH_IDLE') - .1, 'курсор-подсказка — без ожидания');
  g.ev(`G.stage.learn.smash = true; G.stage.missT = -99; ${holdEmpty}`);
  assert.equal(g.ev('G.stage.missT'), -99, 'жест освоен — промах не учит заново');
});

// что показывает подсказка у детектора (а не только пишет): шпион на hintIcons
const spy = `globalThis.__g = []; hintIcons = (k) => { __g.push(k); };`;
const shown = g => g.ev(`(() => { __g.length = 0; G.stage.capts = []; G.stage.coach.kind = null; G.stage.coach.idle = 0; render(); return __g.join(); })()`);

test('показ, а не текст: закон по карману — «залети в шестиугольник»', () => {
  const g = loadGame({ seed: 7 });
  g.ev(PREP.start); g.ev(spy);
  g.ev(PREP.pump()); g.ev(`Cine.clear(); Cine.tick(99); Spot.clear(); G.stage.capts = []; G.stage.kn += 50`);
  const says = `(() => { const t = [], l = tipLine; tipLine = (...a) => { t.push(String(a[0])); return l(...a); }; G.stage.capts = []; G.stage.coach.kind = null; G.stage.coach.idle = 0; render(); tipLine = l; return t.join('|'); })()`;
  assert.doesNotMatch(g.ev(says), /шестиугольник/, 'до главы «Закон» областей нет — и слов о них');
  g.ev(`G.stage.chap = 4; G.stage.capts = []`);
  assert.match(g.ev(says), /залети в шестиугольник «Свет»/, 'глава «Закон», хватает на закон света');
});

test('показ, а не текст: снимка ещё не было — значок клика; жест не вышел — «зажми → отпусти»', () => {
  const g = lit(); g.ev(spy);
  g.ev(`Codex.see('ph'); Cine.clear(); Beat.clear(); Spot.clear(); G.stage.learn.snap = false; G.stage.en = E_CAP; G.stage.full = true; PH_CLS.forEach((_, c) => G.stage.measure(c)); G.stage.learn.buy = true`);
  g.ev(`for (const o of G.stage.p) if (Math.hypot(o.x - P.x, o.y - P.y) < G.stage.fr() * 2.3) o.dead = true; G.stage.tracks = [];`); // два кванта у круга (twoNear) — это уже подсказка удара
  assert.equal(shown(g), 'click');
  g.ev(`G.stage.learn.snap = true; G.stage.learn.smash = false; G.stage.missT = G.stage.t`);
  assert.equal(shown(g), 'holdrel');
});

// Просьбы 28.11: «я не зажал между двумя фотонами, и подсказка больше не показывается — вдруг я не понимаю»;
// «в главе «Собрать весь свет» всё, что за экраном, — маленькими стрелками»
test('столкновение не освоено: строка у детектора при двух квантах рядом — и после таймера подсказок; курсор-подсказка повторяется', () => {
  const g = lit();
  const line = 'чтобы столкнуть, зажми у двух фотонов и отпусти';
  g.ev(`${clear} G.stage.learn.smash = false; G.stage.missT = -99; G.stage.focus = null; Tips.m[${JSON.stringify(line)}] = 999;
    const a = G.stage.mk('ph', false, P.x + .3, P.y, 0, 1), b = G.stage.mk('ph', false, P.x + .5, P.y + .1, 1, 1); a.born = b.born = 1; a.v = b.v = 0`);
  const said = g.ev(`(() => { const L = [], f = tipLine; globalThis.tipLine = (t, ...r) => { L.push(t); return f(t, ...r); }; G.stage.drawHint(300, 300, 40); globalThis.tipLine = f; return L; })()`); // у слова «фотонов» свой значок, и label видит строку кусками
  assert.ok(said.includes(line), 'строка не выгорает, пока не сделано: ' + said.join(' | '));
  // курсор-подсказка: уже показан однажды — снова, если долго не зажимал
  g.ev(`G.stage.coachSeen.add('hold'); G.stage.coach.kind = null; G.stage.coach.idle = 0; G.stage.litT = 99; G.stage.learn.buy = true; G.stage.learn.absorb = true; G.stage.learn.snapNew = true; G.stage.en = 9`);
  g.ev(`for (let i = 0; i < 60 * 4; i++) G.stage.tickCoach(1 / 60)`);
  assert.equal(g.ev('G.stage.coach.kind'), null, 'повтор — не сразу');
  g.ev(`for (let i = 0; i < 60 * 5; i++) G.stage.tickCoach(1 / 60)`);
  assert.equal(g.ev('G.stage.coach.kind'), 'hold', 'не зажимал COACH_AGAIN с — показан снова');
  // урок 280: пауза до следующего повтора — от конца показа (было от начала: курсор летел снова через 0,2 с, стрелка мигала)
  g.ev(`for (let i = 0; i < 60 * (COACH_T + .2); i++) G.stage.tickCoach(1 / 60)`);
  assert.equal(g.ev('G.stage.coach.kind'), null, 'показ кончился');
  g.ev(`for (let i = 0; i < 60 * (COACH_AGAIN - 1.5); i++) G.stage.tickCoach(1 / 60)`); // показ кончился до 1 с назад
  assert.equal(g.ev('G.stage.coach.kind'), null, 'между показами — COACH_AGAIN с тишины, строка и стрелка держатся');
  g.ev(`for (let i = 0; i < 60 * 2.5; i++) G.stage.tickCoach(1 / 60)`);
  assert.equal(g.ev('G.stage.coach.kind'), 'hold', 'потом — снова');
});

test('«Собрать весь свет»: каждый фотон за кадром — мелкая стрелка у края', () => {
  const g = lit();
  g.ev(`(() => { const S = G.stage; S.rs.ph = 0; S.outAt = -1; for (const o of S.p) o.dead = true;
    for (let k = 0; k < 6; k++) { const o = S.mk('ph', false, P.x + 30 * Math.cos(k), P.y + 30 * Math.sin(k), 0, 1); o.born = 1; } })()`);
  const n = g.ev(`(() => { let n = 0; const f = edgeArrows; globalThis.edgeArrows = (pts, k, sc) => { if (sc < 1) n += pts.length; return f(pts, k, sc); }; G.stage.drawArrows(); globalThis.edgeArrows = f; return n; })()`);
  assert.equal(n, 6, 'все шесть, а не три ближайших');
  g.ev('G.stage.outAt = 1');
  const m = g.ev(`(() => { let n = 0; const f = edgeArrows; globalThis.edgeArrows = (pts, k, sc) => { if (sc < 1) n += pts.length; return f(pts, k, sc); }; G.stage.drawArrows(); globalThis.edgeArrows = f; return n; })()`);
  assert.equal(m, 0, 'свет собран — мелких стрелок нет');
});

// Просьба 28.11: «нет подсказки, что надо поехать и заснять новые частицы; игрок повторяет удары, но никто не показывает»
test('новое родилось и не снято: строка «навести круг — снимок» (за кадром — «догнать по стрелке»); второй удар — стоп-кадр', () => {
  const g = lit();
  const sp = g.ev(`G.stage.need0.find(sp => !Codex.has(sp) && SM[sp].kind !== 'boson')`);
  assert.ok(sp, 'есть неоткрытое для задания');
  const hint = () => g.ev(`(() => { const L = [], f = label; globalThis.label = (t, ...r) => { L.push(t); return f(t, ...r); }; G.stage.focus = null; G.stage.drawHint(300, 300, 40); globalThis.label = f; return L.join(' | '); })()`);
  g.ev(`${clear} Spot.clear(); globalThis.__u = G.stage.mk('${sp}', false, P.x + 1, P.y, 0, .1); __u.born = 1`);
  assert.match(hint(), /новая частица .+: наведи на неё круг/);
  g.ev(`__u.x = P.x + 60`);
  assert.match(hint(), /за кадром: догони её по стрелке/);
  g.ev(`G.stage.unsnapHits = 0; G.stage.unsnapHit()`);
  assert.equal(g.ev('Spot.q.length + (Spot.on ? 1 : 0)'), 0, 'первый удар — без остановки');
  g.ev(`G.stage.unsnapHit()`);
  assert.equal(g.ev('Spot.q.length + (Spot.on ? 1 : 0)'), 0, 'второй удар — тоже без остановки (урок 227)');
  assert.ok(g.ev(`G.stage.capts.some(q => /ещё не снят, а задание ждёт его снимка/.test(q.txt))`), 'второй удар, а новое не снято — надпись у частицы');
  g.ev(`Spot.clear(); __u.dead = true`);
  assert.doesNotMatch(hint(), /новая частица/);
});
