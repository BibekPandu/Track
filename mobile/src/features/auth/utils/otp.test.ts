import { describe, expect, it } from 'vitest';
import { sanitizeOtpCode } from './otp';

describe('OTP code input', () => {
  it('keeps six digits pasted with spaces or separators', () => {
    expect(sanitizeOtpCode('123 456')).toBe('123456');
    expect(sanitizeOtpCode('Your code is 123-456')).toBe('123456');
  });

  it('limits input to six digits and ignores non-digits', () => {
    expect(sanitizeOtpCode('12a34b567')).toBe('123456');
    expect(sanitizeOtpCode('')).toBe('');
  });
});
