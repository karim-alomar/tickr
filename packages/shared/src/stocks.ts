export const STOCKS = [
  { symbol: "AAPL", name: { en: "Apple", ar: "آبل" } },
  { symbol: "MSFT", name: { en: "Microsoft", ar: "مايكروسوفت" } },
  { symbol: "NVDA", name: { en: "Nvidia", ar: "إنفيديا" } },
  { symbol: "GOOGL", name: { en: "Alphabet", ar: "ألفابت" } },
  { symbol: "AMZN", name: { en: "Amazon", ar: "أمازون" } },
  { symbol: "META", name: { en: "Meta", ar: "ميتا" } },
  { symbol: "TSLA", name: { en: "Tesla", ar: "تسلا" } },
  { symbol: "NFLX", name: { en: "Netflix", ar: "نتفليكس" } },
  { symbol: "SPOT", name: { en: "Spotify", ar: "سبوتيفاي" } },
  { symbol: "ABNB", name: { en: "Airbnb", ar: "إير بي إن بي" } },
  { symbol: "SHOP", name: { en: "Shopify", ar: "شوبيفاي" } },
  { symbol: "PYPL", name: { en: "PayPal", ar: "باي بال" } },
] as const;

export type Stock = (typeof STOCKS)[number];
export type StockSymbol = Stock["symbol"];

export const STOCK_SYMBOLS = STOCKS.map((stock) => stock.symbol);

const stocksBySymbol = new Map<string, Stock>(
  STOCKS.map((stock) => [stock.symbol, stock]),
);

export function findStock(symbol: string): Stock | undefined {
  return stocksBySymbol.get(symbol);
}

export function isStockSymbol(value: unknown): value is StockSymbol {
  return typeof value === "string" && stocksBySymbol.has(value);
}
