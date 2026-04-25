import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
  Clock,
  Shield,
  Users,
  Zap,
  Mail,
  Building2,
  Layers,
  Wallet,
  Coins,
  Database,
  Lock,
} from "lucide-react";
const halogateLogoUrl = "/images/halogate-logo.jpg";

const waitlistFormSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  companyName: z.string().optional(),
  segment: z.string().optional(),
});

type WaitlistFormValues = z.infer<typeof waitlistFormSchema>;

const segments = [
  { value: "exchange", label: "Crypto Exchange", icon: Wallet },
  { value: "defi", label: "DeFi Protocol", icon: Layers },
  { value: "stablecoin", label: "Stablecoin Issuer", icon: Coins },
  { value: "nft", label: "NFT Marketplace", icon: Database },
  { value: "dao", label: "DAO", icon: Users },
  { value: "custodian", label: "Custodian", icon: Lock },
  { value: "enterprise", label: "Traditional Enterprise", icon: Building2 },
  { value: "other", label: "Other", icon: Shield },
];

const benefits = [
  {
    icon: Zap,
    title: "Early Access",
    description: "Be first in line for guided compliance activation",
  },
  {
    icon: Mail,
    title: "Regulatory Updates",
    description: "Weekly MiCA, DORA, and Travel Rule intelligence",
  },
  {
    icon: Shield,
    title: "Priority Onboarding",
    description: "Dedicated support when your cohort launches",
  },
  {
    icon: Clock,
    title: "Launch Timeline",
    description: "Get notified as soon as spots open",
  },
];

export default function Waitlist() {
  const [isSubmitted, setIsSubmitted] = useState(false);

  const form = useForm<WaitlistFormValues>({
    resolver: zodResolver(waitlistFormSchema),
    defaultValues: {
      email: "",
      companyName: "",
      segment: "",
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data: WaitlistFormValues) => {
      const response = await apiRequest("POST", "/api/waitlist", data);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to join waitlist");
      }
      return response.json();
    },
    onSuccess: () => {
      setIsSubmitted(true);
      if ((window as any).gtag) {
        (window as any).gtag("event", "waitlist_signup", {
          event_category: "Conversion",
          event_label: "Waitlist Form Submitted",
          value: 1,
        });
      }
    },
  });

  const onSubmit = (data: WaitlistFormValues) => {
    submitMutation.mutate(data);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background" data-testid="waitlist-success-page">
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
            <h1 className="text-2xl font-bold mb-4">You're on the list!</h1>{" "}
            <p className="text-lg text-muted-foreground mb-8">We'll notify you as soon as spots</p>{" "}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {" "}
              <Button asChild data-testid="button-gap-assessment">
                <Link href="/compliance-gap-assessment">
                  {" "}
                  Free Gap Assessment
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
          </div>{" "}
        </main>{" "}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="waitlist-page">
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
            <ThemeToggle />{" "}
            <Button variant="outline" asChild data-testid="button-request-demo-header">
              <Link href="/request-demo"> Request Demo</Link>
            </Button>{" "}
          </div>{" "}
        </div>{" "}
      </header>{" "}
      <main className="py-16 px-6">
        {" "}
        <div className="max-w-5xl mx-auto">
          {" "}
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {" "}
            <div>
              {" "}
              <Badge variant="secondary" className="mb-4 gap-2">
                {" "}
                <Clock className="w-4 h-4" /> Limited Availability
              </Badge>{" "}
              <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                {" "}
                Join the Waitlist for{" "}
                <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                  {" "}
                  Guided Compliance Activation
                </span>{" "}
              </h1>{" "}
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                We're onboarding select enterprises in cohorts to
              </p>{" "}
              <div className="grid sm:grid-cols-2 gap-4 mb-8">
                {" "}
                {benefits.map((benefit) => {
                  const Icon = benefit.icon;
                  return (
                    <div key={benefit.title} className="flex items-start gap-3">
                      {" "}
                      <div className="p-2 rounded-lg bg-primary/10">
                        {" "}
                        <Icon className="w-4 h-4 text-primary" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <p className="font-medium text-sm">{benefit.title}</p>{" "}
                        <p className="text-xs text-muted-foreground">{benefit.description}</p>{" "}
                      </div>{" "}
                    </div>
                  );
                })}
              </div>{" "}
              <div className="flex flex-wrap gap-2">
                {" "}
                {["MiCA", "DORA", "Travel Rule", "GDPR", "SOC 2"].map((reg) => (
                  <Badge key={reg} variant="outline" className="text-xs">
                    {" "}
                    {reg}
                  </Badge>
                ))}
              </div>{" "}
            </div>{" "}
            <Card className="shadow-xl border-2">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-2xl">Join the Waitlist</CardTitle>{" "}
                <CardDescription>Get early access</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <Form {...form}>
                  {" "}
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    {" "}
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Work Email *</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              type="email"
                              placeholder="you@company.com"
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
                      name="companyName"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Company Name (Optional)</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="Acme Corp"
                              {...field}
                              data-testid="input-company"
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <FormField
                      control={form.control}
                      name="segment"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Business Type (Optional)</FormLabel>{" "}
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            {" "}
                            <FormControl>
                              {" "}
                              <SelectTrigger data-testid="select-segment">
                                {" "}
                                <SelectValue placeholder="Select your business type" />{" "}
                              </SelectTrigger>{" "}
                            </FormControl>{" "}
                            <SelectContent>
                              {" "}
                              {segments.map((segment) => (
                                <SelectItem key={segment.value} value={segment.value}>
                                  {" "}
                                  {segment.label}
                                </SelectItem>
                              ))}
                            </SelectContent>{" "}
                          </Select>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <Button
                      type="submit"
                      className="w-full gap-2"
                      size="lg"
                      disabled={submitMutation.isPending}
                      data-testid="button-submit-waitlist"
                    >
                      {" "}
                      {submitMutation.isPending ? (
                        "Joining..."
                      ) : (
                        <>
                          {" "}
                          Join Waitlist
                          <ArrowRight className="w-4 h-4" />{" "}
                        </>
                      )}
                    </Button>{" "}
                    {submitMutation.isError && (
                      <p
                        className="text-sm text-destructive text-center"
                        data-testid="text-waitlist-error"
                      >
                        {" "}
                        {submitMutation.error instanceof Error
                          ? submitMutation.error.message
                          : "Something went wrong. Please try again."}
                      </p>
                    )}
                    <DataCollectionDisclaimer variant="minimal" className="mt-3" />{" "}
                  </form>{" "}
                </Form>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <div className="mt-16 text-center">
            {" "}
            <p className="text-muted-foreground mb-4">Need to talk to our team now?</p>{" "}
            <Button variant="outline" asChild data-testid="button-request-demo-bottom">
              <Link href="/request-demo">
                {" "}
                Request Enterprise Demo
                <ArrowRight className="w-4 h-4 ml-2" />{" "}
              </Link>
            </Button>{" "}
          </div>{" "}
        </div>{" "}
      </main>{" "}
    </div>
  );
}
