import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { Link } from "wouter";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Globe,
  Eye,
  Send,
  History,
  Shield,
  FileText,
  Users,
  HelpCircle,
  Settings,
  ExternalLink,
  Palette,
  Link2,
  Clock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code,
  AlertTriangle,
  Monitor,
  Smartphone,
  RefreshCw,
  Globe2,
  CheckCircle,
  XCircle,
  Loader2,
  Type,
  Square,
  Circle,
} from "lucide-react";

const configSchema = z.object({
  displayName: z.string().min(1, "Display name is required"),
  description: z.string(),
  customSlug: z
    .string()
    .min(3, "Slug must be at least 3 characters")
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, and hyphens only"),
  logoUrl: z.string().url("Must be a valid URL").or(z.literal("")),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color"),
  secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color"),
  fontFamily: z.enum(["Inter", "Open Sans", "Roboto", "Lato", "System Default"]),
  buttonStyle: z.enum(["rounded", "square", "pill"]),
  headerStyle: z.enum(["standard", "minimal", "bold"]),
  customCss: z.string().optional(),
  customDomain: z.string().optional(),
  securityEmail: z.string().email("Must be a valid email").or(z.literal("")),
  privacyEmail: z.string().email("Must be a valid email").or(z.literal("")),
  sectionsEnabled: z.object({
    security_overview: z.boolean(),
    compliance_status: z.boolean(),
    certifications: z.boolean(),
    data_handling: z.boolean(),
    contact_info: z.boolean(),
  }),
});

type ConfigFormData = z.infer<typeof configSchema>;

interface TrustCenterConfig {
  id: string;
  orgProfileId: string;
  displayName: string;
  description: string;
  logoUrl: string | null;
  primaryColor: string | null;
  secondaryColor: string | null;
  fontFamily: string | null;
  buttonStyle: string | null;
  headerStyle: string | null;
  customCss: string | null;
  customDomain: string | null;
  domainVerificationStatus: "pending" | "verified" | "failed" | null;
  sectionsEnabled: Record<string, boolean> | null;
  securityEmail: string | null;
  privacyEmail: string | null;
  customSlug: string | null;
  publishStatus: string | null;
  lastPublishedAt: string | null;
  lastPublishedBy: string | null;
}

interface Publication {
  id: string;
  version: number;
  publishedAt: string;
  publishedBy: string;
  isActive: boolean;
}

const fontFamilyOptions = [
  { value: "Inter", label: "Inter" },
  { value: "Open Sans", label: "Open Sans" },
  { value: "Roboto", label: "Roboto" },
  { value: "Lato", label: "Lato" },
  { value: "System Default", label: "System Default" },
];

const buttonStyleOptions = [
  { value: "rounded", label: "Rounded", icon: Square },
  { value: "square", label: "Square", icon: Square },
  { value: "pill", label: "Pill", icon: Circle },
];

const headerStyleOptions = [
  { value: "standard", label: "Standard" },
  { value: "minimal", label: "Minimal" },
  { value: "bold", label: "Bold" },
];

function LivePreview({
  displayName,
  description,
  primaryColor,
  secondaryColor,
  fontFamily,
  buttonStyle,
  headerStyle,
  logoUrl,
}: {
  displayName: string;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  buttonStyle: string;
  headerStyle: string;
  logoUrl: string;
}) {
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");

  const getButtonRadius = () => {
    switch (buttonStyle) {
      case "square":
        return "0";
      case "pill":
        return "9999px";
      default:
        return "6px";
    }
  };

  const getHeaderSize = () => {
    switch (headerStyle) {
      case "minimal":
        return "text-lg";
      case "bold":
        return "text-2xl font-bold";
      default:
        return "text-xl font-semibold";
    }
  };

  const getFontClass = () => {
    switch (fontFamily) {
      case "Inter":
        return "font-sans";
      case "Open Sans":
        return "font-sans";
      case "Roboto":
        return "font-sans";
      case "Lato":
        return "font-sans";
      default:
        return "font-sans";
    }
  };

  return (
    <Card>
      {" "}
      <CardHeader className="pb-3">
        {" "}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Eye className="h-5 w-5" /> Live Preview
          </CardTitle>{" "}
          <Tabs
            value={previewMode}
            onValueChange={(v) => setPreviewMode(v as "desktop" | "mobile")}
          >
            {" "}
            <TabsList className="h-8">
              {" "}
              <TabsTrigger
                value="desktop"
                className="text-xs gap-1"
                data-testid="tab-preview-desktop"
              >
                {" "}
                <Monitor className="h-3 w-3" /> Desktop
              </TabsTrigger>{" "}
              <TabsTrigger
                value="mobile"
                className="text-xs gap-1"
                data-testid="tab-preview-mobile"
              >
                {" "}
                <Smartphone className="h-3 w-3" /> Mobile
              </TabsTrigger>{" "}
            </TabsList>{" "}
          </Tabs>{" "}
        </div>{" "}
        <CardDescription>Real-time preview of your Trust Center</CardDescription>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        <div
          className={`border rounded-md overflow-hidden transition-all duration-300 ${
            previewMode === "mobile" ? "max-w-[320px] mx-auto" : "w-full"
          }`}
          data-testid="preview-container"
        >
          {" "}
          <div
            className="bg-amber-500/10 border-b border-amber-500/30 px-3 py-1.5 flex items-center gap-2"
            data-testid="banner-preview-sample"
          >
            {" "}
            <AlertTriangle className="h-3 w-3 text-amber-600 dark:text-amber-400" />{" "}
            <span className="text-xs text-amber-700 dark:text-amber-400">
              Preview — publish to replace placeholder content with your organization's live data
            </span>{" "}
          </div>{" "}
          <div
            className={`p-4 ${getFontClass()}`}
            style={{
              background: `linear-gradient(135deg, ${primaryColor}15, ${secondaryColor}10)`,
              fontFamily: fontFamily === "System Default" ? "inherit" : fontFamily,
            }}
          >
            {" "}
            <div className="flex items-center gap-3 mb-4">
              {" "}
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt="Logo"
                  className="h-8 w-auto object-contain"
                  onError={(e) => (e.currentTarget.style.display = "none")}
                  data-testid="preview-logo"
                />
              ) : (
                <div
                  className="h-8 w-8 rounded-md flex items-center justify-center"
                  style={{ backgroundColor: primaryColor }}
                  data-testid="preview-logo-placeholder"
                >
                  {" "}
                  <Shield className="h-4 w-4 text-white" />{" "}
                </div>
              )}
              <span className={getHeaderSize()} data-testid="preview-display-name">
                {" "}
                {displayName || "Your Organization"}
              </span>{" "}
            </div>{" "}
            <p className="text-sm text-muted-foreground mb-4" data-testid="preview-description">
              {" "}
              {description || "Your security and privacy commitment description will appear here."}
            </p>{" "}
            <div className="grid grid-cols-2 gap-2 mb-4">
              {" "}
              <div
                className="p-3 rounded-md text-center text-sm"
                style={{
                  backgroundColor: `${primaryColor}20`,
                  borderRadius: getButtonRadius(),
                }}
              >
                {" "}
                <Shield className="h-5 w-5 mx-auto mb-1" style={{ color: primaryColor }} />{" "}
                <span className="font-medium">Security</span>{" "}
              </div>{" "}
              <div
                className="p-3 rounded-md text-center text-sm"
                style={{
                  backgroundColor: `${secondaryColor}20`,
                  borderRadius: getButtonRadius(),
                }}
              >
                {" "}
                <FileText className="h-5 w-5 mx-auto mb-1" style={{ color: secondaryColor }} />{" "}
                <span className="font-medium">Compliance</span>{" "}
              </div>{" "}
            </div>{" "}
            <Button
              className="w-full py-2 px-4 text-white text-sm font-medium transition-colors"
              style={{
                backgroundColor: primaryColor,
                borderRadius: getButtonRadius(),
              }}
              data-testid="preview-cta-button"
              asChild
            >
              <Link href="/trust-center"> View Trust Center</Link>
            </Button>{" "}
          </div>{" "}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function DomainVerificationSection({
  customDomain,
  verificationStatus,
  onVerify,
  isVerifying,
}: {
  customDomain: string;
  verificationStatus: "pending" | "verified" | "failed" | null;
  onVerify: () => void;
  isVerifying: boolean;
}) {
  const getCnameTarget = () => {
    return "trust.halogate.io";
  };

  const getStatusBadge = () => {
    switch (verificationStatus) {
      case "verified":
        return (
          <Badge
            variant="secondary"
            className="bg-green-500/10 text-green-600"
            data-testid="badge-domain-verified"
          >
            {" "}
            <CheckCircle className="h-3 w-3 mr-1" /> Verified
          </Badge>
        );
      case "failed":
        return (
          <Badge
            variant="secondary"
            className="bg-red-500/10 text-red-600"
            data-testid="badge-domain-failed"
          >
            {" "}
            <XCircle className="h-3 w-3 mr-1" /> Failed
          </Badge>
        );
      case "pending":
        return (
          <Badge
            variant="secondary"
            className="bg-yellow-500/10 text-yellow-600"
            data-testid="badge-domain-pending"
          >
            {" "}
            <Clock className="h-3 w-3 mr-1" /> Pending
          </Badge>
        );
      default:
        return null;
    }
  };

  if (!customDomain) {
    return (
      <div className="text-center py-4 text-muted-foreground">
        {" "}
        <Globe2 className="h-8 w-8 mx-auto mb-2 opacity-50" />{" "}
        <p className="text-sm">Enter a custom domain above to see DNS instructions</p>{" "}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {" "}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        {" "}
        <span className="text-sm font-medium">Domain Status</span> {getStatusBadge()}
      </div>{" "}
      <div className="p-4 rounded-md bg-muted/50 space-y-3">
        {" "}
        <p className="text-sm font-medium">DNS Configuration</p>{" "}
        <p className="text-xs text-muted-foreground">Add the following CNAME record to</p>{" "}
        <div className="grid grid-cols-1 gap-2 text-xs">
          {" "}
          <div className="p-2 bg-background rounded border">
            {" "}
            <span className="text-muted-foreground">Type:</span>{" "}
            <span className="ml-2 font-mono">CNAME</span>{" "}
          </div>{" "}
          <div className="p-2 bg-background rounded border">
            {" "}
            <span className="text-muted-foreground">Name:</span>{" "}
            <span className="ml-2 font-mono" data-testid="text-cname-name">
              {customDomain}
            </span>{" "}
          </div>{" "}
          <div className="p-2 bg-background rounded border">
            {" "}
            <span className="text-muted-foreground">Target:</span>{" "}
            <span className="ml-2 font-mono" data-testid="text-cname-target">
              {getCnameTarget()}
            </span>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      <Button
        variant="outline"
        className="w-full"
        onClick={onVerify}
        disabled={isVerifying}
        data-testid="button-verify-domain"
      >
        {" "}
        {isVerifying ? (
          <>
            {" "}
            <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Verifying...
          </>
        ) : (
          <>
            {" "}
            <RefreshCw className="h-4 w-4 mr-2" /> Verify Domain
          </>
        )}
      </Button>{" "}
    </div>
  );
}

export default function TrustCenterSettings() {
  const { toast } = useToast();
  const [cssExpanded, setCssExpanded] = useState(false);
  const [domainVerificationStatus, setDomainVerificationStatus] = useState<
    "pending" | "verified" | "failed" | null
  >(null);

  const {
    data: configData,
    isLoading: configLoading,
    isError: configError,
  } = useQuery<{
    config: TrustCenterConfig | null;
    suggestedSlug?: string;
    companyName?: string;
  }>({
    queryKey: ["/api/trust-center/config"],
  });

  const {
    data: publications,
    isLoading: pubLoading,
    isError: pubError,
  } = useQuery<Publication[]>({
    queryKey: ["/api/trust-center/publications"],
  });

  const form = useForm<ConfigFormData>({
    resolver: zodResolver(configSchema),
    defaultValues: {
      displayName: "",
      customSlug: "",
      logoUrl: "",
      primaryColor: "#64FFDA",
      secondaryColor: "#8892B0",
      fontFamily: "Inter",
      buttonStyle: "rounded",
      headerStyle: "standard",
      customCss: "",
      customDomain: "",
      securityEmail: "",
      privacyEmail: "",
      sectionsEnabled: {
        security_overview: true,
        compliance_status: true,
        certifications: true,
        data_handling: true,
        contact_info: true,
      },
    },
  });

  useEffect(() => {
    if (configData?.config) {
      const c = configData.config;
      form.reset({
        displayName: c.displayName || "",
        description: c.description || "",
        customSlug: c.customSlug || "",
        logoUrl: c.logoUrl || "",
        primaryColor: c.primaryColor || "#64FFDA",
        secondaryColor: c.secondaryColor || "#8892B0",
        fontFamily: (c.fontFamily as ConfigFormData["fontFamily"]) || "Inter",
        buttonStyle: (c.buttonStyle as ConfigFormData["buttonStyle"]) || "rounded",
        headerStyle: (c.headerStyle as ConfigFormData["headerStyle"]) || "standard",
        customCss: c.customCss || "",
        customDomain: c.customDomain || "",
        securityEmail: c.securityEmail || "",
        privacyEmail: c.privacyEmail || "",
        sectionsEnabled: {
          security_overview: c.sectionsEnabled?.security_overview ?? true,
          compliance_status: c.sectionsEnabled?.compliance_status ?? true,
          certifications: c.sectionsEnabled?.certifications ?? true,
          data_handling: c.sectionsEnabled?.data_handling ?? true,
          contact_info: c.sectionsEnabled?.contact_info ?? true,
        },
      });
      setDomainVerificationStatus(c.domainVerificationStatus);
    } else if (configData?.suggestedSlug) {
      form.setValue("customSlug", configData.suggestedSlug);
      form.setValue("displayName", configData.companyName || "");
    }
  }, [configData, form]);

  const updateMutation = useMutation({
    mutationFn: (data: ConfigFormData) => apiRequest("PUT", "/api/trust-center/config", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trust-center/config"] });
      toast({
        title: "Settings saved",
        description: "Trust center configuration updated successfully.",
      });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save settings.", variant: "destructive" });
    },
  });

  const publishMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/trust-center/publish"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trust-center/config"] });
      queryClient.invalidateQueries({ queryKey: ["/api/trust-center/publications"] });
      toast({ title: "Published", description: "Trust center is now live and accessible to" });
    },
    onError: (error: any) => {
      toast({
        title: "Publish failed",
        description: error?.message || "Failed to publish trust center.",
        variant: "destructive",
      });
    },
  });

  const verifyDomainMutation = useMutation({
    mutationFn: async () => {
      // Demo mode: simulate domain verification without API call
      await new Promise((resolve) => setTimeout(resolve, 1200));
      return {
        status: "pending",
        message: "DNS verification in progress. This may take a few minutes.",
      };
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/trust-center/config"] });
      setDomainVerificationStatus(data.status || "pending");
      toast({
        title: "Domain verification initiated",
        description: data.message || "DNS verification in progress. This may take a few minutes.",
      });
    },
    onError: () => {
      toast({
        title: "Verification failed",
        description: "Could not verify domain",
        variant: "destructive",
      });
    },
  });

  const handleSave = (data: ConfigFormData) => {
    updateMutation.mutate(data);
  };

  const currentSlug = form.watch("customSlug");
  const publicUrl = currentSlug ? `/trust/${currentSlug}` : null;

  const watchedDisplayName = form.watch("displayName");
  const watchedDescription = form.watch("description");
  const watchedPrimaryColor = form.watch("primaryColor");
  const watchedSecondaryColor = form.watch("secondaryColor");
  const watchedFontFamily = form.watch("fontFamily");
  const watchedButtonStyle = form.watch("buttonStyle");
  const watchedHeaderStyle = form.watch("headerStyle");
  const watchedLogoUrl = form.watch("logoUrl");
  const watchedCustomDomain = form.watch("customDomain");

  if (configLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <Skeleton className="h-8 w-64" /> <Skeleton className="h-[400px] w-full" />{" "}
      </div>
    );
  }

  if (configError) {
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

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            {" "}
            <Globe className="h-6 w-6 text-primary" /> Trust Center Settings
          </h1>{" "}
          <p className="text-muted-foreground mt-1">
            Configure and publish your public-facing trust
          </p>{" "}
        </div>{" "}
        <div className="flex items-center gap-2 flex-wrap">
          {" "}
          {publicUrl && (
            <Button
              variant="outline"
              onClick={() => window.open(publicUrl, "_blank")}
              data-testid="button-preview"
            >
              {" "}
              <Eye className="h-4 w-4 mr-2" /> Preview
              <ExternalLink className="h-3 w-3 ml-1" />{" "}
            </Button>
          )}
          <Button
            onClick={() => publishMutation.mutate()}
            disabled={publishMutation.isPending || !configData?.config}
            data-testid="button-publish"
          >
            {" "}
            <Send className="h-4 w-4 mr-2" />{" "}
            {publishMutation.isPending ? "Publishing..." : "Publish"}
          </Button>{" "}
        </div>{" "}
      </div>{" "}
      {configData?.config?.publishStatus === "published" && configData.config.lastPublishedAt && (
        <Card className="bg-green-500/10 border-green-500/30">
          {" "}
          <CardContent className="py-3 flex items-center gap-3">
            {" "}
            <CheckCircle2 className="h-5 w-5 text-green-500" />{" "}
            <span className="text-sm">
              {" "}
              Last published on{" "}
              {format(new Date(configData.config.lastPublishedAt), "MMM d, yyyy 'at' h:mm a")}
            </span>{" "}
            {publicUrl && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.open(publicUrl, "_blank")}
                data-testid="button-view-live"
              >
                {" "}
                View Live
                <ExternalLink className="h-3 w-3 ml-1" />{" "}
              </Button>
            )}
          </CardContent>{" "}
        </Card>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {" "}
        <div className="lg:col-span-2 space-y-6">
          {" "}
          <Form {...form}>
            {" "}
            <form onSubmit={form.handleSubmit(handleSave)} className="space-y-6">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Settings className="h-5 w-5" /> General Settings
                  </CardTitle>{" "}
                  <CardDescription>Configure basic information for your trust</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <FormField
                    control={form.control}
                    name="displayName"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Display Name</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            placeholder="Your Organization Name"
                            {...field}
                            data-testid="input-display-name"
                          />{" "}
                        </FormControl>{" "}
                        <FormDescription>
                          {" "}
                          The name shown on your public trust center
                        </FormDescription>{" "}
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
                        <FormLabel>Description</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Textarea
                            placeholder="Brief description of your security"
                            className="min-h-[80px]"
                            {...field}
                            data-testid="input-description"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="customSlug"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel className="flex items-center gap-2">
                          {" "}
                          <Link2 className="h-4 w-4" /> Public URL Slug
                        </FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <span className="text-muted-foreground text-sm">/trust/</span>{" "}
                            <Input
                              placeholder="your-company"
                              {...field}
                              data-testid="input-slug"
                            />{" "}
                          </div>{" "}
                        </FormControl>{" "}
                        <FormDescription>
                          {" "}
                          Unique identifier for your public trust center URL
                        </FormDescription>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Palette className="h-5 w-5" /> Branding
                  </CardTitle>{" "}
                  <CardDescription>
                    Customize the appearance of your trust center
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <FormField
                    control={form.control}
                    name="logoUrl"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Logo URL</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            placeholder="https://example.com/logo.png"
                            {...field}
                            data-testid="input-logo-url"
                          />{" "}
                        </FormControl>{" "}
                        <FormDescription>
                          {" "}
                          URL to your company logo (recommended: 200x50px)
                        </FormDescription>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {" "}
                    <FormField
                      control={form.control}
                      name="primaryColor"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Primary Color</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <div className="flex items-center gap-3">
                              {" "}
                              <Input
                                type="color"
                                className="w-12 h-9 p-1 cursor-pointer"
                                {...field}
                                data-testid="input-primary-color"
                              />{" "}
                              <Input
                                value={field.value}
                                onChange={field.onChange}
                                placeholder="#64FFDA"
                                className="flex-1"
                                data-testid="input-primary-color-hex"
                              />{" "}
                            </div>{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="secondaryColor"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Secondary Color</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <div className="flex items-center gap-3">
                              {" "}
                              <Input
                                type="color"
                                className="w-12 h-9 p-1 cursor-pointer"
                                {...field}
                                data-testid="input-secondary-color"
                              />{" "}
                              <Input
                                value={field.value}
                                onChange={field.onChange}
                                placeholder="#8892B0"
                                className="flex-1"
                                data-testid="input-secondary-color-hex"
                              />{" "}
                            </div>{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                  </div>{" "}
                  <FormField
                    control={form.control}
                    name="fontFamily"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel className="flex items-center gap-2">
                          {" "}
                          <Type className="h-4 w-4" /> Font Family
                        </FormLabel>{" "}
                        <Select onValueChange={field.onChange} value={field.value}>
                          {" "}
                          <FormControl>
                            {" "}
                            <SelectTrigger data-testid="select-font-family">
                              {" "}
                              <SelectValue placeholder="Select a font family" />{" "}
                            </SelectTrigger>{" "}
                          </FormControl>{" "}
                          <SelectContent>
                            {" "}
                            {fontFamilyOptions.map((option) => (
                              <SelectItem
                                key={option.value}
                                value={option.value}
                                data-testid={`option-font-${option.value.toLowerCase().replace(" ", "-")}`}
                              >
                                {" "}
                                <span
                                  style={{
                                    fontFamily:
                                      option.value === "System Default" ? "inherit" : option.value,
                                  }}
                                >
                                  {" "}
                                  {option.label}
                                </span>{" "}
                              </SelectItem>
                            ))}
                          </SelectContent>{" "}
                        </Select>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {" "}
                    <FormField
                      control={form.control}
                      name="buttonStyle"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Button Style</FormLabel>{" "}
                          <Select onValueChange={field.onChange} value={field.value}>
                            {" "}
                            <FormControl>
                              {" "}
                              <SelectTrigger data-testid="select-button-style">
                                {" "}
                                <SelectValue placeholder="Select button style" />{" "}
                              </SelectTrigger>{" "}
                            </FormControl>{" "}
                            <SelectContent>
                              {" "}
                              {buttonStyleOptions.map((option) => (
                                <SelectItem
                                  key={option.value}
                                  value={option.value}
                                  data-testid={`option-button-${option.value}`}
                                >
                                  {" "}
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>{" "}
                          </Select>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="headerStyle"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Header Style</FormLabel>{" "}
                          <Select onValueChange={field.onChange} value={field.value}>
                            {" "}
                            <FormControl>
                              {" "}
                              <SelectTrigger data-testid="select-header-style">
                                {" "}
                                <SelectValue placeholder="Select header style" />{" "}
                              </SelectTrigger>{" "}
                            </FormControl>{" "}
                            <SelectContent>
                              {" "}
                              {headerStyleOptions.map((option) => (
                                <SelectItem
                                  key={option.value}
                                  value={option.value}
                                  data-testid={`option-header-${option.value}`}
                                >
                                  {" "}
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>{" "}
                          </Select>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Collapsible open={cssExpanded} onOpenChange={setCssExpanded}>
                {" "}
                <Card>
                  {" "}
                  <CardHeader className="pb-3">
                    {" "}
                    <CollapsibleTrigger asChild>
                      <button
                        type="button"
                        className="flex items-center justify-between w-full text-left"
                        data-testid="button-toggle-custom-css"
                      >
                        {" "}
                        <CardTitle className="flex items-center gap-2">
                          {" "}
                          <Code className="h-5 w-5" /> Advanced: Custom CSS
                        </CardTitle>{" "}
                        {cssExpanded ? (
                          <ChevronUp className="h-5 w-5 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-muted-foreground" />
                        )}
                      </button>
                    </CollapsibleTrigger>{" "}
                    <CardDescription>Add custom CSS</CardDescription>{" "}
                  </CardHeader>{" "}
                  <CollapsibleContent>
                    {" "}
                    <CardContent className="space-y-4">
                      {" "}
                      <div className="flex items-start gap-2 p-3 rounded-md bg-yellow-500/10 border border-yellow-500/30">
                        {" "}
                        <AlertTriangle className="h-5 w-5 text-yellow-600 shrink-0 mt-0.5" />{" "}
                        <div className="text-sm">
                          {" "}
                          <p className="font-medium text-yellow-600">Security Warning</p>{" "}
                          <p className="text-muted-foreground mt-1">
                            Custom CSS can potentially be used for malicious
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <FormField
                        control={form.control}
                        name="customCss"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Custom CSS</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Textarea
                                placeholder={`/* Custom CSS styles */\n.trust-center-header {\n /* your styles here */\n}`}
                                className="min-h-[200px] font-mono text-sm"
                                {...field}
                                data-testid="textarea-custom-css"
                              />{" "}
                            </FormControl>{" "}
                            <FormDescription>
                              {" "}
                              CSS will be scoped to your trust center page. Use standard CSS syntax.
                            </FormDescription>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                    </CardContent>{" "}
                  </CollapsibleContent>{" "}
                </Card>{" "}
              </Collapsible>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Globe2 className="h-5 w-5" /> Custom Domain
                  </CardTitle>{" "}
                  <CardDescription>Use your own domain for the trust center</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <FormField
                    control={form.control}
                    name="customDomain"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Custom Domain</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            placeholder="trust.yourcompany.com"
                            {...field}
                            data-testid="input-custom-domain"
                          />{" "}
                        </FormControl>{" "}
                        <FormDescription>
                          {" "}
                          Enter your custom subdomain for the trust center
                        </FormDescription>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <DomainVerificationSection
                    customDomain={watchedCustomDomain || ""}
                    verificationStatus={domainVerificationStatus}
                    onVerify={() => verifyDomainMutation.mutate()}
                    isVerifying={verifyDomainMutation.isPending}
                  />{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Users className="h-5 w-5" /> Contact Information
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <FormField
                    control={form.control}
                    name="securityEmail"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Security Contact Email</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            type="email"
                            placeholder="security@company.com"
                            {...field}
                            data-testid="input-security-email"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                  <FormField
                    control={form.control}
                    name="privacyEmail"
                    render={({ field }) => (
                      <FormItem>
                        {" "}
                        <FormLabel>Privacy Contact Email</FormLabel>{" "}
                        <FormControl>
                          {" "}
                          <Input
                            type="email"
                            placeholder="privacy@company.com"
                            {...field}
                            data-testid="input-privacy-email"
                          />{" "}
                        </FormControl>{" "}
                        <FormMessage />{" "}
                      </FormItem>
                    )}
                  />{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle>Sections</CardTitle>{" "}
                  <CardDescription>Choose which sections to display on your</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  {[
                    {
                      key: "security_overview",
                      label: "Security Overview",
                      icon: Shield,
                      desc: "General security practices and policies",
                    },
                    {
                      key: "compliance_status",
                      label: "Compliance Status",
                      icon: FileText,
                      desc: "Regulatory compliance certifications",
                    },
                    {
                      key: "certifications",
                      label: "Certifications",
                      icon: CheckCircle2,
                      desc: "Security and compliance certifications",
                    },
                    {
                      key: "data_handling",
                      label: "Data Handling",
                      icon: FileText,
                      desc: "How data is processed and protected",
                    },
                    {
                      key: "contact_info",
                      label: "Contact Information",
                      icon: Users,
                      desc: "Security and privacy contacts",
                    },
                  ].map(({ key, label, icon: Icon, desc }) => (
                    <FormField
                      key={key}
                      control={form.control}
                      name={`sectionsEnabled.${key}` as any}
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between gap-4 p-3 rounded-md border">
                          {" "}
                          <div className="flex items-center gap-3">
                            {" "}
                            <Icon className="h-5 w-5 text-muted-foreground" />{" "}
                            <div>
                              {" "}
                              <FormLabel className="text-sm font-medium">{label}</FormLabel>{" "}
                              <FormDescription className="text-xs">{desc}</FormDescription>{" "}
                            </div>{" "}
                          </div>{" "}
                          <FormControl>
                            {" "}
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid={`switch-${key}`}
                            />{" "}
                          </FormControl>{" "}
                        </FormItem>
                      )}
                    />
                  ))}
                </CardContent>{" "}
                <CardFooter>
                  {" "}
                  <Button
                    type="submit"
                    disabled={updateMutation.isPending}
                    className="w-full"
                    data-testid="button-save-config"
                  >
                    {" "}
                    {updateMutation.isPending ? "Saving..." : "Save Settings"}
                  </Button>{" "}
                </CardFooter>{" "}
              </Card>{" "}
            </form>{" "}
          </Form>{" "}
        </div>{" "}
        <div className="space-y-6">
          {" "}
          <LivePreview
            displayName={watchedDisplayName}
            description={watchedDescription}
            primaryColor={watchedPrimaryColor}
            secondaryColor={watchedSecondaryColor}
            fontFamily={watchedFontFamily}
            buttonStyle={watchedButtonStyle}
            headerStyle={watchedHeaderStyle}
            logoUrl={watchedLogoUrl}
          />{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <History className="h-5 w-5" /> Publication History
              </CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {pubLoading ? (
                <div className="space-y-3">
                  {" "}
                  <Skeleton className="h-12 w-full" /> <Skeleton className="h-12 w-full" />{" "}
                </div>
              ) : publications && publications.length > 0 ? (
                <div className="space-y-3">
                  {" "}
                  {publications.slice(0, 10).map((pub) => (
                    <div
                      key={pub.id}
                      className="flex items-center justify-between gap-2 p-3 rounded-md border"
                      data-testid={`publication-${pub.id}`}
                    >
                      {" "}
                      <div className="flex items-center gap-3">
                        {" "}
                        <div className="flex flex-col">
                          {" "}
                          <span className="text-sm font-medium"> Version {pub.version}</span>{" "}
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            {" "}
                            <Clock className="h-3 w-3" />{" "}
                            {format(new Date(pub.publishedAt), "MMM d, yyyy")}
                          </span>{" "}
                        </div>{" "}
                      </div>{" "}
                      {pub.isActive && (
                        <Badge variant="secondary" className="text-xs">
                          {" "}
                          Active
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-muted-foreground">
                  {" "}
                  <HelpCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />{" "}
                  <p className="text-sm">No publications yet</p>{" "}
                  <p className="text-xs mt-1">
                    {" "}
                    Publish your trust center to make it accessible
                  </p>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <HelpCircle className="h-5 w-5" /> Help
              </CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              {" "}
              <p>
                {" "}
                Your trust center is a public-facing page that showcases your organization's
                commitment to security and privacy.
              </p>{" "}
              <p>
                {" "}
                Configure the settings, then click <strong>Publish</strong> to make your trust
                center live. Each publication creates a versioned snapshot.
              </p>{" "}
              <p>
                {" "}
                Until published, external visitors will see placeholder content marked with a
                "(Preview)" badge. Publishing replaces all placeholder content with your
                organization's verified data.
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
