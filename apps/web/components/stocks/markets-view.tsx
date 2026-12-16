"use client";

import { Container } from "@/components/common/container";
import { StateMessage } from "@/components/state-message";
import { MarketOverview } from "@/components/stocks/market-overview";
import { StockList } from "@/components/stocks/stock-list";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { STOCKS } from "@tickr/shared";
import { SearchIcon, SearchXIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

export function MarketsView() {
  const t = useTranslations("markets");
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const stocks = STOCKS.filter(({ symbol, name }) =>
    [symbol, name.en, name.ar].some((text) =>
      text.toLowerCase().includes(query),
    ),
  );

  return (
    <Container title={t("title")} description={t("description")}>
      <MarketOverview />
      <StockList
        stocks={stocks}
        label={t("title")}
        toolbar={
          <div className="relative">
            <SearchIcon
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-ink-3"
            />
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t("search")}
              aria-label={t("search")}
              className="border-transparent bg-surface-2 ps-10"
            />
          </div>
        }
        empty={
          <StateMessage
            icon={SearchXIcon}
            title={t("noResultsTitle")}
            description={t("noResultsDescription", { search: search.trim() })}
          >
            <Button variant="tonal" onClick={() => setSearch("")}>
              {t("clearSearch")}
            </Button>
          </StateMessage>
        }
      />
    </Container>
  );
}
