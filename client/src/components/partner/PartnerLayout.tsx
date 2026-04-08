import { useLocation } from "wouter";
import { SidebarProvider } from "@/components/ui/sidebar";
import { PartnerSidebar } from "./PartnerSidebar";
import { KeyboardShortcuts } from "@/components/ui/KeyboardShortcuts";

interface PartnerLayoutProps {
  children: React.ReactNode;
}

export function PartnerLayout({ children }: PartnerLayoutProps) {
  const [location] = useLocation();

  return (
    <div className="partner-theme min-h-screen bg-[#09090b] text-foreground selection:bg-primary/30">
      <SidebarProvider defaultOpen={true}>
        <div className="flex h-screen w-full overflow-hidden bg-transparent relative z-10">
          <PartnerSidebar />
          <KeyboardShortcuts />
          <div className="flex flex-col flex-1 overflow-hidden relative">
            <main id="main-content" className="flex-1 overflow-auto bg-transparent relative z-10" role="main">
              <div className="animate-in fade-in duration-500 flex flex-col min-h-full">
                <div className="flex-1 p-6 lg:p-8">
                  {children}
                </div>
              </div>
            </main>
          </div>
        </div>
      </SidebarProvider>
    </div>
  );
}
