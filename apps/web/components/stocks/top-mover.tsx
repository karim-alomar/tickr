"use client";

import { LivePrice } from "@/components/stocks/live-price";
import { PriceChange } from "@/components/stocks/price-change";
import { StockTile } from "@/components/stocks/stock-tile";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@/i18n/navigation";
import type { LiveQuote } from "@/lib/market/market-client";
import { ROUTES } from "@/routes";
import { findStock } from "@tickr/shared";
import { useLocale } from "next-intl";

type TopMoverProps = {
  title: string;
  quote: LiveQuote | undefined;
};

export function TopMover({ title, quote }: TopMoverProps) {
  const locale = useLocale();
  const stock = quote ? findStock(quote.symbol) : undefined;

  return (
    <Card className="relative gap-3 px-5 py-4 transition-colors hover:bg-surface-2">
      <h2 className="eyebrow">{title}</h2>
      {quote && stock ? (
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <StockTile symbol={stock.symbol} />
            <div className="min-w-0">
              <Link
                href={ROUTES.stock(stock.symbol)}
                className="block truncate font-semibold outline-none after:absolute after:inset-0 after:rounded-surface focus-visible:after:ring-2 focus-visible:after:ring-ring"
              >
                {stock.name[locale]}
              </Link>
              <span className="text-xs text-ink-2">{stock.symbol}</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-0.5">
            <LivePrice quote={quote} className="font-semibold" />
            <PriceChange from={quote.open} to={quote.price} className="text-xs" />
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <Skeleton className="size-11 rounded-tile" />
          <div className="grid flex-1 gap-1.5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-12" />
          </div>
        </div>
      )}
    </Card>
  );
}
