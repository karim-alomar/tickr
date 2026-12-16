"use client";

import { TickerItem } from "@/components/layout/ticker-item";
import { TICKER_COPIES } from "@/config/constants/market";
import { STOCKS } from "@tickr/shared";
import { useTranslations } from "next-intl";

export function TickerTape() {
  const t = useTranslations("ticker");

  return (
    <section
      aria-label={t("label")}
      dir="ltr"
      className="ticker border-b border-line bg-surface"
    >
      <div className="ticker-track flex w-max">
        {TICKER_COPIES.map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy > 0 || undefined}
            className="flex shrink-0"
          >
            {STOCKS.map((stock) => (
              <TickerItem key={stock.symbol} stock={stock} isCopy={copy > 0} />
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
