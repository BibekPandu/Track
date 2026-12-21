import { describe, expect, it } from 'vitest';
import { normalizeCustomerPhone, sanitizePhoneInput } from './phone';

describe('customer phone input', () => {
  it('normalizes valid Nepali mobile numbers to E.164', () => {
    expect(normalizeCustomerPhone('9841234567')).toBe('+9779841234567');
    expect(normalizeCustomerPhone('+977 9841234567')).toBe('+9779841234567');
    expect(normalizeCustomerPhone('9771234567')).toBe('+9779771234567');
  });

  it('removes a pasted country code before editing the local number', () => {
    expect(sanitizePhoneInput('+977 9841234567')).toBe('9841234567');
    expect(sanitizePhoneInput('9771234567')).toBe('9771234567');
  });

  it('rejects numbers outside the backend customer phone format', () => {
    expect(normalizeCustomerPhone('981234567')).toBeNull();
    expect(normalizeCustomerPhone('9512345678')).toBeNull();
  });
});
