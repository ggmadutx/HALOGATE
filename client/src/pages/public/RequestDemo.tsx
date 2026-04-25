import { useState, useEffect } from "react";
import { PLATFORM_STATS } from "@/lib/platform-constants";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { DataCollectionDisclaimer } from "@/components/ui/data-collection-disclaimer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { PublicLayout } from "@/components/public/PublicLayout";
import { apiRequest } from "@/lib/queryClient";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Shield,
  Clock,
  Users,
  Lock,
  Award,
  User,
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

const demoRequestFormSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  websiteUrl: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
  industry: z.string().min(1, "Please select your industry"),
  companySize: z.string().min(1, "Please select company size"),
  complianceChallenges: z.array(z.string()).optional(),
  annualBudget: z.string().optional(),
  timeline: z.string().optional(),
  fullName: z.string().min(2, "Full name is required"),
  workEmail: z.string().email("Please enter a valid work email"),
  phone: z.string().optional(),
  jobTitle: z.string().optional(),
  referralSource: z.string().optional(),
  preferredTimeSlots: z.array(z.string()).optional(),
  timezone: z.string().optional(),
});

type DemoRequestFormValues = z.infer<typeof demoRequestFormSchema>;

const industries = [
  { value: "defi", label: "DeFi" },
  { value: "nft", label: "NFT" },
  { value: "exchange", label: "Exchange" },
  { value: "custodian", label: "Custodian" },
  { value: "fintech", label: "FinTech" },
  { value: "other", label: "Other" },
];

const companySizes = [
  { value: "1-10", label: "1-10 employees" },
  { value: "11-50", label: "11-50 employees" },
  { value: "51-200", label: "51-200 employees" },
  { value: "201-500", label: "201-500 employees" },
  { value: "500+", label: "500+ employees" },
];

const complianceChallenges = [
  { value: "gdpr_compliance", label: "GDPR compliance" },
  { value: "dsar_management", label: "DSAR management" },
  { value: "mica_dora_preparation", label: "MiCA/DORA preparation" },
  { value: "policy_documentation", label: "Policy documentation" },
  { value: "audit_preparation", label: "Audit preparation" },
  { value: "vendor_risk_management", label: "Vendor risk management" },
  { value: "training_awareness", label: "Training & awareness" },
  { value: "incident_response", label: "Incident response" },
];

const budgetRanges = [
  { value: "10k-25k", label: "$10K - $25K" },
  { value: "25k-50k", label: "$25K - $50K" },
  { value: "50k-100k", label: "$50K - $100K" },
  { value: "100k+", label: "$100K+" },
];

const timelines = [
  { value: "immediate", label: "Immediate" },
  { value: "1-3_months", label: "1-3 months" },
  { value: "3-6_months", label: "3-6 months" },
  { value: "exploring", label: "Exploring" },
];

const referralSources = [
  { value: "search", label: "Search Engine" },
  { value: "social_media", label: "Social Media" },
  { value: "referral", label: "Referral" },
  { value: "conference", label: "Conference/Event" },
  { value: "article", label: "Article/Blog" },
  { value: "other", label: "Other" },
];

const timeSlots = [
  { value: "morning", label: "Morning (9am - 12pm)" },
  { value: "afternoon", label: "Afternoon (12pm - 5pm)" },
  { value: "evening", label: "Evening (5pm - 8pm)" },
];

const timezones = [
  { value: "America/New_York", label: "Eastern Time (ET)" },
  { value: "America/Chicago", label: "Central Time (CT)" },
  { value: "America/Denver", label: "Mountain Time (MT)" },
  { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
  { value: "Europe/London", label: "London (GMT/BST)" },
  { value: "Europe/Berlin", label: "Central Europe (CET)" },
  { value: "Asia/Singapore", label: "Singapore (SGT)" },
  { value: "Asia/Tokyo", label: "Tokyo (JST)" },
];

const steps = [
  { id: 1, title: "Company Info", icon: Building2 },
  { id: 2, title: "Compliance Needs", icon: Shield },
  { id: 3, title: "Contact Info", icon: User },
];

const trustBadges = [
  {
    icon: Shield,
    text: `${PLATFORM_STATS.frameworks} Frameworks, ${PLATFORM_STATS.controls} Controls`,
  },
  { icon: Lock, text: "Crypto-Shredding & BYOK" },
  { icon: Award, text: "Audit-Ready Evidence" },
];

export default function RequestDemo() {
  const { isAuthenticated } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    document.title = "Get Started | Halogate";

    const setMetaTag = (property: string, content: string, isProperty = true) => {
      const attr = isProperty ? "property" : "name";
      let meta = document.querySelector(`meta[${attr}="${property}"]`);
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute(attr, property);
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", content);
    };

    setMetaTag(
      "description",
      "Get started with Halogate. Schedule a personalized demo to see how our compliance automation platform helps crypto companies achieve ISO 27001, SOC 2, and regulatory readiness.",
      false,
    );
    setMetaTag("og:title", "Get Started | Halogate");
    setMetaTag(
      "og:description",
      "Get started with Halogate. Schedule a personalized demo to see how our compliance automation platform helps crypto companies achieve ISO 27001, SOC 2, and regulatory readiness.",
    );
    setMetaTag("og:type", "website");
    setMetaTag("og:url", "https://halogate.io/request-demo");
    setMetaTag("og:site_name", "Halogate");
    setMetaTag("twitter:card", "summary_large_image", false);
    setMetaTag("twitter:title", "Get Started | Halogate", false);
    setMetaTag(
      "twitter:description",
      "Get started with Halogate. Schedule a personalized demo to see how our compliance automation platform helps crypto companies achieve ISO 27001, SOC 2, and regulatory readiness.",
      false,
    );

    return () => {
      document.title = "Halogate";
    };
  }, []);

  const form = useForm<DemoRequestFormValues>({
    resolver: zodResolver(demoRequestFormSchema),
    defaultValues: {
      companyName: "",
      websiteUrl: "",
      industry: "",
      companySize: "",
      complianceChallenges: [],
      annualBudget: "",
      timeline: "",
      fullName: "",
      workEmail: "",
      phone: "",
      jobTitle: "",
      referralSource: "",
      preferredTimeSlots: [],
      timezone: "",
    },
  });

  const { toast } = useToast();

  const submitMutation = useMutation({
    mutationFn: async (data: DemoRequestFormValues) => {
      const response = await apiRequest("POST", "/api/demo-requests", data);
      return response.json();
    },
    onSuccess: () => {
      setIsSubmitted(true);
      toast({
        title: "Demo request submitted",
        description: "We'll be in touch shortly to continue the",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Submission failed",
        description:
          error.message || "There was a problem submitting your request. Please try again.",
        variant: "destructive",
      });
    },
  });

  const validateStep = async (step: number) => {
    let fieldsToValidate: (keyof DemoRequestFormValues)[] = [];

    if (step === 1) {
      fieldsToValidate = ["companyName", "industry", "companySize"];
    } else if (step === 3) {
      fieldsToValidate = ["fullName", "workEmail"];
    }

    const result = await form.trigger(fieldsToValidate);
    return result;
  };

  const handleNext = async () => {
    const isValid = await validateStep(currentStep);
    if (isValid && currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const onSubmit = (data: DemoRequestFormValues) => {
    submitMutation.mutate(data);
  };

  if (isSubmitted) {
    const successContent = (
      <div className="py-16 px-4" data-testid="request-demo-success">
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
              Thank You for Your Interest!
            </h1>{" "}
            <p className="text-lg text-muted-foreground mb-8" data-testid="text-success-message">
              We'll be in touch shortly to
            </p>{" "}
          </div>{" "}
          <Card className="text-left" data-testid="card-next-steps">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-xl">What to Expect Next</CardTitle>{" "}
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
                  <p className="font-medium">Your situation</p>{" "}
                  <p className="text-sm text-muted-foreground">Tell us where you are</p>{" "}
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
                  <p className="font-medium">Quick gap assessment</p>{" "}
                  <p className="text-sm text-muted-foreground">
                    We'll look at what you have, what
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
                  <p className="font-medium">Honest next steps</p>{" "}
                  <p className="text-sm text-muted-foreground">If we can help, here's how</p>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            {" "}
            <Button asChild variant="outline" data-testid="button-back-home">
              <Link href="/">
                {" "}
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
              </Link>
            </Button>{" "}
            <Button asChild data-testid="button-view-pricing">
              <Link href="/pricing"> View Pricing</Link>
            </Button>{" "}
          </div>{" "}
        </div>{" "}
      </div>
    );

    if (isAuthenticated) {
      return successContent;
    }

    return <PublicLayout>{successContent}</PublicLayout>;
  }

  const formContent = (
    <div className="py-12 px-4" data-testid="request-demo-page">
      {" "}
      <div className="max-w-4xl mx-auto">
        {" "}
        <div className="text-center mb-8">
          {" "}
          <h1 className="text-2xl md:text-4xl font-bold mb-3" data-testid="text-page-title">
            {" "}
            Let's see if we can help
          </h1>{" "}
          <p className="text-muted-foreground max-w-2xl mx-auto" data-testid="text-page-subtitle">
            Quick call to understand your situation
          </p>{" "}
        </div>{" "}
        <div className="mb-8">
          {" "}
          <div className="flex items-center justify-center gap-2 mb-4">
            {" "}
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;

              return (
                <div key={step.id} className="flex items-center">
                  {" "}
                  <div
                    className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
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
                      className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${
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
                        <span className="text-sm font-medium">{step.id}</span>
                      )}
                    </div>{" "}
                    <span className="hidden sm:inline text-sm font-medium">{step.title}</span>{" "}
                  </div>{" "}
                  {index < steps.length - 1 && (
                    <div
                      className={`w-8 h-0.5 mx-2 ${
                        currentStep > step.id ? "bg-primary" : "bg-muted-foreground/30"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>{" "}
          <Progress
            value={(currentStep / 3) * 100}
            className="h-2"
            data-testid="progress-indicator"
          />{" "}
        </div>{" "}
        <div className="grid lg:grid-cols-5 gap-8">
          {" "}
          <div className="lg:col-span-3">
            {" "}
            <Card data-testid="card-demo-form">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle>
                  {" "}
                  {currentStep === 1 && "Company Information"}
                  {currentStep === 2 && "Compliance Needs"}
                  {currentStep === 3 && "Contact Information"}
                </CardTitle>{" "}
                <CardDescription>
                  {" "}
                  {currentStep === 1 && "Tell us about your organization"}
                  {currentStep === 2 && "Help us understand your compliance challenges"}
                  {currentStep === 3 && "How can we reach you?"}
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
                          name="companyName"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Company Name *</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <Input
                                  placeholder="Acme Inc."
                                  {...field}
                                  data-testid="input-company-name"
                                />{" "}
                              </FormControl>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                        <FormField
                          control={form.control}
                          name="websiteUrl"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Website URL</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <Input
                                  placeholder="https://www.example.com"
                                  {...field}
                                  data-testid="input-website-url"
                                />{" "}
                              </FormControl>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                        <FormField
                          control={form.control}
                          name="industry"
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
                                    <SelectValue placeholder="Select your industry" />{" "}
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
                          name="companySize"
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
                                      data-testid={`option-company-size-${size.value}`}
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
                      </>
                    )}
                    {currentStep === 2 && (
                      <>
                        {" "}
                        <FormField
                          control={form.control}
                          name="complianceChallenges"
                          render={() => (
                            <FormItem>
                              {" "}
                              <FormLabel>Current Compliance Challenges</FormLabel>{" "}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                                {" "}
                                {complianceChallenges.map((challenge) => (
                                  <FormField
                                    key={challenge.value}
                                    control={form.control}
                                    name="complianceChallenges"
                                    render={({ field }) => (
                                      <FormItem className="flex items-center space-x-3 space-y-0">
                                        {" "}
                                        <FormControl>
                                          {" "}
                                          <Checkbox
                                            checked={field.value?.includes(challenge.value)}
                                            onCheckedChange={(checked) => {
                                              const current = field.value || [];
                                              if (checked) {
                                                field.onChange([...current, challenge.value]);
                                              } else {
                                                field.onChange(
                                                  current.filter((v) => v !== challenge.value),
                                                );
                                              }
                                            }}
                                            data-testid={`checkbox-challenge-${challenge.value}`}
                                          />{" "}
                                        </FormControl>{" "}
                                        <FormLabel className="font-normal cursor-pointer">
                                          {" "}
                                          {challenge.label}
                                        </FormLabel>{" "}
                                      </FormItem>
                                    )}
                                  />
                                ))}
                              </div>{" "}
                            </FormItem>
                          )}
                        />{" "}
                        <FormField
                          control={form.control}
                          name="annualBudget"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Annual Compliance Budget</FormLabel>{" "}
                              <Select onValueChange={field.onChange} value={field.value}>
                                {" "}
                                <FormControl>
                                  {" "}
                                  <SelectTrigger data-testid="select-annual-budget">
                                    {" "}
                                    <SelectValue placeholder="Select budget range" />{" "}
                                  </SelectTrigger>{" "}
                                </FormControl>{" "}
                                <SelectContent>
                                  {" "}
                                  {budgetRanges.map((budget) => (
                                    <SelectItem
                                      key={budget.value}
                                      value={budget.value}
                                      data-testid={`option-budget-${budget.value}`}
                                    >
                                      {" "}
                                      {budget.label}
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
                          name="timeline"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Timeline</FormLabel>{" "}
                              <Select onValueChange={field.onChange} value={field.value}>
                                {" "}
                                <FormControl>
                                  {" "}
                                  <SelectTrigger data-testid="select-timeline">
                                    {" "}
                                    <SelectValue placeholder="Select timeline" />{" "}
                                  </SelectTrigger>{" "}
                                </FormControl>{" "}
                                <SelectContent>
                                  {" "}
                                  {timelines.map((timeline) => (
                                    <SelectItem
                                      key={timeline.value}
                                      value={timeline.value}
                                      data-testid={`option-timeline-${timeline.value}`}
                                    >
                                      {" "}
                                      {timeline.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>{" "}
                              </Select>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                      </>
                    )}
                    {currentStep === 3 && (
                      <>
                        {" "}
                        <div className="grid md:grid-cols-2 gap-4">
                          {" "}
                          <FormField
                            control={form.control}
                            name="fullName"
                            render={({ field }) => (
                              <FormItem>
                                {" "}
                                <FormLabel>Full Name *</FormLabel>{" "}
                                <FormControl>
                                  {" "}
                                  <Input
                                    placeholder="John Smith"
                                    {...field}
                                    data-testid="input-full-name"
                                  />{" "}
                                </FormControl>{" "}
                                <FormMessage />{" "}
                              </FormItem>
                            )}
                          />{" "}
                          <FormField
                            control={form.control}
                            name="workEmail"
                            render={({ field }) => (
                              <FormItem>
                                {" "}
                                <FormLabel>Work Email *</FormLabel>{" "}
                                <FormControl>
                                  {" "}
                                  <Input
                                    type="email"
                                    placeholder="john@company.com"
                                    {...field}
                                    data-testid="input-work-email"
                                  />{" "}
                                </FormControl>{" "}
                                <FormMessage />{" "}
                              </FormItem>
                            )}
                          />{" "}
                        </div>{" "}
                        <div className="grid md:grid-cols-2 gap-4">
                          {" "}
                          <FormField
                            control={form.control}
                            name="phone"
                            render={({ field }) => (
                              <FormItem>
                                {" "}
                                <FormLabel>Phone (Optional)</FormLabel>{" "}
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
                            name="jobTitle"
                            render={({ field }) => (
                              <FormItem>
                                {" "}
                                <FormLabel>Job Title</FormLabel>{" "}
                                <FormControl>
                                  {" "}
                                  <Input
                                    placeholder="Chief Compliance Officer"
                                    {...field}
                                    data-testid="input-job-title"
                                  />{" "}
                                </FormControl>{" "}
                                <FormMessage />{" "}
                              </FormItem>
                            )}
                          />{" "}
                        </div>{" "}
                        <FormField
                          control={form.control}
                          name="referralSource"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>How did you hear about us?</FormLabel>{" "}
                              <Select onValueChange={field.onChange} value={field.value}>
                                {" "}
                                <FormControl>
                                  {" "}
                                  <SelectTrigger data-testid="select-referral-source">
                                    {" "}
                                    <SelectValue placeholder="Select an option" />{" "}
                                  </SelectTrigger>{" "}
                                </FormControl>{" "}
                                <SelectContent>
                                  {" "}
                                  {referralSources.map((source) => (
                                    <SelectItem
                                      key={source.value}
                                      value={source.value}
                                      data-testid={`option-referral-${source.value}`}
                                    >
                                      {" "}
                                      {source.label}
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
                          name="preferredTimeSlots"
                          render={() => (
                            <FormItem>
                              {" "}
                              <FormLabel>Preferred Demo Time</FormLabel>{" "}
                              <div className="flex flex-wrap gap-4 mt-2">
                                {" "}
                                {timeSlots.map((slot) => (
                                  <FormField
                                    key={slot.value}
                                    control={form.control}
                                    name="preferredTimeSlots"
                                    render={({ field }) => (
                                      <FormItem className="flex items-center space-x-2 space-y-0">
                                        {" "}
                                        <FormControl>
                                          {" "}
                                          <Checkbox
                                            checked={field.value?.includes(slot.value)}
                                            onCheckedChange={(checked) => {
                                              const current = field.value || [];
                                              if (checked) {
                                                field.onChange([...current, slot.value]);
                                              } else {
                                                field.onChange(
                                                  current.filter((v) => v !== slot.value),
                                                );
                                              }
                                            }}
                                            data-testid={`checkbox-time-${slot.value}`}
                                          />{" "}
                                        </FormControl>{" "}
                                        <FormLabel className="font-normal cursor-pointer text-sm">
                                          {" "}
                                          {slot.label}
                                        </FormLabel>{" "}
                                      </FormItem>
                                    )}
                                  />
                                ))}
                              </div>{" "}
                            </FormItem>
                          )}
                        />{" "}
                        <FormField
                          control={form.control}
                          name="timezone"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Timezone</FormLabel>{" "}
                              <Select onValueChange={field.onChange} value={field.value}>
                                {" "}
                                <FormControl>
                                  {" "}
                                  <SelectTrigger data-testid="select-timezone">
                                    {" "}
                                    <SelectValue placeholder="Select timezone" />{" "}
                                  </SelectTrigger>{" "}
                                </FormControl>{" "}
                                <SelectContent>
                                  {" "}
                                  {timezones.map((tz) => (
                                    <SelectItem
                                      key={tz.value}
                                      value={tz.value}
                                      data-testid={`option-timezone-${tz.value}`}
                                    >
                                      {" "}
                                      {tz.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>{" "}
                              </Select>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                      </>
                    )}
                    <div className="flex justify-between gap-4 pt-4">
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
                      {currentStep < 3 ? (
                        <Button type="button" onClick={handleNext} data-testid="button-next">
                          {" "}
                          Next
                          <ArrowRight className="ml-2 h-4 w-4" />{" "}
                        </Button>
                      ) : (
                        <div className="flex flex-col items-end gap-2">
                          {" "}
                          <DataCollectionDisclaimer className="mt-4" />{" "}
                          <Button
                            type="submit"
                            disabled={submitMutation.isPending}
                            data-testid="button-submit"
                          >
                            {" "}
                            {submitMutation.isPending ? "Submitting..." : "Get Started"}
                          </Button>{" "}
                        </div>
                      )}
                    </div>{" "}
                  </form>{" "}
                </Form>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <div className="lg:col-span-2 space-y-6">
            {" "}
            <Card data-testid="card-demo-expectations">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg">What to Expect</CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <Clock className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />{" "}
                  <span className="text-sm text-muted-foreground">
                    A quick conversation to understand your situation
                  </span>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <Shield className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />{" "}
                  <span className="text-sm text-muted-foreground">
                    Honest assessment of how we can help
                  </span>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <Users className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />{" "}
                  <span className="text-sm text-muted-foreground">
                    {" "}
                    Direct access to the people who built the platform
                  </span>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-trust-badges">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg">Platform Highlights</CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="flex flex-wrap gap-4">
                  {" "}
                  {trustBadges.map((badge, index) => {
                    const Icon = badge.icon;
                    return (
                      <div
                        key={index}
                        className="flex items-center gap-2 px-3 py-2 bg-muted/50 rounded-md"
                        data-testid={`badge-trust-${index}`}
                      >
                        {" "}
                        <Icon className="h-4 w-4 text-primary" />{" "}
                        <span className="text-sm font-medium">{badge.text}</span>{" "}
                      </div>
                    );
                  })}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );

  if (isAuthenticated) {
    return formContent;
  }

  return <PublicLayout>{formContent}</PublicLayout>;
}
