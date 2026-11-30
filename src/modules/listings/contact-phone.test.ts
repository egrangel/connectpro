import { describe, expect, test } from "vitest";
import { formatContactPhone, normalizeContactPhone } from "./contact-phone";

describe("normalizeContactPhone", () => {
  test.each([
    ["(44) 99999-0000", "5544999990000"],
    ["44999990000", "5544999990000"],
    ["+55 (44) 3333-5555", "554433335555"],
    ["5544999990000", "5544999990000"],
    ["+1 (212) 555-0123", "12125550123"],
    ["telefone 44999990000", null],
    ["99999-0000", null],
    ["+55 44 9999", null],
  ])("normalizes %s", (input, expected) => {
    expect(normalizeContactPhone(input)).toBe(expected);
  });
});

describe("formatContactPhone", () => {
  test("formats Brazilian mobile and landline numbers", () => {
    expect(formatContactPhone("5544991479535")).toBe("(44) 99147-9535");
    expect(formatContactPhone("554432251234")).toBe("(44) 3225-1234");
  });

  test("keeps international numbers with a plus sign", () => {
    expect(formatContactPhone("14155550123")).toBe("+14155550123");
  });

  test("round-trips whatever shape the author typed", () => {
    const normalized = normalizeContactPhone("44 9 9147-9535");
    expect(normalized && formatContactPhone(normalized)).toBe("(44) 99147-9535");
  });
});
