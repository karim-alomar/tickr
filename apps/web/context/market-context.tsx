"use client";

import { clientEnv } from "@/config/env/client";
import { NO_QUOTES } from "@/config/constants/market";
import {
  createMarketClient,
  MarketStatus,
  type MarketClient,
} from "@/lib/market/market-client";
import type { StockSymbol } from "@tickr/shared";
import {
  createContext,
  type ReactNode,
  use,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";

const MarketContext = createContext<MarketClient | null>(null);

export function useMarketClient() {
  const client = use(MarketContext);
  if (!client) {
    throw new Error("useMarketClient must be used within MarketProvider");
  }
  return client;
}

export function useMarketStatus() {
  const client = useMarketClient();
  return useSyncExternalStore(
    client.subscribe,
    client.getStatus,
    (): MarketStatus => MarketStatus.Connecting,
  );
}

export function useHasQuotes() {
  const client = useMarketClient();
  return useSyncExternalStore(client.subscribe, client.hasQuotes, () => false);
}

export function useQuote(symbol: StockSymbol) {
  const client = useMarketClient();
  return useSyncExternalStore(
    client.subscribe,
    () => client.getQuote(symbol),
    () => null,
  );
}

export function useQuotes() {
  const client = useMarketClient();
  return useSyncExternalStore(
    client.subscribe,
    client.getQuotes,
    () => NO_QUOTES,
  );
}

export function useTrend(symbol: StockSymbol) {
  const client = useMarketClient();
  return useSyncExternalStore(
    client.subscribe,
    () => client.getTrend(symbol),
    () => null,
  );
}

export function MarketProvider({ children }: { children: ReactNode }) {
  const [client] = useState(() =>
    createMarketClient(clientEnv.NEXT_PUBLIC_MARKET_URL),
  );

  useEffect(() => {
    client.connect();
    return () => client.disconnect();
  }, [client]);

  return <MarketContext value={client}>{children}</MarketContext>;
}
