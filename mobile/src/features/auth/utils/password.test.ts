import { describe, expect, it } from 'vitest';
import { getPasswordError } from './password';

describe('getPasswordError', () => {
  it('matches the backend minimum length and letter/number requirements', () => {
    expect(getPasswordError('Abc1234')).toBe('Use at least 8 characters.');
    expect(getPasswordError('Abcdefgh')).toBe('Include at least one letter and one number.');
    expect(getPasswordError('12345678')).toBe('Include at least one letter and one number.');
    expect(getPasswordError('Abcdef12')).toBeNull();
  });

  it('enforces the backend maximum password length', () => {
    expect(getPasswordError(`${'a'.repeat(127)}1`)).toBeNull();
    expect(getPasswordError(`${'a'.repeat(128)}1`)).toBe('Use no more than 128 characters.');
  });

  it('accepts Unicode letters and numbers like the backend policy', () => {
    expect(getPasswordError('नमस्ते१२३४')).toBeNull();
  });
});
