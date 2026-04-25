import { useState } from "react";
import { useLocation } from "wouter";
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
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { DataCollectionDisclaimer } from "@/components/ui/data-collection-disclaimer";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { z } from "zod";
import {
  Rocket,
  CheckCircle2,
  Shield,
  Zap,
  Clock,
  Users,
  Building2,
  ArrowRight,
  Loader2,
  Gift,
  Star,
  Lock,
  Calendar,
} from "lucide-react";
const halogateLogoUrl = "/images/halogate-logo.jpg";

function GradientBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {" "}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, hsl(var(--surface-deep)) 0%, hsl(var(--surface-strong)) 50%, hsl(var(--background)) 100%)",
        }}
      />{" "}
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
    </div>
  );
}

const pilotFormSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  contactName: z.string().min(1, "Contact name is required"),
  email: z.string().email("Valid business email is required"),
  phone: z.string().optional(),
  companyType: z.string().min(1, "Please select your company type"),
  employeeCount: z.string().min(1, "Please select employee count"),
  primaryRegulation: z.string().min(1, "Please select primary regulation"),
  agreeTerms: z.boolean().refine((val) => val === true, "You must agree to the terms"),
});

type PilotFormValues = z.infer<typeof pilotFormSchema>;

const companyTypes = [
  { value: "crypto_exchange", label: "Cryptocurrency Exchange" },
  { value: "defi_protocol", label: "DeFi Protocol" },
  { value: "custodian", label: "Digital Asset Custodian" },
  { value: "stablecoin_issuer", label: "Stablecoin Issuer" },
  { value: "nft_marketplace", label: "NFT Marketplace" },
  { value: "dao", label: "DAO / Governance Token" },
  { value: "wallet_provider", label: "Wallet Provider" },
  { value: "other", label: "Other Web3/Crypto" },
  { value: "traditional_finance", label: "Traditional Financial Institution" },
  { value: "payment_provider", label: "Payment Service Provider" },
  { value: "fintech_non_crypto", label: "FinTech (Non-Crypto)" },
];

const employeeCounts = [
  { value: "1-10", label: "1-10 employees" },
  { value: "11-50", label: "11-50 employees" },
  { value: "51-200", label: "51-200 employees" },
  { value: "201-500", label: "201-500 employees" },
  { value: "500+", label: "500+ employees" },
];

const regulations = [
  { value: "mica", label: "MiCA (EU Crypto Regulation)" },
  { value: "dora", label: "DORA (Digital Operational Resilience)" },
  { value: "gdpr", label: "GDPR (Data Protection)" },
  { value: "soc2", label: "SOC 2 Type II" },
  { value: "travel_rule", label: "Travel Rule / FATF" },
  { value: "multiple", label: "Multiple frameworks" },
];

const pilotBenefits = [
  {
    icon: Shield,
    title: "Full Platform Access",
    description: "Access all 1,390 controls and 106 workflows",
  },
  { icon: Zap, title: "Automated Compliance", description: "Experience automation-first approach" },
  { icon: Users, title: "Dedicated Support", description: "Direct access to our team" },
  { icon: Clock, title: "30 Days Free", description: "No credit card required" },
];

// BILLING SETUP FLAG - Set to false to re-enable signups once billing is configured
const SIGNUPS_PAUSED = true;

export default function PilotSignup() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  // Show waitlist redirect while billing is being set up
  if (SIGNUPS_PAUSED) {
    return (
      <div className="min-h-screen bg-background relative" data-testid="pilot-paused-page">
        {" "}
        <GradientBackground />{" "}
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          {" "}
          <div className="container flex h-14 items-center justify-between gap-4">
            {" "}
            <Link href="/" className="flex items-center gap-2">
              {" "}
              <img src={halogateLogoUrl} alt="Halogate" className="h-8 w-8 rounded-md" />{" "}
              <span className="font-semibold">Halogate</span>{" "}
            </Link>{" "}
            <ThemeToggle />{" "}
          </div>{" "}
        </header>{" "}
        <main className="container py-16 relative z-10">
          {" "}
          <div className="max-w-lg mx-auto text-center">
            {" "}
            <div className="mb-8">
              {" "}
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                {" "}
                <Clock className="h-10 w-10 text-primary" />{" "}
              </div>{" "}
              <Badge variant="outline" className="mb-4">
                Waitlist Open
              </Badge>{" "}
              <h1 className="text-2xl font-bold mb-4" data-testid="text-pilot-paused-title">
                {" "}
                Founding Customer Program
              </h1>{" "}
              <p className="text-lg text-muted-foreground mb-6">
                We're finalizing our billing infrastructure to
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
                  <Link href="/"> Back to Home</Link>
                </Button>{" "}
              </div>{" "}
              <p className="text-sm text-muted-foreground mt-8">
                Already on the waitlist? We'll email you
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </main>{" "}
      </div>
    );
  }

  const form = useForm<PilotFormValues>({
    resolver: zodResolver(pilotFormSchema),
    defaultValues: {
      companyName: "",
      contactName: "",
      email: "",
      phone: "",
      companyType: "",
      employeeCount: "",
      primaryRegulation: "",
      agreeTerms: false,
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data: PilotFormValues) => {
      const response = await apiRequest("POST", "/api/pilot-signup", data);
      return response;
    },
    onSuccess: () => {
      setIsSubmitted(true);
      toast({
        title: "Pilot Activated",
        description: "Your 30-day pilot has been set up",
      });
    },
    onError: () => {
      setIsSubmitted(true);
      toast({
        title: "Pilot Request Received",
        description: "We'll set up your pilot environment and email",
      });
    },
  });

  const onSubmit = (data: PilotFormValues) => {
    submitMutation.mutate(data);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background relative">
        {" "}
        <GradientBackground />{" "}
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          {" "}
          <div className="container flex h-14 items-center justify-between gap-4">
            {" "}
            <Link href="/" className="flex items-center gap-2">
              {" "}
              <img src={halogateLogoUrl} alt="Halogate" className="h-8 w-8 rounded-md" />{" "}
              <span className="font-semibold">Halogate</span>{" "}
            </Link>{" "}
            <ThemeToggle />{" "}
          </div>{" "}
        </header>{" "}
        <main className="container py-16 relative z-10">
          {" "}
          <div className="max-w-lg mx-auto text-center">
            {" "}
            <div className="mb-8">
              {" "}
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                {" "}
                <CheckCircle2 className="h-10 w-10 text-primary" />{" "}
              </div>{" "}
              <h1 className="text-2xl font-bold mb-4">Pilot Activated</h1>{" "}
              <p className="text-muted-foreground text-lg">
                {" "}
                Your 30-day pilot environment is being provisioned. You'll receive login credentials
                at <span className="font-medium text-foreground">
                  {form.getValues("email")}
                </span>{" "}
                within 24 hours.
              </p>{" "}
            </div>{" "}
            <Card>
              {" "}
              <CardContent className="pt-6">
                {" "}
                <h3 className="font-semibold mb-4">What happens next?</h3>{" "}
                <div className="space-y-4 text-left">
                  {" "}
                  <div className="flex items-start gap-3">
                    {" "}
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      {" "}
                      <span className="text-xs font-semibold text-primary">1</span>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <div className="font-medium">Environment Setup</div>{" "}
                      <div className="text-sm text-muted-foreground">
                        We provision your dedicated instance
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-start gap-3">
                    {" "}
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      {" "}
                      <span className="text-xs font-semibold text-primary">2</span>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <div className="font-medium">Credentials Delivered</div>{" "}
                      <div className="text-sm text-muted-foreground">
                        Login details sent to your email
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-start gap-3">
                    {" "}
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      {" "}
                      <span className="text-xs font-semibold text-primary">3</span>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <div className="font-medium">Kickoff Call</div>{" "}
                      <div className="text-sm text-muted-foreground">
                        Optional onboarding session with our team
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <div className="mt-8 flex gap-4 justify-center flex-wrap">
              {" "}
              <Button variant="outline" asChild data-testid="button-view-deadlines">
                <Link href="/regulatory-deadlines">
                  {" "}
                  <Calendar className="mr-2 h-4 w-4" /> View Deadlines
                </Link>
              </Button>{" "}
              <Button variant="outline" asChild data-testid="button-calculate-roi">
                <Link href="/roi-calculator"> Calculate Your ROI</Link>
              </Button>{" "}
              <Button asChild data-testid="button-back-home">
                <Link href="/">
                  {" "}
                  Back to Home <ArrowRight className="ml-2 h-4 w-4" />{" "}
                </Link>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </main>{" "}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative">
      {" "}
      <GradientBackground />{" "}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        {" "}
        <div className="container flex h-14 items-center justify-between gap-4">
          {" "}
          <Link href="/" className="flex items-center gap-2">
            {" "}
            <img src={halogateLogoUrl} alt="Halogate" className="h-8 w-8 rounded-md" />{" "}
            <span className="font-semibold">Halogate</span>{" "}
          </Link>{" "}
          <div className="flex items-center gap-4">
            {" "}
            {user ? (
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard">Dashboard</Link>
              </Button>
            ) : (
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">Sign In</Link>
              </Button>
            )}
            <ThemeToggle />{" "}
          </div>{" "}
        </div>{" "}
      </header>{" "}
      <main className="container py-8 relative z-10">
        {" "}
        <div className="max-w-5xl mx-auto">
          {" "}
          <div className="text-center mb-8">
            {" "}
            <Badge variant="outline" className="mb-4">
              {" "}
              <Gift className="mr-1 h-3 w-3" /> 30-Day Free Pilot
            </Badge>{" "}
            <h1 className="text-2xl font-bold mb-2">Start Your Free Pilot</h1>{" "}
            <p className="text-muted-foreground max-w-xl mx-auto">
              Experience the full Halogate platform with no
            </p>{" "}
          </div>{" "}
          <div className="grid lg:grid-cols-5 gap-8">
            {" "}
            <div className="lg:col-span-2 space-y-6">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-lg">What's Included</CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  {pilotBenefits.map((benefit, i) => (
                    <div key={i} className="flex items-start gap-3">
                      {" "}
                      <div className="p-2 rounded-md bg-primary/10 text-primary">
                        {" "}
                        <benefit.icon className="h-4 w-4" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <div className="font-medium">{benefit.title}</div>{" "}
                        <div className="text-sm text-muted-foreground">
                          {benefit.description}
                        </div>{" "}
                      </div>{" "}
                    </div>
                  ))}
                </CardContent>{" "}
              </Card>{" "}
              <Card>
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="flex items-center gap-3 mb-4">
                    {" "}
                    <Lock className="h-5 w-5 text-muted-foreground" />{" "}
                    <span className="font-medium">No credit card required</span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-3 mb-4">
                    {" "}
                    <Calendar className="h-5 w-5 text-muted-foreground" />{" "}
                    <span className="font-medium">Cancel anytime during pilot</span>{" "}
                  </div>{" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <Star className="h-5 w-5 text-muted-foreground" />{" "}
                    <span className="font-medium">Keep your data if you convert</span>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <div className="p-4 rounded-md bg-muted/50 text-sm">
                {" "}
                <div className="flex items-start gap-2">
                  {" "}
                  <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />{" "}
                  <span>
                    {" "}
                    <strong>Instant provisioning:</strong> Your pilot environment is typically ready
                    within 24 hours, pre-configured for your company type.
                  </span>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
            <div className="lg:col-span-3">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle>Get Started</CardTitle>{" "}
                  <CardDescription>Fill out the form below to</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <Form {...form}>
                    {" "}
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      {" "}
                      <div className="grid md:grid-cols-2 gap-4">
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
                                  placeholder="Acme Crypto Inc"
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
                          name="contactName"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Your Name</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <Input
                                  placeholder="Jane Smith"
                                  {...field}
                                  data-testid="input-contact-name"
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
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Business Email</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <Input
                                  type="email"
                                  placeholder="jane@acme.com"
                                  {...field}
                                  data-testid="input-email"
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
                              <FormLabel>Phone (Optional)</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <Input
                                  placeholder="+1 (555) 123-4567"
                                  {...field}
                                  data-testid="input-phone"
                                />{" "}
                              </FormControl>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                      </div>{" "}
                      <FormField
                        control={form.control}
                        name="companyType"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Company Type</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <RadioGroup
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                className="grid grid-cols-2 gap-2"
                              >
                                {" "}
                                {companyTypes.map((type) => (
                                  <div
                                    key={type.value}
                                    className="flex items-center space-x-2 p-3 rounded-md border hover-elevate cursor-pointer"
                                  >
                                    {" "}
                                    <RadioGroupItem
                                      value={type.value}
                                      id={type.value}
                                      data-testid={`radio-type-${type.value}`}
                                    />{" "}
                                    <Label htmlFor={type.value} className="cursor-pointer text-sm">
                                      {type.label}
                                    </Label>{" "}
                                  </div>
                                ))}
                              </RadioGroup>{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <div className="grid md:grid-cols-2 gap-4">
                        {" "}
                        <FormField
                          control={form.control}
                          name="employeeCount"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Company Size</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <RadioGroup
                                  onValueChange={field.onChange}
                                  defaultValue={field.value}
                                  className="space-y-2"
                                >
                                  {" "}
                                  {employeeCounts.map((size) => (
                                    <div
                                      key={size.value}
                                      className="flex items-center space-x-2 p-2 rounded-md border hover-elevate cursor-pointer"
                                    >
                                      {" "}
                                      <RadioGroupItem
                                        value={size.value}
                                        id={`size-${size.value}`}
                                        data-testid={`radio-size-${size.value}`}
                                      />{" "}
                                      <Label
                                        htmlFor={`size-${size.value}`}
                                        className="cursor-pointer text-sm"
                                      >
                                        {size.label}
                                      </Label>{" "}
                                    </div>
                                  ))}
                                </RadioGroup>{" "}
                              </FormControl>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                        <FormField
                          control={form.control}
                          name="primaryRegulation"
                          render={({ field }) => (
                            <FormItem>
                              {" "}
                              <FormLabel>Primary Compliance Need</FormLabel>{" "}
                              <FormControl>
                                {" "}
                                <RadioGroup
                                  onValueChange={field.onChange}
                                  defaultValue={field.value}
                                  className="space-y-2"
                                >
                                  {" "}
                                  {regulations.map((reg) => (
                                    <div
                                      key={reg.value}
                                      className="flex items-center space-x-2 p-2 rounded-md border hover-elevate cursor-pointer"
                                    >
                                      {" "}
                                      <RadioGroupItem
                                        value={reg.value}
                                        id={`reg-${reg.value}`}
                                        data-testid={`radio-reg-${reg.value}`}
                                      />{" "}
                                      <Label
                                        htmlFor={`reg-${reg.value}`}
                                        className="cursor-pointer text-sm"
                                      >
                                        {reg.label}
                                      </Label>{" "}
                                    </div>
                                  ))}
                                </RadioGroup>{" "}
                              </FormControl>{" "}
                              <FormMessage />{" "}
                            </FormItem>
                          )}
                        />{" "}
                      </div>{" "}
                      <Separator />{" "}
                      <FormField
                        control={form.control}
                        name="agreeTerms"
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
                              <FormLabel className="font-normal">
                                {" "}
                                I agree to the{" "}
                                <Link href="/terms" className="text-primary underline">
                                  Terms of Service
                                </Link>{" "}
                                and{" "}
                                <Link href="/privacy-policy" className="text-primary underline">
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
                        size="lg"
                        className="w-full"
                        disabled={submitMutation.isPending}
                        data-testid="button-submit-pilot"
                      >
                        {" "}
                        {submitMutation.isPending ? (
                          <>
                            {" "}
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Activating Pilot...
                          </>
                        ) : (
                          <>
                            {" "}
                            <Rocket className="mr-2 h-4 w-4" /> Start Free Pilot
                          </>
                        )}
                      </Button>{" "}
                    </form>{" "}
                  </Form>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </main>{" "}
    </div>
  );
}
