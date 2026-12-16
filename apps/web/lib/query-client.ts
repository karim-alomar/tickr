import { MAX_QUERY_RETRIES, QUERY_STALE_TIME } from "@/config/constants/query";
import { getErrorStatus } from "@/lib/axios";
import { HttpStatusCode } from "@/lib/api/api-error";
import { QueryClient } from "@tanstack/react-query";

function shouldRetry(failureCount: number, error: Error) {
  const status = getErrorStatus(error);
  const isClientError =
    status !== undefined && status < HttpStatusCode.INTERNAL_SERVER_ERROR;
  return !isClientError && failureCount < MAX_QUERY_RETRIES;
}

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: QUERY_STALE_TIME,
        refetchOnWindowFocus: false,
        retry: shouldRetry,
      },
    },
  });
}
