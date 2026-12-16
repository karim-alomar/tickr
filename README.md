# Tickr

A mini trading app: live stock prices, price history and a personal watchlist, in English and Arabic.

**Status:** accounts, guest sessions, both languages and the database are in place. The stock list, stock detail and watchlist are not built yet, so the home page is still a starter page.

## Stack

- Next.js 16 (App Router, Cache Components) and React 19
- PostgreSQL on Neon, through Prisma 7
- Better Auth, with guest sessions
- next-intl for English and Arabic (right to left)
- Tailwind CSS 4 and shadcn/ui, themed with the Tessera design system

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
   | `NEXT_PUBLIC_API_URL` | Not used yet; leave it empty |

   Use `.env`, not `.env.local`: the Prisma CLI doesn't read `.env.local`.

3. Create the database tables.

   ```bash
   pnpm db:deploy
   ```

4. Start the app and open [http://localhost:3000](http://localhost:3000). The Arabic version is at [/ar](http://localhost:3000/ar).

   ```bash
   pnpm dev
   ```

## Commands

Run these from the repo root.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Build for production |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Check types |
| `pnpm db:migrate --name <name>` | Create and apply a migration in development |
| `pnpm db:deploy` | Apply pending migrations |
| `pnpm db:studio` | Browse the data |

There are no automated tests yet.

## Project structure

The repo is a pnpm monorepo. The web app is in `apps/web/`, and these paths are inside it:

| Path | Contents |
| --- | --- |
| `app/[locale]/` | Pages and the root layout |
| `app/api/auth/` | Better Auth's handler |
| `components/` | Shared components; shadcn/ui ones are in `components/ui/` |
| `config/`, `hooks/` | Auth error mapping and shared React hooks |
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
