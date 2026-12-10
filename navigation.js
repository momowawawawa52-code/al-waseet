(() => {
  "use strict";
  const app = document.getElementById("app");
  if (!app) return;
  const homeMarkup = app.innerHTML;

  // Each level contains its real next level; leaves lead to the approved-opportunities list.
  let tree = {
    "المقاولات": [
      {name:"الأعمال التمهيدية وتجهيز المواقع",icon:"🚜",children:[
        {name:"المساحة وتجهيز الموقع",icon:"📐",children:[{name:"رفع مساحي وتوقيع محاور",icon:"📍"},{name:"تسوية وتجهيز الموقع",icon:"🚜"},{name:"أسوار مؤقتة ومرافق الموقع",icon:"🚧"},{name:"طرق مؤقتة وتجهيزات الموقع",icon:"🛣️"}]},
        {name:"الحفر والردم والإحلال",icon:"⛏️",children:[{name:"حفر عام وحفر أساسات",icon:"⛏️"},{name:"ردم وإحلال تربة",icon:"🪨"},{name:"دمك واختبارات كثافة",icon:"🚜"},{name:"نقل ناتج الحفر",icon:"🚛"}]},
        {name:"سند جوانب الحفر ونزح المياه",icon:"🏗️",children:[{name:"سند جوانب الحفر",icon:"🏢"},{name:"خوازيق وسند مؤقت",icon:"🏗️"},{name:"نزح المياه الجوفية",icon:"💧"},{name:"تخفيض منسوب المياه",icon:"🌊"}]},
        {name:"الهدم والإزالة",icon:"♻️",children:[{name:"هدم كلي وجزئي",icon:"🏚️"},{name:"تكسير وإزالة خرسانة",icon:"🧱"},{name:"فك وإزالة منشآت معدنية",icon:"🔩"},{name:"رفع وفرز ونقل المخلفات",icon:"🚛"}]},
        {name:"الخوازيق والأساسات العميقة",icon:"🏗️",children:[{name:"خوازيق خرسانية",icon:"🧱"},{name:"خوازيق حفر وصب بالموقع",icon:"🏗️"},{name:"خوازيق معدنية",icon:"🔩"},{name:"اختبارات الخوازيق",icon:"🧪"}]}
      ]},
      {name:"الأعمال الإنشائية",icon:"🏗️",children:[
        {name:"أعمال الخرسانة",icon:"🧱",children:[{name:"خرسانة عادية",icon:"🧱"},{name:"خرسانة مسلحة",icon:"🏢"},{name:"خرسانة جاهزة ومضخوخة",icon:"🚚"},{name:"صب ومعالجة الخرسانة",icon:"🚧"},{name:"خرسانة سابقة الصب",icon:"🏗️"},{name:"منشآت خرسانية خاصة",icon:"🏭"}]},
        {name:"حديد التسليح",icon:"🔩",children:[{name:"تقطيع وتشكيل حديد التسليح",icon:"🔩"},{name:"تركيب وربط حديد التسليح",icon:"🏗️"},{name:"شبك تسليح",icon:"▦"},{name:"وصلات ميكانيكية وحديد خاص",icon:"⚙️"}]},
        {name:"الشدات والنجارة المسلحة",icon:"🪚",children:[{name:"شدات خشبية",icon:"🪵"},{name:"شدات معدنية",icon:"🔩"},{name:"شدات وأنظمة تسلق",icon:"🏗️"},{name:"فك وتركيب الشدات",icon:"🛠️"}]},
        {name:"أعمال المباني والقواطيع",icon:"🧱",children:[{name:"مباني طوب أحمر",icon:"🧱"},{name:"مباني بلوك أسمنتي",icon:"🧱"},{name:"مباني طوب أبيض وAAC",icon:"🏢"},{name:"قواطيع داخلية",icon:"🧱"},{name:"مباني مقاومة للحريق",icon:"🔥"}]},
        {name:"الأعمال المدنية للمنشآت الخاصة",icon:"🏭",children:[{name:"قواعد وميدات",icon:"🏗️"},{name:"خزانات وأحواض خرسانية",icon:"🛢️"},{name:"قنوات وغرف خرسانية",icon:"🧱"},{name:"أعمال خرسانية صناعية",icon:"🏭"}]}
      ]},
      {name:"التشطيبات",icon:"🪜",children:[
        {name:"المحارة واللياسة",icon:"🛠️",children:[{name:"محارة داخلية",icon:"🏠"},{name:"محارة خارجية",icon:"🏢"},{name:"طرطشة وبؤج وأوتار",icon:"🧱"},{name:"معالجة وترميم المحارة",icon:"🛠️"}]},
        {name:"الجبس بورد والأسقف والقواطيع",icon:"⬜",children:[{name:"أسقف جبس بورد",icon:"⬜"},{name:"قواطيع وحوائط جبس بورد",icon:"🧱"},{name:"أسقف معدنية ومربعات",icon:"▦"},{name:"كرانيش وديكورات جبسية",icon:"✨"},{name:"أسقف صوتية وماصة للصوت",icon:"🔇"}]},
        {name:"الأرضيات والسيراميك والبورسلين",icon:"◻️",children:[{name:"سيراميك أرضيات وحوائط",icon:"◻️"},{name:"بورسلين",icon:"⬜"},{name:"موزايكو وإنترلوك",icon:"▦"},{name:"باركيه وأرضيات خشبية",icon:"🪵"},{name:"SPC وLVT وفينيل",icon:"⬛"},{name:"أرضيات إيبوكسي وصناعية",icon:"🧪"}]},
        {name:"الرخام والجرانيت والأحجار",icon:"🪨",children:[{name:"رخام أرضيات وحوائط",icon:"🪨"},{name:"جرانيت",icon:"🪨"},{name:"سلالم ودرج",icon:"🪜"},{name:"واجهات حجر طبيعي وصناعي",icon:"🏢"},{name:"جلي وتلميع",icon:"✨"}]},
        {name:"الدهانات والكسوات والديكورات",icon:"🎨",children:[{name:"دهانات داخلية وخارجية",icon:"🖌️"},{name:"دهانات إيبوكسي وصناعية",icon:"🧪"},{name:"ورق حائط وبدائل ديكور",icon:"🖼️"},{name:"كسوات حوائط وألواح ديكورية",icon:"🪵"},{name:"ديكورات وأعمال خاصة",icon:"✨"}]},
        {name:"الأبواب والنجارة والأعمال الخشبية",icon:"🚪",children:[{name:"أبواب وحلوق خشبية",icon:"🚪"},{name:"مطابخ ووحدات خشبية",icon:"🍽️"},{name:"كسوات وديكورات خشبية",icon:"🪵"},{name:"HPL والقشرة",icon:"🪚"},{name:"أعمال نجارة الموقع",icon:"🔨"}]},
        {name:"الألوميتال والزجاج والواجهات",icon:"🪟",children:[{name:"شبابيك وأبواب ألوميتال",icon:"🪟"},{name:"واجهات زجاجية وستركشر",icon:"🏬"},{name:"زجاج سيكوريت ومرايا",icon:"🪞"},{name:"كلادينج وACP",icon:"🏢"},{name:"UPVC",icon:"🪟"}]},
        {name:"الأعمال المعدنية المعمارية",icon:"🔩",children:[{name:"أبواب وشبابيك حديد",icon:"🚪"},{name:"درابزين وسلالم معدنية",icon:"🪜"},{name:"ستانلس ستيل",icon:"🔩"},{name:"مظلات وسواتر وبرجولات",icon:"⛱️"}]},
        {name:"العزل وحماية المباني",icon:"💧",children:[{name:"عزل مائي للأسطح والحمامات",icon:"💧"},{name:"عزل حراري",icon:"🌡️"},{name:"عزل صوتي",icon:"🔇"},{name:"عزل أساسات وبدرومات",icon:"🏢"},{name:"حقن ومعالجة الشروخ",icon:"🛠️"}]},
        {name:"الأعمال الصحية المعمارية",icon:"🚿",children:[{name:"تركيب أطقم صحية",icon:"🚽"},{name:"خلاطات وإكسسوارات",icon:"🚰"},{name:"كبائن شاور وزجاج حمامات",icon:"🚿"},{name:"وحدات ومستلزمات حمامات",icon:"🛁"}]}
      ]},
      {name:"الأعمال الكهروميكانيكية",icon:"⚙️",children:[
        {name:"الكهرباء والقوى والإنارة",icon:"⚡",children:[{name:"تمديدات وكابلات",icon:"🔌"},{name:"لوحات توزيع وتحكم",icon:"🎛️"},{name:"إنارة داخلية وخارجية",icon:"💡"},{name:"تأريض وحماية من الصواعق",icon:"⚡"},{name:"محولات ومهمات كهربائية",icon:"🔋"}]},
        {name:"التيار الخفيف والاتصالات والأمن",icon:"📡",children:[{name:"شبكات بيانات وإنترنت",icon:"🌐"},{name:"كاميرات مراقبة",icon:"📹"},{name:"إنذار وكشف الحريق",icon:"🚨"},{name:"أنظمة صوت واجتماعات",icon:"🔊"},{name:"تحكم دخول وسنترالات",icon:"🔐"},{name:"أنظمة أمن ومراقبة مركزية",icon:"🛡️"}]},
        {name:"السباكة وشبكات المياه والصرف",icon:"🚰",children:[{name:"شبكات تغذية المياه",icon:"💧"},{name:"شبكات الصرف الصحي",icon:"🚿"},{name:"شبكات صرف الأمطار",icon:"🌧️"},{name:"مضخات وخزانات",icon:"⚙️"},{name:"معالجة وتنقية المياه",icon:"🧪"}]},
        {name:"التكييف والتبريد والتهوية",icon:"❄️",children:[{name:"تكييف منفصل ومركزي",icon:"❄️"},{name:"Chiller وVRF",icon:"⚙️"},{name:"مجاري هواء ودكت",icon:"🌬️"},{name:"تهوية وسحب دخان",icon:"💨"},{name:"عزل مجاري الهواء",icon:"🔧"}]},
        {name:"مكافحة الحريق",icon:"🧯",children:[{name:"شبكات رش آلي",icon:"🚿"},{name:"خراطيم وحنفيات حريق",icon:"🧯"},{name:"مضخات حريق",icon:"⚙️"},{name:"أنظمة إطفاء خاصة",icon:"🧪"}]},
        {name:"المصاعد وأنظمة النقل الرأسي",icon:"🛗",children:[{name:"مصاعد ركاب",icon:"🛗"},{name:"مصاعد بضائع",icon:"📦"},{name:"سلالم متحركة",icon:"↗️"},{name:"مصاعد خدمة ومنصات رفع",icon:"🏗️"}]},
        {name:"التحكم الذكي وإدارة المباني",icon:"🎛️",children:[{name:"أنظمة إدارة المباني BMS",icon:"🏢"},{name:"تحكم وإضاءة ذكية",icon:"💡"},{name:"عدادات وأنظمة قياس",icon:"📊"}]},
        {name:"الطاقة الاحتياطية والمتجددة",icon:"🔋",children:[{name:"مولدات كهرباء",icon:"⚙️"},{name:"UPS وبطاريات",icon:"🔋"},{name:"أنظمة طاقة شمسية",icon:"☀️"}]}
      ]},
      {name:"الطرق والبنية التحتية",icon:"🛣️",children:[
        {name:"الطرق والرصف والأعمال المرورية",icon:"🛣️",children:[{name:"طبقات التربة والأساس",icon:"🪨"},{name:"رصف أسفلت وخرسانة",icon:"🛣️"},{name:"إنترلوك وبردورات",icon:"▦"},{name:"تخطيط وعلامات مرورية",icon:"🚦"},{name:"حواجز وأعمال سلامة الطرق",icon:"🚧"}]},
        {name:"الكباري والأنفاق والمنشآت",icon:"🌉",children:[{name:"كباري خرسانية ومعدنية",icon:"🌉"},{name:"أنفاق وممرات",icon:"🚇"},{name:"عبارات ومنشآت تصريف",icon:"🌊"},{name:"فواصل ومساند الكباري",icon:"🏗️"}]},
        {name:"السكك الحديدية والمطارات",icon:"🚆",children:[{name:"خطوط وسكك حديدية",icon:"🚆"},{name:"إشارات وتحكم السكك",icon:"🚦"},{name:"مدارج وممرات مطارات",icon:"✈️"},{name:"ساحات ومواقف ومناطق تشغيل",icon:"🛫"}]},
        {name:"شبكات المياه والصرف ومحطات الرفع",icon:"💧",children:[{name:"خطوط وشبكات مياه",icon:"🚰"},{name:"شبكات صرف صحي",icon:"🚿"},{name:"صرف أمطار",icon:"🌧️"},{name:"خطوط طرد ومحطات رفع",icon:"⚙️"},{name:"محطات معالجة وتنقية",icon:"🧪"}]},
        {name:"شبكات الكهرباء والاتصالات الخارجية",icon:"⚡",children:[{name:"كابلات وشبكات كهرباء",icon:"🔌"},{name:"محطات ومحولات توزيع",icon:"⚡"},{name:"إنارة طرق",icon:"💡"},{name:"اتصالات وألياف ضوئية",icon:"📡"}]},
        {name:"شبكات الغاز والوقود وخطوط الأنابيب",icon:"🛢️",children:[{name:"خطوط وشبكات غاز",icon:"🛢️"},{name:"خطوط وقود ومنتجات بترولية",icon:"⛽"},{name:"محطات تنظيم وقياس",icon:"📊"},{name:"اختبارات وربط خطوط",icon:"🧪"}]},
        {name:"الأعمال البحرية والساحلية",icon:"⚓",children:[{name:"أرصفة وموانئ",icon:"⚓"},{name:"حماية الشواطئ",icon:"🌊"},{name:"تكريك وأعمال بحرية",icon:"🚢"},{name:"منشآت ومراسي بحرية",icon:"🛟"}]},
        {name:"تنسيق المواقع والري الخارجي",icon:"🌳",children:[{name:"لاندسكيب وزراعة",icon:"🌱"},{name:"شبكات ري وحدائق",icon:"💦"},{name:"أرضيات وممرات خارجية",icon:"🪨"},{name:"أسوار وبوابات الموقع",icon:"🚧"}]}
      ]},
      {name:"المنشآت المعدنية والأعمال الخاصة",icon:"🏭",children:[
        {name:"الهياكل والمنشآت المعدنية",icon:"🏗️",children:[{name:"هياكل حديدية",icon:"🔩"},{name:"جمالونات ومستودعات",icon:"🏭"},{name:"تصنيع وتركيب قطاعات",icon:"⚙️"},{name:"منشآت معدنية متعددة الطوابق",icon:"🏢"}]},
        {name:"التصنيع واللحام والأعمال المعدنية",icon:"🛠️",children:[{name:"تقطيع وتشكيل معادن",icon:"🔩"},{name:"تجميع ولحام صناعي",icon:"🛠️"},{name:"أعمال ستانلس ومعادن خاصة",icon:"⚙️"}]},
        {name:"الخزانات والأوعية وخطوط العمليات",icon:"🛢️",children:[{name:"خزانات معدنية",icon:"🛢️"},{name:"أوعية ومعدات ضغط",icon:"⚙️"},{name:"خطوط مواسير صناعية",icon:"🔧"},{name:"عزل وحماية خطوط ومعدات",icon:"🧰"}]},
        {name:"المصانع وخطوط الإنتاج",icon:"🏭",children:[{name:"أعمال مدنية للمصانع",icon:"🏗️"},{name:"تركيب معدات وخطوط إنتاج",icon:"⚙️"},{name:"فك ونقل وإعادة تركيب معدات",icon:"🚚"},{name:"تشغيل وتجارب ما قبل التسليم",icon:"🧪"}]},
        {name:"محطات الطاقة والمرافق الصناعية",icon:"⚡",children:[{name:"محطات توليد الطاقة",icon:"⚡"},{name:"محطات محولات",icon:"🔌"},{name:"غلايات ومبادلات حرارية",icon:"♨️"},{name:"أنظمة هواء مضغوط ومرافق",icon:"💨"}]},
        {name:"المنشآت الرياضية والترفيهية",icon:"🏟️",children:[{name:"حمامات سباحة",icon:"🏊"},{name:"ملاعب وأرضيات رياضية",icon:"⚽"},{name:"مدرجات ومنشآت ترفيهية",icon:"🏟️"}]}
      ]},
      {name:"التوريدات والمعدات",icon:"📦",children:[
        {name:"مواد البناء والإنشاء",icon:"🧱",children:[{name:"حديد وأسمنت وخرسانة",icon:"🏗️"},{name:"طوب وبلوك ومواد مباني",icon:"🧱"},{name:"خشب وحديد تسليح ومستلزمات شدات",icon:"🪵"},{name:"مواد عزل وكيماويات بناء",icon:"🧪"}]},
        {name:"مواد التشطيبات والواجهات",icon:"🪟",children:[{name:"جبس بورد وأسقف",icon:"⬜"},{name:"رخام وجرانيت وأحجار",icon:"🪨"},{name:"سيراميك وبورسلين",icon:"◻️"},{name:"ألوميتال وزجاج وواجهات",icon:"🪟"},{name:"دهانات ومواد لاصقة",icon:"🎨"}]},
        {name:"توريدات الكهرباء والميكانيكا",icon:"⚙️",children:[{name:"كابلات ولوحات ومهمات كهرباء",icon:"🔌"},{name:"مضخات ومحركات ومولدات",icon:"⚙️"},{name:"معدات تكييف وتهوية",icon:"❄️"},{name:"مواسير وصمامات وأدوات صحية",icon:"🚰"},{name:"معدات وأنظمة حريق",icon:"🧯"}]},
        {name:"المعدات الثقيلة ومعدات المواقع",icon:"🚜",children:[{name:"حفارات ولوادر ومعدات ترابية",icon:"🚜"},{name:"أوناش ومعدات رفع",icon:"🏗️"},{name:"معدات رصف وطرق",icon:"🛣️"},{name:"معدات خرسانة وضخ",icon:"🚚"},{name:"معدات لحام وقطع",icon:"🛠️"}]},
        {name:"السقالات والشدات وأنظمة الوصول",icon:"🪜",children:[{name:"سقالات معدنية",icon:"🪜"},{name:"شدات ودعائم",icon:"🏗️"},{name:"مصاعد ووسائل رفع مؤقتة",icon:"🛗"}]},
        {name:"تأجير المعدات والخدمات المصاحبة",icon:"🚚",children:[{name:"تأجير معدات بدون مشغل",icon:"🚜"},{name:"تأجير معدات بمشغل",icon:"👷"},{name:"نقل المعدات والآلات",icon:"🚛"},{name:"صيانة ودعم المعدات بالموقع",icon:"🔧"}]}
      ]},
      {name:"التصميم والاستشارات وإدارة المشروعات",icon:"📐",children:[
        {name:"التصميمات الهندسية",icon:"📐",children:[{name:"تصميم معماري",icon:"🏛️"},{name:"تصميم إنشائي",icon:"🏗️"},{name:"تصميم كهرباء وميكانيكا",icon:"⚙️"},{name:"تصميم طرق وبنية تحتية",icon:"🛣️"},{name:"تصميم صناعي وأنظمة خاصة",icon:"🏭"}]},
        {name:"المساحة والجسات والدراسات",icon:"📏",children:[{name:"رفع مساحي وتوقيع",icon:"📐"},{name:"GPS وTotal Station",icon:"🛰️"},{name:"جسات واختبارات تربة",icon:"🪨"},{name:"دراسات هيدرولوجية وجيوتقنية",icon:"🌊"}]},
        {name:"المكتب الفني وحصر الكميات",icon:"🧾",children:[{name:"حصر كميات ومقايسات",icon:"📋"},{name:"مستخلصات ومطالبات",icon:"🧾"},{name:"رسومات تنفيذية وShop Drawings",icon:"📐"},{name:"مراجعة مواصفات واعتمادات مواد",icon:"📑"}]},
        {name:"إدارة المشروعات والتخطيط",icon:"📅",children:[{name:"إدارة مواقع ومشروعات",icon:"👷"},{name:"تخطيط ومتابعة زمنية",icon:"📅"},{name:"إدارة عقود ومشتريات",icon:"📑"},{name:"إدارة مخاطر وتكاليف",icon:"📊"}]},
        {name:"الإشراف وضبط الجودة والسلامة",icon:"🦺",children:[{name:"إشراف هندسي",icon:"👷"},{name:"اختبارات خرسانة وحديد",icon:"🧱"},{name:"اختبارات مواد وطرق",icon:"🧪"},{name:"اختبارات تشغيل وتسليم",icon:"⚙️"},{name:"سلامة وصحة مهنية",icon:"🦺"}]},
        {name:"نمذجة معلومات البناء والتحول الرقمي",icon:"💻",children:[{name:"نمذجة BIM",icon:"🏢"},{name:"تنسيق وكشف التعارضات",icon:"🔄"},{name:"نماذج وحصر رقمي",icon:"📊"}]}
      ]},
      {name:"الصيانة والترميم والتشغيل",icon:"🔧",children:[
        {name:"ترميم وإعادة تأهيل المنشآت",icon:"🛠️",children:[{name:"معالجة شروخ وهبوط",icon:"🧱"},{name:"تدعيم وتقوية إنشائية",icon:"🏗️"},{name:"ترميم واجهات وعناصر معمارية",icon:"🏢"},{name:"إصلاح خرسانة وحماية حديد",icon:"🧰"}]},
        {name:"صيانة التشطيبات والعزل",icon:"🎨",children:[{name:"صيانة دهانات وواجهات",icon:"🖌️"},{name:"إصلاح أرضيات وكسوات",icon:"🪨"},{name:"معالجة تسربات وعزل",icon:"💧"}]},
        {name:"صيانة الأنظمة الكهروميكانيكية",icon:"⚙️",children:[{name:"صيانة كهرباء ولوحات",icon:"⚡"},{name:"صيانة تكييف وتهوية",icon:"❄️"},{name:"صيانة سباكة ومضخات",icon:"🚰"},{name:"صيانة مصاعد وأنظمة حريق",icon:"🧯"},{name:"صيانة أنظمة تحكم واتصالات",icon:"📡"}]},
        {name:"صيانة الطرق والشبكات",icon:"🛣️",children:[{name:"صيانة ورصف الطرق",icon:"🛣️"},{name:"صيانة شبكات المياه والصرف",icon:"💧"},{name:"صيانة إنارة وشبكات كهرباء",icon:"💡"},{name:"صيانة خطوط ومرافق صناعية",icon:"🛢️"}]},
        {name:"التشغيل وإدارة المرافق",icon:"🏢",children:[{name:"تشغيل مبانٍ ومرافق",icon:"🏬"},{name:"إدارة المرافق والصيانة الدورية",icon:"📋"},{name:"تشغيل محطات ومرافق خدمية",icon:"⚙️"},{name:"نظافة ما بعد الإنشاء",icon:"🧹"}]}
      ]}
    ],
    "العقارات": [
      {name:"بيع العقارات",icon:"🏠",children:[{name:"شقق سكنية",icon:"🏢",children:[{name:"شقق جاهزة",icon:"🔑"},{name:"شقق تحت الإنشاء",icon:"🏗️"}]},{name:"فيلات",icon:"🏡",children:[{name:"فيلات مستقلة",icon:"🏡"},{name:"تاون هاوس",icon:"🏘️"}]},{name:"أراضٍ",icon:"🗺️",children:[{name:"أراضٍ سكنية",icon:"📍"},{name:"أراضٍ تجارية",icon:"📍"}]}]},
      {name:"إيجار العقارات",icon:"🔑",children:[{name:"سكني",icon:"🏠",children:[{name:"شقق للإيجار",icon:"🏢"},{name:"فيلات للإيجار",icon:"🏡"}]},{name:"تجاري وإداري",icon:"🏬",children:[{name:"محلات",icon:"🏪"},{name:"مكاتب إدارية",icon:"🏢"}]}]},
      {name:"العقارات التجارية",icon:"🏬",children:[{name:"محلات",icon:"🏪",children:[{name:"بيع محلات",icon:"🛒"},{name:"إيجار محلات",icon:"🔑"}]},{name:"مكاتب ومخازن",icon:"🏢",children:[{name:"مكاتب",icon:"💼"},{name:"مخازن",icon:"📦"}]}]}
    ],
    "التجارة": [
      {name:"المنتجات والبضائع",icon:"🛍️",children:[
        {name:"مواد البناء والتشطيب",icon:"🧱",children:[{name:"حديد وأسمنت وخرسانة",icon:"🏗️"},{name:"طوب ومواد مباني",icon:"🧱"},{name:"دهانات وعزل وتشطيب",icon:"🎨"}]},
        {name:"الأجهزة والمعدات",icon:"⚙️",children:[{name:"معدات صناعية",icon:"🏭"},{name:"أجهزة كهربائية",icon:"🔌"},{name:"معدات ومستلزمات مواقع",icon:"🚜"}]},
        {name:"السلع والمنتجات العامة",icon:"📦",children:[{name:"منتجات استهلاكية",icon:"🛒"},{name:"منتجات منزلية",icon:"🏠"},{name:"منتجات مكتبية",icon:"🗂️"}]}
      ]},
      {name:"الموردون وتجار الجملة",icon:"📦",children:[
        {name:"موردو مواد البناء",icon:"🧱",children:[{name:"موردون وموزعون",icon:"📋"},{name:"مصانع ومنتجون",icon:"🏭"}]},
        {name:"موردو المعدات",icon:"🚜",children:[{name:"معدات وآلات",icon:"⚙️"},{name:"قطع غيار",icon:"🔩"}]},
        {name:"تجار الجملة والتوزيع",icon:"🚚",children:[{name:"توزيع محلي",icon:"📦"},{name:"توريد للشركات",icon:"🏢"}]}
      ]},
      {name:"التجارة الإلكترونية والتجزئة",icon:"🛒",children:[
        {name:"متاجر إلكترونية",icon:"💻",children:[{name:"متاجر متخصصة",icon:"🛍️"},{name:"بيع عبر الإنترنت",icon:"📱"}]},
        {name:"محلات ومعارض",icon:"🏬",children:[{name:"معارض ومنافذ بيع",icon:"🏪"},{name:"تجارة التجزئة",icon:"🧾"}]}
      ]},
      {name:"الفرص والشراكات التجارية",icon:"🤝",children:[
        {name:"الشراكات والاستثمار التجاري",icon:"🤝",children:[{name:"شراكات تشغيل",icon:"🏢"},{name:"شراكات توزيع",icon:"🚚"}]},
        {name:"الوكالات والامتياز التجاري",icon:"🏷️",children:[{name:"وكالات تجارية",icon:"📑"},{name:"امتياز تجاري",icon:"🏬"}]}
      ]}
    ],
    "الخدمات": [
      {name:"الخدمات الفنية والمهنية",icon:"🧰",children:[
        {name:"الصيانة والإصلاح",icon:"🔧",children:[{name:"صيانة كهرباء",icon:"⚡"},{name:"صيانة تكييف",icon:"❄️"},{name:"صيانة أجهزة ومعدات",icon:"⚙️"}]},
        {name:"التصميم والاستشارات",icon:"📐",children:[{name:"تصميم هندسي",icon:"📐"},{name:"تصميم جرافيك وهوية",icon:"🎨"},{name:"إشراف فني",icon:"🦺"}]},
        {name:"خدمات القياس والفحص",icon:"🧪",children:[{name:"معاينة وفحص فني",icon:"🔍"},{name:"اختبارات ومعايرة",icon:"📏"}]}
      ]},
      {name:"الخدمات المنزلية",icon:"🏠",children:[
        {name:"النظافة والعناية بالمكان",icon:"🧹",children:[{name:"تنظيف منازل",icon:"🧽"},{name:"تنظيف مقرات وشركات",icon:"🏢"}]},
        {name:"النقل والتجهيز المنزلي",icon:"🚚",children:[{name:"نقل أثاث",icon:"📦"},{name:"فك وتركيب أثاث",icon:"🪛"}]},
        {name:"الصيانة المنزلية",icon:"🔧",children:[{name:"سباكة منزلية",icon:"🚰"},{name:"كهرباء منزلية",icon:"💡"},{name:"نجارة وأقفال",icon:"🚪"}]}
      ]},
      {name:"خدمات الشركات والأعمال",icon:"💼",children:[
        {name:"الخدمات الإدارية والمحاسبية",icon:"🗂️",children:[{name:"إدارة وتشغيل",icon:"📋"},{name:"محاسبة ومسك دفاتر",icon:"🧾"},{name:"موارد بشرية",icon:"👥"}]},
        {name:"التسويق والإعلام",icon:"📣",children:[{name:"تسويق إلكتروني",icon:"📱"},{name:"تصوير وإنتاج محتوى",icon:"📷"},{name:"إدارة صفحات وإعلانات",icon:"📢"}]},
        {name:"الخدمات القانونية والترجمة",icon:"📑",children:[{name:"ترجمة وتحرير",icon:"🌐"},{name:"خدمات مستندات وأعمال",icon:"📄"}]}
      ]}
    ],
    "التنمية الزراعية": [
      {name:"الأراضي والاستصلاح الزراعي",icon:"🌾",children:[{name:"أراضٍ للبيع",icon:"🗺️",children:[{name:"أراضٍ مستصلحة",icon:"🌱"},{name:"أراضٍ قابلة للاستصلاح",icon:"🚜"}]},{name:"أراضٍ للإيجار",icon:"📍",children:[{name:"إيجار موسمي",icon:"🌿"},{name:"إيجار طويل الأجل",icon:"📅"}]}]},
      {name:"المحاصيل والإنتاج النباتي",icon:"🍃",children:[{name:"محاصيل حقلية",icon:"🌽",children:[{name:"قمح وذرة ومحاصيل حبوب",icon:"🌾"},{name:"محاصيل زيتية وعلفية",icon:"🌻"}]},{name:"الخضر والفاكهة",icon:"🍎",children:[{name:"إنتاج الخضر",icon:"🥬"},{name:"إنتاج الفاكهة",icon:"🍊"}]},{name:"الصوب والمشاتل",icon:"🌱",children:[{name:"صوب زراعية",icon:"🏡"},{name:"مشاتل وشتلات",icon:"🪴"}]}]},
      {name:"الإنتاج الحيواني والداجني",icon:"🐄",children:[{name:"الثروة الحيوانية",icon:"🐄",children:[{name:"تربية وتسمين",icon:"🐂"},{name:"مزارع ألبان",icon:"🥛"}]},{name:"الإنتاج الداجني",icon:"🐔",children:[{name:"مزارع دواجن",icon:"🐓"},{name:"إنتاج بيض",icon:"🥚"}]},{name:"الأعلاف ومستلزمات التربية",icon:"🌾",children:[{name:"أعلاف ومركزات",icon:"🣼"},{name:"مستلزمات مزارع",icon:"🏡"}]}]},
      {name:"الاستزراع السمكي",icon:"🐟",children:[{name:"مزارع سمكية",icon:"🐠",children:[{name:"أحواض وتربية أسماك",icon:"💧"},{name:"مستلزمات وأعلاف سمكية",icon:"📦"}]}]},
      {name:"الري والميكنة والمستلزمات",icon:"🚜",children:[{name:"الري وإدارة المياه",icon:"💧",children:[{name:"شبكات ري حديث",icon:"💦"},{name:"طلمبات وآبار",icon:"⚙️"}]},{name:"الآلات والميكنة الزراعية",icon:"🚜",children:[{name:"جرارات وحصادات",icon:"⚙️"},{name:"معدات خدمة الأرض",icon:"🛠️"}]},{name:"البذور والأسمدة والمبيدات",icon:"🌱",children:[{name:"بذور وتقاوي",icon:"🪴"},{name:"أسمدة ومحسنات تربة",icon:"🧪"},{name:"مستلزمات وقاية نبات",icon:"🛡️"}]}]}
    ],
    "الوظائف": [
      {name:"الوظائف الهندسية والفنية",icon:"📐",children:[{name:"المهندسون",icon:"👷",children:[{name:"هندسة مدنية",icon:"🏗️"},{name:"هندسة كهرباء",icon:"⚡"},{name:"هندسة ميكانيكا",icon:"⚙️"},{name:"هندسة معمارية",icon:"📐"}]},{name:"الفنيون",icon:"🧰",children:[{name:"فني موقع",icon:"🦺"},{name:"فني صيانة",icon:"🔧"},{name:"فني تشغيل",icon:"🎛️"}]}]},
      {name:"الوظائف الإدارية والمالية",icon:"🗂️",children:[{name:"الإدارة والموارد البشرية",icon:"💼",children:[{name:"مدير ومشرف",icon:"📋"},{name:"موارد بشرية",icon:"👥"}]},{name:"المحاسبة والمالية",icon:"🧾",children:[{name:"محاسب",icon:"🧮"},{name:"مراجع وأمين خزينة",icon:"💳"}]}]},
      {name:"الوظائف المهنية والحرفية",icon:"🧑‍🔧",children:[{name:"عمالة ماهرة",icon:"🛠️",children:[{name:"نجار",icon:"🪚"},{name:"حداد",icon:"🔩"},{name:"كهربائي وسباك",icon:"🔧"}]},{name:"عمالة تشغيل وإنتاج",icon:"🏭",children:[{name:"عامل إنتاج",icon:"⚙️"},{name:"مشغل معدات",icon:"🚜"}]}]},
      {name:"وظائف المبيعات وخدمة العملاء",icon:"🤝",children:[{name:"المبيعات والتسويق",icon:"📣",children:[{name:"مندوب مبيعات",icon:"🛍️"},{name:"مسوق إلكتروني",icon:"📱"}]},{name:"خدمة العملاء",icon:"🎧",children:[{name:"خدمة عملاء",icon:"☎️"},{name:"دعم فني",icon:"🖥️"}]}]},
      {name:"وظائف النقل والضيافة والزراعة",icon:"🚚",children:[{name:"النقل والقيادة",icon:"🚛",children:[{name:"سائق",icon:"🚘"},{name:"مندوب توصيل",icon:"📦"}]},{name:"الضيافة والخدمات",icon:"🏨",children:[{name:"استقبال وضيافة",icon:"🛎️"},{name:"عمال مطاعم وفنادق",icon:"🍽️"}]},{name:"الزراعة والإنتاج الحيواني",icon:"🌱",children:[{name:"عمالة زراعية",icon:"🌾"},{name:"فني مزارع",icon:"🐄"}]}]}
    ],
    "الإعلانات": [
      {name:"إعلانات الشركات والخدمات",icon:"🏢",children:[{name:"إعلانات الخدمات",icon:"📣",children:[{name:"خدمات شركات",icon:"💼"},{name:"خدمات مهنية",icon:"🧰"}]},{name:"إعلانات المنتجات",icon:"📦",children:[{name:"منتجات ومستلزمات",icon:"🛍️"},{name:"معدات وأجهزة",icon:"⚙️"}]}]},
      {name:"العروض والطلبات التجارية",icon:"🏷️",children:[{name:"العروض",icon:"🎁",children:[{name:"عروض بيع وتخفيضات",icon:"🛒"},{name:"عروض توريد",icon:"📦"}]},{name:"الطلبات",icon:"📋",children:[{name:"طلبات شراء",icon:"🧾"},{name:"طلبات توريد",icon:"🚚"}]}]},
      {name:"إعلانات العقارات والمركبات",icon:"🏠",children:[{name:"إعلانات عقارية",icon:"🏢",children:[{name:"بيع وإيجار",icon:"🔑"}]},{name:"إعلانات مركبات",icon:"🚘",children:[{name:"سيارات ومعدات نقل",icon:"🚚"}]}]}
    ],
    "المزيد": [
      {name:"أقسام إضافية",icon:"✦",children:[{name:"أقسام جديدة",icon:"📂",children:[{name:"فرص متنوعة",icon:"🔎"}]}]}
    ]
  };
  const extendedSections = {
    "السيارات والنقل":[{name:"السيارات والمركبات",icon:"🚘",children:[{name:"سيارات للبيع",icon:"🚗",children:[{name:"سيارات جديدة",icon:"🚙"},{name:"سيارات مستعملة",icon:"🚘"}]},{name:"مركبات تجارية",icon:"🚚",children:[{name:"شاحنات",icon:"🚛"},{name:"معدات نقل",icon:"🚜"}]}]},{name:"خدمات النقل",icon:"🚚",children:[{name:"نقل بضائع",icon:"📦",children:[{name:"نقل داخلي",icon:"🚛"}]},{name:"خدمات لوجستية",icon:"🧭",children:[{name:"تخزين وتوزيع",icon:"🏬"}]}]},{name:"قطع الغيار والصيانة",icon:"⚙️",children:[{name:"قطع غيار",icon:"🔩",children:[{name:"قطع غيار سيارات",icon:"🛞"}]},{name:"مراكز الصيانة",icon:"🧰",children:[{name:"صيانة دورية",icon:"🔧"}]}]}],
    "الصناعة والتوريدات":[{name:"المعدات الصناعية",icon:"🏭",children:[{name:"معدات إنتاج",icon:"⚙️",children:[{name:"معدات المصانع",icon:"🏗️"}]},{name:"خطوط الإنتاج",icon:"🛠️",children:[{name:"توريد وتركيب خطوط",icon:"🔩"}]}]},{name:"الخامات والمواد",icon:"🧱",children:[{name:"خامات صناعية",icon:"📦",children:[{name:"خامات ومكونات",icon:"🧪"}]},{name:"تعبئة وتغليف",icon:"📦",children:[{name:"مواد التعبئة",icon:"🏷️"}]}]},{name:"التصنيع والتشغيل",icon:"🔧",children:[{name:"تشغيل للغير",icon:"🏭",children:[{name:"أعمال تصنيع",icon:"⚙️"}]}]}],
    "التعليم والتدريب":[{name:"التدريب المهني",icon:"🧰",children:[{name:"تدريب فني",icon:"🔧",children:[{name:"تدريب مهني متخصص",icon:"🛠️"}]},{name:"تطوير المهارات",icon:"📈",children:[{name:"مهارات العمل",icon:"🎯"}]}]},{name:"الدورات التعليمية",icon:"📚",children:[{name:"دورات متخصصة",icon:"🎓",children:[{name:"دورات هندسية",icon:"📐"},{name:"دورات إدارية",icon:"💼"}]}]},{name:"المدارس والمراكز",icon:"🏫",children:[{name:"مراكز تعليمية",icon:"📖",children:[{name:"مراكز تدريب",icon:"📝"}]}]}],
    "الأثاث والتجهيزات":[{name:"الأثاث المنزلي",icon:"🛋️",children:[{name:"غرف ومعيشة",icon:"🛏️",children:[{name:"غرف نوم",icon:"🛌"},{name:"أثاث غرف المعيشة",icon:"🛋️"}]}]},{name:"التجهيزات المكتبية",icon:"🪑",children:[{name:"أثاث مكتبي",icon:"🗄️",children:[{name:"مكاتب وكراسي",icon:"💺"}]},{name:"تجهيز الشركات",icon:"🏢",children:[{name:"تجهيز مقرات",icon:"🧩"}]}]},{name:"الديكور والتصميم",icon:"🖼️",children:[{name:"ديكور داخلي",icon:"🎨",children:[{name:"تصميم وتنفيذ",icon:"📐"}]}]}],
    "السياحة والضيافة":[{name:"الإقامة والمنشآت",icon:"🏨",children:[{name:"فنادق ومنتجعات",icon:"🏝️",children:[{name:"حجوزات وإقامة",icon:"🛎️"}]},{name:"شاليهات ووحدات",icon:"🏡",children:[{name:"وحدات سياحية",icon:"🔑"}]}]},{name:"خدمات الضيافة",icon:"🍽️",children:[{name:"تجهيز مناسبات",icon:"🎉",children:[{name:"تنظيم فعاليات",icon:"🎤"}]},{name:"مطاعم وكافيهات",icon:"☕",children:[{name:"تجهيز وتشغيل",icon:"🍴"}]}]}]
  };

  // Keep the full catalogue visible even if the database is temporarily unavailable.
  for (const [name,nodes] of Object.entries(extendedSections)) {
    if (!tree[name]) tree[name] = nodes;
  }

  // Public Supabase client configuration. Only the publishable key is used here.
  const KOM_SUPABASE_URL = "https://zdjkjixxgsgzcxoyepss.supabase.co";
  const KOM_SUPABASE_KEY = "sb_publishable_ld_ZfDSV9zSmOwuETSRQ3A_yQo5-Nxv";
  async function loadPlatformData() {
    const headers = { apikey: KOM_SUPABASE_KEY, Authorization: "Bearer " + KOM_SUPABASE_KEY };
    try {
      const [categoryResponse, opportunityResponse] = await Promise.all([
        fetch(KOM_SUPABASE_URL + "/rest/v1/categories?select=id,parent_id,name,icon_key,sort_order,is_active&is_active=eq.true&order=sort_order.asc", {headers}),
        fetch(KOM_SUPABASE_URL + "/rest/v1/opportunities?select=id,category_id,title,description,governorate,city,site_address,work_scope,payment_terms,status,created_at&status=eq.approved&order=created_at.desc", {headers})
      ]);
      if (!categoryResponse.ok) throw new Error("تعذر تحميل الأقسام: " + categoryResponse.status);
      if (!opportunityResponse.ok) throw new Error("تعذر تحميل الفرص المعتمدة: " + opportunityResponse.status);
      const categories = await categoryResponse.json();
      const opportunities = await opportunityResponse.json();
      const byId = new Map(categories.map(item => [item.id, {...item, children:[]}]));
      const roots = [];
      for (const item of byId.values()) {
        if (item.parent_id && byId.has(item.parent_id)) byId.get(item.parent_id).children.push(item);
        else if (!item.parent_id) roots.push(item);
      }
      const sortNodes = nodes => {
        nodes.sort((a,b) => a.sort_order-b.sort_order || a.name.localeCompare(b.name,"ar"));
        nodes.forEach(node => sortNodes(node.children));
      };
      sortNodes(roots);
      const nextTree = {};
      for (const root of roots) {
        const convert = node => ({name:node.name, icon:node.icon_key || "📂", children:node.children.map(convert)});
        nextTree[root.name] = root.children.map(convert);
      }
      if (roots.length) {
        const mergeNodes = (baseNodes, incomingNodes) => {
          const merged = new Map((baseNodes || []).map(node => [node.name, {...node, children:mergeNodes(node.children, [])}]));
          for (const node of incomingNodes || []) {
            const previous = merged.get(node.name);
            merged.set(node.name, previous
              ? {...previous, ...node, children:mergeNodes(previous.children, node.children)}
              : {...node, children:mergeNodes([], node.children)});
          }
          return Array.from(merged.values());
        };
        const mergedTree = {...tree};
        for (const root of roots) {
          const databaseNodes = root.children.map(convert);
          mergedTree[root.name] = mergeNodes(tree[root.name] || [], databaseNodes);
        }
        for (const [name,nodes] of Object.entries(extendedSections)) {
          if (!mergedTree[name]) mergedTree[name] = nodes;
        }
        tree = mergedTree;
      }
      const categoryPath = id => {
        const path = [];
        let node = byId.get(id);
        while (node) {
          path.unshift(node.name);
          node = node.parent_id ? byId.get(node.parent_id) : null;
        }
        return path;
      };
      window.KOM_APPROVED_OPPORTUNITIES = opportunities
        .filter(item => item.status === "approved")
        .map(item => ({
          id:item.id, title:item.title, description:item.description,
          location:[item.site_address,item.city,item.governorate].filter(Boolean).join("، "),
          scope:item.work_scope, paymentTerms:item.payment_terms,
          publishedAt:item.created_at, status:item.status,
          categoryPath:categoryPath(item.category_id)
        }));
      render();
    } catch (error) {
      console.warn("منصة كوم: تعذر الاتصال بقاعدة البيانات، يتم عرض الواجهة الاحتياطية.", error);
    }
  }

  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const approvedOpportunities = () => (Array.isArray(window.KOM_APPROVED_OPPORTUNITIES) ? window.KOM_APPROVED_OPPORTUNITIES : []).filter(item => item && item.status === "approved" && item.id && item.title);
  const pathMatches = (item, path) => Array.isArray(item.categoryPath) && item.categoryPath.length === path.length && item.categoryPath.every((part,index) => part === path[index]);
  const money = value => value ? esc(value) : "غير محدد";
  const readRoute = () => {
    let parts;
    try { parts = decodeURIComponent(location.hash.slice(1) || "الرئيسية").split("|"); }
    catch (_) { parts = ["الرئيسية"]; }
    return parts.filter(Boolean);
  };
  const urlFor = parts => "#" + encodeURIComponent(parts.join("|"));
  // Professional route controller: browser history, scroll restoration, and smooth page transitions.
  let lastRenderedRoute = location.hash || "#الرئيسية";
  function paintRoute(restoreY = null) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (document.startViewTransition && !reduced) {
      document.startViewTransition(() => render());
    } else {
      app.classList.add("route-leaving");
      requestAnimationFrame(() => {
        render();
        app.classList.remove("route-leaving");
        app.classList.add("route-entering");
        requestAnimationFrame(() => app.classList.remove("route-entering"));
      });
    }
    requestAnimationFrame(() => window.scrollTo({top:restoreY === null ? 0 : restoreY,behavior:restoreY === null && !reduced ? "smooth" : "auto"}));
  }
  function navigate(parts) {
    const target = urlFor(parts);
    if (target === location.hash) return;
    history.replaceState({...history.state,scrollY:window.scrollY,route:location.hash || "#الرئيسية"},"");
    history.pushState({scrollY:0,route:target},"",target);
    lastRenderedRoute = target;
    paintRoute();
  }
  function goBack() {
    if (history.state && history.state.route) { history.back(); return; }
    const current = readRoute();
    navigate(current.length > 1 ? current.slice(0,-1) : ["الرئيسية"]);
  }
  function findChildren(path) {
    let nodes = tree[path[0]] || [];
    let node = null;
    for (let i=1;i<path.length;i++) {
      node = nodes.find(entry => entry.name === path[i]);
      if (!node) return null;
      nodes = node.children || [];
    }
    return {nodes, node};
  }
  const iconFor = (name) => {
    const key = String(name || "");
    const paths = [
      [/سيارات|مركبات|نقل/, '<path d="M5 16.5 3.8 12l1.5-4h13.4l1.5 4-1.2 4.5M5 16.5h14M7 16.5v2m10-2v2M5 12h14M7 8l1-3h8l1 3M7.5 13.5h.01M16.5 13.5h.01"/>'],
      [/صناعة|توريدات|معدات صناعية|خامات|تصنيع/, '<path d="M4 21V10l5 3V8l5 3V5h3v7l3-2v11H4ZM8 17h2m3 0h2m3 0h1"/>'],
      [/تعليم|تدريب|مدارس|دورات/, '<path d="m3 8 9-5 9 5-9 5-9-5ZM6 10.5v5c3.5 3 8.5 3 12 0v-5M21 8v7"/>'],
      [/أثاث|تجهيزات|ديكور/, '<path d="M5 12V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4M4 12h16v5H4zM6 17v3m12-3v3M8 9h8"/>'],
      [/سياحة|ضيافة|فنادق|مطاعم/, '<path d="M4 20V7l8-4 8 4v13M8 20v-6h8v6M8 9h.01M16 9h.01M12 9h.01"/>'],
      [/مقاولات|إنشائية|خرسانة|مباني|هدم|معدات|توريدات|محارة|دهانات|سباكة|كهرباء|تكييف|نجارة|حدادة/, '<path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-7h6v7M8 10h.01M16 10h.01"/>'],
      [/عقار|شقق|فيلات|أراض|إيجار|بيع|محلات|مكاتب/, '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>'],
      [/تجارة|منتج|مورد|عروض|توزيع|وكالات/, '<path d="M3 8h18l-2 12H5L3 8ZM8 8l4-5 4 5M9 12v4M15 12v4"/>'],
      [/خدمات|صيانة|تصميم|إشراف|تنظيف|نقل|تسويق/, '<path d="m14 7 3-3 3 3-3 3M4 20l9-9 3 3-9 9H4zM13 8l3 3"/>'],
      [/زراع|محاصيل|بذور|أسمدة|جرارات/, '<path d="M20 4C10 4 5 8 5 15a5 5 0 0 0 5 5c7 0 11-6 10-16ZM4 21c3-5 7-8 12-11"/>'],
      [/وظائف|مهندس|فني|عمال|محاسب|إداري/, '<path d="M3 8h18v12H3zM8 8V5h8v3M3 13h18M10 13v2h4v-2"/>'],
      [/إعلان|إعلانات|شركات|طلبات/, '<path d="m3 11 18-5v12L3 13zM7 14l2 7h4l-2-6M21 10v4"/>']
    ];
    const match = paths.find(([re]) => re.test(key));
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (match ? match[1] : '<path d="M4 5h16v14H4zM8 9h8M8 13h5"/>') + '</svg>';
  };
  function photoFor(name, path) {
    const leaf = String((path || []).slice(-1)[0] || name || "").trim();
    const context = [...(path || []), String(name || "")].join(" ");
    // Main sections and contracting browse cards use individually assigned photos.
    // This prevents sibling cards from colliding when a small photo set is selected by hash.
    const contractingCategoryPhotos = {
      "الأعمال التمهيدية وتجهيز المواقع":"photo-1504307651254-35680f356dfd",
      "الأعمال الإنشائية":"photo-1503387762-592deb58ef4e",
      "التشطيبات":"photo-1600607687939-ce8a6c25118c",
      "الأعمال الكهروميكانيكية":"photo-1621905251189-08b45d6a269e",
      "الطرق والبنية التحتية":"photo-1581092160607-ee22621dd758",
      "المنشآت المعدنية والأعمال الخاصة":"photo-1504917595217-d4dc5ebe6122",
      "التوريدات والمعدات":"photo-1581091226825-a6a2a5aee158",
      "التصميم والاستشارات وإدارة المشروعات":"photo-1600566753190-17f0baa2a6c3",
      "الصيانة والترميم والتشغيل":"photo-1581092580497-e0d23cbdf1dc"
    };
    if ((path || []).length === 1 && path[0] === "المقاولات" && contractingCategoryPhotos[name]) {
      return "https://images.unsplash.com/" + contractingCategoryPhotos[name] + "?auto=format&fit=crop&w=1100&q=85&category=" + encodeURIComponent(name);
    }
    const constructionReferencePhotos = {
      "الأعمال التمهيدية وتجهيز المواقع":"photo-1504307651254-35680f356dfd",
      "الأعمال الإنشائية":"photo-1503387762-592deb58ef4e",
      "التشطيبات":"photo-1600607687939-ce8a6c25118c",
      "الأعمال الكهروميكانيكية":"photo-1621905251189-08b45d6a269e",
      "الطرق والبنية التحتية":"photo-1581092160607-ee22621dd758",
      "المنشآت المعدنية والأعمال الخاصة":"photo-1504917595217-d4dc5ebe6122",
      "التوريدات والمعدات":"photo-1581091226825-a6a2a5aee158",
      "التصميم والاستشارات وإدارة المشروعات":"photo-1600566753190-17f0baa2a6c3",
      "الصيانة والترميم والتشغيل":"photo-1581092580497-e0d23cbdf1dc",
      "المساحة وتجهيز الموقع":"photo-1503387762-592deb58ef4e",
      "الحفر والردم والإحلال":"photo-1504307651254-35680f356dfd",
      "سند جوانب الحفر ونزح المياه":"photo-1581092160562-40aa08e78837",
      "الهدم والإزالة":"photo-1504917595217-d4dc5ebe6122",
      "الخوازيق والأساسات العميقة":"photo-1581092580497-e0d23cbdf1dc",
      "أعمال الخرسانة":"photo-1504307651254-35680f356dfd",
      "حديد التسليح":"photo-1504917595217-d4dc5ebe6122",
      "الشدات والنجارة المسلحة":"photo-1581092160562-40aa08e78837",
      "أعمال المباني والقواطيع":"photo-1503387762-592deb58ef4e",
      "الأعمال المدنية للمنشآت الخاصة":"photo-1567789884554-0b844b597180",
      "المحارة واللياسة":"photo-1600566753086-00f18fb6b3ea",
      "الجبس بورد والأسقف والقواطيع":"photo-1600607687644-c7171b42498f",
      "الأرضيات والسيراميك والبورسلين":"photo-1600210492486-724fe5c67fb0",
      "الرخام والجرانيت والأحجار":"photo-1600607687939-ce8a6c25118c",
      "الدهانات والكسوات والديكورات":"photo-1600566753190-17f0baa2a6c3",
      "الأبواب والنجارة والأعمال الخشبية":"photo-1616486338812-3dadae4b4ace",
      "الألوميتال والزجاج والواجهات":"photo-1600607687920-4e2a09cf159d",
      "الأعمال المعدنية المعمارية":"photo-1504917595217-d4dc5ebe6122",
      "العزل وحماية المباني":"photo-1581092580497-e0d23cbdf1dc",
      "الأعمال الصحية المعمارية":"photo-1621905251189-08b45d6a269e",
      "الكهرباء والقوى والإنارة":"photo-1621905251189-08b45d6a269e",
      "التيار الخفيف والاتصالات والأمن":"photo-1581092160607-ee22621dd758",
      "السباكة وشبكات المياه والصرف":"photo-1581092580497-e0d23cbdf1dc",
      "التكييف والتبريد والتهوية":"photo-1581092160562-40aa08e78837",
      "مكافحة الحريق":"photo-1581091226825-a6a2a5aee158",
      "المصاعد وأنظمة النقل الرأسي":"photo-1486406146926-c627a92ad1ab",
      "التحكم الذكي وإدارة المباني":"photo-1497366754035-f200968a6e72",
      "الطاقة الاحتياطية والمتجددة":"photo-1509391366360-2e959784a276",
      "الطرق والرصف والأعمال المرورية":"photo-1504307651254-35680f356dfd",
      "الكباري والأنفاق والمنشآت":"photo-1486406146926-c627a92ad1ab",
      "السكك الحديدية والمطارات":"photo-1473448912268-2022ce9509d8",
      "شبكات المياه والصرف ومحطات الرفع":"photo-1581092580497-e0d23cbdf1dc",
      "شبكات الكهرباء والاتصالات الخارجية":"photo-1621905251189-08b45d6a269e",
      "شبكات الغاز والوقود وخطوط الأنابيب":"photo-1581091226825-a6a2a5aee158",
      "الأعمال البحرية والساحلية":"photo-1500375592092-40eb2168fd21",
      "تنسيق المواقع والري الخارجي":"photo-1500382017468-9049fed747ef",
      "الهياكل والمنشآت المعدنية":"photo-1504917595217-d4dc5ebe6122",
      "التصنيع واللحام والأعمال المعدنية":"photo-1581092160562-40aa08e78837",
      "الخزانات والأوعية وخطوط العمليات":"photo-1581091226825-a6a2a5aee158",
      "المصانع وخطوط الإنتاج":"photo-1567789884554-0b844b597180",
      "محطات الطاقة والمرافق الصناعية":"photo-1509391366360-2e959784a276",
      "المنشآت الرياضية والترفيهية":"photo-1574629810360-7efbbe195018",
      "مواد البناء والإنشاء":"photo-1504307651254-35680f356dfd",
      "مواد التشطيبات والواجهات":"photo-1600607687939-ce8a6c25118c",
      "توريدات الكهرباء والميكانيكا":"photo-1621905251189-08b45d6a269e",
      "المعدات الثقيلة ومعدات المواقع":"photo-1504307651254-35680f356dfd",
      "السقالات والشدات وأنظمة الوصول":"photo-1581092160562-40aa08e78837",
      "تأجير المعدات والخدمات المصاحبة":"photo-1581091226825-a6a2a5aee158",
      "التصميمات الهندسية":"photo-1600566753190-17f0baa2a6c3",
      "المساحة والجسات والدراسات":"photo-1503387762-592deb58ef4e",
      "المكتب الفني وحصر الكميات":"photo-1454165804606-c3d57bc86b40",
      "إدارة المشروعات والتخطيط":"photo-1454165804606-c3d57bc86b40",
      "الإشراف وضبط الجودة والسلامة":"photo-1581092160607-ee22621dd758",
      "نمذجة معلومات البناء والتحول الرقمي":"photo-1486406146926-c627a92ad1ab",
      "ترميم وإعادة تأهيل المنشآت":"photo-1581092580497-e0d23cbdf1dc",
      "صيانة التشطيبات والعزل":"photo-1600607687644-c7171b42498f",
      "صيانة الأنظمة الكهروميكانيكية":"photo-1621905251189-08b45d6a269e",
      "صيانة الطرق والشبكات":"photo-1504307651254-35680f356dfd",
      "التشغيل وإدارة المرافق":"photo-1497366754035-f200968a6e72"
    };
    if ((path || [])[0] === "المقاولات" && constructionReferencePhotos[leaf]) {
      return "https://images.unsplash.com/" + constructionReferencePhotos[leaf] + "?auto=format&fit=crop&w=1100&q=85&construction=" + encodeURIComponent(leaf);
    }
    const mainSectionPhotos = {
      "المقاولات":"photo-1504307651254-35680f356dfd",
      "العقارات":"photo-1600607687939-ce8a6c25118c",
      "التجارة":"photo-1556742049-0cfed4f6a45d",
      "الخدمات":"photo-1497366754035-f200968a6e72",
      "التنمية الزراعية":"photo-1500382017468-9049fed747ef",
      "الوظائف":"photo-1521737711867-e3b97375f902",
      "الإعلانات":"photo-1528605248644-14dd04022da1",
      "السيارات والنقل":"photo-1492144534655-ae79c964c9d7",
      "الصناعة والتوريدات":"photo-1581091226825-a6a2a5aee158",
      "التعليم والتدريب":"photo-1523240795612-9a054b0db644",
      "الأثاث والتجهيزات":"photo-1616486338812-3dadae4b4ace",
      "السياحة والضيافة":"photo-1566073771259-6a8506099945",
      "المزيد":"photo-1516321318423-f06f85e504b3"
    };
    if ((path || []).length === 1 && mainSectionPhotos[path[0]]) {
      return "https://images.unsplash.com/" + mainSectionPhotos[path[0]] + "?auto=format&fit=crop&w=1100&q=85&section=" + encodeURIComponent(path[0]);
    }
    // Match the most specific category first. The root name "المقاولات"
    // must never force every construction specialty into one shared image set.
    const photoSets = [
      [/صب الخرسانة|خرسانة|حدادة التسليح|نجارة مسلحة|مباني الطوب|مباني البلوك|هدم المباني|رفع الأنقاض|الأعمال الإنشائية/, ["photo-1504307651254-35680f356dfd","photo-1503387762-592deb58ef4e","photo-1581092160562-40aa08e78837","photo-1504917595217-d4dc5ebe6122","photo-1581092580497-e0d23cbdf1dc"]],
      [/محارة|دهانات|سيراميك|رخام|ألوميتال|واجهات زجاجية|تشطيبات|الأرضيات/, ["photo-1600607687939-ce8a6c25118c","photo-1600210492486-724fe5c67fb0","photo-1600566753190-17f0baa2a6c3","photo-1600566753086-00f18fb6b3ea","photo-1600607687644-c7171b42498f"]],
      [/كهرباء|سباكة|تكييف|مجاري الهواء|حريق|ميكانيكا|صيانة|الكهروميكانيكية/, ["photo-1621905251189-08b45d6a269e","photo-1581092160607-ee22621dd758","photo-1581092580497-e0d23cbdf1dc","photo-1581092160562-40aa08e78837"]],
      [/شقق|سكني|فيلات|تاون هاوس|مكاتب إدارية|محلات|مخازن|بيع العقارات|إيجار العقارات|العقارات التجارية/, ["photo-1600607687939-ce8a6c25118c","photo-1600585154340-be6161a56a0c","photo-1600607687920-4e2a09cf159d","photo-1600566753086-00f18fb6b3ea","photo-1600607687644-c7171b42498f"]],
      [/أراضٍ|أراضي|استصلاح|زراعية|محاصيل|بذور|أسمدة/, ["photo-1500382017468-9049fed747ef","photo-1464226184884-fa280b87c399","photo-1500930287596-c1ecaa373bb2"]],
      [/سيارات|مركبات|شاحنات|نقل|جرارات/, ["photo-1492144534655-ae79c964c9d7","photo-1503376780353-7e6692767b70","photo-1511919884226-fd3cad34687c"]],
      [/صناعة|توريدات|معدات|خامات|تصنيع|مصانع/, ["photo-1581091226825-a6a2a5aee158","photo-1581092160562-40aa08e78837","photo-1567789884554-0b844b597180"]],
      [/وظائف|مهندس|فني|عمال|محاسب|إداري|تدريب|تعليم|مدارس|دورات/, ["photo-1521737711867-e3b97375f902","photo-1522071820081-009f0129c71c","photo-1552664730-d307ca884978"]],
      [/أثاث|تجهيزات|ديكور/, ["photo-1600210492486-724fe5c67fb0","photo-1600607687939-ce8a6c25118c","photo-1616486338812-3dadae4b4ace"]],
      [/سياحة|ضيافة|فنادق|مطاعم/, ["photo-1566073771259-6a8506099945","photo-1571896349842-33c89424de2d","photo-1517248135467-4c7edcad34c4"]],
      [/تجارة|منتج|مورد|عروض|توزيع|وكالات|إعلان|شركات|طلبات|خدمات|تصميم|إشراف|تنظيف|تسويق/, ["photo-1556742049-0cfed4f6a45d","photo-1497366754035-f200968a6e72","photo-1521737711867-e3b97375f902"]]
    ];
    const matched = photoSets.find(([pattern]) => pattern.test(leaf)) || photoSets.find(([pattern]) => pattern.test(context));
    const set = matched ? matched[1] : ["photo-1486406146926-c627a92ad1ab","photo-1497366754035-f200968a6e72"];
    let hash = 0;
    for (const ch of context) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    return "https://images.unsplash.com/" + set[hash % set.length] + "?auto=format&fit=crop&w=1100&q=85";
  }
  function collectLeafPaths(nodes, prefix, output) {
    for (const node of nodes || []) {
      const current = [...prefix, node.name];
      if (node.children && node.children.length) collectLeafPaths(node.children, current, output);
      else output.push(current);
    }
    return output;
  }
  function sampleOpportunities() {
    const leaves = [];
    for (const [root, nodes] of Object.entries(tree)) collectLeafPaths(nodes, [root], leaves);
    const specialTitles = {
      "شقق جاهزة":"شقة سكنية بتشطيب حديث – نموذج عرض",
      "فيلات مستقلة":"فيلا مستقلة بتصميم عصري – نموذج عرض",
      "صب الخرسانة":"أعمال صب خرسانة لمبنى سكني – نموذج توضيحي",
      "حدادة التسليح":"أعمال حدادة تسليح لمشروع إنشائي – نموذج توضيحي",
      "محارة داخلية":"تنفيذ محارة داخلية لوحدات سكنية – نموذج توضيحي",
      "هدم المباني":"أعمال هدم وإزالة بموقع إنشائي – نموذج توضيحي",
      "توريد محاصيل":"طلب توريد محصول زراعي – نموذج توضيحي",
      "سيارات جديدة":"عرض سيارة حديثة – نموذج توضيحي",
      "معدات ثقيلة":"معدات ثقيلة لمواقع العمل – نموذج توضيحي",
      "مكاتب إدارية":"مساحة إدارية مجهزة – نموذج عرض"
    };
    return leaves.map((categoryPath,index) => {
      const leaf = categoryPath[categoryPath.length-1];
      const title = specialTitles[leaf] || (leaf + " – نموذج توضيحي للعرض");
      return {
        id:"demo-kom-"+index,title,
        description:"بيانات وصورة توضيحية لشرح شكل الإعلان وطريقة عرض تفاصيله داخل منصة كوم. هذا النموذج ليس عرضًا حقيقيًا ولا يمثل جهة أو مشروعًا قائمًا.",
        location:"نموذج عرض – مصر",company:"بيانات توضيحية",
        scope:"نطاق العمل المعروض لأغراض تجربة التصميم فقط",
        paymentTerms:"غير منطبق – نموذج توضيحي",publishedAt:"نموذج عرض",
        status:"sample",categoryPath,image:photoFor(title,categoryPath),isSample:true
      };
    });
  }
  const visibleOpportunities = () => [...approvedOpportunities(), ...sampleOpportunities()];
  function card(node, path, index) {
    const photo = photoFor(node.name, path);
    const descriptions = {
      "بيع العقارات":"شقق وفيلات وأراضٍ للبيع بمسارات واضحة",
      "إيجار العقارات":"وحدات سكنية وتجارية وإدارية للإيجار",
      "العقارات التجارية":"محلات ومكاتب ومخازن للبيع والإيجار",
      "شقق سكنية":"شقق جاهزة ووحدات تحت الإنشاء",
      "فيلات":"فيلات مستقلة وتاون هاوس",
      "أراضٍ":"أراضٍ سكنية وتجارية",
      "سكني":"شقق وفيلات للإيجار",
      "تجاري وإداري":"محلات ومكاتب ومساحات أعمال",
      "الأعمال الإنشائية":"تنفيذ الأعمال الأساسية للمشروعات",
      "التشطيبات":"تشطيبات داخلية وخارجية بمختلف التخصصات",
      "الأعمال الكهروميكانيكية":"كهرباء وتكييف وسباكة وأنظمة حريق",
      "التوريدات والمعدات":"مواد بناء ومعدات ومستلزمات مواقع"
    };
    const childCount = (node.children || []).length;
    const description = descriptions[node.name] || (childCount ? "تخصصات فرعية وخدمات مرتبطة بهذا المجال" : "استعرض الفرص المعتمدة في هذا التخصص");
    const meta = childCount ? childCount + " مسارات فرعية" : "عرض الفرص المعتمدة";
    return '<button class="category subcategory-card photo-category tone-' + (index % 4 + 1) + '" type="button" data-route="' + esc(urlFor([...path,node.name])) + '" style="--category-photo:url(&quot;' + photo + '&quot;)"><span class="category-art">' + iconFor(node.name) + '</span><strong>' + esc(node.name) + '</strong><span class="category-description">' + esc(description) + '</span><small class="category-card-meta">' + meta + '</small><b class="card-arrow">←</b></button>';
  }
  function render() {
    const path = readRoute();
    const isHome = !path.length || path[0] === "الرئيسية";
    document.body.classList.toggle("kom-subpage", !isHome);
    document.body.dataset.pageCategory = isHome ? "" : (path[0] === "نتائج البحث" ? "البحث" : path[0]);
    if (isHome) {
      app.innerHTML = homeMarkup;
      enhanceHome();
      bindHome();
      return;
    }
    if (path[0] === "نتائج البحث") {
      const query = (path[1] || "").toLocaleLowerCase("ar");
      const results = visibleOpportunities().filter(item => [item.title,item.description,item.location,...(item.categoryPath || [])].join(" ").toLocaleLowerCase("ar").includes(query));
      app.innerHTML = '<section class="page-head"><button class="back" data-back type="button">← رجوع</button><h1>نتائج البحث</h1><p>عبارة البحث: <strong>' + esc(path[1] || "") + '</strong></p></section>' + renderOpportunityCards(results);
      bindPage(path);
      return;
    }
    const detailIndex = path.indexOf("__opportunity__");
    if (detailIndex >= 0) {
      const opportunityId = path[detailIndex + 1];
      const item = visibleOpportunities().find(entry => String(entry.id) === opportunityId);
      if (!item) {
        app.innerHTML = '<section class="page-head"><button class="back" data-back type="button">← رجوع</button><h1>الفرصة غير متاحة</h1></section><div class="empty">قد تكون الفرصة أُغلقت أو لم تعد منشورة.</div>';
      } else {
        const fields = [["الموقع",item.location],["الجهة",item.company],["نطاق العمل",item.scope],["طريقة الدفع",item.paymentTerms],["تاريخ النشر",item.publishedAt]];
        app.innerHTML = '<section class="page-head"><button class="back" data-back type="button">← رجوع</button><nav aria-label="مسار التنقل">' + (item.categoryPath || []).map((part,index) => '<button class="back" data-detail-crumb="' + index + '">' + esc(part) + '</button>').join(' / ') + '</nav><h1>' + esc(item.title) + '</h1><span class="tag ' + (item.isSample ? "sample-tag" : "") + '">' + (item.isSample ? "نموذج توضيحي – غير حقيقي" : "فرصة معتمدة") + '</span></section><section class="opportunity-detail-visual" style="background-image:url(&quot;' + (item.image || photoFor(item.title,item.categoryPath)) + '&quot;)"></section><section class="page-head"><h2>تفاصيل الفرصة</h2><p>' + esc(item.description || "لا يوجد وصف إضافي.") + '</p><div class="opps">' + fields.map(([label,value]) => '<article class="opp"><div><strong>' + label + '</strong><p>' + money(value) + '</p></div></article>').join("") + '</div></section>';
      }
      bindPage(path);
      app.querySelectorAll("[data-detail-crumb]").forEach(button => button.addEventListener("click",() => navigate(path.slice(0,Number(button.dataset.detailCrumb)+1))));
      return;
    }
    const category = path[0];
    const found = findChildren(path);
    if (!found) { navigate(["الرئيسية"]); return; }
    const crumbs = ['<button class="back" type="button" data-back>← رجوع</button><button class="back" type="button" data-home-link>الرئيسية</button>'];
    path.forEach((part,index) => crumbs.push('<span aria-hidden="true"> / </span><button class="back" type="button" data-crumb="' + index + '">' + esc(part) + '</button>'));
    const heading = path[path.length-1];
    let body;
    if (found.nodes.length) {
      const introCopy = path.length === 1 && category === "العقارات"
        ? "تصفح البيع والإيجار والعقارات التجارية، وانتقل مباشرة إلى نوع الوحدة أو النشاط الذي تبحث عنه."
        : "اختَر المجال المناسب واستكشف التفاصيل والخدمات، وشاهد نماذج مصورة توضح شكل المحتوى داخل كل تخصص.";
      const sectionTitle = path.length === 1 && category === "العقارات" ? "اختر مسارك العقاري" : (path.length===1 ? "تصفح المجالات" : "التخصصات المتاحة");
      body = '<section class="subpage-intro" data-category="' + esc(path[0]) + '"><div class="intro-copy"><span class="intro-kicker">استكشف منصة كوم</span><h2>' + (path.length===1 ? "كل ما يخص " : "تخصصات ") + esc(heading) + '</h2><p>' + introCopy + '</p><div class="intro-meta"><span>✦ ' + found.nodes.length + ' مسارات رئيسية</span><span>◈ محتوى مُراجع</span></div></div><div class="intro-visual photo-intro" role="img" aria-label="صورة توضيحية واقعية لقسم ' + esc(heading) + '" style="--intro-photo:url(&quot;' + photoFor(heading,path) + '&quot;)"><span class="photo-caption">' + esc(heading) + '</span></div></section><div class="section-head"><h2>' + sectionTitle + '</h2><small>' + found.nodes.length + ' أقسام</small></div><section class="categories subpage-categories">' + found.nodes.map((node,index) => card(node,path,index)).join("") + '</section>' + (path.length === 1 && category === "العقارات" ? renderPropertyShortcuts() : "");
    } else {
      const results = visibleOpportunities().filter(item => pathMatches(item,path));
      body = '<section class="subpage-intro leaf-intro" data-category="' + esc(path[0]) + '"><div class="intro-copy"><span class="intro-kicker">داخل ' + esc(path[0]) + '</span><h2>فرص ' + esc(heading) + '</h2><p>نماذج مصورة توضح شكل الفرص والتفاصيل المرتبطة بهذا التخصص. الفرص الحقيقية لا تظهر إلا بعد اعتمادها.</p><div class="intro-meta"><span>✦ نماذج توضيحية</span><span>◈ الحقيقي بعد الاعتماد</span></div></div><div class="intro-visual photo-intro" role="img" aria-label="صورة توضيحية واقعية لقسم ' + esc(heading) + '" style="--intro-photo:url(&quot;' + photoFor(heading,path) + '&quot;)"><span class="photo-caption">' + esc(heading) + '</span></div></section><div class="section-head"><h2>الفرص المعتمدة في ' + esc(heading) + '</h2><small>' + results.length + ' فرصة</small></div>' + renderOpportunityCards(results,path);
    }
    const pageHead = '<section class="page-head"><nav aria-label="مسار التنقل" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px">' + crumbs.join("") + '</nav><h1>' + esc(heading) + '</h1><p>تابع الاختيار مستوى بعد مستوى حتى تصل إلى الفرصة وتفاصيلها.</p></section>';
    app.innerHTML = category === "المقاولات"
      ? '<div class="construction-workspace">' + renderConstructionSidebar(path) + '<div class="construction-main">' + pageHead + body + '</div></div>'
      : pageHead + body;
    bindPage(path);
  }
  function renderConstructionSidebar(path) {
    const rootNodes = tree["المقاولات"] || [];
    const renderNodes = (nodes, prefix, depth) => (nodes || []).map(node => {
      const current = [...prefix,node.name];
      const isCurrent = current.length === path.length && current.every((part,index) => part === path[index]);
      const isAncestor = current.length < path.length && current.every((part,index) => part === path[index]);
      const children = node.children || [];
      const route = esc(urlFor(current));
      if (!children.length) {
        return '<li class="construction-tree-leaf"><button type="button" class="construction-tree-link '+(isCurrent?'is-current':'')+'" data-route="'+route+'"><span class="construction-tree-icon">'+iconFor(node.name)+'</span><span>'+esc(node.name)+'</span></button></li>';
      }
      return '<li><details class="construction-tree-branch" '+((isAncestor || isCurrent || (depth===0 && path.length===1))?'open':'')+'><summary><span class="construction-tree-icon">'+iconFor(node.name)+'</span><span>'+esc(node.name)+'</span><small>'+children.length+'</small></summary><div class="construction-tree-children"><button type="button" class="construction-tree-link construction-tree-open '+(isCurrent?'is-current':'')+'" data-route="'+route+'">عرض '+esc(node.name)+' <b>←</b></button><ul>'+renderNodes(children,current,depth+1)+'</ul></div></details></li>';
    }).join("");
    return '<aside class="construction-tree" aria-label="دليل تخصصات المقاولات"><div class="construction-tree-head"><span>دليل المقاولات</span><strong>انتقل مباشرة للتخصص</strong><small>افتح أي مجموعة لعرض فروعها</small></div><button type="button" class="construction-tree-home" data-route="'+esc(urlFor(["المقاولات"]))+'">🏗️ كل تخصصات المقاولات</button><ul>'+renderNodes(rootNodes,["المقاولات"],0)+'</ul></aside>';
  }
  function renderPropertyShortcuts() {
    const shortcuts = [
      ["شقق سكنية","بيع العقارات","شقق سكنية"],
      ["فيلات","بيع العقارات","فيلات"],
      ["أراضٍ","بيع العقارات","أراضٍ"],
      ["محلات","العقارات التجارية","محلات"]
    ];
    return '<section class="property-shortcuts"><div class="property-shortcuts-heading"><span>وصول سريع</span><h2>تصفح حسب نوع العقار</h2><p>اختَر نوع العقار للوصول إلى التفاصيل المتخصصة مباشرة.</p></div><div class="property-shortcut-list">' + shortcuts.map(([label,parent,child]) => '<button type="button" class="property-shortcut" data-route="' + esc(urlFor(["العقارات",parent,child])) + '"><span>' + iconFor(label) + '</span><b>' + esc(label) + '</b><i>←</i></button>').join("") + '</div></section>';
  }
  function renderOpportunityCards(items, path) {
    if (!items.length) return '<div class="empty empty-photo-state"><div class="empty-photo" style="background-image:url(&quot;' + photoFor((path || ["منصة كوم"]).slice(-1)[0],path || []) + '&quot;)"></div><div class="empty-copy"><strong>نجهز محتوى هذا التخصص</strong><p>تابعنا قريبًا للاطلاع على محتوى هذا المجال.</p></div></div>';
    return '<section class="opps">' + items.map(item => '<button class="opp opp-photo-card" type="button" data-opportunity="' + esc(item.id) + '" style="text-align:right;width:100%;cursor:pointer"><span class="opp-photo" style="background-image:url(&quot;' + (item.image || photoFor(item.title || "فرصة",item.categoryPath || path || [])) + '&quot;)"></span><div class="opp-icon">📌</div><div class="opp-copy"><strong>' + esc(item.title) + '</strong><p>' + esc(item.location || "الموقع غير محدد") + '</p><span class="tag ' + (item.isSample ? "sample-tag" : "") + '">' + (item.isSample ? "نموذج توضيحي – غير حقيقي" : "فرصة معتمدة") + '</span></div></button>').join("") + '</section>';
  }
  function bindPage(path) {
    app.querySelector("[data-back]")?.addEventListener("click",goBack);
    app.querySelector("[data-home-link]")?.addEventListener("click",() => navigate(["الرئيسية"]));
    app.querySelectorAll("[data-crumb]").forEach(button => button.addEventListener("click",() => navigate(path.slice(0,Number(button.dataset.crumb)+1))));
    app.querySelectorAll("[data-route]").forEach(button => button.addEventListener("click",() => {
      const encoded = button.dataset.route.slice(1);
      try { navigate(decodeURIComponent(encoded).split("|")); } catch (_) { navigate(["الرئيسية"]); }
    }));
    app.querySelectorAll("[data-opportunity]").forEach(button => button.addEventListener("click",() => navigate([...path,"__opportunity__",button.dataset.opportunity])));
    document.querySelectorAll(".navitem").forEach(button => button.classList.toggle("active",button.dataset.cat===path[0]));
  }
  function enhanceHome() {
    // Add a compact dimensional icon to every category in the top navigation ticker.
    document.querySelectorAll(".top-nav-group a").forEach(link => {
      if (link.querySelector(".top-nav-icon")) return;
      const label = link.textContent.trim();
      link.innerHTML = '<span class="top-nav-icon" aria-hidden="true">' + iconFor(label) + '</span><span class="top-nav-label">' + esc(label) + '</span>';
    });
    const hero = app.querySelector(".hero");
    if (hero) hero.innerHTML = '<div class="home-hero-copy"><span class="home-kicker"><i></i> بوابتك لعالم الفرص والخدمات</span><h1>كل احتياجاتك…<br><em>في مكان واحد</em></h1><p>اكتشف فرص الأعمال، العقارات، التجارة والخدمات، وتواصل من خلال منصة منظمة تجعل الوصول لما تبحث عنه أسهل.</p><div class="home-hero-actions"><button class="btn" id="exploreBtn">استكشف الأقسام <b>←</b></button><span class="hero-trust">منصة واحدة • مجالات متعددة • مراجعة قبل النشر</span></div></div><div class="home-hero-scene" aria-label="مشهد معماري واقعي"><div class="home-hero-photo" style="background-image:url(&quot;https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&amp;fit=crop&amp;w=1200&amp;q=88&quot;)"><span class="hero-photo-label">مساحة واحدة لكل فرصك</span></div><div class="hero-photo-stamp"><b>ك</b><span>منصة كوم</span></div></div>';
    // Animated category ticker: place it directly below the hero, above search.
    let ticker = app.querySelector(".home-category-ticker");
    if (!ticker && hero) {
      const names = Object.keys(tree);
      const items = names.map(name =>
        '<button type="button" class="ticker-category" data-cat="' + esc(name) + '" aria-label="افتح قسم ' + esc(name) + '"><span class="ticker-icon">' + iconFor(name) + '</span><span>' + esc(name) + '</span><b aria-hidden="true">←</b></button>'
      ).join("");
      const repeat = names.map(name =>
        '<span class="ticker-category ticker-category-copy" aria-hidden="true"><span class="ticker-icon">' + iconFor(name) + '</span><span>' + esc(name) + '</span></span>'
      ).join("");
      hero.insertAdjacentHTML("afterend",
        '<section class="home-category-ticker" aria-label="الأقسام الرئيسية المتحركة"><div class="ticker-heading"><strong>تصفح الأقسام</strong><span>اختر المجال الذي تبحث عنه</span></div><div class="ticker-window"><div class="ticker-track"><div class="ticker-group">' + items + '</div><div class="ticker-group ticker-group-copy" aria-hidden="true">' + repeat + '</div></div></div></section>'
      );
    }
    const categories = app.querySelector("#categories");
    if (categories) {
      const descriptions = {"العقارات":"بيع وشراء وإيجار واستثمار","المقاولات":"مشروعات ومقاولون وتخصصات","التجارة":"منتجات وموردون وفرص تجارية","الخدمات":"خدمات فنية ومنزلية وأعمال","التنمية الزراعية":"أراضٍ ومحاصيل ومستلزمات","الوظائف":"وظائف مهنية وهندسية وإدارية","الإعلانات":"عروض الشركات والطلبات","السيارات والنقل":"مركبات ونقل وخدمات لوجستية","الصناعة والتوريدات":"معدات وخامات وتصنيع","التعليم والتدريب":"تعليم وتطوير مهارات","الأثاث والتجهيزات":"أثاث منزلي وتجهيز شركات","السياحة والضيافة":"إقامة وخدمات ضيافة","المزيد":"اكتشف مجالات أخرى"};
      categories.innerHTML = Object.keys(tree).map((name,index) => {
        const nodes = tree[name] || [];
        const photo = photoFor(name,[name]);
        const quickLinks = nodes.slice(0,3).map(node => '<button type="button" class="home-specialty-link" data-route="'+esc(urlFor([name,node.name]))+'"><span>'+iconFor(node.name)+'</span>'+esc(node.name)+'<b>←</b></button>').join("");
        return '<article class="home-category-group tone-'+(index%5+1)+'"><button type="button" class="home-category-main" data-cat="'+esc(name)+'" aria-label="افتح قسم '+esc(name)+'"><span class="home-category-photo" style="background-image:url(&quot;'+photo+'&quot;)"><i>'+iconFor(name)+'</i><b>استكشف القسم ←</b></span><span class="home-category-copy"><strong>'+esc(name)+'</strong><small>'+esc(descriptions[name] || "تصفح المجالات والفرص المتاحة")+'</small></span></button><div class="home-specialty-list"><span class="home-specialty-label">تخصصات شائعة</span>'+quickLinks+'</div></article>';
      }).join("");
    }
    let extra = app.querySelector(".home-discovery");
    if (!extra) {
      extra = document.createElement("section");
      extra.className = "home-discovery";
      const searchBar = app.querySelector(".search");
      if (searchBar) searchBar.after(extra);
      else app.prepend(extra);
    }
    const latest = app.querySelector(".opps");
    if (latest) {
      const featured = [];
      const seenRoots = new Set();
      for (const item of visibleOpportunities()) {
        const root = (item.categoryPath || [])[0] || "عام";
        if (seenRoots.has(root)) continue;
        seenRoots.add(root);
        featured.push(item);
        if (featured.length === 8) break;
      }
      latest.innerHTML = renderOpportunityCards(featured,[]);
    }
    const quickPaths = [
      {name:"المقاولات",title:"أبحث عن فرصة مقاولات",desc:"مشروعات وتخصصات ومقاولون",label:"استكشف المقاولات",icon:"🏗️",tone:"build"},
      {name:"العقارات",title:"أبحث عن عقار",desc:"بيع وإيجار واستثمار",label:"تصفح العقارات",icon:"🏙️",tone:"property"},
      {name:"التجارة",title:"أبحث عن مورد أو منتج",desc:"توريدات ومنتجات وفرص تجارية",label:"اكتشف التجارة",icon:"📦",tone:"trade"},
      {name:"الخدمات",title:"أحتاج خدمة متخصصة",desc:"خدمات فنية ومهنية وأعمال",label:"اعثر على خدمة",icon:"🧰",tone:"service"}
    ].filter(item => tree[item.name]);
    extra.innerHTML = '<div class="pathways-head"><div><span class="home-eyebrow">ابدأ من احتياجك</span><h2>تدور على إيه النهارده؟</h2><p>اختار وجهتك مباشرة، ومن هنا توصل للتخصص المناسب بخطوات بسيطة.</p></div><span class="pathways-note">تصفح أسرع · أقسام واضحة</span></div><div class="home-pathways">' + quickPaths.map(item => '<button type="button" class="pathway-card pathway-'+item.tone+'" data-cat="'+esc(item.name)+'"><span class="pathway-icon">'+item.icon+'</span><span class="pathway-copy"><b>'+item.title+'</b><small>'+item.desc+'</small><em>'+item.label+' <i>←</i></em></span><span class="pathway-glow"></span></button>').join("") + '</div><div class="home-trust-strip"><span><b>✓</b> فرص ومشاركات بعد المراجعة</span><span><b>⌕</b> بحث يوصلّك للمجال</span><span><b>↗</b> كل تخصص في صفحة مستقلة</span></div>';
    const side = document.querySelector(".sidebar");
    if (side) {
      const known = new Set(Array.from(side.querySelectorAll("[data-cat]")).map(b => b.dataset.cat));
      Object.keys(tree).forEach(name => {
        if (known.has(name)) return;
        const button = document.createElement("button");
        button.className = "navitem";
        button.dataset.cat = name;
        button.innerHTML = '<span class="navicon">'+iconFor(name)+'</span>'+esc(name);
        side.append(button);
      });
    }
  }
  function bindHome() {
    app.querySelectorAll("[data-opportunity]").forEach(button => button.addEventListener("click",() => {
      const item = visibleOpportunities().find(entry => String(entry.id) === button.dataset.opportunity);
      if (item) navigate([...item.categoryPath,"__opportunity__",String(item.id)]);
    }));
    const explore = document.getElementById("exploreBtn");
    if (explore) explore.onclick = () => document.getElementById("categories")?.scrollIntoView({behavior:"smooth"});
    app.querySelectorAll(".home-specialty-link[data-route]").forEach(button => button.addEventListener("click",() => {
      const parts = decodeURIComponent(button.dataset.route.replace(/^#/, "")).split("|").filter(Boolean);
      navigate(parts);
    }));
    const search = document.getElementById("searchBtn");
    if (search) search.onclick = () => {
      const query = document.getElementById("searchInput")?.value.trim();
      if (query) navigate(["نتائج البحث",query]);
    };
  }
  function syncBrowserRoute() {
    const route = location.hash || "#الرئيسية";
    if (route === lastRenderedRoute) return;
    lastRenderedRoute = route;
    const y = history.state && Number.isFinite(history.state.scrollY) ? history.state.scrollY : 0;
    paintRoute(y);
  }
  window.addEventListener("popstate",syncBrowserRoute);
  window.addEventListener("hashchange",syncBrowserRoute);
  document.addEventListener("click", event => {
    const categoryButton = event.target.closest("button[data-cat]");
    if (categoryButton) {
      event.preventDefault();
      navigate([categoryButton.dataset.cat]);
      return;
    }
    const homeButton = event.target.closest("button[data-home]");
    if (homeButton) {
      event.preventDefault();
      navigate(["الرئيسية"]);
      return;
    }
    const topLink = event.target.closest(".top-nav a[href^='#']");
    if (topLink) {
      const label = decodeURIComponent(topLink.getAttribute("href").slice(1));
      if (tree[label] || label === "الرئيسية") {
        event.preventDefault();
        navigate([label]);
      }
    }
  });
  lastRenderedRoute = location.hash || "#الرئيسية";
  render();
  loadPlatformData();
})();