export function normalizeArabicDigits(value: string): string {
  return value.replace(/[٠-٩]/g, digit => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
}

export function containsPrivateOrPaymentData(value: string): boolean {
  const normalized = normalizeArabicDigits(value);
  // Accept local and +20 formats, including common spaces, dots, dashes and parentheses.
  // Separators may appear between digit groups, but a longer digit sequence must not match.
  const egyptianMobile = /(?<!\d)(?:(?:\+?20)[\s().-]*0?1[0125]|0?1[0125])(?:[\s().-]*\d){8}(?!\d)/;
  return egyptianMobile.test(normalized) ||
    /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(normalized) ||
    /(?:فودافون\s*كاش|انستا\s*باي|instapay|vodafone\s*cash|واتساب|whatsapp|رقم\s*(?:الموبايل|الهاتف|الحساب|المحفظة)|بيانات\s*(?:الحساب|المحفظة)|IBAN|حساب\s*بنكي)/i.test(normalized);
}

export function boundedText(value: unknown, max: number, field: string, required = false): string | null {
  if (value === undefined || value === null || value === "") {
    if (required) throw new Error("missing_" + field);
    return null;
  }
  if (typeof value !== "string") throw new Error("invalid_" + field);
  const text = value.trim();
  if (text.length > max || (required && !text)) throw new Error("invalid_" + field);
  return text || null;
}

export function parseExpectedStartDate(value: unknown): string | null {
  if (!value) return null;
  const date = boundedText(value, 10, "expected_start_date");
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
    throw new Error("invalid_expected_start_date");
  }
  const parsedDate = new Date(date + "T00:00:00.000Z");
  if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
    throw new Error("invalid_expected_start_date");
  }
  return date;
}

export function isValidPrivateContactPhone(value: string): boolean {
  const normalized = normalizeArabicDigits(value).trim();
  if (!/^[+0-9()\s.-]{1,32}$/.test(normalized)) return false;
  const digitCount = normalized.replace(/\D/g, "").length;
  return digitCount >= 8 && digitCount <= 15;
}

export function isAllowedListingCategoryPath(path: string[]): boolean {
  const safeRoots = new Set([
    "المقاولات",
    "العقارات",
    "التنمية الزراعية",
    "الوظائف",
    "السيارات والنقل",
    "التعليم والتدريب",
    "الأثاث والتجهيزات",
  ]);
  if (!Array.isArray(path) || path.length < 2 || path.length > 12 || !safeRoots.has(path[0])) {
    return false;
  }
  // Agricultural listings are limited to land and reclamation opportunities.
  if (path[0] === "التنمية الزراعية" && path[1] !== "الأراضي والاستصلاح الزراعي") {
    return false;
  }
  if (path[0] === "المقاولات" && path[1] === "التوريدات والمعدات") {
    return false;
  }
  return path.every(part => typeof part === "string" && part.trim().length > 0);
}
