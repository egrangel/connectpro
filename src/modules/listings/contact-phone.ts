const brazilianNationalNumber = /^[1-9]\d(?:[2-5]\d{7}|9\d{8})$/;

/** Accepts Brazilian numbers with a DDD and international numbers with a +. */
export function normalizeContactPhone(value: string | null | undefined): string | null {
  const input = value?.trim();
  if (!input || !/^\+?[\d ().-]+$/.test(input)) return null;

  const digits = input.replace(/\D/g, "");
  if (!input.startsWith("+") && brazilianNationalNumber.test(digits)) return "55" + digits;
  if (digits.startsWith("55") && brazilianNationalNumber.test(digits.slice(2))) return digits;
  if (input.startsWith("+") && !digits.startsWith("55") && /^[1-9]\d{7,14}$/.test(digits)) return digits;
  return null;
}

/**
 * Display form of a normalized number (the output of normalizeContactPhone):
 * "(44) 99147-9535" for Brazilian numbers, "+<digits>" for international ones.
 * Authors type numbers in any shape; visitors should read them one way.
 */
export function formatContactPhone(normalized: string): string {
  const national = normalized.startsWith("55") ? normalized.slice(2) : null;
  if (national && brazilianNationalNumber.test(national)) {
    const ddd = national.slice(0, 2);
    const local = national.slice(2);
    const split = local.length === 9 ? 5 : 4;
    return `(${ddd}) ${local.slice(0, split)}-${local.slice(split)}`;
  }
  return `+${normalized}`;
}
