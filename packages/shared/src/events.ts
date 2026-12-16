import type { MarketSnapshot, PricePoint, Quote } from "./market";
import type { Period } from "./periods";
import type { StockSymbol } from "./stocks";

export type HistoryRequest = {
  symbol: StockSymbol;
  period: Period;
};

export type HistoryResponse =
  | { ok: true; points: PricePoint[] }
  | { ok: false; error: "invalid_request" | "unavailable" };

export interface ServerToClientEvents {
  "market:snapshot": (snapshot: MarketSnapshot) => void;
  "market:quotes": (quotes: Quote[]) => void;
}

export interface ClientToServerEvents {
  "market:history": (
    request: HistoryRequest,
    respond: (response: HistoryResponse) => void,
  ) => void;
}
