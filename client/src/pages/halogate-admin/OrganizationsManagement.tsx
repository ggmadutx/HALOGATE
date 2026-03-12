import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
} from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";

interface TenantSummary {
  id: string;
  name: string | null;
  industry: string | null;
  size: string | null;
  subscriptionTier: string | null;
  headquarters: string | null;
  createdAt: string | null;
  onboardingCompleted: boolean | null;
}

const SUBSCRIPTION_TIERS = [
  // Current tiers
  { value: "essentials",   label: "Essentials — $20,000/yr" },
  { value: "professional", label: "Professional — $54,000/yr" },
  { value: "business",     label: "Business — $108,000/yr" },
  { value: "enterprise",   label: "Enterprise — $216,000+/yr" },
  // Blockchain track
  { value: "protocol",     label: "Protocol (Blockchain) — $75,000/yr" },
  { value: "exchange",     label: "Exchange (Blockchain) — $150,000/yr" },
  { value: "global",       label: "Global (Blockchain) — $300,000+/yr" },
  // Legacy / special
  { value: "diy",             label: "DIY (Legacy)" },
  { value: "starter",         label: "Starter (Legacy)" },
  { value: "enterprise_plus", label: "Enterprise Plus (Legacy)" },
  { value: "custom",          label: "Custom — negotiated" },
];

const INDUSTRIES = [
  { value: "defi", label: "DeFi / Decentralized Finance" },
  { value: "nft", label: "NFT / Digital Collectibles" },
  { value: "exchange", label: "Crypto Exchange" },
  { value: "wallet", label: "Wallet Provider" },
  { value: "blockchain_infrastructure", label: "Blockchain Infrastructure" },
  { value: "fintech", label: "Fintech" },
  { value: "healthcare", label: "Healthcare" },
  { value: "ecommerce", label: "E-Commerce" },
  { value: "saas", label: "SaaS" },
  { value: "other", label: "Other" },
];

const COMPANY_SIZES = [
  { value: "1-10", label: "1-10 employees" },
  { value: "11-50", label: "11-50 employees" },
  { value: "51-200", label: "51-200 employees" },
  { value: "201-500", label: "201-500 employees" },
  { value: "501-1000", label: "501-1000 employees" },
  { value: "1000+", label: "1000+ employees" },
];

interface CreateOrgFormData {
  name: string;
  industry: string;
  size: string;
  headquarters: string;
  subscriptionTier: string;
  description: string;
}

export default function OrganizationsManagement() {
  const { toast } = useToast();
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
  });

  const {
    data: organizationsResponse, 
    isLoading, 
    isError, 
    error,
    refetch,
    isFetching 
  } = useQuery<{ data: TenantSummary[]; pagination: { total: number } }>({
    queryKey: ["/api/platform/tenants"],
    staleTime: 30000,
    retry: 2,
  });
  
  const organizations = organizationsResponse?.data || [];

  const createOrgMutation = useMutation({
    mutationFn: async (data: CreateOrgFormData) => {
      const response = await apiRequest("POST", "/api/lifecycle/org-profiles", {
        name: data.name,
        industry: data.industry,
        companyType: data.industry,
        size: data.size,
        headquarters: data.headquarters,
        subscriptionTier: data.subscriptionTier,
        description: data.description,
        jurisdictions: ["united_states"],
        regulations: ["gdpr", "ccpa"],
        blockchainTypes: ["public"],
        primaryChains: ["ethereum"],
      });
      return response;
    },
    onSuccess: () => {
      toast({
        title: "Organization Created",
        description: "The organization and billing account have been created successfully.",
      });
      setCreateDialogOpen(false);
      setFormData({
        name: "",
        industry: "",
        size: "",
        headquarters: "",
        subscriptionTier: "essentials",
        description: "",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/platform/tenants"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/billing/accounts"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create organization",
        variant: "destructive",
      });
    },
  });

  const filteredOrgs = (organizations || []).filter(org => {
    const matchesSearch = !searchQuery || 
      org.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      org.industry?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesTier = tierFilter === "all" || org.subscriptionTier === tierFilter;
    
    const matchesStatus = statusFilter === "all" || 
      (statusFilter === "active" && org.onboardingCompleted) ||
      (statusFilter === "onboarding" && !org.onboardingCompleted);

    return matchesSearch && matchesTier && matchesStatus;
  });

  const getStatusBadge = (org: TenantSummary) => {
    if (org.onboardingCompleted) {
      return <Badge variant="default" className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30" data-testid={`status-active-${org.id}`}>Active</Badge>;
    }
    return <Badge variant="secondary" data-testid={`status-onboarding-${org.id}`}>Onboarding</Badge>;
  };

  const getTierBadge = (tier: string | null | undefined) => {
    const tierColors: Record<string, string> = {
      essentials: "bg-slate-500/20 text-slate-400 border-slate-500/30",
      diy: "bg-gray-500/20 text-gray-400 border-gray-500/30",
      starter: "bg-blue-500/20 text-blue-400 border-blue-500/30",
      professional: "bg-purple-500/20 text-purple-400 border-purple-500/30",
      enterprise: "bg-amber-500/20 text-amber-400 border-amber-500/30",
      enterprise_plus: "bg-orange-500/20 text-orange-400 border-orange-500/30",
      custom: "bg-rose-500/20 text-rose-400 border-rose-500/30",
    };
    const displayName = tier === "enterprise_plus" ? "Enterprise+" : (tier || "essentials").charAt(0).toUpperCase() + (tier || "essentials").slice(1);
    return (
      <Badge className={tierColors[tier || "essentials"] || tierColors.essentials} data-testid={`tier-badge-${tier || "essentials"}`}>
        {displayName}
      </Badge>
    );
  };

  const orgStats = {
    total: organizations?.length || 0,
    active: organizations?.filter(o => o.onboardingCompleted)?.length || 0,
    onboarding: organizations?.filter(o => !o.onboardingCompleted)?.length || 0,
    byTier: SUBSCRIPTION_TIERS.map(t => ({
      tier: t.value,
      label: t.value === "enterprise_plus" ? "Enterprise+" : t.value.charAt(0).toUpperCase() + t.value.slice(1),
      count: organizations?.filter(o => o.subscriptionTier === t.value)?.length || 0
    })).filter(t => t.count > 0)
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) {
      toast({
        title: "Validation Error",
        description: "Organization name is required",
        variant: "destructive",
      });
      return;
    }
    createOrgMutation.mutate(formData);
  };

  return (
    <div className="space-y-6" data-testid="organizations-management-page">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Organizations</h1>
          <p className="text-muted-foreground">
            Manage customer organizations and their billing accounts
          </p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-org">
              <Plus className="h-4 w-4 mr-2" />
              Create Organization
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Create New Organization</DialogTitle>
              <DialogDescription>
                Add a new customer organization. A billing account will be automatically created.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="org-name">Organization Name *</Label>
                  <Input
                    id="org-name"
                    placeholder="Acme Corp"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    data-testid="input-org-name"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="industry">Industry</Label>
                    <Select
                      value={formData.industry}
                      onValueChange={(v) => setFormData({ ...formData, industry: v })}
                    >
                      <SelectTrigger id="industry" data-testid="select-industry">
                        <SelectValue placeholder="Select industry" />
                      </SelectTrigger>
                      <SelectContent>
                        {INDUSTRIES.map((ind) => (
                          <SelectItem key={ind.value} value={ind.value}>
                            {ind.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="size">Company Size</Label>
                    <Select
                      value={formData.size}
                      onValueChange={(v) => setFormData({ ...formData, size: v })}
                    >
                      <SelectTrigger id="size" data-testid="select-size">
                        <SelectValue placeholder="Select size" />
                      </SelectTrigger>
                      <SelectContent>
                        {COMPANY_SIZES.map((s) => (
                          <SelectItem key={s.value} value={s.value}>
                            {s.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="headquarters">Headquarters</Label>
                  <Input
                    id="headquarters"
                    placeholder="San Francisco, CA"
                    value={formData.headquarters}
                    onChange={(e) => setFormData({ ...formData, headquarters: e.target.value })}
                    data-testid="input-headquarters"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tier">Subscription Tier</Label>
                  <Select
                    value={formData.subscriptionTier}
                    onValueChange={(v) => setFormData({ ...formData, subscriptionTier: v })}
                  >
                    <SelectTrigger id="tier" data-testid="select-tier">
                      <SelectValue placeholder="Select tier" />
                    </SelectTrigger>
                    <SelectContent>
                      {SUBSCRIPTION_TIERS.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Input
                    id="description"
                    placeholder="Brief description of the organization"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    data-testid="input-description"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCreateDialogOpen(false)}
                  data-testid="button-cancel-create"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createOrgMutation.isPending}
                  data-testid="button-submit-create"
                >
                  {createOrgMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Building2 className="h-4 w-4 mr-2" />
                      Create Organization
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card data-testid="stat-total-orgs">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Building2 className="h-8 w-8 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{orgStats.total}</p>
                <p className="text-sm text-muted-foreground">Total Organizations</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-active-orgs">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Activity className="h-8 w-8 text-emerald-500" />
              <div>
                <p className="text-2xl font-bold">{orgStats.active}</p>
                <p className="text-sm text-muted-foreground">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-onboarding-orgs">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Users className="h-8 w-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{orgStats.onboarding}</p>
                <p className="text-sm text-muted-foreground">Onboarding</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-tier-breakdown">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <DollarSign className="h-8 w-8 text-amber-500" />
              <div>
                <p className="text-sm font-medium mb-1">Tier Breakdown</p>
                <div className="flex flex-wrap gap-1">
                  {orgStats.byTier.length > 0 ? (
                    orgStats.byTier.slice(0, 3).map(t => (
                      <Badge key={t.tier} variant="outline" className="text-xs">
                        {t.label}: {t.count}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-xs text-muted-foreground">No data</span>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-4 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search organizations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search-orgs"
          />
        </div>
        <Select value={tierFilter} onValueChange={setTierFilter}>
          <SelectTrigger className="w-40" data-testid="select-filter-tier">
            <SelectValue placeholder="Filter by tier" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Tiers</SelectItem>
            {SUBSCRIPTION_TIERS.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.value.charAt(0).toUpperCase() + t.value.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40" data-testid="select-filter-status">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="onboarding">Onboarding</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="icon"
          onClick={() => refetch()}
          disabled={isFetching}
          data-testid="button-refresh-orgs"
        >
          <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
        </Button>
        <Badge variant="outline" className="text-muted-foreground" data-testid="text-org-count">
          {filteredOrgs.length} organization{filteredOrgs.length !== 1 ? "s" : ""}
        </Badge>
      </div>

      {isError && (
        <Alert variant="destructive" data-testid="alert-error">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error loading organizations</AlertTitle>
          <AlertDescription>
            {error instanceof Error ? error.message : "Failed to load organizations. Please try again."}
            <Button
              variant="ghost"
              size="sm"
              className="ml-2"
              onClick={() => refetch()}
              data-testid="button-retry"
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>All Organizations</CardTitle>
          <CardDescription>
            Customer organizations with their status and subscription details
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4" data-testid="loading-skeleton">
              <div className="flex items-center gap-4">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-8 w-8 ml-auto" />
              </div>
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-4 py-3 border-t">
                  <div className="flex-1">
                    <Skeleton className="h-5 w-40 mb-1" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-6 w-20 rounded-full" />
                  <Skeleton className="h-6 w-16 rounded-full" />
                  <Skeleton className="h-5 w-24" />
                  <Skeleton className="h-8 w-8" />
                </div>
              ))}
            </div>
          ) : filteredOrgs.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground" data-testid="empty-state">
              <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              {organizations && organizations.length > 0 ? (
                <>
                  <p className="text-lg font-medium">No matching organizations</p>
                  <p className="text-sm">Try adjusting your search or filters</p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => {
                      setSearchQuery("");
                      setTierFilter("all");
                      setStatusFilter("all");
                    }}
                    data-testid="button-clear-filters"
                  >
                    Clear Filters
                  </Button>
                </>
              ) : (
                <>
                  <p className="text-lg font-medium">No organizations yet</p>
                  <p className="text-sm">Create your first organization to get started</p>
                </>
              )}
            </div>
          ) : (
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Organization</TableHead>
                    <TableHead>Industry</TableHead>
                    <TableHead>Tier</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrgs.map((org) => (
                    <TableRow key={org.id} data-testid={`row-org-${org.id}`}>
                      <TableCell>
                        <div className="font-medium">{org.name}</div>
                        {org.headquarters && (
                          <div className="text-xs text-muted-foreground">{org.headquarters}</div>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">
                          {INDUSTRIES.find(i => i.value === org.industry)?.label || org.industry || "-"}
                        </span>
                      </TableCell>
                      <TableCell>{getTierBadge(org.subscriptionTier)}</TableCell>
                      <TableCell>{getStatusBadge(org)}</TableCell>
                      <TableCell>
                        <span className="text-sm text-muted-foreground">
                          {org.createdAt ? format(new Date(org.createdAt), "MMM d, yyyy") : "-"}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              data-testid={`button-actions-org-${org.id}`}
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild data-testid={`action-view-details-${org.id}`}>
                              <Link href={`/halogate-admin/customer-health?org=${org.id}`}>
                                <Activity className="h-4 w-4 mr-2" />
                                View Health
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild data-testid={`action-view-billing-${org.id}`}>
                              <Link href={`/halogate-admin/billing?org=${org.id}`}>
                                <DollarSign className="h-4 w-4 mr-2" />
                                View Billing
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild data-testid={`action-view-org-${org.id}`}>
                              <Link href={`/halogate-admin/onboarding?org=${org.id}`}>
                                <FileText className="h-4 w-4 mr-2" />
                                View Onboarding
                              </Link>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
