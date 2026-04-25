import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useSearch } from "wouter";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Plus,
  AlertTriangle,
  CheckCircle,
  Clock,
  CalendarIcon,
  FileText,
  Shield,
  Target,
  MessageSquare,
  ChevronRight,
  Search,
  Filter,
  ArrowUpDown,
} from "lucide-react";
import type { AuditFinding, InsertAuditFinding, User } from "@shared/schema";
import {
  type SeverityLevel,
  type FindingStatus,
  getSeverityBadgeVariant,
  getFindingBadgeVariant,
  getSeverityLabel,
  getFindingLabel,
} from "@shared/status-enums";

const sourceOptions = [
  { value: "internal_audit", label: "Internal Audit" },
  { value: "external_audit", label: "External Audit" },
  { value: "soc2_audit", label: "SOC 2 Audit" },
  { value: "iso_audit", label: "ISO Audit" },
  { value: "penetration_test", label: "Penetration Test" },
  { value: "vulnerability_scan", label: "Vulnerability Scan" },
  { value: "self_assessment", label: "Self Assessment" },
  { value: "regulatory_exam", label: "Regulatory Exam" },
  { value: "customer_complaint", label: "Customer Complaint" },
  { value: "incident_review", label: "Incident Review" },
];

const statusProgression = [
  "identified",
  "acknowledged",
  "remediation_planned",
  "in_remediation",
  "remediation_complete",
  "verification_pending",
  "verified_closed",
];

const createFindingSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  severity: z.enum(["informational", "low", "medium", "high", "critical"]),
  source: z.enum([
    "internal_audit",
    "external_audit",
    "soc2_audit",
    "iso_audit",
    "penetration_test",
    "vulnerability_scan",
    "self_assessment",
    "regulatory_exam",
    "customer_complaint",
    "incident_review",
  ]),
  auditName: z.string().optional(),
  auditDate: z.date().optional(),
  category: z.string().optional(),
  affectedControls: z.string().optional(),
  ownerId: z.string().optional(),
  targetRemediationDate: z.date().optional(),
});

type CreateFindingForm = z.infer<typeof createFindingSchema>;

interface RemediationStep {
  step: string;
  status: "pending" | "in_progress" | "completed";
  dueDate?: string;
  completedAt?: string;
}

interface Comment {
  author: string;
  date: string;
  text: string;
}

function AuditFindingsInner({ showHeader = true }: { showHeader?: boolean }) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedFinding, setSelectedFinding] = useState<AuditFinding | null>(null);
  const [isDetailSheetOpen, setIsDetailSheetOpen] = useState(false);
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"date" | "severity" | "dueDate">("date");
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  const searchString = useSearch();
  const { deepLinkId, deepLinkTenantId } = useMemo(() => {
    const params = new URLSearchParams(searchString);
    return {
      deepLinkId: params.get("id") ?? undefined,
      deepLinkTenantId: params.get("tenantId") ?? undefined,
    };
  }, [searchString]);

  const {
    data: findings,
    isLoading,
    isError,
  } = useQuery<AuditFinding[]>({
    queryKey: ["/api/audit-findings"],
  });

  const { data: users } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const form = useForm<CreateFindingForm>({
    resolver: zodResolver(createFindingSchema),
    defaultValues: {
      title: "",
      severity: "medium",
      source: "internal_audit",
      auditName: "",
      category: "",
      affectedControls: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertAuditFinding) => {
      return apiRequest("POST", "/api/audit-findings", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/audit-findings"] });
      setIsCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Finding Created",
        description: "Audit finding recorded",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create finding.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<AuditFinding> }) => {
      return apiRequest("PATCH", `/api/audit-findings/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/audit-findings"] });
      toast({
        title: "Finding Updated",
        description: "The finding updated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update finding.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CreateFindingForm) => {
    const payload: InsertAuditFinding = {
      title: data.title,
      description: data.description,
      severity: data.severity,
      source: data.source,
      auditName: data.auditName || undefined,
      auditDate: data.auditDate,
      category: data.category || undefined,
      affectedControls: data.affectedControls
        ? data.affectedControls.split(",").map((s) => s.trim())
        : undefined,
      ownerId: data.ownerId || undefined,
      targetRemediationDate: data.targetRemediationDate,
      status: "identified",
      progressPercent: 0,
    };
    createMutation.mutate(payload);
  };

  const handleStatusUpdate = (finding: AuditFinding, newStatus: string) => {
    const statusIndex = statusProgression.indexOf(newStatus);
    const progressPercent = Math.round((statusIndex / (statusProgression.length - 1)) * 100);

    const updateData: Partial<AuditFinding> = {
      status: newStatus as AuditFinding["status"],
      progressPercent,
    };

    if (newStatus === "acknowledged") {
      updateData.acknowledgedAt = new Date();
    } else if (newStatus === "verified_closed") {
      updateData.closedAt = new Date();
      updateData.verificationDate = new Date();
    } else if (newStatus === "remediation_complete") {
      updateData.actualRemediationDate = new Date();
    }

    updateMutation.mutate({ id: finding.id, data: updateData });
    if (selectedFinding?.id === finding.id) {
      setSelectedFinding({ ...selectedFinding, ...updateData } as AuditFinding);
    }
  };

  const handleRiskAcceptance = (finding: AuditFinding, reason: string) => {
    updateMutation.mutate({
      id: finding.id,
      data: {
        status: "risk_accepted",
        riskAccepted: true,
        riskAcceptanceReason: reason,
      },
    });
  };

  const handleCAPUpdate = (finding: AuditFinding, field: string, value: string) => {
    updateMutation.mutate({
      id: finding.id,
      data: { [field]: value },
    });
  };

  const handleAddComment = (finding: AuditFinding, updatedComments: Comment[]) => {
    updateMutation.mutate({
      id: finding.id,
      data: { comments: updatedComments },
    });
  };

  const handleSeverityUpdate = (finding: AuditFinding, newSeverity: string) => {
    updateMutation.mutate({
      id: finding.id,
      data: { severity: newSeverity as AuditFinding["severity"] },
    });
    if (selectedFinding?.id === finding.id) {
      setSelectedFinding({ ...selectedFinding, severity: newSeverity as AuditFinding["severity"] });
    }
  };

  const severityOrder: Record<string, number> = {
    critical: 5,
    high: 4,
    medium: 3,
    low: 2,
    informational: 1,
  };

  // When a tenant is in scope, only show findings that belong to that tenant.
  const findingsArray = (Array.isArray(findings) ? findings : []).filter((f) => {
    if (!deepLinkTenantId) return true;
    const orgId = (f as AuditFinding & { orgProfileId?: string | null }).orgProfileId;
    return orgId === deepLinkTenantId;
  });

  // Auto-open the deep-linked finding once it's available in the loaded
  // tenant-scoped list.
  const openedDeepLinkRef = useRef<string | null>(null);
  useEffect(() => {
    if (!deepLinkId || openedDeepLinkRef.current === deepLinkId) return;
    const match = findingsArray.find((f) => f.id === deepLinkId);
    if (match) {
      openedDeepLinkRef.current = deepLinkId;
      setSelectedFinding(match);
      setIsDetailSheetOpen(true);
    }
  }, [deepLinkId, findingsArray]);

  const filteredAndSortedFindings = findingsArray
    .filter((f) => {
      if (severityFilter !== "all" && f.severity !== severityFilter) return false;
      if (statusFilter !== "all" && f.status !== statusFilter) return false;
      if (sourceFilter !== "all" && f.source !== sourceFilter) return false;
      if (
        searchQuery &&
        !f.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !f.findingNumber.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "severity":
          return (severityOrder[b.severity] || 0) - (severityOrder[a.severity] || 0);
        case "dueDate":
          if (!a.targetRemediationDate && !b.targetRemediationDate) return 0;
          if (!a.targetRemediationDate) return 1;
          if (!b.targetRemediationDate) return -1;
          return (
            new Date(a.targetRemediationDate).getTime() -
            new Date(b.targetRemediationDate).getTime()
          );
        case "date":
        default:
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      }
    });

  const getOwnerName = (ownerId: string | null | undefined) => {
    if (!ownerId) return "Unassigned";
    const user = users?.find((u) => u.id === ownerId);
    if (user) {
      return `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email || "Unknown";
    }
    return "Unknown";
  };

  const openFindings = findingsArray.filter(
    (f) => f.status !== "verified_closed" && f.status !== "risk_accepted",
  );
  const criticalFindings = findingsArray.filter(
    (f) => f.severity === "critical" || f.severity === "high",
  );
  const overdueFindings =
    findingsArray.filter((f) => {
      if (!f.targetRemediationDate) return false;
      return (
        new Date(f.targetRemediationDate) < new Date() &&
        f.status !== "verified_closed" &&
        f.status !== "risk_accepted"
      );
    }) || [];

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {" "}
        {showHeader && (
          <div>
            {" "}
            <h1 className="text-2xl font-semibold">Audit Finding Tracker</h1>{" "}
            <p className="text-muted-foreground mt-1">
              Manage audit findings with Corrective Action Plan
            </p>{" "}
          </div>
        )}
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          {" "}
          <DialogTrigger asChild>
            <Button data-testid="button-new-finding">
              {" "}
              <Plus className="h-4 w-4 mr-2" /> New Finding
            </Button>
          </DialogTrigger>{" "}
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            {" "}
            <DialogHeader>
              {" "}
              <DialogTitle>Report New Finding</DialogTitle>{" "}
              <DialogDescription>
                {" "}
                Create a new audit finding for tracking and remediation
              </DialogDescription>{" "}
            </DialogHeader>{" "}
            <Form {...form}>
              {" "}
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {" "}
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Title *</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          placeholder="Brief description of the finding"
                          {...field}
                          data-testid="input-finding-title"
                        />{" "}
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
                      <FormLabel>Description *</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Textarea
                          placeholder="Detailed description of the finding..."
                          rows={4}
                          {...field}
                          data-testid="input-finding-description"
                        />{" "}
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
                        <FormLabel>Severity *</FormLabel>{" "}
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                            <SelectItem value="informational">Informational</SelectItem>{" "}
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
                  <FormField
                    control={form.control}
                    name="source"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Source *</FormLabel>{" "}
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          {" "}
                          <FormControl>
                            {" "}
                            <SelectTrigger data-testid="select-source">
                              {" "}
                              <SelectValue placeholder="Select source" />{" "}
                            </SelectTrigger>{" "}
                          </FormControl>{" "}
                          <SelectContent>
                            {" "}
                            {sourceOptions.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value}>
                                {" "}
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>{" "}
                        </Select>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                </div>{" "}
                <div className="grid grid-cols-2 gap-4">
                  {" "}
                  <FormField
                    control={form.control}
                    name="auditName"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Audit Name</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            placeholder="e.g., Q4 2024 SOC 2 Audit"
                            {...field}
                            data-testid="input-audit-name"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="auditDate"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Audit Date</FormLabel>{" "}
                        <Popover>
                          {" "}
                          <PopoverTrigger asChild>
                            <FormControl>
                              {" "}
                              <Button
                                variant="outline"
                                className="w-full justify-start text-left font-normal"
                                data-testid="input-audit-date"
                              >
                                {" "}
                                <CalendarIcon className="mr-2 h-4 w-4" />{" "}
                                {field.value ? format(field.value, "PPP") : "Select date"}
                              </Button>{" "}
                            </FormControl>
                          </PopoverTrigger>{" "}
                          <PopoverContent className="w-auto p-0" align="start">
                            {" "}
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              initialFocus
                            />{" "}
                          </PopoverContent>{" "}
                        </Popover>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                </div>{" "}
                <div className="grid grid-cols-2 gap-4">
                  {" "}
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Category</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            placeholder="e.g., Policy, Technical"
                            {...field}
                            data-testid="input-category"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="affectedControls"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Affected Controls</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            placeholder="e.g., AC-001, DM-003 (comma-separated)"
                            {...field}
                            data-testid="input-affected-controls"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                </div>{" "}
                <div className="grid grid-cols-2 gap-4">
                  {" "}
                  <FormField
                    control={form.control}
                    name="ownerId"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Owner</FormLabel>{" "}
                        <Select onValueChange={field.onChange} value={field.value}>
                          {" "}
                          <FormControl>
                            {" "}
                            <SelectTrigger data-testid="select-owner">
                              {" "}
                              <SelectValue placeholder="Assign owner" />{" "}
                            </SelectTrigger>{" "}
                          </FormControl>{" "}
                          <SelectContent>
                            {" "}
                            {users?.map((user) => (
                              <SelectItem key={user.id} value={user.id}>
                                {" "}
                                {user.firstName || user.email}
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
                    name="targetRemediationDate"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Target Remediation Date</FormLabel>{" "}
                        <Popover>
                          {" "}
                          <PopoverTrigger asChild>
                            <FormControl>
                              {" "}
                              <Button
                                variant="outline"
                                className="w-full justify-start text-left font-normal"
                                data-testid="input-target-date"
                              >
                                {" "}
                                <CalendarIcon className="mr-2 h-4 w-4" />{" "}
                                {field.value ? format(field.value, "PPP") : "Select date"}
                              </Button>{" "}
                            </FormControl>
                          </PopoverTrigger>{" "}
                          <PopoverContent className="w-auto p-0" align="start">
                            {" "}
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              initialFocus
                            />{" "}
                          </PopoverContent>{" "}
                        </Popover>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                </div>{" "}
                <div className="flex justify-end gap-2 pt-4">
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
                    data-testid="button-submit-finding"
                  >
                    {" "}
                    {createMutation.isPending ? "Creating..." : "Create Finding"}
                  </Button>{" "}
                </div>{" "}
              </form>{" "}
            </Form>{" "}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-3">
        {" "}
        <Card>
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription>Open Findings</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <AlertTriangle className="h-5 w-5 text-amber-500" />{" "}
              <span className="text-2xl font-semibold" data-testid="stat-open-findings">
                {openFindings.length}
              </span>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription>Critical/High Severity</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Shield className="h-5 w-5 text-red-500" />{" "}
              <span className="text-2xl font-semibold" data-testid="stat-critical-findings">
                {criticalFindings.length}
              </span>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription>Overdue Remediations</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <Clock className="h-5 w-5 text-orange-500" />{" "}
              <span className="text-2xl font-semibold" data-testid="stat-overdue-findings">
                {overdueFindings.length}
              </span>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {" "}
            <CardTitle>Findings</CardTitle>{" "}
            <div className="flex flex-wrap items-center gap-2">
              {" "}
              <div className="relative">
                {" "}
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
                <Input
                  placeholder="Search findings..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 w-48"
                  data-testid="input-search-findings"
                />{" "}
              </div>{" "}
              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                {" "}
                <SelectTrigger className="w-32" data-testid="filter-severity">
                  {" "}
                  <Filter className="h-4 w-4 mr-1" /> <SelectValue placeholder="Severity" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Severity</SelectItem>{" "}
                  <SelectItem value="critical">Critical</SelectItem>{" "}
                  <SelectItem value="high">High</SelectItem>{" "}
                  <SelectItem value="medium">Medium</SelectItem>{" "}
                  <SelectItem value="low">Low</SelectItem>{" "}
                  <SelectItem value="informational">Informational</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                {" "}
                <SelectTrigger className="w-40" data-testid="filter-status">
                  {" "}
                  <SelectValue placeholder="Status" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Status</SelectItem>{" "}
                  {statusProgression.map((status) => (
                    <SelectItem key={status} value={status}>
                      {getFindingLabel(status as FindingStatus)}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
              <Select value={sourceFilter} onValueChange={setSourceFilter}>
                {" "}
                <SelectTrigger className="w-36" data-testid="filter-source">
                  {" "}
                  <SelectValue placeholder="Source" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Sources</SelectItem>{" "}
                  {sourceOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
              <Select
                value={sortBy}
                onValueChange={(v) => setSortBy(v as "date" | "severity" | "dueDate")}
              >
                {" "}
                <SelectTrigger className="w-32" data-testid="sort-by">
                  {" "}
                  <ArrowUpDown className="h-4 w-4 mr-1" /> <SelectValue placeholder="Sort" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="date">Date</SelectItem>{" "}
                  <SelectItem value="severity">Severity</SelectItem>{" "}
                  <SelectItem value="dueDate">Due Date</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoading ? (
            <div className="space-y-2">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : (
            <Table data-testid="table-findings">
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead className="w-24">Finding #</TableHead> <TableHead>Title</TableHead>{" "}
                  <TableHead className="w-28">Severity</TableHead>{" "}
                  <TableHead className="w-32">Source</TableHead>{" "}
                  <TableHead className="w-40">Status</TableHead>{" "}
                  <TableHead className="w-32">Owner</TableHead>{" "}
                  <TableHead className="w-28">Due Date</TableHead>{" "}
                  <TableHead className="w-20">Progress</TableHead>{" "}
                  <TableHead className="w-12"></TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {filteredAndSortedFindings?.map((finding) => (
                  <TableRow
                    key={finding.id}
                    className="cursor-pointer hover-elevate"
                    onClick={() => {
                      setSelectedFinding(finding);
                      setIsDetailSheetOpen(true);
                    }}
                    data-testid={`row-finding-${finding.id}`}
                  >
                    {" "}
                    <TableCell className="font-mono text-sm">
                      {finding.findingNumber}
                    </TableCell>{" "}
                    <TableCell className="font-medium">{finding.title}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        variant={getSeverityBadgeVariant(finding.severity as SeverityLevel)}
                        data-testid={`badge-severity-${finding.severity}`}
                      >
                        {" "}
                        {getSeverityLabel(finding.severity as SeverityLevel)}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <span className="text-sm text-muted-foreground">
                        {" "}
                        {sourceOptions.find((s) => s.value === finding.source)?.label ||
                          finding.source}
                      </span>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        variant={getFindingBadgeVariant(
                          (finding.status as FindingStatus) || "identified",
                        )}
                        data-testid={`badge-status-${finding.status || "identified"}`}
                      >
                        {" "}
                        {getFindingLabel((finding.status as FindingStatus) || "identified")}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell className="text-sm">{getOwnerName(finding.ownerId)}</TableCell>{" "}
                    <TableCell className="text-sm">
                      {" "}
                      {finding.targetRemediationDate
                        ? format(new Date(finding.targetRemediationDate), "MMM d, yyyy")
                        : "-"}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Progress
                          value={finding.progressPercent || 0}
                          className="h-2 w-16"
                          data-testid="progress-remediation"
                        />{" "}
                        <span className="text-xs text-muted-foreground">
                          {finding.progressPercent || 0}%
                        </span>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))}
                {filteredAndSortedFindings?.length === 0 && (
                  <TableRow>
                    {" "}
                    <TableCell colSpan={9} className="text-center py-8">
                      <div className="flex flex-col items-center gap-1.5">
                        <p className="font-medium text-foreground text-sm">
                          No findings match your filters
                        </p>
                        <p className="text-xs text-muted-foreground max-w-sm">
                          Findings track nonconformities, observations, and opportunities for
                          improvement identified during internal or external audits.
                        </p>
                      </div>
                    </TableCell>{" "}
                  </TableRow>
                )}
              </TableBody>{" "}
            </Table>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Sheet open={isDetailSheetOpen} onOpenChange={setIsDetailSheetOpen}>
        {" "}
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          {" "}
          {selectedFinding && (
            <FindingDetailView
              finding={selectedFinding}
              users={users || []}
              onStatusUpdate={handleStatusUpdate}
              onSeverityUpdate={handleSeverityUpdate}
              onCAPUpdate={handleCAPUpdate}
              onRiskAcceptance={handleRiskAcceptance}
              onAddComment={handleAddComment}
              isPending={updateMutation.isPending}
            />
          )}
        </SheetContent>{" "}
      </Sheet>{" "}
    </div>
  );
}

export function AuditFindingsContent() {
  return <AuditFindingsInner showHeader={false} />;
}

export default function AuditFindings() {
  return <AuditFindingsInner />;
}

interface FindingDetailViewProps {
  finding: AuditFinding;
  users: User[];
  onStatusUpdate: (finding: AuditFinding, newStatus: string) => void;
  onSeverityUpdate: (finding: AuditFinding, newSeverity: string) => void;
  onCAPUpdate: (finding: AuditFinding, field: string, value: string) => void;
  onRiskAcceptance: (finding: AuditFinding, reason: string) => void;
  onAddComment: (finding: AuditFinding, comments: Comment[]) => void;
  isPending: boolean;
}

function FindingDetailView({
  finding,
  users,
  onStatusUpdate,
  onSeverityUpdate,
  onCAPUpdate,
  onRiskAcceptance,
  onAddComment,
  isPending,
}: FindingDetailViewProps) {
  const [rootCause, setRootCause] = useState(finding.rootCause || "");
  const [correctiveAction, setCorrectiveAction] = useState(finding.correctiveAction || "");
  const [preventiveAction, setPreventiveAction] = useState(finding.preventiveAction || "");
  const [riskAcceptanceReason, setRiskAcceptanceReason] = useState("");
  const [showRiskAcceptance, setShowRiskAcceptance] = useState(false);
  const [newComment, setNewComment] = useState("");

  const getOwnerName = (ownerId: string | null | undefined) => {
    if (!ownerId) return "Unassigned";
    const user = users.find((u) => u.id === ownerId);
    if (user) {
      return `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email || "Unknown";
    }
    return "Unknown";
  };

  const currentStatus = finding.status || "identified";

  const getNextStatus = (status: string) => {
    const idx = statusProgression.indexOf(status);
    if (idx >= 0 && idx < statusProgression.length - 1) {
      return statusProgression[idx + 1];
    }
    return null;
  };

  const nextStatus = getNextStatus(currentStatus);

  const remediationSteps: RemediationStep[] = Array.isArray(finding.remediationSteps)
    ? (finding.remediationSteps as RemediationStep[])
    : [];

  const comments: Comment[] = Array.isArray(finding.comments)
    ? (finding.comments as Comment[])
    : [];

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    const updatedComments: Comment[] = [
      ...comments,
      { author: "Current User", date: new Date().toISOString(), text: newComment },
    ];
    onAddComment(finding, updatedComments);
    setNewComment("");
  };

  return (
    <>
      {" "}
      <SheetHeader>
        {" "}
        <div className="flex items-center gap-2">
          {" "}
          <span className="font-mono text-sm text-muted-foreground">
            {finding.findingNumber}
          </span>{" "}
          <Badge variant={getSeverityBadgeVariant(finding.severity as SeverityLevel)}>
            {" "}
            {getSeverityLabel(finding.severity as SeverityLevel)}
          </Badge>{" "}
        </div>{" "}
        <SheetTitle>{finding.title}</SheetTitle>{" "}
        <SheetDescription>
          {" "}
          {sourceOptions.find((s) => s.value === finding.source)?.label} -{" "}
          {finding.auditName || "No audit specified"}
        </SheetDescription>{" "}
      </SheetHeader>{" "}
      <Tabs defaultValue="details" className="mt-6">
        {" "}
        <TabsList className="w-full">
          {" "}
          <TabsTrigger value="details" className="flex-1">
            {" "}
            <FileText className="h-4 w-4 mr-2" /> Details
          </TabsTrigger>{" "}
          <TabsTrigger value="cap" className="flex-1">
            {" "}
            <Target className="h-4 w-4 mr-2" /> CAP
          </TabsTrigger>{" "}
          <TabsTrigger value="timeline" className="flex-1">
            {" "}
            <Clock className="h-4 w-4 mr-2" /> Timeline
          </TabsTrigger>{" "}
          <TabsTrigger value="comments" className="flex-1">
            {" "}
            <MessageSquare className="h-4 w-4 mr-2" /> Comments
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="details" className="mt-4 space-y-4">
          {" "}
          <div>
            {" "}
            <h4 className="text-sm font-medium mb-2">Status & Progress</h4>{" "}
            <div className="flex items-center gap-4 mb-3 flex-wrap">
              {" "}
              <Badge variant={getFindingBadgeVariant(currentStatus as FindingStatus)}>
                {" "}
                {getFindingLabel(currentStatus as FindingStatus)}
              </Badge>{" "}
              <div className="flex items-center gap-2 ml-auto">
                {" "}
                <span className="text-xs text-muted-foreground">Severity:</span>{" "}
                <Select
                  value={finding.severity}
                  onValueChange={(v) => onSeverityUpdate(finding, v)}
                  disabled={isPending}
                >
                  {" "}
                  <SelectTrigger
                    className="h-7 w-32 text-xs"
                    data-testid="select-escalate-severity"
                  >
                    {" "}
                    <SelectValue />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="informational">Informational</SelectItem>{" "}
                    <SelectItem value="low">Low</SelectItem>{" "}
                    <SelectItem value="medium">Medium</SelectItem>{" "}
                    <SelectItem value="high">High</SelectItem>{" "}
                    <SelectItem value="critical">Critical</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
              <div className="flex-1 flex items-center gap-2">
                {" "}
                <Progress
                  value={finding.progressPercent || 0}
                  className="flex-1 h-2"
                  data-testid="progress-remediation"
                />{" "}
                <span className="text-sm text-muted-foreground">
                  {finding.progressPercent || 0}%
                </span>{" "}
              </div>{" "}
            </div>{" "}
            {nextStatus &&
              currentStatus !== "verified_closed" &&
              currentStatus !== "risk_accepted" && (
                <div className="flex gap-2">
                  {" "}
                  <Button
                    size="sm"
                    onClick={() => onStatusUpdate(finding, nextStatus)}
                    disabled={isPending}
                    data-testid="button-update-status"
                  >
                    {" "}
                    Move to: {getFindingLabel(nextStatus as FindingStatus)}
                  </Button>{" "}
                  <Button size="sm" variant="outline" onClick={() => setShowRiskAcceptance(true)}>
                    {" "}
                    Accept Risk
                  </Button>{" "}
                </div>
              )}
          </div>{" "}
          <Separator />{" "}
          <div>
            {" "}
            <h4 className="text-sm font-medium mb-2">Description</h4>{" "}
            <p className="text-sm text-muted-foreground">{finding.description}</p>{" "}
          </div>{" "}
          <Separator />{" "}
          <div className="grid grid-cols-2 gap-4">
            {" "}
            <div>
              {" "}
              <h4 className="text-sm font-medium mb-1">Category</h4>{" "}
              <p className="text-sm text-muted-foreground">
                {finding.category || "Not specified"}
              </p>{" "}
            </div>{" "}
            <div>
              {" "}
              <h4 className="text-sm font-medium mb-1">Owner</h4>{" "}
              <p className="text-sm text-muted-foreground">{getOwnerName(finding.ownerId)}</p>{" "}
            </div>{" "}
            <div>
              {" "}
              <h4 className="text-sm font-medium mb-1">Target Remediation</h4>{" "}
              <p className="text-sm text-muted-foreground">
                {" "}
                {finding.targetRemediationDate
                  ? format(new Date(finding.targetRemediationDate), "PPP")
                  : "Not set"}
              </p>{" "}
            </div>{" "}
            <div>
              {" "}
              <h4 className="text-sm font-medium mb-1">Audit Date</h4>{" "}
              <p className="text-sm text-muted-foreground">
                {" "}
                {finding.auditDate ? format(new Date(finding.auditDate), "PPP") : "Not specified"}
              </p>{" "}
            </div>{" "}
          </div>{" "}
          {finding.affectedControls && finding.affectedControls.length > 0 && (
            <>
              {" "}
              <Separator />{" "}
              <div>
                {" "}
                <h4 className="text-sm font-medium mb-2">Affected Controls</h4>{" "}
                <div className="flex flex-wrap gap-1">
                  {" "}
                  {finding.affectedControls.map((ctrl, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {" "}
                      {ctrl}
                    </Badge>
                  ))}
                </div>{" "}
              </div>{" "}
            </>
          )}
          <Separator />{" "}
          <div>
            {" "}
            <h4 className="text-sm font-medium mb-2">Risk Assessment</h4>{" "}
            <div className="grid grid-cols-2 gap-4">
              {" "}
              <div>
                {" "}
                <span className="text-sm text-muted-foreground">Risk Rating:</span>{" "}
                <span className="ml-2 font-medium">
                  {finding.riskRating || "Not assessed"}
                </span>{" "}
              </div>{" "}
            </div>{" "}
            {finding.businessImpact && (
              <div className="mt-2">
                {" "}
                <span className="text-sm text-muted-foreground">Business Impact:</span>{" "}
                <p className="text-sm mt-1">{finding.businessImpact}</p>{" "}
              </div>
            )}
          </div>{" "}
          {showRiskAcceptance && (
            <>
              {" "}
              <Separator />{" "}
              <div className="p-4 border rounded-md bg-muted/50">
                {" "}
                <h4 className="text-sm font-medium mb-2">Risk Acceptance</h4>{" "}
                <Textarea
                  placeholder="Provide justification for accepting this risk..."
                  value={riskAcceptanceReason}
                  onChange={(e) => setRiskAcceptanceReason(e.target.value)}
                  rows={3}
                  className="mb-2"
                />{" "}
                <div className="flex gap-2">
                  {" "}
                  <Button
                    size="sm"
                    onClick={() => {
                      onRiskAcceptance(finding, riskAcceptanceReason);
                      setShowRiskAcceptance(false);
                    }}
                    disabled={!riskAcceptanceReason.trim() || isPending}
                  >
                    {" "}
                    Confirm Risk Acceptance
                  </Button>{" "}
                  <Button size="sm" variant="outline" onClick={() => setShowRiskAcceptance(false)}>
                    {" "}
                    Cancel
                  </Button>{" "}
                </div>{" "}
              </div>{" "}
            </>
          )}
        </TabsContent>{" "}
        <TabsContent value="cap" className="mt-4 space-y-4">
          {" "}
          <div>
            {" "}
            <h4 className="text-sm font-medium mb-2">Root Cause Analysis</h4>{" "}
            <Textarea
              placeholder="Identify the root cause of this finding..."
              value={rootCause}
              onChange={(e) => setRootCause(e.target.value)}
              onBlur={() => onCAPUpdate(finding, "rootCause", rootCause)}
              rows={3}
              data-testid="input-root-cause"
            />{" "}
          </div>{" "}
          <div>
            {" "}
            <h4 className="text-sm font-medium mb-2">Corrective Actions</h4>{" "}
            <Textarea
              placeholder="Describe the corrective actions to address this"
              value={correctiveAction}
              onChange={(e) => setCorrectiveAction(e.target.value)}
              onBlur={() => onCAPUpdate(finding, "correctiveAction", correctiveAction)}
              rows={3}
              data-testid="input-corrective-action"
            />{" "}
          </div>{" "}
          <div>
            {" "}
            <h4 className="text-sm font-medium mb-2">Preventive Actions</h4>{" "}
            <Textarea
              placeholder="Describe preventive measures to avoid recurrence..."
              value={preventiveAction}
              onChange={(e) => setPreventiveAction(e.target.value)}
              onBlur={() => onCAPUpdate(finding, "preventiveAction", preventiveAction)}
              rows={3}
              data-testid="input-preventive-action"
            />{" "}
          </div>{" "}
          <Separator />{" "}
          <div>
            {" "}
            <h4 className="text-sm font-medium mb-2">Remediation Steps</h4>{" "}
            {remediationSteps.length > 0 ? (
              <div className="space-y-2">
                {" "}
                {remediationSteps.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-2 border rounded-md">
                    {" "}
                    <Checkbox checked={step.status === "completed"} className="h-4 w-4" />{" "}
                    <span
                      className={
                        step.status === "completed" ? "line-through text-muted-foreground" : ""
                      }
                    >
                      {" "}
                      {step.step}
                    </span>{" "}
                    {step.dueDate && (
                      <span className="text-xs text-muted-foreground ml-auto">
                        {" "}
                        Due: {format(new Date(step.dueDate), "MMM d")}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No remediation steps defined yet.</p>
            )}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="timeline" className="mt-4">
          {" "}
          <div className="space-y-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="w-2 h-2 rounded-full bg-green-500" />{" "}
              <div className="flex-1">
                {" "}
                <p className="text-sm font-medium">Identified</p>{" "}
                <p className="text-xs text-muted-foreground">
                  {" "}
                  {finding.identifiedAt
                    ? format(new Date(finding.identifiedAt), "PPP")
                    : finding.createdAt
                      ? format(new Date(finding.createdAt), "PPP")
                      : "Unknown"}
                </p>{" "}
              </div>{" "}
            </div>{" "}
            {finding.acknowledgedAt && (
              <div className="flex items-center gap-3">
                {" "}
                <div className="w-2 h-2 rounded-full bg-blue-500" />{" "}
                <div className="flex-1">
                  {" "}
                  <p className="text-sm font-medium">Acknowledged</p>{" "}
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(finding.acknowledgedAt), "PPP")}
                  </p>{" "}
                </div>{" "}
              </div>
            )}
            {finding.actualRemediationDate && (
              <div className="flex items-center gap-3">
                {" "}
                <div className="w-2 h-2 rounded-full bg-purple-500" />{" "}
                <div className="flex-1">
                  {" "}
                  <p className="text-sm font-medium">Remediation Completed</p>{" "}
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(finding.actualRemediationDate), "PPP")}
                  </p>{" "}
                </div>{" "}
              </div>
            )}
            {finding.verificationDate && (
              <div className="flex items-center gap-3">
                {" "}
                <div className="w-2 h-2 rounded-full bg-cyan-500" />{" "}
                <div className="flex-1">
                  {" "}
                  <p className="text-sm font-medium">Verified</p>{" "}
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(finding.verificationDate), "PPP")}
                  </p>{" "}
                </div>{" "}
              </div>
            )}
            {finding.closedAt && (
              <div className="flex items-center gap-3">
                {" "}
                <div className="w-2 h-2 rounded-full bg-green-600" />{" "}
                <div className="flex-1">
                  {" "}
                  <p className="text-sm font-medium">Closed</p>{" "}
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(finding.closedAt), "PPP")}
                  </p>{" "}
                </div>{" "}
              </div>
            )}
            {finding.riskAccepted && (
              <div className="flex items-center gap-3">
                {" "}
                <div className="w-2 h-2 rounded-full bg-gray-500" />{" "}
                <div className="flex-1">
                  {" "}
                  <p className="text-sm font-medium">Risk Accepted</p>{" "}
                  <p className="text-xs text-muted-foreground">
                    {finding.riskAcceptanceReason}
                  </p>{" "}
                </div>{" "}
              </div>
            )}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="comments" className="mt-4">
          {" "}
          <div className="space-y-4">
            {" "}
            <div className="flex gap-2">
              {" "}
              <Textarea
                placeholder="Add a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={2}
                className="flex-1"
                data-testid="input-comment"
              />{" "}
              <Button
                size="sm"
                onClick={handleAddComment}
                disabled={!newComment.trim() || isPending}
                data-testid="button-add-comment"
              >
                {" "}
                Add
              </Button>{" "}
            </div>{" "}
            <Separator />{" "}
            {comments.length > 0 ? (
              <ScrollArea className="h-64">
                {" "}
                <div className="space-y-3">
                  {" "}
                  {comments.map((comment, idx) => (
                    <div key={idx} className="p-3 border rounded-md">
                      {" "}
                      <div className="flex items-center gap-2 mb-1">
                        {" "}
                        <span className="text-sm font-medium">{comment.author}</span>{" "}
                        <span className="text-xs text-muted-foreground">
                          {" "}
                          {format(new Date(comment.date), "PPP")}
                        </span>{" "}
                      </div>{" "}
                      <p className="text-sm text-muted-foreground">{comment.text}</p>{" "}
                    </div>
                  ))}
                </div>{" "}
              </ScrollArea>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No comments yet.</p>
            )}
          </div>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </>
  );
}
