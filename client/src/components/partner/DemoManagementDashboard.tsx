import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Plus,
  RefreshCw,
  Share2,
  BarChart3,
  Trash2,
  Clock,
  Eye,
  Copy,
  CheckCircle,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { fetchWithCsrf } from "@/lib/queryClient";

interface DemoEnvironment {
  id: string;
  orgProfileId: string;
  partnerId: string;
  partnerCode: string;
  demoName: string;
  scenario: string;
  expiresAt: string;
  lastAccessedAt?: string;
  resetCount: number;
  lastResetAt?: string;
  viewCount: number;
  totalTimeSpentSeconds: number;
  featuresAccessed: string[];
  sharedWithEmails: string[];
  createdAt: string;
}

interface DemoScenario {
  name: string;
  description: string;
  orgName: string;
  sampleData: {
    frameworks: string[];
    policies: number;
    risks: number;
    vendors: number;
    assets: number;
    incidents: number;
  };
}

export function DemoManagementDashboard() {
  const queryClient = useQueryClient();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [showAnalyticsDialog, setShowAnalyticsDialog] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState<DemoEnvironment | null>(null);
  const [copiedToken, setCopiedToken] = useState(false);

  const [createForm, setCreateForm] = useState({
    demoName: "",
    scenario: "",
    expirationDays: "90",
  });

  const [shareForm, setShareForm] = useState({
    prospectName: "",
    prospectEmail: "",
    prospectCompany: "",
    customMessage: "",
    expirationDays: "14",
  });

  // Fetch demo environments
  const { data: demos = [], isLoading } = useQuery<DemoEnvironment[]>({
    queryKey: ["/api/partner-demo/environments"],
  });

  // Fetch available scenarios
  const { data: scenarios } = useQuery<Record<string, DemoScenario>>({
    queryKey: ["/api/partner-demo/scenarios"],
  });

  // Create demo mutation
  const createDemoMutation = useMutation({
    mutationFn: async (data: typeof createForm) => {
      const response = await fetchWithCsrf("/api/partner-demo/environments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to create demo");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/partner-demo/environments"] });
      setShowCreateDialog(false);
      setCreateForm({ demoName: "", scenario: "", expirationDays: "90" });
    },
  });

  // Share demo mutation
  const shareDemoMutation = useMutation({
    mutationFn: async ({
      demoId,
      data,
    }: {
      demoId: string;
      data: typeof shareForm;
    }) => {
      const response = await fetch(
        `/api/partner-demo/environments/${demoId}/share`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
          credentials: "include",
        }
      );
      if (!response.ok) throw new Error("Failed to share demo");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/partner-demo/environments"] });
      setShowShareDialog(false);
      setShareForm({
        prospectName: "",
        prospectEmail: "",
        prospectCompany: "",
        customMessage: "",
        expirationDays: "14",
      });
      setSelectedDemo(null);
    },
  });

  // Reset demo mutation
  const resetDemoMutation = useMutation({
    mutationFn: async (demoId: string) => {
      const response = await fetch(
        `/api/partner-demo/environments/${demoId}/reset`,
        {
          method: "POST",
          credentials: "include",
        }
      );
      if (!response.ok) throw new Error("Failed to reset demo");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/partner-demo/environments"] });
    },
  });

  const handleShare = () => {
    if (selectedDemo) {
      shareDemoMutation.mutate({
        demoId: selectedDemo.id,
        data: shareForm,
      });
    }
  };

  const copyDemoLink = (demoId: string, accessToken: string) => {
    const url = `https://www.halogate.io/demo/${accessToken}`;
    navigator.clipboard.writeText(url);
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 2000);
  };

  const getDaysUntilExpiration = (expiresAt: string) => {
    const days = Math.ceil(
      (new Date(expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    return days;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Demo Environments</h2>
          <p className="text-muted-foreground">
            Create and manage demo sandboxes for prospects
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Demo
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Demos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{demos.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Views</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {demos.reduce((sum, d) => sum + d.viewCount, 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Prospects Shared With</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {demos.reduce(
                (sum, d) => sum + (d.sharedWithEmails?.length || 0),
                0
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Time Viewed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(
                demos.reduce((sum, d) => sum + d.totalTimeSpentSeconds, 0) / 3600
              )}h
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Demos List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Demo Environments</CardTitle>
          <CardDescription>Manage your demo sandboxes</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Loading demos...</div>
          ) : demos.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-muted-foreground mb-4">
                No demo environments yet
              </div>
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Your First Demo
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Demo Name</TableHead>
                  <TableHead>Scenario</TableHead>
                  <TableHead>Views</TableHead>
                  <TableHead>Shared With</TableHead>
                  <TableHead>Expires</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {demos.map((demo) => {
                  const daysLeft = getDaysUntilExpiration(demo.expiresAt);
                  const isExpiringSoon = daysLeft <= 7;

                  return (
                    <TableRow key={demo.id}>
                      <TableCell className="font-medium">{demo.demoName}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {demo.scenario.replace(/_/g, " ")}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Eye className="h-4 w-4 text-muted-foreground" />
                          {demo.viewCount}
                        </div>
                      </TableCell>
                      <TableCell>{demo.sharedWithEmails?.length || 0}</TableCell>
                      <TableCell>
                        <span
                          className={
                            isExpiringSoon ? "text-red-600 font-semibold" : ""
                          }
                        >
                          {daysLeft > 0
                            ? `${daysLeft} days`
                            : "Expired"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedDemo(demo);
                              setShowShareDialog(true);
                            }}
                          >
                            <Share2 className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => resetDemoMutation.mutate(demo.id)}
                            disabled={resetDemoMutation.isPending}
                          >
                            <RefreshCw className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedDemo(demo);
                              setShowAnalyticsDialog(true);
                            }}
                          >
                            <BarChart3 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create Demo Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Demo Environment</DialogTitle>
            <DialogDescription>
              Set up a new demo sandbox with pre-populated data
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Demo Name *</Label>
              <Input
                placeholder="e.g., Binance Pitch Demo"
                value={createForm.demoName}
                onChange={(e) =>
                  setCreateForm({ ...createForm, demoName: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Scenario *</Label>
              <Select
                value={createForm.scenario}
                onValueChange={(value) =>
                  setCreateForm({ ...createForm, scenario: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select scenario" />
                </SelectTrigger>
                <SelectContent>
                  {scenarios &&
                    Object.entries(scenarios).map(([key, scenario]) => (
                      <SelectItem key={key} value={key}>
                        {scenario.name} - {scenario.description}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Expiration (days)</Label>
              <Input
                type="number"
                value={createForm.expirationDays}
                onChange={(e) =>
                  setCreateForm({
                    ...createForm,
                    expirationDays: e.target.value,
                  })
                }
                min="1"
                max="365"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowCreateDialog(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => createDemoMutation.mutate(createForm)}
              disabled={
                !createForm.demoName ||
                !createForm.scenario ||
                createDemoMutation.isPending
              }
            >
              {createDemoMutation.isPending ? "Creating..." : "Create Demo"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Share Demo Dialog */}
      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Demo with Prospect</DialogTitle>
            <DialogDescription>
              {selectedDemo?.demoName}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Prospect Name *</Label>
              <Input
                placeholder="John Doe"
                value={shareForm.prospectName}
                onChange={(e) =>
                  setShareForm({ ...shareForm, prospectName: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Prospect Email *</Label>
              <Input
                type="email"
                placeholder="john@company.com"
                value={shareForm.prospectEmail}
                onChange={(e) =>
                  setShareForm({ ...shareForm, prospectEmail: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Company</Label>
              <Input
                placeholder="Company Name"
                value={shareForm.prospectCompany}
                onChange={(e) =>
                  setShareForm({ ...shareForm, prospectCompany: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Custom Message</Label>
              <Textarea
                placeholder="Add a personalized message for your prospect..."
                value={shareForm.customMessage}
                onChange={(e) =>
                  setShareForm({ ...shareForm, customMessage: e.target.value })
                }
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label>Access Expires In (days)</Label>
              <Input
                type="number"
                value={shareForm.expirationDays}
                onChange={(e) =>
                  setShareForm({
                    ...shareForm,
                    expirationDays: e.target.value,
                  })
                }
                min="1"
                max="30"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowShareDialog(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleShare}
              disabled={
                !shareForm.prospectName ||
                !shareForm.prospectEmail ||
                shareDemoMutation.isPending
              }
            >
              <Share2 className="mr-2 h-4 w-4" />
              {shareDemoMutation.isPending ? "Sharing..." : "Share Demo"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Analytics Dialog */}
      <Dialog open={showAnalyticsDialog} onOpenChange={setShowAnalyticsDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Demo Analytics</DialogTitle>
            <DialogDescription>
              {selectedDemo?.demoName}
            </DialogDescription>
          </DialogHeader>

          {selectedDemo && (
            <div className="space-y-6">
              {/* Metrics */}
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-3xl font-bold">{selectedDemo.viewCount}</div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Total Views
                  </div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-3xl font-bold">
                    {Math.round(selectedDemo.totalTimeSpentSeconds / 60)}m
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Time Spent
                  </div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-3xl font-bold">
                    {selectedDemo.sharedWithEmails?.length || 0}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Prospects
                  </div>
                </div>
              </div>

              {/* Features Accessed */}
              <div>
                <Label>Features Accessed</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedDemo.featuresAccessed?.map((feature) => (
                    <Badge key={feature} variant="secondary">
                      {feature}
                    </Badge>
                  )) || <span className="text-sm text-muted-foreground">No data yet</span>}
                </div>
              </div>

              {/* Last Accessed */}
              {selectedDemo.lastAccessedAt && (
                <div>
                  <Label>Last Accessed</Label>
                  <div className="text-sm text-muted-foreground mt-1">
                    {formatDistanceToNow(new Date(selectedDemo.lastAccessedAt), {
                      addSuffix: true,
                    })}
                  </div>
                </div>
              )}

              {/* Reset History */}
              {selectedDemo.resetCount > 0 && (
                <div>
                  <Label>Reset History</Label>
                  <div className="text-sm text-muted-foreground mt-1">
                    Reset {selectedDemo.resetCount} time(s)
                    {selectedDemo.lastResetAt &&
                      ` (last: ${format(
                        new Date(selectedDemo.lastResetAt),
                        "MMM d, yyyy"
                      )})`}
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button onClick={() => setShowAnalyticsDialog(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
