import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  ShieldCheck,
  Plus,
  Pencil,
  Package,
  Activity,
  CheckCircle2,
  XCircle,
  RefreshCw,
  FileText,
  Lock,
  Eye,
  AlertTriangle,
  Server,
  Shield,
  Database,
  Search,
  X,
  Filter,
} from "lucide-react";

interface Dependency {
  id: string;
  name: string;
  type: string;
  riskLevel: string;
  riskScore: number;
  hasDataProcessingAgreement: boolean;
  lastAssessmentDate: string | null;
  version?: string;
  vendor?: string;
  description?: string;
}

interface BCTarget {
  id: string;
  systemName: string;
  criticality: string;
  rtoHours: number;
  rtoActualHours?: number | null;
  rpoHours: number;
  rpoActualHours?: number | null;
  recoveryConfidence: number;
  lastTestDate?: string | null;
  description?: string;
  status?: string;
}

interface AuditIntegrity {
  chainValid: boolean;
  brokenAtEntryId: string | null;
  totalEntries: number;
  verifiedAt: string;
  verificationScope: string;
}

interface ClassificationLevel {
  level: string;
  label: string;
  description: string;
  dataTypes: string[];
  handlingRequirements: string[];
  retentionPolicy: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

const dependencyFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  type: z.string().min(1, "Type is required"),
  riskLevel: z.string().min(1, "Risk level is required"),
  riskScore: z.coerce.number().min(0).max(100),
  hasDataProcessingAgreement: z.boolean().default(false),
  vendor: z.string().optional(),
  description: z.string().optional(),
  version: z.string().optional(),
});

type DependencyFormValues = z.infer<typeof dependencyFormSchema>;

const bcTargetFormSchema = z.object({
  systemName: z.string().min(1, "System name is required"),
  criticality: z.string().min(1, "Criticality is required"),
  rtoHours: z.coerce.number().min(0, "RTO must be positive"),
  rpoHours: z.coerce.number().min(0, "RPO must be positive"),
  recoveryConfidence: z.coerce.number().min(0).max(100),
  description: z.string().optional(),
});

type BCTargetFormValues = z.infer<typeof bcTargetFormSchema>;

function SummaryCard({ title, value, icon: Icon, variant }: {
  title: string;
  value: string | number;
  icon: typeof ShieldCheck;
  variant?: "default" | "destructive";
}) {
  return (
    <Card data-testid={`card-summary-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-primary/10">
            <Icon className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-2xl font-bold" data-testid={`text-value-${title.toLowerCase().replace(/\s+/g, '-')}`}>
              {variant === "destructive" ? (
                <Badge variant="destructive">{value}</Badge>
              ) : (
                value
              )}
            </p>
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

function riskBadgeVariant(level: string): "default" | "destructive" | "secondary" | "outline" {
  switch (level) {
    case "critical": return "destructive";
    case "high": return "destructive";
    case "medium": return "default";
    case "low": return "secondary";
    default: return "outline";
  }
}

function criticalityBadgeVariant(level: string): "default" | "destructive" | "secondary" | "outline" {
  switch (level) {
    case "critical": return "destructive";
    case "high": return "destructive";
    case "medium": return "default";
    case "low": return "secondary";
    default: return "outline";
  }
}

function classificationIcon(level: string) {
  switch (level) {
    case "PUBLIC": return Eye;
    case "INTERNAL": return FileText;
    case "CONFIDENTIAL": return Lock;
    case "RESTRICTED": return Shield;
    default: return FileText;
  }
}

function classificationColor(level: string): string {
  switch (level) {
    case "PUBLIC": return "text-green-600 dark:text-green-400";
    case "INTERNAL": return "text-blue-600 dark:text-blue-400";
    case "CONFIDENTIAL": return "text-amber-600 dark:text-amber-400";
    case "RESTRICTED": return "text-red-600 dark:text-red-400";
    default: return "text-muted-foreground";
  }
}

function DependencyDialog({ dependency, open, onOpenChange }: {
  dependency?: Dependency;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();
  const isEdit = !!dependency;

  const form = useForm<DependencyFormValues>({
    resolver: zodResolver(dependencyFormSchema),
    defaultValues: {
      name: dependency?.name || "",
      type: dependency?.type || "library",
      riskLevel: dependency?.riskLevel || "medium",
      riskScore: dependency?.riskScore || 50,
      hasDataProcessingAgreement: dependency?.hasDataProcessingAgreement || false,
      vendor: dependency?.vendor || "",
      description: dependency?.description || "",
      version: dependency?.version || "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: DependencyFormValues) => {
      if (isEdit) {
        return apiRequest("PATCH", `/api/compliance-governance/dependencies/${dependency.id}`, values);
      }
      return apiRequest("POST", "/api/compliance-governance/dependencies", values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/compliance-governance/dependencies"] });
      toast({
        title: isEdit ? "Dependency Updated" : "Dependency Created",
        description: isEdit ? "The dependency has been updated successfully." : "A new dependency has been added.",
      });
      onOpenChange(false);
      form.reset();
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Dependency" : "Add Dependency"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update the dependency information below." : "Enter the details for the new dependency."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input {...field} data-testid="input-dependency-name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-dependency-type">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="library">Library</SelectItem>
                        <SelectItem value="api">API</SelectItem>
                        <SelectItem value="cloud_service">Cloud Service</SelectItem>
                        <SelectItem value="database">Database</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="riskLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Risk Level</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-dependency-risk">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="critical">Critical</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="riskScore"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Risk Score (0-100)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} data-testid="input-dependency-risk-score" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="vendor"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Vendor</FormLabel>
                  <FormControl>
                    <Input {...field} data-testid="input-dependency-vendor" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="version"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Version</FormLabel>
                  <FormControl>
                    <Input {...field} data-testid="input-dependency-version" />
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
                    <Input {...field} data-testid="input-dependency-description" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="hasDataProcessingAgreement"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Has Data Processing Agreement</FormLabel>
                  <Select
                    onValueChange={(v) => field.onChange(v === "true")}
                    defaultValue={field.value ? "true" : "false"}
                  >
                    <FormControl>
                      <SelectTrigger data-testid="select-dependency-dpa">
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
            <DialogFooter>
              <Button type="submit" disabled={mutation.isPending} data-testid="button-save-dependency">
                {mutation.isPending ? "Saving..." : (isEdit ? "Update" : "Create")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function BCTargetDialog({ target, open, onOpenChange }: {
  target?: BCTarget;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();
  const isEdit = !!target;

  const form = useForm<BCTargetFormValues>({
    resolver: zodResolver(bcTargetFormSchema),
    defaultValues: {
      systemName: target?.systemName || "",
      criticality: target?.criticality || "medium",
      rtoHours: target?.rtoHours || 4,
      rpoHours: target?.rpoHours || 1,
      recoveryConfidence: target?.recoveryConfidence || 80,
      description: target?.description || "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: BCTargetFormValues) => {
      if (isEdit) {
        return apiRequest("PATCH", `/api/compliance-governance/continuity/targets/${target.id}`, values);
      }
      return apiRequest("POST", "/api/compliance-governance/continuity/targets", values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/compliance-governance/continuity/targets"] });
      toast({
        title: isEdit ? "Target Updated" : "Target Created",
        description: isEdit ? "The BC target has been updated successfully." : "A new BC target has been added.",
      });
      onOpenChange(false);
      form.reset();
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit BC Target" : "Add BC Target"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update the business continuity target." : "Define a new business continuity target."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
            <FormField
              control={form.control}
              name="systemName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>System Name</FormLabel>
                  <FormControl>
                    <Input {...field} data-testid="input-bc-system-name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="criticality"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Criticality</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-bc-criticality">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="critical">Critical</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="rtoHours"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>RTO (hours)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} data-testid="input-bc-rto" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="rpoHours"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>RPO (hours)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} data-testid="input-bc-rpo" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="recoveryConfidence"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Recovery Confidence (%)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} data-testid="input-bc-confidence" />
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
                    <Input {...field} data-testid="input-bc-description" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={mutation.isPending} data-testid="button-save-bc-target">
                {mutation.isPending ? "Saving..." : (isEdit ? "Update" : "Create")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function DependenciesTab() {
  const [addOpen, setAddOpen] = useState(false);
  const [editDep, setEditDep] = useState<Dependency | undefined>();
  const [editOpen, setEditOpen] = useState(false);
  const [depSearch, setDepSearch] = useState("");
  const [depRiskFilter, setDepRiskFilter] = useState("all");
  const [depTypeFilter, setDepTypeFilter] = useState("all");

  const { data, isLoading } = useQuery<ApiResponse<Dependency[]>>({
    queryKey: ["/api/compliance-governance/dependencies"],
  });

  const dependencies = data?.data || [];

  const filteredDeps = useMemo(() => {
    return dependencies.filter(d => {
      const matchesSearch = !depSearch || d.name.toLowerCase().includes(depSearch.toLowerCase()) || (d.vendor || "").toLowerCase().includes(depSearch.toLowerCase());
      const matchesRisk = depRiskFilter === "all" || d.riskLevel === depRiskFilter;
      const matchesType = depTypeFilter === "all" || d.type === depTypeFilter;
      return matchesSearch && matchesRisk && matchesType;
    });
  }, [dependencies, depSearch, depRiskFilter, depTypeFilter]);

  if (isLoading) return <LoadingSkeleton />;

  const totalDeps = dependencies.length;
  const criticalCount = dependencies.filter(d => d.riskLevel === "critical" || d.riskLevel === "high").length;
  const withDpa = dependencies.filter(d => d.hasDataProcessingAgreement).length;
  const avgRiskScore = totalDeps > 0
    ? Math.round(dependencies.reduce((sum, d) => sum + (d.riskScore || 0), 0) / totalDeps)
    : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard title="Total Dependencies" value={totalDeps} icon={Package} />
        <SummaryCard title="Critical Risk" value={criticalCount} icon={AlertTriangle} variant="destructive" />
        <SummaryCard title="With DPA" value={withDpa} icon={FileText} />
        <SummaryCard title="Avg Risk Score" value={avgRiskScore} icon={Activity} />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 flex-wrap">
          <CardTitle className="text-lg">Dependency Inventory</CardTitle>
          <Button onClick={() => setAddOpen(true)} data-testid="button-add-dependency">
            <Plus className="h-4 w-4 mr-2" />
            Add Dependency
          </Button>
        </CardHeader>
        <CardContent>
          {/* Search + Filter bar */}
          {dependencies.length > 0 && (
            <div className="flex flex-col sm:flex-row gap-2 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search dependencies..."
                  value={depSearch}
                  onChange={(e) => setDepSearch(e.target.value)}
                  className="pl-9"
                  data-testid="input-search-dependencies"
                />
                {depSearch && (
                  <button onClick={() => setDepSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
              <Select value={depRiskFilter} onValueChange={setDepRiskFilter}>
                <SelectTrigger className="w-full sm:w-36" data-testid="select-dep-risk-filter">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Risk Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Risks</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
              <Select value={depTypeFilter} onValueChange={setDepTypeFilter}>
                <SelectTrigger className="w-full sm:w-36" data-testid="select-dep-type-filter">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="library">Library</SelectItem>
                  <SelectItem value="service">Service</SelectItem>
                  <SelectItem value="api">API</SelectItem>
                  <SelectItem value="vendor">Vendor</SelectItem>
                  <SelectItem value="saas">SaaS</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          {dependencies.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center" data-testid="text-no-dependencies">
              No dependencies found. Add your first dependency to get started.
            </p>
          ) : filteredDeps.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">No dependencies match your filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Risk Level</TableHead>
                    <TableHead>DPA</TableHead>
                    <TableHead>Last Assessment</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDeps.map((dep) => (
                    <TableRow key={dep.id} data-testid={`row-dependency-${dep.id}`}>
                      <TableCell className="font-medium" data-testid={`text-dep-name-${dep.id}`}>{dep.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline" data-testid={`badge-dep-type-${dep.id}`}>
                          {dep.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={riskBadgeVariant(dep.riskLevel)} data-testid={`badge-dep-risk-${dep.id}`}>
                          {dep.riskLevel}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={dep.hasDataProcessingAgreement ? "default" : "outline"}
                          data-testid={`badge-dep-dpa-${dep.id}`}
                        >
                          {dep.hasDataProcessingAgreement ? "Yes" : "No"}
                        </Badge>
                      </TableCell>
                      <TableCell data-testid={`text-dep-assessment-${dep.id}`}>
                        {dep.lastAssessmentDate
                          ? new Date(dep.lastAssessmentDate).toLocaleDateString()
                          : "Not assessed"}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setEditDep(dep);
                            setEditOpen(true);
                          }}
                          data-testid={`button-edit-dependency-${dep.id}`}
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
      <DependencyDialog open={addOpen} onOpenChange={setAddOpen} />
      <DependencyDialog dependency={editDep} open={editOpen} onOpenChange={(open) => {
        setEditOpen(open);
        if (!open) setEditDep(undefined);
      }} />
    </div>
  );
}

function BusinessContinuityTab() {
  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<BCTarget | undefined>();
  const [editOpen, setEditOpen] = useState(false);

  const { data, isLoading } = useQuery<ApiResponse<BCTarget[]>>({
    queryKey: ["/api/compliance-governance/continuity/targets"],
  });

  const targets = data?.data || [];

  if (isLoading) return <LoadingSkeleton />;

  const totalSystems = targets.length;
  const meetingRto = targets.filter(t =>
    t.rtoActualHours != null && t.rtoActualHours <= t.rtoHours
  ).length;
  const meetingRpo = targets.filter(t =>
    t.rpoActualHours != null && t.rpoActualHours <= t.rpoHours
  ).length;
  const avgConfidence = totalSystems > 0
    ? Math.round(targets.reduce((sum, t) => sum + (t.recoveryConfidence || 0), 0) / totalSystems)
    : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard title="Total Systems" value={totalSystems} icon={Server} />
        <SummaryCard title="Meeting RTO" value={meetingRto} icon={CheckCircle2} />
        <SummaryCard title="Meeting RPO" value={meetingRpo} icon={Database} />
        <SummaryCard title="Avg Confidence" value={`${avgConfidence}%`} icon={Activity} />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 flex-wrap">
          <CardTitle className="text-lg">Business Continuity Targets</CardTitle>
          <Button onClick={() => setAddOpen(true)} data-testid="button-add-bc-target">
            <Plus className="h-4 w-4 mr-2" />
            Add Target
          </Button>
        </CardHeader>
        <CardContent>
          {targets.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center" data-testid="text-no-bc-targets">
              No business continuity targets defined. Add your first target.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>System Name</TableHead>
                    <TableHead>Criticality</TableHead>
                    <TableHead>RTO (Target/Actual)</TableHead>
                    <TableHead>RPO (Target/Actual)</TableHead>
                    <TableHead>Recovery Confidence</TableHead>
                    <TableHead>Last Test</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {targets.map((t) => (
                    <TableRow key={t.id} data-testid={`row-bc-target-${t.id}`}>
                      <TableCell className="font-medium" data-testid={`text-bc-name-${t.id}`}>{t.systemName}</TableCell>
                      <TableCell>
                        <Badge variant={criticalityBadgeVariant(t.criticality)} data-testid={`badge-bc-criticality-${t.id}`}>
                          {t.criticality}
                        </Badge>
                      </TableCell>
                      <TableCell data-testid={`text-bc-rto-${t.id}`}>
                        {t.rtoHours}h / {t.rtoActualHours != null ? `${t.rtoActualHours}h` : "N/A"}
                      </TableCell>
                      <TableCell data-testid={`text-bc-rpo-${t.id}`}>
                        {t.rpoHours}h / {t.rpoActualHours != null ? `${t.rpoActualHours}h` : "N/A"}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 min-w-[120px]">
                          <Progress value={t.recoveryConfidence} className="h-2 flex-1" />
                          <span className="text-xs text-muted-foreground whitespace-nowrap" data-testid={`text-bc-confidence-${t.id}`}>
                            {t.recoveryConfidence}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell data-testid={`text-bc-last-test-${t.id}`}>
                        {t.lastTestDate
                          ? new Date(t.lastTestDate).toLocaleDateString()
                          : "Not tested"}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setEditTarget(t);
                            setEditOpen(true);
                          }}
                          data-testid={`button-edit-bc-target-${t.id}`}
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

      <BCTargetDialog open={addOpen} onOpenChange={setAddOpen} />
      <BCTargetDialog target={editTarget} open={editOpen} onOpenChange={(open) => {
        setEditOpen(open);
        if (!open) setEditTarget(undefined);
      }} />
    </div>
  );
}

function AuditIntegrityTab() {
  const { data, isLoading, refetch, isFetching } = useQuery<ApiResponse<AuditIntegrity>>({
    queryKey: ["/api/compliance-governance/audit/integrity"],
  });

  const integrity = data?.data;

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-4 w-32" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 flex-wrap">
          <div>
            <CardTitle className="text-lg">Audit Chain Verification</CardTitle>
            <CardDescription>Verify the integrity of the immutable audit log chain</CardDescription>
          </div>
          <Button
            onClick={() => refetch()}
            disabled={isFetching}
            data-testid="button-verify-chain"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
            Verify Chain
          </Button>
        </CardHeader>
        <CardContent>
          {integrity ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground mb-1">Total Entries Verified</p>
                  <p className="text-2xl font-bold" data-testid="text-audit-total-entries">
                    {integrity.totalEntries.toLocaleString()}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground mb-1">Chain Valid</p>
                  <div className="flex items-center gap-2" data-testid="text-audit-chain-valid">
                    {integrity.chainValid ? (
                      <>
                        <CheckCircle2 className="h-6 w-6 text-green-500" />
                        <span className="text-lg font-semibold text-green-600 dark:text-green-400">Valid</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-6 w-6 text-red-500" />
                        <span className="text-lg font-semibold text-red-600 dark:text-red-400">Broken</span>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground mb-1">Hash Algorithm</p>
                  <p className="text-lg font-semibold" data-testid="text-audit-algorithm">SHA-256</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground mb-1">Verification Timestamp</p>
                  <p className="text-sm font-medium" data-testid="text-audit-timestamp">
                    {new Date(integrity.verifiedAt).toLocaleString()}
                  </p>
                </CardContent>
              </Card>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8" data-testid="text-no-audit-data">
              No audit integrity data available. Click "Verify Chain" to run verification.
            </p>
          )}

          {integrity && !integrity.chainValid && integrity.brokenAtEntryId && (
            <Card className="mt-4 border-destructive">
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                  <p className="text-sm font-medium text-destructive" data-testid="text-audit-broken-entry">
                    Chain broken at entry: {integrity.brokenAtEntryId}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function DataClassificationTab() {
  const { data, isLoading } = useQuery<ApiResponse<{ levels: ClassificationLevel[]; totalLevels: number; lastUpdated: string }>>({
    queryKey: ["/api/compliance-governance/classification/registry"],
  });

  const registry = data?.data;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-6 w-32 mb-3" />
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-3/4 mb-4" />
              <Skeleton className="h-3 w-full mb-1" />
              <Skeleton className="h-3 w-full mb-1" />
              <Skeleton className="h-3 w-2/3" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!registry?.levels) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-sm text-muted-foreground text-center" data-testid="text-no-classification-data">
            No classification data available.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {registry.levels.map((level) => {
          const LevelIcon = classificationIcon(level.level);
          const colorClass = classificationColor(level.level);
          return (
            <Card key={level.level} data-testid={`card-classification-${level.level.toLowerCase()}`}>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <LevelIcon className={`h-5 w-5 ${colorClass}`} />
                  <CardTitle className={`text-lg ${colorClass}`}>{level.label}</CardTitle>
                </div>
                <CardDescription>{level.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">Handling Requirements</p>
                  <ul className="space-y-1">
                    {level.handlingRequirements.map((rule, i) => (
                      <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                        <ShieldCheck className="h-3.5 w-3.5 mt-0.5 shrink-0 text-muted-foreground" />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-sm font-medium mb-2">Example Data Types</p>
                  <div className="flex flex-wrap gap-1.5">
                    {level.dataTypes.map((dt, i) => (
                      <Badge key={i} variant="outline" className="text-xs">
                        {dt}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">Retention Policy</p>
                  <p className="text-sm text-muted-foreground">{level.retentionPolicy}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export default function ComplianceGovernance() {
  return (
    <div className="container mx-auto p-6 space-y-6 max-w-7xl">
      <div className="flex items-center gap-3 mb-2">
        <ShieldCheck className="h-7 w-7 text-primary" />
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Compliance Governance</h1>
          <p className="text-sm text-muted-foreground">
            Dependency inventory, business continuity targets, audit integrity, and data classification
          </p>
        </div>
      </div>

      <Tabs defaultValue="dependencies" className="space-y-4">
        <TabsList data-testid="tabs-governance">
          <TabsTrigger value="dependencies" data-testid="tab-dependencies">Third-Party Dependencies</TabsTrigger>
          <TabsTrigger value="continuity" data-testid="tab-continuity">Business Continuity</TabsTrigger>
          <TabsTrigger value="audit" data-testid="tab-audit">Audit Integrity</TabsTrigger>
          <TabsTrigger value="classification" data-testid="tab-classification">Data Classification</TabsTrigger>
        </TabsList>

        <TabsContent value="dependencies">
          <DependenciesTab />
        </TabsContent>

        <TabsContent value="continuity">
          <BusinessContinuityTab />
        </TabsContent>

        <TabsContent value="audit">
          <AuditIntegrityTab />
        </TabsContent>

        <TabsContent value="classification">
          <DataClassificationTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
