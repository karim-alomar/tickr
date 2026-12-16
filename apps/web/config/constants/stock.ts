export const STOCK_LOGO_HOST = "assets.parqet.com";

export const STOCK_LOGO_SIZE = 96;

export const stockLogoUrl = (symbol: string) =>
  `https://${STOCK_LOGO_HOST}/logos/symbol/${symbol}?format=png`;
