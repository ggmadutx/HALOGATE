import { useState, useMemo, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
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
} from "@/components/ui/form";
import {
  Plus,
  Search,
  Shield,
  AlertTriangle,
  Eye,
  Trash2,
  Edit,
  MoreHorizontal,
  Building2,
  Key,
  FileCheck,
  Globe,
  BarChart3,
  ClipboardList,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";
import type {
  CustodyArrangement,
  InsertCustodyArrangement,
  OutsourcingRegister,
  InsertOutsourcingRegister,
  ConcentrationRiskAssessment,
} from "@shared/schema";
import { insertCustodyArrangementSchema, insertOutsourcingRegisterSchema } from "@shared/schema";
import { z } from "zod";
import { format } from "date-fns";

const CRITICALITY_OPTIONS = [
  { value: "critical", label: "Critical" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

const CUSTODY_MODELS = [
  { value: "self_custody", label: "Self-Custody" },
  { value: "third_party", label: "Third-Party" },
  { value: "hybrid", label: "Hybrid" },
  { value: "multi_sig", label: "Multi-Sig" },
  { value: "mpc", label: "MPC" },
];

const KEY_MANAGEMENT_OPTIONS = [
  { value: "hsm", label: "HSM" },
  { value: "cloud_kms", label: "Cloud KMS" },
  { value: "self_managed", label: "Self-Managed" },
  { value: "mpc", label: "MPC" },
  { value: "multisig", label: "Multi-Sig" },
];

const REGULATORY_FRAMEWORKS = [
  { value: "MiCA", label: "MiCA" },
  { value: "GDPR", label: "GDPR" },
  { value: "HIPAA", label: "HIPAA" },
  { value: "SOC2", label: "SOC 2" },
  { value: "DORA", label: "DORA" },
  { value: "PCI_DSS", label: "PCI DSS" },
  { value: "ISO27001", label: "ISO 27001" },
];

const EXIT_STRATEGY_OPTIONS = [
  { value: "documented", label: "Documented" },
  { value: "tested", label: "Tested" },
  { value: "draft", label: "Draft" },
  { value: "not_started", label: "Not Started" },
];

const FUNCTION_CATEGORIES = [
  { value: "it_infrastructure", label: "IT Infrastructure" },
  { value: "data_processing", label: "Data Processing" },
  { value: "compliance", label: "Compliance" },
  { value: "security", label: "Security" },
  { value: "customer_service", label: "Customer Service" },
  { value: "financial_operations", label: "Financial Operations" },
  { value: "legal", label: "Legal" },
  { value: "audit", label: "Audit" },
];

const ASSET_TYPES = [
  { value: "digital_assets", label: "Digital Assets" },
  { value: "customer_data", label: "Customer Data" },
  { value: "financial_records", label: "Financial Records" },
  { value: "cryptographic_keys", label: "Cryptographic Keys" },
  { value: "intellectual_property", label: "Intellectual Property" },
  { value: "pii", label: "PII" },
  { value: "phi", label: "PHI" },
];

function CriticalityBadge({ level }: { level: string | null | undefined }) {
  const l = level || "medium";
  const variantMap: Record<string, "destructive" | "warning" | "default" | "secondary"> = {
    critical: "destructive",
    high: "warning",
    medium: "default",
    low: "secondary",
  };
  return (
    <Badge variant={variantMap[l] || "default"} data-testid={`badge-criticality-${l}`}>
      {" "}
      {l.charAt(0).toUpperCase() + l.slice(1)}
    </Badge>
  );
}

function ExitStrategyBadge({ status }: { status: string | null | undefined }) {
  const s = status || "not_started";
  const variantMap: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    tested: "default",
    documented: "secondary",
    draft: "outline",
    not_started: "destructive",
  };
  return (
    <Badge variant={variantMap[s] || "outline"} data-testid={`badge-exit-${s}`}>
      {" "}
      {s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
    </Badge>
  );
}

const custodyFormSchema = insertCustodyArrangementSchema.extend({
  assetName: z.string().min(1, "Asset name is required"),
});

type CustodyFormValues = z.infer<typeof custodyFormSchema>;

const outsourcingFormSchema = insertOutsourcingRegisterSchema.extend({
  functionName: z.string().min(1, "Function name is required"),
});

type OutsourcingFormValues = z.infer<typeof outsourcingFormSchema>;

export default function CustodyOutsourcing() {
  const { toast } = useToast();
  const seeded = useRef(false);

  const [custodySearch, setCustodySearch] = useState("");
  const [custodyCriticalityFilter, setCustodyCriticalityFilter] = useState("all");
  const [custodyFrameworkFilter, setCustodyFrameworkFilter] = useState("all");
  const [custodyModelFilter, setCustodyModelFilter] = useState("all");
  const [isCustodyDialogOpen, setIsCustodyDialogOpen] = useState(false);
  const [editingCustody, setEditingCustody] = useState<CustodyArrangement | null>(null);
  const [selectedCustody, setSelectedCustody] = useState<CustodyArrangement | null>(null);
  const [custodyToDelete, setCustodyToDelete] = useState<CustodyArrangement | null>(null);

  const [outsourcingSearch, setOutsourcingSearch] = useState("");
  const [outsourcingCriticalityFilter, setOutsourcingCriticalityFilter] = useState("all");
  const [outsourcingFrameworkFilter, setOutsourcingFrameworkFilter] = useState("all");
  const [isOutsourcingDialogOpen, setIsOutsourcingDialogOpen] = useState(false);
  const [editingOutsourcing, setEditingOutsourcing] = useState<OutsourcingRegister | null>(null);
  const [outsourcingToDelete, setOutsourcingToDelete] = useState<OutsourcingRegister | null>(null);

  const [isAssessmentDialogOpen, setIsAssessmentDialogOpen] = useState(false);
  const [assessmentToDelete, setAssessmentToDelete] = useState<ConcentrationRiskAssessment | null>(
    null,
  );

  const {
    data: custodyArrangements,
    isLoading: custodyLoading,
    isError: isErrorCustody,
  } = useQuery<CustodyArrangement[]>({
    queryKey: ["/api/custody-arrangements"],
  });

  const {
    data: outsourcingEntries,
    isLoading: outsourcingLoading,
    isError: isErrorOutsourcing,
  } = useQuery<OutsourcingRegister[]>({
    queryKey: ["/api/outsourcing-register"],
  });

  const {
    data: riskAssessments,
    isLoading: assessmentsLoading,
    isError: isErrorAssessments,
  } = useQuery<ConcentrationRiskAssessment[]>({
    queryKey: ["/api/concentration-risk-assessments"],
  });

  const seedMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/custody-doctrine/seed");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custody-arrangements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/outsourcing-register"] });
      queryClient.invalidateQueries({ queryKey: ["/api/concentration-risk-assessments"] });
      toast({ title: "Data Seeded", description: "Sample custody doctrine data has been loaded." });
    },
  });

  useEffect(() => {
    if (
      !custodyLoading &&
      custodyArrangements &&
      custodyArrangements.length === 0 &&
      !seeded.current
    ) {
      seeded.current = true;
      seedMutation.mutate();
    }
  }, [custodyLoading, custodyArrangements]);

  const custodyForm = useForm<CustodyFormValues>({
    resolver: zodResolver(custodyFormSchema),
    defaultValues: {
      assetName: "",
      assetType: "",
      vendorName: "",
      custodyModel: "",
      criticality: "medium",
      keyManagementModel: "",
      exitStrategyStatus: "not_started",
      regulatoryFramework: "",
      concentrationRiskScore: 0,
      dataClassification: "",
      status: "active",
    },
  });

  const outsourcingForm = useForm<OutsourcingFormValues>({
    resolver: zodResolver(outsourcingFormSchema),
    defaultValues: {
      functionName: "",
      functionDescription: "",
      vendorName: "",
      functionCategory: "",
      criticality: "medium",
      isCriticalOrImportant: false,
      exitPlanStatus: "not_started",
      regulatoryFramework: "",
      concentrationRiskScore: 0,
      status: "active",
    },
  });

  const createCustodyMutation = useMutation({
    mutationFn: async (data: CustodyFormValues) => {
      return apiRequest("POST", "/api/custody-arrangements", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custody-arrangements"] });
      setIsCustodyDialogOpen(false);
      custodyForm.reset();
      toast({ title: "Arrangement Created", description: "Custody arrangement has been added." });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create custody arrangement.",
        variant: "destructive",
      });
    },
  });

  const updateCustodyMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<CustodyFormValues> }) => {
      return apiRequest("PATCH", `/api/custody-arrangements/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custody-arrangements"] });
      setIsCustodyDialogOpen(false);
      setEditingCustody(null);
      custodyForm.reset();
      toast({ title: "Arrangement Updated", description: "Custody arrangement updated." });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update custody arrangement.",
        variant: "destructive",
      });
    },
  });

  const deleteCustodyMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/custody-arrangements/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custody-arrangements"] });
      toast({ title: "Arrangement Deleted", description: "Custody arrangement removed." });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete custody arrangement.",
        variant: "destructive",
      });
    },
  });

  const createOutsourcingMutation = useMutation({
    mutationFn: async (data: OutsourcingFormValues) => {
      return apiRequest("POST", "/api/outsourcing-register", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/outsourcing-register"] });
      setIsOutsourcingDialogOpen(false);
      outsourcingForm.reset();
      toast({ title: "Entry Created", description: "Outsourcing entry has been added." });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create outsourcing entry.",
        variant: "destructive",
      });
    },
  });

  const updateOutsourcingMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<OutsourcingFormValues> }) => {
      return apiRequest("PATCH", `/api/outsourcing-register/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/outsourcing-register"] });
      setIsOutsourcingDialogOpen(false);
      setEditingOutsourcing(null);
      outsourcingForm.reset();
      toast({ title: "Entry Updated", description: "Outsourcing entry updated." });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update outsourcing entry.",
        variant: "destructive",
      });
    },
  });

  const deleteOutsourcingMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/outsourcing-register/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/outsourcing-register"] });
      toast({ title: "Entry Deleted", description: "Outsourcing entry removed." });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete outsourcing entry.",
        variant: "destructive",
      });
    },
  });

  const createAssessmentMutation = useMutation({
    mutationFn: async (data: {
      assessmentName: string;
      assessmentScope: string;
      overallRiskScore: number;
      overallRiskLevel: string;
    }) => {
      return apiRequest("POST", "/api/concentration-risk-assessments", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/concentration-risk-assessments"] });
      setIsAssessmentDialogOpen(false);
      toast({ title: "Assessment Created", description: "Concentration risk assessment created." });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create assessment.",
        variant: "destructive",
      });
    },
  });

  const deleteAssessmentMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/concentration-risk-assessments/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/concentration-risk-assessments"] });
      toast({ title: "Assessment Deleted", description: "Concentration risk assessment removed." });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete assessment.",
        variant: "destructive",
      });
    },
  });

  const filteredCustody = useMemo(() => {
    if (!custodyArrangements) return [];
    return custodyArrangements.filter((item) => {
      const matchesSearch =
        custodySearch === "" ||
        item.assetName.toLowerCase().includes(custodySearch.toLowerCase()) ||
        (item.vendorName || "").toLowerCase().includes(custodySearch.toLowerCase());
      const matchesCriticality =
        custodyCriticalityFilter === "all" || item.criticality === custodyCriticalityFilter;
      const matchesFramework =
        custodyFrameworkFilter === "all" || item.regulatoryFramework === custodyFrameworkFilter;
      const matchesModel = custodyModelFilter === "all" || item.custodyModel === custodyModelFilter;
      return matchesSearch && matchesCriticality && matchesFramework && matchesModel;
    });
  }, [
    custodyArrangements,
    custodySearch,
    custodyCriticalityFilter,
    custodyFrameworkFilter,
    custodyModelFilter,
  ]);

  const filteredOutsourcing = useMemo(() => {
    if (!outsourcingEntries) return [];
    return outsourcingEntries.filter((item) => {
      const matchesSearch =
        outsourcingSearch === "" ||
        item.functionName.toLowerCase().includes(outsourcingSearch.toLowerCase()) ||
        (item.vendorName || "").toLowerCase().includes(outsourcingSearch.toLowerCase());
      const matchesCriticality =
        outsourcingCriticalityFilter === "all" || item.criticality === outsourcingCriticalityFilter;
      const matchesFramework =
        outsourcingFrameworkFilter === "all" ||
        item.regulatoryFramework === outsourcingFrameworkFilter;
      return matchesSearch && matchesCriticality && matchesFramework;
    });
  }, [
    outsourcingEntries,
    outsourcingSearch,
    outsourcingCriticalityFilter,
    outsourcingFrameworkFilter,
  ]);

  const custodyStats = useMemo(() => {
    if (!custodyArrangements) return { critical: 0, high: 0, medium: 0, low: 0 };
    return {
      critical: custodyArrangements.filter((a) => a.criticality === "critical").length,
      high: custodyArrangements.filter((a) => a.criticality === "high").length,
      medium: custodyArrangements.filter((a) => a.criticality === "medium").length,
      low: custodyArrangements.filter((a) => a.criticality === "low").length,
    };
  }, [custodyArrangements]);

  const outsourcingStats = useMemo(() => {
    if (!outsourcingEntries) return { critical: 0, high: 0, medium: 0, low: 0 };
    return {
      critical: outsourcingEntries.filter((a) => a.criticality === "critical").length,
      high: outsourcingEntries.filter((a) => a.criticality === "high").length,
      medium: outsourcingEntries.filter((a) => a.criticality === "medium").length,
      low: outsourcingEntries.filter((a) => a.criticality === "low").length,
    };
  }, [outsourcingEntries]);

  const handleCustodySubmit = (data: CustodyFormValues) => {
    if (editingCustody) {
      updateCustodyMutation.mutate({ id: editingCustody.id, data });
    } else {
      createCustodyMutation.mutate(data);
    }
  };

  const handleOutsourcingSubmit = (data: OutsourcingFormValues) => {
    if (editingOutsourcing) {
      updateOutsourcingMutation.mutate({ id: editingOutsourcing.id, data });
    } else {
      createOutsourcingMutation.mutate(data);
    }
  };

  const handleEditCustody = (item: CustodyArrangement) => {
    setEditingCustody(item);
    custodyForm.reset({
      assetName: item.assetName,
      assetType: item.assetType || "",
      vendorName: item.vendorName || "",
      custodyModel: item.custodyModel || "",
      criticality: item.criticality || "medium",
      keyManagementModel: item.keyManagementModel || "",
      exitStrategyStatus: item.exitStrategyStatus || "not_started",
      regulatoryFramework: item.regulatoryFramework || "",
      concentrationRiskScore: item.concentrationRiskScore || 0,
      description: item.description || "",
      dataClassification: item.dataClassification || "",
      status: item.status || "active",
    });
    setIsCustodyDialogOpen(true);
  };

  const handleEditOutsourcing = (item: OutsourcingRegister) => {
    setEditingOutsourcing(item);
    outsourcingForm.reset({
      functionName: item.functionName,
      functionDescription: item.functionDescription || "",
      vendorName: item.vendorName || "",
      functionCategory: item.functionCategory || "",
      criticality: item.criticality || "medium",
      isCriticalOrImportant: item.isCriticalOrImportant || false,
      exitPlanStatus: item.exitPlanStatus || "not_started",
      regulatoryFramework: item.regulatoryFramework || "",
      concentrationRiskScore: item.concentrationRiskScore || 0,
      status: item.status || "active",
    });
    setIsOutsourcingDialogOpen(true);
  };

  const [assessmentName, setAssessmentName] = useState("");
  const [assessmentScope, setAssessmentScope] = useState("");

  if (custodyLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <PageBreadcrumb className="mb-4" /> <Skeleton className="h-8 w-64" />{" "}
        <div className="grid gap-4 md:grid-cols-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      <PageBreadcrumb className="mb-4" />{" "}
      <div>
        {" "}
        <h1 className="text-2xl font-semibold" data-testid="text-page-title">
          Custody & Outsourcing Doctrine
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="text-page-description">
          Framework-agnostic custody arrangements, outsourcing oversight
        </p>{" "}
      </div>{" "}
      <Tabs defaultValue="custody" className="space-y-4">
        {" "}
        <TabsList data-testid="tabs-list">
          {" "}
          <TabsTrigger value="custody" data-testid="tab-custody">
            {" "}
            <Shield className="mr-2 h-4 w-4" /> Custody Registry
          </TabsTrigger>{" "}
          <TabsTrigger value="outsourcing" data-testid="tab-outsourcing">
            {" "}
            <ClipboardList className="mr-2 h-4 w-4" /> Outsourcing Register
          </TabsTrigger>{" "}
          <TabsTrigger value="concentration" data-testid="tab-concentration">
            {" "}
            <BarChart3 className="mr-2 h-4 w-4" /> Concentration Risk
          </TabsTrigger>{" "}
        </TabsList>{" "}
        {/* Tab 1: Custody Registry */}
        <TabsContent value="custody" className="space-y-4">
          {" "}
          <div className="grid gap-4 md:grid-cols-4">
            {" "}
            <Card>
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Critical</CardTitle>{" "}
                <AlertTriangle className="h-4 w-4 text-red-500" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="stat-custody-critical">
                  {custodyStats.critical}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">High</CardTitle>{" "}
                <AlertTriangle className="h-4 w-4 text-orange-500" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="stat-custody-high">
                  {custodyStats.high}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Medium</CardTitle>{" "}
                <Shield className="h-4 w-4 text-yellow-500" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="stat-custody-medium">
                  {custodyStats.medium}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Low</CardTitle>{" "}
                <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="stat-custody-low">
                  {custodyStats.low}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            {" "}
            <div className="flex flex-wrap items-center gap-2">
              {" "}
              <div className="relative">
                {" "}
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />{" "}
                <Input
                  placeholder="Search arrangements..."
                  value={custodySearch}
                  onChange={(e) => setCustodySearch(e.target.value)}
                  className="pl-8 w-64"
                  data-testid="input-custody-search"
                />{" "}
              </div>{" "}
              <Select value={custodyCriticalityFilter} onValueChange={setCustodyCriticalityFilter}>
                {" "}
                <SelectTrigger className="w-40" data-testid="select-custody-criticality">
                  {" "}
                  <SelectValue placeholder="Criticality" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Criticality</SelectItem>{" "}
                  {CRITICALITY_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
              <Select value={custodyFrameworkFilter} onValueChange={setCustodyFrameworkFilter}>
                {" "}
                <SelectTrigger className="w-40" data-testid="select-custody-framework">
                  {" "}
                  <SelectValue placeholder="Framework" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Frameworks</SelectItem>{" "}
                  {REGULATORY_FRAMEWORKS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
              <Select value={custodyModelFilter} onValueChange={setCustodyModelFilter}>
                {" "}
                <SelectTrigger className="w-40" data-testid="select-custody-model">
                  {" "}
                  <SelectValue placeholder="Custody Model" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Models</SelectItem>{" "}
                  {CUSTODY_MODELS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <Dialog
              open={isCustodyDialogOpen}
              onOpenChange={(open) => {
                setIsCustodyDialogOpen(open);
                if (!open) {
                  setEditingCustody(null);
                  custodyForm.reset();
                }
              }}
            >
              {" "}
              <DialogTrigger asChild>
                <Button data-testid="button-add-custody">
                  {" "}
                  <Plus className="h-4 w-4 mr-2" /> Add Arrangement
                </Button>
              </DialogTrigger>{" "}
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                {" "}
                <DialogHeader>
                  {" "}
                  <DialogTitle>
                    {editingCustody ? "Edit Custody Arrangement" : "Add Custody Arrangement"}
                  </DialogTitle>{" "}
                  <DialogDescription>
                    {" "}
                    {editingCustody
                      ? "Update the custody arrangement details"
                      : "Register a new custody arrangement"}
                  </DialogDescription>{" "}
                </DialogHeader>{" "}
                <Form {...custodyForm}>
                  {" "}
                  <form
                    onSubmit={custodyForm.handleSubmit(handleCustodySubmit)}
                    className="space-y-4"
                  >
                    {" "}
                    <div className="grid gap-4 md:grid-cols-2">
                      {" "}
                      <FormField
                        control={custodyForm.control}
                        name="assetName"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Asset Name</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                placeholder="e.g., Bitcoin Cold Storage"
                                {...field}
                                data-testid="input-custody-asset-name"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={custodyForm.control}
                        name="assetType"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Asset Type</FormLabel>{" "}
                            <Select onValueChange={field.onChange} value={field.value || ""}>
                              {" "}
                              <FormControl>
                                {" "}
                                <SelectTrigger data-testid="select-custody-asset-type">
                                  {" "}
                                  <SelectValue placeholder="Select type" />{" "}
                                </SelectTrigger>{" "}
                              </FormControl>{" "}
                              <SelectContent>
                                {" "}
                                {ASSET_TYPES.map((opt) => (
                                  <SelectItem key={opt.value} value={opt.value}>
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
                    <div className="grid gap-4 md:grid-cols-2">
                      {" "}
                      <FormField
                        control={custodyForm.control}
                        name="vendorName"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Vendor/Custodian</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                placeholder="e.g., Fireblocks"
                                {...field}
                                value={field.value || ""}
                                data-testid="input-custody-vendor"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={custodyForm.control}
                        name="custodyModel"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Custody Model</FormLabel>{" "}
                            <Select onValueChange={field.onChange} value={field.value || ""}>
                              {" "}
                              <FormControl>
                                {" "}
                                <SelectTrigger data-testid="select-custody-model-form">
                                  {" "}
                                  <SelectValue placeholder="Select model" />{" "}
                                </SelectTrigger>{" "}
                              </FormControl>{" "}
                              <SelectContent>
                                {" "}
                                {CUSTODY_MODELS.map((opt) => (
                                  <SelectItem key={opt.value} value={opt.value}>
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
                    <div className="grid gap-4 md:grid-cols-2">
                      {" "}
                      <FormField
                        control={custodyForm.control}
                        name="criticality"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Criticality</FormLabel>{" "}
                            <Select onValueChange={field.onChange} value={field.value || "medium"}>
                              {" "}
                              <FormControl>
                                {" "}
                                <SelectTrigger data-testid="select-custody-criticality-form">
                                  {" "}
                                  <SelectValue placeholder="Select criticality" />{" "}
                                </SelectTrigger>{" "}
                              </FormControl>{" "}
                              <SelectContent>
                                {" "}
                                {CRITICALITY_OPTIONS.map((opt) => (
                                  <SelectItem key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>{" "}
                            </Select>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={custodyForm.control}
                        name="keyManagementModel"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Key Management</FormLabel>{" "}
                            <Select onValueChange={field.onChange} value={field.value || ""}>
                              {" "}
                              <FormControl>
                                {" "}
                                <SelectTrigger data-testid="select-custody-key-mgmt">
                                  {" "}
                                  <SelectValue placeholder="Select key management" />{" "}
                                </SelectTrigger>{" "}
                              </FormControl>{" "}
                              <SelectContent>
                                {" "}
                                {KEY_MANAGEMENT_OPTIONS.map((opt) => (
                                  <SelectItem key={opt.value} value={opt.value}>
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
                    <div className="grid gap-4 md:grid-cols-2">
                      {" "}
                      <FormField
                        control={custodyForm.control}
                        name="exitStrategyStatus"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Exit Strategy</FormLabel>{" "}
                            <Select
                              onValueChange={field.onChange}
                              value={field.value || "not_started"}
                            >
                              {" "}
                              <FormControl>
                                {" "}
                                <SelectTrigger data-testid="select-custody-exit-strategy">
                                  {" "}
                                  <SelectValue placeholder="Select status" />{" "}
                                </SelectTrigger>{" "}
                              </FormControl>{" "}
                              <SelectContent>
                                {" "}
                                {EXIT_STRATEGY_OPTIONS.map((opt) => (
                                  <SelectItem key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>{" "}
                            </Select>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={custodyForm.control}
                        name="regulatoryFramework"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Regulatory Framework</FormLabel>{" "}
                            <Select onValueChange={field.onChange} value={field.value || ""}>
                              {" "}
                              <FormControl>
                                {" "}
                                <SelectTrigger data-testid="select-custody-framework-form">
                                  {" "}
                                  <SelectValue placeholder="Select framework" />{" "}
                                </SelectTrigger>{" "}
                              </FormControl>{" "}
                              <SelectContent>
                                {" "}
                                {REGULATORY_FRAMEWORKS.map((opt) => (
                                  <SelectItem key={opt.value} value={opt.value}>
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
                    <FormField
                      control={custodyForm.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Description</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="Describe the custody arrangement"
                              {...field}
                              value={field.value || ""}
                              data-testid="input-custody-description"
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <Button
                      type="submit"
                      disabled={createCustodyMutation.isPending || updateCustodyMutation.isPending}
                      data-testid="button-custody-submit"
                    >
                      {" "}
                      {editingCustody ? "Update Arrangement" : "Create Arrangement"}
                    </Button>{" "}
                  </form>{" "}
                </Form>{" "}
              </DialogContent>{" "}
            </Dialog>{" "}
          </div>{" "}
          <Card>
            {" "}
            <CardContent className="p-0">
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Asset Name</TableHead> <TableHead>Vendor/Custodian</TableHead>{" "}
                    <TableHead>Custody Model</TableHead> <TableHead>Criticality</TableHead>{" "}
                    <TableHead>Key Management</TableHead> <TableHead>Exit Strategy</TableHead>{" "}
                    <TableHead>Framework</TableHead> <TableHead>Concentration Risk</TableHead>{" "}
                    <TableHead>Actions</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {filteredCustody.length === 0 ? (
                    <TableRow>
                      {" "}
                      <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                        {" "}
                        No custody arrangements found
                      </TableCell>{" "}
                    </TableRow>
                  ) : (
                    filteredCustody.map((item) => (
                      <TableRow
                        key={item.id}
                        className="cursor-pointer"
                        onClick={() => setSelectedCustody(item)}
                        data-testid={`row-custody-${item.id}`}
                      >
                        {" "}
                        <TableCell>
                          {" "}
                          <div className="flex flex-col gap-1">
                            {" "}
                            <span
                              className="font-medium"
                              data-testid={`text-asset-name-${item.id}`}
                            >
                              {item.assetName}
                            </span>{" "}
                            {item.assetType && (
                              <Badge
                                variant="outline"
                                className="w-fit"
                                data-testid={`badge-asset-type-${item.id}`}
                              >
                                {" "}
                                {item.assetType.replace(/_/g, " ")}
                              </Badge>
                            )}
                          </div>{" "}
                        </TableCell>{" "}
                        <TableCell data-testid={`text-vendor-${item.id}`}>
                          {item.vendorName || "—"}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          {item.custodyModel ? (
                            <Badge variant="outline" data-testid={`badge-model-${item.id}`}>
                              {" "}
                              {item.custodyModel.replace(/_/g, " ")}
                            </Badge>
                          ) : (
                            "—"
                          )}
                        </TableCell>{" "}
                        <TableCell>
                          <CriticalityBadge level={item.criticality} />
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          {item.keyManagementModel ? (
                            <Badge variant="secondary" data-testid={`badge-key-mgmt-${item.id}`}>
                              {" "}
                              {item.keyManagementModel.replace(/_/g, " ").toUpperCase()}
                            </Badge>
                          ) : (
                            "—"
                          )}
                        </TableCell>{" "}
                        <TableCell>
                          <ExitStrategyBadge status={item.exitStrategyStatus} />
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          {item.regulatoryFramework ? (
                            <Badge variant="outline" data-testid={`badge-framework-${item.id}`}>
                              {" "}
                              {item.regulatoryFramework}
                            </Badge>
                          ) : (
                            "—"
                          )}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <Progress
                              value={item.concentrationRiskScore || 0}
                              className="w-16 h-2"
                            />{" "}
                            <span className="text-sm" data-testid={`text-risk-score-${item.id}`}>
                              {item.concentrationRiskScore || 0}
                            </span>{" "}
                          </div>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <DropdownMenu>
                            {" "}
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                data-testid={`button-custody-actions-${item.id}`}
                                aria-label="More actions"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {" "}
                                <MoreHorizontal className="h-4 w-4" />{" "}
                              </Button>
                            </DropdownMenuTrigger>{" "}
                            <DropdownMenuContent align="end">
                              {" "}
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedCustody(item);
                                }}
                                data-testid={`button-custody-view-${item.id}`}
                              >
                                {" "}
                                <Eye className="mr-2 h-4 w-4" /> View Details
                              </DropdownMenuItem>{" "}
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEditCustody(item);
                                }}
                                data-testid={`button-custody-edit-${item.id}`}
                              >
                                {" "}
                                <Edit className="mr-2 h-4 w-4" /> Edit
                              </DropdownMenuItem>{" "}
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCustodyToDelete(item);
                                }}
                                className="text-destructive"
                                data-testid={`button-custody-delete-${item.id}`}
                              >
                                {" "}
                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                              </DropdownMenuItem>{" "}
                            </DropdownMenuContent>{" "}
                          </DropdownMenu>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ))
                  )}
                </TableBody>{" "}
              </Table>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Sheet
            open={!!selectedCustody}
            onOpenChange={(open) => {
              if (!open) setSelectedCustody(null);
            }}
          >
            {" "}
            <SheetContent className="sm:max-w-lg overflow-y-auto">
              {" "}
              <SheetHeader>
                {" "}
                <SheetTitle data-testid="text-custody-detail-title">
                  {selectedCustody?.assetName}
                </SheetTitle>{" "}
                <SheetDescription>Custody Arrangement Details</SheetDescription>{" "}
              </SheetHeader>{" "}
              {selectedCustody && (
                <div className="space-y-4 mt-4">
                  {" "}
                  <div className="grid grid-cols-2 gap-3">
                    {" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground text-xs">Asset Type</Label>{" "}
                      <p className="text-sm font-medium">
                        {selectedCustody.assetType?.replace(/_/g, " ") || "—"}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground text-xs">Vendor/Custodian</Label>{" "}
                      <p className="text-sm font-medium">
                        {selectedCustody.vendorName || "—"}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground text-xs">Custody Model</Label>{" "}
                      <p className="text-sm font-medium">
                        {selectedCustody.custodyModel?.replace(/_/g, " ") || "—"}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground text-xs">Criticality</Label>{" "}
                      <CriticalityBadge level={selectedCustody.criticality} />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground text-xs">Key Management</Label>{" "}
                      <p className="text-sm font-medium">
                        {selectedCustody.keyManagementModel?.replace(/_/g, " ").toUpperCase() ||
                          "—"}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground text-xs">
                        Key Storage Location
                      </Label>{" "}
                      <p className="text-sm font-medium">
                        {selectedCustody.keyStorageLocation || "—"}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground text-xs">
                        Data Classification
                      </Label>{" "}
                      <p className="text-sm font-medium">
                        {selectedCustody.dataClassification || "—"}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground text-xs">Status</Label>{" "}
                      <Badge
                        variant={selectedCustody.status === "active" ? "default" : "secondary"}
                      >
                        {" "}
                        {selectedCustody.status || "active"}
                      </Badge>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground text-xs">Exit Strategy</Label>{" "}
                      <ExitStrategyBadge status={selectedCustody.exitStrategyStatus} />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground text-xs">
                        Exit Transition Timeline
                      </Label>{" "}
                      <p className="text-sm font-medium">
                        {selectedCustody.exitTransitionTimeline || "—"}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground text-xs">
                        Regulatory Framework
                      </Label>{" "}
                      <p className="text-sm font-medium">
                        {selectedCustody.regulatoryFramework || "—"}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground text-xs">
                        Regulatory Article
                      </Label>{" "}
                      <p className="text-sm font-medium">
                        {selectedCustody.regulatoryArticle || "—"}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground text-xs">
                        Supervisory Authority
                      </Label>{" "}
                      <p className="text-sm font-medium">
                        {selectedCustody.supervisoryAuthority || "—"}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground text-xs">
                        Notification Required
                      </Label>{" "}
                      <Badge
                        variant={selectedCustody.notificationRequired ? "destructive" : "secondary"}
                      >
                        {" "}
                        {selectedCustody.notificationRequired ? "Yes" : "No"}
                      </Badge>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground text-xs">
                        Concentration Risk
                      </Label>{" "}
                      <div className="flex items-center gap-2 mt-1">
                        {" "}
                        <Progress
                          value={selectedCustody.concentrationRiskScore || 0}
                          className="w-20 h-2"
                        />{" "}
                        <span className="text-sm font-medium">
                          {selectedCustody.concentrationRiskScore || 0}%
                        </span>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground text-xs">Last Key Audit</Label>{" "}
                      <p className="text-sm font-medium">
                        {" "}
                        {selectedCustody.lastKeyAuditDate
                          ? format(new Date(selectedCustody.lastKeyAuditDate), "MMM d, yyyy")
                          : "—"}
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  {selectedCustody.description && (
                    <div>
                      {" "}
                      <Label className="text-muted-foreground text-xs">Description</Label>{" "}
                      <p className="text-sm">{selectedCustody.description}</p>{" "}
                    </div>
                  )}
                  {selectedCustody.businessContinuityPlan && (
                    <div>
                      {" "}
                      <Label className="text-muted-foreground text-xs">
                        Business Continuity Plan
                      </Label>{" "}
                      <p className="text-sm">{selectedCustody.businessContinuityPlan}</p>{" "}
                    </div>
                  )}
                  {selectedCustody.regulatoryNotes && (
                    <div>
                      {" "}
                      <Label className="text-muted-foreground text-xs">Regulatory Notes</Label>{" "}
                      <p className="text-sm">{selectedCustody.regulatoryNotes}</p>{" "}
                    </div>
                  )}
                </div>
              )}
            </SheetContent>{" "}
          </Sheet>{" "}
          <ConfirmDialog
            open={!!custodyToDelete}
            onOpenChange={(open) => {
              if (!open) setCustodyToDelete(null);
            }}
            title="Delete Custody Arrangement"
            description={`Are you sure you want to delete "${custodyToDelete?.assetName}"? This action cannot be undone.`}
            onConfirm={() => {
              if (custodyToDelete) {
                deleteCustodyMutation.mutate(custodyToDelete.id);
                setCustodyToDelete(null);
              }
            }}
          />{" "}
        </TabsContent>{" "}
        {/* Tab 2: Outsourcing Register */}
        <TabsContent value="outsourcing" className="space-y-4">
          {" "}
          <div className="grid gap-4 md:grid-cols-4">
            {" "}
            <Card>
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Critical</CardTitle>{" "}
                <AlertTriangle className="h-4 w-4 text-red-500" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="stat-outsourcing-critical">
                  {outsourcingStats.critical}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">High</CardTitle>{" "}
                <AlertTriangle className="h-4 w-4 text-orange-500" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="stat-outsourcing-high">
                  {outsourcingStats.high}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Medium</CardTitle>{" "}
                <Shield className="h-4 w-4 text-yellow-500" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="stat-outsourcing-medium">
                  {outsourcingStats.medium}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                {" "}
                <CardTitle className="text-sm font-medium">Low</CardTitle>{" "}
                <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="text-2xl font-bold" data-testid="stat-outsourcing-low">
                  {outsourcingStats.low}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            {" "}
            <div className="flex flex-wrap items-center gap-2">
              {" "}
              <div className="relative">
                {" "}
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />{" "}
                <Input
                  placeholder="Search outsourcing..."
                  value={outsourcingSearch}
                  onChange={(e) => setOutsourcingSearch(e.target.value)}
                  className="pl-8 w-64"
                  data-testid="input-outsourcing-search"
                />{" "}
              </div>{" "}
              <Select
                value={outsourcingCriticalityFilter}
                onValueChange={setOutsourcingCriticalityFilter}
              >
                {" "}
                <SelectTrigger className="w-40" data-testid="select-outsourcing-criticality">
                  {" "}
                  <SelectValue placeholder="Criticality" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Criticality</SelectItem>{" "}
                  {CRITICALITY_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
              <Select
                value={outsourcingFrameworkFilter}
                onValueChange={setOutsourcingFrameworkFilter}
              >
                {" "}
                <SelectTrigger className="w-40" data-testid="select-outsourcing-framework">
                  {" "}
                  <SelectValue placeholder="Framework" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Frameworks</SelectItem>{" "}
                  {REGULATORY_FRAMEWORKS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <Dialog
              open={isOutsourcingDialogOpen}
              onOpenChange={(open) => {
                setIsOutsourcingDialogOpen(open);
                if (!open) {
                  setEditingOutsourcing(null);
                  outsourcingForm.reset();
                }
              }}
            >
              {" "}
              <DialogTrigger asChild>
                <Button data-testid="button-add-outsourcing">
                  {" "}
                  <Plus className="h-4 w-4 mr-2" /> Add Entry
                </Button>
              </DialogTrigger>{" "}
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                {" "}
                <DialogHeader>
                  {" "}
                  <DialogTitle>
                    {editingOutsourcing ? "Edit Outsourcing Entry" : "Add Outsourcing Entry"}
                  </DialogTitle>{" "}
                  <DialogDescription>
                    {" "}
                    {editingOutsourcing
                      ? "Update the outsourcing entry details"
                      : "Register a new outsourced function"}
                  </DialogDescription>{" "}
                </DialogHeader>{" "}
                <Form {...outsourcingForm}>
                  {" "}
                  <form
                    onSubmit={outsourcingForm.handleSubmit(handleOutsourcingSubmit)}
                    className="space-y-4"
                  >
                    {" "}
                    <div className="grid gap-4 md:grid-cols-2">
                      {" "}
                      <FormField
                        control={outsourcingForm.control}
                        name="functionName"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Function Name</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                placeholder="e.g., Cloud Infrastructure"
                                {...field}
                                data-testid="input-outsourcing-function-name"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={outsourcingForm.control}
                        name="vendorName"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Vendor</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                placeholder="e.g., AWS"
                                {...field}
                                value={field.value || ""}
                                data-testid="input-outsourcing-vendor"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                    </div>{" "}
                    <div className="grid gap-4 md:grid-cols-2">
                      {" "}
                      <FormField
                        control={outsourcingForm.control}
                        name="functionCategory"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Category</FormLabel>{" "}
                            <Select onValueChange={field.onChange} value={field.value || ""}>
                              {" "}
                              <FormControl>
                                {" "}
                                <SelectTrigger data-testid="select-outsourcing-category-form">
                                  {" "}
                                  <SelectValue placeholder="Select category" />{" "}
                                </SelectTrigger>{" "}
                              </FormControl>{" "}
                              <SelectContent>
                                {" "}
                                {FUNCTION_CATEGORIES.map((opt) => (
                                  <SelectItem key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>{" "}
                            </Select>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={outsourcingForm.control}
                        name="criticality"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Criticality</FormLabel>{" "}
                            <Select onValueChange={field.onChange} value={field.value || "medium"}>
                              {" "}
                              <FormControl>
                                {" "}
                                <SelectTrigger data-testid="select-outsourcing-criticality-form">
                                  {" "}
                                  <SelectValue placeholder="Select criticality" />{" "}
                                </SelectTrigger>{" "}
                              </FormControl>{" "}
                              <SelectContent>
                                {" "}
                                {CRITICALITY_OPTIONS.map((opt) => (
                                  <SelectItem key={opt.value} value={opt.value}>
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
                    <div className="grid gap-4 md:grid-cols-2">
                      {" "}
                      <FormField
                        control={outsourcingForm.control}
                        name="exitPlanStatus"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Exit Plan Status</FormLabel>{" "}
                            <Select
                              onValueChange={field.onChange}
                              value={field.value || "not_started"}
                            >
                              {" "}
                              <FormControl>
                                {" "}
                                <SelectTrigger data-testid="select-outsourcing-exit-plan">
                                  {" "}
                                  <SelectValue placeholder="Select status" />{" "}
                                </SelectTrigger>{" "}
                              </FormControl>{" "}
                              <SelectContent>
                                {" "}
                                {EXIT_STRATEGY_OPTIONS.map((opt) => (
                                  <SelectItem key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>{" "}
                            </Select>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={outsourcingForm.control}
                        name="regulatoryFramework"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Regulatory Framework</FormLabel>{" "}
                            <Select onValueChange={field.onChange} value={field.value || ""}>
                              {" "}
                              <FormControl>
                                {" "}
                                <SelectTrigger data-testid="select-outsourcing-framework-form">
                                  {" "}
                                  <SelectValue placeholder="Select framework" />{" "}
                                </SelectTrigger>{" "}
                              </FormControl>{" "}
                              <SelectContent>
                                {" "}
                                {REGULATORY_FRAMEWORKS.map((opt) => (
                                  <SelectItem key={opt.value} value={opt.value}>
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
                    <FormField
                      control={outsourcingForm.control}
                      name="isCriticalOrImportant"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center gap-2">
                          {" "}
                          <FormControl>
                            {" "}
                            <Checkbox
                              checked={field.value || false}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-critical-important"
                            />{" "}
                          </FormControl>{" "}
                          <FormLabel className="font-normal">
                            Critical or Important Function (DORA/MiCA)
                          </FormLabel>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={outsourcingForm.control}
                      name="functionDescription"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Description</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="Describe the outsourced function"
                              {...field}
                              value={field.value || ""}
                              data-testid="input-outsourcing-description"
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <Button
                      type="submit"
                      disabled={
                        createOutsourcingMutation.isPending || updateOutsourcingMutation.isPending
                      }
                      data-testid="button-outsourcing-submit"
                    >
                      {" "}
                      {editingOutsourcing ? "Update Entry" : "Create Entry"}
                    </Button>{" "}
                  </form>{" "}
                </Form>{" "}
              </DialogContent>{" "}
            </Dialog>{" "}
          </div>{" "}
          <Card>
            {" "}
            <CardContent className="p-0">
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Function Name</TableHead> <TableHead>Vendor</TableHead>{" "}
                    <TableHead>Category</TableHead> <TableHead>Criticality</TableHead>{" "}
                    <TableHead>Critical/Important</TableHead> <TableHead>Exit Plan</TableHead>{" "}
                    <TableHead>Framework</TableHead> <TableHead>Concentration Risk</TableHead>{" "}
                    <TableHead>Contract Period</TableHead> <TableHead>Actions</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {outsourcingLoading ? (
                    <TableRow>
                      {" "}
                      <TableCell colSpan={10}>
                        <Skeleton className="h-8 w-full" />
                      </TableCell>{" "}
                    </TableRow>
                  ) : filteredOutsourcing.length === 0 ? (
                    <TableRow>
                      {" "}
                      <TableCell colSpan={10} className="text-center text-muted-foreground py-8">
                        {" "}
                        No outsourcing entries found
                      </TableCell>{" "}
                    </TableRow>
                  ) : (
                    filteredOutsourcing.map((item) => (
                      <TableRow key={item.id} data-testid={`row-outsourcing-${item.id}`}>
                        {" "}
                        <TableCell
                          className="font-medium"
                          data-testid={`text-function-name-${item.id}`}
                        >
                          {item.functionName}
                        </TableCell>{" "}
                        <TableCell data-testid={`text-outsourcing-vendor-${item.id}`}>
                          {item.vendorName || "—"}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          {item.functionCategory ? (
                            <Badge variant="outline" data-testid={`badge-category-${item.id}`}>
                              {" "}
                              {item.functionCategory.replace(/_/g, " ")}
                            </Badge>
                          ) : (
                            "—"
                          )}
                        </TableCell>{" "}
                        <TableCell>
                          <CriticalityBadge level={item.criticality} />
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge
                            variant={item.isCriticalOrImportant ? "destructive" : "secondary"}
                            data-testid={`badge-coi-${item.id}`}
                          >
                            {" "}
                            {item.isCriticalOrImportant ? "Yes" : "No"}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          <ExitStrategyBadge status={item.exitPlanStatus} />
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          {item.regulatoryFramework ? (
                            <Badge
                              variant="outline"
                              data-testid={`badge-outsourcing-framework-${item.id}`}
                            >
                              {" "}
                              {item.regulatoryFramework}
                            </Badge>
                          ) : (
                            "—"
                          )}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <Progress
                              value={item.concentrationRiskScore || 0}
                              className="w-16 h-2"
                            />{" "}
                            <span className="text-sm">{item.concentrationRiskScore || 0}</span>{" "}
                          </div>{" "}
                        </TableCell>{" "}
                        <TableCell className="text-sm">
                          {" "}
                          {item.contractStartDate && item.contractEndDate ? (
                            <span>
                              {" "}
                              {format(new Date(item.contractStartDate), "MMM yyyy")} —{" "}
                              {format(new Date(item.contractEndDate), "MMM yyyy")}
                            </span>
                          ) : (
                            "—"
                          )}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <DropdownMenu>
                            {" "}
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                data-testid={`button-outsourcing-actions-${item.id}`}
                                aria-label="More actions"
                              >
                                {" "}
                                <MoreHorizontal className="h-4 w-4" />{" "}
                              </Button>
                            </DropdownMenuTrigger>{" "}
                            <DropdownMenuContent align="end">
                              {" "}
                              <DropdownMenuItem
                                onClick={() => handleEditOutsourcing(item)}
                                data-testid={`button-outsourcing-edit-${item.id}`}
                              >
                                {" "}
                                <Edit className="mr-2 h-4 w-4" /> Edit
                              </DropdownMenuItem>{" "}
                              <DropdownMenuItem
                                onClick={() => setOutsourcingToDelete(item)}
                                className="text-destructive"
                                data-testid={`button-outsourcing-delete-${item.id}`}
                              >
                                {" "}
                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                              </DropdownMenuItem>{" "}
                            </DropdownMenuContent>{" "}
                          </DropdownMenu>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ))
                  )}
                </TableBody>{" "}
              </Table>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <ConfirmDialog
            open={!!outsourcingToDelete}
            onOpenChange={(open) => {
              if (!open) setOutsourcingToDelete(null);
            }}
            title="Delete Outsourcing Entry"
            description={`Are you sure you want to delete "${outsourcingToDelete?.functionName}"? This action cannot be undone.`}
            onConfirm={() => {
              if (outsourcingToDelete) {
                deleteOutsourcingMutation.mutate(outsourcingToDelete.id);
                setOutsourcingToDelete(null);
              }
            }}
          />{" "}
        </TabsContent>{" "}
        {/* Tab 3: Concentration Risk */}
        <TabsContent value="concentration" className="space-y-4">
          {" "}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            {" "}
            <div>
              {" "}
              <h2 className="text-xl font-semibold">Concentration Risk Assessments</h2>{" "}
              <p className="text-muted-foreground text-sm">Periodic assessments of vendor</p>{" "}
            </div>{" "}
            <Dialog open={isAssessmentDialogOpen} onOpenChange={setIsAssessmentDialogOpen}>
              {" "}
              <DialogTrigger asChild>
                <Button data-testid="button-add-assessment">
                  {" "}
                  <Plus className="h-4 w-4 mr-2" /> New Assessment
                </Button>
              </DialogTrigger>{" "}
              <DialogContent>
                {" "}
                <DialogHeader>
                  {" "}
                  <DialogTitle>Create Concentration Risk Assessment</DialogTitle>{" "}
                  <DialogDescription>Start a new periodic risk assessment</DialogDescription>{" "}
                </DialogHeader>{" "}
                <div className="space-y-4">
                  {" "}
                  <div>
                    {" "}
                    <Label>Assessment Name</Label>{" "}
                    <Input
                      placeholder="e.g., Q1 2026 Concentration Review"
                      value={assessmentName}
                      onChange={(e) => setAssessmentName(e.target.value)}
                      data-testid="input-assessment-name"
                    />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <Label>Scope</Label>{" "}
                    <Input
                      placeholder="e.g., All custody and outsourcing arrangements"
                      value={assessmentScope}
                      onChange={(e) => setAssessmentScope(e.target.value)}
                      data-testid="input-assessment-scope"
                    />{" "}
                  </div>{" "}
                  <Button
                    disabled={!assessmentName || createAssessmentMutation.isPending}
                    onClick={() => {
                      createAssessmentMutation.mutate({
                        assessmentName,
                        assessmentScope,
                        overallRiskScore: 0,
                        overallRiskLevel: "low",
                      });
                      setAssessmentName("");
                      setAssessmentScope("");
                    }}
                    data-testid="button-assessment-submit"
                  >
                    {" "}
                    Create Assessment
                  </Button>{" "}
                </div>{" "}
              </DialogContent>{" "}
            </Dialog>{" "}
          </div>{" "}
          {assessmentsLoading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {" "}
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-48" />
              ))}
            </div>
          ) : !riskAssessments || riskAssessments.length === 0 ? (
            <Card>
              {" "}
              <CardContent className="flex flex-col items-center justify-center py-12">
                {" "}
                <BarChart3 className="h-12 w-12 text-muted-foreground mb-4" />{" "}
                <p className="text-muted-foreground">No concentration risk assessments yet</p>{" "}
                <p className="text-muted-foreground text-sm">
                  Create your first assessment to evaluate
                </p>{" "}
              </CardContent>{" "}
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {" "}
              {riskAssessments.map((assessment) => {
                const findings = assessment.findings as Array<{
                  title: string;
                  description: string;
                }> | null;
                const mitigationActions = assessment.mitigationActions as Array<{
                  action: string;
                  status: string;
                  assignee?: string;
                }> | null;
                const riskLevel = assessment.overallRiskLevel || "low";
                const riskVariant: "destructive" | "warning" | "default" | "secondary" =
                  riskLevel === "critical"
                    ? "destructive"
                    : riskLevel === "high"
                      ? "warning"
                      : riskLevel === "medium"
                        ? "default"
                        : "secondary";

                return (
                  <Card key={assessment.id} data-testid={`card-assessment-${assessment.id}`}>
                    {" "}
                    <CardHeader>
                      {" "}
                      <div className="flex items-center justify-between gap-2">
                        {" "}
                        <CardTitle
                          className="text-base"
                          data-testid={`text-assessment-name-${assessment.id}`}
                        >
                          {" "}
                          {assessment.assessmentName}
                        </CardTitle>{" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Badge
                            variant={riskVariant}
                            data-testid={`badge-risk-level-${assessment.id}`}
                          >
                            {" "}
                            {riskLevel.charAt(0).toUpperCase() + riskLevel.slice(1)}
                          </Badge>{" "}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setAssessmentToDelete(assessment)}
                            data-testid={`button-delete-assessment-${assessment.id}`}
                          >
                            {" "}
                            <Trash2 className="h-4 w-4" />{" "}
                          </Button>{" "}
                        </div>{" "}
                      </div>{" "}
                      <CardDescription>
                        {" "}
                        {assessment.assessmentDate
                          ? format(new Date(assessment.assessmentDate), "MMM d, yyyy")
                          : "Date not set"}
                        {assessment.assessmentScope && ` · ${assessment.assessmentScope}`}
                      </CardDescription>{" "}
                    </CardHeader>{" "}
                    <CardContent className="space-y-4">
                      {" "}
                      <div className="flex items-center gap-4">
                        {" "}
                        <div className="relative flex items-center justify-center">
                          {" "}
                          <svg className="h-16 w-16 -rotate-90" viewBox="0 0 36 36">
                            {" "}
                            <path
                              className="text-muted stroke-current"
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              fill="none"
                              strokeWidth="3"
                            />{" "}
                            <path
                              className="stroke-current"
                              style={{
                                color:
                                  (assessment.overallRiskScore || 0) >= 70
                                    ? "hsl(var(--destructive))"
                                    : (assessment.overallRiskScore || 0) >= 40
                                      ? "hsl(var(--warning, 38 92% 50%))"
                                      : "hsl(142 71% 45%)",
                              }}
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              fill="none"
                              strokeWidth="3"
                              strokeDasharray={`${assessment.overallRiskScore || 0}, 100`}
                              strokeLinecap="round"
                            />{" "}
                          </svg>{" "}
                          <span
                            className="absolute text-lg font-bold"
                            data-testid={`text-risk-score-${assessment.id}`}
                          >
                            {" "}
                            {assessment.overallRiskScore || 0}
                          </span>{" "}
                        </div>{" "}
                        <div className="flex-1">
                          {" "}
                          <p className="text-sm text-muted-foreground">Overall Risk Score</p>{" "}
                          <p className="text-sm">
                            {" "}
                            {assessment.assessedBy && `Assessed by ${assessment.assessedBy}`}
                            {assessment.approvedBy && ` · Approved by ${assessment.approvedBy}`}
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      {findings && findings.length > 0 && (
                        <div>
                          {" "}
                          <p className="text-sm font-medium mb-1">Findings</p>{" "}
                          <ul className="space-y-1">
                            {" "}
                            {findings.slice(0, 3).map((finding, idx) => (
                              <li
                                key={idx}
                                className="text-sm text-muted-foreground flex items-start gap-1"
                              >
                                {" "}
                                <AlertTriangle className="h-3 w-3 mt-0.5 flex-shrink-0" />{" "}
                                {typeof finding === "string"
                                  ? finding
                                  : finding.title || finding.description}
                              </li>
                            ))}
                          </ul>{" "}
                        </div>
                      )}
                      {mitigationActions && mitigationActions.length > 0 && (
                        <div>
                          {" "}
                          <p className="text-sm font-medium mb-1">Mitigation Actions</p>{" "}
                          <ul className="space-y-1">
                            {" "}
                            {mitigationActions.slice(0, 3).map((action, idx) => {
                              const statusIcon =
                                action.status === "completed" ? (
                                  <CheckCircle2 className="h-3 w-3 text-green-500 flex-shrink-0" />
                                ) : action.status === "in_progress" ? (
                                  <Clock className="h-3 w-3 text-yellow-500 flex-shrink-0" />
                                ) : (
                                  <XCircle className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                                );
                              return (
                                <li
                                  key={idx}
                                  className="text-sm text-muted-foreground flex items-start gap-1"
                                >
                                  {" "}
                                  {statusIcon}
                                  <span>
                                    {typeof action === "string" ? action : action.action}
                                  </span>{" "}
                                  {action.assignee && (
                                    <span className="text-xs">({action.assignee})</span>
                                  )}
                                </li>
                              );
                            })}
                          </ul>{" "}
                        </div>
                      )}
                      {assessment.nextReviewDate && (
                        <p className="text-xs text-muted-foreground">
                          {" "}
                          Next review: {format(new Date(assessment.nextReviewDate), "MMM d, yyyy")}
                        </p>
                      )}
                    </CardContent>{" "}
                  </Card>
                );
              })}
            </div>
          )}
          <ConfirmDialog
            open={!!assessmentToDelete}
            onOpenChange={(open) => {
              if (!open) setAssessmentToDelete(null);
            }}
            title="Delete Assessment"
            description={`Are you sure you want to delete "${assessmentToDelete?.assessmentName}"? This action cannot be undone.`}
            onConfirm={() => {
              if (assessmentToDelete) {
                deleteAssessmentMutation.mutate(assessmentToDelete.id);
                setAssessmentToDelete(null);
              }
            }}
          />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
