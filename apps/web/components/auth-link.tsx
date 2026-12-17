"use client";

import { AuthLinkWithCallback } from "@/components/auth-link-with-callback";
import { Link } from "@/i18n/navigation";
import { ROUTES } from "@/routes";
import { type ReactNode, Suspense } from "react";

export type AuthLinkProps = {
  to: "login" | "signup";
  className?: string;
  children: ReactNode;
};

export function AuthLink(props: AuthLinkProps) {
  const { to, ...linkProps } = props;

  return (
    <Suspense fallback={<Link href={ROUTES[to]} {...linkProps} />}>
      <AuthLinkWithCallback {...props} />
    </Suspense>
  );
}
