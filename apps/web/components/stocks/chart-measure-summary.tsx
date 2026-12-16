"use client";

import { PriceChange } from "@/components/stocks/price-change";
import { Button } from "@/components/ui/button";
import { useMarketFormat } from "@/hooks/use-market-format";
import type { MeasureSelection } from "@/hooks/use-chart-measure";
import { ArrowRightIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";

type ChartMeasureSummaryProps = {
  selection: MeasureSelection | null;
  dateFormat: Intl.DateTimeFormatOptions;
  onClear: () => void;
};

export function ChartMeasureSummary({
  selection,
  dateFormat,
  onClear,
}: ChartMeasureSummaryProps) {
  const t = useTranslations("stock");
  const format = useMarketFormat();

  if (!selection) {
    return <p className="text-xs text-ink-2">{t("measureHint")}</p>;
  }

  const { from, to } = selection;

  return (
    <div
      role="status"
      className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-control bg-surface-2 py-1 ps-3 pe-1 text-xs"
    >
      <span dir="ltr" className="inline-flex items-center gap-1.5 text-ink-2">
        <span>{format.date(from.time, dateFormat)}</span>
        <ArrowRightIcon className="size-3" aria-hidden="true" />
        <span>{format.date(to.time, dateFormat)}</span>
      </span>
      <PriceChange from={from.price} to={to.price} showAmount />
      <Button
        variant="ghost"
        size="icon-xs"
        onClick={onClear}
        aria-label={t("measureClear")}
      >
        <XIcon aria-hidden="true" />
      </Button>
    </div>
  );
}
