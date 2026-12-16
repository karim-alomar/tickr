"use client";

import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslations } from "next-intl";

type Breadth = {
  rising: number;
  falling: number;
  total: number;
};

export function MarketBreadth({ breadth }: { breadth: Breadth | null }) {
  const t = useTranslations("overview");

  return (
    <Card className="gap-3 px-5 py-4">
      <h2 className="eyebrow">{t("breadth")}</h2>
      {breadth ? (
        <>
          <p className="flex items-baseline gap-2 text-sm text-ink-2">
            <span className="num text-2xl font-semibold text-ink">
              {breadth.rising}
            </span>
            {t("risingOf", { total: breadth.total })}
          </p>
          <div
            dir="ltr"
            role="img"
            aria-label={t("breadthLabel", {
              rising: breadth.rising,
              falling: breadth.falling,
            })}
            className="flex h-1.5 gap-0.5 overflow-hidden rounded-full bg-surface-3"
          >
            <span
              className="rounded-full bg-success"
              style={{ flexGrow: breadth.rising }}
            />
            <span
              className="rounded-full bg-danger"
              style={{ flexGrow: breadth.falling }}
            />
          </div>
          <p className="flex justify-between text-xs text-ink-2">
            <span>{t("rising", { count: breadth.rising })}</span>
            <span>{t("falling", { count: breadth.falling })}</span>
          </p>
        </>
      ) : (
        <div className="grid gap-3">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-1.5 w-full" />
          <Skeleton className="h-4 w-full" />
        </div>
      )}
    </Card>
  );
}
