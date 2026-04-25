import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertTriangle,
  Calendar,
  CheckCircle,
  Clock,
  FileText,
  RefreshCw,
  CalendarDays,
  ChevronRight,
} from "lucide-react";
import { format, formatDistanceToNow, differenceInDays } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Policy } from "@shared/schema";
import { Link } from "wouter";

interface PolicyReviewStatus {
  overdue: Policy[];
  dueSoon: Policy[];
  upcoming: Policy[];
  noReviewDate: Policy[];
  summary: {
    overdueCount: number;
    dueSoonCount: number;
    upcomingCount: number;
    noReviewDateCount: number;
    totalPolicies: number;
  };
}

interface PolicyReviewRemindersProps {
  compact?: boolean;
  onPolicySelect?: (policy: Policy) => void;
}

export function PolicyReviewReminders({
  compact = false,
  onPolicySelect,
}: PolicyReviewRemindersProps) {
  const { toast } = useToast();

  const { data: reviewStatus, isLoading } = useQuery<PolicyReviewStatus>({
    queryKey: ["/api/policies/review-status"],
  });

  const markReviewedMutation = useMutation({
    mutationFn: async (policyId: string) => {
      return apiRequest("POST", `/api/policies/${policyId}/mark-reviewed`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/policies/review-status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/policies"] });
      toast({
        title: "Policy Reviewed",
        description:
          "The policy has been marked as reviewed and the next review date has been set.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to mark policy as reviewed.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-24 w-full" />
        </CardContent>
      </Card>
    );
  }

  const {
    summary,
    overdue = [],
    dueSoon = [],
  } = reviewStatus || {
    summary: {
      overdueCount: 0,
      dueSoonCount: 0,
      upcomingCount: 0,
      noReviewDateCount: 0,
      totalPolicies: 0,
    },
    overdue: [],
    dueSoon: [],
  };
  const hasReminders = summary.overdueCount > 0 || summary.dueSoonCount > 0;

  if (compact) {
    if (!hasReminders) {
      return null;
    }

    return (
      <Card className="border-amber-500/30 bg-amber-50/50 dark:bg-amber-950/20">
        <CardContent className="py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              {summary.overdueCount > 0 ? (
                <AlertTriangle className="h-5 w-5 text-destructive" />
              ) : (
                <Clock className="h-5 w-5 text-amber-500" />
              )}
              <div>
                <p className="font-medium text-sm">
                  {summary.overdueCount > 0 && (
                    <span className="text-destructive">{summary.overdueCount} overdue</span>
                  )}
                  {summary.overdueCount > 0 && summary.dueSoonCount > 0 && " and "}
                  {summary.dueSoonCount > 0 && (
                    <span className="text-amber-600 dark:text-amber-400">
                      {summary.dueSoonCount} due soon
                    </span>
                  )}
                </p>
                <p className="text-xs text-muted-foreground">Policy reviews require attention</p>
              </div>
            </div>
            <Button asChild variant="outline" size="sm" data-testid="button-view-reviews">
              <Link href="/policies?tab=reviews">
                View Reviews
                <ChevronRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const renderPolicyItem = (policy: Policy, status: "overdue" | "due_soon" | "upcoming") => {
    const reviewDate = policy.nextReviewDate ? new Date(policy.nextReviewDate) : null;
    const daysUntil = reviewDate ? differenceInDays(reviewDate, new Date()) : null;

    return (
      <div
        key={policy.id}
        className="flex items-center justify-between gap-4 py-3 border-b last:border-0"
        data-testid={`policy-review-item-${policy.id}`}
      >
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <FileText className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
          <div className="min-w-0">
            <button
              type="button"
              className="font-medium text-sm truncate hover:text-primary cursor-pointer text-left"
              onClick={() => onPolicySelect?.(policy)}
              data-testid={`button-select-policy-${policy.id}`}
            >
              {policy.title}
            </button>
            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5 flex-wrap">
              {reviewDate && (
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {format(reviewDate, "MMM d, yyyy")}
                </span>
              )}
              {daysUntil !== null && (
                <Badge
                  variant={
                    status === "overdue"
                      ? "destructive"
                      : status === "due_soon"
                        ? "secondary"
                        : "outline"
                  }
                  className="text-xs"
                >
                  {status === "overdue"
                    ? `${Math.abs(daysUntil)} days overdue`
                    : `${daysUntil} days`}
                </Badge>
              )}
              {policy.version && <span className="text-muted-foreground">v{policy.version}</span>}
            </div>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => markReviewedMutation.mutate(policy.id)}
          disabled={markReviewedMutation.isPending}
          data-testid={`button-mark-reviewed-${policy.id}`}
        >
          <CheckCircle className="h-4 w-4 mr-1" />
          Mark Reviewed
        </Button>
      </div>
    );
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5" />
              Policy Review Schedule
            </CardTitle>
            <CardDescription className="mt-1">
              Track and manage policy review deadlines
            </CardDescription>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {summary.overdueCount > 0 && (
              <Badge variant="destructive" data-testid="badge-overdue-count">
                {summary.overdueCount} Overdue
              </Badge>
            )}
            {summary.dueSoonCount > 0 && (
              <Badge
                variant="secondary"
                className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"
                data-testid="badge-due-soon-count"
              >
                {summary.dueSoonCount} Due Soon
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {!hasReminders && summary.noReviewDateCount === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <CheckCircle className="h-10 w-10 text-green-500 mb-3" />
            <p className="font-medium">All policies are up to date</p>
            <p className="text-sm text-muted-foreground mt-1">
              No policies require review at this time.
            </p>
          </div>
        ) : (
          <Tabs defaultValue={summary.overdueCount > 0 ? "overdue" : "due_soon"}>
            <TabsList className="grid w-full grid-cols-3 mb-4">
              <TabsTrigger value="overdue" className="relative" data-testid="tab-overdue">
                Overdue
                {summary.overdueCount > 0 && (
                  <span className="ml-1 text-xs bg-destructive text-destructive-foreground rounded-full px-1.5">
                    {summary.overdueCount}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="due_soon" data-testid="tab-due-soon">
                Due Soon
                {summary.dueSoonCount > 0 && (
                  <span className="ml-1 text-xs bg-amber-500 text-white rounded-full px-1.5">
                    {summary.dueSoonCount}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="timeline" data-testid="tab-timeline">
                Timeline
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overdue">
              {overdue.length === 0 ? (
                <div className="py-6 text-center text-muted-foreground">
                  <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                  <p className="text-sm">No overdue policies</p>
                </div>
              ) : (
                <ScrollArea className="max-h-64">
                  <div className="space-y-0">
                    {overdue.map((policy) => renderPolicyItem(policy, "overdue"))}
                  </div>
                </ScrollArea>
              )}
            </TabsContent>

            <TabsContent value="due_soon">
              {dueSoon.length === 0 ? (
                <div className="py-6 text-center text-muted-foreground">
                  <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                  <p className="text-sm">No policies due in the next 30 days</p>
                </div>
              ) : (
                <ScrollArea className="max-h-64">
                  <div className="space-y-0">
                    {dueSoon.map((policy) => renderPolicyItem(policy, "due_soon"))}
                  </div>
                </ScrollArea>
              )}
            </TabsContent>

            <TabsContent value="timeline">
              <PolicyReviewTimeline reviewStatus={reviewStatus} />
            </TabsContent>
          </Tabs>
        )}

        {summary.noReviewDateCount > 0 && (
          <div className="mt-4 p-3 rounded-md bg-muted/50 border">
            <div className="flex items-center gap-2 text-sm">
              <RefreshCw className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">
                {summary.noReviewDateCount}{" "}
                {summary.noReviewDateCount === 1 ? "policy has" : "policies have"} no scheduled
                review date
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function PolicyReviewTimeline({ reviewStatus }: { reviewStatus?: PolicyReviewStatus }) {
  if (!reviewStatus) return null;

  const { overdue, dueSoon, upcoming } = reviewStatus;
  const allPolicies = [
    ...overdue.map((p) => ({ ...p, category: "overdue" as const })),
    ...dueSoon.map((p) => ({ ...p, category: "due_soon" as const })),
    ...upcoming.slice(0, 5).map((p) => ({ ...p, category: "upcoming" as const })),
  ].sort((a, b) => {
    const dateA = a.nextReviewDate ? new Date(a.nextReviewDate).getTime() : 0;
    const dateB = b.nextReviewDate ? new Date(b.nextReviewDate).getTime() : 0;
    return dateA - dateB;
  });

  if (allPolicies.length === 0) {
    return (
      <div className="py-6 text-center text-muted-foreground">
        <Calendar className="h-8 w-8 mx-auto mb-2" />
        <p className="text-sm">No scheduled reviews</p>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />
      <div className="space-y-4">
        {allPolicies.map((policy, index) => {
          const reviewDate = policy.nextReviewDate ? new Date(policy.nextReviewDate) : null;
          const isOverdue = policy.category === "overdue";
          const isDueSoon = policy.category === "due_soon";

          return (
            <div
              key={policy.id}
              className="relative flex items-start gap-4 pl-10"
              data-testid={`timeline-item-${policy.id}`}
            >
              <div
                className={`absolute left-2.5 w-3 h-3 rounded-full ring-4 ring-background ${
                  isOverdue ? "bg-destructive" : isDueSoon ? "bg-amber-500" : "bg-muted-foreground"
                }`}
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{policy.title}</p>
                <p className="text-xs text-muted-foreground">
                  {reviewDate
                    ? isOverdue
                      ? `Overdue by ${formatDistanceToNow(reviewDate)}`
                      : `Due ${formatDistanceToNow(reviewDate, { addSuffix: true })}`
                    : "No review date set"}
                </p>
              </div>
              {reviewDate && (
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {format(reviewDate, "MMM d")}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PolicyReviewBanner() {
  const { data: reviewStatus, isLoading } = useQuery<PolicyReviewStatus>({
    queryKey: ["/api/policies/review-status"],
  });

  if (isLoading) return null;

  const { summary } = reviewStatus || { summary: { overdueCount: 0, dueSoonCount: 0 } };
  const hasReminders = summary.overdueCount > 0 || summary.dueSoonCount > 0;

  if (!hasReminders) return null;

  return (
    <div
      className={`flex items-center justify-between gap-4 p-3 rounded-lg border ${
        summary.overdueCount > 0
          ? "bg-destructive/10 border-destructive/30 text-destructive"
          : "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800"
      }`}
      data-testid="policy-review-banner"
    >
      <div className="flex items-center gap-3">
        {summary.overdueCount > 0 ? (
          <AlertTriangle className="h-5 w-5" />
        ) : (
          <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
        )}
        <div>
          <p className="font-medium text-sm">
            {summary.overdueCount > 0 && (
              <span>
                {summary.overdueCount} policy {summary.overdueCount === 1 ? "is" : "are"} overdue
                for review
              </span>
            )}
            {summary.overdueCount > 0 && summary.dueSoonCount > 0 && " and "}
            {summary.dueSoonCount > 0 && summary.overdueCount === 0 && (
              <span className="text-amber-700 dark:text-amber-300">
                {summary.dueSoonCount} policy{" "}
                {summary.dueSoonCount === 1 ? "review is" : "reviews are"} due soon
              </span>
            )}
            {summary.dueSoonCount > 0 && summary.overdueCount > 0 && (
              <span className="text-amber-700 dark:text-amber-300">
                {summary.dueSoonCount} due soon
              </span>
            )}
          </p>
        </div>
      </div>
      <Button asChild variant="outline" size="sm" data-testid="button-review-policies">
        <Link href="/policies?tab=reviews">Review Now</Link>
      </Button>
    </div>
  );
}
