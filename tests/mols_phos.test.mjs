// «Молекулы»: фосфат и сера — в бульон сверх M_SOUP и доли Вселенной (бульон, набравший 10 до фосфата, запирал шаг
// «Фосфат и сера»), но сверх 10 только до нормы шага: 2 HPO₃ и 1 H₂S (урок 125, ферма остовов «Органики»);
// подпись над насыщенной — как в каталоге (HPO₃, а не HO₃P по Хиллу) (автор 02.12, урок 121)
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, PREP } from './harness.mjs';

function toMols(seed = 3) {
  const g = loadGame({ mol0: true, seed, last: 'molecules' });
  g.ev(PREP.start); g.ev(PREP.pump()); g.ev(PREP.light);
  while (g.ev('G.stage.key') !== 'molecules') g.ev('advance(); G.trans = 99');
  g.step(120);
  g.ev(`G.stage.tide = () => {}; G.stage.autoChem = () => {}`);
  return g;
}
// O=P(=O)–OH и H–S–H, как в molecules «фосфор — пять связей»; src — чьи связи
const build = (src = 'hand') => `(() => { const S = G.stage, free = (m, i) => m.atoms[i].b.findIndex(x => x < 0), find = el => S.m.find(m => !m.dead && m.atoms.some(a => a.el === el));
  for (const m of S.m) m.dead = true; S.m = [];
  S.newMol('P', P.x, P.y);
  for (const n of [2, 2, 1]) { const O = S.newMol('O', P.x + 30, P.y), h = find('P'); S.merge(h, 0, free(h, 0), O, 0, 0, '${src}', n); }
  let h = find('P'); const oi = h.atoms.findIndex(a => a.el === 'O' && a.b.some(x => x < 0));
  S.merge(h, oi, free(h, oi), S.newMol('H', P.x + 40, P.y), 0, 0, '${src}', 1);
  S.newMol('S', P.x - 40, P.y);
  for (let k = 0; k < 2; k++) { const hs = find('S'); S.merge(hs, 0, free(hs, 0), S.newMol('H', P.x - 60, P.y), 0, 0, '${src}', 1); }
  return [S.tag(find('P')), S.tag(find('S')), S.formula(find('P'))]; })()`;
const step = `JSON.stringify(G.stage.steps().find(s => s.t.startsWith('Первичный бульон')))`;

test('фосфат: бульон уже полон (10) — HPO₃ и H₂S всё равно в бульон до нормы, финал закрывается', () => {
  const g = toMols();
  g.ev('G.stage.st.soup = 10'); // бульон набран до фосфата
  for (let k = 0; k < 2; k++) g.ev(build());
  const st = JSON.parse(g.ev(step));
  assert.deepEqual(st.items, [['любых 10/10', true], ['HPO₃ 2/2', true], ['H₂S 1/1', true]]);
  assert.equal(st.d, true, 'шаг закрыт');
  assert.equal(g.ev('G.stage.st.soup'), 13, 'сверх 10 — 2 HPO₃ и 1 H₂S, вторая H₂S уже не в бульон');
  assert.equal(g.ev('G.stage.inSoup(SULF)'), 1);
  g.ev(build());
  assert.equal(g.ev('G.stage.st.soup'), 13, 'норма шага набрана: третий фосфат сверх 10 не идёт');
  assert.equal(g.ev(`G.stage.steps().find(s => s.t.startsWith('Первичный бульон')).p[0]`), 10, 'шкала бульона — до 10');
});

test('фосфат: доля Вселенной исчерпана — фосфат законом всё равно в бульон до нормы шага', () => {
  const g = toMols();
  g.ev(`G.stage.st.soup = 10; G.stage.st.soupU = M_SOUP_UNI`);
  g.ev(build('auto')); g.ev(build('auto'));
  assert.equal(g.ev(`G.stage.inSoup(PHOS)`), 2); assert.equal(g.ev(`G.stage.inSoup(SULF)`), 1);
  assert.equal(JSON.parse(g.ev(step)).d, true);
});

test('подпись над насыщенной — как в каталоге: HPO₃, H₂S; не из каталога — формула', () => {
  const g = toMols();
  assert.deepEqual(JSON.parse(g.ev(`JSON.stringify(${build()})`)), ['HPO₃', 'H₂S', 'HO₃P']);
  // кеш: связь разорвали — подпись пересчитана
  const r = g.ev(`(() => { const S = G.stage, M = S.m.find(m => !m.dead && m.atoms.some(a => a.el === 'P')); const b = M.bonds.findIndex(x => M.atoms[x[0]].el === 'H' || M.atoms[x[1]].el === 'H');
    S.splitBond(M, b); return JSON.stringify([S.known(M), S.tag(M)]); })()`);
  assert.deepEqual(JSON.parse(r), [null, 'O₃P']);
});
