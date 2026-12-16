"use client";

import { useQuote, useTrend } from "@/components/market/market-provider";
import { LivePrice } from "@/components/stocks/live-price";
import { PriceChange } from "@/components/stocks/price-change";
import { Sparkline } from "@/components/stocks/sparkline";
import { StockTile } from "@/components/stocks/stock-tile";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@/i18n/navigation";
import { ROUTES } from "@/routes";
import type { Stock } from "@tickr/shared";
import { cn } from "cn";
import { useLocale } from "next-intl";

export const STOCK_ROW_GRID =
  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 px-4 sm:grid-cols-[minmax(0,1.3fr)_minmax(5rem,1fr)_7.5rem] sm:gap-x-6 sm:px-5";

export function StockRow({ stock }: { stock: Stock }) {
  const locale = useLocale();
  const quote = useQuote(stock.symbol);
  const trend = useTrend(stock.symbol);

  return (
    <li
      className={cn(
        STOCK_ROW_GRID,
        "group/row relative py-3 transition-colors hover:bg-surface-2",
      )}
    >
      <div className="flex min-w-0 items-center gap-3.5">
        <StockTile symbol={stock.symbol} />
        <div className="min-w-0">
          <Link
            href={ROUTES.stock(stock.symbol)}
            className="block truncate font-semibold outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
          >
            {stock.name[locale]}
          </Link>
          <span className="text-[13px] text-ink-2">{stock.symbol}</span>
        </div>
      </div>
      <div className="max-sm:hidden">
        {quote && trend ? (
          <Sparkline prices={[...trend, quote.price]} />
        ) : (
          <Skeleton className="h-9 w-full" />
        )}
      </div>
      <div className="flex flex-col items-end gap-0.5">
        {quote ? (
          <>
            <LivePrice quote={quote} className="font-semibold" />
            <PriceChange
              from={quote.open}
              to={quote.price}
              className="text-[13px]"
            />
          </>
        ) : (
          <>
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-4 w-14" />
          </>
        )}
      </div>
    </li>
  );
}
