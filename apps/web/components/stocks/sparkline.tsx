"use client";

import { cn } from "cn";
import { useId } from "react";

const WIDTH = 100;
const HEIGHT = 32;
const PADDING = 2;

export function Sparkline({
  prices,
  className,
}: {
  prices: readonly number[];
  className?: string;
}) {
  const id = useId();
  const first = prices[0] ?? 0;
  const last = prices.at(-1) ?? 0;
  const lowest = Math.min(...prices);
  const range = Math.max(...prices) - lowest || 1;
  const line = prices
    .map((price, index) => {
      const x = (index / Math.max(1, prices.length - 1)) * WIDTH;
      const y =
        HEIGHT - PADDING - ((price - lowest) / range) * (HEIGHT - 2 * PADDING);
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" L");

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn(
        "h-9 w-full",
        last >= first ? "text-success" : "text-danger",
        className,
      )}
    >
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity={0.24} />
          <stop offset="1" stopColor="currentColor" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path
        d={`M${line} L${WIDTH},${HEIGHT} L0,${HEIGHT} Z`}
        fill={`url(#${id})`}
      />
      <path
        d={`M${line}`}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
