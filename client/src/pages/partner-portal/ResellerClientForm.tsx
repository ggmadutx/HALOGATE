import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Link, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Shield,
  Users,
  User,
  Briefcase,
  Mail,
  Phone,
  Globe,
  FileText,
  Handshake,
  Loader2,
  AlertCircle,
  Copy,
  Check,
} from "lucide-react";
const halogateLogoUrl = "/images/halogate-logo.jpg";

function GradientBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {" "}
      {/* Base gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, hsl(var(--surface-deep)) 0%, hsl(var(--surface-strong)) 50%, hsl(var(--background)) 100%)",
        }}
      />{" "}
      {/* Professional grid pattern */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
 linear-gradient(to right, hsl(var(--foreground) / 0.03) 1px, transparent 1px),
 linear-gradient(to bottom, hsl(var(--foreground) / 0.03) 1px, transparent 1px)
 `,
          backgroundSize: "48px 48px",
        }}
      />{" "}
      {/* Top-left corner accent */}
      <div
        className="absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl opacity-40"
        style={{
          background: "radial-gradient(circle, hsl(var(--primary) / 0.15) 0%, transparent 70%)",
        }}
      />{" "}
      {/* Bottom-right corner accent */}
      <div
        className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full blur-3xl opacity-30"
        style={{
          background: "radial-gradient(circle, hsl(var(--primary) / 0.1) 0%, transparent 70%)",
        }}
      />{" "}
    </div>
  );
}

const clientFormSchema = z.object({
  resellerPartnerCode: z.string().min(1, "Partner code is required"),
  clientCompanyName: z.string().min(2, "Company name is required"),
  clientIndustry: z.string().min(1, "Please select an industry"),
  clientCompanySize: z.string().min(1, "Please select company size"),
  clientCompanyType: z.string().min(1, "Please select company type"),
  clientWebsite: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
  primaryContactName: z.string().min(2, "Contact name is required"),
  primaryContactEmail: z.string().email("Please enter a valid email"),
  primaryContactPhone: z.string().optional(),
  primaryContactTitle: z.string().optional(),
  complianceNeeds: z.string().optional(),
  estimatedSeats: z.coerce.number().min(1, "Please enter estimated seats").optional(),
  selectedTier: z.enum(
    ["essentials", "professional", "business", "enterprise", "protocol", "exchange", "global"],
    {
      required_error: "Please select a subscription tier",
    },
  ),
  expectedCloseDate: z.string().optional(),
  resellerNotes: z.string().optional(),
});

type ClientFormValues = z.infer<typeof clientFormSchema>;

const industries = [
  { value: "defi", label: "DeFi" },
  { value: "nft", label: "NFT / Digital Assets" },
  { value: "exchange", label: "Exchange / Trading Platform" },
  { value: "custodian", label: "Custodian / Wallet Provider" },
  { value: "fintech", label: "FinTech" },
  { value: "traditional_finance", label: "Traditional Finance" },
  { value: "gaming", label: "Gaming / GameFi" },
  { value: "infrastructure", label: "Blockchain Infrastructure" },
  { value: "other", label: "Other" },
];

const companySizes = [
  { value: "1-10", label: "1-10 employees" },
  { value: "11-50", label: "11-50 employees" },
  { value: "51-200", label: "51-200 employees" },
  { value: "201-500", label: "201-500 employees" },
  { value: "500+", label: "500+ employees" },
];

const companyTypes = [
  { value: "startup", label: "Startup" },
  { value: "smb", label: "Small/Medium Business" },
  { value: "enterprise", label: "Enterprise" },
  { value: "agency", label: "Consulting/Agency" },
  { value: "government", label: "Government/Public Sector" },
];

const subscriptionTiers = [
  // Traditional track
  { value: "essentials", label: "Essentials — $20,000/yr (up to 10 users)" },
  { value: "professional", label: "Professional — $54,000/yr (up to 25 users)" },
  { value: "business", label: "Business — $108,000/yr (up to 100 users)" },
  { value: "enterprise", label: "Enterprise — $216,000+/yr (unlimited users)" },
  // Blockchain track
  { value: "protocol", label: "Protocol (Blockchain) — $75,000/yr" },
  { value: "exchange", label: "Exchange (Blockchain) — $150,000/yr" },
  { value: "global", label: "Global (Blockchain) — $300,000+/yr" },
];

const steps = [
  { id: 1, title: "Partner Verification", icon: Handshake },
  { id: 2, title: "Client Info", icon: Building2 },
  { id: 3, title: "Contact Details", icon: User },
  { id: 4, title: "Deal Info", icon: Briefcase },
];

export default function ResellerClientForm() {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submissionNumber, setSubmissionNumber] = useState("");
  const [copiedSubmissionNumber, setCopiedSubmissionNumber] = useState(false);
  const [partnerValidated, setPartnerValidated] = useState(false);
  const [partnerInfo, setPartnerInfo] = useState<{
    id: string;
    companyName: string;
    tier: string;
    discountPercentage: number;
  } | null>(null);

  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const prefillPartnerCode = params.get("partner") || "";

  const form = useForm<ClientFormValues>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: {
      resellerPartnerCode: prefillPartnerCode,
      clientCompanyName: "",
      clientIndustry: "",
      clientCompanySize: "",
      clientCompanyType: "",
      clientWebsite: "",
      primaryContactName: "",
      primaryContactEmail: "",
      primaryContactPhone: "",
      primaryContactTitle: "",
      complianceNeeds: "",
      estimatedSeats: undefined,
      selectedTier: undefined,
      expectedCloseDate: "",
      resellerNotes: "",
    },
  });

  const partnerCode = form.watch("resellerPartnerCode");

  const validatePartnerMutation = useMutation({
    mutationFn: async (code: string) => {
      const response = await fetch(`/api/reseller/validate-partner/${encodeURIComponent(code)}`);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Invalid partner code");
      }
      return response.json();
    },
    onSuccess: (data) => {
      setPartnerValidated(true);
      setPartnerInfo(data.partner);
    },
    onError: () => {
      setPartnerValidated(false);
      setPartnerInfo(null);
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data: ClientFormValues) => {
      const payload = {
        ...data,
        resellerId: partnerInfo?.id,
      };
      const response = await apiRequest("POST", "/api/reseller/clients", payload);
      return response.json();
    },
    onSuccess: (data) => {
      setSubmissionNumber(data.submissionNumber);
      setIsSubmitted(true);
    },
    onError: (error: any) => {
      toast({
        title: "Submission Failed",
        description: error.message || "Could not submit client. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleValidatePartner = () => {
    if (partnerCode) {
      validatePartnerMutation.mutate(partnerCode.toUpperCase());
    }
  };

  const validateStep = async (step: number) => {
    let fieldsToValidate: (keyof ClientFormValues)[] = [];

    if (step === 1) {
      if (!partnerValidated) {
        form.setError("resellerPartnerCode", {
          message: "Please validate your partner code first",
        });
        return false;
      }
      return true;
    } else if (step === 2) {
      fieldsToValidate = [
        "clientCompanyName",
        "clientIndustry",
        "clientCompanySize",
        "clientCompanyType",
      ];
    } else if (step === 3) {
      fieldsToValidate = ["primaryContactName", "primaryContactEmail"];
    } else if (step === 4) {
      fieldsToValidate = ["selectedTier"];
    }

    const result = await form.trigger(fieldsToValidate);
    return result;
  };

  const handleNext = async () => {
    const isValid = await validateStep(currentStep);
    if (isValid && currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const onSubmit = (data: ClientFormValues) => {
    submitMutation.mutate(data);
  };

  const copySubmissionNumber = () => {
    navigator.clipboard.writeText(submissionNumber);
    setCopiedSubmissionNumber(true);
    setTimeout(() => setCopiedSubmissionNumber(false), 2000);
  };

  if (isSubmitted) {
    return (
      <div
        className={isAuthenticated ? "" : "min-h-screen relative"}
        data-testid="reseller-client-form-success"
      >
        {" "}
        {!isAuthenticated && <GradientBackground />}
        {!isAuthenticated && (
          <header className="relative z-10 border-b border-border/40 bg-background/50 backdrop-blur-xl sticky top-0">
            {" "}
            <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
              {" "}
              <Link href="/" className="flex items-center gap-3" data-testid="link-logo">
                {" "}
                <img
                  src={halogateLogoUrl}
                  alt="Halogate"
                  className="h-9 w-9 rounded-md object-cover"
                />{" "}
                <span className="font-semibold text-lg tracking-tight">Halogate</span>{" "}
              </Link>{" "}
              <ThemeToggle />{" "}
            </div>{" "}
          </header>
        )}
        <main className="relative z-10 py-16 px-4">
          {" "}
          <div className="max-w-2xl mx-auto text-center">
            {" "}
            <div className="mb-8">
              {" "}
              <div
                className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, hsl(var(--accent-glow) / 0.3) 0%, hsl(var(--surface-deep) / 0.5) 100%)",
                  boxShadow: "0 0 30px hsl(var(--accent-glow) / 0.2)",
                }}
              >
                {" "}
                <CheckCircle2 className="h-10 w-10 text-primary" />{" "}
              </div>{" "}
              <h1 className="text-2xl md:text-4xl font-bold mb-4" data-testid="text-success-title">
                {" "}
                Client Submitted Successfully
              </h1>{" "}
              <p className="text-lg text-muted-foreground mb-6" data-testid="text-success-message">
                Your client submission has been received
              </p>{" "}
              <Card className="mb-8" data-testid="card-submission-number">
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="flex items-center justify-center gap-3">
                    {" "}
                    <span className="text-sm text-muted-foreground">
                      Submission Reference:
                    </span>{" "}
                    <code
                      className="text-lg font-mono font-semibold bg-muted px-3 py-1 rounded"
                      data-testid="text-submission-number"
                    >
                      {" "}
                      {submissionNumber}
                    </code>{" "}
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={copySubmissionNumber}
                      data-testid="button-copy-submission"
                      aria-label="Copy"
                    >
                      {" "}
                      {copiedSubmissionNumber ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            <Card className="text-left" data-testid="card-next-steps">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-xl">What Happens Next</CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 flex-shrink-0">
                    {" "}
                    <span className="text-sm font-semibold text-primary">1</span>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="font-medium">Review & Approval</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Halogate reviews the submission
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 flex-shrink-0">
                    {" "}
                    <span className="text-sm font-semibold text-primary">2</span>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="font-medium">Client Onboarding</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Once approved, we'll send onboarding materials
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 flex-shrink-0">
                    {" "}
                    <span className="text-sm font-semibold text-primary">3</span>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="font-medium">Commission Tracking</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      You'll receive confirmation
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              {" "}
              <Button
                variant="outline"
                onClick={() => {
                  setIsSubmitted(false);
                  setCurrentStep(1);
                  form.reset();
                }}
                data-testid="button-submit-another"
              >
                {" "}
                Submit Another Client
              </Button>{" "}
              <Button asChild data-testid="button-back-home">
                <Link href="/partners/portal"> Back to Home</Link>
              </Button>{" "}
              <Button asChild variant="outline" data-testid="button-track-submission">
                <Link href="/partners/clients"> Track Submissions</Link>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </main>{" "}
      </div>
    );
  }

  return (
    <div
      className={isAuthenticated ? "" : "min-h-screen relative"}
      data-testid="reseller-client-form-page"
    >
      {" "}
      {!isAuthenticated && <GradientBackground />}
      {!isAuthenticated && (
        <header className="relative z-10 border-b border-border/40 bg-background/50 backdrop-blur-xl sticky top-0">
          {" "}
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
            {" "}
            <Link href="/" className="flex items-center gap-3" data-testid="link-logo-main">
              {" "}
              <img
                src={halogateLogoUrl}
                alt="Halogate"
                className="h-9 w-9 rounded-md object-cover"
              />{" "}
              <span className="font-semibold text-lg tracking-tight">Halogate</span>{" "}
            </Link>{" "}
            <nav className="hidden md:flex items-center gap-6">
              {" "}
              <Link
                href="/pricing"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-nav-pricing"
              >
                {" "}
                Pricing
              </Link>{" "}
            </nav>{" "}
            <ThemeToggle />{" "}
          </div>{" "}
        </header>
      )}
      <main className={isAuthenticated ? "py-8 px-4" : "relative z-10 py-12 px-4"}>
        {" "}
        <div className="max-w-4xl mx-auto">
          {" "}
          <div className="text-center mb-8">
            {" "}
            <Badge variant="outline" className="mb-4" data-testid="badge-partner-portal">
              {" "}
              <Handshake className="h-3 w-3 mr-1" /> Partner Portal
            </Badge>{" "}
            <h1 className="text-2xl md:text-4xl font-bold mb-3" data-testid="text-page-title">
              {" "}
              Submit New Client
            </h1>{" "}
            <p className="text-muted-foreground max-w-2xl mx-auto" data-testid="text-page-subtitle">
              Register a new client for Halogate and earn
            </p>{" "}
          </div>{" "}
          <div className="mb-8">
            {" "}
            <div className="flex items-center justify-center gap-1 mb-4 flex-wrap">
              {" "}
              {steps.map((step, index) => {
                const Icon = step.icon;
                const isActive = currentStep === step.id;
                const isCompleted = currentStep > step.id;

                return (
                  <div key={step.id} className="flex items-center">
                    {" "}
                    <div
                      className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
                        isActive
                          ? "bg-primary/10 text-primary"
                          : isCompleted
                            ? "text-primary"
                            : "text-muted-foreground"
                      }`}
                      data-testid={`step-indicator-${step.id}`}
                    >
                      {" "}
                      <div
                        className={`flex h-7 w-7 items-center justify-center rounded-full border-2 ${
                          isActive
                            ? "border-primary bg-primary text-primary-foreground"
                            : isCompleted
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-muted-foreground/30"
                        }`}
                      >
                        {" "}
                        {isCompleted ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <span className="text-xs font-medium">{step.id}</span>
                        )}
                      </div>{" "}
                      <span className="hidden sm:inline text-sm font-medium">
                        {step.title}
                      </span>{" "}
                    </div>{" "}
                    {index < steps.length - 1 && (
                      <div
                        className={`w-6 h-0.5 mx-1 ${
                          currentStep > step.id ? "bg-primary" : "bg-muted-foreground/30"
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>{" "}
            <Progress
              value={(currentStep / 4) * 100}
              className="h-2"
              data-testid="progress-indicator"
            />{" "}
          </div>{" "}
          <div className="grid lg:grid-cols-5 gap-8">
            {" "}
            <div className="lg:col-span-3">
              {" "}
              <Card data-testid="card-client-form">
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle>
                    {" "}
                    {currentStep === 1 && "Partner Verification"}
                    {currentStep === 2 && "Client Information"}
                    {currentStep === 3 && "Primary Contact"}
                    {currentStep === 4 && "Deal Information"}
                  </CardTitle>{" "}
                  <CardDescription>
                    {" "}
                    {currentStep === 1 && "Verify your partner code to continue"}
                    {currentStep === 2 && "Tell us about the client organization"}
                    {currentStep === 3 && "Who should we contact?"}
                    {currentStep === 4 && "Deal details and notes"}
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <Form {...form}>
                    {" "}
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                      {" "}
                      {currentStep === 1 && (
                        <>
                          {" "}
                          <FormField
                            control={form.control}
                            name="resellerPartnerCode"
                            render={({ field }) => (
                              <FormItem>
                                {" "}
                                <FormLabel>Partner Code *</FormLabel>{" "}
                                <div className="flex gap-2">
                                  {" "}
                                  <FormControl>
                                    {" "}
                                    <Input
                                      placeholder="HP-XXX-XXXX"
                                      className="uppercase"
                                      {...field}
                                      onChange={(e) => {
                                        field.onChange(e.target.value.toUpperCase());
                                        setPartnerValidated(false);
                                        setPartnerInfo(null);
                                      }}
                                      data-testid="input-partner-code"
                                    />{" "}
                                  </FormControl>{" "}
                                  <Button
                                    type="button"
                                    onClick={handleValidatePartner}
                                    disabled={!partnerCode || validatePartnerMutation.isPending}
                                    data-testid="button-validate-partner"
                                  >
                                    {" "}
                                    {validatePartnerMutation.isPending ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      "Validate"
                                    )}
                                  </Button>{" "}
                                </div>{" "}
                                <FormMessage />{" "}
                                {validatePartnerMutation.isError && (
                                  <div
                                    className="flex items-center gap-2 text-sm text-destructive mt-2"
                                    data-testid="text-partner-error"
                                  >
                                    {" "}
                                    <AlertCircle className="h-4 w-4" />{" "}
                                    {validatePartnerMutation.error.message}
                                  </div>
                                )}
                              </FormItem>
                            )}
                          />{" "}
                          {partnerValidated && partnerInfo && (
                            <Card
                              className="bg-primary/5 border-primary/20"
                              data-testid="card-partner-info"
                            >
                              {" "}
                              <CardContent className="pt-4">
                                {" "}
                                <div className="flex items-center gap-3 mb-3">
                                  {" "}
                                  <CheckCircle2 className="h-5 w-5 text-primary" />{" "}
                                  <span className="font-medium text-primary">
                                    Partner Verified
                                  </span>{" "}
                                </div>{" "}
                                <div className="space-y-2 text-sm">
                                  {" "}
                                  <div className="flex justify-between">
                                    {" "}
                                    <span className="text-muted-foreground">Company:</span>{" "}
                                    <span
                                      className="font-medium"
                                      data-testid="text-partner-company"
                                    >
                                      {partnerInfo.companyName}
                                    </span>{" "}
                                  </div>{" "}
                                  <div className="flex justify-between">
                                    {" "}
                                    <span className="text-muted-foreground">
                                      Partner Tier:
                                    </span>{" "}
                                    <Badge variant="secondary" data-testid="badge-partner-tier">
                                      {partnerInfo.tier}
                                    </Badge>{" "}
                                  </div>{" "}
                                  <div className="flex justify-between">
                                    {" "}
                                    <span className="text-muted-foreground">
                                      Client Discount:
                                    </span>{" "}
                                    <span
                                      className="font-medium text-primary"
                                      data-testid="text-partner-discount"
                                    >
                                      {partnerInfo.discountPercentage}% off
                                    </span>{" "}
                                  </div>{" "}
                                </div>{" "}
                              </CardContent>{" "}
                            </Card>
                          )}
                        </>
                      )}
                      {currentStep === 2 && (
                        <>
                          {" "}
                          <FormField
                            control={form.control}
                            name="clientCompanyName"
                            render={({ field }) => (
                              <FormItem>
                                {" "}
                                <FormLabel>Client Company Name *</FormLabel>{" "}
                                <FormControl>
                                  {" "}
                                  <Input
                                    placeholder="Client Company Inc."
                                    {...field}
                                    data-testid="input-client-company"
                                  />{" "}
                                </FormControl>{" "}
                                <FormMessage />{" "}
                              </FormItem>
                            )}
                          />{" "}
                          <FormField
                            control={form.control}
                            name="clientIndustry"
                            render={({ field }) => (
                              <FormItem>
                                {" "}
                                <FormLabel>Industry *</FormLabel>{" "}
                                <Select onValueChange={field.onChange} value={field.value}>
                                  {" "}
                                  <FormControl>
                                    {" "}
                                    <SelectTrigger data-testid="select-industry">
                                      {" "}
                                      <SelectValue placeholder="Select industry" />{" "}
                                    </SelectTrigger>{" "}
                                  </FormControl>{" "}
                                  <SelectContent>
                                    {" "}
                                    {industries.map((industry) => (
                                      <SelectItem
                                        key={industry.value}
                                        value={industry.value}
                                        data-testid={`option-industry-${industry.value}`}
                                      >
                                        {" "}
                                        {industry.label}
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
                            name="clientCompanySize"
                            render={({ field }) => (
                              <FormItem>
                                {" "}
                                <FormLabel>Company Size *</FormLabel>{" "}
                                <Select onValueChange={field.onChange} value={field.value}>
                                  {" "}
                                  <FormControl>
                                    {" "}
                                    <SelectTrigger data-testid="select-company-size">
                                      {" "}
                                      <SelectValue placeholder="Select company size" />{" "}
                                    </SelectTrigger>{" "}
                                  </FormControl>{" "}
                                  <SelectContent>
                                    {" "}
                                    {companySizes.map((size) => (
                                      <SelectItem
                                        key={size.value}
                                        value={size.value}
                                        data-testid={`option-size-${size.value}`}
                                      >
                                        {" "}
                                        {size.label}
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
                            name="clientCompanyType"
                            render={({ field }) => (
                              <FormItem>
                                {" "}
                                <FormLabel>Company Type *</FormLabel>{" "}
                                <Select onValueChange={field.onChange} value={field.value}>
                                  {" "}
                                  <FormControl>
                                    {" "}
                                    <SelectTrigger data-testid="select-company-type">
                                      {" "}
                                      <SelectValue placeholder="Select company type" />{" "}
                                    </SelectTrigger>{" "}
                                  </FormControl>{" "}
                                  <SelectContent>
                                    {" "}
                                    {companyTypes.map((type) => (
                                      <SelectItem
                                        key={type.value}
                                        value={type.value}
                                        data-testid={`option-type-${type.value}`}
                                      >
                                        {" "}
                                        {type.label}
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
                            name="clientWebsite"
                            render={({ field }) => (
                              <FormItem>
                                {" "}
                                <FormLabel>Client Website</FormLabel>{" "}
                                <FormControl>
                                  {" "}
                                  <Input
                                    placeholder="https://www.client.com"
                                    {...field}
                                    data-testid="input-client-website"
                                  />{" "}
                                </FormControl>{" "}
                                <FormMessage />{" "}
                              </FormItem>
                            )}
                          />{" "}
                        </>
                      )}
                      {currentStep === 3 && (
                        <>
                          {" "}
                          <FormField
                            control={form.control}
                            name="primaryContactName"
                            render={({ field }) => (
                              <FormItem>
                                {" "}
                                <FormLabel>Contact Name *</FormLabel>{" "}
                                <FormControl>
                                  {" "}
                                  <Input
                                    placeholder="John Smith"
                                    {...field}
                                    data-testid="input-contact-name"
                                  />{" "}
                                </FormControl>{" "}
                                <FormMessage />{" "}
                              </FormItem>
                            )}
                          />{" "}
                          <FormField
                            control={form.control}
                            name="primaryContactEmail"
                            render={({ field }) => (
                              <FormItem>
                                {" "}
                                <FormLabel>Contact Email *</FormLabel>{" "}
                                <FormControl>
                                  {" "}
                                  <Input
                                    type="email"
                                    placeholder="john@client.com"
                                    {...field}
                                    data-testid="input-contact-email"
                                  />{" "}
                                </FormControl>{" "}
                                <FormMessage />{" "}
                              </FormItem>
                            )}
                          />{" "}
                          <FormField
                            control={form.control}
                            name="primaryContactPhone"
                            render={({ field }) => (
                              <FormItem>
                                {" "}
                                <FormLabel>Contact Phone</FormLabel>{" "}
                                <FormControl>
                                  {" "}
                                  <Input
                                    placeholder="+1 (555) 000-0000"
                                    {...field}
                                    data-testid="input-contact-phone"
                                  />{" "}
                                </FormControl>{" "}
                                <FormMessage />{" "}
                              </FormItem>
                            )}
                          />{" "}
                          <FormField
                            control={form.control}
                            name="primaryContactTitle"
                            render={({ field }) => (
                              <FormItem>
                                {" "}
                                <FormLabel>Job Title</FormLabel>{" "}
                                <FormControl>
                                  {" "}
                                  <Input
                                    placeholder="Head of Compliance"
                                    {...field}
                                    data-testid="input-contact-title"
                                  />{" "}
                                </FormControl>{" "}
                                <FormMessage />{" "}
                              </FormItem>
                            )}
                          />{" "}
                        </>
                      )}
                      {currentStep === 4 && (
                        <>
                          {" "}
                          <FormField
                            control={form.control}
                            name="selectedTier"
                            render={({ field }) => (
                              <FormItem>
                                {" "}
                                <FormLabel>Subscription Tier *</FormLabel>{" "}
                                <Select onValueChange={field.onChange} value={field.value}>
                                  {" "}
                                  <FormControl>
                                    {" "}
                                    <SelectTrigger data-testid="select-subscription-tier">
                                      {" "}
                                      <SelectValue placeholder="Select subscription tier" />{" "}
                                    </SelectTrigger>{" "}
                                  </FormControl>{" "}
                                  <SelectContent>
                                    {" "}
                                    {subscriptionTiers.map((tier) => (
                                      <SelectItem
                                        key={tier.value}
                                        value={tier.value}
                                        data-testid={`option-tier-${tier.value}`}
                                      >
                                        {" "}
                                        {tier.label}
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
                            name="estimatedSeats"
                            render={({ field }) => (
                              <FormItem>
                                {" "}
                                <FormLabel>Estimated Seats</FormLabel>{" "}
                                <FormControl>
                                  {" "}
                                  <Input
                                    type="number"
                                    min="1"
                                    placeholder="5"
                                    {...field}
                                    onChange={(e) =>
                                      field.onChange(
                                        e.target.value ? parseInt(e.target.value) : undefined,
                                      )
                                    }
                                    data-testid="input-estimated-seats"
                                  />{" "}
                                </FormControl>{" "}
                                <FormMessage />{" "}
                              </FormItem>
                            )}
                          />{" "}
                          <FormField
                            control={form.control}
                            name="expectedCloseDate"
                            render={({ field }) => (
                              <FormItem>
                                {" "}
                                <FormLabel>Expected Close Date</FormLabel>{" "}
                                <FormControl>
                                  {" "}
                                  <Input
                                    type="date"
                                    {...field}
                                    data-testid="input-expected-close"
                                  />{" "}
                                </FormControl>{" "}
                                <FormMessage />{" "}
                              </FormItem>
                            )}
                          />{" "}
                          <FormField
                            control={form.control}
                            name="complianceNeeds"
                            render={({ field }) => (
                              <FormItem>
                                {" "}
                                <FormLabel>Compliance Needs</FormLabel>{" "}
                                <FormControl>
                                  {" "}
                                  <Textarea
                                    placeholder="Describe the client's main compliance challenges..."
                                    className="resize-none"
                                    rows={3}
                                    {...field}
                                    data-testid="textarea-compliance-needs"
                                  />{" "}
                                </FormControl>{" "}
                                <FormDescription>
                                  {" "}
                                  What privacy/compliance challenges is the client facing?
                                </FormDescription>{" "}
                                <FormMessage />{" "}
                              </FormItem>
                            )}
                          />{" "}
                          <FormField
                            control={form.control}
                            name="resellerNotes"
                            render={({ field }) => (
                              <FormItem>
                                {" "}
                                <FormLabel>Partner Notes</FormLabel>{" "}
                                <FormControl>
                                  {" "}
                                  <Textarea
                                    placeholder="Any additional context for the Halogate team..."
                                    className="resize-none"
                                    rows={3}
                                    {...field}
                                    data-testid="textarea-partner-notes"
                                  />{" "}
                                </FormControl>{" "}
                                <FormDescription>
                                  {" "}
                                  Internal notes visible only to Halogate (not shared with client).
                                </FormDescription>{" "}
                                <FormMessage />{" "}
                              </FormItem>
                            )}
                          />{" "}
                        </>
                      )}
                      <div className="flex justify-between pt-4">
                        {" "}
                        {currentStep > 1 ? (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={handleBack}
                            data-testid="button-back"
                          >
                            {" "}
                            <ArrowLeft className="mr-2 h-4 w-4" /> Back
                          </Button>
                        ) : (
                          <div />
                        )}
                        {currentStep < 4 ? (
                          <Button
                            type="button"
                            onClick={handleNext}
                            disabled={currentStep === 1 && !partnerValidated}
                            data-testid="button-next"
                          >
                            {" "}
                            Next
                            <ArrowRight className="ml-2 h-4 w-4" />{" "}
                          </Button>
                        ) : (
                          <Button
                            type="submit"
                            disabled={submitMutation.isPending}
                            data-testid="button-submit"
                          >
                            {" "}
                            {submitMutation.isPending ? (
                              <>
                                {" "}
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...
                              </>
                            ) : (
                              "Submit Client"
                            )}
                          </Button>
                        )}
                      </div>{" "}
                      {submitMutation.isError && (
                        <div
                          className="flex items-center gap-2 text-sm text-destructive"
                          data-testid="text-submit-error"
                        >
                          {" "}
                          <AlertCircle className="h-4 w-4" /> Failed to submit client. Please try
                          again.
                        </div>
                      )}
                    </form>{" "}
                  </Form>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            <div className="lg:col-span-2 space-y-6">
              {" "}
              <Card data-testid="card-partner-benefits">
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-base flex items-center gap-2">
                    {" "}
                    <Handshake className="h-4 w-4" /> Partner Benefits
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4 text-sm">
                  {" "}
                  <div className="flex items-start gap-3">
                    {" "}
                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      {" "}
                      <Shield className="h-3 w-3 text-primary" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="font-medium">Client Discounts</p>{" "}
                      <p className="text-muted-foreground text-xs">Up to 45% discount</p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-start gap-3">
                    {" "}
                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      {" "}
                      <Users className="h-3 w-3 text-primary" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="font-medium">Referral Commission</p>{" "}
                      <p className="text-muted-foreground text-xs">
                        Earn ongoing commissions on client subscriptions.
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-start gap-3">
                    {" "}
                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      {" "}
                      <FileText className="h-3 w-3 text-primary" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="font-medium">Co-Marketing</p>{" "}
                      <p className="text-muted-foreground text-xs">
                        Access to case studies and marketing materials.
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card data-testid="card-support">
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-base flex items-center gap-2">
                    {" "}
                    <Mail className="h-4 w-4" /> Need Help?
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="text-sm text-muted-foreground">
                  {" "}
                  <p className="mb-3">
                    {" "}
                    Contact the partner team for assistance with submissions or questions about the
                    partner program.
                  </p>{" "}
                  <a
                    href="mailto:partners@halogate.io"
                    className="text-primary hover:underline"
                    data-testid="link-partner-email"
                  >
                    {" "}
                    partners@halogate.io
                  </a>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </main>{" "}
    </div>
  );
}
