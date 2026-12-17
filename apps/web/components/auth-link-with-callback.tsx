"use client";

import type { AuthLinkProps } from "@/components/auth-link";
import { CALLBACK_PARAM } from "@/config/constants/callback";
import { Link, usePathname } from "@/i18n/navigation";
import { AUTH_ROUTES, ROUTES } from "@/routes";
import { getCallbackPath, getCallbackQuery } from "@/routes/callback";
import { useSearchParams } from "next/navigation";

export function AuthLinkWithCallback({ to, ...props }: AuthLinkProps) {
  const pathname = usePathname();
  const callback = useSearchParams().get(CALLBACK_PARAM);
  const path = AUTH_ROUTES.includes(pathname)
    ? getCallbackPath(callback)
    : pathname;

  return (
    <Link
      href={{ pathname: ROUTES[to], query: getCallbackQuery(path) }}
      {...props}
    />
  );
}
