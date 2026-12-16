import {
  type MarketSnapshot,
  type Quote,
  STOCK_SYMBOLS,
  type StockSymbol,
} from "@tickr/shared";
import { TICK_CHANCE, TICK_INTERVAL } from "../../constants/mock";
import type { MarketDataProvider } from "../provider";
import { PriceSeries } from "./price-series";
import { PROFILES } from "./profiles";

export function createMockProvider(): MarketDataProvider {
  const startedAt = Date.now();
  const series = new Map(
    STOCK_SYMBOLS.map((symbol) => [
      symbol,
      new PriceSeries(symbol, PROFILES[symbol], startedAt),
    ]),
  );
  const listeners = new Set<(quotes: Quote[]) => void>();

  const timer = setInterval(() => {
    const now = Date.now();
    const quotes = [...series.values()]
      .filter(() => Math.random() < TICK_CHANCE)
      .map((stock) => stock.tick(now));
    if (quotes.length === 0) return;
    for (const listener of listeners) listener(quotes);
  }, TICK_INTERVAL);

  return {
    async getSnapshot() {
      const trends = Object.fromEntries(
        [...series].map(([symbol, stock]) => [symbol, stock.trend()]),
      ) as MarketSnapshot["trends"];
      return {
        quotes: [...series.values()].map((stock) => stock.quote()),
        trends,
      };
    },
    async getHistory(symbol: StockSymbol, period) {
      const stock = series.get(symbol);
      if (!stock) throw new Error(`No prices for ${symbol}`);
      return stock.history(period);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    close() {
      clearInterval(timer);
      listeners.clear();
    },
  };
}
