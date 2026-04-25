import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  CertificationPageHeader,
  CertificationEmptyState,
} from "@/components/audit/CertificationPageHeader";
import { getCertificationConfig } from "@/lib/certificationConfig";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ContentSkeleton } from "@/components/ui/content-skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Siren,
  AlertTriangle,
  Clock,
  Shield,
  Bell,
  CheckCircle2,
  XCircle,
  FileText,
  Plus,
  Search,
  X,
  Filter,
} from "lucide-react";

interface SummaryData {
  total: number;
  byStatus: {
    detected: number;
    contained: number;
    eradicated: number;
    recovered: number;
    closed: number;
  };
  bySeverity: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  breachesPending: number;
}

interface Incident {
  id: string;
  title: string;
  description?: string;
  severity: string;
  status: string;
  category: string;
  detectedAt: string;
  assignedTo?: string;
  slaDue?: string;
  postMortemCompleted?: boolean;
  rootCause?: string;
  lessonsLearned?: string;
  preventiveMeasures?: string;
}

interface SlaItem {
  id: string;
  title: string;
  severity: string;
  slaDue: string;
  timeRemaining: number;
  timeRemainingLabel: string;
  status: "on_track" | "at_risk" | "breached";
  progressPercent: number;
}

interface BreachItem {
  id: string;
  title: string;
  dataSubjectsAffected: number;
  deadline72h: string;
  notificationStatus: "notified" | "pending" | "overdue";
  regulatoryBody: string;
}

interface ApiResponse<T> {
  success?: boolean;
  data: T;
}

const incidentFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  severity: z.string().min(1, "Severity is required"),
  category: z.string().min(1, "Category is required"),
  assignedTo: z.string().optional(),
});

type IncidentFormValues = z.infer<typeof incidentFormSchema>;

function severityBadgeVariant(level: string): "destructive" | "default" | "secondary" | "outline" {
  switch (level) {
    case "critical":
      return "destructive";
    case "high":
      return "default";
    case "medium":
      return "secondary";
    case "low":
      return "outline";
    default:
      return "outline";
  }
}

function statusBadgeVariant(status: string): "destructive" | "default" | "secondary" | "outline" {
  switch (status) {
    case "detected":
      return "destructive";
    case "contained":
      return "default";
    case "eradicated":
      return "secondary";
    case "recovered":
      return "secondary";
    case "closed":
      return "outline";
    default:
      return "outline";
  }
}

function notificationBadgeVariant(
  status: string,
): "destructive" | "default" | "secondary" | "outline" {
  switch (status) {
    case "notified":
      return "default";
    case "pending":
      return "secondary";
    case "overdue":
      return "destructive";
    default:
      return "outline";
  }
}

function slaBadgeColor(status: string): string {
  switch (status) {
    case "on_track":
      return "text-green-600 dark:text-green-400";
    case "at_risk":
      return "text-amber-600 dark:text-amber-400";
    case "breached":
      return "text-red-600 dark:text-red-400";
    default:
      return "text-muted-foreground";
  }
}

function SummaryCard({
  title,
  value,
  icon: Icon,
  variant,
}: {
  title: string;
  value: string | number;
  icon: typeof Siren;
  variant?: "default" | "destructive";
}) {
  return (
    <Card data-testid={`card-summary-${title.toLowerCase().replace(/\s+/g, "-")}`}>
      {" "}
      <CardContent className="p-4">
        {" "}
        <div className="flex items-center gap-3">
          {" "}
          <div className="p-2.5 rounded-lg bg-primary/10">
            {" "}
            <Icon className="h-5 w-5 text-primary" />{" "}
          </div>{" "}
          <div>
            {" "}
            <p
              className="text-2xl font-bold"
              data-testid={`text-value-${title.toLowerCase().replace(/\s+/g, "-")}`}
            >
              {" "}
              {variant === "destructive" ? <Badge variant="destructive">{value}</Badge> : value}
            </p>{" "}
            <p className="text-xs text-muted-foreground">{title}</p>{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function LoadingSkeleton() {
  return <ContentSkeleton cards={4} />;
}

function NewIncidentDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();

  const form = useForm<IncidentFormValues>({
    resolver: zodResolver(incidentFormSchema),
    defaultValues: {
      title: "",
      severity: "medium",
      category: "security",
      assignedTo: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: IncidentFormValues) => {
      return apiRequest("POST", "/api/incident-response/incidents", values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/incident-response/incidents"] });
      queryClient.invalidateQueries({ queryKey: ["/api/incident-response/summary"] });
      queryClient.invalidateQueries({ queryKey: ["/api/incident-response/sla-status"] });
      toast({
        title: "Incident Created",
        description: "A new incident has been logged successfully.",
      });
      onOpenChange(false);
      form.reset();
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {" "}
      <DialogContent className="sm:max-w-[500px]">
        {" "}
        <DialogHeader>
          {" "}
          <DialogTitle>New Incident</DialogTitle>{" "}
          <DialogDescription>
            {" "}
            Log a new security incident for tracking and response.
          </DialogDescription>{" "}
        </DialogHeader>{" "}
        <Form {...form}>
          {" "}
          <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
            {" "}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>Title</FormLabel>{" "}
                  <FormControl>
                    {" "}
                    <Input {...field} data-testid="input-incident-title" />{" "}
                  </FormControl>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>Description</FormLabel>{" "}
                  <FormControl>
                    {" "}
                    <Textarea {...field} data-testid="input-incident-description" />{" "}
                  </FormControl>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
            <div className="grid grid-cols-2 gap-4">
              {" "}
              <FormField
                control={form.control}
                name="severity"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Severity</FormLabel>{" "}
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      {" "}
                      <FormControl>
                        {" "}
                        <SelectTrigger data-testid="select-incident-severity">
                          {" "}
                          <SelectValue />{" "}
                        </SelectTrigger>{" "}
                      </FormControl>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="critical">Critical</SelectItem>{" "}
                        <SelectItem value="high">High</SelectItem>{" "}
                        <SelectItem value="medium">Medium</SelectItem>{" "}
                        <SelectItem value="low">Low</SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Category</FormLabel>{" "}
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      {" "}
                      <FormControl>
                        {" "}
                        <SelectTrigger data-testid="select-incident-category">
                          {" "}
                          <SelectValue />{" "}
                        </SelectTrigger>{" "}
                      </FormControl>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="security">Security</SelectItem>{" "}
                        <SelectItem value="data_breach">Data Breach</SelectItem>{" "}
                        <SelectItem value="system_outage">System Outage</SelectItem>{" "}
                        <SelectItem value="unauthorized_access">Unauthorized Access</SelectItem>{" "}
                        <SelectItem value="malware">Malware</SelectItem>{" "}
                        <SelectItem value="phishing">Phishing</SelectItem>{" "}
                        <SelectItem value="other">Other</SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
            </div>{" "}
            <FormField
              control={form.control}
              name="assignedTo"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>Assigned To</FormLabel>{" "}
                  <FormControl>
                    {" "}
                    <Input {...field} data-testid="input-incident-assigned-to" />{" "}
                  </FormControl>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
            <DialogFooter>
              {" "}
              <Button
                type="submit"
                disabled={mutation.isPending}
                data-testid="button-save-incident"
              >
                {" "}
                {mutation.isPending ? "Saving..." : "Create Incident"}
              </Button>{" "}
            </DialogFooter>{" "}
          </form>{" "}
        </Form>{" "}
      </DialogContent>{" "}
    </Dialog>
  );
}

function RegistryTab() {
  const [addOpen, setAddOpen] = useState(false);
  const [incidentSearch, setIncidentSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [incidentStatusFilter, setIncidentStatusFilter] = useState("all");

  const { data, isLoading, isError } = useQuery<ApiResponse<Incident[]>>({
    queryKey: ["/api/incident-response/incidents"],
  });

  const incidents = data?.data || [];

  const filteredIncidents = useMemo(() => {
    return incidents.filter((inc) => {
      const matchesSearch =
        !incidentSearch || inc.title.toLowerCase().includes(incidentSearch.toLowerCase());
      const matchesSeverity = severityFilter === "all" || inc.severity === severityFilter;
      const matchesStatus = incidentStatusFilter === "all" || inc.status === incidentStatusFilter;
      return matchesSearch && matchesSeverity && matchesStatus;
    });
  }, [incidents, incidentSearch, severityFilter, incidentStatusFilter]);

  if (isLoading) return <LoadingSkeleton />;

  return (
    <div className="space-y-4">
      {" "}
      <Card>
        {" "}
        <CardHeader className="flex flex-row items-center justify-between gap-2 flex-wrap">
          {" "}
          <CardTitle className="text-lg">Incident Registry</CardTitle>{" "}
          <Button onClick={() => setAddOpen(true)} data-testid="button-new-incident">
            {" "}
            <Plus className="h-4 w-4 mr-2" /> New Incident
          </Button>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {/* Search + Filter bar */}
          {incidents.length > 0 && (
            <div className="flex flex-col sm:flex-row gap-2 mb-4">
              {" "}
              <div className="relative flex-1">
                {" "}
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
                <Input
                  placeholder="Search incidents..."
                  value={incidentSearch}
                  onChange={(e) => setIncidentSearch(e.target.value)}
                  className="pl-9"
                  data-testid="input-search-incidents"
                />{" "}
                {incidentSearch && (
                  <button
                    onClick={() => setIncidentSearch("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {" "}
                    <X className="h-3 w-3" />{" "}
                  </button>
                )}
              </div>{" "}
              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                {" "}
                <SelectTrigger
                  className="w-full sm:w-36"
                  data-testid="select-incident-severity-filter"
                >
                  {" "}
                  <Filter className="h-4 w-4 mr-2" /> <SelectValue placeholder="Severity" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Severities</SelectItem>{" "}
                  <SelectItem value="critical">Critical</SelectItem>{" "}
                  <SelectItem value="high">High</SelectItem>{" "}
                  <SelectItem value="medium">Medium</SelectItem>{" "}
                  <SelectItem value="low">Low</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
              <Select value={incidentStatusFilter} onValueChange={setIncidentStatusFilter}>
                {" "}
                <SelectTrigger
                  className="w-full sm:w-36"
                  data-testid="select-incident-status-filter"
                >
                  {" "}
                  <SelectValue placeholder="Status" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Statuses</SelectItem>{" "}
                  <SelectItem value="detected">Detected</SelectItem>{" "}
                  <SelectItem value="contained">Contained</SelectItem>{" "}
                  <SelectItem value="eradicated">Eradicated</SelectItem>{" "}
                  <SelectItem value="recovered">Recovered</SelectItem>{" "}
                  <SelectItem value="closed">Closed</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>
          )}
          {incidents.length === 0 ? (
            <p
              className="text-sm text-muted-foreground py-8 text-center"
              data-testid="text-no-incidents"
            >
              No incidents recorded
            </p>
          ) : filteredIncidents.length === 0 ? (
            <div className="text-center py-8">
              {" "}
              <p className="text-sm text-muted-foreground">No incidents match your filters</p>{" "}
            </div>
          ) : (
            <div className="overflow-x-auto">
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Title</TableHead> <TableHead>Severity</TableHead>{" "}
                    <TableHead>Status</TableHead> <TableHead>Category</TableHead>{" "}
                    <TableHead>Detected</TableHead> <TableHead>Assigned To</TableHead>{" "}
                    <TableHead>SLA Due</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {filteredIncidents.map((incident) => (
                    <TableRow key={incident.id} data-testid={`row-incident-${incident.id}`}>
                      {" "}
                      <TableCell
                        className="font-medium"
                        data-testid={`text-incident-title-${incident.id}`}
                      >
                        {" "}
                        {incident.title}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge
                          variant={severityBadgeVariant(incident.severity)}
                          data-testid={`badge-severity-${incident.id}`}
                        >
                          {" "}
                          {incident.severity}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge
                          variant={statusBadgeVariant(incident.status)}
                          data-testid={`badge-status-${incident.id}`}
                        >
                          {" "}
                          {incident.status}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-category-${incident.id}`}>
                        {" "}
                        {incident.category}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-detected-${incident.id}`}>
                        {" "}
                        {incident.detectedAt
                          ? new Date(incident.detectedAt).toLocaleDateString()
                          : "N/A"}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-assigned-${incident.id}`}>
                        {" "}
                        {incident.assignedTo || "Unassigned"}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-sla-due-${incident.id}`}>
                        {" "}
                        {incident.slaDue ? new Date(incident.slaDue).toLocaleDateString() : "N/A"}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                </TableBody>{" "}
              </Table>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <NewIncidentDialog open={addOpen} onOpenChange={setAddOpen} />{" "}
    </div>
  );
}

function SlaStatusTab() {
  const { data, isLoading, isError } = useQuery<ApiResponse<SlaItem[]>>({
    queryKey: ["/api/incident-response/sla-status"],
  });

  const slaItems = data?.data || [];

  if (isLoading) return <LoadingSkeleton />;

  if (slaItems.length === 0) {
    return (
      <Card>
        {" "}
        <CardContent className="py-8 text-center">
          {" "}
          <p className="text-sm text-muted-foreground" data-testid="text-no-sla-items">
            {" "}
            No active SLA tracking items.
          </p>{" "}
        </CardContent>{" "}
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {" "}
      {slaItems.map((item) => (
        <Card key={item.id} data-testid={`card-sla-${item.id}`}>
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex flex-col gap-3">
              {" "}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                {" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Clock className="h-4 w-4 text-muted-foreground" />{" "}
                  <span className="font-medium" data-testid={`text-sla-title-${item.id}`}>
                    {" "}
                    {item.title}
                  </span>{" "}
                  <Badge
                    variant={severityBadgeVariant(item.severity)}
                    data-testid={`badge-sla-severity-${item.id}`}
                  >
                    {" "}
                    {item.severity}
                  </Badge>{" "}
                </div>{" "}
                <Badge
                  variant={
                    item.status === "breached"
                      ? "destructive"
                      : item.status === "at_risk"
                        ? "secondary"
                        : "outline"
                  }
                  data-testid={`badge-sla-status-${item.id}`}
                  className={slaBadgeColor(item.status)}
                >
                  {" "}
                  {item.status === "on_track"
                    ? "On Track"
                    : item.status === "at_risk"
                      ? "At Risk"
                      : "Breached"}
                </Badge>{" "}
              </div>{" "}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm text-muted-foreground">
                {" "}
                <div data-testid={`text-sla-due-date-${item.id}`}>
                  {" "}
                  Due: {item.slaDue ? new Date(item.slaDue).toLocaleString() : "N/A"}
                </div>{" "}
                <div data-testid={`text-sla-remaining-${item.id}`}>
                  {" "}
                  Remaining: {item.timeRemainingLabel || `${item.timeRemaining}h`}
                </div>{" "}
                <div data-testid={`text-sla-progress-${item.id}`}>
                  {" "}
                  Progress: {item.progressPercent}%
                </div>{" "}
              </div>{" "}
              <Progress
                value={Math.max(0, Math.min(100, item.progressPercent))}
                className="h-2"
                data-testid={`progress-sla-${item.id}`}
              />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      ))}
    </div>
  );
}

function BreachNotificationsTab() {
  const { data, isLoading, isError } = useQuery<ApiResponse<BreachItem[]>>({
    queryKey: ["/api/incident-response/breach-notifications"],
  });

  const breaches = data?.data || [];

  if (isLoading) return <LoadingSkeleton />;

  return (
    <Card>
      {" "}
      <CardHeader>
        {" "}
        <CardTitle className="text-lg">Breach Notifications</CardTitle>{" "}
        <CardDescription>GDPR Article 33-34 breach notification tracking</CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        {breaches.length === 0 ? (
          <p
            className="text-sm text-muted-foreground py-8 text-center"
            data-testid="text-no-breaches"
          >
            {" "}
            No data breach notifications pending.
          </p>
        ) : (
          <div className="overflow-x-auto">
            {" "}
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Title</TableHead> <TableHead>Data Subjects Affected</TableHead>{" "}
                  <TableHead>72-Hour Deadline</TableHead> <TableHead>Notification Status</TableHead>{" "}
                  <TableHead>Regulatory Body</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {breaches.map((breach) => (
                  <TableRow key={breach.id} data-testid={`row-breach-${breach.id}`}>
                    {" "}
                    <TableCell
                      className="font-medium"
                      data-testid={`text-breach-title-${breach.id}`}
                    >
                      {" "}
                      {breach.title}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-breach-subjects-${breach.id}`}>
                      {" "}
                      {breach.dataSubjectsAffected?.toLocaleString() || "Unknown"}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-breach-deadline-${breach.id}`}>
                      {" "}
                      {breach.deadline72h ? new Date(breach.deadline72h).toLocaleString() : "N/A"}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        variant={notificationBadgeVariant(breach.notificationStatus)}
                        data-testid={`badge-breach-status-${breach.id}`}
                      >
                        {" "}
                        {breach.notificationStatus}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-breach-regulatory-${breach.id}`}>
                      {" "}
                      {breach.regulatoryBody || "N/A"}
                    </TableCell>{" "}
                  </TableRow>
                ))}
              </TableBody>{" "}
            </Table>{" "}
          </div>
        )}
      </CardContent>{" "}
    </Card>
  );
}

function PostMortemsTab() {
  const { data, isLoading, isError } = useQuery<ApiResponse<Incident[]>>({
    queryKey: ["/api/incident-response/incidents"],
  });

  const incidents = data?.data || [];
  const closedIncidents = incidents.filter(
    (i) =>
      i.status === "closed" &&
      (i.rootCause || i.lessonsLearned || i.preventiveMeasures || i.postMortemCompleted),
  );

  if (isLoading) return <LoadingSkeleton />;

  if (closedIncidents.length === 0) {
    return (
      <Card>
        {" "}
        <CardContent className="py-8 text-center">
          {" "}
          <p className="text-sm text-muted-foreground" data-testid="text-no-post-mortems">
            No post-mortem reports available
          </p>{" "}
        </CardContent>{" "}
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {" "}
      {closedIncidents.map((incident) => (
        <Card key={incident.id} data-testid={`card-postmortem-${incident.id}`}>
          {" "}
          <CardHeader>
            {" "}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              {" "}
              <CardTitle className="text-lg" data-testid={`text-postmortem-title-${incident.id}`}>
                {" "}
                {incident.title}
              </CardTitle>{" "}
              <Badge
                variant={incident.postMortemCompleted ? "default" : "secondary"}
                data-testid={`badge-postmortem-status-${incident.id}`}
              >
                {" "}
                {incident.postMortemCompleted ? "Completed" : "In Progress"}
              </Badge>{" "}
            </div>{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-3">
            {" "}
            {incident.rootCause && (
              <div>
                {" "}
                <p className="text-sm font-medium flex items-center gap-1">
                  {" "}
                  <AlertTriangle className="h-3.5 w-3.5" /> Root Cause
                </p>{" "}
                <p
                  className="text-sm text-muted-foreground mt-1"
                  data-testid={`text-root-cause-${incident.id}`}
                >
                  {" "}
                  {incident.rootCause}
                </p>{" "}
              </div>
            )}
            {incident.lessonsLearned && (
              <div>
                {" "}
                <p className="text-sm font-medium flex items-center gap-1">
                  {" "}
                  <FileText className="h-3.5 w-3.5" /> Lessons Learned
                </p>{" "}
                <p
                  className="text-sm text-muted-foreground mt-1"
                  data-testid={`text-lessons-${incident.id}`}
                >
                  {" "}
                  {incident.lessonsLearned}
                </p>{" "}
              </div>
            )}
            {incident.preventiveMeasures && (
              <div>
                {" "}
                <p className="text-sm font-medium flex items-center gap-1">
                  {" "}
                  <Shield className="h-3.5 w-3.5" /> Preventive Measures
                </p>{" "}
                <p
                  className="text-sm text-muted-foreground mt-1"
                  data-testid={`text-preventive-${incident.id}`}
                >
                  {" "}
                  {incident.preventiveMeasures}
                </p>{" "}
              </div>
            )}
          </CardContent>{" "}
        </Card>
      ))}
    </div>
  );
}

export default function IncidentResponse() {
  const {
    data: summaryData,
    isLoading: summaryLoading,
    isError: summaryError,
  } = useQuery<ApiResponse<SummaryData>>({
    queryKey: ["/api/incident-response/summary"],
  });

  const { data: slaData } = useQuery<ApiResponse<SlaItem[]>>({
    queryKey: ["/api/incident-response/sla-status"],
  });

  const summary = summaryData?.data;
  const slaItems = slaData?.data || [];

  const activeCount = summary ? summary.total - (summary.byStatus?.closed || 0) : 0;

  const slaOnTrack =
    slaItems.length > 0
      ? Math.round((slaItems.filter((s) => s.status === "on_track").length / slaItems.length) * 100)
      : 100;

  const certConfig = getCertificationConfig("incident-response");

  return (
    <div className="space-y-6" data-testid="page-incident-response">
      {" "}
      <div>
        {" "}
        <h1 className="text-2xl font-bold" data-testid="text-page-title">
          Incident Response
        </h1>{" "}
        <p className="text-sm text-muted-foreground" data-testid="text-page-subtitle">
          {" "}
          ISO 27001 A.5.24-5.28 | GDPR Art 33-34
        </p>{" "}
      </div>{" "}
      {certConfig && (
        <CertificationPageHeader
          isoClause={certConfig.isoClause}
          clauseTitle={certConfig.clauseTitle}
          description={certConfig.description}
          standard={certConfig.standard}
          auditorExpects={certConfig.auditorExpects.map((e, i) => ({
            ...e,
            met:
              i === 0
                ? true
                : i === 1
                  ? (summary?.total || 0) > 0
                  : i === 2
                    ? slaItems.length > 0
                    : i === 3
                      ? summary?.breachesPending !== undefined
                      : (summary?.total || 0) > 0,
          }))}
          gettingStartedSteps={certConfig.gettingStartedSteps}
          recordCount={summary?.total ?? 0}
        />
      )}
      {summaryLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {" "}
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              {" "}
              <CardContent className="p-4">
                {" "}
                <Skeleton className="h-5 w-10 mb-2" /> <Skeleton className="h-8 w-16 mb-1" />{" "}
                <Skeleton className="h-3 w-24" />{" "}
              </CardContent>{" "}
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {" "}
          <SummaryCard title="Total Incidents" value={summary?.total || 0} icon={Siren} />{" "}
          <SummaryCard
            title="Active"
            value={activeCount}
            icon={AlertTriangle}
            variant={activeCount > 0 ? "destructive" : undefined}
          />{" "}
          <SummaryCard
            title="Breaches Pending"
            value={summary?.breachesPending || 0}
            icon={Bell}
            variant={(summary?.breachesPending || 0) > 0 ? "destructive" : undefined}
          />{" "}
          <SummaryCard title="SLA Compliance" value={`${slaOnTrack}%`} icon={CheckCircle2} />{" "}
        </div>
      )}
      <Tabs defaultValue="registry" data-testid="tabs-incident-response">
        {" "}
        <TabsList data-testid="tabslist-incident-response">
          {" "}
          <TabsTrigger value="registry" data-testid="tab-registry">
            Registry
          </TabsTrigger>{" "}
          <TabsTrigger value="sla-status" data-testid="tab-sla-status">
            SLA Status
          </TabsTrigger>{" "}
          <TabsTrigger value="breach-notifications" data-testid="tab-breach-notifications">
            Breach Notifications
          </TabsTrigger>{" "}
          <TabsTrigger value="post-mortems" data-testid="tab-post-mortems">
            Post-Mortems
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="registry" className="mt-4">
          {" "}
          <RegistryTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="sla-status" className="mt-4">
          {" "}
          <SlaStatusTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="breach-notifications" className="mt-4">
          {" "}
          <BreachNotificationsTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="post-mortems" className="mt-4">
          {" "}
          <PostMortemsTab />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
