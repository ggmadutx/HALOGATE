import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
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
  Plus,
  Search,
  Award,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Calendar,
  Upload,
  Edit,
  Trash2,
  Bell,
  FileText,
  ExternalLink,
  RefreshCw,
  ArrowRight,
  Shield,
  Target,
} from "lucide-react";
import { z } from "zod";
import { format, differenceInDays, addDays, isBefore, isAfter } from "date-fns";

interface Certification {
  id: string;
  name: string;
  type: string;
  issuer: string;
  status: "active" | "expiring_soon" | "expired" | "pending";
  issueDate: string;
  expiryDate: string;
  renewalDate?: string;
  evidenceUrl?: string;
  notes?: string;
  reminderDays: number;
  reminderEnabled: boolean;
}

const certificationFormSchema = z.object({
  name: z.string().min(1, "Certification name is required"),
  type: z.string().min(1, "Type is required"),
  issuer: z.string().min(1, "Issuer is required"),
  issueDate: z.string().min(1, "Issue date is required"),
  expiryDate: z.string().min(1, "Expiry date is required"),
  notes: z.string().optional(),
  reminderDays: z.coerce.number().min(1).max(365).default(30),
  reminderEnabled: z.boolean().default(true),
});

type CertificationFormValues = z.infer<typeof certificationFormSchema>;

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  active: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  expiring_soon: {
    bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
    text: "text-yellow-700 dark:text-yellow-400",
  },
  expired: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
  pending: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
};

const CERT_TYPES = [
  { value: "soc2", label: "SOC 2" },
  { value: "iso27001", label: "ISO 27001" },
  { value: "iso27701", label: "ISO 27701" },
  { value: "gdpr", label: "GDPR" },
  { value: "hipaa", label: "HIPAA" },
  { value: "pci_dss", label: "PCI-DSS" },
  { value: "ccpa", label: "CCPA" },
  { value: "other", label: "Other" },
];

interface GapClosureAction {
  id: number;
  isoClause: string;
  controlReference: string;
  gapDescription: string;
  severity: "critical" | "high" | "medium" | "low";
  status: "identified" | "planned" | "in_progress" | "remediated" | "verified" | "accepted";
  assignedTo: string;
  dueDate: string;
  remediationPlan?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface GapClosureStats {
  total: number;
  bySeverity: { critical: number; high: number; medium: number; low: number };
  byStatus: {
    identified: number;
    planned: number;
    in_progress: number;
    remediated: number;
    verified: number;
    accepted: number;
  };
}

const gapFormSchema = z.object({
  isoClause: z.string().min(1, "ISO Clause is required"),
  controlReference: z.string().min(1, "Control Reference is required"),
  gapDescription: z.string().min(1, "Description is required"),
  severity: z.enum(["critical", "high", "medium", "low"]),
  assignedTo: z.string().min(1, "Assigned To is required"),
  dueDate: z.string().min(1, "Due Date is required"),
  remediationPlan: z.string().optional(),
});

type GapFormValues = z.infer<typeof gapFormSchema>;

const SEVERITY_COLORS: Record<string, string> = {
  critical: "bg-red-500/10 text-red-700 dark:text-red-400",
  high: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  medium: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  low: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
};

const GAP_STATUS_COLORS: Record<string, string> = {
  identified: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
  planned: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  in_progress: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  remediated: "bg-green-500/10 text-green-700 dark:text-green-400",
  verified: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  accepted: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
};

const GAP_STATUSES = [
  "identified",
  "planned",
  "in_progress",
  "remediated",
  "verified",
  "accepted",
] as const;

function StatusBadge({ status }: { status: string }) {
  const colors = STATUS_COLORS[status] || STATUS_COLORS.active;
  const label = status.replace(/_/g, " ");
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} capitalize`}>
      {" "}
      {label}
    </Badge>
  );
}

function SeverityBadge({ severity }: { severity: string }) {
  const colorClass = SEVERITY_COLORS[severity] || SEVERITY_COLORS.low;
  return (
    <Badge
      variant="outline"
      className={`${colorClass} capitalize`}
      data-testid={`badge-severity-${severity}`}
    >
      {" "}
      {severity}
    </Badge>
  );
}

function GapStatusBadge({ status }: { status: string }) {
  const colorClass = GAP_STATUS_COLORS[status] || GAP_STATUS_COLORS.identified;
  const label = status.replace(/_/g, " ");
  return (
    <Badge
      variant="outline"
      className={`${colorClass} capitalize`}
      data-testid={`badge-gap-status-${status}`}
    >
      {" "}
      {label}
    </Badge>
  );
}

function getCertStatus(expiryDate: string): "active" | "expiring_soon" | "expired" {
  const expiry = new Date(expiryDate);
  const today = new Date();
  const daysUntilExpiry = differenceInDays(expiry, today);

  if (daysUntilExpiry < 0) return "expired";
  if (daysUntilExpiry <= 30) return "expiring_soon";
  return "active";
}

export function CertificationTrackingContent() {
  return <CertificationTrackingPage showHeader={false} />;
}

export default function CertificationTracking() {
  return <CertificationTrackingPage showHeader={true} />;
}

function CertificationTrackingPage({ showHeader = true }: { showHeader?: boolean }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<Certification | null>(null);
  const [selectedTab, setSelectedTab] = useState("overview");
  const [isGapDialogOpen, setIsGapDialogOpen] = useState(false);
  const { toast } = useToast();

  const {
    data: certifications,
    isLoading,
    isError,
  } = useQuery<Certification[]>({
    queryKey: ["/api/certifications"],
  });

  const form = useForm<CertificationFormValues>({
    resolver: zodResolver(certificationFormSchema),
    defaultValues: {
      name: "",
      type: "",
      issuer: "",
      issueDate: "",
      expiryDate: "",
      notes: "",
      reminderDays: 30,
      reminderEnabled: true,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: CertificationFormValues) => {
      return apiRequest("POST", "/api/certifications", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/certifications"] });
      setIsAddDialogOpen(false);
      form.reset();
      toast({ title: "Certification added successfully" });
    },
    onError: () => {
      toast({ title: "Failed to add certification", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: CertificationFormValues & { id: string }) => {
      return apiRequest("PATCH", `/api/certifications/${data.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/certifications"] });
      setEditingCert(null);
      form.reset();
      toast({ title: "Certification updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update certification", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/certifications/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/certifications"] });
      toast({ title: "Certification deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete certification", variant: "destructive" });
    },
  });

  const {
    data: gapActions,
    isLoading: isGapLoading,
    isError: isGapError,
  } = useQuery<GapClosureAction[]>({
    queryKey: ["/api/gap-closure-actions"],
  });

  const { data: gapStats } = useQuery<GapClosureStats>({
    queryKey: ["/api/gap-closure-actions/stats"],
  });

  const seedMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/phase2/seed");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/gap-closure-actions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/gap-closure-actions/stats"] });
    },
  });

  useEffect(() => {
    if (gapActions && gapActions.length === 0 && !seedMutation.isPending) {
      seedMutation.mutate();
    }
  }, [gapActions]);

  const gapForm = useForm<GapFormValues>({
    resolver: zodResolver(gapFormSchema),
    defaultValues: {
      isoClause: "",
      controlReference: "",
      gapDescription: "",
      severity: "medium",
      assignedTo: "",
      dueDate: "",
      remediationPlan: "",
    },
  });

  const createGapMutation = useMutation({
    mutationFn: async (data: GapFormValues) => {
      return apiRequest("POST", "/api/gap-closure-actions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/gap-closure-actions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/gap-closure-actions/stats"] });
      setIsGapDialogOpen(false);
      gapForm.reset();
      toast({ title: "Gap closure action created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create gap closure action", variant: "destructive" });
    },
  });

  const updateGapStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      return apiRequest("PATCH", `/api/gap-closure-actions/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/gap-closure-actions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/gap-closure-actions/stats"] });
      toast({ title: "Gap status updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update gap status", variant: "destructive" });
    },
  });

  const handleGapSubmit = (data: GapFormValues) => {
    createGapMutation.mutate(data);
  };

  const mockCerts: Certification[] = certifications || [
    {
      id: "1",
      name: "SOC 2 Type II",
      type: "soc2",
      issuer: "AICPA",
      status: "active",
      issueDate: "2024-01-15",
      expiryDate: "2026-12-31",
      reminderDays: 60,
      reminderEnabled: true,
    },
    {
      id: "2",
      name: "ISO 27001:2022",
      type: "iso27001",
      issuer: "ISO",
      status: "active",
      issueDate: "2024-03-01",
      expiryDate: "2027-03-01",
      reminderDays: 90,
      reminderEnabled: true,
    },
    {
      id: "3",
      name: "ISO 27701:2019",
      type: "iso27701",
      issuer: "ISO",
      status: "expiring_soon",
      issueDate: "2022-06-15",
      expiryDate: "2026-01-15",
      reminderDays: 30,
      reminderEnabled: true,
    },
    {
      id: "4",
      name: "PCI-DSS Level 1",
      type: "pci_dss",
      issuer: "PCI SSC",
      status: "active",
      issueDate: "2024-06-01",
      expiryDate: "2026-06-01",
      reminderDays: 45,
      reminderEnabled: true,
    },
    {
      id: "5",
      name: "HIPAA Compliance",
      type: "hipaa",
      issuer: "HHS",
      status: "expired",
      issueDate: "2022-01-01",
      expiryDate: "2024-01-01",
      reminderDays: 30,
      reminderEnabled: false,
    },
  ];

  const stats = {
    total: mockCerts.length,
    active: mockCerts.filter((c) => getCertStatus(c.expiryDate) === "active").length,
    expiring: mockCerts.filter((c) => getCertStatus(c.expiryDate) === "expiring_soon").length,
    expired: mockCerts.filter((c) => getCertStatus(c.expiryDate) === "expired").length,
  };

  const filteredCerts = mockCerts.filter((cert) => {
    const matchesSearch =
      cert.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cert.issuer.toLowerCase().includes(searchQuery.toLowerCase());
    const certStatus = getCertStatus(cert.expiryDate);
    const matchesStatus = statusFilter === "all" || certStatus === statusFilter;
    const matchesType = typeFilter === "all" || cert.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const upcomingRenewals = mockCerts
    .filter((c) => getCertStatus(c.expiryDate) !== "expired")
    .sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime())
    .slice(0, 5);

  const openEditDialog = (cert: Certification) => {
    setEditingCert(cert);
    form.reset({
      name: cert.name,
      type: cert.type,
      issuer: cert.issuer,
      issueDate: cert.issueDate,
      expiryDate: cert.expiryDate,
      notes: cert.notes || "",
      reminderDays: cert.reminderDays,
      reminderEnabled: cert.reminderEnabled,
    });
  };

  const handleSubmit = (data: CertificationFormValues) => {
    if (editingCert) {
      updateMutation.mutate({ ...data, id: editingCert.id });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleUploadEvidence = (certId: string) => {
    toast({ title: "Evidence upload", description: "File upload dialog would open here" });
  };

  return (
    <div className="space-y-6">
      {" "}
      {showHeader && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          {" "}
          <div>
            {" "}
            <h1 className="text-2xl font-semibold" data-testid="text-page-title">
              Certification Tracking
            </h1>{" "}
            <p className="text-muted-foreground">
              Manage compliance certifications and renewal schedules
            </p>{" "}
          </div>{" "}
          <Button onClick={() => setIsAddDialogOpen(true)} data-testid="button-add-cert">
            {" "}
            <Plus className="h-4 w-4 mr-2" /> Add Certification
          </Button>{" "}
        </div>
      )}
      {!showHeader && (
        <div className="flex justify-end">
          {" "}
          <Button onClick={() => setIsAddDialogOpen(true)} data-testid="button-add-cert">
            {" "}
            <Plus className="h-4 w-4 mr-2" /> Add Certification
          </Button>{" "}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
            {" "}
            <CardTitle className="text-sm font-medium">Total Certifications</CardTitle>{" "}
            <Award className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-total-certs">
              {stats.total}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Tracked certifications</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
            {" "}
            <CardTitle className="text-sm font-medium">Active</CardTitle>{" "}
            <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-active-certs">
              {stats.active}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Currently valid</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
            {" "}
            <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>{" "}
            <Clock className="h-4 w-4 text-yellow-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-expiring-certs">
              {stats.expiring}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Within 30 days</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
            {" "}
            <CardTitle className="text-sm font-medium">Expired</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-red-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-expired-certs">
              {stats.expired}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Need renewal</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="overview" data-testid="tab-overview">
            Overview
          </TabsTrigger>{" "}
          <TabsTrigger value="timeline" data-testid="tab-timeline">
            Timeline
          </TabsTrigger>{" "}
          <TabsTrigger value="reminders" data-testid="tab-reminders">
            Reminders
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="overview" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>All Certifications</CardTitle>{" "}
              <CardDescription>
                Complete list of tracked certifications — monitor validity, track renewal dates, and
                avoid costly compliance lapses
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                {" "}
                <div className="relative flex-1 min-w-[200px]">
                  {" "}
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
                  <Input
                    placeholder="Search certifications..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                    data-testid="input-search"
                  />{" "}
                </div>{" "}
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  {" "}
                  <SelectTrigger className="w-[150px]" data-testid="filter-status">
                    {" "}
                    <SelectValue placeholder="Status" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="all">All Status</SelectItem>{" "}
                    <SelectItem value="active">Active</SelectItem>{" "}
                    <SelectItem value="expiring_soon">Expiring Soon</SelectItem>{" "}
                    <SelectItem value="expired">Expired</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  {" "}
                  <SelectTrigger className="w-[150px]" data-testid="filter-type">
                    {" "}
                    <SelectValue placeholder="Type" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="all">All Types</SelectItem>{" "}
                    {CERT_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
              {isLoading ? (
                <div className="space-y-2">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Certification</TableHead> <TableHead>Issuer</TableHead>{" "}
                      <TableHead>Status</TableHead> <TableHead>Issue Date</TableHead>{" "}
                      <TableHead>Expiry Date</TableHead> <TableHead>Days Left</TableHead>{" "}
                      <TableHead className="text-right">Actions</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {filteredCerts.map((cert) => {
                      const daysLeft = differenceInDays(new Date(cert.expiryDate), new Date());
                      const status = getCertStatus(cert.expiryDate);
                      return (
                        <TableRow key={cert.id} data-testid={`row-cert-${cert.id}`}>
                          {" "}
                          <TableCell className="font-medium">
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <Award className="h-4 w-4 text-primary" /> {cert.name}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell>{cert.issuer}</TableCell>{" "}
                          <TableCell>
                            <StatusBadge status={status} />
                          </TableCell>{" "}
                          <TableCell>{format(new Date(cert.issueDate), "MMM d, yyyy")}</TableCell>{" "}
                          <TableCell>{format(new Date(cert.expiryDate), "MMM d, yyyy")}</TableCell>{" "}
                          <TableCell>
                            {" "}
                            <span
                              className={
                                daysLeft < 0
                                  ? "text-red-500"
                                  : daysLeft <= 30
                                    ? "text-yellow-500"
                                    : ""
                              }
                            >
                              {" "}
                              {daysLeft < 0 ? `${Math.abs(daysLeft)} overdue` : `${daysLeft} days`}
                            </span>{" "}
                          </TableCell>{" "}
                          <TableCell className="text-right">
                            {" "}
                            <div className="flex items-center justify-end gap-1">
                              {" "}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleUploadEvidence(cert.id)}
                                data-testid={`button-upload-${cert.id}`}
                              >
                                {" "}
                                <Upload className="h-4 w-4" />{" "}
                              </Button>{" "}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openEditDialog(cert)}
                                data-testid={`button-edit-${cert.id}`}
                              >
                                {" "}
                                <Edit className="h-4 w-4" />{" "}
                              </Button>{" "}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => deleteMutation.mutate(cert.id)}
                                data-testid={`button-delete-${cert.id}`}
                              >
                                {" "}
                                <Trash2 className="h-4 w-4" />{" "}
                              </Button>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      );
                    })}
                  </TableBody>{" "}
                </Table>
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
              <CardTitle>Expiry Timeline</CardTitle>{" "}
              <CardDescription>
                Upcoming certification renewals — plan ahead to avoid gaps in certification coverage
                that could block deals or trigger non-compliance
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="space-y-4">
                {" "}
                {upcomingRenewals.map((cert) => {
                  const daysLeft = differenceInDays(new Date(cert.expiryDate), new Date());
                  const progressPercent = Math.max(
                    0,
                    Math.min(100, ((365 - daysLeft) / 365) * 100),
                  );
                  return (
                    <div
                      key={cert.id}
                      className="space-y-2"
                      data-testid={`timeline-cert-${cert.id}`}
                    >
                      {" "}
                      <div className="flex items-center justify-between gap-4">
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Award className="h-4 w-4 text-primary" />{" "}
                          <span className="font-medium">{cert.name}</span>{" "}
                        </div>{" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <StatusBadge status={getCertStatus(cert.expiryDate)} />{" "}
                          <span className="text-sm text-muted-foreground">
                            {" "}
                            {format(new Date(cert.expiryDate), "MMM d, yyyy")}
                          </span>{" "}
                        </div>{" "}
                      </div>{" "}
                      <Progress value={progressPercent} className="h-2" />{" "}
                      <p className="text-xs text-muted-foreground">
                        {" "}
                        {daysLeft > 0
                          ? `${daysLeft} days until expiry`
                          : `Expired ${Math.abs(daysLeft)} days ago`}
                      </p>{" "}
                    </div>
                  );
                })}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="reminders" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Renewal Reminders</CardTitle>{" "}
              <CardDescription>
                Configure automated renewal notifications — get alerted before certifications expire
                so you have time to prepare for renewal audits
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="space-y-4">
                {" "}
                {mockCerts.map((cert) => (
                  <div
                    key={cert.id}
                    className="flex items-center justify-between gap-4 p-4 border rounded-md"
                    data-testid={`reminder-cert-${cert.id}`}
                  >
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <Bell
                        className={`h-4 w-4 ${cert.reminderEnabled ? "text-primary" : "text-muted-foreground"}`}
                      />{" "}
                      <div>
                        {" "}
                        <p className="font-medium">{cert.name}</p>{" "}
                        <p className="text-sm text-muted-foreground">
                          {" "}
                          Remind {cert.reminderDays} days before expiry
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-4">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Label htmlFor={`reminder-${cert.id}`} className="text-sm">
                          Enabled
                        </Label>{" "}
                        <Switch
                          id={`reminder-${cert.id}`}
                          checked={cert.reminderEnabled}
                          onCheckedChange={(checked) => {
                            toast({
                              title: checked ? "Reminder Enabled" : "Reminder Disabled",
                              description: `Renewal reminder for${cert.name}has been${checked ? "enabled" : "disabled"}`,
                            });
                          }}
                          data-testid={`switch-reminder-${cert.id}`}
                        />{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Dialog
        open={isAddDialogOpen || !!editingCert}
        onOpenChange={(open) => {
          if (!open) {
            setIsAddDialogOpen(false);
            setEditingCert(null);
            form.reset();
          }
        }}
      >
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>
              {editingCert ? "Edit Certification" : "Add Certification"}
            </DialogTitle>{" "}
            <DialogDescription>
              {" "}
              {editingCert ? "Update certification details" : "Add a new certification to track"}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...form}>
            {" "}
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
              {" "}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Certification Name</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input
                        placeholder="SOC 2 Type II"
                        {...field}
                        data-testid="input-cert-name"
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
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Type</FormLabel>{" "}
                      <Select onValueChange={field.onChange} value={field.value}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger data-testid="select-cert-type">
                            {" "}
                            <SelectValue placeholder="Select type" />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          {CERT_TYPES.map((type) => (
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
                  name="issuer"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Issuer</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input placeholder="AICPA" {...field} data-testid="input-issuer" />{" "}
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
                  name="issueDate"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Issue Date</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input type="date" {...field} data-testid="input-issue-date" />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="expiryDate"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Expiry Date</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input type="date" {...field} data-testid="input-expiry-date" />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>{" "}
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Notes (optional)</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Textarea
                        placeholder="Additional notes..."
                        {...field}
                        data-testid="input-notes"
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
                  name="reminderDays"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Reminder (days before)</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          type="number"
                          min={1}
                          max={365}
                          {...field}
                          data-testid="input-reminder-days"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="reminderEnabled"
                  render={({ field }) => (
                    <FormItem className="flex flex-col justify-end">
                      {" "}
                      <div className="flex items-center gap-2 h-9">
                        {" "}
                        <FormControl>
                          {" "}
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-reminder-enabled"
                          />{" "}
                        </FormControl>{" "}
                        <FormLabel className="!mt-0">Enable reminders</FormLabel>{" "}
                      </div>{" "}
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
                  onClick={() => {
                    setIsAddDialogOpen(false);
                    setEditingCert(null);
                    form.reset();
                  }}
                >
                  {" "}
                  Cancel
                </Button>{" "}
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  data-testid="button-submit-cert"
                >
                  {" "}
                  {createMutation.isPending || updateMutation.isPending
                    ? "Saving..."
                    : editingCert
                      ? "Update"
                      : "Add"}
                </Button>{" "}
              </DialogFooter>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      {/* Gap Closure Actions Section */}
      <div className="space-y-4" data-testid="section-gap-closure">
        {" "}
        <div className="flex flex-wrap items-center justify-between gap-4">
          {" "}
          <div>
            {" "}
            <h2 className="text-xl font-semibold" data-testid="text-gap-closure-title">
              Gap Closure Actions
            </h2>{" "}
            <p className="text-muted-foreground">Track compliance gap remediation</p>{" "}
          </div>{" "}
          <Button onClick={() => setIsGapDialogOpen(true)} data-testid="button-create-gap">
            {" "}
            <Plus className="h-4 w-4 mr-2" /> Create Gap
          </Button>{" "}
        </div>{" "}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
              {" "}
              <CardTitle className="text-sm font-medium">Total Gaps</CardTitle>{" "}
              <Target className="h-4 w-4 text-muted-foreground" />{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="text-2xl font-bold" data-testid="text-total-gaps">
                {gapStats?.total ?? 0}
              </div>{" "}
              <p className="text-xs text-muted-foreground">Tracked gaps</p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
              {" "}
              <CardTitle className="text-sm font-medium">Critical</CardTitle>{" "}
              <AlertTriangle className="h-4 w-4 text-red-500" />{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="text-2xl font-bold" data-testid="text-critical-gaps">
                {gapStats?.bySeverity?.critical ?? 0}
              </div>{" "}
              <p className="text-xs text-muted-foreground">Critical severity</p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
              {" "}
              <CardTitle className="text-sm font-medium">High</CardTitle>{" "}
              <Shield className="h-4 w-4 text-orange-500" />{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="text-2xl font-bold" data-testid="text-high-gaps">
                {gapStats?.bySeverity?.high ?? 0}
              </div>{" "}
              <p className="text-xs text-muted-foreground">High severity</p>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2 space-y-0">
              {" "}
              <CardTitle className="text-sm font-medium">In Progress</CardTitle>{" "}
              <RefreshCw className="h-4 w-4 text-yellow-500" />{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="text-2xl font-bold" data-testid="text-in-progress-gaps">
                {gapStats?.byStatus?.in_progress ?? 0}
              </div>{" "}
              <p className="text-xs text-muted-foreground">Being remediated</p>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {" "}
          {GAP_STATUSES.map((s) => (
            <Card key={s}>
              {" "}
              <CardContent className="pt-4 pb-3 px-4">
                {" "}
                <div className="text-lg font-bold" data-testid={`text-gap-status-count-${s}`}>
                  {" "}
                  {gapStats?.byStatus?.[s] ?? 0}
                </div>{" "}
                <p className="text-xs text-muted-foreground capitalize">
                  {s.replace(/_/g, " ")}
                </p>{" "}
              </CardContent>{" "}
            </Card>
          ))}
        </div>{" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle>Gap Closure Actions</CardTitle>{" "}
            <CardDescription>
              All identified compliance gaps — track and remediate gaps to maintain certification
              readiness
            </CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {isGapLoading ? (
              <div className="space-y-2">
                {" "}
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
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
                      <TableHead>Gap ID</TableHead> <TableHead>ISO Clause</TableHead>{" "}
                      <TableHead>Control Reference</TableHead> <TableHead>Description</TableHead>{" "}
                      <TableHead>Severity</TableHead> <TableHead>Status</TableHead>{" "}
                      <TableHead>Assigned To</TableHead> <TableHead>Due Date</TableHead>{" "}
                      <TableHead>Actions</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {(gapActions || []).map((gap) => (
                      <TableRow key={gap.id} data-testid={`row-gap-${gap.id}`}>
                        {" "}
                        <TableCell
                          className="font-mono text-sm"
                          data-testid={`text-gap-id-${gap.id}`}
                        >
                          {" "}
                          GAP-{String(gap.id).padStart(3, "0")}
                        </TableCell>{" "}
                        <TableCell data-testid={`text-gap-clause-${gap.id}`}>
                          {gap.isoClause}
                        </TableCell>{" "}
                        <TableCell data-testid={`text-gap-control-${gap.id}`}>
                          {gap.controlReference}
                        </TableCell>{" "}
                        <TableCell
                          className="max-w-[200px] truncate"
                          data-testid={`text-gap-desc-${gap.id}`}
                        >
                          {" "}
                          {gap.gapDescription}
                        </TableCell>{" "}
                        <TableCell>
                          <SeverityBadge severity={gap.severity} />
                        </TableCell>{" "}
                        <TableCell>
                          <GapStatusBadge status={gap.status} />
                        </TableCell>{" "}
                        <TableCell data-testid={`text-gap-assigned-${gap.id}`}>
                          {gap.assignedTo}
                        </TableCell>{" "}
                        <TableCell data-testid={`text-gap-due-${gap.id}`}>
                          {" "}
                          {gap.dueDate ? format(new Date(gap.dueDate), "MMM d, yyyy") : "-"}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Select
                            value={gap.status}
                            onValueChange={(value) =>
                              updateGapStatusMutation.mutate({ id: gap.id, status: value })
                            }
                          >
                            {" "}
                            <SelectTrigger
                              className="w-[140px]"
                              data-testid={`select-gap-status-${gap.id}`}
                            >
                              {" "}
                              <SelectValue />{" "}
                            </SelectTrigger>{" "}
                            <SelectContent>
                              {" "}
                              {GAP_STATUSES.map((s) => (
                                <SelectItem key={s} value={s} className="capitalize">
                                  {" "}
                                  {s.replace(/_/g, " ")}
                                </SelectItem>
                              ))}
                            </SelectContent>{" "}
                          </Select>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                    {(!gapActions || gapActions.length === 0) && !isGapLoading && (
                      <TableRow>
                        {" "}
                        <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                          {" "}
                          No gap closure actions found
                        </TableCell>{" "}
                      </TableRow>
                    )}
                  </TableBody>{" "}
                </Table>{" "}
              </div>
            )}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      {/* Gap Closure Create Dialog */}
      <Dialog open={isGapDialogOpen} onOpenChange={setIsGapDialogOpen}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Create Gap Closure Action</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Document a new compliance gap for remediation tracking
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...gapForm}>
            {" "}
            <form onSubmit={gapForm.handleSubmit(handleGapSubmit)} className="space-y-4">
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <FormField
                  control={gapForm.control}
                  name="isoClause"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>ISO Clause</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          placeholder="A.5.1"
                          {...field}
                          data-testid="input-gap-iso-clause"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={gapForm.control}
                  name="controlReference"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Control Reference</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          placeholder="CTRL-001"
                          {...field}
                          data-testid="input-gap-control-ref"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>{" "}
              <FormField
                control={gapForm.control}
                name="gapDescription"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Gap Description</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Textarea
                        placeholder="Describe the compliance gap..."
                        {...field}
                        data-testid="input-gap-description"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <FormField
                  control={gapForm.control}
                  name="severity"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Severity</FormLabel>{" "}
                      <Select onValueChange={field.onChange} value={field.value}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger data-testid="select-gap-severity">
                            {" "}
                            <SelectValue placeholder="Select severity" />{" "}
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
                  control={gapForm.control}
                  name="assignedTo"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Assigned To</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          placeholder="John Doe"
                          {...field}
                          data-testid="input-gap-assigned-to"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>{" "}
              <FormField
                control={gapForm.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Due Date</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input type="date" {...field} data-testid="input-gap-due-date" />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={gapForm.control}
                name="remediationPlan"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Remediation Plan (optional)</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Textarea
                        placeholder="Describe the remediation steps..."
                        {...field}
                        data-testid="input-gap-remediation-plan"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <DialogFooter>
                {" "}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsGapDialogOpen(false);
                    gapForm.reset();
                  }}
                >
                  {" "}
                  Cancel
                </Button>{" "}
                <Button
                  type="submit"
                  disabled={createGapMutation.isPending}
                  data-testid="button-submit-gap"
                >
                  {" "}
                  {createGapMutation.isPending ? "Creating..." : "Create Gap"}
                </Button>{" "}
              </DialogFooter>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      {/* Related Tools */}
      <Card className="mt-6">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg">Related Tools</CardTitle>{" "}
          <CardDescription>
            Navigate to related tools that work together with your certification tracking
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {" "}
            <Link href="/readiness-paths">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-readiness-paths"
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">Compliance Journeys</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    Step-by-step roadmaps to achieve and maintain each certification
                  </p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/enterprise-controls">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-enterprise-controls"
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">Enterprise Controls</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    Manage the controls required by each certification framework
                  </p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/audit-readiness">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-audit-readiness"
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">Audit Readiness</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    Check your readiness score before scheduling a certification audit
                  </p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/evidence-library">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-evidence-library"
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">Evidence Hub</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    Store and organize the evidence documents your certifications require
                  </p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
