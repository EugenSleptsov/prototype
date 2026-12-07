// Бот уровня 2 «Адроны» («Нить», js/s0_thread.js, ключ 'quarks') для сквозного прогона (бриф BRIEF_BOT 04.12).
// Приёмы — из бота tests/hadrons_thread.test.mjs, переложены под общий кадр __frame() (tests/bots/common.mjs):
// линию ведёт мышью по ходу, который игра сама подсказывает (S.wantMove — ход под шаг или проверку, S.exoPath, S.best — подсказка
// «tip» после простоя), обмен цветом — если троек нет, стрелка сдвига — на шаге «сдвиг», лавка «одно из трёх» — по видимой кнопке,
// «Порвать нить» / «Закончить» — когда ходов нет; троек нет, а сжигание есть — значок сжигания у нити с парами. Свой tick не зовёт, паузы не пропускает, состояние не меняет: обмен на пробу
// считает на копии нити. Думает раз в 40 кадров (⅔ с) — после стяжки нити и ленты. Ход, который игра не приняла (нить та же),
// до перемены на нити не повторяет — берёт следующий (fail — сколько таких по источникам: want, exo, best, mv, swap).
// globalThis.__bot_quarks(maxSec) → { ok, why, secs, chapters: [{ ch, secs }], ... }
export const BOT = `
globalThis.__bot_quarks = (maxSec = 1800) => {
  const S = G.stage, K = S.key; let n = 0, moves = 0, swaps = 0, shifts = 0, burns = 0, buys = 0, tears = 0, lastSig = '', lastKey = null, lastSrc = ''; const ch = {}, order = [], bad = new Set(), fail = {};
  const live = () => G.stage === S && !G.ended && n < maxSec * 60;
  const fr = () => { const c = String(S.chap); if (!(c in ch)) { ch[c] = 0; order.push(c); } ch[c]++; n++; __frame(); };
  const paused = () => Cine.stop || Spot.on || Lore.run;
  const at = (x, y) => { __aimW(x, y); mouse.idle = false; };
  const wait = () => { while (live() && paused()) fr(); };
  // линия мышью: зажал на первом, провёл по остальным, отпустил; пауза посреди — держит руку, ждёт
  const go = pts => { const L = pts.map(c => c.q); at(L[0].gx, L[0].gy); mouse.down = mouse.clicked = true; fr();
    for (const q of L.slice(1)) { wait(); if (!live()) break; at(q.gx, q.gy); fr(); } mouse.down = false; if (live()) fr(); };
  const click = (x, y) => { at(x, y); mouse.down = mouse.clicked = true; fr(); mouse.down = false; if (live()) fr(); };
  const copy = rows => rows.map(r => ({ ...r, q: r.q.map(q => ({ ...q })) }));
  mouse.has = true; mouse.idle = false; mouse.down = false;
  while (live()) {
    fr();
    if (!live() || paused() || !S.bd || S.lock > 0 || S.mrg.length || S.doneAt !== null || S.pend || S.allD || n % 40) continue; // pend, allD — руки игры заняты (ждёт ленту главы)
    // ход, после которого нить не изменилась, игра не приняла: до перемены на нити его не повторять (см. отчёт: путь экзотики
    // через нити, который подсказывает игра, ввод читает как «пион через нити»)
    const sig = S.bd.rows.map(r => r.off + ':' + r.q.map(q => q.col + q.fl + (q.anti ? '~' : '') + (q.ice ? '*' : '')).join('')).join('/') + '|' + S.gl + '|' + S.sh + '|' + S.bn;
    if (sig !== lastSig) bad.clear(); else if (lastKey) { bad.add(lastKey); fail[lastSrc] = (fail[lastSrc] || 0) + 1; }
    lastSig = sig; lastKey = null;
    // лавка: одно из трёх — случайное из того, на что хватает ✦ (кнопка видна, раз список не пуст)
    // запас глюонов (урок 289) — только с лишними ✦: выбор главы важнее
    const it = S.shopItems(), ups = it.map((x, i) => i).filter(i => it[i].k !== 'tear' && it[i].k !== 'gx' && S.bal() >= it[i].c), gx = it.findIndex(x => x.k === 'gx');
    if (ups.length) { S.buy(ups[Math.random() * ups.length | 0]); buys++; continue; }
    if (gx >= 0 && S.bal() >= it[gx].c + 60) { S.buy(gx); buys++; continue; }
    // шаг «сдвиг»: стрелка, которую игра подсвечивает
    if (S.sh > 0 && !S.shOld && S.steps()[S.curStep()]?.s === 'сдвиг') { const b = S.bestKnob(), k = b && S.knobs().find(k => k[0] === b[0] && k[1] === b[1]); if (k) { click(k[2], k[3]); shifts++; continue; } }
    const rows = S.bd.rows, mv = S.moves(rows), key = m => m.map(c => c.k + ':' + c.x).join(',');
    const C = [['want', S.wantMove(mv)], ['exo', S.has('exo') && S.exoPath()], ['best', S.best(rows)], ...mv.map(m => ['mv', m])].find(([, m]) => m && !bad.has(key(m)));
    if (C) { go(C[1]); moves++; lastKey = key(C[1]); lastSrc = C[0]; continue; }
    // троек нет: сжигание по значку у нити, где есть пары (автор 07.12) — антикварки гаснут, у кварков новые соседи
    { const b = S.burnIcons().find(b => b[3] > 0); if (b) { click(b[1], b[2]); burns++; continue; } }
    // троек нет: обмен цветом соседей, после которого ходов больше (на копии нити)
    // соседи — как у игры (swapHelps): по нити и с соседней нитью наискосок и прямо
    if (S.gl > 0 && S.swapOn) { let best = null; rows.forEach((r, k) => r.q.forEach((q, i) => [[0, 1], [1, -1], [1, 0], [1, 1]].forEach(([dk, dx]) => { const a = S.cell(rows, k, r.off + i), b = S.cell(rows, k + dk, r.off + i + dx); if (!b || bad.has('sw' + key([a, b])) || a.q.col === b.q.col || !a.q.anti !== !b.q.anti || a.q.ice || b.q.ice) return;
      const R = copy(rows), A = S.cell(R, k, r.off + i), B = S.cell(R, k + dk, r.off + i + dx); [A.q.col, B.q.col] = [B.q.col, A.q.col]; const c = S.moves(R).length; if (!best || c > best[0]) best = [c, a, b]; })));
      if (best && best[0]) { go([best[1], best[2]]); swaps++; lastKey = 'sw' + key([best[1], best[2]]); lastSrc = 'swap'; continue; } }
    const t = it.findIndex(x => x.k === 'tear'); if (t >= 0) { S.buy(t); tears++; }
  }
  mouse.down = false;
  const ok = G.stage !== S || G.ended, st = S.steps()[S.curStep()];
  return { ok, why: ok ? '' : 'глава ' + S.chap + (S.fin ? ' · проверка ' + S.fin.k : '') + ' · шаг «' + (st ? st.s : '-') + '» · ' + (S.doneAt !== null ? 'готово, ждёт перехода' : 'не готово'),
    secs: +(n / 60).toFixed(1), chapters: order.map(c => ({ ch: +c, secs: +(ch[c] / 60).toFixed(1) })), clock: Math.round(S.doneAt ?? S.clock),
    p: S.np().p, n: S.np().n, fins: S.fins, moves, swaps, shifts, burns, buys, tears, fail, kn: S.kn };
};
`;
