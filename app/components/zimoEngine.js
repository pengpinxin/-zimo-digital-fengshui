import {
  BRANCHES,
  ELEMENT_ORDER,
  ELEMENT_COLOR,
  ELEMENT_BG,
  FIVE_COLOR_INFO,
  getGanzhiInfo,
  solarToLunarExact,
  getTenGod,
} from './baziProEngine';
import { buildUpgradedZimoCopy, cleanColorName } from './zimoCopyEngine';

// 四階官方授權方案（與後端 app/api/ecpay/route.js 鎖定價同步）
export const ZIMO_PLANS = [
  { key: 'single', title: '單組深度報告', duration: '綁定本組永久保存', price: 99, badge: '單次解鎖', days: -1 },
  { key: 'month', title: '30 天通行', duration: '30 天不限次起數', price: 299, badge: '密集推演', days: 30 },
  { key: 'year', title: '年度通行', duration: '365 天不限次', price: 999, badge: '推薦・$83/月', days: 365 },
  { key: 'lifetime', title: '終身永久', duration: '永久免續費', price: 1880, badge: '一次買斷', days: 0 },
];

export const ZIMO_CATEGORIES = [
  { key: 'choice', label: '抉擇方向', short: '抉擇', desc: '重大取捨、計畫推進與進退節奏' },
  { key: 'career', label: '事業職涯', short: '事業', desc: '工作轉折、合作評估與資源運用' },
  { key: 'wealth', label: '財運規劃', short: '財運', desc: '收支風險、投資評估與資金步調' },
  { key: 'love', label: '感情關係', short: '感情', desc: '互動結構、溝通距離與關係走向' },
];

// =====================================================================
// 一、正統河圖（相生為體）與洛書（相剋為用）嚴格區分數表
// =====================================================================
export const HETU_GROUPS = [
  { key: 'water', pos: '北（下）', el: '水', sheng: 1, cheng: 6, label: '天一生水，地六成之', nextEl: '木' },
  { key: 'wood', pos: '東（左）', el: '木', sheng: 3, cheng: 8, label: '天三生木，地八成之', nextEl: '火' },
  { key: 'fire', pos: '南（上）', el: '火', sheng: 2, cheng: 7, label: '地二生火，天七成之', nextEl: '土' },
  { key: 'earth', pos: '中（央）', el: '土', sheng: 5, cheng: 10, label: '天五生土，地十成之', nextEl: '金' },
  { key: 'metal', pos: '西（右）', el: '金', sheng: 4, cheng: 9, label: '地四生金，天九成之', nextEl: '水' },
];

// 現代十進位數字對應河圖五行（明確標註 0 在中宮對應「十數之尾」）
export const DIGIT_TO_HETU_EL = {
  1: '水', 6: '水',
  2: '火', 7: '火',
  3: '木', 8: '木',
  4: '金', 9: '金',
  5: '土', 0: '土',
};

// 洛書九宮標準排列（傳統地圖方位：上南下北、左東右西；橫豎斜總和皆為 15）
export const LUOSHU_GRID = [
  { num: 4, row: 0, col: 0, dir: '東南', bagua: '巽', postEl: '木', hetuEl: '金', polarity: '偶（陰）' },
  { num: 9, row: 0, col: 1, dir: '正南', bagua: '離', postEl: '火', hetuEl: '金', polarity: '奇（陽）' },
  { num: 2, row: 0, col: 2, dir: '西南', bagua: '坤', postEl: '土', hetuEl: '火', polarity: '偶（陰）' },
  { num: 3, row: 1, col: 0, dir: '正東', bagua: '震', postEl: '木', hetuEl: '木', polarity: '奇（陽）' },
  { num: 5, row: 1, col: 1, dir: '中宮', bagua: '中', postEl: '土', hetuEl: '土', polarity: '奇（陽）' },
  { num: 7, row: 1, col: 2, dir: '正西', bagua: '兌', postEl: '金', hetuEl: '火', polarity: '奇（陽）' },
  { num: 8, row: 2, col: 0, dir: '東北', bagua: '艮', postEl: '土', hetuEl: '木', polarity: '偶（陰）' },
  { num: 1, row: 2, col: 1, dir: '正北', bagua: '坎', postEl: '水', hetuEl: '水', polarity: '奇（陽）' },
  { num: 6, row: 2, col: 2, dir: '西北', bagua: '乾', postEl: '金', hetuEl: '水', polarity: '偶（陰）' },
];

export const LUOSHU_MAP = Object.fromEntries(LUOSHU_GRID.map(item => [item.num, item]));

// =====================================================================
// 二、先天八卦數與二進制爻碼（[初爻, 二爻, 上爻]，1=陽實線, 0=陰斷線）
// =====================================================================
export const TRIGRAMS = {
  1: { num: 1, name: '乾', nature: '天', symbol: '☰', el: '金', luoshuPos: 6, dir: '西北', lines: [1, 1, 1], quality: '剛健、主導、制度、高標準' },
  2: { num: 2, name: '兌', nature: '澤', symbol: '☱', el: '金', luoshuPos: 7, dir: '正西', lines: [1, 1, 0], quality: '溝通、表達、喜悅、談判' },
  3: { num: 3, name: '離', nature: '火', symbol: '☲', el: '火', luoshuPos: 9, dir: '正南', lines: [1, 0, 1], quality: '明察、文書、顯露、審美' },
  4: { num: 4, name: '震', nature: '雷', symbol: '☳', el: '木', luoshuPos: 3, dir: '正東', lines: [1, 0, 0], quality: '啟動、變動、果敢、推進' },
  5: { num: 5, name: '巽', nature: '風', symbol: '☴', el: '木', luoshuPos: 4, dir: '東南', lines: [0, 1, 1], quality: '滲透、協調、趨勢、情報' },
  6: { num: 6, name: '坎', nature: '水', symbol: '☵', el: '水', luoshuPos: 1, dir: '正北', lines: [0, 1, 0], quality: '深沉、智謀、考驗、流動' },
  7: { num: 7, name: '艮', nature: '山', symbol: '☶', el: '土', luoshuPos: 8, dir: '東北', lines: [0, 0, 1], quality: '止定、沉澱、守界、積累' },
  8: { num: 8, name: '坤', nature: '地', symbol: '☷', el: '土', luoshuPos: 2, dir: '西南', lines: [0, 0, 0], quality: '包容、承載、厚重、執行' },
};

// 二進制索引 (top*4 + mid*2 + bot) → 先天八卦序數 1..8
const BIN_TO_TRIGRAM = {
  7: 1, // 111 乾
  3: 2, // 011(top=0,mid=1,bot=1) 兌
  5: 3, // 101 離
  1: 4, // 001 震
  6: 5, // 110 巽
  2: 6, // 010 坎
  4: 7, // 100 艮
  0: 8, // 000 坤
};

function lines3ToTrigramNum(l0, l1, l2) {
  return BIN_TO_TRIGRAM[l2 * 4 + l1 * 2 + l0];
}

// =====================================================================
// 三、通行本《周易》六十四卦完整資料庫（鍵值：上卦先天數-下卦先天數）
// =====================================================================
export const HEXAGRAMS_64 = {
  // 上卦乾 (1)
  '1-1': { kw: 1, name: '乾為天', short: '乾', motto: '剛健自強', core: '純陽剛健，能量充沛且主導性強，重在持續自律與掌握分寸，忌剛極易折。', keyAction: '建立清晰制度與里程碑，穩步推動核心目標，保留協作彈性。', caution: '留意過度強硬或急於獨斷，以免孤立自身與忽略外部回饋。' },
  '1-2': { kw: 10, name: '天澤履', short: '履', motto: '謹慎行事', core: '剛強在上、柔悅在下，如履虎尾而重禮節秩序，成敗取決於規則與態度。', keyAction: '依循規範與契約逐項確認，保持謙和禮貌，以實力化解壓力。', caution: '切勿心存僥倖或越界試探，微小疏漏易引發不必要的阻力。' },
  '1-3': { kw: 13, name: '天火同人', short: '同人', motto: '和同協力', core: '天火相照，主志同道合與公開透明的結盟，利於匯聚跨領域資源共創成果。', keyAction: '明確共同理念與分工標準，主動連結與自己價值觀相符的夥伴。', caution: '避免只顧小圈子偏私或人云亦云，和而不同才能長久。' },
  '1-4': { kw: 25, name: '天雷無妄', short: '無妄', motto: '守正莫妄', core: '天道運行有常，重視真實本質與正當動機，不宜投機取巧或強求捷徑。', keyAction: '回到問題根本與客觀條件，按正道踏實處理既有課題。', caution: '忌脫離現實的幻想與短線博弈，意外變數宜先留好備案。' },
  '1-5': { kw: 44, name: '天風姤', short: '姤', motto: '防微杜漸', core: '陰柔潛生於下而遇剛強，象徵突如其來的機緣或微小變數正在萌芽。', keyAction: '保持敏銳觀察力，對新出現的人事與合作條件先驗證再承諾。', caution: '警惕初期看似不起眼的細節風險或過度誘人的承諾。' },
  '1-6': { kw: 6, name: '天水訟', short: '訟', motto: '戒爭慎訟', core: '天水違行，立場與認知容易出現分歧，若執意硬碰往往兩敗俱傷。', keyAction: '保留完整書面憑證，善用理性調解或第三方專業意見尋求雙贏。', caution: '不宜在情緒高漲時爭辯輸贏，即便佔理也應見好就收。' },
  '1-7': { kw: 33, name: '天山遁', short: '遁', motto: '適時隱退', core: '山在天下、陰氣漸長，代表形勢暫不利於正面強攻，退守蓄勢才是明智。', keyAction: '適度縮減戰線、保護核心資源，把心力轉回內部修養與布局。', caution: '忌因面子或執念戀戰到底，越早調整停損越能保住主動權。' },
  '1-8': { kw: 12, name: '天地否', short: '否', motto: '閉塞待通', core: '天地氣機不相交，溝通易受阻、外部回饋遲緩，屬蓄力檢視之低谷期。', keyAction: '先穩住內部秩序與現金流，收斂過度擴張，靜待時勢反轉。', caution: '暫緩重大賭注與硬性推進，避免在不合拍的關係中耗盡元氣。' },

  // 上卦兌 (2)
  '2-1': { kw: 43, name: '澤天夬', short: '夬', motto: '決斷去弊', core: '五陽決一陰，積累許久的問題來到必須果斷清理、釐清界線的關鍵點。', keyAction: '整理明確事實後公開、坦蕩地做出決定，徹底解決拖延隱患。', caution: '切勿粗暴失態或私下施壓，決斷後仍須留有善後與緩衝空間。' },
  '2-2': { kw: 58, name: '兌為澤', short: '兌', motto: '和悅互濟', core: '兩澤相連，主愉悅交流、口才表達與互利共振，利於商談、教學與整合。', keyAction: '善用真誠且有溫度的溝通創造共識，讓雙方皆能獲得實質益處。', caution: '忌光說不練、過度迎合或沉溺表面熱鬧而忽略實務根基。' },
  '2-3': { kw: 49, name: '澤火革', short: '革', motto: '順勢變革', core: '澤中有火，水火相息而催生質變，舊模式已難以適應當下，必須革新。', keyAction: '確認痛點與時機成熟度後，分階段執行制度或方向轉換。', caution: '勿為改而改，在信任基礎未穩固前貿然推翻現況易生內亂。' },
  '2-4': { kw: 17, name: '澤雷隨', short: '隨', motto: '隨機應變', core: '雷動於澤中，強調順應客觀時勢與優秀建議，懂得借力而非固守僵化。', keyAction: '放下過度掌控欲，根據現場數據與可信夥伴的回饋彈性微調。', caution: '分辨「審時順勢」與「盲目隨波」，守住核心原則才不迷失。' },
  '2-5': { kw: 28, name: '澤風大過', short: '大過', motto: '承重謹慎', core: '中四陽重、上下陰弱，呈現負荷超標或結構偏重的張力，考驗抗壓與配重。', keyAction: '立刻盤點資源上限與支撐點，適度減壓分流，尋求專業協助。', caution: '避免單打獨鬥硬撐過載，忽略基礎穩固易造成連鎖耗損。' },
  '2-6': { kw: 47, name: '澤水困', short: '困', motto: '處困守志', core: '澤無水則乾涸，資源暫時緊縮、話語權受限，屬考驗定力與真實底蘊的關卡。', keyAction: '以務實行動取代無效辯解，集中有限精力守住最重要的一件事。', caution: '此時言多易失，先靜心熬過資源緊期，避免情緒化決策。' },
  '2-7': { kw: 31, name: '澤山咸', short: '咸', motto: '虛心感通', core: '少男少女相感，主真誠共振、敏銳察覺對方需求，是極佳的交流與合作象。', keyAction: '保持開放不預設立場的心態，透過傾聽建立深層互信。', caution: '防範過度受感性或一時衝動牽引，關係升溫後仍需檢視現實契合。' },
  '2-8': { kw: 45, name: '澤地萃', short: '萃', motto: '匯聚人心', core: '澤水聚於大地，象徵資源、人潮與意念集中，正適合凝聚團隊或推出計畫。', keyAction: '設立清晰核心目標與信任架構，將分散資源整合出最大效益。', caution: '聚集時易伴隨雜音與分配爭議，事先做好風險準備與權責分工。' },

  // 上卦離 (3)
  '3-1': { kw: 14, name: '火天大有', short: '大有', motto: '豐盈謙守', core: '火在天上普照，主實力成熟、資源豐厚且能見度高，具宏大開展格局。', keyAction: '順天應勢、善用資源提攜團隊，以公開正直的作風擴大影響力。', caution: '越處盛位越要謙虛自抑，防範驕滿、浪費或鬆懈紀律。' },
  '3-2': { kw: 38, name: '火澤睽', short: '睽', motto: '求同存異', core: '火向上、澤向下，性質相背而視角各異，容易因資訊落差產生誤解。', keyAction: '小事不妨彈性配合、大事維持核心共識，用具體數據對齊認知。', caution: '不宜強求對方完全認同自己，放大猜疑只會讓裂痕加深。' },
  '3-3': { kw: 30, name: '離為火', short: '離', motto: '明察依附', core: '兩離重明，主洞察力敏銳、重品質美感與條理，但也必須有所依託方能長明。', keyAction: '把想法沉澱為具體文書、作品或穩健流程，確保能量有處安放。', caution: '忌內心急躁、過度發散或情緒起伏，保持節律穩定最關鍵。' },
  '3-4': { kw: 21, name: '火雷噬嗑', short: '噬嗑', motto: '明斷除梗', core: '雷電合擊、口中有物須咬合突破，象徵存在明確阻礙必須依法理處理。', keyAction: '找準癥結點，以公平透明的原則與果斷手腕清除卡關因素。', caution: '處罰與糾正應適可而止，切忌帶入私人怨氣而激化對立。' },
  '3-5': { kw: 50, name: '火風鼎', short: '鼎', motto: '穩立革新', core: '木上有火、三足鼎立，象徵結構穩重、人才淬鍊與制度升級，利於長遠經營。', keyAction: '注重核心團隊與底層根基建設，穩中求新、打造耐久品牌。', caution: '須留意傾聽真實建言，避免結構僵化或配重失衡造成翻覆。' },
  '3-6': { kw: 64, name: '火水未濟', short: '未濟', motto: '蓄勢待成', core: '火上水下各不交融，代表事情仍在推進或收尾未完，尚有調整與升級空間。', keyAction: '仔細分辨條件缺口，補齊最後關鍵拼圖後再正式定案收割。', caution: '切忌在臨門一腳鬆懈或提前慶祝，細節疏失最易功虧一簣。' },
  '3-7': { kw: 56, name: '火山旅', short: '旅', motto: '謙謹行旅', core: '山上有火、動而不留，象徵環境變動、出差遷移或處於陌生場域的過渡期。', keyAction: '輕裝彈性、謹守當地規則與禮節，先觀察情勢再逐步扎根。', caution: '旅途期不宜重資產押注或高調爭鋒，安全與守信永遠擺第一。' },
  '3-8': { kw: 35, name: '火地晉', short: '晉', motto: '循序明進', core: '日出地上、光明漸升，代表能見度提升、易獲賞識或迎來階段性上升機會。', keyAction: '展現專業實力並保持柔和誠懇的態度，按部就班承接更大舞台。', caution: '推進時仍需節奏沉穩，忌因一時順遂而忽略長遠基礎。' },

  // 上卦震 (4)
  '4-1': { kw: 34, name: '雷天大壯', short: '大壯', motto: '壯而守禮', core: '雷行天上、陽氣極盛，力量與企圖心皆高漲，最考驗節制與方向感。', keyAction: '把充沛能量導向具長期價值的正道，先確認邊界再全力施展。', caution: '忌逞強衝撞或硬幹到底，如羊觸藩反而進退失據。' },
  '4-2': { kw: 54, name: '雷澤歸妹', short: '歸妹', motto: '審慎名分', core: '動而悅、情急先於秩序，暗示條件與權責尚未完全匹配便急於結合推進。', keyAction: '先釐清雙方真實期待、名分與長遠條件，建立健全契約與規範。', caution: '防範一時衝動或過度妥協造成後續失衡與委屈。' },
  '4-3': { kw: 55, name: '雷火豐', short: '豐', motto: '盛極防衰', core: '雷電皆至、規模宏大且機會繁盛，但也提醒日中則昃、盛況需要謹慎管理。', keyAction: '趁資源充足時完善制度、儲備餘裕，果斷抓重點而非貪大求全。', caution: '警惕資訊繁雜導致判斷遮蔽，避免盲目擴張帶來資金壓力。' },
  '4-4': { kw: 51, name: '震為雷', short: '震', motto: '居安戒懼', core: '重雷驚動，主突發變化、震撼提醒或心神震盪，旨在喚醒覺察與應變力。', keyAction: '遇事沉住氣、先穩心神再按優先順序拆解處理，化驚為機。', caution: '切勿在驚慌失措時亂做重大決定，穩定秩序比追速度更重要。' },
  '4-5': { kw: 32, name: '雷風恆', short: '恆', motto: '持之以恆', core: '雷風相伴、長久規律，強調方向確立後的耐心深耕與穩定輸出。', keyAction: '建立可長期執行的日常節律與標準流程，以複利積累成果。', caution: '忌朝令夕改、三分鐘熱度，亦不可僵化不理會必要的微調。' },
  '4-6': { kw: 40, name: '雷水解', short: '解', motto: '舒緩解厄', core: '雷雨作而萬物舒解，前期緊繃與阻礙開始出現鬆動，適合化繁為簡、輕裝推進。', keyAction: '趁局面轉鬆盡快處理關鍵結節、修補誤會，並放下過去包袱。', caution: '若無迫切要事則宜寬厚休養，勿無端製造新摩擦。' },
  '4-7': { kw: 62, name: '雷山小過', short: '小過', motto: '過恭過儉', core: '陰多於陽而雷在山上，只適合小步修正、保守細節，不宜大刀闊斧啟動大局。', keyAction: '處事寧可多一分恭謹、開支多一分節儉，先把小事做到極致。', caution: '切勿好高騖遠或逆勢強推大型變革，低調穩妥方能無咎。' },
  '4-8': { kw: 16, name: '雷地豫', short: '豫', motto: '安樂居安', core: '雷出地奮、萬物欣悅，氣氛順遂且有號召力，適合籌畫與凝聚士氣。', keyAction: '在順境中預先排好流程與防線，將好心情轉化為紮實執行力。', caution: '防範過度安逸、鬆散或樂觀低估困難，居安思危才是長久之策。' },

  // 上卦巽 (5)
  '5-1': { kw: 9, name: '風天小畜', short: '小畜', motto: '積小待大', core: '密雲不雨、力量仍在蘊蓄階段，大突破尚未成熟，宜從細微處逐步累積。', keyAction: '專注做好手邊可掌控的小改良，持續修補基礎、靜候時機成熟。', caution: '忌因一時未見大成果而急躁失望，耐心積累是唯一正解。' },
  '5-2': { kw: 61, name: '風澤中孚', short: '中孚', motto: '誠信感格', core: '外剛內虛而風澤相感，主真實信用與由內而外的誠意，能打動難纏局面。', keyAction: '以一致的言行與透明標準兌現承諾，用信任作為最高槓桿。', caution: '切勿玩弄話術或隱瞞關鍵資訊，一旦失信便難以挽回。' },
  '5-3': { kw: 37, name: '風火家人', short: '家人', motto: '正身齊家', core: '風自火出、由內及外，重點不在外部擴張而在內部角色分明與秩序和睦。', keyAction: '先把自己的原則、作息與核心團隊整理妥當，言行有度自能服眾。', caution: '忌對內敷衍卻對外逞強，內部穩定是一切發展的底氣。' },
  '5-4': { kw: 42, name: '風雷益', short: '益', motto: '損上益下', core: '風雷激盪相助，屬於增益成長、正向循環的良性窗口，利於主動投入與合作。', keyAction: '把握時機積極推進具成長性的計畫，適度讓利夥伴能換來更大回報。', caution: '資源湧入時仍須保持檢核機制，防範效率虛胖與盲目樂觀。' },
  '5-5': { kw: 57, name: '巽為風', short: '巽', motto: '柔順滲透', core: '重風相隨，代表反覆溝通、柔性推進與細膩布局，宜以理解代替強壓。', keyAction: '善用數據分析與分層推進，尋求具經驗的顧問或主管支持定調。', caution: '忌優柔寡斷、立場搖擺或拖延拍板，柔中帶剛才能成局。' },
  '5-6': { kw: 59, name: '風水渙', short: '渙', motto: '疏解離散', core: '風行水上、波散冰釋，既主化解僵局鬱結，也提醒團隊或心思容易發散。', keyAction: '先疏通卡住的情緒與利益糾葛，再以清晰核心目標重新凝聚眾人。', caution: '避免方向不明造成精力四散，重要專案務必鎖定唯一指標。' },
  '5-7': { kw: 53, name: '風山漸', short: '漸', motto: '循序漸進', core: '山上有木、歷久而成，強調符合自然規律的階段性成長，最忌拔苗助長。', keyAction: '依順序完成準備、試點、驗證與擴大，每步踩穩才往下一階。', caution: '勿與他人的短期爆發比較，長遠穩健往往後來居上。' },
  '5-8': { kw: 20, name: '風地觀', short: '觀', motto: '審時洞察', core: '風行地上、遍觀萬物，屬於退後一步觀察大勢與檢視自身定位的智慧期。', keyAction: '多做田野調查與客觀複盤，同時端正自身形象供他人信服。', caution: '忌停留在表面熱鬧或草率下結論，看得越深越能減少失誤。' },

  // 上卦坎 (6)
  '6-1': { kw: 5, name: '水天需', short: '需', motto: '待機而動', core: '險在前而內剛健，並非無路可走，而是客觀條件尚差火候，貴在有準備的等待。', keyAction: '一邊維持正常生活節律與實力蓄養，一邊密切監測關鍵啟動訊號。', caution: '忌焦慮硬闖導致陷入被動，等待不等於消極躺平。' },
  '6-2': { kw: 60, name: '水澤節', short: '節', motto: '適度節制', core: '澤上有水、容量有度，主明確的邊界、預算控制與可持續的自我紀律。', keyAction: '為時間、金錢與精力設定清晰上下限，建立讓人舒服的長期規則。', caution: '節制過嚴反而難以持久，恰如其分才能讓制度順利運轉。' },
  '6-3': { kw: 63, name: '水火既濟', short: '既濟', motto: '戒慎守成', core: '水火交融、六爻各得其位，階段目標已近完備，轉入維持與防範變數期。', keyAction: '做好複盤歸檔、風險防護與維護機制，守住既有成果並預防鬆懈。', caution: '盛局初成最易潛伏隱患，切忌因圓滿表象而忽略後續轉折。' },
  '6-4': { kw: 3, name: '水雷屯', short: '屯', motto: '始創艱難', core: '雲雷始交、萬物萌芽未伸，屬從零建立秩序的草創期，雜亂與磨合屬正常現象。', keyAction: '先求立住核心框架、尋找可靠幫手，再一步步理順支線細節。', caution: '切忌心急求快或半途放棄，草創期穩紮穩打比衝量重要。' },
  '6-5': { kw: 48, name: '水風井', short: '井', motto: '養德不窮', core: '木入水出、井養不竭，象徵穩定的專業價值與可持續供應的核心能力。', keyAction: '持續精進核心基本功並完善交付管道，讓累積的價值順利觸達需要的人。', caution: '警惕「井泥不食、工具老化」，及時更新呈現方式才不埋沒實力。' },
  '6-6': { kw: 29, name: '坎為水', short: '坎', motto: '行險守信', core: '重險疊至、壓力與變數密集，最考驗心理韌性、風險控管與核心原則。', keyAction: '守住底線信用、拆解難題逐一通關，確保每一步都有後手安全網。', caution: '忌陷入重複焦慮與冒進投機，像水流順應地勢般保持彈性前進。' },
  '6-7': { kw: 39, name: '水山蹇', short: '蹇', motto: '見險反身', core: '前有水險、後有山阻，當下推進阻力明顯，強行前進容易事倍功半。', keyAction: '先暫停反省自身準備是否不足，並主動尋求有經驗的外援或繞道方案。', caution: '勿埋怨環境或意氣用事，懂得轉彎調整往往是最快路徑。' },
  '6-8': { kw: 8, name: '水地比', short: '比', motto: '親輔和合', core: '水潤大地、萬物親比，利於建立穩固合作與雙向支持的人際網絡。', keyAction: '以誠意與清晰定位選擇值得深交的核心夥伴，盡早對齊權責。', caution: '忌無原則濫交或依賴過深，失去獨立判斷反而容易惹禍。' },

  // 上卦艮 (7)
  '7-1': { kw: 26, name: '山天大畜', short: '大畜', motto: '厚積薄發', core: '山蘊天剛，能量與知識正處於深層蓄積與淬鍊階段，具長遠發展厚勁。', keyAction: '持續吸納跨領域學識與實戰經驗，穩健整理作品與資源待時而出。', caution: '忌急於變現或炫技消耗底蘊，蓄積愈厚則日後格局愈大。' },
  '7-2': { kw: 41, name: '山澤損', short: '損', motto: '損己益人', core: '損下益上、去繁就簡，代表主動減法、割捨次要項目以成全核心目標。', keyAction: '檢視現有投入與情緒耗損，果斷砍掉無效項目並以誠意回饋關鍵合作。', caution: '忌過度計較短期得失，聰明的「損」往往是為了後續更健康的「益」。' },
  '7-3': { kw: 22, name: '山火賁', short: '賁', motto: '返璞歸真', core: '山下有火、光華修飾，利於視覺包裝、美學呈現與品牌氣質塑造。', keyAction: '在紮實內容之上打磨優雅清晰的呈現方式，兼顧質感與真實度。', caution: '切勿本末倒置、徒有華麗包裝卻缺乏核心實力支撐。' },
  '7-4': { kw: 27, name: '山雷頤', short: '頤', motto: '慎言節食', core: '上止下動如頤口，重點在於審視「吸納什麼資訊與資源」以及「說出什麼話語」。', keyAction: '重養生、重輸入品質、重言辭分寸，把自身精力與財務養護妥當。', caution: '避免貪快吞下不消化的計畫或衝動發言，自養充足才有餘力助人。' },
  '7-5': { kw: 18, name: '山風蠱', short: '蠱', motto: '整頓宿弊', core: '山下風阻、久積成弊，指出問題源於長期拖延或積習，正是徹底檢修的時刻。', keyAction: '釐清問題成因後立下新標準，按步驟清理舊帳與積壓流程。', caution: '整頓前先定好善後策略，切忌只掀問題卻無配套方案。' },
  '7-6': { kw: 4, name: '山水蒙', short: '蒙', motto: '啟蒙養正', core: '山下有險而霧氣未散，資訊尚未完全明朗，屬虛心求教與學習校準期。', keyAction: '多請教具實戰成果的專業師長，保持好奇與紀律，先把基礎弄懂。', caution: '忌一知半解便強行決策，或反覆試探卻不認真落實方法。' },
  '7-7': { kw: 52, name: '艮為山', short: '艮', motto: '止於當止', core: '兩山並峙、安靜篤定，強調知止的定力：該動則動、該停即停，守好各自本位。', keyAction: '暫緩過度思慮與無謂行動，專注當下本分、整理思緒與身心節律。', caution: '切勿越位介入不屬於自己的課題，靜心沉澱方見真相。' },
  '7-8': { kw: 23, name: '山地剝', short: '剝', motto: '順勢保元', core: '五陰剝一陽，外境耗損明顯、結構正在剝落更新，重點在於保住碩果與元氣。', keyAction: '全面檢視風險並果斷減碼停損，珍惜仍具生命力的核心資產與夥伴。', caution: '忌逆勢死守舊架構，唯有保住根基才能迎來下一步的復甦。' },

  // 上卦坤 (8)
  '8-1': { kw: 11, name: '地天泰', short: '泰', motto: '交泰通暢', core: '陰陽上下交感，溝通管道順暢、資源容易呼應配合，屬難得的順勢平衡局。', keyAction: '趁氣機通暢推進關鍵合作、建立長期互惠制度，穩步放大價值。', caution: '順遂之中須防鬆懈與失序，及早維護好核心平衡點。' },
  '8-2': { kw: 19, name: '地澤臨', short: '臨', motto: '寬厚臨事', core: '澤上有地、陽氣漸升，代表機會臨近且影響力擴大，宜以溫厚視野引導局面。', keyAction: '主動走近第一線了解實情，以寬容包容的格局帶領與指導他人。', caution: '同時保持中長期的應變危機意識，不因眼前繁榮忽略未來週期。' },
  '8-3': { kw: 36, name: '地火明夷', short: '明夷', motto: '韜光養晦', core: '光明入地、才華暫受壓抑或環境不明朗，宜內斂自保、維持內心清明。', keyAction: '暫時收起鋒芒，低調做好本分與準備，保護核心專業與情緒能量。', caution: '忌在此時正面硬槓或過度暴露計畫，靜待烏雲散去再顯光輝。' },
  '8-4': { kw: 24, name: '地雷復', short: '復', motto: '一陽來復', core: '雷在地中、一陽初生，象徵低谷已過、生機與轉機剛剛萌動，最重悉心養護。', keyAction: '修正過去偏誤、回歸本質初心，給新芽充足的時間與養分成長。', caution: '勿因剛見起色便躁進加碼，循序恢復節奏最為安穩。' },
  '8-5': { kw: 46, name: '地風升', short: '升', motto: '積微高升', core: '木生於地中、向上生長，代表憑藉真材實料與累積口碑穩步晉升擴展。', keyAction: '保持踏實謙遜，持續深化專業並積極爭取具挑戰性的成長機會。', caution: '忌急於求成或投機跳級，紮實的根系能支撐更高遠的枝葉。' },
  '8-6': { kw: 7, name: '地水師', short: '師', motto: '紀律統御', core: '地中有水、眾力齊聚，代表需要嚴謹紀律、明確指令與經驗豐富的主帥引領。', keyAction: '制定清楚目標、獎懲與執行節奏，善用專業制度整合團隊力量。', caution: '最忌多頭馬車與情緒用事，無章法的忙碌只會徒耗資源。' },
  '8-7': { kw: 15, name: '地山謙', short: '謙', motto: '謙卑恆吉', core: '山藏於地中、有實力而不張揚，是《易經》最穩健圓滿的處世結構之一。', keyAction: '以務實平實的態度協調各方，讓出表面虛名、穩握實質信任與結果。', caution: '謙虛不等於退縮軟弱，核心底線與專業判斷仍應溫柔而堅定。' },
  '8-8': { kw: 2, name: '坤為地', short: '坤', motto: '厚德載物', core: '純陰柔順厚重，長於承接、培育、執行與整合資源，忌強出頭而貴在持守。', keyAction: '先建立穩定支持系統與配合度，跟隨清晰方向穩健落實每個環節。', caution: '避免盲目跟隨缺乏原則的領導，亦須留意承載過多他人壓力。' },
};

// 正統爻位結構意義
const YAO_POSITIONS = [
  { pos: 1, name: '初爻', role: '萌芽基層位', maxim: '初難知・潛心蓄基', desc: '位於全卦之始，局勢輪廓尚未完全明朗，關鍵在於打穩根基、試探邊界，不宜過早押下重注。' },
  { pos: 2, name: '二爻', role: '內卦中正位', maxim: '二多譽・務實得中', desc: '居內卦正中，象徵執行力穩定、心態均衡，適合把核心方法做深做實，容易累積內部信任與口碑。' },
  { pos: 3, name: '三爻', role: '內外轉折位', maxim: '三多凶・謹慎防險', desc: '處內卦與外卦交界，變動張力最大，最常遇到權責交換或環境轉換，務必反覆檢核風險與界線。' },
  { pos: 4, name: '四爻', role: '外卦近樞位', maxim: '四多懼・協調守禮', desc: '進入外部互動核心圈，承上啟下、角色敏感，重視溝通分寸與進退禮節，忌越權搶功。' },
  { pos: 5, name: '五爻', role: '外卦中尊位', maxim: '五多功・主導成局', desc: '居全卦核心決策位，資源整合與話語權相對成熟，適合公開定調、推進要事並兼顧各方平衡。' },
  { pos: 6, name: '上爻', role: '階段極點位', maxim: '上易知・盈極思變', desc: '能量推進至階段頂點，須防「物極必反」，重點轉為收尾複盤、保留餘裕並規劃下一週期。' },
];

// 五行相生相剋關係
const EL_CYCLE = ['木', '火', '土', '金', '水'];

function getElementRelation(tiEl, otherEl) {
  const a = EL_CYCLE.indexOf(tiEl);
  const b = EL_CYCLE.indexOf(otherEl);
  const diff = (b - a + 5) % 5;
  if (diff === 4) {
    return {
      key: 'shengTi',
      label: '生體',
      badge: '助力順遂',
      tone: 'good',
      score: 2,
      explain: `對方／外境（${otherEl}）生旺自身主體（${tiEl}），外在資源、人脈或時機偏向正面護持，推進阻力相對較小。`,
    };
  }
  if (diff === 0) {
    return {
      key: 'biHe',
      label: '比和',
      badge: '同氣平衡',
      tone: 'good',
      score: 1,
      explain: `自身主體（${tiEl}）與外境（${otherEl}）同行比和，氣場節奏接近，適合結盟協作、共創穩健局面。`,
    };
  }
  if (diff === 2) {
    return {
      key: 'tiKeYong',
      label: '體剋用',
      badge: '可控偏勞',
      tone: 'caution',
      score: 1,
      explain: `自身主體（${tiEl}）可制化外境（${otherEl}），掌握主動權但須付出時間與心力推進，務實執行可有成果。`,
    };
  }
  if (diff === 1) {
    return {
      key: 'tiShengYong',
      label: '體生用',
      badge: '輸出耗氣',
      tone: 'caution',
      score: -1,
      explain: `自身主體（${tiEl}）生出外境（${otherEl}），呈現付出多、回報慢或精力外洩之象，宜控管投入上限與停損線。`,
    };
  }
  return {
    key: 'keTi',
    label: '剋體',
    badge: '承壓考驗',
    tone: 'warn',
    score: -2,
    explain: `外境（${otherEl}）剋制自身主體（${tiEl}），外界規則、變動或他人期待帶來明顯壓力，宜先守勢並尋找「通關五行」緩衝。`,
  };
}

// 取得通關化解五行（若 A 剋 B，取 A 生之五行作為緩衝橋樑）
function getBridgeElement(fromEl, toEl) {
  const a = EL_CYCLE.indexOf(fromEl);
  const b = EL_CYCLE.indexOf(toEl);
  const diff = (b - a + 5) % 5;
  if (diff === 2) return EL_CYCLE[(a + 1) % 5];
  if (diff === 3) return EL_CYCLE[(b + 1) % 5];
  return EL_CYCLE[(a + 4) % 5];
}

// 依天文月支取得五行旺相休囚死狀態
function getSeasonState(monthBranchIdx, el) {
  let table;
  if ([2, 3].includes(monthBranchIdx)) table = { 木: '旺', 火: '相', 水: '休', 金: '囚', 土: '死' };
  else if ([5, 6].includes(monthBranchIdx)) table = { 火: '旺', 土: '相', 木: '休', 水: '囚', 金: '死' };
  else if ([8, 9].includes(monthBranchIdx)) table = { 金: '旺', 水: '相', 土: '休', 火: '囚', 木: '死' };
  else if ([11, 0].includes(monthBranchIdx)) table = { 水: '旺', 木: '相', 金: '休', 土: '囚', 火: '死' };
  else table = { 土: '旺', 金: '相', 火: '休', 木: '囚', 水: '死' };

  const state = table[el] || '平';
  const weightMap = { 旺: 2, 相: 1, 休: 0, 囚: -1, 死: -2 };
  return { state, weight: weightMap[state] ?? 0 };
}

function buildHexagramInfo(lines6) {
  const lowerNum = lines3ToTrigramNum(lines6[0], lines6[1], lines6[2]);
  const upperNum = lines3ToTrigramNum(lines6[3], lines6[4], lines6[5]);
  const key = `${upperNum}-${lowerNum}`;
  const data = HEXAGRAMS_64[key];
  return {
    key,
    upperNum,
    lowerNum,
    upper: TRIGRAMS[upperNum],
    lower: TRIGRAMS[lowerNum],
    lines: [...lines6],
    ...data,
  };
}

// 時間戳記處理（Taipei UTC+8，格式 YYYYMMDDHH，確保可跨時區與重開分享網址完美重現）
export function getNowTaipeiStamp() {
  const tw = new Date(Date.now() + 8 * 3600000);
  const y = tw.getUTCFullYear();
  const m = String(tw.getUTCMonth() + 1).padStart(2, '0');
  const d = String(tw.getUTCDate()).padStart(2, '0');
  const h = String(tw.getUTCHours()).padStart(2, '0');
  return `${y}${m}${d}${h}`;
}

export function parseTaipeiStamp(tStr) {
  const s = String(tStr || '').replace(/[^0-9]/g, '');
  if (s.length !== 10) return null;
  const year = Number(s.slice(0, 4));
  const month = Number(s.slice(4, 6));
  const day = Number(s.slice(6, 8));
  const hour = Number(s.slice(8, 10));
  if (year < 1901 || year > 2099 || month < 1 || month > 12 || day < 1 || day > 31 || hour < 0 || hour > 23) {
    return null;
  }
  return { stamp: s, year, month, day, hour };
}

// 數位結構統計分析（完全透明的初等數論與河洛對照，不涉及獨門和數密法）
export function analyzeDigitsStructure(digitsStr) {
  const cleanDigits = String(digitsStr || '').replace(/[^0-9]/g, '').slice(0, 24);
  if (!cleanDigits) return null;
  const nums = cleanDigits.split('').map(Number);
  const len = nums.length;
  const sum = nums.reduce((a, b) => a + b, 0);
  const digitalRoot = sum === 0 ? 0 : ((sum - 1) % 9) + 1;

  let oddCount = 0;
  let evenCount = 0;
  let zeroCount = 0;
  let shengCount = 0; // 1..5 河圖生數
  let chengCount = 0; // 6..9, 0(視作10) 河圖成數

  const hetuCounts = { 金: 0, 木: 0, 水: 0, 火: 0, 土: 0 };
  const luoshuCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  const digitFreq = {};

  nums.forEach(n => {
    digitFreq[n] = (digitFreq[n] || 0) + 1;
    if (n % 2 === 1) oddCount += 1;
    else evenCount += 1;
    if (n === 0) {
      zeroCount += 1;
      chengCount += 1;
    } else if (n <= 5) {
      shengCount += 1;
    } else {
      chengCount += 1;
    }
    hetuCounts[DIGIT_TO_HETU_EL[n]] += 1;
    if (n >= 1 && n <= 9) luoshuCounts[n] += 1;
  });

  const missingLuoshu = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(k => luoshuCounts[k] === 0);
  const topDigitEntry = Object.entries(digitFreq).sort((a, b) => b[1] - a[1])[0];
  const uniqueCount = Object.keys(digitFreq).length;

  let patternTag = '均衡分散型';
  if (len >= 3 && uniqueCount === 1) patternTag = '單一聚焦型';
  else if (len >= 3 && nums.join('') === [...nums].reverse().join('')) patternTag = '鏡像對稱型';
  else if (len >= 3 && nums.every((v, i) => i === 0 || v >= nums[i - 1])) patternTag = '遞增推進型';
  else if (len >= 3 && nums.every((v, i) => i === 0 || v <= nums[i - 1])) patternTag = '遞減收斂型';
  else if (Number(topDigitEntry?.[1] || 0) >= Math.ceil(len * 0.5) && len >= 3) patternTag = '高頻集中型';

  // 數字分半（少在前、多在後）
  const splitIdx = len === 1 ? 1 : Math.floor(len / 2);
  const headDigits = nums.slice(0, splitIdx);
  const tailDigits = len === 1 ? nums.slice(0) : nums.slice(splitIdx);
  const headSum = headDigits.reduce((a, b) => a + b, 0);
  const tailSum = tailDigits.reduce((a, b) => a + b, 0);

  return {
    cleanDigits,
    nums,
    len,
    sum,
    digitalRoot,
    oddCount,
    evenCount,
    zeroCount,
    shengCount,
    chengCount,
    hetuCounts,
    luoshuCounts,
    missingLuoshu,
    patternTag,
    topDigit: topDigitEntry ? { digit: Number(topDigitEntry[0]), count: topDigitEntry[1] } : null,
    headDigits,
    tailDigits,
    headSum,
    tailSum,
    oddRatioPct: Math.round((oddCount / len) * 100),
  };
}

// 依據提問類別、起數結構與本互變錯綜卦產出穩重溫潤、方向明確之結構詳解文案
function buildDetailedNarrative({
  digits,
  stamp,
  category,
  ben,
  hu,
  bian,
  cuo,
  zong,
  movingYao,
  tiIsUpper,
  tiEl,
  yongEl,
  relBen,
  relHu,
  relBian,
  tiSeason,
  yongSeason,
  bridgeEl,
  baziNote,
}) {
  const catLabel = ZIMO_CATEGORIES.find(c => c.key === category)?.label || '抉擇方向';

  // 綜合結構評級（由體用關係 + 月令氣機加權得出）
  const rawScore = relBen.score * 2 + relHu.score + relBian.score * 2 + tiSeason.weight;
  let posture = '穩健觀察・分步驗證';
  if (rawScore >= 5) posture = '氣機順遂・把握推進';
  else if (rawScore >= 2) posture = '平穩偏進・按章落實';
  else if (rawScore >= -1) posture = '氣機拉鋸・審時微調';
  else posture = '壓力偏顯・守勢蓄力';

  const bridgeColorRaw = FIVE_COLOR_INFO[bridgeEl]?.name || '';
  const bridgeColorClean = cleanColorName(bridgeColorRaw, bridgeEl);

  const upgraded = buildUpgradedZimoCopy({
    digits: digits.cleanDigits,
    timestamp: stamp,
    category,
    benName: ben.name,
    benMotto: ben.motto,
    huName: hu.name,
    huMotto: hu.motto,
    bianName: bian.name,
    bianMotto: bian.motto,
    cuoName: cuo.name,
    zongName: zong.name,
    movingLine: movingYao,
    benRel: relBen.label,
    huRel: relHu.label,
    bianRel: relBian.label,
    tiElement: tiEl,
    seasonState: tiSeason.state,
    balanceElement: bridgeEl,
    balanceColorName: bridgeColorClean,
  });

  const stages = [
    { stage: '一、本卦（起始現況）', title: `${ben.name}・${ben.motto}`, body: upgraded.benStageText },
    { stage: '二、互卦（暗流轉折）', title: `${hu.name}・${hu.motto}`, body: upgraded.huStageText },
    { stage: '三、變卦（演進趨勢）', title: `${bian.name}・${bian.motto}`, body: upgraded.bianStageText },
  ];

  if (upgraded.digitInsight) {
    stages.push({
      stage: '四、數列結構（河洛數象）',
      title: `起數 ${digits.cleanDigits}・${digits.patternTag}`,
      body: upgraded.digitInsight,
    });
  }

  if (upgraded.cuoText || upgraded.zongText) {
    stages.push({
      stage: '五、錯綜反觀（鏡像換位）',
      title: `錯卦${cuo.name}・綜卦${zong.name}`,
      body: [upgraded.cuoText, upgraded.zongText].filter(Boolean).join(' '),
    });
  }

  const actionPlan = upgraded.actions.map(item => {
    if (item.key === 'element' && (relBen.key === 'keTi' || relBian.key === 'keTi')) {
      const colorDesc = FIVE_COLOR_INFO[bridgeEl]?.desc ? `（${FIVE_COLOR_INFO[bridgeEl].desc}）` : '';
      return `【${item.label}】本局見「剋體」張力，依五行通關邏輯建議適度強化「${bridgeEl}」行正色——${bridgeColorClean}${colorDesc}，以「${bridgeEl}」氣柔化對立、穩住心神。`;
    }
    return `【${item.label}】${item.text}`;
  });

  return {
    catLabel,
    posture,
    rawScore,
    directionTag: upgraded.directionTag,
    directionAdvice: upgraded.directionAdvice,
    warmClosing: upgraded.warmClosing,
    shareTakeaway: upgraded.shareTakeaway,
    tiRoleText: `${tiIsUpper ? '上卦' : '下卦'}為體（代表自己／主觀核心，屬${tiEl}，當令處「${tiSeason.state}」）`,
    yongRoleText: `${tiIsUpper ? '下卦' : '上卦'}為用（代表外境／所問之事，屬${yongEl}，當令處「${yongSeason.state}」）`,
    stages,
    actionPlan,
    digitInsight: upgraded.digitInsight,
    cuoText: upgraded.cuoText,
    zongText: upgraded.zongText,
    cleanBalanceColor: upgraded.cleanBalanceColor,
    movingLineLabel: upgraded.movingLineLabel,
    movingLineText: upgraded.movingLineText,
    baziNote,
    summaryAdvice: upgraded.directionAdvice || upgraded.movingLineText || ben.caution,
  };
}

// 核心主函式：紫墨河洛演數（三維座標完全可重複驗證）
export function calculateZimoReading({ digitsRaw, timeParam, category = 'choice', baziProfile = null }) {
  const digits = analyzeDigitsStructure(digitsRaw);
  if (!digits) return null;

  const parsedTime = parseTaipeiStamp(timeParam) || parseTaipeiStamp(getNowTaipeiStamp());
  const { stamp, year, month, day, hour } = parsedTime;

  // 天文節令干支（立春換年）＋ 精準農曆
  const gz = getGanzhiInfo(year, month, day, hour, 30, false);
  const lunar = solarToLunarExact(year, month, day);

  const yearBranchNum = gz.yearBranchIdx + 1; // 子1..亥12
  const lunarMonthNum = lunar.month;          // 1..12
  const lunarDayNum = lunar.day;              // 1..30
  const hourBranchIdx = Math.floor(((hour + 1) % 24) / 2);
  const hourBranchNum = hourBranchIdx + 1;    // 子1..亥12

  const timeBase = yearBranchNum + lunarMonthNum + lunarDayNum;
  const timeFull = timeBase + hourBranchNum;

  // 梅花易數確定性起卦（餘 0 分別取 8 與 6）
  const upperSumRaw = digits.len === 1
    ? digits.nums[0] + timeBase
    : digits.headSum + timeBase;
  const lowerSumRaw = digits.len === 1
    ? digits.nums[0] + timeFull
    : digits.tailSum + hourBranchNum;
  const movingSumRaw = digits.sum + timeFull;

  const upperMod = upperSumRaw % 8;
  const lowerMod = lowerSumRaw % 8;
  const movingMod = movingSumRaw % 6;

  const upperNum = upperMod === 0 ? 8 : upperMod;
  const lowerNum = lowerMod === 0 ? 8 : lowerMod;
  const movingYao = movingMod === 0 ? 6 : movingMod; // 1=初爻 .. 6=上爻

  const benLines = [...TRIGRAMS[lowerNum].lines, ...TRIGRAMS[upperNum].lines];
  const huLines = [benLines[1], benLines[2], benLines[3], benLines[2], benLines[3], benLines[4]];
  const bianLines = benLines.map((v, i) => (i === movingYao - 1 ? (v === 1 ? 0 : 1) : v));
  const cuoLines = benLines.map(v => (v === 1 ? 0 : 1));
  const zongLines = [...benLines].reverse();

  const ben = buildHexagramInfo(benLines);
  const hu = buildHexagramInfo(huLines);
  const bian = buildHexagramInfo(bianLines);
  const cuo = buildHexagramInfo(cuoLines);
  const zong = buildHexagramInfo(zongLines);

  // 體用判定：動爻在下卦(1~3) → 上卦為體、下卦為用；動爻在上卦(4~6) → 下卦為體、上卦為用
  const tiIsUpper = movingYao <= 3;
  const tiTrigram = tiIsUpper ? ben.upper : ben.lower;
  const yongTrigram = tiIsUpper ? ben.lower : ben.upper;
  const bianYongTrigram = tiIsUpper ? bian.lower : bian.upper;

  const relBen = getElementRelation(tiTrigram.el, yongTrigram.el);
  const relHuUpper = getElementRelation(tiTrigram.el, hu.upper.el);
  const relHuLower = getElementRelation(tiTrigram.el, hu.lower.el);
  const relHu = tiIsUpper ? relHuLower : relHuUpper;
  const relBian = getElementRelation(tiTrigram.el, bianYongTrigram.el);

  const tiSeason = getSeasonState(gz.monthBranchIdx, tiTrigram.el);
  const yongSeason = getSeasonState(gz.monthBranchIdx, yongTrigram.el);
  const bridgeEl = getBridgeElement(
    relBen.key === 'keTi' ? yongTrigram.el : tiTrigram.el,
    relBen.key === 'keTi' ? tiTrigram.el : yongTrigram.el
  );
  const yaoInfo = YAO_POSITIONS[movingYao - 1];

  // 若瀏覽器已有個人八字日主，做私密本命座標連動（絕不放進分享連結）
  let baziNote = '';
  if (baziProfile && typeof baziProfile.dayMasterIdx === 'number' && baziProfile.dayMasterEl) {
    const tiStemProxy = EL_CYCLE.indexOf(tiTrigram.el) * 2;
    const relTG = getTenGod(baziProfile.dayMasterIdx, tiStemProxy);
    baziNote = `已於本機私密連動您的日主「${baziProfile.dayMaster}${baziProfile.dayMasterEl}」：本卦體卦（${tiTrigram.el}）對應本命氣機偏「${relTG}」象。此項個人資訊僅在您的手機顯示，不會寫入分享網址。`;
  }

  // 可完全人工覆核之四則運算稽核表
  const formulaAudit = [
    `天時基準（立春換年）：${gz.yearPillar}年(${BRANCHES[gz.yearBranchIdx]}=${yearBranchNum}) ＋ 農曆${lunar.isLeap ? '閏' : ''}${lunar.month}月(${lunarMonthNum}) ＋ ${lunar.dayLabel}(${lunarDayNum}) ＝ ${timeBase}`,
    `時辰座標：${BRANCHES[hourBranchIdx]}時(${BRANCHES[hourBranchIdx]}=${hourBranchNum})｜年月日時合數 ＝ ${timeFull}`,
    digits.len === 1
      ? `人念單數：輸入 [${digits.cleanDigits}]，總和 ＝ ${digits.sum}，數位歸一 ＝ ${digits.digitalRoot}`
      : `人念分半（少在前・多在後）：前組 [${digits.headDigits.join(',')}] 和=${digits.headSum}，後組 [${digits.tailDigits.join(',')}] 和=${digits.tailSum}（總和=${digits.sum}）`,
    digits.len === 1
      ? `上卦：(${digits.nums[0]} ＋ ${timeBase}) ÷ 8 ＝ ${Math.floor(upperSumRaw / 8)} 餘 ${upperMod} → 先天${upperNum}【${TRIGRAMS[upperNum].name}・${TRIGRAMS[upperNum].nature}】`
      : `上卦：(${digits.headSum} ＋ ${timeBase}) ÷ 8 ＝ ${Math.floor(upperSumRaw / 8)} 餘 ${upperMod} → 先天${upperNum}【${TRIGRAMS[upperNum].name}・${TRIGRAMS[upperNum].nature}】`,
    digits.len === 1
      ? `下卦：(${digits.nums[0]} ＋ ${timeFull}) ÷ 8 ＝ ${Math.floor(lowerSumRaw / 8)} 餘 ${lowerMod} → 先天${lowerNum}【${TRIGRAMS[lowerNum].name}・${TRIGRAMS[lowerNum].nature}】`
      : `下卦：(${digits.tailSum} ＋ ${hourBranchNum}) ÷ 8 ＝ ${Math.floor(lowerSumRaw / 8)} 餘 ${lowerMod} → 先天${lowerNum}【${TRIGRAMS[lowerNum].name}・${TRIGRAMS[lowerNum].nature}】`,
    `動爻：(${digits.sum} ＋ ${timeFull}) ÷ 6 ＝ ${Math.floor(movingSumRaw / 6)} 餘 ${movingMod} → 第 ${movingYao} 爻動（餘 0 作 6／餘 0 作 8）`,
  ];

  const narrative = buildDetailedNarrative({
    digits,
    stamp,
    category,
    ben,
    hu,
    bian,
    cuo,
    zong,
    movingYao,
    tiIsUpper,
    tiEl: tiTrigram.el,
    yongEl: yongTrigram.el,
    relBen,
    relHu,
    relBian,
    tiSeason,
    yongSeason,
    bridgeEl,
    baziNote,
  });

  // 分享綁定 ID（單組報告授權使用）
  const caseId = `${digits.cleanDigits}-${stamp}-${category}`;

  return {
    caseId,
    category,
    digits,
    time: {
      stamp,
      solarText: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:00`,
      lunarText: `${lunar.lunarYear}年 ${lunar.monthLabel}${lunar.dayLabel} ${BRANCHES[hourBranchIdx]}時`,
      yearPillar: gz.yearPillar,
      monthPillar: gz.monthPillar,
      dayPillar: gz.dayPillar,
      monthBranchIdx: gz.monthBranchIdx,
      hourBranch: BRANCHES[hourBranchIdx],
      yearBranchNum,
      lunarMonthNum,
      lunarDayNum,
      hourBranchNum,
      timeBase,
      timeFull,
    },
    movingYao,
    yaoInfo,
    ben,
    hu,
    bian,
    cuo,
    zong,
    tiIsUpper,
    tiTrigram,
    yongTrigram,
    bianYongTrigram,
    tiSeason,
    yongSeason,
    bridgeEl,
    relBen,
    relHu,
    relHuUpper,
    relHuLower,
    relBian,
    formulaAudit,
    narrative,
    elementColors: { ELEMENT_COLOR, ELEMENT_BG, ELEMENT_ORDER, FIVE_COLOR_INFO },
  };
}

// 產出純文字完整數理推演底稿（供複製存檔）
export function formatZimoTextReport(result) {
  if (!result) return '';
  const lines = [
    '【品心美學・紫墨河洛演數深度報告】',
    `類別：${result.narrative.catLabel}｜組號：${result.caseId}`,
    `輸入數字：${result.digits.cleanDigits}（總和 ${result.digits.sum}｜數位歸一 ${result.digits.digitalRoot}｜型態：${result.digits.patternTag}）`,
    `起卦天時：國曆 ${result.time.solarText}（農曆 ${result.time.lunarText}｜${result.time.yearPillar}年 ${result.time.monthPillar}月 ${result.time.dayPillar}日）`,
    '------------------------------------',
    `方向定調：${result.narrative.directionTag || result.narrative.posture}`,
    `本卦：${result.ben.name}（${result.ben.upper.nature}${result.ben.lower.nature}｜${result.ben.motto}）`,
    `互卦：${result.hu.name}（${result.hu.motto}）`,
    `變卦：${result.bian.name}（${result.bian.motto}）｜動爻：第 ${result.movingYao} 爻（${result.yaoInfo.name}）`,
    `錯卦（反面鏡像）：${result.cuo.name}｜綜卦（換位視角）：${result.zong.name}`,
    `體用結構：${result.narrative.tiRoleText}；${result.narrative.yongRoleText}`,
    `關係演進：本卦【${result.relBen.label}】→ 互卦【${result.relHu.label}】→ 變卦【${result.relBian.label}】`,
    '------------------------------------',
    ...result.narrative.stages.map(s => `${s.stage}｜${s.title}\n${s.body}`),
    '------------------------------------',
    '行動與檢核建議：',
    ...result.narrative.actionPlan,
    '',
    '可覆核起卦算式：',
    ...result.formulaAudit.map(x => `・${x}`),
    '',
    '※ 本報告屬古典數理邏輯推演與人文哲學參考（www.pengpinxin.com/zimo）',
  ];
  return lines.join('\n');
}
