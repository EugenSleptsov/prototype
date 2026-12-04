"use strict";
/* Уровень 5. Атомы — туманность сверхновой расширяется и остывает, её ионы одеваются электронами.
   Это не космологическая рекомбинация (она была через 380 000 лет, до звёзд — мост на «Звёздах»):
   здесь ионы C, N, O и захваченные выбросом H и He ловят электроны в остывающем остатке.
   Материал — ядра со «Звёзд» (C, N, O, гелий, водород); при запуске отсюда — набор по умолчанию.
   Физика (упрощённо):
   - ион с зарядом Q = Z − (пойманные электроны) притягивает электроны (кулон);
   - садится только холодный электрон: горячий пролетит мимо, ждать бесполезно;
   - электроны горячие и быстрые; туманность остывает, они медленнеют (зачерпнуть легче), но сами не садятся;
   - упрощение: линия и энергия ионизации — по элементу, как у нейтрального атома (у O⁵⁺ на деле выше, чем у O);
   - оболочки: первые два электрона — K, их жёсткий свет не берёт (сотни эВ); гелий весь такой (24,6 эВ и 54 эВ),
     внешние (L) и водород — уязвимы (11–15 эВ); жёсткий УФ здесь 11–24 эВ;
   - свечение — ионизованный газ светится (линии рекомбинации, Hα): пока ионы голые, туманность горячая и светится;
     нейтральная — тёмный холодный газ, где соберутся молекулы (не «туман на свободных электронах»: это физика
     реликтового света через 380 000 лет, а туманность сверхновой разрежена — свет сквозь неё и так проходит).
   Лукошко лептонов (просьба автора 30.11, урок 78; раньше электрон тормозил след, а ловил ион кулоном — притяжение
   разгоняло заторможенный электрон мимо порога захвата, и руками C, N, O не одевались вовсе): лукошко — в центре экрана, это ты.
   Глагол 1 — сеть (зарядка, как поле детектора в «Частицах»): зажал мимо лукошка — под пальцем сеть, радиус растёт ступенями;
   электроны в ней кружат, отпустил — летят в лукошко; луч УФ в сети рассеивается. Улучшения за ✦: лукошко больше, сеть шире.
   Глагол 2 — клик (тап по ◉): горсть из лукошка на голые ионы в круге вокруг него (ближние — первыми, каждому сколько
   не хватает); подпись у лукошка заранее пишет «C⁴⁺ +4 → C». Лукошко идёт за курсором, как детектор в «Частицах». Одела ион до конца —
   вспышка его спектральной линии, розовое свечение вокруг гаснет; одна горсть одела два иона и больше — дуплет.
   Исследование «Рекомбинация»: Вселенная одевает ионы H и He сама, электрон за электроном (до REC_TOP), туманность тает без тебя.
   Тяжёлые C, N, O, P, S закон не трогает (выбор автора 01.12, урок 94): одевал их до Z − 1, и в счёт они уже не шли.
   Необязательный закон «Разлёт туманности» (ключ 'red', после первого перечёркнутого луча): туманность расширяется
   и редеет — часть УФ уходит из неё мимо атомов, безвредно (и приносит ✦ в строку Вселенной).
   Мир без края: ионы — ядра твоей сверхновой там, куда их вынесло; Вселенная приносит ионы, электроны и свет из-за края кадра.
   Прошлый уровень весом (второе ревью №6): C, N, O, которых твоя звезда не выковала, — не подарок на старте, а пыль
   соседних сверхновых: первая — через DUST_T, потом реже своих (DUST_K); строка на старте — что из твоей звезды.
   Финал — охота, а не ожидание (№12): выше REC_TOP приток из-за края нейтрален, как твой кадр (дрейф не откатывает),
   выше HUNT_AT голые ионы в счёте доли отмечены, за краем — стрелки.
   Другой конец (урок GDD 50): с охоты или с A_LATE — часы A_COOL; не успел по счётчикам — туманность остыла сама, без бонуса.
   Главы по оболочкам (REVIEW_LEVELS_4_8 А1–А3, А5): 1 «Водород и гелий» → проверка «Улов», 2 «K-оболочка» → «Волна»,
   3 «Третья оболочка» → финал «Ударная волна»; проверки — общий поток core.js Exam, волны УФ растут по главам. */
// обзор; ионы Вселенной: плотность и предел в кадре; электронов в кадре — не больше
const A_RED = 25, RED_P = .55; // «Разлёт туманности»: цена и доля УФ, которая уходит сама
// лукошко лептонов: сколько вмещает; сколько в нём на старте (и ещё кузница «Частиц»); сколько летит до него зачерпнутый
// электрон (с)
const BK_CAP = 30, BK_START = 8, BK_FLY = .4;
// горсть: где рассыпается (радиус вокруг точки остановки, мир); сколько летит электрон горсти до иона (с)
const HF_R = 3.2, SEAT_T = .3;
const REC_RATE = 4; // «Рекомбинация»: столько электронов в секунду Вселенная сажает на ионы H и He сама (пока нейтральных меньше REC_TOP)
// Течения туманности (автор 02.12, урок 116: «не нравится, что все атомы статичны»): по тору — вихри (FLOW_V — скорость на
// радиусе вихря, их по одному на FLOW_A единиц площади тора, радиус VORT_R), ион тянется к скорости течения за 1/FLOW_K с.
// Голый ион горячий — мечется (дрожь ION_JIT + ION_HOT·Q/Z), одетый спокоен и в кадре липнет к одетым соседям
// (ближе CLUMP_R — тянет с CLUMP_A, ближе CLUMP_MIN — отталкивает): туманность кучкуется туда, где соберутся молекулы
const FLOW_V = .9, FLOW_K = 1.2, FLOW_A = 1500, VORT_R = [6, 9], ION_JIT = .25, ION_HOT = .9, CLUMP_R = 2.5, CLUMP_A = .3, CLUMP_MIN = 1.2;
// Электронные облака (автор 02.12: «в этих зонах больше электронов, но их надо искать по карте»): до CLOUD_N пятен
// холодных медленных (CLOUD_V) электронов радиуса CLOUD_R; в облаке запас CLOUD_RES, на виду живут до CLOUD_LIVE разом.
// Облако плывёт с течением; истощилось — гаснет, новое — через CLOUD_GAP с на CLOUD_D от тебя (за кадром).
// «Чутьё облаков» (CLOUD_COST ✦) — стрелки у края к облакам; без него облако ищут глазами
const CLOUD_N = 3, CLOUD_RES = [30, 40], CLOUD_LIVE = 14, CLOUD_R = 3.5, CLOUD_V = 1.2, CLOUD_GAP = [30, 45], CLOUD_D = [25, 55], CLOUD_COST = 20, CLOUD_REF = .35; // CLOUD_REF — раз в столько секунд облако на виду доливает электрон
const CLOUD_C = [150, 225, 255];
// Волна УФ (урок 116): УФ туманности гаснет к ~88-й секунде, и поздний уровень был без угрозы. Вспыхивает соседняя звезда:
// UVW_WARN с мигает край, откуда придёт, потом параллельные лучи поперёк кадра за UVW_DUR с.
// Волна опасна (автор 02.12, урок 145): бьёт и одетых целиком (водород тоже; гелий и K-оболочку свет не берёт), сбитый атом
// уходит из счёта, пока его не доодели.
// Волны растут по главам, как антивещество в «Частицах» (REVIEW_LEVELS_4_8 А2): в главе 1 их нет; глава 2 — первая через
// UVW_T0 с после ленты, с одной стороны, UVW_N[0] лучей, раз в UVW_GAP с; глава 3 — с двух сторон разом, UVW_N[1] лучей с каждой,
// раз в UVW_GAP3 с. На проверке и её отсчёте своих волн нет («Волна» шлёт свои)
const UVW_T0 = 20, UVW_GAP = [28, 40], UVW_GAP3 = [18, 26], UVW_WARN = 3, UVW_N = [16, 20], UVW_DUR = 1;
// «Улов», проверка главы 1: A_UL_T с у облака с запасом A_UL_RES; электрон в сети на отпускании — очко, сеть подряд (следующая
// не позже A_UL_GAP с) — комбо: каждые A_UL_STEP подряд множитель +1 до ×A_UL_MUL, пустая сеть — с начала; ✦ = счёт / A_UL_PAY
const A_UL_T = 30, A_UL_RES = 90, A_UL_GAP = 4, A_UL_STEP = 2, A_UL_MUL = 3, A_UL_PAY = 8;
// «Волна», проверка главы 2: A_WV_T с, волна раз в A_WV_GAP с (третья и дальше — с двух сторон); перечёркнутый луч волны — очко,
// в конце — по очку за твой целый атом в кадре (не гелий), которого волна не задела
const A_WV_T = 30, A_WV_GAP = 7;
// «Ударная волна», финал главы 3: фронт проходит кадр за A_SH_T с; впереди — сгусток выброса, A_SH_N голых тяжёлых ядер.
// За фронтом электроны не садятся, недоодетый теряет всё сверх K-оболочки; целый атом рукой до фронта — очков по Z; ✦ = счёт / A_SH_PAY
const A_SH_T = 35, A_SH_N = 8, A_SH_PAY = 2;
// Главы по оболочкам (автор 04.12: «Звезды, атомы, молекулы, органика и мир рнк заметно проседают по наполнению и разнообразию
// механик по сравнению с Частицы, Адроны, Ядра»; REVIEW_LEVELS_4_8 А1): глава — новая оболочка, .5 — проверка тем же умением
// на счёт (общий поток core.js Exam, рекорд LB по ключу exam)
/** @type {Record<number, { n: string, line: string, k?: string, exam?: string }>} */
const A_CH = {
  1: { n: 'Водород и гелий', line: 'Туманность твоей сверхновой горячая, ядра в ней голые. Лови электроны сетью и рассыпай горстью на ионы. Начни с простых: водороду нужен один электрон, гелию два' },
  1.5: { n: 'Улов', line: `${A_UL_T} секунд у электронного облака. Лови сетью: каждый электрон в лукошке очко. Сеть подряд без пустого улова идёт с комбо. Полное лукошко не держит лишнее: рассыпай горсть`, k: 'ul', exam: 'a.ul' },
  2: { n: 'K-оболочка', line: 'Давай добавим тяжёлые: углерод, азот, кислород. Первые два электрона садятся в ближний слой, K-оболочку: его жёсткий свет не выбивает. И соседние звёзды начинают бить волнами УФ' },
  2.5: { n: 'Волна', line: `${A_WV_T} секунд соседние звёзды бьют волна за волной. Лови лучи сетью: каждый перечёркнутый луч очко. В конце каждый твой целый атом в кадре, кроме гелия, ещё очко`, k: 'wv', exam: 'a.wv' },
  3: { n: 'Третья оболочка', line: 'Фосфор и сера тяжелее: два слоя полны на 2 и 8 электронов, остальные садятся в третий, дальше от ядра. Им нужна большая горсть. Волны теперь бьют с двух сторон и чаще' },
  3.5: { n: 'Ударная волна', line: 'Тебя догоняет ударная волна сверхновой. За её фронтом газ снова горячий: электроны там не садятся, а недоодетые ионы их теряют. Одевай атомы, пока фронт не дошёл: за целый атом столько очков, сколько в нём электронов', k: 'sh', exam: 'a.sh' },
};
const A_CHN = 3, A_CALM = 4; // глав; понятие «по случаю» ждёт спокойного момента: между главами или A_CALM с после ленты (урок 192)
// счётчики по главам: H и He — глава 1, C, N, O — 2, P и S — 3. Закрытый счётчик главы держится: волна позже его не открывает
/** @type {Record<number, number[]>} */
const A_GRP = { 1: [1, 2], 2: [6, 7, 8], 3: [15, 16] };
Object.assign(EXAM_U, { 'a.ul': 'очков', 'a.wv': 'очков', 'a.sh': 'очков' }); // единицы рекордов проверок
const A_SPARSE = .7; // в кадре меньше этой доли обычного числа ионов — пустота: недостающие считаются голыми
const REC_TOP = .8; // «Рекомбинация» нейтрализует сама лишь до этой доли (цель уровня — атомы для молекул, урок 82)
const A_REFM = 4; // доля нейтральных — по ионам кадра-эталона и ещё на столько за его краем (там ионы есть, но не видны)
const HUNT_AT = .75, HUNT_N = 4; // нейтральных больше — голые ионы в счёте доли отмечены (за краем кадра — стрелки, не больше HUNT_N)
// уровень не бесконечный (игрок: «набрать 90 невозможно, остаюсь на 80»): с охоты (HUNT_AT) или с A_LATE с — часы A_COOL с,
// потом туманность остывает сама — конец без бонуса уровня; цель — счётчики атомов, одетые атомы идут в «Молекулы», голые ионы — нет.
// Охота включает часы не раньше A_EARLY с (REVIEW_NEON_4 §4 п. 9, решение автора: быстрый игрок доходил до 75 % за 28–54 с,
// и часы подгоняли именно его); пока часы идут, голые ионы отмечены и ниже HUNT_AT — со стрелками за край
const A_LATE = 240, A_COOL = 90, A_COOL_MAX = 90, A_EARLY = 120;
// C, N, O не из твоей звезды — пыль соседних сверхновых: первая через DUST_T с, потом — доля DUST_K от своих;
// пропала из виду, а элемент ещё не одет — следующая через DUST_GAP с (уровень проходим и без твоей звезды)
const DUST_T = 25, DUST_K = .3, DUST_GAP = 15;
const A_VIEW = 14.5, A_DENS = .025, A_CAP = 40, A_ECAP = 45, A_COST = 30;
// сеть (зарядка, как поле детектора в «Частицах»; просьба автора 30.11): зажал мимо лукошка — под пальцем сеть, радиус растёт
// до NET_R[уровень]; пойманные электроны кружат в ней, отпустил — летят в лукошко. Сеть рассеивает УФ
// радиус растёт плавно (NET_R0 + NET_GROW·t) до NET_R[уровень]; шире NET_SAFE сеть срывает электроны с одетых ионов внутри
// (NET_KNOCK·(r − NET_SAFE) в секунду на ион; гелий и закрытую K-оболочку не трогает): широкая сеть ловит больше, но опасна
const NET_R0 = 1, NET_GROW = 1.3, NET_SAFE = 3.2, NET_KNOCK = .5;
const NET_R = [2, 3, 4, 5, 6], NET_LV0 = 3, TAP_T = .25, BK_SPD = 12; // TAP_T — короче этого нажатие — клик (горсть); BK_SPD — скорость лукошка за курсором
const UPS = ['cap', 'net', 'cold', 'sense']; // улучшения в лавке (не законы)
const SHOP_N = 2, SHOP_CD = 20; // лавка постепенно (урок 167): до «Рекомбинации» только она, потом столько сразу и новое не чаще, с
// улучшения за ✦ (петля: собрал → одел → ✦ → лукошко больше, сеть шире): цена ступени
const UP_COST = [15, 30, 50], UP_CAP = 10;
// стратегия лукошка (автор 30.11: «собрал/отдал, никакой стратегии»): недоодетый C, N, O теряет внешний e⁻ раз в PART_T с
// (и жёсткий свет бьёт только по недоодетым), одетый целиком держит; запас лукошка утекает — BK_LEAK от запаса в секунду
// (полнее — быстрее), «Лукошко холоднее» — утечка ×LEAK_UP за ступень. Копить горсть на целый O — или нести сразу
const PART_T = 7, BK_LEAK = .02, LEAK_UP = .6;
const AT_EL = { 1: ['H', [235, 235, 240]], 2: ['He', [200, 250, 255]], 3: ['Li', [200, 120, 255]], 6: ['C', [150, 150, 165]], 7: ['N', [110, 145, 255]], 8: ['O', [250, 95, 80]], 15: ['P', [255, 160, 60]], 16: ['S', [250, 230, 70]] };
const atSym = Z => (AT_EL[Z] || [elemOf(Z)[0]])[0];
const atCol = Z => (AT_EL[Z] || [0, [220, 220, 230]])[1];
// символ с зарядом: O, O⁺, O³⁺
const ionSym = (Z, ne) => { const Q = Z - ne; return atSym(Z) + (Q > 0 ? (Q > 1 ? sup(Q) : '') + '⁺' : ''); };
// тяжёлые из звезды: C, N, O и фосфор с серой (горение кислорода, автор 30.11: «фосфор и серу где-то надо создать»)
const AT_HV = [6, 7, 8, 15, 16];
const AT_NEED = [1, 2, ...AT_HV]; // какие атомы собрать: H, He, C, N, O, P, S
// сколько одеть (владелец: «5/5 — очень мало, хочется больше взаимодействий, больше результатов»; было по одному атому):
// H и He — AT_HHE; C, N, O — сколько их принесла твоя звезда, но не меньше цели «Звёзд» (ST_NEED) и не больше AT_HMAX.
// Не выковала или выковала меньше — недостающие несёт пыль соседних сверхновых (dustTick); с титула — цель «Звёзд»
const AT_HHE = /** @type {Record<number, number>} */ ({ 1: 10, 2: 5 }), AT_HMAX = 8, AT_SPARE = 3;
/** цель «Звёзд» по элементу (C, N, O, P, S; ядро ³¹P — '15,16') @param {number} Z */
const AT_SKEY = /** @type {Record<number, string>} */ ({ 15: '15,16', 16: '16,16' });
const atStarNeed = Z => ST_NEED[AT_SKEY[Z] || `${Z},${Z}`] || 1;
// доля в процентах — вниз: 89,66 % — это 89, не «90 из 90» при незасчитанном шаге (REVIEW_NEON_4 «Атомы» №7)
/** @param {number} n */
const aPct = n => Math.floor(n * 100 + 1e-9);
// УФ летит медленнее видимого — успеть перечеркнуть; первые UV_T0 с его нет
const UV_V = 13, PH_V = 22, UV_T0 = 6;
// спектральная линия элемента (вспышка, когда ион одет до конца): Hα, He D₃, Li, C, N, зелёная линия O
const AT_SPEC = { 1: [255, 80, 95], 2: [255, 235, 120], 3: [255, 90, 60], 6: [120, 200, 255], 7: [150, 120, 255], 8: [90, 255, 160], 15: [255, 180, 90], 16: [255, 245, 120] };
const atSpec = Z => AT_SPEC[Z] || [255, 255, 255];
// сколько эВ нужно, чтобы выбить внешний электрон из основного состояния (по нейтральному атому — упрощённо):
// K-оболочка (первые два) у C/N/O — сотни эВ, гелий — 24,6 (He⁺ — 54): жёсткий свет здесь до 24 эВ их не берёт
const AT_IE = { 1: 13.6, 3: 5.4, 6: 11.3, 7: 14.5, 8: 13.6, 15: 10.5, 16: 10.4 };
const ionE = (Z, ne) => Z === 2 || (Z > 2 && ne <= 2) ? Infinity : AT_IE[Z] ?? 12;
const UV_C = [215, 190, 255];

const Atoms = {
  key: 'atoms', name: 'Атомы', bg: [10, 14, 42], // управление как в «Частицах»: лукошко идёт за курсором, зажать — сеть, клик — горсть
  controls: 'Лукошко идёт за мышью · зажать: сеть ловит электроны и гасит УФ · отпустить: улов в лукошко · клик: горсть на голые ионы',
  gest() { return { obj: 'клик: отдать электроны голым ядрам в круге', empty: 'зажать: сеть ловит электроны, отпустить: улов в лукошко', map: isTouch() ? 'палец ведёт лукошко' : 'лукошко идёт за мышью' }; },
  alien: /** @type {number[]} */ ([]), // C, N, O не из твоей звезды (enter)
  pourR() { return NET_R[this.netLv() - 1]; }, // круг горсти: голые ионы в нём одевает клик (шире сеть — шире и он)
  // что сядет, если кликнуть сейчас: подпись у лукошка «C⁴⁺ +4 → C · …»
  pourPlan() {
    const P1 = this.plan(this.bk.x, this.bk.y, this.bk.n, this.pourR());
    if (!P1.length) return null;
    const full = P1.filter(([io, k]) => io.ne + (io.pend || 0) + k >= io.Z).length;
    const txt = P1.slice(0, 3).map(([io, k]) => { const h = io.ne + (io.pend || 0), left = io.Z - h - k; return `${ionSym(io.Z, h)} +${k}${left <= 0 ? ` → ${atSym(io.Z)}` : ` (не хватит ${left})`}`; }).join(' · ') + (P1.length > 3 ? ' …' : '');
    return { label: txt, c: full ? [170, 255, 210] : [255, 225, 150] };
  },
  // кого одеть горстью из n электронов у точки (x, y): голые ионы в HF_R, ближние — первыми, каждому сколько не хватает
  // (с теми, что к нему уже летят) — [[ион, сколько]]
  /** @param {number} x @param {number} y @param {number} n @param {number} [r] */
  plan(x, y, n, r = HF_R) {
    const T = this.ions.filter(i => !i.dead && i.ne + (i.pend || 0) < i.Z && Math.hypot(torD(i.x - x), torD(i.y - y)) < r && !this.hotAt(i.x, i.y)) // за фронтом ударной волны не садятся
      .sort((u, v) => Math.hypot(torD(u.x - x), torD(u.y - y)) - Math.hypot(torD(v.x - x), torD(v.y - y)));
    const L = []; for (const io of T) { if (n <= 0) break; const k = Math.min(n, io.Z - io.ne - (io.pend || 0)); n -= k; L.push([io, k]); }
    return L;
  },
  // клик: горсть берёт из лукошка ровно столько, сколько сядет на голые ионы в круге; некому — электроны остаются
  pour() {
    const b = this.bk, r = this.pourR(), n = this.plan(b.x, b.y, b.n, r).reduce((s, [, k]) => s + k, 0);
    if (!b.n) { this.float(b.x, b.y - 1.5, 'лукошко пусто: зажми, поймай электроны', [215, 220, 235], 13); Sfx.play('fizzle'); return; }
    if (!n) { this.float(b.x, b.y - 1.5, this.hotAt(b.x, b.y) ? 'за фронтом газ горячий: электроны не садятся' : 'в круге нет голых ионов', [215, 220, 235], 13); Sfx.play('fizzle'); return; }
    b.n -= n; this.st.throws++;
    this.burst({ x: b.x, y: b.y, n, r });
  },
  // горсть встала: рассыпается на голые ионы вокруг; лишние (ионы ушли, их одела Вселенная) разлетаются горячими
  /** @param {{x: number, y: number, n: number, r?: number}} h */
  burst(h) {
    // дуплет — только по ионам, что ещё не теряли электрон: сорвал сетью и одел обратно — не заслуга (урок 125)
    const L = this.plan(h.x, h.y, h.n, h.r), used = L.reduce((s, [, k]) => s + k, 0), done = L.filter(([io, k]) => !io.nk && io.ne + (io.pend || 0) + k >= io.Z).length;
    for (const [io, k] of L) { io.pend = (io.pend || 0) + k; for (let j = 0; j < k; j++) this.fe.push({ x0: h.x, y0: h.y, x: h.x, y: h.y, io, t: -j * .07 }); }
    fxRing(h.x, h.y, .3, [170, 255, 210], h.r || HF_R, .45);
    for (let j = used; j < h.n; j++) { const a = Math.random() * TAU, v = this.vth(); this.el.push({ x: h.x, y: h.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, k: 1, slow: 0, brk: .6, by: null, age: 1 }); }
    this.st.lost += h.n - used;
    if (h.n > used) this.float(h.x, h.y - .6, `${h.n - used} e⁻ некуда сесть: разлетелись`, [255, 190, 150], 12);
    if (done >= 2) { const p = 3 * (done - 1); this.kn += p; this.st.multi = Math.max(this.st.multi, done); this.float(h.x, h.y - 1.2, `${done === 2 ? 'дуплет' : `${done} иона одной горстью`} +${p} ✦`, [255, 215, 110], 15); }
  },

  enter(prev) {
    this.t = 0; this.clock = 0; this.Ta = 1; this.deepT = 0; this.ions = []; this.el = []; this.ph = []; this.tr = []; this.floats = [];
    this.kn = 0; this.uni = []; this.uniOff = new Set(); this.spent = 0; this.rs = { rec: 0, red: 0 }; this.banner = -1.5; this.tk = {}; this.doneAt = null; this.endCd = -1;
    this.failed = false; this.coolAt = null; this.coolLen = A_COOL; this.nEnd = null; this.aEnd = null; // coolAt — когда пошли часы остывания; nEnd, aEnd — доля и атомы на конце
    this.offer = []; this.offerT = SHOP_CD; this.advanced = false; this.cheated = false; this.seenN = new Set(); this.dressed = { 1: 0, 2: 0, 6: 0, 7: 0, 8: 0, 15: 0, 16: 0 }; this.dnOwn = 0; this.phT = 0; this.was = false; this.stroke = 0; this.net = null; this.up = { cap: 0, net: 0, cold: 0, sense: 0 };
    this.fe = []; this.recT = 0; // электроны горсти, что летят к своему иону; накопитель закона
    // scoop — зачерпнуто росчерком, throws — горстей брошено, multi — больше всего ионов, одетых одной горстью
    this.st = { scoop: 0, ionized: 0, best: 0, cut: 0, shield: 0, held: 0, throws: 0, multi: 0, lost: 0, ups: 0, knocked: 0, kHand: 0 }; this.caps = { hand: 0, auto: 0 }; this.msgs = new Set(); // kHand — ближних слоёв тяжёлым закрыто рукой
    // главы и проверки (core.js Exam): глава, ждёт ли новая глава ленты, когда была лента; отсчёт, идущая проверка, итоги;
    // frz — секунды, когда часы остывания стоят (свободная игра перед проверкой, её экран, отсчёт и сама проверка);
    // shut — закрытые счётчики глав (A_GRP); front — фронт ударной волны на финале; exW — волн «Волны», wvSv — уцелевшие на ней
    this.chap = 0; this.chPend = false; this.chapAt = -99; this.praised = 0; this.exCh = 0; this.exT = 0; this.exRun = null; this.exRes = {}; this.exShow = null;
    this.frz = 0; this.shut = new Set(); this.front = null; this.exW = 0; this.wvSv = null;
    P.vx = P.vy = 0; if (!prev) P.x = P.y = 0;
    this.bk = { x: P.x, y: P.y, vx: 0, vy: 0, n: 0, dead: false, fl: -9 }; // лукошко: в центре экрана (update), fl — когда в него упал электрон (вспышка)
    this.zc = { x: P.x, y: P.y }; // туманность считается здесь, на месте сверхновой, а не там, куда уехала карта (REVIEW_DESIGN 5.4)
    // и её размеры — на входе: поворот телефона менял кадр-эталон (половины W/2 и H/2 меняются местами), и зона счёта
    // поворачивалась по миру — доля прыгала 77,8 → 100 % (REVIEW_NEON_4 «Атомы» №2)
    this.zh = halfView(Math.max(100, Math.min(G.W, G.H)) / 2 / A_VIEW);
    this.fromStars = !!(prev && prev.o); this.alien = []; this.dustAt = {};
    // ионы — ядра со «Звёзд», каждое там, куда его вынесла сверхновая, и с той же скоростью (структура ядра больше не видна — голый ион)
    if (prev && prev.o) for (const o of prev.o) {
      if (o.dead || o.Z < 1) continue;
      if (o.Z === 4) { // ⁸Be — уже два гелия, разлетаются из той же точки
        for (const s of [1, -1]) this.ions.push(Object.assign(this.ion(2, o.x + .15 * s, o.y, 1), { vx: o.vx + .6 * s, vy: o.vy, mine: true, src: s > 0 ? o : null }));
        continue;
      }
      this.ions.push(Object.assign(this.ion(o.Z, o.x, o.y, 1), { vx: o.vx, vy: o.vy, mine: true, src: o }));
      // тяжёлое ядро звезды — образец: ионов ×CARRY_K рядом (твои, ✦ вдвое; в цель уровня не идут — цель по самой звезде)
      if (o.Z >= 6 && o.mine) for (const [x, y] of carryAt(o.x, o.y, .8, CARRY_K.atoms - 1)) this.ions.push(Object.assign(this.ion(o.Z, x, y, 1), { vx: o.vx + randn() * .2, vy: o.vy + randn() * .2, mine: true, cp: true }));
    }
    // с нуля — набор по умолчанию в кадре
    if (!prev) for (const Z of [...AT_HV.flatMap(Z => Array(atStarNeed(Z)).fill(Z)), 2, 2, 2, ...Array(14).fill(1)]) { // тяжёлых — по цели «Звёзд»
      const at = beyondPos(zoomFor(this), 0, true); if (at) this.ions.push(this.ion(Z, at[0], at[1], -Math.random()));
    }
    // C, N, O, что выковала твоя звезда (mine); прочие тяжёлые — чужие: придут пылью соседних сверхновых, позже и реже
    // (с титула звезды не было — набор по умолчанию, чужих нет)
    this.own = this.fromStars ? AT_HV.filter(Z => this.ions.some(i => i.mine && i.Z === Z)) : AT_HV.slice();
    this.alien = AT_HV.filter(Z => !this.own.includes(Z));
    // сколько одеть: тяжёлых — сколько принесла звезда (ownN), в пределах [цель «Звёзд», AT_HMAX]; H и He — AT_HHE
    this.ownN = /** @type {Record<number, number>} */ ({}); for (const Z of AT_HV) this.ownN[Z] = this.fromStars ? this.ions.filter(i => i.mine && !i.cp && i.Z === Z).length : 0;
    this.need = /** @type {Record<number, number>} */ ({ ...AT_HHE }); for (const Z of AT_HV) this.need[Z] = clamp(this.ownN[Z], atStarNeed(Z), AT_HMAX);
    // ионы Вселенной — за краем кадра; каждого нужного атома — хотя бы по одному (чужой тяжёлый — нет: он придёт пылью).
    // Мир — тор: ионы по плотности A_DENS во всём торе, за кадром масштаба z1 (камера отъедет — не на глазах)
    const z1 = zoomFor(this), want = popWant(A_DENS, A_CAP, z1), L = torL(this), [fw, fh] = halfView(z1);
    for (let k = 0; this.ions.length < want && k < want * 3; k++) { const at = beyondPos(z1, 1, false); if (at) this.ions.push(this.ion(this.cosmicZ(), at[0], at[1], 1)); }
    for (let n = torWant(A_DENS, L) - this.ions.length; n > 0; n--) {
      let x = cam.x, y = cam.y; for (let k = 0; k < 24; k++) { x = cam.x + rnd(-L / 2, L / 2); y = cam.y + rnd(-L / 2, L / 2); if (Math.abs(x - cam.x) > fw + 1 || Math.abs(y - cam.y) > fh + 1) break; }
      this.ions.push(this.ion(this.cosmicZ(), x, y, 1));
    }
    for (const Z of AT_NEED) if (!this.alien.includes(Z) && !this.ions.some(i => i.Z === Z)) { const at = beyondPos(z1, 1, false) || [P.x + rnd(-8, 8), P.y + rnd(-8, 8)]; this.ions.push(this.ion(Z, at[0], at[1], 1)); }
    // H и He — в зоне счёта не меньше цели с запасом AT_SPARE: ион из-за края приходит одетым, как туманность вокруг (inflow),
    // и одеть его нельзя — голые H и He на счёт должны быть здесь с начала (C, N, O сверх своих — пылью, dustTick)
    for (const Z of [1, 2]) for (let k = this.ions.filter(i => i.Z === Z && this.inNeb(i.x, i.y)).length; k < this.need[Z] + AT_SPARE; k++) {
      let x = this.zc.x, y = this.zc.y;
      for (let t = 0; t < 24; t++) { x = this.zc.x + rnd(-1, 1) * (this.zh[0] + A_REFM * .8); y = this.zc.y + rnd(-1, 1) * (this.zh[1] + A_REFM * .8); if (!inView(x, y, .5)) break; }
      this.ions.push(this.ion(Z, x, y, 1));
    }
    this.Zsum = this.ions.reduce((s, i) => s + i.Z, 0);
    // строка на старте — что из твоей звезды (с титула звезды не было — молчим)
    const own = this.own.map(Z => `${atSym(Z)} ×${this.ownN[Z]}`).join(', ') + (this.ions.some(i => i.cp) ? ` (в туманности каждого ×${CARRY_K.atoms})` : ''), alien = this.alien.map(atSym).join(', ');
    this.origin = !this.fromStars ? '' : !alien ? `Из твоей звезды: ${own}. Они ценятся вдвое`
      : own ? `Из твоей звезды: ${own} (✦ вдвое). ${alien} она не выковала, их принесёт пыль соседних сверхновых`
        : 'Тяжёлых твоя звезда не выковала, их позже принесёт пыль соседних сверхновых';
    // своих меньше цели «Звёзд» — недостающее несёт пыль: сказать сколько («Атомы» №10)
    this.short = this.own.filter(Z => this.ownN[Z] < this.need[Z]);
    if (this.origin && this.short.length) this.origin += `. Не хватает: ${this.short.map(Z => `${atSym(Z)} ×${this.need[Z] - this.ownN[Z]}`).join(', ')}, их принесёт пыль`;
    for (let i = 0; i < 26; i++) this.spawnE(true);
    // кузница частиц: распады μ и τ, научённые Вселенной, выковали электроны — они уже в лукошке, холодные
    // (G.eRes — снят на выходе из «Частиц» и сохранён: «Продолжить» с «Звёзд» или «Атомов» их не теряет)
    this.eForge = Math.min(E_FORGE, G.eRes || 0);
    this.bk.n = Math.min(this.cap(), BK_START + this.eForge);
    this.stars = pickStars(this.starPool());
    // течения: вихри по всему тору (один — у места сверхновой: движение видно сразу), чередуя направление
    const nv = Math.max(4, Math.round(L * L / FLOW_A));
    this.vort = Array.from({ length: nv }, (_, i) => ({ x: i ? this.zc.x + rnd(-L / 2, L / 2) : this.zc.x + rnd(-4, 4), y: i ? this.zc.y + rnd(-L / 2, L / 2) : this.zc.y + rnd(-4, 4), r: rnd(VORT_R[0], VORT_R[1]), s: (i % 2 ? -1 : 1) * FLOW_V }));
    this.motes = []; // пылинки течения: показывают, куда несёт
    // облака: первое — недалеко от старта (на краю кадра), два — далеко по карте
    this.clouds = []; this.cloudT = rnd(CLOUD_GAP[0], CLOUD_GAP[1]); this.cl = { got: 0, seen: 0 };
    this.addCloud(rnd(8, 10)); for (let i = 1; i < CLOUD_N; i++) this.addCloud(rnd(CLOUD_D[0], CLOUD_D[1]));
    this.wave = null; this.waveAt = Infinity; this.waves = 0; // волны — с главы 2 (tickChapter)
  },
  // ---------- течения ----------
  /** скорость течения в точке: сумма вихрей (по тору), у каждого пик FLOW_V на его радиусе @param {number} x @param {number} y @returns {[number, number]} */
  flow(x, y) {
    let fx = 0, fy = 0; const L = torL(this);
    for (const v of this.vort) {
      const dx = torD(x - v.x, L), dy = torD(y - v.y, L), d2 = dx * dx + dy * dy, r2 = v.r * v.r;
      if (d2 > 9 * r2) continue;
      const k = v.s * Math.exp(.5 - d2 / (2 * r2)) / v.r; fx -= dy * k; fy += dx * k;
    }
    return [fx, fy];
  },
  // пылинки течения у камеры: живут несколько секунд, несутся вихрями — видно, куда несёт ионы
  /** @param {number} dt */
  tickMotes(dt) {
    const [hw, hh] = halfView();
    for (const m of this.motes) { const [fx, fy] = this.flow(m.x, m.y); m.vx = fx; m.vy = fy; m.x += fx * dt; m.y += fy * dt; m.t += dt; }
    this.motes = this.motes.filter(m => m.t < m.life && inView(m.x, m.y, 1));
    while (this.motes.length < 70) this.motes.push({ x: cam.x + rnd(-hw, hw), y: cam.y + rnd(-hh, hh), vx: 0, vy: 0, t: 0, life: rnd(3, 6) });
  },
  // ---------- электронные облака ----------
  /** новое облако на расстоянии d от лукошка @param {number} d */
  addCloud(d) {
    const a = Math.random() * TAU;
    this.clouds.push({ x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, r: CLOUD_R, res: Math.round(rnd(CLOUD_RES[0], CLOUD_RES[1])), age: 0, gone: -1, ph: Math.random() * TAU });
  },
  /** сколько электронов облака сейчас летает в нём @param {any} c */
  cloudLive(c) { let n = 0; for (const e of this.el) if (e.cl === c && !e.dead) n++; return n; },
  /** облака: плывут с течением, на виду держат CLOUD_LIVE электронов из запаса; истощилось — гаснет, новое — по карте @param {number} dt @param {boolean} live */
  tickClouds(dt, live) {
    for (const c of this.clouds) {
      c.age += dt; const [fx, fy] = this.flow(c.x, c.y); c.fx = fx; c.fy = fy; /* электронам облака — то же течение */ c.x += fx * dt; c.y += fy * dt;
      if (c.gone >= 0) { c.gone += dt; continue; }
      const near = inView(c.x, c.y, c.r + 4), n = this.cloudLive(c);
      if (!near) { for (const e of this.el) if (e.cl === c && !e.dead) { e.dead = true; c.res++; } c.full = false; continue; } // ушло из виду — электроны вернулись в запас
      // попало на виду — полное сразу; дальше доливает по электрону раз в CLOUD_REF с: мгновенная доливка отдавала весь
      // запас облака за пару секунд (REVIEW_NEON_6 «Атомы» №10, урок 141)
      let k = n; c.cd = (c.cd || 0) - dt;
      for (; k < CLOUD_LIVE && c.res > 0 && live && (!c.full || c.cd <= 0); k++) {
        if (c.full) c.cd = CLOUD_REF;
        c.res--; const a = Math.random() * TAU, rr = c.r * Math.sqrt(Math.random()), h = Math.random() * TAU;
        this.el.push({ x: c.x + Math.cos(a) * rr, y: c.y + Math.sin(a) * rr, vx: Math.cos(h) * CLOUD_V, vy: Math.sin(h) * CLOUD_V, k: 1, slow: 0, brk: 0, by: null, age: 0, cl: c });
      }
      if (live) c.full = true;
      if (c.res <= 0 && !k) { c.gone = 0; if (live && inView(c.x, c.y, 0)) { this.float(c.x, c.y, 'облако истощилось', CLOUD_C, 12); this.once('cloudGone', `Облако истощилось. Новое ищи по карте${this.up.sense ? '' : ': в лавке есть «Чутьё облаков»'}`); } }
      // впервые на виду — новое понятие (после первой горсти: раньше идёт обучение сети и горсти, одно понятие за раз)
      if (live && this.caps.hand > 0 && inView(c.x, c.y, -1)) { this.cl.seen = 1; this.spot(c, 'Электронное облако', 'здесь холодные медленные электроны:\nсеть берёт их пачкой. Облако истощится,\nновое ищи по карте', c.r, () => c.gone < 0); }
    }
    this.clouds = this.clouds.filter(c => c.gone < 1.5);
    if (this.clouds.filter(c => c.gone < 0).length < CLOUD_N && (this.cloudT -= dt) <= 0) { this.cloudT = rnd(CLOUD_GAP[0], CLOUD_GAP[1]); this.addCloud(rnd(CLOUD_D[0], CLOUD_D[1])); }
  },
  // ---------- волна УФ ----------
  // своя волна главы: глава 2 — одна сторона, глава 3 — две, гуще и чаще (А2); не на проверке и не на её отсчёте
  waveOn() { return this.doneAt === null && this.chap >= 2 && !this.exRun && !Exam.counting(this); },
  /** вспышка соседней звезды (sides — с одной или двух сторон, n лучей с каждой): предупреждение у края, потом лучи @param {number} sides @param {number} n */
  startWave(sides, n) {
    const a = Math.random() * TAU, A = sides > 1 ? [a, a + Math.PI + rnd(-.6, .6)] : [a], W0 = this.wave = { a: A, t: 0, k: 0, n }; this.waves++;
    // пятно — у края экрана с той стороны, на четверть внутрь (не в углу под кнопками)
    const [ex, ey] = edgeAt(P.x + Math.cos(a) * 1e3, P.y + Math.sin(a) * 1e3), [wx, wy] = S2W(G.W / 2 + (ex - G.W / 2) * .62, G.H / 2 + (ey - G.H / 2) * .62);
    this.spot({ x: wx, y: wy }, 'Вспышка соседней звезды', 'с этой стороны придёт волна жёсткого света.\nОна сбивает электроны даже с готовых атомов:\nтакой атом не в счёт, пока не вернёшь электроны.\nЗакрой свои атомы сетью: лучи в ней гаснут', 2.5, () => this.wave === W0 && W0.t < UVW_WARN);
    if (sides > 1 && !this.rs.red) this.once('red2', 'Волны пошли с двух сторон. «Разлёт туманности» в лавке уводит больше половины лучей мимо атомов');
    Sfx.play('overheat');
  },
  /** волна идёт (auto — своя волна главы: пора — начать, прошла — следующая через UVW_GAP своей главы) @param {number} dt @param {boolean} [auto] */
  tickWave(dt, auto = true) {
    if (!this.wave) {
      if (auto && this.clock >= this.waveAt) { const L = this.chap >= 3 ? 1 : 0; this.startWave(L + 1, UVW_N[L]); }
      return;
    }
    // первая волна ждёт своего стоп-кадра (он ждёт, пока отпустишь сеть или сойдёт заставка): сперва объяснение, потом лучи
    const W = this.wave; if (!(W.t < 1 && Spot.q.some(s => s.txt === 'Вспышка соседней звезды'))) W.t += dt;
    const [hw, hh] = halfView(refZ()), [vw, vh] = halfView();
    while (W.t >= UVW_WARN && W.k < W.n && W.t - UVW_WARN >= W.k / W.n * UVW_DUR) {
      const r = W.k + Math.random(); W.k++;
      for (const a of W.a) {
        // фронт: лучи — сразу за краем кадра с той стороны (R — до края по ходу), разброс — во всю ширину кадра поперёк хода (O)
        const dx = Math.cos(a), dy = Math.sin(a), R = Math.max(hw * Math.abs(dx) + hh * Math.abs(dy), vw * Math.abs(dx) + vh * Math.abs(dy)) + 1.5, O = hw * Math.abs(dy) + hh * Math.abs(dx); // ширина — эталон, старт — за краем и экрана (урок 134)
        const o = (-1 + 2 * r / W.n) * O;
        this.ph.push({ x: P.x + dx * R - dy * o, y: P.y + dy * R + dx * o, vx: -dx * UV_V, vy: -dy * UV_V, t: 0, hard: true, E: rnd(11, 24), life: 2 * R / UV_V + .5, wv: true,
          red: this.rs.red && !Uni.off(this, 'red') && Math.random() < RED_P ? rnd(.8, 1.6) : 0 });
      }
    }
    if (W.k >= W.n) { this.wave = null; if (auto) { const G3 = this.chap >= 3 ? UVW_GAP3 : UVW_GAP; this.waveAt = this.clock + rnd(G3[0], G3[1]); } }
  },
  float(x, y, txt, c = [140, 220, 255], sz = 13) { this.floats.push({ x, y, t: 0, txt, c, sz }); Fly.from(x, y, txt); },
  // pend — сколько электронов горсти к нему летят, hN — сколько электронов иона посадил ты (ручная цена — на электрон, а не на ион),
  // kDone — K-оболочка закрыта (награда — раз)
  ion(Z, x, y, age) { return { Z, ne: 0, pend: 0, hN: 0, kDone: false, x, y, vx: randn() * .3, vy: randn() * .3, age, rot: Math.random() * TAU, mine: false, src: null }; },
  /** подсказка словами — один раз за уровень @param {string} k @param {string} txt */
  once(k, txt) { if (!this.msgs.has(k)) { this.msgs.add(k); tipMsg(this.key + ':' + k, txt); } }, // урок — раз за всю игру
  // ион Вселенной: в основном водород и гелий, тяжёлым — по равной доле на C, N и O; чужой (не из твоей звезды) —
  // только после DUST_T и в DUST_K случаев, иначе на его месте водород: не выковал — тяжёлого в туманности меньше
  cosmicZ() {
    const r = Math.random();
    if (r < .68) return 1;
    if (r < .9) return 2;
    const Z = r > .985 ? (r > .993 ? 16 : 15) : [6, 7, 8][Math.min(2, Math.floor((r - .9) / .085 * 3))]; // P и S — редкость
    if (this.alien.includes(Z) && (this.clock < DUST_T || Math.random() >= DUST_K)) return 1;
    return Z;
  },
  // ион из-за края: туманность вокруг нейтральна так же, как твой кадр. До REC_TOP — с «Рекомбинацией» он с долей
  // нейтральных одет целиком (иначе голый); выше REC_TOP — электронов ≈ доля × Z при любом законе: дрейф из-за края
  // не откатывает набранное (раньше 35 % приплывших были голыми, и один O⁸⁺ ронял 85 % → 78 %).
  // Тяжёлый ион из-за края — голый всегда: закон их не одевает, и тяжёлые там никто не одел (урок 94; одетый до Z − 1
  // в счёт уже не шёл, а пыль не шла, пока он «рядом»)
  /** @param {any} io */
  inflow(io) {
    if (io.Z > 2) return io;
    const n = this.neutral();
    if (n > REC_TOP) io.ne = Math.min(io.Z, Math.floor(n * io.Z + Math.random()));
    else if (this.recOn() && Math.random() < n) io.ne = io.Z;
    io.kDone = io.Z > 2 && io.ne >= 2; // K-оболочку закрыл не ты — награды за неё нет
    return io;
  },
  // пыль соседних сверхновых: C, N, O, которых не хватает до счёта (одетые и ещё не одетые рядом — меньше нужного), —
  // из-за края, по одному на элемент раз в DUST_GAP. Чужие (звезда не выковала) и недостающие свои — так же
  dustTick() {
    if (this.clock < DUST_T) return;
    const got = [];
    for (const Z of AT_NEED) { // и H, He: запас на входе уплывает и одевается сам («Атомы» №2)
      if (this.clock - (this.dustAt[Z] ?? -1e9) < DUST_GAP || this.shortOf(Z) <= 0) continue;
      const r = rimPos(1), io = this.inflow(this.ion(Z, r.x, r.y, 0)), sp = rnd(.9, 1.4);
      io.ne = Math.min(io.ne, Z - 1); io.kDone = io.ne >= 2; io.dust = true; // хоть один электрон — поймать тебе: иначе атом не засчитать
      io.vx += r.nx * sp; io.vy += r.ny * sp; this.ions.push(io); this.dustAt[Z] = this.clock; if (Z > 2) got.push(atSym(Z));
    }
    if (got.length && !this.msgs.has('dust')) { this.msgs.add('dust'); msg(`Пыль соседних сверхновых: ${got.join(', ')}. Соседи делятся недостающим`); }
  },
  // сколько атомов Z ещё не хватает до счёта, если одеть все неодетые ионы Z рядом (в кадре с ободком или в счёте доли);
  // «рядом» — только те, где ты ещё успеешь посадить половину электронов (иначе в счёт не пойдёт, урок 94)
  /** @param {number} Z */
  shortOf(Z) {
    if (this.zShut(Z)) return 0; // счётчик главы закрыт — пыль не нужна
    const [rw, rh] = halfView(refZ()), m = HALO * Math.min(rw, rh); // ободок — тоже от эталона: зум не меняет «рядом» (урок 134)
    const near = this.ions.filter(i => !i.dead && i.Z === Z && i.ne < i.Z && this.canCount(i) && (inRef(i.x, i.y, m) || this.counted(i))).length;
    return this.need[Z] - this.dressed[Z] - near;
  },
  // ион ещё может пойти в счёт шага: не в счёте и ты успеешь посадить половину его электронов. Первые посаженные
  // рукой гасят долг за сорванные сетью (debt) — их нет в твоей половине (урок 125)
  /** @param {any} i */
  canCount(i) { return !i.dn && ((i.hN || 0) + i.Z - i.ne - (i.debt || 0)) * 2 >= i.Z; },
  /** одето атомов Z из нужных: [сколько, из скольки] @param {number} Z */
  dressN(Z) { return [Math.min(this.dressed[Z] || 0, this.need[Z]), this.need[Z]]; },
  dressDone() { return AT_NEED.every(Z => (this.dressed[Z] || 0) >= this.need[Z]); },
  vth() { return 4.5 + 6 * this.Ta; },
  // электрон: any — где угодно в кадре (начало), иначе — из-за края кадра, внутрь
  spawnE(any) {
    const v = this.vth();
    let x, y, h;
    if (any) { const at = beyondPos(refZ(), 0, true) || [P.x, P.y]; [x, y] = at; h = Math.random() * TAU; }
    else { const r = rimPos(.5, Math.min(cam.z, refZ())); x = r.x; y = r.y; h = Math.atan2(r.ny, r.nx) + randn() * .5; }
    this.el.push({ x, y, vx: Math.cos(h) * v, vy: Math.sin(h) * v, k: rnd(.8, 1.2), slow: 0, brk: 0, by: null, age: any ? 1 : 0 });
  },
  // Вселенная вокруг — тор: ничего не рождается и не растворяется (увёл карту кругом — вернулся к той же туманности).
  // Далёкое остывает так же, как твой кадр: ион за кадром и вне счёта одет по доле нейтральных (inflow) — приплывёт
  // из-за края таким же; ионов в кадре не хватает — далёкий течёт к краю кадра и внутрь
  tide(dt) {
    this.ions = this.ions.filter(i => !i.dead);
    if (this.doneAt !== null) return;
    if ((this.deepT -= dt) <= 0) {
      this.deepT = .5; const n = this.neutral();
      for (const i of this.ions) if (!i.mine && !i.dust && !i.pend && Math.abs(n - (i.farN ?? -1)) > .04 && !inView(i.x, i.y, 2) && !inRef(i.x, i.y, 2) && !this.counted(i)) { this.inflow(i); i.farN = n; }
    }
    const have = this.ions.filter(i => inRef(i.x, i.y, 1)).length;
    if (have < popWant(A_DENS, A_CAP, refZ()) && Math.random() < dt * 3) {
      const io = torFeed(this.ions, i => !this.counted(i) && !i.dust, 1, rnd(.6, 1.4));
      if (io) io.age = 0;
    }
  },
  // тор: сторона — от кадра «Атомов» (A_VIEW); ионы, электроны, свет, след и надписи — в образ у камеры
  /** @param {number} L */
  wrap(L) { for (const a of [this.ions, this.el, this.ph, this.tr, this.floats, this.clouds]) torWrap(a, L); },
  // доля нейтральных — по ионам в кадре и рядом: электроны живут только здесь, и улетевшие далеко ядра сверхновой не держат уровень
  recOn() { return !!this.rs.rec && !Uni.off(this, 'rec'); },
  // знаменатель — не меньше A_SPARSE обычного числа ионов кадра: увёл камеру в пустоту, где пара нейтральных, —
  // это не «туманность прозрачна», недостающие ионы считаются голыми (игрок: «отодвинул где ничего нет — 100 %»)
  counted(i) { return !i.dead && this.inNeb(i.x, i.y); },
  /** в зоне счёта: прямоугольник кадра-эталона на входе вокруг места сверхновой и ещё A_REFM @param {number} x @param {number} y */
  inNeb(x, y) { return Math.abs(torD(x - this.zc.x)) < this.zh[0] + A_REFM && Math.abs(torD(y - this.zc.y)) < this.zh[1] + A_REFM; }, // по тору: ушёл кругом — та же туманность
  neutral() { let n = 0, z = 0; for (const i of this.ions) if (this.counted(i)) { n += Math.min(i.ne, i.Z); z += i.Z; } return n / Math.max(z, this.zFloor(), 1); },
  zFloor() { return A_SPARSE * Math.min(A_CAP, Math.round(A_DENS * 4 * this.zh[0] * this.zh[1])); },
  sparse() { let z = 0; for (const i of this.ions) if (this.counted(i)) z += i.Z; return z < this.zFloor(); },
  // последние проценты — охота: голые (и недоодетые) ионы, что идут в долю, когда нейтральных больше HUNT_AT
  huntList() {
    if (this.doneAt !== null || (this.neutral() <= HUNT_AT && this.coolAt === null)) return [];
    return this.ions.filter(i => i.ne < i.Z && this.canCount(i) && i.Z in this.need && !this.zShut(i.Z) && (this.dressed[i.Z] || 0) < this.need[i.Z] && this.counted(i));
  },

  // ---------- сеть ----------
  cap() { return BK_CAP + UP_CAP * this.up.cap; }, // вместимость лукошка
  netLv() { return Math.min(NET_R.length, NET_LV0 + this.up.net); }, // до какой ступени растёт сеть
  // зажал — сеть вокруг лукошка, радиус растёт ступенями (как поле детектора в «Частицах»); отпустил — улов в лукошко.
  // Короткое нажатие (клик, тап по ◉) — горсть на голые ионы в круге
  tickNet(live, dt) {
    const down = live && mouse.down && !G.paused && this.doneAt === null;
    // касание короче кадра: нажали и отпустили между кадрами — всё равно горсть (REVIEW_NEON_6 «Атомы» №9, урок 141)
    const tapped = mouse.clicked; mouse.clicked = false; // защёлка съедается каждым кадром: старое нажатие не всплывёт позже
    if (live && tapped && !mouse.down && !this.net && !this.was && !G.paused && this.doneAt === null) { this.pour(); return; }
    if (down && !this.was) { this.net = { x: this.bk.x, y: this.bk.y, t: 0, n: 0, lv: 0, r: 0 }; this.stroke++; }
    this.was = down;
    const N = this.net; if (!N) return;
    if (!down) { const tap = N.t < TAP_T; this.release(); if (tap && live && this.doneAt === null) this.pour(); return; }
    N.x = this.bk.x; N.y = this.bk.y; N.t += dt;
    N.r = Math.min(NET_R[this.netLv() - 1], NET_R0 + NET_GROW * N.t);
    const lv = NET_R.filter(r => r <= N.r + 1e-6).length;
    if (lv > N.lv) { N.lv = lv; N.fl = G.T; }
    // слишком широкая сеть срывает электроны с одетых ионов внутри
    if (live && N.r > NET_SAFE) {
      const k = NET_KNOCK * (N.r - NET_SAFE) * dt;
      for (const io of this.ions) {
        if (io.dead || io.ne <= 0 || ionE(io.Z, io.ne) === Infinity || Math.hypot(io.x - N.x, io.y - N.y) > N.r || Math.random() >= k) continue;
        this.knock(io);
      }
    }
  },
  // сеть сорвала электрон с иона: он снова голый (и светится), электрон — в сеть
  /** @param {any} io */
  knock(io) {
    // одеть сорванное снова — без ✦ за нейтральный (если он был нейтральным: недоодетый ✦ ещё не получал, урок 125)
    if (io.ne >= io.Z) io.pd = true;
    io.ne--; this.st.knocked++; io.nk = true;
    if (io.hN > 0) io.hN--; else io.debt = (io.debt || 0) + 1; // сорвал свой — минус свой; чужой — долг: вернуть его не твоя заслуга
    const a = Math.random() * TAU; this.el.push({ x: io.x, y: io.y, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, k: 1, slow: 0, brk: 0, by: null, age: 1 });
    fxRing(io.x, io.y, .3, [255, 120, 110], 1.2, .4); Sfx.play('fizzle');
    if (G.T - (this.knockT || -9) > 1.2) { this.knockT = G.T; this.float(io.x, io.y - .8, `сеть сорвала e⁻ с ${atSym(io.Z)}`, [255, 140, 120], 12); }
    // срыв — понятие: стоп-кадр на ионе, а не пузырь (REVIEW_NEON_6 «Атомы» №11, урок 127)
    this.spot(io, 'Сеть срывает', 'широкая сеть рвёт электроны с атомов, что попали в неё: ион снова голый. Рядом с атомами отпускай раньше');
  },
  leak() { return BK_LEAK * LEAK_UP ** this.up.cold; }, // доля запаса лукошка, что утекает в секунду
  // электрон вырвался из лукошка: летит прочь, его можно поймать снова
  leakOne() {
    const b = this.bk; b.n--; const a = Math.random() * TAU;
    this.el.push({ x: b.x, y: b.y, vx: Math.cos(a) * 9, vy: Math.sin(a) * 9, k: 1, slow: 0, brk: .6, by: null, age: 1 });
    if (G.T - (b.lkT || -9) > 2) { b.lkT = G.T; this.float(b.x, b.y + 1.6, 'e⁻ утёк из лукошка', [255, 190, 150], 11); }
    if (b.n >= this.cap() / 2) this.spot(Object.assign(this.bk, { calm: true }), 'Электроны утекают', 'из полного лукошка электроны\nутекают быстрее. Копи горсть\nтолько для тяжёлого иона', 1.4);
  },
  // недоодетый ион потерял внешний электрон: с него уходит и твоя работа
  /** @param {any} io */
  shed(io) {
    io.ne--; if ((io.hN || 0) > io.ne) io.hN = Math.max(0, io.hN - 1);
    const a = Math.random() * TAU; this.el.push({ x: io.x, y: io.y, vx: Math.cos(a) * 6, vy: Math.sin(a) * 6, k: 1, slow: 0, brk: .4, by: null, age: 1 });
    fxRing(io.x, io.y, .3, [255, 190, 150], 1, .35);
    if (inView(io.x, io.y, 0)) this.float(io.x, io.y - .8, `${ionSym(io.Z, io.ne)}: неполный, один убежал`, [255, 190, 150], 11);
    this.spot(io, 'Электронов не хватает', 'так устроена игра: неполный атом теряет электроны,\nих выбивает и жёсткий свет.\nНеси сразу столько, чтобы хватило на весь', 1.4, () => !io.dead && this.ions.includes(io));
  },
  // электрон попал в сеть: кружит в ней, пока держишь (лукошко полно — не ловится)
  /** @param {any} e */
  netCatch(e) {
    const busy = this.el.filter(o => !o.dead && (o.fly !== undefined || o.net)).length;
    if (this.bk.n + busy >= this.cap() && !this.exOn('ul')) { // на «Улове» сеть ловит и при полном лукошке: лишнее в нём не удержится
      if (G.T - (this.fullT || -9) > 1.5) { this.fullT = G.T; this.float(e.x, e.y - .5, 'лукошко полно: рассыпь горсть', [255, 190, 150], 12); }
      return;
    }
    const N = /** @type {any} */ (this.net);
    e.net = true; e.na = Math.atan2(e.y - N.y, e.x - N.x); e.nk = rnd(.35, .8); N.n++; this.st.best = Math.max(this.st.best, N.n);
    fxFlash(e.x, e.y, .5, [255, 240, 170], .3); Tips.did('atoms:brake');
  },
  // отпустил: всё, что в сети, летит в лукошко
  release() {
    const N = this.net; let k = 0;
    for (const e of this.el) if (e.net && !e.dead) { e.net = false; this.scoop(e); k++; }
    this.net = null;
    const R = this.exOn('ul'); if (R && N && N.t >= TAP_T) this.ulNet(R, k, N); // клик — горсть, а не сеть
  },
  // «Улов»: сеть отпущена — электроны в ней очки, сеть подряд — комбо; пустая сеть — комбо с начала
  /** @param {ExamRun} R @param {number} k @param {{ x: number, y: number }} at */
  ulNet(R, k, at) {
    if (!k) { if (R.c) { Exam.miss(R); this.float(at.x, at.y - 1.2, 'пустой улов: комбо с начала', [255, 150, 120], 14); } return; }
    const m = Exam.hit(R, A_UL_GAP, A_UL_STEP, A_UL_MUL); R.s += m * (k - 1); R.m += k; // hit дал m за сеть, ещё m за каждый электрон сверх первого
    this.float(at.x, at.y - 1.4, m > 1 ? `+${m * k} · комбо ×${m}` : `+${k}`, m > 1 ? GOLD : [255, 236, 170], 14 + 2 * m);
    if (m > 1) { fxRing(at.x, at.y, .4, GOLD, 2.2, .5); Sfx.play('star'); }
  },
  // улов летит в лукошко холодным
  /** @param {any} e */
  scoop(e) {
    e.brk = .6; e.fly = 0; e.x0 = e.x; e.y0 = e.y;
    this.st.scoop++; Tips.did('atoms:brake');
  },
  // электрон долетел до лукошка
  /** @param {any} e */
  inBasket(e) {
    e.dead = true;
    if (this.bk.n >= this.cap()) { // полное лукошко лишнее не держит (на «Улове» сеть ловит и сверх места)
      if (G.T - (this.fullT || -9) > 1.5) { this.fullT = G.T; this.float(this.bk.x, this.bk.y - 1.5, 'лукошко полно: лишние e⁻ улетели, рассыпь горсть', [255, 190, 150], 12); }
      return;
    }
    this.bk.n++; this.bk.fl = G.T; Sfx.play('pop');
    this.spot(this.bk, 'Лукошко лептонов', 'сюда летит улов.\nПодведи его к голым ядрам (это ионы) и '+(isTouch() ? 'коснись ◉' : 'кликни')+':\nгорсть сядет на них', 1.6);
  },
  // электрон сел на ион (how: 'hand' — горстью из лукошка, 'auto' — закон «Рекомбинация»): на основную орбиту сразу.
  // Ион одет до конца — вспышка его спектральной линии; ✦ — твои или Вселенной
  /** @param {any} io @param {string} how */
  seat(io, how) {
    if (io.dead || io.ne >= io.Z) return false;
    io.ne++; const me = how === 'hand', s = atSym(io.Z), c = atSpec(io.Z);
    if (me) { this.caps.hand++; if (io.debt > 0) io.debt--; else io.hN = (io.hN || 0) + 1; } else this.caps.auto++;
    fxRing(io.x, io.y, .3, atCol(io.Z), me ? 1.5 : 1, me ? .5 : .3);
    if (me || inView(io.x, io.y, 0)) Sfx.play('catch', Math.min(3, io.ne - 1));
    let pts = 0, txt = '', big = false;
    if (io.Z > 2 && io.ne >= 2 && !io.kDone) {
      io.kDone = true;
      if (me) {
        pts += 2; txt = `${s} · ближний слой полон`;
        // шаг главы 2 и её понятие: щит K-оболочки (до главы 2 это ещё не урок: одно понятие за раз)
        this.st.kHand++; if (this.chap >= 2) this.kSpot(io);
      }
    }
    if (io.Z > 10 && io.ne === 11 && me) this.spot(io, 'Третья оболочка', `у ${s} полны два слоя электронов: 2 и 8.\nОстальные садятся в третий,\nдальше от ядра`);
    if (io.ne >= io.Z) { // нейтральный атом: вспышка своей линии; своими руками — дороже; ✦ — раз на ион
      const paid = io.pd; io.pd = true;
      fxFlash(io.x, io.y, me ? 1.8 : 1, c, me ? .7 : .4); fxRing(io.x, io.y, .3, c, me ? 2.6 : 1.4, .6);
      Codex.note('a:' + io.Z); if (!paid) pts += me && (io.hN || 0) * 2 >= io.Z ? (io.Z > 2 ? 2 * io.Z : 4) : 2; txt = s; // C, N, O своими руками — 12–16 ✦: копить горсть стоит // ручная цена — если хотя бы половину электронов посадил ты
      if (!this.seenN.has(io.Z)) { this.seenN.add(io.Z); pts += 10; txt = `НОВЫЙ АТОМ ${s} · ${elemOf(io.Z)[1].toLowerCase()}`; big = true; Sfx.play('fresh'); }
      // счёт шага «Одеть ядра»: каждый ион — раз (выбил свет и одел снова — не второй атом); сколько из скольки — в надписи
      // H и He закон одевает сам до 65 %: в счёт — только где хоть один электрон посадил ты (REVIEW_FABLE_5, «Атомы» №5)
      const hand = (io.hN || 0) * 2 >= io.Z;
      if (!io.dn && io.Z in this.dressed && !hand) tipMsg('atoms:lawH', io.nk ? 'Атом, с которого сеть сорвала электроны, не в счёт' : 'В счёт идёт атом, где хотя бы половину электронов посадил ты');
      if (!io.dn && io.Z in this.dressed && hand) { io.dn = true; this.dressed[io.Z]++; if (io.mine && io.Z >= 6) this.dnOwn++; const [d, n] = [this.dressed[io.Z], this.need[io.Z]]; if (d <= n) txt += ` · ${s} ${d}/${n}`; }
      if (io.mine && io.Z >= 6) { pts *= 2; txt += ' · из своей звезды ×2'; } // выкованное тобой вещество — дороже: переждать «Звёзды» не то же самое
      const SR = this.exOn('sh'); // «Ударная волна»: целый атом рукой до фронта — очков по числу электронов
      if (SR && hand && !io.shd) { io.shd = true; SR.n++; SR.s += io.Z; txt += ` · до фронта +${io.Z}`; big = true; }
    }
    if (pts) {
      if (me) this.kn += pts; else Uni.pay(this, 'rec', pts); // посадила Вселенная — в сводку
      if (me || inView(io.x, io.y, 0)) this.float(io.x, io.y - .8, `${txt} +${pts} ✦`, big ? [255, 215, 110] : c, big ? 16 : 13);
    }
    return true;
  },

  // ---------- шаг ----------
  update(dt, act) {
    const live = act && G.started;
    this.t += dt; this.Ta = Math.max(.1, 1 - this.t / 120);
    if (live) { this.banner += dt; if (this.doneAt === null && !G.prev) { this.clock += dt; if (this.frozen()) this.frz += dt; } } // часы остывания стоят на проверке
    if (live) for (const c of [1, 2, 3]) if (!this.shut.has(c) && this.grpDone(c)) this.shut.add(c); // счётчик главы закрыт — держится
    // что из твоей звезды — каждый забег (не урок, а итог прошлого уровня); кузница — после этой строки
    if (live && this.origin && this.clock > 1.5 && !this.msgs.has('origin')) { this.msgs.add('origin'); msg(this.origin); }
    if (live && this.eForge && this.clock > (this.origin ? 6.5 : 1.5)) this.once('forge', `Подарок из «Частиц»: там распались μ и τ, и в лукошке уже +${this.eForge} электронов`);
    // улучшения за ✦ — понятие: первое по карману — стоп-кадр на его кнопке, пока не купил (урок 127)
    if (live && this.doneAt === null && !this.st.ups && !Spot.had('Улучшения')) { const L = this.shopItems(), i = L.findIndex(it => UPS.includes(it.k) && this.bal() >= it.c); if (i >= 0) this.spot({ x: 0, y: 0, sel: `#shop button[data-k="${L[i].k}"]`, calm: true }, 'Улучшения', 'за ✦ можно купить не только закон: лукошко больше, сеть шире, лукошко холоднее. Улучшение помогает руке, правил Вселенной не меняет', 0, () => !this.st.ups); }
    if (live && this.doneAt === null && !G.prev) this.tickOffer(dt);
    if (live && this.doneAt === null) { this.dustTick(); if (this.huntList().length) this.once('hunt', 'Отмечены ядра, которых тебе ещё не хватает. За край экрана к ним ведут стрелки'); }
    if (live && this.doneAt === null && this.caps.hand > 0 && !Known.has('spot:Жёсткий УФ') && this.ph) { const u = this.ph.find(p => p.hard && !p.dead && inView(p.x, p.y, -.15)); if (u) { this.spot(u, 'Жёсткий УФ', 'это ультрафиолет: луч с хвостом\nвыбивает электроны. Поймай его сетью:\nон рассеется в безвредный свет', 1, () => !u.dead && this.ph.includes(u)); } } // луч ушёл, пока кадр ждал, — придёт со следующим («Атомы» №4)
    for (const f of this.floats) f.t += dt;
    this.floats = this.floats.filter(f => f.t < 1.6);
    // лукошко — это ты: идёт за курсором, как детектор в «Частицах»; камера — за ним
    if (live && this.doneAt === null) steer(P, BK_SPD, 6, dt); else { P.vx *= .9; P.vy *= .9; }
    P.x += P.vx * dt; P.y += P.vy * dt;
    this.bk.x = P.x; this.bk.y = P.y;
    // run — туманность ещё живёт: после «остыла сама» ни горстей, ни закона, ни света
    const run = act && !this.failed;
    this.tickNet(live, dt);
    this.tickClouds(dt, live && this.doneAt === null);
    if (act) this.tickMotes(dt);
    const vth = this.vth();
    // одетые в кадре липнут друг к другу (кучки — где соберутся молекулы); голые горячие — мечутся
    const nb = this.ions.filter(i => !i.dead && i.ne >= i.Z && inView(i.x, i.y, 2)), kf = 1 - Math.exp(-dt * FLOW_K);
    for (let a = 0; a < nb.length; a++) for (let b = a + 1; b < nb.length; b++) {
      const u = nb[a], w = nb[b], dx = w.x - u.x, dy = w.y - u.y, d = Math.hypot(dx, dy);
      if (d > CLUMP_R || d < 1e-6) continue;
      const f = (d < CLUMP_MIN ? -3 * CLUMP_A * (CLUMP_MIN - d) / CLUMP_MIN : CLUMP_A) * dt / d;
      u.vx += dx * f; u.vy += dy * f; w.vx -= dx * f; w.vy -= dy * f;
    }
    for (const io of this.ions) {
      io.age += dt; io.rot += dt * 2;
      const Q = Math.max(0, io.Z - io.ne), j = (ION_JIT + ION_HOT * Q / io.Z) * Math.sqrt(dt), [fx, fy] = this.flow(io.x, io.y);
      io.vx += randn() * j + (fx - io.vx) * kf; io.vy += randn() * j + (fy - io.vy) * kf; // течение несёт, ион к нему подстраивается
      io.x += io.vx * dt; io.y += io.vy * dt;
      if (io.src && G.prev) { const [px, py] = toPrev(io.x, io.y); io.src.x = px; io.src.y = py; io.src.vx = io.src.vy = 0; } // ядро гаснет там, где проявляется ион
    }
    // электроны горсти летят к своим ионам и садятся
    for (const f of this.fe) {
      if ((f.t += dt) < 0) continue;
      const u = Math.min(1, f.t / SEAT_T), w = u * u * (3 - 2 * u);
      f.x = lerp(f.x0, f.io.x, w); f.y = lerp(f.y0, f.io.y, w);
      if (u >= 1) { f.done = true; f.io.pend = Math.max(0, (f.io.pend || 0) - 1); if (run) this.seat(f.io, 'hand'); }
    }
    this.fe = this.fe.filter(f => !f.done && !f.io.dead);
    // «Рекомбинация»: Вселенная сажает электроны на голые H и He сама, пока нейтральных меньше REC_TOP (тяжёлые — твои, урок 94)
    // пыль соседних сверхновых закон не одевает: её шлют, когда тебе не хватает, — иначе закон за секунды забирал и её
    // недоодетый ион теряет внешний электрон раз в PART_T с (K-оболочка и гелий держат; на виду — как и свет)
    // голый не теряет: раньше голый H уходил в минус (−8 за минуту), и одеть его стоило 9 электронов (урок 94)
    if (run && this.doneAt === null) for (const io of this.ions) {
      if (io.dead || io.ne <= 0 || io.ne >= io.Z || (io.pend || 0) > 0 || ionE(io.Z, io.ne) === Infinity || !inRef(io.x, io.y)) { io.lk = 0; continue; }
      if ((io.lk = (io.lk || 0) + dt) >= PART_T) { io.lk = 0; this.shed(io); }
    }
    // запас лукошка утекает: полнее — быстрее
    if (live && this.doneAt === null && this.bk.n > 0) {
      this.bk.lk = (this.bk.lk || 0) + dt * this.bk.n * this.leak();
      while (this.bk.lk >= 1 && this.bk.n > 0) { this.bk.lk--; this.leakOne(); }
    }
    if (run && this.recOn() && this.doneAt === null && this.neutral() < REC_TOP) {
      this.recT += dt * REC_RATE;
      while (this.recT >= 1) {
        this.recT--;
        const c = this.ions.filter(i => !i.dead && i.Z <= 2 && !i.dust && i.ne + (i.pend || 0) < i.Z && this.counted(i) && !this.hotAt(i.x, i.y));
        if (!c.length) break;
        this.seat(c[Math.floor(Math.random() * c.length)], 'auto');
      }
    }
    for (const e of this.el) {
      if (e.dead) continue;
      e.age += dt; e.slow -= dt; e.brk -= dt;
      if (e.fly !== undefined) { // зачерпнут: летит в лукошко
        e.fly += dt; const u = Math.min(1, e.fly / BK_FLY), w = u * u;
        e.x = lerp(e.x0, this.bk.x, w); e.y = lerp(e.y0, this.bk.y, w);
        if (u >= 1) this.inBasket(e);
        continue;
      }
      if (e.net) { // в сети: кружит у пальца
        const N = this.net; if (!N) { e.net = false; continue; }
        e.na += dt * 5; const R = N.r * e.nk, k = 1 - Math.exp(-dt * 12);
        e.x += (N.x + Math.cos(e.na) * R - e.x) * k; e.y += (N.y + Math.sin(e.na) * R - e.y) * k; e.vx = e.vy = 0;
        continue;
      }
      if (e.cl) { // электрон облака: медленный, блуждает внутри пятна и плывёт с ним
        const c = e.cl, fx = c.fx || 0, fy = c.fy || 0, tw = randn() * 1.2 * Math.sqrt(dt), cs = Math.cos(tw), sn = Math.sin(tw);
        [e.vx, e.vy] = [e.vx * cs - e.vy * sn, e.vx * sn + e.vy * cs];
        const dx = c.x - e.x, dy = c.y - e.y, d = Math.hypot(dx, dy);
        if (d > c.r * .9) { const h = Math.atan2(dy, dx); e.vx = Math.cos(h) * CLOUD_V; e.vy = Math.sin(h) * CLOUD_V; }
        e.x += (e.vx + fx) * dt; e.y += (e.vy + fy) * dt;
        if (live && run && this.net && this.net.r && Math.hypot(e.x - this.net.x, e.y - this.net.y) < this.net.r) { this.netCatch(e); if (e.net) { e.cl = null; this.cl.got++; } }
        continue;
      }
      let s = Math.hypot(e.vx, e.vy) || 1e-6;
      // тепло держит скорость, направление блуждает
      const tw = randn() * .5 * Math.sqrt(dt), cs = Math.cos(tw), sn = Math.sin(tw);
      [e.vx, e.vy] = [e.vx * cs - e.vy * sn, e.vx * sn + e.vy * cs];
      const ns = s + (e.k * vth - s) * Math.min(1, dt * .7); e.vx *= ns / s; e.vy *= ns / s; s = ns;
      if (s > 25) { e.vx *= 25 / s; e.vy *= 25 / s; }
      e.x += e.vx * dt; e.y += e.vy * dt;
      // попал в сеть
      if (live && run && e.brk <= 0 && this.net && this.net.r && Math.hypot(e.x - this.net.x, e.y - this.net.y) < this.net.r) this.netCatch(e);
      if (farOff(e)) e.dead = true;
    }
    // свет выбивает электроны, пока горячо
    if (act && this.doneAt === null) {
      this.phT += dt * 2.5 * this.Ta;
      while (this.phT > 1) {
        this.phT--;
        const hard = this.t > UV_T0 && Math.random() < .45 * this.Ta - .12, v = hard ? UV_V : PH_V; // первые секунды — без УФ: дать оглядеться
        const R = Math.max(refRadius(), viewRadius()) * (hard ? 1.15 : 1.05), a = Math.random() * TAU, h = a + Math.PI + randn() * .35;
        this.ph.push({ x: P.x + Math.cos(a) * R, y: P.y + Math.sin(a) * R, vx: Math.cos(h) * v, vy: Math.sin(h) * v, t: 0, hard, E: hard ? rnd(11, 24) : rnd(1.5, 3.5), life: hard ? 3.4 : 2.4,
          red: hard && this.rs.red && !Uni.off(this, 'red') && Math.random() < RED_P ? rnd(.5, 1.3) : 0 }); // red — когда уйдёт из редеющей туманности
      }
    }
    for (const p of this.ph) {
      const ox = p.x, oy = p.y;
      p.x += p.vx * dt; p.y += p.vy * dt; p.t += dt;
      if (!run || p.dead) continue;
      if (p.hard && p.red && p.t >= p.red && !Uni.off(this, 'red')) this.escape(p);
      if (p.esc) continue; // ушёл из туманности — атомов и электронов на пути больше нет
      // УФ влетел в сеть — рассеян в безвредный видимый свет
      if (live && p.hard && this.net && this.net.r && Math.hypot(p.x - this.net.x, p.y - this.net.y) < this.net.r + .3) this.cutUV(p);
      if (!p.hard) continue; // видимый свет атомам не страшен
      for (const io of this.ions) {
        if (io.ne <= 0) continue;
        const d2 = (io.x - p.x) ** 2 + (io.y - p.y) ** 2;
        if (d2 > .8 || !inRef(io.x, io.y)) continue; // ободок за краем свет не трогает: ионизация там была бы невидимой порчей
        if (p.E >= ionE(io.Z, io.ne) && (io.ne < io.Z || p.wv)) this.ionize(io, p); else this.shield(io); // одетый целиком держит туманность, но не волну
        p.dead = true; break;
      }
    }
    this.ph = this.ph.filter(p => !p.dead && p.t < (p.life || 2.4));
    this.el = this.el.filter(e => !e.dead);
    if (act) this.tide(dt);
    this.Zsum = this.ions.reduce((s, i) => s + i.Z, 0);
    if (!live) return;
    if (!G.prev) { this.tickChapter(); this.tickExam(dt); }
    // приток электронов из плазмы — из-за края, сколько не хватает ионам в кадре
    const vis = this.ions.filter(i => inRef(i.x, i.y, 2)), free = vis.reduce((s, i) => s + Math.max(0, i.Z - i.ne), 0);
    const nE = this.el.filter(e => !e.cl && inRef(e.x, e.y, 2)).length; // облака — сверх обычного притока
    if (this.doneAt === null) for (let i = 0; i < 2 && nE + i < Math.min(A_ECAP, free + 8); i++) this.spawnE(false);
    if (this.doneAt === null) { if (this.waveOn()) this.tickWave(dt); this.tickStars(false); }
    if (this.doneAt === null && this.coolAt === null && ((this.neutral() > HUNT_AT && this.age() >= A_EARLY) || this.age() > A_LATE) && !this.steps().every(s => s.d)) { // часы остывания — новое понятие: стоп-кадр
      this.coolAt = this.age();
      // срок — от оставшейся работы: A_COOL и по секунде на электрон, которого не хватает счётчикам (не больше A_COOL_MAX сверху;
      // REVIEW_FABLE_5, «Атомы» №1: счётчики подняли работу в разы, а часы были прежние)
      this.coolLen = A_COOL + Math.min(A_COOL_MAX, AT_NEED.reduce((s, Z) => { const [d, n] = this.dressN(Z); return s + Math.max(0, n - d) * Z; }, 0));
      const todo = this.left();
      msg(`Туманность остывает: до конца осталось ${fmtClock(this.coolLen)}`);
      // на строку остатка над лавкой, срок не в тексте: кадр мог ждать в очереди (REVIEW_NEON_6 «Атомы» №7, урок 127)
      Spot.show(REST_AT, 'Туманность остывает', `строка считает, сколько ей осталось. Успей: ${todo}.\nИначе уровень кончится без бонуса,\nа голые ядра дальше не пройдут`);
    }
    if (this.doneAt === null && this.steps().every(s => s.d)) {
      this.doneAt = this.clock; this.endCd = 2; this.tr = []; this.nEnd = this.neutral(); this.aEnd = this.atomsN();
      this.tickStars(true);
      fxRing(P.x, P.y, 1, GOLD, viewRadius() * 1.3, 1.8); fxFlash(P.x, P.y, viewRadius(), [255, 240, 210], .35);
      msg('Атомы собраны! Газ остывает, скоро атомы начнут сцепляться');
    } else if (this.doneAt === null && this.coolAt !== null && this.age() - this.coolAt >= this.coolLen) { // не успел — остыла сама
      const todo = this.left();
      this.failed = true; this.nEnd = this.neutral(); this.aEnd = this.atomsN(); this.doneAt = this.clock; this.endCd = 2.4; this.tr = [];
      this.fe = []; for (const io of this.ions) io.pend = 0; // горсти в полёте не долетели
      this.tickStars(true);
      this.float(P.x, P.y - 1, `остыла сама · не успел: ${todo}`, [255, 170, 140], 16);
      msg(`Туманность остыла, не успел: ${todo}. Дальше пойдут только целые атомы`);
    }
    if (this.endCd > 0 && (this.endCd -= dt) <= 0 && !this.advanced) { this.advanced = true; advance(); } // молекулам — эти же атомы, на своих местах
  },
  // что ещё не сделано — для часов остывания: раньше «успей до 90 %», а провал и при 99 % (не одет C или O, №1)
  left() {
    const L = [], miss = AT_NEED.filter(Z => !this.zShut(Z) && (this.dressed[Z] || 0) < this.need[Z]).map(Z => `${this.need[Z] - this.dressed[Z]} ${atSym(Z)}`);
    if (!this.st.scoop) L.push('зачерпнуть электроны');
    if (!this.caps.hand) L.push('рассыпать горсть на ион');
    if (miss.length) L.push(`одеть ещё ${miss.join(', ')}`);
    if (!this.rs.rec) L.push('закон «Рекомбинация»');
    if (!this.st.kHand) L.push('закрыть ближний слой тяжёлому иону');
    return L.join(' · ');
  },
  // нейтральные атомы среди тех, что в счёте доли
  atomsN() { const c = this.ions.filter(i => this.counted(i)); return [c.filter(i => i.ne >= i.Z).length, c.length]; },
  ionize(io, p) {
    if (io.ne >= io.Z && this.exOn('wv')) io.wh = true; // «Волна»: задетый атом в конце не в счёт уцелевших
    // волна сбила одетый атом, что был в счёте: минус один, доодеть — снова плюс (урок 145)
    if (io.ne >= io.Z && io.dn) {
      io.dn = false; if (io.Z in this.dressed) this.dressed[io.Z] = Math.max(0, this.dressed[io.Z] - 1); if (io.mine && io.Z >= 6) this.dnOwn = Math.max(0, this.dnOwn - 1);
      this.float(io.x, io.y - .6, `волна сбила: ${atSym(io.Z)} −1`, [255, 150, 130], 14); fxRing(io.x, io.y, .3, [255, 130, 110], 1.4, .5); Sfx.play('fizzle');
    }
    io.ne--;
    // выбит посаженный тобой — он больше не твой: ручная цена атома — по оставшимся («Атомы» №12);
    // ★ «свет не выбил» — только твоих: туманность одевает и раздевает ионы и до первого касания (REVIEW_DESIGN тема Е)
    if ((io.hN || 0) > io.ne) { io.hN = Math.max(0, (io.hN || 0) - 1); this.st.ionized++; }
    const a = Math.atan2(p.vy, p.vx) + randn() * .5, v = 12;
    this.el.push({ x: io.x, y: io.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, k: 1, slow: 0, brk: .5, by: null, age: 1 });
    fxFlash(io.x, io.y, .9, [255, 255, 255], .3);
    this.once('ion', 'Жёсткий свет выбил электрон: лови лучи сетью, а выбитый поймай снова');
  },
  // жёсткий свет ударил в закрытую оболочку — не взял
  shield(io) {
    if (G.T - (io.shT || -9) < .4) return;
    io.shT = G.T; this.st.shield++;
    fxRing(io.x, io.y, .5, [160, 240, 255], 1.2, .35);
    if (io.ne >= io.Z && io.Z !== 2) this.once('full', 'По правилам уровня целый атом свет туманности не трогает. Волну соседней звезды выдержит только гелий');
    else this.once('shield', io.Z === 2 ? 'У гелия этот свет электроны не выбивает: оба держатся у ядра крепче всех' : 'Два ближних к ядру электрона жёсткий свет не выбивает');
  },
  // «Разлёт туманности»: туманность поредела — луч УФ уходит из неё мимо атомов и гаснет вдали (✦ — Вселенной)
  escape(p) {
    p.hard = false; p.red = 0; p.esc = true; p.redT = p.t; p.life = p.t + 1.2;
    fxRing(p.x, p.y, .15, UV_C, .8, .35);
    Uni.pay(this, 'red', 1);
    if (inView(p.x, p.y, 0)) this.float(p.x, p.y - .4, 'УФ ушёл мимо +1 ✦', UV_C, 11);
  },
  // след поперёк луча УФ: рассеян, теперь это безвредный видимый свет
  cutUV(p) {
    const a = Math.atan2(p.vy, p.vx) + (Math.random() < .5 ? -1 : 1) * rnd(.6, 1.4);
    p.hard = false; p.E = rnd(1.5, 3); p.vx = Math.cos(a) * PH_V; p.vy = Math.sin(a) * PH_V; p.cut = true; p.life = p.t + 1;
    this.st.cut++; Tips.did('atoms:cut'); this.kn += 1; Sfx.play('pop');
    const R = p.wv ? this.exOn('wv') : null; if (R) { R.n++; R.s++; } // «Волна»: перечёркнутый луч волны — очко
    fxFlash(p.x, p.y, .7, UV_C, .35); fxRing(p.x, p.y, .2, UV_C, .9, .3);
    this.float(p.x, p.y - .4, 'УФ рассеян +1 ✦', UV_C, 12);
    this.once('cut', 'Пойманный сетью луч безвреден');
  },

  // ---------- исследование ----------
  bal() { return Math.floor(this.kn - this.spent); },
  // в лавке: закон задания и не больше SHOP_N предложений; купил — на место приходит следующее, не сразу
  shopItems() { return this.shopAll().filter(it => it.k === 'rec' || this.offer.includes(it.k)); },
  /** @param {number} dt */
  tickOffer(dt) {
    const L = this.shopAll().map(it => it.k); this.offer = this.offer.filter(k => L.includes(k));
    if (!this.rs.rec || this.offer.length >= SHOP_N || (this.offerT -= dt) > 0) return;
    const k = ['red', ...UPS].find(k => L.includes(k) && !this.offer.includes(k)); if (!k) return;
    this.offer.push(k); this.offerT = SHOP_CD;
  },
  // всё, что по ходу игры открылось (понадобится — попадёт в лавку)
  shopAll() {
    if (this.doneAt !== null) return [];
    const L = [];
    // с первой горсти: шаг 3 зовёт «клавиша 1», а до второго элемента первым в лавке стояло «Лукошко больше» (урок 141)
    if ((this.seenN.size >= 2 || this.caps.hand > 0) && !this.rs.rec) L.push({ k: 'rec', ic: '◎', name: 'Рекомбинация', about: 'водород и гелий сами ловят электроны', c: A_COST, pm: UNI_LVL });
    // ответ на волны (А2): с первого перечёркнутого луча или первой волны
    if ((this.st.cut >= 1 || this.waves >= 1) && !this.rs.red) L.push({ k: 'red', ic: '∿', name: 'Разлёт туманности', about: 'туманность редеет: больше половины лучей УФ и волн уходит мимо атомов', c: A_RED, opt: true, pm: UNI_LVL });
    // улучшения: лукошко вмещает больше, сеть растёт шире
    const uc = this.up.cap, un = this.up.net;
    if (this.st.throws > 0 && uc < UP_COST.length) L.push({ k: 'cap', ic: '◡', name: 'Лукошко больше', about: `вмещает ${this.cap() + UP_CAP} e⁻ вместо ${this.cap()}`, c: UP_COST[uc], opt: true });
    if (this.st.scoop > 0 && this.up.cold < UP_COST.length) L.push({ k: 'cold', ic: '❄', name: 'Лукошко холоднее', about: `запас утекает на ${Math.round((1 - LEAK_UP) * 100)} % медленнее`, c: UP_COST[this.up.cold], opt: true });
    if (this.cl.seen && !this.up.sense) L.push({ k: 'sense', ic: '☁', name: 'Чутьё облаков', about: 'стрелки у края ведут к электронным облакам', c: CLOUD_COST, opt: true });
    if (this.st.scoop > 0 && this.netLv() < NET_R.length) L.push({ k: 'net', ic: '◎', name: 'Сеть шире', about: `радиус ${NET_R[this.netLv()]} вместо ${NET_R[this.netLv() - 1]}; шире красного круга рвёт e⁻ с атомов`, c: UP_COST[un], opt: true });
    return L;
  },
  keyOf() { return this.shopItems().length ? 1 : null; },
  buy(i) {
    const it = this.shopItems()[i];
    if (!it || !G.started || G.paused) return;
    if (this.bal() < it.c) { this.float(P.x, P.y - 1, `нужно ${it.c} ✦`, [255, 150, 130], 13); Sfx.play('fizzle'); noFunds({ x: P.x, y: P.y }, it.c, this.bal()); return; }
    if (UPS.includes(it.k)) { // улучшение, не закон
      this.spent += it.c; this.up[it.k]++; this.st.ups++; Sfx.play('upgrade');
      fxRing(this.bk.x, this.bk.y, .5, GOLD, 3, 1); this.float(this.bk.x, this.bk.y - 1.5, `${it.ic} ${it.name}`, GOLD, 15); return;
    }
    this.spent += it.c; this.rs[it.k] = 1; Sfx.play('upgrade'); Uni.learn(this, it.k, it.ic, it.name, UNI_LVL);
    fxRing(P.x, P.y, 1, GOLD, viewRadius() * .8, 1.4); this.float(P.x, P.y - 1, `${it.ic} ${it.name}`, GOLD, 16);
    if (it.k === 'red') msg('Туманность редеет: часть жёсткого света уходит мимо атомов');
    if (it.k === 'rec') msg('Водород и гелий одеваются сами, тяжёлые одеваешь ты');
  },
  renderShop: Nuclei.renderShop,

  // ---------- задание ----------
  // глава сделана, впереди проверка, а её экран ещё не показан: шаг «Свободный полёт» (core.js Exam.free, урок 193)
  steps() { return Exam.free(this, this.steps0(), ch => A_CH[ch].n); },
  // Шаги по главам (ch): 1 сеть, горсть, закон, H и He; 1.5 «Улов»; 2 ближний слой, C, N, O; 2.5 «Волна»; 3 P и S; 3.5 «Ударная волна»
  steps0() {
    const touch = isTouch(), X = this.exRes;
    /** счётчики группы главы c: пункты, прогресс, сделано @param {number} c */
    const grp = c => ({ items: A_GRP[c].map(Z => { const [d, n] = this.dressN(Z); return /** @type {[string, boolean]} */ ([`${atSym(Z)} ${d}/${n}`, d >= n]); }),
      pr: A_GRP[c].reduce((a, Z) => a + this.dressN(Z)[0], 0), d: this.grpDone(c) });
    /** чего группа ждёт от пыли соседних сверхновых @param {number} c */
    const dust = c => { const w = A_GRP[c].filter(Z => this.alien.includes(Z) && (this.dressed[Z] || 0) < this.need[Z]).map(atSym).join(', ');
      return w ? ` · ${w}: ${this.clock < DUST_T ? `пыль соседних сверхновых через ${Math.ceil(DUST_T - this.clock)} с` : 'приносит редкая пыль соседних сверхновых'}` : ''; };
    /** откуда тяжёлые группы: своя звезда и пыль @param {number} c */
    const star = c => { if (!this.fromStars || !this.own.length) return 'тяжёлых столько, сколько копит звезда до взрыва'; const sh = (this.short || []).filter(Z => A_GRP[c].includes(Z));
      return sh.length ? `что выковала твоя звезда и пыль (${sh.map(Z => `${atSym(Z)} +${this.need[Z] - this.ownN[Z]}`).join(', ')})` : 'сколько выковала твоя звезда'; };
    return [
      { t: 'Поймать электроны сетью', h: `у электронов ${touch ? 'зажать ◉' : 'зажать мышь'} и подержать: сеть ловит их, отпустить: улов в лукошке`, s: 'электрон в лукошке', d: this.st.scoop > 0, ch: 1 },
      { t: 'Рассыпать горсть на ион', h: `${touch ? 'тап по ◉' : 'клик'} у голых ионов: горсть сядет на ионы в круге`, s: 'электрон сел на ион', d: this.caps.hand > 0, ch: 1 },
      { t: 'Сформировать закон «Рекомбинация»', h: `${touch ? 'в лавке' : 'клавиша 1'} за ${A_COST} ✦`, s: 'рекомбинация', d: this.rs.rec > 0, res: 'rec', ch: 1 }, // закон — до счётчиков: иначе он спрятан за шагом на 100–200 с («Атомы» №9)
      { t: 'Одеть водород и гелий', h: 'засчитан атом, если хотя бы половину электронов дал ему ты: закон одевает их сам, но такие не в счёт. Над лукошком видно, сколько сядет', ...grp(1), s: 'водород и гелий', ch: 1 },
      { t: `Улов: поймать как можно больше электронов за ${A_UL_T} с`, h: `сеть у облака, отпустить: улов в лукошке. Следующая сеть не позже ${A_UL_GAP} с: комбо. Пустая сеть сбивает его`, s: `«Улов»: счёт ${X.ul ?? 0}`, d: X.ul !== undefined, ch: 1.5, wait: true },
      { t: 'Закрыть ближний слой тяжёлому иону', h: 'горсть на голый C, N или O: первые два электрона садятся в K-оболочку, её свет не выбивает', s: 'ближний слой', d: this.st.kHand > 0, ch: 2 },
      { t: 'Одеть углерод, азот и кислород', h: `C 6, N 7, O 8 электронов; ${star(2)} · неполный атом теряет электроны: неси сразу на весь` + dust(2), ...grp(2), s: 'углерод, азот и кислород', ch: 2 }, // «Атомы» №3
      { t: `Волна: перечеркнуть лучи и сберечь атомы за ${A_WV_T} с`, h: 'лучи волны лови сетью, каждый очко. В конце каждый твой целый атом в кадре, кроме гелия, ещё очко', s: `«Волна»: счёт ${X.wv ?? 0}`, d: X.wv !== undefined, ch: 2.5, wait: true },
      { t: 'Одеть фосфор и серу', h: `P 15, S 16 электронов, третий слой; ${star(3)} · копи горсть: неполный атом теряет электроны` + dust(3), ...grp(3), s: 'фосфор и сера', ch: 3 },
      { t: 'Ударная волна: одеть атомы, пока фронт не дошёл', h: 'за фронтом газ горячий: электроны там не садятся. Одевай ионы перед ним, за целый атом очков по его электронам', s: `«Ударная волна»: счёт ${X.sh ?? 0}`, d: X.sh !== undefined, ch: 3.5, wait: true },
    ];
  },
  // ---------- главы и проверки (как у «Звёзд»: общие chapCine, chapPraise, поток проверки core.js Exam) ----------
  /** глава счётчика элемента Z @param {number} Z */
  zGrp(Z) { return Z <= 2 ? 1 : Z <= 8 ? 2 : 3; },
  /** счётчик главы c закрыт (закрытый держится: shut) @param {number} c */
  grpDone(c) { return this.shut.has(c) || A_GRP[c].every(Z => (this.dressed[Z] || 0) >= this.need[Z]); },
  /** @param {number} Z */
  zShut(Z) { return this.shut.has(this.zGrp(Z)); },
  // глава — первого несделанного шага; всё сделано — последняя
  chapOf() { const cur = this.steps0().find(s => !s.d); return cur && cur.ch || A_CHN + .5; },
  /** глава-проверка: перед ней свободная игра и экран «Проверка» @param {number} ch */
  examCh(ch) { return !!A_CH[ch] && !!A_CH[ch].exam; },
  // часы остывания стоят: текущий шаг — проверка (свободная игра, экран, отсчёт, сама проверка)
  frozen() { const cur = this.steps0().find(s => !s.d); return !!cur && !!cur.ch && this.examCh(cur.ch); },
  // сколько туманность остывала: часы уровня без проверок (часы остывания, ★ «быстрее»)
  age() { return this.clock - this.frz; },
  /** идущая проверка с ключом k @param {string} k @returns {ExamRun | null} */
  exOn(k) { return this.exRun && this.exRun.k === k ? this.exRun : null; },
  // Глава приходит по сделанному шагу: похвала, мир живёт BEAT_T с (перед проверкой — EX_FREE с свободной игры), потом лента-пауза
  tickChapter() {
    if (this.doneAt !== null || this.advanced || this.exRun || this.banner < .5) return;
    const ch = this.chapOf(), n0 = Math.floor(this.chap), was = this.chap && Math.floor(ch) > n0 ? `Глава ${n0} «${A_CH[n0].n}»` : '';
    if (ch > this.chap) chapPraise(this, ch, was);
    this.chPend = ch > this.chap; // между главами: сделанное видно, следующая ещё не началась — время для понятий (урок 192)
    if (!Beat.held('chap', ch > this.chap, this.chap === 0 ? 0 : Exam.wait(this, ch))) return;
    this.chap = ch; this.chapAt = G.T; this.chPend = false;
    const C = A_CH[ch], n = Math.floor(ch); if (!C) return;
    Known.add('chap:a' + ch); G.taught.push(learntK('chap:a' + ch));
    chapCine(n, A_CHN, C.exam ? ` · ${A_CH[n].n}` : '', C, C.exam ?? null, was);
    if (ch === 2 || ch === 3) { this.wave = null; this.waveAt = this.clock + UVW_T0; } // волны главы — вскоре после ленты, гуще с каждой главой
    // ближний слой закрыт рукой ещё в главе 1 — понятие главы 2 на таком ионе в кадре (после ленты)
    if (ch === 2 && this.st.kHand) { const io = this.ions.find(i => !i.dead && i.Z > 2 && i.ne >= 2 && (i.hN || 0) >= 2 && inView(i.x, i.y, -1)); if (io) this.kSpot(io); }
  },
  // понятие главы 2: щит K-оболочки (до главы 2 это ещё не урок: одно понятие за раз) @param {any} io
  kSpot(io) { this.spot(io, 'Ближний слой', 'первые два электрона садятся ближе всех к ядру.\nЭто K-оболочка: её жёсткий свет и волна не выбивают.\nИон с ней уже не голый, остальное донеси горстью', 1.4, () => !io.dead && this.ions.includes(io)); },
  // спокойный момент для понятий «по случаю» (Spot с calm): между главами или A_CALM с после ленты главы (урок 192)
  calm() { return this.chPend || G.T - this.chapAt < A_CALM; },
  // проверка главы сейчас: её лента показана и её шаг текущий; иначе 0
  exNow() {
    const C = A_CH[this.chap]; if (!C || !C.k || this.exRes[C.k] !== undefined || this.doneAt !== null) return 0;
    const cur = this.steps0().find(s => !s.d); return cur && cur.ch === this.chap ? this.chap : 0;
  },
  /** @param {number} dt */
  tickExam(dt) {
    const R = this.exRun, ch = R ? R.ch : this.exNow(), C = A_CH[ch];
    Exam.tick(this, dt, ch, C && C.k ? this.exSpec(C.k) : null);
    if (!this.exOn('sh')) this.front = null;
  },
  // что считается и как идёт проверка — всё остальное (отсчёт, плашка, рекорд, экран итога) у core.js Exam
  /** @param {string} k @returns {ExamSpec} */
  exSpec(k) {
    if (k === 'ul') return { k, n: 'Улов', lb: 'a.ul', T: A_UL_T,
      start: () => { this.wave = null; const c = this.ulCloud(); Spot.show(c, 'Комбо', `сеть за сетью, не дольше ${A_UL_GAP} с между ними,\nидёт дороже: за два, потом за три.\nПустая сеть: комбо с начала`, c.r, () => !!this.exRun); },
      hud: R => [`e⁻ ${R.m}`, `комбо ×${Exam.mul(R, A_UL_GAP, A_UL_STEP, A_UL_MUL)}`, `счёт ${R.s}`], pay: R => Math.round(R.s / A_UL_PAY),
      sum: (R, pay) => `электронов в лукошке ${R.m}, сетей подряд до ${R.best}: счёт ${R.s}, +${pay} ✦` };
    if (k === 'wv') return { k, n: 'Волна', lb: 'a.wv', T: null, left: R => Math.max(0, A_WV_T - R.t),
      start: R => { this.wave = null; this.exW = 0; this.wvSv = null; R.cd = 1; for (const io of this.ions) io.wh = false; },
      // волна раз в A_WV_GAP, третья и дальше — с двух сторон; время вышло без очков — волны идут, пока не перечеркнёшь луч
      tick: (dt, R) => {
        if (!this.wave && R.t >= R.cd && (R.t < A_WV_T - 6 || (R.t >= A_WV_T && !R.s))) { this.startWave(this.exW >= 2 ? 2 : 1, UVW_N[0]); this.exW++; R.cd = R.t + A_WV_GAP; }
        this.tickWave(dt, false);
      },
      over: R => {
        if (R.t < A_WV_T || this.wave) return false;
        if (this.wvSv === null) { this.wvSv = R.m = this.survivors(); R.s += R.m; }
        return R.s > 0;
      },
      hud: R => R.t >= A_WV_T && !R.s ? ['время вышло: нужно хотя бы одно очко', 'лови луч сетью'] : [`лучей ${R.n}`, ...(this.wvSv !== null ? [`атомов ${R.m}`] : []), `счёт ${R.s}`], pay: R => R.s,
      sum: (R, pay) => `перечёркнуто лучей ${R.n}, уцелело твоих атомов ${R.m}: счёт ${R.s}, +${pay} ✦` };
    return { k, n: 'Ударная волна', lb: 'a.sh', T: null, left: R => Math.max(0, A_SH_T - R.t),
      start: () => this.shStart(), tick: (dt, R) => this.shTick(R), over: R => R.t >= A_SH_T,
      hud: R => [`атомов ${R.n}`, `счёт ${R.s}`], pay: R => Math.round(R.s / A_SH_PAY),
      sum: (R, pay) => R.n ? `целых атомов до фронта ${R.n}: счёт ${R.s}, +${pay} ✦` : 'фронт прошёл, а целых атомов перед ним не было' };
  },
  // «Улов»: облако с большим запасом рядом с лукошком, на виду
  ulCloud() {
    const a = Math.random() * TAU, d = rnd(3.5, 5), c = { x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, r: CLOUD_R, res: A_UL_RES, age: 1, gone: -1, ph: Math.random() * TAU };
    this.clouds.push(c); return c;
  },
  // «Волна»: твои целые атомы в кадре (не гелий: его волна не берёт), которых волна не задела
  survivors() { return this.ions.filter(i => !i.dead && i.Z !== 2 && i.ne >= i.Z && !i.wh && (i.hN || 0) * 2 >= i.Z && inRef(i.x, i.y)).length; },
  // ---------- ударная волна (финал главы 3, А3) ----------
  // фронт — прямая поперёк хода u, идёт из-за края кадра-эталона через весь кадр за A_SH_T; впереди — сгусток выброса
  shStart() {
    this.wave = null;
    const a = Math.random() * TAU, ux = Math.cos(a), uy = Math.sin(a), [hw, hh] = halfView(refZ()), D = hw * Math.abs(ux) + hh * Math.abs(uy) + 1, O = hw * Math.abs(uy) + hh * Math.abs(ux);
    const F = this.front = { x: P.x, y: P.y, ux, uy, D, V: 2 * D / A_SH_T, pos: -D };
    // сгусток выброса: голые тяжёлые ядра по всему кадру (ближние к фронту он накроет первыми)
    const Zs = [6, 8, 7, 8, 6, 15, 16, 8];
    for (let i = 0; i < A_SH_N; i++) {
      const s = -D * .6 + D * 1.45 * (i + Math.random()) / A_SH_N, o = rnd(-.8, .8) * O, io = this.ion(Zs[i % Zs.length], F.x + ux * s - uy * o, F.y + uy * s + ux * o, 0);
      io.sh = true; this.ions.push(io);
    }
    this.addCloudAt(F.x + ux * D * .55, F.y + uy * D * .55, CLOUD_RES[1]); // электроны впереди: облако, пока фронт не дошёл
    const [vw, vh] = halfView(), e = Math.min(D * .8, (vw * Math.abs(ux) + vh * Math.abs(uy)) * .75), at = { x: F.x - ux * e, y: F.y - uy * e }; // откуда идёт, на экране
    this.spot(at, 'Ударная волна', 'фронт ударной волны твоей сверхновой.\nЗа ним газ снова горячий: электроны не садятся,\nа недоодетый ион теряет всё, кроме ближнего слоя.\nЦелый атом фронт не тронет: одевай впереди него', 3, () => !!this.front);
  },
  /** @param {number} x @param {number} y @param {number} res */
  addCloudAt(x, y, res) { this.clouds.push({ x, y, r: CLOUD_R, res, age: 0, gone: -1, ph: Math.random() * TAU }); },
  /** за фронтом ударной волны (полоса, что он прошёл): газ горячий @param {number} x @param {number} y */
  hotAt(x, y) {
    const F = this.front; if (!F) return false;
    const s = torD(x - F.x) * F.ux + torD(y - F.y) * F.uy;
    return s < F.pos && s > -F.D - 6;
  },
  /** фронт идёт: за ним недоодетые теряют всё сверх K-оболочки, свободные электроны и облака уносит @param {ExamRun} R */
  shTick(R) {
    const F = this.front; if (!F) return;
    F.pos = -F.D + F.V * R.t;
    let n = 0;
    for (const io of this.ions) {
      if (io.dead || io.ne >= io.Z || !this.hotAt(io.x, io.y)) continue;
      const k = io.Z > 2 ? Math.min(io.ne, 2) : io.Z === 2 ? io.ne : 0;
      if (k < io.ne) { io.ne = k; io.hN = Math.min(io.hN || 0, k); io.debt = 0; io.lk = 0; if (inView(io.x, io.y, 0)) { fxRing(io.x, io.y, .3, [255, 150, 110], 1.4, .4); n++; } }
    }
    if (n && G.T - (this.shT || -9) > 1.5) { this.shT = G.T; Sfx.play('fizzle'); }
    for (const e of this.el) if (!e.dead && !e.net && e.fly === undefined && this.hotAt(e.x, e.y)) e.dead = true;
    for (const c of this.clouds) if (c.gone < 0 && this.hotAt(c.x, c.y)) c.gone = 0;
    this.fe = this.fe.filter(f => { if (!this.hotAt(f.io.x, f.io.y)) return true; f.io.pend = Math.max(0, (f.io.pend || 0) - 1); return false; });
  },
  starPool() {
    return [
      { t: 'свет не выбил ни одного твоего электрона', bad: () => this.st.ionized > 0, atEnd: true },
      { t: '6 электронов одной сетью', ok: () => this.st.best >= 6 },
      { t: 'погасить сетью 5 лучей УФ', ok: () => this.st.cut >= 5 },
      { t: 'одна горсть одела 2 иона', ok: () => this.st.multi >= 2 },
      { t: 'быстрее 2:30', bad: () => this.age() > 150, atEnd: true }, // счётчики подняли работу: 2:00 не брал никто («Атомы» №8); часы проверок не в счёт
      { t: 'кислород раньше углерода', ok: () => this.seenN.has(8) && !this.seenN.has(6), bad: () => this.seenN.has(6) && !this.seenN.has(8) },
    ];
  },
  tickStars(end) { tickStars(this.stars, end, () => { this.kn += 10; this.float(P.x, P.y - 1, '★ +10 ✦', [255, 215, 110], 17); }, this.failed); },
  tally() {
    const n = this.caps.hand + this.caps.auto, [at, all] = this.aEnd ?? this.atomsN(); // те же атомы, что в доле, и на тот же миг
    return { name: 'Атомы', rows: [['⏱ уровень', fmtClock(this.doneAt ?? this.clock)], ['доля нейтральных', `${aPct(this.nEnd ?? this.neutral())} %`], ['нейтральных атомов', `${at} из ${all}`], ['одето H · He · C · N · O · P · S', AT_NEED.map(Z => this.dressed[Z] || 0).join(' · ')], ...(this.dnOwn ? [['тяжёлых своей звезды', this.dnOwn]] : []), ['электроны горстями', this.caps.hand], ['электроны от Вселенной', this.caps.auto], ['зачерпнуто · горстей', `${this.st.scoop} · ${this.st.throws}`], ['УФ перечёркнуто', this.st.cut], ['проверки: улов · волна · ударная волна', ['ul', 'wv', 'sh'].map(k => this.exRes[k] ?? 'нет').join(' · ')]], auto: [this.caps.auto, n], stars: this.stars };
  },
  cheat() {
    this.cheated = true; for (const io of this.ions) { io.ne = io.Z; this.seenN.add(io.Z); } for (const Z of AT_NEED) { this.seenN.add(Z); this.dressed[Z] = Math.max(this.dressed[Z] || 0, this.need[Z]); }
    this.st.scoop++; this.caps.hand++; this.rs.rec = 1; this.st.kHand ||= 1; for (const c of [1, 2, 3]) this.shut.add(c);
    this.exRes.ul ??= 0; this.exRes.wv ??= 0; this.exRes.sh ??= 0; this.exRun = null; this.exCh = 0; this.front = null;
  },

  // ---------- рисование ----------
  draw(al) {
    const z = cam.z;
    // течение: пылинки с коротким хвостом по ходу вихря
    for (const m of this.motes) {
      const [sx, sy] = W2S(m.x, m.y), a = .22 * al * Math.min(1, m.t, (m.life - m.t)) ;
      if (a > .01) line(sx, sy, sx - m.vx * .6 * z, sy - m.vy * .6 * z, [180, 190, 255], a, 1.2);
    }
    this.drawFront(al);
    // электронные облака: голубое пятно, по краю — пунктир; сколько осталось — подписью
    for (const c of this.clouds) {
      const [sx, sy] = W2S(c.x, c.y), R = c.r * z; if (!onScreen(sx, sy, R + 40)) continue;
      const a = al * Math.min(1, c.age) * (c.gone >= 0 ? clamp(1 - c.gone / 1.5, 0, 1) : 1), left = c.res + this.cloudLive(c), w = .6 + .4 * Math.min(1, left / CLOUD_RES[0]);
      glow(sx, sy, R * 1.5, CLOUD_C, (.12 + .04 * Math.sin(G.T * 2 + c.ph)) * w * a);
      ring(sx, sy, R, CLOUD_C, .3 * w * a, 1.2, [3, 6]);
      if (c.gone < 0 && left && Math.hypot(c.x - this.bk.x, c.y - this.bk.y) > c.r + 1.5) label(`облако e⁻ · ${left}`, sx, sy + R + 14, 12, CLOUD_C, .75 * a, 700);
    }
    for (const p of this.ph) {
      const [sx, sy] = W2S(p.x, p.y); if (!onScreen(sx, sy, 40)) continue;
      if (p.hard) { // УФ: яркий, с длинным хвостом — видно издалека, успей перечеркнуть
        const tl = p.wv ? .2 : .09; line(sx, sy, sx - p.vx * tl * z, sy - p.vy * tl * z, UV_C, .85 * al, Math.max(2, .14 * z)); // волна — хвост длиннее: видно фронт
        glow(sx, sy, Math.max(6, .5 * z), UV_C, (.45 + .25 * Math.sin(G.T * 18)) * al);
      } else if (p.esc) line(sx, sy, sx - p.vx * .07 * z, sy - p.vy * .07 * z, UV_C, .45 * clamp(1 - (p.t - p.redT) / 1.2, 0, 1) * al, Math.max(1.6, .1 * z)); // ушёл из туманности — гаснет вдали
      else line(sx, sy, sx - p.vx * .05 * z, sy - p.vy * .05 * z, p.cut ? UV_C : [255, 200, 140], (p.cut ? .4 : .25) * al, Math.max(1.2, .08 * z));
    }
    // сеть: круг под пальцем, ступени радиуса — засечками по кругу (как шкала поля в «Частицах»)
    if (this.net && this.net.r && this.net.t > TAP_T * .5) { // клик сетью не мигает: она видна, когда держишь (урок 141)
      const N = this.net, [sx, sy] = W2S(N.x, N.y), R = N.r * z, fl = clamp(1 - (G.T - (N.fl || -9)) / .25, 0, 1), M = this.netLv();
      const hot = N.r > NET_SAFE, c = hot ? [255, 140, 120] : [170, 255, 210];
      glow(sx, sy, R * 1.1, c, (.08 + .15 * fl) * al);
      ring(sx, sy, R, c, (.55 + .4 * fl) * al, 2 + 2 * fl);
      const Rm = NET_R[M - 1] * z; if (R < Rm - 1) ring(sx, sy, Rm, [255, 255, 255], .12 * al, 1, [4, 6]); // до куда дорастёт
      if (NET_SAFE < NET_R[M - 1]) ring(sx, sy, NET_SAFE * z, [255, 140, 120], (hot ? .45 : .2) * al, 1, [2, 5]); // шире — опасно
      ctx.save(); ctx.strokeStyle = rgb([170, 255, 210], .18 * al); ctx.lineWidth = 1; ctx.beginPath();
      for (let k = 0; k < 6; k++) { const an = k / 6 * Math.PI + G.T * .4; ctx.moveTo(sx + Math.cos(an) * R, sy + Math.sin(an) * R); ctx.lineTo(sx - Math.cos(an) * R, sy - Math.sin(an) * R); }
      ctx.stroke(); ctx.restore();
      if (hot) label('шире: срывает e⁻ с атомов', sx, sy + R + 14, 12, [255, 160, 140], .8 * al, 700);
    }
    for (const io of this.ions) this.drawIon(io, al);
    for (const e of this.el) {
      const [sx, sy] = W2S(e.x, e.y); if (!onScreen(sx, sy, 20)) continue;
      const a = al * appear(e.age);
      if (e.fly !== undefined) { glow(sx, sy, Math.max(5, .45 * z), [170, 255, 210], .7 * a); ball(sx, sy, Math.max(1.6, .1 * z), [230, 255, 240], a); }
      else if (e.cl) { glow(sx, sy, Math.max(3, .3 * z), CLOUD_C, .45 * a); ball(sx, sy, Math.max(1.2, .08 * z), [225, 245, 255], a); }
      else { line(sx, sy, sx - e.vx * .05 * z, sy - e.vy * .05 * z, [120, 190, 255], .4 * a, Math.max(1, .07 * z)); glow(sx, sy, Math.max(3, .3 * z), [120, 200, 255], .55 * a); ball(sx, sy, Math.max(1.2, .08 * z), [200, 235, 255], a); }
    }
    // электроны горсти, что садятся на ионы
    for (const f of this.fe) {
      if (f.t < 0) continue;
      const [sx, sy] = W2S(f.x, f.y); glow(sx, sy, Math.max(4, .35 * z), [170, 255, 210], .7 * al); ball(sx, sy, Math.max(1.6, .1 * z), [230, 255, 240], al);
    }
  },
  // один ион или атом — и в мире, и в кодексе (урок 153)
  drawIon(io, al) {
    const z = cam.z;
    const [sx, sy] = W2S(io.x, io.y); if (!onScreen(sx, sy, 60)) return;
    const ka = appear(io.age), a = al * ka, c = atCol(io.Z), r = (.3 + .06 * Math.min(io.Z, 10)) * z * popIn(ka), Q = io.Z - io.ne;
    // голый ион светится розовым (Hα): одел — пятно гаснет, туманность темнеет там, где ты работал
    if (Q > 0) glow(sx, sy, 2.6 * z, [255, 120, 150], (.1 + .14 * Q / io.Z) * a);
    else glow(sx, sy, r * 3.2, c, .22 * a);
    ball(sx, sy, r, c, a);
    const gn = io.ne;
    // закрытая оболочка — щит: гелий целиком, у C/N/O — K (первые два)
    if (io.Z >= 2 && gn >= 2) ring(sx, sy, .55 * z + r, [160, 240, 255], (io.Z === 2 ? .55 : .3) * a, io.Z === 2 ? 2 : 1.2);
    for (let i = 0; i < gn; i++) { // оболочки K (2), L (8), M (у P и S — остальное)
      const sh = i < 2 ? 0 : i < 10 ? 1 : 2, i0 = [0, 2, 10][sh], n = Math.min(gn, [2, 10, 99][sh]) - i0, k = i - i0;
      const R = [.55, .95, 1.35][sh] * z + r, an = io.rot * [1.4, .9, .6][sh] + k / n * TAU;
      ball(sx + Math.cos(an) * R, sy + Math.sin(an) * R, Math.max(1.4, .09 * z), [200, 235, 255], a);
    }
    // подпись — над внешней орбитой и на плашке: у гелия свечение почти белое, белые буквы на нём терялись
    if (io.lk > 0) { ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(sx, sy, .95 * z + r + 5, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - io.lk / PART_T)); ctx.strokeStyle = rgb([255, 170, 120], .75 * a); ctx.lineWidth = 2; ctx.stroke(); } // недоодетый: время до потери e⁻
    const top = gn > 10 ? 1.35 * z + r : gn > 2 ? .95 * z + r : gn > 0 ? .55 * z + r : r;
    tag(ionSym(io.Z, io.ne), sx, sy - top - 13, 12, Q > 0 ? [255, 190, 205] : [255, 255, 255], .9 * a, 700);
  },
  // лукошко лептонов — в центре экрана: плетёная чаша, в ней холодные электроны; сколько — числом под ней
  drawBasket(al) {
    if (!G.started || G.prev) return;
    const [x, y] = W2S(this.bk.x, this.bk.y), n = this.bk.n, R = 24, held = !!this.net;
    const pulse = clamp(1 - (G.T - this.bk.fl) / .3, 0, 1), a = al * (n ? 1 : .55);
    glow(x, y, R * 2.2, [170, 255, 210], (.12 + .25 * pulse + (held ? .2 : 0)) * a);
    // электроны внутри — по спирали, чуть дрожат
    for (let i = 0; i < n; i++) {
      const an = i * 2.4 + G.T * .7, rr = R * .78 * Math.sqrt((i + .5) / this.cap());
      ball(x + Math.cos(an) * rr, y - 2 + Math.sin(an) * rr * .55, 2.2, [220, 255, 235], a);
    }
    // чаша: дно — дуга, край — эллипс; плетение — косые штрихи
    ctx.save(); ctx.globalAlpha = 1;
    ctx.strokeStyle = rgb([235, 200, 140], .85 * a); ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y - 2, R, .1, Math.PI - .1); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y - 2, R, R * .32, 0, 0, TAU); ctx.stroke();
    ctx.lineWidth = 1; ctx.strokeStyle = rgb([235, 200, 140], .4 * a);
    for (let k = -3; k <= 3; k++) { const x0 = x + k * R * .27; ctx.beginPath(); ctx.moveTo(x0 - 4, y + 2); ctx.lineTo(x0 + 4, y + R * .85 * Math.sqrt(1 - (k / 3.6) ** 2)); ctx.stroke(); }
    ctx.restore();
    label(n ? `e⁻ ${n}/${this.cap()}` : 'пусто', x, y + R + 14, 13, n >= this.cap() ? [255, 190, 150] : [220, 255, 235], .9 * al, 700);
  },
  drawPlayer(al) {
    ctx.globalAlpha = al;
    const hint = G.started && !G.paused && !G.prev && this.doneAt === null && !this.net;
    // только то, что видно: не под панелью задания сверху и не у края
    const near = o => Math.hypot(o.x - this.bk.x, o.y - this.bk.y), clear = o => { const [x, y] = W2S(o.x, o.y); return x > 70 && x < G.W - 70 && y > Math.min(230, G.H * .35) && y < G.H - 90; };
    if (hint && this.st.scoop === 0) {
      // подсказка: сеть растёт вокруг лукошка (кольцо на лукошке, а не на бегущем электроне: не скачет по экрану)
      if (Tips.ok('atoms:brake')) { const [sx, sy] = W2S(this.bk.x, this.bk.y), r = NET_R[2] * cam.z * (.4 + .6 * ((G.T * .7) % 1)); ring(sx, sy, r, [170, 255, 210], .7 * al, 2); tipLine(isTouch() ? 'лукошко к электронам, зажать ◉ и держать' : 'лукошко к электронам, зажать мышь и держать', al); }
    } else if (hint) {
      // следующий урок — показом: горсть из лукошка на голый ион, потом луч УФ (перечеркни)
      const io = this.caps.hand === 0 && this.bk.n > 0 ? Pin.get('atoms:io', i => this.ions.includes(i) && i.ne < i.Z && clear(i) && near(i) < 12,
        () => this.ions.filter(i => i.ne < i.Z && i.age > 1 && clear(i) && near(i) > 3 && near(i) < 10).sort((u, v) => near(u) - near(v))[0]) : null;
      const p = !io && this.st.cut === 0 ? Pin.get('atoms:uv', q => this.ph.includes(q) && clear(q), () => this.ph.find(p => p.hard && p.t > .4 && clear(p))) : null;
      if (io) { if (Tips.ok('atoms:sling')) { const [sx, sy] = W2S(io.x, io.y); ring(sx, sy, 2.6 * cam.z * .5 + 3 * Math.sin(G.T * 5), [255, 190, 205], .7 * al, 2); tipLine(isTouch() ? 'лукошко к голому иону, тап по ◉' : 'лукошко к голому иону, клик', al); } }
      else if (p) { if (Tips.ok('atoms:cut')) { const [sx, sy] = W2S(p.x, p.y); ring(sx, sy, 16 + 3 * Math.sin(G.T * 5), UV_C, .8 * al, 2); tipLine('поймать луч УФ сетью', al); } }
    }
    this.drawBasket(al);
    // круг горсти: голые ионы в нём оденет клик; что сядет — подписью
    if (G.started && !G.prev && this.doneAt === null && !this.net && this.bk.n > 0) {
      const [bx, by] = W2S(this.bk.x, this.bk.y), pp = this.pourPlan();
      ring(bx, by, this.pourR() * cam.z, pp ? pp.c : [255, 255, 255], (pp ? .45 : .12) * al, 1.5, [6, 6]);
      if (pp) label(pp.label, bx, by - this.pourR() * cam.z - 12, 13, pp.c, .9 * al, 700);
    }
    if (!G.prev) { this.drawHunt(al); this.drawWave(al); if (this.up.sense && this.doneAt === null) edgeArrows(this.clouds.filter(c => c.gone < 0).map(c => [c.x, c.y, `e⁻ ${c.res + this.cloudLive(c)}`, CLOUD_C]), CLOUD_N); }
    for (const fl of this.floats) { const [fx, fy] = W2S(fl.x, fl.y); labelIn(fl.txt, fx, fy - 16 - fl.t * 26, fl.sz, fl.c, clamp(1.6 - fl.t, 0, 1), 700); }
    ctx.globalAlpha = 1;
  },
  // фронт ударной волны: светящаяся черта поперёк хода, за ней — горячая розово-рыжая полоса; за кадром — стрелка
  drawFront(al) {
    const F = this.front; if (!F) return;
    const z = cam.z, px = -F.uy, py = F.ux, Lw = Math.hypot(G.W, G.H) / z;
    // точка фронта, ближайшая к камере
    const d = torD(cam.x - F.x) * F.ux + torD(cam.y - F.y) * F.uy, cx = cam.x + F.ux * (F.pos - d), cy = cam.y + F.uy * (F.pos - d);
    const back = Math.max(0, F.pos + F.D + 6), pu = .75 + .25 * Math.sin(G.T * 6);
    const A = W2S(cx + px * Lw, cy + py * Lw), B = W2S(cx - px * Lw, cy - py * Lw), C = W2S(cx - px * Lw - F.ux * back, cy - py * Lw - F.uy * back), D = W2S(cx + px * Lw - F.ux * back, cy + py * Lw - F.uy * back);
    ctx.save(); ctx.globalAlpha = 1;
    ctx.fillStyle = rgb([255, 120, 90], .1 * al); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(C[0], C[1]); ctx.lineTo(D[0], D[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = rgb([255, 170, 120], .85 * pu * al); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
    ctx.strokeStyle = rgb([255, 120, 90], .25 * al); ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
    ctx.restore();
    const [sx, sy] = W2S(cx + F.ux * 1.2, cy + F.uy * 1.2);
    if (onScreen(sx, sy, -20)) label('ударная волна: за ней газ горячий', sx, sy, 13, [255, 190, 150], .9 * al, 800);
    else edgeArrows([[cx, cy, 'фронт', [255, 170, 120]]], 1);
  },
  // волна УФ идёт: край, откуда придёт, мигает фиолетовым, с отсчётом
  drawWave(al) {
    const W = this.wave; if (!W || W.t >= UVW_WARN + .3) return;
    const pu = .5 + .5 * Math.sin(G.T * 12), rest = Math.max(0, Math.ceil(UVW_WARN - W.t));
    for (const a of W.a) { // с каждой стороны, откуда придёт (глава 3 — с двух)
      const [x, y, an] = edgeAt(P.x + Math.cos(a) * 1e3, P.y + Math.sin(a) * 1e3);
      glow(x, y, 90, UV_C, (.25 + .3 * pu) * al);
      ctx.save(); ctx.globalAlpha = 1; ctx.strokeStyle = rgb(UV_C, (.5 + .4 * pu) * al); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(G.W / 2, G.H / 2, Math.hypot(x - G.W / 2, y - G.H / 2), an - .35, an + .35); ctx.stroke(); ctx.restore();
      label(rest ? `волна УФ через ${rest}` : 'волна УФ', x - Math.cos(an) * 46, y - Math.sin(an) * 30, 13, UV_C, .95 * al, 800);
    }
  },
  // охота за последними процентами: голые ионы, что идут в долю, — тонкое розовое кольцо (цвет свечения),
  // а те, что за краем экрана (счёт идёт и на A_REFM за кадром), — стрелки у края с символом иона
  drawHunt(al) {
    // ушёл за облаком далеко от своей туманности: стрелка назад, к ионам, что идут в счёт (урок 141)
    if (this.doneAt === null && !this.inNeb(P.x, P.y)) edgeArrows([[this.zc.x, this.zc.y, 'твоя туманность', [255, 140, 170]]], 1);
    const L = this.huntList(); if (!L.length) return;
    const z = cam.z, pu = .35 + .2 * Math.sin(G.T * 4);
    for (const io of L) {
      const [sx, sy] = W2S(io.x, io.y); if (!onScreen(sx, sy, 30)) continue;
      ring(sx, sy, (.3 + .06 * Math.min(io.Z, 10)) * z + 1.2 * z + 6, [255, 140, 170], pu * al, 1.5, [5, 5]);
    }
    edgeArrows(L.map(io => [io.x, io.y, ionSym(io.Z, io.ne)]), HUNT_N);
    ctx.globalAlpha = al;
  },
  // свечение ионизованного газа (Hα, розовое): гаснет, как только электроны садятся на ядра
  fog() { return .3 * (1 - smooth(.15, .9, this.neutral())) * smooth(0, 2, this.t); }, // общее марево слабее: свечение — пятнами у голых ионов (draw)
  overlay(al) {
    const fog = this.fog() * al;
    if (fog > .01) { ctx.fillStyle = `rgba(255,120,150,${fog * .4})`; ctx.fillRect(0, 0, G.W, G.H); }
    if (!G.started) return;
    const left = this.doneAt === null ? fmtClock(this.clock) : (this.failed ? '' : '✓ ') + fmtClock(this.doneAt);
    hudClock(al, left, this.doneAt === null ? [255, 255, 255] : this.failed ? [255, 170, 140] : [140, 235, 170], this.bal(), []);
    if (!G.prev) hudTask(al, this.tk, `${G.W < 520 ? '' : 'УРОВЕНЬ 5 · '}ГЛАВА ${Math.max(1, Math.floor(this.chap))} ИЗ ${A_CHN}`, this.steps(), this.stars, 'Атомы одеты');
    // проверка: время и счёт плашкой под карточкой задания, отсчёт — цифрой посреди кадра (core.js Exam, урок 193)
    const EC = A_CH[this.exRun ? this.exRun.ch : this.exCh];
    if (EC && EC.k && !G.prev && !Spot.on && !Cine.stop) Exam.draw(this, Exam.hud(this, this.exSpec(EC.k)), EC.n, G.W / 2, G.H / 2, 70, Math.max(G.H * .2, (G.taskY || 150) + 28));
    if (!G.prev && this.doneAt === null && this.coolAt !== null && (!Spot.on || Spot.o === REST_AT)) { // часы остывания (под стоп-кадром — его текст на их месте) — как «остынет через» в «Ядрах»
      const rest = Math.max(0, this.coolLen - (this.age() - this.coolAt)), c = rest < 20 ? [255, 140, 120] : [205, 200, 230];
      // что не сделано — всё (не только %); не влезло в ширину — две строки, каждая по ширине экрана
      const a = `остынет сама через ${fmtClock(rest)}`, b = `осталось: ${this.left()}`, y = aboveShop(), w = G.W - 24;
      ctx.font = '700 13px system-ui,sans-serif';
      if (ctx.measureText(a + ' · ' + b).width <= w) label(a + ' · ' + b, G.W / 2, y, 13, c, .85 * al, 700);
      else { label(fitText(b, 13, 700, w), G.W / 2, y - 17, 13, c, .85 * al, 700); label(a, G.W / 2, y, 13, c, .85 * al, 700); }
    }
    hudBanner(this.banner, 'УРОВЕНЬ 5 · туманность сверхновой', 'Атомы', 'туманность расширяется и остывает: одеть её ионы электронами', al, 'ядро + электроны → атом');
    ctx.globalAlpha = 1;
  },
  showCodex() { return false; },
  // новое понятие — стоп-кадр (раз за игру, очередь Spot) @param {any} o @param {string} t @param {string} sub @param {number} [r]
  spot(o, t, sub, r = 1.4, ok = null) { Spot.show(o, t, sub, r, ok); },
  spotOk() { return this.doneAt === null; }, // после конца стоп-кадр не нужен
  viewR() { return A_VIEW; },
  hud() { return { title: '', sub: `T ≈ ${Math.round(30 + 120 * this.Ta) * 100} K`, lines: [], goal: '', laws: [] }; },
};
