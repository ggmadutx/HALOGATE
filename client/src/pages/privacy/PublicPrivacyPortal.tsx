import { useState } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Shield,
  Search,
  CheckCircle,
  Clock,
  AlertCircle,
  AlertTriangle,
  Loader2,
  ExternalLink,
  Mail,
  Phone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
const privacyPortalHeroImage = "/images/halogate-logo.jpg";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const REQUEST_TYPE_LABELS: Record<string, { label: string; description: string }> = {
  access: { label: "Access My Data", description: "Request a copy of all personal data we" },
  deletion: {
    label: "Delete My Data",
    description: "Request deletion of your personal data from our",
  },
  correction: {
    label: "Correct My Data",
    description: "Request correction of inaccurate personal data",
  },
  portability: {
    label: "Export My Data",
    description: "Receive your data in a portable, machine-readable format",
  },
  opt_out: { label: "Opt Out", description: "Opt out of data processing, sales, or targeted" },
  other: { label: "Other Request", description: "Submit a custom privacy-related request" },
};

const STATUS_CONFIG: Record<
  string,
  { label: string; variant: "default" | "secondary" | "outline"; icon: typeof Clock }
> = {
  submitted: { label: "Submitted", variant: "secondary", icon: Clock },
  pending_verification: { label: "Pending Verification", variant: "outline", icon: AlertCircle },
  in_progress: { label: "In Progress", variant: "default", icon: Loader2 },
  completed: { label: "Completed", variant: "default", icon: CheckCircle },
  rejected: { label: "Rejected", variant: "secondary", icon: AlertCircle },
};

const dsarFormSchema = z.object({
  requestType: z.string().min(1, "Please select a request type"),
  requesterName: z.string().min(2, "Name must be at least 2 characters"),
  requesterEmail: z.string().email("Please enter a valid email address"),
  requesterPhone: z.string().optional(),
  description: z.string().optional(),
});

type DsarFormData = z.infer<typeof dsarFormSchema>;

interface PortalConfig {
  brandingName: string | null;
  brandingLogo: string | null;
  primaryColor: string | null;
  welcomeMessage: string | null;
  privacyPolicyUrl: string | null;
  contactEmail: string | null;
  enabledRequestTypes: string[];
  customFields: Array<{
    id: string;
    label: string;
    type: string;
    required: boolean;
    options?: string[];
  }>;
}

interface StatusResult {
  trackingCode: string;
  requestType: string;
  status: string;
  submittedAt: string;
  estimatedCompletionDate: string | null;
}

export default function PublicPrivacyPortal() {
  const { orgSlug } = useParams<{ orgSlug: string }>();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("submit");
  const [trackingCodeInput, setTrackingCodeInput] = useState("");
  const [submittedTrackingCode, setSubmittedTrackingCode] = useState<string | null>(null);
  const [statusResult, setStatusResult] = useState<StatusResult | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  const {
    data: config,
    isLoading,
    isError,
    error,
  } = useQuery<PortalConfig>({
    queryKey: ["/api/privacy-portal", orgSlug, "config"],
    queryFn: () =>
      fetch(`/api/privacy-portal/${orgSlug}/config`).then((res) => {
        if (!res.ok) throw new Error("Portal not found");
        return res.json();
      }),
    enabled: !!orgSlug,
  });

  const form = useForm<DsarFormData>({
    resolver: zodResolver(dsarFormSchema),
    defaultValues: {
      requestType: "",
      requesterName: "",
      requesterEmail: "",
      requesterPhone: "",
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data: DsarFormData) => {
      const response = await fetch(`/api/privacy-portal/${orgSlug}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Submission failed");
      }
      return response.json();
    },
    onSuccess: (data) => {
      setSubmittedTrackingCode(data.trackingCode);
      form.reset();
      toast({
        title: "Request Submitted",
        description: "Your privacy request submitted successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Submission Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const checkStatusMutation = useMutation({
    mutationFn: async (trackingCode: string) => {
      const response = await fetch(`/api/privacy-portal/status/${trackingCode}`);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Request not found");
      }
      return response.json();
    },
    onSuccess: (data) => {
      setStatusResult(data);
      setStatusError(null);
    },
    onError: (error: Error) => {
      setStatusResult(null);
      setStatusError(error.message);
    },
  });

  const onSubmit = (data: DsarFormData) => {
    submitMutation.mutate(data);
  };

  const onCheckStatus = () => {
    if (trackingCodeInput.trim()) {
      checkStatusMutation.mutate(trackingCodeInput.trim());
    }
  };

  const primaryColor = config?.primaryColor || "#64FFDA";

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        {" "}
        <div className="text-center space-y-4">
          {" "}
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />{" "}
          <p className="text-muted-foreground">Loading portal...</p>{" "}
        </div>{" "}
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

  if (error || !config) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        {" "}
        <Card className="max-w-md w-full mx-4">
          {" "}
          <CardHeader className="text-center">
            {" "}
            <AlertCircle className="h-12 w-12 mx-auto text-destructive mb-4" />{" "}
            <CardTitle>Portal Not Found</CardTitle>{" "}
            <CardDescription>This privacy portal is not available or has</CardDescription>{" "}
          </CardHeader>{" "}
        </Card>{" "}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {" "}
      <header className="border-b bg-card">
        {" "}
        <div className="max-w-4xl mx-auto px-4 py-6">
          {" "}
          <div className="flex items-center gap-4">
            {" "}
            {config.brandingLogo ? (
              <img src={config.brandingLogo} alt="Logo" className="h-10 w-auto" />
            ) : (
              <div
                className="h-10 w-10 rounded-md flex items-center justify-center"
                style={{ backgroundColor: primaryColor }}
              >
                {" "}
                <Shield className="h-6 w-6 text-background" />{" "}
              </div>
            )}
            <div>
              {" "}
              <h1 className="text-xl font-semibold" data-testid="text-portal-name">
                {" "}
                {config.brandingName || "Privacy Portal"}
              </h1>{" "}
              <p className="text-sm text-muted-foreground">
                Data Subject Access Request Portal
              </p>{" "}
            </div>{" "}
          </div>{" "}
          <div className="relative mt-6 rounded-xl overflow-hidden border border-[#2D3F54]">
            {" "}
            <img
              src={privacyPortalHeroImage}
              alt="Privacy portal - data subject access requests"
              className="w-full h-auto opacity-80"
            />{" "}
          </div>{" "}
        </div>{" "}
      </header>{" "}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {" "}
        {config.welcomeMessage && (
          <div className="mb-8 p-4 rounded-md bg-muted/50">
            {" "}
            <p className="text-muted-foreground" data-testid="text-welcome-message">
              {config.welcomeMessage}
            </p>{" "}
          </div>
        )}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          {" "}
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            {" "}
            <TabsTrigger value="submit" data-testid="tab-submit">
              Submit Request
            </TabsTrigger>{" "}
            <TabsTrigger value="status" data-testid="tab-status">
              Check Status
            </TabsTrigger>{" "}
          </TabsList>{" "}
          <TabsContent value="submit" className="space-y-6">
            {" "}
            {submittedTrackingCode ? (
              <Card>
                {" "}
                <CardHeader className="text-center">
                  {" "}
                  <CheckCircle
                    className="h-12 w-12 mx-auto mb-4"
                    style={{ color: primaryColor }}
                  />{" "}
                  <CardTitle>Request Submitted Successfully</CardTitle>{" "}
                  <CardDescription>Your privacy request has been received</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <div className="p-4 bg-muted rounded-md text-center">
                    {" "}
                    <Label className="text-sm text-muted-foreground">Your Tracking Code</Label>{" "}
                    <p
                      className="text-2xl font-mono font-bold mt-1"
                      data-testid="text-tracking-code"
                    >
                      {" "}
                      {submittedTrackingCode}
                    </p>{" "}
                    <p className="text-sm text-muted-foreground mt-2">
                      {" "}
                      Save this code to check the status of your request
                    </p>{" "}
                  </div>{" "}
                </CardContent>{" "}
                <CardFooter className="flex flex-wrap justify-center gap-4">
                  {" "}
                  <Button
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(submittedTrackingCode);
                      toast({ title: "Copied", description: "Tracking code copied to clipboard" });
                    }}
                    data-testid="button-copy-code"
                  >
                    {" "}
                    Copy Code
                  </Button>{" "}
                  <Button
                    onClick={() => {
                      setSubmittedTrackingCode(null);
                      setActiveTab("submit");
                    }}
                    data-testid="button-new-request"
                  >
                    {" "}
                    Submit Another Request
                  </Button>{" "}
                </CardFooter>{" "}
              </Card>
            ) : (
              <Form {...form}>
                {" "}
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {" "}
                  <Card>
                    {" "}
                    <CardHeader>
                      {" "}
                      <CardTitle>Submit a Privacy Request</CardTitle>{" "}
                      <CardDescription>
                        Choose the type of request and provide your
                      </CardDescription>{" "}
                    </CardHeader>{" "}
                    <CardContent className="space-y-6">
                      {" "}
                      <FormField
                        control={form.control}
                        name="requestType"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Request Type</FormLabel>{" "}
                            <Select onValueChange={field.onChange} value={field.value}>
                              {" "}
                              <FormControl>
                                {" "}
                                <SelectTrigger data-testid="select-request-type">
                                  {" "}
                                  <SelectValue placeholder="Select a request type" />{" "}
                                </SelectTrigger>{" "}
                              </FormControl>{" "}
                              <SelectContent>
                                {" "}
                                {config.enabledRequestTypes.map((type) => (
                                  <SelectItem
                                    key={type}
                                    value={type}
                                    data-testid={`option-${type}`}
                                  >
                                    {" "}
                                    {REQUEST_TYPE_LABELS[type]?.label || type}
                                  </SelectItem>
                                ))}
                              </SelectContent>{" "}
                            </Select>{" "}
                            {field.value && REQUEST_TYPE_LABELS[field.value] && (
                              <FormDescription>
                                {" "}
                                {REQUEST_TYPE_LABELS[field.value].description}
                              </FormDescription>
                            )}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <div className="grid gap-4 md:grid-cols-2">
                        {" "}
                        <FormField
                          control={form.control}
                          name="requesterName"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Full Name</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <Input
                                  placeholder="John Doe"
                                  {...field}
                                  data-testid="input-name"
                                />{" "}
                              </FormControl>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                        <FormField
                          control={form.control}
                          name="requesterEmail"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Email Address</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <Input
                                  type="email"
                                  placeholder="john@example.com"
                                  {...field}
                                  data-testid="input-email"
                                />{" "}
                              </FormControl>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                      </div>{" "}
                      <FormField
                        control={form.control}
                        name="requesterPhone"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Phone Number (Optional)</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                type="tel"
                                placeholder="+1 (555) 000-0000"
                                {...field}
                                data-testid="input-phone"
                              />{" "}
                            </FormControl>{" "}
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
                            <FormLabel>Additional Details (Optional)</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Textarea
                                placeholder="Provide any additional information that may help"
                                className="min-h-[100px]"
                                {...field}
                                data-testid="input-description"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                    </CardContent>{" "}
                    <CardFooter>
                      {" "}
                      <Button
                        type="submit"
                        className="w-full"
                        disabled={submitMutation.isPending}
                        data-testid="button-submit"
                      >
                        {" "}
                        {submitMutation.isPending && (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        )}
                        Submit Request
                      </Button>{" "}
                    </CardFooter>{" "}
                  </Card>{" "}
                </form>{" "}
              </Form>
            )}
          </TabsContent>{" "}
          <TabsContent value="status" className="space-y-6">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle>Check Request Status</CardTitle>{" "}
                <CardDescription>Enter your tracking code to check the status</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <div className="flex gap-3">
                  {" "}
                  <div className="flex-1">
                    {" "}
                    <Input
                      placeholder="Enter your tracking code"
                      value={trackingCodeInput}
                      onChange={(e) => setTrackingCodeInput(e.target.value.toUpperCase())}
                      className="font-mono"
                      data-testid="input-tracking-code"
                    />{" "}
                  </div>{" "}
                  <Button
                    onClick={onCheckStatus}
                    disabled={!trackingCodeInput.trim() || checkStatusMutation.isPending}
                    data-testid="button-check-status"
                  >
                    {" "}
                    {checkStatusMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                    <span className="ml-2">Check</span>{" "}
                  </Button>{" "}
                </div>{" "}
                {statusError && (
                  <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-md">
                    {" "}
                    <p className="text-destructive text-sm" data-testid="text-status-error">
                      {statusError}
                    </p>{" "}
                  </div>
                )}
                {statusResult && (
                  <div className="p-4 bg-muted rounded-md space-y-4" data-testid="status-result">
                    {" "}
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      {" "}
                      <div>
                        {" "}
                        <p className="text-sm text-muted-foreground">Tracking Code</p>{" "}
                        <p
                          className="font-mono font-medium"
                          data-testid="text-result-tracking-code"
                        >
                          {" "}
                          {statusResult.trackingCode}
                        </p>{" "}
                      </div>{" "}
                      <Badge
                        variant={STATUS_CONFIG[statusResult.status]?.variant || "secondary"}
                        data-testid="badge-status"
                      >
                        {" "}
                        {STATUS_CONFIG[statusResult.status]?.label || statusResult.status}
                      </Badge>{" "}
                    </div>{" "}
                    <div className="grid gap-4 md:grid-cols-2">
                      {" "}
                      <div>
                        {" "}
                        <p className="text-sm text-muted-foreground">Request Type</p>{" "}
                        <p className="font-medium" data-testid="text-result-type">
                          {" "}
                          {REQUEST_TYPE_LABELS[statusResult.requestType]?.label ||
                            statusResult.requestType}
                        </p>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <p className="text-sm text-muted-foreground">Submitted</p>{" "}
                        <p className="font-medium" data-testid="text-result-date">
                          {" "}
                          {new Date(statusResult.submittedAt).toLocaleDateString()}
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    {statusResult.estimatedCompletionDate && (
                      <div>
                        {" "}
                        <p className="text-sm text-muted-foreground">Estimated Completion</p>{" "}
                        <p className="font-medium" data-testid="text-result-eta">
                          {" "}
                          {new Date(statusResult.estimatedCompletionDate).toLocaleDateString()}
                        </p>{" "}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>{" "}
            </Card>{" "}
          </TabsContent>{" "}
        </Tabs>{" "}
        <footer className="mt-12 pt-6 border-t text-center text-sm text-muted-foreground space-y-2">
          {" "}
          {config.privacyPolicyUrl && (
            <a
              href={config.privacyPolicyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:underline"
              data-testid="link-privacy-policy"
            >
              {" "}
              Privacy Policy <ExternalLink className="h-3 w-3" />{" "}
            </a>
          )}
          {config.contactEmail && (
            <p className="flex items-center justify-center gap-2">
              {" "}
              <Mail className="h-4 w-4" />{" "}
              <a
                href={`mailto:${config.contactEmail}`}
                className="hover:underline"
                data-testid="link-contact-email"
              >
                {" "}
                {config.contactEmail}
              </a>{" "}
            </p>
          )}
        </footer>{" "}
      </main>{" "}
    </div>
  );
}
