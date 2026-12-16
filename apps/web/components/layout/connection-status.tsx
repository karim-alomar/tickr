"use client";

import { useMarketStatus } from "@/components/market/market-provider";
import type { MarketStatus } from "@/lib/market/market-client";
import { cn } from "cn";
import { useTranslations } from "next-intl";

const STYLES: Record<MarketStatus, { pill: string; dot: string }> = {
  connecting: { pill: "bg-surface-3 text-ink-2", dot: "bg-ink-3" },
  connected: { pill: "bg-success-soft text-success-strong", dot: "bg-success" },
  disconnected: {
    pill: "bg-warning-soft text-warning-strong",
    dot: "bg-warning",
  },
};

export function ConnectionStatus() {
  const t = useTranslations("connection");
  const status = useMarketStatus();
  const { pill, dot } = STYLES[status];

  return (
    <span
      role="status"
      className={cn(
        "inline-flex h-8 items-center gap-2 rounded-full px-3 text-xs font-semibold whitespace-nowrap",
        pill,
      )}
    >
      <span className="relative flex size-2" aria-hidden="true">
        {status === "connected" && (
          <span className="absolute inset-0 animate-ping rounded-full bg-success opacity-60" />
        )}
        <span className={cn("relative size-2 rounded-full", dot)} />
      </span>
      {t(status)}
    </span>
  );
}

export function DisconnectedBanner() {
  const t = useTranslations("connection");
  const status = useMarketStatus();

  if (status !== "disconnected") return null;

  return (
    <p className="rounded-control border border-warning/30 bg-warning-soft px-4 py-2.5 text-sm text-warning-strong">
      {t("banner")}
    </p>
  );
}
