import type {
  MarketSnapshot,
  Period,
  PricePoint,
  Quote,
  StockSymbol,
} from "@tickr/shared";

export interface MarketDataProvider {
  getSnapshot(): Promise<MarketSnapshot>;
  getHistory(symbol: StockSymbol, period: Period): Promise<PricePoint[]>;
  subscribe(listener: (quotes: Quote[]) => void): () => void;
  close(): void;
}
