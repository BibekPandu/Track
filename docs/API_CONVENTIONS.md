# API conventions

The one description of how the Track API answers. The code is in `backend/src/common/` (`envelope/`, `errors/`, `pagination/`, `http/`). Error codes are listed in [ERROR_CODES.md](ERROR_CODES.md), which is generated from the catalog.

Base path: `/api/v1`. Health check: `GET /health/live` (no prefix, still wrapped).

## Success

Every successful response has this shape:

```json
{
  "success": true,
  "statusCode": 200,
  "statusName": "OK",
  "message": "Logged in successfully.",
  "data": { },
  "meta": { }
}
```

| Field | Meaning |
| --- | --- |
| `success` | Always `true` |
| `statusCode` / `statusName` | The HTTP status and its name. They always match the real response status |
| `message` | A sentence for a person, ready for a toast. Set per route with `@ResponseMessage('…')`, otherwise a default by method (GET "Fetched successfully.", PATCH "Updated successfully.", DELETE "Deleted successfully.", POST 201 "Created successfully.") |
| `data` | The result. An object, an array for a list, or `{}` when there is nothing to return |
| `meta` | Only on lists: `{ page, pageSize, total, totalPages }` |

Status codes in use: `200` (including actions such as login), `201` (created), `202` (accepted, for example a code that was sent).

## Errors

Every error has this shape, whatever caused it:

```json
{
  "success": false,
  "statusCode": 400,
  "statusName": "Bad Request",
  "code": "VALIDATION_ERROR",
  "message": "Request validation failed.",
  "details": { "fields": [{ "field": "email", "message": "Email must be a valid email address" }] },
  "requestId": "0b5d6f0e-6d63-4a3b-9c1f-2f7a0c7b1c11",
  "timestamp": "2026-12-18T04:00:00.000Z",
  "path": "/api/v1/auth/login"
}
```

| Field | Meaning |
| --- | --- |
| `code` | A stable string from the catalog. Programs switch on this, never on `message` |
| `message` | A sentence for a person, ready for a toast. Never contains internal details |
| `details` | `null`, except: `{ fields: [{ field, message }] }` for `VALIDATION_ERROR`, and `{ hint }` in development only |
| `requestId` | Also sent as the `x-request-id` header. The same id is in the server log line for this request |
| `path` | The route, without the query string |

How a client should treat the status:

| Status | What it means | What the dashboard does |
| --- | --- | --- |
| `400` | The input is wrong. For `VALIDATION_ERROR`, `details.fields` says which inputs | Show each field message under its input |
| `401` | `TOKEN_INVALID`: the session is missing or expired | Refresh once, then go to sign in |
| `403` | Not allowed (`PERMISSION_FORBIDDEN`, `CSRF_ORIGIN_REJECTED`) | Toast the message |
| `404`, `409` | Missing or conflicting data | Toast the message |
| `429` | Too many requests or codes. `Retry-After` is sent for rate limits | Toast the message |
| `500`, `503` | Not the caller's fault. `503 SERVICE_UNAVAILABLE` also covers a stopped database | Toast the message and the `requestId` |

Development only: when the database is unreachable the response carries `details.hint` ("The database is unreachable. Start it with: npm run db:up"). Production never sends a hint, and no response ever contains a host, port, connection string or stack.

## Validation

Input is validated by DTO classes through one global pipe. Unknown properties are rejected, and each problem becomes one `details.fields` entry with a dotted path for nested input (`address.line`) and a short message ("Password is required", "Role is not allowed").

## Headers and cookies

- `x-request-id`: sent on every response. If the caller sends a safe value (8 to 64 letters, digits, `.`, `_`, `-`) it is reused.
- `Authorization: Bearer <accessToken>` for protected routes.
- Refresh token: HttpOnly cookie `track_rt` (path `/api/v1/auth`) for browsers, or the `X-Refresh-Token` header for mobile.

## Adding something new

1. New error: add it to a `<feature>.codes.ts` (or the nearest existing file) with its HTTP status and a sentence ending in a period, spread that file in `error-catalog.ts`, then run `npm run docs:errors`. A test fails if `ERROR_CODES.md` is out of date.
2. Throw it with `new ApiException('CODE')`. Pass `{ message }` only to name a specific rule, and `{ details }` for field problems.
3. New route: return the data and set `@ResponseMessage('…')` when the default sentence is not good enough. For a list, return `new PaginatedResult(items, { page, pageSize, total })`.
4. Never return a database record, and never throw a bare `Error` or `HttpException` for something a client should react to.
