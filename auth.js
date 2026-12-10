(() => {
  "use strict";
  const PROJECT_URL = "https://zdjkjixxgsgzcxoyepss.supabase.co";
  const PUBLISHABLE_KEY = "sb_publishable_ld_ZfDSV9zSmOwuETSRQ3A_yQo5-Nxv";
  const OWNER_EMAIL = "momowawawawa52@gmail.com";
  const SITE_URL = "https://momowawawawa52-code.github.io/al-waseet/";
  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    console.error("Supabase Auth library did not load.");
    return;
  }

  const client = window.supabase.createClient(PROJECT_URL, PUBLISHABLE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  window.KOM_AUTH = client;

  const style = document.createElement("style");
  style.textContent = `
    .kom-auth-overlay{position:fixed;inset:0;background:#21150f99;z-index:1000;display:grid;place-items:center;padding:16px}
    .kom-auth-overlay[hidden]{display:none}
    .kom-auth-card{width:min(100%,440px);background:#fffdf9;border:1px solid #eadfd1;border-radius:22px;padding:24px;box-shadow:0 24px 70px #1d100b55;color:#30251f}
    .kom-auth-card h2{margin:0 0 5px;font-size:24px;color:#684632}
    .kom-auth-sub{margin:0 0 18px;color:#786b62;font-size:13px}
    .kom-auth-tabs{display:flex;gap:8px;margin-bottom:18px}
    .kom-auth-tabs button{flex:1;border:1px solid #eadfd1;border-radius:11px;padding:10px;background:white;color:#684632;font-weight:700}
    .kom-auth-tabs button.active{background:#684632;color:white;border-color:#684632}
    .kom-auth-card label{display:block;font-weight:700;font-size:13px;margin:12px 0 5px}
    .kom-auth-card input{width:100%;padding:12px;border:1px solid #d9c9b8;border-radius:10px;background:white;color:#30251f;font:inherit}
    .kom-auth-card input:focus{outline:2px solid #c39a56;border-color:#c39a56}
    .kom-auth-actions{display:flex;gap:9px;margin-top:18px}
    .kom-auth-actions button{flex:1}
    .kom-auth-message{margin-top:14px;padding:11px;border-radius:10px;background:#f4e9dc;color:#684632;font-size:13px;white-space:pre-line}
    .kom-auth-message.error{background:#fbe8e4;color:#8a2f26}
    .kom-auth-note{font-size:12px;color:#786b62;margin-top:12px}
    .kom-account-chip{font-size:12px;color:#684632;background:#f4e9dc;border:1px solid #eadfd1;border-radius:20px;padding:7px 12px;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:inherit;font-size:12px;font-weight:800;cursor:pointer}
    .kom-account-chip:hover{background:#ead8c3}
    .kom-admin-overlay{position:fixed;inset:0;background:#21150f99;z-index:1100;display:grid;place-items:center;padding:16px}\n    .kom-admin-overlay[hidden]{display:none!important}
    .kom-admin-card{width:min(100%,620px);max-height:90vh;overflow:auto;background:#fffdf9;border:1px solid #eadfd1;border-radius:22px;padding:24px;box-shadow:0 24px 70px #1d100b55;color:#30251f}
    .kom-admin-head{display:flex;justify-content:space-between;align-items:center;gap:12px}
    .kom-admin-head h2{margin:0;color:#684632}
    .kom-admin-status{margin:16px 0;padding:13px;border-radius:12px;background:#edf6ed;color:#28623a;font-weight:700}
    .kom-admin-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
    .kom-admin-tile{padding:14px;border:1px solid #eadfd1;border-radius:13px;background:#fff}
    .kom-admin-tile strong{display:block;color:#684632}
    .kom-admin-tile span{font-size:12px;color:#786b62}
    @media(max-width:520px){.kom-admin-grid{grid-template-columns:1fr}.kom-admin-card{padding:17px}}
    @media(max-width:560px){.kom-auth-card{padding:18px}.kom-auth-actions{flex-direction:column}}
  `;
  style.textContent += `
    /* Unified royal-blue and bright-gold theme */
    .kom-auth-overlay,.kom-admin-overlay{background:rgba(8,25,57,.72);backdrop-filter:blur(8px)}
    .kom-auth-card,.kom-admin-card{background:linear-gradient(145deg,#fff 0%,#f3f7ff 100%);border:1px solid #d9e6fa;box-shadow:0 28px 80px rgba(5,24,61,.32);color:#142746}
    .kom-auth-card h2,.kom-admin-head h2,.kom-admin-tile strong{color:#102b55}
    .kom-auth-sub,.kom-auth-note,.kom-admin-tile span{color:#64748b}
    .kom-auth-tabs button{border-color:#d9e6fa;color:#1746a2;background:#fff}
    .kom-auth-tabs button.active{background:linear-gradient(135deg,#2465d5,#102b55);border-color:#1746a2;color:#fff}
    .kom-auth-card input{border-color:#cfddf1;color:#142746;background:#fff}
    .kom-auth-card input:focus{outline:3px solid #2465d52b;border-color:#3973d0}
    .kom-auth-message{background:#fff4cf;color:#745200;border:1px solid #f1dc98}
    .kom-auth-message.error{background:#fff0ee;color:#9a3028;border-color:#f3c5bf}
    .kom-account-chip{color:#1746a2;background:#edf4ff;border-color:#cbdcf6}
    .kom-account-chip:hover{background:#dceaff}
    .kom-admin-status{background:#e8f7ee;color:#17643a;border:1px solid #c8ead4}
    .kom-admin-tile{background:#fff;border-color:#dce7f7;box-shadow:0 5px 14px #102b550b}
`;
  style.textContent += `
    /* Premium owner control center: bright gold is a primary brand color */
    .kom-account-chip{position:relative;display:inline-flex;align-items:center;gap:8px;padding:10px 17px!important;max-width:220px!important;border:1px solid #f5c84b!important;border-radius:13px!important;background:linear-gradient(135deg,#ffe99a 0%,#f4b51c 48%,#d99308 100%)!important;color:#102b55!important;font-size:13px!important;font-weight:900!important;box-shadow:0 4px 0 #b77b08,0 9px 18px rgba(190,132,10,.25)!important;text-shadow:0 1px rgba(255,255,255,.55);transition:transform .2s,box-shadow .2s}
    .kom-account-chip:before{content:"♛";font-size:17px;color:#102b55}
    .kom-account-chip:hover{background:linear-gradient(135deg,#fff0b8,#ffd34d 52%,#e7a20d)!important;transform:translateY(-2px);box-shadow:0 6px 0 #b77b08,0 13px 22px rgba(190,132,10,.3)!important}
    .kom-admin-overlay{padding:14px!important;background:rgba(5,20,48,.82)!important;backdrop-filter:blur(12px)!important}
    .kom-admin-card{width:min(100%,900px)!important;max-height:94vh!important;padding:0!important;overflow:auto!important;border:1px solid #f4c64d!important;border-radius:25px!important;background:#f4f7fc!important;box-shadow:0 35px 100px rgba(0,0,0,.42)!important}
    .kom-admin-hero{min-height:220px;position:relative;overflow:hidden;padding:23px 30px 27px;background:radial-gradient(circle at 82% 30%,rgba(244,181,28,.28),transparent 23%),linear-gradient(115deg,#0c2146 0%,#1746a2 58%,#2868ce 100%);color:#fff}
    .kom-admin-hero:after{content:"";position:absolute;width:280px;height:280px;border:1px solid rgba(255,215,100,.3);border-radius:50%;left:-90px;bottom:-205px;box-shadow:0 0 0 22px rgba(255,255,255,.045),0 0 0 48px rgba(255,255,255,.035)}
    .kom-admin-brand{display:flex;align-items:center;gap:11px;font-size:17px;font-weight:900;color:#fff}
    .kom-admin-brand small{display:block;font-size:11px;font-weight:600;color:#f8d879;letter-spacing:.5px}
    .kom-admin-crown{width:42px;height:42px;display:grid;place-items:center;border-radius:13px;background:linear-gradient(145deg,#fff0b4,#f4b51c);color:#102b55;font-size:27px;box-shadow:0 4px 0 #b57b09,0 8px 16px #061a3e66}
    .kom-admin-close{position:absolute;left:24px;top:24px;width:38px;height:38px;border:1px solid #ffffff55;border-radius:12px;background:#ffffff18;color:#fff;font-size:18px;cursor:pointer}
    .kom-admin-close:hover{background:#f4b51c;color:#102b55;border-color:#f4b51c}
    .kom-admin-hero-copy{position:relative;z-index:1;margin-top:22px}
    .kom-admin-eyebrow{font-size:10px;font-weight:900;letter-spacing:2px;color:#ffd96d}
    .kom-admin-hero-copy h2{margin:4px 0 3px!important;color:#fff!important;font-size:clamp(25px,4vw,34px)!important}
    .kom-admin-hero-copy p{margin:0;color:#e5edff;font-size:14px}
    .kom-admin-orbit{position:absolute;right:72%;top:58px;font-size:92px;color:#ffd66a;opacity:.2;text-shadow:0 8px 25px #000}
    .kom-admin-body{padding:23px 28px 28px}
    .kom-admin-status{display:flex;align-items:center;gap:12px;margin:0 0 24px!important;padding:13px 16px!important;border:1px solid #c8e9d4!important;border-radius:14px!important;background:linear-gradient(100deg,#e8f8ef,#f7fffa)!important;color:#17643a!important}
    .kom-admin-status>span{width:34px;height:34px;display:grid;place-items:center;border-radius:50%;background:#1f9d61;color:#fff;font-size:18px;font-weight:900}
    .kom-admin-status strong,.kom-admin-status small{display:block}.kom-admin-status small{font-size:11px;font-weight:500;opacity:.8}
    .kom-admin-section-title{display:flex;justify-content:space-between;align-items:center;margin:0 2px 13px;color:#102b55;font-weight:900}
    .kom-admin-section-title small{color:#8795aa;font-size:11px;font-weight:600}
    .kom-admin-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
    .kom-admin-tile{min-height:105px;display:flex;align-items:center;gap:13px;padding:17px!important;border:1px solid #dce6f4!important;border-radius:17px!important;background:linear-gradient(145deg,#fff,#f8faff)!important;box-shadow:0 7px 18px rgba(16,43,85,.07)!important;position:relative;overflow:hidden}
    .kom-admin-tile:before{content:"";position:absolute;inset:0 0 0 auto;width:4px;background:linear-gradient(#f4b51c,#e6a20c)}
    .kom-admin-tile-icon{flex:0 0 49px;width:49px;height:49px;display:grid;place-items:center;border-radius:15px;background:linear-gradient(145deg,#fff0bd,#f4b51c);box-shadow:0 4px 0 #d59a12,0 7px 13px rgba(192,135,10,.18);font-size:23px}
    .kom-admin-tile strong{display:block;color:#102b55!important;font-size:14px;margin-bottom:4px}
    .kom-admin-tile span{display:block;color:#71809a!important;font-size:11px;line-height:1.6}
    .kom-admin-tile>b{margin-right:auto;align-self:flex-start;color:#d7e1ef;font-size:17px}
    .kom-admin-security{display:flex;align-items:center;gap:12px;margin-top:18px;padding:14px 16px;border:1px solid #f0d98e;border-radius:15px;background:linear-gradient(100deg,#fff8df,#fffdf5)}
    .kom-admin-security>span{font-size:27px}
    .kom-admin-security p{margin:0}.kom-admin-security strong,.kom-admin-security small{display:block}.kom-admin-security strong{color:#725000;font-size:13px}.kom-admin-security small{margin-top:3px;color:#8a7442;font-size:11px;line-height:1.6}
    @media(max-width:600px){.kom-admin-hero{padding:19px 19px 24px;min-height:205px}.kom-admin-close{left:17px;top:18px}.kom-admin-body{padding:17px 15px 20px}.kom-admin-grid{grid-template-columns:1fr;gap:10px}.kom-admin-tile{min-height:88px}.kom-admin-orbit{right:65%;font-size:70px}.kom-account-chip{padding:8px 11px!important;font-size:11px!important}}
`;

  style.textContent += `
    /* Unified owner console styling */
    .kom-admin-overlay{background:rgba(8,24,53,.78)!important;backdrop-filter:blur(10px)!important}
    .kom-admin-card{width:min(100%,940px)!important;border:1px solid #f4c64d!important;border-radius:26px!important;background:#f4f7fd!important;box-shadow:0 30px 90px rgba(5,20,48,.38)!important}
    .kom-admin-hero{min-height:225px!important;padding:26px 32px 30px!important;background:radial-gradient(circle at 78% 25%,rgba(244,181,28,.3),transparent 25%),linear-gradient(118deg,#102b55,#1746a2 62%,#2d6bd0)!important}
    .kom-admin-hero:after{border-color:rgba(255,221,125,.32)!important}
    .kom-admin-brand{font-size:18px!important}.kom-admin-crown{background:linear-gradient(145deg,#fff2bd,#f4b51c)!important;box-shadow:0 4px 0 #b77b08,0 9px 16px #061a3e55!important}
    .kom-admin-eyebrow{color:#ffe08a!important;letter-spacing:2.2px!important}
    .kom-admin-hero-copy h2{font-size:clamp(27px,4vw,36px)!important}
    .kom-admin-body{padding:25px 30px 30px!important}
    .kom-admin-section-title{font-size:16px!important;color:#102b55!important}
    .kom-admin-grid{gap:15px!important}
    .kom-admin-tile{min-height:112px!important;border:1px solid #dce5f3!important;border-radius:18px!important;background:linear-gradient(145deg,#fff,#f7faff)!important;box-shadow:0 8px 19px rgba(16,43,85,.07)!important}
    .kom-admin-tile:before{width:5px!important;background:linear-gradient(#f4b51c,#d99308)!important}
    .kom-admin-tile-icon{width:53px!important;height:53px!important;flex-basis:53px!important;border-radius:16px!important;background:linear-gradient(145deg,#fff1b8,#f4b51c)!important;box-shadow:0 4px 0 #d39a13,0 8px 14px rgba(190,132,10,.18)!important}
    .kom-admin-tile strong{font-size:15px!important}.kom-admin-tile span{font-size:12px!important}
    .kom-admin-security{border:1px solid #efd98f!important;border-radius:16px!important;background:linear-gradient(100deg,#fff5d2,#fffdf5)!important;padding:16px 18px!important}
    .kom-account-chip{border-radius:14px!important}
    @media(max-width:600px){.kom-admin-hero{padding:20px 19px 25px!important}.kom-admin-body{padding:18px 15px 21px!important}.kom-admin-grid{grid-template-columns:1fr!important}.kom-admin-tile{min-height:92px!important}}
  `;
  document.head.appendChild(style);

  const overlay = document.createElement("div");
  overlay.className = "kom-auth-overlay";
  overlay.id = "komAuthOverlay";
  overlay.hidden = true;
  overlay.innerHTML = `
    <section class="kom-auth-card" role="dialog" aria-modal="true" aria-labelledby="komAuthTitle">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
        <h2 id="komAuthTitle">حساب منصة كوم</h2>
        <button type="button" class="btn" id="komAuthClose" aria-label="إغلاق">✕</button>
      </div>
      <p class="kom-auth-sub">تسجيل آمن مرتبط بقاعدة بيانات المنصة.</p>
      <div class="kom-auth-tabs">
        <button type="button" id="komLoginTab" class="active">تسجيل الدخول</button>
        <button type="button" id="komSignupTab">إنشاء حساب المالك</button>
      </div>
      <form id="komAuthForm">
        <div id="komDisplayNameWrap" hidden>
          <label for="komDisplayName">الاسم الظاهر</label>
          <input id="komDisplayName" maxlength="80" autocomplete="name" placeholder="الاسم الذي سيظهر في حسابك">
        </div>
        <label for="komEmail">البريد الإلكتروني</label>
        <input id="komEmail" type="email" required autocomplete="email" inputmode="email" placeholder="name@example.com">
        <label for="komPassword">كلمة المرور</label>
        <input id="komPassword" type="password" required minlength="10" autocomplete="current-password" placeholder="10 أحرف على الأقل">
        <div class="kom-auth-actions">
          <button class="btn primary" id="komAuthSubmit" type="submit">دخول</button>
          <button class="btn" id="komAuthCancel" type="button">إلغاء</button>
        </div>
      </form>
      <div id="komAuthMessage" class="kom-auth-message" hidden role="status" aria-live="polite"></div>
      <p class="kom-auth-note" id="komAuthNote">تأكد من استخدام بريدك الإلكتروني الصحيح. لا تشارك كلمة المرور أو رموز التأكيد مع أي شخص.</p>
    </section>`;
  document.body.appendChild(overlay);

  let mode = "login";
  const $ = id => document.getElementById(id);
  const showMessage = (message, error = false) => {
    $("komAuthMessage").hidden = false;
    $("komAuthMessage").textContent = message;
    $("komAuthMessage").classList.toggle("error", error);
  };
  const clearMessage = () => {
    $("komAuthMessage").hidden = true;
    $("komAuthMessage").textContent = "";
    $("komAuthMessage").classList.remove("error");
  };
  function setMode(nextMode) {
    mode = nextMode;
    clearMessage();
    $("komLoginTab").classList.toggle("active", mode === "login");
    $("komSignupTab").classList.toggle("active", mode === "signup");
    $("komDisplayNameWrap").hidden = mode !== "signup";
    $("komAuthSubmit").textContent = mode === "login" ? "دخول" : "إنشاء حساب المالك";
    $("komPassword").setAttribute("autocomplete", mode === "login" ? "current-password" : "new-password");
    $("komAuthNote").textContent = mode === "signup"
      ? "التسجيل متاح حاليًا لبريد مالك المنصة فقط. التسجيل العام سيظل مغلقًا حتى اكتمال اختبارات الأمان."
      : "لا تشارك كلمة المرور أو رموز التأكيد مع أي شخص.";
  }
  function open(modeToOpen) {
    setMode(modeToOpen);
    overlay.hidden = false;
    $("komEmail").focus();
  }
  function close() { overlay.hidden = true; }
  $("loginBtn")?.addEventListener("click", () => open("login"));
  $("joinBtn")?.addEventListener("click", () => open("signup"));
  $("komLoginTab").addEventListener("click", () => setMode("login"));
  $("komSignupTab").addEventListener("click", () => setMode("signup"));
  $("komAuthClose").addEventListener("click", close);
  $("komAuthCancel").addEventListener("click", close);
  overlay.addEventListener("click", event => { if (event.target === overlay) close(); });

  const adminOverlay = document.createElement("div");
  adminOverlay.className = "kom-admin-overlay";
  adminOverlay.hidden = true;
  adminOverlay.innerHTML = `
    <section class="kom-admin-card" role="dialog" aria-modal="true" aria-labelledby="komAdminTitle">
      <header class="kom-admin-hero">
        <div class="kom-admin-brand"><span class="kom-admin-crown">♛</span><span>منصة كوم <small>إدارة المنصة</small></span></div>
        <button type="button" class="kom-admin-close" id="komAdminClose" aria-label="إغلاق لوحة المالك">✕</button>
        <div class="kom-admin-hero-copy"><span class="kom-admin-eyebrow">OWNER CONTROL CENTER</span><h2 id="komAdminTitle">لوحة تحكم المالك</h2><p id="komAdminWelcome">مرحبًا بك في إدارة منصة كوم.</p></div>
        <div class="kom-admin-orbit" aria-hidden="true">✦</div>
      </header>
      <div class="kom-admin-body">
        <div class="kom-admin-status" id="komAdminStatus"><span>✓</span><div><strong>تم التحقق من صلاحية المدير</strong><small>جلسة إدارة موثّقة وآمنة</small></div></div>
        <div class="kom-admin-section-title"><span>مركز الإدارة</span><small>إدارة ومتابعة المنصة</small></div>
        <div class="kom-admin-grid">
          <article class="kom-admin-tile"><div class="kom-admin-tile-icon">📋</div><div><strong>مراجعة الفرص والإعلانات</strong><span>مراجعة المحتوى واعتماده قبل النشر</span></div><b>01</b></article>
          <article class="kom-admin-tile"><div class="kom-admin-tile-icon">👥</div><div><strong>إدارة الأعضاء</strong><span>متابعة الحسابات وطلبات الانضمام</span></div><b>02</b></article>
          <article class="kom-admin-tile"><div class="kom-admin-tile-icon">⚙️</div><div><strong>إعدادات المنصة</strong><span>إعدادات التشغيل والتحكم</span></div><b>03</b></article>
          <article class="kom-admin-tile"><div class="kom-admin-tile-icon">💳</div><div><strong>المدفوعات والتقارير</strong><span>تجهيز الإدارة المالية والتقارير</span></div><b>04</b></article>
        </div>
        <div class="kom-admin-security"><span>🛡️</span><p><strong>أنت المتحكم الرئيسي في المنصة</strong><small>لن يتم نشر أي فرصة أو إعلان قبل مراجعتك وموافقتك. أدوات الإدارة الفعلية ما زالت قيد الربط.</small></p></div>
      </div>
    </section>`;
  document.body.appendChild(adminOverlay);
  adminOverlay.querySelector("#komAdminClose").addEventListener("click", () => { adminOverlay.hidden = true; });
  adminOverlay.addEventListener("click", event => { if (event.target === adminOverlay) adminOverlay.hidden = true; });

  async function openOwnerDashboard() {
    const { data: sessionData } = await client.auth.getSession();
    const user = sessionData.session?.user;
    if (!user) { open("login"); showMessage("سجّل الدخول بحساب المالك أولًا.", true); return; }
    const { data: profile, error } = await client.from("profiles")
      .select("role,display_name").eq("id", user.id).maybeSingle();
    if (error || profile?.role !== "admin") {
      adminOverlay.hidden = true;
      alert("تعذر التحقق من صلاحية المالك. لم يتم فتح لوحة الإدارة.");
      return;
    }
    adminOverlay.querySelector("#komAdminWelcome").textContent =
      "مرحبًا " + (profile.display_name || "بمالك المنصة") + " — أنت داخل لوحة إدارة منصة كوم.";
    adminOverlay.hidden = false;
  }

  async function refreshAccount(user) {
    document.querySelector(".kom-account-chip")?.remove();
    if (!user) return;
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "kom-account-chip";
    chip.textContent = "حساب متصل";
    chip.addEventListener("click", openOwnerDashboard);
    document.querySelector(".top-actions")?.prepend(chip);
    try {
      const { data: profile, error } = await client.from("profiles")
        .select("role,display_name").eq("id", user.id).maybeSingle();
      if (error) throw error;
      const isAdmin = profile?.role === "admin";
      chip.textContent = isAdmin ? "لوحة المالك" : "حساب عضو";
      if ($("loginBtn")) $("loginBtn").hidden = isAdmin;
      if ($("joinBtn")) $("joinBtn").hidden = isAdmin;
      if ($("komSignupTab")) $("komSignupTab").hidden = isAdmin;
      chip.title = profile?.display_name || user.email || "";
      if (profile?.role === "admin") {
        chip.setAttribute("aria-label", "تم التحقق من صلاحية مدير المنصة");
      }
    } catch (error) {
      console.warn("تعذر تحميل ملف الحساب.", error);
      chip.textContent = "حساب متصل";
    }
  }

  $("komAuthForm").addEventListener("submit", async event => {
    event.preventDefault();
    clearMessage();
    const email = $("komEmail").value.trim().toLowerCase();
    const password = $("komPassword").value;
    const submit = $("komAuthSubmit");
    submit.disabled = true;
    submit.textContent = "جارٍ التنفيذ...";
    try {
      if (mode === "signup") {
        if (email !== OWNER_EMAIL) {
          throw new Error("إنشاء الحساب متاح حاليًا لبريد مالك المنصة فقط. التسجيل العام مغلق مؤقتًا.");
        }
        if (password.length < 10) throw new Error("استخدم كلمة مرور لا تقل عن 10 أحرف.");
        const displayName = $("komDisplayName").value.trim();
        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: displayName },
            emailRedirectTo: SITE_URL
          }
        });
        if (error) throw error;
        if (data.session) {
          await refreshAccount(data.user);
          showMessage("تم إنشاء الحساب وتسجيل الدخول. صلاحية المدير لا تُمنح إلا بعد التحقق الإداري.");
        } else {
          showMessage("تم إرسال طلب إنشاء الحساب. افتح بريدك الإلكتروني واضغط رابط التأكيد، ثم ارجع إلى الموقع وسجّل الدخول. إذا لم تصلك الرسالة، راجع البريد غير الهام.");
        }
      } else {
        const { data, error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await refreshAccount(data.user);
        showMessage("تم تسجيل الدخول بنجاح.");
        setTimeout(close, 1100);
      }
    } catch (error) {
      console.error("KOM Auth:", error);
      const message = error?.message || "تعذر إكمال العملية. حاول مرة أخرى.";
      if (/redirect|url/i.test(message)) {
        showMessage(message + "\nيجب إضافة رابط الموقع إلى Authentication > URL Configuration > Redirect URLs في إعدادات Supabase.", true);
      } else {
        showMessage(message, true);
      }
    } finally {
      submit.disabled = false;
      submit.textContent = mode === "login" ? "دخول" : "إنشاء حساب المالك";
    }
  });

  client.auth.getSession().then(({data}) => refreshAccount(data.session?.user || null));
  client.auth.onAuthStateChange((_event, session) => refreshAccount(session?.user || null));
})();