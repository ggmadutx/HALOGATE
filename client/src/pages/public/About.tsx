import { useEffect } from "react";
import { applySEO, resetSEO } from "@/lib/seoMeta";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { PLATFORM_STATS } from "@/lib/platform-constants";
import {
  ArrowLeft,
  Shield,
  Zap,
  Globe,
  ArrowRight,
  Lock,
  Scale,
  Landmark,
  Building2,
  Fingerprint,
  FileCheck,
  Brain,
  CheckCircle2,
  Briefcase,
  Users,
} from "lucide-react";

const values = [
  {
    icon: Shield,
    title: "We use this ourselves",
    description:
      "Halogate runs on Halogate. Our own compliance posture is managed through our platform.",
  },
  {
    icon: Zap,
    title: "No busywork",
    description:
      "If a machine can do it, you shouldn't have to. We automate evidence collection, control mapping, and reporting.",
  },
  {
    icon: Globe,
    title: "Built for real-world complexity",
    description: `${PLATFORM_STATS.frameworks} frameworks across privacy, financial services, blockchain, and emerging technology.`,
  },
  {
    icon: Lock,
    title: "Your data stays yours",
    description:
      "Tenant isolation, encryption at rest, data classification, and cryptographic proof of deletion.",
  },
];

const capabilities = [
  { label: "Regulatory Frameworks", value: PLATFORM_STATS.frameworks },
  { label: "Pre-Built Controls", value: PLATFORM_STATS.controls },
  { label: "Industries Served", value: PLATFORM_STATS.industries },
  { label: "Integration Connectors", value: PLATFORM_STATS.integrations },
];

const expertise = [
  {
    icon: Scale,
    domain: "Privacy & Data Protection",
    frameworks: "GDPR, CCPA, HIPAA, LGPD",
    description:
      "Cross-border data flows, DSAR automation, consent management, and privacy impact assessments across jurisdictions.",
  },
  {
    icon: Landmark,
    domain: "Financial Services & Banking",
    frameworks: "SOX, OCC, Basel III, BSA/AML",
    description:
      "Traditional banking compliance, OCC custody readiness, fiduciary standards, and anti-money laundering controls.",
  },
  {
    icon: Fingerprint,
    domain: "Digital Assets & Blockchain",
    frameworks: "MiCA, DORA, Travel Rule, VASP",
    description:
      "Purpose-built for crypto companies, custodians, and banks entering digital asset markets.",
  },
  {
    icon: FileCheck,
    domain: "Security & Trust",
    frameworks: "SOC 2, ISO 27001, NIST CSF, PCI DSS",
    description:
      "Continuous control monitoring, tamper-evident audit trails, and certification readiness workflows.",
  },
  {
    icon: Brain,
    domain: "AI & Emerging Tech",
    frameworks: "EU AI Act, NIST AI RMF",
    description:
      "Governance frameworks for organizations deploying AI systems, including bias detection and transparency requirements.",
  },
  {
    icon: Building2,
    domain: "Industry-Specific Compliance",
    frameworks: "DEA, OSHA, FDA, sector regs",
    description:
      "Specialized compliance modules for healthcare, veterinary, manufacturing, and regulated industries.",
  },
];

const whoWeServe = [
  { icon: Landmark, label: "Banks & Credit Unions" },
  { icon: Briefcase, label: "Crypto & DeFi Companies" },
  { icon: Building2, label: "Fintechs & Neobanks" },
  { icon: Users, label: "Custodians & Exchanges" },
  { icon: Shield, label: "Healthcare & Life Sciences" },
  { icon: Scale, label: "Insurance & Asset Managers" },
];

export default function About() {
  const breadcrumbs = [{ label: "Company" }, { label: "About" }];

  useEffect(() => {
    applySEO({
      title: "About Halogate | Enterprise Compliance Platform",
      description:
        "A small team of GRC professionals building compliance infrastructure for regulated industries. 75+ frameworks, 2,000+ controls, from privacy and banking to blockchain and AI governance.",
      path: "/about",
    });
    return () => {
      resetSEO();
    };
  }, []);

  return (
    <PublicLayout breadcrumbs={breadcrumbs}>
      {" "}
      <div className="min-h-screen bg-background">
        {" "}
        <section className="py-20 px-4 sm:px-6">
          {" "}
          <div className="max-w-4xl mx-auto animate-in fade-in-0 duration-700">
            {" "}
            <div className="flex items-start gap-4 mb-8">
              {" "}
              <Button
                variant="ghost"
                size="icon"
                data-testid="button-back"
                className="mt-1"
                asChild
                aria-label="Go back"
              >
                <Link href="/">
                  {" "}
                  <ArrowLeft className="h-5 w-5" />{" "}
                </Link>
              </Button>{" "}
              <div>
                {" "}
                <Badge className="mb-4 bg-teal-500/20 text-teal-500 dark:text-teal-400 border-teal-500/30 text-xs uppercase tracking-wide">
                  {" "}
                  About Halogate
                </Badge>{" "}
                <h1
                  className="text-4xl md:text-5xl font-bold text-foreground mb-6"
                  data-testid="text-page-title"
                >
                  {" "}
                  Compliance infrastructure for regulated industries
                </h1>{" "}
                <p
                  className="text-xl text-muted-foreground max-w-3xl"
                  data-testid="text-page-subtitle"
                >
                  We're a small team of GRC professionals building the compliance infrastructure
                  that regulated industries actually need — from privacy and banking to blockchain
                  and AI governance.
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-16 px-4 sm:px-6 border-y border-border bg-muted/40">
          {" "}
          <div className="max-w-6xl mx-auto">
            {" "}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {" "}
              {capabilities.map((cap, index) => (
                <div
                  key={index}
                  className="text-center"
                  data-testid={`stat-${cap.label.toLowerCase().replace(/\s/g, "-")}`}
                >
                  {" "}
                  <div className="text-4xl font-bold text-teal-500 dark:text-teal-400 mb-2">
                    {cap.value}
                  </div>{" "}
                  <div className="text-sm text-muted-foreground">{cap.label}</div>{" "}
                </div>
              ))}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-20 px-4 sm:px-6">
          {" "}
          <div className="max-w-6xl mx-auto">
            {" "}
            <div className="text-center mb-16">
              {" "}
              <Badge className="mb-4 bg-teal-500/20 text-teal-500 dark:text-teal-400 border-teal-500/30 text-xs uppercase tracking-wide">
                {" "}
                The Problem
              </Badge>{" "}
              <h2
                className="text-3xl font-bold text-foreground mb-4"
                data-testid="text-problem-heading"
              >
                {" "}
                Compliance shouldn't require a different tool for every regulation
              </h2>{" "}
              <p className="text-muted-foreground max-w-3xl mx-auto">
                Most organizations juggle spreadsheets, consultants, and point solutions across
                every regulation. We built a single platform that maps controls once and proves
                compliance everywhere.
              </p>{" "}
            </div>{" "}
            <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
              {" "}
              <div>
                {" "}
                <h3 className="text-2xl font-bold text-foreground mb-4">
                  {" "}
                  What we kept seeing
                </h3>{" "}
                <p className="text-muted-foreground mb-4">
                  Companies with real products, scrambling to meet regulatory deadlines with
                  disconnected tools and outdated spreadsheets.
                </p>{" "}
                <p className="text-muted-foreground mb-4">
                  Banks with OCC permission to custody digital assets, but no unified way to
                  demonstrate compliance across banking and crypto frameworks simultaneously.
                </p>{" "}
                <p className="text-muted-foreground">
                  And the tools available were either too basic for serious compliance, or too
                  expensive and fragmented for growing organizations.
                </p>{" "}
              </div>{" "}
              <Card>
                {" "}
                <CardContent className="p-6 space-y-4">
                  {" "}
                  <div className="flex items-start gap-3">
                    {" "}
                    <CheckCircle2 className="h-5 w-5 text-teal-500 dark:text-teal-400 flex-shrink-0 mt-0.5" />{" "}
                    <div>
                      {" "}
                      <div className="font-medium text-foreground">Continuous Compliance</div>{" "}
                      <div className="text-sm text-muted-foreground">
                        Real-time control monitoring across all your frameworks, not point-in-time
                        audits
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-start gap-3">
                    {" "}
                    <CheckCircle2 className="h-5 w-5 text-teal-500 dark:text-teal-400 flex-shrink-0 mt-0.5" />{" "}
                    <div>
                      {" "}
                      <div className="font-medium text-foreground">Unified Controls</div>{" "}
                      <div className="text-sm text-muted-foreground">
                        One control satisfies multiple frameworks. Map once, prove compliance
                        everywhere.
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-start gap-3">
                    {" "}
                    <CheckCircle2 className="h-5 w-5 text-teal-500 dark:text-teal-400 flex-shrink-0 mt-0.5" />{" "}
                    <div>
                      {" "}
                      <div className="font-medium text-foreground">
                        Tamper-Evident Evidence
                      </div>{" "}
                      <div className="text-sm text-muted-foreground">
                        Cryptographic audit trails that hold up under scrutiny, from banking
                        examiners to data protection authorities
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex items-start gap-3">
                    {" "}
                    <CheckCircle2 className="h-5 w-5 text-teal-500 dark:text-teal-400 flex-shrink-0 mt-0.5" />{" "}
                    <div>
                      {" "}
                      <div className="font-medium text-foreground">
                        Multi-Jurisdiction Ready
                      </div>{" "}
                      <div className="text-sm text-muted-foreground">
                        One platform for global regulatory requirements across regions and
                        industries
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-20 px-4 sm:px-6 bg-muted/30 border-y border-border">
          {" "}
          <div className="max-w-6xl mx-auto">
            {" "}
            <div className="text-center mb-16">
              {" "}
              <Badge className="mb-4 bg-teal-500/20 text-teal-500 dark:text-teal-400 border-teal-500/30 text-xs uppercase tracking-wide">
                {" "}
                Our Team
              </Badge>{" "}
              <h2
                className="text-3xl font-bold text-foreground mb-4"
                data-testid="text-team-heading"
              >
                {" "}
                GRC professionals, not just technologists
              </h2>{" "}
              <p className="text-muted-foreground max-w-3xl mx-auto">
                We're a small team with deep domain expertise across compliance, security, and
                emerging technology regulation.
              </p>{" "}
            </div>{" "}
            <div className="grid md:grid-cols-3 gap-6 mb-12">
              {" "}
              {expertise.map((area, index) => (
                <Card key={index} className="overflow-visible hover-elevate">
                  {" "}
                  <CardContent className="p-6">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <div className="p-3 rounded-lg bg-teal-500/10 flex-shrink-0">
                        {" "}
                        <area.icon className="h-6 w-6 text-teal-500 dark:text-teal-400" />{" "}
                      </div>{" "}
                      <div className="min-w-0">
                        {" "}
                        <h3
                          className="text-base font-semibold text-foreground mb-1"
                          data-testid={`text-expertise-${index}`}
                        >
                          {area.domain}
                        </h3>{" "}
                        <p className="text-xs text-teal-600 dark:text-teal-400 mb-2 font-medium">
                          {area.frameworks}
                        </p>{" "}
                        <p className="text-sm text-muted-foreground">{area.description}</p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
            <div className="max-w-3xl mx-auto">
              {" "}
              <Card>
                {" "}
                <CardContent className="p-6">
                  {" "}
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Our backgrounds span financial services regulation, data privacy law, blockchain
                    compliance, and enterprise software engineering. We've been on both sides — as
                    auditors and as the teams being audited — which shapes how we build every
                    feature.
                  </p>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-20 px-4 sm:px-6">
          {" "}
          <div className="max-w-6xl mx-auto">
            {" "}
            <div className="text-center mb-12">
              {" "}
              <Badge className="mb-4 bg-teal-500/20 text-teal-500 dark:text-teal-400 border-teal-500/30 text-xs uppercase tracking-wide">
                {" "}
                Who We Serve
              </Badge>{" "}
              <h2
                className="text-3xl font-bold text-foreground mb-4"
                data-testid="text-serve-heading"
              >
                {" "}
                Built for regulated organizations
              </h2>{" "}
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Whether you're a bank entering digital assets, a crypto company preparing for MiCA,
                or a healthcare organization managing HIPAA — Halogate gives you one platform for
                all your compliance needs.
              </p>{" "}
            </div>{" "}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-16">
              {" "}
              {whoWeServe.map((segment, index) => (
                <Card key={index} className="overflow-visible hover-elevate">
                  {" "}
                  <CardContent className="p-5 flex items-center gap-3">
                    {" "}
                    <segment.icon className="h-5 w-5 text-teal-500 dark:text-teal-400 flex-shrink-0" />{" "}
                    <span
                      className="text-sm font-medium text-foreground"
                      data-testid={`text-segment-${index}`}
                    >
                      {segment.label}
                    </span>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-20 px-4 sm:px-6 bg-muted/30 border-y border-border">
          {" "}
          <div className="max-w-6xl mx-auto">
            {" "}
            <div className="text-center mb-16">
              {" "}
              <Badge className="mb-4 bg-teal-500/20 text-teal-500 dark:text-teal-400 border-teal-500/30 text-xs uppercase tracking-wide">
                {" "}
                Our Values
              </Badge>{" "}
              <h2
                className="text-3xl font-bold text-foreground mb-4"
                data-testid="text-values-heading"
              >
                {" "}
                Principles that guide us
              </h2>{" "}
            </div>{" "}
            <div className="grid md:grid-cols-2 gap-6">
              {" "}
              {values.map((value, index) => (
                <Card key={index} className="overflow-visible hover-elevate">
                  {" "}
                  <CardContent className="p-6">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <div className="p-3 rounded-lg bg-teal-500/10 flex-shrink-0">
                        {" "}
                        <value.icon className="h-6 w-6 text-teal-500 dark:text-teal-400" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <h3
                          className="text-lg font-semibold text-foreground mb-2"
                          data-testid={`text-value-${index}`}
                        >
                          {value.title}
                        </h3>{" "}
                        <p className="text-sm text-muted-foreground">{value.description}</p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-20 px-4 sm:px-6 border-t border-border">
          {" "}
          <div className="max-w-4xl mx-auto text-center">
            {" "}
            <h2 className="text-3xl font-bold text-foreground mb-4" data-testid="text-cta-heading">
              {" "}
              Want to see if we can help?
            </h2>{" "}
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
              Take our gap assessment to see where you stand across your regulatory obligations.
            </p>{" "}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {" "}
              <Button
                size="lg"
                className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 border-0 text-white"
                data-testid="button-cta-assessment"
                asChild
              >
                <Link href="/compliance-gap-assessment">
                  {" "}
                  See Where You Stand
                  <ArrowRight className="w-4 h-4 ml-2" />{" "}
                </Link>
              </Button>{" "}
              <Button size="lg" variant="outline" data-testid="button-cta-trust" asChild>
                <Link href="/trust"> Our Trust Center</Link>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
      </div>{" "}
    </PublicLayout>
  );
}
