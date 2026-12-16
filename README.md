# Tickr

A mini trading app: live stock prices, price history and a personal watchlist, in English and Arabic, light and dark.

- **Markets:** every stock with its live price, its past 24 hours and a search.
- **Stock page:** the live price and a chart for 1D, 1W, 1M, 3M, 6M, 1Y and 5Y.
- **Watchlist:** star any stock, with or without an account. Your stars move to your account when you sign up or log in.

Prices are simulated on the server and reach the browser over a socket as they change.

## Stack

- pnpm workspaces and TypeScript
- Next.js 16 (App Router, Cache Components) and React 19
- Socket.IO, in a standalone market server
- PostgreSQL on Neon, through Prisma 7
- Better Auth, with guest sessions
- next-intl for English and Arabic (right to left)
- Tailwind CSS 4, shadcn/ui and Recharts, themed with the Tessera design system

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

```
mock provider → provider interface → market server → Socket.IO → web app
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
