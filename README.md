<div align="center">

<img src="apps/web/app/icon.svg" width="72" height="72" alt="">

# Tickr

**A mini trading app: live stock prices, price history and a personal watchlist,<br>in English and Arabic, light and dark.**

<p>
  <a href="https://github.com/karim-alomar/tickr/actions/workflows/code-checks.yml"><img src="https://github.com/karim-alomar/tickr/actions/workflows/code-checks.yml/badge.svg" alt="code-checks status"></a>
  <img src="https://img.shields.io/badge/Next.js%2016-0b0d1a?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16">
  <img src="https://img.shields.io/badge/React%2019-387671?style=flat-square&logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-387671?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Socket.IO-0b0d1a?style=flat-square&logo=socketdotio&logoColor=white" alt="Socket.IO">
  <img src="https://img.shields.io/badge/Prisma%207-387671?style=flat-square&logo=prisma&logoColor=white" alt="Prisma 7">
  <img src="https://img.shields.io/badge/Tailwind%20CSS%204-387671?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
</p>

**[Open the live app → tickr1.vercel.app](https://tickr1.vercel.app)**

[Features](#features) · [Run it locally](#run-it-locally) · [Commands](#commands) · [How it fits together](#how-it-fits-together) · [Built with AI](#built-with-ai) · [Contributing](#contributing)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/markets-dark.png">
  <img src="docs/images/markets-light.png" alt="The Markets page: market breadth, top gainer and loser, the live stock list and the watchlist">
</picture>

## Features

- **Markets:** every stock with its live price, its past 24 hours and a search.
- **Stock page:** the live price and a chart for 1D, 1W, 1M, 3M, 6M, 1Y and 5Y. Drag across the chart to measure the move between two points.
- **Watchlist:** star any stock, with or without an account. Your stars move to your account when you sign up or log in.

> [!NOTE]
> Prices are simulated on the server and reach the browser over a socket as they change. They are not real market data.

### Stock page

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/stock-dark.png">
  <img src="docs/images/stock-light.png" alt="The Nvidia page: live price, start, high and low, and the one-day price chart">
</picture>

### Watchlist and Arabic

| Watchlist | Arabic, right to left |
| :---: | :---: |
| <img src="docs/images/watchlist.png" alt="The watchlist page with four starred stocks"> | <img src="docs/images/arabic.png" alt="The Markets page in Arabic, laid out right to left"> |

## Stack

| Area | Built with |
| --- | --- |
| Workspace | pnpm workspaces and TypeScript |
| Web app | Next.js 16 (App Router, Cache Components) and React 19 |
| Live prices | Socket.IO, in a standalone market server |
| Database | PostgreSQL on Neon, through Prisma 7 |
| Accounts | Better Auth, with guest sessions |
| Languages | next-intl for English and Arabic (right to left) |
| Interface | Tailwind CSS 4, shadcn/ui and Recharts, themed with the Tessera design system |

## Run it locally

You need Node.js 22.12 or newer, [pnpm](https://pnpm.io/installation) and a PostgreSQL database on [Neon](https://neon.com).

1. Install the dependencies. This also generates the Prisma client.

   ```bash
   pnpm install
   ```

2. Copy the example environment file, then fill in the values below.

   ```bash
   cp apps/web/.env.example apps/web/.env
   ```

   | Variable | Value |
   | --- | --- |
   | `DATABASE_URL` | Neon's pooled connection string, used by the app |
   | `DATABASE_URL_UNPOOLED` | Neon's direct connection string, used by migrations |
   | `BETTER_AUTH_SECRET` | A random secret, for example from `openssl rand -base64 32` |
   | `BETTER_AUTH_URL` | The app's URL: `http://localhost:3000` locally |
   | `NEXT_PUBLIC_MARKET_URL` | The market server's URL. Defaults to `http://localhost:4000` |
   | `NEXT_PUBLIC_API_URL` | The web app's API address. Defaults to `/api`, so it can stay empty |

   Use `.env`, not `.env.local`: the Prisma CLI doesn't read `.env.local`.

3. Create the database tables.

   ```bash
   pnpm db:deploy
   ```

4. Start both apps and open [http://localhost:3000](http://localhost:3000). The Arabic version is at [/ar](http://localhost:3000/ar).

   ```bash
   pnpm dev
   ```

The market server runs on port 4000 and needs no configuration locally. To change its port (`MARKET_PORT`) or the web addresses it accepts (`MARKET_WEB_ORIGINS`), copy `apps/market/.env.example` to `apps/market/.env`.

In production, set `NEXT_PUBLIC_MARKET_URL` before the build, because Next.js puts it into the browser code, and add the web app's address to `MARKET_WEB_ORIGINS`.

## Commands

Run these from the repo root.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start both apps in development |
| `pnpm build` | Build for production |
| `pnpm start` | Run both apps in production mode |
| `pnpm lint` | Run ESLint on every package |
| `pnpm typecheck` | Check types in every package |
| `pnpm db:migrate --name <name>` | Create and apply a migration in development |
| `pnpm db:deploy` | Apply pending migrations |
| `pnpm db:studio` | Browse the data |

There are no automated tests yet.

## How it fits together

```mermaid
flowchart LR
  mock[Mock provider] --> provider[Provider interface] --> market[Market server]
  market -- Socket.IO --> web[Web app]
  web <-- Watchlist and accounts --> db[(PostgreSQL)]
```

The UI only knows the shared types and the socket, so a real data source can replace the mock without UI changes. The watchlist doesn't go through the market server: the web app stores it in PostgreSQL.

| Path | Contents |
| --- | --- |
| `apps/web/` | The Next.js app |
| `apps/market/` | The market server: provider interface, mock provider and Socket.IO events |
| `packages/shared/` | Types, socket events, chart periods and the stock list, used by both apps |

Inside `apps/web/`:

| Path | Contents |
| --- | --- |
| `app/[locale]/(market)/` | Stock list, stock page and watchlist |
| `app/[locale]/(auth)/` | Login and signup |
| `app/api/` | Route handlers |
| `components/` | Shared components; shadcn/ui ones are in `components/ui/` |
| `context/` | React contexts and their providers |
| `config/constants/` | Constant values, one file per topic |
| `hooks/api/` | API calls from the browser, with react-query-kit and axios |
| `lib/api/` | The wrapper, status codes and error handling for route handlers |
| `lib/market/` | The socket client |
| `lib/dal/` | Data access layer: the only place that queries the database |
| `schemas/` | Zod schemas for forms and queries, shared by client and server code |
| `i18n/` | Language setup, with the English and Arabic text in `i18n/messages/` |
| `routes/` | Page paths |
| `prisma/` | Database schema and migrations |
| `proxy.ts` | Redirects for logged-in users, and language routing |

## Built with AI

Tickr was built with Claude: in conversation to plan the architecture, compare options and review decisions, and with Claude Code in the repository to write code, run the checks and open pull requests. Agents leave their changes uncommitted, so every change is read before it is committed, and every change goes through a pull request.

What guides the agent lives in the repository, so every person and agent works with the same rules:

| File | Purpose |
| --- | --- |
| [`CLAUDE.md`](CLAUDE.md) | Architecture, conventions and rules, for agents and people |
| [`docs/decisions.md`](docs/decisions.md) | Every notable decision, with the reason and what it changed |
| [`.claude/skills/`](.claude/skills/) | Procedures the agent follows step by step (below) |
| [`docs/ai-workflow.md`](docs/ai-workflow.md) | How the work was done, and where the AI was corrected |

### Skills

A skill is a written procedure in `.claude/skills/<name>/SKILL.md`. Claude Code loads it when a task matches its description, or when you call it by name, so a multi-step job is done the same way every time.

| Skill | What it does | When to use it |
| --- | --- | --- |
| [`finalize`](.claude/skills/finalize/SKILL.md) | Runs lint and the type check (and the build when routes, config or dependencies changed), commits on a feature branch with a Conventional Commits message, pushes, opens a pull request into `dev`, waits for `code-checks` and `trivy`, then reviews the diff against `CLAUDE.md` and fixes what it finds. It merges only when asked, and never releases to `main`. | `/finalize` when a change is ready, or "finalize and merge" |
| [`add-owned-model`](.claude/skills/add-owned-model/SKILL.md) | Adds a new kind of per-user data end to end, following the watchlist: the Prisma model and migration, the schema, the data access layer, the route handler, the react-query-kit hooks, the text in both languages, and the step that is easiest to forget: moving a guest's rows to their account when they log in. | Any request to store something per user, such as price alerts or notes |

### Where the AI was corrected

The AI's first answer was usually reasonable but sometimes missed a constraint of this project. Two examples:

- **Prisma 8 by accident.** Installing `prisma` without a version pulled a Prisma 8 release candidate with a different API. It was replaced with Prisma 7, and `CLAUDE.md` now says to always install `@7`.
- **A race between guest and login.** The automatic guest sign-in could finish after a real login and overwrite its session. Guests are no longer created on the login and signup pages, and the form waits for any pending guest sign-in first.

Each correction became a rule in `CLAUDE.md` or an entry in `docs/decisions.md`. The full list is in [docs/ai-workflow.md](docs/ai-workflow.md).

## Contributing

Every change goes feature branch → `dev` → `main`:

1. Create a branch from an up-to-date `dev`.
2. Open a pull request into `dev`.
3. To release, open a pull request from `dev` into `main` and merge it with a merge commit.

Three checks run on every pull request into `dev` or `main`:

| Check | Fails when |
| --- | --- |
| `code-checks` | Lint, the type check or the production build fails |
| `trivy` | A dependency has a HIGH or CRITICAL vulnerability with a fix available, or a secret was committed |
| `branch-flow` | A pull request into `main` doesn't come from `dev` |

## More documentation

- [docs/decisions.md](docs/decisions.md): the decisions behind the project, with reasons
- [CLAUDE.md](CLAUDE.md): detailed conventions and the design system, for AI agents and people
- [docs/ai-workflow.md](docs/ai-workflow.md): how the project was built with AI, and where the AI was corrected
- [.claude/skills/](.claude/skills/): skills for AI agents: `finalize` (ship a change through a pull request) and `add-owned-model` (add a new kind of user data)
