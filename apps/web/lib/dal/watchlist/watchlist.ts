import "server-only";
import { prisma } from "@/lib/prisma";
import { isStockSymbol, type StockSymbol } from "@tickr/shared";

export async function getWatchlist(userId: string): Promise<StockSymbol[]> {
  const items = await prisma.watchlistItem.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: { symbol: true },
  });
  return items.map((item) => item.symbol).filter(isStockSymbol);
}

export async function addToWatchlist(
  userId: string,
  symbol: StockSymbol,
): Promise<void> {
  await prisma.watchlistItem.upsert({
    where: { userId_symbol: { userId, symbol } },
    create: { userId, symbol },
    update: {},
  });
}

export async function removeFromWatchlist(
  userId: string,
  symbol: StockSymbol,
): Promise<void> {
  await prisma.watchlistItem.deleteMany({ where: { userId, symbol } });
}
