import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation, Link } from "wouter";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";
import {
  ArrowLeft,
  Save,
  Eye,
  Send,
  Trash2,
  FileText,
  GitBranch,
  AlertCircle,
  CheckCircle,
  Loader2,
  Clock,
  User,
  UserCheck,
  UserX,
  Users,
  ThumbsUp,
  ThumbsDown,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import type { PolicyDraft, Policy } from "@shared/schema";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import * as Diff from "diff";

const statusConfig = {
  in_progress: {
    label: "In Progress",
    color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    icon: Clock,
  },
  pending_review: {
    label: "Pending Review",
    color: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
    icon: Users,
  },
  approved: {
    label: "Approved",
    color: "bg-green-500/10 text-green-600 dark:text-green-400",
    icon: CheckCircle,
  },
  needs_revision: {
    label: "Needs Revision",
    color: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    icon: AlertCircle,
  },
};

export default function PolicyDraftEditor() {
  const params = useParams();
  const draftId = params.id;
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [type, setType] = useState("");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showPublishDialog, setShowPublishDialog] = useState(false);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [approvalComments, setApprovalComments] = useState("");
  const [versionType, setVersionType] = useState<"minor" | "major">("minor");
  const [activeTab, setActiveTab] = useState<"edit" | "preview" | "compare">("edit");
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isAutoSaving, setIsAutoSaving] = useState(false);

  // Fetch draft
  const { data: draft, isLoading: draftLoading } = useQuery<PolicyDraft>({
    queryKey: ["/api/policy-drafts", draftId],
    enabled: !!draftId,
  });

  // Fetch original policy if this is a revision draft
  const { data: originalPolicy, isLoading: policyLoading } = useQuery<Policy>({
    queryKey: ["/api/policies", draft?.policyId],
    enabled: !!draft?.policyId,
  });

  // Fetch approvals for this draft
  const { data: approvals = [], isLoading: approvalsLoading } = useQuery<any[]>({
    queryKey: ["/api/policy-drafts", draftId, "approvals"],
    enabled: !!draftId && (draft?.status === "pending_review" || draft?.status === "approved" || draft?.status === "needs_revision"),
  });

  // Calculate completion percentage
  const calculateCompletion = (): number => {
    let score = 0;
    if (title && title.length > 5) score += 25;
    if (type) score += 25;
    if (content && content.length > 100) score += 25;
    if (content && content.length > 500) score += 25;
    return score;
  };

  // Calculate diff for comparison view
  const diffLines = useMemo(() => {
    if (!originalPolicy || !content) return [];
    return Diff.diffLines(originalPolicy.content || "", content);
  }, [originalPolicy?.content, content]);

  // Initialize form when draft loads
  useEffect(() => {
    if (draft) {
      setTitle(draft.title || "");
      setContent(draft.content || "");
      setType(draft.type || "");
    }
  }, [draft]);

  // Track unsaved changes
  useEffect(() => {
    if (draft) {
      const changed =
        title !== draft.title ||
        content !== draft.content ||
        type !== draft.type;
      setHasUnsavedChanges(changed);
    }
  }, [title, content, type, draft]);

  // Keyboard shortcuts for power users
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const modKey = isMac ? e.metaKey : e.ctrlKey;

      // Cmd/Ctrl + S: Save draft
      if (modKey && e.key === 's') {
        e.preventDefault();
        if (hasUnsavedChanges && !saveDraftMutation.isPending) {
          const completionPercent = calculateCompletion();
          saveDraftMutation.mutate({
            title,
            content,
            type,
            completionPercent,
          });
        }
      }

      // Cmd/Ctrl + Enter: Primary action (submit/approve/publish based on state)
      if (modKey && e.key === 'Enter') {
        e.preventDefault();
        if (draft?.status === "in_progress" && calculateCompletion() >= 75) {
          setShowSubmitDialog(true);
        } else if (draft?.status === "approved" && canPublish) {
          setShowPublishDialog(true);
        }
      }

      // Cmd/Ctrl + 1/2/3: Switch tabs
      if (modKey && ['1', '2', '3'].includes(e.key)) {
        e.preventDefault();
        const tabs = ['edit', 'preview', 'compare'] as const;
        const tabIndex = parseInt(e.key) - 1;
        if (tabs[tabIndex]) {
          if (tabIndex === 2 && (!draft.policyId || !originalPolicy)) return;
          setActiveTab(tabs[tabIndex]);
        }
      }

      // Esc: Close any open dialog
      if (e.key === 'Escape') {
        setShowDeleteDialog(false);
        setShowPublishDialog(false);
        setShowSubmitDialog(false);
        setShowApproveDialog(false);
        setShowRejectDialog(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    hasUnsavedChanges,
    saveDraftMutation,
    title,
    content,
    type,
    draft,
    originalPolicy,
    calculateCompletion,
  ]);

  // Auto-save after 30 seconds of inactivity
  useEffect(() => {
    if (!hasUnsavedChanges || !draft) return;

    const autoSaveTimer = setTimeout(() => {
      setIsAutoSaving(true);
      const completionPercent = calculateCompletion();
      saveDraftMutation.mutate({
        title,
        content,
        type,
        completionPercent,
      });
    }, 30000); // 30 seconds

    return () => clearTimeout(autoSaveTimer);
  }, [title, content, type, hasUnsavedChanges, draft]);

  // Auto-save mutation
  const saveDraftMutation = useMutation({
    mutationFn: async (data: Partial<PolicyDraft>) => {
      return apiRequest("PATCH", `/api/policy-drafts/${draftId}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/policy-drafts", draftId] });
      setHasUnsavedChanges(false);
      setLastSaved(new Date());
      setIsAutoSaving(false);

      // Only show toast for manual saves, not auto-saves
      if (!isAutoSaving) {
        toast({
          title: "Draft Saved",
          description: "Your changes have been saved.",
        });
      }
    },
    onError: (error: any) => {
      setIsAutoSaving(false);
      toast({
        title: "Error",
        description: error?.message || "Failed to save draft.",
        variant: "destructive",
      });
    },
  });

  // Publish mutation
  const publishDraftMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/policy-drafts/${draftId}/publish`, { versionType });
    },
    onSuccess: (response: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/policy-drafts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/policies"] });
      queryClient.invalidateQueries({ queryKey: ["/api/policy-version-history"] });

      if (draft?.policyId) {
        queryClient.invalidateQueries({ queryKey: ["/api/policies", draft.policyId] });
      }

      toast({
        title: "Draft Published",
        description: draft?.policyId
          ? "Policy revision has been published with a new version."
          : "Draft has been published as an active policy.",
      });

      // Navigate to the policy detail page
      const policyId = response.policy?.id || draft?.policyId;
      if (policyId) {
        navigate(`/policies/${policyId}`);
      } else {
        navigate("/policy-workspace");
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to publish draft.",
        variant: "destructive",
      });
    },
  });

  // Delete mutation
  const deleteDraftMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("DELETE", `/api/policy-drafts/${draftId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/policy-drafts"] });
      toast({
        title: "Draft Deleted",
        description: "The draft has been deleted.",
      });
      navigate("/policy-workspace");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to delete draft.",
        variant: "destructive",
      });
    },
  });

  // Submit for review mutation
  const submitForReviewMutation = useMutation({
    mutationFn: async (approverIds: string[]) => {
      return apiRequest("POST", `/api/policy-drafts/${draftId}/submit-for-review`, { approverIds });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/policy-drafts", draftId] });
      queryClient.invalidateQueries({ queryKey: ["/api/policy-drafts", draftId, "approvals"] });
      toast({
        title: "Submitted for Review",
        description: "Draft has been submitted for approval.",
      });
      setShowSubmitDialog(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to submit draft for review.",
        variant: "destructive",
      });
    },
  });

  // Approve mutation
  const approveDraftMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/policy-drafts/${draftId}/approve`, { comments: approvalComments });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/policy-drafts", draftId] });
      queryClient.invalidateQueries({ queryKey: ["/api/policy-drafts", draftId, "approvals"] });
      toast({
        title: "Draft Approved",
        description: "You have approved this draft.",
      });
      setShowApproveDialog(false);
      setApprovalComments("");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to approve draft.",
        variant: "destructive",
      });
    },
  });

  // Reject mutation
  const rejectDraftMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/policy-drafts/${draftId}/reject`, { comments: approvalComments });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/policy-drafts", draftId] });
      queryClient.invalidateQueries({ queryKey: ["/api/policy-drafts", draftId, "approvals"] });
      toast({
        title: "Draft Rejected",
        description: "You have rejected this draft.",
      });
      setShowRejectDialog(false);
      setApprovalComments("");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to reject draft.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    const completionPercent = calculateCompletion();
    saveDraftMutation.mutate({
      title,
      content,
      type,
      completionPercent,
    });
  };

  const handlePublish = () => {
    // Save first, then publish
    if (hasUnsavedChanges) {
      handleSave();
    }
    setShowPublishDialog(true);
  };

  const confirmPublish = () => {
    setShowPublishDialog(false);
    publishDraftMutation.mutate();
  };

  const handleDelete = () => {
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    setShowDeleteDialog(false);
    deleteDraftMutation.mutate();
  };

  const isLoading = draftLoading || (draft?.policyId && policyLoading);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!draft) {
    return (
      <div className="space-y-4">
        <PageBreadcrumb
          items={[
            { label: "Policy Workspace", href: "/policy-workspace" },
            { label: "Draft Not Found" },
          ]}
        />
        <Card>
          <CardHeader>
            <CardTitle>Draft Not Found</CardTitle>
            <CardDescription>
              The requested draft could not be found.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/policy-workspace">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Policy Workspace
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const StatusIcon = statusConfig[draft.status as keyof typeof statusConfig]?.icon || Clock;
  const completionPercent = draft.completionPercent || 0;

  return (
    <div className="space-y-6">
      <PageBreadcrumb
        items={[
          { label: "Policy Workspace", href: "/policy-workspace" },
          { label: draft.policyId ? "Revision Draft" : "New Draft" },
          { label: draft.title || "Untitled" },
        ]}
      />

      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">
              {draft.policyId ? "Revision Draft" : "Policy Draft"}
            </h1>
            <Badge className={statusConfig[draft.status as keyof typeof statusConfig]?.color}>
              <StatusIcon className="h-3 w-3 mr-1" />
              {statusConfig[draft.status as keyof typeof statusConfig]?.label}
            </Badge>
          </div>
          <p className="text-muted-foreground">
            {draft.policyId ? (
              <>
                Revising: <strong>{originalPolicy?.title || "Loading..."}</strong>
              </>
            ) : (
              "Creating a new policy"
            )}
          </p>
          {lastSaved && (
            <span className="text-sm text-muted-foreground">
              Last saved: {formatDistanceToNow(lastSaved, { addSuffix: true })}
            </span>
          )}
          {isAutoSaving && (
            <span className="text-sm text-muted-foreground flex items-center">
              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
              Auto-saving...
            </span>
          )}
          <details className="text-xs text-muted-foreground cursor-help">
            <summary className="cursor-pointer hover:text-foreground transition-colors">
              ⌨️ Keyboard shortcuts
            </summary>
            <div className="mt-2 p-3 bg-muted/50 rounded-md border space-y-1">
              <div className="flex justify-between gap-4">
                <span className="font-mono">{navigator.platform.toUpperCase().indexOf('MAC') >= 0 ? 'Cmd' : 'Ctrl'} + S</span>
                <span>Save draft</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="font-mono">{navigator.platform.toUpperCase().indexOf('MAC') >= 0 ? 'Cmd' : 'Ctrl'} + Enter</span>
                <span>Submit/Publish</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="font-mono">{navigator.platform.toUpperCase().indexOf('MAC') >= 0 ? 'Cmd' : 'Ctrl'} + 1/2/3</span>
                <span>Switch tabs</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="font-mono">Esc</span>
                <span>Close dialog</span>
              </div>
            </div>
          </details>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link href="/policy-workspace">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Link>
          </Button>
          <Button
            variant="outline"
            onClick={handleDelete}
            disabled={deleteDraftMutation.isPending}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete Draft
          </Button>
          <Button
            variant="outline"
            onClick={handleSave}
            disabled={!hasUnsavedChanges || saveDraftMutation.isPending}
          >
            {saveDraftMutation.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Save
          </Button>

          {/* Submit for Review - shown when in_progress */}
          {draft.status === "in_progress" && (
            <Button
              variant="outline"
              onClick={() => setShowSubmitDialog(true)}
              disabled={completionPercent < 75}
            >
              <Users className="h-4 w-4 mr-2" />
              Submit for Review
            </Button>
          )}

          {/* Approve/Reject - shown when pending_review for reviewers */}
          {draft.status === "pending_review" && approvals.some((a: any) => a.status === "pending") && (
            <>
              <Button
                variant="outline"
                className="border-green-500 text-green-600 hover:bg-green-50"
                onClick={() => setShowApproveDialog(true)}
              >
                <ThumbsUp className="h-4 w-4 mr-2" />
                Approve
              </Button>
              <Button
                variant="outline"
                className="border-red-500 text-red-600 hover:bg-red-50"
                onClick={() => setShowRejectDialog(true)}
              >
                <ThumbsDown className="h-4 w-4 mr-2" />
                Reject
              </Button>
            </>
          )}

          {/* Publish - only enabled when approved */}
          <Button
            onClick={handlePublish}
            disabled={
              publishDraftMutation.isPending ||
              completionPercent < 75 ||
              draft.status !== "approved"
            }
          >
            {publishDraftMutation.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Send className="h-4 w-4 mr-2" />
            )}
            Publish
          </Button>
        </div>
      </div>

      {hasUnsavedChanges && (
        <Card className="border-yellow-500/50 bg-yellow-500/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-yellow-600 dark:text-yellow-400">
              <AlertCircle className="h-4 w-4" />
              <span className="text-sm font-medium">You have unsaved changes</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Approval Status Card */}
      {(draft.status === "pending_review" || draft.status === "approved" || draft.status === "needs_revision") && approvals.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5" />
              Approval Status
            </CardTitle>
            <CardDescription>
              {draft.status === "approved" && "All required approvals have been received. You can now publish this policy."}
              {draft.status === "pending_review" && "Waiting for approvals from reviewers."}
              {draft.status === "needs_revision" && "This draft needs revision based on reviewer feedback."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {approvals.map((approval: any) => (
                <div
                  key={approval.id}
                  className="flex items-start justify-between p-3 rounded-lg border"
                >
                  <div className="flex items-start gap-3">
                    {approval.status === "approved" && (
                      <UserCheck className="h-5 w-5 text-green-600 mt-0.5" />
                    )}
                    {approval.status === "rejected" && (
                      <UserX className="h-5 w-5 text-red-600 mt-0.5" />
                    )}
                    {approval.status === "pending" && (
                      <Clock className="h-5 w-5 text-yellow-600 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">Approver ID: {approval.approverId}</span>
                        <Badge
                          className={
                            approval.status === "approved"
                              ? "bg-green-500/10 text-green-600"
                              : approval.status === "rejected"
                              ? "bg-red-500/10 text-red-600"
                              : "bg-yellow-500/10 text-yellow-600"
                          }
                        >
                          {approval.status === "approved" && "Approved"}
                          {approval.status === "rejected" && "Rejected"}
                          {approval.status === "pending" && "Pending"}
                        </Badge>
                      </div>
                      {approval.comments && (
                        <p className="text-sm text-muted-foreground">{approval.comments}</p>
                      )}
                      {approval.approvedAt && (
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(approval.approvedAt), "PPp")}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Original Policy Info (for revisions) */}
      {draft.policyId && originalPolicy && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <GitBranch className="h-5 w-5" />
              Original Policy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Title</p>
                <p className="font-medium">{originalPolicy.title}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Current Version</p>
                <p className="font-medium">{originalPolicy.version || "1.0"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Status</p>
                <Badge>{originalPolicy.status}</Badge>
              </div>
              <div>
                <p className="text-muted-foreground">Last Updated</p>
                <p className="font-medium">
                  {originalPolicy.updatedAt
                    ? format(new Date(originalPolicy.updatedAt), "PPP")
                    : "N/A"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Draft Metadata */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Draft Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Author</p>
              <p className="font-medium">{draft.author}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Created</p>
              <p className="font-medium">
                {draft.createdAt ? format(new Date(draft.createdAt), "PPP") : "N/A"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Last Updated</p>
              <p className="font-medium">
                {draft.updatedAt ? format(new Date(draft.updatedAt), "PPP") : "N/A"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Completion</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${completionPercent}%` }}
                  />
                </div>
                <span className="font-medium">{completionPercent}%</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Editor Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
        <TabsList>
          <TabsTrigger value="edit">
            <FileText className="h-4 w-4 mr-2" />
            Edit
          </TabsTrigger>
          <TabsTrigger value="preview">
            <Eye className="h-4 w-4 mr-2" />
            Preview
          </TabsTrigger>
          {draft.policyId && originalPolicy && (
            <TabsTrigger value="compare">
              <GitBranch className="h-4 w-4 mr-2" />
              Compare
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="edit" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Edit Draft</CardTitle>
              <CardDescription>
                {draft.policyId
                  ? "Make changes to create a new version of the policy."
                  : "Fill in the details to create a new policy."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Policy Title *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Data Retention Policy"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Policy Type *</Label>
                <Input
                  id="type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  placeholder="e.g., data_retention, security, governance"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Policy Content *</Label>
                <Textarea
                  id="content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your policy content here... (Markdown supported)"
                  className="min-h-[400px] font-mono"
                />
                <p className="text-sm text-muted-foreground">
                  Supports Markdown formatting. Minimum 100 characters required to publish.
                </p>
              </div>

              {draft.feedback && (
                <div className="space-y-2">
                  <Label>Reviewer Feedback</Label>
                  <Card className="border-yellow-500/50 bg-yellow-500/5">
                    <CardContent className="pt-4">
                      <p className="text-sm">{draft.feedback}</p>
                    </CardContent>
                  </Card>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preview">
          <Card>
            <CardHeader>
              <CardTitle>Preview</CardTitle>
              <CardDescription>
                How your policy will appear when published
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h2 className="text-2xl font-bold">{title || "Untitled Policy"}</h2>
                  <Badge className="mt-2">{type || "Uncategorized"}</Badge>
                </div>
                <Separator />
                <ScrollArea className="h-[500px] rounded-md border p-4">
                  {content ? (
                    <MarkdownRenderer content={content} />
                  ) : (
                    <p className="text-muted-foreground italic">This section has no content. Use the editor to draft policy language for this section.</p>
                  )}
                </ScrollArea>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {draft.policyId && originalPolicy && (
          <TabsContent value="compare">
            <Card>
              <CardHeader>
                <CardTitle>Compare Changes</CardTitle>
                <CardDescription>
                  Line-by-line comparison with additions and deletions highlighted
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-red-500/20 border border-red-500/30 rounded"></div>
                      <span>Removed</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-green-500/20 border border-green-500/30 rounded"></div>
                      <span>Added</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-muted border rounded"></div>
                      <span>Unchanged</span>
                    </div>
                  </div>

                  <ScrollArea className="h-[600px] rounded-md border">
                    <div className="font-mono text-sm">
                      {diffLines.map((part, index) => {
                        const bgColor = part.added
                          ? "bg-green-500/10 border-l-4 border-green-500/50"
                          : part.removed
                          ? "bg-red-500/10 border-l-4 border-red-500/50"
                          : "bg-background";

                        const textColor = part.added
                          ? "text-green-700 dark:text-green-300"
                          : part.removed
                          ? "text-red-700 dark:text-red-300"
                          : "text-foreground";

                        return (
                          <div
                            key={index}
                            className={`${bgColor} ${textColor} px-4 py-1 whitespace-pre-wrap`}
                          >
                            {part.added && (
                              <span className="inline-block w-8 text-green-600 font-bold select-none">+</span>
                            )}
                            {part.removed && (
                              <span className="inline-block w-8 text-red-600 font-bold select-none">-</span>
                            )}
                            {!part.added && !part.removed && (
                              <span className="inline-block w-8 text-muted-foreground select-none"> </span>
                            )}
                            <span>{part.value}</span>
                          </div>
                        );
                      })}
                    </div>
                  </ScrollArea>

                  {diffLines.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No changes to display</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>

      {/* Publish Requirements */}
      {completionPercent < 75 && (
        <Card className="border-yellow-500/50 bg-yellow-500/5">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              Publish Requirements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">
              Complete the following to publish this draft:
            </p>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                {title && title.length > 5 ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                )}
                Policy title (minimum 6 characters)
              </li>
              <li className="flex items-center gap-2">
                {type ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                )}
                Policy type specified
              </li>
              <li className="flex items-center gap-2">
                {content && content.length > 100 ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                )}
                Policy content (minimum 100 characters, currently {content.length})
              </li>
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Draft?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the draft.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Publish Confirmation Dialog */}
      <AlertDialog open={showPublishDialog} onOpenChange={setShowPublishDialog}>
        <AlertDialogContent className="max-w-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {draft.policyId ? "Publish Revision?" : "Publish Policy?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {draft.policyId ? (
                <>
                  This will update the policy <strong>{originalPolicy?.title}</strong> with
                  your changes. The draft will be deleted after publishing.
                </>
              ) : (
                <>
                  This will create a new published policy from this draft. The draft will be
                  deleted after publishing.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>

          {draft.policyId && originalPolicy && (
            <div className="space-y-3 py-4">
              <Label className="text-sm font-medium">Version Type</Label>
              <div className="space-y-2">
                <label className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors ${versionType === "minor" ? "border-primary bg-primary/5" : ""}`}>
                  <input
                    type="radio"
                    name="versionType"
                    value="minor"
                    checked={versionType === "minor"}
                    onChange={(e) => setVersionType(e.target.value as "minor")}
                    className="mt-0.5"
                  />
                  <div className="flex-1">
                    <div className="font-medium text-sm">
                      Minor Update (v{originalPolicy.version} → v{(() => {
                        const [major, minor] = (originalPolicy.version || "1.0").split(".").map(Number);
                        return `${major}.${minor + 1}`;
                      })()})
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Small changes, improvements, or clarifications
                    </div>
                  </div>
                </label>

                <label className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors ${versionType === "major" ? "border-primary bg-primary/5" : ""}`}>
                  <input
                    type="radio"
                    name="versionType"
                    value="major"
                    checked={versionType === "major"}
                    onChange={(e) => setVersionType(e.target.value as "major")}
                    className="mt-0.5"
                  />
                  <div className="flex-1">
                    <div className="font-medium text-sm">
                      Major Update (v{originalPolicy.version} → v{(() => {
                        const [major] = (originalPolicy.version || "1.0").split(".").map(Number);
                        return `${major + 1}.0`;
                      })()})
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Breaking changes, significant rewrites, or policy restructuring
                    </div>
                  </div>
                </label>
              </div>
            </div>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmPublish}>
              Publish {draft.policyId ? "Revision" : "Policy"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Submit for Review Dialog */}
      <AlertDialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Submit for Review</AlertDialogTitle>
            <AlertDialogDescription>
              Submit this draft to compliance officers and DPOs for approval. You'll need at
              least one approval before you can publish this policy.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                // For now, submit to all compliance_officer and dpo users
                // In a real implementation, you'd fetch users and let the author select
                submitForReviewMutation.mutate(["user-placeholder-id"]);
              }}
            >
              Submit for Review
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Approve Dialog */}
      <AlertDialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Approve Draft</AlertDialogTitle>
            <AlertDialogDescription>
              You are approving this policy draft. Once all required approvals are received,
              the author can publish this policy.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="approval-comments">Comments (optional)</Label>
              <Textarea
                id="approval-comments"
                placeholder="Add your approval comments..."
                value={approvalComments}
                onChange={(e) => setApprovalComments(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => approveDraftMutation.mutate()}
              className="bg-green-600 hover:bg-green-700"
            >
              Approve Draft
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reject Dialog */}
      <AlertDialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reject Draft</AlertDialogTitle>
            <AlertDialogDescription>
              You are rejecting this policy draft. Please provide feedback so the author can
              revise and resubmit.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="rejection-comments">Rejection Reason (required)</Label>
              <Textarea
                id="rejection-comments"
                placeholder="Explain why you're rejecting this draft..."
                value={approvalComments}
                onChange={(e) => setApprovalComments(e.target.value)}
                rows={4}
                required
              />
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => rejectDraftMutation.mutate()}
              disabled={!approvalComments.trim()}
              className="bg-red-600 hover:bg-red-700"
            >
              Reject Draft
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
