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
  Crown,
  Wrench,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type {
  AccessReviewCampaign,
  AccessReviewCertification,
  PlatformStaff,
} from "@shared/schema";

interface AccessReviewStats {
  totalCampaigns: number;
  activeCampaigns: number;
  completedCampaigns: number;
  pendingReviews: number;
}

interface CampaignWithCertifications extends AccessReviewCampaign {
  certifications: AccessReviewCertification[];
}

interface InactiveStaff extends PlatformStaff {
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
  owner: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  operator: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  readonly: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
  halogate_admin: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  halogate_support: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
};

const roleIcons: Record<string, React.ReactNode> = {
  owner: <Crown className="h-4 w-4 text-amber-500" />,
  operator: <Wrench className="h-4 w-4 text-blue-500" />,
  readonly: <Eye className="h-4 w-4 text-muted-foreground" />,
  halogate_admin: <ShieldCheck className="h-4 w-4 text-red-500" />,
  halogate_support: <Users className="h-4 w-4 text-purple-500" />,
};

const formatStatus = (status: string): string => {
  return status
    .replace(/-/g, "_")
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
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
    scope: "all_staff",
    startDate: "",
    endDate: "",
    reminderDays: 7,
  });
  const { toast } = useToast();

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await apiRequest("POST", "/api/access-reviews/campaigns", {
        ...data,
        isAdminPortal: true,
      });
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Campaign Created",
        description: "Staff access review campaign created successfully",
      });
      setOpen(false);
      setFormData({
        name: "",
        reviewType: "periodic",
        scope: "all_staff",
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
      <Button data-testid="button-create-staff-campaign" onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4 mr-2" /> New Staff Campaign
      </Button>
      <DialogContent className="max-w-lg">
        {" "}
        <DialogHeader>
          {" "}
          <DialogTitle>Create Staff Access Review Campaign</DialogTitle>{" "}
          <DialogDescription>
            {" "}
            Set up a new campaign to review Halogate staff access permissions.
          </DialogDescription>{" "}
        </DialogHeader>{" "}
        <div className="space-y-4 py-4">
          {" "}
          <div className="space-y-2">
            {" "}
            <Label htmlFor="staff-campaign-name">Campaign Name</Label>{" "}
            <Input
              id="staff-campaign-name"
              data-testid="input-staff-campaign-name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Q1 2026 Staff Access Review"
            />{" "}
          </div>{" "}
          <div className="space-y-2">
            {" "}
            <Label htmlFor="staff-campaign-description">Description</Label>{" "}
            <Textarea
              id="staff-campaign-description"
              data-testid="input-staff-campaign-description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Quarterly review of all Halogate staff access"
            />{" "}
          </div>{" "}
          <div className="grid grid-cols-2 gap-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="staff-review-type">Review Type</Label>{" "}
              <Select
                value={formData.reviewType}
                onValueChange={(value) => setFormData({ ...formData, reviewType: value })}
              >
                {" "}
                <SelectTrigger id="staff-review-type" data-testid="select-staff-review-type">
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
              <Label htmlFor="staff-scope">Scope</Label>{" "}
              <Select
                value={formData.scope}
                onValueChange={(value) => setFormData({ ...formData, scope: value })}
              >
                {" "}
                <SelectTrigger id="staff-scope" data-testid="select-staff-scope">
                  {" "}
                  <SelectValue />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="all_staff">All Staff</SelectItem>{" "}
                  <SelectItem value="owners_only">Owners Only</SelectItem>{" "}
                  <SelectItem value="operators_only">Operators Only</SelectItem>{" "}
                  <SelectItem value="inactive_staff">Inactive Staff</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
          </div>{" "}
          <div className="grid grid-cols-2 gap-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="staff-start-date">Start Date</Label>{" "}
              <Input
                id="staff-start-date"
                type="date"
                data-testid="input-staff-start-date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="staff-end-date">End Date</Label>{" "}
              <Input
                id="staff-end-date"
                type="date"
                data-testid="input-staff-end-date"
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
            data-testid="button-cancel-staff-campaign"
          >
            {" "}
            Cancel
          </Button>{" "}
          <Button
            onClick={() => createMutation.mutate(formData)}
            disabled={createMutation.isPending || !formData.name}
            data-testid="button-submit-staff-campaign"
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
            {campaign.description || "Review and certify Halogate staff access permissions"}
          </DialogDescription>{" "}
        </DialogHeader>{" "}
        <div className="flex flex-wrap gap-4 py-4">
          {" "}
          <Badge variant="outline" className={statusColors[campaign.status || "scheduled"]}>
            {" "}
            {formatStatus(campaign.status || "scheduled")}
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
              <div className="flex items-center gap-2">
                {" "}
                {roleIcons[selectedCertification.currentRole || "readonly"]}
                <Badge
                  variant="outline"
                  className={
                    roleColors[selectedCertification.currentRole || "readonly"] ||
                    roleColors.readonly
                  }
                >
                  {" "}
                  {formatStatus(selectedCertification.currentRole || "readonly")}
                </Badge>{" "}
              </div>{" "}
            </div>{" "}
            {decision === "modified" && (
              <div className="space-y-2">
                {" "}
                <Label>New Role</Label>{" "}
                <Select value={newRole} onValueChange={setNewRole}>
                  {" "}
                  <SelectTrigger data-testid="select-staff-new-role">
                    {" "}
                    <SelectValue placeholder="Select new role" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="readonly">Read Only</SelectItem>{" "}
                    <SelectItem value="operator">Operator</SelectItem>{" "}
                    <SelectItem value="owner">Owner</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>
            )}
            <div className="space-y-2">
              {" "}
              <Label>Justification</Label>{" "}
              <Textarea
                data-testid="input-staff-justification"
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
                placeholder={
                  decision === "revoked"
                    ? "Reason for revoking staff access..."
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
                data-testid="button-cancel-staff-decision"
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
                data-testid="button-confirm-staff-decision"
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
                <TableHead>Staff Member</TableHead> <TableHead>Current Role</TableHead>{" "}
                <TableHead>Status</TableHead> <TableHead>Last Login</TableHead>{" "}
                <TableHead className="text-right">Actions</TableHead>{" "}
              </TableRow>{" "}
            </TableHeader>{" "}
            <TableBody>
              {" "}
              {campaign.certifications?.length ? (
                campaign.certifications.map((cert) => (
                  <TableRow key={cert.id} data-testid={`row-staff-certification-${cert.id}`}>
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
                      <div className="flex items-center gap-2">
                        {" "}
                        {roleIcons[cert.currentRole || "readonly"]}
                        <Badge
                          variant="outline"
                          className={
                            roleColors[cert.currentRole || "readonly"] || roleColors.readonly
                          }
                        >
                          {" "}
                          {formatStatus(cert.currentRole || "readonly")}
                        </Badge>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        variant="outline"
                        className={decisionColors[cert.decision || "pending"]}
                      >
                        {" "}
                        {formatStatus(cert.decision || "pending")}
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
                              data-testid={`button-certify-staff-${cert.id}`}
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
                              data-testid={`button-revoke-staff-${cert.id}`}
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
                              data-testid={`button-modify-staff-${cert.id}`}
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
                              data-testid={`button-escalate-staff-${cert.id}`}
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
                                  data-testid={`button-execute-staff-${cert.id}`}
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

export default function HalogateAdminAccessReviews() {
  const [selectedCampaign, setSelectedCampaign] = useState<CampaignWithCertifications | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("campaigns");
  const { toast } = useToast();

  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
  } = useQuery<AccessReviewStats>({
    queryKey: ["/api/access-reviews/stats", { adminPortal: true }],
    queryFn: async () => {
      const res = await fetch("/api/access-reviews/stats?adminPortal=true", {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch stats");
      return res.json();
    },
  });

  const {
    data: campaigns,
    isLoading: campaignsLoading,
    isError: campaignsError,
    refetch: refetchCampaigns,
  } = useQuery<AccessReviewCampaign[]>({
    queryKey: ["/api/access-reviews/campaigns", { adminPortal: true }],
    queryFn: async () => {
      const res = await fetch("/api/access-reviews/campaigns?adminPortal=true", {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch campaigns");
      return res.json();
    },
  });

  const {
    data: inactiveStaff,
    isLoading: inactiveLoading,
    isError: inactiveError,
  } = useQuery<InactiveStaff[]>({
    queryKey: ["/api/access-reviews/inactive-users", { adminPortal: true }],
    queryFn: async () => {
      const res = await fetch("/api/access-reviews/inactive-users?adminPortal=true", {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch inactive staff");
      return res.json();
    },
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
    queryClient.invalidateQueries({
      queryKey: ["/api/access-reviews/stats", { adminPortal: true }],
    });
    if (selectedCampaign) {
      openCampaignDetails(selectedCampaign.id);
    }
  };

  return (
    <div className="space-y-6" data-testid="halogate-admin-access-reviews-page">
      {" "}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {" "}
        <div className="flex items-center gap-3">
          {" "}
          <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30">
            {" "}
            <ClipboardCheck className="h-6 w-6 text-amber-600" />{" "}
          </div>{" "}
          <div>
            {" "}
            <h1 className="text-2xl font-bold" data-testid="text-staff-access-reviews-title">
              Staff Access Reviews
            </h1>{" "}
            <p className="text-muted-foreground">Review and certify Halogate staff access</p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex items-center gap-2">
          {" "}
          <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/30">
            {" "}
            <ShieldCheck className="h-3 w-3 mr-1" /> Admin Portal
          </Badge>{" "}
          <CreateCampaignDialog
            onSuccess={() => {
              refetchCampaigns();
              queryClient.invalidateQueries({
                queryKey: ["/api/access-reviews/stats", { adminPortal: true }],
              });
            }}
          />{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {" "}
        <StatsCard
          title="Total Campaigns"
          value={stats?.totalCampaigns || 0}
          icon={ClipboardCheck}
          isLoading={statsLoading}
          testId="card-staff-total-campaigns"
        />{" "}
        <StatsCard
          title="Active Campaigns"
          value={stats?.activeCampaigns || 0}
          icon={Clock}
          description="Currently in progress"
          isLoading={statsLoading}
          testId="card-staff-active-campaigns"
        />{" "}
        <StatsCard
          title="Completed"
          value={stats?.completedCampaigns || 0}
          icon={CheckCircle2}
          description="Fully reviewed"
          isLoading={statsLoading}
          testId="card-staff-completed-campaigns"
        />{" "}
        <StatsCard
          title="Pending Reviews"
          value={stats?.pendingReviews || 0}
          icon={AlertTriangle}
          description="Awaiting decisions"
          isLoading={statsLoading}
          testId="card-staff-pending-reviews"
        />{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        {" "}
        <TabsList data-testid="tabs-staff-access-reviews">
          {" "}
          <TabsTrigger value="campaigns" data-testid="tab-staff-campaigns">
            {" "}
            Campaigns
          </TabsTrigger>{" "}
          <TabsTrigger value="inactive" data-testid="tab-inactive-staff">
            {" "}
            Inactive Staff
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="campaigns" className="space-y-4">
          {" "}
          <Card data-testid="card-staff-campaigns-list">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Staff Review Campaigns</CardTitle>{" "}
              <CardDescription>Manage access review campaigns</CardDescription>{" "}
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
              ) : campaignsError ? (
                <div className="text-center py-8 text-muted-foreground">
                  {" "}
                  <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-amber-500" />{" "}
                  <p className="text-sm font-medium">Failed to load campaigns</p>{" "}
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => refetchCampaigns()}
                  >
                    <RefreshCw className="h-3 w-3 mr-1" /> Retry
                  </Button>{" "}
                </div>
              ) : campaigns && campaigns.length > 0 ? (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Campaign Name</TableHead> <TableHead>Status</TableHead>{" "}
                      <TableHead>Duration</TableHead> <TableHead>Progress</TableHead>{" "}
                      <TableHead className="text-right">Actions</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {campaigns.map((campaign) => {
                      const total =
                        (campaign.certifiedCount || 0) +
                        (campaign.revokedCount || 0) +
                        (campaign.pendingCount || 0);
                      const completed =
                        (campaign.certifiedCount || 0) + (campaign.revokedCount || 0);
                      const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

                      return (
                        <TableRow
                          key={campaign.id}
                          data-testid={`row-staff-campaign-${campaign.id}`}
                        >
                          {" "}
                          <TableCell>
                            {" "}
                            <div>
                              {" "}
                              <div className="font-medium">{campaign.name}</div>{" "}
                              {campaign.description && (
                                <div className="text-sm text-muted-foreground truncate max-w-xs">
                                  {" "}
                                  {campaign.description}
                                </div>
                              )}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <Badge
                              variant="outline"
                              className={statusColors[campaign.status || "scheduled"]}
                            >
                              {" "}
                              {formatStatus(campaign.status || "scheduled")}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell className="text-muted-foreground">
                            {" "}
                            {campaign.startDate && campaign.endDate ? (
                              <>
                                {" "}
                                {format(new Date(campaign.startDate), "MMM d")} -{" "}
                                {format(new Date(campaign.endDate), "MMM d, yyyy")}
                              </>
                            ) : (
                              "Not set"
                            )}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                                {" "}
                                <div
                                  className="h-full bg-primary transition-all"
                                  style={{ width: `${progress}%` }}
                                />{" "}
                              </div>{" "}
                              <span className="text-sm text-muted-foreground">
                                {progress}%
                              </span>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                          <TableCell className="text-right">
                            {" "}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openCampaignDetails(campaign.id)}
                              data-testid={`button-view-staff-campaign-${campaign.id}`}
                            >
                              {" "}
                              <Eye className="h-4 w-4 mr-1" /> View Details
                            </Button>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      );
                    })}
                  </TableBody>{" "}
                </Table>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  {" "}
                  <ClipboardCheck className="h-12 w-12 mx-auto mb-4 opacity-20" />{" "}
                  <h3 className="text-lg font-medium text-foreground">No Staff Campaigns</h3>{" "}
                  <p className="max-w-xs mx-auto mt-2">
                    {" "}
                    Create your first staff access review campaign to get started.
                  </p>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="inactive" className="space-y-4">
          {" "}
          <Card data-testid="card-inactive-staff-list">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <UserX className="h-5 w-5 text-amber-600" /> Inactive Staff Members
              </CardTitle>{" "}
              <CardDescription>Halogate staff who haven't logged in recently</CardDescription>{" "}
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
              ) : inactiveError ? (
                <div className="text-center py-8 text-muted-foreground">
                  {" "}
                  <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-amber-500" />{" "}
                  <p className="text-sm font-medium">Failed to load inactive staff data</p>{" "}
                </div>
              ) : inactiveStaff && inactiveStaff.length > 0 ? (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Staff Member</TableHead> <TableHead>Role</TableHead>{" "}
                      <TableHead>Status</TableHead> <TableHead>Days Inactive</TableHead>{" "}
                      <TableHead>Last Login</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {inactiveStaff.map((staff) => (
                      <TableRow key={staff.id} data-testid={`row-inactive-staff-${staff.id}`}>
                        {" "}
                        <TableCell>
                          {" "}
                          <div>
                            {" "}
                            <div className="font-medium">
                              {staff.firstName} {staff.lastName}
                            </div>{" "}
                            <div className="text-sm text-muted-foreground">{staff.email}</div>{" "}
                          </div>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            {roleIcons[staff.role || "readonly"]}
                            <Badge
                              variant="outline"
                              className={
                                roleColors[staff.role || "readonly"] || roleColors.readonly
                              }
                            >
                              {" "}
                              {formatStatus(staff.role || "readonly")}
                            </Badge>{" "}
                          </div>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge variant={staff.isActive ? "default" : "secondary"}>
                            {" "}
                            {staff.isActive ? "Active" : "Inactive"}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge
                            variant="outline"
                            className={
                              staff.daysSinceLogin > 90
                                ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                                : staff.daysSinceLogin > 30
                                  ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"
                                  : "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
                            }
                          >
                            {" "}
                            {staff.daysSinceLogin} days
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell className="text-muted-foreground">
                          {" "}
                          {staff.lastLoginAt
                            ? formatDistanceToNow(new Date(staff.lastLoginAt), { addSuffix: true })
                            : "Never"}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  {" "}
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-20" />{" "}
                  <h3 className="text-lg font-medium text-foreground">No Inactive Staff</h3>{" "}
                  <p className="max-w-xs mx-auto mt-2">
                    {" "}
                    All Halogate staff members have been active recently.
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
