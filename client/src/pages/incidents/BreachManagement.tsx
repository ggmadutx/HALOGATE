import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { GlossaryTerm } from "@/components/ui/GlossaryTerm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  AlertTriangle,
  Plus,
  Shield,
  Clock,
  CheckCircle,
  AlertCircle,
  Timer,
  Globe,
  Users,
  FileWarning,
  Bell,
  Eye,
  Database,
  Calendar,
  TrendingUp,
  Activity,
  Search,
} from "lucide-react";
import {
  format,
  differenceInHours,
  differenceInDays,
  addHours,
  parseISO,
  isBefore,
  isAfter,
} from "date-fns";
import { z } from "zod";
import { GriotActionButton } from "@/components/griot/GriotActionButton";
import type {
  BreachIncident,
  InsertBreachIncident,
  BreachNotificationRequirement,
} from "@shared/schema";
import {
  type SeverityLevel,
  type IncidentStatus,
  getSeverityBadgeVariant,
  getIncidentBadgeVariant,
  getSeverityLabel,
  getIncidentLabel,
} from "@shared/status-enums";

const INCIDENT_TYPES = [
  { value: "unauthorized_access", label: "Unauthorized Access" },
  { value: "accidental_disclosure", label: "Accidental Disclosure" },
  { value: "ransomware", label: "Ransomware Attack" },
  { value: "lost_device", label: "Lost/Stolen Device" },
  { value: "phishing", label: "Phishing Attack" },
  { value: "malware", label: "Malware Infection" },
  { value: "insider_threat", label: "Insider Threat" },
  { value: "vendor_breach", label: "Third-Party/Vendor Breach" },
  { value: "misconfiguration", label: "Security Misconfiguration" },
  { value: "other", label: "Other" },
];

const RISK_LEVELS = [
  { value: "unlikely", label: "Unlikely", description: "Low risk to individuals" },
  { value: "possible", label: "Possible", description: "Some risk exists" },
  { value: "likely", label: "Likely", description: "Probable harm to individuals" },
  { value: "high", label: "High", description: "Significant harm expected" },
];

const DATA_CATEGORIES = [
  { value: "Personal Identifiers", help: "Names, SSNs, dates of birth, or government-issued IDs" },
  { value: "Contact Information", help: "Email addresses, phone numbers, or physical addresses" },
  { value: "Financial Data", help: "Bank accounts, investment records, or salary information" },
  { value: "Health Records", help: "Medical history, diagnoses, prescriptions, or insurance data" },
  { value: "Biometric Data", help: "Fingerprints, facial recognition, or voice prints" },
  { value: "Government IDs", help: "Passports, driver's licenses, or national ID numbers" },
  { value: "Login Credentials", help: "Usernames, passwords, security questions, or API keys" },
  { value: "Payment Cards", help: "Credit/debit card numbers, CVVs, or expiration dates" },
  { value: "Location Data", help: "GPS coordinates, check-in history, or travel patterns" },
  { value: "IP Addresses", help: "IP addresses, device fingerprints, or browser data" },
  { value: "Wallet Addresses", help: "Blockchain wallet addresses linked to user identities" },
  { value: "KYC Documents", help: "Identity verification docs, proof of address, or selfies" },
];

const DATA_SUBJECT_CATEGORIES = [
  { value: "Customers", help: "End users or clients of your products and services" },
  { value: "Employees", help: "Full-time or part-time staff members" },
  { value: "Contractors", help: "Freelancers, consultants, or temporary workers" },
  { value: "Partners", help: "Business partners, affiliates, or joint venture members" },
  { value: "Vendors", help: "Suppliers, service providers, or third-party processors" },
  { value: "Prospects", help: "Potential customers or leads in your sales pipeline" },
  { value: "Minors", help: "Individuals under 18 (triggers additional protections)" },
];

const JURISDICTIONS = [
  { value: "gdpr", label: "GDPR (EU)", help: "72-hour notification to supervisory authority" },
  { value: "uk_gdpr", label: "UK GDPR", help: "72-hour notification to ICO" },
  {
    value: "ccpa",
    label: "CCPA (California)",
    help: "Notification to affected California residents",
  },
  { value: "lgpd", label: "LGPD (Brazil)", help: "Notification to ANPD within reasonable time" },
  {
    value: "pipl",
    label: "PIPL (China)",
    help: "Immediate notification to CAC and affected individuals",
  },
  {
    value: "pdpa_singapore",
    label: "PDPA (Singapore)",
    help: "3-day notification to PDPC if significant harm",
  },
  {
    value: "appi",
    label: "APPI (Japan)",
    help: "Prompt notification to PPC and affected individuals",
  },
  {
    value: "pipeda",
    label: "PIPEDA (Canada)",
    help: "Report to OPC if real risk of significant harm",
  },
  { value: "ndpa", label: "NDPA (Nigeria)", help: "72-hour notification to NDPC" },
  { value: "ke-dpa", label: "KE-DPA (Kenya)", help: "72-hour notification to ODPC" },
  {
    value: "popia",
    label: "POPIA (South Africa)",
    help: "Notification to Information Regulator as soon as possible",
  },
  { value: "gh-dpa", label: "GH-DPA (Ghana)", help: "Notification to Data Protection Commission" },
];

const incidentFormSchema = z.object({
  incidentTitle: z.string().min(1, "Title is required"),
  incidentDescription: z.string().optional(),
  discoveryDate: z.string().min(1, "Discovery date is required"),
  occurrenceDate: z.string().optional(),
  incidentType: z.string().optional(),
  severity: z.string().default("medium"),
  dataCategories: z.array(z.string()).default([]),
  dataSubjectsAffected: z.coerce.number().optional(),
  dataSubjectCategories: z.array(z.string()).default([]),
  jurisdictionsAffected: z.array(z.string()).default([]),
  containmentActions: z.string().optional(),
  remediationActions: z.string().optional(),
  preventionMeasures: z.string().optional(),
  riskToRights: z.string().optional(),
  riskAssessmentNotes: z.string().optional(),
  authorityNotificationRequired: z.boolean().default(false),
  authorityNotifiedAt: z.string().optional(),
  authorityReference: z.string().optional(),
  individualNotificationRequired: z.boolean().default(false),
  individualsNotifiedAt: z.string().optional(),
  notificationMethod: z.string().optional(),
  status: z.string().default("open"),
});

type IncidentFormValues = z.infer<typeof incidentFormSchema>;

type DeadlineStatus = "on_track" | "at_risk" | "breached" | "notified";

interface DeadlineInfo {
  jurisdiction: string;
  regulation: string;
  authorityHours: number | null;
  individualHours: number | null;
  authorityDeadline: Date | null;
  individualDeadline: Date | null;
  authorityStatus: DeadlineStatus;
  individualStatus: DeadlineStatus;
  hoursRemaining: number;
}

function calculateDeadlineInfo(
  incident: BreachIncident,
  requirement: BreachNotificationRequirement,
): DeadlineInfo {
  const discoveryDate = incident.discoveryDate ? new Date(incident.discoveryDate) : new Date();
  const authorityHours = requirement.authorityNotificationHours;
  const individualHours = requirement.individualNotificationHours;

  const authorityDeadline = authorityHours ? addHours(discoveryDate, authorityHours) : null;
  const individualDeadline = individualHours ? addHours(discoveryDate, individualHours) : null;

  const now = new Date();

  let authorityStatus: DeadlineStatus = "on_track";
  if (incident.authorityNotifiedAt) {
    authorityStatus = "notified";
  } else if (authorityDeadline) {
    const hoursToDeadline = differenceInHours(authorityDeadline, now);
    if (hoursToDeadline < 0) {
      authorityStatus = "breached";
    } else if (hoursToDeadline < 12) {
      authorityStatus = "at_risk";
    }
  }

  let individualStatus: DeadlineStatus = "on_track";
  if (incident.individualsNotifiedAt) {
    individualStatus = "notified";
  } else if (individualDeadline) {
    const hoursToDeadline = differenceInHours(individualDeadline, now);
    if (hoursToDeadline < 0) {
      individualStatus = "breached";
    } else if (hoursToDeadline < 24) {
      individualStatus = "at_risk";
    }
  }

  const hoursRemaining = authorityDeadline ? differenceInHours(authorityDeadline, now) : 0;

  return {
    jurisdiction: requirement.jurisdiction,
    regulation: requirement.regulation,
    authorityHours,
    individualHours,
    authorityDeadline,
    individualDeadline,
    authorityStatus,
    individualStatus,
    hoursRemaining,
  };
}

function DeadlineCountdown({
  deadline,
  isNotified,
}: {
  deadline: Date | null;
  isNotified: boolean;
}) {
  if (!deadline) return <span className="text-muted-foreground text-sm">N/A</span>;
  if (isNotified)
    return (
      <span className="text-green-600 dark:text-green-400 text-sm flex items-center gap-1">
        <CheckCircle className="h-3.5 w-3.5" /> Notified
      </span>
    );

  const now = new Date();
  const hoursRemaining = differenceInHours(deadline, now);
  const daysRemaining = Math.floor(hoursRemaining / 24);
  const hours = hoursRemaining % 24;

  const getColorClass = () => {
    if (hoursRemaining < 0) return "text-red-600 dark:text-red-400";
    if (hoursRemaining < 12) return "text-red-500 dark:text-red-400";
    if (hoursRemaining < 48) return "text-amber-500 dark:text-amber-400";
    return "text-green-600 dark:text-green-400";
  };

  const formatTime = () => {
    if (hoursRemaining < 0) {
      const overdue = Math.abs(hoursRemaining);
      const days = Math.floor(overdue / 24);
      return days > 0 ? `${days}d ${overdue % 24}h overdue` : `${overdue}h overdue`;
    }
    if (daysRemaining > 0) {
      return `${daysRemaining}d ${hours}h remaining`;
    }
    return `${hoursRemaining}h remaining`;
  };

  return (
    <div className={`flex items-center gap-1.5 ${getColorClass()}`}>
      {" "}
      <Timer className="h-3.5 w-3.5" />{" "}
      <span className="text-sm font-medium">{formatTime()}</span>{" "}
    </div>
  );
}

function StatusBadgeComponent({ status }: { status: DeadlineStatus }) {
  const config: Record<DeadlineStatus, { label: string; className: string }> = {
    on_track: {
      label: "On Track",
      className: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    },
    at_risk: {
      label: "At Risk",
      className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    },
    breached: {
      label: "Breached",
      className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    },
    notified: {
      label: "Notified",
      className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    },
  };

  const { label, className } = config[status];
  return (
    <Badge variant="outline" className={className}>
      {label}
    </Badge>
  );
}

function SeverityBadge({ severity }: { severity: string }) {
  const variant = getSeverityBadgeVariant((severity as SeverityLevel) || "medium");
  const label = getSeverityLabel((severity as SeverityLevel) || "medium");
  return (
    <Badge variant={variant} data-testid={`badge-severity-${severity}`}>
      {" "}
      {label}
    </Badge>
  );
}

function IncidentStatusBadge({ status }: { status: string }) {
  const variant = getIncidentBadgeVariant((status as IncidentStatus) || "new");
  const label = getIncidentLabel((status as IncidentStatus) || "new");
  return (
    <Badge variant={variant} data-testid={`badge-status-${status}`}>
      {" "}
      {label}
    </Badge>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
  testId,
  variant = "default",
}: {
  title: string;
  value: string | number;
  icon: typeof Clock;
  description?: string;
  testId?: string;
  variant?: "default" | "warning" | "danger" | "success";
}) {
  const variantClasses = {
    default: "text-muted-foreground",
    warning: "text-amber-500",
    danger: "text-red-500",
    success: "text-green-500",
  };

  return (
    <Card data-testid={testId}>
      {" "}
      <CardContent className="pt-6">
        {" "}
        <div className="flex items-center justify-between gap-4">
          {" "}
          <div>
            {" "}
            <p className="text-sm text-muted-foreground">{title}</p>{" "}
            <p className="text-2xl font-semibold mt-1">{value}</p>{" "}
            {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
          </div>{" "}
          <div
            className={`h-10 w-10 rounded-md bg-muted/50 flex items-center justify-center ${variantClasses[variant]}`}
          >
            {" "}
            <Icon className="h-5 w-5" />{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function generateIncidentNumber(): string {
  const prefix = "BRE";
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

export default function BreachManagement({ showHeader = true }: { showHeader?: boolean }) {
  const [activeTab, setActiveTab] = useState("incidents");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<BreachIncident | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { toast } = useToast();

  const {
    data: incidents,
    isLoading: incidentsLoading,
    isError: incidentsError,
  } = useQuery<BreachIncident[]>({
    queryKey: ["/api/enterprise/breach-incidents"],
  });

  const {
    data: requirements,
    isLoading: requirementsLoading,
    isError: requirementsError,
  } = useQuery<BreachNotificationRequirement[]>({
    queryKey: ["/api/enterprise/breach-notification-requirements"],
  });

  const form = useForm<IncidentFormValues>({
    resolver: zodResolver(incidentFormSchema),
    defaultValues: {
      incidentTitle: "",
      incidentDescription: "",
      discoveryDate: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
      occurrenceDate: "",
      incidentType: "",
      severity: "medium",
      dataCategories: [],
      dataSubjectsAffected: undefined,
      dataSubjectCategories: [],
      jurisdictionsAffected: [],
      containmentActions: "",
      remediationActions: "",
      preventionMeasures: "",
      riskToRights: "",
      riskAssessmentNotes: "",
      authorityNotificationRequired: false,
      authorityNotifiedAt: "",
      authorityReference: "",
      individualNotificationRequired: false,
      individualsNotifiedAt: "",
      notificationMethod: "",
      status: "open",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: IncidentFormValues) => {
      const incidentNumber = generateIncidentNumber();
      return await apiRequest.post("/api/enterprise/breach-incidents", {
        ...data,
        incidentNumber,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enterprise/breach-incidents"] });
      setIsCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Incident Created",
        description: "The breach incident has been recorded",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error Creating Breach",
        description: error.message || "Failed to create breach incident. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<IncidentFormValues> }) => {
      return await apiRequest.patch(`/api/enterprise/breach-incidents/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enterprise/breach-incidents"] });
      setSelectedIncident(null);
      toast({
        title: "Incident Updated",
        description: "The breach incident updated.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error Updating Breach",
        description: error.message || "Failed to update breach incident. Please try again.",
        variant: "destructive",
      });
    },
  });

  const seedMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest.post("/api/enterprise/breach-notification-requirements/seed", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/enterprise/breach-notification-requirements"],
      });
      toast({
        title: "Requirements Seeded",
        description: "Default breach notification requirements have been loaded",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error Seeding Requirements",
        description: error.message || "Failed to seed notification requirements. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: IncidentFormValues) => {
    createMutation.mutate(data);
  };

  const filteredIncidents = useMemo(() => {
    if (!incidents) return [];
    return incidents.filter((incident) => {
      const matchesSearch =
        incident.incidentTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        incident.incidentNumber?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "all" || incident.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [incidents, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    if (!incidents) return { open: 0, critical: 0, atRisk: 0, resolved: 0 };
    return {
      open: incidents.filter((i) => i.status === "open" || i.status === "investigating").length,
      critical: incidents.filter((i) => i.severity === "critical").length,
      atRisk: incidents.filter((i) => {
        if (!i.discoveryDate || i.status === "resolved" || i.status === "closed") return false;
        const discovery = new Date(i.discoveryDate);
        const hoursElapsed = differenceInHours(new Date(), discovery);
        return hoursElapsed > 48 && !i.authorityNotifiedAt;
      }).length,
      resolved: incidents.filter((i) => i.status === "resolved" || i.status === "closed").length,
    };
  }, [incidents]);

  const getDeadlinesForIncident = (incident: BreachIncident): DeadlineInfo[] => {
    if (!requirements || !incident.jurisdictionsAffected) return [];
    const jurisdictions = incident.jurisdictionsAffected as string[];
    return jurisdictions
      .map((j) => {
        const req = requirements.find(
          (r) => (r.jurisdiction || "").toLowerCase() === j.toLowerCase(),
        );
        if (!req) return null;
        return calculateDeadlineInfo(incident, req);
      })
      .filter(Boolean) as DeadlineInfo[];
  };

  return (
    <div className="space-y-6">
      {" "}
      {showHeader && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {" "}
          <div>
            {" "}
            <h1 className="text-2xl font-semibold" data-testid="heading-breach-management">
              Breach Management
            </h1>{" "}
            <p className="text-muted-foreground mt-1">
              72-hour <GlossaryTerm termKey="gdpr">GDPR</GlossaryTerm> notification,{" "}
              <GlossaryTerm termKey="ndpa">NDPA</GlossaryTerm> breach reporting, and{" "}
              <GlossaryTerm termKey="dora">DORA</GlossaryTerm> ICT incident management
            </p>{" "}
          </div>{" "}
          <div className="flex gap-2 flex-wrap">
            <GriotActionButton
              actionId="breach.draft_notification"
              context={{
                module: "breach",
                payload: {
                  openIncidents: stats.open,
                  criticalIncidents: stats.critical,
                },
              }}
            />
            <Button
              variant="outline"
              onClick={() => seedMutation.mutate()}
              disabled={seedMutation.isPending}
              data-testid="button-seed-requirements"
            >
              {" "}
              <Database className="h-4 w-4 mr-2" />{" "}
              {seedMutation.isPending ? "Seeding..." : "Seed Requirements"}
            </Button>{" "}
            <Button
              onClick={() => setIsCreateDialogOpen(true)}
              data-testid="button-create-incident"
            >
              {" "}
              <Plus className="h-4 w-4 mr-2" /> New Incident
            </Button>{" "}
          </div>{" "}
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-4">
        {" "}
        <StatCard
          title="Active Incidents"
          value={stats.open}
          icon={AlertTriangle}
          testId="stat-active-incidents"
          variant={stats.open > 0 ? "warning" : "default"}
        />{" "}
        <StatCard
          title="Critical Severity"
          value={stats.critical}
          icon={FileWarning}
          testId="stat-critical-incidents"
          variant={stats.critical > 0 ? "danger" : "default"}
        />{" "}
        <StatCard
          title="At Risk Deadlines"
          value={stats.atRisk}
          icon={Timer}
          testId="stat-at-risk"
          variant={stats.atRisk > 0 ? "danger" : "default"}
        />{" "}
        <StatCard
          title="Resolved"
          value={stats.resolved}
          icon={CheckCircle}
          testId="stat-resolved"
          variant="success"
        />{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="incidents" data-testid="tab-incidents">
            {" "}
            <AlertTriangle className="h-4 w-4 mr-2" /> Incidents
          </TabsTrigger>{" "}
          <TabsTrigger value="timeline" data-testid="tab-timeline">
            {" "}
            <Clock className="h-4 w-4 mr-2" /> Notification Timeline
          </TabsTrigger>{" "}
          <TabsTrigger value="requirements" data-testid="tab-requirements">
            {" "}
            <Globe className="h-4 w-4 mr-2" /> Jurisdiction Requirements
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="incidents" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                {" "}
                <div>
                  {" "}
                  <CardTitle>Breach Incidents</CardTitle>{" "}
                  <CardDescription>All recorded breach incidents with status</CardDescription>{" "}
                </div>{" "}
                <div className="flex gap-2 flex-wrap">
                  {" "}
                  <div className="relative">
                    {" "}
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />{" "}
                    <Input
                      placeholder="Search incidents..."
                      className="pl-8 w-[200px]"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      data-testid="input-search-incidents"
                    />{" "}
                  </div>{" "}
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    {" "}
                    <SelectTrigger className="w-[150px]" data-testid="select-status-filter">
                      {" "}
                      <SelectValue placeholder="Status" />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="all">All Status</SelectItem>{" "}
                      <SelectItem value="open">Open</SelectItem>{" "}
                      <SelectItem value="investigating">Investigating</SelectItem>{" "}
                      <SelectItem value="contained">Contained</SelectItem>{" "}
                      <SelectItem value="resolved">Resolved</SelectItem>{" "}
                      <SelectItem value="closed">Closed</SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {incidentsLoading ? (
                <div className="space-y-4">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : filteredIncidents.length > 0 ? (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Incident</TableHead> <TableHead>Type</TableHead>{" "}
                      <TableHead>Severity</TableHead> <TableHead>Status</TableHead>{" "}
                      <TableHead>Affected</TableHead> <TableHead>Authority Deadline</TableHead>{" "}
                      <TableHead>Actions</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {filteredIncidents.map((incident) => {
                      const deadlines = getDeadlinesForIncident(incident);
                      const nearestDeadline =
                        deadlines.length > 0
                          ? deadlines.reduce((a, b) =>
                              a.hoursRemaining < b.hoursRemaining ? a : b,
                            )
                          : null;

                      return (
                        <TableRow key={incident.id} data-testid={`row-incident-${incident.id}`}>
                          {" "}
                          <TableCell>
                            {" "}
                            <div>
                              {" "}
                              <p className="font-medium">{incident.incidentTitle}</p>{" "}
                              <p className="text-xs text-muted-foreground">
                                {incident.incidentNumber}
                              </p>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <span className="text-sm">
                              {" "}
                              {INCIDENT_TYPES.find((t) => t.value === incident.incidentType)
                                ?.label ||
                                incident.incidentType ||
                                "-"}
                            </span>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <SeverityBadge severity={incident.severity || "medium"} />{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <IncidentStatusBadge status={incident.status || "open"} />{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <span className="text-sm">
                              {" "}
                              {incident.dataSubjectsAffected?.toLocaleString() || "-"}
                            </span>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            {nearestDeadline ? (
                              <DeadlineCountdown
                                deadline={nearestDeadline.authorityDeadline}
                                isNotified={!!incident.authorityNotifiedAt}
                              />
                            ) : (
                              <span className="text-muted-foreground text-sm">
                                No jurisdiction set
                              </span>
                            )}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedIncident(incident)}
                              data-testid={`button-view-${incident.id}`}
                            >
                              {" "}
                              <Eye className="h-4 w-4" />{" "}
                            </Button>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      );
                    })}
                  </TableBody>{" "}
                </Table>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  {" "}
                  <Shield className="h-12 w-12 mx-auto mb-3 opacity-50" />{" "}
                  <p className="font-medium">No breach incidents recorded</p>{" "}
                  <p className="text-sm mt-1">Create a new incident to begin tracking</p>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="timeline" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Notification Timeline Dashboard</CardTitle>{" "}
              <CardDescription>Visual timeline of notification deadlines</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {incidentsLoading ? (
                <div className="space-y-4">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-32 w-full" />
                  ))}
                </div>
              ) : (
                <div className="space-y-6">
                  {" "}
                  {filteredIncidents
                    .filter((i) => i.status !== "closed" && i.status !== "resolved")
                    .map((incident) => {
                      const deadlines = getDeadlinesForIncident(incident);
                      const discoveryDate = incident.discoveryDate
                        ? new Date(incident.discoveryDate)
                        : null;

                      return (
                        <Card key={incident.id} data-testid={`timeline-card-${incident.id}`}>
                          {" "}
                          <CardHeader className="pb-3">
                            {" "}
                            <div className="flex items-start justify-between gap-4 flex-wrap">
                              {" "}
                              <div>
                                {" "}
                                <CardTitle className="text-lg">
                                  {incident.incidentTitle}
                                </CardTitle>{" "}
                                <CardDescription className="flex items-center gap-2 mt-1 flex-wrap">
                                  {" "}
                                  <span>{incident.incidentNumber}</span>{" "}
                                  <SeverityBadge severity={incident.severity || "medium"} />{" "}
                                  <IncidentStatusBadge status={incident.status || "open"} />{" "}
                                </CardDescription>{" "}
                              </div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <GriotActionButton
                                  actionId="breach.draft_notification"
                                  context={{
                                    module: "breach",
                                    recordId: incident.id,
                                    recordType: "incident",
                                    payload: {
                                      incidentNumber: incident.incidentNumber,
                                      title: incident.incidentTitle,
                                      description: incident.incidentDescription,
                                      severity: incident.severity,
                                      discoveryDate: incident.discoveryDate,
                                      occurrenceDate: incident.occurrenceDate,
                                      incidentType: incident.incidentType,
                                      dataCategories: incident.dataCategories,
                                      dataSubjectsAffected: incident.dataSubjectsAffected,
                                      dataSubjectCategories: incident.dataSubjectCategories,
                                      jurisdictionsAffected: incident.jurisdictionsAffected,
                                      riskToRights: incident.riskToRights,
                                      containmentActions: incident.containmentActions,
                                      status: incident.status,
                                    },
                                  }}
                                  onAccept={async (result) => {
                                    const draft = [
                                      `# ${result.title}`,
                                      result.summary,
                                      ...(result.sections ?? []).map(
                                        (s) => `\n## ${s.heading}\n${s.body}`,
                                      ),
                                      ...(result.bullets?.length
                                        ? ["\n- " + result.bullets.join("\n- ")]
                                        : []),
                                    ]
                                      .filter(Boolean)
                                      .join("\n\n");
                                    const previous = incident.notificationMethod ?? "";
                                    const stamped = `${previous ? previous + "\n\n---\n\n" : ""}[Griot draft ${new Date().toISOString()}]\n${draft}`;
                                    await apiRequest.patch(
                                      `/api/enterprise/breach-incidents/${incident.id}`,
                                      {
                                        notificationMethod: stamped,
                                      },
                                    );
                                    queryClient.invalidateQueries({
                                      queryKey: ["/api/enterprise/breach-incidents"],
                                    });
                                  }}
                                />
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setSelectedIncident(incident)}
                                  data-testid={`button-view-incident-${incident.id}`}
                                >
                                  {" "}
                                  View Details
                                </Button>
                              </div>{" "}
                            </div>{" "}
                          </CardHeader>{" "}
                          <CardContent>
                            {" "}
                            <div className="mb-4">
                              {" "}
                              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                                {" "}
                                <Calendar className="h-4 w-4" />{" "}
                                <span>
                                  Discovery:{" "}
                                  {discoveryDate
                                    ? format(discoveryDate, "MMM d, yyyy h:mm a")
                                    : "N/A"}
                                </span>{" "}
                              </div>{" "}
                            </div>{" "}
                            {deadlines.length > 0 ? (
                              <div className="space-y-4">
                                {" "}
                                {deadlines.map((deadline, idx) => (
                                  <div key={idx} className="rounded-md border p-4">
                                    {" "}
                                    <div className="flex items-center justify-between gap-4 mb-3 flex-wrap">
                                      {" "}
                                      <div className="flex items-center gap-2">
                                        {" "}
                                        <Globe className="h-4 w-4 text-muted-foreground" />{" "}
                                        <span className="font-medium">{deadline.regulation}</span>{" "}
                                        <span className="text-sm text-muted-foreground">
                                          ({deadline.jurisdiction})
                                        </span>{" "}
                                      </div>{" "}
                                    </div>{" "}
                                    <div className="relative">
                                      {" "}
                                      <div className="absolute left-0 right-0 top-4 h-1 bg-muted rounded-full" />{" "}
                                      <div className="relative flex justify-between">
                                        {" "}
                                        <div className="flex flex-col items-center">
                                          {" "}
                                          <div className="h-9 w-9 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center z-10">
                                            {" "}
                                            <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />{" "}
                                          </div>{" "}
                                          <span className="text-xs text-muted-foreground mt-2">
                                            Discovery
                                          </span>{" "}
                                          <span className="text-xs font-medium">
                                            {" "}
                                            {discoveryDate ? format(discoveryDate, "MMM d") : "-"}
                                          </span>{" "}
                                        </div>{" "}
                                        <div className="flex flex-col items-center">
                                          {" "}
                                          <div
                                            className={`h-9 w-9 rounded-full flex items-center justify-center z-10 ${
                                              deadline.authorityStatus === "notified"
                                                ? "bg-green-100 dark:bg-green-900/30"
                                                : deadline.authorityStatus === "breached"
                                                  ? "bg-red-100 dark:bg-red-900/30"
                                                  : deadline.authorityStatus === "at_risk"
                                                    ? "bg-amber-100 dark:bg-amber-900/30"
                                                    : "bg-muted"
                                            }`}
                                          >
                                            {" "}
                                            <Bell
                                              className={`h-4 w-4 ${
                                                deadline.authorityStatus === "notified"
                                                  ? "text-green-600 dark:text-green-400"
                                                  : deadline.authorityStatus === "breached"
                                                    ? "text-red-600 dark:text-red-400"
                                                    : deadline.authorityStatus === "at_risk"
                                                      ? "text-amber-600 dark:text-amber-400"
                                                      : "text-muted-foreground"
                                              }`}
                                            />{" "}
                                          </div>{" "}
                                          <span className="text-xs text-muted-foreground mt-2">
                                            Authority ({deadline.authorityHours}h)
                                          </span>{" "}
                                          <DeadlineCountdown
                                            deadline={deadline.authorityDeadline}
                                            isNotified={deadline.authorityStatus === "notified"}
                                          />{" "}
                                        </div>{" "}
                                        <div className="flex flex-col items-center">
                                          {" "}
                                          <div
                                            className={`h-9 w-9 rounded-full flex items-center justify-center z-10 ${
                                              deadline.individualStatus === "notified"
                                                ? "bg-green-100 dark:bg-green-900/30"
                                                : deadline.individualStatus === "breached"
                                                  ? "bg-red-100 dark:bg-red-900/30"
                                                  : deadline.individualStatus === "at_risk"
                                                    ? "bg-amber-100 dark:bg-amber-900/30"
                                                    : "bg-muted"
                                            }`}
                                          >
                                            {" "}
                                            <Users
                                              className={`h-4 w-4 ${
                                                deadline.individualStatus === "notified"
                                                  ? "text-green-600 dark:text-green-400"
                                                  : deadline.individualStatus === "breached"
                                                    ? "text-red-600 dark:text-red-400"
                                                    : deadline.individualStatus === "at_risk"
                                                      ? "text-amber-600 dark:text-amber-400"
                                                      : "text-muted-foreground"
                                              }`}
                                            />{" "}
                                          </div>{" "}
                                          <span className="text-xs text-muted-foreground mt-2">
                                            Individuals
                                          </span>{" "}
                                          <DeadlineCountdown
                                            deadline={deadline.individualDeadline}
                                            isNotified={deadline.individualStatus === "notified"}
                                          />{" "}
                                        </div>{" "}
                                      </div>{" "}
                                    </div>{" "}
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-sm text-muted-foreground">
                                No jurisdictions configured for this incident
                              </p>
                            )}
                          </CardContent>{" "}
                        </Card>
                      );
                    })}
                  {filteredIncidents.filter((i) => i.status !== "closed" && i.status !== "resolved")
                    .length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                      {" "}
                      <CheckCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />{" "}
                      <p className="font-medium">No active incidents</p>{" "}
                      <p className="text-sm mt-1">
                        All incidents have been resolved or closed
                      </p>{" "}
                    </div>
                  )}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="requirements" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Jurisdiction Notification Requirements</CardTitle>{" "}
              <CardDescription>Breach notification timelines</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {requirementsLoading ? (
                <div className="space-y-4">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : requirements && requirements.length > 0 ? (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Regulation</TableHead> <TableHead>Jurisdiction</TableHead>{" "}
                      <TableHead>Authority Notification</TableHead>{" "}
                      <TableHead>Individual Notification</TableHead>{" "}
                      <TableHead>Authority</TableHead> <TableHead>Penalties</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {requirements.map((req) => (
                      <TableRow key={req.id} data-testid={`row-requirement-${req.id}`}>
                        {" "}
                        <TableCell className="font-medium">{req.regulation}</TableCell>{" "}
                        <TableCell>{req.jurisdiction}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          {req.authorityNotificationHours ? (
                            <Badge variant="outline" className="bg-blue-50 dark:bg-blue-900/20">
                              {" "}
                              {req.authorityNotificationHours}h
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          {req.individualNotificationHours ? (
                            <Badge variant="outline" className="bg-purple-50 dark:bg-purple-900/20">
                              {" "}
                              {req.individualNotificationHours}h
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">Without undue delay</span>
                          )}
                        </TableCell>{" "}
                        <TableCell className="max-w-[200px] truncate">
                          {" "}
                          {req.authorityName || "-"}
                        </TableCell>{" "}
                        <TableCell className="max-w-[200px] truncate text-sm text-muted-foreground">
                          {" "}
                          {req.penaltyForNonCompliance || "-"}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  {" "}
                  <Database className="h-12 w-12 mx-auto mb-3 opacity-50" />{" "}
                  <p className="font-medium">No requirements configured</p>{" "}
                  <p className="text-sm mt-1">
                    Click "Seed Requirements" to load default jurisdiction requirements
                  </p>{" "}
                  <Button
                    className="mt-4"
                    onClick={() => seedMutation.mutate()}
                    disabled={seedMutation.isPending}
                  >
                    {" "}
                    {seedMutation.isPending ? "Seeding..." : "Seed Requirements"}
                  </Button>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        {" "}
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Report New Breach Incident</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Document a data breach incident and initiate notification tracking
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...form}>
            {" "}
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {" "}
              <div className="grid gap-6 md:grid-cols-2">
                {" "}
                <FormField
                  control={form.control}
                  name="incidentTitle"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      {" "}
                      <FormLabel>Incident Title *</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          placeholder="Brief description of the incident"
                          {...field}
                          data-testid="input-incident-title"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="discoveryDate"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Discovery Date/Time *</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          type="datetime-local"
                          {...field}
                          data-testid="input-discovery-date"
                        />{" "}
                      </FormControl>{" "}
                      <FormDescription>When the breach was discovered</FormDescription>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="occurrenceDate"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Occurrence Date/Time</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          type="datetime-local"
                          {...field}
                          data-testid="input-occurrence-date"
                        />{" "}
                      </FormControl>{" "}
                      <FormDescription>When the breach occurred (if known)</FormDescription>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="incidentType"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Incident Type</FormLabel>{" "}
                      <Select onValueChange={field.onChange} value={field.value}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger data-testid="select-incident-type">
                            {" "}
                            <SelectValue placeholder="Select incident type" />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          {INCIDENT_TYPES.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="severity"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Severity</FormLabel>{" "}
                      <Select onValueChange={field.onChange} value={field.value}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger data-testid="select-severity">
                            {" "}
                            <SelectValue placeholder="Select severity" />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          <SelectItem value="low">Low</SelectItem>{" "}
                          <SelectItem value="medium">Medium</SelectItem>{" "}
                          <SelectItem value="high">High</SelectItem>{" "}
                          <SelectItem value="critical">Critical</SelectItem>{" "}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>{" "}
              <FormField
                control={form.control}
                name="incidentDescription"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Description</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Textarea
                        placeholder="Detailed description of the incident..."
                        rows={4}
                        {...field}
                        data-testid="textarea-description"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <Separator /> <h4 className="font-medium">Data Affected</h4>{" "}
              <div className="grid gap-6 md:grid-cols-2">
                {" "}
                <FormField
                  control={form.control}
                  name="dataSubjectsAffected"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Number of Data Subjects Affected</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          type="number"
                          placeholder="e.g., 1000"
                          {...field}
                          onChange={(e) =>
                            field.onChange(e.target.value ? parseInt(e.target.value) : undefined)
                          }
                          data-testid="input-subjects-affected"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="jurisdictionsAffected"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Jurisdictions Affected</FormLabel>{" "}
                      <p className="text-xs text-muted-foreground mb-1">
                        Select all jurisdictions where affected individuals are located.
                      </p>{" "}
                      <div className="flex flex-wrap gap-2 p-3 border rounded-md min-h-[42px]">
                        {" "}
                        {JURISDICTIONS.map((j) => (
                          <Badge
                            key={j.value}
                            variant={field.value?.includes(j.value) ? "default" : "outline"}
                            className="cursor-pointer"
                            title={j.help}
                            onClick={() => {
                              const current = field.value || [];
                              if (current.includes(j.value)) {
                                field.onChange(current.filter((v) => v !== j.value));
                              } else {
                                field.onChange([...current, j.value]);
                              }
                            }}
                            data-testid={`badge-jurisdiction-${j.value}`}
                          >
                            {" "}
                            {j.label}
                          </Badge>
                        ))}
                      </div>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="dataCategories"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      {" "}
                      <FormLabel>Data Categories Affected</FormLabel>{" "}
                      <p className="text-xs text-muted-foreground mb-1">
                        What types of data were exposed or compromised?
                      </p>{" "}
                      <div className="flex flex-wrap gap-2 p-3 border rounded-md min-h-[42px]">
                        {" "}
                        {DATA_CATEGORIES.map((cat) => (
                          <Badge
                            key={cat.value}
                            variant={field.value?.includes(cat.value) ? "default" : "outline"}
                            className="cursor-pointer"
                            title={cat.help}
                            onClick={() => {
                              const current = field.value || [];
                              if (current.includes(cat.value)) {
                                field.onChange(current.filter((v) => v !== cat.value));
                              } else {
                                field.onChange([...current, cat.value]);
                              }
                            }}
                            data-testid={`badge-category-${cat.value.replace(/\s+/g, "-").toLowerCase()}`}
                          >
                            {" "}
                            {cat.value}
                          </Badge>
                        ))}
                      </div>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="dataSubjectCategories"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      {" "}
                      <FormLabel>Data Subject Categories</FormLabel>{" "}
                      <p className="text-xs text-muted-foreground mb-1">
                        Who was affected by this incident?
                      </p>{" "}
                      <div className="flex flex-wrap gap-2 p-3 border rounded-md min-h-[42px]">
                        {" "}
                        {DATA_SUBJECT_CATEGORIES.map((cat) => (
                          <Badge
                            key={cat.value}
                            variant={field.value?.includes(cat.value) ? "default" : "outline"}
                            className="cursor-pointer"
                            title={cat.help}
                            onClick={() => {
                              const current = field.value || [];
                              if (current.includes(cat.value)) {
                                field.onChange(current.filter((v) => v !== cat.value));
                              } else {
                                field.onChange([...current, cat.value]);
                              }
                            }}
                            data-testid={`badge-subject-${cat.value.toLowerCase()}`}
                          >
                            {" "}
                            {cat.value}
                          </Badge>
                        ))}
                      </div>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>{" "}
              <Separator /> <h4 className="font-medium">Risk Assessment</h4>{" "}
              <div className="grid gap-6 md:grid-cols-2">
                {" "}
                <FormField
                  control={form.control}
                  name="riskToRights"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Risk to Rights and Freedoms</FormLabel>{" "}
                      <Select onValueChange={field.onChange} value={field.value}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger data-testid="select-risk-to-rights">
                            {" "}
                            <SelectValue placeholder="Select risk level" />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          {RISK_LEVELS.map((level) => (
                            <SelectItem key={level.value} value={level.value}>
                              {" "}
                              {level.label} - {level.description}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <FormDescription>
                        {" "}
                        High risk requires authority and individual notification
                      </FormDescription>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="riskAssessmentNotes"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Risk Assessment Notes</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Textarea
                          placeholder="Document the risk assessment rationale..."
                          rows={3}
                          {...field}
                          data-testid="textarea-risk-notes"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>{" "}
              <Separator /> <h4 className="font-medium">Notification Tracking</h4>{" "}
              <div className="grid gap-6 md:grid-cols-2">
                {" "}
                <div className="space-y-4">
                  {" "}
                  <FormField
                    control={form.control}
                    name="authorityNotificationRequired"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-4">
                        {" "}
                        <div className="space-y-0.5">
                          {" "}
                          <FormLabel className="text-base">
                            Authority Notification Required
                          </FormLabel>{" "}
                          <FormDescription> Notify supervisory authority</FormDescription>{" "}
                        </div>{" "}
                        <FormControl>
                          {" "}
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-authority-notification"
                          />{" "}
                        </FormControl>{" "}
                      </FormItem>
                    )}
                  />{" "}
                  {form.watch("authorityNotificationRequired") && (
                    <>
                      {" "}
                      <FormField
                        control={form.control}
                        name="authorityNotifiedAt"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Authority Notified At</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                type="datetime-local"
                                {...field}
                                data-testid="input-authority-notified"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={form.control}
                        name="authorityReference"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Authority Reference Number</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                placeholder="e.g., ICO-2024-12345"
                                {...field}
                                data-testid="input-authority-reference"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                    </>
                  )}
                </div>{" "}
                <div className="space-y-4">
                  {" "}
                  <FormField
                    control={form.control}
                    name="individualNotificationRequired"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border p-4">
                        {" "}
                        <div className="space-y-0.5">
                          {" "}
                          <FormLabel className="text-base">
                            Individual Notification Required
                          </FormLabel>{" "}
                          <FormDescription> Notify affected individuals</FormDescription>{" "}
                        </div>{" "}
                        <FormControl>
                          {" "}
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-individual-notification"
                          />{" "}
                        </FormControl>{" "}
                      </FormItem>
                    )}
                  />{" "}
                  {form.watch("individualNotificationRequired") && (
                    <>
                      {" "}
                      <FormField
                        control={form.control}
                        name="individualsNotifiedAt"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Individuals Notified At</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                type="datetime-local"
                                {...field}
                                data-testid="input-individuals-notified"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={form.control}
                        name="notificationMethod"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Notification Method</FormLabel>{" "}
                            <Select onValueChange={field.onChange} value={field.value}>
                              {" "}
                              <FormControl>
                                {" "}
                                <SelectTrigger data-testid="select-notification-method">
                                  {" "}
                                  <SelectValue placeholder="Select method" />{" "}
                                </SelectTrigger>{" "}
                              </FormControl>{" "}
                              <SelectContent>
                                {" "}
                                <SelectItem value="email">Email</SelectItem>{" "}
                                <SelectItem value="letter">Letter</SelectItem>{" "}
                                <SelectItem value="phone">Phone Call</SelectItem>{" "}
                                <SelectItem value="in_app">In-App Notification</SelectItem>{" "}
                                <SelectItem value="public_notice">Public Notice</SelectItem>{" "}
                              </SelectContent>{" "}
                            </Select>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                    </>
                  )}
                </div>{" "}
              </div>{" "}
              <Separator /> <h4 className="font-medium">Response Actions</h4>{" "}
              <div className="space-y-4">
                {" "}
                <FormField
                  control={form.control}
                  name="containmentActions"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Containment Actions</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Textarea
                          placeholder="Describe immediate actions taken to contain the"
                          rows={3}
                          {...field}
                          data-testid="textarea-containment"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="remediationActions"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Remediation Actions</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Textarea
                          placeholder="Describe remediation steps being taken..."
                          rows={3}
                          {...field}
                          data-testid="textarea-remediation"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="preventionMeasures"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Prevention Measures</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Textarea
                          placeholder="Describe measures to prevent future incidents..."
                          rows={3}
                          {...field}
                          data-testid="textarea-prevention"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>{" "}
              <DialogFooter>
                {" "}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateDialogOpen(false)}
                >
                  {" "}
                  Cancel
                </Button>{" "}
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  data-testid="button-submit-incident"
                >
                  {" "}
                  {createMutation.isPending ? "Creating..." : "Create Incident"}
                </Button>{" "}
              </DialogFooter>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={!!selectedIncident} onOpenChange={(open) => !open && setSelectedIncident(null)}>
        {" "}
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Incident Details</DialogTitle>{" "}
            <DialogDescription>{selectedIncident?.incidentNumber}</DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedIncident && (
            <div className="space-y-6">
              {" "}
              <div className="flex items-center gap-2 flex-wrap">
                {" "}
                <SeverityBadge severity={selectedIncident.severity || "medium"} />{" "}
                <IncidentStatusBadge status={selectedIncident.status || "open"} />{" "}
                {selectedIncident.incidentType && (
                  <Badge variant="outline">
                    {" "}
                    {INCIDENT_TYPES.find((t) => t.value === selectedIncident.incidentType)?.label ||
                      selectedIncident.incidentType}
                  </Badge>
                )}
              </div>{" "}
              <div>
                {" "}
                <h3 className="text-lg font-semibold">{selectedIncident.incidentTitle}</h3>{" "}
                <p className="text-muted-foreground mt-1">
                  {selectedIncident.incidentDescription || "No description provided"}
                </p>{" "}
              </div>{" "}
              <div className="grid gap-4 md:grid-cols-2">
                {" "}
                <div className="space-y-2">
                  {" "}
                  <Label className="text-muted-foreground">Discovery Date</Label>{" "}
                  <p className="font-medium">
                    {" "}
                    {selectedIncident.discoveryDate
                      ? format(new Date(selectedIncident.discoveryDate), "MMM d, yyyy h:mm a")
                      : "-"}
                  </p>{" "}
                </div>{" "}
                <div className="space-y-2">
                  {" "}
                  <Label className="text-muted-foreground">Data Subjects Affected</Label>{" "}
                  <p className="font-medium">
                    {selectedIncident.dataSubjectsAffected?.toLocaleString() || "-"}
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              {(selectedIncident.dataCategories as string[])?.length > 0 && (
                <div>
                  {" "}
                  <Label className="text-muted-foreground">Data Categories</Label>{" "}
                  <div className="flex flex-wrap gap-2 mt-2">
                    {" "}
                    {(selectedIncident.dataCategories as string[]).map((cat) => (
                      <Badge key={cat} variant="outline">
                        {cat}
                      </Badge>
                    ))}
                  </div>{" "}
                </div>
              )}
              {(selectedIncident.jurisdictionsAffected as string[])?.length > 0 && (
                <div>
                  {" "}
                  <Label className="text-muted-foreground">Affected Jurisdictions</Label>{" "}
                  <div className="space-y-3 mt-2">
                    {" "}
                    {getDeadlinesForIncident(selectedIncident).map((deadline, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 rounded-md border"
                      >
                        {" "}
                        <div>
                          {" "}
                          <p className="font-medium">{deadline.regulation}</p>{" "}
                          <p className="text-sm text-muted-foreground">
                            {deadline.jurisdiction}
                          </p>{" "}
                        </div>{" "}
                        <div className="text-right">
                          {" "}
                          <DeadlineCountdown
                            deadline={deadline.authorityDeadline}
                            isNotified={deadline.authorityStatus === "notified"}
                          />{" "}
                          <StatusBadgeComponent status={deadline.authorityStatus} />{" "}
                        </div>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </div>
              )}
              <Separator />{" "}
              <div className="flex flex-wrap gap-2">
                {" "}
                <Select
                  value={selectedIncident.status || "open"}
                  onValueChange={(value) => {
                    updateMutation.mutate({
                      id: selectedIncident.id,
                      data: { status: value },
                    });
                  }}
                >
                  {" "}
                  <SelectTrigger className="w-[180px]" data-testid="select-update-status">
                    {" "}
                    <SelectValue placeholder="Update status" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="open">Open</SelectItem>{" "}
                    <SelectItem value="investigating">Investigating</SelectItem>{" "}
                    <SelectItem value="contained">Contained</SelectItem>{" "}
                    <SelectItem value="resolved">Resolved</SelectItem>{" "}
                    <SelectItem value="closed">Closed</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
            </div>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}

export function BreachManagementContent() {
  return <BreachManagement showHeader={false} />;
}
