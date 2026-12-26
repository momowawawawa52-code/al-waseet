(() => {
  "use strict";
  const PROJECT_URL = "https://zdjkjixxgsgzcxoyepss.supabase.co";
  const PUBLISHABLE_KEY = "sb_publishable_ld_ZfDSV9zSmOwuETSRQ3A_yQo5-Nxv";
  const SITE_URL = new URL("./", window.location.href).toString();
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
    .kom-admin-overlay{position:fixed;inset:0;background:#21150f99;z-index:1100;display:grid;place-items:center;padding:16px}
    .kom-admin-overlay[hidden]{display:none!important}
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
    /* Platform-approved royal red, vanilla and royal brown identity */
    .kom-auth-overlay,.kom-admin-overlay{background:rgba(55,20,17,.72);backdrop-filter:blur(8px)}
    .kom-auth-card,.kom-admin-card{background:linear-gradient(145deg,#fffdf9 0%,#f8eee3 100%);border:1px solid #ead7c4;box-shadow:0 28px 80px rgba(55,20,17,.28);color:#39271f}
    .kom-auth-card h2,.kom-admin-head h2,.kom-admin-tile strong{color:#78372f}
    .kom-auth-sub,.kom-auth-note,.kom-admin-tile span{color:#786b62}
    .kom-auth-tabs button{border-color:#ead7c4;color:#78372f;background:#fffdf9}
    .kom-auth-tabs button.active{background:linear-gradient(135deg,#a52e32,#78252b);border-color:#92272d;color:#fff}
    .kom-auth-card input{border-color:#dfcbb8;color:#39271f;background:#fff}
    .kom-auth-card input:focus{outline:3px solid #a52e322b;border-color:#a52e32}
    .kom-auth-message{background:#fff3dc;color:#684632;border:1px solid #ead7c4}
    .kom-auth-message.error{background:#fff0ee;color:#9a3028;border-color:#f3c5bf}
    .kom-account-chip{color:#78372f;background:#fff2e8;border-color:#dfc2a8}
    .kom-account-chip:hover{background:#f5e2d2}
    .kom-admin-status{background:#eaf5ed;color:#28623a;border:1px solid #c8ead4}
    .kom-admin-tile{background:#fffdf9;border-color:#ead7c4;box-shadow:0 5px 14px rgba(85,48,35,.07)}
    /* Owner controls follow the approved warm brand palette */
    .kom-account-chip{position:relative;display:inline-flex;align-items:center;gap:8px;padding:10px 17px!important;max-width:220px!important;border:1px solid #d9a69a!important;border-radius:13px!important;background:linear-gradient(135deg,#fff7ec 0%,#f0d9c6 48%,#d9b39a 100%)!important;color:#78372f!important;font-size:13px!important;font-weight:900!important;box-shadow:0 4px 0 #a97b68,0 9px 18px rgba(120,55,47,.16)!important;transition:transform .2s,box-shadow .2s}
    .kom-account-chip:before{content:"♛";font-size:17px;color:#78372f}
    .kom-account-chip:hover{background:linear-gradient(135deg,#fffaf2,#f3e0cf 52%,#dfbda5)!important;transform:translateY(-2px);box-shadow:0 6px 0 #a97b68,0 13px 22px rgba(120,55,47,.2)!important}
    .kom-admin-overlay{padding:14px!important;background:rgba(55,20,17,.76)!important;backdrop-filter:blur(12px)!important}
    .kom-admin-card{width:min(100%,900px)!important;max-height:94vh!important;padding:0!important;overflow:auto!important;border:1px solid #dfbca7!important;border-radius:25px!important;background:#fffdf9!important;box-shadow:0 28px 80px rgba(55,20,17,.28)!important}
    .kom-admin-hero{min-height:220px;position:relative;overflow:hidden;padding:23px 30px 27px;background:radial-gradient(circle at 82% 30%,rgba(255,220,190,.28),transparent 23%),linear-gradient(115deg,#78252b 0%,#a52e32 58%,#c34a43 100%);color:#fff}
    .kom-admin-hero:after{content:"";position:absolute;width:280px;height:280px;border:1px solid rgba(255,215,100,.3);border-radius:50%;left:-90px;bottom:-205px;box-shadow:0 0 0 22px rgba(255,255,255,.045),0 0 0 48px rgba(255,255,255,.035)}
    .kom-admin-brand{display:flex;align-items:center;gap:11px;font-size:17px;font-weight:900;color:#fff}
    .kom-admin-brand small{display:block;font-size:11px;font-weight:600;color:#ffe2c8;letter-spacing:.5px}
    .kom-admin-crown{width:42px;height:42px;display:grid;place-items:center;border-radius:13px;background:linear-gradient(145deg,#fff4e4,#e8c4a8);color:#78372f;font-size:27px;box-shadow:0 4px 0 #b57b09,0 8px 16px #71302a66}
    .kom-admin-close{position:absolute;left:24px;top:24px;width:38px;height:38px;border:1px solid #ffffff55;border-radius:12px;background:#ffffff18;color:#fff;font-size:18px;cursor:pointer}
    .kom-admin-close:hover{background:#f4b51c;color:#78372f;border-color:#f4b51c}
    .kom-admin-hero-copy{position:relative;z-index:1;margin-top:22px}
    .kom-admin-eyebrow{font-size:10px;font-weight:900;letter-spacing:2px;color:#ffd96d}
    .kom-admin-hero-copy h2{margin:4px 0 3px!important;color:#fff!important;font-size:clamp(25px,4vw,34px)!important}
    .kom-admin-hero-copy p{margin:0;color:#e5edff;font-size:14px}
    .kom-admin-orbit{position:absolute;right:72%;top:58px;font-size:92px;color:#ffd66a;opacity:.2;text-shadow:0 8px 25px #000}
    .kom-admin-body{padding:23px 28px 28px}
    .kom-admin-status{display:flex;align-items:center;gap:12px;margin:0 0 24px!important;padding:13px 16px!important;border:1px solid #c8e9d4!important;border-radius:14px!important;background:linear-gradient(100deg,#e8f8ef,#f7fffa)!important;color:#17643a!important}
    .kom-admin-status>span{width:34px;height:34px;display:grid;place-items:center;border-radius:50%;background:#1f9d61;color:#fff;font-size:18px;font-weight:900}
    .kom-admin-status strong,.kom-admin-status small{display:block}.kom-admin-status small{font-size:11px;font-weight:500;opacity:.8}
    .kom-admin-section-title{display:flex;justify-content:space-between;align-items:center;margin:0 2px 13px;color:#78372f;font-weight:900}
    .kom-admin-section-title small{color:#8795aa;font-size:11px;font-weight:600}
    .kom-admin-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
    .kom-admin-tile{min-height:105px;display:flex;align-items:center;gap:13px;padding:17px!important;border:1px solid #dce6f4!important;border-radius:17px!important;background:linear-gradient(145deg,#fff,#f8faff)!important;box-shadow:0 7px 18px rgba(85,48,35,.07)!important;position:relative;overflow:hidden}
    .kom-admin-tile:before{content:"";position:absolute;inset:0 0 0 auto;width:4px;background:linear-gradient(#f4b51c,#e6a20c)}
    .kom-admin-tile-icon{flex:0 0 49px;width:49px;height:49px;display:grid;place-items:center;border-radius:15px;background:linear-gradient(145deg,#fff0bd,#f4b51c);box-shadow:0 4px 0 #d59a12,0 7px 13px rgba(192,135,10,.18);font-size:23px}
    .kom-admin-tile strong{display:block;color:#78372f!important;font-size:14px;margin-bottom:4px}
    .kom-admin-tile span{display:block;color:#71809a!important;font-size:11px;line-height:1.6}
    .kom-admin-tile>b{margin-right:auto;align-self:flex-start;color:#d7e1ef;font-size:17px}
    .kom-admin-security{display:flex;align-items:center;gap:12px;margin-top:18px;padding:14px 16px;border:1px solid #f0d98e;border-radius:15px;background:linear-gradient(100deg,#fff8df,#fffdf5)}
    .kom-admin-security>span{font-size:27px}
    .kom-admin-security p{margin:0}.kom-admin-security strong,.kom-admin-security small{display:block}.kom-admin-security strong{color:#725000;font-size:13px}.kom-admin-security small{margin-top:3px;color:#8a7442;font-size:11px;line-height:1.6}
    @media(max-width:600px){.kom-admin-hero{padding:19px 19px 24px;min-height:205px}.kom-admin-close{left:17px;top:18px}.kom-admin-body{padding:17px 15px 20px}.kom-admin-grid{grid-template-columns:1fr;gap:10px}.kom-admin-tile{min-height:88px}.kom-admin-orbit{right:65%;font-size:70px}.kom-account-chip{padding:8px 11px!important;font-size:11px!important}}
`;

  style.textContent += `
    /* Unified owner console styling */
    .kom-admin-overlay{background:rgba(55,20,17,.76)!important;backdrop-filter:blur(10px)!important}
    .kom-admin-card{width:min(100%,940px)!important;border:1px solid #ead7c4!important;border-radius:26px!important;background:#fffdf9!important;box-shadow:0 28px 80px rgba(55,20,17,.28)!important}
    .kom-admin-hero{min-height:225px!important;padding:26px 32px 30px!important;background:radial-gradient(circle at 78% 25%,rgba(255,220,190,.28),transparent 25%),linear-gradient(118deg,#78252b,#a52e32 62%,#c34a43)!important}
    .kom-admin-hero:after{border-color:rgba(255,221,125,.32)!important}
    .kom-admin-brand{font-size:18px!important}.kom-admin-crown{background:linear-gradient(145deg,#fff2bd,#f4b51c)!important;box-shadow:0 4px 0 #a97b68,0 9px 16px rgba(55,20,17,.18)!important}
    .kom-admin-eyebrow{color:#ffe08a!important;letter-spacing:2.2px!important}
    .kom-admin-hero-copy h2{font-size:clamp(27px,4vw,36px)!important}
    .kom-admin-body{padding:25px 30px 30px!important}
    .kom-admin-section-title{font-size:16px!important;color:#78372f!important}
    .kom-admin-grid{gap:15px!important}
    .kom-admin-tile{min-height:112px!important;border:1px solid #ead7c4!important;border-radius:18px!important;background:linear-gradient(145deg,#fffdf9,#f8eee3)!important;box-shadow:0 8px 19px rgba(85,48,35,.07)!important}
    button.kom-admin-tile{width:100%;font:inherit;text-align:right;color:inherit;cursor:pointer;appearance:none;-webkit-appearance:none;transition:transform .18s,box-shadow .18s,border-color .18s}
    button.kom-admin-tile:hover{transform:translateY(-2px);border-color:#c98e79!important;box-shadow:0 12px 24px rgba(85,48,35,.13)!important}
    button.kom-admin-tile:focus-visible{outline:3px solid #c34a43;outline-offset:3px}

    .kom-admin-tile:before{width:5px!important;background:linear-gradient(#c34a43,#a52e32)!important}
    .kom-admin-tile-icon{width:53px!important;height:53px!important;flex-basis:53px!important;border-radius:16px!important;background:linear-gradient(145deg,#fff4e7,#e8c4a8)!important;box-shadow:0 4px 0 #b57b68,0 8px 14px rgba(120,55,47,.15)!important}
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
        <button type="button" id="komSignupTab">إنشاء حساب</button>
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
    $("komAuthSubmit").textContent = mode === "login" ? "دخول" : "إنشاء حساب";
    $("komPassword").setAttribute("autocomplete", mode === "login" ? "current-password" : "new-password");
    $("komAuthNote").textContent = mode === "signup"
      ? "حسابك يبدأ بعضوية عادية. لا تُنشر أي فرصة للعامة إلا بعد مراجعة المالك واعتمادها."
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
          <button type="button" class="kom-admin-tile" data-admin-action="moderation"><div class="kom-admin-tile-icon">📋</div><div><strong>مراجعة الفرص والإعلانات</strong><span>الانتقال إلى قائمة المراجعة واعتماد المحتوى</span></div><b>01</b></button>
          <button type="button" class="kom-admin-tile" data-admin-action="staff"><div class="kom-admin-tile-icon">👥</div><div><strong>إدارة الأعضاء</strong><span>الانتقال إلى فريق العمل والصلاحيات</span></div><b>02</b></button>
          <button type="button" class="kom-admin-tile" data-admin-action="settings"><div class="kom-admin-tile-icon">⚙️</div><div><strong>إعدادات المنصة</strong><span>غير مفعّلة بعد — لا توجد إعدادات تشغيل موصولة</span></div><b>03</b></button>
          <button type="button" class="kom-admin-tile" data-admin-action="reports"><div class="kom-admin-tile-icon">💳</div><div><strong>المدفوعات والتقارير</strong><span>غير مفعّلة بعد — لا توجد منظومة مالية موصولة</span></div><b>04</b></button>
        </div>
        <section class="kom-admin-moderation" aria-labelledby="komPendingTitle">
          <div class="kom-admin-section-title"><span id="komPendingTitle">الإعلانات قيد المراجعة</span><small>المعروض والمطلوب معًا</small></div>
          <p class="kom-pending-status" id="komPendingStatus" role="status">جارٍ تحميل قائمة المراجعة...</p>
          <div class="kom-pending-list" id="komPendingList"></div>
        </section>
        <section class="kom-admin-staff" aria-labelledby="komStaffTitle">
          <div class="kom-admin-section-title"><span id="komStaffTitle">فريق العمل والصلاحيات</span><small>المالك يتحكم في كل صلاحية</small></div>
          <p class="kom-staff-status" id="komStaffStatus" role="status">جارٍ تحميل حسابات فريق العمل...</p>
          <div class="kom-staff-list" id="komStaffList"></div>
        </section>
        <div class="kom-admin-security"><span>🛡️</span><p><strong>أنت المتحكم الرئيسي في المنصة</strong><small>لن يتم نشر أي فرصة أو إعلان قبل مراجعتك وموافقتك. جميع قرارات النشر تسجل في سجل المراجعة.</small></p></div>
      </div>
    </section>`;
  document.body.appendChild(adminOverlay);

  const staffReviewOverlay = document.createElement("div");
  staffReviewOverlay.className = "kom-admin-overlay";
  staffReviewOverlay.hidden = true;
  staffReviewOverlay.innerHTML = `
    <section class="kom-admin-card kom-staff-review-card" role="dialog" aria-modal="true" aria-labelledby="komStaffReviewTitle">
      <header class="kom-admin-hero">
        <div class="kom-admin-brand"><span class="kom-admin-crown">✓</span><span>منصة كوم <small>مراجعة المحتوى</small></span></div>
        <button type="button" class="kom-admin-close" id="komStaffReviewClose" aria-label="إغلاق قائمة المراجعة">✕</button>
        <div class="kom-admin-hero-copy"><span class="kom-admin-eyebrow">READ-ONLY CONTENT TRIAGE</span><h2 id="komStaffReviewTitle">قائمة مراجعة المحتوى</h2><p>عرض محدود للفرص المنتظرة — دون اعتماد أو رفض أو نشر.</p></div>
      </header>
      <div class="kom-admin-body">
        <p class="kom-pending-status" id="komStaffReviewStatus" role="status">جارٍ التحقق من صلاحية مراجعة المحتوى...</p>
        <div id="komStaffReviewList" class="kom-pending-list"></div>
        <div class="kom-admin-security"><span>🛡️</span><p><strong>صلاحية قراءة وفرز فقط</strong><small>لا تظهر بيانات التواصل الخاصة أو العنوان التفصيلي أو هوية صاحب الفرصة. قرار الاعتماد والنشر للمالك وحده.</small></p></div>
      </div>
    </section>`;
  document.body.appendChild(staffReviewOverlay);
  staffReviewOverlay.querySelector("#komStaffReviewClose").addEventListener("click", () => { staffReviewOverlay.hidden = true; });
  staffReviewOverlay.addEventListener("click", event => { if (event.target === staffReviewOverlay) staffReviewOverlay.hidden = true; });

  const moderationStyle = document.createElement("style");
  moderationStyle.textContent = `
    .kom-admin-moderation{margin-top:24px;padding:18px;border:1px solid #ead7c4;border-radius:18px;background:#fffaf2}
    .kom-pending-status{padding:10px 12px;border:1px solid #ead7c4;border-radius:10px;background:#fff3e5;color:#6d4a36;font-size:13px;line-height:1.7}
    .kom-pending-card{margin:12px 0;padding:15px;border:1px solid #ead7c4;border-radius:14px;background:#fffdf9}
    .kom-pending-card h3{margin:0 0 7px;color:#78372f;font-size:16px}
    .kom-pending-meta{display:flex;flex-wrap:wrap;gap:7px;margin:8px 0;color:#786b62;font-size:12px}
    .kom-pending-chip{padding:4px 9px;border-radius:99px;background:#f7eee4;color:#78372f}
    .kom-pending-description{white-space:pre-wrap;overflow-wrap:anywhere;color:#51443b;font-size:13px;line-height:1.8}
    .kom-pending-contact{margin:10px 0;padding:10px;border-radius:10px;background:#fff7e5;color:#6b4a14;font-size:12px;line-height:1.8}
    .kom-pending-specialty{margin:10px 0;padding:12px;border:1px solid #eadfd1;border-radius:11px;background:#fffaf2;color:#684632;font-size:12px;line-height:1.8}
    .kom-pending-specialty dl{display:grid;grid-template-columns:minmax(90px, .35fr) 1fr;gap:5px 12px;margin:8px 0 0}
    .kom-pending-specialty dt{font-weight:800;color:#684632}
    .kom-pending-specialty dd{margin:0;color:#51443b;overflow-wrap:anywhere}
    .kom-pending-reason{width:100%;min-height:65px;margin:8px 0;padding:9px;border:1px solid #e5cdb8;border-radius:9px;background:#fffdf9;color:#39271f;font:inherit;resize:vertical}
    .kom-pending-actions{display:flex;flex-wrap:wrap;gap:8px}
    .kom-pending-actions button{border:0;border-radius:9px;padding:10px 15px;font:inherit;font-weight:800;cursor:pointer}
    .kom-pending-approve{background:#176b43;color:#fff}
    .kom-pending-reject{background:#a52b2b;color:#fff}
    .kom-pending-actions button:disabled{opacity:.55;cursor:wait}
    .kom-admin-staff{margin-top:24px;padding:18px;border:1px solid #ead7c4;border-radius:18px;background:#fffaf2}
    .kom-staff-status{padding:10px 12px;border:1px solid #ead7c4;border-radius:10px;background:#fff3e5;color:#6d4a36;font-size:13px;line-height:1.7}
    .kom-staff-card{margin:12px 0;padding:14px;border:1px solid #ead7c4;border-radius:14px;background:#fffdf9}
    .kom-staff-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
    .kom-staff-name{display:block;color:#78372f;font-weight:900}
    .kom-staff-meta{display:block;margin-top:4px;color:#786b62;font-size:11px;direction:ltr;text-align:right}
    .kom-staff-role-toggle{border:0;border-radius:9px;padding:9px 12px;background:#a52e32;color:#fff;font:inherit;font-size:12px;font-weight:800;cursor:pointer}
    .kom-staff-role-toggle.is-member{background:#176b43}
    .kom-staff-role-toggle:disabled{opacity:.55;cursor:wait}
    .kom-staff-permissions{display:flex;flex-wrap:wrap;gap:9px;margin-top:13px;padding-top:12px;border-top:1px solid #f0e2d3}
    .kom-staff-permission{display:flex;align-items:center;gap:7px;padding:8px 10px;border:1px solid #ead7c4;border-radius:10px;background:#fff8ef;color:#51443b;font-size:12px}
    .kom-staff-permission input{width:17px;height:17px;accent-color:#a52e32}
    .kom-staff-empty{color:#786b62;font-size:12px}
    @media(max-width:600px){.kom-admin-moderation{padding:12px}.kom-pending-card{padding:12px}.kom-pending-actions{display:grid;grid-template-columns:1fr 1fr}}
  `;
  document.head.appendChild(moderationStyle);
  adminOverlay.querySelector("#komAdminClose").addEventListener("click", () => { adminOverlay.hidden = true; });
  adminOverlay.addEventListener("click", event => {
    if (event.target === adminOverlay) { adminOverlay.hidden = true; return; }
    const tile = event.target.closest("[data-admin-action]");
    if (!tile) return;
    const targets = {
      moderation: adminOverlay.querySelector(".kom-admin-moderation"),
      staff: adminOverlay.querySelector(".kom-admin-staff")
    };
    const action = tile.dataset.adminAction;
    if (targets[action]) {
      targets[action].scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (action === "settings") {
      alert("إعدادات المنصة لم تُربط بعد بوظائف فعلية. لم يتم إجراء أي تغيير.");
    } else if (action === "reports") {
      alert("المدفوعات والتقارير غير مفعّلة بعد؛ لا توجد منظومة مالية موصولة بالمنصة حاليًا.");
    }
  });

  async function loadPendingOpportunities() {
    const status = adminOverlay.querySelector("#komPendingStatus");
    const list = adminOverlay.querySelector("#komPendingList");
    status.textContent = "جارٍ تحميل الإعلانات التي تنتظر قرار المالك...";
    list.replaceChildren();

    let response = await client.from("opportunities")
      .select("id,title,description,listing_type,attributes,created_at,category_id,governorate,city,work_scope,quantity,payment_terms")
      .eq("status", "pending").order("created_at", { ascending: true }).limit(50);
    let rows = response.data;
    if (response.error && /listing_type|attributes|column/i.test(response.error.message || "")) {
      response = await client.from("opportunities")
        .select("id,title,description,created_at,category_id,governorate,city,work_scope,quantity,payment_terms")
        .eq("status", "pending").order("created_at", { ascending: true }).limit(50);
      rows = (response.data || []).map(item => ({ ...item, listing_type: "offer", attributes: {} }));
    }
    if (response.error) {
      status.textContent = "تعذر تحميل قائمة المراجعة. تحقق من صلاحية المدير واتصال قاعدة البيانات.";
      return;
    }
    if (!rows || !rows.length) {
      status.textContent = "لا توجد إعلانات قيد المراجعة حاليًا.";
      return;
    }

    const ids = rows.map(item => item.id);
    const contactResult = await client.from("opportunity_private_contacts")
      .select("opportunity_id,contact_name,contact_phone,contact_email,internal_notes")
      .in("opportunity_id", ids);
    if (contactResult.error) {
      status.textContent = "تعذر تحميل بيانات التواصل الخاصة بأمان. أوقفنا المراجعة حتى لا تتخذ قرارًا دون الاطلاع على البيانات المتاحة للمالك.";
      return;
    }
    const contacts = new Map((contactResult.data || []).map(item => [item.opportunity_id, item]));
    status.textContent = "عدد الإعلانات المنتظرة: " + rows.length + ". لا يظهر أي إعلان للعامة قبل اعتمادك.";

    rows.forEach(item => {
      const card = document.createElement("article");
      card.className = "kom-pending-card";
      const title = document.createElement("h3");
      title.textContent = item.title || "إعلان بلا عنوان";
      card.append(title);

      const meta = document.createElement("div");
      meta.className = "kom-pending-meta";
      const intent = document.createElement("span");
      intent.className = "kom-pending-chip";
      intent.textContent = item.listing_type === "request" ? "مطلوب" : "معروض";
      const category = document.createElement("span");
      category.className = "kom-pending-chip";
      category.textContent = "رقم التصنيف: " + item.category_id;
      const date = document.createElement("span");
      date.className = "kom-pending-chip";
      date.textContent = item.created_at ? new Date(item.created_at).toLocaleString("ar-EG") : "تاريخ غير محدد";
      meta.append(intent, category, date);
      card.append(meta);

      const description = document.createElement("p");
      description.className = "kom-pending-description";
      description.textContent = item.description || "لا يوجد وصف.";
      card.append(description);

      const details = [
        ["المحافظة", item.governorate], ["المدينة", item.city],
        ["نطاق العمل", item.work_scope], ["الكمية", item.quantity],
        ["شروط الدفع", item.payment_terms]
      ].filter(([,value]) => value);
      if (details.length) {
        const detailBox = document.createElement("p");
        detailBox.className = "kom-pending-description";
        detailBox.textContent = details.map(([label,value]) => label + ": " + value).join("\n");
        card.append(detailBox);
      }

      const specialtyEntries = Object.entries(item.attributes || {}).filter(([, value]) =>
        typeof value === "string" && value.trim()
      );
      if (specialtyEntries.length) {
        const specialtyBox = document.createElement("div");
        specialtyBox.className = "kom-pending-specialty";
        const specialtyTitle = document.createElement("strong");
        specialtyTitle.textContent = "مواصفات التخصص";
        const specialtyList = document.createElement("dl");
        specialtyEntries.forEach(([key, value]) => {
          const term = document.createElement("dt");
          term.textContent = key.replace(/_/g, " ");
          const description = document.createElement("dd");
          description.textContent = value;
          specialtyList.append(term, description);
        });
        specialtyBox.append(specialtyTitle, specialtyList);
        card.append(specialtyBox);
      }

      const privateContact = contacts.get(item.id);
      if (privateContact) {
        const contactBox = document.createElement("div");
        contactBox.className = "kom-pending-contact";
        const privateTitle = document.createElement("strong");
        privateTitle.textContent = "بيانات تواصل خاصة — للمالك فقط";
        contactBox.append(privateTitle);
        const contactText = document.createElement("p");
        contactText.textContent = [
          privateContact.contact_name && "الاسم: " + privateContact.contact_name,
          privateContact.contact_phone && "الهاتف: " + privateContact.contact_phone,
          privateContact.contact_email && "البريد: " + privateContact.contact_email,
          privateContact.internal_notes && "ملاحظات: " + privateContact.internal_notes
        ].filter(Boolean).join(" • ");
        contactBox.append(contactText);
        card.append(contactBox);
      }

      const reason = document.createElement("textarea");
      reason.className = "kom-pending-reason";
      reason.maxLength = 500;
      reason.placeholder = "سبب الرفض (مطلوب عند اختيار رفض الإعلان)";
      reason.setAttribute("aria-label", "سبب رفض الإعلان");
      card.append(reason);

      const actions = document.createElement("div");
      actions.className = "kom-pending-actions";
      const approve = document.createElement("button");
      approve.type = "button";
      approve.className = "kom-pending-approve";
      approve.textContent = "موافقة ونشر";
      const reject = document.createElement("button");
      reject.type = "button";
      reject.className = "kom-pending-reject";
      reject.textContent = "رفض الإعلان";
      actions.append(approve, reject);
      card.append(actions);

      async function decide(nextStatus) {
        const rejectionReason = reason.value.trim();
        if (nextStatus === "rejected" && rejectionReason.length < 5) {
          reason.focus();
          reason.setCustomValidity("اكتب سببًا واضحًا للرفض (5 أحرف على الأقل).");
          reason.reportValidity();
          return;
        }
        reason.setCustomValidity("");
        approve.disabled = true;
        reject.disabled = true;
        status.textContent = "جارٍ حفظ قرار المراجعة...";
        try {
          const { data, error } = await client.from("opportunities")
            .update({ status: nextStatus, rejection_reason: nextStatus === "rejected" ? rejectionReason : null })
            .eq("id", item.id).eq("status", "pending").select("id").maybeSingle();
          if (error || !data?.id) {
            status.textContent = "لم يُحفظ القرار. لم يتغير وضع الإعلان؛ أعد تحميل القائمة وحاول مرة أخرى.";
            approve.disabled = false;
            reject.disabled = false;
            return;
          }
          await loadPendingOpportunities();
        } catch (error) {
          console.error("KOM moderation decision failed:", error);
          status.textContent = "تعذر الاتصال أثناء حفظ القرار. لم نؤكد تغيير حالة الإعلان؛ حدّث القائمة قبل إعادة المحاولة.";
          approve.disabled = false;
          reject.disabled = false;
        }
      }
      approve.addEventListener("click", () => decide("approved"));
      reject.addEventListener("click", () => decide("rejected"));
      list.append(card);
    });
  }

  async function openStaffReviewQueue() {
    const status = staffReviewOverlay.querySelector("#komStaffReviewStatus");
    const list = staffReviewOverlay.querySelector("#komStaffReviewList");
    staffReviewOverlay.hidden = false;
    status.textContent = "جارٍ التحقق من صلاحية مراجعة المحتوى وتحميل القائمة المحدودة...";
    list.replaceChildren();

    const { data: rows, error } = await client.rpc("get_kom_staff_review_queue");
    if (error) {
      console.warn("KOM staff review queue access denied:", error);
      status.textContent = "لا توجد صلاحية مراجعة محتوى مفعّلة لهذا الحساب، أو أن إعدادات الوصول لم تُفعّل بعد. تواصل مع مالك المنصة.";
      return;
    }
    if (!rows || !rows.length) {
      status.textContent = "تم التحقق من الصلاحية. لا توجد فرص معلقة للمراجعة حاليًا.";
      return;
    }
    status.textContent = "فرص معلقة للفرز: " + rows.length + ". هذه القائمة للقراءة فقط ولا تتضمن بيانات خاصة.";
    rows.forEach(item => {
      const card = document.createElement("article");
      card.className = "kom-pending-card";
      const title = document.createElement("h3");
      title.textContent = item.title || "فرصة بلا عنوان";
      card.append(title);

      const description = document.createElement("p");
      description.className = "kom-pending-description";
      description.textContent = item.description || "لا يوجد وصف.";
      card.append(description);

      const details = [
        ["المحافظة", item.governorate], ["المدينة", item.city],
        ["نطاق العمل", item.work_scope], ["الكمية", item.quantity],
        ["شروط الدفع", item.payment_terms],
        ["تاريخ الإضافة", item.created_at ? new Date(item.created_at).toLocaleString("ar-EG") : null]
      ].filter(([, value]) => value);
      if (details.length) {
        const detailBox = document.createElement("p");
        detailBox.className = "kom-pending-description";
        detailBox.textContent = details.map(([label, value]) => label + ": " + value).join("\n");
        card.append(detailBox);
      }
      const readOnlyNote = document.createElement("p");
      readOnlyNote.className = "kom-staff-empty";
      readOnlyNote.textContent = "للفرز والمراجعة الأولية فقط — لا تتوفر أزرار اعتماد أو رفض أو نشر.";
      card.append(readOnlyNote);
      list.append(card);
    });
  }

  async function loadStaffRoster() {
    const status = adminOverlay.querySelector("#komStaffStatus");
    const list = adminOverlay.querySelector("#komStaffList");
    status.textContent = "جارٍ تحميل قائمة الأعضاء وفريق العمل...";
    list.replaceChildren();

    const { data: rosterData, error } = await client.rpc("get_kom_staff_roster");
    if (error) {
      console.error("KOM staff roster load failed:", error);
      status.textContent = "تعذر تحميل فريق العمل. تأكد من مراجعة ترحيلات إدارة الموظفين قبل تفعيلها.";
      return;
    }

    const { data: permissionData, error: permissionError } = await client.rpc("get_kom_staff_permissions");
    if (permissionError) {
      console.error("KOM staff permissions load failed:", permissionError);
      status.textContent = "تعذر تحميل صلاحيات الفريق بأمان. لم نعرض مفاتيح صلاحيات غير مؤكدة.";
      return;
    }
    const grantedContentReview = new Set((permissionData || [])
      .filter(item => item.permission_key === "content_review")
      .map(item => item.staff_user_id));
    const roster = rosterData || [];
    status.textContent = "الحسابات المعروضة: " + roster.length +
      " — المتاح حاليًا صلاحية مراجعة المحتوى للقراءة والفرز فقط؛ الاعتماد والنشر والبيانات الخاصة للمالك وحده.";
    if (!roster.length) {
      const empty = document.createElement("p");
      empty.className = "kom-staff-empty";
      empty.textContent = "لا توجد حسابات أعضاء حاليًا. عند وجود حساب موثوق يمكنك تعيينه ضمن فريق العمل.";
      list.append(empty);
      return;
    }

    roster.forEach(member => {
      const card = document.createElement("article");
      card.className = "kom-staff-card";
      const head = document.createElement("div");
      head.className = "kom-staff-head";
      const identity = document.createElement("div");
      const name = document.createElement("strong");
      name.className = "kom-staff-name";
      name.textContent = member.display_name || "عضو بدون اسم";
      const meta = document.createElement("small");
      meta.className = "kom-staff-meta";
      meta.textContent = "ID: " + String(member.staff_user_id).slice(0, 8) + " • " +
        (member.role === "moderator" ? "ضمن فريق العمل" : "عضو");
      identity.append(name, meta);

      const roleButton = document.createElement("button");
      roleButton.type = "button";
      roleButton.className = "kom-staff-role-toggle" + (member.role === "member" ? " is-member" : "");
      roleButton.textContent = member.role === "moderator" ? "إزالة من فريق العمل" : "إضافة لفريق العمل";
      roleButton.addEventListener("click", async () => {
        const makeStaff = member.role !== "moderator";
        const prompt = makeStaff
          ? "هل تريد إضافة هذا الحساب إلى قائمة فريق العمل؟ لن يحصل على أي صلاحيات تشغيلية."
          : "هل تريد إزالة هذا الحساب من فريق العمل؟";
        if (!window.confirm(prompt)) return;
        roleButton.disabled = true;
        const { error: updateError } = await client.rpc("set_kom_staff_role", {
          p_staff_user_id: member.staff_user_id,
          p_make_staff: makeStaff
        });
        if (updateError) {
          console.error("KOM staff role update failed:", updateError);
          status.textContent = "تعذر تحديث عضوية فريق العمل. لم نؤكد حفظ التغيير؛ أعد تحميل القائمة.";
          roleButton.disabled = false;
          return;
        }
        await loadStaffRoster();
      });
      head.append(identity, roleButton);
      card.append(head);

      const note = document.createElement("p");
      note.className = "kom-staff-empty";
      note.textContent = member.role === "moderator"
        ? "الموظف لا يملك اعتماد أو رفض أو نشر الفرص، ولا يرى بيانات التواصل أو سجلات الإدارة."
        : "عضو عادي — لا توجد له صلاحيات إدارية.";
      card.append(note);
      if (member.role === "moderator") {
        const permissionLabel = document.createElement("label");
        permissionLabel.className = "kom-staff-permission";
        const permissionToggle = document.createElement("input");
        permissionToggle.type = "checkbox";
        permissionToggle.checked = grantedContentReview.has(member.staff_user_id);
        permissionToggle.setAttribute("aria-label", "صلاحية مراجعة المحتوى للقراءة فقط");
        const permissionText = document.createElement("span");
        permissionText.textContent = "مراجعة المحتوى — قراءة وفرز فقط";
        permissionLabel.append(permissionToggle, permissionText);
        const permissionRow = document.createElement("div");
        permissionRow.className = "kom-staff-permissions";
        permissionRow.append(permissionLabel);
        card.append(permissionRow);
        permissionToggle.addEventListener("change", async () => {
          const enabled = permissionToggle.checked;
          permissionToggle.disabled = true;
          const { error: grantError } = await client.rpc("set_kom_staff_permission", {
            p_staff_user_id: member.staff_user_id,
            p_permission_key: "content_review",
            p_enabled: enabled
          });
          if (grantError) {
            console.error("KOM content review permission update failed:", grantError);
            permissionToggle.checked = !enabled;
            status.textContent = "لم يتم تأكيد تغيير الصلاحية. أعد تحميل القائمة للتحقق من الحالة الفعلية.";
            permissionToggle.disabled = false;
            return;
          }
          status.textContent = enabled
            ? "تم منح صلاحية مراجعة المحتوى للقراءة والفرز فقط."
            : "تم سحب صلاحية مراجعة المحتوى.";
          permissionToggle.disabled = false;
        });
      }
      list.append(card);
    });
  }

  async function openOwnerDashboard() {
    const { data: sessionData } = await client.auth.getSession();
    const user = sessionData.session?.user;
    if (!user) { open("login"); showMessage("سجّل الدخول بحساب المالك أولًا.", true); return; }
    const { data: ownerVerified, error: ownerCheckError } = await client.rpc("is_kom_platform_owner");
    if (ownerCheckError || ownerVerified !== true) {
      adminOverlay.hidden = true;
      alert("تعذر التحقق من هوية مالك المنصة من الخادم. لم يتم فتح لوحة الإدارة.");
      return;
    }
    const { data: profile, error } = await client.from("profiles")
      .select("display_name").eq("id", user.id).maybeSingle();
    if (error || !profile) {
      adminOverlay.hidden = true;
      alert("تعذر تحميل بيانات حساب المالك. لم يتم فتح لوحة الإدارة.");
      return;
    }
    adminOverlay.querySelector("#komAdminWelcome").textContent =
      "مرحبًا " + (profile.display_name || "بمالك المنصة") + " — أنت داخل لوحة إدارة منصة كوم.";
    adminOverlay.hidden = false;
    await loadPendingOpportunities();
    await loadStaffRoster();
  }

  async function refreshAccount(user) {
    document.querySelector(".kom-account-chip")?.remove();
    if (!user) return;
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "kom-account-chip";
    chip.textContent = "حساب متصل";
    chip.addEventListener("click", () => {
      if (chip.dataset.accountRole === "moderator") openStaffReviewQueue();
      else openOwnerDashboard();
    });
    document.querySelector(".top-actions")?.prepend(chip);
    try {
      const { data: profile, error } = await client.from("profiles")
        .select("role,display_name").eq("id", user.id).maybeSingle();
      if (error) throw error;
      const isAdmin = profile?.role === "admin";
      const isModerator = profile?.role === "moderator";
      chip.dataset.accountRole = isAdmin ? "admin" : isModerator ? "moderator" : "member";
      chip.textContent = isAdmin ? "لوحة المالك" : isModerator ? "مراجعة المحتوى" : "حساب عضو";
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
          showMessage("تم إنشاء حسابك كعضو عادي. نشر أي فرصة يتطلب مراجعة المالك واعتمادها.");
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
      submit.textContent = mode === "login" ? "دخول" : "إنشاء حساب";
    }
  });

  client.auth.getSession().then(({data}) => refreshAccount(data.session?.user || null));
  client.auth.onAuthStateChange((_event, session) => refreshAccount(session?.user || null));
})();