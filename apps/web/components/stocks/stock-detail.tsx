"use client";

import { Container } from "@/components/common/container";
import { StateMessage } from "@/components/state-message";
import { PeriodStats } from "@/components/stocks/period-stats";
import { PeriodTabs } from "@/components/stocks/period-tabs";
import { PriceChart } from "@/components/stocks/price-chart";
import { StockHeading } from "@/components/stocks/stock-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { usePriceHistory } from "@/hooks/use-price-history";
import type { Period, Stock } from "@tickr/shared";
import { cn } from "cn";
import { ChartLineIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

export function StockDetail({ stock }: { stock: Stock }) {
  const t = useTranslations("stock");
  const locale = useLocale();
  const [period, setPeriod] = useState<Period>("1D");
  const { history, isLoading, isError, retry } = usePriceHistory(
    stock.symbol,
    period,
  );
  const points = isError ? null : (history?.points ?? null);

  return (
    <div className="grid gap-6">
      <StockHeading stock={stock} points={points} period={history?.period} />
      {!isError && <PeriodStats points={points} />}
      <Card>
        <CardContent>
          <PeriodTabs period={period} onPeriodChange={setPeriod}>
            <Container
              isLoading={!history}
              skeleton={
                <Skeleton className="h-72 w-full rounded-control md:h-96" />
              }
              isError={isError}
              errorTitle={t("errorTitle")}
              errorDescription={t("errorDescription")}
              onRetry={retry}
            >
              {history && history.points.length > 1 ? (
                <div
                  aria-busy={isLoading}
                  className={cn("transition-opacity", isLoading && "opacity-50")}
                >
                  <PriceChart
                    points={history.points}
                    period={history.period}
                    label={t("chartLabel", { name: stock.name[locale] })}
                  />
                </div>
              ) : (
                <StateMessage
                  icon={ChartLineIcon}
                  title={t("emptyTitle")}
                  description={t("emptyDescription")}
                />
              )}
            </Container>
          </PeriodTabs>
        </CardContent>
      </Card>
    </div>
  );
}
