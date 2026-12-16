"use client";

import { Logo } from "@/components/layout/logo";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Link, usePathname } from "@/i18n/navigation";
import { ROUTES } from "@/routes";
import { ChartCandlestickIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Suspense } from "react";

const ITEMS = [
  { key: "markets", href: ROUTES.home, icon: ChartCandlestickIcon },
] as const;

function NavigationItems({ pathname }: { pathname: string | null }) {
  const t = useTranslations("navigation");
  const { setOpenMobile } = useSidebar();

  return (
    <SidebarMenu className="gap-1.5">
      {ITEMS.map(({ key, href, icon: Icon }) => {
        const isActive = pathname === href;
        return (
          <SidebarMenuItem key={key}>
            <SidebarMenuButton
              isActive={isActive}
              tooltip={t(key)}
              render={
                <Link
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setOpenMobile(false)}
                />
              }
            >
              <Icon aria-hidden="true" />
              <span className="flex-1">{t(key)}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}

function ActiveNavigationItems() {
  return <NavigationItems pathname={usePathname()} />;
}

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
    </Sidebar>
  );
}
