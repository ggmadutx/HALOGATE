import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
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
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Handshake,
  Plus,
  Building2,
  Users,
  DollarSign,
  Copy,
  Check,
  Activity,
  Clock,
  AlertTriangle,
  TrendingUp,
  Target,
  CheckCircle,
  ExternalLink,
  BarChart3,
  Heart,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { ResellerPartner } from "@shared/schema";
import { format, formatDistanceToNow } from "date-fns";

const tierColors: Record<string, string> = {
  registered: "bg-muted text-muted-foreground",
  bronze: "bg-amber-600/20 text-amber-700 dark:text-amber-400",
  silver: "bg-slate-400/20 text-slate-600 dark:text-slate-300",
  gold: "bg-gold/20 text-gold",
  platinum: "bg-violet-400/20 text-violet-600 dark:text-violet-300",
};

const tierDiscounts: Record<string, string> = {
  registered: "0%",
  bronze: "15%",
  silver: "25%",
  gold: "35%",
  platinum: "45%",
};

const phaseLabels: Record<string, string> = {
  pending: "Pending",
  in_review: "In Review",
  approved: "Approved",
  provisioning: "Provisioning",
  active: "Active",
  rejected: "Rejected",
};

const phaseColors: Record<string, string> = {
  pending: "bg-muted text-muted-foreground",
  in_review: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
  approved: "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400",
  provisioning: "bg-violet-500/20 text-violet-600 dark:text-violet-400",
  active: "bg-green-500/20 text-green-600 dark:text-green-400",
  rejected: "bg-red-500/20 text-red-600 dark:text-red-400",
};

interface ResellerOperationsData {
  summary: {
    totalManagedClients: number;
    activeResellers: number;
    clientsByPhase: Record<string, number>;
    avgHealthScore: number;
    clientsNeedingAttention: number;
  };
  slaMetrics: {
    slaCompliance: number;
    avgOnboardingDays: number;
    overdueClients: number;
    targetDays: number;
  };
  clients: Array<{
    id: string;
    clientName: string;
    resellerName: string;
    resellerId: string;
    phase: string;
    progress: number;
    healthScore: number;
    healthStatus: string;
    lastActivity: string;
  }>;
}

interface ResellersContentProps {
  showHeader?: boolean;
}

function OperationsDashboardTab({
  operations,
  isLoading,
  isError,
}: {
  operations: ResellerOperationsData | undefined;
  isLoading: boolean;
  isError: boolean;
}) {
  if (isLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {" "}
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              {" "}
              <CardHeader className="pb-2">
                {" "}
                <Skeleton className="h-4 w-24" />{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <Skeleton className="h-8 w-16" />{" "}
              </CardContent>{" "}
            </Card>
          ))}
        </div>{" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <Skeleton className="h-6 w-48" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <Skeleton className="h-32 w-full" />{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex flex-col items-center justify-center py-20 text-muted-foreground"
        data-testid="operations-dashboard-error"
      >
        {" "}
        <AlertTriangle className="h-10 w-10 text-amber-500 mb-3" />{" "}
        <p className="text-sm font-medium">Failed to load operations data</p>{" "}
      </div>
    );
  }

  const summary = operations?.summary;
  const slaMetrics = operations?.slaMetrics;

  return (
    <div className="space-y-6">
      {" "}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Managed Clients</CardTitle>{" "}
            <Users className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-total-managed-clients">
              {" "}
              {summary?.totalManagedClients || 0}
            </div>{" "}
            <p className="text-xs text-muted-foreground">
              {" "}
              Across {summary?.activeResellers || 0} resellers
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Avg Health Score</CardTitle>{" "}
            <Heart className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-avg-health-score">
              {" "}
              {summary?.avgHealthScore || 0}%
            </div>{" "}
            <Progress value={summary?.avgHealthScore || 0} className="h-2 mt-2" />{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Needs Attention</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-amber-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold text-amber-600" data-testid="text-needs-attention">
              {" "}
              {summary?.clientsNeedingAttention || 0}
            </div>{" "}
            <p className="text-xs text-muted-foreground"> Health score below 70%</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">SLA Compliance</CardTitle>{" "}
            <Target className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-sla-compliance">
              {" "}
              {slaMetrics?.slaCompliance || 0}%
            </div>{" "}
            <p className="text-xs text-muted-foreground">
              {" "}
              Target: {slaMetrics?.targetDays || 14} days
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <BarChart3 className="h-5 w-5" /> Clients by Onboarding Phase
            </CardTitle>{" "}
            <CardDescription>Pipeline status distribution</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="space-y-4">
              {" "}
              {Object.entries(summary?.clientsByPhase || {}).map(([phase, count]) => (
                <div key={phase} className="flex items-center justify-between gap-4">
                  {" "}
                  <div className="flex items-center gap-2 min-w-0">
                    {" "}
                    <Badge className={phaseColors[phase]}>
                      {" "}
                      {phaseLabels[phase] || phase}
                    </Badge>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <div className="w-32 bg-muted rounded-full h-2">
                      {" "}
                      <div
                        className="bg-primary rounded-full h-2 transition-all"
                        style={{
                          width: `${Math.min(100, ((count as number) / Math.max(1, summary?.totalManagedClients || 1)) * 100)}%`,
                        }}
                      />{" "}
                    </div>{" "}
                    <span
                      className="text-sm font-medium w-8 text-right"
                      data-testid={`text-phase-count-${phase}`}
                    >
                      {" "}
                      {count as number}
                    </span>{" "}
                  </div>{" "}
                </div>
              ))}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <CardTitle className="flex items-center gap-2">
              {" "}
              <Clock className="h-5 w-5" /> SLA Tracking
            </CardTitle>{" "}
            <CardDescription>Onboarding performance metrics</CardDescription>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="space-y-6">
              {" "}
              <div className="flex items-center justify-between">
                {" "}
                <div className="space-y-1">
                  {" "}
                  <p className="text-sm font-medium">SLA Compliance Rate</p>{" "}
                  <p className="text-xs text-muted-foreground">
                    % completed within {slaMetrics?.targetDays || 14} days
                  </p>{" "}
                </div>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <CheckCircle
                    className={`h-5 w-5 ${(slaMetrics?.slaCompliance || 0) >= 80 ? "text-green-500" : "text-amber-500"}`}
                  />{" "}
                  <span className="text-2xl font-bold" data-testid="text-sla-rate">
                    {" "}
                    {slaMetrics?.slaCompliance || 0}%
                  </span>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex items-center justify-between">
                {" "}
                <div className="space-y-1">
                  {" "}
                  <p className="text-sm font-medium">Avg Onboarding Time</p>{" "}
                  <p className="text-xs text-muted-foreground">Days to complete onboarding</p>{" "}
                </div>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <TrendingUp className="h-5 w-5 text-muted-foreground" />{" "}
                  <span className="text-2xl font-bold" data-testid="text-avg-onboarding-days">
                    {" "}
                    {slaMetrics?.avgOnboardingDays || 0}
                  </span>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex items-center justify-between">
                {" "}
                <div className="space-y-1">
                  {" "}
                  <p className="text-sm font-medium">Overdue Clients</p>{" "}
                  <p className="text-xs text-muted-foreground">Exceeding SLA target</p>{" "}
                </div>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <AlertTriangle
                    className={`h-5 w-5 ${(slaMetrics?.overdueClients || 0) > 0 ? "text-red-500" : "text-green-500"}`}
                  />{" "}
                  <span
                    className={`text-2xl font-bold ${(slaMetrics?.overdueClients || 0) > 0 ? "text-red-600" : ""}`}
                    data-testid="text-overdue-clients"
                  >
                    {" "}
                    {slaMetrics?.overdueClients || 0}
                  </span>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
    </div>
  );
}

function ClientPipelineTab({
  operations,
  isLoading,
  isError,
}: {
  operations: ResellerOperationsData | undefined;
  isLoading: boolean;
  isError: boolean;
}) {
  const { toast } = useToast();

  if (isLoading) {
    return (
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <Skeleton className="h-6 w-48" />{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="space-y-3">
            {" "}
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>{" "}
        </CardContent>{" "}
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        {" "}
        <CardContent className="py-12 text-center">
          {" "}
          <AlertTriangle className="h-8 w-8 text-amber-500 mx-auto mb-3" />{" "}
          <p className="text-sm font-medium">Failed to load client pipeline</p>{" "}
        </CardContent>{" "}
      </Card>
    );
  }

  const clients = operations?.clients || [];

  return (
    <Card>
      {" "}
      <CardHeader>
        {" "}
        <CardTitle>Client Pipeline Status</CardTitle>{" "}
        <CardDescription>All reseller-managed clients</CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        {clients.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            {" "}
            <Users className="h-12 w-12 mx-auto mb-4 opacity-50" /> <p>No clients found</p>{" "}
            <p className="text-sm">
              Client submissions will appear here once resellers add them
            </p>{" "}
          </div>
        ) : (
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>Client</TableHead> <TableHead>Reseller</TableHead>{" "}
                <TableHead>Phase</TableHead> <TableHead>Progress</TableHead>{" "}
                <TableHead>Health</TableHead> <TableHead>Last Activity</TableHead>{" "}
                <TableHead className="text-right">Actions</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {clients.map((client) => (
                <TableRow key={client.id} data-testid={`row-client-${client.id}`}>
                  {" "}
                  <TableCell>
                    {" "}
                    <p className="font-medium">{client.clientName}</p>{" "}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <p className="text-sm text-muted-foreground">{client.resellerName}</p>{" "}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <Badge className={phaseColors[client.phase]}>
                      {" "}
                      {phaseLabels[client.phase] || client.phase}
                    </Badge>{" "}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Progress value={client.progress} className="w-16 h-2" />{" "}
                      <span className="text-xs text-muted-foreground">{client.progress}%</span>{" "}
                    </div>{" "}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <Badge
                      className={
                        client.healthStatus === "healthy"
                          ? "bg-green-500/20 text-green-600 dark:text-green-400"
                          : client.healthStatus === "warning"
                            ? "bg-amber-500/20 text-amber-600 dark:text-amber-400"
                            : "bg-red-500/20 text-red-600 dark:text-red-400"
                      }
                      data-testid={`badge-health-${client.id}`}
                    >
                      {" "}
                      {client.healthScore}%
                    </Badge>{" "}
                  </TableCell>{" "}
                  <TableCell className="text-sm text-muted-foreground">
                    {" "}
                    {client.lastActivity
                      ? formatDistanceToNow(new Date(client.lastActivity), { addSuffix: true })
                      : "-"}
                  </TableCell>{" "}
                  <TableCell className="text-right">
                    {" "}
                    <Button
                      variant="ghost"
                      size="sm"
                      data-testid={`button-view-client-${client.id}`}
                      onClick={() =>
                        toast({
                          title: "Client Details",
                          description: `Viewing details for ${client.clientName || "client"}`,
                        })
                      }
                    >
                      {" "}
                      <ExternalLink className="h-4 w-4" />{" "}
                    </Button>{" "}
                  </TableCell>{" "}
                </TableRow>
              ))}
            </TableBody>{" "}
          </Table>
        )}
      </CardContent>{" "}
    </Card>
  );
}

function PartnersTab() {
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [newPartner, setNewPartner] = useState({
    companyName: "",
    contactName: "",
    contactEmail: "",
    tier: "registered",
  });

  interface PaginatedResponse {
    data: ResellerPartner[];
    pagination: {
      totalCount: number;
      currentPage: number;
      pageSize: number;
      totalPages: number;
    };
  }

  const {
    data: response,
    isLoading,
    isError,
  } = useQuery<PaginatedResponse>({
    queryKey: ["/api/reseller-partners"],
  });

  const partners = response?.data || [];

  const createMutation = useMutation({
    mutationFn: async (data: typeof newPartner) => {
      return apiRequest("POST", "/api/reseller-partners", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reseller-partners"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/reseller-operations"] });
      setIsCreateOpen(false);
      setNewPartner({ companyName: "", contactName: "", contactEmail: "", tier: "registered" });
      toast({ title: "Partner created", description: "New reseller partner has been added." });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to create partner.",
        variant: "destructive",
      });
    },
  });

  const copyPartnerCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
    toast({ title: "Copied", description: "Partner code copied to clipboard." });
  };

  const activePartners = partners.filter((p) => p.isActive);
  const totalSeats = partners.reduce((sum, p) => sum + (p.activeSeats || 0), 0);

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-end gap-4 flex-wrap">
        {" "}
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <Button data-testid="button-add-partner" onClick={() => setIsCreateOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> Add Partner
          </Button>
          <DialogContent>
            {" "}
            <DialogHeader>
              {" "}
              <DialogTitle>Add Reseller Partner</DialogTitle>{" "}
              <DialogDescription>
                {" "}
                Create a new reseller partner account with a unique partner code.
              </DialogDescription>{" "}
            </DialogHeader>{" "}
            <div className="space-y-4 py-4">
              {" "}
              <div className="space-y-2">
                {" "}
                <Label htmlFor="companyName">Company Name</Label>{" "}
                <Input
                  id="companyName"
                  value={newPartner.companyName}
                  onChange={(e) => setNewPartner({ ...newPartner, companyName: e.target.value })}
                  placeholder="Acme Consulting"
                  data-testid="input-company-name"
                />{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label htmlFor="contactName">Contact Name</Label>{" "}
                <Input
                  id="contactName"
                  value={newPartner.contactName}
                  onChange={(e) => setNewPartner({ ...newPartner, contactName: e.target.value })}
                  placeholder="John Smith"
                  data-testid="input-contact-name"
                />{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label htmlFor="contactEmail">Contact Email</Label>{" "}
                <Input
                  id="contactEmail"
                  type="email"
                  value={newPartner.contactEmail}
                  onChange={(e) => setNewPartner({ ...newPartner, contactEmail: e.target.value })}
                  placeholder="john@acme.com"
                  data-testid="input-contact-email"
                />{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <Label htmlFor="tier">Partner Tier</Label>{" "}
                <Select
                  value={newPartner.tier}
                  onValueChange={(value) => setNewPartner({ ...newPartner, tier: value })}
                >
                  {" "}
                  <SelectTrigger data-testid="select-tier">
                    {" "}
                    <SelectValue placeholder="Select tier" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="registered">Registered (0% discount)</SelectItem>{" "}
                    <SelectItem value="bronze">Bronze (15% discount)</SelectItem>{" "}
                    <SelectItem value="silver">Silver (25% discount)</SelectItem>{" "}
                    <SelectItem value="gold">Gold (35% discount)</SelectItem>{" "}
                    <SelectItem value="platinum">Platinum (45% discount)</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
            </div>{" "}
            <DialogFooter>
              {" "}
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                {" "}
                Cancel
              </Button>{" "}
              <Button
                onClick={() => createMutation.mutate(newPartner)}
                disabled={
                  !newPartner.companyName || !newPartner.contactEmail || createMutation.isPending
                }
                data-testid="button-create-partner"
              >
                {" "}
                {createMutation.isPending ? "Creating..." : "Create Partner"}
              </Button>{" "}
            </DialogFooter>{" "}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Partners</CardTitle>{" "}
            <Handshake className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-total-partners">
              {" "}
              {isLoading ? <Skeleton className="h-8 w-16" /> : partners?.length || 0}
            </div>{" "}
            <p className="text-xs text-muted-foreground"> {activePartners.length} active</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Active Seats</CardTitle>{" "}
            <Building2 className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-total-seats">
              {" "}
              {isLoading ? <Skeleton className="h-8 w-16" /> : totalSeats}
            </div>{" "}
            <p className="text-xs text-muted-foreground"> Across all partners</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Partner Revenue</CardTitle>{" "}
            <DollarSign className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-partner-revenue">
              {" "}
              {isLoading ? <Skeleton className="h-8 w-16" /> : "—"}
            </div>{" "}
            <p className="text-xs text-muted-foreground"> This month</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>Partner Directory</CardTitle>{" "}
          <CardDescription>
            All registered reseller partners and their account details, status, and seat allocations
          </CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoading ? (
            <div className="space-y-3">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : isError ? (
            <div className="text-center py-12 text-muted-foreground">
              {" "}
              <AlertTriangle className="h-10 w-10 mx-auto mb-3 text-amber-500" />{" "}
              <p className="text-sm font-medium">Failed to load partner directory</p>{" "}
            </div>
          ) : !partners?.length ? (
            <div className="text-center py-12 text-muted-foreground">
              {" "}
              <Handshake className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
              <p>No reseller partners yet</p>{" "}
              <p className="text-sm">Add your first partner to get started</p>{" "}
            </div>
          ) : (
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Company</TableHead> <TableHead>Partner Code</TableHead>{" "}
                  <TableHead>Tier</TableHead> <TableHead>Seats</TableHead>{" "}
                  <TableHead>Status</TableHead> <TableHead>Joined</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {partners.map((partner) => (
                  <TableRow key={partner.id} data-testid={`row-partner-${partner.id}`}>
                    {" "}
                    <TableCell>
                      {" "}
                      <div>
                        {" "}
                        <p className="font-medium">{partner.companyName}</p>{" "}
                        <p className="text-xs text-muted-foreground">{partner.contactEmail}</p>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <code className="text-xs bg-muted px-2 py-1 rounded">
                          {" "}
                          {partner.partnerCode}
                        </code>{" "}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => copyPartnerCode(partner.partnerCode)}
                          data-testid={`button-copy-code-${partner.id}`}
                        >
                          {" "}
                          {copiedCode === partner.partnerCode ? (
                            <Check className="h-3 w-3 text-green-500" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </Button>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge className={tierColors[partner.tier || "registered"]}>
                        {" "}
                        {(partner.tier?.charAt(0).toUpperCase() ?? "") +
                          (partner.tier?.slice(1) ?? "") || "Registered"}
                      </Badge>{" "}
                      <span className="text-xs text-muted-foreground ml-2">
                        {" "}
                        {tierDiscounts[partner.tier || "registered"]} off
                      </span>{" "}
                    </TableCell>{" "}
                    <TableCell>{partner.activeSeats || 0}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge variant={partner.isActive ? "default" : "secondary"}>
                        {" "}
                        {partner.isActive ? "Active" : "Inactive"}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell className="text-muted-foreground text-sm">
                      {" "}
                      {partner.createdAt ? format(new Date(partner.createdAt), "MMM d, yyyy") : "-"}
                    </TableCell>{" "}
                  </TableRow>
                ))}
              </TableBody>{" "}
            </Table>
          )}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}

export function ResellersContent({ showHeader = false }: ResellersContentProps) {
  const {
    data: operations,
    isLoading: operationsLoading,
    isError: operationsError,
  } = useQuery<ResellerOperationsData>({
    queryKey: ["/api/admin/reseller-operations"],
  });

  return (
    <div className="space-y-6">
      {" "}
      {showHeader && (
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {" "}
          <div>
            {" "}
            <h1 className="text-2xl font-bold tracking-tight" data-testid="text-resellers-title">
              {" "}
              Reseller Partners
            </h1>{" "}
            <p className="text-muted-foreground">
              Manage reseller partner accounts, client onboarding
            </p>{" "}
          </div>{" "}
        </div>
      )}
      <Tabs defaultValue="operations" className="space-y-6">
        {" "}
        <TabsList data-testid="tabs-reseller-views">
          {" "}
          <TabsTrigger value="operations" data-testid="tab-operations">
            {" "}
            <Activity className="h-4 w-4 mr-2" /> Operations Dashboard
          </TabsTrigger>{" "}
          <TabsTrigger value="pipeline" data-testid="tab-pipeline">
            {" "}
            <Users className="h-4 w-4 mr-2" /> Client Pipeline
          </TabsTrigger>{" "}
          <TabsTrigger value="partners" data-testid="tab-partners">
            {" "}
            <Handshake className="h-4 w-4 mr-2" /> Partners
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="operations" className="space-y-6">
          {" "}
          <OperationsDashboardTab
            operations={operations}
            isLoading={operationsLoading}
            isError={operationsError}
          />{" "}
        </TabsContent>{" "}
        <TabsContent value="pipeline" className="space-y-6">
          {" "}
          <ClientPipelineTab
            operations={operations}
            isLoading={operationsLoading}
            isError={operationsError}
          />{" "}
        </TabsContent>{" "}
        <TabsContent value="partners" className="space-y-6">
          {" "}
          <PartnersTab />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}

export default function HalogateAdminResellers() {
  return <ResellersContent showHeader />;
}
