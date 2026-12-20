# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@apps/web/AGENTS.md

## Product

Tickr is a mini trading app: live stock prices, price history and a personal watchlist.

### Features

- **Stock list**: shows each stock's name and current price, updating live.
- **Stock detail**: shows the live price and a chart of past performance, with a period switch (1D, 1W, 1Y and so on).
- **Watchlist**: users, including guests, can star and unstar stocks, and the star shows wherever the stock appears. Its rows belong to an owner, so follow the guest merge rules under "Auth".

Trading features (buying, selling, portfolios) are out of scope; add them only when the user asks.

### Product rules

- Live prices go over a socket, never polling. The transport is Socket.IO, in a standalone market server.
- Market data comes through a provider interface, currently backed by a mock provider. The UI never depends on the mock, so a real provider can replace it without UI changes.
- A stock's live price always matches the last point of its chart.
- Every view handles loading, empty, error and disconnected states, in both languages and both color schemes.
- Charts use the shadcn Chart component (Recharts). Don't add a second chart library.
- Record notable decisions in `docs/decisions.md` in the same change: the decision, why, and what it changed. Read the entry before changing something it covers; if a decision is replaced, update its entry and say what replaced it.
- When setup changes (env vars, commands, services), update the README's run instructions in the same change.
- AI rules that shape the work live in this repo, not in personal settings. Never commit secrets or personal paths.

### Repository layout

A pnpm monorepo:

- `apps/web` (`@tickr/web`): the Next.js app.
- `apps/market` (`@tickr/market`): the market server (Socket.IO, price simulator, price history).
- `packages/shared` (`@tickr/shared`): types, socket events, periods and the stock list, used by both apps. It is TypeScript source with no build step.

Shared code goes in `packages/`, never copied between apps. Unless a path starts with `apps/`, `packages/`, `docs/` or `.github/`, or names a file at the repo root, paths in this file are inside `apps/web`.

## Commands

Use pnpm only (pinned through `packageManager`). Run these from the repo root:

```bash
pnpm dev                # both apps: web on http://localhost:3000, market on port 4000
pnpm build              # production build
pnpm start              # run both apps in production mode
pnpm lint               # ESLint on every package
pnpm typecheck          # type check every package
pnpm --filter @tickr/web lint proxy.ts  # ESLint on one file
pnpm --filter @tickr/web add <package>  # add a dependency to one app

pnpm --filter @tickr/web exec prisma generate  # regenerate the client after editing the schema
pnpm db:migrate --name <name> # create and apply a migration in development
pnpm db:deploy                # apply pending migrations (production)
pnpm db:studio                # browse the data
```

`pnpm typecheck` runs `next typegen` first, which generates the global route types (such as `LayoutProps<"/[locale]">` in `app/[locale]/layout.tsx`) and the `next/root-params` types that `tsc` needs on a fresh checkout.

No test runner is set up yet.

## Architecture

Every page lives under `app/[locale]/`, whose `layout.tsx` is the root layout. `(market)` holds the stock list (`/`), `/watchlist` and `/stocks/[symbol]`, inside the sidebar layout; `(auth)` holds `/login` and `/signup`. `app/api/auth/[...all]` is Better Auth's handler. The `@/*` import alias maps to `apps/web`, not to a `src/` directory.

### Live market data

- `apps/market/src/providers/provider.ts` is the provider interface and `providers/mock/` the only implementation. `apps/market/src/index.ts` picks the provider, so a real one is swapped in there.
- On connection the server sends `market:snapshot`, then `market:quotes` with only the stocks that changed. The web app asks for a chart with `market:history`, which replies on the same socket.
- `MarketProvider` in `app/[locale]/(market)/layout.tsx` owns the one socket. Read prices with `useQuote`, `useQuotes` (all stocks), `useTrend` and `useMarketStatus` from `@/context/market-context`, and charts with `usePriceHistory`, a React Query query over the socket. Never open another socket.
- `appendPrice` in `@tickr/shared` adds a price to a chart, on the server and in the browser. Always use it, so the chart's last point stays equal to the live price.
- Format prices, changes and dates with `useMarketFormat()`. Prices look the same in both languages (`$262.40`), and charts always run left to right.

### HTTP APIs

Everything except live market data goes through route handlers, called with axios and react-query-kit. Market data stays on the socket.

- **Server:** wrap every handler in `app/api/` with `apiHandler(name, handler)` from `@/lib/api`. It requires a session (guests count), passes `user`, and turns errors into translated responses. Return `NextResponse.json({ data })`. Throw `new ApiError(key, HttpStatusCode.<NAME>)` for an expected error, with `key` under `apiErrors` in the message files; add missing codes to the `HttpStatusCode` enum in `lib/api/api-error.ts`. Parse input with a zod schema; a failed parse answers 400. Unexpected errors are logged and answer 500 without details. A request for a row the user doesn't own answers 404 with the same message as a row that doesn't exist, so a response never tells anyone that someone else's data exists; add `NOT_FOUND` to `HttpStatusCode` with the first route that needs it.
- **Client:** each domain has a react-query-kit `router` in `hooks/api/<domain>.ts`. It calls `caller` from `@/lib/axios`, never `fetch` or axios directly.
- A failed request rejects with a `RequestError` (`lib/request-error.ts`), and React Query types every `error` as one (registered in `global.d.ts`). `error.message` is the server's translated message, or empty when there is no answer (network down, timeout), and `error.status` is the HTTP status if there is one. Show `error.message` next to your own translated text, never alone; the original axios error is in `error.cause`.
- Put the user id in the variables of any query with personal data, so accounts never share a cache entry.
- `useWatchlist()` holds the starred stocks. `toggle` updates the screen at once and undoes the change if the request fails.

### Environment variables

Each app reads its variables in one place, and the rest of the code imports the typed object. ESLint (`no-restricted-properties`) rejects `process.env` anywhere else.

- `apps/market/src/env.ts` exports `env`. `config/env/server.ts` exports `serverEnv`, for server code only. `config/env/client.ts` exports `clientEnv`, for `NEXT_PUBLIC_` variables.
- `env` and `serverEnv` are checked with zod when they are first imported, so a missing or invalid value fails with its name. Their schemas stay in these files, not in `schemas/`.
- In `config/env/client.ts`, write each `process.env.NEXT_PUBLIC_<NAME>` out in full: Next.js replaces that exact text at build time, so reading it dynamically gives `undefined` in the browser.
- `prisma.config.ts` is the one exception: it must still load when its variable is missing. Better Auth reads its own `BETTER_AUTH_*` variables.
- Add every new variable to the app's `.env.example` too.

### Cache Components is on

`next.config.ts` enables `cacheComponents` and `partialPrefetching`, which change how routes are written:

- Data fetching is dynamic by default. Opt in to caching with the `use cache` directive, `cacheLife` and `cacheTag`.
- Each route is prerendered to a static shell, and dynamic content streams in. Wrap components that read uncached data or runtime APIs (`cookies()`, `headers()`) in `<Suspense>`; otherwise Next.js reports a blocking route.
- Don't export `runtime` from a route segment, not even `'nodejs'`; it is unsupported.
- Recently visited routes stay mounted but hidden (React `<Activity>`) after client-side navigation. Component state survives, while effects are cleaned up and then recreated on return.
- Links prefetch one shared App Shell per route. Use `<Link prefetch={true}>` to also prefetch content that depends on `params` or `searchParams`.

Before working on data fetching, caching or navigation, read these under `node_modules/next/dist/docs/app/`: `getting-started/caching.md`, `guides/preserving-ui-state.md` and `guides/optimizing-prefetching.md`.

### Database (Prisma ORM 7, Neon PostgreSQL)

Stay on Prisma 7. The npm `latest` tag of `prisma` is a Prisma 8 release candidate with a different API, so always install `prisma@7`, `@prisma/client@7` and `@prisma/adapter-neon@7`, at the same version.

- Models live in `prisma/schema.prisma`. The client is generated into `prisma/generated/`, which is gitignored; `postinstall` and `build` regenerate it.
- Import `prisma` from `@/lib/prisma`, only inside `lib/dal/` (see below). Don't create another `PrismaClient`.
- `DATABASE_URL` is Neon's pooled URL, used by the app. `DATABASE_URL_UNPOOLED` is the direct URL, used by the Prisma CLI through `prisma.config.ts`. Keep both in `.env`, not `.env.local`, which the Prisma CLI doesn't read.
- Cache Components: for fresh data, call `await io()` (from `next/cache`) before the query, in a component inside `<Suspense>`; without it `next build` fails. For cached data, query inside a `"use cache"` function; if that gets prerendered, the build needs `DATABASE_URL`.

### Data Access Layer

Every database query lives in `lib/dal/<domain>/`: the queries in `<domain>.ts` and a barrel `index.ts`. API routes, server components and actions call the DAL and never import prisma; ESLint (`no-restricted-imports`) enforces it.

- The DAL is server code only. Each query file imports `"server-only"` and exports small typed functions that take the owner id explicitly and scope every query by it. Client components never import from `lib/dal`.
- The owner id is `session.user.id` from `getSession()` in `lib/session.ts`, never a value sent by the client.
- `lib/dal/auth/adapter.ts` holds Better Auth's Prisma adapter; Better Auth runs its own queries. Import it from `@/lib/dal/auth/adapter`.

### Auth (Better Auth)

- `SessionProvider` in `app/[locale]/layout.tsx` shares the session; client components read it with `useSession()` from `@/context/session-context`. `GuestSession`, next to it in the layout, creates a guest on the first visit to any page except `/login` and `/signup`, where it could overwrite a login in progress: it calls `signIn.anonymous()`, which stores a `user` row with `isAnonymous: true` and sets an httpOnly session cookie. Check `user.isAnonymous` wherever a real account is required.
- When a guest logs in or signs up, `onLinkAccount` in `lib/auth.ts` calls `mergeGuestIntoUser`, which moves the guest's rows to the account and deletes the guest in one transaction. The user id changes. **Every new model with an owner id must be moved there**, or its rows are lost at login. If the model is unique per owner (such as `userId` + `symbol`), first delete the guest rows the account already has; otherwise the move throws and the guest can't log in.
- `proxy.ts` redirects logged-in users from `/login` and `/signup` to the home page of the same language; guests stay. After a login the form calls `window.location.reload()`, and the proxy does the redirect. Don't use `router.refresh()` there, and don't render a link to `/login` for logged-in users: the client router caches the redirect, and `/login` stays unreachable after logout. It reads the full session, because guests have the same cookie. It is only for redirects: still check the session wherever data is read or changed.
- Await `guestSessionSettled()` before any new sign-in method, so a late guest response can't overwrite the real session.
- Show Better Auth errors with `useAuthErrorMessage()` from `@/hooks/use-auth-error-message`. `config/auth-errors.ts` maps each error code to a key under `authErrors` in the message files; add new codes there, for example after adding a plugin.
- After adding a Better Auth plugin, update `prisma/schema.prisma` with the fields it needs and create a migration.

### Page routes

Page paths live in `routes/index.ts`, without the language prefix. Add every new page to `ROUTES` and use it in links, redirects and `proxy.ts` instead of writing the path as a string. `typedRoutes` is on in `next.config.ts`, so link targets are type checked; a path with a parameter goes in `ROUTES` as a function that returns a `Route`. Pages that logged-in users shouldn't see, and where no guest is created, also go in `AUTH_ROUTES`.

### Languages (next-intl)

English (`en`, the default) and Arabic (`ar`, right-to-left). English URLs have no prefix (`/login`), Arabic ones start with `/ar` (`/ar/login`). On a URL without a prefix, the `NEXT_LOCALE` cookie and then the browser language can redirect to `/ar`.

- Locales and routing options are in `i18n/routing.ts`. `proxy.ts` runs the logged-in redirect first, then next-intl's middleware. Its matcher skips `/api`, Next.js internals and paths with a dot.
- All visible text goes in `i18n/messages/en.json` and `i18n/messages/ar.json`, with the same keys in both. `global.d.ts` types the keys from `en.json` only, so a key missing from `ar.json` is not a type error.
- Read text with `useTranslations` in client components and `getTranslations` in async server components.
- Import `Link`, `useRouter`, `usePathname` and `redirect` from `@/i18n/navigation`, not from `next/link` or `next/navigation`. They keep the language in links, and `usePathname` returns the path without `/ar`.
- `i18n/request.ts` gets the language from `next/root-params`, so don't call `setRequestLocale`. Keep `[locale]` as the folder name, and don't add an `app/layout.tsx`: either change breaks it. Keep `generateStaticParams` in `app/[locale]/layout.tsx`: Cache Components needs a value for the `locale` root param, and every page fails without it. Root params don't work in Server Actions and Route Handlers; pass the locale explicitly there, as in `getTranslations({ locale, namespace })`.
- Use logical Tailwind classes (`ms-4`, `text-start`) instead of `ml-4` and `text-left`, so layouts flip in Arabic.

### Styling

#### Design system: Tessera

All UI, now and in the future, follows the Tessera design system: a teal primary, an amber counterpoint and cool neutral greys. The tokens are in `app/globals.css`. Don't introduce another palette, font, radius or shadow.

- **Colors:** use semantic tokens, never raw Tailwind colors or hex values. Surfaces: `bg-background`, `bg-surface`, `bg-surface-2`, `bg-surface-3`. Text: `text-ink`, `text-ink-2` (secondary). `text-ink-3` is for icons only, because its contrast is too low for small text. Lines: `border-line`, `border-line-strong`. Hex values belong only in `globals.css`, `app/icon.svg` and the `viewport` export.
- **Meaning:** `primary` for actions and charts, `warm` for the star, `success` for a rising price, `danger` for a falling one, `warning` for a lost connection. Never show a rise or fall by color alone; keep the arrow and the sign.
- **Contrast:** on a `-soft` background, use the matching `-strong` text (`bg-success-soft text-success-strong`). Text on `bg-primary` is `text-primary-foreground`, not white. White text goes on `bg-primary-deep`.
- **Shape:** `rounded-control` (buttons, fields), `rounded-surface` (cards), `rounded-tile` (small tiles), `rounded-full` (pills). Shadows are `shadow-float` and `shadow-modal` only.
- **Type:** Cairo for all text, in Arabic and English, and IBM Plex Mono for numbers. Use `.num` for every price, change and count, and `.eyebrow` for column and card labels.
- **Patterns:** `.weave` on `bg-primary-deep` panels only. No decorative backdrops behind headings and no patterned chart fills; keep screens calm and dense. The price chart is `success` or `danger` by its trend over the period.
- **Reuse first:** `Container` (page title, loading and error states with retry), `StateMessage` (empty states), `PageHeading`, `StockTile`, `LivePrice`, `PriceChange`, `Sparkline`, `StockList`, `StarButton`, `MarketOverview`, `TickerTape`. `StockTile` shows the company logo from Parqet's logo service, and the first two letters of the symbol if the image fails.
- Check every new screen in English and Arabic, light and dark, and at phone width.

#### Setup

Tailwind CSS v4 runs through the `@tailwindcss/turbopack` loader rule in `next.config.ts`, so there is no PostCSS config and no `tailwind.config.*`. Theme tokens are defined in `app/globals.css` under `@theme inline`. Dark mode uses `next-themes`: it follows the system setting until the user picks a theme with `ThemeSwitcher`, and sets `data-theme` on `<html>`, not a `.dark` class. Switch looks with the tokens or `dark:`, never with `prefers-color-scheme`, which ignores the user's choice.

shadcn/ui components (Base UI, `base-nova` style) live in `components/ui/`. Add only the ones you need with `pnpm dlx shadcn@4.24.1 add <name>`, then pin any dependency it adds and restyle the component with Tessera tokens. `rtl` is on in `components.json`, so the CLI writes logical classes. Don't copy components from Radix-based projects or add Radix packages: Base UI and Radix components don't mix.

## Code style

- Before writing a helper or any general-purpose logic (dates, scales, formatting, debouncing and so on), look for a library that already does it: first in the installed packages, then on npm. If a well-maintained one fits, install it, pinned, instead of writing the code from scratch. For example, `d3-scale` picks the chart's time ticks.
- One component per file. Only the shadcn files in `components/ui/` hold several.
- Constants go in `config/constants/<topic>.ts`, not at the top of a component, hook or helper. In the market server they go in `apps/market/src/constants/`.
- Every context, with its provider and the hooks that read it, goes in `context/<name>-context.tsx`.
- Wrap data views in `Container` from `@/components/common/container` and pass `isLoading`, `skeleton`, `isError` and `onRetry`, instead of writing those states again.
- Every request, over HTTP or the socket, goes through React Query (react-query-kit routers, `useQuery` or `useMutation`), and its loading, error and retry states come from there: `isPending`, `isError`, `isPlaceholderData`, `refetch` and the mutation's `isPending`. Never keep a request's state in `useState` (`isLoading`, `hasError`, an attempt counter) or guard against a stale response with an `isCurrent` flag; React Query already cancels and dedupes. A hook may combine a query's state with another source, as `useWatchlist` does with the guest session, but it derives the result while rendering and never stores it. The exceptions are live prices from the socket store (`useSyncExternalStore` in `context/market-context.tsx`) and Better Auth's `useSession`, which keep their own state.
- Every other custom hook goes in `hooks/`, one per file, named `use-<name>.ts` after the hook it exports, never inside `components/`. React Query routers go in `hooks/api/`, and the hooks that read a context stay in its `context/` file.
- Prefer standard Tailwind classes over arbitrary values, and never share a long class string through a constant; make a component instead. When classes depend on a state or variant, define them with `cva` in the component's own file, not as a class map in `config/constants/`. Lists with columns use `components/ui/table.tsx`.

Every form uses React Hook Form and zod:

- Call `useForm` with `zodResolver` and a schema from `schemas/`. Never keep field values in `useState`.
- Build it with `Form` and `FormInput` from `@/components/form`. `Form` shows the spinner, disables the submit button and displays the root error. Don't put together the `Field` parts of `components/ui/field.tsx` in a feature component: if no wrapper fits, add one to `components/form/`. A widget without a wrapper joins the same form through `Controller`.
- The submit state comes from `formState.isSubmitting`, which `Form` reads itself, or from a mutation's `isPending`, passed as `isPending`. Pass `isPending` to keep the spinner during navigation too. Never track it with `useState`.
- Every rule for a field lives in its zod schema. Don't check a length in the component or write a `maxLength` number there; read limits from the schema.
- To fill a form from fetched data, pass the data as `useForm`'s `values` option, not `useEffect` with `reset`.
- Search and filter inputs aren't forms, and don't need this.

All zod schemas, for forms and queries, live in `schemas/<domain>.ts`, shared by client and server code; never in `components/` or `lib/dal/`. Keep them pure: only zod, types and constants from `@tickr/shared`, no imports from `lib/dal`, `lib/prisma` or `server-only`, and no database checks inside a schema (do those in the DAL or the action). Form messages are translated, so export a function that takes the `validation` translator (such as `createLoginSchema(t)` in `schemas/auth.ts`).

Don't add code comments on your own; write them only when the user asks. Leave existing and generated comments as they are.

## Skills

Two procedures live in `.claude/skills/`. Use them instead of doing those jobs from memory:

- **`add-owned-model`**: use it for every new model that belongs to a user or guest, such as alerts, notes or saved settings. It covers the model, migration, schema, DAL, route handler, react-query-kit hooks, both message files and the guest merge in `mergeGuestIntoUser`. Read the watchlist files it points to before writing new ones.
- **`finalize`**: use it only when the user asks to ship a change (`/finalize`, "finalize", "ship this"). It commits on a feature branch, opens a pull request into `dev`, waits for the checks and reviews the diff against this file. It merges only when the user asks in the same request, and never touches `main`.

When a skill and this file disagree, this file wins; update the skill in the same change.

## Git workflow

Every change goes feature branch → `dev` → `main`. Never commit or push directly to `dev` or `main`.

1. Create the branch from an up-to-date `dev` (`git switch dev && git pull && git switch -c feat/<name>`), in the main checkout. Don't create a git worktree for this project.
2. Leave the changes uncommitted for the user to review. Don't commit, push or open a pull request on your own; do it only when the user asks.
3. Open the pull request into `dev`.
4. Release with a pull request from `dev` into `main`, merged with a merge commit. Squash or rebase makes the two branches diverge.

### Pull request checks

Three GitHub Actions workflows in `.github/workflows/` run on every pull request into `dev` or `main`:

- `code-checks` runs lint, the type check and the build. It uses placeholder environment values, so add any new variable the build needs to `code-checks.yml`. When a test runner is added, add a test step there.
- `trivy` fails on HIGH or CRITICAL vulnerabilities that have a fix, and on committed secrets. If the vulnerable package is a transitive dependency, pin a patched version under `overrides` in `pnpm-workspace.yaml`.
- `branch-flow` fails a pull request into `main` that doesn't come from `dev`.

Before handing over a change, run lint and the type check, and the build if routes, config or dependencies changed. Pin actions to a full commit SHA, with the version in a comment.
