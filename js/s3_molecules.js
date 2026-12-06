"use strict";
/* Уровень 6. Молекулы — первичный бульон.
   Физика:
   - Молекула — твёрдое тело (масса, момент инерции, вращение). Столкновения — импульсы.
   - Валентность: у атома свободные связи с фиксированной геометрией (C — 4 под 90°, N — 3 под 120°,
     O — 2 под 104,5°, H — 1). Связь возникает, если свободные связи двух атомов смотрят друг на друга
     и удар сильнее энергии активации; связь выделяет энергию (толчок соседям). Стерика: налезать нельзя.
   - Энергия активации — заметная доля рогатки: H–H слабее всего, связь с водородом сильнее, тяжёлое с тяжёлым
     (C–C, C–O, C–N) — сильнее всех; слабый бросок отскакивает. Геометрия: брошенное смотрит связью вперёд
     (доворачивает рука), но цель не доворачивается — бить надо в её свободную связь (конус у цели на прицеле).
     Водород — базовый материал: одиночный H клеится любой стороной (брошенный, цель, бросок Вселенной), сам доворачивается к связи;
     направлены только связи C, N, O, P, S (урок 117).
   - Кратные связи: удар сильнее барьера на EA_N[2] — двойная (O=O, C=O, C=C), на EA_N[3] — тройная (N≡N, C≡N, C≡C),
     если у обоих атомов столько свободных связей; лишние связи берутся соседние по углу (рисунок — параллельные линии).
     Рвётся кратная по одной: O=O → O–O. Так собираются O₂, N₂, CO₂, H₂CO, HCN, C₂H₄, C₂H₂ (раньше модель их не умела).
   - Очень сильный удар рвёт связь. Насыщенная молекула больше не растёт.
   Игра — по всему полю, своего атома нет. Рогатка: зажми атом или молекулу, оттяни, отпусти;
   взятое само поворачивается свободной связью по ходу броска; цель — как лежит (её вращение пунктир учитывает).
   Цель — открывать соединения (вода, аммиак, метан…), потом учить Вселенную их делать:
   исследование «Синтез H₂O» — Вселенная сама сводит подходящие куски воды, и т. д.
   Мир без края: атомы — твои с прошлого уровня, на своих местах. Масштаб тут в M_U раз крупнее — мир растягивается,
   а камера отъезжает ровно настолько же (rescale), так что на экране ничего не прыгает. Вселенная приносит атомы из-за края кадра. */
const CHEM = {
  H: { r: 5.4, c: [235, 235, 240], s: [0], m: 1 },
  He: { r: 6, c: [220, 255, 255], s: [], m: 4 },
  Li: { r: 10.5, c: [200, 120, 255], s: [0], m: 7 },
  Be: { r: 10, c: [190, 255, 120], s: [0, 180], m: 9 },
  B: { r: 10, c: [255, 180, 170], s: [0, 120, 240], m: 11 },
  C: { r: 10, c: [95, 95, 105], s: [0, 90, 180, 270], m: 12 },
  N: { r: 9.6, c: [80, 120, 255], s: [0, 120, 240], m: 14 },
  O: { r: 9.2, c: [240, 70, 60], s: [0, 104.5], m: 16 },
  F: { r: 9, c: [150, 240, 100], s: [0], m: 19 },
  Ne: { r: 9, c: [255, 150, 120], s: [], m: 20 },
  // фосфор — пять связей (в плоскости через 72°), сера — две, как кислород (угол H₂S 92°)
  P: { r: 11, c: [255, 160, 60], s: [0, 72, 144, 216, 288], m: 31 },
  S: { r: 10.6, c: [250, 230, 70], s: [0, 92], m: 32 },
};
// M_SURE — запас пунктира над барьером: цель за полёт дрожит (тепловое движение), и удар «впритык» приходит на 1–3 % слабее
const TOL = .42, M_VMAX = 70, BREAK_V = 52, M_MINE = 8, M_STERIC = .8, M_STERIC_H = .5, M_SURE = 1.5; // M_STERIC — насколько атомы могут сблизиться (доля суммы радиусов) // M_MINE — сколько секунд Вселенная не трогает то, что ты брал
// допуски связи при броске (рад): у брошенного — между его свободной связью и линией удара (пунктир сам доворачивает её вперёд,
// так что это «бить в лоб, а не вскользь»), у цели — её свободная связь должна смотреть на удар; без броска — TOL. У одиночного H угол не
// проверяется (freeH)
const TOL_HIT = .5, TOL_AIM = .7;
// энергия активации — скорость удара по линии центров: H–H 18, связь с водородом 22, тяжёлое с тяжёлым (C–C, C–O, C–N…) 27 —
// 26 %, 31 % и 39 % полной рогатки M_VMAX; Вселенная («Синтез») бросает со скоростью M_AUTO_V — выше любого барьера, ниже BREAK_V
const EA_HH = 18, EA_XH = 22, EA_XX = 27, M_AUTO_V = 38, M_HKEEP = 6, M_SNAP = 14;
// M_GIFT — сколько секунд Вселенная не берёт тяжёлый атом, который сама принесла (он — игроку); M_REACH — докуда она бросает
// кусок в кусок, M_REACH2 — докуда тянется достроить начатое (пара даёт соединение целиком)
const M_GIFT = 12, M_REACH = 70, M_REACH2 = 160;
const EA = (/** @type {string} */ x, /** @type {string} */ y) => x === 'H' && y === 'H' ? EA_HH : x === 'H' || y === 'H' ? EA_XH : EA_XX;
// кратная связь — удар сильнее барьера ещё на столько: двойная X–X от 39, тройная от 46 (Вселенная бьёт 38 — только одинарные,
// пока её не научили соединению с кратной связью: тогда ставит ту кратность, что нужна закону, lawN)
const EA_N = [0, 0, 12, 19], BOND_SYM = ['', '–', '=', '≡'];
/** кратность связи при ударе со скоростью vn (по линии центров): не больше свободных связей у обоих атомов @param {number} vn @param {number} ea @param {number} mx */
const bondN = (vn, ea, mx, k = 1) => mx >= 3 && vn >= ea + EA_N[3] * k ? 3 : mx >= 2 && vn >= ea + EA_N[2] * k ? 2 : 1; // k — «Тяжёлая рука»
// органика с каркасом — связь углерода с тяжёлым атомом (C–C, C–O, C–N): шаг задания
const ORGANIC = ['CH₃OH', 'C₂H₆', 'CH₃NH₂', 'C₂H₅OH', 'CH₃OCH₃', 'H₂CO', 'HCN', 'C₂H₄', 'C₂H₂', 'HCONH₂', 'NH₂CH₂COOH'];
// венец уровня — глицин, простейшая аминокислота (его нашли в комете); ступень к нему — формамид (C, N и O в одной молекуле)
const CROWN = 'NH₂CH₂COOH';
// Тяжёлые атомы (C, N, O) — итог «Атомов»: твои нейтральные приходят на свои места и дают фору. Вселенная своих тяжёлых
// в кадр не досыпает: её газ — водород, а недостающий C, N или O она приносит по одному из-за края, не раньше M_DRIP0 с
// от входа и не чаще раза в M_DRIP с (раньше приток держал C ≥ 2, N ≥ 2, O ≥ 3 всегда — и неважно было, что ты принёс).
// M_HEAVY — сколько свободных атомов в кадре считать «хватает»; M_START — стартовый набор, если уровень открыт с титула
// M_FRAME — одна рамка (отступ от кадра-эталона) для «чего не хватает» (needEl) и «что видит закон» (autoChem): needEl считал
// в +20, закон брал в −5 — тяжёлые висели в буфере между рамками, приток стоял, «Синтез HPO₃» не варил (REVIEW_NEON_6 «Молекулы» №3,
// урок 129). M_PULL — течение, что несёт принесённый тяжёлый в рамку, пока он за ней; M_GIFT_IN — столько он «в пути» (считается)
const M_FRAME = -5, M_PULL = 5, M_GIFT_IN = 8;
const M_HEAVY = /** @type {[string, number][]} */ ([['C', 2], ['N', 2], ['O', 3], ['P', 1], ['S', 1]]), M_DRIP0 = 6, M_DRIP = 4;
const M_START = /** @type {Record<string, number>} */ ({ C: 2, N: 2, O: 3, P: 1, S: 1 });
// фосфат и сера в бульоне (автор 30.11: «раз есть фосфаты, значит фосфор и серу где-то надо создать»): HPO₃ — фосфат
// для остовов РНК («Органика»: каждый ×CARRY_K, в кольце по три), H₂S — сера для будущих белков
const M_PHOS = 2, M_SULF = 1, PHOS = 'HPO₃', SULF = 'H₂S';
const M_U = 5, M_VIEW = 78, M_DENS = .0008, M_CAP = 40, M_COST = 20; // плотность газа: тяжёлые C, N, O должны быть видны среди водорода
// бульон — M_SOUP молекул с C, N или O; законы «Синтез» варят не больше M_SOUP_UNI из них, остальное — рогаткой
// (урок 33: закон не проходит уровень сам; раньше без единого касания бульон доходил до 10/10 за 105–136 с)
const M_SOUP = 10, M_SOUP_UNI = 6;
// Ценность бульона — очки уровня сверх вех: чем сложнее соединение, тем дороже — M_SV/2 × тяжёлых атомов × связей
// (кратность — по связи): CH₄ 60, CH₃OH 150, этанол 360, глицин 750, а газы в один-два броска — O₂ 60, N₂ 90, CO₂ 180.
// Было M_SV × (тяжёлые + связи тяжёлое–тяжёлое): N₂ 150, O₂ 120, CO₂ 210 — дороже органики и за бросок, и за редкий
// тяжёлый атом (REVIEW_NEON_4 «Молекулы» №3). Сваренное законом — так же (было вполовину: купить законы и выключить
// было выгоднее), с атомом твоей звезды — ×M_SV_STAR. Раньше очки уровня кончались на 2000 (вехи): переиграть было незачем.
const M_SV = 30, M_SV_STAR = 1.5;
// насыщенное не из каталога (пропан, H₂C=N–OH…) — тоже бульон, но вполовину и не дороже M_SV_UNK_MAX (дешевле этанола 360):
// длинная цепь не выгоднее глицина. Неустойчивое (кислород между двумя O или N: O–O–O, N–O–O) распадается через M_UNST с (урок 120)
const M_SV_UNK = .5, M_SV_UNK_MAX = 300, M_UNST = 2;
// Окно: облако, где варится бульон, сжимается — через M_LIFE с в нём зажигается звезда, и её ультрафиолет рвёт молекулы.
// Не успел сварить бульон — уровень кончается без бонуса (как звезда, догоревшая до цели); M_WARN — последние секунды красным.
// 5 минут: бот, который варит бульон, с пустым переносом проходит за 140–260 с (на бедном тяжёлыми сиде — 450–480)
// счётчик «Во Вселенной» (Counts): сколько готовых соединений каталога сейчас в мире — открытые, без H₂, не больше M_CNT строк
// (на узком экране M_CNT_N); столбик слева вверху, а если там карточка задания (узкий экран) — под ней (урок 122)
const M_CNT = 8, M_CNT_N = 5;
const M_LIFE = 360, M_WARN = 30; // 300 → 360: фосфат и сера (урок 93)
// испытания ★: бульон быстрее M_STAR_T с, M_STAR_HAND из 10 рогаткой, ценность M_STAR_V, M_STAR_OWN соединения с атомом твоей звезды
const M_STAR_T = 180, M_STAR_HAND = 7, M_STAR_V = 1600, M_STAR_OWN = 3; // ценность 900 → 1600: та же планка при новой цене (обычный бульон стал ×1,8)
// подвоз на проверках: «из глубины» (кольцо на месте), раз в MX_CD с, пока свободных атомов в кадре меньше MX_AMMO (водород — приток)
const MX_CD = 1.2, MX_AMMO = /** @type {Record<string, Record<string, number>>} */ ({ water: { O: 3 }, mult: { O: 2, N: 2 }, order: { C: 2, N: 1, O: 2 } });
// «Вода», проверка главы 1: MX_WAT_T с, счёт — вода, замкнутая рукой; ✦ = счёт × MX_WAT_PAY
const MX_WAT_T = 40, MX_WAT_PAY = 2;
// «Точный удар», проверка главы 2: MX_HIT_T с; меченых атомов (O «=», N «≡») в кадре до MX_HIT_MAX, новый раз в MX_HIT_CD с;
// связь рукой с меченым верной кратности — очко с комбо (следующее не позже MX_HIT_GAP с, +1 каждые MX_HIT_STEP подряд, до ×MX_HIT_MUL);
// не та кратность или отскок от меченого — комбо с начала; ✦ = счёт
const MX_HIT_T = 40, MX_HIT_MAX = 2, MX_HIT_CD = 3, MX_HIT_GAP = 6, MX_HIT_STEP = 2, MX_HIT_MUL = 4;
// «Заказ», проверка главы 3 (как «Заказ» «Адронов»): MX_ORD_T с, MX_ORD_N заказа сразу из MX_ORD (сперва открытое); замкнул рукой
// заказанное — очко за каждый тяжёлый атом в нём, на его место новый заказ; ✦ = счёт
const MX_ORD_T = 60, MX_ORD_N = 3, MX_ORD = ['H₂O', 'NH₃', 'CH₄', 'H₂O₂', 'O₂', 'N₂', 'CH₃OH', 'CO₂', 'H₂CO', 'HCN', 'CH₃NH₂', 'C₂H₆'];
Object.assign(EXAM_U, { 'm.water': 'молекул воды', 'm.mult': 'очков', 'm.order': 'очков' });
// Радикалы (REVIEW_LEVELS_4_8 М2; правило игры, но и в природе радикалы реактивны): незамкнутые обрывки Вселенной ·OH и ·CH₃ (MR_KIND)
// приходят из-за края с главы 2 раз в MR_T[0] с, с главы 3 раз в MR_T[1] с (живых не больше MR_MAX[0] / MR_MAX[1]); твою незамкнутую
// молекулу (два атома и больше) ближе MR_SEEK видят и тянутся к ней (ускорение MR_ACC, не быстрее MR_V), а коснувшись — липнут без
// барьера и угла, только туда, где выйдет не из каталога. Ответ: замкнуть своё быстрее, разорвать радикал удержанием, закрыть его рукой.
// На проверках и их отсчёте новых нет и старые не липнут
const MR_T = [26, 12], MR_MAX = [1, 3], MR_SEEK = 90, MR_ACC = 6, MR_V = 9, MR_KIND = ['OH', 'CH₃'];
// Магазин «одно из трёх» (REVIEW_LEVELS_4_8 М3, общий core.js Shop3): после глав 1 и 2, то есть в главах 2 и 3 раз в главу, цена
// M_SHOP[глава][0] ✦. «Пылинка-катализатор» — в кадре появляется пылинка (ушла за край кадра-эталона — плывёт к его середине со
// скоростью M_DUST_V); удар ближе M_DUST_R к ней — барьер ×M_DUST_K, кратные пороги считаются от него же. Физика: на пылинках
// межзвёздных облаков химия и правда идёт (там рождается H₂), а что барьер просто ниже — правило игры. «Тяжёлая рука» — пороги
// кратной связи EA_N ×M_HAND (двойную и тройную легче, одинарную бей мягче); «Сито» — недостающий тяжёлый атом приходит в M_SIEVE
// раза чаще (раз в M_DRIP / M_SIEVE с). В главе 3 первым идёт «Тихое облако» (радикалов там больше): пауза между ними ×M_RADK
const M_DUST_R = 24, M_DUST_K = .7, M_DUST_V = 12, M_HAND = .6, M_SIEVE = 2, M_RADK = 1.5;
const M_UP = /** @type {Record<string, Up3>} */ ({
  dust: { ic: '◍', name: 'Пылинка-катализатор', about: `у пылинки барьер ×${fmtPm(M_DUST_K)}: связь от удара слабее`, spot: 'с тобой плывёт пылинка. У неё атомы сцепляются от удара слабее:\nна пылинках облаков и правда идёт химия.\nА насколько слабее: это правило игры' }, // «Насколько слабее, правило игры» читалось коряво (проход v352, урок 223)
  hand: { ic: '≡', name: 'Тяжёлая рука', about: `двойная и тройная легче: пороги ×${fmtPm(M_HAND)}`, spot: 'двойная и тройная связь выходят от удара слабее.\nОдинарную теперь бей мягче. Это правило игры' },
  sieve: { ic: '⛶', name: 'Сито', about: `недостающие тяжёлые атомы приходят ×${fmtPm(M_SIEVE)} чаще`, spot: 'Вселенная приносит недостающие C, N, O, P, S чаще.\nЭто правило игры' },
  quiet: { ic: '☾', name: 'Тихое облако', about: `радикалы приходят реже: пауза ×${fmtPm(M_RADK)}`, spot: 'обрывки-радикалы приходят реже.\nЭто правило игры' },
});
const M_SHOP = /** @type {Record<number, [number, string[]]>} */ ({ 2: [15, ['dust', 'hand', 'sieve']], 3: [25, ['quiet', 'dust', 'hand', 'sieve']] });
const M_SH3 = /** @type {Shop3Spec} */ ({ ch: M_SHOP, up: M_UP, at: () => P, dy: 10, took: (S, k) => { if (k === 'dust') S.dust = { x: cam.x, y: cam.y, a: Math.random() * TAU }; } });
// Главы (автор 04.12: «Звезды, атомы, молекулы, органика и мир рнк заметно проседают по наполнению и разнообразию механик по
// сравнению с Частицы, Адроны, Ядра»; REVIEW_LEVELS_4_8 М1): глава — новая вещь, .5 — проверка главы тем же умением на счёт
// (поток core.js Exam: свободная игра, экран «Проверка» с рекордом LB по ключу exam, отсчёт, плашка, экран итога)
/** @type {Record<number, { n: string, line: string, k?: string, exam?: string }>} */
const M_CH = {
  1: { n: 'Связь', line: 'Атомы держатся вместе общей парой электронов. Брось атом в свободную связь другого: сильно и точно, слабый удар отскочит. Собери воду' },
  1.5: { n: 'Вода', line: `${MX_WAT_T} секунд в облаке много кислорода. Собирай воду H₂O рукой: каждая вода даёт очко`, k: 'water', exam: 'm.water' },
  2: { n: 'Кратные', line: 'Давай добавим кратные связи. Ударь сильнее, и связь выйдет двойной, как в кислороде O=O, или тройной, как в азоте N≡N. Засечки на дуге рогатки покажут, докуда тянуть' },
  2.5: { n: 'Точный удар', line: `${MX_HIT_T} секунд атомы с меткой ждут удара. Метка «=» просит двойную связь, «≡» тройную. Верная кратность даёт очко, подряд идёт комбо. Не та кратность или отскок: комбо с начала`, k: 'mult', exam: 'm.mult' },
  3: { n: 'Каркас', line: 'Давай добавим каркас: углерод держит другие тяжёлые атомы, так выходят метанол и этанол. Научи Вселенную варить открытое законами. И берегись радикалов: обрывки Вселенной липнут к недостроенному' },
  3.5: { n: 'Заказ', line: `${MX_ORD_T} секунд Вселенная заказывает соединения, по ${MX_ORD_N} заказа сразу. Собери заказанное рукой: очко за каждый тяжёлый атом в нём. На место выполненного придёт новый заказ`, k: 'order', exam: 'm.order' },
  4: { n: 'Бульон', line: 'Давай сварим первичный бульон: десять соединений, среди них фосфат HPO₃ и сероводород H₂S. Вершина бульона: глицин, первая аминокислота' },
};
const M_CHN = 4;
// соединения — {f: формула, n: название, c: состав, mb: кратная связь в ней (2 — двойная, 3 — тройная)}
const COMP = [
  { f: 'H₂', n: 'водород', c: { H: 2 } }, { f: 'H₂O', n: 'вода', c: { H: 2, O: 1 } }, { f: 'NH₃', n: 'аммиак', c: { N: 1, H: 3 } },
  { f: 'CH₄', n: 'метан', c: { C: 1, H: 4 } }, { f: 'H₂O₂', n: 'перекись водорода', c: { H: 2, O: 2 } }, { f: 'CH₃OH', n: 'метанол', c: { C: 1, H: 4, O: 1 } },
  { f: 'C₂H₆', n: 'этан', c: { C: 2, H: 6 } }, { f: 'CH₃NH₂', n: 'метиламин', c: { C: 1, N: 1, H: 5 } }, { f: 'N₂H₄', n: 'гидразин', c: { N: 2, H: 4 } },
  { f: 'NH₂OH', n: 'гидроксиламин', c: { N: 1, O: 1, H: 3 } }, { f: 'C₂H₅OH', n: 'этанол', c: { C: 2, H: 6, O: 1 }, cc: 1 },
  // изомеры C₂H₆O: этанол CH₃–CH₂–OH (углероды связаны между собой, cc: 1) и диметиловый эфир CH₃–O–CH₃ (оба углерода — на кислороде, cc: 0)
  { f: 'CH₃OCH₃', n: 'диметиловый эфир', c: { C: 2, H: 6, O: 1 }, cc: 0 },
  { f: 'O₂', n: 'кислород', c: { O: 2 }, mb: 2 }, { f: 'N₂', n: 'азот', c: { N: 2 }, mb: 3 }, { f: 'CO₂', n: 'углекислый газ', c: { C: 1, O: 2 }, mb: 2 },
  { f: 'H₂CO', n: 'формальдегид', c: { C: 1, H: 2, O: 1 }, mb: 2 }, { f: 'HCN', n: 'циановодород', c: { H: 1, C: 1, N: 1 }, mb: 3 },
  { f: 'C₂H₄', n: 'этилен', c: { C: 2, H: 4 }, mb: 2 }, { f: 'C₂H₂', n: 'ацетилен', c: { C: 2, H: 2 }, mb: 3 },
  // этап 3: формамид H–C(=O)–NH₂ и глицин NH₂–CH₂–C(=O)–OH (у составов есть и другие строения — их опознаёт каркас SK)
  { f: 'HCONH₂', n: 'формамид', c: { C: 1, H: 3, N: 1, O: 1 }, mb: 2 }, { f: 'NH₂CH₂COOH', n: 'глицин', c: { C: 2, H: 5, N: 1, O: 2 }, mb: 2 },
  // сера и фосфор: сероводород H–S–H и метафосфат O=P(=O)–OH
  { f: 'H₂S', n: 'сероводород', c: { H: 2, S: 1 } }, { f: 'HPO₃', n: 'метафосфорная кислота', c: { H: 1, P: 1, O: 3 }, mb: 2 },
  // кольца (урок 255): шесть углеродов, концы цепочки сцеплены; собираются только на экспериментальном столе «Молекул» (ring — сколько
  // атомов в кольце). Бензол — по Кекуле: двойные через одну; циклогексан — все одинарные
  { f: 'C₆H₆', n: 'бензол', c: { C: 6, H: 6 }, mb: 2, ring: 6 }, { f: 'C₆H₁₂', n: 'циклогексан', c: { C: 6, H: 12 }, ring: 6 },
];
// Строение соединений — каркас из тяжёлых атомов и связей между ними [i, j, кратность]; водород садится на свободные
// связи каркаса. По нему «Синтез» строит только то, что ведёт к цели: кусок должен быть частью готовой молекулы
// (иначе он лепил тупики вроде HNC для HCN или OH для формальдегида — и тратил редкие C, N, O). H₂ — без каркаса.
/** @type {Record<string, [string[], number[][]]>} */
const SK = {
  'H₂O': [['O'], []], 'NH₃': [['N'], []], 'CH₄': [['C'], []], 'H₂O₂': [['O', 'O'], [[0, 1, 1]]], 'CH₃OH': [['C', 'O'], [[0, 1, 1]]],
  'C₂H₆': [['C', 'C'], [[0, 1, 1]]], 'CH₃NH₂': [['C', 'N'], [[0, 1, 1]]], 'N₂H₄': [['N', 'N'], [[0, 1, 1]]], 'NH₂OH': [['N', 'O'], [[0, 1, 1]]],
  'C₂H₅OH': [['C', 'C', 'O'], [[0, 1, 1], [1, 2, 1]]], 'CH₃OCH₃': [['C', 'O', 'C'], [[0, 1, 1], [1, 2, 1]]],
  'O₂': [['O', 'O'], [[0, 1, 2]]], 'N₂': [['N', 'N'], [[0, 1, 3]]], 'CO₂': [['O', 'C', 'O'], [[0, 1, 2], [1, 2, 2]]], 'H₂CO': [['C', 'O'], [[0, 1, 2]]],
  'HCN': [['C', 'N'], [[0, 1, 3]]], 'C₂H₄': [['C', 'C'], [[0, 1, 2]]], 'C₂H₂': [['C', 'C'], [[0, 1, 3]]],
  'HCONH₂': [['C', 'O', 'N'], [[0, 1, 2], [0, 2, 1]]], 'NH₂CH₂COOH': [['N', 'C', 'C', 'O', 'O'], [[0, 1, 1], [1, 2, 1], [2, 3, 2], [2, 4, 1]]],
  'H₂S': [['S'], []], 'HPO₃': [['P', 'O', 'O', 'O'], [[0, 1, 2], [0, 2, 2], [0, 3, 1]]],
  'C₆H₆': [['C', 'C', 'C', 'C', 'C', 'C'], [[0, 1, 2], [1, 2, 1], [2, 3, 2], [3, 4, 1], [4, 5, 2], [5, 0, 1]]],
  'C₆H₁₂': [['C', 'C', 'C', 'C', 'C', 'C'], [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1], [5, 0, 1]]],
};
const VAL = /** @type {Record<string, number>} */ ({ H: 1, C: 4, N: 3, O: 2, P: 5, S: 2 });
// Кусок {el: [], b: [[i, j, кратность]]} — часть соединения f? Каркас куска ложится на каркас цели (те же элементы, те же
// связи той же кратности, без лишних связей внутри), водорода у каждого тяжёлого — не больше, чем у него в цели.
/** @param {string} f @param {{ el: string[], b: number[][] }} pc */
function partOf(f, pc) {
  const hv = pc.el.map((e, i) => e === 'H' ? -1 : i).filter(i => i >= 0);
  if (!hv.length) return f === 'H₂' ? pc.el.length <= 2 : pc.el.length === 1 && !!COMP.find(x => x.f === f && x.c.H); // один H — годится всюду, где есть H
  const sk = SK[f]; if (!sk) return false;
  const [els, sb] = sk, ord = (/** @type {number} */ i, /** @type {number} */ j) => { const e = sb.find(x => (x[0] === i && x[1] === j) || (x[0] === j && x[1] === i)); return e ? e[2] : 0; };
  const hGoal = els.map((e, i) => VAL[e] - sb.reduce((s, x) => s + (x[0] === i || x[1] === i ? x[2] : 0), 0));
  const hHave = hv.map(i => pc.b.filter(x => (x[0] === i && pc.el[x[1]] === 'H') || (x[1] === i && pc.el[x[0]] === 'H')).length);
  if (pc.b.some(x => pc.el[x[0]] === 'H' && pc.el[x[1]] === 'H')) return false;
  const hh = pc.b.filter(x => pc.el[x[0]] !== 'H' && pc.el[x[1]] !== 'H');
  const used = new Set(), map = /** @type {number[]} */ ([]);
  const ok = () => hv.every((i, k) => hHave[k] <= hGoal[map[k]]) &&
    hh.every(x => ord(map[hv.indexOf(x[0])], map[hv.indexOf(x[1])]) === x[2]) &&
    sb.filter(x => used.has(x[0]) && used.has(x[1])).length === hh.length; // каркас цели без лишних связей внутри куска (кольцо — целиком)
  const go = (/** @type {number} */ k) => {
    if (k === hv.length) return ok();
    for (let t = 0; t < els.length; t++) if (!used.has(t) && els[t] === pc.el[hv[k]]) { used.add(t); map[k] = t; if (go(k + 1)) return true; used.delete(t); }
    return false;
  };
  return go(0);
}
const ckey = c => Object.keys(c).filter(k => c[k]).sort().map(k => k + c[k]).join('');
// по составу — первое соединение (у изомеров — то, что раньше в каталоге); что именно собрано — Mols.ident (по связям)
const COMP_BY = Object.fromEntries(COMP.slice().reverse().map(x => [ckey(x.c), x]));
const fits = (c, t) => Object.keys(c).every(k => (t[k] || 0) >= c[k]);

// в соединении есть тяжёлый атом (C, N, O) — не голый водород: только такое идёт в бульон и первым в лавку
const heavy = (/** @type {{c: Record<string, number>}} */ cp) => Object.keys(cp.c).some(e => e !== 'H');
// Портрет бульона (SVG): молекулы — как в игре (шары, связи, кратные — параллельными линиями, искра — атом твоей звезды),
// самая ценная крупно в центре с названием, остальные — кольцом с формулой и ценностью. Пустой бульон — пусто.
// mini — для итогов уровня (панель 250 px): самая ценная, под ней остальные рядами по три
/** @param {{ f: string, n: string, v: number, star: boolean, unk?: boolean, g?: { a: [string, number, number, number][], b: number[][] } }[]} list @param {boolean} [mini] */
function soupSvg(list, mini) {
  const L = list.filter(x => x.g).slice().sort((a, b) => b.v - a.v).slice(0, 10); if (!L.length) return '';
  const W = 640, H = 360, cx = W / 2, cy = 172, f1 = (/** @type {number} */ x) => x.toFixed(1), out = /** @type {string[]} */ ([]);
  const hex = (/** @type {number[]} */ c) => '#' + c.map(x => Math.round(x).toString(16).padStart(2, '0')).join('');
  const mol = (/** @type {typeof L[number]} */ it, /** @type {number} */ x0, /** @type {number} */ y0, /** @type {number} */ R) => {
    const g = /** @type {{ a: [string, number, number, number][], b: number[][] }} */ (it.g), A = g.a, n = A.length;
    const mx = A.reduce((s, a) => s + a[1], 0) / n, my = A.reduce((s, a) => s + a[2], 0) / n;
    // главная ось — по горизонтали (как лежала в игре — неважно)
    let sxx = 0, syy = 0, sxy = 0; for (const a of A) { const dx = a[1] - mx, dy = a[2] - my; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; }
    const th = -.5 * Math.atan2(2 * sxy, sxx - syy), P = A.map(a => rot(a[1] - mx, a[2] - my, th));
    const ext = Math.max(...P.map((p, i) => Math.hypot(p[0], p[1]) + CHEM[A[i][0]].r * .62), 1), k = Math.min(R / ext, R / 16);
    const at = (/** @type {number} */ i) => [x0 + P[i][0] * k, y0 + P[i][1] * k];
    for (const [i, j, o] of g.b) {
      const [x1, y1] = at(i), [x2, y2] = at(j), dl = Math.hypot(x2 - x1, y2 - y1) || 1, gap = Math.max(2.2, 2.6 * k);
      for (let q = 0; q < o; q++) {
        const off = (q - (o - 1) / 2) * gap, ox = -(y2 - y1) / dl * off, oy = (x2 - x1) / dl * off;
        out.push(`<line x1="${f1(x1 + ox)}" y1="${f1(y1 + oy)}" x2="${f1(x2 + ox)}" y2="${f1(y2 + oy)}" stroke="${o > 1 ? '#bee6ff' : '#dce6f5'}" stroke-width="${f1(Math.max(1.2, 1.8 * k))}" stroke-opacity=".85"/>`);
      }
    }
    A.forEach((a, i) => {
      const [x, y] = at(i), r = CHEM[a[0]].r * .62 * k;
      out.push(`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${hex(CHEM[a[0]].c)}"/>`);
      if (a[0] !== 'H' && r > 6) out.push(`<text x="${f1(x)}" y="${f1(y + r * .36)}" font-size="${f1(r)}" fill="#fff" text-anchor="middle" font-weight="700">${a[0]}</text>`);
      if (a[3]) out.push(`<circle cx="${f1(x + r * .8)}" cy="${f1(y - r * .8)}" r="${f1(Math.max(4, r * .6))}" fill="#ffe26a" fill-opacity=".3"/><circle cx="${f1(x + r * .8)}" cy="${f1(y - r * .8)}" r="${f1(Math.max(1.8, r * .28))}" fill="#ffe7a0"/>`);
    });
  };
  const rest = L.slice(1), m = rest.length;
  if (mini) {
    const h = 118 + Math.ceil(m / 3) * 62; mol(L[0], 120, 44, 40);
    out.push(`<text x="120" y="102" font-size="14" fill="${L[0].star ? '#ffe08c' : '#fff'}" text-anchor="middle" font-weight="700">${L[0].f} · ${L[0].v}</text>`);
    rest.forEach((it, q) => { const x = 40 + 80 * (q % 3), y = 136 + 62 * Math.floor(q / 3); mol(it, x, y, 20);
      out.push(`<text x="${x}" y="${y + 34}" font-size="12" fill="${it.star ? '#ffe08c' : '#c9d3e6'}" text-anchor="middle">${it.f} · ${it.v}</text>`); });
    return `<svg viewBox="0 0 240 ${h}" role="img" aria-label="Портрет бульона: ${L.map(x => x.f).join(', ')}" font-family="system-ui,sans-serif">${out.join('')}</svg>`;
  }
  rest.forEach((it, q) => {
    const t = Math.PI / 2 + .5 + (q + .5) / m * (TAU - 1), x = cx + 245 * Math.cos(t), y = cy + 118 * Math.sin(t); // низ под подписью — пуст
    mol(it, x, y - 6, 30);
    out.push(`<text x="${f1(x)}" y="${f1(y + 34)}" font-size="12" fill="${it.star ? '#ffe08c' : '#c9d3e6'}" text-anchor="middle">${it.f} · ${it.v}</text>`);
  });
  const c0 = L[0]; mol(c0, cx, cy - 12, 70);
  out.push(`<text x="${cx}" y="${cy + 74}" font-size="16" fill="#fff" text-anchor="middle" font-weight="700">${c0.unk ? '' : c0.n + ' '}${c0.f} · ${c0.v}</text>`);
  if (c0.star) out.push(`<text x="${cx}" y="${cy + 92}" font-size="12" fill="#ffe08c" text-anchor="middle">из вещества твоих звёзд</text>`);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Портрет бульона: ${L.map(x => x.f).join(', ')}" font-family="system-ui,sans-serif">${out.join('')}</svg>`;
}
const Mols = {
  key: 'molecules', name: 'Молекулы', bg: [6, 24, 44], sling: true,
  // взятое поворачивают Q / E или Shift + колесо (на сенсоре оно поворачивается само по ходу броска)
  get controls() { return 'Зажать атом, оттянуть, отпустить · зажать на связи: разорвать' + (isTouch() ? '' : ' · Q / E или Shift + колесо: повернуть'); },
  gest() { return { obj: 'атом: оттянуть, отпустить в связь · связь: зажать, разорвать', empty: 'тянуть: карта' }; },

  enter(prev) {
    this.m = []; this.t = 0; this.clock = 0; this.hints = []; this.lowEMsgT = 0; this.floats = []; this.tk = {}; this.banner = -1.5;
    this.kn = 0; this.uni = []; this.uniOff = new Set(); this.spent = 0; this.found = []; this.res = new Set(); this.autoCd = 1; this.doneAt = null; this.cheated = false;
    this.st = { bonds: 0, broke: 0, auto: 0, hand: 0, soup: 0, soupU: 0, soupV: 0, soupStar: 0, triple: 0, tear: 0, cut: 0, decay: 0, rad: 0, radHit: 0, radCut: 0 }; this.tore = false;
    this.life = M_LIFE; this.crownAt = null; this.endWait = 0; this.art = null; this.failed = false; this.warned = false; this.ignite = -1; this.igAt = [0, 0]; this.soupList = [];
    // главы и проверки (core.js Exam): глава, ждёт ли новая глава ленты, когда была лента; отсчёт, идущая проверка, итоги;
    // заказы «Заказа», меченые атомы «Точного удара» есть; радикалы: до следующего
    this.chap = 0; this.chPend = false; this.chapAt = -99; this.praised = 0; this.exCh = 0; this.exT = 0; this.exRun = null; this.exRes = {}; this.exShow = null;
    this.ord = []; this.mkT = 0; this.mkOn = false; this.mkMissT = -9; this.radCd = MR_T[0] * .4;
    this.picks = new Set(); this.ups = new Set(); this.gone3 = null; this.dust = null; // магазин «одно из трёх» (core.js Shop3); пылинка-катализатор
    P.vx = P.vy = 0; if (!prev) P.x = P.y = 0;
    // brought — сколько твоих нейтральных C, N, O пришло из «Атомов» (null — уровень открыт с титула); dripT — до следующего тяжёлого от Вселенной
    this.brought = prev && prev.ions ? { C: 0, N: 0, O: 0, P: 0, S: 0 } : null; this.dripT = M_DRIP0; this.broughtShown = false; this.starN = 0;
    // атомы с прошлого уровня — на своих местах: мир растягивается в M_U раз, камера — во столько же отъезжает
    if (prev && prev.ions) {
      rescale(M_U, P.x, P.y, []);
      for (const io of prev.ions) {
        const el = atSym(io.Z); if (!CHEM[el] || !CHEM[el].s.length || io.dead || io.ne < io.Z) continue; // в химию идут только нейтральные атомы: голый ион — не реагент; благородный газ (He) — тоже нет
        const m = this.newMol(el, P.x + (io.x - P.x) * M_U, P.y + (io.y - P.y) * M_U);
        m.vx = io.vx * M_U; m.vy = io.vy * M_U; m.age = 1; m.src = io;
        // твоё — то, что одел на счёт (io.dn), и ядра своей звезды; остальное туманность одела сама; H — не «твой»: искра только у C, N, O,
        // а «свой» H притоку недоступен (REVIEW_FABLE_5, «Атомы» №7, «Молекулы» №6)
        m.mine = el !== 'H' && (!!io.dn || (io.mine && io.Z >= 6));
        // выкован в твоей звезде — золотая метка, в бульоне дороже. Только C, N, O: «Атомы» помечают своими все ядра со
        // «Звёзд», и H с такой искрой делал H₂O за 45 вместо 30 (REVIEW_NEON_4 «Молекулы» №2)
        if (io.mine && io.Z >= 6) { m.atoms[0].star = true; this.starN++; }
        if (this.brought && el in this.brought && m.mine) this.brought[el]++;
        // одетый своими руками — образец: таких атомов ×CARRY_K рядом (мир здесь в M_U раз крупнее: атом «Атомов» — горсть)
        if (m.mine) for (const [x, y] of carryAt(m.x, m.y, 30, CARRY_K.molecules - 1)) {
          const q = this.newMol(el, x, y); q.vx = m.vx + randn() * 3; q.vy = m.vy + randn() * 3; q.age = 1; q.mine = true;
          if (m.atoms[0].star) { q.atoms[0].star = true; this.starN++; }
          if (this.brought && el in this.brought) this.brought[el]++;
        }
      }
    }
    // с титула «Атомов» не было — стартовый набор, как средний их итог (иначе первые полминуты не из чего строить)
    const z1 = zoomFor(this), want = popWant(M_DENS, M_CAP, z1), put = (/** @type {string} */ el, /** @type {boolean} */ any) => {
      const at = beyondPos(z1, 12, any); if (!at) return;
      const mol = this.newMol(el, at[0], at[1]); mol.vx = randn() * 4; mol.vy = randn() * 4; mol.age = 1; return mol;
    };
    // стартовый набор — вместо твоих атомов из «Атомов», и он твой: иначе в первую секунду с титула (камера ещё близко)
    // «чужое вдали растворяется» съедало все C, N, O
    if (!this.brought) for (const el in M_START) for (let i = 0; i < M_START[el]; i++) { const m = put(el, true); if (m) m.mine = true; }
    // остальное — газ Вселенной за краем кадра (с нуля — и в кадре): водород; C, N, O — только твои (или стартовый набор)
    for (let k = 0; this.m.length < want && k < want * 3; k++) put(this.mixEl(), !prev);
    // мир — тор: водород по плотности M_DENS во всём торе, за кадром масштаба z1 (камера отъедет — не на глазах)
    const L = torL(this), [fw, fh] = halfView(z1);
    for (let n = torWant(M_DENS, L) - this.m.length; n > 0; n--) {
      let x = cam.x, y = cam.y; for (let k = 0; k < 24; k++) { x = cam.x + rnd(-L / 2, L / 2); y = cam.y + rnd(-L / 2, L / 2); if (Math.abs(x - cam.x) > fw + 12 || Math.abs(y - cam.y) > fh + 12) break; }
      const mol = this.newMol(this.mixEl(), x, y); mol.vx = randn() * 4; mol.vy = randn() * 4; mol.age = 1;
    }
    this.stars = pickStars(this.starPool());
    this.sl = new Sling(this);
  },
  float(x, y, txt, c = [140, 220, 255], sz = 13) { this.floats.push({ x, y, t: 0, txt, c, sz }); Fly.from(x, y, txt); },
  // ---------- рогатка ----------
  bodies() { return this.doneAt !== null ? [] : this.m.filter(m => !m.dead && m.age > .3); },
  grabR(b) { return b.R + 14 / cam.z; },
  full() { return slingFullPx() / cam.z; },
  vmax() { return M_VMAX; },
  hold(b) { b.held = true; b.vx = b.vy = 0; b.w = 0; b.mineT = this.t; b.manRot = false; },
  launch(b, vx, vy) { b.held = false; b.vx = vx; b.vy = vy; b.w = 0; b.thrown = 0; if (Math.hypot(vx, vy) > 1) b.hand = 3; }, // Q / E крутили взятое — летит без вращения, как пунктир («Молекулы» №9)
  damp() { return .22; },
  // зажать на связи (долгое нажатие, резинка не оттянута) — связь рвётся: та, к середине которой нажатие ближе,
  // чем к любому атому (иначе это просто взятая молекула, а не связь). Был двойной клик — разбор дизайна: свой глагол
  // на один уровень; теперь «зажать» везде значит «взять», а держать без броска — действие с тем, что держишь.
  /** @returns {{x: number, y: number, label: string, bi: number} | null} */
  lpAt(mol, x, y) {
    if (this.doneAt !== null || mol.dead || !mol.bonds.length) return null;
    let best = null, bd = Infinity;
    mol.bonds.forEach((b, bi) => { const p = mol.wp[b[0]], q = mol.wp[b[1]], d = Math.hypot((p[0] + q[0]) / 2 - x, (p[1] + q[1]) / 2 - y); if (d < bd) { bd = d; best = bi; } });
    const da = Math.min(...mol.wp.map(p => Math.hypot(p[0] - x, p[1] - y)));
    if (best === null || bd >= da) return null;
    const [i, j] = mol.bonds[best], p = mol.wp[i], q = mol.wp[j], n = this.order(mol, i, j);
    return { x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2, label: n > 1 ? `ослабить ${mol.atoms[i].el}${BOND_SYM[n]}${mol.atoms[j].el} → ${BOND_SYM[n - 1]}` : `разорвать ${mol.atoms[i].el}–${mol.atoms[j].el}`, bi: best };
  },
  lp(mol, x, y) {
    const t = this.lpAt(mol, x, y); if (!t) return false;
    const bi = t.bi, [i, j] = mol.bonds[bi], s = `${mol.atoms[i].el}${BOND_SYM[this.order(mol, i, j)]}${mol.atoms[j].el}`, rad = mol.rad ? mol.radK : '';
    const mx = (mol.wp[i][0] + mol.wp[j][0]) / 2, my = (mol.wp[i][1] + mol.wp[j][1]) / 2;
    const other = this.splitBond(mol, bi);
    mol.mineT = this.t; if (other) other.mineT = this.t;
    this.st.tear++; this.tore = true; Tips.did('mols:tear');
    fxRing(mx, my, 1.5, [255, 170, 120], 9, .45);
    Sfx.play('snap');
    this.float(mx, my, rad ? `✂ радикал ·${rad} разорван` : `✂ ${s}`, [255, 170, 120], 14);
    if (rad) this.st.radCut++;
    return true;
  },
  // взятое поворачивается свободной связью по ходу броска
  orient(b, dx, dy, only = -1) {
    const th = Math.atan2(dy, dx); let best = null, bd = Infinity;
    b.atoms.forEach((a, i) => a.b.forEach((x, k) => { if (x < 0 && (only < 0 || i === only)) { const d = Math.abs(angDiff(th, this.slotAng(b, i, k))); if (d < bd) { bd = d; best = [i, k]; } } }));
    if (!best) return;
    b.a += angDiff(th, this.slotAng(b, best[0], best[1]));
    b.wp = b.atoms.map((_, i) => this.wpos(b, i));
  },
  // Полёт брошенного: первый касающийся атом — и что выйдет. Цель за время полёта сдвигается и поворачивается
  // (тепловое вращение, затухает) — пунктир считает её там и так, как она будет; допуски — те же, что при ударе.
  // cone — свободная связь цели, ближайшая к удару: [x, y, угол, попал ли в допуск, радиус атома]; need — скорость броска для барьера
  predict(b, vx, vy) {
    if (!b.manRot) this.orient(b, vx, vy); // сам повернул Q / E или колесом — не перебиваем
    const pts = [[b.x, b.y]], dt = 1 / 60, k = Math.exp(-this.damp(b) * dt), v0 = Math.hypot(vx, vy);
    let x = b.x, y = b.y, ux = vx, uy = vy;
    // тор — сотни молекул: в расчёт только те, до кого бросок за 4 с долетит, с их дрейфом (REVIEW_FABLE_5, «Молекулы» №1)
    const reach = v0 * (1 - Math.exp(-this.damp(b) * 4)) / this.damp(b);
    const cand = this.m.filter(T => T !== b && !T.dead && Math.hypot(T.x - b.x, T.y - b.y) < reach + Math.hypot(T.vx, T.vy) * 4 + T.R + b.R + 1);
    for (let n = 0; n < 240; n++) {
      x += ux * dt; y += uy * dt; ux *= k; uy *= k;
      if (n % 4 === 3) pts.push([x, y]);
      const ox = x - b.x, oy = y - b.y, t = (n + 1) * dt;
      for (const T of cand) {
        const [Tx, Ty, Ta, Tvx, Tvy] = this.ahead(T, t);
        if (Math.hypot(Tx - x, Ty - y) > T.R + b.R) continue;
        for (let ia = 0; ia < b.atoms.length; ia++) for (let ib = 0; ib < T.atoms.length; ib++) {
          const at = T.atoms[ib], [rx, ry] = rot(at.lx, at.ly, Ta);
          const pa = [b.wp[ia][0] + ox, b.wp[ia][1] + oy], pb = [Tx + rx, Ty + ry], ra = CHEM[b.atoms[ia].el].r, rb = CHEM[at.el].r;
          const dx = pb[0] - pa[0], dy = pb[1] - pa[1], d = Math.hypot(dx, dy);
          if (d >= ra + rb) continue;
          pts.push([x, y]);
          const th = Math.atan2(dy, dx), vn = ((ux - Tvx) * dx + (uy - Tvy) * dy) / (d || 1), da = Ta - T.a;
          const sa = this.slotNear(b, ia, th, TOL_HIT), sb = this.slotNear(T, ib, th + Math.PI, TOL_AIM, da);
          const hit = [pa[0] + dx * ra / (ra + rb), pa[1] + dy * ra / (ra + rb)], ea = EA(b.atoms[ia].el, at.el) * this.eaK(hit[0], hit[1]), kN = this.nK();
          let label, c;
          const free = this.freeSlots(T) && this.freeSlots(b), mx = Math.min(this.freeAt(b, ia), this.freeAt(T, ib), 3);
          // хватит ли места: та же посадка, что у удара, — в том положении, где оба будут в миг касания
          const room = !(free && sa >= 0 && sb >= 0) || !!this.place(b, { x: b.x + ox, y: b.y + oy, a: b.a }, ia, sa, T, { x: Tx, y: Ty, a: Ta }, ib, sb);
          if (free && sa >= 0 && sb >= 0 && vn >= ea + M_SURE && room) {
            const n = bondN(vn - M_SURE, ea, mx, kN), bs = `${b.atoms[ia].el}${BOND_SYM[n]}${at.el}`;
            label = n === 3 ? `тройная связь ${bs}` : n === 2 ? `двойная связь ${bs}` : `связь ${bs}`; c = n > 1 ? [130, 220, 255] : [120, 240, 160];
          }
          else if (vn > BREAK_V && (b.bonds.length || T.bonds.length)) { label = 'порвёт связь'; c = [255, 90, 80]; }
          else if (!free) { label = 'насыщена, отскочит'; c = [170, 175, 195]; }
          else if (sb < 0) { label = 'мимо свободной связи цели'; c = [200, 205, 225]; }
          else if (sa < 0) { label = 'вскользь: бить в лоб'; c = [200, 205, 225]; }
          else if (!room) { label = 'тесно: целься в другую связь'; c = [255, 200, 110]; }
          else if (vn >= ea) { label = 'на грани барьера: может отскочить'; c = [255, 200, 110]; }
          else { label = 'слабо: оттяни сильнее'; c = [255, 200, 110]; }
          const near = this.slotNear(T, ib, th + Math.PI, 9, da), cone = near >= 0 && free ? [pb[0], pb[1], this.freeH(T, ib) ? th + Math.PI : this.slotAng(T, ib, near) + da, sa >= 0 && sb >= 0 && room, rb] : null; // вскользь — конус не зелёный (урок 141)
          const sc = vn > .1 ? v0 / vn : Infinity, needN = free && sa >= 0 && sb >= 0 && room ? [2, 3].filter(n => n <= mx).map(n => (ea + EA_N[n] * kN + M_SURE) * sc) : [];
          return { pts, x: hit[0], y: hit[1], label, c, hit: true, cone, need: (ea + M_SURE) * sc, needN };
        }
      }
    }
    return { pts, x, y, label: '', c: [200, 205, 225] };
  },
  // где тело будет через t с: [x, y, угол, vx, vy] — без броска скорость и вращение затухают (.3/с), брошенное летит с damp()
  ahead(T, t) {
    if (T.held) return [T.x, T.y, T.a, 0, 0];
    const fly = (T.thrown ?? 9) < 3, r = fly ? this.damp(T) : .3, e = Math.exp(-r * t), f = (1 - e) / r;
    return [T.x + T.vx * f, T.y + T.vy * f, T.a + T.w * (fly ? t : f), T.vx * e, T.vy * e];
  },
  slotNear(mol, i, th, tol, da = 0) {
    if (this.freeH(mol, i)) return 0;
    const a = mol.atoms[i]; let best = -1, bd = tol;
    for (let k = 0; k < a.b.length; k++) if (a.b[k] < 0) { const d = Math.abs(angDiff(this.slotAng(mol, i, k) + da, th)); if (d < bd) { bd = d; best = k; } }
    return best;
  },
  newMol(el, x, y) {
    const d = CHEM[el];
    const mol = { atoms: [{ el, lx: 0, ly: 0, base: Math.random() * TAU, b: d.s.map(() => -1) }], bonds: [], x, y, a: 0, vx: 0, vy: 0, w: randn() * .5, m: 1, I: 1, R: d.r, age: 0, dead: false, wp: null, hand: 0, auto: 0, mine: false, src: null };
    this.recompute(mol); this.m.push(mol); return mol;
  },
  // какого тяжёлого не хватает: чего из нужного (M_HEAVY) свободного в кадре меньше всего по доле; всего хватает — null.
  // По доле, а не по порядку: иначе C, N, O всегда шли первыми
  needEl() {
    // по кадру-эталону (отдалился — приток тот же), в рамке закона; принесённый в пути — уже в счёте (иначе за ним звали следующий)
    const one = (/** @type {string} */ el) => this.m.filter(m => !m.dead && m.atoms.length === 1 && m.atoms[0].el === el && (inRef(m.x, m.y, M_FRAME) || (m.gift != null && this.t - m.gift < M_GIFT_IN))).length;
    let best = null, bq = 1;
    for (const [el, n] of M_HEAVY) { const q = one(el) / n; if (q < bq) { bq = q; best = el; } }
    return best;
  },
  // газ Вселенной — водород (C, N, O в нём — следы; их приносит только редкий приток, needEl)
  mixEl() { return 'H'; },
  // Вселенная вокруг — тор: не хватает в кадре — далёкий водород течёт к краю и внутрь; тяжёлого не хватает — один атом
  // раз в M_DRIP с (часы идут, только пока не хватает: израсходовал своё — следующий придёт не сразу). Ничего не
  // растворяется: ушёл кругом — вернулся к своему
  tide(dt) {
    this.m = this.m.filter(m => !m.dead);
    if (this.doneAt !== null) return;
    // z — чей край: тяжёлый — у края кадра-эталона (needEl и «Синтез» считают по нему; от края экрана на ×0,55 он падал
    // за эталон, needEl его не видел и звал следующего — в кадре копилось 8–10 тяжёлых, REVIEW_NEON_4 «Молекулы» №4)
    const rim = (/** @type {string} */ el, /** @type {number} */ z = cam.z) => { const r = rimPos(14, z), mol = this.newMol(el, r.x, r.y), sp = rnd(4, 8);
      mol.vx = r.nx * sp + randn() * 3; mol.vy = r.ny * sp + randn() * 3; mol.age = 0; };
    const need = this.needEl();
    const gap = M_DRIP / (this.ups.has('sieve') ? M_SIEVE : 1); // «Сито» — чаще
    if (!need) this.dripT = Math.max(this.dripT, gap);
    else if ((this.dripT -= dt) <= 0) { rim(need, refZ()); this.m[this.m.length - 1].gift = this.t; this.dripT = gap; }
    // по одиночным атомам кадра-эталона: готовые молекулы приток не глушат, зум — только для глаз («Молекулы» №6)
    const have = this.m.filter(m => m.atoms.length === 1 && inRef(m.x, m.y, 10)).length;
    if (have < popWant(M_DENS, M_CAP, refZ()) && Math.random() < dt * 3) {
      const mol = torFeed(this.m, m => m.atoms.length === 1 && m.atoms[0].el === this.mixEl() && !m.held && !(m.hand > 0) && !(m.auto > 0) && !(m.src && G.prev), 14, rnd(4, 8), refZ());
      if (mol) { mol.vx += randn() * 3; mol.vy += randn() * 3; mol.age = 0; mol.wp = mol.atoms.map((_, i) => this.wpos(mol, i)); }
    }
  },
  // тор: молекулы (с точками атомов wp) и надписи — в образ у камеры
  /** @param {number} L */
  wrap(L) { torWrap(this.m, L, (m, dx, dy) => torTrail(m.wp, dx, dy)); torWrap(this.floats, L); },
  recompute(mol) {
    let M = 0, cx = 0, cy = 0;
    for (const a of mol.atoms) { const mm = CHEM[a.el].m; M += mm; cx += a.lx * mm; cy += a.ly * mm; }
    cx /= M; cy /= M;
    for (const a of mol.atoms) { a.lx -= cx; a.ly -= cy; }
    const [ox, oy] = rot(cx, cy, mol.a); mol.x += ox; mol.y += oy;
    let I = 0, R = 0;
    for (const a of mol.atoms) { const mm = CHEM[a.el].m, r = CHEM[a.el].r; I += mm * (a.lx * a.lx + a.ly * a.ly) + .5 * mm * r * r; R = Math.max(R, Math.hypot(a.lx, a.ly) + r); }
    mol.m = M; mol.I = I; mol.R = R;
    mol.wp = mol.atoms.map((_, i) => this.wpos(mol, i));
  },
  wpos(mol, i) { const a = mol.atoms[i], [x, y] = rot(a.lx, a.ly, mol.a); return [mol.x + x, mol.y + y]; },
  // одиночный водород клеится любой стороной (автор 02.12, урок 117): у него одна связь, и угол её не проверяется — ни у брошенного,
  // ни у цели; при связи он сам доворачивается к партнёру (merge). Свободная связь у H бывает только у одиночного атома
  freeH(mol, i) { return mol.atoms.length === 1 && mol.atoms[i].el === 'H' && mol.atoms[i].b[0] < 0; },
  slotAng(mol, i, k) { const a = mol.atoms[i]; return mol.a + a.base + CHEM[a.el].s[k] * DEG; },
  freeSlots(mol) { let n = 0; for (const a of mol.atoms) for (const b of a.b) if (b < 0) n++; return n; },
  freeAt(mol, i) { return mol.atoms[i].b.filter(x => x < 0).length; },
  /** кратность связи между атомами i и j @param {any} mol @param {number} i @param {number} j */
  order(mol, i, j) { return mol.bonds.filter(b => (b[0] === i && b[1] === j) || (b[0] === j && b[1] === i)).length; },
  /** молекула как кусок для partOf: элементы и связи с кратностью @returns {{ el: string[], b: number[][] }} */
  piece(mol) {
    const b = /** @type {number[][]} */ ([]);
    for (const [i, j] of mol.bonds) { const e = b.find(x => (x[0] === i && x[1] === j) || (x[0] === j && x[1] === i)); if (e) e[2]++; else b.push([i, j, 1]); }
    return { el: mol.atoms.map((/** @type {any} */ a) => a.el), b };
  },
  // Связь A[i]–B[j] под цель f: кратность, с которой выходит снова часть цели (C=O под CO₂, C–N под формамид), — не больше
  // свободных связей, H — одинарная; 0 — такой связи в цели нет. Раньше кратность бралась по каталогу (mb), а закон — первый
  // по порядку: включённый «Синтез CH₃OH» перехватывал бросок под CO₂ и ставил C–O (REVIEW_NEON_4 «Молекулы» №1)
  bondFor(f, A, i, B, j) {
    const pa = this.piece(A), pb = this.piece(B); return partOf(f, pa) && partOf(f, pb) ? this.bondIn(f, pa, pb, A, i, B, j) : 0;
  },
  /** то же по готовым кускам (оба — части цели) @param {string} f @param {any} pa @param {any} pb @param {any} A @param {number} i @param {any} B @param {number} j */
  bondIn(f, pa, pb, A, i, B, j) {
    if (this.freeAt(A, i) < 1 || this.freeAt(B, j) < 1) return 0;
    const off = pa.el.length, el = [...pa.el, ...pb.el], b0 = [...pa.b, ...pb.b.map((/** @type {number[]} */ x) => [x[0] + off, x[1] + off, x[2]])];
    for (let n = this.lawN(3, A, i, B, j); n >= 1; n--) if (partOf(f, { el, b: [...b0, [i, j + off, n]] })) return n;
    return 0;
  },
  // пара атомов [i, j], связь которых даёт часть цели f (их и сводит бросок «Синтеза»), или null. Раньше требовалось, чтобы
  // годилась любая пара свободных атомов, — и обрывки C–O (эфир), H₂C–O (этанол) не годились ни с чем: вечный тупик (там же)
  pairFor(f, A, B) {
    const pa = this.piece(A), pb = this.piece(B); if (!partOf(f, pa) || !partOf(f, pb)) return null;
    let best = null, bn = 0;
    for (let i = 0; i < A.atoms.length; i++) for (let j = 0; j < B.atoms.length; j++) { const n = this.bondIn(f, pa, pb, A, i, B, j); if (n > bn) { bn = n; best = [i, j]; } }
    return best;
  },
  /** @param {string} f @param {any} A @param {any} B @param {number[]} at удар — этой парой атомов */
  joinsTo(f, A, B, at) { return this.bondFor(f, A, at[0], B, at[1]) > 0; },
  // наибольшая кратность связи, которую может поставить бросок Вселенной: mb, сколько есть свободных, H — одинарная
  /** @param {number} mb @param {any} A @param {number} i @param {any} B @param {number} j */
  lawN(mb, A, i, B, j) { return Math.min(this.freeAt(A, i), this.freeAt(B, j), 3, A.atoms[i].el === 'H' || B.atoms[j].el === 'H' ? 1 : mb); },
  counts(mol) { const c = {}; for (const a of mol.atoms) c[a.el] = (c[a.el] || 0) + 1; return c; },
  // какое соединение каталога собрано: по составу и по каркасу SK (C₂H₆O: углероды связаны — этанол, оба на кислороде — эфир;
  // CH₃NO — формамид, только если C=O и C–N, а не H₂C=N–OH). Тот же состав, другое строение — не из каталога
  ident(mol) {
    const k = ckey(this.counts(mol)), pc = this.piece(mol);
    return COMP.find(x => ckey(x.c) === k && (!SK[x.f] || partOf(x.f, pc))) || null;
  },
  // соединение каталога у молекулы — с кешем до перемены состава или связей (draw спрашивает каждый кадр)
  /** @param {any} mol */
  known(mol) { const k = mol.atoms.length * 1000 + mol.bonds.length; if (mol.idK !== k) { mol.idK = k; mol.idC = this.ident(mol); } return mol.idC; },
  // подпись над насыщенной: как в каталоге, шаге и всплывающих (HPO₃), а не по Хиллу (HO₃P — игрок думал, фосфат не опознан)
  /** @param {any} mol */
  tag(mol) { const c = this.known(mol); return c ? c.f : this.formula(mol); },
  formula(mol) { // порядок Хилла: C, H, затем по алфавиту
    const c = this.counts(mol), keys = Object.keys(c).sort((a, b) => {
      const o = k => k === 'C' ? 0 : k === 'H' && c.C ? 1 : 2; return o(a) - o(b) || a.localeCompare(b);
    });
    return keys.map(k => k + (c[k] > 1 ? sub(c[k]) : '')).join('');
  },
  bestSlot(mol, i, th, tol = TOL) {
    if (this.freeH(mol, i)) return 0;
    const a = mol.atoms[i]; let best = -1, bd = tol;
    for (let k = 0; k < a.b.length; k++) if (a.b[k] < 0) { const d = Math.abs(angDiff(this.slotAng(mol, i, k), th)); if (d < bd) { bd = d; best = k; } }
    return best;
  },
  // связь возникла: насыщенная молекула из каталога — открытие
  afterMerge(host, src, x, y) {
    host.hand = 0; host.auto = 0;
    if (src === 'hand') {
      host.mine = true; host.mineT = this.t; this.st.bonds++;
      // очков за связь нет (раньше +40 за каждую — с бесконечным притоком H это печатало очки): очки — за вехи (шаги, ★, уровень)
      if (host.atoms.some((/** @type {any} */ a) => a.el === 'P' || a.el === 'S')) { this.spot(host, 'Фосфор и сера', 'фосфор держит пять связей, сера две. Собери HPO₃ и H₂S: без них бульон не засчитают'); }
      if (this.st.bonds === 1) this.spot(host, 'Связь', 'два атома держат общую пару электронов. Связей у H одна, у O две, у N три, у C четыре. Заполни все, и выйдет молекула');
    }
    // неустойчивое (O–O–O, N–O–O…) — через M_UNST с распадётся на атомы (decay), в бульон и каталог не идёт
    if (this.unstable(host)) { if (host.unst == null) { host.unst = this.t + M_UNST; this.spot(host, 'Неустойчивое', 'кислород, зажатый между двумя O или N, не держится: через пару секунд молекула развалится. А H–O–O–H цела'); } return; }
    if (this.freeSlots(host)) return;
    // насыщенное не из каталога (пропан, CH₂(OH)₂, H₂C=N–OH…) — настоящее вещество: в бульон, как и каталожное, но вполовину
    // (soupVal) и без открытия — ни названия, ни ✦, ни Кодекса, ни «Синтеза». Раньше — серая формула «· не из бульона», тупик
    const known = this.ident(host), unk = !known, cp = known || { f: this.formula(host), n: this.formula(host), c: this.counts(host), unk: true };
    // испорчено радикалом: не из каталога, а в нём атомы радикала (ra) — в бульон не идёт, пока не оторвёшь радикал (М2)
    if (unk && host.atoms.some((/** @type {any} */ a) => a.ra)) { if (src) this.float(x, y - 10, `${cp.f} · испорчено радикалом: в бульон не пойдёт`, [205, 160, 255], 13); return; }
    if (unk && src === 'hand') this.spot(host, 'Не из каталога', 'такой молекулы нет в кодексе, ✦ за неё не дадут. Но если в ней есть не только водород, в бульон она пойдёт за полцены'); // понятие — стоп-кадр (REVIEW_NEON_6 «Молекулы» №10, урок 127)
    if (!unk && src === 'hand' && this.exRun) this.exGot(cp, x, y); // проверка «Вода» или «Заказ»: замкнул рукой
    if (unk) { /* ни ✦ Вселенной, ни счёта собранного */ } else if (src === 'auto') { this.st.auto++; Uni.pay(this, this.res.has(cp.f) && !Uni.off(this, cp.f) ? cp.f : [...this.res].find(k => !Uni.off(this, k)) || cp.f, 2); } else if (src === 'hand') this.st.hand++;
    // Вселенная учится — бульон варит она и ты вместе, но её доля — не больше M_SOUP_UNI: последнее — рогаткой;
    // H₂ в бульон не в счёт (иначе финал проходился штамповкой H + H)
    // на проверке главы бульон стоит: десять вод «Воды» заняли бы его дешёвым, и за хорошую проверку пришлось бы платить ценностью бульона
    let sv = 0; const ex = !!this.exRun;
    // в бульон — чья молекула: рукой хотя бы половина связей; начатое тобой и достроенное законом сверх его доли — твоё
    const hb = host.hb || 0; let own = !src ? src : hb * 2 >= hb + (host.ab || 0) ? 'hand' : 'auto';
    if (own === 'auto' && hb > 0 && this.st.soupU >= M_SOUP_UNI) own = 'hand';
    if (!ex && heavy(cp) && this.st.soup < M_SOUP && (own === 'hand' || this.st.soupU < M_SOUP_UNI)) this.spot(host, 'Первичный бульон', `сюда идут все молекулы, кроме H₂. Чем больше атомов и связей, тем ценнее. Нужно ${M_SOUP}, законы сварят до ${M_SOUP_UNI}`);
    // фосфат и сера нужны шагу и остовам «Органики» — в бульон всегда, сверх M_SOUP и доли Вселенной: иначе бульон, набравший
    // 10 до фосфата, запирал фосфат (автор: «HPO3 я создал, но не засчитывается»; урок 121). Сверх — только
    // до нормы шага (2 и 1): иначе бульон рос за 10 фосфатом и остовы «Органики» были без потолка (урок 125)
    const must = (cp.f === PHOS && this.inSoup(PHOS) < M_PHOS) || (cp.f === SULF && this.inSoup(SULF) < M_SULF);
    if (ex && !must) { /* бульон стоит, кроме фосфата и серы: их ждёт шаг */ } else if (heavy(cp) && own === 'auto' && (must || (this.st.soupU < M_SOUP_UNI && this.st.soup < M_SOUP))) {
      this.st.soupU++; sv = this.toSoup(host, cp, 'auto');
      if (this.st.soupU === M_SOUP_UNI) tipMsg('mols:soupU', `Законы сварили ${M_SOUP_UNI} из ${M_SOUP}: остальное рогаткой`);
    } else if (heavy(cp) && own === 'hand' && (must || this.st.soup < M_SOUP)) sv = this.toSoup(host, cp, 'hand'); // рукой — в бульон с первой молекулы, и до закона (ответ автора, REVIEW_FABLE_5 §5 в. 6)
    if (unk) { if (src === 'hand' || sv) this.float(x, y - 10, sv ? `${cp.f} · бульон +${sv}` : cp.f, [175, 185, 205], 12); return; }
    Codex.note('m:' + cp.f);
    if (!this.found.includes(cp.f)) {
      this.found.push(cp.f); this.kn += 15; Sfx.play('fresh');
      this.float(x, y - 14, `НОВОЕ: ${cp.f} · ${cp.n} +15 ✦`, [255, 215, 110], 16);
      fxRing(x, y, 6, GOLD, 40, .9);
      if (cp.f === CROWN) this.crown(host, x, y);
    } else this.float(x, y - 10, sv ? `${cp.f} · бульон +${sv}${host.soupStar ? ' · твоя звезда' : ''}` : cp.f, src === 'auto' ? [150, 205, 255] : [140, 235, 170], 13);
  },
  // венец: первая аминокислота — сцена с замедлением, большая вспышка, звук открытия дважды
  /** @param {any} host @param {number} x @param {number} y */
  crown(host, x, y) {
    this.crownAt = this.clock; Sfx.play('upgrade');
    fxRing(x, y, 10, GOLD, 90, 1.6); fxFlash(x, y, 30, [255, 240, 190], .8);
    const own = host.atoms.some((/** @type {any} */ a) => a.star);
    showScene(`<div class="ck">Венец уровня</div><div class="cn">NH₂–CH₂–COOH · глицин</div>` +
      `<div class="cp">Десять атомов держатся вместе: сложнее молекулы в твоём облаке нет.</div>` +
      (own ? '<div class="cg">из вещества твоих звёзд</div>' : ''), 6, SCENE_SLOW);
  },
  // ценность соединения в бульоне: тяжёлые атомы × связи (bonds — по одной на кратность); с атомом твоей звезды — дороже.
  // src — кто сварил: законом — так же, как рогаткой
  /** @param {any} mol @param {'hand' | 'auto'} src */
  /** @param {any} mol @param {'hand' | 'auto'} src @param {boolean} [unk] не из каталога — вполовину, не дороже M_SV_UNK_MAX */
  soupVal(mol, src, unk = false) { // eslint-disable-line no-unused-vars
    const hv = mol.atoms.filter((/** @type {any} */ a) => a.el !== 'H').length;
    const star = mol.atoms.some((/** @type {any} */ a) => a.star);
    const v = M_SV / 2 * hv * mol.bonds.length * (star ? M_SV_STAR : 1);
    return Math.round(unk ? Math.min(M_SV_UNK_MAX, v * M_SV_UNK) : v);
  },
  // неустойчивое: кислород, связанный с двумя разными O или N (O–O–O, N–O–O, N–O–N). Перекись H–O–O–H, гидроксиламин,
  // гидразин N–N и перекись C–O–O–C держатся
  /** @param {any} mol */
  unstable(mol) { return mol.atoms.some((/** @type {any} */ a) => a.el === 'O' && new Set(a.b.filter((/** @type {number} */ x) => x >= 0 && (mol.atoms[x].el === 'O' || mol.atoms[x].el === 'N'))).size >= 2); },
  // распад неустойчивого: атомы разлетаются свободными (искра звезды остаётся при атоме), «неустойчиво» над местом
  /** @param {any} mol */
  decay(mol) {
    if (!this.unstable(mol)) { mol.unst = null; return; } // успел разорвать лишнее — держится
    mol.dead = true; this.st.decay++;
    mol.atoms.forEach((/** @type {any} */ a, /** @type {number} */ i) => {
      const p = mol.wp[i], n = this.newMol(a.el, p[0], p[1]), dx = p[0] - mol.x, dy = p[1] - mol.y, d = Math.hypot(dx, dy) || 1;
      n.atoms[0].star = a.star; n.age = 1; n.vx = mol.vx + dx / d * 8; n.vy = mol.vy + dy / d * 8; n.mine = mol.mine; if (mol.mineT != null) n.mineT = mol.mineT;
    });
    fxFlash(mol.x, mol.y, 10, [255, 170, 120], .6); fxRing(mol.x, mol.y, 4, [255, 170, 120], 26, .6); Sfx.play('snap');
    this.float(mol.x, mol.y - 10, `${this.formula(mol)} · неустойчиво`, [255, 170, 120], 14);
  },
  // соединение — в бульон: счёт, ценность, строка списка (для конца — что сварено из твоих звёзд)
  /** @param {any} host @param {any} cp @param {'hand' | 'auto'} src */
  toSoup(host, cp, src) {
    const v = this.soupVal(host, src, !!cp.unk), star = host.atoms.some((/** @type {any} */ a) => a.star);
    this.st.soup++; this.st.soupV += v; if (star) this.st.soupStar++;
    // снимок строения — для портрета бульона в конце (молекулу потом могут разобрать или унести за край)
    const g = { a: host.atoms.map((/** @type {any} */ a) => [a.el, a.lx, a.ly, a.star ? 1 : 0]), b: this.piece(host).b };
    const it = { f: cp.f, n: cp.n, v, src, star, g, unk: !!cp.unk };
    host.soup = src; host.soupV = v; host.soupStar = star; host.soupIt = it; this.soupList.push(it);
    return v;
  },

  // ---------- реакции ----------
  // Посадка связи: гость (лёгкий кусок) встаёт свободной связью навстречу свободной связи хозяина. pA, pB — положение
  // и угол кусков {x, y, a} (сейчас — сами молекулы; у пунктира — где они будут в миг удара). Стерика: новые атомы не
  // налезают на старые — тогда null (удар отскакивает). Одна проверка и для удара, и для пунктира: что обещано, то и выйдет.
  // Не влез — гость пробует сесть перевёрнутым (mir: отражён поперёк своей связи — в объёме это кусок, подлетевший другой
  // стороной, или поворот вокруг новой связи): иначе глицин в каждой десятой сборке упирался водородом азота в чужой атом
  place(A, pA, ia, sa, B, pB, ib, sb) {
    const swap = B.m > A.m, host = swap ? B : A, ph0 = swap ? pB : pA, ih = swap ? ib : ia, sh = swap ? sb : sa;
    const gu = swap ? A : B, pg0 = swap ? pA : pB, ig = swap ? ia : ib, sg = swap ? sa : sb;
    const at = (/** @type {any} */ m, /** @type {any} */ p, /** @type {number} */ i) => { const [x, y] = rot(m.atoms[i].lx, m.atoms[i].ly, p.a); return [p.x + x, p.y + y]; };
    const sl = (/** @type {any} */ m, /** @type {any} */ p, /** @type {number} */ i, /** @type {number} */ k) => p.a + m.atoms[i].base + CHEM[m.atoms[i].el].s[k] * DEG;
    const L = (CHEM[host.atoms[ih].el].r + CHEM[gu.atoms[ig].el].r) * .78;
    const ph = at(host, ph0, ih), th = sl(host, ph0, ih, sh);
    const tx = ph[0] + Math.cos(th) * L, ty = ph[1] + Math.sin(th) * L;
    const phi = sl(gu, pg0, ig, sg), dA = angDiff(th + Math.PI, phi), pg = at(gu, pg0, ig), ux = Math.cos(phi), uy = Math.sin(phi);
    const fit = (/** @type {boolean} */ mir) => {
      const np = gu.atoms.map((/** @type {any} */ _, /** @type {number} */ k) => {
        const p = at(gu, pg0, k); let vx = p[0] - pg[0], vy = p[1] - pg[1];
        if (mir) { const d = vx * ux + vy * uy; vx = 2 * d * ux - vx; vy = 2 * d * uy - vy; } // отражение поперёк связи гостя
        const r = rot(vx, vy, dA); return [tx + r[0], ty + r[1]];
      });
      for (let k = 0; k < np.length; k++) for (let h = 0; h < host.atoms.length; h++) {
        // водород теснее: он мал и на деле торчит из плоскости (O–H, N–H вращаются) — H–H не тесно вовсе, H к тяжёлому — до M_STERIC_H;
        // иначе в плоском кресте NH₂–CH₂ не садился на –C(=O)OH (H азота упирался в O), и глицин было не собрать
        const hk = +(gu.atoms[k].el === 'H') + +(host.atoms[h].el === 'H');
        if ((k === ig && h === ih) || hk === 2) continue;
        const p2 = at(host, ph0, h);
        if (Math.hypot(np[k][0] - p2[0], np[k][1] - p2[1]) < (hk ? M_STERIC_H : M_STERIC) * (CHEM[gu.atoms[k].el].r + CHEM[host.atoms[h].el].r)) return null;
      }
      return np;
    };
    let mir = false, np = fit(false); if (!np) { mir = true; np = fit(true); } if (!np) return null;
    return { host, ih, sh, gu, ig, sg, tx, ty, dA, np, mir, phi };
  },
  merge(A, ia, sa, B, ib, sb, src, n = 1) {
    for (const [X, ix, Y, iy] of /** @type {[any, number, any, number][]} */ ([[A, ia, B, ib], [B, ib, A, ia]])) if (this.freeH(X, ix)) { // H — связью к партнёру
      const p = X.wp[ix], q = Y.wp[iy]; X.a = Math.atan2(q[1] - p[1], q[0] - p[0]) - X.atoms[ix].base; X.wp = X.atoms.map((/** @type {any} */ _, /** @type {number} */ k) => this.wpos(X, k));
    }
    const pl = this.place(A, A, ia, sa, B, B, ib, sb); if (!pl) return false;
    const { host, ih, sh, gu, ig, tx, ty, dA, np, mir, phi } = pl;
    const off = host.atoms.length, M = host.m + gu.m;
    const vx = (host.vx * host.m + gu.vx * gu.m) / M, vy = (host.vy * host.m + gu.vy * gu.m) / M, Lw = host.I * host.w + gu.I * gu.w;
    // перевёрнутый гость: связи атома идут в обратном порядке (у всех элементов углы связей симметричны: s[n−1−j] = s[n−1] − s[j]),
    // а нулевая связь — там, куда смотрела последняя
    const ms = (/** @type {number} */ k, /** @type {number} */ si) => mir ? CHEM[gu.atoms[k].el].s.length - 1 - si : si;
    gu.atoms.forEach((at, k) => {
      const [lx, ly] = rot(np[k][0] - host.x, np[k][1] - host.y, -host.a), S = CHEM[at.el].s, last = (S[S.length - 1] || 0) * DEG;
      const base = mir ? 2 * phi - gu.a - at.base - last + dA - host.a : gu.a + at.base + dA - host.a;
      const b = mir ? at.b.map((/** @type {number} */ _, /** @type {number} */ j) => at.b[S.length - 1 - j]) : at.b;
      host.atoms.push({ el: at.el, lx, ly, base, b: b.map((/** @type {number} */ x) => x < 0 ? -1 : x + off), star: at.star, ra: at.ra });
    });
    for (const bd of gu.bonds) host.bonds.push([bd[0] + off, bd[1] + off, ms(bd[0], bd[2]), ms(bd[1], bd[3])]);
    const sg = ms(ig, pl.sg);
    host.bonds.push([ih, off + ig, sh, sg]);
    host.atoms[ih].b[sh] = off + ig; host.atoms[off + ig].b[sg] = ih;
    // кратная связь: ещё n − 1 пар свободных связей — у каждого атома соседняя по углу к первой
    const near = (/** @type {any} */ at, /** @type {number} */ s0) => { const S = CHEM[at.el].s; let best = -1, bd = Infinity;
      at.b.forEach((x, k) => { if (x < 0) { const d = Math.abs(angDiff(S[k] * DEG, S[s0] * DEG)); if (d < bd) { bd = d; best = k; } } }); return best; };
    for (let k = 1; k < n; k++) {
      const s1 = near(host.atoms[ih], sh), s2 = near(host.atoms[off + ig], sg); if (s1 < 0 || s2 < 0) break;
      host.bonds.push([ih, off + ig, s1, s2]); host.atoms[ih].b[s1] = off + ig; host.atoms[off + ig].b[s2] = ih;
    }
    this.recompute(host);
    host.vx = vx; host.vy = vy; host.w = Lw / host.I;
    // защита «8 с после игрока» — и склеенному: хозяином становится тяжёлый кусок, и твой бросок H в старый C давал CH без
    // защиты — «Синтез CH₄» уводил его через 1,5 с (REVIEW_NEON_4 «Молекулы» №5)
    const mt = Math.max(host.mineT ?? -99, gu.mineT ?? -99); if (mt > -99) host.mineT = mt;
    gu.dead = true; gu.into = host; // стоп-кадр о прилипшем — на том, к чему прилип (урок 127)
    host.mk = 0; host.rad = false; host.radT = null; // метка «Точного удара» отработала; радикал, к которому прилипли (или он прилип), — уже не радикал
    fxFlash(tx, ty, 8, [255, 255, 220], .5); fxRing(tx, ty, 4, [200, 240, 255], 22, .6);
    // экзотермика: выделившаяся энергия толкает соседей
    for (const o of this.m) {
      if (o === host || o.dead) continue;
      const dx = o.x - tx, dy = o.y - ty, d = Math.hypot(dx, dy);
      if (d < 45 && d > 0) { o.vx += dx / d * 6 * (1 - d / 45); o.vy += dy / d * 6 * (1 - d / 45); }
    }
    // чьи связи: рукой или законом (бульон — по доле, а не по последнему броску; REVIEW_FABLE_5, «Молекулы» №2)
    host.hb = (host.hb || 0) + (gu.hb || 0) + (src === 'hand' ? 1 : 0); host.ab = (host.ab || 0) + (gu.ab || 0) + (src === 'hand' ? 0 : 1);
    this.afterMerge(host, src, tx, ty);
    return true;
  },
  splitBond(mol, bi) {
    // кратная связь — несколько записей пары; геометрия стоит на той, чьи слоты смотрят на соседа. Ослабить — снять боковую:
    // освобождается боковой слот, и хвост виден сбоку (раньше снималась первая — прямая, и свободная связь пряталась в линии
    // оставшейся; урок 118)
    { const [i0, j0] = mol.bonds[bi], th = Math.atan2(mol.wp[j0][1] - mol.wp[i0][1], mol.wp[j0][0] - mol.wp[i0][0]); let bd = -1;
      mol.bonds.forEach((b, k) => { if (!((b[0] === i0 && b[1] === j0) || (b[0] === j0 && b[1] === i0))) return;
        const t = b[0] === i0 ? th : th + Math.PI, d = Math.abs(angDiff(this.slotAng(mol, b[0], b[2]), t)) + Math.abs(angDiff(this.slotAng(mol, b[1], b[3]), t + Math.PI));
        if (d > bd) { bd = d; bi = k; } }); }
    const [i, j, si, sj] = mol.bonds[bi];
    mol.rad = false; mol.radT = null; // разорванный радикал — просто атомы (и кусок)
    if (mol.mine) this.st.cut++; // твоё разорвано — связь снова не оплачивается
    if (mol.soup) { // разобрал сваренное — в бульоне его больше нет (и его ценности)
      if (mol.soup === 'auto') this.st.soupU = Math.max(0, this.st.soupU - 1);
      this.st.soup = Math.max(0, this.st.soup - 1); this.st.soupV -= mol.soupV || 0; if (mol.soupStar) this.st.soupStar--;
      this.soupList = this.soupList.filter((/** @type {any} */ x) => x !== mol.soupIt); mol.soup = false; mol.soupV = 0; mol.soupStar = false; mol.soupIt = null;
    }
    mol.bonds.splice(bi, 1); mol.atoms[i].b[si] = -1; mol.atoms[j].b[sj] = -1;
    const comp = new Set([i]), st = [i];
    while (st.length) { const u = st.pop(); for (const v of mol.atoms[u].b) if (v >= 0 && !comp.has(v)) { comp.add(v); st.push(v); } }
    const mid = [(mol.wp[i][0] + mol.wp[j][0]) / 2, (mol.wp[i][1] + mol.wp[j][1]) / 2];
    fxFlash(mid[0], mid[1], 7, [255, 170, 120], .5);
    if (comp.has(j)) { this.recompute(mol); return null; } // был цикл — молекула цела
    const keep = comp.size * 2 >= mol.atoms.length ? comp : null;
    const inKeep = k => keep ? keep.has(k) : !comp.has(k);
    const idxK = [], idxO = [];
    mol.atoms.forEach((_, k) => (inKeep(k) ? idxK : idxO).push(k));
    const mK = new Map(idxK.map((o, n) => [o, n])), mO = new Map(idxO.map((o, n) => [o, n]));
    const remap = (a, mp) => ({ ...a, b: a.b.map(x => x < 0 ? -1 : mp.get(x)) });
    const other = { atoms: idxO.map(o => remap(mol.atoms[o], mO)), bonds: mol.bonds.filter(b => mO.has(b[0])).map(b => [mO.get(b[0]), mO.get(b[1]), b[2], b[3]]),
      x: mol.x, y: mol.y, a: mol.a, vx: mol.vx, vy: mol.vy, w: mol.w, m: 1, I: 1, R: 1, age: 1, dead: false, wp: null, hand: 0, auto: 0, mine: mol.mine, src: null };
    mol.atoms = idxK.map(o => remap(mol.atoms[o], mK));
    mol.bonds = mol.bonds.filter(b => mK.has(b[0])).map(b => [mK.get(b[0]), mK.get(b[1]), b[2], b[3]]);
    // счёт связей рукой и законом делится по доле: оторвал H законной и бросил обратно — молекула всё ещё законная
    const hb = mol.hb || 0, all = hb + (mol.ab || 0), sh = all ? hb / all : 0;
    for (const q of [mol, other]) { q.hb = Math.round(q.bonds.length * sh); q.ab = q.bonds.length - q.hb; }
    this.recompute(mol); this.recompute(other);
    const dx = other.x - mol.x, dy = other.y - mol.y, d = Math.hypot(dx, dy) || 1;
    other.vx += dx / d * 6; other.vy += dy / d * 6; mol.vx -= dx / d * 6 * other.m / mol.m; mol.vy -= dy / d * 6 * other.m / mol.m;
    this.m.push(other);
    return other;
  },
  breakAt(mol, i) {
    const bi = mol.bonds.findIndex(b => b[0] === i || b[1] === i);
    if (bi < 0) return false;
    this.splitBond(mol, bi); return true;
  },
  contact(A, ia, B, ib) {
    // бросок Вселенной — в свой атом (aimAt): задел по пути соседний, а нужный — рядом, — касание засчитывается нужному. Свободная
    // связь в глубине молекулы бывает закрыта своими же атомами: у эфира последнюю связь углерода заслоняют водороды соседней
    // группы, и бросок H отскакивал всегда (REVIEW_NEON_4 «Молекулы» №1)
    for (const [X, ix, Y, iy] of /** @type {[any, number, any, number][]} */ ([[A, ia, B, ib], [B, ib, A, ia]])) {
      const m = X.auto > 0 && X.aimAt; if (!m || m.o !== Y || (m.i === ix && m.j === iy)) continue;
      const px = X.wp[m.i], py = Y.wp[m.j];
      if (Math.hypot(px[0] - py[0], px[1] - py[1]) < CHEM[X.atoms[m.i].el].r + CHEM[Y.atoms[m.j].el].r + M_SNAP) return X === A ? this.contact(A, m.i, B, m.j) : this.contact(A, m.j, B, m.i);
    }
    const pa = A.wp[ia], pb = B.wp[ib], ra = CHEM[A.atoms[ia].el].r, rb = CHEM[B.atoms[ib].el].r;
    let nx = pb[0] - pa[0], ny = pb[1] - pa[1]; const d = Math.hypot(nx, ny) || 1e-6; nx /= d; ny /= d;
    const cx = pa[0] + nx * ra, cy = pa[1] + ny * ra;
    const rAx = cx - A.x, rAy = cy - A.y, rBx = cx - B.x, rBy = cy - B.y;
    const vAx = A.vx - A.w * rAy, vAy = A.vy + A.w * rAx, vBx = B.vx - B.w * rBy, vBy = B.vy + B.w * rBx;
    const vn = (vBx - vAx) * nx + (vBy - vAy) * ny;
    if (vn < 0) {
      const imp = -vn, th = Math.atan2(ny, nx);
      // брошенный смотрит связью вперёд — бить в лоб (TOL_HIT); цель не доворачивается — удар в её свободную связь (TOL_AIM); как у пунктира
      const tA = A.hand > 0 || A.auto > 0, tB = B.hand > 0 || B.auto > 0, any = tA || tB;
      const sa = this.bestSlot(A, ia, th, tA ? TOL_HIT : any ? TOL_AIM : TOL), sb = this.bestSlot(B, ib, th + Math.PI, tB ? TOL_HIT : any ? TOL_AIM : TOL);
      if (sa >= 0 && sb >= 0) {
        const src = A.hand > 0 || B.hand > 0 ? 'hand' : A.auto > 0 || B.auto > 0 ? 'auto' : null;
        // сами по себе (без броска) связи не возникают — иначе тепловая толчея лепит огромные цепи и съедает весь углерод
        const ea = EA(A.atoms[ia].el, B.atoms[ib].el) * this.eaK(cx, cy);
        const mx = Math.min(this.freeAt(A, ia), this.freeAt(B, ib), 3);
        // бросок Вселенной связывает, только если выходит часть того, что она варит (задела по пути третий кусок — отскок)
        // кратность — та, что нужна закону (сильный удар не делает из C=C тупиковую C≡C)
        // сначала — закон, ради которого бросали (law у броска), потом любой включённый, с которым выходит часть цели
        const on = (/** @type {string} */ f) => this.res.has(f) && !Uni.off(this, f) && this.joinsTo(f, A, B, [ia, ib]);
        const want = (A.auto > 0 && A.law) || (B.auto > 0 && B.law);
        const law = src === 'auto' ? (want && on(want) ? COMP.find(x => x.f === want) : COMP.find(x => on(x.f))) : null;
        if (src && imp >= ea && (src !== 'auto' || law)) { const n = law ? this.bondFor(law.f, A, ia, B, ib) : Math.min(mx, bondN(imp, ea, mx, this.nK())), mks = src === 'hand' ? [A.mk, B.mk].filter(Boolean) : [];
          if (this.merge(A, ia, sa, B, ib, sb, src, n)) { const o = A.dead ? B : A; if (src === 'hand') { Sfx.play('bond', n); if (n === 3) this.st.triple++; if (n > 1) this.spot(o, 'Кратная связь', 'ударь сильнее, и связь выйдет двойной, а то и тройной. Тяни до засечек'); if (mks.length) this.exMark(mks, n, o); } return true; } }
        else if (src === 'hand' && this.lowEMsgT <= 0) { this.lowEMsgT = 5; this.spot(A, 'Энергия активации', 'слабый удар атомы не сцепит, они отскочат. Оттяни до засечки, она позеленеет'); }
      }
      if (imp > BREAK_V && (A.bonds.length || B.bonds.length)) {
        const victim = A.bonds.length && (!B.bonds.length || Math.random() < .5) ? [A, ia] : [B, ib];
        if (this.breakAt(victim[0], victim[1])) { Sfx.play('snap'); return true; }
      }
      if ((A.hand > 0 || B.hand > 0) && (A.mk || B.mk)) this.exMarkMiss(A.mk ? A : B); // «Точный удар»: отскок от меченого — комбо с начала
      if (A.hand > 0 || B.hand > 0) Sfx.play('bounce', Math.min(1, imp / M_VMAX)); // твой бросок отскочил
      const rnA = rAx * ny - rAy * nx, rnB = rBx * ny - rBy * nx;
      const jn = -(1 + .5) * vn / (1 / A.m + 1 / B.m + rnA * rnA / A.I + rnB * rnB / B.I);
      A.vx -= jn * nx / A.m; A.vy -= jn * ny / A.m; A.w -= jn * rnA / A.I;
      B.vx += jn * nx / B.m; B.vy += jn * ny / B.m; B.w += jn * rnB / B.I;
    }
    const ov = ra + rb - d;
    if (ov > 0) {
      const tm = A.m + B.m;
      A.x -= nx * ov * B.m / tm; A.y -= ny * ov * B.m / tm; B.x += nx * ov * A.m / tm; B.y += ny * ov * A.m / tm;
      A.wp = A.atoms.map((_, i) => this.wpos(A, i)); B.wp = B.atoms.map((_, i) => this.wpos(B, i));
    }
    return false;
  },
  collide() {
    const ms = this.m;
    for (let i = 0; i < ms.length; i++) {
      for (let j = i + 1; j < ms.length; j++) {
        const A = ms[i], B = ms[j];
        if (A.dead || B.dead) continue;
        const dx = B.x - A.x, dy = B.y - A.y, rr = A.R + B.R;
        if (dx * dx + dy * dy > rr * rr) continue;
        outer: for (let ia = 0; ia < A.atoms.length; ia++) for (let ib = 0; ib < B.atoms.length; ib++) {
          const pa = A.wp[ia], pb = B.wp[ib], s = CHEM[A.atoms[ia].el].r + CHEM[B.atoms[ib].el].r;
          const ex = pb[0] - pa[0], ey = pb[1] - pa[1];
          if (ex * ex + ey * ey >= s * s) continue;
          if (this.contact(A, ia, B, ib)) break outer;
        }
      }
    }
    this.m = this.m.filter(m => !m.dead);
  },
  // «магнетизм» свободных связей — только у бросков Вселенной (её «Синтез» доворачивает почти совпавшие валентности);
  // у твоего броска — лишь пунктир-подсказка: геометрию решает прицел, а не притяжение
  magnet(dt) {
    this.hints = [];
    for (const pm of this.m) {
      if (pm.dead || pm.held || !(pm.hand > 0 || pm.auto > 0)) continue;
      for (const o of this.m) {
        if (o === pm || o.dead || o.held) continue;
        if (Math.hypot(o.x - pm.x, o.y - pm.y) > pm.R + o.R + 25) continue;
        // для пары атомов — только ближайшая по углу свободная связь каждого: если тянуть все, у углерода (4 связи под 90°)
        // соседние тянут в разные стороны и атом встаёт повёрнутым на 30–45° — удар Вселенной в углерод отскакивал
        const nearest = (/** @type {any} */ mol, /** @type {number} */ i, /** @type {number} */ phi) => { if (this.freeH(mol, i)) return 0; let best = null, bd = Infinity;
          mol.atoms[i].b.forEach((x, k) => { if (x < 0) { const d = angDiff(this.slotAng(mol, i, k), phi); if (Math.abs(d) < Math.abs(bd)) { bd = d; best = k; } } }); return best === null ? null : bd; };
        for (let i = 0; i < pm.atoms.length; i++) {
          if (!pm.atoms[i].b.some(x => x < 0)) continue;
          const pa = pm.wp[i], ra = CHEM[pm.atoms[i].el].r;
          for (let j = 0; j < o.atoms.length; j++) {
            if (!o.atoms[j].b.some(x => x < 0)) continue;
            const pb = o.wp[j], rb = CHEM[o.atoms[j].el].r, dx = pb[0] - pa[0], dy = pb[1] - pa[1], d = Math.hypot(dx, dy);
            if (d > (ra + rb) * 2.2) continue;
            const phi = Math.atan2(dy, dx), dA = nearest(pm, i, phi), dB = nearest(o, j, phi + Math.PI);
            if (dA === null || dB === null || Math.abs(dA) > 1 || Math.abs(dB) > 1.6) continue;
            const th = phi + dA;
            if (!(pm.hand > 0)) { o.a -= dB * 3 * dt; pm.a -= dA * 2 * dt; }
            else this.hints.push([pa[0] + Math.cos(th) * ra * 1.05, pa[1] + Math.sin(th) * ra * 1.05, pb[0], pb[1], Math.abs(dA) < TOL_HIT && Math.abs(dB) < TOL_AIM]);
          }
        }
      }
    }
  },

  // ---------- Вселенная сама сводит куски открытого («Синтез …») ----------
  autoChem(dt) {
    const goals = COMP.filter(x => this.res.has(x.f) && !Uni.off(this, x.f)); // выключенный «Синтез» Вселенная не варит
    if (!goals.length || (this.autoCd -= dt) > 0) return;
    this.autoCd = 2.4; // не чаще — у игрока есть время собрать своё
    const f = this.m.filter(m => !m.dead && !m.held && m.age > 1 && !(m.hand > 0) && !(m.auto > 0) && !(this.t - (m.mineT ?? -99) < M_MINE) && this.freeSlots(m) && inRef(m.x, m.y, M_FRAME));
    // последний водород — игроку: свободных атомов H в кадре не больше M_HKEEP — Вселенная их не берёт (иначе «Синтез H₂» съедал весь
    // водород, и недостроенные каркасы оставались голыми)
    const isH = (/** @type {any} */ m) => m.atoms.length === 1 && m.atoms[0].el === 'H', hLow = this.m.filter(m => !m.dead && isH(m) && inRef(m.x, m.y, 10)).length <= M_HKEEP;
    // и только что принесённый C, N или O — первые M_GIFT с тоже игроку: тяжёлых теперь мало (приток редкий), и «Синтез CH₄» иначе
    // съедал каждый пришедший углерод раньше, чем до него дотянется рогатка (органику с каркасом было не собрать)
    const keep = (/** @type {any} */ m) => (hLow && isH(m)) || (m.gift != null && this.t - m.gift < M_GIFT);
    let best = null, bs = -Infinity;
    for (const g of goals) for (let i = 0; i < f.length; i++) {
      const ca = this.counts(f[i]); if (!fits(ca, g.c) || keep(f[i])) continue;
      for (let j = i + 1; j < f.length; j++) {
        if (keep(f[j])) continue;
        const cb = this.counts(f[j]), sum = { ...ca }; for (const k in cb) sum[k] = (sum[k] || 0) + cb[k];
        if (!fits(sum, g.c)) continue;
        // оба куска — части цели, и связь между ними — снова часть цели: ни тупиковых обрывков (HNC, OH под формальдегид,
        // CH₃–CH под этилен), ни H₂ под «воду»
        const at = this.pairFor(g.f, f[i], f[j]); if (!at) continue;
        // достроить начатое (пара даёт цель целиком) Вселенная тянется и дальше: экзотермика связи отталкивает соседей,
        // и последний кусок (второй O к C=O) часто отлетал за M_REACH — CO₂ так и оставался недостроенным
        const d = Math.hypot(f[i].x - f[j].x, f[i].y - f[j].y), whole = ckey(sum) === ckey(g.c); if (d > (whole ? M_REACH2 : M_REACH)) continue;
        const sc = f[i].atoms.length + f[j].atoms.length + (whole ? 4 : 0) - d / 20 + Math.random();
        if (sc > bs) { bs = sc; best = [f[i], f[j], d, g.f, at]; }
      }
    }
    if (!best) return;
    let [A, B, d, law, at] = best; if (A.m > B.m) { [A, B] = [B, A]; at = [at[1], at[0]]; }
    const dx = B.x - A.x, dy = B.y - A.y, dmp = this.damp(); d = d || 1;
    if (d > M_REACH) { // далеко — сначала подвести лёгкий кусок поближе (без связи: бросок тихий), бросок — в следующий раз
      const v = Math.min(28, (d - M_REACH * .5) * dmp / (1 - Math.exp(-dmp * 2.4)));
      A.vx = B.vx + dx / d * v; A.vy = B.vy + dy / d * v; A.thrown = 0; return;
    }
    // навстречу — те атомы, что нужны цели, и бросок — в атом, а не в центр куска: H, брошенный в центр почти готового эфира,
    // бился о его водороды и отскакивал — последний шаг не давался никогда (REVIEW_NEON_4 «Молекулы» №1)
    let ux = dx, uy = dy;
    for (let k = 0; k < 2; k++) { this.orient(A, ux, uy, at[0]); this.orient(B, -ux, -uy, at[1]); ux = B.wp[at[1]][0] - A.wp[at[0]][0]; uy = B.wp[at[1]][1] - A.wp[at[0]][1]; }
    d = Math.hypot(ux, uy) || 1; A.w = B.w = 0; A.law = B.law = law; A.aimAt = { o: B, i: at[0], j: at[1] }; B.aimAt = null;
    // соединение с кратной связью — Вселенная знает, что варит (как доворачивает «магнитом»): кратность ставит contact по закону (lawN).
    // Брошенное в полёте тормозит (damp: скорость падает на damp за единицу пути), поэтому бросок — с запасом на путь до касания:
    // долетает со скоростью M_AUTO_V (раньше бросок с 50–70 ед. приходил медленнее барьера тяжёлое–тяжёлое и отскакивал)
    const v = M_AUTO_V + dmp * Math.max(0, d - CHEM[A.atoms[at[0]].el].r - CHEM[B.atoms[at[1]].el].r); A.vx = B.vx + ux / d * v; A.vy = B.vy + uy / d * v; A.thrown = 0; A.auto = 3; B.auto = 3;
  },

  update(dt, act) {
    const live = act && G.started;
    this.t += dt; this.lowEMsgT -= dt;
    if (live) { this.banner += dt; if (this.doneAt === null && !G.prev && !this.frozen()) this.clock += dt; P.vx = P.vy = 0; } // на проверке главы часы облака стоят
    if (live && !this.broughtShown && !G.prev) { // итог «Атомов» — в бульоне: сколько твоих C, N, O (подольше обычного всплывающего)
      this.broughtShown = true; const [a, b] = this.broughtLine();
      this.float(P.x, P.y + 2.5, a, [255, 225, 150], 16); this.floats[this.floats.length - 1].t = -1.4;
      if (b) { this.float(P.x, P.y + 7, b, [190, 205, 225], 13); this.floats[this.floats.length - 1].t = -1.4; }
    }
    for (const f of this.floats) f.t += dt;
    this.floats = this.floats.filter(f => f.t < 1.8);
    if (live && this.doneAt === null) {
      this.sl.update();
      const rm = this.sl.held; // Q / E поворачивают взятое (само оно и так поворачивается по ходу броска)
      if (rm) { let wt = 0; if (keys.has('KeyQ')) wt -= 2.6; if (keys.has('KeyE')) wt += 2.6; rm.w = wt; if (wt) rm.manRot = true; } // повернул сам — прицел больше не доворачивает
    }
    for (const mol of this.m) {
      mol.age += dt; mol.thrown = (mol.thrown ?? 9) + dt; mol.hand -= dt; mol.auto -= dt;
      if (mol.held) { mol.vx = mol.vy = 0; mol.a += mol.w * dt; mol.wp = mol.atoms.map((_, i) => this.wpos(mol, i)); continue; }
      if (mol.thrown < 3) { const dr = Math.exp(-dt * this.damp(mol)); mol.vx *= dr; mol.vy *= dr; } // брошенный летит, как показал пунктир
      else {
        const j = 3.2 * Math.sqrt(dt); mol.vx += randn() * j; mol.vy += randn() * j; mol.w += randn() * .3 * Math.sqrt(dt); // вращение тихое: цель на прицеле не убегает
        const dr = Math.exp(-dt * .3); mol.vx *= dr; mol.vy *= dr; mol.w *= dr;
        // принесённый тяжёлый за рамкой закона — течение несёт его внутрь (раньше висел в буфере за краем, урок 129)
        if (mol.gift != null && mol.atoms.length === 1 && !inRef(mol.x, mol.y, M_FRAME)) { const dx = cam.x - mol.x, dy = cam.y - mol.y, d = Math.hypot(dx, dy) || 1; mol.vx += dx / d * M_PULL * dt; mol.vy += dy / d * M_PULL * dt; }
      }
      mol.x += mol.vx * dt; mol.y += mol.vy * dt; mol.a += mol.w * dt;
      mol.wp = mol.atoms.map((_, i) => this.wpos(mol, i));
      if (mol.src && G.prev) { const [px, py] = toPrev(mol.x, mol.y); mol.src.x = px; mol.src.y = py; mol.src.vx = mol.src.vy = 0; } // атом прошлого уровня гаснет там же
    }
    if (act) this.magnet(dt);
    if (live && this.doneAt === null && !G.prev) this.tickRad(dt); // радикал липнет раньше, чем толчея его оттолкнёт
    this.collide();
    if (this.ignite >= 0) this.ignite += dt; // вспышка коллапса — и на ленте перехода, когда уровень уже уходит (урок 135)
    if (!live) return; // дальше — только у идущего уровня: на переходе часы и события стоят
    if (!G.prev) { this.tickChapter(); this.tickExam(dt); }
    // неустойчивое распадается: у каждого куска свой срок (обрезок не бессмертен, ставшее устойчивым срок теряет), в руке срок
    // идёт вдвое медленнее — успеть разорвать лишнее (REVIEW_NEON_6 «Молекулы» №7, урок 141)
    for (const mol of this.m.slice()) {
      if (mol.dead || mol.atoms.length < 3) { mol.unst = null; continue; }
      if (!this.unstable(mol)) { mol.unst = null; continue; }
      if (mol.unst == null) mol.unst = this.t + M_UNST; else if (mol.held) mol.unst += dt * .5;
      if (this.t >= mol.unst) { if (mol.held) { mol.held = false; this.sl.held = null; } this.decay(mol); }
    }
    if (this.doneAt === null) {
      this.autoChem(dt);
      this.tide(dt); this.dustTick(dt);
      this.tickStars(false);
      if ((this.st.bonds > 0 || this.clock > 30) && !Spot.had('Облако сжимается')) { // по событию, а не на 8-й секунде до первой связи («Молекулы» №8)
        this.spot({ x: P.x, y: P.y, R: 20 }, 'Облако сжимается', 'скоро оно станет звездой. Не успеешь, бонуса не будет, но собранное останется тебе'); /* срок не в тексте: кадр мог ждать (урок 127) */ Spot.show(REST_AT, 'Часы облака', 'полоска тает: столько осталось до звезды. Успей сварить бульон'); }
      if (!this.warned && this.rest() < M_WARN) { this.warned = true; this.float(cam.x, cam.y - 8, `через ${Math.ceil(this.rest())} с облако станет звездой`, [255, 140, 110], 16); Sfx.play('fizzle'); }
      if (this.steps0().every(s => s.d)) this.finish(false);
      else if (this.rest() <= 0) this.finish(true);
    }
    if (this.endWait > 0 && (this.endWait -= dt) <= 0) this.endNow();
  },
  // сколько секунд до коллапса облака
  rest() { return this.life - this.clock; },
  // конец уровня (и забега): бульон готов — или облако сжалось раньше (без бонуса уровня, но сваренное — в очки)
  /** @param {boolean} failed */
  finish(failed) {
    this.doneAt = this.clock; this.failed = failed; this.sl.held = null; this.tickStars(true);
    if (failed) {
      this.ignite = 0; this.igAt = [cam.x, cam.y]; fxFlash(cam.x, cam.y, 60, [210, 230, 255], .9); Sfx.play('fizzle'); // звезда — там, куда смотришь: её надо увидеть
      this.float(cam.x, cam.y - 6, 'Облако сжалось в звезду: бульон остался неполным', [255, 200, 150], 17);
    }
    addScore(Math.max(0, this.st.soupV)); // ценность бульона — очки уровня сверх вех (в итогах — строкой)
    // глицин закрыл уровень — сцена «Венец» идёт до конца, экран конца — после неё (висел поверх ~5 с, «Молекулы» №7)
    const crown = this.crownAt !== null ? 6 - (this.clock - this.crownAt) : 0;
    if (crown > 0) { this.endWait = crown; return; }
    this.endNow();
  },
  endNow() {
    // дальше — «Органика»: бульон становится сырьём; портрет, рекорд и текст конца — в итогах уровня (автор 02.12, урок 146)
    if (G.stageI < STAGES.length - 1) { this.art = this.endArt(); this.advanced = true; advance(); return; }
    Tally.show(this); // как у остальных уровней: бонус уровня, доля Вселенной, рекорд
    endGame(this.endText());
  },
  // текст конца: что сварено, сколько стоит, что — из вещества твоих звёзд
  /** @param {boolean} [short] без списка открытого: в итогах он есть строкой и портретом */
  endText(short) {
    const own = [...new Set(this.soupList.filter((/** @type {any} */ x) => x.star).map((/** @type {any} */ x) => x.n))];
    return (this.failed ? `Облако сжалось: в бульоне ${this.st.soup} из ${M_SOUP}` : 'Первичный бульон готов') +
      ` · ценность ${this.st.soupV}.` + (!short && this.found.length ? ` Открыто: ${this.found.join(', ')}.` : '') +
      (own.length ? ` Из вещества твоих звёзд: ${own.join(', ')}.` : '') + (this.found.includes(CROWN) ? ' Венец: глицин, самая сложная молекула.' : '');
  },
  // портрет бульона для экрана конца: самое ценное — в центре, остальное — кольцом; рекорд бульона — сравнение с лучшим
  endArt() {
    const best = LB.best('soup.molecules'), prev = best ? best.s : null, v = this.st.soupV;
    if (!this.cheated && v > 0) LB.add('soup.molecules', { n: LB.name(), s: v, t: Math.floor(this.doneAt ?? this.clock), d: Date.now() });
    const rec = this.cheated || !v ? '' : prev == null ? 'первый бульон в этом браузере' : v > prev ? `🏆 рекорд бульона: было ${prev}` : `лучший бульон: ${prev}`;
    return { title: this.failed ? 'Облако сжалось' : 'Первичный бульон', svg: soupSvg(this.soupList), rec };
  },
  // стартовая строка: что пришло из «Атомов» (твои нейтральные C, N, O) и чего нет — то Вселенная принесёт, но не сразу
  /** @returns {[string, string]} */
  broughtLine() {
    const c = this.brought, els = M_HEAVY.map(([e]) => e);
    if (!c) return [`с нуля: стартовый набор ${els.map(e => `${e} ×${M_START[e]}`).join(' · ')}`, ''];
    const have = els.filter(e => c[e] > 0), miss = els.filter(e => !(c[e] > 0));
    if (!have.length) return ['из «Атомов»: ни C, ни N, ни O', 'их принесёт приток, не сразу'];
    return [`из «Атомов» (каждый одетый ×${CARRY_K.molecules}): ${have.map(e => `${e} ×${c[e]}`).join(' · ')}`, miss.length ? `${miss.join(', ')}: притоком, не сразу` : 'всё твоё; газ принесёт ещё водород, а тяжёлые атомы редко'];
  },
  // Shift + колесо — поворот взятого шагом (сразу в угол: скорость вращения Q / E обнуляет каждый кадр)
  wheel(dy) { if (this.sl.held && dy) { this.sl.held.a += Math.sign(dy) * .26; this.sl.held.manRot = true; } },

  // ---------- главы и проверки (как у уровней 1–4: общие chapCine, chapPraise, поток проверки core.js Exam) ----------
  // глава — первого несделанного шага; всё сделано — последняя
  chapOf() { const cur = this.steps0().find(s => !s.d); return cur && cur.ch || M_CHN; },
  /** глава-проверка: перед ней свободная игра и экран «Проверка» @param {number} ch */
  examCh(ch) { return !!M_CH[ch] && !!M_CH[ch].exam; },
  // часы облака стоят, пока текущий шаг — проверка главы (свободная игра, экран, отсчёт, сама проверка): окно M_LIFE — на дело глав,
  // а не на проверки (их вместе с отсчётами больше трёх минут)
  frozen() { const cur = this.steps0().find(s => !s.d); return !!cur && !!cur.ch && this.examCh(cur.ch) && this.doneAt === null; },
  // Глава приходит по сделанному шагу: похвала, мир живёт BEAT_T с (перед проверкой — EX_FREE с свободной игры), потом лента-пауза
  tickChapter() {
    if (this.doneAt !== null || this.exRun || this.banner < .5) return;
    const ch = this.chapOf(), n0 = Math.floor(this.chap), was = this.chap && Math.floor(ch) > n0 ? `Глава ${n0} «${M_CH[n0].n}»` : '';
    if (ch > this.chap) chapPraise(this, ch, was);
    this.chPend = ch > this.chap;
    if (!Beat.held('chap', ch > this.chap, this.chap === 0 ? 0 : Exam.wait(this, ch))) return;
    this.chap = ch; this.chapAt = G.T; this.chPend = false;
    const C = M_CH[ch], n = Math.floor(ch); if (!C) return;
    Known.add('chap:m' + ch); G.taught.push(learntK('chap:m' + ch));
    chapCine(n, M_CHN, C.exam ? ` · ${M_CH[n].n}` : '', C, C.exam ?? null, was);
    if (n >= 2 && !C.exam) this.radCd = Math.min(this.radCd, MR_T[n >= 3 ? 1 : 0] * .5); // радикал вскоре после ленты главы
  },
  // проверка главы сейчас: её лента показана и её шаг текущий; иначе 0
  exNow() {
    const C = M_CH[this.chap]; if (!C || !C.k || this.exRes[C.k] !== undefined || this.doneAt !== null) return 0;
    const cur = this.steps0().find(s => !s.d); return cur && cur.ch === this.chap ? this.chap : 0;
  },
  /** @param {number} dt */
  tickExam(dt) {
    const R = this.exRun, ch = R ? R.ch : this.exNow(), C = M_CH[ch];
    Exam.tick(this, dt, ch, C && C.k ? this.exSpec(C.k) : null);
    if (this.mkOn && !(this.exRun && this.exRun.k === 'mult')) { this.mkOn = false; for (const m of this.m) m.mk = 0; } // метки — только на «Точном ударе»
  },
  // что считается и как идёт проверка — всё остальное (отсчёт, плашка, рекорд, экран итога) у core.js Exam
  /** @param {string} k @returns {ExamSpec} */
  exSpec(k) {
    if (k === 'water') return { k, n: 'Вода', lb: 'm.water', T: MX_WAT_T,
      start: R => { R.cd = 0; this.exFeed(0, R); },
      tick: (dt, R) => this.exFeed(dt, R),
      hud: R => [`воды ${R.n}`], pay: R => R.s * MX_WAT_PAY,
      sum: (R, pay) => `воды рукой ${R.n}: счёт ${R.s}, +${pay} ✦` };
    if (k === 'mult') return { k, n: 'Точный удар', lb: 'm.mult', T: MX_HIT_T,
      start: R => { R.cd = 0; this.mkT = 0; this.exFeed(0, R); const o = this.m.find(m => m.mk);
        if (o) o.age = Math.max(o.age, 1); // только что подан и ещё прозрачен, а стоп-кадр держит время: показать сразу (урок 214)
        if (o) this.spot(o, 'Метка кратности', `метка просит связь: «=» двойную, «≡» тройную.\nБрось тяжёлый атом и тяни до засечки той же кратности.\nВерно подряд, не дольше ${MX_HIT_GAP} с между ними: комбо.\nНе та кратность или отскок: комбо с начала`); },
      tick: (dt, R) => this.exFeed(dt, R),
      hud: R => [`точных ${R.n}`, `комбо ×${Exam.mul(R, MX_HIT_GAP, MX_HIT_STEP, MX_HIT_MUL)}`, `счёт ${R.s}`], pay: R => R.s,
      sum: (R, pay) => `точных ударов ${R.n}, подряд до ${R.best}: счёт ${R.s}, +${pay} ✦` };
    return { k, n: 'Заказ', lb: 'm.order', T: MX_ORD_T,
      start: R => { R.cd = 0; this.ord = []; this.ordFill(); this.exFeed(0, R); },
      tick: (dt, R) => this.exFeed(dt, R),
      hud: R => [`заказ: ${this.ord.join(' · ')}`, `выполнено ${R.n}`, `счёт ${R.s}`], pay: R => R.s,
      sum: (R, pay) => `заказов ${R.n}: счёт ${R.s}, +${pay} ✦` };
  },
  // Подвоз на проверке: не хватает в кадре свободных атомов MX_AMMO — один «из глубины» раз в MX_CD с (водород — обычный приток);
  // на «Точном ударе» ещё меченые атомы: до MX_HIT_MAX, новый раз в MX_HIT_CD с
  /** @param {number} dt @param {ExamRun} R */
  exFeed(dt, R) {
    if (R.k === 'mult' && (this.mkT -= dt) <= 0 && this.m.filter(m => !m.dead && m.mk).length < MX_HIT_MAX) {
      this.mkT = MX_HIT_CD; const el = pick(['O', 'N', 'C']), a = this.exAtom(el);
      a.mk = el === 'O' ? 2 : pick([2, 3]); this.mkOn = true;
    }
    if ((R.cd -= dt) > 0) return; R.cd = MX_CD;
    const want = MX_AMMO[R.k] || {}, one = (/** @type {string} */ el) => this.m.filter(m => !m.dead && !m.mk && m.atoms.length === 1 && m.atoms[0].el === el && inRef(m.x, m.y, -8)).length;
    for (const el in want) if (one(el) < want[el]) { this.exAtom(el); return; }
  },
  // атом «из глубины»: в кадре, подальше от других, с кольцом; закон его не трогает M_GIFT с (он — игроку)
  /** @param {string} el */
  exAtom(el) {
    const [rw, rh] = halfView(refZ()), live = this.m.filter(m => !m.dead); let x = cam.x, y = cam.y, bd = -1;
    for (let k = 0; k < 12; k++) {
      const px = cam.x + rnd(-rw, rw) * .7, py = cam.y + rnd(-rh, rh) * .7;
      let d = 99; for (const m of live) d = Math.min(d, Math.hypot(m.x - px, m.y - py) - m.R);
      if (d > bd) { bd = d; x = px; y = py; }
    }
    const a = this.newMol(el, x, y); a.vx = randn() * 2; a.vy = randn() * 2; a.age = 0; a.gift = this.t;
    fxRing(x, y, 4, mixc(CHEM[el].c, [255, 255, 255], .4), 22, .6);
    return a;
  },
  // «Заказ»: заказов MX_ORD_N, сперва из открытого тобой (не повторяя уже заказанное и только что выполненное)
  /** @param {string} [no] */
  ordFill(no = '') {
    while (this.ord.length < MX_ORD_N) {
      const pool = MX_ORD.filter(f => !this.ord.includes(f) && f !== no), mine = pool.filter(f => this.found.includes(f));
      this.ord.push(pick(mine.length && Math.random() < .7 ? mine : pool));
    }
  },
  /** замкнул рукой соединение каталога на проверке: «Вода» — вода, «Заказ» — заказанное @param {any} cp @param {number} x @param {number} y */
  exGot(cp, x, y) {
    const R = this.exRun; if (!R) return;
    if (R.k === 'water' && cp.f === 'H₂O') { R.n++; R.s++; this.float(x, y - 14, `вода · ${R.n}`, [255, 236, 170], 15); }
    if (R.k === 'order') {
      const i = this.ord.indexOf(cp.f); if (i < 0) return;
      const v = Object.keys(cp.c).filter(e => e !== 'H').reduce((a, e) => a + cp.c[e], 0);
      R.n++; R.s += v; this.ord.splice(i, 1); this.ordFill(cp.f);
      this.float(x, y - 14, `заказ ${cp.f}: +${v}`, GOLD, 16); fxRing(x, y, 5, GOLD, 30, .6); Sfx.play('star');
    }
  },
  /** связь рукой с меченым атомом на «Точном ударе»: кратность n против меток mks @param {number[]} mks @param {number} n @param {any} o */
  exMark(mks, n, o) {
    const R = this.exRun; if (!R || R.k !== 'mult') return;
    if (mks.includes(n)) {
      const m = Exam.hit(R, MX_HIT_GAP, MX_HIT_STEP, MX_HIT_MUL);
      this.float(o.x, o.y - 14, m > 1 ? `+${m} · комбо ×${m}` : '+1', m > 1 ? GOLD : [255, 236, 170], 14 + 2 * m);
      if (m > 1) { fxRing(o.x, o.y, 5, GOLD, 30, .5); Sfx.play('star'); }
    } else { Exam.miss(R); this.float(o.x, o.y - 14, `${BOND_SYM[n]} вместо ${BOND_SYM[mks[0]]}: комбо с начала`, [255, 150, 120], 14); }
  },
  /** отскок от меченого на «Точном ударе»: комбо с начала (не чаще раза в 0,6 с: касание длится несколько кадров) @param {any} o */
  exMarkMiss(o) {
    const R = this.exRun; if (!R || R.k !== 'mult' || this.t - this.mkMissT < .6) return; this.mkMissT = this.t;
    if (R.c) { Exam.miss(R); this.float(o.x, o.y - 14, 'отскок: комбо с начала', [255, 150, 120], 14); }
  },

  // ---------- радикалы (с главы 2, чаще с главы 3) ----------
  // новые не приходят и старые не липнут на проверке, её отсчёте и пока часы стоят перед ней
  // барьер в точке удара: у пылинки ниже («Пылинка-катализатор») @param {number} x @param {number} y
  eaK(x, y) { const d = this.dust; return d && Math.hypot(x - d.x, y - d.y) < M_DUST_R ? M_DUST_K : 1; },
  nK() { return this.ups?.has('hand') ? M_HAND : 1; }, // пороги кратной связи («Тяжёлая рука» — ниже)
  // пылинка плывёт с кадром: ушла за край кадра-эталона — к его середине @param {number} dt
  dustTick(dt) {
    const d = this.dust; if (!d) return;
    d.a += dt * .2;
    if (!inRef(d.x, d.y, -M_DUST_R)) { const dx = cam.x - d.x, dy = cam.y - d.y, L = Math.hypot(dx, dy) || 1; d.x += dx / L * M_DUST_V * dt; d.y += dy / L * M_DUST_V * dt; }
  },
  radQuiet() { return !!this.exRun || Exam.counting(this) || this.frozen(); },
  /** твоя незамкнутая молекула — мишень радикала @param {any} T */
  radOk(T) { return !T.dead && !T.rad && T.mine && T.atoms.length >= 2 && this.freeSlots(T) > 0 && !T.held && !(T.hand > 0) && T.unst == null; },
  /** пары атомов [i у T, j у радикала r], связь которых даёт не из каталога (радикал портит, а не достраивает) @param {any} T @param {any} r */
  radPairs(T, r) {
    const pa = this.piece(T), pb = this.piece(r), off = pa.el.length, el = [...pa.el, ...pb.el], out = /** @type {number[][]} */ ([]);
    const b0 = [...pa.b, ...pb.b.map((/** @type {number[]} */ x) => [x[0] + off, x[1] + off, x[2]])];
    for (let i = 0; i < T.atoms.length; i++) if (this.freeAt(T, i)) for (let j = 0; j < r.atoms.length; j++) if (this.freeAt(r, j)) {
      const pc = { el, b: [...b0, [i, j + off, 1]] }; if (!COMP.some(c => !c.ring && partOf(c.f, pc))) out.push([i, j]); // кольца рогаткой не собрать
    }
    return out;
  },
  /** радикал из-за края кадра: ·OH или ·CH₃, летит внутрь */
  mkRad() {
    const k = pick(MR_KIND), r = rimPos(14, refZ()), h = k === 'OH' ? 1 : 3, X = this.newMol(k === 'OH' ? 'O' : 'C', r.x, r.y);
    for (let n = 0; n < h; n++) {
      const s = X.atoms[0].b.findIndex((/** @type {number} */ b) => b < 0), q = X.wp[0], a = this.slotAng(X, 0, s), H = this.newMol('H', q[0] + Math.cos(a) * 9, q[1] + Math.sin(a) * 9);
      if (!this.merge(X, 0, s, H, 0, 0, null, 1)) H.dead = true;
    }
    X.hb = X.ab = 0; for (const a of X.atoms) a.ra = true; X.rad = true; X.radK = k; X.age = 0; X.w = 0; const sp = rnd(4, 7); X.vx = r.nx * sp; X.vy = r.ny * sp; this.st.rad++;
    return X;
  },
  /** @param {number} dt */
  tickRad(dt) {
    if (this.chap < 2) return;
    const lv = this.chap >= 3 ? 1 : 0, quiet = this.radQuiet(), rads = this.m.filter(m => m.rad && !m.dead);
    if (!quiet && rads.length < MR_MAX[lv] && (this.radCd -= dt) <= 0) { this.radCd = MR_T[lv] * (this.ups.has('quiet') ? M_RADK : 1); rads.push(this.mkRad()); }
    for (const r of rads) {
      if (r.held || r.dead) continue;
      // из-за края — течение внутрь кадра (тепловая толчея гасит скорость за пару секунд, и радикал стоял бы за рамкой)
      if (!inRef(r.x, r.y, -25) && !r.radT) { const dx = cam.x - r.x, dy = cam.y - r.y, d = Math.hypot(dx, dy) || 1; r.vx += dx / d * MR_ACC * dt; r.vy += dy / d * MR_ACC * dt; }
      // понятие — пауза: пока стоп-кадр «Радикал» не показан, радикал плывёт и не охотится
      if (!Spot.had('Радикал')) { if (r.age > 1 && onScreen(...W2S(r.x, r.y), -30)) this.spot(r, 'Радикал', 'незамкнутый обрывок Вселенной, у него свободная связь.\nОн тянется к твоей недостроенной молекуле\nи липнет без барьера: выйдет не из каталога.\nЗамкни своё быстрее, разорви радикал (зажать на связи)\nили закрой его сам: брось в него атом'); continue; }
      if (quiet) continue;
      if ((r.pickT = (r.pickT ?? 0) - dt) <= 0) { // мишень — ближайшая твоя незамкнутая, которую он испортит
        r.pickT = .4; const T0 = r.radT;
        r.radT = T0 && this.radOk(T0) && Math.hypot(T0.x - r.x, T0.y - r.y) < MR_SEEK * 1.3 && this.radPairs(T0, r).length ? T0
          : this.m.filter(T => this.radOk(T) && Math.hypot(T.x - r.x, T.y - r.y) < MR_SEEK).sort((u, v) => Math.hypot(u.x - r.x, u.y - r.y) - Math.hypot(v.x - r.x, v.y - r.y)).find(T => this.radPairs(T, r).length) || null;
        r.radP = r.radT ? this.radPairs(r.radT, r) : null;
      }
      const T = r.radT; if (!T || !this.radOk(T)) continue;
      // тянется не к середине мишени, а к её свободной связи: заходит по её направлению и поворачивается своей свободной навстречу
      // (иначе бился о водороды мишени и отскакивал)
      const pr = r.radP && r.radP.find((/** @type {number[]} */ q) => T.atoms[q[0]] && this.freeAt(T, q[0]) && r.atoms[q[1]] && this.freeAt(r, q[1])); if (!pr) { r.pickT = 0; continue; }
      const [i, j] = pr, si = T.atoms[i].b.findIndex((/** @type {number} */ b) => b < 0), sj = r.atoms[j].b.findIndex((/** @type {number} */ b) => b < 0);
      const th = this.slotAng(T, i, si), L = (CHEM[T.atoms[i].el].r + CHEM[r.atoms[j].el].r) * .85, p = T.wp[i], q = r.wp[j];
      const gap = Math.hypot(q[0] - p[0] - Math.cos(th) * L, q[1] - p[1] - Math.sin(th) * L), ax = L + clamp(gap - 6, 0, 30); // издалека — к точке на оси связи
      const gx = p[0] + Math.cos(th) * ax - (q[0] - r.x), gy = p[1] + Math.sin(th) * ax - (q[1] - r.y);
      const dx = gx - r.x, dy = gy - r.y, d = Math.hypot(dx, dy) || 1;
      r.vx += dx / d * MR_ACC * dt; r.vy += dy / d * MR_ACC * dt;
      const ux = r.vx - T.vx, uy = r.vy - T.vy, u = Math.hypot(ux, uy), um = Math.min(MR_V, 1.5 + d * 1.2); if (u > um) { r.vx = T.vx + ux / u * um; r.vy = T.vy + uy / u * um; }
      r.w = 0; r.a += angDiff(th + Math.PI, this.slotAng(r, j, sj)) * Math.min(1, 3 * dt); r.wp = r.atoms.map((/** @type {any} */ _, /** @type {number} */ k) => this.wpos(r, k));
      this.radStick(r, T);
    }
  },
  /** коснулся мишени — липнет: без барьера и угла, свободной связью к свободной, туда, где выйдет не из каталога @param {any} r @param {any} T */
  radStick(r, T) {
    if (Math.hypot(T.x - r.x, T.y - r.y) > T.R + r.R + 4) return false;
    for (const [i, j] of this.radPairs(T, r)) {
      const p = T.wp[i], q = r.wp[j], d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (d > CHEM[T.atoms[i].el].r + CHEM[r.atoms[j].el].r + 4) continue;
      const th = Math.atan2(q[1] - p[1], q[0] - p[0]), si = this.bestSlot(T, i, th, Math.PI + .01), sj = this.bestSlot(r, j, th + Math.PI, Math.PI + .01);
      if (si < 0 || sj < 0) continue;
      const k = r.radK, mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      if (!this.merge(T, i, si, r, j, sj, 'rad', 1)) continue;
      const h = T.dead ? r : T; h.mine = true; this.st.radHit++;
      fxRing(mx, my, 4, [200, 130, 255], 26, .6); Sfx.play('fizzle');
      this.float(mx, my + 14, `радикал ·${k} прилип: не из каталога`, [205, 160, 255], 14);
      return true;
    }
    return false;
  },

  // ---------- исследование ----------
  bal() { return Math.floor(this.kn - this.spent); },
  // порядок лавки: чего ждёт финал (HPO₃, H₂S), потом открытое последним, водород в конце. В порядке каталога CH₃OH, CO₂,
  // этанол и «Синтез HPO₃» не попадали в четвёрку, пока не купишь дешёвые (REVIEW_NEON_6 «Молекулы» №4, урок 141)
  shopRank(/** @type {any} */ x) { return x.f === PHOS && this.inSoup(PHOS) < M_PHOS || x.f === SULF && this.inSoup(SULF) < M_SULF ? 1e3 : heavy(x) ? this.found.indexOf(x.f) : -1; },
  // «Синтез» открытого (до четырёх; пока выбор «одно из трёх» открыт — до трёх) и «одно из трёх» в главах 2 и 3 (М3)
  shopItems() { if (this.doneAt !== null) return []; const U = Shop3.items(this, M_SH3); return COMP.filter(x => this.found.includes(x.f) && !this.res.has(x.f)).sort((a, b) => this.shopRank(b) - this.shopRank(a)).slice(0, U.length ? 3 : 4).map(x => ({ ic: x.f, name: 'Синтез', about: x.n, c: this.mCost(), f: x.f })).concat(U); },
  // каждый следующий «Синтез» дороже на четверть: научённое приносит ✦ само
  mCost() { return Math.round(M_COST * (1 + .25 * this.res.size) / 5) * 5; },
  keyOf() { return this.shopItems().length ? 1 : null; },
  buy(i) {
    const it = this.shopItems()[i];
    if (!it || !G.started || G.paused) return;
    if (this.bal() < it.c) { this.float(P.x, P.y - 10, `нужно ${it.c} ✦`, [255, 150, 130], 13); Sfx.play('fizzle'); noFunds({ x: P.x, y: P.y }, it.c, this.bal()); return; }
    if (it.up) { Shop3.pick(this, M_SH3, it); return; }
    this.spent += it.c; this.res.add(it.f); this.autoCd = .3; Sfx.play('upgrade'); Uni.learn(this, it.f, it.f, it.about, UNI_LVL);
    this.float(P.x, P.y - 10, `Синтез ${it.f}: теперь закон Вселенной`, GOLD, 16);
    this.spot({ x: P.x, y: P.y, R: 12 }, 'Синтез', `теперь атомы сами сталкиваются, и выходит ${it.f}`); Spot.show({ x: 0, y: 0, sel: '#uni' }, 'Законы Вселенной', 'все твои законы. Щелчок по строке выключает и включает закон');
  },
  // лавка — общий core.js Shop3.render («одно из трёх», гаснущие, стоп-кадр «Магазин»); «Синтез» — свои кнопки
  renderShop(el) {
    const pri = this.res.size < 2 && this.found.length >= 4;
    Shop3.render(this, el, M_SH3, (r, k, b) => `<button data-i="${k}" data-k="${r.k}" class="res ${k === 0 && pri ? 'pri ' : 'sec '}${b >= r.c ? 'ok' : 'no'}" title="${(r.name + ': ' + r.about).replace(/"/g, '&quot;')}">${pmTag(UNI_LVL)}${k === 0 && pri ? '<u>для задания</u>' : ''}<span class="k">${k + 1}</span>` +
      `<span class="ic">${r.ic}</span><b>${r.name}</b><i>${r.about}</i><em>${r.c} ✦</em></button>`);
  },

  // ---------- задание ----------
  // глава сделана, впереди проверка, а её экран ещё не показан: шаг «Задание выполнено» (core.js Exam.free, урок 228)
  steps() { return Exam.free(this, this.steps0(), ch => M_CH[ch].n); },
  // Шаги по главам (ch): 1 связь и вода, 1.5 «Вода»; 2 кратные O₂ и N₂, 2.5 «Точный удар»; 3 каркас и законы, 3.5 «Заказ»; 4 бульон
  steps0() {
    const touch = isTouch(), fd = this.found, X = this.exRes || {}, R = this.exRun;
    return [
      { t: 'Связать два атома', h: 'оттянуть атом, отпустить в другой', s: 'первая связь', d: this.st.bonds > 0, ch: 1 },
      { t: 'Собрать воду', h: 'кислороду нужны два водорода', s: 'вода H₂O', d: fd.includes('H₂O'), ch: 1 },
      { t: `Вода: собрать как можно больше воды за ${MX_WAT_T} с`, h: 'бросай водород в кислород и в OH: каждая вода, замкнутая рукой, даёт очко', s: `«Вода»: счёт ${X.water ?? 0}`, d: X.water !== undefined, ch: 1.5, wait: true },
      { t: 'Двойная связь: кислород O₂', h: 'брось кислород в кислород сильнее: тяни до второй засечки', s: 'кислород O=O', d: fd.includes('O₂'), ch: 2 },
      { t: 'Тройная связь: азот N₂', h: 'брось азот в азот изо всех сил: тяни до третьей засечки', s: 'азот N≡N', d: fd.includes('N₂'), ch: 2 },
      { t: `Точный удар: кратность по метке за ${MX_HIT_T} с`, h: 'у метки «=» нужна двойная связь, у «≡» тройная. Брось в меченый тяжёлый атом и тяни до своей засечки', s: `«Точный удар»: счёт ${X.mult ?? 0}`, d: X.mult !== undefined, ch: 2.5, wait: true },
      { pr: this.st.bonds, t: 'Сцепить углерод с C, O или N', h: 'например CH₃OH или C₂H₆; тяжёлые атомы бросай сильнее', s: 'органика', d: ORGANIC.some(f => fd.includes(f)), ch: 3 },
      { t: 'Сформировать законы', h: `${touch ? 'в лавке' : 'клавиши 1–4'}: «Синтез …»`, p: [Math.min(this.res.size, 2), 2], s: 'законы сформированы', d: this.res.size >= 2, ch: 3 },
      { t: R && R.k === 'order' ? `Заказ: ${this.ord.join(' · ')}` : `Заказ: собрать заказанное за ${MX_ORD_T} с`, h: 'собирай рукой то, что заказано: очко за каждый тяжёлый атом. Выполнил заказ, и придёт новый', s: `«Заказ»: счёт ${X.order ?? 0}`, d: X.order !== undefined, ch: 3.5, wait: true },
      // один финал: бульон из десяти, а в нём фосфат и сера (автор 02.12: «сливай 6 и 7», урок 146)
      { k: 'Первичный бульон', pr: Math.min(this.st.soup, M_SOUP) + Math.min(this.inSoup(PHOS), M_PHOS) + Math.min(this.inSoup(SULF), M_SULF), t: `Первичный бульон · ценность ${this.st.soupV}`,
        h: `${G.W < 640 ? '' : `подойдёт любая молекула, кроме H₂: до ${M_SOUP_UNI} сварят законы, остальное собери сам. `}HPO₃: к фосфору два O двойной связью (бросай сильнее) и O с H. H₂S: к сере два H`,
        items: [[`любых ${Math.min(this.st.soup, M_SOUP)}/${M_SOUP}`, this.st.soup >= M_SOUP], [`${PHOS} ${Math.min(this.inSoup(PHOS), M_PHOS)}/${M_PHOS}`, this.inSoup(PHOS) >= M_PHOS], [`${SULF} ${Math.min(this.inSoup(SULF), M_SULF)}/${M_SULF}`, this.inSoup(SULF) >= M_SULF]],
        p: [Math.min(this.st.soup, M_SOUP), M_SOUP], s: 'бульон готов', d: this.st.soup >= M_SOUP && this.inSoup(PHOS) >= M_PHOS && this.inSoup(SULF) >= M_SULF, ch: 4 },
    ];
  },
  /** сколько соединений f в бульоне @param {string} f */
  inSoup(f) { return this.soupList.filter((/** @type {any} */ x) => x.f === f).length; },
  starPool() {
    return [
      // ★ — про умение, а не про то, что случается само (метан и аммиак закрывал шаг 3)
      { t: 'тройная связь рогаткой', ok: () => this.st.triple > 0 },
      { t: 'открыть этанол', ok: () => this.found.includes('C₂H₅OH') },
      { t: 'венец: глицин', ok: () => this.found.includes(CROWN) },
      { t: `бульон за ${fmtClock(M_STAR_T)}`, ok: () => this.doneAt !== null && !this.failed && this.doneAt <= M_STAR_T, bad: () => this.clock > M_STAR_T },
      { t: `${M_STAR_HAND} из ${M_SOUP} в бульон рогаткой`, ok: () => this.st.soup - this.st.soupU >= M_STAR_HAND },
      { t: `ценность бульона ${M_STAR_V}`, ok: () => this.st.soupV >= M_STAR_V },
      { t: `${M_STAR_OWN} в бульоне из твоих звёзд`, ok: () => this.st.soupStar >= M_STAR_OWN, can: () => this.starN >= M_STAR_OWN },
    ];
  },
  tickStars(end) { tickStars(this.stars, end, () => { this.kn += 10; this.float(P.x, P.y - 10, '★ +10 ✦', [255, 215, 110], 17); }, this.failed); },
  tally() { return { name: 'Молекулы', rows: [['⏱ уровень', fmtClock(this.doneAt ?? this.clock)], ['соединений открыто', this.found.length], ['собрано рогаткой', this.st.hand], ['собрано Вселенной', this.st.auto], ['вызовы: вода · точный удар · заказ', ['water', 'mult', 'order'].map(k => this.exRes[k] ?? 'нет').join(' · ')], ...(this.st.rad ? [['радикалов: прилипло · разорвано', `${this.st.radHit} · ${this.st.radCut}`]] : []), [`бульон ${this.st.soup} / ${M_SOUP}${this.st.soupStar ? ` · из твоих звёзд ${this.st.soupStar}` : ''}`, '+' + this.st.soupV, 'tb']], auto: [this.st.auto, this.st.auto + this.st.hand], stars: this.stars,
    ...(this.art ? { svg: soupSvg(this.soupList, true), foot: this.endText(true), rec: this.art.rec } : {}) }; },
  cheat() { this.cheated = true; for (const x of [...COMP.slice(0, 4), COMP_BY[ckey({ C: 1, H: 4, O: 1 })], COMP_BY[ckey({ O: 2 })], COMP_BY[ckey({ N: 2 })]]) if (!this.found.includes(x.f)) this.found.push(x.f);
    for (const k of ['water', 'mult', 'order']) this.exRes[k] ??= 0; this.exRun = null; this.exCh = 0; this.st.bonds++; this.res.add('H₂O'); this.res.add('H₂'); this.st.auto = this.st.soup = 10;
    for (const f of [PHOS, PHOS, SULF]) this.soupList.push({ f, n: COMP.find(x => x.f === f)?.n || f, v: 0, src: 'hand', star: false }); },

  // ---------- рисование ----------
  // одна молекула — и в мире, и в кодексе (урок 153)
  drawMol(mol, al) {
    const z = cam.z;
    const [cx, cy] = W2S(mol.x, mol.y); if (!onScreen(cx, cy, mol.R * z + 20)) return;
    const ka = appear(mol.age), a = al * ka, sat = !this.freeSlots(mol) && mol.atoms.length > 1;
    const pts = mol.wp.map(p => W2S(p[0], p[1]));
    if (sat && this.known(mol)) glow(cx, cy, mol.R * z * 1.4, [140, 235, 170], .12 * a); // готовое соединение
    const seen = new Map();
    for (const [i, j] of mol.bonds) {
      const key = Math.min(i, j) * 999 + Math.max(i, j), n = this.order(mol, i, j), k = seen.get(key) || 0; seen.set(key, k + 1);
      const dx = pts[j][0] - pts[i][0], dy = pts[j][1] - pts[i][1], L = Math.hypot(dx, dy) || 1, gap = Math.max(2.5, 3.2 * z), o = (k - (n - 1) / 2) * gap;
      const ox = -dy / L * o, oy = dx / L * o;
      line(pts[i][0] + ox, pts[i][1] + oy, pts[j][0] + ox, pts[j][1] + oy, n > 1 ? [190, 230, 255] : [220, 230, 245], .85 * a, Math.max(1.2, (n > 1 ? 1.5 : 2.2) * z));
    }
    mol.atoms.forEach((at, i) => {
      const d = CHEM[at.el], [sx, sy] = pts[i], r = d.r * z * popIn(ka);
      glow(sx, sy, r * 1.25, [150, 190, 255], .1 * a);
      if (this.freeH(mol, i)) ring(sx, sy, r * .86, [255, 190, 100], .55 * a, Math.max(1.1, .8 * z)); // водород — свободная связь кольцом: любой стороной
      else for (let k = 0; k < at.b.length; k++) {
        if (at.b[k] >= 0) continue;
        const th = this.slotAng(mol, i, k), x1 = sx + Math.cos(th) * r * .6, y1 = sy + Math.sin(th) * r * .6, x2 = sx + Math.cos(th) * r * 1.05, y2 = sy + Math.sin(th) * r * 1.05;
        line(x1, y1, x2, y2, [255, 190, 100], .8 * a, Math.max(1.2, .9 * z));
        glow(x2, y2, Math.max(3, 1.6 * z), [255, 190, 100], .45 * a);
      }
      ball(sx, sy, r * .62, d.c, a);
      if (at.star) { // выкован в твоей звезде — золотая искра у атома (кольцо — это «взято», его не путать)
        const qx = sx + r * .5, qy = sy - r * .5; glow(qx, qy, Math.max(5, r * .45), GOLD, .5 * a); ball(qx, qy, Math.max(1.8, r * .14), [255, 235, 160], a);
      }
      if (r > 9) label(at.el, sx, sy, Math.max(9, r * .5), at.el === 'H' || at.el === 'S' ? [40, 40, 50] : [255, 255, 255], .85 * a);
    });
    if (sat) { const bad = !this.known(mol) && mol.atoms.some((/** @type {any} */ q) => q.ra); label(this.tag(mol) + (bad ? ' · испорчено' : ''), cx, cy - mol.R * z - 8, 11, bad ? [205, 160, 255] : [190, 235, 210], .75 * a, 700); }
    if (mol.unst != null) arc(cx, cy, mol.R * z + 9, -Math.PI / 2, -Math.PI / 2 + TAU * clamp((mol.unst - this.t) / M_UNST, 0, 1), [255, 140, 110], .85 * a, 2.5); // сколько ещё продержится (урок 141)
    if (mol.held) ring(cx, cy, mol.R * z + 6, GOLD, .9 * al, 2);
    if (mol.mk) { // «Точный удар»: метка кратности над атомом
      ring(cx, cy, mol.R * z + 5 + 2 * Math.sin(G.T * 5), GOLD, .75 * a, 2);
      label(BOND_SYM[mol.mk], cx, cy - mol.R * z - 13, 22, GOLD, a, 900);
    }
    if (mol.rad) { // радикал: сиреневое кольцо и имя с точкой (свободная связь)
      ring(cx, cy, mol.R * z + 4 + 1.5 * Math.sin(G.T * 6), [200, 130, 255], .7 * a, 1.6, [4, 4]);
      label(`·${mol.radK}`, cx, cy - mol.R * z - 9, 12, [215, 170, 255], .9 * a, 800);
    }
  },
  draw(al) {
    const z = cam.z;
    if (this.dust) { // пылинка-катализатор: тёмное зерно и пунктир зоны, где барьер ниже
      const d = this.dust, [sx, sy] = W2S(d.x, d.y);
      ring(sx, sy, M_DUST_R * z, [210, 185, 150], .3 * al, 1, [3, 7]);
      for (let i = 0; i < 5; i++) { const a = d.a + i * 1.3; ball(sx + Math.cos(a) * 2.2 * z, sy + Math.sin(a) * 2.2 * z, (3 + (i % 2)) * z, [125 + i * 8, 110 + i * 6, 95], .9 * al); }
    }
    for (const mol of this.m) this.drawMol(mol, al);
    if (this.ignite >= 0) { // облако сжалось: в центре зажглась звезда, её свет заливает бульон
      const [sx, sy] = W2S(this.igAt[0], this.igAt[1]), u = Math.min(1, this.ignite / 2.5);
      glow(sx, sy, (40 + 260 * u) * Math.max(.6, z / 3), [255, 240, 210], .55 * u * al); ball(sx, sy, 6 + 10 * u, [255, 250, 235], .9 * u * al);
    }
    for (const r of this.m) if (r.rad && !r.dead && r.radT && !r.radT.dead && Spot.had('Радикал') && !this.radQuiet()) { // радикал тянется к твоей
      const [x1, y1] = W2S(r.x, r.y), [x2, y2] = W2S(r.radT.x, r.radT.y);
      ctx.setLineDash([3, 6]); line(x1, y1, x2, y2, [200, 130, 255], .45 * al, 1.2); ctx.setLineDash([]);
    }
    for (const h of this.hints) {
      const [x1, y1] = W2S(h[0], h[1]), [x2, y2] = W2S(h[2], h[3]);
      ctx.setLineDash([4, 4]); line(x1, y1, x2, y2, h[4] ? [140, 255, 170] : [255, 220, 150], .7 * al, 1.5); ctx.setLineDash([]);
    }
  },
  drawPlayer(al) {
    ctx.globalAlpha = al;
    this.sl.draw(al);
    this.drawAim(al);
    if (G.started && !G.paused && !G.prev && this.doneAt === null && this.sl.shots === 0 && !this.sl.held) {
      // цель держится, пока жива и на экране (Pin): кольцо не перескакивает на ближайший атом каждый кадр
      const o = Pin.get('mol:o', m => this.m.includes(m) && m.atoms.length === 1 && m.atoms[0].el === 'H' && onScreen(...W2S(m.x, m.y), -20),
        () => this.m.filter(m => m.atoms.length === 1 && m.atoms[0].el === 'H' && m.age > .5).sort((u, v) => Math.hypot(u.x - P.x, u.y - P.y) - Math.hypot(v.x - P.x, v.y - P.y))[0]);
      if (o && Tips.ok('molecules:sling')) { const [sx, sy] = W2S(o.x, o.y), r = o.R * cam.z + 8 + 3 * Math.sin(G.T * 5); ring(sx, sy, r, GOLD, .8 * al, 2); tipLine('атом в кольце: оттянуть, отпустить в свободную связь', al);
        // курсор сам бросает этот атом в другой (тот же, пока жив)
        const to = Pin.get('mol:to', m => m !== o && this.m.includes(m), () => this.m.filter(m => m !== o && m.age > .5).sort((u, v) => Math.hypot(u.x - o.x, u.y - o.y) - Math.hypot(v.x - o.x, v.y - o.y))[0]);
        if (to) { const [tx, ty] = W2S(to.x, to.y); if (onScreen(tx, ty, 0)) ghostSling(sx, sy, tx, ty, al); } }
    }
    else if (G.started && !G.paused && !G.prev && this.doneAt === null && !this.tore && !this.sl.held && (this.sl.shots >= 3 || this.st.auto > 0)) this.drawTearHint(al);
    for (const fl of this.floats) { const [fx, fy] = W2S(fl.x, fl.y); labelIn(fl.txt, fx, fy - 16 - fl.t * 26, fl.sz, fl.c, clamp(1.8 - fl.t, 0, 1), 700); }
    ctx.globalAlpha = 1;
  },
  // прицел рогатки: у цели — конус допуска её свободной связи (зелёный — удар в него, серый — мимо);
  // на дуге натяжения — засечка барьера: досюда оттянуть, чтобы связь родилась при таком ударе (зелёная — хватает)
  drawAim(al) {
    const b = this.sl.held, a = this.sl.aim; if (!b || !a || !a.hit) return;
    if (a.cone) {
      const [cx, cy] = W2S(a.cone[0], a.cone[1]), r = a.cone[4] * cam.z * 2.2, c = a.cone[3] ? [140, 240, 170] : [200, 205, 225];
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a.cone[2] - TOL_AIM, a.cone[2] + TOL_AIM); ctx.closePath();
      ctx.fillStyle = rgb(c, .16 * al); ctx.fill(); ctx.strokeStyle = rgb(c, .55 * al); ctx.lineWidth = 1.2; ctx.stroke();
    }
    if (a.need < M_VMAX * 1.01 && (!a.cone || a.cone[3])) { // мимо конуса связи — засечки нет: связь не родится при любой силе
      const kn = Math.min(1, (a.need / M_VMAX) ** (1 / SLING_POW)), q = -Math.PI / 2 + TAU * kn, ok = Math.hypot(...this.sl.pull) / this.full() >= kn, [bx, by] = W2S(b.x, b.y);
      line(bx + Math.cos(q) * 11, by + Math.sin(q) * 11, bx + Math.cos(q) * 22, by + Math.sin(q) * 22, ok ? [140, 240, 170] : [255, 120, 100], .95 * al, 2.5);
      for (const nd of a.needN || []) { // засечки двойной и тройной: досюда — кратная связь
        if (nd > M_VMAX) continue;
        const k2 = (nd / M_VMAX) ** (1 / SLING_POW), q2 = -Math.PI / 2 + TAU * k2, ok2 = Math.hypot(...this.sl.pull) / this.full() >= k2;
        line(bx + Math.cos(q2) * 13, by + Math.sin(q2) * 13, bx + Math.cos(q2) * 20, by + Math.sin(q2) * 20, ok2 ? [130, 220, 255] : [150, 160, 190], .9 * al, 2);
      }
    }
  },
  // ещё не рвал связей: у ближайшей связанной молекулы — «двойной клик — разорвать» и курсор, который сам дважды кликает
  drawTearHint(al) {
    const ok = (/** @type {any} */ m) => !m.dead && m.bonds.length && !m.held && onScreen(...W2S(m.x, m.y), -40);
    const o = Pin.get('mol:tear', m => this.m.includes(m) && ok(m), () => this.m.filter(ok).sort((u, v) => Math.hypot(u.x - P.x, u.y - P.y) - Math.hypot(v.x - P.x, v.y - P.y))[0]);
    if (!o || !Tips.ok('mols:tear')) return;
    const [i, j] = o.bonds[0], [bx, by] = W2S((o.wp[i][0] + o.wp[j][0]) / 2, (o.wp[i][1] + o.wp[j][1]) / 2);
    tipLine('зажать на связи: разорвать', al);
    ghostLong(bx, by, al);
  },
  overlay(al) {
    if (!G.started) return;
    const left = this.doneAt !== null ? (this.failed ? '' : '✓ ') + fmtClock(this.doneAt) : fmtClock(this.clock);
    hudClock(al, left, this.doneAt === null ? [255, 255, 255] : this.failed ? [255, 170, 140] : [140, 235, 170], this.bal(), []);
    // облако сжимается и в мире: за пунктиром — тень, круг сходится к середине кадра (было видно только строку внизу)
    if (this.doneAt === null && !G.prev) {
      const k = clamp(this.rest() / this.life, 0, 1), R = lerp(Math.min(G.W, G.H) * .42, Math.hypot(G.W, G.H) * .55, k), c = this.rest() < M_WARN ? [255, 140, 110] : [150, 205, 255];
      ctx.globalAlpha = 1; ctx.beginPath(); ctx.rect(0, 0, G.W, G.H); ctx.arc(G.W / 2, G.H / 2, R, 0, TAU, true);
      ctx.fillStyle = rgb([4, 10, 22], (.12 + .3 * (1 - k)) * al); ctx.fill('evenodd');
      ring(G.W / 2, G.H / 2, R, c, (.2 + .2 * (1 - k)) * al, 1.5, [6, 8]);
    }
    if (!G.prev) { hudTask(al, this.tk, `${G.W < 520 ? '' : 'УРОВЕНЬ 6 · '}ГЛАВА ${Math.max(1, Math.floor(this.chap))} ИЗ ${M_CHN}`, this.steps(), this.stars, 'Первичный бульон готов'); this.drawCount(al); }
    // проверка главы: отсчёт и плашка времени и счёта посреди кадра (core.js Exam)
    const EC = M_CH[this.exRun ? this.exRun.ch : this.exCh];
    if (EC && EC.k && !G.prev && !Spot.on && !Cine.stop) Exam.draw(this, Exam.hud(this, this.exSpec(EC.k)), EC.n, G.W / 2, G.H / 2, 70, Math.max(G.H * .2, (G.taskY || 150) + 28));
    // стрелки у края — к свободным тяжёлым атомам рядом за кадром (C, N, O, P, S): их не видно, а шагу они нужны (урок 129)
    if (!G.prev && this.doneAt === null) edgeArrows(this.m.filter(m => !m.dead && m.atoms.length === 1 && m.atoms[0].el !== 'H' && m.atoms[0].el !== 'He' && inRef(m.x, m.y, 20)).map(m => [m.x, m.y, m.atoms[0].el, /** @type {RGB} */ (mixc(CHEM[m.atoms[0].el].c, [255, 255, 255], .35))]), 3);
    // облако сжимается: сколько осталось (последние M_WARN с — красным, мигает) — над лавкой, как срок звезды
    if (this.doneAt === null && !G.prev) {
      const r = Math.max(0, this.rest()), fz = this.frozen(), hot = r < M_WARN && !fz, y = aboveShop() - 6, w = Math.min(240, G.W * .5), f = clamp(r / this.life, 0, 1);
      const c = hot ? [255, 140, 110] : [150, 205, 255], a = al * (r < 10 && !fz ? .6 + .4 * Math.sin(G.T * 8) : 1);
      label(fz ? `вызов: часы облака стоят · ${fmtClock(r)}` : `облако сожмётся в звезду через ${fmtClock(r)}`, G.W / 2, y, hot ? 16 : 14, c, .9 * a, 800);
      ctx.globalAlpha = 1; ctx.fillStyle = rgb([255, 255, 255], .14 * al); ctx.fillRect(G.W / 2 - w / 2, y + 11, w, 4);
      ctx.fillStyle = rgb(c, .85 * a); ctx.fillRect(G.W / 2 - w / 2, y + 11, w * f, 4);
    }
    hudBanner(this.banner, 'УРОВЕНЬ 6 · миллиард лет после Большого взрыва', 'Молекулы', 'сцепляй атомы в молекулы и открывай законы, которые собирают их сами', al, 'атомы → молекулы → первые кирпичики жизни');
    ctx.globalAlpha = 1;
  },
  // «Во Вселенной»: готовые соединения в мире сейчас — по каталогу (known: насыщенная молекула той же формулы и строения)
  inWorld() {
    /** @type {Record<string, number>} */
    const n = {};
    for (const mol of this.m) if (!mol.dead && mol.atoms.length > 1 && !this.freeSlots(mol)) { const c = this.known(mol); if (c) n[c.f] = (n[c.f] || 0) + 1; }
    return n;
  },
  // строки счётчика: открытые соединения в порядке каталога, без H₂ (его не варят, «не в счёт»); больше max —
  // остаются те, что сейчас есть в мире. Цвет — главного тяжёлого атома (P, S, N, O, C), осветлён: углерод на тёмном не виден
  /** @param {number} [max] */
  countRows(max = M_CNT) {
    const n = this.inWorld();
    // HPO₃ и H₂S — первыми и всегда: их ждёт финал (стояли последними, на узком экране не влезали; урок 128)
    const ps = (/** @type {{ f: string }} */ x) => x.f === PHOS || x.f === SULF;
    let L = COMP.filter(x => x.f !== 'H₂' && this.found.includes(x.f));
    L = [...L.filter(ps), ...L.filter(x => !ps(x))];
    // только что кончилось — строка ещё держится COUNT_FL с: «−1» до нуля видно (урок 141)
    const flash = (/** @type {{ f: string }} */ x) => { const r = Counts.of === G.stage ? Counts.last.get('m:' + x.f) : null; return !!r && (r.n > 0 || (r.d < 0 && G.T - r.t < COUNT_FL)); };
    if (L.length > max) L = L.filter(x => n[x.f] || ps(x) || flash(x));
    return L.slice(0, max).map(x => {
      const el = ['P', 'S', 'N', 'O', 'C'].find(e => /** @type {Record<string, number>} */ (x.c)[e]) || 'H';
      return { k: 'm:' + x.f, sym: x.f, c: /** @type {RGB} */ (mixc(CHEM[el].c, [255, 255, 255], .45)), n: n[x.f] || 0, seen: true };
    });
  },
  // под #sub («облако · T ≈ 30 K»); карточка задания ближе к краю, чем ширина столбика, — под карточку (как leftTop «Частиц»)
  /** @param {number} al */
  drawCount(al) {
    if (!G.started) return;
    const narrow = G.W < 520 || G.H < 640, rows = this.countRows(narrow ? M_CNT_N : M_CNT); if (!rows.length) return;
    const x0 = (G.W - Math.min(440, G.W - 24)) / 2, under = x0 < 170 && G.T - (G.taskAt ?? -9) < .2;
    Counts.draw('ВО ВСЕЛЕННОЙ', rows, 16, under ? G.taskY + 14 : 56, al);
  },
  showCodex() { return false; },
  // новое понятие — стоп-кадр (раз за игру, очередь Spot) @param {any} o @param {string} t @param {string} sub
  spot(o, t, sub) { Spot.show(o, t, sub, Math.max(o.R || 0, 6) * 2); },
  spotOk() { return this.doneAt === null; },
  viewR() { return M_VIEW; },
  hud() { return { title: '', sub: `облако · T ≈ 30 K${this.starN ? ` · из твоих звёзд: ${this.starN}` : ''}`, lines: [], goal: '', laws: [] }; },
};
