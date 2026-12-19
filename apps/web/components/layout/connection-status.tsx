"use client";

import { useMarketStatus } from "@/context/market-context";
import { MarketStatus } from "@/lib/market/market-client";
import { cva } from "class-variance-authority";
import { useTranslations } from "next-intl";

const pill = cva(
  "inline-flex h-8 items-center gap-2 rounded-full px-3 text-xs font-semibold whitespace-nowrap",
  {
    variants: {
      status: {
        connecting: "bg-surface-3 text-ink-2",
        connected: "bg-success-soft text-success-strong",
        disconnected: "bg-warning-soft text-warning-strong",
      },
    },
  },
);

const dot = cva("relative size-2 rounded-full", {
  variants: {
    status: {
      connecting: "bg-ink-3",
      connected: "bg-success",
      disconnected: "bg-warning",
    },
  },
});

export function ConnectionStatus() {
  const t = useTranslations("connection");
  const status = useMarketStatus();

  return (
    <span role="status" className={pill({ status })}>
      <span className="relative flex size-2" aria-hidden="true">
        {status === MarketStatus.Connected && (
          <span className="absolute inset-0 animate-ping rounded-full bg-success opacity-60" />
        )}
        <span className={dot({ status })} />
      </span>
      {t(status)}
    </span>
  );
}
