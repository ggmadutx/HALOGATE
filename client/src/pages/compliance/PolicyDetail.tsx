import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link, useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  ArrowLeft,
  FileText,
  Calendar,
  User,
  Clock,
  ExternalLink,
  Copy,
  Check,
  Pencil,
  Save,
  X,
  Download,
  Loader2,
  GitBranch,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { format } from "date-fns";
import { useState, useMemo } from "react";
import type { Policy } from "@shared/schema";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";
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

const policyTypeLabels: Record<string, string> = {
  governance: "Governance",
  data_handling: "Data Handling",
  security: "Security",
  engineering: "Engineering",
  consent: "Consent Management",
  public_policy: "Public Policy",
  marketing: "Marketing",
  operational_procedure: "Operational Procedure",
  incident_response: "Incident Response",
  training: "Training",
  audit: "Audit",
  ux_specification: "UX Specification",
  external_privacy: "External Privacy Policy",
  internal_data_protection: "Internal Data Protection",
  data_retention: "Data Retention Policy",
  acceptable_use: "Acceptable Use Policy",
};

export default function PolicyDetail() {
  const params = useParams();
  const id = params.id;
  const [, navigate] = useLocation();
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const [showRevisionDialog, setShowRevisionDialog] = useState(false);
  const { toast } = useToast();

  const {
    data: policy,
    isLoading,
    isError,
    error,
  } = useQuery<Policy>({
    queryKey: ["/api/policies", id],
    enabled: !!id,
  });

  const { data: allPolicies } = useQuery<Policy[]>({
    queryKey: ["/api/policies"],
  });

  const updatePolicyMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest("PATCH", `/api/policies/${id}`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/policies", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/policies"] });
      setIsEditing(false);
      toast({
        title: "Policy Updated",
        description: "Your changes saved successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to save changes. Please try again.",
        variant: "destructive",
      });
    },
  });

  // HIGH PRIORITY GAP FIX #2: Create revision draft for published policies
  const createRevisionDraftMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/policy-drafts", {
        policyId: policy?.id, // Link to existing policy for revision
        title: policy?.title,
        type: policy?.type,
        content: policy?.content,
        status: "in_progress",
        completionPercent: 100, // Start at 100% since copying existing content
      });
    },
    onSuccess: (newDraft: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/policy-drafts"] });
      toast({
        title: "Revision Draft Created",
        description: "You can now edit this policy safely in draft mode.",
      });
      // Navigate to the draft editor
      navigate(`/policy-draft/${newDraft.id}`);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to create revision draft.",
        variant: "destructive",
      });
    },
  });

  const handleEdit = () => {
    // HIGH PRIORITY GAP FIX #2: For published/active policies, create revision draft
    const isPublished = policy?.status === "published" || policy?.status === "active";

    if (isPublished) {
      // Show dialog explaining revision workflow
      setShowRevisionDialog(true);
    } else {
      // For draft policies, allow direct editing
      setEditedContent(policy?.content || "");
      setIsEditing(true);
    }
  };

  const handleCreateRevision = () => {
    setShowRevisionDialog(false);
    createRevisionDraftMutation.mutate();
  };

  const handleSave = () => {
    updatePolicyMutation.mutate(editedContent);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedContent("");
  };

  const handleExport = async () => {
    if (!id) return;
    setIsExporting(true);
    try {
      const response = await fetch(`/api/policies/${id}/export`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Export failed");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${policy?.title?.replace(/[^a-z0-9]/gi, "_") || "policy"}_v${policy?.version || "1.0"}.docx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast({
        title: "Export Complete",
        description: "Policy has been downloaded as a Word document.",
      });
    } catch {
      toast({
        title: "Export Failed",
        description: "Unable to export policy. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const parsedContent = useMemo(() => {
    if (!policy?.content || !allPolicies) return policy?.content || "";

    let content = policy.content;

    const docReferencePattern = /\b(?:Doc|Document|Policy)\s*(?:#|No\.?|Number)?\s*(\d{1,2})\b/gi;

    content = content.replace(docReferencePattern, (match, docNum) => {
      const targetPolicy = allPolicies.find((p) => {
        const titleMatch = p.title.match(/^(\d{1,2})[-_\s]/);
        return titleMatch && titleMatch[1] === docNum;
      });
      if (targetPolicy) {
        return `[${match}](/policies/${targetPolicy.id})`;
      }
      return match;
    });

    const policyNamePattern =
      /\b(Privacy-First Incident Response Plan|PIRP|Universal Consent Management Policy|Consent Orchestration SOP|Privacy Breach Tabletop Exercise|DSAR Fulfillment Protocol|Crypto-Shredding|Transparency Report|DPIA|PIA)\b/gi;

    content = content.replace(policyNamePattern, (match) => {
      const searchTerm = match.toLowerCase();
      const targetPolicy = allPolicies.find((p) => p.title.toLowerCase().includes(searchTerm));
      if (targetPolicy && targetPolicy.id !== policy.id) {
        return `[${match}](/policies/${targetPolicy.id})`;
      }
      return match;
    });

    return content;
  }, [policy, allPolicies]);

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <div className="flex items-center gap-4">
          {" "}
          <Skeleton className="h-9 w-9" /> <Skeleton className="h-8 w-64" />{" "}
        </div>{" "}
        <Card>
          {" "}
          <CardHeader>
            {" "}
            <Skeleton className="h-6 w-full" /> <Skeleton className="h-4 w-48" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <Skeleton className="h-96 w-full" />{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>
    );
  }

  if (error || !policy) {
    return (
      <div className="space-y-6">
        {" "}
        <div className="flex items-center gap-4">
          {" "}
          <Button
            variant="ghost"
            size="icon"
            asChild
            data-testid="button-back-policies"
            aria-label="Go back"
          >
            <Link href="/policies">
              {" "}
              <ArrowLeft className="h-4 w-4" />{" "}
            </Link>
          </Button>{" "}
          <h1 className="text-2xl font-semibold">Policy Not Found</h1>{" "}
        </div>{" "}
        <Card>
          {" "}
          <CardContent className="py-12 text-center">
            {" "}
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />{" "}
            <h2 className="text-lg font-medium mb-2">Policy not found</h2>{" "}
            <p className="text-muted-foreground mb-4">
              The policy you're looking for doesn't exist or
            </p>{" "}
            <Button asChild data-testid="button-view-all-policies">
              <Link href="/policies"> View All Policies</Link>
            </Button>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div className="flex items-center gap-4">
          {" "}
          <Button
            variant="ghost"
            size="icon"
            asChild
            data-testid="button-back-policies"
            aria-label="Go back"
          >
            <Link href="/policies">
              {" "}
              <ArrowLeft className="h-4 w-4" />{" "}
            </Link>
          </Button>{" "}
          <div>
            {" "}
            <h1 className="text-2xl font-semibold" data-testid="text-policy-title">
              {" "}
              {policy.title}
            </h1>{" "}
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              {" "}
              <Badge variant="outline" className="text-xs">
                {" "}
                {policyTypeLabels[policy.type] || policy.type}
              </Badge>{" "}
              <Badge variant="secondary" className="text-xs">
                {" "}
                v{policy.version}
              </Badge>{" "}
              {policy.status && <StatusBadge status={policy.status} />}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex items-center gap-2 flex-wrap">
          {" "}
          {isEditing ? (
            <>
              {" "}
              <Button
                variant="default"
                size="sm"
                onClick={handleSave}
                disabled={updatePolicyMutation.isPending}
                className="gap-2"
                data-testid="button-save-policy"
              >
                {" "}
                {updatePolicyMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save Changes
              </Button>{" "}
              <Button
                variant="outline"
                size="sm"
                onClick={handleCancel}
                disabled={updatePolicyMutation.isPending}
                className="gap-2"
                data-testid="button-cancel-edit"
              >
                {" "}
                <X className="h-4 w-4" /> Cancel
              </Button>{" "}
            </>
          ) : (
            <>
              {" "}
              <Button
                variant="outline"
                size="sm"
                onClick={handleEdit}
                className="gap-2"
                data-testid="button-edit-policy"
              >
                {" "}
                <Pencil className="h-4 w-4" /> Edit
              </Button>{" "}
              <Button
                variant="outline"
                size="sm"
                onClick={handleExport}
                disabled={isExporting}
                className="gap-2"
                data-testid="button-export-policy"
              >
                {" "}
                {isExporting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Export Word
              </Button>{" "}
              <Button
                variant="outline"
                size="sm"
                onClick={copyLink}
                className="gap-2"
                data-testid="button-copy-link"
              >
                {" "}
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied" : "Copy Link"}
              </Button>{" "}
            </>
          )}
        </div>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {" "}
        <div className="lg:col-span-3">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <FileText className="h-5 w-5" /> Policy Content
              </CardTitle>{" "}
              <CardDescription>Full document content with cross-references</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isEditing ? (
                <Textarea
                  value={editedContent}
                  onChange={(e) => setEditedContent(e.target.value)}
                  className="min-h-[600px] font-mono text-sm"
                  placeholder="Enter policy content in Markdown format..."
                  data-testid="textarea-policy-content"
                />
              ) : (
                <ScrollArea className="h-[600px] pr-4">
                  {" "}
                  <MarkdownRenderer content={parsedContent} />{" "}
                </ScrollArea>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
        <div className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader className="pb-3">
              {" "}
              <CardTitle className="text-sm font-medium">Policy Metadata</CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-3">
              {" "}
              <div className="flex items-center gap-2 text-sm">
                {" "}
                <User className="h-4 w-4 text-muted-foreground" />{" "}
                <span className="text-muted-foreground">Created by:</span>{" "}
                <span data-testid="text-policy-author">{policy.createdBy || "System"}</span>{" "}
              </div>{" "}
              <div className="flex items-center gap-2 text-sm">
                {" "}
                <Calendar className="h-4 w-4 text-muted-foreground" />{" "}
                <span className="text-muted-foreground">Created:</span>{" "}
                <span data-testid="text-policy-created">
                  {" "}
                  {policy.createdAt ? format(new Date(policy.createdAt), "MMM d, yyyy") : "N/A"}
                </span>{" "}
              </div>{" "}
              {policy.publishedAt && (
                <div className="flex items-center gap-2 text-sm">
                  {" "}
                  <Clock className="h-4 w-4 text-muted-foreground" />{" "}
                  <span className="text-muted-foreground">Published:</span>{" "}
                  <span data-testid="text-policy-published">
                    {" "}
                    {format(new Date(policy.publishedAt), "MMM d, yyyy")}
                  </span>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader className="pb-3">
              {" "}
              <CardTitle className="text-sm font-medium">Quick Links</CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-2">
              {" "}
              <Button variant="ghost" size="sm" className="w-full justify-start gap-2" asChild>
                <Link href="/policies">
                  {" "}
                  <FileText className="h-4 w-4" /> All Policies
                </Link>
              </Button>{" "}
              <Button variant="ghost" size="sm" className="w-full justify-start gap-2" asChild>
                <Link href="/pia">
                  {" "}
                  <ExternalLink className="h-4 w-4" /> Privacy Impact Assessments
                </Link>
              </Button>{" "}
              <Button variant="ghost" size="sm" className="w-full justify-start gap-2" asChild>
                <Link href="/dpia">
                  {" "}
                  <ExternalLink className="h-4 w-4" /> Data Protection Impact
                </Link>
              </Button>{" "}
              <Button variant="ghost" size="sm" className="w-full justify-start gap-2" asChild>
                <Link href="/training">
                  {" "}
                  <ExternalLink className="h-4 w-4" /> Training Modules
                </Link>
              </Button>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader className="pb-3">
              {" "}
              <CardTitle className="text-sm font-medium">Integration</CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-xs text-muted-foreground mb-3">
                Use this ID to reference this
              </p>{" "}
              <code
                className="block p-2 bg-muted rounded text-xs break-all"
                data-testid="text-policy-id"
              >
                {" "}
                {policy.id}
              </code>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
      </div>{" "}
      {/* HIGH PRIORITY GAP FIX #2: Revision workflow dialog */}
      <AlertDialog open={showRevisionDialog} onOpenChange={setShowRevisionDialog}>
        {" "}
        <AlertDialogContent>
          {" "}
          <AlertDialogHeader>
            {" "}
            <AlertDialogTitle className="flex items-center gap-2">
              {" "}
              <GitBranch className="h-5 w-5" /> Create Revision Draft?
            </AlertDialogTitle>{" "}
            <AlertDialogDescription className="space-y-3 pt-2">
              {" "}
              <p>
                {" "}
                This policy is <strong>published</strong> and requires a revision workflow to ensure
                proper version control and audit trail.
              </p>{" "}
              <div className="rounded-md bg-muted p-3 space-y-2">
                {" "}
                <div className="flex items-start gap-2">
                  {" "}
                  <CheckCircle className="h-4 w-4 mt-0.5 text-green-600 flex-shrink-0" />{" "}
                  <div className="text-sm">
                    {" "}
                    <strong>Revision Draft:</strong> A working copy will be created where you can
                    safely make changes
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-2">
                  {" "}
                  <CheckCircle className="h-4 w-4 mt-0.5 text-green-600 flex-shrink-0" />{" "}
                  <div className="text-sm">
                    {" "}
                    <strong>Version Control:</strong> When published, the version will automatically
                    increment (e.g., {policy.version || "1.0"} →{" "}
                    {(() => {
                      const [major, minor] = (policy.version || "1.0").split(".").map(Number);
                      return `${major}.${minor + 1}`;
                    })()}
                    )
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-2">
                  {" "}
                  <CheckCircle className="h-4 w-4 mt-0.5 text-green-600 flex-shrink-0" />{" "}
                  <div className="text-sm">
                    {" "}
                    <strong>Audit Trail:</strong> All changes will be tracked in version history for
                    compliance
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <p className="text-sm">
                {" "}
                <AlertCircle className="h-4 w-4 inline mr-1 text-yellow-600" />{" "}
                <em>Draft policies can still be edited directly.</em>{" "}
              </p>{" "}
            </AlertDialogDescription>{" "}
          </AlertDialogHeader>{" "}
          <AlertDialogFooter>
            {" "}
            <AlertDialogCancel>Cancel</AlertDialogCancel>{" "}
            <AlertDialogAction
              onClick={handleCreateRevision}
              disabled={createRevisionDraftMutation.isPending}
            >
              {" "}
              {createRevisionDraftMutation.isPending ? (
                <>
                  {" "}
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Creating...
                </>
              ) : (
                <>
                  {" "}
                  <GitBranch className="h-4 w-4 mr-2" /> Create Revision Draft
                </>
              )}
            </AlertDialogAction>{" "}
          </AlertDialogFooter>{" "}
        </AlertDialogContent>{" "}
      </AlertDialog>{" "}
    </div>
  );
}
