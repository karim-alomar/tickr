"use client";

import { useMarketFormat } from "@/hooks/use-market-format";
import { cn } from "cn";
import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from "lucide-react";

type PriceChangeProps = {
  from: number;
  to: number;
  showAmount?: boolean;
  className?: string;
};

export function PriceChange({
  from,
  to,
  showAmount = false,
  className,
}: PriceChangeProps) {
  const format = useMarketFormat();
  const ratio = Math.round(((to - from) / from) * 10_000) / 10_000;
  const amount = ratio === 0 ? 0 : to - from;
  const Icon = amount > 0 ? ArrowUpIcon : amount < 0 ? ArrowDownIcon : MinusIcon;

  return (
    <span
      dir="ltr"
      className={cn(
        "num inline-flex items-center gap-1 font-medium whitespace-nowrap",
        amount > 0 && "text-success-strong",
        amount < 0 && "text-danger-strong",
        amount === 0 && "text-ink-2",
        className,
      )}
    >
      <Icon className="size-[1em]" strokeWidth={2.5} aria-hidden="true" />
      {showAmount && <bdi>{format.change(amount)}</bdi>}
      <bdi>
        {showAmount
          ? `(${format.percent(ratio)})`
          : format.percent(ratio)}
      </bdi>
    </span>
  );
}
