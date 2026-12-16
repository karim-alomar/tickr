"use client";

import {
  useHasQuotes,
  useMarketStatus,
} from "@/components/market/market-provider";
import { StateMessage } from "@/components/state-message";
import { STOCK_ROW_GRID, StockRow } from "@/components/stocks/stock-row";
import { Card } from "@/components/ui/card";
import type { Stock } from "@tickr/shared";
import { cn } from "cn";
import { CloudOffIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

type StockListProps = {
  stocks: readonly Stock[];
  label: string;
  toolbar?: ReactNode;
  empty?: ReactNode;
};

export function StockList({ stocks, label, toolbar, empty }: StockListProps) {
  const t = useTranslations("stocks");
  const tConnection = useTranslations("connection");
  const hasQuotes = useHasQuotes();
  const status = useMarketStatus();
  const isUnavailable = !hasQuotes && status === "disconnected";

  return (
    <Card className="gap-0 py-0">
      {toolbar && <div className="border-b border-line p-4 sm:px-5">{toolbar}</div>}
      {isUnavailable ? (
        <StateMessage
          icon={CloudOffIcon}
          title={tConnection("unavailableTitle")}
          description={tConnection("unavailableDescription")}
        />
      ) : stocks.length === 0 ? (
        empty
      ) : (
        <>
          <div
            aria-hidden="true"
            className={cn(
              STOCK_ROW_GRID,
              "eyebrow border-b border-line bg-surface-2 py-2.5",
            )}
          >
            <span>{t("stock")}</span>
            <span className="max-sm:hidden">{t("pastDay")}</span>
            <span className="text-end">{t("price")}</span>
          </div>
          <ul
            aria-label={label}
            aria-busy={!hasQuotes}
            className="divide-y divide-line"
          >
            {stocks.map((stock) => (
              <StockRow key={stock.symbol} stock={stock} />
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}
