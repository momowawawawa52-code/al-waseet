(() => {
  "use strict";
  const app = document.getElementById("app");
  if (!app) return;
  const homeMarkup = app.innerHTML;
  const categories = {
    "المقاولات": [
      ["أعمال الخرسانة","🧱"],["التشطيبات","🪜"],["الكهرباء","⚡"],["السباكة","🚰"],
      ["المحارة","🛠️"],["الدهانات","🖌️"],["الألوميتال","🪟"],["الهدم والإزالة","♻️"],
      ["التوريدات","📦"],["معدات المقاولات","🚜"]
    ],
    "العقارات": [["بيع عقارات","🏠"],["إيجار عقارات","🔑"],["أراضٍ","🗺️"],["وحدات تجارية","🏬"]],
    "التجارة": [["منتجات","🛍️"],["موردون","📦"],["فرص تجارية","🤝"]],
    "الخدمات": [["خدمات فنية","🧰"],["خدمات منزلية","🧹"],["خدمات أعمال","💼"]],
    "التنمية الزراعية": [["أراضٍ زراعية","🌾"],["محاصيل","🍃"],["معدات زراعية","🚜"]],
    "الوظائف": [["وظائف إدارية","🗂️"],["وظائف فنية","🔧"],["وظائف مهنية","🧑‍🔧"]],
    "الإعلانات": [["إعلانات عامة","📢"],["عروض وخدمات","🏷️"]]
  };
  const esc = value => String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const current = () => {
    const raw = decodeURIComponent(location.hash.slice(1) || "الرئيسية");
    const [category, subcategory, item] = raw.split("|");
    return {category, subcategory, item};
  };
  const urlFor = (parts) => "#" + encodeURIComponent(parts.filter(Boolean).join("|"));
  function navigate(parts) {
    const previous = current();
    history.replaceState({...history.state, scrollY: window.scrollY}, "", location.href);
    history.pushState({from: previous}, "", urlFor(parts));
    render();
    window.scrollTo(0, 0);
  }
  function back() {
    if (history.state && history.state.from) history.back();
    else navigate(["الرئيسية"]);
  }
  function render() {
    const {category, subcategory, item} = current();
    if (!category || category === "الرئيسية") {
      app.innerHTML = homeMarkup;
      bindHome();
      document.querySelectorAll(".navitem").forEach(b => b.classList.toggle("active", !!b.hasAttribute("data-home")));
      return;
    }
    const known = categories[category] || [];
    const crumbs = [
      '<button class="back" type="button" data-back>← رجوع</button>',
      '<button class="back" type="button" data-home-link>الرئيسية</button>',
      '<span aria-hidden="true"> / </span><strong>' + esc(category) + '</strong>'
    ];
    if (subcategory) crumbs.push('<span aria-hidden="true"> / </span><strong>' + esc(subcategory) + '</strong>');
    if (item) crumbs.push('<span aria-hidden="true"> / </span><strong>' + esc(item) + '</strong>');
    let body = "";
    if (!subcategory) {
      body = '<section class="categories">' + known.map(([name,icon]) =>
        '<button class="category" type="button" data-sub="' + esc(name) + '"><div class="emoji">' + icon + '</div><strong>' + esc(name) + '</strong><span>فتح صفحة التخصص</span></button>'
      ).join("") + '</section><div class="section-head"><h2>أحدث المحتوى المعتمد</h2></div><div class="empty">ستظهر هنا الفرص والمحتويات بعد مراجعتها واعتمادها من إدارة المنصة.</div>';
    } else if (!item) {
      body = '<div class="empty"><div style="font-size:38px;margin-bottom:10px">📂</div><strong>صفحة ' + esc(subcategory) + '</strong><p>هذه صفحة مستقلة للتخصص. ستظهر فيها الفرص والتفاصيل بعد ربط قاعدة البيانات ونظام المراجعة.</p><button class="btn primary" type="button" data-open-list>عرض الفرص المعتمدة</button></div>';
    } else {
      body = '<div class="empty"><div style="font-size:38px;margin-bottom:10px">📄</div><strong>' + esc(item) + '</strong><p>صفحة التفاصيل المستقلة. لن يُعرض أي محتوى قبل التحقق منه واعتماده.</p></div>';
    }
    app.innerHTML = '<section class="page-head"><nav aria-label="مسار التنقل" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px">' + crumbs.join("") + '</nav><h1>' + esc(item || subcategory || category) + '</h1><p>تنقل واضح بين صفحات منصة كوم، مع إمكانية الرجوع إلى الخطوة السابقة.</p></section>' + body;
    app.querySelector("[data-back]").onclick = back;
    app.querySelector("[data-home-link]").onclick = () => navigate(["الرئيسية"]);
    app.querySelectorAll("[data-sub]").forEach(button => button.onclick = () => navigate([category, button.dataset.sub]));
    const openList = app.querySelector("[data-open-list]");
    if (openList) openList.onclick = () => navigate([category, subcategory, "الفرص المعتمدة"]);
    document.querySelectorAll(".navitem").forEach(b => b.classList.toggle("active", b.dataset.cat === category));
  }
  function bindHome() {
    app.querySelectorAll("[data-cat]").forEach(b => b.onclick = () => navigate([b.dataset.cat]));
    app.querySelectorAll("[data-home]").forEach(b => b.onclick = () => navigate(["الرئيسية"]));
    const explore = document.getElementById("exploreBtn");
    if (explore) explore.onclick = () => document.getElementById("categories")?.scrollIntoView({behavior:"smooth"});
    const search = document.getElementById("searchBtn");
    if (search) search.onclick = () => {
      const q = document.getElementById("searchInput")?.value.trim();
      if (q) navigate(["نتائج البحث", q]);
    };
  }
  window.addEventListener("popstate", () => {
    render();
    const y = history.state && Number.isFinite(history.state.scrollY) ? history.state.scrollY : 0;
    window.scrollTo(0, y);
  });
  document.getElementById("loginBtn")?.addEventListener("click", () => alert("سيتم تفعيل تسجيل الدخول بعد تجهيز نظام الحسابات الآمن."));
  document.getElementById("joinBtn")?.addEventListener("click", () => alert("سيتم تفعيل إنشاء الحساب بعد تجهيز نظام الحسابات الآمن."));
  render();
})();