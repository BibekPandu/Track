// Errors every endpoint can produce. Each entry is { statusCode, message }; the message is
// written to be shown to a person as is (for example in a toast), so it ends with a period.
export const systemErrorCodes = {
  VALIDATION_ERROR: { statusCode: 400, message: 'Request validation failed.' },
  MALFORMED_JSON: { statusCode: 400, message: 'The request body is not valid JSON.' },
  PAYLOAD_TOO_LARGE: { statusCode: 413, message: 'The request body is too large.' },
  UNSUPPORTED_CONTENT_ENCODING: { statusCode: 415, message: 'This Content-Encoding is not supported.' },
  NOT_FOUND: { statusCode: 404, message: 'Resource not found.' },
  ROUTE_NOT_FOUND: { statusCode: 404, message: 'Route not found.' },
  CONFLICT: { statusCode: 409, message: 'This conflicts with data that already exists.' },
  RATE_LIMITED: { statusCode: 429, message: 'Too many requests. Please wait a moment and try again.' },
  INTERNAL_ERROR: { statusCode: 500, message: 'Something went wrong on our side. Please try again.' },
  SERVICE_UNAVAILABLE: {
    statusCode: 503,
    message: 'The service is temporarily unavailable. Please try again shortly.',
  },
} as const;
