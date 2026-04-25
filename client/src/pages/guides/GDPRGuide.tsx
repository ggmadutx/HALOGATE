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
  Globe,
  AlertTriangle,
  Calendar,
  Building2,
  Users,
  CheckCircle2,
  Clock,
  FileText,
  Scale,
  Eye,
  Lock,
  UserCheck,
  Bell,
  Database,
  ArrowLeft,
} from "lucide-react";
const halogateLogoUrl = "/images/halogate-logo.jpg";

const lawfulBases = [
  {
    basis: "Consent",
    description: "Individual has given clear consent for processing their",
    example: "Marketing emails, newsletter subscriptions",
  },
  {
    basis: "Contract",
    description: "Processing is necessary for a contract with the",
    example: "Employment contracts, service delivery",
  },
  {
    basis: "Legal Obligation",
    description: "Processing is necessary to comply with the law.",
    example: "Tax records, employment law requirements",
  },
  {
    basis: "Vital Interests",
    description: "Processing is necessary to protect someone's life.",
    example: "Emergency medical situations",
  },
  {
    basis: "Public Task",
    description: "Processing is necessary to perform a task in",
    example: "Government services",
  },
  {
    basis: "Legitimate Interests",
    description: "Processing is necessary for legitimate interests unless overridden",
    example: "Fraud prevention, network security",
  },
];

const dataSubjectRights = [
  {
    right: "Right to be Informed",
    article: "Art. 13-14",
    description: "Individuals must be told how their data is used",
    timeline: "At collection",
  },
  {
    right: "Right of Access",
    article: "Art. 15",
    description: "Individuals can request copies of their personal data",
    timeline: "1 month",
  },
  {
    right: "Right to Rectification",
    article: "Art. 16",
    description: "Individuals can have inaccurate data corrected",
    timeline: "1 month",
  },
  {
    right: "Right to Erasure",
    article: "Art. 17",
    description: "Individuals can request deletion of their data",
    timeline: "1 month",
  },
  {
    right: "Right to Restrict Processing",
    article: "Art. 18",
    description: "Individuals can limit how their data is used",
    timeline: "1 month",
  },
  {
    right: "Right to Data Portability",
    article: "Art. 20",
    description: "Individuals can obtain and reuse their data",
    timeline: "1 month",
  },
  {
    right: "Right to Object",
    article: "Art. 21",
    description: "Individuals can object to certain processing",
    timeline: "Immediately",
  },
  {
    right: "Rights Related to Automated Decision-Making",
    article: "Art. 22",
    description: "Protection against solely automated decisions",
    timeline: "Varies",
  },
];

const complianceChecklist = [
  {
    category: "Data Mapping",
    items: [
      "Document all personal data processing activities",
      "Identify data flows and storage locations",
      "Classify data by sensitivity level",
      "Map data to lawful bases",
    ],
  },
  {
    category: "Policies & Procedures",
    items: [
      "Create/update privacy policy",
      "Develop data retention policy",
      "Establish breach notification procedures",
      "Document consent mechanisms",
    ],
  },
  {
    category: "Technical Measures",
    items: [
      "Implement data encryption",
      "Enable access controls",
      "Set up audit logging",
      "Configure data anonymization/pseudonymization",
    ],
  },
  {
    category: "Organizational Measures",
    items: [
      "Appoint DPO if required",
      "Train staff on data protection",
      "Conduct DPIAs for high-risk processing",
      "Establish vendor management process",
    ],
  },
  {
    category: "Rights Management",
    items: [
      "Create DSAR handling process",
      "Implement consent management",
      "Enable data portability",
      "Set up erasure procedures",
    ],
  },
];

export default function GDPRGuide() {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    document.title = "GDPR Compliance Guide | Requirements, Checklist & Best Practices | Halogate";
  }, []);

  return (
    <div className="min-h-screen bg-background" data-testid="gdpr-guide-page">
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
                href="/guides/ccpa"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-ccpa"
              >
                {" "}
                CCPA Guide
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
            <Globe className="w-3 h-3 mr-1" /> European Union
          </Badge>{" "}
          <h1
            className="text-4xl md:text-5xl font-bold tracking-tight mb-4"
            data-testid="heading-gdpr-title"
          >
            {" "}
            GDPR Compliance Guide
          </h1>{" "}
          <p className="text-lg text-muted-foreground mb-6" data-testid="text-gdpr-subtitle">
            Complete guide to the General Data Protection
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
                    <p className="text-sm text-muted-foreground">Effective Date</p>{" "}
                    <p className="font-semibold">May 25, 2018</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-scope">
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Building2 className="w-5 h-5 text-primary" />{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Scope</p>{" "}
                    <p className="font-semibold">EU + Global Reach</p>{" "}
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
                    <p className="font-semibold">€20M or 4%</p>{" "}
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
                    <p className="font-semibold">National DPAs</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <Card className="bg-muted/50" data-testid="card-overview">
            {" "}
            <CardContent className="p-6">
              {" "}
              <h2 className="text-xl font-semibold mb-3">What is GDPR?</h2>{" "}
              <p className="text-muted-foreground mb-4">
                The General Data Protection Regulation (GDPR)
              </p>{" "}
              <p className="text-muted-foreground">
                GDPR applies to any organization—regardless of
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </section>{" "}
        <section className="mb-12" data-testid="section-lawful-basis">
          {" "}
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            {" "}
            <FileText className="w-6 h-6 text-primary" /> Lawful Basis for Processing
          </h2>{" "}
          <p className="text-muted-foreground mb-6">Under GDPR Article 6, you must have a</p>{" "}
          <div className="overflow-x-auto">
            {" "}
            <Table data-testid="table-lawful-basis">
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead className="w-[150px]">Lawful Basis</TableHead>{" "}
                  <TableHead>Description</TableHead>{" "}
                  <TableHead className="w-[200px]">Example</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {lawfulBases.map((item) => (
                  <TableRow
                    key={item.basis}
                    data-testid={`row-basis-${item.basis.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    {" "}
                    <TableCell className="font-medium">{item.basis}</TableCell>{" "}
                    <TableCell className="text-muted-foreground">{item.description}</TableCell>{" "}
                    <TableCell className="text-sm">{item.example}</TableCell>{" "}
                  </TableRow>
                ))}
              </TableBody>{" "}
            </Table>{" "}
          </div>{" "}
        </section>{" "}
        <section className="mb-12" data-testid="section-data-subject-rights">
          {" "}
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            {" "}
            <UserCheck className="w-6 h-6 text-primary" /> Data Subject Rights
          </h2>{" "}
          <p className="text-muted-foreground mb-6">GDPR grants individuals rights over their</p>{" "}
          <div className="overflow-x-auto">
            {" "}
            <Table data-testid="table-data-subject-rights">
              {" "}
              <TableHeader>
                {" "}
                <TableRow>
                  {" "}
                  <TableHead className="w-[200px]">Right</TableHead>{" "}
                  <TableHead className="w-[100px]">Article</TableHead>{" "}
                  <TableHead>Description</TableHead>{" "}
                  <TableHead className="w-[100px]">Timeline</TableHead>{" "}
                </TableRow>{" "}
              </TableHeader>{" "}
              <TableBody>
                {" "}
                {dataSubjectRights.map((item) => (
                  <TableRow
                    key={item.right}
                    data-testid={`row-right-${item.article.replace(/\s+/g, "-").toLowerCase()}`}
                  >
                    {" "}
                    <TableCell className="font-medium">{item.right}</TableCell>{" "}
                    <TableCell>
                      {" "}
                      <Badge variant="outline">{item.article}</Badge>{" "}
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
            <AccordionItem value="breach-notification" className="border rounded-lg px-4">
              {" "}
              <AccordionTrigger
                className="hover:no-underline"
                data-testid="accordion-trigger-breach"
              >
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Bell className="w-5 h-5 text-primary" />{" "}
                  <span className="font-semibold">Breach Notification (72 Hours)</span>{" "}
                </div>
              </AccordionTrigger>{" "}
              <AccordionContent className="text-muted-foreground pb-4">
                {" "}
                <div className="space-y-3">
                  {" "}
                  <p>
                    Organizations must notify the supervisory authority within 72 hours of becoming
                    aware of a personal data breach that poses a risk to individuals' rights and
                    freedoms.
                  </p>{" "}
                  <ul className="list-disc pl-5 space-y-1">
                    {" "}
                    <li>Notify supervisory authority within 72 hours (Art. 33)</li>{" "}
                    <li>Notify affected individuals without undue delay if high risk (Art. 34)</li>{" "}
                    <li>Document all breaches, including facts, effects, and remedial actions</li>{" "}
                    <li>Include description of likely consequences and measures taken</li>{" "}
                  </ul>{" "}
                </div>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
            <AccordionItem value="dpo" className="border rounded-lg px-4">
              {" "}
              <AccordionTrigger className="hover:no-underline" data-testid="accordion-trigger-dpo">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Users className="w-5 h-5 text-primary" />{" "}
                  <span className="font-semibold">Data Protection Officer (DPO)</span>{" "}
                </div>
              </AccordionTrigger>{" "}
              <AccordionContent className="text-muted-foreground pb-4">
                {" "}
                <div className="space-y-3">
                  {" "}
                  <p>A DPO must be appointed when:</p>{" "}
                  <ul className="list-disc pl-5 space-y-1">
                    {" "}
                    <li>Processing is carried out by a public authority or body</li>{" "}
                    <li>
                      Core activities require regular and systematic monitoring of individuals at
                      scale
                    </li>{" "}
                    <li>
                      Core activities consist of large-scale processing of special categories of
                      data
                    </li>{" "}
                  </ul>{" "}
                  <p className="mt-3">
                    The DPO must be independent, have adequate resources, and report to the highest
                    level of management.
                  </p>{" "}
                </div>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
            <AccordionItem value="dpia" className="border rounded-lg px-4">
              {" "}
              <AccordionTrigger className="hover:no-underline" data-testid="accordion-trigger-dpia">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Eye className="w-5 h-5 text-primary" />{" "}
                  <span className="font-semibold">
                    Data Protection Impact Assessments (DPIA)
                  </span>{" "}
                </div>
              </AccordionTrigger>{" "}
              <AccordionContent className="text-muted-foreground pb-4">
                {" "}
                <div className="space-y-3">
                  {" "}
                  <p>
                    A DPIA is required when processing is likely to result in high risk to
                    individuals, including:
                  </p>{" "}
                  <ul className="list-disc pl-5 space-y-1">
                    {" "}
                    <li>Systematic and extensive profiling with significant effects</li>{" "}
                    <li>Large-scale processing of special category data</li>{" "}
                    <li>Systematic monitoring of publicly accessible areas</li>{" "}
                    <li>Use of new technologies</li>{" "}
                  </ul>{" "}
                </div>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
            <AccordionItem value="international-transfers" className="border rounded-lg px-4">
              {" "}
              <AccordionTrigger
                className="hover:no-underline"
                data-testid="accordion-trigger-transfers"
              >
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Globe className="w-5 h-5 text-primary" />{" "}
                  <span className="font-semibold">International Data Transfers</span>{" "}
                </div>
              </AccordionTrigger>{" "}
              <AccordionContent className="text-muted-foreground pb-4">
                {" "}
                <div className="space-y-3">
                  {" "}
                  <p>
                    Transfers of personal data outside the EU/EEA require appropriate safeguards:
                  </p>{" "}
                  <ul className="list-disc pl-5 space-y-1">
                    {" "}
                    <li>Adequacy decisions (e.g., EU-US Data Privacy Framework)</li>{" "}
                    <li>Standard Contractual Clauses (SCCs)</li>{" "}
                    <li>Binding Corporate Rules (BCRs)</li>{" "}
                    <li>Codes of conduct or certification mechanisms</li>{" "}
                  </ul>{" "}
                  <p className="mt-3">
                    Transfer Impact Assessments (TIAs) may be required to evaluate third-country
                    protections.
                  </p>{" "}
                </div>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
            <AccordionItem value="records" className="border rounded-lg px-4">
              {" "}
              <AccordionTrigger
                className="hover:no-underline"
                data-testid="accordion-trigger-records"
              >
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Database className="w-5 h-5 text-primary" />{" "}
                  <span className="font-semibold">
                    Records of Processing Activities (ROPA)
                  </span>{" "}
                </div>
              </AccordionTrigger>{" "}
              <AccordionContent className="text-muted-foreground pb-4">
                {" "}
                <div className="space-y-3">
                  {" "}
                  <p>
                    Organizations with 250+ employees (or those processing sensitive data) must
                    maintain written records including:
                  </p>{" "}
                  <ul className="list-disc pl-5 space-y-1">
                    {" "}
                    <li>Name and contact details of controller/processor</li>{" "}
                    <li>Purposes of processing</li>{" "}
                    <li>Categories of data subjects and personal data</li>{" "}
                    <li>Categories of recipients</li>{" "}
                    <li>International transfer details and safeguards</li>{" "}
                    <li>Retention periods</li> <li>Security measures description</li>{" "}
                  </ul>{" "}
                </div>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
          </Accordion>{" "}
        </section>{" "}
        <section className="mb-12" data-testid="section-checklist">
          {" "}
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            {" "}
            <CheckCircle2 className="w-6 h-6 text-primary" /> GDPR Compliance Checklist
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
                <Shield className="w-6 h-6 text-primary" /> How Halogate Helps with GDPR Compliance
              </CardTitle>{" "}
              <CardDescription>Automate your GDPR compliance program with</CardDescription>{" "}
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
                    <p className="font-medium">Automated DSAR Management</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Handle data subject requests with automated
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="w-5 h-5 text-primary mt-0.5" />{" "}
                  <div>
                    {" "}
                    <p className="font-medium">Data Inventory & Mapping</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Complete visibility into personal data
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="w-5 h-5 text-primary mt-0.5" />{" "}
                  <div>
                    {" "}
                    <p className="font-medium">Policy Generation</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Auto-generate GDPR-compliant privacy policies
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="w-5 h-5 text-primary mt-0.5" />{" "}
                  <div>
                    {" "}
                    <p className="font-medium">DPIA Templates</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Structured templates for conducting impact assessments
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
                      Track consent across all processing activities
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="w-5 h-5 text-primary mt-0.5" />{" "}
                  <div>
                    {" "}
                    <p className="font-medium">Breach Response</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Incident management with 72-hour notification tracking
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
              <h2 className="text-2xl font-bold mb-2">Ready to Achieve GDPR Compliance?</h2>{" "}
              <p className="text-muted-foreground mb-6">
                Get started with Halogate and automate your path
              </p>{" "}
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
      <footer className="border-t py-8" data-testid="footer-gdpr-guide">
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
                href="/guides/ccpa"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-footer-ccpa"
              >
                CCPA Guide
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
