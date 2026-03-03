import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  Users, 
  CheckCircle2, 
  Circle, 
  Clock, 
  PlayCircle, 
  Pause, 
  AlertCircle,
  Scale,
  Server,
  Database,
  Activity,
  ChevronRight,
  Plus,
  Zap,
  Download,
  FileCode,
  Building2,
  Calendar,
  DollarSign,
  Globe,
  ClipboardCheck,
  RefreshCw,
  CheckCheck,
  XCircle,
  Timer,
  Loader2,
  Mail,
  Link2,
  Copy,
  Send,
  RotateCcw,
  Trash2,
  Shield,
  FileText,
  CheckCircle,
  Bell,
  Ticket,
  TrendingUp,
  TrendingDown,
  Minus,
  Eye,
  MessageSquare,
  BarChart3,
  ClipboardList,
  Star,
  ArrowRight,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { OnboardingWorkflow, WorkflowChecklist } from "@/components/admin/OnboardingWorkflow";
import { ESignModal } from "@/components/ui/ESignModal";

interface OnboardingTask {
  id: string;
  title: string;
  description: string;
  automatable: boolean;
  automationScript?: string;
  required: boolean;
  order: number;
}

interface OnboardingPhase {
  id: string;
  name: string;
  shortName: string;
  description: string;
  icon: string;
  order: number;
  tasks: OnboardingTask[];
}

interface OnboardingTaskProgress {
  taskId: string;
  completed: boolean;
  completedAt: string | null;
  completedBy: string | null;
  notes: string | null;
  automationResult?: {
    success: boolean;
    output: string;
    executedAt: string;
  };
}

interface OnboardingPhaseProgress {
  phaseId: string;
  status: "pending" | "in_progress" | "completed";
  startedAt: string | null;
  completedAt: string | null;
  tasks: OnboardingTaskProgress[];
}

interface ClientOnboarding {
  id: string;
  clientName: string;
  clientEmail: string;
  slaTier: "platinum" | "gold" | "silver" | "bronze" | "free";
  region: string;
  contractValue: number;
  startedAt: string;
  completedAt: string | null;
  status: "in_progress" | "completed" | "on_hold" | "cancelled";
  phases: OnboardingPhaseProgress[];
  notes: string;
  assignedTo: string;
  postMortemScheduled: string | null;
  postMortemCompleted: boolean;
  source: "direct" | "partner";
  partnerName?: string;
}

interface OnboardingStats {
  total: number;
  inProgress: number;
  completed: number;
  onHold: number;
  totalTasks: number;
  completedTasks: number;
  avgCompletionDays: number;
  automatableTasksPercent: number;
}

interface ClientInvitation {
  id: string;
  orgProfileId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: string;
  token: string;
  status: "pending" | "accepted" | "expired" | "revoked";
  expiresAt: string;
  createdAt: string;
  acceptedAt?: string;
  acceptedByUserId?: string;
  invitedByUserId: string;
  revokedAt?: string;
  revokedByUserId?: string;
  revokedReason?: string;
  notes?: string;
}

interface QBRMetric {
  label: string;
  value: string;
  trend?: "up" | "down" | "stable";
  trendValue?: string;
}

interface QBRSection {
  title: string;
  metrics: QBRMetric[];
}

interface QBRReport {
  id: string;
  clientId: string;
  clientName: string;
  quarter: string;
  year: number;
  generatedAt: string;
  generatedBy: string;
  sections: {
    performanceReliability: QBRSection;
    securityCompliance: QBRSection;
    valueAddRoadmap: QBRSection;
  };
  status: "draft" | "sent" | "viewed";
  sentAt?: string;
  viewedAt?: string;
}

interface SurveyQuestion {
  id: string;
  type: "rating" | "text" | "boolean";
  question: string;
  category: string;
}

interface SurveyResponse {
  questionId: string;
  value: string | number | boolean;
  submittedAt: string;
}

interface PostOnboardingSurvey {
  id: string;
  clientId: string;
  clientName: string;
  scheduledFor: string;
  sentAt?: string;
  respondedAt?: string;
  status: "scheduled" | "sent" | "completed" | "expired";
  questions: SurveyQuestion[];
  responses?: SurveyResponse[];
  feedbackSummary?: string;
  automationTicketCreated?: boolean;
}

interface CommunicationReminder {
  id: string;
  clientId: string;
  clientName: string;
  type: "qbr" | "survey" | "check_in" | "renewal";
  scheduledFor: string;
  status: "pending" | "sent" | "dismissed";
  createdAt: string;
  metadata: Record<string, unknown>;
}

interface AutomationTicket {
  id: string;
  sourceType: "qbr" | "survey";
  sourceId: string;
  clientId: string;
  clientName: string;
  ticketType: "performance" | "onboarding_automation" | "feature_request" | "support";
  title: string;
  description: string;
  priority: "low" | "medium" | "high" | "critical";
  status: "open" | "in_progress" | "resolved" | "closed";
  createdAt: string;
  resolvedAt?: string;
}

interface CommStats {
  totalQBRs: number;
  sentQBRs: number;
  draftQBRs: number;
  totalSurveys: number;
  completedSurveys: number;
  pendingSurveys: number;
  avgMigrationRating: number;
  avgPerformanceRating: number;
  pendingReminders: number;
  openTickets: number;
}

const phaseIcons: Record<string, any> = {
  Scale: Scale,
  Server: Server,
  Database: Database,
  Activity: Activity,
  Users: Users,
};

const CUSTOMER_SERVICE_AGREEMENT = `HALOGATE MASTER SERVICES AGREEMENT

This Master Services Agreement ("Agreement") is entered into by and between Halogate, a sole proprietorship based in Dallas, Texas ("Halogate") and the Customer organization identified in the signature block below ("Customer").

1. SERVICES
Halogate shall provide Customer with access to the Halogate Privacy Compliance Platform as described in the applicable Order Form.

2. CUSTOMER OBLIGATIONS
Customer agrees to:
- Provide accurate information for platform configuration
- Designate authorized administrators
- Ensure compliance with applicable data protection laws
- Maintain security of login credentials

3. FEES AND PAYMENT
Payment terms are as specified in the Order Form. All fees are non-refundable except as expressly stated herein.

4. DATA PROTECTION
Halogate processes personal data in accordance with its Data Processing Agreement, which is incorporated herein by reference.

5. TERM AND TERMINATION
This Agreement is effective upon signature and continues for the term specified in the Order Form.

6. LIMITATION OF LIABILITY
Halogate's liability is limited to the fees paid by Customer in the twelve months preceding the claim.

7. CONFIDENTIALITY
Each party shall maintain confidentiality of the other party's proprietary information.

By signing below, Customer agrees to the terms of this Agreement.`;

const tierColors: Record<string, string> = {
  platinum: "bg-gradient-to-r from-slate-400 to-slate-600 text-white",
  gold: "bg-gradient-to-r from-amber-400 to-amber-600 text-white",
  silver: "bg-gradient-to-r from-gray-300 to-gray-500 text-white",
  bronze: "bg-gradient-to-r from-orange-400 to-orange-600 text-white",
  free: "bg-muted text-muted-foreground",
};

const statusColors: Record<string, string> = {
  in_progress: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  completed: "bg-green-500/10 text-green-500 border-green-500/20",
  on_hold: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  cancelled: "bg-red-500/10 text-red-500 border-red-500/20",
};

function CommStatCard({ title, value, icon: Icon, description }: { title: string; value: string | number; icon: React.ElementType; description?: string }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold" data-testid={`text-stat-${title.toLowerCase().replace(/\s+/g, "-")}`}>{value}</div>
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
      </CardContent>
    </Card>
  );
}

function TrendIcon({ trend }: { trend?: "up" | "down" | "stable" }) {
  if (trend === "up") return <TrendingUp className="h-4 w-4 text-green-500" />;
  if (trend === "down") return <TrendingDown className="h-4 w-4 text-red-500" />;
  return <Minus className="h-4 w-4 text-muted-foreground" />;
}

function QBRStatusBadge({ status }: { status: QBRReport["status"] }) {
  const variants: Record<QBRReport["status"], { variant: "default" | "secondary" | "outline"; label: string }> = {
    draft: { variant: "secondary", label: "Draft" },
    sent: { variant: "default", label: "Sent" },
    viewed: { variant: "outline", label: "Viewed" },
  };
  const { variant, label } = variants[status];
  return <Badge variant={variant}>{label}</Badge>;
}

function SurveyStatusBadge({ status }: { status: PostOnboardingSurvey["status"] }) {
  const variants: Record<PostOnboardingSurvey["status"], { variant: "default" | "secondary" | "outline" | "destructive"; label: string }> = {
    scheduled: { variant: "secondary", label: "Scheduled" },
    sent: { variant: "default", label: "Sent" },
    completed: { variant: "outline", label: "Completed" },
    expired: { variant: "destructive", label: "Expired" },
  };
  const { variant, label } = variants[status];
  return <Badge variant={variant}>{label}</Badge>;
}

function ReminderTypeBadge({ type }: { type: CommunicationReminder["type"] }) {
  const config: Record<CommunicationReminder["type"], { label: string; className: string }> = {
    qbr: { label: "QBR", className: "bg-blue-500/10 text-blue-600 dark:text-blue-400" },
    survey: { label: "Survey", className: "bg-purple-500/10 text-purple-600 dark:text-purple-400" },
    check_in: { label: "Check-in", className: "bg-green-500/10 text-green-600 dark:text-green-400" },
    renewal: { label: "Renewal", className: "bg-orange-500/10 text-orange-600 dark:text-orange-400" },
  };
  const { label, className } = config[type];
  return <Badge className={className}>{label}</Badge>;
}

function TicketPriorityBadge({ priority }: { priority: AutomationTicket["priority"] }) {
  const config: Record<AutomationTicket["priority"], { className: string }> = {
    low: { className: "bg-slate-500/10 text-slate-600 dark:text-slate-400" },
    medium: { className: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400" },
    high: { className: "bg-orange-500/10 text-orange-600 dark:text-orange-400" },
    critical: { className: "bg-red-500/10 text-red-600 dark:text-red-400" },
  };
  return <Badge className={config[priority].className}>{priority}</Badge>;
}

function TicketStatusBadge({ status }: { status: AutomationTicket["status"] }) {
  const config: Record<AutomationTicket["status"], { variant: "default" | "secondary" | "outline"; label: string }> = {
    open: { variant: "default", label: "Open" },
    in_progress: { variant: "secondary", label: "In Progress" },
    resolved: { variant: "outline", label: "Resolved" },
    closed: { variant: "outline", label: "Closed" },
  };
  const { variant, label } = config[status];
  return <Badge variant={variant}>{label}</Badge>;
}

export default function ClientOnboarding() {
  const { toast } = useToast();
  const [selectedOnboarding, setSelectedOnboarding] = useState<ClientOnboarding | null>(null);
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [showPostMortemDialog, setShowPostMortemDialog] = useState(false);
  const [activePhase, setActivePhase] = useState<string | null>(null);
  const [automatingTask, setAutomatingTask] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("workflow");
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [processingInvitationId, setProcessingInvitationId] = useState<string | null>(null);
  const [sourceFilter, setSourceFilter] = useState<"all" | "direct" | "partner">("all");

  const [selectedQBR, setSelectedQBR] = useState<QBRReport | null>(null);
  const [selectedSurvey, setSelectedSurvey] = useState<PostOnboardingSurvey | null>(null);
  const [newQBRDialogOpen, setNewQBRDialogOpen] = useState(false);
  const [newQBRClient, setNewQBRClient] = useState({ clientId: "", clientName: "" });
  const [esignModalOpen, setEsignModalOpen] = useState(false);

  const [newInvite, setNewInvite] = useState({
    orgProfileId: "",
    email: "",
    firstName: "",
    lastName: "",
    role: "viewer" as string,
    notes: "",
  });

  const [newClient, setNewClient] = useState({
    clientName: "",
    clientEmail: "",
    slaTier: "silver" as const,
    region: "us-east",
    contractValue: 0,
    notes: "",
    source: "direct" as "direct" | "partner",
    partnerName: "",
  });

  const [postMortem, setPostMortem] = useState({
    performanceCheck: true,
    supportCheck: true,
    legalCheck: true,
    notes: "",
  });

  const { data: stats } = useQuery<OnboardingStats>({
    queryKey: ["/api/platform/onboarding/stats"],
  });

  const { data: phases } = useQuery<OnboardingPhase[]>({
    queryKey: ["/api/platform/onboarding/phases"],
  });

  const { data: onboardings, isLoading } = useQuery<ClientOnboarding[]>({
    queryKey: ["/api/platform/onboarding/clients"],
  });

  const { data: slaTiers } = useQuery<Record<string, any>>({
    queryKey: ["/api/platform/onboarding/sla-tiers"],
  });

  const { data: regions } = useQuery<Record<string, any>>({
    queryKey: ["/api/platform/onboarding/regions"],
  });

  const { data: invitations, isLoading: invitationsLoading } = useQuery<ClientInvitation[]>({
    queryKey: ["/api/invitations"],
    enabled: activeTab === "invitations",
  });

  const { data: orgProfiles } = useQuery<{ id: string; name: string }[]>({
    queryKey: ["/api/org-profiles"],
    enabled: activeTab === "invitations",
  });

  const { data: commStats } = useQuery<CommStats>({
    queryKey: ["/api/platform/communications/stats"],
    enabled: activeTab === "qbr-reports" || activeTab === "surveys" || activeTab === "reminders",
  });

  const { data: qbrs = [], isLoading: qbrsLoading } = useQuery<QBRReport[]>({
    queryKey: ["/api/platform/communications/qbrs"],
    enabled: activeTab === "qbr-reports",
  });

  const { data: surveys = [], isLoading: surveysLoading } = useQuery<PostOnboardingSurvey[]>({
    queryKey: ["/api/platform/communications/surveys"],
    enabled: activeTab === "surveys",
  });

  const { data: reminders = [], isLoading: remindersLoading } = useQuery<CommunicationReminder[]>({
    queryKey: ["/api/platform/communications/reminders"],
    enabled: activeTab === "reminders",
  });

  const { data: tickets = [], isLoading: ticketsLoading } = useQuery<AutomationTicket[]>({
    queryKey: ["/api/platform/communications/tickets"],
    enabled: activeTab === "reminders",
  });

  const createInviteMutation = useMutation({
    mutationFn: async (data: typeof newInvite) => {
      const res = await apiRequest("POST", "/api/invitations", data);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/invitations"] });
      setShowInviteDialog(false);
      setNewInvite({ orgProfileId: "", email: "", firstName: "", lastName: "", role: "viewer", notes: "" });
      const inviteUrl = `${window.location.origin}/activate?token=${data.token}`;
      toast({ 
        title: "Invitation Created", 
        description: "Copy the invitation link to share with the user." 
      });
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to Create Invitation", 
        description: error.message || "Could not create invitation", 
        variant: "destructive" 
      });
    },
  });

  const revokeInviteMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason?: string }) => {
      const res = await apiRequest("POST", `/api/invitations/${id}/revoke`, { reason });
      return res.json();
    },
    onSuccess: () => {
      setProcessingInvitationId(null);
      queryClient.invalidateQueries({ queryKey: ["/api/invitations"] });
      toast({ title: "Invitation Revoked", description: "The invitation is no longer valid." });
    },
    onError: () => {
      setProcessingInvitationId(null);
    },
  });

  const resendInviteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("POST", `/api/invitations/${id}/resend`);
      return res.json();
    },
    onSuccess: (data) => {
      setProcessingInvitationId(null);
      queryClient.invalidateQueries({ queryKey: ["/api/invitations"] });
      toast({ 
        title: "Invitation Resent", 
        description: "A new token has been generated with extended expiration." 
      });
    },
    onError: () => {
      setProcessingInvitationId(null);
    },
  });

  const copyInviteLink = (token: string) => {
    const url = `${window.location.origin}/activate?token=${token}`;
    navigator.clipboard.writeText(url);
    toast({ title: "Link Copied", description: "Invitation link copied to clipboard." });
  };

  const createMutation = useMutation({
    mutationFn: async (data: typeof newClient) => {
      const res = await apiRequest("POST", "/api/platform/onboarding/clients", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/onboarding/clients"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/onboarding/stats"] });
      setShowNewDialog(false);
      setNewClient({ clientName: "", clientEmail: "", slaTier: "silver", region: "us-east", contractValue: 0, notes: "", source: "direct", partnerName: "" });
      toast({ title: "Onboarding Created", description: "New client onboarding has been initiated" });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ onboardingId, taskId, completed }: { onboardingId: string; taskId: string; completed: boolean }) => {
      const res = await apiRequest("PATCH", `/api/platform/onboarding/clients/${onboardingId}/tasks/${taskId}`, { completed });
      return res.json() as Promise<ClientOnboarding>;
    },
    onSuccess: (data: ClientOnboarding) => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/onboarding/clients"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/onboarding/stats"] });
      setSelectedOnboarding(data);
    },
  });

  const automateTaskMutation = useMutation({
    mutationFn: async ({ onboardingId, taskId }: { onboardingId: string; taskId: string }) => {
      const res = await apiRequest("POST", `/api/platform/onboarding/clients/${onboardingId}/tasks/${taskId}/automate`);
      return res.json() as Promise<{ success: boolean; output: string; onboarding: ClientOnboarding }>;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/onboarding/clients"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/onboarding/stats"] });
      setSelectedOnboarding(result.onboarding);
      setAutomatingTask(null);
      toast({
        title: result.success ? "Automation Complete" : "Automation Failed",
        description: result.output,
        variant: result.success ? "default" : "destructive",
      });
    },
    onError: () => {
      setAutomatingTask(null);
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ onboardingId, status }: { onboardingId: string; status: string }) => {
      const res = await apiRequest("PATCH", `/api/platform/onboarding/clients/${onboardingId}/status`, { status });
      return res.json() as Promise<ClientOnboarding>;
    },
    onSuccess: (data: ClientOnboarding) => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/onboarding/clients"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/onboarding/stats"] });
      setSelectedOnboarding(data);
      toast({ title: "Status Updated", description: `Onboarding status changed to ${data.status}` });
    },
  });

  const postMortemMutation = useMutation({
    mutationFn: async ({ onboardingId, results }: { onboardingId: string; results: typeof postMortem }) => {
      const res = await apiRequest("POST", `/api/platform/onboarding/clients/${onboardingId}/post-mortem`, results);
      return res.json() as Promise<ClientOnboarding>;
    },
    onSuccess: (data: ClientOnboarding) => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/onboarding/clients"] });
      setSelectedOnboarding(data);
      setShowPostMortemDialog(false);
      toast({ title: "Post-Mortem Complete", description: "Onboarding audit has been recorded" });
    },
  });

  const generateQBRMutation = useMutation({
    mutationFn: (data: { clientId: string; clientName: string }) =>
      apiRequest("POST", "/api/platform/communications/qbrs", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/qbrs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/stats"] });
      setNewQBRDialogOpen(false);
      setNewQBRClient({ clientId: "", clientName: "" });
      toast({ title: "QBR Generated", description: "Quarterly Business Review has been created as a draft." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to generate QBR", variant: "destructive" });
    },
  });

  const sendQBRMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest("PATCH", `/api/platform/communications/qbrs/${id}/status`, { status: "sent" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/qbrs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/stats"] });
      toast({ title: "QBR Sent", description: "Quarterly Business Review has been sent to the client." });
    },
  });

  const sendSurveyMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest("POST", `/api/platform/communications/surveys/${id}/send`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/surveys"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/stats"] });
      toast({ title: "Survey Sent", description: "Post-onboarding survey has been sent to the client." });
    },
  });

  const dismissReminderMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest("PATCH", `/api/platform/communications/reminders/${id}`, { status: "dismissed" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/reminders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/stats"] });
      toast({ title: "Reminder Dismissed" });
    },
  });

  const updateTicketMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: AutomationTicket["status"] }) =>
      apiRequest("PATCH", `/api/platform/communications/tickets/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/tickets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/stats"] });
      toast({ title: "Ticket Updated" });
    },
  });

  const handleDownloadQBR = async (id: string) => {
    try {
      const response = await fetch(`/api/platform/communications/qbrs/${id}/download`, { credentials: "include" });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `qbr_${id}.txt`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast({ title: "QBR Downloaded" });
    } catch {
      toast({ title: "Download Failed", variant: "destructive" });
    }
  };

  const getPhaseProgress = (onboarding: ClientOnboarding): number => {
    const totalTasks = onboarding.phases.reduce((sum, p) => sum + p.tasks.length, 0);
    const completedTasks = onboarding.phases.reduce((sum, p) => sum + p.tasks.filter(t => t.completed).length, 0);
    return totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  };

  const getPhaseIcon = (iconName: string) => {
    const Icon = phaseIcons[iconName] || Circle;
    return Icon;
  };

  const downloadScript = async (onboardingId: string) => {
    try {
      const response = await fetch(`/api/platform/onboarding/clients/${onboardingId}/script`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `provision_tenant_${onboardingId}.py`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast({ title: "Script Downloaded", description: "Provisioning script has been downloaded" });
    } catch (error) {
      toast({ title: "Download Failed", description: "Could not download script", variant: "destructive" });
    }
  };

  const invitationStatusColors: Record<string, string> = {
    pending: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
    accepted: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
    expired: "bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20",
    revoked: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
  };

  const roleLabels: Record<string, string> = {
    admin: "Administrator",
    compliance_officer: "Compliance Officer",
    auditor: "Auditor",
    viewer: "Viewer",
  };

  const upcomingReminders = reminders.filter(r => r.status === "pending");

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="p-6 border-b bg-background">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-onboarding-title">Client Access Management</h1>
            <p className="text-muted-foreground">Provision access, manage onboarding workflows, and maintain client relationships</p>
            <div className="flex items-center gap-2 mt-2">
              <Badge 
                variant={sourceFilter === "all" ? "default" : "outline"} 
                className="cursor-pointer"
                onClick={() => setSourceFilter("all")}
                data-testid="filter-source-all"
              >
                All Clients
              </Badge>
              <Badge 
                variant={sourceFilter === "direct" ? "default" : "outline"} 
                className="cursor-pointer"
                onClick={() => setSourceFilter("direct")}
                data-testid="filter-source-direct"
              >
                <Building2 className="h-3 w-3 mr-1" />
                Direct Sales
              </Badge>
              <Badge 
                variant={sourceFilter === "partner" ? "default" : "outline"} 
                className="cursor-pointer"
                onClick={() => setSourceFilter("partner")}
                data-testid="filter-source-partner"
              >
                <Users className="h-3 w-3 mr-1" />
                Partner Referred
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-auto">
              <TabsList data-testid="tabs-mode">
                <TabsTrigger value="workflow" data-testid="tab-workflow">
                  <PlayCircle className="w-4 h-4 mr-2" />
                  Workflow
                </TabsTrigger>
                <TabsTrigger value="onboarding" data-testid="tab-onboarding">
                  <ClipboardCheck className="w-4 h-4 mr-2" />
                  Checklists
                </TabsTrigger>
                <TabsTrigger value="invitations" data-testid="tab-invitations">
                  <Mail className="w-4 h-4 mr-2" />
                  Invitations
                </TabsTrigger>
                <TabsTrigger value="qbr-reports" data-testid="tab-qbr-reports">
                  <FileText className="w-4 h-4 mr-2" />
                  QBR Reports
                </TabsTrigger>
                <TabsTrigger value="surveys" data-testid="tab-surveys">
                  <ClipboardList className="w-4 h-4 mr-2" />
                  Surveys
                </TabsTrigger>
                <TabsTrigger value="reminders" data-testid="tab-reminders">
                  <Bell className="w-4 h-4 mr-2" />
                  Reminders
                </TabsTrigger>
              </TabsList>
            </Tabs>
            {activeTab === "onboarding" && (
              <Dialog open={showNewDialog} onOpenChange={setShowNewDialog}>
                <DialogTrigger asChild>
                  <Button data-testid="button-new-onboarding">
                    <Plus className="w-4 h-4 mr-2" />
                    New Onboarding
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Start New Client Onboarding</DialogTitle>
                    <DialogDescription>Initialize onboarding workflow for a new tenant</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Client Name</Label>
                      <Input
                        data-testid="input-client-name"
                        value={newClient.clientName}
                        onChange={e => setNewClient({ ...newClient, clientName: e.target.value })}
                        placeholder="Acme Corporation"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Client Email</Label>
                      <Input
                        data-testid="input-client-email"
                        type="email"
                        value={newClient.clientEmail}
                        onChange={e => setNewClient({ ...newClient, clientEmail: e.target.value })}
                        placeholder="ops@acme.com"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>SLA Tier</Label>
                        <Select
                          value={newClient.slaTier}
                          onValueChange={v => setNewClient({ ...newClient, slaTier: v as any })}
                        >
                          <SelectTrigger data-testid="select-sla-tier">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="platinum">Platinum</SelectItem>
                            <SelectItem value="gold">Gold</SelectItem>
                            <SelectItem value="silver">Silver</SelectItem>
                            <SelectItem value="bronze">Bronze</SelectItem>
                            <SelectItem value="free">Free</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Region</Label>
                        <Select
                          value={newClient.region}
                          onValueChange={v => setNewClient({ ...newClient, region: v })}
                        >
                          <SelectTrigger data-testid="select-region">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {regions && Object.entries(regions).map(([key, config]: [string, any]) => (
                              <SelectItem key={key} value={key}>{config.datacenter}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Contract Value (Annual)</Label>
                      <Input
                        data-testid="input-contract-value"
                        type="number"
                        value={newClient.contractValue}
                        onChange={e => setNewClient({ ...newClient, contractValue: parseInt(e.target.value) || 0 })}
                        placeholder="50000"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Client Source</Label>
                      <Select
                        value={newClient.source}
                        onValueChange={v => setNewClient({ ...newClient, source: v as "direct" | "partner" })}
                      >
                        <SelectTrigger data-testid="select-source">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="direct">Direct Sale</SelectItem>
                          <SelectItem value="partner">Partner Referred</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {newClient.source === "partner" && (
                      <div className="space-y-2">
                        <Label>Referring Partner</Label>
                        <Input
                          data-testid="input-partner-name"
                          value={newClient.partnerName}
                          onChange={e => setNewClient({ ...newClient, partnerName: e.target.value })}
                          placeholder="Partner company name"
                        />
                      </div>
                    )}
                    <div className="space-y-2">
                      <Label>Notes</Label>
                      <Textarea
                        data-testid="input-notes"
                        value={newClient.notes}
                        onChange={e => setNewClient({ ...newClient, notes: e.target.value })}
                        placeholder="Special requirements or notes..."
                        rows={3}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setShowNewDialog(false)}>Cancel</Button>
                    <Button
                      data-testid="button-create-onboarding"
                      onClick={() => createMutation.mutate(newClient)}
                      disabled={!newClient.clientName || !newClient.clientEmail || createMutation.isPending}
                    >
                      {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      Start Onboarding
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
            {activeTab === "qbr-reports" && (
              <Dialog open={newQBRDialogOpen} onOpenChange={setNewQBRDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-new-qbr">
                    <Plus className="h-4 w-4 mr-2" />
                    Generate QBR
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Generate Quarterly Business Review</DialogTitle>
                    <DialogDescription>
                      Create a new QBR report for a client. Data will be pulled from Morning Pulse metrics.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="clientId">Client ID</Label>
                      <Input
                        id="clientId"
                        value={newQBRClient.clientId}
                        onChange={(e) => setNewQBRClient({ ...newQBRClient, clientId: e.target.value })}
                        placeholder="e.g., onb-001"
                        data-testid="input-qbr-client-id"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="clientName">Client Name</Label>
                      <Input
                        id="clientName"
                        value={newQBRClient.clientName}
                        onChange={(e) => setNewQBRClient({ ...newQBRClient, clientName: e.target.value })}
                        placeholder="e.g., Acme Corporation"
                        data-testid="input-qbr-client-name"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setNewQBRDialogOpen(false)} data-testid="button-cancel-qbr">Cancel</Button>
                    <Button
                      onClick={() => generateQBRMutation.mutate(newQBRClient)}
                      disabled={!newQBRClient.clientId || !newQBRClient.clientName || generateQBRMutation.isPending}
                      data-testid="button-generate-qbr"
                    >
                      {generateQBRMutation.isPending ? "Generating..." : "Generate QBR"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>
      </div>

      {activeTab === "workflow" && (
        <div className="flex-1 overflow-auto p-6">
          <OnboardingWorkflow />
        </div>
      )}

      {activeTab === "invitations" ? (
        <div className="flex-1 overflow-auto p-6 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">Client Invitations</h2>
              <p className="text-sm text-muted-foreground">Invite team members to access the client portal</p>
            </div>
            <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
              <DialogTrigger asChild>
                <Button data-testid="button-new-invite">
                  <Plus className="w-4 h-4 mr-2" />
                  New Invitation
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Invitation</DialogTitle>
                  <DialogDescription>
                    Send an invitation link to grant portal access
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Organization</Label>
                    <Select
                      value={newInvite.orgProfileId}
                      onValueChange={v => setNewInvite({ ...newInvite, orgProfileId: v })}
                    >
                      <SelectTrigger data-testid="select-org">
                        <SelectValue placeholder="Select organization" />
                      </SelectTrigger>
                      <SelectContent>
                        {orgProfiles?.map(org => (
                          <SelectItem key={org.id} value={org.id}>{org.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>First Name</Label>
                      <Input
                        data-testid="input-first-name"
                        value={newInvite.firstName}
                        onChange={e => setNewInvite({ ...newInvite, firstName: e.target.value })}
                        placeholder="John"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Last Name</Label>
                      <Input
                        data-testid="input-last-name"
                        value={newInvite.lastName}
                        onChange={e => setNewInvite({ ...newInvite, lastName: e.target.value })}
                        placeholder="Doe"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Email Address</Label>
                    <Input
                      data-testid="input-invite-email"
                      type="email"
                      value={newInvite.email}
                      onChange={e => setNewInvite({ ...newInvite, email: e.target.value })}
                      placeholder="john@company.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Role</Label>
                    <Select
                      value={newInvite.role}
                      onValueChange={v => setNewInvite({ ...newInvite, role: v })}
                    >
                      <SelectTrigger data-testid="select-role">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Administrator</SelectItem>
                        <SelectItem value="compliance_officer">Compliance Officer</SelectItem>
                        <SelectItem value="auditor">Auditor</SelectItem>
                        <SelectItem value="viewer">Viewer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Notes (Optional)</Label>
                    <Textarea
                      data-testid="input-invite-notes"
                      value={newInvite.notes}
                      onChange={e => setNewInvite({ ...newInvite, notes: e.target.value })}
                      placeholder="Internal notes about this invitation..."
                      rows={2}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowInviteDialog(false)}>Cancel</Button>
                  <Button
                    data-testid="button-send-invite"
                    onClick={() => createInviteMutation.mutate(newInvite)}
                    disabled={!newInvite.email || !newInvite.orgProfileId || createInviteMutation.isPending}
                  >
                    {createInviteMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Create Invitation
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {invitationsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : !invitations || invitations.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center">
                <Mail className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="font-medium mb-1">No Invitations Yet</h3>
                <p className="text-sm text-muted-foreground mb-4">Create your first invitation to grant portal access</p>
                <Button variant="outline" onClick={() => setShowInviteDialog(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Invitation
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {invitations.map(invitation => {
                const isExpired = new Date(invitation.expiresAt) < new Date();
                const effectiveStatus = invitation.status === "pending" && isExpired ? "expired" : invitation.status;
                
                return (
                  <Card key={invitation.id} data-testid={`card-invitation-${invitation.id}`}>
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Shield className="w-4 h-4 text-muted-foreground" />
                          <CardTitle className="text-base">{invitation.email}</CardTitle>
                        </div>
                        <Badge variant="outline" className={invitationStatusColors[effectiveStatus]}>
                          {effectiveStatus}
                        </Badge>
                      </div>
                      {(invitation.firstName || invitation.lastName) && (
                        <CardDescription>
                          {invitation.firstName} {invitation.lastName}
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Role</span>
                        <Badge variant="secondary">{roleLabels[invitation.role] || invitation.role}</Badge>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Created</span>
                        <span>{format(new Date(invitation.createdAt), "MMM d, yyyy")}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Expires</span>
                        <span className={isExpired ? "text-red-500" : ""}>
                          {format(new Date(invitation.expiresAt), "MMM d, yyyy")}
                        </span>
                      </div>
                      {invitation.notes && (
                        <div className="text-xs text-muted-foreground bg-muted p-2 rounded">
                          {invitation.notes}
                        </div>
                      )}
                      <Separator />
                      <div className="flex items-center gap-2 flex-wrap">
                        {invitation.status === "pending" && !isExpired && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => copyInviteLink(invitation.token)}
                              data-testid={`button-copy-${invitation.id}`}
                            >
                              <Copy className="w-4 h-4 mr-1" />
                              Copy Link
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-500"
                              onClick={() => {
                                setProcessingInvitationId(invitation.id);
                                revokeInviteMutation.mutate({ id: invitation.id });
                              }}
                              disabled={processingInvitationId === invitation.id}
                              data-testid={`button-revoke-${invitation.id}`}
                            >
                              {processingInvitationId === invitation.id ? (
                                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                              ) : (
                                <Trash2 className="w-4 h-4 mr-1" />
                              )}
                              Revoke
                            </Button>
                          </>
                        )}
                        {(invitation.status === "expired" || (invitation.status === "pending" && isExpired)) && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setProcessingInvitationId(invitation.id);
                              resendInviteMutation.mutate(invitation.id);
                            }}
                            disabled={processingInvitationId === invitation.id}
                            data-testid={`button-resend-${invitation.id}`}
                          >
                            {processingInvitationId === invitation.id ? (
                              <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                            ) : (
                              <RotateCcw className="w-4 h-4 mr-1" />
                            )}
                            Resend
                          </Button>
                        )}
                        {invitation.status === "revoked" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setProcessingInvitationId(invitation.id);
                              resendInviteMutation.mutate(invitation.id);
                            }}
                            disabled={processingInvitationId === invitation.id}
                            data-testid={`button-reinvite-${invitation.id}`}
                          >
                            {processingInvitationId === invitation.id ? (
                              <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                            ) : (
                              <Send className="w-4 h-4 mr-1" />
                            )}
                            Re-invite
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      ) : activeTab === "qbr-reports" ? (
        <div className="flex-1 overflow-auto p-6 space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <CommStatCard
              title="QBRs Sent"
              value={commStats?.sentQBRs ?? 0}
              icon={FileText}
              description={`${commStats?.draftQBRs ?? 0} drafts pending`}
            />
            <CommStatCard
              title="Surveys Completed"
              value={commStats?.completedSurveys ?? 0}
              icon={ClipboardList}
              description={`${commStats?.pendingSurveys ?? 0} pending`}
            />
            <CommStatCard
              title="Avg Migration Rating"
              value={commStats?.avgMigrationRating ? `${commStats.avgMigrationRating}/5` : "N/A"}
              icon={Star}
            />
            <CommStatCard
              title="Upcoming Reminders"
              value={upcomingReminders.length}
              icon={Bell}
            />
            <CommStatCard
              title="Open Tickets"
              value={commStats?.openTickets ?? 0}
              icon={Ticket}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quarterly Business Reviews</CardTitle>
                <CardDescription>Prove system resilience and compliance to clients</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px] pr-4">
                  <div className="space-y-3">
                    {qbrsLoading ? (
                      <p className="text-muted-foreground">Loading...</p>
                    ) : qbrs.length === 0 ? (
                      <p className="text-muted-foreground">No QBR reports yet</p>
                    ) : (
                      qbrs.map((qbr) => (
                        <div
                          key={qbr.id}
                          className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                            selectedQBR?.id === qbr.id ? "border-primary bg-muted/50" : "hover-elevate"
                          }`}
                          onClick={() => setSelectedQBR(qbr)}
                          data-testid={`card-qbr-${qbr.id}`}
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div>
                              <p className="font-medium">{qbr.clientName}</p>
                              <p className="text-sm text-muted-foreground">
                                {qbr.quarter} {qbr.year}
                              </p>
                            </div>
                            <QBRStatusBadge status={qbr.status} />
                          </div>
                          <p className="text-xs text-muted-foreground mt-2">
                            Generated {formatDistanceToNow(new Date(qbr.generatedAt))} ago
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">QBR Preview</CardTitle>
                <CardDescription>
                  {selectedQBR ? `${selectedQBR.clientName} - ${selectedQBR.quarter} ${selectedQBR.year}` : "Select a QBR to preview"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {selectedQBR ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <QBRStatusBadge status={selectedQBR.status} />
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDownloadQBR(selectedQBR.id)}
                          data-testid="button-download-qbr"
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                        {selectedQBR.status === "draft" && (
                          <Button
                            size="sm"
                            onClick={() => sendQBRMutation.mutate(selectedQBR.id)}
                            disabled={sendQBRMutation.isPending}
                            data-testid="button-send-qbr"
                          >
                            <Send className="h-4 w-4 mr-2" />
                            Send to Client
                          </Button>
                        )}
                      </div>
                    </div>

                    <Separator />

                    <ScrollArea className="h-[300px] pr-4">
                      <div className="space-y-6">
                        {Object.entries(selectedQBR?.sections ?? {}).map(([key, section]) => (
                          <div key={key}>
                            <h4 className="font-semibold mb-3">{section.title}</h4>
                            <div className="space-y-2">
                              {section.metrics.map((metric, idx) => (
                                <div key={idx} className="flex items-start justify-between gap-2 text-sm">
                                  <span className="text-muted-foreground">{metric.label}</span>
                                  <div className="flex items-center gap-2 text-right">
                                    <span className="font-medium">{metric.value}</span>
                                    {metric.trend && <TrendIcon trend={metric.trend} />}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>Select a QBR to preview its contents</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : activeTab === "surveys" ? (
        <div className="flex-1 overflow-auto p-6 space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <CommStatCard
              title="QBRs Sent"
              value={commStats?.sentQBRs ?? 0}
              icon={FileText}
              description={`${commStats?.draftQBRs ?? 0} drafts pending`}
            />
            <CommStatCard
              title="Surveys Completed"
              value={commStats?.completedSurveys ?? 0}
              icon={ClipboardList}
              description={`${commStats?.pendingSurveys ?? 0} pending`}
            />
            <CommStatCard
              title="Avg Migration Rating"
              value={commStats?.avgMigrationRating ? `${commStats.avgMigrationRating}/5` : "N/A"}
              icon={Star}
            />
            <CommStatCard
              title="Upcoming Reminders"
              value={upcomingReminders.length}
              icon={Bell}
            />
            <CommStatCard
              title="Open Tickets"
              value={commStats?.openTickets ?? 0}
              icon={Ticket}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Post-Onboarding Surveys</CardTitle>
                <CardDescription>Sent 14 days after go-live to identify friction points</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px] pr-4">
                  <div className="space-y-3">
                    {surveysLoading ? (
                      <p className="text-muted-foreground">Loading...</p>
                    ) : surveys.length === 0 ? (
                      <p className="text-muted-foreground">No surveys scheduled</p>
                    ) : (
                      surveys.map((survey) => (
                        <div
                          key={survey.id}
                          className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                            selectedSurvey?.id === survey.id ? "border-primary bg-muted/50" : "hover-elevate"
                          }`}
                          onClick={() => setSelectedSurvey(survey)}
                          data-testid={`card-survey-${survey.id}`}
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div>
                              <p className="font-medium">{survey.clientName}</p>
                              <p className="text-sm text-muted-foreground">
                                {survey.status === "scheduled" ? "Scheduled for" : "Sent"}{" "}
                                {format(new Date(survey.scheduledFor), "MMM d, yyyy")}
                              </p>
                            </div>
                            <SurveyStatusBadge status={survey.status} />
                          </div>
                          {survey.automationTicketCreated && (
                            <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                              <Ticket className="h-3 w-3" />
                              Ticket created from feedback
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Survey Details</CardTitle>
                <CardDescription>
                  {selectedSurvey ? selectedSurvey.clientName : "Select a survey to view details"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {selectedSurvey ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <SurveyStatusBadge status={selectedSurvey.status} />
                      {selectedSurvey.status === "scheduled" && (
                        <Button
                          size="sm"
                          onClick={() => sendSurveyMutation.mutate(selectedSurvey.id)}
                          disabled={sendSurveyMutation.isPending}
                          data-testid="button-send-survey"
                        >
                          <Send className="h-4 w-4 mr-2" />
                          Send Now
                        </Button>
                      )}
                    </div>

                    <Separator />

                    <div className="space-y-4">
                      <h4 className="font-semibold">4-Question Survey</h4>
                      {selectedSurvey.questions.map((q, idx) => (
                        <div key={q.id} className="p-3 rounded-lg bg-muted/50">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="outline" className="text-xs">{q.category}</Badge>
                          </div>
                          <p className="text-sm">{q.question}</p>
                          {selectedSurvey.responses && (
                            <div className="mt-2 text-sm font-medium text-primary">
                              Response: {String(selectedSurvey.responses.find(r => r.questionId === q.id)?.value ?? "No response")}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {selectedSurvey.feedbackSummary && (
                      <>
                        <Separator />
                        <div>
                          <h4 className="font-semibold mb-2">Feedback Summary</h4>
                          <p className="text-sm text-muted-foreground">{selectedSurvey.feedbackSummary}</p>
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <ClipboardList className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>Select a survey to view details</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : activeTab === "reminders" ? (
        <div className="flex-1 overflow-auto p-6 space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <CommStatCard
              title="QBRs Sent"
              value={commStats?.sentQBRs ?? 0}
              icon={FileText}
              description={`${commStats?.draftQBRs ?? 0} drafts pending`}
            />
            <CommStatCard
              title="Surveys Completed"
              value={commStats?.completedSurveys ?? 0}
              icon={ClipboardList}
              description={`${commStats?.pendingSurveys ?? 0} pending`}
            />
            <CommStatCard
              title="Avg Migration Rating"
              value={commStats?.avgMigrationRating ? `${commStats.avgMigrationRating}/5` : "N/A"}
              icon={Star}
            />
            <CommStatCard
              title="Upcoming Reminders"
              value={upcomingReminders.length}
              icon={Bell}
            />
            <CommStatCard
              title="Open Tickets"
              value={commStats?.openTickets ?? 0}
              icon={Ticket}
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Communication Reminders</CardTitle>
              <CardDescription>
                Automated reminders based on onboarding dates and client lifecycle
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {remindersLoading ? (
                  <p className="text-muted-foreground">Loading...</p>
                ) : reminders.length === 0 ? (
                  <p className="text-muted-foreground">No reminders scheduled</p>
                ) : (
                  reminders.filter(r => r.status === "pending").map((reminder) => (
                    <div
                      key={reminder.id}
                      className="p-4 rounded-lg border flex items-center justify-between gap-4 flex-wrap"
                      data-testid={`card-reminder-${reminder.id}`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-2 rounded-full bg-muted">
                          {reminder.type === "qbr" && <FileText className="h-5 w-5" />}
                          {reminder.type === "survey" && <ClipboardList className="h-5 w-5" />}
                          {reminder.type === "check_in" && <MessageSquare className="h-5 w-5" />}
                          {reminder.type === "renewal" && <RefreshCw className="h-5 w-5" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{reminder.clientName}</p>
                            <ReminderTypeBadge type={reminder.type} />
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Due {format(new Date(reminder.scheduledFor), "MMM d, yyyy")} ({formatDistanceToNow(new Date(reminder.scheduledFor))} away)
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => dismissReminderMutation.mutate(reminder.id)}
                          disabled={dismissReminderMutation.isPending}
                          data-testid={`button-dismiss-${reminder.id}`}
                        >
                          Dismiss
                        </Button>
                        <Button 
                          size="sm" 
                          data-testid={`button-action-${reminder.id}`}
                          onClick={() => {
                            if (reminder.type === "qbr") {
                              setActiveTab("qbr-reports");
                            } else if (reminder.type === "survey") {
                              setActiveTab("surveys");
                            }
                            toast({
                              title: "Navigating to Action",
                              description: `Opening ${reminder.type.replace("_", " ")} workflow for ${reminder.clientName}`,
                            });
                          }}
                        >
                          <ArrowRight className="h-4 w-4 mr-2" />
                          Take Action
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Automation Loop Tickets</CardTitle>
              <CardDescription>
                Engineering backlog items generated from QBR and survey feedback
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {ticketsLoading ? (
                  <p className="text-muted-foreground">Loading...</p>
                ) : tickets.length === 0 ? (
                  <p className="text-muted-foreground">No automation tickets</p>
                ) : (
                  tickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      className="p-4 rounded-lg border"
                      data-testid={`card-ticket-${ticket.id}`}
                    >
                      <div className="flex items-start justify-between gap-4 flex-wrap">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <p className="font-medium">{ticket.title}</p>
                            <TicketPriorityBadge priority={ticket.priority} />
                            <TicketStatusBadge status={ticket.status} />
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{ticket.description}</p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span>Client: {ticket.clientName}</span>
                            <span>Source: {ticket.sourceType.toUpperCase()}</span>
                            <span>Created {formatDistanceToNow(new Date(ticket.createdAt))} ago</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {ticket.status === "open" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateTicketMutation.mutate({ id: ticket.id, status: "in_progress" })}
                              disabled={updateTicketMutation.isPending}
                              data-testid={`button-start-${ticket.id}`}
                            >
                              Start
                            </Button>
                          )}
                          {ticket.status === "in_progress" && (
                            <Button
                              size="sm"
                              onClick={() => updateTicketMutation.mutate({ id: ticket.id, status: "resolved" })}
                              disabled={updateTicketMutation.isPending}
                              data-testid={`button-resolve-${ticket.id}`}
                            >
                              Resolve
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-muted/30 border-dashed">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <RefreshCw className="h-5 w-5" />
                The Automation Loop
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Use feedback from QBRs and surveys to continuously improve your platform:
              </p>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-red-500/10">
                    <TrendingDown className="h-5 w-5 text-red-500" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Performance Issues</p>
                    <p className="text-xs text-muted-foreground">QBR shows latency creeping up triggers a Performance Ticket</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-orange-500/10">
                    <AlertCircle className="h-5 w-5 text-orange-500" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Onboarding Friction</p>
                    <p className="text-xs text-muted-foreground">Survey shows migration difficulty triggers an Automation Ticket</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-green-500/10">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Feature Requests</p>
                    <p className="text-xs text-muted-foreground">"One Thing" answers become backlog items for future sprints</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden">
          <div className="w-80 border-r bg-muted/30 overflow-hidden flex flex-col">
            <div className="p-4 border-b">
              <h3 className="font-medium text-sm text-muted-foreground">Active Onboardings</h3>
            </div>
            <ScrollArea className="flex-1">
              <div className="p-2 space-y-2">
                {isLoading ? (
                  <div className="p-4 text-center text-muted-foreground">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Loading...
                  </div>
                ) : (() => {
                  const filteredOnboardings = onboardings?.filter(o => 
                    sourceFilter === "all" || o.source === sourceFilter || (!o.source && sourceFilter === "direct")
                  ) || [];
                  
                  return filteredOnboardings.length === 0 ? (
                    <div className="p-4 text-center text-muted-foreground">
                      {sourceFilter === "all" ? "No onboardings yet" : `No ${sourceFilter === "direct" ? "direct sale" : "partner-referred"} clients`}
                    </div>
                  ) : (
                    filteredOnboardings.map(onboarding => (
                      <Card
                        key={onboarding.id}
                        className={`cursor-pointer transition-colors hover-elevate ${selectedOnboarding?.id === onboarding.id ? "ring-2 ring-primary" : ""}`}
                        onClick={() => {
                          setSelectedOnboarding(onboarding);
                          const currentPhase = onboarding.phases.find(p => p.status === "in_progress") || onboarding.phases[0];
                          setActivePhase(currentPhase?.phaseId || null);
                        }}
                        data-testid={`card-onboarding-${onboarding.id}`}
                      >
                        <CardContent className="p-3">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="font-medium text-sm truncate">{onboarding.clientName}</div>
                            <Badge className={`text-xs ${tierColors[onboarding.slaTier]}`}>
                              {onboarding.slaTier}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2 flex-wrap">
                            <Badge variant="outline" className={statusColors[onboarding.status]}>
                              {onboarding.status.replace("_", " ")}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {onboarding.source === "partner" ? (
                                <><Users className="h-3 w-3 mr-1" />Partner</>
                              ) : (
                                <><Building2 className="h-3 w-3 mr-1" />Direct</>
                              )}
                            </Badge>
                          </div>
                          {onboarding.source === "partner" && onboarding.partnerName && (
                            <div className="text-xs text-muted-foreground mb-2">
                              via {onboarding.partnerName}
                            </div>
                          )}
                          <Progress value={getPhaseProgress(onboarding)} className="h-1.5" />
                          <div className="text-xs text-muted-foreground mt-1">
                            {getPhaseProgress(onboarding)}% complete
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  );
                })()}
              </div>
            </ScrollArea>
          </div>

          <div className="flex-1 overflow-auto">
            {selectedOnboarding ? (
              <div className="p-6 space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <h2 className="text-xl font-semibold" data-testid="text-selected-client">{selectedOnboarding.clientName}</h2>
                      <Badge className={tierColors[selectedOnboarding.slaTier]}>
                        {selectedOnboarding.slaTier.toUpperCase()}
                      </Badge>
                      <Badge variant="outline" className={statusColors[selectedOnboarding.status]}>
                        {selectedOnboarding.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground flex-wrap">
                      <span className="flex items-center gap-1">
                        {selectedOnboarding.source === "partner" ? (
                          <><Users className="w-4 h-4" />Partner Referred</>
                        ) : (
                          <><Building2 className="w-4 h-4" />Direct Sale</>
                        )}
                        {selectedOnboarding.partnerName && ` (${selectedOnboarding.partnerName})`}
                      </span>
                      <span className="flex items-center gap-1">
                        <Globe className="w-4 h-4" />
                        {regions?.[selectedOnboarding.region]?.datacenter || selectedOnboarding.region}
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        ${selectedOnboarding.contractValue.toLocaleString()}/yr
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        Started {formatDistanceToNow(new Date(selectedOnboarding.startedAt), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEsignModalOpen(true)}
                      data-testid="button-send-agreement"
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      Send Agreement
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadScript(selectedOnboarding.id)}
                      data-testid="button-download-script"
                    >
                      <FileCode className="w-4 h-4 mr-2" />
                      Get Script
                    </Button>
                    {selectedOnboarding.status === "in_progress" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateStatusMutation.mutate({ onboardingId: selectedOnboarding.id, status: "on_hold" })}
                        data-testid="button-pause"
                      >
                        <Pause className="w-4 h-4 mr-2" />
                        Pause
                      </Button>
                    )}
                    {selectedOnboarding.status === "on_hold" && (
                      <Button
                        size="sm"
                        onClick={() => updateStatusMutation.mutate({ onboardingId: selectedOnboarding.id, status: "in_progress" })}
                        data-testid="button-resume"
                      >
                        <PlayCircle className="w-4 h-4 mr-2" />
                        Resume
                      </Button>
                    )}
                    {selectedOnboarding.status === "completed" && selectedOnboarding.postMortemScheduled && !selectedOnboarding.postMortemCompleted && (
                      <Dialog open={showPostMortemDialog} onOpenChange={setShowPostMortemDialog}>
                        <DialogTrigger asChild>
                          <Button size="sm" data-testid="button-post-mortem">
                            <ClipboardCheck className="w-4 h-4 mr-2" />
                            Run Post-Mortem
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>7-Day Onboarding Post-Mortem</DialogTitle>
                            <DialogDescription>Quick audit to verify successful onboarding</DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <div className="flex items-center gap-3 p-3 bg-muted rounded-md">
                              <Checkbox
                                checked={postMortem.performanceCheck}
                                onCheckedChange={checked => setPostMortem({ ...postMortem, performanceCheck: !!checked })}
                                data-testid="checkbox-performance"
                              />
                              <div>
                                <div className="font-medium text-sm">Performance Check</div>
                                <div className="text-xs text-muted-foreground">No "Noisy Neighbor" alerts for others?</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-muted rounded-md">
                              <Checkbox
                                checked={postMortem.supportCheck}
                                onCheckedChange={checked => setPostMortem({ ...postMortem, supportCheck: !!checked })}
                                data-testid="checkbox-support"
                              />
                              <div>
                                <div className="font-medium text-sm">Support Check</div>
                                <div className="text-xs text-muted-foreground">Less than 5 tickets in first week?</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-muted rounded-md">
                              <Checkbox
                                checked={postMortem.legalCheck}
                                onCheckedChange={checked => setPostMortem({ ...postMortem, legalCheck: !!checked })}
                                data-testid="checkbox-legal"
                              />
                              <div>
                                <div className="font-medium text-sm">Legal Check</div>
                                <div className="text-xs text-muted-foreground">Billing reflects MSA SLA tier?</div>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <Label>Notes</Label>
                              <Textarea
                                value={postMortem.notes}
                                onChange={e => setPostMortem({ ...postMortem, notes: e.target.value })}
                                placeholder="Any observations or action items..."
                                rows={3}
                                data-testid="input-postmortem-notes"
                              />
                            </div>
                          </div>
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setShowPostMortemDialog(false)}>Cancel</Button>
                            <Button
                              onClick={() => postMortemMutation.mutate({ onboardingId: selectedOnboarding.id, results: postMortem })}
                              disabled={postMortemMutation.isPending}
                              data-testid="button-submit-postmortem"
                            >
                              {postMortemMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                              Complete Audit
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    )}
                  </div>
                </div>

                <Card className="bg-blue-500/5 border-blue-500/20">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <Zap className="w-5 h-5 text-blue-500 mt-0.5" />
                      <div>
                        <div className="font-medium text-sm">Lean Team Automation Tip</div>
                        <div className="text-sm text-muted-foreground">
                          Phase 2 and Phase 4 should be a single script. Run{" "}
                          <code className="bg-muted px-1 py-0.5 rounded text-xs">
                            python provision_tenant.py --name "{selectedOnboarding.clientName}" --tier "{selectedOnboarding.slaTier}"
                          </code>{" "}
                          to automate database, encryption, and monitoring setup.
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="flex items-center gap-1 overflow-x-auto pb-2">
                  {phases?.map((phase, idx) => {
                    const phaseProgress = selectedOnboarding.phases.find(p => p.phaseId === phase.id);
                    const Icon = getPhaseIcon(phase.icon);
                    const isActive = activePhase === phase.id;
                    const isCompleted = phaseProgress?.status === "completed";
                    const isInProgress = phaseProgress?.status === "in_progress";
                    
                    return (
                      <div key={phase.id} className="flex items-center">
                        <button
                          onClick={() => setActivePhase(phase.id)}
                          className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                            isActive 
                              ? "bg-primary text-primary-foreground" 
                              : isCompleted 
                                ? "bg-green-500/10 text-green-600 dark:text-green-400" 
                                : isInProgress
                                  ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                                  : "bg-muted text-muted-foreground"
                          }`}
                          data-testid={`button-phase-${phase.id}`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : isInProgress ? (
                            <RefreshCw className="w-4 h-4" />
                          ) : (
                            <Circle className="w-4 h-4" />
                          )}
                          <span className="text-sm font-medium whitespace-nowrap">{phase.shortName}</span>
                        </button>
                        {idx < (phases?.length || 0) - 1 && (
                          <ChevronRight className="w-4 h-4 text-muted-foreground mx-1" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {activePhase && phases && (
                  <div className="space-y-4">
                    {phases
                      .filter(p => p.id === activePhase)
                      .map(phase => {
                        const phaseProgress = selectedOnboarding.phases.find(p => p.phaseId === phase.id);
                        const Icon = getPhaseIcon(phase.icon);
                        
                        return (
                          <Card key={phase.id}>
                            <CardHeader>
                              <div className="flex items-center gap-3">
                                <div className="p-2 bg-primary/10 rounded-md">
                                  <Icon className="w-5 h-5 text-primary" />
                                </div>
                                <div>
                                  <CardTitle className="text-lg">{phase.name}</CardTitle>
                                  <CardDescription>{phase.description}</CardDescription>
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent>
                              <div className="space-y-3">
                                {phase.tasks.map(task => {
                                  const taskProgress = phaseProgress?.tasks.find(t => t.taskId === task.id);
                                  const isCompleted = taskProgress?.completed;
                                  const isAutomating = automatingTask === task.id;
                                  
                                  return (
                                    <div
                                      key={task.id}
                                      className={`p-4 rounded-md border ${isCompleted ? "bg-green-500/5 border-green-500/20" : "bg-muted/50"}`}
                                    >
                                      <div className="flex items-start gap-3">
                                        <Checkbox
                                          checked={isCompleted}
                                          onCheckedChange={checked => {
                                            updateTaskMutation.mutate({
                                              onboardingId: selectedOnboarding.id,
                                              taskId: task.id,
                                              completed: !!checked,
                                            });
                                          }}
                                          disabled={updateTaskMutation.isPending}
                                          data-testid={`checkbox-task-${task.id}`}
                                        />
                                        <div className="flex-1 min-w-0">
                                          <div className="flex items-center gap-2 flex-wrap">
                                            <span className={`font-medium text-sm ${isCompleted ? "line-through text-muted-foreground" : ""}`}>
                                              {task.title}
                                            </span>
                                            {task.required && (
                                              <Badge variant="outline" className="text-xs">Required</Badge>
                                            )}
                                            {task.automatable && (
                                              <Badge className="text-xs bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                                                <Zap className="w-3 h-3 mr-1" />
                                                Automatable
                                              </Badge>
                                            )}
                                          </div>
                                          <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
                                          
                                          {taskProgress?.automationResult && (
                                            <div className={`mt-2 p-2 rounded text-xs ${
                                              taskProgress.automationResult.success 
                                                ? "bg-green-500/10 text-green-600 dark:text-green-400" 
                                                : "bg-red-500/10 text-red-600 dark:text-red-400"
                                            }`}>
                                              {taskProgress.automationResult.success ? (
                                                <CheckCheck className="w-3 h-3 inline mr-1" />
                                              ) : (
                                                <XCircle className="w-3 h-3 inline mr-1" />
                                              )}
                                              {taskProgress.automationResult.output}
                                            </div>
                                          )}
                                          
                                          {isCompleted && taskProgress?.completedAt && (
                                            <div className="text-xs text-muted-foreground mt-2">
                                              Completed {format(new Date(taskProgress.completedAt), "MMM d, yyyy 'at' h:mm a")} by {taskProgress.completedBy}
                                            </div>
                                          )}
                                        </div>
                                        
                                        {task.automatable && !isCompleted && (
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => {
                                              setAutomatingTask(task.id);
                                              automateTaskMutation.mutate({
                                                onboardingId: selectedOnboarding.id,
                                                taskId: task.id,
                                              });
                                            }}
                                            disabled={isAutomating || automateTaskMutation.isPending}
                                            data-testid={`button-automate-${task.id}`}
                                          >
                                            {isAutomating ? (
                                              <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : (
                                              <>
                                                <Zap className="w-4 h-4 mr-1" />
                                                Auto
                                              </>
                                            )}
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <h3 className="font-medium mb-1">Select a Client</h3>
                  <p className="text-sm">Choose an onboarding from the list to view details</p>
                </div>
              </div>
            )}
          </div>

          <div className="w-80 border-l bg-muted/30 overflow-hidden flex flex-col">
            <div className="p-4 border-b">
              <h3 className="font-medium text-sm text-muted-foreground">Master Onboarding Checklist</h3>
            </div>
            <ScrollArea className="flex-1">
              <WorkflowChecklist />
            </ScrollArea>
          </div>
        </div>
      )}

      {selectedOnboarding && (
        <ESignModal
          open={esignModalOpen}
          onOpenChange={setEsignModalOpen}
          documentName={`Master Services Agreement - ${selectedOnboarding.clientName}`}
          documentContent={CUSTOMER_SERVICE_AGREEMENT}
          documentTemplateId="customer-msa"
          onSuccess={() => {
            toast({
              title: "Agreement Sent",
              description: `Master Services Agreement sent to ${selectedOnboarding.clientEmail} for signature.`,
            });
          }}
        />
      )}
    </div>
  );
}
