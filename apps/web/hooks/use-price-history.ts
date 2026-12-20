"use client";

import { PRICE_HISTORY_QUERY_KEY } from "@/config/constants/market";
import { useMarketClient, useMarketStatus } from "@/context/market-context";
import { MarketStatus } from "@/lib/market/market-client";
import {
  appendPrice,
  type Period,
  type PricePoint,
  type StockSymbol,
} from "@tickr/shared";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect } from "react";

type History = {
  symbol: StockSymbol;
  period: Period;
  points: PricePoint[];
};

export type PriceHistory = {
  history: History | null;
  isLoading: boolean;
  isError: boolean;
  retry: () => void;
};

export function usePriceHistory(
  symbol: StockSymbol,
  period: Period,
): PriceHistory {
  const client = useMarketClient();
  const queryClient = useQueryClient();
  const isConnected = useMarketStatus() === MarketStatus.Connected;

  const query = useQuery({
    queryKey: [PRICE_HISTORY_QUERY_KEY, symbol, period],
    queryFn: async (): Promise<History> => {
      const points = await client.getHistory({ symbol, period });
      const quote = client.getQuote(symbol);
      return {
        symbol,
        period,
        points: quote
          ? appendPrice(
              points,
              { time: quote.time, price: quote.price },
              period,
            )
          : points,
      };
    },
    enabled: isConnected,
    staleTime: 0,
    gcTime: 0,
    retry: false,
    placeholderData: (previous) =>
      previous?.symbol === symbol ? previous : undefined,
  });

  useEffect(
    () =>
      client.subscribe(() => {
        const quote = client.getQuote(symbol);
        if (!quote) return;
        queryClient.setQueryData<History>(
          [PRICE_HISTORY_QUERY_KEY, symbol, period],
          (current) => {
            const last = current?.points.at(-1);
            if (!current || (last && quote.time <= last.time)) return current;
            const next = { time: quote.time, price: quote.price };
            return {
              ...current,
              points: appendPrice(current.points, next, period),
            };
          },
        );
      }),
    [client, queryClient, symbol, period],
  );

  const { refetch } = query;
  const retry = useCallback(() => void refetch(), [refetch]);

  return {
    history: query.data ?? null,
    isLoading: query.isPending || query.isPlaceholderData,
    isError: query.isError && !query.data,
    retry,
  };
}
