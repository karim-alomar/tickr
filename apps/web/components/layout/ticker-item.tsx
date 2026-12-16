"use client";

import { LivePrice } from "@/components/stocks/live-price";
import { PriceChange } from "@/components/stocks/price-change";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuote } from "@/context/market-context";
import { Link } from "@/i18n/navigation";
import { ROUTES } from "@/routes";
import type { Stock } from "@tickr/shared";

type TickerItemProps = {
  stock: Stock;
  isCopy: boolean;
};

export function TickerItem({ stock, isCopy }: TickerItemProps) {
  const quote = useQuote(stock.symbol);

  return (
    <li className="flex items-center border-e border-line">
      <Link
        href={ROUTES.stock(stock.symbol)}
        tabIndex={isCopy ? -1 : undefined}
        className="flex items-center gap-2.5 px-4 py-2 text-xs whitespace-nowrap transition-colors outline-none hover:bg-surface-2 focus-visible:bg-surface-2"
      >
        <span className="font-semibold text-ink">{stock.symbol}</span>
        {quote ? (
          <>
            <LivePrice quote={quote} className="text-ink-2" />
            <PriceChange from={quote.open} to={quote.price} />
          </>
        ) : (
          <Skeleton className="h-3.5 w-28" />
        )}
      </Link>
    </li>
  );
}
