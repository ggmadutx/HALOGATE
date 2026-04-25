import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Shield,
  Settings,
  Users,
  Eye,
  ExternalLink,
  Copy,
  Check,
  Loader2,
  Clock,
  CheckCircle,
  AlertCircle,
  Mail,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { PrivacyPortalConfig, PublicDsarRequest } from "@shared/schema";

const REQUEST_TYPE_OPTIONS = [
  { value: "access", label: "Data Access" },
  { value: "deletion", label: "Data Deletion" },
  { value: "correction", label: "Data Correction" },
  { value: "portability", label: "Data Portability" },
  { value: "opt_out", label: "Opt Out" },
  { value: "other", label: "Other" },
];

const STATUS_OPTIONS = [
  { value: "submitted", label: "Submitted" },
  { value: "pending_verification", label: "Pending Verification" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
];

const STATUS_CONFIG: Record<
  string,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  submitted: { label: "Submitted", variant: "secondary" },
  pending_verification: { label: "Pending Verification", variant: "outline" },
  in_progress: { label: "In Progress", variant: "default" },
  completed: { label: "Completed", variant: "default" },
  rejected: { label: "Rejected", variant: "destructive" },
};

const configFormSchema = z.object({
  portalEnabled: z.boolean(),
  brandingName: z.string().optional(),
  brandingLogo: z.string().url().optional().or(z.literal("")),
  primaryColor: z.string().optional(),
  welcomeMessage: z.string().optional(),
  privacyPolicyUrl: z.string().url().optional().or(z.literal("")),
  contactEmail: z.string().email().optional().or(z.literal("")),
  enabledRequestTypes: z.array(z.string()).min(1, "At least one request type must be enabled"),
});

type ConfigFormData = z.infer<typeof configFormSchema>;

export default function PrivacyPortalAdmin() {
  const { toast } = useToast();
  const [selectedRequest, setSelectedRequest] = useState<PublicDsarRequest | null>(null);
  const [copied, setCopied] = useState(false);

  const {
    data: config,
    isLoading: configLoading,
    isError: configError,
  } = useQuery<PrivacyPortalConfig>({
    queryKey: ["/api/privacy-portal/config"],
  });

  const {
    data: requests = [],
    isLoading: requestsLoading,
    isError: requestsError,
  } = useQuery<PublicDsarRequest[]>({
    queryKey: ["/api/privacy-portal/requests"],
  });

  const { data: orgProfile } = useQuery<{ orgSlug: string }>({
    queryKey: ["/api/org-profile"],
  });

  const form = useForm<ConfigFormData>({
    resolver: zodResolver(configFormSchema),
    values: {
      portalEnabled: config?.portalEnabled ?? false,
      brandingName: config?.brandingName ?? "",
      brandingLogo: config?.brandingLogo ?? "",
      primaryColor: config?.primaryColor ?? "#64FFDA",
      welcomeMessage: config?.welcomeMessage ?? "",
      privacyPolicyUrl: config?.privacyPolicyUrl ?? "",
      contactEmail: config?.contactEmail ?? "",
      enabledRequestTypes: config?.enabledRequestTypes ?? [
        "access",
        "deletion",
        "correction",
        "portability",
        "opt_out",
        "other",
      ],
    },
  });

  const updateConfigMutation = useMutation({
    mutationFn: (data: ConfigFormData) => apiRequest("PUT", "/api/privacy-portal/config", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/privacy-portal/config"] });
      toast({
        title: "Configuration Saved",
        description: "Your privacy portal settings updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Save Failed",
        description: error?.message || "Failed to update portal configuration.",
        variant: "destructive",
      });
    },
  });

  const updateRequestMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<PublicDsarRequest> }) =>
      apiRequest("PATCH", `/api/privacy-portal/requests/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/privacy-portal/requests"] });
      setSelectedRequest(null);
      toast({
        title: "Request Updated",
        description: "The request status updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error?.message || "Failed to update request status.",
        variant: "destructive",
      });
    },
  });

  const onSubmitConfig = (data: ConfigFormData) => {
    updateConfigMutation.mutate(data);
  };

  const handleStatusChange = (id: string, status: string) => {
    updateRequestMutation.mutate({ id, data: { status: status as PublicDsarRequest["status"] } });
  };

  const portalUrl = orgProfile?.orgSlug
    ? `${window.location.origin}/portal/${orgProfile.orgSlug}`
    : null;

  const copyPortalUrl = () => {
    if (portalUrl) {
      navigator.clipboard.writeText(portalUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "Copied", description: "Portal URL copied to clipboard" });
    }
  };

  const pendingCount = requests.filter(
    (r) => r.status === "submitted" || r.status === "pending_verification",
  ).length;
  const inProgressCount = requests.filter((r) => r.status === "in_progress").length;
  const completedCount = requests.filter((r) => r.status === "completed").length;

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            {" "}
            <Shield className="h-6 w-6" style={{ color: config?.primaryColor || "#64FFDA" }} />{" "}
            Privacy Portal Administration
          </h1>{" "}
          <p className="text-muted-foreground mt-1">
            Configure and manage your public-facing DSAR
          </p>{" "}
        </div>{" "}
        {portalUrl && config?.portalEnabled && (
          <div className="flex items-center gap-2">
            {" "}
            <Button
              variant="outline"
              size="sm"
              onClick={copyPortalUrl}
              data-testid="button-copy-url"
            >
              {" "}
              {copied ? <Check className="h-4 w-4 mr-1" /> : <Copy className="h-4 w-4 mr-1" />}
              Copy URL
            </Button>{" "}
            <Button variant="outline" size="sm" asChild data-testid="button-preview-portal">
              <a href={portalUrl} target="_blank" rel="noopener noreferrer">
                {" "}
                <Eye className="h-4 w-4 mr-1" /> Preview Portal
              </a>
            </Button>{" "}
          </div>
        )}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-4">
        {" "}
        <Card data-testid="card-portal-status">
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription>Portal Status</CardDescription>{" "}
            <CardTitle className="text-xl flex items-center gap-2">
              {" "}
              {configLoading ? (
                <Skeleton className="h-6 w-24" />
              ) : config?.portalEnabled ? (
                <>
                  {" "}
                  <CheckCircle className="h-5 w-5 text-green-500" /> Active
                </>
              ) : (
                <>
                  {" "}
                  <AlertCircle className="h-5 w-5 text-muted-foreground" /> Disabled
                </>
              )}
            </CardTitle>{" "}
          </CardHeader>{" "}
        </Card>{" "}
        <Card data-testid="card-pending-requests">
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription>Pending Requests</CardDescription>{" "}
            <CardTitle className="text-2xl" data-testid="text-pending-count">
              {" "}
              {requestsLoading ? <Skeleton className="h-8 w-12" /> : pendingCount}
            </CardTitle>{" "}
          </CardHeader>{" "}
        </Card>{" "}
        <Card data-testid="card-in-progress-requests">
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription>In Progress</CardDescription>{" "}
            <CardTitle className="text-2xl" data-testid="text-in-progress-count">
              {" "}
              {requestsLoading ? <Skeleton className="h-8 w-12" /> : inProgressCount}
            </CardTitle>{" "}
          </CardHeader>{" "}
        </Card>{" "}
        <Card data-testid="card-completed-requests">
          {" "}
          <CardHeader className="pb-2">
            {" "}
            <CardDescription>Completed</CardDescription>{" "}
            <CardTitle className="text-2xl" data-testid="text-completed-count">
              {" "}
              {requestsLoading ? <Skeleton className="h-8 w-12" /> : completedCount}
            </CardTitle>{" "}
          </CardHeader>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs defaultValue="requests" className="space-y-6">
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="requests" data-testid="tab-requests">
            {" "}
            <Users className="h-4 w-4 mr-2" /> Submissions ({requests.length})
          </TabsTrigger>{" "}
          <TabsTrigger value="settings" data-testid="tab-settings">
            {" "}
            <Settings className="h-4 w-4 mr-2" /> Portal Settings
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="requests">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Public DSAR Submissions</CardTitle>{" "}
              <CardDescription>Requests submitted through your public privacy</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {requestsLoading ? (
                <div className="flex items-center justify-center py-8">
                  {" "}
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />{" "}
                </div>
              ) : requests.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  {" "}
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" /> <p>No submissions yet</p>{" "}
                  <p className="text-sm">
                    Requests submitted through your public portal will appear here
                  </p>{" "}
                </div>
              ) : (
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Tracking Code</TableHead> <TableHead>Type</TableHead>{" "}
                      <TableHead>Requester</TableHead> <TableHead>Status</TableHead>{" "}
                      <TableHead>Submitted</TableHead>{" "}
                      <TableHead className="text-right">Actions</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {requests.map((request) => (
                      <TableRow key={request.id} data-testid={`row-request-${request.id}`}>
                        {" "}
                        <TableCell
                          className="font-mono text-sm"
                          data-testid={`text-tracking-${request.id}`}
                        >
                          {" "}
                          {request.trackingCode}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge variant="outline">
                            {" "}
                            {REQUEST_TYPE_OPTIONS.find((t) => t.value === request.requestType)
                              ?.label || request.requestType}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <div>
                            {" "}
                            <p className="font-medium" data-testid={`text-name-${request.id}`}>
                              {request.requesterName}
                            </p>{" "}
                            <p className="text-sm text-muted-foreground">
                              {request.requesterEmail}
                            </p>{" "}
                          </div>{" "}
                        </TableCell>{" "}
                        <TableCell>
                          {" "}
                          <Badge
                            variant={
                              STATUS_CONFIG[request.status || "submitted"]?.variant || "secondary"
                            }
                          >
                            {" "}
                            {STATUS_CONFIG[request.status || "submitted"]?.label || request.status}
                          </Badge>{" "}
                        </TableCell>{" "}
                        <TableCell className="text-sm text-muted-foreground">
                          {" "}
                          {request.submittedAt
                            ? new Date(request.submittedAt).toLocaleDateString()
                            : "-"}
                        </TableCell>{" "}
                        <TableCell className="text-right">
                          {" "}
                          <Dialog>
                            {" "}
                            <DialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setSelectedRequest(request)}
                                data-testid={`button-view-${request.id}`}
                              >
                                {" "}
                                View
                              </Button>
                            </DialogTrigger>{" "}
                            <DialogContent className="max-w-lg">
                              {" "}
                              <DialogHeader>
                                {" "}
                                <DialogTitle>Request Details</DialogTitle>{" "}
                                <DialogDescription>
                                  {" "}
                                  Tracking Code: {request.trackingCode}
                                </DialogDescription>{" "}
                              </DialogHeader>{" "}
                              <div className="space-y-4">
                                {" "}
                                <div className="grid gap-4 grid-cols-2">
                                  {" "}
                                  <div>
                                    {" "}
                                    <Label className="text-muted-foreground text-xs">
                                      Requester
                                    </Label>{" "}
                                    <p className="font-medium">{request.requesterName}</p>{" "}
                                  </div>{" "}
                                  <div>
                                    {" "}
                                    <Label className="text-muted-foreground text-xs">
                                      Email
                                    </Label>{" "}
                                    <p className="font-medium">{request.requesterEmail}</p>{" "}
                                  </div>{" "}
                                  {request.requesterPhone && (
                                    <div>
                                      {" "}
                                      <Label className="text-muted-foreground text-xs">
                                        Phone
                                      </Label>{" "}
                                      <p className="font-medium">{request.requesterPhone}</p>{" "}
                                    </div>
                                  )}
                                  <div>
                                    {" "}
                                    <Label className="text-muted-foreground text-xs">
                                      Request Type
                                    </Label>{" "}
                                    <p className="font-medium">
                                      {" "}
                                      {
                                        REQUEST_TYPE_OPTIONS.find(
                                          (t) => t.value === request.requestType,
                                        )?.label
                                      }
                                    </p>{" "}
                                  </div>{" "}
                                </div>{" "}
                                {request.description && (
                                  <div>
                                    {" "}
                                    <Label className="text-muted-foreground text-xs">
                                      Description
                                    </Label>{" "}
                                    <p className="text-sm mt-1">{request.description}</p>{" "}
                                  </div>
                                )}
                                <div>
                                  {" "}
                                  <Label className="text-muted-foreground text-xs">
                                    Update Status
                                  </Label>{" "}
                                  <Select
                                    value={request.status || "submitted"}
                                    onValueChange={(value) => handleStatusChange(request.id, value)}
                                  >
                                    {" "}
                                    <SelectTrigger className="mt-1" data-testid="select-status">
                                      {" "}
                                      <SelectValue />{" "}
                                    </SelectTrigger>{" "}
                                    <SelectContent>
                                      {" "}
                                      {STATUS_OPTIONS.map((status) => (
                                        <SelectItem key={status.value} value={status.value}>
                                          {" "}
                                          {status.label}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>{" "}
                                  </Select>{" "}
                                </div>{" "}
                              </div>{" "}
                            </DialogContent>{" "}
                          </Dialog>{" "}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="settings">
          {" "}
          {configLoading ? (
            <div className="flex items-center justify-center py-8">
              {" "}
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />{" "}
            </div>
          ) : (
            <Form {...form}>
              {" "}
              <form onSubmit={form.handleSubmit(onSubmitConfig)} className="space-y-6">
                {" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle>Portal Configuration</CardTitle>{" "}
                    <CardDescription>Customize the appearance</CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-6">
                    {" "}
                    <FormField
                      control={form.control}
                      name="portalEnabled"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between gap-4 rounded-lg border p-4">
                          {" "}
                          <div className="space-y-0.5">
                            {" "}
                            <FormLabel className="text-base">Enable Portal</FormLabel>{" "}
                            <FormDescription>
                              {" "}
                              When enabled, the public can access your privacy request portal
                            </FormDescription>{" "}
                          </div>{" "}
                          <FormControl>
                            {" "}
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="switch-portal-enabled"
                            />{" "}
                          </FormControl>{" "}
                        </FormItem>
                      )}
                    />{" "}
                    {portalUrl && (
                      <div className="p-4 bg-muted rounded-md">
                        {" "}
                        <Label className="text-sm text-muted-foreground">Portal URL</Label>{" "}
                        <div className="flex items-center gap-2 mt-1">
                          {" "}
                          <code
                            className="flex-1 text-sm font-mono bg-background px-2 py-1 rounded"
                            data-testid="text-portal-url"
                          >
                            {" "}
                            {portalUrl}
                          </code>{" "}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={copyPortalUrl}
                            data-testid="button-copy-portal-url"
                            aria-label="Copy"
                          >
                            {" "}
                            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                          </Button>{" "}
                        </div>{" "}
                      </div>
                    )}
                    <div className="grid gap-4 md:grid-cols-2">
                      {" "}
                      <FormField
                        control={form.control}
                        name="brandingName"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Portal Name</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                placeholder="Your Company Privacy Portal"
                                {...field}
                                value={field.value || ""}
                                data-testid="input-branding-name"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={form.control}
                        name="primaryColor"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Primary Color</FormLabel>{" "}
                            <div className="flex gap-2">
                              {" "}
                              <FormControl>
                                {" "}
                                <Input
                                  type="color"
                                  className="w-12 h-9 p-1"
                                  {...field}
                                  value={field.value || "#64FFDA"}
                                  data-testid="input-primary-color"
                                />{" "}
                              </FormControl>{" "}
                              <Input
                                placeholder="#64FFDA"
                                value={field.value || ""}
                                onChange={field.onChange}
                                className="flex-1"
                              />{" "}
                            </div>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                    </div>{" "}
                    <FormField
                      control={form.control}
                      name="brandingLogo"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Logo URL</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="https://example.com/logo.png"
                              {...field}
                              value={field.value || ""}
                              data-testid="input-logo-url"
                            />{" "}
                          </FormControl>{" "}
                          <FormDescription>
                            {" "}
                            URL to your company logo (recommended size: 40px height)
                          </FormDescription>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="welcomeMessage"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Welcome Message</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Textarea
                              placeholder="Welcome to our privacy request portal"
                              className="min-h-[80px]"
                              {...field}
                              value={field.value || ""}
                              data-testid="input-welcome-message"
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <div className="grid gap-4 md:grid-cols-2">
                      {" "}
                      <FormField
                        control={form.control}
                        name="privacyPolicyUrl"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Privacy Policy URL</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                placeholder="https://example.com/privacy"
                                {...field}
                                value={field.value || ""}
                                data-testid="input-privacy-url"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={form.control}
                        name="contactEmail"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Contact Email</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                type="email"
                                placeholder="privacy@example.com"
                                {...field}
                                value={field.value || ""}
                                data-testid="input-contact-email"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                    </div>{" "}
                    <FormField
                      control={form.control}
                      name="enabledRequestTypes"
                      render={() => (
                        <FormItem>
                          {" "}
                          <FormLabel>Enabled Request Types</FormLabel>{" "}
                          <FormDescription>
                            {" "}
                            Select which types of requests users can submit
                          </FormDescription>{" "}
                          <div className="grid gap-2 md:grid-cols-3 mt-2">
                            {" "}
                            {REQUEST_TYPE_OPTIONS.map((type) => (
                              <FormField
                                key={type.value}
                                control={form.control}
                                name="enabledRequestTypes"
                                render={({ field }) => (
                                  <FormItem className="flex items-center gap-2 space-y-0">
                                    {" "}
                                    <FormControl>
                                      {" "}
                                      <Checkbox
                                        checked={field.value?.includes(type.value)}
                                        onCheckedChange={(checked) => {
                                          const newValue = checked
                                            ? [...(field.value || []), type.value]
                                            : field.value?.filter((v) => v !== type.value) || [];
                                          field.onChange(newValue);
                                        }}
                                        data-testid={`checkbox-${type.value}`}
                                      />{" "}
                                    </FormControl>{" "}
                                    <FormLabel className="font-normal cursor-pointer">
                                      {" "}
                                      {type.label}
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
                  </CardContent>{" "}
                  <CardFooter>
                    {" "}
                    <Button
                      type="submit"
                      disabled={updateConfigMutation.isPending}
                      data-testid="button-save-config"
                    >
                      {" "}
                      {updateConfigMutation.isPending && (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      )}
                      Save Configuration
                    </Button>{" "}
                  </CardFooter>{" "}
                </Card>{" "}
              </form>{" "}
            </Form>
          )}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
