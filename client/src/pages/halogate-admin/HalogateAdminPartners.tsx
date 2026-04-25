import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Handshake,
  ClipboardList,
  UserPlus,
  BarChart3,
  DollarSign,
  ShieldCheck,
} from "lucide-react";
import { ResellersContent } from "./HalogateAdminResellers";
import { ApplicationsContent } from "./HalogateAdminPartnerApplications";
import { SubmissionsContent } from "./HalogateAdminPartnerSubmissions";
import { PartnerAnalyticsContent } from "./HalogateAdminPartnerAnalytics";
import { CommissionsContent } from "./HalogateAdminCommissions";
import { useQuery } from "@tanstack/react-query";
import type { ResellerPartner } from "@shared/schema";

export default function HalogateAdminPartners() {
  // Fetch partner data to show counts in tabs
  const { data: partnersResponse } = useQuery<{ data: ResellerPartner[] }>({
    queryKey: ["/api/reseller-partners"],
  });
  const partners = partnersResponse?.data || [];

  const activePartners = partners.filter((p) => p.isActive).length;
  const pendingApplications = partners.filter(
    (p) => !p.isActive && !p.notes?.includes("[REJECTED]"),
  ).length;

  return (
    <div className="space-y-6" data-testid="partner-hub-page">
      {" "}
      {/* Admin Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div className="flex items-center gap-3">
          {" "}
          <div className="p-2 rounded-md bg-amber-500/10 border border-amber-500/30">
            {" "}
            <Handshake className="h-5 w-5 text-amber-500" />{" "}
          </div>{" "}
          <div>
            {" "}
            <h1 className="text-2xl font-bold tracking-tight" data-testid="text-partner-hub-title">
              {" "}
              Partner Hub
            </h1>{" "}
            <p className="text-muted-foreground">Manage partners, applications, performance</p>{" "}
          </div>{" "}
        </div>{" "}
        <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/30">
          {" "}
          <ShieldCheck className="h-3 w-3 mr-1" /> Admin Mode
        </Badge>{" "}
      </div>{" "}
      <Tabs defaultValue="resellers" className="space-y-6" data-testid="tabs-partner-hub">
        {" "}
        <TabsList className="grid w-full grid-cols-5" data-testid="tablist-partner-hub">
          {" "}
          <TabsTrigger value="resellers" className="gap-2" data-testid="tab-resellers">
            {" "}
            <Handshake className="h-4 w-4" /> <span className="hidden sm:inline">Partners</span>{" "}
            {activePartners > 0 && (
              <Badge variant="secondary" className="ml-1 text-xs h-5 px-1.5">
                {" "}
                {activePartners}
              </Badge>
            )}
          </TabsTrigger>{" "}
          <TabsTrigger value="applications" className="gap-2" data-testid="tab-applications">
            {" "}
            <ClipboardList className="h-4 w-4" />{" "}
            <span className="hidden sm:inline">Applications</span>{" "}
            {pendingApplications > 0 && (
              <Badge className="ml-1 text-xs h-5 px-1.5 bg-amber-500/20 text-amber-600 border-amber-500/30">
                {" "}
                {pendingApplications}
              </Badge>
            )}
          </TabsTrigger>{" "}
          <TabsTrigger value="submissions" className="gap-2" data-testid="tab-submissions">
            {" "}
            <UserPlus className="h-4 w-4" />{" "}
            <span className="hidden sm:inline">Submissions</span>{" "}
          </TabsTrigger>{" "}
          <TabsTrigger value="analytics" className="gap-2" data-testid="tab-analytics">
            {" "}
            <BarChart3 className="h-4 w-4" />{" "}
            <span className="hidden sm:inline">Analytics</span>{" "}
          </TabsTrigger>{" "}
          <TabsTrigger value="commissions" className="gap-2" data-testid="tab-commissions">
            {" "}
            <DollarSign className="h-4 w-4" />{" "}
            <span className="hidden sm:inline">Commissions</span>{" "}
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="resellers" data-testid="tabcontent-resellers">
          {" "}
          <ResellersContent />{" "}
        </TabsContent>{" "}
        <TabsContent value="applications" data-testid="tabcontent-applications">
          {" "}
          <ApplicationsContent />{" "}
        </TabsContent>{" "}
        <TabsContent value="submissions" data-testid="tabcontent-submissions">
          {" "}
          <SubmissionsContent />{" "}
        </TabsContent>{" "}
        <TabsContent value="analytics" data-testid="tabcontent-analytics">
          {" "}
          <PartnerAnalyticsContent />{" "}
        </TabsContent>{" "}
        <TabsContent value="commissions" data-testid="tabcontent-commissions">
          {" "}
          <CommissionsContent />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
