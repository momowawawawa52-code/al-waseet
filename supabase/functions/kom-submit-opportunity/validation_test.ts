import { assertEquals, assertThrows } from "jsr:@std/assert";
import { boundedText, containsPrivateOrPaymentData, isValidPrivateContactPhone, isAllowedListingCategoryPath, normalizeArabicDigits, parseExpectedStartDate } from "./validation.ts";

Deno.test("normalizes Arabic-Indic digits without changing other characters", () => {
  assertEquals(normalizeArabicDigits("٠١٢٣٤٥٦٧٨٩"), "0123456789");
  assertEquals(normalizeArabicDigits("رقم ١٢٣ - ABC"), "رقم 123 - ABC");
});
Deno.test("boundedText trims valid input and permits optional absence", () => {
  assertEquals(boundedText("  عنوان  ", 20, "title", true), "عنوان");
  assertEquals(boundedText(undefined, 20, "title"), null);
  assertEquals(boundedText("   ", 20, "title"), null);
});
Deno.test("boundedText rejects missing required, non-string, and over-limit values", () => {
  assertThrows(() => boundedText("", 20, "title", true), Error, "missing_title");
  assertThrows(() => boundedText(42, 20, "title"), Error, "invalid_title");
  assertThrows(() => boundedText("x".repeat(21), 20, "title"), Error, "invalid_title");
});
Deno.test("accepts a valid leap-day date and returns normalized date text", () => {
  assertEquals(parseExpectedStartDate("2028-02-29"), "2028-02-29");
  assertEquals(parseExpectedStartDate(""), null);
});
Deno.test("rejects impossible calendar dates and malformed date strings", () => {
  assertThrows(() => parseExpectedStartDate("2027-02-29"), Error, "invalid_expected_start_date");
  assertThrows(() => parseExpectedStartDate("2028-13-01"), Error, "invalid_expected_start_date");
  assertThrows(() => parseExpectedStartDate("2028/02/29"), Error, "invalid_expected_start_date");
  assertThrows(() => parseExpectedStartDate("2028-02-30"), Error, "invalid_expected_start_date");
});
Deno.test("detects Egyptian mobile numbers in local, international, and formatted forms", () => {
  assertEquals(containsPrivateOrPaymentData("اتصل على 01012345678"), true);
  assertEquals(containsPrivateOrPaymentData("اتصل على ٠١٠١٢٣٤٥٦٧٨"), true);
  assertEquals(containsPrivateOrPaymentData("رقم دولي +20 1012345678"), true);
  assertEquals(containsPrivateOrPaymentData("رقم 010 1234 5678"), true);
  assertEquals(containsPrivateOrPaymentData("رقم 010-1234-5678"), true);
  assertEquals(containsPrivateOrPaymentData("رقم (010) 1234.5678"), true);
  assertEquals(containsPrivateOrPaymentData("رقم +20 (10) 1234-5678"), true);
  assertEquals(containsPrivateOrPaymentData("رقم ٠١٠-١٢٣٤-٥٦٧٨"), true);
});
Deno.test("does not match partial numbers inside longer digit sequences", () => {
  assertEquals(containsPrivateOrPaymentData("رقم 9910123456789"), false);
  assertEquals(containsPrivateOrPaymentData("رقم 010123456789"), false);
});
Deno.test("detects email and direct-payment/contact channel details", () => {
  assertEquals(containsPrivateOrPaymentData("owner@example.com"), true);
  assertEquals(containsPrivateOrPaymentData("الدفع عبر فودافون كاش"), true);
  assertEquals(containsPrivateOrPaymentData("تواصل عبر WhatsApp"), true);
  assertEquals(containsPrivateOrPaymentData("التحويل على IBAN"), true);
});
Deno.test("does not flag ordinary project descriptions without contact details", () => {
  assertEquals(containsPrivateOrPaymentData("مطلوب مقاول تشطيبات لمشروع سكني بمدينة 6 أكتوبر"), false);
});

Deno.test("validates private contact phones by allowed characters and digit count", () => {
  assertEquals(isValidPrivateContactPhone("01012345678"), true);
  assertEquals(isValidPrivateContactPhone("+20 (10) 1234-5678"), true);
  assertEquals(isValidPrivateContactPhone("٠١٠١٢٣٤٥٦٧٨"), true);
  assertEquals(isValidPrivateContactPhone("12345678"), true);
  assertEquals(isValidPrivateContactPhone("1234567"), false);
  assertEquals(isValidPrivateContactPhone("1234567890123456"), false);
  assertEquals(isValidPrivateContactPhone("----------"), false);
  assertEquals(isValidPrivateContactPhone("+()"), false);
  assertEquals(isValidPrivateContactPhone("01012abc678"), false);
});

Deno.test("limits public opportunity submissions to the platform's safe core categories", () => {
  assertEquals(isAllowedListingCategoryPath(["المقاولات", "التشطيبات", "الرخام والجرانيت"]), true);
  assertEquals(isAllowedListingCategoryPath(["العقارات", "بيع العقارات"]), true);
  assertEquals(isAllowedListingCategoryPath(["التنمية الزراعية", "الأراضي والاستصلاح الزراعي"]), true);
  assertEquals(isAllowedListingCategoryPath(["التنمية الزراعية", "المحاصيل والإنتاج النباتي"]), false);
  assertEquals(isAllowedListingCategoryPath(["المقاولات", "التوريدات والمعدات", "معدات موقع"]), false);
  assertEquals(isAllowedListingCategoryPath(["التجارة", "منتجات عامة"]), false);
  assertEquals(isAllowedListingCategoryPath(["الخدمات", "خدمات عامة"]), false);
  assertEquals(isAllowedListingCategoryPath(["المقاولات"]), false);
  assertEquals(isAllowedListingCategoryPath([]), false);
});
