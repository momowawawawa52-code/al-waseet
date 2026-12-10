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
      <div class="kom-admin-head"><h2 id="komAdminTitle">لوحة تحكم المالك</h2><button type="button" class="btn" id="komAdminClose">إغلاق</button></div>
      <div class="kom-admin-status" id="komAdminStatus">تم التحقق من صلاحية مدير المنصة.</div>
      <p id="komAdminWelcome">مرحبًا بك في إدارة منصة كوم.</p>
      <div class="kom-admin-grid">
        <div class="kom-admin-tile"><strong>مراجعة الفرص والإعلانات</strong><span>قيد ربط أدوات المراجعة والاعتماد.</span></div>
        <div class="kom-admin-tile"><strong>إدارة الأعضاء</strong><span>قيد التجهيز بصلاحيات آمنة.</span></div>
        <div class="kom-admin-tile"><strong>إعدادات المنصة</strong><span>قيد التجهيز — للمالك فقط.</span></div>
        <div class="kom-admin-tile"><strong>المدفوعات والتقارير</strong><span>لن تُفعّل قبل استكمال الحماية والاختبار.</span></div>
      </div>
      <p class="kom-auth-note">هذه هي الواجهة الأولية للوحة المالك. أدوات الإدارة الفعلية لم تُربط بعد، ولن يتم نشر أي محتوى تلقائيًا.</p>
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