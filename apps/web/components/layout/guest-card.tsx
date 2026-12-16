"use client";

import { buttonVariants } from "@/components/ui/button";
import { useSession } from "@/context/session-context";
import { Link } from "@/i18n/navigation";
import { ROUTES } from "@/routes";
import { cn } from "cn";
import { useTranslations } from "next-intl";

export function GuestCard() {
  const t = useTranslations("account");
  const { data: session } = useSession();

  if (!session?.user.isAnonymous) return null;

  return (
    <div className="relative overflow-hidden rounded-surface bg-primary-deep p-4 text-white group-data-[collapsible=icon]:hidden">
      <div className="weave absolute inset-0" aria-hidden="true" />
      <div className="relative grid gap-3">
        <div className="grid gap-1">
          <p className="font-semibold">{t("guestTitle")}</p>
          <p className="text-sm leading-snug text-white/85">
            {t("guestDescription")}
          </p>
        </div>
        <Link
          href={ROUTES.signup}
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "bg-white text-primary-deep hover:bg-white/90 hover:text-primary-deep",
          )}
        >
          {t("signUp")}
        </Link>
      </div>
    </div>
  );
}
