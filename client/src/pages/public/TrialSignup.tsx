import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { DataCollectionDisclaimer } from "@/components/ui/data-collection-disclaimer";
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
import { apiRequest } from "@/lib/queryClient";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Shield,
  Users,
  Zap,
  Building2,
  Layers,
  Wallet,
  Coins,
  Database,
  Lock,
  Clock,
  CreditCard,
  Sparkles,
} from "lucide-react";
const halogateLogoUrl = "/images/halogate-logo.jpg";

const trialFormSchema = z.object({
  companyName: z.string().min(2, "Company name is required"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  companyType: z.string().min(1, "Please select a company type"),
  acceptTerms: z.boolean().refine((val) => val === true, {
    message: "You must accept the terms and conditions",
  }),
});

type TrialFormValues = z.infer<typeof trialFormSchema>;

const companyTypes = [
  { value: "exchange", label: "Crypto Exchange", icon: Wallet },
  { value: "defi", label: "DeFi Protocol", icon: Layers },
  { value: "stablecoin", label: "Stablecoin Issuer", icon: Coins },
  { value: "nft", label: "NFT Marketplace", icon: Database },
  { value: "dao", label: "DAO", icon: Users },
  { value: "custodian", label: "Custodian", icon: Lock },
  { value: "enterprise", label: "Traditional Enterprise", icon: Building2 },
  { value: "other", label: "Other", icon: Shield },
];

const trialBenefits = [
  {
    icon: Clock,
    title: "14-Day Free Trial",
    description: "Full access to explore the platform at your",
  },
  {
    icon: Sparkles,
    title: "Full Platform Access",
    description: "Try all compliance features with no restrictions",
  },
  {
    icon: CreditCard,
    title: "No Credit Card Required",
    description: "Start exploring without any payment commitment",
  },
  {
    icon: Zap,
    title: "Instant Setup",
    description: "Get started immediately with guided onboarding",
  },
];

// BILLING SETUP FLAG - Set to false to re-enable signups once billing is configured
const SIGNUPS_PAUSED = true;

export default function TrialSignup() {
  const [, setLocation] = useLocation();
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Show waitlist redirect while billing is being set up
  if (SIGNUPS_PAUSED) {
    return (
      <div className="min-h-screen bg-background" data-testid="trial-paused-page">
        {" "}
        <header className="border-b bg-background/95 backdrop-blur-sm">
          {" "}
          <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
            {" "}
            <Link href="/" className="flex items-center gap-3">
              {" "}
              <img
                src={halogateLogoUrl}
                alt="Halogate"
                className="h-10 w-10 rounded-lg object-cover"
              />{" "}
              <span className="font-bold text-lg tracking-tight">Halogate</span>{" "}
            </Link>{" "}
            <ThemeToggle />{" "}
          </div>{" "}
        </header>{" "}
        <main className="flex items-center justify-center min-h-[calc(100vh-80px)] px-6 py-16">
          {" "}
          <div className="max-w-lg w-full text-center">
            {" "}
            <div className="p-4 rounded-full bg-primary/10 w-fit mx-auto mb-6">
              {" "}
              <Clock className="w-12 h-12 text-primary" />{" "}
            </div>{" "}
            <Badge variant="outline" className="mb-4">
              Waitlist Open
            </Badge>{" "}
            <h1 className="text-2xl font-bold mb-4" data-testid="text-paused-title">
              {" "}
              Free Trial Enrollment
            </h1>{" "}
            <p className="text-lg text-muted-foreground mb-6">
              We're putting the finishing touches on our
            </p>{" "}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {" "}
              <Button asChild data-testid="button-join-waitlist">
                <Link href="/waitlist">
                  {" "}
                  Join the Waitlist
                  <ArrowRight className="w-4 h-4 ml-2" />{" "}
                </Link>
              </Button>{" "}
              <Button variant="outline" asChild data-testid="button-back-home">
                <Link href="/">
                  {" "}
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
                </Link>
              </Button>{" "}
            </div>{" "}
            <p className="text-sm text-muted-foreground mt-8">
              Already on the waitlist? We'll email you
            </p>{" "}
          </div>{" "}
        </main>{" "}
      </div>
    );
  }

  const form = useForm<TrialFormValues>({
    resolver: zodResolver(trialFormSchema),
    defaultValues: {
      companyName: "",
      email: "",
      password: "",
      companyType: "",
      acceptTerms: false,
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data: TrialFormValues) => {
      const response = await apiRequest("POST", "/api/public/trial/signup", data);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create trial account");
      }
      return response.json();
    },
    onSuccess: () => {
      setIsSubmitted(true);
      if ((window as any).gtag) {
        (window as any).gtag("event", "trial_signup", {
          event_category: "Conversion",
          event_label: "Trial Signup Completed",
          value: 1,
        });
      }
    },
  });

  const onSubmit = (data: TrialFormValues) => {
    submitMutation.mutate(data);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background" data-testid="trial-success-page">
        {" "}
        <header className="border-b bg-background/95 backdrop-blur-sm">
          {" "}
          <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
            {" "}
            <Link href="/" className="flex items-center gap-3">
              {" "}
              <img
                src={halogateLogoUrl}
                alt="Halogate"
                className="h-10 w-10 rounded-lg object-cover"
              />{" "}
              <span className="font-bold text-lg tracking-tight">Halogate</span>{" "}
            </Link>{" "}
            <ThemeToggle />{" "}
          </div>{" "}
        </header>{" "}
        <main className="flex items-center justify-center min-h-[calc(100vh-80px)] px-6 py-16">
          {" "}
          <div className="max-w-md w-full text-center">
            {" "}
            <div className="p-4 rounded-full bg-green-500/10 w-fit mx-auto mb-6">
              {" "}
              <CheckCircle2 className="w-12 h-12 text-green-500" />{" "}
            </div>{" "}
            <h1 className="text-2xl font-bold mb-4" data-testid="text-success-title">
              {" "}
              Your trial is ready!
            </h1>{" "}
            <p className="text-lg text-muted-foreground mb-8">Welcome to Halogate</p>{" "}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {" "}
              <Button
                onClick={() => setLocation("/trial-dashboard")}
                data-testid="button-go-to-dashboard"
              >
                {" "}
                Go to Dashboard
                <ArrowRight className="w-4 h-4 ml-2" />{" "}
              </Button>{" "}
              <Button variant="outline" asChild data-testid="button-back-home">
                <Link href="/">
                  {" "}
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
                </Link>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </main>{" "}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="trial-signup-page">
      {" "}
      <header className="border-b bg-background/95 backdrop-blur-sm">
        {" "}
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          {" "}
          <Link href="/" className="flex items-center gap-3">
            {" "}
            <img
              src={halogateLogoUrl}
              alt="Halogate"
              className="h-10 w-10 rounded-lg object-cover"
            />{" "}
            <span className="font-bold text-lg tracking-tight">Halogate</span>{" "}
          </Link>{" "}
          <div className="flex items-center gap-4">
            {" "}
            <Button variant="outline" size="sm" asChild data-testid="link-login">
              <Link href="/login">Log In</Link>
            </Button>{" "}
            <ThemeToggle />{" "}
          </div>{" "}
        </div>{" "}
      </header>{" "}
      <main className="py-16 px-6">
        {" "}
        <div className="max-w-6xl mx-auto">
          {" "}
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {" "}
            <div>
              {" "}
              <Badge className="mb-4" data-testid="badge-trial">
                {" "}
                <Clock className="w-3 h-3 mr-1" /> 14-Day Free Trial
              </Badge>{" "}
              <h1
                className="text-4xl md:text-5xl font-bold tracking-tight mb-4"
                data-testid="text-hero-title"
              >
                {" "}
                Start Your Free Trial
              </h1>{" "}
              <p className="text-xl text-muted-foreground mb-8">
                Experience the full power of Halogate's blockchain
              </p>{" "}
              <div className="grid sm:grid-cols-2 gap-4 mb-8">
                {" "}
                {trialBenefits.map((benefit) => (
                  <div
                    key={benefit.title}
                    className="flex items-start gap-3 p-4 rounded-lg border bg-card"
                    data-testid={`benefit-${benefit.title.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    {" "}
                    <div className="p-2 rounded-md bg-primary/10">
                      {" "}
                      <benefit.icon className="w-5 h-5 text-primary" />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <h3 className="font-semibold text-sm">{benefit.title}</h3>{" "}
                      <p className="text-xs text-muted-foreground"> {benefit.description}</p>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {" "}
                <Users className="w-4 h-4" />{" "}
                <span data-testid="text-social-proof">
                  {" "}
                  Start your compliance journey with Halogate
                </span>{" "}
              </div>{" "}
            </div>{" "}
            <Card className="shadow-lg" data-testid="card-signup-form">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle>Create your trial account</CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <Form {...form}>
                  {" "}
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    {" "}
                    <FormField
                      control={form.control}
                      name="companyName"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Company Name</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="Your company name"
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
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Work Email</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              type="email"
                              placeholder="you@company.com"
                              data-testid="input-email"
                              {...field}
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Password</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              type="password"
                              placeholder="Create a strong password"
                              data-testid="input-password"
                              {...field}
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="companyType"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Company Type</FormLabel>{" "}
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            {" "}
                            <FormControl>
                              {" "}
                              <SelectTrigger data-testid="select-company-type">
                                {" "}
                                <SelectValue placeholder="Select your company type" />{" "}
                              </SelectTrigger>{" "}
                            </FormControl>{" "}
                            <SelectContent>
                              {" "}
                              {companyTypes.map((type) => (
                                <SelectItem
                                  key={type.value}
                                  value={type.value}
                                  data-testid={`option-${type.value}`}
                                >
                                  {" "}
                                  <div className="flex items-center gap-2">
                                    {" "}
                                    <type.icon className="w-4 h-4" /> {type.label}
                                  </div>{" "}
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
                      name="acceptTerms"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          {" "}
                          <FormControl>
                            {" "}
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-terms"
                            />{" "}
                          </FormControl>{" "}
                          <div className="space-y-1 leading-none">
                            {" "}
                            <FormLabel className="text-sm font-normal">
                              {" "}
                              I accept the{" "}
                              <Link href="/terms" className="text-primary underline">
                                {" "}
                                Terms of Service
                              </Link>{" "}
                              and{" "}
                              <Link href="/privacy-policy" className="text-primary underline">
                                {" "}
                                Privacy Policy
                              </Link>{" "}
                            </FormLabel>{" "}
                            <FormMessage />{" "}
                          </div>{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <DataCollectionDisclaimer variant="minimal" className="mt-3" />{" "}
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={submitMutation.isPending}
                      data-testid="button-start-trial"
                    >
                      {" "}
                      {submitMutation.isPending ? (
                        "Creating your account..."
                      ) : (
                        <>
                          {" "}
                          Start Trial
                          <ArrowRight className="w-4 h-4 ml-2" />{" "}
                        </>
                      )}
                    </Button>{" "}
                    {submitMutation.isError && (
                      <p className="text-sm text-destructive text-center" data-testid="text-error">
                        {" "}
                        {submitMutation.error?.message || "Something went wrong. Please try again."}
                      </p>
                    )}
                  </form>{" "}
                </Form>{" "}
                <div className="mt-6 pt-6 border-t text-center text-sm text-muted-foreground">
                  {" "}
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    className="text-primary underline"
                    data-testid="link-login-bottom"
                  >
                    {" "}
                    Log in
                  </Link>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </div>{" "}
      </main>{" "}
    </div>
  );
}
