// Icon registry reconciliation complete: all 601/601 registered SVG assets are present.
(() => {
  "use strict";
  const app = document.getElementById("app");
  if (!app) return;
  const homeMarkup = app.innerHTML;
  // Public catalogue scope: keep the platform focused on its safe core business areas.
  const SAFE_PUBLIC_ROOTS = new Set(["المقاولات","العقارات","التجارة","الخدمات","التنمية الزراعية","الوظائف","الإعلانات","السيارات والنقل","الصناعة والتوريدات","التعليم والتدريب","الأثاث والتجهيزات","السياحة والضيافة"]);
  const isSafeCategoryPath = path => Array.isArray(path) && SAFE_PUBLIC_ROOTS.has(path[0]) &&
    (path[0] !== "التنمية الزراعية" || path[1] === "الأراضي والاستصلاح الزراعي") &&
    (path[0] !== "المقاولات" || path[1] !== "التوريدات والمعدات");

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
    "السيارات والنقل":[{name:"السيارات والمركبات",icon:"🚘",children:[{name:"سيارات للبيع",icon:"🚗",children:[{name:"سيارات جديدة",icon:"🚙"},{name:"سيارات مستعملة",icon:"🚘"}]},{name:"مركبات تجارية",icon:"🚚",children:[{name:"شاحنات",icon:"🚛"},{name:"حافلات وميكروباصات",icon:"🚌"},{name:"معدات نقل",icon:"🚜"}]}]},{name:"خدمات النقل",icon:"🚚",children:[{name:"نقل بضائع",icon:"📦",children:[{name:"نقل داخلي",icon:"🚛"}]},{name:"خدمات لوجستية",icon:"🧭",children:[{name:"تخزين وتوزيع",icon:"🏬"}]}]},{name:"قطع الغيار والصيانة",icon:"⚙️",children:[{name:"قطع غيار",icon:"🔩",children:[{name:"قطع غيار سيارات",icon:"🛞"}]},{name:"مراكز الصيانة",icon:"🧰",children:[{name:"صيانة دورية",icon:"🔧"}]}]}],
    "الصناعة والتوريدات":[{name:"المعدات الصناعية",icon:"🏭",children:[{name:"معدات إنتاج",icon:"⚙️",children:[{name:"معدات المصانع",icon:"🏗️"}]},{name:"خطوط الإنتاج",icon:"🛠️",children:[{name:"توريد وتركيب خطوط",icon:"🔩"}]}]},{name:"الخامات والمواد",icon:"🧱",children:[{name:"خامات صناعية",icon:"📦",children:[{name:"خامات ومكونات",icon:"🧪"}]},{name:"تعبئة وتغليف",icon:"📦",children:[{name:"مواد التعبئة",icon:"🏷️"}]}]},{name:"التصنيع والتشغيل",icon:"🔧",children:[{name:"تشغيل للغير",icon:"🏭",children:[{name:"أعمال تصنيع",icon:"⚙️"}]}]}],
    "التعليم والتدريب":[{name:"التدريب المهني",icon:"🧰",children:[{name:"تدريب فني",icon:"🔧",children:[{name:"تدريب مهني متخصص",icon:"🛠️"}]},{name:"تطوير المهارات",icon:"📈",children:[{name:"مهارات العمل",icon:"🎯"}]}]},{name:"الدورات التعليمية",icon:"📚",children:[{name:"دورات متخصصة",icon:"🎓",children:[{name:"دورات هندسية",icon:"📐"},{name:"دورات إدارية",icon:"💼"}]}]},{name:"المدارس والمراكز",icon:"🏫",children:[{name:"مراكز تعليمية",icon:"📖",children:[{name:"مراكز تدريب",icon:"📝"}]}]}],
    "الأثاث والتجهيزات":[{name:"الأثاث المنزلي",icon:"🛋️",children:[{name:"غرف ومعيشة",icon:"🛏️",children:[{name:"غرف نوم",icon:"🛌"},{name:"أثاث غرف المعيشة",icon:"🛋️"}]}]},{name:"التجهيزات المكتبية",icon:"🪑",children:[{name:"أثاث مكتبي",icon:"🗄️",children:[{name:"مكاتب وكراسي",icon:"💺"}]},{name:"تجهيز الشركات",icon:"🏢",children:[{name:"تجهيز مقرات",icon:"🧩"}]}]},{name:"الديكور والتصميم",icon:"🖼️",children:[{name:"ديكور داخلي",icon:"🎨",children:[{name:"تصميم وتنفيذ",icon:"📐"}]}]}],
    "المنزل والمطبخ والأجهزة":[{name:"الأجهزة الكهربائية والمنزلية",icon:"🔌",children:[{name:"أجهزة التبريد",icon:"❄️",children:[{name:"ثلاجات",icon:"🧊"},{name:"فريزرات",icon:"🧊"}]},{name:"الغسيل والعناية بالملابس",icon:"🧺",children:[{name:"غسالات",icon:"🧺"},{name:"مجففات ملابس",icon:"♨️"}]},{name:"الطهي والتسخين",icon:"🍳",children:[{name:"بوتاجازات وأفران",icon:"🔥"},{name:"ميكروويف",icon:"📡"},{name:"قلايات وأجهزة طهي",icon:"🍟"}]},{name:"التكييف والتهوية",icon:"🌬️",children:[{name:"تكييفات",icon:"❄️"},{name:"مراوح ودفايات",icon:"🌀"}]},{name:"الشاشات والصوتيات",icon:"📺",children:[{name:"تلفزيونات وشاشات",icon:"📺"},{name:"أجهزة صوت",icon:"🔊"}]},{name:"أجهزة التنظيف",icon:"🧹",children:[{name:"مكانس كهربائية",icon:"🧹"},{name:"أجهزة تنظيف بالبخار",icon:"💨"}]},{name:"أجهزة منزلية صغيرة",icon:"☕",children:[{name:"خلاطات ومحضرات طعام",icon:"🥣"},{name:"غلايات وماكينات قهوة",icon:"☕"},{name:"مكاوي وأجهزة عناية",icon:"♨️"}]}]},{name:"أدوات ومستلزمات المطبخ",icon:"🍽️",children:[{name:"أواني الطهي",icon:"🍲",children:[{name:"حلل وطاسات",icon:"🍳"},{name:"صواني وأواني فرن",icon:"🥘"}]},{name:"أدوات التحضير والتقطيع",icon:"🔪",children:[{name:"سكاكين وألواح تقطيع",icon:"🔪"},{name:"مبشرات وأدوات تحضير",icon:"🥕"}]},{name:"أدوات الخَبز والحلويات",icon:"🧁",children:[{name:"قوالب وصواني مخبوزات",icon:"🧁"},{name:"أدوات تزيين وحلويات",icon:"🍰"}]},{name:"التخزين والتنظيم",icon:"🫙",children:[{name:"علب وحافظات طعام",icon:"🫙"},{name:"رفوف ومنظمات مطبخ",icon:"🗄️"}]},{name:"أدوات المائدة والسفرة",icon:"🍽️",children:[{name:"أطقم أطباق",icon:"🍽️"},{name:"أكواب وفناجين",icon:"🥛"},{name:"ملاعق وشوك",icon:"🥄"},{name:"أدوات تقديم وضيافة",icon:"🍵"}]}]},{name:"مستلزمات وتجهيزات المنزل",icon:"🏠",children:[{name:"الإضاءة والنجف",icon:"💡",children:[{name:"نجف ووحدات إضاءة",icon:"💡"},{name:"أباجورات وإضاءة جانبية",icon:"🛋️"}]},{name:"المفروشات والستائر",icon:"🛏️",children:[{name:"مفروشات وأطقم سرير",icon:"🛏️"},{name:"ستائر وسجاد",icon:"🪟"}]},{name:"مستلزمات الحمام",icon:"🛁",children:[{name:"إكسسوارات حمام",icon:"🚿"},{name:"أطقم ومستلزمات صحية منزلية",icon:"🚰"}]},{name:"النظافة والعناية المنزلية",icon:"🧽",children:[{name:"أدوات تنظيف",icon:"🧹"},{name:"مستلزمات تنظيم المنزل",icon:"🧺"}]},{name:"الديكور والإكسسوارات",icon:"🖼️",children:[{name:"لوحات وديكورات",icon:"🖼️"},{name:"إكسسوارات منزلية",icon:"🏺"}]}]}],
    "السياحة والضيافة":[{name:"الإقامة والمنشآت",icon:"🏨",children:[{name:"فنادق ومنتجعات",icon:"🏝️",children:[{name:"حجوزات وإقامة",icon:"🛎️"}]},{name:"شاليهات ووحدات",icon:"🏡",children:[{name:"وحدات سياحية",icon:"🔑"}]}]},{name:"خدمات الضيافة",icon:"🍽️",children:[{name:"تجهيز مناسبات",icon:"🎉",children:[{name:"تنظيم فعاليات",icon:"🎤"}]},{name:"مطاعم وكافيهات",icon:"☕",children:[{name:"تجهيز وتشغيل",icon:"🍴"}]}]}]
  };

  // Keep the full catalogue visible even if the database is temporarily unavailable.
  for (const [name,nodes] of Object.entries(extendedSections)) {
    if (!tree[name]) tree[name] = nodes;
  }
  for (const name of Object.keys(tree)) {
    if (!SAFE_PUBLIC_ROOTS.has(name)) delete tree[name];
  }
  tree["التنمية الزراعية"] = (tree["التنمية الزراعية"] || [])
    .filter(node => node.name === "الأراضي والاستصلاح الزراعي");
  tree["المقاولات"] = (tree["المقاولات"] || [])
    .filter(node => node.name !== "التوريدات والمعدات");

  // Public Supabase client configuration. Only the publishable key is used here.
  const KOM_SUPABASE_URL = "https://zdjkjixxgsgzcxoyepss.supabase.co";
  const KOM_SUPABASE_KEY = "sb_publishable_ld_ZfDSV9zSmOwuETSRQ3A_yQo5-Nxv";
  async function loadPlatformData() {
    const headers = { apikey: KOM_SUPABASE_KEY }; // Publishable keys belong in apikey, never in Authorization: Bearer.
    try {
      const [categoryResponse, opportunityResponse] = await Promise.all([
        fetch(KOM_SUPABASE_URL + "/rest/v1/categories?select=id,parent_id,name,icon_key,sort_order,is_active&is_active=eq.true&order=sort_order.asc", {headers}),
        fetch(KOM_SUPABASE_URL + "/rest/v1/opportunities?select=id,category_id,title,description,governorate,city,site_address,work_scope,payment_terms,status,listing_type,created_at,vehicle_type,vehicle_make,vehicle_model,vehicle_class,manufacture_year,vehicle_condition,asking_price,odometer_km,payload_tons,axles,passenger_capacity,transmission,fuel_type,usage_type&status=eq.approved&order=created_at.desc", {headers}).then(response => response.ok ? response : fetch(KOM_SUPABASE_URL + "/rest/v1/opportunities?select=id,category_id,title,description,governorate,city,site_address,work_scope,payment_terms,status,listing_type,created_at&status=eq.approved&order=created_at.desc", {headers}).then(second => second.ok ? second : fetch(KOM_SUPABASE_URL + "/rest/v1/opportunities?select=id,category_id,title,description,governorate,city,site_address,work_scope,payment_terms,status,created_at&status=eq.approved&order=created_at.desc", {headers})))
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
      const safeRoots = roots.filter(root => SAFE_PUBLIC_ROOTS.has(root.name));
      for (const root of safeRoots) {
        if (root.name === "التنمية الزراعية") {
          root.children = root.children.filter(node => node.name === "الأراضي والاستصلاح الزراعي");
        }
        if (root.name === "المقاولات") {
          root.children = root.children.filter(node => node.name !== "التوريدات والمعدات");
        }
      }
      sortNodes(safeRoots);
      const nextTree = {};
      for (const root of safeRoots) {
        const convert = node => ({name:node.name, icon:node.icon_key || "📂", children:node.children.map(convert)});
        nextTree[root.name] = root.children.map(convert);
      }
      if (safeRoots.length) {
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
        for (const root of safeRoots) {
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
      window.KOM_CATEGORY_ID_BY_PATH = Object.fromEntries(
        categories.map(item => [categoryPath(item.id), item.id])
          .filter(([path]) => isSafeCategoryPath(path))
          .map(([path,id]) => [path.join(" › "), id])
      );
      window.KOM_APPROVED_OPPORTUNITIES = opportunities
        .filter(item => item.status === "approved" && isSafeCategoryPath(categoryPath(item.category_id)))
        .map(item => ({
          id:item.id, title:item.title, description:item.description, listingType:item.listing_type === "request" ? "request" : "offer",
          location:[item.site_address,item.city,item.governorate].filter(Boolean).join("، "),
          scope:item.work_scope, paymentTerms:item.payment_terms,
          vehicleType:item.vehicle_type || "", vehicleMake:item.vehicle_make || "", vehicleModel:item.vehicle_model || "", vehicleClass:item.vehicle_class || "",
          manufactureYear:item.manufacture_year || "", vehicleCondition:item.vehicle_condition || "", askingPrice:item.asking_price ?? null,
          odometerKm:item.odometer_km ?? null, payloadTons:item.payload_tons ?? null, axles:item.axles ?? null,
          passengerCapacity:item.passenger_capacity ?? null, transmission:item.transmission || "", fuelType:item.fuel_type || "", usageType:item.usage_type || "",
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
  const pathStartsWith = (item, path) => Array.isArray(item.categoryPath) && path.length <= item.categoryPath.length && path.every((part,index) => part === item.categoryPath[index]);
  const listingTypeOf = item => item && item.listingType === "request" ? "request" : "offer";
  const money = value => value ? esc(value) : "غير محدد";
  const readRoute = () => {
    const raw = location.hash.slice(1) || encodeURIComponent("الرئيسية");
    try {
      // New hashes keep route separators literal and encode each segment independently.
      // Legacy hashes encoded the entire joined path; continue to read those bookmarks.
      const segments = raw.includes("|") ? raw.split("|") : decodeURIComponent(raw).split("|");
      return segments.map(segment => decodeURIComponent(segment)).filter(Boolean);
    } catch (_) {
      return ["الرئيسية"];
    }
  };
  const urlFor = parts => "#" + parts.map(part => encodeURIComponent(String(part))).join("|");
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
  // Unified tactile icon language: distinct, full-colour 3D glyphs for every category depth.
  // Compact custom SVG pictograms with dimensional colour layers (no emoji glyphs).
  const iconFor = (name, categoryPath = []) => {
    const key = String(name || "");
    const fullKey = [...(categoryPath || []), key].join(" › ");
    const iconPath = (categoryPath || []).join(" › ") || key;
    const initialIconAssets = {
      "المقاولات":"kom-9e4qtf",
      "العقارات":"kom-1rn1vek",
      "التجارة":"kom-e65jnr",
      "الخدمات":"kom-v6nfv1",
      "التنمية الزراعية":"kom-ifycq7",
      "الوظائف":"kom-1g9jk3e",
      "الإعلانات":"kom-qzknro",
      "المزيد":"kom-zuyatm",
      "السيارات والنقل":"kom-daxcf7",
      "الصناعة والتوريدات":"kom-id33im",
      "التعليم والتدريب":"kom-j56555",
      "الأثاث والتجهيزات":"kom-9h50bh",
      "السياحة والضيافة":"kom-1ydtj5w",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع":"kom-1hp18f6",
      "المقاولات › التشطيبات › الألوميتال والزجاج والواجهات › شبابيك وأبواب ألوميتال":"kom-1eyc2vt",
      "المقاولات › التشطيبات › الألوميتال والزجاج والواجهات › واجهات زجاجية وستركشر":"kom-aglif1",
      "المقاولات › التشطيبات › الألوميتال والزجاج والواجهات › زجاج سيكوريت ومرايا":"kom-1x9hn1o",
      "المقاولات › التشطيبات › الألوميتال والزجاج والواجهات › كلادينج وACP":"kom-1g87c9d",
      "المقاولات › التشطيبات › الألوميتال والزجاج والواجهات › UPVC":"kom-xga16u",
      "المقاولات › التشطيبات › الدهانات والكسوات والديكورات › دهانات داخلية وخارجية":"kom-e0mp4y",
      "المقاولات › التشطيبات › الدهانات والكسوات والديكورات › دهانات إيبوكسي وصناعية":"kom-1kdvsxr",
      "المقاولات › التشطيبات › الدهانات والكسوات والديكورات › ورق حائط وبدائل ديكور":"kom-y4phcd",
      "المقاولات › التشطيبات › الدهانات والكسوات والديكورات › كسوات حوائط وألواح ديكورية":"kom-1ur7h9",
      "المقاولات › التشطيبات › الدهانات والكسوات والديكورات › ديكورات وأعمال خاصة":"kom-ekptkz",
      "المقاولات › التشطيبات › الأبواب والنجارة والأعمال الخشبية › أبواب وحلوق خشبية":"kom-1fh4ecq",
      "المقاولات › التشطيبات › الأبواب والنجارة والأعمال الخشبية › مطابخ ووحدات خشبية":"kom-1s9nmhb",
      "المقاولات › التشطيبات › الأبواب والنجارة والأعمال الخشبية › كسوات وديكورات خشبية":"kom-1dhl30e",
      "المقاولات › التشطيبات › الأرضيات والسيراميك والبورسلين › باركيه وأرضيات خشبية":"kom-12zgzzv",
      "المقاولات › التشطيبات › الأرضيات والسيراميك والبورسلين › SPC وLVT وفينيل":"kom-10xz726",
      "المقاولات › التشطيبات › الأرضيات والسيراميك والبورسلين › أرضيات إيبوكسي وصناعية":"kom-16qma89",
      "المقاولات › التشطيبات › الرخام والجرانيت والأحجار › رخام أرضيات وحوائط":"kom-1q4obob",
      "المقاولات › التشطيبات › الرخام والجرانيت والأحجار › جرانيت":"kom-245ojk",
      "المقاولات › التشطيبات › الرخام والجرانيت والأحجار › سلالم ودرج":"kom-fo89dj",
      "المقاولات › التشطيبات › الرخام والجرانيت والأحجار › واجهات حجر طبيعي وصناعي":"kom-1wmsc22",
      "المقاولات › التشطيبات › الرخام والجرانيت والأحجار › جلي وتلميع":"kom-vztc48",
      "المقاولات › التشطيبات › الجبس بورد والأسقف والقواطيع › أسقف جبس بورد":"kom-16ins94",
      "المقاولات › التشطيبات › الجبس بورد والأسقف والقواطيع › قواطيع وحوائط جبس بورد":"kom-1ezql2f",
      "المقاولات › التشطيبات › الجبس بورد والأسقف والقواطيع › أسقف معدنية ومربعات":"kom-1r52ww9",
      "المقاولات › التشطيبات › الجبس بورد والأسقف والقواطيع › كرانيش وديكورات جبسية":"kom-1czb6bj",
      "المقاولات › التشطيبات › الجبس بورد والأسقف والقواطيع › أسقف صوتية وماصة للصوت":"kom-1i3dpni",
      "المقاولات › التشطيبات › الأرضيات والسيراميك والبورسلين › سيراميك أرضيات وحوائط":"kom-13gi4ck",
      "المقاولات › التشطيبات › الأرضيات والسيراميك والبورسلين › بورسلين":"kom-1ovr2p5",
      "المقاولات › التشطيبات › الأرضيات والسيراميك والبورسلين › موزايكو وإنترلوك":"kom-c9a621",
      "المقاولات › الأعمال الإنشائية › الأعمال المدنية للمنشآت الخاصة › قواعد وميدات":"kom-cw0b94",
      "المقاولات › الأعمال الإنشائية › الأعمال المدنية للمنشآت الخاصة › خزانات وأحواض خرسانية":"kom-yvqc6r",
      "المقاولات › الأعمال الإنشائية › الأعمال المدنية للمنشآت الخاصة › قنوات وغرف خرسانية":"kom-1pondjd",
      "المقاولات › الأعمال الإنشائية › الأعمال المدنية للمنشآت الخاصة › أعمال خرسانية صناعية":"kom-g9qfzk",
      "المقاولات › التشطيبات › المحارة واللياسة › محارة داخلية":"kom-qk8grc",
      "المقاولات › التشطيبات › المحارة واللياسة › محارة خارجية":"kom-11h8uia",
      "المقاولات › التشطيبات › المحارة واللياسة › طرطشة وبؤج وأوتار":"kom-102rvqv",
      "المقاولات › التشطيبات › المحارة واللياسة › معالجة وترميم المحارة":"kom-p61j8d",
      "المقاولات › الأعمال الإنشائية › الشدات والنجارة المسلحة › شدات خشبية":"kom-e0s88d",
      "المقاولات › الأعمال الإنشائية › الشدات والنجارة المسلحة › شدات معدنية":"kom-bsgm24",
      "المقاولات › الأعمال الإنشائية › الشدات والنجارة المسلحة › شدات وأنظمة تسلق":"kom-1lgzocw",
      "المقاولات › الأعمال الإنشائية › الشدات والنجارة المسلحة › فك وتركيب الشدات":"kom-1tbpjtx",
      "المقاولات › الأعمال الإنشائية › أعمال المباني والقواطيع › مباني طوب أحمر":"kom-1sa8ll0",
      "المقاولات › الأعمال الإنشائية › أعمال المباني والقواطيع › مباني بلوك أسمنتي":"kom-1nlhhzp",
      "المقاولات › الأعمال الإنشائية › أعمال المباني والقواطيع › مباني طوب أبيض وAAC":"kom-1n12ubg",
      "المقاولات › الأعمال الإنشائية › أعمال المباني والقواطيع › قواطيع داخلية":"kom-19t3m9b",
      "المقاولات › الأعمال الإنشائية › أعمال الخرسانة › خرسانة جاهزة ومضخوخة":"kom-12n9qum",
      "المقاولات › الأعمال الإنشائية › أعمال الخرسانة › صب ومعالجة الخرسانة":"kom-x92ig1",
      "المقاولات › الأعمال الإنشائية › أعمال الخرسانة › خرسانة سابقة الصب":"kom-1uzq84k",
      "المقاولات › الأعمال الإنشائية › أعمال الخرسانة › منشآت خرسانية خاصة":"kom-esu1iv",
      "المقاولات › الأعمال الإنشائية › حديد التسليح › تقطيع وتشكيل حديد التسليح":"kom-19y62kz",
      "المقاولات › الأعمال الإنشائية › حديد التسليح › تركيب وربط حديد التسليح":"kom-1dfv2tm",
      "المقاولات › الأعمال الإنشائية › حديد التسليح › شبك تسليح":"kom-qsjhmn",
      "المقاولات › الأعمال الإنشائية › حديد التسليح › وصلات ميكانيكية وحديد خاص":"kom-kb2vl0",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › الهدم والإزالة › فك وإزالة منشآت معدنية":"kom-qsy9oc",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › الهدم والإزالة › رفع وفرز ونقل المخلفات":"kom-gq1h71",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › الخوازيق والأساسات العميقة › خوازيق خرسانية":"kom-gyackp",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › الخوازيق والأساسات العميقة › خوازيق حفر وصب بالموقع":"kom-n6nqek",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › الخوازيق والأساسات العميقة › خوازيق معدنية":"kom-114xljj",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › الخوازيق والأساسات العميقة › اختبارات الخوازيق":"kom-1xnu2j2",
      "المقاولات › الأعمال الإنشائية › أعمال الخرسانة › خرسانة عادية":"kom-eqsxwl",
      "المقاولات › الأعمال الإنشائية › أعمال الخرسانة › خرسانة مسلحة":"kom-cl3k7z",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › الإشراف وضبط الجودة والسلامة":"kom-78skhb",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › نمذجة معلومات البناء والتحول الرقمي":"kom-kmhw3t",
      "المقاولات › الصيانة والترميم والتشغيل › ترميم وإعادة تأهيل المنشآت":"kom-1maywf2",
      "المقاولات › الصيانة والترميم والتشغيل › صيانة التشطيبات والعزل":"kom-1v4a1vs",
      "المقاولات › الصيانة والترميم والتشغيل › صيانة الأنظمة الكهروميكانيكية":"kom-12bagv6",
      "المقاولات › الصيانة والترميم والتشغيل › صيانة الطرق والشبكات":"kom-1r6k32f",
      "المقاولات › الصيانة والترميم والتشغيل › التشغيل وإدارة المرافق":"kom-1gtel3f",
      "المقاولات › التوريدات والمعدات › توريدات الكهرباء والميكانيكا":"kom-1gdqdwh",
      "المقاولات › التوريدات والمعدات › المعدات الثقيلة ومعدات المواقع":"kom-dyh624",
      "المقاولات › التوريدات والمعدات › السقالات والشدات وأنظمة الوصول":"kom-wq1jfk",
      "المقاولات › التوريدات والمعدات › تأجير المعدات والخدمات المصاحبة":"kom-pohvc3",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › التصميمات الهندسية":"kom-asjxhb",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › المساحة والجسات والدراسات":"kom-p5yuxm",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › المكتب الفني وحصر الكميات":"kom-m5rv1h",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › إدارة المشروعات والتخطيط":"kom-vaglvm",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › الهياكل والمنشآت المعدنية":"kom-1jcqob0",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › التصنيع واللحام والأعمال المعدنية":"kom-ftc1d2",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › الخزانات والأوعية وخطوط العمليات":"kom-1eofhsa",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › المصانع وخطوط الإنتاج":"kom-19yhxe1",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › محطات الطاقة والمرافق الصناعية":"kom-1dhsbj3",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › المنشآت الرياضية والترفيهية":"kom-1e4dc8m",
      "المقاولات › التوريدات والمعدات › مواد البناء والإنشاء":"kom-hgj68c",
      "المقاولات › التوريدات والمعدات › مواد التشطيبات والواجهات":"kom-i8md7k",
      "المقاولات › الطرق والبنية التحتية › الطرق والرصف والأعمال المرورية":"kom-11fvncm",
      "المقاولات › الطرق والبنية التحتية › الكباري والأنفاق والمنشآت":"kom-1iwyyg7",
      "المقاولات › الطرق والبنية التحتية › السكك الحديدية والمطارات":"kom-helbwq",
      "المقاولات › الطرق والبنية التحتية › شبكات المياه والصرف ومحطات الرفع":"kom-au0dnb",
      "المقاولات › الطرق والبنية التحتية › شبكات الكهرباء والاتصالات الخارجية":"kom-15z1loa",
      "المقاولات › الطرق والبنية التحتية › شبكات الغاز والوقود وخطوط الأنابيب":"kom-1odzuic",
      "المقاولات › الطرق والبنية التحتية › الأعمال البحرية والساحلية":"kom-de7uyr",
      "المقاولات › الطرق والبنية التحتية › تنسيق المواقع والري الخارجي":"kom-1dqrspf",
      "المقاولات › الأعمال الكهروميكانيكية › الكهرباء والقوى والإنارة":"kom-a8p1lo",
      "المقاولات › الأعمال الكهروميكانيكية › التيار الخفيف والاتصالات والأمن":"kom-18njiz1",
      "المقاولات › الأعمال الكهروميكانيكية › السباكة وشبكات المياه والصرف":"kom-1mqsz7y",
      "المقاولات › الأعمال الكهروميكانيكية › التكييف والتبريد والتهوية":"kom-1ofa8f6",
      "المقاولات › الأعمال الكهروميكانيكية › مكافحة الحريق":"kom-1ds1b36",
      "المقاولات › الأعمال الكهروميكانيكية › المصاعد وأنظمة النقل الرأسي":"kom-sbni49",
      "المقاولات › الأعمال الكهروميكانيكية › التحكم الذكي وإدارة المباني":"kom-6h6cov",
      "المقاولات › الأعمال الكهروميكانيكية › الطاقة الاحتياطية والمتجددة":"kom-j40yjc",
      "المقاولات › التشطيبات › الأرضيات والسيراميك والبورسلين":"kom-1ge3mrb",
      "المقاولات › التشطيبات › الرخام والجرانيت والأحجار":"kom-72835c",
      "المقاولات › التشطيبات › الدهانات والكسوات والديكورات":"kom-toxt8k",
      "المقاولات › التشطيبات › الأبواب والنجارة والأعمال الخشبية":"kom-1sj4nfi",
      "المقاولات › التشطيبات › الألوميتال والزجاج والواجهات":"kom-173f5vi",
      "المقاولات › التشطيبات › الأعمال المعدنية المعمارية":"kom-14so5mx",
      "المقاولات › التشطيبات › العزل وحماية المباني":"kom-10qzhm7",
      "المقاولات › التشطيبات › الأعمال الصحية المعمارية":"kom-xx1fc",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › الخوازيق والأساسات العميقة":"kom-3nvlbm",
      "المقاولات › الأعمال الإنشائية › أعمال الخرسانة":"kom-1gyd7sr",
      "المقاولات › الأعمال الإنشائية › حديد التسليح":"kom-10d0jww",
      "المقاولات › الأعمال الإنشائية › الشدات والنجارة المسلحة":"kom-1ezvrbk",
      "المقاولات › الأعمال الإنشائية › أعمال المباني والقواطيع":"kom-agr9ff",
      "المقاولات › الأعمال الإنشائية › الأعمال المدنية للمنشآت الخاصة":"kom-14or0ae",
      "المقاولات › التشطيبات › المحارة واللياسة":"kom-i8ku60",
      "المقاولات › التشطيبات › الجبس بورد والأسقف والقواطيع":"kom-176fh4c",
      
      "المقاولات › الأعمال الإنشائية":"kom-1u17nd0",
      "المقاولات › التشطيبات":"kom-110uk7s",
      "المقاولات › الأعمال الكهروميكانيكية":"kom-153wiab",
      "المقاولات › الطرق والبنية التحتية":"kom-1glt1jr",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة":"kom-12xa9kv",
      "المقاولات › التوريدات والمعدات":"kom-kwznv6",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات":"kom-29lgit",
      "المقاولات › الصيانة والترميم والتشغيل":"kom-3ngnvq",
      "العقارات › بيع العقارات":"kom-1ceipk0",
      "العقارات › إيجار العقارات":"kom-114soog",
      "العقارات › العقارات التجارية":"kom-1qxqoe9",
      "التجارة › المنتجات والبضائع":"kom-15h76aj",
      "التجارة › الموردون وتجار الجملة":"kom-15sruio",
      "التجارة › التجارة الإلكترونية والتجزئة":"kom-1mdioa8",
      "التجارة › الفرص والشراكات التجارية":"kom-rw8qeu",
      "الخدمات › الخدمات الفنية والمهنية":"kom-10mie4o",
      "الخدمات › الخدمات المنزلية":"kom-w5wmdk",
      "الخدمات › خدمات الشركات والأعمال":"kom-pyzull",
      "التنمية الزراعية › الأراضي والاستصلاح الزراعي":"kom-10spd2r",
      "التنمية الزراعية › المحاصيل والإنتاج النباتي":"kom-1l9vann",
      "التنمية الزراعية › الإنتاج الحيواني والداجني":"kom-17stuug",
      "التنمية الزراعية › الاستزراع السمكي":"kom-1xhwo2t",
      "التنمية الزراعية › الري والميكنة والمستلزمات":"kom-1l5z88s",
      "الوظائف › الوظائف الهندسية والفنية":"kom-yo71hr",
      "الوظائف › الوظائف الإدارية والمالية":"kom-17g84lr",
      "الوظائف › الوظائف المهنية والحرفية":"kom-vgh8mg",
      "الوظائف › وظائف المبيعات وخدمة العملاء":"kom-11yjjg8",
      "الوظائف › وظائف النقل والضيافة والزراعة":"kom-1scd6cu",
      "الإعلانات › إعلانات الشركات والخدمات":"kom-10q5l86",
      "الإعلانات › العروض والطلبات التجارية":"kom-150p4ai",
      "الإعلانات › إعلانات العقارات والمركبات":"kom-1meu2ra",
      "المزيد › أقسام إضافية":"kom-18mej0g",
      "السيارات والنقل › السيارات والمركبات":"kom-1trx5y7",
      "السيارات والنقل › خدمات النقل":"kom-1mu23lv",
      "السيارات والنقل › قطع الغيار والصيانة":"kom-1mzkw1a",
      "الصناعة والتوريدات › المعدات الصناعية":"kom-eck2f0",
      "الصناعة والتوريدات › الخامات والمواد":"kom-35da32",
      "الصناعة والتوريدات › التصنيع والتشغيل":"kom-1orrfs4",
      "التعليم والتدريب › التدريب المهني":"kom-o8iky5",
      "التعليم والتدريب › الدورات التعليمية":"kom-1csxjlf",
      "التعليم والتدريب › المدارس والمراكز":"kom-1w8km5y",
      "الأثاث والتجهيزات › الأثاث المنزلي":"kom-o6ob2u",
      "الأثاث والتجهيزات › التجهيزات المكتبية":"kom-2znhys",
      "الأثاث والتجهيزات › الديكور والتصميم":"kom-iy7nl1",
      "السياحة والضيافة › الإقامة والمنشآت":"kom-13jgj7j",
      "السياحة والضيافة › خدمات الضيافة":"kom-13knucr",
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › المساحة وتجهيز الموقع":"kom-q26on8",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › المساحة وتجهيز الموقع › رفع مساحي وتوقيع محاور":"kom-1cumxmu",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › المساحة وتجهيز الموقع › تسوية وتجهيز الموقع":"kom-qheves",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › المساحة وتجهيز الموقع › أسوار مؤقتة ومرافق الموقع":"kom-liks3b",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › المساحة وتجهيز الموقع › طرق مؤقتة وتجهيزات الموقع":"kom-bqos5d",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › الحفر والردم والإحلال":"kom-910zg2",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › الحفر والردم والإحلال › حفر عام وحفر أساسات":"kom-1cl5na8",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › الحفر والردم والإحلال › ردم وإحلال تربة":"kom-bsm7r2",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › الحفر والردم والإحلال › دمك واختبارات كثافة":"kom-ocko62",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › الحفر والردم والإحلال › نقل ناتج الحفر":"kom-1gizn6h",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › سند جوانب الحفر ونزح المياه":"kom-1pn1i46",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › سند جوانب الحفر ونزح المياه › سند جوانب الحفر":"kom-ct0p91",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › سند جوانب الحفر ونزح المياه › خوازيق وسند مؤقت":"kom-1eyp45s",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › سند جوانب الحفر ونزح المياه › نزح المياه الجوفية":"kom-8emb7c",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › سند جوانب الحفر ونزح المياه › تخفيض منسوب المياه":"kom-xeawnn",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › الهدم والإزالة":"kom-1tmceba",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › الهدم والإزالة › هدم كلي وجزئي":"kom-7al2o0",
      "المقاولات › الأعمال التمهيدية وتجهيز المواقع › الهدم والإزالة › تكسير وإزالة خرسانة":"kom-1yzqxz6",
      "السيارات والنقل › السيارات والمركبات › مركبات تجارية › حافلات وميكروباصات":"kom-1qzxhi2",
      "المقاولات › الأعمال الإنشائية › أعمال المباني والقواطيع › مباني مقاومة للحريق":"kom-1wmio6j",
      "المقاولات › التشطيبات › الأبواب والنجارة والأعمال الخشبية › HPL والقشرة":"kom-1yfxekb",
      "المقاولات › التشطيبات › الأبواب والنجارة والأعمال الخشبية › أعمال نجارة الموقع":"kom-1ljfbq0",
      "المقاولات › التشطيبات › الأعمال المعدنية المعمارية › أبواب وشبابيك حديد":"kom-6h7n34",
      "المقاولات › التشطيبات › الأعمال المعدنية المعمارية › درابزين وسلالم معدنية":"kom-1tdnxlr",
      "المقاولات › التشطيبات › الأعمال المعدنية المعمارية › ستانلس ستيل":"kom-1gywtsn",
      "المقاولات › التشطيبات › الأعمال المعدنية المعمارية › مظلات وسواتر وبرجولات":"kom-16il7qy",
      "المقاولات › التشطيبات › العزل وحماية المباني › عزل مائي للأسطح والحمامات":"kom-117dyyu",
      "المقاولات › التشطيبات › العزل وحماية المباني › عزل حراري":"kom-111kalo",
      "المقاولات › التشطيبات › العزل وحماية المباني › عزل صوتي":"kom-gh544x",
      "المقاولات › التشطيبات › العزل وحماية المباني › عزل أساسات وبدرومات":"kom-dl623h",
      "المقاولات › التشطيبات › العزل وحماية المباني › حقن ومعالجة الشروخ":"kom-pbmzu",
      "المقاولات › التشطيبات › الأعمال الصحية المعمارية › تركيب أطقم صحية":"kom-cahhjw",
      "المقاولات › التشطيبات › الأعمال الصحية المعمارية › خلاطات وإكسسوارات":"kom-ep2x3a",
      "المقاولات › التشطيبات › الأعمال الصحية المعمارية › كبائن شاور وزجاج حمامات":"kom-1602o",
      "المقاولات › التشطيبات › الأعمال الصحية المعمارية › وحدات ومستلزمات حمامات":"kom-f02pxk",
      "المقاولات › الأعمال الكهروميكانيكية › الكهرباء والقوى والإنارة › تمديدات وكابلات":"kom-1gq6bs1",
      "المقاولات › الأعمال الكهروميكانيكية › الكهرباء والقوى والإنارة › لوحات توزيع وتحكم":"kom-1zx0kg",
      "المقاولات › الأعمال الكهروميكانيكية › الكهرباء والقوى والإنارة › إنارة داخلية وخارجية":"kom-3na5fe",
      "المقاولات › الأعمال الكهروميكانيكية › الكهرباء والقوى والإنارة › تأريض وحماية من الصواعق":"kom-154527l",
      "المقاولات › الأعمال الكهروميكانيكية › الكهرباء والقوى والإنارة › محولات ومهمات كهربائية":"kom-aoxzsg",
      "المقاولات › الأعمال الكهروميكانيكية › التيار الخفيف والاتصالات والأمن › شبكات بيانات وإنترنت":"kom-1948mp1",
      "المقاولات › الأعمال الكهروميكانيكية › التيار الخفيف والاتصالات والأمن › كاميرات مراقبة":"kom-16a37ee",
      "المقاولات › الأعمال الكهروميكانيكية › التيار الخفيف والاتصالات والأمن › إنذار وكشف الحريق":"kom-5wzj4x",
      "المقاولات › الأعمال الكهروميكانيكية › التيار الخفيف والاتصالات والأمن › أنظمة صوت واجتماعات":"kom-1ity5dg",
      "المقاولات › الأعمال الكهروميكانيكية › التيار الخفيف والاتصالات والأمن › تحكم دخول وسنترالات":"kom-a4hv8r",
      "المقاولات › الأعمال الكهروميكانيكية › التيار الخفيف والاتصالات والأمن › أنظمة أمن ومراقبة مركزية":"kom-10dlt4m",
      "المقاولات › الأعمال الكهروميكانيكية › التكييف والتبريد والتهوية › تهوية وسحب دخان":"kom-vnu89w",
      "المقاولات › الأعمال الكهروميكانيكية › التكييف والتبريد والتهوية › عزل مجاري الهواء":"kom-3schww",
      "المقاولات › الأعمال الكهروميكانيكية › مكافحة الحريق › شبكات رش آلي":"kom-1lvgpo9",
      "المقاولات › الأعمال الكهروميكانيكية › مكافحة الحريق › خراطيم وحنفيات حريق":"kom-17gpt7j",
      "المقاولات › الأعمال الكهروميكانيكية › مكافحة الحريق › مضخات حريق":"kom-1e001lo",
      "المقاولات › الأعمال الكهروميكانيكية › مكافحة الحريق › أنظمة إطفاء خاصة":"kom-2scmz",
      "المقاولات › الأعمال الكهروميكانيكية › المصاعد وأنظمة النقل الرأسي › مصاعد ركاب":"kom-1t71q47",
      "المقاولات › الأعمال الكهروميكانيكية › المصاعد وأنظمة النقل الرأسي › مصاعد بضائع":"kom-ca67ym",
      "المقاولات › الأعمال الكهروميكانيكية › المصاعد وأنظمة النقل الرأسي › سلالم متحركة":"kom-pr5gkp",
      "المقاولات › الأعمال الكهروميكانيكية › المصاعد وأنظمة النقل الرأسي › مصاعد خدمة ومنصات رفع":"kom-rya8f5",
      "المقاولات › الأعمال الكهروميكانيكية › التحكم الذكي وإدارة المباني › أنظمة إدارة المباني BMS":"kom-19s6t92",
      "المقاولات › الأعمال الكهروميكانيكية › التحكم الذكي وإدارة المباني › تحكم وإضاءة ذكية":"kom-bv690k",
      "المقاولات › الأعمال الكهروميكانيكية › التحكم الذكي وإدارة المباني › عدادات وأنظمة قياس":"kom-1sjbpbp",
      "المقاولات › الأعمال الكهروميكانيكية › السباكة وشبكات المياه والصرف › شبكات تغذية المياه":"kom-vkb8ft",
      "المقاولات › الأعمال الكهروميكانيكية › السباكة وشبكات المياه والصرف › شبكات الصرف الصحي":"kom-3dc841",
      "المقاولات › الأعمال الكهروميكانيكية › السباكة وشبكات المياه والصرف › شبكات صرف الأمطار":"kom-1xw2ar9",
      "المقاولات › الأعمال الكهروميكانيكية › السباكة وشبكات المياه والصرف › مضخات وخزانات":"kom-pn52uu",
      "المقاولات › الأعمال الكهروميكانيكية › السباكة وشبكات المياه والصرف › معالجة وتنقية المياه":"kom-20gkq9",
      "المقاولات › الأعمال الكهروميكانيكية › التكييف والتبريد والتهوية › تكييف منفصل ومركزي":"kom-32ze2w",
      "المقاولات › الأعمال الكهروميكانيكية › التكييف والتبريد والتهوية › Chiller وVRF":"kom-1n821kl",
      "المقاولات › الأعمال الكهروميكانيكية › التكييف والتبريد والتهوية › مجاري هواء ودكت":"kom-1elrgss",
      "المقاولات › الأعمال الكهروميكانيكية › الطاقة الاحتياطية والمتجددة › مولدات كهرباء":"kom-eu3nry",
      "المقاولات › الأعمال الكهروميكانيكية › الطاقة الاحتياطية والمتجددة › UPS وبطاريات":"kom-1mqk4ow",
      "المقاولات › الأعمال الكهروميكانيكية › الطاقة الاحتياطية والمتجددة › أنظمة طاقة شمسية":"kom-1o6lcav",
      "المقاولات › الطرق والبنية التحتية › الطرق والرصف والأعمال المرورية › طبقات التربة والأساس":"kom-1opwm3c",
      "المقاولات › الطرق والبنية التحتية › الطرق والرصف والأعمال المرورية › رصف أسفلت وخرسانة":"kom-n4fg3g",
      "المقاولات › الطرق والبنية التحتية › الطرق والرصف والأعمال المرورية › إنترلوك وبردورات":"kom-1tr706v",
      "المقاولات › الطرق والبنية التحتية › الطرق والرصف والأعمال المرورية › تخطيط وعلامات مرورية":"kom-zsacby",
      "المقاولات › الطرق والبنية التحتية › الطرق والرصف والأعمال المرورية › حواجز وأعمال سلامة الطرق":"kom-1v3zdl1",
      "المقاولات › الطرق والبنية التحتية › الكباري والأنفاق والمنشآت › كباري خرسانية ومعدنية":"kom-9q463m",
      "المقاولات › الطرق والبنية التحتية › الكباري والأنفاق والمنشآت › أنفاق وممرات":"kom-11wye94",
      "المقاولات › الطرق والبنية التحتية › الكباري والأنفاق والمنشآت › عبارات ومنشآت تصريف":"kom-1qd3k2x",
      "المقاولات › الطرق والبنية التحتية › الكباري والأنفاق والمنشآت › فواصل ومساند الكباري":"kom-19518lq",
      "المقاولات › الطرق والبنية التحتية › السكك الحديدية والمطارات › خطوط وسكك حديدية":"kom-m4oljh",
      "المقاولات › الطرق والبنية التحتية › السكك الحديدية والمطارات › إشارات وتحكم السكك":"kom-1pt2erf",
      "المقاولات › الطرق والبنية التحتية › السكك الحديدية والمطارات › مدارج وممرات مطارات":"kom-1kwmk2h",
      "المقاولات › الطرق والبنية التحتية › السكك الحديدية والمطارات › ساحات ومواقف ومناطق تشغيل":"kom-5x71lq",
      "المقاولات › الطرق والبنية التحتية › شبكات المياه والصرف ومحطات الرفع › خطوط وشبكات مياه":"kom-mau0bo",
      "المقاولات › الطرق والبنية التحتية › شبكات المياه والصرف ومحطات الرفع › شبكات صرف صحي":"kom-1gqph00",
      "المقاولات › الطرق والبنية التحتية › شبكات المياه والصرف ومحطات الرفع › صرف أمطار":"kom-1ndklfp",
      "المقاولات › الطرق والبنية التحتية › شبكات المياه والصرف ومحطات الرفع › خطوط طرد ومحطات رفع":"kom-wcif3r",
      "المقاولات › الطرق والبنية التحتية › شبكات المياه والصرف ومحطات الرفع › محطات معالجة وتنقية":"kom-wpf4j2",
      "المقاولات › الطرق والبنية التحتية › شبكات الكهرباء والاتصالات الخارجية › كابلات وشبكات كهرباء":"kom-x9avg4",
      "المقاولات › الطرق والبنية التحتية › شبكات الكهرباء والاتصالات الخارجية › محطات ومحولات توزيع":"kom-gv0hp8",
      "المقاولات › الطرق والبنية التحتية › شبكات الكهرباء والاتصالات الخارجية › إنارة طرق":"kom-4bv6zs",
      "المقاولات › الطرق والبنية التحتية › شبكات الكهرباء والاتصالات الخارجية › اتصالات وألياف ضوئية":"kom-z1nemg",
      "المقاولات › الطرق والبنية التحتية › شبكات الغاز والوقود وخطوط الأنابيب › خطوط وشبكات غاز":"kom-1ndtby7",
      "المقاولات › الطرق والبنية التحتية › شبكات الغاز والوقود وخطوط الأنابيب › خطوط وقود ومنتجات بترولية":"kom-1artjeb",
      "المقاولات › الطرق والبنية التحتية › شبكات الغاز والوقود وخطوط الأنابيب › محطات تنظيم وقياس":"kom-77b02r",
      "المقاولات › الطرق والبنية التحتية › شبكات الغاز والوقود وخطوط الأنابيب › اختبارات وربط خطوط":"kom-1xiouak",
      "المقاولات › الطرق والبنية التحتية › الأعمال البحرية والساحلية › أرصفة وموانئ":"kom-ye2bxu",
      "المقاولات › الطرق والبنية التحتية › الأعمال البحرية والساحلية › حماية الشواطئ":"kom-xqjkwi",
      "المقاولات › الطرق والبنية التحتية › الأعمال البحرية والساحلية › تكريك وأعمال بحرية":"kom-oaso2f",
      "المقاولات › الطرق والبنية التحتية › الأعمال البحرية والساحلية › منشآت ومراسي بحرية":"kom-pupb3h",
      "المقاولات › الطرق والبنية التحتية › تنسيق المواقع والري الخارجي › لاندسكيب وزراعة":"kom-1c0m4yf",
      "المقاولات › الطرق والبنية التحتية › تنسيق المواقع والري الخارجي › شبكات ري وحدائق":"kom-1e0w4ud",
      "المقاولات › الطرق والبنية التحتية › تنسيق المواقع والري الخارجي › أرضيات وممرات خارجية":"kom-17w1u4h",
      "المقاولات › الطرق والبنية التحتية › تنسيق المواقع والري الخارجي › أسوار وبوابات الموقع":"kom-1v2kqe8",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › الهياكل والمنشآت المعدنية › هياكل حديدية":"kom-1202j5n",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › الهياكل والمنشآت المعدنية › جمالونات ومستودعات":"kom-1a3npiu",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › الهياكل والمنشآت المعدنية › تصنيع وتركيب قطاعات":"kom-hbrwbk",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › الهياكل والمنشآت المعدنية › منشآت معدنية متعددة الطوابق":"kom-egimd1",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › التصنيع واللحام والأعمال المعدنية › تقطيع وتشكيل معادن":"kom-1xjj3i3",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › التصنيع واللحام والأعمال المعدنية › تجميع ولحام صناعي":"kom-n91kac",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › التصنيع واللحام والأعمال المعدنية › أعمال ستانلس ومعادن خاصة":"kom-x7bb2u",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › الخزانات والأوعية وخطوط العمليات › خزانات معدنية":"kom-iaac6a",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › الخزانات والأوعية وخطوط العمليات › أوعية ومعدات ضغط":"kom-19wu0c2",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › الخزانات والأوعية وخطوط العمليات › خطوط مواسير صناعية":"kom-setery",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › الخزانات والأوعية وخطوط العمليات › عزل وحماية خطوط ومعدات":"kom-sqldbt",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › المصانع وخطوط الإنتاج › أعمال مدنية للمصانع":"kom-xdedim",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › المصانع وخطوط الإنتاج › تركيب معدات وخطوط إنتاج":"kom-1wxk4m7",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › المصانع وخطوط الإنتاج › فك ونقل وإعادة تركيب معدات":"kom-12lh7zk",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › المصانع وخطوط الإنتاج › تشغيل وتجارب ما قبل التسليم":"kom-8wxfvo",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › محطات الطاقة والمرافق الصناعية › محطات توليد الطاقة":"kom-jsil1y",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › محطات الطاقة والمرافق الصناعية › محطات محولات":"kom-82snay",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › محطات الطاقة والمرافق الصناعية › غلايات ومبادلات حرارية":"kom-ay2vum",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › محطات الطاقة والمرافق الصناعية › أنظمة هواء مضغوط ومرافق":"kom-42sxbz",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › المنشآت الرياضية والترفيهية › حمامات سباحة":"kom-q34u69",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › المنشآت الرياضية والترفيهية › ملاعب وأرضيات رياضية":"kom-r6g495",
      "المقاولات › المنشآت المعدنية والأعمال الخاصة › المنشآت الرياضية والترفيهية › مدرجات ومنشآت ترفيهية":"kom-1psvc7",
      "المقاولات › التوريدات والمعدات › مواد البناء والإنشاء › حديد وأسمنت وخرسانة":"kom-fwpho4",
      "المقاولات › التوريدات والمعدات › مواد البناء والإنشاء › طوب وبلوك ومواد مباني":"kom-ktwr7n",
      "المقاولات › التوريدات والمعدات › مواد البناء والإنشاء › خشب وحديد تسليح ومستلزمات شدات":"kom-yeyeuj",
      "المقاولات › التوريدات والمعدات › مواد البناء والإنشاء › مواد عزل وكيماويات بناء":"kom-nwoojs",
      "المقاولات › التوريدات والمعدات › مواد التشطيبات والواجهات › جبس بورد وأسقف":"kom-1h1oi82",
      "المقاولات › التوريدات والمعدات › مواد التشطيبات والواجهات › رخام وجرانيت وأحجار":"kom-q0eon5",
      "المقاولات › التوريدات والمعدات › مواد التشطيبات والواجهات › سيراميك وبورسلين":"kom-4cpkff",
      "المقاولات › التوريدات والمعدات › مواد التشطيبات والواجهات › ألوميتال وزجاج وواجهات":"kom-aqg11",
      "المقاولات › التوريدات والمعدات › مواد التشطيبات والواجهات › دهانات ومواد لاصقة":"kom-11gc782",
      "المقاولات › التوريدات والمعدات › توريدات الكهرباء والميكانيكا › كابلات ولوحات ومهمات كهرباء":"kom-s2og8p",
      "المقاولات › التوريدات والمعدات › توريدات الكهرباء والميكانيكا › مضخات ومحركات ومولدات":"kom-1i6s0q7",
      "المقاولات › التوريدات والمعدات › توريدات الكهرباء والميكانيكا › معدات تكييف وتهوية":"kom-1susugx",
      "المقاولات › التوريدات والمعدات › توريدات الكهرباء والميكانيكا › مواسير وصمامات وأدوات صحية":"kom-vz1qje",
      "المقاولات › التوريدات والمعدات › توريدات الكهرباء والميكانيكا › معدات وأنظمة حريق":"kom-eh5uds",
      "المقاولات › التوريدات والمعدات › المعدات الثقيلة ومعدات المواقع › حفارات ولوادر ومعدات ترابية":"kom-1ka4abb",
      "المقاولات › التوريدات والمعدات › المعدات الثقيلة ومعدات المواقع › أوناش ومعدات رفع":"kom-1z1izh",
      "المقاولات › التوريدات والمعدات › المعدات الثقيلة ومعدات المواقع › معدات رصف وطرق":"kom-1iq1rp",
      "المقاولات › التوريدات والمعدات › المعدات الثقيلة ومعدات المواقع › معدات خرسانة وضخ":"kom-1jubjia",
      "المقاولات › التوريدات والمعدات › المعدات الثقيلة ومعدات المواقع › معدات لحام وقطع":"kom-1gysyab",
      "المقاولات › التوريدات والمعدات › السقالات والشدات وأنظمة الوصول › سقالات معدنية":"kom-stvklh",
      "المقاولات › التوريدات والمعدات › السقالات والشدات وأنظمة الوصول › شدات ودعائم":"kom-1dljyfq",
      "المقاولات › التوريدات والمعدات › السقالات والشدات وأنظمة الوصول › مصاعد ووسائل رفع مؤقتة":"kom-1e04wm2",
      "المقاولات › التوريدات والمعدات › تأجير المعدات والخدمات المصاحبة › تأجير معدات بدون مشغل":"kom-1cnydo9",
      "المقاولات › التوريدات والمعدات › تأجير المعدات والخدمات المصاحبة › تأجير معدات بمشغل":"kom-gzi0k0",
      "المقاولات › التوريدات والمعدات › تأجير المعدات والخدمات المصاحبة › نقل المعدات والآلات":"kom-u3tedm",
      "المقاولات › التوريدات والمعدات › تأجير المعدات والخدمات المصاحبة › صيانة ودعم المعدات بالموقع":"kom-hyod1r",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › التصميمات الهندسية › تصميم معماري":"kom-6k6261",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › التصميمات الهندسية › تصميم إنشائي":"kom-1glgwb6",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › التصميمات الهندسية › تصميم كهرباء وميكانيكا":"kom-xelsp8",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › التصميمات الهندسية › تصميم طرق وبنية تحتية":"kom-1oqqred",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › التصميمات الهندسية › تصميم صناعي وأنظمة خاصة":"kom-1ec9n4d",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › المساحة والجسات والدراسات › رفع مساحي وتوقيع":"kom-fqeuq0",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › المساحة والجسات والدراسات › GPS وTotal Station":"kom-1h10iia",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › المساحة والجسات والدراسات › جسات واختبارات تربة":"kom-1armn1c",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › المساحة والجسات والدراسات › دراسات هيدرولوجية وجيوتقنية":"kom-k747ck",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › المكتب الفني وحصر الكميات › حصر كميات ومقايسات":"kom-ksegeh",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › المكتب الفني وحصر الكميات › مستخلصات ومطالبات":"kom-kpsf4t",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › المكتب الفني وحصر الكميات › رسومات تنفيذية وShop Drawings":"kom-ez6tji",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › المكتب الفني وحصر الكميات › مراجعة مواصفات واعتمادات مواد":"kom-ugcpkw",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › إدارة المشروعات والتخطيط › إدارة مواقع ومشروعات":"kom-12vwilm",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › إدارة المشروعات والتخطيط › تخطيط ومتابعة زمنية":"kom-4pxd98",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › إدارة المشروعات والتخطيط › إدارة عقود ومشتريات":"kom-ksj1yu",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › إدارة المشروعات والتخطيط › إدارة مخاطر وتكاليف":"kom-wo5ji2",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › الإشراف وضبط الجودة والسلامة › إشراف هندسي":"kom-9umkvm",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › الإشراف وضبط الجودة والسلامة › اختبارات خرسانة وحديد":"kom-1pdvncm",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › الإشراف وضبط الجودة والسلامة › اختبارات مواد وطرق":"kom-167wfwe",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › الإشراف وضبط الجودة والسلامة › اختبارات تشغيل وتسليم":"kom-19xix0l",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › الإشراف وضبط الجودة والسلامة › سلامة وصحة مهنية":"kom-1lbwwdz",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › نمذجة معلومات البناء والتحول الرقمي › نمذجة BIM":"kom-73xpeb",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › نمذجة معلومات البناء والتحول الرقمي › تنسيق وكشف التعارضات":"kom-9coyhx",
      "المقاولات › التصميم والاستشارات وإدارة المشروعات › نمذجة معلومات البناء والتحول الرقمي › نماذج وحصر رقمي":"kom-1rqdhwy",
      "المقاولات › الصيانة والترميم والتشغيل › ترميم وإعادة تأهيل المنشآت › معالجة شروخ وهبوط":"kom-1x7c94h",
      "المقاولات › الصيانة والترميم والتشغيل › ترميم وإعادة تأهيل المنشآت › تدعيم وتقوية إنشائية":"kom-1fqysfp",
      "المقاولات › الصيانة والترميم والتشغيل › ترميم وإعادة تأهيل المنشآت › ترميم واجهات وعناصر معمارية":"kom-xj4dwo",
      "المقاولات › الصيانة والترميم والتشغيل › ترميم وإعادة تأهيل المنشآت › إصلاح خرسانة وحماية حديد":"kom-iw7wh",
      "المقاولات › الصيانة والترميم والتشغيل › صيانة التشطيبات والعزل › صيانة دهانات وواجهات":"kom-1jx27yq",
      "المقاولات › الصيانة والترميم والتشغيل › صيانة التشطيبات والعزل › إصلاح أرضيات وكسوات":"kom-1l8gw98",
      "المقاولات › الصيانة والترميم والتشغيل › صيانة التشطيبات والعزل › معالجة تسربات وعزل":"kom-dewq0o",
      "المقاولات › الصيانة والترميم والتشغيل › صيانة الأنظمة الكهروميكانيكية › صيانة كهرباء ولوحات":"kom-vog6ae",
      "المقاولات › الصيانة والترميم والتشغيل › صيانة الأنظمة الكهروميكانيكية › صيانة تكييف وتهوية":"kom-nwbtpl",
      "المقاولات › الصيانة والترميم والتشغيل › صيانة الأنظمة الكهروميكانيكية › صيانة سباكة ومضخات":"kom-1kgxu61",
      "المقاولات › الصيانة والترميم والتشغيل › صيانة الأنظمة الكهروميكانيكية › صيانة مصاعد وأنظمة حريق":"kom-1dliq47",
      "المقاولات › الصيانة والترميم والتشغيل › صيانة الأنظمة الكهروميكانيكية › صيانة أنظمة تحكم واتصالات":"kom-tt9i0l",
      "المقاولات › الصيانة والترميم والتشغيل › صيانة الطرق والشبكات › صيانة ورصف الطرق":"kom-l6jjiu",
      "المقاولات › الصيانة والترميم والتشغيل › صيانة الطرق والشبكات › صيانة شبكات المياه والصرف":"kom-et0mge",
      "المقاولات › الصيانة والترميم والتشغيل › صيانة الطرق والشبكات › صيانة إنارة وشبكات كهرباء":"kom-u9s91d",
      "المقاولات › الصيانة والترميم والتشغيل › صيانة الطرق والشبكات › صيانة خطوط ومرافق صناعية":"kom-1exhjc0",
      "المقاولات › الصيانة والترميم والتشغيل › التشغيل وإدارة المرافق › تشغيل مبانٍ ومرافق":"kom-shuk4g",
      "المقاولات › الصيانة والترميم والتشغيل › التشغيل وإدارة المرافق › إدارة المرافق والصيانة الدورية":"kom-qqzs3f",
      "المقاولات › الصيانة والترميم والتشغيل › التشغيل وإدارة المرافق › تشغيل محطات ومرافق خدمية":"kom-1egcs94",
      "المقاولات › الصيانة والترميم والتشغيل › التشغيل وإدارة المرافق › نظافة ما بعد الإنشاء":"kom-hjbj90",
      "العقارات › بيع العقارات › شقق سكنية":"kom-1cfj2nv",
      "العقارات › بيع العقارات › شقق سكنية › شقق جاهزة":"kom-1wvthb6",
      "العقارات › بيع العقارات › شقق سكنية › شقق تحت الإنشاء":"kom-dem1h4",
      "العقارات › بيع العقارات › فيلات":"kom-yhyv0m",
      "العقارات › بيع العقارات › فيلات › فيلات مستقلة":"kom-ujythv",
      "العقارات › بيع العقارات › فيلات › تاون هاوس":"kom-5012fo",
      "العقارات › بيع العقارات › أراضٍ":"kom-13m2sm6",
      "العقارات › بيع العقارات › أراضٍ › أراضٍ سكنية":"kom-s1age1",
      "العقارات › بيع العقارات › أراضٍ › أراضٍ تجارية":"kom-cfmbpf",
      "العقارات › إيجار العقارات › سكني":"kom-19xttkg",
      "العقارات › إيجار العقارات › سكني › شقق للإيجار":"kom-79z9dr",
      "العقارات › إيجار العقارات › سكني › فيلات للإيجار":"kom-tbr1on",
      "العقارات › إيجار العقارات › تجاري وإداري":"kom-xdhouw",
      "العقارات › إيجار العقارات › تجاري وإداري › محلات":"kom-1qsn395",
      "العقارات › إيجار العقارات › تجاري وإداري › مكاتب إدارية":"kom-16hy1h6",
      "العقارات › العقارات التجارية › محلات":"kom-3n8ax0",
      "العقارات › العقارات التجارية › محلات › بيع محلات":"kom-1k1k49g",
      "العقارات › العقارات التجارية › محلات › إيجار محلات":"kom-1xo8s2c",
      "العقارات › العقارات التجارية › مكاتب ومخازن":"kom-15h2y2o",
      "العقارات › العقارات التجارية › مكاتب ومخازن › مكاتب":"kom-1ubfrt9",
      "العقارات › العقارات التجارية › مكاتب ومخازن › مخازن":"kom-1u1y2mi",
      "التجارة › المنتجات والبضائع › مواد البناء والتشطيب":"kom-j9145n",
      "التجارة › المنتجات والبضائع › مواد البناء والتشطيب › حديد وأسمنت وخرسانة":"kom-7imcqf",
      "التجارة › المنتجات والبضائع › مواد البناء والتشطيب › طوب ومواد مباني":"kom-8n7wup",
      "التجارة › المنتجات والبضائع › مواد البناء والتشطيب › دهانات وعزل وتشطيب":"kom-1i30vnb",
      "التجارة › المنتجات والبضائع › الأجهزة والمعدات":"kom-1ib6us4",
      "التجارة › المنتجات والبضائع › الأجهزة والمعدات › معدات صناعية":"kom-1r2bjbq",
      "التجارة › المنتجات والبضائع › الأجهزة والمعدات › أجهزة كهربائية":"kom-um5jke",
      "التجارة › المنتجات والبضائع › الأجهزة والمعدات › معدات ومستلزمات مواقع":"kom-3qs8vd",
      "التجارة › المنتجات والبضائع › السلع والمنتجات العامة":"kom-102fp02",
      "التجارة › المنتجات والبضائع › السلع والمنتجات العامة › منتجات استهلاكية":"kom-ocqps4",
      "التجارة › المنتجات والبضائع › السلع والمنتجات العامة › منتجات منزلية":"kom-tywx30",
      "التجارة › المنتجات والبضائع › السلع والمنتجات العامة › منتجات مكتبية":"kom-10h4v73",
      "التجارة › الموردون وتجار الجملة › موردو مواد البناء":"kom-13y3n7p",
      "التجارة › الموردون وتجار الجملة › موردو مواد البناء › موردون وموزعون":"kom-14gd4n8",
      "التجارة › الموردون وتجار الجملة › موردو مواد البناء › مصانع ومنتجون":"kom-1joerqi",
      "التجارة › الموردون وتجار الجملة › موردو المعدات":"kom-bfwkya",
      "التجارة › الموردون وتجار الجملة › موردو المعدات › معدات وآلات":"kom-1y7towh",
      "التجارة › الموردون وتجار الجملة › موردو المعدات › قطع غيار":"kom-8grqga",
      "التجارة › الموردون وتجار الجملة › تجار الجملة والتوزيع":"kom-1bg54b5",
      "التجارة › الموردون وتجار الجملة › تجار الجملة والتوزيع › توزيع محلي":"kom-dl9k42",
      "التجارة › الموردون وتجار الجملة › تجار الجملة والتوزيع › توريد للشركات":"kom-wswjno",
      "التجارة › التجارة الإلكترونية والتجزئة › متاجر إلكترونية":"kom-hr5osl",
      "التجارة › التجارة الإلكترونية والتجزئة › متاجر إلكترونية › متاجر متخصصة":"kom-1f2bvtc",
      "التجارة › التجارة الإلكترونية والتجزئة › متاجر إلكترونية › بيع عبر الإنترنت":"kom-138fsnz",
      "التجارة › التجارة الإلكترونية والتجزئة › محلات ومعارض":"kom-1bsoiqv",
      "التجارة › التجارة الإلكترونية والتجزئة › محلات ومعارض › معارض ومنافذ بيع":"kom-1vvk7vn",
      "التجارة › التجارة الإلكترونية والتجزئة › محلات ومعارض › تجارة التجزئة":"kom-n5mp80",
      "التجارة › الفرص والشراكات التجارية › الشراكات والاستثمار التجاري":"kom-1bd7qzh",
      "التجارة › الفرص والشراكات التجارية › الشراكات والاستثمار التجاري › شراكات تشغيل":"kom-1p66hg7",
      "التجارة › الفرص والشراكات التجارية › الشراكات والاستثمار التجاري › شراكات توزيع":"kom-gs2t04",
      "التجارة › الفرص والشراكات التجارية › الوكالات والامتياز التجاري":"kom-140i8xf",
      "التجارة › الفرص والشراكات التجارية › الوكالات والامتياز التجاري › وكالات تجارية":"kom-15m7lln",
      "التجارة › الفرص والشراكات التجارية › الوكالات والامتياز التجاري › امتياز تجاري":"kom-vm91eq",
      "الخدمات › الخدمات الفنية والمهنية › الصيانة والإصلاح":"kom-16tg92t",
      "الخدمات › الخدمات الفنية والمهنية › الصيانة والإصلاح › صيانة كهرباء":"kom-14h1f75",
      "الخدمات › الخدمات الفنية والمهنية › الصيانة والإصلاح › صيانة تكييف":"kom-fjh9wc",
      "الخدمات › الخدمات الفنية والمهنية › الصيانة والإصلاح › صيانة أجهزة ومعدات":"kom-wxus93",
      "الخدمات › الخدمات الفنية والمهنية › التصميم والاستشارات":"kom-s9xxf8",
      "الخدمات › الخدمات الفنية والمهنية › التصميم والاستشارات › تصميم هندسي":"kom-121dmyo",
      "الخدمات › الخدمات الفنية والمهنية › التصميم والاستشارات › تصميم جرافيك وهوية":"kom-hzpv2b",
      "الخدمات › الخدمات الفنية والمهنية › التصميم والاستشارات › إشراف فني":"kom-1ejrett",
      "الخدمات › الخدمات الفنية والمهنية › خدمات القياس والفحص":"kom-1t9fcmy",
      "الخدمات › الخدمات الفنية والمهنية › خدمات القياس والفحص › معاينة وفحص فني":"kom-1ai8qsg",
      "الخدمات › الخدمات الفنية والمهنية › خدمات القياس والفحص › اختبارات ومعايرة":"kom-ul5b43",
      "الخدمات › الخدمات المنزلية › النظافة والعناية بالمكان":"kom-1fwnl4c",
      "الخدمات › الخدمات المنزلية › النظافة والعناية بالمكان › تنظيف منازل":"kom-1quqpvx",
      "الخدمات › الخدمات المنزلية › النظافة والعناية بالمكان › تنظيف مقرات وشركات":"kom-mxkwxd",
      "الخدمات › الخدمات المنزلية › النقل والتجهيز المنزلي":"kom-1h8a1t3",
      "الخدمات › الخدمات المنزلية › النقل والتجهيز المنزلي › نقل أثاث":"kom-pt5ltr",
      "الخدمات › الخدمات المنزلية › النقل والتجهيز المنزلي › فك وتركيب أثاث":"kom-140o86f",
      "الخدمات › الخدمات المنزلية › الصيانة المنزلية":"kom-ppycyt",
      "الخدمات › الخدمات المنزلية › الصيانة المنزلية › سباكة منزلية":"kom-iuqx7p",
      "الخدمات › الخدمات المنزلية › الصيانة المنزلية › كهرباء منزلية":"kom-1khmldm",
      "الخدمات › الخدمات المنزلية › الصيانة المنزلية › نجارة وأقفال":"kom-1vu791d",
      "الخدمات › خدمات الشركات والأعمال › الخدمات الإدارية والمحاسبية":"kom-mbs4vb",
      "الخدمات › خدمات الشركات والأعمال › الخدمات الإدارية والمحاسبية › إدارة وتشغيل":"kom-1e7tllw",
      "الخدمات › خدمات الشركات والأعمال › الخدمات الإدارية والمحاسبية › محاسبة ومسك دفاتر":"kom-3asbvd",
      "الخدمات › خدمات الشركات والأعمال › الخدمات الإدارية والمحاسبية › موارد بشرية":"kom-f8hm2l",
      "الخدمات › خدمات الشركات والأعمال › التسويق والإعلام":"kom-8wvg4e",
      "الخدمات › خدمات الشركات والأعمال › التسويق والإعلام › تسويق إلكتروني":"kom-18w5ihi",
      "الخدمات › خدمات الشركات والأعمال › التسويق والإعلام › تصوير وإنتاج محتوى":"kom-77q049",
      "الخدمات › خدمات الشركات والأعمال › التسويق والإعلام › إدارة صفحات وإعلانات":"kom-byeboj",
      "الخدمات › خدمات الشركات والأعمال › الخدمات القانونية والترجمة":"kom-1em1vfc",
      "الخدمات › خدمات الشركات والأعمال › الخدمات القانونية والترجمة › ترجمة وتحرير":"kom-tmanj4",
      "الخدمات › خدمات الشركات والأعمال › الخدمات القانونية والترجمة › خدمات مستندات وأعمال":"kom-qu8rm7",
      "التنمية الزراعية › الأراضي والاستصلاح الزراعي › أراضٍ للبيع":"kom-d1tp9k",
      "التنمية الزراعية › الأراضي والاستصلاح الزراعي › أراضٍ للبيع › أراضٍ مستصلحة":"kom-1kfkpgv",
      "التنمية الزراعية › الأراضي والاستصلاح الزراعي › أراضٍ للبيع › أراضٍ قابلة للاستصلاح":"kom-16eisfx",
      "التنمية الزراعية › الأراضي والاستصلاح الزراعي › أراضٍ للإيجار":"kom-2t44lc",
      "التنمية الزراعية › الأراضي والاستصلاح الزراعي › أراضٍ للإيجار › إيجار موسمي":"kom-1xnmzfe",
      "التنمية الزراعية › الأراضي والاستصلاح الزراعي › أراضٍ للإيجار › إيجار طويل الأجل":"kom-1bmhyr8",
      "التنمية الزراعية › المحاصيل والإنتاج النباتي › محاصيل حقلية":"kom-125p5xr",
      "التنمية الزراعية › المحاصيل والإنتاج النباتي › محاصيل حقلية › قمح وذرة ومحاصيل حبوب":"kom-job15a",
      "التنمية الزراعية › المحاصيل والإنتاج النباتي › محاصيل حقلية › محاصيل زيتية وعلفية":"kom-8jiwux",
      "التنمية الزراعية › المحاصيل والإنتاج النباتي › الخضر والفاكهة":"kom-1s03n4h",
      "التنمية الزراعية › المحاصيل والإنتاج النباتي › الخضر والفاكهة › إنتاج الخضر":"kom-kzmcxd",
      "التنمية الزراعية › المحاصيل والإنتاج النباتي › الخضر والفاكهة › إنتاج الفاكهة":"kom-1wfehoj",
      "التنمية الزراعية › المحاصيل والإنتاج النباتي › الصوب والمشاتل":"kom-1diol3c",
      "التنمية الزراعية › المحاصيل والإنتاج النباتي › الصوب والمشاتل › صوب زراعية":"kom-170vx7v",
      "التنمية الزراعية › المحاصيل والإنتاج النباتي › الصوب والمشاتل › مشاتل وشتلات":"kom-1y8h7cx",
      "التنمية الزراعية › الإنتاج الحيواني والداجني › الثروة الحيوانية":"kom-j7ndy",
      "التنمية الزراعية › الإنتاج الحيواني والداجني › الثروة الحيوانية › تربية وتسمين":"kom-kvget8",
      "التنمية الزراعية › الإنتاج الحيواني والداجني › الثروة الحيوانية › مزارع ألبان":"kom-io1a02",
      "التنمية الزراعية › الإنتاج الحيواني والداجني › الإنتاج الداجني":"kom-19vdwkw",
      "التنمية الزراعية › الإنتاج الحيواني والداجني › الإنتاج الداجني › مزارع دواجن":"kom-beta5m",
      "التنمية الزراعية › الإنتاج الحيواني والداجني › الإنتاج الداجني › إنتاج بيض":"kom-18udk1m",
      "التنمية الزراعية › الإنتاج الحيواني والداجني › الأعلاف ومستلزمات التربية":"kom-103a8dm",
      "التنمية الزراعية › الإنتاج الحيواني والداجني › الأعلاف ومستلزمات التربية › أعلاف ومركزات":"kom-1s9018e",
      "التنمية الزراعية › الإنتاج الحيواني والداجني › الأعلاف ومستلزمات التربية › مستلزمات مزارع":"kom-1ttdp34",
      "التنمية الزراعية › الاستزراع السمكي › مزارع سمكية":"kom-1k9cav9",
      "التنمية الزراعية › الاستزراع السمكي › مزارع سمكية › أحواض وتربية أسماك":"kom-r6pgob",
      "التنمية الزراعية › الاستزراع السمكي › مزارع سمكية › مستلزمات وأعلاف سمكية":"kom-j31o6d",
      "التنمية الزراعية › الري والميكنة والمستلزمات › الري وإدارة المياه":"kom-3ydh9l",
      "التنمية الزراعية › الري والميكنة والمستلزمات › الري وإدارة المياه › شبكات ري حديث":"kom-1rgy5dt",
      "التنمية الزراعية › الري والميكنة والمستلزمات › الري وإدارة المياه › طلمبات وآبار":"kom-1t7d3ig",
      "التنمية الزراعية › الري والميكنة والمستلزمات › الآلات والميكنة الزراعية":"kom-7rcknh",
      "التنمية الزراعية › الري والميكنة والمستلزمات › الآلات والميكنة الزراعية › جرارات وحصادات":"kom-ebg58y",
      "التنمية الزراعية › الري والميكنة والمستلزمات › الآلات والميكنة الزراعية › معدات خدمة الأرض":"kom-2ry9md",
      "التنمية الزراعية › الري والميكنة والمستلزمات › البذور والأسمدة والمبيدات":"kom-cw4lvu",
      "التنمية الزراعية › الري والميكنة والمستلزمات › البذور والأسمدة والمبيدات › بذور وتقاوي":"kom-1dsxspa",
      "التنمية الزراعية › الري والميكنة والمستلزمات › البذور والأسمدة والمبيدات › أسمدة ومحسنات تربة":"kom-1ruqo6j",
      "التنمية الزراعية › الري والميكنة والمستلزمات › البذور والأسمدة والمبيدات › مستلزمات وقاية نبات":"kom-1uzzev3",
      "الوظائف › الوظائف الهندسية والفنية › المهندسون":"kom-15gki56",
      "الوظائف › الوظائف الهندسية والفنية › المهندسون › هندسة مدنية":"kom-163zj6p",
      "الوظائف › الوظائف الهندسية والفنية › المهندسون › هندسة كهرباء":"kom-k4uar5",
      "الوظائف › الوظائف الهندسية والفنية › المهندسون › هندسة ميكانيكا":"kom-1cfw4qp",
      "الوظائف › الوظائف الهندسية والفنية › المهندسون › هندسة معمارية":"kom-dxke8u",
      "الوظائف › الوظائف الهندسية والفنية › الفنيون":"kom-186qal1",
      "الوظائف › الوظائف الهندسية والفنية › الفنيون › فني موقع":"kom-1oh656g",
      "الوظائف › الوظائف الهندسية والفنية › الفنيون › فني صيانة":"kom-1r68fqd",
      "الوظائف › الوظائف الهندسية والفنية › الفنيون › فني تشغيل":"kom-1lxw1ja",
      "الوظائف › الوظائف الإدارية والمالية › الإدارة والموارد البشرية":"kom-13d9qix",
      "الوظائف › الوظائف الإدارية والمالية › الإدارة والموارد البشرية › مدير ومشرف":"kom-yx4rhn",
      "الوظائف › الوظائف الإدارية والمالية › الإدارة والموارد البشرية › موارد بشرية":"kom-z6udjr",
      "الوظائف › الوظائف الإدارية والمالية › المحاسبة والمالية":"kom-19joz4d",
      "الوظائف › الوظائف الإدارية والمالية › المحاسبة والمالية › محاسب":"kom-h763zn",
      "الوظائف › الوظائف الإدارية والمالية › المحاسبة والمالية › مراجع وأمين خزينة":"kom-f3w1ag",
      "الوظائف › الوظائف المهنية والحرفية › عمالة ماهرة":"kom-6syklt",
      "الوظائف › الوظائف المهنية والحرفية › عمالة ماهرة › نجار":"kom-1oesscv",
      "الوظائف › الوظائف المهنية والحرفية › عمالة ماهرة › حداد":"kom-1gzu6fr",
      "الوظائف › الوظائف المهنية والحرفية › عمالة ماهرة › كهربائي وسباك":"kom-8kns02",
      "الوظائف › الوظائف المهنية والحرفية › عمالة تشغيل وإنتاج":"kom-1f1udbk",
      "الوظائف › الوظائف المهنية والحرفية › عمالة تشغيل وإنتاج › عامل إنتاج":"kom-1owyn9j",
      "الوظائف › الوظائف المهنية والحرفية › عمالة تشغيل وإنتاج › مشغل معدات":"kom-1uffbvn",
      "الوظائف › وظائف المبيعات وخدمة العملاء › المبيعات والتسويق":"kom-q9v690",
      "الوظائف › وظائف المبيعات وخدمة العملاء › المبيعات والتسويق › مندوب مبيعات":"kom-7etirr",
      "الوظائف › وظائف المبيعات وخدمة العملاء › المبيعات والتسويق › مسوق إلكتروني":"kom-1fhipl5",
      "الوظائف › وظائف المبيعات وخدمة العملاء › خدمة العملاء":"kom-1xwc5lc",
      "الوظائف › وظائف المبيعات وخدمة العملاء › خدمة العملاء › خدمة عملاء":"kom-nviuut",
      "الوظائف › وظائف المبيعات وخدمة العملاء › خدمة العملاء › دعم فني":"kom-15twfyy",
      "الوظائف › وظائف النقل والضيافة والزراعة › النقل والقيادة":"kom-sjkzyv",
      "الوظائف › وظائف النقل والضيافة والزراعة › النقل والقيادة › سائق":"kom-eby605",
      "الوظائف › وظائف النقل والضيافة والزراعة › النقل والقيادة › مندوب توصيل":"kom-1940cda",
      "الوظائف › وظائف النقل والضيافة والزراعة › الضيافة والخدمات":"kom-3mwc38",
      "الوظائف › وظائف النقل والضيافة والزراعة › الضيافة والخدمات › استقبال وضيافة":"kom-di4piq",
      "الوظائف › وظائف النقل والضيافة والزراعة › الضيافة والخدمات › عمال مطاعم وفنادق":"kom-1vv91hl",
      "الوظائف › وظائف النقل والضيافة والزراعة › الزراعة والإنتاج الحيواني":"kom-1nkniw7",
      "الوظائف › وظائف النقل والضيافة والزراعة › الزراعة والإنتاج الحيواني › عمالة زراعية":"kom-3h018z",
      "الوظائف › وظائف النقل والضيافة والزراعة › الزراعة والإنتاج الحيواني › فني مزارع":"kom-4yiheo",
      "الإعلانات › إعلانات الشركات والخدمات › إعلانات الخدمات":"kom-3zxoh8",
      "الإعلانات › إعلانات الشركات والخدمات › إعلانات الخدمات › خدمات شركات":"kom-6e4v4",
      "الإعلانات › إعلانات الشركات والخدمات › إعلانات الخدمات › خدمات مهنية":"kom-f7qa56",
      "الإعلانات › إعلانات الشركات والخدمات › إعلانات المنتجات":"kom-1gg5ks1",
      "الإعلانات › إعلانات الشركات والخدمات › إعلانات المنتجات › منتجات ومستلزمات":"kom-vgpcff",
      "الإعلانات › إعلانات الشركات والخدمات › إعلانات المنتجات › معدات وأجهزة":"kom-1dfrica",
      "الإعلانات › العروض والطلبات التجارية › العروض":"kom-y9rbev",
      "الإعلانات › العروض والطلبات التجارية › العروض › عروض بيع وتخفيضات":"kom-7art64",
      "الإعلانات › العروض والطلبات التجارية › العروض › عروض توريد":"kom-6dv2i5",
      "الإعلانات › العروض والطلبات التجارية › الطلبات":"kom-15n3y5d",
      "الإعلانات › العروض والطلبات التجارية › الطلبات › طلبات شراء":"kom-1358hai",
      "الإعلانات › العروض والطلبات التجارية › الطلبات › طلبات توريد":"kom-7uat5d",
      "الإعلانات › إعلانات العقارات والمركبات › إعلانات عقارية":"kom-12uo3k4",
      "الإعلانات › إعلانات العقارات والمركبات › إعلانات عقارية › بيع وإيجار":"kom-1jqfkzc",
      "الإعلانات › إعلانات العقارات والمركبات › إعلانات مركبات":"kom-1lmjqju",
      "الإعلانات › إعلانات العقارات والمركبات › إعلانات مركبات › سيارات ومعدات نقل":"kom-t8jn7a",
      "المزيد › أقسام إضافية › أقسام جديدة":"kom-z6wbtd",
      "المزيد › أقسام إضافية › أقسام جديدة › فرص متنوعة":"kom-1da15jl",
      "السيارات والنقل › السيارات والمركبات › سيارات للبيع":"kom-pper9e",
      "السيارات والنقل › السيارات والمركبات › سيارات للبيع › سيارات جديدة":"kom-1ukf3wl",
      "السيارات والنقل › السيارات والمركبات › سيارات للبيع › سيارات مستعملة":"kom-15nuup3",
      "السيارات والنقل › السيارات والمركبات › مركبات تجارية":"kom-3topyu",
      "السيارات والنقل › السيارات والمركبات › مركبات تجارية › شاحنات":"kom-ctpnsj",
      "السيارات والنقل › السيارات والمركبات › مركبات تجارية › معدات نقل":"kom-1a0mvca",
      "السيارات والنقل › خدمات النقل › نقل بضائع":"kom-1f3al2j",
      "السيارات والنقل › خدمات النقل › نقل بضائع › نقل داخلي":"kom-1cg5gyr",
      "السيارات والنقل › خدمات النقل › خدمات لوجستية":"kom-1wq9ici",
      "السيارات والنقل › خدمات النقل › خدمات لوجستية › تخزين وتوزيع":"kom-equ9p3",
      "السيارات والنقل › قطع الغيار والصيانة › قطع غيار":"kom-1500h5q",
      "السيارات والنقل › قطع الغيار والصيانة › قطع غيار › قطع غيار سيارات":"kom-tqju8u",
      "السيارات والنقل › قطع الغيار والصيانة › مراكز الصيانة":"kom-16l1r7m",
      "السيارات والنقل › قطع الغيار والصيانة › مراكز الصيانة › صيانة دورية":"kom-7f0se",
      "الصناعة والتوريدات › المعدات الصناعية › معدات إنتاج":"kom-1eqi550",
      "الصناعة والتوريدات › المعدات الصناعية › معدات إنتاج › معدات المصانع":"kom-ipi21z",
      "الصناعة والتوريدات › المعدات الصناعية › خطوط الإنتاج":"kom-1c460vt",
      "الصناعة والتوريدات › المعدات الصناعية › خطوط الإنتاج › توريد وتركيب خطوط":"kom-15lzm6v",
      "الصناعة والتوريدات › الخامات والمواد › خامات صناعية":"kom-7z4quf",
      "الصناعة والتوريدات › الخامات والمواد › خامات صناعية › خامات ومكونات":"kom-10xe1a5",
      "الصناعة والتوريدات › الخامات والمواد › تعبئة وتغليف":"kom-1jege2r",
      "الصناعة والتوريدات › الخامات والمواد › تعبئة وتغليف › مواد التعبئة":"kom-k4pbcz",
      "الصناعة والتوريدات › التصنيع والتشغيل › تشغيل للغير":"kom-oc42f",
      "الصناعة والتوريدات › التصنيع والتشغيل › تشغيل للغير › أعمال تصنيع":"kom-1t3dx91",
      "التعليم والتدريب › التدريب المهني › تدريب فني":"kom-gpycw4",
      "التعليم والتدريب › التدريب المهني › تدريب فني › تدريب مهني متخصص":"kom-1d0u6v",
      "التعليم والتدريب › التدريب المهني › تطوير المهارات":"kom-ktgg6z",
      "التعليم والتدريب › التدريب المهني › تطوير المهارات › مهارات العمل":"kom-w5bjz1",
      "التعليم والتدريب › الدورات التعليمية › دورات متخصصة":"kom-6w0nme",
      "التعليم والتدريب › الدورات التعليمية › دورات متخصصة › دورات هندسية":"kom-1bbuatv",
      "التعليم والتدريب › الدورات التعليمية › دورات متخصصة › دورات إدارية":"kom-1hv6dws",
      "التعليم والتدريب › المدارس والمراكز › مراكز تعليمية":"kom-98bouh",
      "التعليم والتدريب › المدارس والمراكز › مراكز تعليمية › مراكز تدريب":"kom-awm5jp",
      "الأثاث والتجهيزات › الأثاث المنزلي › غرف ومعيشة":"kom-1ctk2kz",
      "الأثاث والتجهيزات › الأثاث المنزلي › غرف ومعيشة › غرف نوم":"kom-1g8f74k",
      "الأثاث والتجهيزات › الأثاث المنزلي › غرف ومعيشة › أثاث غرف المعيشة":"kom-f05h8p",
      "الأثاث والتجهيزات › التجهيزات المكتبية › أثاث مكتبي":"kom-10569ie",
      "الأثاث والتجهيزات › التجهيزات المكتبية › أثاث مكتبي › مكاتب وكراسي":"kom-1l3pyml",
      "الأثاث والتجهيزات › التجهيزات المكتبية › تجهيز الشركات":"kom-tdiv4d",
      "الأثاث والتجهيزات › التجهيزات المكتبية › تجهيز الشركات › تجهيز مقرات":"kom-14nu327",
      "الأثاث والتجهيزات › الديكور والتصميم › ديكور داخلي":"kom-10fzsho",
      "الأثاث والتجهيزات › الديكور والتصميم › ديكور داخلي › تصميم وتنفيذ":"kom-sn6blw",
      "السياحة والضيافة › الإقامة والمنشآت › فنادق ومنتجعات":"kom-1u0f6sp",
      "السياحة والضيافة › الإقامة والمنشآت › فنادق ومنتجعات › حجوزات وإقامة":"kom-1nesk5n",
      "السياحة والضيافة › الإقامة والمنشآت › شاليهات ووحدات":"kom-3imyk1",
      "السياحة والضيافة › الإقامة والمنشآت › شاليهات ووحدات › وحدات سياحية":"kom-stotom",
      "السياحة والضيافة › خدمات الضيافة › تجهيز مناسبات":"kom-1c8wj3w",
      "السياحة والضيافة › خدمات الضيافة › تجهيز مناسبات › تنظيم فعاليات":"kom-xry5z",
      "السياحة والضيافة › خدمات الضيافة › مطاعم وكافيهات":"kom-1n0pcfp",
      "السياحة والضيافة › خدمات الضيافة › مطاعم وكافيهات › تجهيز وتشغيل":"kom-de6giq"
    };
    if (initialIconAssets[iconPath]) {
      return '<span class="kom-3d-glyph kom-icon-asset" data-icon-asset="' + initialIconAssets[iconPath] + '" aria-hidden="true"><img src="icons/library/' + initialIconAssets[iconPath] + '.svg" alt="" loading="lazy" decoding="async"></span>';
    }
    const icons = [
      [/^الرئيسية$/, "building"],
      [/^المقاولات$/, "excavator"],
      [/^العقارات$/, "building"],
      [/^التجارة(?: والتوريدات)?$/, "basket"],
      [/^الخدمات$/, "wrench"],
      [/^التنمية الزراعية$/, "field"],
      [/^الاستثمار والفرص$|^الاستثمار والأسواق$/, "handshake"],
      [/^الصناعة(?: والتوريدات)?$/, "factory"],
      [/^التعليم والتدريب$/, "education"],
      [/^التكنولوجيا$|^التقنية والذكاء$/, "network"],
      [/^الصحة$/, "shield"],
      [/^السياحة$|^السياحة والضيافة$/, "hotel"],
      [/^المدن الجديدة$/, "building"],
      [/^الوظائف$/, "briefcase"],
      [/^الإعلانات$/, "megaphone"],
      [/^السيارات والنقل$/, "truck"],
      [/^الأثاث والتجهيزات$/, "sofa"],
      [/^المزيد$/, "network"],
      [/^المستلزمات الطبية$/, "shield"],
      [/^الطاقة والكهرباء$/, "electric"],
      [/^الاتصالات$/, "network"],
      [/^المطاعم والكافيهات$/, "hotel"],
      [/^الملابس والأزياء$/, "documents"],
      [/^المواد الغذائية$/, "produce"],
      [/^الأمن والسلامة$/, "fire"],
      [/^المخازن واللوجستيات$/, "warehouse"],
      [/شقق سكنية|شقق جاهزة|شقق تحت الإنشاء|شقق للإيجار|سكني/, "apartment"],
      [/فيلات|تاون هاوس|فيلات مستقلة/, "villa"],
      [/أراضٍ|أراضي|استصلاح/, "land"],
      [/محلات|بيع محلات|إيجار محلات/, "shop"],
      [/مكاتب إدارية|مكاتب/, "office"],
      [/مخازن|مستودعات/, "warehouse"],
      [/بيع العقارات|إيجار العقارات|العقارات التجارية|العقارات/, "building"],
      [/جبس|أسقف معلقة|قواطيع/, "ceiling"],
      [/رخام|جرانيت|حجر طبيعي/, "stone"],
      [/سيراميك|بورسلين|بلاط/, "tiles"],
      [/دهان|نقاشة|طلاء/, "paint"],
      [/محارة|لياسة/, "trowel"],
      [/عزل|مائي|حراري/, "shield"],
      [/ألومنيوم|واجهات زجاج|زجاج/, "window"],
      [/نجارة|أبواب|أخشاب/, "door"],
      [/حدادة|تسليح|حديد/, "steel"],
      [/خرسانة|صب|أسمنت/, "concrete"],
      [/هدم|إزالة|تكسير/, "demolition"],
      [/حفر|تربة|خوازيق|أساسات/, "excavator"],
      [/كهرباء|إنارة|كابلات/, "electric"],
      [/سباكة|مياه|صرف صحي/, "water"],
      [/تكييف|تهوية|تبريد/, "cooling"],
      [/حريق|إنذار|سلامة/, "fire"],
      [/مصاعد|سلالم كهربائية/, "elevator"],
      [/طرق|أسفلت|رصف/, "road"],
      [/بنية تحتية|شبكات/, "network"],
      [/معدات|آلات|ميكنة/, "gear"],
      [/سيارات|مركبات|شاحنات/, "car"],
      [/نقل|لوجستية|توصيل/, "truck"],
      [/قطع غيار|صيانة سيارات/, "toolbox"],
      [/مصانع|صناعة|تصنيع|إنتاج/, "factory"],
      [/خامات|مواد بناء|توريد|موردون|تجار الجملة/, "boxes"],
      [/تجارة إلكترونية|متاجر|تجزئة|منتجات/, "basket"],
      [/عروض|طلبات|إعلانات/, "megaphone"],
      [/شراكات|استثمار|وكالات/, "handshake"],
      [/تصميم|هندسي|استشارات|إشراف/, "blueprint"],
      [/صيانة|إصلاح|فحص|معايرة/, "wrench"],
      [/موارد بشرية|توظيف|سير ذاتية|تعيينات/, "briefcase"],
      [/إعلان ممول|حملات إعلانية|دعاية|ترويج/, "megaphone"],
      [/شحن|تخليص جمركي|مستودعات|مراكز توزيع/, "truck"],
      [/أجهزة منزلية|إلكترونيات|هواتف|حاسبات/, "network"],
      [/مطابخ|أدوات منزلية|أجهزة كهربائية/, "sofa"],
      [/طاقة شمسية|ألواح شمسية|مولدات/, "electric"],
      [/اتصالات|شبكات إنترنت|سنترالات/, "network"],
      [/مطاعم|كافيهات|وجبات|تموين غذائي/, "hotel"],
      [/ملابس|أزياء|أحذية|حقائب/, "documents"],
      [/مستلزمات طبية|معامل|صيدليات|أجهزة طبية/, "shield"],
      [/رياضي|نوادي|ملاعب|لياقة/, "worker"],
      [/سياحة داخلية|رحلات|حجوزات|إقامة/, "hotel"],
      [/زيوت|وقود|بترول|غاز طبيعي/, "factory"],
      [/تعبئة وتغليف|خطوط إنتاج|ماكينات/, "gear"],
      [/أبواب وشبابيك|زجاج سيكوريت|كلادينج/, "window"],
      [/نجيلة|تنسيق حدائق|لاندسكيب/, "field"],
      [/تنظيف|نظافة/, "cleaning"],
      [/تسويق|إعلام|تصوير|محتوى/, "camera"],
      [/إدارة|محاسبة|موارد بشرية|قانونية/, "briefcase"],
      [/ترجمة|مستندات/, "documents"],
      [/زراع|استصلاح|أراضٍ زراعية/, "field"],
      [/محاصيل|حبوب|قمح|ذرة/, "crops"],
      [/فاكهة|خضر|خضروات/, "produce"],
      [/حيواني|داجني|دواجن|ألبان/, "livestock"],
      [/سمكي|أسماك|مزارع سمكية/, "fish"],
      [/ري|طلمبات|آبار/, "irrigation"],
      [/بذور|شتلات|مشاتل/, "seedling"],
      [/أسمدة|مبيدات|وقاية نبات/, "fertilizer"],
      [/مقاولات|إنشاءات|مباني|هيكل خرساني/, "excavator"],
      [/تشطيبات|ديكورات|جبس بورد|أسقف معلقة/, "ceiling"],
      [/رخام|جرانيت|حجر|واجهات حجرية/, "stone"],
      [/نجارة|أبواب|شبابيك|أخشاب/, "door"],
      [/دهانات|نقاشة|طلاء|ورق حائط/, "paint"],
      [/سباكة|صحي|مواسير|محابس/, "water"],
      [/كهرباء|إنارة|لوحات كهربائية|كابلات/, "electric"],
      [/تكييف|تهوية|تبريد|دكت/, "cooling"],
      [/حريق|إطفاء|إنذار|سلامة/, "fire"],
      [/حفر|ردم|إحلال|خوازيق|نزح مياه/, "excavator"],
      [/هدم|تكسير|إزالة|مخلفات/, "demolition"],
      [/خرسانة|أسمنت|صب|شدات/, "concrete"],
      [/حديد|تسليح|حدادة|قطاعات معدنية/, "steel"],
      [/طرق|رصف|أسفلت|كباري/, "road"],
      [/مصاعد|سلالم كهربائية/, "elevator"],
      [/مساحة|رفع مساحي|توقيع محاور/, "blueprint"],
      [/زراعة|استصلاح|أراضي زراعية|محاصيل/, "field"],
      [/توريدات|مستلزمات|مواد بناء|خامات/, "boxes"],
      [/وظائف|مهندس|فني|عمال|محاسب|إداري|مبيعات/, "worker"],
      [/تعليم|تدريب|مدارس|دورات/, "education"],
      [/أثاث|تجهيزات|ديكور|مفروشات/, "sofa"],
      [/سياحة|ضيافة|فنادق|مطاعم/, "hotel"],
      [/خدمات/, "service"]
    ];
    const match = icons.find(([pattern]) => pattern.test(key));
    const kind = match ? match[1] : "category";
    const drawings = {
      apartment:'<path d="M13 52V20l19-10 19 10v32H13Z" fill="#2E72C7"/><path d="M19 49V24l13-7 13 7v25H19Z" fill="#EAF4FF"/><path d="M27 52V36h10v16" fill="#E8A94C"/><path d="M23 29h6v7h-6zm12 0h6v7h-6z" fill="#5B9BD8"/>',
      villa:'<path d="M7 29 32 9l25 20v24H7Z" fill="#C9783E"/><path d="M13 30 32 15l19 15v19H13Z" fill="#F4D9B7"/><path d="M27 34h11v19H27Z" fill="#4E83B9"/><path d="M17 34h7v8h-7zm23 0h7v8h-7z" fill="#83B9D8"/>',
      land:'<path d="M8 18 32 8l24 10-24 11Z" fill="#77A94D"/><path d="M8 18v28l24 11V29Z" fill="#B78A45"/><path d="M56 18v28L32 57V29Z" fill="#6E9C48"/><path d="m14 24 17 8v18l-17-8z" fill="#D7B46A"/><path d="m37 32 13-6v16l-13 6z" fill="#9CC46A"/>',
      shop:'<path d="M11 24h42v29H11Z" fill="#4D83C5"/><path d="M8 23 14 10h36l6 13Z" fill="#D95D50"/><path d="M16 25h32v24H16Z" fill="#F8E9D3"/><path d="M21 31h10v18H21Zm14 0h9v9h-9z" fill="#5C9BC7"/>',
      office:'<path d="M17 8h30v46H17Z" fill="#4386C5"/><path d="M22 13h20v36H22Z" fill="#E9F4FC"/><path d="M25 17h5v7h-5zm9 0h5v7h-5zm-9 12h5v7h-5zm9 0h5v7h-5z" fill="#6BA8D7"/><path d="M29 42h8v12h-8Z" fill="#DCA35C"/>',
      warehouse:'<path d="M7 25 32 9l25 16v29H7Z" fill="#577FA8"/><path d="M14 27 32 16l18 11v22H14Z" fill="#E7EEF4"/><path d="M20 34h24v15H20Z" fill="#A7C2D8"/><path d="M25 37h14v12H25Z" fill="#52799C"/>',
      building:'<path d="M13 8h38v46H13Z" fill="#3D78B8"/><path d="M19 14h26v34H19Z" fill="#E8F2FA"/><path d="M23 19h6v7h-6zm12 0h6v7h-6zm-12 12h6v7h-6zm12 0h6v7h-6z" fill="#6EA5D0"/><path d="M29 42h8v12h-8Z" fill="#DDA14E"/>',
      ceiling:'<path d="m8 22 24-13 24 13-24 13Z" fill="#73A9D4"/><path d="M8 22v25l24 12V35Z" fill="#DDEBF5"/><path d="M56 22v25L32 59V35Z" fill="#A8C6DD"/><path d="m19 25 13-7 13 7-13 7z" fill="#fff"/>',
      stone:'<path d="m12 16 31-7 12 13-8 31-31-4-8-19Z" fill="#8798A8"/><path d="m17 20 24-5 8 9-7 23-22-3-6-19Z" fill="#E7E9E6"/><path d="m21 25 8 6-5 9m15-20-5 10 8 7" stroke="#AAB5B8" stroke-width="2" fill="none"/>',
      tiles:'<path d="m10 19 22-10 22 10-22 11Z" fill="#D7A96C"/><path d="M10 19v27l22 10V30Z" fill="#E8D2B4"/><path d="M54 19v27L32 56V30Z" fill="#B98C5B"/><path d="m19 23 13-6 13 6-13 7z" fill="#FFF5E7"/>',
      paint:'<path d="M16 13h32v25H16Z" fill="#4D8DC8"/><path d="M21 18h22v15H21Z" fill="#E9F3FA"/><path d="M32 38v12" stroke="#B77939" stroke-width="5"/><path d="M24 51h16" stroke="#B77939" stroke-width="5" stroke-linecap="round"/>',
      trowel:'<path d="m11 40 27-27 14 14-27 27Z" fill="#8DA9BE"/><path d="m17 40 21-21 8 8-21 21Z" fill="#E9F0F4"/><path d="m11 40-4 14 14-4" fill="#B67A3E"/>',
      shield:'<path d="M32 7 53 15v16c0 14-9 22-21 27C20 53 11 45 11 31V15Z" fill="#4C8FBD"/><path d="M32 13 47 19v12c0 10-6 17-15 22-9-5-15-12-15-22V19Z" fill="#EAF5FA"/><path d="m23 32 6 6 13-14" stroke="#4E9B73" stroke-width="5" fill="none" stroke-linecap="round"/>',
      window:'<path d="M10 10h44v44H10Z" fill="#4D83B8"/><path d="M16 16h32v32H16Z" fill="#DDF2FA"/><path d="M31 16v32M16 31h32" stroke="#78B7D2" stroke-width="4"/>',
      door:'<path d="M15 8h34v48H15Z" fill="#A86D3B"/><path d="M21 13h22v43H21Z" fill="#E6B87C"/><circle cx="38" cy="35" r="2.5" fill="#76502E"/>',
      steel:'<path d="M13 9h10v46H13zm28 0h10v46H41zM23 18h18v8H23zm0 19h18v8H23z" fill="#8298A9"/><path d="M17 13h2v38h-2zm28 0h2v38h-2z" fill="#EAF0F4"/>',
      concrete:'<path d="m8 19 24-11 24 11v29L32 59 8 48Z" fill="#8D9AA4"/><path d="m15 22 17-8 17 8v22l-17 8-17-8Z" fill="#DDE2E4"/><path d="m15 22 17 9 17-9M32 31v21" stroke="#AAB5BA" stroke-width="2" fill="none"/>',
      demolition:'<path d="m10 40 15-25 11 7-15 25Z" fill="#C77A43"/><path d="m28 27 15-13 9 9-15 13Z" fill="#8798A7"/><path d="m19 45 30-8 6 13-32 6Z" fill="#D6B17B"/>',
      excavator:'<path d="M11 38h31v12H11Z" fill="#E4A33D"/><path d="m17 22 19-9 9 7-4 18H17Z" fill="#F2BD50"/><path d="m40 23 10-8 6 5-11 11" stroke="#6B7F8D" stroke-width="5" fill="none"/><path d="M10 51h36" stroke="#596C79" stroke-width="7" stroke-linecap="round"/>',
      electric:'<path d="M35 6 15 35h14l-3 23 23-32H34Z" fill="#E6A72E"/><path d="m34 15-11 17h12l-2 13 12-18H33Z" fill="#FFF1B8"/>',
      water:'<path d="M32 7C24 20 14 30 14 40a18 18 0 0 0 36 0C50 30 40 20 32 7Z" fill="#4E9FCB"/><path d="M22 40c0 7 5 12 12 12" stroke="#EAF8FF" stroke-width="4" fill="none" stroke-linecap="round"/>',
      cooling:'<circle cx="32" cy="32" r="23" fill="#75B5D6"/><circle cx="32" cy="32" r="5" fill="#F2FAFD"/><path d="M32 27c-12-16-18 1-5 5m10 0c18-10 3-19-5-5m0 10c12 16 18-1 5-5m-10 0C9 47 24 56 32 37" fill="#E8F6FB"/>',
      fire:'<path d="M32 7c4 13-8 14-3 24 3-7 9-8 9-17 13 12 16 25 8 34-8 10-28 7-32-5-4-11 5-23 18-36Z" fill="#E56C43"/><path d="M32 34c7 7 7 14 0 18-7-4-7-11 0-18Z" fill="#FFD078"/>',
      elevator:'<path d="M15 7h34v50H15Z" fill="#5D8FB9"/><path d="M21 13h22v38H21Z" fill="#EAF4F9"/><path d="M32 13v38" stroke="#8AB5D1" stroke-width="2"/><path d="m25 25 7-7 7 7m-14 14 7 7 7-7" stroke="#4C86B7" stroke-width="3" fill="none"/>',
      road:'<path d="M22 8h20l11 48H11Z" fill="#687D8D"/><path d="M30 13h4v9h-4zm0 16h4v9h-4zm0 16h4v8h-4z" fill="#FFF1C7"/>',
      network:'<circle cx="32" cy="32" r="7" fill="#DFA44E"/><circle cx="13" cy="16" r="6" fill="#5B9CC7"/><circle cx="51" cy="16" r="6" fill="#5B9CC7"/><circle cx="13" cy="49" r="6" fill="#5B9CC7"/><circle cx="51" cy="49" r="6" fill="#5B9CC7"/><path d="m18 20 9 8m19-8-9 8M18 45l9-9m19 9-9-9" stroke="#7896AB" stroke-width="5"/>',
      gear:'<path d="m27 7 10 0 2 7 6 3 7-3 5 9-5 5v7l5 5-5 9-7-3-6 3-2 7H27l-2-7-6-3-7 3-5-9 5-5v-7l-5-5 5-9 7 3 6-3Z" fill="#7E9BAE"/><circle cx="32" cy="32" r="10" fill="#EAF1F5"/><circle cx="32" cy="32" r="5" fill="#C38C48"/>',
      car:'<path d="m11 36 5-14h32l5 14 3 3v12H8V39Z" fill="#4C85BD"/><path d="m20 25-4 10h32l-4-10Z" fill="#DDF0FA"/><circle cx="18" cy="49" r="6" fill="#465C6B"/><circle cx="46" cy="49" r="6" fill="#465C6B"/>',
      truck:'<path d="M7 18h32v30H7Z" fill="#4C87BE"/><path d="M39 28h12l7 10v10H39Z" fill="#D99A45"/><path d="M43 31h7l4 7H43Z" fill="#E8F5FA"/><circle cx="19" cy="49" r="6" fill="#536878"/><circle cx="47" cy="49" r="6" fill="#536878"/>',
      toolbox:'<path d="M9 22h46v31H9Z" fill="#D58C43"/><path d="M22 22v-8h20v8" stroke="#8E5A30" stroke-width="5" fill="none"/><path d="M9 34h46" stroke="#F6C77B" stroke-width="4"/><rect x="28" y="31" width="8" height="7" rx="2" fill="#704D32"/>',
      factory:'<path d="M8 54V27l16 9V25l16 10V13h12v41Z" fill="#5B8DB5"/><path d="M43 8h7v13h-7Z" fill="#8DA3B2"/><path d="M15 42h7v7h-7zm14 0h7v7h-7zm14 0h7v7h-7z" fill="#F5D59B"/>',
      boxes:'<path d="m8 22 15-9 15 9-15 9Z" fill="#D8A15A"/><path d="M8 22v19l15 9V31Z" fill="#B8793D"/><path d="M38 18 51 10l8 5-14 9Z" fill="#E6BD7E"/><path d="M38 18v19l7 5V24Z" fill="#C78E4D"/>',
      basket:'<path d="M10 25h44l-5 29H15Z" fill="#D99A45"/><path d="m20 25 12-14 12 14" stroke="#9C6734" stroke-width="5" fill="none"/><path d="M18 32h28M22 32l3 16m9-16v16m8-16-3 16" stroke="#FBE4BD" stroke-width="3"/>',
      megaphone:'<path d="M9 26h13l29-14v40L22 38H9Z" fill="#D76D54"/><path d="M22 38 28 55H17l-5-17Z" fill="#4D86B8"/><path d="M55 23q8 9 0 18" stroke="#E9AE4E" stroke-width="4" fill="none"/>',
      handshake:'<path d="m7 30 13-13 13 8-9 12-8 6Zm50 0L44 17l-13 8 9 12 8 6Z" fill="#D9A15A"/><path d="m19 35 9-9 8 6 8-6 8 9-18 17Z" fill="#E8B66D"/><path d="m26 34 7 7m1-7 7 7" stroke="#9B6B3F" stroke-width="3"/>',
      blueprint:'<path d="M10 9h44v46H10Z" fill="#3E78B8"/><path d="M16 15h32v34H16Z" fill="#E9F3F9"/><path d="M21 42V23h20v19M21 32h20M31 23v19" stroke="#5D9BC9" stroke-width="2" fill="none"/>',
      wrench:'<path d="M40 9a15 15 0 0 0-17 19L9 42a7 7 0 0 0 10 10l14-14A15 15 0 0 0 52 20l-9 9-9-2-2-9Z" fill="#7B95A8"/><path d="m14 44 6 6" stroke="#EAF2F7" stroke-width="3"/>',
      cleaning:'<path d="m22 12 8-5 25 37-8 5Z" fill="#75A8C5"/><path d="m8 45 28-12 7 14-28 12Z" fill="#E5C47C"/><path d="m14 44 23-9" stroke="#FFF2D5" stroke-width="3"/>',
      camera:'<path d="M8 19h12l5-7h15l5 7h11v35H8Z" fill="#5B8DBA"/><circle cx="32" cy="36" r="12" fill="#EAF4F9"/><circle cx="32" cy="36" r="7" fill="#77B1D2"/>',
      briefcase:'<path d="M8 21h48v32H8Z" fill="#4F82B2"/><path d="M21 21v-8h22v8" stroke="#9BB4C5" stroke-width="5" fill="none"/><path d="M8 33h48" stroke="#E8B66C" stroke-width="4"/><rect x="28" y="29" width="8" height="8" rx="2" fill="#F4D7A5"/>',
      documents:'<path d="M15 8h30v43H15Z" fill="#5B8FBA"/><path d="M21 14h30v42H21Z" fill="#EEF5F9"/><path d="M27 24h18m-18 8h18m-18 8h13" stroke="#78A7C8" stroke-width="3" stroke-linecap="round"/>',
      field:'<path d="M8 45 32 12l24 33Z" fill="#83AC59"/><path d="M8 45h48v10H8Z" fill="#A47B45"/><path d="M20 45 32 27l12 18" stroke="#D6E3A2" stroke-width="3" fill="none"/>',
      crops:'<path d="M32 55V17m0 18L18 23m14 20 15-15" stroke="#5E934C" stroke-width="5" fill="none"/><path d="M18 23q-2-13 14-6 0 11-14 6m29-5q-1-13-15-3 1 11 15 3m-29 5q-9 8 3 16 8-7-3-16" fill="#91B85E"/>',
      produce:'<path d="M32 18c-21-3-27 18-14 32 9 10 27 7 32-5 7-16-3-29-18-27Z" fill="#E58B4D"/><path d="M32 18q0-12 12-12" stroke="#5B984B" stroke-width="5" fill="none"/><path d="M31 20q-9-13-18-5 2 12 18 5Z" fill="#76A95A"/>',
      livestock:'<path d="M15 23h34v25H15Z" fill="#E7E5D9"/><path d="M11 20 5 12l11 4m32 4 7-8 4 12" fill="#7A6858"/><path d="M20 48v8m23-8v8" stroke="#796B5B" stroke-width="5"/><circle cx="24" cy="33" r="5" fill="#7A6858"/><circle cx="40" cy="33" r="5" fill="#7A6858"/>',
      fish:'<path d="M8 32q22-25 43 0Q30 57 8 32Z" fill="#5B9DC7"/><path d="m48 32 11-11v22Z" fill="#E1A65B"/><circle cx="22" cy="29" r="3" fill="#fff"/>',
      irrigation:'<path d="M32 8C24 21 14 31 14 41a18 18 0 0 0 36 0C50 31 40 21 32 8Z" fill="#4D9EC7"/><path d="M7 18q10-10 20 0m10 0q10-10 20 0" stroke="#73B4D3" stroke-width="4" fill="none"/>',
      seedling:'<path d="M32 55V28" stroke="#6C984D" stroke-width="5"/><path d="M32 34Q8 34 13 14q19-1 19 20Zm0 5q24 0 19-20-19-1-19 20Z" fill="#81B65A"/><path d="M14 55h36" stroke="#A67A48" stroke-width="5" stroke-linecap="round"/>',
      fertilizer:'<path d="M20 8h24v10l7 8v28H13V26l7-8Z" fill="#6F9F65"/><path d="M20 8h24v10H20Z" fill="#D9E7C7"/><path d="M21 33h22v12H21Z" fill="#E9F2DF"/>',
      worker:'<circle cx="32" cy="18" r="10" fill="#DDA46A"/><path d="M13 55q2-25 19-25t19 25Z" fill="#4D87B8"/><path d="m19 17 13-10 13 10" stroke="#E4B14E" stroke-width="6" fill="none"/>',
      education:'<path d="m5 23 27-14 27 14-27 14Z" fill="#4C83B6"/><path d="M15 31v12q17 14 34 0V31L32 40Z" fill="#E8F1F7"/><path d="M55 24v18" stroke="#D5A14F" stroke-width="4"/>',
      sofa:'<path d="M12 28q0-9 9-9h22q9 0 9 9v7h4v17H8V35h4Z" fill="#6B91AD"/><path d="M16 30q0-5 5-5h22q5 0 5 5v9H16Z" fill="#D9E7EF"/><path d="M14 52v5m36-5v5" stroke="#9B704B" stroke-width="4"/>',
      hotel:'<path d="M13 10h38v45H13Z" fill="#4C83B5"/><path d="M19 16h26v33H19Z" fill="#F0F4F5"/><path d="M24 21h6v7h-6zm10 0h6v7h-6zm-10 12h6v7h-6zm10 0h6v7h-6z" fill="#D6A15D"/>',
      service:'<path d="M32 7 39 20l15 2-11 10 3 15-14-7-14 7 3-15L10 22l15-2Z" fill="#DDA34E"/><circle cx="32" cy="31" r="9" fill="#F8E7C4"/>',
      category:'<path d="m32 7 23 13v24L32 57 9 44V20Z" fill="#5D91B9"/><path d="m32 14 16 9v18l-16 9-16-9V23Z" fill="#E8F2F7"/>'
    };
    const iconHash = Array.from(fullKey).reduce((hash, ch) => (hash * 31 + ch.charCodeAt(0)) >>> 0, 7);
    const iconHue = iconHash % 360;
    const accentHue = (iconHue + 48 + (iconHash % 53)) % 360;
    const barHeight = 12 + (iconHash % 18);
    const barGap = 7 + (iconHash % 5);
    const fallbackDrawing = '<path d="M32 6 55 19v26L32 58 9 45V19Z" fill="hsl(' + iconHue + ',58%,48%)"/><path d="M32 13 48 22v20L32 51 16 42V22Z" fill="hsl(' + accentHue + ',64%,67%)"/><path d="M19 43V' + (43-barHeight) + 'h7v' + barHeight + 'zm12 0V' + (43-Math.max(9,barHeight-barGap)) + 'h7v' + Math.max(9,barHeight-barGap) + 'zm12 0V' + (43-Math.max(8,barHeight-2*barGap)) + 'h7v' + Math.max(8,barHeight-2*barGap) + 'Z" fill="#FFF7E8"/><circle cx="' + (18+(iconHash%9)) + '" cy="' + (15+(iconHash%7)) + '" r="3" fill="#FFFFFF" opacity=".8"/>';
    const drawing = kind === "category" ? fallbackDrawing : (drawings[kind] || fallbackDrawing);
    const markX = 13 + (iconHash % 7) * 5;
    const markY = 12 + ((iconHash >>> 3) % 6) * 5;
    const markShape = iconHash % 3;
    const uniqueMark = markShape === 0
      ? '<circle cx="' + markX + '" cy="' + markY + '" r="4.2" fill="#FFF7E8" stroke="hsl(' + accentHue + ',55%,35%)" stroke-width="1.5"/>'
      : markShape === 1
        ? '<path d="M' + markX + ' ' + (markY-5) + 'l5 5-5 5-5-5Z" fill="#FFF7E8" stroke="hsl(' + accentHue + ',55%,35%)" stroke-width="1.5"/>'
        : '<rect x="' + (markX-4) + '" y="' + (markY-4) + '" width="8" height="8" rx="2" fill="#FFF7E8" stroke="hsl(' + accentHue + ',55%,35%)" stroke-width="1.5"/>';
    const identity = '<path d="M8 48 17 53 25 49" fill="none" stroke="hsl(' + iconHue + ',58%,38%)" stroke-width="3" stroke-linecap="round"/>' + uniqueMark;
    return '<span class="kom-3d-glyph kom-icon-' + kind + '" data-icon-key="' + iconHash + '" style="--icon-hue:' + iconHue + ';--icon-accent:' + accentHue + '" aria-hidden="true"><svg viewBox="0 0 64 64" focusable="false" aria-hidden="true">' + drawing + identity + '<path d="M12 12 18 9" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity=".75"/></svg></span>';
  };
  // Stable per-path image assignment with collision prevention across the whole catalogue.
  const komPhotoAssignments = new Map();
  const komUsedPhotoIds = new Set();
  const komPhotoFallbackPool = [
    "photo-1600607687939-ce8a6c25118c","photo-1600585154340-be6161a56a0c","photo-1600607687920-4e2a09cf159d",
    "photo-1600566753086-00f18fb6b3ea","photo-1600607687644-c7171b42498f","photo-1600210492486-724fe5c67fb0",
    "photo-1616486338812-3dadae4b4ace","photo-1504307651254-35680f356dfd","photo-1503387762-592deb58ef4e",
    "photo-1581092160562-40aa08e78837","photo-1504917595217-d4dc5ebe6122","photo-1581092580497-e0d23cbdf1dc",
    "photo-1621905251189-08b45d6a269e","photo-1581092160607-ee22621dd758","photo-1581091226825-a6a2a5aee158",
    "photo-1556742049-0cfed4f6a45d","photo-1497366754035-f200968a6e72","photo-1521737711867-e3b97375f902",
    "photo-1522071820081-009f0129c71c","photo-1552664730-d307ca884978","photo-1500382017468-9049fed747ef",
    "photo-1464226184884-fa280b87c399","photo-1500930287596-c1ecaa373bb2","photo-1492144534655-ae79c964c9d7",
    "photo-1503376780353-7e6692767b70","photo-1511919884226-fd3cad34687c","photo-1567789884554-0b844b597180",
    "photo-1566073771259-6a8506099945","photo-1571896349842-33c89424de2d","photo-1517248135467-4c7edcad34c4",
    "photo-1523240795612-9a054b0db644","photo-1528605248644-14dd04022da1","photo-1516321318423-f06f85e504b3",
    "photo-1486406146926-c627a92ad1ab","photo-1583847268964-b28dc8f51f92","photo-1600566753190-17f0baa2a6c3"
  ];
  function komClaimPhoto(key, preferred, hash) {
    if (komPhotoAssignments.has(key)) return komPhotoAssignments.get(key);
    const candidates = [...new Set([...(preferred || []), ...komPhotoFallbackPool])];
    let chosen = candidates.find(id => !komUsedPhotoIds.has(id));
    if (!chosen && candidates.length) return "";
    if (chosen) {
      komUsedPhotoIds.add(chosen);
      komPhotoAssignments.set(key, chosen);
    }
    return chosen || "photo-1486406146926-c627a92ad1ab";
  }
  function komUniqueArtwork(name, path) {
    const key = [...(path || []), name].filter(Boolean).join(" › ");
    let hash = 0;
    for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    const hueA = hash % 360;
    const hueB = (hueA + 42 + (hash % 71)) % 360;
    const label = String(name || "منصة كوم").replace(/[&<>"]/g, "");
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 560"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="hsl(' + hueA + ',62%,42%)"/><stop offset="1" stop-color="hsl(' + hueB + ',68%,24%)"/></linearGradient><linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".94"/><stop offset="1" stop-color="#fff" stop-opacity=".55"/></linearGradient></defs><rect width="900" height="560" rx="34" fill="url(#g)"/><circle cx="720" cy="120" r="170" fill="#fff" opacity=".10"/><circle cx="160" cy="450" r="210" fill="#fff" opacity=".08"/><path d="M0 430 Q220 340 420 430 T900 400 V560 H0Z" fill="#101828" opacity=".22"/><g fill="url(#p)" stroke="#fff" stroke-opacity=".45" stroke-width="7"><rect x="110" y="210" width="175" height="230" rx="18"/><rect x="325" y="145" width="230" height="295" rx="18"/><rect x="595" y="245" width="185" height="195" rx="18"/></g><g fill="url(#g)" opacity=".72"><path d="M145 250h35v35h-35zm65 0h35v35h-35zm-65 65h35v35h-35zm65 0h35v35h-35z"/><path d="M370 190h42v42h-42zm75 0h42v42h-42zm-75 75h42v42h-42zm75 0h42v42h-42zm-75 75h42v42h-42zm75 0h42v42h-42z"/><path d="M635 280h38v38h-38zm68 0h38v38h-38zm-68 68h38v38h-38zm68 0h38v38h-38z"/></g><path d="M80 470h740" stroke="#fff" stroke-opacity=".55" stroke-width="8" stroke-linecap="round"/><text x="450" y="525" text-anchor="middle" font-family="Arial,sans-serif" font-size="30" font-weight="700" fill="#fff">' + label + '</text></svg>';
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }
  function photoFor(name, path) {
    // Intro panels pass the current route as both path and heading. Normalize
    // that case so every image key represents one exact category path.
    const routePath = [...(path || [])];
    if (name && routePath[routePath.length - 1] === name) routePath.pop();
    const imagePath = [...routePath, name].filter(Boolean);
    const leaf = String(name || routePath.slice(-1)[0] || "").trim();
    const context = imagePath.join(" ");
    const propertyPhotoByPath = {
      "العقارات › بيع العقارات":"photo-1486406146926-c627a92ad1ab",
      "العقارات › بيع العقارات › شقق سكنية":"photo-1600607687939-ce8a6c25118c",
      "العقارات › بيع العقارات › فيلات":"photo-1600585154340-be6161a56a0c",
      "العقارات › بيع العقارات › أراضٍ":"photo-1500382017468-9049fed747ef",
      "العقارات › إيجار العقارات":"photo-1497366754035-f200968a6e72",
      "العقارات › إيجار العقارات › سكني":"photo-1600607687920-4e2a09cf159d",
      "العقارات › إيجار العقارات › تجاري وإداري":"photo-1524758631624-e2822e304c36",
      "العقارات › العقارات التجارية":"photo-1441986300917-64674bd600d8",
      "العقارات › العقارات التجارية › محلات":"photo-1441986300917-64674bd600d8",
      "العقارات › العقارات التجارية › مكاتب ومخازن":"photo-1586528116311-ad8dd3c8310d"
    };
    const fullPhotoPath = imagePath.join(" › ");
    if ((path || [])[0] === "العقارات" && propertyPhotoByPath[fullPhotoPath]) {
      const assignmentKey = fullPhotoPath;
      const photoId = komClaimPhoto(assignmentKey, [propertyPhotoByPath[fullPhotoPath]], 0);
      if (photoId) return "https://images.unsplash.com/" + photoId + "?auto=format&fit=crop&w=1100&q=85";
    }
    // Main sections and contracting browse cards use individually assigned photos.
    // This prevents sibling cards from colliding when a small photo set is selected by hash.
    const contractingCategoryPhotos = {
      "المقاولات":"photo-1486406146926-c627a92ad1ab",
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
    if ((path || [])[0] === "المقاولات" && contractingCategoryPhotos[name]) {
      const assignmentKey = imagePath.join(" › ") || name;
      let hash = 0; for (const ch of assignmentKey) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
      const photoId = komClaimPhoto(assignmentKey, [contractingCategoryPhotos[name]], hash);
      return photoId ? "https://images.unsplash.com/" + photoId + "?auto=format&fit=crop&w=1100&q=85" : komUniqueArtwork(name, imagePath);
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
      "المنزل والمطبخ والأجهزة":"photo-1556911220-e15b29be8c8f",
      "المزيد":"photo-1516321318423-f06f85e504b3"
    };
    if ((path || []).length === 1 && mainSectionPhotos[path[0]]) {
      const assignmentKey = path.join(" › ");
      let hash = 0; for (const ch of assignmentKey) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
      const photoId = komClaimPhoto(assignmentKey, [mainSectionPhotos[path[0]]], hash);
      return photoId ? "https://images.unsplash.com/" + photoId + "?auto=format&fit=crop&w=1100&q=85" : komUniqueArtwork(name, imagePath);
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
    const set = matched ? matched[1] : komPhotoFallbackPool;
    const assignmentKey = imagePath.join(" › ") || context;
    let hash = 0;
    for (const ch of assignmentKey) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    const photoId = komClaimPhoto(assignmentKey, set, hash);
    return photoId ? "https://images.unsplash.com/" + photoId + "?auto=format&fit=crop&w=1100&q=85" : komUniqueArtwork(name, imagePath);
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
    return leaves.flatMap((categoryPath,index) => {
      const leaf = categoryPath[categoryPath.length-1];
      const title = specialTitles[leaf] || (leaf + " – نموذج توضيحي للعرض");
      const shared = {
        description:"بيانات وصورة توضيحية لشرح شكل الإعلان وطريقة عرض تفاصيله داخل منصة كوم. هذا النموذج ليس عرضًا حقيقيًا ولا يمثل جهة أو مشروعًا قائمًا.",
        location:"نموذج عرض – مصر",company:"بيانات توضيحية",
        scope:"نطاق العمل المعروض لأغراض تجربة التصميم فقط",
        paymentTerms:"غير منطبق – نموذج توضيحي",publishedAt:"نموذج عرض",
        status:"closed",categoryPath,image:photoFor(title,categoryPath),isSample:true
      };
      return [
        {id:"demo-kom-"+index+"-offer",title,...shared,listingType:"offer"},
        {id:"demo-kom-"+index+"-request",title:"طلب "+leaf+" – نموذج توضيحي",...shared,listingType:"request"}
      ];
    });
  }
  const visibleOpportunities = () => [...approvedOpportunities(), ...sampleOpportunities()];
  function card(node, path, index) {
    const photo = photoFor(node.name, path);
    const constructionIllustration = path[0] === "المقاولات" && !photo;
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
    return '<button class="category subcategory-card ' + (constructionIllustration ? 'construction-icon-card' : 'photo-category') + ' tone-' + (index % 4 + 1) + '" type="button" data-route="' + esc(urlFor([...path,node.name])) + '"' + (photo ? ' style="--category-photo:url(&quot;' + photo + '&quot;)"' : '') + '><span class="category-art">' + iconFor(node.name, [...path,node.name]) + '</span><strong>' + esc(node.name) + '</strong><span class="category-description">' + esc(description) + '</span><small class="category-card-meta">' + meta + '</small><b class="card-arrow">←</b></button>';
  }
  function render() {
    const path = readRoute();
    const isHome = !path.length || path[0] === "الرئيسية";
    document.body.classList.toggle("kom-subpage", !isHome);
    document.body.dataset.pageCategory = isHome ? "" : (path[0] === "نتائج البحث" ? "البحث" : path[0]);
    document.body.dataset.pageDepth = isHome ? "0" : String(path.length);
    document.body.dataset.pageLeaf = path.length > 1 ? path[path.length - 1] : "";
    document.body.dataset.pageIdentity = path.join(" › ").split("").reduce((hash,ch)=>((hash*33)+ch.charCodeAt(0))>>>0,5381).toString(36);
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
    const listingIndex = path.indexOf("__listing__");
    if (listingIndex >= 0 && !path.includes("__opportunity__")) {
      const basePath = path.slice(0, listingIndex);
      const selectedType = path[listingIndex + 1] === "request" ? "request" : "offer";
      const results = visibleOpportunities().filter(item => pathStartsWith(item, basePath));
      const heading = selectedType === "request" ? "الطلبات المطلوبة" : "المعروض";
      app.innerHTML = '<section class="page-head"><button class="back" data-back type="button">← رجوع</button><nav aria-label="مسار التنقل">' + basePath.map(part => '<span>' + esc(part) + '</span>').join(' / ') + '</nav><h1>' + heading + ' · ' + esc(basePath[basePath.length - 1] || "منصة كوم") + '</h1><p>تصفح الإعلانات المعتمدة في هذا المسار.</p></section>' + (basePath.length > 1 ? renderLeafGuide(basePath[0], basePath[basePath.length - 1]) : "") + renderOpportunityTools(results.length, selectedType, basePath) + renderOpportunityCards(results, basePath);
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
        const fields = [["نوع الإعلان",listingTypeOf(item) === "request" ? "مطلوب" : "معروض"],["الموقع",item.location],["الجهة",item.company],["نطاق العمل",item.scope],["طريقة الدفع",item.paymentTerms],["تاريخ النشر",item.publishedAt]];
        app.innerHTML = '<section class="page-head"><button class="back" data-back type="button">← رجوع</button><nav aria-label="مسار التنقل">' + (item.categoryPath || []).map((part,index) => '<button class="back" data-detail-crumb="' + index + '">' + esc(part) + '</button>').join(' / ') + '</nav><h1>' + esc(item.title) + '</h1><span class="tag ' + (item.isSample ? "sample-tag" : "") + '">' + (item.isSample ? "مغلقة" : "فرصة معتمدة") + '</span></section><section class="opportunity-detail-visual" style="background-image:url(&quot;' + (item.image || photoFor(item.title,item.categoryPath)) + '&quot;)"></section><section class="page-head"><h2>تفاصيل الفرصة</h2><p>' + esc(item.description || "لا يوجد وصف إضافي.") + '</p><div class="opps">' + fields.map(([label,value]) => '<article class="opp"><div><strong>' + label + '</strong><p>' + money(value) + '</p></div></article>').join("") + '</div></section>';
      }
      if (item && item.categoryPath && item.categoryPath[0] === "المقاولات") {
        app.innerHTML = '<div class="construction-workspace">' + renderConstructionSidebar(item.categoryPath) + '<div class="construction-main">' + app.innerHTML + '</div></div>';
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
      body = '<section class="subpage-intro" data-category="' + esc(path[0]) + '"><div class="intro-copy"><span class="intro-kicker">استكشف منصة كوم</span><h2>' + (path.length===1 ? "كل ما يخص " : "تخصصات ") + esc(heading) + '</h2><p>' + introCopy + '</p><div class="intro-meta"><span>✦ ' + found.nodes.length + ' مسارات رئيسية</span><span>◈ محتوى مُراجع</span></div></div><div class="intro-visual photo-intro" role="img" aria-label="مرجع بصري لقسم ' + esc(heading) + '" data-reference-photo="' + (photoFor(heading,path) ? "yes" : "no") + '" data-category-icon="' + esc(iconFor(heading)) + '" style="--intro-photo:url(&quot;' + photoFor(heading,path) + '&quot;)"><span class="photo-caption">' + esc(heading) + '</span></div></section><div class="section-head"><h2>' + sectionTitle + '</h2><small>' + found.nodes.length + ' أقسام</small></div>' + (path.length === 1 ? renderSectionOverview(category,found.nodes.length) : "") + renderListingShortcuts(path) + renderCategoryTools(found.nodes.length) + '<section class="categories subpage-categories" data-category-grid>' + found.nodes.map((node,index) => card(node,path,index)).join("") + '</section>' + (path.length === 1 && category === "العقارات" ? renderPropertyShortcuts() : "");
    } else {
      const results = visibleOpportunities().filter(item => pathMatches(item,path));
      body = '<section class="subpage-intro leaf-intro" data-category="' + esc(path[0]) + '"><div class="intro-copy"><span class="intro-kicker">داخل ' + esc(path[0]) + '</span><h2>فرص ' + esc(heading) + '</h2><p>نماذج مصورة توضح شكل الفرص والتفاصيل المرتبطة بهذا التخصص. الفرص الحقيقية لا تظهر إلا بعد اعتمادها.</p><div class="intro-meta"><span>✦ نماذج توضيحية</span><span>◈ الحقيقي بعد الاعتماد</span></div></div><div class="intro-visual photo-intro" role="img" aria-label="مرجع بصري لقسم ' + esc(heading) + '" data-reference-photo="' + (photoFor(heading,path) ? "yes" : "no") + '" data-category-icon="' + esc(iconFor(heading)) + '" style="--intro-photo:url(&quot;' + photoFor(heading,path) + '&quot;)"><span class="photo-caption">' + esc(heading) + '</span></div></section><div class="section-head"><h2>الفرص المعتمدة في ' + esc(heading) + '</h2><small>' + results.length + ' فرصة</small></div>' + renderLeafGuide(category,heading) + renderListingShortcuts(path) + (isVehicleLeaf(category,heading) ? renderVehicleSearch(results,heading) : "") + renderOpportunityTools(results.length, "all", path) + renderOpportunityCards(results,path);
    }
    const pageHead = '<section class="page-head"><span class="kom-page-eyebrow">مساحة متخصصة · ' + esc(category) + '</span><nav aria-label="مسار التنقل" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px">' + crumbs.join("") + '</nav><h1>' + esc(heading) + '</h1><p>تابع الاختيار مستوى بعد مستوى حتى تصل إلى الفرصة وتفاصيلها.</p></section>';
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
        return '<li class="construction-tree-leaf"><button type="button" class="construction-tree-link '+(isCurrent?'is-current':'')+'" data-route="'+route+'"><span class="construction-tree-icon">'+iconFor(node.name,current)+'</span><span>'+esc(node.name)+'</span></button></li>';
      }
      return '<li><details class="construction-tree-branch" '+((isAncestor || isCurrent)?'open':'')+'><summary><span class="construction-tree-icon">'+iconFor(node.name,current)+'</span><span>'+esc(node.name)+'</span><small>'+children.length+'</small></summary><div class="construction-tree-children"><button type="button" class="construction-tree-link construction-tree-open '+(isCurrent?'is-current':'')+'" data-route="'+route+'">عرض '+esc(node.name)+' <b>←</b></button><ul>'+renderNodes(children,current,depth+1)+'</ul></div></details></li>';
    }).join("");
    return '<aside class="construction-tree" aria-label="دليل تخصصات المقاولات"><div class="construction-tree-head"><span>دليل المقاولات</span><strong>انتقل مباشرة للتخصص</strong><small>افتح أي مجموعة لعرض فروعها</small></div><button type="button" class="construction-tree-home" data-route="'+esc(urlFor(["المقاولات"]))+'"><span class="construction-tree-icon">'+iconFor("المقاولات",["المقاولات"])+'</span> كل تخصصات المقاولات</button><ul>'+renderNodes(rootNodes,["المقاولات"],0)+'</ul></aside>';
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
  function isVehicleLeaf(category,heading) {
    return category==="السيارات والنقل" && ["سيارات جديدة","سيارات مستعملة","شاحنات","حافلات وميكروباصات","معدات نقل"].includes(heading);
  }
  function renderVehicleSearch(results,heading) {
    const c=window.KOM_VEHICLE_CATALOG;
    if(!c) return "";
    const truck=heading==="شاحنات", bus=heading==="حافلات وميكروباصات", equipment=heading==="معدات نقل";
    const makes=Object.keys(c.makes).map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join("");
    const years=c.years.map(x=>'<option value="'+x+'">'+x+'</option>').join("");
    const classes=(truck?c.truckClasses:bus?c.busClasses:equipment?c.equipmentTypes:[]).map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join("");
    const title=truck?"ابحث عن الشاحنة المناسبة":equipment?"ابحث عن معدة النقل المناسبة":"ابحث عن السيارة الملاكي المناسبة";
    return '<section class="kom-vehicle-search" aria-label="بحث متخصص في المركبات"><header><span>بحث حسب المواصفات</span><h2>'+title+'</h2><p>اختر الماركة أولًا، ثم الموديل وسنة الصنع، وأضف المواصفات المناسبة لنوع المركبة.</p></header><div class="kom-vehicle-filter-grid"><label>الماركة<select data-v-make><option value="">كل الماركات</option>'+makes+'</select></label><label>الموديل<select data-v-model disabled><option value="">اختر الماركة أولًا</option></select></label>'+(truck||bus||equipment?'<label>'+(truck?"فئة الشاحنة":bus?"فئة الحافلة":"نوع المعدة")+'<select data-v-class><option value="">كل الفئات</option>'+classes+'</select></label>':'')+'<label>من سنة<select data-v-year-from><option value="">أي سنة</option>'+years+'</select></label><label>إلى سنة<select data-v-year-to><option value="">أي سنة</option>'+years+'</select></label><label>الحالة<select data-v-condition><option value="">كل الحالات</option><option value="new">جديدة</option><option value="used">مستعملة</option></select></label><label>السعر من (جنيه)<input data-v-price-min type="number" min="0" inputmode="numeric" placeholder="أقل سعر"></label><label>السعر إلى (جنيه)<input data-v-price-max type="number" min="0" inputmode="numeric" placeholder="أعلى سعر"></label>'+(truck?'<label>الحمولة من (طن)<input data-v-payload-min type="number" min="0" step="0.1" inputmode="decimal" placeholder="أقل حمولة"></label><label>عدد المحاور<select data-v-axles><option value="">أي عدد</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option></select></label>':bus?'<label>عدد الركاب من<input data-v-passengers type="number" min="1" max="500" inputmode="numeric" placeholder="أقل سعة"></label>':equipment?'<label>نوع الاستخدام<select data-v-usage><option value="">كل الاستخدامات</option><option value="commercial">تجاري</option><option value="industrial">صناعي</option><option value="agricultural">زراعي</option><option value="construction">إنشائي</option></select></label>':'<label>الكيلومترات حتى<input data-v-km-max type="number" min="0" inputmode="numeric" placeholder="أقصى كيلومترات"></label><label>ناقل الحركة<select data-v-transmission><option value="">الكل</option><option value="automatic">أوتوماتيك</option><option value="manual">مانيوال</option></select></label><label>نوع الوقود<select data-v-fuel><option value="">الكل</option><option value="petrol">بنزين</option><option value="diesel">ديزل</option><option value="hybrid">هجين</option><option value="electric">كهرباء</option><option value="gas">غاز</option></select></label>')+'</div><div class="kom-vehicle-actions"><button type="button" data-v-reset>مسح الفلاتر</button><strong data-v-count>'+results.length+' نتيجة</strong><small>لا تظهر المطابقة الدقيقة إلا إذا كانت بيانات الإعلان مسجلة.</small></div></section>';
  }
  function bindVehicleSearch() {
    const panel=app.querySelector(".kom-vehicle-search"); if(!panel) return;
    const make=panel.querySelector("[data-v-make]"), model=panel.querySelector("[data-v-model]");
    const controls=[...panel.querySelectorAll("select:not([data-v-make]):not([data-v-model]),input")];
    const cards=[...app.querySelectorAll(".opps [data-opportunity]")], count=panel.querySelector("[data-v-count]");
    const norm=x=>String(x??"").trim().toLocaleLowerCase("ar");
    const read=(item,key)=>item[key]??"";
    const apply=()=>{
      const f={make:make.value,model:model.value};
      [["class","class"],["year-from","year-from"],["year-to","year-to"],["condition","condition"],["price-min","price-min"],["price-max","price-max"],["km-max","km-max"],["payload-min","payload-min"],["axles","axles"],["usage","usage"],["transmission","transmission"],["fuel","fuel"],["passengers","passengers"]].forEach(([key,attr])=>{const el=panel.querySelector("[data-v-"+attr+"]");f[key]=el?el.value:"";});
      let n=0;
      cards.forEach(card=>{
        const item=(window.KOM_APPROVED_OPPORTUNITIES||[]).find(x=>String(x.id)===card.dataset.opportunity); if(!item)return;
        const numeric=(key)=>Number(item[key]||0);
        const active=Object.values(f).some(v=>v!=="");
        const match=(!f.make||norm(read(item,"vehicleMake"))===norm(f.make))&&(!f.model||norm(read(item,"vehicleModel"))===norm(f.model))
          &&(!f.class||norm(read(item,"vehicleClass"))===norm(f.class))
          &&(!f["year-from"]||numeric("manufactureYear")>=Number(f["year-from"]))&&(!f["year-to"]||numeric("manufactureYear")<=Number(f["year-to"]))
          &&(!f.condition||read(item,"vehicleCondition")===f.condition)
          &&(!f["price-min"]||numeric("askingPrice")>=Number(f["price-min"]))&&(!f["price-max"]||numeric("askingPrice")<=Number(f["price-max"]))
          &&(!f["km-max"]||numeric("odometerKm")<=Number(f["km-max"]))
          &&(!f["payload-min"]||numeric("payloadTons")>=Number(f["payload-min"]))&&(!f.axles||String(read(item,"axles"))===f.axles)
          &&(!f.usage||read(item,"usageType")===f.usage)&&(!f.transmission||read(item,"transmission")===f.transmission)&&(!f.fuel||read(item,"fuelType")===f.fuel)&&(!f.passengers||numeric("passengerCapacity")>=Number(f.passengers));
        const hasData=Boolean(item.vehicleMake||item.vehicleModel||item.manufactureYear||item.vehicleClass||item.vehicleCondition||item.askingPrice!==null||item.odometerKm!==null||item.payloadTons!==null||item.axles!==null);
        card.hidden=active?(!hasData||!match):false; if(!card.hidden)n++;
      });
      count.textContent=n+" نتيجة";
    };
    make.addEventListener("change",()=>{const list=make.value?(window.KOM_VEHICLE_CATALOG.makes[make.value]||[]):[];model.innerHTML='<option value="">كل الموديلات</option>'+list.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join("");model.disabled=!make.value;apply();});
    model.addEventListener("change",apply);controls.forEach(x=>{x.addEventListener("input",apply);x.addEventListener("change",apply);});
    panel.querySelector("[data-v-reset]")?.addEventListener("click",()=>{make.value="";model.innerHTML='<option value="">اختر الماركة أولًا</option>';model.disabled=true;controls.forEach(x=>x.value="");cards.forEach(x=>x.hidden=false);count.textContent=cards.length+" نتيجة";});
    apply();
  }
  function renderLeafGuide(category,heading) {
    const guides = {
      "المقاولات": {title:"قبل مراجعة فرصة التنفيذ",note:"تفاصيل أساسية تساعد على تقييم نطاق العمل",fields:["بند العمل والكميات","موقع المشروع وإمكانية المعاينة","الجهة صاحبة الإسناد","المستخلصات وشروط الدفع"],kind:"execution"},
      "العقارات": {title:"بيانات العقار التي تهمك",note:"اعرف طبيعة الوحدة والتعامل قبل التواصل",fields:["بيع أم إيجار","المساحة ونوع الوحدة","الموقع والمنطقة","حالة المستندات والمعاينة"],kind:"property"},
      "التنمية الزراعية": {title:"بيانات الأرض والتنمية",note:"تفاصيل مهمة لفهم طبيعة الأرض والاستخدام",fields:["المساحة بالفدان","مصدر المياه والري","طبيعة التربة والاستخدام","الموقع والمستندات"],kind:"land"},
      "التجارة": {title:"تفاصيل طلب التوريد",note:"مواصفات واضحة تساعد على مقارنة عروض التوريد",fields:["الصنف والمواصفات الفنية","الكمية ووحدة القياس","مكان وموعد التوريد","شروط التسليم والدفع"],kind:"supply"},
      "الخدمات": {title:"نطاق الخدمة",note:"تعرّف على الخدمة وحدودها قبل طلبها",fields:["وصف الخدمة","نطاق التغطية الجغرافية","مدة التنفيذ أو الاستجابة","الضمان أو الدعم إن وجد"],kind:"service"},
      "الوظائف": {title:"تفاصيل الوظيفة",note:"راجع المتطلبات الأساسية قبل التقديم",fields:["المسمى والمهام","المؤهلات والخبرة","مكان العمل ونظامه","طريقة التقديم المعلنة"],kind:"career"},
      "الإعلانات": {title:"بيانات الإعلان قبل النشر",note:"معلومات تجعل الإعلان واضحًا ومناسبًا للجمهور المستهدف",fields:["نوع الإعلان والنشاط أو المنتج","وصف العرض أو الطلب والمواصفات","الموقع ونطاق التغطية والجمهور المستهدف","مدة الإعلان وشروطه ووسيلة التواصل المعتمدة"],kind:"advertising"},
      "المنزل والمطبخ والأجهزة": {title:"بيانات المنتج المنزلي",note:"تختلف المواصفات المطلوبة حسب نوع المنتج، وتظهر حقول الحالة والضمان عند الحاجة",fields:["نوع المنتج والفئة الفرعية","الماركة والموديل والمواصفات أو الأبعاد","الحالة: جديد أو مستعمل أو مجدد","السعر والملحقات والضمان ومكان المعاينة"],kind:"homegoods"},
      "السيارات والنقل": {title:"بيانات المركبة أو خدمة النقل",note:"معلومات تساعد على فهم حالة المركبة أو نطاق الخدمة",fields:["نوع المركبة وسنة الصنع أو نوع الخدمة","الحالة الفنية والمواصفات","الموقع وإمكانية المعاينة أو التغطية","السعر أو آلية التسعير وشروط التسليم"],kind:"mobility"},
      "الصناعة والتوريدات": {title:"المواصفات الفنية وطلب التوريد",note:"بيانات أساسية لتقييم المعدة أو الخامة أو الخدمة الصناعية",fields:["اسم المعدة أو الخامة والموديل","المواصفات الفنية والقدرة أو الخامة","الكمية ووحدة القياس ومكان التسليم","الضمان والتركيب والصيانة وشروط الدفع"],kind:"industry"},
      "التعليم والتدريب": {title:"بيانات البرنامج التعليمي",note:"تفاصيل تساعد على اختيار البرنامج المناسب",fields:["المستوى والفئة المستهدفة","المحتوى والمهارات أو المخرجات","المدة ونظام الحضور أو التعلم","الجهة المقدمة والاعتماد إن وجد"],kind:"learning"},
      "الأثاث والتجهيزات": {title:"مواصفات الأثاث والتجهيز",note:"حدد الاستخدام والمقاسات والخامات قبل المقارنة",fields:["نوع الاستخدام والمنشأة أو الغرفة","المقاسات والخامات والتشطيب","التفصيل أو التوريد وموعد التسليم","التركيب والضمان وخدمة ما بعد البيع"],kind:"furnishing"},
      "السياحة والضيافة": {title:"تفاصيل الإقامة أو الخدمة السياحية",note:"بيانات واضحة لتقييم العرض قبل الحجز",fields:["نوع الإقامة أو البرنامج والخدمة","الموقع والتواريخ وعدد الأفراد","الخدمات المشمولة وشروط الحجز","سياسة الإلغاء والتواصل الرسمي"],kind:"hospitality"}
    };
    const constructionSpecialtyGuides = {
      "رفع مساحي وتوقيع محاور": {title:"بيانات الرفع المساحي وتوقيع المحاور",note:"حدد مرجعية الإحداثيات ودقة الرفع ومخرجات التسليم قبل إسناد العمل",fields:["نقاط الربط والإحداثيات المرجعية","المساحة وحدود الموقع ونطاق الرفع","الأجهزة والدقة المطلوبة وطريقة التوقيع","ملفات CAD والتقارير ومحضر الاستلام"],kind:"survey"},
      "تسوية وتجهيز الموقع": {title:"نطاق تسوية وتجهيز الموقع",note:"اربط منسوب التصميم بحالة الموقع وكميات الأعمال الترابية",fields:["المناسيب الحالية ومنسوب التصميم","حدود الموقع ومساحة التسوية","كميات القطع والردم ونوع التربة","اختبارات الدمك ومعايير القبول"],kind:"earthwork"},
      "حفر عام وحفر أساسات": {title:"بيانات أعمال الحفر",note:"راجع حدود الحفر والتربة والتصريف ومتطلبات السلامة بالموقع",fields:["أبعاد الحفر والمناسيب التصميمية","تقرير التربة والعوائق والخدمات القائمة","تدعيم الجوانب ونزح المياه عند الحاجة","نقل ناتج الحفر ومكان التخلص المعتمد"],kind:"excavation"},
      "ردم وإحلال تربة": {title:"مواصفات الردم والإحلال",note:"حدد مصدر التربة وطبقات التنفيذ واشتراطات الاختبارات",fields:["نوع مادة الإحلال ومصدرها واعتمادها","السماكات وعدد الطبقات","نسبة الدمك والكثافة المستهدفة","اختبارات الموقع ومحاضر الاستلام"],kind:"earthwork"},
      "هدم كلي وجزئي": {title:"نطاق الهدم والإزالة",note:"يلزم توثيق حدود الأعمال والتصاريح وخطة إدارة الموقع والمخلفات",fields:["حدود الجزء المطلوب هدمه ومعاينته","التصاريح واعتمادات الجهة المالكة","حماية العناصر المجاورة والخدمات القائمة","فرز المخلفات ونقلها وتسليم الموقع"],kind:"demolition"},
      "تكسير وإزالة خرسانة": {title:"بيانات تكسير وإزالة الخرسانة",note:"حدد العناصر والكميات وحدود الإزالة وآلية اعتماد الموقع بعد التنفيذ",fields:["نوع العنصر الخرساني وحدود الإزالة","الكميات والسماكات وموقع العمل","حماية التسليح والخدمات والعناصر المجاورة","رفع المخلفات ومحضر قياس الأعمال"],kind:"demolition"},
      "خرسانة مسلحة": {title:"مراجعة بند الخرسانة المسلحة",note:"اربط الكميات بالرسومات والمواصفات واعتمادات الصب",fields:["العناصر والكميات ومقاومة الخرسانة","الرسومات التنفيذية واعتماد التسليح والشدات","اختبارات الخرسانة وسجلات الصب","المعالجة والاستلام والمستخلصات"],kind:"concrete"},
      "صب ومعالجة الخرسانة": {title:"خطة صب ومعالجة الخرسانة",note:"وثق متطلبات الصب والاختبارات والمعالجة لكل صبة",fields:["موقع الصبة وحجمها وتسلسل التنفيذ","مصدر الخرسانة ونتائج اختبارات التشغيل","مواعيد العينات ومكعبات الاختبار","طريقة المعالجة ومحضر الاستلام"],kind:"concrete"},
      "تقطيع وتشكيل حديد التسليح": {title:"تفاصيل تقطيع وتشكيل حديد التسليح",note:"تأكد من مطابقة الأقطار والأطوال وجداول الحصر والقص",fields:["الأقطار والدرجات وشهادات المطابقة","جداول القص والثني BBS","الكميات والهالك وآلية الحصر","الفحص والاستلام قبل التوريد أو التركيب"],kind:"rebar"},
      "محارة داخلية": {title:"مواصفات المحارة الداخلية",note:"حدد تجهيز الأسطح والسماكات ومستوى الاستواء ونموذج التشطيب",fields:["مساحات الحوائط والأسقف وحالة السطح","السماكات ونوع الخلطة والإضافات","البؤج والأوتار والزوايا وفتحات الخدمات","اختبارات الاستواء والاستلام"],kind:"plaster"},
      "أسقف جبس بورد": {title:"بيانات تنفيذ أسقف الجبس بورد",note:"افصل نوع النظام والتعليق والفتحات والتشطيب حتى تكون المقارنة دقيقة",fields:["نوع اللوح ومقاومة الرطوبة أو الحريق","المساحات والمناسيب والتقسيمات","قطاعات التعليق والمسافات والتدعيم","فتحات الإضاءة والتكييف ومحضر الاستلام"],kind:"gypsum"},
      "قواطيع وحوائط جبس بورد": {title:"مواصفات قواطيع الجبس بورد",note:"حدد طبقات الألواح والعزل الداخلي والتدعيمات والفتحات",fields:["ارتفاع وطول القواطيع والسماكة النهائية","عدد طبقات الألواح ونوعها","قطاعات الهيكل والعزل الصوتي أو الحراري","تدعيم الأبواب والتجهيزات والفتحات"],kind:"gypsum"},
      "سيراميك أرضيات وحوائط": {title:"بيانات تركيب السيراميك",note:"وثق المقاسات ونمط التركيب وتجهيز السطح ومواد التركيب",fields:["نوع السيراميك والمقاسات والفرز","مساحات الأرضيات والحوائط والوزرات","استواء السطح والميول والفواصل","مواد اللصق والروبة والعينات المعتمدة"],kind:"tiles"},
      "رخام أرضيات وحوائط": {title:"مواصفات توريد وتركيب الرخام",note:"حدد نوع الحجر والسمك والتشطيب والعروق ونموذج العينة قبل التوريد",fields:["نوع الرخام والمنشأ والدرجة والعينة","السماكات والمقاسات والرسومات التفصيلية","التشطيب والاتجاه والعروق وطريقة التثبيت","الحصر والفاقد والحماية والاستلام"],kind:"marble"},
      "جرانيت": {title:"تفاصيل توريد وتركيب الجرانيت",note:"افصل اللون والمنشأ والسمك والتشطيب ومتطلبات التثبيت",fields:["نوع الجرانيت والمنشأ والدرجة","المقاسات والسماكات والتشطيب","الاستخدام ومواقع التركيب والتثبيت","العينات والحصر والحماية والاستلام"],kind:"marble"},
      "دهانات داخلية وخارجية": {title:"مواصفات أعمال الدهانات",note:"اربط نظام الدهان بحالة السطح والبيئة والعينة المعتمدة",fields:["نوع الدهان واللون واللمعة والعينة","تجهيز السطح والمعجون والبطانة","عدد الأوجه ومعدلات التغطية","اختبار اللون وجودة التنفيذ والاستلام"],kind:"paint"},
      "تمديدات وكابلات": {title:"بيانات تمديدات وكابلات الكهرباء",note:"راجع الأحمال والمسارات والمقاطع والاختبارات المطلوبة",fields:["نوع الكابل والمقطع والجهد","الأطوال والمسارات وطريقة التمديد","الحوامل والمواسير ونقاط الربط","اختبارات العزل والاستمرارية ومحاضر الفحص"],kind:"electrical"},
      "شبكات تغذية المياه": {title:"مواصفات شبكات تغذية المياه",note:"حدد الخامات والأقطار والضغوط والاختبارات قبل التنفيذ",fields:["نوع المواسير والأقطار والضغوط","المسارات والأطوال ونقاط التغذية","الصمامات والوصلات وغرف المحابس","اختبار الضغط والغسيل والاستلام"],kind:"plumbing"},
      "تكييف منفصل ومركزي": {title:"بيانات أعمال التكييف",note:"اربط نطاق التوريد والتركيب بالأحمال والمخططات ومتطلبات التشغيل",fields:["الأحمال وسعات الوحدات والموديلات","مخططات المواقع والتغذية والصرف","المواسير والعزل والتحكم والتشغيل","اختبارات الأداء والتسليم والضمان"],kind:"hvac"},
      "رصف أسفلت وخرسانة": {title:"مواصفات أعمال رصف الطرق",note:"حدد طبقات الرصف والسماكات والمواد والاختبارات ومعايير القبول",fields:["طول وعرض الطريق ومساحات الرصف","طبقات الأساس والخلطة والسماكات","مصادر المواد ودرجات الحرارة والدمك","اختبارات الكثافة والاستواء والاستلام"],kind:"roads"}
    };
    const propertySpecialtyGuides = {
      "شقق جاهزة": {title:"بيانات الشقة الجاهزة للبيع",note:"راجع الوحدة والمستندات وحالة التسليم قبل المعاينة",fields:["المساحة الصافية والإجمالية والدور","التشطيب والمرافق وحالة الإشغال","الملكية والتراخيص وتسلسل المستندات","السعر وطريقة السداد وموعد التسليم"],kind:"residential"},
      "شقق تحت الإنشاء": {title:"مراجعة شقة تحت الإنشاء",note:"افهم موقف المشروع والتعاقد وجدول التسليم قبل اتخاذ القرار",fields:["اسم المطور وموقف المشروع والإنشاءات","رقم الوحدة والمساحة والدور والمخطط","العقد وجدول الأقساط وغرامات التأخير","موعد التسليم والتشطيب والصيانة"],kind:"offplan"},
      "فيلات مستقلة": {title:"تفاصيل الفيلا المستقلة",note:"راجع الأرض والمباني والخصوصية والمرافق والملكية",fields:["مساحة الأرض والمباني والحديقة","عدد الأدوار والغرف والتشطيب","المرافق والخصوصية وموقف الجراج","المستندات والمعاينة والسعر"],kind:"villa"},
      "تاون هاوس": {title:"مواصفات التاون هاوس",note:"وضح موقع الوحدة داخل المجموعة والحديقة والحقوق المشتركة",fields:["نوع الوحدة وموقعها داخل الكمبوند","المساحة والحديقة والواجهة","المرافق والانتفاع بالأجزاء المشتركة","العقد والصيانة ومواعيد التسليم"],kind:"townhouse"},
      "أراضٍ سكنية": {title:"بيانات الأرض السكنية",note:"تحقق من النشاط والاشتراطات والواجهة والمرافق",fields:["المساحة والأبعاد والواجهة","النشاط السكني ونسبة البناء والارتفاع","المرافق والطرق وحدود القطعة","الملكية والتخصيص والتراخيص"],kind:"land"},
      "أراضٍ تجارية": {title:"مراجعة الأرض التجارية",note:"حدد النشاط المسموح والموقع والاشتراطات الاستثمارية",fields:["المساحة والواجهة وموقع القطعة","الأنشطة المسموح بها والاشتراطات","المرافق وسهولة الوصول والحركة","الملكية والتخصيص والتراخيص"],kind:"commercial"},
      "شقق للإيجار": {title:"تفاصيل الشقة المعروضة للإيجار",note:"وضح مدة الإيجار والتأمين وحالة الوحدة والخدمات",fields:["المساحة والتقسيم والتشطيب","مفروش أم غير مفروش وحالة المرافق","القيمة الإيجارية والتأمين والمدة","شروط العقد والمعاينة والتسليم"],kind:"rental"},
      "فيلات للإيجار": {title:"بيانات فيلا للإيجار",note:"حدد المساحات والخدمات والانتفاع بالحديقة والمرافق",fields:["مساحة المباني والأرض والحديقة","عدد الغرف والتجهيزات والمفروشات","الخدمات والصيانة والمرافق","مدة الإيجار والتأمين وشروط الاستخدام"],kind:"villa"},
      "بيع محلات": {title:"تفاصيل المحل التجاري للبيع",note:"راجع النشاط والموقع والواجهة والملكية",fields:["المساحة والواجهة وموقع المحل","النشاط التجاري والاشتراطات","المرافق والتجهيزات وحالة التشطيب","الملكية والتراخيص والسعر"],kind:"retail"},
      "إيجار محلات": {title:"بيانات المحل التجاري للإيجار",note:"حدد حركة الموقع والنشاط وشروط الإيجار",fields:["المساحة والواجهة ومعدل الحركة بالموقع","النشاط المسموح والتراخيص","الإيجار والتأمين والزيادة السنوية","مدة العقد والتجهيزات والتسليم"],kind:"retail"},
      "مكاتب": {title:"مواصفات المكتب الإداري",note:"وضح التجهيزات والخدمات والموقع وملاءمة النشاط",fields:["المساحة والتقسيم وعدد الغرف","التشطيب والتكييف والاتصالات","المبنى والمواقف والخدمات المشتركة","البيع أو الإيجار وشروط التعاقد"],kind:"office"},
      "مخازن": {title:"بيانات المخزن أو المستودع",note:"حدد طبيعة التخزين والارتفاع والتحميل ومتطلبات السلامة",fields:["المساحة والارتفاع الصافي وسعة التخزين","الأرضيات والأبواب ومناطق التحميل","الكهرباء والتهوية والحماية من الحريق","الموقع وسهولة دخول المركبات وشروط العقد"],kind:"warehouse"}
    };
    const agricultureSpecialtyGuides = {
      "أراضٍ مستصلحة": {title:"مراجعة أرض مستصلحة",note:"تحقق من وضع الأرض والمياه والبنية الأساسية والمستندات",fields:["المساحة والحدود والإحداثيات","مصدر المياه وحقوق الاستخدام","التربة والتسوية والبنية الأساسية","سند الملكية أو التخصيص والموافقات"],kind:"reclaimed"},
      "أراضٍ قابلة للاستصلاح": {title:"تقييم أرض قابلة للاستصلاح",note:"افصل بين حالة الأرض الحالية ومتطلبات تجهيزها",fields:["المساحة وطبيعة التربة والمناسيب","مصدر المياه وبعده عن الأرض","احتياجات التسوية والطرق والطاقة","الموقف القانوني واشتراطات النشاط"],kind:"reclaimed"},
      "إيجار موسمي": {title:"بيانات الإيجار الزراعي الموسمي",note:"حدد الموسم والمحصول وتجهيز الأرض وشروط الانتفاع",fields:["المساحة والموقع وحالة الأرض","الموسم والمحصول ومدة الإيجار","المياه والري ومستلزمات التشغيل","القيمة وشروط التسليم والمسؤوليات"],kind:"seasonal"},
      "إيجار طويل الأجل": {title:"مراجعة عقد إيجار أرض زراعية",note:"وضح مدة الانتفاع والاستثمار طويل الأجل والتزامات الطرفين",fields:["المساحة والحدود وسند الحيازة","مدة العقد والتجديد وشروط الإنهاء","المياه والبنية الأساسية والتحسينات","القيمة والالتزامات والموافقات"],kind:"seasonal"},
      "قمح وذرة ومحاصيل حبوب": {title:"تفاصيل إنتاج محاصيل الحبوب",note:"حدد المحصول والموسم والمساحة ومواصفات التوريد",fields:["نوع المحصول والصنف والموسم","المساحة والإنتاج المتوقع","الحصاد والتعبئة والتخزين","الكمية والجودة ومكان التسليم"],kind:"crops"},
      "محاصيل زيتية وعلفية": {title:"مواصفات المحاصيل الزيتية والعلفية",note:"وثق الصنف والجودة والرطوبة واشتراطات التخزين",fields:["نوع المحصول والصنف وموعد الحصاد","المساحة والكمية المتوقعة","نسبة الرطوبة والنقاوة والجودة","التعبئة والتخزين ومكان التسليم"],kind:"crops"},
      "إنتاج الخضر": {title:"بيانات إنتاج الخضر",note:"حدد الأصناف والموسم وفرز المنتج ومتطلبات التوريد",fields:["نوع الخضر والصنف ومواعيد الإنتاج","المساحة والكمية المتاحة","الفرز والأحجام ودرجة الجودة","التعبئة والتبريد ومواعيد التسليم"],kind:"produce"},
      "إنتاج الفاكهة": {title:"تفاصيل إنتاج الفاكهة",note:"وضح الصنف والعمر الإنتاجي ومواصفات الجمع والتعبئة",fields:["نوع الفاكهة والصنف وموسم الجمع","المساحة وعدد الأشجار والإنتاج","الأحجام والدرجة والجودة","التعبئة والتبريد والنقل"],kind:"produce"},
      "صوب زراعية": {title:"مواصفات الصوب الزراعية",note:"حدد مساحة الصوبة وتجهيزاتها ونظام الري والتهوية",fields:["عدد الصوب والمساحة والأبعاد","الهيكل والغطاء ووسائل التظليل","الري والتسميد والتهوية والتحكم","المحصول والطاقة الإنتاجية والصيانة"],kind:"greenhouse"},
      "مشاتل وشتلات": {title:"بيانات المشتل والشتلات",note:"تحقق من نوع الشتلات ومصدرها وحالتها ومواعيد التوريد",fields:["نوع النبات والصنف والعمر","العدد والمقاسات وحالة الجذور","مصدر الشتلات وشهادات الصحة النباتية","التعبئة والنقل وموعد التسليم"],kind:"nursery"},
      "تربية وتسمين": {title:"بيانات نشاط التربية والتسمين",note:"وضح الطاقة الاستيعابية والتجهيزات ومصدر الأعلاف والرعاية",fields:["نوع وسلالة الحيوانات والأعداد","مساحة الحظائر والطاقة الاستيعابية","الأعلاف والرعاية والتحصينات","دورة التربية والتسويق والمستندات"],kind:"livestock"},
      "مزارع ألبان": {title:"مواصفات مزرعة إنتاج الألبان",note:"حدد القطيع والطاقة اليومية والتجهيزات وسلامة تداول المنتج",fields:["نوع القطيع والأعداد والطاقة الإنتاجية","الحلب والتبريد والتخزين","الأعلاف والرعاية والسجلات البيطرية","الجودة والنقل والتوريد"],kind:"livestock"},
      "مزارع دواجن": {title:"بيانات مزرعة الدواجن",note:"راجع نظام التربية والطاقة الحيوية والتهوية والأمن الحيوي",fields:["نوع التربية والسلالة والطاقة الاستيعابية","العنابر والتهوية والتدفئة والتبريد","الأعلاف والتحصينات والأمن الحيوي","دورة التربية والتسويق"],kind:"poultry"},
      "إنتاج بيض": {title:"تفاصيل إنتاج وتوريد البيض",note:"حدد نظام التربية والطاقة ومواصفات الفرز والتعبئة",fields:["نوع القطيع والطاقة اليومية","نظام التربية والتغذية والرعاية","الفرز والأوزان ودرجات الجودة","التعبئة والتخزين والتوزيع"],kind:"poultry"},
      "أحواض وتربية أسماك": {title:"بيانات أحواض الاستزراع السمكي",note:"حدد نوع التربية وجودة المياه والتغذية والطاقة الإنتاجية",fields:["نوع الأسماك والكثافة والإنتاج المتوقع","مساحة الأحواض ومصدر المياه","التهوية وجودة المياه والتغذية","الحصاد والفرز والنقل"],kind:"aquaculture"},
      "مستلزمات وأعلاف سمكية": {title:"مواصفات مستلزمات وأعلاف الأسماك",note:"وثق نوع العلف ومكوناته والتخزين ومواعيد التوريد",fields:["نوع العلف والمرحلة المستهدفة","التركيب الغذائي والحجم ومعدل التحويل","التعبئة وتاريخ الإنتاج والصلاحية","الكمية والتخزين والتوريد"],kind:"aquaculture"},
      "شبكات ري حديث": {title:"تصميم وتنفيذ شبكات الري",note:"اربط التصرفات والضغوط ونوع الري بمساحة الأرض والمحصول",fields:["مساحة الأرض وتقسيم القطاعات","مصدر المياه والتصرف والضغط","نوع الشبكة والفلاتر ونقاط التحكم","الاختبارات والتشغيل والصيانة"],kind:"irrigation"},
      "طلمبات وآبار": {title:"بيانات الطلمبات والآبار",note:"حدد مصدر المياه والتصرف والرفع ومتطلبات التشغيل",fields:["نوع البئر وعمقه ومصدر المياه","التصرف والرفع والقدرة المطلوبة","نوع الطلمبة والطاقة والتحكم","التحاليل والتشغيل والصيانة"],kind:"irrigation"},
      "جرارات وحصادات": {title:"مواصفات الجرارات والحصادات",note:"وضح القدرة والحالة وساعات التشغيل والملحقات",fields:["النوع والماركة والموديل وسنة الصنع","القدرة وساعات التشغيل والحالة الفنية","الملحقات والصيانة وسجل الأعطال","المعاينة والسعر وشروط التسليم"],kind:"machinery"},
      "معدات خدمة الأرض": {title:"تفاصيل معدات خدمة الأرض",note:"حدد نوع العملية الزراعية والتوافق مع المعدة والجرار",fields:["نوع المعدة والعملية الزراعية","العرض والقدرة والإنتاجية","التوافق مع الجرار ومصدر القدرة","الحالة والصيانة وقطع الغيار"],kind:"machinery"},
      "بذور وتقاوي": {title:"مواصفات البذور والتقاوي",note:"تحقق من الصنف ومصدره ونسبة الإنبات وشهادات الاعتماد",fields:["المحصول والصنف وبلد أو مصدر الإنتاج","نسبة الإنبات والنقاوة والمعاملة","رقم التشغيلة وشهادات الفحص","العبوات والكمية وموعد التوريد"],kind:"seeds"},
      "أسمدة ومحسنات تربة": {title:"بيانات الأسمدة ومحسنات التربة",note:"راجع التركيب والتسجيل وطريقة الاستخدام الموصى بها",fields:["نوع السماد والتركيب ونسب العناصر","الشركة المنتجة والتسجيل والعبوة","الاستخدام والمحصول المستهدف","شهادات الجودة والتخزين والتوريد"],kind:"seeds"},
      "مستلزمات وقاية نبات": {title:"مستلزمات وقاية النبات",note:"تحقق من التسجيل والملصق الرسمي والتداول الآمن",fields:["اسم المنتج والمادة الفعالة المسجلة","المحصول والآفة المستهدفة حسب الملصق","رقم التسجيل والتشغيلة والصلاحية","التخزين والتداول وفق التعليمات الرسمية"],kind:"seeds"}
    };
    const additionalSpecialtyGuides = {
      "سيارات جديدة": {
        "title": "مواصفات السيارة الجديدة",
        "note": "راجع الفئة والتجهيزات والضمان ومصدر التوريد قبل المقارنة",
        "fields": [
          "الشركة والطراز والفئة وسنة الموديل",
          "المحرك وناقل الحركة والتجهيزات",
          "الضمان والصيانة ومركز الخدمة",
          "السعر والتسليم والمستندات"
        ],
        "kind": "vehicle"
      },
      "سيارات مستعملة": {
        "title": "فحص بيانات السيارة المستعملة",
        "note": "اجمع معلومات الحالة وسجل الصيانة والمستندات بصورة واضحة",
        "fields": [
          "الماركة والطراز وسنة الصنع",
          "عداد المسافة وسجل الصيانة والحالة",
          "الفحص الفني والحوادث والإصلاحات المعلنة",
          "الملكية والترخيص والمعاينة والسعر"
        ],
        "kind": "vehicle"
      },
      "شاحنات": {
        "title": "بيانات الشاحنة",
        "note": "حدد الحمولة والاستخدام والحالة التشغيلية بدقة",
        "fields": [
          "نوع الشاحنة والحمولة المرخصة",
          "الموديل وسنة الصنع والمسافة",
          "الحالة الفنية وسجل الصيانة",
          "الترخيص والتأمين ومكان المعاينة"
        ],
        "kind": "vehicle"
      },
      "حافلات وميكروباصات": {
        "title": "بيانات الحافلة أو الميكروباص",
        "note": "قارن السعة وحالة التشغيل والمواصفات الأساسية",
        "fields": ["الماركة والموديل وسنة الصنع","عدد الركاب والفئة","الحالة الفنية والترخيص","السعر والمعاينة وسجل الصيانة"],
        "kind": "vehicle"
      },
      "معدات نقل": {
        "title": "مواصفات معدات النقل",
        "note": "وضح طبيعة المعدة وقدرتها وملاءمتها للاستخدام المطلوب",
        "fields": [
          "نوع المعدة والماركة والموديل",
          "القدرة والسعة والأبعاد التشغيلية",
          "الحالة الفنية وساعات التشغيل",
          "المعاينة والنقل والضمان"
        ],
        "kind": "vehicle"
      },
      "نقل داخلي": {
        "title": "تفاصيل خدمة النقل الداخلي",
        "note": "حدد مسار الخدمة وطبيعة الحمولة ومستوى الخدمة",
        "fields": [
          "نقطة الاستلام والتسليم ونطاق التغطية",
          "نوع الحمولة والوزن والأبعاد",
          "موعد النقل ومتطلبات التحميل",
          "التسعير والتأمين وإثبات التسليم"
        ],
        "kind": "logistics"
      },
      "تخزين وتوزيع": {
        "title": "بيانات التخزين والتوزيع",
        "note": "حدد خصائص التخزين وآلية إدارة المخزون والتوزيع",
        "fields": [
          "نوع المخزون وظروف التخزين المطلوبة",
          "المساحة والسعة ومواقع التخزين",
          "أنظمة الجرد والتتبع والمناولة",
          "مناطق التوزيع ومواعيد التسليم والتكلفة"
        ],
        "kind": "logistics"
      },
      "قطع غيار سيارات": {
        "title": "بيانات قطعة غيار السيارة",
        "note": "تأكد من التوافق والمصدر والحالة وسياسة الاستبدال",
        "fields": [
          "اسم القطعة ورقمها المرجعي",
          "الماركة والطراز وسنوات التوافق",
          "أصلية أم بديلة وحالتها ومصدرها",
          "الضمان والتوفر والتسليم والاسترجاع"
        ],
        "kind": "parts"
      },
      "صيانة دورية": {
        "title": "نطاق الصيانة الدورية",
        "note": "وضح جدول الخدمة ونوع المركبة والمواد المستخدمة",
        "fields": [
          "نوع المركبة والموديل والمسافة",
          "الأعمال والفحوص المطلوبة",
          "الزيوت والقطع ومواصفاتها",
          "مدة الخدمة والتكلفة والضمان"
        ],
        "kind": "service"
      },
      "معدات المصانع": {
        "title": "مواصفات معدات المصانع",
        "note": "اربط المعدة بطاقة الإنتاج ومتطلبات التشغيل والموقع",
        "fields": [
          "نوع المعدة والمصنع والطراز",
          "القدرة الإنتاجية والطاقة والاستهلاك",
          "الحالة وساعات التشغيل وسجل الصيانة",
          "التركيب والتشغيل والضمان وقطع الغيار"
        ],
        "kind": "factory"
      },
      "توريد وتركيب خطوط": {
        "title": "بيانات توريد وتركيب خطوط الإنتاج",
        "note": "حدد نطاق التوريد والتكامل والاختبارات والتسليم",
        "fields": [
          "نوع الخط والمنتج والطاقة المستهدفة",
          "المكونات والمخططات ونطاق التوريد",
          "متطلبات الموقع والطاقة والمرافق",
          "التركيب والتشغيل التجريبي والتدريب والضمان"
        ],
        "kind": "factory"
      },
      "خامات ومكونات": {
        "title": "مواصفات الخامات والمكونات الصناعية",
        "note": "اجعل مواصفات المادة والاختبارات والدفعات واضحة",
        "fields": [
          "اسم الخامة والتركيب والدرجة",
          "المقاسات والأبعاد والسماحات",
          "شهادات التحليل والمطابقة والاختبارات",
          "الكمية والتعبئة ومواعيد التوريد"
        ],
        "kind": "materials"
      },
      "مواد التعبئة": {
        "title": "بيانات مواد التعبئة والتغليف",
        "note": "حدد نوع العبوة وملاءمتها للمنتج ومتطلبات الطباعة",
        "fields": [
          "نوع العبوة والخامة والسعة",
          "الأبعاد والسماكة ووسائل الإغلاق",
          "الطباعة والهوية والاشتراطات",
          "الكميات والحد الأدنى والتوريد"
        ],
        "kind": "materials"
      },
      "أعمال تصنيع": {
        "title": "نطاق أعمال التصنيع للغير",
        "note": "وثق الرسومات والخامات والتفاوتات وخطة الفحص",
        "fields": [
          "رسومات التصنيع والمواصفات الفنية",
          "الخامات والدرجات والكميات",
          "عمليات التشغيل والتفاوتات المطلوبة",
          "الفحص والتجميع والتسليم والتكلفة"
        ],
        "kind": "fabrication"
      },
      "تدريب مهني متخصص": {
        "title": "تفاصيل التدريب المهني المتخصص",
        "note": "اربط محتوى التدريب بمهارات قابلة للتقييم",
        "fields": [
          "المهنة والمستوى المستهدف",
          "المهارات العملية ومخرجات التعلم",
          "المدة والساعات والتطبيق العملي",
          "المدرب والاعتماد والتقييم والشهادة"
        ],
        "kind": "training"
      },
      "مهارات العمل": {
        "title": "برنامج تطوير مهارات العمل",
        "note": "حدد المهارات المطلوبة وكيفية قياس التحسن",
        "fields": [
          "المهارة والفئة الوظيفية المستهدفة",
          "المحتوى والتمارين والتطبيقات",
          "مدة البرنامج وطريقة التقديم",
          "معايير التقييم ومخرجات التدريب"
        ],
        "kind": "training"
      },
      "دورات هندسية": {
        "title": "بيانات الدورة الهندسية",
        "note": "وضح المجال الهندسي والمستوى والبرمجيات أو المعايير",
        "fields": [
          "التخصص والمستوى والمتطلبات السابقة",
          "الموضوعات والمعايير والأدوات",
          "عدد الساعات والمشروعات التطبيقية",
          "المحاضر والجهة والشهادة والتقييم"
        ],
        "kind": "engineering"
      },
      "دورات إدارية": {
        "title": "بيانات الدورة الإدارية",
        "note": "حدد المهارات الإدارية والفئة المستفيدة وطريقة التطبيق",
        "fields": [
          "المجال الإداري والفئة المستهدفة",
          "المحاور ودراسات الحالة",
          "المدة ونظام الحضور أو التعلم",
          "المدرب والمخرجات وآلية التقييم"
        ],
        "kind": "management"
      },
      "مراكز تدريب": {
        "title": "بيانات مركز التدريب",
        "note": "راجع التخصصات والتجهيزات والاعتمادات المتاحة",
        "fields": [
          "التخصصات والبرامج المقدمة",
          "الموقع والقاعات والتجهيزات",
          "المدربون والاعتمادات المعلنة",
          "مواعيد الدراسة والتواصل والتسجيل"
        ],
        "kind": "training"
      },
      "ثلاجات": {title:"مواصفات الثلاجة",note:"حدد السعة ونظام التبريد والأبعاد واستهلاك الطاقة",fields:["الماركة والموديل والسعة باللتر","عدد الأبواب ونظام التبريد","الأبعاد واستهلاك الطاقة","الحالة والضمان والتوصيل"],kind:"appliance"},
      "غسالات": {title:"بيانات الغسالة",note:"قارن السعة ونوع التحميل والبرامج وحالة الجهاز",fields:["الماركة والموديل وسعة التحميل","تحميل أمامي أو علوي","البرامج والسرعات واستهلاك المياه","الحالة والضمان والتوصيل"],kind:"appliance"},
      "بوتاجازات وأفران": {title:"مواصفات أجهزة الطهي",note:"وضح نوع التشغيل والمقاسات والتجهيزات",fields:["الماركة والموديل وعدد الشعلات","غاز أم كهرباء ونوع الفرن","الأبعاد والتجهيزات","الحالة والضمان"],kind:"appliance"},
      "تكييفات": {title:"بيانات التكييف",note:"اربط القدرة بالمساحة ونوع التشغيل",fields:["الماركة والموديل والقدرة بالحصان","بارد فقط أم بارد/ساخن","نوع الوحدة واستهلاك الطاقة","الحالة والضمان والتركيب"],kind:"appliance"},
      "تلفزيونات وشاشات": {title:"مواصفات الشاشة",note:"حدد التقنية والحجم والدقة والاتصالات",fields:["الماركة والموديل ومقاس الشاشة","نوع الشاشة والدقة ومعدل التحديث","المنافذ والاتصال الذكي","الحالة والضمان والملحقات"],kind:"electronics"},
      "خلاطات ومحضرات طعام": {title:"بيانات أجهزة تحضير الطعام",note:"حدد الوظائف والقدرة والسعة والملحقات",fields:["الماركة والموديل والقدرة","السعة والوظائف والسرعات","الملحقات والخامات","الحالة والضمان"],kind:"small-appliance"},
      "حلل وطاسات": {title:"مواصفات أواني الطهي",note:"وضح الخامة والمقاس وعدد القطع",fields:["نوع الطقم وعدد القطع","الخامة والطبقات والطلاء","الأقطار والمقاسات","الحالة والعلامة التجارية"],kind:"kitchenware"},
      "أطقم أطباق": {title:"بيانات أطقم المائدة",note:"حدد عدد القطع والخامة والاستخدام",fields:["عدد القطع ومكونات الطقم","الخامة والخامة الزخرفية","مناسب للاستخدام اليومي أو المناسبات","الحالة والماركة"],kind:"tableware"},
      "أكواب وفناجين": {title:"مواصفات الأكواب والفناجين",note:"حدد الخامة والسعة والعدد",fields:["نوع القطع والسعة","الخامة والزخرفة","عدد القطع والتغليف","الحالة والماركة"],kind:"tableware"},
      "ملاعق وشوك": {title:"مواصفات الملاعق والشوك",note:"وضح الخامة والتشطيب وعدد القطع",fields:["عدد القطع ومكونات الطقم","الخامة والتشطيب","التصميم والاستخدام","الحالة والماركة"],kind:"tableware"},
      "مفروشات وأطقم سرير": {title:"بيانات المفروشات",note:"حدد المقاس والخامة ومكونات الطقم",fields:["نوع المفروشات ومقاس السرير","الخامة وعدد القطع","الألوان والتصميم","الحالة والمقاسات المتاحة"],kind:"home-textile"},
      "نجف ووحدات إضاءة": {title:"مواصفات الإضاءة",note:"وضح نوع الإضاءة والأبعاد ومصدر الطاقة",fields:["نوع الوحدة والأبعاد","عدد مصادر الإضاءة والقدرة","الخامة واللون وطريقة التركيب","الحالة والملحقات"],kind:"lighting"},
      "غرف نوم": {
        "title": "مواصفات غرف النوم",
        "note": "حدد المقاسات والخامات ومكونات المجموعة قبل الطلب",
        "fields": [
          "مكونات الغرفة وعدد القطع",
          "الأبعاد ومقاسات السرير والتخزين",
          "نوع الخشب والخامات والتشطيب",
          "التفصيل أو الجاهز وموعد التركيب والضمان"
        ],
        "kind": "furniture"
      },
      "أثاث غرف المعيشة": {
        "title": "تفاصيل أثاث غرف المعيشة",
        "note": "وازن بين أبعاد المساحة والاستخدام والخامة",
        "fields": [
          "نوع القطع والتوزيع داخل الغرفة",
          "الأبعاد والسعة وعدد المقاعد",
          "الخامات والقماش والإسفنج والهيكل",
          "التوصيل والتركيب والضمان"
        ],
        "kind": "furniture"
      },
      "مكاتب وكراسي": {
        "title": "مواصفات المكاتب والكراسي",
        "note": "وضح طبيعة الاستخدام والمقاسات واحتياجات بيئة العمل",
        "fields": [
          "نوع المكتب والكرسي والاستخدام",
          "الأبعاد والارتفاعات وخصائص الضبط",
          "الخامات والتحمل والتشطيب",
          "العدد والتجميع والتوصيل والضمان"
        ],
        "kind": "office"
      },
      "تجهيز مقرات": {
        "title": "نطاق تجهيز مقرات الشركات",
        "note": "قسم التجهيز إلى عناصر قابلة للحصر والتوريد والتركيب",
        "fields": [
          "نوع المقر والمساحات ومخطط الفراغات",
          "الأثاث والتجهيزات والأنظمة المطلوبة",
          "الكميات والمواصفات والعينات المعتمدة",
          "جدول التوريد والتركيب والاستلام"
        ],
        "kind": "office"
      },
      "تصميم وتنفيذ": {
        "title": "بيانات التصميم والتنفيذ الداخلي",
        "note": "اربط التصميم بالمخططات والخامات والجدول التنفيذي",
        "fields": [
          "المساحة والوظيفة والاحتياجات",
          "المخططات والتصورات ونطاق التصميم",
          "الخامات والعينات والتشطيبات",
          "الجدول والتكلفة والإشراف والاستلام"
        ],
        "kind": "interior"
      },
      "حجوزات وإقامة": {
        "title": "تفاصيل الحجز والإقامة",
        "note": "اعرض تفاصيل الإقامة والتواريخ والشروط بوضوح",
        "fields": [
          "المنشأة ونوع الغرفة والطاقة الاستيعابية",
          "تواريخ الوصول والمغادرة وعدد الضيوف",
          "الخدمات المشمولة والوجبات والمرافق",
          "السعر وسياسة الإلغاء والتأكيد"
        ],
        "kind": "stay"
      },
      "وحدات سياحية": {
        "title": "بيانات الوحدة السياحية",
        "note": "حدد مواصفات الوحدة وموقعها وفترة الانتفاع",
        "fields": [
          "نوع الوحدة والمساحة والطاقة الاستيعابية",
          "الموقع والخدمات والمسافة من المرافق",
          "الفترة المتاحة والتجهيزات",
          "السعر والتأمين وشروط الاستخدام"
        ],
        "kind": "stay"
      },
      "تنظيم فعاليات": {
        "title": "نطاق تنظيم الفعاليات",
        "note": "حوّل متطلبات الفعالية إلى خدمات ومواعيد واضحة",
        "fields": [
          "نوع الفعالية والتاريخ وعدد الحضور",
          "المكان والتجهيزات والصوت والإضاءة",
          "الضيافة والتسجيل وإدارة الحضور",
          "البرنامج والميزانية وخطة التنفيذ"
        ],
        "kind": "events"
      },
      "تجهيز وتشغيل": {
        "title": "بيانات تجهيز وتشغيل المطاعم والكافيهات",
        "note": "حدد نطاق التجهيز ومتطلبات التشغيل والتسليم",
        "fields": [
          "نوع النشاط والطاقة الاستيعابية",
          "المعدات والأثاث والمرافق المطلوبة",
          "التصميم والتراخيص والاشتراطات",
          "التوريد والتركيب والتدريب وخطة التشغيل"
        ],
        "kind": "hospitality"
      }
    };
    const specialtyRegistry = category === "المقاولات" ? constructionSpecialtyGuides
      : category === "العقارات" ? propertySpecialtyGuides
      : category === "التنمية الزراعية" ? agricultureSpecialtyGuides : {};
    const g = specialtyRegistry[heading] || additionalSpecialtyGuides[heading] || guides[category];
    if (!g) return "";
    return '<section class="kom-leaf-guide kom-leaf-' + g.kind + '" data-specialty-guide="' + esc(heading) + '" aria-label="' + esc(g.title) + '"><div class="kom-leaf-guide-heading"><span>دليل التخصص</span><h2>' + esc(g.title) + '</h2><p>' + esc(g.note) + '</p></div><div class="kom-leaf-guide-items">' + g.fields.map((field,index) => '<div><b>' + (index+1) + '</b><span>' + esc(field) + '</span></div>').join("") + '</div></section>';
  }
  function renderSectionOverview(category,count) {
    const profiles = {
      "المقاولات": {
        label:"مركز تنفيذ المشروعات",title:"ابدأ من بند العمل وليس من اسم الشركة",
        copy:"قسّم نطاق المشروع إلى تخصصات واضحة، ثم انتقل إلى الفرع الدقيق لمراجعة الفرص ونطاق التنفيذ وشروط التعاقد.",
        pillars:["أعمال تمهيدية وإنشائية","تشطيبات وكهروميكانيك","طرق وبنية تحتية وتوريدات"],
        metrics:["تخصصات تنفيذية","نطاقات عمل","فرص بعد المراجعة"],layout:"engineering"
      },
      "العقارات": {
        label:"دليل السوق العقاري",title:"اختر نوع التعامل ثم نوع الوحدة",
        copy:"مسارات منفصلة للبيع والإيجار والعقارات التجارية، لتسهيل الوصول إلى الوحدة أو الأرض المناسبة.",
        pillars:["بيع وشراء","إيجار سكني وتجاري","أراضٍ ووحدات إدارية"],metrics:["مسارات عقارية","أنواع وحدات","عروض بعد الاعتماد"],layout:"property"
      },
      "التنمية الزراعية": {
        label:"بوابة الأراضي والتنمية",title:"من الأرض إلى فرصة الاستصلاح والإنتاج",
        copy:"استكشف الأراضي الزراعية ومساحات الاستصلاح ومشروعات التنمية في المحافظات، مع توضيح طبيعة كل فرصة.",
        pillars:["أراضٍ زراعية للبيع","استصلاح وتنمية","مزارع وإنتاج"],metrics:["مسارات زراعية","أنشطة تنمية","فرص موثقة"],layout:"agriculture"
      },
      "التجارة": {
        label:"مركز التوريد والتجارة",title:"اعثر على المورد أو احتياج المشروع",
        copy:"مسارات واضحة لمواد البناء والتشطيبات والمهمات والمعدات، لتسهيل مقارنة نطاق التوريد.",
        pillars:["مواد البناء والتشطيب","كهرباء وميكانيكا","معدات وتأجير"],metrics:["فئات توريد","مجموعات منتجات","طلبات معتمدة"],layout:"supply"
      },
      "الخدمات": {
        label:"دليل الخدمات المتخصصة",title:"خدمات منظمة حسب مجالها",
        copy:"تصفح مقدمي الخدمات حسب النشاط، مع فصل الخدمات المهنية والتشغيلية والدعم الفني.",
        pillars:["خدمات مهنية","تشغيل وصيانة","دعم وخدمات مساندة"],metrics:["مجالات خدمة","تخصصات","خدمات معتمدة"],layout:"services"
      },
      "الوظائف": {
        label:"بوابة فرص العمل",title:"وظائف حسب المهنة والقطاع",
        copy:"انتقل من القطاع إلى المهنة المطلوبة، وراجع تفاصيل الوظيفة قبل التقديم عند إتاحة التقديم.",
        pillars:["هندسة وإدارة مشروعات","فنيون وحرفيون","إدارة ومبيعات وخدمات"],metrics:["قطاعات وظيفية","مسارات مهنية","إعلانات وظائف"],layout:"careers"
      },
      "الإعلانات": {
        label:"مساحة الإعلانات",title:"إعلانات مرتبة حسب النشاط",
        copy:"تصفح إعلانات الشركات والخدمات والعروض ضمن تصنيفات واضحة، مع إبراز حالة كل إعلان.",
        pillars:["الشركات والأنشطة","الخدمات والعروض","الإعلانات المتخصصة"],metrics:["أقسام إعلانية","أنواع عروض","إعلانات منشورة"],layout:"ads"
      },
      "السيارات والنقل": {
        label:"مركز المركبات والتنقل",title:"من المركبة إلى خدمات التشغيل والصيانة",
        copy:"مسارات منفصلة للبيع والشراء وقطع الغيار والصيانة والنقل والتأجير، مع إبراز مواصفات المركبة ونوع الخدمة.",
        pillars:["بيع وشراء المركبات","الصيانة وقطع الغيار","النقل والخدمات اللوجستية"],metrics:["مسارات المركبات","خدمات متخصصة","عروض بعد المراجعة"],layout:"mobility"
      },
      "الصناعة والتوريدات": {
        label:"بوابة الصناعة والإمداد",title:"اربط احتياج الإنتاج بالمعدة والخامة المناسبة",
        copy:"استكشف المعدات الصناعية والخامات والتصنيع حسب الطلب والصيانة، مع تنظيم المواصفات الفنية والكميات.",
        pillars:["معدات وآلات الإنتاج","الخامات والمواد الأولية","التصنيع والتشغيل"],metrics:["مجالات صناعية","مجموعات توريد","طلبات معتمدة"],layout:"industry"
      },
      "التعليم والتدريب": {
        label:"دليل التعلم والمهارات",title:"اختر مسارك التعليمي أو المهني",
        copy:"مسارات للمدارس والتعليم المهني والدورات وتنمية المهارات، مع توضيح المستوى والمحتوى وطريقة الدراسة.",
        pillars:["تعليم مدرسي ومؤسسي","تدريب مهني وتقني","دورات وتنمية مهارات"],metrics:["مسارات تعليمية","برامج ومهارات","جهات بعد المراجعة"],layout:"learning"
      },
      "الأثاث والتجهيزات": {
        label:"مركز الأثاث والتجهيز",title:"جهّز المنزل أو مقر العمل حسب الاستخدام",
        copy:"تصفح الأثاث المنزلي والمكتبي وتجهيز المنشآت والتفصيل والصيانة، مع فصل واضح بين الاستخدامات.",
        pillars:["أثاث منزلي ومكتبي","تجهيز المحلات والمنشآت","تفصيل وصيانة"],metrics:["فئات تجهيز","أنواع استخدام","عروض معتمدة"],layout:"furnishing"
      },
      "السياحة والضيافة": {
        label:"دليل الإقامة والضيافة",title:"خطط للإقامة والرحلات وخدمات الضيافة",
        copy:"مسارات للإقامة والمنشآت الفندقية والرحلات وخدمات السفر والمطاعم والضيافة.",
        pillars:["إقامة وفنادق","رحلات وبرامج سياحية","مطاعم وخدمات ضيافة"],metrics:["مسارات سياحية","خدمات ضيافة","عروض بعد المراجعة"],layout:"hospitality"
      },
      "المنزل والمطبخ والأجهزة": {
        label:"دليل المنزل والمطبخ والأجهزة",title:"من الأجهزة الكبيرة إلى أدق أدوات المائدة",
        copy:"تصفح الأجهزة الكهربائية وأدوات المطبخ وتجهيزات المنزل في مسارات منفصلة، مع مواصفات بحث تناسب كل منتج.",
        pillars:["الأجهزة الكهربائية والمنزلية","أدوات ومستلزمات المطبخ","مستلزمات وتجهيزات المنزل"],metrics:["فئات منزلية","أنواع منتجات","عروض بعد المراجعة"],layout:"homegoods"
      },
    "المزيد": {
        label:"مجالات إضافية",title:"مسارات أخرى داخل منصة كوم",
        copy:"اكتشف المجالات الإضافية المنظمة في صفحات مستقلة، مع الحفاظ على سهولة الانتقال والرجوع.",
        pillars:["السيارات والنقل","التعليم والتدريب","الأثاث والسياحة وغيرها"],metrics:["مجالات إضافية","مسارات فرعية","صفحات متخصصة"],layout:"more"
      }
    };
    const p = profiles[category] || {
      label:"دليل المجال",title:"استكشف المجال حسب التخصص",
      copy:"اختر المسار المناسب للوصول إلى التفاصيل والفرص المرتبطة به.",
      pillars:["تصفح التصنيفات","حدد التخصص","راجع التفاصيل"],metrics:["مسارات رئيسية","تخصصات","فرص معتمدة"],layout:"general"
    };
    return '<section class="kom-section-overview kom-overview-' + p.layout + '" aria-label="' + esc(p.label) + '"><div class="kom-overview-copy"><span class="kom-overview-label">' + esc(p.label) + '</span><h2>' + esc(p.title) + '</h2><p>' + esc(p.copy) + '</p><div class="kom-overview-pillars">' + p.pillars.map((item,index) => '<span><b>' + (index+1) + '</b>' + esc(item) + '</span>').join("") + '</div></div><div class="kom-overview-metrics"><div><strong>' + count + '</strong><span>' + esc(p.metrics[0]) + '</span></div><div><strong>' + p.pillars.length + '</strong><span>' + esc(p.metrics[1]) + '</span></div><div><strong>✓</strong><span>' + esc(p.metrics[2]) + '</span></div></div></section>';
  }
  function renderCategoryTools(count) {
    return '<section class="kom-catalog-tools" aria-label="أدوات تصفح التخصصات"><label class="kom-catalog-search"><span aria-hidden="true">⌕</span><input type="search" data-catalog-search placeholder="ابحث داخل هذه التخصصات..." autocomplete="off" aria-label="ابحث داخل التخصصات"><kbd data-catalog-count>' + count + ' تخصص</kbd></label><span class="kom-tools-note">تصفية فورية داخل القسم الحالي</span><p class="kom-catalog-empty" data-catalog-empty hidden>لا توجد تخصصات مطابقة لعبارة البحث.</p></section>';
  }
  function renderListingShortcuts(path) {
    return '<section class="kom-listing-shortcuts" aria-label="المعروض والمطلوب"><div><span>سوق واحد لاتجاهين</span><h2>ماذا تبحث عنه في هذا القسم؟</h2><p>تصفح العروض المتاحة أو الطلبات المنشورة بعد اعتمادها.</p></div><div class="kom-listing-shortcut-actions"><button type="button" data-route="' + esc(urlFor([...path,"__listing__","offer"])) + '" class="kom-listing-shortcut is-offer"><b>المعروض</b><span>سلع وخدمات وفرص متاحة</span><i>←</i></button><button type="button" data-route="' + esc(urlFor([...path,"__listing__","request"])) + '" class="kom-listing-shortcut is-request"><b>المطلوب</b><span>طلبات السلع والخدمات والفرص</span><i>←</i></button></div></section>';
  }
  function renderOpportunityTools(count, selectedType = "all", categoryPath = []) {
    const filters = [["all","الكل"],["offer","المعروض"],["request","المطلوب"]];
    return '<section class="kom-catalog-tools kom-opportunity-tools" data-kom-category-path="' + esc((categoryPath || []).join(" › ")) + '" aria-label="البحث والتصفية في المعروض والمطلوب"><label class="kom-catalog-search"><span aria-hidden="true">⌕</span><input type="search" data-catalog-search placeholder="ابحث في الإعلانات المعتمدة..." autocomplete="off" aria-label="ابحث في الإعلانات"><kbd data-catalog-count>' + count + ' إعلان</kbd></label><div class="kom-listing-filter" role="group" aria-label="نوع الإعلان">' + filters.map(([value,label]) => '<button type="button" data-listing-filter="' + value + '" aria-pressed="' + (selectedType === value) + '">' + label + '</button>').join("") + '</div><span class="kom-tools-note">تظهر الإعلانات التي اعتمدتها الإدارة فقط</span><p class="kom-catalog-empty" data-catalog-empty hidden>لا توجد نتائج مطابقة.</p></section>';
  }
  function renderOpportunityCards(items, path) {
    if (!items.length) return '<div class="empty empty-photo-state"><div class="empty-photo" style="background-image:url(&quot;' + photoFor((path || ["منصة كوم"]).slice(-1)[0],path || []) + '&quot;)"></div><div class="empty-copy"><strong>لا توجد إعلانات معتمدة في هذا المسار حاليًا</strong><p>يمكن أن تظهر هنا عروض أو طلبات بعد إرسالها وموافقة الإدارة.</p></div></div>';
    return '<section class="opps">' + items.map(item => '<button class="opp opp-photo-card" type="button" data-opportunity="' + esc(item.id) + '" data-listing-type="' + listingTypeOf(item) + '" style="text-align:right;width:100%;cursor:pointer"><span class="opp-photo" style="background-image:url(&quot;' + (item.image || photoFor(item.title || "فرصة",item.categoryPath || path || [])) + '&quot;)"></span><div class="opp-icon">' + iconFor(item.title || "فرصة") + '</div><div class="opp-copy"><strong>' + esc(item.title) + '</strong><p>' + esc(item.location || "الموقع غير محدد") + '</p><span class="kom-listing-intent kom-listing-intent-' + listingTypeOf(item) + '">' + (listingTypeOf(item) === "request" ? "مطلوب" : "معروض") + '</span><span class="tag ' + (item.isSample ? "sample-tag" : "") + '">' + (item.isSample ? "مغلقة" : "إعلان معتمد") + '</span></div></button>').join("") + '</section>';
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
    bindVehicleSearch();
    const catalogSearch = app.querySelector("[data-catalog-search]");
    const listingFilters = [...app.querySelectorAll("[data-listing-filter]")];
    let activeListingFilter = listingFilters.find(button => button.getAttribute("aria-pressed") === "true")?.dataset.listingFilter || "all";
    const applyCatalogFilters = () => {
      const query = (catalogSearch?.value || "").trim().toLocaleLowerCase("ar");
      const cards = [...app.querySelectorAll("[data-category-grid] .subcategory-card, .opps [data-opportunity]")];
      let visible = 0;
      cards.forEach(cardNode => {
        const textMatches = !query || cardNode.textContent.toLocaleLowerCase("ar").includes(query);
        const typeMatches = !cardNode.hasAttribute("data-listing-type") || activeListingFilter === "all" || cardNode.dataset.listingType === activeListingFilter;
        cardNode.hidden = !(textMatches && typeMatches);
        if (!cardNode.hidden) visible += 1;
      });
      const count = app.querySelector("[data-catalog-count]");
      if (count) count.textContent = visible + (app.querySelector("[data-category-grid]") ? " تخصص" : " إعلان");
      const empty = app.querySelector("[data-catalog-empty]");
      if (empty) empty.hidden = (!query && activeListingFilter === "all") || visible !== 0;
      listingFilters.forEach(button => button.setAttribute("aria-pressed",String(button.dataset.listingFilter === activeListingFilter)));
    };
    catalogSearch?.addEventListener("input", applyCatalogFilters);
    listingFilters.forEach(button => button.addEventListener("click", () => {
      activeListingFilter = button.dataset.listingFilter || "all";
      applyCatalogFilters();
    }));
    if (catalogSearch || listingFilters.length) applyCatalogFilters();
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
      {name:"المقاولات",title:"أبحث عن فرصة مقاولات",desc:"مشروعات وتخصصات ومقاولون",label:"استكشف المقاولات",tone:"build"},
      {name:"العقارات",title:"أبحث عن عقار",desc:"بيع وإيجار واستثمار",label:"تصفح العقارات",tone:"property"},
      {name:"التجارة",title:"أبحث عن مورد أو منتج",desc:"توريدات ومنتجات وفرص تجارية",label:"اكتشف التجارة",tone:"trade"},
      {name:"الخدمات",title:"أحتاج خدمة متخصصة",desc:"خدمات فنية ومهنية وأعمال",label:"اعثر على خدمة",tone:"service"}
    ].filter(item => tree[item.name]);
    extra.innerHTML = '<div class="pathways-head"><div><span class="home-eyebrow">ابدأ من احتياجك</span><h2>تدور على إيه النهارده؟</h2><p>اختار وجهتك مباشرة، ومن هنا توصل للتخصص المناسب بخطوات بسيطة.</p></div><span class="pathways-note">تصفح أسرع · أقسام واضحة</span></div><div class="home-pathways">' + quickPaths.map(item => '<button type="button" class="pathway-card pathway-'+item.tone+'" data-cat="'+esc(item.name)+'"><span class="pathway-icon">'+iconFor(item.name,[item.name])+'</span><span class="pathway-copy"><b>'+item.title+'</b><small>'+item.desc+'</small><em>'+item.label+' <i>←</i></em></span><span class="pathway-glow"></span></button>').join("") + '</div><div class="home-trust-strip"><span><b>✓</b> فرص ومشاركات بعد المراجعة</span><span><b>⌕</b> بحث يوصلّك للمجال</span><span><b>↗</b> كل تخصص في صفحة مستقلة</span></div>';
    const side = document.querySelector(".sidebar");
    if (side) {
      side.querySelectorAll(".navitem").forEach(button => {
        const label = button.dataset.cat || (button.hasAttribute("data-home") ? "الرئيسية" : button.textContent.trim());
        const icon = button.querySelector(".navicon");
        if (icon) icon.innerHTML = iconFor(label,[label]);
      });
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
  if (!window.KOM_PREVIEW_MODE) loadPlatformData();
})();