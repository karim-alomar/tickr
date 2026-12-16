"use client";

import { useTranslations } from "next-intl";
import { useSession } from "@/components/session-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@/i18n/navigation";
import { authClient } from "@/lib/auth-client";
import { ROUTES } from "@/routes";

export function AccountNav() {
  const t = useTranslations("account");
  const { data: session, isPending } = useSession();

  if (isPending) {
    return (
      <div className="flex items-center gap-3" aria-hidden="true">
        <Skeleton className="h-4 w-10" />
        <Skeleton className="h-8 w-16" />
      </div>
    );
  }

  if (session && !session.user.isAnonymous) {
    return (
      <div className="flex items-center gap-3 text-sm">
        <span>{session.user.name}</span>
        <Button variant="outline" onClick={() => authClient.signOut()}>
          {t("logOut")}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      {session && <span className="text-muted-foreground">{t("guest")}</span>}
      <Link href={ROUTES.login} className={buttonVariants()}>
        {t("logIn")}
      </Link>
    </div>
  );
}
