const NEPALI_MOBILE_PATTERN = /^9[678]\d{8}$/;

export function sanitizePhoneInput(value: string): string {
  const digits = value.replace(/\D/g, '');
  const nationalNumber = digits.length > 10 && digits.startsWith('977') ? digits.slice(3) : digits;
  return nationalNumber.slice(0, 10);
}

export function normalizeCustomerPhone(value: string): string | null {
  const digits = value.replace(/\D/g, '');
  const nationalNumber = digits.length > 10 && digits.startsWith('977') ? digits.slice(3) : digits;
  return NEPALI_MOBILE_PATTERN.test(nationalNumber) ? `+977${nationalNumber}` : null;
}
