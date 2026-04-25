import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { Link, useLocation, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { DataCollectionDisclaimer } from "@/components/ui/data-collection-disclaimer";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  Shield,
  User,
  Users,
  Layers,
  Crown,
  Zap,
  Rocket,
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

const consultationFormSchema = z.object({
  complianceTrack: z.string().min(1, "Please select a compliance track"),
  industry: z.string().min(1, "Please select your industry"),
  fullName: z.string().min(2, "Full name is required"),
  workEmail: z.string().email("Please enter a valid work email"),
  phone: z.string().optional(),
  companyName: z.string().min(1, "Company name is required"),
  jobTitle: z.string().min(1, "Job title is required"),
  companySize: z.string().min(1, "Please select company size"),
  primaryRegulations: z.array(z.string()).min(1, "Select at least one regulation"),
  auditDate: z.string().optional(),
  currentTools: z.string().optional(),
  biggestChallenge: z.string().optional(),
  preferredTimeSlot: z.string().min(1, "Please select a preferred time"),
  timezone: z.string().min(1, "Please select your timezone"),
  additionalNotes: z.string().optional(),
});

type ConsultationFormValues = z.infer<typeof consultationFormSchema>;

const companySizes = [
  { value: "1-10", label: "1-10 employees" },
  { value: "10-50", label: "10-50 employees" },
  { value: "51-200", label: "51-200 employees" },
  { value: "201-500", label: "201-500 employees" },
  { value: "501-1000", label: "501-1,000 employees" },
  { value: "1000-5000", label: "1,000-5,000 employees" },
  { value: "5000+", label: "5,000+ employees" },
];

const industries = [
  { value: "banking", label: "Banking & Financial Services" },
  { value: "fintech", label: "Fintech" },
  { value: "healthcare", label: "Healthcare & Life Sciences" },
  { value: "insurance", label: "Insurance" },
  { value: "crypto_exchange", label: "Crypto Exchange" },
  { value: "defi", label: "DeFi / Web3 Protocol" },
  { value: "dao", label: "DAO" },
  { value: "nft_gaming", label: "NFT / Gaming" },
  { value: "payments", label: "Payments / Remittance" },
  { value: "saas", label: "SaaS / Technology" },
  { value: "other", label: "Other" },
];

const complianceTracks = [
  {
    value: "traditional",
    label: "Traditional GRC",
    description: "SOC 2, GDPR, HIPAA, ISO 27001, PCI DSS",
  },
  {
    value: "blockchain",
    label: "Blockchain & Web3",
    description: "MiCA, DORA, Travel Rule, GENIUS Act + Traditional",
  },
  {
    value: "both",
    label: "Both / Not Sure",
    description: "We'll help you determine the right path",
  },
];

const regulations = [
  { value: "gdpr", label: "GDPR" },
  { value: "ccpa", label: "CCPA/CPRA" },
  { value: "hipaa", label: "HIPAA" },
  { value: "soc2", label: "SOC 2 Type II" },
  { value: "iso27001", label: "ISO 27001" },
  { value: "pci_dss", label: "PCI-DSS" },
  { value: "dora", label: "DORA" },
  { value: "mica", label: "MiCA" },
  { value: "fedramp", label: "FedRAMP" },
  { value: "other", label: "Other" },
];

const timeSlots = [
  { value: "morning_early", label: "Early Morning (8am - 10am)" },
  { value: "morning_late", label: "Late Morning (10am - 12pm)" },
  { value: "afternoon_early", label: "Early Afternoon (12pm - 2pm)" },
  { value: "afternoon_late", label: "Late Afternoon (2pm - 5pm)" },
];

const timezones = [
  { value: "America/New_York", label: "Eastern Time (ET)" },
  { value: "America/Chicago", label: "Central Time (CT)" },
  { value: "America/Denver", label: "Mountain Time (MT)" },
  { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
  { value: "Europe/London", label: "GMT/BST (London)" },
  { value: "Europe/Paris", label: "CET (Paris/Berlin)" },
  { value: "Asia/Singapore", label: "SGT (Singapore)" },
  { value: "Asia/Tokyo", label: "JST (Tokyo)" },
];

const tierInfo: Record<
  string,
  { name: string; icon: typeof Shield; color: string; duration: string; callType: string }
> = {
  diy: {
    name: "DIY",
    icon: Rocket,
    color: "text-emerald-400",
    duration: "15 minutes",
    callType: "Quick Fit Call",
  },
  starter: {
    name: "Starter",
    icon: Zap,
    color: "text-sky-400",
    duration: "15 minutes",
    callType: "Quick Fit Call",
  },
  professional: {
    name: "Professional",
    icon: Layers,
    color: "text-blue-400",
    duration: "30 minutes",
    callType: "Onboarding Call",
  },
  enterprise: {
    name: "Enterprise",
    icon: Shield,
    color: "text-[#64FFDA]",
    duration: "45 minutes",
    callType: "Discovery Call",
  },
  custom: {
    name: "Custom",
    icon: Crown,
    color: "text-amber-400",
    duration: "60 minutes",
    callType: "Enterprise Consultation",
  },
};

export default function ConsultationBooking() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const tier = searchParams.get("tier") || "professional";
  const score = searchParams.get("score") || "0";

  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const tierData = tierInfo[tier] || tierInfo.professional;
  const TierIcon = tierData.icon;

  const form = useForm<ConsultationFormValues>({
    resolver: zodResolver(consultationFormSchema),
    defaultValues: {
      complianceTrack: "",
      industry: "",
      fullName: "",
      workEmail: "",
      phone: "",
      companyName: "",
      jobTitle: "",
      companySize: "",
      primaryRegulations: [],
      auditDate: "",
      currentTools: "",
      biggestChallenge: "",
      preferredTimeSlot: "",
      timezone: "",
      additionalNotes: "",
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data: ConsultationFormValues) => {
      return apiRequest("POST", "/api/consultation-requests", {
        ...data,
        recommendedTier: tier,
        complexityScore: parseInt(score),
        source: "qualification_quiz",
      });
    },
    onSuccess: () => {
      setIsSubmitted(true);
    },
    onError: () => {
      toast({
        title: "Submission failed",
        description: "Please try again or contact us directly.",
        variant: "destructive",
      });
    },
  });

  const steps = [
    { id: "track", title: "Your Track", icon: Layers },
    { id: "contact", title: "Contact Info", icon: User },
    { id: "company", title: "Company Details", icon: Building2 },
    { id: "compliance", title: "Compliance Needs", icon: Shield },
    { id: "scheduling", title: "Schedule Call", icon: Calendar },
  ];

  const progress = ((currentStep + 1) / steps.length) * 100;

  const canProceed = () => {
    const values = form.getValues();
    switch (currentStep) {
      case 0:
        return values.complianceTrack && values.industry;
      case 1:
        return values.fullName && values.workEmail;
      case 2:
        return values.companyName && values.jobTitle && values.companySize;
      case 3:
        return values.primaryRegulations.length > 0;
      case 4:
        return values.preferredTimeSlot && values.timezone;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      form.handleSubmit((data) => submitMutation.mutate(data))();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  if (isSubmitted) {
    return (
      <div
        className={isAuthenticated ? "flex flex-col" : "min-h-screen relative flex flex-col"}
        data-testid="consultation-booking-success"
      >
        {" "}
        {!isAuthenticated && <GradientBackground />}
        {!isAuthenticated && (
          <header className="relative z-10 flex items-center justify-between p-4 border-b border-white/10">
            {" "}
            <div className="flex items-center gap-4">
              {" "}
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/10"
                asChild
                data-testid="button-back"
                aria-label="Go back"
              >
                <Link href="/">
                  {" "}
                  <ArrowLeft className="h-4 w-4" />{" "}
                </Link>
              </Button>{" "}
              <Link href="/">
                {" "}
                <div className="flex items-center gap-3 cursor-pointer" data-testid="link-home">
                  {" "}
                  <img src={halogateLogoUrl} alt="Halogate" className="h-8 w-8 rounded-lg" />{" "}
                  <span className="text-xl font-bold text-white">Halogate</span>{" "}
                </div>{" "}
              </Link>{" "}
            </div>{" "}
            <ThemeToggle />{" "}
          </header>
        )}
        <main
          className={
            isAuthenticated
              ? "flex-1 flex items-center justify-center p-6"
              : "relative z-10 flex-1 flex items-center justify-center p-6"
          }
        >
          {" "}
          <div className="max-w-lg w-full text-center space-y-6">
            {" "}
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#64FFDA]/20">
              {" "}
              <CheckCircle2 className="h-10 w-10 text-[#64FFDA]" />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <h1 className="text-2xl font-bold text-white">Discovery Call Scheduled</h1>{" "}
              <p className="text-gray-400">
                {" "}
                Thank you for your interest in Halogate {tierData.name}
              </p>{" "}
            </div>{" "}
            <Card className="border-[#64FFDA]/30 bg-white/5 backdrop-blur-sm text-left">
              {" "}
              <CardContent className="pt-6 space-y-4">
                {" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <Mail className="h-5 w-5 text-[#64FFDA] mt-0.5" />{" "}
                  <div>
                    {" "}
                    <div className="text-sm text-gray-400">Confirmation sent to</div>{" "}
                    <div className="text-white">{form.getValues("workEmail")}</div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <Clock className="h-5 w-5 text-[#64FFDA] mt-0.5" />{" "}
                  <div>
                    {" "}
                    <div className="text-sm text-gray-400">What to expect</div>{" "}
                    <div className="text-white">
                      {tierData.duration} {tierData.callType} with a solutions engineer
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <Users className="h-5 w-5 text-[#64FFDA] mt-0.5" />{" "}
                  <div>
                    {" "}
                    <div className="text-sm text-gray-400">Next steps</div>{" "}
                    <div className="text-white">
                      Our team will reach out within 24 business hours to confirm the meeting
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <div className="flex flex-col gap-3">
              {" "}
              <Button
                size="lg"
                variant="outline"
                className="border-white/20 text-gray-300 hover:bg-white/10"
                onClick={() => setLocation("/")}
                data-testid="button-return-home"
              >
                {" "}
                Return to Home
              </Button>{" "}
              <Link
                href="/demos"
                className="text-[#64FFDA] hover:underline text-sm"
                data-testid="link-explore-demos"
              >
                {" "}
                Explore product demos while you wait
              </Link>{" "}
            </div>{" "}
          </div>{" "}
        </main>{" "}
      </div>
    );
  }

  const StepIcon = steps[currentStep]?.icon || User;

  return (
    <div
      className={isAuthenticated ? "flex flex-col" : "min-h-screen relative flex flex-col"}
      data-testid="consultation-booking-page"
    >
      {" "}
      {!isAuthenticated && <GradientBackground />}
      {!isAuthenticated && (
        <header className="relative z-10 flex items-center justify-between p-4 border-b border-white/10">
          {" "}
          <div className="flex items-center gap-4">
            {" "}
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/10"
              asChild
              data-testid="button-back"
              aria-label="Go back"
            >
              <Link href="/">
                {" "}
                <ArrowLeft className="h-4 w-4" />{" "}
              </Link>
            </Button>{" "}
            <Link href="/">
              {" "}
              <div className="flex items-center gap-3 cursor-pointer" data-testid="link-home">
                {" "}
                <img src={halogateLogoUrl} alt="Halogate" className="h-8 w-8 rounded-lg" />{" "}
                <span className="text-xl font-bold text-white">Halogate</span>{" "}
              </div>{" "}
            </Link>{" "}
          </div>{" "}
          <div className="flex items-center gap-4">
            {" "}
            <div className="flex items-center gap-2">
              {" "}
              <TierIcon className={`h-4 w-4 ${tierData.color}`} />{" "}
              <span className={`text-sm ${tierData.color}`}>{tierData.name}</span>{" "}
            </div>{" "}
            <ThemeToggle />{" "}
          </div>{" "}
        </header>
      )}
      <main
        className={
          isAuthenticated
            ? "flex-1 flex items-center justify-center p-6"
            : "relative z-10 flex-1 flex items-center justify-center p-6"
        }
      >
        {" "}
        <div className="max-w-xl w-full space-y-8">
          {" "}
          <div className="text-center space-y-2">
            {" "}
            <h1 className="text-2xl font-bold text-white">
              Schedule Your {tierData.callType}
            </h1>{" "}
            <p className="text-gray-400">
              {" "}
              {tierData.duration} call to discuss how Halogate {tierData.name} can meet your
              compliance needs
            </p>{" "}
          </div>{" "}
          <div className="space-y-2">
            {" "}
            <Progress value={progress} className="h-2" />{" "}
            <div className="flex justify-between text-xs text-gray-500">
              {" "}
              {steps.map((step, idx) => (
                <span key={step.id} className={idx <= currentStep ? "text-[#64FFDA]" : ""}>
                  {" "}
                  {step.title}
                </span>
              ))}
            </div>{" "}
          </div>{" "}
          <Form {...form}>
            {" "}
            <Card className="border-white/10 bg-white/5 backdrop-blur-sm">
              {" "}
              <CardHeader>
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="p-2 rounded-lg bg-[#64FFDA]/20">
                    {" "}
                    <StepIcon className="h-5 w-5 text-[#64FFDA]" />{" "}
                  </div>{" "}
                  <CardTitle className="text-xl text-white">
                    {steps[currentStep].title}
                  </CardTitle>{" "}
                </div>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                {currentStep === 0 && (
                  <>
                    {" "}
                    <FormField
                      control={form.control}
                      name="complianceTrack"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel className="text-gray-300">
                            Which best describes your compliance needs? *
                          </FormLabel>{" "}
                          <div className="space-y-3 mt-2">
                            {" "}
                            {complianceTracks.map((track) => (
                              <div
                                key={track.value}
                                onClick={() => field.onChange(track.value)}
                                className={`p-4 rounded-lg border cursor-pointer transition-all ${
                                  field.value === track.value
                                    ? "border-[#64FFDA] bg-[#64FFDA]/10"
                                    : "border-white/10 hover:border-white/30"
                                }`}
                                data-testid={`track-option-${track.value}`}
                              >
                                {" "}
                                <div className="font-medium text-white">{track.label}</div>{" "}
                                <div className="text-sm text-gray-400">
                                  {track.description}
                                </div>{" "}
                              </div>
                            ))}
                          </div>{" "}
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
                          <FormLabel className="text-gray-300">Industry *</FormLabel>{" "}
                          <Select onValueChange={field.onChange} value={field.value}>
                            {" "}
                            <FormControl>
                              {" "}
                              <SelectTrigger
                                className="bg-white/5 border-white/20 text-white"
                                data-testid="select-industry"
                              >
                                {" "}
                                <SelectValue placeholder="Select your industry" />{" "}
                              </SelectTrigger>{" "}
                            </FormControl>{" "}
                            <SelectContent>
                              {" "}
                              {industries.map((ind) => (
                                <SelectItem
                                  key={ind.value}
                                  value={ind.value}
                                  data-testid={`select-industry-${ind.value}`}
                                >
                                  {" "}
                                  {ind.label}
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
                {currentStep === 1 && (
                  <>
                    {" "}
                    <FormField
                      control={form.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel className="text-gray-300">Full Name *</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="John Smith"
                              className="bg-white/5 border-white/20 text-white"
                              data-testid="input-full-name"
                              {...field}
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
                          <FormLabel className="text-gray-300">Work Email *</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              type="email"
                              placeholder="john@company.com"
                              className="bg-white/5 border-white/20 text-white"
                              data-testid="input-work-email"
                              {...field}
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel className="text-gray-300">Phone (Optional)</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="+1 (555) 000-0000"
                              className="bg-white/5 border-white/20 text-white"
                              data-testid="input-phone"
                              {...field}
                            />{" "}
                          </FormControl>{" "}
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
                      name="companyName"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel className="text-gray-300">Company Name *</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="Acme Corp"
                              className="bg-white/5 border-white/20 text-white"
                              data-testid="input-company-name"
                              {...field}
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
                          <FormLabel className="text-gray-300">Job Title *</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="Chief Compliance Officer"
                              className="bg-white/5 border-white/20 text-white"
                              data-testid="input-job-title"
                              {...field}
                            />{" "}
                          </FormControl>{" "}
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
                          <FormLabel className="text-gray-300">Company Size *</FormLabel>{" "}
                          <Select onValueChange={field.onChange} value={field.value}>
                            {" "}
                            <FormControl>
                              {" "}
                              <SelectTrigger
                                className="bg-white/5 border-white/20 text-white"
                                data-testid="select-company-size"
                              >
                                {" "}
                                <SelectValue placeholder="Select company size" />{" "}
                              </SelectTrigger>{" "}
                            </FormControl>{" "}
                            <SelectContent>
                              {" "}
                              {companySizes.map((size) => (
                                <SelectItem key={size.value} value={size.value}>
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
                {currentStep === 3 && (
                  <>
                    {" "}
                    <FormField
                      control={form.control}
                      name="primaryRegulations"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel className="text-gray-300">
                            Primary Regulations *
                          </FormLabel>{" "}
                          <div className="grid grid-cols-2 gap-2 mt-2">
                            {" "}
                            {regulations.map((reg) => (
                              <div
                                key={reg.value}
                                className="flex items-center space-x-2 p-2 rounded-lg border border-white/10 hover:border-[#64FFDA]/30"
                              >
                                {" "}
                                <Checkbox
                                  id={reg.value}
                                  checked={field.value?.includes(reg.value)}
                                  onCheckedChange={(checked) => {
                                    const updated = checked
                                      ? [...(field.value || []), reg.value]
                                      : field.value?.filter((v) => v !== reg.value) || [];
                                    field.onChange(updated);
                                  }}
                                  data-testid={`checkbox-reg-${reg.value}`}
                                />{" "}
                                <label
                                  htmlFor={reg.value}
                                  className="text-sm text-gray-300 cursor-pointer"
                                >
                                  {" "}
                                  {reg.label}
                                </label>{" "}
                              </div>
                            ))}
                          </div>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="auditDate"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel className="text-gray-300">
                            Next Audit Date (Optional)
                          </FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              type="date"
                              className="bg-white/5 border-white/20 text-white"
                              data-testid="input-audit-date"
                              {...field}
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="biggestChallenge"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel className="text-gray-300">
                            Biggest Compliance Challenge (Optional)
                          </FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Textarea
                              placeholder="Tell us about your current compliance pain points..."
                              className="bg-white/5 border-white/20 text-white resize-none"
                              rows={3}
                              data-testid="textarea-challenge"
                              {...field}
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
                      name="preferredTimeSlot"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel className="text-gray-300">Preferred Time *</FormLabel>{" "}
                          <Select onValueChange={field.onChange} value={field.value}>
                            {" "}
                            <FormControl>
                              {" "}
                              <SelectTrigger
                                className="bg-white/5 border-white/20 text-white"
                                data-testid="select-time-slot"
                              >
                                {" "}
                                <SelectValue placeholder="Select preferred time" />{" "}
                              </SelectTrigger>{" "}
                            </FormControl>{" "}
                            <SelectContent>
                              {" "}
                              {timeSlots.map((slot) => (
                                <SelectItem key={slot.value} value={slot.value}>
                                  {" "}
                                  {slot.label}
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
                      name="timezone"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel className="text-gray-300">Timezone *</FormLabel>{" "}
                          <Select onValueChange={field.onChange} value={field.value}>
                            {" "}
                            <FormControl>
                              {" "}
                              <SelectTrigger
                                className="bg-white/5 border-white/20 text-white"
                                data-testid="select-timezone"
                              >
                                {" "}
                                <SelectValue placeholder="Select your timezone" />{" "}
                              </SelectTrigger>{" "}
                            </FormControl>{" "}
                            <SelectContent>
                              {" "}
                              {timezones.map((tz) => (
                                <SelectItem key={tz.value} value={tz.value}>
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
                    <FormField
                      control={form.control}
                      name="additionalNotes"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel className="text-gray-300">
                            Additional Notes (Optional)
                          </FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Textarea
                              placeholder="Anything else you'd like us to know..."
                              className="bg-white/5 border-white/20 text-white resize-none"
                              rows={3}
                              data-testid="textarea-notes"
                              {...field}
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                  </>
                )}
              </CardContent>{" "}
            </Card>{" "}
          </Form>{" "}
          <DataCollectionDisclaimer className="mt-4" />{" "}
          <div className="flex justify-between gap-4">
            {" "}
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 0}
              className="border-white/20 text-gray-300 hover:bg-white/10"
              data-testid="button-consultation-back"
            >
              {" "}
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>{" "}
            <Button
              onClick={handleNext}
              disabled={!canProceed() || submitMutation.isPending}
              className="bg-[#64FFDA] text-[#0A192F] hover:bg-[#64FFDA]/90"
              data-testid="button-consultation-next"
            >
              {" "}
              {submitMutation.isPending ? (
                "Submitting..."
              ) : currentStep === steps.length - 1 ? (
                <>
                  {" "}
                  <Calendar className="mr-2 h-4 w-4" /> Schedule Call
                </>
              ) : (
                <>
                  {" "}
                  Next
                  <ArrowRight className="ml-2 h-4 w-4" />{" "}
                </>
              )}
            </Button>{" "}
          </div>{" "}
          <p className="text-center text-sm text-gray-500">
            {" "}
            Already know what you need?{" "}
            <Link
              href="/pricing"
              className="text-[#64FFDA] hover:underline"
              data-testid="link-view-pricing"
            >
              View pricing
            </Link>{" "}
          </p>{" "}
        </div>{" "}
      </main>{" "}
    </div>
  );
}
