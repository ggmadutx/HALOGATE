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
  Heart,
  AlertTriangle,
  Calendar,
  Building2,
  Users,
  CheckCircle2,
  FileText,
  Scale,
  Lock,
  UserCheck,
  Bell,
  DollarSign,
  Server,
  ArrowLeft,
  Info,
  ShieldCheck,
  Key,
  Eye,
} from "lucide-react";
const halogateLogoUrl = "/images/halogate-logo.jpg";

const phiElements = [
  "Names",
  "Geographic data smaller than state",
  "All dates (except year) related to an individual",
  "Phone numbers",
  "Fax numbers",
  "Email addresses",
  "Social Security numbers",
  "Medical record numbers",
  "Health plan beneficiary numbers",
  "Account numbers",
  "Certificate/license numbers",
  "Vehicle identifiers and serial numbers",
  "Device identifiers and serial numbers",
  "Web URLs",
  "IP addresses",
  "Biometric identifiers",
  "Full-face photographs",
  "Any other unique identifying number or code",
];

const penaltyTiers = [
  {
    tier: "Tier 1",
    knowledge: "Unaware of violation",
    perViolation: "$100 - $50,000",
    annualMax: "$25,000",
  },
  {
    tier: "Tier 2",
    knowledge: "Reasonable cause, not willful neglect",
    perViolation: "$1,000 - $50,000",
    annualMax: "$100,000",
  },
  {
    tier: "Tier 3",
    knowledge: "Willful neglect, corrected within 30 days",
    perViolation: "$10,000 - $50,000",
    annualMax: "$250,000",
  },
  {
    tier: "Tier 4",
    knowledge: "Willful neglect, not corrected",
    perViolation: "$50,000+",
    annualMax: "$1.5 million",
  },
];

const securitySafeguards = [
  {
    type: "Administrative",
    examples: [
      "Security management process",
      "Workforce security",
      "Information access management",
      "Security awareness training",
      "Security incident procedures",
      "Contingency planning",
      "Evaluation procedures",
      "Business associate contracts",
    ],
  },
  {
    type: "Physical",
    examples: [
      "Facility access controls",
      "Workstation use policies",
      "Workstation security",
      "Device and media controls",
      "Disposal procedures",
      "Media re-use controls",
    ],
  },
  {
    type: "Technical",
    examples: [
      "Access controls",
      "Audit controls",
      "Integrity controls",
      "Transmission security",
      "Encryption",
      "Authentication mechanisms",
    ],
  },
];

const complianceChecklist = [
  {
    category: "Privacy Rule",
    items: [
      "Designate a Privacy Officer",
      "Develop Notice of Privacy Practices",
      "Implement minimum necessary standard",
      "Obtain patient authorizations where required",
      "Train workforce on privacy policies",
    ],
  },
  {
    category: "Security Rule",
    items: [
      "Conduct risk assessment",
      "Implement required safeguards",
      "Document security policies",
      "Deploy access controls",
      "Enable audit logging",
      "Encrypt ePHI",
    ],
  },
  {
    category: "Breach Notification",
    items: [
      "Develop incident response plan",
      "Define breach assessment process",
      "Establish notification procedures",
      "Maintain breach documentation",
      "Report to HHS as required",
    ],
  },
  {
    category: "Business Associates",
    items: [
      "Identify all business associates",
      "Execute BAAs with each",
      "Monitor BA compliance",
      "Include required contract terms",
      "Document BA relationships",
    ],
  },
];

export default function HIPAAGuide() {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    document.title =
      "HIPAA Compliance Guide | Healthcare Privacy & Security Requirements | Halogate";
  }, []);

  return (
    <div className="min-h-screen bg-background" data-testid="hipaa-guide-page">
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
                href="/guides/ccpa"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-ccpa"
              >
                {" "}
                CCPA Guide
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
            <Heart className="w-3 h-3 mr-1" /> United States - Healthcare
          </Badge>{" "}
          <h1
            className="text-4xl md:text-5xl font-bold tracking-tight mb-4"
            data-testid="heading-hipaa-title"
          >
            {" "}
            HIPAA Compliance Guide
          </h1>{" "}
          <p className="text-lg text-muted-foreground mb-6" data-testid="text-hipaa-subtitle">
            Complete guide to the Health Insurance Portability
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
                    <p className="text-sm text-muted-foreground">Privacy Rule</p>{" "}
                    <p className="font-semibold">April 14, 2003</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-security-date">
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Calendar className="w-5 h-5 text-primary" />{" "}
                  <div>
                    {" "}
                    <p className="text-sm text-muted-foreground">Security Rule</p>{" "}
                    <p className="font-semibold">April 21, 2005</p>{" "}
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
                    <p className="font-semibold">$1.5M/year</p>{" "}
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
                    <p className="font-semibold">HHS OCR</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
          <Card className="bg-muted/50" data-testid="card-overview">
            {" "}
            <CardContent className="p-6">
              {" "}
              <h2 className="text-xl font-semibold mb-3">What is HIPAA?</h2>{" "}
              <p className="text-muted-foreground mb-4">The Health Insurance Portability</p>{" "}
              <p className="text-muted-foreground">
                HIPAA applies to covered entities (healthcare
              </p>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </section>{" "}
        <section className="mb-12" data-testid="section-covered-entities">
          {" "}
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            {" "}
            <Building2 className="w-6 h-6 text-primary" /> Who Must Comply with HIPAA?
          </h2>{" "}
          <div className="grid md:grid-cols-2 gap-6">
            {" "}
            <Card data-testid="card-covered-entities">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg">Covered Entities</CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <ul className="space-y-2">
                  {" "}
                  <li className="flex items-start gap-2 text-sm">
                    {" "}
                    <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />{" "}
                    <span className="text-muted-foreground">
                      <strong>Healthcare Providers:</strong> Doctors, clinics, hospitals,
                      pharmacies, nursing homes
                    </span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2 text-sm">
                    {" "}
                    <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />{" "}
                    <span className="text-muted-foreground">
                      <strong>Health Plans:</strong> Health insurance companies, HMOs, employer
                      health plans
                    </span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2 text-sm">
                    {" "}
                    <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />{" "}
                    <span className="text-muted-foreground">
                      <strong>Healthcare Clearinghouses:</strong> Entities that process health
                      information
                    </span>{" "}
                  </li>{" "}
                </ul>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card data-testid="card-business-associates">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-lg">Business Associates</CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <ul className="space-y-2">
                  {" "}
                  <li className="flex items-start gap-2 text-sm">
                    {" "}
                    <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />{" "}
                    <span className="text-muted-foreground">
                      <strong>IT Service Providers:</strong> Cloud hosting, EHR vendors, data
                      analytics
                    </span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2 text-sm">
                    {" "}
                    <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />{" "}
                    <span className="text-muted-foreground">
                      <strong>Administrative Services:</strong> Billing companies, claims processors
                    </span>{" "}
                  </li>{" "}
                  <li className="flex items-start gap-2 text-sm">
                    {" "}
                    <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />{" "}
                    <span className="text-muted-foreground">
                      <strong>Professional Services:</strong> Attorneys, accountants, consultants
                      with PHI access
                    </span>{" "}
                  </li>{" "}
                </ul>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </section>{" "}
        <section className="mb-12" data-testid="section-phi">
          {" "}
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            {" "}
            <FileText className="w-6 h-6 text-primary" /> Protected Health Information (PHI)
          </h2>{" "}
          <Card>
            {" "}
            <CardContent className="p-6">
              {" "}
              <p className="text-muted-foreground mb-4">PHI is any health information</p>{" "}
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2">
                {" "}
                {phiElements.map((element, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    {" "}
                    <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />{" "}
                    <span className="text-muted-foreground">{element}</span>{" "}
                  </div>
                ))}
              </div>{" "}
              <div className="mt-4 p-4 bg-primary/5 rounded-lg flex items-start gap-3">
                {" "}
                <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />{" "}
                <p className="text-sm text-muted-foreground">
                  {" "}
                  <strong>Note:</strong> De-identified health information (with all 18 identifiers
                  removed) is not subject to HIPAA restrictions.
                </p>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </section>{" "}
        <section className="mb-12" data-testid="section-rules">
          {" "}
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            {" "}
            <Shield className="w-6 h-6 text-primary" /> HIPAA Rules
          </h2>{" "}
          <Accordion type="multiple" className="space-y-4" data-testid="accordion-rules">
            {" "}
            <AccordionItem value="privacy-rule" className="border rounded-lg px-4">
              {" "}
              <AccordionTrigger
                className="hover:no-underline"
                data-testid="accordion-trigger-privacy"
              >
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Eye className="w-5 h-5 text-primary" />{" "}
                  <span className="font-semibold">Privacy Rule</span>{" "}
                </div>
              </AccordionTrigger>{" "}
              <AccordionContent className="text-muted-foreground pb-4">
                {" "}
                <div className="space-y-3">
                  {" "}
                  <p>
                    The Privacy Rule establishes national standards for protecting PHI. Key
                    requirements include:
                  </p>{" "}
                  <ul className="list-disc pl-5 space-y-1">
                    {" "}
                    <li>Provide patients with Notice of Privacy Practices</li>{" "}
                    <li>Obtain written authorization for non-treatment disclosures</li>{" "}
                    <li>Apply the "minimum necessary" standard</li>{" "}
                    <li>Grant patients right to access and amend their records</li>{" "}
                    <li>Provide accounting of disclosures upon request</li>{" "}
                    <li>Train workforce on privacy policies</li>{" "}
                    <li>Designate a Privacy Officer</li>{" "}
                  </ul>{" "}
                </div>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
            <AccordionItem value="security-rule" className="border rounded-lg px-4">
              {" "}
              <AccordionTrigger
                className="hover:no-underline"
                data-testid="accordion-trigger-security"
              >
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Lock className="w-5 h-5 text-primary" />{" "}
                  <span className="font-semibold">Security Rule</span>{" "}
                </div>
              </AccordionTrigger>{" "}
              <AccordionContent className="text-muted-foreground pb-4">
                {" "}
                <div className="space-y-4">
                  {" "}
                  <p>
                    The Security Rule requires administrative, physical, and technical safeguards
                    for electronic PHI (ePHI):
                  </p>{" "}
                  {securitySafeguards.map((category) => (
                    <div key={category.type}>
                      {" "}
                      <p className="font-medium mb-2">{category.type} Safeguards:</p>{" "}
                      <ul className="list-disc pl-5 space-y-1">
                        {" "}
                        {category.examples.map((example, index) => (
                          <li key={index}>{example}</li>
                        ))}
                      </ul>{" "}
                    </div>
                  ))}
                </div>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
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
                  <span className="font-semibold">Breach Notification Rule</span>{" "}
                </div>
              </AccordionTrigger>{" "}
              <AccordionContent className="text-muted-foreground pb-4">
                {" "}
                <div className="space-y-3">
                  {" "}
                  <p>
                    The Breach Notification Rule requires notification following a breach of
                    unsecured PHI:
                  </p>{" "}
                  <ul className="list-disc pl-5 space-y-1">
                    {" "}
                    <li>
                      <strong>Individual Notice:</strong> Within 60 days of discovery, by
                      first-class mail or email
                    </li>{" "}
                    <li>
                      <strong>Media Notice:</strong> Required if breach affects 500+ residents of a
                      state
                    </li>{" "}
                    <li>
                      <strong>HHS Notification:</strong> Within 60 days for breaches affecting 500+
                      individuals; annually for smaller breaches
                    </li>{" "}
                    <li>
                      <strong>Business Associate Obligation:</strong> Notify covered entity within
                      60 days
                    </li>{" "}
                  </ul>{" "}
                  <p className="mt-3">
                    A breach is presumed unless a risk assessment demonstrates low probability of
                    PHI compromise.
                  </p>{" "}
                </div>{" "}
              </AccordionContent>{" "}
            </AccordionItem>{" "}
            <AccordionItem value="enforcement" className="border rounded-lg px-4">
              {" "}
              <AccordionTrigger
                className="hover:no-underline"
                data-testid="accordion-trigger-enforcement"
              >
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <Scale className="w-5 h-5 text-primary" />{" "}
                  <span className="font-semibold">Enforcement Rule</span>{" "}
                </div>
              </AccordionTrigger>{" "}
              <AccordionContent className="text-muted-foreground pb-4">
                {" "}
                <div className="space-y-3">
                  {" "}
                  <p>
                    HHS Office for Civil Rights (OCR) enforces HIPAA with tiered penalties based on
                    culpability:
                  </p>{" "}
                  <div className="overflow-x-auto mt-4">
                    {" "}
                    <Table>
                      {" "}
                      <TableHeader>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableHead>Tier</TableHead> <TableHead>Knowledge Level</TableHead>{" "}
                          <TableHead>Per Violation</TableHead>{" "}
                          <TableHead>Annual Max</TableHead>{" "}
                        </TableRow>{" "}
                      </TableHeader>{" "}
                      <TableBody>
                        {" "}
                        {penaltyTiers.map((tier) => (
                          <TableRow key={tier.tier}>
                            {" "}
                            <TableCell className="font-medium">{tier.tier}</TableCell>{" "}
                            <TableCell className="text-muted-foreground">
                              {tier.knowledge}
                            </TableCell>{" "}
                            <TableCell>{tier.perViolation}</TableCell>{" "}
                            <TableCell>{tier.annualMax}</TableCell>{" "}
                          </TableRow>
                        ))}
                      </TableBody>{" "}
                    </Table>{" "}
                  </div>{" "}
                  <p className="mt-3">
                    Criminal penalties can include fines up to $250,000 and imprisonment up to 10
                    years.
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
            <CheckCircle2 className="w-6 h-6 text-primary" /> HIPAA Compliance Checklist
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
                <Shield className="w-6 h-6 text-primary" /> How Halogate Helps with HIPAA Compliance
              </CardTitle>{" "}
              <CardDescription>tools to manage your healthcare privacy</CardDescription>{" "}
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
                    <p className="font-medium">Risk Assessment Tools</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Conduct and document required HIPAA security risk
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="w-5 h-5 text-primary mt-0.5" />{" "}
                  <div>
                    {" "}
                    <p className="font-medium">Policy Templates</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      HIPAA-compliant privacy and security policy generation
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="w-5 h-5 text-primary mt-0.5" />{" "}
                  <div>
                    {" "}
                    <p className="font-medium">BA Agreement Management</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Track business associates and BAA compliance
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="w-5 h-5 text-primary mt-0.5" />{" "}
                  <div>
                    {" "}
                    <p className="font-medium">Incident Response</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Breach assessment and notification workflow automation
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="w-5 h-5 text-primary mt-0.5" />{" "}
                  <div>
                    {" "}
                    <p className="font-medium">Access Control Logs</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      audit trails for PHI access and disclosures
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-start gap-3">
                  {" "}
                  <CheckCircle2 className="w-5 h-5 text-primary mt-0.5" />{" "}
                  <div>
                    {" "}
                    <p className="font-medium">Training Tracking</p>{" "}
                    <p className="text-sm text-muted-foreground">
                      Monitor workforce HIPAA training completion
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
              <h2 className="text-2xl font-bold mb-2">Ready for HIPAA Compliance?</h2>{" "}
              <p className="text-muted-foreground mb-6">your healthcare privacy</p>{" "}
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
      <footer className="border-t py-8" data-testid="footer-hipaa-guide">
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
                href="/guides/ccpa"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-footer-ccpa"
              >
                CCPA Guide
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
