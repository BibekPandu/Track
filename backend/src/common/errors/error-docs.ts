import { errorCatalog } from './error-catalog.js';

/** Renders docs/ERROR_CODES.md from the catalog. `npm run docs:errors` writes it; a test checks it is current. */
export function renderErrorCodesMarkdown(): string {
  const rows = Object.entries(errorCatalog)
    .sort(([a, x], [b, y]) => x.statusCode - y.statusCode || a.localeCompare(b))
    .map(([code, { statusCode, message }]) => `| \`${code}\` | ${statusCode} | ${message} |`);
  return [
    '# Error codes',
    '',
    'Generated from `backend/src/common/errors/error-catalog.ts` by `npm run docs:errors`. Do not edit by hand.',
    'The response shape is described in [API_CONVENTIONS.md](API_CONVENTIONS.md).',
    '',
    '| Code | HTTP status | Default message |',
    '| --- | --- | --- |',
    ...rows,
    '',
  ].join('\n');
}
