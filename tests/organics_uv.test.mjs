// «Органика»: УФ молодой звезды (REVIEW_LEVELS_4_8 О4, автор 04.12: «Звезды, атомы, молекулы, органика и мир рнк заметно
// проседают по наполнению и разнообразию механик»). Звезда восходит в конце главы 2 (шаг «В тень камня»), стоп-кадр «Ультрафиолет»;
// ровный нуклеотид на свету за O_UV_T с выцветает в кривой, в тени камня цел и оседает; рогаткой — в тень; на проверке УФ стоит.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './harness.mjs';

function toOrg(seed = 3) {
  const g = loadGame({ seed });
  g.ev('G.started = true; for (let i = 0; i < 6; i++) { advance(); G.trans = 99; }');
  assert.equal(g.ev('G.stage.key'), 'organics');
  g.ev('Cine.clear(); Spot.clear()');
  return g;
}
const SKIP = 'if (Cine.on) { Cine.t = 9; Cine.skip(); } if (Spot.on) { Spot.t = 9; Spot.skip(); }';
const run = (g, s) => { for (let i = 0; i < s * 4; i++) { g.ev(SKIP); g.play(15); } };
const cur = g => g.ev('(G.stage.steps().find(s => !s.d) || {}).t');
// ровный нуклеотид на открытой воде у игрока (дальше всех теней) или в середине тени камня i
const OPEN = `(() => { const S = G.stage; let best = null, bd = -1;
  for (let i = 0; i < 400; i++) { const a = i * 2.39996, d = 2 + (i % 20) * .6, x = S.C.x + Math.cos(a) * d * 1.5, y = S.C.y + Math.sin(a) * d * 1.5;
    const m = Math.min(...S.rocks.map(r => { const [mx, my] = S.shadeMid(r); return Math.hypot(mx - x, my - y); })); if (m > bd) { bd = m; best = [x, y]; } }
  const o = S.addNt('A', best[0], best[1]); o.vx = o.vy = 0; o.age = 1; return o; })()`;
const SHADE = i => `(() => { const S = G.stage, [x, y] = S.shadeMid(S.rocks[${i}]), o = S.addNt('G', x, y); o.vx = o.vy = 0; o.age = 1; return o; })()`;
// дойти до шага «В тень камня»: главы 1 и шаги главы 2 сделаны
function toSun(g) {
  run(g, 5);
  g.ev('for (const l of NT_L) G.stage.made.add(l); G.stage.st.ntHand = 4; G.stage.exRes.even = 0'); run(g, 8);
  assert.equal(g.ev('G.stage.chap'), 2);
  assert.equal(g.ev('G.stage.sunAt'), null, 'до шага «В тень» звезды нет');
  g.ev('G.stage.res.add("self"); G.stage.st.turn = 1; G.stage.up = "wide"');
  g.play(2);
  assert.match(cur(g), /^В тень камня: 3 нуклеотида/);
  assert.notEqual(g.ev('G.stage.sunAt'), null, 'шаг «В тень» — звезда взошла');
}

test('органика УФ: до восхода доз нет; восход в конце главы 2 со стоп-кадром; на свету ровный выцветает в кривой, в тени цел и оседает', () => {
  const g = toOrg();
  run(g, 5);
  g.ev(`globalThis.__o = ${OPEN}`); run(g, 3);
  assert.ok(!g.ev('__o.uv'), 'глава 1: УФ ещё нет');
  assert.equal(g.ev('G.stage.bodies().includes(__o)'), false, 'до восхода нуклеотид рогаткой не берётся');
  toSun(g);
  assert.equal(g.ev('G.stage.uvOn()'), false, 'кадр ждёт перерыва (урок 321), и лучи ждут его');
  g.ev('Spot.gap = SPOT_GAP');
  for (let i = 0; i < 60 && !g.ev('Spot.on'); i++) g.play(1);
  assert.equal(g.ev('Spot.on && Spot.txt'), 'Ультрафиолет', 'стоп-кадр о новом понятии');
  g.ev(SKIP); g.play(2);
  assert.equal(g.ev('G.stage.uvOn()'), true);
  // свет: доза растёт, за O_UV_T с — кривой
  g.ev(`globalThis.__a = ${OPEN}; __a.uv = O_UV_T - 1; globalThis.__s = ${SHADE(0)}; __s.uv = O_UV_T - 1; __s.vx = 3`);
  assert.equal(g.ev('!!G.stage.shadeAt(__a.x, __a.y)'), false);
  assert.equal(g.ev('!!G.stage.shadeAt(__s.x, __s.y)'), true);
  const f0 = g.ev('G.stage.st.faded');
  run(g, 2);
  assert.equal(g.ev('__a.cr'), true, 'на свету выцвел в кривой');
  assert.equal(g.ev('__a.uvd'), true, 'выцветший помечен: кадр «Кривой нуклеотид» (про дугу) не о нём');
  assert.equal(g.ev('G.stage.st.faded'), f0 + 1);
  assert.equal(g.ev('G.stage.bodies().includes(__a)'), false, 'кривой рогаткой не берётся: он уже не испортится');
  assert.equal(g.ev('__s.cr'), false, 'в тени цел');
  assert.ok(g.ev('__s.uv') < g.ev('O_UV_T'), 'в тени доза не растёт');
  run(g, 6);
  assert.equal(g.ev('!!G.stage.shadeAt(__s.x, __s.y)'), true, 'в тени оседает и не уплывает');
  assert.ok(g.ev('Math.hypot(__s.vx, __s.vy)') < .2);
  assert.match(g.ev('G.stage.controls'), /ровный нуклеотид: в тень камня/);
});

test('органика УФ: рогаткой ровный — в тень камня (пунктир «в тень камня»), шаг главы 2; мимо тени — «на свету: выцветет»', () => {
  const g = toOrg(5);
  toSun(g);
  for (let i = 0; i < 60 && !g.ev('Spot.on'); i++) g.play(1);
  g.ev(SKIP);
  for (let n = 0; n < 3; n++) {
    g.ev(`globalThis.__o = ${OPEN}`); g.play(20);
    assert.equal(g.ev('G.stage.bodies().includes(__o)'), true, 'ровный после восхода берётся рогаткой');
    // перебор силы к тени ближайшего камня, пока пунктир не скажет «в тень камня»
    const ok = g.ev(`(() => { const S = G.stage, o = __o;
      const R = S.rocks.slice().sort((u, v) => Math.hypot(S.shadeMid(u)[0] - o.x, S.shadeMid(u)[1] - o.y) - Math.hypot(S.shadeMid(v)[0] - o.x, S.shadeMid(v)[1] - o.y));
      for (const r of R.slice(0, 4)) { const [mx, my] = S.shadeMid(r), L = Math.hypot(mx - o.x, my - o.y);
        for (let v = 4; v <= S.vmax(); v += .5) { const vx = (mx - o.x) / L * v, vy = (my - o.y) / L * v;
          if (S.predict(o, vx, vy).label === 'в тень камня') { S.hold(o); S.launch(o, vx, vy); return true; } } }
      return false; })()`);
    assert.ok(ok, 'пунктир нашёл тень');
    run(g, 5);
    assert.equal(g.ev('!!G.stage.shadeAt(__o.x, __o.y)'), true, 'долетел и осел в тени');
  }
  assert.equal(g.ev('G.stage.st.shaded'), 3);
  run(g, 1);
  assert.match(cur(g), /^Задание выполнено$/, 'шаг «В тень» сделан');
  // мимо тени: пунктир предупреждает
  g.ev(`globalThis.__o = ${OPEN}`); g.play(20);
  assert.equal(g.ev('G.stage.predict(__o, 0, 0).label'), 'на свету: выцветет');
});

test('органика УФ: на проверке «Пары» УФ стоит (счёт и бульон честные); в засуху внутренние камни в воде до застывания', () => {
  const g = toOrg(7);
  toSun(g);
  for (let i = 0; i < 60 && !g.ev('Spot.on'); i++) g.play(1);
  g.ev(SKIP); g.ev('G.stage.st.shaded = S_SHADE');
  for (let i = 0; i < 200 && !g.ev('G.stage.exRun'); i++) { g.ev(SKIP); g.play(15); }
  assert.equal(g.ev('G.stage.exRun && G.stage.exRun.k'), 'pairs');
  assert.equal(g.ev('G.stage.uvOn()'), false, 'на проверке УФ стоит');
  g.ev(`globalThis.__a = ${OPEN}; __a.uv = O_UV_T - .5`);
  for (let i = 0; i < 8; i++) { g.ev(SKIP); g.play(15); }
  assert.equal(g.ev('__a.cr'), false, 'на проверке не выцветает');
  assert.equal(g.ev('__a.uv'), g.ev('O_UV_T - .5'));
  // засуха: берег сходится к O_POOL × O_DRY, тени внутреннего кольца камней остаются в воде
  assert.ok(g.ev('O_ROCKS[0][1] + O_ROCK_R * 1.15 < O_POOL * O_DRY - O_ICE_B'), 'внутренние камни не на суше и не во льду');
  assert.ok(g.ev('O_ROCKS[0][0]') >= 3);
});
