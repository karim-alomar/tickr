"use client";

import { LivePrice } from "@/components/stocks/live-price";
import { PriceChange } from "@/components/stocks/price-change";
import { Sparkline } from "@/components/stocks/sparkline";
import { StockTile } from "@/components/stocks/stock-tile";
import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";
import { StarButton } from "@/components/watchlist/star-button";
import { useQuote, useTrend } from "@/context/market-context";
import { Link } from "@/i18n/navigation";
import { ROUTES } from "@/routes";
import type { Stock } from "@tickr/shared";
import { useLocale } from "next-intl";

export function StockRow({ stock }: { stock: Stock }) {
  const locale = useLocale();
  const quote = useQuote(stock.symbol);
  const trend = useTrend(stock.symbol);

  return (
    <TableRow className="relative hover:bg-surface-2">
      <TableCell className="py-3 ps-4 sm:ps-5">
        <div className="flex min-w-0 items-center gap-3.5">
          <StockTile symbol={stock.symbol} />
          <div className="min-w-0">
            <Link
              href={ROUTES.stock(stock.symbol)}
              className="block truncate font-semibold outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
            >
              {stock.name[locale]}
            </Link>
            <span className="text-ink-2">{stock.symbol}</span>
          </div>
        </div>
      </TableCell>
      <TableCell className="px-4 max-sm:hidden">
        {quote && trend ? (
          <Sparkline prices={[...trend, quote.price]} />
        ) : (
          <Skeleton className="h-9 w-full" />
        )}
      </TableCell>
      <TableCell>
        <div className="flex flex-col items-end gap-0.5">
          {quote ? (
            <>
              <LivePrice quote={quote} className="font-semibold" />
              <PriceChange from={quote.open} to={quote.price} />
            </>
          ) : (
            <>
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-4 w-14" />
            </>
          )}
        </div>
      </TableCell>
      <TableCell className="pe-3 text-end">
        <StarButton symbol={stock.symbol} className="relative z-10" />
      </TableCell>
    </TableRow>
  );
}
