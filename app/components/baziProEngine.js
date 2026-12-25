export const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
export const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
export const ZODIACS = ['鼠', '牛', '虎', '兔', '龍', '蛇', '馬', '羊', '猴', '雞', '狗', '豬'];
export const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

export const STEM_ELEMENTS = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'];
export const BRANCH_ELEMENTS = ['水', '土', '木', '木', '土', '火', '火', '土', '金', '金', '土', '水'];
export const ELEMENT_ORDER = ['金', '木', '水', '火', '土'];

export const ELEMENT_COLOR = {
  木: '#2E6F40',
  火: '#B8332A',
  土: '#8C5A2B',
  金: '#B08018',
  水: '#255C8A',
};

export const ELEMENT_BG = {
  木: '#EAF4EC',
  火: '#FBECEB',
  土: '#F6EFE4',
  金: '#FBF5E4',
  水: '#EAF1F8',
};

// 正統地支藏干（本氣、中氣、餘氣）
export const BRANCH_HIDDEN = [
  ['癸'],
  ['己', '癸', '辛'],
  ['甲', '丙', '戊'],
  ['乙'],
  ['戊', '乙', '癸'],
  ['丙', '庚', '戊'],
  ['丁', '己'],
  ['己', '丁', '乙'],
  ['庚', '壬', '戊'],
  ['辛'],
  ['戊', '辛', '丁'],
  ['壬', '甲'],
];

const HIDDEN_WEIGHTS = [
  [1.0],
  [0.6, 0.25, 0.15],
  [0.6, 0.25, 0.15],
  [1.0],
  [0.6, 0.25, 0.15],
  [0.6, 0.25, 0.15],
  [0.7, 0.3],
  [0.6, 0.25, 0.15],
  [0.6, 0.25, 0.15],
  [1.0],
  [0.6, 0.25, 0.15],
  [0.7, 0.3],
];

// 十二長生（陽順陰逆、火土同宮）
const LIFE_STAGES = ['長生', '沐浴', '冠帶', '臨官', '帝旺', '衰', '病', '死', '墓', '絕', '胎', '養'];
const CHANGSHENG_START = [
  { start: 11, dir: 1 },
  { start: 6, dir: -1 },
  { start: 2, dir: 1 },
  { start: 9, dir: -1 },
  { start: 2, dir: 1 },
  { start: 9, dir: -1 },
  { start: 5, dir: 1 },
  { start: 0, dir: -1 },
  { start: 8, dir: 1 },
  { start: 3, dir: -1 },
];

// 六十甲子納音（30對）
const NAYIN_PAIRS = [
  '海中金', '爐中火', '大林木', '路旁土', '劍鋒金',
  '山頭火', '澗下水', '城頭土', '白蠟金', '楊柳木',
  '泉中水', '屋上土', '霹靂火', '松柏木', '長流水',
  '沙中金', '山下火', '平地木', '壁上土', '金箔金',
  '覆燈火', '天河水', '大驛土', '釵釧金', '桑柘木',
  '大溪水', '沙中土', '天上火', '石榴木', '大海水',
];

// 六十甲子每日胎神占方（正統玉匣記通書表）
const TAISHEN_60 = [
  '占門碓 外東南', '碓磨廁 外東南', '廚灶爐 外正南', '倉庫門 外正南', '房床棲 外正南',
  '占門床 外正南', '占碓磨 外正南', '廚灶廁 外西南', '倉庫爐 外西南', '房床門 外西南',
  '占門棲 外西南', '碓磨床 外西南', '廚灶碓 外西南', '倉庫廁 外正西', '房床爐 外正西',
  '占大門 外正西', '碓磨棲 外正西', '廚灶床 外正西', '倉庫碓 外西北', '房床廁 外西北',
  '占門爐 外西北', '碓磨門 外西北', '廚灶棲 外西北', '倉庫床 外西北', '房床碓 外正北',
  '占門廁 外正北', '碓磨爐 外正北', '廚灶門 外正北', '倉庫棲 外正北', '占房床 外正北',
  '占門碓 房內北', '碓磨廁 房內北', '廚灶爐 房內北', '倉庫門 房內北', '房床棲 房內中',
  '占門床 房內中', '占碓磨 房內南', '廚灶廁 房內南', '倉庫爐 房內南', '房床門 房內南',
  '占門棲 房內東', '碓磨床 房內東', '廚灶碓 房內東', '倉庫廁 房內東', '房床爐 房內東',
  '占大門 房內北', '碓磨棲 房內東', '廚灶床 房內東', '倉庫碓 房內中', '房床廁 房內中',
  '占門爐 房內中', '碓磨門 房內中', '廚灶棲 房內中', '倉庫床 房內中', '房床碓 房內東',
  '占門廁 房內東', '碓磨爐 外東北', '廚灶門 外東北', '倉庫棲 外東北', '占房床 外東北',
];

// 二十八星宿（依連續日循環，2026-12-25 = 婁 idx 15）
const MANSIONS_28 = [
  { name: '角', full: '角木蛟', luck: '吉' },
  { name: '亢', full: '亢金龍', luck: '凶' },
  { name: '氐', full: '氐土貉', luck: '凶' },
  { name: '房', full: '房日兔', luck: '吉' },
  { name: '心', full: '心月狐', luck: '凶' },
  { name: '尾', full: '尾火虎', luck: '吉' },
  { name: '箕', full: '箕水豹', luck: '吉' },
  { name: '斗', full: '斗木獬', luck: '吉' },
  { name: '牛', full: '牛金牛', luck: '凶' },
  { name: '女', full: '女土蝠', luck: '凶' },
  { name: '虛', full: '虛日鼠', luck: '凶' },
  { name: '危', full: '危月燕', luck: '凶' },
  { name: '室', full: '室火豬', luck: '吉' },
  { name: '壁', full: '壁水貐', luck: '吉' },
  { name: '奎', full: '奎木狼', luck: '凶' },
  { name: '婁', full: '婁金狗', luck: '吉' },
  { name: '胃', full: '胃土雉', luck: '吉' },
  { name: '昴', full: '昴日雞', luck: '凶' },
  { name: '畢', full: '畢月烏', luck: '吉' },
  { name: '觜', full: '觜火猴', luck: '凶' },
  { name: '參', full: '參水猿', luck: '吉' },
  { name: '井', full: '井木犴', luck: '吉' },
  { name: '鬼', full: '鬼金羊', luck: '凶' },
  { name: '柳', full: '柳土獐', luck: '凶' },
  { name: '星', full: '星日馬', luck: '凶' },
  { name: '張', full: '張月鹿', luck: '吉' },
  { name: '翼', full: '翼火蛇', luck: '凶' },
  { name: '軫', full: '軫水蚓', luck: '吉' },
];

// 紫白九星名稱
const ZIBAI_STARS = ['一白', '二黑', '三碧', '四綠', '五黃', '六白', '七赤', '八白', '九紫'];

// 彭祖百忌
const PENGZU_STEM = [
  '甲不開倉財物耗散', '乙不栽植千株不長', '丙不修灶必見災殃', '丁不剃頭頭必生瘡', '戊不受田田主不祥',
  '己不破券二比並亡', '庚不經絡織機虛張', '辛不合醬主人不嘗', '壬不泱水更難提防', '癸不詞訟理弱敵強',
];
const PENGZU_BRANCH = [
  '子不問卜自惹禍殃', '丑不冠帶主不還鄉', '寅不祭祀神鬼不嘗', '卯不穿井水泉不香', '辰不哭泣必主重喪', '巳不遠行財物伏藏',
  '午不苫蓋屋主更張', '未不服藥毒氣入腸', '申不安床鬼祟入房', '酉不宴客醉坐顛狂', '戌不吃犬作怪上床', '亥不嫁娶不利新郎',
];

// 日干正統方位表（通書正統）
export const DAY_STEM_DIRECTIONS = [
  { wealth: '東北', joy: '東北', noble: '西南', fortune: '東南' },
  { wealth: '東北', joy: '西北', noble: '正北', fortune: '東南' },
  { wealth: '西南', joy: '西南', noble: '西北', fortune: '正東' },
  { wealth: '西南', joy: '正南', noble: '正西', fortune: '正東' },
  { wealth: '正北', joy: '東南', noble: '東北', fortune: '正北' },
  { wealth: '正北', joy: '東北', noble: '西南', fortune: '正南' },
  { wealth: '正東', joy: '西北', noble: '西南', fortune: '西南' },
  { wealth: '正東', joy: '西南', noble: '東北', fortune: '西南' },
  { wealth: '正南', joy: '正南', noble: '正東', fortune: '西北' },
  { wealth: '正南', joy: '東南', noble: '東南', fortune: '正西' },
];

// 十二神（黃道／黑道）
const TWELVE_GODS = [
  { name: '青龍', isYellow: true, note: '黃道大吉，利謀事、求財、出行、見貴' },
  { name: '明堂', isYellow: true, note: '黃道吉時，利簽約、商談、開市、祈福' },
  { name: '天刑', isYellow: false, note: '黑道平慎，宜文書整理、忌爭訟衝突' },
  { name: '朱雀', isYellow: false, note: '黑道防口舌，宜靜心核對、忌貿然爭辯' },
  { name: '金匱', isYellow: true, note: '黃道納財吉時，利交易、訂盟、進修' },
  { name: '天德', isYellow: true, note: '黃道貴人吉時，利逢凶化吉、拜訪長輩' },
  { name: '白虎', isYellow: false, note: '黑道宜保守，忌冒險動土、宜安靜守成' },
  { name: '玉堂', isYellow: true, note: '黃道文昌吉時，利學習、創作、開業' },
  { name: '天牢', isYellow: false, note: '黑道阻滯，宜例行事務、緩簽重大合約' },
  { name: '玄武', isYellow: false, note: '黑道防疏漏，宜檢查財物細節與門戶' },
  { name: '司命', isYellow: true, note: '黃道吉時，利日常決策、祭祀、調養' },
  { name: '勾陳', isYellow: false, note: '黑道牽絆，宜按部就班、忌急躁變動' },
];

export const BRANCH_TIME_RANGES = [
  '23-01', '01-03', '03-05', '05-07', '07-09', '09-11',
  '11-13', '13-15', '15-17', '17-19', '19-21', '21-23',
];

// 台灣常見國定節日與佛道聖誕
const SOLAR_FESTIVALS = {
  '1-1': '元旦開國紀念日',
  '2-28': '和平紀念日',
  '4-4': '兒童節',
  '5-1': '勞動節',
  '8-8': '父親節',
  '9-28': '教師節',
  '10-10': '國慶日',
  '12-25': '行憲紀念日',
};

const LUNAR_FESTIVALS = {
  '1-1': '農曆春節・彌勒菩薩聖誕',
  '1-5': '迎財神',
  '1-9': '玉皇上帝萬壽（天公生）',
  '1-15': '元宵節・上元天官聖誕',
  '2-2': '福德正神聖誕（頭牙）',
  '2-19': '觀世音菩薩聖誕',
  '3-15': '保生大帝／武財神聖誕',
  '3-23': '天上聖母（媽祖）聖誕',
  '4-8': '釋迦牟尼佛聖誕（浴佛節）',
  '5-5': '端午節',
  '6-19': '觀世音菩薩成道日',
  '6-24': '關聖帝君聖誕',
  '7-7': '七夕・魁星爺聖誕',
  '7-15': '中元節・地官大帝聖誕',
  '7-30': '地藏王菩薩聖誕',
  '8-15': '中秋節・月下老人聖誕',
  '9-9': '重陽節・中壇元帥聖誕',
  '9-19': '觀世音菩薩出家日',
  '10-15': '下元水官大帝聖誕',
  '11-17': '阿彌陀佛聖誕',
  '12-8': '臘八節・釋迦牟尼佛成道日',
  '12-16': '尾牙',
  '12-24': '送神日',
};

// 月令司令（淵海子平人元用事天數）
const SILING_TABLE = [
  [{ stem: '壬', days: 10 }, { stem: '癸', days: 20 }],
  [{ stem: '癸', days: 9 }, { stem: '辛', days: 3 }, { stem: '己', days: 18 }],
  [{ stem: '戊', days: 7 }, { stem: '丙', days: 7 }, { stem: '甲', days: 16 }],
  [{ stem: '甲', days: 10 }, { stem: '乙', days: 20 }],
  [{ stem: '乙', days: 9 }, { stem: '癸', days: 3 }, { stem: '戊', days: 18 }],
  [{ stem: '戊', days: 5 }, { stem: '庚', days: 9 }, { stem: '丙', days: 16 }],
  [{ stem: '丙', days: 10 }, { stem: '己', days: 9 }, { stem: '丁', days: 11 }],
  [{ stem: '丁', days: 9 }, { stem: '乙', days: 3 }, { stem: '己', days: 18 }],
  [{ stem: '戊', days: 10 }, { stem: '壬', days: 3 }, { stem: '庚', days: 17 }],
  [{ stem: '庚', days: 10 }, { stem: '辛', days: 20 }],
  [{ stem: '辛', days: 9 }, { stem: '丁', days: 3 }, { stem: '戊', days: 18 }],
  [{ stem: '戊', days: 7 }, { stem: '甲', days: 5 }, { stem: '壬', days: 18 }],
];

export const TEN_GOD_SHORT = {
  比肩: '比', 劫財: '劫', 食神: '食', 傷官: '傷', 偏財: '才',
  正財: '財', 七殺: '殺', 正官: '官', 偏印: '梟', 正印: '印',
};

export const TEN_GOD_DESC = {
  比肩: '代表獨立自主、主見分明與穩健的自我立場。重視平等互助，處事踏實重原則，在同儕與合作中能守住底線；若過旺則宜留心避免固執己見。',
  劫財: '象徵果敢的行動力、開拓魄力與重情重義的擔當。處事明快有感染力、能凝聚夥伴，臨事敢於承擔；需留意節奏拿捏與財務界線，避免衝動決策。',
  食神: '主溫潤才華、審美品味與從容舒展的心境。善於思考、表達細膩且重視生活質感，常能以專業與好人緣細水長流；宜維持自律，避免過度安逸。',
  傷官: '代表敏銳悟性、創新思維與突出的專業表現力。領悟速度快、具藝術或策略天分，不喜流於僵化框架；若能以沉穩修養涵養鋒芒，格局更見高遠。',
  偏財: '主靈活的商業嗅覺、人脈資源與大方灑脫的處事格局。善於把握趨勢與跨界整合，執行明快；理財上宜建立穩健配置，讓機會化為長期累積。',
  正財: '象徵踏實務實、重視信用與穩步累積的財富觀。做事條理分明、講求細節與責任感，適合深耕專業或建立可長可久的事業根基。',
  七殺: '主強大的抗壓魄力、決斷力與開創局面的威望。面對挑戰愈挫愈勇，具領袖氣場與突破僵局的能耐；若得印星化育或食神制衡，最易成大器。',
  正官: '代表端正理智、守法守信與統御協調的能力。處事講求章法與名聲，容易獲得長輩、主管或制度信任；宜保有適度彈性，不必給自己過重包袱。',
  偏印: '主深邃洞察力、獨立研究精神與非典型思維。對數理、美學、哲學或冷門專長領悟極深，觀察入微；平時宜多與人交流，保持心境開朗流通。',
  正印: '象徵溫厚仁慈、重視學識涵養與貴人護持之象。心境較為安穩、具長輩緣與學習耐力，善於沉澱累積；適度加強行動落實，更能成就所願。',
};

// 30+ 專業正統神煞白話解析（含學堂、詞館、天月德、國印、福星、紅鸞天喜等）
export const SHENSHA_DESC = {
  天乙貴人: '八字最尊貴的吉神之一，主逢凶化吉、關鍵時刻常得長輩、專業人士或貴人提攜相助。',
  太極貴人: '主聰慧好學、悟性深遠，對人文哲學、藝術美學或數理學問有天然親和力，處事能善始善終。',
  文昌貴人: '主文思敏捷、舉止溫文、利於學習進修、考試認證、寫作表達與專業知識輸出。',
  學堂: '《三命通會》正統文貴之星（依年命納音長生起算），主聰明好學、學識淵博、具備深厚研究與教化才華。',
  詞館: '正統文星（依年命納音臨官起算），主文采出眾、言辭得體、利於寫作出版、顧問教學與名聲累積。',
  天德貴人: '月令仁德大吉星，主心性慈厚、一生多福蔭護持，遇險阻常能化險為夷、得道多助。',
  月德貴人: '月令三合德星，主處事端正、福澤綿長，與天德並見更添清貴安穩之氣。',
  國印貴人: '主誠實可靠、掌權持印之象，辦事按章法且有公信力，利於管理職、證照專業與獨立掌舵。',
  福星貴人: '主福祿安穩、衣食無虞，心境較能知足常樂，中晚年尤見平順福氣。',
  祿神: '代表福祿根基與自給自足的衣食之氣，主個人立身穩健、憑真本事獲得相應回報。',
  羊刃: '代表剛強果決的意志力與爆發力，臨事不怯；需配合原局喜忌與修養，化剛猛為果敢開創。',
  驛馬: '主變動、遠行、跨區域發展或事業奔走，象徵在移動與拓展視野中迎來新機遇。',
  桃花: '主審美品味、人際魅力與感性氣質，不僅關乎感情，也利於服務業、美學創作與公眾人緣。',
  紅鸞: '主正緣喜慶、人緣和美與情感升溫，遇流年引動常應於戀愛、婚嫁或添喜之象。',
  天喜: '主開朗喜氣、人見人愛與祥和機緣，利於社交推廣、家庭和睦與喜慶之事。',
  紅豔煞: '主情感細膩豐富、浪漫感性且具獨特個人魅力，在感情互動中宜多留一分理性界線。',
  華蓋: '主孤高雅緻的藝術與思辨天賦，喜清靜、重精神世界，在專業研究與創作領域易獨樹一幟。',
  將星: '主統率氣場與組織協調力，在團隊中容易展現主心骨的擔當與管理才能。',
  天醫: '主身心調養機緣與對健康、療癒、中醫養生領域的敏銳直覺，利於照護自身與他人。',
  金輿: '古稱富貴車輿之象，主生活品質提升、人際溫和得助，多享安穩清雅之福。',
  天廚貴人: '主食祿豐足、重視生活品味與飲食美學，亦象徵穩定的福報與人緣。',
  魁罡: '主性格剛直、聰明果敢、原則分明且具領導氣魄，最忌心浮氣躁，守正持恆則易成格局。',
  十惡大敗: '古籍提醒對金錢管理與開支節奏需更有章法，不代表無財，而是重視理財紀律與長遠規劃。',
  陰差陽錯: '主情感表達與雙方期待較易出現時差，提醒在親密關係與家庭溝通上多點耐心與傾聽。',
  童子煞: '主心性清純敏感、重精神契合與自我空間，常具靈秀氣質，宜注重規律作息與情緒安定。',
  勾絞煞: '主事務與人際牽絆較多，提醒合作簽約、借貸與人情往來務必白紙黑字、界線分明。',
  劫煞: '主外在環境節奏緊湊或突發考驗，提醒處事留足餘裕；若為喜用反主機敏果斷。',
  亡神: '主思慮深沉、心思縝密；宜保持心境開闊，避免過度內耗或鑽牛角尖。',
  孤辰: '主內在獨立、重精神自主，習慣自己消化情緒；感情與人際上多主動分享會更融洽。',
  寡宿: '主清靜自守、重視私人空間與界線感，懂得與自己相處；在親密關係中宜多表達柔情。',
  空亡: '代表該柱地支氣機偏虛、帶淡泊通透之象；逢沖逢合則解空，具體吉凶須合參原局喜忌。',
};

export const FIVE_COLOR_INFO = {
  木: { name: '青綠色系（木）', hex: '#2E6F40', desc: '舒展生機、條達思緒' },
  火: { name: '正紅暖橘（火）', hex: '#B8332A', desc: '溫潤提氣、點亮格局' },
  土: { name: '正黃大地（土）', hex: '#A67628', desc: '穩固根基、包容調和' },
  金: { name: '純白鎏金（金）', hex: '#D8C28C', desc: '清明決斷、收斂定神' },
  水: { name: '玄黑深藍（水）', hex: '#255C8A', desc: '沉靜蓄勢、潤澤智慧' },
};

export const SOLAR_TERMS = [
  { name: '小寒', lon: 285, isJie: true },
  { name: '大寒', lon: 300, isJie: false },
  { name: '立春', lon: 315, isJie: true },
  { name: '雨水', lon: 330, isJie: false },
  { name: '驚蟄', lon: 345, isJie: true },
  { name: '春分', lon: 0, isJie: false },
  { name: '清明', lon: 15, isJie: true },
  { name: '穀雨', lon: 30, isJie: false },
  { name: '立夏', lon: 45, isJie: true },
  { name: '小滿', lon: 60, isJie: false },
  { name: '芒種', lon: 75, isJie: true },
  { name: '夏至', lon: 90, isJie: false },
  { name: '小暑', lon: 105, isJie: true },
  { name: '大暑', lon: 120, isJie: false },
  { name: '立秋', lon: 135, isJie: true },
  { name: '處暑', lon: 150, isJie: false },
  { name: '白露', lon: 165, isJie: true },
  { name: '秋分', lon: 180, isJie: false },
  { name: '寒露', lon: 195, isJie: true },
  { name: '霜降', lon: 210, isJie: false },
  { name: '立冬', lon: 225, isJie: true },
  { name: '小雪', lon: 240, isJie: false },
  { name: '大雪', lon: 255, isJie: true },
  { name: '冬至', lon: 270, isJie: false },
];

// 正統十二建除與通書宜忌＋吉神凶神
export const JIAN_CHU_LIST = [
  { name: '建', tag: '萬物初生', yi: '出行、上任、會友、祈福、規劃新局', ji: '動土、開倉、嫁娶、安葬', jiShen: '天德、歲德、生氣', xiongShen: '土府、小時' },
  { name: '除', tag: '除舊布新', yi: '祭祀、沐浴、掃除、整甲、療癒調養', ji: '遠行、嫁娶、開市、安床', jiShen: '月空、母倉、解神', xiongShen: '大耗、五虛' },
  { name: '滿', tag: '豐盈聚氣', yi: '祈福、開市、立券、納財、慶賀、裁衣', ji: '動土、破土、爭訟、詞訟', jiShen: '天喜、天醫、福生', xiongShen: '天賊、災煞' },
  { name: '平', tag: '平穩修飾', yi: '修飾垣牆、日常商務、文書整理、靜心學習', ji: '嫁娶、動土、開倉、求醫', jiShen: '相日、吉期、普護', xiongShen: '月煞、五離' },
  { name: '定', tag: '安定成局', yi: '訂盟、納采、簽約、入學、商談合作、安床', ji: '訴訟、遠行、詞訟、安葬', jiShen: '時德、民日、玉宇', xiongShen: '朱雀、死氣' },
  { name: '執', tag: '守成執行', yi: '捕捉、推進既有計畫、督導落實、盤點帳務', ji: '移徙、入宅、開市、轉職大改', jiShen: '三合、天倉、敬安', xiongShen: '天刑、小耗' },
  { name: '破', tag: '月破宜靜', yi: '破屋、壞垣、斷捨離、檢修除錯、低調自省', ji: '嫁娶、開業、入宅、簽訂重約', jiShen: '月恩、四相', xiongShen: '月破、大耗、往亡' },
  { name: '危', tag: '居安思危', yi: '安床、祈福、靜心規劃、核對重要細節', ji: '登高、行船、高風險投資、動土', jiShen: '守日、天巫、福德', xiongShen: '血忌、遊禍' },
  { name: '成', tag: '功成圓滿', yi: '開市、立券、嫁娶、入宅、納財、重要啟動', ji: '詞訟、爭執、安葬', jiShen: '天德合、三合、臨日', xiongShen: '天牢、重日' },
  { name: '收', tag: '收穫納福', yi: '祭祀、剃頭、整甲、納財、捕捉、結網、學習進修', ji: '安灶、入宅、安葬、嫁娶、進人口', jiShen: '天貴、母倉、益後', xiongShen: '勾絞、刀砧、白虎' },
  { name: '開', tag: '開通順暢', yi: '祭祀、開市、啟程、立券、入宅、發表新作', ji: '安葬、破土、伐木', jiShen: '天願、金堂、驛馬', xiongShen: '五墓、復日' },
  { name: '閉', tag: '藏鋒蓄勢', yi: '築堤、補垣、盤點收尾、閉關思考、休養', ji: '開市、求財、嫁娶、重大啟動', jiShen: '續世、陰德、寶光', xiongShen: '血支、歸忌' },
];

export const SHICHEN_OPTIONS = [
  { label: '早子時（00:00－00:59）', short: '早子時', branchIdx: 0, hour: 0, nextDay: false },
  { label: '丑時（01:00－02:59）', short: '丑時', branchIdx: 1, hour: 2, nextDay: false },
  { label: '寅時（03:00－04:59）', short: '寅時', branchIdx: 2, hour: 4, nextDay: false },
  { label: '卯時（05:00－06:59）', short: '卯時', branchIdx: 3, hour: 6, nextDay: false },
  { label: '辰時（07:00－08:59）', short: '辰時', branchIdx: 4, hour: 8, nextDay: false },
  { label: '巳時（09:00－10:59）', short: '巳時', branchIdx: 5, hour: 10, nextDay: false },
  { label: '午時（11:00－12:59）', short: '午時', branchIdx: 6, hour: 12, nextDay: false },
  { label: '未時（13:00－14:59）', short: '未時', branchIdx: 7, hour: 14, nextDay: false },
  { label: '申時（15:00－16:59）', short: '申時', branchIdx: 8, hour: 16, nextDay: false },
  { label: '酉時（17:00－18:59）', short: '酉時', branchIdx: 9, hour: 18, nextDay: false },
  { label: '戌時（19:00－20:59）', short: '戌時', branchIdx: 10, hour: 20, nextDay: false },
  { label: '亥時（21:00－22:59）', short: '亥時', branchIdx: 11, hour: 22, nextDay: false },
  { label: '晚子時（23:00－23:59，依正統換次日柱）', short: '晚子時', branchIdx: 0, hour: 23, nextDay: true },
];

export const LUNAR_DAYS_CN = [
  '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十',
];
export const LUNAR_MONTHS_CN = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '臘月'];
const CN_MONTH_MAP = {
  正: 1, 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6,
  七: 7, 八: 8, 九: 9, 十: 10, 十一: 11, 冬: 11, 十二: 12, 臘: 12, 腊: 12,
};

// =====================================================================
// 天文太陽視黃經（Jean Meeus 演算法）
// =====================================================================
export function getSunLongitude(jd) {
  const T = (jd - 2451545.0) / 36525.0;
  const L0 = (280.46646 + 36000.76983 * T + 0.0003032 * T * T) % 360;
  const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) % 360;
  const Mrad = (M * Math.PI) / 180;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad) +
    (0.000289 * Math.sin(3 * Mrad));
  const trueLon = L0 + C;
  const omega = 125.04 - 1934.136 * T;
  const apparentLon = trueLon - 0.00569 - 0.00478 * Math.sin((omega * Math.PI) / 180);
  return ((apparentLon % 360) + 360) % 360;
}

export function taipeiToJD(year, month, day, hour = 12, minute = 0) {
  const utcMs = Date.UTC(year, month - 1, day, hour - 8, minute);
  return utcMs / 86400000 + 2440587.5;
}

export function jdToTaipeiDate(jd) {
  const ms = (jd - 2440587.5) * 86400000 + 8 * 3600000;
  const d = new Date(ms);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
  };
}

export function findSolarTermJD(year, targetLon) {
  const degFromXiaoHan = ((targetLon - 285) + 360) % 360;
  const approxMs = Date.UTC(year, 0, 5) + (degFromXiaoHan / 360) * 365.2422 * 86400000;
  let jd = approxMs / 86400000 + 2440587.5;
  for (let i = 0; i < 6; i++) {
    const lon = getSunLongitude(jd);
    const diff = ((targetLon - lon + 540) % 360) - 180;
    jd += (diff * 365.2422) / 360;
  }
  return jd;
}

export function getYearSolarTermsMap(year) {
  const map = {};
  for (const term of SOLAR_TERMS) {
    const jd = findSolarTermJD(year, term.lon);
    const dt = jdToTaipeiDate(jd);
    map[`${dt.year}-${dt.month}-${dt.day}`] = term.name;
  }
  return map;
}

// =====================================================================
// 陰陽曆雙向精準換算（自動偵測閏月與農曆大小月）
// =====================================================================
let cachedChineseEnFmt = null;
const LUNAR_YEAR_CACHE = new Map();

function getRawLunarParts(gy, gm, gd) {
  try {
    if (!cachedChineseEnFmt) {
      cachedChineseEnFmt = new Intl.DateTimeFormat('en-US-u-ca-chinese', {
        month: 'numeric',
        day: 'numeric',
        timeZone: 'Asia/Taipei',
      });
    }
    const d = new Date(Date.UTC(gy, gm - 1, gd, 4, 0, 0));
    const parts = cachedChineseEnFmt.formatToParts(d);
    const rawMonth = parts.find(p => p.type === 'month')?.value || '';
    const rawDay = parts.find(p => p.type === 'day')?.value || '';
    const fullStr = parts.map(p => p.value).join('');

    const isLeapHint = /bis|leap|閏|闰/i.test(rawMonth) || /bis|leap|閏|闰/i.test(fullStr);
    let mNum = parseInt(rawMonth.replace(/[^0-9]/g, ''), 10);
    if (isNaN(mNum)) {
      const cleaned = rawMonth.replace(/[閏闰月\s]/g, '');
      mNum = CN_MONTH_MAP[cleaned] || 1;
    }
    const dNum = parseInt(rawDay.replace(/[^0-9]/g, ''), 10) || 1;
    const lunarYear = (gm <= 2 && mNum >= 11) ? gy - 1 : gy;
    return { lunarYear, month: mNum, day: dNum, isLeapHint };
  } catch (e) {
    return { lunarYear: gy, month: gm, day: gd, isLeapHint: false };
  }
}

export function buildLunarYearData(targetLunarYear) {
  if (LUNAR_YEAR_CACHE.has(targetLunarYear)) {
    return LUNAR_YEAR_CACHE.get(targetLunarYear);
  }
  const months = [];
  const lunarToSolar = {};
  const solarToLunar = {};
  const seenMonthNums = new Set();

  const startMs = Date.UTC(targetLunarYear, 0, 18);
  const endMs = Date.UTC(targetLunarYear + 1, 1, 23);
  let currentMonthObj = null;

  for (let ms = startMs; ms <= endMs; ms += 86400000) {
    const dt = new Date(ms);
    const gy = dt.getUTCFullYear();
    const gm = dt.getUTCMonth() + 1;
    const gd = dt.getUTCDate();
    const info = getRawLunarParts(gy, gm, gd);

    if (info.lunarYear !== targetLunarYear) continue;

    if (!currentMonthObj || info.day === 1) {
      const isLeap = info.isLeapHint || seenMonthNums.has(info.month);
      seenMonthNums.add(info.month);
      const key = `${info.month}-${isLeap ? 1 : 0}`;
      const label = `${isLeap ? '閏' : ''}${LUNAR_MONTHS_CN[info.month - 1] || `${info.month}月`}`;
      currentMonthObj = { key, month: info.month, isLeap, label, days: 0 };
      months.push(currentMonthObj);
    }

    currentMonthObj.days = Math.max(currentMonthObj.days, info.day);
    lunarToSolar[`${currentMonthObj.key}-${info.day}`] = { year: gy, month: gm, day: gd };
    solarToLunar[`${gy}-${gm}-${gd}`] = {
      lunarYear: targetLunarYear,
      monthKey: currentMonthObj.key,
      month: currentMonthObj.month,
      isLeap: currentMonthObj.isLeap,
      monthLabel: currentMonthObj.label,
      day: info.day,
      dayLabel: LUNAR_DAYS_CN[info.day - 1] || `${info.day}日`,
      monthDays: 0,
    };
  }

  // 回填當月大小（大=30天、小=29天）
  const monthDaysMap = {};
  months.forEach(m => { monthDaysMap[m.key] = m.days; });
  Object.values(solarToLunar).forEach(v => {
    v.monthDays = monthDaysMap[v.monthKey] || 30;
  });

  const result = { months, lunarToSolar, solarToLunar };
  LUNAR_YEAR_CACHE.set(targetLunarYear, result);
  return result;
}

export function solarToLunarExact(gy, gm, gd) {
  const rough = getRawLunarParts(gy, gm, gd);
  const yData = buildLunarYearData(rough.lunarYear);
  return yData.solarToLunar[`${gy}-${gm}-${gd}`] || {
    lunarYear: rough.lunarYear,
    monthKey: `${rough.month}-${rough.isLeapHint ? 1 : 0}`,
    month: rough.month,
    isLeap: rough.isLeapHint,
    monthLabel: `${rough.isLeapHint ? '閏' : ''}${LUNAR_MONTHS_CN[rough.month - 1] || `${rough.month}月`}`,
    day: rough.day,
    dayLabel: LUNAR_DAYS_CN[rough.day - 1] || `${rough.day}日`,
    monthDays: 30,
  };
}

export function lunarToSolarExact(lunarYear, monthKey, lunarDay) {
  const yData = buildLunarYearData(lunarYear);
  const exact = yData.lunarToSolar[`${monthKey}-${lunarDay}`];
  if (exact) return exact;
  const mInfo = yData.months.find(m => m.key === monthKey) || yData.months[0];
  if (mInfo) {
    const clampedDay = Math.min(Math.max(1, lunarDay), mInfo.days);
    const fallback = yData.lunarToSolar[`${mInfo.key}-${clampedDay}`];
    if (fallback) return fallback;
  }
  return { year: lunarYear, month: 6, day: 15 };
}

export function getLunarText(year, month, day) {
  const info = solarToLunarExact(year, month, day);
  return {
    lunarYear: info.lunarYear,
    month: info.month,
    day: info.day,
    isLeap: info.isLeap,
    monthSize: info.monthDays >= 30 ? '大' : '小',
    monthStr: info.monthLabel,
    dayStr: info.dayLabel,
    full: `${info.monthLabel}${info.dayLabel}`,
  };
}

// =====================================================================
// 通書級萬年曆引擎（納音、紫白九星、28宿、胎神、沖煞歲數、十二時辰吉凶）
// =====================================================================
export function getCycle60(stemIdx, branchIdx) {
  return ((stemIdx * 6 - branchIdx * 5) % 60 + 60) % 60;
}

export function getNayin(stemIdx, branchIdx) {
  return NAYIN_PAIRS[Math.floor(getCycle60(stemIdx, branchIdx) / 2)];
}

export function getKongWang(stemIdx, branchIdx) {
  const xunStart = (branchIdx - stemIdx + 12) % 12;
  const k1 = (xunStart + 10) % 12;
  const k2 = (xunStart + 11) % 12;
  return { text: BRANCHES[k1] + BRANCHES[k2], branches: [k1, k2] };
}

export function getTenGod(dayMasterIdx, targetStemIdx) {
  const dmEl = Math.floor(dayMasterIdx / 2);
  const tEl = Math.floor(targetStemIdx / 2);
  const elDiff = (tEl - dmEl + 5) % 5;
  const samePolarity = (dayMasterIdx % 2) === (targetStemIdx % 2);
  if (elDiff === 0) return samePolarity ? '比肩' : '劫財';
  if (elDiff === 1) return samePolarity ? '食神' : '傷官';
  if (elDiff === 2) return samePolarity ? '偏財' : '正財';
  if (elDiff === 3) return samePolarity ? '七殺' : '正官';
  return samePolarity ? '偏印' : '正印';
}

export function getLifeStage(stemIdx, branchIdx) {
  const rule = CHANGSHENG_START[stemIdx];
  const offset = rule.dir === 1
    ? (branchIdx - rule.start + 12) % 12
    : (rule.start - branchIdx + 12) % 12;
  return LIFE_STAGES[offset];
}

// 每日紫白九星（協紀辨方書正統：冬至近甲子順飛一白、夏至近甲子逆飛九紫）
function getDailyZibaiStar(year, month, day) {
  const targetDayNum = Math.floor(Date.UTC(year, month - 1, day) / 86400000);
  const baseJiaziNum = Math.floor(Date.UTC(2024, 0, 1) / 86400000); // 2024-01-01 = 甲子

  const nearestJiazi = (jd) => {
    const dt = jdToTaipeiDate(jd);
    const dNum = Math.floor(Date.UTC(dt.year, dt.month - 1, dt.day) / 86400000);
    const mod = ((dNum - baseJiaziNum) % 60 + 60) % 60;
    return mod <= 30 ? dNum - mod : dNum + (60 - mod);
  };

  const markers = [];
  for (let y = year - 1; y <= year + 1; y++) {
    markers.push({ dayNum: nearestJiazi(findSolarTermJD(y, 270)), dir: 1 });  // 冬至陽遁順飛
    markers.push({ dayNum: nearestJiazi(findSolarTermJD(y, 90)), dir: -1 });  // 夏至陰遁逆飛
  }
  markers.sort((a, b) => a.dayNum - b.dayNum);

  let active = markers[0];
  for (const m of markers) {
    if (m.dayNum <= targetDayNum) active = m;
    else break;
  }
  const diff = targetDayNum - active.dayNum;
  const idx = active.dir === 1
    ? (diff % 9 + 9) % 9
    : ((8 - (diff % 9)) + 9) % 9;
  return ZIBAI_STARS[idx];
}

// 每日二十八星宿（基準點 2026-12-25 = 婁 idx 15）
function getDailyMansion(year, month, day) {
  const baseMs = Date.UTC(2026, 11, 25);
  const targetMs = Date.UTC(year, month - 1, day);
  const diff = Math.round((targetMs - baseMs) / 86400000);
  const idx = ((15 + diff) % 28 + 28) % 28;
  return MANSIONS_28[idx];
}

// 下一個節氣預告
function getNextSolarTermInfo(year, month, day) {
  const targetJD = taipeiToJD(year, month, day, 23, 59);
  const list = [];
  for (let y = year; y <= year + 1; y++) {
    for (const t of SOLAR_TERMS) {
      list.push({ name: t.name, jd: findSolarTermJD(y, t.lon) });
    }
  }
  list.sort((a, b) => a.jd - b.jd);
  const next = list.find(t => t.jd > targetJD);
  if (!next) return '';
  const dt = jdToTaipeiDate(next.jd);
  const l = solarToLunarExact(dt.year, dt.month, dt.day);
  return `農${l.monthLabel}${l.dayLabel} ${next.name}`;
}

// 每日十二時辰吉凶表（自動依五鼠遁＋黃黑道＋日破＋五不遇時演算）
export function getDailyTwelveHours(dayStemIdx, dayBranchIdx) {
  const yellowStartMap = [8, 10, 0, 2, 4, 6, 8, 10, 0, 2, 4, 6];
  const yellowStart = yellowStartMap[dayBranchIdx];
  const ziStemStart = (dayStemIdx % 5) * 2;
  const clashBranch = (dayBranchIdx + 6) % 12;

  return BRANCHES.map((branch, bIdx) => {
    const hStemIdx = (ziStemStart + bIdx) % 10;
    const pillar = STEMS[hStemIdx] + branch;
    const god = TWELVE_GODS[(bIdx - yellowStart + 12) % 12];
    const isDayBreak = bIdx === clashBranch;
    const isWuBuYu = ((hStemIdx - dayStemIdx + 10) % 10) === 6; // 七殺剋日（五不遇時）
    const isHourClash = (bIdx + 6) % 12;

    let grade = '中';
    let reason = god.note;
    if (isDayBreak) {
      grade = '凶';
      reason = `日破時（沖日支${BRANCHES[dayBranchIdx]}），重要事項宜避開此一時段`;
    } else if (isWuBuYu) {
      grade = '凶';
      reason = '五不遇時（時干剋日干），謀事易生波折，宜靜守緩行';
    } else if (god.isYellow) {
      grade = '吉';
    } else if (['白虎', '天牢'].includes(god.name)) {
      grade = '凶';
    }

    return {
      branchIdx: bIdx,
      branch,
      pillar,
      range: BRANCH_TIME_RANGES[bIdx],
      godName: god.name,
      isYellow: god.isYellow,
      grade,
      clashZodiac: ZODIACS[isHourClash],
      reason,
    };
  });
}

export function getGanzhiInfo(year, month, day, hour = 12, minute = 0, advanceDayForLateZi = false) {
  const jd = taipeiToJD(year, month, day, hour, minute);
  const liChunJD = findSolarTermJD(year, 315);
  const baziYear = jd < liChunJD ? year - 1 : year;

  const yearStemIdx = ((baziYear - 4) % 10 + 10) % 10;
  const yearBranchIdx = ((baziYear - 4) % 12 + 12) % 12;

  const sunLon = getSunLongitude(jd);
  const shiftedLon = ((sunLon - 315) + 360) % 360;
  const monthOrder = Math.floor(shiftedLon / 30);
  const monthBranchIdx = (monthOrder + 2) % 12;
  const firstMonthStem = ((yearStemIdx % 5) * 2 + 2) % 10;
  const monthStemIdx = (firstMonthStem + monthOrder) % 10;

  const baseMs = Date.UTC(2024, 0, 1);
  let targetDayMs = Date.UTC(year, month - 1, day);
  if (advanceDayForLateZi) targetDayMs += 86400000;
  const diffDays = Math.round((targetDayMs - baseMs) / 86400000);
  const dayCycle = ((diffDays % 60) + 60) % 60;
  const dayStemIdx = dayCycle % 10;
  const dayBranchIdx = dayCycle % 12;

  const jianChuIdx = (dayBranchIdx - monthBranchIdx + 12) % 12;
  const clashBranchIdx = (dayBranchIdx + 6) % 12;
  const clashStemIdx = (dayStemIdx + 4) % 10;
  const clashCycle = getCycle60(clashStemIdx, clashBranchIdx);
  const yearCycle = getCycle60(yearStemIdx, yearBranchIdx);
  const clashAge = ((yearCycle - clashCycle) % 60 + 60) % 60 + 1;

  const shaDirections = ['煞南', '煞東', '煞北', '煞西'];
  const shaDir = shaDirections[dayBranchIdx % 4];
  const dayNayin = NAYIN_PAIRS[Math.floor(dayCycle / 2)];

  return {
    jd,
    baziYear,
    yearStemIdx,
    yearBranchIdx,
    monthStemIdx,
    monthBranchIdx,
    dayStemIdx,
    dayBranchIdx,
    dayCycle,
    yearPillar: STEMS[yearStemIdx] + BRANCHES[yearBranchIdx],
    monthPillar: STEMS[monthStemIdx] + BRANCHES[monthBranchIdx],
    dayPillar: STEMS[dayStemIdx] + BRANCHES[dayBranchIdx],
    dayNayin,
    dayNayinEl: dayNayin.slice(-1),
    jianChu: JIAN_CHU_LIST[jianChuIdx],
    clashZodiac: ZODIACS[clashBranchIdx],
    clashBranch: BRANCHES[clashBranchIdx],
    clashPillar: STEMS[clashStemIdx] + BRANCHES[clashBranchIdx],
    clashAge,
    shaDir,
  };
}

// 完整通書日課資料（對應傳統台灣日曆全部欄位）
export function getTongshuAlmanac(year, month, day, solarTermsMap) {
  const gz = getGanzhiInfo(year, month, day, 12, 0, false);
  const lunar = getLunarText(year, month, day);
  const wd = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const solarTerm = solarTermsMap[`${year}-${month}-${day}`] || '';
  const nextTerm = getNextSolarTermInfo(year, month, day);
  const zibai = getDailyZibaiStar(year, month, day);
  const mansion = getDailyMansion(year, month, day);
  const taishen = TAISHEN_60[gz.dayCycle];
  const dirs = DAY_STEM_DIRECTIONS[gz.dayStemIdx];
  const pengzu = `${PENGZU_STEM[gz.dayStemIdx]}；${PENGZU_BRANCH[gz.dayBranchIdx]}`;
  const twelveHours = getDailyTwelveHours(gz.dayStemIdx, gz.dayBranchIdx);

  const festivals = [];
  if (SOLAR_FESTIVALS[`${month}-${day}`]) festivals.push(SOLAR_FESTIVALS[`${month}-${day}`]);
  if (!lunar.isLeap && LUNAR_FESTIVALS[`${lunar.month}-${lunar.day}`]) {
    festivals.push(LUNAR_FESTIVALS[`${lunar.month}-${lunar.day}`]);
  }

  return {
    ...gz,
    rocYear: year - 1911,
    lunar,
    weekday: WEEKDAYS[wd],
    solarTerm,
    nextTerm,
    zibai,
    mansion,
    taishen,
    dirs,
    pengzu,
    festivals,
    twelveHours,
  };
}

// =====================================================================
// 十二生肖每日運勢
// =====================================================================
export function getZodiacDailyFortune(zodiacIdx, dayStemIdx, dayBranchIdx) {
  const zEl = BRANCH_ELEMENTS[zodiacIdx];
  const dEl = BRANCH_ELEMENTS[dayBranchIdx];
  const sEl = STEM_ELEMENTS[dayStemIdx];
  const cycleOrder = ['木', '火', '土', '金', '水'];
  const zElIdx = cycleOrder.indexOf(zEl);
  const dElIdx = cycleOrder.indexOf(dEl);

  const isSixHarmony = (zodiacIdx + dayBranchIdx) % 12 === 1;
  const isThreeHarmony = zodiacIdx !== dayBranchIdx && (zodiacIdx % 4 === dayBranchIdx % 4);
  const isClash = (zodiacIdx + 6) % 12 === dayBranchIdx;
  const isHarm = (zodiacIdx + dayBranchIdx) % 12 === 7;
  const isSelfPunish = zodiacIdx === dayBranchIdx && [4, 6, 9, 11].includes(zodiacIdx);
  const isPunish =
    isSelfPunish ||
    (zodiacIdx === 0 && dayBranchIdx === 3) ||
    (zodiacIdx === 3 && dayBranchIdx === 0) ||
    ([2, 5, 8].includes(zodiacIdx) && [2, 5, 8].includes(dayBranchIdx) && zodiacIdx !== dayBranchIdx) ||
    ([1, 10, 7].includes(zodiacIdx) && [1, 10, 7].includes(dayBranchIdx) && zodiacIdx !== dayBranchIdx);

  const nourishEl = cycleOrder[(zElIdx + 4) % 5];
  const outputEl = cycleOrder[(zElIdx + 1) % 5];
  const bridgeEl = cycleOrder[(dElIdx + 1) % 5];

  if (isSixHarmony) {
    return {
      relation: '今日六合・貴人相助', stars: '★★★★★', level: '大吉',
      summary: `地支與當日成六合局，又得天干「${sEl}」氣場相映，人緣與溝通極為順暢，適合推動合作、拜訪客戶與重要決策。`,
      tip: '把握主動出擊的窗口，重要事項優先排在吉時處理。',
      luckyEl: nourishEl, colorReason: `以${nourishEl}氣生旺自身氣場，讓六合助力更穩固持久`,
    };
  }
  if (isThreeHarmony) {
    return {
      relation: '今日三合・合力成事', stars: '★★★★★', level: '上吉',
      summary: '與日支形成三合局，團隊默契與外援運同步走強，原本卡關的事務容易出現轉機或得到有力建議。',
      tip: '多聽取專業夥伴意見，適合簽約、企劃定案與人脈交流。',
      luckyEl: dEl, colorReason: `順應三合局之${dEl}氣場，放大今日順勢格局`,
    };
  }
  if (isClash) {
    return {
      relation: '今日正沖・以靜制動', stars: '★★☆☆☆', level: '宜慎',
      summary: '與當日日支相沖，外在節奏變動較快、情緒易受旁人干擾，臨時狀況或計畫微調的機率偏高。',
      tip: '重大簽約、遠行與大筆支出建議改日；凡事放慢半拍、留足緩衝時間即可平安過關。',
      luckyEl: bridgeEl, colorReason: `逢沖宜「通關化解」，以${bridgeEl}正色緩衝相沖氣機`,
    };
  }
  if (isPunish) {
    return {
      relation: isSelfPunish ? '今日自刑・戒急戒慮' : '今日相刑・留意細節', stars: '★★★☆☆', level: '謹慎',
      summary: isSelfPunish
        ? '今日氣機容易反覆思慮、給自己過多壓力，小事若過度鑽牛角尖反而消耗心力。'
        : '今日人際與文書細節較易生摩擦，溝通時語氣宜柔和，避免因誤會而起無謂爭執。',
      tip: '文件合約多核對一遍，下班後透過靜坐、品茶或整理環境安定心神。',
      luckyEl: nourishEl, colorReason: `以溫潤${nourishEl}色系滋養心氣，平撫相刑的緊繃磁場`,
    };
  }
  if (isHarm) {
    return {
      relation: '今日相害・防範誤會', stars: '★★★☆☆', level: '平慎',
      summary: '今日容易因立場不同或訊息傳達落差而感到委屈，切忌在情緒上頭時倉促表態。',
      tip: '重要交辦事項盡量留文字紀錄，保持界線感與平常心。',
      luckyEl: nourishEl, colorReason: `取${nourishEl}正色穩固自身氣場，減少外界雜訊干擾`,
    };
  }
  if (zodiacIdx === dayBranchIdx) {
    return {
      relation: '今日值日・專注本位', stars: '★★★★☆', level: '平吉',
      summary: '氣場與當日同頻，主觀意識與行動力清晰，適合獨立完成核心任務或整理長遠目標。',
      tip: '避免固執己見，適度傾聽他人觀點會讓成果更圓滿。',
      luckyEl: outputEl, colorReason: `以${outputEl}色系引導能量流通，化專注為具體成果`,
    };
  }

  const diff = (dElIdx - zElIdx + 5) % 5;
  if (diff === 4) {
    return {
      relation: '日氣相生・溫潤順遂', stars: '★★★★☆', level: '吉順',
      summary: `當日「${dEl}」氣生旺本命「${zEl}」氣，身心狀態穩定舒展，適合學習進修、創作發想與規劃未來。`,
      tip: '把精力放在最具價值的兩件事上，效率自然事半功倍。',
      luckyEl: dEl, colorReason: `延續當日生旺之${dEl}正色，順勢接引正向氣場`,
    };
  }
  if (diff === 2) {
    return {
      relation: '財氣臨門・務實進取', stars: '★★★★☆', level: '吉旺',
      summary: `本命「${zEl}」氣制化當日「${dEl}」氣，掌握主動權與執行力佳，利於業績推進、報價商談與財務盤點。`,
      tip: '腳踏實地把細節收尾，今日付出容易轉化為實質回報。',
      luckyEl: outputEl, colorReason: `以${outputEl}正色為橋樑，讓精力順暢化為財氣與收穫`,
    };
  }
  if (diff === 1) {
    return {
      relation: '秀氣外發・展現才華', stars: '★★★★☆', level: '平吉',
      summary: '氣場向外舒展流暢，表達力與靈感活躍，適合公開分享、撰寫內容、美化作品或社交聯誼。',
      tip: '留意體力分配與作息，避免過度操勞。',
      luckyEl: nourishEl, colorReason: `適量補益${nourishEl}正色，展現才華同時守住元氣`,
    };
  }
  if (diff === 3) {
    return {
      relation: '承壓歷練・自律生威', stars: '★★★☆☆', level: '中平',
      summary: `當日「${dEl}」氣帶來一定責任與考驗，雖然節奏稍緊湊，但按部就班處理反而能贏得上司或客戶信任。`,
      tip: '先處理最棘手的任務，完成後記得適度放鬆肩頸與心神。',
      luckyEl: nourishEl, colorReason: `以${nourishEl}正色化壓為助，轉化考驗為成長契機`,
    };
  }
  return {
    relation: '氣機平和・穩步前行', stars: '★★★★☆', level: '平穩',
    summary: '今日磁場清平有序，沒有劇烈起伏，最適合按既定步調累積實力、維護日常秩序與健康作息。',
    tip: '穩中求進即是福，維持清爽空間與愉悅心情。',
    luckyEl: sEl, colorReason: `呼應今日天干${sEl}正色，讓日常節奏和諧順暢`,
  };
}

// =====================================================================
// 專業八字細盤引擎（含三垣、30+神煞、刑沖會合動態盤點、十二流月、小運）
// =====================================================================
function getSeasonStates(monthBranchIdx) {
  if ([2, 3].includes(monthBranchIdx)) return [
    { el: '木', state: '旺' }, { el: '火', state: '相' }, { el: '水', state: '休' }, { el: '金', state: '囚' }, { el: '土', state: '死' },
  ];
  if ([5, 6].includes(monthBranchIdx)) return [
    { el: '火', state: '旺' }, { el: '土', state: '相' }, { el: '木', state: '休' }, { el: '水', state: '囚' }, { el: '金', state: '死' },
  ];
  if ([8, 9].includes(monthBranchIdx)) return [
    { el: '金', state: '旺' }, { el: '水', state: '相' }, { el: '土', state: '休' }, { el: '火', state: '囚' }, { el: '木', state: '死' },
  ];
  if ([11, 0].includes(monthBranchIdx)) return [
    { el: '水', state: '旺' }, { el: '木', state: '相' }, { el: '金', state: '休' }, { el: '土', state: '囚' }, { el: '火', state: '死' },
  ];
  return [
    { el: '土', state: '旺' }, { el: '金', state: '相' }, { el: '火', state: '休' }, { el: '木', state: '囚' }, { el: '水', state: '死' },
  ];
}

// 30+ 正統神煞計算引擎（含學堂、詞館、天德、月德、國印、福星、紅鸞、天喜、紅豔、陰差陽錯、童子、勾絞）
function computeFullShensha(pillars) {
  const yS = pillars[0].stemIdx;
  const yB = pillars[0].branchIdx;
  const mB = pillars[1].branchIdx;
  const dS = pillars[2].stemIdx;
  const dB = pillars[2].branchIdx;
  const dayKW = getKongWang(dS, dB).branches;
  const yearNayinEl = getNayin(yS, yB).slice(-1);

  const tianYiMap = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [2, 6], [3, 5], [3, 5]];
  const taiJiMap = [[0, 6], [0, 6], [3, 9], [3, 9], [4, 10, 1, 7], [4, 10, 1, 7], [2, 11], [2, 11], [5, 8], [5, 8]];
  const wenChangMap = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
  const luShenMap = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
  const yangRenMap = [3, 2, 6, 5, 6, 5, 9, 8, 0, 11];
  const jinYuMap = [4, 5, 7, 8, 7, 8, 10, 11, 1, 2];
  const tianChuMap = [5, 6, 5, 6, 8, 9, 11, 0, 2, 3];
  const guoYinMap = [10, 11, 1, 2, 1, 2, 4, 5, 7, 8];
  const fuXingMap = [[2, 0], [3, 1], [2, 0], [11], [8], [7], [6], [5], [4], [3, 1]];
  const hongYanMap = [6, 6, 2, 7, 4, 4, 10, 9, 0, 8];

  // 學堂（年命納音長生位）＆詞館（年命納音臨官位）
  const xueTangMap = { 金: 5, 木: 11, 水: 8, 土: 8, 火: 2 };
  const ciGuanMap = { 金: 8, 木: 2, 水: 11, 土: 11, 火: 5 };

  // 天德貴人（依月支查天干或地支）
  const tianDeTable = [
    { type: 'b', val: 5 },  // 子->巳
    { type: 's', val: 6 },  // 丑->庚
    { type: 's', val: 3 },  // 寅->丁
    { type: 'b', val: 8 },  // 卯->申
    { type: 's', val: 8 },  // 辰->壬
    { type: 's', val: 7 },  // 巳->辛
    { type: 'b', val: 11 }, // 午->亥
    { type: 's', val: 0 },  // 未->甲
    { type: 's', val: 9 },  // 申->癸
    { type: 'b', val: 2 },  // 酉->寅
    { type: 's', val: 2 },  // 戌->丙
    { type: 's', val: 1 },  // 亥->乙
  ];
  const yueDeStem = [8, 6, 2, 0, 8, 6, 2, 0, 8, 6, 2, 0][mB]; // 申子辰壬、巳酉丑庚、寅午戌丙、亥卯未甲

  const sanHeGroup = (b) => {
    if ([8, 0, 4].includes(b)) return 'water';
    if ([2, 6, 10].includes(b)) return 'fire';
    if ([5, 9, 1].includes(b)) return 'metal';
    return 'wood';
  };
  const yiMaTarget = { water: 2, fire: 8, metal: 11, wood: 5 };
  const taoHuaTarget = { water: 9, fire: 3, metal: 6, wood: 0 };
  const huaGaiTarget = { water: 4, fire: 10, metal: 1, wood: 7 };
  const jiangXingTarget = { water: 0, fire: 6, metal: 9, wood: 3 };
  const jieShaTarget = { water: 5, fire: 11, metal: 2, wood: 8 };
  const wangShenTarget = { water: 11, fire: 5, metal: 8, wood: 2 };

  const guChenTarget = (b) => ([11, 0, 1].includes(b) ? 2 : [2, 3, 4].includes(b) ? 5 : [5, 6, 7].includes(b) ? 8 : 11);
  const guaSuTarget = (b) => ([11, 0, 1].includes(b) ? 10 : [2, 3, 4].includes(b) ? 1 : [5, 6, 7].includes(b) ? 4 : 7);

  const hongLuanB = ((3 - yB) % 12 + 12) % 12;
  const tianXiB = (hongLuanB + 6) % 12;
  const gouJiaoSet = new Set([(yB + 3) % 12, (yB + 9) % 12]);

  // 童子煞（春秋寅子、冬夏卯未辰；金木午卯、水火酉戌、土辰巳）
  const tongZiSet = new Set();
  if ([2, 3, 4, 8, 9, 10].includes(mB)) { tongZiSet.add(2); tongZiSet.add(0); }
  else { tongZiSet.add(3); tongZiSet.add(7); tongZiSet.add(4); }
  if (['金', '木'].includes(yearNayinEl)) { tongZiSet.add(6); tongZiSet.add(3); }
  else if (['水', '火'].includes(yearNayinEl)) { tongZiSet.add(9); tongZiSet.add(10); }
  else { tongZiSet.add(4); tongZiSet.add(5); }

  const tianYiSet = new Set([...tianYiMap[yS], ...tianYiMap[dS]]);
  const taiJiSet = new Set([...taiJiMap[yS], ...taiJiMap[dS]]);
  const wenChangSet = new Set([wenChangMap[yS], wenChangMap[dS]]);
  const jinYuSet = new Set([jinYuMap[yS], jinYuMap[dS]]);
  const tianChuSet = new Set([tianChuMap[yS], tianChuMap[dS]]);
  const guoYinSet = new Set([guoYinMap[yS], guoYinMap[dS]]);
  const fuXingSet = new Set([...fuXingMap[yS], ...fuXingMap[dS]]);
  const yGrp = sanHeGroup(yB);
  const dGrp = sanHeGroup(dB);
  const tianYiDoc = (mB + 11) % 12;
  const tdRule = tianDeTable[mB];

  const KUI_GANG = new Set(['庚辰', '庚戌', '壬辰', '戊戌']);
  const SHI_E = new Set(['甲辰', '乙巳', '丙申', '丁亥', '戊戌', '己丑', '庚辰', '辛巳', '壬申', '癸亥']);
  const YIN_YANG_CUO = new Set(['丙子', '丁丑', '戊寅', '辛卯', '壬辰', '癸巳', '丙午', '丁未', '戊申', '辛酉', '壬戌', '癸亥']);

  return pillars.map((p, idx) => {
    const s = p.stemIdx;
    const b = p.branchIdx;
    const list = [];
    const add = (name) => { if (!list.includes(name)) list.push(name); };

    if (tianYiSet.has(b)) add('天乙貴人');
    if (taiJiSet.has(b)) add('太極貴人');
    if (wenChangSet.has(b)) add('文昌貴人');
    if (b === xueTangMap[yearNayinEl]) add('學堂');
    if (b === ciGuanMap[yearNayinEl]) add('詞館');
    if ((tdRule.type === 's' && s === tdRule.val) || (tdRule.type === 'b' && b === tdRule.val)) add('天德貴人');
    if (s === yueDeStem) add('月德貴人');
    if (guoYinSet.has(b)) add('國印貴人');
    if (fuXingSet.has(b)) add('福星貴人');
    if (tianChuSet.has(b)) add('天廚貴人');
    if (b === luShenMap[dS]) add('祿神');
    if (b === yangRenMap[dS]) add('羊刃');
    if (jinYuSet.has(b)) add('金輿');
    if (idx !== 1 && b === tianYiDoc) add('天醫');

    if (b === jiangXingTarget[yGrp] || b === jiangXingTarget[dGrp]) add('將星');
    if (b === taoHuaTarget[yGrp] || b === taoHuaTarget[dGrp]) add('桃花');
    if (b === hongLuanB) add('紅鸞');
    if (b === tianXiB) add('天喜');
    if (b === hongYanMap[dS]) add('紅豔煞');
    if (b === yiMaTarget[yGrp] || b === yiMaTarget[dGrp]) add('驛馬');
    if (b === huaGaiTarget[yGrp] || b === huaGaiTarget[dGrp]) add('華蓋');

    if (idx === 2) {
      const gzStr = p.stem + p.branch;
      if (KUI_GANG.has(gzStr)) add('魁罡');
      if (SHI_E.has(gzStr)) add('十惡大敗');
      if (YIN_YANG_CUO.has(gzStr)) add('陰差陽錯');
    }

    if ((idx === 2 || idx === 3) && tongZiSet.has(b)) add('童子煞');
    if (idx !== 0 && gouJiaoSet.has(b)) add('勾絞煞');
    if (idx !== 0 && b === guChenTarget(yB)) add('孤辰');
    if (idx !== 0 && b === guaSuTarget(yB)) add('寡宿');
    if (b === jieShaTarget[yGrp] || b === jieShaTarget[dGrp]) add('劫煞');
    if (b === wangShenTarget[yGrp] || b === wangShenTarget[dGrp]) add('亡神');
    if (idx !== 2 && dayKW.includes(b)) add('空亡');

    return list;
  });
}

// 刑沖會合動態盤點引擎（檢視四柱內部、及歲運與原局的互動）
export function analyzeInteractions(namedPillars) {
  const stemItems = [];
  const branchItems = [];
  const seen = new Set();

  const pushUnique = (arr, tag, text, tone) => {
    const k = `${tag}-${text}`;
    if (seen.has(k)) return;
    seen.add(k);
    arr.push({ tag, text, tone });
  };

  const stemHeNames = { '0-5': '甲己合土', '1-6': '乙庚合金', '2-7': '丙辛合水', '3-8': '丁壬合木', '4-9': '戊癸合火' };
  const branchHeNames = { '0-1': '子丑合土', '2-11': '寅亥合木', '3-10': '卯戌合火', '4-9': '辰酉合金', '5-8': '巳申合水', '6-7': '午未合土' };
  const branchHaiPairs = new Set(['0-7', '1-6', '2-5', '3-4', '8-11', '9-10']);
  const branchPoPairs = new Set(['0-9', '3-6', '1-4', '7-10', '2-11', '5-8']);

  for (let i = 0; i < namedPillars.length; i++) {
    for (let j = i + 1; j < namedPillars.length; j++) {
      const a = namedPillars[i];
      const b = namedPillars[j];
      const pairLabel = `${a.label}與${b.label}`;

      // 天干五合／相沖
      const sMin = Math.min(a.stemIdx, b.stemIdx);
      const sMax = Math.max(a.stemIdx, b.stemIdx);
      if (stemHeNames[`${sMin}-${sMax}`]) {
        pushUnique(stemItems, '天干合', `${pairLabel}：${stemHeNames[`${sMin}-${sMax}`]}`, 'good');
      }
      if (sMax - sMin === 6 && sMin <= 3) {
        pushUnique(stemItems, '天干沖', `${pairLabel}：${a.stem}${b.stem}相沖`, 'warn');
      }

      // 地支六合／六沖／六害／六破／相刑
      const bMin = Math.min(a.branchIdx, b.branchIdx);
      const bMax = Math.max(a.branchIdx, b.branchIdx);
      const bKey = `${bMin}-${bMax}`;

      if (branchHeNames[bKey]) {
        pushUnique(branchItems, '六合', `${pairLabel}：${branchHeNames[bKey]}`, 'good');
      }
      if (bMax - bMin === 6) {
        pushUnique(branchItems, '六沖', `${pairLabel}：${a.branch}${b.branch}相沖`, 'warn');
      }
      if (branchHaiPairs.has(bKey)) {
        pushUnique(branchItems, '相害', `${pairLabel}：${a.branch}${b.branch}相害`, 'caution');
      }
      if (branchPoPairs.has(bKey)) {
        pushUnique(branchItems, '相破', `${pairLabel}：${a.branch}${b.branch}相破`, 'caution');
      }
      if (bKey === '0-3') {
        pushUnique(branchItems, '相刑', `${pairLabel}：子卯無禮之刑`, 'warn');
      }
      if (a.branchIdx === b.branchIdx && [4, 6, 9, 11].includes(a.branchIdx)) {
        pushUnique(branchItems, '自刑', `${pairLabel}：${a.branch}${b.branch}自刑`, 'caution');
      }
    }
  }

  // 地支三合局、三會局、三刑檢查
  const presentBranches = new Set(namedPillars.map(p => p.branchIdx));
  const sanHeDefs = [
    { set: [8, 0, 4], name: '申子辰三合水局' },
    { set: [2, 6, 10], name: '寅午戌三合火局' },
    { set: [5, 9, 1], name: '巳酉丑三合金局' },
    { set: [11, 3, 7], name: '亥卯未三合木局' },
  ];
  sanHeDefs.forEach(def => {
    const matched = def.set.filter(x => presentBranches.has(x));
    if (matched.length === 3) {
      pushUnique(branchItems, '三合局', def.name, 'good');
    } else if (matched.length === 2 && matched.includes(def.set[1])) {
      pushUnique(branchItems, '半三合', `${matched.map(x => BRANCHES[x]).join('')}半合（${def.name.slice(-2)}）`, 'good');
    }
  });

  const sanHuiDefs = [
    { set: [2, 3, 4], name: '寅卯辰三會東方木' },
    { set: [5, 6, 7], name: '巳午未三會南方火' },
    { set: [8, 9, 10], name: '申酉戌三會西方金' },
    { set: [11, 0, 1], name: '亥子丑三會北方水' },
  ];
  sanHuiDefs.forEach(def => {
    if (def.set.every(x => presentBranches.has(x))) {
      pushUnique(branchItems, '三會局', def.name, 'good');
    }
  });

  const sanXingDefs = [
    { set: [2, 5, 8], name: '寅巳申無恩三刑' },
    { set: [1, 10, 7], name: '丑戌未恃勢三刑' },
  ];
  sanXingDefs.forEach(def => {
    const matched = def.set.filter(x => presentBranches.has(x));
    if (matched.length === 3) {
      pushUnique(branchItems, '三刑', def.name, 'warn');
    } else if (matched.length === 2) {
      pushUnique(branchItems, '相刑', `${matched.map(x => BRANCHES[x]).join('')}相刑`, 'caution');
    }
  });

  return { stemItems, branchItems };
}

// 計算某一流年的十二流月（寅正月～丑臘月）
export function getLiuyueForYear(liunianYear, dayMasterIdx) {
  const yStemIdx = ((liunianYear - 4) % 10 + 10) % 10;
  const firstMonthStem = ((yStemIdx % 5) * 2 + 2) % 10;
  const solarMonthHints = ['2月立春', '3月驚蟄', '4月清明', '5月立夏', '6月芒種', '7月小暑', '8月立秋', '9月白露', '10月寒露', '11月立冬', '12月大雪', '次年1月小寒'];

  return Array.from({ length: 12 }, (_, mIdx) => {
    const sIdx = (firstMonthStem + mIdx) % 10;
    const bIdx = (mIdx + 2) % 12;
    const bMain = STEMS.indexOf(BRANCH_HIDDEN[bIdx][0]);
    return {
      monthLabel: LUNAR_MONTHS_CN[mIdx],
      solarHint: solarMonthHints[mIdx],
      stemIdx: sIdx,
      branchIdx: bIdx,
      stem: STEMS[sIdx],
      branch: BRANCHES[bIdx],
      stemEl: STEM_ELEMENTS[sIdx],
      branchEl: BRANCH_ELEMENTS[bIdx],
      shortTG: (TEN_GOD_SHORT[getTenGod(dayMasterIdx, sIdx)] || '') + (TEN_GOD_SHORT[getTenGod(dayMasterIdx, bMain)] || ''),
    };
  });
}

// 完整專業八字排盤引擎
export function calculateFullBazi(year, month, day, shichenIdx, gender, nowYear = 2026) {
  const sc = SHICHEN_OPTIONS[shichenIdx] || SHICHEN_OPTIONS[6];
  const gz = getGanzhiInfo(year, month, day, sc.hour, 30, sc.nextDay);

  const hourBranchIdx = sc.branchIdx;
  const hourStemIdx = (((gz.dayStemIdx % 5) * 2) + hourBranchIdx) % 10;

  const makePillarDetail = (label, stemIdx, branchIdx, isDayMaster = false) => {
    const hidden = BRANCH_HIDDEN[branchIdx].map(st => {
      const sIdx = STEMS.indexOf(st);
      return { stem: st, el: STEM_ELEMENTS[sIdx], tenGod: getTenGod(gz.dayStemIdx, sIdx) };
    });
    return {
      label,
      stemIdx,
      branchIdx,
      isDayMaster,
      stem: STEMS[stemIdx],
      branch: BRANCHES[branchIdx],
      stemEl: STEM_ELEMENTS[stemIdx],
      branchEl: BRANCH_ELEMENTS[branchIdx],
      tenGod: isDayMaster ? (gender === 'male' ? '元男' : '元女') : getTenGod(gz.dayStemIdx, stemIdx),
      hidden,
      xingYun: getLifeStage(gz.dayStemIdx, branchIdx),
      ziZuo: getLifeStage(stemIdx, branchIdx),
      kongWang: getKongWang(stemIdx, branchIdx).text,
      nayin: getNayin(stemIdx, branchIdx),
    };
  };

  const basePillars = [
    makePillarDetail('年柱', gz.yearStemIdx, gz.yearBranchIdx),
    makePillarDetail('月柱', gz.monthStemIdx, gz.monthBranchIdx),
    makePillarDetail('日柱', gz.dayStemIdx, gz.dayBranchIdx, true),
    makePillarDetail('時柱', hourStemIdx, hourBranchIdx),
  ];

  // 命理三垣：胎元、命宮、身宮（專業細盤專屬）
  const firstMonthStem = ((gz.yearStemIdx % 5) * 2 + 2) % 10;
  const taiYuanStem = (gz.monthStemIdx + 1) % 10;
  const taiYuanBranch = (gz.monthBranchIdx + 3) % 12;

  const mingGongBranch = ((5 - gz.monthBranchIdx - hourBranchIdx) % 12 + 12) % 12;
  const mingGongStem = (firstMonthStem + ((mingGongBranch - 2 + 12) % 12)) % 10;

  const monthOrder = (gz.monthBranchIdx - 2 + 12) % 12;
  const shenGongBranch = ((monthOrder + 9 - hourBranchIdx) % 12 + 12) % 12;
  const shenGongStem = (firstMonthStem + ((shenGongBranch - 2 + 12) % 12)) % 10;

  const threePalaces = [
    makePillarDetail('胎元', taiYuanStem, taiYuanBranch),
    makePillarDetail('命宮', mingGongStem, mingGongBranch),
    makePillarDetail('身宮', shenGongStem, shenGongBranch),
  ];

  const shenshaPerPillar = computeFullShensha(basePillars);
  const pillars = basePillars.map((p, i) => ({ ...p, shensha: shenshaPerPillar[i] }));

  // 五行統計（個數、含藏干、月令權重能量％）
  const surfaceCounts = { 金: 0, 木: 0, 水: 0, 火: 0, 土: 0 };
  const hiddenCounts = { 金: 0, 木: 0, 水: 0, 火: 0, 土: 0 };
  const energyRaw = { 金: 0, 木: 0, 水: 0, 火: 0, 土: 0 };

  const seasonStates = getSeasonStates(gz.monthBranchIdx);
  const seasonBoost = {};
  seasonStates.forEach(s => {
    seasonBoost[s.el] = s.state === '旺' ? 1.45 : s.state === '相' ? 1.2 : s.state === '休' ? 0.95 : s.state === '囚' ? 0.8 : 0.7;
  });

  const posStemWeight = [1.0, 1.2, 1.0, 1.0];
  const posBranchWeight = [1.1, 2.5, 1.4, 1.1];

  pillars.forEach((p, idx) => {
    surfaceCounts[p.stemEl] += 1;
    surfaceCounts[p.branchEl] += 1;
    hiddenCounts[p.stemEl] += 1;
    p.hidden.forEach(h => { hiddenCounts[h.el] += 1; });

    energyRaw[p.stemEl] += posStemWeight[idx] * (seasonBoost[p.stemEl] || 1);
    const wArr = HIDDEN_WEIGHTS[p.branchIdx];
    p.hidden.forEach((h, hIdx) => {
      energyRaw[h.el] += posBranchWeight[idx] * (wArr[hIdx] || 0.2) * (seasonBoost[h.el] || 1);
    });
  });

  const totalEnergy = Object.values(energyRaw).reduce((a, b) => a + b, 0) || 1;
  const energyPct = {};
  ELEMENT_ORDER.forEach(el => {
    energyPct[el] = Math.round((energyRaw[el] / totalEnergy) * 1000) / 10;
  });

  const dmEl = STEM_ELEMENTS[gz.dayStemIdx];
  const cycleOrder = ['木', '火', '土', '金', '水'];
  const dmCycleIdx = cycleOrder.indexOf(dmEl);
  const resourceEl = cycleOrder[(dmCycleIdx + 4) % 5];
  const outputEl = cycleOrder[(dmCycleIdx + 1) % 5];
  const wealthEl = cycleOrder[(dmCycleIdx + 2) % 5];
  const officerEl = cycleOrder[(dmCycleIdx + 3) % 5];

  const elementRoleLabel = {
    [dmEl]: '比劫', [resourceEl]: '印綬', [outputEl]: '食傷', [wealthEl]: '財才', [officerEl]: '官殺',
  };

  const samePartyPct = Math.round(energyPct[dmEl] + energyPct[resourceEl]);
  const otherPartyPct = Math.max(0, 100 - samePartyPct);
  const strengthRef = samePartyPct >= 54 ? '偏旺（身強參考）' : samePartyPct <= 44 ? '偏弱（身弱參考）' : '中和平衡參考';

  let yangCount = 0;
  pillars.forEach(p => {
    if (p.stemIdx % 2 === 0) yangCount += 1;
    if (p.branchIdx % 2 === 0) yangCount += 1;
  });
  const yinYangRef = yangCount >= 5 ? `偏陽（${yangCount}陽 ${8 - yangCount}陰）` : yangCount <= 3 ? `偏陰（${yangCount}陽 ${8 - yangCount}陰）` : '陰陽均衡（4陽 4陰）';

  const visibleStems = [pillars[0].stem, pillars[1].stem, pillars[3].stem];
  const monthHidden = pillars[1].hidden;
  let patternTarget = monthHidden[0];
  for (const h of monthHidden) {
    if (visibleStems.includes(h.stem)) {
      patternTarget = h;
      break;
    }
  }
  let patternRef = `${patternTarget.tenGod}格`;
  if (patternTarget.tenGod === '比肩') patternRef = '建祿格';
  if (patternTarget.tenGod === '劫財') patternRef = '月刃格（陽刃）';

  const majorTenGods = [];
  const seenTG = new Set();
  const addTG = (tg, source) => {
    if (!tg || seenTG.has(tg) || !TEN_GOD_DESC[tg]) return;
    seenTG.add(tg);
    majorTenGods.push({ name: tg, source, desc: TEN_GOD_DESC[tg] });
  };
  addTG(pillars[0].tenGod, '年干透出' + pillars[0].tenGod);
  addTG(pillars[1].tenGod, '月干透出' + pillars[1].tenGod);
  addTG(pillars[3].tenGod, '時干透出' + pillars[3].tenGod);
  addTG(monthHidden[0].tenGod, monthHidden[0].tenGod + '正值月令');

  const monthBranch = BRANCHES[gz.monthBranchIdx];
  let seasonClimate = '';
  if (['寅', '卯', '辰'].includes(monthBranch)) {
    seasonClimate = '生於春季木旺之令，生機漸發而餘寒未退，重木氣舒展與溫潤調候。';
  } else if (['巳', '午', '未'].includes(monthBranch)) {
    seasonClimate = '生於夏季火炎土燥之令，陽氣偏盛，重潤澤降燥與五行流通。';
  } else if (['申', '酉', '戌'].includes(monthBranch)) {
    seasonClimate = '生於秋季金氣肅殺之令，燥氣漸生，重剛柔並濟與清潤相輔。';
  } else {
    seasonClimate = '生於冬季水冷金寒之令，氣機偏寒濕，重暖局調候與氣脈流通。';
  }

  // 交節與起運精算
  const isYangYear = gz.yearStemIdx % 2 === 0;
  const isForward = (gender === 'male' && isYangYear) || (gender === 'female' && !isYangYear);
  const jieTerms = SOLAR_TERMS.filter(t => t.isJie);
  const candidateJDs = [];
  for (let y = year - 1; y <= year + 1; y++) {
    for (const t of jieTerms) candidateJDs.push(findSolarTermJD(y, t.lon));
  }
  candidateJDs.sort((a, b) => a - b);

  const prevJieJD = [...candidateJDs].reverse().find(j => j <= gz.jd) || gz.jd;
  const nextJieJD = candidateJDs.find(j => j > gz.jd) || gz.jd + 15;

  const daysIntoMonth = Math.max(0, Math.floor(gz.jd - prevJieJD));
  const silingEntries = SILING_TABLE[gz.monthBranchIdx];
  let accDays = 0;
  let silingStem = silingEntries[silingEntries.length - 1].stem;
  for (const entry of silingEntries) {
    accDays += entry.days;
    if (daysIntoMonth < accDays) {
      silingStem = entry.stem;
      break;
    }
  }

  const targetJieJD = isForward ? nextJieJD : prevJieJD;
  const diffDays = Math.abs(targetJieJD - gz.jd);
  let startYears = Math.floor(diffDays / 3);
  const remAfterYears = diffDays - startYears * 3;
  let startMonths = Math.floor(remAfterYears * 4);
  let startExtraDays = Math.round((remAfterYears * 4 - startMonths) * 30);
  if (startExtraDays >= 30) { startMonths += 1; startExtraDays -= 30; }
  if (startMonths >= 12) { startYears += 1; startMonths -= 12; }

  const jiaoDate = new Date(Date.UTC(year + startYears, month - 1 + startMonths, day + startExtraDays));
  const jiaoYear = jiaoDate.getUTCFullYear();
  const jiaoMonth = jiaoDate.getUTCMonth() + 1;
  const jiaoDay = jiaoDate.getUTCDate();
  const jiaoLunar = getLunarText(jiaoYear, jiaoMonth, jiaoDay);

  // 八步大運 ＋ 流年 ＋ 小運
  const dayunList = [];
  for (let i = 1; i <= 8; i++) {
    const step = isForward ? i : -i;
    const sIdx = ((gz.monthStemIdx + step) % 10 + 10) % 10;
    const bIdx = ((gz.monthBranchIdx + step) % 12 + 12) % 12;
    const startYear = jiaoYear + (i - 1) * 10;
    const xuAge = startYear - year + 1;
    const branchMainStemIdx = STEMS.indexOf(BRANCH_HIDDEN[bIdx][0]);
    const stemTG = getTenGod(gz.dayStemIdx, sIdx);
    const branchTG = getTenGod(gz.dayStemIdx, branchMainStemIdx);

    const liunian = [];
    for (let k = 0; k < 10; k++) {
      const ly = startYear + k;
      const ageNum = ly - year + 1;
      const ls = ((ly - 4) % 10 + 10) % 10;
      const lb = ((ly - 4) % 12 + 12) % 12;
      const lbMain = STEMS.indexOf(BRANCH_HIDDEN[lb][0]);
      // 小運：依時柱干支，陽男陰女順行、陰男陽女逆行，1歲起時柱下一位
      const xyStep = isForward ? ageNum : -ageNum;
      const xyS = ((hourStemIdx + xyStep) % 10 + 10) % 10;
      const xyB = ((hourBranchIdx + xyStep) % 12 + 12) % 12;
      liunian.push({
        year: ly,
        age: ageNum,
        stemIdx: ls,
        branchIdx: lb,
        stem: STEMS[ls],
        branch: BRANCHES[lb],
        stemEl: STEM_ELEMENTS[ls],
        branchEl: BRANCH_ELEMENTS[lb],
        shortTG: (TEN_GOD_SHORT[getTenGod(gz.dayStemIdx, ls)] || '') + (TEN_GOD_SHORT[getTenGod(gz.dayStemIdx, lbMain)] || ''),
        xiaoyun: STEMS[xyS] + BRANCHES[xyB],
      });
    }

    dayunList.push({
      index: i - 1,
      stemIdx: sIdx,
      branchIdx: bIdx,
      stem: STEMS[sIdx],
      branch: BRANCHES[bIdx],
      stemEl: STEM_ELEMENTS[sIdx],
      branchEl: BRANCH_ELEMENTS[bIdx],
      pillar: STEMS[sIdx] + BRANCHES[bIdx],
      startYear,
      endYear: startYear + 9,
      age: `${xuAge}歲`,
      tenGod: stemTG,
      shortTG: (TEN_GOD_SHORT[stemTG] || '') + (TEN_GOD_SHORT[branchTG] || ''),
      liunian,
    });
  }

  const currentDayunIdx = Math.max(0, dayunList.findIndex(d => nowYear >= d.startYear && nowYear <= d.endYear));
  const currentXuAge = Math.max(1, nowYear - year + 1);
  const lunarBirth = solarToLunarExact(year, month, day);
  const natalInteractions = analyzeInteractions(pillars);

  return {
    pillars,
    threePalaces,
    natalInteractions,
    surfaceCounts,
    hiddenCounts,
    energyPct,
    seasonStates,
    elementRoleLabel,
    samePartyPct,
    otherPartyPct,
    strengthRef,
    yinYangRef,
    patternRef,
    majorTenGods,
    dayMaster: STEMS[gz.dayStemIdx],
    dayMasterIdx: gz.dayStemIdx,
    dayMasterEl: dmEl,
    dayBranchIdx: gz.dayBranchIdx,
    yearBranchIdx: gz.yearBranchIdx,
    zodiac: ZODIACS[gz.yearBranchIdx],
    lunarBirthFull: `${lunarBirth.lunarYear}年 ${lunarBirth.monthLabel}${lunarBirth.dayLabel} ${sc.short}`,
    solarBirthFull: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${sc.label.split('（')[1]?.replace('）', '') || sc.short}`,
    seasonClimate,
    silingStem,
    currentXuAge,
    isForward,
    startAgeDetail: `出生後 ${startYears > 0 ? `${startYears} 年 ` : ''}${startMonths} 個月${startExtraDays > 0 ? ` ${startExtraDays} 天` : ''}起大運（${isForward ? '順行' : '逆行'}），逢交運年農曆${jiaoLunar.full}前後交運。`,
    jiaoDateText: `${jiaoYear}年${jiaoMonth}月${jiaoDay}日`,
    dayunList,
    currentDayunIdx,
    summaryLine: `國曆 ${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}（農曆 ${lunarBirth.lunarYear}年${lunarBirth.monthLabel}${lunarBirth.dayLabel}）${sc.short}（${gender === 'male' ? '男' : '女'}）｜四柱：${pillars.map(p => p.stem + p.branch).join(' ')}`,
  };
}

// 一鍵產出純文字專業批算底稿（供老師與進階研究者複製存檔）
export function formatProTextReport(profileName, gender, bazi, activeDayun, activeLiunian) {
  const lines = [
    `【品心美學・專業八字細盤底稿】`,
    `命主：${profileName}（${gender === 'male' ? '乾造・男' : '坤造・女'}｜屬${bazi.zodiac}）`,
    `國曆：${bazi.solarBirthFull}`,
    `農曆：${bazi.lunarBirthFull}`,
    `------------------------------------`,
    `四柱：${bazi.pillars.map(p => `${p.label}[${p.tenGod}] ${p.stem}${p.branch}(${p.nayin})`).join(' ｜ ')}`,
    `三垣：${bazi.threePalaces.map(p => `${p.label} ${p.stem}${p.branch}(${p.nayin})`).join(' ｜ ')}`,
    `藏干：${bazi.pillars.map(p => `${p.label}(${p.hidden.map(h => h.stem + '/' + h.tenGod).join(',')})`).join(' ｜ ')}`,
    `空亡：${bazi.pillars.map(p => `${p.label}${p.kongWang}`).join(' ')} ｜ 司令：${bazi.silingStem}`,
    `神煞：${bazi.pillars.map(p => `${p.label}[${p.shensha.join('、') || '無'}]`).join(' ｜ ')}`,
    `------------------------------------`,
    `五行能量：${ELEMENT_ORDER.map(el => `${el}${bazi.energyPct[el]}%`).join(' ')}`,
    `旺衰／格局：${bazi.strengthRef}｜${bazi.patternRef}｜同黨${bazi.samePartyPct}% vs 異黨${bazi.otherPartyPct}%`,
    `起運／交運：${bazi.startAgeDetail}（交運日 ${bazi.jiaoDateText}）`,
    `大運序：${bazi.dayunList.map(d => `${d.pillar}(${d.startYear}/${d.age})`).join(' → ')}`,
  ];
  if (activeDayun && activeLiunian) {
    lines.push(`當前檢視歲運：大運 ${activeDayun.pillar}（${activeDayun.startYear}～${activeDayun.endYear}）× 流年 ${activeLiunian.year} ${activeLiunian.stem}${activeLiunian.branch}（小運 ${activeLiunian.xiaoyun}）`);
  }
  lines.push(`※ 整理自 品心美學官方系統（www.pengpinxin.com）`);
  return lines.join('\n');
}
