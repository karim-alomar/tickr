"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { isPeriod, type Period, PERIODS } from "@tickr/shared";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

type PeriodTabsProps = {
  period: Period;
  onPeriodChange: (period: Period) => void;
  children: ReactNode;
};

export function PeriodTabs({
  period,
  onPeriodChange,
  children,
}: PeriodTabsProps) {
  const t = useTranslations("stock");

  return (
    <Tabs
      value={period}
      onValueChange={(value) => {
        if (isPeriod(value)) onPeriodChange(value);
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
      <TabsContent value={period}>{children}</TabsContent>
    </Tabs>
  );
}
