import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  ClipboardCheck,
  Users,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  Eye,
  ShieldCheck,
  ShieldX,
  Edit3,
  ArrowUpCircle,
  Play,
  UserX,
  Calendar,
  RefreshCw,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { AccessReviewCampaign, AccessReviewCertification, User } from "@shared/schema";

interface AccessReviewStats {
  totalCampaigns: number;
  activeCampaigns: number;
  completedCampaigns: number;
  pendingReviews: number;
}

interface CampaignWithCertifications extends AccessReviewCampaign {
  certifications: AccessReviewCertification[];
}

interface InactiveUser extends User {
  daysSinceLogin: number;
}

const statusColors: Record<string, string> = {
  scheduled: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  in_progress: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  cancelled: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
};

const decisionColors: Record<string, string> = {
  pending: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
  certified: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  revoked: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  modified: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  escalated: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
};

const roleColors: Record<string, string> = {
  admin: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  compliance_officer: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  dpo: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400",
  privacy_manager: "bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-400",
  privacy_analyst: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400",
  security_architect: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  data_steward: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400",
  executive_sponsor: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  auditor: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  viewer: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
};

function StatsCard({
  title,
  value,
  icon: Icon,
  description,
  isLoading,
  testId,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  description?: string;
  isLoading?: boolean;
  testId: string;
}) {
  return (
    <Card data-testid={testId}>
      {" "}
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        {" "}
        <CardTitle className="text-sm font-medium">{title}</CardTitle>{" "}
        <Icon className="h-4 w-4 text-muted-foreground" />{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        {isLoading ? (
          <Skeleton className="h-8 w-16" />
        ) : (
          <div className="text-2xl font-bold">{value}</div>
        )}
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
      </CardContent>{" "}
    </Card>
  );
}

function CreateCampaignDialog({ onSuccess }: { onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    reviewType: "periodic",
    scope: "all_users",
    startDate: "",
    endDate: "",
    reminderDays: 7,
  });
  const { toast } = useToast();

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await apiRequest("POST", "/api/access-reviews/campaigns", data);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Campaign Created",
        description: "Access review campaign created successfully",
      });
      setOpen(false);
      setFormData({
        name: "",
        reviewType: "periodic",
        scope: "all_users",
        startDate: "",
        endDate: "",
        reminderDays: 7,
      });
      onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {" "}
      <DialogTrigger asChild>
        <Button data-testid="button-create-campaign">
          {" "}
          <Plus className="h-4 w-4 mr-2" /> New Campaign
        </Button>
      </DialogTrigger>{" "}
      <DialogContent className="max-w-lg">
        {" "}
        <DialogHeader>
          {" "}
          <DialogTitle>Create Access Review Campaign</DialogTitle>{" "}
          <DialogDescription>
            {" "}
            Set up a new campaign to review user access permissions
          </DialogDescription>{" "}
        </DialogHeader>{" "}
        <div className="space-y-4 py-4">
          {" "}
          <div className="space-y-2">
            {" "}
            <Label htmlFor="campaign-name">Campaign Name</Label>{" "}
            <Input
              id="campaign-name"
              data-testid="input-campaign-name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Q1 2027 Access Review"
            />{" "}
          </div>{" "}
          <div className="space-y-2">
            {" "}
            <Label htmlFor="campaign-description">Description</Label>{" "}
            <Textarea
              id="campaign-description"
              data-testid="input-campaign-description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Quarterly review of all user access permissions..."
            />{" "}
          </div>{" "}
          <div className="grid grid-cols-2 gap-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="review-type">Review Type</Label>{" "}
              <Select
                value={formData.reviewType}
                onValueChange={(value) => setFormData({ ...formData, reviewType: value })}
              >
                {" "}
                <SelectTrigger id="review-type" data-testid="select-review-type">
                  {" "}
                  <SelectValue />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="periodic">Periodic Review</SelectItem>{" "}
                  <SelectItem value="privileged_access">Privileged Access</SelectItem>{" "}
                  <SelectItem value="role_change">Role Change</SelectItem>{" "}
                  <SelectItem value="termination">Termination</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="scope">Scope</Label>{" "}
              <Select
                value={formData.scope}
                onValueChange={(value) => setFormData({ ...formData, scope: value })}
              >
                {" "}
                <SelectTrigger id="scope" data-testid="select-scope">
                  {" "}
                  <SelectValue />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all_users">All Users</SelectItem>{" "}
                  <SelectItem value="privileged_users">Privileged Users Only</SelectItem>{" "}
                  <SelectItem value="department">By Department</SelectItem>{" "}
                  <SelectItem value="inactive_users">Inactive Users</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
          </div>{" "}
          <div className="grid grid-cols-2 gap-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="start-date">Start Date</Label>{" "}
              <Input
                id="start-date"
                type="date"
                data-testid="input-start-date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="end-date">End Date</Label>{" "}
              <Input
                id="end-date"
                type="date"
                data-testid="input-end-date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              />{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        <DialogFooter>
          {" "}
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            data-testid="button-cancel-create"
          >
            {" "}
            Cancel
          </Button>{" "}
          <Button
            onClick={() => createMutation.mutate(formData)}
            disabled={createMutation.isPending || !formData.name}
            data-testid="button-submit-campaign"
          >
            {" "}
            {createMutation.isPending ? (
              <>
                {" "}
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> Creating...
              </>
            ) : (
              "Create Campaign"
            )}
          </Button>{" "}
        </DialogFooter>{" "}
      </DialogContent>{" "}
    </Dialog>
  );
}

function CampaignDetailsDialog({
  campaign,
  open,
  onOpenChange,
  onUpdate,
}: {
  campaign: CampaignWithCertifications | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: () => void;
}) {
  const [selectedCertification, setSelectedCertification] =
    useState<AccessReviewCertification | null>(null);
  const [decision, setDecision] = useState<string>("");
  const [newRole, setNewRole] = useState<string>("");
  const [justification, setJustification] = useState<string>("");
  const { toast } = useToast();

  const updateDecisionMutation = useMutation({
    mutationFn: async ({
      id,
      decision,
      newRole,
      justification,
    }: {
      id: string;
      decision: string;
      newRole?: string;
      justification?: string;
    }) => {
      const res = await apiRequest("PATCH", `/api/access-reviews/certifications/${id}`, {
        decision,
        newRole,
        justification,
      });
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Decision Updated",
        description: "Certification decision has been recorded.",
      });
      setSelectedCertification(null);
      setDecision("");
      setNewRole("");
      setJustification("");
      onUpdate();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const executeMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("POST", `/api/access-reviews/certifications/${id}/execute`, {});
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Action Executed",
        description: "The certification action has been executed.",
      });
      onUpdate();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDecision = (certId: string, decisionType: string) => {
    if (decisionType === "certified") {
      updateDecisionMutation.mutate({ id: certId, decision: "certified" });
    } else if (decisionType === "escalated") {
      updateDecisionMutation.mutate({
        id: certId,
        decision: "escalated",
        justification: "Requires manager review",
      });
    } else {
      setSelectedCertification(campaign?.certifications.find((c) => c.id === certId) || null);
      setDecision(decisionType);
    }
  };

  if (!campaign) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {" "}
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        {" "}
        <DialogHeader>
          {" "}
          <DialogTitle className="flex items-center gap-2">
            {" "}
            <ClipboardCheck className="h-5 w-5" /> {campaign.name}
          </DialogTitle>{" "}
          <DialogDescription>
            {" "}
            {campaign.description || "Review and certify user access permissions"}
          </DialogDescription>{" "}
        </DialogHeader>{" "}
        <div className="flex flex-wrap gap-4 py-4">
          {" "}
          <Badge variant="outline" className={statusColors[campaign.status || "scheduled"]}>
            {" "}
            {campaign.status?.replace("_", " ").toUpperCase()}
          </Badge>{" "}
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            {" "}
            <Calendar className="h-4 w-4" />{" "}
            {campaign.startDate ? format(new Date(campaign.startDate), "MMM d") : "Not set"}
            {" - "}
            {campaign.endDate ? format(new Date(campaign.endDate), "MMM d, yyyy") : "Not set"}
          </div>{" "}
          <div className="flex items-center gap-4 text-sm">
            {" "}
            <span className="text-green-600 dark:text-green-400">
              {" "}
              {campaign.certifiedCount || 0} Certified
            </span>{" "}
            <span className="text-red-600 dark:text-red-400">
              {" "}
              {campaign.revokedCount || 0} Revoked
            </span>{" "}
            <span className="text-muted-foreground">
              {" "}
              {campaign.pendingCount || 0} Pending
            </span>{" "}
          </div>{" "}
        </div>{" "}
        {selectedCertification ? (
          <div className="space-y-4 border rounded-lg p-4">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <h4 className="font-medium">
                  {selectedCertification.userName || selectedCertification.userEmail}
                </h4>{" "}
                <p className="text-sm text-muted-foreground">
                  {selectedCertification.userEmail}
                </p>{" "}
              </div>{" "}
              <Badge
                variant="outline"
                className={
                  roleColors[selectedCertification.currentRole || "viewer"] || roleColors.viewer
                }
              >
                {" "}
                {selectedCertification.currentRole?.replace("_", " ") || "Viewer"}
              </Badge>{" "}
            </div>{" "}
            {decision === "modified" && (
              <div className="space-y-2">
                {" "}
                <Label>New Role</Label>{" "}
                <Select value={newRole} onValueChange={setNewRole}>
                  {" "}
                  <SelectTrigger data-testid="select-new-role">
                    {" "}
                    <SelectValue placeholder="Select new role" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="viewer">Viewer</SelectItem>{" "}
                    <SelectItem value="auditor">Auditor</SelectItem>{" "}
                    <SelectItem value="privacy_analyst">Privacy Analyst</SelectItem>{" "}
                    <SelectItem value="compliance_officer">Compliance Officer</SelectItem>{" "}
                    <SelectItem value="admin">Admin</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>
            )}
            <div className="space-y-2">
              {" "}
              <Label>Justification</Label>{" "}
              <Textarea
                data-testid="input-justification"
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
                placeholder={
                  decision === "revoked"
                    ? "Reason for revoking access..."
                    : "Reason for role modification..."
                }
              />{" "}
            </div>{" "}
            <div className="flex gap-2">
              {" "}
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedCertification(null);
                  setDecision("");
                  setNewRole("");
                  setJustification("");
                }}
                data-testid="button-cancel-decision"
              >
                {" "}
                Cancel
              </Button>{" "}
              <Button
                onClick={() =>
                  updateDecisionMutation.mutate({
                    id: selectedCertification.id,
                    decision,
                    newRole: decision === "modified" ? newRole : undefined,
                    justification,
                  })
                }
                disabled={
                  updateDecisionMutation.isPending ||
                  !justification ||
                  (decision === "modified" && !newRole)
                }
                data-testid="button-confirm-decision"
              >
                {" "}
                {updateDecisionMutation.isPending ? "Saving..." : "Confirm Decision"}
              </Button>{" "}
            </div>{" "}
          </div>
        ) : (
          <Table>
            {" "}
            <TableHeader>
              {" "}
              <TableRow>
                {" "}
                <TableHead>User</TableHead> <TableHead>Current Role</TableHead>{" "}
                <TableHead>Status</TableHead> <TableHead>Last Login</TableHead>{" "}
                <TableHead className="text-right">Actions</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {campaign.certifications?.length ? (
                campaign.certifications.map((cert) => (
                  <TableRow key={cert.id} data-testid={`row-certification-${cert.id}`}>
                    {" "}
                    <TableCell>
                      {" "}
                      <div>
                        {" "}
                        <div className="font-medium">{cert.userName || "Unknown"}</div>{" "}
                        <div className="text-sm text-muted-foreground">{cert.userEmail}</div>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        variant="outline"
                        className={roleColors[cert.currentRole || "viewer"] || roleColors.viewer}
                      >
                        {" "}
                        {cert.currentRole?.replace("_", " ") || "Viewer"}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        variant="outline"
                        className={decisionColors[cert.decision || "pending"]}
                      >
                        {" "}
                        {cert.decision?.replace("_", " ").toUpperCase() || "PENDING"}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell className="text-muted-foreground">
                      {" "}
                      {cert.lastLoginAt
                        ? formatDistanceToNow(new Date(cert.lastLoginAt), { addSuffix: true })
                        : "Never"}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <div className="flex items-center justify-end gap-1">
                        {" "}
                        {cert.decision === "pending" ? (
                          <>
                            {" "}
                            <Button
                              size="icon"
                              variant="ghost"
                              className="text-green-600"
                              onClick={() => handleDecision(cert.id, "certified")}
                              title="Certify"
                              data-testid={`button-certify-${cert.id}`}
                            >
                              {" "}
                              <ShieldCheck className="h-4 w-4" />{" "}
                            </Button>{" "}
                            <Button
                              size="icon"
                              variant="ghost"
                              className="text-red-600"
                              onClick={() => handleDecision(cert.id, "revoked")}
                              title="Revoke"
                              data-testid={`button-revoke-${cert.id}`}
                            >
                              {" "}
                              <ShieldX className="h-4 w-4" />{" "}
                            </Button>{" "}
                            <Button
                              size="icon"
                              variant="ghost"
                              className="text-purple-600"
                              onClick={() => handleDecision(cert.id, "modified")}
                              title="Modify Role"
                              data-testid={`button-modify-${cert.id}`}
                            >
                              {" "}
                              <Edit3 className="h-4 w-4" />{" "}
                            </Button>{" "}
                            <Button
                              size="icon"
                              variant="ghost"
                              className="text-amber-600"
                              onClick={() => handleDecision(cert.id, "escalated")}
                              title="Escalate"
                              data-testid={`button-escalate-${cert.id}`}
                            >
                              {" "}
                              <ArrowUpCircle className="h-4 w-4" />{" "}
                            </Button>{" "}
                          </>
                        ) : (
                          <>
                            {" "}
                            {(cert.decision === "revoked" || cert.decision === "modified") &&
                              !cert.executedAt && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => executeMutation.mutate(cert.id)}
                                  disabled={executeMutation.isPending}
                                  data-testid={`button-execute-${cert.id}`}
                                >
                                  {" "}
                                  <Play className="h-4 w-4 mr-1" /> Execute
                                </Button>
                              )}
                            {cert.executedAt && (
                              <Badge variant="secondary">
                                {" "}
                                <CheckCircle2 className="h-3 w-3 mr-1" /> Executed
                              </Badge>
                            )}
                          </>
                        )}
                      </div>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  {" "}
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    {" "}
                    No certifications in this campaign
                  </TableCell>{" "}
                </TableRow>
              )}
            </TableBody>{" "}
          </Table>
        )}
      </DialogContent>{" "}
    </Dialog>
  );
}

export default function AccessReviews() {
  const [selectedCampaign, setSelectedCampaign] = useState<CampaignWithCertifications | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const { toast } = useToast();

  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
  } = useQuery<AccessReviewStats>({
    queryKey: ["/api/access-reviews/stats"],
  });

  const {
    data: campaigns,
    isLoading: campaignsLoading,
    isError: campaignsError,
    refetch: refetchCampaigns,
  } = useQuery<AccessReviewCampaign[]>({
    queryKey: ["/api/access-reviews/campaigns"],
  });

  const {
    data: inactiveUsers,
    isLoading: inactiveLoading,
    isError: inactiveError,
  } = useQuery<InactiveUser[]>({
    queryKey: ["/api/access-reviews/inactive-users"],
  });

  const openCampaignDetails = async (campaignId: string) => {
    try {
      const res = await fetch(`/api/access-reviews/campaigns/${campaignId}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch campaign details");
      const data = await res.json();
      setSelectedCampaign(data);
      setDetailsOpen(true);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load campaign details",
        variant: "destructive",
      });
    }
  };

  const handleCampaignUpdate = () => {
    refetchCampaigns();
    queryClient.invalidateQueries({ queryKey: ["/api/access-reviews/stats"] });
    if (selectedCampaign) {
      openCampaignDetails(selectedCampaign.id);
    }
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold">User Access Reviews</h1>{" "}
          <p className="text-muted-foreground mt-1">
            Periodic access certification campaigns for compliance
          </p>{" "}
        </div>{" "}
        <CreateCampaignDialog
          onSuccess={() => {
            refetchCampaigns();
            queryClient.invalidateQueries({ queryKey: ["/api/access-reviews/stats"] });
          }}
        />{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {" "}
        <StatsCard
          title="Total Campaigns"
          value={stats?.totalCampaigns || 0}
          icon={ClipboardCheck}
          isLoading={statsLoading}
          testId="card-total-campaigns"
        />{" "}
        <StatsCard
          title="Active Campaigns"
          value={stats?.activeCampaigns || 0}
          icon={Clock}
          description="Currently in progress"
          isLoading={statsLoading}
          testId="card-active-campaigns"
        />{" "}
        <StatsCard
          title="Completed"
          value={stats?.completedCampaigns || 0}
          icon={CheckCircle2}
          description="finished"
          isLoading={statsLoading}
          testId="card-completed-campaigns"
        />{" "}
        <StatsCard
          title="Pending Reviews"
          value={stats?.pendingReviews || 0}
          icon={AlertTriangle}
          description="Awaiting certification"
          isLoading={statsLoading}
          testId="card-pending-reviews"
        />{" "}
      </div>{" "}
      <Tabs defaultValue="campaigns" className="w-full">
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="campaigns" data-testid="tab-campaigns">
            {" "}
            <ClipboardCheck className="h-4 w-4 mr-2" /> Campaigns
          </TabsTrigger>{" "}
          <TabsTrigger value="inactive" data-testid="tab-inactive-users">
            {" "}
            <UserX className="h-4 w-4 mr-2" /> Inactive Users
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="campaigns">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <ClipboardCheck className="h-5 w-5" /> Access Review Campaigns
              </CardTitle>{" "}
              <CardDescription>
                Manage periodic user access certification campaigns
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {campaignsLoading ? (
                <div className="space-y-4">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : campaigns?.length ? (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Campaign</TableHead> <TableHead>Type</TableHead>{" "}
                      <TableHead>Status</TableHead> <TableHead>Progress</TableHead>{" "}
                      <TableHead>Date Range</TableHead>{" "}
                      <TableHead className="text-right">Actions</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {campaigns && campaigns.length > 0 ? (
                      campaigns.map((campaign) => (
                        <TableRow key={campaign.id} data-testid={`row-campaign-${campaign.id}`}>
                          {" "}
                          <TableCell>
                            {" "}
                            <div>
                              {" "}
                              <div className="font-medium">{campaign.name}</div>{" "}
                              <div className="text-sm text-muted-foreground line-clamp-1">
                                {" "}
                                {campaign.description || "No description"}
                              </div>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge variant="secondary">
                              {" "}
                              {campaign.reviewType?.replace("_", " ") || "Periodic"}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge
                              variant="outline"
                              className={statusColors[campaign.status || "scheduled"]}
                            >
                              {" "}
                              {campaign.status?.replace("_", " ").toUpperCase()}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                                {" "}
                                <div
                                  className="h-full bg-primary transition-all"
                                  style={{
                                    width: `${
                                      campaign.totalUsers
                                        ? (((campaign.certifiedCount || 0) +
                                            (campaign.revokedCount || 0)) /
                                            campaign.totalUsers) *
                                          100
                                        : 0
                                    }%`,
                                  }}
                                />{" "}
                              </div>{" "}
                              <span className="text-sm text-muted-foreground">
                                {" "}
                                {(campaign.certifiedCount || 0) + (campaign.revokedCount || 0)}/
                                {campaign.totalUsers || 0}
                              </span>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell className="text-muted-foreground">
                            {" "}
                            {campaign.startDate && campaign.endDate ? (
                              <>
                                {" "}
                                {format(new Date(campaign.startDate), "MMM d")} -{" "}
                                {format(new Date(campaign.endDate), "MMM d")}
                              </>
                            ) : (
                              "Not set"
                            )}
                          </TableCell>{" "}
                          <TableCell className="text-right">
                            {" "}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openCampaignDetails(campaign.id)}
                              data-testid={`button-view-campaign-${campaign.id}`}
                            >
                              {" "}
                              <Eye className="h-4 w-4 mr-1" /> View
                            </Button>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          No campaigns found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>{" "}
                </Table>
              ) : (
                <div className="text-center py-12">
                  {" "}
                  <ClipboardCheck className="h-12 w-12 mx-auto text-muted-foreground mb-4" />{" "}
                  <h3 className="text-lg font-medium mb-2">No campaigns yet</h3>{" "}
                  <p className="text-muted-foreground mb-4">
                    Create your first access review campaign to start
                  </p>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="inactive">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <UserX className="h-5 w-5" /> Inactive User Alerts
              </CardTitle>{" "}
              <CardDescription>Users who haven't logged in within 90 days</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {inactiveLoading ? (
                <div className="space-y-4">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : inactiveUsers?.length ? (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>User</TableHead> <TableHead>Role</TableHead>{" "}
                      <TableHead>Last Login</TableHead> <TableHead>Days Inactive</TableHead>{" "}
                      <TableHead>Status</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {inactiveUsers && inactiveUsers.length > 0 ? (
                      inactiveUsers.map((user) => (
                        <TableRow key={user.id} data-testid={`row-inactive-${user.id}`}>
                          {" "}
                          <TableCell>
                            {" "}
                            <div>
                              {" "}
                              <div className="font-medium">
                                {" "}
                                {user.firstName} {user.lastName}
                              </div>{" "}
                              <div className="text-sm text-muted-foreground">{user.email}</div>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge
                              variant="outline"
                              className={roleColors[user.role || "viewer"] || roleColors.viewer}
                            >
                              {" "}
                              {user.role?.replace("_", " ") || "Viewer"}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell className="text-muted-foreground">
                            {" "}
                            {user.lastLoginAt
                              ? format(new Date(user.lastLoginAt), "MMM d, yyyy")
                              : "Never"}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge
                              variant="outline"
                              className={
                                user.daysSinceLogin > 180
                                  ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                                  : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"
                              }
                            >
                              {" "}
                              {user.daysSinceLogin} days
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge variant="secondary"> {user.status || "active"}</Badge>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                          No inactive users found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>{" "}
                </Table>
              ) : (
                <div className="text-center py-12">
                  {" "}
                  <CheckCircle2 className="h-12 w-12 mx-auto text-green-500 mb-4" />{" "}
                  <h3 className="text-lg font-medium mb-2">All users are active</h3>{" "}
                  <p className="text-muted-foreground">
                    No users have been inactive for more than 90 days.
                  </p>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <CampaignDetailsDialog
        campaign={selectedCampaign}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        onUpdate={handleCampaignUpdate}
      />{" "}
    </div>
  );
}
