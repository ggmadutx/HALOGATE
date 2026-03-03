import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  RefreshCw,
  Activity,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  HeartPulse,
  Eye,
  Shield,
  Database,
  GraduationCap,
  Users,
  ArrowUpDown,
  FileText,
  Lock,
  Settings,
} from "lucide-react";

interface CustomerHealth {
  orgId: string;
  orgName: string;
  overallScore: number;
  complianceScore: number;
  dataInventoryScore: number;
  trainingScore: number;
  dsarScore: number;
  status: "healthy" | "at-risk" | "critical";
  lastUpdated: string;
}

interface CustomerHealthOverview {
  customers: CustomerHealth[];
  averageHealth: number;
  criticalCount: number;
  atRiskCount: number;
  healthyCount: number;
}

interface ActivityEvent {
  id: string;
  type: "compliance" | "data" | "security" | "operations";
  severity: "low" | "medium" | "high" | "critical";
  title: string;
  description: string;
  customerName: string;
  orgId: string;
  timestamp: string;
  isRead: boolean;
}

interface ActivityFeedResponse {
  activities: ActivityEvent[];
  unreadCount: number;
}

type SortField = "overallScore" | "complianceScore" | "dataInventoryScore" | "trainingScore" | "dsarScore";
type SortDirection = "asc" | "desc";

const getStatusBadgeVariant = (status: string) => {
  switch (status) {
    case "healthy":
      return "default";
    case "at-risk":
      return "secondary";
    case "critical":
      return "destructive";
    default:
      return "outline";
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case "healthy":
      return <CheckCircle2 className="h-3 w-3" />;
    case "at-risk":
      return <AlertTriangle className="h-3 w-3" />;
    case "critical":
      return <AlertCircle className="h-3 w-3" />;
    default:
      return null;
  }
};

const getSeverityBadgeVariant = (severity: string) => {
  switch (severity) {
    case "critical":
      return "destructive";
    case "high":
      return "destructive";
    case "medium":
      return "secondary";
    case "low":
      return "outline";
    default:
      return "outline";
  }
};

const getActivityIcon = (type: string) => {
  switch (type) {
    case "compliance":
      return <Shield className="h-4 w-4" />;
    case "data":
      return <Database className="h-4 w-4" />;
    case "security":
      return <Lock className="h-4 w-4" />;
    case "operations":
      return <Settings className="h-4 w-4" />;
    default:
      return <Activity className="h-4 w-4" />;
  }
};

const getScoreColor = (score: number) => {
  if (score >= 70) return "text-green-600 dark:text-green-400";
  if (score >= 50) return "text-yellow-600 dark:text-yellow-400";
  return "text-red-600 dark:text-red-400";
};

export default function CustomerHealthDashboard() {
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [sortField, setSortField] = useState<SortField>("overallScore");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerHealth | null>(null);

  const { data: healthData, isLoading: healthLoading, isError: healthError, refetch: refetchHealth } = useQuery<CustomerHealthOverview>({
    queryKey: ["/api/admin/customer-health-overview"],
  });

  const { data: activityData, isLoading: activityLoading, isError: activityError, refetch: refetchActivity } = useQuery<ActivityFeedResponse>({
    queryKey: ["/api/admin/activity-feed"],
  });

  const recalculateMutation = useMutation({
    mutationFn: async (orgId: string) => {
      return apiRequest("POST", `/api/admin/customer-health/${orgId}/recalculate`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/customer-health-overview"] });
      toast({
        title: "Health score recalculated",
        description: "The customer health score has been updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Recalculation failed",
        description: error?.message || "Failed to recalculate health score. Please try again.",
        variant: "destructive",
      });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/admin/activity-feed/mark-all-read");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/activity-feed"] });
      toast({
        title: "All activities marked as read",
        description: "Activity feed has been cleared.",
      });
    },
  });

  const handleRefreshAll = async () => {
    await Promise.all([refetchHealth(), refetchActivity()]);
    toast({
      title: "Data refreshed",
      description: "All health scores and activity data have been refreshed.",
    });
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const filteredCustomers = healthData?.customers
    .filter((c) => statusFilter === "all" || c.status === statusFilter)
    .sort((a, b) => {
      const multiplier = sortDirection === "asc" ? 1 : -1;
      return (a[sortField] - b[sortField]) * multiplier;
    }) || [];

  const filteredActivities = activityData?.activities
    .filter((a) => categoryFilter === "all" || a.type === categoryFilter)
    .filter((a) => severityFilter === "all" || a.severity === severityFilter) || [];

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  return (
    <div className="space-y-6" data-testid="customer-health-dashboard">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            Customer Health Dashboard
          </h1>
          <p className="text-muted-foreground">
            Real-time monitoring of customer compliance health and platform activity
          </p>
        </div>
        <Button onClick={handleRefreshAll} data-testid="button-refresh-all">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh All
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card data-testid="card-overall-health">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Platform Health</CardTitle>
            <HeartPulse className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {healthLoading ? (
              <Skeleton className="h-8 w-full" />
            ) : healthError ? (
              <div className="text-center py-2" data-testid="error-overall-health">
                <AlertCircle className="h-5 w-5 mx-auto mb-1 text-red-500" />
                <p className="text-xs text-muted-foreground">Failed to load health data</p>
                <Button variant="ghost" size="sm" onClick={() => refetchHealth()} className="mt-1">Retry</Button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-2xl font-bold ${getScoreColor(healthData?.averageHealth || 0)}`} data-testid="text-average-health">
                    {healthData?.averageHealth || 0}%
                  </span>
                </div>
                <Progress value={healthData?.averageHealth || 0} className="h-2" data-testid="progress-average-health" />
                <p className="text-xs text-muted-foreground mt-2">
                  Average across {healthData?.customers.length || 0} customers
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-critical-alerts">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Alerts</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            {healthLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : healthError ? (
              <div className="text-muted-foreground text-sm" data-testid="error-critical-count">--</div>
            ) : (
              <>
                <div className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="text-critical-count">
                  {healthData?.criticalCount || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  Customers with health below 50
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-at-risk">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">At Risk</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            {healthLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : healthError ? (
              <div className="text-muted-foreground text-sm" data-testid="error-at-risk-count">--</div>
            ) : (
              <>
                <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400" data-testid="text-at-risk-count">
                  {healthData?.atRiskCount || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  Customers with health 50-70
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-healthy">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Healthy</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            {healthLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : healthError ? (
              <div className="text-muted-foreground text-sm" data-testid="error-healthy-count">--</div>
            ) : (
              <>
                <div className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="text-healthy-count">
                  {healthData?.healthyCount || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  Customers with health above 70
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-customer-health-table">
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <CardTitle>Customer Health Scores</CardTitle>
              <CardDescription>Detailed breakdown of compliance health by customer</CardDescription>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]" data-testid="select-status-filter">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="healthy">Healthy</SelectItem>
                <SelectItem value="at-risk">At Risk</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {healthLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : healthError ? (
            <div className="text-center py-8 text-muted-foreground" data-testid="error-customer-table">
              <AlertCircle className="h-8 w-8 mx-auto mb-2 text-red-500" />
              <p>Failed to load customer health data</p>
              <Button variant="outline" size="sm" onClick={() => refetchHealth()} className="mt-3">Retry</Button>
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <HeartPulse className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No customers match the selected filter</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer Name</TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-1 -ml-3"
                        onClick={() => handleSort("overallScore")}
                        data-testid="button-sort-overall"
                      >
                        Overall Score
                        <ArrowUpDown className="h-3 w-3" />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-1 -ml-3"
                        onClick={() => handleSort("complianceScore")}
                        data-testid="button-sort-compliance"
                      >
                        Compliance
                        <ArrowUpDown className="h-3 w-3" />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-1 -ml-3"
                        onClick={() => handleSort("dataInventoryScore")}
                        data-testid="button-sort-data-inventory"
                      >
                        Data Inventory
                        <ArrowUpDown className="h-3 w-3" />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-1 -ml-3"
                        onClick={() => handleSort("trainingScore")}
                        data-testid="button-sort-training"
                      >
                        Training
                        <ArrowUpDown className="h-3 w-3" />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-1 -ml-3"
                        onClick={() => handleSort("dsarScore")}
                        data-testid="button-sort-dsar"
                      >
                        DSAR
                        <ArrowUpDown className="h-3 w-3" />
                      </Button>
                    </TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Updated</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCustomers.map((customer) => (
                    <TableRow key={customer.orgId} data-testid={`row-customer-${customer.orgId}`}>
                      <TableCell className="font-medium">{customer.orgName}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 min-w-[120px]">
                          <Progress value={customer.overallScore} className="h-2 flex-1" />
                          <span className={`text-sm font-medium ${getScoreColor(customer.overallScore)}`}>
                            {customer.overallScore}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={getScoreColor(customer.complianceScore)}>
                          {customer.complianceScore}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={getScoreColor(customer.dataInventoryScore)}>
                          {customer.dataInventoryScore}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={getScoreColor(customer.trainingScore)}>
                          {customer.trainingScore}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={getScoreColor(customer.dsarScore)}>
                          {customer.dsarScore}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(customer.status)}>
                          {getStatusIcon(customer.status)}
                          <span className="ml-1 capitalize">{customer.status}</span>
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {formatTimestamp(customer.lastUpdated)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedCustomer(customer)}
                            data-testid={`button-view-details-${customer.orgId}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => recalculateMutation.mutate(customer.orgId)}
                            disabled={recalculateMutation.isPending}
                            data-testid={`button-recalculate-${customer.orgId}`}
                          >
                            <RefreshCw className={`h-4 w-4 ${recalculateMutation.isPending ? "animate-spin" : ""}`} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card data-testid="card-activity-feed">
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <CardTitle>Recent Platform Activity</CardTitle>
              <CardDescription>
                Activity events across all customers
                {activityData?.unreadCount ? ` (${activityData.unreadCount} unread)` : ""}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[140px]" data-testid="select-category-filter">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="compliance">Compliance</SelectItem>
                  <SelectItem value="data">Data</SelectItem>
                  <SelectItem value="security">Security</SelectItem>
                  <SelectItem value="operations">Operations</SelectItem>
                </SelectContent>
              </Select>
              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                <SelectTrigger className="w-[130px]" data-testid="select-severity-filter">
                  <SelectValue placeholder="Severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severities</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="sm"
                onClick={() => markAllReadMutation.mutate()}
                disabled={markAllReadMutation.isPending || !activityData?.unreadCount}
                data-testid="button-mark-all-read"
              >
                Mark All Read
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {activityLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : activityError ? (
            <div className="text-center py-8 text-muted-foreground" data-testid="error-activity-feed">
              <AlertCircle className="h-8 w-8 mx-auto mb-2 text-red-500" />
              <p>Failed to load activity data</p>
              <Button variant="outline" size="sm" onClick={() => refetchActivity()} className="mt-3">Retry</Button>
            </div>
          ) : filteredActivities.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No activities match the selected filters</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredActivities.map((activity) => (
                <div
                  key={activity.id}
                  className={`flex items-start gap-3 p-3 rounded-md ${
                    activity.isRead ? "bg-muted/30" : "bg-muted/50"
                  }`}
                  data-testid={`activity-item-${activity.id}`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium">{activity.title}</span>
                      <Badge variant={getSeverityBadgeVariant(activity.severity)} className="capitalize">
                        {activity.severity}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{activity.description}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      <span>{activity.customerName}</span>
                      <span>{formatTimestamp(activity.timestamp)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selectedCustomer} onOpenChange={(open) => !open && setSelectedCustomer(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Customer Health Details</DialogTitle>
            <DialogDescription>
              Detailed health breakdown for {selectedCustomer?.orgName}
            </DialogDescription>
          </DialogHeader>
          {selectedCustomer && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{selectedCustomer.orgName}</h3>
                  <p className="text-sm text-muted-foreground">Organization ID: {selectedCustomer.orgId}</p>
                </div>
                <Badge variant={getStatusBadgeVariant(selectedCustomer.status)}>
                  {getStatusIcon(selectedCustomer.status)}
                  <span className="ml-1 capitalize">{selectedCustomer.status}</span>
                </Badge>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Overall Health Score</span>
                  <span className={`text-lg font-bold ${getScoreColor(selectedCustomer.overallScore)}`}>
                    {selectedCustomer.overallScore}%
                  </span>
                </div>
                <Progress value={selectedCustomer.overallScore} className="h-3" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="h-4 w-4 text-blue-500" />
                    <span className="text-sm font-medium">Compliance Score</span>
                  </div>
                  <p className={`text-2xl font-bold ${getScoreColor(selectedCustomer.complianceScore)}`}>
                    {selectedCustomer.complianceScore}%
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2 mb-2">
                    <Database className="h-4 w-4 text-purple-500" />
                    <span className="text-sm font-medium">Data Inventory Score</span>
                  </div>
                  <p className={`text-2xl font-bold ${getScoreColor(selectedCustomer.dataInventoryScore)}`}>
                    {selectedCustomer.dataInventoryScore}%
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2 mb-2">
                    <GraduationCap className="h-4 w-4 text-green-500" />
                    <span className="text-sm font-medium">Training Score</span>
                  </div>
                  <p className={`text-2xl font-bold ${getScoreColor(selectedCustomer.trainingScore)}`}>
                    {selectedCustomer.trainingScore}%
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2 mb-2">
                    <Users className="h-4 w-4 text-orange-500" />
                    <span className="text-sm font-medium">DSAR Score</span>
                  </div>
                  <p className={`text-2xl font-bold ${getScoreColor(selectedCustomer.dsarScore)}`}>
                    {selectedCustomer.dsarScore}%
                  </p>
                </div>
              </div>

              <div className="text-sm text-muted-foreground">
                Last Updated: {formatTimestamp(selectedCustomer.lastUpdated)}
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setSelectedCustomer(null)}
                  data-testid="button-close-details"
                >
                  Close
                </Button>
                <Button
                  onClick={() => {
                    recalculateMutation.mutate(selectedCustomer.orgId);
                    setSelectedCustomer(null);
                  }}
                  disabled={recalculateMutation.isPending}
                  data-testid="button-recalculate-from-dialog"
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${recalculateMutation.isPending ? "animate-spin" : ""}`} />
                  Recalculate Score
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
