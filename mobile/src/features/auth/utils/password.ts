export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

export function getPasswordError(raw: string): string | null {
  const password = raw.normalize('NFC');
  if (password.length < PASSWORD_MIN_LENGTH) return 'Use at least 8 characters.';
  if (password.length > PASSWORD_MAX_LENGTH) return 'Use no more than 128 characters.';
  if (!/\p{L}/u.test(password) || !/\p{N}/u.test(password)) {
    return 'Include at least one letter and one number.';
  }
  return null;
}
