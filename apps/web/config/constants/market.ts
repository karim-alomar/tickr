import type { LiveQuote } from "@/lib/market/market-client";

export const HISTORY_TIMEOUT = 8_000;
export const RECONNECT_DELAY = 3_000;
export const PRICE_HISTORY_QUERY_KEY = "price-history";
export const NO_QUOTES: readonly LiveQuote[] = [];

export const TICKER_COPIES = [0, 1] as const;
