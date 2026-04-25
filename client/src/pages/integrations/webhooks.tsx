import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import {
  Webhook,
  Plus,
  Edit2,
  Trash2,
  Play,
  FileText,
  Copy,
  Check,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  ExternalLink,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

type WebhookType = {
  id: number;
  name: string;
  url: string;
  description?: string;
  eventTypes: string[];
  isActive: boolean;
  secret?: string;
  lastTriggeredAt?: string;
  successCount?: number;
  failureCount?: number;
  createdAt?: string;
};

type WebhookLog = {
  id: number;
  webhookId: number;
  eventType: string;
  status: "success" | "failure" | "pending";
  responseCode?: number;
  responseBody?: string;
  triggeredAt: string;
};

const EVENT_TYPES = [
  { id: "dsar.created", label: "DSAR Created" },
  { id: "dsar.updated", label: "DSAR Updated" },
  { id: "dsar.completed", label: "DSAR Completed" },
  { id: "incident.created", label: "Incident Created" },
  { id: "incident.resolved", label: "Incident Resolved" },
  { id: "policy.updated", label: "Policy Updated" },
  { id: "consent.granted", label: "Consent Granted" },
  { id: "consent.revoked", label: "Consent Revoked" },
  { id: "data.deleted", label: "Data Deleted" },
  { id: "audit.completed", label: "Audit Completed" },
];

const webhookFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  url: z
    .string()
    .url("Must be a valid URL")
    .refine((val) => val.startsWith("https://"), {
      message: "URL must use HTTPS",
    }),
  description: z.string().optional(),
  eventTypes: z.array(z.string()).min(1, "Select at least one event type"),
  isActive: z.boolean(),
});

type WebhookFormValues = z.infer<typeof webhookFormSchema>;

function WebhookStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge
      variant={isActive ? "default" : "secondary"}
      data-testid={`badge-status-${isActive ? "active" : "inactive"}`}
    >
      {" "}
      {isActive ? "Active" : "Inactive"}
    </Badge>
  );
}

function SuccessRateDisplay({
  successCount,
  failureCount,
}: {
  successCount?: number;
  failureCount?: number;
}) {
  const success = successCount ?? 0;
  const failure = failureCount ?? 0;
  const total = success + failure;

  if (total === 0) {
    return <span className="text-sm text-muted-foreground">No deliveries yet</span>;
  }

  const rate = Math.round((success / total) * 100);
  const variant = rate >= 90 ? "default" : rate >= 70 ? "secondary" : "destructive";

  return (
    <div className="flex items-center gap-2">
      {" "}
      <Badge variant={variant} data-testid="badge-success-rate">
        {" "}
        {rate}% success
      </Badge>{" "}
      <span className="text-xs text-muted-foreground">
        {" "}
        ({success}/{total})
      </span>{" "}
    </div>
  );
}

function WebhookCard({
  webhook,
  onEdit,
  onTest,
  onDelete,
  onViewLogs,
}: {
  webhook: WebhookType;
  onEdit: () => void;
  onTest: () => void;
  onDelete: () => void;
  onViewLogs: () => void;
}) {
  return (
    <Card data-testid={`card-webhook-${webhook.id}`}>
      {" "}
      <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
        {" "}
        <div className="min-w-0 flex-1">
          {" "}
          <div className="flex items-center gap-2 flex-wrap">
            {" "}
            <CardTitle className="text-lg" data-testid={`text-webhook-name-${webhook.id}`}>
              {" "}
              {webhook.name}
            </CardTitle>{" "}
            <WebhookStatusBadge isActive={webhook.isActive} />{" "}
          </div>{" "}
          <CardDescription
            className="mt-1 flex items-center gap-1 truncate"
            data-testid={`text-webhook-url-${webhook.id}`}
          >
            {" "}
            <ExternalLink className="w-3 h-3 flex-shrink-0" />{" "}
            <span className="truncate">{webhook.url}</span>{" "}
          </CardDescription>{" "}
        </div>{" "}
        <div className="flex items-center gap-1 flex-shrink-0">
          {" "}
          <Button
            size="icon"
            variant="ghost"
            onClick={onEdit}
            data-testid={`button-edit-webhook-${webhook.id}`}
            aria-label="Edit"
          >
            {" "}
            <Edit2 className="w-4 h-4" />{" "}
          </Button>{" "}
          <Button
            size="icon"
            variant="ghost"
            onClick={onTest}
            data-testid={`button-test-webhook-${webhook.id}`}
            aria-label="Play"
          >
            {" "}
            <Play className="w-4 h-4" />{" "}
          </Button>{" "}
          <Button
            size="icon"
            variant="ghost"
            onClick={onViewLogs}
            data-testid={`button-view-logs-${webhook.id}`}
            aria-label="Delete"
          >
            {" "}
            <FileText className="w-4 h-4" />{" "}
          </Button>{" "}
          <Button
            size="icon"
            variant="ghost"
            onClick={onDelete}
            data-testid={`button-delete-webhook-${webhook.id}`}
            aria-label="Delete"
          >
            {" "}
            <Trash2 className="w-4 h-4" />{" "}
          </Button>{" "}
        </div>{" "}
      </CardHeader>{" "}
      <CardContent className="space-y-4">
        {" "}
        {webhook.description && (
          <p
            className="text-sm text-muted-foreground"
            data-testid={`text-webhook-description-${webhook.id}`}
          >
            {" "}
            {webhook.description}
          </p>
        )}
        <div className="space-y-2">
          {" "}
          <p className="text-sm font-medium">Event Types</p>{" "}
          <div className="flex flex-wrap gap-1">
            {" "}
            {webhook.eventTypes.map((eventType) => (
              <Badge
                key={eventType}
                variant="outline"
                data-testid={`badge-event-${eventType}-${webhook.id}`}
              >
                {" "}
                {EVENT_TYPES.find((e) => e.id === eventType)?.label || eventType}
              </Badge>
            ))}
          </div>{" "}
        </div>{" "}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t">
          {" "}
          <div className="flex items-center gap-2">
            {" "}
            <Clock className="w-4 h-4 text-muted-foreground" />{" "}
            <span
              className="text-sm text-muted-foreground"
              data-testid={`text-last-triggered-${webhook.id}`}
            >
              {" "}
              {webhook.lastTriggeredAt
                ? `Last triggered ${format(new Date(webhook.lastTriggeredAt), "MMM d, yyyy HH:mm")}`
                : "Never triggered"}
            </span>{" "}
          </div>{" "}
          <SuccessRateDisplay
            successCount={webhook.successCount}
            failureCount={webhook.failureCount}
          />{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function WebhookFormDialog({
  open,
  onOpenChange,
  webhook,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  webhook?: WebhookType;
  onSuccess: (data: { secret?: string }) => void;
}) {
  const { toast } = useToast();
  const isEditing = !!webhook;

  const form = useForm<WebhookFormValues>({
    resolver: zodResolver(webhookFormSchema),
    defaultValues: {
      name: webhook?.name ?? "",
      url: webhook?.url ?? "",
      description: webhook?.description ?? "",
      eventTypes: webhook?.eventTypes ?? [],
      isActive: webhook?.isActive ?? true,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: WebhookFormValues) => {
      const res = await apiRequest("POST", "/api/integrations/webhooks", data);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations/webhooks"] });
      form.reset();
      onSuccess({ secret: data.secret });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create webhook",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: WebhookFormValues) => {
      const res = await apiRequest("PATCH", `/api/integrations/webhooks/${webhook?.id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations/webhooks"] });
      toast({
        title: "Webhook updated",
        description: "The webhook updated successfully.",
      });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update webhook",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: WebhookFormValues) => {
    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {" "}
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        {" "}
        <DialogHeader>
          {" "}
          <DialogTitle>{isEditing ? "Edit Webhook" : "Create Webhook"}</DialogTitle>{" "}
          <DialogDescription>
            {" "}
            {isEditing
              ? "Update your webhook configuration."
              : "Configure a new webhook endpoint to receive event notifications."}
          </DialogDescription>{" "}
        </DialogHeader>{" "}
        <Form {...form}>
          {" "}
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {" "}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>Name</FormLabel>{" "}
                  <FormControl>
                    {" "}
                    <Input
                      placeholder="My Webhook"
                      data-testid="input-webhook-name"
                      {...field}
                    />{" "}
                  </FormControl>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>URL</FormLabel>{" "}
                  <FormControl>
                    {" "}
                    <Input
                      placeholder="https://example.com/webhook"
                      data-testid="input-webhook-url"
                      {...field}
                    />{" "}
                  </FormControl>{" "}
                  <FormDescription>Must use HTTPS for security.</FormDescription>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>Description (optional)</FormLabel>{" "}
                  <FormControl>
                    {" "}
                    <Textarea
                      placeholder="Describe what this webhook is for..."
                      data-testid="input-webhook-description"
                      {...field}
                    />{" "}
                  </FormControl>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
            <FormField
              control={form.control}
              name="eventTypes"
              render={() => (
                <FormItem>
                  {" "}
                  <FormLabel>Event Types</FormLabel>{" "}
                  <FormDescription>
                    Select the events that should trigger this webhook.
                  </FormDescription>{" "}
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {" "}
                    {EVENT_TYPES.map((eventType) => (
                      <FormField
                        key={eventType.id}
                        control={form.control}
                        name="eventTypes"
                        render={({ field }) => (
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            {" "}
                            <FormControl>
                              {" "}
                              <Checkbox
                                checked={field.value?.includes(eventType.id)}
                                onCheckedChange={(checked) => {
                                  const current = field.value || [];
                                  if (checked) {
                                    field.onChange([...current, eventType.id]);
                                  } else {
                                    field.onChange(current.filter((v) => v !== eventType.id));
                                  }
                                }}
                                data-testid={`checkbox-event-${eventType.id}`}
                              />{" "}
                            </FormControl>{" "}
                            <FormLabel className="font-normal cursor-pointer">
                              {" "}
                              {eventType.label}
                            </FormLabel>{" "}
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
            <FormField
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border p-3">
                  {" "}
                  <div className="space-y-0.5">
                    {" "}
                    <FormLabel>Active</FormLabel>{" "}
                    <FormDescription>Enable or disable this webhook.</FormDescription>{" "}
                  </div>{" "}
                  <FormControl>
                    {" "}
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      data-testid="switch-webhook-active"
                    />{" "}
                  </FormControl>{" "}
                </FormItem>
              )}
            />{" "}
            <DialogFooter>
              {" "}
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel-webhook"
              >
                {" "}
                Cancel
              </Button>{" "}
              <Button type="submit" disabled={isPending} data-testid="button-submit-webhook">
                {" "}
                {isPending ? "Saving..." : isEditing ? "Save Changes" : "Create Webhook"}
              </Button>{" "}
            </DialogFooter>{" "}
          </form>{" "}
        </Form>{" "}
      </DialogContent>{" "}
    </Dialog>
  );
}

function SecretDialog({
  open,
  onOpenChange,
  secret,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  secret: string;
}) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(secret);
      setCopied(true);
      toast({
        title: "Copied",
        description: "Secret copied to clipboard.",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        title: "Failed to copy",
        description: "Could not copy to clipboard.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {" "}
      <DialogContent>
        {" "}
        <DialogHeader>
          {" "}
          <DialogTitle>Webhook Created</DialogTitle>{" "}
          <DialogDescription> Your webhook created successfully.</DialogDescription>{" "}
        </DialogHeader>{" "}
        <div className="space-y-4">
          {" "}
          <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
            {" "}
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />{" "}
            <div className="text-sm">
              {" "}
              <p className="font-medium text-amber-600 dark:text-amber-400">
                {" "}
                Save this secret now
              </p>{" "}
              <p className="text-muted-foreground">This secret will only be shown once</p>{" "}
            </div>{" "}
          </div>{" "}
          <div className="space-y-2">
            {" "}
            <p className="text-sm font-medium">Webhook Secret</p>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <code
                className="flex-1 p-3 rounded-md bg-muted font-mono text-sm break-all"
                data-testid="text-webhook-secret"
              >
                {" "}
                {secret}
              </code>{" "}
              <Button
                size="icon"
                variant="outline"
                onClick={handleCopy}
                data-testid="button-copy-secret"
                aria-label="Copy"
              >
                {" "}
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        <DialogFooter>
          {" "}
          <Button onClick={() => onOpenChange(false)} data-testid="button-close-secret-dialog">
            {" "}
            I have saved the secret
          </Button>{" "}
        </DialogFooter>{" "}
      </DialogContent>{" "}
    </Dialog>
  );
}

function LogsDialog({
  open,
  onOpenChange,
  webhookId,
  webhookName,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  webhookId: number;
  webhookName: string;
}) {
  const {
    data: logs,
    isLoading,
    isError,
  } = useQuery<WebhookLog[]>({
    queryKey: ["/api/integrations/webhooks", webhookId, "logs"],
    enabled: open,
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle className="w-4 h-4 text-primary" />;
      case "failure":
        return <XCircle className="w-4 h-4 text-destructive" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string, responseCode?: number) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      success: "default",
      failure: "destructive",
      pending: "secondary",
    };
    return (
      <Badge variant={variants[status] || "outline"}>
        {" "}
        {status === "success" && responseCode ? `${responseCode} OK` : status}
      </Badge>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {" "}
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        {" "}
        <DialogHeader>
          {" "}
          <DialogTitle>Webhook Logs</DialogTitle>{" "}
          <DialogDescription>Recent delivery attempts for {webhookName}</DialogDescription>{" "}
        </DialogHeader>{" "}
        <div className="flex-1 overflow-y-auto">
          {" "}
          {isLoading ? (
            <div className="space-y-3">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : logs && logs.length > 0 ? (
            <div className="space-y-3">
              {" "}
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg border"
                  data-testid={`log-entry-${log.id}`}
                >
                  {" "}
                  <div className="flex items-center gap-3 min-w-0">
                    {" "}
                    {getStatusIcon(log.status)}
                    <div className="min-w-0">
                      {" "}
                      <p className="font-medium text-sm" data-testid={`text-log-event-${log.id}`}>
                        {" "}
                        {EVENT_TYPES.find((e) => e.id === log.eventType)?.label || log.eventType}
                      </p>{" "}
                      <p
                        className="text-xs text-muted-foreground"
                        data-testid={`text-log-time-${log.id}`}
                      >
                        {" "}
                        {format(new Date(log.triggeredAt), "MMM d, yyyy HH:mm:ss")}
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {" "}
                    {getStatusBadge(log.status, log.responseCode)}
                    {log.responseCode && (
                      <span className="text-xs text-muted-foreground"> {log.responseCode}</span>
                    )}
                  </div>{" "}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              {" "}
              <FileText className="w-12 h-12 text-muted-foreground mb-4" />{" "}
              <p className="text-muted-foreground">No delivery logs yet</p>{" "}
              <p className="text-sm text-muted-foreground">
                {" "}
                Logs will appear here when events are triggered.
              </p>{" "}
            </div>
          )}
        </div>{" "}
        <DialogFooter>
          {" "}
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="button-close-logs"
          >
            {" "}
            Close
          </Button>{" "}
        </DialogFooter>{" "}
      </DialogContent>{" "}
    </Dialog>
  );
}

function EmptyState({ onCreateClick }: { onCreateClick: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {" "}
      <div className="flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
        {" "}
        <Webhook className="w-8 h-8 text-muted-foreground" />{" "}
      </div>{" "}
      <h3 className="text-lg font-semibold mb-2">No webhooks configured</h3>{" "}
      <p className="text-muted-foreground max-w-md mb-6">Webhooks allow you to receive real-time</p>{" "}
      <Button onClick={onCreateClick} data-testid="button-create-webhook-empty">
        {" "}
        <Plus className="w-4 h-4 mr-2" /> Create Webhook
      </Button>{" "}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      {" "}
      {[1, 2, 3].map((i) => (
        <Card key={i}>
          {" "}
          <CardHeader>
            {" "}
            <Skeleton className="h-6 w-48" /> <Skeleton className="h-4 w-64" />{" "}
          </CardHeader>{" "}
          <CardContent className="space-y-4">
            {" "}
            <Skeleton className="h-4 w-full" />{" "}
            <div className="flex gap-2">
              {" "}
              <Skeleton className="h-6 w-20" /> <Skeleton className="h-6 w-20" />{" "}
              <Skeleton className="h-6 w-20" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>
      ))}
    </div>
  );
}

export default function WebhooksPage() {
  const { toast } = useToast();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editingWebhook, setEditingWebhook] = useState<WebhookType | null>(null);
  const [secretDialogData, setSecretDialogData] = useState<{ open: boolean; secret: string }>({
    open: false,
    secret: "",
  });
  const [logsDialogData, setLogsDialogData] = useState<{
    open: boolean;
    webhookId: number;
    webhookName: string;
  }>({ open: false, webhookId: 0, webhookName: "" });
  const [deleteDialogData, setDeleteDialogData] = useState<{
    open: boolean;
    webhook: WebhookType | null;
  }>({ open: false, webhook: null });

  const {
    data: webhooks,
    isLoading,
    isError,
  } = useQuery<WebhookType[]>({
    queryKey: ["/api/integrations/webhooks"],
  });

  const testMutation = useMutation({
    mutationFn: async (webhookId: number) => {
      const res = await apiRequest("POST", `/api/integrations/webhooks/${webhookId}/test`);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Test successful",
        description: "The webhook test was delivered successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Test failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (webhookId: number) => {
      await apiRequest("DELETE", `/api/integrations/webhooks/${webhookId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations/webhooks"] });
      toast({
        title: "Webhook deleted",
        description: "The webhook deleted successfully.",
      });
      setDeleteDialogData({ open: false, webhook: null });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete webhook",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleCreateSuccess = (data: { secret?: string }) => {
    setCreateDialogOpen(false);
    if (data.secret) {
      setSecretDialogData({ open: true, secret: data.secret });
    } else {
      toast({
        title: "Webhook created",
        description: "The webhook created successfully.",
      });
    }
  };

  const handleEdit = (webhook: WebhookType) => {
    setEditingWebhook(webhook);
  };

  const handleTest = (webhook: WebhookType) => {
    testMutation.mutate(webhook.id);
  };

  const handleDelete = (webhook: WebhookType) => {
    setDeleteDialogData({ open: true, webhook });
  };

  const handleViewLogs = (webhook: WebhookType) => {
    setLogsDialogData({ open: true, webhookId: webhook.id, webhookName: webhook.name });
  };

  const handleConfirmDelete = () => {
    if (deleteDialogData.webhook) {
      deleteMutation.mutate(deleteDialogData.webhook.id);
    }
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">
            {" "}
            Webhooks
          </h1>{" "}
          <p className="text-muted-foreground">Manage webhook endpoints</p>{" "}
        </div>{" "}
        <Button onClick={() => setCreateDialogOpen(true)} data-testid="button-create-webhook">
          {" "}
          <Plus className="w-4 h-4 mr-2" /> Create Webhook
        </Button>{" "}
      </div>{" "}
      {isLoading ? (
        <LoadingSkeleton />
      ) : webhooks && webhooks.length > 0 ? (
        <div className="space-y-4">
          {" "}
          {webhooks.map((webhook) => (
            <WebhookCard
              key={webhook.id}
              webhook={webhook}
              onEdit={() => handleEdit(webhook)}
              onTest={() => handleTest(webhook)}
              onDelete={() => handleDelete(webhook)}
              onViewLogs={() => handleViewLogs(webhook)}
            />
          ))}
        </div>
      ) : (
        <EmptyState onCreateClick={() => setCreateDialogOpen(true)} />
      )}
      <WebhookFormDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={handleCreateSuccess}
      />{" "}
      <WebhookFormDialog
        open={!!editingWebhook}
        onOpenChange={(open) => !open && setEditingWebhook(null)}
        webhook={editingWebhook ?? undefined}
        onSuccess={() => setEditingWebhook(null)}
      />{" "}
      <SecretDialog
        open={secretDialogData.open}
        onOpenChange={(open) => setSecretDialogData((prev) => ({ ...prev, open }))}
        secret={secretDialogData.secret}
      />{" "}
      <LogsDialog
        open={logsDialogData.open}
        onOpenChange={(open) => setLogsDialogData((prev) => ({ ...prev, open }))}
        webhookId={logsDialogData.webhookId}
        webhookName={logsDialogData.webhookName}
      />{" "}
      <ConfirmDialog
        open={deleteDialogData.open}
        onOpenChange={(open) => setDeleteDialogData((prev) => ({ ...prev, open }))}
        onConfirm={handleConfirmDelete}
        title="Delete Webhook"
        description={
          <>
            {" "}
            <p>
              Are you sure you want to delete <strong>"{deleteDialogData.webhook?.name}"</strong>?
            </p>{" "}
            <p className="mt-2">
              This action cannot be undone. All delivery logs for this webhook will also be deleted.
            </p>{" "}
          </>
        }
        confirmText="Delete"
        variant="destructive"
        isLoading={deleteMutation.isPending}
      />{" "}
    </div>
  );
}
