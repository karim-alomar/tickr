"use client";

import { useMarketStatus } from "@/context/market-context";
import { useTranslations } from "next-intl";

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
