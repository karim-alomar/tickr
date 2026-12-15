# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

Use pnpm only (pinned through `packageManager`); ignore the npm/yarn/bun variants in the README.

```bash
pnpm dev                # dev server on http://localhost:3000
pnpm build              # production build
pnpm start              # serve the production build
pnpm lint               # ESLint on the whole repo
pnpm lint app/page.tsx  # ESLint on one file
pnpm exec next typegen && pnpm exec tsc --noEmit  # type check

pnpm prisma generate          # regenerate the client after editing the schema
pnpm db:migrate --name <name> # create and apply a migration in development
pnpm db:deploy                # apply pending migrations (production)
pnpm db:studio                # browse the data
```

`next typegen` generates the global route types (such as `LayoutProps<"/">` in `app/layout.tsx`) that `tsc` needs on a fresh checkout.

No test runner is set up yet.

## Architecture

Tickr's home page (`app/page.tsx`) is still the `create-next-app` starter, plus an account header. `/login` and `/signup` are the auth pages, and `app/api/auth/[...all]` is Better Auth's handler. The `@/*` import alias maps to the repo root, not to a `src/` directory.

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

Every database query lives in `lib/dal/<domain>/`: the queries in `<domain>.ts`, their zod schemas in `schema.ts`, and a barrel `index.ts`. API routes, server components and actions call the DAL and never import prisma; ESLint (`no-restricted-imports`) enforces it.

- Each DAL file imports `"server-only"` and exports small typed functions that take the owner id explicitly and scope every query by it.
- The owner id is `session.user.id` from `getSession()` in `lib/session.ts`, never a value sent by the client.
- `lib/dal/auth` only holds Better Auth's Prisma adapter; Better Auth runs its own queries.

### Auth (Better Auth)

- `SessionProvider` in `app/layout.tsx` shares the session; client components read it with `useSession()` from `@/components/session-provider`. It also creates a guest on the first visit to any page except `/login` and `/signup`, where it could overwrite a login in progress: it calls `signIn.anonymous()`, which stores a `user` row with `isAnonymous: true` and sets an httpOnly session cookie. Check `user.isAnonymous` wherever a real account is required.
- When a guest logs in or signs up, `onLinkAccount` in `lib/auth.ts` calls `mergeGuestIntoUser`, which moves the guest's rows to the account and deletes the guest in one transaction. The user id changes. **Every new model with an owner id must be moved there**, or its rows are lost at login. If the model is unique per owner (such as `userId` + `symbol`), first delete the guest rows the account already has; otherwise the move throws and the guest can't log in.
- `proxy.ts` redirects logged-in users from `/login` and `/signup` to `/`; guests stay. After a login the form calls `window.location.reload()`, and the proxy does the redirect. Don't use `router.refresh()` there, and don't render a link to `/login` for logged-in users: the client router caches the redirect, and `/login` stays unreachable after logout. It reads the full session, because guests have the same cookie. It is only for redirects: still check the session wherever data is read or changed.
- Await `guestSessionSettled()` before any new sign-in method, so a late guest response can't overwrite the real session.
- After adding a Better Auth plugin, update `prisma/schema.prisma` with the fields it needs and create a migration.

### Styling

Tailwind CSS v4 runs through the `@tailwindcss/turbopack` loader rule in `next.config.ts`, so there is no PostCSS config and no `tailwind.config.*`. Theme tokens are defined in `app/globals.css` under `@theme inline`. Dark mode follows `prefers-color-scheme`; there is no `.dark` class.

shadcn/ui components (Base UI, `base-nova` style) live in `components/ui/`. Add only the ones you need with `pnpm dlx shadcn@4.24.1 add <name>`, then pin any dependency it adds.

## Code style

Build forms with `Form` and `FormInput` from `@/components/form`: `Form` shows the spinner, disables the submit button and displays the root error. Pass `isPending` to keep the spinner during navigation.

Form zod schemas live in `schema/<name>.ts` (such as `schema/auth.ts`), never in `components/`. DAL schemas stay in `lib/dal/<domain>/schema.ts`.

Don't add code comments on your own; write them only when the user asks. Leave existing and generated comments as they are.

## Git workflow

Never commit or push directly to `main`. For every change, create a new branch from `main` (in its own git worktree, with dependencies installed there), and leave the changes there uncommitted for the user to review.

Don't commit, push or open a pull request on your own; do it only when the user asks. Pull requests go into `main`.
