"use client";

import { NavigationItems } from "@/components/layout/navigation-items";
import { usePathname } from "@/i18n/navigation";

export function ActiveNavigationItems() {
  return <NavigationItems pathname={usePathname()} />;
}
