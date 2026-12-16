"use client";

import { MarketBreadth } from "@/components/stocks/market-breadth";
import { TopMover } from "@/components/stocks/top-mover";
import { useMarketMovers } from "@/hooks/use-market-movers";
import { useTranslations } from "next-intl";

export function MarketOverview() {
  const t = useTranslations("overview");
  const movers = useMarketMovers();

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <MarketBreadth breadth={movers} />
      <TopMover title={t("topGainer")} quote={movers?.gainer} />
      <TopMover title={t("topLoser")} quote={movers?.loser} />
    </div>
  );
}
