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
    ],
    "السيارات والنقل": [
      ["vehicle","نوع المركبة أو الخدمة",true,"اكتب نوع المركبة أو الخدمة بوضوح"],
      ["specs","المواصفات والحالة أو نطاق التغطية",true,"اكتب المواصفات والحالة أو نطاق التغطية بوضوح"],
      ["location","الموقع أو مسار الخدمة",true,"اكتب الموقع أو مسار الخدمة بوضوح"],
      ["terms","السعر وشروط التسليم أو التشغيل",true,"اكتب السعر وشروط التسليم أو التشغيل بوضوح"],
    ],
    "الصناعة والتوريدات": [
      ["item","المعدة أو الخامة أو المنتج",true,"اكتب المعدة أو الخامة أو المنتج بوضوح"],
      ["specs","المواصفات الفنية والقدرة أو الدرجة",true,"اكتب المواصفات الفنية والقدرة أو الدرجة بوضوح"],
      ["quantity","الكمية ووحدة القياس",true,"اكتب الكمية ووحدة القياس بوضوح"],
      ["delivery","مكان وموعد التسليم",true,"اكتب مكان وموعد التسليم بوضوح"],
      ["terms","الضمان والتركيب وشروط الدفع",true,"اكتب الضمان والتركيب وشروط الدفع بوضوح"],
    ],
    "التعليم والتدريب": [
      ["program","اسم البرنامج أو الدورة",true,"اكتب اسم البرنامج أو الدورة بوضوح"],
      ["audience","المستوى والفئة المستهدفة",true,"اكتب المستوى والفئة المستهدفة بوضوح"],
      ["outcomes","المحتوى والمهارات المستهدفة",true,"اكتب المحتوى والمهارات المستهدفة بوضوح"],
      ["duration","المدة ونظام الحضور",true,"اكتب المدة ونظام الحضور بوضوح"],
      ["provider","الجهة المقدمة والاعتماد إن وجد",true,"اكتب الجهة المقدمة والاعتماد إن وجد بوضوح"],
    ],
    "الأثاث والتجهيزات": [
      ["item","نوع الأثاث أو التجهيز",true,"اكتب نوع الأثاث أو التجهيز بوضوح"],
      ["dimensions","المقاسات والخامات والتشطيب",true,"اكتب المقاسات والخامات والتشطيب بوضوح"],
      ["quantity","العدد أو المساحة المطلوبة",true,"اكتب العدد أو المساحة المطلوبة بوضوح"],
      ["delivery","مكان وموعد التوريد والتركيب",true,"اكتب مكان وموعد التوريد والتركيب بوضوح"],
      ["terms","الضمان وخدمة ما بعد البيع",true,"اكتب الضمان وخدمة ما بعد البيع بوضوح"],
    ],
    "السياحة والضيافة": [
      ["service","نوع الإقامة أو الخدمة",true,"اكتب نوع الإقامة أو الخدمة بوضوح"],
      ["location","الموقع والمنشأة",true,"اكتب الموقع والمنشأة بوضوح"],
      ["dates","التواريخ وعدد الأفراد",true,"اكتب التواريخ وعدد الأفراد بوضوح"],
      ["inclusions","الخدمات المشمولة والتجهيزات",true,"اكتب الخدمات المشمولة والتجهيزات بوضوح"],
      ["terms","السعر وشروط الحجز والإلغاء",true,"اكتب السعر وشروط الحجز والإلغاء بوضوح"],
    ],
    "المنزل والمطبخ والأجهزة": [
      ["item","نوع المنتج والفئة الفرعية",true,"اكتب نوع الجهاز أو الأداة أو مستلزم المنزل"],
      ["brand_model","الماركة والموديل أو الخامة والمقاس",true,"اكتب الماركة والموديل أو الخامة والأبعاد"],
      ["condition","الحالة: جديد أو مستعمل أو مجدد",true,"حدد حالة المنتج بوضوح"],
      ["specifications","السعة أو المقاس والمواصفات والملحقات",true,"اذكر السعة والمقاس والملحقات والضمان"],
      ["terms","السعر والتوفر والتسليم والضمان",true,"اكتب السعر وشروط التسليم والضمان"],
    ],
    "الإعلانات": [
      ["ad_type","نوع الإعلان والنشاط أو المنتج",true,"اكتب نوع الإعلان والنشاط أو المنتج بوضوح"],
      ["description","وصف العرض أو الطلب والمواصفات",true,"اكتب وصف العرض أو الطلب والمواصفات بوضوح"],
      ["audience","الجمهور المستهدف ونطاق التغطية",true,"اكتب الجمهور المستهدف ونطاق التغطية بوضوح"],
      ["duration","مدة الإعلان",true,"اكتب مدة الإعلان بوضوح"],
      ["contact","وسيلة التواصل المعتمدة داخل المنصة",true,"اكتب وسيلة التواصل المعتمدة داخل المنصة بوضوح"],
    ],
  };

  const esc = value => String(value || "").replace(/[&<>"']/g, char => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[char]));

  function mountAssistant() {
    const app = document.getElementById("app");
    const anchor = app?.querySelector(".kom-opportunity-tools");
    if (!anchor || app.querySelector(".kom-practical-assistant")) return;

    const category = document.body.dataset.pageCategory || "";
    const specialtyLabels = [...app.querySelectorAll(".kom-leaf-guide-items span")]
      .map(node => node.textContent.trim()).filter(Boolean).slice(0, 6);
    const specialtyKeys = ["specialty_a","specialty_b","specialty_c","specialty_d","specialty_e","specialty_f"];
    const fields = specialtyLabels.length
      ? specialtyLabels.map((label,index) => [specialtyKeys[index],label,true,"أدخل بيانات " + label])
      : (fieldsByCategory[category] || [
          ["details","التفاصيل الأساسية",true,"اكتب التفاصيل بوضوح"],
          ["location","الموقع أو نطاق الخدمة",true,"المحافظة والمنطقة"],
          ["terms","الشروط والمواعيد",true,"اذكر الشروط المهمة"],
          ["proof","معلومات التحقق المتاحة",false,"ما الذي يمكن مراجعته؟"]
        ]);

    const panel = document.createElement("section");
    panel.className = "kom-practical-assistant";
    panel.setAttribute("aria-label", "مساعد إعداد بيانات الإعلان");
    panel.innerHTML =
      '<div class="kom-assistant-heading"><span class="kom-assistant-mark" aria-hidden="true">✦</span><div><span class="kom-assistant-kicker">أداة عملية داخل منصة كوم</span><h2>إعداد إعلان المعروض أو المطلوب</h2><p>أكمل بيانات تخصصك. لا يتم إرسالها أو حفظها إلا بعد ضغطك على زر الإرسال، وتظل قيد المراجعة حتى موافقة المالك.</p></div></div>' +
      '<form class="kom-assistant-form" novalidate><label class="kom-assistant-field"><span>عنوان الإعلان <b>*</b></span><input type="text" data-kom-title maxlength="180" minlength="5" required placeholder="اكتب عنوانًا واضحًا للإعلان"></label><label class="kom-assistant-intent"><span>نوع الإعلان</span><select data-kom-listing-type><option value="offer">معروض — لدي سلعة أو خدمة أو فرصة</option><option value="request">مطلوب — أبحث عن سلعة أو خدمة أو فرصة</option></select><small>اختر اتجاه الإعلان، ثم استكمل بيانات التخصص.</small></label><div class="kom-assistant-fields">' +
      fields.map(([key,label,required,placeholder]) =>
        '<label class="kom-assistant-field"><span>' + esc(label) + (required ? ' <b>*</b>' : '') +
        '</span><textarea rows="2" data-kom-field="' + esc(key) + '" data-required="' + (required ? "yes" : "no") +
        '" placeholder="' + esc(placeholder) + '"></textarea></label>'
      ).join("") +
      '</div><div class="kom-assistant-extra-fields"><label class="kom-assistant-field"><span>المحافظة (اختياري)</span><input type="text" data-kom-governorate maxlength="80" placeholder="مثال: الجيزة"></label><label class="kom-assistant-field"><span>المدينة أو المنطقة (اختياري)</span><input type="text" data-kom-city maxlength="120" placeholder="مثال: 6 أكتوبر"></label></div><details class="kom-assistant-private"><summary>بيانات تواصل خاصة (اختياري — لا تظهر للعامة)</summary><p>هذه البيانات تحفظ في جدول خاص ولا تظهر في الإعلان العام، وتتاح للمراجعة الإدارية فقط.</p><label class="kom-assistant-field"><span>اسم جهة التواصل</span><input type="text" data-kom-contact-name maxlength="100" autocomplete="name"></label><label class="kom-assistant-field"><span>رقم التواصل</span><input type="tel" data-kom-contact-phone maxlength="32" autocomplete="tel" inputmode="tel"></label><label class="kom-assistant-field"><span>البريد الإلكتروني</span><input type="email" data-kom-contact-email maxlength="254" autocomplete="email"></label></details><div class="kom-assistant-status" data-kom-status role="status">أدخل البيانات، وسنوضح لك ما ينقص قبل تجهيز الملخص.</div>' +
      '<div class="kom-assistant-actions"><button type="submit" class="kom-assistant-primary">تجهيز ملخص البيانات</button><button type="button" data-kom-submit class="kom-assistant-submit">إرسال الإعلان لمراجعة المالك</button><button type="button" data-kom-ai-review class="kom-assistant-ai">مراجعة مساعدة عبر المنصة</button><button type="button" data-kom-clear class="kom-assistant-secondary">مسح الحقول</button></div>' +
      '<p class="kom-assistant-ai-status" data-kom-ai-status role="status">المراجعة المساعدة اختيارية، ولا تعني اعتماد الإعلان.</p><p class="kom-assistant-submit-status" data-kom-submit-status role="status">الإرسال الفعلي يتطلب تسجيل الدخول وتفعيل النسخة التشغيلية وترحيل قاعدة البيانات.</p></form>' +
      '<div class="kom-assistant-result" data-kom-result hidden><label for="kom-assistant-output">ملخص منظم للمراجعة</label><textarea id="kom-assistant-output" rows="8" readonly></textarea><button type="button" data-kom-copy class="kom-assistant-secondary">نسخ الملخص</button><p>هذا الملخص مسودة تنظيمية فقط، ولا يُعد إثباتًا لصحة الفرصة أو موافقة على نشرها.</p></div>' +
      '<div class="kom-assistant-ai-result" data-kom-ai-result hidden><h3 data-kom-ai-mode></h3><p data-kom-ai-summary></p><ul data-kom-ai-missing></ul><ul data-kom-ai-warnings></ul><p>تظل مراجعة المصدر والمستندات وقرار النشر من اختصاص المالك.</p></div>';

    anchor.insertAdjacentElement("afterend", panel);
    const form = panel.querySelector("form");
    const inputs = [...panel.querySelectorAll("[data-kom-field]")];
    const status = panel.querySelector("[data-kom-status]");
    const result = panel.querySelector("[data-kom-result]");
    const output = panel.querySelector("#kom-assistant-output");
    const aiButton = panel.querySelector("[data-kom-ai-review]");
    const aiStatus = panel.querySelector("[data-kom-ai-status]");
    const aiResult = panel.querySelector("[data-kom-ai-result]");
    const titleInput = panel.querySelector("[data-kom-title]");
    const submitButton = panel.querySelector("[data-kom-submit]");
    const submitStatus = panel.querySelector("[data-kom-submit-status]");
    const categoryPath = anchor.dataset.komCategoryPath || category;
    const categoryId = window.KOM_CATEGORY_ID_BY_PATH?.[categoryPath];

    if (window.KOM_PREVIEW_MODE || !window.KOM_ASSISTANT_API) {
      aiButton.disabled = true;
      aiButton.title = "يتاح بعد تفعيل تسجيل الدخول في النسخة التشغيلية";
    }
    if (window.KOM_PREVIEW_MODE) {
      submitButton.disabled = true;
      submitStatus.textContent = "الإرسال متوقف عمدًا في نسخة المعاينة المنفصلة؛ لا يتم الاتصال بقاعدة البيانات.";
    } else if (!window.KOM_AUTH?.functions?.invoke) {
      submitButton.disabled = true;
      submitStatus.textContent = "سجّل الدخول أولًا. إذا لم يظهر زر الحساب، فميزة الحسابات لم تُفعّل في هذه النسخة بعد.";
    } else if (!categoryId) {
      submitButton.disabled = true;
      submitStatus.textContent = "تعذر تحديد التصنيف من قاعدة البيانات؛ لن نرسل الإعلان إلى تصنيف غير مؤكد.";
    } else {
      submitButton.disabled = false;
      submitStatus.textContent = "جاهز للإرسال. سيظل الإعلان قيد المراجعة ولن يظهر للعامة قبل موافقة المالك.";
    }

    function missingFields() {
      return inputs.filter(input => input.dataset.required === "yes" && !input.value.trim());
    }

    function currentFields() {
      return Object.fromEntries(inputs.map(input => [input.dataset.komField, input.value.trim()]));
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
      const listingType = panel.querySelector("[data-kom-listing-type]")?.value || "offer";
      const lines = ["منصة كوم — ملخص بيانات للمراجعة", "القسم: " + categoryPath, "عنوان الإعلان: " + (titleInput.value.trim() || "غير مستكمل"), "نوع الإعلان: " + (listingType === "request" ? "مطلوب" : "معروض"), ""];
      inputs.forEach(input => {
        const label = input.closest("label")?.querySelector("span")?.textContent.replace("*","").trim() || input.dataset.komField;
        lines.push(label + ": " + (input.value.trim() || "غير مستكمل"));
      });
      lines.push("", "حالة الاكتمال: " + (missingFields().length ? "توجد بيانات أساسية ناقصة" : "مكتمل مبدئيًا"));
      lines.push("تنبيه: يلزم التحقق البشري من المصدر والمستندات وصلاحية جهة الإسناد قبل النشر.");
      output.value = lines.join("\n");
      result.hidden = false;
    });


    submitButton.addEventListener("click", async () => {
      if (window.KOM_PREVIEW_MODE) {
        submitStatus.textContent = "نسخة المعاينة لا ترسل بيانات ولا تتصل بقاعدة الإنتاج.";
        return;
      }
      if (!window.KOM_AUTH?.functions?.invoke) {
        submitStatus.textContent = "سجّل الدخول من زر الحساب أولًا.";
        document.getElementById("loginBtn")?.click();
        return;
      }
      if (!categoryId) {
        submitStatus.textContent = "التصنيف غير معروف في قاعدة البيانات؛ لم يتم إرسال أي بيانات.";
        return;
      }
      if (titleInput.value.trim().length < 5 || titleInput.value.trim().length > 180 || missingFields().length) {
        submitStatus.textContent = "أكمل عنوان الإعلان وجميع البيانات الأساسية المطلوبة قبل الإرسال.";
        titleInput.focus();
        updateStatus();
        return;
      }
      const values = currentFields();
      const description = inputs.map(input => {
        const label = input.closest("label")?.querySelector("span")?.textContent.replace("*","").trim() || input.dataset.komField;
        return label + ": " + input.value.trim();
      }).join("\n");
      if (description.length < 20) {
        submitStatus.textContent = "أضف تفاصيل كافية للإعلان قبل الإرسال.";
        return;
      }
      const privateContact = {
        name: panel.querySelector("[data-kom-contact-name]").value.trim(),
        phone: panel.querySelector("[data-kom-contact-phone]").value.trim(),
        email: panel.querySelector("[data-kom-contact-email]").value.trim()
      };
      submitButton.disabled = true;
      submitStatus.textContent = "جارٍ التحقق من الحساب وإرسال الإعلان إلى قائمة مراجعة المالك...";
      try {
        const { data, error } = await window.KOM_AUTH.functions.invoke("kom-submit-opportunity", {
          body: {
            category_id: Number(categoryId),
            listing_type: panel.querySelector("[data-kom-listing-type]").value,
            title: titleInput.value.trim(),
            description,
            attributes: values,
            governorate: panel.querySelector("[data-kom-governorate]").value.trim() || null,
            city: panel.querySelector("[data-kom-city]").value.trim() || null,
            work_scope: values.scope || values.service || values.item || null,
            quantity: values.quantity || null,
            payment_terms: values.payment || values.terms || null,
            private_contact: privateContact
          }
        });
        if (error) {
          if (/401|unauthorized|invalid_session/i.test(error.message || "")) throw new Error("sign_in_required");
          throw new Error("submission_failed");
        }
        if (!data?.ok || data.status !== "pending") throw new Error(data?.error || "submission_failed");
        submitStatus.textContent = "تم استلام إعلانك وإرساله لمراجعة المالك. رقم المتابعة: " + data.id + ". لن يظهر للعامة قبل الموافقة.";
        form.reset();
        result.hidden = true;
        aiResult.hidden = true;
        updateStatus();
      } catch (error) {
        const messages = {
          sign_in_required: "انتهت جلسة الدخول أو لم تسجل الدخول. سجّل الدخول ثم أعد المحاولة.",
          submission_rate_limit: "وصلت للحد المؤقت للإرسال. حاول مرة أخرى لاحقًا.",
          remove_private_contact_or_direct_payment_details: "احذف أرقام التواصل أو بيانات التحويل المباشر من الوصف العام، ويمكن وضع وسيلة التواصل في الخانات الخاصة.",
          submission_service_unavailable: "خدمة الإرسال لم تُفعّل بعد على الخادم.",
          submission_quota_unavailable: "نظام الحماية من الإرسال المتكرر لم يُفعّل بعد.",
          category_not_available: "هذا التصنيف غير متاح حاليًا.",
          submission_save_failed: "تعذر حفظ الإعلان. لم يتم نشره. حاول لاحقًا.",
          private_contact_save_failed: "تعذر حفظ بيانات التواصل الخاصة؛ لم يتم اعتماد الإعلان.",
          submission_failed: "تعذر إرسال الإعلان. راجع البيانات وحاول لاحقًا."
        };
        submitStatus.textContent = messages[error.message] || messages.submission_failed;
      } finally {
        submitButton.disabled = Boolean(window.KOM_PREVIEW_MODE) || !window.KOM_AUTH?.functions?.invoke || !categoryId;
      }
    });

    aiButton.addEventListener("click", async () => {
      if (!window.KOM_ASSISTANT_API?.review) {
        aiStatus.textContent = "المراجعة المتصلة غير متاحة في هذه النسخة.";
        return;
      }
      aiButton.disabled = true;
      aiStatus.textContent = "جارٍ فحص اكتمال البيانات وإعداد الملاحظات...";
      aiResult.hidden = true;
      try {
        const response = await window.KOM_ASSISTANT_API.review(category, currentFields());
        panel.querySelector("[data-kom-ai-mode]").textContent =
          response.mode === "ai_assisted" ? "مراجعة بمساعدة نموذج" : "مراجعة إرشادية بالقواعد";
        panel.querySelector("[data-kom-ai-summary]").textContent = response.summary || "اكتملت المراجعة الأولية.";
        const missingList = panel.querySelector("[data-kom-ai-missing]");
        missingList.replaceChildren();
        (response.missing_fields || []).forEach(value => {
          const item = document.createElement("li");
          item.textContent = "بيانات ناقصة: " + value;
          missingList.append(item);
        });
        const warningList = panel.querySelector("[data-kom-ai-warnings]");
        warningList.replaceChildren();
        (response.warnings || []).forEach(value => {
          const item = document.createElement("li");
          item.textContent = (value.title || "ملاحظة") + ": " + (value.detail || "");
          warningList.append(item);
        });
        aiResult.hidden = false;
        aiStatus.textContent = "انتهت المراجعة الأولية. لا تعني موافقة أو اعتمادًا.";
      } catch (error) {
        const messages = {
          preview_mode: "المراجعة المتصلة متوقفة في نسخة المعاينة.",
          auth_client_unavailable: "لم يتم ربط واجهة تسجيل الدخول بعد.",
          sign_in_required: "سجّل الدخول أولًا لاستخدام المراجعة المتصلة.",
          rate_limit_exceeded: "وصلت إلى حد الاستخدام المؤقت. حاول لاحقًا."
        };
        aiStatus.textContent = messages[error.message] || "تعذرت المراجعة المتصلة حاليًا. يمكنك استخدام الملخص المحلي.";
      } finally {
        aiButton.disabled = Boolean(window.KOM_PREVIEW_MODE);
      }
    });

    panel.querySelector("[data-kom-clear]").addEventListener("click", () => {
      inputs.forEach(input => { input.value = ""; });
      result.hidden = true;
      aiResult.hidden = true;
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