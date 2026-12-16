"use client";

import { useQuotes } from "@/context/market-context";
import type { LiveQuote } from "@/lib/market/market-client";
import { useMemo } from "react";

const dayChange = (quote: LiveQuote) => (quote.price - quote.open) / quote.open;

export function useMarketMovers() {
  const quotes = useQuotes();

  return useMemo(() => {
    if (quotes.length === 0) return null;
    const sorted = [...quotes].sort((a, b) => dayChange(b) - dayChange(a));
    return {
      rising: quotes.filter((quote) => quote.price > quote.open).length,
      falling: quotes.filter((quote) => quote.price < quote.open).length,
      total: quotes.length,
      gainer: sorted[0],
      loser: sorted[sorted.length - 1],
    };
  }, [quotes]);
}
