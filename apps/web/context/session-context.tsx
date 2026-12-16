"use client";

import { authClient } from "@/lib/auth-client";
import {
  createContext,
  type ReactNode,
  use,
  useCallback,
  useMemo,
  useState,
} from "react";

type SessionState = Pick<
  ReturnType<typeof authClient.useSession>,
  "data" | "isPending" | "error"
> & {
  guestFailed: boolean;
  failGuest: () => void;
  retryGuest: () => void;
};

const SessionContext = createContext<SessionState | null>(null);

export function useSession() {
  const state = use(SessionContext);
  if (!state) throw new Error("useSession must be used within SessionProvider");
  return state;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const { data, isPending, error, refetch } = authClient.useSession();
  const [hasGuestError, setHasGuestError] = useState(false);
  const guestFailed = !data && (hasGuestError || Boolean(error));

  const failGuest = useCallback(() => setHasGuestError(true), []);
  const retryGuest = useCallback(() => {
    setHasGuestError(false);
    void refetch();
  }, [refetch]);

  const value = useMemo(
    () => ({ data, isPending, error, guestFailed, failGuest, retryGuest }),
    [data, isPending, error, guestFailed, failGuest, retryGuest],
  );

  return <SessionContext value={value}>{children}</SessionContext>;
}
