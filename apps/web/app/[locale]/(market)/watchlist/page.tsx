import { WatchlistView } from "@/components/watchlist/watchlist-view";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("watchlist");
  return { title: t("title") };
}

export default function WatchlistPage() {
  return <WatchlistView />;
}
