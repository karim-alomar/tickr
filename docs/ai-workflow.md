# Working with AI

Tickr was built with AI throughout, in planning, writing code, reviewing and deploying. This page describes how, and where the AI's first answer was wrong and what changed because of it.

## Tools

- **Claude, in conversation:** to plan the architecture, compare options, explain unfamiliar code and review decisions before they were built.
- **Claude Code, in the repository:** to write and change the code, run the checks and open pull requests, guided by the files below.

## What the repository gives the agent

| File | Purpose |
| --- | --- |
| [`CLAUDE.md`](../CLAUDE.md) | Architecture, conventions and rules for anyone working on the code, people or agents |
| [`docs/decisions.md`](decisions.md) | Every notable decision, with the reason and what it changed |
| [`.claude/skills/finalize`](../.claude/skills/finalize/SKILL.md) | Commit, push, open a pull request into `dev`, wait for the checks and review the diff against `CLAUDE.md` |
| [`.claude/skills/add-owned-model`](../.claude/skills/add-owned-model/SKILL.md) | Add a new kind of user data end to end, including the guest merge, following the watchlist |
| [`.github/workflows`](../.github/workflows) | Lint, type check, build, vulnerability and secret scans on every pull request |

Rules that shape the work live in these files, not in personal settings, so every person and agent on the repo gets the same ones.

## How a change was made

1. **Decide first.** Talk through the options and their costs before any code: for example a monorepo or not, Socket.IO or polling, guests or required accounts.
2. **Give a narrow task.** One feature or fix per branch, with the decision and the files it touches.
3. **Review everything.** Agents leave their changes uncommitted; I read the diff, ask about anything I don't understand, and only then commit.
4. **Record it.** A decision goes into `docs/decisions.md` in the same change, and a rule the agent got wrong goes into `CLAUDE.md` so it doesn't happen again.
5. **Ship through checks.** Every change goes feature branch → `dev` → `main`, with the pull request checks.

## Where the AI was corrected

- **Prisma 8 by accident.** Installing `prisma` without a version pulled a Prisma 8 release candidate, with a different API and a dozen new packages. It was replaced with Prisma 7, and `CLAUDE.md` now says to always install with `@7`.
- **Base UI instead of Radix.** `shadcn init` chose Base UI on its own, because it became shadcn's default. It was kept on purpose and recorded, and `CLAUDE.md` warns against copying Radix-based components in.
- **Neon's managed auth.** Neon now offers Better Auth as a managed service, which looked simpler. It doesn't support the anonymous plugin that guests rely on, so Better Auth runs in the app instead.
- **A race between guest and login.** The first guest sign-in could finish after a real login and overwrite its session. Guests are no longer created on the login and signup pages, and the form waits for any pending guest sign-in first.
- **`generateStaticParams` removed as unused.** It looked like dead code, and removing it broke every page: Cache Components needs a value for the `locale` root parameter. It came back, with a rule in `CLAUDE.md`.
- **Schemas inside the data access layer.** Putting form schemas in `lib/dal` meant client components imported from server code. They moved to `schemas/`, and the data access layer is server-only again.
- **A Suspense boundary in the wrong place.** A refactor moved `useSearchParams` above its `<Suspense>` boundary, where the boundary no longer covered it. The review caught it and the component was split again.
- **Deployment settings.** A `${{PORT}}` value suggested for Render is Railway syntax and would have crashed the server. On Railway, a "CORS" error in the browser turned out to be a 502 from a domain pointing at the wrong port.
- **Code that worked but didn't fit the project.** Reviews also caught code that ran fine but broke the project's structure, and each case became a rule in `CLAUDE.md`:
  - Several components in one file, such as the stock detail page. Now one component per file.
  - API calls written ad hoc. Now every domain has a react-query-kit router that calls the API through the shared axios `caller`, in `hooks/api/<domain>.ts`.
  - Long custom Tailwind class strings shared through constants, such as a grid layout for stock rows. Now standard classes, a component instead of a shared class string, and `cva` for variants.
  - Constants such as `MAX_STOCKS` declared at the top of components. Now in `config/constants/`.
  - Contexts and providers defined inside components. Now in `context/`.
  - Loading and error states written again in every view. Now one `Container` component handles them, with a retry.
  - Route handlers returning data and errors in different shapes. Now every handler returns `NextResponse.json` through `apiHandler`, which turns errors into translated responses.

The common thread: the AI's first answer was usually reasonable but missed a constraint specific to this project. Writing those constraints down in `CLAUDE.md` and `docs/decisions.md` is what made later answers right the first time.
