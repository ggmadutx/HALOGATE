import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format, formatDistanceToNow, differenceInHours, differenceInMinutes, addHours, isPast } from "date-fns";
import {
  Plus,
  AlertTriangle,
  Clock,
  CheckCircle,
  XCircle,
  Timer,
  Shield,
  Activity,
  FileText,
  Search,
  RefreshCw,
  ChevronRight,
  Eye,
  Edit,
  Upload,
  Send,
  AlertCircle,
  Loader2,
  Link2,
  Server,
  FileCode,
  Database,
  Bell,
  Globe,
  GitBranch,
  Users,
  UserCheck,
  MessageSquare,
  Calendar,
  Play,
  TestTube,
  Target,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

interface DashboardStats {
  totalIncidents: number;
  activeIncidents: number;
  byPhase: Record<string, number>;
  pendingNcaNotifications: number;
  slaBreaches: number;
}

interface Incident {
  id: string;
  incidentNumber: string;
  title: string;
  description: string;
  doraClassification: "major" | "significant" | "minor" | "near_miss";
  micaType: string;
  currentPhase: "detection" | "triage" | "containment" | "investigation" | "remediation" | "recovery" | "closed";
  priority: "critical" | "high" | "medium" | "low";
  detectedAt: string;
  ncaNotificationDue: string | null;
  ncaNotifiedAt: string | null;
  impactDescription: string;
  affectedSystems: string[];
  affectedChains: string[];
  affectedContracts: string[];
  transactionHashes: string[];
  dataBreachInvolved: boolean;
  clientAssetsAtRisk: boolean;
  isMockDrill: boolean;
  mockDrillId: number | null;
  createdAt: string;
  updatedAt: string;
}

interface TimelineEntry {
  id: string;
  incidentId: string;
  phase: string;
  action: string;
  description: string;
  performedBy: string;
  createdAt: string;
}

interface Evidence {
  id: string;
  incidentId: string;
  type: string;
  title: string;
  description: string;
  fileUrl?: string;
  createdAt: string;
}

interface NcaNotification {
  id: string;
  incidentId: string;
  ncaName: string;
  jurisdiction: string;
  status: "pending" | "sent" | "acknowledged" | "closed";
  sentAt?: string;
  acknowledgedAt?: string;
  submissionReference?: string;
}

interface SLADashboardItem {
  id: string;
  incidentNumber: string;
  title: string;
  slaStatus: "compliant" | "at_risk" | "breached";
  ncaDeadline: string;
  hoursRemaining: number;
  minutesRemaining: number;
}

interface SLADashboard {
  compliant: number;
  at_risk: number;
  breached: number;
  incidents: SLADashboardItem[];
}

interface IncidentTemplate {
  id: number;
  name: string;
  description: string;
  category: string;
  defaultFields: {
    micaType?: string;
    classification?: string;
    priority?: string;
    impactDescription?: string;
    affectedSystems?: string[];
  };
  isActive: boolean;
}

interface IncidentJurisdiction {
  id: number;
  incidentId: string;
  jurisdictionCode: string;
  jurisdictionName: string;
  ncaName: string;
  requiresNotification: boolean;
  notificationStatus?: string;
}

interface IncidentWorkflow {
  id: number;
  incidentId: string;
  workflowType: string;
  workflowName: string;
  status: "pending" | "in_progress" | "completed" | "failed";
  startedAt?: string;
  completedAt?: string;
}

interface IncidentExecutive {
  id: number;
  incidentId: string;
  executiveName: string;
  executiveRole: string;
  accountabilityType: string;
  assignedAt: string;
  acknowledgmentStatus?: string;
}

interface IncidentLiaison {
  id: number;
  incidentId: string;
  regulatorName: string;
  contactType: string;
  scheduledAt?: string;
  completedAt?: string;
  status: string;
  notes?: string;
}

interface MockDrill {
  id: number;
  name: string;
  scenarioType: string;
  status: "pending" | "in_progress" | "completed";
  startedAt: string;
  completedAt?: string;
  participantCount: number;
  findings?: string;
}

const CLASSIFICATION_COLORS: Record<string, { bg: string; text: string }> = {
  major: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
  significant: { bg: "bg-orange-500/10 dark:bg-orange-500/20", text: "text-orange-700 dark:text-orange-400" },
  minor: { bg: "bg-green-500/10 dark:bg-green-500/20", text: "text-green-700 dark:text-green-400" },
  near_miss: { bg: "bg-gray-500/10 dark:bg-gray-500/20", text: "text-gray-700 dark:text-gray-400" },
};

const PHASE_COLORS: Record<string, { bg: string; text: string }> = {
  detection: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
  triage: { bg: "bg-yellow-500/10 dark:bg-yellow-500/20", text: "text-yellow-700 dark:text-yellow-400" },
  containment: { bg: "bg-orange-500/10 dark:bg-orange-500/20", text: "text-orange-700 dark:text-orange-400" },
  investigation: { bg: "bg-purple-500/10 dark:bg-purple-500/20", text: "text-purple-700 dark:text-purple-400" },
  remediation: { bg: "bg-cyan-500/10 dark:bg-cyan-500/20", text: "text-cyan-700 dark:text-cyan-400" },
  recovery: { bg: "bg-green-500/10 dark:bg-green-500/20", text: "text-green-700 dark:text-green-400" },
  closed: { bg: "bg-gray-500/10 dark:bg-gray-500/20", text: "text-gray-700 dark:text-gray-400" },
};

const PRIORITY_COLORS: Record<string, { bg: string; text: string }> = {
  critical: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
  high: { bg: "bg-orange-500/10 dark:bg-orange-500/20", text: "text-orange-700 dark:text-orange-400" },
  medium: { bg: "bg-yellow-500/10 dark:bg-yellow-500/20", text: "text-yellow-700 dark:text-yellow-400" },
  low: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
};

const MICA_TYPES = [
  { value: "ict_incident", label: "ICT-Related Incident (DORA)" },
  { value: "operational_incident", label: "Operational Incident (DORA)" },
  { value: "security_incident", label: "Security Incident" },
  { value: "crypto_asset_incident", label: "Crypto-Asset Incident (MiCA)" },
  { value: "custody_incident", label: "Custody/Safeguarding Incident" },
  { value: "smart_contract_exploit", label: "Smart Contract Exploit" },
  { value: "market_manipulation", label: "Market Manipulation" },
  { value: "third_party_incident", label: "Third-Party/ICT Provider Incident" },
];

const PHASES = [
  { value: "detection", label: "Detection" },
  { value: "triage", label: "Triage" },
  { value: "containment", label: "Containment" },
  { value: "investigation", label: "Investigation" },
  { value: "remediation", label: "Remediation" },
  { value: "recovery", label: "Recovery" },
  { value: "closed", label: "Closed" },
];

const CLASSIFICATIONS = [
  { value: "major", label: "Major" },
  { value: "significant", label: "Significant" },
  { value: "minor", label: "Minor" },
  { value: "near_miss", label: "Near Miss" },
];

const PRIORITIES = [
  { value: "critical", label: "Critical" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

const SUPPORTED_CHAINS = [
  { value: "ethereum", label: "Ethereum" },
  { value: "polygon", label: "Polygon" },
  { value: "arbitrum", label: "Arbitrum" },
  { value: "optimism", label: "Optimism" },
  { value: "base", label: "Base" },
  { value: "avalanche", label: "Avalanche" },
  { value: "bnb_chain", label: "BNB Chain" },
  { value: "solana", label: "Solana" },
];

const incidentFormSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  micaType: z.string().min(1, "Please select a type"),
  classification: z.string().min(1, "Please select a classification"),
  priority: z.string().min(1, "Please select a priority"),
  impactDescription: z.string().min(1, "Impact description is required"),
  affectedSystems: z.string(),
  affectedChains: z.array(z.string()),
  affectedContracts: z.string(),
  transactionHashes: z.string(),
  isDataBreach: z.boolean(),
  clientAssetsAtRisk: z.boolean(),
});

type IncidentFormData = z.infer<typeof incidentFormSchema>;

const evidenceFormSchema = z.object({
  type: z.string().min(1, "Type is required"),
  title: z.string().min(2, "Title is required"),
  description: z.string().min(1, "Description is required"),
});

type EvidenceFormData = z.infer<typeof evidenceFormSchema>;

function ClassificationBadge({ classification }: { classification: string }) {
  const colors = CLASSIFICATION_COLORS[classification] || CLASSIFICATION_COLORS.minor;
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} capitalize border-0`} data-testid={`badge-classification-${classification}`}>
      {classification.replace("_", " ")}
    </Badge>
  );
}

function PhaseBadge({ phase }: { phase: string }) {
  const colors = PHASE_COLORS[phase] || PHASE_COLORS.detection;
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} capitalize border-0`} data-testid={`badge-phase-${phase}`}>
      {phase}
    </Badge>
  );
}

function PriorityBadge({ priority }: { priority: string }) {
  const colors = PRIORITY_COLORS[priority] || PRIORITY_COLORS.medium;
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} capitalize border-0`} data-testid={`badge-priority-${priority}`}>
      {priority}
    </Badge>
  );
}

function NcaDeadlineCountdown({ deadline }: { deadline: string }) {
  const [timeLeft, setTimeLeft] = useState("");
  const [isUrgent, setIsUrgent] = useState(false);
  const [isOverdue, setIsOverdue] = useState(false);

  useEffect(() => {
    const updateCountdown = () => {
      const deadlineDate = new Date(deadline);
      const now = new Date();
      
      if (isPast(deadlineDate)) {
        setIsOverdue(true);
        setTimeLeft("OVERDUE");
        return;
      }

      const hoursLeft = differenceInHours(deadlineDate, now);
      const minutesLeft = differenceInMinutes(deadlineDate, now) % 60;
      
      setIsUrgent(hoursLeft < 4);
      setTimeLeft(`${hoursLeft}h ${minutesLeft}m`);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 60000);
    return () => clearInterval(interval);
  }, [deadline]);

  if (isOverdue) {
    return (
      <div className="flex items-center gap-1 text-red-600 dark:text-red-400 font-medium" data-testid="countdown-overdue">
        <XCircle className="h-4 w-4" />
        <span>OVERDUE</span>
      </div>
    );
  }

  if (isUrgent) {
    return (
      <div className="flex items-center gap-1 text-red-600 dark:text-red-400 font-medium animate-pulse" data-testid="countdown-urgent">
        <Timer className="h-4 w-4" />
        <span>{timeLeft}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1 text-muted-foreground" data-testid="countdown-normal">
      <Clock className="h-4 w-4" />
      <span>{timeLeft}</span>
    </div>
  );
}

function SLADashboardWidget({ slaDashboard, isLoading }: { slaDashboard?: SLADashboard; isLoading: boolean }) {
  if (isLoading) {
    return (
      <Card data-testid="sla-dashboard-widget">
        <CardContent className="p-4">
          <Skeleton className="h-20 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!slaDashboard) return null;

  const total = slaDashboard.compliant + slaDashboard.at_risk + slaDashboard.breached;
  const compliantPct = total > 0 ? (slaDashboard.compliant / total) * 100 : 0;
  const atRiskPct = total > 0 ? (slaDashboard.at_risk / total) * 100 : 0;
  const breachedPct = total > 0 ? (slaDashboard.breached / total) * 100 : 0;

  const atRiskIncidents = slaDashboard.incidents?.filter(i => i.slaStatus === "at_risk") || [];

  return (
    <Card data-testid="sla-dashboard-widget">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle className="text-base">SLA Compliance Dashboard</CardTitle>
            <CardDescription>24-hour NCA notification compliance status</CardDescription>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <div className="h-3 w-3 rounded-full bg-green-500" />
              <span>Compliant ({slaDashboard.compliant})</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="h-3 w-3 rounded-full bg-yellow-500" />
              <span>At Risk ({slaDashboard.at_risk})</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="h-3 w-3 rounded-full bg-red-500" />
              <span>Breached ({slaDashboard.breached})</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="h-4 w-full rounded-full overflow-hidden flex bg-muted" data-testid="sla-status-bar">
          {compliantPct > 0 && (
            <div 
              className="h-full bg-green-500 transition-all" 
              style={{ width: `${compliantPct}%` }}
              data-testid="sla-bar-compliant"
            />
          )}
          {atRiskPct > 0 && (
            <div 
              className="h-full bg-yellow-500 transition-all" 
              style={{ width: `${atRiskPct}%` }}
              data-testid="sla-bar-at-risk"
            />
          )}
          {breachedPct > 0 && (
            <div 
              className="h-full bg-red-500 transition-all" 
              style={{ width: `${breachedPct}%` }}
              data-testid="sla-bar-breached"
            />
          )}
        </div>

        {atRiskIncidents.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-yellow-700 dark:text-yellow-400">At-Risk Incidents (Urgent)</p>
            <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
              {atRiskIncidents.slice(0, 6).map((incident) => (
                <div 
                  key={incident.id} 
                  className="flex items-center justify-between gap-2 p-2 rounded-md bg-yellow-500/10 border border-yellow-500/20"
                  data-testid={`sla-at-risk-incident-${incident.id}`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-mono truncate">{incident.incidentNumber}</p>
                    <p className="text-xs text-muted-foreground truncate">{incident.title}</p>
                  </div>
                  <div className="flex items-center gap-1 text-yellow-700 dark:text-yellow-400 font-medium text-sm whitespace-nowrap">
                    <Timer className="h-3 w-3" />
                    <span>{incident.hoursRemaining}h {incident.minutesRemaining}m</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  variant = "default",
  testId,
}: { 
  title: string; 
  value: number | string; 
  icon: React.ElementType; 
  variant?: "default" | "warning" | "danger" | "success";
  testId: string;
}) {
  const variants = {
    default: "bg-card",
    warning: "bg-yellow-500/5 border-yellow-500/20",
    danger: "bg-red-500/5 border-red-500/20",
    success: "bg-green-500/5 border-green-500/20",
  };

  const iconVariants = {
    default: "text-muted-foreground",
    warning: "text-yellow-600 dark:text-yellow-400",
    danger: "text-red-600 dark:text-red-400",
    success: "text-green-600 dark:text-green-400",
  };

  return (
    <Card className={variants[variant]} data-testid={testId}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
          </div>
          <Icon className={`h-8 w-8 ${iconVariants[variant]}`} />
        </div>
      </CardContent>
    </Card>
  );
}

function IncidentTimeline({ 
  timeline, 
  isLoading 
}: { 
  timeline?: TimelineEntry[]; 
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-4">
            <Skeleton className="h-8 w-8 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-3/4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!timeline || timeline.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-8">
        No timeline entries yet
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {timeline.map((entry, index) => {
        const phaseColors = PHASE_COLORS[entry.phase] || PHASE_COLORS.detection;
        return (
          <div key={entry.id} className="flex gap-4" data-testid={`timeline-entry-${entry.id}`}>
            <div className="flex flex-col items-center">
              <div className={`h-8 w-8 rounded-full flex items-center justify-center ${phaseColors.bg}`}>
                <Activity className={`h-4 w-4 ${phaseColors.text}`} />
              </div>
              {index < timeline.length - 1 && (
                <div className="w-0.5 h-full bg-border mt-2" />
              )}
            </div>
            <div className="flex-1 pb-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-medium">{entry.action}</span>
                <PhaseBadge phase={entry.phase} />
              </div>
              <p className="text-sm text-muted-foreground mt-1">{entry.description}</p>
              <p className="text-xs text-muted-foreground mt-2">
                {entry.performedBy} • {format(new Date(entry.createdAt), "PPp")}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function EvidenceList({ 
  evidence, 
  isLoading,
  onAddEvidence,
}: { 
  evidence?: Evidence[]; 
  isLoading: boolean;
  onAddEvidence: () => void;
}) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Button variant="outline" size="sm" onClick={onAddEvidence} data-testid="button-add-evidence">
        <Upload className="h-4 w-4 mr-2" />
        Add Evidence
      </Button>
      
      {(!evidence || evidence.length === 0) ? (
        <div className="text-center text-muted-foreground py-6">
          No evidence collected yet
        </div>
      ) : (
        <div className="space-y-3">
          {evidence.map((item) => (
            <Card key={item.id} data-testid={`evidence-item-${item.id}`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{item.title}</span>
                      <Badge variant="outline" className="text-xs">{item.type}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Added {format(new Date(item.createdAt), "PPp")}
                    </p>
                  </div>
                  {item.fileUrl && (
                    <Button variant="ghost" size="icon" asChild>
                      <a href={item.fileUrl} target="_blank" rel="noopener noreferrer">
                        <Eye className="h-4 w-4" />
                      </a>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function IncidentDetailSheet({
  incident,
  isOpen,
  onClose,
  onEdit,
  onAdvancePhase,
}: {
  incident: Incident | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: () => void;
  onAdvancePhase: () => void;
}) {
  const { toast } = useToast();
  const [isEvidenceDialogOpen, setIsEvidenceDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("details");
  const [isAddJurisdictionOpen, setIsAddJurisdictionOpen] = useState(false);
  const [isAddWorkflowOpen, setIsAddWorkflowOpen] = useState(false);
  const [isAddExecutiveOpen, setIsAddExecutiveOpen] = useState(false);
  const [isScheduleLiaisonOpen, setIsScheduleLiaisonOpen] = useState(false);

  const { data: timeline, isLoading: timelineLoading } = useQuery<TimelineEntry[]>({
    queryKey: ["/api/mica-dora/incidents", incident?.id, "timeline"],
    enabled: !!incident?.id && isOpen,
  });

  const { data: evidence, isLoading: evidenceLoading } = useQuery<Evidence[]>({
    queryKey: ["/api/mica-dora/incidents", incident?.id, "evidence"],
    enabled: !!incident?.id && isOpen,
  });

  const { data: jurisdictions, isLoading: jurisdictionsLoading } = useQuery<IncidentJurisdiction[]>({
    queryKey: ["/api/mica-dora/incidents", incident?.id, "jurisdictions"],
    enabled: !!incident?.id && isOpen,
  });

  const { data: workflows, isLoading: workflowsLoading } = useQuery<IncidentWorkflow[]>({
    queryKey: ["/api/mica-dora/incidents", incident?.id, "workflows"],
    enabled: !!incident?.id && isOpen,
  });

  const { data: executives, isLoading: executivesLoading } = useQuery<IncidentExecutive[]>({
    queryKey: ["/api/mica-dora/incidents", incident?.id, "executives"],
    enabled: !!incident?.id && isOpen,
  });

  const { data: liaisonEngagements, isLoading: liaisonLoading } = useQuery<IncidentLiaison[]>({
    queryKey: ["/api/mica-dora/incidents", incident?.id, "liaison"],
    enabled: !!incident?.id && isOpen,
  });

  const { data: ncaNotifications } = useQuery<NcaNotification[]>({
    queryKey: ["/api/mica-dora/incidents", incident?.id, "nca-notifications"],
    enabled: !!incident?.id && isOpen,
  });

  const evidenceForm = useForm<EvidenceFormData>({
    resolver: zodResolver(evidenceFormSchema),
    defaultValues: {
      type: "log",
      title: "",
      description: "",
    },
  });

  const addEvidenceMutation = useMutation({
    mutationFn: async (data: EvidenceFormData) => {
      if (!incident?.id) throw new Error("No incident selected");
      return await apiRequest.post(`/api/mica-dora/incidents/${incident.id}/evidence`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mica-dora/incidents", incident?.id, "evidence"] });
      setIsEvidenceDialogOpen(false);
      evidenceForm.reset();
      toast({ title: "Evidence Added", description: "Evidence has been added to the incident." });
    },
  });

  const sendNcaNotificationMutation = useMutation({
    mutationFn: async () => {
      if (!incident?.id) throw new Error("No incident selected");
      return await apiRequest.post(`/api/mica-dora/incidents/${incident.id}/nca-notification`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mica-dora/incidents", incident?.id, "nca-notifications"] });
      toast({ title: "NCA Notification Sent", description: "Notification has been submitted to the NCA." });
    },
  });

  const submitToNcaMutation = useMutation({
    mutationFn: async () => {
      if (!incident?.id) throw new Error("No incident selected");
      return await apiRequest.post(`/api/mica-dora/incidents/${incident.id}/nca-submit`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mica-dora/incidents", incident?.id] });
      toast({ title: "NCA Submission Complete", description: "Incident has been submitted to the NCA." });
    },
  });

  const addJurisdictionMutation = useMutation({
    mutationFn: async (data: { jurisdictionCode: string; jurisdictionName: string; ncaName: string }) => {
      if (!incident?.id) throw new Error("No incident selected");
      return await apiRequest.post(`/api/mica-dora/incidents/${incident.id}/jurisdictions`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mica-dora/incidents", incident?.id, "jurisdictions"] });
      setIsAddJurisdictionOpen(false);
      toast({ title: "Jurisdiction Added", description: "Jurisdiction has been linked to the incident." });
    },
  });

  const launchWorkflowMutation = useMutation({
    mutationFn: async (data: { workflowType: string; workflowName: string }) => {
      if (!incident?.id) throw new Error("No incident selected");
      return await apiRequest.post(`/api/mica-dora/incidents/${incident.id}/workflows`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mica-dora/incidents", incident?.id, "workflows"] });
      setIsAddWorkflowOpen(false);
      toast({ title: "Workflow Launched", description: "Workflow has been started for this incident." });
    },
  });

  const addExecutiveMutation = useMutation({
    mutationFn: async (data: { executiveName: string; executiveRole: string; accountabilityType: string }) => {
      if (!incident?.id) throw new Error("No incident selected");
      return await apiRequest.post(`/api/mica-dora/incidents/${incident.id}/executives`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mica-dora/incidents", incident?.id, "executives"] });
      setIsAddExecutiveOpen(false);
      toast({ title: "Executive Assigned", description: "Executive accountability has been assigned." });
    },
  });

  const scheduleLiaisonMutation = useMutation({
    mutationFn: async (data: { regulatorName: string; contactType: string; scheduledAt?: string }) => {
      if (!incident?.id) throw new Error("No incident selected");
      return await apiRequest.post(`/api/mica-dora/incidents/${incident.id}/liaison`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mica-dora/incidents", incident?.id, "liaison"] });
      setIsScheduleLiaisonOpen(false);
      toast({ title: "Meeting Scheduled", description: "Regulatory liaison engagement has been scheduled." });
    },
  });

  if (!incident) return null;

  const canAdvancePhase = incident.currentPhase !== "closed";
  const nextPhase = PHASES[PHASES.findIndex(p => p.value === incident.currentPhase) + 1]?.label || "None";
  const pendingNcaNotification = ncaNotifications?.find(n => n.status === "pending");

  return (
    <>
      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetContent className="w-full sm:max-w-3xl overflow-y-auto" data-testid="sheet-incident-detail">
          <SheetHeader>
            <div className="flex items-center gap-2 flex-wrap">
              <SheetTitle className="text-xl">{incident.incidentNumber}</SheetTitle>
              <ClassificationBadge classification={incident.doraClassification} />
              <PhaseBadge phase={incident.currentPhase} />
              {incident.isMockDrill && (
                <Badge variant="outline" className="bg-purple-500/10 text-purple-700 dark:text-purple-400 border-0">
                  <TestTube className="h-3 w-3 mr-1" />
                  Mock Drill
                </Badge>
              )}
            </div>
            <SheetDescription className="text-left">{incident.title}</SheetDescription>
          </SheetHeader>

          <div className="mt-6 space-y-6">
            <div className="flex flex-wrap gap-2">
              <Button onClick={onEdit} variant="outline" data-testid="button-edit-incident">
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
              {canAdvancePhase && (
                <Button onClick={onAdvancePhase} data-testid="button-advance-phase">
                  <ChevronRight className="h-4 w-4 mr-2" />
                  Advance to {nextPhase}
                </Button>
              )}
              <Button
                variant="outline"
                onClick={() => sendNcaNotificationMutation.mutate()}
                disabled={sendNcaNotificationMutation.isPending}
                data-testid="button-send-nca"
              >
                {sendNcaNotificationMutation.isPending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Send className="h-4 w-4 mr-2" />
                )}
                Send NCA Notification
              </Button>
              {pendingNcaNotification && (
                <Button
                  variant="default"
                  onClick={() => submitToNcaMutation.mutate()}
                  disabled={submitToNcaMutation.isPending}
                  data-testid="button-submit-to-nca"
                >
                  {submitToNcaMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Target className="h-4 w-4 mr-2" />
                  )}
                  Submit to NCA
                </Button>
              )}
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="w-full grid grid-cols-5" data-testid="incident-detail-tabs">
                <TabsTrigger value="details" data-testid="tab-details">Details</TabsTrigger>
                <TabsTrigger value="jurisdictions" data-testid="tab-jurisdictions">Jurisdictions</TabsTrigger>
                <TabsTrigger value="workflows" data-testid="tab-workflows">Workflows</TabsTrigger>
                <TabsTrigger value="executives" data-testid="tab-executives">Executives</TabsTrigger>
                <TabsTrigger value="liaison" data-testid="tab-liaison">Liaison</TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="space-y-4 mt-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Incident Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Type</p>
                        <p className="font-medium">{MICA_TYPES.find(t => t.value === incident.micaType)?.label || incident.micaType}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Priority</p>
                        <PriorityBadge priority={incident.priority} />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Detected At</p>
                        <p className="font-medium">{format(new Date(incident.detectedAt), "PPp")}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">NCA Deadline</p>
                        <NcaDeadlineCountdown deadline={incident.ncaNotificationDue} />
                      </div>
                    </div>
                    <Separator />
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Description</p>
                      <p className="text-sm">{incident.description}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Impact Description</p>
                      <p className="text-sm">{incident.impactDescription}</p>
                    </div>
                    <div className="flex gap-4 flex-wrap">
                      {incident.dataBreachInvolved && (
                        <Badge variant="destructive" data-testid="badge-data-breach">
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          Data Breach
                        </Badge>
                      )}
                      {incident.clientAssetsAtRisk && (
                        <Badge variant="destructive" data-testid="badge-assets-risk">
                          <Shield className="h-3 w-3 mr-1" />
                          Client Assets at Risk
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {(incident.affectedChains?.length > 0 || incident.affectedContracts?.length > 0 || incident.transactionHashes?.length > 0) && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">Blockchain Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {incident.affectedChains?.length > 0 && (
                        <div>
                          <p className="text-sm text-muted-foreground mb-2">Affected Chains</p>
                          <div className="flex flex-wrap gap-2">
                            {incident.affectedChains.map((chain) => (
                              <Badge key={chain} variant="outline">
                                <Database className="h-3 w-3 mr-1" />
                                {chain}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      {incident.affectedContracts?.length > 0 && (
                        <div>
                          <p className="text-sm text-muted-foreground mb-2">Affected Contracts</p>
                          <div className="space-y-1">
                            {incident.affectedContracts.map((contract, i) => (
                              <div key={i} className="flex items-center gap-2 font-mono text-xs bg-muted p-2 rounded">
                                <FileCode className="h-3 w-3" />
                                {contract}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {incident.transactionHashes?.length > 0 && (
                        <div>
                          <p className="text-sm text-muted-foreground mb-2">Transaction Hashes</p>
                          <div className="space-y-1">
                            {incident.transactionHashes.map((hash, i) => (
                              <div key={i} className="flex items-center gap-2 font-mono text-xs bg-muted p-2 rounded">
                                <Link2 className="h-3 w-3" />
                                {hash}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {incident.affectedSystems?.length > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">Affected Systems</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {incident.affectedSystems.map((system) => (
                          <Badge key={system} variant="outline">
                            <Server className="h-3 w-3 mr-1" />
                            {system}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Response Timeline</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <IncidentTimeline timeline={timeline} isLoading={timelineLoading} />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Evidence</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <EvidenceList 
                      evidence={evidence} 
                      isLoading={evidenceLoading}
                      onAddEvidence={() => setIsEvidenceDialogOpen(true)}
                    />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="jurisdictions" className="space-y-4 mt-4">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-sm font-medium">Linked Jurisdictions</h3>
                  <Button size="sm" onClick={() => setIsAddJurisdictionOpen(true)} data-testid="button-add-jurisdiction">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Jurisdiction
                  </Button>
                </div>
                {jurisdictionsLoading ? (
                  <Skeleton className="h-20 w-full" />
                ) : jurisdictions && jurisdictions.length > 0 ? (
                  <div className="space-y-2">
                    {jurisdictions.map((jurisdiction) => (
                      <Card key={jurisdiction.id} data-testid={`jurisdiction-item-${jurisdiction.id}`}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                              <Globe className="h-5 w-5 text-muted-foreground" />
                              <div>
                                <p className="font-medium">{jurisdiction.jurisdictionName}</p>
                                <p className="text-sm text-muted-foreground">{jurisdiction.ncaName}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline">{jurisdiction.jurisdictionCode}</Badge>
                              {jurisdiction.requiresNotification && (
                                <Badge variant="secondary" className="text-xs">Notification Required</Badge>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No jurisdictions linked to this incident
                  </div>
                )}
              </TabsContent>

              <TabsContent value="workflows" className="space-y-4 mt-4">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-sm font-medium">Linked Workflows</h3>
                  <Button size="sm" onClick={() => setIsAddWorkflowOpen(true)} data-testid="button-launch-workflow">
                    <Play className="h-4 w-4 mr-2" />
                    Launch Workflow
                  </Button>
                </div>
                {workflowsLoading ? (
                  <Skeleton className="h-20 w-full" />
                ) : workflows && workflows.length > 0 ? (
                  <div className="space-y-2">
                    {workflows.map((workflow) => (
                      <Card key={workflow.id} data-testid={`workflow-item-${workflow.id}`}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                              <GitBranch className="h-5 w-5 text-muted-foreground" />
                              <div>
                                <p className="font-medium">{workflow.workflowName}</p>
                                <p className="text-sm text-muted-foreground">{workflow.workflowType}</p>
                              </div>
                            </div>
                            <Badge 
                              variant={workflow.status === "completed" ? "default" : workflow.status === "failed" ? "destructive" : "secondary"}
                            >
                              {workflow.status}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No workflows linked to this incident
                  </div>
                )}
              </TabsContent>

              <TabsContent value="executives" className="space-y-4 mt-4">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-sm font-medium">Executive Accountability</h3>
                  <Button size="sm" onClick={() => setIsAddExecutiveOpen(true)} data-testid="button-add-executive">
                    <UserCheck className="h-4 w-4 mr-2" />
                    Add Executive
                  </Button>
                </div>
                {executivesLoading ? (
                  <Skeleton className="h-20 w-full" />
                ) : executives && executives.length > 0 ? (
                  <div className="space-y-2">
                    {executives.map((executive) => (
                      <Card key={executive.id} data-testid={`executive-item-${executive.id}`}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                              <Users className="h-5 w-5 text-muted-foreground" />
                              <div>
                                <p className="font-medium">{executive.executiveName}</p>
                                <p className="text-sm text-muted-foreground">{executive.executiveRole}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline">{executive.accountabilityType}</Badge>
                              {executive.acknowledgmentStatus && (
                                <Badge variant={executive.acknowledgmentStatus === "acknowledged" ? "default" : "secondary"}>
                                  {executive.acknowledgmentStatus}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No executives assigned to this incident
                  </div>
                )}
              </TabsContent>

              <TabsContent value="liaison" className="space-y-4 mt-4">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-sm font-medium">Regulatory Liaison Engagements</h3>
                  <Button size="sm" onClick={() => setIsScheduleLiaisonOpen(true)} data-testid="button-schedule-meeting">
                    <Calendar className="h-4 w-4 mr-2" />
                    Schedule Meeting
                  </Button>
                </div>
                {liaisonLoading ? (
                  <Skeleton className="h-20 w-full" />
                ) : liaisonEngagements && liaisonEngagements.length > 0 ? (
                  <div className="space-y-2">
                    {liaisonEngagements.map((engagement) => (
                      <Card key={engagement.id} data-testid={`liaison-item-${engagement.id}`}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                              <MessageSquare className="h-5 w-5 text-muted-foreground" />
                              <div>
                                <p className="font-medium">{engagement.regulatorName}</p>
                                <p className="text-sm text-muted-foreground">{engagement.contactType}</p>
                                {engagement.scheduledAt && (
                                  <p className="text-xs text-muted-foreground">
                                    Scheduled: {format(new Date(engagement.scheduledAt), "PPp")}
                                  </p>
                                )}
                              </div>
                            </div>
                            <Badge variant={engagement.status === "completed" ? "default" : "secondary"}>
                              {engagement.status}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No liaison engagements scheduled
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </SheetContent>
      </Sheet>

      <Dialog open={isEvidenceDialogOpen} onOpenChange={setIsEvidenceDialogOpen}>
        <DialogContent data-testid="dialog-add-evidence">
          <DialogHeader>
            <DialogTitle>Add Evidence</DialogTitle>
            <DialogDescription>Add supporting evidence for this incident</DialogDescription>
          </DialogHeader>
          <Form {...evidenceForm}>
            <form onSubmit={evidenceForm.handleSubmit((data) => addEvidenceMutation.mutate(data))} className="space-y-4">
              <FormField
                control={evidenceForm.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Evidence Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-evidence-type">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="log">System Log</SelectItem>
                        <SelectItem value="screenshot">Screenshot</SelectItem>
                        <SelectItem value="transaction">Transaction Record</SelectItem>
                        <SelectItem value="report">Report</SelectItem>
                        <SelectItem value="communication">Communication</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={evidenceForm.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Evidence title" {...field} data-testid="input-evidence-title" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={evidenceForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Describe the evidence..." {...field} data-testid="input-evidence-description" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsEvidenceDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={addEvidenceMutation.isPending} data-testid="button-submit-evidence">
                  {addEvidenceMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Add Evidence
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddJurisdictionOpen} onOpenChange={setIsAddJurisdictionOpen}>
        <DialogContent data-testid="dialog-add-jurisdiction">
          <DialogHeader>
            <DialogTitle>Add Jurisdiction</DialogTitle>
            <DialogDescription>Link a jurisdiction to this incident</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Jurisdiction Code</Label>
              <Select onValueChange={(val) => {
                const jurisdictions: Record<string, { name: string; nca: string }> = {
                  "DE": { name: "Germany", nca: "BaFin" },
                  "FR": { name: "France", nca: "AMF" },
                  "NL": { name: "Netherlands", nca: "AFM" },
                  "IE": { name: "Ireland", nca: "Central Bank of Ireland" },
                  "LU": { name: "Luxembourg", nca: "CSSF" },
                  "ES": { name: "Spain", nca: "CNMV" },
                  "IT": { name: "Italy", nca: "CONSOB" },
                  "EU": { name: "European Union", nca: "ESMA" },
                };
                const selected = jurisdictions[val];
                if (selected) {
                  addJurisdictionMutation.mutate({
                    jurisdictionCode: val,
                    jurisdictionName: selected.name,
                    ncaName: selected.nca,
                  });
                }
              }}>
                <SelectTrigger data-testid="select-jurisdiction-code">
                  <SelectValue placeholder="Select jurisdiction" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DE">Germany (BaFin)</SelectItem>
                  <SelectItem value="FR">France (AMF)</SelectItem>
                  <SelectItem value="NL">Netherlands (AFM)</SelectItem>
                  <SelectItem value="IE">Ireland (CBI)</SelectItem>
                  <SelectItem value="LU">Luxembourg (CSSF)</SelectItem>
                  <SelectItem value="ES">Spain (CNMV)</SelectItem>
                  <SelectItem value="IT">Italy (CONSOB)</SelectItem>
                  <SelectItem value="EU">EU (ESMA)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddWorkflowOpen} onOpenChange={setIsAddWorkflowOpen}>
        <DialogContent data-testid="dialog-launch-workflow">
          <DialogHeader>
            <DialogTitle>Launch Workflow</DialogTitle>
            <DialogDescription>Start a workflow for this incident</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Workflow Type</Label>
              <Select onValueChange={(val) => {
                const workflows: Record<string, string> = {
                  "nca_notification": "NCA Notification Process",
                  "containment": "Incident Containment",
                  "forensics": "Forensic Analysis",
                  "communication": "Stakeholder Communication",
                  "recovery": "Recovery & Remediation",
                  "lessons_learned": "Lessons Learned Review",
                };
                launchWorkflowMutation.mutate({
                  workflowType: val,
                  workflowName: workflows[val],
                });
              }}>
                <SelectTrigger data-testid="select-workflow-type">
                  <SelectValue placeholder="Select workflow" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="nca_notification">NCA Notification Process</SelectItem>
                  <SelectItem value="containment">Incident Containment</SelectItem>
                  <SelectItem value="forensics">Forensic Analysis</SelectItem>
                  <SelectItem value="communication">Stakeholder Communication</SelectItem>
                  <SelectItem value="recovery">Recovery & Remediation</SelectItem>
                  <SelectItem value="lessons_learned">Lessons Learned Review</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddExecutiveOpen} onOpenChange={setIsAddExecutiveOpen}>
        <DialogContent data-testid="dialog-add-executive">
          <DialogHeader>
            <DialogTitle>Assign Executive</DialogTitle>
            <DialogDescription>Assign executive accountability for this incident</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Executive Role</Label>
              <Select onValueChange={(val) => {
                const executives: Record<string, { name: string; type: string }> = {
                  "ciso": { name: "Chief Information Security Officer", type: "technical" },
                  "cco": { name: "Chief Compliance Officer", type: "compliance" },
                  "coo": { name: "Chief Operating Officer", type: "operational" },
                  "cfo": { name: "Chief Financial Officer", type: "financial" },
                  "ceo": { name: "Chief Executive Officer", type: "executive" },
                  "board": { name: "Board Representative", type: "governance" },
                };
                const selected = executives[val];
                if (selected) {
                  addExecutiveMutation.mutate({
                    executiveName: selected.name,
                    executiveRole: val.toUpperCase(),
                    accountabilityType: selected.type,
                  });
                }
              }}>
                <SelectTrigger data-testid="select-executive-role">
                  <SelectValue placeholder="Select executive role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ciso">CISO - Technical Lead</SelectItem>
                  <SelectItem value="cco">CCO - Compliance Lead</SelectItem>
                  <SelectItem value="coo">COO - Operations Lead</SelectItem>
                  <SelectItem value="cfo">CFO - Financial Impact</SelectItem>
                  <SelectItem value="ceo">CEO - Executive Sponsor</SelectItem>
                  <SelectItem value="board">Board - Governance</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isScheduleLiaisonOpen} onOpenChange={setIsScheduleLiaisonOpen}>
        <DialogContent data-testid="dialog-schedule-liaison">
          <DialogHeader>
            <DialogTitle>Schedule Liaison Meeting</DialogTitle>
            <DialogDescription>Schedule a regulatory liaison engagement</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Meeting Type</Label>
              <Select onValueChange={(val) => {
                const types: Record<string, { regulator: string; type: string }> = {
                  "nca_call": { regulator: "National Competent Authority", type: "phone_call" },
                  "nca_meeting": { regulator: "National Competent Authority", type: "in_person" },
                  "esma_update": { regulator: "ESMA", type: "status_update" },
                  "board_briefing": { regulator: "Board of Directors", type: "briefing" },
                  "external_auditor": { regulator: "External Auditor", type: "review" },
                };
                const selected = types[val];
                if (selected) {
                  scheduleLiaisonMutation.mutate({
                    regulatorName: selected.regulator,
                    contactType: selected.type,
                    scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
                  });
                }
              }}>
                <SelectTrigger data-testid="select-liaison-type">
                  <SelectValue placeholder="Select meeting type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="nca_call">NCA Phone Call</SelectItem>
                  <SelectItem value="nca_meeting">NCA In-Person Meeting</SelectItem>
                  <SelectItem value="esma_update">ESMA Status Update</SelectItem>
                  <SelectItem value="board_briefing">Board Briefing</SelectItem>
                  <SelectItem value="external_auditor">External Auditor Review</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function MicaDoraIncidents() {
  const { toast } = useToast();
  const { user } = useAuth();
  const orgProfileId = user?.orgProfileId || "";

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showMockDrillsOnly, setShowMockDrillsOnly] = useState(false);
  const [isMockDrillDialogOpen, setIsMockDrillDialogOpen] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");

  const [phaseFilter, setPhaseFilter] = useState<string>("all");
  const [classificationFilter, setClassificationFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");

  const { data: dashboardStats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/mica-dora/dashboard"],
  });

  const { data: slaDashboard, isLoading: slaLoading } = useQuery<SLADashboard>({
    queryKey: ["/api/mica-dora/sla-dashboard"],
  });

  const { data: templates } = useQuery<IncidentTemplate[]>({
    queryKey: ["/api/mica-dora/incident-templates"],
  });

  const { data: incidents, isLoading: incidentsLoading, refetch } = useQuery<Incident[]>({
    queryKey: ["/api/mica-dora/incidents"],
  });

  const form = useForm<IncidentFormData>({
    resolver: zodResolver(incidentFormSchema),
    defaultValues: {
      title: "",
      description: "",
      micaType: "",
      classification: "significant",
      priority: "medium",
      impactDescription: "",
      affectedSystems: "",
      affectedChains: [],
      affectedContracts: "",
      transactionHashes: "",
      isDataBreach: false,
      clientAssetsAtRisk: false,
    },
  });

  const createIncidentMutation = useMutation({
    mutationFn: async (data: IncidentFormData) => {
      return await apiRequest.post('/api/mica-dora/incidents', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/mica-dora/incidents'] });
      setIsCreateDialogOpen(false);
      form.reset();
      toast({ title: "Incident Created", description: "The incident has been logged and NCA deadline set." });
    },
  });

  const updateIncidentMutation = useMutation({
    mutationFn: async (data: IncidentFormData) => {
      if (!incident?.id) throw new Error("No incident selected");
      return await apiRequest.patch(`/api/mica-dora/incidents/${incident.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/mica-dora/incidents'] });
      queryClient.invalidateQueries({ queryKey: ['/api/mica-dora/incidents', incident?.id] });
      setIsCreateDialogOpen(false);
      setIsEditing(false);
      form.reset();
      toast({ title: "Incident Updated", description: "The incident has been updated." });
    },
  });

  const advancePhaseMutation = useMutation({
    mutationFn: async (incidentId: string) => {
      return await apiRequest.post(`/api/mica-dora/incidents/${incidentId}/advance-phase`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/mica-dora/incidents'] });
      queryClient.invalidateQueries({ queryKey: ['/api/mica-dora/incidents', incident?.id] });
      toast({ title: "Phase Advanced", description: "Incident has been moved to the next phase." });
    },
  });

  const startMockDrillMutation = useMutation({
    mutationFn: async (data: { name: string; scenarioType: string }) => {
      return await apiRequest.post('/api/mica-dora/incidents', {
        ...data,
        isMockDrill: true,
        title: data.name,
        description: `Mock drill exercise: ${data.scenarioType}`,
        classification: 'minor' as const,
        priority: 'medium' as const,
        currentPhase: 'detection' as const,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/mica-dora/incidents'] });
      setIsMockDrillDialogOpen(false);
      toast({ title: "Mock Drill Started", description: "Tabletop exercise has been initiated." });
    },
  });

  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplateId(templateId);
    if (templateId && templates) {
      const template = templates.find(t => t.id.toString() === templateId);
      if (template && template.defaultFields) {
        form.setValue("micaType", template.defaultFields.micaType || "");
        form.setValue("classification", (template.defaultFields.classification as any) || "significant");
        form.setValue("priority", (template.defaultFields.priority as any) || "medium");
        form.setValue("impactDescription", template.defaultFields.impactDescription || "");
        if (template.defaultFields.affectedSystems) {
          form.setValue("affectedSystems", template.defaultFields.affectedSystems.join(", "));
        }
      }
    }
  };

  const handleRowClick = (incident: Incident) => {
    setSelectedIncident(incident);
    setIsDetailOpen(true);
  };

  const handleEdit = () => {
    if (selectedIncident) {
      setIsEditing(true);
      form.reset({
        title: selectedIncident.title,
        description: selectedIncident.description,
        micaType: selectedIncident.micaType,
        classification: selectedIncident.doraClassification,
        priority: selectedIncident.priority,
        impactDescription: selectedIncident.impactDescription,
        affectedSystems: selectedIncident.affectedSystems?.join(", ") || "",
        affectedChains: selectedIncident.affectedChains || [],
        affectedContracts: selectedIncident.affectedContracts?.join(", ") || "",
        transactionHashes: selectedIncident.transactionHashes?.join(", ") || "",
        isDataBreach: selectedIncident.dataBreachInvolved,
        clientAssetsAtRisk: selectedIncident.clientAssetsAtRisk,
      });
      setIsDetailOpen(false);
      setIsCreateDialogOpen(true);
    }
  };

  const handleAdvancePhase = () => {
    if (selectedIncident) {
      advancePhaseMutation.mutate(selectedIncident.id);
    }
  };

  const handleDialogClose = (open: boolean) => {
    setIsCreateDialogOpen(open);
    if (!open) {
      setIsEditing(false);
      form.reset();
    }
  };

  const filteredIncidents = incidents?.filter((incident) => {
    if (phaseFilter !== "all" && incident.currentPhase !== phaseFilter) return false;
    if (classificationFilter !== "all" && incident.doraClassification !== classificationFilter) return false;
    if (priorityFilter !== "all" && incident.priority !== priorityFilter) return false;
    if (showMockDrillsOnly && !incident.isMockDrill) return false;
    if (!showMockDrillsOnly && incident.isMockDrill) return false;
    return true;
  }).sort((a, b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime());

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold" data-testid="page-title">MiCA/DORA Incident Management</h1>
          <p className="text-muted-foreground mt-1">
            Track and manage regulatory incidents with 24-hour NCA notification compliance
          </p>
        </div>
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Switch
              id="mock-drill-toggle"
              checked={showMockDrillsOnly}
              onCheckedChange={setShowMockDrillsOnly}
              data-testid="toggle-mock-drill"
            />
            <Label htmlFor="mock-drill-toggle" className="text-sm cursor-pointer">
              {showMockDrillsOnly ? "Mock Drills" : "Real Incidents"}
            </Label>
          </div>
          <Button 
            variant="outline" 
            onClick={() => setIsMockDrillDialogOpen(true)} 
            data-testid="button-start-mock-drill"
          >
            <TestTube className="h-4 w-4 mr-2" />
            Start Mock Drill
          </Button>
          <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="button-create-incident">
            <Plus className="h-4 w-4 mr-2" />
            Report Incident
          </Button>
        </div>
      </div>

      {!showMockDrillsOnly && (
        <SLADashboardWidget slaDashboard={slaDashboard} isLoading={slaLoading} />
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))
        ) : (
          <>
            <StatCard
              title="Total Incidents"
              value={dashboardStats?.totalIncidents || 0}
              icon={AlertTriangle}
              testId="stat-total-incidents"
            />
            <StatCard
              title="Active Incidents"
              value={dashboardStats?.activeIncidents || 0}
              icon={Activity}
              variant={dashboardStats?.activeIncidents && dashboardStats.activeIncidents > 0 ? "warning" : "default"}
              testId="stat-active-incidents"
            />
            <StatCard
              title="Pending NCA Notifications"
              value={dashboardStats?.pendingNcaNotifications || 0}
              icon={Bell}
              variant={dashboardStats?.pendingNcaNotifications && dashboardStats.pendingNcaNotifications > 0 ? "warning" : "default"}
              testId="stat-pending-nca"
            />
            <StatCard
              title="SLA Breaches (24h)"
              value={dashboardStats?.slaBreaches || 0}
              icon={XCircle}
              variant={dashboardStats?.slaBreaches && dashboardStats.slaBreaches > 0 ? "danger" : "success"}
              testId="stat-sla-breaches"
            />
          </>
        )}
      </div>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 space-y-0 pb-4">
          <div>
            <CardTitle>Incidents</CardTitle>
            <CardDescription>All reported MiCA/DORA incidents</CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Select value={phaseFilter} onValueChange={setPhaseFilter}>
              <SelectTrigger className="w-[140px]" data-testid="filter-phase">
                <SelectValue placeholder="Phase" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Phases</SelectItem>
                {PHASES.map((phase) => (
                  <SelectItem key={phase.value} value={phase.value}>{phase.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={classificationFilter} onValueChange={setClassificationFilter}>
              <SelectTrigger className="w-[160px]" data-testid="filter-classification">
                <SelectValue placeholder="Classification" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Classifications</SelectItem>
                {CLASSIFICATIONS.map((c) => (
                  <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-[130px]" data-testid="filter-priority">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                {PRIORITIES.map((p) => (
                  <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {incidentsLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredIncidents && filteredIncidents.length > 0 ? (
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[100px]">Incident #</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Classification</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Phase</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Detected</TableHead>
                    <TableHead>NCA Deadline</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredIncidents.map((incident) => (
                    <TableRow
                      key={incident.id}
                      className="cursor-pointer"
                      onClick={() => handleRowClick(incident)}
                      data-testid={`row-incident-${incident.id}`}
                    >
                      <TableCell className="font-mono font-medium">{incident.incidentNumber}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {incident.title}
                          {incident.dataBreachInvolved && (
                            <AlertTriangle className="h-4 w-4 text-red-500" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell><ClassificationBadge classification={incident.doraClassification} /></TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {MICA_TYPES.find(t => t.value === incident.micaType)?.label?.split(" ")[0] || incident.micaType}
                      </TableCell>
                      <TableCell><PhaseBadge phase={incident.currentPhase} /></TableCell>
                      <TableCell><PriorityBadge priority={incident.priority} /></TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {format(new Date(incident.detectedAt), "MMM d, HH:mm")}
                      </TableCell>
                      <TableCell>
                        <NcaDeadlineCountdown deadline={incident.ncaNotificationDue} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12">
              <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium">No incidents found</h3>
              <p className="text-muted-foreground mt-1">
                {phaseFilter !== "all" || classificationFilter !== "all" || priorityFilter !== "all"
                  ? "Try adjusting your filters"
                  : "Click 'Report Incident' to log a new incident"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isCreateDialogOpen} onOpenChange={handleDialogClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-create-incident">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Edit Incident" : "Report New Incident"}</DialogTitle>
            <DialogDescription>
              {isEditing 
                ? "Update incident details" 
                : "Log a new MiCA/DORA incident. A 24-hour NCA notification deadline will be automatically set."}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form 
              onSubmit={form.handleSubmit((data) => 
                isEditing ? updateIncidentMutation.mutate(data) : createIncidentMutation.mutate(data)
              )} 
              className="space-y-4"
            >
              {!isEditing && templates && templates.length > 0 && (
                <div className="space-y-2">
                  <Label>Template (Optional)</Label>
                  <Select value={selectedTemplateId} onValueChange={handleTemplateChange}>
                    <SelectTrigger data-testid="select-incident-template">
                      <SelectValue placeholder="Choose a template to prefill fields" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No Template</SelectItem>
                      {templates.map((template) => (
                        <SelectItem key={template.id} value={template.id.toString()}>
                          {template.name} - {template.category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      Title
                      {selectedTemplateId && selectedTemplateId !== "none" && (
                        <Badge variant="secondary" className="text-xs">From Template</Badge>
                      )}
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Brief incident title" {...field} data-testid="input-incident-title" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Detailed incident description..." className="min-h-[100px]" {...field} data-testid="input-incident-description" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="micaType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>MiCA/DORA Type</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-incident-type">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {MICA_TYPES.map((type) => (
                            <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="classification"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Classification</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-incident-classification">
                            <SelectValue placeholder="Select classification" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {CLASSIFICATIONS.map((c) => (
                            <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priority</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-incident-priority">
                          <SelectValue placeholder="Select priority" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {PRIORITIES.map((p) => (
                          <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="impactDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Impact Description</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Describe the business and operational impact..." {...field} data-testid="input-incident-impact" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="affectedSystems"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Affected Systems</FormLabel>
                    <FormControl>
                      <Input placeholder="Comma-separated list of affected systems" {...field} data-testid="input-incident-systems" />
                    </FormControl>
                    <FormDescription>Enter system names separated by commas</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Separator />
              <p className="text-sm font-medium">Blockchain Details</p>

              <FormField
                control={form.control}
                name="affectedChains"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Affected Chains</FormLabel>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {SUPPORTED_CHAINS.map((chain) => (
                        <div key={chain.value} className="flex items-center space-x-2">
                          <Checkbox
                            id={chain.value}
                            checked={field.value?.includes(chain.value)}
                            onCheckedChange={(checked) => {
                              const current = field.value || [];
                              if (checked) {
                                field.onChange([...current, chain.value]);
                              } else {
                                field.onChange(current.filter((v) => v !== chain.value));
                              }
                            }}
                            data-testid={`checkbox-chain-${chain.value}`}
                          />
                          <label htmlFor={chain.value} className="text-sm">{chain.label}</label>
                        </div>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="affectedContracts"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Affected Contract Addresses</FormLabel>
                    <FormControl>
                      <Input placeholder="Comma-separated contract addresses" {...field} data-testid="input-incident-contracts" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="transactionHashes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Related Transaction Hashes</FormLabel>
                    <FormControl>
                      <Input placeholder="Comma-separated transaction hashes" {...field} data-testid="input-incident-txhashes" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Separator />

              <div className="flex flex-col gap-4">
                <FormField
                  control={form.control}
                  name="isDataBreach"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="checkbox-data-breach"
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Data Breach</FormLabel>
                        <FormDescription>Check if this incident involves a personal data breach</FormDescription>
                      </div>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="clientAssetsAtRisk"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="checkbox-assets-risk"
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Client Assets at Risk</FormLabel>
                        <FormDescription>Check if client crypto-assets may be at risk</FormDescription>
                      </div>
                    </FormItem>
                  )}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => handleDialogClose(false)}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createIncidentMutation.isPending || updateIncidentMutation.isPending}
                  data-testid="button-submit-incident"
                >
                  {(createIncidentMutation.isPending || updateIncidentMutation.isPending) && (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  )}
                  {isEditing ? "Update Incident" : "Report Incident"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <IncidentDetailSheet
        incident={selectedIncident}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onEdit={handleEdit}
        onAdvancePhase={handleAdvancePhase}
      />

      <Dialog open={isMockDrillDialogOpen} onOpenChange={setIsMockDrillDialogOpen}>
        <DialogContent data-testid="dialog-mock-drill">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <TestTube className="h-5 w-5" />
              Start Mock Drill
            </DialogTitle>
            <DialogDescription>
              Launch a tabletop exercise to test your incident response procedures.
              This will create a simulated incident for training purposes.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Scenario Type</Label>
              <Select onValueChange={(val) => {
                const scenarios: Record<string, string> = {
                  "ransomware": "Ransomware Attack Scenario",
                  "data_breach": "Data Breach Scenario",
                  "smart_contract": "Smart Contract Vulnerability",
                  "custody_failure": "Custody System Failure",
                  "nca_deadline": "24-Hour NCA Deadline Test",
                  "full_exercise": "Full Incident Response Exercise",
                };
                startMockDrillMutation.mutate({
                  name: scenarios[val],
                  scenarioType: val,
                });
              }}>
                <SelectTrigger data-testid="select-drill-scenario">
                  <SelectValue placeholder="Select scenario type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ransomware">Ransomware Attack Scenario</SelectItem>
                  <SelectItem value="data_breach">Data Breach Scenario</SelectItem>
                  <SelectItem value="smart_contract">Smart Contract Vulnerability</SelectItem>
                  <SelectItem value="custody_failure">Custody System Failure</SelectItem>
                  <SelectItem value="nca_deadline">24-Hour NCA Deadline Test</SelectItem>
                  <SelectItem value="full_exercise">Full Incident Response Exercise</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="rounded-md bg-purple-500/10 border border-purple-500/20 p-4">
              <div className="flex items-start gap-2">
                <TestTube className="h-5 w-5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-purple-700 dark:text-purple-300">Mock Drill Mode</p>
                  <p className="text-muted-foreground mt-1">
                    Mock drill incidents are clearly marked and separated from real incidents.
                    Use the toggle in the header to switch between viewing real incidents and mock drills.
                  </p>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsMockDrillDialogOpen(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
