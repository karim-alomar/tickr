"use client";

import { useTranslations } from "next-intl";
import { useSession } from "@/components/session-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@/i18n/navigation";
import { authClient } from "@/lib/auth-client";
import { ROUTES } from "@/routes";
import { LogOutIcon } from "lucide-react";

export function AccountNav() {
  const t = useTranslations("account");
  const { data: session, isPending } = useSession();

  if (isPending) return <Skeleton className="h-10 w-20 rounded-control" />;

  if (session && !session.user.isAnonymous) {
    return (
      <div className="flex items-center gap-2.5">
        <Avatar>
          <AvatarFallback className="bg-primary-soft font-semibold text-primary">
            {session.user.name.trim().charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <span className="max-w-40 truncate text-sm font-medium max-md:sr-only">
          {session.user.name}
        </span>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("logOut")}
          title={t("logOut")}
          onClick={() => authClient.signOut()}
        >
          <LogOutIcon className="rtl:rotate-180" aria-hidden="true" />
        </Button>
      </div>
    );
  }

  return (
    <Link href={ROUTES.login} className={buttonVariants()}>
      {t("logIn")}
    </Link>
  );
}
