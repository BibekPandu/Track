# backend: NestJS Backend (v12+)

Rules for AI coding agents working on this backend (PostgreSQL 19, Prisma ORM 7). Monorepo-wide rules (layout, commands, versions, git) are in the [root AGENTS.md](../AGENTS.md). **MUST** and **NEVER** are hard rules. **Default** can be changed by an explicit project decision.

Checked against the official docs on 2026-12-17. If this file and the docs disagree, or an API is not covered here, read the docs (index: https://docs.nestjs.com/llms.txt) instead of writing from memory, then report the conflict.

## 0. Working rules

- **Report what was run, with its real output. NEVER report a check that was not run as passed.**
- **Before any schema, query, migration or data-access work, read [DATABASE.md](DATABASE.md).**
- Read the existing code and `package.json` before changing anything. Follow the project's module format, test runner, linter, adapter and ORM.
- NEVER switch any of these, or add a dependency, without saying so and why.
- Check for a first-party `@nestjs/*` package before adding a third-party one.
- Keep changes limited to the task.

## 1. Stack and tooling

| Item | Choice |
| --- | --- |
| Runtime | Latest active LTS Node.js. Running v12 needs 20.19+ or 22.12+; the CLI generators (`nest new`, `nest g`) need 22.22.3+, 24.15+ or 26+ |
| Module format | New projects: ESM. Existing CommonJS projects stay CommonJS |
| Tests | ESM: Vitest. CommonJS: Jest (Jest loads the ESM-only v12 packages only on Node 24.9+) |
| Lint | oxlint in new projects; keep ESLint where already set up |
| HTTP adapter | Default: Express. Write adapter-agnostic code |
| Database / ORM | PostgreSQL 19 with Prisma ORM 7 (see `DATABASE.md`) |

**ESM projects**
- `tsconfig.json`: `"module": "NodeNext"`, `"moduleResolution": "NodeNext"`.
- Relative imports MUST end in `.js`, even though the source file is `.ts` (`import { UsersService } from './users.service.js'`). TypeScript does not add the extension, and a missing one fails only at runtime with `ERR_MODULE_NOT_FOUND`.

## 2. Structure

```text
prisma/                     # schema.prisma and migrations (rules: DATABASE.md)
prisma.config.ts            # Prisma CLI config (reads DIRECT_URL from .env)
src/
├── main.ts                 # Bootstrap only
├── app.module.ts           # Composes config, infrastructure and feature modules
├── config/                 # Env schema (env.schema.ts) and typed config
├── common/                 # Domain-agnostic decorators, DTOs, filters, guards, interceptors, pipes, middleware
├── prisma/                 # PrismaModule and PrismaService
├── generated/              # Prisma client (generated on install, not committed)
├── health/                 # Liveness and readiness
└── modules/
    └── <feature>/
        ├── <feature>.module.ts
        ├── <feature>.controller.ts      # HTTP only
        ├── <feature>.service.ts         # Business rules, transactions, ownership checks
        ├── <feature>.repository.ts      # All queries for this feature
        ├── <feature>.policy.ts          # Permissions, if the feature needs them
        ├── dto/                         # Request and response shapes (*.dto.ts)
        ├── entities/                    # Domain / persistence models
        └── <feature>.service.spec.ts
test/                                    # *.e2e-spec.ts
```

- Dependency direction: controller → service → repository. NEVER the reverse, and never controller → repository.
- A feature uses another feature only through that module's exported providers. NEVER list another feature's service in your own `providers`.
- `common/` NEVER imports from `modules/`.
- `@Global()` is for infrastructure only (config, database, logging).
- Generate files with `nest g` so registration and naming stay consistent.

## 3. Request lifecycle

0. App-level request hooks: security headers and CSRF check (they run before routing)
1. Middleware: global, then module
2. Guards: global (in module scan order) → controller → route
3. Interceptors (before): global → controller → route
4. Pipes: global → controller → route → parameter
5. Handler → service
6. Interceptors (after): route → controller → global
7. Exception filters, only on an uncaught error: route → controller → global

Guards run before pipes, so a guard sees **unvalidated** input. Errors thrown in middleware reach global filters only.

## 4. Building blocks

**Controllers**
- MUST stay thin: take validated input, call a service, return the result.
- NEVER query the database or hold business rules.
- NEVER read `req.body`, `req.params` or `req.query` by hand; use the parameter decorators.
- For cookies or headers on the native response, use `@Res({ passthrough: true })`. Without `passthrough`, standard response handling is off for that route.
- Declare `@Get('me')` before `@Get(':id')` (still required on Express if `routeResolutionStrategy` is not `'specificity'`).

**Providers**
- Constructor injection. NEVER `new SomeService()`.
- Services do not receive `Request` or `Response` objects.
- Use `useFactory` with `inject` for async setup, and injection tokens for swappable implementations.
- Keep singleton scope. For request context use `AsyncLocalStorage` (the third-party `nestjs-cls`, or the `AsyncLocalStorage` / `TracerService` that `ObserveModule` exports), not `Scope.REQUEST`.
- Fix circular dependencies by moving shared logic or emitting events (`@nestjs/event-emitter`), not with `forwardRef()`.

**Which block to use**
- Middleware: raw HTTP concerns (request ID, raw body)
- Guard: may this caller proceed? Never changes data
- Pipe: validate and convert input
- Interceptor: wrap the handler (timing, serialization, caching)
- Filter: turn errors into responses

Register global enhancers with `APP_GUARD`, `APP_PIPE`, `APP_INTERCEPTOR` and `APP_FILTER` so they get dependency injection and also apply in e2e tests. Exception: interceptor order with `@nestjs/idempotency`, see section 8.

## 5. Bootstrap, input, output, errors

This is the whole bootstrap. Keep the call order.

```ts
// main.ts (imports omitted)
import { AppModule, ObserveInstrument } from './app.module.js';

const app = await NestFactory.create(AppModule, {
  instrument: ObserveInstrument,                                // only if NestJS Observe is used (section 9)
  routeConflictPolicy: { duplicate: 'error', shadow: 'warn' },
  routeResolutionStrategy: 'specificity',                       // affects Express only
  // NO `cors` option here: use enableCors() below
});

const config = app.get(ConfigService);
const allowedOrigins = config.getOrThrow<string[]>('cors.origins');

// 1. CORS first, so 403 responses from the CSRF check still carry CORS headers
app.enableCors({ origin: allowedOrigins, credentials: true });
// 2. Security headers and CSRF (v12.1+): right after create(), before any app.use(); either order between the two
app.useSecurityHeaders();
app.enableCsrfProtection({ trustedOrigins: allowedOrigins }); // CORS origins are NOT trusted automatically
// 3. Everything else
app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
app.enableShutdownHooks();
if (config.get('NODE_ENV') !== 'production') setupSwagger(app); // see "API docs"
await app.listen(config.get<number>('PORT') ?? 3000);
```

- `useSecurityHeaders()` and `enableCsrfProtection()` MUST be called before `app.init()`/`app.listen()`, and only once; otherwise they throw. Middleware added earlier with `app.use()` runs before them, so add none earlier.
- Unknown options to either method throw at startup. Do not pass Helmet option names (`hsts`, `frameguard`); use `strictTransportSecurity`, `xFrameOptions`, etc.
- **CSRF and CORS are separate lists.** Every cross-origin frontend that sends cookies MUST be in both `enableCors({ origin })` and `trustedOrigins`. Entries are `scheme://host[:port]`: no path, no wildcard.
- With the Express adapter, NEVER pass `cors` to `NestFactory.create()`: it registers CORS after the CSRF check, so a rejected request returns a 403 the browser cannot read.
- With `FastifyAdapter`, application options (including `instrument`) are the **third** argument of `NestFactory.create()`. As the second they are silently dropped.
- CSRF protection lets through requests with neither `Sec-Fetch-Site` nor `Origin` (non-browser clients), so server-to-server webhooks need no exclusion. Use `exclude` only for a route a browser must post to from another site, and verify that request by other means.
- Health routes use `VERSION_NEUTRAL` so their paths stay stable.

**Validation**
- Default: class DTOs with a global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`.
- Alternative: `StandardSchemaValidationPipe` (from `@nestjs/common`) with Zod (`z.strictObject`) and `@Body({ schema })`, `@Query({ schema })`, `@Param({ schema })`. It validates **only** parameters that declare `{ schema }`; any other parameter passes through unchecked. Custom parameter decorators need `validateCustomDecorators: true`.
- Pick **one** strategy per project. Registering both pipes globally is allowed and safe (each validates only its own kind: class-typed parameters vs `{ schema }` parameters), but only during an explicit migration. Then every parameter MUST be covered by exactly one: a class DTO or a schema. A parameter typed as an interface or primitive without a schema is not validated by either.
- DTOs are classes, never interfaces or type aliases.
- Convert and check route and query values (`ParseIntPipe`, `ParseUUIDPipe`, or a schema).
- For optional fields that must not be `null`, do not rely on `@IsOptional()`; it also accepts `null`.

**Serialization**
- NEVER return database records directly from a controller.
- Map to a response DTO, or use `ClassSerializerInterceptor` with `@SerializeOptions({ type: XResponseDto, excludeExtraneousValues: true })` and `@Expose()` on each public field.
- Plain objects are not filtered by `@Exclude()` on an entity class unless converted to that class.
- `BigInt` and `Decimal` values are converted to strings in the response DTO (see `DATABASE.md`).

**Responses and errors** (the full contract is [docs/API_CONVENTIONS.md](../docs/API_CONVENTIONS.md); code in `src/common/`)
- Every success is wrapped by `EnvelopeInterceptor` as `{ success, statusCode, statusName, message, data, meta? }`. Set the sentence a person will see with `@ResponseMessage('…')`. Lists return `PaginatedResult`.
- Every error leaves through `AllExceptionsFilter` as `{ success: false, statusCode, statusName, code, message, details, requestId, timestamp, path }`.
- A client-visible error is `throw new ApiException('CODE')` with a code from the catalog (`common/errors/*.codes.ts`). NEVER throw a bare `Error` or an `HttpException` with free text for these. A new code needs a status, a message that ends in a period, a line in `error-catalog.ts`, and `npm run docs:errors`.
- Database, driver, body-parser and routing errors are mapped in `common/errors/error-mapper.ts`; a stopped database is `503 SERVICE_UNAVAILABLE`. Add a row there (and a test) for any new infrastructure error.
- NEVER expose stack traces, SQL, hosts, ports or internal messages to clients. The real cause goes to the log with the `requestId`.
- NEVER catch and discard an error.

**API docs**
- Use `@nestjs/swagger` with its CLI plugin (DTO files end in `.dto.ts`).
- Guards, including global `APP_GUARD`s and any `@UseGuards()`, do **not** run for the Swagger UI, JSON and YAML routes. NEVER try to protect them with a guard. They are public unless you do one of these:
  - Default: call `SwaggerModule.setup()` only outside production (as in the bootstrap above).
  - If docs must be served in production: register auth middleware for all three paths (`/api`, `/api-json`, `/api-yaml`) **before** `SwaggerModule.setup()`, or turn parts off with `{ ui: false }` / `{ raw: false }` / `{ raw: ['json'] }`.

## 6. Security

**Authentication** (project decision, 2026-12-17: the doodle-dough flow with `@nestjs/jwt` and argon2; do not add `@nestjs/authentication`, `@nestjs/authorization` or Passport)
- `JwtAuthGuard` is a global `APP_GUARD` (in `AuthModule`): every route needs a valid access token and a live session unless marked `@Public()`. Do not write a second auth guard or add `@UseGuards(...)` for authentication.
- Access token: 15-minute HS256 JWT sent as `Authorization: Bearer`. Refresh token: opaque, stored as SHA-256, rotated on every use, sent as an HttpOnly cookie (web) or `X-Refresh-Token` (mobile).
- Read the caller with `@CurrentUser()`. Hash and verify passwords only through `PasswordHashService` (Argon2id).
- Admins and staff sign in and recover by email; customers sign up, sign in and recover by phone. One-time codes go through `OtpService`.
- Throw `ApiException` (`common/errors/api-exception.ts`) for errors a client must tell apart; add new codes to the catalog (see "Responses and errors" in section 5).

**Authorization**
- `@RequirePermissions('resource:action')`, enforced by the global `PermissionsGuard`. The `ADMIN` role has every permission.
- Check record ownership in the service, after loading the record, so HTTP, queues and other callers share the check.
- NEVER cache by URL a response that depends on who is asking.

**Also**
- Rate limit with `@nestjs/throttler` and `APP_GUARD`, stricter on sign-in. With more than one instance, use shared storage.
- Behind a proxy, set trust proxy to the real proxy, or all clients share one limit.
- Keep body size limits small; raise them per need.
- Secrets come from the environment or a secret manager. NEVER commit `.env`; keep `.env.example` current.

## 7. Data layer

PostgreSQL 19 with Prisma ORM 7. All database rules are in [DATABASE.md](DATABASE.md). Queries live in repositories, and only repositories use `PrismaService`.

- Import `PrismaClient`, model types and enums from `src/generated/prisma/client.js`, and `PrismaPg` from `@prisma/adapter-pg`. NEVER import from `@prisma/client` (the old generator's path).
- Schema changes are made in `prisma/schema.prisma`, then `npm run db:generate` (repo root). The client is also generated on `npm install` (`postinstall`).
- `DATABASE_URL` (pooled, the running app) and `DIRECT_URL` (Prisma CLI) both live in `backend/.env`. The app reads `DATABASE_URL` through `ConfigModule` and `src/config/env.schema.ts`.

## 8. Configuration and background work

- `@nestjs/config` with a Zod `validationSchema`; the app fails at startup on bad config. Services use typed config, not `process.env`.
- Slow or retryable work goes to `@nestjs/bullmq`. Job handlers MUST be safe to run twice.
- Scheduled jobs use `@nestjs/schedule`; call `ScheduleModule.forRoot()` once. With several instances, guard jobs with `@nestjs/locks`.
- **Outbound HTTP:** `@nestjs/http-client` (built on `fetch`). NEVER add `@nestjs/axios`.
  ```ts
  HttpClientModule.forRoot({ timeout: '5s' }),   // defaults only; global; creates no client, takes no baseUrl
  HttpClientModule.register({ name: 'payments', baseUrl: 'https://api.example.com', timeout: '3s' }), // creates a client
  // inject: constructor(private readonly http: HttpClient) {}
  //   or:  constructor(@InjectHttpClient('payments') private readonly payments: HttpClient) {}
  ```
  - `forRoot()` sets defaults that every client inherits. A client with a `baseUrl` or its own settings is created with `register()` / `registerAsync()`.
  - The default `timeout` is `0` (none): ALWAYS set one. It applies per attempt; for a whole-call deadline pass `signal: AbortSignal.timeout(ms)`.
  - The client already retries `GET`, `HEAD`, `OPTIONS`, `PUT`, `DELETE` (up to 3 attempts). Retry at **one** layer only. When `@nestjs/resilience` owns retries for a client, disable them at registration, not per request: `HttpClientModule.register({ name: 'payments', ..., retry: false })`.
  - Catch `HttpResponseError`, `HttpTimeoutError`, `HttpNetworkError` (all extend `HttpClientError`), and map them; NEVER forward the upstream body to clients.
- **Retries, circuit breakers:** `@nestjs/resilience`. Retry only operations that are safe to repeat. `@Retry()` acts only on `GET`, `HEAD`, `OPTIONS` (and GraphQL queries); on `POST` it is inactive unless set to `@Retry({ idempotent: true })`.
- **Payments and order creation:** `@nestjs/idempotency` with `Idempotency-Key` and `@Idempotent({ required: true })`.
  - Set a per-user `scope` (`IdempotencyModule.forRoot({ scope: (req) => req.user?.id })`), so one user's key cannot replay another's response. Use `scope: false` only for a deliberately shared namespace.
  - Production needs a persistent `IdempotencyStore` (see `DATABASE.md` section 9).
  - Import `IdempotencyModule` before `ResilienceModule`.
  - Keep its interceptor outermost: register other global interceptors with `app.useGlobalInterceptors()` or in a module imported after it. It refuses to start if `ClassSerializerInterceptor` is an `APP_INTERCEPTOR` in `AppModule`.
- A message that must match a database write: `@nestjs/outbox`.
- Webhooks: `@nestjs/webhooks`, verifying signatures on receipt.
- Caching: `@nestjs/cache-manager`, explicit TTL and invalidation.

Add these only when a feature needs them.

## 9. Observability and operations

- Use Nest's `Logger` with JSON output in production. NEVER `console.log`.
- Include a request or trace ID. NEVER log passwords, tokens, `Authorization` headers or personal data.
- Tracing: NestJS Observe or OpenTelemetry.

**NestJS Observe needs both halves.** The module in `AppModule` and `instrument` in `NestFactory.create()` (section 5) come from one `createObserveModule()` call. NEVER set up only one.

```ts
// app.module.ts
export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ObserveModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        appKey: config.getOrThrow('OBSERVE_APP_KEY'),
        appSecret: config.getOrThrow('OBSERVE_APP_SECRET'),
        serviceId: 'api',
      }),
    }),
    // ... AuthenticationModule, AuthorizationModule, feature modules
  ],
})
export class AppModule {}

// main.ts: NestFactory.create(AppModule, { instrument: ObserveInstrument, ... })
//          (FastifyAdapter: options are the THIRD argument)
```

- Requires `@nestjs/core` 11.1.4+. `npx @nestjs/observe link` writes the two keys to `.env`; copy their names (not values) into `.env.example`.
- Configure `redaction` so tokens and personal data never leave the process.
- `@nestjs/terminus`: `/health/live` checks the process only; `/health/ready` checks required dependencies.
- Shutdown hooks close connections and workers cleanly.

## 10. Testing

- Unit: `Test.createTestingModule()` with fake dependencies, for business rules.
- E2E: the real app (same bootstrap calls as `main.ts`) and an isolated test database.
- Every protected route has tests for: success, invalid input, signed out (401), and another user's record (denied).
- Routes behind CSRF protection: one test of a cross-origin `POST` (403) and one from a trusted origin (allowed).
- A bug fix starts with a test that fails without it.

## 11. Definition of done

Run the project's own scripts and report the real output.

1. Build or type check passes.
2. Lint passes.
3. Unit and e2e tests pass.
4. The app starts, with no route conflict warnings.
5. New providers and controllers are registered in their module.
6. Every input is validated; no private field is returned.
7. Every new route is either protected (the default, plus `@RequirePermissions()` where needed) or intentionally `@Public()`.
8. Swagger is not publicly reachable in production.
9. Database changes meet the definition of done in `DATABASE.md`.
10. `.env.example` and API docs are updated (`docs/API_CONVENTIONS.md`, and `npm run docs:errors` after a catalog change).
11. Spell check passes: `npm run spellcheck` (repo root). Fix real typos; add a correct technical term (package, SQL keyword, identifier) to `words` in `cspell.json`, never a misspelling. US English.

If a check could not be run, say so. NEVER report it as passed.

## Appendix: first-party NestJS packages

From the `nest new` scaffold. Check this list before adding a third-party library or writing your own (docs: https://docs.nestjs.com/llms.txt). Data access in this project is Prisma, so the ORM packages below do not apply.

- OpenAPI: `@nestjs/swagger`. GraphQL: `@nestjs/graphql`. WebSockets: `@nestjs/websockets`. Microservices: `@nestjs/microservices`.
- Sign-in: `@nestjs/authentication`. Permissions: `@nestjs/authorization`. Rate limiting: `@nestjs/throttler`.
- Configuration: `@nestjs/config`. Caching: `@nestjs/cache-manager`. Health checks: `@nestjs/terminus`. Events inside the app: `@nestjs/event-emitter`.
- Email: `@nestjs/mail`. Files, S3 included: `@nestjs/storage`. Translations: `@nestjs/i18n`.
- Retries, timeouts and circuit breakers: `@nestjs/resilience`. Outbound HTTP: `@nestjs/http-client`.
- Idempotency keys: `@nestjs/idempotency`. Transactional outbox: `@nestjs/outbox`. Webhooks: `@nestjs/webhooks`.
- Queues: `@nestjs/bullmq`. Scheduled jobs: `@nestjs/schedule`. Locks: `@nestjs/locks`. Long-running processes: `@nestjs/workflows`.
- Language models, tools and agents: `@nestjs/ai`. MCP servers: `@nestjs/mcp`.

ESM reminders: relative imports end in `.js`, `__dirname` does not exist (use `import.meta.dirname`), and tests run on Vitest, so mocks are `vi.fn()`, not `jest.fn()`.
