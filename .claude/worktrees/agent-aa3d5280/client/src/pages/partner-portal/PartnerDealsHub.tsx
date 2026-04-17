import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, Swords } from "lucide-react";
import PartnerDealRegistration from "./PartnerDealRegistration";
import SalesBattlecard from "@/pages/public/SalesBattlecard";

export default function PartnerDealsHub() {
  return (
    <div className="flex flex-col flex-1 min-h-0" data-testid="page-partner-deals-hub">
      <Tabs defaultValue="deals" className="flex flex-col flex-1">
        <div
          className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border overflow-x-auto shrink-0"
          style={{ scrollbarWidth: "none" }}
        >
          <TabsList className="h-auto bg-transparent rounded-none border-0 p-0 min-w-max px-4 lg:px-6">
            <TabsTrigger
              value="deals"
              data-testid="tab-deals"
              className="relative flex items-center gap-1.5 px-4 py-3 text-sm font-medium rounded-none border-0 bg-transparent shadow-none text-muted-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none after:absolute after:bottom-0 after:left-2 after:right-2 after:h-0.5 after:rounded-full after:bg-primary after:scale-x-0 data-[state=active]:after:scale-x-100 after:transition-transform"
            >
              <TrendingUp className="h-3.5 w-3.5 shrink-0" />
              Deal Pipeline
            </TabsTrigger>
            <TabsTrigger
              value="battlecard"
              data-testid="tab-battlecard"
              className="relative flex items-center gap-1.5 px-4 py-3 text-sm font-medium rounded-none border-0 bg-transparent shadow-none text-muted-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none after:absolute after:bottom-0 after:left-2 after:right-2 after:h-0.5 after:rounded-full after:bg-primary after:scale-x-0 data-[state=active]:after:scale-x-100 after:transition-transform"
            >
              <Swords className="h-3.5 w-3.5 shrink-0" />
              Sales Battlecard
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="deals" className="flex-1 m-0">
          <PartnerDealRegistration />
        </TabsContent>
        <TabsContent value="battlecard" className="flex-1 m-0">
          <SalesBattlecard />
        </TabsContent>
      </Tabs>
    </div>
  );
}
