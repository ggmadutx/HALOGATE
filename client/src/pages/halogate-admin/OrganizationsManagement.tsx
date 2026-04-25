import { useState, useMemo, useEffect, useRef } from "react";
import { useSearch } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  Building2,
  Plus,
  Search,
  Loader2,
  MoreHorizontal,
  DollarSign,
  Activity,
  FileText,
  AlertCircle,
  Users,
  RefreshCw,
  TrendingUp,
  ShieldAlert,
  ArrowRight,
  Globe,
  Briefcase,
} from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import {
  PremiumCard,
  PremiumCardContent,
  PremiumCardHeader,
  PremiumCardTitle,
  PremiumCardDescription,
} from "@/components/ui/premium/PremiumCard";
import { GlassyProgress } from "@/components/ui/premium/GlassyProgress";

interface TenantSummary {
  id: string;
  name: string | null;
  industry: string | null;
  size: string | null;
  subscriptionTier: string | null;
  headquarters: string | null;
  createdAt: string | null;
  onboardingCompleted: boolean | null;
  riskScore?: number; // Added for premium UI
}

const SUBSCRIPTION_TIERS = [
  { value: "essentials", label: "Essentials" },
  { value: "professional", label: "Professional" },
  { value: "business", label: "Business" },
  { value: "enterprise", label: "Enterprise" },
  { value: "protocol", label: "Protocol" },
  { value: "exchange", label: "Exchange" },
  { value: "global", label: "Global" },
];

const INDUSTRIES = [
  { value: "fintech", label: "Fintech" },
  { value: "digital_assets", label: "Digital Assets" },
  { value: "exchange", label: "Financial Exchange" },
  { value: "banking", label: "Banking & Payments" },
  { value: "healthcare", label: "Healthcare" },
  { value: "ecommerce", label: "E-Commerce" },
  { value: "saas", label: "SaaS" },
  { value: "insurance", label: "Insurance" },
  { value: "infrastructure", label: "Infrastructure" },
];

interface CreateOrgFormData {
  name: string;
  industry: string;
  size: string;
  headquarters: string;
  subscriptionTier: string;
  description: string;
  jurisdictions: string[];
  regulations: string[];
}

const AVAILABLE_JURISDICTIONS = [
  { id: "us", label: "United States" },
  { id: "eu", label: "European Union" },
  { id: "uk", label: "United Kingdom" },
  { id: "nigeria", label: "Nigeria" },
  { id: "south_africa", label: "South Africa" },
  { id: "uae", label: "UAE (VARA)" },
  { id: "singapore", label: "Singapore" },
];

const AVAILABLE_REGULATIONS = [
  { id: "gdpr", label: "GDPR" },
  { id: "ccpa", label: "CCPA/CPRA" },
  { id: "mica", label: "MiCA" },
  { id: "dora", label: "DORA" },
  { id: "soc2", label: "SOC 2" },
  { id: "hipaa", label: "HIPAA" },
  { id: "iso27001", label: "ISO 27001" },
  { id: "ndpa", label: "NDPA (Nigeria)" },
  { id: "popia", label: "POPIA (South Africa)" },
];

export default function OrganizationsManagement() {
  const { toast } = useToast();
  const searchString = useSearch();
  const { deepLinkTenantId, deepLinkVendorId } = useMemo(() => {
    const params = new URLSearchParams(searchString);
    return {
      deepLinkTenantId: params.get("tenantId") ?? params.get("id") ?? undefined,
      deepLinkVendorId: params.get("vendorId") ?? undefined,
    };
  }, [searchString]);
  const [searchQuery, setSearchQuery] = useState("");
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [formData, setFormData] = useState<CreateOrgFormData>({
    name: "",
    industry: "",
    size: "",
    headquarters: "",
    subscriptionTier: "essentials",
    description: "",
    jurisdictions: [],
    regulations: [],
  });

  const {
    data: organizationsResponse,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery<{ data: TenantSummary[]; pagination: { total: number } }>({
    queryKey: ["/api/platform/tenants"],
    staleTime: 30000,
  });

  const organizations = organizationsResponse?.data || [];

  const createOrgMutation = useMutation({
    mutationFn: async (data: CreateOrgFormData) => {
      // Logic: Preserve IDs unchanged, use form data for regions/regs
      return await apiRequest("POST", "/api/lifecycle/org-profiles", {
        ...data,
        jurisdictions: data.jurisdictions,
        regulations: data.regulations,
      });
    },
    onSuccess: () => {
      toast({
        title: "Organization Created",
        description: "The organization has been mapped and initialized.",
      });
      setCreateDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/platform/tenants"] });
    },
  });

  // Scroll the deep-linked tenant card into view once the list loads.
  const scrolledRef = useRef<string | null>(null);
  useEffect(() => {
    if (!deepLinkTenantId || scrolledRef.current === deepLinkTenantId) return;
    if (!organizations.some((o) => o.id === deepLinkTenantId)) return;
    scrolledRef.current = deepLinkTenantId;
    requestAnimationFrame(() => {
      const el = document.querySelector(`[data-testid="card-org-${deepLinkTenantId}"]`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }, [deepLinkTenantId, organizations]);

  // Vendor deep-link: when staff arrive with ?vendorId, automatically open
  // the vendor record in an inline detail dialog. We fetch the vendor by id
  // (server enforces tenant access) so staff land on the concrete record
  // without an extra navigation step.
  const matchedOrg = useMemo(
    () => (deepLinkTenantId ? organizations.find((o) => o.id === deepLinkTenantId) : undefined),
    [organizations, deepLinkTenantId],
  );

  const [vendorDialogOpen, setVendorDialogOpen] = useState(false);
  const openedVendorRef = useRef<string | null>(null);
  useEffect(() => {
    if (!deepLinkVendorId || openedVendorRef.current === deepLinkVendorId) return;
    openedVendorRef.current = deepLinkVendorId;
    setVendorDialogOpen(true);
  }, [deepLinkVendorId]);

  type VendorRecord = {
    id: string;
    name?: string;
    orgProfileId?: string | null;
    category?: string;
    riskLevel?: string;
    contactEmail?: string;
    description?: string;
  };
  const {
    data: vendorRecord,
    isLoading: vendorLoading,
    isError: vendorError,
  } = useQuery<VendorRecord>({
    queryKey: ["/api/vendors", deepLinkVendorId, "tenant", deepLinkTenantId],
    enabled: vendorDialogOpen && !!deepLinkVendorId && !!deepLinkTenantId,
    queryFn: async () => {
      const res = await fetch(
        `/api/vendors/${deepLinkVendorId}?tenantId=${encodeURIComponent(deepLinkTenantId!)}`,
        { credentials: "include" },
      );
      if (!res.ok) throw new Error(`${res.status}: ${res.statusText}`);
      return res.json();
    },
  });

  const filteredOrgs = organizations.filter((org) => {
    if (deepLinkTenantId && org.id !== deepLinkTenantId) return false;
    const matchesSearch =
      !searchQuery ||
      org.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      org.industry?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTier = tierFilter === "all" || org.subscriptionTier === tierFilter;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && org.onboardingCompleted) ||
      (statusFilter === "onboarding" && !org.onboardingCompleted);
    return matchesSearch && matchesTier && matchesStatus;
  });

  return (
    <div className="space-y-8 pb-12 animate-premium-in">
      {/* Header & Stats Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-black text-foreground tracking-tight">
            Organization <span className="text-primary">Ecosystem</span>
          </h1>
          <p className="text-muted-foreground mt-1">
            Holistic multi-tenant management and risk oversight.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={() => setCreateDialogOpen(true)}
            className="rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all font-bold"
          >
            <Plus className="h-4 w-4 mr-2" /> Provision Tenant
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="rounded-xl"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw className={cn("h-4 w-4", isFetching && "animate-spin")} />
          </Button>
        </div>
      </div>

      {deepLinkVendorId && deepLinkTenantId && (
        <div
          className="glass-panel p-4 rounded-2xl border border-amber-500/40 bg-amber-500/5 flex flex-wrap items-center justify-between gap-3"
          data-testid="banner-vendor-deeplink"
        >
          <div className="flex items-center gap-3 text-sm">
            <Briefcase className="h-4 w-4 text-amber-500" />
            <div>
              <p className="font-semibold">
                Vendor focus
                {matchedOrg ? <> — {matchedOrg.name || "Tenant"}</> : null}
              </p>
              <p className="text-xs text-muted-foreground font-mono">
                Vendor: {deepLinkVendorId} · Tenant: {deepLinkTenantId}
              </p>
            </div>
          </div>
          <Link
            href={`/halogate-admin/customer-health?org=${deepLinkTenantId}&vendor=${deepLinkVendorId}`}
          >
            <Button size="sm" variant="outline" data-testid="button-open-vendor">
              Open vendor in Intelligence Feed
            </Button>
          </Link>
        </div>
      )}

      {/* Advanced Filter Bar */}
      <div className="glass-panel p-4 rounded-2xl flex flex-wrap items-center gap-4 border-border/50">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
          <Input
            placeholder="Search clusters, industries, or identifiers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-muted/20 border-border rounded-xl focus-visible:ring-primary/50"
          />
        </div>
        <Select value={tierFilter} onValueChange={setTierFilter}>
          <SelectTrigger className="w-44 bg-muted/20 border-border rounded-xl">
            <SelectValue placeholder="All Tiers" />
          </SelectTrigger>
          <SelectContent className="glass-panel">
            <SelectItem value="all">Every Tier</SelectItem>
            {SUBSCRIPTION_TIERS.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40 bg-muted/20 border-border rounded-xl">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent className="glass-panel">
            <SelectItem value="all">Every Status</SelectItem>
            <SelectItem value="active">Active Tenants</SelectItem>
            <SelectItem value="onboarding">In Onboarding</SelectItem>
          </SelectContent>
        </Select>
        <Badge
          variant="outline"
          className="ml-auto border-border text-muted-foreground/50 font-mono tracking-tighter"
        >
          TOTAL_NODES: {organizations.length}
        </Badge>
      </div>

      {/* Main Grid View */}
      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64 w-full rounded-2xl bg-muted/20" />
          ))}
        </div>
      ) : filteredOrgs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center glass-panel rounded-3xl">
          <Building2 className="h-16 w-16 text-muted-foreground/20 mb-4" />
          <h3 className="text-xl font-bold text-muted-foreground">No Tenants Found</h3>
          <p className="text-muted-foreground max-w-sm mt-2">
            No organizations match your current ecosystem filters.
          </p>
          <Button
            variant="ghost"
            onClick={() => {
              setSearchQuery("");
              setTierFilter("all");
              setStatusFilter("all");
            }}
            className="mt-4 text-primary"
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredOrgs.map((org) => (
            <PremiumCard
              key={org.id}
              glow={org.onboardingCompleted === false}
              className={cn(
                "group",
                deepLinkTenantId === org.id && "ring-2 ring-amber-500 shadow-lg",
              )}
              data-testid={`card-org-${org.id}`}
            >
              <PremiumCardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <PremiumCardTitle className="text-xl truncate max-w-[180px]">
                      {org.name || "Unnamed Tenant"}
                    </PremiumCardTitle>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground uppercase tracking-widest font-bold">
                      <Briefcase className="h-3 w-3" /> {org.industry || "General"}
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground/50 hover:text-foreground"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="glass-panel">
                      <DropdownMenuItem asChild>
                        <Link href={`/halogate-admin/customer-health?org=${org.id}`}>
                          <div className="flex items-center gap-2 cursor-pointer w-full">
                            <Activity className="h-4 w-4" /> Intelligence Feed
                          </div>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href={`/halogate-admin/billing?org=${org.id}`}>
                          <div className="flex items-center gap-2 cursor-pointer w-full">
                            <DollarSign className="h-4 w-4" /> Billing Account
                          </div>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-muted/20" />
                      <DropdownMenuItem asChild>
                        <Link href={`/halogate-admin/onboarding?org=${org.id}`}>
                          <div className="flex items-center gap-2 cursor-pointer w-full">
                            <FileText className="h-4 w-4" /> Config Blueprint
                          </div>
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </PremiumCardHeader>
              <PremiumCardContent className="pt-4 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest">
                      Subscription
                    </p>
                    <Badge
                      variant="outline"
                      className="capitalize border-primary/20 bg-primary/5 text-primary text-[10px]"
                    >
                      {org.subscriptionTier || "Essentials"}
                    </Badge>
                  </div>
                  <div className="space-y-1 text-right">
                    <p className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest">
                      Operational Status
                    </p>
                    <div className="flex items-center justify-end gap-2">
                      <span
                        className={cn(
                          "text-[10px] font-bold uppercase tracking-widest",
                          org.onboardingCompleted ? "text-emerald-400" : "text-amber-400",
                        )}
                      >
                        {org.onboardingCompleted ? "Synchronized" : "Initializing"}
                      </span>
                      <div
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          org.onboardingCompleted ? "bg-emerald-400" : "bg-amber-400 animate-pulse",
                        )}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 p-3 rounded-xl bg-black/20 border border-border/50">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest flex items-center gap-1.5">
                      <ShieldAlert className="h-3 w-3" /> Risk Exposure
                    </span>
                    <span className="text-xs font-mono font-bold text-foreground">
                      {org.riskScore != null ? `${org.riskScore}%` : "—"}
                    </span>
                  </div>
                  <GlassyProgress
                    value={org.riskScore ?? 0}
                    size="sm"
                    color={(org.riskScore ?? 0) > 50 ? "hsl(var(--destructive))" : undefined}
                  />
                </div>

                <div className="flex items-center justify-between text-[10px] text-muted-foreground/50 font-medium">
                  <div className="flex items-center gap-1">
                    <Globe className="h-3 w-3" /> {org.headquarters || "Global/Remote"}
                  </div>
                  <div>ID: {org.id.split("-")[0]}...</div>
                </div>
              </PremiumCardContent>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/0 to-transparent group-hover:via-primary/50 transition-all duration-700" />
            </PremiumCard>
          ))}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="glass-panel border-border max-w-xl text-foreground">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black">
              Provision New <span className="text-primary">Tenant</span>
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Initialize a new organization cluster. Governance and billing profiles will be
              generated automatically.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createOrgMutation.mutate(formData);
            }}
          >
            <div className="space-y-6 py-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-primary">
                  Identity
                </Label>
                <Input
                  placeholder="Organization Legal Name"
                  className="bg-muted/20 border-border rounded-xl h-12 text-lg"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">
                    Market Sector
                  </Label>
                  <Select
                    value={formData.industry}
                    onValueChange={(v) => setFormData({ ...formData, industry: v })}
                  >
                    <SelectTrigger className="bg-muted/20 border-border rounded-xl h-12">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent className="glass-panel text-foreground">
                      {INDUSTRIES.map((i) => (
                        <SelectItem key={i.value} value={i.value}>
                          {i.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">
                    Service tier
                  </Label>
                  <Select
                    value={formData.subscriptionTier}
                    onValueChange={(v) => setFormData({ ...formData, subscriptionTier: v })}
                  >
                    <SelectTrigger className="bg-muted/20 border-border rounded-xl h-12">
                      <SelectValue placeholder="Essentials" />
                    </SelectTrigger>
                    <SelectContent className="glass-panel text-foreground">
                      {SUBSCRIPTION_TIERS.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">
                    Jurisdictional Reach
                  </Label>
                  <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-black/20 border border-border/50">
                    {AVAILABLE_JURISDICTIONS.map((j) => (
                      <div key={j.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`jur-${j.id}`}
                          checked={formData.jurisdictions.includes(j.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setFormData((prev) => ({
                                ...prev,
                                jurisdictions: [...prev.jurisdictions, j.id],
                              }));
                            } else {
                              setFormData((prev) => ({
                                ...prev,
                                jurisdictions: prev.jurisdictions.filter((id) => id !== j.id),
                              }));
                            }
                          }}
                        />
                        <Label htmlFor={`jur-${j.id}`} className="text-xs">
                          {j.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">
                    Regulatory Frameworks
                  </Label>
                  <ScrollArea className="h-32 p-3 rounded-xl bg-black/20 border border-border/50">
                    <div className="grid grid-cols-2 gap-2">
                      {AVAILABLE_REGULATIONS.map((r) => (
                        <div key={r.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={`reg-${r.id}`}
                            checked={formData.regulations.includes(r.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setFormData((prev) => ({
                                  ...prev,
                                  regulations: [...prev.regulations, r.id],
                                }));
                              } else {
                                setFormData((prev) => ({
                                  ...prev,
                                  regulations: prev.regulations.filter((id) => id !== r.id),
                                }));
                              }
                            }}
                          />
                          <Label htmlFor={`reg-${r.id}`} className="text-xs">
                            {r.label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setCreateDialogOpen(false)}
                className="text-muted-foreground/50"
              >
                Abort
              </Button>
              <Button
                type="submit"
                disabled={createOrgMutation.isPending}
                className="rounded-xl px-8 font-bold"
              >
                {createOrgMutation.isPending ? "Provisioning System..." : "Initialize Cluster"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={vendorDialogOpen} onOpenChange={setVendorDialogOpen}>
        <DialogContent className="max-w-xl glass-panel" data-testid="dialog-vendor-deeplink">
          <DialogHeader>
            <DialogTitle>{vendorRecord?.name || "Vendor record"}</DialogTitle>
            <DialogDescription>
              {matchedOrg ? (
                <>Tenant: {matchedOrg.name || matchedOrg.id}</>
              ) : deepLinkTenantId ? (
                <>
                  Tenant: <span className="font-mono text-xs">{deepLinkTenantId}</span>
                </>
              ) : (
                "Vendor detail"
              )}
            </DialogDescription>
          </DialogHeader>
          {vendorLoading && (
            <div className="py-6 text-sm text-muted-foreground">Loading vendor…</div>
          )}
          {vendorError && (
            <div className="py-6 text-sm text-destructive">
              Could not load this vendor. It may belong to a different tenant or have been removed.
            </div>
          )}
          {vendorRecord && (
            <div className="space-y-2 text-sm">
              {vendorRecord.category && (
                <div>
                  <span className="font-medium">Category: </span>
                  {vendorRecord.category}
                </div>
              )}
              {vendorRecord.riskLevel && (
                <div>
                  <span className="font-medium">Risk: </span>
                  {vendorRecord.riskLevel}
                </div>
              )}
              {vendorRecord.contactEmail && (
                <div>
                  <span className="font-medium">Contact: </span>
                  {vendorRecord.contactEmail}
                </div>
              )}
              {vendorRecord.description && (
                <p className="text-muted-foreground">{vendorRecord.description}</p>
              )}
              <div className="text-xs text-muted-foreground font-mono pt-2">
                ID: {vendorRecord.id}
              </div>
            </div>
          )}
          <DialogFooter>
            {deepLinkTenantId && (
              <Link
                href={`/halogate-admin/customer-health?org=${deepLinkTenantId}&vendor=${deepLinkVendorId}`}
              >
                <Button variant="outline" data-testid="button-vendor-intelligence">
                  Open in Intelligence Feed
                </Button>
              </Link>
            )}
            <Button onClick={() => setVendorDialogOpen(false)} data-testid="button-close-vendor">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
