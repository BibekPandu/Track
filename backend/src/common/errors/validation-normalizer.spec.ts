import type { ValidationError } from 'class-validator';
import { humanizeField, normalizeFieldMessage, normalizeValidationErrors } from './validation-normalizer.js';

describe('validation normalizer', () => {
  it('humanizes field names', () => {
    expect(humanizeField('deviceName')).toBe('Device name');
    expect(humanizeField('email')).toBe('Email');
  });

  it.each([
    ['name must be longer than or equal to 2 characters', 'name', 'Name must be at least 2 characters'],
    ['address.line must be shorter than or equal to 100 characters', 'address.line', 'Line must be at most 100 characters'],
    ['deviceName should not be empty', 'deviceName', 'Device name is required'],
    ['email must be a valid email address', 'email', 'Email must be a valid email address'],
    ['code must be 6 digits', 'code', 'Code must be 6 digits'],
  ])('rewrites "%s"', (raw, path, expected) => {
    expect(normalizeFieldMessage(raw, path)).toBe(expected);
  });

  it('flattens nested errors and words the unknown-field rule', () => {
    const errors = [
      { property: 'role', constraints: { whitelistValidation: 'property role should not exist' } },
      {
        property: 'address',
        children: [{ property: 'line', constraints: { isNotEmpty: 'line should not be empty' } }],
      },
    ] as unknown as ValidationError[];
    expect(normalizeValidationErrors(errors)).toEqual([
      { field: 'role', message: 'Role is not allowed' },
      { field: 'address.line', message: 'Line is required' },
    ]);
  });
});
