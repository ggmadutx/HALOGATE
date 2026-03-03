import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import {
  FileText,
  Shield,
  AlertTriangle,
  CheckCircle,
  Search,
  Plus,
  RefreshCw,
  Play,
  XCircle,
  Scale,
  Eye,
} from "lucide-react";
import { format } from "date-fns";
import type { RegulatoryDocument, PiiLeakScan } from "@shared/schema";
import { z } from "zod";
import {
  type RegulatoryDocumentType,
  type DocumentReviewStatus,
  type SeverityLevel,
  getRegulatoryDocumentTypeBadgeVariant,
  getDocumentReviewBadgeVariant,
  getSeverityBadgeVariant,
  getRegulatoryDocumentTypeLabel,
  getDocumentReviewLabel,
  getSeverityLabel,
} from "@shared/status-enums";

const regulatoryDocFormSchema = z.object({
  documentType: z.string().min(1, "Type is required"),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  targetRegulator: z.string().optional(),
  complianceFramework: z.string().optional(),
  content: z.string().optional(),
});

type RegulatoryDocFormData = z.infer<typeof regulatoryDocFormSchema>;

export default function RegulatoryDefense() {
  const [isDocDialogOpen, setIsDocDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: regulatoryDocs, isLoading: docsLoading } = useQuery<RegulatoryDocument[]>({
    queryKey: ["/api/regulatory-documents"],
  });

  const { data: piiLeakScans, isLoading: scansLoading } = useQuery<PiiLeakScan[]>({
    queryKey: ["/api/pii-leak-scans"],
  });

  const docForm = useForm<RegulatoryDocFormData>({
    resolver: zodResolver(regulatoryDocFormSchema),
    defaultValues: {
      documentType: "position_paper",
      title: "",
      description: "",
      targetRegulator: "",
      complianceFramework: "",
      content: "",
    },
  });

  const createDocMutation = useMutation({
    mutationFn: async (data: RegulatoryDocFormData) => {
      return apiRequest("POST", "/api/regulatory-documents", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/regulatory-documents"] });
      setIsDocDialogOpen(false);
      docForm.reset();
      toast({ title: "Document Created", description: "Regulatory document has been added." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create document.", variant: "destructive" });
    },
  });

  const runPiiScanMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/pii-leak-scans/run", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pii-leak-scans"] });
      toast({ title: "Scan Complete", description: "PII leak scan has been executed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to run scan.", variant: "destructive" });
    },
  });

  const resolvePiiLeakMutation = useMutation({
    mutationFn: async ({ id, remediationNotes }: { id: string; remediationNotes: string }) => {
      return apiRequest("PATCH", `/api/pii-leak-scans/${id}/resolve`, { remediationNotes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pii-leak-scans"] });
      toast({ title: "Leak Resolved", description: "PII leak has been marked as resolved." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to resolve leak.", variant: "destructive" });
    },
  });

  const updateDocStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return apiRequest("PATCH", `/api/regulatory-documents/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/regulatory-documents"] });
      toast({ title: "Status Updated", description: "Document status has been updated." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update status.", variant: "destructive" });
    },
  });

  const unresolvedLeaks = piiLeakScans?.filter(s => !s.isResolved) || [];
  const approvedDocs = regulatoryDocs?.filter(d => d.status === "approved" || d.status === "submitted") || [];

  const isLoading = docsLoading || scansLoading;

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">Regulatory Defense Center</h1>
          <p className="text-muted-foreground">
            Position papers, legal arguments, and PII leak detection (Folder 13 & 16)
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Defense Documents</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="text-docs-count">{regulatoryDocs?.length || 0}</div>
            <p className="text-xs text-muted-foreground">Position papers & responses</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved/Submitted</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="text-approved-count">{approvedDocs.length}</div>
            <p className="text-xs text-muted-foreground">Ready for regulators</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">PII Scans Run</CardTitle>
            <Search className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="text-scans-count">{piiLeakScans?.length || 0}</div>
            <p className="text-xs text-muted-foreground">Tables checked for leaks</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unresolved Leaks</CardTitle>
            {unresolvedLeaks.length > 0 ? (
              <AlertTriangle className="h-4 w-4 text-red-500" />
            ) : (
              <Shield className="h-4 w-4 text-green-500" />
            )}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="text-leaks-count">{unresolvedLeaks.length}</div>
            <p className="text-xs text-muted-foreground">
              {unresolvedLeaks.length === 0 ? "All clear" : "Require remediation"}
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="documents" className="w-full">
        <TabsList>
          <TabsTrigger value="documents" data-testid="tab-documents">Regulatory Documents</TabsTrigger>
          <TabsTrigger value="pii-scanner" data-testid="tab-pii-scanner">PII Leak Scanner</TabsTrigger>
        </TabsList>

        <TabsContent value="documents" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <CardTitle>Regulatory Position Papers</CardTitle>
                  <CardDescription>
                    Legal and technical defense documents for regulatory inquiries
                  </CardDescription>
                </div>
                <Dialog open={isDocDialogOpen} onOpenChange={setIsDocDialogOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-add-document">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Document
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>Create Regulatory Document</DialogTitle>
                      <DialogDescription>
                        Add a position paper, legal analysis, or audit response
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...docForm}>
                      <form onSubmit={docForm.handleSubmit((data) => createDocMutation.mutate(data))} className="space-y-4">
                        <FormField
                          control={docForm.control}
                          name="documentType"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Document Type</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-doc-type">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {Object.entries(documentTypeConfig).map(([key, config]) => (
                                    <SelectItem key={key} value={key}>{config.label}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={docForm.control}
                          name="title"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Title</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="e.g., GDPR Article 17 Compliance Position" data-testid="input-doc-title" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={docForm.control}
                          name="targetRegulator"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Target Regulator</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-regulator">
                                    <SelectValue placeholder="Select regulator" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="SEC">SEC</SelectItem>
                                  <SelectItem value="FTC">FTC</SelectItem>
                                  <SelectItem value="GDPR_DPA">GDPR DPA</SelectItem>
                                  <SelectItem value="State_AG">State Attorney General</SelectItem>
                                  <SelectItem value="CFTC">CFTC</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={docForm.control}
                          name="complianceFramework"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Compliance Framework</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-framework">
                                    <SelectValue placeholder="Select framework" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="gdpr">GDPR</SelectItem>
                                  <SelectItem value="ccpa">CCPA</SelectItem>
                                  <SelectItem value="soc2">SOC 2 Type II</SelectItem>
                                  <SelectItem value="iso27701">ISO 27701</SelectItem>
                                  <SelectItem value="bipa">BIPA</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={docForm.control}
                          name="description"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Description</FormLabel>
                              <FormControl>
                                <Textarea {...field} placeholder="Summary of the document purpose..." data-testid="input-doc-description" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="flex justify-end gap-2">
                          <Button type="button" variant="outline" onClick={() => setIsDocDialogOpen(false)}>
                            Cancel
                          </Button>
                          <Button type="submit" disabled={createDocMutation.isPending} data-testid="button-submit-document">
                            {createDocMutation.isPending && <RefreshCw className="h-4 w-4 animate-spin mr-2" />}
                            Create Document
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {!regulatoryDocs || regulatoryDocs.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Scale className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No regulatory documents created yet.</p>
                  <p className="text-sm">Click "Add Document" to create your first defense document.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {regulatoryDocs.map((doc) => {
                    const docType = (doc.documentType as RegulatoryDocumentType) || "position_paper";
                    const docStatus = (doc.status as DocumentReviewStatus) || "draft";
                    const typeVariant = getRegulatoryDocumentTypeBadgeVariant(docType);
                    const typeLabel = getRegulatoryDocumentTypeLabel(docType);
                    const statusVariant = getDocumentReviewBadgeVariant(docStatus);
                    const statusLabel = getDocumentReviewLabel(docStatus);
                    return (
                      <div
                        key={doc.id}
                        className="p-4 border rounded-md"
                        data-testid={`row-document-${doc.id}`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <Badge variant={typeVariant}>{typeLabel}</Badge>
                              <Badge variant={statusVariant}>{statusLabel}</Badge>
                              {doc.targetRegulator && (
                                <Badge variant="outline">{doc.targetRegulator}</Badge>
                              )}
                            </div>
                            <div className="font-medium">{doc.title}</div>
                            {doc.description && (
                              <p className="text-sm text-muted-foreground mt-1">{doc.description}</p>
                            )}
                            <div className="text-xs text-muted-foreground mt-2">
                              Created: {doc.createdAt && format(new Date(doc.createdAt), "MMM d, yyyy")}
                              {doc.complianceFramework && <span className="ml-2">Framework: {doc.complianceFramework.toUpperCase()}</span>}
                            </div>
                          </div>
                          <Select
                            value={doc.status || "draft"}
                            onValueChange={(value) => updateDocStatusMutation.mutate({ id: doc.id, status: value })}
                          >
                            <SelectTrigger className="w-36" data-testid={`select-doc-status-${doc.id}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.entries(statusConfig).map(([key, config]) => (
                                <SelectItem key={key} value={key}>{config.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pii-scanner" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <CardTitle>PII Leak Scanner</CardTitle>
                  <CardDescription>
                    Scan database tables for accidental PII exposure (email, SSN, credit cards)
                  </CardDescription>
                </div>
                <Button
                  onClick={() => runPiiScanMutation.mutate()}
                  disabled={runPiiScanMutation.isPending}
                  data-testid="button-run-pii-scan"
                >
                  {runPiiScanMutation.isPending ? (
                    <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Play className="h-4 w-4 mr-2" />
                  )}
                  Run PII Scan
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {!piiLeakScans || piiLeakScans.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No PII leak scans have been run.</p>
                  <p className="text-sm">Click "Run PII Scan" to check for accidental PII in non-PII tables.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {piiLeakScans.map((scan) => {
                    const severity = (scan.severity as SeverityLevel) || "low";
                    const severityVariant = getSeverityBadgeVariant(severity);
                    const severityLabel = getSeverityLabel(severity);
                    return (
                      <div
                        key={scan.id}
                        className={`flex flex-wrap items-center justify-between gap-4 p-4 border rounded-md ${
                          !scan.isResolved && (scan.matchCount || 0) > 0
                            ? "border-red-500/50 bg-red-50/50 dark:bg-red-900/10"
                            : ""
                        }`}
                        data-testid={`row-scan-${scan.id}`}
                      >
                        <div className="flex items-center gap-4">
                          {scan.isResolved ? (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          ) : (scan.matchCount || 0) > 0 ? (
                            <XCircle className="h-5 w-5 text-red-500" />
                          ) : (
                            <Shield className="h-5 w-5 text-green-500" />
                          )}
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono font-medium">{scan.tableName}</span>
                              <Badge variant="outline" className="text-xs">{scan.piiType}</Badge>
                              <Badge variant={severityVariant}>{severityLabel}</Badge>
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {scan.matchCount || 0} matches found
                              {scan.isResolved && scan.resolvedAt && (
                                <span className="ml-2 text-green-600">
                                  Resolved: {format(new Date(scan.resolvedAt), "MMM d, yyyy")}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {!scan.isResolved && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => resolvePiiLeakMutation.mutate({ id: scan.id, remediationNotes: "Verified clean" })}
                              disabled={resolvePiiLeakMutation.isPending}
                              data-testid={`button-resolve-${scan.id}`}
                            >
                              Mark Resolved
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
