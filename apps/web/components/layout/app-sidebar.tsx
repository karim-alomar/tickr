"use client";

import { ActiveNavigationItems } from "@/components/layout/active-navigation-items";
import { GuestCard } from "@/components/layout/guest-card";
import { Logo } from "@/components/layout/logo";
import { NavigationItems } from "@/components/layout/navigation-items";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { Link } from "@/i18n/navigation";
import { ROUTES } from "@/routes";
import { useLocale, useTranslations } from "next-intl";
import { Suspense } from "react";

export function AppSidebar() {
  const t = useTranslations("navigation");
  const isRtl = useLocale() === "ar";

  return (
    <Sidebar
      side={isRtl ? "right" : "left"}
      dir={isRtl ? "rtl" : "ltr"}
      collapsible="icon"
      mobileTitle={t("menu")}
      mobileDescription={t("menuDescription")}
    >
      <SidebarHeader className="h-18 justify-center px-4 group-data-[collapsible=icon]:px-3.5">
        <Link href={ROUTES.home} className="w-fit rounded-tile">
          <Logo />
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="px-3">
          <SidebarGroupContent>
            <nav aria-label={t("menu")}>
              <Suspense fallback={<NavigationItems pathname={null} />}>
                <ActiveNavigationItems />
              </Suspense>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-3">
        <GuestCard />
      </SidebarFooter>
    </Sidebar>
  );
}
