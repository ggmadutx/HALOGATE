import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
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
  FileText,
  FolderOpen,
  Calendar,
  Link2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Archive,
  Trash2,
  Eye,
  Image,
  Shield,
  Award,
  ClipboardList,
  FileCheck,
  BookOpen,
  FileCode,
  File,
  ExternalLink as ExternalLinkIcon,
  ArrowRight,
  Hash,
  ShieldCheck,
  Fingerprint,
  Leaf,
} from "lucide-react";
import type {
  EvidenceItem,
  EvidenceControlLink,
  EvidenceRequirement,
  PrivacyControl,
} from "@shared/schema";
import {
  insertEvidenceItemSchema,
  insertEvidenceControlLinkSchema,
  insertEvidenceRequirementSchema,
} from "@shared/schema";
import { z } from "zod";
import { format, addDays, isBefore, differenceInDays } from "date-fns";
import {
  getFreshnessState,
  getFreshnessTextColor,
  getFreshnessBgColor,
  getFreshnessLabel,
} from "@/lib/colorUtils";

const evidenceFormSchema = insertEvidenceItemSchema.extend({
  title: z.string().min(1, "Title is required"),
  documentType: z.string().min(1, "Document type is required"),
});

const linkFormSchema = insertEvidenceControlLinkSchema.extend({
  controlId: z.string().min(1, "Control is required"),
});

const requirementFormSchema = insertEvidenceRequirementSchema.extend({
  regulation: z.string().min(1, "Regulation is required"),
  requirementCode: z.string().min(1, "Requirement code is required"),
});

type EvidenceFormValues = z.infer<typeof evidenceFormSchema>;
type LinkFormValues = z.infer<typeof linkFormSchema>;
type RequirementFormValues = z.infer<typeof requirementFormSchema>;

const DOCUMENT_TYPES = [
  { value: "policy", label: "Policy", icon: FileText },
  { value: "procedure", label: "Procedure", icon: ClipboardList },
  { value: "screenshot", label: "Screenshot", icon: Image },
  { value: "certificate", label: "Certificate", icon: Award },
  { value: "audit_report", label: "Audit Report", icon: FileCheck },
  { value: "training_record", label: "Training Record", icon: BookOpen },
  { value: "contract", label: "Contract", icon: FileText },
  { value: "assessment", label: "Assessment", icon: Shield },
  { value: "log", label: "Log", icon: FileCode },
  { value: "other", label: "Other", icon: File },
];

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  active: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  archived: { bg: "bg-gray-500/10 dark:bg-gray-500/20", text: "text-gray-700 dark:text-gray-400" },
  expired: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
};

const REQUIREMENT_STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  compliant: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  due_soon: {
    bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
    text: "text-yellow-700 dark:text-yellow-400",
  },
  overdue: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
  not_started: {
    bg: "bg-gray-500/10 dark:bg-gray-500/20",
    text: "text-gray-700 dark:text-gray-400",
  },
};

const ATTESTATION_STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  unattested: {
    bg: "bg-gray-500/10 dark:bg-gray-500/20",
    text: "text-gray-700 dark:text-gray-400",
  },
  pending: {
    bg: "bg-yellow-500/10 dark:bg-yellow-500/20",
    text: "text-yellow-700 dark:text-yellow-400",
  },
  anchored: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  failed: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
};

const ATTESTATION_STATUS_LABELS: Record<string, string> = {
  unattested: "Not Anchored",
  pending: "Pending Anchor",
  anchored: "Anchored to Bitcoin",
  failed: "Failed",
};

interface AttestationStats {
  total: number;
  unattested: number;
  pending: number;
  anchored: number;
  failed: number;
  lastAttestedAt: string | null;
}

interface VerificationResult {
  verified: boolean;
  currentHash: string;
  storedHash: string | null;
  match: boolean;
  attestationStatus: string;
  explorerUrl: string | null;
  attestedAt: string | null;
  network: string | null;
  txHash: string | null;
}

const FREQUENCY_OPTIONS = [
  { value: "annual", label: "Annual" },
  { value: "quarterly", label: "Quarterly" },
  { value: "monthly", label: "Monthly" },
  { value: "on_change", label: "On Change" },
  { value: "one_time", label: "One Time" },
];

const REGULATIONS = [
  { value: "gdpr", label: "GDPR" },
  { value: "ccpa", label: "CCPA" },
  { value: "hipaa", label: "HIPAA" },
  { value: "sox", label: "SOX" },
  { value: "pci_dss", label: "PCI-DSS" },
  { value: "iso_27001", label: "ISO 27001" },
  { value: "soc2", label: "SOC 2" },
  { value: "dora", label: "DORA" },
  { value: "mica", label: "MiCA" },
];

function DocumentTypeIcon({ type }: { type: string }) {
  const docType = DOCUMENT_TYPES.find((d) => d.value === type);
  const Icon = docType?.icon || File;
  return <Icon className="h-4 w-4" />;
}

function StatusBadge({ status }: { status: string }) {
  const colors = STATUS_COLORS[status] || STATUS_COLORS.active;
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} capitalize`}>
      {" "}
      {status}
    </Badge>
  );
}

function RequirementStatusBadge({ status }: { status: string }) {
  const colors = REQUIREMENT_STATUS_COLORS[status] || REQUIREMENT_STATUS_COLORS.not_started;
  const label = status.replace(/_/g, " ");
  return (
    <Badge variant="outline" className={`${colors.bg} ${colors.text} capitalize`}>
      {" "}
      {label}
    </Badge>
  );
}

export function EvidenceLibraryContent() {
  return <EvidenceLibraryInner showPageChrome={false} />;
}

export default function EvidenceLibrary() {
  return <EvidenceLibraryInner />;
}

function EvidenceLibraryInner({ showPageChrome = true }: { showPageChrome?: boolean }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [expiryFilter, setExpiryFilter] = useState<string>("all");
  const [freshnessFilter, setFreshnessFilter] = useState<string>("all");
  const [evidencePage, setEvidencePage] = useState(0);
  const EVIDENCE_PAGE_SIZE = 50;
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false);
  const [isRequirementDialogOpen, setIsRequirementDialogOpen] = useState(false);
  const [selectedEvidence, setSelectedEvidence] = useState<EvidenceItem | null>(null);
  const [selectedTab, setSelectedTab] = useState("items");
  const [isVerificationDialogOpen, setIsVerificationDialogOpen] = useState(false);
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);
  const { toast } = useToast();

  const {
    data: evidenceItems,
    isLoading: itemsLoading,
    isError: itemsError,
  } = useQuery<EvidenceItem[]>({
    queryKey: ["/api/evidence-library/items"],
  });

  const {
    data: requirements,
    isLoading: requirementsLoading,
    isError: requirementsError,
  } = useQuery<EvidenceRequirement[]>({
    queryKey: ["/api/evidence-library/requirements"],
  });

  const { data: controls } = useQuery<PrivacyControl[]>({
    queryKey: ["/api/privacy-controls"],
  });

  const { data: evidenceLinks } = useQuery<EvidenceControlLink[]>({
    queryKey: ["/api/evidence-library/items", selectedEvidence?.id, "links"],
    enabled: !!selectedEvidence,
  });

  const { data: attestationStats } = useQuery<AttestationStats>({
    queryKey: ["/api/evidence-library/attestation-stats"],
  });

  const evidenceForm = useForm<EvidenceFormValues>({
    resolver: zodResolver(evidenceFormSchema),
    defaultValues: {
      title: "",
      documentType: "",
      fileName: "",
      fileUrl: "",
      fileSize: 0,
      status: "active",
      tags: [],
    },
  });

  const linkForm = useForm<LinkFormValues>({
    resolver: zodResolver(linkFormSchema),
    defaultValues: {
      controlId: "",
      linkType: "primary",
      notes: "",
    },
  });

  const requirementForm = useForm<RequirementFormValues>({
    resolver: zodResolver(requirementFormSchema),
    defaultValues: {
      regulation: "",
      requirementCode: "",
      requirementDescription: "",
      evidenceCategory: "",
      frequency: "annual",
      status: "not_started",
    },
  });

  const createEvidenceMutation = useMutation({
    mutationFn: async (data: EvidenceFormValues) => {
      return apiRequest("POST", "/api/evidence-library/items", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/evidence-library/items"] });
      setIsAddDialogOpen(false);
      evidenceForm.reset();
      toast({ title: "Evidence added successfully" });
    },
    onError: () => {
      toast({ title: "Failed to add evidence", variant: "destructive" });
    },
  });

  const deleteEvidenceMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/evidence-library/items/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/evidence-library/items"] });
      toast({ title: "Evidence deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete evidence", variant: "destructive" });
    },
  });

  const createLinkMutation = useMutation({
    mutationFn: async (data: LinkFormValues) => {
      return apiRequest("POST", `/api/evidence-library/items/${selectedEvidence?.id}/links`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/evidence-library/items", selectedEvidence?.id, "links"],
      });
      setIsLinkDialogOpen(false);
      linkForm.reset();
      toast({ title: "Evidence linked to control successfully" });
    },
    onError: () => {
      toast({ title: "Failed to link evidence", variant: "destructive" });
    },
  });

  const attestMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("POST", `/api/evidence-library/items/${id}/attest`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/evidence-library/items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/evidence-library/attestation-stats"] });
      toast({ title: "Evidence attestation initiated" });
    },
    onError: () => {
      toast({ title: "Failed to attest evidence", variant: "destructive" });
    },
  });

  const verifyMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("POST", `/api/evidence-library/items/${id}/verify`);
      return res.json() as Promise<VerificationResult>;
    },
    onSuccess: (data) => {
      setVerificationResult(data);
      setIsVerificationDialogOpen(true);
    },
    onError: () => {
      toast({ title: "Failed to verify evidence", variant: "destructive" });
    },
  });

  const batchAttestMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      return apiRequest("POST", "/api/evidence-library/batch-attest", { ids });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/evidence-library/items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/evidence-library/attestation-stats"] });
      toast({ title: "Batch attestation initiated" });
    },
    onError: () => {
      toast({ title: "Failed to batch attest evidence", variant: "destructive" });
    },
  });

  const createRequirementMutation = useMutation({
    mutationFn: async (data: RequirementFormValues) => {
      return apiRequest("POST", "/api/evidence-library/requirements", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/evidence-library/requirements"] });
      setIsRequirementDialogOpen(false);
      requirementForm.reset();
      toast({ title: "Requirement added successfully" });
    },
    onError: () => {
      toast({ title: "Failed to add requirement", variant: "destructive" });
    },
  });

  const seedMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/evidence-library/seed"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/evidence-library/items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/evidence-library/requirements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/evidence-library/attestation-stats"] });
    },
  });

  useEffect(() => {
    if (
      evidenceItems &&
      Array.isArray(evidenceItems) &&
      evidenceItems.length === 0 &&
      !seedMutation.isPending
    ) {
      seedMutation.mutate();
    }
  }, [evidenceItems]);

  const filteredItems =
    evidenceItems?.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = typeFilter === "all" || item.documentType === typeFilter;
      const matchesStatus = statusFilter === "all" || item.status === statusFilter;
      const itemExpiryStatus = (item as any).expiryStatus ?? computeExpiryStatus(item);
      const matchesExpiry = expiryFilter === "all" || itemExpiryStatus === expiryFilter;
      const matchesFreshness =
        freshnessFilter === "all" ||
        getFreshnessState(computeFreshnessDays(item)) === freshnessFilter;
      return matchesSearch && matchesType && matchesStatus && matchesExpiry && matchesFreshness;
    }) || [];

  // Reset to page 0 whenever filters change
  useEffect(() => {
    setEvidencePage(0);
  }, [searchQuery, typeFilter, statusFilter, expiryFilter, freshnessFilter]);

  // Page slice
  const evidencePageStart = evidencePage * EVIDENCE_PAGE_SIZE;
  const paginatedEvidenceItems = filteredItems.slice(
    evidencePageStart,
    evidencePageStart + EVIDENCE_PAGE_SIZE,
  );
  const evidenceTotalPages = Math.ceil(filteredItems.length / EVIDENCE_PAGE_SIZE);

  function computeExpiryStatus(item: any): string {
    if (!item.expirationDate) return "no_expiry";
    const exp = new Date(item.expirationDate);
    const now = new Date();
    if (exp < now) return "expired";
    if (exp <= addDays(now, 7)) return "critical";
    if (exp <= addDays(now, 30)) return "expiring_soon";
    return "ok";
  }

  function computeFreshnessDays(item: any): number {
    if (!item.uploadedAt) return 999;
    return differenceInDays(new Date(), new Date(item.uploadedAt));
  }

  const totalEvidence = evidenceItems?.length || 0;
  const linkedCount = evidenceItems?.filter((item) => item.status === "active").length || 0;
  const expiringCount =
    evidenceItems?.filter((item) => {
      if (!item.expirationDate) return false;
      const expDate = new Date(item.expirationDate);
      const thirtyDaysFromNow = addDays(new Date(), 30);
      return isBefore(expDate, thirtyDaysFromNow) && item.status === "active";
    }).length || 0;
  const requirementsDueCount =
    requirements?.filter((r) => r.status === "due_soon" || r.status === "overdue").length || 0;

  const freshCount =
    evidenceItems?.filter((item) => getFreshnessState(computeFreshnessDays(item)) === "fresh")
      .length || 0;
  const agingCount =
    evidenceItems?.filter((item) => getFreshnessState(computeFreshnessDays(item)) === "aging")
      .length || 0;
  const staleCount =
    evidenceItems?.filter((item) => getFreshnessState(computeFreshnessDays(item)) === "stale")
      .length || 0;
  const freshnessExpiredCount =
    evidenceItems?.filter((item) => getFreshnessState(computeFreshnessDays(item)) === "expired")
      .length || 0;

  const onSubmitEvidence = (data: EvidenceFormValues) => {
    createEvidenceMutation.mutate(data);
  };

  const onSubmitLink = (data: LinkFormValues) => {
    createLinkMutation.mutate(data);
  };

  const onSubmitRequirement = (data: RequirementFormValues) => {
    createRequirementMutation.mutate(data);
  };

  const handleLinkEvidence = (evidence: EvidenceItem) => {
    setSelectedEvidence(evidence);
    setIsLinkDialogOpen(true);
  };

  const handleBatchAttest = () => {
    const unattestedIds =
      evidenceItems
        ?.filter((item: any) => !item.attestationStatus || item.attestationStatus === "unattested")
        .map((item) => item.id) || [];
    if (unattestedIds.length === 0) {
      toast({ title: "No unattested evidence items found" });
      return;
    }
    batchAttestMutation.mutate(unattestedIds);
  };

  if (itemsLoading || requirementsLoading) {
    return (
      <div
        className={showPageChrome ? "container mx-auto p-6 space-y-6" : "space-y-6"}
        data-testid="loading-skeleton"
      >
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {" "}
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>{" "}
        <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  return (
    <div className={showPageChrome ? "container mx-auto p-6 space-y-6" : "space-y-6"}>
      {" "}
      {showPageChrome && (
        <>
          {" "}
          <PageBreadcrumb className="mb-4" />{" "}
          <div className="flex flex-col gap-2">
            {" "}
            <h1 className="text-2xl font-semibold" data-testid="page-title">
              Evidence Library
            </h1>{" "}
            <p className="text-muted-foreground">
              Manage compliance evidence, link to controls,
            </p>{" "}
          </div>{" "}
        </>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="card-total-evidence">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Evidence</CardTitle>{" "}
            <FolderOpen className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{totalEvidence}</div>{" "}
            <p className="text-xs text-muted-foreground">documents in library</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-linked-controls">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Active Evidence</CardTitle>{" "}
            <Link2 className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold">{linkedCount}</div>{" "}
            <p className="text-xs text-muted-foreground">available for controls</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-expiring-soon">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>{" "}
            <Clock className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {expiringCount}
            </div>{" "}
            <p className="text-xs text-muted-foreground">within 30 days</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-requirements-due">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Requirements Due</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {requirementsDueCount}
            </div>{" "}
            <p className="text-xs text-muted-foreground">need attention</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" data-testid="freshness-stats-banner">
        {" "}
        <Card data-testid="card-fresh">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Fresh</CardTitle>{" "}
            <Leaf className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {freshCount}
            </div>{" "}
            <p className="text-xs text-muted-foreground">updated &lt;30 days</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-aging">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Aging</CardTitle>{" "}
            <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
              {agingCount}
            </div>{" "}
            <p className="text-xs text-muted-foreground">30–60 days old</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-stale">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Stale</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-orange-600 dark:text-orange-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {staleCount}
            </div>{" "}
            <p className="text-xs text-muted-foreground">60–90 days old</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-freshness-expired">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Overdue Refresh</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {freshnessExpiredCount}
            </div>{" "}
            <p className="text-xs text-muted-foreground">90+ days old</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>
      {attestationStats && (
        <div
          className="grid grid-cols-1 md:grid-cols-5 gap-4"
          data-testid="attestation-stats-banner"
        >
          {" "}
          <Card data-testid="card-attestation-total">
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              {" "}
              <CardTitle className="text-sm font-medium">Total Items</CardTitle>{" "}
              <FolderOpen className="h-4 w-4 text-muted-foreground" />{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="text-2xl font-bold">{attestationStats.total}</div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-attestation-anchored">
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              {" "}
              <CardTitle className="text-sm font-medium">Attested</CardTitle>{" "}
              <ShieldCheck className="h-4 w-4 text-green-600 dark:text-green-400" />{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {attestationStats.anchored}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-attestation-unattested">
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              {" "}
              <CardTitle className="text-sm font-medium">Unattested</CardTitle>{" "}
              <Fingerprint className="h-4 w-4 text-muted-foreground" />{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="text-2xl font-bold">{attestationStats.unattested}</div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-attestation-pending">
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              {" "}
              <CardTitle className="text-sm font-medium">Pending</CardTitle>{" "}
              <Clock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                {attestationStats.pending}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card data-testid="card-attestation-failed">
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              {" "}
              <CardTitle className="text-sm font-medium">Failed</CardTitle>{" "}
              <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                {attestationStats.failed}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>
      )}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        {" "}
        <div className="flex flex-wrap items-center justify-between gap-4">
          {" "}
          <TabsList>
            {" "}
            <TabsTrigger value="items" data-testid="tab-items">
              Evidence Items
            </TabsTrigger>{" "}
            <TabsTrigger value="requirements" data-testid="tab-requirements">
              Requirements
            </TabsTrigger>{" "}
          </TabsList>{" "}
          {selectedTab === "items" && (
            <div className="flex flex-wrap items-center gap-2">
              {" "}
              <Button
                variant="outline"
                onClick={handleBatchAttest}
                disabled={batchAttestMutation.isPending}
                data-testid="button-batch-attest"
              >
                {" "}
                <ShieldCheck className="h-4 w-4 mr-2" />{" "}
                {batchAttestMutation.isPending ? "Attesting..." : "Batch Attest All"}
              </Button>{" "}
              <Button onClick={() => setIsAddDialogOpen(true)} data-testid="button-add-evidence">
                {" "}
                <Plus className="h-4 w-4 mr-2" /> Add Evidence
              </Button>{" "}
            </div>
          )}
          {selectedTab === "requirements" && (
            <Button
              onClick={() => setIsRequirementDialogOpen(true)}
              data-testid="button-add-requirement"
            >
              {" "}
              <Plus className="h-4 w-4 mr-2" /> Add Requirement
            </Button>
          )}
        </div>{" "}
        <TabsContent value="items" className="space-y-4">
          {" "}
          <div className="flex flex-wrap items-center gap-4">
            {" "}
            <div className="relative flex-1 min-w-[200px]">
              {" "}
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
              <Input
                placeholder="Search evidence..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-evidence"
              />{" "}
            </div>{" "}
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              {" "}
              <SelectTrigger className="w-[180px]" data-testid="select-type-filter">
                {" "}
                <SelectValue placeholder="Document type" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Types</SelectItem>{" "}
                {DOCUMENT_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>{" "}
            </Select>{" "}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              {" "}
              <SelectTrigger className="w-[150px]" data-testid="select-status-filter">
                {" "}
                <SelectValue placeholder="Status" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Status</SelectItem>{" "}
                <SelectItem value="active">Active</SelectItem>{" "}
                <SelectItem value="archived">Archived</SelectItem>{" "}
                <SelectItem value="expired">Expired</SelectItem>{" "}
              </SelectContent>{" "}
            </Select>{" "}
            <Select value={expiryFilter} onValueChange={setExpiryFilter}>
              {" "}
              <SelectTrigger className="w-[160px]" data-testid="select-expiry-filter">
                {" "}
                <SelectValue placeholder="Expiry Risk" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Expiry</SelectItem>{" "}
                <SelectItem value="expired">Expired</SelectItem>{" "}
                <SelectItem value="critical">Critical (≤7d)</SelectItem>{" "}
                <SelectItem value="expiring_soon">Expiring Soon (≤30d)</SelectItem>{" "}
                <SelectItem value="ok">OK</SelectItem>{" "}
                <SelectItem value="no_expiry">No Expiry</SelectItem>{" "}
              </SelectContent>{" "}
            </Select>{" "}
            <Select value={freshnessFilter} onValueChange={setFreshnessFilter}>
              {" "}
              <SelectTrigger className="w-[160px]" data-testid="select-freshness-filter">
                {" "}
                <SelectValue placeholder="Freshness" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Freshness</SelectItem>{" "}
                <SelectItem value="fresh">Fresh (&lt;30d)</SelectItem>{" "}
                <SelectItem value="aging">Aging (30–60d)</SelectItem>{" "}
                <SelectItem value="stale">Stale (60–90d)</SelectItem>{" "}
                <SelectItem value="expired">Expired (90d+)</SelectItem>{" "}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
          <Card>
            {" "}
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Document</TableHead> <TableHead>Type</TableHead>{" "}
                  <TableHead>Status</TableHead> <TableHead>Integrity</TableHead>{" "}
                  <TableHead>Uploaded</TableHead> <TableHead>Freshness</TableHead>{" "}
                  <TableHead>Expiration</TableHead>{" "}
                  <TableHead className="text-right">Actions</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {filteredItems.length === 0 ? (
                  <TableRow>
                    {" "}
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      {" "}
                      No evidence items found
                    </TableCell>{" "}
                  </TableRow>
                ) : (
                  paginatedEvidenceItems.map((item) => (
                    <TableRow key={item.id} data-testid={`row-evidence-${item.id}`}>
                      {" "}
                      <TableCell>
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          <div className="p-2 bg-muted rounded-md">
                            {" "}
                            <DocumentTypeIcon type={item.documentType} />{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <div className="font-medium">{item.title}</div>{" "}
                            <div className="text-sm text-muted-foreground line-clamp-1">
                              {" "}
                              {item.description || item.fileName || "No description"}
                            </div>{" "}
                          </div>{" "}
                        </div>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge variant="secondary" className="capitalize">
                          {" "}
                          {item.documentType.replace(/_/g, " ")}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <StatusBadge status={item.status || "active"} />{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        {(() => {
                          const status = item.attestationStatus || "unattested";
                          const colors =
                            ATTESTATION_STATUS_COLORS[status] ||
                            ATTESTATION_STATUS_COLORS.unattested;
                          const label = ATTESTATION_STATUS_LABELS[status] || "Not Anchored";
                          return (
                            <div className="flex items-center gap-1">
                              {" "}
                              <Badge
                                variant="outline"
                                className={`${colors.bg} ${colors.text}`}
                                data-testid={`badge-attestation-${item.id}`}
                              >
                                {" "}
                                {label}
                              </Badge>{" "}
                              {status === "anchored" && item.attestationExplorerUrl && (
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-6 w-6"
                                  onClick={() => window.open(item.attestationExplorerUrl, "_blank")}
                                  data-testid={`link-explorer-${item.id}`}
                                >
                                  {" "}
                                  <ExternalLinkIcon className="h-3 w-3" />{" "}
                                </Button>
                              )}
                            </div>
                          );
                        })()}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        {item.uploadedAt ? format(new Date(item.uploadedAt), "MMM d, yyyy") : "-"}
                      </TableCell>{" "}
                      <TableCell>
                        {(() => {
                          if (!item.uploadedAt)
                            return <span className="text-muted-foreground text-xs">—</span>;
                          const st = getFreshnessState(computeFreshnessDays(item));
                          return (
                            <Badge
                              variant="outline"
                              className={`${getFreshnessBgColor(st)} ${getFreshnessTextColor(st)}`}
                              data-testid={`badge-freshness-${item.id}`}
                            >
                              {getFreshnessLabel(st)}
                            </Badge>
                          );
                        })()}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        {item.expirationDate ? (
                          <div className="flex flex-col gap-0.5">
                            {" "}
                            <span>{format(new Date(item.expirationDate), "MMM d, yyyy")}</span>{" "}
                            {(() => {
                              const es = (item as any).expiryStatus ?? computeExpiryStatus(item);
                              const badgeMap: Record<string, { cls: string; label: string }> = {
                                expired: {
                                  cls: "bg-red-500/10 text-red-600 border-red-200",
                                  label: "Expired",
                                },
                                critical: {
                                  cls: "bg-red-500/10 text-red-600 border-red-200",
                                  label: "Critical",
                                },
                                expiring_soon: {
                                  cls: "bg-amber-500/10 text-amber-600 border-amber-200",
                                  label: "Expiring Soon",
                                },
                                ok: {
                                  cls: "bg-green-500/10 text-green-700 border-green-200",
                                  label: "OK",
                                },
                              };
                              const badge = badgeMap[es];
                              if (!badge) return null;
                              return (
                                <span
                                  className={`inline-flex items-center rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${badge.cls}`}
                                >
                                  {" "}
                                  {badge.label}
                                </span>
                              );
                            })()}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">No expiration</span>
                        )}
                      </TableCell>{" "}
                      <TableCell className="text-right">
                        {" "}
                        <div className="flex items-center justify-end gap-1">
                          {" "}
                          {item.fileUrl && (
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => window.open(item.fileUrl!, "_blank")}
                              data-testid={`button-view-${item.id}`}
                            >
                              {" "}
                              <ExternalLinkIcon className="h-4 w-4" />{" "}
                            </Button>
                          )}
                          {item.attestationStatus !== "anchored" && (
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => attestMutation.mutate(item.id)}
                              disabled={attestMutation.isPending}
                              data-testid={`button-attest-${item.id}`}
                            >
                              {" "}
                              <Shield className="h-4 w-4" />{" "}
                            </Button>
                          )}
                          {item.attestationStatus === "anchored" && (
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => verifyMutation.mutate(item.id)}
                              disabled={verifyMutation.isPending}
                              data-testid={`button-verify-${item.id}`}
                            >
                              {" "}
                              <CheckCircle2 className="h-4 w-4" />{" "}
                            </Button>
                          )}
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleLinkEvidence(item)}
                            data-testid={`button-link-${item.id}`}
                          >
                            {" "}
                            <Link2 className="h-4 w-4" />{" "}
                          </Button>{" "}
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => deleteEvidenceMutation.mutate(item.id)}
                            data-testid={`button-delete-${item.id}`}
                          >
                            {" "}
                            <Trash2 className="h-4 w-4" />{" "}
                          </Button>{" "}
                        </div>{" "}
                      </TableCell>{" "}
                    </TableRow>
                  ))
                )}
              </TableBody>{" "}
            </Table>{" "}
            {evidenceTotalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t text-sm text-muted-foreground">
                {" "}
                <span>
                  {" "}
                  Showing {evidencePageStart + 1}–
                  {Math.min(evidencePageStart + EVIDENCE_PAGE_SIZE, filteredItems.length)} of{" "}
                  {filteredItems.length}
                </span>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <button
                    className="px-3 py-1 rounded border text-sm disabled:opacity-40"
                    onClick={() => setEvidencePage((p) => p - 1)}
                    disabled={evidencePage === 0}
                  >
                    {" "}
                    Previous
                  </button>{" "}
                  <span>
                    Page {evidencePage + 1} of {evidenceTotalPages}
                  </span>{" "}
                  <button
                    className="px-3 py-1 rounded border text-sm disabled:opacity-40"
                    onClick={() => setEvidencePage((p) => p + 1)}
                    disabled={evidencePage >= evidenceTotalPages - 1}
                  >
                    {" "}
                    Next
                  </button>{" "}
                </div>{" "}
              </div>
            )}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="requirements" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Requirement</TableHead> <TableHead>Regulation</TableHead>{" "}
                  <TableHead>Frequency</TableHead> <TableHead>Status</TableHead>{" "}
                  <TableHead>Next Due</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {!requirements || requirements.length === 0 ? (
                  <TableRow>
                    {" "}
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      {" "}
                      No evidence requirements defined
                    </TableCell>{" "}
                  </TableRow>
                ) : (
                  requirements.map((req) => (
                    <TableRow key={req.id} data-testid={`row-requirement-${req.id}`}>
                      {" "}
                      <TableCell>
                        {" "}
                        <div>
                          {" "}
                          <div className="font-medium">{req.requirementCode}</div>{" "}
                          <div className="text-sm text-muted-foreground line-clamp-1">
                            {" "}
                            {req.requirementDescription || "No description"}
                          </div>{" "}
                        </div>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge variant="secondary" className="uppercase">
                          {" "}
                          {req.regulation}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell className="capitalize">
                        {" "}
                        {req.frequency?.replace(/_/g, " ") || "-"}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <RequirementStatusBadge status={req.status || "not_started"} />{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        {req.nextDueDate ? format(new Date(req.nextDueDate), "MMM d, yyyy") : "-"}
                      </TableCell>{" "}
                    </TableRow>
                  ))
                )}
              </TableBody>{" "}
            </Table>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Add Evidence</DialogTitle>{" "}
            <DialogDescription> Add a new evidence document to the library</DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...evidenceForm}>
            {" "}
            <form onSubmit={evidenceForm.handleSubmit(onSubmitEvidence)} className="space-y-4">
              {" "}
              <FormField
                control={evidenceForm.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Title</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input
                        placeholder="Evidence title"
                        {...field}
                        data-testid="input-evidence-title"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={evidenceForm.control}
                name="documentType"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Document Type</FormLabel>{" "}
                    <Select onValueChange={field.onChange} value={field.value}>
                      {" "}
                      <FormControl>
                        {" "}
                        <SelectTrigger data-testid="select-document-type">
                          {" "}
                          <SelectValue placeholder="Select type" />{" "}
                        </SelectTrigger>{" "}
                      </FormControl>{" "}
                      <SelectContent>
                        {" "}
                        {DOCUMENT_TYPES.map((type) => (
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
                control={evidenceForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Description</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Textarea
                        placeholder="Brief description"
                        {...field}
                        value={field.value || ""}
                        data-testid="input-evidence-description"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <FormField
                  control={evidenceForm.control}
                  name="fileName"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>File Name</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          placeholder="document.pdf"
                          {...field}
                          value={field.value || ""}
                          data-testid="input-file-name"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={evidenceForm.control}
                  name="fileUrl"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>File URL</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          placeholder="https://..."
                          {...field}
                          value={field.value || ""}
                          data-testid="input-file-url"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>{" "}
              <FormField
                control={evidenceForm.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Status</FormLabel>{" "}
                    <Select onValueChange={field.onChange} value={field.value || "active"}>
                      {" "}
                      <FormControl>
                        {" "}
                        <SelectTrigger data-testid="select-evidence-status">
                          {" "}
                          <SelectValue placeholder="Select status" />{" "}
                        </SelectTrigger>{" "}
                      </FormControl>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="active">Active</SelectItem>{" "}
                        <SelectItem value="archived">Archived</SelectItem>{" "}
                        <SelectItem value="expired">Expired</SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <DialogFooter>
                {" "}
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  {" "}
                  Cancel
                </Button>{" "}
                <Button
                  type="submit"
                  disabled={createEvidenceMutation.isPending}
                  data-testid="button-submit-evidence"
                >
                  {" "}
                  {createEvidenceMutation.isPending ? "Adding..." : "Add Evidence"}
                </Button>{" "}
              </DialogFooter>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={isLinkDialogOpen} onOpenChange={setIsLinkDialogOpen}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Link to Control</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Link "{selectedEvidence?.title}" to a privacy control
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...linkForm}>
            {" "}
            <form onSubmit={linkForm.handleSubmit(onSubmitLink)} className="space-y-4">
              {" "}
              <FormField
                control={linkForm.control}
                name="controlId"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Control</FormLabel>{" "}
                    <Select onValueChange={field.onChange} value={field.value}>
                      {" "}
                      <FormControl>
                        {" "}
                        <SelectTrigger data-testid="select-control">
                          {" "}
                          <SelectValue placeholder="Select a control" />{" "}
                        </SelectTrigger>{" "}
                      </FormControl>{" "}
                      <SelectContent>
                        {" "}
                        {controls?.map((control) => (
                          <SelectItem key={control.id} value={control.id}>
                            {" "}
                            {control.controlId} - {control.title}
                          </SelectItem>
                        ))}
                      </SelectContent>{" "}
                    </Select>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={linkForm.control}
                name="linkType"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Link Type</FormLabel>{" "}
                    <Select onValueChange={field.onChange} value={field.value || "primary"}>
                      {" "}
                      <FormControl>
                        {" "}
                        <SelectTrigger data-testid="select-link-type">
                          {" "}
                          <SelectValue placeholder="Select type" />{" "}
                        </SelectTrigger>{" "}
                      </FormControl>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="primary">Primary Evidence</SelectItem>{" "}
                        <SelectItem value="supporting">Supporting Evidence</SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={linkForm.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Notes</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Textarea
                        placeholder="Additional notes..."
                        {...field}
                        value={field.value || ""}
                        data-testid="input-link-notes"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <DialogFooter>
                {" "}
                <Button type="button" variant="outline" onClick={() => setIsLinkDialogOpen(false)}>
                  {" "}
                  Cancel
                </Button>{" "}
                <Button
                  type="submit"
                  disabled={createLinkMutation.isPending}
                  data-testid="button-submit-link"
                >
                  {" "}
                  {createLinkMutation.isPending ? "Linking..." : "Link Evidence"}
                </Button>{" "}
              </DialogFooter>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog open={isRequirementDialogOpen} onOpenChange={setIsRequirementDialogOpen}>
        {" "}
        <DialogContent className="max-w-lg">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Add Evidence Requirement</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Define a new evidence collection requirement
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...requirementForm}>
            {" "}
            <form
              onSubmit={requirementForm.handleSubmit(onSubmitRequirement)}
              className="space-y-4"
            >
              {" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <FormField
                  control={requirementForm.control}
                  name="regulation"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Regulation</FormLabel>{" "}
                      <Select onValueChange={field.onChange} value={field.value}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger data-testid="select-regulation">
                            {" "}
                            <SelectValue placeholder="Select" />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          {REGULATIONS.map((reg) => (
                            <SelectItem key={reg.value} value={reg.value}>
                              {reg.label}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={requirementForm.control}
                  name="requirementCode"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Requirement Code</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          placeholder="e.g., GDPR-5.1"
                          {...field}
                          data-testid="input-requirement-code"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>{" "}
              <FormField
                control={requirementForm.control}
                name="requirementDescription"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Description</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Textarea
                        placeholder="Describe the requirement..."
                        {...field}
                        value={field.value || ""}
                        data-testid="input-requirement-description"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <div className="grid grid-cols-2 gap-4">
                {" "}
                <FormField
                  control={requirementForm.control}
                  name="evidenceCategory"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Evidence Category</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input
                          placeholder="e.g., Policy"
                          {...field}
                          value={field.value || ""}
                          data-testid="input-evidence-category"
                        />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={requirementForm.control}
                  name="frequency"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Frequency</FormLabel>{" "}
                      <Select onValueChange={field.onChange} value={field.value || "annual"}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger data-testid="select-frequency">
                            {" "}
                            <SelectValue placeholder="Select" />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          {FREQUENCY_OPTIONS.map((opt) => (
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
                control={requirementForm.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Status</FormLabel>{" "}
                    <Select onValueChange={field.onChange} value={field.value || "not_started"}>
                      {" "}
                      <FormControl>
                        {" "}
                        <SelectTrigger data-testid="select-requirement-status">
                          {" "}
                          <SelectValue placeholder="Select status" />{" "}
                        </SelectTrigger>{" "}
                      </FormControl>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="not_started">Not Started</SelectItem>{" "}
                        <SelectItem value="compliant">Compliant</SelectItem>{" "}
                        <SelectItem value="due_soon">Due Soon</SelectItem>{" "}
                        <SelectItem value="overdue">Overdue</SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <DialogFooter>
                {" "}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsRequirementDialogOpen(false)}
                >
                  {" "}
                  Cancel
                </Button>{" "}
                <Button
                  type="submit"
                  disabled={createRequirementMutation.isPending}
                  data-testid="button-submit-requirement"
                >
                  {" "}
                  {createRequirementMutation.isPending ? "Adding..." : "Add Requirement"}
                </Button>{" "}
              </DialogFooter>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      <Dialog
        open={isVerificationDialogOpen}
        onOpenChange={setIsVerificationDialogOpen}
        data-testid="dialog-verification-result"
      >
        {" "}
        <DialogContent className="max-w-lg" data-testid="dialog-verification-result">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              {verificationResult?.verified ? (
                <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
              )}
              {verificationResult?.verified ? "Integrity Verified" : "Integrity Check Failed"}
            </DialogTitle>{" "}
            <DialogDescription>
              {" "}
              {verificationResult?.verified
                ? "The evidence integrity check passed. The content has not been tampered with."
                : "The evidence integrity check failed. The content may have been modified."}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          {verificationResult && (
            <div className="space-y-4">
              {" "}
              <div className="space-y-2">
                {" "}
                <Label className="text-sm font-medium">Hash Comparison</Label>{" "}
                <div className="space-y-1">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Badge
                      variant="outline"
                      className={
                        verificationResult.match
                          ? "bg-green-500/10 dark:bg-green-500/20 text-green-700 dark:text-green-400"
                          : "bg-red-500/10 dark:bg-red-500/20 text-red-700 dark:text-red-400"
                      }
                    >
                      {" "}
                      {verificationResult.match ? "Match" : "Mismatch"}
                    </Badge>{" "}
                  </div>{" "}
                  <div
                    className="text-xs font-mono bg-muted p-2 rounded-md break-all"
                    data-testid="text-stored-hash"
                  >
                    {" "}
                    <span className="text-muted-foreground">Stored: </span>
                    {verificationResult.storedHash || "N/A"}
                  </div>{" "}
                  <div
                    className="text-xs font-mono bg-muted p-2 rounded-md break-all"
                    data-testid="text-current-hash"
                  >
                    {" "}
                    <span className="text-muted-foreground">Current: </span>
                    {verificationResult.currentHash}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label className="text-sm font-medium">Attestation Details</Label>{" "}
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {" "}
                  <div>
                    {" "}
                    <span className="text-muted-foreground">Network</span>{" "}
                    <p className="font-medium" data-testid="text-network">
                      {verificationResult.network || "N/A"}
                    </p>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <span className="text-muted-foreground">Status</span>{" "}
                    <p className="font-medium capitalize" data-testid="text-attestation-status">
                      {verificationResult.attestationStatus}
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                {verificationResult.txHash && (
                  <div
                    className="text-xs font-mono bg-muted p-2 rounded-md break-all"
                    data-testid="text-tx-hash"
                  >
                    {" "}
                    <span className="text-muted-foreground">Tx Hash: </span>
                    {verificationResult.txHash}
                  </div>
                )}
                {verificationResult.attestedAt && (
                  <div className="text-sm" data-testid="text-attested-at">
                    {" "}
                    <span className="text-muted-foreground">Attested: </span>{" "}
                    {format(new Date(verificationResult.attestedAt), "MMM d, yyyy 'at' h:mm a")}
                  </div>
                )}
              </div>{" "}
              {verificationResult.explorerUrl && (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => window.open(verificationResult.explorerUrl!, "_blank")}
                  data-testid="button-open-explorer"
                >
                  {" "}
                  <ExternalLinkIcon className="h-4 w-4 mr-2" /> View on Explorer
                </Button>
              )}
            </div>
          )}
          <DialogFooter>
            {" "}
            <Button variant="outline" onClick={() => setIsVerificationDialogOpen(false)}>
              {" "}
              Close
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      {/* Related Tools */}
      <Card className="mt-6">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg">Related Tools</CardTitle>{" "}
          <CardDescription>
            Navigate to related compliance tools that work together with your evidence library
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {" "}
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
                    Track audit engagements, findings, and corrective actions in one place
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
                    Map controls to frameworks and link evidence to demonstrate compliance
                  </p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/audit-package-export">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-audit-package-export"
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">Audit Package Export</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    Bundle evidence and controls into auditor-ready packages for review
                  </p>{" "}
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/auditor-workspace">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-auditor-workspace"
              >
                {" "}
                <div>
                  {" "}
                  <p className="font-medium">Auditor Workspace</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    Give your auditor secure access to review evidence and leave feedback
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
