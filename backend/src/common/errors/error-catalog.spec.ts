import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { authErrorCodes } from './auth.codes.js';
import { errorCatalog } from './error-catalog.js';
import { renderErrorCodesMarkdown } from './error-docs.js';
import { otpErrorCodes } from './otp.codes.js';
import { systemErrorCodes } from './system.codes.js';

const sources = { system: systemErrorCodes, auth: authErrorCodes, otp: otpErrorCodes };

describe('error catalog', () => {
  it('has no code defined in two files (a spread would silently overwrite it)', () => {
    const total = Object.values(sources).reduce((sum, codes) => sum + Object.keys(codes).length, 0);
    expect(Object.keys(errorCatalog)).toHaveLength(total);
  });

  it.each(Object.entries(errorCatalog))('%s has a valid status and a sentence for a person', (code, entry) => {
    expect(code).toMatch(/^[A-Z][A-Z0-9_]+$/);
    expect(entry.statusCode).toBeGreaterThanOrEqual(400);
    expect(entry.statusCode).toBeLessThan(600);
    expect(entry.message).toMatch(/^[A-Z].*\.$/);
  });

  it('keeps docs/ERROR_CODES.md in step (run `npm run docs:errors` to update it)', () => {
    const file = resolve(import.meta.dirname, '../../../../docs/ERROR_CODES.md');
    expect(readFileSync(file, 'utf8')).toBe(renderErrorCodesMarkdown());
  });
});
