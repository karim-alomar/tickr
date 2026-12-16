# Decisions

The notable decisions behind Tickr: what was decided, why, and what it changed. Add an entry in the same change that makes the decision. If a decision is replaced, update its entry and say what replaced it.

## Product

### Live prices go over a socket

- **Decision:** send live prices with Socket.IO, from a standalone market server. Never poll.
- **Why:** the server pushes a price as soon as it changes, over one open connection, instead of every client asking again and again. The server is separate because Next.js isn't built to hold long-lived connections.
- **What it changes:** Tickr runs as two processes, the Next.js app and the market server, started together by one command. Every view needs a disconnected state.

### A pnpm monorepo

- **Decision:** one repository with pnpm workspaces: `apps/web` (the Next.js app), `apps/market` (the market server) and `packages/shared` (types, socket events and the stock list).
- **Why:** the two apps must agree on the shape of prices and socket events. With one shared package, a change on one side that breaks the other fails the type check at once, instead of two copies drifting apart. Each app keeps its own dependencies and is deployed on its own.
- **What it changes:** shared code goes in `packages/`, never copied between apps. `apps/web` lists `@tickr/shared` in `transpilePackages`. Turborepo isn't used: pnpm workspaces are enough at this size, and it can be added if builds get slow. Paths elsewhere in this file, such as `lib/dal/` or `proxy.ts`, are inside `apps/web`.

### Market data sits behind a provider interface

- **Decision:** the app reads market data through an interface, with a mock provider behind it for now.
- **Why:** a real provider can replace the mock without touching the UI.
- **What it changes:** the UI never imports the mock. Every provider must keep a stock's live price equal to the last point of its chart. The interface is in `apps/market/src/providers/provider.ts`.

### Price history comes over the socket

- **Decision:** the web app asks for a chart with a `market:history` event and gets the points back as the reply, on the same connection as the live prices.
- **Why:** the browser needs one connection for all market data, with one disconnected state.
- **What it changed:** the server and the browser add prices to a chart with the same function, `appendPrice` in `@tickr/shared`. Reconnecting loads the chart again.

### The watchlist loads in the browser

- **Decision:** the browser loads the watchlist from `GET /api/watchlist` once there is a session, and changes it with `PUT /api/watchlist`.
- **Why:** a new visitor has no session while the server renders, because the guest is created in the browser. Loading on the client works the same for new guests, returning guests and accounts, and the pages stay static.
- **What it changed:** stars are disabled for a moment on the first load. A failed change is undone, with a message.

### HTTP calls use react-query-kit and axios

- **Decision:** the browser calls our API routes through react-query-kit routers in `hooks/api/`, with one axios client. The routes share one wrapper, `apiHandler`. Live prices and price history stay on the socket.
- **Why:** it is the pattern of our other projects. React Query handles caching, retries and shared state, so the watchlist needs no provider of its own. The wrapper gives every route the same session check and the same error shape.
- **What it changed:** the watchlist's server action became a `PUT` route. Error responses are translated with the `Accept-Language` header, and unexpected errors never show their details. `Container` shows loading and error states on the page with a retry button, so the rest of the page keeps working.

### No trading features

- **Decision:** buying, selling and portfolios are out of scope.
- **Why:** Tickr focuses on prices, price history and the watchlist.
- **What it changes:** nothing is designed or modelled for trading until it is asked for.

## Framework and database

### Cache Components

- **Decision:** keep `cacheComponents` and `partialPrefetching` on in Next.js. They came with the project scaffold (PR #1).
- **Why:** a page can show its static part at once while live data streams in, and nothing is cached unless the code asks for it.
- **What it changed:** components that read uncached data or cookies need a `<Suspense>` boundary. `app/[locale]/layout.tsx` must keep `generateStaticParams`, or every page fails.

### Environment variables in one place per app

- **Decision:** each app reads its environment variables in one place and shares them as a typed object: `apps/market/src/env.ts`, and `config/env/server.ts` and `config/env/client.ts` in the web app.
- **Why:** names and defaults were spread across files, and a missing value only showed up later as an unrelated error. The web app has two files so that server values, such as the database URL, can't be imported into browser code.
- **What it changed:** the market server and the web app's server code check their variables with zod and fail with a clear message. The market server now depends on zod. ESLint rejects `process.env` elsewhere, except in `prisma.config.ts`, which must load without its variable so that `prisma generate` works on a fresh clone.

### Prisma 7, not 8

- **Decision:** stay on Prisma 7, with `prisma`, `@prisma/client` and `@prisma/adapter-neon` at the same version (PR #2).
- **Why:** npm's `latest` tag installed a Prisma 8 release candidate, which has a different API and isn't stable.
- **What it changed:** the Prisma 8 packages were removed. Always install with an explicit `@7`. Moving to Prisma 8 will be a separate change once it is stable.

### Neon with two connection strings

- **Decision:** the app uses `DATABASE_URL` (pooled) and the Prisma CLI uses `DATABASE_URL_UNPOOLED` (direct) (PR #2).
- **Why:** migrations should not go through Neon's connection pooler.
- **What it changed:** both variables are needed in `.env`. `prisma.config.ts` reads the direct one and `lib/prisma.ts` the pooled one, through `serverEnv`.

### Data access layer

- **Decision:** every database query lives in `lib/dal/<domain>/`. Functions take the owner id explicitly and limit every query to that owner (PR #3).
- **Why:** it keeps database access in one place, and every query is limited to its owner.
- **What it changed:** pages, API routes and actions call the DAL. ESLint rejects Prisma imports anywhere else, except in `lib/prisma.ts` and `prisma.config.ts`. The DAL is server code only; client components never import from it.

## Accounts

### Better Auth in the app, not Neon Auth

- **Decision:** run Better Auth inside the Next.js app, with its tables in our Prisma schema, and use Neon only as the database.
- **Why:** Neon's managed auth doesn't support Better Auth's anonymous plugin, which guests depend on. Keeping the auth tables in our schema also lets other tables relate to `user` directly.
- **What it changed:** Better Auth's setup and upgrades are ours to maintain.

### Visitors start as guests

- **Decision:** the app works without logging in. The first visit creates a Better Auth anonymous user, with an httpOnly session cookie (PR #3).
- **Why:** people can use Tickr right away and keep what they did when they log in or sign up.
- **What it changed:** guests are rows in the `user` table with `isAnonymous: true`, so code that needs a real account must check that field. Every visit without a session adds a guest row, including visitors who never come back; nothing removes them yet.

### A guest is merged into the account

- **Decision:** at login or signup, `mergeGuestIntoUser` moves the guest's rows to the account and deletes the guest, in one transaction (PR #3).
- **Why:** Better Auth gives the account a new user id, so the guest's data has to move. With one transaction, a failed move loses nothing.
- **What it changed:** every new table with an owner must be added to that function. The first one is `watchlist_item`. A guest can log in to an account that already has data, so each move must skip rows the account already has, such as a stock starred on both.

### One shared session in the layout

- **Decision:** `SessionProvider` in the root layout loads the session and creates the guest (PR #3). It replaced guest creation inside the account header.
- **Why:** the session is needed across the app, not by one component.
- **What it changed:** client components call `useSession()` from `@/context/session-context`. No guest is created on `/login` and `/signup`, where a late guest response could overwrite a real login.

### The proxy redirects logged-in users

- **Decision:** `proxy.ts` sends logged-in users away from `/login` and `/signup` (PR #3). It replaced a redirect in the browser.
- **Why:** the redirect happens on the server, before the page loads.
- **What it changed:** the proxy reads the full session, because guests have the same cookie as real users. After a login the form does a full page reload: with `router.refresh()`, Next.js's client router cache kept the redirect, so `/login` couldn't be opened after logging out.

### Auth errors in their own file

- **Decision:** `config/auth-errors.ts` maps Better Auth error codes to translated messages (PR #4).
- **Why:** the mapping is separate from the form, so any form can reuse it.
- **What it changed:** forms use `useAuthErrorMessage()`. Only codes that email and password login can return are listed; other codes show a general message.

## Interface

### shadcn/ui on Base UI, added one component at a time

- **Decision:** use shadcn/ui with Base UI as its primitive library (`base-nova` in `components.json`), and add only the components that are needed (PR #3).
- **Why:** Base UI is shadcn's default for new projects, and the project doesn't carry components it doesn't use.
- **What it changed:** `components/ui/` holds only what the app uses, in the default theme. Components from Radix-based projects don't drop in as they are; add them with the shadcn CLI so they come in the Base UI version.

### One reusable form

- **Decision:** build every form with `Form` and `FormInput`, on React Hook Form and zod (PR #3).
- **Why:** forms share the same loading and error behaviour instead of each repeating it.
- **What it changed:** `Form` shows the spinner, blocks double submits and displays the general error.

### Zod schemas live in `schemas/`

- **Decision:** every zod schema, for forms and queries, lives in `schemas/<domain>.ts`. PR #3 had them in `schema/`, and PR #4 moved them into the DAL; this moved them out again.
- **Why:** inside the DAL, client components had to import from server code, so the DAL needed an exception for its schema files and its barrels couldn't export server-only functions. In a shared folder, the same schema checks a form in the browser and its action on the server, and the DAL is server-only with no exceptions.
- **What it changed:** `lib/dal/auth/schema.ts` became `schemas/auth.ts`, and `lib/dal/user/schema.ts` became `schemas/user.ts`. Schemas stay pure: only zod, types and constants from `@tickr/shared`, no imports from `lib/dal`, `lib/prisma` or `server-only`, and no database checks.

### Login returns to the page you came from

- **Decision:** links to `/login` and `/signup` carry the current page in `callbackUrl`, and the proxy redirects there after login. The path has no language prefix, so it opens in the language used on the login page.
- **Why:** someone who logs in from a stock page expects to land on that stock again, not on the home page.
- **What it changed:** use `AuthLink` for these links. Only paths inside Tickr are accepted; anything else goes to the home page, so a crafted link can't send people to another site after login.

## Design

### The Tessera design system

- **Decision:** all UI uses Tessera, the design system from our boilerplate project: teal, amber, cool greys and Readex Pro. It replaced shadcn's default theme and Geist.
- **Why:** one set of tokens keeps every screen consistent, in light and dark. Geist has no Arabic letters; Readex Pro covers Arabic and Latin, so both languages share one typeface.
- **What it changed:** only the tokens were brought over, not the components: the boilerplate uses Radix and this app uses Base UI. Dark mode first followed only the system setting; the theme switcher below replaced that. The rules are in `CLAUDE.md` under "Design system: Tessera".

### A theme switcher with next-themes

- **Decision:** a button in the header switches between light and dark. Until someone uses it, Tickr follows the system setting. `next-themes` handles it, as in our other projects.
- **Why:** people may want a different theme here than on the rest of their device. The library applies the saved theme before the first paint, so the page doesn't flash, and pages stay prerendered because the choice is in `localStorage`, not a cookie.
- **What it changed:** the dark tokens apply under `[data-theme="dark"]` instead of `prefers-color-scheme`, and so does Tailwind's `dark:` variant. The choice is saved per browser, not per account.

### Recharts for charts

- **Decision:** draw price charts with shadcn's Chart component, which uses Recharts. TradingView's lightweight-charts was the alternative.
- **Why:** it draws SVG, so colors come straight from the Tessera tokens and follow light and dark mode. Charts have fewer than 300 points, so a faster canvas library isn't needed.
- **What it changed:** the small charts in the stock list are plain SVG, because a full chart per row would be wasteful. `d3-scale` picks the dates on the time axis, because Recharts spaces them evenly instead of putting them on whole hours, days or months.

### Charts and prices look the same in Arabic

- **Decision:** charts run left to right in both languages, and prices use Western digits with the dollar sign first.
- **Why:** prices line up with the Latin stock symbols, and a chart has the same shape in both languages.
- **What it changed:** components format through `useMarketFormat()`. Dates and labels are still translated.

### Letters instead of company logos

- **Decision:** each stock shows a tile with its first letter.
- **Why:** logos are trademarks and would need an outside source.
- **What it changed:** every stock in the list gets a tile, with no image to add.

## Languages

### English and Arabic with next-intl

- **Decision:** support English and Arabic with next-intl. English is the default and has no URL prefix; Arabic uses `/ar` and reads right to left (PR #4).
- **Why:** to serve both Arabic and English speakers. Reading the language from the URL, not from cookies or headers, lets Next.js prerender both.
- **What it changed:** pages moved under `app/[locale]/`, text moved to message files (now `i18n/messages/en.json` and `i18n/messages/ar.json`), and `proxy.ts` also runs next-intl's middleware. Every new page needs its text in both files.

### The language switcher is in the layout

- **Decision:** put the switcher in the layouts, not in each page. PR #4 had it in the root layout; it is now in the headers of the `(market)` and `(auth)` layouts, which have different designs.
- **Why:** every page gets it, including new ones. A layout isn't rebuilt on each navigation, as a template would be.
- **What it changed:** pages don't add their own switcher.

### Page paths in one place

- **Decision:** page paths live in `routes/index.ts` (PR #4), and `typedRoutes` is on in `next.config.ts`.
- **Why:** the list of auth pages existed in two places and could drift apart. With typed routes, a link to a page that doesn't exist fails the type check.
- **What it changed:** links, redirects and the proxy use `ROUTES` and `AUTH_ROUTES` instead of written-out paths. A path with a parameter goes in `ROUTES` as a function that returns a `Route`.

## Workflow

### Changes go through dev

- **Decision:** every change goes feature branch → `dev` → `main`, and `branch-flow` enforces it. This replaced the earlier rule of branching from `main`.
- **Why:** changes are tested together on `dev` before they are released.
- **What it changed:** pull requests go into `dev`, and only `dev` can go into `main`. Releases use a merge commit, because squash or rebase makes the two branches diverge.

### Checks on every pull request

- **Decision:** run `code-checks` (lint, types, build) and `trivy` (vulnerabilities, leaked secrets) on pull requests into `dev` and `main`.
- **Why:** broken code, known vulnerabilities and secrets are caught before they are merged.
- **What it changed:**
  - The workflows are in `.github/workflows/`. Actions are pinned to commit SHAs, so a moved tag can't change what runs.
  - Better Auth's Prisma adapter moved from `lib/auth.ts` to `lib/dal/auth/adapter.ts`, because the old import broke the DAL lint rule.
  - `effect`, which Prisma brings in, is pinned to 3.22.6 in `pnpm-workspace.yaml`. Versions up to 3.22.0 have a HIGH vulnerability ([GHSA-7589-6fvf-x4pw](https://github.com/advisories/GHSA-7589-6fvf-x4pw)). Remove the pin once Prisma requires a patched version itself.

### Agents don't commit on their own

- **Decision:** AI agents leave their changes uncommitted, and commit, push or open a pull request only when asked. The rules for agents live in `CLAUDE.md`, in this repo.
- **Why:** a person reviews the work first, and everyone who works on the repo gets the same rules.
- **What it changed:** the workflow is written in `CLAUDE.md` under "Git workflow".

## Still open

- **Guest cleanup:** guests who never return stay in the `user` table. Options are a scheduled job that deletes old guests without data, or creating the guest only at the first watchlist action.
- **Language detection:** first-time visitors with an Arabic browser are sent to `/ar`, which is next-intl's default. Whether to always start in English hasn't been decided.
- **Unknown stocks:** `/stocks/<unknown>` shows the not-found page but answers with status 200, because the page starts streaming before the symbol is checked.
