import { caller } from "@/lib/axios";
import { type WatchlistChange, watchlistSchema } from "@/schemas/watchlist";
import { router } from "react-query-kit";

export const watchlistService = router("watchlist", {
  list: router.query({
    fetcher: async (_variables: { userId: string }, { signal }) => {
      const data = await caller({ method: "GET", url: "watchlist", signal });
      return watchlistSchema.parse(data).symbols;
    },
  }),
  update: router.mutation({
    mutationFn: (variables: WatchlistChange) =>
      caller<WatchlistChange>({
        method: "PUT",
        url: "watchlist",
        data: variables,
      }),
  }),
});
