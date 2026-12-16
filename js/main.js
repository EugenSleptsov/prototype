"use strict";
// уровень 2 — «Нить» (s0_thread.js, урок 173), уровень 6 — «Стол элементов» (s3_table.js, урок 235); прежние версии
// (?had=0, ?mol=0) убраны (урок 279)
// уровень 8 — «Путь буквы» (s5_rna.js, урок 312): прототип стал уровнем, ключ в адресе и прежний уровень матриц убраны
const STAGES = [Particles, Thread, Evo, Stars, Atoms, Table, Orgs, Rna];
// чит «]» — только при разработке: localhost, файл или ?dev=1 (REVIEW_NEON_9 а1, урок 272)
const DEV = /[?&]dev=1(&|$)/.test(location.search || '') || /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname || '') || location.protocol === 'file:';
const LADDER = ['Частицы', 'Адроны', 'Ядра', 'Звёзды', 'Атомы', 'Молекулы', 'Органика', 'Мир РНК', 'Протоклетки', 'Клетки', 'Организмы'];
const TRANS_DUR = 3, CTL_T = 15; // CTL_T — сколько секунд в первый визит видна строка управления
// Управление — окном по кнопке (заставка: «Управление» сверху; игра: ☰ → «Управление», K), а не списком на заставке
// (просьба игрока 29.11: на первом экране — только «Начать» и уровни). Детектор «Частиц» — значок жеста и что он делает
const GDESK = [[GEST.move(), 'Мышь: вести детектор'], [GEST.click(), 'Клик: снимок'], [GEST.hold(), 'Зажать: притянуть частицы'],
  [GEST.release(), 'Отпустить: столкнуть'], [GEST.rclick(), 'Правая кнопка или X: разжать без удара'], [GEST.wheel(), 'Колесо: зум'], [GEST.key('M'), 'M: звук']].map(([s, l]) => gestItem(s, l)).join('');
const GTOUCH = ['Палец на экране: вести детектор', 'Тап по кнопке ◉: снимок', 'Держать ◉: притянуть частицы', 'Отпустить ◉: столкнуть', 'Провести палец с ◉ на ✕: разжать без удара', 'Два пальца: зум'];
// строки жестов уровня: по предмету · по пустому · карта (один словарь на игру) — и внизу экрана, и в окне «Управление»
/** @param {any} S */
function gestRows(S) {
  const gs = S.gest ? S.gest() : null, mapT = gs && (gs.map ?? (!S.sling ? '' : isTouch() ? 'два пальца' : 'WASD или правая кнопка'));
  const gRow = (/** @type {string} */ k, /** @type {string | undefined} */ v) => v ? `<div><b>${k}</b><span>${gestHtml(v)}${v}</span></div>` : ''; // значки мыши по словам строки (урок 185)
  return gs ? gRow('на предмете', gs.obj) + gRow('на пустом месте', gs.empty) + gRow('карта', mapT || undefined) : '';
}
const Ctl = {
  on: false, wasPaused: false,
  open() {
    if (this.on) return;
    const S = G.stage, inRun = G.started && !G.ended, det = !inRun || S.key === 'particles', t = isTouch();
    if (inRun && S.sling && mouse.down) mouse.cancel = true; // посреди зажатия — отмена, а не бросок
    this.on = true; this.wasPaused = G.paused; if (inRun) G.paused = true; mouse.down = false; mouse.clicked = false; Tel.ev('controls');
    const rows = inRun ? gestRows(S) : '';
    const keysL = t ? ['☰: меню и пауза', '⚛: Кодекс', '?: подсказки уровня снова', '🔊: звук'] : ['Esc: меню и пауза', 'C: Кодекс', 'H: подсказки уровня снова', 'M: звук', 'X или правая кнопка: разжать, отменить бросок', 'Колесо: зум'];
    /** @type {HTMLElement} */ (document.getElementById('ctlb')).innerHTML =
      (rows ? `<h4>Сейчас: ${S.name}</h4><div class="lv">${rows}</div>` : '') +
      (det ? `<h4>Детектор (уровень «Частицы»)</h4><div class="mo gests">${GDESK}</div><ul class="to gl">${GTOUCH.map(l => `<li>${l}</li>`).join('')}</ul>` : '') +
      (!det || inRun ? '' : `<h4>Уровни 2–${STAGES.length}</h4><div class="lv"><div><b>по предмету</b><span>${gestHtml('зажать, отпустить')}зажми, оттяни и отпусти, как рогатку. В «Адронах» так ведут линию через соседние кварки, а в «Ядрах» так летишь ты сам</span></div><div><b>по пустому</b>тяни, чтобы сдвинуть карту</div></div>`) +
      `<h4>Всегда</h4><ul class="gl">${keysL.filter(l => !det || t || !/^(M|Колесо|X или)/.test(l)).map(l => `<li>${gestHtml(l)}${l}</li>`).join('')}</ul>`; // у детектора M, колесо и X уже есть
    /** @type {HTMLElement} */ (document.getElementById('ctlm')).style.display = 'flex';
  },
  close() {
    if (!this.on) return;
    this.on = false; if (G.started) G.paused = this.wasPaused; mouse.down = false; mouse.clicked = false;
    /** @type {HTMLElement} */ (document.getElementById('ctlm')).style.display = 'none';
  },
};
/** @type {HTMLElement} */ (document.getElementById('ctlm')).onclick = e => { const t = /** @type {HTMLElement} */ (e.target); if (t.id === 'ctlm' || t.closest('#ctlx')) Ctl.close(); };
document.getElementById('ctl').onclick = () => Ctl.open();
// рекорды игры: окно с матрицей забегов (та же, что в итогах)
const recM = /** @type {HTMLElement} */ (document.getElementById('recm'));
/** @type {HTMLElement} */ (document.getElementById('rec')).onclick = () => { recM.style.display = 'flex'; recBoard(/** @type {HTMLElement} */ (document.getElementById('recb'))); Tel.ev('rec'); };
recM.onclick = e => { const t = /** @type {HTMLElement} */ (e.target); if (t.id === 'recm' || t.closest('#recx')) recM.style.display = 'none'; };
// Путь Вселенной на заставке: где ты сейчас и куда идёшь (дальше «Органики» — ещё в разработке)
// путь Вселенной в заставке; готовые уровни можно нажать — забег начнётся с него (проверить уровень, не проходя всё заново)
G.fromI = 0;
function drawPath() {
  // «Жесты» — школа жестов перед «Частицами»: пройти её заново (игрок 29.11: «невозможно перепройти»)
  document.getElementById('path').innerHTML = `<span data-i="-1" class="pick school${G.gest ? ' on' : ''}" title="пройти школу жестов заново">Жесты</span><i>→</i>` +
    LADDER.map((n, i) => (i ? `<i style="animation-delay:${i * .12}s">→</i>` : '') +
    `<span data-i="${i}" class="${i === G.fromI && !G.gest ? 'on ' : ''}${i < STAGES.length ? 'pick' : i === LADDER.length - 1 ? 'goal' : 'soon'}" style="animation-delay:${i * .12}s"${i < STAGES.length ? ` title="начать с уровня «${n}»"` : ''}>${n}</span>`).join('') +
    `<span class="from">${G.gest ? 'сначала школа жестов: пара минут, все движения по одному' : G.fromI ? `начать с «${LADDER[G.fromI]}»: очки в рекорды уровня, не в общую таблицу` : 'уровень можно выбрать: забег начнётся с него'}</span>`;
  document.getElementById('go').textContent = G.gest ? 'Начать: Жесты' : G.fromI ? `Начать: ${LADDER[G.fromI]}` : 'Начать';
  const lt = /** @type {HTMLElement} */ (document.getElementById('lvtop'));
  if (G.gest) lt.innerHTML = ''; else lvBoard(lt, G.fromI); // рекорды выбранного уровня
}
// новичок: «Жесты» уже выбраны (игрок 03.12, урок 174); школу прошёл или пропустил — обычный забег
function preGest() { G.gest = !!savedName && !Known.has('gest:school') && !Save.get(); if (G.gest) G.fromI = 0; drawPath(); }
drawPath();
document.getElementById('path').onclick = e => {
  const el = /** @type {HTMLElement} */ (e.target).closest('span.pick'); if (!el) return;
  const i = +(el.dataset.i || 0); G.gest = i < 0; G.fromI = Math.max(0, i); drawPath();
  document.getElementById('path').querySelectorAll('span, i').forEach(s => { s.style.animation = 'none'; }); // без повторного въезда
};
// забег не с начала: сразу нужный уровень (каждый умеет начаться и без предыдущего)
// sv — сохранение («Продолжить»): уровень входит из снимка прошлого, как с перехода, и получает свои ✦ с собой
function jumpTo(i, sv) {
  if (!(i > 0) || i >= STAGES.length) return;
  const h = sv && sv.heir && sv.heir.key === STAGES[i - 1].key ? sv.heir : null; // наследство — только от уровня перед этим
  G.heir = h; G.carry = h && sv.carry > 0 ? sv.carry : 0;
  if (h) { P.x = P.y = P.vx = P.vy = 0; cam.x = cam.y = 0; G.prevU = { s: 1, ox: 0, oy: 0 }; } // снимок — от центра поля
  G.stageI = i; G.stage = STAGES[i]; G.prev = null; G.trans = 1; G.stage.enter(heirIn(h)); G.stage.scoreAt = G.score;
  if (G.carry > 0) G.stage.carryIn = G.carry;
  Save.put();
}

// ---------- Наследство: что следующий уровень берёт из прошлого в enter(prev) — снимок без живых ссылок ----------
// Переход отдаёт новому уровню сам прошлый уровень. «Продолжить» входил в уровень с нуля (enter(null)): твои кварки,
// нуклоны, ядра, ионы, атомы и бульон, перенесённые ×CARRY_K, доля гелия и ✦ с собой пропадали (урок 112). Снимок
// снимается на переходе, ложится в сохранение, и продолженный уровень входит из него. Координаты — от центра поля P.
const heirOf = st => {
  const x0 = P.x, y0 = P.y, r2 = v => Math.round((v || 0) * 100) / 100;
  const at = o => ({ x: r2(o.x - x0), y: r2(o.y - y0), vx: r2(o.vx), vy: r2(o.vy) });
  const h = { key: st.key, hr: r2(typeof st.hr === 'function' ? st.hr() : st.hr) };
  if (st.key === 'particles') { h.rs = { q2: st.rs.q2 || 0, q3: st.rs.q3 || 0 }; h.handoff = (st.handoff || []).map(q => ({ ...at(q), col: q.col, fl: q.fl })); }
  if (st.key === 'quarks') h.groups = [...st.groups.values()].filter(g => g.kind === 'p' || g.kind === 'n').map(g => ({ kind: g.kind, m: g.m.map(at) }));
  if (st.key === 'nuclei') { h.y = st.Y(); h.o = st.o.filter(o => !o.dead).map(o => ({ ...at(o), Z: o.Z, N: o.N, mine: !!o.mine })); }
  if (st.key === 'stars') h.o = st.o.filter(o => !o.dead && o.Z >= 1).map(o => ({ ...at(o), Z: o.Z, mine: !!o.mine }));
  if (st.key === 'atoms') h.ions = st.ions.filter(io => !io.dead && io.ne >= io.Z).map(io => ({ ...at(io), Z: io.Z, ne: io.ne, dn: !!io.dn, mine: !!io.mine })); // в химию идут только нейтральные
  if (st.key === 'molecules') h.soupList = st.soupList.map(s => ({ f: s.f }));
  if (st.key === 'organics') h.frozen = st.frozen || st.count(); // застывший бульон: нуклеотиды по буквам, кривые, остаток
  return h;
};
// снимок → то, что enter(prev) читает у прошлого уровня (массив groups читается через .values(), как Map)
const heirIn = h => !h ? null : h.key === 'nuclei' ? { ...h, Y: () => h.y } : h;

// ---------- Сохранение: забег продолжается с начала уровня, на котором закрыл игру ----------
// В начале каждого уровня (кроме первого) — уровень, очки, очки уровней, законы прошлых уровней, время забега.
// Конец игры стирает сохранение. Продолженный забег честный: в общую таблицу идёт, если начат с «Частиц» и без чита (ch).
// Сохранение — у каждого имени своё (Who.key): другой игрок в том же браузере не продолжает чужой забег (REVIEW_NEON_9 а1, в8, урок 272).
const SAVE_K = 'proto.save';
const saveK = () => Who.key(SAVE_K);
/** законы уровня i для схемы @param {number} i */
const lawSnap = i => (STAGES[i].uni || []).map(r => ({ k: r.k, ic: r.ic, name: r.name, lv: r.lv, kn: Math.floor(r.kn) }));
const Save = {
  put() {
    if (G.gest || G.ended || G.stageI < 1) return;
    const from = G.cont ? G.cont.from : G.fromI;
    const sv = { v: 1, n: LB.name(), i: G.stageI, score: G.score, lv: G.lv, laws: G.laws || {}, secs: Math.floor((Date.now() - (G.runT0 || Date.now())) / 1000), from, d: Date.now(), heir: G.heir || null, carry: G.carry || 0, eRes: G.eRes || 0, ch: !!G.cheat };
    try { localStorage.setItem(saveK(), JSON.stringify(sv)); } catch (e) { /* без хранилища */ }
  },
  get() { try { const s = JSON.parse(localStorage.getItem(saveK()) || 'null'); return s && s.v === 1 && s.i > 0 && s.i < STAGES.length ? s : null; } catch (e) { return null; } },
  clear() { try { localStorage.removeItem(saveK()); } catch (e) { /* без хранилища */ } },
};
function drawCont() {
  const sv = Save.get(), b = /** @type {HTMLElement} */ (document.getElementById('cont'));
  if (!sv) { b.style.display = 'none'; return; }
  b.style.display = ''; b.innerHTML = `Продолжить: ${LADDER[sv.i]}<small>с начала уровня · ${fmtScore(sv.score)} очков</small>`;
}
/** @type {HTMLElement} */ (document.getElementById('cont')).onclick = () => {
  const sv = Save.get(); if (!sv) return;
  G.cont = sv; G.gest = false; G.fromI = sv.i; startRun();
};

// ---------- Законы Вселенной: схема забега слева направо (меню → «Законы Вселенной») ----------
const Laws = {
  on: false, wasPaused: false,
  // окно поверх всего: пока открыто, Вселенная стоит, Esc закрывает (REVIEW_NEON_9 в7, урок 273)
  open() {
    if (!this.on) { this.on = true; this.wasPaused = G.paused; if (G.started) G.paused = true; mouse.down = false; mouse.clicked = false; }
    /** @type {Record<string, string>} */
    const ENT = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
    const esc = (/** @type {unknown} */ x) => String(x).replace(/[&<>"]/g, ch => ENT[ch]);
    const col = (/** @type {number} */ i) => {
      const reached = G.started && i <= G.stageI, L = !reached ? [] : i === G.stageI ? lawSnap(i) : ((G.laws || {})[i] || lawSnap(i));
      const body = L.length ? L.map(r => `<div class="ln"><i>${esc(r.ic)}</i><div><b>${esc(r.name)}${r.lv > 1 ? ` ${'I'.repeat(Math.min(r.lv, 3))}` : ''}</b><small>${r.kn ? `принёс ${r.kn} ✦` : 'работает'}</small></div></div>`).join('')
        : `<div class="le">${reached ? 'законов нет' : 'впереди'}</div>`;
      return `<div class="lc${i === G.stageI ? ' cur' : ''}${reached ? '' : ' no'}"><h3>${i + 1}. ${esc(LADDER[i])}</h3>${body}</div>`;
    };
    /** @type {HTMLElement} */ (document.getElementById('lawb')).innerHTML = STAGES.map((_, i) => (i ? '<div class="ar">→</div>' : '') + col(i)).join('');
    /** @type {HTMLElement} */ (document.getElementById('lawm')).style.display = 'block';
    Tel.ev('laws');
  },
  close() {
    if (this.on) { this.on = false; if (G.started) G.paused = this.wasPaused; mouse.down = false; mouse.clicked = false; }
    /** @type {HTMLElement} */ (document.getElementById('lawm')).style.display = 'none';
  },
};
/** @type {HTMLElement} */ (document.getElementById('lawm')).onclick = e => { const t = /** @type {HTMLElement} */ (e.target); if (t.id === 'lawm' || t.closest('#lawx')) Laws.close(); };

// Переход: старый этап продолжает жить и гаснет, новый проявляется и забирает его частицы.
function advance() {
  if (G.stageI >= STAGES.length - 1) return;
  Tally.show(G.stage); Lore.end(G.stage); // серия итога: что случилось, что сделал, что дальше (lore.js, урок 201)
  const carry = carryOf(G.stage); mouse.clicked = false; // нажатие прошлого уровня — не в новый
  G.heir = heirOf(G.stage); G.carry = carry; // наследство — в сохранение (до enter: новый уровень может сдвинуть мир)
  if (G.stage.key === 'particles') G.eRes = G.stage.eRes || 0; // электроны кузницы ждут «Атомов»
  G.zoom = 1; // свой зум у каждого уровня: приближение прошлого не делает следующий невыполнимым
  (G.laws || (G.laws = {}))[G.stageI] = lawSnap(G.stageI); // законы пройденного уровня — в схему и в сохранение
  G.prev = G.stage; G.stageI++; G.stage = STAGES[G.stageI]; G.trans = 0; G.prevU = { s: 1, ox: 0, oy: 0 }; Sfx.hum(0); Sfx.play('segment');
  G.stage.enter(G.prev); G.stage.scoreAt = G.score; Cine.leave(); Tel.level('next');
  // остаток ÷ 10 — в копилку нового уровня (траты «в минус»: ✦ уровня, а значит и очки, не растут)
  if (carry > 0) G.stage.carryIn = carry; // в копилку — когда переход кончится (вместе с искрами: счётчик не прыгает вверх-вниз)
  Save.put();
}
function endGame(text) {
  if (G.ended) return;
  payMilestones(G.stage); // вехи последнего кадра — тоже в очки
  G.ended = true; Lore.end(G.stage); // серия итога последнего уровня — до экрана конца
  document.getElementById('endtext').textContent = text;
  // финал: заголовок и портрет последнего уровня (бульон), рекорд, портрет забега по уровням
  const art = G.stage.endArt ? G.stage.endArt() : null;
  document.getElementById('endh').textContent = art ? art.title : 'Пока всё';
  document.getElementById('endart').innerHTML = (art && art.svg ? art.svg : '') + (art && art.rec ? `<div class="rec">${art.rec}</div>` : '');
  document.getElementById('endrun').innerHTML = runPortrait();
  // счёт забега: в таблицу браузера и (если включена) в общую
  Save.clear();
  const cheated = (G.cont ? G.cont.from > 0 : G.fromI > 0) || !!G.cheat || STAGES.some(s => s.cheated), secs = (Date.now() - (G.runT0 || Date.now())) / 1000, el = document.getElementById('endlb');
  // матрица рекордов: строка — забег, столбцы — уровни и Σ (в браузере; общая — если включена)
  const run = { n: LB.name(), lv: STAGES.map((_, i) => G.lv[i] ?? null), s: Math.round(G.score), t: Math.floor(secs), d: Date.now() };
  if (!cheated) Runs.add(run);
  Tel.ev('run_end', { score: Math.round(G.score), secs: Math.floor(secs), cheated }); Tel.flush();
  el.innerHTML = `<div class="rk big">${fmtScore(G.score)} очков за забег</div><div id="endon"></div>`;
  endBoard(document.getElementById('endon'), run, cheated);
  // итоги уровня — внутрь экрана конца (раньше они 8 с висели поверх него); сбоку они видны, пока экран конца не открылся
  const tl = document.getElementById('tally'); document.getElementById('endtl').innerHTML = tl.innerHTML;
  setTimeout(() => Lore.wait(() => { tl.classList.remove('on'); Tally.t = 0; document.getElementById('end').style.display = 'flex'; }), 1500);
}
// портрет забега: по уровню — очки, ★ и доля сделанного руками (у кого она есть)
function runPortrait() {
  const cells = STAGES.map((S, i) => {
    if (G.lv[i] == null) return '';
    const m = S.paidRun === G.run && S.mile || { st: 0, star: 0 };
    let hand = null; try { const a = S.tally && S.tally().auto; if (a && a[1] > 0) hand = Math.round(100 * (1 - a[0] / a[1])); } catch (e) { /* без итогов */ }
    return `<div><b>${S.name}</b><span>${fmtScore(G.lv[i])}</span><i>${m.star ? '★'.repeat(m.star) : '·'}${hand != null ? ` · руками ${hand} %` : ''}</i></div>`;
  }).join('');
  return cells ? `<div class="runp">${cells}</div>` : '';
}

// ---------- ввод ----------
addEventListener('resize', resize); resize();
// Мышь, палец и перо — одни Pointer Events.
// Мышь: ведёт курсором, кнопка — действие (клик — снимок, зажать — поле).
// Сенсор — «два больших пальца»: палец на экране ведёт детектор (как курсор; отпустил — тормозит),
// кнопка ◉ справа внизу — действие, два пальца на экране — щипок-зум. Кнопки сбоку заменяют клавиши.
const ZOOM_MIN = .55, ZOOM_MAX = 2.2;
const ptrs = new Map(); let steerId = null, pinch0 = null, mpan = null; // mpan — карту тянут правой кнопкой (уровни с рогаткой)
const isTouch = () => document.body.classList.contains('touch');
function touchMode() { if (!isTouch()) { document.body.classList.add('touch'); resize(); } }
if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') {
    if (mpan) { panBy(e.clientX - mpan.x, e.clientY - mpan.y); mpan = { x: e.clientX, y: e.clientY }; }
    // курсор над лавкой, кодексом, законами — детектор стоит (просьба 28.11: шёл к кнопке лавки — детектор уезжал вниз)
    // и над панелью задания (просьба 30.11): курсор-рука, клик по ней — задание крупно
    const ot = !mpan && !mouse.down && e.target === cv && overTask(e.clientX, e.clientY);
    Spot.hot = Spot.on && Spot.hitX(e.clientX, e.clientY); Note.hot = !Spot.on && Note.hitX(e.clientX, e.clientY); cv.style.cursor = ot || Spot.hot || Note.hot ? 'pointer' : ''; // ✕ стоп-кадра под мышью — рука и подсветка
    if (!mpan && !mouse.down && (e.target !== cv || ot)) { mouse.idle = true; return; }
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.has = true; mouse.idle = false; return;
  }
  if (!ptrs.has(e.pointerId)) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch0 && ptrs.size >= 2) {
    const [p, q] = [...ptrs.values()], mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
    G.zoom = clamp(pinch0.z * Math.hypot(p.x - q.x, p.y - q.y) / pinch0.d, ZOOM_MIN, ZOOM_MAX);
    if (G.stage.sling) panBy(mx - pinch0.mx, my - pinch0.my); // два пальца — ещё и сдвиг карты
    pinch0.mx = mx; pinch0.my = my; return;
  }
  if (e.pointerId === steerId) { mouse.x = e.clientX; mouse.y = e.clientY; }
});
// второй палец: короткое касание (до TAP2_T мс) поверх ведущего — «разжать»
const TAP2_T = 300;
/** @type {{ id: number, t: number, x: number, y: number } | null} */
let tap2 = null;
// двойной клик или касание: второе нажатие рядом с первым в пределах 0,4 с — ловим здесь, а не по кадрам (быстрый дабл-клик короче кадра)
let lastDown = { t: -1e9, x: 0, y: 0 };
/** @param {PointerEvent} e */
function markDbl(e) {
  const t = performance.now();
  mouse.dbl = t - lastDown.t < 400 && Math.hypot(e.clientX - lastDown.x, e.clientY - lastDown.y) < 36;
  lastDown = { t: mouse.dbl ? -1e9 : t, x: e.clientX, y: e.clientY };
}
addEventListener('pointerdown', e => {
  Sfx.unlock(); G.inT = G.T; // звук включается первым жестом игрока (так требует браузер); inT — игрок здесь (законы платят)
  if (Lore.run) { e.stopPropagation(); Lore.hit(e.target); return; } // лор: клик — быстрее, ✕ — закрыть серию (урок 205)
  // кадр-пауза и стоп-кадр закрываются только кнопкой ✕ (автор 01.12): нажатие мимо в игру не идёт и паузу не снимает
  if (Cine.stop) { e.stopPropagation(); const t = /** @type {any} */ (e.target); if (t && t.closest && t.closest('#cine .cx')) Cine.skip(); if (e.pointerType !== 'mouse') touchMode(); return; }
  if (Spot.on) { e.stopPropagation(); if (Spot.hitX(e.clientX, e.clientY)) Spot.skip(); return; }
  if (Note.hitX(e.clientX, e.clientY)) { e.stopPropagation(); Note.end(); return; } // ✕ живой карточки; мимо — в игру (урок 289)
  // открытый список законов (телефон): касание мимо — свернуть; касание поля только сворачивает и в игру не идёт
  { const u = byId('uni'); if (u.classList.contains('open') && !(e.target instanceof Node && u.contains(e.target))) { u.classList.remove('open'); if (e.target === cv) { e.stopPropagation(); return; } } }
  if (e.pointerType === 'mouse') {
    if (e.button !== 0) { if (G.stage.sling && e.target === cv) mpan = { x: e.clientX, y: e.clientY }; return; } // правая/средняя — тянуть карту (где карта своя), иначе — ничего
    if (e.target !== cv) return; // кнопки, лавка, кодекс — не поле
    if (overTask(e.clientX, e.clientY)) { mouse.idle = true; taskCard(); return; } // панель задания — не поле: задание крупно
    mouse.down = true; if (G.started) { mouse.clicked = true; mouse.x = e.clientX; mouse.y = e.clientY; markDbl(e); } return;
  }
  touchMode();
  if (e.target !== cv) return;
  if (!ptrs.size && overTask(e.clientX, e.clientY)) { taskCard(); return; } // касание панели задания — задание крупно, детектор не едет
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 1) { steerId = e.pointerId; mouse.x = e.clientX; mouse.y = e.clientY; mouse.has = true; mouse.idle = false; markDbl(e); if (G.stage.sling || G.stage.finger) { mouse.down = true; mouse.clicked = true; } } // рогатка: палец — сам жест
  else if (ptrs.size === 2) { tap2 = { id: e.pointerId, t: performance.now(), x: e.clientX, y: e.clientY }; const [p, q] = [...ptrs.values()]; pinch0 = { d: Math.max(20, Math.hypot(p.x - q.x, p.y - q.y)), z: G.zoom || 1, mx: (p.x + q.x) / 2, my: (p.y + q.y) / 2 }; mouse.idle = true; if (G.stage.sling && mouse.down) { mouse.cancel = true; mouse.down = false; } }
}, true);
/** @param {PointerEvent} e @param {boolean} [cancel] система отняла жест (входящий звонок, жест ОС) — отмена, а не бросок */
function ptrUp(e, cancel = false) {
  if (e.pointerType === 'mouse') { if (e.button !== 0) { mpan = null; return; } if (cancel && G.stage.sling && mouse.down) mouse.cancel = true; mouse.down = false; return; }
  const pt = ptrs.get(e.pointerId);
  if (!ptrs.delete(e.pointerId)) return;
  const wasPinch = !!pinch0;
  if (tap2 && tap2.id === e.pointerId && pt && !cancel && performance.now() - tap2.t < TAP2_T && Math.hypot(pt.x - tap2.x, pt.y - tap2.y) < 24 &&
    G.started && !G.paused && stDrop() && pinch0) G.zoom = pinch0.z; // общая отмена: и рогатка уровня без своего drop (REVIEW_NEON_9 в17, урок 274)
  if (tap2 && tap2.id === e.pointerId) tap2 = null;
  if (ptrs.size < 2) pinch0 = null;
  if (e.pointerId === steerId) { steerId = null; mouse.idle = true; if (G.stage.sling || G.stage.finger) { if (cancel && mouse.down) mouse.cancel = true; mouse.down = false; } } // отпустил — детектор тормозит (рогатка — бросок)
  // щипок кончился, один палец остался — он снова ведёт (без нажатия: жест — новым касанием)
  if (wasPinch && ptrs.size === 1) { const [[id, p]] = [...ptrs]; steerId = id; mouse.x = p.x; mouse.y = p.y; mouse.idle = false; }
}
addEventListener('pointerup', e => ptrUp(e)); addEventListener('pointercancel', e => ptrUp(e, true));
// окно потеряло фокус (Alt+Tab, уведомление) — отпустить всё: иначе кнопка и клавиши «залипают» до следующего нажатия;
// тело в рогатке — отмена, а не бросок в никуда
addEventListener('blur', () => {
  if ((G.stage.sling || G.stage.act) && mouse.down) mouse.cancel = true;
  mouse.down = false; keys.clear(); ptrs.clear(); steerId = null; pinch0 = null; mpan = null; mouse.idle = true;
});
cv.addEventListener('contextmenu', e => e.preventDefault());
// отмена — одна на игру (словарь жестов): у этапа свой drop (частицы, яма звёзд) или рогатка этапа
const stDrop = () => { const s = G.stage; return s.drop ? s.drop() : !!(s.sl && s.sl.drop && s.sl.drop()); };
const stCanDrop = () => { const s = G.stage; return s.canDrop ? s.canDrop() : !!(s.sl && s.sl.canDrop && s.sl.canDrop()); };
// правая кнопка — разжать взятое без удара (mousedown приходит и второй кнопкой при зажатой левой — pointerdown тогда нет)
cv.addEventListener('mousedown', e => { if (e.button === 2 && G.started && !G.paused && !Spot.on && !Cine.stop && !Lore.run) { const st = G.stage; if (st.rclick) st.rclick(); else stDrop(); } }); // пауза держит и правую (урок 273)
// Кнопка действия: тап — как клик, удержание — как зажатая кнопка мыши
const actBtn = document.getElementById('act');
actBtn.addEventListener('pointerdown', e => { e.preventDefault(); try { actBtn.setPointerCapture(e.pointerId); } catch (err) { /* без захвата */ } mouse.down = true; if (G.started) mouse.clicked = true; actBtn.classList.add('on'); });
// разжать без удара на сенсоре: провести палец с ◉ на ✕ и отпустить там (разбор дизайна: оторвать палец от ◉,
// чтобы нажать ✕, — это уже «отпустить», то есть удар; третьего пальца нет)
/** @param {PointerEvent} e */
const overDrop = e => { const b = document.getElementById('t-drop'); if (!b || b.style.display === 'none') return false; const r = b.getBoundingClientRect(); return r.width > 0 && e.clientX > r.left - 14 && e.clientX < r.right + 14 && e.clientY > r.top - 14 && e.clientY < r.bottom + 14; };
/** @param {PointerEvent} [e] */
const actUp = e => {
  const tDrop = document.getElementById('t-drop');
  if (e && e.type === 'pointerup' && mouse.down && overDrop(e) && stCanDrop()) stDrop(); // взятое разжато — отпускание ◉ уже не удар (обёртка: и рогатка уровня, урок 274)
  mouse.down = false; actBtn.classList.remove('on'); if (tDrop) tDrop.classList.remove('hot');
};
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => actBtn.addEventListener(ev, actUp));
actBtn.addEventListener('pointermove', e => { const b = document.getElementById('t-drop'); if (b && mouse.down) b.classList.toggle('hot', overDrop(e)); });
actBtn.addEventListener('contextmenu', e => e.preventDefault());
// Кнопки вместо клавиш: тап — нажатие; кнопка с data-hold держится, пока держишь
const fakeKey = code => dispatchEvent(new KeyboardEvent('keydown', { code }));
document.getElementById('tbar').addEventListener('pointerdown', e => {
  const b = e.target.closest('button'); if (!b) return; e.preventDefault();
  if (b.dataset.hold) { keys.add(b.dataset.hold); const up = () => { keys.delete(b.dataset.hold); b.removeEventListener('pointerup', up); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up); }
  else fakeKey(b.dataset.key);
});
// какие кнопки нужны этому этапу
function touchBar() {
  if (!isTouch()) return;
  const s = G.stage, on = (id, v) => { const el = document.getElementById(id); if (el) el.style.display = v ? '' : 'none'; };
  const hold = s.key === 'particles' || s.key === 'atoms' || !!s.act;
  on('act', G.started && hold && !G.paused && !s.finger); // пролог — рогатка шарика пальцем, ◉ не нужна
  actBtn.querySelector('small').textContent = s.act ? s.act : s.key === 'atoms' ? 'тап: горсть · держать: сеть' : s.key === 'particles' ? (s.school ? 'тап: посмотреть · держать: свести' : !s.lit && !s.ep ? 'держать' : s.ep === 3 ? 'держать: щит' : 'тап: снимок · держать: поле') : '';
  on('t-ff', G.started && s.enterKey && !(G.started && !G.paused && stCanDrop())); on('t-dash', G.started && s.dash); { const d = document.getElementById('t-dash'); if (d) d.textContent = s.dashIc || '⇢'; }
  // «✕ разжать» — пока держишь взятое (частицы): раньше это было касание вторым пальцем поверх ◉ — третий палец
  const busy = G.started && !G.paused && stCanDrop(); // что-то в руке: ✕ — внизу у пальца, звук и ×4 прячутся (не задеть)
  on('t-drop', busy); on('t-mute', !busy);
  on('t-cx', G.started && (!s.showCodex || s.showCodex() !== null));
  on('t-help', G.started && !G.ended && !G.paused); on('t-menu', G.started && !G.ended && !G.paused && !busy);
  document.getElementById('t-mute').textContent = Sfx.muted ? '🔇' : '🔊';
}
// Колесо — зум: вглубь до ×2,2, наружу до ×0,55 от обзора этапа.
// «Законы Вселенной»: строка — тумблер закона
// строку запоминаем при нажатии: сводка перерисовывается каждые полсекунды, и щелчок мог прийти уже на новый узел
{
  const uni = /** @type {HTMLElement} */ (document.getElementById('uni'));
  /** @param {EventTarget | null} t */
  const rowK = t => { const r = t instanceof Element ? t.closest('.ur') : null; return r instanceof HTMLElement ? r.dataset.k || '' : ''; };
  let downK = '', downT = 0;
  uni.addEventListener('pointerdown', e => { downK = rowK(e.target); downT = performance.now(); });
  uni.addEventListener('click', e => {
    // телефон: шапка сводки — свернуть / развернуть список законов
    if (isTouch() && e.target instanceof Element && e.target.closest('.uh')) { uni.classList.toggle('open'); downK = ''; return; }
    const k = rowK(e.target) || (performance.now() - downT < 800 ? downK : '');
    downK = '';
    if (k) Uni.toggle(G.stage, k);
  });
}
addEventListener('wheel', e => {
  if (e.target !== cv) return;
  G.inT = G.T;
  G.zoom = clamp((G.zoom || 1) * Math.exp(-e.deltaY * .0015), ZOOM_MIN, ZOOM_MAX);
}, { passive: true });
addEventListener('keydown', e => {
  keys.add(e.code); Sfx.unlock(); G.inT = G.T;
  if (e.code === 'KeyM' && document.activeElement !== pname) { const m = Sfx.toggle(); if (G.started) msg(m ? 'звук выкл. · M' : 'звук вкл. · M', 1.2); }
  if (Lore.run && e.code !== 'KeyM') { e.preventDefault(); if (e.code === 'Escape') Lore.skip(); else if (e.code === 'Space' || e.code === 'Enter') Lore.hurry(); return; } // лор (урок 205)
  // кадр-пауза и стоп-кадр: клавиши их не снимают — только кнопка ✕ (автор 01.12), и в игру не идут
  if (Cine.stop) { if (e.code !== 'KeyM') e.preventDefault(); return; }
  if (Spot.on && e.code !== 'KeyM') { e.preventDefault(); return; }
  // кодекс: C — открыть / закрыть, Esc — закрыть; пока открыт, игра стоит и клавиши не доходят до этапа
  if (Codex.isOpen) { if (e.code === 'KeyC' || e.code === 'Escape') Codex.close(); return; }
  if (Ctl.on) { if (e.code === 'Escape' || e.code === 'KeyK') Ctl.close(); return; }
  if (Laws.on) { if (e.code === 'Escape') Laws.close(); return; } // «Законы Вселенной» поверх меню: Esc закрывает их, а не открывает меню
  if (recM.style.display === 'flex') { if (e.code === 'Escape') recM.style.display = 'none'; return; } // рекорды заставки — так же
  if (Menu.on) { if (e.code === 'Escape') Menu.close(); else if (e.code === 'KeyK') { Menu.close(); Ctl.open(); } else if (e.code === 'KeyH') { Menu.close(); helpAgain(); } else if (e.code === 'KeyC') { Menu.close(); Codex.open(); } return; }
  if (e.code === 'KeyC' && G.started && document.activeElement !== pname) { Codex.open(); return; }
  if (e.code === 'KeyK' && document.activeElement !== pname && !Cine.stop) { Ctl.open(); return; }
  if (!G.started) return;
  if (G.stage.sling && /^Arrow/.test(e.code)) e.preventDefault(); // стрелки двигают карту, а не страницу
  if (e.code === 'Space' && !G.paused) { e.preventDefault(); G.stage.dash && G.stage.dash(); }
  if (!G.paused && (e.code === 'Enter' || e.code === 'NumpadEnter')) G.stage.enterKey && G.stage.enterKey();
  if (e.code === 'KeyX' && !G.paused) { if (G.stage.detach) G.stage.detach(); else stDrop(); }
  // Esc везде одно: разжать, иначе главное меню (и в школе; пропуск школы — её кнопкой, ответ автора на REVIEW_FABLE_5 §5 в. 7)
  if (e.code === 'Escape' && !G.paused && !stDrop()) Menu.open();
  if (e.code === 'KeyH' && !G.paused) helpAgain();
  if (/^Digit[1-9]$/.test(e.code)) { const i = +e.code.slice(5) - 1; if (G.paused) G.stage.pick && G.stage.pick(i); else if (G.stage.buy && !Shop.hid(i)) G.stage.buy(i); }
  if (G.paused && (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter')) { e.preventDefault(); G.stage.closeCard && G.stage.closeCard(); return; }
  if (G.paused) return;
  if (e.code === 'BracketRight' && DEV && G.stage.cheat) { G.stage.cheat(); G.cheat = true; } // забег с читом — мимо таблиц и после «Продолжить»
  if (e.code === 'KeyR' && G.ended) location.reload();
});
// «?» (H): подсказки текущего уровня — снова: жесты-подсказки, строка «как» у шага задания, строка управления
function helpAgain() {
  if (!G.started || G.ended) return;
  const S = G.stage;
  Tel.ev('help_again');
  Tips.again(S.key);
  if (S.sl) S.sl.shots = 0; // показ броска курсором — «до первого броска»: «?» возвращает и его («Звёзды» №11)
  Known.forget('ctl:' + S.key); G.ctlT = G.T + CTL_T;
  Known.forgetAll(learntK('')); for (const k of [...Known.r]) if (k.startsWith('spot:')) Known.r.delete(k); // стоп-кадры и ленты уровня — снова, как новичку («Адроны» №7)
  const cur = S.steps ? S.steps().find(s => !s.d) : null; if (cur) Known.forget(stepKey(cur));
  msg('Подсказки уровня снова на экране', 2);
}
/** @type {HTMLElement} */ (document.getElementById('help')).onclick = () => { helpAgain(); /** @type {HTMLElement} */ (document.getElementById('help')).blur(); };
// Главное меню (☰, Esc; на сенсоре — ☰ в столбце кнопок): пауза, подсказки, кодекс, звук и выход на первую страницу.
// «На главную» — со вторым нажатием: забег прервётся (рекорды и знания уже сохранены, сам забег — нет)
const Menu = {
  on: false, wasPaused: false, sure: false, at: 0,
  open() {
    if (this.on || !G.started || G.ended) return;
    if (G.stage.sling && mouse.down) mouse.cancel = true; // посреди зажатия — отмена, а не бросок
    this.on = true; this.wasPaused = G.paused; G.paused = true; mouse.down = false; mouse.clicked = false; this.sure = false; this.at = performance.now();
    /** @type {HTMLElement} */ (document.getElementById('gmt')).textContent = G.stage.name || 'Меню';
    this.draw(); /** @type {HTMLElement} */ (document.getElementById('gm')).style.display = 'flex';
  },
  close() {
    if (!this.on) return;
    this.on = false; G.paused = this.wasPaused; mouse.down = false; mouse.clicked = false; Tel.ev('menu', { held: telR((performance.now() - this.at) / 1000) });
    /** @type {HTMLElement} */ (document.getElementById('gm')).style.display = 'none';
  },
  draw() {
    /** @type {HTMLElement} */ (document.getElementById('gm-mute')).firstChild.textContent = Sfx.muted ? 'Звук: выключен' : 'Звук: включён';
    const h = /** @type {HTMLElement} */ (document.getElementById('gm-home'));
    h.textContent = this.sure ? 'Точно выйти? Забег прервётся' : 'На главную'; h.classList.toggle('sure', this.sure);
    /** @type {HTMLElement} */ (document.getElementById('gm-tel')).textContent = Tel.off ? 'Статистика игры: не отправляется' : 'Статистика игры: отправляется анонимно';
    /** @type {HTMLElement} */ (document.getElementById('gmn')).textContent = this.sure ? 'Нажми ещё раз, чтобы выйти на первую страницу, или Esc, чтобы остаться.' : 'Пока меню открыто, Вселенная стоит.';
  },
  home() { if (!this.sure) { this.sure = true; this.draw(); return; } Tel.ev('home'); Tel.flush(true); location.reload(); },
};
/** @type {HTMLElement} */ (document.getElementById('menu')).onclick = () => { Menu.open(); /** @type {HTMLElement} */ (document.getElementById('menu')).blur(); };
/** @type {HTMLElement} */ (document.getElementById('gm')).onclick = e => {
  const t = /** @type {HTMLElement} */ (e.target), id = t.closest('button') ? /** @type {HTMLElement} */ (t.closest('button')).id : '';
  if (t.id === 'gm' || id === 'gm-go') Menu.close();
  else if (id === 'gm-help') { Menu.close(); helpAgain(); }
  else if (id === 'gm-cx') { Menu.close(); Codex.open(); }
  else if (id === 'gm-ctl') { Menu.close(); Ctl.open(); }
  else if (id === 'gm-laws') { Menu.close(); Laws.open(); }
  else if (id === 'gm-mute') { Sfx.toggle(); Menu.draw(); }
  else if (id === 'gm-tel') { Tel.toggle(); Menu.draw(); }
  else if (id === 'gm-home') Menu.home();
  else if (id === 'gm-lang' && !(/** @type {HTMLElement} */ (t).dataset.lang)) { I18N.set(I18N.lang === 'ru' ? 'en' : 'ru'); Tel.ev('lang', { l: I18N.lang }); }
};
// язык игры: плашка на заставке и строка меню (урок 313)
langSwitch(/** @type {HTMLElement} */ (document.getElementById('lang')));
langSwitch(/** @type {HTMLElement} */ (document.getElementById('gm-lsw')));
// PWA: игра ставится как приложение и работает без сети (только с http/https, не из файла)
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { /* без офлайна */ }));
addEventListener('keyup', e => keys.delete(e.code));
// имя для таблицы рекордов запоминается в браузере
const pname = document.getElementById('pname');
let savedName = ''; try { savedName = localStorage.getItem('proto.name') || ''; } catch (e) { /* без хранилища */ }
pname.value = savedName;
// Заставка по шагам (просьба игрока 29.11): первый запуск — экран имени; дальше по центру только «Начать»,
// внизу уровни, сверху «Управление» и чип с именем (сменить). Вернулся с именем — сразу «Начать».
const intro = document.getElementById('intro');
/** @param {'name' | 'ready'} s */
function introSt(s) {
  intro.classList.remove('st-name', 'st-ready'); intro.classList.add('st-' + s);
  if (s === 'name') { intro.classList.remove('quick'); try { pname.focus(); pname.select(); } catch (e) { /* заглушка */ } }
}
function nameDone() {
  const v = pname.value.trim();
  if (!v) { pname.classList.remove('need'); void pname.offsetWidth; pname.classList.add('need'); return false; }
  try { localStorage.setItem('proto.name', v); } catch (e) { /* без хранилища */ }
  const fresh = Who.use(v); if (v !== savedName) Tel.ev('name', { fresh }); // новое имя — новичок: обучение, кодекс и подсказки с чистого листа; старое — его память (урок 66)
  document.getElementById('whon').textContent = v;
  if (!savedName) { LB.rename('Игрок', v); Online.flush(); } // впервые: свои строки в таблице браузера — под именем
  savedName = v; preGest(); drawCont(); introSt('ready'); // у нового имени своё сохранение
  return true;
}
document.getElementById('nameform').onsubmit = e => { e.preventDefault(); nameDone(); };
document.getElementById('who').onclick = () => introSt('name');
document.getElementById('whon').textContent = savedName || 'Игрок';
preGest();
if (savedName) { intro.classList.add('quick'); introSt('ready'); } else introSt('name'); // вернулся — всё уже на местах, без полёта
function startRun() {
  const v = pname.value.trim(); if (v && v !== savedName) nameDone(); // вписал и не нажал «Дальше» — тоже имя
  document.getElementById('intro').style.display = 'none'; G.started = true; Known.newRun(); Tips.newRun(); G.runT0 = Date.now(); G.run = (G.run || 0) + 1; G.lv = []; G.laws = {}; G.cheat = !!(G.cont && G.cont.ch); // чит забега переживает «Продолжить»
  const sv = G.cont; // продолжить: очки, очки уровней, законы и время забега — как на начале уровня
  G.eRes = 0;
  if (sv) { G.score = sv.score || 0; G.lv = sv.lv || []; G.laws = sv.laws || {}; G.runT0 = Date.now() - (sv.secs || 0) * 1000; G.eRes = sv.eRes || 0; } // наследство уровня — в jumpTo
  jumpTo(G.fromI, sv); if (!G.fromI && !sv) Lore.prolog(); // пролог — один раз, до пустоты и школы жестов
  Tel.run(); Tel.ev('run', { from: G.fromI, gest: !!G.gest, touch: isTouch(), cont: !!sv }); Tel.level('start');
}
document.getElementById('go').onclick = startRun;
drawCont();
// версия игры 0.X.0: X — номер сборки из ?v= скриптов (поднимается каждым выпуском), один источник правды
const VERSION = '0.' + ((/[?&]v=(\d+)/.exec((document.querySelector('script[src*="js/main.js"]') || { src: '' }).src) || [])[1] || '0') + '.0';
document.getElementById('ver').textContent = 'v' + VERSION;
// телеметрия: страница открыта — устройство грубо (телефон по userAgent, сенсор, экран), сколько раз открывали
{ let n = 0; try { n = +(localStorage.getItem('proto.visits') || 0) + 1; localStorage.setItem('proto.visits', String(n)); } catch (e) { /* без хранилища */ }
  const ua = navigator.userAgent || '';
  Tel.ev('open', { mob: /Mobi|Android|iPhone|iPad/.test(ua), touch: (navigator.maxTouchPoints || 0) > 0, w: innerWidth, h: innerHeight, dpr: devicePixelRatio || 1,
    lang: navigator.language || '', host: location.hostname, visits: n, named: !!savedName, pwa: typeof matchMedia === 'function' && matchMedia('(display-mode: standalone)').matches }); }
// Школа жестов — пролог «Частиц» (до частиц, в поле инфляции): кнопка внизу — пропустить
document.getElementById('tutskip').onclick = () => { const S = G.stage; if (S.endSchool) S.endSchool(false); };

// ---------- цикл ----------
function update(dt) {
  G.T += dt; P.dashCd -= dt; P.dashT -= dt;
  Tel.tick();
  Tally.tick(dt); Hint.tick(dt); Fly.tick(dt); Beat.tick(); // пауза после успеха: отложенная лента или стоп-кадр
  if (G.stage.sling) tickPan(dt);
  G.stage.update(dt, true);
  if (G.stage.wrap) G.stage.wrap(torL()); // тор: всё — в образ, ближайший к камере (шов — за краем экрана)
  payMilestones(G.stage); // очки — за вехи (шаг задания, ★), не за ✦; забег кончен — счёт стоит
  if (G.started && !G.ended) Uni.tick(G.stage, dt * (G.stage.ff > 1 ? G.stage.ff : 1)); // чему научил — приносит ✦ само (на ×4 — вчетверо, как и всё время уровня)
  // принесённые с прошлого уровня ✦ — искрами к счётчику, как только он на виду
  if (G.stage.carryIn && !G.prev) {
    const c = G.stage.carryIn; G.stage.carryIn = 0; G.stage.spent = (G.stage.spent || 0) - c; // траты «в минус»: ✦ уровня (и очки) не растут
    if (G.stage.float) G.stage.float(P.x, P.y - 70 / cam.z, `с прошлого уровня +${c} ✦`, GOLD, 16);
  }
  if (G.prev) {
    G.trans += dt / TRANS_DUR;
    G.prev.update(dt, false);
    if (G.trans >= 1) { G.prev = null; G.trans = 1; G.ladEnd = G.T; } // путь всей игры повисит ещё LAD_HOLD с
  }
  tickCard(dt); LawPop.tick();
  for (const f of G.fx) f.t += dt;
  G.fx = G.fx.filter(f => f.t < f.dur);
  const tz = zoomFor(G.stage);
  cam.z = Math.exp(lerp(Math.log(cam.z), Math.log(tz), 1 - Math.exp(-dt * 1.8)));
  cam.x += (P.x - cam.x) * Math.min(1, dt * 4); cam.y += (P.y - cam.y) * Math.min(1, dt * 4);
}

// Сколько пройдено в текущем уровне: свой progress() у уровня или доля выполненных шагов задания
function stageProgress(s) {
  if (s.progress) return clamp(s.progress(), 0, 1);
  if (s.steps && G.started) { const st = s.steps(); return st.length ? st.filter(g => g.d).length / st.length : 0; }
  return 0;
}
// Шкала внизу (автор 04.12, урок 189: «нижний трекер надо показывать между уровнями, когда происходит переход… А постоянно
// надо показывать лишь локальный прогресс растянутый на весь экран, то есть частицы — адроны»). Обычно — свой уровень на
// всю ширину: от его имени к имени следующего, засечки шагов задания. На переходе — путь всей игры: бегунок едет к новому
// уровню и висит ещё LAD_HOLD с, потом шкала снова своя
const LAD_HOLD = 3;
function drawLadder(k) {
  // бегунок всей игры считается всегда: на переходе он едет от места, где был, а не прыгает
  const tgt = G.prev ? G.stageI : G.stageI + stageProgress(G.stage);
  const ldt = clamp(G.T - (G.ladT ?? G.T), 0, .05); G.ladT = G.T;
  G.ladP = G.ladP == null || tgt < G.ladP - .5 ? tgt : G.ladP + (tgt - G.ladP) * Math.min(1, ldt * 3);
  const all = G.prev ? 1 : 1 - smooth(LAD_HOLD, LAD_HOLD + 1, G.T - (G.ladEnd ?? -99));
  ctx.globalAlpha = 1;
  if (all < .99) drawLadderLocal(1 - all);
  if (all > .01) drawLadderAll(all);
}
// свой уровень: от имени уровня к имени следующего, заполнено на долю пройденного
/** @param {number} a */
function drawLadderLocal(a) {
  const x0 = 24, x1 = G.W - 24, y = G.H - 22, i = G.stageI, S = G.stage, p = stageProgress(S), mx = lerp(x0, x1, p);
  line(x0, y, x1, y, [255, 255, 255], .22 * a, 2);
  const gr = ctx.createLinearGradient(x0, 0, Math.max(x0 + 1, mx), 0);
  gr.addColorStop(0, `rgba(90,150,255,${.35 * a})`); gr.addColorStop(1, `rgba(160,230,255,${.95 * a})`);
  ctx.strokeStyle = gr; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(mx, y); ctx.stroke();
  // засечки шагов задания (доля уровня считается по ним, если у уровня нет своего progress)
  const st = !S.progress && S.steps && G.started ? S.steps() : [];
  st.forEach((g, j) => { if (j) { const x = lerp(x0, x1, j / st.length); ctx.fillStyle = g.d || j / st.length <= p ? `rgba(200,240,255,${.7 * a})` : `rgba(255,255,255,${.25 * a})`; ctx.fillRect(x - 1, y - 4, 2, 8); } });
  ctx.font = '600 11px system-ui,sans-serif'; ctx.textBaseline = 'bottom';
  ctx.textAlign = 'left'; ctx.fillStyle = `rgba(200,240,255,${.9 * a})`; ctx.fillText(`Уровень ${i + 1} · ${LADDER[i]}`, x0, y - 8);
  const nx = LADDER[i + 1];
  if (nx) { ctx.textAlign = 'right'; ctx.fillStyle = `rgba(255,255,255,${.55 * a})`; ctx.fillText(`дальше: ${nx}${i + 1 < STAGES.length ? '' : ' · скоро'}`, x1, y - 8); }
  glow(mx, y, 12, [140, 220, 255], .8 * a); ball(mx, y, 4, [200, 240, 255], a);
  if (G.started) { ctx.font = '600 10px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillStyle = `rgba(190,235,255,${.85 * a})`; ctx.fillText(Math.round(p * 100) + ' %', clamp(mx, x0 + 12, x1 - 12), y + 6); }
}
// путь всей игры: заполнен до места, где ты сейчас (на переходе бегунок плавно едет к новому уровню)
/** @param {number} a */
function drawLadderAll(a) {
  const x0 = 24, x1 = G.W - 24, y = G.H - 22, n = LADDER.length - 1;
  line(x0, y, x1, y, [255, 255, 255], .22 * a, 2);
  const pos = /** @type {number} */ (G.ladP), mx = lerp(x0, x1, pos / n);
  const gr = ctx.createLinearGradient(x0, 0, Math.max(x0 + 1, mx), 0);
  gr.addColorStop(0, `rgba(90,150,255,${.35 * a})`); gr.addColorStop(1, `rgba(160,230,255,${.95 * a})`);
  ctx.strokeStyle = gr; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(mx, y); ctx.stroke();
  const narrow = G.W < 700;
  LADDER.forEach((name, i) => {
    const x = lerp(x0, x1, i / n), active = i < STAGES.length, near = 1 - Math.min(1, Math.abs(pos - i) / 2);
    ctx.fillStyle = `rgba(255,255,255,${(active ? .3 + .6 * near : .15) * a})`; ctx.fillRect(x - 1, y - 5, 2, 10);
    // на узком экране — только ближайшая ступень (у краёв — прижата к краю)
    if (!narrow || i === Math.min(n, Math.round(pos))) {
      ctx.font = '11px system-ui,sans-serif'; ctx.textAlign = narrow && i === 0 ? 'left' : narrow && i === n ? 'right' : 'center'; ctx.textBaseline = 'bottom';
      ctx.fillStyle = `rgba(255,255,255,${(active ? .35 + .55 * near : .2) * a})`;
      ctx.fillText(active ? name : name + ' · скоро', x, y - 8);
    }
  });
  glow(mx, y, 12, [140, 220, 255], .8 * a); ball(mx, y, 4, [200, 240, 255], a);
}

function render() {
  ctx.setTransform(G.DPR, 0, 0, G.DPR, 0, 0);
  ctx.globalAlpha = 1;
  const k = G.prev ? smooth(0, 1, G.trans) : 1;
  const bg = G.prev ? mixc(G.prev.bg, G.stage.bg, k) : G.stage.bg;
  const g = ctx.createRadialGradient(G.W / 2, G.H / 2, 0, G.W / 2, G.H / 2, Math.hypot(G.W, G.H) / 2);
  g.addColorStop(0, rgb(mixc(bg, [255, 255, 255], .06))); g.addColorStop(1, rgb(mixc(bg, [0, 0, 0], .6)));
  ctx.fillStyle = g; ctx.fillRect(0, 0, G.W, G.H);
  drawDust(bg);
  const pv = G.prev; // уходящий этап — в своих единицах (переход мог сменить масштаб)
  if (pv) withPrevCam(() => pv.draw(1 - k));
  G.stage.draw(k);
  ctx.globalAlpha = 1;
  if (pv) withPrevCam(() => pv.drawPlayer(1 - k));
  G.stage.drawPlayer(k);
  ctx.globalAlpha = 1;
  drawFx();
  if (pv && pv.overlay) withPrevCam(() => pv.overlay && pv.overlay(1 - k));
  if (G.stage.overlay) G.stage.overlay(k);
  ctx.globalAlpha = 1;
  if (!pv) Exam.drawPre(/** @type {any} */ (G.stage)); // отсчёт 5…1 до экрана «Проверка» (урок 228)
  if (!G.stage.showLadder || G.stage.showLadder()) drawLadder(k); // путь Вселенной — когда он уже что-то значит
  Talk.draw(); // вспышка шага — в очереди реплик, не поверх стоп-кадра и сообщения
  if (!Spot.on) Hint.draw(); // под стоп-кадром плашка подсказки не просвечивает сквозь его текст
  Fly.draw(); // ✦ летят к счётчику — поверх всего на холсте
  Note.draw(); // живая карточка — мир идёт (урок 289)
  Spot.draw();
}

const barsEl = document.getElementById('bars');
let hudN = 0, lawsKey = '';
function hud() {
  if ((hudN++) % 6) return;
  const h = G.stage.hud();
  // пустые поля не показываем: этапы сами решают, сколько текста на экране
  const put = (id, v, html) => { const el = document.getElementById(id); el.style.display = v ? '' : 'none'; if (html) el.innerHTML = v; else el.textContent = v; };
  put('title', h.title); put('sub', h.sub);
  put('lines', h.lines.map(([a, b]) => `<div class="k">${a}</div><div>${b}</div>`).join(''), true);
  put('goal', h.goal, true);
  const S = G.stage, pan = !S.sling ? '' : isTouch() ? 'два пальца: сдвинуть карту' : 'WASD или правая кнопка: сдвинуть карту';
  // словарь жестов — один на всю игру (разбор дизайна: 8 схем на 6 уровней): по предмету · по пустому · карта;
  // уровень меняет только смысл, строки и порядок те же
  const ctlHtml = S.gest ? gestRows(S) : [S.controls, pan].filter(Boolean).map(s => gestHtml(s) + s).join(' · ');
  // строка управления внизу — только при первом визите на уровень и первые CTL_T секунд (потом игрок знает сам)
  const ctlOn = G.started && (!Known.has('ctl:' + S.key) && (S.clock ?? S.t ?? 0) < CTL_T || G.T < (G.ctlT || 0)); // ctlT — «?» вернул строку; до старта — пусто (лежала бы на уровнях заставки)
  const hb = document.getElementById('help'); if (hb) hb.style.display = G.started && !G.ended && !G.paused ? '' : 'none';
  const mb = document.getElementById('menu'); if (mb) mb.style.display = G.started && !G.ended && !G.paused ? '' : 'none';
  if (G.started && !ctlOn && (S.clock ?? S.t ?? 0) >= CTL_T) Known.add('ctl:' + S.key);
  // уровень сам прячет строку, когда её место занято (пролог «Частиц»: шкала разогрева; автор 04.12, урок 190)
  put('controls', ctlOn && !(S.ctlOff && S.ctlOff()) ? ctlHtml : '', true);
  document.getElementById('laws').style.display = h.laws.length ? '' : 'none';
  document.getElementById('codex').style.top = h.laws.length ? '190px' : '12px';
  const key = G.stage.key;
  if (key !== lawsKey) { lawsKey = key; barsEl.innerHTML = h.laws.map(([n], i) => `<div>${n}</div><div class="bar"><i id="law${i}"></i></div>`).join(''); }
  const cxOn = G.stage.showCodex ? G.stage.showCodex() : true;
  Codex.render(cxOn); // null — кодекса пока нет (ничего не открыто)
  const upg = document.getElementById('upg');
  if (G.stage.renderUpg) G.stage.renderUpg(upg); else upg.style.display = 'none';
  touchBar();
  const shop = document.getElementById('shop');
  if (G.stage.renderShop) { G.stage.renderShop(shop); Shop.tick(shop); } else shop.style.display = 'none';
  shop.classList.toggle('busy', !!(G.stage.shopBusy && G.stage.shopBusy())); // игрок занят делом главы — лавка тускнеет (урок 193)
  if (shop.style.display !== 'none' && isTouch()) document.getElementById('controls').style.display = 'none'; // лавка внизу — подсказку управления не накладываем
  Uni.render(byId('uni')); // после лавки: встаёт над ней
  h.laws.forEach(([, w], i) => { const el = document.getElementById('law' + i); if (el) el.style.width = (clamp(w, 0, 1) * 100).toFixed(0) + '%'; });
}

// страховка: ошибка или NaN не должны вешать игру
let errShown = false;
function recover(err) {
  if (err && !Tel.seen.has('err:' + err.message)) { Tel.seen.add('err:' + err.message); Tel.ev('error', { m: String(err.message).slice(0, 200), at: (String(err.stack || '').match(/(\w+\.js)[^:]*:(\d+)/) || []).slice(1).join(':') }); }
  if (err && !errShown) { // первая ошибка — в консоль и на экран: игрок пришлёт скриншот
    errShown = true; console.error(err);
    const at = String(err.stack || '').split('\n').find(l => /\.js/.test(l)) || '';
    try { msg(`Ошибка: ${err.message} ${(at.match(/(\w+\.js)[^:]*:(\d+)/) || []).slice(1).join(':')}. Пришли скриншот этого экрана, и ошибку исправят`, 12); } catch (e) { /* без экрана */ }
  }
  if (!isFinite(P.x + P.y)) { P.x = P.y = 0; }
  if (!isFinite(P.vx + P.vy)) { P.vx = P.vy = 0; }
  if (!isFinite(cam.z) || cam.z <= 0) cam.z = 40;
  if (!isFinite(cam.x + cam.y)) { cam.x = P.x; cam.y = P.y; }
}

G.stage = STAGES[0]; G.stage.enter(null);
// шаг игры за кадр: ленты и стоп-кадр (время стоит), замедление после них, потом мир. Тесты шагают им же (харнесс: play)
/** @param {number} dt */
function tick(dt) {
  const hold = Lore.tick(dt) || Cine.tick(dt) || Spot.tick(dt); // лор (урок 205) и стоп-кадр со стрелкой — тоже время стоит
  if (hold) Spot.gap = 0; // пауза: следующий стоп-кадр — не раньше SPOT_GAP с игры после неё (урок 226)
  Note.tick(Lore.run ? 0 : dt);
  Talk.tick(G.paused || Lore.run ? 0 : dt); // реплики посреди экрана — по очереди; под стоп-кадром прячутся
  const slow = G.slowT > 0 && !G.paused && !hold ? (G.slowT -= dt, .3) : 1;
  try { if (!G.paused && !hold) update(dt * slow); else Sfx.hum(0); } catch (err) { recover(err); }
}
// счётчик кадров на экране (урок 314): ?fps=1 в адресе включает и запоминает, ?fps=0 выключает. Кадров в секунду, худший
// промежуток за секунду и работа игры за кадр (tick + render + hud): работа мала, а кадров мало — тормозит не игра, а браузер
// (режим энергосбережения iPhone держит 30)
const FPS_ON = (() => {
  const m = /[?&]fps=([01])(&|$)/.exec(location.search || '');
  try { if (m) { if (m[1] === '1') localStorage.setItem('proto.fps', '1'); else localStorage.removeItem('proto.fps'); } return localStorage.getItem('proto.fps') === '1'; } catch (e) { return !!m && m[1] === '1'; }
})();
const Fps = {
  el: /** @type {HTMLElement | null} */ (null), n: 0, t: 0, worst: 0, work: 0,
  /** @param {number} gap мс от прошлого кадра @param {number} work мс работы игры в этом кадре */
  add(gap, work) {
    if (!FPS_ON) return;
    this.n++; this.t += gap; this.work += work; if (gap > this.worst) this.worst = gap;
    if (this.t < 500) return;
    if (!this.el) { this.el = document.createElement('div'); this.el.id = 'fps'; this.el.setAttribute('aria-hidden', 'true'); document.body.appendChild(this.el); }
    this.el.textContent = `${Math.round(1000 * this.n / this.t)} fps · worst ${Math.round(this.worst)} ms · game ${(this.work / this.n).toFixed(1)} ms`;
    this.n = this.t = this.worst = this.work = 0;
  },
};
let last = performance.now();
function frame(now) {
  const gap = now - last, w0 = performance.now();
  const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); if (G.started && !G.paused && !G.ended) Tel.frame((now - last) / 1000); last = now;
  // ошибка в расчёте кадра не останавливает отрисовку — иначе игра выглядит зависшей
  // сцена открытия: время на миг замедляется (как в кино — «это с тем столкнулось, и появилось вот это»)
  // кадр-пауза важного знания: время стоит, кадр рисуется
  tick(dt);
  try {
    if (!isFinite(P.x + P.y + cam.z)) recover();
    render(); hud();
  } catch (err) { recover(err); }
  Fps.add(gap, performance.now() - w0);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
