import { PERIOD_RANGES, type Period } from "./periods";
import type { StockSymbol } from "./stocks";

export type PricePoint = {
  time: number;
  price: number;
};

export type Quote = PricePoint & {
  symbol: StockSymbol;
  open: number;
};

export type MarketSnapshot = {
  quotes: Quote[];
  trends: Record<StockSymbol, number[]>;
};

export function appendPrice(
  points: readonly PricePoint[],
  next: PricePoint,
  period: Period,
): PricePoint[] {
  const { duration, step } = PERIOD_RANGES[period];
  const last = points.at(-1);
  if (last && next.time < last.time) return [...points];

  const sameStep =
    last && Math.floor(last.time / step) === Math.floor(next.time / step);
  const kept = sameStep ? points.slice(0, -1) : points;
  const start = next.time - duration;

  return [...kept.filter((point) => point.time >= start), next];
}
