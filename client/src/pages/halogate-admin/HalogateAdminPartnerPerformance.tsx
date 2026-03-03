import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, TrendingUp } from "lucide-react";
import { PartnerAnalyticsContent } from "./HalogateAdminPartnerAnalytics";
import { CommissionsContent } from "./HalogateAdminCommissions";

export default function HalogateAdminPartnerPerformance() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" data-testid="text-partner-performance-title">
          Partner Performance
        </h1>
        <p className="text-muted-foreground">
          Track partner analytics, revenue, and commission payouts
        </p>
      </div>

      <Tabs defaultValue="analytics" data-testid="tabs-partner-performance">
        <TabsList>
          <TabsTrigger value="analytics" data-testid="tab-analytics">
            <BarChart3 className="h-4 w-4 mr-2" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="commissions" data-testid="tab-commissions">
            <TrendingUp className="h-4 w-4 mr-2" />
            Commissions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="analytics" className="mt-6">
          <PartnerAnalyticsContent />
        </TabsContent>

        <TabsContent value="commissions" className="mt-6">
          <CommissionsContent />
        </TabsContent>
      </Tabs>
    </div>
  );
}
