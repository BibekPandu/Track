export const authErrorCodes = {
  INVALID_CREDENTIALS: {
    statusCode: 401,
    message: 'Incorrect login details. Check them and try again.',
  },
  TOKEN_INVALID: { statusCode: 401, message: 'Your session has expired. Please sign in again.' },
  FORBIDDEN: { statusCode: 403, message: 'You are not allowed to do this.' },
  PERMISSION_FORBIDDEN: { statusCode: 403, message: 'You do not have permission to do this.' },
  CSRF_ORIGIN_REJECTED: {
    statusCode: 403,
    message: 'This request was blocked for your safety. Reload the page and try again.',
  },
  CURRENT_PASSWORD_INVALID: { statusCode: 400, message: 'The current password is incorrect.' },
  PASSWORD_MUST_DIFFER: { statusCode: 400, message: 'The new password must be different.' },
  PASSWORD_TOO_WEAK: { statusCode: 400, message: 'The password does not meet the requirements.' },
  PHONE_ALREADY_REGISTERED: { statusCode: 409, message: 'This phone number is already registered.' },
} as const;
