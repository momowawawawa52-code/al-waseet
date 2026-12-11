(() => {
  "use strict";

  const fieldsByCategory = {
    "المقاولات": [
      ["scope","نطاق وبند العمل",true,"مثال: تنفيذ محارة داخلية أو أعمال جبس بورد"],
      ["quantity","الكميات ووحدة القياس",true,"مثال: 2500 متر مربع"],
      ["location","موقع المشروع",true,"المحافظة والمنطقة أو اسم المشروع"],
      ["authority","جهة الإسناد أو صفة صاحب الطلب",true,"اذكر الصفة بوضوح دون نشر بيانات اتصال خاصة"],
      ["payment","شروط وموعد الدفع",true,"مثال: مستخلص شهري بعد الاعتماد"]
    ],
    "العقارات": [
      ["deal","نوع التعامل",true,"بيع أو إيجار"],
      ["property","نوع العقار ومساحته",true,"مثال: محل تجاري، 120 مترًا"],
      ["location","الموقع",true,"المحافظة والمنطقة"],
      ["documents","حالة المستندات والمعاينة",true,"اذكر المتاح بدقة"]
    ],
    "التنمية الزراعية": [
      ["area","المساحة",true,"المساحة بالفدان"],
      ["water","مصدر المياه والري",true,"اذكر المصدر المتاح دون مبالغة"],
      ["soil","طبيعة التربة والاستخدام",true,"وصف مختصر"],
      ["location","الموقع",true,"المحافظة والمنطقة"]
    ],
    "التجارة": [
      ["item","الصنف والمواصفات",true,"اسم الصنف والمواصفة أو الموديل"],
      ["quantity","الكمية ووحدة القياس",true,"العدد أو الوزن أو الطول"],
      ["delivery","مكان وموعد التسليم",true,"الموقع والموعد المطلوب"],
      ["payment","شروط الدفع",true,"طريقة وموعد السداد"]
    ],
    "الخدمات": [
      ["service","وصف الخدمة ونطاقها",true,"ما المطلوب تحديدًا؟"],
      ["location","نطاق التغطية",true,"المحافظة أو المناطق"],
      ["duration","مدة التنفيذ أو الاستجابة",true,"المدة المتوقعة"],
      ["quality","الضمان أو معايير الجودة",false,"إن وجدت"]
    ],
    "الوظائف": [
      ["role","المسمى والمهام",true,"المسمى الوظيفي والمهام الأساسية"],
      ["skills","المؤهلات والخبرة",true,"المهارات المطلوبة"],
      ["location","مكان العمل",true,"المحافظة والمنطقة"],
      ["terms","نظام العمل وطريقة التقديم",true,"دوام كامل أو جزئي، وآلية التقديم"]
    ]
  };

  const esc = value => String(value || "").replace(/[&<>"']/g, char => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[char]));

  function mountAssistant() {
    const app = document.getElementById("app");
    const anchor = app?.querySelector(".kom-opportunity-tools");
    if (!anchor || app.querySelector(".kom-practical-assistant")) return;

    const category = document.body.dataset.pageCategory || "";
    const fields = fieldsByCategory[category] || [
      ["details","التفاصيل الأساسية",true,"اكتب التفاصيل بوضوح"],
      ["location","الموقع أو نطاق الخدمة",true,"المحافظة والمنطقة"],
      ["terms","الشروط والمواعيد",true,"اذكر الشروط المهمة"],
      ["proof","معلومات التحقق المتاحة",false,"ما الذي يمكن مراجعته؟"]
    ];

    const panel = document.createElement("section");
    panel.className = "kom-practical-assistant";
    panel.setAttribute("aria-label", "مساعد إعداد بيانات الإعلان");
    panel.innerHTML =
      '<div class="kom-assistant-heading"><span class="kom-assistant-mark" aria-hidden="true">✦</span><div><span class="kom-assistant-kicker">أداة عملية داخل منصة كوم</span><h2>مساعد إعداد بيانات الفرصة</h2><p>رتّب المعلومات الأساسية قبل إرسالها للمراجعة. الأداة لا تنشر ولا تحفظ بياناتك.</p></div></div>' +
      '<form class="kom-assistant-form" novalidate><div class="kom-assistant-fields">' +
      fields.map(([key,label,required,placeholder]) =>
        '<label class="kom-assistant-field"><span>' + esc(label) + (required ? ' <b>*</b>' : '') +
        '</span><textarea rows="2" data-kom-field="' + esc(key) + '" data-required="' + (required ? "yes" : "no") +
        '" placeholder="' + esc(placeholder) + '"></textarea></label>'
      ).join("") +
      '</div><div class="kom-assistant-status" data-kom-status role="status">أدخل البيانات، وسنوضح لك ما ينقص قبل تجهيز الملخص.</div>' +
      '<div class="kom-assistant-actions"><button type="submit" class="kom-assistant-primary">تجهيز ملخص المراجعة</button><button type="button" data-kom-clear class="kom-assistant-secondary">مسح الحقول</button></div></form>' +
      '<div class="kom-assistant-result" data-kom-result hidden><label for="kom-assistant-output">ملخص منظم للمراجعة</label><textarea id="kom-assistant-output" rows="8" readonly></textarea><button type="button" data-kom-copy class="kom-assistant-secondary">نسخ الملخص</button><p>هذا الملخص مسودة تنظيمية فقط، ولا يُعد إثباتًا لصحة الفرصة أو موافقة على نشرها.</p></div>';

    anchor.insertAdjacentElement("afterend", panel);
    const form = panel.querySelector("form");
    const inputs = [...panel.querySelectorAll("[data-kom-field]")];
    const status = panel.querySelector("[data-kom-status]");
    const result = panel.querySelector("[data-kom-result]");
    const output = panel.querySelector("#kom-assistant-output");

    function missingFields() {
      return inputs.filter(input => input.dataset.required === "yes" && !input.value.trim());
    }

    function updateStatus() {
      const missing = missingFields();
      const completed = inputs.length - inputs.filter(input => !input.value.trim()).length;
      status.textContent = missing.length
        ? "اكتملت " + completed + " من " + inputs.length + " خانات. ما زالت هناك " + missing.length + " بيانات أساسية تحتاج استكمالًا."
        : "البيانات الأساسية مكتملة مبدئيًا. راجع دقتها ومستنداتها قبل الإرسال.";
      status.classList.toggle("is-ready", missing.length === 0);
    }

    inputs.forEach(input => input.addEventListener("input", updateStatus));
    form.addEventListener("submit", event => {
      event.preventDefault();
      updateStatus();
      const lines = ["منصة كوم — ملخص بيانات للمراجعة", "القسم: " + category, ""];
      inputs.forEach(input => {
        const label = input.closest("label")?.querySelector("span")?.textContent.replace("*","").trim() || input.dataset.komField;
        lines.push(label + ": " + (input.value.trim() || "غير مستكمل"));
      });
      lines.push("", "حالة الاكتمال: " + (missingFields().length ? "توجد بيانات أساسية ناقصة" : "مكتمل مبدئيًا"));
      lines.push("تنبيه: يلزم التحقق البشري من المصدر والمستندات وصلاحية جهة الإسناد قبل النشر.");
      output.value = lines.join("\n");
      result.hidden = false;
    });
    panel.querySelector("[data-kom-clear]").addEventListener("click", () => {
      inputs.forEach(input => { input.value = ""; });
      result.hidden = true;
      updateStatus();
    });
    panel.querySelector("[data-kom-copy]").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(output.value);
        panel.querySelector("[data-kom-copy]").textContent = "تم نسخ الملخص";
      } catch (_) {
        output.focus();
        output.select();
        panel.querySelector("[data-kom-copy]").textContent = "حدّد النص وانسخه";
      }
    });
    updateStatus();
  }

  const app = document.getElementById("app");
  if (!app) return;
  new MutationObserver(mountAssistant).observe(app, { childList: true, subtree: true });
  mountAssistant();
})();