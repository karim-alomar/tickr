"use client";

import { useMarketClient, useMarketStatus } from "@/context/market-context";
import { MarketStatus } from "@/lib/market/market-client";
import {
  appendPrice,
  type Period,
  type PricePoint,
  type StockSymbol,
} from "@tickr/shared";
import { useCallback, useEffect, useState } from "react";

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
  const isConnected = useMarketStatus() === MarketStatus.Connected;
  const [history, setHistory] = useState<History | null>(null);
  const [failedRequest, setFailedRequest] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const request = `${symbol}:${period}`;

  useEffect(() => {
    if (!isConnected) return;
    let isCurrent = true;

    client
      .getHistory({ symbol, period })
      .then((points) => {
        if (!isCurrent) return;
        const quote = client.getQuote(symbol);
        setHistory({
          symbol,
          period,
          points: quote
            ? appendPrice(
                points,
                { time: quote.time, price: quote.price },
                period,
              )
            : points,
        });
        setFailedRequest(null);
      })
      .catch(() => {
        if (isCurrent) setFailedRequest(`${symbol}:${period}`);
      });

    return () => {
      isCurrent = false;
    };
  }, [client, isConnected, symbol, period, attempt]);

  useEffect(
    () =>
      client.subscribe(() => {
        const quote = client.getQuote(symbol);
        if (!quote) return;
        setHistory((current) => {
          if (!current || current.symbol !== symbol) return current;
          const last = current.points.at(-1);
          if (last && quote.time <= last.time) return current;
          const next = { time: quote.time, price: quote.price };
          return {
            ...current,
            points: appendPrice(current.points, next, current.period),
          };
        });
      }),
    [client, symbol],
  );

  const retry = useCallback(() => {
    setFailedRequest(null);
    setAttempt((count) => count + 1);
  }, []);

  const current = history?.symbol === symbol ? history : null;
  const isLoaded = current?.period === period;

  return {
    history: current,
    isLoading: !isLoaded && failedRequest !== request,
    isError: !isLoaded && failedRequest === request,
    retry,
  };
}
