"use client";

import { LivePrice } from "@/components/stocks/live-price";
import { PriceChange } from "@/components/stocks/price-change";
import { StockTile } from "@/components/stocks/stock-tile";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuote } from "@/context/market-context";
import { Link } from "@/i18n/navigation";
import { ROUTES } from "@/routes";
import type { Stock } from "@tickr/shared";
import { useLocale } from "next-intl";

export function WatchlistPanelRow({ stock }: { stock: Stock }) {
  const locale = useLocale();
  const quote = useQuote(stock.symbol);

  return (
    <li>
      <Link
        href={ROUTES.stock(stock.symbol)}
        className="flex items-center gap-3 px-5 py-3 transition-colors outline-none hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <StockTile symbol={stock.symbol} className="size-10" />
        <span className="grid min-w-0 flex-1 leading-snug">
          <span className="font-semibold">{stock.symbol}</span>
          <span className="truncate text-ink-2">{stock.name[locale]}</span>
        </span>
        {quote ? (
          <span className="grid justify-items-end leading-snug">
            <LivePrice quote={quote} className="font-semibold" />
            <PriceChange from={quote.open} to={quote.price} />
          </span>
        ) : (
          <Skeleton className="h-9 w-20" />
        )}
      </Link>
    </li>
  );
}
