// Второе ревью, «Звёзды»: №6б — доля гелия Y с «Ядер» задаёт долю ⁴He в недрах на старте (раньше недра сами доводили её
// до ~55 %, и Y ничего не решала): больше гелия — углерод раньше, с Y = 0 уровень проходим (водород выгорает в гелий);
// №8а — выбор массы честный: тяжёлая горячая, но живёт мало (цейтнот), лёгкая спокойная, но недра прохладнее.
// Цель 5, 5, 3 (было 2, 2, 1 — владелец: «очень мало»): сроки 50 → 75 с и 130 → 170 с, профиль тот же — обычный успевает
// на обеих, на тяжёлой быстрее; медленный на тяжёлой не успевает.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toStars(seed = 3) {
  const g = loadGame({ seed });
  // сразу «Звёзды», а не через первые три уровня: их правки меняли расход случайных чисел, и исход хаотичного бота скакал,
  // хотя код «Звёзд» тот же (урок 320: на HEAD и после правки с прямого входа 24 зерна из 24 совпали до кадра)
  // …и случайность — с этого места: «Частицы» заводятся в loadGame и тратят её по-своему после каждой правки (урок 330: на одной
  // последовательности v455 и v456 совпали до кадра на 12 зёрнах из 12, а без этого бот на лёгкой «проигрывал» 3 раза из 24)
  g.ev('__reseed(13)');
  g.ev('G.started = true; jumpTo(3)');
  g.step(240);
  return g;
}
// зажечь звезду массы mu из настоящего комка (в полосе зажигания) при доле гелия облака Y
const IGN = (mu, Y) => `(() => { const S = G.stage; S.heP = ${Y}; S.gas = S.gas.filter(q => !inView(q.x, q.y, 3));
  const n = Math.round(lerp(S.lo, S.hi, ${mu}));
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * 1.2; S.gas.push(S.puff(P.x + Math.cos(a) * d, P.y + Math.sin(a) * d, 0, 0, 1)); }
  S.ignite(P.x, P.y, ${mu}); })()`;
// бот недр: раз в gap с (±30 %) бросает по заданию (сколько O, N, P, S — по ST_NEED) — смотрит пунктир (predict) и бросает только то, что попадёт в цель;
// скорость — середина окна слияния с ошибкой sig·vmax, направление — с ошибкой ang рад.
// gap 3 — обычный игрок, gap 6 — медленный. stopC — остановиться на первом углероде
const BOT = `globalThis.__sbot = (secs, gap, sig, ang, stopC = false) => {
  const S = G.stage, dt = 1 / 60; let cd = .8, heT = null, life = null;
  const ok = o => S.free(o) && o.age > .3 && inView(o.x, o.y, 4);
  const aim = (a, b) => { const lo = S.vBar(a, b), hi = Math.min(S.vMax(a, b), S.vmax()), v = (lo + hi) / 2, t = Math.hypot(b.x - a.x, b.y - a.y) / v;
    const tx = b.x + b.vx * t - a.x, ty = b.y + b.vy * t - a.y, L = Math.hypot(tx, ty) || 1; return [tx / L, ty / L, v]; };
  const pick = (tk, bk) => {
    for (const tg of S.o.filter(o => ok(o) && nkey(o) === tk)) {
      const cs = S.o.filter(o => o !== tg && ok(o) && nkey(o) === bk && Math.hypot(o.x - tg.x, o.y - tg.y) < 9).sort((u, v) => Math.hypot(u.x - tg.x, u.y - tg.y) - Math.hypot(v.x - tg.x, v.y - tg.y)).slice(0, 4);
      for (const a of cs) { const [ux, uy, v] = aim(a, tg), pr = S.predict(a, tg.vx + ux * v, tg.vy + uy * v); if (pr.hit && /^→/.test(pr.label) && Math.hypot(pr.x - tg.x, pr.y - tg.y) < 3) return [a, tg]; }
    }
    return null;
  };
  for (let i = 0; i < secs * 60 && S.doneAt === null && !(stopC && heT !== null); i++) {
    if (Exam.asking) Exam.accept();
    if (S.ready()) { life ??= S.life; S.life = S.age(); update(dt); continue; } // цель взята — замеру дальше не нужно: срок вышел, взрыв
    if (heT === null && S.o.some(o => nkey(o) === '6,6')) heT = S.clock - S.ignAt;
    if ((cd -= dt) <= 0) {
      cd = gap * (.7 + Math.random() * .6);
      const cC = S.cnt('6,6'), cO = S.cnt('8,8'), cN = S.cnt('7,7'), c13 = S.o.filter(o => ok(o) && nkey(o) === '6,7').length;
      // фосфор и сера (урок 93): ³¹P — из двух ¹⁶O, ³²S — протон в ³¹P; кислорода — ещё по два на каждый недостающий ³¹P
      const cP = S.cnt('15,16'), cS = S.cnt('16,16'), pW = Math.max(0, ST_NEED['15,16'] + Math.max(0, (ST_NEED['16,16'] || 0) - cS) - cP);
      let pair = null;
      if (c13 && cN < ST_NEED['7,7']) pair = pick('6,7', '1,0');
      if (!pair && cP && cS < (ST_NEED['16,16'] || 0)) pair = pick('15,16', '1,0');
      if (!pair && pW && cO >= ST_NEED['8,8'] + 2) pair = pick('8,8', '8,8');
      if (!pair && cC && cO < ST_NEED['8,8'] + 2 * pW) pair = pick('6,6', '2,2');
      if (!pair && cC && cN + c13 < ST_NEED['7,7']) pair = pick('6,6', '1,0');
      if (!pair) pair = pick('4,4', '2,2');
      if (!pair && !(S.rs.syn && S.cnt('4,4'))) pair = pick('2,2', '2,2');
      if (pair) {
        const [a, b] = pair, [ux, uy, v0] = aim(a, b), v = clamp(v0 + randn() * sig * S.vmax(), .6, S.vmax()), e = randn() * ang;
        S.launch(a, b.vx + (ux * Math.cos(e) - uy * Math.sin(e)) * v, b.vy + (ux * Math.sin(e) + uy * Math.cos(e)) * v);
      } else cd = .3;
    }
    update(dt);
  }
  return { failed: S.failed, done: S.doneAt !== null, t: S.doneAt === null ? null : S.doneAt - S.ignAt, heT, life: life ?? S.life };
};`;
// Звезду здесь зажигают сразу, без главы 2 и вызова «Бериллий». В игре углероды вызова идут в счёт закона «Звёздный синтез», а часы
// звезды на нём стоят, и к главе 3 закон обычно уже есть. Поэтому до закона не хватает одного углерода (урок 336). Замер, тяжёлая,
// Y 0, зёрна 1–12: закон за ✦ (до урока 336) — 6 из 12, так — 6 из 12, все три углерода уже при идущих часах — 4 из 12
const play = (seed, mu, Y, gap, opt = {}) => {
  const g = toStars(seed); g.ev(BOT); g.ev(IGN(mu, Y)); g.ev('G.stage.hc = ST_SYN - 1');
  return { g, r: g.ev(`__sbot(${opt.secs ?? 300}, ${gap}, ${opt.sig ?? .1}, ${opt.ang ?? .06}, ${!!opt.stopC})`) };
};
const heView = 'G.stage.o.filter(o => !o.dead && nkey(o) === "2,2" && inView(o.x, o.y)).length';

test('ревью-2 №6б: доля ⁴He в недрах на старте — ровно Y с «Ядер» (с Y = 0 — ни одного)', () => {
  for (const Y of [0, .25, .5]) {
    const g = toStars();
    g.ev(IGN(.5, Y));
    // недра — ядра комка (тор недр за кадром — фон с той же долей)
    const core = 'G.stage.o.filter(o => Math.hypot(o.x - P.x, o.y - P.y) < ST_CORE * 1.05)', n = g.ev(`${core}.length`), he = g.ev(`${core}.filter(o => nkey(o) === '2,2').length`);
    assert.equal(he, Math.round(Y * n), `Y ${Y}: ⁴He ${he} из ${n}`);
    assert.equal(g.ev('G.stage.he0'), he / n);
    assert.equal(g.ev('G.stage.heCore()'), he / n, 'состав недр на старте — тот же');
    assert.match(g.ev('G.stage.hud().sub'), /протонов \d+/, 'в HUD недр — протоны кадра (REVIEW_FABLE_5, «Звёзды» №8)');
  }
});

test('ревью-2 №6б: итог «Ядер» виден при зажигании — «гелий из «Ядер»: N %, а в недрах звезды гелия …»', () => {
  const g = loadGame({ seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'nuclei') g.ev('advance(); G.trans = 99');
  g.step(240);
  g.ev('G.stage.Y = () => .4; G.stage.doneAt = 0; advance(); G.prev = null; G.trans = 99; update(1 / 60)');
  assert.equal(g.ev('G.stage.key'), 'stars');
  g.ev(IGN(.5, .4));
  const pct = g.ev('Math.round(G.stage.he0 * 100)');
  assert.ok(Math.abs(pct - 40) <= 3, `в ядре ${pct} %`);
  assert.ok(g.ev(`G.stage.floats.some(f => f.txt === 'гелий из «Ядер»: 40 %, а в недрах звезды гелия ${pct} %')`), 'строка показана');
});

test('ревью-2 №6б: водород выгорает в гелий — доля ⁴He растёт к ST_HEMAX, у тяжёлой быстрее; конвекция несёт этот состав', () => {
  const at = (mu, dt) => { const g = toStars(); g.ev(IGN(mu, 0)); g.ev(`G.stage.clock = G.stage.ignAt + ${dt}`); return g.ev('G.stage.heCore()'); };
  assert.equal(at(0, 0), 0);
  const l20 = at(0, 20), h20 = at(1, 20);
  assert.ok(l20 > .05 && h20 > l20, `за 20 с: лёгкая ${l20}, тяжёлая ${h20}`);
  assert.ok(Math.abs(at(0, 1e4) - .7) < 1e-6, 'не выше ST_HEMAX — протоны нужны азоту');
  // первые секунды при Y = 0 недра почти без гелия, при Y = 0,5 — гелия вдоволь
  const g0 = toStars(); g0.ev(IGN(0, 0)); g0.step(120);
  const g5 = toStars(); g5.ev(IGN(0, .5)); g5.step(120);
  const n0 = g0.ev(heView), n5 = g5.ev(heView);
  assert.ok(n0 <= 3 && n5 >= 8, `через 2 с ⁴He: Y 0 — ${n0}, Y 0,5 — ${n5}`);
  // без игрока гелий копится сам (4p → ⁴He и конвекция): с Y = 0 через 30 с его уже хватает на углерод
  // четыре зерна, а не одно: на зёрнах 1–8 через 30 с в кадре 5–8, в среднем 6,5, и порог 6 на одном зерне решал случай
  const he30 = [1, 2, 3, 4].map(s => { const g = toStars(s); g.ev(IGN(0, 0)); g.step(60 * 30); return g.ev(heView); });
  assert.ok(he30.every(n => n >= 5) && he30.reduce((a, b) => a + b, 0) / 4 >= 6, `через 30 с ⁴He ${he30}`);
});

test('ревью-2 №6б: больше гелия с «Ядер» — углерод раньше (обычный игрок)', () => {
  // восемь сидов и большинство, а не три сида и порог: от любой мелочи в фазе газа случай расходится (28.11: на сидах 1–8
  // Y 0,4 — 85 с против 140 с, раньше в 7 из 8, восьмой — вничью)
  const first = Y => [1, 2, 3, 4, 5, 6, 7, 8].map(s => play(s, .5, Y, 3, { stopC: true, secs: 120 }).r.heT);
  const t0 = first(0), t4 = first(.4), sum = a => a.reduce((x, y) => x + y, 0);
  assert.ok(t0.every(t => t !== null) && t4.every(t => t !== null));
  const msg = `первый ¹²C: Y 0,4 — ${t4.map(t => t.toFixed(1))}, Y 0 — ${t0.map(t => t.toFixed(1))}`;
  assert.ok(sum(t4) < sum(t0) * .75, msg);
  assert.ok(t4.filter((t, i) => t < t0[i]).length >= 6, msg);
});

test('ревью-2 №6б: с Y = 0 уровень проходим — обычный игрок успевает до сверхновой и на лёгкой, и на тяжёлой', () => {
  const { r } = play(1, 0, 0, 3);
  assert.ok(r.done && !r.failed && r.t < r.life, `лёгкая: ${JSON.stringify(r)}`);
  // бот тяжёлой хаотичен (одно зерно то проходит, то нет от любой мелочи): судим по нескольким, на 1–8 — 4–5 из 8
  const won = [1, 2, 3, 4, 5, 6].filter(s => { const { r } = play(s, 1, 0, 3); return r.done && !r.failed && r.t < r.life; });
  assert.ok(won.length >= 2, `тяжёлая: успел на зёрнах ${won.join(', ') || 'ни на одном'}`);
});

test('ревью-2 №8а: тяжёлая — горячо, но цейтнот (~75 с), лёгкая — спокойно (~170 с)', () => {
  assert.ok(toStars().ev('ST_LIFE[1] >= 60 && ST_LIFE[1] <= 90 && ST_LIFE[0] >= 2 * ST_LIFE[1]'), 'сроки жизни');
  // обычный игрок успевает на обеих, на тяжёлой — быстрее; медленный успевает на лёгкой, а тяжёлая догорает раньше
  // восемь сидов и большинство, а не один сид: бот хаотичен — 28.11 сид 5 после правок чужих уровней (иной расход
  // случайных чисел до «Звёзд») поменял исход 31/54 с на 41/37; на сидах 1–8 тяжёлая быстрее в 5 из 8, в сумме 229 с против 352
  const LH = [1, 2, 3, 4, 5, 6, 7, 8].map(s => [play(s, 0, .25, 3).r, play(s, 1, .25, 3).r]), sum = a => a.reduce((x, y) => x + y, 0);
  const msg = LH.map(([L, H], i) => `${i + 1}: ${L.t?.toFixed(1)}/${H.t?.toFixed(1)}`).join(', ');
  // тяжёлая — на грани и у обычного: 28.11 (тор недр) сид 3 застрял на азоте — у ¹³C кончились протоны (сумма та же, что до тора:
  // 223 с против 335 с, было 229 против 352); на лёгкой — успевает всегда
  // 29.11 (урок 70, недра по эталону): исход тяжёлой на сиде скачет от расхода случайных чисел — на сидах 1–16 до правки
  // 12 из 16, после 13 из 16, но на 1–8 то 7, то 5; 02.12 (урок 144): на сидах 1–48 10 из 48 до и 13 из 48 после правки «Ядер» (код «Звёзд» не менялся — иной
  // расход случайных чисел); на 1–8 бывает и 4 — допуск половина
  assert.ok(LH.every(([L]) => !L.failed) && LH.filter(([, H]) => H.failed).length <= 4, `обычный успевает на обеих: ${msg}`);
  assert.ok(LH.filter(([L, H]) => H.t < L.t).length >= 5 && sum(LH.map(x => x[1].t)) < sum(LH.map(x => x[0].t)) * .8, `на тяжёлой — быстрее: ${msg}`);
  const spare = sum(LH.map(([, H]) => H.life - H.t)) / LH.length;
  assert.ok(spare < 30, `тяжёлая: запас в среднем ${spare.toFixed(1)} с — цейтнот чувствуется`);
  // медленный (бросок раз в 6 с, прицел грубее): 23.12, зёрна 1–24 с прямого входа — лёгкая 13 из 24, тяжёлая 0 из 24.
  // Раньше здесь стояло одно удачное зерно и слова «успевает»: на деле на лёгкой он успевает через раз
  const O = { sig: .12, ang: .08 }, slowL = [1, 2, 3, 4].map(s => play(s, 0, .25, 6, O).r), slowH = play(19, 1, .25, 6, O);
  assert.ok(slowL.some(r => r.done && !r.failed), `медленный на лёгкой: ${JSON.stringify(slowL)}`);
  assert.ok(slowH.r.done && slowH.r.failed, `медленный на тяжёлой не успел: ${JSON.stringify(slowH.r)}`);
  assert.ok(Math.abs(slowH.r.t - slowH.r.life) < .1, 'сверхновая — когда догорела');
  // догорела без цели — уровень не кончается (луп): пепел — облако новой звезды, снова сбор газа (stars_loop.test.mjs)
  const g = slowH.g;
  g.step(60 * 3);
  assert.equal(g.ev('G.stage.key'), 'stars');
  assert.equal(g.ev('G.stage.phase'), 'gas'); assert.equal(g.ev('G.stage.starN'), 1);
});

test('ревью-2 №8а: время видно — весы показывают срок жизни массы, внизу — «взрыв через …», за 20 с — предупреждение', () => {
  const g = toStars();
  g.ev(`globalThis.__lbl = []; const L0 = label; label = (t, ...a) => { __lbl.push(String(t)); return L0(t, ...a); }`);
  // весы: комок у верха полосы — тяжёлая, «живёт 1:15»
  g.ev(`(() => { const S = G.stage; S.well = { x: P.x, y: P.y }; S.near = S.hi; S.drawGauge(1); })()`);
  assert.ok(g.ev(`__lbl.some(t => t === 'тяжёлая: горячая, но живёт ' + fmtClock(ST_LIFE[1]))`), g.ev('__lbl.join(" | ")'));
  g.ev(`__lbl.length = 0; (() => { const S = G.stage; S.near = S.lo; S.drawGauge(1); })()`);
  assert.ok(g.ev(`__lbl.some(t => t === 'лёгкая: живёт ' + fmtClock(ST_LIFE[0]) + ', но кислород сделать трудно')`));
  g.ev(`G.stage.well = null; ${IGN(1, .25)}; __lbl.length = 0; G.stage.overlay(1)`);
  assert.ok(g.ev(`__lbl.some(t => t === 'звезда массой 100 · взрыв через ' + fmtClock(ST_LIFE[1]))`), g.ev('__lbl.join(" | ")'));
  g.ev('G.stage.clock = G.stage.ignAt + ST_LIFE[1] - 19.5'); g.step(1);
  assert.ok(g.ev(`G.stage.floats.some(f => /звезде осталось 20 с/.test(f.txt))`), 'предупреждение');
  g.ev('__lbl.length = 0; G.stage.overlay(1)');
  assert.ok(g.ev(`__lbl.some(t => t === 'звезда массой 100 · взрыв через 0:19')`));
  g.step(30, true); // отрисовка с полоской горючего — без ошибок
});
