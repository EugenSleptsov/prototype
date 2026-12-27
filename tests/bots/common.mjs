// Сквозной бот всей игры (автор 04.12: «Пусть бот пройдет игру от и до и скажите среднее время которое потратит новичок»).
// Общий кадр всех ботов уровней: паузы бот «читает» (учёт знаков и показов) и закрывает ✕ так скоро, как пауза позволит,
// лор идёт своим ходом (театр строк сам держит время на чтение), потом tick(1/60) — как в игре. Бот уровня каждый кадр только
// ставит мышь (mouse.x/y, down, clicked), жмёт кнопки лавки (S.buy — то же, что клик по кнопке) и зовёт __frame().
// Правила игры ради бота не менять; состояние уровня не подкручивать.
//
// Учёт по уровням — globalThis.__R.lv[key]:
//   f — кадров всего (1/60 с), play — кадров игры (мир идёт), pauseF — кадров паузы (бот закрыл, как смог), loreF — кадров лора,
//   cine / spot — сколько пауз-лент и стоп-кадров, chars — знаков в них (для оценки чтения), exams — экранов «Проверка»,
//   loreChars — знаков лора, clock — часы уровня на выходе (S.clock или S.t).
export const FRAME = `
globalThis.__R = globalThis.__R || { lv: {}, order: [] };
globalThis.__txt = h => String(h || '').replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\\s+/g, ' ').trim();
globalThis.__lv = () => { const k = G.stage ? G.stage.key : '-', R = __R;
  if (!R.lv[k]) { R.lv[k] = { f: 0, play: 0, pauseF: 0, loreF: 0, cine: 0, spot: 0, chars: 0, exams: 0, loreChars: 0, lores: 0, clock: 0 }; R.order.push(k); }
  return R.lv[k]; };
globalThis.__loreSeen = null; globalThis.__askT = 0;
globalThis.__frame = () => {
  const L = __lv(); L.f++;
  if (Lore.run) {
    // серия «Итог уровня N» встаёт в advance() уже после смены уровня: её время — уровню N, а не следующему
    const m = /^Итог уровня (\\d+)/.exec(Lore.run.head), LL = m && STAGES[+m[1] - 1] ? (__R.lv[STAGES[+m[1] - 1].key] || L) : L;
    if (LL !== L) { L.f--; LL.f++; }
    LL.loreF++;
    if (__loreSeen !== Lore.run) { __loreSeen = Lore.run; LL.lores++; for (const f of Lore.run.fr) LL.loreChars += f.ln.join('').length; }
  } else if (Cine.stop) {
    L.pauseF++;
    if (Cine.t > .6) { const h = document.getElementById('cinein').innerHTML; L.cine++; L.chars += __txt(h).length; Cine.skip(); }
  } else if (Spot.on) {
    L.pauseF++;
    if (Spot.t > .5) { L.spot++; L.chars += (Spot.txt + ' ' + Spot.sub).length; Spot.skip(); }
  } else {
    L.play++;
    if (Exam.asking) { if (!__askT) { __askT = G.T; L.exams++; L.chars += __txt(document.getElementById('chal').innerHTML).length; } if (G.T - __askT > 1.5) { __askT = 0; Exam.accept(); } } else __askT = 0; // вызов — кнопкой «Принять вызов», как игрок (урок 325)
  }
  if (Lose.on) { L.lost = (L.lost || 0) + 1; Lose.retry(); } // пузырь закрыл Вселенную (урок 340): «Ещё раз»
  tick(1 / 60);
  const S = G.stage; if (S) L.clock = +(S.clock ?? S.t ?? 0) || L.clock;
};
// мышь в точку мира
globalThis.__aimW = (x, y) => { const [sx, sy] = W2S(x, y); mouse.x = sx; mouse.y = sy; mouse.has = true; };
// n кадров ничего не делать (мышь отпущена)
globalThis.__idle = n => { mouse.down = false; for (let i = 0; i < n; i++) __frame(); };
`;

// Оценка новичка по учёту уровня: чтение пауз — знаки / CPS + PAUSE_S на то, чтобы найти и нажать ✕; лор — как идёт (его время —
// уже чтение); игра — кадры игры бота × k (новичок медленнее бота: ищет, ошибается; k — допущение, не мера).
export const CPS = 15, PAUSE_S = 1.5;
/** @param {{ f: number, play: number, pauseF: number, loreF: number, cine: number, spot: number, chars: number }} L @param {number} k */
export function novice(L, k) {
  const read = L.chars / CPS + (L.cine + L.spot) * PAUSE_S, lore = L.loreF / 60, play = L.play / 60;
  return { play, read, lore, bot: L.f / 60, est: play * k + read + lore };
}
