/** Normalizes a Nepali mobile number to E.164 (+977XXXXXXXXXX), or returns null. */
export function normalizePhone(raw: string): string | null {
  const match = /^(?:\+?977)?(9[678]\d{8})$/.exec(raw.replace(/[\s-]/g, ''));
  return match ? `+977${match[1]}` : null;
}
