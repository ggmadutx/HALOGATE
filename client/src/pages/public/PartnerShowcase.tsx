import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useAuth } from "@/hooks/use-auth";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  DollarSign,
  TrendingUp,
  Users,
  Award,
  Briefcase,
  GraduationCap,
  Megaphone,
  Shield,
  UserCheck,
  FileCheck,
  Handshake,
  Send,
} from "lucide-react";
const halogateLogoUrl = "/images/halogate-logo.jpg";

const keyMetrics = [
  { value: "50+", label: "Active Partners", icon: Users },
  { value: "20-55%", label: "Revenue Share", icon: DollarSign },
  { value: "4", label: "Partner Tiers", icon: Award },
  { value: "$2M+", label: "Partner Earnings", icon: TrendingUp },
];

const partnerBenefits = [
  {
    icon: TrendingUp,
    title: "Recurring Revenue",
    description: "Earn ongoing commissions on every client renewal",
  },
  {
    icon: Briefcase,
    title: "Sales Enablement Tools",
    description: "Access battle cards, ROI calculators, proposal templates, and",
  },
  {
    icon: Megaphone,
    title: "Co-Marketing Opportunities",
    description: "Joint webinars, case studies, blog features, and inclusion",
  },
  {
    icon: GraduationCap,
    title: "Technical Training",
    description: "certification programs, product deep-dives, and ongoing technical updates",
  },
  {
    icon: UserCheck,
    title: "Dedicated Partner Manager",
    description: "Personal support from an assigned partner manager",
  },
  {
    icon: Shield,
    title: "Deal Registration Protection",
    description: "Register deals for exclusive pricing protection and priority",
  },
];

const partnerTiers = [
  {
    name: "Bronze",
    discount: "20%",
    requirements: "0-4 clients",
    benefits: ["Partner portal access", "Sales materials", "Basic training", "Email support"],
    color: "text-orange-600 dark:text-orange-400",
    bgColor: "bg-orange-100 dark:bg-orange-900/30",
    borderColor: "border-orange-200 dark:border-orange-800/50",
  },
  {
    name: "Silver",
    discount: "35%",
    requirements: "5-14 clients",
    benefits: [
      "All Bronze benefits",
      "Co-marketing opportunities",
      "Quarterly business reviews",
      "Priority email support",
    ],
    color: "text-slate-500 dark:text-slate-400",
    bgColor: "bg-slate-100 dark:bg-slate-800/50",
    borderColor: "border-slate-200 dark:border-slate-700/50",
  },
  {
    name: "Gold",
    discount: "45%",
    requirements: "15-29 clients",
    benefits: [
      "All Silver benefits",
      "Dedicated partner manager",
      "Deal registration protection",
      "Joint case studies",
    ],
    color: "text-yellow-600 dark:text-yellow-400",
    bgColor: "bg-yellow-100 dark:bg-yellow-900/30",
    borderColor: "border-yellow-200 dark:border-yellow-800/50",
    popular: true,
  },
  {
    name: "Platinum",
    discount: "55%",
    requirements: "30+ clients",
    benefits: [
      "All Gold benefits",
      "Executive sponsor",
      "Custom integrations support",
      "Strategic planning sessions",
    ],
    color: "text-purple-600 dark:text-purple-400",
    bgColor: "bg-purple-100 dark:bg-purple-900/30",
    borderColor: "border-purple-200 dark:border-purple-800/50",
  },
];

const howToJoin = [
  {
    step: "1",
    title: "Apply",
    description: "Submit your partner application with your company details",
    icon: FileCheck,
  },
  {
    step: "2",
    title: "Get Certified",
    description: "Complete our partner training and certification program",
    icon: GraduationCap,
  },
  {
    step: "3",
    title: "Start Earning",
    description: "Access the partner portal and begin referring clients",
    icon: DollarSign,
  },
];

export default function PartnerShowcase() {
  const { isAuthenticated } = useAuth();

  return (
    <div
      className={isAuthenticated ? "bg-background" : "min-h-screen bg-background"}
      data-testid="partner-showcase-page"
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
              <Link
                href="/partner-program"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-partner-program"
              >
                {" "}
                Partner Program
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
        <div className="px-4 pt-4">
          {" "}
          <Button
            variant="ghost"
            size="icon"
            data-testid="button-back"
            asChild
            aria-label="Go back"
          >
            <Link href="/partner-program">
              {" "}
              <ArrowLeft className="h-5 w-5" />{" "}
            </Link>
          </Button>{" "}
        </div>{" "}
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
              className="mb-4 text-white/80 border-white/30 gap-1.5"
              data-testid="badge-partner-showcase"
            >
              {" "}
              <Handshake className="w-3 h-3" /> Partner Showcase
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
              Unlock recurring revenue streams by helping regulated organizations achieve
              compliance. Earn up to 40% partner discounts across four tiers.
            </p>{" "}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto mb-8">
              {" "}
              {keyMetrics.map((metric, index) => {
                const Icon = metric.icon;
                return (
                  <div
                    key={index}
                    className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20"
                    data-testid={`metric-card-${index}`}
                  >
                    {" "}
                    <Icon className="w-5 h-5 text-white/70 mx-auto mb-2" />{" "}
                    <div
                      className="text-2xl font-bold text-white"
                      data-testid={`text-metric-value-${index}`}
                    >
                      {" "}
                      {metric.value}
                    </div>{" "}
                    <div
                      className="text-sm text-white/70"
                      data-testid={`text-metric-label-${index}`}
                    >
                      {" "}
                      {metric.label}
                    </div>{" "}
                  </div>
                );
              })}
            </div>{" "}
            <Button size="lg" asChild data-testid="button-apply-hero">
              <Link href="/partners/apply">
                {" "}
                Apply Now
                <ArrowRight className="ml-2 h-4 w-4" />{" "}
              </Link>
            </Button>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-16 px-4" data-testid="section-benefits">
          {" "}
          <div className="max-w-6xl mx-auto">
            {" "}
            <div className="text-center mb-12">
              {" "}
              <h2 className="text-3xl font-bold mb-4" data-testid="text-benefits-title">
                {" "}
                Partner Benefits
              </h2>{" "}
              <p
                className="text-muted-foreground max-w-2xl mx-auto"
                data-testid="text-benefits-subtitle"
              >
                Everything you need to succeed as
              </p>{" "}
            </div>{" "}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {" "}
              {partnerBenefits.map((benefit, index) => {
                const Icon = benefit.icon;
                return (
                  <Card key={index} data-testid={`card-benefit-${index}`}>
                    {" "}
                    <CardHeader className="pb-3">
                      {" "}
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                        {" "}
                        <Icon className="w-5 h-5 text-primary" />{" "}
                      </div>{" "}
                      <CardTitle className="text-lg" data-testid={`text-benefit-title-${index}`}>
                        {" "}
                        {benefit.title}
                      </CardTitle>{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <p
                        className="text-sm text-muted-foreground"
                        data-testid={`text-benefit-description-${index}`}
                      >
                        {" "}
                        {benefit.description}
                      </p>{" "}
                    </CardContent>{" "}
                  </Card>
                );
              })}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-16 px-4 bg-muted/30" data-testid="section-tiers">
          {" "}
          <div className="max-w-6xl mx-auto">
            {" "}
            <div className="text-center mb-12">
              {" "}
              <h2 className="text-3xl font-bold mb-4" data-testid="text-tiers-title">
                {" "}
                Partner Tiers
              </h2>{" "}
              <p
                className="text-muted-foreground max-w-2xl mx-auto"
                data-testid="text-tiers-subtitle"
              >
                Grow your practice
              </p>{" "}
            </div>{" "}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              {" "}
              {partnerTiers.map((tier, index) => (
                <Card
                  key={index}
                  className={`relative ${tier.borderColor}`}
                  data-testid={`card-tier-${tier.name.toLowerCase()}`}
                >
                  {" "}
                  {tier.popular && (
                    <Badge
                      className="absolute -top-2 left-1/2 -translate-x-1/2 bg-primary"
                      data-testid="badge-popular"
                    >
                      {" "}
                      Most Popular
                    </Badge>
                  )}
                  <CardHeader className="text-center pb-2">
                    {" "}
                    <div
                      className={`w-12 h-12 rounded-full ${tier.bgColor} flex items-center justify-center mx-auto mb-3`}
                    >
                      {" "}
                      <Award className={`w-6 h-6 ${tier.color}`} />{" "}
                    </div>{" "}
                    <CardTitle
                      className={tier.color}
                      data-testid={`text-tier-name-${tier.name.toLowerCase()}`}
                    >
                      {" "}
                      {tier.name}
                    </CardTitle>{" "}
                    <CardDescription
                      data-testid={`text-tier-requirements-${tier.name.toLowerCase()}`}
                    >
                      {" "}
                      {tier.requirements}
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent className="text-center">
                    {" "}
                    <div
                      className="text-3xl font-bold mb-4"
                      data-testid={`text-tier-discount-${tier.name.toLowerCase()}`}
                    >
                      {" "}
                      {tier.discount}
                    </div>{" "}
                    <p className="text-sm text-muted-foreground mb-4">Partner Discount</p>{" "}
                    <ul className="space-y-2 text-left">
                      {" "}
                      {tier.benefits.map((benefit, benefitIndex) => (
                        <li key={benefitIndex} className="flex items-start gap-2 text-sm">
                          {" "}
                          <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />{" "}
                          <span
                            data-testid={`text-tier-benefit-${tier.name.toLowerCase()}-${benefitIndex}`}
                          >
                            {" "}
                            {benefit}
                          </span>{" "}
                        </li>
                      ))}
                    </ul>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
            <Card data-testid="card-tiers-table">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle>Tier Comparison</CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <Table>
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead>Feature</TableHead>{" "}
                      <TableHead className="text-center">Bronze</TableHead>{" "}
                      <TableHead className="text-center">Silver</TableHead>{" "}
                      <TableHead className="text-center">Gold</TableHead>{" "}
                      <TableHead className="text-center">Platinum</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    <TableRow data-testid="row-discount">
                      {" "}
                      <TableCell className="font-medium">Partner Discount</TableCell>{" "}
                      <TableCell className="text-center">20%</TableCell>{" "}
                      <TableCell className="text-center">35%</TableCell>{" "}
                      <TableCell className="text-center">45%</TableCell>{" "}
                      <TableCell className="text-center">55%</TableCell>{" "}
                    </TableRow>{" "}
                    <TableRow data-testid="row-clients">
                      {" "}
                      <TableCell className="font-medium">Client Requirement</TableCell>{" "}
                      <TableCell className="text-center">0-4</TableCell>{" "}
                      <TableCell className="text-center">5-14</TableCell>{" "}
                      <TableCell className="text-center">15-29</TableCell>{" "}
                      <TableCell className="text-center">30+</TableCell>{" "}
                    </TableRow>{" "}
                    <TableRow data-testid="row-partner-manager">
                      {" "}
                      <TableCell className="font-medium">Dedicated Partner Manager</TableCell>{" "}
                      <TableCell className="text-center">-</TableCell>{" "}
                      <TableCell className="text-center">-</TableCell>{" "}
                      <TableCell className="text-center">
                        <Check className="w-4 h-4 text-green-500 mx-auto" />
                      </TableCell>{" "}
                      <TableCell className="text-center">
                        <Check className="w-4 h-4 text-green-500 mx-auto" />
                      </TableCell>{" "}
                    </TableRow>{" "}
                    <TableRow data-testid="row-deal-protection">
                      {" "}
                      <TableCell className="font-medium">
                        Deal Registration Protection
                      </TableCell>{" "}
                      <TableCell className="text-center">-</TableCell>{" "}
                      <TableCell className="text-center">-</TableCell>{" "}
                      <TableCell className="text-center">
                        <Check className="w-4 h-4 text-green-500 mx-auto" />
                      </TableCell>{" "}
                      <TableCell className="text-center">
                        <Check className="w-4 h-4 text-green-500 mx-auto" />
                      </TableCell>{" "}
                    </TableRow>{" "}
                    <TableRow data-testid="row-co-marketing">
                      {" "}
                      <TableCell className="font-medium">Co-Marketing Opportunities</TableCell>{" "}
                      <TableCell className="text-center">-</TableCell>{" "}
                      <TableCell className="text-center">
                        <Check className="w-4 h-4 text-green-500 mx-auto" />
                      </TableCell>{" "}
                      <TableCell className="text-center">
                        <Check className="w-4 h-4 text-green-500 mx-auto" />
                      </TableCell>{" "}
                      <TableCell className="text-center">
                        <Check className="w-4 h-4 text-green-500 mx-auto" />
                      </TableCell>{" "}
                    </TableRow>{" "}
                    <TableRow data-testid="row-executive-sponsor">
                      {" "}
                      <TableCell className="font-medium">Executive Sponsor</TableCell>{" "}
                      <TableCell className="text-center">-</TableCell>{" "}
                      <TableCell className="text-center">-</TableCell>{" "}
                      <TableCell className="text-center">-</TableCell>{" "}
                      <TableCell className="text-center">
                        <Check className="w-4 h-4 text-green-500 mx-auto" />
                      </TableCell>{" "}
                    </TableRow>{" "}
                  </TableBody>{" "}
                </Table>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-16 px-4" data-testid="section-how-to-join">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <div className="text-center mb-12">
              {" "}
              <h2 className="text-3xl font-bold mb-4" data-testid="text-how-to-join-title">
                {" "}
                How to Become a Partner
              </h2>{" "}
              <p
                className="text-muted-foreground max-w-2xl mx-auto"
                data-testid="text-how-to-join-subtitle"
              >
                Join our partner network in three simple steps
              </p>{" "}
            </div>{" "}
            <div className="grid md:grid-cols-3 gap-8">
              {" "}
              {howToJoin.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div key={index} className="text-center" data-testid={`step-${index + 1}`}>
                    {" "}
                    <div className="relative mb-6">
                      {" "}
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                        {" "}
                        <Icon className="w-8 h-8 text-primary" />{" "}
                      </div>{" "}
                      <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                        {" "}
                        {step.step}
                      </div>{" "}
                    </div>{" "}
                    <h3
                      className="text-xl font-semibold mb-2"
                      data-testid={`text-step-title-${index + 1}`}
                    >
                      {" "}
                      {step.title}
                    </h3>{" "}
                    <p
                      className="text-muted-foreground"
                      data-testid={`text-step-description-${index + 1}`}
                    >
                      {" "}
                      {step.description}
                    </p>{" "}
                  </div>
                );
              })}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-16 px-4 bg-primary/5" data-testid="section-cta">
          {" "}
          <div className="max-w-3xl mx-auto text-center">
            {" "}
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              {" "}
              <Send className="w-8 h-8 text-primary" />{" "}
            </div>{" "}
            <h2 className="text-3xl font-bold mb-4" data-testid="text-cta-title">
              {" "}
              Ready to Partner with Halogate?
            </h2>{" "}
            <p
              className="text-muted-foreground mb-8 max-w-xl mx-auto"
              data-testid="text-cta-subtitle"
            >
              Join our growing network of partners and start building recurring revenue for your
              firm.
            </p>{" "}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {" "}
              <Button size="lg" asChild data-testid="button-apply-cta">
                <Link href="/partners/apply">
                  {" "}
                  Apply Now
                  <ArrowRight className="ml-2 h-4 w-4" />{" "}
                </Link>
              </Button>{" "}
              <Button size="lg" variant="outline" asChild data-testid="button-learn-more">
                <Link href="/partner-program"> Learn More About the Program</Link>
              </Button>{" "}
            </div>{" "}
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
              className="h-8 w-8 rounded-lg object-cover"
            />{" "}
            <span className="text-sm text-muted-foreground"> Halogate Partner Program</span>{" "}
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
