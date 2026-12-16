"use client";

import { PriceChange } from "@/components/stocks/price-change";
import { useMarketFormat } from "@/hooks/use-market-format";
import type { PricePoint } from "@tickr/shared";

type ChartTooltipCardProps = {
  point: PricePoint;
  base: PricePoint;
  dateFormat: Intl.DateTimeFormatOptions;
};

export function ChartTooltipCard({
  point,
  base,
  dateFormat,
}: ChartTooltipCardProps) {
  const format = useMarketFormat();

  return (
    <div className="grid min-w-44 gap-1 rounded-control border border-line-strong bg-popover px-3 py-2.5 shadow-float">
      <span className="text-xs text-ink-2">
        {format.date(point.time, dateFormat)}
      </span>
      <div className="flex items-baseline justify-between gap-4">
        <span className="num text-base font-semibold text-ink">
          {format.price(point.price)}
        </span>
        <PriceChange from={base.price} to={point.price} className="text-xs" />
      </div>
    </div>
  );
}
