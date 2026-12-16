---
name: add-owned-model
description: Add a new kind of user data to Tickr — a Prisma model that belongs to a user or guest, with its migration, schema, DAL, API route, client hooks and the guest merge. Use when the user asks to store something per user, such as notes, alerts or saved settings. The watchlist is the worked example.
---

# Add an owned model

Data that belongs to a person must work for guests and survive login: when a guest signs up or logs in, `mergeGuestIntoUser` moves the guest's rows to the account. Missing that step loses the guest's data at login, so it is not optional.

Follow the steps in order. The watchlist (`WatchlistItem`) is the reference for every step; read its files before writing new ones. Paths are inside `apps/web/` unless they start with `packages/`.

## 1. Confirm the shape

Before writing code, agree with the user on the model's fields, whether a user can have one row per value (a unique constraint, like one watchlist row per stock), and what a guest's rows become at login: moved, merged or dropped. Record the answer in `docs/decisions.md` at the end.

## 2. Prisma model

In `prisma/schema.prisma`:

- PascalCase singular name, `@@map` to a singular snake_case table (`watchlist_item`). Fields stay camelCase.
- A `userId` with `user User @relation(fields: [userId], references: [id], onDelete: Cascade)`, and the back relation on `User`.
- `@@unique([userId, <field>])` when a user can have only one row per value.

Reference: `model WatchlistItem`.

## 3. Migration

From the repo root: `pnpm db:migrate --name add_<model>`. Read the generated SQL before keeping it. Never edit an applied migration; add a new one.

## 4. Schema

In `schemas/<domain>.ts`: the zod schemas for what the client sends and what the API returns, and their inferred types. Keep the file pure: zod, types and constants from `@tickr/shared` only. Use `STOCK_SYMBOLS` for stock symbols rather than `z.string()`.

Reference: `schemas/watchlist.ts`.

## 5. Data access layer

In `lib/dal/<domain>/<domain>.ts`, with a barrel `index.ts`:

- `import "server-only"` first.
- Every function takes the owner id as its first argument and limits every query to it.
- Make writes safe to repeat: `upsert` to add, `deleteMany` with the owner id to remove.

Reference: `lib/dal/watchlist/`.

## 6. API route

In `app/api/<domain>/route.ts`, wrap each handler in `apiHandler` from `@/lib/api`. Take the owner from the handler's `user`, never from the request. Parse the body with the schema from step 4. Return `NextResponse.json<ApiResponse<T>>({ data })`.

Reference: `app/api/watchlist/route.ts`.

## 7. Client hooks

- `hooks/api/<domain>.ts`: a react-query-kit `router` with the queries and mutations. Put `userId` in the query variables even if the fetcher ignores it: it is part of the cache key, so the data loads again when a guest logs in.
- `hooks/use-<domain>.ts`: the hook components use. It reads the session, updates the cache optimistically, rolls back and shows a toast on error, and exposes loading and error states.

References: `hooks/api/watchlist.ts`, `hooks/use-watchlist.ts`.

## 8. Guest merge

In `lib/dal/user/user.ts`, add the new model to `mergeGuestIntoUser`, inside its transaction and before the guest is deleted:

1. If the model has a unique constraint, delete the guest's rows that the account already has; otherwise the move fails and the guest can't log in.
2. Move the remaining rows: `updateMany({ where: { userId: guestId }, data: { userId } })`.

Reference: the `watchlistItem` steps in that function.

## 9. Text and UI

Add every visible string to both `messages/en.json` and `messages/ar.json`. Cover loading, empty, error and signed-out states, and check the view in Arabic (right to left) and in both color schemes.

## 10. Record and check

- Add an entry to `docs/decisions.md`: the decision, why, and what it changed. Update the README if setup changed.
- Run `pnpm lint` and `pnpm typecheck` from the repo root.
- Test by hand: as a guest, create data, sign up, and check it is still there. Then, as a guest, create data that overlaps with an existing account's and log in to that account: the login must succeed and keep one copy of each row.
