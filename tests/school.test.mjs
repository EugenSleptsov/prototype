// Школа жестов, 29.11 (игрок: «пауз почти нет, а это самый важный этап»; «раскидал два круга — как собрать?»; «разжать без
// удара: не справляется — явно показать паузой»; «переход к рогатке резкий — картинками, чему научился»; «шарик всё падает —
// резинку туже, только в обучении»; «после рогатки — завершающий экран»; «жесты невозможно перепройти»). Урок GDD 68.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

const sch = (g, e) => JSON.parse(g.ev(`JSON.stringify(${e})`));
// начать забег и войти в школу (первое нажатие проявляет поле)
const toSchool = (opts = {}, why = true) => {
  const g = loadGame(opts);
  g.ev(`document.getElementById('go').onclick()`); g.step(110);
  g.ev('mouse.clicked = true; mouse.down = true'); g.step(1); g.ev('mouse.down = false'); g.step(1);
  if (why) { g.step(1); g.ev('Cine.t = 1; Cine.skip()'); g.play(1); } // экран «Зачем она» (урок 174) закрыт крестиком
  return g;
};
const scene = g => g.ev('G.stage.school && SCHOOL[G.stage.school.i]');
const to = (g, k) => g.ev(`G.stage.school.i = SCH_I('${k}') - 1; G.stage.schoolNext()`);
const spot = g => g.ev('Spot.on ? Spot.txt : null');
// стоп-кадр показан — снять (клик «дальше»)
const skip = g => { g.ev('Spot.t = 1; Spot.skip()'); g.play(1); };
// надписи без паузы у цели (урок 227): их тексты через «|»
const cap = g => sch(g, 'G.stage.capts.map(q => q.txt)').join('|');

test('школа: каждый жест начинается стоп-кадром со сценкой жеста; пока стоп-кадр, сцена стоит', () => {
  const g = toSchool();
  assert.equal(scene(g), 'move');
  g.play(150);
  // сценка — сразу (без ожидания SPOT_GAP, урок 226); карточка задания (урок 191) — одним кадром через SPOT_GAP с игры (урок 227)
  assert.equal(spot(g), 'Круг: это ты');
  assert.ok(g.ev('typeof Spot.o.anim === "function"'), 'в пятне — сценка: курсор сам ведёт круг');
  g.play(30, true); g.ev('render()'); // сценка рисуется без ошибок
  assert.doesNotMatch(g.ev('Spot.sub'), /—/, 'без длинного тире');
  skip(g); g.play(60 * 3);
  assert.equal(spot(g), null, 'сразу за кадром — игра, а не следующий кадр');
  g.play(60 * 6);
  assert.equal(spot(g), 'Задание'); assert.match(g.ev('Spot.sub'), /один шаг/);
  assert.match(g.ev('Spot.sub'), /Метки показывают все шаги главы/, 'путь шагов — в том же кадре (урок 227)'); skip(g); g.play(60 * 9);
  assert.equal(spot(g), null, 'второго кадра о карточке нет');
  // «девять» — тот же жест: надпись у круга, не кадр (урок 226)
  for (const [k, t] of [['look', 'Посмотреть'], ['casc', 'Распад'], ['join', 'Удар: 1, 2, 3, 4'], ['drop', 'Разжать без удара'], ['sling', 'Рогатка']]) {
    to(g, k); g.play(150);
    assert.equal(spot(g), t, `сцена ${k}`);
    g.ev('render()');
    skip(g);
  }
});

test('школа: первый экран говорит, зачем она, и держит паузу; «Рогатка» говорит, зачем качать поле; значки кнопок мыши у сценки', () => {
  const g = toSchool({}, false); g.step(1);
  assert.equal(g.ev('Cine.stop'), true);
  assert.match(g.ev(`document.getElementById('cinein').innerHTML`), /Зачем она/);
  g.ev('Cine.t = 1; Cine.skip()'); g.play(150);
  assert.equal(spot(g), 'Круг: это ты'); skip(g);
  to(g, 'sling'); g.play(150);
  // «зачем качать поле» — в самом кадре «Рогатка», а не отдельным кадром перед ним (урок 226)
  assert.equal(spot(g), 'Рогатка'); assert.match(g.ev('Spot.sub'), /Поле спит/); assert.match(g.ev('Spot.sub'), /свет/);
});

test('школа: картинки «Ты научился» перед рогаткой и «Обучение пройдено» после; панели приглушены; клик — дальше', () => {
  const g = toSchool();
  to(g, 'sum'); g.play(2);
  assert.equal(spot(g), null, 'на картинках стоп-кадра нет');
  assert.ok(g.ev(`document.body.classList.contains('spotting')`), 'панели страницы приглушены');
  g.ev('render()');
  g.step(60); g.ev('mouse.clicked = true'); g.step(1);
  assert.equal(scene(g), 'sling');
  g.play(150); assert.equal(spot(g), 'Рогатка'); skip(g);
  assert.ok(!g.ev(`document.body.classList.contains('spotting')`), 'картинки ушли — панели снова видны');
  to(g, 'fin'); g.ev('render()');
  g.step(60); g.ev('mouse.clicked = true'); g.step(1);
  assert.equal(g.ev('G.stage.school'), null, 'обучение пройдено — дальше раскачка');
  assert.equal(g.ev(`Known.has('gest:school')`), true);
});

test('школа: Esc на последней картинке — школа пройдена, а не пропущена', () => {
  const g = toSchool();
  to(g, 'fin');
  g.ev(`globalThis.__m = []; const f = msg; msg = t => { __m.push(t); return f(t); }`);
  g.ev('G.stage.endSchool(false)');
  assert.ok(!sch(g, '__m').some(t => /пропущена/.test(t)));
});

test('школа: разжатая пара улетает, но через миг сходится обратно к кругу — её снова можно свести', () => {
  const g = toSchool();
  to(g, 'join');
  g.ev('(() => { const S = G.stage.school; for (const b of S.fl) { b.x = P.x + (b.x - P.x) * .3; b.y = P.y + (b.y - P.y) * .3; } })()');
  g.ev('mouse.clicked = true; mouse.down = true'); g.step(30);
  assert.equal(g.ev('G.stage.school.cap && G.stage.school.cap.length'), 2);
  assert.equal(g.ev('stDrop()'), true);
  g.step(60);
  const far = g.ev('Math.max(...G.stage.school.fl.map(b => Math.hypot(b.x - P.x, b.y - P.y)))');
  assert.ok(far > g.ev('G.stage.fr()') * .7, 'разлетелись: ' + far);
  g.step(60 * 5);
  const back = sch(g, 'G.stage.school.fl.map(b => Math.hypot(b.x - P.x, b.y - P.y))');
  for (const d of back) assert.ok(d < g.ev('G.stage.fr()'), 'вернулись в поле круга: ' + back);
});

test('школа «Разжать»: отпустил вместо правой кнопки — надпись «как» (кадр — с третьего раза); держишь пару — у круга значок правой кнопки', () => {
  const g = toSchool();
  to(g, 'drop'); g.play(150); skip(g);
  g.ev('(() => { const S = G.stage.school; for (const b of S.fl) { b.x = P.x + (b.x - P.x) * .3; b.y = P.y + (b.y - P.y) * .3; } })()');
  g.ev('mouse.clicked = true; mouse.down = true'); g.step(30);
  assert.equal(g.ev('G.stage.schoolHint()[1]'), 'rclick', 'значок жеста: правая кнопка');
  assert.doesNotMatch(g.ev('G.stage.schoolHint()[0]'), /—/);
  g.ev('render()');
  g.ev('mouse.down = false'); g.step(2);
  assert.equal(g.ev('G.stage.school.miss'), 1);
  g.play(150);
  assert.equal(spot(g), null, 'первый промах — надпись, не пауза (урок 227)');
  assert.match(cap(g), /отпустил, и вышел удар[\s\S]*правую/);
  g.ev('G.stage.school.miss = 2; G.stage.capts = []; G.stage.captAt = {}');
  g.ev('(() => { const S = G.stage.school; for (const b of S.fl) { b.x = P.x + (b.x - P.x) * .3; b.y = P.y + (b.y - P.y) * .3; } })()');
  g.ev('mouse.clicked = true; mouse.down = true'); g.step(30); g.ev('mouse.down = false'); g.step(2);
  g.play(150);
  assert.equal(spot(g), 'Ещё раз: как разжать', 'третий промах — кадр со сценкой');
});

test('школа «Рогатка»: сначала слегка; резинка тугая только в школе; вывалился, четыре слабых броска — надписи, без пауз (урок 227)', () => {
  const g = toSchool();
  to(g, 'sling'); g.play(150); skip(g); g.play(150); skip(g);
  assert.equal(g.ev('G.stage.school.bw.stiff'), true);
  assert.ok(!g.ev('G.stage.inf.stiff'), 'в прологе резинка обычная');
  assert.equal(g.ev('G.stage.school.sp'), 0, 'первое — качнуть слегка');
  g.ev(`mouse.x = G.W / 2; mouse.clicked = true; mouse.down = true`); g.step(1);
  g.ev(`mouse.x = G.stage.school.bw.p0[0] - .15 * slingFullPx()`); g.step(1); g.ev('mouse.down = false'); g.step(60 * 3);
  assert.equal(g.ev('G.stage.school.sp'), 1, 'слегка — засчитано, дальше до золотого края');
  // слабые броски
  for (let i = 0; i < 4; i++) {
    g.ev(`mouse.x = G.W / 2; mouse.clicked = true; mouse.down = true`); g.step(1);
    g.ev(`mouse.x = G.stage.school.bw.p0[0] - .3 * slingFullPx()`); g.step(1); g.ev('mouse.down = false'); g.step(60 * 3);
  }
  assert.equal(g.ev('G.stage.school.thr'), 4);
  g.play(2);
  assert.equal(spot(g), null); assert.match(cap(g), /сильнее/);
  // вывалился дважды (резинку делаем обычной: тугой со дна не перетянуть)
  for (let i = 0; i < 2; i++) {
    g.step(60 * 9); // та же надпись — не чаще CAP_CD (урок 229: 10 с)
    g.ev('G.stage.school.bw.stiff = false; G.stage.school.bw.kS = undefined');
    g.ev(`mouse.x = G.W / 2; mouse.clicked = true; mouse.down = true`); g.step(1);
    g.ev(`mouse.x = G.stage.school.bw.p0[0] + slingFullPx()`); g.step(1); g.ev('mouse.down = false'); g.step(60 * 2);
  }
  assert.equal(g.ev('G.stage.school.miss'), 2);
  g.play(2);
  assert.equal(spot(g), null); assert.match(cap(g), /перетянул, и шарик вывалился/);
  // тугая резинка рисуется (дрожит, пунктир до курсора)
  g.ev('G.stage.school.bw.stiff = true');
  g.ev(`mouse.x = G.W / 2; mouse.clicked = true; mouse.down = true`); g.step(1);
  g.ev(`mouse.x = G.stage.school.bw.p0[0] + slingFullPx()`); g.step(1, true);
  assert.equal(g.ev('G.stage.school.bw.tight'), true);
  assert.equal(g.ev('G.stage.schoolHint()[0]'), 'туго: отпускай');
});

test('«Жесты» на пути уровней: школу можно пройти заново, хоть она и пройдена', () => {
  const g = loadGame({ storage: { 'proto.known': JSON.stringify(['gest:school']) } });
  g.ev(`document.getElementById('path').onclick({ target: { closest: () => ({ dataset: { i: '-1' } }) } })`);
  assert.equal(g.ev('G.gest'), true);
  assert.equal(g.ev(`document.getElementById('go').textContent`), 'Начать: Жесты');
  g.ev(`document.getElementById('go').onclick()`); g.step(110);
  g.ev('mouse.clicked = true; mouse.down = true'); g.step(1); g.ev('mouse.down = false'); g.step(1);
  assert.ok(g.ev('!!G.stage.school'), 'школа снова');
  g.ev('G.stage.endSchool(false)');
  assert.equal(g.ev('G.gest'), false, 'один раз: следующий забег — как обычно');
  // другой уровень на пути снимает «Жесты»
  g.ev(`document.getElementById('path').onclick({ target: { closest: () => ({ dataset: { i: '-1' } }) } })`);
  g.ev(`document.getElementById('path').onclick({ target: { closest: () => ({ dataset: { i: '2' } }) } })`);
  assert.equal(g.ev('G.gest'), false); assert.equal(g.ev('G.fromI'), 2);
});

test('школа: тексты без длинного тире и без слов о месте на экране', () => {
  const g = toSchool();
  const T = sch(g, `Object.values(schTxt(false)).concat(Object.values(schTxt(true))).flat()`);
  const steps = sch(g, 'G.stage.schoolSteps().flatMap(s => [s.t, s.h, s.s])');
  for (const t of [...T, ...steps]) { assert.doesNotMatch(t, /—/, t); assert.doesNotMatch(t, /справа|слева|внизу|сверху/, t); }
});

test('школа «Удар» (урок 184): ступени по порядку — удар не в ту не засчитан, пара новая; нужная ступень — «отпустить!»', () => {
  const g = toSchool();
  to(g, 'join'); g.ev('Spot.q = []');
  g.ev('(() => { const S = G.stage.school; for (const b of S.fl) { b.x = P.x + (b.x - P.x) * .3; b.y = P.y + (b.y - P.y) * .3; } })()');
  g.ev('mouse.clicked = true; mouse.down = true'); g.step(30);
  assert.equal(g.ev('G.stage.school.lv'), 1);
  assert.equal(g.ev('G.stage.schoolHint()[0]'), 'отпусти!', 'нужна 1 ⚡ — уже она');
  g.step(Math.round(60 * g.ev('LV_T')));
  assert.equal(g.ev('G.stage.school.lv'), 2);
  assert.match(g.ev('G.stage.schoolHint()[0]'), /перебор/);
  g.ev('mouse.down = false'); g.step(2);
  assert.equal(g.ev('G.stage.school.n'), 0, '2 ⚡ вместо 1 — не засчитано');
  assert.ok(g.ev(`G.stage.school.fl.some(b => b.kd === 'pt' && b.nm === 'μ')`), 'исход 2 ⚡: мюоны (урок 188)');
  g.step(100);
  assert.equal(g.ev(`G.stage.school.fl.filter(b => !b.dead && !b.fly).length`), 2, 'новая пара');
});

test('школа «Вести» (урок 184): девятый сгусток распадается, когда круг уже рядом', () => {
  const g = toSchool();
  to(g, 'move9'); g.ev('Spot.q = []');
  g.ev(`(() => { const S = G.stage.school; S.fl.slice(1).forEach(b => b.dead = true); S.n = 8; const b = S.fl[0]; b.x = P.x + G.stage.hr() * 2; b.y = P.y; b.vx = b.vy = 0; })()`);
  g.step(1);
  assert.equal(g.ev('G.stage.school.fl[0].dead'), true, 'распался');
  assert.equal(g.ev('G.stage.school.n'), 8, 'не собран');
  assert.ok(g.ev('G.stage.school.done') > 0, 'сцена пройдена: урок «не всё успеешь»');
  assert.match(cap(g), /Девятый сгусток распался[\s\S]*Всё поймать не успеть/, 'надпись, не кадр (урок 227)');
  assert.ok(!g.ev(`Spot.q.length`));
});
// Значки мыши по словам (автор 04.12, урок 185: «какой это клик? левая кнопка мыши… везде где у нас сказано как-то выполнить
// действие, типа кликни или нажми, там всегда нужно иконку мыши рисовать»)
test('значки мыши (урок 185): строка, которая велит действие, сама получает значки; «кликать не нужно» и прошедшее — нет; сенсор — без значков', () => {
  const g = loadGame();
  const of = t => sch(g, `gestOf(${JSON.stringify(t)})`);
  assert.deepEqual(of('Наведи круг на сгусток и щёлкни левой кнопкой мыши'), ['move', 'click']);
  assert.deepEqual(of('не отпуская левую, нажми правую кнопку или X'), ['hold', 'rclick', 'key:X']);
  assert.deepEqual(of('зажми и веди: газ соберётся в комок. Отпусти в золотой полосе'), ['hold', 'move', 'release']);
  assert.deepEqual(of('рогатка: зажать шарик, оттянуть и отпустить'), ['hold', 'release']);
  assert.deepEqual(of('клик: дальше'), ['click']);
  assert.deepEqual(of('нажми или клавиша 1–3'), ['click', 'key:1–3']);
  assert.deepEqual(of('Колесо: зум'), ['wheel']);
  for (const t of ['Лови его кругом, кликать не нужно', 'Отпустил: это удар', 'Глюонов держится по одному', 'Не успел']) assert.deepEqual(of(t), [], t);
  // картинки школы: у каждого жеста свои значки, у «посмотреть» — левая кнопка
  assert.deepEqual(sch(g, 'SCH_MOUSE.look'), [['click'], 'левая кнопка']);
  assert.deepEqual(sch(g, 'Object.keys(SCH_MOUSE)'), ['move', 'look', 'join', 'drop', 'sling']);
  // страница: значки svg перед строкой
  assert.match(g.ev(`gestHtml('зажать, отпустить')`), /^<span class="gi"><svg[\s\S]*<svg/);
  const t = loadGame({ touch: true });
  assert.deepEqual(JSON.parse(t.ev(`JSON.stringify(gestOf('кликни'))`)), [], 'на сенсоре — палец и ◉, не мышь');
});
// Урок 187 (автор 04.12): шкала удара как в игре, след распада снимают, квадрат-глюон по желанию, поиграть рогаткой
test('школа (урок 187): шкала удара копится плавно и без большого круга; квадрат можно снять: «это глюон», в шаг не идёт', () => {
  const g = toSchool();
  to(g, 'join'); g.ev('Spot.q = []');
  g.ev('(() => { const S = G.stage.school; for (const b of S.fl) { b.x = P.x + (b.x - P.x) * .3; b.y = P.y + (b.y - P.y) * .3; } })()');
  g.ev('mouse.clicked = true; mouse.down = true'); g.step(50);
  g.ev('render()'); // шкала рисуется без ошибок
  assert.doesNotMatch(g.ev('G.stage.drawSchool.toString()'), /r0 \* 1\.55/, 'большого золотого круга нет');
  g.ev('mouse.down = false'); g.step(2);
  // квадрат от удара в 4 ⚡ — щелчок по нему: снимок, глюон
  g.ev(`(() => { const o = G.stage.schOut(P.x, P.y, 4); o.vx = o.vy = 0; })()`);
  const n = g.ev('G.stage.school.n');
  g.ev('mouse.clicked = true; mouse.down = true'); g.step(2); g.ev('mouse.down = false'); g.step(2);
  assert.equal(g.ev(`G.stage.school.fl.find(b => b.kd === 'sq').snap`), true, 'квадрат снят');
  assert.ok(g.ev(`Spot.q.some(s => s.txt === 'Это глюон g')`), 'стоп-кадр: это глюон');
  assert.equal(g.ev('G.stage.school.n'), n, 'не засчитан и не нужен: только поощрение');
  assert.equal(g.ev('G.stage.school.miss'), 0, 'и не промах');
  assert.equal(g.ev(`schTxt(false).hit4`), undefined, 'о квадрате — надпись у него, не кадр (урок 227)');
});

test('школа «Распад» (урок 187): где тяжёлое распалось — след, золотая вершина; её снимают как отдельное, шаг ждёт и её', () => {
  const g = toSchool();
  to(g, 'casc'); g.ev('Spot.q = []');
  assert.ok(!g.ev(`G.stage.school.fl.some(b => b.kd === 'heavy')`), 'до кадра тяжёлого нет: влетит после него (урок 229)');
  g.step(100);
  g.ev(`(() => { const b = G.stage.school.fl.find(b => b.kd === 'heavy'); b.life = .01; })()`); g.step(2);
  assert.ok(g.ev(`G.stage.school.fl.some(b => !b.dead && b.kd === 'vtx')`), 'след распада');
  assert.match(cap(g), /золотой след распада/, 'о следе сказал кадр «Распад», у вершины надпись (урок 227)');
  assert.ok(!g.ev(`Spot.q.some(s => s.txt === 'След распада')`));
  assert.match(g.ev(`schTxt(false).casc[1]`), /золотой след/);
  assert.equal(g.ev('CASC_N'), 4);
  // снимок на месте следа: осколки разлетелись, в круге только вершина
  g.step(40);
  g.ev(`(() => { const v = G.stage.school.fl.find(b => b.kd === 'vtx'); P.x = v.x; P.y = v.y; })()`);
  g.ev('mouse.clicked = true; mouse.down = true'); g.step(2); g.ev('mouse.down = false'); g.step(2);
  assert.ok(g.ev(`G.stage.school.got.includes('vtx')`), 'след снят');
  assert.equal(g.ev('G.stage.school.done'), 0, 'частицы ещё не сняты: шаг не готов');
});

test('школа «Рогатка» (урок 187): шарик вывалился — не конец: поиграть, качание рождает фотоны, SCH_THR бросков со светом — завершающий экран (урок 191: не фотоны)', () => {
  const g = toSchool();
  to(g, 'sling'); g.ev('Spot.q = []');
  g.ev(`(() => { const S = G.stage.school; S.sp = 2; S.bw.stiff = false; S.bw.kS = undefined; })()`);
  g.ev(`mouse.x = G.W / 2; mouse.clicked = true; mouse.down = true`); g.step(1);
  g.ev(`mouse.x = G.stage.school.bw.p0[0] + slingFullPx()`); g.step(1); g.ev('mouse.down = false'); g.step(60);
  assert.equal(g.ev('G.stage.school.sp'), 3, 'вывалился: дальше поиграть');
  assert.equal(g.ev('G.stage.school.done'), 0, 'сцена не кончилась');
  assert.equal(g.ev('G.stage.school.bw.stiff'), false, 'резинка обычная: бросай как хочешь (урок 188)');
  assert.match(cap(g), /вывалился/); assert.ok(!g.ev(`Spot.q.some(s => s.txt === 'Шарик вывалился')`), 'надпись, не кадр (урок 227)');
  g.ev('Spot.q = []'); g.step(60 * 2);
  for (let i = 0; i < 12 && !g.ev('G.stage.school.done'); i++) {
    g.ev(`mouse.x = G.W / 2; mouse.clicked = true; mouse.down = true`); g.step(1);
    g.ev(`mouse.x = G.stage.school.bw.p0[0] + (G.stage.school.bw.u < 0 ? .5 : -.5) * slingFullPx()`); g.step(1); g.ev('mouse.down = false'); g.step(60 * 2);
    if (i === 0) { assert.ok(g.ev('G.stage.school.ph') >= 2, 'проход дна — фотоны'); assert.equal(g.ev('G.stage.school.pt'), 1, 'один бросок — один, сколько бы проходов (урок 191)'); assert.ok(g.ev(`Spot.q.some(s => s.txt === 'Качание стало светом')`)); g.ev('Spot.q = []'); }
  }
  assert.ok(g.ev('G.stage.school.pt') >= g.ev('SCH_THR'), 'броски со светом');
  assert.ok(g.ev('G.stage.school.ph') > g.ev('SCH_THR'), 'а фотонов больше: каждый проход дна')
  assert.ok(g.ev('G.stage.school.done') > 0, 'свет есть: дальше завершающий экран');
  g.step(Math.ceil(60 * g.ev('SCH_DONE')) + 10);
  assert.equal(scene(g), 'fin');
});

test('школа (урок 187): мир завёрнут — ушёл за шов, сгустки школы переносятся к кругу, а не остаются за краем', () => {
  const g = toSchool();
  to(g, 'join'); g.ev('Spot.q = []');
  g.ev('(() => { const L = torL(); P.x += L * .8; P.y += L * .7; cam.x = P.x; cam.y = P.y; })()');
  g.play(2);
  assert.ok(g.ev(`G.stage.school.fl.filter(b => !b.dead).every(b => Math.abs(b.x - cam.x) <= torL() / 2 + 1e-6 && Math.abs(b.y - cam.y) <= torL() / 2 + 1e-6)`), 'сгустки в образе у камеры');
});

test('школа «Удар» (урок 187): четвёртый удар родил квадрат — сцена ждёт дольше, и квадрат можно снять в паузе конца сцены', () => {
  const g = toSchool();
  to(g, 'join'); g.ev('Spot.q = []');
  g.ev(`(() => { const S = G.stage.school; S.n = 3; S.lv = 4; S.cap = S.fl.slice(0, 2); S.cap.forEach(b => { b.cap = true; b.x = P.x + .1; b.y = P.y; }); G.stage.schHit(); })()`);
  assert.ok(g.ev('G.stage.school.done') > g.ev('SCH_DONE'), 'есть время рассмотреть квадрат');
  g.ev(`(() => { const o = G.stage.school.fl.find(b => b.kd === 'sq'); o.x = P.x; o.y = P.y; o.vx = o.vy = 0; })()`);
  g.ev('Spot.q = []; mouse.clicked = true; mouse.down = true'); g.step(1); g.ev('mouse.down = false'); g.step(1);
  assert.equal(g.ev(`G.stage.school.fl.find(b => b.kd === 'sq').snap`), true, 'снят в паузе');
  assert.ok(g.ev(`Spot.q.some(s => s.txt === 'Это глюон g')`));
  assert.equal(g.ev('G.stage.school.wait'), true, 'сцена ждёт стоп-кадр глюона');
});
// Урок 188 (автор 04.12): «удары обычно дают что-то», «круги это фотоны»; «Разжать»: удар двух — их исход и тут же новые
// у квадрата; счёт шага не висит на 2/2
test('школа (урок 188): сгустки «Удара» — фотоны, ступени дают e, μ, τ и три струи с квадратом', () => {
  const g = toSchool();
  to(g, 'join'); g.ev('Spot.q = []');
  assert.ok(g.ev(`G.stage.school.fl.every(b => b.kd === 'gam')`), 'пара — фотоны');
  const out = lv => { g.ev(`G.stage.school.fl = []; G.stage.schOut(P.x, P.y, ${lv})`); return JSON.parse(g.ev(`JSON.stringify(G.stage.school.fl.map(b => b.kd === 'pt' ? b.nm + (b.anti ? '+' : '') : b.kd))`)); };
  assert.deepEqual(out(1), ['e', 'e+']);
  assert.deepEqual(out(2), ['μ', 'μ+']);
  assert.deepEqual(out(3), ['τ', 'τ+']);
  assert.deepEqual(out(4), ['u', 'u+', 'sq'], '4 ⚡: u, ū и квадрат-глюон');
  assert.doesNotMatch(g.ev('HIT_TXT.join()'), /нового нет/);
  g.ev('render()');
});

test('школа «Разжать» (урок 188): два фотона столкнулись — их исход, у квадрата сразу двое новых; шаг из трёх', () => {
  const g = toSchool();
  to(g, 'drop'); g.ev('Spot.q = []');
  const st = () => JSON.parse(g.ev(`JSON.stringify(G.stage.schoolSteps()[3].p)`));
  assert.deepEqual(st(), [0, 3]);
  g.ev(`(() => { const S = G.stage.school, c = S.fl.filter(b => b.kd === 'circ').slice(0, 2); S.cap = c; c.forEach(b => b.cap = true); S.lv = 2; G.stage.schHit(); })()`);
  assert.equal(g.ev(`G.stage.school.fl.filter(b => !b.dead && b.kd === 'circ').length`), 6, 'на место двух — двое новых');
  assert.ok(g.ev(`G.stage.school.fl.some(b => b.kd === 'pt' && b.nm === 'μ')`), 'их обычный исход: мюоны');
  assert.equal(g.ev('G.stage.school.n'), 0, 'не засчитано');
  g.ev('G.stage.school.n = 2'); assert.deepEqual(st(), [2, 3], 'разжал дважды: ещё столкнуть');
  g.ev(`(() => { const S = G.stage.school, q = S.fl.find(b => b.kd === 'sq'), c = S.fl.find(b => b.kd === 'circ' && !b.dead); S.cap = [q, c]; q.cap = c.cap = true; S.lv = 1; G.stage.schHit(); })()`);
  assert.ok(g.ev('G.stage.school.done') > 0);
  assert.deepEqual(st(), [3, 3]);
  assert.ok(g.ev(`G.stage.school.fl.some(b => b.kd === 'pt' && b.nm === 'u')`), 'квадрат и фотон: кварки (γ + g)');
});

// Урок 191 (автор 04.12): «игрок не смог пройти жесты распады, но частично. давай мы даем ему новую частицу и просим пройти
// весь путь, потому что иначе он не знает даже, что он не исследовал»
test('школа «Распад» (урок 191): снято не всё, каскад кончился — новый тяжёлый, путь заново, надпись называет несделанное', () => {
  const g = toSchool();
  g.ev(`Known.add('spot:Задание')`);
  to(g, 'casc'); g.play(150); skip(g); g.play(60);
  g.ev(`const S = G.stage.school; S.got = ['heavy', 'mid']; S.fl.forEach(b => b.dead = true)`);
  g.play(320); // новый тяжёлый влетает в кадр: стоп-кадр ждёт, пока он на экране
  assert.deepEqual(sch(g, 'G.stage.school.got'), [], 'снятое не засчитано: путь заново');
  assert.ok(g.ev(`G.stage.school.fl.some(b => !b.dead && b.kd === 'heavy')`), 'летит новый тяжёлый');
  assert.equal(spot(g), null, 'надпись, не пауза (урок 227)');
  assert.equal(cap(g), 'Не снято: осколки осколков, золотой след.\nЛетит новый тяжёлый.\nСними весь путь по порядку.', 'с заглавной, у осколков свой предмет (урок 278)');
  assert.doesNotMatch(cap(g), /—/, 'без длинного тире');
});
