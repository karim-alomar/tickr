---
name: finalize
description: Ship the current working-tree changes through this repo's flow — commit on a feature branch, push, open a pull request into dev, wait for the checks, review the diff against CLAUDE.md, fix findings and push again. Use when the user says "finalize", "/finalize" or "ship this". Merges only when the user asks for it in the same request.
---

# Finalize

Take the uncommitted work through Tickr's pull request flow. Run the steps in order and report the result of each. Stop and ask the user when a step fails in a way that needs a human decision: an auth failure, a merge conflict, a failing check you can't fix safely, or a review finding that changes behaviour.

Invoking this skill is the user asking to commit, push and open a pull request, as `CLAUDE.md` requires. It does not cover merging unless the user says so in the same request, and it never releases to `main`.

## Preconditions

1. There is something to ship: `git status --short`. If the tree is clean, say so and stop.
2. The tooling works: `git remote -v` shows `origin`, and `gh auth status` succeeds. If not, report it and stop.
3. The branch is a feature branch. If the current branch is `dev` or `main`, create one from an up-to-date `dev` first (`git switch dev && git pull && git switch -c <type>/<name>`), carrying the changes over. Never commit to `dev` or `main`.
4. The checks pass, from the repo root:
   - `pnpm lint`
   - `pnpm typecheck`
   - `pnpm build`, only if routes, config or dependencies changed, and not while a dev server may be running.
   Fix failures caused by this change. If a failure is unrelated, report it and stop.

## Steps

1. **Commit** everything with `git add -A` and a Conventional Commits message (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`) that says what changed and why. Check the staged files first: no `.env`, no secrets, no personal paths.
2. **Push**: `git push -u origin <branch>`.
3. **Open the pull request into `dev`**: `gh pr create --base dev`, with a title in the same style as the commit and a body that lists what changed, why, and how it was checked. Mention any entry added to `docs/decisions.md`.
4. **Wait for the checks**: `gh pr checks --watch`. `code-checks`, `trivy` and, for `main`, `branch-flow` must pass. Fix a failure caused by this change, commit and push again.
5. **Review** the diff (`gh pr diff`) against `CLAUDE.md` and `docs/decisions.md`. Look in particular for:
   - Prisma used outside `lib/dal`, or a DAL query not limited to its owner.
   - A schema outside `schemas/`, or a schema that imports server code.
   - A new model with an owner that `mergeGuestIntoUser` doesn't move.
   - Text missing from `messages/en.json` or `messages/ar.json`.
   - Uncached data or `useSearchParams` outside a `<Suspense>` boundary.
   - A notable decision with no entry in `docs/decisions.md`, or a setup change with no README update.
   - Code comments the user didn't ask for.
6. **Fix** real findings, run the checks again, commit and push. Leave findings that change behaviour for the user, and list them.
7. **Merge only if the user asked for it** in this request: `gh pr merge <number> --merge --delete-branch`, then `git switch dev && git pull`. Otherwise stop after the review.

## Report

The branch, the commit, the pull request URL, the check results, what the review found and what was fixed, what was left for the user, and whether the pull request was merged.
