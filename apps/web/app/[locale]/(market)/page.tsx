import { WithWatchlistAside } from "@/components/layout/with-watchlist-aside";
import { MarketsView } from "@/components/stocks/markets-view";

export default function MarketsPage() {
  return (
    <WithWatchlistAside>
      <MarketsView />
    </WithWatchlistAside>
  );
}
