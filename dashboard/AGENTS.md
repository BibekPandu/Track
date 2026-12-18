<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- ASTRYX:START -->
Astryx v0.7.27 · 179 components
CLI: run every command as `npx astryx <cmd>` (shown below as `astryx ...`).

SETUP (once, in app entry e.g. main.tsx) — without these, components render unstyled:
  import "@astryxdesign/core/reset.css";
  import "@astryxdesign/core/astryx.css";

WORKFLOW — start every page from a template, never from scratch:
1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Changing an existing page? Keep it: skip step 2 and add components inside its sections; read a block example when it helps.
Before you deliver a build, run `astryx doctor --built <dir>`; don't deliver it if it fails.
When asked to share a page as one file, run `astryx experimental export <page.tsx>`: the file opens anywhere and its controls work; `--reverse` gets the source back.

RULES:
- No <div> — components handle all layout and spacing.
- Read `astryx docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then Tailwind utilities backed by tokens. No raw hex/px.
- Palettes and custom colors go through the theme, never :root overrides; so does a denser or roomier app, never gap and padding changes page by page. A change to one kind of part (the sidebar, its selected item, the gaps in a form) is a theme change too, not props on one page. Run `astryx theme add <slug>` to import; in code, extend an imported theme to customize it; `theme eject <slug>` only forks source. See `astryx docs theme`.
- SELF-CHECK: re-read the file; replace any style={{…}}, raw <div>/<span>, imported .css/@apply, or hardcoded/arbitrary value (bg-[#fff], p-[13px]) with the component or a token-backed utility.

`astryx help` lists every command. Key ones beyond the workflow:
  search "<query>"   find any component / hook / doc / template
  discover <words>   integrations you could add
  docs <topic>       getting-started, principles, tokens, theme … (`astryx docs` lists all)
  docs cli           commands and API reference
  docs authoring     build an integration package, and every field it holds
  upgrade --from <old version> --apply   run after a dependency bump
To remove this block, run `astryx init --remove-agents`, which removes it from the agent files at the project root and in the folder you run it in; from any other file it leaves, delete everything from ASTRYX:START to ASTRYX:END.
<!-- ASTRYX:END -->

# Track Dashboard — Architecture & Rules

Monorepo-wide rules (package manager, versions, git, definition of done) live in [root AGENTS.md](../AGENTS.md). The structural plan and API inventory live in [DASHBOARD_STRUCTURE_PLAN.md](../docs/DASHBOARD_STRUCTURE_PLAN.md).

## 1. Structure

```text
src/
├── app/                   # Routing only; thin wrappers over feature views
├── features/<name>/       # components/, hooks/, schemas/, services/, types/, index.ts
├── components/
│   ├── layout/            # AppShell, Header, Sidebar, UserMenu
│   └── shared/            # PageTitle, StateBlocks, PaginationBar, FormField
├── constants/             # endpoints.ts, paths.ts, keys.ts, navigation.ts
├── lib/
│   ├── api/               # client.ts, api-error.ts, refresh.ts, session.ts, types.ts
│   ├── auth-store.ts      # Zustand in-memory session store
│   ├── feedback.ts        # useFeedback (server toasts + inline field errors)
│   └── query-string.ts
├── permissions/           # permissions.ts, usePermission, Can, RequirePermission
├── providers/             # Providers, QueryProvider, AuthProvider (route guard)
├── hooks/                 # App-wide hooks only (useDebouncedValue, useZodForm)
└── types/                 # App-wide types only (paged.ts)
```

## 2. Rules

1. **Thin pages:** Every `app/**/page.tsx` renders one view/component from one feature (wrapped in `<RequirePermission>` when gated). No fetch calls, forms, or state in `app/`.
2. **Dependency direction:** `view -> hook -> service -> lib/api -> constants/endpoints`. A component never calls `fetch` or imports a service directly. A service never touches React, routers, or toasts.
3. **One endpoint, one function:** Every API call lives in `features/<name>/services/<name>.service.ts` and imports its URL from `@/constants/endpoints`. Never hard-code `/api/v1/...` or page route strings elsewhere (use `@/constants/paths`).
4. **Queries & mutations:** Reads use `queryOptions` in `services/<feature>.queries.ts` (key from `@/constants/keys` + fetch together, plus `all()` for invalidation). Writes use `useMutation` inside a feature hook.
5. **Server messages:** Pass `result.message` to `useFeedback().success(...)` and errors + field list to `useFeedback().fail(error, fields)`. Only client-only validation rules (such as password confirmation matching) hold text in the feature's Zod schema.
6. **Feature boundaries:** Within a feature, import siblings with relative paths (`./` or `../`). Across features, import ONLY from `@/features/<name>` (`index.ts`). Use `@/` for global modules (`constants`, `lib`, `permissions`, `components`, `hooks`, `types`).
7. **Naming:** `<Feature>View` for top-level feature screens, `use<Action>` for hooks, `<feature>.service.ts`, `<feature>.queries.ts`, `<feature>.schema.ts`, `<feature>.types.ts`.
8. **Session & auth:** Access token and user stay in memory (`@/lib/auth-store`); refresh token stays in the `HttpOnly` cookie. `lib/api/refresh.ts`, `lib/api/client.ts` (failed 401 retry), `lib/api/session.ts`, `providers/AuthProvider.tsx`, `useLogout`, and `useChangePassword` are the only places that transition auth state.
9. **Development debugging:** `lib/api/request.ts` logs one `console.warn` line per failed API call in development (`[api] METHOD PATH -> STATUS CODE REQUEST_ID`) and logs nothing in production.

## 3. Definition of done

From `dashboard/` (or root):
1. `npm run typecheck` passes
2. `npm run lint` passes
3. `npm run build` passes
4. `npx astryx doctor --built .next` passes (run from `dashboard/`)
5. `npm run spellcheck` (from repo root) passes for any docs/markdown changes

