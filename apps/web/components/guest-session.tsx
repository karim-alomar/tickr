"use client";

import { useSession } from "@/context/session-context";
import { usePathname } from "@/i18n/navigation";
import { startGuestSession } from "@/lib/guest-session";
import { AUTH_ROUTES } from "@/routes";
import { useEffect } from "react";

export function GuestSession() {
  const {
    data: session,
    isPending,
    error,
    guestFailed,
    failGuest,
  } = useSession();
  const isAuthPage = AUTH_ROUTES.includes(usePathname());
  const needsGuest =
    !isPending && !error && !session && !isAuthPage && !guestFailed;

  useEffect(() => {
    if (!needsGuest) return;
    void startGuestSession().then((isStarted) => {
      if (!isStarted) failGuest();
    });
  }, [needsGuest, failGuest]);

  return null;
}
