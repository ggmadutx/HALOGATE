import { useState, useEffect, useRef } from "react";
import { Link as RouterLink } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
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
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm, useFieldArray } from "react-hook-form";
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
  Shield,
  ShieldCheck,
  ShieldX,
  ShieldAlert,
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  Check,
  Clock,
  AlertCircle,
  AlertTriangle,
  FileText,
  Building2,
  Cpu,
  Users,
  Grid3X3,
  List,
  BarChart3,
  Link,
  Calendar,
  Star,
  ExternalLink,
  BookOpen,
  FileCheck2,
  MoreHorizontal,
  ChevronDown,
  Archive,
  Download,
  Copy,
  ArrowRight,
} from "lucide-react";
import { format } from "date-fns";
import type { EnterpriseControl, InsertEnterpriseControl, OrgProfile } from "@shared/schema";
import { insertEnterpriseControlSchema } from "@shared/schema";
import { z } from "zod";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  type ImplementationStatus,
  type ControlEffectiveness,
  type CoverageLevel,
  getImplementationBadgeVariant,
  getControlEffectivenessBadgeVariant,
  getCoverageLevelBadgeVariant,
  getImplementationLabel,
  getControlEffectivenessLabel,
  getCoverageLevelLabel,
  getChangeTypeLabel,
} from "@shared/status-enums";

const statusIconMap: Record<string, typeof ShieldCheck> = {
  not_started: ShieldX,
  not_implemented: ShieldX,
  in_progress: Clock,
  implemented: Shield,
  not_applicable: ShieldAlert,
  verified: ShieldCheck,
};

const categoryConfig: Record<string, { label: string; color: string; icon: typeof Cpu }> = {
  technical: {
    label: "Technical",
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    icon: Cpu,
  },
  organizational: {
    label: "Organizational",
    color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    icon: Users,
  },
  physical: {
    label: "Physical",
    color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
    icon: Building2,
  },
};

const regulationsList = [
  "GDPR",
  "CCPA",
  "LGPD",
  "PIPL",
  "UK GDPR",
  "SOC 2",
  "ISO 27001",
  "NIST CSF",
  "MiCA",
  "DORA",
  "HIPAA",
  "PCI-DSS",
  "PIPEDA",
  "NIST Privacy",
  "FedRAMP",
  "COBIT",
];
const frameworksList = [
  "ISO 27001",
  "ISO 27701",
  "NIST CSF",
  "NIST Privacy",
  "SOC 2",
  "COBIT",
  "CIS Controls",
];

const regulationDeepLinks: Record<
  string,
  { label: string; links: { name: string; path: string; type: string }[] }
> = {
  GDPR: {
    label: "GDPR Resources",
    links: [
      { name: "GDPR Guide", path: "/guides/gdpr", type: "Guide" },
      { name: "DPIA Templates", path: "/pia-templates", type: "Templates" },
      { name: "ROPA Generator", path: "/ropa-generator", type: "Tool" },
    ],
  },
  HIPAA: {
    label: "HIPAA Resources",
    links: [
      { name: "HIPAA Guide", path: "/guides/hipaa", type: "Guide" },
      { name: "Readiness Path", path: "/readiness-paths", type: "Path" },
    ],
  },
  MiCA: {
    label: "MiCA Resources",
    links: [
      { name: "MiCA/DORA Hub", path: "/mica-dora", type: "Hub" },
      { name: "MiCA White Paper", path: "/mica-white-paper", type: "Paper" },
      { name: "MiCA Readiness Demo", path: "/demos/mica-readiness", type: "Demo" },
    ],
  },
  DORA: {
    label: "DORA Resources",
    links: [
      { name: "MiCA/DORA Hub", path: "/mica-dora", type: "Hub" },
      { name: "DORA Resilience Demo", path: "/demos/dora-resilience", type: "Demo" },
    ],
  },
  "SOC 2": {
    label: "SOC 2 Resources",
    links: [
      { name: "Readiness Paths", path: "/readiness-paths", type: "Path" },
      { name: "Audit Preparation", path: "/audit-preparation", type: "Tool" },
    ],
  },
  "ISO 27001": {
    label: "ISO Resources",
    links: [
      { name: "Audit Readiness", path: "/audit-readiness", type: "Tool" },
      { name: "Evidence Library", path: "/evidence-library", type: "Library" },
    ],
  },
  CCPA: {
    label: "CCPA Resources",
    links: [
      { name: "CCPA Guide", path: "/guides/ccpa", type: "Guide" },
      { name: "DSAR Management", path: "/dsar", type: "Tool" },
    ],
  },
  "PCI-DSS": {
    label: "PCI-DSS Resources",
    links: [
      { name: "Compliance Playbooks", path: "/playbooks", type: "Playbooks" },
      { name: "Security Questionnaire", path: "/security-questionnaire", type: "Tool" },
    ],
  },
};

// Control domain classification for visual grouping
const controlDomains: Record<string, { name: string; color: string; pattern: RegExp }> = {
  access_control: {
    name: "Access Control",
    color: "bg-blue-500",
    pattern: /access|authentication|mfa|sso|identity|privileged|session|rbac/i,
  },
  data_protection: {
    name: "Data Protection",
    color: "bg-purple-500",
    pattern: /encrypt|classification|pseudonym|anonym|mask|dlp|retention|deletion/i,
  },
  network_security: {
    name: "Network Security",
    color: "bg-cyan-500",
    pattern: /firewall|network|vpn|waf|dns|segmentation|intrusion/i,
  },
  endpoint_security: {
    name: "Endpoint Security",
    color: "bg-orange-500",
    pattern: /endpoint|edr|device|mobile|mdm|removable|host-based/i,
  },
  cloud_security: {
    name: "Cloud Security",
    color: "bg-sky-500",
    pattern: /cloud|container|serverless|cspm|casb|infrastructure.*code/i,
  },
  app_security: {
    name: "Application Security",
    color: "bg-pink-500",
    pattern: /sast|dast|api.*security|sbom|sca|secure.*development|code.*review/i,
  },
  security_ops: {
    name: "Security Operations",
    color: "bg-red-500",
    pattern: /soc|siem|threat.*intelligence|forensic|red.*team|soar|monitoring|logging|audit/i,
  },
  incident_response: {
    name: "Incident Response",
    color: "bg-amber-500",
    pattern: /incident|breach|response.*plan/i,
  },
  governance: {
    name: "Governance & Risk",
    color: "bg-green-500",
    pattern: /policy|governance|risk.*assessment|compliance|exception|metrics|reporting/i,
  },
  privacy: {
    name: "Privacy",
    color: "bg-violet-500",
    pattern:
      /privacy|consent|dsar|subject.*rights|notice|pia|purpose.*limitation|minimization|cross-border|ropa/i,
  },
  vendor_risk: {
    name: "Third-Party Risk",
    color: "bg-teal-500",
    pattern: /vendor|third.*party|supplier/i,
  },
  physical_security: {
    name: "Physical Security",
    color: "bg-stone-500",
    pattern: /physical|facility|equipment/i,
  },
  business_continuity: {
    name: "Business Continuity",
    color: "bg-indigo-500",
    pattern: /continuity|disaster|backup|recovery/i,
  },
  vulnerability: {
    name: "Vulnerability Mgmt",
    color: "bg-rose-500",
    pattern: /vulnerability|penetration|patch|scanning/i,
  },
  training: { name: "Training & Awareness", color: "bg-lime-500", pattern: /training|awareness/i },
};

const formSchema = z.object({
  controlId: z.string().min(1, "Control ID is required"),
  controlName: z.string().min(1, "Control name is required"),
  controlDescription: z.string().optional(),
  controlCategory: z.string().optional(),
  controlObjective: z.string().optional(),
  implementationGuidance: z.string().optional(),
  testingProcedures: z.string().optional(),
  regulatoryMappings: z
    .array(
      z.object({
        regulation: z.string(),
        article: z.string(),
        requirement: z.string(),
        coverageLevel: z.string(),
      }),
    )
    .default([]),
  isoMappings: z
    .array(
      z.object({
        framework: z.string(),
        controlRef: z.string(),
        controlName: z.string(),
      }),
    )
    .default([]),
  implementationStatus: z.string().optional(),
  implementationDate: z.string().optional(),
  implementationEvidence: z.string().optional(),
  effectivenessRating: z.string().optional(),
  lastTestedDate: z.string().optional(),
  testingFrequency: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function EnterpriseControls() {
  const [selectedControl, setSelectedControl] = useState<EnterpriseControl | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [regulationFilter, setRegulationFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [showRelevantOnly, setShowRelevantOnly] = useState(false);
  const [domainMatrixExpanded, setDomainMatrixExpanded] = useState(false);
  const [selectedControlIds, setSelectedControlIds] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  const {
    data: controls,
    isLoading,
    isError,
  } = useQuery<EnterpriseControl[]>({
    queryKey: ["/api/enterprise/controls"],
  });

  // Fetch org profile for assessment-based filtering
  const { data: orgProfile } = useQuery<OrgProfile>({
    queryKey: ["/api/lifecycle/org-profiles/me"],
  });

  // Get regulations from org profile for assessment-based filtering
  const orgRegulations = (orgProfile?.regulations as string[]) || [];
  const hasOrgProfile = orgProfile && orgRegulations.length > 0;

  // Track if we've initialized the default filter state
  const hasInitializedFilter = useRef(false);

  // Auto-enable relevant filtering once when org profile first loads with regulations
  useEffect(() => {
    if (hasOrgProfile && !hasInitializedFilter.current) {
      setShowRelevantOnly(true);
      hasInitializedFilter.current = true;
    }
  }, [hasOrgProfile]);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      controlId: "",
      controlName: "",
      controlDescription: "",
      controlCategory: "technical",
      controlObjective: "",
      implementationGuidance: "",
      testingProcedures: "",
      regulatoryMappings: [],
      isoMappings: [],
      implementationStatus: "not_started",
      implementationEvidence: "",
      effectivenessRating: "",
      testingFrequency: "quarterly",
    },
  });

  const {
    fields: regulatoryFields,
    append: appendRegulatory,
    remove: removeRegulatory,
  } = useFieldArray({
    control: form.control,
    name: "regulatoryMappings",
  });

  const {
    fields: isoFields,
    append: appendIso,
    remove: removeIso,
  } = useFieldArray({
    control: form.control,
    name: "isoMappings",
  });

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const payload = {
        ...data,
        implementationDate: data.implementationDate
          ? new Date(data.implementationDate).toISOString()
          : null,
        lastTestedDate: data.lastTestedDate ? new Date(data.lastTestedDate).toISOString() : null,
      };
      return apiRequest("POST", "/api/enterprise/controls", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enterprise/controls"] });
      setIsCreateOpen(false);
      form.reset();
      toast({
        title: "Control Created",
        description: "Enterprise control created successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create control.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: FormData }) => {
      const payload = {
        ...data,
        implementationDate: data.implementationDate
          ? new Date(data.implementationDate).toISOString()
          : null,
        lastTestedDate: data.lastTestedDate ? new Date(data.lastTestedDate).toISOString() : null,
      };
      return apiRequest("PATCH", `/api/enterprise/controls/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enterprise/controls"] });
      setIsDetailOpen(false);
      setIsEditMode(false);
      form.reset();
      toast({
        title: "Control Updated",
        description: "Enterprise control updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update control.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    if (isEditMode && selectedControl) {
      updateMutation.mutate({ id: selectedControl.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const openControlDetail = (control: EnterpriseControl, edit: boolean = false) => {
    setSelectedControl(control);
    setIsEditMode(edit);
    if (edit) {
      form.reset({
        controlId: control.controlId,
        controlName: control.controlName,
        controlDescription: control.controlDescription || "",
        controlCategory: control.controlCategory || "technical",
        controlObjective: control.controlObjective || "",
        implementationGuidance: control.implementationGuidance || "",
        testingProcedures: control.testingProcedures || "",
        regulatoryMappings: (control.regulatoryMappings as any[]) || [],
        isoMappings: (control.isoMappings as any[]) || [],
        implementationStatus: control.implementationStatus || "not_started",
        implementationDate: control.implementationDate
          ? format(new Date(control.implementationDate), "yyyy-MM-dd")
          : "",
        implementationEvidence: control.implementationEvidence || "",
        effectivenessRating: control.effectivenessRating || "",
        lastTestedDate: control.lastTestedDate
          ? format(new Date(control.lastTestedDate), "yyyy-MM-dd")
          : "",
        testingFrequency: control.testingFrequency || "quarterly",
      });
    }
    setIsDetailOpen(true);
  };

  // Helper to check if a control is relevant to the org's selected regulations
  // Uses case-insensitive matching and prefix matching (e.g., "GDPR Article 30" matches "GDPR")
  const isControlRelevant = (control: EnterpriseControl): boolean => {
    if (!hasOrgProfile) return true;
    const controlRegs =
      (control.regulatoryMappings as any[])
        ?.map((m: any) => (m.regulation || "").toLowerCase().trim())
        .filter((reg: string) => reg.length > 0) || [];

    // If control has no valid regulations mapped, it's not relevant
    if (controlRegs.length === 0) return false;

    return orgRegulations.some((orgReg) => {
      const normalizedOrgReg = orgReg.toLowerCase().trim();
      if (!normalizedOrgReg) return false;
      return controlRegs.some(
        (controlReg: string) =>
          controlReg === normalizedOrgReg ||
          controlReg.startsWith(normalizedOrgReg) ||
          normalizedOrgReg.startsWith(controlReg),
      );
    });
  };

  const filteredControls = controls?.filter((control) => {
    const matchesSearch =
      control.controlName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      control.controlId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "all" || control.controlCategory === categoryFilter;
    const matchesStatus = statusFilter === "all" || control.implementationStatus === statusFilter;
    const matchesRegulation =
      regulationFilter === "all" ||
      (control.regulatoryMappings as any[])?.some((m: any) => m.regulation === regulationFilter);
    const matchesRelevance = !showRelevantOnly || isControlRelevant(control);
    return (
      matchesSearch && matchesCategory && matchesStatus && matchesRegulation && matchesRelevance
    );
  });

  const stats = {
    total: controls?.length || 0,
    implemented: controls?.filter((c) => c.implementationStatus === "implemented").length || 0,
    inProgress: controls?.filter((c) => c.implementationStatus === "in_progress").length || 0,
    notStarted: controls?.filter((c) => c.implementationStatus === "not_started").length || 0,
  };

  // Bulk selection helpers
  const toggleControlSelection = (controlId: string) => {
    setSelectedControlIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(controlId)) {
        newSet.delete(controlId);
      } else {
        newSet.add(controlId);
      }
      return newSet;
    });
  };

  const toggleAllControls = () => {
    if (selectedControlIds.size === (filteredControls?.length || 0)) {
      setSelectedControlIds(new Set());
    } else {
      setSelectedControlIds(new Set(filteredControls?.map((c) => c.id) || []));
    }
  };

  const handleBulkAction = (action: "export" | "archive" | "delete") => {
    const count = selectedControlIds.size;
    toast({
      title: `${action.charAt(0).toUpperCase() + action.slice(1)} ${count} Controls`,
      description: `${action === "export" ? "Exporting" : action === "archive" ? "Archiving" : "Deleting"}${count}selected controls`,
    });
    setSelectedControlIds(new Set());
  };

  // Human-readable label formatters
  const getTestingFrequencyLabel = (frequency: string | null | undefined): string => {
    if (!frequency) return "Not assigned";
    const labels: Record<string, string> = {
      quarterly: "Quarterly",
      "semi-annual": "Semi-Annual",
      annual: "Annual",
      monthly: "Monthly",
    };
    return labels[frequency] || frequency.charAt(0).toUpperCase() + frequency.slice(1);
  };

  const regulationCoverage = regulationsList
    .map((reg) => {
      const controlsWithReg =
        controls?.filter((c) =>
          (c.regulatoryMappings as any[])?.some((m: any) => m.regulation === reg),
        ) || [];
      const implemented = controlsWithReg.filter(
        (c) => c.implementationStatus === "implemented",
      ).length;
      return {
        regulation: reg,
        total: controlsWithReg.length,
        implemented,
        percentage:
          controlsWithReg.length > 0 ? Math.round((implemented / controlsWithReg.length) * 100) : 0,
      };
    })
    .filter((r) => r.total > 0);

  const topControls = [...(controls || [])]
    .sort(
      (a, b) =>
        ((b.regulatoryMappings as any[])?.length || 0) -
        ((a.regulatoryMappings as any[])?.length || 0),
    )
    .slice(0, 5);

  if (isLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <Skeleton className="h-10 w-64" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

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
    <div className="space-y-6" data-testid="page-enterprise-controls">
      {" "}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            Enterprise Controls Framework
          </h1>{" "}
          <p className="text-muted-foreground mt-1">
            Map controls to multiple regulations and
          </p>{" "}
        </div>{" "}
        <Button
          onClick={() => {
            form.reset();
            setIsCreateOpen(true);
          }}
          data-testid="button-create-control"
        >
          {" "}
          <Plus className="h-4 w-4 mr-2" /> Add Control
        </Button>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-total-controls">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Total Controls</p>{" "}
                <p className="text-2xl font-bold">{stats.total}</p>{" "}
              </div>{" "}
              <Shield className="h-8 w-8 text-muted-foreground" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-implemented">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Implemented</p>{" "}
                <p className="text-2xl font-bold text-green-600">{stats.implemented}</p>{" "}
              </div>{" "}
              <ShieldCheck className="h-8 w-8 text-green-600" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-in-progress">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">In Progress</p>{" "}
                <p className="text-2xl font-bold text-amber-600">{stats.inProgress}</p>{" "}
              </div>{" "}
              <Clock className="h-8 w-8 text-amber-600" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-not-started">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Not Started</p>{" "}
                <p className="text-2xl font-bold text-muted-foreground">{stats.notStarted}</p>{" "}
              </div>{" "}
              <ShieldX className="h-8 w-8 text-muted-foreground" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs defaultValue="visual" className="w-full">
        {" "}
        <TabsList data-testid="tabs-main">
          {" "}
          <TabsTrigger value="visual" data-testid="tab-visual">
            {" "}
            <Grid3X3 className="h-4 w-4 mr-2" /> Visual
          </TabsTrigger>{" "}
          <TabsTrigger value="controls" data-testid="tab-controls">
            {" "}
            <List className="h-4 w-4 mr-2" /> Controls
          </TabsTrigger>{" "}
          <TabsTrigger value="coverage" data-testid="tab-coverage">
            {" "}
            <BarChart3 className="h-4 w-4 mr-2" /> Coverage
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="visual" className="space-y-6 mt-4" data-testid="visual-dashboard">
          {" "}
          {/* Domain Matrix Heatmap */}
          <Card data-testid="card-domain-matrix">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-lg">Controls by Security Domain</CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {" "}
                {Object.entries(controlDomains).map(([domainKey, domain]) => {
                  const domainControls =
                    controls?.filter(
                      (c) =>
                        domain.pattern.test(c.controlName || "") ||
                        domain.pattern.test(c.controlDescription || ""),
                    ) || [];
                  const implemented = domainControls.filter(
                    (c) => c.implementationStatus === "implemented",
                  ).length;
                  const inProgress = domainControls.filter(
                    (c) => c.implementationStatus === "in_progress",
                  ).length;
                  const total = domainControls.length;
                  const percentage = total > 0 ? Math.round((implemented / total) * 100) : 0;

                  return (
                    <div
                      key={domainKey}
                      className="relative p-4 rounded-lg border bg-card hover-elevate cursor-pointer"
                      data-testid={`domain-${domainKey}`}
                      onClick={() => {
                        const firstControl = domainControls[0];
                        if (firstControl) openControlDetail(firstControl, false);
                      }}
                    >
                      {" "}
                      <div
                        className={`absolute top-0 left-0 w-full h-1 rounded-t-lg ${domain.color}`}
                      />{" "}
                      <div className="space-y-2">
                        {" "}
                        <p className="font-medium text-sm truncate">{domain.name}</p>{" "}
                        <div className="flex items-baseline gap-1">
                          {" "}
                          <span className="text-2xl font-bold">{total}</span>{" "}
                          <span className="text-xs text-muted-foreground">controls</span>{" "}
                        </div>{" "}
                        <Progress value={percentage} className="h-1.5" />{" "}
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          {" "}
                          <span className="text-green-600 dark:text-green-400">
                            {implemented} done
                          </span>{" "}
                          <span className="text-amber-600 dark:text-amber-400">
                            {inProgress} WIP
                          </span>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>
                  );
                })}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          {/* Implementation Status Heatmap */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {" "}
            <Card data-testid="card-category-breakdown">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <Shield className="h-5 w-5" /> Category Breakdown
                </CardTitle>{" "}
                <CardDescription>Controls by technical, organizational</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                {["technical", "organizational", "physical"].map((cat) => {
                  const catControls = controls?.filter((c) => c.controlCategory === cat) || [];
                  const implemented = catControls.filter(
                    (c) => c.implementationStatus === "implemented",
                  ).length;
                  const inProgress = catControls.filter(
                    (c) => c.implementationStatus === "in_progress",
                  ).length;
                  const notStarted = catControls.filter(
                    (c) => c.implementationStatus === "not_started",
                  ).length;
                  const total = catControls.length;
                  const config = categoryConfig[cat];
                  const CategoryIcon = config.icon;

                  return (
                    <div key={cat} className="space-y-2" data-testid={`category-${cat}`}>
                      {" "}
                      <div className="flex items-center justify-between">
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <CategoryIcon className="h-4 w-4" />{" "}
                          <span className="font-medium">{config.label}</span>{" "}
                        </div>{" "}
                        <span className="text-sm text-muted-foreground">{total} controls</span>{" "}
                      </div>{" "}
                      <div className="flex h-6 rounded-md overflow-hidden border">
                        {" "}
                        {implemented > 0 && (
                          <div
                            className="bg-green-500 flex items-center justify-center text-xs text-white font-medium"
                            style={{ width: `${(implemented / total) * 100}%` }}
                            title={`${implemented} implemented`}
                          >
                            {" "}
                            {implemented > 2 && implemented}
                          </div>
                        )}
                        {inProgress > 0 && (
                          <div
                            className="bg-amber-500 flex items-center justify-center text-xs text-white font-medium"
                            style={{ width: `${(inProgress / total) * 100}%` }}
                            title={`${inProgress} in progress`}
                          >
                            {" "}
                            {inProgress > 2 && inProgress}
                          </div>
                        )}
                        {notStarted > 0 && (
                          <div
                            className="bg-muted flex items-center justify-center text-xs text-muted-foreground font-medium"
                            style={{ width: `${(notStarted / total) * 100}%` }}
                            title={`${notStarted} not started`}
                          >
                            {" "}
                            {notStarted > 2 && notStarted}
                          </div>
                        )}
                      </div>{" "}
                    </div>
                  );
                })}
                <div className="flex items-center gap-4 pt-2 text-xs">
                  {" "}
                  <div className="flex items-center gap-1">
                    {" "}
                    <div className="w-3 h-3 rounded bg-green-500" /> <span>Implemented</span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-1">
                    {" "}
                    <div className="w-3 h-3 rounded bg-amber-500" /> <span>In Progress</span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-1">
                    {" "}
                    <div className="w-3 h-3 rounded bg-muted border" />{" "}
                    <span>Not Started</span>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-framework-coverage">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <FileText className="h-5 w-5" /> Framework Coverage
                </CardTitle>{" "}
                <CardDescription>Controls mapped to industry standards</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-3">
                {" "}
                {frameworksList.map((framework) => {
                  const mappedControls =
                    controls?.filter((c) =>
                      (c.isoMappings as any[])?.some((m: any) => m.framework === framework),
                    ) || [];
                  const implemented = mappedControls.filter(
                    (c) => c.implementationStatus === "implemented",
                  ).length;
                  const total = mappedControls.length;
                  const percentage = total > 0 ? Math.round((implemented / total) * 100) : 0;

                  return (
                    <div
                      key={framework}
                      className="space-y-1"
                      data-testid={`framework-${framework}`}
                    >
                      {" "}
                      <div className="flex items-center justify-between text-sm">
                        {" "}
                        <span className="font-medium">{framework}</span>{" "}
                        <span className="text-muted-foreground">
                          {implemented}/{total} ({percentage}%)
                        </span>{" "}
                      </div>{" "}
                      <div className="flex h-2 rounded-full overflow-hidden bg-muted">
                        {" "}
                        <div
                          className="bg-primary transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        />{" "}
                      </div>{" "}
                    </div>
                  );
                })}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          {/* Control Grid Heatmap */}
          <Card data-testid="card-control-heatmap">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-lg flex items-center gap-2">
                {" "}
                <BarChart3 className="h-5 w-5" /> Control Implementation Heatmap
              </CardTitle>{" "}
              <CardDescription>
                All controls visualized by implementation status
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid grid-cols-8 md:grid-cols-12 lg:grid-cols-16 xl:grid-cols-20 gap-1">
                {" "}
                {controls?.map((control) => {
                  const status = control.implementationStatus || "not_started";
                  const statusColors: Record<string, string> = {
                    implemented: "bg-green-500 hover:bg-green-600",
                    in_progress: "bg-amber-500 hover:bg-amber-600",
                    not_started: "bg-muted hover:bg-muted-foreground/20",
                    not_applicable: "bg-gray-400 hover:bg-gray-500",
                  };

                  return (
                    <div
                      key={control.id}
                      className={`w-4 h-4 rounded-sm cursor-pointer transition-colors ${statusColors[status]}`}
                      title={`${control.controlId}: ${control.controlName} (${getImplementationLabel(status as ImplementationStatus)})`}
                      onClick={() => openControlDetail(control, false)}
                      data-testid={`heatmap-${control.id}`}
                    />
                  );
                })}
              </div>{" "}
              <div className="flex items-center gap-4 mt-4 text-xs">
                {" "}
                <div className="flex items-center gap-1">
                  {" "}
                  <div className="w-3 h-3 rounded-sm bg-green-500" />{" "}
                  <span>Implemented ({stats.implemented})</span>{" "}
                </div>{" "}
                <div className="flex items-center gap-1">
                  {" "}
                  <div className="w-3 h-3 rounded-sm bg-amber-500" />{" "}
                  <span>In Progress ({stats.inProgress})</span>{" "}
                </div>{" "}
                <div className="flex items-center gap-1">
                  {" "}
                  <div className="w-3 h-3 rounded-sm bg-muted border" />{" "}
                  <span>Not Started ({stats.notStarted})</span>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          {/* Regulation Coverage Matrix - Collapsible */}
          <Collapsible open={domainMatrixExpanded} onOpenChange={setDomainMatrixExpanded}>
            {" "}
            <Card data-testid="card-regulation-matrix">
              {" "}
              <CardHeader
                className="cursor-pointer"
                onClick={() => setDomainMatrixExpanded(!domainMatrixExpanded)}
              >
                {" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <div>
                    {" "}
                    <CardTitle className="text-lg flex items-center gap-2">
                      {" "}
                      <Link className="h-5 w-5" /> Regulation Coverage Matrix
                    </CardTitle>{" "}
                    <CardDescription>
                      Cross-reference of controls against major privacy
                    </CardDescription>{" "}
                  </div>{" "}
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      data-testid="button-toggle-matrix"
                      aria-label="Collapse"
                    >
                      {" "}
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${domainMatrixExpanded ? "rotate-180" : ""}`}
                      />{" "}
                    </Button>
                  </CollapsibleTrigger>{" "}
                </div>{" "}
              </CardHeader>{" "}
              <CollapsibleContent>
                {" "}
                <CardContent>
                  {" "}
                  <div className="overflow-x-auto">
                    {" "}
                    <Table>
                      {" "}
                      <TableHeader>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableHead className="sticky left-0 bg-background">
                            Regulation
                          </TableHead>{" "}
                          <TableHead className="text-center">Total</TableHead>{" "}
                          <TableHead className="text-center">Implemented</TableHead>{" "}
                          <TableHead className="text-center">In Progress</TableHead>{" "}
                          <TableHead className="text-center">Gap</TableHead>{" "}
                          <TableHead className="w-32">Coverage</TableHead>{" "}
                        </TableRow>{" "}
                      </TableHeader>{" "}
                      <TableBody>
                        {" "}
                        {regulationsList.map((reg) => {
                          const regControls =
                            controls?.filter((c) =>
                              (c.regulatoryMappings as any[])?.some(
                                (m: any) => m.regulation === reg,
                              ),
                            ) || [];
                          const implemented = regControls.filter(
                            (c) => c.implementationStatus === "implemented",
                          ).length;
                          const inProgress = regControls.filter(
                            (c) => c.implementationStatus === "in_progress",
                          ).length;
                          const gap = regControls.length - implemented - inProgress;
                          const percentage =
                            regControls.length > 0
                              ? Math.round((implemented / regControls.length) * 100)
                              : 0;

                          if (regControls.length === 0) return null;

                          return (
                            <TableRow key={reg} data-testid={`matrix-row-${reg}`}>
                              {" "}
                              <TableCell className="sticky left-0 bg-background font-medium">
                                {reg}
                              </TableCell>{" "}
                              <TableCell className="text-center">{regControls.length}</TableCell>{" "}
                              <TableCell className="text-center text-green-600 dark:text-green-400">
                                {implemented}
                              </TableCell>{" "}
                              <TableCell className="text-center text-amber-600 dark:text-amber-400">
                                {inProgress}
                              </TableCell>{" "}
                              <TableCell className="text-center text-red-600 dark:text-red-400">
                                {gap}
                              </TableCell>{" "}
                              <TableCell>
                                {" "}
                                <div className="flex items-center gap-2">
                                  {" "}
                                  <Progress value={percentage} className="h-2 flex-1" />{" "}
                                  <span className="text-xs text-muted-foreground w-8">
                                    {percentage}%
                                  </span>{" "}
                                </div>{" "}
                              </TableCell>{" "}
                            </TableRow>
                          );
                        })}
                      </TableBody>{" "}
                    </Table>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </CollapsibleContent>{" "}
            </Card>{" "}
          </Collapsible>{" "}
        </TabsContent>{" "}
        <TabsContent value="controls" className="space-y-4 mt-4">
          {" "}
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            {" "}
            <div className="flex flex-wrap gap-2 items-center">
              {" "}
              <div className="relative">
                {" "}
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
                <Input
                  placeholder="Search controls..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search"
                />{" "}
              </div>{" "}
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                {" "}
                <SelectTrigger className="w-40" data-testid="select-category-filter">
                  {" "}
                  <SelectValue placeholder="Category" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Categories</SelectItem>{" "}
                  <SelectItem value="technical">Technical</SelectItem>{" "}
                  <SelectItem value="organizational">Organizational</SelectItem>{" "}
                  <SelectItem value="physical">Physical</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                {" "}
                <SelectTrigger className="w-40" data-testid="select-status-filter">
                  {" "}
                  <SelectValue placeholder="Status" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Statuses</SelectItem>{" "}
                  <SelectItem value="implemented">Implemented</SelectItem>{" "}
                  <SelectItem value="in_progress">In Progress</SelectItem>{" "}
                  <SelectItem value="not_started">Not Started</SelectItem>{" "}
                  <SelectItem value="not_applicable">Not Applicable</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
              <Select value={regulationFilter} onValueChange={setRegulationFilter}>
                {" "}
                <SelectTrigger className="w-40" data-testid="select-regulation-filter">
                  {" "}
                  <SelectValue placeholder="Regulation" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Regulations</SelectItem>{" "}
                  {regulationsList.map((reg) => (
                    <SelectItem key={reg} value={reg}>
                      {reg}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
              {hasOrgProfile && (
                <Tooltip>
                  {" "}
                  <TooltipTrigger asChild>
                    <div className="flex items-center gap-2 px-3 py-2 rounded-md border bg-card">
                      {" "}
                      <Switch
                        id="relevant-only"
                        checked={showRelevantOnly}
                        onCheckedChange={setShowRelevantOnly}
                        data-testid="switch-relevant-only"
                      />{" "}
                      <label htmlFor="relevant-only" className="text-sm font-medium cursor-pointer">
                        {" "}
                        Relevant Only
                      </label>{" "}
                    </div>
                  </TooltipTrigger>{" "}
                  <TooltipContent>
                    {" "}
                    <p>
                      Show only controls applicable to your regulations: {orgRegulations.join(", ")}
                    </p>{" "}
                  </TooltipContent>{" "}
                </Tooltip>
              )}
            </div>{" "}
            <div className="flex gap-2">
              {" "}
              <Button
                variant={viewMode === "table" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("table")}
                data-testid="button-view-table"
              >
                {" "}
                <List className="h-4 w-4" />{" "}
              </Button>{" "}
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("grid")}
                data-testid="button-view-grid"
              >
                {" "}
                <Grid3X3 className="h-4 w-4" />{" "}
              </Button>{" "}
            </div>{" "}
          </div>{" "}
          {/* Bulk Actions Bar */}
          {selectedControlIds.size > 0 && (
            <div
              className="flex items-center justify-between p-3 bg-muted/50 rounded-md border"
              data-testid="bulk-actions-bar"
            >
              {" "}
              <span className="text-sm font-medium">
                {" "}
                {selectedControlIds.size} control{selectedControlIds.size !== 1 ? "s" : ""} selected
              </span>{" "}
              <div className="flex gap-2">
                {" "}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkAction("export")}
                  data-testid="button-bulk-export"
                >
                  {" "}
                  <Download className="h-4 w-4 mr-2" /> Export
                </Button>{" "}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkAction("archive")}
                  data-testid="button-bulk-archive"
                >
                  {" "}
                  <Archive className="h-4 w-4 mr-2" /> Archive
                </Button>{" "}
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleBulkAction("delete")}
                  data-testid="button-bulk-delete"
                >
                  {" "}
                  <Trash2 className="h-4 w-4 mr-2" /> Delete
                </Button>{" "}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedControlIds(new Set())}
                  data-testid="button-bulk-clear"
                >
                  {" "}
                  Clear Selection
                </Button>{" "}
              </div>{" "}
            </div>
          )}
          {viewMode === "table" ? (
            <Card>
              {" "}
              <Table data-testid="table-controls">
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead className="w-10">
                      {" "}
                      <Checkbox
                        checked={
                          selectedControlIds.size === (filteredControls?.length || 0) &&
                          filteredControls &&
                          filteredControls.length > 0
                        }
                        onCheckedChange={toggleAllControls}
                        aria-label="Select all controls"
                        data-testid="checkbox-select-all"
                      />{" "}
                    </TableHead>{" "}
                    <TableHead>Control ID</TableHead> <TableHead>Name</TableHead>{" "}
                    <TableHead>Category</TableHead> <TableHead>Status</TableHead>{" "}
                    <TableHead>Regulations</TableHead> <TableHead>Frameworks</TableHead>{" "}
                    <TableHead className="text-right">Actions</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {filteredControls?.map((control) => {
                    const regMappings = (control.regulatoryMappings as any[]) || [];
                    const isoMappings = (control.isoMappings as any[]) || [];
                    const category = categoryConfig[control.controlCategory || "technical"];
                    const statusValue =
                      (control.implementationStatus as ImplementationStatus) || "not_implemented";
                    const statusVariant = getImplementationBadgeVariant(statusValue);
                    const statusLabel = getImplementationLabel(statusValue);
                    const StatusIcon =
                      statusIconMap[control.implementationStatus || "not_started"] || ShieldX;
                    const CategoryIcon = category.icon;

                    return (
                      <TableRow key={control.id} data-testid={`row-control-${control.id}`}>
                        {" "}
                        <TableCell>
                          {" "}
                          <Checkbox
                            checked={selectedControlIds.has(control.id)}
                            onCheckedChange={() => toggleControlSelection(control.id)}
                            aria-label={`Select ${control.controlName}`}
                            data-testid={`checkbox-control-${control.id}`}
                          />{" "}
                        </TableCell>{" "}
                        <TableCell className="font-mono text-sm">{control.controlId}</TableCell>{" "}
                        <TableCell className="font-medium">{control.controlName}</TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge variant="outline" className={category.color}>
                            {" "}
                            <CategoryIcon className="h-3 w-3 mr-1" /> {category.label}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge variant={statusVariant}>
                            {" "}
                            <StatusIcon className="h-3 w-3 mr-1" /> {statusLabel}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          {regMappings.length > 0 ? (
                            <Badge
                              variant="secondary"
                              data-testid={`badge-regulations-${control.id}`}
                            >
                              {" "}
                              <Link className="h-3 w-3 mr-1" /> {regMappings.length} regulation
                              {regMappings.length !== 1 ? "s" : ""}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground text-sm">Not assigned</span>
                          )}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          {isoMappings.length > 0 ? (
                            <Badge
                              variant="secondary"
                              data-testid={`badge-frameworks-${control.id}`}
                            >
                              {" "}
                              <FileText className="h-3 w-3 mr-1" /> {isoMappings.length} framework
                              {isoMappings.length !== 1 ? "s" : ""}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground text-sm">Not assigned</span>
                          )}
                        </TableCell>{" "}
                        <TableCell className="text-right">
                          {" "}
                          <DropdownMenu>
                            {" "}
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                data-testid={`button-actions-${control.id}`}
                                aria-label="More actions"
                              >
                                {" "}
                                <MoreHorizontal className="h-4 w-4" />{" "}
                              </Button>
                            </DropdownMenuTrigger>{" "}
                            <DropdownMenuContent align="end">
                              {" "}
                              <DropdownMenuItem
                                onClick={() => openControlDetail(control, false)}
                                data-testid={`menu-view-${control.id}`}
                              >
                                {" "}
                                <Eye className="h-4 w-4 mr-2" /> View Details
                              </DropdownMenuItem>{" "}
                              <DropdownMenuItem
                                onClick={() => openControlDetail(control, true)}
                                data-testid={`menu-edit-${control.id}`}
                              >
                                {" "}
                                <Edit className="h-4 w-4 mr-2" /> Edit Control
                              </DropdownMenuItem>{" "}
                              <DropdownMenuSeparator />{" "}
                              <DropdownMenuItem
                                className="text-destructive"
                                data-testid={`menu-delete-${control.id}`}
                              >
                                {" "}
                                <Trash2 className="h-4 w-4 mr-2" /> Delete
                              </DropdownMenuItem>{" "}
                            </DropdownMenuContent>{" "}
                          </DropdownMenu>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    );
                  })}
                  {(!filteredControls || filteredControls.length === 0) && (
                    <TableRow>
                      {" "}
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                        {" "}
                        No controls found. Create your first control to get started.
                      </TableCell>{" "}
                    </TableRow>
                  )}
                </TableBody>{" "}
              </Table>{" "}
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {" "}
              {filteredControls?.map((control) => {
                const regMappings = (control.regulatoryMappings as any[]) || [];
                const isoMappings = (control.isoMappings as any[]) || [];
                const category = categoryConfig[control.controlCategory || "technical"];
                const statusValue =
                  (control.implementationStatus as ImplementationStatus) || "not_implemented";
                const statusVariant = getImplementationBadgeVariant(statusValue);
                const statusLabel = getImplementationLabel(statusValue);
                const StatusIcon =
                  statusIconMap[control.implementationStatus || "not_started"] || ShieldX;
                const CategoryIcon = category.icon;

                return (
                  <Card
                    key={control.id}
                    className="hover-elevate"
                    data-testid={`card-control-${control.id}`}
                  >
                    {" "}
                    <CardHeader className="pb-2">
                      {" "}
                      <div className="flex items-start justify-between gap-2">
                        {" "}
                        <div>
                          {" "}
                          <CardTitle className="text-base">{control.controlName}</CardTitle>{" "}
                          <CardDescription className="font-mono text-xs">
                            {control.controlId}
                          </CardDescription>{" "}
                        </div>{" "}
                        <Badge variant="outline" className={category.color}>
                          {" "}
                          <CategoryIcon className="h-3 w-3" />{" "}
                        </Badge>{" "}
                      </div>{" "}
                    </CardHeader>{" "}
                    <CardContent className="space-y-3">
                      {" "}
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {" "}
                        {control.controlDescription || "No description provided"}
                      </p>{" "}
                      <div className="flex flex-wrap gap-2">
                        {" "}
                        <Badge variant={statusVariant}>
                          {" "}
                          <StatusIcon className="h-3 w-3 mr-1" /> {statusLabel}
                        </Badge>{" "}
                        {regMappings.length > 0 && (
                          <Badge variant="secondary">
                            {" "}
                            <Link className="h-3 w-3 mr-1" /> {regMappings.length} regulation
                            {regMappings.length !== 1 ? "s" : ""}
                          </Badge>
                        )}
                      </div>{" "}
                      <div className="flex gap-2 pt-2">
                        {" "}
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => openControlDetail(control, false)}
                          data-testid={`button-view-grid-${control.id}`}
                        >
                          {" "}
                          <Eye className="h-4 w-4 mr-1" /> View
                        </Button>{" "}
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => openControlDetail(control, true)}
                          data-testid={`button-edit-grid-${control.id}`}
                        >
                          {" "}
                          <Edit className="h-4 w-4 mr-1" /> Edit
                        </Button>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>{" "}
        <TabsContent value="coverage" className="space-y-6 mt-4">
          {" "}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {" "}
            <Card data-testid="card-regulation-coverage">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg">Coverage by Regulation</CardTitle>{" "}
                <CardDescription>Implementation progress per regulation</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                {regulationCoverage.length > 0 ? (
                  regulationCoverage.map((reg) => (
                    <div
                      key={reg.regulation}
                      className="space-y-1"
                      data-testid={`coverage-${reg.regulation}`}
                    >
                      {" "}
                      <div className="flex items-center justify-between text-sm">
                        {" "}
                        <span className="font-medium">{reg.regulation}</span>{" "}
                        <span className="text-muted-foreground">
                          {" "}
                          {reg.implemented}/{reg.total} ({reg.percentage}%)
                        </span>{" "}
                      </div>{" "}
                      <Progress value={reg.percentage} className="h-2" />{" "}
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground text-center py-4">
                    No regulation mappings found
                  </p>
                )}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-top-controls">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg">Top Controls by Coverage</CardTitle>{" "}
                <CardDescription>Controls satisfying the most regulations</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                {topControls.length > 0 ? (
                  <div className="space-y-3">
                    {" "}
                    {topControls.map((control, idx) => {
                      const regCount = (control.regulatoryMappings as any[])?.length || 0;
                      return (
                        <div
                          key={control.id}
                          className="flex items-center justify-between p-2 rounded-md bg-muted/50"
                          data-testid={`top-control-${control.id}`}
                        >
                          {" "}
                          <div className="flex items-center gap-3">
                            {" "}
                            <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-medium">
                              {" "}
                              {idx + 1}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="font-medium text-sm">{control.controlName}</p>{" "}
                              <p className="text-xs text-muted-foreground font-mono">
                                {control.controlId}
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                          <Badge variant="secondary">
                            {" "}
                            <Star className="h-3 w-3 mr-1" /> {regCount} regulation
                            {regCount !== 1 ? "s" : ""}
                          </Badge>{" "}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-4">No controls available</p>
                )}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Dialog
        open={isDetailOpen}
        onOpenChange={(open) => {
          setIsDetailOpen(open);
          if (!open) setIsEditMode(false);
        }}
      >
        {" "}
        <DialogContent
          className="max-w-4xl max-h-[90vh] overflow-y-auto"
          data-testid="dialog-control-detail"
        >
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle> {isEditMode ? "Edit Control" : "Control Details"}</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              {selectedControl?.controlId} - {selectedControl?.controlName}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          {isEditMode ? (
            <Form {...form}>
              {" "}
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {" "}
                <ControlFormFields
                  form={form}
                  regulatoryFields={regulatoryFields}
                  isoFields={isoFields}
                  appendRegulatory={appendRegulatory}
                  removeRegulatory={removeRegulatory}
                  appendIso={appendIso}
                  removeIso={removeIso}
                />{" "}
                <DialogFooter>
                  {" "}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsDetailOpen(false);
                      setIsEditMode(false);
                    }}
                  >
                    {" "}
                    Cancel
                  </Button>{" "}
                  <Button
                    type="submit"
                    disabled={updateMutation.isPending}
                    data-testid="button-save-control"
                  >
                    {" "}
                    {updateMutation.isPending ? "Saving..." : "Save Changes"}
                  </Button>{" "}
                </DialogFooter>{" "}
              </form>{" "}
            </Form>
          ) : (
            selectedControl && (
              <ControlDetailView
                control={selectedControl}
                onEdit={() => {
                  openControlDetail(selectedControl, true);
                }}
              />
            )
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        {" "}
        <DialogContent
          className="max-w-4xl max-h-[90vh] overflow-y-auto"
          data-testid="dialog-create-control"
        >
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Create New Control</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Add a new enterprise control with regulatory and framework mappings
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...form}>
            {" "}
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {" "}
              <ControlFormFields
                form={form}
                regulatoryFields={regulatoryFields}
                isoFields={isoFields}
                appendRegulatory={appendRegulatory}
                removeRegulatory={removeRegulatory}
                appendIso={appendIso}
                removeIso={removeIso}
              />{" "}
              <DialogFooter>
                {" "}
                <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                  {" "}
                  Cancel
                </Button>{" "}
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  data-testid="button-create-submit"
                >
                  {" "}
                  {createMutation.isPending ? "Creating..." : "Create Control"}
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
          <CardDescription>Navigate to related control framework tools</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {" "}
            <RouterLink href="/audit-center">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-audit-center"
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">Audit Center</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    Manage audit engagements and findings
                  </p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </RouterLink>{" "}
            <RouterLink href="/evidence-library">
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
                    Browse and manage all collected compliance evidence
                  </p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </RouterLink>{" "}
            <RouterLink href="/sox-compliance">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-sox-compliance"
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">SOX Compliance</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    SOX control testing and reporting
                  </p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </RouterLink>{" "}
            <RouterLink href="/certification-tracking">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-certification-tracking"
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">Certification Tracking</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    Monitor certification status and renewals
                  </p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </RouterLink>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

function ControlFormFields({
  form,
  regulatoryFields,
  isoFields,
  appendRegulatory,
  removeRegulatory,
  appendIso,
  removeIso,
}: any) {
  return (
    <Tabs defaultValue="basic" className="w-full">
      {" "}
      <TabsList className="grid w-full grid-cols-4">
        {" "}
        <TabsTrigger value="basic">Basic Info</TabsTrigger>{" "}
        <TabsTrigger value="regulatory">Regulatory</TabsTrigger>{" "}
        <TabsTrigger value="frameworks">Frameworks</TabsTrigger>{" "}
        <TabsTrigger value="status">Status</TabsTrigger>{" "}
      </TabsList>{" "}
      <TabsContent value="basic" className="space-y-4 mt-4">
        {" "}
        <div className="grid grid-cols-2 gap-4">
          {" "}
          <FormField
            control={form.control}
            name="controlId"
            render={({ field }) => (
              <FormItem>
                {" "}
                <FormLabel>Control ID</FormLabel>{" "}
                <FormControl>
                  {" "}
                  <Input placeholder="CTRL-001" {...field} data-testid="input-control-id" />{" "}
                </FormControl>{" "}
                <FormMessage />{" "}
              </FormItem>
            )}
          />{" "}
          <FormField
            control={form.control}
            name="controlCategory"
            render={({ field }) => (
              <FormItem>
                {" "}
                <FormLabel>Category</FormLabel>{" "}
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  {" "}
                  <FormControl>
                    {" "}
                    <SelectTrigger data-testid="select-category">
                      {" "}
                      <SelectValue placeholder="Select category" />{" "}
                    </SelectTrigger>{" "}
                  </FormControl>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="technical">Technical</SelectItem>{" "}
                    <SelectItem value="organizational">Organizational</SelectItem>{" "}
                    <SelectItem value="physical">Physical</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
                <FormMessage />{" "}
              </FormItem>
            )}
          />{" "}
        </div>{" "}
        <FormField
          control={form.control}
          name="controlName"
          render={({ field }) => (
            <FormItem>
              {" "}
              <FormLabel>Control Name</FormLabel>{" "}
              <FormControl>
                {" "}
                <Input
                  placeholder="Data Encryption at Rest"
                  {...field}
                  data-testid="input-control-name"
                />{" "}
              </FormControl>{" "}
              <FormMessage />{" "}
            </FormItem>
          )}
        />{" "}
        <FormField
          control={form.control}
          name="controlDescription"
          render={({ field }) => (
            <FormItem>
              {" "}
              <FormLabel>Description</FormLabel>{" "}
              <FormControl>
                {" "}
                <Textarea
                  placeholder="Describe the control..."
                  {...field}
                  data-testid="input-description"
                />{" "}
              </FormControl>{" "}
              <FormMessage />{" "}
            </FormItem>
          )}
        />{" "}
        <FormField
          control={form.control}
          name="controlObjective"
          render={({ field }) => (
            <FormItem>
              {" "}
              <FormLabel>Objective</FormLabel>{" "}
              <FormControl>
                {" "}
                <Textarea
                  placeholder="What this control aims to achieve..."
                  {...field}
                  data-testid="input-objective"
                />{" "}
              </FormControl>{" "}
              <FormMessage />{" "}
            </FormItem>
          )}
        />{" "}
        <FormField
          control={form.control}
          name="implementationGuidance"
          render={({ field }) => (
            <FormItem>
              {" "}
              <FormLabel>Implementation Guidance</FormLabel>{" "}
              <FormControl>
                {" "}
                <Textarea
                  placeholder="Steps to implement this control..."
                  {...field}
                  data-testid="input-guidance"
                />{" "}
              </FormControl>{" "}
              <FormMessage />{" "}
            </FormItem>
          )}
        />{" "}
        <FormField
          control={form.control}
          name="testingProcedures"
          render={({ field }) => (
            <FormItem>
              {" "}
              <FormLabel>Testing Procedures</FormLabel>{" "}
              <FormControl>
                {" "}
                <Textarea
                  placeholder="How to test this control..."
                  {...field}
                  data-testid="input-testing"
                />{" "}
              </FormControl>{" "}
              <FormMessage />{" "}
            </FormItem>
          )}
        />{" "}
      </TabsContent>{" "}
      <TabsContent value="regulatory" className="space-y-4 mt-4">
        {" "}
        <div className="flex items-center justify-between">
          {" "}
          <h4 className="font-medium">Regulatory Mappings</h4>{" "}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              appendRegulatory({
                regulation: "",
                article: "",
                requirement: "",
                coverageLevel: "full",
              })
            }
            data-testid="button-add-regulatory"
          >
            {" "}
            <Plus className="h-4 w-4 mr-1" /> Add Mapping
          </Button>{" "}
        </div>{" "}
        {regulatoryFields.map((field: any, index: number) => (
          <div key={field.id} className="grid grid-cols-5 gap-2 items-end p-3 border rounded-md">
            {" "}
            <FormField
              control={form.control}
              name={`regulatoryMappings.${index}.regulation`}
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel className="text-xs">Regulation</FormLabel>{" "}
                  <Select onValueChange={field.onChange} value={field.value}>
                    {" "}
                    <FormControl>
                      {" "}
                      <SelectTrigger data-testid={`select-reg-${index}`}>
                        {" "}
                        <SelectValue placeholder="Select" />{" "}
                      </SelectTrigger>{" "}
                    </FormControl>{" "}
                    <SelectContent>
                      {" "}
                      {regulationsList.map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>{" "}
                  </Select>{" "}
                </FormItem>
              )}
            />{" "}
            <FormField
              control={form.control}
              name={`regulatoryMappings.${index}.article`}
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel className="text-xs">Article</FormLabel>{" "}
                  <FormControl>
                    {" "}
                    <Input
                      placeholder="Art. 32"
                      {...field}
                      data-testid={`input-article-${index}`}
                    />{" "}
                  </FormControl>{" "}
                </FormItem>
              )}
            />{" "}
            <FormField
              control={form.control}
              name={`regulatoryMappings.${index}.requirement`}
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel className="text-xs">Requirement</FormLabel>{" "}
                  <FormControl>
                    {" "}
                    <Input
                      placeholder="Security of processing"
                      {...field}
                      data-testid={`input-requirement-${index}`}
                    />{" "}
                  </FormControl>{" "}
                </FormItem>
              )}
            />{" "}
            <FormField
              control={form.control}
              name={`regulatoryMappings.${index}.coverageLevel`}
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel className="text-xs">Coverage</FormLabel>{" "}
                  <Select onValueChange={field.onChange} value={field.value}>
                    {" "}
                    <FormControl>
                      {" "}
                      <SelectTrigger data-testid={`select-coverage-${index}`}>
                        {" "}
                        <SelectValue placeholder="Level" />{" "}
                      </SelectTrigger>{" "}
                    </FormControl>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="full">Full</SelectItem>{" "}
                      <SelectItem value="partial">Partial</SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                </FormItem>
              )}
            />{" "}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => removeRegulatory(index)}
              data-testid={`button-remove-reg-${index}`}
            >
              {" "}
              <Trash2 className="h-4 w-4" />{" "}
            </Button>{" "}
          </div>
        ))}
        {regulatoryFields.length === 0 && (
          <p className="text-muted-foreground text-center py-4 text-sm">
            No regulatory mappings added yet
          </p>
        )}
      </TabsContent>{" "}
      <TabsContent value="frameworks" className="space-y-4 mt-4">
        {" "}
        <div className="flex items-center justify-between">
          {" "}
          <h4 className="font-medium">Framework Mappings (ISO/NIST)</h4>{" "}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => appendIso({ framework: "", controlRef: "", controlName: "" })}
            data-testid="button-add-framework"
          >
            {" "}
            <Plus className="h-4 w-4 mr-1" /> Add Mapping
          </Button>{" "}
        </div>{" "}
        {isoFields.map((field: any, index: number) => (
          <div key={field.id} className="grid grid-cols-4 gap-2 items-end p-3 border rounded-md">
            {" "}
            <FormField
              control={form.control}
              name={`isoMappings.${index}.framework`}
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel className="text-xs">Framework</FormLabel>{" "}
                  <Select onValueChange={field.onChange} value={field.value}>
                    {" "}
                    <FormControl>
                      {" "}
                      <SelectTrigger data-testid={`select-framework-${index}`}>
                        {" "}
                        <SelectValue placeholder="Select" />{" "}
                      </SelectTrigger>{" "}
                    </FormControl>{" "}
                    <SelectContent>
                      {" "}
                      {frameworksList.map((f) => (
                        <SelectItem key={f} value={f}>
                          {f}
                        </SelectItem>
                      ))}
                    </SelectContent>{" "}
                  </Select>{" "}
                </FormItem>
              )}
            />{" "}
            <FormField
              control={form.control}
              name={`isoMappings.${index}.controlRef`}
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel className="text-xs">Control Reference</FormLabel>{" "}
                  <FormControl>
                    {" "}
                    <Input
                      placeholder="A.10.1.1"
                      {...field}
                      data-testid={`input-ref-${index}`}
                    />{" "}
                  </FormControl>{" "}
                </FormItem>
              )}
            />{" "}
            <FormField
              control={form.control}
              name={`isoMappings.${index}.controlName`}
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel className="text-xs">Control Name</FormLabel>{" "}
                  <FormControl>
                    {" "}
                    <Input
                      placeholder="Cryptographic controls"
                      {...field}
                      data-testid={`input-ctrl-name-${index}`}
                    />{" "}
                  </FormControl>{" "}
                </FormItem>
              )}
            />{" "}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => removeIso(index)}
              data-testid={`button-remove-framework-${index}`}
            >
              {" "}
              <Trash2 className="h-4 w-4" />{" "}
            </Button>{" "}
          </div>
        ))}
        {isoFields.length === 0 && (
          <p className="text-muted-foreground text-center py-4 text-sm">
            No framework mappings added yet
          </p>
        )}
      </TabsContent>{" "}
      <TabsContent value="status" className="space-y-4 mt-4">
        {" "}
        <div className="grid grid-cols-2 gap-4">
          {" "}
          <FormField
            control={form.control}
            name="implementationStatus"
            render={({ field }) => (
              <FormItem>
                {" "}
                <FormLabel>Implementation Status</FormLabel>{" "}
                <Select onValueChange={field.onChange} value={field.value}>
                  {" "}
                  <FormControl>
                    {" "}
                    <SelectTrigger data-testid="select-impl-status">
                      {" "}
                      <SelectValue placeholder="Select status" />{" "}
                    </SelectTrigger>{" "}
                  </FormControl>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="not_started">Not Started</SelectItem>{" "}
                    <SelectItem value="in_progress">In Progress</SelectItem>{" "}
                    <SelectItem value="implemented">Implemented</SelectItem>{" "}
                    <SelectItem value="not_applicable">Not Applicable</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
                <FormMessage />{" "}
              </FormItem>
            )}
          />{" "}
          <FormField
            control={form.control}
            name="implementationDate"
            render={({ field }) => (
              <FormItem>
                {" "}
                <FormLabel>Implementation Date</FormLabel>{" "}
                <FormControl>
                  {" "}
                  <Input type="date" {...field} data-testid="input-impl-date" />{" "}
                </FormControl>{" "}
                <FormMessage />{" "}
              </FormItem>
            )}
          />{" "}
        </div>{" "}
        <FormField
          control={form.control}
          name="implementationEvidence"
          render={({ field }) => (
            <FormItem>
              {" "}
              <FormLabel>Implementation Evidence</FormLabel>{" "}
              <FormControl>
                {" "}
                <Textarea
                  placeholder="Links or description of evidence..."
                  {...field}
                  data-testid="input-evidence"
                />{" "}
              </FormControl>{" "}
              <FormMessage />{" "}
            </FormItem>
          )}
        />{" "}
        <div className="grid grid-cols-3 gap-4">
          {" "}
          <FormField
            control={form.control}
            name="effectivenessRating"
            render={({ field }) => (
              <FormItem>
                {" "}
                <FormLabel>Effectiveness Rating</FormLabel>{" "}
                <Select onValueChange={field.onChange} value={field.value}>
                  {" "}
                  <FormControl>
                    {" "}
                    <SelectTrigger data-testid="select-effectiveness">
                      {" "}
                      <SelectValue placeholder="Select rating" />{" "}
                    </SelectTrigger>{" "}
                  </FormControl>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="effective">Effective</SelectItem>{" "}
                    <SelectItem value="partially_effective">Partially Effective</SelectItem>{" "}
                    <SelectItem value="ineffective">Ineffective</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
                <FormMessage />{" "}
              </FormItem>
            )}
          />{" "}
          <FormField
            control={form.control}
            name="lastTestedDate"
            render={({ field }) => (
              <FormItem>
                {" "}
                <FormLabel>Last Tested Date</FormLabel>{" "}
                <FormControl>
                  {" "}
                  <Input type="date" {...field} data-testid="input-last-tested" />{" "}
                </FormControl>{" "}
                <FormMessage />{" "}
              </FormItem>
            )}
          />{" "}
          <FormField
            control={form.control}
            name="testingFrequency"
            render={({ field }) => (
              <FormItem>
                {" "}
                <FormLabel>Testing Frequency</FormLabel>{" "}
                <Select onValueChange={field.onChange} value={field.value}>
                  {" "}
                  <FormControl>
                    {" "}
                    <SelectTrigger data-testid="select-frequency">
                      {" "}
                      <SelectValue placeholder="Select frequency" />{" "}
                    </SelectTrigger>{" "}
                  </FormControl>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="quarterly">Quarterly</SelectItem>{" "}
                    <SelectItem value="semi-annual">Semi-Annual</SelectItem>{" "}
                    <SelectItem value="annual">Annual</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
                <FormMessage />{" "}
              </FormItem>
            )}
          />{" "}
        </div>{" "}
      </TabsContent>{" "}
    </Tabs>
  );
}

function ControlDetailView({
  control,
  onEdit,
}: {
  control: EnterpriseControl;
  onEdit: () => void;
}) {
  const regMappings = (control.regulatoryMappings as any[]) || [];
  const isoMappings = (control.isoMappings as any[]) || [];
  const category = categoryConfig[control.controlCategory || "technical"];
  const statusValue = (control.implementationStatus as ImplementationStatus) || "not_implemented";
  const statusVariant = getImplementationBadgeVariant(statusValue);
  const statusLabel = getImplementationLabel(statusValue);
  const effectivenessValue = control.effectivenessRating as ControlEffectiveness | null;
  const effectivenessVariant = effectivenessValue
    ? getControlEffectivenessBadgeVariant(effectivenessValue)
    : null;
  const effectivenessLabel = effectivenessValue
    ? getControlEffectivenessLabel(effectivenessValue)
    : null;
  const StatusIcon = statusIconMap[control.implementationStatus || "not_started"] || ShieldX;
  const CategoryIcon = category.icon;

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-start justify-between gap-4">
        {" "}
        <div className="flex gap-2">
          {" "}
          <Badge variant="outline" className={category.color}>
            {" "}
            <CategoryIcon className="h-3 w-3 mr-1" /> {category.label}
          </Badge>{" "}
          <Badge variant={statusVariant}>
            {" "}
            <StatusIcon className="h-3 w-3 mr-1" /> {statusLabel}
          </Badge>{" "}
          {regMappings.length > 0 && (
            <Badge variant="secondary" data-testid="badge-total-regulations">
              {" "}
              <Link className="h-3 w-3 mr-1" /> Satisfies {regMappings.length} regulation
              {regMappings.length !== 1 ? "s" : ""}
            </Badge>
          )}
        </div>{" "}
        <Button variant="outline" size="sm" onClick={onEdit} data-testid="button-edit-detail">
          {" "}
          <Edit className="h-4 w-4 mr-1" /> Edit
        </Button>{" "}
      </div>{" "}
      <div className="space-y-4">
        {" "}
        <div>
          {" "}
          <h4 className="text-sm font-medium text-muted-foreground">Description</h4>{" "}
          <p className="mt-1">{control.controlDescription || "No description provided"}</p>{" "}
        </div>{" "}
        {control.controlObjective && (
          <div>
            {" "}
            <h4 className="text-sm font-medium text-muted-foreground">Objective</h4>{" "}
            <p className="mt-1">{control.controlObjective}</p>{" "}
          </div>
        )}
        {control.implementationGuidance && (
          <div>
            {" "}
            <h4 className="text-sm font-medium text-muted-foreground">
              Implementation Guidance
            </h4>{" "}
            <p className="mt-1 whitespace-pre-wrap">{control.implementationGuidance}</p>{" "}
          </div>
        )}
        {control.testingProcedures && (
          <div>
            {" "}
            <h4 className="text-sm font-medium text-muted-foreground">Testing Procedures</h4>{" "}
            <p className="mt-1 whitespace-pre-wrap">{control.testingProcedures}</p>{" "}
          </div>
        )}
      </div>{" "}
      {regMappings.length > 0 && (
        <div className="space-y-3">
          {" "}
          <h4 className="font-medium">Regulatory Mappings</h4>{" "}
          <div className="border rounded-md overflow-hidden">
            {" "}
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Regulation</TableHead> <TableHead>Article</TableHead>{" "}
                  <TableHead>Requirement</TableHead> <TableHead>Coverage</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {regMappings.map((mapping, idx) => (
                  <TableRow key={idx} data-testid={`row-reg-mapping-${idx}`}>
                    {" "}
                    <TableCell className="font-medium">{mapping.regulation}</TableCell>{" "}
                    <TableCell className="font-mono text-sm">{mapping.article}</TableCell>{" "}
                    <TableCell>{mapping.requirement}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        variant={getCoverageLevelBadgeVariant(
                          mapping.coverageLevel as CoverageLevel,
                        )}
                      >
                        {" "}
                        {getCoverageLevelLabel(mapping.coverageLevel as CoverageLevel)}
                      </Badge>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))}
              </TableBody>{" "}
            </Table>{" "}
          </div>{" "}
        </div>
      )}
      {isoMappings.length > 0 && (
        <div className="space-y-3">
          {" "}
          <h4 className="font-medium">Framework Mappings</h4>{" "}
          <div className="border rounded-md overflow-hidden">
            {" "}
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Framework</TableHead> <TableHead>Control Reference</TableHead>{" "}
                  <TableHead>Control Name</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {isoMappings.map((mapping, idx) => (
                  <TableRow key={idx} data-testid={`row-iso-mapping-${idx}`}>
                    {" "}
                    <TableCell className="font-medium">{mapping.framework}</TableCell>{" "}
                    <TableCell className="font-mono text-sm">{mapping.controlRef}</TableCell>{" "}
                    <TableCell>{mapping.controlName}</TableCell>{" "}
                  </TableRow>
                ))}
              </TableBody>{" "}
            </Table>{" "}
          </div>{" "}
        </div>
      )}
      <div className="space-y-3">
        {" "}
        <h4 className="font-medium">Status Details</h4>{" "}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {" "}
          {control.implementationDate && (
            <div className="space-y-1">
              {" "}
              <p className="text-xs text-muted-foreground">Implementation Date</p>{" "}
              <p className="text-sm font-medium flex items-center gap-1">
                {" "}
                <Calendar className="h-3 w-3" />{" "}
                {format(new Date(control.implementationDate), "MMM d, yyyy")}
              </p>{" "}
            </div>
          )}
          {effectivenessValue && (
            <div className="space-y-1">
              {" "}
              <p className="text-xs text-muted-foreground">Effectiveness</p>{" "}
              <Badge variant={effectivenessVariant || "outline"}>
                {" "}
                {effectivenessLabel || "Not Tested"}
              </Badge>{" "}
            </div>
          )}
          {control.lastTestedDate && (
            <div className="space-y-1">
              {" "}
              <p className="text-xs text-muted-foreground">Last Tested</p>{" "}
              <p className="text-sm font-medium flex items-center gap-1">
                {" "}
                <Check className="h-3 w-3" />{" "}
                {format(new Date(control.lastTestedDate), "MMM d, yyyy")}
              </p>{" "}
            </div>
          )}
          <div className="space-y-1">
            {" "}
            <p className="text-xs text-muted-foreground">Testing Frequency</p>{" "}
            <p className="text-sm font-medium">
              {control.testingFrequency
                ? control.testingFrequency
                    .split("-")
                    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                    .join("-")
                : "Not assigned"}
            </p>{" "}
          </div>{" "}
        </div>{" "}
        {control.implementationEvidence && (
          <div>
            {" "}
            <p className="text-xs text-muted-foreground mb-1">Implementation Evidence</p>{" "}
            <p className="text-sm">{control.implementationEvidence}</p>{" "}
          </div>
        )}
      </div>{" "}
      {/* Related Resources Section - Deep Links Based on Regulatory Mappings */}
      {(() => {
        const uniqueRegulations = Array.from(new Set(regMappings.map((m) => m.regulation)));
        const allLinks: { name: string; path: string; type: string; regulation: string }[] = [];
        uniqueRegulations.forEach((reg) => {
          const deepLinks = regulationDeepLinks[reg];
          if (deepLinks) {
            deepLinks.links.forEach((link) => {
              if (!allLinks.some((l) => l.path === link.path)) {
                allLinks.push({ ...link, regulation: reg });
              }
            });
          }
        });

        if (allLinks.length === 0) return null;

        return (
          <div className="space-y-3">
            {" "}
            <h4 className="font-medium flex items-center gap-2">
              {" "}
              <BookOpen className="h-4 w-4" /> Related Resources
            </h4>{" "}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {" "}
              {allLinks.map((link, idx) => (
                <a
                  key={idx}
                  href={link.path}
                  className="flex items-center justify-between p-3 rounded-lg border bg-muted/30 hover-elevate group"
                  data-testid={`link-resource-${idx}`}
                >
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <FileCheck2 className="h-4 w-4 text-muted-foreground" />{" "}
                    <div>
                      {" "}
                      <p className="text-sm font-medium">{link.name}</p>{" "}
                      <p className="text-xs text-muted-foreground">
                        {link.type} for {link.regulation}
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <ExternalLink className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />{" "}
                </a>
              ))}
            </div>{" "}
          </div>
        );
      })()}
    </div>
  );
}
