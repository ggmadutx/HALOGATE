import {
  Shield,
  Lock,
  Database,
  Users,
  Server,
  FileText,
  AlertTriangle,
  RefreshCw,
  UserCheck,
  Handshake,
  Award,
  Mail,
  Download,
  ExternalLink,
  Target,
  Clock,
  CheckCircle2,
  Circle,
  Loader2,
  Calendar,
  TrendingUp,
  Brain,
  BarChart3,
  Zap,
  Eye,
  Cloud,
  MessageCircle,
  HardDrive,
  Radio,
  Key,
  Wifi,
  GitBranch,
  Network,
  Globe,
  FileCheck,
  Timer,
  BookOpen,
  ShieldCheck,
  Flag,
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function SecurityPosture() {
  const sections = [
    { id: "security-roadmap", title: "Security Roadmap", icon: TrendingUp },
    { id: "third-party-validation", title: "Third-Party Validation", icon: Target },
    { id: "shared-responsibility", title: "1. Shared Responsibility", icon: Handshake },
    { id: "governance", title: "2. Governance & Compliance", icon: Shield },
    { id: "data-protection", title: "3. Data Protection", icon: Lock },
    { id: "technical", title: "4. Technical Controls", icon: Server },
    { id: "blockchain-infrastructure", title: "Blockchain Infrastructure", icon: Network },
    { id: "encryption-architecture", title: "Encryption Architecture", icon: Key },
    { id: "access", title: "5. Access Management", icon: Users },
    { id: "infrastructure", title: "6. Inherited Controls", icon: Database },
    { id: "subprocessors", title: "7. Subprocessors", icon: Handshake },
    { id: "incident", title: "8. Incident Response", icon: AlertTriangle },
    { id: "continuity", title: "9. Business Continuity", icon: RefreshCw },
    { id: "employee", title: "10. Employee Security", icon: UserCheck },
    { id: "customer", title: "11. Customer Responsibilities", icon: FileText },
    { id: "compliance", title: "12. Compliance & Certification", icon: Award },
    { id: "security-tools", title: "Security Assessment Tools", icon: ExternalLink },
    { id: "vulnerability-reporting", title: "Vulnerability Reporting", icon: ShieldCheck },
    { id: "contact", title: "13. Contact", icon: Mail },
  ];

  const roadmapItems = [
    {
      id: "pen-test",
      title: "Independent Penetration Test",
      status: "planned" as const,
      targetDate: "Q2 2027",
      description: "Third-party security assessment by certified penetration testing firm",
    },
    {
      id: "vuln-scanning",
      title: "Continuous Vulnerability Scanning",
      status: "complete" as const,
      targetDate: "Q1 2027",
      description: "Automated vulnerability detection — active",
    },
    {
      id: "csa-star",
      title: "CSA STAR Level 1 Self-Assessment",
      status: "complete" as const,
      targetDate: "Feb 2027",
      description: "Cloud Security Alliance CAIQ self-assessment",
    },
    {
      id: "soc2-type1",
      title: "SOC 2 Type I Audit",
      status: "planned" as const,
      targetDate: "Q3 2027",
      description: "Point-in-time assessment of security controls",
    },
    {
      id: "soc2-type2",
      title: "SOC 2 Type II Audit",
      status: "planned" as const,
      targetDate: "Q1 2028",
      description: "Operational effectiveness over 6-12 month period",
    },
    {
      id: "iso27001",
      title: "ISO 27001 Certification",
      status: "planned" as const,
      targetDate: "Q4 2027",
      description:
        "International information security management certification (self-assessment complete)",
    },
  ];

  const chainEvidenceFeatures = [
    {
      icon: Globe,
      title: "Multi-Chain Connectivity",
      description:
        "Native integration with 30 blockchain networks including Ethereum, Arbitrum, Bitcoin, Solana, and Polygon.",
      metric: "30 Networks",
    },
    {
      icon: Zap,
      title: "Circuit Breaker Patterns",
      description:
        "Automatic fault isolation prevents cascade failures across blockchain providers.",
      metric: "99.9% Uptime",
    },
    {
      icon: RefreshCw,
      title: "Multi-Provider Failover",
      description:
        "Redundant RPC providers per network with automatic failover and health monitoring.",
      metric: "3+ Providers/Chain",
    },
    {
      icon: Clock,
      title: "Per-Network Timeouts",
      description:
        "Configurable 8-second timeouts per network prevent slow chains from blocking operations.",
      metric: "8s Max Latency",
    },
    {
      icon: FileCheck,
      title: "Cryptographic Proof Generation",
      description: "SHA-256 hash chains and Merkle proofs for tamper-evident compliance evidence.",
      metric: "SHA-256 + Merkle",
    },
  ];

  const byokFeatures = [
    {
      icon: Key,
      title: "AWS KMS Integration",
      description:
        "Enterprise-grade key management with FIPS 140-2 Level 3 hardware security modules.",
      metric: "FIPS 140-2 L3",
    },
    {
      icon: Shield,
      title: "3-Point Handshake Protocol",
      description:
        "Secure key derivation with tenant, session, and operation binding for every cryptographic operation.",
      metric: "Triple Binding",
    },
    {
      icon: Lock,
      title: "Envelope Encryption",
      description: "AES-256-GCM envelope encryption with unique Data Encryption Keys per record.",
      metric: "AES-256-GCM",
    },
    {
      icon: AlertTriangle,
      title: "Instant Key Revocation",
      description:
        "Immediate cryptographic access termination with sub-second key revocation across all services.",
      metric: "<1s Revocation",
    },
    {
      icon: RefreshCw,
      title: "Key Rotation Support",
      description: "Automated key rotation with zero-downtime re-encryption and full audit trail.",
      metric: "Zero Downtime",
    },
  ];

  const responsibleDisclosureRules = [
    "Provide sufficient detail to reproduce the vulnerability",
    "Allow reasonable time for remediation before public disclosure",
    "Do not access, modify, or delete data belonging to other users",
    "Do not perform denial-of-service attacks or social engineering",
    "Do not use automated scanning tools without prior coordination",
  ];

  const inScopeAssets = [
    "app.halogate.io — Primary application",
    "api.halogate.io — API endpoints",
    "verify.halogate.io — Evidence verification portal",
    "Authentication and authorization flows",
    "Cryptographic proof generation and verification",
    "Multi-tenant isolation boundaries",
  ];

  const getStatusIcon = (status: "complete" | "in-progress" | "planned") => {
    switch (status) {
      case "complete":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case "in-progress":
        return <Loader2 className="h-5 w-5 text-primary animate-spin" />;
      case "planned":
        return <Circle className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: "complete" | "in-progress" | "planned") => {
    switch (status) {
      case "complete":
        return (
          <Badge className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30">
            Complete
          </Badge>
        );
      case "in-progress":
        return <Badge className="bg-primary/10 text-primary border-primary/30">In Progress</Badge>;
      case "planned":
        return <Badge variant="outline">Planned</Badge>;
    }
  };

  const breadcrumbs = [{ label: "Security" }, { label: "Security & Privacy Posture" }];

  return (
    <PublicLayout breadcrumbs={breadcrumbs}>
      {" "}
      <div className="max-w-7xl mx-auto p-6 md:p-10">
        {" "}
        <div className="flex items-center justify-between mb-8">
          {" "}
          <div>
            {" "}
            <h1 className="font-bold text-xl">Security & Privacy Posture</h1>{" "}
            <p className="text-xs text-muted-foreground font-medium">External Document v1.1</p>{" "}
          </div>{" "}
          <Button
            variant="outline"
            size="sm"
            className="gap-2 font-semibold border-2"
            asChild
            data-testid="button-download-posture"
          >
            <a href="/security-privacy-posture.md" download="Halogate-Security-Privacy-Posture.md">
              {" "}
              <Download className="h-4 w-4" /> Download
            </a>
          </Button>{" "}
        </div>{" "}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
          {" "}
          <aside className="hidden lg:block">
            {" "}
            <Card className="sticky top-28 border-2 shadow-md">
              {" "}
              <CardHeader className="pb-4 bg-gradient-to-br from-primary/5 to-transparent">
                {" "}
                <CardTitle className="text-sm font-bold uppercase tracking-wide">
                  Contents
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent className="p-0">
                {" "}
                <ScrollArea className="h-[calc(100vh-220px)]">
                  {" "}
                  <nav className="space-y-1 p-4 pt-0">
                    {" "}
                    {sections.map((section) => (
                      <a
                        key={section.id}
                        href={`#${section.id}`}
                        className="flex items-center gap-3 text-sm text-muted-foreground hover:text-primary hover:bg-primary/5 py-2.5 px-3 rounded-lg transition-all font-medium"
                      >
                        {" "}
                        <section.icon className="h-4 w-4" />{" "}
                        <span className="truncate">{section.title}</span>{" "}
                      </a>
                    ))}
                  </nav>{" "}
                </ScrollArea>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </aside>{" "}
          <main className="lg:col-span-3 space-y-10">
            {" "}
            <Card className="border-2 shadow-lg">
              {" "}
              <CardHeader className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border-b">
                {" "}
                <div className="flex items-center gap-4 mb-3">
                  {" "}
                  <div className="p-3 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5">
                    {" "}
                    <Shield className="h-9 w-9 text-primary" />{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <CardTitle className="text-3xl font-bold mb-1">
                      Security and Privacy Posture
                    </CardTitle>{" "}
                    <CardDescription className="text-sm">
                      Document Version 1.2 | Effective: March
                    </CardDescription>{" "}
                  </div>{" "}
                </div>{" "}
                <Badge variant="secondary" className="w-fit px-4 py-1.5 font-semibold">
                  External - Shareable with Customers, Partners, and Regulators
                </Badge>{" "}
              </CardHeader>{" "}
              <CardContent className="pt-8">
                {" "}
                <p className="text-muted-foreground leading-relaxed mb-6 text-base">
                  Halogate is an enterprise privacy compliance platform
                </p>{" "}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6 border-t">
                  {" "}
                  <div className="space-y-1">
                    {" "}
                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-bold">
                      Business Entity
                    </span>{" "}
                    <p className="font-semibold text-foreground">
                      Halogate (Sole Proprietorship)
                    </p>{" "}
                  </div>{" "}
                  <div className="space-y-1">
                    {" "}
                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-bold">
                      Location
                    </span>{" "}
                    <p className="font-semibold text-foreground">Dallas, Texas 75228</p>{" "}
                  </div>{" "}
                  <div className="space-y-1">
                    {" "}
                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-bold">
                      Primary Service
                    </span>{" "}
                    <p className="font-semibold text-foreground">
                      Privacy Compliance Platform (SaaS)
                    </p>{" "}
                  </div>{" "}
                  <div className="space-y-1">
                    {" "}
                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-bold">
                      Data Role
                    </span>{" "}
                    <p className="font-semibold text-foreground">Data Processor</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <section id="security-roadmap">
              {" "}
              <Card className="border-primary/50 bg-gradient-to-br from-primary/5 to-transparent">
                {" "}
                <CardHeader>
                  {" "}
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    {" "}
                    <div>
                      {" "}
                      <CardTitle className="flex items-center gap-2">
                        {" "}
                        <TrendingUp className="h-5 w-5 text-primary" /> Security & Compliance
                        Roadmap
                      </CardTitle>{" "}
                      <CardDescription className="mt-1">
                        Our path to formal certification
                      </CardDescription>{" "}
                    </div>{" "}
                    <Badge variant="outline" className="border-primary/50 text-primary">
                      {" "}
                      Updated March 2027
                    </Badge>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <div className="bg-muted/50 rounded-lg p-4 mb-6">
                    {" "}
                    <p className="text-sm text-muted-foreground">
                      {" "}
                      <strong>Our Commitment:</strong> As a startup, we're transparent about where
                      we are in our security journey. We've architected our platform to meet
                      enterprise security requirements from day one, and we're actively pursuing
                      formal certifications on the timeline below. CSA STAR Level 1 achieved
                      February 2027. SIG Lite and VSA questionnaires complete.
                    </p>{" "}
                  </div>{" "}
                  <div className="space-y-3">
                    {" "}
                    {roadmapItems.length > 0 ? (
                      roadmapItems.map((item, index) => (
                        <div
                          key={item.id}
                          className="flex items-start gap-4 p-4 rounded-lg border bg-background"
                          data-testid={`roadmap-item-${item.id}`}
                        >
                          {" "}
                          <div className="flex flex-col items-center">
                            {" "}
                            {getStatusIcon(item.status)}
                            {index < roadmapItems.length - 1 && (
                              <div className="w-px h-8 bg-muted mt-2" />
                            )}
                          </div>{" "}
                          <div className="flex-1 min-w-0">
                            {" "}
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              {" "}
                              <h4 className="font-medium">{item.title}</h4>{" "}
                              <div className="flex items-center gap-2">
                                {" "}
                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                  {" "}
                                  <Calendar className="h-3 w-3" /> {item.targetDate}
                                </span>{" "}
                                {getStatusBadge(item.status)}
                              </div>{" "}
                            </div>{" "}
                            <p className="text-sm text-muted-foreground mt-1">
                              {item.description}
                            </p>{" "}
                          </div>{" "}
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        No roadmap items found
                      </div>
                    )}
                  </div>{" "}
                  <div className="pt-4 border-t">
                    {" "}
                    <p className="text-xs text-muted-foreground text-center">
                      Timeline is subject to change based on
                    </p>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </section>{" "}
            <section id="third-party-validation">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Target className="h-5 w-5" /> Third-Party Validation
                  </CardTitle>{" "}
                  <CardDescription>Independent security assessments</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-6">
                  {" "}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {" "}
                    <Card className="border-dashed">
                      {" "}
                      <CardHeader className="pb-3">
                        {" "}
                        <div className="flex items-center justify-between">
                          {" "}
                          <CardTitle className="text-base">Penetration Testing</CardTitle>{" "}
                          <Badge variant="outline">Planned Q2 2027</Badge>{" "}
                        </div>{" "}
                      </CardHeader>{" "}
                      <CardContent>
                        {" "}
                        <p className="text-sm text-muted-foreground mb-3">
                          Independent penetration test by a certified
                        </p>{" "}
                        <div className="text-xs text-muted-foreground space-y-1">
                          {" "}
                          <p>
                            <strong>Scope:</strong> Web application, API, infrastructure
                          </p>{" "}
                          <p>
                            <strong>Standard:</strong> OWASP Top 10, PTES methodology
                          </p>{" "}
                          <p>
                            <strong>Firm:</strong> To be announced
                          </p>{" "}
                        </div>{" "}
                      </CardContent>{" "}
                    </Card>{" "}
                    <Card className="border-dashed">
                      {" "}
                      <CardHeader className="pb-3">
                        {" "}
                        <div className="flex items-center justify-between">
                          {" "}
                          <CardTitle className="text-base">Vulnerability Scanning</CardTitle>{" "}
                          <Badge className="bg-green-500/10 text-green-500 border-green-500/30">
                            Active
                          </Badge>{" "}
                        </div>{" "}
                      </CardHeader>{" "}
                      <CardContent>
                        {" "}
                        <p className="text-sm text-muted-foreground mb-3">
                          Continuous automated vulnerability detection active
                        </p>{" "}
                        <div className="text-xs text-muted-foreground space-y-1">
                          {" "}
                          <p>
                            <strong>Frequency:</strong> Continuous / Weekly reports
                          </p>{" "}
                          <p>
                            <strong>Coverage:</strong> CVSS-rated vulnerabilities
                          </p>{" "}
                          <p>
                            <strong>SLA:</strong> Critical: 24h, High: 7 days, Medium: 30 days
                          </p>{" "}
                        </div>{" "}
                      </CardContent>{" "}
                    </Card>{" "}
                    <Card className="border-dashed">
                      {" "}
                      <CardHeader className="pb-3">
                        {" "}
                        <div className="flex items-center justify-between">
                          {" "}
                          <CardTitle className="text-base">Security Questionnaires</CardTitle>{" "}
                          <Badge className="bg-green-500/10 text-green-500 border-green-500/30">
                            Complete
                          </Badge>{" "}
                        </div>{" "}
                      </CardHeader>{" "}
                      <CardContent>
                        {" "}
                        <p className="text-sm text-muted-foreground mb-3">
                          Standard security questionnaires completed
                        </p>{" "}
                        <div className="text-xs text-muted-foreground space-y-1">
                          {" "}
                          <p>
                            <strong>SIG Lite:</strong> Complete
                          </p>{" "}
                          <p>
                            <strong>VSA:</strong> Complete
                          </p>{" "}
                          <p>
                            <strong>Custom:</strong> Completed within 5 business days
                          </p>{" "}
                        </div>{" "}
                      </CardContent>{" "}
                    </Card>{" "}
                    <Card className="border-dashed">
                      {" "}
                      <CardHeader className="pb-3">
                        {" "}
                        <div className="flex items-center justify-between">
                          {" "}
                          <CardTitle className="text-base">CSA STAR Assessment</CardTitle>{" "}
                          <Badge className="bg-green-500/10 text-green-500 border-green-500/30">
                            Listed
                          </Badge>{" "}
                        </div>{" "}
                      </CardHeader>{" "}
                      <CardContent>
                        {" "}
                        <p className="text-sm text-muted-foreground mb-3">
                          Cloud Security Alliance STAR Level 1
                        </p>{" "}
                        <div className="text-xs text-muted-foreground space-y-1">
                          {" "}
                          <p>
                            <strong>Standard:</strong> CSA CCM v4
                          </p>{" "}
                          <p>
                            <strong>Publication:</strong> CSA STAR Registry
                          </p>{" "}
                          <p>
                            <strong>Renewal:</strong> Annual
                          </p>{" "}
                        </div>{" "}
                      </CardContent>{" "}
                    </Card>{" "}
                  </div>{" "}
                  <div className="bg-muted/50 rounded-lg p-4">
                    {" "}
                    <p className="text-sm text-muted-foreground">
                      {" "}
                      <strong>Request Documentation:</strong> Enterprise customers can request
                      penetration test executive summaries, vulnerability scan reports, and
                      completed security questionnaires by contacting
                      <a
                        href="mailto:support@halogate.io"
                        className="text-primary hover:underline ml-1"
                        data-testid="link-email-documentation"
                      >
                        support@halogate.io
                      </a>{" "}
                    </p>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </section>{" "}
            <section id="shared-responsibility">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Handshake className="h-5 w-5" /> 1. Shared Responsibility Model
                  </CardTitle>{" "}
                  <CardDescription>Understanding who is responsible for what</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-6">
                  {" "}
                  <div className="bg-muted/50 rounded-lg p-4 mb-4">
                    {" "}
                    <p className="text-sm text-muted-foreground">
                      Halogate operates on managed cloud infrastructure
                    </p>{" "}
                  </div>{" "}
                  <Table>
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead className="w-1/3">Security Domain</TableHead>{" "}
                        <TableHead className="w-1/3">Halogate Responsibility</TableHead>{" "}
                        <TableHead className="w-1/3">Provider Responsibility</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">Application Security</TableCell>{" "}
                        <TableCell className="text-sm">
                          {" "}
                          <Badge className="mb-1">Halogate Owns</Badge>{" "}
                          <p className="text-muted-foreground mt-1">
                            Code security, authentication, authorization, input validation,
                          </p>{" "}
                        </TableCell>{" "}
                        <TableCell className="text-sm text-muted-foreground">N/A</TableCell>{" "}
                      </TableRow>{" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">Data Encryption</TableCell>{" "}
                        <TableCell className="text-sm">
                          {" "}
                          <Badge className="mb-1">Halogate Owns</Badge>{" "}
                          <p className="text-muted-foreground mt-1">
                            Application-level encryption, key management
                          </p>{" "}
                        </TableCell>{" "}
                        <TableCell className="text-sm">
                          {" "}
                          <Badge variant="secondary" className="mb-1">
                            Provider Owns
                          </Badge>{" "}
                          <p className="text-muted-foreground mt-1">
                            Database encryption at rest, TLS termination
                          </p>{" "}
                        </TableCell>{" "}
                      </TableRow>{" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">Infrastructure Security</TableCell>{" "}
                        <TableCell className="text-sm text-muted-foreground">N/A</TableCell>{" "}
                        <TableCell className="text-sm">
                          {" "}
                          <Badge variant="secondary" className="mb-1">
                            Provider Owns
                          </Badge>{" "}
                          <p className="text-muted-foreground mt-1">
                            Physical security, network security, hypervisor, OS
                          </p>{" "}
                        </TableCell>{" "}
                      </TableRow>{" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">Availability</TableCell>{" "}
                        <TableCell className="text-sm">
                          {" "}
                          <Badge className="mb-1">Halogate Owns</Badge>{" "}
                          <p className="text-muted-foreground mt-1">
                            Application uptime, error handling, graceful degradation
                          </p>{" "}
                        </TableCell>{" "}
                        <TableCell className="text-sm">
                          {" "}
                          <Badge variant="secondary" className="mb-1">
                            Provider Owns
                          </Badge>{" "}
                          <p className="text-muted-foreground mt-1">
                            Platform uptime, infrastructure redundancy
                          </p>{" "}
                        </TableCell>{" "}
                      </TableRow>{" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">Backups</TableCell>{" "}
                        <TableCell className="text-sm">
                          {" "}
                          <Badge className="mb-1">Halogate Owns</Badge>{" "}
                          <p className="text-muted-foreground mt-1">
                            Backup verification, retention policies, recovery testing
                          </p>{" "}
                        </TableCell>{" "}
                        <TableCell className="text-sm">
                          {" "}
                          <Badge variant="secondary" className="mb-1">
                            Provider Owns
                          </Badge>{" "}
                          <p className="text-muted-foreground mt-1">
                            Automated database backups, point-in-time recovery
                          </p>{" "}
                        </TableCell>{" "}
                      </TableRow>{" "}
                    </TableBody>{" "}
                  </Table>{" "}
                  <Separator />{" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">Inherited Security Controls</h4>{" "}
                    <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 mb-4">
                      {" "}
                      <p className="text-sm text-muted-foreground">
                        {" "}
                        <strong className="text-green-600 dark:text-green-400">
                          Enterprise-Grade Infrastructure:
                        </strong>{" "}
                        Halogate inherits security controls from SOC 2 Type II and ISO 27001
                        certified infrastructure providers, covering physical security, network
                        security, and platform-level protections. This allows us to focus on
                        application-layer security while leveraging enterprise-grade infrastructure
                        from day one.
                      </p>{" "}
                    </div>{" "}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {" "}
                      <div className="border rounded-lg p-4 bg-background">
                        {" "}
                        <div className="flex items-center justify-between mb-2">
                          {" "}
                          <h5 className="font-medium text-sm">
                            Replit (Application Platform)
                          </h5>{" "}
                          <Badge className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30 text-xs">
                            SOC 2 Type II
                          </Badge>{" "}
                        </div>{" "}
                        <p className="text-xs text-muted-foreground mb-3">
                          Compute, deployment, runtime, and secrets management
                        </p>{" "}
                        <div className="space-y-1 text-xs text-muted-foreground mb-3">
                          {" "}
                          <p>SOC 2 Type II (Zero Exceptions)</p> <p>CSA STAR Level 1</p>{" "}
                          <p>GDPR, PCI, FedRAMP Compliant</p>{" "}
                          <p>Hosted on Google Cloud (ISO 27001)</p>{" "}
                        </div>{" "}
                        <a
                          href="https://replit.com/security"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                        >
                          {" "}
                          View Security Page <ExternalLink className="h-3 w-3" />{" "}
                        </a>{" "}
                      </div>{" "}
                      <div className="border rounded-lg p-4 bg-background">
                        {" "}
                        <div className="flex items-center justify-between mb-2">
                          {" "}
                          <h5 className="font-medium text-sm">Neon (Database)</h5>{" "}
                          <Badge className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30 text-xs">
                            SOC 2 Type II
                          </Badge>{" "}
                        </div>{" "}
                        <p className="text-xs text-muted-foreground mb-3">
                          PostgreSQL with encryption and automated backups
                        </p>{" "}
                        <div className="space-y-1 text-xs text-muted-foreground mb-3">
                          {" "}
                          <p>SOC 2 Type II Certified</p> <p>AES-256 Encryption at Rest</p>{" "}
                          <p>Point-in-Time Recovery</p> <p>Hosted on AWS (ISO 27001)</p>{" "}
                        </div>{" "}
                        <a
                          href="https://neon.tech/docs/security/security-overview"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                        >
                          {" "}
                          View Security Docs <ExternalLink className="h-3 w-3" />{" "}
                        </a>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </section>{" "}
            <section id="governance">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Shield className="h-5 w-5" /> 2. Governance and Compliance Framework
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-6">
                  {" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">2.1 Organizational Security Structure</h4>{" "}
                    <p className="text-sm text-muted-foreground mb-3">
                      Halogate is a sole proprietorship based in
                    </p>{" "}
                    <Table>
                      {" "}
                      <TableHeader>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableHead>Function</TableHead> <TableHead>Responsibility</TableHead>{" "}
                        </TableRow>{" "}
                      </TableHeader>{" "}
                      <TableBody>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Privacy Lead</TableCell>{" "}
                          <TableCell>
                            Privacy compliance oversight, DSAR handling, regulatory liaison
                          </TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Security Lead</TableCell>{" "}
                          <TableCell>
                            Security program management, risk assessment, incident response
                          </TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Engineering Lead</TableCell>{" "}
                          <TableCell>
                            Secure development practices, code review, vulnerability management
                          </TableCell>{" "}
                        </TableRow>{" "}
                      </TableBody>{" "}
                    </Table>{" "}
                  </div>{" "}
                  <Separator />{" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">2.2 Framework Alignment</h4>{" "}
                    <p className="text-sm text-muted-foreground mb-4">
                      {" "}
                      Our security program combines <strong>inherited controls</strong> from
                      certified infrastructure providers with
                      <strong> application-layer controls</strong> we implement directly. We are
                      pursuing our own certifications on the roadmap above.
                    </p>{" "}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {" "}
                      <div className="space-y-2">
                        {" "}
                        <h5 className="text-sm font-medium">Security Standards</h5>{" "}
                        <ul className="text-sm text-muted-foreground space-y-1">
                          {" "}
                          <li>
                            SOC 2 Type II{" "}
                            <Badge className="ml-1 text-xs bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30">
                              Inherited
                            </Badge>
                          </li>{" "}
                          <li>
                            ISO 27001{" "}
                            <Badge className="ml-1 text-xs bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30">
                              Inherited (GCP)
                            </Badge>
                          </li>{" "}
                          <li>
                            SOC 2 (Halogate){" "}
                            <Badge variant="outline" className="ml-1 text-xs">
                              Q3 2027
                            </Badge>
                          </li>{" "}
                          <li>NIST CSF / CIS Controls v8</li>{" "}
                        </ul>{" "}
                      </div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <h5 className="text-sm font-medium">Privacy Regulations</h5>{" "}
                        <ul className="text-sm text-muted-foreground space-y-1">
                          {" "}
                          <li>GDPR</li> <li>CCPA/CPRA</li> <li>LGPD</li> <li>PIPEDA</li>{" "}
                        </ul>{" "}
                      </div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <h5 className="text-sm font-medium">Industry-Specific</h5>{" "}
                        <ul className="text-sm text-muted-foreground space-y-1">
                          {" "}
                          <li>MiCA</li> <li>DORA</li> <li>VASP Requirements</li>{" "}
                          <li>FATF Travel Rule</li>{" "}
                        </ul>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </section>{" "}
            <section id="data-protection">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Lock className="h-5 w-5" /> 3. Data Protection and Privacy
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-6">
                  {" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">3.1 Data Classification</h4>{" "}
                    <Table>
                      {" "}
                      <TableHeader>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableHead>Classification</TableHead> <TableHead>Description</TableHead>{" "}
                          <TableHead>Controls</TableHead>{" "}
                        </TableRow>{" "}
                      </TableHeader>{" "}
                      <TableBody>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableCell>
                            <Badge variant="outline">Public</Badge>
                          </TableCell>{" "}
                          <TableCell>Marketing content, documentation</TableCell>{" "}
                          <TableCell>Standard access</TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell>
                            <Badge variant="secondary">Internal</Badge>
                          </TableCell>{" "}
                          <TableCell>Process documentation, metrics</TableCell>{" "}
                          <TableCell>Employee access only</TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell>
                            <Badge>Confidential</Badge>
                          </TableCell>{" "}
                          <TableCell>Customer configurations, compliance data</TableCell>{" "}
                          <TableCell>Role-based access</TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell>
                            <Badge variant="destructive">Restricted</Badge>
                          </TableCell>{" "}
                          <TableCell>Encryption keys, credentials, PII</TableCell>{" "}
                          <TableCell>Strict need-to-know</TableCell>{" "}
                        </TableRow>{" "}
                      </TableBody>{" "}
                    </Table>{" "}
                  </div>{" "}
                  <Separator />{" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">3.2 Data Subject Rights</h4>{" "}
                    <p className="text-sm text-muted-foreground mb-3">
                      We support the following rights:
                    </p>{" "}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {" "}
                      {[
                        "Access",
                        "Rectification",
                        "Erasure",
                        "Portability",
                        "Restriction",
                        "Objection",
                        "Withdrawal",
                        "Complaint",
                      ].map((right) => (
                        <Badge key={right} variant="outline" className="justify-center">
                          {right}
                        </Badge>
                      ))}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </section>{" "}
            <section id="technical">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Server className="h-5 w-5" /> 4. Technical Security Controls
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-6">
                  {" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">4.1 Encryption</h4>{" "}
                    <Table>
                      {" "}
                      <TableHeader>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableHead>Data State</TableHead> <TableHead>Standard</TableHead>{" "}
                          <TableHead>Implementation</TableHead>{" "}
                        </TableRow>{" "}
                      </TableHeader>{" "}
                      <TableBody>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableCell>In Transit</TableCell> <TableCell>TLS</TableCell>{" "}
                          <TableCell>HTTPS enforced by hosting platform</TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell>At Rest</TableCell> <TableCell>AES-256</TableCell>{" "}
                          <TableCell>Database encryption (Neon PostgreSQL)</TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell>Keys</TableCell> <TableCell>AWS KMS</TableCell>{" "}
                          <TableCell>Used for cryptographic erasure feature</TableCell>{" "}
                        </TableRow>{" "}
                      </TableBody>{" "}
                    </Table>{" "}
                    <p className="text-xs text-muted-foreground mt-2">
                      Infrastructure encryption is provided by our
                    </p>{" "}
                  </div>{" "}
                  <Separator />{" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">4.2 Application Security</h4>{" "}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {" "}
                      {[
                        "Input Validation",
                        "Output Encoding",
                        "Session Management",
                        "Rate Limiting",
                        "CSRF Protection",
                        "Content Security Policy",
                      ].map((control) => (
                        <Badge key={control} variant="secondary" className="justify-center text-xs">
                          {control}
                        </Badge>
                      ))}
                    </div>{" "}
                  </div>{" "}
                  <Separator />{" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">4.3 Application Security Testing</h4>{" "}
                    <p className="text-sm text-muted-foreground mb-4">
                      As a cloud-hosted application, our security
                    </p>{" "}
                    <Table>
                      {" "}
                      <TableHeader>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableHead>Testing Type</TableHead> <TableHead>Scope</TableHead>{" "}
                          <TableHead>Frequency</TableHead>{" "}
                        </TableRow>{" "}
                      </TableHeader>{" "}
                      <TableBody>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Code Review</TableCell>{" "}
                          <TableCell>All application code changes</TableCell>{" "}
                          <TableCell>Every deployment</TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Dependency Scanning</TableCell>{" "}
                          <TableCell>Third-party libraries and packages</TableCell>{" "}
                          <TableCell>Continuous</TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Static Analysis</TableCell>{" "}
                          <TableCell>Application source code</TableCell>{" "}
                          <TableCell>Every deployment</TableCell>{" "}
                        </TableRow>{" "}
                      </TableBody>{" "}
                    </Table>{" "}
                    <div className="bg-muted/50 rounded-lg p-4 mt-4">
                      {" "}
                      <p className="text-sm text-muted-foreground">
                        {" "}
                        <strong>Infrastructure Security Testing:</strong> Our infrastructure
                        providers (Replit, Neon) maintain their own SOC 2 Type II certified security
                        testing programs. We inherit these controls for infrastructure-layer
                        protection. Halogate's independent penetration test (planned Q2 2027) will
                        focus on application-layer security where we have direct ownership.
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <Separator />{" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">4.4 Multi-Tenant Architecture</h4>{" "}
                    <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 mb-4">
                      {" "}
                      <div className="flex items-start gap-3">
                        {" "}
                        <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />{" "}
                        <div>
                          {" "}
                          <p className="text-sm font-medium text-green-600 dark:text-green-400 mb-1">
                            Zero-Tolerance PII Leakage Policy
                          </p>{" "}
                          <p className="text-sm text-muted-foreground">
                            Mandatory multi-tenant isolation is enforced at
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                    <Table>
                      {" "}
                      <TableHeader>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableHead>Control</TableHead> <TableHead>Implementation</TableHead>{" "}
                        </TableRow>{" "}
                      </TableHeader>{" "}
                      <TableBody>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Request Isolation</TableCell>{" "}
                          <TableCell>
                            AsyncLocalStorage-based tenant context with automatic lifecycle
                            management
                          </TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Context Lifecycle</TableCell>{" "}
                          <TableCell>
                            Tenant context set on request start, cleared on response
                            finish/close/error
                          </TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">
                            Cross-Tenant Prevention
                          </TableCell>{" "}
                          <TableCell>
                            All database queries automatically scoped to tenant context
                          </TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Audit Logging</TableCell>{" "}
                          <TableCell>
                            Cross-tenant access attempts logged and blocked with security alerts
                          </TableCell>{" "}
                        </TableRow>{" "}
                      </TableBody>{" "}
                    </Table>{" "}
                  </div>{" "}
                  <Separator />{" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">4.5 PII Protection System</h4>{" "}
                    <p className="text-sm text-muted-foreground mb-4">
                      Centralized PII protection service with 28
                    </p>{" "}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
                      {" "}
                      {[
                        "Email Addresses",
                        "Phone Numbers",
                        "SSN/TIN",
                        "Credit Cards",
                        "API Keys",
                        "JWT Tokens",
                        "Blockchain Addresses",
                        "IP Addresses",
                      ].map((pattern) => (
                        <Badge key={pattern} variant="secondary" className="justify-center text-xs">
                          {pattern}
                        </Badge>
                      ))}
                    </div>{" "}
                    <Table>
                      {" "}
                      <TableHeader>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableHead>Feature</TableHead> <TableHead>Description</TableHead>{" "}
                        </TableRow>{" "}
                      </TableHeader>{" "}
                      <TableBody>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Pattern Coverage</TableCell>{" "}
                          <TableCell>
                            28 sensitive data patterns including blockchain-specific identifiers
                          </TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">AWS Macie Integration</TableCell>{" "}
                          <TableCell>
                            Automated PII discovery with 9 dedicated API endpoints for data
                            classification
                          </TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Log Sanitization</TableCell>{" "}
                          <TableCell>
                            All production logs routed through PII-masking logger
                          </TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Real-time Detection</TableCell>{" "}
                          <TableCell>
                            PII detected and masked before any external system exposure
                          </TableCell>{" "}
                        </TableRow>{" "}
                      </TableBody>{" "}
                    </Table>{" "}
                  </div>{" "}
                  <Separator />{" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">4.6 Automation & Job Scheduling</h4>{" "}
                    <p className="text-sm text-muted-foreground mb-4">
                      Unified job scheduler with AWS EventBridge
                    </p>{" "}
                    <Table>
                      {" "}
                      <TableHeader>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableHead>Capability</TableHead>{" "}
                          <TableHead>Implementation</TableHead>{" "}
                        </TableRow>{" "}
                      </TableHeader>{" "}
                      <TableBody>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Registered Jobs</TableCell>{" "}
                          <TableCell>17 automated compliance jobs</TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Production Scheduler</TableCell>{" "}
                          <TableCell>
                            AWS EventBridge with guaranteed delivery and retry logic
                          </TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Development Mode</TableCell>{" "}
                          <TableCell>
                            Local cron fallback for development and testing
                          </TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Job Categories</TableCell>{" "}
                          <TableCell>
                            Compliance monitoring, DSAR processing, regulatory intelligence,
                            evidence collection
                          </TableCell>{" "}
                        </TableRow>{" "}
                      </TableBody>{" "}
                    </Table>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </section>
            <section id="blockchain-infrastructure">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Network className="h-5 w-5" /> Blockchain Infrastructure
                  </CardTitle>
                  <CardDescription>
                    Enterprise-grade blockchain connectivity with resilience patterns for continuous
                    compliance evidence collection
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {chainEvidenceFeatures.map((feature, index) => (
                      <Card key={index} className="border-dashed">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <div className="p-2 rounded-lg bg-primary/10">
                              <feature.icon className="h-5 w-5 text-primary" />
                            </div>
                            <Badge variant="outline" className="text-xs font-mono">
                              {feature.metric}
                            </Badge>
                          </div>
                          <CardTitle className="text-base mt-3">{feature.title}</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground">{feature.description}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </section>
            <section id="encryption-architecture">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Key className="h-5 w-5" /> BYOK Encryption Architecture
                  </CardTitle>
                  <CardDescription>
                    Bring Your Own Key architecture gives customers complete control over encryption
                    keys with enterprise HSM backing
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {byokFeatures.map((feature, index) => (
                      <Card key={index} className="border-dashed">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <div className="p-2 rounded-lg bg-primary/10">
                              <feature.icon className="h-5 w-5 text-primary" />
                            </div>
                            <Badge variant="outline" className="text-xs font-mono">
                              {feature.metric}
                            </Badge>
                          </div>
                          <CardTitle className="text-base mt-3">{feature.title}</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground">{feature.description}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </section>
            <section id="access">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Users className="h-5 w-5" /> 5. Access Management
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-6">
                  {" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">5.1 Authentication</h4>{" "}
                    <Table>
                      {" "}
                      <TableHeader>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableHead>Control</TableHead> <TableHead>Implementation</TableHead>{" "}
                        </TableRow>{" "}
                      </TableHeader>{" "}
                      <TableBody>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Single Sign-On</TableCell>{" "}
                          <TableCell>
                            Replit Auth (OpenID Connect) - no password management required
                          </TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Session Management</TableCell>{" "}
                          <TableCell>
                            Secure session tokens with configurable timeout
                          </TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">MFA</TableCell>{" "}
                          <TableCell>
                            Inherited from identity provider (Replit accounts)
                          </TableCell>{" "}
                        </TableRow>{" "}
                      </TableBody>{" "}
                    </Table>{" "}
                  </div>{" "}
                  <Separator />{" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">5.2 Authorization</h4>{" "}
                    <p className="text-sm text-muted-foreground mb-3">
                      Role-based access control (RBAC) with principle of
                    </p>{" "}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {" "}
                      {["Owner", "Admin", "Privacy Officer", "Compliance Manager", "Viewer"].map(
                        (role) => (
                          <Badge key={role} variant="outline" className="justify-center text-xs">
                            {role}
                          </Badge>
                        ),
                      )}
                    </div>{" "}
                  </div>{" "}
                  <Separator />{" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">5.3 Audit Logging</h4>{" "}
                    <p className="text-sm text-muted-foreground">
                      All user actions are logged with timestamp,
                    </p>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </section>{" "}
            <section id="infrastructure">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Database className="h-5 w-5" /> 6. Infrastructure & Inherited Controls
                  </CardTitle>{" "}
                  <CardDescription>
                    Enterprise-grade security through SOC 2 Type
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-6">
                  {" "}
                  <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                    {" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />{" "}
                      <div>
                        {" "}
                        <p className="text-sm font-medium text-green-600 dark:text-green-400 mb-1">
                          Inherited Enterprise Security
                        </p>{" "}
                        <p className="text-sm text-muted-foreground">
                          {" "}
                          Halogate is hosted on{" "}
                          <strong>SOC 2 Type II certified infrastructure</strong> (Replit + Neon),
                          backed by
                          <strong> Google Cloud Platform and AWS</strong> (ISO 27001, SOC 2,
                          FedRAMP). This means we inherit enterprise-grade physical security,
                          network security, and platform-level protections from day one.
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">6.1 Inherited Controls Summary</h4>{" "}
                    <Table>
                      {" "}
                      <TableHeader>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableHead>Security Domain</TableHead> <TableHead>Provider</TableHead>{" "}
                          <TableHead>Certification</TableHead>{" "}
                          <TableHead>Controls Inherited</TableHead>{" "}
                        </TableRow>{" "}
                      </TableHeader>{" "}
                      <TableBody>
                        {" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Physical Security</TableCell>{" "}
                          <TableCell>Google Cloud / AWS</TableCell>{" "}
                          <TableCell>
                            <Badge className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30 text-xs">
                              ISO 27001 / SOC 2
                            </Badge>
                          </TableCell>{" "}
                          <TableCell className="text-sm">
                            Data center access controls, surveillance, environmental controls
                          </TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Network Security</TableCell>{" "}
                          <TableCell>Replit / Neon</TableCell>{" "}
                          <TableCell>
                            <Badge className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30 text-xs">
                              SOC 2 Type II
                            </Badge>
                          </TableCell>{" "}
                          <TableCell className="text-sm">
                            DDoS protection, firewall, network isolation, TLS 1.2+
                          </TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Platform Security</TableCell>{" "}
                          <TableCell>Replit</TableCell>{" "}
                          <TableCell>
                            <Badge className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30 text-xs">
                              SOC 2 Type II (Zero Exceptions)
                            </Badge>
                          </TableCell>{" "}
                          <TableCell className="text-sm">
                            Container isolation, secrets management (AES-256), vulnerability
                            scanning
                          </TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Database Security</TableCell>{" "}
                          <TableCell>Neon</TableCell>{" "}
                          <TableCell>
                            <Badge className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30 text-xs">
                              SOC 2 Type II
                            </Badge>
                          </TableCell>{" "}
                          <TableCell className="text-sm">
                            AES-256 encryption at rest, automated backups, point-in-time recovery
                          </TableCell>{" "}
                        </TableRow>{" "}
                        <TableRow>
                          {" "}
                          <TableCell className="font-medium">Key Management</TableCell>{" "}
                          <TableCell>AWS KMS</TableCell>{" "}
                          <TableCell>
                            <Badge className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30 text-xs">
                              SOC 2 / ISO 27001
                            </Badge>
                          </TableCell>{" "}
                          <TableCell className="text-sm">
                            HSM-backed keys, automatic rotation, audit logging
                          </TableCell>{" "}
                        </TableRow>{" "}
                      </TableBody>{" "}
                    </Table>{" "}
                  </div>{" "}
                  <Separator />{" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">6.2 Additional Inherited Protections</h4>{" "}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {" "}
                      <div className="border rounded-lg p-4">
                        {" "}
                        <h5 className="font-medium text-sm mb-2">Replit Platform</h5>{" "}
                        <ul className="text-xs text-muted-foreground space-y-1">
                          {" "}
                          <li>Bitsight "Advanced" Rating (780)</li> <li>CSA STAR Level 1</li>{" "}
                          <li>GDPR, PCI, FedRAMP Compliant</li>{" "}
                          <li>Pre-deployment security scanning</li>{" "}
                          <li>Secret scanner (blocks exposed keys)</li>{" "}
                        </ul>{" "}
                      </div>{" "}
                      <div className="border rounded-lg p-4">
                        {" "}
                        <h5 className="font-medium text-sm mb-2">
                          Google Cloud (Replit's Host)
                        </h5>{" "}
                        <ul className="text-xs text-muted-foreground space-y-1">
                          {" "}
                          <li>ISO 27001, 27017, 27018</li> <li>SOC 1, 2, 3</li>{" "}
                          <li>PCI DSS Level 1</li> <li>FedRAMP High</li>{" "}
                          <li>HIPAA / HITRUST</li>{" "}
                        </ul>{" "}
                      </div>{" "}
                      <div className="border rounded-lg p-4">
                        {" "}
                        <h5 className="font-medium text-sm mb-2">AWS (Neon's Host / KMS)</h5>{" "}
                        <ul className="text-xs text-muted-foreground space-y-1">
                          {" "}
                          <li>ISO 27001, 27017, 27018</li> <li>SOC 1, 2, 3</li>{" "}
                          <li>PCI DSS Level 1</li> <li>FedRAMP High</li>{" "}
                          <li>FIPS 140-2 Level 3 (KMS)</li>{" "}
                        </ul>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  <Separator />{" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">6.3 Data Location</h4>{" "}
                    <p className="text-sm text-muted-foreground">
                      {" "}
                      All data is currently hosted in United States data centers. For customers
                      requiring specific data residency, please contact{" "}
                      <a
                        href="mailto:compliance@halogate.io"
                        className="text-primary hover:underline"
                        data-testid="link-email-data-residency"
                      >
                        compliance@halogate.io
                      </a>{" "}
                      to discuss options.
                    </p>{" "}
                  </div>{" "}
                  <Separator />{" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">6.4 AWS Integrated Services</h4>{" "}
                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mb-6">
                      {" "}
                      <div className="flex items-start gap-3">
                        {" "}
                        <Cloud className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />{" "}
                        <div>
                          {" "}
                          <p className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-1">
                            AWS Startups Program
                          </p>{" "}
                          <p className="text-sm text-muted-foreground">
                            Halogate integrates 21 AWS services to provide
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {" "}
                      {/* Security */}
                      <div className="border rounded-lg p-4 bg-background hover-elevate">
                        {" "}
                        <div className="flex items-center gap-2 mb-3">
                          {" "}
                          <Shield className="h-4 w-4 text-primary" />{" "}
                          <h5 className="font-medium text-sm">Security (8)</h5>{" "}
                        </div>{" "}
                        <ul className="text-xs text-muted-foreground space-y-2">
                          {" "}
                          <li>
                            <strong>Macie</strong> - PII Discovery
                          </li>{" "}
                          <li>
                            <strong>GuardDuty</strong> - Threat Detection
                          </li>{" "}
                          <li>
                            <strong>Security Hub</strong> - Compliance Dashboard
                          </li>{" "}
                          <li>
                            <strong>Config</strong> - Resource Tracking
                          </li>{" "}
                          <li>
                            <strong>Inspector</strong> - Vulnerability Scanning
                          </li>{" "}
                          <li>
                            <strong>WAF</strong> - Web Application Firewall
                          </li>{" "}
                          <li>
                            <strong>KMS</strong> - Encryption Keys
                          </li>{" "}
                          <li>
                            <strong>Secrets Manager</strong> - Secrets
                          </li>{" "}
                        </ul>{" "}
                      </div>{" "}
                      {/* Compliance & Audit */}
                      <div className="border rounded-lg p-4 bg-background hover-elevate">
                        {" "}
                        <div className="flex items-center gap-2 mb-3">
                          {" "}
                          <BarChart3 className="h-4 w-4 text-primary" />{" "}
                          <h5 className="font-medium text-sm">Compliance & Audit (3)</h5>{" "}
                        </div>{" "}
                        <ul className="text-xs text-muted-foreground space-y-2">
                          {" "}
                          <li>
                            <strong>CloudTrail</strong> - API Audit Trails
                          </li>{" "}
                          <li>
                            <strong>Audit Manager</strong> - Audit Automation
                          </li>{" "}
                          <li>
                            <strong>Artifact</strong> - Compliance Reports
                          </li>{" "}
                        </ul>{" "}
                      </div>{" "}
                      {/* AI/ML */}
                      <div className="border rounded-lg p-4 bg-background hover-elevate">
                        {" "}
                        <div className="flex items-center gap-2 mb-3">
                          {" "}
                          <Brain className="h-4 w-4 text-primary" />{" "}
                          <h5 className="font-medium text-sm">AI/ML (1)</h5>{" "}
                        </div>{" "}
                        <ul className="text-xs text-muted-foreground space-y-2">
                          {" "}
                          <li>
                            <strong>Bedrock</strong> - Foundation Models
                          </li>{" "}
                        </ul>{" "}
                      </div>{" "}
                      {/* Infrastructure */}
                      <div className="border rounded-lg p-4 bg-background hover-elevate">
                        {" "}
                        <div className="flex items-center gap-2 mb-3">
                          {" "}
                          <Server className="h-4 w-4 text-primary" />{" "}
                          <h5 className="font-medium text-sm">Infrastructure (4)</h5>{" "}
                        </div>{" "}
                        <ul className="text-xs text-muted-foreground space-y-2">
                          {" "}
                          <li>
                            <strong>S3</strong> - Object Storage
                          </li>{" "}
                          <li>
                            <strong>SES</strong> - Email Delivery
                          </li>{" "}
                          <li>
                            <strong>EventBridge</strong> - Event Triggers
                          </li>{" "}
                          <li>
                            <strong>Cognito</strong> - Identity Management
                          </li>{" "}
                        </ul>{" "}
                      </div>{" "}
                      {/* Networking */}
                      <div className="border rounded-lg p-4 bg-background hover-elevate">
                        {" "}
                        <div className="flex items-center gap-2 mb-3">
                          {" "}
                          <Cloud className="h-4 w-4 text-primary" />{" "}
                          <h5 className="font-medium text-sm">Networking & CDN (1)</h5>{" "}
                        </div>{" "}
                        <ul className="text-xs text-muted-foreground space-y-2">
                          {" "}
                          <li>
                            <strong>CloudFront</strong> - Content Delivery
                          </li>{" "}
                        </ul>{" "}
                      </div>{" "}
                      {/* Governance */}
                      <div className="border rounded-lg p-4 bg-background hover-elevate">
                        {" "}
                        <div className="flex items-center gap-2 mb-3">
                          {" "}
                          <Layers className="h-4 w-4 text-primary" />{" "}
                          <h5 className="font-medium text-sm">Governance (4)</h5>{" "}
                        </div>{" "}
                        <ul className="text-xs text-muted-foreground space-y-2">
                          {" "}
                          <li>
                            <strong>Organizations</strong> - Multi-Account
                          </li>{" "}
                          <li>
                            <strong>Control Tower</strong> - Account Guardrails
                          </li>{" "}
                          <li>
                            <strong>IAM Identity Center</strong> - SSO
                          </li>{" "}
                          <li>
                            <strong>Nitro Enclaves</strong> - Confidential Compute
                          </li>{" "}
                        </ul>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="mt-4 bg-muted/50 rounded-lg p-4">
                      {" "}
                      <p className="text-xs text-muted-foreground text-center">
                        {" "}
                        <strong>AWS Startups Program:</strong> Halogate is part of the AWS Startups
                        Program, receiving credits and technical support for building on AWS
                        services. This allows us to offer enterprise-grade infrastructure at
                        competitive pricing.
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="bg-muted/50 rounded-lg p-4">
                    {" "}
                    <p className="text-sm text-muted-foreground">
                      {" "}
                      <strong>Our Path Forward:</strong> While we inherit robust infrastructure
                      security from certified providers, we are pursuing our own SOC 2 Type I audit
                      (Q3 2026), SOC 2 Type II (Q1 2027), and ISO 27001 Stage 1 audit (Q4 2026) to
                      provide customers with direct attestation of our application-layer security
                      controls.
                    </p>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </section>{" "}
            <section id="subprocessors">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Handshake className="h-5 w-5" /> 7. Subprocessors
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <Table>
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead>Subprocessor</TableHead> <TableHead>Purpose</TableHead>{" "}
                        <TableHead>Location</TableHead> <TableHead>Data Processed</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">Replit, Inc.</TableCell>{" "}
                        <TableCell>Application hosting</TableCell>{" "}
                        <TableCell>United States</TableCell>{" "}
                        <TableCell>Application data, session data</TableCell>{" "}
                      </TableRow>{" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">Neon, Inc.</TableCell>{" "}
                        <TableCell>Database hosting</TableCell> <TableCell>United States</TableCell>{" "}
                        <TableCell>Customer data, compliance records</TableCell>{" "}
                      </TableRow>{" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">Amazon Web Services</TableCell>{" "}
                        <TableCell>Key management (KMS)</TableCell>{" "}
                        <TableCell>United States</TableCell>{" "}
                        <TableCell>Encryption key references only</TableCell>{" "}
                      </TableRow>{" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">OpenAI</TableCell>{" "}
                        <TableCell>AI document generation</TableCell>{" "}
                        <TableCell>United States</TableCell>{" "}
                        <TableCell>Template prompts (no customer PII)</TableCell>{" "}
                      </TableRow>{" "}
                    </TableBody>{" "}
                  </Table>{" "}
                  <p className="text-xs text-muted-foreground mt-3">
                    30 days advance notice for subprocessor changes
                  </p>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </section>{" "}
            <section id="incident">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <AlertTriangle className="h-5 w-5" /> 8. Incident Response
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-6">
                  {" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">8.1 Response Process</h4>{" "}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      {" "}
                      {[
                        {
                          step: "1",
                          title: "Detection",
                          desc: "Automated monitoring and user reports",
                        },
                        {
                          step: "2",
                          title: "Triage",
                          desc: "Severity assessment and team notification",
                        },
                        {
                          step: "3",
                          title: "Containment",
                          desc: "Isolate affected systems if needed",
                        },
                        { step: "4", title: "Resolution", desc: "Fix, verify, and document" },
                      ].map((item) => (
                        <div key={item.step} className="border rounded-lg p-3 text-center">
                          {" "}
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                            {" "}
                            <span className="text-sm font-bold text-primary">{item.step}</span>{" "}
                          </div>{" "}
                          <h5 className="font-medium text-sm">{item.title}</h5>{" "}
                          <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>{" "}
                        </div>
                      ))}
                    </div>{" "}
                  </div>{" "}
                  <Separator />{" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">8.2 Customer Notification</h4>{" "}
                    <p className="text-sm text-muted-foreground mb-3">
                      In the event of a security incident
                    </p>{" "}
                    <ul className="text-sm text-muted-foreground space-y-2">
                      {" "}
                      <li className="flex items-start gap-2">
                        {" "}
                        <Badge variant="outline" className="mt-0.5 text-xs">
                          Within 72 hours
                        </Badge>{" "}
                        <span>
                          Initial notification to affected customers with known facts
                        </span>{" "}
                      </li>{" "}
                      <li className="flex items-start gap-2">
                        {" "}
                        <Badge variant="outline" className="mt-0.5 text-xs">
                          Ongoing
                        </Badge>{" "}
                        <span>Updates as investigation progresses</span>{" "}
                      </li>{" "}
                      <li className="flex items-start gap-2">
                        {" "}
                        <Badge variant="outline" className="mt-0.5 text-xs">
                          Post-incident
                        </Badge>{" "}
                        <span>Root cause analysis and remediation summary</span>{" "}
                      </li>{" "}
                    </ul>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">8.3 Report a Security Issue</h4>{" "}
                    <p className="text-sm text-muted-foreground">
                      {" "}
                      To report a security vulnerability or incident, contact{" "}
                      <a
                        href="mailto:security@halogate.io"
                        className="text-primary hover:underline"
                        data-testid="link-email-security-report"
                      >
                        security@halogate.io
                      </a>
                      . We take all reports seriously and will respond promptly.
                    </p>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </section>{" "}
            <section id="continuity">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <RefreshCw className="h-5 w-5" /> 9. Business Continuity
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-6">
                  {" "}
                  <div className="bg-muted/50 rounded-lg p-4">
                    {" "}
                    <h4 className="font-medium mb-2">Automation-First Architecture</h4>{" "}
                    <p className="text-sm text-muted-foreground">
                      Halogate is operate with minimal manual
                    </p>{" "}
                  </div>{" "}
                  <Table>
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead>Concern</TableHead> <TableHead>How We Address It</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">Platform Availability</TableCell>{" "}
                        <TableCell className="text-sm">
                          {" "}
                          Hosted on Replit's managed infrastructure with their uptime commitments.
                          Infrastructure incidents are handled by provider's 24/7 operations team.
                        </TableCell>{" "}
                      </TableRow>{" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">Database Durability</TableCell>{" "}
                        <TableCell className="text-sm">
                          {" "}
                          Neon PostgreSQL provides automatic backups with point-in-time recovery.
                          Data is replicated for durability.
                        </TableCell>{" "}
                      </TableRow>{" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">Key Person Risk</TableCell>{" "}
                        <TableCell className="text-sm">
                          {" "}
                          Platform automation means the system continues operating without daily
                          engineering intervention. Documented runbooks cover operational
                          procedures.
                        </TableCell>{" "}
                      </TableRow>{" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">Code Continuity</TableCell>{" "}
                        <TableCell className="text-sm">
                          {" "}
                          Continuous deployment with version control. Code is not locked to
                          individual developers.
                        </TableCell>{" "}
                      </TableRow>{" "}
                    </TableBody>{" "}
                  </Table>{" "}
                  <div>
                    {" "}
                    <h4 className="font-medium mb-3">9.1 Recovery Objectives</h4>{" "}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {" "}
                      <div className="border rounded-lg p-4">
                        {" "}
                        <h5 className="font-medium text-sm mb-1">
                          Recovery Time Objective (RTO)
                        </h5>{" "}
                        <p className="text-2xl font-bold text-primary">4 hours</p>{" "}
                        <p className="text-xs text-muted-foreground mt-1">
                          Target time to restore service after
                        </p>{" "}
                      </div>{" "}
                      <div className="border rounded-lg p-4">
                        {" "}
                        <h5 className="font-medium text-sm mb-1">
                          Recovery Point Objective (RPO)
                        </h5>{" "}
                        <p className="text-2xl font-bold text-primary">1 hour</p>{" "}
                        <p className="text-xs text-muted-foreground mt-1">
                          Maximum acceptable data loss window
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <p className="text-xs text-muted-foreground mt-3">
                      These are target objectives based on our
                    </p>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </section>{" "}
            <section id="employee">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <UserCheck className="h-5 w-5" /> 10. Employee Security
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <p className="text-sm text-muted-foreground">
                    As a small team, we maintain high
                  </p>{" "}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {" "}
                    {[
                      "Security awareness",
                      "Secure device policies",
                      "Access reviews",
                      "Confidentiality agreements",
                      "Principle of least privilege",
                      "Offboarding procedures",
                    ].map((item) => (
                      <Badge key={item} variant="secondary" className="justify-center text-xs">
                        {item}
                      </Badge>
                    ))}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </section>{" "}
            <section id="customer">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <FileText className="h-5 w-5" /> 11. Customer Responsibilities
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <p className="text-sm text-muted-foreground">
                    Security is a shared responsibility
                  </p>{" "}
                  <ul className="text-sm text-muted-foreground space-y-2">
                    {" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <Badge variant="outline" className="mt-0.5 shrink-0">
                        Account Security
                      </Badge>{" "}
                      <span>Protecting account credentials and MFA on identity provider</span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <Badge variant="outline" className="mt-0.5 shrink-0">
                        Access Management
                      </Badge>{" "}
                      <span>Managing user roles and permissions within your organization</span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <Badge variant="outline" className="mt-0.5 shrink-0">
                        Data Accuracy
                      </Badge>{" "}
                      <span>
                        Ensuring data entered into the platform is accurate and appropriate
                      </span>{" "}
                    </li>{" "}
                    <li className="flex items-start gap-2">
                      {" "}
                      <Badge variant="outline" className="mt-0.5 shrink-0">
                        Compliance Decisions
                      </Badge>{" "}
                      <span>
                        Making final compliance decisions based on platform recommendations
                      </span>{" "}
                    </li>{" "}
                  </ul>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </section>{" "}
            <section id="compliance">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Award className="h-5 w-5" /> 12. Compliance & Certification Status
                  </CardTitle>{" "}
                  <CardDescription>
                    Current status of Halogate's own compliance
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-6">
                  {" "}
                  <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 mb-4">
                    {" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />{" "}
                      <div>
                        {" "}
                        <p className="text-sm font-medium text-amber-600 dark:text-amber-400 mb-1">
                          Honest Disclosure
                        </p>{" "}
                        <p className="text-sm text-muted-foreground">Halogate is a startup</p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  <h4 className="font-semibold text-sm">Halogate's Own Compliance Status</h4>{" "}
                  <Table>
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead>Framework</TableHead> <TableHead>Status</TableHead>{" "}
                        <TableHead>Target Date</TableHead> <TableHead>Notes</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">SOC 2 Type I</TableCell>{" "}
                        <TableCell>
                          <Badge variant="outline">Architected</Badge>
                        </TableCell>{" "}
                        <TableCell className="text-sm text-muted-foreground">Q3 2026</TableCell>{" "}
                        <TableCell className="text-sm">
                          Controls designed; audit engagement planned
                        </TableCell>{" "}
                      </TableRow>{" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">SOC 2 Type II</TableCell>{" "}
                        <TableCell>
                          <Badge variant="outline">Planned</Badge>
                        </TableCell>{" "}
                        <TableCell className="text-sm text-muted-foreground">Q1 2027</TableCell>{" "}
                        <TableCell className="text-sm">
                          Following successful Type I completion
                        </TableCell>{" "}
                      </TableRow>{" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">ISO 27001</TableCell>{" "}
                        <TableCell>
                          <Badge className="bg-green-500/10 text-green-500 border-green-500/30">
                            Self-Assessment Complete
                          </Badge>
                        </TableCell>{" "}
                        <TableCell className="text-sm text-muted-foreground">Q4 2026</TableCell>{" "}
                        <TableCell className="text-sm">
                          133/133 controls assessed; Stage 1 audit targeted Q4 2026
                        </TableCell>{" "}
                      </TableRow>{" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">CSA STAR Level 1</TableCell>{" "}
                        <TableCell>
                          <Badge className="bg-green-500/10 text-green-500 border-green-500/30">
                            Listed
                          </Badge>
                        </TableCell>{" "}
                        <TableCell className="text-sm text-muted-foreground">Feb 2026</TableCell>{" "}
                        <TableCell className="text-sm">
                          CAIQ self-assessment complete — listed on CSA STAR Registry
                        </TableCell>{" "}
                      </TableRow>{" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">Penetration Test</TableCell>{" "}
                        <TableCell>
                          <Badge variant="outline">Planned</Badge>
                        </TableCell>{" "}
                        <TableCell className="text-sm text-muted-foreground">Q2 2026</TableCell>{" "}
                        <TableCell className="text-sm">
                          Third-party security assessment
                        </TableCell>{" "}
                      </TableRow>{" "}
                    </TableBody>{" "}
                  </Table>{" "}
                  <Separator />{" "}
                  <h4 className="font-semibold text-sm">Customer Compliance Capabilities</h4>{" "}
                  <p className="text-sm text-muted-foreground mb-3">
                    Frameworks and regulations that Halogate helps
                  </p>{" "}
                  <Table>
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead>Framework</TableHead> <TableHead>Platform Capability</TableHead>{" "}
                        <TableHead>Notes</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">SOC 2</TableCell>{" "}
                        <TableCell>
                          <Badge>Full Support</Badge>
                        </TableCell>{" "}
                        <TableCell className="text-sm">
                          Controls library, evidence collection, audit prep
                        </TableCell>{" "}
                      </TableRow>{" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">ISO 27001</TableCell>{" "}
                        <TableCell>
                          <Badge>Full Support</Badge>
                        </TableCell>{" "}
                        <TableCell className="text-sm">
                          ISMS templates, control mapping, gap analysis
                        </TableCell>{" "}
                      </TableRow>{" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">GDPR</TableCell>{" "}
                        <TableCell>
                          <Badge>Full Support</Badge>
                        </TableCell>{" "}
                        <TableCell className="text-sm">
                          DSAR automation, consent management, DPA templates
                        </TableCell>{" "}
                      </TableRow>{" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">CCPA/CPRA</TableCell>{" "}
                        <TableCell>
                          <Badge>Full Support</Badge>
                        </TableCell>{" "}
                        <TableCell className="text-sm">
                          Consumer rights management, disclosure tools
                        </TableCell>{" "}
                      </TableRow>{" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">MiCA</TableCell>{" "}
                        <TableCell>
                          <Badge className="bg-primary/10 text-primary">Blockchain-Native</Badge>
                        </TableCell>{" "}
                        <TableCell className="text-sm">
                          Authorization readiness, whitepaper requirements
                        </TableCell>{" "}
                      </TableRow>{" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">DORA</TableCell>{" "}
                        <TableCell>
                          <Badge className="bg-primary/10 text-primary">Blockchain-Native</Badge>
                        </TableCell>{" "}
                        <TableCell className="text-sm">
                          ICT risk management, resilience testing
                        </TableCell>{" "}
                      </TableRow>{" "}
                      <TableRow>
                        {" "}
                        <TableCell className="font-medium">Travel Rule</TableCell>{" "}
                        <TableCell>
                          <Badge className="bg-primary/10 text-primary">Blockchain-Native</Badge>
                        </TableCell>{" "}
                        <TableCell className="text-sm">
                          IVMS101 messaging, counterparty verification
                        </TableCell>{" "}
                      </TableRow>{" "}
                    </TableBody>{" "}
                  </Table>{" "}
                  <div className="bg-muted/50 rounded-lg p-4">
                    {" "}
                    <p className="text-sm text-muted-foreground">
                      {" "}
                      <strong>Important:</strong> Halogate provides tools to help customers achieve
                      compliance with the above frameworks. We do not claim that using our platform
                      automatically makes customers compliant. Compliance requires customer action
                      and is a shared responsibility. Our platform supports 21 frameworks with 2K+
                      pre-built controls.
                    </p>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </section>{" "}
            <section id="security-tools">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Shield className="h-5 w-5" /> Free Security Assessment Tools
                  </CardTitle>{" "}
                  <CardDescription>
                    Tools and services we recommend to assess and strengthen your security posture.
                  </CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-6">
                  <a
                    href="https://gilliamsecurity.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block"
                    data-testid="link-gilliam-security"
                  >
                    <div className="p-6 rounded-xl border-2 border-red-500/30 bg-gradient-to-r from-red-500/5 via-red-500/10 to-transparent hover:border-red-500/50 transition-all">
                      <div className="flex items-start gap-4">
                        <div className="p-3 rounded-xl bg-red-500/10 flex-shrink-0">
                          <Flag className="w-8 h-8 text-red-500" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-base">Gilliam Security</h4>
                            <Badge className="bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30 text-xs">
                              Recommended
                            </Badge>
                            <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-red-500 transition-colors ml-auto" />
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">
                            Professional security consultations and guided remediation. RedFlag
                            helps organizations identify vulnerabilities, prioritize fixes, and
                            build a stronger security posture with expert guidance.
                          </p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <ShieldCheck className="h-3.5 w-3.5 text-red-500" /> Security
                              Consulting
                            </span>
                            <span className="flex items-center gap-1">
                              <Target className="h-3.5 w-3.5 text-red-500" /> Vulnerability Guidance
                            </span>
                            <span className="flex items-center gap-1">
                              <TrendingUp className="h-3.5 w-3.5 text-red-500" /> Remediation
                              Planning
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </a>
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-3">
                      Free Self-Assessment Tools
                    </h4>
                    <p className="text-xs text-muted-foreground mb-4">
                      These independent resources are not affiliated with Halogate.
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      {" "}
                      <a
                        href="https://securityheaders.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block"
                        data-testid="link-public-security-headers"
                      >
                        {" "}
                        <div className="p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors h-full">
                          {" "}
                          <div className="flex items-start justify-between mb-2">
                            {" "}
                            <Shield className="w-8 h-8 text-blue-500" />{" "}
                            <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />{" "}
                          </div>{" "}
                          <h4 className="font-semibold text-sm mb-1">Security Headers</h4>{" "}
                          <p className="text-xs text-muted-foreground">
                            Scan your domain for HTTP security headers and get an instant letter
                            grade.
                          </p>{" "}
                        </div>{" "}
                      </a>{" "}
                      <a
                        href="https://www.ssllabs.com/ssltest/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block"
                        data-testid="link-public-ssl-labs"
                      >
                        {" "}
                        <div className="p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors h-full">
                          {" "}
                          <div className="flex items-start justify-between mb-2">
                            {" "}
                            <Lock className="w-8 h-8 text-green-500" />{" "}
                            <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />{" "}
                          </div>{" "}
                          <h4 className="font-semibold text-sm mb-1">SSL Labs</h4>{" "}
                          <p className="text-xs text-muted-foreground">
                            Deep analysis of your SSL/TLS configuration with a detailed security
                            grade.
                          </p>{" "}
                        </div>{" "}
                      </a>{" "}
                      <a
                        href="https://observatory.mozilla.org"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block"
                        data-testid="link-public-mozilla-observatory"
                      >
                        {" "}
                        <div className="p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors h-full">
                          {" "}
                          <div className="flex items-start justify-between mb-2">
                            {" "}
                            <Eye className="w-8 h-8 text-orange-500" />{" "}
                            <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />{" "}
                          </div>{" "}
                          <h4 className="font-semibold text-sm mb-1">Mozilla Observatory</h4>{" "}
                          <p className="text-xs text-muted-foreground">
                            Comprehensive website security assessment from Mozilla's security team.
                          </p>{" "}
                        </div>{" "}
                      </a>{" "}
                      <a
                        href="https://haveibeenpwned.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block"
                        data-testid="link-public-hibp"
                      >
                        {" "}
                        <div className="p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors h-full">
                          {" "}
                          <div className="flex items-start justify-between mb-2">
                            {" "}
                            <AlertTriangle className="w-8 h-8 text-red-500" />{" "}
                            <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />{" "}
                          </div>{" "}
                          <h4 className="font-semibold text-sm mb-1">Have I Been Pwned</h4>{" "}
                          <p className="text-xs text-muted-foreground">
                            Check if your email or domain has appeared in known data breaches.
                          </p>{" "}
                        </div>{" "}
                      </a>{" "}
                    </div>
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </section>
            <section id="vulnerability-reporting">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5" /> Vulnerability Reporting
                  </CardTitle>
                  <CardDescription>Responsible disclosure program</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid lg:grid-cols-2 gap-8">
                    <div>
                      <p className="text-sm text-muted-foreground mb-4">
                        We take security seriously and welcome reports from security researchers. If
                        you discover a vulnerability, please follow our responsible disclosure
                        process.
                      </p>
                      <Card className="border-dashed mb-4">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 rounded-lg bg-primary/10">
                              <Mail className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-semibold text-sm">Report a Vulnerability</p>
                              <p className="text-sm text-muted-foreground">security@halogate.io</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10">
                              <Timer className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-semibold text-sm">Response Time</p>
                              <p className="text-sm text-muted-foreground">
                                Initial acknowledgment within 24 hours, triage within 72 hours
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                      <h4 className="text-sm font-medium mb-2">Disclosure Guidelines</h4>
                      <ul className="space-y-2">
                        {responsibleDisclosureRules.map((rule, index) => (
                          <li
                            key={index}
                            className="flex items-start gap-2 text-sm text-muted-foreground"
                          >
                            <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                            {rule}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium mb-3">In-Scope Assets</h4>
                      <Card className="border-dashed">
                        <CardContent className="p-4 space-y-2">
                          {inScopeAssets.map((asset, index) => (
                            <div key={index} className="flex items-center gap-3 text-sm">
                              <div className="h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                              <span className="font-mono text-xs">{asset}</span>
                            </div>
                          ))}
                        </CardContent>
                      </Card>
                      <Card className="border-dashed mt-4">
                        <CardContent className="p-4">
                          <h4 className="font-medium text-sm mb-3 flex items-center gap-2">
                            <BookOpen className="h-4 w-4 text-primary" /> Security Documentation
                          </h4>
                          <div className="space-y-2">
                            <Link
                              href="/trust"
                              className="flex items-center justify-between text-sm text-muted-foreground hover:text-foreground transition-colors"
                            >
                              <span>Trust Center</span>
                            </Link>
                            <Link
                              href="/subprocessors"
                              className="flex items-center justify-between text-sm text-muted-foreground hover:text-foreground transition-colors"
                            >
                              <span>Subprocessors List</span>
                            </Link>
                            <Link
                              href="/privacy-policy"
                              className="flex items-center justify-between text-sm text-muted-foreground hover:text-foreground transition-colors"
                            >
                              <span>Privacy Policy</span>
                            </Link>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>
            <section id="contact">
              {" "}
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <Mail className="h-5 w-5" /> 13. Contact Information
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    {" "}
                    <div>
                      {" "}
                      <h4 className="font-medium mb-2">Security Issues</h4>{" "}
                      <p className="text-sm text-muted-foreground">security@halogate.io</p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <h4 className="font-medium mb-2">Privacy Inquiries</h4>{" "}
                      <p className="text-sm text-muted-foreground">privacy@halogate.io</p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <h4 className="font-medium mb-2">General Questions</h4>{" "}
                      <p className="text-sm text-muted-foreground">support@halogate.io</p>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </section>{" "}
            <div className="text-center text-sm text-muted-foreground pb-8">
              {" "}
              <p>Document Version 1.2 | Last Updated: March 8, 2026</p>{" "}
              <p className="mt-1">
                For the most current version, please contact support@halogate.io
              </p>{" "}
            </div>{" "}
          </main>{" "}
        </div>{" "}
      </div>{" "}
    </PublicLayout>
  );
}
