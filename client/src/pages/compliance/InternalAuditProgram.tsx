import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CertificationPageHeader, CertificationEmptyState } from "@/components/audit/CertificationPageHeader";
import { getCertificationConfig } from "@/lib/certificationConfig";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ClipboardCheck,
  Calendar,
  Search,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  Plus,
  Pencil,
  ChevronDown,
  ChevronUp,
  XCircle,
} from "lucide-react";

interface AuditSummary {
  planned: number;
  inProgress: number;
  completed: number;
  cancelled: number;
  totalFindings: number;
  criticalFindings: number;
  completionRate: number;
}

interface Audit {
  id: string;
  title: string;
  standard: string;
  scope: string;
  criteria: string;
  plannedStartDate: string;
  plannedEndDate: string;
  actualStartDate?: string | null;
  actualEndDate?: string | null;
  leadAuditor: string;
  auditorIndependenceVerified: boolean;
  auditorIndependenceNotes?: string;
  status: string;
  findingsCount?: number;
  criticalFindings?: number;
  majorFindings?: number;
  minorFindings?: number;
  observations?: number;
  summary?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface ApiResponse<T> {
  data: T;
}

const auditFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  standard: z.string().min(1, "Standard is required"),
  scope: z.string().min(1, "Scope is required"),
  criteria: z.string().optional().default(""),
  plannedStartDate: z.string().min(1, "Planned start date is required"),
  plannedEndDate: z.string().min(1, "Planned end date is required"),
  leadAuditor: z.string().min(1, "Lead auditor is required"),
  auditorIndependenceVerified: z.boolean().default(false),
  auditorIndependenceNotes: z.string().optional().default(""),
  status: z.string().default("planned"),
  summary: z.string().optional().default(""),
});

type AuditFormValues = z.infer<typeof auditFormSchema>;

function statusBadgeVariant(status: string): "default" | "destructive" | "secondary" | "outline" {
  switch (status) {
    case "planned": return "outline";
    case "in_progress": return "default";
    case "completed": return "secondary";
    case "cancelled": return "secondary";
    default: return "outline";
  }
}

function statusLabel(status: string): string {
  switch (status) {
    case "planned": return "Planned";
    case "in_progress": return "In Progress";
    case "completed": return "Completed";
    case "cancelled": return "Cancelled";
    default: return status;
  }
}

function SummaryCard({ title, value, icon: Icon, testId }: {
  title: string;
  value: string | number;
  icon: typeof ClipboardCheck;
  testId: string;
}) {
  return (
    <Card data-testid={testId}>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-primary/10">
            <Icon className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-2xl font-bold" data-testid={`${testId}-value`}>{value}</p>
            <p className="text-xs text-muted-foreground">{title}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <Skeleton className="h-5 w-10 mb-2" />
              <Skeleton className="h-8 w-16 mb-1" />
              <Skeleton className="h-3 w-24" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardContent className="p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-4 py-3">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-24" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function AuditDialog({ audit, open, onOpenChange }: {
  audit?: Audit;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();
  const isEdit = !!audit;

  const form = useForm<AuditFormValues>({
    resolver: zodResolver(auditFormSchema),
    defaultValues: {
      title: audit?.title || "",
      standard: audit?.standard || "ISO 27001",
      scope: audit?.scope || "",
      criteria: audit?.criteria || "",
      plannedStartDate: audit?.plannedStartDate?.split("T")[0] || "",
      plannedEndDate: audit?.plannedEndDate?.split("T")[0] || "",
      leadAuditor: audit?.leadAuditor || "",
      auditorIndependenceVerified: audit?.auditorIndependenceVerified || false,
      auditorIndependenceNotes: audit?.auditorIndependenceNotes || "",
      status: audit?.status || "planned",
      summary: audit?.summary || "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: AuditFormValues) => {
      if (isEdit) {
        return apiRequest("PATCH", `/api/internal-audit/audits/${audit.id}`, values);
      }
      return apiRequest("POST", "/api/internal-audit/audits", values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/internal-audit/audits"] });
      queryClient.invalidateQueries({ queryKey: ["/api/internal-audit/schedule"] });
      queryClient.invalidateQueries({ queryKey: ["/api/internal-audit/summary"] });
      toast({
        title: isEdit ? "Audit Updated" : "Audit Scheduled",
        description: isEdit ? "The audit has been updated successfully." : "A new audit has been scheduled.",
      });
      onOpenChange(false);
      form.reset();
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Audit" : "Schedule Audit"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update the audit information below." : "Enter the details for the new audit."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input {...field} data-testid="input-audit-title" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="standard"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Standard</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-audit-standard">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="ISO 27001">ISO 27001</SelectItem>
                        <SelectItem value="ISO 27701">ISO 27701</SelectItem>
                        <SelectItem value="SOC 2">SOC 2</SelectItem>
                        <SelectItem value="GDPR">GDPR</SelectItem>
                        <SelectItem value="NIST CSF">NIST CSF</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-audit-status">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="planned">Planned</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="scope"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Scope</FormLabel>
                  <FormControl>
                    <Textarea {...field} data-testid="input-audit-scope" className="resize-none" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="criteria"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Criteria</FormLabel>
                  <FormControl>
                    <Textarea {...field} data-testid="input-audit-criteria" className="resize-none" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="plannedStartDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Planned Start</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} data-testid="input-audit-start-date" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="plannedEndDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Planned End</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} data-testid="input-audit-end-date" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="leadAuditor"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Lead Auditor</FormLabel>
                  <FormControl>
                    <Input {...field} data-testid="input-audit-auditor" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="auditorIndependenceVerified"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Independence Verified</FormLabel>
                  <Select
                    onValueChange={(v) => field.onChange(v === "true")}
                    defaultValue={field.value ? "true" : "false"}
                  >
                    <FormControl>
                      <SelectTrigger data-testid="select-audit-independence">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="true">Yes</SelectItem>
                      <SelectItem value="false">No</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="auditorIndependenceNotes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Independence Notes</FormLabel>
                  <FormControl>
                    <Textarea {...field} data-testid="input-audit-independence-notes" className="resize-none" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="summary"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Summary</FormLabel>
                  <FormControl>
                    <Textarea {...field} data-testid="input-audit-summary" className="resize-none" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={mutation.isPending} data-testid="button-save-audit">
                {mutation.isPending ? "Saving..." : (isEdit ? "Update" : "Schedule")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function AuditScheduleTab() {
  const [addOpen, setAddOpen] = useState(false);
  const [editAudit, setEditAudit] = useState<Audit | undefined>();
  const [editOpen, setEditOpen] = useState(false);

  const { data, isLoading } = useQuery<ApiResponse<Audit[]>>({
    queryKey: ["/api/internal-audit/schedule"],
  });

  const schedule = data?.data || [];

  if (isLoading) return <LoadingSkeleton />;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 flex-wrap">
          <div>
            <CardTitle className="text-lg">Audit Schedule</CardTitle>
            <CardDescription>Planned and upcoming audits ordered by date</CardDescription>
          </div>
          <Button onClick={() => setAddOpen(true)} data-testid="button-schedule-audit">
            <Plus className="h-4 w-4 mr-2" />
            Schedule Audit
          </Button>
        </CardHeader>
        <CardContent>
          {schedule.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center" data-testid="text-no-scheduled-audits">
              No audits scheduled. Schedule your first audit to get started.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Standard</TableHead>
                    <TableHead>Planned Start</TableHead>
                    <TableHead>Planned End</TableHead>
                    <TableHead>Auditor</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Independence</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {schedule.map((audit) => (
                    <TableRow key={audit.id} data-testid={`row-schedule-${audit.id}`}>
                      <TableCell className="font-medium" data-testid={`text-schedule-title-${audit.id}`}>
                        {audit.title}
                      </TableCell>
                      <TableCell data-testid={`text-schedule-standard-${audit.id}`}>
                        <Badge variant="outline">{audit.standard}</Badge>
                      </TableCell>
                      <TableCell data-testid={`text-schedule-start-${audit.id}`}>
                        {audit.plannedStartDate ? new Date(audit.plannedStartDate).toLocaleDateString() : "-"}
                      </TableCell>
                      <TableCell data-testid={`text-schedule-end-${audit.id}`}>
                        {audit.plannedEndDate ? new Date(audit.plannedEndDate).toLocaleDateString() : "-"}
                      </TableCell>
                      <TableCell data-testid={`text-schedule-auditor-${audit.id}`}>
                        {audit.leadAuditor}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={statusBadgeVariant(audit.status)}
                          className={audit.status === "completed" ? "bg-green-600 text-white no-default-hover-elevate" : ""}
                          data-testid={`badge-schedule-status-${audit.id}`}
                        >
                          {statusLabel(audit.status)}
                        </Badge>
                      </TableCell>
                      <TableCell data-testid={`icon-independence-${audit.id}`}>
                        {audit.auditorIndependenceVerified ? (
                          <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                        ) : (
                          <XCircle className="h-5 w-5 text-muted-foreground" />
                        )}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => { setEditAudit(audit); setEditOpen(true); }}
                          data-testid={`button-edit-schedule-${audit.id}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <AuditDialog open={addOpen} onOpenChange={setAddOpen} />
      <AuditDialog audit={editAudit} open={editOpen} onOpenChange={setEditOpen} />
    </div>
  );
}

function AuditDetailsTab() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editAudit, setEditAudit] = useState<Audit | undefined>();
  const [editOpen, setEditOpen] = useState(false);

  const { data, isLoading } = useQuery<ApiResponse<Audit[]>>({
    queryKey: ["/api/internal-audit/audits"],
  });

  const audits = data?.data || [];

  if (isLoading) return <LoadingSkeleton />;

  if (audits.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-sm text-muted-foreground" data-testid="text-no-audits">
            No audits found. Schedule an audit from the Audit Schedule tab.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {audits.map((audit) => {
        const isExpanded = expandedId === audit.id;
        return (
          <Card key={audit.id} data-testid={`card-audit-${audit.id}`}>
            <CardHeader
              className="flex flex-row items-center justify-between gap-2 flex-wrap cursor-pointer"
              onClick={() => setExpandedId(isExpanded ? null : audit.id)}
              data-testid={`button-expand-audit-${audit.id}`}
            >
              <div className="flex items-center gap-3 flex-wrap">
                <ClipboardCheck className="h-5 w-5 text-primary" />
                <div>
                  <CardTitle className="text-base" data-testid={`text-audit-title-${audit.id}`}>
                    {audit.title}
                  </CardTitle>
                  <CardDescription>{audit.standard}</CardDescription>
                </div>
                <Badge
                  variant={statusBadgeVariant(audit.status)}
                  className={audit.status === "completed" ? "bg-green-600 text-white no-default-hover-elevate" : ""}
                  data-testid={`badge-audit-status-${audit.id}`}
                >
                  {statusLabel(audit.status)}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={(e) => { e.stopPropagation(); setEditAudit(audit); setEditOpen(true); }}
                  data-testid={`button-edit-audit-${audit.id}`}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </div>
            </CardHeader>
            {isExpanded && (
              <CardContent className="space-y-4" data-testid={`content-audit-${audit.id}`}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Scope</p>
                    <p className="text-sm mt-1" data-testid={`text-audit-scope-${audit.id}`}>
                      {audit.scope || "Not specified"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Criteria</p>
                    <p className="text-sm mt-1" data-testid={`text-audit-criteria-${audit.id}`}>
                      {audit.criteria || "Not specified"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Lead Auditor</p>
                    <div className="flex items-center gap-2 mt-1">
                      <UserCheck className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm" data-testid={`text-audit-auditor-${audit.id}`}>
                        {audit.leadAuditor}
                      </span>
                      {audit.auditorIndependenceVerified ? (
                        <Badge variant="outline" className="text-green-600 dark:text-green-400">
                          Independent
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-muted-foreground">
                          Not Verified
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Planned Dates</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm" data-testid={`text-audit-dates-${audit.id}`}>
                        {audit.plannedStartDate ? new Date(audit.plannedStartDate).toLocaleDateString() : "N/A"}
                        {" - "}
                        {audit.plannedEndDate ? new Date(audit.plannedEndDate).toLocaleDateString() : "N/A"}
                      </span>
                    </div>
                  </div>
                </div>

                {audit.auditorIndependenceNotes && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Independence Notes</p>
                    <p className="text-sm mt-1" data-testid={`text-audit-independence-notes-${audit.id}`}>
                      {audit.auditorIndependenceNotes}
                    </p>
                  </div>
                )}

                {(audit.status === "in_progress" || audit.status === "completed") && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Findings Breakdown</p>
                    <div className="flex items-center gap-3 flex-wrap" data-testid={`findings-breakdown-${audit.id}`}>
                      <Badge variant="destructive">
                        Critical: {audit.criticalFindings || 0}
                      </Badge>
                      <Badge variant="default">
                        Major: {audit.majorFindings || 0}
                      </Badge>
                      <Badge variant="secondary">
                        Minor: {audit.minorFindings || 0}
                      </Badge>
                      <Badge variant="outline">
                        Observations: {audit.observations || 0}
                      </Badge>
                    </div>
                  </div>
                )}

                {audit.summary && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Summary</p>
                    <p className="text-sm mt-1" data-testid={`text-audit-summary-${audit.id}`}>
                      {audit.summary}
                    </p>
                  </div>
                )}
              </CardContent>
            )}
          </Card>
        );
      })}

      <AuditDialog audit={editAudit} open={editOpen} onOpenChange={setEditOpen} />
    </div>
  );
}

function SummaryDashboardTab() {
  const { data: summaryData, isLoading: summaryLoading } = useQuery<ApiResponse<AuditSummary>>({
    queryKey: ["/api/internal-audit/summary"],
  });

  const { data: auditsData, isLoading: auditsLoading } = useQuery<ApiResponse<Audit[]>>({
    queryKey: ["/api/internal-audit/audits"],
  });

  const { data: scheduleData, isLoading: scheduleLoading } = useQuery<ApiResponse<Audit[]>>({
    queryKey: ["/api/internal-audit/schedule"],
  });

  if (summaryLoading || auditsLoading || scheduleLoading) return <LoadingSkeleton />;

  const summary = summaryData?.data;
  const audits = auditsData?.data || [];
  const schedule = scheduleData?.data || [];

  const completionRate = summary?.completionRate || 0;
  const totalFindings = summary?.totalFindings || 0;
  const criticalFindings = summary?.criticalFindings || 0;

  const standardCounts: Record<string, number> = {};
  audits.forEach((a) => {
    standardCounts[a.standard] = (standardCounts[a.standard] || 0) + 1;
  });

  const upcomingAudits = schedule
    .filter((a) => a.status === "planned" || a.status === "in_progress")
    .slice(0, 5);

  const totalMajor = audits.reduce((sum, a) => sum + (a.majorFindings || 0), 0);
  const totalMinor = audits.reduce((sum, a) => sum + (a.minorFindings || 0), 0);
  const totalObservations = audits.reduce((sum, a) => sum + (a.observations || 0), 0);

  return (
    <div className="space-y-6">
      <Card data-testid="card-completion-rate">
        <CardHeader>
          <CardTitle className="text-lg">Audit Completion Rate</CardTitle>
          <CardDescription>Overall progress of the internal audit program</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-sm text-muted-foreground">Progress</span>
              <span className="text-sm font-medium" data-testid="text-completion-rate-value">
                {completionRate}%
              </span>
            </div>
            <Progress value={completionRate} className="h-3" data-testid="progress-completion-rate" />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card data-testid="card-findings-severity">
          <CardHeader>
            <CardTitle className="text-lg">Findings by Severity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
                <span className="text-sm">Critical</span>
              </div>
              <Badge variant="destructive" data-testid="badge-findings-critical">{criticalFindings}</Badge>
            </div>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <span className="text-sm">Major</span>
              </div>
              <Badge variant="default" data-testid="badge-findings-major">{totalMajor}</Badge>
            </div>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Minor</span>
              </div>
              <Badge variant="secondary" data-testid="badge-findings-minor">{totalMinor}</Badge>
            </div>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Observations</span>
              </div>
              <Badge variant="outline" data-testid="badge-findings-observations">{totalObservations}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-audits-by-standard">
          <CardHeader>
            <CardTitle className="text-lg">Audits by Standard</CardTitle>
          </CardHeader>
          <CardContent>
            {Object.keys(standardCounts).length === 0 ? (
              <p className="text-sm text-muted-foreground">No audit data available</p>
            ) : (
              <div className="space-y-3">
                {Object.entries(standardCounts).map(([standard, count]) => (
                  <div
                    key={standard}
                    className="flex items-center justify-between gap-2 flex-wrap"
                    data-testid={`standard-count-${standard.replace(/\s+/g, '-').toLowerCase()}`}
                  >
                    <span className="text-sm">{standard}</span>
                    <Badge variant="outline">{count}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-upcoming-timeline">
        <CardHeader>
          <CardTitle className="text-lg">Upcoming Audit Timeline</CardTitle>
          <CardDescription>Next scheduled audits</CardDescription>
        </CardHeader>
        <CardContent>
          {upcomingAudits.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4" data-testid="text-no-upcoming">
              No upcoming audits scheduled
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingAudits.map((audit) => (
                <div
                  key={audit.id}
                  className="flex items-center justify-between gap-3 flex-wrap p-3 rounded-md border"
                  data-testid={`upcoming-audit-${audit.id}`}
                >
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-primary" />
                    <div>
                      <p className="text-sm font-medium">{audit.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {audit.plannedStartDate ? new Date(audit.plannedStartDate).toLocaleDateString() : "TBD"}
                        {" - "}
                        {audit.plannedEndDate ? new Date(audit.plannedEndDate).toLocaleDateString() : "TBD"}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={statusBadgeVariant(audit.status)}
                    data-testid={`badge-upcoming-status-${audit.id}`}
                  >
                    {statusLabel(audit.status)}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function InternalAuditProgram() {
  const { data: summaryData, isLoading } = useQuery<ApiResponse<AuditSummary>>({
    queryKey: ["/api/internal-audit/summary"],
  });

  const summary = summaryData?.data;
  const certConfig = getCertificationConfig("internal-audit-program");
  const totalAudits = (summary?.planned || 0) + (summary?.inProgress || 0) + (summary?.completed || 0) + (summary?.cancelled || 0);

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-page-title">Internal Audit Program</h1>
        <p className="text-sm text-muted-foreground" data-testid="text-page-subtitle">
          ISO 27001 Clause 9.2 | Audit Management
        </p>
      </div>

      {certConfig && (
        <CertificationPageHeader
          isoClause={certConfig.isoClause}
          clauseTitle={certConfig.clauseTitle}
          description={certConfig.description}
          standard={certConfig.standard}
          auditorExpects={certConfig.auditorExpects.map((e, i) => ({
            ...e,
            met: i === 0 ? totalAudits > 0
              : i === 1 ? totalAudits > 0
              : i === 2 ? (summary?.totalFindings || 0) > 0
              : i === 3 ? (summary?.completionRate || 0) > 0
              : (summary?.completed || 0) > 0,
          }))}
          gettingStartedSteps={certConfig.gettingStartedSteps}
          recordCount={totalAudits}
        />
      )}

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <Skeleton className="h-5 w-10 mb-2" />
                <Skeleton className="h-8 w-16 mb-1" />
                <Skeleton className="h-3 w-24" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <SummaryCard
            title="Total Audits"
            value={(summary?.planned || 0) + (summary?.inProgress || 0) + (summary?.completed || 0) + (summary?.cancelled || 0)}
            icon={ClipboardCheck}
            testId="card-total-audits"
          />
          <SummaryCard
            title="In Progress"
            value={summary?.inProgress || 0}
            icon={Search}
            testId="card-in-progress"
          />
          <SummaryCard
            title="Completion Rate"
            value={`${summary?.completionRate || 0}%`}
            icon={CheckCircle2}
            testId="card-completion-rate-summary"
          />
          <SummaryCard
            title="Total Findings"
            value={summary?.totalFindings || 0}
            icon={AlertTriangle}
            testId="card-total-findings"
          />
        </div>
      )}

      <Tabs defaultValue="schedule" data-testid="tabs-audit-program">
        <TabsList data-testid="tabslist-audit-program">
          <TabsTrigger value="schedule" data-testid="tab-audit-schedule">
            <Calendar className="h-4 w-4 mr-2" />
            Audit Schedule
          </TabsTrigger>
          <TabsTrigger value="details" data-testid="tab-audit-details">
            <ClipboardCheck className="h-4 w-4 mr-2" />
            Audit Details
          </TabsTrigger>
          <TabsTrigger value="dashboard" data-testid="tab-summary-dashboard">
            <Search className="h-4 w-4 mr-2" />
            Summary Dashboard
          </TabsTrigger>
        </TabsList>

        <TabsContent value="schedule">
          <AuditScheduleTab />
        </TabsContent>
        <TabsContent value="details">
          <AuditDetailsTab />
        </TabsContent>
        <TabsContent value="dashboard">
          <SummaryDashboardTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
