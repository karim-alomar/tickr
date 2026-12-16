"use client";

import { LivePrice } from "@/components/stocks/live-price";
import { PriceChange } from "@/components/stocks/price-change";
import { StockTile } from "@/components/stocks/stock-tile";
import { Skeleton } from "@/components/ui/skeleton";
import { StarButton } from "@/components/watchlist/star-button";
import { useQuote } from "@/context/market-context";
import type { Period, PricePoint, Stock } from "@tickr/shared";
import { useLocale, useTranslations } from "next-intl";

type StockHeadingProps = {
  stock: Stock;
  points: PricePoint[] | null;
  period: Period | undefined;
};

export function StockHeading({ stock, points, period }: StockHeadingProps) {
  const t = useTranslations("stock");
  const locale = useLocale();
  const quote = useQuote(stock.symbol);
  const first = points?.[0];
  const last = points?.at(-1);

  return (
    <div className="flex flex-wrap items-center justify-between gap-5">
      <div className="flex min-w-0 items-center gap-4 sm:gap-5">
        <StockTile
          symbol={stock.symbol}
          className="size-16 rounded-surface text-2xl sm:size-20 sm:text-3xl"
        />
        <div className="grid min-w-0 gap-2">
          <h1 className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-3xl font-bold sm:text-4xl">
            {stock.name[locale]}
            <span className="text-base font-medium text-ink-2">
              {stock.symbol}
            </span>
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {quote ? (
              <LivePrice quote={quote} className="text-xl font-semibold" />
            ) : (
              <Skeleton className="h-8 w-28" />
            )}
            {first && last && period && (
              <>
                <PriceChange from={first.price} to={last.price} showAmount />
                <span className="text-ink-2">{t(`periods.${period}`)}</span>
              </>
            )}
          </div>
        </div>
      </div>
      <StarButton symbol={stock.symbol} showLabel />
    </div>
  );
}
