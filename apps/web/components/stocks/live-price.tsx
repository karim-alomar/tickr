"use client";

import { useMarketFormat } from "@/hooks/use-market-format";
import type { LiveQuote } from "@/lib/market/market-client";
import { cn } from "cn";

export function LivePrice({
  quote,
  className,
}: {
  quote: LiveQuote;
  className?: string;
}) {
  const format = useMarketFormat();

  return (
    <span
      key={quote.time}
      className={cn(
        "num -mx-1 rounded-md px-1",
        quote.direction === "up" && "animate-price-up",
        quote.direction === "down" && "animate-price-down",
        className,
      )}
    >
      <bdi>{format.price(quote.price)}</bdi>
    </span>
  );
}
