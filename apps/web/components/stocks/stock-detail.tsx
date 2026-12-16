"use client";

import { useQuote } from "@/components/market/market-provider";
import { StateMessage } from "@/components/state-message";
import { LivePrice } from "@/components/stocks/live-price";
import { PriceChange } from "@/components/stocks/price-change";
import { PriceChart } from "@/components/stocks/price-chart";
import { StockTile } from "@/components/stocks/stock-tile";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMarketFormat } from "@/hooks/use-market-format";
import { usePriceHistory } from "@/hooks/use-price-history";
import {
  isPeriod,
  type Period,
  PERIODS,
  type PricePoint,
  type Stock,
} from "@tickr/shared";
import { cn } from "cn";
import { ChartLineIcon, TriangleAlertIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useState } from "react";

function PeriodStats({ points }: { points: PricePoint[] | null }) {
  const t = useTranslations("stock");
  const format = useMarketFormat();
  const prices = points?.map((point) => point.price);
  const stats = [
    { key: "open", value: prices?.[0] },
    { key: "high", value: prices && Math.max(...prices) },
    { key: "low", value: prices && Math.min(...prices) },
  ] as const;

  return (
    <dl className="grid grid-cols-3 divide-x divide-line rounded-surface border border-line bg-card">
      {stats.map(({ key, value }) => (
        <div key={key} className="grid gap-1 px-4 py-4 sm:px-5">
          <dt className="text-[13px] text-ink-2">{t(key)}</dt>
          <dd className="num text-base font-semibold sm:text-lg">
            {value === undefined ? (
              <Skeleton className="h-7 w-20" />
            ) : (
              <bdi>{format.price(value)}</bdi>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function StockDetail({ stock }: { stock: Stock }) {
  const t = useTranslations("stock");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const [period, setPeriod] = useState<Period>("1D");
  const quote = useQuote(stock.symbol);
  const { history, isLoading, isError, retry } = usePriceHistory(
    stock.symbol,
    period,
  );
  const points = isError ? null : (history?.points ?? null);
  const name = stock.name[locale];
  const firstPrice = points?.[0]?.price;
  const lastPrice = points?.at(-1)?.price;

  let chart: ReactNode;
  if (isError) {
    chart = (
      <StateMessage
        icon={TriangleAlertIcon}
        title={t("errorTitle")}
        description={t("errorDescription")}
      >
        <Button onClick={retry}>{tCommon("retry")}</Button>
      </StateMessage>
    );
  } else if (!history) {
    chart = (
      <div role="status" aria-label={tCommon("loading")}>
        <Skeleton className="h-72 w-full rounded-control md:h-96" />
      </div>
    );
  } else if (history.points.length < 2) {
    chart = (
      <StateMessage
        icon={ChartLineIcon}
        title={t("emptyTitle")}
        description={t("emptyDescription")}
      />
    );
  } else {
    chart = (
      <div
        aria-busy={isLoading}
        className={cn("transition-opacity", isLoading && "opacity-50")}
      >
        <PriceChart
          points={history.points}
          period={history.period}
          label={t("chartLabel", { name })}
        />
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div className="flex min-w-0 items-center gap-4 sm:gap-5">
          <StockTile
            symbol={stock.symbol}
            className="size-16 rounded-surface text-2xl sm:size-20 sm:text-3xl"
          />
          <div className="grid min-w-0 gap-2">
            <h1 className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[28px] font-bold sm:text-[38px]">
              {name}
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
              {firstPrice !== undefined && lastPrice !== undefined && history && (
                <>
                  <PriceChange from={firstPrice} to={lastPrice} showAmount />
                  <span className="text-ink-2">
                    {t(`periods.${history.period}`)}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <Card>
        <CardContent>
          <Tabs
            value={period}
            onValueChange={(value) => {
              if (isPeriod(value)) setPeriod(value);
            }}
            className="gap-5"
          >
            <TabsList
              dir="ltr"
              aria-label={t("period")}
              className="max-w-full max-sm:w-full"
            >
              {PERIODS.map((option) => (
                <TabsTrigger
                  key={option}
                  value={option}
                  aria-label={t(`periods.${option}`)}
                  className="max-sm:px-1"
                >
                  {option}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent value={period}>{chart}</TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {!isError && <PeriodStats points={points} />}
    </div>
  );
}
