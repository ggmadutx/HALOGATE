import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Headphones, AlertTriangle } from "lucide-react";
import ResellerSupport from "./ResellerSupport";
import PartnerEscalations from "./PartnerEscalations";

export default function PartnerSupportHub() {
  return (
    <div className="flex flex-col flex-1 min-h-0" data-testid="page-partner-support-hub">
      <Tabs defaultValue="helpdesk" className="flex flex-col flex-1">
        <div
          className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border overflow-x-auto shrink-0"
          style={{ scrollbarWidth: "none" }}
        >
          <TabsList className="h-auto bg-transparent rounded-none border-0 p-0 min-w-max px-4 lg:px-6">
            <TabsTrigger
              value="helpdesk"
              data-testid="tab-helpdesk"
              className="relative flex items-center gap-1.5 px-4 py-3 text-sm font-medium rounded-none border-0 bg-transparent shadow-none text-muted-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none after:absolute after:bottom-0 after:left-2 after:right-2 after:h-0.5 after:rounded-full after:bg-primary after:scale-x-0 data-[state=active]:after:scale-x-100 after:transition-transform"
            >
              <Headphones className="h-3.5 w-3.5 shrink-0" />
              Helpdesk
            </TabsTrigger>
            <TabsTrigger
              value="escalations"
              data-testid="tab-escalations"
              className="relative flex items-center gap-1.5 px-4 py-3 text-sm font-medium rounded-none border-0 bg-transparent shadow-none text-muted-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none after:absolute after:bottom-0 after:left-2 after:right-2 after:h-0.5 after:rounded-full after:bg-primary after:scale-x-0 data-[state=active]:after:scale-x-100 after:transition-transform"
            >
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              Escalations
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="helpdesk" className="flex-1 m-0">
          <ResellerSupport />
        </TabsContent>
        <TabsContent value="escalations" className="flex-1 m-0">
          <PartnerEscalations />
        </TabsContent>
      </Tabs>
    </div>
  );
}
