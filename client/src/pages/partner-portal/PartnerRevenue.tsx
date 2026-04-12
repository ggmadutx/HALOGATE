import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Target, DollarSign, Megaphone, Calendar, Award } from "lucide-react";
import PartnerProfitability from "./PartnerProfitability";
import PartnerCommissions from "./PartnerCommissions";
import PartnerMDF from "./PartnerMDF";
import PartnerQBR from "./PartnerQBR";
import PartnerTierProgress from "./PartnerTierProgress";

interface PartnerInfo {
  id: string;
  partnerId: string;
  tier: string;
  partnerCode: string;
  totalRevenue?: number;
  activeSeats?: number;
}

const REVENUE_TABS = [
  { value: "profitability", label: "Profitability", icon: Target },
  { value: "commissions", label: "Commissions", icon: DollarSign },
  { value: "mdf", label: "MDF Funds", icon: Megaphone },
  { value: "qbr", label: "QBR Sessions", icon: Calendar },
  { value: "tier", label: "Tier Progress", icon: Award },
] as const;

export default function PartnerRevenue() {
  const { data: partnerInfo, isLoading: isLoadingPartner, isError: isErrorPartner } = useQuery<PartnerInfo>({
    queryKey: ["/api/my-partner/info"],
  });

  return (
    <div className="flex flex-col flex-1 min-h-0" data-testid="page-partner-revenue">
      <Tabs defaultValue="profitability" className="flex flex-col flex-1">
        <div
          className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border overflow-x-auto shrink-0"
          style={{ scrollbarWidth: "none" }}
        >
          <TabsList className="h-auto bg-transparent rounded-none border-0 p-0 min-w-max px-4 lg:px-6">
            {REVENUE_TABS.map(({ value, label, icon: Icon }) => (
              <TabsTrigger
                key={value}
                value={value}
                data-testid={`tab-revenue-${value}`}
                className="relative flex items-center gap-1.5 px-4 py-3 text-sm font-medium rounded-none border-0 bg-transparent shadow-none text-muted-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none after:absolute after:bottom-0 after:left-2 after:right-2 after:h-0.5 after:rounded-full after:bg-primary after:scale-x-0 data-[state=active]:after:scale-x-100 after:transition-transform"
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="profitability" className="flex-1 m-0">
          <PartnerProfitability />
        </TabsContent>
        <TabsContent value="commissions" className="flex-1 m-0">
          <PartnerCommissions />
        </TabsContent>
        <TabsContent value="mdf" className="flex-1 m-0">
          <PartnerMDF partnerInfo={partnerInfo} isLoadingPartner={isLoadingPartner} />
        </TabsContent>
        <TabsContent value="qbr" className="flex-1 m-0">
          <PartnerQBR partnerInfo={partnerInfo} />
        </TabsContent>
        <TabsContent value="tier" className="flex-1 m-0">
          <PartnerTierProgress partnerInfo={partnerInfo} isLoadingPartner={isLoadingPartner} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
