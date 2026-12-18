import type { ValidationError } from 'class-validator';

export interface FieldError {
  /** Dotted path of the input, for example `address.line`. */
  field: string;
  message: string;
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** `deviceName` becomes `Device name`. */
export function humanizeField(property: string): string {
  const words = property.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Rewrites class-validator's wording into short, friendly sentences (no trailing period). */
export function normalizeFieldMessage(raw: string, path: string): string {
  const property = path.split('.').pop() ?? path;
  let message = raw.trim();

  // Drop the field name class-validator puts first, then put back a readable label.
  const leading = new RegExp(`^(?:${escapeRegExp(path)}|${escapeRegExp(property)})\\s+`);
  if (leading.test(message)) message = `${humanizeField(property)} ${message.replace(leading, '')}`;

  message = message
    .replace(/\b(?:is|must be)\s+longer than or equal to\s+(\d+)\s+characters?/i, 'must be at least $1 characters')
    .replace(/\b(?:is|must be)\s+shorter than or equal to\s+(\d+)\s+characters?/i, 'must be at most $1 characters')
    .replace(/\b(?:is|must be)\s+greater than or equal to\s+(\d+)/i, 'must be at least $1')
    .replace(/\b(?:is|must be)\s+less than or equal to\s+(\d+)/i, 'must be at most $1')
    .replace(/\bshould not be empty\b/i, 'is required');
  return message.charAt(0).toUpperCase() + message.slice(1);
}

/** Flattens a class-validator error tree into `{ field, message }` entries, keeping nested paths. */
export function normalizeValidationErrors(errors: ValidationError[], parentPath = ''): FieldError[] {
  const result: FieldError[] = [];
  for (const error of errors) {
    const path = parentPath ? `${parentPath}.${error.property}` : error.property;
    for (const [rule, raw] of Object.entries(error.constraints ?? {})) {
      result.push({
        field: path,
        message: rule === 'whitelistValidation' ? `${humanizeField(error.property)} is not allowed` : normalizeFieldMessage(raw, path),
      });
    }
    if (error.children?.length) result.push(...normalizeValidationErrors(error.children, path));
  }
  return result;
}
