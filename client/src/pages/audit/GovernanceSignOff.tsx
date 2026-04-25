import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  FileText,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ShieldCheck,
  History,
  ChevronDown,
  ChevronUp,
  PenTool,
  Eye,
  X,
  CalendarClock,
  TrendingUp,
  Download,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface GovernanceDocument {
  documentType: string;
  documentCategory: string;
  documentTitle: string;
  requiredRole: string;
  renewalMonths: number;
  status: "pending" | "signed" | "needs_renewal" | "expired";
  lastSignoff: {
    id?: number;
    signedAt?: string;
    expiresAt?: string;
    signerRole?: string;
    documentVersion?: string;
  } | null;
}

interface GovernanceSummary {
  totalRequired: number;
  signed: number;
  pending: number;
  needsRenewal: number;
  expired: number;
  byCategory: Record<
    string,
    { total: number; signed: number; pending: number; needsRenewal: number; expired: number }
  >;
}

interface SignoffHistoryEntry {
  id: number;
  documentType: string;
  documentCategory: string;
  documentTitle: string;
  documentVersion: string;
  signerRole: string;
  signedAt: string;
  comments?: string;
}

const STATUS_BADGE_STYLES: Record<string, string> = {
  signed: "bg-green-500/10 text-green-700 dark:text-green-400",
  pending: "bg-red-500/10 text-red-700 dark:text-red-400",
  needs_renewal: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  expired: "bg-red-500/10 text-red-700 dark:text-red-400",
  superseded: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
};

const STATUS_LABELS: Record<string, string> = {
  signed: "Signed",
  pending: "Pending",
  needs_renewal: "Needs Renewal",
  expired: "Expired",
  superseded: "Superseded",
};

const CATEGORY_BADGE_STYLES: Record<string, string> = {
  "ISO 27001": "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  "ISO 27701": "bg-purple-500/10 text-purple-700 dark:text-purple-400",
  "SOC 2": "bg-teal-500/10 text-teal-700 dark:text-teal-400",
  "Monthly Records": "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  "Policy Reviews": "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400",
  "SOC 2 Evidence": "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400",
};

const SIGNER_ROLES = ["CEO", "CISO", "DPO", "Compliance Officer"];

export default function GovernanceSignOff() {
  const [selectedTab, setSelectedTab] = useState("all");
  const [signDialogOpen, setSignDialogOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<GovernanceDocument | null>(null);
  const [signerRole, setSignerRole] = useState("");
  const [documentVersion, setDocumentVersion] = useState("1.0");
  const [comments, setComments] = useState("");
  const [historyExpanded, setHistoryExpanded] = useState(false);
  const [draftDialogOpen, setDraftDialogOpen] = useState(false);
  const [draftDocType, setDraftDocType] = useState<string | null>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const { toast } = useToast();

  const {
    data: documentsData,
    isLoading: docsLoading,
    isError: isErrorDocs,
  } = useQuery<{ documents: GovernanceDocument[] }>({
    queryKey: ["/api/governance-signoffs/required"],
  });

  const {
    data: summary,
    isLoading: summaryLoading,
    isError: isErrorSummary,
  } = useQuery<GovernanceSummary>({
    queryKey: ["/api/governance-signoffs/summary"],
  });

  const { data: historyData } = useQuery<{ signoffs: SignoffHistoryEntry[] }>({
    queryKey: ["/api/governance-signoffs/history"],
    enabled: historyExpanded,
  });

  const {
    data: draftData,
    isLoading: draftLoading,
    isError: isErrorDraft,
  } = useQuery<{
    documentType: string;
    documentTitle: string;
    documentCategory: string;
    content: string;
  }>({
    queryKey: [`/api/governance-signoffs/documents/${draftDocType}/draft`],
    enabled: !!draftDocType && draftDialogOpen,
  });

  const signMutation = useMutation({
    mutationFn: (body: {
      documentType: string;
      documentCategory: string;
      documentTitle: string;
      documentVersion: string;
      signerRole: string;
      comments: string;
    }) => apiRequest("POST", "/api/governance-signoffs/sign", body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/governance-signoffs/required"] });
      queryClient.invalidateQueries({ queryKey: ["/api/governance-signoffs/summary"] });
      queryClient.invalidateQueries({ queryKey: ["/api/governance-signoffs/history"] });
      setSignDialogOpen(false);
      setSelectedDocument(null);
      setSignerRole("");
      setDocumentVersion("1.0");
      setComments("");
      toast({ title: "Document signed successfully" });
    },
    onError: () => {
      toast({ title: "Failed to sign document", variant: "destructive" });
    },
  });

  const handleOpenSignDialog = (doc: GovernanceDocument) => {
    setSelectedDocument(doc);
    setSignerRole(doc.requiredRole || "");
    setDocumentVersion("1.0");
    setComments("");
    setSignDialogOpen(true);
  };

  const handleSign = () => {
    if (!selectedDocument || !signerRole) return;
    signMutation.mutate({
      documentType: selectedDocument.documentType,
      documentCategory: selectedDocument.documentCategory,
      documentTitle: selectedDocument.documentTitle,
      documentVersion,
      signerRole,
      comments,
    });
  };

  const handleOpenDraftDialog = (docType: string) => {
    setDraftDocType(docType);
    setDraftDialogOpen(true);
  };

  const handleDownloadPdf = async (docType: string, docTitle: string) => {
    setIsDownloadingPdf(true);
    try {
      const response = await fetch(
        `/api/governance-signoffs/documents/${encodeURIComponent(docType)}/pdf`,
        {
          credentials: "include",
        },
      );
      if (!response.ok) throw new Error("PDF generation failed");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${docType}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast({
        title: "Download failed",
        description: "Could not generate PDF. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleDownloadHistoricalPdf = async (
    signoffId: number,
    docType: string,
    docVersion: string,
  ) => {
    try {
      const response = await fetch(`/api/governance-signoffs/history/${signoffId}/pdf`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("PDF generation failed");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${docType}-v${docVersion}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast({
        title: "Download failed",
        description: "Could not regenerate PDF. Please try again.",
        variant: "destructive",
      });
    }
  };

  const documents = documentsData?.documents || [];
  const filteredDocuments =
    selectedTab === "all" ? documents : documents.filter((d) => d.documentCategory === selectedTab);

  // SOC 2 readiness: combine core SOC 2, SOC 2 Evidence, and Monthly Records
  const soc2Categories = ["SOC 2", "SOC 2 Evidence", "Monthly Records", "Policy Reviews"];
  const soc2Docs = documents.filter((d) => soc2Categories.includes(d.documentCategory));
  const soc2Signed = soc2Docs.filter((d) => d.status === "signed").length;
  const soc2ReadinessPct =
    soc2Docs.length > 0 ? Math.round((soc2Signed / soc2Docs.length) * 100) : 0;

  const isLoading = docsLoading || summaryLoading;

  if (isLoading) {
    return (
      <div className="container mx-auto space-y-6" data-testid="loading-skeleton">
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {" "}
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>{" "}
        <Skeleton className="h-10 w-96" /> <Skeleton className="h-96" />{" "}
      </div>
    );
  }

  return (
    <div className="container mx-auto space-y-6">
      {" "}
      <PageBreadcrumb className="mb-4" />{" "}
      <div className="flex flex-col gap-2">
        {" "}
        <h1 className="text-2xl font-semibold" data-testid="page-title">
          Governance Sign-Off
        </h1>{" "}
        <p className="text-muted-foreground">Formal management approval</p>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {" "}
        <Card data-testid="card-total-documents">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Documents</CardTitle>{" "}
            <FileText className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="stat-total-documents">
              {" "}
              {summary?.totalRequired ?? 0}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-signed">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Signed</CardTitle>{" "}
            <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className="text-2xl font-bold text-green-600 dark:text-green-400"
              data-testid="stat-signed"
            >
              {" "}
              {summary?.signed ?? 0}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-pending">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Pending</CardTitle>{" "}
            <Clock className="h-4 w-4 text-red-600 dark:text-red-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className="text-2xl font-bold text-red-600 dark:text-red-400"
              data-testid="stat-pending"
            >
              {" "}
              {summary?.pending ?? 0}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-needs-renewal">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Needs Renewal</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className="text-2xl font-bold text-amber-600 dark:text-amber-400"
              data-testid="stat-needs-renewal"
            >
              {" "}
              {summary?.needsRenewal ?? 0}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-soc2-readiness">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">SOC 2 Readiness</CardTitle>{" "}
            <TrendingUp className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className="text-2xl font-bold text-cyan-600 dark:text-cyan-400"
              data-testid="stat-soc2-readiness"
            >
              {" "}
              {soc2ReadinessPct}%
            </div>{" "}
            <div className="mt-1 h-1.5 w-full rounded-full bg-muted overflow-hidden">
              {" "}
              <div
                className="h-full rounded-full bg-cyan-500 transition-all"
                style={{ width: `${soc2ReadinessPct}%` }}
              />{" "}
            </div>{" "}
            <p className="text-xs text-muted-foreground mt-1">
              {soc2Signed}/{soc2Docs.length} signed
            </p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        {" "}
        <TabsList data-testid="tabs-category-filter" className="flex-wrap h-auto gap-1">
          {" "}
          <TabsTrigger value="all" data-testid="tab-all">
            All
          </TabsTrigger>{" "}
          <TabsTrigger value="ISO 27001" data-testid="tab-iso27001">
            ISO 27001
          </TabsTrigger>{" "}
          <TabsTrigger value="ISO 27701" data-testid="tab-iso27701">
            ISO 27701
          </TabsTrigger>{" "}
          <TabsTrigger value="SOC 2" data-testid="tab-soc2">
            SOC 2 Policies
          </TabsTrigger>{" "}
          <TabsTrigger value="SOC 2 Evidence" data-testid="tab-soc2-evidence">
            SOC 2 Evidence
          </TabsTrigger>{" "}
          <TabsTrigger value="Monthly Records" data-testid="tab-monthly-records">
            {" "}
            <CalendarClock className="h-3 w-3 mr-1" /> Monthly Records
          </TabsTrigger>{" "}
          <TabsTrigger value="Policy Reviews" data-testid="tab-policy-reviews">
            Policy Reviews
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value={selectedTab} className="mt-4">
          {" "}
          <Card>
            {" "}
            <Table>
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead>Document Title</TableHead> <TableHead>Category</TableHead>{" "}
                  <TableHead>Required Approver</TableHead> <TableHead>Status</TableHead>{" "}
                  <TableHead>Last Signed</TableHead> <TableHead>Expires</TableHead>{" "}
                  <TableHead>Action</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {filteredDocuments.map((doc, index) => (
                  <TableRow
                    key={`${doc.documentType}-${index}`}
                    data-testid={`row-document-${index}`}
                  >
                    {" "}
                    <TableCell className="font-medium" data-testid={`text-doc-title-${index}`}>
                      {" "}
                      {doc.documentTitle}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        variant="outline"
                        className={CATEGORY_BADGE_STYLES[doc.documentCategory] || ""}
                        data-testid={`badge-category-${index}`}
                      >
                        {" "}
                        {doc.documentCategory}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-required-role-${index}`}>
                      {" "}
                      {doc.requiredRole}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge
                        variant="outline"
                        className={STATUS_BADGE_STYLES[doc.status] || ""}
                        data-testid={`badge-status-${index}`}
                      >
                        {" "}
                        {STATUS_LABELS[doc.status] || doc.status}
                      </Badge>{" "}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-last-signed-${index}`}>
                      {" "}
                      {doc.lastSignoff?.signedAt
                        ? new Date(doc.lastSignoff.signedAt).toLocaleDateString()
                        : "Never"}
                    </TableCell>{" "}
                    <TableCell data-testid={`text-expires-${index}`}>
                      {" "}
                      {doc.lastSignoff?.expiresAt
                        ? new Date(doc.lastSignoff.expiresAt).toLocaleDateString()
                        : "N/A"}
                    </TableCell>{" "}
                    <TableCell>
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        {doc.status === "signed" ? (
                          <span
                            className="flex items-center gap-1 text-green-600 dark:text-green-400 text-sm"
                            data-testid={`text-verified-${index}`}
                          >
                            {" "}
                            <ShieldCheck className="h-4 w-4" /> Verified
                          </span>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => handleOpenSignDialog(doc)}
                            data-testid={`button-sign-${index}`}
                          >
                            {" "}
                            <PenTool className="h-3 w-3 mr-1" /> Sign
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleOpenDraftDialog(doc.documentType)}
                          data-testid={`button-view-draft-${index}`}
                          title="View draft document"
                        >
                          {" "}
                          <Eye className="h-3 w-3" />{" "}
                        </Button>{" "}
                      </div>{" "}
                    </TableCell>{" "}
                  </TableRow>
                ))}
                {filteredDocuments.length === 0 && (
                  <TableRow>
                    {" "}
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      {" "}
                      No documents found for this category.
                    </TableCell>{" "}
                  </TableRow>
                )}
              </TableBody>{" "}
            </Table>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Card data-testid="card-signoff-history">
        {" "}
        <CardHeader
          className="flex flex-row items-center justify-between gap-2 space-y-0 cursor-pointer"
          onClick={() => setHistoryExpanded(!historyExpanded)}
          data-testid="button-toggle-history"
        >
          {" "}
          <div className="flex items-center gap-2">
            {" "}
            <History className="h-5 w-5 text-muted-foreground" />{" "}
            <CardTitle>Sign-Off History</CardTitle>{" "}
          </div>{" "}
          {historyExpanded ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          )}
        </CardHeader>{" "}
        {historyExpanded && (
          <CardContent>
            {" "}
            {historyData?.signoffs && historyData.signoffs.length > 0 ? (
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Document</TableHead> <TableHead>Category</TableHead>{" "}
                    <TableHead>Version</TableHead> <TableHead>Signed By</TableHead>{" "}
                    <TableHead>Signed At</TableHead> <TableHead>Comments</TableHead>{" "}
                    <TableHead></TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {historyData.signoffs.map((entry, idx) => (
                    <TableRow key={entry.id} data-testid={`row-history-${idx}`}>
                      {" "}
                      <TableCell className="font-medium" data-testid={`text-history-title-${idx}`}>
                        {" "}
                        {entry.documentTitle}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge
                          variant="outline"
                          className={CATEGORY_BADGE_STYLES[entry.documentCategory] || ""}
                          data-testid={`badge-history-category-${idx}`}
                        >
                          {" "}
                          {entry.documentCategory}
                        </Badge>{" "}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-history-version-${idx}`}>
                        {" "}
                        v{entry.documentVersion}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-history-signer-${idx}`}>
                        {" "}
                        {entry.signerRole}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-history-date-${idx}`}>
                        {" "}
                        {new Date(entry.signedAt).toLocaleDateString()}
                      </TableCell>{" "}
                      <TableCell
                        className="max-w-xs truncate"
                        data-testid={`text-history-comments-${idx}`}
                      >
                        {" "}
                        {entry.comments || "-"}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            handleDownloadHistoricalPdf(
                              entry.id,
                              entry.documentType,
                              entry.documentVersion,
                            )
                          }
                          title="Download PDF with current formatting"
                        >
                          {" "}
                          <Download className="h-3.5 w-3.5 mr-1" /> PDF
                        </Button>{" "}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                </TableBody>{" "}
              </Table>
            ) : (
              <p
                className="text-muted-foreground text-sm py-4 text-center"
                data-testid="text-no-history"
              >
                No sign-off history available.
              </p>
            )}
          </CardContent>
        )}
      </Card>{" "}
      <Dialog open={signDialogOpen} onOpenChange={setSignDialogOpen}>
        {" "}
        <DialogContent data-testid="dialog-sign-document">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Sign Document</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              {selectedDocument && (
                <>
                  {" "}
                  Sign <strong>{selectedDocument.documentTitle}</strong> (
                  {selectedDocument.documentCategory})
                </>
              )}
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4 py-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="signer-role">Signer Role</Label>{" "}
              <Select value={signerRole} onValueChange={setSignerRole}>
                {" "}
                <SelectTrigger data-testid="select-signer-role">
                  {" "}
                  <SelectValue placeholder="Select role" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {SIGNER_ROLES.map((role) => (
                    <SelectItem
                      key={role}
                      value={role}
                      data-testid={`option-role-${role.toLowerCase().replace(/\s/g, "-")}`}
                    >
                      {" "}
                      {role}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="document-version">Document Version</Label>{" "}
              <Input
                id="document-version"
                value={documentVersion}
                onChange={(e) => setDocumentVersion(e.target.value)}
                placeholder="1.0"
                data-testid="input-document-version"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="comments">Comments (optional)</Label>{" "}
              <Textarea
                id="comments"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Add any comments about this sign-off..."
                data-testid="textarea-comments"
              />{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setSignDialogOpen(false)}
              data-testid="button-cancel-sign"
            >
              {" "}
              Cancel
            </Button>{" "}
            <Button
              onClick={handleSign}
              disabled={!signerRole || signMutation.isPending}
              data-testid="button-confirm-sign"
            >
              {" "}
              <PenTool className="h-4 w-4 mr-2" />{" "}
              {signMutation.isPending ? "Signing..." : "Sign Document"}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      {/* Draft Document Preview Dialog */}
      <Dialog
        open={draftDialogOpen}
        onOpenChange={(open) => {
          setDraftDialogOpen(open);
          if (!open) setDraftDocType(null);
        }}
      >
        {" "}
        <DialogContent
          className="max-w-3xl max-h-[80vh] flex flex-col"
          data-testid="dialog-view-draft"
        >
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              <FileText className="h-5 w-5" /> {draftData?.documentTitle ?? "Document Draft"}
            </DialogTitle>{" "}
            <DialogDescription>
              {" "}
              {draftData?.documentCategory && (
                <Badge
                  variant="outline"
                  className={CATEGORY_BADGE_STYLES[draftData.documentCategory] || ""}
                >
                  {" "}
                  {draftData.documentCategory}
                </Badge>
              )}{" "}
              Draft — review content before signing
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="flex-1 overflow-y-auto mt-2 min-h-0">
            {" "}
            {draftLoading ? (
              <div className="space-y-2">
                {" "}
                <Skeleton className="h-4 w-full" /> <Skeleton className="h-4 w-5/6" />{" "}
                <Skeleton className="h-4 w-4/6" />{" "}
              </div>
            ) : draftData?.content ? (
              <div
                className="p-4 rounded-md border bg-background text-sm leading-relaxed"
                data-testid="text-draft-content"
              >
                {" "}
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({ children }) => (
                      <h1 className="text-lg font-bold text-foreground mt-4 mb-2 pb-1 border-b">
                        {children}
                      </h1>
                    ),
                    h2: ({ children }) => (
                      <h2 className="text-base font-semibold text-foreground mt-4 mb-2">
                        {children}
                      </h2>
                    ),
                    h3: ({ children }) => (
                      <h3 className="text-sm font-semibold text-foreground mt-3 mb-1">
                        {children}
                      </h3>
                    ),
                    h4: ({ children }) => (
                      <h4 className="text-sm font-medium text-foreground mt-2 mb-1">{children}</h4>
                    ),
                    p: ({ children }) => (
                      <p className="mb-2 text-sm text-foreground/90">{children}</p>
                    ),
                    ul: ({ children }) => (
                      <ul className="mb-2 ml-4 space-y-1 list-disc list-outside">{children}</ul>
                    ),
                    ol: ({ children }) => (
                      <ol className="mb-2 ml-4 space-y-1 list-decimal list-outside">{children}</ol>
                    ),
                    li: ({ children }) => (
                      <li className="text-sm text-foreground/90">{children}</li>
                    ),
                    strong: ({ children }) => (
                      <strong className="font-semibold text-foreground">{children}</strong>
                    ),
                    em: ({ children }) => <em className="italic text-foreground/80">{children}</em>,
                    code: ({ children }) => (
                      <code className="text-xs bg-muted px-1 py-0.5 rounded font-mono">
                        {children}
                      </code>
                    ),
                    blockquote: ({ children }) => (
                      <blockquote className="border-l-4 border-primary/30 pl-3 my-2 text-muted-foreground italic">
                        {children}
                      </blockquote>
                    ),
                    hr: () => <hr className="my-4 border-border" />,
                    table: ({ children }) => (
                      <div className="overflow-x-auto my-3">
                        {" "}
                        <table className="w-full border-collapse text-xs">{children}</table>{" "}
                      </div>
                    ),
                    thead: ({ children }) => <thead className="bg-muted">{children}</thead>,
                    th: ({ children }) => (
                      <th className="border border-border px-3 py-2 text-left font-semibold text-foreground">
                        {children}
                      </th>
                    ),
                    td: ({ children }) => (
                      <td className="border border-border px-3 py-2 text-foreground/90 align-top">
                        {children}
                      </td>
                    ),
                    tr: ({ children }) => <tr className="even:bg-muted/30">{children}</tr>,
                  }}
                >
                  {" "}
                  {draftData.content}
                </ReactMarkdown>{" "}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm py-4 text-center">
                No draft content available for this document type.
              </p>
            )}
          </div>{" "}
          <DialogFooter className="mt-4">
            {" "}
            <Button
              variant="outline"
              onClick={() => {
                setDraftDialogOpen(false);
                setDraftDocType(null);
              }}
              data-testid="button-close-draft"
            >
              {" "}
              <X className="h-4 w-4 mr-2" /> Close
            </Button>{" "}
            {draftData?.content && (
              <Button
                onClick={() => handleDownloadPdf(draftData.documentType, draftData.documentTitle)}
                disabled={isDownloadingPdf}
                data-testid="button-download-pdf"
              >
                {" "}
                <Download className="h-4 w-4 mr-2" />{" "}
                {isDownloadingPdf ? "Generating PDF..." : "Download PDF"}
              </Button>
            )}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
