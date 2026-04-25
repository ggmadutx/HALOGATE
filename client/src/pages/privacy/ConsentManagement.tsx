import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Cookie,
  Shield,
  Users,
  TrendingUp,
  Download,
  Search,
  Pencil,
  Trash2,
  BarChart3,
  Globe,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MapPin,
  Play,
  Eye,
  Clock,
  Settings,
  RefreshCw,
  ShieldCheck,
  Lock,
} from "lucide-react";
import type { CookieCategory, ConsentRecord, CookieScanner, GeoConsentRule } from "@shared/schema";
import { z } from "zod";
import { format } from "date-fns";
import { type ConsentStatus, getConsentBadgeVariant, getConsentLabel } from "@shared/status-enums";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const CATEGORY_TYPES = [
  { value: "essential", label: "Essential" },
  { value: "functional", label: "Functional" },
  { value: "analytics", label: "Analytics" },
  { value: "advertising", label: "Advertising" },
  { value: "social_media", label: "Social Media" },
];

const TYPE_COLORS: Record<string, { bg: string; text: string }> = {
  essential: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  functional: {
    bg: "bg-blue-500/10 dark:bg-blue-500/20",
    text: "text-blue-700 dark:text-blue-400",
  },
  analytics: {
    bg: "bg-purple-500/10 dark:bg-purple-500/20",
    text: "text-purple-700 dark:text-purple-400",
  },
  advertising: {
    bg: "bg-orange-500/10 dark:bg-orange-500/20",
    text: "text-orange-700 dark:text-orange-400",
  },
  social_media: {
    bg: "bg-pink-500/10 dark:bg-pink-500/20",
    text: "text-pink-700 dark:text-pink-400",
  },
  marketing: {
    bg: "bg-orange-500/10 dark:bg-orange-500/20",
    text: "text-orange-700 dark:text-orange-400",
  },
};

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  pending: {
    bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
    text: "text-yellow-700 dark:text-yellow-400",
  },
  scanning: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
  completed: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  failed: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
};

const FRAMEWORK_COLORS: Record<string, { bg: string; text: string }> = {
  gdpr: { bg: "bg-blue-500/10 dark:bg-blue-500/20", text: "text-blue-700 dark:text-blue-400" },
  ccpa: {
    bg: "bg-purple-500/10 dark:bg-purple-500/20",
    text: "text-purple-700 dark:text-purple-400",
  },
  lgpd: { bg: "bg-green-500/10 dark:bg-green-500/20", text: "text-green-700 dark:text-green-400" },
  popia: {
    bg: "bg-orange-500/10 dark:bg-orange-500/20",
    text: "text-orange-700 dark:text-orange-400",
  },
  ndpa: { bg: "bg-teal-500/10 dark:bg-teal-500/20", text: "text-teal-700 dark:text-teal-400" },
  "ke-dpa": {
    bg: "bg-amber-500/10 dark:bg-amber-500/20",
    text: "text-amber-700 dark:text-amber-400",
  },
  "gh-dpa": { bg: "bg-lime-500/10 dark:bg-lime-500/20", text: "text-lime-700 dark:text-lime-400" },
  custom: { bg: "bg-muted", text: "text-muted-foreground" },
};

const CONSENT_MODEL_COLORS: Record<string, { bg: string; text: string }> = {
  opt_in: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  opt_out: {
    bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
    text: "text-yellow-700 dark:text-yellow-400",
  },
  notice_only: {
    bg: "bg-blue-500/10 dark:bg-blue-500/20",
    text: "text-blue-700 dark:text-blue-400",
  },
};

const CHART_COLORS = ["#10B981", "#3B82F6", "#8B5CF6", "#F97316", "#EC4899"];

const categoryFormSchema = z.object({
  name: z.string().min(1, "Category name is required"),
  description: z.string().min(1, "Description is required"),
  categoryType: z.string().min(1, "Category type is required"),
  isRequired: z.boolean().default(false),
  defaultEnabled: z.boolean().default(false),
  cookieList: z.string().optional(),
  retentionPeriod: z.string().optional(),
});

const scannerFormSchema = z.object({
  propertyUrl: z.string().url("Please enter a valid URL").min(1, "Property URL is required"),
  propertyName: z.string().optional(),
  scanFrequency: z.enum(["daily", "weekly", "monthly", "manual"]).default("weekly"),
});

const geoRuleFormSchema = z.object({
  regionCode: z.string().min(1, "Region code is required"),
  regionName: z.string().optional(),
  framework: z
    .enum(["gdpr", "ccpa", "lgpd", "popia", "ndpa", "ke-dpa", "gh-dpa", "custom"])
    .default("custom"),
  consentModel: z.enum(["opt_in", "opt_out", "notice_only"]).default("opt_in"),
  priority: z.number().int().min(0).default(0),
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;
type ScannerFormValues = z.infer<typeof scannerFormSchema>;
type GeoRuleFormValues = z.infer<typeof geoRuleFormSchema>;

function TypeBadge({ type }: { type: string }) {
  const colors = TYPE_COLORS[type] || TYPE_COLORS.analytics;
  const label = CATEGORY_TYPES.find((t) => t.value === type)?.label || type;
  return (
    <Badge
      variant="outline"
      className={`${colors.bg} ${colors.text} capitalize`}
      data-testid={`badge-type-${type}`}
    >
      {" "}
      {label}
    </Badge>
  );
}

function StatusBadge({ status }: { status: string }) {
  const variant = getConsentBadgeVariant((status as ConsentStatus) || "pending");
  const label = getConsentLabel((status as ConsentStatus) || "pending");

  const iconMap: Record<string, JSX.Element> = {
    granted: <CheckCircle2 className="h-3 w-3" />,
    denied: <XCircle className="h-3 w-3" />,
    withdrawn: <AlertCircle className="h-3 w-3" />,
    expired: <AlertCircle className="h-3 w-3" />,
    pending: <AlertCircle className="h-3 w-3" />,
  };

  return (
    <Badge variant={variant} className="capitalize gap-1">
      {" "}
      {iconMap[status] || iconMap.pending}
      {label}
    </Badge>
  );
}

function ScannerStatusBadge({ status }: { status: string }) {
  const colors = STATUS_COLORS[status] || STATUS_COLORS.pending;
  const icons: Record<string, JSX.Element> = {
    pending: <Clock className="h-3 w-3" />,
    scanning: <RefreshCw className="h-3 w-3 animate-spin" />,
    completed: <CheckCircle2 className="h-3 w-3" />,
    failed: <XCircle className="h-3 w-3" />,
  };
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} capitalize gap-1`}>
      {" "}
      {icons[status] || icons.pending}
      {status}
    </Badge>
  );
}

function FrameworkBadge({ framework }: { framework: string }) {
  const colors = FRAMEWORK_COLORS[framework] || FRAMEWORK_COLORS.custom;
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} uppercase`}>
      {" "}
      {framework}
    </Badge>
  );
}

function ConsentModelBadge({ model }: { model: string }) {
  const colors = CONSENT_MODEL_COLORS[model] || CONSENT_MODEL_COLORS.opt_in;
  const labels: Record<string, string> = {
    opt_in: "Opt-in",
    opt_out: "Opt-out",
    notice_only: "Notice Only",
  };
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text}`}>
      {" "}
      {labels[model] || model}
    </Badge>
  );
}

interface ScanResult {
  name: string;
  domain: string;
  expiry: string;
  description: string;
  category: string;
}

export default function ConsentManagement() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CookieCategory | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [consentTypeFilter, setConsentTypeFilter] = useState<string>("all");
  const [dateRangeFilter, setDateRangeFilter] = useState<string>("all");

  const [isScannerDialogOpen, setIsScannerDialogOpen] = useState(false);
  const [isResultsDialogOpen, setIsResultsDialogOpen] = useState(false);
  const [selectedScannerId, setSelectedScannerId] = useState<string | null>(null);

  const [isGeoRuleDialogOpen, setIsGeoRuleDialogOpen] = useState(false);
  const [editingGeoRule, setEditingGeoRule] = useState<GeoConsentRule | null>(null);
  const [previewConsent, setPreviewConsent] = useState<string | null>(null);
  const [localAnchoredRecords, setLocalAnchoredRecords] = useState<Record<string, string>>({});

  const { toast } = useToast();

  const {
    data: categories,
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useQuery<CookieCategory[]>({
    queryKey: ["/api/cookie-categories"],
  });

  const {
    data: consentRecords,
    isLoading: recordsLoading,
    isError: recordsError,
  } = useQuery<ConsentRecord[]>({
    queryKey: ["/api/consent-records"],
  });

  const {
    data: scanners,
    isLoading: scannersLoading,
    isError: scannersError,
  } = useQuery<CookieScanner[]>({
    queryKey: ["/api/cookie-scanners"],
  });

  const {
    data: scanResults,
    isLoading: resultsLoading,
    isError: resultsError,
  } = useQuery<{ scanner: CookieScanner; results: ScanResult[] }>({
    queryKey: ["/api/cookie-scanners", selectedScannerId, "results"],
    enabled: !!selectedScannerId && isResultsDialogOpen,
  });

  const {
    data: geoRules,
    isLoading: geoRulesLoading,
    isError: geoRulesError,
  } = useQuery<GeoConsentRule[]>({
    queryKey: ["/api/geo-consent-rules"],
  });

  const { data: detectedRegion } = useQuery<{
    regionCode: string;
    regionName: string;
    matchedRule?: GeoConsentRule;
  }>({
    queryKey: ["/api/geo-consent-rules/detect"],
  });

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: "",
      categoryType: "",
      isRequired: false,
      defaultEnabled: false,
      cookieList: "",
      retentionPeriod: "",
    },
  });

  const scannerForm = useForm<ScannerFormValues>({
    resolver: zodResolver(scannerFormSchema),
    defaultValues: {
      propertyUrl: "",
      propertyName: "",
      scanFrequency: "weekly",
    },
  });

  const geoRuleForm = useForm<GeoRuleFormValues>({
    resolver: zodResolver(geoRuleFormSchema),
    defaultValues: {
      regionCode: "",
      regionName: "",
      framework: "custom",
      consentModel: "opt_in",
      priority: 0,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: CategoryFormValues) => {
      const cookies = data.cookieList
        ? data.cookieList
            .split("\n")
            .map((c) => c.trim())
            .filter((c) => c.length > 0)
        : [];
      const payload = {
        name: data.name,
        description: data.description,
        isRequired: data.isRequired,
        defaultEnabled: data.defaultEnabled,
        cookies,
      };
      return apiRequest("POST", "/api/cookie-categories", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cookie-categories"] });
      setIsAddDialogOpen(false);
      resetForm();
      toast({
        title: "Category Created",
        description: "Cookie category created successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create cookie category.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: CategoryFormValues }) => {
      const cookies = data.cookieList
        ? data.cookieList
            .split("\n")
            .map((c) => c.trim())
            .filter((c) => c.length > 0)
        : [];
      const payload = {
        name: data.name,
        description: data.description,
        isRequired: data.isRequired,
        defaultEnabled: data.defaultEnabled,
        cookies,
      };
      return apiRequest("PATCH", `/api/cookie-categories/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cookie-categories"] });
      setEditingCategory(null);
      setIsAddDialogOpen(false);
      resetForm();
      toast({
        title: "Category Updated",
        description: "Cookie category updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update cookie category.",
        variant: "destructive",
      });
    },
  });

  const createScannerMutation = useMutation({
    mutationFn: async (data: ScannerFormValues) => {
      return apiRequest("POST", "/api/cookie-scanners", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cookie-scanners"] });
      setIsScannerDialogOpen(false);
      scannerForm.reset();
      toast({
        title: "Property Added",
        description: "Property has been added for cookie scanning.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add property.",
        variant: "destructive",
      });
    },
  });

  const triggerScanMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("POST", `/api/cookie-scanners/${id}/scan`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cookie-scanners"] });
      toast({
        title: "Scan Started",
        description: "Cookie scan has been initiated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to start scan.",
        variant: "destructive",
      });
    },
  });

  const deleteScannerMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/cookie-scanners/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cookie-scanners"] });
      toast({
        title: "Property Deleted",
        description: "Property removed from scanning.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete property.",
        variant: "destructive",
      });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/cookie-categories/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cookie-categories"] });
      toast({ title: "Category Deleted", description: "Cookie category removed." });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete cookie category.",
        variant: "destructive",
      });
    },
  });

  const createGeoRuleMutation = useMutation({
    mutationFn: async (data: GeoRuleFormValues) => {
      return apiRequest("POST", "/api/geo-consent-rules", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/geo-consent-rules"] });
      setIsGeoRuleDialogOpen(false);
      geoRuleForm.reset();
      toast({
        title: "Rule Created",
        description: "Geo consent rule created successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create geo consent rule.",
        variant: "destructive",
      });
    },
  });

  const updateGeoRuleMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<GeoRuleFormValues & { isActive: boolean }>;
    }) => {
      return apiRequest("PATCH", `/api/geo-consent-rules/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/geo-consent-rules"] });
      setEditingGeoRule(null);
      setIsGeoRuleDialogOpen(false);
      geoRuleForm.reset();
      toast({
        title: "Rule Updated",
        description: "Geo consent rule updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update geo consent rule.",
        variant: "destructive",
      });
    },
  });

  const deleteGeoRuleMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/geo-consent-rules/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/geo-consent-rules"] });
      toast({
        title: "Rule Deleted",
        description: "Geo consent rule deleted.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete geo consent rule.",
        variant: "destructive",
      });
    },
  });

  const anchorRecordMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("POST", `/api/consent-records/${id}/anchor`, {});
    },
    onSuccess: async (data, id) => {
      queryClient.invalidateQueries({ queryKey: ["/api/consent-records"] });
      const res = await data.json();
      setLocalAnchoredRecords((prev) => ({
        ...prev,
        [id]: `${res.algorithm || "sha256"}:${res.hash}`,
      }));
      toast({
        title: "Record Anchored",
        description: `${res.message} Root: ${res.merkleRoot?.slice(0, 12) || "N/A"}…`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to anchor consent record.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    form.reset({
      name: "",
      categoryType: "",
      isRequired: false,
      defaultEnabled: false,
      cookieList: "",
      retentionPeriod: "",
    });
  };

  const handleEdit = (category: CookieCategory) => {
    setEditingCategory(category);
    const categoryType = inferCategoryType(category.name);
    const cookieList = Array.isArray(category.cookies)
      ? (category.cookies as string[]).join("\n")
      : "";
    form.reset({
      name: category.name,
      description: category.description,
      categoryType,
      isRequired: category.isRequired || false,
      defaultEnabled: category.defaultEnabled || false,
      cookieList,
      retentionPeriod: "",
    });
    setIsAddDialogOpen(true);
  };

  const handleEditGeoRule = (rule: GeoConsentRule) => {
    setEditingGeoRule(rule);
    geoRuleForm.reset({
      regionCode: rule.regionCode,
      regionName: rule.regionName || "",
      framework: rule.framework as
        | "gdpr"
        | "ccpa"
        | "lgpd"
        | "popia"
        | "ndpa"
        | "ke-dpa"
        | "gh-dpa"
        | "custom",
      consentModel: rule.consentModel as "opt_in" | "opt_out" | "notice_only",
      priority: rule.priority || 0,
    });
    setIsGeoRuleDialogOpen(true);
  };

  const onSubmit = (data: CategoryFormValues) => {
    if (editingCategory) {
      updateMutation.mutate({ id: editingCategory.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const onScannerSubmit = (data: ScannerFormValues) => {
    createScannerMutation.mutate(data);
  };

  const onGeoRuleSubmit = (data: GeoRuleFormValues) => {
    if (editingGeoRule) {
      updateGeoRuleMutation.mutate({ id: editingGeoRule.id, data });
    } else {
      createGeoRuleMutation.mutate(data);
    }
  };

  const handleViewResults = (scannerId: string) => {
    setSelectedScannerId(scannerId);
    setIsResultsDialogOpen(true);
  };

  const inferCategoryType = (name: string): string => {
    const lowerName = name.toLowerCase();
    if (
      lowerName.includes("essential") ||
      lowerName.includes("necessary") ||
      lowerName.includes("strict")
    ) {
      return "essential";
    }
    if (lowerName.includes("functional") || lowerName.includes("preference")) {
      return "functional";
    }
    if (lowerName.includes("analytics") || lowerName.includes("performance")) {
      return "analytics";
    }
    if (
      lowerName.includes("advertising") ||
      lowerName.includes("marketing") ||
      lowerName.includes("targeting")
    ) {
      return "advertising";
    }
    if (lowerName.includes("social")) {
      return "social_media";
    }
    return "analytics";
  };

  const getCookieCount = (category: CookieCategory): number => {
    if (Array.isArray(category.cookies)) {
      return (category.cookies as string[]).length;
    }
    return 0;
  };

  const filteredRecords = useMemo(() => {
    if (!consentRecords) return [];

    return consentRecords.filter((record) => {
      const matchesSearch =
        record.dataSubjectId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.purpose.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesType = consentTypeFilter === "all" || record.status === consentTypeFilter;

      let matchesDate = true;
      if (dateRangeFilter !== "all" && record.grantedAt) {
        const recordDate = new Date(record.grantedAt);
        const now = new Date();
        if (dateRangeFilter === "today") {
          matchesDate = recordDate.toDateString() === now.toDateString();
        } else if (dateRangeFilter === "week") {
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          matchesDate = recordDate >= weekAgo;
        } else if (dateRangeFilter === "month") {
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          matchesDate = recordDate >= monthAgo;
        }
      }

      return matchesSearch && matchesType && matchesDate;
    });
  }, [consentRecords, searchQuery, consentTypeFilter, dateRangeFilter]);

  const stats = useMemo(() => {
    if (!consentRecords || consentRecords.length === 0) {
      return {
        totalConsents: 0,
        grantedRate: 0,
        uniqueUsers: 0,
        byPurpose: {} as Record<string, { granted: number; total: number }>,
      };
    }

    const granted = consentRecords.filter((r) => r.status === "granted").length;
    const uniqueUsers = new Set(consentRecords.map((r) => r.dataSubjectId)).size;

    const byPurpose: Record<string, { granted: number; total: number }> = {};
    consentRecords.forEach((record) => {
      if (!byPurpose[record.purpose]) {
        byPurpose[record.purpose] = { granted: 0, total: 0 };
      }
      byPurpose[record.purpose].total++;
      if (record.status === "granted") {
        byPurpose[record.purpose].granted++;
      }
    });

    return {
      totalConsents: consentRecords.length,
      grantedRate: Math.round((granted / consentRecords.length) * 100),
      uniqueUsers,
      byPurpose,
    };
  }, [consentRecords]);

  const scannerStats = useMemo(() => {
    if (!scanners || scanners.length === 0) {
      return {
        totalProperties: 0,
        totalCookies: 0,
        unknownCookies: 0,
        lastScanDate: null as Date | null,
      };
    }

    const totalCookies = scanners.reduce((sum, s) => sum + (s.cookiesFound || 0), 0);
    const unknownCookies = scanners.reduce((sum, s) => sum + (s.unknownCookies || 0), 0);
    const lastScanDate = scanners
      .filter((s) => s.lastScanAt)
      .sort(
        (a, b) => new Date(b.lastScanAt!).getTime() - new Date(a.lastScanAt!).getTime(),
      )[0]?.lastScanAt;

    return {
      totalProperties: scanners.length,
      totalCookies,
      unknownCookies,
      lastScanDate: lastScanDate ? new Date(lastScanDate) : null,
    };
  }, [scanners]);

  const geoRulesStats = useMemo(() => {
    if (!geoRules || geoRules.length === 0) {
      return {
        totalRegions: 0,
        activeRules: 0,
      };
    }

    return {
      totalRegions: geoRules.length,
      activeRules: geoRules.filter((r) => r.isActive).length,
    };
  }, [geoRules]);

  const trendData = useMemo(() => {
    if (!consentRecords) return [];

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return {
        date: format(date, "MMM dd"),
        granted: 0,
        denied: 0,
      };
    });

    consentRecords.forEach((record) => {
      if (record.grantedAt) {
        const recordDate = format(new Date(record.grantedAt), "MMM dd");
        const dayData = last7Days.find((d) => d.date === recordDate);
        if (dayData) {
          if (record.status === "granted") {
            dayData.granted++;
          } else if (record.status === "denied") {
            dayData.denied++;
          }
        }
      }
    });

    return last7Days;
  }, [consentRecords]);

  const purposeChartData = useMemo(() => {
    return Object.entries(stats.byPurpose).map(([purpose, data], index) => ({
      name: purpose.replace(/_/g, " "),
      value: data.granted,
      rate: data.total > 0 ? Math.round((data.granted / data.total) * 100) : 0,
      fill: CHART_COLORS[index % CHART_COLORS.length],
    }));
  }, [stats.byPurpose]);

  const groupedScanResults = useMemo(() => {
    if (!scanResults?.results) return {};
    const grouped: Record<string, ScanResult[]> = {};
    scanResults.results.forEach((result) => {
      const category = result.category || "unknown";
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(result);
    });
    return grouped;
  }, [scanResults]);

  const handleExport = () => {
    toast({
      title: "Export Started",
      description: "Consent records export has been initiated.",
    });
  };

  if (categoriesLoading || recordsLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <Skeleton className="h-10 w-64" />{" "}
        <div className="grid gap-4 md:grid-cols-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold">Consent Management Platform</h1>{" "}
          <p className="text-muted-foreground mt-1">Manage cookie categories</p>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-4">
        {" "}
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-md bg-blue-100 dark:bg-blue-900/30">
                {" "}
                <Cookie className="h-5 w-5 text-blue-600 dark:text-blue-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-total-categories">
                  {categories?.length || 0}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Cookie Categories</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-md bg-green-100 dark:bg-green-900/30">
                {" "}
                <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-consent-rate">
                  {stats.grantedRate}%
                </p>{" "}
                <p className="text-sm text-muted-foreground">Consent Rate</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-md bg-purple-100 dark:bg-purple-900/30">
                {" "}
                <Users className="h-5 w-5 text-purple-600 dark:text-purple-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-unique-users">
                  {stats.uniqueUsers}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Unique Users</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-md bg-orange-100 dark:bg-orange-900/30">
                {" "}
                <Shield className="h-5 w-5 text-orange-600 dark:text-orange-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-2xl font-bold" data-testid="text-total-records">
                  {stats.totalConsents}
                </p>{" "}
                <p className="text-sm text-muted-foreground">Total Records</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs defaultValue="categories" className="space-y-4">
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="categories" data-testid="tab-categories">
            Cookie Categories
          </TabsTrigger>{" "}
          <TabsTrigger value="records" data-testid="tab-records">
            Consent Records
          </TabsTrigger>{" "}
          <TabsTrigger value="analytics" data-testid="tab-analytics">
            Analytics
          </TabsTrigger>{" "}
          <TabsTrigger value="banner" data-testid="tab-banner">
            Banner Preview
          </TabsTrigger>{" "}
          <TabsTrigger value="scanner" data-testid="tab-scanner">
            Cookie Scanner
          </TabsTrigger>{" "}
          <TabsTrigger value="geo-rules" data-testid="tab-geo-rules">
            Geo-Rules
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="categories" className="space-y-4">
          {" "}
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            {" "}
            <div className="relative flex-1 max-w-sm">
              {" "}
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
              <Input
                placeholder="Search categories..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search-categories"
              />{" "}
            </div>{" "}
            <Dialog
              open={isAddDialogOpen}
              onOpenChange={(open) => {
                setIsAddDialogOpen(open);
                if (!open) {
                  setEditingCategory(null);
                  resetForm();
                }
              }}
            >
              {" "}
              <DialogTrigger asChild>
                <Button data-testid="button-add-category">
                  {" "}
                  <Plus className="h-4 w-4 mr-2" /> Add Category
                </Button>
              </DialogTrigger>{" "}
              <DialogContent className="max-w-lg">
                {" "}
                <DialogHeader>
                  {" "}
                  <DialogTitle>
                    {editingCategory ? "Edit Category" : "Add Cookie Category"}
                  </DialogTitle>{" "}
                  <DialogDescription>
                    {" "}
                    {editingCategory
                      ? "Update cookie category settings"
                      : "Create a new cookie category for consent management"}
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
                          <FormLabel>Category Name</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="e.g., Analytics Cookies"
                              {...field}
                              data-testid="input-category-name"
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="categoryType"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Category Type</FormLabel>{" "}
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                            data-testid="select-category-type"
                          >
                            {" "}
                            <FormControl>
                              {" "}
                              <SelectTrigger data-testid="select-category-type">
                                {" "}
                                <SelectValue placeholder="Select type" />{" "}
                              </SelectTrigger>{" "}
                            </FormControl>{" "}
                            <SelectContent>
                              {" "}
                              {CATEGORY_TYPES.map((type) => (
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
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Description</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Textarea
                              placeholder="Describe what these cookies are used for..."
                              className="resize-none"
                              rows={3}
                              {...field}
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <div className="grid gap-4 grid-cols-2">
                      {" "}
                      <FormField
                        control={form.control}
                        name="isRequired"
                        render={({ field }) => (
                          <FormItem className="flex items-center gap-2">
                            {" "}
                            <FormControl>
                              {" "}
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="checkbox-required"
                              />{" "}
                            </FormControl>{" "}
                            <FormLabel className="!mt-0 cursor-pointer">Required</FormLabel>{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={form.control}
                        name="defaultEnabled"
                        render={({ field }) => (
                          <FormItem className="flex items-center gap-2">
                            {" "}
                            <FormControl>
                              {" "}
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />{" "}
                            </FormControl>{" "}
                            <FormLabel className="!mt-0 cursor-pointer">
                              Default Enabled
                            </FormLabel>{" "}
                          </FormItem>
                        )}
                      />{" "}
                    </div>{" "}
                    <FormField
                      control={form.control}
                      name="cookieList"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Cookie Names (one per line)</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Textarea
                              placeholder="_ga&#10;_gid&#10;_gat"
                              className="resize-none font-mono text-sm"
                              rows={4}
                              {...field}
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="retentionPeriod"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Retention Period</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input placeholder="e.g., 365 days" {...field} />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <div className="flex justify-end gap-2 pt-4">
                      {" "}
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setIsAddDialogOpen(false);
                          setEditingCategory(null);
                          resetForm();
                        }}
                      >
                        {" "}
                        Cancel
                      </Button>{" "}
                      <Button
                        type="submit"
                        disabled={createMutation.isPending || updateMutation.isPending}
                      >
                        {" "}
                        {editingCategory ? "Update Category" : "Create Category"}
                      </Button>{" "}
                    </div>{" "}
                  </form>{" "}
                </Form>{" "}
              </DialogContent>{" "}
            </Dialog>{" "}
          </div>{" "}
          <Card>
            {" "}
            <CardContent className="p-0">
              {" "}
              <Table data-testid="table-categories">
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Category Name</TableHead> <TableHead>Type</TableHead>{" "}
                    <TableHead>Description</TableHead>{" "}
                    <TableHead className="text-center">Required</TableHead>{" "}
                    <TableHead className="text-center">Cookie Count</TableHead>{" "}
                    <TableHead className="text-right">Actions</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {categories && categories.length > 0 ? (
                    categories
                      .filter(
                        (cat) =>
                          cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          cat.description.toLowerCase().includes(searchQuery.toLowerCase()),
                      )
                      .map((category) => (
                        <TableRow key={category.id} data-testid={`row-category-${category.id}`}>
                          {" "}
                          <TableCell className="font-medium">{category.name}</TableCell>{" "}
                          <TableCell>
                            {" "}
                            <TypeBadge type={inferCategoryType(category.name)} />{" "}
                          </TableCell>{" "}
                          <TableCell className="max-w-xs truncate text-muted-foreground">
                            {" "}
                            {category.description}
                          </TableCell>{" "}
                          <TableCell className="text-center">
                            {" "}
                            {category.isRequired ? (
                              <CheckCircle2 className="h-4 w-4 text-green-600 mx-auto" />
                            ) : (
                              <XCircle className="h-4 w-4 text-muted-foreground mx-auto" />
                            )}
                          </TableCell>{" "}
                          <TableCell className="text-center">
                            {" "}
                            <Badge variant="secondary" className="font-mono">
                              {" "}
                              {getCookieCount(category)}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell className="text-right">
                            {" "}
                            <div className="flex justify-end gap-1">
                              {" "}
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => handleEdit(category)}
                                data-testid={`button-edit-category-${category.id}`}
                              >
                                {" "}
                                <Pencil className="h-4 w-4" />{" "}
                              </Button>{" "}
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => {
                                  if (confirm(`Delete "${category.name}" cookie category?`)) {
                                    deleteCategoryMutation.mutate(category.id);
                                  }
                                }}
                                data-testid={`button-delete-category-${category.id}`}
                              >
                                {" "}
                                <Trash2 className="h-4 w-4" />{" "}
                              </Button>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      ))
                  ) : (
                    <TableRow>
                      {" "}
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        {" "}
                        No cookie categories found. Add your first category to get started.
                      </TableCell>{" "}
                    </TableRow>
                  )}
                </TableBody>{" "}
              </Table>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="records" className="space-y-4">
          {" "}
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            {" "}
            <div className="flex flex-wrap gap-2 flex-1">
              {" "}
              <div className="relative max-w-xs">
                {" "}
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
                <Input
                  placeholder="Search records..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="input-search-records"
                />{" "}
              </div>{" "}
              <Select value={consentTypeFilter} onValueChange={setConsentTypeFilter}>
                {" "}
                <SelectTrigger className="w-[140px]" data-testid="select-consent-type-filter">
                  {" "}
                  <SelectValue placeholder="Status" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Status</SelectItem>{" "}
                  <SelectItem value="granted">Granted</SelectItem>{" "}
                  <SelectItem value="denied">Denied</SelectItem>{" "}
                  <SelectItem value="withdrawn">Withdrawn</SelectItem>{" "}
                  <SelectItem value="expired">Expired</SelectItem>{" "}
                  <SelectItem value="pending">Pending</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
              <Select value={dateRangeFilter} onValueChange={setDateRangeFilter}>
                {" "}
                <SelectTrigger className="w-[140px]" data-testid="select-date-range-filter">
                  {" "}
                  <SelectValue placeholder="Date Range" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all">All Time</SelectItem>{" "}
                  <SelectItem value="today">Today</SelectItem>{" "}
                  <SelectItem value="week">Last 7 Days</SelectItem>{" "}
                  <SelectItem value="month">Last 30 Days</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <Button variant="outline" onClick={handleExport} data-testid="button-export-records">
              {" "}
              <Download className="h-4 w-4 mr-2" /> Export
            </Button>{" "}
          </div>{" "}
          <Card>
            {" "}
            <CardContent className="p-0">
              {" "}
              <Table data-testid="table-consent-records">
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>User ID</TableHead> <TableHead>Consent Date</TableHead>{" "}
                    <TableHead>Purpose</TableHead> <TableHead>Status</TableHead>{" "}
                    <TableHead>Integrity Hash</TableHead> <TableHead>Method</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {filteredRecords.length > 0 ? (
                    filteredRecords.map((record) => (
                      <TableRow key={record.id} data-testid={`row-consent-${record.id}`}>
                        {" "}
                        <TableCell className="font-mono text-sm">
                          {record.dataSubjectId}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          {record.grantedAt
                            ? format(new Date(record.grantedAt), "MMM d, yyyy HH:mm")
                            : "N/A"}
                        </TableCell>{" "}
                        <TableCell className="capitalize">
                          {record.purpose.replace(/_/g, " ")}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <StatusBadge status={record.status || "pending"} />{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <div className="flex flex-col gap-1">
                            {" "}
                            {localAnchoredRecords[record.id] ? (
                              <>
                                <span className="font-mono text-[10px] text-muted-foreground opacity-70">
                                  {localAnchoredRecords[record.id]}
                                </span>
                                <div className="flex items-center gap-1">
                                  <ShieldCheck className="h-3 w-3 text-emerald-500" />
                                  <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                                    Anchored
                                  </span>
                                </div>
                              </>
                            ) : record.status === "granted" ? (
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-6 text-[10px] w-fit"
                                onClick={() => anchorRecordMutation.mutate(record.id)}
                                disabled={anchorRecordMutation.isPending}
                              >
                                <ShieldCheck className="h-3 w-3 mr-1" />
                                Anchor Record
                              </Button>
                            ) : (
                              <span className="font-mono text-[10px] text-muted-foreground opacity-70">
                                -
                              </span>
                            )}
                          </div>{" "}
                        </TableCell>{" "}
                        <TableCell className="capitalize">
                          {record.collectionMethod?.replace(/_/g, " ") || "N/A"}
                        </TableCell>{" "}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      {" "}
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        {" "}
                        No consent records found.
                      </TableCell>{" "}
                    </TableRow>
                  )}
                </TableBody>{" "}
              </Table>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="analytics" className="space-y-4">
          {" "}
          <div className="grid gap-4 md:grid-cols-2">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg">Consent Trends (7 Days)</CardTitle>{" "}
                <CardDescription>Daily granted vs denied consents</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="h-64" data-testid="chart-consent-rates">
                  {" "}
                  <ResponsiveContainer width="100%" height="100%">
                    {" "}
                    <LineChart data={trendData}>
                      {" "}
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />{" "}
                      <XAxis
                        dataKey="date"
                        className="text-xs"
                        tick={{ fill: "hsl(var(--muted-foreground))" }}
                      />{" "}
                      <YAxis className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />{" "}
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--background))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />{" "}
                      <Line
                        type="monotone"
                        dataKey="granted"
                        stroke="#10B981"
                        strokeWidth={2}
                        dot={{ fill: "#10B981" }}
                        name="Granted"
                      />{" "}
                      <Line
                        type="monotone"
                        dataKey="denied"
                        stroke="#EF4444"
                        strokeWidth={2}
                        dot={{ fill: "#EF4444" }}
                        name="Denied"
                      />{" "}
                    </LineChart>{" "}
                  </ResponsiveContainer>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg">Consent by Purpose</CardTitle>{" "}
                <CardDescription>Acceptance rates per consent purpose</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="h-64">
                  {" "}
                  <ResponsiveContainer width="100%" height="100%">
                    {" "}
                    <PieChart>
                      {" "}
                      <Pie
                        data={purposeChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, rate }) => `${name}: ${rate}%`}
                      >
                        {" "}
                        {purposeChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>{" "}
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--background))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                        formatter={(value, name, props) => [
                          `${value} (${props.payload.rate}%)`,
                          name,
                        ]}
                      />{" "}
                      <Legend />{" "}
                    </PieChart>{" "}
                  </ResponsiveContainer>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-lg">Per-Category Acceptance Rates</CardTitle>{" "}
              <CardDescription>Breakdown of consent rates by purpose</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {" "}
                {Object.entries(stats.byPurpose).map(([purpose, data], index) => {
                  const rate = data.total > 0 ? Math.round((data.granted / data.total) * 100) : 0;
                  return (
                    <div key={purpose} className="p-4 border rounded-md space-y-2">
                      {" "}
                      <div className="flex items-center justify-between">
                        {" "}
                        <span className="font-medium capitalize">
                          {purpose.replace(/_/g, " ")}
                        </span>{" "}
                        <Badge variant="outline">{rate}%</Badge>{" "}
                      </div>{" "}
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        {" "}
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${rate}%`,
                            backgroundColor: CHART_COLORS[index % CHART_COLORS.length],
                          }}
                        />{" "}
                      </div>{" "}
                      <p className="text-xs text-muted-foreground">
                        {" "}
                        {data.granted} of {data.total} consents granted
                      </p>{" "}
                    </div>
                  );
                })}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="banner" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Cookie Consent Banner Preview</CardTitle>{" "}
              <CardDescription>Preview how your cookie consent banner</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="border rounded-md p-6 bg-muted/30">
                {" "}
                <div className="max-w-2xl mx-auto space-y-4">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Cookie className="h-8 w-8 text-primary" />{" "}
                    <h3 className="text-xl font-semibold">Cookie Preferences</h3>{" "}
                  </div>{" "}
                  <p className="text-muted-foreground">We use cookies to enhance your</p>{" "}
                  <div className="space-y-3 pt-4">
                    {" "}
                    {categories &&
                      categories.map((category) => (
                        <div
                          key={category.id}
                          className="flex items-start justify-between p-3 border rounded-md bg-background"
                        >
                          {" "}
                          <div className="space-y-1">
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <span className="font-medium">{category.name}</span>{" "}
                              <TypeBadge type={inferCategoryType(category.name)} />{" "}
                              {category.isRequired && <Badge variant="secondary">Required</Badge>}
                            </div>{" "}
                            <p className="text-sm text-muted-foreground">{category.description}</p>{" "}
                            <p className="text-xs text-muted-foreground">
                              {" "}
                              {getCookieCount(category)} cookies
                            </p>{" "}
                          </div>{" "}
                          <Checkbox
                            checked={category.isRequired || category.defaultEnabled || false}
                            disabled={!!category.isRequired}
                          />{" "}
                        </div>
                      ))}
                    {(!categories || categories.length === 0) && (
                      <p className="text-center text-muted-foreground py-4">
                        No cookie categories configured
                      </p>
                    )}
                  </div>{" "}
                  <div className="flex flex-wrap gap-2 pt-4 justify-end">
                    {" "}
                    <Button
                      variant={previewConsent === "rejected" ? "destructive" : "outline"}
                      onClick={() => {
                        setPreviewConsent("rejected");
                        toast({
                          title: "Preview: Reject All",
                          description: "User rejected all optional cookies",
                        });
                      }}
                      data-testid="button-preview-reject-all"
                    >
                      Reject All
                    </Button>{" "}
                    <Button
                      variant="outline"
                      onClick={() => {
                        setPreviewConsent("manage");
                        toast({
                          title: "Preview: Manage Preferences",
                          description: "Opens detailed preference modal",
                        });
                      }}
                      data-testid="button-preview-manage"
                    >
                      Manage Preferences
                    </Button>{" "}
                    <Button
                      variant={previewConsent === "accepted" ? "secondary" : "default"}
                      onClick={() => {
                        setPreviewConsent("accepted");
                        toast({
                          title: "Preview: Accept All",
                          description: "User accepted all cookies",
                        });
                      }}
                      data-testid="button-preview-accept-all"
                    >
                      Accept All
                    </Button>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="scanner" className="space-y-4">
          {" "}
          <div className="grid gap-4 md:grid-cols-4">
            {" "}
            <Card>
              {" "}
              <CardContent className="pt-6">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="p-2 rounded-md bg-blue-100 dark:bg-blue-900/30">
                    {" "}
                    <Globe className="h-5 w-5 text-blue-600 dark:text-blue-400" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-2xl font-bold" data-testid="text-total-properties">
                      {scannerStats.totalProperties}
                    </p>{" "}
                    <p className="text-sm text-muted-foreground">Properties Scanned</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardContent className="pt-6">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="p-2 rounded-md bg-green-100 dark:bg-green-900/30">
                    {" "}
                    <Cookie className="h-5 w-5 text-green-600 dark:text-green-400" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-2xl font-bold" data-testid="text-total-cookies-found">
                      {scannerStats.totalCookies}
                    </p>{" "}
                    <p className="text-sm text-muted-foreground">Cookies Found</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardContent className="pt-6">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="p-2 rounded-md bg-yellow-100 dark:bg-yellow-900/30">
                    {" "}
                    <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-2xl font-bold" data-testid="text-unknown-cookies">
                      {scannerStats.unknownCookies}
                    </p>{" "}
                    <p className="text-sm text-muted-foreground">Unknown Cookies</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardContent className="pt-6">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="p-2 rounded-md bg-purple-100 dark:bg-purple-900/30">
                    {" "}
                    <Clock className="h-5 w-5 text-purple-600 dark:text-purple-400" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-lg font-bold" data-testid="text-last-scan-date">
                      {" "}
                      {scannerStats.lastScanDate
                        ? format(scannerStats.lastScanDate, "MMM d, yyyy")
                        : "Never"}
                    </p>{" "}
                    <p className="text-sm text-muted-foreground">Last Scan</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-4">
              {" "}
              <div>
                {" "}
                <CardTitle>Properties</CardTitle>{" "}
                <CardDescription>Manage properties for cookie scanning</CardDescription>{" "}
              </div>{" "}
              <Dialog open={isScannerDialogOpen} onOpenChange={setIsScannerDialogOpen}>
                {" "}
                <DialogTrigger asChild>
                  <Button data-testid="button-add-property">
                    {" "}
                    <Plus className="h-4 w-4 mr-2" /> Add Property
                  </Button>
                </DialogTrigger>{" "}
                <DialogContent className="max-w-md">
                  {" "}
                  <DialogHeader>
                    {" "}
                    <DialogTitle>Add Property</DialogTitle>{" "}
                    <DialogDescription>
                      {" "}
                      Add a new property to scan for cookies
                    </DialogDescription>{" "}
                  </DialogHeader>{" "}
                  <Form {...scannerForm}>
                    {" "}
                    <form
                      onSubmit={scannerForm.handleSubmit(onScannerSubmit)}
                      className="space-y-4"
                    >
                      {" "}
                      <FormField
                        control={scannerForm.control}
                        name="propertyUrl"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Property URL</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                placeholder="https://example.com"
                                {...field}
                                data-testid="input-property-url"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={scannerForm.control}
                        name="propertyName"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Property Name (optional)</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                placeholder="My Website"
                                {...field}
                                data-testid="input-property-name"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={scannerForm.control}
                        name="scanFrequency"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Scan Frequency</FormLabel>{" "}
                            <Select onValueChange={field.onChange} value={field.value}>
                              {" "}
                              <FormControl>
                                {" "}
                                <SelectTrigger data-testid="select-scan-frequency">
                                  {" "}
                                  <SelectValue placeholder="Select frequency" />{" "}
                                </SelectTrigger>{" "}
                              </FormControl>{" "}
                              <SelectContent>
                                {" "}
                                <SelectItem value="daily">Daily</SelectItem>{" "}
                                <SelectItem value="weekly">Weekly</SelectItem>{" "}
                                <SelectItem value="monthly">Monthly</SelectItem>{" "}
                                <SelectItem value="manual">Manual</SelectItem>{" "}
                              </SelectContent>{" "}
                            </Select>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <div className="flex justify-end gap-2 pt-4">
                        {" "}
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setIsScannerDialogOpen(false);
                            scannerForm.reset();
                          }}
                        >
                          {" "}
                          Cancel
                        </Button>{" "}
                        <Button type="submit" disabled={createScannerMutation.isPending}>
                          {" "}
                          Add Property
                        </Button>{" "}
                      </div>{" "}
                    </form>{" "}
                  </Form>{" "}
                </DialogContent>{" "}
              </Dialog>{" "}
            </CardHeader>{" "}
            <CardContent className="p-0">
              {" "}
              {scannersLoading ? (
                <div className="p-6 space-y-4">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16" />
                  ))}
                </div>
              ) : (
                <Table data-testid="table-scanners">
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Property</TableHead> <TableHead>Status</TableHead>{" "}
                      <TableHead className="text-center">Cookies Found</TableHead>{" "}
                      <TableHead>Last Scan</TableHead> <TableHead>Frequency</TableHead>{" "}
                      <TableHead className="text-right">Actions</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {scanners && scanners.length > 0 ? (
                      scanners.map((scanner) => (
                        <TableRow key={scanner.id} data-testid={`row-scanner-${scanner.id}`}>
                          {" "}
                          <TableCell>
                            {" "}
                            <div>
                              {" "}
                              <p className="font-medium">
                                {scanner.propertyName || "Unnamed Property"}
                              </p>{" "}
                              <p className="text-sm text-muted-foreground truncate max-w-xs">
                                {scanner.propertyUrl}
                              </p>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <ScannerStatusBadge status={scanner.status || "pending"} />{" "}
                          </TableCell>{" "}
                          <TableCell className="text-center">
                            {" "}
                            <Badge variant="secondary" className="font-mono">
                              {" "}
                              {scanner.cookiesFound || 0}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            {scanner.lastScanAt
                              ? format(new Date(scanner.lastScanAt), "MMM d, yyyy HH:mm")
                              : "Never"}
                          </TableCell>{" "}
                          <TableCell className="capitalize">
                            {scanner.scanFrequency || "weekly"}
                          </TableCell>{" "}
                          <TableCell className="text-right">
                            {" "}
                            <div className="flex justify-end gap-1">
                              {" "}
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => triggerScanMutation.mutate(scanner.id)}
                                disabled={
                                  triggerScanMutation.isPending || scanner.status === "scanning"
                                }
                                data-testid={`button-scan-now-${scanner.id}`}
                              >
                                {" "}
                                <Play className="h-4 w-4" />{" "}
                              </Button>{" "}
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => handleViewResults(scanner.id)}
                                data-testid={`button-view-results-${scanner.id}`}
                              >
                                {" "}
                                <Eye className="h-4 w-4" />{" "}
                              </Button>{" "}
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => deleteScannerMutation.mutate(scanner.id)}
                                disabled={deleteScannerMutation.isPending}
                                data-testid={`button-delete-scanner-${scanner.id}`}
                              >
                                {" "}
                                <Trash2 className="h-4 w-4" />{" "}
                              </Button>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        {" "}
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          {" "}
                          No properties configured. Add your first property to start scanning for
                          cookies.
                        </TableCell>{" "}
                      </TableRow>
                    )}
                  </TableBody>{" "}
                </Table>
              )}
            </CardContent>{" "}
          </Card>{" "}
          <Dialog open={isResultsDialogOpen} onOpenChange={setIsResultsDialogOpen}>
            {" "}
            <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle className="flex items-center gap-2">
                  {" "}
                  <Cookie className="h-5 w-5" /> Scan Results
                </DialogTitle>{" "}
                <DialogDescription>
                  {" "}
                  {scanResults?.scanner && (
                    <span>
                      {" "}
                      {scanResults.scanner.propertyName || scanResults.scanner.propertyUrl} - Last
                      scanned:{" "}
                      {scanResults.scanner.lastScanAt
                        ? format(new Date(scanResults.scanner.lastScanAt), "MMM d, yyyy HH:mm")
                        : "Never"}
                    </span>
                  )}
                </DialogDescription>{" "}
              </DialogHeader>{" "}
              {resultsLoading ? (
                <div className="space-y-4 py-4">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-24" />
                  ))}
                </div>
              ) : scanResults?.results && scanResults.results.length > 0 ? (
                <div className="space-y-6 py-4">
                  {" "}
                  {Object.entries(groupedScanResults).map(([category, cookies]) => (
                    <div key={category} className="space-y-2">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <TypeBadge type={category} />{" "}
                        <span className="text-sm text-muted-foreground">
                          {" "}
                          ({cookies.length} cookie{cookies.length !== 1 ? "s" : ""})
                        </span>{" "}
                      </div>{" "}
                      <Table>
                        {" "}
                        <TableHeader>
                          {" "}
                          <TableRow>
                            {" "}
                            <TableHead>Cookie Name</TableHead> <TableHead>Domain</TableHead>{" "}
                            <TableHead>Expiry</TableHead> <TableHead>Description</TableHead>{" "}
                          </TableRow>{" "}
                        </TableHeader>{" "}
                        <TableBody>
                          {" "}
                          {cookies.map((cookie, idx) => (
                            <TableRow key={idx}>
                              {" "}
                              <TableCell className="font-mono text-sm">
                                {cookie.name}
                              </TableCell>{" "}
                              <TableCell className="text-sm">{cookie.domain}</TableCell>{" "}
                              <TableCell className="text-sm">{cookie.expiry}</TableCell>{" "}
                              <TableCell className="text-sm text-muted-foreground max-w-xs truncate">
                                {" "}
                                {cookie.description || "No description"}
                              </TableCell>{" "}
                            </TableRow>
                          ))}
                        </TableBody>{" "}
                      </Table>{" "}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-muted-foreground">
                  {" "}
                  No cookies found in the last scan. Run a new scan to detect cookies.
                </div>
              )}
            </DialogContent>{" "}
          </Dialog>{" "}
        </TabsContent>{" "}
        <TabsContent value="geo-rules" className="space-y-4">
          {" "}
          <div className="grid gap-4 md:grid-cols-3">
            {" "}
            <Card>
              {" "}
              <CardContent className="pt-6">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="p-2 rounded-md bg-blue-100 dark:bg-blue-900/30">
                    {" "}
                    <Globe className="h-5 w-5 text-blue-600 dark:text-blue-400" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-2xl font-bold" data-testid="text-total-regions">
                      {geoRulesStats.totalRegions}
                    </p>{" "}
                    <p className="text-sm text-muted-foreground">Regions Configured</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardContent className="pt-6">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="p-2 rounded-md bg-green-100 dark:bg-green-900/30">
                    {" "}
                    <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-2xl font-bold" data-testid="text-active-rules">
                      {geoRulesStats.activeRules}
                    </p>{" "}
                    <p className="text-sm text-muted-foreground">Active Rules</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardContent className="pt-6">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="p-2 rounded-md bg-purple-100 dark:bg-purple-900/30">
                    {" "}
                    <MapPin className="h-5 w-5 text-purple-600 dark:text-purple-400" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-lg font-bold" data-testid="text-detected-region">
                      {" "}
                      {detectedRegion?.regionName || detectedRegion?.regionCode || "Unknown"}
                    </p>{" "}
                    <p className="text-sm text-muted-foreground">Detected Region</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-4">
              {" "}
              <div>
                {" "}
                <CardTitle>Geo Consent Rules</CardTitle>{" "}
                <CardDescription>Configure consent requirements by region</CardDescription>{" "}
              </div>{" "}
              <Dialog
                open={isGeoRuleDialogOpen}
                onOpenChange={(open) => {
                  setIsGeoRuleDialogOpen(open);
                  if (!open) {
                    setEditingGeoRule(null);
                    geoRuleForm.reset();
                  }
                }}
              >
                {" "}
                <DialogTrigger asChild>
                  <Button data-testid="button-add-geo-rule">
                    {" "}
                    <Plus className="h-4 w-4 mr-2" /> Add Rule
                  </Button>
                </DialogTrigger>{" "}
                <DialogContent className="max-w-md">
                  {" "}
                  <DialogHeader>
                    {" "}
                    <DialogTitle>
                      {editingGeoRule ? "Edit Rule" : "Add Geo Consent Rule"}
                    </DialogTitle>{" "}
                    <DialogDescription>
                      {" "}
                      {editingGeoRule
                        ? "Update the geo consent rule"
                        : "Define consent requirements for a specific region"}
                    </DialogDescription>{" "}
                  </DialogHeader>{" "}
                  <Form {...geoRuleForm}>
                    {" "}
                    <form
                      onSubmit={geoRuleForm.handleSubmit(onGeoRuleSubmit)}
                      className="space-y-4"
                    >
                      {" "}
                      <FormField
                        control={geoRuleForm.control}
                        name="regionCode"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Region Code</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                placeholder="e.g., EU, US-CA, BR"
                                {...field}
                                data-testid="input-region-code"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={geoRuleForm.control}
                        name="regionName"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Region Name (optional)</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                placeholder="e.g., European Union"
                                {...field}
                                data-testid="input-region-name"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={geoRuleForm.control}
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
                                <SelectItem value="gdpr">GDPR</SelectItem>{" "}
                                <SelectItem value="ccpa">CCPA</SelectItem>{" "}
                                <SelectItem value="lgpd">LGPD</SelectItem>{" "}
                                <SelectItem value="popia">POPIA</SelectItem>{" "}
                                <SelectItem value="ndpa">NDPA (Nigeria)</SelectItem>{" "}
                                <SelectItem value="ke-dpa">KE-DPA (Kenya)</SelectItem>{" "}
                                <SelectItem value="gh-dpa">GH-DPA (Ghana)</SelectItem>{" "}
                                <SelectItem value="custom">Custom</SelectItem>{" "}
                              </SelectContent>{" "}
                            </Select>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={geoRuleForm.control}
                        name="consentModel"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Consent Model</FormLabel>{" "}
                            <Select onValueChange={field.onChange} value={field.value}>
                              {" "}
                              <FormControl>
                                {" "}
                                <SelectTrigger data-testid="select-consent-model">
                                  {" "}
                                  <SelectValue placeholder="Select consent model" />{" "}
                                </SelectTrigger>{" "}
                              </FormControl>{" "}
                              <SelectContent>
                                {" "}
                                <SelectItem value="opt_in">Opt-in</SelectItem>{" "}
                                <SelectItem value="opt_out">Opt-out</SelectItem>{" "}
                                <SelectItem value="notice_only">Notice Only</SelectItem>{" "}
                              </SelectContent>{" "}
                            </Select>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={geoRuleForm.control}
                        name="priority"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Priority</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                type="number"
                                placeholder="0"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                data-testid="input-priority"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <div className="flex justify-end gap-2 pt-4">
                        {" "}
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setIsGeoRuleDialogOpen(false);
                            setEditingGeoRule(null);
                            geoRuleForm.reset();
                          }}
                        >
                          {" "}
                          Cancel
                        </Button>{" "}
                        <Button
                          type="submit"
                          disabled={
                            createGeoRuleMutation.isPending || updateGeoRuleMutation.isPending
                          }
                        >
                          {" "}
                          {editingGeoRule ? "Update Rule" : "Add Rule"}
                        </Button>{" "}
                      </div>{" "}
                    </form>{" "}
                  </Form>{" "}
                </DialogContent>{" "}
              </Dialog>{" "}
            </CardHeader>{" "}
            <CardContent className="p-0">
              {" "}
              {geoRulesLoading ? (
                <div className="p-6 space-y-4">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16" />
                  ))}
                </div>
              ) : (
                <Table data-testid="table-geo-rules">
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Region</TableHead> <TableHead>Framework</TableHead>{" "}
                      <TableHead>Consent Model</TableHead> <TableHead>Strict Categories</TableHead>{" "}
                      <TableHead className="text-center">Status</TableHead>{" "}
                      <TableHead className="text-center">Priority</TableHead>{" "}
                      <TableHead className="text-right">Actions</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {geoRules && geoRules.length > 0 ? (
                      geoRules.map((rule) => (
                        <TableRow key={rule.id} data-testid={`row-geo-rule-${rule.id}`}>
                          {" "}
                          <TableCell>
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <Globe className="h-4 w-4 text-muted-foreground" />{" "}
                              <div>
                                {" "}
                                <p className="font-medium">
                                  {rule.regionName || rule.regionCode}
                                </p>{" "}
                                {rule.regionName && (
                                  <p className="text-xs text-muted-foreground">{rule.regionCode}</p>
                                )}
                              </div>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <FrameworkBadge framework={rule.framework || "custom"} />{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <ConsentModelBadge model={rule.consentModel || "opt_in"} />{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            {rule.strictCategories && Array.isArray(rule.strictCategories) ? (
                              (rule.strictCategories as string[]).map((cat, idx) => (
                                <Badge key={idx} variant="secondary" className="mr-1 mb-1">
                                  {" "}
                                  {cat}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-muted-foreground">All</span>
                            )}
                          </TableCell>{" "}
                          <TableCell className="text-center">
                            {" "}
                            <Switch
                              checked={rule.isActive ?? false}
                              onCheckedChange={(checked) =>
                                updateGeoRuleMutation.mutate({
                                  id: rule.id,
                                  data: { isActive: checked },
                                })
                              }
                              data-testid={`switch-active-${rule.id}`}
                            />{" "}
                          </TableCell>{" "}
                          <TableCell className="text-center">
                            {" "}
                            <Badge variant="outline" className="font-mono">
                              {" "}
                              {rule.priority || 0}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell className="text-right">
                            {" "}
                            <div className="flex justify-end gap-1">
                              {" "}
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => handleEditGeoRule(rule)}
                                data-testid={`button-edit-geo-rule-${rule.id}`}
                              >
                                {" "}
                                <Pencil className="h-4 w-4" />{" "}
                              </Button>{" "}
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => deleteGeoRuleMutation.mutate(rule.id)}
                                disabled={deleteGeoRuleMutation.isPending}
                                data-testid={`button-delete-geo-rule-${rule.id}`}
                              >
                                {" "}
                                <Trash2 className="h-4 w-4" />{" "}
                              </Button>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        {" "}
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                          {" "}
                          No geo consent rules configured. Add your first rule to define regional
                          consent requirements.
                        </TableCell>{" "}
                      </TableRow>
                    )}
                  </TableBody>{" "}
                </Table>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}

export function ConsentManagementContent() {
  return <ConsentManagement />;
}
