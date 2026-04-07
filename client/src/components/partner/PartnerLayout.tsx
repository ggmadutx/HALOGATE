import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { SidebarProvider } from "@/components/ui/sidebar";
import { PartnerSidebar } from "./PartnerSidebar";
import { RecentPagesBar } from "@/components/navigation/RecentPagesBar";
import { PageNavigation } from "@/components/navigation/PageNavigation";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { KeyboardShortcuts } from "@/components/ui/KeyboardShortcuts";
import { FocusModeBanner } from "@/components/ui/FocusModeToggle";

import { PartnerPageTracker } from "./PartnerPageTracker";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";

interface PartnerLayoutProps {
  children: React.ReactNode;
}

function PartnerJurisdictionGlow() {
  const { user } = useAuth();
  // Partner glow is centered on a violet/indigo accent to distinguish from emerald
  return (
    <div className="fixed inset-0 pointer-events-none z-0 ambient-glow-partner opacity-10 transition-all duration-1000" />
  );
}

export function PartnerLayout({ children }: PartnerLayoutProps) {
  const [location] = useLocation();

  return (
    <div className="partner-theme min-h-screen bg-[#09090b] text-foreground selection:bg-primary/30">
      <PartnerJurisdictionGlow />
      <SidebarProvider defaultOpen={true}>
        <div className="flex h-screen w-full overflow-hidden bg-transparent relative z-10">
          {/* M3 Navigation Rail for Partners */}
          <PartnerSidebar />
          
          <div className="flex flex-col flex-1 overflow-hidden relative">
            <FocusModeBanner />
            
            <main id="main-content" className="flex-1 overflow-auto bg-transparent relative z-10" role="main">
              <RecentPagesBar portal="partner" />
              <div className="animate-in fade-in duration-500 flex flex-col min-h-full">
                <div className="flex-1 p-6 lg:p-8">
                  <PartnerPageTracker />
                  <PageNavigation className="mb-6 opacity-60 hover:opacity-100 transition-opacity" />
                  <ErrorBoundary>
                    {children}
                  </ErrorBoundary>
                </div>
              </div>
            </main>
          </div>
          
          <KeyboardShortcuts />
        </div>
      </SidebarProvider>
    </div>
  );
}
