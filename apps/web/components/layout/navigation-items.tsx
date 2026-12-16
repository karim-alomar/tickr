"use client";

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { NAVIGATION_ITEMS } from "@/config/constants/navigation";
import { useWatchlist } from "@/hooks/use-watchlist";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

export function NavigationItems({ pathname }: { pathname: string | null }) {
  const t = useTranslations("navigation");
  const { setOpenMobile } = useSidebar();
  const { symbols } = useWatchlist();

  return (
    <SidebarMenu className="gap-1.5">
      {NAVIGATION_ITEMS.map(({ key, href, icon: Icon }) => {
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
              {key === "watchlist" && symbols.length > 0 && (
                <span className="num rounded-full bg-primary-soft px-2 text-xs leading-5 font-semibold text-primary group-data-[collapsible=icon]:hidden">
                  {symbols.length}
                </span>
              )}
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}
