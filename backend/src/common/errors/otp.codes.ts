export const otpErrorCodes = {
  OTP_INVALID: { statusCode: 400, message: 'The code is incorrect.' },
  OTP_EXPIRED: { statusCode: 400, message: 'The code has expired. Request a new one.' },
  OTP_ALREADY_USED: { statusCode: 400, message: 'This verification has already been used.' },
  OTP_TOO_MANY_ATTEMPTS: { statusCode: 429, message: 'Too many attempts. Request a new code.' },
  OTP_COOLDOWN: { statusCode: 429, message: 'Please wait before requesting another code.' },
  OTP_DAILY_LIMIT: { statusCode: 429, message: 'Daily code limit reached. Try again tomorrow.' },
} as const;
