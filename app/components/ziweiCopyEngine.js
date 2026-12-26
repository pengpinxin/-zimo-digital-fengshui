// 品心美學・正統正規紫微斗數深度詳批文案引擎（純確定性・無外部依賴）
// 依循《紫微斗數全書》星性本義與四化飛宮理則，以溫潤厚實、清晰定心之筆法撰寫。

function stableHash(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pickBySeed(list, seed) {
  if (!Array.isArray(list) || list.length === 0) return '';
  return list[stableHash(seed) % list.length];
}

// =====================================================================
// 一、十四主星正統星性與六大核心宮位專屬白話詳解
// =====================================================================
const STAR_PROFILES = {
  紫微: {
    epithet: '北極尊星・統御穩重',
    ming: '自帶端莊氣度與全局視野，處事講求品格與分寸，內心有自我要求，不甘流於平庸；貴在虛懷納諫，廣結賢能夥伴更能成其大。',
    夫妻: '對伴侶的氣質、格局與品行頗有標準，重視彼此是否能相互敬重；感情裡適度放柔身段、少一分主導姿態，相處最能長久溫厚。',
    財帛: '理財重格局與長遠信用，不屑追逐短線微利；財源多隨社會地位、專業口碑與穩健管理而增，宜留心為顧全體面而生的開支。',
    官祿: '天生具備統籌、定調與管理潛質，適合掌舵核心專案、經營自主品牌或步入高層決策，建立明確制度比親力親為更顯威力。',
    遷移: '出外自帶體面與信賴感，容易遇見具分量之長輩或貴人提攜；惟在外宜保持謙沖平和，切忌過於剛直而無意間拉開距離。',
    福德: '精神世界追求雅致秩序與內在尊嚴，重視生活品質與自我實現；學會放下過度的完美擔子，心境便能由內而外安然舒展。',
    other: '主穩重體面、具中心軸心之力，凡事依正道與禮節經營，多能獲得值得信賴的支持。',
  },
  天機: {
    epithet: '南斗善星・機敏善謀',
    ming: '思緒清透靈動、舉一反三，對趨勢變化與人心脈絡感知極為敏銳；惟想得深遠時容易顧慮偏多，定好方向後果斷落地即是最大突破。',
    夫妻: '互動重在心靈對話與思想同頻，偏好聰慧體貼、能並肩談心的對象；相處時少一分反覆揣測、多一分直白溫柔，緣分更見安穩。',
    財帛: '屬於以智慧、企劃、資訊整合與專業顧問生財之格，財流活絡而偏重腦力變現；理財宜立明紀律，切忌因市場雜訊頻頻更動配置。',
    官祿: '極適合策劃、研究、教學、顧問、數位科技與跨界協調等職務，能於變局中迅速理出條理；深耕單一主軸將使您的才華成倍增值。',
    遷移: '出外機緣多變而活絡，適合跨區交流、考察與拓展眼界；行程安排宜預留彈性緩衝，心定不躁便能處處逢源。',
    福德: '念頭活躍細膩、夜深人靜時思慮易轉不停，極適合透過靜坐、品茗、書法或規律散步收斂心神，思緒沉靜則福慧雙增。',
    other: '主靈活變通與細膩規劃，重在以智慧化解摩擦，切忌心意搖擺而分散心力。',
  },
  太陽: {
    epithet: '中天光耀・博愛明朗',
    ming: '性情磊落光明、熱心承擔，總願主動照亮身邊之人，待人真誠不藏私；惟長年付出容易耗神，懂得先照料好自身元氣，光芒方能恆久。',
    夫妻: '感情裡傾向大方照顧對方，渴望開朗真誠、彼此坦蕩的伴侶關係；多給彼此留一點柔和餘地、少以過高標準相互要求，家門更見和暖。',
    財帛: '財隨名望、專業公信力與助人口碑而來，出手大器而不吝分享；務必為自己設立獨立儲蓄防線，防範因講義氣或人情面子而漏財。',
    官祿: '利於公眾事務、教育傳播、品牌主理、醫療照護與具社會影響力之領域，愈是光明正大、利他共好的事業，愈能成就長遠聲望。',
    遷移: '出外人緣寬廣、能見度高，適合跨區域發展與公開發表；在外奔波容易積累疲勞，維持規律作息與留白休養尤為關鍵。',
    福德: '內心富責任感與理想抱負，常為他人與大局操心；練習適度卸下「非我不可」的念頭，讓自己也能安然接受他人的關懷與成全。',
    other: '主光明磊落、主動付出與公開透明，以真誠待人往往能贏得長遠敬重。',
  },
  武曲: {
    epithet: '北斗財星・剛毅篤實',
    ming: '意志堅定、言出必行，做事講求效率與實質成果，具備極佳的抗壓性與執行定力；若能在原則之中添三分柔軟體貼，人際與福澤更加圓滿。',
    夫妻: '對感情態度專注務實，不愛虛浮甜言而重實際承擔；相處時多流露一點溫情與讚美，避免把職場上的嚴謹帶入家中，情意自會深厚。',
    財帛: '為正統財星歸位之象，對數字、資產配置與實業獲利敏銳度高，擅長憑藉真本事與紀律累積厚實家底，切忌孤注一擲或過於急切。',
    官祿: '利於金融財務、實業經營、精密技術、管理執行與需要高度紀律之專業領域，一步一腳印積累出的專業信譽，將成為一生最穩固的靠山。',
    遷移: '出外行事俐落果斷，利於開拓實際業務與跨地求財；在外待人多留一分寒暄與圓融，往往能為自己打開意想不到的合作大門。',
    福德: '內心踏實重安全感，習慣靠掌握實質成果來安定情緒；偶爾允許自己純粹享受藝術、自然與慢步調生活，心境會更加豐盈寬朗。',
    other: '主務實執行、紀律嚴明與厚實累積，重在剛柔並濟、兼顧情理與效率。',
  },
  天同: {
    epithet: '南斗福星・溫潤知足',
    ming: '性情溫厚純良、善體人意，天生自帶親和力與生活美感，遇事懂得化干戈為玉帛；惟安適之時易失卻衝勁，立定清晰目標便能厚積薄發。',
    夫妻: '渴望輕鬆溫暖、彼此呵護的相處氛圍，重視日常陪伴與情緒價值；感情裡遇見現實課題時莫逃避拖延，共同承擔會讓關係愈發踏實。',
    財帛: '財氣偏向平順細水長流，常在不知不覺中得人照拂或逢凶化吉；適合建立自動化儲蓄與穩健配置，防範隨性享樂而使結餘偏薄。',
    官祿: '適合美學文創、餐飲療癒、人文顧問、教育服務與講求體驗溫度之行業，以柔和真誠凝聚客戶黏著度，白手慢耕往往後勁綿長。',
    遷移: '出外易得人和與善緣，環境適應力柔和自然，適合於輕鬆愉悅的氛圍裡結識貴人；外出前做好務實準備，則更能把好緣分化為實績。',
    福德: '為福星歸位之佳象，心胸寬柔、懂得在平凡日常裡品味美好，天生具備自我療癒的福氣；保持適度運動與學習熱忱，身心恆常安泰。',
    other: '主溫潤柔和、人緣和順與平淡見福，宜於安穩中保持適度進取節律。',
  },
  廉貞: {
    epithet: '北斗次桃花・精明有度',
    ming: '洞察深刻、愛憎分明且富獨特魅力，對美感、人情與規則都有極敏銳的拿捏；情緒與執念起伏時宜靜心沉澱，把鋒芒化為專業魄力最顯風采。',
    夫妻: '情感投入濃烈真摯，重視彼此的精神契合與忠誠度；相處中忌諱猜忌與情緒角力，將心底在意之處平靜道出，反而最能鎖住深情。',
    財帛: '具備獨到商業眼光與談判手腕，擅長從人脈互動、美學包裝或利基市場開創收益；凡涉及合約、帳務與法規細節，務必守正清明以保長安。',
    官祿: '極利於公關品牌、藝術設計、法務稽核、精密管理與高附加價值服務，敢於開創新局且講究質感，守住誠信原則即是事業護城河。',
    遷移: '出外自帶辨識度與社交氣場，容易成為場合焦點並拓展多元人脈；行旅與社交之際謹守界線分寸，便可避開不必要的是非牽絆。',
    福德: '內心細膩敏銳且自我期許高，容易在理想與現實間暗自較勁；透過美學創作、音樂或茶香靜養，最能舒緩內在張力、回歸篤定平和。',
    other: '主敏銳精明、界線分明與獨特風采，重在守禮守正、疏導心緒使氣脈清明。',
  },
  天府: {
    epithet: '南斗令星・厚重藏庫',
    ming: '氣度沉穩寬厚、處事周全有條理，天生具備守護資源與安定人心的力量；惟較重視安穩而偏於謹慎，適時擁抱新局將讓您的格局更加宏闊。',
    夫妻: '感情重視安穩踏實與生活品質，傾心於成熟穩重、能共同持家的伴侶；偶爾在安穩日常裡添一點溫柔新意，更能長保彼此心動與默契。',
    財帛: '為天府財庫入座之佳象，極擅長守財、資產配置與長期保值，不喜冒進投機；只要持續拓寬穩健正財管道，中晚年多能累積豐厚根基。',
    官祿: '適合企業管理、資產規劃、品牌經營、行政統籌與穩定深耕型事業，長於把散亂資源梳理成井然有序的長久系統，甚得長上與夥伴信賴。',
    遷移: '出外穩重得體、容易獲得實質支持與高層次人脈，處處能安頓身心；面對陌生環境無須過度防備，大方展現溫厚氣度自得貴人青睞。',
    福德: '內心寬裕篤定、重視生活質感與精神餘裕，懂得善待自己與身邊所愛；遇事不慌不亂的沉靜定力，正是您一生難得的厚福底蘊。',
    other: '主穩健守成、厚重寬容與資源積累，重在固本培元之餘亦保持開放眼界。',
  },
  太陰: {
    epithet: '中天富星・溫婉細膩',
    ming: '氣質溫潤雅致、心思細密體貼，對美學、情感與生活細節皆具深厚感知；內心容易藏著擔憂與委屈，學會溫和表達需求，人生會更加舒朗。',
    夫妻: '感情細水長流、溫柔含蓄，重在相互體恤與家的安穩感；與伴侶溝通時不必把心事獨自吞忍，輕聲說出心底期待，彼此會更加貼近。',
    財帛: '為正統靜態財星，財富多由長期儲蓄、不動產規劃、美學專業與穩健累積而來；不求暴起暴落，憑藉耐心與細心終能築起安穩財庫。',
    官祿: '利於美學設計、文化出版、財務規劃、教育輔導、身心療癒與細緻服務業，不張揚卻極具持久耐力，默默耕耘自會贏得深厚口碑。',
    遷移: '出外舉止柔和雅致，特別容易獲得女性貴人或溫厚長輩照拂；遠行或轉換環境時宜先安頓住處與作息，心安則萬事順遂。',
    福德: '內在世界豐富細膩、富詩意與共情力，夜間與獨處時光最能滋養靈感；留意勿因過度多思影響睡眠，保持作息清朗便能常享心靈甘甜。',
    other: '主溫潤細緻、審美敏銳與靜水深流，宜善用柔和耐力化繁為簡、漸次成局。',
  },
  貪狼: {
    epithet: '北斗慾望與才藝星・多才善交',
    ming: '聰慧靈敏、才華洋溢且極懂人情世故，對美學、新知與玄學哲理皆具濃厚興趣與悟性；只要將多方天賦收斂於核心主業，成就極為亮眼。',
    夫妻: '重視相處間的新鮮感、情調與精神魅力，感情生活豐富多彩；步入穩定關係後重在經營共同志趣與彼此邊界，忠誠篤定便能甜蜜長久。',
    財帛: '商業嗅覺與人脈變現力極強，利於跨界整合、美學精品、顧問教學與趨勢商機；切忌因興趣太廣而分散資金，聚焦深耕最能留住大財。',
    官祿: '適合行銷公關、美學創作、身心靈與哲學顧問、餐飲精品及需要高情商整合之領域，善於化無形人緣為實質舞台，越歷練越見從容格局。',
    遷移: '出外機緣豐沛、如魚得水，極易結識各路才俊與異地貴人；行程熱絡之餘保持清醒自律，篩選真正志同道合者深交最為有益。',
    福德: '熱愛品味生活、求知欲旺盛，晚年亦能保有年輕心境與雅趣；透過修心養性、閱讀或藝文涵養，能把豐沛熱情昇華為溫潤智慧。',
    other: '主多才多藝、人緣活絡與悟性出眾，重在收斂專注、去蕪存菁方能大成。',
  },
  巨門: {
    epithet: '北斗暗曜・口才思辨',
    ming: '觀察入微、邏輯嚴密且敢於探究事物本質，具備極強的口才表達與獨立判斷力；言詞切忌過於銳利，懂得溫言善誘便能化口舌為貴人與口碑。',
    夫妻: '相處重視真誠溝通與內在理解，容易因誤會或話沒說透而生隔閡；遇事莫急著爭辯對錯，先聽懂對方情緒再講道理，感情會穩固許多。',
    財帛: '屬以專業口才、知識講述、精密分析、顧問研究或品牌文字生財之格；進財重在憑實力與清白口碑，凡事留存清楚帳目契約最保安心。',
    官祿: '極適合教學講義、法律顧問、寫作出版、分析研究、銷售談判與專業諮詢，專注把艱深學問化繁為簡，愈是深耕專業愈具不可替代性。',
    遷移: '出外靠專業言談與真材實料立身，初入新環境宜多聽少評，待摸清脈絡後再一語中的，最容易贏得眾人信服並避開無謂是非。',
    福德: '內心常對人生與事物反覆推敲，思慮偏深而偶有操勞感；培養單純放鬆的生活雅趣、少涉他人是非，心門打開則福氣自然湧入。',
    other: '主深刻洞察、專業口才與求真精神，貴在言辭溫厚、以明理化解疑慮。',
  },
  天相: {
    epithet: '南斗印星・公正溫厚',
    ming: '舉止端方得體、重信守諾且極富同理心，天生擅長居中協調、扶助大局並守護制度秩序；惟偶爾過度遷就他人，適度表達自身立場更能自在。',
    夫妻: '感情重視門當戶對的氣質與生活品格，待伴侶溫柔體貼且負責任；關係中遇分歧時不必一味退讓吞忍，坦誠商量反而讓彼此更敬重。',
    財帛: '理財偏向穩健保守、講求名正言順，注重生活品味與品質而不流於盲目投機；穩固本業收入加上紀律配置，一生衣食豐足安穩。',
    官祿: '極適合幕僚輔佐、品牌營運、行政管理、人事協調、法律合規與美學服務業，是團隊中最令人安心的定海神針，慎選良善平台更能大展身手。',
    遷移: '出外儀態優雅、容易給人溫潤可靠的極佳第一印象，處處得人和與助力；在外合作務必看清對象人品，與君子同行則事半功倍。',
    福德: '重視生活美學、秩序與體面，心性寬和而懂得欣賞美好事物；避免替他人扛下過多份外操心，保持清朗界線最能涵養長久福澤。',
    other: '主公正守信、溫潤協調與重質感，以誠信待人自能匯聚長遠助力。',
  },
  天梁: {
    epithet: '南斗蔭星・清貴護持',
    ming: '心性老成穩重、仁厚正直且富長者風範，天生帶著化險為夷的蔭庇之氣，遇事願為人排憂解難；提醒自己少說教、多傾聽，人和將會更佳。',
    夫妻: '感情裡傾向照顧與包容對方，易與成熟穩重或年齡心智相襯之對象結緣；相處時多留幾分平等的輕鬆互動，少一分操心說教便格外溫馨。',
    財帛: '財氣偏重清貴正財、專業聲譽、醫療教育或家族資源承接，不適合高風險投機；以德立身、厚植專業信譽，關鍵時刻總有安穩退路。',
    官祿: '極適合教育傳承、醫療養生、公職制度、顧問輔導、文化學術與公益管理，年資愈深、歷練愈厚，您在業界的權威與受敬重度便愈高。',
    遷移: '出外自帶逢凶化吉的貴人運，特別容易獲得德高望重的長輩提攜指點；外出保持謙遜有禮、不急不躁，自能安穩渡過大小考驗。',
    福德: '內心清正恬淡、重視精神安頓與修養，對哲學、文化或靜心之道頗有緣分；偶爾放下對世事的過度牽掛，便能享有難得的清福安寧。',
    other: '主清正穩重、蔭庇護持與長遠口碑，重在以德服人、緩步深耕自有厚福。',
  },
  七殺: {
    epithet: '南斗將星・果敢開創',
    ming: '志氣高遠、獨立果決，面臨困難從不輕易低頭，具備獨當一面與開疆拓土的強大膽識；若能於果斷之中留三分溫緩與耐心，人生格局將更上一層。',
    夫妻: '對感情直率專一、愛恨分明，不喜拖泥帶水；相處時最忌硬碰硬與意氣用事，學會在親密之人面前卸下鎧甲、柔聲傾訴，緣分方能長安。',
    財帛: '敢於把握關鍵機會開創財源，財務起伏節奏較為鮮明；務必將主力資產做好防守隔離，嚴控風險比例，便能把開創力轉化為真正留得住的財富。',
    官祿: '極適合創業開拓、專案攻堅、專業技術、運動軍警、危機處理與高自主權事業，越具挑戰性的舞台越能激發您的真本事，忌在僵化環境空耗。',
    遷移: '出外獨立自主、越動越顯氣勢，非常利於跨區拓展或獨力闖蕩新局；行旅與洽談之際注意交通節奏與語氣收斂，可省去許多不必要摩擦。',
    福德: '內心常存一份自我砥礪的張力，閒不住且總想把事情做到更好；刻意安排安靜獨處與舒壓作息，讓心神得以歇息，底氣才會愈養愈厚。',
    other: '主果斷獨立、突破開創與強韌擔當，貴在剛中帶柔、張弛有度。',
  },
  破軍: {
    epithet: '北斗耗星・先破後立',
    ming: '富革新精神與無畏勇氣，不願墨守陳規，總能在舊局之中看見重塑新生的可能；一生重在「破得有理、立得有章」，先留妥退路再轉型便無往不利。',
    夫妻: '感情重視真誠熱情與共同成長，難以忍受一成不變或敷衍冷漠；相處中遇見瓶頸時宜攜手創新生活模式，而非一時衝動輕言割捨。',
    財帛: '財來財去動能較強，往往須先經過投入、整頓或轉型，才迎來大幅躍升；強烈建議設立專款儲備與安全底線，做到「攻守分帳」最能守成。',
    官祿: '適合品牌重塑、研發創新、設計建築、變革管理與開創全新商業模式，擅長把老舊問題徹底翻新；立定階段里程碑，避免同時鋪開過多戰線。',
    遷移: '出外充滿變動與新奇機遇，跨界或異地發展往往帶來意外突破；每次轉換前做好基本調研與預算控管，即可把變動化為躍升階梯。',
    福德: '思維不受框架拘束、內心渴望持續探索與突破，閒暇時容易閒不住；透過整理空間、手作或旅行轉換心境，最能讓能量重新歸位清明。',
    other: '主革故鼎新、不破不立與強大開創力，重在規劃先行、穩住根基再圖大變。',
  },
};

// 身宮所在後天重心解析（正統六處身宮位置）
const SHEN_PALACE_COPY = {
  命宮: '您屬「命身同宮」，先天性格與後天志向高度一致，一生主見鮮明、不易隨波逐流；愈早確立清晰的人生主軸並持續深耕，中晚年成就愈加厚實。',
  福德: '您的身宮落於「福德宮」，代表步入中年之後，您愈發重視精神安頓、生活品質、文化修養與內心自在；把心境與作息養好，外在的財祿與貴人亦會隨之舒展。',
  官祿: '您的身宮落於「官祿宮」，顯示您後天重心與自我價值感高度繫於事業成就與專業地位，是標準的實幹進取型；在全力深耕志業的同時，別忘了留出陪伴家人與調養身心的空間。',
  遷移: '您的身宮落於「遷移宮」，象徵人生愈往後走、舞台愈傾向往外拓展，適合透過跨區發展、多元交流、品牌曝光或環境轉換打開格局，向外走動反而更容易遇見關鍵貴人。',
  財帛: '您的身宮落於「財帛宮」，代表您在成熟階段對財務自主、資產累積與務實生活極為重視；只要秉持正道與紀律做好中長期資產規劃，極有機會親手築起安穩富足的底氣。',
  夫妻: '您的身宮落於「夫妻宮」，顯示伴侶關係、家庭和諧與重要合作夥伴對您的後半生影響深遠；經營好親密關係的雙向溝通與信任，家門安穩則萬事順遂。',
};

// 生年四化正統白話解析
const SIHUA_MEANING = {
  祿: {
    title: '生年化祿（福澤・資源與順遂處）',
    role: '代表您一生最自然順手的資源入口、好人緣與福氣所在，付出往往更容易收穫正向回報。',
    byPalace: {
      命宮: '落於命宮，自帶親和氣場與開朗底蘊，一生多得人緣照應，遇事常有柔和轉圜之機。',
      兄弟: '落於兄弟宮，手足或平輩摯友間情誼溫厚，亦主現金流儲備與貼身夥伴多能帶來實質助力。',
      夫妻: '落於夫妻宮，感情氛圍偏溫潤體貼，伴侶或核心合夥人多能為您帶來情緒支持與生活福分。',
      子女: '落於子女宮，與晚輩、學生或合夥團隊緣分佳，亦主才藝創作與副業合作充滿生機。',
      財帛: '落於財帛宮，財源流通順暢、進財機緣多，擅長把專業與人脈化為實質收益，宜順勢做好長期儲蓄。',
      疾厄: '落於疾厄宮，心寬體泰、平時多有逢凶化吉的體質底氣，留意飲食節度與規律運動即可長保康健。',
      遷移: '落於遷移宮，出外人緣與貴人運極佳，越願意走出去連結世界與拓展能見度，機會越是豐沛。',
      交友: '落於交友宮，社交圈寬廣友善，客戶、同業與朋友多能成為您的助力，廣結善緣自有回響。',
      官祿: '落於官祿宮，事業順遂度高、工作容易獲得賞識與發揮空間，非常利於建立長遠專業品牌。',
      田宅: '落於田宅宮，家運和順安穩、與不動產或居家空間緣分深厚，注重居家佈置更能凝聚財庫。',
      福德: '落於福德宮，天生懂得品味生活與安頓心情，內在福報厚實，中晚年生活愈顯從容雅致。',
      父母: '落於父母宮，與長輩、主管或師長緣分佳，自幼多受照拂，求學與職場也易獲前輩提攜。',
    },
  },
  權: {
    title: '生年化權（掌舵・魄力與主導處）',
    role: '代表您一生最不願妥協、最具行動魄力與掌控欲的領域，只要善用分寸，極易在此立下威信。',
    byPalace: {
      命宮: '落於命宮，意志堅定、有擔當且不輕易認輸，天生具備主導力；記得偶爾放柔語氣，更能凝聚人心。',
      兄弟: '落於兄弟宮，平輩與合作夥伴多具實力主見，相處宜彼此尊重專業界線、以合作代替較勁。',
      夫妻: '落於夫妻宮，伴侶多半能力出眾、主見鮮明；婚姻相處貴在互相欣賞與適度分工，切忌硬碰硬。',
      子女: '落於子女宮，對晚輩或團隊期許高、帶領有方，同時提醒自己保留彈性空間，以引導取代嚴格要求。',
      財帛: '落於財帛宮，求財積極有魄力、敢於爭取更高回報與掌管資源，適合積極開源並同步建立風控紀律。',
      疾厄: '落於疾厄宮，體能耐受力強但容易不自覺硬撐過勞，務必定期體檢並養成適時歇息的好習慣。',
      遷移: '落於遷移宮，出外氣場鮮明、容易展現領導風采並開創新局，在外處事剛中帶柔最易服眾。',
      交友: '落於交友宮，結識的朋友與客戶層次偏高、多有能人，往來時秉持對等誠信最能建立長遠結盟。',
      官祿: '落於官祿宮，事業企圖心與執行魄力十足，極利於爭取管理職位、自主創業或成為領域權威。',
      田宅: '落於田宅宮，重視家中秩序與置產規劃，對居住環境與家業穩固有很強的主導承擔力。',
      福德: '落於福德宮，內心標準高、閒暇時也常在籌劃進階目標，學會適時放鬆放空最能涵養長遠元氣。',
      父母: '落於父母宮，長輩或主管要求較嚴謹，卻也磨練出您紮實的處事底氣，懂得謙遜請益反能得其重用。',
    },
  },
  科: {
    title: '生年化科（貴人・聲望與解厄處）',
    role: '代表您一生最顯氣質、口碑、專業名聲與逢凶化吉的貴人所在，遇卡關時往往由此得解。',
    byPalace: {
      命宮: '落於命宮，氣質文雅端方、重視信用與自我修養，天生自帶好口碑與溫潤貴人運。',
      兄弟: '落於兄弟宮，手足與身邊摯友多為明理雅士，遇見難題時常能成為您最貼心的軍師與依靠。',
      夫妻: '落於夫妻宮，伴侶重視氣質涵養與溝通禮節，彼此相敬如賓，是頗具書卷氣與默契的良善互動。',
      子女: '落於子女宮，與子女、學生緣分清雅，利於教育傳承、文化創作與細緻有質感的副業經營。',
      財帛: '落於財帛宮，財源穩健清明，憑藉專業資格、著作口碑或長久信用生財，平穩無大起大落。',
      疾厄: '落於疾厄宮，具備極佳的解厄康復氣機，平時懂得養生保健，有小恙亦容易遇見良醫良方。',
      遷移: '落於遷移宮，出外名聲清譽佳，非常利於跨界發表、建立個人品牌與遇見賞識您的伯樂貴人。',
      交友: '落於交友宮，身邊多匯聚斯文講理之益友與優質客戶，待人以禮自能收穫源源不絕的轉介紹。',
      官祿: '落於官祿宮，工作重視專業度與美譽度，極利於學術、顧問、美學、教育或建立受人敬重的代表作。',
      田宅: '落於田宅宮，居家環境偏重整潔雅致與人文氛圍，家風清正平和，住得舒心自然家運安穩。',
      福德: '落於福德宮，精神修養高、情緒調節力佳，閱讀、藝術與靜心生活能為您帶來源源不絕的清明智慧。',
      父母: '落於父母宮，長輩與師長多開明講理，求學與專業進修運佳，容易因好形象而獲得官方或體制肯定。',
    },
  },
  忌: {
    title: '生年化忌（執著・功課與收斂處）',
    role: '化忌絕非單純凶象，而是您內心最在意、最執著、也最需要用耐心修煉與守成收斂的人生功課。',
    byPalace: {
      命宮: '落於命宮，自我要求高、常暗自承擔過多責任，有時容易跟自己較勁；學會放寬標準、善待自己，執著反成深耕定力。',
      兄弟: '落於兄弟宮，對貼身人際與資金儲備較容易掛心，與平輩合作宜將帳目權責寫清楚，留出禮貌距離更長久。',
      夫妻: '落於夫妻宮，對感情極為看重而容易患得患失，或對伴侶付出過深；放慢期待、把重心分一半回自己身上，情路反倒舒順。',
      子女: '落於子女宮，容易為晚輩、學生或合夥細節操心不休；學會適度放手信任，並在合夥事務上事先立明規矩。',
      財帛: '落於財帛宮，對金錢安全感極為重視，賺得踏實而花得謹慎；切忌因焦慮而亂碰高風險投資，穩健守財自能聚沙成塔。',
      疾厄: '落於疾厄宮，提醒您平日切莫積鬱過勞，情緒與作息最直接反映於身體；養成規律作息與舒心習慣便是最好護身符。',
      遷移: '落於遷移宮，初入陌生環境易帶防備或勞心奔波，在外凡事提前準備、留意細節與交通節奏，穩紮穩打即可安然無虞。',
      交友: '落於交友宮，對人重情卻也容易因錯付而傷神；社交貴精不貴多，慎選品格端正者深交，不輕易與人發生金錢借貸。',
      官祿: '落於官祿宮，對工作極度負責、容易投入過深而忘記休息；專注於單一長線專業反而能磨出旁人難以企及的真功夫。',
      田宅: '落於田宅宮，十分在意家宅安穩與資產歸屬，往往為家庭付出良多；置產與簽約務必反覆審核條款，居家保持清爽明亮最助聚氣。',
      福德: '落於福德宮，心思細膩、容易在夜深時反覆思量瑣事；為自己保留每日放空與靜心片刻，心念鬆開則萬般好運隨之而來。',
      父母: '落於父母宮，與長輩或上司溝通易有觀念落差，文書合約也須多加複核；以柔和耐心取代正面頂撞，反能化阻力為歷練。',
    },
  },
};

// 其餘六宮各自核心職能主題
const SECONDARY_PALACE_FOCUS = {
  兄弟: { theme: '手足情誼、平輩助力與日常現金流儲備', tip: '與貼身夥伴或手足往來貴在清清爽爽，並養成穩定的備用金儲蓄習慣。' },
  子女: { theme: '晚輩緣分、教學傳承、創意展現與合夥細節', tip: '對晚輩與合夥事務以溫和引導配合明確規矩，最能長保和順。' },
  疾厄: { theme: '體質底蘊、壓力承載與情緒舒緩節奏', tip: '把規律作息、均衡飲食與情緒釋放落實在每一天，就是最上乘的養生。' },
  交友: { theme: '人脈磁場、客戶結構與同業協作關係', tip: '交友重質不重量，與言行一致、品格端方者並肩同行最能相互成就。' },
  田宅: { theme: '家宅安穩、不動產規劃與長期資產財庫', tip: '保持居家明亮整潔與空氣流通，置產或長線儲備宜求穩不求急。' },
  父母: { theme: '長輩緣分、上司關係、求學考試與文書信用', tip: '對長上保持謙和有禮，凡涉及重要文書與簽署務必逐條細閱。' },
};

// 五行局氣質與平衡建議
const BUREAU_ADVICE = {
  水: {
    trait: '水二局，氣機靈動通透、悟性與適應力佳，善於順勢而為、以柔克剛。',
    balance: '日常宜防思緒過於發散，空間與日常配件可適量點綴溫潤「大地明黃（土）」或「青綠正色（木）」，助益收斂定心、穩健生發。',
  },
  木: {
    trait: '木三局，氣機條達向上、重仁厚與長線成長，如良木扎根愈深愈見枝繁葉茂。',
    balance: '日常宜防過度操心求全，適度搭配「朱紅暖色（火）」舒展才華，或以「玄青深藍（水）」靜心涵養，節奏將更為從容。',
  },
  金: {
    trait: '金四局，氣機清明果斷、重秩序原則與專業標準，做事俐落講究分寸。',
    balance: '日常宜防過於緊繃硬朗，適量運用「玄青深藍（水）」柔化鋒芒，或搭配「大地明黃（土）」厚植底氣，剛柔並濟最顯格局。',
  },
  土: {
    trait: '土五局，氣機厚實穩重、講誠信且能承載重任，屬於大器晚成、越沉越穩的格局。',
    balance: '日常宜防顧慮過多而步調偏慢，適度搭配「月白鎏金（金）」提升決斷清晰度，或「朱紅暖色（火）」提振行動熱度。',
  },
  火: {
    trait: '火六局，氣機明朗熱忱、行動力與感染力強，凡事起勢迅速而具光彩。',
    balance: '日常宜防急躁耗神，適度搭配「大地明黃（土）」沉澱能量，或以「玄青深藍（水）」平衡火氣，方能亮得溫潤而長久。',
  },
};

function getPalaceRatingTag(score) {
  if (score >= 86) return '氣勢上佳';
  if (score >= 78) return '穩健順遂';
  if (score >= 70) return '平實有度';
  return '宜修宜守';
}

function buildAuxModifierText(palace) {
  const parts = [];
  const luckyNames = palace.lucky.map((s) => s.name);
  const shaNames = palace.sha.map((s) => s.name);
  const miscNames = palace.misc.map((s) => s.name);

  if (luckyNames.length > 0) {
    const hasFuBi = luckyNames.includes('左輔') || luckyNames.includes('右弼');
    const hasChangQu = luckyNames.includes('文昌') || luckyNames.includes('文曲');
    const hasKuiYue = luckyNames.includes('天魁') || luckyNames.includes('天鉞');
    const hasLuMa = luckyNames.includes('祿存') || luckyNames.includes('天馬');
    const notes = [];
    if (hasFuBi) notes.push('輔弼相佐、易得團隊與夥伴實質支援');
    if (hasChangQu) notes.push('文星增輝、談吐條理與審美底蘊出眾');
    if (hasKuiYue) notes.push('魁鉞貴氣臨宮、關鍵節點易遇明理長上提攜');
    if (hasLuMa) notes.push('祿馬引動、資源流通與主動拓展收穫更顯');
    parts.push(`同宮會見吉星「${luckyNames.join('、')}」，${notes.join('，')}。`);
  }

  if (shaNames.length > 0) {
    const hasYangTuo = shaNames.includes('擎羊') || shaNames.includes('陀羅');
    const hasHuoLing = shaNames.includes('火星') || shaNames.includes('鈴星');
    const hasKongJie = shaNames.includes('地空') || shaNames.includes('地劫');
    const notes = [];
    if (hasYangTuo) notes.push('處事須防急切碰撞或反覆拖延，先定規矩再動作最穩');
    if (hasHuoLing) notes.push('偶有突發節奏變化，遇事沉住氣反而能化急為機');
    if (hasKongJie) notes.push('思維跳脫具獨特創意，惟落實與財務規劃務必留妥安全餘裕');
    parts.push(`兼見煞星「${shaNames.join('、')}」磨礪，提醒您${notes.join('；')}。`);
  }

  if (miscNames.includes('紅鸞') || miscNames.includes('天喜')) {
    const hit = miscNames.filter((n) => n === '紅鸞' || n === '天喜').join('、');
    parts.push(`並見「${hit}」添彩，此宮位人緣喜氣與親和力相對柔和討喜。`);
  }

  const sihuaHits = [...palace.majors, ...palace.lucky].filter((s) => s.natalHua);
  if (sihuaHits.length > 0) {
    const labels = sihuaHits.map((s) => `${s.name}化${s.natalHua}`).join('、');
    parts.push(`本宮帶有生年「${labels}」，為一生牽動較深的關鍵焦點。`);
  }

  return parts.join('');
}

function buildSinglePalaceReport(palace, chart) {
  const oppPalace = chart.palaces[palace.sanfang.opposite];
  const isEmpty = palace.majors.length === 0;
  const effMajors = isEmpty ? oppPalace.majors : palace.majors;
  const effectiveStarsLabel = isEmpty
    ? `無主星（借對宮${oppPalace.name}：${effMajors.map((s) => s.name).join('、') || '調和'}）`
    : palace.majors.map((s) => `${s.name}(${s.brightness})`).join('、');

  const pName = palace.name;
  const isCoreSix = ['命宮', '夫妻', '財帛', '官祿', '遷移', '福德'].includes(pName);

  const paragraphs = [];

  if (isEmpty) {
    paragraphs.push(
      `本宮位處「${palace.ganzhi}」而無正曜坐守，依正統紫微法則借對宮「${oppPalace.name}（${oppPalace.ganzhi}）」之「${effMajors.map((s) => s.name).join('、')}」為用，代表您在此面向可塑性與環境彈性高，外在舞台與互動對象對您影響甚深。`
    );
  } else if (effMajors.length === 2) {
    const s1 = effMajors[0];
    const s2 = effMajors[1];
    paragraphs.push(
      `本宮坐落「${palace.ganzhi}」，由「${s1.name}（${s1.brightness}）」與「${s2.name}（${s2.brightness}）」雙星同守，融合兩股星性特質，層次較為豐富立體。`
    );
  } else if (effMajors.length === 1) {
    const s1 = effMajors[0];
    const bNote = ['廟', '旺'].includes(s1.brightness)
      ? '星輝明亮得位，正面特質容易充分發揮'
      : ['得', '利', '平'].includes(s1.brightness)
        ? '氣勢平穩有序，宜循序漸進厚積實力'
        : '星性偏於內斂磨礪，愈能沉心打磨基本功，中後期愈見回甘';
    paragraphs.push(
      `本宮坐落「${palace.ganzhi}」，由「${s1.name}（${s1.brightness}）」獨坐主事，${bNote}。`
    );
  }

  if (isCoreSix) {
    effMajors.forEach((s) => {
      const prof = STAR_PROFILES[s.name];
      if (prof) {
        const key = pName === '命宮' ? 'ming' : pName;
        paragraphs.push(prof[key] || prof.other);
      }
    });
  } else {
    const sec = SECONDARY_PALACE_FOCUS[pName];
    if (sec) {
      paragraphs.push(`此宮主司「${sec.theme}」。`);
    }
    effMajors.forEach((s) => {
      const prof = STAR_PROFILES[s.name];
      if (prof) {
        paragraphs.push(`以「${s.name}（${prof.epithet}）」觀之：${prof.other}`);
      }
    });
  }

  const auxText = buildAuxModifierText(palace);
  if (auxText) paragraphs.push(auxText);

  if (palace.isShen && !palace.isMing) {
    paragraphs.push(`且您的「身宮」正落於此，代表中年後的人生重心與成就感將特別聚焦於「${pName}」一脈。`);
  }

  // 具體行動建議
  let advice = '';
  if (isCoreSix) {
    const baseAdvice = {
      命宮: '守住自身核心特質之餘，適度修潤盲點、廣結良師益友，格局自會隨歲月愈發寬厚。',
      夫妻: '長遠情誼重在雙向理解與分寸尊重，把心裡話說得溫和清楚，勝過反覆猜測。',
      財帛: '財務安穩貴在「開源有道、守財有帳」，將主力資產與彈性資金分層管理最為踏實。',
      官祿: '深耕可累積複利的專業主軸，同時建立可複製的交付標準，實力到位自然水到渠成。',
      遷移: '在外展現溫厚與專業信譽，把握跨界交流契機，慎選志同道合者長期同行。',
      福德: '每日為自己留一段安靜清朗的留白時光，心神安頓則外在福澤自會綿長。',
    }[pName];
    advice = palace.sha.length > 0
      ? `${baseAdvice} 因本宮帶有煞星磨礪，推進要務前多留一道緩衝與覆核，即可從容避險。`
      : baseAdvice;
  } else {
    advice = SECONDARY_PALACE_FOCUS[pName]?.tip || '秉持誠信溫厚之心經營，自能維持安穩順遂。';
  }

  return {
    name: pName,
    branchIdx: palace.branchIdx,
    branch: palace.branch,
    ganzhi: palace.ganzhi,
    score: palace.score,
    ratingTag: getPalaceRatingTag(palace.score),
    isMing: palace.isMing,
    isShen: palace.isShen,
    isEmpty,
    effectiveStarsLabel,
    summary: paragraphs.join(''),
    advice,
  };
}

// 大限十年運勢詳批
function buildDayunReport(chart, dayunObj) {
  const dy = dayunObj || chart.currentDayun;
  const p = chart.palaces[dy.branchIdx];
  const opp = chart.palaces[p.sanfang.opposite];
  const effMajors = p.majors.length > 0 ? p.majors : opp.majors;
  const starNames = effMajors.map((s) => s.name).join('、') || '平和';
  const sihua = dy.sihua;

  const focusMap = {
    命宮: '自我定位重塑與人生核心根基奠定',
    兄弟: '貼身團隊整合、平輩協作與現金流穩健累積',
    夫妻: '感情婚姻定調、重要合夥結盟與生活角色轉變',
    子女: '創意延伸、教學傳承、新合作布局與家庭新氣象',
    財帛: '財務結構升級、開源節流與資產厚植',
    疾厄: '身心調養修復、工作節奏重整與內在底蘊沉澱',
    遷移: '舞台向外擴展、跨區發展與能見度大幅提升',
    交友: '人脈圈層升級、客戶口碑累積與慎選同行夥伴',
    官祿: '事業主軸突破、專業地位確立與核心作品打造',
    田宅: '安居置產規劃、家業穩固與長期財庫充實',
    福德: '心境昇華沉澱、生活美學追求與精神視野開展',
    父母: '專業進修深造、文書信用積累與爭取長上提攜',
  };

  const levelTone = p.score >= 82
    ? '此十年整體氣勢開朗順遂，屬大有可為之黃金運程，宜把握契機穩步擴大格局。'
    : p.score >= 73
      ? '此十年節奏平穩紮實，重在依序累積專業與信用，一分耕耘便有一分厚實回報。'
      : '此十年偏向淬鍊與重整之運，凡事宜先固本守成、控制風險邊界，厚積實力以待下一階段騰飛。';

  const summary = `本步大限行經「${dy.ganzhi}」之原局【${dy.palaceName}】（虛歲 ${dy.startAge} 至 ${dy.endAge} 歲，西元 ${dy.startYear} 至 ${dy.endYear} 年），以「${starNames}」為主調，核心課題聚焦於「${focusMap[dy.palaceName] || '階段穩步耕耘'}」。${levelTone}`;

  const sihuaNote = `大限天干「${dy.stem}」引動十年四化：${sihua.祿}化祿（資源順手處）、${sihua.權}化權（主動突破處）、${sihua.科}化科（貴人解厄處）、${sihua.忌}化忌（最須留意與收斂守成之處）。`;

  return {
    title: `${dy.startAge}–${dy.endAge} 歲大限｜${dy.ganzhi}（原局${dy.palaceName}）`,
    yearsText: `西元 ${dy.startYear}–${dy.endYear} 年`,
    score: p.score,
    ratingTag: getPalaceRatingTag(p.score),
    summary,
    sihuaNote,
    sihua,
    branchIdx: dy.branchIdx,
  };
}

// 流年年度氣機詳批
function buildLiunianReport(chart) {
  const ln = chart.liunian;
  const p = ln.palace;
  const opp = chart.palaces[p.sanfang.opposite];
  const effMajors = p.majors.length > 0 ? p.majors : opp.majors;
  const starNames = effMajors.map((s) => s.name).join('、') || '平和';

  const luObj = ln.sihua.find((x) => x.type === '祿');
  const quanObj = ln.sihua.find((x) => x.type === '權');
  const keObj = ln.sihua.find((x) => x.type === '科');
  const jiObj = ln.sihua.find((x) => x.type === '忌');

  const posture = p.score >= 82
    ? '年度順風・宜積極落實'
    : p.score >= 73
      ? '平穩推進・宜按步深耕'
      : '蓄勢修整・宜守界防微';

  const summary = `${ln.year} 歲次「${ln.pillar}（肖${ln.zodiac}）」，您今年虛歲 ${ln.xuAge} 歲，流年命宮落於「${p.ganzhi}」之原局【${p.name}】，由「${starNames}」值年引動，年度總體基調為「${posture}」。`;

  const sihuaDetails = [
    `流年化祿（${luObj.star}入原局${luObj.palaceName}）：今年最容易順勢得財、得人和與遇見良機的方向，宜主動耕耘把握。`,
    `流年化權（${quanObj.star}入原局${quanObj.palaceName}）：今年最具主導力與執行魄力之處，適合定調目標、承擔要事。`,
    `流年化科（${keObj.star}入原局${keObj.palaceName}）：今年貴人運、專業口碑與逢凶化吉的助力來源，遇猶豫時宜由此借力。`,
    `流年化忌（${jiObj.star}入原局${jiObj.palaceName}）：今年最須放慢腳步、核對細節與守住界線的宮位，切忌急躁或過度執著。`,
  ];

  return {
    year: ln.year,
    pillar: ln.pillar,
    xuAge: ln.xuAge,
    palaceName: p.name,
    ganzhi: p.ganzhi,
    score: p.score,
    posture,
    summary,
    sihuaDetails,
    branchIdx: p.branchIdx,
  };
}

/**
 * 產出完整《品心美學・正統正規紫微斗數》深度詳批報告
 */
export function buildZiweiFullReport(chart, selectedDayunIdx = null) {
  if (!chart) return null;
  const seed = `${chart.caseId}|${chart.liunian.year}`;

  const mingP = chart.mingPalace;
  const oppMing = chart.palaces[mingP.sanfang.opposite];
  const effMingMajors = mingP.majors.length > 0 ? mingP.majors : oppMing.majors;
  const primaryStar = effMingMajors[0]?.name || '紫微';
  const primaryProfile = STAR_PROFILES[primaryStar] || STAR_PROFILES['紫微'];
  const mainPattern = chart.patterns[0];

  const bureauInfo = BUREAU_ADVICE[chart.bureau.el] || BUREAU_ADVICE['土'];
  const shenAnalysis = SHEN_PALACE_COPY[chart.shenPalace.name] || SHEN_PALACE_COPY['命宮'];

  // 整體方向定調
  const coreAvg = Math.round(
    (chart.palacesByOrder[0].score +
      chart.palacesByOrder[4].score +
      chart.palacesByOrder[8].score +
      chart.palacesByOrder[6].score) / 4
  );

  let directionTag = '穩健厚積・循序成局';
  if (coreAvg >= 84) directionTag = '星輝得位・大器可展';
  else if (coreAvg >= 77) directionTag = '中正明朗・穩步致遠';
  else if (coreAvg >= 71) directionTag = '外柔內剛・深耕見功';
  else directionTag = '淬鍊成器・固本後發';

  const headline = `${chart.bureau.name}・${primaryStar}主軸`;

  const overview = [
    `您的命盤為「${chart.yinYangGender}・${chart.bureau.name}（命宮納音${chart.mingNayin}）」，命主為「${chart.mingZhu}」、身主為「${chart.shenZhu}」。`,
    `本命坐落於「${mingP.ganzhi}」，${mingP.majors.length > 0 ? `由「${chart.mingMainNames}」主掌命軸` : `屬命無正曜而借對宮「${oppMing.majors.map((s) => s.name).join('、')}」為用`}，整體格局呈現「${mainPattern.name}」。`,
    `${bureauInfo.trait}${mainPattern.desc}`,
  ].join('');

  // 生年四化詳解清單
  const natalSihuaList = chart.natalSihua.map((item) => {
    const meta = SIHUA_MEANING[item.type];
    return {
      type: item.type,
      star: item.star,
      palaceName: item.palaceName,
      branch: item.branch,
      title: `${item.star}化${item.type}・入${item.palaceName}（${item.branch}）`,
      badge: meta.title,
      body: `${meta.role}${meta.byPalace[item.palaceName] || ''}`,
    };
  });

  // 十二宮全套詳批
  const palaceReports = chart.palacesByOrder.map((p) => buildSinglePalaceReport(p, chart));

  // 指定（或當前）大限與流年詳批
  const dyIdx = selectedDayunIdx !== null && chart.dayunList[selectedDayunIdx]
    ? selectedDayunIdx
    : chart.currentDayunIdx;
  const dayunReport = buildDayunReport(chart, chart.dayunList[dyIdx]);
  const liunianReport = buildLiunianReport(chart);

  // 分享圖卡精華指引句（簡潔溫潤、極具收藏價值）
  const firstSentence = (primaryProfile.ming || '').split('；')[0].split('。')[0];
  const shareTakeaway = firstSentence
    ? `${firstSentence}；${chart.shenPalace.name === '命宮' ? '一生主見篤定，深耕主軸自有厚福。' : `後天身居${chart.shenPalace.name}，宜以此為長遠重心。`}`
    : `${mainPattern.name}，守正深耕、順勢而行自能成其大器。`;

  const warmClosing = pickBySeed([
    '紫微斗數非為宿命定論，而在於照見星曜結構與歲運節律；知所長而發揮之、察所慎而防範之，人生之路自會愈走愈清明踏實。',
    '星辰列位映照的是您的天賦底色與時序節奏，願這份正統正規的命盤詳批，陪伴您在關鍵轉折處多一分從容定心與篤定方向。',
    '命盤是地圖，行路在人心；懂得順著自身五行局與大限步調耕耘，便能在順境中厚積福澤、在平緩處涵養底氣。',
  ], seed);

  return {
    headline,
    directionTag,
    coreAvg,
    overview,
    shenPalaceAnalysis: shenAnalysis,
    fiveElementAdvice: `${bureauInfo.trait}${bureauInfo.balance}`,
    natalSihuaList,
    palaceReports,
    dayunReport,
    liunianReport,
    shareTakeaway,
    warmClosing,
  };
}

/**
 * 匯出純文字完整正統紫微斗數詳批底稿（供客人複製存檔）
 */
export function formatZiweiTextReport(chart, report) {
  if (!chart || !report) return '';
  const lines = [
    '【品心美學・正統正規紫微斗數全盤詳批】',
    `陽曆（國曆）：${chart.solarText}｜${chart.input.genderLabel}`,
    `陰曆（農曆）：${chart.lunar.fullText}（屬${chart.lunar.zodiac}）`,
    `基本格局：${chart.yinYangGender}｜${chart.bureau.name}（${chart.mingNayin}）｜命主：${chart.mingZhu}｜身主：${chart.shenZhu}`,
    `命宮（${chart.mingPalace.ganzhi}）：${chart.mingMainNames}`,
    `身宮所在：${chart.shenPalace.name}（${chart.shenPalace.ganzhi}）`,
    `方向定調：${report.directionTag}（三方四正均分 ${report.coreAvg} 分）`,
    '------------------------------------',
    '【一、命盤總評與經典格局】',
    report.overview,
    ...chart.patterns.map((pt) => `・${pt.name}：${pt.desc}`),
    '',
    '【二、身宮後天歸宿】',
    report.shenPalaceAnalysis,
    '',
    '【三、生年四化落宮詳解】',
    ...report.natalSihuaList.map((s) => `・${s.title}：${s.body}`),
    '',
    '【四、當前十年大限與流年指引】',
    `${report.dayunReport.title}（${report.dayunReport.yearsText}｜${report.dayunReport.score}分）：`,
    report.dayunReport.summary,
    report.dayunReport.sihuaNote,
    '',
    `${report.liunianReport.year} 年（${report.liunianReport.pillar}・虛歲 ${report.liunianReport.xuAge} 歲｜${report.liunianReport.posture}）：`,
    report.liunianReport.summary,
    ...report.liunianReport.sihuaDetails.map((d) => `・${d}`),
    '',
    '【五、正統十二宮完整詳批】',
    ...report.palaceReports.map(
      (p) => `■ ${p.name}（${p.ganzhi}｜${p.score}分・${p.ratingTag}）｜${p.effectiveStarsLabel}\n${p.summary}\n建議：${p.advice}`
    ),
    '',
    '【六、五行局調頻建議與定心語】',
    report.fiveElementAdvice,
    report.warmClosing,
    '------------------------------------',
    '※ 品心美學・彭品心（紫墨老師）官方網站｜www.pengpinxin.com/ziwei',
  ];
  return lines.join('\n');
}
