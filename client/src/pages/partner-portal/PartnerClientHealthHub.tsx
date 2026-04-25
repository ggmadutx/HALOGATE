import { useQuery } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { HeartPulse, ClipboardList, Users, Shield, Link2 } from "lucide-react";
import type { ResellerClientSubmission } from "@shared/schema";
import PartnerClientHealth from "./PartnerClientHealth";
import PartnerOnboardingChecklist from "./PartnerOnboardingChecklist";
import PartnerAuditorAccess from "./PartnerAuditorAccess";
import PartnerHipaaReadiness from "./PartnerHipaaReadiness";
import PartnerEvidenceAnchoring from "./PartnerEvidenceAnchoring";

const CLIENT_HUB_TABS = [
  { value: "health", label: "Health Monitor", icon: HeartPulse },
  { value: "onboarding", label: "Onboarding", icon: ClipboardList },
  { value: "auditor", label: "Auditor Access", icon: Users },
  { value: "hipaa", label: "HIPAA Readiness", icon: Shield },
  { value: "anchoring", label: "Evidence Anchoring", icon: Link2 },
] as const;

export default function PartnerClientHealthHub() {
  const {
    data: clients = [],
    isLoading: clientsLoading,
    isError: clientsError,
  } = useQuery<ResellerClientSubmission[]>({
    queryKey: ["/api/reseller/clients"],
  });

  // RAG distribution across book of business
  const activeCount = clients.filter((c) => c.status === "active").length;
  const amberCount = clients.filter((c) =>
    ["provisioning", "approved", "under_review"].includes(c.status),
  ).length;
  const redCount = clients.filter((c) =>
    ["submitted", "rejected", "churned"].includes(c.status),
  ).length;

  return (
    <div className="flex flex-col flex-1 min-h-0" data-testid="page-client-health-hub">
      {/* RAG Book Overview — instant posture read across book of business */}
      <div
        className="mx-4 lg:mx-6 mt-4 border border-border rounded-lg overflow-hidden bg-card shrink-0"
        data-testid="client-rag-summary"
      >
        <div className="px-4 py-2 border-b border-border bg-muted/20">
          <p className="text-[11px] font-medium text-muted-foreground">Book of Business</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border">
          <div className="px-4 py-3">
            <p className="text-[10px] font-medium tracking-widest text-muted-foreground/60 uppercase mb-1">
              Total Clients
            </p>
            <p className="text-2xl font-bold tabular-nums text-foreground leading-tight">
              {clientsLoading ? "—" : clients.length}
            </p>
            <p className="text-[11px] text-muted-foreground leading-tight">in portfolio</p>
          </div>
          <div className="px-4 py-3">
            <p className="text-[10px] font-medium tracking-widest text-muted-foreground/60 uppercase mb-1">
              Active
            </p>
            <p className="text-2xl font-bold tabular-nums text-emerald-500 leading-tight">
              {clientsLoading ? "—" : activeCount}
            </p>
            <p className="text-[11px] text-muted-foreground leading-tight">live accounts</p>
          </div>
          <div className="px-4 py-3">
            <p className="text-[10px] font-medium tracking-widest text-muted-foreground/60 uppercase mb-1">
              Onboarding
            </p>
            <p className="text-2xl font-bold tabular-nums text-amber-500 leading-tight">
              {clientsLoading ? "—" : amberCount}
            </p>
            <p className="text-[11px] text-muted-foreground leading-tight">in progress</p>
          </div>
          <div className="px-4 py-3">
            <p className="text-[10px] font-medium tracking-widest text-muted-foreground/60 uppercase mb-1">
              Needs Action
            </p>
            <p
              className={`text-2xl font-bold tabular-nums leading-tight ${redCount > 0 ? "text-rose-500" : "text-muted-foreground"}`}
            >
              {clientsLoading ? "—" : redCount}
            </p>
            <p className="text-[11px] text-muted-foreground leading-tight">requires attention</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="health" className="flex flex-col flex-1 mt-0">
        <div
          className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border overflow-x-auto shrink-0"
          style={{ scrollbarWidth: "none" }}
        >
          <TabsList className="h-auto bg-transparent rounded-none border-0 p-0 min-w-max px-4 lg:px-6">
            {CLIENT_HUB_TABS.map(({ value, label, icon: Icon }) => (
              <TabsTrigger
                key={value}
                value={value}
                data-testid={`tab-client-hub-${value}`}
                className="relative flex items-center gap-1.5 px-4 py-3 text-sm font-medium rounded-none border-0 bg-transparent shadow-none text-muted-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none after:absolute after:bottom-0 after:left-2 after:right-2 after:h-0.5 after:rounded-full after:bg-primary after:scale-x-0 data-[state=active]:after:scale-x-100 after:transition-transform"
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="health" className="flex-1 m-0">
          <PartnerClientHealth
            clients={clients}
            clientsLoading={clientsLoading}
            clientsError={clientsError}
          />
        </TabsContent>
        <TabsContent value="onboarding" className="flex-1 m-0">
          <PartnerOnboardingChecklist
            clients={clients}
            clientsLoading={clientsLoading}
            clientsError={clientsError}
          />
        </TabsContent>
        <TabsContent value="auditor" className="flex-1 m-0">
          <PartnerAuditorAccess
            clients={clients}
            clientsLoading={clientsLoading}
            clientsError={clientsError}
          />
        </TabsContent>
        <TabsContent value="hipaa" className="flex-1 m-0">
          <PartnerHipaaReadiness />
        </TabsContent>
        <TabsContent value="anchoring" className="flex-1 m-0">
          <PartnerEvidenceAnchoring />
        </TabsContent>
      </Tabs>
    </div>
  );
}
