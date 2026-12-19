# Track — Implementation Plan

> Written: 2026-12-17. Update this file when scope or decisions change.
> This document drives all feature work. Build in phase order; do not skip.

---

## 0. Status and decisions (2026-12-17)

Auth and the first dashboard are implemented. Where this section and the older text below disagree, this section is correct.

- **Responses and errors follow doodle-dough's shapes**, not the `{ data, message }` and `{ error, message }` written in section 2. The contract is in [API_CONVENTIONS.md](API_CONVENTIONS.md).
- **Auth follows doodle-dough**: `@nestjs/jwt` with a custom global guard, and Argon2id instead of bcrypt.
- **Password recovery uses a 6-digit code** (request, verify, reset) instead of an email link. There is no `PasswordResetToken` table; codes live in `otp_requests`.
- **Customer signup is implemented**, not stubbed with 501.
- **Roles are a table** (`ADMIN`, `STAFF`, `CUSTOMER`) with a `permissions` array, instead of an enum.
- **Astryx is on npm** and the dashboard uses it directly. Section 8's Tailwind look-alike is not needed.
- **The dashboard calls the API through a Next.js rewrite** (`/api/v1/*`), so the refresh cookie is first-party.
- **Refresh tokens last 30 days**, as in doodle-dough.
- **Not built yet**: a real SMS gateway and SMTP provider (codes are printed to the backend log, and the backend refuses to start in production until one is added), Swagger, staff management screens.

---

## 1. What we are building

**Track** is an admin dashboard backed by a NestJS 12 API and a Next.js 16 frontend.

The backend is designed **API-first**: it serves the dashboard today and will serve a mobile
app (or any other client) in the future without requiring backend changes. Every auth and data
endpoint works over plain HTTP + JSON with a Bearer token. No web-only assumptions are baked
into the API layer.

The dashboard consumes the same API a mobile app would. The only web-specific behavior is the
`HttpOnly` refresh-token cookie, which is an optional convenience — mobile clients use the
`refreshToken` field in the JSON response body instead and store it themselves (Keychain / Keystore).
Both paths are supported from day one.

---

## 2. API-first design principles

These rules apply to every endpoint, forever.

| Principle | Rule |
|---|---|
| Transport | JSON over HTTPS. No server-rendered HTML from the API. |
| Auth | Bearer JWT in `Authorization` header. All clients use this. |
| Refresh token (web) | Also set as `HttpOnly; SameSite=Lax` cookie on `/api/v1/auth` paths — dashboard reads from cookie automatically. |
| Refresh token (mobile) | Also returned in the JSON body as `refreshToken`. Mobile stores it in Keychain/Keystore and sends it in the `X-Refresh-Token` header on `POST /api/v1/auth/refresh`. |
| Versioning | URI versioning: `/api/v1/…`. Never break `v1`; add `v2` when a breaking change is needed. |
| Errors | Uniform envelope with a stable `code`, a `message` for people, `details.fields` for forms and a `requestId` (see [API_CONVENTIONS.md](API_CONVENTIONS.md)). |
| Pagination | Cursor-based for all lists. `{ data: [], nextCursor, total }`. |
| Response envelope | `{ success, statusCode, statusName, message, data, meta? }` for success (see [API_CONVENTIONS.md](API_CONVENTIONS.md)). |
| CORS | Explicit allow-list. Dashboard origin in CORS + CSRF trusted origins. Mobile apps are not browsers and need neither. |
| Swagger | Auto-generated at `/api` (dev only). One source of truth for mobile and web teams. |

---

## 3. User model — two separate account types

The backend supports two distinct user populations from day one, even though only the
admin dashboard is built in this phase.

| Account type | Identifier | Auth method | Who uses it |
|---|---|---|---|
| **Admin** | Email | Email + password | Dashboard (web) |
| **Customer** | Phone (E.164) | Phone + password, OTP signup | Mobile app (future) |

They live in **one** `users` table, distinguished by `role`. This matches the doodle-dough
pattern exactly. A customer cannot log in with email; an admin cannot log in with phone. The
`LoginService` enforces this split — the endpoint itself accepts either field and routes
internally.

---

## 4. Docker — database

The compose file at `docker/compose.yml` is already correct. No changes needed.

```powershell
# From the repo root
npm run db:up     # starts track-postgres on host port 5433
npm run db:down   # stops it
```

| Variable | Value |
|---|---|
| `POSTGRES_USER` | `track` |
| `POSTGRES_PASSWORD` | `track` |
| `POSTGRES_DB` | `track` |
| Host port | `5433` |

`backend/.env` (never committed):

```dotenv
DATABASE_URL=postgresql://track:track@localhost:5433/track
DIRECT_URL=postgresql://track:track@localhost:5433/track
```

---

## 5. Database schema (Prisma)

File: `backend/prisma/schema.prisma`. All rules from `backend/DATABASE.md` apply.

### 5.1 Enums

```prisma
enum UserRole {
  CUSTOMER
  ADMIN
  SUPER_ADMIN

  @@map("user_role")
}
```

### 5.2 `User`

Holds both admins (email) and future customers (phone). Fields not relevant to a role are
nullable — a customer has no email; an admin has no phone.

```prisma
model User {
  id                  String    @id @default(dbgenerated("uuidv7()")) @db.Uuid
  // Exactly one of email / phone is set, enforced at the service layer.
  email               String?   @unique
  phone               String?   @unique
  passwordHash        String    @map("password_hash")
  name                String
  role                UserRole  @default(CUSTOMER)
  isActive            Boolean   @default(true)   @map("is_active")
  tokenVersion        Int       @default(0)      @map("token_version")
  failedLoginAttempts Int       @default(0)      @map("failed_login_attempts")
  lockUntil           DateTime? @map("lock_until")        @db.Timestamptz(3)
  createdAt           DateTime  @default(now())  @map("created_at") @db.Timestamptz(3)
  updatedAt           DateTime  @updatedAt       @map("updated_at") @db.Timestamptz(3)

  sessions            Session[]
  passwordResets      PasswordResetToken[]

  @@map("users")
}
```

### 5.3 `Session`

One row per active device/browser. Used by both web and mobile.

```prisma
model Session {
  id          String    @id @default(dbgenerated("uuidv7()")) @db.Uuid
  userId      String    @map("user_id")    @db.Uuid
  // Stored as sha256(rawRefreshToken). Never the raw token.
  refreshHash String    @unique @map("refresh_hash")
  revokedAt   DateTime? @map("revoked_at") @db.Timestamptz(3)
  expiresAt   DateTime  @map("expires_at") @db.Timestamptz(3)
  ip          String?
  userAgent   String?   @map("user_agent")
  // "iPhone 15 — Safari" or "Chrome on Windows" — set by the client, displayed in session list
  deviceName  String?   @map("device_name")
  createdAt   DateTime  @default(now())   @map("created_at") @db.Timestamptz(3)

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("sessions")
}
```

### 5.4 `PasswordResetToken`

Used by both admin (email link) and future customer (OTP-based reset).

```prisma
model PasswordResetToken {
  id        String    @id @default(dbgenerated("uuidv7()")) @db.Uuid
  userId    String    @map("user_id") @db.Uuid
  // sha256(rawToken). Never the raw token.
  tokenHash String    @unique @map("token_hash")
  expiresAt DateTime  @map("expires_at") @db.Timestamptz(3)
  usedAt    DateTime? @map("used_at")    @db.Timestamptz(3)
  createdAt DateTime  @default(now())   @map("created_at") @db.Timestamptz(3)

  @@index([userId])
  @@map("password_reset_tokens")
}
```

### 5.5 Migration

```powershell
# From the repo root
npm run db:migrate -- --name init_auth
npm run db:generate
```

---

## 6. Seed data

File: `backend/prisma/seed.ts`. Run with `npm run db:seed` (wire into `package.json`).

| Field | Value |
|---|---|
| Email | `admin@gmail.com` |
| Password (plain) | `Admin@123456` |
| Name | `Track Admin` |
| Role | `SUPER_ADMIN` |

Seed hashes the password with bcrypt (12 rounds). Running twice is safe (upsert on `email`).

---

## 7. Backend — NestJS auth module

Follows `backend/AGENTS.md` sections 5–6 and the doodle-dough `AuthModule` pattern.
Every endpoint works for both web and mobile unless stated otherwise.

### 7.1 Module layout

```
backend/src/modules/
├── auth/
│   ├── auth.module.ts
│   ├── constants/
│   │   └── auth.constants.ts         LOCKOUT_THRESHOLD, APP_DUMMY_HASH token
│   ├── decorators/
│   │   └── current-user.decorator.ts @CurrentUser() — reads req.user
│   ├── guards/
│   │   ├── jwt-auth.guard.ts         global APP_GUARD; Bearer header
│   │   └── public.decorator.ts       @Public() opt-out
│   ├── login/
│   │   ├── login.controller.ts
│   │   ├── login.dto.ts
│   │   └── login.service.ts
│   ├── logout/
│   │   ├── logout.controller.ts
│   │   └── logout.service.ts
│   ├── refresh/
│   │   ├── refresh.controller.ts
│   │   └── refresh.service.ts
│   ├── recovery/
│   │   ├── recovery.controller.ts
│   │   ├── recovery.dto.ts
│   │   └── recovery.service.ts
│   ├── password/
│   │   ├── password.controller.ts
│   │   ├── password.dto.ts
│   │   └── password.service.ts
│   └── session/
│       ├── session.repository.ts
│       ├── session.service.ts
│       └── token.service.ts
└── users/
    ├── users.module.ts
    ├── users.controller.ts           GET /api/v1/auth/me
    ├── users.repository.ts
    └── users.service.ts
```

### 7.2 Endpoint catalogue

All endpoints under `/api/v1/auth/`. All `@Public()` unless marked **[Auth]**.

#### Login
| Method | Path | Body | Success | Notes |
|---|---|---|---|---|
| `POST` | `/login` | `{ email?, phone?, password, deviceName? }` | `200` access token + user | Either `email` (admin) or `phone` (customer); never both |

**Success `200` response body — identical for web and mobile:**
```json
{
  "data": {
    "accessToken": "<jwt>",
    "refreshToken": "<opaque>",
    "expiresIn": 900,
    "user": { "id": "…", "email": "admin@gmail.com", "name": "Track Admin", "role": "SUPER_ADMIN" }
  },
  "message": "Logged in successfully."
}
```
Web: `refreshToken` is also written to an `HttpOnly` cookie (the JSON field is still present).
Mobile: reads `refreshToken` from the JSON body and stores it securely.

#### Token refresh
| Method | Path | Source of refresh token | Notes |
|---|---|---|---|
| `POST` | `/refresh` | Cookie **or** `X-Refresh-Token` header | Rotates token; returns new `accessToken` + `refreshToken` |

The endpoint checks the cookie first, then the header. Mobile sends the header.

#### Logout
| Method | Path | Auth | Notes |
|---|---|---|---|
| `POST` | `/logout` | **[Auth]** | Revokes session, clears cookie (web). Mobile discards its stored token. |

#### Current user
| Method | Path | Auth | Notes |
|---|---|---|---|
| `GET` | `/me` | **[Auth]** | Returns the authenticated user's profile. Used by both clients to validate a stored token on app start. |

#### Forgot-password — admin (email link)
| Method | Path | Body | Notes |
|---|---|---|---|
| `POST` | `/forgot-password/request` | `{ email }` | Always `200`. Sends a reset link to email if found. |
| `POST` | `/forgot-password/reset` | `{ token, newPassword }` | Verifies token, resets password, revokes all sessions. |

#### Forgot-password — customer / mobile (OTP, future)
The same recovery controller will also accept `{ phone }` on `/forgot-password/request`.
When `phone` is given the service sends an SMS OTP instead of an email link, issues a
short-lived `resetToken` JWT after OTP verification, and the client calls `/forgot-password/reset`
with `{ resetToken, newPassword }`. The endpoint shape is the same — the service routes
internally. **This path is not wired in Phase 1 (no SMS provider yet) but the DTO and
service branch are written so it only needs an SMS adapter later.**

#### Signup — customer / mobile (OTP, future)
| Method | Path | Body | Notes |
|---|---|---|---|
| `POST` | `/signup/request-otp` | `{ phone }` | Sends OTP to phone. Future. |
| `POST` | `/signup/verify-otp` | `{ phone, code }` | Verifies OTP, returns `signupToken`. Future. |
| `POST` | `/signup` | `{ signupToken, name, password }` | Creates customer account, returns access + refresh. Future. |

These endpoints are stubbed (registered, return `501 Not Implemented`) in Phase 1 so the
Swagger spec is complete and mobile development can start against it immediately.

#### Change password
| Method | Path | Auth | Body | Notes |
|---|---|---|---|---|
| `POST` | `/password/change` | **[Auth]** | `{ currentPassword, newPassword }` | Works for any role. Revokes all other sessions. |

### 7.3 Security

| Concern | Implementation |
|---|---|
| Password hashing | bcrypt, 12 rounds |
| Timing attack on unknown identifier | Verify against a pre-generated dummy hash on every unknown-user path |
| Brute-force lockout | 5 consecutive failures → 15-min lock; counter clears on success |
| Access JWT | 15-min TTL, `HS256`, `JWT_SECRET` from env |
| Refresh token | 7-day TTL, stored as `sha256(token)` in `sessions.refresh_hash`, rotated on each `/refresh` call |
| CSRF | `app.enableCsrfProtection({ trustedOrigins: ['http://localhost:3001'] })` — only needed by browsers, transparent to mobile |
| Rate limiting | `@nestjs/throttler`: 5/min on `/login`; 3/min on `/forgot-password/request`; 10/min on `/refresh` |
| CORS | Allow-list: `http://localhost:3001` (dashboard). Mobile apps bypass CORS entirely (not a browser). |
| Swagger in production | Only served in non-production (`NODE_ENV !== 'production'`). |

### 7.4 New environment variables (`backend/.env.example`)

```dotenv
# Auth
JWT_SECRET=change-me-in-production
JWT_EXPIRES_IN=15m
REFRESH_TTL_SECONDS=604800
LOCKOUT_THRESHOLD=5
LOCKOUT_MINUTES=15

# Session cookie (web only — mobile ignores these)
COOKIE_NAME=track_refresh
COOKIE_SECURE=false
COOKIE_SAME_SITE=lax
COOKIE_DOMAIN=

# Email (forgot-password link)
MAIL_HOST=
MAIL_PORT=587
MAIL_USER=
MAIL_PASS=
MAIL_FROM=noreply@track.local

# Frontend URL (used in email link)
FRONTEND_URL=http://localhost:3001

# CORS (comma-separated for multi-origin)
CORS_ORIGINS=http://localhost:3001
```

---

## 8. Design system — Astryx / Atmeta

The dashboard uses **Tailwind CSS 4** (already installed). Because the Astryx npm package
is not publicly available, we build a local component library at `dashboard/src/components/ui/`
that follows Astryx visual tokens.

| Token | Value |
|---|---|
| Font (body) | `Inter` via `next/font/google` |
| Font (headings) | `Inter Display` via `next/font/google` |
| Page background | `bg-neutral-950` |
| Card surface | `bg-white` |
| Primary action | `blue-600`, hover `blue-700` |
| Corner radius | `rounded-xl` cards · `rounded-lg` inputs · `rounded-full` buttons |
| Shadow | `shadow-sm` on cards |
| Motion | `transition-colors duration-150` on all interactive elements |

Components:

| File | Exports |
|---|---|
| `button.tsx` | `<Button variant="primary\|ghost\|danger" size="sm\|md\|lg">` |
| `input.tsx` | `<Input>` with floating label, error state |
| `card.tsx` | `<Card>` · `<CardHeader>` · `<CardBody>` |
| `spinner.tsx` | `<Spinner size="sm\|md">` |
| `badge.tsx` | `<Badge variant="success\|warning\|error\|neutral">` |
| `form-field.tsx` | Label + Input + error message; works with `react-hook-form` |

No Radix, no shadcn — zero extra dependencies.

---

## 9. Dashboard — Next.js auth flow

### 9.1 Route structure

```
dashboard/src/app/
├── (auth)/
│   ├── layout.tsx              Centered card, Astryx background
│   ├── login/page.tsx
│   ├── forgot-password/page.tsx   Step 1: enter email
│   └── reset-password/page.tsx    Step 2: new password (?token= from email link)
└── (dashboard)/
    ├── layout.tsx              Sidebar + topbar; redirect to /login if unauthenticated
    └── page.tsx                Home: stats cards + recent activity stub
```

### 9.2 Pages

| Route | Purpose | Auth |
|---|---|---|
| `/login` | Email + password | No |
| `/forgot-password` | Enter email | No |
| `/reset-password` | New password with URL token | No |
| `/` | Dashboard home | Yes |

### 9.3 Auth state

- `accessToken` lives in memory only (React context / `useRef`). Never `localStorage`, never a JS-readable cookie.
- On app mount: attempt `GET /api/v1/auth/me` with Bearer token from memory. If `401`, call `POST /api/v1/auth/refresh` (cookie is sent automatically by the browser) and retry once. If still `401`, redirect to `/login`.
- `(dashboard)/layout.tsx` guards every protected page.

### 9.4 API client (`dashboard/src/lib/api.ts`)

- Thin `fetch` wrapper.
- Prepends `NEXT_PUBLIC_API_URL`.
- Attaches `Authorization: Bearer <token>`.
- On `401`: one automatic `/refresh` attempt then retry; on second `401` clears state and redirects.
- `credentials: 'include'` so the browser sends the refresh cookie automatically.

### 9.5 Dashboard home

Static layout, no live data yet:
- Topbar: app name, user initial avatar, logout button.
- Stats row: Total Users · Active Sessions · Failed Logins Today · Uptime (placeholder values).
- Recent activity table: 5 static rows (live once audit-log endpoint exists).

---

## 10. Build order (phases)

Each phase ends at passing `npm run build && npm run lint && npm run typecheck`.

### Phase 1 — Database

1. `npm run db:up`.
2. Confirm `backend/.env` points at port 5433.
3. Write Prisma models (section 5).
4. Run migration + generate client.
5. Write and run seed (section 6).

✅ Done when: `npm run db:studio` shows `users` table with the admin seed row.

### Phase 2 — Backend auth (admin paths)

1. Install from repo root:
   ```powershell
   npm install bcrypt @nestjs/jwt @nestjs/throttler --workspace=backend
   npm install -D @types/bcrypt --workspace=backend
   ```
   Record versions in `docs/VERSIONS.md`.
2. Build all auth modules from section 7.1.
3. Add stub `501` responses for all future mobile-only endpoints (signup OTP flow).
4. Register `AuthModule` in `AppModule`.
5. Update `backend/.env.example`.

✅ Done when: `POST /api/v1/auth/login` with `admin@gmail.com` / `Admin@123456` returns `200`
with `accessToken` and `refreshToken` in both the JSON body and the cookie.

### Phase 3 — Dashboard auth UI

1. Remove the default Next.js placeholder page.
2. Build UI component library (section 8).
3. Build `(auth)/` pages: login, forgot-password, reset-password.
4. Build `lib/api.ts` and `AuthProvider`.
5. Wire login form → API → store token → redirect to `/`.

✅ Done when: browser login with correct credentials lands on `/` without a redirect loop.

### Phase 4 — Dashboard home

1. `(dashboard)/layout.tsx` with auth guard and sidebar.
2. `(dashboard)/page.tsx` with stats cards (static).
3. Logout → revoke session → redirect to `/login`.

✅ Done when: logout clears the session and the browser cannot navigate back to `/`.

### Phase 5 — Forgot-password (email)

1. Backend `RecoveryController` + `RecoveryService` (email path, section 7.2).
2. Dashboard forgot-password and reset-password pages.
3. Dev: log reset URL to console when `MAIL_HOST` is unset.

✅ Done when: full two-step email reset works end-to-end in the browser.

---

## 11. What is out of scope (Phase 1)

| Deferred item | Notes |
|---|---|
| Customer / mobile signup | Stubbed `501` endpoints only |
| SMS OTP for password reset | Same — DTO written, service branch present, no SMS adapter |
| User management CRUD | Phase 2 |
| Role-based route guards beyond "must be logged in" | Phase 2 |
| Real email delivery | Console log in dev is sufficient |
| Audit-log UI | Static stub only |
| MFA, social login, passkeys | Not planned |

---

## 12. Mobile readiness checklist

These are **already handled** by the design above. Tick them off when verifying.

- [ ] Every auth endpoint returns `refreshToken` in the JSON body (not only the cookie).
- [ ] `POST /refresh` accepts `X-Refresh-Token` header as well as cookie.
- [ ] No endpoint reads `Origin` or `Referer` as a security check (mobile apps don't send them).
- [ ] Error codes are stable machine-readable strings (`INVALID_CREDENTIALS`, not English prose).
- [ ] Swagger spec is complete, including stub endpoints, so mobile devs can generate a client.
- [ ] `deviceName` is accepted on `/login` and stored in the session row.
- [ ] `/me` endpoint exists and returns the full user profile.
- [ ] All list endpoints support cursor pagination (when added in Phase 2+).

---

## 13. Definition of done (full feature)

From the repo root, all of these must pass with real output:

```powershell
npm run build
npm run lint
npm run typecheck
npm test
npm run test:e2e   # requires npm run db:up
npm run spellcheck
```

Manual checks:
- `/login` renders without console errors.
- Correct credentials → dashboard. Wrong credentials → "Invalid credentials" (same message for wrong password, unknown email, locked account).
- Navigating to `/` without a session → `/login`.
- Forgot-password happy path → reset URL in backend log.
- Expired reset token → clear error message.
- `POST /api/v1/auth/login` with `{ "phone": "+9779800000000", "password": "x" }` returns `401 INVALID_CREDENTIALS` (customer path, no crash).

---

## 14. Files to create (checklist)

### Backend

- [ ] `backend/prisma/schema.prisma` — User, Session, PasswordResetToken, UserRole enum
- [ ] `backend/prisma/seed.ts` — admin seed
- [ ] `backend/src/modules/auth/auth.module.ts`
- [ ] `backend/src/modules/auth/constants/auth.constants.ts`
- [ ] `backend/src/modules/auth/decorators/current-user.decorator.ts`
- [ ] `backend/src/modules/auth/guards/jwt-auth.guard.ts`
- [ ] `backend/src/modules/auth/guards/public.decorator.ts`
- [ ] `backend/src/modules/auth/login/login.controller.ts`
- [ ] `backend/src/modules/auth/login/login.dto.ts`
- [ ] `backend/src/modules/auth/login/login.service.ts`
- [ ] `backend/src/modules/auth/logout/logout.controller.ts`
- [ ] `backend/src/modules/auth/logout/logout.service.ts`
- [ ] `backend/src/modules/auth/refresh/refresh.controller.ts`
- [ ] `backend/src/modules/auth/refresh/refresh.service.ts`
- [ ] `backend/src/modules/auth/recovery/recovery.controller.ts`
- [ ] `backend/src/modules/auth/recovery/recovery.dto.ts`
- [ ] `backend/src/modules/auth/recovery/recovery.service.ts`
- [ ] `backend/src/modules/auth/password/password.controller.ts`
- [ ] `backend/src/modules/auth/password/password.dto.ts`
- [ ] `backend/src/modules/auth/password/password.service.ts`
- [ ] `backend/src/modules/auth/session/session.repository.ts`
- [ ] `backend/src/modules/auth/session/session.service.ts`
- [ ] `backend/src/modules/auth/session/token.service.ts`
- [ ] `backend/src/modules/users/users.module.ts`
- [ ] `backend/src/modules/users/users.controller.ts` — GET /api/v1/auth/me
- [ ] `backend/src/modules/users/users.repository.ts`
- [ ] `backend/src/modules/users/users.service.ts`
- [ ] `backend/src/app.module.ts` — register AuthModule, ThrottlerModule

### Dashboard

- [ ] `dashboard/src/app/(auth)/layout.tsx`
- [ ] `dashboard/src/app/(auth)/login/page.tsx`
- [ ] `dashboard/src/app/(auth)/forgot-password/page.tsx`
- [ ] `dashboard/src/app/(auth)/reset-password/page.tsx`
- [ ] `dashboard/src/app/(dashboard)/layout.tsx`
- [ ] `dashboard/src/app/(dashboard)/page.tsx`
- [ ] `dashboard/src/components/ui/button.tsx`
- [ ] `dashboard/src/components/ui/input.tsx`
- [ ] `dashboard/src/components/ui/card.tsx`
- [ ] `dashboard/src/components/ui/spinner.tsx`
- [ ] `dashboard/src/components/ui/badge.tsx`
- [ ] `dashboard/src/components/ui/form-field.tsx`
- [ ] `dashboard/src/lib/api.ts`
- [ ] `dashboard/src/providers/auth-provider.tsx`
- [ ] `dashboard/src/hooks/use-auth.ts`

### Config and docs

- [ ] `backend/.env.example` — all vars from section 7.4
- [ ] `dashboard/.env.local` — `NEXT_PUBLIC_API_URL=http://localhost:3000`
- [ ] `docs/VERSIONS.md` — record bcrypt, @nestjs/jwt, @nestjs/throttler with versions and reason
