// Writes docs/ERROR_CODES.md from the error catalog. Run from the repo root: npm run docs:errors
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderErrorCodesMarkdown } from '../src/common/errors/error-docs.js';

const target = resolve(import.meta.dirname, '../../docs/ERROR_CODES.md');
writeFileSync(target, renderErrorCodesMarkdown());
console.log(`Wrote ${target}`);
