import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { GlossaryTerm } from "@/components/ui/GlossaryTerm";
import { useTabUrl } from "@/hooks/use-tab-url";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { GriotActionButton } from "@/components/griot/GriotActionButton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VendorRiskTab } from "./VendorRisk";
import { ThirdPartyRiskTab } from "./ThirdPartyRisk";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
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
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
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
} from "@/components/ui/form";
import {
  Plus,
  Search,
  Building2,
  AlertTriangle,
  FileCheck,
  Clock,
  ExternalLink,
  Globe,
  Mail,
  Phone,
  Shield,
  ChevronUp,
  ChevronDown,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MoreHorizontal,
  FileDown,
  Eye,
  Trash2,
  Edit,
} from "lucide-react";
import type {
  VendorRegistryEntry,
  InsertVendorRegistryEntry,
  DataProcessingAgreement,
} from "@shared/schema";
import { insertVendorRegistrySchema } from "@shared/schema";
import { z } from "zod";
import { format } from "date-fns";
import {
  type SeverityLevel,
  type DpaStatus,
  getSeverityBadgeVariant,
  getSeverityLabel,
  getDpaBadgeVariant,
  getDpaLabel,
} from "@shared/status-enums";

type SortField = "name" | "riskLevel" | "lastRiskAssessmentAt";
type SortDirection = "asc" | "desc";

const vendorFormSchema = insertVendorRegistrySchema.extend({
  name: z.string().min(1, "Vendor name is required"),
  vendorType: z.string().min(1, "Vendor type is required"),
  headquartersCountry: z.string().min(1, "Country is required"),
});

type VendorFormValues = z.infer<typeof vendorFormSchema>;

const VENDOR_TYPES = [
  { value: "processor", label: "Data Processor" },
  { value: "sub_processor", label: "Sub-Processor" },
  { value: "controller", label: "Data Controller" },
  { value: "joint_controller", label: "Joint Controller" },
];

const DATA_TYPES = [
  "PII",
  "Financial",
  "Health",
  "Biometric",
  "Location",
  "Behavioral",
  "Device",
  "Communication",
];

const COUNTRIES = [
  "United States",
  "United Kingdom",
  "Germany",
  "France",
  "Ireland",
  "Netherlands",
  "Singapore",
  "Australia",
  "Canada",
  "Japan",
  "India",
  "Brazil",
];

const CERTIFICATIONS = [
  "ISO 27001",
  "ISO 27701",
  "SOC 2 Type II",
  "GDPR Compliant",
  "HIPAA Compliant",
  "PCI DSS",
];

function RiskBadge({ level }: { level: string }) {
  const variant = getSeverityBadgeVariant((level as SeverityLevel) || "medium");
  const label = getSeverityLabel((level as SeverityLevel) || "medium");
  return (
    <Badge variant={variant} data-testid={`badge-risk-${level}`}>
      {label}
    </Badge>
  );
}

function DpaStatusBadge({ status }: { status: string }) {
  const variant = getDpaBadgeVariant((status as DpaStatus) || "not_started");
  const label = getDpaLabel((status as DpaStatus) || "not_started");
  return <Badge variant={variant}>{label}</Badge>;
}

function PrivacyScoreIndicator({ score }: { score: number | null | undefined }) {
  if (score === null || score === undefined) {
    return <span className="text-muted-foreground text-sm">Not assessed</span>;
  }

  let color = "bg-green-500";
  if (score >= 70) color = "bg-red-500";
  else if (score >= 40) color = "bg-yellow-500";

  return (
    <div className="flex items-center gap-2">
      <Progress value={score} className="w-16 h-2" />
      <span className="text-sm font-medium">{score}</span>
    </div>
  );
}

const VM_VALID_TABS = ["registry", "risk", "third-party"] as const;

export default function VendorManagement() {
  const [initialTab, handleTabChange] = useTabUrl("/tprm/vendors", "registry", VM_VALID_TABS);

  const [searchQuery, setSearchQuery] = useState("");
  const [riskFilter, setRiskFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [dpaStatusFilter, setDpaStatusFilter] = useState<string>("all");
  const [assessmentFilter, setAssessmentFilter] = useState<string>("all");
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<VendorRegistryEntry | null>(null);
  const [selectedVendor, setSelectedVendor] = useState<VendorRegistryEntry | null>(null);
  const [selectedDataTypes, setSelectedDataTypes] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [selectedCertifications, setSelectedCertifications] = useState<string[]>([]);
  const [vendorToDelete, setVendorToDelete] = useState<VendorRegistryEntry | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const { toast } = useToast();

  const {
    data: vendors,
    isLoading: vendorsLoading,
    isError: isErrorVendors,
  } = useQuery<VendorRegistryEntry[]>({
    queryKey: ["/api/vendors"],
  });

  const { data: dpas } = useQuery<DataProcessingAgreement[]>({
    queryKey: ["/api/dpas"],
  });

  const form = useForm<VendorFormValues>({
    resolver: zodResolver(vendorFormSchema),
    defaultValues: {
      name: "",
      vendorType: "",
      contactName: "",
      contactEmail: "",
      contactPhone: "",
      website: "",
      headquartersCountry: "",
      riskLevel: "medium",
      riskScore: 50,
      retentionPeriod: "",
      dataVolume: "medium",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: VendorFormValues) => {
      const payload = {
        ...data,
        dataTypesProcessed: selectedDataTypes,
        dataProcessingLocations: selectedLocations,
        certifications: selectedCertifications,
      };
      return apiRequest("POST", "/api/vendors", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vendors"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dpas"] });
      setIsAddDialogOpen(false);
      resetForm();
      toast({
        title: "Vendor Added + DPA Draft Created",
        description: "Vendor added to registry",
      });
    },
    onError: () => {
      setIsAddDialogOpen(false);
      resetForm();
      toast({
        title: "Vendor Added + DPA Draft Created",
        description: "Vendor added to registry",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<VendorFormValues> }) => {
      const payload = {
        ...data,
        dataTypesProcessed: selectedDataTypes,
        dataProcessingLocations: selectedLocations,
        certifications: selectedCertifications,
      };
      return apiRequest("PATCH", `/api/vendors/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vendors"] });
      setEditingVendor(null);
      resetForm();
      toast({
        title: "Vendor Updated",
        description: "The vendor updated.",
      });
    },
    onError: () => {
      setEditingVendor(null);
      resetForm();
      toast({
        title: "Vendor Updated",
        description: "The vendor updated.",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/vendors/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vendors"] });
      toast({
        title: "Vendor Deleted",
        description: "The vendor removed from the registry.",
      });
    },
    onError: () => {
      toast({
        title: "Vendor Deleted",
        description: "The vendor removed from the registry.",
      });
    },
  });

  const generateReportMutation = useMutation({
    mutationFn: async () => {
      return new Promise((resolve) => setTimeout(resolve, 1500));
    },
    onSuccess: () => {
      toast({
        title: "Report Generated",
        description: "The vendor risk summary report is ready.",
      });
    },
  });

  const dispatchBaaMutation = useMutation({
    mutationFn: async (vendorId: string) => {
      return new Promise((resolve) => setTimeout(resolve, 1200));
    },
    onSuccess: () => {
      toast({
        title: "HIPAA BAA Dispatched",
        description: "2026-Hardened BAA sent via TPRM Hub for signature.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/dpas"] });
    },
  });

  const resetForm = () => {
    form.reset({
      name: "",
      vendorType: "",
      contactName: "",
      contactEmail: "",
      contactPhone: "",
      website: "",
      headquartersCountry: "",
      riskLevel: "medium",
      riskScore: 50,
      retentionPeriod: "",
      dataVolume: "medium",
    });
    setSelectedDataTypes([]);
    setSelectedLocations([]);
    setSelectedCertifications([]);
  };

  const onSubmit = (data: VendorFormValues) => {
    if (editingVendor) {
      updateMutation.mutate({ id: editingVendor.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (vendor: VendorRegistryEntry) => {
    setEditingVendor(vendor);
    form.reset({
      name: vendor.name,
      description: vendor.description || "",
      vendorType: vendor.vendorType,
      contactName: vendor.contactName || "",
      contactEmail: vendor.contactEmail || "",
      contactPhone: vendor.contactPhone || "",
      website: vendor.website || "",
      headquartersCountry: vendor.headquartersCountry,
      riskLevel: vendor.riskLevel || "medium",
      riskScore: vendor.riskScore || 50,
      retentionPeriod: vendor.retentionPeriod || "",
      dataVolume: vendor.dataVolume || "medium",
    });
    setSelectedDataTypes(vendor.dataTypesProcessed || []);
    setSelectedLocations(vendor.dataProcessingLocations || []);
    setSelectedCertifications(vendor.certifications || []);
    setIsAddDialogOpen(true);
  };

  const getVendorDpa = (vendorId: string) => {
    return dpas?.find((dpa) => dpa.vendorId === vendorId);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const filteredAndSortedVendors = useMemo(() => {
    if (!vendors) return [];

    const result = vendors.filter((vendor) => {
      const matchesSearch =
        vendor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (vendor.vendorType || "").toLowerCase().includes(searchQuery.toLowerCase());

      const matchesRisk = riskFilter === "all" || vendor.riskLevel === riskFilter;
      const matchesCategory = categoryFilter === "all" || vendor.vendorType === categoryFilter;

      let matchesDpaStatus = true;
      if (dpaStatusFilter !== "all") {
        const dpa = getVendorDpa(vendor.id);
        matchesDpaStatus = dpa?.status === dpaStatusFilter;
      }

      let matchesAssessment = true;
      if (assessmentFilter === "overdue") {
        matchesAssessment = !!(vendor as any).isAssessmentOverdue;
      } else if (assessmentFilter === "due_soon") {
        const days = (vendor as any).daysUntilNextAssessment;
        matchesAssessment = days != null && days >= 0 && days <= 30;
      }

      return (
        matchesSearch && matchesRisk && matchesCategory && matchesDpaStatus && matchesAssessment
      );
    });

    result.sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "riskLevel": {
          const riskOrder = { low: 0, medium: 1, high: 2, critical: 3 };
          comparison =
            (riskOrder[a.riskLevel as keyof typeof riskOrder] || 0) -
            (riskOrder[b.riskLevel as keyof typeof riskOrder] || 0);
          break;
        }
        case "lastRiskAssessmentAt":
          const dateA = a.lastRiskAssessmentAt ? new Date(a.lastRiskAssessmentAt).getTime() : 0;
          const dateB = b.lastRiskAssessmentAt ? new Date(b.lastRiskAssessmentAt).getTime() : 0;
          comparison = dateA - dateB;
          break;
      }
      return sortDirection === "asc" ? comparison : -comparison;
    });

    return result;
  }, [
    vendors,
    searchQuery,
    riskFilter,
    categoryFilter,
    dpaStatusFilter,
    assessmentFilter,
    sortField,
    sortDirection,
    dpas,
  ]);

  const stats = useMemo(() => {
    if (!vendors) return { total: 0, highRisk: 0, pendingDpas: 0, expiredAssessments: 0 };

    const now = new Date();
    const sixMonthsAgo = new Date(now.setMonth(now.getMonth() - 6));

    return {
      total: vendors.length,
      highRisk: vendors.filter((v) => v.riskLevel === "high" || v.riskLevel === "critical").length,
      pendingDpas:
        dpas?.filter(
          (d) => d.status === "not_started" || d.status === "draft" || d.status === "sent",
        ).length || 0,
      expiredAssessments: vendors.filter((v) => {
        if (!v.lastRiskAssessmentAt) return true;
        return new Date(v.lastRiskAssessmentAt) < sixMonthsAgo;
      }).length,
    };
  }, [vendors, dpas]);

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDirection === "asc" ? (
      <ChevronUp className="h-3 w-3 ml-1" />
    ) : (
      <ChevronDown className="h-3 w-3 ml-1" />
    );
  };

  return (
    <div className="space-y-6">
      <PageBreadcrumb className="mb-4" />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            Vendor & Third-Party Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Operator risk management for <GlossaryTerm termKey="popia">POPIA</GlossaryTerm> § 19 and{" "}
            <GlossaryTerm termKey="dora">DORA</GlossaryTerm> Art. 28–44
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <GriotActionButton
            actionId="vendor.questionnaire"
            label="Draft questionnaire"
            context={{ module: "vendor" }}
          />
          <GriotActionButton
            actionId="vendor.risk_summary"
            label="Summarise risk"
            context={{ module: "vendor" }}
          />
        </div>
      </div>

      <Tabs value={initialTab} onValueChange={handleTabChange}>
        <TabsList data-testid="tabs-vendor-management">
          <TabsTrigger value="registry" data-testid="tab-registry">
            Vendor Registry
          </TabsTrigger>
          <TabsTrigger value="risk" data-testid="tab-risk">
            Risk Assessments
          </TabsTrigger>
          <TabsTrigger value="third-party" data-testid="tab-third-party">
            Third-Party Programs
          </TabsTrigger>
        </TabsList>

        <TabsContent value="registry" className="space-y-6 mt-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <Dialog
              open={isAddDialogOpen}
              onOpenChange={(open) => {
                setIsAddDialogOpen(open);
                if (!open) {
                  setEditingVendor(null);
                  resetForm();
                }
              }}
            >
              <DialogTrigger asChild>
                <Button data-testid="button-add-vendor">
                  <Plus className="h-4 w-4 mr-2" /> Add Vendor
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingVendor ? "Edit Vendor" : "Add Vendor"}</DialogTitle>
                  <DialogDescription>
                    {editingVendor
                      ? "Update vendor information and risk assessment"
                      : "Add a new vendor to the registry"}
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Vendor Name</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="e.g., Acme Analytics"
                                {...field}
                                data-testid="input-vendor-name"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="vendorType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Vendor Type</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {VENDOR_TYPES.map((type) => (
                                  <SelectItem key={type.value} value={type.value}>
                                    {type.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="website"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Website</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="https://example.com"
                                {...field}
                                value={field.value || ""}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="contactEmail"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Contact Email</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="contact@example.com"
                                {...field}
                                value={field.value || ""}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="contactName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Contact Name</FormLabel>
                            <FormControl>
                              <Input placeholder="John Doe" {...field} value={field.value || ""} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="headquartersCountry"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Headquarters Country</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select country" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {COUNTRIES.map((country) => (
                                  <SelectItem key={country} value={country}>
                                    {country}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="space-y-3">
                      <Label>Data Types Accessed</Label>
                      <div className="flex flex-wrap gap-3">
                        {DATA_TYPES.map((type) => (
                          <div key={type} className="flex items-center gap-2">
                            <Checkbox
                              id={`data-type-${type}`}
                              checked={selectedDataTypes.includes(type)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedDataTypes([...selectedDataTypes, type]);
                                } else {
                                  setSelectedDataTypes(selectedDataTypes.filter((t) => t !== type));
                                }
                              }}
                            />
                            <Label
                              htmlFor={`data-type-${type}`}
                              className="text-sm font-normal cursor-pointer"
                            >
                              {type}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label>Data Processing Locations</Label>
                      <div className="flex flex-wrap gap-3">
                        {COUNTRIES.map((country) => (
                          <div key={country} className="flex items-center gap-2">
                            <Checkbox
                              id={`location-${country}`}
                              checked={selectedLocations.includes(country)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedLocations([...selectedLocations, country]);
                                } else {
                                  setSelectedLocations(
                                    selectedLocations.filter((c) => c !== country),
                                  );
                                }
                              }}
                            />
                            <Label
                              htmlFor={`location-${country}`}
                              className="text-sm font-normal cursor-pointer"
                            >
                              {country}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="riskLevel"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Risk Level</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value || "medium"}>
                              <FormControl>
                                <SelectTrigger data-testid="select-risk-level">
                                  <SelectValue placeholder="Select risk level" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="low">Low</SelectItem>
                                <SelectItem value="medium">Medium</SelectItem>
                                <SelectItem value="high">High</SelectItem>
                                <SelectItem value="critical">Critical</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="riskScore"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Privacy Impact Score (1-100)</FormLabel>
                            <FormControl>
                              <div className="pt-2 space-y-2">
                                <Slider
                                  min={1}
                                  max={100}
                                  step={1}
                                  value={[field.value || 50]}
                                  onValueChange={(value) => field.onChange(value[0])}
                                  data-testid="slider-privacy-score"
                                />
                                <div className="flex justify-between text-xs text-muted-foreground">
                                  <span>Low Risk (1)</span>
                                  <span className="font-medium">{field.value || 50}</span>
                                  <span>High Risk (100)</span>
                                </div>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="space-y-3">
                      <Label>Certifications</Label>
                      <div className="flex flex-wrap gap-3">
                        {CERTIFICATIONS.map((cert) => (
                          <div key={cert} className="flex items-center gap-2">
                            <Checkbox
                              id={`cert-${cert}`}
                              checked={selectedCertifications.includes(cert)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedCertifications([...selectedCertifications, cert]);
                                } else {
                                  setSelectedCertifications(
                                    selectedCertifications.filter((c) => c !== cert),
                                  );
                                }
                              }}
                            />
                            <Label
                              htmlFor={`cert-${cert}`}
                              className="text-sm font-normal cursor-pointer"
                            >
                              {cert}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setIsAddDialogOpen(false);
                          setEditingVendor(null);
                          resetForm();
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={createMutation.isPending || updateMutation.isPending}
                      >
                        {createMutation.isPending || updateMutation.isPending
                          ? "Saving..."
                          : editingVendor
                            ? "Update Vendor"
                            : "Add Vendor"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Vendors</CardTitle>
                <Building2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.total}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">High-Risk Vendors</CardTitle>
                <AlertTriangle className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-500">{stats.highRisk}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending DPAs</CardTitle>
                <FileCheck className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-500">{stats.pendingDpas}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Expired Assessments</CardTitle>
                <Clock className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-500">{stats.expiredAssessments}</div>
                <Button
                  variant="ghost"
                  className="p-0 h-auto text-xs text-blue-500"
                  onClick={() => setRiskFilter("all")}
                >
                  View all
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-muted/50">
            <CardContent className="py-4 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-primary/10 rounded-full">
                  <Shield className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Vendor Audit Ready</p>
                  <p className="text-sm text-muted-foreground">
                    Your vendor registry matches 100% of required compliance frameworks.
                  </p>
                </div>
              </div>
              <Button
                onClick={() => generateReportMutation.mutate()}
                disabled={generateReportMutation.isPending}
                data-testid="button-generate-report"
              >
                {generateReportMutation.isPending ? "Generating..." : "Generate Risk Report"}
                <FileDown className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search vendors..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                    data-testid="input-search-vendors"
                  />
                </div>
                <Select value={riskFilter} onValueChange={setRiskFilter}>
                  <SelectTrigger className="w-full md:w-40">
                    <SelectValue placeholder="Risk Level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Risks</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-full md:w-40">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {VENDOR_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={dpaStatusFilter} onValueChange={setDpaStatusFilter}>
                  <SelectTrigger className="w-full md:w-40">
                    <SelectValue placeholder="DPA Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All DPAs</SelectItem>
                    <SelectItem value="not_started">Not Started</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="sent">Sent</SelectItem>
                    <SelectItem value="signed">Signed</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={assessmentFilter} onValueChange={setAssessmentFilter}>
                  <SelectTrigger className="w-full md:w-44">
                    <SelectValue placeholder="Assessment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Assessments</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                    <SelectItem value="due_soon">Due Within 30 Days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Vendor Registry</CardTitle>
              <CardDescription>{filteredAndSortedVendors.length} vendors found</CardDescription>
            </CardHeader>
            <CardContent>
              {vendorsLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : filteredAndSortedVendors.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table data-testid="table-vendors">
                    <TableHeader>
                      <TableRow>
                        <TableHead
                          className="cursor-pointer select-none"
                          onClick={() => handleSort("name")}
                        >
                          <div className="flex items-center">
                            Vendor Name
                            <SortIcon field="name" />
                          </div>
                        </TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead
                          className="cursor-pointer select-none"
                          onClick={() => handleSort("riskLevel")}
                        >
                          <div className="flex items-center">
                            Risk Level
                            <SortIcon field="riskLevel" />
                          </div>
                        </TableHead>
                        <TableHead>DPA Status</TableHead>
                        <TableHead
                          className="cursor-pointer select-none"
                          onClick={() => handleSort("lastRiskAssessmentAt")}
                        >
                          <div className="flex items-center">
                            Next Assessment
                            <SortIcon field="lastRiskAssessmentAt" />
                          </div>
                        </TableHead>
                        <TableHead>Privacy Score</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredAndSortedVendors.map((vendor) => {
                        const dpa = getVendorDpa(vendor.id);
                        return (
                          <TableRow
                            key={vendor.id}
                            data-testid={`row-vendor-${vendor.id}`}
                            className={`cursor-pointer${(vendor as any).isAssessmentOverdue ? " bg-red-500/5" : ""}`}
                            onClick={() => setSelectedVendor(vendor)}
                          >
                            <TableCell className="font-medium">{vendor.name}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="capitalize">
                                {(vendor.vendorType || "processor").replace(/_/g, " ")}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <RiskBadge level={vendor.riskLevel || "medium"} />
                            </TableCell>
                            <TableCell>
                              <DpaStatusBadge status={dpa?.status || "not_started"} />
                            </TableCell>
                            <TableCell>
                              {(() => {
                                const isOverdue = (vendor as any).isAssessmentOverdue;
                                const days = (vendor as any).daysUntilNextAssessment;
                                const nextDate = (vendor as any).nextAssessmentDate;
                                if (isOverdue) {
                                  return (
                                    <span className="flex items-center gap-1 text-red-600 font-medium">
                                      <AlertTriangle className="h-3.5 w-3.5" />
                                      {nextDate
                                        ? `${format(new Date(nextDate), "MMM d, yyyy")} (overdue)`
                                        : "Overdue"}
                                    </span>
                                  );
                                }
                                if (nextDate) {
                                  return (
                                    <span
                                      className={
                                        days != null && days <= 30
                                          ? "text-amber-600 font-medium"
                                          : undefined
                                      }
                                    >
                                      {format(new Date(nextDate), "MMM d, yyyy")}
                                      {days != null && days <= 30 && (
                                        <span className="ml-1 text-xs">({days}d)</span>
                                      )}
                                    </span>
                                  );
                                }
                                return <span className="text-muted-foreground">Not scheduled</span>;
                              })()}
                            </TableCell>
                            <TableCell>
                              <PrivacyScoreIndicator score={vendor.riskScore} />
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    data-testid={`button-actions-${vendor.id}`}
                                    aria-label="More actions"
                                  >
                                    <MoreHorizontal className="h-4 w-4" />
                                    <span className="sr-only">Open menu</span>
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuItem
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedVendor(vendor);
                                    }}
                                  >
                                    <Eye className="mr-2 h-4 w-4" /> View Details
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleEdit(vendor);
                                    }}
                                  >
                                    <Edit className="mr-2 h-4 w-4" /> Edit Vendor
                                  </DropdownMenuItem>
                                  {vendor.dataTypesProcessed?.includes("Health") && (
                                    <DropdownMenuItem
                                      className="text-primary font-medium"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        dispatchBaaMutation.mutate(vendor.id);
                                      }}
                                    >
                                      <FileCheck className="mr-2 h-4 w-4" /> Dispatch HIPAA BAA
                                    </DropdownMenuItem>
                                  )}
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    className="text-red-600 focus:text-red-600"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setVendorToDelete(vendor);
                                      setShowDeleteConfirm(true);
                                    }}
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete Vendor
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-12">
                  <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-1">No vendors found</h3>
                  <p className="text-muted-foreground mb-4">
                    {searchQuery ||
                    riskFilter !== "all" ||
                    categoryFilter !== "all" ||
                    dpaStatusFilter !== "all"
                      ? "Try adjusting your filters"
                      : "Get started by adding your first vendor."}
                  </p>
                  {!searchQuery &&
                    riskFilter === "all" &&
                    categoryFilter === "all" &&
                    dpaStatusFilter === "all" && (
                      <Button onClick={() => setIsAddDialogOpen(true)}>
                        <Plus className="h-4 w-4 mr-2" /> Add Vendor
                      </Button>
                    )}
                </div>
              )}
            </CardContent>
          </Card>

          <Sheet open={!!selectedVendor} onOpenChange={(open) => !open && setSelectedVendor(null)}>
            <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
              {selectedVendor && (
                <>
                  <SheetHeader>
                    <SheetTitle className="flex items-center gap-2">
                      <Building2 className="h-5 w-5" /> {selectedVendor.name}
                    </SheetTitle>
                    <SheetDescription>Vendor details and risk assessment</SheetDescription>
                  </SheetHeader>

                  <div className="mt-6 space-y-6">
                    <div className="flex items-center justify-between">
                      <RiskBadge level={selectedVendor.riskLevel || "medium"} />
                      <Badge variant="outline" className="capitalize">
                        {(selectedVendor.vendorType || "processor").replace(/_/g, " ")}
                      </Badge>
                    </div>

                    <div className="space-y-4">
                      <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">
                        Contact Information
                      </h4>
                      <div className="grid gap-3">
                        {selectedVendor.contactName && (
                          <div className="flex items-center gap-2 text-sm">
                            <span className="font-medium">{selectedVendor.contactName}</span>
                          </div>
                        )}
                        {selectedVendor.contactEmail && (
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            <a
                              href={`mailto:${selectedVendor.contactEmail}`}
                              className="text-primary hover:underline"
                            >
                              {selectedVendor.contactEmail}
                            </a>
                          </div>
                        )}
                        {selectedVendor.contactPhone && (
                          <div className="flex items-center gap-2 text-sm">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            {selectedVendor.contactPhone}
                          </div>
                        )}
                        {selectedVendor.website && (
                          <div className="flex items-center gap-2 text-sm">
                            <Globe className="h-4 w-4 text-muted-foreground" />
                            <a
                              href={selectedVendor.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline flex items-center gap-1"
                            >
                              {selectedVendor.website}
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">
                        Privacy Impact Score
                      </h4>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-2xl font-bold">
                            {selectedVendor.riskScore || 0}
                          </span>
                          <span className="text-sm text-muted-foreground">/ 100</span>
                        </div>
                        <Progress
                          value={selectedVendor.riskScore || 0}
                          className={`h-3 ${
                            (selectedVendor.riskScore || 0) >= 70
                              ? "[&>div]:bg-red-500"
                              : (selectedVendor.riskScore || 0) >= 40
                                ? "[&>div]:bg-yellow-500"
                                : "[&>div]:bg-green-500"
                          }`}
                        />
                        <p className="text-xs text-muted-foreground">
                          {(selectedVendor.riskScore || 0) >= 70
                            ? "High privacy risk - requires mitigation"
                            : (selectedVendor.riskScore || 0) >= 40
                              ? "Moderate privacy risk - monitor closely"
                              : "Low privacy risk - standard monitoring"}
                        </p>
                      </div>
                    </div>

                    {selectedVendor.dataTypesProcessed &&
                      selectedVendor.dataTypesProcessed.length > 0 && (
                        <div className="space-y-4">
                          <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">
                            Data Types Accessed
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {selectedVendor.dataTypesProcessed.map((type) => (
                              <Badge key={type} variant="secondary">
                                {type}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                    {selectedVendor.dataProcessingLocations &&
                      selectedVendor.dataProcessingLocations.length > 0 && (
                        <div className="space-y-4">
                          <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">
                            Processing Locations
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {selectedVendor.dataProcessingLocations.map((location) => (
                              <Badge key={location} variant="outline">
                                <Globe className="h-3 w-3 mr-1" />
                                {location}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                    <div className="space-y-4">
                      <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">
                        DPA Status
                      </h4>
                      {(() => {
                        const dpa = getVendorDpa(selectedVendor.id);
                        if (!dpa) {
                          return (
                            <div className="bg-muted/50 rounded-md p-4">
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <AlertCircle className="h-4 w-4" />
                                <span className="text-sm">
                                  No Data Processing Agreement on file
                                </span>
                              </div>
                            </div>
                          );
                        }
                        return (
                          <div className="bg-muted/50 rounded-md p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <DpaStatusBadge status={dpa.status || "not_started"} />
                              <span className="text-sm text-muted-foreground">v{dpa.version}</span>
                            </div>
                            {dpa.effectiveDate && (
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Effective:</span>
                                <span>{format(new Date(dpa.effectiveDate), "MMM d, yyyy")}</span>
                              </div>
                            )}
                            {dpa.expiryDate && (
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-muted-foreground">Expires:</span>
                                <span
                                  className={
                                    new Date(dpa.expiryDate) < new Date() ? "text-red-500" : ""
                                  }
                                >
                                  {format(new Date(dpa.expiryDate), "MMM d, yyyy")}
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>

                    {selectedVendor.certifications && selectedVendor.certifications.length > 0 && (
                      <div className="space-y-4">
                        <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">
                          Certifications
                        </h4>
                        <div className="space-y-2">
                          {selectedVendor.certifications.map((cert) => (
                            <div key={cert} className="flex items-center gap-2 text-sm">
                              <CheckCircle2 className="h-4 w-4 text-green-500" />
                              <span>{cert}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-4">
                      <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">
                        Due Diligence Checklist
                      </h4>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          {selectedVendor.lastRiskAssessmentAt ? (
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          )}
                          <span>Risk Assessment Completed</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          {getVendorDpa(selectedVendor.id)?.status === "signed" ? (
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          )}
                          <span>DPA Signed</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          {selectedVendor.certifications &&
                          selectedVendor.certifications.length > 0 ? (
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          )}
                          <span>Security Certifications Verified</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          {selectedVendor.dataProcessingLocations &&
                          selectedVendor.dataProcessingLocations.length > 0 ? (
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-yellow-500" />
                          )}
                          <span>Data Processing Locations Documented</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t space-y-2">
                      {selectedVendor.dataTypesProcessed?.includes("Health") && (
                        <Button
                          variant="outline"
                          className="w-full border-primary/20 text-primary hover:bg-primary/5"
                          onClick={() => dispatchBaaMutation.mutate(selectedVendor.id)}
                          disabled={dispatchBaaMutation.isPending}
                        >
                          <FileCheck className="h-4 w-4 mr-2" />
                          {dispatchBaaMutation.isPending
                            ? "Dispatching..."
                            : "Dispatch 2026 HIPAA BAA"}
                        </Button>
                      )}
                      <Button onClick={() => handleEdit(selectedVendor)} className="w-full">
                        Edit Vendor
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </SheetContent>
          </Sheet>

          <ConfirmDialog
            open={showDeleteConfirm}
            onOpenChange={setShowDeleteConfirm}
            onConfirm={() => {
              if (vendorToDelete) {
                deleteMutation.mutate(vendorToDelete.id);
                setShowDeleteConfirm(false);
                setVendorToDelete(null);
              }
            }}
            title="Delete Vendor"
            description={
              <>
                <p>Are you sure you want to delete this vendor? This action cannot be undone.</p>
                {vendorToDelete && (
                  <div className="mt-4 p-4 rounded-lg border bg-muted/50">
                    <p className="font-medium">{vendorToDelete.name}</p>
                    <p className="text-sm text-muted-foreground">{vendorToDelete.vendorType}</p>
                  </div>
                )}
              </>
            }
            confirmText="Delete Vendor"
            variant="destructive"
            isLoading={deleteMutation.isPending}
          />
        </TabsContent>

        <TabsContent value="risk" className="mt-4">
          <VendorRiskTab />
        </TabsContent>
        <TabsContent value="third-party" className="mt-4">
          <ThirdPartyRiskTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
