export const CATEGORY_FIELDS: Record<string, Array<{ key: string; label: string }>> = {
  "المقاولات": [
    { key: "scope", label: "نطاق وبند العمل" },
    { key: "quantity", label: "الكميات ووحدة القياس" },
    { key: "location", label: "موقع المشروع" },
    { key: "authority", label: "جهة الإسناد أو صفة صاحب الطلب" },
    { key: "payment", label: "شروط وموعد الدفع" },
  ],
  "العقارات": [
    { key: "deal", label: "نوع التعامل" },
    { key: "property", label: "نوع العقار ومساحته" },
    { key: "location", label: "الموقع" },
    { key: "documents", label: "حالة المستندات والمعاينة" },
  ],
  "التنمية الزراعية": [
    { key: "area", label: "المساحة" },
    { key: "water", label: "مصدر المياه والري" },
    { key: "soil", label: "طبيعة التربة والاستخدام" },
    { key: "location", label: "الموقع" },
  ],
  "التجارة": [
    { key: "item", label: "الصنف والمواصفات" },
    { key: "quantity", label: "الكمية ووحدة القياس" },
    { key: "delivery", label: "مكان وموعد التسليم" },
    { key: "payment", label: "شروط الدفع" },
  ],
  "الخدمات": [
    { key: "service", label: "وصف الخدمة ونطاقها" },
    { key: "location", label: "نطاق التغطية" },
    { key: "duration", label: "مدة التنفيذ أو الاستجابة" },
    { key: "quality", label: "الضمان أو معايير الجودة" },
  ],
  "الوظائف": [
    { key: "role", label: "المسمى والمهام" },
    { key: "skills", label: "المؤهلات والخبرة" },
    { key: "location", label: "مكان العمل" },
    { key: "terms", label: "نظام العمل وطريقة التقديم" },
  ],
  "السيارات والنقل": [
    { key: "vehicle", label: "نوع المركبة أو الخدمة" },
    { key: "specs", label: "المواصفات والحالة أو نطاق التغطية" },
    { key: "location", label: "الموقع أو مسار الخدمة" },
    { key: "terms", label: "السعر وشروط التسليم أو التشغيل" },
  ],
  "الصناعة والتوريدات": [
    { key: "item", label: "المعدة أو الخامة أو المنتج" },
    { key: "specs", label: "المواصفات الفنية والقدرة أو الدرجة" },
    { key: "quantity", label: "الكمية ووحدة القياس" },
    { key: "delivery", label: "مكان وموعد التسليم" },
    { key: "terms", label: "الضمان والتركيب وشروط الدفع" },
  ],
  "التعليم والتدريب": [
    { key: "program", label: "اسم البرنامج أو الدورة" },
    { key: "audience", label: "المستوى والفئة المستهدفة" },
    { key: "outcomes", label: "المحتوى والمهارات المستهدفة" },
    { key: "duration", label: "المدة ونظام الحضور" },
    { key: "provider", label: "الجهة المقدمة والاعتماد إن وجد" },
  ],
  "الأثاث والتجهيزات": [
    { key: "item", label: "نوع الأثاث أو التجهيز" },
    { key: "dimensions", label: "المقاسات والخامات والتشطيب" },
    { key: "quantity", label: "العدد أو المساحة المطلوبة" },
    { key: "delivery", label: "مكان وموعد التوريد والتركيب" },
    { key: "terms", label: "الضمان وخدمة ما بعد البيع" },
  ],
  "السياحة والضيافة": [
    { key: "service", label: "نوع الإقامة أو الخدمة" },
    { key: "location", label: "الموقع والمنشأة" },
    { key: "dates", label: "التواريخ وعدد الأفراد" },
    { key: "inclusions", label: "الخدمات المشمولة والتجهيزات" },
    { key: "terms", label: "السعر وشروط الحجز والإلغاء" },
  ],
  "المنزل والمطبخ والأجهزة": [
    { key: "item", label: "نوع المنتج والفئة الفرعية" },
    { key: "brand_model", label: "الماركة والموديل أو الخامة والمقاس" },
    { key: "condition", label: "الحالة: جديد أو مستعمل أو مجدد" },
    { key: "specifications", label: "السعة أو المقاس والمواصفات والملحقات" },
    { key: "terms", label: "السعر والتوفر والتسليم والضمان" },
  ],
  "الإعلانات": [
    { key: "ad_type", label: "نوع الإعلان والنشاط أو المنتج" },
    { key: "description", label: "وصف العرض أو الطلب والمواصفات" },
    { key: "audience", label: "الجمهور المستهدف ونطاق التغطية" },
    { key: "duration", label: "مدة الإعلان" },
    { key: "contact", label: "وسيلة التواصل المعتمدة داخل المنصة" },
  ],
};

const KNOWN_CATEGORIES = new Set([
  "المقاولات", "العقارات", "التنمية الزراعية", "التجارة", "الخدمات",
  "الوظائف", "الإعلانات", "المزيد", "السيارات والنقل",
  "الصناعة والتوريدات", "التعليم والتدريب", "الأثاث والتجهيزات", "السياحة والضيافة", "المنزل والمطبخ والأجهزة",
]);

export type KomInput = { category: string; fields: Record<string, string> };

export function normalizeInput(value: unknown): KomInput {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("invalid_payload");
  }
  const record = value as Record<string, unknown>;
  if (typeof record.category !== "string" || !KNOWN_CATEGORIES.has(record.category)) {
    throw new Error("invalid_category");
  }
  if (!record.fields || typeof record.fields !== "object" || Array.isArray(record.fields)) {
    throw new Error("invalid_fields");
  }
  const entries = Object.entries(record.fields as Record<string, unknown>);
  if (entries.length > 10) throw new Error("too_many_fields");
  const fields: Record<string, string> = {};
  let total = 0;
  for (const [key, raw] of entries) {
    if (!/^[a-z_]{1,32}$/.test(key) || typeof raw !== "string") {
      throw new Error("invalid_field");
    }
    const valueText = raw.trim();
    if (valueText.length > 2500) throw new Error("field_too_long");
    total += valueText.length;
    fields[key] = valueText;
  }
  if (total > 9000) throw new Error("payload_too_large");
  return { category: record.category, fields };
}

export function redactFields(fields: Record<string, string>) {
  let privateContactFound = false;
  let paymentDetailsFound = false;
  const safeFields: Record<string, string> = {};
  const phonePattern = /(?:\+?20[\s-]?)?01[0125][\s-]?\d{8}/g;
  const emailPattern = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
  const accountPattern = /\bEG\d{27}\b|\b\d{14,34}\b/gi;
  const paymentPattern = /(?:رقم\s*(?:حساب|محفظة|بطاقة)|رقم\s*التحويل|بيانات\s*(?:الحساب|المحفظة)|IBAN|حساب\s*بنكي)/i;

  for (const [key, original] of Object.entries(fields)) {
    let value = original;
    if (phonePattern.test(value) || emailPattern.test(value)) privateContactFound = true;
    phonePattern.lastIndex = 0;
    emailPattern.lastIndex = 0;
    if (paymentPattern.test(value) && accountPattern.test(value)) paymentDetailsFound = true;
    accountPattern.lastIndex = 0;
    value = value.replace(phonePattern, "[بيانات اتصال محجوبة]");
    value = value.replace(emailPattern, "[بيانات اتصال محجوبة]");
    value = value.replace(accountPattern, "[بيانات مالية محجوبة]");
    safeFields[key] = value;
  }
  return { fields: safeFields, privateContactFound, paymentDetailsFound };
}

export type KomWarning = {
  code: string;
  title: string;
  detail: string;
  level: "info" | "warning";
};

export function buildRuleReview(
  category: string,
  fields: Record<string, string>,
  privacy: { privateContactFound?: boolean; paymentDetailsFound?: boolean } = {},
) {
  const specialtyKeys = Object.keys(fields)
    .filter((key) => /^specialty_[a-f]$/.test(key))
    .sort();
  const required = specialtyKeys.length
    ? specialtyKeys.map((key, index) => ({ key, label: "التفصيل التخصصي " + (index + 1) }))
    : (CATEGORY_FIELDS[category] ?? [
        { key: "details", label: "التفاصيل الأساسية" },
        { key: "location", label: "الموقع أو نطاق الخدمة" },
        { key: "terms", label: "الشروط والمواعيد" },
        { key: "proof", label: "معلومات التحقق المتاحة" },
      ]);
  const missing = required.filter((field) => !String(fields[field.key] ?? "").trim());
  const warnings: KomWarning[] = [];

  if (privacy.privateContactFound) {
    warnings.push({
      code: "private_contact",
      title: "بيانات اتصال خاصة",
      detail: "تم إخفاء أرقام اتصال أو بريد إلكتروني قبل أي معالجة خارجية. لا تضع بيانات الاتصال الشخصية في نص الإعلان العام.",
      level: "warning",
    });
  }
  if (privacy.paymentDetailsFound) {
    warnings.push({
      code: "private_payment_details",
      title: "بيانات دفع خاصة",
      detail: "تم إخفاء أرقام حسابات أو بيانات مالية. استخدم قنوات الدفع الرسمية للمنصة فقط.",
      level: "warning",
    });
  }
  const combined = Object.values(fields).join(" ");
  if (/(مضمون|موثق|معتمد|مؤكد|نهائي)/i.test(combined) && !String(fields.authority ?? fields.documents ?? fields.proof ?? "").trim()) {
    warnings.push({
      code: "unsupported_claim",
      title: "ادعاء يحتاج مستندًا",
      detail: "تجنب وصف الفرصة بأنها مضمونة أو موثقة أو معتمدة ما لم تتوفر مستندات يمكن للمراجع التحقق منها.",
      level: "warning",
    });
  }
  if (!String(fields.authority ?? fields.documents ?? fields.proof ?? "").trim()) {
    warnings.push({
      code: "source_verification",
      title: "التحقق من المصدر مطلوب",
      detail: "أضف ما يوضح صفة صاحب الطلب أو المستندات المتاحة، وسيظل التحقق النهائي مسؤولية المراجع.",
      level: "info",
    });
  }

  const missingFields = missing.map((field) => field.label);
  const lines = required.map((field) =>
    field.label + ": " + (String(fields[field.key] ?? "").trim() || "غير مستكمل")
  );
  return {
    summary: missing.length
      ? "المعلومات الأساسية غير مكتملة بعد. استكمل البيانات الناقصة ثم راجع المصدر والمستندات."
      : "اكتملت الحقول الأساسية مبدئيًا. هذا لا يثبت صحة الفرصة أو صلاحية جهة الإسناد.",
    draft: "منصة كوم — مسودة بيانات للمراجعة\nالقسم: " + category + "\n\n" + lines.join("\n"),
    missing_fields: missingFields,
    warnings,
    suggested_questions: missing.map((field) => "ما تفاصيل " + field.label + "؟"),
    needs_human_verification: true,
  };
}
