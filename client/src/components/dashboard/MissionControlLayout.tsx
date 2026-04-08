import { SidebarProvider } from "@/components/ui/sidebar";

interface MissionControlLayoutProps {
  children: React.ReactNode;
}

export function MissionControlLayout({ children }: MissionControlLayoutProps) {
  return (
    <SidebarProvider defaultOpen>
      <div className="flex h-screen w-full bg-background text-foreground">
        <main className="flex-1 overflow-auto">
          <div className="mx-auto w-full max-w-7xl p-6 lg:p-8">{children}</div>
        </main>
      </div>
    </SidebarProvider>
  );
}
