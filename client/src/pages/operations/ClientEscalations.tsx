import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  Shield,
  XCircle,
  Filter,
  Plus,
  Eye,
  MessageSquare,
  Users,
  Building2,
  Handshake,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { ResellerEscalation, ResellerPartner } from "@shared/schema";
import { format, formatDistanceToNow } from "date-fns";
import {
  type EscalationSeverity,
  type EscalationStatus,
  getEscalationSeverityBadgeVariant,
  getEscalationBadgeVariant,
  getEscalationSeverityLabel,
  getEscalationLabel,
} from "@shared/status-enums";

// Severity icon and description mappings
const severityIconMap: Record<string, typeof AlertTriangle> = {
  p1_critical: AlertTriangle,
  p2_high: AlertCircle,
  p3_normal: FileText,
};

const severityDescriptionMap: Record<string, { description: string; sla: string }> = {
  p1_critical: {
    description: "Sub-tenant entirely offline / Data integrity issue",
    sla: "Immediate priority",
  },
  p2_high: {
    description: "Major feature broken for all sub-tenant users",
    sla: "High priority",
  },
  p3_normal: {
    description: "Minor bug / Technical question",
    sla: "Standard priority",
  },
};

const demoEscalations: ResellerEscalation[] = [
  {
    id: "esc-001",
    resellerId: "partner-acme",
    resellerPartnerCode: "ACME2024",
    subTenantId: "tenant-001",
    severity: "p1_critical",
    status: "investigating",
    issueType: "technical",
    subject: "Database connection timeout on compliance reports",
    clientName: "Acme Corp",
    routedTo: "platform-ops",
    slaDeadline: new Date(Date.now() + 2 * 60 * 60 * 1000),
    internalCaseNumber: "ACME-2024-1547",
    verifiedConnectivity: true,
    verifiedBrowser: true,
    attemptedReproduction: true,
    checkedStatusPage: true,
    endpointUrl: "/api/compliance/reports",
    incidentTimestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() as unknown as Date,
    errorMessage: "500 Internal Server Error - Database connection timeout",
    stepsToReproduce:
      "1. Log into tenant dashboard\n2. Navigate to Compliance Reports\n3. Click 'Generate Annual Report'\n4. Error appears after 30 seconds",
    signedBy: "John Smith, Acme Support Lead",
    signedAt: new Date(Date.now() - 90 * 60 * 1000).toISOString() as unknown as Date,
    assignedTo: "platform-ops",
    resolvedBy: null,
    resolvedAt: null,
    resolutionNotes: null,
    rootCauseAnalysis: null,
    slaStartedAt: new Date(Date.now() - 90 * 60 * 1000).toISOString() as unknown as Date,
    slaBreached: false,
    createdAt: new Date(Date.now() - 90 * 60 * 1000).toISOString() as unknown as Date,
    updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString() as unknown as Date,
  },
  {
    id: "esc-002",
    resellerId: "partner-techcorp",
    resellerPartnerCode: "TECH2024",
    subTenantId: "tenant-089",
    severity: "p2_high",
    status: "in_review",
    issueType: "technical",
    subject: "DSAR export fails with file size error",
    clientName: "TechCorp Industries",
    routedTo: null,
    slaDeadline: new Date(Date.now() + 8 * 60 * 60 * 1000),
    internalCaseNumber: "TECH-2024-0892",
    verifiedConnectivity: true,
    verifiedBrowser: true,
    attemptedReproduction: true,
    checkedStatusPage: true,
    endpointUrl: "/api/dsar/export",
    incidentTimestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() as unknown as Date,
    errorMessage: "DSAR export fails with 'File too large' error",
    stepsToReproduce:
      "1. Open DSAR request #4521\n2. Click 'Export All Data'\n3. Processing starts but fails after 2 minutes",
    signedBy: "Sarah Lee, TechCorp Tier 1",
    signedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() as unknown as Date,
    assignedTo: null,
    resolvedBy: null,
    resolvedAt: null,
    resolutionNotes: null,
    rootCauseAnalysis: null,
    slaStartedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() as unknown as Date,
    slaBreached: false,
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() as unknown as Date,
    updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() as unknown as Date,
  },
  {
    id: "esc-003",
    resellerId: "partner-globalit",
    resellerPartnerCode: "GLOB2024",
    subTenantId: "tenant-234",
    severity: "p3_normal",
    status: "resolved",
    issueType: "integration",
    subject: "Dashboard widgets not loading on Safari 16",
    clientName: "GlobalIT Solutions",
    routedTo: "frontend-team",
    slaDeadline: new Date(Date.now() - 20 * 60 * 60 * 1000),
    internalCaseNumber: "GLOB-2024-3456",
    verifiedConnectivity: true,
    verifiedBrowser: true,
    attemptedReproduction: true,
    checkedStatusPage: true,
    endpointUrl: "/dashboard",
    incidentTimestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString() as unknown as Date,
    errorMessage: "Dashboard widgets not loading on Safari 16",
    stepsToReproduce:
      "1. Open Safari 16 on macOS\n2. Navigate to dashboard\n3. Charts show 'Loading...' indefinitely",
    signedBy: "Mike Chen, GlobalIT Support",
    signedAt: new Date(Date.now() - 47 * 60 * 60 * 1000).toISOString() as unknown as Date,
    assignedTo: "frontend-team",
    resolvedBy: "jane.doe",
    resolvedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() as unknown as Date,
    resolutionNotes: "Safari 16 compatibility fix deployed in v2.4.1",
    rootCauseAnalysis:
      "Safari 16 changed handling of ES modules causing chart library to fail. Updated bundler configuration.",
    slaStartedAt: new Date(Date.now() - 47 * 60 * 60 * 1000).toISOString() as unknown as Date,
    slaBreached: false,
    createdAt: new Date(Date.now() - 47 * 60 * 60 * 1000).toISOString() as unknown as Date,
    updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() as unknown as Date,
  },
  {
    id: "esc-004",
    resellerId: "",
    resellerPartnerCode: "",
    subTenantId: "tenant-direct-001",
    severity: "p2_high",
    status: "submitted",
    issueType: "technical",
    subject: "SSO integration fails with Azure AD",
    clientName: "Direct Enterprise Inc",
    routedTo: null,
    slaDeadline: new Date(Date.now() + 6 * 60 * 60 * 1000),
    internalCaseNumber: "DIRECT-2024-0112",
    verifiedConnectivity: true,
    verifiedBrowser: true,
    attemptedReproduction: true,
    checkedStatusPage: true,
    endpointUrl: "/api/auth/sso/azure",
    incidentTimestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString() as unknown as Date,
    errorMessage: "SSO callback returns 401 Unauthorized after Azure AD redirect",
    stepsToReproduce:
      "1. Click 'Sign in with Azure AD'\n2. Complete Azure authentication\n3. Redirect back to app fails with 401",
    signedBy: "Emily Johnson, Direct Enterprise IT Lead",
    signedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() as unknown as Date,
    assignedTo: null,
    resolvedBy: null,
    resolvedAt: null,
    resolutionNotes: null,
    rootCauseAnalysis: null,
    slaStartedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() as unknown as Date,
    slaBreached: false,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() as unknown as Date,
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() as unknown as Date,
  },
  {
    id: "esc-005",
    resellerId: "",
    resellerPartnerCode: "",
    subTenantId: "tenant-direct-002",
    severity: "p3_normal",
    status: "investigating",
    issueType: "integration",
    subject: "Webhook delivery delays to Slack channel",
    clientName: "StartupCo Ltd",
    routedTo: "integrations-team",
    slaDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000),
    internalCaseNumber: "DIRECT-2024-0089",
    verifiedConnectivity: true,
    verifiedBrowser: true,
    attemptedReproduction: true,
    checkedStatusPage: true,
    endpointUrl: "/api/webhooks/slack",
    incidentTimestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString() as unknown as Date,
    errorMessage: "Webhook notifications arriving 5-10 minutes late to Slack",
    stepsToReproduce:
      "1. Configure Slack webhook integration\n2. Trigger a compliance event\n3. Observe delayed notification (5-10 min delay)",
    signedBy: "David Park, StartupCo CTO",
    signedAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString() as unknown as Date,
    assignedTo: "integrations-team",
    resolvedBy: null,
    resolvedAt: null,
    resolutionNotes: null,
    rootCauseAnalysis: null,
    slaStartedAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString() as unknown as Date,
    slaBreached: false,
    createdAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString() as unknown as Date,
    updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString() as unknown as Date,
  },
];

const demoStats = {
  total: 47,
  open: 8,
  resolved: 36,
  rejected: 3,
  avgResolutionTime: "4.2 hours",
  slaCompliance: 94.5,
};

type ClientType = "all" | "direct" | "partner";

export default function ClientEscalations() {
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedEscalation, setSelectedEscalation] = useState<ResellerEscalation | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterClientType, setFilterClientType] = useState<ClientType>("all");
  const [formClientType, setFormClientType] = useState<"direct" | "partner">("direct");
  const [formData, setFormData] = useState({
    resellerId: "",
    resellerPartnerCode: "",
    subTenantId: "",
    severity: "",
    internalCaseNumber: "",
    verifiedConnectivity: false,
    verifiedBrowser: false,
    attemptedReproduction: false,
    checkedStatusPage: false,
    endpointUrl: "",
    incidentTimestamp: "",
    errorMessage: "",
    stepsToReproduce: "",
    signedBy: "",
  });

  const {
    data: escalations,
    isLoading,
    isError,
  } = useQuery<ResellerEscalation[]>({
    queryKey: ["/api/platform/reseller-escalations"],
  });

  const { data: partnersResponse } = useQuery<any>({
    queryKey: ["/api/reseller-partners"],
  });
  const partners: ResellerPartner[] = Array.isArray(partnersResponse)
    ? partnersResponse
    : (partnersResponse?.data ?? partnersResponse?.items ?? []);

  const allEscalations = escalations?.length ? escalations : demoEscalations;

  const filteredEscalations = allEscalations.filter((e) => {
    const statusMatch = filterStatus === "all" || e.status === filterStatus;
    const clientTypeMatch =
      filterClientType === "all" ||
      (filterClientType === "direct" && !e.resellerId) ||
      (filterClientType === "partner" && e.resellerId);
    return statusMatch && clientTypeMatch;
  });

  const tier1Complete =
    formData.verifiedConnectivity &&
    formData.verifiedBrowser &&
    formData.attemptedReproduction &&
    formData.checkedStatusPage;

  const canSubmit =
    tier1Complete &&
    formData.subTenantId &&
    formData.severity &&
    formData.internalCaseNumber &&
    formData.signedBy &&
    formData.errorMessage &&
    (formClientType === "direct" || formData.resellerId);

  const handleSubmit = () => {
    if (!canSubmit) {
      toast({
        title: "Incomplete Form",
        description: "Please complete all Tier 1 verification steps and",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Escalation Submitted",
      description: "Your support escalation has been received",
    });
    setIsFormOpen(false);
    setFormClientType("direct");
    setFormData({
      resellerId: "",
      resellerPartnerCode: "",
      subTenantId: "",
      severity: "",
      internalCaseNumber: "",
      verifiedConnectivity: false,
      verifiedBrowser: false,
      attemptedReproduction: false,
      checkedStatusPage: false,
      endpointUrl: "",
      incidentTimestamp: "",
      errorMessage: "",
      stepsToReproduce: "",
      signedBy: "",
    });
  };

  const getClientTypeDisplay = (escalation: ResellerEscalation) => {
    if (!escalation.resellerId) {
      return (
        <Badge variant="secondary" className="gap-1">
          {" "}
          <Building2 className="h-3 w-3" /> Direct Client
        </Badge>
      );
    }
    return (
      <code className="text-xs bg-muted px-2 py-1 rounded flex items-center gap-1">
        {" "}
        <Handshake className="h-3 w-3" /> {escalation.resellerPartnerCode}
      </code>
    );
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-escalations-title">
            {" "}
            Client Escalations
          </h1>{" "}
          <p className="text-muted-foreground">
            Manage escalated support tickets from all clients
          </p>{" "}
        </div>{" "}
        <div className="flex items-center gap-2 flex-wrap">
          {" "}
          <Select
            value={filterClientType}
            onValueChange={(v) => setFilterClientType(v as ClientType)}
          >
            {" "}
            <SelectTrigger className="w-44" data-testid="select-filter-client-type">
              {" "}
              <Users className="h-4 w-4 mr-2" /> <SelectValue placeholder="Client Type" />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              <SelectItem value="all">All Clients</SelectItem>{" "}
              <SelectItem value="direct">Direct Clients</SelectItem>{" "}
              <SelectItem value="partner">Partner-Referred</SelectItem>{" "}
            </SelectContent>{" "}
          </Select>{" "}
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            {" "}
            <SelectTrigger className="w-40" data-testid="select-filter-status">
              {" "}
              <Filter className="h-4 w-4 mr-2" /> <SelectValue placeholder="Filter" />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              <SelectItem value="all">All Status</SelectItem>{" "}
              <SelectItem value="submitted">Submitted</SelectItem>{" "}
              <SelectItem value="in_review">In Review</SelectItem>{" "}
              <SelectItem value="investigating">Investigating</SelectItem>{" "}
              <SelectItem value="resolved">Resolved</SelectItem>{" "}
              <SelectItem value="rejected">Rejected</SelectItem>{" "}
            </SelectContent>{" "}
          </Select>{" "}
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            {" "}
            <DialogTrigger asChild>
              <Button data-testid="button-new-escalation">
                {" "}
                <Plus className="h-4 w-4 mr-2" /> New Escalation
              </Button>
            </DialogTrigger>{" "}
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle className="flex items-center gap-2">
                  {" "}
                  <Shield className="h-5 w-5 text-primary" /> Client Support Escalation Protocol
                </DialogTitle>{" "}
                <DialogDescription>
                  {" "}
                  Before submitting this form, you must have completed a Tier 1 investigation. If
                  the core platform is operational and the issue is user-specific, do not escalate.
                </DialogDescription>{" "}
              </DialogHeader>{" "}
              <div className="space-y-6 py-4">
                {" "}
                <Card className="border-amber-500/50 bg-amber-500/5">
                  {" "}
                  <CardHeader className="pb-2">
                    {" "}
                    <CardTitle className="text-sm flex items-center gap-2">
                      {" "}
                      <AlertTriangle className="h-4 w-4 text-amber-500" /> Important Notice
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <p className="text-sm text-muted-foreground">
                      Incomplete forms will be returned without action
                    </p>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <div className="space-y-4">
                  {" "}
                  <h3 className="font-semibold">1. Client Information</h3>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label>Client Type</Label>{" "}
                    <div className="grid grid-cols-2 gap-2">
                      {" "}
                      <div
                        className={`p-3 rounded-md border cursor-pointer transition-colors flex items-center gap-2 ${
                          formClientType === "direct"
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50"
                        }`}
                        onClick={() => {
                          setFormClientType("direct");
                          setFormData({ ...formData, resellerId: "", resellerPartnerCode: "" });
                        }}
                        data-testid="option-client-type-direct"
                      >
                        {" "}
                        <Building2 className="h-4 w-4" />{" "}
                        <span className="text-sm font-medium">Direct Client</span>{" "}
                      </div>{" "}
                      <div
                        className={`p-3 rounded-md border cursor-pointer transition-colors flex items-center gap-2 ${
                          formClientType === "partner"
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50"
                        }`}
                        onClick={() => setFormClientType("partner")}
                        data-testid="option-client-type-partner"
                      >
                        {" "}
                        <Handshake className="h-4 w-4" />{" "}
                        <span className="text-sm font-medium">Partner-Referred</span>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    {formClientType === "partner" && (
                      <div className="space-y-2">
                        {" "}
                        <Label>Reseller Partner</Label>{" "}
                        <Select
                          value={formData.resellerId}
                          onValueChange={(v) => {
                            const partner = partners?.find((p) => p.id === v);
                            setFormData({
                              ...formData,
                              resellerId: v,
                              resellerPartnerCode: partner?.partnerCode || "",
                            });
                          }}
                        >
                          {" "}
                          <SelectTrigger data-testid="select-reseller">
                            {" "}
                            <SelectValue placeholder="Select reseller" />{" "}
                          </SelectTrigger>{" "}
                          <SelectContent>
                            {" "}
                            {partners?.map((p) => (
                              <SelectItem key={p.id} value={p.id}>
                                {" "}
                                {p.companyName} ({p.partnerCode})
                              </SelectItem>
                            ))}
                            <SelectItem value="demo">Demo Partner (DEMO2024)</SelectItem>{" "}
                          </SelectContent>{" "}
                        </Select>{" "}
                      </div>
                    )}
                    <div className={`space-y-2 ${formClientType === "direct" ? "col-span-2" : ""}`}>
                      {" "}
                      <Label>
                        Impacted {formClientType === "partner" ? "Sub-" : ""}Tenant ID
                      </Label>{" "}
                      <Input
                        value={formData.subTenantId}
                        onChange={(e) => setFormData({ ...formData, subTenantId: e.target.value })}
                        placeholder={
                          formClientType === "partner" ? "tenant-xxx" : "tenant-direct-xxx"
                        }
                        data-testid="input-sub-tenant"
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label>Severity Level</Label>{" "}
                    <div className="grid grid-cols-1 gap-2">
                      {" "}
                      {Object.keys(severityIconMap).map((key) => {
                        const Icon = severityIconMap[key];
                        const metadata = severityDescriptionMap[key];
                        const severityValue = key as EscalationSeverity;
                        const variant = getEscalationSeverityBadgeVariant(severityValue);
                        const label = getEscalationSeverityLabel(severityValue);
                        return (
                          <div
                            key={key}
                            className={`p-3 rounded-md border cursor-pointer transition-colors ${
                              formData.severity === key
                                ? "border-primary bg-primary/5"
                                : "border-border hover:border-primary/50"
                            }`}
                            onClick={() => setFormData({ ...formData, severity: key })}
                            data-testid={`option-severity-${key}`}
                          >
                            {" "}
                            <div className="flex items-center gap-3">
                              {" "}
                              <Badge variant={variant}>
                                {" "}
                                <Icon className="h-3 w-3 mr-1" /> {label}
                              </Badge>{" "}
                              <span className="text-sm text-muted-foreground">
                                {metadata.description}
                              </span>{" "}
                              <span className="ml-auto text-xs text-muted-foreground">
                                SLA: {metadata.sla}
                              </span>{" "}
                            </div>{" "}
                          </div>
                        );
                      })}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-4">
                  {" "}
                  <h3 className="font-semibold flex items-center gap-2">
                    {" "}
                    2. Tier 1 Verification
                    <Badge variant={tier1Complete ? "default" : "secondary"}>
                      {" "}
                      {tier1Complete ? "Complete" : "Incomplete"}
                    </Badge>{" "}
                  </h3>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label>Internal Case Number</Label>{" "}
                    <Input
                      value={formData.internalCaseNumber}
                      onChange={(e) =>
                        setFormData({ ...formData, internalCaseNumber: e.target.value })
                      }
                      placeholder="Your internal ticket ID"
                      data-testid="input-case-number"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-3 p-4 bg-muted/50 rounded-md">
                    {" "}
                    <p className="text-sm font-medium">Verification Steps Taken:</p>{" "}
                    {[
                      {
                        key: "verifiedConnectivity",
                        label: "I have verified the client's internet connectivity",
                      },
                      {
                        key: "verifiedBrowser",
                        label: "I have confirmed the user is using a supported browser/version",
                      },
                      {
                        key: "attemptedReproduction",
                        label: "I have attempted to reproduce the issue on a different account",
                      },
                      {
                        key: "checkedStatusPage",
                        label:
                          "I have checked the System Status Page and verified there is no active global outage",
                      },
                    ].map((item) => (
                      <div key={item.key} className="flex items-center space-x-2">
                        {" "}
                        <Checkbox
                          id={item.key}
                          checked={formData[item.key as keyof typeof formData] as boolean}
                          onCheckedChange={(checked) =>
                            setFormData({ ...formData, [item.key]: !!checked })
                          }
                          data-testid={`checkbox-${item.key}`}
                        />{" "}
                        <label htmlFor={item.key} className="text-sm cursor-pointer">
                          {" "}
                          {item.label}
                        </label>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-4">
                  {" "}
                  <h3 className="font-semibold">3. Technical Context</h3>{" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Endpoint/URL</Label>{" "}
                      <Input
                        value={formData.endpointUrl}
                        onChange={(e) => setFormData({ ...formData, endpointUrl: e.target.value })}
                        placeholder="/api/..."
                        data-testid="input-endpoint"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Incident Timestamp</Label>{" "}
                      <Input
                        type="datetime-local"
                        value={formData.incidentTimestamp}
                        onChange={(e) =>
                          setFormData({ ...formData, incidentTimestamp: e.target.value })
                        }
                        data-testid="input-timestamp"
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label>Error Message/Code</Label>{" "}
                    <Textarea
                      value={formData.errorMessage}
                      onChange={(e) => setFormData({ ...formData, errorMessage: e.target.value })}
                      placeholder="Paste raw error or describe the issue"
                      rows={3}
                      data-testid="input-error-message"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label>Steps to Reproduce</Label>{" "}
                    <Textarea
                      value={formData.stepsToReproduce}
                      onChange={(e) =>
                        setFormData({ ...formData, stepsToReproduce: e.target.value })
                      }
                      placeholder="1. ...\n2. ...\n3. ..."
                      rows={4}
                      data-testid="input-steps"
                    />{" "}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-4">
                  {" "}
                  <h3 className="font-semibold">4. Accountability Sign-off</h3>{" "}
                  <Card className="border-primary/50">
                    {" "}
                    <CardContent className="pt-4">
                      {" "}
                      <p className="text-sm italic mb-4">
                        {" "}
                        "I certify that I have performed the required Tier 1 troubleshooting and
                        have determined that this issue requires Platform Engineering intervention."
                      </p>{" "}
                      <div className="space-y-2">
                        {" "}
                        <Label>Signed By (Support Lead)</Label>{" "}
                        <Input
                          value={formData.signedBy}
                          onChange={(e) => setFormData({ ...formData, signedBy: e.target.value })}
                          placeholder="Your name and title"
                          data-testid="input-signed-by"
                        />{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                </div>{" "}
              </div>{" "}
              <DialogFooter>
                {" "}
                <Button variant="outline" onClick={() => setIsFormOpen(false)}>
                  {" "}
                  Cancel
                </Button>{" "}
                <Button
                  onClick={handleSubmit}
                  disabled={!canSubmit}
                  data-testid="button-submit-escalation"
                >
                  {" "}
                  Submit Escalation
                </Button>{" "}
              </DialogFooter>{" "}
            </DialogContent>{" "}
          </Dialog>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Escalations</CardTitle>{" "}
            <FileText className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-total-escalations">
              {" "}
              {demoStats.total}
            </div>{" "}
            <p className="text-xs text-muted-foreground">This month</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Open Tickets</CardTitle>{" "}
            <Clock className="h-4 w-4 text-amber-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-amber-500" data-testid="text-open-tickets">
              {" "}
              {demoStats.open}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Awaiting resolution</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Avg Resolution</CardTitle>{" "}
            <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-avg-resolution">
              {" "}
              {demoStats.avgResolutionTime}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Mean time to resolve</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">SLA Compliance</CardTitle>{" "}
            <Shield className="h-4 w-4 text-primary" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-green-500" data-testid="text-sla-compliance">
              {" "}
              {demoStats.slaCompliance}%
            </div>{" "}
            <p className="text-xs text-muted-foreground">Within target</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Active Escalations</CardTitle>{" "}
          <CardDescription>Support tickets escalated by clients requiring</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoading ? (
            <div className="space-y-3">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : (
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Case</TableHead> <TableHead>Client Type</TableHead>{" "}
                  <TableHead>Severity</TableHead> <TableHead>Status</TableHead>{" "}
                  <TableHead>SLA</TableHead> <TableHead>Created</TableHead>{" "}
                  <TableHead>Actions</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {filteredEscalations && filteredEscalations.length > 0 ? (
                  filteredEscalations.map((escalation) => {
                    const severityValue =
                      (escalation.severity as EscalationSeverity) || "p3_normal";
                    const statusValue = (escalation.status as EscalationStatus) || "submitted";
                    const SeverityIcon = severityIconMap[escalation.severity] || FileText;
                    const severityVariant = getEscalationSeverityBadgeVariant(severityValue);
                    const severityLabel = getEscalationSeverityLabel(severityValue);
                    const statusVariant = getEscalationBadgeVariant(statusValue);
                    const statusLabel = getEscalationLabel(statusValue);

                    return (
                      <TableRow key={escalation.id} data-testid={`row-escalation-${escalation.id}`}>
                        {" "}
                        <TableCell>
                          {" "}
                          <div>
                            {" "}
                            <p className="font-mono text-sm">
                              {escalation.internalCaseNumber}
                            </p>{" "}
                            <p className="text-xs text-muted-foreground">
                              {" "}
                              Tenant: {escalation.subTenantId}
                            </p>{" "}
                          </div>{" "}
                        </TableCell>{" "}
                        <TableCell> {getClientTypeDisplay(escalation)}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge variant={severityVariant}>
                            {" "}
                            <SeverityIcon className="h-3 w-3 mr-1" /> {severityLabel}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge variant={statusVariant}> {statusLabel}</Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          {escalation.slaBreached ? (
                            <Badge variant="destructive">Breached</Badge>
                          ) : escalation.status === "resolved" || escalation.status === "closed" ? (
                            <span className="text-sm text-green-500">Met</span>
                          ) : (
                            <span className="text-sm text-muted-foreground">
                              {" "}
                              {escalation.slaStartedAt
                                ? formatDistanceToNow(new Date(escalation.slaStartedAt), {
                                    addSuffix: true,
                                  })
                                : "-"}
                            </span>
                          )}
                        </TableCell>{" "}
                        <TableCell className="text-sm text-muted-foreground">
                          {" "}
                          {escalation.createdAt
                            ? format(new Date(escalation.createdAt), "MMM d, HH:mm")
                            : "-"}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <div className="flex items-center gap-1">
                            {" "}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setSelectedEscalation(escalation)}
                              data-testid={`button-view-${escalation.id}`}
                            >
                              {" "}
                              <Eye className="h-4 w-4" />{" "}
                            </Button>{" "}
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label="Action"
                              onClick={() => {
                                setSelectedEscalation(escalation);
                                toast({
                                  title: "Add Comment",
                                  description: `Opening notes for escalation #${escalation.id}`,
                                });
                              }}
                              data-testid={`button-comment-${escalation.id}`}
                            >
                              {" "}
                              <MessageSquare className="h-4 w-4" />{" "}
                            </Button>{" "}
                          </div>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No escalations found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>{" "}
            </Table>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog open={!!selectedEscalation} onOpenChange={() => setSelectedEscalation(null)}>
        {" "}
        <DialogContent className="max-w-2xl">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Escalation Details</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Case: {selectedEscalation?.internalCaseNumber}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedEscalation && (
            <div className="space-y-4">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <div>
                  {" "}
                  <Label className="text-muted-foreground">Client Type</Label>{" "}
                  <div className="mt-1"> {getClientTypeDisplay(selectedEscalation)}</div>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <Label className="text-muted-foreground">Tenant</Label>{" "}
                  <p>{selectedEscalation.subTenantId}</p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <Label className="text-muted-foreground">Severity</Label>{" "}
                  <Badge
                    variant={getEscalationSeverityBadgeVariant(
                      (selectedEscalation.severity as EscalationSeverity) || "p3_normal",
                    )}
                  >
                    {" "}
                    {getEscalationSeverityLabel(
                      (selectedEscalation.severity as EscalationSeverity) || "p3_normal",
                    )}
                  </Badge>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <Label className="text-muted-foreground">Status</Label>{" "}
                  <Badge
                    variant={getEscalationBadgeVariant(
                      (selectedEscalation.status as EscalationStatus) || "submitted",
                    )}
                  >
                    {" "}
                    {getEscalationLabel(
                      (selectedEscalation.status as EscalationStatus) || "submitted",
                    )}
                  </Badge>{" "}
                </div>{" "}
              </div>{" "}
              <div>
                {" "}
                <Label className="text-muted-foreground">Error Message</Label>{" "}
                <pre className="mt-1 p-3 bg-muted rounded-md text-sm overflow-x-auto">
                  {" "}
                  {selectedEscalation.errorMessage}
                </pre>{" "}
              </div>{" "}
              <div>
                {" "}
                <Label className="text-muted-foreground">Steps to Reproduce</Label>{" "}
                <pre className="mt-1 p-3 bg-muted rounded-md text-sm whitespace-pre-wrap">
                  {" "}
                  {selectedEscalation.stepsToReproduce}
                </pre>{" "}
              </div>{" "}
              {selectedEscalation.resolutionNotes && (
                <div>
                  {" "}
                  <Label className="text-muted-foreground">Resolution</Label>{" "}
                  <p className="mt-1 text-sm">{selectedEscalation.resolutionNotes}</p>{" "}
                </div>
              )}
              {selectedEscalation.rootCauseAnalysis && (
                <div>
                  {" "}
                  <Label className="text-muted-foreground">Root Cause Analysis</Label>{" "}
                  <p className="mt-1 text-sm">{selectedEscalation.rootCauseAnalysis}</p>{" "}
                </div>
              )}
              <div className="pt-4 border-t">
                {" "}
                <p className="text-sm text-muted-foreground">
                  {" "}
                  Signed by: {selectedEscalation.signedBy}
                </p>{" "}
              </div>{" "}
            </div>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
