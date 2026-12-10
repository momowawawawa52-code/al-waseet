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
    .kom-account-chip{font-size:12px;color:#684632;background:#f4e9dc;border-radius:20px;padding:6px 10px;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    @media(max-width:560px){.kom-auth-card{padding:18px}.kom-auth-actions{flex-direction:column}}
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

  async function refreshAccount(user) {
    document.querySelector(".kom-account-chip")?.remove();
    if (!user) return;
    const chip = document.createElement("span");
    chip.className = "kom-account-chip";
    chip.textContent = "حساب متصل";
    document.querySelector(".top-actions")?.prepend(chip);
    try {
      const { data: profile, error } = await client.from("profiles")
        .select("role,display_name").eq("id", user.id).maybeSingle();
      if (error) throw error;
      chip.textContent = profile?.role === "admin" ? "مدير منصة كوم" : "حساب عضو";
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