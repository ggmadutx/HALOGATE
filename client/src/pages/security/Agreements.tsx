import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient as qc } from "@/lib/queryClient";
import {
  FileSignature,
  Send,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Plus,
  Trash2,
  RefreshCw,
  MoreHorizontal,
  Eye,
} from "lucide-react";
import { format } from "date-fns";

interface Signatory {
  name: string;
  email: string;
  role: string;
  status?: string;
  signedAt?: string | null;
}

interface AgreementRequest {
  id: string;
  documentName: string;
  documentType: string;
  status: string;
  provider: string;
  signatories: Signatory[];
  createdAt: string;
  expiresAt?: string | null;
}

interface AgreementsResponse {
  requests: AgreementRequest[];
  mock: boolean;
}

const sendFormSchema = z.object({
  documentName: z.string().min(1, "Document name is required"),
  documentType: z.string().min(1, "Document type is required"),
  documentContent: z.string().min(1, "Document content is required"),
  signatories: z.array(z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Valid email is required"),
    role: z.string().min(1, "Role is required"),
    order: z.number().min(1),
  })).min(1, "At least one signatory is required"),
  expiresInDays: z.number().min(1).max(365),
});

type SendFormValues = z.infer<typeof sendFormSchema>;

const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  service_agreement: "Service Agreement",
  dpa: "DPA",
  nda: "NDA",
  onboarding_agreement: "Onboarding",
  custom: "Custom",
};

function getStatusBadge(status: string) {
  switch (status) {
    case "draft":
      return <Badge variant="secondary">{status}</Badge>;
    case "pending":
      return <Badge variant="outline" className="text-amber-600 dark:text-amber-400">{status}</Badge>;
    case "partially_signed":
      return <Badge variant="outline" className="text-blue-600 dark:text-blue-400">partially signed</Badge>;
    case "executed":
      return <Badge variant="success">executed</Badge>;
    case "declined":
      return <Badge variant="destructive">declined</Badge>;
    case "expired":
      return <Badge variant="secondary" className="text-muted-foreground">expired</Badge>;
    case "voided":
      return <Badge variant="secondary">voided</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

function getDocTypeBadge(docType: string) {
  return <Badge variant="outline">{DOCUMENT_TYPE_LABELS[docType] || docType}</Badge>;
}

function getProviderBadge(provider: string) {
  if (provider === "signnow" || provider === "signNow") {
    return <Badge variant="secondary">signNow</Badge>;
  }
  return <Badge variant="secondary">Internal</Badge>;
}

function getSignatoryStatusIcon(status?: string) {
  switch (status) {
    case "signed":
      return <CheckCircle2 className="h-3 w-3 text-green-500" />;
    case "declined":
      return <XCircle className="h-3 w-3 text-destructive" />;
    case "pending":
      return <Clock className="h-3 w-3 text-amber-500" />;
    default:
      return <Clock className="h-3 w-3 text-muted-foreground" />;
  }
}

export default function Agreements() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSendDialogOpen, setIsSendDialogOpen] = useState(false);

  const { data, isLoading } = useQuery<AgreementsResponse>({
    queryKey: ["/api/esign/signnow/requests"],
  });

  const requests = data?.requests ?? [];
  const isMock = data?.mock ?? false;

  const totalCount = requests.length;
  const pendingCount = requests.filter(r => r.status === "pending" || r.status === "partially_signed").length;
  const executedCount = requests.filter(r => r.status === "executed").length;
  const expiredDeclinedCount = requests.filter(r => r.status === "expired" || r.status === "declined" || r.status === "voided").length;

  const form = useForm<SendFormValues>({
    resolver: zodResolver(sendFormSchema),
    defaultValues: {
      documentName: "",
      documentType: "",
      documentContent: "",
      signatories: [{ name: "", email: "", role: "customer", order: 1 }],
      expiresInDays: 30,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "signatories",
  });

  const sendMutation = useMutation({
    mutationFn: async (values: SendFormValues) => {
      const response = await apiRequest("POST", "/api/esign/signnow/send", {
        orgProfileId: "default",
        documentName: values.documentName,
        documentType: values.documentType,
        documentContent: values.documentContent,
        signatories: values.signatories.map(s => ({ name: s.name, email: s.email, role: s.role })),
        expiresInDays: values.expiresInDays,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Document Sent", description: "Signature request has been sent successfully." });
      queryClient.invalidateQueries({ queryKey: ["/api/esign/signnow/requests"] });
      setIsSendDialogOpen(false);
      form.reset();
    },
    onError: () => {
      toast({ title: "Failed to Send", description: "Could not send the signature request. Please try again.", variant: "destructive" });
    },
  });

  const resendMutation = useMutation({
    mutationFn: async (requestId: string) => {
      const response = await apiRequest("POST", `/api/esign/signnow/requests/${requestId}/resend`);
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Resent", description: "Signature invitation has been resent." });
      queryClient.invalidateQueries({ queryKey: ["/api/esign/signnow/requests"] });
    },
    onError: () => {
      toast({ title: "Resend Failed", description: "Could not resend the invitation.", variant: "destructive" });
    },
  });

  const voidMutation = useMutation({
    mutationFn: async (requestId: string) => {
      const response = await apiRequest("POST", `/api/esign/signnow/requests/${requestId}/void`);
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Voided", description: "The agreement has been voided." });
      queryClient.invalidateQueries({ queryKey: ["/api/esign/signnow/requests"] });
    },
    onError: () => {
      toast({ title: "Void Failed", description: "Could not void the agreement.", variant: "destructive" });
    },
  });

  const refreshStatusMutation = useMutation({
    mutationFn: async (requestId: string) => {
      const response = await fetch(`/api/esign/signnow/requests/${requestId}/status`, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to refresh");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/esign/signnow/requests"] });
    },
  });

  const onSubmit = (values: SendFormValues) => {
    sendMutation.mutate(values);
  };

  return (
    <div className="space-y-6 p-6 bg-background min-h-screen" data-testid="agreements-page">
      {isMock && (
        <div className="flex items-center gap-2 rounded-md border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-sm text-amber-800 dark:text-amber-300" data-testid="banner-sandbox-mode">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>Sandbox Mode — Data shown is simulated. Connect your signNow account for live data.</span>
        </div>
      )}

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <FileSignature className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground" data-testid="page-title">
              Agreements &amp; Contracts
            </h1>
          </div>
          <p className="text-muted-foreground" data-testid="page-subtitle">
            Send, track, and manage customer-facing document signatures
          </p>
        </div>
        <Button onClick={() => setIsSendDialogOpen(true)} data-testid="button-send-for-signature">
          <Send className="h-4 w-4" />
          Send for Signature
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card data-testid="stat-total">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Agreements</CardTitle>
            <FileSignature className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-16" /> : (
              <div className="text-2xl font-bold" data-testid="stat-total-value">{totalCount}</div>
            )}
          </CardContent>
        </Card>
        <Card data-testid="stat-pending">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Signatures</CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-16" /> : (
              <div className="text-2xl font-bold" data-testid="stat-pending-value">{pendingCount}</div>
            )}
          </CardContent>
        </Card>
        <Card data-testid="stat-executed">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed / Executed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-16" /> : (
              <div className="text-2xl font-bold" data-testid="stat-executed-value">{executedCount}</div>
            )}
          </CardContent>
        </Card>
        <Card data-testid="stat-expired-declined">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expired / Declined</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-16" /> : (
              <div className="text-2xl font-bold" data-testid="stat-expired-declined-value">{expiredDeclinedCount}</div>
            )}
          </CardContent>
        </Card>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-5 w-48" />
                    <Skeleton className="h-5 w-20" />
                    <Skeleton className="h-5 w-16" />
                  </div>
                  <Skeleton className="h-4 w-64" />
                  <div className="flex gap-2">
                    <Skeleton className="h-8 w-24" />
                    <Skeleton className="h-8 w-20" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : requests.length === 0 ? (
        <Card data-testid="empty-state">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <FileSignature className="h-16 w-16 text-muted-foreground/40 mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-1">No agreements yet</h3>
            <p className="text-muted-foreground mb-6 max-w-sm">
              Send your first document for e-signature to get started with agreement management.
            </p>
            <Button onClick={() => setIsSendDialogOpen(true)} data-testid="button-send-first-agreement">
              <Send className="h-4 w-4" />
              Send Your First Agreement
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4" data-testid="agreements-list">
          {requests.map((request) => (
            <Card key={request.id} className="hover-elevate" data-testid={`agreement-card-${request.id}`}>
              <CardContent className="p-6">
                <div className="flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="space-y-2 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-foreground" data-testid={`text-doc-name-${request.id}`}>
                          {request.documentName}
                        </span>
                        {getDocTypeBadge(request.documentType)}
                        {getStatusBadge(request.status)}
                        {getProviderBadge(request.provider)}
                      </div>
                      <div className="text-sm text-muted-foreground" data-testid={`text-created-${request.id}`}>
                        Created {format(new Date(request.createdAt), "MMM d, yyyy")}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => refreshStatusMutation.mutate(request.id)}
                        disabled={refreshStatusMutation.isPending}
                        data-testid={`button-view-details-${request.id}`}
                      >
                        <Eye className="h-4 w-4" />
                        View Details
                      </Button>
                      {(request.status === "pending" || request.status === "partially_signed") && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => resendMutation.mutate(request.id)}
                          disabled={resendMutation.isPending}
                          data-testid={`button-resend-${request.id}`}
                        >
                          <RefreshCw className="h-4 w-4" />
                          Resend
                        </Button>
                      )}
                      {request.status !== "executed" && request.status !== "voided" && request.status !== "expired" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => voidMutation.mutate(request.id)}
                          disabled={voidMutation.isPending}
                          data-testid={`button-void-${request.id}`}
                        >
                          <XCircle className="h-4 w-4" />
                          Void
                        </Button>
                      )}
                    </div>
                  </div>

                  {request.signatories && request.signatories.length > 0 && (
                    <div className="border-t pt-3" data-testid={`signatories-section-${request.id}`}>
                      <div className="text-xs font-medium text-muted-foreground mb-2">Signatories</div>
                      <div className="flex flex-col gap-1.5">
                        {request.signatories.map((signer, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-sm" data-testid={`signatory-${request.id}-${idx}`}>
                            {getSignatoryStatusIcon(signer.status)}
                            <span className="text-foreground">{signer.name}</span>
                            <span className="text-muted-foreground">({signer.email})</span>
                            <Badge variant="secondary" className="text-xs">{signer.role}</Badge>
                            {signer.signedAt && (
                              <span className="text-xs text-muted-foreground">
                                Signed {format(new Date(signer.signedAt), "MMM d, yyyy")}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isSendDialogOpen} onOpenChange={setIsSendDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-send-for-signature">
          <DialogHeader>
            <DialogTitle>Send for Signature</DialogTitle>
            <DialogDescription>
              Create and send a document for e-signature via signNow.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="documentName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Document Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Service Agreement - Acme Corp" {...field} data-testid="input-document-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="documentType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Document Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-document-type">
                          <SelectValue placeholder="Select document type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="service_agreement">Service Agreement</SelectItem>
                        <SelectItem value="dpa">Data Processing Agreement (DPA)</SelectItem>
                        <SelectItem value="nda">Non-Disclosure Agreement (NDA)</SelectItem>
                        <SelectItem value="onboarding_agreement">Onboarding Agreement</SelectItem>
                        <SelectItem value="custom">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="documentContent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Document Content</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter the agreement text or HTML content..."
                        className="min-h-[120px]"
                        {...field}
                        data-testid="textarea-document-content"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">Signatories</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => append({ name: "", email: "", role: "customer", order: fields.length + 1 })}
                    data-testid="button-add-signatory"
                  >
                    <Plus className="h-4 w-4" />
                    Add Signer
                  </Button>
                </div>
                {fields.map((field, index) => (
                  <div key={field.id} className="flex items-start gap-2 rounded-md border p-3" data-testid={`signatory-row-${index}`}>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 flex-1">
                      <FormField
                        control={form.control}
                        name={`signatories.${index}.name`}
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input placeholder="Name" {...field} data-testid={`input-signatory-name-${index}`} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`signatories.${index}.email`}
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input placeholder="Email" type="email" {...field} data-testid={`input-signatory-email-${index}`} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`signatories.${index}.role`}
                        render={({ field }) => (
                          <FormItem>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid={`select-signatory-role-${index}`}>
                                  <SelectValue placeholder="Role" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="customer">Customer</SelectItem>
                                <SelectItem value="provider">Provider</SelectItem>
                                <SelectItem value="witness">Witness</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`signatories.${index}.order`}
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="Order"
                                min={1}
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                                data-testid={`input-signatory-order-${index}`}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    {fields.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => remove(index)}
                        data-testid={`button-remove-signatory-${index}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              <FormField
                control={form.control}
                name="expiresInDays"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expiration (days)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        max={365}
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 30)}
                        data-testid="input-expires-in-days"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button type="submit" disabled={sendMutation.isPending} data-testid="button-submit-send">
                  <Send className="h-4 w-4" />
                  {sendMutation.isPending ? "Sending..." : "Send"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
