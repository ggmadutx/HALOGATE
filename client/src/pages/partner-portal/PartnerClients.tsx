import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Users,
  Building2,
  DollarSign,
  TrendingUp,
  Search,
  MoreHorizontal,
  Eye,
  Headphones,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Clock,
  Calendar,
} from "lucide-react";
import { Link } from "wouter";
import { format, differenceInDays } from "date-fns";

interface Client {
  id: string;
  companyName: string;
  tier: "starter" | "professional" | "business" | "enterprise";
  mrr: number;
  status: "active" | "at_risk" | "churned" | "onboarding";
  renewalDate: Date;
  healthScore: number;
  contractStart: Date;
  primaryContact: string;
  primaryEmail: string;
}

interface ApiClient {
  id: string;
  companyName: string;
  tier: string;
  mrr: number;
  status: string;
  renewalDate: string;
  healthScore: number;
  contractStart: string;
  primaryContact: string;
  primaryEmail: string;
}

const statusColors: Record<string, string> = {
  active: "bg-green-500/20 text-green-600 dark:text-green-400",
  at_risk: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
  churned: "bg-destructive/20 text-destructive",
  onboarding: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
};

const statusLabels: Record<string, string> = {
  active: "Active",
  at_risk: "At Risk",
  churned: "Churned",
  onboarding: "Onboarding",
};

const tierColors: Record<string, string> = {
  starter: "bg-muted text-muted-foreground",
  professional: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
  business: "bg-purple-500/20 text-purple-600 dark:text-purple-400",
  enterprise: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
};

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

function getHealthIcon(score: number) {
  if (score >= 80) return <CheckCircle2 className="h-4 w-4 text-green-500" />;
  if (score >= 50) return <AlertCircle className="h-4 w-4 text-amber-500" />;
  return <AlertTriangle className="h-4 w-4 text-destructive" />;
}

function getHealthColor(score: number) {
  if (score >= 80) return "text-green-500";
  if (score >= 50) return "text-amber-500";
  return "text-destructive";
}

export default function PartnerClients() {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const { data: apiClients = [], isLoading, isError } = useQuery<ApiClient[]>({
    queryKey: ["/api/my-partner/clients"],
  });

  const clients: Client[] = apiClients.map(c => ({
    ...c,
    tier: c.tier as Client["tier"],
    status: c.status as Client["status"],
    renewalDate: new Date(c.renewalDate),
    contractStart: new Date(c.contractStart),
  }));

  const filteredClients = clients.filter((client) =>
    client.companyName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalClients = clients.filter((c) => c.status !== "churned").length;
  const totalMRR = clients
    .filter((c) => c.status !== "churned")
    .reduce((sum, c) => sum + c.mrr, 0);
  const avgDealSize = totalClients > 0 ? totalMRR / totalClients : 0;
  const atRiskClients = clients.filter((c) => c.status === "at_risk").length;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold tracking-tight" data-testid="text-clients-title">
              My Clients
            </h1>
            <p className="text-muted-foreground">
              Manage and monitor your client portfolio
            </p>
          </div>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="text-center py-8">
              <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
              <p className="text-lg font-medium text-destructive">Failed to load clients</p>
              <p className="text-muted-foreground">Please try again later or contact support.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-clients-title">
            My Clients
          </h1>
          <p className="text-muted-foreground">
            Manage and monitor your client portfolio
          </p>
        </div>
        <Button asChild data-testid="button-add-client">
          <Link href="/partners/submit-client">
            <Users className="h-4 w-4 mr-2" />
            Submit New Client
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="card-total-clients">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Building2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-total-clients">{totalClients}</p>
                <p className="text-sm text-muted-foreground">Total Clients</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-total-mrr">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <DollarSign className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-total-mrr">
                  {formatCurrency(totalMRR)}
                </p>
                <p className="text-sm text-muted-foreground">Total MRR</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-avg-deal">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <TrendingUp className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-avg-deal">
                  {formatCurrency(avgDealSize)}
                </p>
                <p className="text-sm text-muted-foreground">Avg Deal Size</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-at-risk">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-at-risk">{atRiskClients}</p>
                <p className="text-sm text-muted-foreground">At Risk</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-clients-table">
        <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Client Portfolio
            </CardTitle>
            <CardDescription>All your active and onboarding clients</CardDescription>
          </div>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search clients..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search-clients"
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Tier</TableHead>
                <TableHead>MRR</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Health</TableHead>
                <TableHead>Renewal</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClients.map((client) => {
                const daysToRenewal = differenceInDays(client.renewalDate, new Date());
                const renewalUrgent = daysToRenewal <= 30;

                return (
                  <TableRow key={client.id} data-testid={`row-client-${client.id}`}>
                    <TableCell>
                      <div>
                        <p className="font-medium" data-testid={`text-company-${client.id}`}>
                          {client.companyName}
                        </p>
                        <p className="text-sm text-muted-foreground">{client.primaryContact}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={tierColors[client.tier]} data-testid={`badge-tier-${client.id}`}>
                        {client.tier.charAt(0).toUpperCase() + client.tier.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium" data-testid={`text-mrr-${client.id}`}>
                      {formatCurrency(client.mrr)}
                    </TableCell>
                    <TableCell>
                      <Badge className={statusColors[client.status]} data-testid={`badge-status-${client.id}`}>
                        {statusLabels[client.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getHealthIcon(client.healthScore)}
                        <span className={`font-medium ${getHealthColor(client.healthScore)}`} data-testid={`text-health-${client.id}`}>
                          {client.healthScore}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {renewalUrgent && <Clock className="h-4 w-4 text-amber-500" />}
                        <span className={renewalUrgent ? "text-amber-500" : "text-muted-foreground"} data-testid={`text-renewal-${client.id}`}>
                          {format(client.renewalDate, "MMM d, yyyy")}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" data-testid={`button-actions-${client.id}`}>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => { setSelectedClient(client); setDetailOpen(true); }}
                            data-testid={`menu-view-${client.id}`}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => navigate("/partners/support")}
                            data-testid={`menu-support-${client.id}`}
                          >
                            <Headphones className="h-4 w-4 mr-2" />
                            Support Request
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
              {filteredClients.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    {searchQuery ? "No clients match your search." : "No clients yet. Submit your first client to get started."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card data-testid="card-upcoming-renewals">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Upcoming Renewals
          </CardTitle>
          <CardDescription>Clients with renewals in the next 60 days</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {clients
              .filter((c) => differenceInDays(c.renewalDate, new Date()) <= 60 && c.status !== "churned")
              .sort((a, b) => a.renewalDate.getTime() - b.renewalDate.getTime())
              .map((client) => {
                const daysLeft = differenceInDays(client.renewalDate, new Date());
                return (
                  <div
                    key={client.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-muted/50"
                    data-testid={`renewal-${client.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-background">
                        <Building2 className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{client.companyName}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatCurrency(client.mrr)}/mo
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge className={daysLeft <= 30 ? "bg-amber-500/20 text-amber-600" : "bg-muted"}>
                        {daysLeft} days
                      </Badge>
                      <p className="text-sm text-muted-foreground mt-1">
                        {format(client.renewalDate, "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>
                );
              })}
            {clients.filter((c) => differenceInDays(c.renewalDate, new Date()) <= 60).length === 0 && (
              <p className="text-center text-muted-foreground py-4">
                No upcoming renewals in the next 60 days.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <Sheet open={detailOpen} onOpenChange={setDetailOpen}>
        <SheetContent className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{selectedClient?.companyName}</SheetTitle>
            <SheetDescription>Client details and account summary</SheetDescription>
          </SheetHeader>
          {selectedClient && (
            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <Badge className={statusColors[selectedClient.status]}>
                    {statusLabels[selectedClient.status]}
                  </Badge>
                </div>
                <div>
                  <p className="text-muted-foreground">Tier</p>
                  <Badge className={tierColors[selectedClient.tier]}>
                    {selectedClient.tier.charAt(0).toUpperCase() + selectedClient.tier.slice(1)}
                  </Badge>
                </div>
              </div>
              <Separator />
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">MRR</span>
                  <span className="font-medium">{formatCurrency(selectedClient.mrr)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Health Score</span>
                  <span className={`font-medium ${getHealthColor(selectedClient.healthScore)}`}>
                    {selectedClient.healthScore}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Contract Start</span>
                  <span className="font-medium">{format(selectedClient.contractStart, "MMM d, yyyy")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Renewal Date</span>
                  <span className="font-medium">{format(selectedClient.renewalDate, "MMM d, yyyy")}</span>
                </div>
              </div>
              <Separator />
              <div className="space-y-2 text-sm">
                <p className="font-medium">Primary Contact</p>
                <p>{selectedClient.primaryContact}</p>
                <p className="text-muted-foreground">{selectedClient.primaryEmail}</p>
              </div>
              <div className="pt-4">
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={() => { setDetailOpen(false); navigate("/partners/support"); }}
                >
                  <Headphones className="h-4 w-4 mr-2" />
                  Open Support Request
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
