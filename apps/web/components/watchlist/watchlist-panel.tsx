"use client";

import { Container } from "@/components/common/container";
import { SkeletonRows } from "@/components/common/skeleton-rows";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardAction, CardHeader, CardTitle } from "@/components/ui/card";
import { WatchlistPanelRow } from "@/components/watchlist/watchlist-panel-row";
import { MAX_PANEL_STOCKS } from "@/config/constants/watchlist";
import { useWatchedStocks } from "@/hooks/use-watched-stocks";
import { useWatchlist } from "@/hooks/use-watchlist";
import { Link } from "@/i18n/navigation";
import { ROUTES } from "@/routes";
import { useTranslations } from "next-intl";

export function WatchlistPanel() {
  const t = useTranslations("watchlist");
  const { isLoading, isError, retry } = useWatchlist();
  const stocks = useWatchedStocks();

  return (
    <Card className="gap-4">
      <CardHeader className="items-center">
        <CardTitle>
          <h2>{t("title")}</h2>
        </CardTitle>
        <CardAction className="row-span-1 self-center">
          <Link
            href={ROUTES.watchlist}
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            {t("viewAll")}
          </Link>
        </CardAction>
      </CardHeader>
      <Container
        isLoading={isLoading}
        skeleton={<SkeletonRows count={3} className="px-5" />}
        isError={isError}
        errorTitle={t("errorTitle")}
        errorDescription={t("errorDescription")}
        onRetry={retry}
      >
        {stocks.length === 0 ? (
          <p className="px-5 text-ink-2">{t("emptyDescription")}</p>
        ) : (
          <ul
            aria-label={t("title")}
            className="-mb-5 divide-y divide-line border-t border-line"
          >
            {stocks.slice(0, MAX_PANEL_STOCKS).map((stock) => (
              <WatchlistPanelRow key={stock.symbol} stock={stock} />
            ))}
          </ul>
        )}
      </Container>
    </Card>
  );
}
