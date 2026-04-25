import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import {
  ArrowRight,
  Check,
  DollarSign,
  TrendingUp,
  Users,
  Target,
  Award,
  Briefcase,
  Scale,
  Calculator,
  Server,
  ClipboardCheck,
  GraduationCap,
  Rocket,
  Building2,
  Gavel,
  FileCheck,
} from "lucide-react";
const halogateLogoUrl = "/images/halogate-logo.jpg";

const partnerBenefits = [
  {
    icon: DollarSign,
    title: "Generous Margins",
    description: "15-40% partner discounts based on tier level",
    highlight: "Up to 40% off",
  },
  {
    icon: TrendingUp,
    title: "Recurring Revenue",
    description: "Ongoing commissions on client renewals",
    highlight: "Annual recurring",
  },
  {
    icon: Users,
    title: "Sales Support",
    description: "Co-marketing, deal registration, and training resources",
    highlight: "Full enablement",
  },
  {
    icon: Target,
    title: "Market Opportunity",
    description: "$50K-$100K+ enterprise alternatives at accessible pricing",
    highlight: "High-value deals",
  },
];

const partnerTiers = [
  {
    name: "Registered",
    discount: "15%",
    clients: "0-2 clients",
    icon: Award,
    color: "text-slate-600 dark:text-slate-400",
    bgColor: "bg-slate-100 dark:bg-slate-800/50",
  },
  {
    name: "Silver",
    discount: "25%",
    clients: "3-9 clients",
    icon: Award,
    color: "text-slate-500 dark:text-slate-400",
    bgColor: "bg-slate-200/50 dark:bg-slate-700/50",
  },
  {
    name: "Gold",
    discount: "35%",
    clients: "10-24 clients",
    icon: Award,
    color: "text-yellow-600 dark:text-yellow-400",
    bgColor: "bg-yellow-100 dark:bg-yellow-900/30",
    popular: true,
  },
  {
    name: "Platinum",
    discount: "40%",
    clients: "25+ clients",
    icon: Award,
    color: "text-purple-600 dark:text-purple-400",
    bgColor: "bg-purple-100 dark:bg-purple-900/30",
  },
];

const idealPartners = [
  {
    title: "Blockchain Consultants",
    icon: Server,
    description: "Help blockchain projects navigate compliance",
  },
  {
    title: "Crypto Law Firms",
    icon: Gavel,
    description: "Extend legal services with tech solutions",
  },
  {
    title: "Compliance Consultants",
    icon: FileCheck,
    description: "Add privacy tech to your toolkit",
  },
  {
    title: "Accounting/Audit Firms",
    icon: Calculator,
    description: "Offer clients privacy readiness",
  },
  {
    title: "MSPs & IT Consultants",
    icon: Building2,
    description: "Bundle compliance with managed services",
  },
];

const howItWorks = [
  {
    step: "01",
    title: "Apply & Get Approved",
    description: "Submit your application and our team will review",
    icon: ClipboardCheck,
  },
  {
    step: "02",
    title: "Complete Certification",
    description: "Access partner training and get certified on the",
    icon: GraduationCap,
  },
  {
    step: "03",
    title: "Start Earning",
    description: "Begin referring clients and earning commissions on every",
    icon: Rocket,
  },
];

const companyTypes = [
  { value: "blockchain_consultant", label: "Blockchain Consultant" },
  { value: "law_firm", label: "Crypto Law Firm" },
  { value: "compliance_consultant", label: "Compliance Consultant" },
  { value: "accounting_firm", label: "Accounting/Audit Firm" },
  { value: "msp", label: "MSP & IT Consultant" },
  { value: "other", label: "Other" },
];

export default function PartnerProgram() {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    document.title = "Partner Program | Halogate";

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
      "Join the Halogate partner ecosystem. Reseller and integration partnerships for compliance consultants, auditors, and technology providers.",
      false,
    );
    setMetaTag("og:title", "Partner Program | Halogate");
    setMetaTag(
      "og:description",
      "Join the Halogate partner ecosystem. Reseller and integration partnerships for compliance consultants, auditors, and technology providers.",
    );
    setMetaTag("og:type", "website");
    setMetaTag("og:url", "https://halogate.io/partner-program");
    setMetaTag("og:site_name", "Halogate");
    setMetaTag("twitter:card", "summary_large_image", false);
    setMetaTag("twitter:title", "Partner Program | Halogate", false);
    setMetaTag(
      "twitter:description",
      "Join the Halogate partner ecosystem. Reseller and integration partnerships for compliance consultants, auditors, and technology providers.",
      false,
    );

    return () => {
      document.title = "Halogate";
    };
  }, []);

  const [formData, setFormData] = useState({
    companyName: "",
    website: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    companyType: "",
    whyPartner: "",
  });

  const submitApplication = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await apiRequest("POST", "/api/partner-applications", data);
      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody.error || "Failed to submit application");
      }
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Application Submitted",
        description:
          data.message ||
          "Thank you for your interest! Our team will review your application and contact you within 48 hours.",
      });
      setFormData({
        companyName: "",
        website: "",
        contactName: "",
        contactEmail: "",
        contactPhone: "",
        companyType: "",
        whyPartner: "",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Submission Failed",
        description: error.message || "Failed to submit application. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    submitApplication.mutate(formData);
  };

  return (
    <div
      className={isAuthenticated ? "bg-background" : "min-h-screen bg-background"}
      data-testid="partner-program-page"
    >
      {" "}
      {!isAuthenticated && (
        <header
          className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
          data-testid="header-marketing"
        >
          {" "}
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 px-4 h-16">
            {" "}
            <Link href="/" className="flex items-center gap-3" data-testid="link-logo">
              {" "}
              <img
                src={halogateLogoUrl}
                alt="Halogate logo"
                className="h-9 w-9 rounded-lg object-cover"
                data-testid="img-logo-header"
              />{" "}
              <span className="font-semibold text-lg">Halogate</span>{" "}
            </Link>{" "}
            <nav className="hidden md:flex items-center gap-6">
              {" "}
              <Link
                href="/"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-home"
              >
                {" "}
                Home
              </Link>{" "}
              <Link
                href="/pricing"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-pricing"
              >
                {" "}
                Pricing
              </Link>{" "}
            </nav>{" "}
            <div className="flex items-center gap-3">
              {" "}
              <ThemeToggle />{" "}
              <Button asChild data-testid="button-login">
                <a href="/login">
                  {" "}
                  Sign In
                  <ArrowRight className="ml-2 h-4 w-4" />{" "}
                </a>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </header>
      )}
      <main>
        {" "}
        <section className="relative py-20 px-4 overflow-hidden" data-testid="section-hero">
          {" "}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, hsl(var(--surface-deep)), hsl(var(--surface-strong)), hsl(var(--background)))",
            }}
          />{" "}
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-transparent" />{" "}
          <div className="relative z-10 max-w-4xl mx-auto text-center">
            {" "}
            <Badge
              variant="outline"
              className="mb-4 text-white/80 border-white/30"
              data-testid="badge-partner"
            >
              {" "}
              Partner Program
            </Badge>{" "}
            <h1
              className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-white"
              data-testid="text-hero-title"
            >
              {" "}
              Partner with Halogate
            </h1>{" "}
            <p
              className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-8"
              data-testid="text-hero-subtitle"
            >
              {" "}
              Earn recurring revenue helping regulated organizations achieve compliance
            </p>{" "}
            <Button size="lg" asChild data-testid="button-apply-hero">
              <a href="#apply">
                {" "}
                Apply to Become a Partner
                <ArrowRight className="ml-2 h-4 w-4" />{" "}
              </a>
            </Button>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-16 px-4" data-testid="section-benefits">
          {" "}
          <div className="max-w-6xl mx-auto">
            {" "}
            <div className="text-center mb-12">
              {" "}
              <h2 className="text-2xl md:text-3xl font-bold mb-3" data-testid="text-benefits-title">
                {" "}
                Program Benefits
              </h2>{" "}
              <p
                className="text-muted-foreground max-w-2xl mx-auto"
                data-testid="text-benefits-subtitle"
              >
                Everything you need to build a successful practice
              </p>{" "}
            </div>{" "}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="benefits-grid">
              {" "}
              {partnerBenefits.map((benefit, idx) => {
                const Icon = benefit.icon;
                return (
                  <Card
                    key={benefit.title}
                    className="relative"
                    data-testid={`card-benefit-${idx}`}
                  >
                    {" "}
                    <CardHeader className="pb-2">
                      {" "}
                      <div className="flex items-center justify-between gap-2 mb-2">
                        {" "}
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                          {" "}
                          <Icon className="h-5 w-5 text-primary" />{" "}
                        </div>{" "}
                        <Badge variant="secondary" className="text-xs">
                          {benefit.highlight}
                        </Badge>{" "}
                      </div>{" "}
                      <CardTitle className="text-lg">{benefit.title}</CardTitle>{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <p className="text-sm text-muted-foreground">{benefit.description}</p>{" "}
                    </CardContent>{" "}
                  </Card>
                );
              })}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section
          className="py-16 px-4 border-y"
          style={{
            background:
              "linear-gradient(180deg, hsl(var(--muted) / 0.3) 0%, hsl(var(--background)) 100%)",
          }}
          data-testid="section-tiers"
        >
          {" "}
          <div className="max-w-6xl mx-auto">
            {" "}
            <div className="text-center mb-12">
              {" "}
              <h2 className="text-2xl md:text-3xl font-bold mb-3" data-testid="text-tiers-title">
                {" "}
                Partner Tier Structure
              </h2>{" "}
              <p
                className="text-muted-foreground max-w-2xl mx-auto"
                data-testid="text-tiers-subtitle"
              >
                Grow your practice and unlock higher margins
              </p>{" "}
            </div>{" "}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="tiers-grid">
              {" "}
              {partnerTiers.map((tier, idx) => {
                const Icon = tier.icon;
                return (
                  <Card
                    key={tier.name}
                    className={`relative text-center ${tier.popular ? "border-gold" : ""}`}
                    data-testid={`card-tier-${tier.name.toLowerCase()}`}
                  >
                    {" "}
                    {tier.popular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        {" "}
                        <Badge className="bg-gold text-gold-foreground">Most Popular</Badge>{" "}
                      </div>
                    )}
                    <CardHeader className="pt-6">
                      {" "}
                      <div
                        className={`mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full ${tier.bgColor}`}
                      >
                        {" "}
                        <Icon className={`h-7 w-7 ${tier.color}`} />{" "}
                      </div>{" "}
                      <CardTitle className="text-xl">{tier.name}</CardTitle>{" "}
                      <CardDescription>{tier.clients}</CardDescription>{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <div className="text-3xl font-bold text-primary mb-2">
                        {tier.discount}
                      </div>{" "}
                      <p className="text-sm text-muted-foreground">Partner Discount</p>{" "}
                    </CardContent>{" "}
                  </Card>
                );
              })}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-16 px-4" data-testid="section-ideal-partners">
          {" "}
          <div className="max-w-6xl mx-auto">
            {" "}
            <div className="text-center mb-12">
              {" "}
              <h2 className="text-2xl md:text-3xl font-bold mb-3" data-testid="text-ideal-title">
                {" "}
                Ideal Partner Types
              </h2>{" "}
              <p
                className="text-muted-foreground max-w-2xl mx-auto"
                data-testid="text-ideal-subtitle"
              >
                Are you one of these? You could be a great fit.
              </p>{" "}
            </div>{" "}
            <div
              className="grid md:grid-cols-3 lg:grid-cols-5 gap-4"
              data-testid="ideal-partners-grid"
            >
              {" "}
              {idealPartners.map((partner, idx) => {
                const Icon = partner.icon;
                return (
                  <div
                    key={partner.title}
                    className="text-center p-6 rounded-lg border bg-card hover-elevate"
                    data-testid={`card-partner-type-${idx}`}
                  >
                    {" "}
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                      {" "}
                      <Icon className="h-6 w-6 text-primary" />{" "}
                    </div>{" "}
                    <h3 className="font-semibold text-sm mb-1">{partner.title}</h3>{" "}
                    <p className="text-xs text-muted-foreground">{partner.description}</p>{" "}
                  </div>
                );
              })}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section
          className="py-16 px-4 border-y"
          style={{
            background:
              "linear-gradient(180deg, hsl(var(--muted) / 0.3) 0%, hsl(var(--background)) 100%)",
          }}
          data-testid="section-how-it-works"
        >
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <div className="text-center mb-12">
              {" "}
              <h2 className="text-2xl md:text-3xl font-bold mb-3" data-testid="text-how-title">
                {" "}
                How It Works
              </h2>{" "}
              <p
                className="text-muted-foreground max-w-2xl mx-auto"
                data-testid="text-how-subtitle"
              >
                Get started in three simple steps
              </p>{" "}
            </div>{" "}
            <div className="relative">
              {" "}
              <div
                className="absolute top-12 left-0 right-0 h-0.5 hidden md:block"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, hsl(var(--primary) / 0.3) 20%, hsl(var(--primary) / 0.3) 80%, transparent 100%)",
                }}
              />{" "}
              <div className="grid md:grid-cols-3 gap-8" data-testid="how-it-works-grid">
                {" "}
                {howItWorks.map((step, idx) => {
                  const Icon = step.icon;
                  return (
                    <div
                      key={step.step}
                      className="relative text-center"
                      data-testid={`step-${idx + 1}`}
                    >
                      {" "}
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full border-2 border-primary/30 bg-background mb-4">
                        {" "}
                        <Icon className="w-7 h-7 text-primary" />{" "}
                      </div>{" "}
                      <div className="text-sm font-semibold text-primary mb-2">{step.step}</div>{" "}
                      <h3 className="font-semibold mb-2">{step.title}</h3>{" "}
                      <p className="text-sm text-muted-foreground">{step.description}</p>{" "}
                    </div>
                  );
                })}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section id="apply" className="py-16 px-4" data-testid="section-application">
          {" "}
          <div className="max-w-2xl mx-auto">
            {" "}
            <div className="text-center mb-12">
              {" "}
              <h2 className="text-2xl md:text-3xl font-bold mb-3" data-testid="text-apply-title">
                {" "}
                Apply to Become a Partner
              </h2>{" "}
              <p
                className="text-muted-foreground max-w-xl mx-auto"
                data-testid="text-apply-subtitle"
              >
                Fill out the form below and our team
              </p>{" "}
            </div>{" "}
            <Card data-testid="card-application-form">
              {" "}
              <CardContent className="pt-6">
                {" "}
                <form onSubmit={handleSubmit} className="space-y-6">
                  {" "}
                  <div className="grid md:grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="companyName">Company Name</Label>{" "}
                      <Input
                        id="companyName"
                        placeholder="Acme Consulting"
                        value={formData.companyName}
                        onChange={(e) => handleInputChange("companyName", e.target.value)}
                        required
                        data-testid="input-company-name"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="website">Website</Label>{" "}
                      <Input
                        id="website"
                        type="url"
                        placeholder="https://example.com"
                        value={formData.website}
                        onChange={(e) => handleInputChange("website", e.target.value)}
                        required
                        data-testid="input-website"
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="grid md:grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="contactName">Contact Name</Label>{" "}
                      <Input
                        id="contactName"
                        placeholder="John Smith"
                        value={formData.contactName}
                        onChange={(e) => handleInputChange("contactName", e.target.value)}
                        required
                        data-testid="input-contact-name"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="contactEmail">Email</Label>{" "}
                      <Input
                        id="contactEmail"
                        type="email"
                        placeholder="john@example.com"
                        value={formData.contactEmail}
                        onChange={(e) => handleInputChange("contactEmail", e.target.value)}
                        required
                        data-testid="input-email"
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="grid md:grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="contactPhone">Phone</Label>{" "}
                      <Input
                        id="contactPhone"
                        type="tel"
                        placeholder="+1 (555) 123-4567"
                        value={formData.contactPhone}
                        onChange={(e) => handleInputChange("contactPhone", e.target.value)}
                        data-testid="input-phone"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="companyType">Company Type</Label>{" "}
                      <Select
                        value={formData.companyType}
                        onValueChange={(value) => handleInputChange("companyType", value)}
                        required
                      >
                        {" "}
                        <SelectTrigger id="companyType" data-testid="select-company-type">
                          {" "}
                          <SelectValue placeholder="Select company type" />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          {companyTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {" "}
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label htmlFor="whyPartner">
                      Why do you want to partner with Halogate?
                    </Label>{" "}
                    <Textarea
                      id="whyPartner"
                      placeholder="Tell us about your business"
                      value={formData.whyPartner}
                      onChange={(e) => handleInputChange("whyPartner", e.target.value)}
                      rows={4}
                      required
                      data-testid="textarea-why-partner"
                    />{" "}
                  </div>{" "}
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={submitApplication.isPending}
                    data-testid="button-submit-application"
                  >
                    {" "}
                    {submitApplication.isPending ? "Submitting..." : "Submit Application"}
                    <ArrowRight className="ml-2 h-4 w-4" />{" "}
                  </Button>{" "}
                </form>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </section>{" "}
      </main>{" "}
      <footer className="border-t py-8 px-4">
        {" "}
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          {" "}
          <div className="flex items-center gap-3">
            {" "}
            <img
              src={halogateLogoUrl}
              alt="Halogate logo"
              className="h-8 w-8 rounded-md object-cover"
            />{" "}
            <span className="text-sm text-muted-foreground">
              {" "}
              Halogate — Compliance Automation Platform
            </span>{" "}
          </div>{" "}
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            {" "}
            <Link
              href="/privacy-policy"
              className="hover:text-foreground transition-colors"
              data-testid="link-privacy"
            >
              {" "}
              Privacy Policy
            </Link>{" "}
            <Link
              href="/terms"
              className="hover:text-foreground transition-colors"
              data-testid="link-terms"
            >
              {" "}
              Terms of Service
            </Link>{" "}
          </div>{" "}
        </div>{" "}
      </footer>{" "}
    </div>
  );
}
