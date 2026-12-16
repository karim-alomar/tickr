"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useMarketFormat } from "@/hooks/use-market-format";
import type { PricePoint } from "@tickr/shared";
import { useTranslations } from "next-intl";

export function PeriodStats({ points }: { points: PricePoint[] | null }) {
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
          <dt className="text-sm text-ink-2">{t(key)}</dt>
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
