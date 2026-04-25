import { useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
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
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import {
  Package,
  Plus,
  CalendarIcon,
  FileText,
  Download,
  Shield,
  ChevronDown,
  ChevronRight,
  Building2,
  FileSpreadsheet,
  Files,
  CheckCircle,
  Clock,
  AlertCircle,
  Send,
  FileCheck,
  ArrowRight,
} from "lucide-react";

interface EvidencePackage {
  id: string;
  name: string;
  framework: string;
  status: string;
  auditPeriodStart?: string;
  auditPeriodEnd?: string;
  auditorFirm?: string;
  completionPercentage: number;
  evidenceCount?: number;
  controlsIncluded?: string[];
  submittedAt?: string;
  createdAt: string;
  updatedAt?: string;
}

interface AuditControlMapping {
  id: string;
  framework: string;
  auditRequirement: string;
  auditRequirementTitle: string;
  rcsaControlIds: string[];
  evidenceTypes: string[];
  testingGuidance: string;
  big4Mapping?: {
    deloitte?: string;
    ey?: string;
    kpmg?: string;
    pwc?: string;
  };
}

const FRAMEWORKS = [
  { value: "soc2_type1", label: "SOC 2 Type I" },
  { value: "soc2_type2", label: "SOC 2 Type II" },
  { value: "iso27001", label: "ISO 27001" },
  { value: "iso27701", label: "ISO 27701" },
  { value: "pci_dss", label: "PCI-DSS" },
  { value: "hipaa", label: "HIPAA" },
  { value: "gdpr", label: "GDPR" },
  { value: "ccpa", label: "CCPA" },
];

const AUDITOR_TEMPLATES = [
  { value: "deloitte", label: "Deloitte" },
  { value: "ey", label: "EY" },
  { value: "kpmg", label: "KPMG" },
  { value: "pwc", label: "PwC" },
  { value: "generic", label: "Generic" },
];

const createPackageSchema = z.object({
  name: z.string().min(1, "Package name is required"),
  framework: z.string().min(1, "Framework is required"),
  auditPeriodStart: z.date({ required_error: "Start date is required" }),
  auditPeriodEnd: z.date({ required_error: "End date is required" }),
  auditorFirm: z.string().min(1, "Auditor firm is required"),
});

type CreatePackageForm = z.infer<typeof createPackageSchema>;

const getStatusBadgeVariant = (status: string) => {
  switch (status) {
    case "draft":
      return "secondary";
    case "in_progress":
    case "collecting":
    case "assembling":
      return "default";
    case "ready":
    case "reviewing":
    case "approved":
      return "outline";
    case "submitted":
      return "default";
    case "accepted":
      return "default";
    default:
      return "secondary";
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case "draft":
      return <FileText className="w-3 h-3" />;
    case "in_progress":
    case "collecting":
    case "assembling":
      return <Clock className="w-3 h-3" />;
    case "ready":
    case "reviewing":
    case "approved":
      return <CheckCircle className="w-3 h-3" />;
    case "submitted":
      return <Send className="w-3 h-3" />;
    case "accepted":
      return <FileCheck className="w-3 h-3" />;
    default:
      return <AlertCircle className="w-3 h-3" />;
  }
};

const getFrameworkLabel = (type: string) => {
  const framework = FRAMEWORKS.find((f) => f.value === type);
  return framework?.label || type?.toUpperCase().replace(/_/g, " ") || "Unknown";
};

function AuditorWorkspaceInner({ showHeader = true }: { showHeader?: boolean }) {
  const { toast } = useToast();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<EvidencePackage | null>(null);
  const [mappingsOpen, setMappingsOpen] = useState(false);
  const [selectedExportTemplate, setSelectedExportTemplate] = useState("generic");

  const form = useForm<CreatePackageForm>({
    resolver: zodResolver(createPackageSchema),
    defaultValues: {
      name: "",
      framework: "",
      auditorFirm: "",
    },
  });

  const {
    data: packagesData,
    isLoading: packagesLoading,
    isError: isErrorPackages,
  } = useQuery<{ packages: EvidencePackage[]; total: number }>({
    queryKey: ["/api/auditor/packages"],
  });

  const {
    data: mappingsData,
    isLoading: mappingsLoading,
    isError: isErrorMappings,
  } = useQuery<{ mappings: AuditControlMapping[]; total: number }>({
    queryKey: ["/api/auditor/mappings"],
    enabled: mappingsOpen,
  });

  const createPackageMutation = useMutation({
    mutationFn: async (data: CreatePackageForm) => {
      return apiRequest("POST", "/api/auditor/packages", {
        name: data.name,
        framework: data.framework,
        auditorFirm: data.auditorFirm,
        auditPeriodStart: data.auditPeriodStart.toISOString(),
        auditPeriodEnd: data.auditPeriodEnd.toISOString(),
      });
    },
    onSuccess: () => {
      toast({ title: "Evidence package created successfully" });
      setCreateDialogOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/auditor/packages"] });
    },
    onError: () => {
      toast({ title: "Failed to create package", variant: "destructive" });
    },
  });

  const exportMutation = useMutation({
    mutationFn: async (data: { packageId: string; format: string; template?: string }) => {
      return apiRequest("POST", "/api/auditor/exports", data);
    },
    onSuccess: (data) => {
      toast({
        title: "Export requested",
        description: `Export ID:${(data as any).exportId}. ETA:${(data as any).estimatedCompletionTime}`,
      });
    },
    onError: () => {
      toast({ title: "Failed to request export", variant: "destructive" });
    },
  });

  const onSubmit = (data: CreatePackageForm) => {
    createPackageMutation.mutate(data);
  };

  const handleExport = (packageId: string, format: string) => {
    exportMutation.mutate({
      packageId,
      format,
      template: format === "auditor_template" ? selectedExportTemplate : undefined,
    });
  };

  const packages = packagesData?.packages || [];
  const mappings = mappingsData?.mappings || [];

  const groupedMappings = mappings.reduce(
    (acc, mapping) => {
      if (!acc[mapping.framework]) {
        acc[mapping.framework] = [];
      }
      acc[mapping.framework].push(mapping);
      return acc;
    },
    {} as Record<string, AuditControlMapping[]>,
  );

  return (
    <div className={showHeader ? "p-6 space-y-6" : "space-y-6"}>
      {" "}
      {showHeader && (
        <div className="flex flex-col gap-2">
          {" "}
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            Auditor Workspace
          </h1>{" "}
          <p className="text-muted-foreground" data-testid="text-page-description">
            Prepare evidence packages and audits with
          </p>{" "}
        </div>
      )}
      <div className="flex flex-row items-center justify-between gap-4 flex-wrap">
        {" "}
        <h2 className="text-xl font-semibold">Evidence Packages</h2>{" "}
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          {" "}
          <DialogTrigger asChild>
            <Button data-testid="button-create-package">
              {" "}
              <Plus className="w-4 h-4 mr-2" /> Create New Package
            </Button>
          </DialogTrigger>{" "}
          <DialogContent className="sm:max-w-[500px]">
            {" "}
            <DialogHeader>
              {" "}
              <DialogTitle>Create Evidence Package</DialogTitle>{" "}
              <DialogDescription>
                {" "}
                Create a new evidence package for your audit preparation
              </DialogDescription>{" "}
            </DialogHeader>{" "}
            <Form {...form}>
              {" "}
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {" "}
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Package Name</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          placeholder="Q4 2024 SOC 2 Audit Package"
                          data-testid="input-package-name"
                          {...field}
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="framework"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Framework</FormLabel>{" "}
                      <Select onValueChange={field.onChange} value={field.value}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger data-testid="select-framework">
                            {" "}
                            <SelectValue placeholder="Select framework" />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          {FRAMEWORKS.map((fw) => (
                            <SelectItem key={fw.value} value={fw.value}>
                              {" "}
                              {fw.label}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <div className="grid grid-cols-2 gap-4">
                  {" "}
                  <FormField
                    control={form.control}
                    name="auditPeriodStart"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        {" "}
                        <FormLabel>Audit Period Start</FormLabel>{" "}
                        <Popover>
                          {" "}
                          <PopoverTrigger asChild>
                            <FormControl>
                              {" "}
                              <Button
                                variant="outline"
                                className={cn(
                                  "justify-start text-left font-normal",
                                  !field.value && "text-muted-foreground",
                                )}
                                data-testid="button-start-date"
                              >
                                {" "}
                                <CalendarIcon className="mr-2 h-4 w-4" />{" "}
                                {field.value ? format(field.value, "PPP") : "Pick a date"}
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
                  <FormField
                    control={form.control}
                    name="auditPeriodEnd"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        {" "}
                        <FormLabel>Audit Period End</FormLabel>{" "}
                        <Popover>
                          {" "}
                          <PopoverTrigger asChild>
                            <FormControl>
                              {" "}
                              <Button
                                variant="outline"
                                className={cn(
                                  "justify-start text-left font-normal",
                                  !field.value && "text-muted-foreground",
                                )}
                                data-testid="button-end-date"
                              >
                                {" "}
                                <CalendarIcon className="mr-2 h-4 w-4" />{" "}
                                {field.value ? format(field.value, "PPP") : "Pick a date"}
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
                <FormField
                  control={form.control}
                  name="auditorFirm"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Auditor Firm</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          placeholder="e.g., Deloitte, EY, KPMG, PwC"
                          data-testid="input-auditor-firm"
                          {...field}
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <DialogFooter>
                  {" "}
                  <Button
                    type="submit"
                    disabled={createPackageMutation.isPending}
                    data-testid="button-submit-package"
                  >
                    {" "}
                    {createPackageMutation.isPending ? "Creating..." : "Create Package"}
                  </Button>{" "}
                </DialogFooter>{" "}
              </form>{" "}
            </Form>{" "}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>{" "}
      {packagesLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {" "}
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              {" "}
              <CardHeader>
                {" "}
                <Skeleton className="h-5 w-3/4" /> <Skeleton className="h-4 w-1/2" />{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-3">
                {" "}
                <Skeleton className="h-4 w-full" /> <Skeleton className="h-4 w-2/3" />{" "}
                <Skeleton className="h-2 w-full" />{" "}
              </CardContent>{" "}
            </Card>
          ))}
        </div>
      ) : packages.length === 0 ? (
        <Card>
          {" "}
          <CardContent className="flex flex-col items-center justify-center py-12 gap-4">
            {" "}
            <Package className="w-12 h-12 text-muted-foreground" />{" "}
            <p className="text-muted-foreground">No evidence packages yet</p>{" "}
            <Button
              onClick={() => setCreateDialogOpen(true)}
              data-testid="button-create-first-package"
            >
              {" "}
              <Plus className="w-4 h-4 mr-2" /> Create Your First Package
            </Button>{" "}
          </CardContent>{" "}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {" "}
          {packages.map((pkg) => (
            <Card
              key={pkg.id}
              className="cursor-pointer hover-elevate"
              onClick={() => setSelectedPackage(pkg)}
              data-testid={`card-package-${pkg.id}`}
            >
              {" "}
              <CardHeader className="pb-2">
                {" "}
                <div className="flex flex-row items-start justify-between gap-2 flex-wrap">
                  {" "}
                  <CardTitle className="text-lg">{pkg.name}</CardTitle>{" "}
                  <Badge variant={getStatusBadgeVariant(pkg.status)} className="capitalize">
                    {" "}
                    {getStatusIcon(pkg.status)}
                    <span className="ml-1">
                      {(pkg.status || "unknown").replace(/_/g, " ")}
                    </span>{" "}
                  </Badge>{" "}
                </div>{" "}
                <CardDescription className="flex flex-row items-center gap-2 flex-wrap">
                  {" "}
                  <Badge variant="outline" className="text-xs">
                    {" "}
                    <Shield className="w-3 h-3 mr-1" /> {getFrameworkLabel(pkg.framework)}
                  </Badge>{" "}
                </CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-3">
                {" "}
                {pkg.auditPeriodStart && pkg.auditPeriodEnd && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    {" "}
                    <CalendarIcon className="w-4 h-4" />{" "}
                    <span>
                      {" "}
                      {format(new Date(pkg.auditPeriodStart), "MMM d, yyyy")} -{" "}
                      {format(new Date(pkg.auditPeriodEnd), "MMM d, yyyy")}
                    </span>{" "}
                  </div>
                )}
                {pkg.auditorFirm && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    {" "}
                    <Building2 className="w-4 h-4" /> <span>{pkg.auditorFirm}</span>{" "}
                  </div>
                )}
                <div className="space-y-1">
                  {" "}
                  <div className="flex justify-between text-sm">
                    {" "}
                    <span className="text-muted-foreground">Completion</span>{" "}
                    <span className="font-medium">{pkg.completionPercentage}%</span>{" "}
                  </div>{" "}
                  <Progress value={pkg.completionPercentage} className="h-2" />{" "}
                </div>{" "}
                <div className="flex flex-row items-center gap-4 text-sm text-muted-foreground flex-wrap">
                  {" "}
                  <div className="flex items-center gap-1">
                    {" "}
                    <Files className="w-4 h-4" />{" "}
                    <span>{pkg.evidenceCount || 0} evidence items</span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-1">
                    {" "}
                    <Shield className="w-4 h-4" />{" "}
                    <span>{(pkg.controlsIncluded || []).length} controls</span>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>
          ))}
        </div>
      )}
      {selectedPackage && (
        <Card className="mt-6">
          {" "}
          <CardHeader>
            {" "}
            <div className="flex flex-row items-start justify-between gap-4 flex-wrap">
              {" "}
              <div>
                {" "}
                <CardTitle>{selectedPackage.name}</CardTitle>{" "}
                <CardDescription>Export options for this evidence package</CardDescription>{" "}
              </div>{" "}
              <Button variant="ghost" size="sm" onClick={() => setSelectedPackage(null)}>
                {" "}
                Close
              </Button>{" "}
            </div>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <h3 className="font-semibold mb-4">Export Actions</h3>{" "}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {" "}
              <Card className="hover-elevate">
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="flex flex-col items-center gap-3">
                    {" "}
                    <FileText className="w-10 h-10 text-muted-foreground" />{" "}
                    <span className="font-medium">PDF Report</span>{" "}
                    <Button
                      onClick={() => handleExport(selectedPackage.id, "pdf")}
                      disabled={exportMutation.isPending}
                      data-testid="button-export-pdf"
                    >
                      {" "}
                      <Download className="w-4 h-4 mr-2" /> Export PDF
                    </Button>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="hover-elevate">
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="flex flex-col items-center gap-3">
                    {" "}
                    <FileSpreadsheet className="w-10 h-10 text-muted-foreground" />{" "}
                    <span className="font-medium">Excel Workbook</span>{" "}
                    <Button
                      onClick={() => handleExport(selectedPackage.id, "excel")}
                      disabled={exportMutation.isPending}
                      data-testid="button-export-excel"
                    >
                      {" "}
                      <Download className="w-4 h-4 mr-2" /> Export Excel
                    </Button>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="hover-elevate">
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="flex flex-col items-center gap-3">
                    {" "}
                    <Building2 className="w-10 h-10 text-muted-foreground" />{" "}
                    <span className="font-medium">Auditor Template</span>{" "}
                    <Select
                      value={selectedExportTemplate}
                      onValueChange={setSelectedExportTemplate}
                    >
                      {" "}
                      <SelectTrigger className="w-full" data-testid="select-export-template">
                        {" "}
                        <SelectValue />{" "}
                      </SelectTrigger>{" "}
                      <SelectContent>
                        {" "}
                        {AUDITOR_TEMPLATES.map((t) => (
                          <SelectItem key={t.value} value={t.value}>
                            {" "}
                            {t.label}
                          </SelectItem>
                        ))}
                      </SelectContent>{" "}
                    </Select>{" "}
                    <Button
                      onClick={() => handleExport(selectedPackage.id, "auditor_template")}
                      disabled={exportMutation.isPending}
                      data-testid="button-export-template"
                    >
                      {" "}
                      <Download className="w-4 h-4 mr-2" /> Export Template
                    </Button>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      )}
      <Collapsible open={mappingsOpen} onOpenChange={setMappingsOpen} className="mt-6">
        {" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CollapsibleTrigger asChild>
              <div className="flex flex-row items-center justify-between cursor-pointer gap-4">
                {" "}
                <div>
                  {" "}
                  <CardTitle className="text-lg">Audit Control Mappings Reference</CardTitle>{" "}
                  <CardDescription>
                    Control mappings for various compliance frameworks
                  </CardDescription>{" "}
                </div>{" "}
                <Button
                  variant="ghost"
                  size="icon"
                  data-testid="button-toggle-mappings"
                  aria-label="Next"
                >
                  {" "}
                  {mappingsOpen ? (
                    <ChevronDown className="w-5 h-5" />
                  ) : (
                    <ChevronRight className="w-5 h-5" />
                  )}
                </Button>{" "}
              </div>
            </CollapsibleTrigger>{" "}
          </CardHeader>{" "}
          <CollapsibleContent>
            {" "}
            <CardContent>
              {" "}
              {mappingsLoading ? (
                <div className="space-y-4">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="space-y-2">
                      {" "}
                      <Skeleton className="h-5 w-1/4" /> <Skeleton className="h-4 w-full" />{" "}
                      <Skeleton className="h-4 w-3/4" />{" "}
                    </div>
                  ))}
                </div>
              ) : Object.keys(groupedMappings).length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No control mappings available
                </p>
              ) : (
                <Accordion type="multiple" className="w-full">
                  {" "}
                  {Object.entries(groupedMappings).map(([framework, frameworkMappings]) => (
                    <AccordionItem key={framework} value={framework}>
                      {" "}
                      <AccordionTrigger data-testid={`accordion-framework-${framework}`}>
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          <Shield className="w-4 h-4" />{" "}
                          <span className="font-medium">{framework}</span>{" "}
                          <Badge variant="secondary" className="ml-2">
                            {" "}
                            {frameworkMappings.length} controls
                          </Badge>{" "}
                        </div>
                      </AccordionTrigger>{" "}
                      <AccordionContent>
                        {" "}
                        <div className="space-y-4 pl-6">
                          {" "}
                          {frameworkMappings.map((mapping) => (
                            <Card key={mapping.id} data-testid={`card-mapping-${mapping.id}`}>
                              {" "}
                              <CardHeader className="py-3">
                                {" "}
                                <div className="flex flex-row items-start justify-between gap-2 flex-wrap">
                                  {" "}
                                  <div>
                                    {" "}
                                    <CardTitle className="text-sm font-medium">
                                      {" "}
                                      {mapping.auditRequirement}: {mapping.auditRequirementTitle}
                                    </CardTitle>{" "}
                                  </div>{" "}
                                </div>{" "}
                              </CardHeader>{" "}
                              <CardContent className="pt-0 space-y-3">
                                {" "}
                                <div>
                                  {" "}
                                  <span className="text-xs text-muted-foreground font-medium">
                                    RCSA Control IDs:
                                  </span>{" "}
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {" "}
                                    {mapping.rcsaControlIds.map((id) => (
                                      <Badge key={id} variant="outline" className="text-xs">
                                        {" "}
                                        {id}
                                      </Badge>
                                    ))}
                                  </div>{" "}
                                </div>{" "}
                                <div>
                                  {" "}
                                  <span className="text-xs text-muted-foreground font-medium">
                                    Evidence Types:
                                  </span>{" "}
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {" "}
                                    {mapping.evidenceTypes.map((type) => (
                                      <Badge
                                        key={type}
                                        variant="secondary"
                                        className="text-xs capitalize"
                                      >
                                        {" "}
                                        {type.replace(/_/g, " ")}
                                      </Badge>
                                    ))}
                                  </div>{" "}
                                </div>{" "}
                                {mapping.testingGuidance && (
                                  <Collapsible>
                                    {" "}
                                    <CollapsibleTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="p-0 h-auto text-xs text-muted-foreground"
                                      >
                                        {" "}
                                        <ChevronRight className="w-3 h-3 mr-1" /> View Testing
                                        Guidance
                                      </Button>
                                    </CollapsibleTrigger>{" "}
                                    <CollapsibleContent>
                                      {" "}
                                      <p className="text-sm mt-2 p-3 bg-muted rounded-md">
                                        {" "}
                                        {mapping.testingGuidance}
                                      </p>{" "}
                                    </CollapsibleContent>{" "}
                                  </Collapsible>
                                )}
                                {mapping.big4Mapping && (
                                  <div className="pt-2 border-t">
                                    {" "}
                                    <span className="text-xs text-muted-foreground font-medium">
                                      Big 4 Mappings:
                                    </span>{" "}
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
                                      {" "}
                                      {mapping.big4Mapping.deloitte && (
                                        <div className="text-xs">
                                          {" "}
                                          <span className="font-medium">Deloitte:</span>{" "}
                                          <span className="text-muted-foreground">
                                            {mapping.big4Mapping.deloitte}
                                          </span>{" "}
                                        </div>
                                      )}
                                      {mapping.big4Mapping.ey && (
                                        <div className="text-xs">
                                          {" "}
                                          <span className="font-medium">EY:</span>{" "}
                                          <span className="text-muted-foreground">
                                            {mapping.big4Mapping.ey}
                                          </span>{" "}
                                        </div>
                                      )}
                                      {mapping.big4Mapping.kpmg && (
                                        <div className="text-xs">
                                          {" "}
                                          <span className="font-medium">KPMG:</span>{" "}
                                          <span className="text-muted-foreground">
                                            {mapping.big4Mapping.kpmg}
                                          </span>{" "}
                                        </div>
                                      )}
                                      {mapping.big4Mapping.pwc && (
                                        <div className="text-xs">
                                          {" "}
                                          <span className="font-medium">PwC:</span>{" "}
                                          <span className="text-muted-foreground">
                                            {mapping.big4Mapping.pwc}
                                          </span>{" "}
                                        </div>
                                      )}
                                    </div>{" "}
                                  </div>
                                )}
                              </CardContent>{" "}
                            </Card>
                          ))}
                        </div>{" "}
                      </AccordionContent>{" "}
                    </AccordionItem>
                  ))}
                </Accordion>
              )}
            </CardContent>{" "}
          </CollapsibleContent>{" "}
        </Card>{" "}
      </Collapsible>{" "}
      {/* Related Tools */}
      <Card className="mt-6">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg">Related Tools</CardTitle>{" "}
          <CardDescription>Navigate to related audit and compliance tools</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {" "}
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
                    Browse and manage all collected compliance evidence in one place
                  </p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/audit-center">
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
                    Track audit activity, findings, and remediation deadlines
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
                    Map controls across frameworks and track implementation status
                  </p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/certification-tracking">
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
                    Monitor certification status, renewal dates, and compliance coverage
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

export function AuditorWorkspaceContent() {
  return <AuditorWorkspaceInner showHeader={false} />;
}

export default function AuditorWorkspace() {
  return <AuditorWorkspaceInner />;
}
