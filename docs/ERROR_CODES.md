# Error codes

Generated from `backend/src/common/errors/error-catalog.ts` by `npm run docs:errors`. Do not edit by hand.
The response shape is described in [API_CONVENTIONS.md](API_CONVENTIONS.md).

| Code | HTTP status | Default message |
| --- | --- | --- |
| `CURRENT_PASSWORD_INVALID` | 400 | The current password is incorrect. |
| `MALFORMED_JSON` | 400 | The request body is not valid JSON. |
| `OTP_ALREADY_USED` | 400 | This verification has already been used. |
| `OTP_EXPIRED` | 400 | The code has expired. Request a new one. |
| `OTP_INVALID` | 400 | The code is incorrect. |
| `PASSWORD_MUST_DIFFER` | 400 | The new password must be different. |
| `PASSWORD_TOO_WEAK` | 400 | The password does not meet the requirements. |
| `VALIDATION_ERROR` | 400 | Request validation failed. |
| `INVALID_CREDENTIALS` | 401 | Incorrect login details. Check them and try again. |
| `TOKEN_INVALID` | 401 | Your session has expired. Please sign in again. |
| `CSRF_ORIGIN_REJECTED` | 403 | This request was blocked for your safety. Reload the page and try again. |
| `FORBIDDEN` | 403 | You are not allowed to do this. |
| `PERMISSION_FORBIDDEN` | 403 | You do not have permission to do this. |
| `NOT_FOUND` | 404 | Resource not found. |
| `ROUTE_NOT_FOUND` | 404 | Route not found. |
| `CONFLICT` | 409 | This conflicts with data that already exists. |
| `PHONE_ALREADY_REGISTERED` | 409 | This phone number is already registered. |
| `PAYLOAD_TOO_LARGE` | 413 | The request body is too large. |
| `UNSUPPORTED_CONTENT_ENCODING` | 415 | This Content-Encoding is not supported. |
| `OTP_COOLDOWN` | 429 | Please wait before requesting another code. |
| `OTP_DAILY_LIMIT` | 429 | Daily code limit reached. Try again tomorrow. |
| `OTP_TOO_MANY_ATTEMPTS` | 429 | Too many attempts. Request a new code. |
| `RATE_LIMITED` | 429 | Too many requests. Please wait a moment and try again. |
| `INTERNAL_ERROR` | 500 | Something went wrong on our side. Please try again. |
| `SERVICE_UNAVAILABLE` | 503 | The service is temporarily unavailable. Please try again shortly. |
