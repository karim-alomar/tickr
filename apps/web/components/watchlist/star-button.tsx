"use client";

import { Button } from "@/components/ui/button";
import { useWatchlist } from "@/hooks/use-watchlist";
import { findStock, type StockSymbol } from "@tickr/shared";
import { cn } from "cn";
import { StarIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

type StarButtonProps = {
  symbol: StockSymbol;
  showLabel?: boolean;
  className?: string;
};

export function StarButton({
  symbol,
  showLabel = false,
  className,
}: StarButtonProps) {
  const t = useTranslations("watchlist");
  const locale = useLocale();
  const { isReady, symbols, toggle } = useWatchlist();
  const isStarred = symbols.includes(symbol);
  const name = findStock(symbol)?.name[locale] ?? symbol;

  return (
    <Button
      variant={showLabel ? "outline" : "ghost"}
      size={showLabel ? "default" : "icon"}
      aria-pressed={isStarred}
      aria-label={t("star", { name })}
      disabled={!isReady}
      onClick={() => toggle(symbol)}
      className={className}
    >
      <StarIcon
        aria-hidden="true"
        className={cn(
          "size-4.5 transition-colors",
          isStarred ? "fill-warm text-warm" : "text-ink-3",
        )}
      />
      {showLabel && t(isStarred ? "added" : "add")}
    </Button>
  );
}
