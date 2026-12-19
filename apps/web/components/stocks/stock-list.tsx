"use client";

import { StateMessage } from "@/components/state-message";
import { StockRow } from "@/components/stocks/stock-row";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useHasQuotes, useMarketStatus } from "@/context/market-context";
import { MarketStatus } from "@/lib/market/market-client";
import type { Stock } from "@tickr/shared";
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
  const isUnavailable = !hasQuotes && status === MarketStatus.Disconnected;

  return (
    <Card className="gap-0 py-0">
      {toolbar && (
        <div className="border-b border-line p-4 sm:px-5">{toolbar}</div>
      )}
      {isUnavailable ? (
        <StateMessage
          icon={CloudOffIcon}
          title={tConnection("unavailableTitle")}
          description={tConnection("unavailableDescription")}
        />
      ) : stocks.length === 0 ? (
        empty
      ) : (
        <Table
          aria-label={label}
          aria-busy={!hasQuotes}
          className="table-fixed"
        >
          <TableHeader className="bg-surface-2">
            <TableRow className="hover:bg-transparent">
              <TableHead className="eyebrow ps-4 sm:ps-5">
                {t("stock")}
              </TableHead>
              <TableHead className="eyebrow w-2/5 px-4 max-sm:hidden">
                {t("pastDay")}
              </TableHead>
              <TableHead className="eyebrow w-28 text-end">
                {t("price")}
              </TableHead>
              <TableHead className="w-14 sm:w-16">
                <span className="sr-only">{t("watchlist")}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stocks.map((stock) => (
              <StockRow key={stock.symbol} stock={stock} />
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  );
}
