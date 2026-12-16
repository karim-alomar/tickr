"use client";

import { SPARKLINE } from "@/config/constants/chart";
import { cn } from "cn";
import { useId } from "react";

export function Sparkline({
  prices,
  className,
}: {
  prices: readonly number[];
  className?: string;
}) {
  const id = useId();
  const { width, height, padding } = SPARKLINE;
  const first = prices[0] ?? 0;
  const last = prices.at(-1) ?? 0;
  const lowest = Math.min(...prices);
  const range = Math.max(...prices) - lowest || 1;
  const line = prices
    .map((price, index) => {
      const x = (index / Math.max(1, prices.length - 1)) * width;
      const y =
        height - padding - ((price - lowest) / range) * (height - 2 * padding);
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" L");

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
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
        d={`M${line} L${width},${height} L0,${height} Z`}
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
