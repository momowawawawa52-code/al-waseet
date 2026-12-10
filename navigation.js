(() => {
  "use strict";
  const app = document.getElementById("app");
  if (!app) return;
  const homeMarkup = app.innerHTML;

  // Each level contains its real next level; leaves lead to the approved-opportunities list.
  let tree = {
    "المقاولات": [
      {name:"الأعمال الإنشائية",icon:"🏗️",children:[
        {name:"الخرسانة",icon:"🧱",children:[{name:"صب الخرسانة",icon:"🏢"},{name:"حدادة التسليح",icon:"🔩"},{name:"نجارة مسلحة",icon:"🪚"}]},
        {name:"المباني",icon:"🧱",children:[{name:"مباني الطوب",icon:"🧱"},{name:"مباني البلوك",icon:"🧱"}]},
        {name:"الهدم والإزالة",icon:"♻️",children:[{name:"هدم المباني",icon:"🏚️"},{name:"رفع الأنقاض والمخلفات",icon:"🚛"}]}
      ]},
      {name:"التشطيبات",icon:"🪜",children:[
        {name:"المحارة",icon:"🛠️",children:[{name:"محارة داخلية",icon:"🏠"},{name:"محارة خارجية",icon:"🏢"}]},
        {name:"الدهانات",icon:"🖌️",children:[{name:"دهانات داخلية",icon:"🎨"},{name:"دهانات خارجية",icon:"🖌️"}]},
        {name:"الأرضيات والسيراميك",icon:"◻️",children:[{name:"سيراميك",icon:"◻️"},{name:"رخام وجرانيت",icon:"🪨"}]},
        {name:"الألوميتال والزجاج",icon:"🪟",children:[{name:"أعمال ألوميتال",icon:"🪟"},{name:"واجهات زجاجية",icon:"🏬"}]}
      ]},
      {name:"الأعمال الكهروميكانيكية",icon:"⚙️",children:[
        {name:"الكهرباء",icon:"⚡",children:[{name:"كهرباء قوى",icon:"🔌"},{name:"تيار خفيف",icon:"📡"}]},
        {name:"التكييف والتهوية",icon:"❄️",children:[{name:"توريد وتركيب تكييف",icon:"❄️"},{name:"مجاري الهواء",icon:"🌬️"}]},
        {name:"السباكة والحريق",icon:"🚰",children:[{name:"أعمال السباكة",icon:"🚰"},{name:"شبكات مكافحة الحريق",icon:"🧯"}]}
      ]},
      {name:"التوريدات والمعدات",icon:"📦",children:[
        {name:"توريدات مواد البناء",icon:"🧱",children:[{name:"حديد وأسمنت",icon:"🏗️"},{name:"مواد تشطيب",icon:"📦"}]},
        {name:"معدات المقاولات",icon:"🚜",children:[{name:"معدات ثقيلة",icon:"🚜"},{name:"سقالات وشدات",icon:"🪜"}]}
      ]}
    ],
    "العقارات": [
      {name:"بيع العقارات",icon:"🏠",children:[{name:"شقق سكنية",icon:"🏢",children:[{name:"شقق جاهزة",icon:"🔑"},{name:"شقق تحت الإنشاء",icon:"🏗️"}]},{name:"فيلات",icon:"🏡",children:[{name:"فيلات مستقلة",icon:"🏡"},{name:"تاون هاوس",icon:"🏘️"}]},{name:"أراضٍ",icon:"🗺️",children:[{name:"أراضٍ سكنية",icon:"📍"},{name:"أراضٍ تجارية",icon:"📍"}]}]},
      {name:"إيجار العقارات",icon:"🔑",children:[{name:"سكني",icon:"🏠",children:[{name:"شقق للإيجار",icon:"🏢"},{name:"فيلات للإيجار",icon:"🏡"}]},{name:"تجاري وإداري",icon:"🏬",children:[{name:"محلات",icon:"🏪"},{name:"مكاتب إدارية",icon:"🏢"}]}]},
      {name:"العقارات التجارية",icon:"🏬",children:[{name:"محلات",icon:"🏪",children:[{name:"بيع محلات",icon:"🛒"},{name:"إيجار محلات",icon:"🔑"}]},{name:"مكاتب ومخازن",icon:"🏢",children:[{name:"مكاتب",icon:"💼"},{name:"مخازن",icon:"📦"}]}]}
    ],
    "التجارة": [
      {name:"المنتجات",icon:"🛍️",children:[{name:"مواد البناء",icon:"🧱",children:[{name:"حديد وأسمنت",icon:"🏗️"},{name:"أدوات ومستلزمات",icon:"🧰"}]},{name:"الأجهزة والمعدات",icon:"⚙️",children:[{name:"معدات صناعية",icon:"🏭"},{name:"أجهزة كهربائية",icon:"🔌"}]}]},
      {name:"الموردون",icon:"📦",children:[{name:"موردو مواد البناء",icon:"🧱",children:[{name:"موردون معتمدون",icon:"📋"}]},{name:"موردو المعدات",icon:"🚜",children:[{name:"معدات ومستلزمات",icon:"⚙️"}]}]},
      {name:"الفرص التجارية",icon:"🤝",children:[{name:"شراكات",icon:"🤝",children:[{name:"شراكات تشغيل",icon:"🏢"}]},{name:"توزيع ووكالات",icon:"🚚",children:[{name:"فرص توزيع",icon:"📦"}]}]}
    ],
    "الخدمات": [
      {name:"الخدمات الفنية",icon:"🧰",children:[{name:"صيانة وإصلاح",icon:"🔧",children:[{name:"صيانة كهرباء",icon:"⚡"},{name:"صيانة تكييف",icon:"❄️"}]},{name:"تصميم واستشارات",icon:"📐",children:[{name:"تصميم هندسي",icon:"📐"},{name:"إشراف فني",icon:"🦺"}]}]},
      {name:"الخدمات المنزلية",icon:"🏠",children:[{name:"تنظيف",icon:"🧹",children:[{name:"تنظيف منازل",icon:"🧽"}]},{name:"نقل وتجهيز",icon:"🚚",children:[{name:"نقل أثاث",icon:"📦"}]}]},
      {name:"خدمات الأعمال",icon:"💼",children:[{name:"خدمات إدارية",icon:"🗂️",children:[{name:"إدارة وتشغيل",icon:"📋"}]},{name:"تسويق ومحتوى",icon:"📣",children:[{name:"تسويق إلكتروني",icon:"📱"}]}]}
    ],
    "التنمية الزراعية": [
      {name:"الأراضي الزراعية",icon:"🌾",children:[{name:"أراضٍ للبيع",icon:"🗺️",children:[{name:"أراضٍ مستصلحة",icon:"🌱"}]},{name:"أراضٍ للإيجار",icon:"🚜",children:[{name:"إيجار موسمي",icon:"🌿"}]}]},
      {name:"المحاصيل والإنتاج",icon:"🍃",children:[{name:"محاصيل حقلية",icon:"🌽",children:[{name:"قمح وذرة",icon:"🌾"}]},{name:"خضر وفاكهة",icon:"🍎",children:[{name:"توريد محاصيل",icon:"📦"}]}]},
      {name:"المعدات والمستلزمات الزراعية",icon:"🚜",children:[{name:"معدات زراعية",icon:"🚜",children:[{name:"جرارات ومعدات",icon:"⚙️"}]},{name:"مستلزمات إنتاج",icon:"🌱",children:[{name:"بذور وأسمدة",icon:"🪴"}]}]}
    ],
    "الوظائف": [
      {name:"وظائف هندسية",icon:"📐",children:[{name:"مهندسون",icon:"👷",children:[{name:"مدني",icon:"🏗️"},{name:"كهرباء",icon:"⚡"},{name:"ميكانيكا",icon:"⚙️"}]},{name:"فنيون",icon:"🧰",children:[{name:"فني موقع",icon:"🦺"},{name:"فني صيانة",icon:"🔧"}]}]},
      {name:"وظائف إدارية",icon:"🗂️",children:[{name:"إدارة ومحاسبة",icon:"💼",children:[{name:"محاسب",icon:"🧾"},{name:"إداري",icon:"📋"}]}]},
      {name:"وظائف مهنية",icon:"🧑‍🔧",children:[{name:"عمالة ماهرة",icon:"🛠️",children:[{name:"نجار",icon:"🪚"},{name:"حداد",icon:"🔩"}]}]}
    ],
    "الإعلانات": [
      {name:"إعلانات الشركات",icon:"🏢",children:[{name:"إعلان خدمات",icon:"📣",children:[{name:"خدمات شركات",icon:"💼"}]},{name:"إعلان منتجات",icon:"📦",children:[{name:"منتجات ومستلزمات",icon:"🛍️"}]}]},
      {name:"العروض والطلبات",icon:"🏷️",children:[{name:"عروض",icon:"🎁",children:[{name:"عروض تجارية",icon:"🛒"}]},{name:"طلبات",icon:"📋",children:[{name:"طلبات توريد",icon:"📦"}]}]}
    ],
    "المزيد": [
      {name:"أقسام إضافية",icon:"✦",children:[{name:"أقسام جديدة",icon:"📂",children:[{name:"فرص متنوعة",icon:"🔎"}]}]}
    ]
  };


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
      if (roots.length) tree = nextTree;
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
  function navigate(parts) {
    history.pushState({scrollY:0}, "", urlFor(parts));
    render();
    window.scrollTo(0,0);
  }
  function goBack() {
    if (history.length > 1) history.back();
    else navigate(["الرئيسية"]);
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
  function card(node, path) {
    return '<button class="category" type="button" data-route="' + esc(urlFor([...path,node.name])) + '"><div class="emoji">' + esc(node.icon || "📂") + '</div><strong>' + esc(node.name) + '</strong><span>' + (node.children?.length ? "استكشف الأقسام الفرعية" : "عرض الفرص في هذا التخصص") + '</span></button>';
  }
  function render() {
    const path = readRoute();
    if (!path.length || path[0] === "الرئيسية") {
      app.innerHTML = homeMarkup;
      bindHome();
      return;
    }
    if (path[0] === "نتائج البحث") {
      const query = (path[1] || "").toLocaleLowerCase("ar");
      const results = approvedOpportunities().filter(item => [item.title,item.description,item.location,...(item.categoryPath || [])].join(" ").toLocaleLowerCase("ar").includes(query));
      app.innerHTML = '<section class="page-head"><button class="back" data-back type="button">← رجوع</button><h1>نتائج البحث</h1><p>عبارة البحث: <strong>' + esc(path[1] || "") + '</strong></p></section>' + renderOpportunityCards(results);
      bindPage(path);
      return;
    }
    const detailIndex = path.indexOf("__opportunity__");
    if (detailIndex >= 0) {
      const opportunityId = path[detailIndex + 1];
      const item = approvedOpportunities().find(entry => String(entry.id) === opportunityId);
      if (!item) {
        app.innerHTML = '<section class="page-head"><button class="back" data-back type="button">← رجوع</button><h1>الفرصة غير متاحة</h1></section><div class="empty">قد تكون الفرصة أُغلقت أو لم تعد منشورة.</div>';
      } else {
        const fields = [["الموقع",item.location],["الجهة",item.company],["نطاق العمل",item.scope],["طريقة الدفع",item.paymentTerms],["تاريخ النشر",item.publishedAt]];
        app.innerHTML = '<section class="page-head"><button class="back" data-back type="button">← رجوع</button><nav aria-label="مسار التنقل">' + (item.categoryPath || []).map((part,index) => '<button class="back" data-detail-crumb="' + index + '">' + esc(part) + '</button>').join(' / ') + '</nav><h1>' + esc(item.title) + '</h1><span class="tag">فرصة معتمدة</span></section><section class="page-head"><h2>تفاصيل الفرصة</h2><p>' + esc(item.description || "لا يوجد وصف إضافي.") + '</p><div class="opps">' + fields.map(([label,value]) => '<article class="opp"><div><strong>' + label + '</strong><p>' + money(value) + '</p></div></article>').join("") + '</div></section>';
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
      body = '<div class="section-head"><h2>' + (path.length===1 ? "الأقسام الفرعية" : "التخصصات المتاحة") + '</h2><small>اختر مستوى للمتابعة</small></div><section class="categories">' + found.nodes.map(node => card(node,path)).join("") + '</section>';
    } else {
      const results = approvedOpportunities().filter(item => pathMatches(item,path));
      body = '<div class="section-head"><h2>الفرص المعتمدة في ' + esc(heading) + '</h2><small>' + results.length + ' فرصة</small></div>' + renderOpportunityCards(results,path);
    }
    app.innerHTML = '<section class="page-head"><nav aria-label="مسار التنقل" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px">' + crumbs.join("") + '</nav><h1>' + esc(heading) + '</h1><p>تابع الاختيار مستوى بعد مستوى حتى تصل إلى الفرصة وتفاصيلها.</p></section>' + body;
    bindPage(path);
  }
  function renderOpportunityCards(items, path) {
    if (!items.length) return '<div class="empty"><div style="font-size:38px;margin-bottom:10px">🔎</div><strong>لا توجد فرص معتمدة في هذا التخصص حاليًا</strong><p>ستظهر هنا الفرص بعد مراجعتها واعتمادها من إدارة المنصة. لا يتم عرض إعلانات أو فرص غير معتمدة.</p></div>';
    return '<section class="opps">' + items.map(item => '<button class="opp" type="button" data-opportunity="' + esc(item.id) + '" style="text-align:right;width:100%;cursor:pointer"><div class="opp-icon">📌</div><div><strong>' + esc(item.title) + '</strong><p>' + esc(item.location || "الموقع غير محدد") + '</p><span class="tag">فرصة معتمدة</span></div></button>').join("") + '</section>';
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
  function bindHome() {
    app.querySelectorAll("[data-cat]").forEach(button => button.onclick = () => navigate([button.dataset.cat]));
    app.querySelectorAll("[data-home]").forEach(button => button.onclick = () => navigate(["الرئيسية"]));
    const explore = document.getElementById("exploreBtn");
    if (explore) explore.onclick = () => document.getElementById("categories")?.scrollIntoView({behavior:"smooth"});
    const search = document.getElementById("searchBtn");
    if (search) search.onclick = () => {
      const query = document.getElementById("searchInput")?.value.trim();
      if (query) navigate(["نتائج البحث",query]);
    };
  }
  window.addEventListener("popstate",() => {
    render();
    const y = history.state && Number.isFinite(history.state.scrollY) ? history.state.scrollY : 0;
    window.scrollTo(0,y);
  });
  document.getElementById("loginBtn")?.addEventListener("click",() => alert("سيتم تفعيل تسجيل الدخول بعد تجهيز نظام الحسابات الآمن."));
  document.getElementById("joinBtn")?.addEventListener("click",() => alert("سيتم تفعيل إنشاء الحساب بعد تجهيز نظام الحسابات الآمن."));
  render();
  loadPlatformData();
})();