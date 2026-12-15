"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  type ReactNode,
  Suspense,
  use,
  useEffect,
} from "react";
import { authClient } from "@/lib/auth-client";
import { startGuestSession } from "@/lib/guest-session";

const AUTH_PATHS = ["/login", "/signup"];

type SessionState = Pick<
  ReturnType<typeof authClient.useSession>,
  "data" | "isPending" | "error"
>;

const SessionContext = createContext<SessionState | null>(null);

export function useSession() {
  const state = use(SessionContext);
  if (!state) throw new Error("useSession must be used within SessionProvider");
  return state;
}

function GuestSession() {
  const { data: session, isPending, error } = useSession();
  const isAuthPage = AUTH_PATHS.includes(usePathname());
  const needsGuest = !isPending && !error && !session && !isAuthPage;

  useEffect(() => {
    if (needsGuest) void startGuestSession();
  }, [needsGuest]);

  return null;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const { data, isPending, error } = authClient.useSession();

  return (
    <SessionContext value={{ data, isPending, error }}>
      <Suspense fallback={null}>
        <GuestSession />
      </Suspense>
      {children}
    </SessionContext>
  );
}
