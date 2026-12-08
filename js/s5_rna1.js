"use strict";
/* Уровень 8. Мир РНК — прототип новой концепции «Путь буквы» по адресу ?rna=1 (автор 07.12: «я бы хотел чтобы мы начинали
   одним из 4 нуклеотидов (в том числе и слабым) … путешествуем по бульону и собираем осколки, перемежая те же самые циклы
   холода и тепла … в самом конце игры, фиксируются какие-то несколько самых распространенных цепочек»; «Прототип делаем рядом»).
   Концепция — design/8_rna_new.md; нынешний уровень (s5_rna.js) не тронут, отсюда берутся его звенья LINK, FX, O_D и законы
   кривых. Что здесь:
   - твоя нить начинается одной буквой (выбор из четырёх; кривых в бульоне «Органики» больше половины — все четыре кривые), ты
     ведёшь её по тору (автор 07.12: «мы же не буква»);
   - тело: сытость тает (длинная нить тратит больше), пища даёт сытость и ✦; прочность, броня, скорость, деление — свойства тела;
   - нить растёт концами по одной букве: место под неё покупается в лавке за ✦ (одно за раз), буква пришивается касанием кольца
     на конце и стоит сытости (прогрессия медленнее: автор 07.12); нить от 4 букв покупает место, только когда её семья дала
     потомка (автор 08.12); обычные нити пришивают и осколки, но растут медленно;
   - буквы различаются: A быстрая, U дешёвая и хрупкая, G крепкая и тяжёлая, C стойкая к ферменту и теплу (RV_NT); от них же
     дальность рывка и его перезарядка;
   - развитие буквы: элемент (метил, сера, магний, фермент) цепляется к букве; копии получают его, только если оно
     закрепилось (шанс при делении); фермент растворяет нити короче себя, а голодный — и свободные буквы, в пищу;
   - гибель (голод, растворили) не конец: ты продолжаешься в копии своего вида, а без копий — нитью вида без последней буквы и развития;
   - левый зажим на пустом — рывок (рывок в паразита рвёт его), на своём звене — отсечь; клик по своей нити — дать начало
     виду, по копии своего вида — пересесть; правая кнопка — развернуться (во время зажима — отмена);
   - вид копируется гнёздами боком: буква, парная той, что напротив, защёлкивается, когда проплываешь рядом. Копирует только вид:
     вырос или отсёк — гнёзда гаснут до нового вида; копии прежнего вида становятся обычными и собираются сами;
   - обычные сборщики (три невыбранные буквы, дикие нити, отпущенные поколения) пришивают всё, что коснулось, и копируют себя;
   - копия в три слоя (автор 08.12): к нити — пара, к паре — копия, такая же, как ты; в тепле копия отделяется, пара растворяется
     в пищу; шатание даёт мутанта, он не твоя семья;
   - тепло отделяет готовые копии (глава 2), с главы 3 жжёт; прохладные поры глины; паразиты; законы и магазин;
   - глава 4: перепись семей; финал «Жиры» — пузырьки смыкаются, фиксируются пять самых частых семей внутри и все выше порога. */

// поле зрения (радиус) — нить длинная, кадр чуть шире, чем у «Органики»
const RV_VIEW = 15;
// нить: длиннее RV_MAX буква не пришивается (кроме «Охоты»: лишнее отпадает с хвоста); вид, копия и проверка потомком — от RV_TPL букв
// (было 5; автор 08.12 о проверке потомком: «давай с 4 букв»)
const RV_MAX = 12, RV_TPL = 4;
// ведение: скорость головы и тяжесть (на каждую букву после первой); RV_RING — радиус кольца на конце, ловящего осколок
const RV_V = 7.5, RV_HEAVY = .05, RV_RING = 1.5;
// паразита рвёт рывок (автор 08.12: «паразита не надо рвать нажатием, мы же управляем своим видом в этот момент. придумай
// другую механику»): голова в рывке ближе RV_RAM_R к букве паразита — он разорван
const RV_RAM_R = 1.4;
// укус (автор 08.12: «свободные буквы почти невозможно найти, может мы как-то будем отламывать буквы когда кусаем? или толчки»):
// голова в рывке ближе RV_RAM_R к букве обычной нити или осколка отламывает эту букву — она свободна; один укус за рывок,
// отломанная пришивается через RV_BITE_NOG с (успеть увидеть, что отломил)
const RV_BITE_NOG = .3;
// тело червя (автор 08.12: «давай добавим физику червя для нашего нуклеотида»): буквы плывут по инерции, вдоль тела легко
// (затухание RV_WORM_LON в с), поперёк вязнут (RV_WORM_LAT) — тело идёт по следу головы; на ходу по телу бежит волна изгиба
// (размах RV_WORM_A на полной скорости, RV_WORM_W рад на букву, RV_WORM_K рад на единицу пути головы) — буквы сдвинуты поперёк
// хребта, который идёт по следу; звено хребта — пружина, тянется и сжимается не больше RV_WORM_S от шага; RV_WORM_BEND — упругость изгиба
const RV_WORM_LON = 1.5, RV_WORM_LAT = 12, RV_WORM_A = .35, RV_WORM_W = .8, RV_WORM_K = .55, RV_WORM_S = .05, RV_WORM_BEND = .12, RV_WORM_DUP = .3; // RV_WORM_DUP — доля волны у нити с парой: двойная нить жёстче
// рывок: скорость при силе 0…1, длительность, зарядка до полной силы, перезарядка после; нажатие короче RV_TAP — клик
const RV_D0 = 11, RV_D1 = 24, RV_DT = .4, RV_CHG = .8, RV_DCD = 3, RV_TAP = .2;
// отсечь своё звено и разорвать паразита: сколько держать после клика
const RV_CUT = .7;
// отсечённое, отпавшее и рассыпанное столько секунд не пришивается обратно (иначе кольцо на конце сразу ловит его снова)
const RV_NOG = 1.5;
// гнездо копии ловит букву ближе RV_SLOT
const RV_SLOT = 1.9;
// гнёзда твоих нитей сами слегка тянут подходящую одиночную букву ближе RV_PULL_R («проплыви рядом»)
const RV_PULL = 1.2, RV_PULL_R = 4;
// память тела (автор 08.12): потерянную букву нить тянет к кольцу своего конца с RV_MEM_R, сила RV_MEM_PULL
const RV_MEM_R = 7, RV_MEM_PULL = 1.6;
// вид (автор 08.12: «визуально уменьшаем кружочки», «кружки комплементации чуть меньше основы … ближе друг к другу»): буква —
// RV_NTK от прежней, буквы пары и копии — ещё RV_LYK от неё; слои отстоят от нити на RV_PW; при делении пара сжимается в точку
// за RV_MELT с и там становится пищей
const RV_NTK = .72, RV_LYK = .78, RV_PW = 1.55, RV_MELT = .9;
// гнездо ловит букву на прежнем расстоянии RV_SW от нити (ближе — буквы с трудом доходят до гнёзд: бот на шагах копии вдвое дольше)
const RV_SW = 2.3;
// шаг нити: буква от буквы (автор 08.12: «расстояние между буквами нужно уменьшить»; было O_D 2,2)
const RV_D = 1.5;
// бульон: доля букв бульона «Органики», что лежат осколками по 2–4 (остальные — одиночные буквы); в кадре меньше RV_NEAR кусков —
// раз в RV_FLOW с далёкий приплывает из-за края; во всём торе меньше RV_LOW кусков — раз в RV_DRIP с новый из-за края
const RV_FRAG = .25, RV_NEAR = 8, RV_FLOW = 1, RV_LOW = 90, RV_DRIP = 1.5;
// обычные сборщики: не меньше RV_WILD диких нитей (новая из-за края раз в RV_WCD с), начинают с 2 букв, длиннее RV_WMAX[глава − 1]
// не растут, после каждого роста RV_WGCD с не растут (автор 08.12: «в самом начале очень много чужих нитей … сразу кто-то всех
// соединил. я бы притормозил процесс»); скорость — доля RV_WV от руки, ищут куски ближе RV_SEEK
const RV_WILD = 4, RV_WCD = 12, RV_WMAX = [4, 6, 8, 10], RV_WGCD = 20, RV_WV = .45, RV_SEEK = 14;
// копии твоего вида плывут медленнее (доля RV_KV) и концами не растут
const RV_KV = .35;
// тепло и холод (глава 1 — только прохлада); с главы 3 тепло жжёт: RV_HYD прочности в секунду одиночной нити, двойной — вдвое меньше
const RV_COOL = 20, RV_WARM = 6, RV_HYD = .18;
// прохладные поры глины (с главы 3): сколько на тор, радиус, скорость дрейфа
const RV_PORES = 4, RV_PORE_R = 5, RV_PORE_V = .35;
// паразиты (с главы 3): длина, не больше [глава 3, глава 4], раз в … с, тянут буквы ближе RV_PZ_R, ✦ за разрыв
const RV_PZ_LEN = 3, RV_PZ_MAX = [3, 5], RV_PZ_CD = [35, 22], RV_PZ_R = 7, RV_PZ_PAY = 2;
// перепись: RV_TOP самых частых семей фиксируются всегда, и сверх них — все, у кого копий не меньше RV_FIX (автор 07.12)
const RV_TOP = 5, RV_FIX = 6;
// нитей (не осколков) во всём торе не больше RV_POP: готовая копия ждёт места, чтобы отделиться
const RV_POP = 70;
// законы: цена «Спаривания» и «Глины»
const RV_COST = [25, 40];
// ✦ за вид — только за первые RV_SP_PAY (иначе вид за видом — ферма)
const RV_SP_PAY = 3;
// вызовы: «Охота за осколками» (звенья рукой с комбо, особое звено вдвое, кривое — комбо с начала), «Зеркало» (пары рукой с комбо,
// копия без ошибки +RV_MIR_DUP), «Жара» (тепло без перерыва, ✦ = уцелевшие × RV_HOT_PAY)
const RV_HUNT_T = 40, RV_HUNT_GAP = 5, RV_HUNT_STEP = 3, RV_HUNT_MUL = 3;
const RV_MIR_T = 40, RV_MIR_GAP = 6, RV_MIR_DUP = 3;
const RV_HOT_T = 20, RV_HOT_PAY = 5;
// ✦ за «Охоту» и «Зеркало» — такая доля счёта (счёт с комбо растёт быстро)
const RV_EX_PAY = .25;
// глава 3: нитей твоего вида; глава 4: сколько своих семей в пятёрке, сколько лужа ждёт до финала
const RV_KIN3 = 4, RV_KIN4 = 2, RV_SEL_T = 240;
// финал «Жиры»: пузырьков, радиус, капель в кольце, сколько летят капли, когда смыкается первый и шаг до следующего, полуширина щели (рад)
const RV_BUB = 4, RV_BUB_R = 8, RV_DROPS = 16, RV_FLY = 8, RV_BUB_T0 = 22, RV_BUB_DT = 5, RV_GAP = .55;
// тело (автор 07.12: «помимо букв в бульоне должно быть что-то еще, типа питания», «буква стоит сытости»): сытость 0…1 тает
// RV_HUNGER в секунду и ещё RV_HUNGER_L на каждую букву (обычные и копии — доля RV_AI_HUNGER); пища даёт RV_EAT сытости и ✦;
// пришить букву стоит RV_GROW; сытость на нуле — прочность тает RV_STARVE в секунду; новая нить начинает с RV_FED0
const RV_HUNGER = .005, RV_HUNGER_L = .001, RV_AI_HUNGER = .6, RV_EAT = .15, RV_GROW = .4, RV_STARVE = .25, RV_FED0 = .7;
// фермент на нити — цена силы (автор 08.12: «наличие фермента должно увеличивать скорость с которой теряется сытость и на рост
// требуется на 10% больше сытости»): голод ×RV_EN_HUNGER, буквы ×RV_EN_GROW
const RV_EN_HUNGER = 1.5, RV_EN_GROW = 1.1;
// пища: касание ближе RV_EAT_R; в кадре меньше RV_FOOD_NEAR — раз в RV_FOOD_FLOW с приплывает из-за края; во всём торе не меньше RV_FOOD_LOW
const RV_EAT_R = 1.3, RV_FOOD_NEAR = 3, RV_FOOD_FLOW = 3, RV_FOOD_LOW = 35;
// развитие буквы (автор 07.12: «к букве прицепляем некий элемент, улучшая именно букву»): элементы с главы 2, во всём торе RV_EL_N,
// цена RV_EL_COST сытости; метил — броня RV_ARM за букву (не больше RV_ARM_MAX), сера — звенья буквы ×RV_S_HP, магний — ремонт
// RV_MG прочности в секунду в прохладе, фермент (автор 08.12: «пасть для нуклеотидов странно … типа фермента или кислоты, для растворения
// букв и преобразования их в пищу»): голова растворяет RV_DIS прочности раз в RV_DIS_CD с у нити короче себя, а при сытости ниже
// RV_DIS_FED — и у свободных букв; растворённое рассыпается пищей, по шарику на букву
const RV_EL_N = 12, RV_EL_COST = .2, RV_ARM = .15, RV_ARM_MAX = .7, RV_S_HP = 1.5, RV_MG = .1, RV_DIS = 1.2, RV_DIS_CD = 1, RV_DIS_FED = .5;
// развитие закрепляется в виде с шансом RV_INH при каждом делении (автор 07.12: «развитие закрепится с низким шансом»)
const RV_INH = .15;
// место под букву (автор 08.12): твоя нить растёт только в купленные места — сперва в лавке выбираешь букву за ✦, потом эта буква
// пришивается кольцом за сытость. Цена — RV_BUY и ещё RV_BUY_L за каждую букву нити сверх первой (вниз). Место одно: следующее
// не купить, пока буква не пришита (автор 08.12: «купить можно только одно место буквы, пока не пришита новая»). Обычные нити растут без мест
const RV_BUY = 1, RV_BUY_L = .5;
// потомок (автор 08.12: «нельзя наращивать пока мы не доказали … доказательством может быть получение потомка нити»): нить от RV_TPL
// букв покупает место, только если её семья уже дала потомка — копия разошлась с ней (или с копией) в тепле
// глава 1: нить из RV_LEN1 букв (вид — с главы 2, от RV_TPL)
const RV_LEN1 = 3;
// буквы различаются (автор 08.12: «буквы A U G C должны отличаться по характеристикам»): hp — прибавка к прочности нити, sp — к скорости
// (в среднем по буквам), cost — доля RV_GROW, которую стоит пришить букву, arm — броня от фермента и тепла; dr — дальность рывка и
// cd — его перезарядка, множители в среднем по буквам (автор 08.12: «время перезарядки рывка зависит от букв, как и дальность»); d — что это даёт, для игрока
const RV_NT = /** @type {Record<string, { hp: number, sp: number, cost: number, arm: number, dr: number, cd: number, d: string }>} */ ({
  A: { hp: 0, sp: .3, cost: 1, arm: 0, dr: 1.2, cd: .8, d: 'быстрая: плывёт быстрее, рывок дальше' },
  U: { hp: -.2, sp: .1, cost: .6, arm: 0, dr: 1, cd: .7, d: 'дешёвая: дешевле, рывок чаще, но хрупкая' },
  G: { hp: .6, sp: -.2, cost: 1.3, arm: 0, dr: .8, cd: 1.4, d: 'крепкая: прочнее, но тяжелее, рывок короче и реже' },
  C: { hp: .3, sp: 0, cost: 1, arm: .1, dr: 1, cd: 1.1, d: 'стойкая: фермент и тепло жгут меньше' },
});
const RV_EL = /** @type {Record<string, [string, string, string, RGB]>} */ ({
  me: ['◈', 'Метил', 'броня: фермент и тепло отнимают меньше прочности', [170, 190, 255]],
  s: ['♥', 'Сера', 'звенья этой буквы прочнее', [255, 225, 110]],
  mg: ['✚', 'Магний', 'в прохладе нить понемногу чинится', [150, 240, 200]],
  en: ['✺', 'Фермент', 'голова растворяет нити короче твоей, а голодная и свободные буквы, в пищу; но нить голоднее, а буквы на 10 % дороже', [255, 140, 120]],
});
const RV_FOOD_C = /** @type {RGB} */ ([255, 205, 120]);
// цвета видов по порядку основания
const RV_SPC = /** @type {RGB[]} */ ([[140, 235, 170], [255, 200, 120], [200, 165, 255], [120, 215, 255], [255, 150, 200], [230, 240, 140]]);
const RV_WILD_C = /** @type {RGB} */ ([170, 180, 190]), RV_PZ_C = /** @type {RGB} */ ([255, 110, 160]), RV_FAT_C = /** @type {RGB} */ ([255, 225, 140]);

/** @type {Record<number, { n: string, line: string, k?: string, exam?: string }>} */
const RV_CH = {
  1: { n: 'Буква', line: `Твоя нить пока из одной буквы, а вокруг тёплая лужа. В ней плавают одиночные буквы, редкие осколки и пища. Пища делает нить сытой и даёт знание ✦. Сытость тает сама, и если она кончилась, нить гибнет.\n\nНить растёт так: сперва в лавке покупаешь за ✦ место под букву и этим выбираешь, какая буква будет следующей. Потом находишь такую букву и касаешься её концом нити, головой или хвостом, и она пришивается за часть сытости. Место одно: следующее купишь, когда буква пришита. Собери нить из ${RV_LEN1} букв.` },
  1.5: { n: 'Охота за пищей', line: `У тебя ${RV_HUNT_T} секунд, чтобы съесть как можно больше пищи. Пища одна за другой идёт с комбо и стоит дороже, а если долго не ешь, комбо начинается сначала.`, k: 'hunt', exam: 'r1.hunt' },
  2: { n: 'Копия', line: `В луже появились элементы. Коснись элемента своей нитью, и он прицепится к ближней букве и разовьёт её: метил даёт броню, сера крепит звенья, магний чинит нить, а фермент растворяет чужие буквы в пищу. Развитие стоит сытости.\n\nНить из ${RV_TPL} букв может копировать себя. Сначала дай начало виду: кликни по своей нити, и её порядок букв станет твоим видом. Вдоль нити откроются гнёзда, и буква, парная той, что напротив, защёлкнется в гнездо, когда проплывёшь рядом: к A встаёт U, к G встаёт C. Так собирается пара, зеркало твоей нити. Потом вдоль пары откроются новые гнёзда, и к паре встают её пары, то есть буквы как у тебя: так поверх пары собирается копия.\n\nВ тепле копия отделяется и плывёт сама, а пара растворяется в пищу. В тепле гнёзда букв не ловят, а собранное в них держится, поэтому собирай слои, пока прохладно. Если на звене G–U есть шатание, в гнездо может встать не та буква, и копия выйдет мутантом, не твоей семьёй. Копирует только вид: если пришьёшь букву или отсечёшь кусок, нить станет другой, и гнёзда погаснут, пока ты не дашь начало новому виду. Копия рождается без развития, но иногда оно закрепляется в виде, и тогда его получают все копии.\n\nНить из ${RV_TPL} букв растёт дальше, только когда докажет, что живёт: даст потомка. Место под следующую букву откроется в лавке, когда копия твоей нити отделится в тепле.` },
  2.5: { n: 'Зеркало', line: `У тебя ${RV_MIR_T} секунд, чтобы поставить в гнёзда своей нити как можно больше пар. Пары одна за другой идут с комбо и стоят дороже, а не та буква в гнезде сбрасывает комбо. Пока идёт вызов, в луже прохладно. Готовая копия засчитывается и сразу отделяется, как в тепле: это потомок, а гнёзда снова пустые, и нужные буквы подплывают сами.`, k: 'mir', exam: 'r1.mir' },
  3: { n: 'Тепло', line: 'Теперь тепло жжёт: в тепле прочность нитей убывает, нить без прочности лопается по слабому звену, а кривые буквы могут распасться. Недособранный слой гнёзд в тепле теперь рассыпается, а готовая пара тепло переживает. На глине есть прохладные поры: в поре тепло не жжёт, но и готовая копия там не отделяется.\n\nВ луже появились паразиты, короткие чужие цепочки, которые копируются быстрее всех. Ударь паразита рывком, и голова твоей нити его разорвёт. Кликни по любой копии своего вида, и ты пересядешь в неё. Если твою нить растворят, ты продолжишься в копии своего вида.' },
  3.5: { n: 'Жара', line: `Сейчас начнётся жара, и ${RV_HOT_T} секунд она не прервётся. В начале жары недостроенные копии рассыпаются. Прочность нитей убывает, а в поре глины тепло не жжёт. В счёт пойдут нити твоих видов, которые переживут жару.`, k: 'hot', exam: 'r1.hot' },
  4: { n: 'Отбор', line: `Лужа сохнет. Над лавкой видна перепись: какие семьи нитей чаще всего встречаются в луже. Нить и её копия считаются одной семьёй, нить с готовой копией идёт за две.\n\nВ конце в «Протоклетки» уйдут ${RV_TOP} самых частых семей и все семьи, у которых копий не меньше ${RV_FIX}. Выведи свой вид на первое место и держи в пятёрке хотя бы ${RV_KIN4} свои семьи.` },
};
const RV_CHN = 4;
Object.assign(EXAM_U, { 'r1.hunt': 'очков', 'r1.mir': 'очков', 'r1.hot': 'нитей' });
// магазин «одно из трёх» в главах 2 и 3 (общий core.js Shop3)
const RV_ICE = 1.5, RV_PORE_K = .5, RV_HPK = 1.3;
const RV_UP = /** @type {Record<string, { ic: string, name: string, about: string }>} */ ({
  ice: { ic: '❄', name: 'Лёд', about: `прохлада дольше: ${RV_COOL * RV_ICE} с вместо ${RV_COOL}` },
  pore: { ic: '◫', name: 'Жаростойкость', about: 'в тепле твои нити тают вдвое медленнее' }, // было «Глина», как и закон: два товара с одним именем (автор 08.12, урок 308)
  hp: { ic: '♥', name: 'Крепкое звено', about: `прочность звеньев ×${String(RV_HPK).replace('.', ',')}` },
  rich: { ic: '⚖', name: 'Сито', about: 'приток приносит редкие буквы наравне с частыми' },
});
const RV_SH3 = /** @type {Shop3Spec} */ ({ ch: { 2: [15, ['ice', 'pore', 'hp']], 3: [25, ['ice', 'pore', 'hp', 'rich']] }, up: RV_UP, at: () => P, dy: 4,
  took: (S, k) => { if (k === 'hp') for (const c of S.c) if (!c.dead && c.k !== 'frag') { const was = c.pr.hp; c.pr = S.props(c); if (was > 0) c.hp *= c.pr.hp / was; } } });

// семья: нить, её копия (пара на месте) и нить, прочитанная с другого конца, — одно и то же
/** @param {string[]} s */
const rvKey = s => { const a = s.join(''), r = [...s].reverse().join(''), c = s.map(l => PAIR[l]).join(''), rc = [...c].reverse().join(''); return [a, r, c, rc].sort()[0]; };
/** расстояние на торе @param {number[]} a @param {number[]} b */
const rvD = (a, b) => Math.hypot(torD(a[0] - b[0]), torD(a[1] - b[1]));

const Rna1 = {
  ...Capts,
  key: 'rna', name: 'Мир РНК', bg: [6, 30, 30], act: 'держать: рывок', dashIc: '⇄', proto: true,
  controls: 'Вести нить · коснуться осколка концом · зажать и отпустить: рывок · правая кнопка: развернуться',
  gest() {
    return { obj: 'своя нить: кликни, дать начало виду · своё звено: зажми, отсечь · копия: кликни, пересесть', empty: isTouch() ? 'палец ведёт, ◉ держать и отпустить: рывок, ⇄ развернуться' : 'курсор ведёт, зажми и отпусти: рывок, правая кнопка: развернуться' };
  },

  enter(prev) {
    Object.assign(this, { c: [], floats: [], t: 0, clock: 0, doneAt: null, endCd: -1, advanced: false, cheated: false, failed: false,
      kn: 0, uni: [], uniOff: new Set(), spent: 0, res: new Set(), tk: {}, banner: -1.5, capts: [], captAt: {},
      me: null, choice: null, idle0: true, press: null, was: false, held0: false, ch: null, dcd: 0, dcd0: RV_DCD, bit: false, hd: [1, 0],
      species: [], spCur: -1, myKeys: new Set(), warm: false, cyc: 0, heatPh: null, pores: [], flowT: RV_FLOW, dripT: RV_DRIP, wildT: 4, pzT: 4, clayT: 2, helpT: 0,
      chap: 0, chapAt: -99, praised: 0, exCh: 0, exT: 0, exRun: null, exRes: {}, exShow: null, got: {}, picks: new Set(), ups: new Set(), selT: 0,
      fat: null, fatDone: false, fixed: null, shown: false, sawT: -9, items: [], foodT: RV_FOOD_FLOW, elT: 2, hungrySaid: 0, want: [], mem: null, noCopy: false, melts: [], wantSaid: -9, proven: new Set(),
      st: { grow: 0, links: 0, long: 1, crookL: 0, cut: 0, dash: 0, nip: 0, dup: 0, split: 0, hand: 0, bad: 0, cleanDup: 0, pop: 0, mePop: 0, decay: 0, heatOk: 0, pz: 0, pzKill: 0, sw: 0, best: 0, cleanSp: 0, wildGrow: 0, wildSplit: 0, eat: 0, el: 0, bite: 0, eaten: 0, death: 0, inh: 0, bitten: 0, buy: 0, pair: 0, mut: 0 } });
    P.vx = P.vy = 0; P.dashT = 0; if (!prev) P.x = P.y = 0;
    // бульон — застывший «Органики» (prev.frozen: ровные и кривые нуклеотиды по буквам ×CARRY_K.rna); без него — по 14 ровных и 3 кривых
    const fz = prev && prev.frozen ? prev.frozen : null, K = CARRY_K.rna;
    const Z = () => /** @type {Record<string, number>} */ ({ A: 0, U: 0, G: 0, C: 0 }), nt = Z(), cr = Z();
    if (fz) for (const l of NT_L) { nt[l] = (fz.nt[l] || 0) * K; cr[l] = (fz.cr[l] || 0) * K; }
    else for (const l of NT_L) { nt[l] = 14; cr[l] = 3; }
    const tot = NT_L.reduce((t, l) => t + nt[l] + cr[l], 0), ncr = NT_L.reduce((t, l) => t + cr[l], 0);
    // слабый старт — кривой (автор 07.12): кривых больше половины всего бульона — все четыре буквы на выборе кривые
    this.crookStart = tot > 0 && ncr > tot / 2; this.crFrac = tot ? ncr / tot : 0;
    const sum = (/** @type {string[]} */ L) => L.reduce((t, l) => t + nt[l] + cr[l], 0);
    this.rich = sum(['A', 'U']) >= sum(['G', 'C']) ? ['A', 'U'] : ['G', 'C']; this.poor = NT_L.filter(l => !this.rich.includes(l));
    this.startMsg = (fz ? `Из застывшего бульона «Органики» пришло букв ${tot}, из них кривых ${ncr}.` : `В луже букв ${tot}, из них кривых ${ncr}.`) + ` Много ${this.rich.join(' и ')}, мало ${this.poor.join(' и ')}.`;
    // буквы бульона — в куски: доля RV_FRAG лежит осколками по 2–4, остальные поодиночке; всё — по тору, не в кадре
    const bag = /** @type {[string, boolean][]} */ ([]);
    for (const l of NT_L) { for (let i = 0; i < nt[l]; i++) bag.push([l, false]); for (let i = 0; i < cr[l]; i++) bag.push([l, true]); }
    for (let i = bag.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [bag[i], bag[j]] = [bag[j], bag[i]]; }
    let at = 0; const fragN = Math.round(bag.length * RV_FRAG);
    while (at < bag.length) {
      const L = at < fragN ? Math.min(bag.length - at, 2 + (Math.random() * 3 | 0)) : 1, part = bag.slice(at, at + L); at += L;
      const [x, y] = this.farPos(5); this.mkC('frag', part.map(b => b[0]), part.map(b => b[1]), x, y, rnd(0, TAU)).age = 1;
    }
    for (let i = 0; i < RV_WILD; i++) { const [x, y] = this.farPos(10); this.mkWild(x, y, 2); }
    for (let i = 0; i < RV_FOOD_LOW; i++) { const [x, y] = this.farPos(3); this.mkI('food', x, y).age = 1; }
    for (let i = 0; i < RV_PORES; i++) { const [x, y] = torPos(0, true); const a = rnd(0, TAU); this.pores.push({ x, y, vx: Math.cos(a) * RV_PORE_V, vy: Math.sin(a) * RV_PORE_V }); }
    // выбор буквы: четыре тела крестом вокруг тебя
    const d = 3.6; this.choice = [['A', -1, 0], ['U', 1, 0], ['G', 0, -1], ['C', 0, 1]].map(([l, sx, sy]) => ({ l: /** @type {string} */ (l), x: P.x + /** @type {number} */ (sx) * d, y: P.y + /** @type {number} */ (sy) * d * .8 }));
    this.stars = pickStars(this.starPool());
  },
  /** пища или элемент (e — метил, сера, магний, фермент) @param {string} k @param {number} x @param {number} y @param {string} [e] */
  mkI(k, x, y, e = '') { const it = { k, e, x, y, vx: 0, vy: 0, age: 0, dead: false }; this.items.push(it); return it; },
  /** точка тора не в кадре и не у тебя @param {number} m */
  farPos(m) { let p = torPos(m); for (let i = 0; i < 20 && Math.hypot(torD(p[0] - P.x), torD(p[1] - P.y)) < 12; i++) p = torPos(m); return p; },
  /** нить: k — 'me' (ты), 'kin' (копия твоего вида), 'wild' (обычная), 'pz' (паразит), 'frag' (осколок); s[0] — голова
   * @param {string} k @param {string[]} s @param {boolean[]} kr @param {number} x @param {number} y @param {number} a куда смотрит голова */
  mkC(k, s, kr, x, y, a) {
    const p = s.map((_, i) => [x - Math.cos(a) * RV_D * i, y - Math.sin(a) * RV_D * i]);
    const c = { k, s, kr, p, x, y, vx: 0, vy: 0, age: 0, dead: false, cp: /** @type {any} */ (null), cpk: /** @type {any} */ (null), c3: /** @type {any} */ (null), c3k: /** @type {any} */ (null), cph: 0, bad: 0, heat: 0, hp: 0,
      pr: /** @type {any} */ (null), sp: -1, line: -1, t: Math.random(), tgt: /** @type {any} */ (null), w: a, bub: -1, held: false, nog: 0,
      md: /** @type {any[]} */ (s.map(() => null)), fed: RV_FED0, bcd: 0, gcd: 0 };
    c.pr = this.props(c); c.hp = c.pr.hp; this.c.push(c); return c;
  },
  /** @param {number} x @param {number} y @param {number} n */
  mkWild(x, y, n) { const s = Array.from({ length: n }, () => this.letter()), c = this.mkC('wild', s, s.map(() => Math.random() < this.crFrac * .5), x, y, rnd(0, TAU)); c.gcd = rnd(RV_WGCD * .5, RV_WGCD); return c; },
  // длиннее не растёт обычная нить в этой главе
  wmax() { return RV_WMAX[clamp(Math.floor(this.chap) - 1, 0, RV_WMAX.length - 1)]; },
  // буква притока: частые чаще («Сито» — наравне)
  letter() { return Math.random() < (this.ups.has('rich') ? .5 : 2 * O_RICH) ? this.rich[Math.random() * 2 | 0] : this.poor[Math.random() * 2 | 0]; },
  // свойства по звеньям — как у нынешнего уровня (LINK): прочность, скорость, плавление, особые
  /** @param {any} c */
  // и по буквам (RV_NT: прочность, скорость, броня) и развитию букв: сера крепит звенья своей буквы, метил — броня, магний — ремонт, фермент
  props(c) {
    const L = c.s.slice(1).map((/** @type {string} */ l, /** @type {number} */ i) => LINK[linkK(c.s[i], l)]), fx = /** @type {Record<string, number>} */ ({});
    for (const k of L) if (k.fx) fx[k.fx] = (fx[k.fx] || 0) + 1;
    const md = (/** @type {number} */ i, /** @type {string} */ e) => !!c.md && !!c.md[i] && c.md[i].k === e, n = (/** @type {string} */ e) => c.md ? c.md.filter((/** @type {any} */ q) => q && q.k === e).length : 0;
    const T = c.s.map((/** @type {string} */ l) => RV_NT[l] || RV_NT.A), sum = (/** @type {'hp' | 'sp' | 'arm' | 'dr' | 'cd'} */ k) => T.reduce((/** @type {number} */ t, /** @type {any} */ q) => t + q[k], 0);
    const hp = Math.max(.3, (L.length ? L.reduce((/** @type {number} */ s, /** @type {any} */ k, /** @type {number} */ i) => s + k.hp * this.crK(c, i + 1) * (md(i, 's') || md(i + 1, 's') ? RV_S_HP : 1), 0) : (md(0, 's') ? RV_S_HP : 1)) + sum('hp'));
    return { hp: hp * (this.ups && this.ups.has('hp') ? RV_HPK : 1), sp: (L.length ? L.reduce((/** @type {number} */ s, /** @type {any} */ k) => s + k.sp, 0) / L.length : 1) + sum('sp') / (T.length || 1), mt: L.reduce((/** @type {number} */ s, /** @type {any} */ k) => s + k.mt, 0), fx,
      arm: Math.min(RV_ARM_MAX, RV_ARM * n('me') + sum('arm')), mg: n('mg'), en: n('en'),
      // рывок: дальность и перезарядка от букв; длинная тяжелее: бросок слабее (dashV), а перезарядка дольше
      dr: sum('dr') / (T.length || 1), dcd: RV_DCD * sum('cd') / (T.length || 1) * (1 + RV_HEAVY * (T.length - 1)) };
  },
  /** сколько сытости стоит нити c пришить буквы s; с ферментом дороже @param {string[]} s @param {any} [c] */
  growCost(s, c = this.me) { return s.reduce((/** @type {number} */ t, /** @type {string} */ l) => t + RV_GROW * (RV_NT[l] || RV_NT.A).cost, 0) * (c && c.pr && c.pr.en ? RV_EN_GROW : 1);
  },
  /** звено перед буквой i: с кривой — слабее @param {any} c @param {number} i */
  crK(c, i) { return c.kr[i - 1] || c.kr[i] ? O_CROOK_HP : 1; },
  /** @param {any} c @param {number} t @param {string} l */
  fits(c, t, l) { return l === PAIR[t] || (!!c.pr.fx.wob && ((t === 'G' && l === 'U') || (t === 'U' && l === 'G'))); },
  float(x, y, txt, c = [140, 220, 255], sz = 13) { this.floats.push({ x, y, t: 0, txt, c, sz }); Fly.from(x, y, txt); },
  /** @param {string} t @returns {any} */
  spot(o, t, sub, r = 0) { if (this.doneAt !== null) return; this.sawT = this.clock; Spot.show(o, t, sub, r || 4); },
  spotOk() { return this.doneAt === null && !this.press; },
  sp() { return this.species[this.spCur] || null; },
  kin() { return this.c.filter(c => !c.dead && c.k !== 'frag' && c.k !== 'pz' && c.s.length >= RV_TPL && this.myKeys.has(rvKey(c.s))).length; },

  // ---------- геометрия ----------
  /** верёвка: каждая буква — на шаге RV_D за предыдущей @param {any} c */
  rope(c) {
    const p = c.p;
    for (let i = 1; i < p.length; i++) { const dx = torD(p[i][0] - p[i - 1][0]), dy = torD(p[i][1] - p[i - 1][1]), L = Math.hypot(dx, dy) || 1e-6; p[i][0] = p[i - 1][0] + dx / L * RV_D; p[i][1] = p[i - 1][1] + dy / L * RV_D; }
    c.x = p[0][0]; c.y = p[0][1];
  },
  /** тело червя: голова уже сдвинута. Под буквами — хребет: его буквы плывут по инерции (вдоль тела легко, поперёк вязнут), с упругим
   * изгибом, а звенья тянутся и сжимаются в пределах RV_WORM_S; буква стоит на хребте со сдвигом поперёк — волной, что на ходу бежит
   * от головы к хвосту. В q[2], q[3] — этот сдвиг (хребет = буква − сдвиг), в q[4], q[5] — где хребет был кадр назад @param {any} c @param {number} dt */
  worm(c, dt) {
    const p = c.p, n = p.length; if (n < 2 || !(dt > 0)) { this.rope(c); return; }
    const v = Math.hypot(c.vx, c.vy), lon = Math.exp(-dt * RV_WORM_LON), lat = Math.exp(-dt * RV_WORM_LAT);
    c.wph = (c.wph || 0) + v * dt * RV_WORM_K;
    c.wa = (c.wa || 0) + (RV_WORM_A * Math.min(1, v / RV_V) * (c.cp ? RV_WORM_DUP : 1) - (c.wa || 0)) * Math.min(1, dt * 3); // размах волны: на ходу растёт, в покое гаснет; с парой (двойная нить) жёстче
    const S = p.map((/** @type {number[]} */ q, /** @type {number} */ i) => i ? [q[0] - (q[2] || 0), q[1] - (q[3] || 0)] : [q[0], q[1]]);
    for (let i = 1; i < n; i++) {
      const q = p[i], s = S[i], a = S[i - 1], old = [s[0], s[1]];
      let vx = q[4] === undefined ? 0 : torD(s[0] - q[4]), vy = q[5] === undefined ? 0 : torD(s[1] - q[5]);
      if (vx * vx + vy * vy > 1) vx = vy = 0; // перенесли (разворот, деление): без рывка
      const dx = torD(a[0] - s[0]), dy = torD(a[1] - s[1]), L = Math.hypot(dx, dy) || 1, tx = dx / L, ty = dy / L;
      const vt = (vx * tx + vy * ty) * lon, vn = (vy * tx - vx * ty) * lat;
      s[0] += vt * tx - vn * ty; s[1] += vt * ty + vn * tx;
      if (i > 1) { const b = S[i - 2], ex = a[0] + torD(a[0] - b[0]), ey = a[1] + torD(a[1] - b[1]); s[0] += torD(ex - s[0]) * RV_WORM_BEND; s[1] += torD(ey - s[1]) * RV_WORM_BEND; }
      const ux = torD(s[0] - a[0]), uy = torD(s[1] - a[1]), d = Math.hypot(ux, uy) || 1e-6, D = clamp(RV_D + (d - RV_D) * .5, RV_D * (1 - RV_WORM_S), RV_D * (1 + RV_WORM_S)); // звено — пружина
      s[0] = a[0] + ux / d * D; s[1] = a[1] + uy / d * D;
      q[4] = old[0]; q[5] = old[1];
    }
    for (let i = 1; i < n; i++) {
      const q = p[i], s = S[i], a = S[i - 1], dx = torD(a[0] - s[0]), dy = torD(a[1] - s[1]), L = Math.hypot(dx, dy) || 1;
      const o = c.wa * Math.sin(c.wph - i * RV_WORM_W) * Math.min(1, i / 2), ox = -dy / L * o, oy = dx / L * o;
      q[0] = s[0] + ox; q[1] = s[1] + oy; q[2] = ox; q[3] = oy;
    }
    c.x = p[0][0]; c.y = p[0][1];
  },
  /** куда смотрит конец (0 — голова, 1 — хвост): единичный вектор наружу @param {any} c @param {number} e */
  outDir(c, e) {
    const p = c.p, n = p.length;
    if (n < 2) { const v = Math.hypot(c.vx, c.vy); const h = v > .2 ? [c.vx / v, c.vy / v] : [Math.cos(c.w), Math.sin(c.w)]; return e ? [-h[0], -h[1]] : h; }
    const [a, b] = e ? [p[n - 2], p[n - 1]] : [p[1], p[0]], dx = torD(b[0] - a[0]), dy = torD(b[1] - a[1]), L = Math.hypot(dx, dy) || 1;
    return [dx / L, dy / L];
  },
  /** кольцо на конце @param {any} c @param {number} e */
  ringAt(c, e) { const p = e ? c.p[c.p.length - 1] : c.p[0], [ux, uy] = this.outDir(c, e); return [p[0] + ux * RV_D, p[1] + uy * RV_D]; },
  /** гнездо напротив буквы i: слой 2 — пара, слой 3 — копия (дальше, напротив буквы пары); w — шаг слоя: ловит на RV_SW, рисуется
   * на RV_PW @param {any} c @param {number} i @param {number} [L] @param {number} [w] */
  slot(c, i, L = 2, w = RV_SW) {
    const p = c.p, n = p.length, a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], o = w * (L - 1);
    let tx = torD(b[0] - a[0]), ty = torD(b[1] - a[1]); const D = Math.hypot(tx, ty) || 1; tx /= D; ty /= D;
    return [p[i][0] - ty * o, p[i][1] + tx * o];
  },
  /** середина нити @param {any} c */
  mid(c) { return c.p[c.p.length >> 1]; },
  /** @param {any} c */
  inPore(c) { if (this.chap < 3) return false; const m = this.mid(c); return this.pores.some(q => rvD(m, [q.x, q.y]) < RV_PORE_R); },
  // копия в три слоя (автор 08.12: «собираем комплементарную пару, затем третьим слоем собираем комплементарную к комплементарной, тем
  // самым получаем потомка как ты сам … второй слой при этом растворяется»): слой 2 — пара (cp), слой 3 — копия поверх пары (c3)
  /** пара собрана @param {any} c */
  dbl(c) { return !!c.cp && c.cp.every((/** @type {any} */ l) => l); },
  /** копия готова: пара и копия поверх неё; у паразита — одна пара (он копируется по-старому) @param {any} c */
  full(c) { return c.k === 'pz' ? this.dbl(c) : this.dbl(c) && !!c.c3 && c.c3.every((/** @type {any} */ l) => l); },
  /** какой слой строится: 2 — пара, 3 — копия @param {any} c */
  layer(c) { return c.k !== 'pz' && this.dbl(c) ? 3 : 2; },
  /** буква, напротив которой гнездо i строящегося слоя @param {any} c @param {number} i */
  tmpl(c, i) { return this.layer(c) === 3 ? c.cp[i] : c.s[i]; },
  /** буквы и кривизна строящегося слоя (пустые — заводит) @param {any} c */
  layArr(c) {
    if (this.layer(c) === 3) { if (!c.c3) { c.c3 = c.s.map(() => null); c.c3k = c.s.map(() => false); } return [c.c3, c.c3k]; }
    if (!c.cp) { c.cp = c.s.map(() => null); c.cpk = c.s.map(() => false); } return [c.cp, c.cpk];
  },
  /** буквы, которых ждут пустые гнёзда строящегося слоя @param {any} c */
  needs(c) { if (this.full(c)) return new Set(); const A = this.layer(c) === 3 ? c.c3 : c.cp; return new Set(c.s.map((/** @type {string} */ _, /** @type {number} */ i) => A && A[i] ? '' : PAIR[this.tmpl(c, i)]).filter(Boolean)); },
  /** строящийся слой начат, но не собран @param {any} c */
  partial(c) { const some = (/** @type {any} */ A) => !!A && A.some((/** @type {any} */ l) => l); return this.layer(c) === 3 ? some(c.c3) && !this.full(c) : some(c.cp) && !this.dbl(c); },
  /** снять оба слоя без следа @param {any} c */
  clearCp(c) { c.cp = null; c.cpk = null; c.c3 = null; c.c3k = null; c.cph = 0; c.bad = 0; c.heat = 0; },
  // ты — вид: гнёзда открыты (глава 2+, порядок букв совпадает с текущим видом)
  gate() { const m = this.me, s = this.sp(); return !!m && !!s && !this.noCopy && this.chap >= 2 && m.s.length >= RV_TPL && rvKey(m.s) === s.key; },
  /** бросить копию: слои рассыпаются, гнёзда закрыты, концы открыты для роста (автор 08.12: «нет возможности остановить копирование,
   * если мы хотим удлиниться вместо этого»); снова — кнопкой или кликом по своей нити */
  stopCopy() { const m = this.me; if (!m || this.noCopy) return; this.scatter(m); this.noCopy = true; this.st.stop = (this.st.stop || 0) + 1; Sfx.play('fizzle'); this.float(P.x, P.y - 3, 'копия брошена: гнёзда закрыты, концы открыты', [200, 220, 255], 15); },
  goCopy() { if (!this.noCopy) return; this.noCopy = false; Sfx.play('upgrade'); const s = this.sp(); if (this.me) this.float(P.x, P.y - 3, this.gate() ? 'гнёзда снова открыты' : s ? `гнёзда откроются, когда нить снова ${s.s.join('')}` : 'гнёзда откроются у вида', [140, 240, 170], 15); },
  /** гнёзда этой нити открыты? @param {any} c */
  open(c) {
    if (c.dead || c.bub >= 0 || c.s.length < (c.k === 'pz' ? 2 : RV_TPL)) return false;
    if (c.k === 'me') return this.gate();
    if (c.k === 'frag') return false;
    return this.chap >= 2 || c.k === 'pz';
  },
  /** пока нить — вид с открытыми гнёздами, одиночная буква, парная пустому гнезду, идёт в гнездо, а не в кольцо @param {any} c @param {any} f */
  forSlot(c, f) { if (f.s.length !== 1 || (c.k === 'me' && (this.want[0] === f.s[0] || this.memAt(0)[0] === f.s[0] || this.memAt(1)[0] === f.s[0])) || !(c.k === 'me' ? this.gate() : this.open(c)) || this.full(c)) return false; const A = this.layer(c) === 3 ? c.c3 : c.cp; return c.s.some((/** @type {string} */ _, /** @type {number} */ i) => !(A && A[i]) && this.fits(c, this.tmpl(c, i), f.s[0])); },
  /** концы открыты для роста? @param {any} c */
  grows(c) { return (c.k === 'me' || c.k === 'wild') && c.bub < 0 && !(c.cp && c.cp.some((/** @type {any} */ l) => l)); },
  /** цена места под букву: растёт с длиной нити */
  buyCost() { return RV_BUY + Math.floor(((this.me ? this.me.s.length : 1) - 1) * RV_BUY_L); },
  /** нить от RV_TPL букв ещё не дала потомка: место не купить */
  needKid() { const m = this.me; return !!m && !this.mem && m.s.length >= RV_TPL && !this.proven.has(rvKey(m.s)); },
  /** память тела: недостающие буквы у конца e, от конца наружу @param {number} e @returns {string[]} */
  memAt(e) { const M = this.mem, m = this.me; if (!M || !m) return []; return e === 0 ? M.s.slice(0, M.a).reverse() : M.s.slice(M.a + m.s.length); },
  memN() { const M = this.mem, m = this.me; return M && m ? M.s.length - m.s.length : 0; },
  /** какие буквы ждёт конец e твоей нити: память или купленное место @param {number} e @returns {string[]} */
  wantAt(e) { return this.mem ? this.memAt(e) : this.want; },
  /** что ищем и к какому концу: «ищем A к голове или хвосту», с памятью — у каждого конца своё */
  seekTxt() {
    const h = this.wantAt(0)[0], t = this.me && this.me.s.length > 1 ? this.wantAt(1)[0] : '';
    return !h && !t ? '' : h && h === t ? `ищем ${h} к голове или хвосту` : [h && `ищем ${h} к голове`, t && `${h ? '' : 'ищем '}${t} к хвосту`].filter(Boolean).join(', ');
  },
  /** тело потеряло часть (лопнуло, распалось, погибло): нить помнит целое; s — прежние буквы, a — откуда в них начинается то,
   * что осталось тобой (автор 08.12: «если мы потеряли части тела, то мы должны помнить и пытаться заместить буквы») @param {string[]} s @param {number} a */
  remember(s, a) {
    const M = this.mem; if (M) { a += M.a; s = M.s; } // уже помнила больше: держит прежнее целое
    this.mem = { s: s.slice(), a }; if (this.memN() <= 0) { this.mem = null; return; }
  },
  /** отринуть память: расти дальше нынешним куском (автор 08.12: «кнопка отринуть память и продолжить текущим куском») */
  forget() { if (!this.mem) return; this.mem = null; this.st.forget = (this.st.forget || 0) + 1; Sfx.play('fizzle'); if (this.me) this.float(P.x, P.y - 3, 'память отринута: растёшь с нынешнего куска', [200, 220, 255], 15); },
  /** кусок f встаёт в купленные места у конца e: его буквы от касающегося конца — по очереди мест (обычные нити растут без мест)
   * @param {any} c @param {number} e @param {any} f */
  fitsWant(c, e, f) {
    if (c.k !== 'me') return true;
    const r = this.ringAt(c, e), s = rvD(f.p[0], r) <= rvD(f.p[f.p.length - 1], r) ? f.s : f.s.slice().reverse();
    const W = this.wantAt(e); return s.length <= W.length && s.every((/** @type {string} */ l, /** @type {number} */ i) => l === W[i]);
  },
  /** почему кусок f не встаёт @param {any} f */
  wantMsg(f, e = 0) {
    if (this.mem) { const W = this.memAt(e), o = this.memAt(1 - e); return !W.length ? `этот конец цел: нить помнит ${o[0]} у другого конца` : f.s.length > 1 ? `осколок не встанет: нить помнит ${W[0]}` : `${f.s[0]} не встанет: нить помнит ${W[0]}`; }
    return !this.want.length ? (this.needKid() ? 'места нет: нужен потомок' : 'нет места под букву: купи его в лавке') : f.s.length > 1 ? `осколок не встанет: место одно, под ${this.want[0]}` : `${f.s[0]} не встанет: место ждёт ${this.want[0]}`;
  },

  // ---------- выбор буквы ----------
  hov() {
    if (!this.choice || !mouse.has || mouse.idle) return null;
    const [x, y] = S2W(mouse.x, mouse.y); return this.choice.find(c => Math.hypot(torD(c.x - x), torD(c.y - y)) < 1.6) || null;
  },
  /** @param {number} dt */
  choose(dt) {
    P.vx = P.vy = 0; P.dashT = 0;
    const tap = isTouch() ? !mouse.idle && this.idle0 : mouse.clicked, c = this.hov();
    this.idle0 = mouse.idle; mouse.clicked = false; mouse.cancel = false;
    if (!tap) return;
    if (c) { this.pick(c.l); return; }
    const t = isTouch() ? 'коснись одной из четырёх букв' : 'кликни по одной из четырёх букв';
    if (mouse.has) { const [x, y] = S2W(mouse.x, mouse.y); this.caption({ x, y, r: .5 }, t); }
  },
  /** @param {string} l */
  pick(l) {
    const ch = this.choice; if (!ch || this.me) return; const c = ch.find(q => q.l === l); if (!c) return;
    this.choice = null; this.capts = []; P.x = c.x; P.y = c.y; P.vx = P.vy = 0; // подсказки выбора сняты
    this.me = this.mkC('me', [l], [this.crookStart], P.x, P.y, -Math.PI / 2); this.me.age = 1;
    this.held0 = mouse.down;
    // три невыбранные буквы — первые обычные сборщики (автор 07.12: «вместе с тобой кто-то еще накапливает части»)
    for (const q of ch) if (q.l !== l) { const a = Math.atan2(q.y - P.y, q.x - P.x), w = this.mkC('wild', [q.l], [this.crookStart], q.x, q.y, a); w.vx = Math.cos(a) * 2.5; w.vy = Math.sin(a) * 2.5; w.age = 1; w.mate = true; w.gcd = rnd(RV_WGCD * .5, RV_WGCD); }
    fxRing(P.x, P.y, .3, GOLD, 3, .7); Sfx.play('grab'); Tips.did('rna1:pick');
    this.float(P.x, P.y - 1.4, `твоя нить начинается с ${l}${this.crookStart ? ', кривой' : ''}`, NT[l], 17);
    const cs = this.crookStart ? ' Первая буква кривая: в застывшем бульоне кривых было больше половины. Звенья с кривой буквой слабые. Когда нить вырастет, кривое начало можно отсечь.' : '';
    this.spot(this.me, 'Твоя нить', `Твоя нить пока из одной буквы ${l}, и её ведёт курсор. Буквы пришиваются к концам нити: к голове и к хвосту.${cs}`);
  },

  // ---------- рука: ведение, рывок, отсечь, клик ----------
  /** что под точкой мира: своё звено (k — индекс буквы после звена), своя нить, копия вида, звено паразита
   * @param {number} x @param {number} y */
  under(x, y) {
    const m = this.me, r = O_R * 1.3, q = [x, y];
    /** звено нити ближе r: индекс второй буквы @param {any} c */
    const link = c => { let k = -1, bd = r; for (let i = 1; i < c.p.length; i++) { const a = c.p[i - 1], b = c.p[i], d = rvD([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q); if (d < bd) { bd = d; k = i; } } return k; };
    // ближайшее под курсором: паразит, прилипший к твоей нити, не путается с твоим звеном
    /** @param {any} c */
    const dist = c => Math.min(...c.p.map((/** @type {number[]} */ p) => rvD(p, q)));
    let best = null, bd = r * 1.1;
    for (const c of this.c) {
      if (c.dead || !(c === m || (c.k === 'kin' && c.sp === this.spCur && c.bub < 0))) continue;
      const d = dist(c); if (d < bd) { bd = d; best = c; }
    }
    if (!best) return null;
    if (best === m) return { k: 'own', c: m, i: link(m) };
    return { k: 'kin', c: best, i: -1 };
  },
  /** где сейчас то, по чему зажали: середина звена (паразит и нить плывут) или точка нажатия @param {any} pr */
  pressAt(pr) { const c = pr.c, i = pr.i; if (i > 0 && i < c.p.length) { const a = c.p[i - 1], b = c.p[i]; return [a[0] + torD(b[0] - a[0]) / 2, a[1] + torD(b[1] - a[1]) / 2]; } return [pr.x, pr.y]; },
  canDrop() { return !!this.ch || !!(this.press && this.press.t > RV_TAP); },
  // отмена (X, Esc, правая кнопка во время зажима): рывок и отсечение снимаются
  drop() { if (!this.ch && !this.press) return false; this.ch = null; this.press = null; this.held0 = true; Sfx.play('fizzle'); return true; },
  // правая кнопка: во время зажима — отмена, иначе развернуться
  rclick() { if (!this.drop()) this.turn(); },
  // Пробел и ⇄: развернуться — ведущим становится другой конец
  dash() { if (!this.press && !this.ch) this.turn(); },
  turn() {
    const m = this.me; if (!m || this.doneAt !== null || m.bub >= 0 || m.s.length < 2) return;
    if (this.mem) { const M = this.mem; M.a = M.s.length - M.a - m.s.length; M.s.reverse(); }
    m.s.reverse(); m.kr.reverse(); m.p.reverse(); m.md.reverse(); if (m.cp) { m.cp.reverse(); m.cpk.reverse(); } if (m.c3) { m.c3.reverse(); m.c3k.reverse(); }
    P.x = m.p[0][0]; P.y = m.p[0][1]; P.vx = P.vy = 0; P.dashT = 0; m.x = P.x; m.y = P.y;
    fxRing(P.x, P.y, .3, [255, 255, 255], 1.6, .4); Sfx.play('pop'); this.st.turn = (this.st.turn || 0) + 1; Tips.did('rna1:turn');
  },
  /** сила рывка 0…1 */
  q() { return this.ch ? clamp(this.ch.t / RV_CHG, 0, 1) : 0; },
  dashV(q) { const m = this.me; return lerp(RV_D0, RV_D1, q) * (m ? m.pr.dr : 1) / (1 + RV_HEAVY * 2 * ((m ? m.s.length : 1) - 1)); },
  dir() { const [mx, my] = S2W(mouse.x, mouse.y), dx = mx - P.x, dy = my - P.y, d = Math.hypot(dx, dy); return !mouse.idle && mouse.has && d > .6 ? [dx / d, dy / d] : this.hd; },
  /** @param {number} dt */
  tickHand(dt) {
    const m = this.me; if (!m) return;
    this.dcd = Math.max(0, this.dcd - dt);
    if (mouse.cancel) { mouse.cancel = false; this.ch = null; this.press = null; this.held0 = mouse.down; }
    const touch = isTouch(), fresh = touch ? !mouse.idle && this.idle0 : mouse.down && !this.was && !this.held0;
    const down = touch ? !mouse.idle : mouse.down;
    // мышь: нажатие на своей нити, копии или паразите — жест по предмету, иначе — рывок. Сенсор: ◉ — рывок, палец по предмету — жест
    if (fresh && mouse.has && m.bub < 0) {
      const [x, y] = S2W(mouse.x, mouse.y), u = this.under(x, y);
      if (u) this.press = { ...u, t: 0, x, y };
      else if (!touch) this.startDash();
    }
    if (touch && mouse.down && !this.wasA && !this.held0 && !this.press) this.startDash();
    this.wasA = mouse.down; this.idle0 = mouse.idle;
    if (!mouse.down) this.held0 = false;
    this.was = mouse.down; mouse.clicked = false;
    const pr = this.press;
    if (pr) {
      const [x, y] = mouse.has ? S2W(mouse.x, mouse.y) : [pr.x, pr.y], at = this.pressAt(pr);
      if (pr.c.dead || (pr.k === 'own' && pr.c !== this.me)) { this.press = null; }
      else if (down) {
        pr.t += dt;
        if (pr.t > RV_TAP && rvD([x, y], at) > 1.8) { this.press = null; this.caption({ x: pr.x, y: pr.y, r: .6 }, 'курсор ушёл с звена: отменено', CAP_BAD); }
        else if (pr.t >= RV_TAP + RV_CUT) { this.press = null; this.held0 = true; if (pr.k === 'own') this.cut(pr.i); }
      } else { // отпустил
        this.press = null;
        if (pr.t <= RV_TAP) { if (pr.k === 'own') this.found(); else if (pr.k === 'kin') this.switchTo(pr.c); }
        else this.caption({ x: pr.x, y: pr.y, r: .6 }, 'отпустил раньше: звено цело', CAP_BAD);
      }
    }
    const C = this.ch;
    if (C) {
      if (mouse.down) C.t += dt;
      else {
        this.ch = null; if (C.t >= RV_TAP) {
          const [x, y] = this.dir(), v = this.dashV(this.q() || C.t / RV_CHG); P.vx = x * v; P.vy = y * v; P.dashT = RV_DT; this.bit = false; this.dcd = this.dcd0 = m.pr.dcd; this.st.dash++; Tips.did('rna1:dash');
          fxRing(P.x, P.y, .2, [255, 255, 255], 1.6, .4); Sfx.play('throw');
        }
      }
    }
  },
  startDash() {
    if (this.dcd > 0) { this.held0 = true; const t = `рывок перезаряжается: ещё ${Math.ceil(this.dcd)} с`; this.caption(this.me, t, CAP_BAD, '', this.dcd); /** @type {any} */ (this.captAt)[t] = -99; Sfx.play('fizzle'); return; } // надпись уходит, когда рывок готов (автор 08.12)
    this.ch = { t: 0 };
  },
  // что впереди на пути рывка: точки и первый кусок, которого коснётся голова
  aim() {
    if (!this.ch || this.ch.t < RV_TAP) return null;
    const [dx, dy] = this.dir(), v = this.dashV(this.q()), pts = []; let x = P.x, y = P.y;
    for (let t = 0; t < RV_DT; t += 1 / 30) {
      x += dx * v / 30; y += dy * v / 30; pts.push([x, y]);
      const pz = this.c.find(c => !c.dead && c.k === 'pz' && c.p.some((/** @type {number[]} */ q) => rvD(q, [x, y]) < RV_RAM_R));
      if (pz) return { pts, f: pz, j: /** @type {[string, RGB, boolean]} */ (['паразит разорвётся', RV_PZ_C, true]) };
      const bt = this.biteAt(x, y); if (bt) return { pts, f: { p: [bt.c.p[bt.i]] }, j: /** @type {[string, RGB, boolean]} */ ([`отломишь ${bt.c.s[bt.i]}`, NT[bt.c.s[bt.i]], true]) };
      const hx = x + dx * RV_D, hy = y + dy * RV_D;
      const f = this.c.find(f => !f.dead && f.k === 'frag' && f.age > .3 && f.nog <= 0 && !this.forSlot(this.me, f) && f.p.some((/** @type {number[]} */ p) => rvD(p, [hx, hy]) < RV_RING));
      if (f) return { pts, f, j: this.verdict(this.me, 0, f) };
    }
    return { pts, f: null, j: null };
  },
  /** вердикт до касания: что выйдет, если кусок f пришьётся к концу e нити c @param {any} c @param {number} e @param {any} f @returns {[string, RGB, boolean]} */
  verdict(c, e, f) {
    if (!this.grows(c)) return [c.k === 'me' ? 'концы закрыты: копия строится. Расти: «Бросить копию» в лавке' : 'концы закрыты: копия строится', [200, 205, 225], false];
    if (this.forSlot(c, f)) return [`${f.s[0]} пойдёт в гнездо, не в конец нити`, [140, 240, 170], false];
    if (c.s.length + f.s.length > RV_MAX) return [`длиннее ${RV_MAX} нить не растёт`, [200, 205, 225], false];
    if (!this.fitsWant(c, e, f)) return [this.wantMsg(f, e), [255, 190, 150], false];
    if (c.fed < this.growCost(f.s, c)) return [`мало сытости: ${f.s.length > 1 ? `${f.s.join('')} стоят` : `${f.s[0]} стоит`} ${Math.round(this.growCost(f.s, c) * 100)} %, съешь пищу`, [255, 190, 150], false];
    const end = e ? c.s[c.s.length - 1] : c.s[0], [ex, ey] = this.ringAt(c, e), near = rvD(f.p[0], [ex, ey]) <= rvD(f.p[f.p.length - 1], [ex, ey]);
    const l = near ? f.s[0] : f.s[f.s.length - 1], cr = c.kr[e ? c.kr.length - 1 : 0] || (near ? f.kr[0] : f.kr[f.kr.length - 1]);
    const L = LINK[linkK(end, l)], more = f.s.length > 1 ? ` +${f.s.length} буквы` : '';
    const sw = c.k === 'me' && this.gate() ? ', вид сменится' : '';
    if (cr) return [`+${end}–${l}: кривое, слабое${more}${sw}`, [255, 170, 110], true];
    return [`+${end}–${l}: ${L.n}${more}${sw}`, L.fx ? [130, 220, 255] : L.hp >= 2.5 ? [200, 220, 255] : [255, 225, 150], true];
  },
  /** ведение и рывок @param {number} dt */
  moveMe(dt) {
    const m = this.me; if (!m) return;
    if (m.bub >= 0) { P.vx = P.vy = 0; P.x = m.p[0][0]; P.y = m.p[0][1]; return; }
    const pr = this.press, len = m.s.length, vmax = RV_V * (.75 + .25 * m.pr.sp) / (1 + RV_HEAVY * (len - 1));
    if (pr) { P.vx *= Math.exp(-dt * 8); P.vy *= Math.exp(-dt * 8); } // жест по предмету (своё звено, копия): нить стоит
    else steer(P, vmax * (this.ch ? .55 : 1), 5, dt);
    if (this.fat) this.fatWall(m, P); // стенка пузырька: голова не проходит сквозь капли
    P.x += P.vx * dt; P.y += P.vy * dt;
    const sp = Math.hypot(P.vx, P.vy); if (sp > .6) this.hd = [P.vx / sp, P.vy / sp];
    m.p[0][0] = P.x; m.p[0][1] = P.y; m.vx = P.vx; m.vy = P.vy; this.worm(m, dt);
    if (P.dashT > 0) for (const c of this.c) if (!c.dead && c.k === 'pz' && c.p.some((/** @type {number[]} */ q) => rvD(q, [P.x, P.y]) < RV_RAM_R)) this.killPz(c); // таран
    if (P.dashT > 0 && !this.bit) { const b = this.biteAt(P.x, P.y); if (b) this.bite(b.c, b.i); }
  },

  // ---------- рост, копия, отсечение ----------
  /** кусок f пришивается к концу e нити c (порядок — как лежит) @param {any} c @param {number} e @param {any} f */
  attach(c, e, f) {
    const [ex, ey] = this.ringAt(c, e), near0 = rvD(f.p[0], [ex, ey]) <= rvD(f.p[f.p.length - 1], [ex, ey]);
    // голова: новая голова — дальний конец куска; хвост: ближний конец куска встаёт за последней буквой
    let s = f.s.slice(), kr = f.kr.slice(), p = f.p.map((/** @type {number[]} */ q) => [q[0], q[1]]), md = s.map(() => null);
    if (e === 0 && near0) { s.reverse(); kr.reverse(); p.reverse(); }
    if (e === 1 && !near0) { s.reverse(); kr.reverse(); p.reverse(); }
    const was = c.pr.hp, n0 = c.s.length;
    c.fed = Math.max(0, c.fed - this.growCost(s, c));
    if (c.k === 'me' && !this.mem) this.want.splice(0, s.length); // места заняты
    if (c.k === 'me' && this.mem && e === 0) this.mem.a -= s.length; // память: голова стала ближе к началу целого
    if (e === 0) { c.s = s.concat(c.s); c.kr = kr.concat(c.kr); c.p = p.concat(c.p); c.md = md.concat(c.md); }
    else { c.s = c.s.concat(s); c.kr = c.kr.concat(kr); c.p = c.p.concat(p); c.md = c.md.concat(md); }
    f.dead = true; this.clearCp(c);
    c.pr = this.props(c); c.hp += c.pr.hp - was;
    if (c.k === 'me') { P.x = c.p[0][0]; P.y = c.p[0][1]; }
    if (c.k === 'me' && this.mem && this.memN() <= 0) { this.mem = null; this.st.mem = (this.st.mem || 0) + 1; Tips.did('rna1:mem'); fxRing(P.x, P.y, 1.2, GOLD, 5, .6); this.float(P.x, P.y - 3, `тело восстановлено: ${c.s.join('')}`, GOLD, 15); }
    this.rope(c);
    const links = e === 0 ? Array.from({ length: s.length }, (_, i) => i + 1) : Array.from({ length: s.length }, (_, i) => n0 + i);
    if (c.k === 'me') this.grew(c, links, e);
    else { this.st.wildGrow++; c.gcd = RV_WGCD; if (inView(ex, ey, 0) && c.mate === undefined) fxRing(ex, ey, .8, RV_WILD_C, 3, .35); }
  },
  /** ты вырос: ✦, подписи звеньев, вызов, вид @param {any} m @param {number[]} links индексы новых звеньев @param {number} e */
  grew(m, links, e) {
    this.st.grow++; this.st.long = Math.max(this.st.long, m.s.length); Tips.did('rna1:grow'); Sfx.play('snap');
    for (const i of links) {
      if (i < 1 || i >= m.s.length) continue;
      const L = LINK[linkK(m.s[i - 1], m.s[i])], cr = this.crK(m, i) < 1, a = m.p[i - 1], b = m.p[i], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
      this.st.links++; this.kn += 1; if (cr) this.st.crookL++;
      this.float(x, y - 1.2, cr ? `${m.s[i - 1]}–${m.s[i]}: кривое, слабое` : `${m.s[i - 1]}–${m.s[i]}: ${L.n}`, cr ? [255, 170, 110] : L.fx ? [130, 220, 255] : [255, 225, 150], 12);
      if (L.fx && !cr && this.st.links > 2) this.spot({ x, y, r: 1.2 }, FX[L.fx][1], FX[L.fx][2]);
    }
    if (m.s.length >= RV_TPL && !this.got.tpl) { this.got.tpl = true; this.kn += 5; this.float(P.x, P.y - 2, `нить из ${RV_TPL} букв +5 ✦`, GOLD, 15); }
    const s = this.sp();
    if (s && s.key !== rvKey(m.s) && this.chap >= 2) this.caption(m, `Ты уже не ${s.s.join('')}: гнёзда погасли. Кликни по своей нити, и новый порядок станет новым видом`, CAP_C, '', CAP_LONG);
  },
  /** нить c ловит гнёздами куски, что коснулись (рука — твоя нить) @param {any} c */
  catchSlots(c) {
    if (!this.open(c) || (this.warm && !this.inPore(c) && c.k !== 'pz') || this.full(c)) return;
    const n = c.s.length, m = this.mid(c), R = n / 2 * RV_D + 2 * RV_SW + 3, me = c.k === 'me';
    for (const f of [...this.c]) {
      if (c.dead || this.full(c)) return;
      const L = this.layer(c), [A, K] = this.layArr(c);
      if (f.dead || f.k !== 'frag' || f.age < .3 || f.nog > 0 || f.s.length > 4 || rvD(f.p[0], m) > R) continue;
      // ближайшее пустое гнездо, куда буква куска подходит; подходящего рядом нет — ближайшее пустое (отскок). Иначе у нити вроде
      // GCGCG буква, задевшая соседнее гнездо, отскакивала, хотя своё было рядом (урок 296)
      let bi = -1, bd = RV_SLOT, bj = 0, fi = -1, fd = RV_SLOT, fj = 0;
      for (let i = 0; i < n; i++) { if (A[i]) continue; const sl = this.slot(c, i, L); for (let j = 0; j < f.p.length; j++) { const d = rvD(f.p[j], sl); if (d < bd) { bd = d; bi = i; bj = j; } if (d < fd && this.fits(c, this.tmpl(c, i), f.s[j])) { fd = d; fi = i; fj = j; } } }
      if (fi >= 0) { bi = fi; bj = fj; }
      if (bi < 0) continue;
      // раскладка куска вдоль гнёзд, накрывающая bi: буква bj куска — в гнездо bi, остальные — по соседним, в ту или другую сторону
      let fit = null;
      for (const sg of [1, -1]) {
        const idx = f.s.map((/** @type {string} */ _, /** @type {number} */ j) => bi + sg * (j - bj));
        if (idx.every((/** @type {number} */ i, /** @type {number} */ j) => i >= 0 && i < n && !A[i] && this.fits(c, this.tmpl(c, i), f.s[j]))) { fit = idx; break; }
      }
      if (!fit) { this.bounce(f, this.slot(c, bi, L), c, bi); continue; }
      // кривая буква напротив: пара (или копия) выходит кривой с шансом O_CROOK_COPY
      fit.forEach((/** @type {number} */ i, /** @type {number} */ j) => { A[i] = f.s[j]; K[i] = !!f.kr[j] || (!!(L === 3 ? c.cpk[i] : c.kr[i]) && Math.random() < O_CROOK_COPY); });
      f.dead = true;
      const [sx, sy] = this.slot(c, bi, L);
      if (me) {
        this.st.hand += fit.length; this.kn += fit.length; c.cph += fit.length; Tips.did('rna1:pair'); Sfx.play('snap'); fxRing(sx, sy, .8, [140, 240, 170], 4, .35);
        for (let k = 0; k < fit.length; k++) this.exPair(sx, sy);
        if (fit.some((/** @type {number} */ i) => K[i])) this.float(sx, sy - 1.2, L === 3 ? 'кривая буква в копии: слабое звено' : 'кривая пара: копия выйдет кривой', [255, 170, 110], 12);
      }
      if (L === 2 && c.k !== 'pz' && this.dbl(c)) this.pairDone(c);
      if (this.full(c)) this.dup(c);
    }
  },
  /** не подошло: кусок отскакивает; у твоей нити — промах @param {any} f @param {number[]} at @param {any} c @param {number} i */
  bounce(f, at, c, i) {
    const m = f.p[0], dx = torD(m[0] - at[0]), dy = torD(m[1] - at[1]), L = Math.hypot(dx, dy) || 1;
    f.vx = dx / L * 3; f.vy = dy / L * 3; f.age = 0;
    const again = this.clock - (f.bt ?? -99) < RV_NOG; f.bt = this.clock; // буква, застрявшая вдоль нити, — один промах, а не по разу на каждый отскок (урок 296)
    if (c.k === 'me' && f.s.length === 1 && !again) {
      this.st.bad++; c.bad++; this.exMiss(at[0], at[1]); Sfx.play('fizzle');
      const t = this.tmpl(c, i); this.caption({ x: at[0], y: at[1], r: .6 }, `не пара: к ${t} встаёт только ${PAIR[t]}`, CAP_BAD);
    }
  },
  /** пара собрана: вдоль неё открываются гнёзда копии @param {any} c */
  pairDone(c) {
    if (c.k !== 'me') return;
    this.st.pair++; this.kn += 1; Sfx.play('upgrade'); const [x, y] = this.mid(c);
    this.float(x, y - 2.5, 'пара собрана: теперь к паре её пары', [140, 240, 170], 15);
    if (this.exRun) return;
    this.spot(c, 'Пара', 'Пара собрана: это зеркало твоей нити, где у тебя A, у неё U. Это ещё не потомок. Вдоль пары открылись новые гнёзда: ставь к паре её пары, то есть буквы как у тебя, и поверх пары соберётся копия, такая же, как ты. Готовая пара тепло переживает, а пока она держится за нить, концы закрыты.');
  },
  /** копия готова: третий слой поверх пары @param {any} c */
  dup(c) {
    if (c.k !== 'me') return;
    this.st.dup++; if (!c.bad && c.cph === 2 * c.s.length) this.st.cleanDup++;
    if (this.exRun && this.exRun.k === 'mir') return this.exDup(c);
    this.kn += 2; Sfx.play('upgrade'); const [x, y] = this.mid(c), same = rvKey(c.c3) === rvKey(c.s);
    this.float(x, y - 2.5, same ? 'копия готова: в тепле отделится' : 'копия готова, но вышла другой: шатание', same ? GOLD : [255, 190, 150], 15);
    this.spot(c, 'Копия готова', `Копия собрана поверх пары${same ? ', и она такая же, как ты' : ', но шатание поставило не ту букву, и копия вышла другой, не как ты'}. Когда придёт тепло, копия отделится и поплывёт сама, а пара между вами растворится в пищу.`);
  },
  /** копия отделяется (в тепле): буквы третьего слоя — новая нить, пара растворяется в пищу; паразит — по-старому, его пара
   * сразу новая нить. Шатание дало другие буквы — мутант: обычная нить с каймой вида, не семья и не потомок @param {any} c */
  splitOne(c) {
    if (this.c.filter(q => !q.dead && q.k !== 'frag').length >= RV_POP) return; // в луже тесно: ждёт места
    const pz = c.k === 'pz', L = pz ? 2 : 3, src = pz ? c.cp : c.c3, srcK = pz ? c.cpk : c.c3k;
    const pts = c.s.map((/** @type {string} */ _, /** @type {number} */ i) => this.slot(c, i, L, RV_PW));
    const mine = c.k === 'me' || c.k === 'kin', same = pz || rvKey(src) === rvKey(c.s);
    const k = pz ? 'pz' : c.k === 'wild' || !same ? 'wild' : 'kin';
    const d = this.mkC(k, src.slice(), srcK.slice(), pts[0][0], pts[0][1], 0); d.p = pts.map((/** @type {number[]} */ q) => [q[0], q[1]]); this.rope(d); d.age = 1;
    d.sp = k === 'kin' ? (c.k === 'me' ? this.spCur : c.sp) : -1; d.line = mine && !same ? (c.k === 'me' ? this.spCur : c.sp) : c.line; if (c.mate) d.mate = true;
    const kid = mine && same && !this.proven.has(rvKey(c.s)); if (mine && same) this.proven.add(rvKey(c.s));
    if (!pz) { const P2 = c.s.map((/** @type {string} */ _, /** @type {number} */ i) => this.slot(c, i, 2, RV_PW)), o = P2[0], at = [o[0] + P2.reduce((t, q) => t + torD(q[0] - o[0]), 0) / P2.length, o[1] + P2.reduce((t, q) => t + torD(q[1] - o[1]), 0) / P2.length];
      this.melts.push({ p: P2, s: c.cp.slice(), at, t: 0, n: Math.ceil(c.s.length / 2), done: false }); } // пара растворяется: сжимается в точку (tickMelt), там — пища, по шарику на две буквы
    // развитие буквы i достаётся той же букве копии, если закреплено; незакреплённое закрепляется с шансом RV_INH
    let inh = 0;
    c.md.forEach((/** @type {any} */ q, /** @type {number} */ i) => { if (!q) return; if (!q.fx && Math.random() < RV_INH) { q.fx = true; inh++; } if (q.fx) d.md[i] = { k: q.k, fx: true }; });
    d.pr = this.props(d); d.hp = d.pr.hp; d.fed = c.fed = Math.max(.3, c.fed * .6);
    if (inh && c.k === 'me' && same) { const q = c.md.find((/** @type {any} */ q) => q && q.fx), E = RV_EL[q.k]; this.st.inh++; this.float(d.x, d.y - 3.4, `${E[0]} ${E[1]} закрепился в виде`, E[3], 15);
      this.spot(d, 'Закрепилось', `При делении развитие ${E[1].toLowerCase()} закрепилось в твоём виде. Теперь его получает каждая копия, и оно уедет вместе с видом в «Протоклетки». Незакреплённое развитие остаётся только на теле, где выросло.`); }
    const a = Math.atan2(torD(pts[0][1] - c.p[0][1]), torD(pts[0][0] - c.p[0][0])); d.vx = Math.cos(a) * 2.4; d.vy = Math.sin(a) * 2.4;
    this.clearCp(c);
    if (c.k === 'me' && !same) {
      this.st.mut++; fxRing(d.x, d.y, 1.5, [255, 190, 150], 6, .5); Sfx.play('segment');
      this.float(d.x, d.y - 2, `мутант ${d.s.join('')}: не твоя семья`, [255, 190, 150], 14);
      this.spot(d, 'Мутант', `Копия отделилась, но шатание поставило в пару или в копию не ту букву, и она вышла другой: ${d.s.join('')} вместо ${c.s.join('')}. Это мутант. Он не твоя семья и не потомок, он плывёт обычной нитью с каймой твоего цвета. Чтобы копия вышла такой же, как ты, ставь в гнёзда точные пары: к A встаёт U, к G встаёт C.`);
    } else if (c.k === 'me') {
      this.st.split++; this.kn += 2; fxRing(d.x, d.y, 1.5, this.sp() ? this.sp().col : GOLD, 6, .5); Sfx.play('segment');
      this.float(d.x, d.y - 2, 'копия отделилась, пара растворилась в пищу', [255, 210, 150], 14);
      this.spot(d, 'Копия', 'Копия отделилась и поплыла сама, а пара между вами растворилась в пищу. Копия и есть твой потомок, такой же, как ты: те же буквы и та же семья. Копия твоего вида концами не растёт, она сама собирает пару и копию и в тепле делится. Так твой вид растёт сам.');
      if (kid && this.me && !this.me.dead && rvKey(this.me.s) === rvKey(c.s)) { this.float(c.p[0][0], c.p[0][1] - 3.4, 'потомок есть: место под букву снова в лавке', GOLD, 15); this.capts = this.capts.filter(q => !q.txt.startsWith('места нет')); }
    } else if (c.k === 'wild') this.st.wildSplit++;
    else if (kid && c.k === 'kin' && this.me && rvKey(this.me.s) === rvKey(c.s)) this.float(d.x, d.y - 2.4, 'потомок есть: место под букву снова в лавке', GOLD, 14);
    this.st.best = Math.max(this.st.best, d.pr.hp, c.pr.hp);
  },
  /** слои рассыпаются: их буквы снова свободны; out — только недособранный внешний слой (тепло: готовая пара держится) @param {any} c @param {boolean} [out] */
  scatter(c, out = false) {
    const free = (/** @type {any} */ A, /** @type {any} */ K, /** @type {number} */ L) => { if (A) A.forEach((/** @type {any} */ l, /** @type {number} */ i) => { if (!l) return; const [x, y] = this.slot(c, i, L, RV_PW), f = this.mkC('frag', [l], [!!K[i]], x, y, 0); f.vx = randn() * 1.5; f.vy = randn() * 1.5; f.age = .5; f.nog = RV_NOG; }); };
    if (out && this.layer(c) === 3) { free(c.c3, c.c3k, 3); c.c3 = null; c.c3k = null; c.cph = c.s.length; c.heat = 0; return; }
    free(c.c3, c.c3k, 3); free(c.cp, c.cpk, 2); this.clearCp(c);
  },
  /** нить распадается на куски [от, до): что вне кусков, пропадает; кому достаётся «ты» — большему (cutMe: ты — тот, что с головой,
   * если он не меньше) @param {any} c @param {number[][]} R @param {number} frac доля прочности кускам @param {boolean} [keepHead] */
  pieces(c, R, frac, keepHead = false) {
    this.scatter(c); c.dead = true;
    const big = keepHead ? 0 : R.reduce((m, r, i) => (r[1] - r[0] > R[m][1] - R[m][0] ? i : m), 0), out = [];
    for (const [ri, [a, b]] of R.entries()) {
      if (b <= a) continue;
      const s = c.s.slice(a, b), kr = c.kr.slice(a, b), p = c.p.slice(a, b).map((/** @type {number[]} */ q) => [q[0], q[1]]);
      const main = ri === big, k = c.k === 'me' && main ? 'me' : c.k === 'pz' ? 'frag' : (c.k === 'wild' || c.k === 'kin') && main && s.length > 1 ? 'wild' : 'frag';
      const d = this.mkC(k, s, kr, p[0][0], p[0][1], 0); d.p = p; this.rope(d); d.age = 1;
      if (k !== 'frag') { d.md = c.md.slice(a, b); d.pr = this.props(d); d.fed = c.fed; }
      d.sp = k === 'me' ? c.sp : -1; d.line = c.k === 'kin' ? c.sp : c.line; if (c.mate) d.mate = true;
      d.hp = d.pr.hp * frac; d.vx = c.vx + randn(); d.vy = c.vy + randn(); if (k === 'frag') d.nog = RV_NOG; out.push(d);
      if (k === 'me') { this.me = d; P.x = d.p[0][0]; P.y = d.p[0][1]; d.from = a; }
    }
    if (out[0]) c.into = out[0];
    return out;
  },
  /** отсечь своё звено k: остаётся бо́льшая часть @param {number} k */
  cut(k) {
    const m = this.me; if (!m || k < 1 || k >= m.s.length) return;
    const a = m.p[k - 1], b = m.p[k], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
    this.mem = null; // отсёк сам: выбрал это тело, помнить нечего
    this.pieces(m, [[0, k], [k, m.s.length]], 1); this.st.cut++; Tips.did('rna1:cut');
    fxRing(x, y, 1, [255, 170, 120], 5, .4); Sfx.play('snap'); this.float(x, y - 1.4, '✂ отсечено: кусок плавает осколком', [255, 170, 120], 13);
    const s = this.sp(); if (s && s.key !== rvKey(this.me.s) && this.chap >= 2) this.caption(this.me, `Ты уже не ${s.s.join('')}: гнёзда погасли. Кликни по своей нити, и новый порядок станет новым видом`, CAP_C, '', CAP_LONG);
  },
  // дать начало виду: клик по своей нити (автор 07.12: «дать начало своему виду, текущий вид становится основой … старое поколение
  // остается и они становятся обычными и начинают собираться сами»)
  found() {
    const m = this.me; if (!m) return;
    if (this.chap < 2) return; // в главе 1 вида ещё нет: клик по себе ничего не делает
    if (m.s.length < RV_TPL) { this.caption(m, `вид начинается с нити из ${RV_TPL} букв: пришей ещё ${RV_TPL - m.s.length}`, CAP_BAD); return; }
    const key = rvKey(m.s), old = this.sp();
    if (old && old.key === key) { if (this.noCopy) { this.goCopy(); return; } this.caption(m, `ты и так вид ${old.s.join('')}: гнёзда открыты`, CAP_C); return; }
    let s = this.species.find(q => q.key === key), fresh = false;
    if (!s) { s = { id: this.species.length, key, s: m.s.slice(), col: RV_SPC[this.species.length % RV_SPC.length], from: old ? old.id : -1, at: this.clock, crook: m.kr.some(Boolean) }; this.species.push(s); fresh = true; }
    this.myKeys.add(key);
    // прежний вид — основа нового; его копии становятся обычными и собираются сами
    let freed = 0;
    if (old) for (const c of this.c) if (!c.dead && c.k === 'kin' && c.sp === old.id) { c.k = 'wild'; c.line = old.id; c.sp = -1; freed++; }
    this.spCur = s.id; m.sp = s.id; this.clearCp(m); this.mem = null; this.noCopy = false;
    if (fresh) { if (this.species.length <= RV_SP_PAY) this.kn += 10; if (!s.crook) this.st.cleanSp++; }
    fxRing(P.x, P.y, 1, s.col, 5, .8); Sfx.play('upgrade'); Tips.did('rna1:found');
    this.float(P.x, P.y - 2, fresh ? `вид ${s.s.join('')}${this.species.length <= RV_SP_PAY ? ' +10 ✦' : ''}` : `снова вид ${s.s.join('')}`, s.col, 16);
    if (this.species.length === 1) this.spot(m, 'Вид', `Порядок букв ${s.s.join('')} теперь твой вид. Вдоль нити открылись гнёзда: проплывай рядом с буквами, парными твоим, и они защёлкнутся. К A встаёт U, к G встаёт C. Копирует только вид: если пришьёшь букву или отсечёшь кусок, гнёзда погаснут, пока ты не дашь начало новому виду.`);
    else if (old) this.spot(m, 'Новый вид', `Ты дал начало новому виду ${s.s.join('')}, а прежний вид ${old.s.join('')} стал его основой.${freed ? ` Его копии (${freed}) остались в луже, но стали обычными: они сами пришивают всё, что встретят, и растут.` : ''} В переписи семья твоя, пока её буквы совпадают с одним из твоих видов.`);
  },
  /** пересесть в копию своего вида @param {any} c */
  switchTo(c) {
    const m = this.me; if (!m || c.dead || c.k !== 'kin' || this.chap < 3 && !this.fat) { if (c && !c.dead) this.caption(c, 'пересесть в копию можно с главы «Тепло»', CAP_BAD); return; }
    // прежняя нить — копия вида, если её буквы — вид; иначе обычная (кайма вида)
    if (rvKey(m.s) === this.sp().key) { m.k = 'kin'; m.sp = this.spCur; } else { m.k = 'wild'; m.sp = -1; m.line = this.spCur; this.clearCp(m); }
    this.mem = null; c.k = 'me'; c.sp = this.spCur; this.me = c; P.x = c.p[0][0]; P.y = c.p[0][1]; P.vx = P.vy = 0; P.dashT = 0; this.ch = null;
    this.st.sw++; Tips.did('rna1:sw'); fxRing(P.x, P.y, .4, this.sp().col, 4, .6); Sfx.play('grab');
    this.float(P.x, P.y - 2, 'пересел: теперь ты эта нить', this.sp().col, 15);
    this.spot(c, 'Пересесть', 'Ты пересел в копию своего вида, а прежняя нить плывёт сама. Так меняют кривую или обгоревшую нить на целую: буквы у копии те же, а прочность своя.');
  },

  // ---------- обычные, копии, паразиты ----------
  /** голова чужой нити плывёт к цели или бродит @param {any} c @param {number} dt */
  ai(c, dt) {
    if (c.bub >= 0) { c.vx = c.vy = 0; return; }
    const fr = c.k === 'frag';
    if (fr) { const j = .9 * Math.sqrt(dt), k = Math.exp(-dt * .5); c.vx = (c.vx + randn() * j) * k; c.vy = (c.vy + randn() * j) * k; for (const p of c.p) { p[0] += c.vx * dt; p[1] += c.vy * dt; } c.x = c.p[0][0]; c.y = c.p[0][1]; return; }
    const sp = RV_V * (c.k === 'pz' ? .3 : c.k === 'kin' ? RV_KV : RV_WV) * (c.age < 1 ? .5 : 1);
    if ((c.t -= dt) <= 0) { c.t = .6 + Math.random() * .4; c.tgt = this.target(c); }
    let tx = Math.cos(c.w), ty = Math.sin(c.w), v = sp * .45;
    const T = c.tgt && !c.tgt.dead ? c.tgt : null;
    if (T) {
      let q = T.p ? T.p[0] : [T.x, T.y];
      // буква для гнезда: голова идёт мимо неё так, чтобы буква легла в гнездо у головы, а не в лоб
      if (T.k === 'frag' && this.open(c) && c.p.length > 1) { const sl = this.slot(c, 0), [ux, uy] = this.outDir(c, 0); q = [q[0] - torD(sl[0] - c.p[0][0]) + ux * 1.5, q[1] - torD(sl[1] - c.p[0][1]) + uy * 1.5]; }
      const dx = torD(q[0] - c.p[0][0]), dy = torD(q[1] - c.p[0][1]), d = Math.hypot(dx, dy) || 1; tx = dx / d; ty = dy / d; v = sp;
    }
    else c.w += randn() * Math.sqrt(dt) * 1.2;
    const k = Math.min(1, dt * 2); c.vx += (tx * v - c.vx) * k; c.vy += (ty * v - c.vy) * k;
    if (this.fat) this.fatWall(c, c);
    c.p[0][0] += c.vx * dt; c.p[0][1] += c.vy * dt; this.worm(c, dt);
  },
  /** цель обычной нити, копии или паразита @param {any} c */
  target(c) {
    const h = c.p[0], near = (/** @type {(f: any) => boolean} */ ok, R = RV_SEEK) => { let b = null, bd = R; for (const f of this.c) { if (f.dead || !ok(f)) continue; const d = rvD(f.p[0], h); if (d < bd) { bd = d; b = f; } } return b; };
    if (c.k === 'pz') return near(f => f.k === 'me' || f.k === 'kin', 25);
    // финал: обычные нити от RV_TPL букв тоже лезут в открытые пузырьки, через щель (соперники за место в «Протоклетках»)
    if (this.fat && this.fat.t > RV_FLY && c.k === 'wild' && c.s.length >= RV_TPL) {
      const B = this.fat.bub.filter(b => !b.shut).sort((a, b) => rvD([a.x, a.y], h) - rvD([b.x, b.y], h))[0];
      if (B) { const gx = B.x + Math.cos(B.g) * (RV_BUB_R + 2), gy = B.y + Math.sin(B.g) * (RV_BUB_R + 2); return rvD([gx, gy], h) < 3 || rvD([B.x, B.y], h) < RV_BUB_R ? { x: B.x, y: B.y } : { x: gx, y: gy }; }
    }
    // копия твоего вида в тепле прячется в ближнюю пору (обычные нити — нет)
    if (c.k === 'kin' && this.warm && this.chap >= 3 && !this.full(c) && !this.inPore(c) && this.pores.length) { const h0 = c.p[0]; return this.pores.reduce((b, q) => rvD([q.x, q.y], h0) < rvD([b.x, b.y], h0) ? q : b); }
    // голодная — к пище (с ферментом — и к буквам); обычная с ферментом — к добыче короче себя
    if (c.fed < .45) { let b = null, bd = RV_SEEK * 1.5; for (const it of this.items) { if (it.dead || it.k !== 'food') continue; const d = rvD([it.x, it.y], h); if (d < bd) { bd = d; b = it; } } if (b) return b; if (c.pr.en) { const f = near(f => f.k === 'frag'); if (f) return f; } } // голодная с ферментом — к буквам
    if (c.k === 'wild' && c.pr.en && c.fed < .85) { const v = near(v => v !== c && v.k !== 'frag' && v.bub < 0 && v.s.length < c.s.length && !(v.k === 'wild' && v.line >= 0 && v.line === c.line)); if (v) return v; }
    const need = this.open(c) && (!this.warm || this.inPore(c)) ? this.needs(c) : null;
    if (need && need.size) { const f = near(f => f.k === 'frag' && f.s.length === 1 && need.has(f.s[0])); if (f) return f; }
    if (c.k === 'wild' && c.gcd <= 0 && this.grows(c) && c.s.length < this.wmax() && c.fed >= RV_GROW) return near(f => f.k === 'frag' && c.s.length + f.s.length <= this.wmax() && c.fed >= this.growCost(f.s, c));
    if (c.fed < .8) { let b = null, bd = RV_SEEK; for (const it of this.items) { if (it.dead || it.k !== 'food') continue; const d = rvD([it.x, it.y], h); if (d < bd) { bd = d; b = it; } } if (b) return b; }
    return null;
  },
  /** магнит: звено G–A, закон «Спаривание» у твоих, паразит — тянут к пустым гнёздам подходящие буквы @param {any} c @param {number} dt */
  magnet(c, dt) {
    if (!c.cp || this.full(c)) return;
    const mine = c.k === 'me' || c.k === 'kin', pull = (c.pr.fx.mag || 0) * O_MAG + (mine && this.res.has('pair') && Uni.on(this, 'pair') ? 1.4 : 0) + (c.k === 'pz' ? 2.4 : 0) + (mine ? RV_PULL : 0);
    if (!pull) return;
    // своё гнездо тянет подходящую букву с RV_PULL_R; магнит, «Спаривание» и паразит — издалека
    const Ly = this.layer(c), R = c.k === 'pz' ? RV_PZ_R : (pull > RV_PULL ? O_MAG_R : RV_PULL_R) + (Ly - 2) * RV_SW, m = this.mid(c), A = Ly === 3 ? c.c3 : c.cp; // гнёзда копии дальше от нити — и тянут дальше: буква, прошедшая у нити, доходит до них
    for (const f of this.c) {
      if (f.dead || f.k !== 'frag' || f.s.length !== 1 || rvD(f.p[0], m) > R + c.s.length) continue;
      let bi = -1, bd = R; for (let i = 0; i < c.s.length; i++) { if ((A && A[i]) || !this.fits(c, this.tmpl(c, i), f.s[0])) continue; const d = rvD(this.slot(c, i, Ly), f.p[0]); if (d < bd) { bd = d; bi = i; } }
      if (bi < 0) continue;
      const sl = this.slot(c, bi, Ly), dx = torD(sl[0] - f.p[0][0]), dy = torD(sl[1] - f.p[0][1]), d = Math.hypot(dx, dy) || 1;
      f.vx += dx / d * pull * dt * 3; f.vy += dy / d * pull * dt * 3;
    }
  },
  /** память тела: твоя нить тянет к своему концу букву, которую помнит у этого конца @param {number} dt */
  memPull(dt) {
    const m = this.me; if (!this.mem || !m || m.dead || !this.grows(m)) return;
    for (const e of [0, 1]) {
      const w = this.memAt(e)[0]; if (!w) continue; const r = this.ringAt(m, e);
      for (const f of this.c) {
        if (f.dead || f.k !== 'frag' || f.s.length !== 1 || f.s[0] !== w || f.nog > 0) continue;
        const dx = torD(r[0] - f.p[0][0]), dy = torD(r[1] - f.p[0][1]), d = Math.hypot(dx, dy) || 1; if (d > RV_MEM_R) continue;
        f.vx += dx / d * RV_MEM_PULL * dt * 3; f.vy += dy / d * RV_MEM_PULL * dt * 3;
      }
    }
  },
  /** концы нити ловят куски (ты и обычные) @param {any} c */
  growEnds(c) {
    if (!this.grows(c) || c.gcd > 0) return;
    const max = c.k === 'me' ? RV_MAX : this.wmax();
    for (const e of c.s.length > 1 ? [0, 1] : [0, 1]) {
      const r = this.ringAt(c, e);
      for (const f of this.c) {
        if (f.dead || f.k !== 'frag' || f.age < .3 || f.nog > 0 || c.s.length + f.s.length > max || this.forSlot(c, f)) continue;
        if (!f.p.some((/** @type {number[]} */ p) => rvD(p, r) < RV_RING)) continue;
        if (!this.fitsWant(c, e, f)) { if (c.k === 'me' && (this.mem || !this.want.length && (this.st.grow < 3 || this.needKid())) && this.clock - this.wantSaid > 8) { this.wantSaid = this.clock; this.caption(c, this.wantMsg(f, e), CAP_BAD); } continue; } // буква — только в купленное место
        if (c.fed < this.growCost(f.s, c)) { if (c.k === 'me') this.hungry(); continue; } // буква стоит сытости
        this.attach(c, e, f); return;
      }
    }
  },
  /** куски не налезают на твою нить: расталкиваются @param {number} dt */
  shove(dt) {
    const m = this.me; if (!m) return;
    for (const f of this.c) {
      if (f.dead || f.k !== 'frag' || rvD(f.p[0], m.p[0]) > m.s.length * RV_D + 6 || this.forSlot(m, f)) continue; // буква для гнезда проходит сквозь нить
      for (const q of f.p) for (const p of m.p) { const dx = torD(q[0] - p[0]), dy = torD(q[1] - p[1]), d = Math.hypot(dx, dy); if (d < 1.7 && d > 1e-6) { const k = (1.7 - d) * 6 * dt; f.vx += dx / d * k * 4; f.vy += dy / d * k * 4; } }
    }
  },
  // ---------- тело: сытость, пища, развитие буквы, фермент, гибель ----------
  /** голод, еда, элементы и фермент всех нитей (кроме паразитов и запертых в пузырьках) @param {number} dt */
  body(dt) {
    const me = this.me, hold = !!this.exRun && this.exRun.k === 'mir'; // на «Зеркале» сытость стоит
    for (const c of [...this.c]) {
      if (c.dead || c.k === 'frag' || c.k === 'pz' || c.bub >= 0) continue;
      const mine = c === me;
      if (!hold) c.fed = Math.max(0, c.fed - (RV_HUNGER + RV_HUNGER_L * c.s.length) * (mine ? 1 : RV_AI_HUNGER) * (c.pr.en ? RV_EN_HUNGER : 1) * dt);
      if (c.fed <= 0) { c.hp -= RV_STARVE * dt; if (mine && this.clock - this.hungrySaid > 6) { this.hungrySaid = this.clock; this.caption(c, 'сытость кончилась: прочность тает. Ешь пищу', CAP_BAD); } if (c.hp <= 0) { this.die(c, 'голод'); continue; } }
      if (!this.warm && c.pr.mg) c.hp = Math.min(c.pr.hp, c.hp + RV_MG * c.pr.mg * dt);
      if (c.bcd > 0) c.bcd -= dt;
      // пища и элементы: ты — любой буквой, чужие — головой
      for (const it of this.items) {
        if (it.dead || it.age < .3) continue;
        const pts = mine ? c.p : [c.p[0]];
        if (!pts.some((/** @type {number[]} */ q) => rvD(q, [it.x, it.y]) < RV_EAT_R)) continue;
        if (it.k === 'food') { if (mine || c.fed < .95) this.eat(c, it); }
        else if (mine || c.k === 'wild') this.addEl(c, it);
      }
      if (c.pr.en && c.bcd <= 0) this.tryDis(c);
    }
  },
  /** съесть пищу @param {any} c @param {any} it */
  eat(c, it) {
    it.dead = true; c.fed = Math.min(1, c.fed + RV_EAT);
    if (c !== this.me) return;
    this.st.eat++; this.kn += 1; Tips.did('rna1:eat'); Sfx.play('grab'); fxRing(it.x, it.y, .3, RV_FOOD_C, 1.6, .35);
    if (this.exRun && this.exRun.k === 'hunt') this.exEat(it.x, it.y); else this.float(it.x, it.y - 1.2, '+1 ✦', RV_FOOD_C, 12);
  },
  /** элемент цепляется к ближней букве без развития; стоит сытости @param {any} c @param {any} it */
  addEl(c, it) {
    const mine = c === this.me, E = RV_EL[it.e];
    let bi = -1, bd = 1e9; c.p.forEach((/** @type {number[]} */ q, /** @type {number} */ i) => { if (c.md[i]) return; const d = rvD(q, [it.x, it.y]); if (d < bd) { bd = d; bi = i; } });
    if (bi < 0 || c.fed < RV_EL_COST) {
      if (!mine) return;
      const dx = torD(it.x - c.p[0][0]), dy = torD(it.y - c.p[0][1]), L = Math.hypot(dx, dy) || 1; it.vx = dx / L * 3; it.vy = dy / L * 3; it.age = 0;
      this.caption({ x: it.x, y: it.y, r: .6 }, bi < 0 ? 'у каждой буквы уже есть развитие: пришей ещё букву' : `мало сытости: развитие стоит ${Math.round(RV_EL_COST * 100)} %, съешь пищу`, CAP_BAD); Sfx.play('fizzle'); return;
    }
    it.dead = true; c.fed -= RV_EL_COST; c.md[bi] = { k: it.e, fx: false };
    const was = c.pr.hp; c.pr = this.props(c); c.hp += Math.max(0, c.pr.hp - was);
    if (!mine) { if (inView(it.x, it.y, 0)) fxRing(it.x, it.y, .3, E[3], 1.4, .3); return; }
    this.st.el++; this.kn += 2; Tips.did('rna1:el'); Sfx.play('upgrade'); fxRing(c.p[bi][0], c.p[bi][1], .3, E[3], 2.4, .5);
    this.float(c.p[bi][0], c.p[bi][1] - 1.4, `${E[0]} ${c.s[bi]} развита: ${E[2]}`, E[3], 13);
  },
  /** фермент: голова растворяет нить короче себя (свою семью — нет), а голодная — и свободные буквы; буква первого места — нет @param {any} c */
  tryDis(c) {
    const h = c.p[0], me = this.me, mine = c === me || c.k === 'kin';
    for (const v of this.c) {
      if (v === c || v.dead || v.bub >= 0) continue;
      if (v.k === 'frag') { if (c.fed >= RV_DIS_FED || v.age < .3 || (c === me && v.s.length === 1 && v.s[0] === this.want[0])) continue; }
      else if (v.s.length >= c.s.length || (mine && (v.k === 'kin' || v === me))) continue;
      if (!v.p.some((/** @type {number[]} */ q) => rvD(q, h) < 1.2)) continue;
      return this.dis(c, v);
    }
  },
  /** растворение: прочность −RV_DIS за каждый фермент (броня — меньше); на нуле — пища по букве @param {any} c @param {any} v */
  dis(c, v) {
    const me = this.me, dmg = RV_DIS * c.pr.en * (1 - (v.pr.arm || 0)), [x, y] = v.p[0];
    v.hp -= dmg; c.bcd = RV_DIS_CD;
    if (inView(x, y, 0)) fxRing(x, y, .6, RV_EL.en[3], 2.2, .3);
    if (c === me) { this.st.bite++; Sfx.play('snap'); this.float(x, y - 1.4, `фермент −${dmg.toFixed(1)} ♥`, RV_EL.en[3], 13); }
    if (v === me) {
      this.st.bitten++; Sfx.play('fizzle');
      if (!Spot.had('Фермент')) this.spot(c, 'Фермент', `Тебя растворяет нить с ферментом. Фермент растворяет нити короче своей, а голодная нить растворяет и свободные буквы, и растворённые буквы становятся пищей. Уплывай рывком, вырасти длиннее или отрасти броню: метил и буква C жгутся меньше. Фермент можешь прицепить и ты.`);
      else this.caption(me, 'тебя растворяют: уплывай', CAP_BAD);
    }
    if (v.hp <= 0) { if (c === me && v.k !== 'frag') { this.st.eaten++; this.kn += 3; this.float(x, y - 2.4, 'растворено +3 ✦', GOLD, 14); } this.die(v, 'растворили', true); }
  },
  /** нить погибла: буквы рассыпаются по одной, растворённая (melt) — пищей; ты продолжаешься (meDie) @param {any} c @param {string} why @param {boolean} [melt] */
  die(c, why, melt = false) {
    if (c.dead) return;
    if (c === this.me) { this.meDie(why, melt); return; }
    this.fall(c, melt);
  },
  /** тело распадается: на буквы или, растворённое, на пищу @param {any} c @param {boolean} melt */
  fall(c, melt) {
    if (!melt) { this.pieces(c, c.s.map((/** @type {string} */ _, /** @type {number} */ i) => [i, i + 1]), 1); return; }
    c.dead = true; for (const q of c.p) { const it = this.mkI('food', q[0], q[1]); it.age = .1; it.vx = randn(); it.vy = randn(); }
  },
  /** ты погиб: в копии своего вида, иначе — нитью вида без последней буквы и развития, в другом месте (автор 07.12: «можно
   * умереть … не страшно, мы начинаем своей линией, где-то еще»; «создаем наш вид, но усекаем последнюю букву и все развития»)
   * @param {string} why @param {boolean} [melt] */
  meDie(why, melt = false) {
    const m = this.me; if (!m || m.dead) return;
    const sp = this.sp(), [x0, y0] = m.p[0]; this.st.death++;
    m.k = 'wild'; this.fall(m, melt);
    fxRing(x0, y0, 1.5, [255, 140, 120], 6, .6); Sfx.play('fizzle');
    this.ch = null; this.press = null; P.dashT = 0; P.vx = P.vy = 0;
    const why2 = why === 'голод' ? 'Сытость кончилась, и нить погибла' : 'Твою нить растворили';
    const kin = sp ? this.c.filter(c => !c.dead && c.k === 'kin' && c.sp === this.spCur && c.bub < 0).sort((a, b) => rvD(a.p[0], [x0, y0]) - rvD(b.p[0], [x0, y0]))[0] : null;
    this.mem = null;
    if (kin) {
      kin.k = 'me'; this.me = kin; P.x = kin.p[0][0]; P.y = kin.p[0][1];
      this.float(P.x, P.y - 2, 'линия продолжается в копии', sp.col, 15);
      this.spot(kin, 'Гибель', `${why2}. Но твой вид жив: ты продолжаешься в его копии. Развитие, которое не закрепилось в виде, погибло вместе с телом.`);
      return;
    }
    const base = (sp ? sp.s : m.s).slice(), s2 = base.slice(0, Math.max(1, base.length - 1)), [x, y] = this.farPos(5);
    const d = this.mkC('me', s2, s2.map(() => false), x, y, rnd(0, TAU)); d.age = 1; d.fed = RV_FED0; this.me = d;
    d.sp = sp && rvKey(s2) === sp.key ? sp.id : -1; P.x = x; P.y = y; if (sp && base.length > s2.length) this.mem = { s: base, a: 0 };
    this.float(x, y - 2, `линия продолжается: ${s2.join('')}`, GOLD, 15);
    this.spot(d, 'Гибель', `${why2}. Это не конец: твоя линия продолжается в другом месте лужи нитью ${s2.join('')}. ${sp ? `Это твой вид ${sp.s.join('')} без последней буквы` : 'Это твоя нить без последней буквы'}, а развитие погибло вместе с телом.${sp ? ` Нить помнит потерянную ${base[base.length - 1]}: найди её и коснись концом нити, где она светится, и вид вернётся.` : ''}`);
  },
  /** игрок упёрся в голод: стоп-кадр «Сытость» один раз */
  hungry() {
    if (Spot.had('Сытость') || Spot.on || this.press) return;
    this.spot(this.me, 'Сытость', `Дуга у головы нити показывает сытость. Каждая пришитая буква стоит части сытости (U дешевле, G дороже), и пришить её можно, только когда сытости хватает. Сытость тает сама, длинная нить тратит больше, а когда она кончилась, прочность тает. Ешь пищу: она даёт сытость и знание ✦.`);
  },
  spawnPz() {
    const r = rimPos(3), s = Array.from({ length: RV_PZ_LEN }, () => NT_L[Math.random() * 4 | 0]);
    const c = this.mkC('pz', s, s.map(() => false), r.x, r.y, Math.atan2(r.ny, r.nx)); c.vx = r.nx * 3; c.vy = r.ny * 3; this.st.pz++;
    this.caption(c, 'приплыл паразит', CAP_BAD);
  },
  /** что откусит голова в точке (x, y): буква обычной нити или осколка из 2+ букв (не свои, не в пузырьке) @param {number} x @param {number} y */
  biteAt(x, y) {
    let best = null, bd = RV_RAM_R;
    for (const c of this.c) {
      if (c.dead || c.bub >= 0 || !(c.k === 'wild' || (c.k === 'frag' && c.s.length > 1))) continue;
      c.p.forEach((/** @type {number[]} */ q, /** @type {number} */ i) => { const d = rvD(q, [x, y]); if (d < bd) { bd = d; best = { c, i }; } });
    }
    return best;
  },
  /** укус: буква i нити c отломана и свободна, остальное — куски @param {any} c @param {number} i */
  bite(c, i) {
    const l = c.s[i], n = c.s.length; this.bit = true;
    const out = this.pieces(c, [[0, i], [i, i + 1], [i + 1, n]], 1), f = out.find(d => d.k === 'frag' && d.s.length === 1 && d.s[0] === l && rvD(d.p[0], c.p[i]) < .01) || out.find(d => d.s.length === 1 && d.s[0] === l);
    if (f) { f.nog = RV_BITE_NOG; const a = Math.atan2(P.vy, P.vx) + (Math.random() < .5 ? 1 : -1) * 1.2; f.vx = Math.cos(a) * 3; f.vy = Math.sin(a) * 3; }
    this.st.nip++; Sfx.play('snap'); const [x, y] = c.p[i]; fxRing(x, y, .8, NT[l], 4, .4);
    this.float(x, y - 1.8, `отломил ${l}`, NT[l], 14);
    if (!Spot.had('Укус')) this.spot(f || { x, y, r: .8 }, 'Укус', `Рывок головой в чужую нить или осколок отламывает букву, в которую ты ударил, и она плавает свободной. Так добывают нужную букву, когда свободных рядом нет: нацель рывок в такую букву на чужой нити, отломи её и пришей. Свою семью рывок не кусает, а за один рывок можно отломить одну букву.`);
  },
  /** разорвать паразита: буквы свободны, +✦ @param {any} c */
  killPz(c) {
    if (c.dead) return; const at = this.mid(c);
    this.pieces(c, c.s.map((/** @type {string} */ _, /** @type {number} */ i) => [i, i + 1]), 1);
    this.st.pzKill++; this.kn += RV_PZ_PAY; Tips.did('rna1:pz'); fxRing(at[0], at[1], 1.5, RV_PZ_C, 6, .5); Sfx.play('snap');
    this.float(at[0], at[1] - 2, `паразит разорван рывком +${RV_PZ_PAY} ✦`, [255, 170, 200], 14);
  },
  /** прочность кончилась: лопается по слабому звену @param {any} c */
  pop(c) {
    let k = 1, lo = Infinity;
    for (let i = 1; i < c.s.length; i++) { const h = LINK[linkK(c.s[i - 1], c.s[i])].hp * this.crK(c, i) + Math.random() * .01; if (h < lo) { lo = h; k = i; } }
    const a = c.p[k - 1], b = c.p[k], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, me = c.k === 'me';
    this.st.pop++; if (me) { this.st.mePop++; if (this.heatPh) this.heatPh.pop = true; }
    if (this.exRun && this.exRun.k === 'hot' && this.mineC(c)) this.exRun.m++;
    fxRing(x, y, 1.2, [255, 150, 120], 6, .4);
    if (inView(x, y, 0)) this.float(x, y - 1.4, `лопнула по слабому звену ${c.s[k - 1]}–${c.s[k]}`, [255, 160, 130], 12);
    if (me) this.spot(this.me, 'Прочность', 'В тепле прочность нити убывает, и когда она кончилась, нить лопнула по самому слабому звену. Ты остался большим куском, а меньший плавает осколком. Дольше всех держится звено G–C, а в поре глины тепло не жжёт.');
    const was = me ? c.s.slice() : null; this.pieces(c, [[0, k], [k, c.s.length]], .5);
    if (was && this.me) this.remember(was, this.me.from || 0);
  },
  /** кривая буква в нити распалась: нить рвётся в этом месте @param {any} c @param {number} i */
  decay(c, i) {
    const [x, y] = c.p[i]; this.st.decay++; if (c.k === 'me' && this.heatPh) this.heatPh.pop = true;
    fxRing(x, y, 1.2, [255, 150, 90], 5, .4); if (inView(x, y, 0)) this.float(x, y - 1.4, `кривая ${c.s[i]} распалась`, [255, 160, 120], 12);
    if (c.k === 'me') this.spot({ x, y, r: 1 }, 'Распад', 'В тепле кривая буква может распасться, и нить рвётся в этом месте. Ровные буквы в тепле не распадаются. Кривое звено можно заранее отсечь: зажми его и держи.');
    const was = c.k === 'me' ? c.s.slice() : null; this.pieces(c, [[0, i], [i + 1, c.s.length]], 1);
    if (was && this.me) this.remember(was, this.me.from || 0);
  },
  /** нить твоих видов (по составу) @param {any} c */
  mineC(c) { return !c.dead && c.k !== 'frag' && c.k !== 'pz' && c.s.length >= RV_TPL && this.myKeys.has(rvKey(c.s)); },
  // нитей нынешнего вида: ты (если совпадаешь) и его копии
  curN() { const s = this.sp(); if (!s) return 0; return this.c.filter(c => !c.dead && (c.k === 'me' || c.k === 'kin') && rvKey(c.s) === s.key).length; },

  // ---------- перепись ----------
  /** семьи нитей от RV_TPL букв (паразиты не в счёт), нить с готовой копией — за две; inB — только запертые в пузырьках */
  census(inB = false) {
    const F = /** @type {Map<string, any>} */ (new Map());
    for (const c of this.c) {
      if (c.dead || c.k === 'frag' || c.k === 'pz' || c.s.length < RV_TPL || (inB && c.bub < 0)) continue;
      const key = rvKey(c.s); let f = F.get(key);
      if (!f) { const sp = this.species.find(q => q.key === key); f = { key, s: sp ? sp.s : c.s.slice(), n: 0, mine: this.myKeys.has(key), col: sp ? sp.col : RV_WILD_C, fx: this.props({ s: sp ? sp.s : c.s, kr: [] }).fx, sp: sp || null }; F.set(key, f); }
      f.n += this.full(c) ? 2 : 1;
    }
    return [...F.values()].sort((a, b) => b.n - a.n || (b.mine ? 1 : 0) - (a.mine ? 1 : 0));
  },
  // что уйдёт в «Протоклетки»: RV_TOP самых частых и все, у кого копий не меньше RV_FIX
  /** @param {any[]} L */
  fixOf(L) { return L.filter((f, i) => i < RV_TOP || f.n >= RV_FIX); },

  // ---------- финал «Жиры» ----------
  startFat() {
    const R = refRadius(), a0 = rnd(0, TAU);
    this.fat = { t: 0, bub: Array.from({ length: RV_BUB }, (_, i) => {
      const a = a0 + i * TAU / RV_BUB, d = R * (.45 + .25 * (i % 2));
      return { x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, g: rnd(0, TAU), T: RV_BUB_T0 + i * RV_BUB_DT, shut: false, n: 0,
        dr: Array.from({ length: RV_DROPS }, () => { const r = rimPos(2); return { x0: r.x, y0: r.y }; }) };
    }) };
    this.warm = false; this.cyc = 0; this.ch = null;
    for (const c of this.c) if (c.k === 'pz' && !c.dead) this.pieces(c, c.s.map((/** @type {string} */ _, /** @type {number} */ i) => [i, i + 1]), 1); // паразиты не доживают до жиров
    fxFlash(P.x, P.y, 20, RV_FAT_C, .25); Sfx.play('fresh');
    this.spot({ x: this.fat.bub[0].x, y: this.fat.bub[0].y, r: RV_BUB_R }, 'Жиры', `Лужа почти высохла. С краёв приплывают капли жиров и стекаются в пузырьки. Пока пузырёк не сомкнулся, в нём есть щель. Заплыви в пузырёк сам или заведи туда копии своего вида: кликни по копии, и ты пересядешь в неё. Когда пузырёк сомкнётся, всё внутри останется там навсегда, а в «Протоклетки» уйдут только нити в пузырьках.`, RV_BUB_R);
  },
  /** капля i пузырька b: где сейчас (летит с края к кольцу) @param {any} b @param {number} i */
  drop(b, i) {
    const n = RV_DROPS, a = b.g + RV_GAP + (TAU - 2 * RV_GAP) * (i + .5) / n, k = clamp(this.fat.t / RV_FLY - i * .02, 0, 1), e = k * k * (3 - 2 * k), d = b.dr[i];
    const sh = b.shut ? 1 : clamp((this.fat.t - b.T + 2) / 2, 0, 1), aa = b.shut || sh > 0 ? lerp(a, b.g + (TAU) * (i + .5) / n, sh) : a; // смыкается: щель закрывается
    const tx = b.x + Math.cos(aa) * RV_BUB_R, ty = b.y + Math.sin(aa) * RV_BUB_R;
    return [d.x0 + torD(tx - d.x0) * e, d.y0 + torD(ty - d.y0) * e];
  },
  /** стенка из капель: тело (голова o — P или нить) не проходит сквозь кольцо, кроме щели @param {any} c @param {any} o */
  fatWall(c, o) {
    if (!this.fat || this.fat.t < RV_FLY) return;
    for (const b of this.fat.bub) {
      const x = c.k === 'me' ? P.x : c.p[0][0], y = c.k === 'me' ? P.y : c.p[0][1], dx = torD(x - b.x), dy = torD(y - b.y), r = Math.hypot(dx, dy) || 1e-6;
      if (Math.abs(r - RV_BUB_R) > 1.2) continue;
      const an = Math.atan2(dy, dx), gap = !b.shut && Math.abs(Math.atan2(Math.sin(an - b.g), Math.cos(an - b.g))) < RV_GAP;
      if (gap) continue;
      const vr = (o.vx * dx + o.vy * dy) / r; // скорость поперёк стенки — гасится, если тело идёт в стенку
      if ((r < RV_BUB_R && vr > 0) || (r > RV_BUB_R && vr < 0)) { o.vx -= dx / r * vr * 1.6; o.vy -= dy / r * vr * 1.6; }
    }
  },
  /** нить в пузырьке: голова или не меньше половины букв внутри кольца @param {any} c @param {any} b */
  inBub(c, b) { const q = [b.x, b.y]; return rvD(c.p[0], q) < RV_BUB_R - .4 || c.p.filter((/** @type {number[]} */ p) => rvD(p, q) < RV_BUB_R - .4).length * 2 >= c.p.length; },
  /** пузырёк сомкнулся: хвост, что торчал наружу, втягивается внутрь @param {any} c @param {any} b */
  pullIn(c, b) { const r = RV_BUB_R - 1; for (const p of c.p) { const dx = torD(p[0] - b.x), dy = torD(p[1] - b.y), d = Math.hypot(dx, dy); if (d > r) { p[0] = b.x + dx / d * r; p[1] = b.y + dy / d * r; } } c.x = c.p[0][0]; c.y = c.p[0][1]; },
  /** @param {number} dt */
  tickFat(dt) {
    const F = this.fat; if (!F || this.fatDone) return;
    F.t += dt;
    for (const b of F.bub) {
      if (b.shut || F.t < b.T) continue;
      b.shut = true; let n = 0;
      // внутри — нить, у которой не меньше половины букв за кольцом
      for (const c of this.c) { if (c.dead || c.k === 'frag' || c.bub >= 0) continue; if (this.inBub(c, b)) { c.bub = F.bub.indexOf(b); this.pullIn(c, b); c.vx = c.vy = 0; if (!this.dbl(c)) this.clearCp(c); else if (!this.full(c)) { c.c3 = null; c.c3k = null; } n++; } }
      b.n = n; fxRing(b.x, b.y, RV_BUB_R, RV_FAT_C, RV_BUB_R + 2, .8); Sfx.play('segment');
      const mine = this.c.filter(c => !c.dead && c.bub === F.bub.indexOf(b) && this.mineC(c)).length;
      if (inView(b.x, b.y, 4)) this.float(b.x, b.y - RV_BUB_R - 1, mine ? `пузырёк сомкнулся: твоих нитей ${mine}` : n ? 'пузырёк сомкнулся без твоих нитей' : 'пузырёк сомкнулся пустым', mine ? GOLD : [220, 210, 180], 15);
      if (this.me && this.me.bub >= 0 && !this.fatMeSaid) { this.fatMeSaid = true; this.caption(this.me, 'ты заперт в пузырьке. Кликни по копии своего вида снаружи, чтобы пересесть и завести и её', CAP_C, '', CAP_LONG); }
    }
    if (F.bub.every(b => b.shut) && F.t > F.bub[F.bub.length - 1].T + 2) { this.fatDone = true; this.fix(); }
  },
  // фиксация (автор 07.12: «Фиксируем не менее 5 и тех кто пересек порог»): перепись запертых в пузырьках
  fix() {
    const L = this.census(true), F = this.fixOf(L); this.fixed = F;
    const mine = F.filter(f => f.mine).length; this.kn += 10 * mine;
    const row = (/** @type {any} */ f, /** @type {number} */ i) => `<div style="margin:3px 0;color:${f.mine ? rgb(f.col) : '#b8c0c8'}"><b>${i + 1}. ${f.s.join('')}</b> ↔ ${f.s.map((/** @type {string} */ l) => PAIR[l]).join('')} · копий ${f.n}${Object.keys(f.fx).map(k => ' ' + FX[k][0]).join('')}${f.mine ? ' · твоя' : ''}</div>`;
    Cine.show(`<div class="ck">Фиксация</div><div class="cn">${F.length ? `В «Протоклетки» уходят ${F.length} ${F.length === 1 ? 'семья' : F.length < 5 ? 'семьи' : 'семей'}` : 'Пузырьки сомкнулись пустыми'}</div><div class="cp">${F.length ? `Твоих среди них ${mine}.` : `В пузырьках нет нитей из ${RV_TPL} букв и длиннее.`}</div>${F.map(row).join('')}`, 9);
  },

  // ---------- шаг ----------
  update(dt, act) {
    const live = act && G.started, run = live && !G.prev;
    this.t += dt;
    if (live) { this.banner += dt; if (this.doneAt === null && run && !this.frozen()) this.clock += dt; }
    for (const f of this.floats) f.t += dt;
    this.floats = this.floats.filter(f => f.t < 1.8); this.tickCaps(dt);
    if (run && !this.shown) { this.shown = true; this.spot({ x: P.x, y: P.y, r: 5 }, 'Мир РНК', `Прошли тысячи лет, и в застывшем бульоне буквы сцепились в короткие осколки. Твоя нить начнётся с одной буквы этой лужи. Выбери первую букву: G и C держатся крепче, A и U плавают быстрее. ${this.startMsg}${this.crookStart ? ' Кривых больше половины, поэтому все четыре буквы на выборе кривые.' : ''}`); }
    if (!run) { for (const c of this.c) c.age += dt; return; }
    if (!this.me && this.choice) { this.choose(dt); this.drift(dt); return; }
    if (this.doneAt === null) { this.tickHand(dt); this.moveMe(dt); }
    else { P.vx *= .9; P.vy *= .9; }
    this.drift(dt);
    if (this.doneAt === null) {
      this.heat(dt);
      for (const c of [...this.c]) if (!c.dead && c.k !== 'frag') { this.magnet(c, dt); this.catchSlots(c); }
      this.memPull(dt);
      for (const c of [...this.c]) if (!c.dead && (c.k === 'me' || c.k === 'wild')) this.growEnds(c);
      this.body(dt);
      this.shove(dt);
      this.tickPz(dt); this.supply(dt);
      this.tickChapter(); this.tickExam(dt); this.tickFat(dt); this.teach(); this.help(dt);
      if (this.chap >= 4 && !this.fat && !this.exRun && !this.frozen()) this.selT += dt;
      if (this.chap >= 4 && !this.fat && (this.selT >= RV_SEL_T || (this.got.top1 && this.got.top5)) && Beat.held('fat', true, 2)) this.startFat();
      tickStars(this.stars, false, () => { this.kn += 10; this.float(P.x, P.y - 3, '★ +10 ✦', [255, 215, 110], 17); });
      if (this.fatDone && Beat.held('end', true, 6)) this.finish();
    }
    this.c = this.c.filter(c => !c.dead); this.items = this.items.filter(it => !it.dead);
    if (this.endCd > 0 && (this.endCd -= dt) <= 0) this.endNow();
  },
  /** все чужие тела: дрейф, ведение, поры @param {number} dt */
  drift(dt) {
    for (const c of this.c) { if (c.dead) continue; c.age += dt; if (c.nog > 0) c.nog -= dt; if (c.gcd > 0) c.gcd -= dt; if (c !== this.me) this.ai(c, dt); }
    for (const it of this.items) { it.age += dt; const j = .7 * Math.sqrt(dt), k = Math.exp(-dt * .6); it.vx = (it.vx + randn() * j) * k; it.vy = (it.vy + randn() * j) * k; it.x += it.vx * dt; it.y += it.vy * dt; }
    for (const q of this.pores) { q.x += q.vx * dt; q.y += q.vy * dt; if (Math.random() < dt * .1) { const a = rnd(0, TAU); q.vx = Math.cos(a) * RV_PORE_V; q.vy = Math.sin(a) * RV_PORE_V; } }
  },
  // тепло и холод: глава 1 — только прохлада; перед вызовом и на нём (кроме «Жары») цикл ждёт в прохладе; в финале прохладно
  /** @param {number} dt */
  /** пара после деления сжимается в точку и становится пищей (зовётся из heat: каждый кадр уровня) @param {number} dt */
  tickMelt(dt) {
    for (const q of this.melts) { q.t += dt; if (q.t < RV_MELT) continue; q.done = true; for (let i = 0; i < q.n; i++) { const it = this.mkI('food', q.at[0] + randn() * .3, q.at[1] + randn() * .3); it.age = .1; it.vx = randn() * .8; it.vy = randn() * .8; } }
    if (this.melts.some(q => q.done)) this.melts = this.melts.filter(q => !q.done);
  },
  heat(dt) {
    this.tickMelt(dt);
    const was = this.warm, hot = !!this.exRun && this.exRun.k === 'hot';
    if (this.chap < 2 || this.fat) { this.cyc = 0; this.warm = false; }
    else { if (!hot && !(this.frozen() && !this.warm)) this.cyc += dt; this.warm = hot || this.cyc % (this.coolT() + RV_WARM) >= this.coolT(); }
    if (this.warm && !was) {
      Sfx.play('segment');
      if (this.chap >= 3) for (const c of this.c) if (!c.dead && c.k !== 'pz' && c.k !== 'kin' && this.partial(c) && !c.pr.fx.grip && !this.inPore(c)) this.scatter(c, true); // в главе 2 тепло только делит; копии вида держат собранное
      if (this.chap >= 3) { this.heatPh = { pop: false }; for (const f of this.c) if (!f.dead && f.k === 'frag' && f.s.length === 1 && f.kr[0] && !this.inPore(f)) f.dead = true; }
      this.spot(REST_AT, 'Тепло и холод', 'В луже сменяют друг друга прохлада и тепло. В прохладе буквы держатся в гнёздах. В тепле готовая копия отделяется, а пара под ней растворяется в пищу. В тепле гнёзда букв не ловят, поэтому собирай пару и копию, пока прохладно.');
    }
    if (!this.warm && was && this.heatPh) { if (!this.heatPh.pop && this.me) { this.st.heatOk++; this.caption(this.me, 'тепло прошло, а нить цела', CAP_C); } this.heatPh = null; }
    for (const c of [...this.c]) {
      if (c.dead || c.k === 'frag' || c.k === 'pz' || c.bub >= 0) continue;
      const pore = this.inPore(c), dup = this.dbl(c);
      if (this.warm && !pore) {
        if (this.full(c) && (c.heat += dt) >= Math.max(.5, c.pr.mt)) { this.splitOne(c); continue; }
        if (this.chap < 3) continue; // с главы 3 тепло жжёт
        if ((c.hp -= RV_HYD * dt * (dup ? .5 : 1) * (1 - c.pr.arm) * (this.mineC(c) || c.k === 'me' ? (this.ups.has('pore') ? RV_PORE_K : 1) : 1)) <= 0 && c.s.length > 1) { this.pop(c); continue; }
        const i = c.kr.findIndex((/** @type {boolean} */ k) => k && Math.random() < O_CROOK_DECAY * dt); if (i >= 0) this.decay(c, i);
      } else if (!this.warm && c.pr.fx.fix) c.hp = Math.min(c.pr.hp, c.hp + O_FIX * c.pr.fx.fix * dt);
    }
  },
  coolT() { return RV_COOL * (this.ups.has('ice') ? RV_ICE : 1); },
  // паразиты: приплывают с главы 3; копия готова — расходятся сразу
  /** @param {number} dt */
  tickPz(dt) {
    if (this.chap < 3 || this.fat) return;
    const i = this.chap >= 4 ? 1 : 0, L = this.c.filter(c => !c.dead && c.k === 'pz');
    if ((this.pzT -= dt) <= 0) { this.pzT = RV_PZ_CD[i]; if (L.length < RV_PZ_MAX[i]) this.spawnPz(); }
    for (const c of L) if (this.dbl(c) && L.length < RV_PZ_MAX[i]) this.splitOne(c);
    if (!Spot.had('Паразит')) { const c = L.find(c => c.age > 1 && inView(c.x, c.y, -3)); if (c) this.spot(c, 'Паразит', 'Это паразит, короткая чужая цепочка. Он тянет к себе свободные буквы и копируется быстрее всех, а его копия отделяется сразу, без тепла. Разгонись рывком и ударь его головой своей нити: он разорвётся, а его буквы снова станут свободными.'); }
  },
  // бульон: куски текут к кадру, новые — из-за края; дикие нити; «Глина» сцепляет одиночные буквы
  /** @param {number} dt */
  supply(dt) {
    const fr = this.c.filter(c => !c.dead && c.k === 'frag');
    if ((this.flowT -= dt) <= 0) {
      this.flowT = RV_FLOW;
      if (fr.filter(f => inView(f.x, f.y, 0)).length < RV_NEAR) { const far = fr.filter(f => !inView(f.x, f.y, refRadius() * .6)); if (far.length) this.toRim(far[Math.random() * far.length | 0], 2.5); }
    }
    if (fr.length < RV_LOW && (this.dripT -= dt) <= 0) {
      this.dripT = RV_DRIP; const n = Math.random() < .6 ? 1 : 2 + (Math.random() * 2 | 0), s = Array.from({ length: n }, () => this.letter());
      const f = this.mkC('frag', s, s.map(() => Math.random() < this.crFrac * .6), 0, 0, rnd(0, TAU)); this.toRim(f, 2.5);
    }
    // пища: к кадру, если в нём мало; новая из-за края; элементы — с главы 2
    const F = this.items.filter(it => !it.dead && it.k === 'food');
    if ((this.foodT -= dt) <= 0) {
      this.foodT = RV_FOOD_FLOW;
      if (F.filter(it => inView(it.x, it.y, 0)).length < RV_FOOD_NEAR) { const far = F.filter(it => !inView(it.x, it.y, refRadius() * .6)); const it = far.length ? far[Math.random() * far.length | 0] : this.mkI('food', 0, 0); this.itRim(it); }
      if (F.length < RV_FOOD_LOW) { const [x, y] = this.farPos(3); this.mkI('food', x, y); }
    }
    if (this.chap >= 2 && (this.elT -= dt) <= 0) {
      this.elT = 3;
      const EL = this.items.filter(it => !it.dead && it.k === 'el');
      if (EL.length < RV_EL_N) { const ks = Object.keys(RV_EL), it = this.mkI('el', 0, 0, ks[Math.random() * ks.length | 0]); if (EL.filter(q => inView(q.x, q.y, 0)).length < 2) this.itRim(it); else { const [x, y] = this.farPos(3); it.x = x; it.y = y; } }
    }
    const W = this.c.filter(c => !c.dead && c.k === 'wild' && c.line < 0 && !c.mate).length;
    if (W < RV_WILD && !this.fat && (this.wildT -= dt) <= 0) { this.wildT = RV_WCD; const w = this.mkWild(0, 0, 2); this.toRim(w, 2); }
    if (this.res.has('clay') && Uni.on(this, 'clay') && (this.clayT -= dt) <= 0) {
      this.clayT = 2; const S = fr.filter(f => f.s.length === 1 && !f.kr[0]);
      for (const a of S) { const b = S.find(q => q !== a && !q.dead && rvD(q.p[0], a.p[0]) < 6); if (!b || a.dead) continue; a.s.push(b.s[0]); a.kr.push(false); a.md.push(null); a.p.push([a.p[0][0] + RV_D, a.p[0][1]]); this.rope(a); a.pr = this.props(a); b.dead = true; Uni.pay(this, 'clay', 1); break; }
    }
  },
  /** пища или элемент — к краю кадра, внутрь @param {any} it */
  itRim(it) { const r = rimPos(2); it.x = r.x; it.y = r.y; it.vx = r.nx * 2 + randn() * .5; it.vy = r.ny * 2 + randn() * .5; it.age = 0; },
  /** перенести кусок к краю кадра, внутрь @param {any} c @param {number} sp */
  toRim(c, sp) { const r = rimPos(2), dx = r.x - c.p[0][0], dy = r.y - c.p[0][1]; for (const p of c.p) { p[0] += dx; p[1] += dy; } c.x = c.p[0][0]; c.y = c.p[0][1]; c.vx = r.nx * sp + randn() * sp * .25; c.vy = r.ny * sp + randn() * sp * .25; c.age = 0; },
  // застрял — игра помогает: гнёзда открыты, а нужной буквы в кадре нет — подносит её к краю
  /** @param {number} dt */
  help(dt) {
    const m = this.me; if (!m || this.exRun) return;
    if (!this.gate() || this.full(m) || (this.warm && !this.inPore(m))) { this.helpT = 0; return; }
    const need = this.needs(m);
    const ok = this.c.some(f => !f.dead && f.k === 'frag' && f.s.length === 1 && need.has(f.s[0]) && inView(f.x, f.y, -1));
    if (ok) { this.helpT = 0; return; }
    if ((this.helpT += dt) < 5) return; this.helpT = 0;
    const l = [...need][Math.random() * need.size | 0], f = this.mkC('frag', [l], [false], 0, 0, 0); this.toRim(f, 3);
  },
  /** @param {number} L */
  wrap(L) {
    const sub = (/** @type {any} */ c, /** @type {number} */ dx, /** @type {number} */ dy) => { for (const p of c.p) { p[0] += dx; p[1] += dy; } };
    torWrap(this.c.filter(c => c !== this.me), L, sub); torWrap(this.floats, L); torWrap(this.pores, L); torWrap(this.items, L);
    if (this.choice) torWrap(this.choice, L);
    if (this.fat) torWrap(this.fat.bub, L);
  },

  // ---------- обучение: новое понятие — стоп-кадр, по одному ----------
  teach() {
    const m = this.me; if (!m || this.clock - this.sawT < 4 || Spot.on || this.press) return;
    const vis = (/** @type {any} */ c) => inView(c.x, c.y, -2);
    // рост закрыт — первым, раньше прочих понятий
    if (this.mem && !Spot.had('Память')) { const W = [...new Set([this.memAt(0)[0], this.memAt(1)[0]].filter(Boolean))].join(' и '); this.spot(m, 'Память', `Нить потеряла часть тела, но помнит её: ${this.mem.s.join('')}. У конца нити, где её не хватает, светится маленькая буква ${W}, и нить сама тянет такую букву к себе. Коснись её этим концом, и она встанет на место без покупки, за одну сытость. Когда тело целое, память гаснет. Если прежнее тело не нужно, в лавке есть кнопка «Отринуть память»: тогда растёшь с нынешнего куска.`); return; }
    if (this.chap >= 2 && this.species.length && this.needKid() && !Spot.had('Потомок')) { this.spot(m, 'Потомок', `В твоей нити ${m.s.length} букв, и дальше она растёт, только когда докажет, что живёт: даст потомка. ${this.gate() ? 'Гнёзда открыты: собери пару, поверх неё копию, и когда в тепле копия отделится' : `${isTouch() ? 'Коснись' : 'Кликни по'} своей нити, чтобы дать начало виду, собери пару и копию, и когда в тепле копия отделится`}, место под букву снова появится в лавке. Так каждая новая буква встаёт на нить, которая уже умеет себя копировать.`); return; }
    if (!Spot.had('Пища')) { const it = this.items.find(it => !it.dead && it.k === 'food' && inView(it.x, it.y, -2) && rvD([it.x, it.y], m.p[0]) < 9); if (it) { this.spot({ x: it.x, y: it.y, r: .8 }, 'Пища', 'Это пища. Коснись её любой буквой своей нити, и нить станет сытее, а ты получишь знание ✦. Сытость нужна, чтобы пришивать буквы, а без неё нить гибнет.'); return; } }
    if (this.chap >= 2 && !Spot.had('Элемент')) { const it = this.items.find(it => !it.dead && it.k === 'el' && inView(it.x, it.y, -2)); if (it) { const E = RV_EL[it.e]; this.spot({ x: it.x, y: it.y, r: .9 }, 'Элемент', `Это элемент: ${E[1].toLowerCase()}. Коснись его своей нитью, и он прицепится к ближней букве без развития: ${E[2]}. Развитие стоит ${Math.round(RV_EL_COST * 100)} % сытости. Копии рождаются без развития, но при делении оно иногда закрепляется в виде.`); return; } }
    if (this.chap >= 2 && !Spot.had('Фермент')) { const w = this.c.find(c => !c.dead && c.k === 'wild' && c.pr.en && vis(c)); if (w) { this.spot(w, 'Фермент', 'К букве этой нити прицепился фермент. Её голова растворяет нити короче её, а голодная и свободные буквы, и растворённые буквы становятся пищей. Зато такая нить голоднее, и буквы ей дороже. Держись подальше, вырасти длиннее или отрасти броню: метил и буква C жгутся меньше. Фермент можешь прицепить и ты.'); return; } }
    if (!Spot.had('Осколок')) { const f = this.c.find(f => !f.dead && f.k === 'frag' && f.s.length > 1 && vis(f) && rvD(f.p[0], m.p[0]) < 9); if (f) { this.spot(f, 'Осколок', `Это осколок, обрывок цепочки из ${f.s.length} букв. Обычные нити пришивают осколки целиком, а твоя нить берёт по одной букве, в купленное место, поэтому осколок к ней не пришьётся. Голодная нить с ферментом растворяет осколки в пищу.`); return; } }
    if (this.st.grow > 0 && !Spot.had('Обычные нити')) { const w = this.c.find(c => !c.dead && c.k === 'wild' && vis(c)); if (w) { this.spot(w, 'Обычные нити', 'Это обычная нить. Ею никто не управляет, но правила у неё те же: она плывёт к осколкам и пришивает всё, что коснулось её концов, даже кривое. Обычные нити тоже копируют себя, поэтому за осколки придётся успевать первым.'); return; } }
    if (this.st.grow > 0 && !Spot.had('Кривая буква')) { const f = this.c.find(f => !f.dead && f.k === 'frag' && f.kr.some(Boolean) && vis(f)); if (f) { this.spot(f, 'Кривая буква', 'Буква в рыжем пунктире кривая. Её можно пришить, но звено с ней слабое, а в тепле она может распасться и порвать нить. Пришитое кривое звено можно отсечь: зажми его и держи.'); return; } }
    if (this.st.grow > 1 && !Spot.had('Рывок')) { this.spot(m, 'Рывок', isTouch() ? 'Чтобы успеть к осколку раньше обычных нитей, держи ◉, пока копится сила, и отпусти: нить рванётся к пальцу. После рывка он перезаряжается несколько секунд, а длинная нить рвётся слабее.' : 'Чтобы успеть к осколку раньше обычных нитей, зажми кнопку мыши на пустом месте, пока копится сила, и отпусти: нить рванётся к курсору. После рывка он перезаряжается несколько секунд, а длинная нить рвётся слабее. Правая кнопка разворачивает нить: ведущим станет другой конец.'); return; }
    if (this.chap >= 3 && !Spot.had('Прохладная пора')) { const q = this.pores.find(q => inView(q.x, q.y, -2)); if (q) { this.spot({ x: q.x, y: q.y, r: RV_PORE_R }, 'Прохладная пора', 'Это прохладная пора глины. В поре тепло не жжёт нить и кривые буквы не распадаются, но и готовая копия в поре не отделяется. Поры медленно плывут, а когда тепло жжёт, к ближней поре за кадром ведёт стрелка.'); return; } }
    if (this.chap >= 3 && !Spot.had('Перепись')) { this.spot(REST_AT, 'Перепись', `Над лавкой перепись: какие семьи нитей чаще всего встречаются в луже. Нить и её копия считаются одной семьёй, а нить с готовой копией идёт за две. Твои семьи светятся цветом своего вида, чужие серые. Семья твоя, пока её буквы совпадают с одним из твоих видов.`); }
  },

  // ---------- главы и вызовы (общие chapCine, chapPraise, core.js Exam) ----------
  frozen() { const cur = this.steps0().find(s => !s.d); return !!cur && !!cur.ch && this.examCh(cur.ch); },
  /** @param {string} k @param {boolean} v */
  latch(k, v) { if (v) this.got[k] = true; return !!this.got[k]; },
  chapOf() { const cur = this.steps0().find(s => !s.d); return cur && cur.ch || RV_CHN; },
  /** @param {number} ch */
  examCh(ch) { return !!RV_CH[ch] && !!RV_CH[ch].exam; },
  tickChapter() {
    if (this.doneAt !== null || this.advanced || this.exRun || this.banner < .5) return;
    const ch = this.chapOf(), n0 = Math.floor(this.chap), was = this.chap && Math.floor(ch) > n0 ? `Глава ${n0} «${RV_CH[n0].n}»` : '';
    if (ch > this.chap) chapPraise(this, ch, was);
    if (!Beat.held('chap', ch > this.chap, this.chap === 0 ? 0 : Exam.wait(this, ch))) return;
    this.chap = ch; this.chapAt = G.T; this.ch = null; this.press = null;
    const C = RV_CH[ch], n = Math.floor(ch); if (!C) return;
    Known.add('chap:r1' + ch); G.taught.push(learntK('chap:r1' + ch));
    chapCine(n, RV_CHN, C.exam ? ` · ${RV_CH[n].n}` : '', C, C.exam ?? null, was);
    if (ch === 3) this.pzT = 6;
  },
  exNow() {
    const C = RV_CH[this.chap]; if (!C || !C.k || this.exRes[C.k] !== undefined || this.doneAt !== null) return 0;
    const cur = this.steps0().find(s => !s.d); return cur && cur.ch === this.chap ? this.chap : 0;
  },
  /** @param {number} dt */
  tickExam(dt) { const R = this.exRun, ch = R ? R.ch : this.exNow(), C = RV_CH[ch]; Exam.tick(this, dt, ch, C && C.k ? this.exSpec(C.k) : null); },
  /** @param {string} k @returns {ExamSpec} */
  exSpec(k) {
    if (k === 'hunt') return { k, n: 'Охота за пищей', lb: 'r1.hunt', T: RV_HUNT_T,
      start: R => { R.cd = 0; }, tick: (dt, R) => this.exFeed(dt, R),
      hud: R => [`съедено ${R.n}`, `комбо ×${Exam.mul(R, RV_HUNT_GAP, RV_HUNT_STEP, RV_HUNT_MUL)}`, `счёт ${R.s}`], pay: R => Math.round(R.s * RV_EX_PAY),
      sum: (R, pay) => `съедено ${R.n}, подряд до ${R.best}: счёт ${R.s}, +${pay} ✦` };
    if (k === 'mir') return { k, n: 'Зеркало', lb: 'r1.mir', T: RV_MIR_T,
      start: R => { R.cd = 0; for (const c of this.c) if (!c.dead && (c.k === 'me' || c.k === 'kin') && c.cp) this.scatter(c); if (this.me) this.me.bad = 0; },
      tick: (dt, R) => this.exFeed(dt, R),
      hud: R => [`пар ${R.n}`, `комбо ×${Exam.mul(R, RV_MIR_GAP, RV_HUNT_STEP, RV_HUNT_MUL)}`, `счёт ${R.s}`], pay: R => Math.round(R.s * RV_EX_PAY),
      sum: (R, pay) => `пар рукой ${R.n}, подряд до ${R.best}, копий без ошибки ${R.m}: счёт ${R.s}, +${pay} ✦` };
    return { k, n: 'Жара', lb: 'r1.hot', T: null, left: R => Math.max(0, RV_HOT_T - R.t),
      start: R => { for (const c of this.c) if (!c.dead && c.k !== 'pz' && this.partial(c)) this.scatter(c, true); R.n = this.kin(); R.s = R.n; },
      tick: (dt, R) => { R.s = this.kin(); if (R.t >= RV_HOT_T) this.cyc = 0; },
      over: R => R.t >= RV_HOT_T,
      hud: R => [`твоих нитей ${R.s} из ${R.n}`, ...(R.m ? [`лопнуло ${R.m}`] : [])], pay: R => R.s * RV_HOT_PAY,
      sum: (R, pay) => R.s ? `уцелело нитей твоих видов ${R.s} из ${R.n}: +${pay} ✦` : 'жару не пережила ни одна нить твоих видов. Дай начало виду снова, и он вырастет' };
  },
  /** на «Охоте» и «Зеркале» куски не кончаются: рядом встаёт нужное @param {number} dt @param {ExamRun} R */
  exFeed(dt, R) {
    if ((R.cd -= dt) > 0) return; R.cd = .8;
    const m = this.me; if (!m) return;
    if (R.k === 'hunt') {
      if (this.items.filter(it => !it.dead && it.k === 'food' && inView(it.x, it.y, 0)).length >= 10) return;
      const a = Math.random() * TAU, d = 6 + Math.random() * 6; this.mkI('food', P.x + Math.cos(a) * d, P.y + Math.sin(a) * d); return;
    }
    const fr = this.c.filter(f => !f.dead && f.k === 'frag' && inView(f.x, f.y, 0));
    if (fr.length >= 14) return;
    let s = [this.letter()];
    if (this.open(m)) { const need = [...this.needs(m)]; if (need.length) s = [need[Math.random() * need.length | 0]]; }
    const a = Math.random() * TAU, d = 7 + Math.random() * 5, f = this.mkC('frag', s, s.map(() => false), P.x + Math.cos(a) * d, P.y + Math.sin(a) * d, rnd(0, TAU)); f.age = 0;
  },
  /** «Охота за пищей»: съеденное с комбо @param {number} x @param {number} y */
  exEat(x, y) { const R = this.exRun; if (!R || R.k !== 'hunt') return; const m = Exam.hit(R, RV_HUNT_GAP, RV_HUNT_STEP, RV_HUNT_MUL); this.float(x, y - 2.4, m > 1 ? `+${m} · комбо ×${m}` : '+1', m > 1 ? GOLD : [255, 236, 170], 14 + 2 * m); },
  /** «Зеркало»: пара рукой с комбо @param {number} x @param {number} y */
  exPair(x, y) { const R = this.exRun; if (!R || R.k !== 'mir') return; const m = Exam.hit(R, RV_MIR_GAP, RV_HUNT_STEP, RV_HUNT_MUL); this.float(x, y - 2.4, m > 1 ? `+${m} · комбо ×${m}` : '+1', m > 1 ? GOLD : [255, 236, 170], 14 + 2 * m); },
  /** @param {number} x @param {number} y */
  exMiss(x, y) { const R = this.exRun; if (!R || R.k !== 'mir' || !R.c) return; Exam.miss(R); this.float(x, y - 3, 'комбо с начала', [255, 150, 120], 14); },
  /** «Зеркало»: копия засчитана и сразу отделяется по обычным правилам, будто пришло тепло (автор 08.12: «вызов Зеркало не должен
   * делать так, что копия исчезает, пусть сразу отсоединяется по обычным правилам (будто тепло)»): копия — новая нить, пара
   * растворяется в пищу, гнёзда пустые. В луже тесно (RV_POP) — копия не отделится, тогда слои просто уходят, чтобы гнёзда не
   * стояли полными (урок 298: буквы не высыпаются обратно к гнёздам) @param {any} c */
  exDup(c) {
    const R = this.exRun; if (!R) return; const clean = !c.bad && c.cph === 2 * c.s.length, [x, y] = this.mid(c);
    if (clean) { R.s += RV_MIR_DUP; R.m++; }
    this.float(x, y - 2.5, clean ? `копия без ошибки +${RV_MIR_DUP}: отделилась` : 'копия засчитана и отделилась', clean ? GOLD : [200, 230, 240], 15); Sfx.play(clean ? 'upgrade' : 'snap');
    c.s.forEach((/** @type {string} */ _, /** @type {number} */ i) => { for (const L of [2, 3]) { const [sx, sy] = this.slot(c, i, L, RV_PW); fxRing(sx, sy, .3, clean ? GOLD : [200, 230, 240], 1.6, .45); } });
    this.splitOne(c); if (c.c3) this.clearCp(c);
  },

  // ---------- лавка ----------
  bal() { return Math.floor(this.kn - this.spent); },
  upCh() { return Shop3.ch(this, RV_SH3); },
  /** места под буквы: после первой пищи, одно за раз, нить от RV_TPL букв — когда дала потомка */
  slotItems() {
    const m = this.me; if (!m || this.doneAt !== null) return [];
    if (this.mem) return [{ k: 'forget', ic: '↺', name: 'Отринуть память', about: `расти дальше нынешним куском ${m.s.join('')}: места под буквы снова в лавке`, c: 0, pri: false, now: true }];
    /** @type {any[]} */ const T = this.noCopy ? [{ k: 'go', ic: '⇋', name: 'Копировать снова', about: 'гнёзда вида открываются: собирай пару и копию', c: 0, pri: false, now: true }]
      : this.gate() ? [{ k: 'stop', ic: '✋', name: 'Бросить копию', about: 'пара и копия рассыпаются, гнёзда закрыты, концы открыты для роста', c: 0, pri: false, now: true }] : [];
    if (!this.st.eat || this.want.length || m.s.length >= RV_MAX || this.needKid()) return T;
    const c = this.buyCost();
    return NT_L.map(l => ({ k: 'sl:' + l, ic: `<span style="color:${rgb(NT[l])}">${l}</span>`, name: `Место под ${l}`, about: `${RV_NT[l].d}; ${Math.round(this.growCost([l]) * 100)} % сытости`, c, pri: false, now: true })).concat(T); // места — клавиши 1–4, «Бросить копию» за ними
  },
  shopItems() {
    if (this.doneAt !== null || this.chap < 3) return this.slotItems().concat(Shop3.items(this, RV_SH3));
    /** @type {any[]} */ const L = [];
    if (!this.res.has('pair')) L.push({ k: 'pair', ic: '⇄', name: 'Спаривание', about: 'копии твоего вида сами тянут к гнёздам нужные буквы', c: RV_COST[0] });
    if (!this.res.has('clay')) L.push({ k: 'clay', ic: '⬡', name: 'Глина', about: 'одиночные буквы сами сцепляются в осколки', c: RV_COST[1], opt: true });
    return this.slotItems().concat(L, Shop3.items(this, RV_SH3));
  },
  /** @param {number} i */
  buy(i) {
    const it = this.shopItems()[i]; if (!it || !G.started || G.paused) return;
    if (this.bal() < it.c) { this.float(P.x, P.y - 4, `нужно ${it.c} ✦`, [255, 150, 130], 13); Sfx.play('fizzle'); noFunds({ x: P.x, y: P.y }, it.c, this.bal()); return; }
    if (it.up) { Shop3.pick(this, RV_SH3, it); return; }
    if (it.k === 'forget') { this.forget(); return; }
    if (it.k === 'stop') { this.stopCopy(); return; }
    if (it.k === 'go') { this.goCopy(); return; }
    if (it.k.startsWith('sl:')) { // место под букву
      const l = it.k.slice(3); this.spent += it.c; this.want.push(l); this.capts = this.capts.filter(q => !q.txt.startsWith('нет места')); this.st.buy++; Sfx.play('upgrade'); Tips.did('rna1:buy');
      this.float(P.x, P.y - 3, `место под ${l}: найди ${l} и коснись её концом нити`, NT[l], 15); return;
    }
    this.spent += it.c; this.res.add(it.k); Sfx.play('upgrade'); Uni.learn(this, it.k, it.ic, it.name, UNI_LVL);
    this.float(P.x, P.y - 4, `${it.name}: теперь это закон Вселенной`, GOLD, 16);
  },
  restH() { return this.chap >= 3 ? 130 : 44; },
  renderShop(el) {
    Shop3.render(this, el, RV_SH3);
    if (this.gate() && this.proven.size && !this.exRun && !Spot.had('Бросить копию') && !Spot.on) Spot.show({ x: 0, y: 0, sel: '#shop button[data-k="stop"]', calm: true }, 'Бросить копию', `Пока нить копирует себя, её концы закрыты и она не растёт.
Чтобы удлиниться, нажми «Бросить копию»: пара и копия рассыпаются, гнёзда закрываются, концы открыты.
Копировать снова: кнопка «Копировать снова» или ${isTouch() ? 'коснись' : 'кликни по'} своей нити.`, 0);
    if (this.slotItems().length && !this.exRun && !Spot.had('Место под букву')) Spot.show({ x: 0, y: 0, sel: '#shop button[data-k="sl:A"]', calm: true }, 'Место под букву', `Нить растёт не сама: сперва выбери, какая буква будет следующей.\nКупи место под неё за знание ✦, и у концов нити появится маленькая буква: её и ищем.\nПотом найди такую букву и коснись её головой или хвостом: она пришьётся за сытость.\nМесто одно: следующее купишь, когда буква пришита. Чем длиннее нить, тем дороже место.`, 0);
  },

  // ---------- задание ----------
  steps() {
    const cur = this.steps0().find(s => !s.d), H = /** @type {Record<number, string>} */ ({ 1.5: 'глава пройдена. До вызова можно свободно поплавать и попробовать рывок', 2.5: 'глава пройдена. До вызова в луже прохладно', 3.5: 'глава пройдена. Перед жарой укрепи свои нити или найди пору' });
    return Exam.free(this, this.steps0(), ch => RV_CH[ch].n, cur && cur.ch && H[cur.ch] || undefined);
  },
  steps0() {
    const m = this.me, X = this.exRes, n = m ? m.s.length : 0, sp = this.sp(), dash = isTouch() ? 'держи ◉ и отпусти' : 'зажми кнопку мыши на пустом месте и отпусти';
    const C = this.chap >= 4 ? this.census() : [], top1 = this.latch('top1', !!C[0] && C[0].mine), top5 = this.latch('top5', C.slice(0, RV_TOP).filter(f => f.mine).length >= RV_KIN4);
    const late = !!this.fat; // лужа высохла раньше: шаги отбора не сделаны, финал всё равно идёт
    return [
      { t: 'Выбрать первую букву', h: `${isTouch() ? 'коснись' : 'кликни по'} одной из четырёх букв: с неё начнётся твоя нить`, s: 'начало нити', d: !!m, ch: 1 },
      { t: 'Съесть пищу', h: 'веди нить к пище и коснись её любой буквой', s: 'пища', d: this.st.eat > 0, ch: 1 },
      { t: 'Купить место под букву', h: `в лавке выбери, какая буква будет следующей${isTouch() ? '' : ': клавиши 1–4'}. Место стоит знаний ✦`, s: 'место под букву', d: this.st.buy > 0 || this.st.grow > 0, ch: 1 },
      { t: 'Пришить букву', h: this.want.length ? `найди ${this.want[0]} и коснись её головой или хвостом нити, или отломи её рывком у чужой нити. Буква стоит сытости` : 'купи в лавке место под букву', hx: 'у обоих концов нити светится маленькая буква: её и ищем. Подведи голову или хвост к такой букве, и она пришьётся, если хватает сытости. До касания подпись у конца скажет, какое выйдет звено.', s: 'первое звено', d: this.st.grow > 0, ch: 1 },
      { t: `Нить из ${RV_LEN1} букв`, h: `покупай места, ешь пищу и пришивай буквы, пока в нити не станет ${RV_LEN1}. Чтобы успеть раньше обычных нитей, ${dash}`, p: [Math.min(this.st.long, RV_LEN1), RV_LEN1], s: `нить из ${RV_LEN1}`, d: this.st.long >= RV_LEN1, ch: 1 },
      { t: `Охота за пищей: ${RV_HUNT_T} с`, h: 'ешь пищу одну за другой: подряд идёт с комбо', s: `«Охота»: счёт ${X.hunt ?? 0}`, d: X.hunt !== undefined, ch: 1.5, wait: true },
      { t: `Нить из ${RV_TPL} букв`, h: `покупай места, ешь пищу и пришивай буквы, пока в нити не станет ${RV_TPL}`, p: [Math.min(this.st.long, RV_TPL), RV_TPL], s: `нить из ${RV_TPL}`, d: this.st.long >= RV_TPL, ch: 2 },
      { t: 'Развить букву', h: 'коснись элемента своей нитью: он прицепится к ближней букве. Развитие стоит сытости', s: 'развитие', d: this.st.el > 0, ch: 2 },
      { t: 'Дать начало виду', h: n >= RV_TPL ? `${isTouch() ? 'коснись' : 'кликни по'} своей нити: её порядок букв станет твоим видом` : `сначала нарасти нить до ${RV_TPL} букв`, s: 'твой вид', d: this.species.length > 0, ch: 2 },
      { t: 'Собрать пару: A к U, G к C', h: this.gate() ? 'проплыви рядом с буквой, парной букве твоей нити: она встанет в гнездо напротив' : sp ? `ты уже не ${sp.s.join('')}: ${isTouch() ? 'коснись' : 'кликни по'} своей нити, чтобы дать начало новому виду` : 'дай начало виду', s: 'пара', d: this.st.pair > 0 || this.st.dup > 0, ch: 2 },
      { t: 'Собрать копию поверх пары', h: this.gate() ? 'вдоль пары открылись гнёзда: к паре встают её пары, то есть буквы как у тебя' : sp ? `ты уже не ${sp.s.join('')}: ${isTouch() ? 'коснись' : 'кликни по'} своей нити, чтобы дать начало новому виду` : 'дай начало виду', s: 'копия', d: this.st.dup > 0, ch: 2 },
      { wait: true, t: 'Дождаться тепла, чтобы копия отделилась', h: 'в тепле копия отделяется и плывёт сама, а пара растворяется в пищу', s: 'первый потомок', d: this.st.split > 0, ch: 2 },
      { t: 'Дать начало новому виду', h: `${n >= RV_MAX ? 'нить длиннее не растёт: зажми звено и держи, чтобы отсечь кусок' : 'пришей к нити букву или отсеки кусок'}, потом ${isTouch() ? 'коснись' : 'кликни по'} нити: копии прежнего вида станут обычными`, s: 'новый вид', d: this.species.length > 1, ch: 2 },
      { t: `Зеркало: пары за ${RV_MIR_T} с`, h: 'проплывай вдоль букв, парных твоим: пары подряд идут с комбо', s: `«Зеркало»: счёт ${X.mir ?? 0}`, d: X.mir !== undefined, ch: 2.5, wait: true },
      { t: 'Пережить тепло целой нитью', h: 'в тепле держись в прохладной поре или пусть звенья будут крепкими', s: 'нить цела', d: this.st.heatOk > 0, ch: 3, wait: !this.warm },
      { t: 'Разорвать паразита', h: 'зажми на пустом месте, нацель рывок в паразита и отпусти: голова разорвёт его', s: 'паразит', d: this.st.pzKill > 0, ch: 3 },
      { t: 'Закон «Спаривание»', h: `${isTouch() ? 'в лавке' : `клавиша ${this.shopItems().findIndex(r => r.k === 'pair') + 1}`}: «Спаривание»`, s: 'закон спаривания', d: this.res.has('pair'), ch: 3 },
      { t: `Твои нити: ${RV_KIN3}`, h: 'копируй себя: каждая копия твоего вида копирует себя дальше. Если лопнул или вырос, пересядь в целую копию', p: [Math.min(this.kin(), RV_KIN3), RV_KIN3], s: `${RV_KIN3} твоих нити`, d: this.latch('k3', this.kin() >= RV_KIN3), ch: 3 },
      { t: `Жара: уцелеть ${RV_HOT_T} с`, h: 'держись в поре и береги свои нити', s: `«Жара»: уцелело ${X.hot ?? 0}`, d: X.hot !== undefined, ch: 3.5, wait: true },
      { t: 'Твой вид первый в переписи', h: 'копируй свой вид: копии копируют себя сами', s: late && !top1 ? 'лужа высохла' : 'первое место', d: top1 || late, ch: 4 },
      { t: `${RV_KIN4} твои семьи в пятёрке`, h: 'дай начало новому виду: его копии будут второй твоей семьёй', s: late && !top5 ? 'лужа высохла' : 'две семьи', d: top5 || late, ch: 4 },
      { t: 'Жиры: заведи своих в пузырьки', h: 'заплыви в пузырёк через щель или пересядь в копию и заведи её', s: 'фиксация', d: this.fatDone, ch: 4 },
    ];
  },
  starPool() {
    return [
      { t: 'из брака в род: начать кривой и дать начало виду без кривых букв', can: () => this.crookStart, ok: () => this.st.cleanSp > 0 },
      { t: `нить из ${RV_MAX - 2}`, ok: () => this.st.long >= RV_MAX - 2 },
      { t: 'три вида', ok: () => this.species.length >= 3 },
      { t: 'ни разу не лопнуть', bad: () => this.st.mePop > 0, atEnd: true },
      { t: 'ни разу не погибнуть', bad: () => this.st.death > 0, atEnd: true },
      { t: 'растворить нить ферментом', ok: () => this.st.eaten > 0 },
      { t: 'развитие закрепилось в виде', ok: () => this.st.inh > 0 },
      { t: '20 пар рукой', ok: () => this.st.hand >= 20 },
      { t: 'твой вид первым при фиксации', ok: () => !!this.fixed && !!this.fixed[0] && this.fixed[0].mine, bad: () => !!this.fixed && !(this.fixed[0] && this.fixed[0].mine) },
    ].filter(s => !s.can || s.can());
  },
  tally() {
    const F = this.fixed || [], mine = F.filter(f => f.mine).length;
    return { name: 'Мир РНК', rows: [['⏱ уровень', fmtClock(this.doneAt ?? this.clock)], ['видов', this.species.length], ['зафиксировано семей', `${F.length}, твоих ${mine}`], ['звеньев рукой', this.st.links], ['пар рукой', this.st.hand], ['копий', this.st.split], ['съедено пищи', this.st.eat], ['развитий', this.st.el], ['гибелей', this.st.death], ['вызовы: охота · зеркало · жара', ['hunt', 'mir', 'hot'].map(k => this.exRes[k] ?? 'нет').join(' · ')], ...(this.st.pz ? [['паразитов разорвано', `${this.st.pzKill} из ${this.st.pz}`]] : [])], stars: this.stars };
  },
  finish() { if (this.doneAt !== null) return; this.doneAt = this.clock; tickStars(this.stars, true, () => { this.kn += 10; }, false); this.ch = null; this.press = null; this.endCd = 4; Sfx.play('goal'); },
  endNow() { if (G.stageI < STAGES.length - 1) { this.advanced = true; advance(); return; } Tally.show(this); endGame(this.endText()); },
  endText() { const F = this.fixed || []; return `Мир РНК: в «Протоклетки» ушли ${F.length} семей, твоих ${F.filter(f => f.mine).length} · видов ${this.species.length}, копий ${this.st.split}.`; },
  endArt() {
    const F = (this.fixed || []).slice(0, 6); if (!F.length) return null;
    const hex = (/** @type {number[]} */ q) => '#' + q.map(x => (x | 0).toString(16).padStart(2, '0')).join('');
    const W = 640, rowH = 34, H = 20 + F.length * rowH;
    const rows = F.map((f, k) => { const y = 24 + k * rowH, d = Math.min(26, 420 / f.s.length); return `<text x="10" y="${y + 5}" font-size="14" fill="${f.mine ? hex(f.col) : '#aab'}" font-weight="700">${k + 1}. ${f.n}</text>` + f.s.map((/** @type {string} */ l, /** @type {number} */ i) => `<circle cx="${80 + i * d}" cy="${y}" r="${d * .4}" fill="${hex(NT[l])}"/><text x="${80 + i * d}" y="${y + 4}" font-size="${d * .42}" text-anchor="middle" font-weight="700" fill="#102020">${l}</text>`).join(''); }).join('');
    return { title: 'Мир РНК', svg: `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Семьи, ушедшие в «Протоклетки»" font-family="system-ui,sans-serif">${rows}</svg>`, rec: '' };
  },
  cheat() {
    this.cheated = true; if (this.choice) this.pick('G');
    const m = this.me; for (const l of 'ACAU') { m.s.push(l); m.kr.push(false); m.md.push(null); m.p.push([P.x, P.y]); } this.rope(m); m.kr = m.kr.map(() => false); m.pr = this.props(m); m.hp = m.pr.hp;
    this.chap = Math.max(this.chap, 2); this.found(); this.st.grow++; this.st.long = Math.max(this.st.long, 5); this.st.dup++; this.st.split++; this.st.heatOk++; this.st.pzKill++; this.res.add('pair');
    for (const k of ['hunt', 'mir', 'hot']) this.exRes[k] ??= 0; this.got.k3 = this.got.top1 = this.got.top5 = true; this.exRun = null; this.exCh = 0; this.chap = RV_CHN;
    this.species.push({ id: 1, key: rvKey([...'GACAUG']), s: [...'GACAUG'], col: RV_SPC[1], from: 0, at: 0, crook: false }); this.myKeys.add(rvKey([...'GACAUG']));
    this.fatDone = true; this.fixed = this.census(); this.finish();
  },

  // ---------- рисование ----------
  draw(al) {
    const z = cam.z;
    if (this.warm) { ctx.globalAlpha = 1; ctx.fillStyle = rgb([255, 120, 60], .07 * al); ctx.fillRect(0, 0, G.W, G.H); }
    if (this.chap >= 3) for (const q of this.pores) { const [x, y] = W2S(q.x, q.y); if (!onScreen(x, y, RV_PORE_R * z)) continue; glow(x, y, RV_PORE_R * z, [120, 210, 255], (this.warm ? .3 : .14) * al); ring(x, y, RV_PORE_R * z, [150, 220, 255], (this.warm ? .7 : .35) * al, 2, [6, 6]); if (this.warm) label('пора: прохладно', x, y - RV_PORE_R * z - 8, 11, [170, 225, 255], .8 * al, 700); }
    if (this.fat) this.drawFat(al, z);
    for (const it of this.items) {
      if (it.dead) continue; const [x, y] = W2S(it.x, it.y); if (!onScreen(x, y, 2 * z)) continue; const a = al * appear(it.age);
      if (it.k === 'food') { glow(x, y, .9 * z, RV_FOOD_C, .25 * a); ball(x, y, Math.max(2.5, .28 * z), RV_FOOD_C, .95 * a); }
      else { const E = RV_EL[it.e]; glow(x, y, 1.2 * z, E[3], .3 * a); ring(x, y, .55 * z, E[3], .9 * a, 2); if (z > 9) label(E[0], x, y, Math.max(10, .6 * z), E[3], a, 800); }
    }
    this.hovC = null;
    const [mx, my] = mouse.has && !mouse.idle ? S2W(mouse.x, mouse.y) : [1e9, 1e9];
    for (const c of this.c) {
      if (c.dead || c === this.me) continue;
      if (!onScreen(...W2S(c.x, c.y), (c.s.length * RV_D + 4) * z)) continue;
      this.drawC(c, al * appear(c.age), z);
      if (c.k !== 'frag' && c.p.some((/** @type {number[]} */ p) => rvD(p, [mx, my]) < 1.4)) this.hovC = c;
    }
    // пара после деления: буквы сходятся в точку и гаснут
    for (const q of this.melts) { const k = clamp(q.t / RV_MELT, 0, 1), e = k * k * (3 - 2 * k); q.p.forEach((/** @type {number[]} */ p, /** @type {number} */ i) => { const [x, y] = W2S(p[0] + torD(q.at[0] - p[0]) * e, p[1] + torD(q.at[1] - p[1]) * e); this.nt(x, y, q.s[i], .6 * al * (1 - k), false, RV_LYK * (1 - .8 * e)); }); const [x, y] = W2S(q.at[0], q.at[1]); glow(x, y, (.6 + k) * z, RV_FOOD_C, .25 * al * k); }
    if (this.choice && G.started && !G.prev) this.drawChoice(al, z);
  },
  /** цвет нити @param {any} c @returns {RGB} */
  colOf(c) { return c.k === 'me' ? GOLD : c.k === 'kin' ? (this.species[c.sp] || { col: GOLD }).col : c.k === 'pz' ? RV_PZ_C : c.k === 'wild' && c.line >= 0 ? (this.species[c.line] || { col: RV_WILD_C }).col : RV_WILD_C; },
  /** @param {any} c @param {number} a @param {number} z */
  drawC(c, a, z) {
    const P0 = c.p.map((/** @type {number[]} */ p) => W2S(p[0], p[1])), fr = c.k === 'frag', col = this.colOf(c), wild = c.k === 'wild';
    if (!fr) { const [hx, hy] = W2S(...this.mid(c)); glow(hx, hy, (c.s.length * RV_D * .55 + 1) * z, col, (c.k === 'me' ? .16 : wild ? .05 : .11) * a); }
    if (c.bub >= 0) a *= .85;
    for (let i = 1; i < P0.length; i++) {
      const k = LINK[linkK(c.s[i - 1], c.s[i])], w = this.crK(c, i), lc = c.k === 'pz' ? RV_PZ_C : w < 1 ? [255, 150, 90] : k.fx ? [130, 220, 255] : k.hp >= 2.5 ? [200, 215, 255] : [255, 225, 150];
      line(P0[i - 1][0], P0[i - 1][1], P0[i][0], P0[i][1], lc, (wild ? .55 : .85) * a, Math.max(1.2, .14 * k.hp * w * z));
    }
    // гнёзда: пара (слой 2) и копия поверх неё (слой 3); пустые гнёзда строящегося слоя — у твоей нити, с буквой, что встанет
    // (шатание: «C·U» — встанет и та, и другая)
    if (c.cp || (this.open(c) && c.k !== 'pz')) {
      const Ly = this.layer(c), A = Ly === 3 ? c.c3 : c.cp, wob = !!c.pr.fx.wob;
      for (let i = 0; i < c.s.length; i++) {
        const l = c.cp && c.cp[i], [sx, sy] = W2S(...this.slot(c, i, 2, RV_PW));
        if (l) { line(P0[i][0], P0[i][1], sx, sy, [255, 255, 255], .2 * a, 1); this.nt(sx, sy, l, (wild ? .4 : .6) * a, !!c.cpk[i], RV_LYK); if (i && c.cp[i - 1]) { const [px, py] = W2S(...this.slot(c, i - 1, 2, RV_PW)); line(px, py, sx, sy, [220, 240, 235], .3 * a, Math.max(1, .15 * z)); } }
        const l3 = c.c3 && c.c3[i];
        if (l3) { const [tx, ty] = W2S(...this.slot(c, i, 3, RV_PW)); line(sx, sy, tx, ty, [255, 255, 255], .2 * a, 1); this.nt(tx, ty, l3, (wild ? .5 : .8) * a, !!c.c3k[i], RV_LYK); if (i && c.c3[i - 1]) { const [px, py] = W2S(...this.slot(c, i - 1, 3, RV_PW)); line(px, py, tx, ty, [220, 240, 235], .4 * a, Math.max(1, .18 * z)); } }
        if (!(A && A[i]) && c.k === 'me' && !this.full(c) && (!this.warm || this.inPore(c))) {
          const t = this.tmpl(c, i), need = PAIR[t], [gx, gy] = W2S(...this.slot(c, i, Ly, RV_PW)), alt = wob && (t === 'G' || t === 'U') ? '·' + (t === 'G' ? 'U' : 'G') : '';
          ring(gx, gy, O_R * z * RV_NTK * RV_LYK, NT[need], .5 * a, 1.2, [3, 3]); if (z > 14) label(need + alt, gx, gy, Math.max(8, O_R * z * RV_NTK * .75), NT[need], .5 * a, 800);
        }
      }
    }
    c.s.forEach((/** @type {string} */ l, /** @type {number} */ i) => this.nt(P0[i][0], P0[i][1], l, (wild ? .75 : 1) * a, !!c.kr[i], fr ? .9 : 1));
    // развитие: значок над буквой; закреплённое — сплошное кольцо, нет — пунктир
    if (c.md) c.md.forEach((/** @type {any} */ q, /** @type {number} */ i) => { if (!q) return; const E = RV_EL[q.k], r = O_R * z * RV_NTK, x = P0[i][0], y = P0[i][1] - r * 1.05; ball(x, y, Math.max(3.5, r * .4), E[3], .95 * a); ring(P0[i][0], P0[i][1], r * 1.15, E[3], .8 * a, 2, q.fx ? undefined : [3, 3]); if (r > 8) label(E[0], x, y, Math.max(8, r * .46), [20, 25, 35], a, 800); });
    if (c.k === 'wild' && c.line >= 0) for (const [x, y] of P0) ring(x, y, O_R * z * RV_NTK * 1.05, col, .5 * a, 1.5); // кайма отпущенных
    // места под буквы (автор 08.12: «убрать места под буквы, чтобы они не мешались … сузить их, что мы ищем такую-то букву в
    // конец-начало (не забыть про память)»): колец на концах нет ни у кого; у твоей нити — только маленькая буква-призрак у того
    // конца, куда ищем букву (купленное место — у обоих, память — у своего)
    if (c.k === 'me' && this.grows(c)) for (const e of [0, 1]) {
      if (c.s.length < 2 && e) continue; const w = this.wantAt(e)[0]; if (!w) continue;
      const [ex, ey] = W2S(...this.ringAt(c, e)), r = O_R * z * RV_NTK * .5;
      ring(ex, ey, r, NT[w], .6 * a, 1.2, [2, 3]); if (r > 4) label(w, ex, ey, Math.max(8, r * 1.1), NT[w], .75 * a, 800);
    }
    if (c.k === 'me') {
      for (const [x, y] of P0) ring(x, y, O_R * z * RV_NTK * 1.12, GOLD, .35 * a, 1.2); // золотая кайма: это ты, основа
      const [ux, uy] = this.outDir(c, 0), r0 = this.ringAt(c, 0), [tx, ty] = W2S(r0[0] + ux * O_R * RV_NTK * 1.9, r0[1] + uy * O_R * RV_NTK * 1.9), s0 = Math.max(5, .45 * z);
      ctx.globalAlpha = 1; ctx.fillStyle = rgb(GOLD, .85 * a); ctx.beginPath(); ctx.moveTo(tx + ux * s0, ty + uy * s0); ctx.lineTo(tx - ux * s0 * .4 - uy * s0 * .7, ty - uy * s0 * .4 + ux * s0 * .7); ctx.lineTo(tx - ux * s0 * .4 + uy * s0 * .7, ty - uy * s0 * .4 - ux * s0 * .7); ctx.closePath(); ctx.fill(); // шеврон: голова плывёт сюда
    }
    if (c.k === 'pz') { const [x, y] = W2S(...this.mid(c)); glow(x, y, 3 * z, RV_PZ_C, .14 * a); label('паразит', x, y - 2.2 * z, 11, RV_PZ_C, .8 * a, 700); }
    // прочность: полоска над серединой у каждой нити; у свободных букв и осколков — когда задеты или рядом с тобой (автор 08.12)
    const f = clamp(c.hp / (c.pr.hp || 1), 0, 1);
    if (c.k !== 'frag' || f < .999 || (this.me && rvD(this.mid(c), this.me.p[0]) < 8)) {
      const [x, y] = W2S(...this.mid(c)), w = Math.max(O_R * z * 1.6, Math.min(60, c.s.length * RV_D * z * .5)), by = y - (c.s.length > 1 ? 1.6 : 1.15) * z - 6;
      ctx.globalAlpha = 1; ctx.fillStyle = rgb([255, 255, 255], .14 * a); ctx.fillRect(x - w / 2, by, w, 3); ctx.fillStyle = rgb(f < .3 ? [255, 140, 110] : f < .6 ? [255, 215, 120] : [140, 235, 170], .8 * a); ctx.fillRect(x - w / 2, by, w * f, 3);
    }
    if (c.k !== 'frag' && c.s.length >= RV_TPL && c.k !== 'pz') {
      const [x, y] = W2S(...this.mid(c));
      if (this.full(c) && this.warm && !this.inPore(c)) label(`копия отделяется ${Math.min(c.heat, c.pr.mt).toFixed(1)} / ${c.pr.mt.toFixed(1)} с`, x, y + 2 * z + 10, 11, [255, 190, 140], .8 * a, 700);
    }
  },
  /** буква: шар с буквой, кривая — рыжий пунктир @param {number} sx @param {number} sy @param {string} l @param {number} a @param {boolean} [cr] @param {number} [k] */
  nt(sx, sy, l, a, cr = false, k = 1) {
    const r = O_R * cam.z * k * RV_NTK; glow(sx, sy, r * 1.4, NT[l], .14 * a); ball(sx, sy, r * .8, NT[l], cr ? .6 * a : a);
    if (r > 7) label(l, sx, sy, Math.max(9, r * .8), [20, 30, 35], .9 * a, 800);
    if (cr) ring(sx, sy, r * 1.05, [255, 150, 90], .95 * a, 2, [3, 3]);
  },
  /** @param {number} al @param {number} z */
  drawChoice(al, z) {
    const hv = this.hov();
    for (const c of /** @type {any[]} */ (this.choice)) {
      const [x, y] = W2S(c.x, c.y), on = c === hv, a = hv && !on ? .55 * al : al;
      glow(x, y, (on ? 2.2 : 1.7) * z, NT[c.l], (on ? .5 : .3) * a); this.nt(x, y, c.l, a, this.crookStart, 1.4);
      ring(x, y, (on ? 1.5 : 1.3 + .06 * Math.sin(G.T * 4)) * z, GOLD, (on ? 1 : .6) * a, on ? 3 : 2);
      label(c.l + (this.crookStart ? ', кривая' : ''), x, y + 1.9 * z, 16, [255, 255, 255], a, 800);
      const [d1, d2] = RV_NT[c.l].d.split(': '); label(d1, x, y + 1.9 * z + 18, 12, [215, 220, 240], .9 * a, 700); label(d2, x, y + 1.9 * z + 33, 11, [190, 200, 225], .8 * a, 600);
      if (on) labelIn(`${isTouch() ? 'коснись' : 'кликни'}: нить начнётся с ${c.l}`, x, y - 1.9 * z - 12, 15, GOLD, al, 800);
    }
  },
  /** @param {number} al @param {number} z */
  drawFat(al, z) {
    const F = this.fat; if (!F) return;
    for (const b of F.bub) {
      const [x, y] = W2S(b.x, b.y), formed = F.t > RV_FLY;
      if (formed) { glow(x, y, RV_BUB_R * z, RV_FAT_C, (b.shut ? .16 : .08) * al); if (!b.shut) { const g1 = b.g - RV_GAP, g2 = b.g + RV_GAP; arc(x, y, RV_BUB_R * z, g1, g2, [140, 240, 170], .7 * al, 3); const left = Math.max(0, b.T - F.t); label(`сомкнётся через ${Math.ceil(left)} с`, x, y - RV_BUB_R * z - 12, 12, RV_FAT_C, .85 * al, 700); } }
      for (let i = 0; i < RV_DROPS; i++) { const [dx, dy] = W2S(...this.drop(b, i)); ball(dx, dy, Math.max(3, .45 * z), RV_FAT_C, .85 * al); }
    }
  },
  drawPlayer(al) {
    const z = cam.z, m = this.me; ctx.globalAlpha = al;
    if (m) {
      const a = al;
      this.drawC(m, a, z);
      if (this.doneAt === null && !G.prev) this.drawHand(al, z, m);
    } else if (this.choice && G.started && !G.prev && this.clock > 1 && !this.hov() && !Talk.blocked()) tipLine(`${isTouch() ? 'коснись' : 'кликни по'} одной из четырёх букв: с неё начнётся твоя нить`, al);
    if (m && this.doneAt === null && !G.prev) this.drawGuide(al, z);
    for (const fl of this.floats) { const [fx, fy] = W2S(fl.x, fl.y); labelIn(fl.txt, fx, fy - 16 - fl.t * 26, fl.sz, fl.c, clamp(1.8 - fl.t, 0, 1), 700); }
    if (!G.prev) this.drawCaptions();
    if (this.hovC && !this.press) this.drawStats(this.hovC, al);
    ctx.globalAlpha = 1;
  },
  /** рука: кольца концов с подписью, перезарядка, рывок, зажим @param {number} al @param {number} z @param {any} m */
  drawHand(al, z, m) {
    const [hx, hy] = W2S(P.x, P.y), up = -Math.PI / 2;
    glow(hx, hy, 1.6 * z, GOLD, .2 * al);
    if (P.dashT > 0) line(hx, hy, hx - P.vx * .1 * z, hy - P.vy * .1 * z, GOLD, .5 * al, Math.max(3, .8 * z));
    if (this.dcd > 0) arc(hx, hy, 1.3 * z, up, up + TAU * (1 - this.dcd / this.dcd0), [255, 255, 255], .45 * al, 2); // перезарядка рывка
    // сытость: дуга у головы (мало — рыжая)
    arc(hx, hy, 1.75 * z, up, up + TAU, [255, 255, 255], .12 * al, 3); arc(hx, hy, 1.75 * z, up, up + TAU * Math.max(.001, m.fed), m.fed < RV_GROW ? [255, 150, 110] : RV_FOOD_C, .85 * al, 3);
    // подпись у кольца: какой кусок вот-вот коснётся и что выйдет
    if (this.grows(m)) for (const e of [0, 1]) {
      if (m.s.length < 2 && e) continue;
      const r = this.ringAt(m, e); let f = null, bd = 4.5;
      for (const q of this.c) { if (q.dead || q.k !== 'frag') continue; for (const p of q.p) { const d = rvD(p, r); if (d < bd) { bd = d; f = q; } } }
      if (!f) continue;
      const [lab, c] = this.verdict(m, e, f), [sx, sy] = W2S(...r);
      ring(sx, sy, O_R * z * 1.1, c, .9 * al, 2); labelIn(lab, sx, sy - O_R * z - 14, 13, c, .95 * al, 700);
    }
    // зажим на звене: кольцо заполняется (отсечь / разорвать); отпадающая часть тусклее
    const pr = this.press;
    if (pr && pr.t > RV_TAP && pr.k === 'own' && pr.i > 0) {
      const c = pr.c, [x, y] = W2S(...this.pressAt(pr)), u = clamp((pr.t - RV_TAP) / RV_CUT, 0, 1);
      ring(x, y, 1.1 * z, [255, 255, 255], .25 * al, 3); arc(x, y, 1.1 * z, up, up + TAU * Math.max(.001, u), [255, 170, 120], .95 * al, 3);
      labelIn(`держи: отсечь ${c.s[pr.i - 1]}–${c.s[pr.i]}`, x, y - 1.3 * z - 14, 13, [255, 200, 160], al, 700);
      { const keep0 = pr.i >= c.s.length - pr.i; for (let i = keep0 ? pr.i : 0; i < (keep0 ? c.s.length : pr.i); i++) { const [sx, sy] = W2S(...c.p[i]); ring(sx, sy, O_R * z, [255, 150, 120], .6 * al, 1.5, [2, 3]); } }
    }
    // наведение: что сделает клик
    if (!this.press && !this.ch && mouse.has && !mouse.idle && !isTouch()) {
      const [x, y] = S2W(mouse.x, mouse.y), u = this.under(x, y);
      if (u) {
        const t = u.k === 'own' ? (this.chap >= 2 && m.s.length >= RV_TPL && (!this.sp() || this.sp().key !== rvKey(m.s)) ? `кликни: дать начало виду ${m.s.join('')}` : u.i > 0 ? 'зажми звено: отсечь' : '') : u.k === 'kin' ? (this.chap >= 3 || this.fat ? 'кликни: пересесть в эту копию' : '') : '';
        if (t) labelIn(t, mouse.x, mouse.y - 26, 13, GOLD, .95 * al, 700);
      }
    }
    // рывок: пунктир пути и что заденет
    const A = this.aim();
    if (A) {
      const c = A.j ? A.j[1] : [255, 255, 255], S2 = A.pts.map(p => W2S(p[0], p[1]));
      ctx.strokeStyle = rgb(c, .8 * al); ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); S2.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]);
      arc(hx, hy, 1.6 * z, up, up + TAU * Math.max(.001, this.q()), [255, 255, 255], .9 * al, 3);
      if (A.f && A.j) { const [tx, ty] = W2S(...A.f.p[0]); ring(tx, ty, 1.3 * z, c, .9 * al, 2); labelIn(A.j[0], tx, ty - 1.3 * z - 14, 13, c, .95 * al, 700); }
    }
  },
  /** что делать: кольцо на цели и строка подсказки @param {number} al @param {number} z */
  drawGuide(al, z) {
    const m = this.me, near = (/** @type {(f: any) => boolean} */ ok) => { let b = null, bd = 1e9; for (const f of this.c) { if (f.dead || !ok(f) || !inView(f.x, f.y, -1)) continue; const d = rvD(f.p[0], m.p[0]); if (d < bd) { bd = d; b = f; } } return b; };
    if (this.chap >= 3 && this.warm && !this.inPore(m)) { edgeArrows(this.pores.map(q => /** @type {[number, number, string, RGB]} */ ([q.x, q.y, 'пора', [150, 220, 255]])), 1); }
    if (this.fat) { edgeArrows(this.fat.bub.filter(b => !b.shut).map(b => /** @type {[number, number, string, RGB]} */ ([b.x, b.y, 'пузырёк', RV_FAT_C])), 2); edgeArrows(this.c.filter(c => !c.dead && c.k === 'kin' && c.sp === this.spCur && c.bub < 0).map(c => /** @type {[number, number, string, RGB]} */ ([c.x, c.y, '', this.sp().col])), 3, .8); return; }
    edgeArrows([...this.c.filter(c => !c.dead && c.k === 'kin').map(c => /** @type {[number, number, string, RGB]} */ ([c.x, c.y, '', this.colOf(c)])), ...this.c.filter(c => !c.dead && c.k === 'pz').map(c => /** @type {[number, number, string, RGB]} */ ([c.x, c.y, '', RV_PZ_C]))], 4, .8);
    if (Talk.blocked() || this.exRun) return;
    const ring2 = (/** @type {any} */ f) => { const [x, y] = W2S(...f.p[0]); ring(x, y, O_R * z + 8 + 3 * Math.sin(G.T * 5), GOLD, .8 * al, 2); };
    if (this.st.eat === 0 && Tips.ok('rna1:eat')) { let b = null, bd = 1e9; for (const it of this.items) { if (it.dead || it.k !== 'food' || !inView(it.x, it.y, -1)) continue; const d = rvD([it.x, it.y], m.p[0]); if (d < bd) { bd = d; b = it; } } if (b) { const [x, y] = W2S(b.x, b.y); ring(x, y, O_R * z + 6 + 3 * Math.sin(G.T * 5), GOLD, .8 * al, 2); } tipLine('веди нить к пище и коснись её любой буквой', al); return; }
    if (this.mem && Tips.ok('rna1:mem')) { const W = new Set([this.memAt(0)[0], this.memAt(1)[0]].filter(Boolean)), f = Pin.get('rna1:m', f => !f.dead && f.k === 'frag' && f.s.length === 1 && W.has(f.s[0]) && inView(f.x, f.y, -1), () => near(f => f.k === 'frag' && f.s.length === 1 && W.has(f.s[0]))); if (f) ring2(f); tipLine(m.fed < RV_GROW ? 'мало сытости, чтобы вернуть букву: съешь пищу' : `нить помнит ${[...W].join(' и ')}: найди и коснись тем концом, где она светится`, al); return; }
    if (this.st.grow === 0 && !this.want.length && Tips.ok('rna1:buy')) { const b = document.querySelector('#shop button[data-k^="sl:"]'); if (b) pointAt(b); tipLine(this.bal() < this.buyCost() ? `место стоит ${this.buyCost()} ✦: съешь ещё пищи` : 'купи в лавке место под букву: так ты выбираешь следующую', al); return; }
    if (this.st.grow === 0 && this.want.length && Tips.ok('rna1:grow')) { const w = this.want[0], f = Pin.get('rna1:f', f => !f.dead && f.k === 'frag' && f.s.length === 1 && f.s[0] === this.want[0] && inView(f.x, f.y, -1), () => near(f => f.k === 'frag' && f.s.length === 1 && f.s[0] === w)); if (f) ring2(f); tipLine(m.fed < RV_GROW ? 'мало сытости, чтобы пришить букву: съешь пищу' : `найди ${w} или отломи рывком у чужой нити и коснись её головой или хвостом`, al); return; }
    if (this.chap >= 2 && !this.species.length && m.s.length >= RV_TPL && Tips.ok('rna1:found')) { const [x, y] = W2S(...this.mid(m)); ring(x, y, m.s.length * RV_D * z * .55, GOLD, .7 * al, 2, [6, 6]); tipLine(`${isTouch() ? 'коснись' : 'кликни по'} своей нити: её порядок букв станет твоим видом`, al); return; }
    if (this.gate() && !this.st.dup && !this.full(m) && !(this.warm && !this.inPore(m)) && Tips.ok('rna1:pair')) {
      const need = this.needs(m);
      const f = Pin.get('rna1:n', f => !f.dead && f.k === 'frag' && f.s.length === 1 && need.has(f.s[0]) && inView(f.x, f.y, -1), () => near(f => f.k === 'frag' && f.s.length === 1 && need.has(f.s[0])));
      if (f) { ring2(f); tipLine(`проплыви рядом с буквой ${f.s[0]}: она встанет в гнездо ${this.layer(m) === 3 ? 'копии напротив' : 'напротив'} ${PAIR[f.s[0]]}`, al); }
      return;
    }
    if (this.chap >= 2 && this.st.split > 0 && this.species.length === 1 && !(m.cp && m.cp.some(Boolean)) && Tips.ok('rna1:found2')) { tipLine(`${m.s.length >= RV_MAX ? 'зажми звено своей нити и держи, чтобы отсечь кусок' : 'пришей к нити букву или отсеки кусок'}, потом ${isTouch() ? 'коснись' : 'кликни по'} нити: так начнётся новый вид`, al); return; }
    if (this.chap >= 3 && !this.st.pzKill && Tips.ok('rna1:pz')) { const pz = Pin.get('rna1:pz', c => !c.dead && c.k === 'pz' && inView(c.x, c.y, -1), () => near(c => c.k === 'pz')); if (pz) { const [x, y] = W2S(...this.mid(pz)); ghostLong(x, y, al); tipLine('рывок в паразита: зажми, нацель и отпусти, голова разорвёт его', al); return; } }
    if (this.chap >= 3 && !this.st.sw && Tips.ok('rna1:sw')) { const k = near(c => c.k === 'kin' && c.sp === this.spCur); if (k) { const [x, y] = W2S(...this.mid(k)); ring(x, y, k.s.length * RV_D * z * .5, this.sp().col, .6 * al, 2, [5, 5]); tipLine(`${isTouch() ? 'коснись' : 'кликни по'} копии своего вида, чтобы пересесть в неё`, al); } }
  },
  /** строка свойств нити под курсором @param {any} c @param {number} al */
  drawStats(c, al) {
    if (c.dead) return; const [x, y] = W2S(...this.mid(c));
    const who = c.k === 'kin' ? `копия вида ${(this.species[c.sp] || { s: [] }).s.join('')}` : c.k === 'wild' ? (c.line >= 0 ? `обычная, от вида ${(this.species[c.line] || { s: [] }).s.join('')}` : 'обычная') : c.k === 'pz' ? 'паразит' : c.k === 'me' ? 'ты' : '';
    const t1 = `${who} · ${c.s.join('')} · ♥${Math.ceil(c.hp)}${c.pr.arm ? ` ◈${Math.round(c.pr.arm * 100)} %` : ''} ⚡${c.pr.sp.toFixed(1)} ♨${c.pr.mt.toFixed(1)}${c.pr.en ? ' ✺' : ''} · сытость ${Math.round(c.fed * 100)} %`;
    const t2 = Object.entries(c.pr.fx).map(([k, n]) => `${FX[k][0]} ${FX[k][1].toLowerCase()}${n > 1 ? ' ×' + n : ''}`).join(' · ') + (this.myKeys.has(rvKey(c.s)) ? (Object.keys(c.pr.fx).length ? ' · ' : '') + 'семья твоя' : '');
    ctx.font = '700 13px system-ui,sans-serif'; let w = ctx.measureText(t1).width; if (t2) w = Math.max(w, ctx.measureText(t2).width);
    w += 20; const hh = t2 ? 42 : 26, bx = clamp(x, w / 2 + 4, G.W - w / 2 - 4), by = clamp(y - c.s.length * RV_D * cam.z * .3 - 40, hh / 2 + 4, G.H - hh / 2 - 4);
    ctx.globalAlpha = 1; ctx.fillStyle = rgb([14, 12, 26], .88 * al); ctx.beginPath(); ctx.roundRect(bx - w / 2, by - hh / 2, w, hh, 9); ctx.fill();
    label(t1, bx, by - (t2 ? 8 : 0), 13, [225, 235, 245], al, 700); if (t2) label(t2, bx, by + 10, 12, [130, 220, 255], al, 700);
  },
  overlay(al) {
    if (!G.started) return;
    const end = this.doneAt !== null;
    hudClock(al, (end ? '✓ ' : '') + fmtClock(this.doneAt ?? this.clock), end ? [140, 235, 170] : [255, 255, 255], this.bal(), []);
    if (!G.prev) hudTask(al, this.tk, `${G.W < 520 ? '' : 'УРОВЕНЬ 8 · '}ГЛАВА ${Math.max(1, Math.floor(this.chap))} ИЗ ${RV_CHN}`, this.steps(), this.stars, 'Мир РНК');
    const EC = RV_CH[this.exRun ? this.exRun.ch : this.exCh];
    if (EC && EC.k && !G.prev && !Spot.on && !Cine.stop) Exam.draw(this, Exam.hud(this, this.exSpec(EC.k)), EC.n, G.W / 2, G.H / 2, 70, Math.max(G.H * .2, (G.taskY || 150) + 28));
    if (!end && !G.prev && this.me) {
      const y = aboveShop() - 6 - (this.upCh() ? 8 : 0), per = this.coolT() + RV_WARM, ph = this.cyc % per, HR = this.exRun && this.exRun.k === 'hot' ? this.exRun : null;
      let txt = '';
      if (this.fat) { const open = this.fat.bub.filter(b => !b.shut).length; txt = open ? `пузырьков открыто ${open} из ${RV_BUB}` : 'все пузырьки сомкнулись'; }
      else if (HR) txt = `жара: прочность тает · ещё ${Math.ceil(Math.max(0, RV_HOT_T - HR.t))} с`;
      else if (this.chap >= 2) txt = this.warm ? `тепло: готовые копии отделяются · ещё ${Math.ceil(per - ph)} с` : this.frozen() ? 'прохладно · перед вызовом тепло ждёт' : `прохладно: гнёзда держат буквы · ещё ${Math.ceil(this.coolT() - ph)} с`;
      if (txt) label(txt, G.W / 2, y - 4, 14, this.warm ? [255, 180, 130] : this.fat ? RV_FAT_C : [150, 220, 255], .9 * al, 800);
      if (this.chap >= 4 && !this.fat) label(`лужа сохнет: ещё ${fmtClock(Math.max(0, RV_SEL_T - this.selT))}`, G.W / 2, y + 14, 12, [255, 190, 150], .8 * al, 700);
      const m = this.me, pr = m.pr, st = `${this.mem ? `нить помнит ${this.memN()} из ${this.mem.s.length}: ${this.seekTxt()}` : this.want.length ? this.seekTxt() : this.needKid() ? 'место после потомка' : 'места нет'} · ♥ прочность ${Math.ceil(Math.max(0, m.hp))} из ${Math.ceil(pr.hp)} · ◈ броня ${Math.round(pr.arm * 100)} % · ⚡ скорость ${pr.sp.toFixed(1)} · ➤ рывок ×${pr.dr.toFixed(1)} раз в ${pr.dcd.toFixed(1)} с${m.s.length > 1 ? ` · ♨ деление ${pr.mt.toFixed(1)} с` : ''}${pr.en ? ` · ✺ фермент ×${pr.en}` : ''} · сытость ${Math.round(m.fed * 100)} %`;
      label(st, G.W / 2, y - 22, 12, m.fed < RV_GROW ? [255, 190, 150] : [215, 225, 240], .85 * al, 700);
      if (this.chap >= 3) this.drawCensus(al, y - 42);
    }
    hudBanner(this.banner, 'УРОВЕНЬ 8 · та же лужа, тысячи лет спустя', 'Мир РНК', 'твоя нить начинается с одной буквы и растёт, пока сыта', al, 'буква → нить → копии → вид');
    ctx.globalAlpha = 1;
  },
  /** перепись: пять строк и черта порога @param {number} al @param {number} y0 низ плашки */
  drawCensus(al, y0) {
    const L = this.census(!!this.fat && this.fat.bub.some(b => b.shut)).slice(0, RV_TOP + 2); if (!L.length) return;
    const rows = L.map((f, i) => ({ t: `${i + 1}. ${f.s.join('')} ↔ ${f.s.map((/** @type {string} */ l) => PAIR[l]).join('')} · ${f.n}${Object.keys(f.fx).map(k => ' ' + FX[k][0]).join('')}${f.mine ? ' · твоя' : ''}`, c: f.mine ? f.col : RV_WILD_C, fix: i < RV_TOP || f.n >= RV_FIX }));
    const h = 15, top = y0 - rows.length * h - 16;
    label(this.fat && this.fat.bub.some(b => b.shut) ? 'в пузырьках чаще всего' : 'в луже чаще всего', G.W / 2, top, 12, [200, 210, 220], .75 * al, 700);
    rows.forEach((r, i) => { const y = top + 16 + i * h; label(r.t, G.W / 2, y, 12, r.c, (r.fix ? .95 : .5) * al, 700); if (i === RV_TOP - 1 && rows.length > RV_TOP) { ctx.globalAlpha = 1; ctx.fillStyle = rgb([255, 255, 255], .25 * al); ctx.fillRect(G.W / 2 - 90, y + 7, 180, 1); } });
  },
  showCodex() { return false; },
  viewR() { return RV_VIEW; },
  hud() { return { title: '', sub: `лужа на глине · ${this.warm ? 'тепло' : 'прохладно'}`, lines: [], goal: '', laws: [] }; },
};
