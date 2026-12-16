import type { StockSymbol } from "@tickr/shared";

export type StockProfile = {
  price: number;
  yearlyGrowth: number;
  yearlyVolatility: number;
};

export const PROFILES: Record<StockSymbol, StockProfile> = {
  AAPL: { price: 262.4, yearlyGrowth: 0.16, yearlyVolatility: 0.26 },
  MSFT: { price: 498.7, yearlyGrowth: 0.18, yearlyVolatility: 0.24 },
  NVDA: { price: 186.2, yearlyGrowth: 0.42, yearlyVolatility: 0.46 },
  GOOGL: { price: 284.9, yearlyGrowth: 0.22, yearlyVolatility: 0.29 },
  AMZN: { price: 231.5, yearlyGrowth: 0.15, yearlyVolatility: 0.31 },
  META: { price: 648.3, yearlyGrowth: 0.24, yearlyVolatility: 0.36 },
  TSLA: { price: 417.8, yearlyGrowth: 0.2, yearlyVolatility: 0.55 },
  NFLX: { price: 109.6, yearlyGrowth: 0.19, yearlyVolatility: 0.38 },
  SPOT: { price: 612.1, yearlyGrowth: 0.25, yearlyVolatility: 0.41 },
  ABNB: { price: 124.7, yearlyGrowth: -0.04, yearlyVolatility: 0.35 },
  SHOP: { price: 158.3, yearlyGrowth: 0.12, yearlyVolatility: 0.5 },
  PYPL: { price: 64.9, yearlyGrowth: -0.15, yearlyVolatility: 0.37 },
};
