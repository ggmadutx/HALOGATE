import { SidebarProvider } from "@/components/ui/sidebar";
import { CustomerSidebar } from "@/components/navigation/CustomerSidebar";

interface MissionControlLayoutProps {
  children: React.ReactNode;
}

export function MissionControlLayout({ children }: MissionControlLayoutProps) {
  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex h-screen w-full overflow-hidden bg-transparent relative z-10">
        <CustomerSidebar onOpenMegaDrawer={() => {}} />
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
  );
}
