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
  const { data: clients = [], isLoading: clientsLoading, isError: clientsError } = useQuery<ResellerClientSubmission[]>({
    queryKey: ["/api/reseller/clients"],
  });

  return (
    <div className="flex flex-col flex-1 min-h-0" data-testid="page-client-health-hub">
      <Tabs defaultValue="health" className="flex flex-col flex-1">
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
          <PartnerClientHealth clients={clients} clientsLoading={clientsLoading} clientsError={clientsError} />
        </TabsContent>
        <TabsContent value="onboarding" className="flex-1 m-0">
          <PartnerOnboardingChecklist clients={clients} clientsLoading={clientsLoading} clientsError={clientsError} />
        </TabsContent>
        <TabsContent value="auditor" className="flex-1 m-0">
          <PartnerAuditorAccess clients={clients} clientsLoading={clientsLoading} clientsError={clientsError} />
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
