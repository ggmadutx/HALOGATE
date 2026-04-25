import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Target, DollarSign, Megaphone, Calendar, Award, TrendingUp } from "lucide-react";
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

interface PartnerCommissionSummary {
  pendingTotal: number;
  approvedTotal: number;
  paidTotal: number;
}

const TIER_BOUNTY_RATE: Record<string, number> = {
  Registered: 15,
  Silver: 20,
  Gold: 25,
  Platinum: 30,
};

const REVENUE_TABS = [
  { value: "profitability", label: "Profitability", icon: Target },
  { value: "commissions", label: "Commissions", icon: DollarSign },
  { value: "mdf", label: "MDF Funds", icon: Megaphone },
  { value: "qbr", label: "QBR Sessions", icon: Calendar },
  { value: "tier", label: "Tier Progress", icon: Award },
] as const;

function formatRevenue(cents?: number): string {
  if (cents == null) return "—";
  const dollars = cents / 100;
  if (dollars >= 1_000_000) return `$${(dollars / 1_000_000).toFixed(1)}M`;
  if (dollars >= 1_000) return `$${(dollars / 1_000).toFixed(0)}K`;
  return `$${dollars.toFixed(0)}`;
}

export default function PartnerRevenue() {
  const { data: partnerInfo, isLoading: isLoadingPartner } = useQuery<PartnerInfo>({
    queryKey: ["/api/my-partner/info"],
  });

  const { data: commissions = [], isLoading: isLoadingCommissions } = useQuery<
    Array<{ status: string; amount: number; commissionType: string }>
  >({
    queryKey: ["/api/my-partner/commissions"],
  });

  const pendingTotal = commissions
    .filter((c) => c.status === "pending")
    .reduce((s, c) => s + c.amount, 0);
  const paidYTD = commissions.filter((c) => c.status === "paid").reduce((s, c) => s + c.amount, 0);
  const bountyRate = TIER_BOUNTY_RATE[partnerInfo?.tier ?? "Registered"] ?? 15;

  return (
    <div className="flex flex-col flex-1 min-h-0" data-testid="page-partner-revenue">
      {/* Financial summary — Stripe-style KPI strip */}
      <div
        className="mx-4 lg:mx-6 mt-4 border border-border rounded-lg overflow-hidden bg-card shrink-0"
        data-testid="revenue-kpi-strip"
      >
        <div className="px-4 py-2 border-b border-border bg-muted/20 flex items-center justify-between">
          <p className="text-[11px] font-medium text-muted-foreground">Revenue Overview</p>
          <div className="flex items-center gap-1 text-[11px] text-emerald-500 font-medium">
            <TrendingUp className="h-3 w-3" />
            <span>{isLoadingPartner ? "—" : `${partnerInfo?.tier ?? "Registered"} tier`}</span>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border">
          <div className="px-4 py-3">
            <p className="text-[10px] font-medium tracking-widest text-muted-foreground/60 uppercase mb-1">
              Total ARR
            </p>
            <p className="text-2xl font-bold tabular-nums text-foreground leading-tight">
              {isLoadingPartner ? "—" : formatRevenue(partnerInfo?.totalRevenue)}
            </p>
            <p className="text-[11px] text-muted-foreground leading-tight">book of business</p>
          </div>
          <div className="px-4 py-3">
            <p className="text-[10px] font-medium tracking-widest text-muted-foreground/60 uppercase mb-1">
              Paid YTD
            </p>
            <p className="text-2xl font-bold tabular-nums text-emerald-500 leading-tight">
              {isLoadingCommissions ? "—" : formatRevenue(paidYTD)}
            </p>
            <p className="text-[11px] text-muted-foreground leading-tight">commissions earned</p>
          </div>
          <div className="px-4 py-3">
            <p className="text-[10px] font-medium tracking-widest text-muted-foreground/60 uppercase mb-1">
              Pipeline
            </p>
            <p
              className={`text-2xl font-bold tabular-nums leading-tight ${pendingTotal > 0 ? "text-amber-500" : "text-muted-foreground"}`}
            >
              {isLoadingCommissions ? "—" : formatRevenue(pendingTotal)}
            </p>
            <p className="text-[11px] text-muted-foreground leading-tight">pending approval</p>
          </div>
          <div className="px-4 py-3">
            <p className="text-[10px] font-medium tracking-widest text-muted-foreground/60 uppercase mb-1">
              Bounty Rate
            </p>
            <p className="text-2xl font-bold tabular-nums text-foreground leading-tight">
              {isLoadingPartner ? "—" : `${bountyRate}%`}
            </p>
            <p className="text-[11px] text-muted-foreground leading-tight">on new seats</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="profitability" className="flex flex-col flex-1 mt-0">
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
