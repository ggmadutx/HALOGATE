import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  Archive,
  Send,
  RefreshCw,
  Download,
  FileDown,
  Sparkles,
  Loader2,
  Trash2,
  Eye,
  Filter,
  Search,
  Calendar,
  Hash,
  Layers,
  PlayCircle,
  AlertCircle,
} from "lucide-react";
import { format } from "date-fns";
import {
  type ApprovalStatus,
  getApprovalBadgeVariant,
  getApprovalLabel,
} from "@shared/status-enums";

interface TemplateDocument {
  id: string;
  templateId: string;
  templateType: string;
  title: string;
  framework?: string;
  status: ApprovalStatus;
  totalWordCount: number;
  estimatedReadTime?: number;
  createdAt: string;
  updatedAt: string;
  reviewNotes?: string;
}

interface DocumentSection {
  id: number;
  sectionTitle: string;
  sectionOrder: number;
  content: string;
  wordCount: number;
  generatedAt: string;
}

interface DocumentDetail extends TemplateDocument {
  sections: DocumentSection[];
}

interface DocumentsResponse {
  documents: TemplateDocument[];
  count: number;
}

interface BulkJob {
  jobId: string;
  status: "pending" | "processing" | "completed" | "failed";
  progress: number;
  totalTemplates: number;
  completedTemplates: number;
  failedTemplates: number;
  startedAt: string;
  completedAt?: string;
}

const approvalStatusIconMap: Record<string, typeof FileText> = {
  draft: FileText,
  pending_review: Clock,
  approved: CheckCircle2,
  rejected: XCircle,
  archived: Archive,
};

function StatusBadge({ status }: { status: string }) {
  const statusValue = (status as ApprovalStatus) || "draft";
  const Icon = approvalStatusIconMap[status] || FileText;
  const variant = getApprovalBadgeVariant(statusValue);
  const label = getApprovalLabel(statusValue);
  return (
    <Badge variant={variant} className="gap-1" data-testid={`badge-status-${status}`}>
      {" "}
      <Icon className="h-3 w-3" /> {label}
    </Badge>
  );
}

function DocumentListSkeleton() {
  return (
    <div className="space-y-3">
      {" "}
      {[1, 2, 3, 4, 5].map((i) => (
        <Card key={i}>
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-start justify-between gap-4">
              {" "}
              <div className="flex-1 space-y-2">
                {" "}
                <Skeleton className="h-5 w-3/4" /> <Skeleton className="h-4 w-1/2" />{" "}
              </div>{" "}
              <Skeleton className="h-6 w-24" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      ))}
    </div>
  );
}

function DocumentDetailSkeleton() {
  return (
    <div className="space-y-4">
      {" "}
      <Skeleton className="h-8 w-3/4" /> <Skeleton className="h-4 w-1/2" />{" "}
      <div className="space-y-3 mt-6">
        {" "}
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>{" "}
    </div>
  );
}

export default function TemplateContentStudio() {
  const { toast } = useToast();
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectNotes, setRejectNotes] = useState("");
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [generateTemplateId, setGenerateTemplateId] = useState<string | null>(null);

  const {
    data: documentsResponse,
    isLoading: documentsLoading,
    isError: isErrorDocuments,
    error: documentsError,
  } = useQuery<DocumentsResponse>({
    queryKey: ["/api/template-library/documents"],
  });
  const documents = documentsResponse?.documents;

  const {
    data: selectedDocument,
    isLoading: documentLoading,
    isError: isErrorDocument,
  } = useQuery<DocumentDetail>({
    queryKey: ["/api/template-library/documents", selectedDocumentId],
    enabled: !!selectedDocumentId,
  });

  const {
    data: jobStatus,
    isLoading: jobLoading,
    isError: isErrorJob,
  } = useQuery<BulkJob>({
    queryKey: ["/api/template-library/documents/jobs", activeJobId],
    enabled: !!activeJobId,
    refetchInterval: activeJobId ? 2000 : false,
  });

  useEffect(() => {
    if (jobStatus?.status === "completed" || jobStatus?.status === "failed") {
      if (jobStatus.status === "completed") {
        toast({
          title: "Bulk Generation Complete",
          description: `generated${jobStatus.completedTemplates}templates`,
        });
      } else {
        toast({
          title: "Bulk Generation Failed",
          description: `${jobStatus.failedTemplates}templates failed to generate`,
          variant: "destructive",
        });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/template-library/documents"] });
      setActiveJobId(null);
    }
  }, [jobStatus, toast]);

  const generateMutation = useMutation({
    mutationFn: async (templateId: string) => {
      setGenerateTemplateId(templateId);
      const response = await apiRequest("POST", "/api/template-library/documents/generate", {
        templateId,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Content Generated",
        description: "Template content generated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/template-library/documents"] });
      setGenerateTemplateId(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Generation Failed",
        description: error.message,
        variant: "destructive",
      });
      setGenerateTemplateId(null);
    },
  });

  const bulkGenerateMutation = useMutation({
    mutationFn: async ({ skipExisting = false }: { skipExisting?: boolean } = {}) => {
      const response = await apiRequest("POST", "/api/template-library/documents/generate-bulk", {
        skipExisting,
      });
      return response.json();
    },
    onSuccess: (data: { jobId: string | null; message?: string; remaining?: number }) => {
      if (data.jobId) {
        setActiveJobId(data.jobId);
        toast({
          title: "Bulk Generation Started",
          description: `${data.remaining ?? "All"}templates are being generated in the`,
        });
      } else {
        toast({
          title: "Generation Complete",
          description: data.message || "All templates have already been generated.",
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Bulk Generation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({
      documentId,
      status,
      reviewNotes,
    }: {
      documentId: string;
      status: string;
      reviewNotes?: string;
    }) => {
      const response = await apiRequest(
        "PATCH",
        `/api/template-library/documents/${documentId}/status`,
        { status, reviewNotes },
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Status Updated",
        description: "Document status updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/template-library/documents"] });
      queryClient.invalidateQueries({
        queryKey: ["/api/template-library/documents", selectedDocumentId],
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const regenerateSectionMutation = useMutation({
    mutationFn: async ({ documentId, sectionId }: { documentId: string; sectionId: number }) => {
      const response = await apiRequest(
        "POST",
        `/api/template-library/documents/${documentId}/sections/${sectionId}/regenerate`,
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Section Regenerated",
        description: "Section content has been regenerated successfully.",
      });
      queryClient.invalidateQueries({
        queryKey: ["/api/template-library/documents", selectedDocumentId],
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Regeneration Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (documentId: string) => {
      await apiRequest("DELETE", `/api/template-library/documents/${documentId}`);
    },
    onSuccess: () => {
      toast({
        title: "Document Deleted",
        description: "Document deleted successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/template-library/documents"] });
      setSelectedDocumentId(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Delete Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleExport = async (documentId: string, format: "docx" | "pdf") => {
    try {
      const response = await fetch(
        `/api/template-library/documents/${documentId}/export/${format}`,
        {
          credentials: "include",
        },
      );
      if (!response.ok) throw new Error("Export failed");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `document-${documentId}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast({
        title: "Export Successful",
        description: `Document exported as${format.toUpperCase()}`,
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export document.",
        variant: "destructive",
      });
    }
  };

  const handleReject = () => {
    if (selectedDocumentId) {
      updateStatusMutation.mutate({
        documentId: selectedDocumentId,
        status: "rejected",
        reviewNotes: rejectNotes,
      });
      setRejectDialogOpen(false);
      setRejectNotes("");
    }
  };

  const filteredDocuments = documents?.filter((doc) => {
    if (statusFilter !== "all" && doc.status !== statusFilter) return false;
    if (typeFilter !== "all" && doc.templateType !== typeFilter) return false;
    if (searchQuery && !doc.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const templateTypes = Array.from(new Set(documents?.map((d) => d.templateType) || []));

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold" data-testid="heading-template-content-studio">
            {" "}
            Template Content Studio
          </h1>{" "}
          <p className="text-muted-foreground mt-1">
            Review, approve, and manage AI-generated template
          </p>{" "}
        </div>{" "}
        <div className="flex items-center gap-2 flex-wrap">
          {" "}
          <Button
            onClick={() => bulkGenerateMutation.mutate({ skipExisting: true })}
            disabled={bulkGenerateMutation.isPending || !!activeJobId}
            data-testid="button-resume-generation"
          >
            {" "}
            {bulkGenerateMutation.isPending || activeJobId ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <PlayCircle className="h-4 w-4 mr-2" />
            )}
            Resume Generation
          </Button>{" "}
          <Button
            variant="outline"
            onClick={() => bulkGenerateMutation.mutate({ skipExisting: false })}
            disabled={bulkGenerateMutation.isPending || !!activeJobId}
            data-testid="button-generate-all"
          >
            {" "}
            {bulkGenerateMutation.isPending || activeJobId ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 mr-2" />
            )}
            Regenerate All
          </Button>{" "}
        </div>{" "}
      </div>{" "}
      {activeJobId && jobStatus && (
        <Card data-testid="card-bulk-progress">
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardTitle className="text-lg flex items-center gap-2">
              {" "}
              <PlayCircle className="h-5 w-5 text-primary" /> Bulk Generation in Progress
            </CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="space-y-3">
              {" "}
              <Progress value={jobStatus.progress} className="h-2" />{" "}
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                {" "}
                <span>
                  {" "}
                  {jobStatus.completedTemplates} of {jobStatus.totalTemplates} templates completed
                </span>{" "}
                <span>{(jobStatus.progress ?? 0).toFixed(0)}%</span>{" "}
              </div>{" "}
              {jobStatus.failedTemplates > 0 && (
                <div className="flex items-center gap-2 text-sm text-destructive">
                  {" "}
                  <AlertCircle className="h-4 w-4" /> {jobStatus.failedTemplates} templates failed
                </div>
              )}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {" "}
        <div className="lg:col-span-1">
          {" "}
          <Card>
            {" "}
            <CardHeader className="pb-3">
              {" "}
              <CardTitle className="text-lg flex items-center gap-2">
                {" "}
                <Layers className="h-5 w-5" /> Documents
              </CardTitle>{" "}
              <CardDescription> {filteredDocuments?.length || 0} documents</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="space-y-3">
                {" "}
                <div className="relative">
                  {" "}
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
                  <Input
                    placeholder="Search documents..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                    data-testid="input-search-documents"
                  />{" "}
                </div>{" "}
                <div className="flex gap-2">
                  {" "}
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    {" "}
                    <SelectTrigger className="flex-1" data-testid="select-status-filter">
                      {" "}
                      <Filter className="h-4 w-4 mr-2" /> <SelectValue placeholder="Status" />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="all">All Status</SelectItem>{" "}
                      <SelectItem value="draft">Draft</SelectItem>{" "}
                      <SelectItem value="pending_review">Pending Review</SelectItem>{" "}
                      <SelectItem value="approved">Approved</SelectItem>{" "}
                      <SelectItem value="rejected">Rejected</SelectItem>{" "}
                      <SelectItem value="archived">Archived</SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    {" "}
                    <SelectTrigger className="flex-1" data-testid="select-type-filter">
                      {" "}
                      <SelectValue placeholder="Type" />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="all">All Types</SelectItem>{" "}
                      {templateTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {" "}
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
              </div>{" "}
              <ScrollArea className="h-[500px]">
                {" "}
                {documentsLoading ? (
                  <DocumentListSkeleton />
                ) : documentsError ? (
                  <div className="text-center py-8 text-muted-foreground">
                    {" "}
                    <AlertCircle className="h-8 w-8 mx-auto mb-2" />{" "}
                    <p>Failed to load documents</p>{" "}
                  </div>
                ) : filteredDocuments?.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    {" "}
                    <FileText className="h-8 w-8 mx-auto mb-2" /> <p>No documents found</p>{" "}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {" "}
                    {filteredDocuments?.map((doc) => (
                      <Card
                        key={doc.id}
                        className={`cursor-pointer transition-colors ${
                          selectedDocumentId === doc.id ? "ring-2 ring-primary" : "hover-elevate"
                        }`}
                        onClick={() => setSelectedDocumentId(doc.id)}
                        data-testid={`card-document-${doc.id}`}
                      >
                        {" "}
                        <CardContent className="p-3">
                          {" "}
                          <div className="flex items-start justify-between gap-2">
                            {" "}
                            <div className="flex-1 min-w-0">
                              {" "}
                              <h4 className="font-medium text-sm truncate">{doc.title}</h4>{" "}
                              <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                {" "}
                                {doc.framework && <span className="truncate">{doc.framework}</span>}
                                <span className="flex items-center gap-1">
                                  {" "}
                                  <Hash className="h-3 w-3" />{" "}
                                  {(doc.totalWordCount || 0).toLocaleString()} words
                                </span>{" "}
                              </div>{" "}
                            </div>{" "}
                            <StatusBadge status={doc.status} />{" "}
                          </div>{" "}
                          <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                            {" "}
                            <Calendar className="h-3 w-3" />{" "}
                            {doc.createdAt ? format(new Date(doc.createdAt), "MMM d, yyyy") : "N/A"}
                          </div>{" "}
                        </CardContent>{" "}
                      </Card>
                    ))}
                  </div>
                )}
              </ScrollArea>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
        <div className="lg:col-span-2">
          {" "}
          {selectedDocumentId ? (
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  {" "}
                  <div className="flex-1 min-w-0">
                    {" "}
                    {documentLoading ? (
                      <Skeleton className="h-7 w-3/4" />
                    ) : (
                      <>
                        {" "}
                        <CardTitle className="text-xl" data-testid="text-document-title">
                          {" "}
                          {selectedDocument?.title}
                        </CardTitle>{" "}
                        <CardDescription className="mt-1">
                          {" "}
                          {selectedDocument?.framework && (
                            <span className="mr-3">{selectedDocument.framework}</span>
                          )}
                          <span>{selectedDocument?.templateType}</span>{" "}
                        </CardDescription>{" "}
                      </>
                    )}
                  </div>{" "}
                  {selectedDocument && <StatusBadge status={selectedDocument.status} />}
                </div>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                {documentLoading ? (
                  <DocumentDetailSkeleton />
                ) : selectedDocument ? (
                  <Tabs defaultValue="content" className="space-y-4">
                    {" "}
                    <TabsList>
                      {" "}
                      <TabsTrigger value="content" data-testid="tab-content">
                        {" "}
                        <FileText className="h-4 w-4 mr-2" /> Content
                      </TabsTrigger>{" "}
                      <TabsTrigger value="actions" data-testid="tab-actions">
                        {" "}
                        <Sparkles className="h-4 w-4 mr-2" /> Actions
                      </TabsTrigger>{" "}
                    </TabsList>{" "}
                    <TabsContent value="content" className="space-y-4">
                      {" "}
                      <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground pb-2 border-b">
                        {" "}
                        <span> {selectedDocument.sections?.length || 0} sections</span>{" "}
                        <span>
                          {" "}
                          {(selectedDocument.totalWordCount || 0).toLocaleString()} total words
                        </span>{" "}
                      </div>{" "}
                      <ScrollArea className="h-[400px]">
                        {" "}
                        <Accordion type="multiple" className="space-y-2">
                          {" "}
                          {selectedDocument.sections?.map((section) => (
                            <AccordionItem
                              key={section.id}
                              value={`section-${section.id}`}
                              className="border rounded-md px-4"
                              data-testid={`accordion-section-${section.id}`}
                            >
                              {" "}
                              <AccordionTrigger className="text-sm font-medium">
                                {" "}
                                <div className="flex items-center justify-between w-full mr-2">
                                  {" "}
                                  <span>{section.sectionTitle}</span>{" "}
                                  <Badge variant="secondary" className="text-xs">
                                    {" "}
                                    {(section.wordCount || 0).toLocaleString()} words
                                  </Badge>{" "}
                                </div>{" "}
                              </AccordionTrigger>{" "}
                              <AccordionContent>
                                {" "}
                                <div className="space-y-3">
                                  {" "}
                                  <div className="prose prose-sm max-w-none dark:prose-invert">
                                    {" "}
                                    <div className="whitespace-pre-wrap text-sm">
                                      {" "}
                                      {section.content}
                                    </div>{" "}
                                  </div>{" "}
                                  <div className="flex items-center justify-between pt-2 border-t">
                                    {" "}
                                    <span className="text-xs text-muted-foreground">
                                      {" "}
                                      Generated:{" "}
                                      {section.generatedAt
                                        ? format(
                                            new Date(section.generatedAt),
                                            "MMM d, yyyy h:mm a",
                                          )
                                        : "N/A"}
                                    </span>{" "}
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() =>
                                        regenerateSectionMutation.mutate({
                                          documentId: selectedDocument.id,
                                          sectionId: section.id,
                                        })
                                      }
                                      disabled={regenerateSectionMutation.isPending}
                                      data-testid={`button-regenerate-section-${section.id}`}
                                    >
                                      {" "}
                                      {regenerateSectionMutation.isPending ? (
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                      ) : (
                                        <RefreshCw className="h-4 w-4 mr-2" />
                                      )}
                                      Regenerate
                                    </Button>{" "}
                                  </div>{" "}
                                </div>{" "}
                              </AccordionContent>{" "}
                            </AccordionItem>
                          ))}
                        </Accordion>{" "}
                      </ScrollArea>{" "}
                    </TabsContent>{" "}
                    <TabsContent value="actions" className="space-y-6">
                      {" "}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {" "}
                        <Card>
                          {" "}
                          <CardHeader className="pb-2">
                            {" "}
                            <CardTitle className="text-sm font-medium">
                              {" "}
                              Approval Workflow
                            </CardTitle>{" "}
                          </CardHeader>{" "}
                          <CardContent className="space-y-2">
                            {" "}
                            {(selectedDocument.status === "draft" ||
                              selectedDocument.status === "pending_review") && (
                              <>
                                {" "}
                                <Button
                                  className="w-full"
                                  onClick={() =>
                                    updateStatusMutation.mutate({
                                      documentId: selectedDocument.id,
                                      status: "approved",
                                    })
                                  }
                                  disabled={updateStatusMutation.isPending}
                                  data-testid="button-approve"
                                >
                                  {" "}
                                  <CheckCircle2 className="h-4 w-4 mr-2" /> Approve
                                </Button>{" "}
                                <Button
                                  variant="destructive"
                                  className="w-full"
                                  onClick={() => setRejectDialogOpen(true)}
                                  disabled={updateStatusMutation.isPending}
                                  data-testid="button-reject"
                                >
                                  {" "}
                                  <XCircle className="h-4 w-4 mr-2" /> Reject
                                </Button>{" "}
                              </>
                            )}
                            {selectedDocument.status === "rejected" && (
                              <Button
                                className="w-full"
                                onClick={() =>
                                  updateStatusMutation.mutate({
                                    documentId: selectedDocument.id,
                                    status: "draft",
                                  })
                                }
                                disabled={updateStatusMutation.isPending}
                                data-testid="button-revert-to-draft"
                              >
                                {" "}
                                <RefreshCw className="h-4 w-4 mr-2" /> Revert to Draft
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              className="w-full"
                              onClick={() =>
                                updateStatusMutation.mutate({
                                  documentId: selectedDocument.id,
                                  status: "archived",
                                })
                              }
                              disabled={
                                updateStatusMutation.isPending ||
                                selectedDocument.status === "archived"
                              }
                              data-testid="button-archive"
                            >
                              {" "}
                              <Archive className="h-4 w-4 mr-2" /> Archive
                            </Button>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                        <Card>
                          {" "}
                          <CardHeader className="pb-2">
                            {" "}
                            <CardTitle className="text-sm font-medium">
                              {" "}
                              Export Options
                            </CardTitle>{" "}
                          </CardHeader>{" "}
                          <CardContent className="space-y-2">
                            {" "}
                            <Button
                              variant="outline"
                              className="w-full"
                              onClick={() => handleExport(selectedDocument.id, "docx")}
                              data-testid="button-export-docx"
                            >
                              {" "}
                              <FileDown className="h-4 w-4 mr-2" /> Export to DOCX
                            </Button>{" "}
                            <Button
                              variant="outline"
                              className="w-full"
                              onClick={() => handleExport(selectedDocument.id, "pdf")}
                              data-testid="button-export-pdf"
                            >
                              {" "}
                              <Download className="h-4 w-4 mr-2" /> Export to PDF
                            </Button>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                        <Card>
                          {" "}
                          <CardHeader className="pb-2">
                            {" "}
                            <CardTitle className="text-sm font-medium">
                              {" "}
                              Content Generation
                            </CardTitle>{" "}
                          </CardHeader>{" "}
                          <CardContent>
                            {" "}
                            <Button
                              className="w-full"
                              onClick={() => generateMutation.mutate(selectedDocument.templateId)}
                              disabled={
                                generateMutation.isPending &&
                                generateTemplateId === selectedDocument.templateId
                              }
                              data-testid="button-generate-content"
                            >
                              {" "}
                              {generateMutation.isPending &&
                              generateTemplateId === selectedDocument.templateId ? (
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              ) : (
                                <Sparkles className="h-4 w-4 mr-2" />
                              )}
                              Generate Content
                            </Button>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                        <Card>
                          {" "}
                          <CardHeader className="pb-2">
                            {" "}
                            <CardTitle className="text-sm font-medium text-destructive">
                              {" "}
                              Danger Zone
                            </CardTitle>{" "}
                          </CardHeader>{" "}
                          <CardContent>
                            {" "}
                            <Button
                              variant="destructive"
                              className="w-full"
                              onClick={() => deleteMutation.mutate(selectedDocument.id)}
                              disabled={deleteMutation.isPending}
                              data-testid="button-delete-document"
                            >
                              {" "}
                              {deleteMutation.isPending ? (
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4 mr-2" />
                              )}
                              Delete Document
                            </Button>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                      </div>{" "}
                      {selectedDocument.reviewNotes && (
                        <Card>
                          {" "}
                          <CardHeader className="pb-2">
                            {" "}
                            <CardTitle className="text-sm font-medium">
                              {" "}
                              Review Notes
                            </CardTitle>{" "}
                          </CardHeader>{" "}
                          <CardContent>
                            {" "}
                            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                              {" "}
                              {selectedDocument.reviewNotes}
                            </p>{" "}
                          </CardContent>{" "}
                        </Card>
                      )}
                    </TabsContent>{" "}
                  </Tabs>
                ) : null}
              </CardContent>{" "}
            </Card>
          ) : (
            <Card className="h-[600px] flex items-center justify-center">
              {" "}
              <div className="text-center text-muted-foreground">
                {" "}
                <Eye className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                <h3 className="text-lg font-medium">Select a Document</h3>{" "}
                <p className="text-sm mt-1">
                  {" "}
                  Choose a document from the list to view details
                </p>{" "}
              </div>{" "}
            </Card>
          )}
        </div>{" "}
      </div>{" "}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        {" "}
        <DialogContent>
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Reject Document</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Provide notes explaining why this document is being rejected.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="reject-notes">Review Notes</Label>{" "}
              <Textarea
                id="reject-notes"
                placeholder="Enter your feedback..."
                value={rejectNotes}
                onChange={(e) => setRejectNotes(e.target.value)}
                rows={4}
                data-testid="textarea-reject-notes"
              />{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter>
            {" "}
            <Button
              variant="outline"
              onClick={() => setRejectDialogOpen(false)}
              data-testid="button-cancel-reject"
            >
              {" "}
              Cancel
            </Button>{" "}
            <Button
              variant="destructive"
              onClick={handleReject}
              data-testid="button-confirm-reject"
            >
              {" "}
              Reject Document
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
