# Errors and responses: plan

Status: **proposal, nothing implemented yet.** Written 2026-12-18 after studying doodle-dough's backend (`common/errors`, `common/envelope`) and its docs.

Goal: every endpoint, now and in later phases (orders, menu, staff, mobile), answers in one predictable shape, with an error message a person can act on and a stable code a program can switch on. Build the system once, in `common/`, so a new feature only adds codes and never touches the machinery.

## 1. What happened (the 500 you pasted)

The dashboard showed `INTERNAL_ERROR` / "Something went wrong." The real cause was **the database was not running** (`ECONNREFUSED` on `localhost:5433`: Docker Desktop was stopped). Prisma threw a connection error, and our filter treats every unknown error as a generic 500.

Three things are wrong, and the plan fixes all three:

| Problem | Today | Target |
| --- | --- | --- |
| A stopped database looks like a bug | `500 INTERNAL_ERROR`, "Something went wrong." | `503 SERVICE_UNAVAILABLE`, "Service is temporarily unavailable.", plus a development-only hint: "Database is unreachable. Start it with `npm run db:up`." |
| The server log has no usable line | A long Prisma stack | One line with request id, route and the real cause (`database unreachable`), stack kept for real bugs only |
| The client cannot report the problem | No id in the response | `requestId` in the body and in the `x-request-id` header, so a screenshot is enough to find the log line |

Not a code bug, so no code change is needed to get running again: start Docker Desktop, then `npm run db:up`.

## 2. What doodle-dough does (read from its code, not its docs)

Its docs (`docs/api-conventions.md`) are **out of date** against its code: the doc shows plain success bodies and `details: {}`, while the code wraps success and uses `details: null`. We follow the code and keep one document that is checked against ours.

**Success** (`EnvelopeInterceptor`):

```json
{ "success": true, "statusCode": 200, "statusName": "OK", "message": "Fetched successfully.", "data": { }, "meta": { } }
```

- `message` defaults by method (GET "Fetched successfully.", POST 201 "Created successfully.", PATCH "Updated successfully.", DELETE "Deleted successfully.") and can be set per route with `@ResponseMessage()`.
- Empty result is `data: {}`. A list uses `PaginatedResult`: `data` is the array and `meta` carries paging.
- `@SkipEnvelope()` opts a route out (health checks, file downloads).

**Error** (`StandardHttpExceptionFilter`):

```json
{
  "success": false, "statusCode": 401, "statusName": "Unauthorized",
  "code": "TOKEN_INVALID", "message": "Token is invalid.",
  "details": null, "requestId": "…", "timestamp": "2026-12-18T04:00:00.000Z", "path": "/api/v1/auth/me"
}
```

- One **catalog** of codes, split by domain (`auth.codes.ts`, `otp.codes.ts`, `system.codes.ts`, …), each entry `{ statusCode, message }`, merged into `error-catalog.ts`. Each codes file has its own test.
- Code throws `new ApiException('CODE', { message?, details? })`. An unknown code becomes `500 INTERNAL_ERROR`, so a typo cannot ship a made-up code.
- Validation: `message` is always "Request validation failed." and the field problems are in `details.fields: [{ field, message }]`, with nested paths like `address.line` and friendly wording ("must be at least 3 characters").
- 5xx messages never leak internals. 5xx are logged as errors with the stack, 4xx as one warning line.
- Prisma `P2025` becomes 404 and `P2002` becomes 409. Body-parser errors become `MALFORMED_JSON`, `PAYLOAD_TOO_LARGE` and `UNSUPPORTED_CONTENT_ENCODING`. Unknown routes become `ROUTE_NOT_FOUND`.

**Gaps in doodle-dough that we should not copy:** a stopped database is still a generic 500 (its `SERVICE_UNAVAILABLE` code exists but nothing maps to it), no development hint, and the request id is made up inside the filter when no header arrives, so it never matches the logs.

## 3. Where we stand

| Piece | Ours today | Doodle-dough |
| --- | --- | --- |
| Success body | `{ data, message }` | `{ success, statusCode, statusName, message, data, meta? }` |
| Error body | `{ error, message }` | `{ success, statusCode, statusName, code, message, details, requestId, timestamp, path }` |
| Codes | One inline list in `app-error.ts`, 13 entries | Catalog files per domain, guarded against typos |
| Validation errors | Messages joined into one string | `details.fields[{ field, message }]` |
| Database down, bad JSON, big body, unknown route | Generic 500 or 400 | Mapped (except database down) |
| Request id | None | Header or random, not matching logs |
| Pagination | None yet | `PaginatedResult` with `meta` |

## 4. Decisions

**D1. Which shape? Recommended: doodle-dough's, as in section 2.** It gives forms per-field errors, gives support a request id, and gives mobile a stable `code`. It replaces the `{ data, message }` and `{ error, message }` shapes written in `docs/PLAN.md` section 2, which has too little for forms and support. Cost: update the dashboard client and the 36 e2e tests once.

**D2. Pagination.** Doodle-dough pages with `page` and `pageSize`. `docs/PLAN.md` says cursor. Recommended: **page and pageSize for admin tables** (a dashboard needs page numbers and a total), and add cursor only for a mobile feed that needs it. `meta` is the same envelope either way.

**D3. Keep `statusName`?** Recommended: yes, to match doodle-dough exactly. It costs nothing and keeps any future shared client compatible.

## 5. The design

### 5.1 Layout (all in `backend/src/common/`, no feature knowledge)

```text
common/
├── errors/
│   ├── error-catalog.ts          merges every *.codes.ts, exports ErrorCode
│   ├── system.codes.ts           VALIDATION_ERROR, NOT_FOUND, ROUTE_NOT_FOUND, RATE_LIMITED,
│   │                             INTERNAL_ERROR, SERVICE_UNAVAILABLE, MALFORMED_JSON,
│   │                             PAYLOAD_TOO_LARGE, UNSUPPORTED_CONTENT_ENCODING, CONFLICT
│   ├── auth.codes.ts             moved from app-error.ts (INVALID_CREDENTIALS, TOKEN_INVALID, …)
│   ├── otp.codes.ts              moved from app-error.ts
│   ├── api-exception.ts          replaces AppError
│   ├── error-mapper.ts           Prisma, driver and parser errors to ApiException (table in 5.3)
│   ├── validation-normalizer.ts  class-validator tree to details.fields
│   └── exception.filter.ts       builds the error body, logs by severity
├── envelope/
│   ├── envelope.interceptor.ts   builds the success body
│   ├── response-message.decorator.ts
│   └── skip-envelope.decorator.ts
├── pagination/paginated-result.ts
└── http/request-id.middleware.ts  sets x-request-id on request and response
```

A feature adds `<feature>.codes.ts` and one line in `error-catalog.ts`. That is the whole cost of a new error.

### 5.2 Rules for feature code

1. Client-visible errors are thrown as `ApiException('CODE')`. Never a bare `Error`, never `HttpException` with a free-text message.
2. Never put a database record in a response (already a rule in `backend/AGENTS.md`); return a response DTO.
3. Add the code to the catalog first, with its HTTP status and default message. A per-call `message` override is for rare cases (for example a field name).
4. One success message per route when the default is not good enough: `@ResponseMessage('Logged in successfully.')`.
5. Lists return `new PaginatedResult(items, { page, pageSize, total })`.

### 5.3 Error mapping table (the filter and `error-mapper.ts`)

| Raised | Becomes | Notes |
| --- | --- | --- |
| `ApiException` | its catalog status and code | `details` passed through |
| Validation failure | `400 VALIDATION_ERROR` | `details.fields` filled; unknown properties named |
| Database unreachable: Prisma `P1001`, `P1002`, `P1008`, `P1017`, initialization errors, `ECONNREFUSED`, `ETIMEDOUT`, pool timeout | **`503 SERVICE_UNAVAILABLE`** | Log one line with the cause. In development only, `details.hint` says how to start the database. Never include a connection string |
| `P2025` record missing | `404 NOT_FOUND` | |
| `P2002` unique violation | `409 CONFLICT` (or the code the caller names) | Field name in `details.fields` |
| `P2003` foreign key | `409 CONFLICT` | |
| `P2034` transaction conflict | `409 CONFLICT` | Safe for the client to retry |
| Malformed JSON, body too large, bad encoding | `400 MALFORMED_JSON`, `413 PAYLOAD_TOO_LARGE`, `415 UNSUPPORTED_CONTENT_ENCODING` | |
| Unknown route | `404 ROUTE_NOT_FOUND` | |
| Throttler | `429 RATE_LIMITED` | Add a `Retry-After` header |
| CSRF check | `403 CSRF_ORIGIN_REJECTED` | Today it is a plain `FORBIDDEN` |
| Anything else | `500 INTERNAL_ERROR` | Generic message, stack and request id in the log only |

Also: `GET /health/ready` (added later with the database check) answers 503 through the same path, so monitoring and the dashboard see the same thing.

### 5.4 Logging

- 5xx: one error line `[requestId] METHOD /path 503 SERVICE_UNAVAILABLE: database unreachable`, stack only for `INTERNAL_ERROR`.
- 4xx: one warning line.
- In development, one access line per request (method, path, status, milliseconds, request id). No bodies, headers, cookies or query strings, ever.

### 5.5 Dashboard (and any later client)

- `ApiError` carries `status`, `code`, `message`, `details` and `requestId`.
- `api.ts` reads the new envelope in one place. Pages never parse bodies.
- Field errors from `details.fields` show under the matching input through Astryx's `status={{ type: 'error', message }}`. The banner shows only errors that belong to no field.
- A 5xx or network failure shows the catalog message and a small "Reference: `<requestId>`" line. When the Next.js proxy cannot reach the backend it returns plain text, so the client keeps a `SERVER_UNAVAILABLE` fallback with the same wording.
- 401 `TOKEN_INVALID` keeps today's behavior: refresh once, then go to sign in.

### 5.6 Documentation, kept honest

- `docs/API_CONVENTIONS.md`: the one place that states both shapes, headers, pagination and rate limits.
- `docs/ERROR_CODES.md`: the code table (code, status, message, when it happens), **generated from the catalog by a script**, so it cannot go stale the way doodle-dough's did. A test fails if the file differs from the generated output.
- `backend/AGENTS.md` gets the five rules from 5.2. `docs/PLAN.md` section 2 gets updated to match the decision in D1.

## 6. Tests

- **Catalog:** every code is unique, has a valid HTTP status and a non-empty message that ends with a period.
- **Filter, table-driven:** one case per row of 5.3, asserting status, code, message and that no internal text leaks.
- **Contract helper** `expectErrorEnvelope(res, status, code)` used by every e2e test, so a drifting shape fails everywhere at once.
- **Database down:** simulated in the test by making `PrismaService` throw the connection error, not by stopping Docker. Asserts 503, the code, the request id header and that the body contains no host or port.
- **Validation:** nested field path, unknown property, trimmed wording.
- **Docs:** the generated `ERROR_CODES.md` matches the committed one.
- The existing 36 e2e tests move to the new shape in the same change.

## 7. Phases

| Phase | What | Result you can see |
| --- | --- | --- |
| 1. Foundation | Catalog files, `ApiException`, new filter and interceptor, request id middleware, error mapper, validation normalizer. Move `AppError` codes into `auth.codes.ts` and `otp.codes.ts` | Every response has the new shape. Stopping the database gives a clear 503 with a request id |
| 2. Client | `ApiError`, `api.ts` on the new envelope, per-field errors on login, forgot password and account | Wrong input shows under the right field. A down backend says so plainly |
| 3. Tests | Table-driven filter tests, contract helper, migrate the 36 e2e tests, simulated database outage | Tests pass on the new shape |
| 4. Docs | `API_CONVENTIONS.md`, generated `ERROR_CODES.md` with its sync test, `AGENTS.md` rules, `PLAN.md` section 2 | One document describes the whole system |

Phases 1 to 3 change the response shape together, so they should land in one change. Phase 4 can follow.

## 8. Risks

- **Breaking change to the response shape.** Only our own dashboard and tests consume it today, so the cost is small now and grows with every endpoint added later. This is the cheapest moment.
- **`details.hint` must stay development-only.** It is gated on `NODE_ENV === 'development'` and contains fixed text, never anything read from the error.
- **Catalog drift.** Covered by the generated documentation test and the unknown-code fallback.
