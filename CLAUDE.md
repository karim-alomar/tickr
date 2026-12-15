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
```

`next typegen` generates the global route types (such as `LayoutProps<"/">` in `app/layout.tsx`) that `tsc` needs on a fresh checkout.

No test runner is set up yet.

## Architecture

Tickr is still the `create-next-app` starter: a single App Router route in `app/`, with no data layer or API routes. The `@/*` import alias maps to the repo root, not to a `src/` directory.

### Cache Components is on

`next.config.ts` enables `cacheComponents` and `partialPrefetching`, which change how routes are written:

- Data fetching is dynamic by default. Opt in to caching with the `use cache` directive, `cacheLife` and `cacheTag`.
- Each route is prerendered to a static shell, and dynamic content streams in. Wrap components that read uncached data or runtime APIs (`cookies()`, `headers()`) in `<Suspense>`; otherwise Next.js reports a blocking route.
- Don't export `runtime` from a route segment, not even `'nodejs'`; it is unsupported.
- Recently visited routes stay mounted but hidden (React `<Activity>`) after client-side navigation. Component state survives, while effects are cleaned up and then recreated on return.
- Links prefetch one shared App Shell per route. Use `<Link prefetch={true}>` to also prefetch content that depends on `params` or `searchParams`.

Before working on data fetching, caching or navigation, read these under `node_modules/next/dist/docs/app/`: `getting-started/caching.md`, `guides/preserving-ui-state.md` and `guides/optimizing-prefetching.md`.

### Styling

Tailwind CSS v4 runs through the `@tailwindcss/turbopack` loader rule in `next.config.ts`, so there is no PostCSS config and no `tailwind.config.*`. Theme tokens are defined in `app/globals.css` under `@theme inline`. Dark mode follows `prefers-color-scheme`.

## Git workflow

Never commit or push directly to `main`. For every change, create a new branch from `main` (in its own git worktree, with dependencies installed there), commit and push to it, then open a pull request into `main`.
