import { STOCK_SYMBOLS } from "@tickr/shared";
import { z } from "zod";

export const watchlistChangeSchema = z.object({
  symbol: z.enum(STOCK_SYMBOLS),
  starred: z.boolean(),
});

export const watchlistSchema = z.object({
  symbols: z.array(z.enum(STOCK_SYMBOLS)),
});

export type WatchlistChange = z.infer<typeof watchlistChangeSchema>;
export type Watchlist = z.infer<typeof watchlistSchema>;
