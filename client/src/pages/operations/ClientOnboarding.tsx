import { useState, useMemo } from "react";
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
  Sparkles,
  Rocket,
  ShieldCheck,
  ZapOff} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { OnboardingWorkflow, WorkflowChecklist } from "@/components/admin/OnboardingWorkflow";
import { ESignModal } from "@/components/ui/ESignModal";
import { PremiumCard, PremiumCardContent, PremiumCardHeader, PremiumCardTitle, PremiumCardDescription } from "@/components/ui/premium/PremiumCard";
import { AiSynthesisPanel, InsightCard } from "@/components/ui/premium/AiSynthesisPanel";
import { GlassyProgress } from "@/components/ui/premium/GlassyProgress";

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
 Users: Users};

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
 free: "bg-muted text-muted-foreground"};

const statusColors: Record<string, string> = {
 in_progress: "bg-blue-500/10 text-blue-500 border-blue-500/20",
 completed: "bg-green-500/10 text-green-500 border-green-500/20",
 on_hold: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
 cancelled: "bg-red-500/10 text-red-500 border-red-500/20"};

function CommStatCard({ title, value, icon: Icon, description, trend }: { title: string; value: string | number; icon: React.ElementType; description?: string; trend?: { value: string; positive: boolean } }) {
  return (
    <PremiumCard glow className="border-primary/10">
      <PremiumCardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <PremiumCardTitle className="text-sm font-medium text-foreground/70">{title}</PremiumCardTitle>
        <div className="p-1.5 rounded-md bg-primary/5 border border-primary/10">
          <Icon className="h-4 w-4 text-primary" />
        </div>
      </PremiumCardHeader>
      <PremiumCardContent>
        <div className="flex items-baseline gap-2">
          <div className="text-2xl font-bold tracking-tight" data-testid={`text-stat-${title.toLowerCase().replace(/\s+/g, "-")}`}>{value}</div>
          {trend && (
            <span className={cn("text-[10px] font-bold px-1.5 py-0.5 rounded", trend.positive ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400")}>
              {trend.value}
            </span>
          )}
        </div>
        {description && <p className="text-xs text-muted-foreground mt-1.5 font-medium">{description}</p>}
      </PremiumCardContent>
    </PremiumCard>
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
 viewed: { variant: "outline", label: "Viewed" }};
 const { variant, label } = variants[status];
 return <Badge variant={variant}>{label}</Badge>;
}

function SurveyStatusBadge({ status }: { status: PostOnboardingSurvey["status"] }) {
 const variants: Record<PostOnboardingSurvey["status"], { variant: "default" | "secondary" | "outline" | "destructive"; label: string }> = {
 scheduled: { variant: "secondary", label: "Scheduled" },
 sent: { variant: "default", label: "Sent" },
 completed: { variant: "outline", label: "Completed" },
 expired: { variant: "destructive", label: "Expired" }};
 const { variant, label } = variants[status];
 return <Badge variant={variant}>{label}</Badge>;
}

function ReminderTypeBadge({ type }: { type: CommunicationReminder["type"] }) {
 const config: Record<CommunicationReminder["type"], { label: string; className: string }> = {
 qbr: { label: "QBR", className: "bg-blue-500/10 text-blue-600 dark:text-blue-400" },
 survey: { label: "Survey", className: "bg-purple-500/10 text-purple-600 dark:text-purple-400" },
 check_in: { label: "Check-in", className: "bg-green-500/10 text-green-600 dark:text-green-400" },
 renewal: { label: "Renewal", className: "bg-orange-500/10 text-orange-600 dark:text-orange-400" }};
 const { label, className } = config[type];
 return <Badge className={className}>{label}</Badge>;
}

function TicketPriorityBadge({ priority }: { priority: AutomationTicket["priority"] }) {
 const config: Record<AutomationTicket["priority"], { className: string }> = {
 low: { className: "bg-slate-500/10 text-slate-600 dark:text-slate-400" },
 medium: { className: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400" },
 high: { className: "bg-orange-500/10 text-orange-600 dark:text-orange-400" },
 critical: { className: "bg-red-500/10 text-red-600 dark:text-red-400" }};
 return <Badge className={config[priority].className}>{priority}</Badge>;
}

function TicketStatusBadge({ status }: { status: AutomationTicket["status"] }) {
 const config: Record<AutomationTicket["status"], { variant: "default" | "secondary" | "outline"; label: string }> = {
 open: { variant: "default", label: "Open" },
 in_progress: { variant: "secondary", label: "In Progress" },
 resolved: { variant: "outline", label: "Resolved" },
 closed: { variant: "outline", label: "Closed" }};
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
 notes: ""});

 const [newClient, setNewClient] = useState({
 clientName: "",
 clientEmail: "",
 slaTier: "silver" as const,
 region: "us-east",
 contractValue: 0,
 notes: "",
 source: "direct" as "direct" | "partner",
 partnerName: ""});

 const [postMortem, setPostMortem] = useState({
 performanceCheck: true,
 supportCheck: true,
 legalCheck: true,
 notes: ""});

 const { data: stats } = useQuery<OnboardingStats>({
 queryKey: ["/api/platform/onboarding/stats"]});

 const { data: phases } = useQuery<OnboardingPhase[]>({
 queryKey: ["/api/platform/onboarding/phases"]});

 const { data: onboardings, isLoading } = useQuery<ClientOnboarding[]>({
 queryKey: ["/api/platform/onboarding/clients"]});

 const { data: slaTiers } = useQuery<Record<string, any>>({
 queryKey: ["/api/platform/onboarding/sla-tiers"]});

 const { data: regions } = useQuery<Record<string, any>>({
 queryKey: ["/api/platform/onboarding/regions"]});

 const { data: invitations, isLoading: invitationsLoading } = useQuery<ClientInvitation[]>({
 queryKey: ["/api/invitations"],
 enabled: activeTab === "invitations"});

 const { data: orgProfiles } = useQuery<{ id: string; name: string }[]>({
 queryKey: ["/api/org-profiles"],
 enabled: activeTab === "invitations"});

 const { data: commStats } = useQuery<CommStats>({
 queryKey: ["/api/platform/communications/stats"],
 enabled: activeTab === "qbr-reports" || activeTab === "surveys" || activeTab === "reminders"});

 const { data: qbrs = [], isLoading: qbrsLoading } = useQuery<QBRReport[]>({
 queryKey: ["/api/platform/communications/qbrs"],
 enabled: activeTab === "qbr-reports"});

 const { data: surveys = [], isLoading: surveysLoading } = useQuery<PostOnboardingSurvey[]>({
 queryKey: ["/api/platform/communications/surveys"],
 enabled: activeTab === "surveys"});

 const { data: reminders = [], isLoading: remindersLoading } = useQuery<CommunicationReminder[]>({
 queryKey: ["/api/platform/communications/reminders"],
 enabled: activeTab === "reminders"});

 const { data: tickets = [], isLoading: ticketsLoading } = useQuery<AutomationTicket[]>({
 queryKey: ["/api/platform/communications/tickets"],
 enabled: activeTab === "reminders"});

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
 }});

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
 }});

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
 description: "A new token generated with extended" 
 });
 },
 onError: () => {
 setProcessingInvitationId(null);
 }});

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
 }});

 const updateTaskMutation = useMutation({
 mutationFn: async ({ onboardingId, taskId, completed }: { onboardingId: string; taskId: string; completed: boolean }) => {
 const res = await apiRequest("PATCH", `/api/platform/onboarding/clients/${onboardingId}/tasks/${taskId}`, { completed });
 return res.json() as Promise<ClientOnboarding>;
 },
 onSuccess: (data: ClientOnboarding) => {
 queryClient.invalidateQueries({ queryKey: ["/api/platform/onboarding/clients"] });
 queryClient.invalidateQueries({ queryKey: ["/api/platform/onboarding/stats"] });
 setSelectedOnboarding(data);
 }});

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
 variant: result.success ? "default" : "destructive"});
 },
 onError: () => {
 setAutomatingTask(null);
 }});

 const updateStatusMutation = useMutation({
 mutationFn: async ({ onboardingId, status }: { onboardingId: string; status: string }) => {
 const res = await apiRequest("PATCH", `/api/platform/onboarding/clients/${onboardingId}/status`, { status });
 return res.json() as Promise<ClientOnboarding>;
 },
 onSuccess: (data: ClientOnboarding) => {
 queryClient.invalidateQueries({ queryKey: ["/api/platform/onboarding/clients"] });
 queryClient.invalidateQueries({ queryKey: ["/api/platform/onboarding/stats"] });
 setSelectedOnboarding(data);
 toast({ title: "Status Updated", description: `Onboarding status changed to${data.status}` });
 }});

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
 }});

 const generateQBRMutation = useMutation({
 mutationFn: (data: { clientId: string; clientName: string }) => apiRequest("POST", "/api/platform/communications/qbrs", data),
 onSuccess: () => {
 queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/qbrs"] });
 queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/stats"] });
 setNewQBRDialogOpen(false);
 setNewQBRClient({ clientId: "", clientName: "" });
 toast({ title: "QBR Generated", description: "Quarterly Business Review created as a" });
 },
 onError: () => {
 toast({ title: "Error", description: "Failed to generate QBR", variant: "destructive" });
 }});

 const sendQBRMutation = useMutation({
 mutationFn: (id: string) => apiRequest("PATCH", `/api/platform/communications/qbrs/${id}/status`, { status: "sent" }),
 onSuccess: () => {
 queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/qbrs"] });
 queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/stats"] });
 toast({ title: "QBR Sent", description: "Quarterly Business Review has been sent to the" });
 }});

 const sendSurveyMutation = useMutation({
 mutationFn: (id: string) => apiRequest("POST", `/api/platform/communications/surveys/${id}/send`),
 onSuccess: () => {
 queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/surveys"] });
 queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/stats"] });
 toast({ title: "Survey Sent", description: "Post-onboarding survey has been sent to the client" });
 }});

 const dismissReminderMutation = useMutation({
 mutationFn: (id: string) => apiRequest("PATCH", `/api/platform/communications/reminders/${id}`, { status: "dismissed" }),
 onSuccess: () => {
 queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/reminders"] });
 queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/stats"] });
 toast({ title: "Reminder Dismissed" });
 }});

 const updateTicketMutation = useMutation({
 mutationFn: ({ id, status }: { id: string; status: AutomationTicket["status"] }) => apiRequest("PATCH", `/api/platform/communications/tickets/${id}`, { status }),
 onSuccess: () => {
 queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/tickets"] });
 queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/stats"] });
 toast({ title: "Ticket Updated" });
 }});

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
 revoked: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20"};

 const roleLabels: Record<string, string> = {
 admin: "Administrator",
 compliance_officer: "Compliance Officer",
 auditor: "Auditor",
 viewer: "Viewer"};

 const upcomingReminders = reminders.filter(r => r.status === "pending");

  return (
    <div className="flex flex-col h-full overflow-hidden bg-[radial-gradient(at_top_right,_var(--tw-gradient-stops))] from-background via-background to-primary/5">
      <div className="p-8 border-b bg-background/40 backdrop-blur-md relative overflow-hidden">
        {/* Animated Background Accents */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -mr-64 -mt-64" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-accent-glow/5 rounded-full blur-[100px] -ml-32 -mb-32" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                <Rocket className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70" data-testid="text-onboarding-title">
                  Provisioning Blueprint Validator
                </h1>
                <p className="text-muted-foreground font-medium">Enterprise Onboarding & Infrastructure Orchestration</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 mt-4">
              <Badge 
                variant={sourceFilter === "all" ? "default" : "outline"} 
                className={cn("cursor-pointer px-3 py-1 transition-all", sourceFilter === "all" ? "bg-primary text-primary-foreground" : "hover:bg-primary/5")}
                onClick={() => setSourceFilter("all")}
                data-testid="filter-source-all"
              >
                All Ecosystems
              </Badge>
              <Badge 
                variant={sourceFilter === "direct" ? "default" : "outline"} 
                className={cn("cursor-pointer px-3 py-1 transition-all", sourceFilter === "direct" ? "bg-primary text-primary-foreground" : "hover:bg-primary/5")}
                onClick={() => setSourceFilter("direct")}
                data-testid="filter-source-direct"
              >
                <Building2 className="h-3 w-3 mr-1.5" /> Direct Channels
              </Badge>
              <Badge 
                variant={sourceFilter === "partner" ? "default" : "outline"} 
                className={cn("cursor-pointer px-3 py-1 transition-all", sourceFilter === "partner" ? "bg-primary text-primary-foreground" : "hover:bg-primary/5")}
                onClick={() => setSourceFilter("partner")}
                data-testid="filter-source-partner"
              >
                <Users className="h-3 w-3 mr-1.5" /> Partner Orchestrated
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="bg-white/5 p-1 rounded-xl border border-white/10 backdrop-blur-sm">
              <TabsList className="bg-transparent h-10 gap-1 border-0">
                <TabsTrigger value="workflow" className="rounded-lg data-[state=active]:bg-primary/20 data-[state=active]:text-primary" data-testid="tab-workflow">
                  <PlayCircle className="w-4 h-4 mr-2" /> Workflow
                </TabsTrigger>
                <TabsTrigger value="onboarding" className="rounded-lg data-[state=active]:bg-primary/20 data-[state=active]:text-primary" data-testid="tab-onboarding">
                  <ClipboardCheck className="w-4 h-4 mr-2" /> Blueprint
                </TabsTrigger>
                <TabsTrigger value="invitations" className="rounded-lg data-[state=active]:bg-primary/20 data-[state=active]:text-primary" data-testid="tab-invitations">
                  <Mail className="w-4 h-4 mr-2" /> Access
                </TabsTrigger>
                <TabsTrigger value="qbr-reports" className="rounded-lg data-[state=active]:bg-primary/20 data-[state=active]:text-primary" data-testid="tab-qbr-reports">
                  <FileText className="w-4 h-4 mr-2" /> Intelligence
                </TabsTrigger>
              </TabsList>
            </Tabs>
            
            {activeTab === "onboarding" && (
              <Dialog open={showNewDialog} onOpenChange={setShowNewDialog}>
                <DialogTrigger asChild>
                  <Button className="rounded-xl shadow-lg shadow-primary/20 gap-2 font-bold px-6 py-6" data-testid="button-new-onboarding">
                    <Plus className="w-5 h-5" /> New Provisioning
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md bg-slate-950/90 border-white/10 backdrop-blur-2xl">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold flex items-center gap-2">
                       <Zap className="h-5 w-5 text-primary" /> Initialize Blueprint
                    </DialogTitle>
                    <DialogDescription>Generate a new infrastructure onboarding sequence</DialogDescription>
                  </DialogHeader>
 <div className="space-y-4 py-4"> <div className="space-y-2"> <Label>Client Name</Label> <Input
 data-testid="input-client-name"
 value={newClient.clientName}
 onChange={e => setNewClient({ ...newClient, clientName: e.target.value })}
 placeholder="Acme Corporation"
 /> </div> <div className="space-y-2"> <Label>Client Email</Label> <Input
 data-testid="input-client-email"
 type="email"
 value={newClient.clientEmail}
 onChange={e => setNewClient({ ...newClient, clientEmail: e.target.value })}
 placeholder="ops@acme.com"
 /> </div> <div className="grid grid-cols-2 gap-4"> <div className="space-y-2"> <Label>SLA Tier</Label> <Select
 value={newClient.slaTier}
 onValueChange={v => setNewClient({ ...newClient, slaTier: v as any })}
 > <SelectTrigger data-testid="select-sla-tier"> <SelectValue /> </SelectTrigger> <SelectContent> <SelectItem value="platinum">Platinum</SelectItem> <SelectItem value="gold">Gold</SelectItem> <SelectItem value="silver">Silver</SelectItem> <SelectItem value="bronze">Bronze</SelectItem> <SelectItem value="free">Free</SelectItem> </SelectContent> </Select> </div> <div className="space-y-2"> <Label>Region</Label> <Select
 value={newClient.region}
 onValueChange={v => setNewClient({ ...newClient, region: v })}
 > <SelectTrigger data-testid="select-region"> <SelectValue /> </SelectTrigger> <SelectContent> {regions && Object.entries(regions).map(([key, config]: [string, any]) => (
 <SelectItem key={key} value={key}>{config.datacenter}</SelectItem> ))}
 </SelectContent> </Select> </div> </div> <div className="space-y-2"> <Label>Contract Value (Annual)</Label> <Input
 data-testid="input-contract-value"
 type="number"
 value={newClient.contractValue}
 onChange={e => setNewClient({ ...newClient, contractValue: parseInt(e.target.value) || 0 })}
 placeholder="50000"
 /> </div> <div className="space-y-2"> <Label>Client Source</Label> <Select
 value={newClient.source}
 onValueChange={v => setNewClient({ ...newClient, source: v as "direct" | "partner" })}
 > <SelectTrigger data-testid="select-source"> <SelectValue /> </SelectTrigger> <SelectContent> <SelectItem value="direct">Direct Sale</SelectItem> <SelectItem value="partner">Partner Referred</SelectItem> </SelectContent> </Select> </div> {newClient.source === "partner" && (
 <div className="space-y-2"> <Label>Referring Partner</Label> <Input
 data-testid="input-partner-name"
 value={newClient.partnerName}
 onChange={e => setNewClient({ ...newClient, partnerName: e.target.value })}
 placeholder="Partner company name"
 /> </div> )}
 <div className="space-y-2"> <Label>Notes</Label> <Textarea
 data-testid="input-notes"
 value={newClient.notes}
 onChange={e => setNewClient({ ...newClient, notes: e.target.value })}
 placeholder="Special requirements or notes..."
 rows={3}
 /> </div> </div> <DialogFooter> <Button variant="outline" onClick={() => setShowNewDialog(false)}>Cancel</Button> <Button
 data-testid="button-create-onboarding"
 onClick={() => createMutation.mutate(newClient)}
 disabled={!newClient.clientName || !newClient.clientEmail || createMutation.isPending}
 > {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
 Start Onboarding
 </Button> </DialogFooter> </DialogContent> </Dialog> )}
 {activeTab === "qbr-reports" && (
 <Dialog open={newQBRDialogOpen} onOpenChange={setNewQBRDialogOpen}> <DialogTrigger asChild><Button data-testid="button-new-qbr"> <Plus className="h-4 w-4 mr-2" /> Generate QBR
 </Button></DialogTrigger> <DialogContent> <DialogHeader> <DialogTitle>Generate Quarterly Business Review</DialogTitle> <DialogDescription> Create a new QBR report for a client. Data will be pulled from Morning Pulse metrics.
 </DialogDescription> </DialogHeader> <div className="space-y-4 py-4"> <div className="space-y-2"> <Label htmlFor="clientId">Client ID</Label> <Input
 id="clientId"
 value={newQBRClient.clientId}
 onChange={(e) => setNewQBRClient({ ...newQBRClient, clientId: e.target.value })}
 placeholder="e.g., onb-001"
 data-testid="input-qbr-client-id"
 /> </div> <div className="space-y-2"> <Label htmlFor="clientName">Client Name</Label> <Input
 id="clientName"
 value={newQBRClient.clientName}
 onChange={(e) => setNewQBRClient({ ...newQBRClient, clientName: e.target.value })}
 placeholder="e.g., Acme Corporation"
 data-testid="input-qbr-client-name"
 /> </div> </div> <DialogFooter> <Button variant="outline" onClick={() => setNewQBRDialogOpen(false)} data-testid="button-cancel-qbr">Cancel</Button> <Button
 onClick={() => generateQBRMutation.mutate(newQBRClient)}
 disabled={!newQBRClient.clientId || !newQBRClient.clientName || generateQBRMutation.isPending}
 data-testid="button-generate-qbr"
 > {generateQBRMutation.isPending ? "Generating..." : "Generate QBR"}
 </Button> </DialogFooter> </DialogContent> </Dialog> )}
        </div>
      </div> 
      
      {activeTab === "workflow" && (
        <div className="flex-1 overflow-auto p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <AiSynthesisPanel 
            title="Provisioning Neural Forecast" 
            glowColor="rgba(0, 255, 255, 0.15)"
            icon={<Activity className="h-5 w-5" />}
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <InsightCard 
                label="Provisioning Velocity" 
                value="4.2d" 
                trend={{ value: "12%", isPositive: true }} 
                icon={Timer}
              />
              <InsightCard 
                label="Blueprint Integrity" 
                value="98.4%" 
                icon={ShieldCheck}
              />
              <InsightCard 
                label="Neural Bottlenecks" 
                value="2 Active" 
                trend={{ value: "1 New", isPositive: false }} 
                icon={ZapOff}
              />
              <InsightCard 
                label="Orchestration Health" 
                value="Optimal" 
                icon={Activity}
              />
            </div>
          </AiSynthesisPanel>

          <PremiumCard className="p-1">
            <PremiumCardContent className="p-0">
              <OnboardingWorkflow />
            </PremiumCardContent>
          </PremiumCard>
        </div>
      )}

      {activeTab === "invitations" && (
        <div className="flex-1 overflow-auto p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Access Orchestration</h2>
              <p className="text-muted-foreground font-medium">Provision credential silos and environment access</p>
            </div>
            
            <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
              <DialogTrigger asChild>
                <Button className="rounded-xl shadow-lg shadow-primary/20 gap-2 font-bold px-6 py-5" data-testid="button-new-invite">
                  <Plus className="w-5 h-5" /> Provision Member
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md bg-slate-950/90 border-white/10 backdrop-blur-2xl">
                <DialogHeader>
                  <DialogTitle className="text-xl font-bold flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary" /> Create Access Token
                  </DialogTitle>
                  <DialogDescription>Grant secure portal access to client team members</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Target Organization</Label>
                    <Select
                      value={newInvite.orgProfileId}
                      onValueChange={v => setNewInvite({ ...newInvite, orgProfileId: v })}
                    >
                      <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-org">
                        <SelectValue placeholder="Select organization" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/10">
                        {orgProfiles?.map(org => (
                          <SelectItem key={org.id} value={org.id}>{org.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Given Name</Label>
                      <Input
                        className="bg-white/5 border-white/10"
                        data-testid="input-first-name"
                        value={newInvite.firstName}
                        onChange={e => setNewInvite({ ...newInvite, firstName: e.target.value })}
                        placeholder="John"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Family Name</Label>
                      <Input
                        className="bg-white/5 border-white/10"
                        data-testid="input-last-name"
                        value={newInvite.lastName}
                        onChange={e => setNewInvite({ ...newInvite, lastName: e.target.value })}
                        placeholder="Doe"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Registry Email</Label>
                    <Input
                      className="bg-white/5 border-white/10"
                      data-testid="input-invite-email"
                      type="email"
                      value={newInvite.email}
                      onChange={e => setNewInvite({ ...newInvite, email: e.target.value })}
                      placeholder="john@company.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Privilege Tier</Label>
                    <Select
                      value={newInvite.role}
                      onValueChange={v => setNewInvite({ ...newInvite, role: v })}
                    >
                      <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-role">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/10">
                        <SelectItem value="admin">Root Administrator</SelectItem>
                        <SelectItem value="compliance_officer">Compliance Architect</SelectItem>
                        <SelectItem value="auditor">External Auditor (RO)</SelectItem>
                        <SelectItem value="viewer">Standard Analyst</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter className="border-t border-white/5 pt-4">
                  <Button variant="ghost" onClick={() => setShowInviteDialog(false)} className="hover:bg-white/5">Cancel</Button>
                  <Button
                    className="shadow-lg shadow-primary/20"
                    data-testid="button-send-invite"
                    onClick={() => createInviteMutation.mutate(newInvite)}
                    disabled={!newInvite.email || !newInvite.orgProfileId || createInviteMutation.isPending}
                  >
                    {createInviteMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Zap className="w-4 h-4 mr-2" />}
                    Issue Access Token
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {invitationsLoading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <div className="relative">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
                <div className="absolute inset-0 bg-primary/20 blur-xl animate-pulse" />
              </div>
              <p className="text-sm font-medium text-muted-foreground animate-pulse tracking-widest">SYNCHRONIZING REGISTRY...</p>
            </div>
          ) : !invitations || invitations.length === 0 ? (
            <PremiumCard variant="glass" className="border-dashed border-white/10">
              <PremiumCardContent className="py-24 text-center">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-primary/20">
                  <Mail className="w-10 h-10 text-primary opacity-50" />
                </div>
                <h3 className="text-xl font-bold mb-2">Registry Empty</h3>
                <p className="text-muted-foreground max-w-sm mx-auto mb-8 font-medium">No active invitation tokens found in the credential store.</p>
                <Button variant="secondary" onClick={() => setShowInviteDialog(true)} className="px-8 font-bold border-white/10 bg-white/5 hover:bg-white/10">
                  <Plus className="w-4 h-4 mr-2" /> Issue First Token
                </Button>
              </PremiumCardContent>
            </PremiumCard>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {invitations.map(invitation => {
                const isExpired = new Date(invitation.expiresAt) < new Date();
                const effectiveStatus = invitation.status === "pending" && isExpired ? "expired" : invitation.status;
                
                return (
                  <PremiumCard key={invitation.id} glow={effectiveStatus === 'pending' && !isExpired} data-testid={`card-invitation-${invitation.id}`}>
                    <PremiumCardHeader className="pb-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2 mb-1">
                            <Shield className="w-4 h-4 text-primary" />
                            <span className="text-[10px] font-bold text-primary tracking-widest uppercase">ACCESS TOKEN</span>
                          </div>
                          <PremiumCardTitle className="text-lg truncate max-w-[180px]">{invitation.email}</PremiumCardTitle>
                        </div>
                        <Badge variant="outline" className={cn("rounded-full px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider", invitationStatusColors[effectiveStatus])}>
                          {effectiveStatus}
                        </Badge>
                      </div>
                    </PremiumCardHeader>
                    <PremiumCardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Privilege</span>
                          <div className="text-sm font-semibold text-white/90">{roleLabels[invitation.role] || invitation.role}</div>
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Entropy</span>
                          <div className="text-sm font-mono text-white/40">SHA-256 Valid</div>
                        </div>
                      </div>
                      
                      <GlassyProgress value={isExpired ? 0 : 75} size="sm" color={isExpired ? "#ef4444" : "#00f5ff"} />
                      
                      <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-2">
                        <span>Issued: {format(new Date(invitation.createdAt), "MMM d")}</span>
                        <span className={isExpired ? "text-rose-400" : ""}>Expires: {format(new Date(invitation.expiresAt), "MMM d")}</span>
                      </div>

                      <div className="flex items-center gap-2 pt-2">
                        {invitation.status === "pending" && !isExpired && (
                          <>
                            <Button
                              size="sm"
                              variant="secondary"
                              className="flex-1 bg-white/5 border-white/10 hover:bg-white/10 font-bold h-9"
                              onClick={() => copyInviteLink(invitation.token)}
                              data-testid={`button-copy-${invitation.id}`}
                            >
                              <Copy className="w-3.5 h-3.5 mr-1.5" /> Copy
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-rose-400 hover:text-rose-300 hover:bg-rose-400/10 h-9"
                              onClick={() => {
                                setProcessingInvitationId(invitation.id);
                                revokeInviteMutation.mutate({ id: invitation.id });
                              }}
                              disabled={processingInvitationId === invitation.id}
                              data-testid={`button-revoke-${invitation.id}`}
                            >
                              {processingInvitationId === invitation.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                            </Button>
                          </>
                        )}
                        {(invitation.status === "expired" || (invitation.status === "pending" && isExpired) || invitation.status === "revoked") && (
                          <Button
                            size="sm"
                            variant="secondary"
                            className="w-full bg-white/5 border-white/10 hover:bg-white/10 font-bold h-9"
                            onClick={() => {
                              setProcessingInvitationId(invitation.id);
                              resendInviteMutation.mutate(invitation.id);
                            }}
                            disabled={processingInvitationId === invitation.id}
                            data-testid={`button-resend-${invitation.id}`}
                          >
                            {processingInvitationId === invitation.id ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5 mr-1.5" />}
                            Regenerate Token
                          </Button>
                        )}
                      </div>
                    </PremiumCardContent>
                  </PremiumCard>
                );
              })}
            </div>
          )}
        </div>
      )}
      {activeTab === "qbr-reports" && (
        <div className="flex-1 overflow-auto p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
            <CommStatCard
              title="Intelligence Assets"
              value={commStats?.sentQBRs ?? 0}
              icon={FileText}
              trend={{ value: "+2.4%", positive: true }}
              description={`${commStats?.draftQBRs ?? 0} Synthesis drafts`}
            />
            <CommStatCard
              title="Survey Feedback"
              value={commStats?.completedSurveys ?? 0}
              icon={ClipboardList}
              description={`${commStats?.pendingSurveys ?? 0} Field inputs`}
            />
            <CommStatCard
              title="Migration Sentiment"
              value={commStats?.avgMigrationRating ? `${commStats.avgMigrationRating}/5` : "N/A"}
              icon={Star}
              trend={{ value: "Stable", positive: true }}
            />
            <CommStatCard
              title="Tactical Reminders"
              value={upcomingReminders.length}
              icon={Bell}
            />
            <CommStatCard
              title="Engineering Loop"
              value={commStats?.openTickets ?? 0}
              icon={Ticket}
              description="Backlog items"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <PremiumCard variant="glass" className="flex flex-col border-white/10">
              <PremiumCardHeader className="border-b border-white/5 pb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <BarChart3 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <PremiumCardTitle>Quarterly Business Intelligence</PremiumCardTitle>
                    <PremiumCardDescription>Infrastructure resilience & compliance synthesis</PremiumCardDescription>
                  </div>
                </div>
              </PremiumCardHeader>
              <PremiumCardContent className="p-0 flex-1">
                <ScrollArea className="h-[500px]">
                  <div className="p-6 space-y-3">
                    {qbrsLoading ? (
                      <div className="flex items-center justify-center py-12"><Loader2 className="animate-spin text-primary" /></div>
                    ) : qbrs.length === 0 ? (
                      <p className="text-center text-muted-foreground py-12 font-medium">No QBR reports generated</p>
                    ) : (
                      qbrs.map((qbr) => (
                        <div
                          key={qbr.id}
                          className={cn(
                            "p-4 rounded-xl border transition-all cursor-pointer group relative overflow-hidden",
                            selectedQBR?.id === qbr.id 
                              ? "bg-primary/10 border-primary shadow-lg shadow-primary/10" 
                              : "bg-white/5 border-white/10 hover:bg-white/10"
                          )}
                          onClick={() => setSelectedQBR(qbr)}
                          data-testid={`card-qbr-${qbr.id}`}
                        >
                          <div className="flex items-center justify-between gap-4 relative z-10">
                            <div>
                              <p className="font-bold text-white/90 group-hover:text-primary transition-colors">{qbr.clientName}</p>
                              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">
                                {qbr.quarter} {qbr.year} • {formatDistanceToNow(new Date(qbr.generatedAt))} ago
                              </p>
                            </div>
                            <QBRStatusBadge status={qbr.status} />
                          </div>
                          {selectedQBR?.id === qbr.id && <div className="absolute top-0 right-0 w-1 h-full bg-primary" />}
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </PremiumCardContent>
            </PremiumCard>

            <PremiumCard variant="glass" className="flex flex-col border-white/10 overflow-hidden">
              <PremiumCardHeader className="border-b border-white/5 pb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-accent-glow/10">
                    <Eye className="h-5 w-5 text-accent-glow" />
                  </div>
                  <div>
                    <PremiumCardTitle>Intelligence Preview</PremiumCardTitle>
                    <PremiumCardDescription>
                      {selectedQBR ? `${selectedQBR.clientName} Data Synthesis` : "Select an artifact to analyze"}
                    </PremiumCardDescription>
                  </div>
                </div>
              </PremiumCardHeader>
              <PremiumCardContent className="p-0 flex-1 relative">
                {selectedQBR ? (
                  <div className="flex flex-col h-[500px]">
                    <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                       <QBRStatusBadge status={selectedQBR.status} />
                       <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 text-xs font-bold bg-white/5 hover:bg-white/10"
                          onClick={() => handleDownloadQBR(selectedQBR.id)}
                          data-testid="button-download-qbr"
                        >
                          <Download className="h-3.5 w-3.5 mr-2" /> Export PDF
                        </Button>
                        {selectedQBR.status === "draft" && (
                          <Button
                            size="sm"
                            className="h-8 text-xs font-bold shadow-lg shadow-primary/20"
                            onClick={() => sendQBRMutation.mutate(selectedQBR.id)}
                            disabled={sendQBRMutation.isPending}
                            data-testid="button-send-qbr"
                          >
                            <Send className="h-3.5 w-3.5 mr-2" /> Finalize & Send
                          </Button>
                        )}
                       </div>
                    </div>
                    <ScrollArea className="flex-1 p-6">
                      <div className="space-y-8">
                        {Object.entries(selectedQBR?.sections ?? {}).map(([key, section]) => (
                          <div key={key} className="space-y-4">
                            <h4 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                              {section.title}
                            </h4>
                            <div className="grid gap-3">
                              {section.metrics.map((metric, idx) => (
                                <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5 group hover:border-white/10 transition-colors">
                                  <span className="text-sm font-medium text-white/70">{metric.label}</span>
                                  <div className="flex items-center gap-3">
                                    <span className="text-sm font-bold">{metric.value}</span>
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
                  <div className="h-[500px] flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/10">
                      <FileText className="h-8 w-8 opacity-20" />
                    </div>
                    <p className="font-medium">No QBR intelligence selected for analysis</p>
                    <p className="text-xs mt-2 max-w-[200px]">Select a report from the list to preview metadata and compliance synthesis.</p>
                  </div>
                )}
              </PremiumCardContent>
            </PremiumCard>
          </div>
        </div>
      )}
      {activeTab === "surveys" && (
        <div className="flex-1 overflow-auto p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
           <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
            <CommStatCard
              title="Intelligence Assets"
              value={commStats?.sentQBRs ?? 0}
              icon={FileText}
              trend={{ value: "+2.4%", positive: true }}
              description={`${commStats?.draftQBRs ?? 0} Synthesis drafts`}
            />
            <CommStatCard
              title="Survey Feedback"
              value={commStats?.completedSurveys ?? 0}
              icon={ClipboardList}
              description={`${commStats?.pendingSurveys ?? 0} Field inputs`}
            />
            <CommStatCard
              title="Migration Sentiment"
              value={commStats?.avgMigrationRating ? `${commStats.avgMigrationRating}/5` : "N/A"}
              icon={Star}
              trend={{ value: "Stable", positive: true }}
            />
            <CommStatCard
              title="Tactical Reminders"
              value={upcomingReminders.length}
              icon={Bell}
            />
            <CommStatCard
              title="Engineering Loop"
              value={commStats?.openTickets ?? 0}
              icon={Ticket}
              description="Backlog items"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <PremiumCard variant="glass" className="flex flex-col border-white/10">
              <PremiumCardHeader className="border-b border-white/5 pb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <ClipboardList className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <PremiumCardTitle>Sentiment Signals</PremiumCardTitle>
                    <PremiumCardDescription>Post-Onboarding field data collection</PremiumCardDescription>
                  </div>
                </div>
              </PremiumCardHeader>
              <PremiumCardContent className="p-0 flex-1">
                <ScrollArea className="h-[500px]">
                  <div className="p-6 space-y-4">
                    {surveysLoading ? (
                      <div className="flex items-center justify-center py-12"><Loader2 className="animate-spin text-primary" /></div>
                    ) : surveys.length === 0 ? (
                      <p className="text-center text-muted-foreground py-12 font-medium">No sentiment signals scheduled</p>
                    ) : (
                      surveys.map((survey) => (
                        <div
                          key={survey.id}
                          className={cn(
                            "p-4 rounded-xl border transition-all cursor-pointer group relative overflow-hidden",
                            selectedSurvey?.id === survey.id 
                              ? "bg-primary/10 border-primary" 
                              : "bg-white/5 border-white/10 hover:bg-white/10"
                          )}
                          onClick={() => setSelectedSurvey(survey)}
                          data-testid={`card-survey-${survey.id}`}
                        >
                          <div className="flex items-center justify-between gap-4 relative z-10">
                            <div>
                              <p className="font-bold text-white/90 group-hover:text-primary transition-colors">{survey.clientName}</p>
                              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">
                                {survey.status === "scheduled" ? "ETD" : "SENT"} {format(new Date(survey.scheduledFor), "MMM d, yyyy")}
                              </p>
                            </div>
                            <SurveyStatusBadge status={survey.status} />
                          </div>
                          {survey.automationTicketCreated && (
                            <div className="mt-3 flex items-center gap-2 text-[10px] font-bold text-primary uppercase bg-primary/10 w-fit px-2 py-0.5 rounded">
                              <Ticket className="h-3 w-3" /> SYNTHESIS LOOP ACTIVE
                            </div>
                          )}
                           {selectedSurvey?.id === survey.id && <div className="absolute top-0 right-0 w-1 h-full bg-primary" />}
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </PremiumCardContent>
            </PremiumCard>

            <PremiumCard variant="glass" className="flex flex-col border-white/10">
              <PremiumCardHeader className="border-b border-white/5 pb-6">
                 <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-accent-glow/10">
                    <MessageSquare className="h-5 w-5 text-accent-glow" />
                  </div>
                  <div>
                    <PremiumCardTitle>Response Analytics</PremiumCardTitle>
                    <PremiumCardDescription>
                      {selectedSurvey ? selectedSurvey.clientName : "Select individual response"}
                    </PremiumCardDescription>
                  </div>
                </div>
              </PremiumCardHeader>
              <PremiumCardContent className="p-0 flex-1">
                {selectedSurvey ? (
                  <div className="flex flex-col h-[500px]">
                    <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                      <SurveyStatusBadge status={selectedSurvey.status} />
                      {selectedSurvey.status === "scheduled" && (
                        <Button
                          size="sm"
                          className="h-8 text-xs font-bold shadow-lg shadow-primary/20"
                          onClick={() => sendSurveyMutation.mutate(selectedSurvey.id)}
                          disabled={sendSurveyMutation.isPending}
                          data-testid="button-send-survey"
                        >
                          <Send className="h-3.5 w-3.5 mr-2" /> Deploy Survey
                        </Button>
                      )}
                    </div>
                    <ScrollArea className="flex-1 p-6">
                      <div className="space-y-6">
                         <div className="flex items-center gap-2 mb-4">
                           <Sparkles className="h-4 w-4 text-primary animate-pulse" />
                           <span className="text-xs font-bold text-primary uppercase tracking-widest">Neural Response Synthesis</span>
                         </div>
                         {selectedSurvey.questions.map((q, idx) => (
                          <div key={q.id} className="p-4 rounded-xl bg-white/5 border border-white/5 relative overflow-hidden group hover:border-white/10 transition-colors">
                            <div className="flex items-center justify-between mb-2">
                               <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-tighter border-primary/20 text-primary bg-primary/5">{q.category}</Badge>
                            </div>
                            <p className="text-sm font-medium text-white/80 mb-4">{q.question}</p>
                            {selectedSurvey.responses && (
                              <div className="mt-2 text-sm font-bold text-primary flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                                Response: {String(selectedSurvey.responses.find(r => r.questionId === q.id)?.value ?? "Incomplete")}
                              </div>
                            )}
                          </div>
                        ))}

                        {selectedSurvey.feedbackSummary && (
                          <div className="mt-8 p-6 rounded-xl bg-primary/5 border border-primary/10 border-dashed">
                             <h4 className="text-xs font-bold text-primary uppercase tracking-widest mb-4 flex items-center gap-2">
                               <Activity className="h-3.5 w-3.5" /> High-Density Feedback Summary
                             </h4>
                             <p className="text-sm leading-relaxed text-white/70 italic">"{selectedSurvey.feedbackSummary}"</p>
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </div>
                ) : (
                  <div className="h-[500px] flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/10">
                      <ClipboardList className="h-8 w-8 opacity-20" />
                    </div>
                    <p className="font-medium">Synthesis node awaiting telemetry selection</p>
                  </div>
                )}
              </PremiumCardContent>
            </PremiumCard>
          </div>
        </div>
      )}
      {activeTab === "reminders" && (
        <div className="flex-1 overflow-auto p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
            <CommStatCard
              title="Intelligence Assets"
              value={commStats?.sentQBRs ?? 0}
              icon={FileText}
              trend={{ value: "+2.4%", positive: true }}
              description={`${commStats?.draftQBRs ?? 0} Synthesis drafts`}
            />
            <CommStatCard
              title="Survey Feedback"
              value={commStats?.completedSurveys ?? 0}
              icon={ClipboardList}
              description={`${commStats?.pendingSurveys ?? 0} Field inputs`}
            />
            <CommStatCard
              title="Migration Sentiment"
              value={commStats?.avgMigrationRating ? `${commStats.avgMigrationRating}/5` : "N/A"}
              icon={Star}
              trend={{ value: "Stable", positive: true }}
            />
            <CommStatCard
              title="Tactical Reminders"
              value={upcomingReminders.length}
              icon={Bell}
            />
            <CommStatCard
              title="Engineering Loop"
              value={commStats?.openTickets ?? 0}
              icon={Ticket}
              description="Backlog items"
            />
          </div>

          <div className="grid gap-8 lg:grid-cols-1">
            <PremiumCard variant="glass" className="border-white/10">
              <PremiumCardHeader className="border-b border-white/5 pb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Timer className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <PremiumCardTitle>Tactical Reminders</PremiumCardTitle>
                    <PremiumCardDescription>Automated orchestration signals based on lifecycle events</PremiumCardDescription>
                  </div>
                </div>
              </PremiumCardHeader>
              <PremiumCardContent className="p-6">
                <div className="space-y-3">
                  {remindersLoading ? (
                    <div className="flex items-center justify-center py-12"><Loader2 className="animate-spin text-primary" /></div>
                  ) : reminders.length === 0 ? (
                    <p className="text-center text-muted-foreground py-12">No active reminders in the queue</p>
                  ) : (
                    reminders.filter(r => r.status === "pending").map((reminder) => (
                      <div
                        key={reminder.id}
                        className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between gap-4 group hover:border-white/10 transition-all"
                        data-testid={`card-reminder-${reminder.id}`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-primary group-hover:scale-110 transition-transform">
                            {reminder.type === "qbr" && <FileText className="h-5 w-5" />}
                            {reminder.type === "survey" && <ClipboardList className="h-5 w-5" />}
                            {reminder.type === "check_in" && <MessageSquare className="h-5 w-5" />}
                            {reminder.type === "renewal" && <RefreshCw className="h-5 w-5" />}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-bold text-white/90">{reminder.clientName}</p>
                              <ReminderTypeBadge type={reminder.type} />
                            </div>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                              Deadline: {format(new Date(reminder.scheduledFor), "MMM d, yyyy")} ({formatDistanceToNow(new Date(reminder.scheduledFor))} remaining)
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 text-xs font-bold hover:bg-white/5"
                            onClick={() => dismissReminderMutation.mutate(reminder.id)}
                            disabled={dismissReminderMutation.isPending}
                            data-testid={`button-dismiss-${reminder.id}`}
                          >
                            Dismiss
                          </Button>
                          <Button 
                            size="sm" 
                            className="h-8 text-xs font-bold shadow-lg shadow-primary/20"
                            data-testid={`button-action-${reminder.id}`}
                            onClick={() => {
                              if (reminder.type === "qbr") setActiveTab("qbr-reports");
                              else if (reminder.type === "survey") setActiveTab("surveys");
                            }}
                          >
                            Execute Action <ArrowRight className="h-3 w-3 ml-2" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </PremiumCardContent>
            </PremiumCard>

            <PremiumCard variant="glass" className="border-white/10">
              <PremiumCardHeader className="border-b border-white/5 pb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-orange-500/10">
                    <Ticket className="h-5 w-5 text-orange-400" />
                  </div>
                  <div>
                    <PremiumCardTitle>Automation Loop Queue</PremiumCardTitle>
                    <PremiumCardDescription>Engineering backlog generated from intelligence vectors</PremiumCardDescription>
                  </div>
                </div>
              </PremiumCardHeader>
              <PremiumCardContent className="p-6">
                <div className="space-y-4">
                  {ticketsLoading ? (
                    <div className="flex items-center justify-center py-12"><Loader2 className="animate-spin text-primary" /></div>
                  ) : tickets.length === 0 ? (
                    <p className="text-center text-muted-foreground py-12">Automation loop is currently clear</p>
                  ) : (
                    tickets.map((ticket) => (
                      <div
                        key={ticket.id}
                        className="p-5 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors"
                        data-testid={`card-ticket-${ticket.id}`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                              <p className="font-bold text-white/90">{ticket.title}</p>
                              <TicketPriorityBadge priority={ticket.priority} />
                              <TicketStatusBadge status={ticket.status} />
                            </div>
                            <p className="text-sm text-muted-foreground mb-4 line-clamp-2 leading-relaxed">{ticket.description}</p>
                            <div className="flex items-center gap-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                              <span className="flex items-center gap-1.5"><Building2 className="h-3 w-3" /> {ticket.clientName}</span>
                              <span className="flex items-center gap-1.5"><Zap className="h-3 w-3" /> {(ticket.sourceType || "").toUpperCase()} ORIGIN</span>
                              <span>{formatDistanceToNow(new Date(ticket.createdAt))} ago</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {ticket.status === "open" && (
                              <Button
                                size="sm"
                                variant="secondary"
                                className="h-8 text-xs font-bold bg-white/5 border-white/10 hover:bg-white/10"
                                onClick={() => updateTicketMutation.mutate({ id: ticket.id, status: "in_progress" })}
                                disabled={updateTicketMutation.isPending}
                                data-testid={`button-start-${ticket.id}`}
                              >
                                Initialize
                              </Button>
                            )}
                            {ticket.status === "in_progress" && (
                              <Button
                                size="sm"
                                className="h-8 text-xs font-bold shadow-lg shadow-primary/20"
                                onClick={() => updateTicketMutation.mutate({ id: ticket.id, status: "resolved" })}
                                disabled={updateTicketMutation.isPending}
                                data-testid={`button-resolve-${ticket.id}`}
                              >
                                Resolve Vector
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </PremiumCardContent>
            </PremiumCard>
          </div>
        </div>
      )}
      {activeTab === "onboarding" && (
        <div className="flex-1 flex overflow-hidden animate-in fade-in duration-700">
          <div className="w-96 border-r border-white/5 bg-white/[0.02] backdrop-blur-xl overflow-hidden flex flex-col">
            <div className="p-6 border-b border-white/5 bg-white/[0.02]">
               <div className="flex items-center justify-between mb-2">
                 <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Neural Provisions</h3>
                 <Badge variant="outline" className="text-[10px] bg-primary/5 text-primary border-primary/20">{onboardings?.length ?? 0} Nodes</Badge>
               </div>
            </div>
            <ScrollArea className="flex-1">
              <div className="p-4 space-y-3">
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center py-12 space-y-4">
                    <Loader2 className="w-8 h-8 text-primary animate-spin" />
                    <p className="text-xs font-bold text-muted-foreground uppercase">Syncing Registry...</p>
                  </div>
                ) : (() => {
                  const filteredOnboardings = onboardings?.filter(o => sourceFilter === "all" || o.source === sourceFilter || (!o.source && sourceFilter === "direct")) || [];
                  
                  return filteredOnboardings.length === 0 ? (
                    <div className="py-12 text-center">
                      <Zap className="h-8 w-8 text-muted-foreground/20 mx-auto mb-4" />
                      <p className="text-sm font-medium text-muted-foreground">No active provisioning paths</p>
                    </div>
                  ) : (
                    filteredOnboardings.map(onboarding => (
                      <div
                        key={onboarding.id}
                        className={cn(
                          "p-4 rounded-xl border transition-all cursor-pointer group relative overflow-hidden",
                          selectedOnboarding?.id === onboarding.id 
                            ? "bg-primary/10 border-primary shadow-lg shadow-primary/10" 
                            : "bg-white/5 border-white/10 hover:bg-white/10"
                        )}
                        onClick={() => {
                          setSelectedOnboarding(onboarding);
                          const currentPhase = onboarding.phases.find(p => p.status === "in_progress") || onboarding.phases[0];
                          setActivePhase(currentPhase?.phaseId || null);
                        }}
                        data-testid={`card-onboarding-${onboarding.id}`}
                      >
                        <div className="flex items-start justify-between gap-3 relative z-10">
                          <div className="min-w-0 flex-1">
                             <div className="font-bold text-white/90 group-hover:text-primary transition-colors truncate">{onboarding.clientName}</div>
                             <div className="flex items-center gap-2 mt-2">
                               <Badge className={cn("text-[9px] font-black tracking-tighter h-4", tierColors[onboarding.slaTier])}>
                                 {onboarding.slaTier.toUpperCase()}
                               </Badge>
                               <Badge variant="outline" className={cn("text-[9px] font-bold h-4 bg-white/5 border-white/10", statusColors[onboarding.status])}>
                                 {(onboarding.status || "unknown").replace("_", " ").toUpperCase()}
                               </Badge>
                             </div>
                          </div>
                          <div className="p-1.5 rounded-lg bg-white/5 border border-white/10">
                            {onboarding.source === "partner" ? <Users className="h-3 w-3 text-accent-glow" /> : <Building2 className="h-3 w-3 text-primary" />}
                          </div>
                        </div>
                        <div className="mt-4 space-y-1 relative z-10">
                           <div className="flex justify-between text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                             <span>Core Stability</span>
                             <span>{getPhaseProgress(onboarding)}%</span>
                           </div>
                           <GlassyProgress value={getPhaseProgress(onboarding)} className="h-1" />
                        </div>
                        {selectedOnboarding?.id === onboarding.id && <div className="absolute top-0 right-0 w-1 h-full bg-primary" />}
                      </div>
                    ))
                  );
                })()}
              </div>
            </ScrollArea>
          </div>

          <div className="flex-1 overflow-auto bg-gradient-to-br from-background via-background/95 to-primary/5">
            {selectedOnboarding ? (
              <div className="p-8 space-y-8 animate-in fade-in slide-in-from-right-4 duration-700">
                <div className="flex items-start justify-between gap-6">
                   <div className="space-y-4">
                      <div className="flex items-center gap-4">
                         <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                            <Building2 className="h-6 w-6 text-primary" />
                         </div>
                         <div>
                            <h2 className="text-3xl font-black tracking-tight text-white/95" data-testid="text-selected-client">
                              {selectedOnboarding.clientName}
                            </h2>
                            <div className="flex items-center gap-3 mt-1">
                               <Badge className={cn("font-black text-[10px]", tierColors[selectedOnboarding.slaTier])}>
                                 {selectedOnboarding.slaTier.toUpperCase()} ARCHITECTURE
                               </Badge>
                               <span className="text-[10px] font-bold text-muted-foreground flex items-center gap-1.5">
                                 <Clock className="h-3 w-3" /> INITIALIZED {formatDistanceToNow(new Date(selectedOnboarding.startedAt), { addSuffix: true }).toUpperCase()}
                               </span>
                            </div>
                         </div>
                      </div>
                      
                      <div className="flex items-center gap-6 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] bg-white/5 w-fit px-4 py-2 rounded-full border border-white/5">
                         <span className="flex items-center gap-2">
                           <Globe className="h-3.5 w-3.5 text-primary/60" /> {regions?.[selectedOnboarding.region]?.datacenter || selectedOnboarding.region}
                         </span>
                         <span className="flex items-center gap-2">
                           <DollarSign className="h-3.5 w-3.5 text-primary/60" /> ${selectedOnboarding.contractValue.toLocaleString()} ACV
                         </span>
                         <span className="flex items-center gap-2">
                           {selectedOnboarding.source === "partner" ? <Users className="h-3.5 w-3.5 text-accent-glow/60" /> : <Shield className="h-3.5 w-3.5 text-primary/60" />}
                           {selectedOnboarding.source === "partner" ? `VIA ${selectedOnboarding.partnerName ?? "PARTNER"}` : "DIRECT PROVISION"}
                         </span>
                      </div>
                   </div>

                   <div className="flex items-center gap-3">
                      <Button variant="ghost" className="h-10 text-xs font-bold border-white/5 bg-white/5 hover:bg-white/10" onClick={() => setEsignModalOpen(true)}>
                        <FileText className="h-4 w-4 mr-2" /> E-Sign MSA
                      </Button>
                      <Button variant="ghost" className="h-10 text-xs font-bold border-white/5 bg-white/5 hover:bg-white/10" onClick={() => downloadScript(selectedOnboarding.id)}>
                        <FileCode className="h-4 w-4 mr-2" /> Dev Payload
                      </Button>
                      <Separator orientation="vertical" className="h-8 mx-2 bg-white/10" />
                      {selectedOnboarding.status === "in_progress" ? (
                        <Button variant="outline" className="h-10 text-xs font-bold border-orange-500/20 text-orange-400 bg-orange-500/5 hover:bg-orange-500/10" onClick={() => updateStatusMutation.mutate({ onboardingId: selectedOnboarding.id, status: "on_hold" })}>
                          <Pause className="h-4 w-4 mr-2" /> Suspension
                        </Button>
                      ) : selectedOnboarding.status === "on_hold" ? (
                        <Button className="h-10 text-xs font-bold shadow-lg shadow-primary/20" onClick={() => updateStatusMutation.mutate({ onboardingId: selectedOnboarding.id, status: "in_progress" })}>
                          <PlayCircle className="h-4 w-4 mr-2" /> Reactivate
                        </Button>
                      ) : null}
                   </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-8">
                    <div className="flex items-center gap-2 pb-2 overflow-x-auto no-scrollbar">
                      {phases?.map((phase, idx) => {
                        const phaseProgress = selectedOnboarding.phases.find(p => p.phaseId === phase.id);
                        const isActive = activePhase === phase.id;
                        const isCompleted = phaseProgress?.status === "completed";
                        const isInProgress = phaseProgress?.status === "in_progress";
                        
                        return (
                          <div key={phase.id} className="flex items-center">
                            <button
                              onClick={() => setActivePhase(phase.id)}
                              className={cn(
                                "flex items-center gap-2.5 px-5 py-2.5 rounded-xl border transition-all relative overflow-hidden",
                                isActive 
                                  ? "bg-primary text-primary-foreground border-primary shadow-xl shadow-primary/20" 
                                  : isCompleted 
                                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                                    : isInProgress
                                      ? "bg-primary/10 border-primary/20 text-primary"
                                      : "bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10"
                              )}
                              data-testid={`button-phase-${phase.id}`}
                            >
                              <div className={cn(
                                "w-6 h-6 rounded-lg flex items-center justify-center",
                                isActive ? "bg-white/20" : "bg-white/5"
                              )}>
                                {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : isInProgress ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Circle className="w-3.5 h-3.5" />}
                              </div>
                              <span className="text-xs font-black tracking-wider uppercase">{phase.shortName}</span>
                              {isActive && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-white/30" />}
                            </button>
                            {idx < (phases?.length || 0) - 1 && <ChevronRight className="w-4 h-4 text-white/10 mx-1" />}
                          </div>
                        );
                      })}
                    </div>

                    {activePhase && phases && phases.filter(p => p.id === activePhase).map(phase => {
                      const phaseProgress = selectedOnboarding.phases.find(p => p.phaseId === phase.id);
                      const Icon = getPhaseIcon(phase.icon);
                      
                      return (
                        <div key={phase.id} className="space-y-6">
                           <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="p-3 bg-white/5 border border-white/10 rounded-2xl">
                                  <Icon className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                  <h3 className="text-lg font-black text-white/90">{phase.name}</h3>
                                  <p className="text-xs font-medium text-muted-foreground">{phase.description}</p>
                                </div>
                              </div>
                              <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary h-6 font-bold px-3">
                                {phase.tasks.filter(t => phaseProgress?.tasks.find(tp => tp.taskId === t.id)?.completed).length} / {phase.tasks.length} SYNCED
                              </Badge>
                           </div>

                           <div className="grid gap-4">
                              {phase.tasks.map(task => {
                                const taskProgress = phaseProgress?.tasks.find(t => t.taskId === task.id);
                                const isCompleted = taskProgress?.completed;
                                const isAutomating = automatingTask === task.id;
                                
                                return (
                                  <div
                                    key={task.id}
                                    className={cn(
                                      "p-5 rounded-2xl border transition-all group",
                                      isCompleted 
                                        ? "bg-emerald-500/5 border-emerald-500/20 opacity-80" 
                                        : "bg-white/5 border-white/5 hover:border-white/10"
                                    )}
                                  >
                                    <div className="flex items-start gap-4">
                                      <div className="pt-1">
                                         <Checkbox
                                          checked={isCompleted}
                                          className="border-white/20 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                                          onCheckedChange={checked => {
                                            updateTaskMutation.mutate({
                                              onboardingId: selectedOnboarding.id,
                                              taskId: task.id,
                                              completed: !!checked
                                            });
                                          }}
                                          disabled={updateTaskMutation.isPending}
                                          data-testid={`checkbox-task-${task.id}`}
                                        />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                         <div className="flex items-center gap-3 flex-wrap">
                                            <span className={cn(
                                              "font-bold text-sm",
                                              isCompleted ? "line-through text-muted-foreground font-medium" : "text-white/90"
                                            )}>
                                              {task.title}
                                            </span>
                                            {task.required && <Badge variant="outline" className="text-[9px] font-bold h-4 border-primary/30 text-primary/80">CRITICAL</Badge>}
                                            {task.automatable && (
                                              <Badge className="text-[9px] font-black h-4 bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                                                <Zap className="h-2.5 w-2.5 mr-1" /> NEURAL SYNC
                                              </Badge>
                                            )}
                                         </div>
                                         <p className="text-xs font-medium text-muted-foreground mt-1 leading-relaxed">
                                           {task.description}
                                         </p>
                                         
                                         {taskProgress?.automationResult && (
                                           <div className={cn(
                                             "mt-3 p-3 rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center gap-2",
                                             taskProgress.automationResult.success 
                                               ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                                               : "bg-red-500/10 text-red-400 border border-red-500/20"
                                           )}>
                                              {taskProgress.automationResult.success ? <CheckCheck className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                                              {taskProgress.automationResult.output}
                                           </div>
                                         )}

                                         {isCompleted && taskProgress?.completedAt && (
                                           <div className="mt-3 flex items-center gap-2 text-[9px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">
                                              <Clock className="h-3 w-3" /> VALIDATED {format(new Date(taskProgress.completedAt), "MMM d, HH:mm")} BY {taskProgress.completedBy?.toUpperCase()}
                                           </div>
                                         )}
                                      </div>
                                      {task.automatable && !isCompleted && (
                                        <Button
                                          size="sm"
                                          variant="ghost"
                                          className="h-8 text-[10px] font-black uppercase tracking-tighter bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20"
                                          onClick={() => {
                                            setAutomatingTask(task.id);
                                            automateTaskMutation.mutate({
                                              onboardingId: selectedOnboarding.id,
                                              taskId: task.id
                                            });
                                          }}
                                          disabled={isAutomating || automateTaskMutation.isPending}
                                          data-testid={`button-automate-${task.id}`}
                                        >
                                          {isAutomating ? <Loader2 className="h-3 w-3 animate-spin" /> : <><Zap className="h-2.5 w-2.5 mr-1" /> RUN SYNC</>}
                                        </Button>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                           </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="space-y-8">
                    <AiSynthesisPanel 
                      title="Oversight Synthesis" 
                      subtitle="Predictive Provisioning Analysis"
                      className="border-white/10"
                    >
                      <div className="space-y-6">
                        <div className="space-y-2">
                           <div className="flex justify-between text-[10px] font-black text-white/50 uppercase tracking-widest">
                             <span>Stability Vector</span>
                             <span>88%</span>
                           </div>
                           <GlassyProgress value={88} className="h-1 bg-white/5" />
                        </div>
                        <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
                           <p className="text-[11px] leading-relaxed text-primary/90 font-medium">
                             Infrastructure nodes for <span className="text-white font-bold">{selectedOnboarding.clientName}</span> are showing nominal latency. Predictive synthesis suggests 99.9% go-live readiness upon completion of Phase 4.
                           </p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                              <p className="text-[9px] font-bold text-muted-foreground uppercase mb-1">Risk Buffer</p>
                              <p className="text-lg font-black text-emerald-400">NOMINAL</p>
                           </div>
                           <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                              <p className="text-[9px] font-bold text-muted-foreground uppercase mb-1">Bottlenecks</p>
                              <p className="text-lg font-black text-white/90">ZERO</p>
                           </div>
                        </div>
                      </div>
                    </AiSynthesisPanel>

                    <PremiumCard variant="glass" className="border-white/10">
                      <PremiumCardHeader className="pb-4">
                         <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                            <ClipboardCheck className="h-3.5 w-3.5" /> High-Density Audit Log
                         </h4>
                      </PremiumCardHeader>
                      <PremiumCardContent className="space-y-4">
                         {[1, 2, 3].map(i => (
                           <div key={i} className="flex gap-3 pb-3 border-b border-white/5 last:border-0 last:pb-0">
                              <div className="w-1 h-1 rounded-full bg-primary mt-1.5 shrink-0" />
                              <div>
                                 <p className="text-[11px] font-bold text-white/80">Capability Node Resolved</p>
                                 <p className="text-[9px] text-muted-foreground mt-0.5">2.4m ago • SEC-OP-SYNC</p>
                              </div>
                           </div>
                         ))}
                      </PremiumCardContent>
                    </PremiumCard>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-12 text-center">
                 <div className="w-24 h-24 bg-primary/5 rounded-3xl border border-primary/10 flex items-center justify-center mb-8 animate-pulse">
                    <Shield className="h-10 w-10 text-primary/40" />
                 </div>
                 <h2 className="text-2xl font-black text-white/90 mb-2">Awaiting Selection</h2>
                 <p className="text-sm font-medium text-muted-foreground max-w-sm">Choose a provisioning node from the registry to initialize Oversight AI predictive analysis.</p>
              </div>
            )}
          </div>
          
          <div className="w-96 border-l border-white/5 bg-white/[0.01] backdrop-blur-xl flex flex-col overflow-hidden">
             <div className="p-6 border-b border-white/5">
                <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Blueprint Integrity</h3>
             </div>
             <ScrollArea className="flex-1">
                <div className="p-6">
                  <WorkflowChecklist />
                </div>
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
              description: `Master Services Agreement sent to ${selectedOnboarding.clientEmail} for execution.`
            });
          }}
        />
      )}
    </div>
  );
};

export default HalogateAdminProvisioning;
