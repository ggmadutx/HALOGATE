import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import {
  CertificationPageHeader,
  CertificationEmptyState,
} from "@/components/audit/CertificationPageHeader";
import { getCertificationConfig } from "@/lib/certificationConfig";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Plus,
  Calendar,
  Users,
  ClipboardCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Pencil,
  Trash2,
  Link2,
  FileText,
  ListChecks,
  Shield,
} from "lucide-react";

interface ManagementReview {
  id: string;
  title: string;
  reviewDate: string;
  chair: string;
  status: string;
  attendees: any;
  agendaItems: string;
  decisions: any;
  actionItems: any;
  nextReviewDate: string;
  createdAt: string;
}

function parseDecisions(decisions: any): { decision: string; status?: string }[] {
  if (!decisions) return [];
  if (Array.isArray(decisions)) return decisions;
  if (typeof decisions === "string") {
    const trimmed = decisions.trim();
    if (trimmed.startsWith("[")) {
      try {
        return JSON.parse(trimmed);
      } catch {}
    }
    return trimmed
      .split("\n")
      .filter((d) => d.trim())
      .map((d) => ({ decision: d.trim() }));
  }
  return [];
}

function parseActionItems(
  actionItems: any,
): { action: string; owner?: string; dueDate?: string; status?: string }[] {
  if (!actionItems) return [];
  if (Array.isArray(actionItems)) return actionItems;
  if (typeof actionItems === "string") {
    const trimmed = actionItems.trim();
    if (trimmed.startsWith("[")) {
      try {
        return JSON.parse(trimmed);
      } catch {}
    }
    return trimmed
      .split("\n")
      .filter((a) => a.trim())
      .map((a) => ({ action: a.trim() }));
  }
  return [];
}

function parseAttendees(attendees: any): string[] {
  if (!attendees) return [];
  if (Array.isArray(attendees)) return attendees;
  if (typeof attendees === "string") {
    const trimmed = attendees.trim();
    if (trimmed.startsWith("[")) {
      try {
        return JSON.parse(trimmed);
      } catch {}
    }
    return trimmed
      .split(",")
      .filter((a) => a.trim())
      .map((a) => a.trim());
  }
  return [];
}

function getImpactFromStatus(status?: string): "High" | "Medium" | "Low" {
  if (!status) return "Low";
  const lower = status.toLowerCase();
  if (lower === "approved" || lower === "implemented") return "High";
  if (lower === "deferred" || lower === "pending" || lower === "in progress") return "Medium";
  return "Low";
}

interface BlockchainAttestation {
  id: number;
  sourceType: string;
  sourceId: number;
  sourceTitle: string;
  network: string;
  status: string;
  txHash?: string;
}

interface ActionItemEntry {
  action: string;
  sourceReview: string;
  assignedTo: string;
  reviewId: number;
  localStatus: string;
  dueDate?: string;
}

interface DecisionEntry {
  reviewTitle: string;
  reviewDate: string;
  decisionText: string;
  impactLevel: "High" | "Medium" | "Low";
}

const STATUS_COLORS: Record<string, string> = {
  Scheduled: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  "In Progress": "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  Completed: "bg-green-500/10 text-green-700 dark:text-green-400",
};

const IMPACT_COLORS: Record<string, string> = {
  High: "bg-red-500/10 text-red-700 dark:text-red-400",
  Medium: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  Low: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
};

const ACTION_STATUS_COLORS: Record<string, string> = {
  Open: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  "In Progress": "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  Completed: "bg-green-500/10 text-green-700 dark:text-green-400",
  Overdue: "bg-red-500/10 text-red-700 dark:text-red-400",
};

const initialFormData = {
  title: "",
  reviewDate: "",
  chair: "",
  attendees: "",
  agendaItems: "",
  decisions: "",
  actionItems: "",
  nextReviewDate: "",
  status: "Scheduled",
};

function getImpactLevel(text: string): "High" | "Medium" | "Low" {
  const lower = text.toLowerCase();
  if (lower.includes("approve") || lower.includes("approved") || lower.includes("approval"))
    return "High";
  if (lower.includes("defer") || lower.includes("deferred") || lower.includes("postpone"))
    return "Medium";
  return "Low";
}

function getReviewCycleStatus(
  nextReviewDate: string | null | undefined,
): { label: string; variant: string } | null {
  if (!nextReviewDate) return null;
  const next = new Date(nextReviewDate);
  const now = new Date();
  const diffMs = next.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays < 0)
    return {
      label: `Overdue by ${Math.abs(diffDays)}d`,
      variant: "bg-red-500/10 text-red-700 dark:text-red-400",
    };
  if (diffDays <= 30)
    return {
      label: `Upcoming in ${diffDays}d`,
      variant: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
    };
  return {
    label: `In ${diffDays}d`,
    variant: "bg-green-500/10 text-green-700 dark:text-green-400",
  };
}

function getDaysSinceLastCompleted(reviews: ManagementReview[] | undefined): number | null {
  if (!reviews) return null;
  const completed = reviews
    .filter((r) => r.status === "Completed" && r.reviewDate)
    .sort((a, b) => new Date(b.reviewDate).getTime() - new Date(a.reviewDate).getTime());
  if (completed.length === 0) return null;
  const last = new Date(completed[0].reviewDate);
  const now = new Date();
  return Math.floor((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
}

export function ManagementReviewTab() {
  return <ManagementReviewContent showHeader={false} />;
}

export default function ManagementReview() {
  return <ManagementReviewContent />;
}

function ManagementReviewContent({ showHeader = true }: { showHeader?: boolean }) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ManagementReview | null>(null);
  const [formData, setFormData] = useState(initialFormData);
  const [actionStatuses, setActionStatuses] = useState<Record<string, string>>({});
  const { toast } = useToast();

  const {
    data: reviews,
    isLoading,
    isError,
  } = useQuery<ManagementReview[]>({ queryKey: ["/api/management-reviews"] });

  const { data: attestations } = useQuery<BlockchainAttestation[]>({
    queryKey: ["/api/blockchain-attestations"],
  });

  const reviewAttestations = useMemo(() => {
    if (!attestations) return new Map<number, BlockchainAttestation>();
    const map = new Map<number, BlockchainAttestation>();
    attestations
      .filter((a) => a.sourceType === "management_review")
      .forEach((a) => map.set(a.sourceId, a));
    return map;
  }, [attestations]);

  const seedMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/management-reviews/seed"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/management-reviews"] }),
  });

  useEffect(() => {
    if (reviews && reviews.length === 0 && !seedMutation.isPending) {
      seedMutation.mutate();
    }
  }, [reviews]);

  const createMutation = useMutation({
    mutationFn: (data: typeof formData) => apiRequest("POST", "/api/management-reviews", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/management-reviews"] });
      setIsAddDialogOpen(false);
      setFormData(initialFormData);
      toast({ title: "Management review created successfully" });
    },
    onError: () => toast({ title: "Failed to create management review", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: (data: typeof formData & { id: number }) =>
      apiRequest("PATCH", `/api/management-reviews/${data.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/management-reviews"] });
      setIsAddDialogOpen(false);
      setEditingItem(null);
      toast({ title: "Management review updated successfully" });
    },
    onError: () => toast({ title: "Failed to update management review", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/management-reviews/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/management-reviews"] });
      toast({ title: "Management review deleted successfully" });
    },
    onError: () => toast({ title: "Failed to delete management review", variant: "destructive" }),
  });

  const attestMutation = useMutation({
    mutationFn: async (review: ManagementReview) => {
      const createRes = await apiRequest("POST", "/api/blockchain-attestations", {
        sourceType: "management_review",
        sourceId: review.id,
        sourceTitle: review.title,
        network: "ethereum_sepolia",
      });
      const created = await createRes.json();
      await apiRequest("POST", `/api/blockchain-attestations/${created.id}/anchor`);
      return created;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blockchain-attestations"] });
      toast({ title: "Meeting minutes anchored on Ethereum" });
    },
    onError: () => toast({ title: "Failed to attest meeting minutes", variant: "destructive" }),
  });

  const handleEdit = (item: ManagementReview) => {
    setEditingItem(item);
    const attendeesStr = Array.isArray(item.attendees)
      ? item.attendees.join(", ")
      : item.attendees || "";
    const decisionsStr = Array.isArray(item.decisions)
      ? item.decisions.map((d: any) => d.decision || String(d)).join("\n")
      : item.decisions || "";
    const actionItemsStr = Array.isArray(item.actionItems)
      ? item.actionItems.map((a: any) => a.action || String(a)).join("\n")
      : item.actionItems || "";
    setFormData({
      title: item.title,
      reviewDate: item.reviewDate,
      chair: item.chair,
      attendees: attendeesStr,
      agendaItems: item.agendaItems,
      decisions: decisionsStr,
      actionItems: actionItemsStr,
      nextReviewDate: item.nextReviewDate || "",
      status: item.status,
    });
    setIsAddDialogOpen(true);
  };

  const handleSubmit = () => {
    if (editingItem) {
      updateMutation.mutate({ ...formData, id: editingItem.id });
    } else {
      createMutation.mutate(formData);
    }
  };

  const getAttendeesCount = (attendees: any) => parseAttendees(attendees).length;
  const getDecisionsCount = (decisions: any) => parseDecisions(decisions).length;

  const completedReviews = useMemo(
    () => reviews?.filter((r) => r.status === "Completed") || [],
    [reviews],
  );

  const decisionsLog: DecisionEntry[] = useMemo(() => {
    return completedReviews.flatMap((review) => {
      const parsed = parseDecisions(review.decisions);
      return parsed.map((d) => ({
        reviewTitle: review.title,
        reviewDate: review.reviewDate,
        decisionText: d.decision,
        impactLevel: d.status ? getImpactFromStatus(d.status) : getImpactLevel(d.decision),
      }));
    });
  }, [completedReviews]);

  const actionItemsList: ActionItemEntry[] = useMemo(() => {
    return completedReviews.flatMap((review) => {
      const parsed = parseActionItems(review.actionItems);
      return parsed.map((a) => ({
        action: a.action,
        sourceReview: review.title,
        assignedTo: a.owner || review.chair,
        reviewId: review.id,
        localStatus: a.status ? a.status.charAt(0).toUpperCase() + a.status.slice(1) : "Open",
        dueDate: a.dueDate,
      }));
    });
  }, [completedReviews]);

  const certConfig = getCertificationConfig("management-review");

  const totalReviews = reviews?.length || 0;
  const scheduledCount = reviews?.filter((r) => r.status === "Scheduled").length || 0;
  const completedCount = reviews?.filter((r) => r.status === "Completed").length || 0;
  const inProgressCount = reviews?.filter((r) => r.status === "In Progress").length || 0;
  const daysSinceLastReview = getDaysSinceLastCompleted(reviews);

  if (isLoading) {
    return (
      <div
        className={showHeader ? "container mx-auto p-6 space-y-6" : "space-y-6"}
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

  if (isError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  return (
    <div className={showHeader ? "container mx-auto p-6 space-y-6" : "space-y-6"}>
      {" "}
      {showHeader && <PageBreadcrumb className="mb-4" />}
      {showHeader && certConfig && (
        <CertificationPageHeader
          isoClause={certConfig.isoClause}
          clauseTitle={certConfig.clauseTitle}
          description={certConfig.description}
          standard={certConfig.standard}
          auditorExpects={certConfig.auditorExpects.map((e, i) => ({
            ...e,
            met:
              i === 0
                ? (reviews?.length ?? 0) > 0
                : i === 1
                  ? (reviews?.length ?? 0) > 0
                  : i === 2
                    ? (reviews?.some((r) => parseDecisions(r.decisions).length > 0) ?? false)
                    : i === 3
                      ? (reviews?.some((r) => parseAttendees(r.attendees).length > 0) ?? false)
                      : i === 4
                        ? (reviews?.some((r) => parseActionItems(r.actionItems).length > 0) ??
                          false)
                        : false,
          }))}
          gettingStartedSteps={certConfig.gettingStartedSteps}
          recordCount={reviews?.length ?? 0}
        />
      )}
      {showHeader && (
        <div className="flex flex-col gap-2">
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="page-title">
            Management Reviews
          </h1>{" "}
          <p className="text-muted-foreground">
            Schedule and track management review meetings
          </p>{" "}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="card-total-reviews">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>{" "}
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total-reviews">
              {totalReviews}
            </div>
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-scheduled">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Scheduled</CardTitle>{" "}
            <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            <div
              className="text-2xl font-bold text-blue-600 dark:text-blue-400"
              data-testid="stat-scheduled-reviews"
            >
              {scheduledCount}
            </div>
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-in-progress">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>{" "}
            <Clock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            <div
              className="text-2xl font-bold text-yellow-600 dark:text-yellow-400"
              data-testid="stat-inprogress-reviews"
            >
              {inProgressCount}
            </div>
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-completed">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Completed</CardTitle>{" "}
            <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className="text-2xl font-bold text-green-600 dark:text-green-400"
              data-testid="stat-completed-reviews"
            >
              {completedCount}
            </div>{" "}
            {daysSinceLastReview !== null && (
              <p
                className="text-xs text-muted-foreground mt-1"
                data-testid="text-days-since-last-review"
              >
                {" "}
                {daysSinceLastReview} days since last review
              </p>
            )}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      {decisionsLog.length > 0 && (
        <Card data-testid="card-decisions-log">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <FileText className="h-5 w-5 text-muted-foreground" />{" "}
              <CardTitle>Key Decisions Log</CardTitle>{" "}
            </div>{" "}
            <Badge variant="outline" data-testid="badge-decisions-count">
              {decisionsLog.length} decisions
            </Badge>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Review</TableHead> <TableHead>Date</TableHead>{" "}
                  <TableHead>Decision</TableHead> <TableHead>Impact</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {decisionsLog.map((entry, idx) => (
                  <TableRow key={`decision-${idx}`} data-testid={`row-decision-${idx}`}>
                    {" "}
                    <TableCell
                      className="font-medium whitespace-nowrap"
                      data-testid={`text-decision-review-${idx}`}
                    >
                      {entry.reviewTitle}
                    </TableCell>{" "}
                    <TableCell className="whitespace-nowrap">
                      {entry.reviewDate ? new Date(entry.reviewDate).toLocaleDateString() : "N/A"}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-decision-text-${idx}`}>
                      {entry.decisionText}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        variant="outline"
                        className={IMPACT_COLORS[entry.impactLevel]}
                        data-testid={`badge-impact-${idx}`}
                      >
                        {" "}
                        {entry.impactLevel}
                      </Badge>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))}
              </TableBody>{" "}
            </Table>{" "}
          </CardContent>{" "}
        </Card>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {" "}
        <h2 className="text-lg font-medium">Review History</h2>{" "}
        <Button
          onClick={() => {
            setEditingItem(null);
            setFormData(initialFormData);
            setIsAddDialogOpen(true);
          }}
          data-testid="button-add-review"
        >
          {" "}
          <Plus className="h-4 w-4 mr-2" />
          Add Review
        </Button>{" "}
      </div>{" "}
      <Card>
        {" "}
        <Table>
          {" "}
          <TableHeader>
            {" "}
            <TableRow>
              {" "}
              <TableHead>Title</TableHead> <TableHead>Review Date</TableHead>{" "}
              <TableHead>Chair</TableHead> <TableHead>Status</TableHead>{" "}
              <TableHead>Next Review</TableHead> <TableHead>Attendees</TableHead>{" "}
              <TableHead>Decisions</TableHead> <TableHead>Actions</TableHead>{" "}
            </TableRow>{" "}
          </TableHeader>{" "}
          <TableBody>
            {" "}
            {reviews?.map((review) => {
              const cycleStatus = getReviewCycleStatus(review.nextReviewDate);
              const isAttested = reviewAttestations.has(review.id);
              return (
                <TableRow key={review.id} data-testid={`row-review-${review.id}`}>
                  {" "}
                  <TableCell className="font-medium">
                    {" "}
                    <div className="flex items-center gap-1.5">
                      {" "}
                      {isAttested && (
                        <Link2
                          className="h-4 w-4 text-green-600 dark:text-green-400 flex-shrink-0"
                          data-testid={`icon-attested-${review.id}`}
                        />
                      )}
                      <span data-testid={`text-review-title-${review.id}`}>
                        {review.title}
                      </span>{" "}
                    </div>{" "}
                  </TableCell>{" "}
                  <TableCell>
                    {review.reviewDate ? new Date(review.reviewDate).toLocaleDateString() : "N/A"}
                  </TableCell>{" "}
                  <TableCell>{review.chair}</TableCell>{" "}
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={STATUS_COLORS[review.status] || ""}
                      data-testid={`badge-status-review-${review.id}`}
                    >
                      {review.status}
                    </Badge>
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    {cycleStatus ? (
                      <Badge
                        variant="outline"
                        className={cycleStatus.variant}
                        data-testid={`badge-cycle-${review.id}`}
                      >
                        {" "}
                        {cycleStatus.label}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground text-sm">--</span>
                    )}
                  </TableCell>{" "}
                  <TableCell>
                    {" "}
                    <div className="flex items-center gap-1">
                      {" "}
                      <Users className="h-3 w-3 text-muted-foreground" />{" "}
                      {getAttendeesCount(review.attendees)}
                    </div>{" "}
                  </TableCell>{" "}
                  <TableCell>{getDecisionsCount(review.decisions)}</TableCell>{" "}
                  <TableCell>
                    {" "}
                    <div className="flex items-center gap-1">
                      {" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Edit"
                        onClick={() => handleEdit(review)}
                        data-testid={`button-edit-review-${review.id}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>{" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Delete"
                        onClick={() => deleteMutation.mutate(review.id)}
                        data-testid={`button-delete-review-${review.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>{" "}
                      {review.status === "Completed" && !isAttested && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => attestMutation.mutate(review)}
                          disabled={attestMutation.isPending}
                          data-testid={`button-attest-review-${review.id}`}
                        >
                          {" "}
                          <Shield className="h-3 w-3 mr-1" />
                          Attest
                        </Button>
                      )}
                    </div>{" "}
                  </TableCell>{" "}
                </TableRow>
              );
            })}
            {(!reviews || reviews.length === 0) && (
              <TableRow>
                <TableCell colSpan={8} className="p-0">
                  {" "}
                  <CertificationEmptyState
                    title={certConfig?.emptyStateTitle ?? "No management reviews found"}
                    description={
                      certConfig?.emptyStateDescription ?? "Create your first management review."
                    }
                    actionLabel="Add Review"
                    onAction={() => {
                      setEditingItem(null);
                      setFormData(initialFormData);
                      setIsAddDialogOpen(true);
                    }}
                    steps={certConfig?.gettingStartedSteps}
                  />{" "}
                </TableCell>
              </TableRow>
            )}
          </TableBody>{" "}
        </Table>{" "}
      </Card>{" "}
      {actionItemsList.length > 0 && (
        <Card data-testid="card-action-items-tracker">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <ListChecks className="h-5 w-5 text-muted-foreground" />{" "}
              <CardTitle>Action Items Tracker</CardTitle>{" "}
            </div>{" "}
            <Badge variant="outline" data-testid="badge-action-items-count">
              {actionItemsList.length} items
            </Badge>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Action</TableHead> <TableHead>Source Review</TableHead>{" "}
                  <TableHead>Assigned To</TableHead> <TableHead>Status</TableHead>{" "}
                  <TableHead>Due Date</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {actionItemsList.map((item, idx) => {
                  const key = `${item.reviewId}-${idx}`;
                  const currentStatus = actionStatuses[key] || item.localStatus;
                  return (
                    <TableRow key={key} data-testid={`row-action-item-${idx}`}>
                      {" "}
                      <TableCell data-testid={`text-action-${idx}`}>{item.action}</TableCell>{" "}
                      <TableCell
                        className="whitespace-nowrap"
                        data-testid={`text-action-source-${idx}`}
                      >
                        {item.sourceReview}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-action-assigned-${idx}`}>
                        {item.assignedTo}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Select
                          value={currentStatus}
                          onValueChange={(v) =>
                            setActionStatuses((prev) => ({ ...prev, [key]: v }))
                          }
                        >
                          {" "}
                          <SelectTrigger
                            className="w-[130px]"
                            data-testid={`select-action-status-${idx}`}
                          >
                            {" "}
                            <SelectValue />{" "}
                          </SelectTrigger>{" "}
                          <SelectContent>
                            {" "}
                            <SelectItem value="Open">Open</SelectItem>{" "}
                            <SelectItem value="In Progress">In Progress</SelectItem>{" "}
                            <SelectItem value="Completed">Completed</SelectItem>{" "}
                            <SelectItem value="Overdue">Overdue</SelectItem>{" "}
                          </SelectContent>{" "}
                        </Select>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        {item.dueDate ? (
                          new Date(item.dueDate).toLocaleDateString()
                        ) : (
                          <span className="text-muted-foreground text-sm">--</span>
                        )}
                      </TableCell>{" "}
                    </TableRow>
                  );
                })}
              </TableBody>{" "}
            </Table>{" "}
          </CardContent>{" "}
        </Card>
      )}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        {" "}
        <DialogContent
          className="max-w-2xl max-h-[90vh] overflow-y-auto"
          data-testid="dialog-review-form"
        >
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>
              {editingItem ? "Edit Management Review" : "Schedule Management Review"}
            </DialogTitle>{" "}
            <DialogDescription>
              Fill in the details for this management review meeting.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>Title</Label>{" "}
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Q1 2026 ISMS Management Review"
                data-testid="input-title"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Chair</Label>{" "}
              <Input
                value={formData.chair}
                onChange={(e) => setFormData({ ...formData, chair: e.target.value })}
                placeholder="CISO Name"
                data-testid="input-chair"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Review Date</Label>{" "}
              <Input
                type="date"
                value={formData.reviewDate}
                onChange={(e) => setFormData({ ...formData, reviewDate: e.target.value })}
                data-testid="input-review-date"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Next Review Date</Label>{" "}
              <Input
                type="date"
                value={formData.nextReviewDate}
                onChange={(e) => setFormData({ ...formData, nextReviewDate: e.target.value })}
                data-testid="input-next-review-date"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Status</Label>{" "}
              <Select
                value={formData.status}
                onValueChange={(v) => setFormData({ ...formData, status: v })}
              >
                {" "}
                <SelectTrigger data-testid="select-status">
                  <SelectValue />
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="Scheduled">Scheduled</SelectItem>{" "}
                  <SelectItem value="In Progress">In Progress</SelectItem>{" "}
                  <SelectItem value="Completed">Completed</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
          </div>{" "}
          <div className="space-y-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label>Attendees (comma-separated)</Label>{" "}
              <Textarea
                value={formData.attendees}
                onChange={(e) => setFormData({ ...formData, attendees: e.target.value })}
                placeholder="John Doe, Jane Smith, Bob Wilson"
                data-testid="input-attendees"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Agenda Items</Label>{" "}
              <Textarea
                value={formData.agendaItems}
                onChange={(e) => setFormData({ ...formData, agendaItems: e.target.value })}
                placeholder="One item per line"
                rows={3}
                data-testid="input-agenda"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Decisions</Label>{" "}
              <Textarea
                value={formData.decisions}
                onChange={(e) => setFormData({ ...formData, decisions: e.target.value })}
                placeholder="One decision per line"
                rows={3}
                data-testid="input-decisions"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label>Action Items</Label>{" "}
              <Textarea
                value={formData.actionItems}
                onChange={(e) => setFormData({ ...formData, actionItems: e.target.value })}
                placeholder="One action item per line"
                rows={3}
                data-testid="input-action-items"
              />{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setIsAddDialogOpen(false)}
              data-testid="button-cancel"
            >
              Cancel
            </Button>{" "}
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-submit"
            >
              {" "}
              {createMutation.isPending || updateMutation.isPending ? "Saving..." : "Save"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
