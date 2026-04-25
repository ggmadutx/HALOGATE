import { useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useAuth } from "@/hooks/use-auth";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ArrowRight,
  Shield,
  Building2,
  AlertTriangle,
  Calendar,
  Users,
  CheckCircle2,
  FileText,
  Scale,
  Eye,
  Lock,
  UserCheck,
  Bell,
  DollarSign,
  Ban,
  ArrowLeft,
  Info,
} from "lucide-react";
const halogateLogoUrl = "/images/halogate-logo.jpg";

const consumerRights = [
  {
    right: "Right to Know",
    section: "§1798.100",
    description: "Request disclosure of personal information collected, used, disclosed,",
    timeline: "45 days",
  },
  {
    right: "Right to Delete",
    section: "§1798.105",
    description: "Request deletion of personal information collected",
    timeline: "45 days",
  },
  {
    right: "Right to Opt-Out",
    section: "§1798.120",
    description: "Direct a business to stop selling or sharing",
    timeline: "15 days",
  },
  {
    right: "Right to Non-Discrimination",
    section: "§1798.125",
    description: "Equal service and price regardless of exercising privacy",
    timeline: "N/A",
  },
  {
    right: "Right to Correct (CPRA)",
    section: "§1798.106",
    description: "Request correction of inaccurate personal information",
    timeline: "45 days",
  },
  {
    right: "Right to Limit Use (CPRA)",
    section: "§1798.121",
    description: "Limit use and disclosure of sensitive personal information",
    timeline: "15 days",
  },
];

const businessThresholds = [
  { threshold: "Annual Revenue", requirement: "> $25 million gross revenue" },
  {
    threshold: "Consumer Data Volume",
    requirement: "Buy, sell, or share PI of 100,000+ consumers/households annually",
  },
  {
    threshold: "Revenue from Data",
    requirement: "Derive 50%+ of annual revenue from selling/sharing consumer PI",
  },
];

const sensitiveData = [
  "Social Security, driver's license, state ID, or passport numbers",
  "Account log-in credentials with required security access codes",
  "Financial account, debit card, or credit card numbers with access codes",
  "Precise geolocation data",
  "Racial or ethnic origin, religious or philosophical beliefs, union membership",
  "Contents of mail, email, and text messages (unless business is intended recipient)",
  "Genetic data",
  "Biometric information for unique identification",
  "Health information",
  "Sex life or sexual orientation information",
];

const complianceChecklist = [
  {
    category: "Privacy Notices",
    items: [
      "Update privacy policy with CCPA/CPRA disclosures",
      "Add 'Do Not Sell or Share My Personal Information' link",
      "Provide notice at collection",
      "Disclose retention periods",
    ],
  },
  {
    category: "Consumer Rights",
    items: [
      "Implement request intake mechanisms",
      "Verify consumer identity for requests",
      "Respond within 45-day timeline",
      "Maintain records for 24 months",
    ],
  },
  {
    category: "Data Practices",
    items: [
      "Inventory personal information collected",
      "Document data sharing/selling practices",
      "Implement opt-out preference signals",
      "Honor Global Privacy Control (GPC)",
    ],
  },
  {
    category: "Service Providers",
    items: [
      "Update vendor contracts with CCPA terms",
      "Ensure service provider compliance",
      "Document contractor relationships",
      "Maintain data processing agreements",
    ],
  },
];

export default function CCPAGuide() {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    document.title = "CCPA/CPRA Compliance Guide | California Privacy Law Requirements | Halogate";
  }, []);

  return (
    <div className="min-h-screen bg-background" data-testid="ccpa-guide-page">
      {" "}
      {!isAuthenticated && (
        <header
          className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur-sm"
          data-testid="header-marketing"
        >
          {" "}
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 p-4">
            {" "}
            <Link href="/" data-testid="link-logo-home">
              {" "}
              <div className="flex items-center gap-3 cursor-pointer">
                {" "}
                <img
                  src={halogateLogoUrl}
                  alt="Halogate logo"
                  className="h-10 w-10 rounded-lg object-cover"
                  data-testid="img-logo-header"
                />{" "}
                <span className="font-bold text-lg tracking-tight">Halogate</span>{" "}
              </div>{" "}
            </Link>{" "}
            <nav className="hidden md:flex items-center gap-6">
              {" "}
              <Link
                href="/guides"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-guides"
              >
                {" "}
                All Guides
              </Link>{" "}
              <Link
                href="/guides/gdpr"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-gdpr"
              >
                {" "}
                GDPR Guide
              </Link>{" "}
              <Link
                href="/guides/hipaa"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-hipaa"
              >
                {" "}
                HIPAA Guide
              </Link>{" "}
            </nav>{" "}
            <div className="flex items-center gap-3">
              {" "}
              <ThemeToggle />{" "}
              <Button asChild data-testid="button-get-started">
                <a href="/login">
                  {" "}
                  Get Started
                  <ArrowRight className="ml-2 h-4 w-4" />{" "}
                </a>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </header>
      )}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {" "}
        <Link
          href="/guides"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6"
          data-testid="link-back-to-guides"
        >
          {" "}
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to All Guides
        </Link>{" "}
        <section className="mb-12" data-testid="section-hero">
          {" "}
          <Badge variant="secondary" className="mb-4">
            {" "}
            <Building2 className="w-3 h-3 mr-1" /> California, USA
          </Badge>{" "}
          <h1
            className="text-4xl md:text-5xl font-bold tracking-tight mb-4"
            data-testid="heading-ccpa-title"
          >
            {" "}
            CCPA/CPRA Compliance Guide
          </h1>{" "}
          <p className="text-lg text-muted-foreground mb-6" data-testid="text-ccpa-subtitle">
            Complete guide to California's Consumer Privacy
          </p>{" "}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {" "}
            <Card data-testid="card-effective-date">
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Calendar className="w-5 h-5 text-primary" />{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">CCPA Effective</p>{" "}
                    <p className="font-semibold">Jan 1, 2020</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-cpra-date">
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Calendar className="w-5 h-5 text-primary" />{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">CPRA Effective</p>{" "}
                    <p className="font-semibold">Jan 1, 2023</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-penalty">
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <AlertTriangle className="w-5 h-5 text-destructive" />{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Max Penalty</p>{" "}
                    <p className="font-semibold">$7,500/violation</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-authority">
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Scale className="w-5 h-5 text-primary" />{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Enforced By</p>{" "}
                    <p className="font-semibold">CPPA & AG</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <Card className="bg-muted/50" data-testid="card-overview">
            {" "}
            <CardContent className="p-6">
              {" "}
              <h2 className="text-xl font-semibold mb-3">What is CCPA/CPRA?</h2>{" "}
              <p className="text-muted-foreground mb-4">
                The California Consumer Privacy Act (CCPA),
              </p>{" "}
              <p className="text-muted-foreground">
                CPRA, effective January 1, 2023, strengthened
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </section>{" "}
        <section className="mb-12" data-testid="section-applicability">
          {" "}
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            {" "}
            <Building2 className="w-6 h-6 text-primary" /> Does CCPA Apply to Your Business?
          </h2>{" "}
          <Card>
            {" "}
            <CardContent className="p-6">
              {" "}
              <p className="text-muted-foreground mb-4">
                CCPA applies to for-profit businesses
              </p>{" "}
              <div className="overflow-x-auto">
                {" "}
                <Table data-testid="table-thresholds">
                  {" "}
                  <TableHeader>
                    {" "}
                    <TableRow>
                      {" "}
                      <TableHead className="w-[200px]">Threshold</TableHead>{" "}
                      <TableHead>Requirement</TableHead>{" "}
                    </TableRow>{" "}
                  </TableHeader>{" "}
                  <TableBody>
                    {" "}
                    {businessThresholds.map((item) => (
                      <TableRow key={item.threshold}>
                        {" "}
                        <TableCell className="font-medium">{item.threshold}</TableCell>{" "}
                        <TableCell className="text-muted-foreground">
                          {item.requirement}
                        </TableCell>{" "}
                      </TableRow>
                    ))}
                  </TableBody>{" "}
                </Table>{" "}
              </div>{" "}
              <div className="mt-4 p-4 bg-primary/5 rounded-lg flex items-start gap-3">
                {" "}
                <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />{" "}
                <p className="text-sm text-muted-foreground">
                  {" "}
                  <strong>Note:</strong> CPRA also applies to joint ventures or partnerships where
                  each business involved meets any of the thresholds above.
                </p>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </section>{" "}
        <section className="mb-12" data-testid="section-consumer-rights">
          {" "}
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            {" "}
            <UserCheck className="w-6 h-6 text-primary" /> Consumer Rights
          </h2>{" "}
          <p className="text-muted-foreground mb-6">
            CCPA/CPRA grants California consumers rights over
          </p>{" "}
          <div className="overflow-x-auto">
            {" "}
            <Table data-testid="table-consumer-rights">
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead className="w-[180px]">Right</TableHead>{" "}
                  <TableHead className="w-[120px]">Section</TableHead>{" "}
                  <TableHead>Description</TableHead>{" "}
                  <TableHead className="w-[100px]">Timeline</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {consumerRights.map((item) => (
                  <TableRow
                    key={item.right}
                    data-testid={`row-right-${item.section.replace(/[§.]/g, "")}`}
                  >
                    {" "}
                    <TableCell className="font-medium">{item.right}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge variant="outline">{item.section}</Badge>{" "}
                    </TableCell>{" "}
                    <TableCell className="text-muted-foreground">{item.description}</TableCell>{" "}
                    <TableCell className="text-sm">{item.timeline}</TableCell>{" "}
                  </TableRow>
                ))}
              </TableBody>{" "}
            </Table>{" "}
          </div>{" "}
        </section>{" "}
        <section className="mb-12" data-testid="section-key-requirements">
          {" "}
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            {" "}
            <Shield className="w-6 h-6 text-primary" /> Key Requirements
          </h2>{" "}
          <Accordion type="multiple" className="space-y-4" data-testid="accordion-requirements">
            {" "}
            <AccordionItem value="opt-out" className="border rounded-lg px-4">
              {" "}
              <AccordionTrigger
                className="hover:no-underline"
                data-testid="accordion-trigger-opt-out"
              >
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Ban className="w-5 h-5 text-primary" />{" "}
                  <span className="font-semibold">Right to Opt-Out of Sale/Sharing</span>{" "}
                </div>
              </AccordionTrigger>{" "}
              <AccordionContent className="text-muted-foreground pb-4">
                {" "}
                <div className="space-y-3">
                  {" "}
                  <p>Businesses that sell or share personal information must:</p>{" "}
                  <ul className="list-disc pl-5 space-y-1">
                    {" "}
                    <li>
                      Provide a clear "Do Not Sell or Share My Personal Information" link on their
                      website
                    </li>{" "}
                    <li>Honor Global Privacy Control (GPC) browser signals as opt-out requests</li>{" "}
                    <li>Process opt-out requests within 15 business days</li>{" "}
                    <li>Wait at least 12 months before asking a consumer to opt back in</li>{" "}
                    <li>Extend opt-out to third parties who received the information</li>{" "}
                  </ul>{" "}
                </div>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
            <AccordionItem value="sensitive-data" className="border rounded-lg px-4">
              {" "}
              <AccordionTrigger
                className="hover:no-underline"
                data-testid="accordion-trigger-sensitive"
              >
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Lock className="w-5 h-5 text-primary" />{" "}
                  <span className="font-semibold">Sensitive Personal Information (CPRA)</span>{" "}
                </div>
              </AccordionTrigger>{" "}
              <AccordionContent className="text-muted-foreground pb-4">
                {" "}
                <div className="space-y-3">
                  {" "}
                  <p>
                    CPRA created a new category of "sensitive personal information" with additional
                    protections:
                  </p>{" "}
                  <ul className="list-disc pl-5 space-y-1">
                    {" "}
                    {sensitiveData.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>{" "}
                  <p className="mt-3">
                    Consumers have the right to limit use of sensitive PI to what is necessary for
                    the expected service.
                  </p>{" "}
                </div>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
            <AccordionItem value="privacy-notice" className="border rounded-lg px-4">
              {" "}
              <AccordionTrigger
                className="hover:no-underline"
                data-testid="accordion-trigger-notice"
              >
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <FileText className="w-5 h-5 text-primary" />{" "}
                  <span className="font-semibold">Privacy Notice Requirements</span>{" "}
                </div>
              </AccordionTrigger>{" "}
              <AccordionContent className="text-muted-foreground pb-4">
                {" "}
                <div className="space-y-3">
                  {" "}
                  <p>Your privacy policy must include:</p>{" "}
                  <ul className="list-disc pl-5 space-y-1">
                    {" "}
                    <li>Categories of personal information collected in the past 12 months</li>{" "}
                    <li>Sources of personal information</li>{" "}
                    <li>Business/commercial purposes for collection</li>{" "}
                    <li>Categories of third parties with whom PI is shared</li>{" "}
                    <li>Whether you sell or share personal information</li>{" "}
                    <li>Retention periods for each category of PI</li>{" "}
                    <li>Consumer rights and how to exercise them</li>{" "}
                    <li>Date of last update</li>{" "}
                  </ul>{" "}
                </div>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
            <AccordionItem value="service-providers" className="border rounded-lg px-4">
              {" "}
              <AccordionTrigger
                className="hover:no-underline"
                data-testid="accordion-trigger-vendors"
              >
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Users className="w-5 h-5 text-primary" />{" "}
                  <span className="font-semibold">Service Providers & Contractors</span>{" "}
                </div>
              </AccordionTrigger>{" "}
              <AccordionContent className="text-muted-foreground pb-4">
                {" "}
                <div className="space-y-3">
                  {" "}
                  <p>
                    Businesses must have written contracts with service providers and contractors
                    that:
                  </p>{" "}
                  <ul className="list-disc pl-5 space-y-1">
                    {" "}
                    <li>Specify the business purpose for data processing</li>{" "}
                    <li>Prohibit selling or sharing personal information</li>{" "}
                    <li>Require the same level of privacy protection</li>{" "}
                    <li>Grant rights to verify compliance</li>{" "}
                    <li>Require notification of inability to meet obligations</li>{" "}
                    <li>Require reasonable remediation of unauthorized use</li>{" "}
                  </ul>{" "}
                </div>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
            <AccordionItem value="penalties" className="border rounded-lg px-4">
              {" "}
              <AccordionTrigger
                className="hover:no-underline"
                data-testid="accordion-trigger-penalties"
              >
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <DollarSign className="w-5 h-5 text-destructive" />{" "}
                  <span className="font-semibold">Penalties & Enforcement</span>{" "}
                </div>
              </AccordionTrigger>{" "}
              <AccordionContent className="text-muted-foreground pb-4">
                {" "}
                <div className="space-y-3">
                  {" "}
                  <p>CCPA/CPRA violations can result in significant penalties:</p>{" "}
                  <ul className="list-disc pl-5 space-y-1">
                    {" "}
                    <li>$2,500 per unintentional violation</li>{" "}
                    <li>$7,500 per intentional violation</li>{" "}
                    <li>$7,500 per violation involving minors under 16</li>{" "}
                    <li>
                      Private right of action for data breaches ($100-$750 per consumer per
                      incident)
                    </li>{" "}
                    <li>No 30-day cure period under CPRA enforcement</li>{" "}
                  </ul>{" "}
                  <p className="mt-3">
                    The California Privacy Protection Agency (CPPA) has independent enforcement
                    authority under CPRA.
                  </p>{" "}
                </div>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
          </Accordion>{" "}
        </section>{" "}
        <section className="mb-12" data-testid="section-checklist">
          {" "}
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            {" "}
            <CheckCircle2 className="w-6 h-6 text-primary" /> CCPA/CPRA Compliance Checklist
          </h2>{" "}
          <div className="grid md:grid-cols-2 gap-6">
            {" "}
            {complianceChecklist.map((category) => (
              <Card
                key={category.category}
                data-testid={`card-checklist-${category.category.toLowerCase().replace(/\s+/g, "-")}`}
              >
                {" "}
                <CardHeader className="pb-3">
                  {" "}
                  <CardTitle className="text-lg">{category.category}</CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <ul className="space-y-2">
                    {" "}
                    {category.items.map((item, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        {" "}
                        <CheckCircle2 className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />{" "}
                        <span className="text-muted-foreground">{item}</span>{" "}
                      </li>
                    ))}
                  </ul>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
        </section>{" "}
        <section className="mb-12" data-testid="section-halogate-helps">
          {" "}
          <Card className="bg-primary/5 border-primary/20">
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Shield className="w-6 h-6 text-primary" /> How Halogate Helps with CCPA/CPRA
                Compliance
              </CardTitle>{" "}
              <CardDescription>
                Automate your California privacy compliance with
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="grid sm:grid-cols-2 gap-4">
                {" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="w-5 h-5 text-primary mt-0.5" />{" "}
                  <div>
                    {" "}
                    <p className="font-medium">Consumer Request Automation</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Automated workflows for know, delete, correct
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="w-5 h-5 text-primary mt-0.5" />{" "}
                  <div>
                    {" "}
                    <p className="font-medium">GPC Signal Support</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Automatically honor Global Privacy Control browser
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="w-5 h-5 text-primary mt-0.5" />{" "}
                  <div>
                    {" "}
                    <p className="font-medium">Privacy Policy Generator</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      CCPA-compliant privacy notices with required disclosures
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="w-5 h-5 text-primary mt-0.5" />{" "}
                  <div>
                    {" "}
                    <p className="font-medium">Vendor Management</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Track service providers and contract compliance
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="w-5 h-5 text-primary mt-0.5" />{" "}
                  <div>
                    {" "}
                    <p className="font-medium">Data Mapping</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Complete inventory of personal information
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="w-5 h-5 text-primary mt-0.5" />{" "}
                  <div>
                    {" "}
                    <p className="font-medium">Consent Management</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Track opt-out preferences and sensitive data
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </section>{" "}
        <section className="mb-8" data-testid="section-cta">
          {" "}
          <Card>
            {" "}
            <CardContent className="p-8 text-center">
              {" "}
              <h2 className="text-2xl font-bold mb-2">
                Ready for California Privacy Compliance?
              </h2>{" "}
              <p className="text-muted-foreground mb-6">Get started with Halogate and your</p>{" "}
              <div className="flex flex-wrap items-center justify-center gap-4">
                {" "}
                <Button size="lg" asChild data-testid="button-request-demo">
                  <Link href="/request-demo">
                    {" "}
                    Request Demo
                    <ArrowRight className="ml-2 h-4 w-4" />{" "}
                  </Link>
                </Button>{" "}
                <Button size="lg" variant="outline" asChild data-testid="button-get-started">
                  <a href="/login"> Get Started</a>
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </section>{" "}
      </main>{" "}
      <footer className="border-t py-8" data-testid="footer-ccpa-guide">
        {" "}
        <div className="max-w-7xl mx-auto px-4">
          {" "}
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-6">
            {" "}
            <Link href="/" className="flex items-center gap-2" data-testid="link-footer-logo">
              {" "}
              <img
                src={halogateLogoUrl}
                alt="Halogate logo"
                className="h-8 w-8 rounded-lg object-cover"
              />{" "}
              <span className="font-semibold">Halogate</span>{" "}
            </Link>{" "}
            <nav
              className="flex flex-wrap items-center justify-center gap-6"
              data-testid="nav-footer"
            >
              {" "}
              <Link
                href="/guides"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-footer-guides"
              >
                All Guides
              </Link>{" "}
              <Link
                href="/guides/gdpr"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-footer-gdpr"
              >
                GDPR Guide
              </Link>{" "}
              <Link
                href="/guides/hipaa"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-footer-hipaa"
              >
                HIPAA Guide
              </Link>{" "}
              <Link
                href="/pricing"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-footer-pricing"
              >
                Pricing
              </Link>{" "}
            </nav>{" "}
          </div>{" "}
          <div className="text-center text-sm text-muted-foreground">
            {" "}
            <p>
              This guide is for informational purposes only and does not constitute legal advice.
              Consult with a qualified legal professional for specific compliance requirements.
            </p>{" "}
            <p className="mt-2">© {new Date().getFullYear()} Halogate. All rights reserved.</p>{" "}
          </div>{" "}
        </div>{" "}
      </footer>{" "}
    </div>
  );
}
