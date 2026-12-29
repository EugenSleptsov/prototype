// Урок 348 (автор 29.12: «Давай все поправим что можно»): уровни 1–2 по десятому ревью (REVIEW_NEON_10.md §1). Клубки — в
// hadrons_tangles.test.mjs, остальные уровни — в своих файлах.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

const ALL = ['ph', 'e', 'u', 'd', 'g', 'H', 'W', 'Z', 'c', 's', 'b', 't', 'mu', 'ta'];
const toEp = (ep, see = ALL, seed = 3) => {
  const g = loadGame({ seed });
  g.ev(PREP.start); g.ev(PREP.pump(.9)); g.ev(PREP.light); g.ev(PREP.hit);
  g.ev(`(() => { ${JSON.stringify(see)}.forEach(k => Codex.see(k)); const S = G.stage;
    if (${ep}) { S.startEpoch(${ep}); S.T = EPOCHS[${ep}].startT; } S.higT = 99; S.hig = 1; S.learn.pair2 = true; S.epT = 9; Cine.clear(); Spot.clear(); Beat.clear(); })()`);
  g.step(1); return g;
};

test('«Распады»: детектор IV растит и первую волну, и всю цепочку', () => {
  const r = det => { const g = toEp(2); g.ev(`(() => { const S = G.stage; S.p = []; S.dk.w = []; S.dk.ch = []; S.dk.cd = 1e9; S.en = 5; P.vx = P.vy = 0; if (${det}) S.dkR = () => DK_R * DK_DET;
    for (let i = 0; i < 16; i++) { const o = S.mk('mu', false, P.x + i * .55, P.y, 0, .1); o.born = 1; o.v = 0; o.cd = 9; } globalThis.__w = []; mouse.x = G.W / 2; mouse.y = G.H / 2; cam.x = P.x; cam.y = P.y; S.focus = null; S.shotCd = 0; S.snapshot(); })()`);
    for (let k = 0; k < 60 * 9; k++) { g.step(1); g.ev('for (const w of G.stage.dk.w) if (!__w.includes(w.r)) __w.push(w.r)'); } return JSON.parse(g.ev('JSON.stringify([Math.min(...__w), Math.max(...__w), DK_R, DK_DET, DK_RMAX])')); };
  const [a0, a1, R, D, M] = r(false), [b0, b1] = r(true);
  assert.ok(Math.abs(a0 - R) < .01 && Math.abs(b0 - R * D) < .01, `первая волна ${a0}, с IV ${b0}`);
  assert.ok(a1 > a0 && a1 <= R * M + .01 && b1 > b0 * 1.2, `цепочка ${a1}, с IV ${b1}`);
});

test('«Сгусток»: пока отлетает от удара, второй удар его не берёт; подлетаешь — уходит быстрее детектора', () => {
  const g = toEp(3);
  g.ev(`(() => { const S = G.stage; S.rs.cp = 1; S.bsUp(); const B = S.bs; B.up = BS_UP; B.rd = 2; S.bsGrow(); B.x = P.x + 1; B.y = P.y; B.back = 0; globalThis.n0 = B.shell.length; S.bsKnock(S.pulseR()); globalThis.n1 = B.shell.length; S.bsKnock(S.pulseR()); globalThis.n2 = B.shell.length; })()`);
  assert.equal(g.ev('n0 - n1'), g.ev('BS_KNOCK')); assert.equal(g.ev('n1'), g.ev('n2'), 'второй удар вдогонку — мимо');
  g.ev('(() => { const S = G.stage, B = S.bs; B.back = 0; B.wait = 9; B.spit = 9; B.x = P.x + S.pulseR() * .5; B.y = P.y; globalThis.d0 = Math.hypot(B.x - P.x, B.y - P.y); })()');
  g.ev('G.stage.tickBs ? 0 : 0'); g.step(12); const v = g.ev('(Math.hypot(torD(G.stage.bs.x - P.x), torD(G.stage.bs.y - P.y)) - d0) / .2'); assert.ok(v > 8, `уходит со скоростью ${v.toFixed(1)}`);
  assert.ok(g.ev('BS_GIFT') >= g.ev('BS_HIT.reduce((a, b) => a + b)'), 'победа не в убыток');
});

test('«Удары посильнее»: μ родился, но не снят — галочка стоит, и τ открыт', () => {
  const g = toEp(0, ['ph', 'e']), why = () => g.ev("G.stage.cellWhy({ c: 'ta' }, 99)");
  assert.equal(why(), 'сначала μ'); g.ev('G.stage.handSp.add("mu")'); assert.equal(why(), '');
  assert.deepEqual(JSON.parse(g.ev('JSON.stringify(G.stage.steps0().find(s => s.t === "Исследовать удары посильнее").items.map(i => i[1]))')), [true, false]);
});

test('запас кварков не копится, пока не сняты c и s, и не закрывает шаг про сильные удары', () => {
  const g = toEp(0, ['ph', 'e', 'u', 'd', 'g', 'mu', 'ta']); g.ev('G.stage.wall.st = 2; G.stage.chap = 6; Cine.clear(); Spot.clear(); G.stage.gqHit([{ sp: "u", x: P.x, y: P.y }], 3)');
  assert.equal(g.ev('G.stage.gq.length + G.stage.gqFly.length'), 0);
  g.ev('G.stage.gq = Array(GQ_N).fill("u")'); assert.equal(g.ev('G.stage.steps0().find(s => s.t === "Исследовать сильные удары глюонов").d'), false);
});

const thr = () => { const g = loadGame({ seed: 5 }); g.ev('G.started = true; advance(); G.trans = 99'); g.step(2); g.ev(`Cine.clear(); Spot.clear(); globalThis.S = G.stage; S.banner = 99; S.tickChapter = () => {}; S.teach = () => {};
  globalThis.board = (...L) => { S.setBoard(L.map(s => s.match(/../g).map(x => ({ col: +x[0], fl: x[1].toLowerCase(), anti: x[1] !== x[1].toLowerCase() })))); S.lock = 0; S.lay(); }`); return g; };
test('«Адроны»: тетра-, пента- и гексакварк открываются в кодексе своими именами', () => {
  const g = thr(); for (const k of ['tetra', 'penta', 'hexa']) { g.ev(`S.zoo('${k}', 0, 0)`); assert.equal(g.ev(`Codex.has('h:${k}')`), true, k); }
  assert.match(g.ev('S.born.toString()'), /this\.zoo\(m\.k,/);
});

test('«Редкие»: очки — только за свой ход, искра и сила тяжёлого их не дают', () => {
  const g = thr(); g.ev(`S.fin = null; S.startFin('rare'); S.finTurn('hyp', false, [{ fl: 'c' }, { fl: 'b' }], false)`); assert.equal(g.ev('S.fin.n'), 0);
  g.ev(`S.finTurn('hyp', false, [{ fl: 'c' }, { fl: 'b' }], true)`); assert.equal(g.ev('S.fin.n'), 5);
});

test('ряд одного цвета не взрывается, пока игрок читает карточку о рядах', () => {
  const g = thr(), arm = t => g.ev(`(() => { board('0u0d0u0d0u0d0u0d'); S.inf = true; S.lock = 0; S.path = []; S.mrg = []; Note.on = true; Note.txt = TH_RUNN; Note.t = ${t}; S.st.boom = 0; for (let i = 0; i < 60 * 2; i++) { Note.on = true; Note.txt = TH_RUNN; Note.t = ${t}; S.lock = 0; S.tickRuns(1 / 60); } return !(S.st.boom > 0); })()`);
  assert.equal(arm('.5'), true, 'читает — нить цела'); assert.equal(arm('TH_RUNR + 1'), false, 'прочитал — время пошло');
});
