"use client";

import { STOCK_LOGO_SIZE, stockLogoUrl } from "@/config/constants/stock";
import type { StockSymbol } from "@tickr/shared";
import { cn } from "cn";
import Image from "next/image";
import { useState } from "react";

export function StockTile({
  symbol,
  className,
}: {
  symbol: StockSymbol;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-tile border border-line bg-surface-2 font-mono text-sm font-semibold text-ink",
        className,
      )}
    >
      {failed ? (
        symbol.slice(0, 2)
      ) : (
        <Image
          src={stockLogoUrl(symbol)}
          alt=""
          width={STOCK_LOGO_SIZE}
          height={STOCK_LOGO_SIZE}
          unoptimized
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      )}
    </span>
  );
}
