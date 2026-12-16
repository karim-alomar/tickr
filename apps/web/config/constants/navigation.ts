import { ROUTES } from "@/routes";
import { ChartCandlestickIcon, StarIcon } from "lucide-react";

export const NAVIGATION_ITEMS = [
  { key: "markets", href: ROUTES.home, icon: ChartCandlestickIcon },
  { key: "watchlist", href: ROUTES.watchlist, icon: StarIcon },
] as const;
