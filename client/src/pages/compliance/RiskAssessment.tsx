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
  DialogTrigger,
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
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Target,
  AlertTriangle,
  Shield,
  CheckCircle2,
  TrendingDown,
  Scale,
  Plus,
  Pencil,
  RefreshCw,
  Download,
  Search,
  X,
  Filter,
} from "lucide-react";
import { CrossFeatureLinks, FEATURE_LINKS } from "@/components/compliance/CrossFeatureLinks";

interface Risk {
  id: string;
  title: string;
  description?: string;
  category: string;
  likelihood: number;
  impact: number;
  inherentScore: number;
  residualScore?: number;
  treatmentOption?: string | null;
  treatmentPlan?: string | null;
  treatmentOwner?: string | null;
  treatmentDueDate?: string | null;
  treatmentStatus?: string | null;
  status: string;
  riskAccepted?: boolean;
  acceptedBy?: string | null;
  acceptedDate?: string | null;
  acceptanceCriteria?: string | null;
  reviewFrequency?: string | null;
}

interface RiskSummary {
  total: number;
  open: number;
  accepted: number;
  byTreatment: { mitigate: number; accept: number; transfer: number; avoid: number };
  byRiskLevel: { critical: number; high: number; medium: number; low: number };
  avgInherentScore: number;
  avgResidualScore: number;
}

interface MatrixCell {
  likelihood: number;
  impact: number;
  count: number;
  risks: Risk[];
}

interface ApiResponse<T> {
  success?: boolean;
  data: T;
}

const riskFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  category: z.string().min(1, "Category is required"),
  likelihood: z.coerce.number().min(1).max(5),
  impact: z.coerce.number().min(1).max(5),
  treatmentOption: z.string().optional(),
  treatmentPlan: z.string().optional(),
  treatmentOwner: z.string().optional(),
  treatmentDueDate: z.string().optional(),
  treatmentStatus: z.string().optional(),
  status: z.string().min(1, "Status is required"),
});

type RiskFormValues = z.infer<typeof riskFormSchema>;

function scoreBadgeVariant(score: number): "destructive" | "default" | "secondary" | "outline" {
  if (score >= 20) return "destructive";
  if (score >= 12) return "default";
  if (score >= 6) return "secondary";
  return "outline";
}

function matrixCellColor(score: number): string {
  if (score >= 16) return "bg-red-500/80 dark:bg-red-600/80 text-white";
  if (score >= 10) return "bg-orange-400/80 dark:bg-orange-500/80 text-white";
  if (score >= 5) return "bg-yellow-400/80 dark:bg-yellow-500/80 text-black dark:text-white";
  return "bg-green-400/80 dark:bg-green-500/80 text-white";
}

function SummaryCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  icon: typeof Target;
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
              {value}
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

function RiskDialog({
  risk,
  open,
  onOpenChange,
}: {
  risk?: Risk;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();
  const isEdit = !!risk;

  const form = useForm<RiskFormValues>({
    resolver: zodResolver(riskFormSchema),
    defaultValues: {
      title: risk?.title || "",
      description: risk?.description || "",
      category: risk?.category || "operational",
      likelihood: risk?.likelihood || 3,
      impact: risk?.impact || 3,
      treatmentOption: risk?.treatmentOption || "",
      treatmentPlan: risk?.treatmentPlan || "",
      treatmentOwner: risk?.treatmentOwner || "",
      treatmentDueDate: risk?.treatmentDueDate || "",
      treatmentStatus: risk?.treatmentStatus || "not_started",
      status: risk?.status || "open",
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: RiskFormValues) => {
      if (isEdit) {
        return apiRequest("PATCH", `/api/risk-assessment/risks/${risk.id}`, values);
      }
      return apiRequest("POST", "/api/risk-assessment/risks", values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/risk-assessment/risks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/risk-assessment/summary"] });
      queryClient.invalidateQueries({ queryKey: ["/api/risk-assessment/matrix"] });
      toast({
        title: isEdit ? "Risk Updated" : "Risk Created",
        description: isEdit
          ? "The risk updated successfully."
          : "A new risk has been added to the register.",
      });
      onOpenChange(false);
      form.reset();
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {" "}
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        {" "}
        <DialogHeader>
          {" "}
          <DialogTitle>{isEdit ? "Edit Risk" : "Add Risk"}</DialogTitle>{" "}
          <DialogDescription>
            {" "}
            {isEdit ? "Update the risk assessment details." : "Enter the details for the new risk."}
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
                    <Input {...field} data-testid="input-risk-title" />{" "}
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
                    <Textarea {...field} data-testid="input-risk-description" />{" "}
                  </FormControl>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
            <div className="grid grid-cols-2 gap-4">
              {" "}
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
                        <SelectTrigger data-testid="select-risk-category">
                          {" "}
                          <SelectValue />{" "}
                        </SelectTrigger>{" "}
                      </FormControl>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="operational">Operational</SelectItem>{" "}
                        <SelectItem value="technical">Technical</SelectItem>{" "}
                        <SelectItem value="compliance">Compliance</SelectItem>{" "}
                        <SelectItem value="strategic">Strategic</SelectItem>{" "}
                        <SelectItem value="financial">Financial</SelectItem>{" "}
                        <SelectItem value="security">Security</SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Status</FormLabel>{" "}
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      {" "}
                      <FormControl>
                        {" "}
                        <SelectTrigger data-testid="select-risk-status">
                          {" "}
                          <SelectValue />{" "}
                        </SelectTrigger>{" "}
                      </FormControl>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="open">Open</SelectItem>{" "}
                        <SelectItem value="in_treatment">In Treatment</SelectItem>{" "}
                        <SelectItem value="mitigated">Mitigated</SelectItem>{" "}
                        <SelectItem value="accepted">Accepted</SelectItem>{" "}
                        <SelectItem value="closed">Closed</SelectItem>{" "}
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
                name="likelihood"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Likelihood (1-5)</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input
                        type="number"
                        min={1}
                        max={5}
                        {...field}
                        data-testid="input-risk-likelihood"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="impact"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Impact (1-5)</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input
                        type="number"
                        min={1}
                        max={5}
                        {...field}
                        data-testid="input-risk-impact"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
            </div>{" "}
            <FormField
              control={form.control}
              name="treatmentOption"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>Treatment Option</FormLabel>{" "}
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    {" "}
                    <FormControl>
                      {" "}
                      <SelectTrigger data-testid="select-risk-treatment">
                        {" "}
                        <SelectValue placeholder="Select treatment" />{" "}
                      </SelectTrigger>{" "}
                    </FormControl>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="mitigate">Mitigate</SelectItem>{" "}
                      <SelectItem value="accept">Accept</SelectItem>{" "}
                      <SelectItem value="transfer">Transfer</SelectItem>{" "}
                      <SelectItem value="avoid">Avoid</SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
            <FormField
              control={form.control}
              name="treatmentPlan"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>Treatment Plan</FormLabel>{" "}
                  <FormControl>
                    {" "}
                    <Textarea {...field} data-testid="input-risk-treatment-plan" />{" "}
                  </FormControl>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
            <div className="grid grid-cols-2 gap-4">
              {" "}
              <FormField
                control={form.control}
                name="treatmentOwner"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Treatment Owner</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input {...field} data-testid="input-risk-treatment-owner" />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="treatmentDueDate"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Due Date</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input type="date" {...field} data-testid="input-risk-due-date" />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
            </div>{" "}
            <DialogFooter>
              {" "}
              <Button type="submit" disabled={mutation.isPending} data-testid="button-save-risk">
                {" "}
                {mutation.isPending ? "Saving..." : isEdit ? "Update" : "Create"}
              </Button>{" "}
            </DialogFooter>{" "}
          </form>{" "}
        </Form>{" "}
      </DialogContent>{" "}
    </Dialog>
  );
}

function getRiskLevel(score: number): string {
  if (score >= 20) return "critical";
  if (score >= 12) return "high";
  if (score >= 6) return "medium";
  return "low";
}

function RiskRegisterTab() {
  const [addOpen, setAddOpen] = useState(false);
  const [editRisk, setEditRisk] = useState<Risk | undefined>();
  const [editOpen, setEditOpen] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [gapImportData, setGapImportData] = useState<any>(null);
  const [selectedGapsForImport, setSelectedGapsForImport] = useState<Set<string>>(new Set());
  const [riskSearch, setRiskSearch] = useState("");
  const [riskLevelFilter, setRiskLevelFilter] = useState("all");
  const [riskStatusFilter, setRiskStatusFilter] = useState("all");
  const { toast } = useToast();

  const { data, isLoading, isError } = useQuery<ApiResponse<Risk[]>>({
    queryKey: ["/api/risk-assessment/risks"],
  });

  const risks = data?.data || [];

  const filteredRisks = useMemo(() => {
    return risks.filter((r) => {
      const matchesSearch =
        !riskSearch ||
        r.title.toLowerCase().includes(riskSearch.toLowerCase()) ||
        r.category.toLowerCase().includes(riskSearch.toLowerCase());
      const level = getRiskLevel(r.inherentScore);
      const matchesLevel = riskLevelFilter === "all" || level === riskLevelFilter;
      const matchesStatus = riskStatusFilter === "all" || r.status === riskStatusFilter;
      return matchesSearch && matchesLevel && matchesStatus;
    });
  }, [risks, riskSearch, riskLevelFilter, riskStatusFilter]);

  const loadGapsForImport = useMutation({
    mutationFn: async () => {
      const fwResponse = await apiRequest("GET", "/api/ai/gap-frameworks");
      const fwData = await fwResponse.json();
      const allKeys = fwData.frameworks.map((f: any) => f.key);
      const response = await apiRequest("POST", "/api/ai/analyze-gaps", { frameworks: allKeys });
      return response.json();
    },
    onSuccess: (data) => {
      setGapImportData(data);
      setImportDialogOpen(true);
    },
  });

  const importGapsAsRisks = useMutation({
    mutationFn: async (gaps: any[]) => {
      const results = [];
      for (const gap of gaps) {
        const riskData = {
          title: `[${gap.framework}] ${gap.description}`,
          description: `Gap identified in${gap.framework}${gap.code}:`,
          category: gap.category || "Compliance",
          likelihood: gap.severity === "critical" ? 5 : 4,
          impact: gap.severity === "critical" ? 5 : 4,
          status: "open",
          treatmentOption: "mitigate",
          treatmentPlan: gap.remediation,
        };
        const response = await apiRequest("POST", "/api/risk-assessment/risks", riskData);
        results.push(await response.json());
      }
      return results;
    },
    onSuccess: (results) => {
      setImportDialogOpen(false);
      setSelectedGapsForImport(new Set());
      queryClient.invalidateQueries({ queryKey: ["/api/privacy-risks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/risk-assessment/risks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/risk-assessment/summary"] });
      queryClient.invalidateQueries({ queryKey: ["/api/risk-assessment/matrix"] });
      toast({
        title: "Risks imported",
        description: `${results.length}risks created from gap analysis findings`,
      });
    },
  });

  const importableGaps =
    gapImportData?.gaps?.filter((g: any) => g.severity === "critical" || g.severity === "high") ||
    [];

  if (isLoading) return <LoadingSkeleton />;

  if (isError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {" "}
      <Card>
        {" "}
        <CardHeader className="flex flex-row items-center justify-between gap-2 flex-wrap">
          {" "}
          <CardTitle className="text-lg">Risk Register</CardTitle>{" "}
          <div className="flex items-center gap-2 flex-wrap">
            {" "}
            <Button
              variant="outline"
              onClick={() => loadGapsForImport.mutate()}
              disabled={loadGapsForImport.isPending}
              data-testid="button-import-from-gaps"
            >
              {" "}
              {loadGapsForImport.isPending ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Import from Gap Analysis
                </>
              )}
            </Button>{" "}
            <Button
              variant="outline"
              onClick={() => {
                const headers = [
                  "Title",
                  "Category",
                  "Risk Level",
                  "Inherent Score",
                  "Residual Score",
                  "Treatment",
                  "Status",
                  "Owner",
                  "Due Date",
                ];
                const rows = filteredRisks.map((r) =>
                  [
                    `"${r.title}"`,
                    `"${r.category}"`,
                    `"${getRiskLevel(r.inherentScore)}"`,
                    String(r.inherentScore),
                    r.residualScore != null ? String(r.residualScore) : "",
                    `"${r.treatmentOption || ""}"`,
                    `"${r.status}"`,
                    `"${r.treatmentOwner || ""}"`,
                    r.treatmentDueDate ? new Date(r.treatmentDueDate).toLocaleDateString() : "",
                  ].join(","),
                );
                const csv = [headers.join(","), ...rows].join("\n");
                const blob = new Blob([csv], { type: "text/csv" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `risk_register_${new Date().toISOString().split("T")[0]}.csv`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
              }}
              data-testid="button-export-risks"
            >
              {" "}
              <Download className="h-4 w-4 mr-2" /> Export CSV
            </Button>{" "}
            <Button onClick={() => setAddOpen(true)} data-testid="button-add-risk">
              {" "}
              <Plus className="h-4 w-4 mr-2" /> Add Risk
            </Button>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {/* Search + Filter bar */}
          <div className="flex flex-col sm:flex-row gap-2 mb-4">
            {" "}
            <div className="relative flex-1">
              {" "}
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
              <Input
                placeholder="Search risks..."
                value={riskSearch}
                onChange={(e) => setRiskSearch(e.target.value)}
                className="pl-9"
                data-testid="input-search-risks"
              />{" "}
              {riskSearch && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                  aria-label="Close"
                  onClick={() => setRiskSearch("")}
                >
                  {" "}
                  <X className="h-3 w-3" />{" "}
                </Button>
              )}
            </div>{" "}
            <Select value={riskLevelFilter} onValueChange={setRiskLevelFilter}>
              {" "}
              <SelectTrigger className="w-full sm:w-36" data-testid="select-risk-level-filter">
                {" "}
                <Filter className="h-4 w-4 mr-2" /> <SelectValue placeholder="Risk Level" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Levels</SelectItem>{" "}
                <SelectItem value="critical">Critical (20+)</SelectItem>{" "}
                <SelectItem value="high">High (12–19)</SelectItem>{" "}
                <SelectItem value="medium">Medium (6–11)</SelectItem>{" "}
                <SelectItem value="low">Low (&lt;6)</SelectItem>{" "}
              </SelectContent>{" "}
            </Select>{" "}
            <Select value={riskStatusFilter} onValueChange={setRiskStatusFilter}>
              {" "}
              <SelectTrigger className="w-full sm:w-36" data-testid="select-risk-status-filter">
                {" "}
                <SelectValue placeholder="Status" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Status</SelectItem>{" "}
                <SelectItem value="open">Open</SelectItem>{" "}
                <SelectItem value="in_treatment">In Treatment</SelectItem>{" "}
                <SelectItem value="mitigated">Mitigated</SelectItem>{" "}
                <SelectItem value="accepted">Accepted</SelectItem>{" "}
                <SelectItem value="closed">Closed</SelectItem>{" "}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
          {risks.length === 0 ? (
            <p
              className="text-sm text-muted-foreground py-8 text-center"
              data-testid="text-no-risks"
            >
              No risks found
            </p>
          ) : filteredRisks.length === 0 ? (
            <p
              className="text-sm text-muted-foreground py-8 text-center"
              data-testid="text-no-risks-filtered"
            >
              {" "}
              No risks match the current filters.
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
                    <TableHead>Title</TableHead> <TableHead>Category</TableHead>{" "}
                    <TableHead>Level</TableHead> <TableHead>Inherent Score</TableHead>{" "}
                    <TableHead>Treatment</TableHead> <TableHead>Status</TableHead>{" "}
                    <TableHead>Actions</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {filteredRisks.map((risk) => (
                    <TableRow key={risk.id} data-testid={`row-risk-${risk.id}`}>
                      {" "}
                      <TableCell
                        className="font-medium max-w-[200px] truncate"
                        data-testid={`text-risk-title-${risk.id}`}
                      >
                        {" "}
                        {risk.title}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-risk-category-${risk.id}`}>
                        {" "}
                        <Badge variant="outline">{risk.category}</Badge>{" "}
                      </TableCell>{" "}
                      <TableCell data-testid={`badge-risk-level-${risk.id}`}>
                        {" "}
                        <Badge
                          variant={scoreBadgeVariant(risk.inherentScore)}
                          className="capitalize"
                        >
                          {" "}
                          {getRiskLevel(risk.inherentScore)}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell data-testid={`badge-risk-score-${risk.id}`}>
                        {" "}
                        <span className="text-sm text-muted-foreground">
                          {risk.inherentScore}
                        </span>{" "}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-risk-treatment-${risk.id}`}>
                        {" "}
                        {risk.treatmentOption ? (
                          <Badge variant="secondary">{risk.treatmentOption}</Badge>
                        ) : (
                          <span className="text-muted-foreground">--</span>
                        )}
                      </TableCell>{" "}
                      <TableCell data-testid={`badge-risk-status-${risk.id}`}>
                        {" "}
                        <Badge
                          variant={
                            risk.status === "open"
                              ? "destructive"
                              : risk.status === "closed"
                                ? "outline"
                                : "secondary"
                          }
                        >
                          {" "}
                          {risk.status}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => {
                            setEditRisk(risk);
                            setEditOpen(true);
                          }}
                          data-testid={`button-edit-risk-${risk.id}`}
                        >
                          {" "}
                          <Pencil className="h-4 w-4" />{" "}
                        </Button>{" "}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                </TableBody>{" "}
              </Table>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <RiskDialog open={addOpen} onOpenChange={setAddOpen} />{" "}
      <RiskDialog risk={editRisk} open={editOpen} onOpenChange={setEditOpen} />{" "}
      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        {" "}
        <DialogContent className="max-w-2xl max-h-[70vh] overflow-y-auto">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Import Risks from Gap Analysis</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Select critical and high-severity gaps to import as risk entries.{" "}
              {importableGaps.length} gaps available.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-2 my-4">
            {" "}
            {importableGaps.map((gap: any) => (
              <label
                key={gap.id}
                className="flex items-start gap-3 p-3 rounded-md border cursor-pointer"
                data-testid={`import-gap-${gap.id}`}
              >
                {" "}
                <Checkbox
                  checked={selectedGapsForImport.has(gap.id)}
                  onCheckedChange={(checked) => {
                    const next = new Set(selectedGapsForImport);
                    if (checked) next.add(gap.id);
                    else next.delete(gap.id);
                    setSelectedGapsForImport(next);
                  }}
                />{" "}
                <div className="flex-1">
                  {" "}
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    {" "}
                    <span className="text-sm font-medium">{gap.description}</span>{" "}
                    <Badge
                      variant={gap.severity === "critical" ? "destructive" : "default"}
                      className="text-xs"
                    >
                      {gap.severity}
                    </Badge>{" "}
                  </div>{" "}
                  <p className="text-xs text-muted-foreground">
                    {gap.framework} {gap.code} &bull; {gap.remediation}
                  </p>{" "}
                </div>{" "}
              </label>
            ))}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setImportDialogOpen(false)}
              data-testid="button-cancel-import"
            >
              Cancel
            </Button>{" "}
            <Button
              onClick={() => {
                const selected = importableGaps.filter((g: any) => selectedGapsForImport.has(g.id));
                importGapsAsRisks.mutate(selected);
              }}
              disabled={selectedGapsForImport.size === 0 || importGapsAsRisks.isPending}
              data-testid="button-confirm-import"
            >
              {" "}
              {importGapsAsRisks.isPending
                ? "Importing..."
                : `Import ${selectedGapsForImport.size} as Risks`}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}

const likelihoodLabels = ["Rare", "Unlikely", "Possible", "Likely", "Almost Certain"];
const impactLabels = ["Negligible", "Minor", "Moderate", "Major", "Catastrophic"];

function RiskMatrixTab() {
  const { data, isLoading, isError } = useQuery<ApiResponse<MatrixCell[]>>({
    queryKey: ["/api/risk-assessment/matrix"],
  });

  const matrixCells = data?.data || [];

  if (isLoading) return <LoadingSkeleton />;

  if (isError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  const getCell = (likelihood: number, impact: number) => {
    return matrixCells.find((c) => c.likelihood === likelihood && c.impact === impact);
  };

  return (
    <Card>
      {" "}
      <CardHeader>
        {" "}
        <CardTitle className="text-lg">Risk Matrix (5x5)</CardTitle>{" "}
        <CardDescription>Likelihood vs Impact heat map showing risk</CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        <div className="overflow-x-auto">
          {" "}
          <div className="min-w-[500px]">
            {" "}
            <div className="flex items-end mb-2 ml-[140px] gap-1">
              {" "}
              {impactLabels.map((label, i) => (
                <div
                  key={i}
                  className="flex-1 text-center text-xs text-muted-foreground font-medium"
                  data-testid={`text-impact-label-${i + 1}`}
                >
                  {" "}
                  {label}
                </div>
              ))}
            </div>{" "}
            <div className="flex gap-1">
              {" "}
              <div className="flex flex-col gap-1 w-[140px] justify-center">
                {" "}
                {[...likelihoodLabels].reverse().map((label, i) => (
                  <div
                    key={i}
                    className="h-16 flex items-center justify-end pr-2 text-xs text-muted-foreground font-medium"
                    data-testid={`text-likelihood-label-${5 - i}`}
                  >
                    {" "}
                    {label}
                  </div>
                ))}
              </div>{" "}
              <div className="flex-1 grid grid-cols-5 gap-1" data-testid="grid-risk-matrix">
                {" "}
                {[5, 4, 3, 2, 1].map((likelihood) =>
                  [1, 2, 3, 4, 5].map((impact) => {
                    const score = likelihood * impact;
                    const cell = getCell(likelihood, impact);
                    const count = cell?.count || 0;
                    return (
                      <div
                        key={`${likelihood}-${impact}`}
                        className={`h-16 rounded-md flex flex-col items-center justify-center ${matrixCellColor(score)}`}
                        data-testid={`cell-matrix-${likelihood}-${impact}`}
                      >
                        {" "}
                        <span className="text-sm font-bold">{score}</span>{" "}
                        {count > 0 && (
                          <span
                            className="text-xs font-medium"
                            data-testid={`text-matrix-count-${likelihood}-${impact}`}
                          >
                            {" "}
                            {count} risk{count !== 1 ? "s" : ""}
                          </span>
                        )}
                      </div>
                    );
                  }),
                )}
              </div>{" "}
            </div>{" "}
            <div className="text-center mt-2 text-xs text-muted-foreground font-medium">
              {" "}
              Impact
            </div>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex items-center gap-4 mt-4 flex-wrap" data-testid="legend-risk-matrix">
          {" "}
          <div className="flex items-center gap-1">
            {" "}
            <div className="w-4 h-4 rounded-sm bg-green-400/80 dark:bg-green-500/80" />{" "}
            <span className="text-xs text-muted-foreground">Low (1-4)</span>{" "}
          </div>{" "}
          <div className="flex items-center gap-1">
            {" "}
            <div className="w-4 h-4 rounded-sm bg-yellow-400/80 dark:bg-yellow-500/80" />{" "}
            <span className="text-xs text-muted-foreground">Medium (5-9)</span>{" "}
          </div>{" "}
          <div className="flex items-center gap-1">
            {" "}
            <div className="w-4 h-4 rounded-sm bg-orange-400/80 dark:bg-orange-500/80" />{" "}
            <span className="text-xs text-muted-foreground">High (10-15)</span>{" "}
          </div>{" "}
          <div className="flex items-center gap-1">
            {" "}
            <div className="w-4 h-4 rounded-sm bg-red-500/80 dark:bg-red-600/80" />{" "}
            <span className="text-xs text-muted-foreground">Critical (16-25)</span>{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function treatmentBadgeVariant(
  option: string,
): "destructive" | "default" | "secondary" | "outline" {
  switch (option) {
    case "mitigate":
      return "default";
    case "accept":
      return "secondary";
    case "transfer":
      return "outline";
    case "avoid":
      return "destructive";
    default:
      return "outline";
  }
}

function TreatmentPlansTab() {
  const { data, isLoading, isError } = useQuery<ApiResponse<Risk[]>>({
    queryKey: ["/api/risk-assessment/risks"],
  });

  const risks = data?.data || [];
  const treatedRisks = risks.filter((r) => r.treatmentOption != null && r.treatmentOption !== "");

  if (isLoading) return <LoadingSkeleton />;

  if (isError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {" "}
      {treatedRisks.length === 0 ? (
        <Card>
          {" "}
          <CardContent className="p-8">
            {" "}
            <p
              className="text-sm text-muted-foreground text-center"
              data-testid="text-no-treatment-plans"
            >
              No treatment plans found
            </p>{" "}
          </CardContent>{" "}
        </Card>
      ) : (
        treatedRisks.map((risk) => (
          <Card key={risk.id} data-testid={`card-treatment-${risk.id}`}>
            {" "}
            <CardHeader className="flex flex-row items-start justify-between gap-2 flex-wrap">
              {" "}
              <div>
                {" "}
                <CardTitle className="text-base" data-testid={`text-treatment-title-${risk.id}`}>
                  {" "}
                  {risk.title}
                </CardTitle>{" "}
                <CardDescription data-testid={`text-treatment-plan-${risk.id}`}>
                  {" "}
                  {risk.treatmentPlan || "No plan description provided"}
                </CardDescription>{" "}
              </div>{" "}
              <Badge
                variant={treatmentBadgeVariant(risk.treatmentOption || "")}
                data-testid={`badge-treatment-option-${risk.id}`}
              >
                {" "}
                {risk.treatmentOption}
              </Badge>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                {" "}
                <div>
                  {" "}
                  <p className="text-muted-foreground text-xs">Owner</p>{" "}
                  <p className="font-medium" data-testid={`text-treatment-owner-${risk.id}`}>
                    {" "}
                    {risk.treatmentOwner || "--"}
                  </p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-muted-foreground text-xs">Due Date</p>{" "}
                  <p className="font-medium" data-testid={`text-treatment-due-${risk.id}`}>
                    {" "}
                    {risk.treatmentDueDate || "--"}
                  </p>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-muted-foreground text-xs">Status</p>{" "}
                  <Badge variant="secondary" data-testid={`badge-treatment-status-${risk.id}`}>
                    {" "}
                    {risk.treatmentStatus || "not_started"}
                  </Badge>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <p className="text-muted-foreground text-xs">Inherent Score</p>{" "}
                  <Badge
                    variant={scoreBadgeVariant(risk.inherentScore)}
                    data-testid={`badge-treatment-score-${risk.id}`}
                  >
                    {" "}
                    {risk.inherentScore}
                  </Badge>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>
        ))
      )}
    </div>
  );
}

function RiskAcceptancesTab() {
  const { data, isLoading, isError } = useQuery<ApiResponse<Risk[]>>({
    queryKey: ["/api/risk-assessment/risks"],
  });

  const risks = data?.data || [];
  const acceptedRisks = risks.filter((r) => r.riskAccepted === true);

  if (isLoading) return <LoadingSkeleton />;

  if (isError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  return (
    <Card>
      {" "}
      <CardHeader>
        {" "}
        <CardTitle className="text-lg">Risk Acceptances</CardTitle>{" "}
        <CardDescription>Risks formally accepted with documented criteria</CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        {acceptedRisks.length === 0 ? (
          <p
            className="text-sm text-muted-foreground py-8 text-center"
            data-testid="text-no-acceptances"
          >
            {" "}
            No accepted risks found.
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
                  <TableHead>Title</TableHead> <TableHead>Inherent Score</TableHead>{" "}
                  <TableHead>Residual Score</TableHead> <TableHead>Accepted By</TableHead>{" "}
                  <TableHead>Accepted Date</TableHead> <TableHead>Acceptance Criteria</TableHead>{" "}
                  <TableHead>Review Frequency</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {acceptedRisks.map((risk) => (
                  <TableRow key={risk.id} data-testid={`row-acceptance-${risk.id}`}>
                    {" "}
                    <TableCell
                      className="font-medium"
                      data-testid={`text-acceptance-title-${risk.id}`}
                    >
                      {" "}
                      {risk.title}
                    </TableCell>{" "}
                    <TableCell data-testid={`badge-acceptance-inherent-${risk.id}`}>
                      {" "}
                      <Badge variant={scoreBadgeVariant(risk.inherentScore)}>
                        {" "}
                        {risk.inherentScore}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell data-testid={`badge-acceptance-residual-${risk.id}`}>
                      {" "}
                      <Badge variant={scoreBadgeVariant(risk.residualScore || 0)}>
                        {" "}
                        {risk.residualScore ?? "--"}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-acceptance-by-${risk.id}`}>
                      {" "}
                      {risk.acceptedBy || "--"}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-acceptance-date-${risk.id}`}>
                      {" "}
                      {risk.acceptedDate || "--"}
                    </TableCell>{" "}
                    <TableCell
                      data-testid={`text-acceptance-criteria-${risk.id}`}
                      className="max-w-[200px] truncate"
                    >
                      {" "}
                      {risk.acceptanceCriteria || "--"}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-acceptance-frequency-${risk.id}`}>
                      {" "}
                      {risk.reviewFrequency || "--"}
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

export function RiskAssessmentTab() {
  const {
    data: summaryData,
    isLoading: summaryLoading,
    isError: summaryError,
  } = useQuery<ApiResponse<RiskSummary>>({
    queryKey: ["/api/risk-assessment/summary"],
  });

  const summary = summaryData?.data;

  return (
    <div className="space-y-6">
      {" "}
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
          <SummaryCard title="Total Risks" value={summary?.total ?? 0} icon={Target} />{" "}
          <SummaryCard title="Open / Unresolved" value={summary?.open ?? 0} icon={AlertTriangle} />{" "}
          <SummaryCard
            title="Average Risk Score"
            value={summary?.avgInherentScore ?? 0}
            icon={TrendingDown}
          />{" "}
          <SummaryCard
            title="Risks Accepted"
            value={summary?.accepted ?? 0}
            icon={CheckCircle2}
          />{" "}
        </div>
      )}
      <Tabs defaultValue="register" data-testid="tabs-risk-assessment">
        {" "}
        <TabsList data-testid="tablist-risk-assessment">
          {" "}
          <TabsTrigger value="register" data-testid="tab-risk-register">
            {" "}
            <Shield className="h-4 w-4 mr-1" /> Risk Register
          </TabsTrigger>{" "}
          <TabsTrigger value="matrix" data-testid="tab-risk-matrix">
            {" "}
            <Scale className="h-4 w-4 mr-1" /> Risk Matrix
          </TabsTrigger>{" "}
          <TabsTrigger value="treatment" data-testid="tab-treatment-plans">
            {" "}
            <TrendingDown className="h-4 w-4 mr-1" /> Treatment Plans
          </TabsTrigger>{" "}
          <TabsTrigger value="acceptances" data-testid="tab-risk-acceptances">
            {" "}
            <CheckCircle2 className="h-4 w-4 mr-1" /> Risk Acceptances
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="register" className="mt-4">
          {" "}
          <RiskRegisterTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="matrix" className="mt-4">
          {" "}
          <RiskMatrixTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="treatment" className="mt-4">
          {" "}
          <TreatmentPlansTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="acceptances" className="mt-4">
          {" "}
          <RiskAcceptancesTab />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}

export default function RiskAssessment() {
  const {
    data: summaryData,
    isLoading: summaryLoading,
    isError: summaryError,
  } = useQuery<ApiResponse<RiskSummary>>({
    queryKey: ["/api/risk-assessment/summary"],
  });

  const summary = summaryData?.data;
  const certConfig = getCertificationConfig("risk-assessment");

  return (
    <div className="space-y-6" data-testid="page-risk-assessment">
      {" "}
      <div>
        {" "}
        <h1 className="text-2xl font-bold" data-testid="text-page-title">
          Risk Assessment
        </h1>{" "}
        <p className="text-sm text-muted-foreground" data-testid="text-page-subtitle">
          {" "}
          ISO 27001 Clause 6.1.2 | Risk Treatment Framework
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
                ? (summary?.total ?? 0) > 0
                : i === 1
                  ? (summary?.total ?? 0) > 0
                  : i === 2
                    ? (summary?.total ?? 0) > 0
                    : i === 3
                      ? (summary?.avgInherentScore ?? 0) > 0
                      : (summary?.total ?? 0) > 0,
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
          <SummaryCard title="Total Risks" value={summary?.total ?? 0} icon={Target} />{" "}
          <SummaryCard title="Open / Unresolved" value={summary?.open ?? 0} icon={AlertTriangle} />{" "}
          <SummaryCard
            title="Average Risk Score"
            value={summary?.avgInherentScore ?? 0}
            icon={TrendingDown}
          />{" "}
          <SummaryCard
            title="Risks Accepted"
            value={summary?.accepted ?? 0}
            icon={CheckCircle2}
          />{" "}
        </div>
      )}
      <Tabs defaultValue="register" data-testid="tabs-risk-assessment">
        {" "}
        <TabsList data-testid="tablist-risk-assessment">
          {" "}
          <TabsTrigger value="register" data-testid="tab-risk-register">
            {" "}
            <Shield className="h-4 w-4 mr-1" /> Risk Register
          </TabsTrigger>{" "}
          <TabsTrigger value="matrix" data-testid="tab-risk-matrix">
            {" "}
            <Scale className="h-4 w-4 mr-1" /> Risk Matrix
          </TabsTrigger>{" "}
          <TabsTrigger value="treatment" data-testid="tab-treatment-plans">
            {" "}
            <TrendingDown className="h-4 w-4 mr-1" /> Treatment Plans
          </TabsTrigger>{" "}
          <TabsTrigger value="acceptances" data-testid="tab-risk-acceptances">
            {" "}
            <CheckCircle2 className="h-4 w-4 mr-1" /> Risk Acceptances
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="register" className="mt-4">
          {" "}
          <RiskRegisterTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="matrix" className="mt-4">
          {" "}
          <RiskMatrixTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="treatment" className="mt-4">
          {" "}
          <TreatmentPlansTab />{" "}
        </TabsContent>{" "}
        <TabsContent value="acceptances" className="mt-4">
          {" "}
          <RiskAcceptancesTab />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <CrossFeatureLinks
        links={[
          FEATURE_LINKS.controlsLibrary,
          FEATURE_LINKS.incidentResponse,
          FEATURE_LINKS.gapAssessment,
          FEATURE_LINKS.aiCopilot,
          FEATURE_LINKS.maturityAssessment,
        ]}
      />{" "}
    </div>
  );
}
