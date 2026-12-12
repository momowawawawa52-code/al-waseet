import { assertEquals, assertThrows } from "jsr:@std/assert";
import { boundedText, normalizeArabicDigits, parseExpectedStartDate } from "./validation.ts";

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
