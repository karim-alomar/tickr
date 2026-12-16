import { WithWatchlistAside } from "@/components/layout/with-watchlist-aside";
import { StockContent } from "@/components/stocks/stock-content";
import { Skeleton } from "@/components/ui/skeleton";
import { findStock, STOCKS } from "@tickr/shared";
import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { Suspense } from "react";

type StockPageProps = PageProps<"/[locale]/stocks/[symbol]">;

export function generateStaticParams() {
  return STOCKS.map(({ symbol }) => ({ symbol }));
}

export async function generateMetadata({
  params,
}: StockPageProps): Promise<Metadata> {
  const { symbol } = await params;
  const stock = findStock(symbol);
  if (!stock) return {};
  return { title: `${stock.name[await getLocale()]} (${symbol})` };
}

export default function StockPage({ params }: StockPageProps) {
  return (
    <WithWatchlistAside>
      <Suspense fallback={<Skeleton className="h-160 rounded-surface" />}>
        <StockContent params={params} />
      </Suspense>
    </WithWatchlistAside>
  );
}
