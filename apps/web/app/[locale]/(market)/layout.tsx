import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { DisconnectedBanner } from "@/components/layout/disconnected-banner";
import { TickerTape } from "@/components/layout/ticker-tape";
import { SidebarProvider } from "@/components/ui/sidebar";
import { MarketProvider } from "@/context/market-context";
import type { ReactNode } from "react";

export default function MarketLayout({ children }: { children: ReactNode }) {
  return (
    <MarketProvider>
      <SidebarProvider>
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <AppHeader />
          <TickerTape />
          <main className="mx-auto grid w-full max-w-350 flex-1 content-start gap-6 p-4 md:p-6 xl:p-8">
            <DisconnectedBanner />
            {children}
          </main>
        </div>
      </SidebarProvider>
    </MarketProvider>
  );
}
