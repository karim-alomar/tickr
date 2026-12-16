import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { DisconnectedBanner } from "@/components/layout/connection-status";
import { MarketProvider } from "@/components/market/market-provider";
import { SidebarProvider } from "@/components/ui/sidebar";
import type { ReactNode } from "react";

export default function MarketLayout({ children }: { children: ReactNode }) {
  return (
    <MarketProvider>
      <SidebarProvider>
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <AppHeader />
          <div className="relative flex-1">
            <div
              aria-hidden="true"
              className="dot-backdrop absolute inset-x-0 top-0 h-72"
            />
            <main className="relative mx-auto grid max-w-[1400px] gap-6 p-4 md:p-6 xl:p-8">
              <DisconnectedBanner />
              {children}
            </main>
          </div>
        </div>
      </SidebarProvider>
    </MarketProvider>
  );
}
