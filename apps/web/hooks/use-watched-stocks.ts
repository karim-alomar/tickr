"use client";

import { useWatchlist } from "@/hooks/use-watchlist";
import { findStock, type Stock } from "@tickr/shared";

export function useWatchedStocks(): Stock[] {
  return useWatchlist().symbols.flatMap((symbol) => findStock(symbol) ?? []);
}
