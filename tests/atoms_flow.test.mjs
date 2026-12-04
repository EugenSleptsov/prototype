// «Атомы», урок 116 (автор 02.12): течения (ионы плывут вихрями, голые мечутся, одетые кучкуются), электронные облака
// с «Чутьём облаков», волна УФ от соседней звезды.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function atoms(clean = true) {
  const g = loadGame({ had0: true, seed: 3 });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'atoms') g.ev('advance(); G.trans = 99');
  g.step(240); g.ev('Cine.clear()'); // лента главы 1 — не про это
  if (clean) g.ev(`for (const i of G.stage.ions) i.dead = true; G.stage.ions = []; G.stage.el = []; G.stage.ph = []; G.stage.phT = -1e9;
    G.stage.tide = () => {}; G.stage.leak = () => 0; G.stage.clouds = []; G.stage.cloudT = 1e9; G.stage.waveAt = 1e9`);
  return g;
}
const ionAt = (name, Z, dx, dy, ne) => `globalThis.${name} = G.stage.ion(${Z}, P.x + ${dx}, P.y + ${dy}, 1); ${name}.vx = ${name}.vy = 0; ${name}.ne = ${ne}; G.stage.ions.push(${name})`;

test('течения: вихри есть с начала (один — у места сверхновой), ион на радиусе вихря плывёт с ним', () => {
  const g = atoms();
  assert.ok(g.ev('G.stage.vort.length') >= 4);
  assert.ok(g.ev('Math.hypot(G.stage.vort[0].x - G.stage.zc.x, G.stage.vort[0].y - G.stage.zc.y)') < 6, 'первый вихрь — у места сверхновой');
  g.ev(`const v = G.stage.vort[0]; G.stage.vort = [v]; globalThis.__v = v; v.s = Math.abs(v.s);
    ${ionAt('__o', 8, 0, 0, 8)}; __o.x = v.x + v.r; __o.y = v.y`);
  const [fx, fy] = g.ev('G.stage.flow(__o.x, __o.y)');
  assert.ok(Math.abs(Math.hypot(fx, fy) - FLOW_V_()) < .05 && Math.abs(fx) < .05, 'на радиусе — скорость FLOW_V поперёк радиуса');
  g.step(240);
  const a = g.ev('Math.atan2(__o.y - __v.y, __o.x - __v.x)');
  assert.ok(a > .2, 'ион повернул вокруг вихря против часовой: ' + a);
  assert.ok(Math.abs(g.ev('Math.hypot(__o.x - __v.x, __o.y - __v.y)') - g.ev('__v.r')) < 1.5, 'и остался на своей орбите');
});
function FLOW_V_() { return .9; }

test('течения: голый ион мечется, одетый спокоен', () => {
  const g = atoms();
  g.ev(`G.stage.vort = []; ${ionAt('__bare', 8, -3, 0, 0)}; ${ionAt('__full', 8, 3, 3, 8)}; globalThis.__sv = [0, 0]`);
  for (let i = 0; i < 300; i++) g.ev('G.stage.update(1 / 60, true); __sv[0] += Math.hypot(__bare.vx, __bare.vy); __sv[1] += Math.hypot(__full.vx, __full.vy)');
  const [b, f] = g.ev('__sv');
  assert.ok(b > 2.5 * f, `голый быстрее: ${(b / 300).toFixed(2)} против ${(f / 300).toFixed(2)} ед/с`);
});

test('течения: одетые атомы в кадре липнут друг к другу, но не сливаются', () => {
  const g = atoms();
  g.ev(`G.stage.vort = []; ${ionAt('__a', 1, 2, 2, 1)}; ${ionAt('__b', 1, 4.2, 2, 1)}`);
  const d = () => g.ev('Math.hypot(__a.x - __b.x, __a.y - __b.y)');
  const d0 = d(); g.step(300);
  assert.ok(d() < d0 - .5, `сблизились: ${d0.toFixed(2)} → ${d().toFixed(2)}`);
  g.step(600);
  assert.ok(d() > .6, 'не слились: ' + d().toFixed(2));
});

test('облака: первое — рядом со стартом, на виду в нём холодные медленные электроны; сеть берёт их, запас тает', () => {
  const g = atoms(false);
  assert.equal(g.ev('G.stage.clouds.length'), 3);
  assert.ok(g.ev('Math.min(...G.stage.clouds.map(c => Math.hypot(c.x - P.x, c.y - P.y)))') < 12, 'одно — рядом');
  g.ev(`G.stage.ions = []; G.stage.el = []; G.stage.waveAt = 1e9; const c = globalThis.__c = G.stage.clouds[0]; G.stage.clouds = [c]; G.stage.cloudT = 1e9;
    c.x = P.x + 3; c.y = P.y; c.res = 20; c.full = false; G.stage.vort = []`);
  g.step(2);
  assert.equal(g.ev('G.stage.cloudLive(__c)'), 14, 'на виду — CLOUD_LIVE электронов');
  assert.ok(g.ev('G.stage.el.filter(e => e.cl).every(e => Math.hypot(e.vx, e.vy) < 1.5)'), 'медленные');
  g.step(120);
  assert.ok(g.ev('G.stage.el.filter(e => e.cl).every(e => Math.hypot(e.x - __c.x, e.y - __c.y) < __c.r + .5)'), 'держатся пятна');
  // сеть на облаке
  g.ev('P.x = __c.x; P.y = __c.y; P.vx = P.vy = 0; mouse.idle = true; mouse.down = true');
  g.step(150);
  assert.ok(g.ev('G.stage.cl.got') >= 10, 'сеть взяла пачку: ' + g.ev('G.stage.cl.got'));
  g.ev('mouse.down = false'); g.step(60);
  assert.ok(g.ev('G.stage.bk.n') >= 18, 'улов в лукошке');
  assert.ok(g.ev('__c.res') < 20, 'запас облака тает');
});

test('облака: истощилось — гаснет, новое появляется за кадром; стоп-кадр и «Чутьё облаков» после первой горсти', () => {
  const g = atoms(false);
  g.ev(`G.stage.ions = []; G.stage.el = []; G.stage.waveAt = 1e9; const c = globalThis.__c = G.stage.clouds[0]; G.stage.clouds = [c];
    c.x = P.x + 3; c.y = P.y; c.res = 3; G.stage.st.scoop = 1; G.stage.caps.hand = 1; G.stage.vort = []; G.stage.cloudT = 1`);
  g.step(1);
  assert.equal(g.ev('Spot.q.some(s => s.txt === "Электронное облако") || Spot.txt === "Электронное облако"'), true, 'новое понятие — стоп-кадр');
  assert.ok(g.ev('A_SHOP[2][1].includes("sense")'), '«Чутьё облаков» — в «одном из трёх» главы 2');
  g.ev('Spot.clear(); for (const e of G.stage.el) if (e.cl) e.dead = true; __c.res = 0');
  g.step(200);
  assert.equal(g.ev('G.stage.clouds.includes(__c)'), false, 'истощённое погасло');
  assert.ok(g.ev('G.stage.clouds.length') >= 1, 'новое появилось');
  assert.equal(g.ev('G.stage.clouds.some(c => inView(c.x, c.y, 0))'), false, 'новое — за кадром: искать по карте');
  g.ev('G.stage.kn += 100; G.stage.rs.rec = 1; G.stage.chap = 2');
  g.ev('G.stage.buy(G.stage.shopItems().findIndex(it => it.k === "sense"))');
  assert.equal(g.ev('G.stage.up.sense'), 1);
  assert.equal(g.ev('G.stage.shopItems().some(it => it.k === "sense")'), false, 'куплено один раз');
  g.ev('G.stage.chap = 3'); assert.equal(g.ev('G.stage.shopItems().some(it => it.k === "sense")'), false, 'и в главе 3 не предлагается');
});

test('облака сверх обычного притока: электроны облака не отнимают места у электронов из-за края', () => {
  const g = atoms(false);
  g.ev(`G.stage.waveAt = 1e9; const c = G.stage.clouds[0]; c.x = P.x + 3; c.y = P.y; c.res = 40`);
  g.step(120);
  assert.ok(g.ev('G.stage.el.filter(e => !e.cl && inView(e.x, e.y, 2)).length') > 10);
  assert.ok(g.ev('G.stage.el.filter(e => e.cl).length') >= 10);
});

test('волна УФ (с главы 2): в свой срок — стоп-кадр и мигающий край, через UVW_WARN с — параллельные лучи; сбивает и одетых, недоодетый теряет', () => {
  const g = atoms();
  g.ev('G.stage.vort = []');
  g.ev('G.stage.chap = 2; G.stage.clock = 59; G.stage.waveAt = 60'); // волны — с главы 2 (А2)
  g.step(70);
  assert.ok(g.ev('!!G.stage.wave'), 'волна пошла');
  assert.equal(g.ev('Spot.q.some(s => s.txt === "Вспышка соседней звезды") || Spot.txt === "Вспышка соседней звезды"'), true);
  assert.equal(g.ev('G.stage.ph.filter(p => p.wv).length'), 0, 'сначала предупреждение');
  g.ev('Spot.clear()');
  // все лучи — через лукошко: волну направим так, чтобы она шла по ионам
  g.ev('G.stage.wave.a = [Math.PI / 2]');
  g.step(60 * 4.4);
  // лучи вылетели: на пути каждого — ион, через один одетый целиком O и недоодетый C
  g.ev(`globalThis.__F = []; globalThis.__C = [];
    G.stage.ph.filter(p => p.wv).forEach((p, k) => { const o = G.stage.ion(k % 2 ? 6 : 8, p.x, P.y + 2, 1); o.vx = o.vy = 0; o.ne = k % 2 ? 4 : 8; o.lk = -1e9; G.stage.ions.push(o); (k % 2 ? __C : __F).push(o); })`);
  assert.ok(g.ev('__F.length + __C.length') >= 8);
  g.step(60 * 2.5);
  const rays = g.ev('G.stage.waves');
  assert.equal(rays, 1);
  assert.equal(g.ev('G.stage.wave'), null, 'прошла');
  assert.ok(g.ev('G.stage.waveAt') > g.ev('G.stage.clock') + 20, 'следующая не скоро');
  assert.ok(g.ev('__F.some(o => o.ne < 8)'), 'волна сбивает и одетых целиком (урок 145)');
  assert.ok(g.ev('__C.reduce((s, o) => s + 4 - o.ne, 0)') > 0, 'недоодетые потеряли электроны');
});

test('волна УФ: лучи параллельны и идут поперёк всего кадра', () => {
  const g = atoms();
  g.ev('G.stage.vort = []; G.stage.chap = 2; G.stage.clock = 80; G.stage.waveAt = 80; G.stage.spot = () => {}');
  g.step(60 * 4.6);
  const v = g.ev('G.stage.ph.filter(p => p.wv).map(p => [p.vx, p.vy, p.x, p.y])');
  assert.ok(v.length >= 8, 'лучей: ' + v.length);
  const a0 = Math.atan2(v[0][1], v[0][0]);
  assert.ok(v.every(([vx, vy]) => Math.abs(Math.atan2(vy, vx) - a0) < 1e-6), 'параллельны');
  // разброс поперёк хода — во весь кадр
  const px = v.map(([, , x, y]) => -Math.sin(a0) * x + Math.cos(a0) * y);
  assert.ok(Math.max(...px) - Math.min(...px) > 15, 'поперёк кадра: ' + (Math.max(...px) - Math.min(...px)).toFixed(1));
});

test('волна УФ: первая ждёт своего стоп-кадра — зажата сеть, лучей нет; отпустил — объяснение, потом волна', () => {
  const g = atoms();
  g.ev('G.stage.vort = []; G.stage.chap = 2; G.stage.clock = 80; G.stage.waveAt = 80; mouse.down = true');
  g.step(60 * 6);
  assert.ok(g.ev('G.stage.wave.t') < 1, 'стоп-кадр ждёт, волна ждёт его');
  assert.equal(g.ev('G.stage.ph.filter(p => p.wv).length'), 0);
  g.ev('mouse.down = false'); g.step(2); g.ev('Spot.tick(0)');
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Вспышка соседней звезды');
  g.ev('Spot.clear()'); g.step(60 * 5);
  assert.ok(g.ev('G.stage.ph.filter(p => p.wv).length') >= 8, 'после объяснения — волна');
});
