"use client";

import { AccountNav } from "@/components/account-nav";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ConnectionStatus } from "@/components/layout/connection-status";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useTranslations } from "next-intl";
import { Suspense } from "react";

export function AppHeader() {
  const t = useTranslations("navigation");

  return (
    <header className="sticky top-0 z-20 flex h-18 shrink-0 items-center gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur-md md:px-6">
      <SidebarTrigger label={t("toggle")} />
      <ConnectionStatus />
      <div className="ms-auto flex items-center gap-2 sm:gap-3">
        <Suspense fallback={null}>
          <LanguageSwitcher />
        </Suspense>
        <ThemeSwitcher />
        <AccountNav />
      </div>
    </header>
  );
}
