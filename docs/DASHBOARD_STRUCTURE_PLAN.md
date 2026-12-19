# Dashboard structure plan

Proposal, not yet applied. It copies doodle-dough's dashboard layout (read only, nothing imported from it), keeps what makes it easy to read and debug, and drops what Track does not need. Nothing here changes the backend contract in [API_CONVENTIONS.md](API_CONVENTIONS.md).

## 1. How doodle-dough's dashboard is organized

| Idea | How doodle-dough does it |
| --- | --- |
| Thin pages | `app/(dashboard)/users/page.tsx` only checks the permission and renders `<UsersView />` from the feature |
| One folder per feature | `features/<name>/{components,hooks,services,schemas,types,utils,index.ts}`. `index.ts` is the only door other code uses |
| One place for every URL | `constants/endpoints.ts` (API paths), `constants/paths.ts` (page paths), `constants/keys.ts` (query keys). Components never type a URL |
| Services are the only code that calls the API | `services/*.service.ts`: one function per endpoint, typed in and out |
| Hooks hold the logic | A hook owns the form, the mutation, the toast and the redirect. Components only render |
| One fetch wrapper | `apiFetch` adds the token, refreshes once on 401, unwraps the envelope, throws `ApiError(code, message, status)` |
| Session in memory | Zustand store holds the access token and user. `useSessionRestore` rebuilds it from the refresh cookie on page load |
| One route guard | `AuthProvider` shows a spinner while restoring, then sends signed-out users to login and signed-in users away from login |
| Permissions in one folder | `permissions/` has the key list, `usePermission`, `<Can>` and `<RequirePermission>` (renders "No access" instead of a broken page) |
| Shared pieces | `components/shared` (tables, empty states, page title), `components/layout` (shell, sidebar, header) |

### Auth flow, step by step

```text
Page load
  Providers -> AuthProvider -> useSessionRestore
    POST /auth/refresh (cookie)  -> access token
    GET  /auth/me                -> user
    store.setAuth(token, user)   -> isRestoring = false
  Guard: no token on a private path -> /login; token on /login -> /

Login
  LoginForm -> useLogin (mutation) -> auth.service.login -> POST /auth/login
    ok:   not allowed into the dashboard -> POST /auth/logout, show error
          else store.setAuth, toast, go to /
    fail: toast the message, show field errors under inputs

Any API call
  service -> apiFetch -> Bearer token
    401 -> one shared refresh -> retry once -> still 401: clear session, go to /login

Logout: POST /auth/logout, clear the store, go to /login (even if the request fails)
Forgot password: /forgot-password -> verify -> reset (three steps, email kept in a small store)
Change password: POST /auth/password/change, then every session is gone, go to /login
```

What Track does **not** copy: `mustChangePassword` (our users have no temporary passwords), the per-feature `ERRORS_BY_CODE` maps (our server `message` is already a sentence for a person, so the toast shows it as is), the `@dnd/api` and `@dnd/ui` shared packages (one app, so the code lives in `dashboard/src/lib`; the root rule says no `packages/` until something is really shared), and `sonner` (Astryx has its own toast).

## 2. Where we are now

`src/` has 15 files: `lib/api.ts` (client, session and every endpoint call in one file), `lib/auth-store.ts`, `lib/feedback.ts`, `components/auth-gate.tsx` and five pages that each hold their own form logic. That is fine for four screens. It will not stay readable once users, roles and audit logs arrive: every page would grow its own copy of the form, error and request logic, and `api.ts` would list every endpoint.

## 3. Target structure

```text
dashboard/src/
├── app/                              # routing only; no logic
│   ├── layout.tsx, globals.css, favicon.ico
│   ├── (auth)/
│   │   ├── layout.tsx
│   │   ├── login/page.tsx
│   │   └── forgot-password/page.tsx
│   └── (dashboard)/
│       ├── layout.tsx                # renders <AppShell>
│       ├── page.tsx                  # <OverviewView />
│       ├── account/page.tsx          # <AccountView />
│       ├── users/page.tsx            # Phase 2
│       ├── roles/page.tsx            # Phase 2
│       └── audit-logs/page.tsx       # Phase 2
│
├── features/
│   ├── auth/
│   │   ├── components/   LoginForm, ForgotPasswordFlow (3 steps), ChangePasswordForm
│   │   ├── hooks/        useLogin, useLogout, useRequestResetCode, useVerifyResetCode, useResetPassword, useChangePassword
│   │   ├── schemas/      auth.schema.ts            # zod, one per form
│   │   ├── services/     auth.service.ts           # login, logout, changePassword, forgot-password calls
│   │   ├── types/        auth.types.ts
│   │   └── index.ts
│   ├── overview/         components/OverviewView, services/overview.queries.ts + overview.service.ts, types, index.ts
│   └── users/ ...        Phase 2, same shape
│
├── components/
│   ├── layout/           AppShell, Sidebar, Header, UserMenu
│   └── shared/           PageTitle, StateBlocks (Loading, Empty, Error, Forbidden), PaginationBar, FormField
│
├── constants/
│   ├── endpoints.ts      # every API path, see section 5
│   ├── paths.ts          # page paths + PUBLIC_PATHS + isPublicPath
│   ├── keys.ts           # TanStack Query keys
│   └── navigation.ts     # sidebar items with the permission each needs
│
├── lib/
│   ├── api/
│   │   ├── client.ts     # apiFetch + api.GET/POST/PATCH/PUT/DELETE; unwraps the envelope
│   │   ├── api-error.ts  # ApiError { status, code, message, details, requestId }, hasCode()
│   │   ├── refresh.ts    # shared single-flight refresh
│   │   ├── session.ts    # useSessionRestore
│   │   └── types.ts      # SuccessBody, ErrorBody, Result<T>, Paged<T>
│   ├── auth-store.ts     # zustand: accessToken, user, status
│   ├── feedback.ts       # useFeedback (toasts + field errors), already written
│   └── query-string.ts
│
├── permissions/          # permissions.ts (keys), usePermission, Can, RequirePermission
├── providers/            # Providers (composes the rest), QueryProvider, AuthProvider (the route guard)
├── hooks/                # app-wide hooks only (useDebouncedValue, ...)
├── types/                # app-wide types only
└── astryx-themes.ts      # generated
```

### Rules that keep it easy to read

1. **A page is five lines.** It renders one view from one feature (and wraps it in `RequirePermission` when needed).
2. **Direction of calls:** `view -> hook -> service -> lib/api -> constants/endpoints`. A component never calls `fetch` or a service. A service never touches React or toasts.
3. **One endpoint, one function**, in the feature's `services/<name>.service.ts`, using a path from `constants/endpoints.ts`. No path strings anywhere else.
4. **Reads use `queryOptions`** in `services/<feature>.queries.ts` (key and fetch together, plus `all()` for invalidation). Writes are `useMutation` in a hook.
5. **Messages come from the server.** `useFeedback().success(result.message)` and `.fail(error, fields)`. Only a client-only rule (for example "passwords do not match") has its own text, and it lives in the zod schema.
6. **Feature code imports from its own folder with `./`**, and from other features only through their `index.ts`. `@/` is for global code.
7. **Names:** `<Thing>View` for a screen, `use<Action>` for a hook, `<feature>.service.ts`, `<form>.schema.ts`, `<feature>.types.ts`.

### Debugging path

| Symptom | Look at |
| --- | --- |
| Wrong URL or 404 | `constants/endpoints.ts` (the only place URLs exist) |
| Request fails | The `ApiError` in dev tools carries `status`, `code` and `requestId`. Search the backend log for that id |
| Toast text is wrong | Backend `common/errors/*.codes.ts` (the message is the server's) |
| Field error not under input | The `fields` list passed to `useFeedback().fail` in that hook |
| Random sign-outs | `lib/api/refresh.ts` and `providers/AuthProvider.tsx`, the only places that clear the session |
| Page flashes or redirects | `providers/AuthProvider.tsx`, the only route guard |

In development, `lib/api/client.ts` logs one console line per failed call (`method path -> status code requestId`). Nothing is logged in production.

## 4. Dependencies this needs

| Package | Why | Decision |
| --- | --- | --- |
| `@tanstack/react-query` | Caching, loading and error state, invalidation after a change. doodle-dough's whole data layer is built on it | Add (pin the exact version, record in `docs/VERSIONS.md`) |
| `zod` | Form schemas. Already used by the backend | Add to dashboard (same pinned version as backend) |
| `react-hook-form` and `@hookform/resolvers` | doodle-dough's form state | **Skip for now.** Astryx inputs are controlled (`value`, `onChange(value)`), so a small `useForm`-style hook over zod gives the same result with less glue. Add later if forms get large |
| `sonner` | doodle-dough's toasts | Skip. Astryx `useToast` is already in use |

## 5. API list

### 5.1 Built and tested (backend, base `/api/v1`)

| Method | Path | Auth | Success | Used by |
| --- | --- | --- | --- | --- |
| POST | `/auth/login` | public | 200 `{ accessToken, expiresIn, refreshToken, user }` | LoginForm |
| POST | `/auth/refresh` | cookie or `X-Refresh-Token` | 200 `{ accessToken, expiresIn, ... }` | session restore, 401 retry |
| POST | `/auth/logout` | public (cookie) | 200 `{}` | UserMenu |
| POST | `/auth/logout-all` | token | 200 `{}` | Account (planned) |
| GET | `/auth/me` | token | 200 `{ user }` | session restore |
| POST | `/auth/password/change` | token | 200 `{}` (all sessions end) | ChangePasswordForm |
| POST | `/auth/forgot-password/request-otp` | public | 200 `{}` | forgot step 1 |
| POST | `/auth/forgot-password/verify-otp` | public | 200 `{ resetToken }` | forgot step 2 |
| POST | `/auth/forgot-password/reset` | public | 200 `{}` | forgot step 3 |
| GET | `/admin/overview` | `dashboard:access` | 200 `{ staff, customers, activeSessions }` | OverviewView |
| GET | `/health/live` | public, no prefix | 200 | monitoring |

Customer-only routes (`/auth/signup/*`) exist for the mobile app and are not called by the dashboard.

### 5.2 Planned for the dashboard (Phase 2, not built; names follow doodle-dough)

| Area | Routes | Permission |
| --- | --- | --- |
| Users | `GET /admin/users`, `GET /admin/users/:id`, `POST /admin/users`, `PATCH /admin/users/:id`, `PATCH /admin/users/:id/role`, `PATCH /admin/users/:id/status`, `POST /admin/users/:id/reissue-password` | `users:read`, `users:manage` |
| Roles | `GET /admin/roles`, `POST /admin/roles`, `PATCH /admin/roles/:id`, `GET /admin/permissions` | `roles:read`, `roles:manage` |
| Audit log | `GET /admin/audit-logs` | `audit:read` |
| Sessions | `GET /admin/users/:id/sessions`, `DELETE /admin/users/:id/sessions` | `users:manage` |

All list routes return `PaginatedResult` (`meta: { page, pageSize, total, totalPages }`). Each one is added to `constants/endpoints.ts` and to this table when it is built.

## 6. Migration steps (when approved)

1. Add `@tanstack/react-query` and `zod` (pinned, noted in `VERSIONS.md`).
2. Create the folders and move code without changing behavior: `lib/api.ts` splits into `lib/api/{client,api-error,refresh,session,types}.ts`; endpoint calls move to `features/auth/services` and `features/overview/services`; `constants/*`; `providers/*` (auth-gate becomes `AuthProvider`).
3. Turn each page into a thin wrapper over a `features/*/components/*View`, with logic in hooks and zod schemas.
4. Add `permissions/` and `components/layout` + `components/shared`.
5. Write `dashboard/AGENTS.md` rules (outside the Astryx and Next.js blocks) for the rules in section 3.
6. Run typecheck, lint, build, spell check, and a curl check through the Next proxy. You check the screens in the browser.

## 7. Open choices (defaults chosen)

- **React Query:** yes. **react-hook-form:** no (section 4).
- **Refresh token in the JSON body:** the dashboard ignores it and uses the cookie. Making it mobile-only is a backend change for later.
- **Sidebar and shell:** a minimal Astryx shell with Overview, Account and, in Phase 2, Users, Roles and Audit logs, each shown only with its permission.
