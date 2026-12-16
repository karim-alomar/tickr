import { WatchlistPanel } from "@/components/watchlist/watchlist-panel";
import type { ReactNode } from "react";

export function WithWatchlistAside({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-6">
      <div className="min-w-0 flex-1">{children}</div>
      <aside className="sticky top-26 w-84 shrink-0 max-xl:hidden">
        <WatchlistPanel />
      </aside>
    </div>
  );
}
