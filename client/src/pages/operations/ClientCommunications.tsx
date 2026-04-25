import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { asArray } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  FileText,
  Send,
  Clock,
  CheckCircle,
  AlertCircle,
  Download,
  Plus,
  Bell,
  Ticket,
  TrendingUp,
  TrendingDown,
  Minus,
  Eye,
  MessageSquare,
  Calendar,
  BarChart3,
  ClipboardList,
  RefreshCw,
  Star,
  ArrowRight,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";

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

function StatCard({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
  description?: string;
}) {
  return (
    <Card>
      {" "}
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        {" "}
        <CardTitle className="text-sm font-medium">{title}</CardTitle>{" "}
        <Icon className="h-4 w-4 text-muted-foreground" />{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        <div
          className="text-2xl font-bold"
          data-testid={`text-stat-${title.toLowerCase().replace(/\s+/g, "-")}`}
        >
          {value}
        </div>{" "}
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
      </CardContent>{" "}
    </Card>
  );
}

function TrendIcon({ trend }: { trend?: "up" | "down" | "stable" }) {
  if (trend === "up") return <TrendingUp className="h-4 w-4 text-green-500" />;
  if (trend === "down") return <TrendingDown className="h-4 w-4 text-red-500" />;
  return <Minus className="h-4 w-4 text-muted-foreground" />;
}

function QBRStatusBadge({ status }: { status: QBRReport["status"] }) {
  const variants: Record<
    QBRReport["status"],
    { variant: "default" | "secondary" | "outline"; label: string }
  > = {
    draft: { variant: "secondary", label: "Draft" },
    sent: { variant: "default", label: "Sent" },
    viewed: { variant: "outline", label: "Viewed" },
  };
  const { variant, label } = variants[status];
  return <Badge variant={variant}>{label}</Badge>;
}

function SurveyStatusBadge({ status }: { status: PostOnboardingSurvey["status"] }) {
  const variants: Record<
    PostOnboardingSurvey["status"],
    { variant: "default" | "secondary" | "outline" | "destructive"; label: string }
  > = {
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
    check_in: {
      label: "Check-in",
      className: "bg-green-500/10 text-green-600 dark:text-green-400",
    },
    renewal: {
      label: "Renewal",
      className: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    },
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
  const config: Record<
    AutomationTicket["status"],
    { variant: "default" | "secondary" | "outline"; label: string }
  > = {
    open: { variant: "default", label: "Open" },
    in_progress: { variant: "secondary", label: "In Progress" },
    resolved: { variant: "outline", label: "Resolved" },
    closed: { variant: "outline", label: "Closed" },
  };
  const { variant, label } = config[status];
  return <Badge variant={variant}>{label}</Badge>;
}

export default function ClientCommunications() {
  const { toast } = useToast();
  const [selectedQBR, setSelectedQBR] = useState<QBRReport | null>(null);
  const [selectedSurvey, setSelectedSurvey] = useState<PostOnboardingSurvey | null>(null);
  const [newQBRDialogOpen, setNewQBRDialogOpen] = useState(false);
  const [newQBRClient, setNewQBRClient] = useState({ clientId: "", clientName: "" });

  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
  } = useQuery<CommStats>({
    queryKey: ["/api/platform/communications/stats"],
  });

  const {
    data: qbrsData,
    isLoading: qbrsLoading,
    isError: qbrsError,
  } = useQuery<QBRReport[]>({
    queryKey: ["/api/platform/communications/qbrs"],
  });
  const qbrs = asArray<QBRReport>(qbrsData);

  const {
    data: surveysData,
    isLoading: surveysLoading,
    isError: surveysError,
  } = useQuery<PostOnboardingSurvey[]>({
    queryKey: ["/api/platform/communications/surveys"],
  });
  const surveys = asArray<PostOnboardingSurvey>(surveysData);

  const {
    data: remindersData,
    isLoading: remindersLoading,
    isError: remindersError,
  } = useQuery<CommunicationReminder[]>({
    queryKey: ["/api/platform/communications/reminders"],
  });
  const reminders = asArray<CommunicationReminder>(remindersData);

  const {
    data: ticketsData,
    isLoading: ticketsLoading,
    isError: ticketsError,
  } = useQuery<AutomationTicket[]>({
    queryKey: ["/api/platform/communications/tickets"],
  });
  const tickets = asArray<AutomationTicket>(ticketsData);

  const generateQBRMutation = useMutation({
    mutationFn: (data: { clientId: string; clientName: string }) =>
      apiRequest("POST", "/api/platform/communications/qbrs", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/qbrs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/stats"] });
      setNewQBRDialogOpen(false);
      setNewQBRClient({ clientId: "", clientName: "" });
      toast({ title: "QBR Generated", description: "Quarterly Business Review created as a" });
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
      toast({ title: "QBR Sent", description: "Quarterly Business Review has been sent to the" });
    },
  });

  const sendSurveyMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest("POST", `/api/platform/communications/surveys/${id}/send`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/surveys"] });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/communications/stats"] });
      toast({
        title: "Survey Sent",
        description: "Post-onboarding survey has been sent to the client",
      });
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
      const response = await fetch(`/api/platform/communications/qbrs/${id}/download`, {
        credentials: "include",
      });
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

  const upcomingReminders = reminders.filter((r) => r.status === "pending");

  return (
    <div className="flex-1 overflow-auto">
      {" "}
      <div className="space-y-6">
        {" "}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {" "}
          <div>
            {" "}
            <h1
              className="text-2xl font-bold tracking-tight"
              data-testid="text-communications-title"
            >
              Client Communications
            </h1>{" "}
            <p className="text-muted-foreground">
              Standardized QBRs and surveys to maintain healthy
            </p>{" "}
          </div>{" "}
          <div className="flex items-center gap-2">
            {" "}
            <Dialog open={newQBRDialogOpen} onOpenChange={setNewQBRDialogOpen}>
              {" "}
              <DialogTrigger asChild>
                <Button data-testid="button-new-qbr">
                  {" "}
                  <Plus className="h-4 w-4 mr-2" /> Generate QBR
                </Button>
              </DialogTrigger>{" "}
              <DialogContent>
                {" "}
                <DialogHeader>
                  {" "}
                  <DialogTitle>Generate Quarterly Business Review</DialogTitle>{" "}
                  <DialogDescription>
                    {" "}
                    Create a new QBR report for a client. Data will be pulled from Morning Pulse
                    metrics.
                  </DialogDescription>{" "}
                </DialogHeader>{" "}
                <div className="space-y-4 py-4">
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="clientId">Client ID</Label>{" "}
                    <Input
                      id="clientId"
                      value={newQBRClient.clientId}
                      onChange={(e) =>
                        setNewQBRClient({ ...newQBRClient, clientId: e.target.value })
                      }
                      placeholder="e.g., onb-001"
                      data-testid="input-qbr-client-id"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="clientName">Client Name</Label>{" "}
                    <Input
                      id="clientName"
                      value={newQBRClient.clientName}
                      onChange={(e) =>
                        setNewQBRClient({ ...newQBRClient, clientName: e.target.value })
                      }
                      placeholder="e.g., Acme Corporation"
                      data-testid="input-qbr-client-name"
                    />{" "}
                  </div>{" "}
                </div>{" "}
                <DialogFooter>
                  {" "}
                  <Button
                    variant="outline"
                    onClick={() => setNewQBRDialogOpen(false)}
                    data-testid="button-cancel-qbr"
                  >
                    Cancel
                  </Button>{" "}
                  <Button
                    onClick={() => generateQBRMutation.mutate(newQBRClient)}
                    disabled={
                      !newQBRClient.clientId ||
                      !newQBRClient.clientName ||
                      generateQBRMutation.isPending
                    }
                    data-testid="button-generate-qbr"
                  >
                    {" "}
                    {generateQBRMutation.isPending ? "Generating..." : "Generate QBR"}
                  </Button>{" "}
                </DialogFooter>{" "}
              </DialogContent>{" "}
            </Dialog>{" "}
          </div>{" "}
        </div>{" "}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {" "}
          <StatCard
            title="QBRs Sent"
            value={stats?.sentQBRs ?? 0}
            icon={FileText}
            description={`${stats?.draftQBRs ?? 0} drafts pending`}
          />{" "}
          <StatCard
            title="Surveys Completed"
            value={stats?.completedSurveys ?? 0}
            icon={ClipboardList}
            description={`${stats?.pendingSurveys ?? 0} pending`}
          />{" "}
          <StatCard
            title="Avg Migration Rating"
            value={stats?.avgMigrationRating ? `${stats.avgMigrationRating}/5` : "N/A"}
            icon={Star}
          />{" "}
          <StatCard title="Upcoming Reminders" value={upcomingReminders.length} icon={Bell} />{" "}
          <StatCard title="Open Tickets" value={stats?.openTickets ?? 0} icon={Ticket} />{" "}
        </div>{" "}
        <Tabs defaultValue="qbrs" className="space-y-4">
          {" "}
          <TabsList>
            {" "}
            <TabsTrigger value="qbrs" data-testid="tab-qbrs">
              {" "}
              <FileText className="h-4 w-4 mr-2" /> QBR Reports
            </TabsTrigger>{" "}
            <TabsTrigger value="surveys" data-testid="tab-surveys">
              {" "}
              <ClipboardList className="h-4 w-4 mr-2" /> Surveys
            </TabsTrigger>{" "}
            <TabsTrigger value="reminders" data-testid="tab-reminders">
              {" "}
              <Bell className="h-4 w-4 mr-2" /> Reminders
            </TabsTrigger>{" "}
            <TabsTrigger value="tickets" data-testid="tab-tickets">
              {" "}
              <Ticket className="h-4 w-4 mr-2" /> Automation Tickets
            </TabsTrigger>{" "}
          </TabsList>{" "}
          <TabsContent value="qbrs" className="space-y-4">
            {" "}
            <div className="grid gap-4 lg:grid-cols-2">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-lg">Quarterly Business Reviews</CardTitle>{" "}
                  <CardDescription>Prove system resilience and compliance to</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <ScrollArea className="h-[400px] pr-4">
                    {" "}
                    <div className="space-y-3">
                      {" "}
                      {qbrsLoading ? (
                        <p className="text-muted-foreground">Loading...</p>
                      ) : qbrs.length === 0 ? (
                        <p className="text-muted-foreground">No QBR reports yet</p>
                      ) : (
                        qbrs.map((qbr) => (
                          <div
                            key={qbr.id}
                            className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                              selectedQBR?.id === qbr.id
                                ? "border-primary bg-muted/50"
                                : "hover-elevate"
                            }`}
                            onClick={() => setSelectedQBR(qbr)}
                            data-testid={`card-qbr-${qbr.id}`}
                          >
                            {" "}
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              {" "}
                              <div>
                                {" "}
                                <p className="font-medium">{qbr.clientName}</p>{" "}
                                <p className="text-sm text-muted-foreground">
                                  {" "}
                                  {qbr.quarter} {qbr.year}
                                </p>{" "}
                              </div>{" "}
                              <QBRStatusBadge status={qbr.status} />{" "}
                            </div>{" "}
                            <p className="text-xs text-muted-foreground mt-2">
                              {" "}
                              Generated {formatDistanceToNow(new Date(qbr.generatedAt))} ago
                            </p>{" "}
                          </div>
                        ))
                      )}
                    </div>{" "}
                  </ScrollArea>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-lg">QBR Preview</CardTitle>{" "}
                  <CardDescription>
                    {" "}
                    {selectedQBR
                      ? `${selectedQBR.clientName} - ${selectedQBR.quarter} ${selectedQBR.year}`
                      : "Select a QBR to preview"}
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  {selectedQBR ? (
                    <div className="space-y-4">
                      {" "}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        {" "}
                        <QBRStatusBadge status={selectedQBR.status} />{" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDownloadQBR(selectedQBR.id)}
                            data-testid="button-download-qbr"
                          >
                            {" "}
                            <Download className="h-4 w-4 mr-2" /> Download
                          </Button>{" "}
                          {selectedQBR.status === "draft" && (
                            <Button
                              size="sm"
                              onClick={() => sendQBRMutation.mutate(selectedQBR.id)}
                              disabled={sendQBRMutation.isPending}
                              data-testid="button-send-qbr"
                            >
                              {" "}
                              <Send className="h-4 w-4 mr-2" /> Send to Client
                            </Button>
                          )}
                        </div>{" "}
                      </div>{" "}
                      <Separator />{" "}
                      <ScrollArea className="h-[300px] pr-4">
                        {" "}
                        <div className="space-y-6">
                          {" "}
                          {Object.entries(selectedQBR?.sections ?? {}).map(([key, section]) => (
                            <div key={key}>
                              {" "}
                              <h4 className="font-semibold mb-3">{section.title}</h4>{" "}
                              <div className="space-y-2">
                                {" "}
                                {section.metrics.map((metric, idx) => (
                                  <div
                                    key={idx}
                                    className="flex items-start justify-between gap-2 text-sm"
                                  >
                                    {" "}
                                    <span className="text-muted-foreground">
                                      {metric.label}
                                    </span>{" "}
                                    <div className="flex items-center gap-2 text-right">
                                      {" "}
                                      <span className="font-medium">{metric.value}</span>{" "}
                                      {metric.trend && <TrendIcon trend={metric.trend} />}
                                    </div>{" "}
                                  </div>
                                ))}
                              </div>{" "}
                            </div>
                          ))}
                        </div>{" "}
                      </ScrollArea>{" "}
                    </div>
                  ) : (
                    <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                      {" "}
                      <div className="text-center">
                        {" "}
                        <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />{" "}
                        <p>Select a QBR to preview its contents</p>{" "}
                      </div>{" "}
                    </div>
                  )}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </TabsContent>{" "}
          <TabsContent value="surveys" className="space-y-4">
            {" "}
            <div className="grid gap-4 lg:grid-cols-2">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-lg">Post-Onboarding Surveys</CardTitle>{" "}
                  <CardDescription>Sent 14 days after go-live to identify</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <ScrollArea className="h-[400px] pr-4">
                    {" "}
                    <div className="space-y-3">
                      {" "}
                      {surveysLoading ? (
                        <p className="text-muted-foreground">Loading...</p>
                      ) : surveys.length === 0 ? (
                        <p className="text-muted-foreground">No surveys scheduled</p>
                      ) : (
                        surveys.map((survey) => (
                          <div
                            key={survey.id}
                            className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                              selectedSurvey?.id === survey.id
                                ? "border-primary bg-muted/50"
                                : "hover-elevate"
                            }`}
                            onClick={() => setSelectedSurvey(survey)}
                            data-testid={`card-survey-${survey.id}`}
                          >
                            {" "}
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              {" "}
                              <div>
                                {" "}
                                <p className="font-medium">{survey.clientName}</p>{" "}
                                <p className="text-sm text-muted-foreground">
                                  {" "}
                                  {survey.status === "scheduled" ? "Scheduled for" : "Sent"}{" "}
                                  {format(new Date(survey.scheduledFor), "MMM d, yyyy")}
                                </p>{" "}
                              </div>{" "}
                              <SurveyStatusBadge status={survey.status} />{" "}
                            </div>{" "}
                            {survey.automationTicketCreated && (
                              <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                                {" "}
                                <Ticket className="h-3 w-3" /> Ticket created from feedback
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>{" "}
                  </ScrollArea>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-lg">Survey Details</CardTitle>{" "}
                  <CardDescription>
                    {" "}
                    {selectedSurvey ? selectedSurvey.clientName : "Select a survey to view details"}
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  {selectedSurvey ? (
                    <div className="space-y-4">
                      {" "}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        {" "}
                        <SurveyStatusBadge status={selectedSurvey.status} />{" "}
                        {selectedSurvey.status === "scheduled" && (
                          <Button
                            size="sm"
                            onClick={() => sendSurveyMutation.mutate(selectedSurvey.id)}
                            disabled={sendSurveyMutation.isPending}
                            data-testid="button-send-survey"
                          >
                            {" "}
                            <Send className="h-4 w-4 mr-2" /> Send Now
                          </Button>
                        )}
                      </div>{" "}
                      <Separator />{" "}
                      <div className="space-y-4">
                        {" "}
                        <h4 className="font-semibold">4-Question Survey</h4>{" "}
                        {selectedSurvey.questions.map((q, idx) => (
                          <div key={q.id} className="p-3 rounded-lg bg-muted/50">
                            {" "}
                            <div className="flex items-center gap-2 mb-1">
                              {" "}
                              <Badge variant="outline" className="text-xs">
                                {q.category}
                              </Badge>{" "}
                            </div>{" "}
                            <p className="text-sm">{q.question}</p>{" "}
                            {selectedSurvey.responses && (
                              <div className="mt-2 text-sm font-medium text-primary">
                                {" "}
                                Response:{" "}
                                {String(
                                  selectedSurvey.responses.find((r) => r.questionId === q.id)
                                    ?.value ?? "No response",
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>{" "}
                      {selectedSurvey.feedbackSummary && (
                        <>
                          {" "}
                          <Separator />{" "}
                          <div>
                            {" "}
                            <h4 className="font-semibold mb-2">Feedback Summary</h4>{" "}
                            <p className="text-sm text-muted-foreground">
                              {selectedSurvey.feedbackSummary}
                            </p>{" "}
                          </div>{" "}
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                      {" "}
                      <div className="text-center">
                        {" "}
                        <ClipboardList className="h-12 w-12 mx-auto mb-3 opacity-50" />{" "}
                        <p>Select a survey to view details</p>{" "}
                      </div>{" "}
                    </div>
                  )}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </TabsContent>{" "}
          <TabsContent value="reminders" className="space-y-4">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg">Communication Reminders</CardTitle>{" "}
                <CardDescription>
                  Automated reminders based on onboarding dates
                </CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-3">
                  {" "}
                  {remindersLoading ? (
                    <p className="text-muted-foreground">Loading...</p>
                  ) : reminders.length === 0 ? (
                    <p className="text-muted-foreground">No reminders scheduled</p>
                  ) : (
                    reminders
                      .filter((r) => r.status === "pending")
                      .map((reminder) => (
                        <div
                          key={reminder.id}
                          className="p-4 rounded-lg border flex items-center justify-between gap-4 flex-wrap"
                          data-testid={`card-reminder-${reminder.id}`}
                        >
                          {" "}
                          <div className="flex items-center gap-4">
                            {" "}
                            <div className="p-2 rounded-full bg-muted">
                              {" "}
                              {reminder.type === "qbr" && <FileText className="h-5 w-5" />}
                              {reminder.type === "survey" && <ClipboardList className="h-5 w-5" />}
                              {reminder.type === "check_in" && (
                                <MessageSquare className="h-5 w-5" />
                              )}
                              {reminder.type === "renewal" && <RefreshCw className="h-5 w-5" />}
                            </div>{" "}
                            <div>
                              {" "}
                              <div className="flex items-center gap-2">
                                {" "}
                                <p className="font-medium">{reminder.clientName}</p>{" "}
                                <ReminderTypeBadge type={reminder.type} />{" "}
                              </div>{" "}
                              <p className="text-sm text-muted-foreground">
                                {" "}
                                Due {format(new Date(reminder.scheduledFor), "MMM d, yyyy")} (
                                {formatDistanceToNow(new Date(reminder.scheduledFor))} away)
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => dismissReminderMutation.mutate(reminder.id)}
                              disabled={dismissReminderMutation.isPending}
                              data-testid={`button-dismiss-${reminder.id}`}
                            >
                              {" "}
                              Dismiss
                            </Button>{" "}
                            <Button
                              size="sm"
                              data-testid={`button-action-${reminder.id}`}
                              onClick={() => {
                                const actionPaths: Record<string, string> = {
                                  qbr: "/halogate-admin/communications?tab=qbrs",
                                  survey: "/halogate-admin/communications?tab=surveys",
                                  check_in: "/halogate-admin/communications",
                                  renewal: "/halogate-admin/billing",
                                };
                                const path =
                                  actionPaths[reminder.type] || "/halogate-admin/communications";
                                window.location.href = path;
                                toast({
                                  title: "Navigating to Action",
                                  description: `Opening${reminder.type.replace("_", " ")}workflow for${reminder.clientName}`,
                                });
                              }}
                            >
                              {" "}
                              <ArrowRight className="h-4 w-4 mr-2" /> Take Action
                            </Button>{" "}
                          </div>{" "}
                        </div>
                      ))
                  )}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </TabsContent>{" "}
          <TabsContent value="tickets" className="space-y-4">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg">Automation Loop Tickets</CardTitle>{" "}
                <CardDescription>Engineering backlog items generated from QBR</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-3">
                  {" "}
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
                        {" "}
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          {" "}
                          <div className="flex-1">
                            {" "}
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              {" "}
                              <p className="font-medium">{ticket.title}</p>{" "}
                              <TicketPriorityBadge priority={ticket.priority} />{" "}
                              <TicketStatusBadge status={ticket.status} />{" "}
                            </div>{" "}
                            <p className="text-sm text-muted-foreground mb-2">
                              {ticket.description}
                            </p>{" "}
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              {" "}
                              <span>Client: {ticket.clientName}</span>{" "}
                              <span>Source: {(ticket.sourceType || "").toUpperCase()}</span>{" "}
                              <span>
                                Created {formatDistanceToNow(new Date(ticket.createdAt))} ago
                              </span>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            {ticket.status === "open" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  updateTicketMutation.mutate({
                                    id: ticket.id,
                                    status: "in_progress",
                                  })
                                }
                                disabled={updateTicketMutation.isPending}
                                data-testid={`button-start-${ticket.id}`}
                              >
                                {" "}
                                Start
                              </Button>
                            )}
                            {ticket.status === "in_progress" && (
                              <Button
                                size="sm"
                                onClick={() =>
                                  updateTicketMutation.mutate({ id: ticket.id, status: "resolved" })
                                }
                                disabled={updateTicketMutation.isPending}
                                data-testid={`button-resolve-${ticket.id}`}
                              >
                                {" "}
                                Resolve
                              </Button>
                            )}
                          </div>{" "}
                        </div>{" "}
                      </div>
                    ))
                  )}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </TabsContent>{" "}
        </Tabs>{" "}
        <Card className="bg-muted/30 border-dashed">
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="text-lg flex items-center gap-2">
              {" "}
              <RefreshCw className="h-5 w-5" /> The Automation Loop
            </CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <p className="text-sm text-muted-foreground mb-4">Use feedback from QBRs</p>{" "}
            <div className="grid gap-4 md:grid-cols-3">
              {" "}
              <div className="flex items-start gap-3">
                {" "}
                <div className="p-2 rounded-lg bg-red-500/10">
                  {" "}
                  <TrendingDown className="h-5 w-5 text-red-500" />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="font-medium text-sm">Performance Issues</p>{" "}
                  <p className="text-xs text-muted-foreground">
                    QBR shows latency creeping up triggers a
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex items-start gap-3">
                {" "}
                <div className="p-2 rounded-lg bg-orange-500/10">
                  {" "}
                  <AlertCircle className="h-5 w-5 text-orange-500" />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="font-medium text-sm">Onboarding Friction</p>{" "}
                  <p className="text-xs text-muted-foreground">
                    Survey shows migration difficulty triggers an
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex items-start gap-3">
                {" "}
                <div className="p-2 rounded-lg bg-green-500/10">
                  {" "}
                  <CheckCircle className="h-5 w-5 text-green-500" />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="font-medium text-sm">Feature Requests</p>{" "}
                  <p className="text-xs text-muted-foreground">
                    "One Thing" answers become backlog items
                  </p>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
    </div>
  );
}
