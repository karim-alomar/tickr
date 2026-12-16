"use client";

import { buttonVariants } from "@/components/ui/button";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "cn";
import { LanguagesIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

export function LanguageSwitcher() {
  const t = useTranslations("languages");
  const locale = useLocale();
  const pathname = usePathname();

  return routing.locales
    .filter((other) => other !== locale)
    .map((other) => (
      <Link
        key={other}
        href={pathname}
        locale={other}
        lang={other}
        hrefLang={other}
        className={cn(
          buttonVariants({ variant: "ghost" }),
          "max-sm:size-10 max-sm:px-0",
        )}
      >
        <LanguagesIcon aria-hidden="true" />
        <span className="max-sm:sr-only">{t(other)}</span>
      </Link>
    ));
}
