"use client";

import { useSession } from "@/context/session-context";
import { getErrorMessage } from "@/lib/axios";
import { watchlistService } from "@/hooks/api/watchlist";
import { useQueryClient } from "@tanstack/react-query";
import type { StockSymbol } from "@tickr/shared";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

function withStar(
  symbols: StockSymbol[] | undefined,
  symbol: StockSymbol,
  starred: boolean,
) {
  if (!symbols) return symbols;
  const others = symbols.filter((other) => other !== symbol);
  return starred ? [...others, symbol] : others;
}

export function useWatchlist() {
  const t = useTranslations("watchlist");
  const queryClient = useQueryClient();
  const { data: session, guestFailed, retryGuest } = useSession();
  const userId = session?.user.id ?? "";

  const {
    data: symbols,
    isError,
    refetch,
  } = watchlistService.list.useQuery({
    variables: { userId },
    enabled: userId !== "",
  });

  const { mutate } = watchlistService.update.useMutation({
    scope: { id: "watchlist" },
    onMutate: async ({ symbol, starred }) => {
      const queryKey = watchlistService.list.getKey({ userId });
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<StockSymbol[]>(queryKey, (current) =>
        withStar(current, symbol, starred),
      );
      return { queryKey };
    },
    onError: (error, { symbol, starred }, context) => {
      if (context) {
        queryClient.setQueryData<StockSymbol[]>(context.queryKey, (current) =>
          withStar(current, symbol, !starred),
        );
      }
      toast.error(t("updateError"), { description: getErrorMessage(error) });
    },
  });

  function toggle(symbol: StockSymbol) {
    if (!symbols) return;
    mutate({ symbol, starred: !symbols.includes(symbol) });
  }

  function retry() {
    if (userId) void refetch();
    else retryGuest();
  }

  const hasFailed = !symbols && (userId ? isError : guestFailed);

  return {
    symbols: symbols ?? [],
    isReady: Boolean(symbols),
    isLoading: !symbols && !hasFailed,
    isError: hasFailed,
    toggle,
    retry,
  };
}
