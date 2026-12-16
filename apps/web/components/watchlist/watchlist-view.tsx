"use client";

import { Container } from "@/components/common/container";
import { SkeletonRows } from "@/components/common/skeleton-rows";
import { StateMessage } from "@/components/state-message";
import { StockList } from "@/components/stocks/stock-list";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useWatchedStocks } from "@/hooks/use-watched-stocks";
import { useWatchlist } from "@/hooks/use-watchlist";
import { Link } from "@/i18n/navigation";
import { ROUTES } from "@/routes";
import { StarIcon } from "lucide-react";
import { useTranslations } from "next-intl";

export function WatchlistView() {
  const t = useTranslations("watchlist");
  const { isLoading, isError, retry } = useWatchlist();
  const stocks = useWatchedStocks();

  return (
    <Container
      title={t("title")}
      description={t("description")}
      isLoading={isLoading}
      skeleton={
        <Card className="px-5">
          <SkeletonRows count={4} />
        </Card>
      }
      isError={isError}
      errorTitle={t("errorTitle")}
      errorDescription={t("errorDescription")}
      onRetry={retry}
    >
      {stocks.length === 0 ? (
        <Card>
          <StateMessage
            icon={StarIcon}
            title={t("emptyTitle")}
            description={t("emptyDescription")}
          >
            <Link href={ROUTES.home} className={buttonVariants()}>
              {t("browse")}
            </Link>
          </StateMessage>
        </Card>
      ) : (
        <StockList stocks={stocks} label={t("title")} />
      )}
    </Container>
  );
}
