import {
  addToWatchlist,
  getWatchlist,
  removeFromWatchlist,
} from "@/lib/dal/watchlist";
import {
  type Watchlist,
  type WatchlistChange,
  watchlistChangeSchema,
} from "@/schemas/watchlist";
import type { ApiResponse } from "@/types/api";
import { apiHandler } from "@/lib/api";
import { NextResponse } from "next/server";

export const GET = apiHandler("getWatchlist", async ({ user }) => {
  const symbols = await getWatchlist(user.id);

  return NextResponse.json<ApiResponse<Watchlist>>({ data: { symbols } });
});

export const PUT = apiHandler("updateWatchlist", async ({ request, user }) => {
  const change = watchlistChangeSchema.parse(await request.json());
  const update = change.starred ? addToWatchlist : removeFromWatchlist;
  await update(user.id, change.symbol);

  return NextResponse.json<ApiResponse<WatchlistChange>>({ data: change });
});
