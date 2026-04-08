import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  Shield,
  Network,
  Key,
  Lock,
  Database,
  FileCheck,
  AlertTriangle,
  CheckCircle2,
  Zap,
  RefreshCw,
  Server,
  Clock,
  Eye,
  Activity,
  Layers,
  Globe,
  ArrowLeft,
  ArrowRight,
  Bug,
  Mail,
  ExternalLink,
  ShieldCheck,
  Timer,
  BookOpen
} from "lucide-react";

const chainEvidenceFeatures = [
 {
 icon: Globe,
 title: "Multi-Chain Connectivity",
 description: "Native integration with 30 blockchain networks including Ethereum, Arbitrum, Bitcoin, Solana, and Polygon.",
 metric: "30 Networks"},
 {
 icon: Zap,
 title: "Circuit Breaker Patterns",
 description: "Automatic fault isolation prevents cascade failures across blockchain providers.",
 metric: "99.9% Uptime"},
 {
 icon: RefreshCw,
 title: "Multi-Provider Failover",
 description: "Redundant RPC providers per network with automatic failover and health monitoring.",
 metric: "3+ Providers/Chain"},
 {
 icon: Clock,
 title: "Per-Network Timeouts",
 description: "Configurable 8-second timeouts per network prevent slow chains from blocking operations.",
 metric: "8s Max Latency"},
 {
 icon: FileCheck,
 title: "Cryptographic Proof Generation",
 description: "SHA-256 hash chains and Merkle proofs for tamper-evident compliance evidence.",
 metric: "SHA-256 + Merkle"},
];

const byokFeatures = [
 {
 icon: Key,
 title: "AWS KMS Integration",
 description: "Enterprise-grade key management with FIPS 140-2 Level 3 hardware security modules.",
 metric: "FIPS 140-2 L3"},
 {
 icon: Shield,
 title: "3-Point Handshake Protocol",
 description: "Secure key derivation with tenant, session, and operation binding for every cryptographic operation.",
 metric: "Triple Binding"},
 {
 icon: Lock,
 title: "Envelope Encryption",
 description: "AES-256-GCM envelope encryption with unique Data Encryption Keys per record.",
 metric: "AES-256-GCM"},
 {
 icon: AlertTriangle,
 title: "Instant Key Revocation",
 description: "Immediate cryptographic access termination with sub-second key revocation across all services.",
 metric: "<1s Revocation"},
 {
 icon: RefreshCw,
 title: "Key Rotation Support",
 description: "Automated key rotation with zero-downtime re-encryption and full audit trail.",
 metric: "Zero Downtime"},
];

const multiTenantFeatures = [
 {
 icon: Database,
 title: "Database-Level Isolation",
 description: "Complete schema separation with tenant-specific database contexts and query enforcement."},
 {
 icon: Lock,
 title: "Row-Level Security Policies",
 description: "PostgreSQL RLS policies enforce tenant boundaries at the database engine level."},
 {
 icon: Key,
 title: "Tenant-Specific Encryption Keys",
 description: "Unique Customer Master Keys (CMKs) per tenant with independent key lifecycle management."},
 {
 icon: Eye,
 title: "Audit Log Separation",
 description: "Isolated audit trails with cryptographic tenant binding prevent cross-tenant data leakage."},
 {
 icon: Network,
 title: "Network Segmentation",
 description: "VPC-level isolation with tenant-specific security groups and network access controls."},
];

const dataClassificationLevels = [
 {
 level: "Public",
 color: "bg-blue-500/20 text-blue-600 dark:text-blue-400 border-blue-500/30",
 description: "Information intended for public disclosure",
 examples: "Marketing materials, public documentation, published APIs",
 controls: "Standard access controls, version tracking"},
 {
 level: "Internal",
 color: "bg-green-500/20 text-green-600 dark:text-green-400 border-green-500/30",
 description: "Business information for internal use",
 examples: "Internal procedures, non-sensitive business data",
 controls: "Authentication required, role-based access"},
 {
 level: "Confidential",
 color: "bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30",
 description: "Sensitive business and customer data",
 examples: "Customer data, compliance evidence, audit logs",
 controls: "Encryption at rest, access logging, need-to-know basis"},
 {
 level: "Restricted",
 color: "bg-red-500/20 text-red-600 dark:text-red-400 border-red-500/30",
 description: "Highly sensitive data requiring maximum protection",
 examples: "Encryption keys, credentials, PII, financial data",
 controls: "HSM storage, MFA required, real-time monitoring, audit trails"},
];

const complianceTimeline = [
 {
 framework: "SOC 2 Type II",
 status: "Architected",
 target: "Audit Planned Q3 2027",
 icon: Shield,
 color: "text-blue-600 dark:text-blue-400 bg-blue-500/10"},
 {
 framework: "ISO 27001",
 status: "Self-Assessment Complete",
 target: "Stage 1 Audit Q4 2027",
 icon: FileCheck,
 color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10"},
 {
 framework: "ISO 27701",
 status: "Privacy Controls Mapped",
 target: "Joint Audit Q4 2027",
 icon: Lock,
 color: "text-violet-600 dark:text-violet-400 bg-violet-500/10"},
 {
 framework: "GDPR",
 status: "Privacy by Design",
 target: "Continuous Compliance",
 icon: Globe,
 color: "text-teal-600 dark:text-teal-400 bg-teal-500/10"},
 {
 framework: "CSA STAR Level 1",
 status: "Listed",
 target: "Achieved March 2027",
 icon: ShieldCheck,
 color: "text-amber-600 dark:text-amber-400 bg-amber-500/10"},
];

const securityControls = [
 {
 control: "Access Control",
 implementation: "Role-Based Access Control (RBAC) with MFA enforcement",
 status: "Implemented",
 evidence: "SSO integration, session management, privilege escalation prevention"},
 {
 control: "Encryption at Rest",
 implementation: "AES-256-GCM with tenant-specific keys via AWS KMS",
 status: "Implemented",
 evidence: "All data encrypted with envelope encryption, key rotation enabled"},
 {
 control: "Encryption in Transit",
 implementation: "TLS 1.3 with perfect forward secrecy",
 status: "Implemented",
 evidence: "HSTS enabled, certificate pinning, modern cipher suites only"},
 {
 control: "Audit Logging",
 implementation: "Event logging with cryptographic integrity",
 status: "Implemented",
 evidence: "Immutable audit trails, real-time monitoring, 90-day retention"},
 {
 control: "Vulnerability Management",
 implementation: "Continuous scanning with automated remediation workflows",
 status: "Implemented",
 evidence: "Weekly scans, dependency monitoring, penetration testing"},
 {
 control: "Incident Response",
 implementation: "Documented IR procedures with automated detection",
 status: "Implemented",
 evidence: "24/7 alerting, escalation procedures, post-incident reviews"},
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

export default function SecurityArchitecture() {
 const breadcrumbs = [
 { label: "Resources", href: "/guides" },
 { label: "Security" },
 ];

 useEffect(() => {
 const prevTitle = document.title;
 document.title = "Security | Halogate — Enterprise Compliance Platform";

 const metaDescription = document.querySelector('meta[name="description"]') || document.createElement("meta");
 const prevDescription = metaDescription.getAttribute("content") || "";
 metaDescription.setAttribute("name", "description");
 metaDescription.setAttribute("content", "Halogate security architecture: zero-trust design, AES-256-GCM encryption, BYOK key management, multi-tenant isolation, and blockchain-anchored audit trails. Architected for SOC 2 and ISO 27001.");
 if (!metaDescription.parentNode) document.head.appendChild(metaDescription);

 const ogTitle = document.querySelector('meta[property="og:title"]') || document.createElement("meta");
 const prevOgTitle = ogTitle.getAttribute("content") || "";
 ogTitle.setAttribute("property", "og:title");
 ogTitle.setAttribute("content", "Security | Halogate — Enterprise Compliance Platform");
 if (!ogTitle.parentNode) document.head.appendChild(ogTitle);

 const ogDescription = document.querySelector('meta[property="og:description"]') || document.createElement("meta");
 const prevOgDescription = ogDescription.getAttribute("content") || "";
 ogDescription.setAttribute("property", "og:description");
 ogDescription.setAttribute("content", "Zero-trust architecture with AES-256-GCM encryption, BYOK key management, multi-tenant isolation, and blockchain-anchored audit trails.");
 if (!ogDescription.parentNode) document.head.appendChild(ogDescription);

 return () => {
 document.title = prevTitle;
 metaDescription.setAttribute("content", prevDescription);
 ogTitle.setAttribute("content", prevOgTitle);
 ogDescription.setAttribute("content", prevOgDescription);
 };
 }, []);
 
 return (
 <PublicLayout breadcrumbs={breadcrumbs}>

 <section className="py-20 px-6 border-b border-border">
 <div className="max-w-7xl mx-auto text-center">
 <Badge className="mb-6 bg-teal-500/20 text-teal-700 dark:text-teal-400 border-teal-500/30 text-xs uppercase tracking-wide">
 Technical Due Diligence
 </Badge>
 <h1 className="text-4xl md:text-5xl font-bold text-foreground tracking-tight mb-6" data-testid="text-page-title">
 Security Architecture
 </h1>
 <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
 Zero-trust architecture built to meet SOC 2 Type II and ISO 27001 requirements. Every layer — from encryption to tenant isolation — is designed for auditability.
 </p>
 <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
 <Badge variant="outline" className="border-teal-500/50 text-teal-700 dark:text-teal-400 gap-2 px-4 py-2">
 <Shield className="h-4 w-4" /> Enterprise-Grade Security
 </Badge>
 <Badge variant="outline" className="border-teal-500/50 text-teal-700 dark:text-teal-400 gap-2 px-4 py-2">
 <Lock className="h-4 w-4" /> Zero-Trust Architecture
 </Badge>
 <Badge variant="outline" className="border-teal-500/50 text-teal-700 dark:text-teal-400 gap-2 px-4 py-2">
 <Key className="h-4 w-4" /> BYOK Encryption
 </Badge>
 </div>
 </div>
 </section>

 <section className="py-16 px-6 border-b border-border bg-muted/30" data-testid="section-compliance-timeline">
 <div className="max-w-7xl mx-auto">
 <div className="mb-12">
 <Badge className="mb-4 bg-teal-500/20 text-teal-700 dark:text-teal-400 border-teal-500/30 text-xs uppercase tracking-wide">
 Compliance Posture
 </Badge>
 <h2 className="text-3xl font-bold text-foreground mb-4" data-testid="text-compliance-title">
 Certifications & Compliance
 </h2>
 <p className="text-muted-foreground max-w-2xl">
 Our compliance journey — where we are today and where we're headed.
 </p>
 </div>
 <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
 {complianceTimeline.map((cert, index) => (
 <Card key={index} className="border-border hover:border-primary/30 transition-colors" data-testid={`card-cert-${index}`}>
 <CardContent className="p-6">
 <div className="flex items-start gap-4">
 <div className={`p-3 rounded-lg ${cert.color} flex-shrink-0`}>
 <cert.icon className="h-5 w-5" />
 </div>
 <div>
 <h3 className="font-semibold text-foreground">{cert.framework}</h3>
 <p className="text-sm text-muted-foreground mt-1">{cert.status}</p>
 <Badge variant="outline" className="mt-2 text-xs">{cert.target}</Badge>
 </div>
 </div>
 </CardContent>
 </Card>
 ))}
 </div>
 <div className="mt-8 text-center">
 <Button variant="outline" asChild data-testid="button-trust-center">
 <Link href="/trust">
 <ShieldCheck className="mr-2 h-4 w-4" /> View Full Trust Center
 <ArrowRight className="ml-2 h-4 w-4" />
 </Link>
 </Button>
 </div>
 </div>
 </section>

 <section className="py-16 px-6 border-b border-border">
 <div className="max-w-7xl mx-auto">
 <div className="mb-12">
 <Badge className="mb-4 bg-teal-500/20 text-teal-700 dark:text-teal-400 border-teal-500/30 text-xs uppercase tracking-wide">
 Blockchain Infrastructure
 </Badge>
 <h2 className="text-3xl font-bold text-foreground mb-4" data-testid="text-chain-evidence-title">
 Chain Evidence Mesh
 </h2>
 <p className="text-muted-foreground max-w-2xl">
 Enterprise-grade blockchain connectivity with resilience patterns designed for continuous compliance evidence collection.
 </p>
 </div>
 <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
 {chainEvidenceFeatures.map((feature, index) => (
 <Card key={index} className="border-border hover:border-primary/30 transition-colors">
 <CardHeader className="pb-3">
 <div className="flex items-center justify-between">
 <div className="p-2 rounded-lg bg-primary/10">
 <feature.icon className="h-5 w-5 text-primary" />
 </div>
 <Badge variant="outline" className="text-xs font-mono">
 {feature.metric}
 </Badge>
 </div>
 <CardTitle className="text-lg text-foreground mt-3">{feature.title}</CardTitle>
 </CardHeader>
 <CardContent>
 <p className="text-sm text-muted-foreground">{feature.description}</p>
 </CardContent>
 </Card>
 ))}
 </div>
 </div>
 </section>

 <section className="py-16 px-6 border-b border-border bg-muted/30">
 <div className="max-w-7xl mx-auto">
 <div className="mb-12">
 <Badge className="mb-4 bg-teal-500/20 text-teal-700 dark:text-teal-400 border-teal-500/30 text-xs uppercase tracking-wide">
 Encryption Architecture
 </Badge>
 <h2 className="text-3xl font-bold text-foreground mb-4" data-testid="text-byok-title">
 BYOK Encryption Architecture
 </h2>
 <p className="text-muted-foreground max-w-2xl">
 Bring Your Own Key (BYOK) architecture gives customers complete control over encryption keys with enterprise HSM backing.
 </p>
 </div>
 <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
 {byokFeatures.map((feature, index) => (
 <Card key={index} className="border-border hover:border-primary/30 transition-colors">
 <CardHeader className="pb-3">
 <div className="flex items-center justify-between">
 <div className="p-2 rounded-lg bg-primary/10">
 <feature.icon className="h-5 w-5 text-primary" />
 </div>
 <Badge variant="outline" className="text-xs font-mono">
 {feature.metric}
 </Badge>
 </div>
 <CardTitle className="text-lg text-foreground mt-3">{feature.title}</CardTitle>
 </CardHeader>
 <CardContent>
 <p className="text-sm text-muted-foreground">{feature.description}</p>
 </CardContent>
 </Card>
 ))}
 </div>
 </div>
 </section>

 <section className="py-16 px-6 border-b border-border">
 <div className="max-w-7xl mx-auto">
 <div className="mb-12">
 <Badge className="mb-4 bg-teal-500/20 text-teal-700 dark:text-teal-400 border-teal-500/30 text-xs uppercase tracking-wide">
 Tenant Security
 </Badge>
 <h2 className="text-3xl font-bold text-foreground mb-4" data-testid="text-multi-tenant-title">
 Multi-Tenant Isolation
 </h2>
 <p className="text-muted-foreground max-w-2xl">
 Defense-in-depth isolation architecture ensuring complete separation between tenant environments.
 </p>
 </div>
 <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
 {multiTenantFeatures.map((feature, index) => (
 <Card key={index} className="border-border hover:border-primary/30 transition-colors">
 <CardHeader className="pb-3">
 <div className="p-2 rounded-lg bg-primary/10 w-fit">
 <feature.icon className="h-5 w-5 text-primary" />
 </div>
 <CardTitle className="text-lg text-foreground mt-3">{feature.title}</CardTitle>
 </CardHeader>
 <CardContent>
 <p className="text-sm text-muted-foreground">{feature.description}</p>
 </CardContent>
 </Card>
 ))}
 </div>
 </div>
 </section>

 <section className="py-16 px-6 border-b border-border bg-muted/30">
 <div className="max-w-7xl mx-auto">
 <div className="mb-12">
 <Badge className="mb-4 bg-teal-500/20 text-teal-700 dark:text-teal-400 border-teal-500/30 text-xs uppercase tracking-wide">
 Data Governance
 </Badge>
 <h2 className="text-3xl font-bold text-foreground mb-4" data-testid="text-data-classification-title">
 Data Classification
 </h2>
 <p className="text-muted-foreground max-w-2xl">
 Four-tier data classification framework with appropriate security controls at each level.
 </p>
 </div>
 <div className="grid md:grid-cols-2 gap-6">
 {dataClassificationLevels.map((level, index) => (
 <Card key={index} className="border-border">
 <CardHeader className="pb-3">
 <div className="flex items-center gap-3">
 <Badge className={`${level.color} font-semibold`}>
 {level.level}
 </Badge>
 </div>
 <CardDescription className="text-muted-foreground mt-2">
 {level.description}
 </CardDescription>
 </CardHeader>
 <CardContent className="space-y-3">
 <div>
 <p className="text-xs text-muted-foreground/70 uppercase tracking-wide mb-1">Examples</p>
 <p className="text-sm text-foreground">{level.examples}</p>
 </div>
 <div>
 <p className="text-xs text-muted-foreground/70 uppercase tracking-wide mb-1">Security Controls</p>
 <p className="text-sm text-primary">{level.controls}</p>
 </div>
 </CardContent>
 </Card>
 ))}
 </div>
 </div>
 </section>

 <section className="py-16 px-6 border-b border-border">
 <div className="max-w-7xl mx-auto">
 <div className="mb-12">
 <Badge className="mb-4 bg-teal-500/20 text-teal-700 dark:text-teal-400 border-teal-500/30 text-xs uppercase tracking-wide">
 Control Framework
 </Badge>
 <h2 className="text-3xl font-bold text-foreground mb-4" data-testid="text-controls-title">
 Security Controls Summary
 </h2>
 <p className="text-muted-foreground max-w-2xl">
 Core security controls mapped to SOC 2 Trust Service Criteria and ISO 27001 Annex A.
 </p>
 </div>
 <Card className="border-border overflow-hidden">
 <Table>
 <TableHeader>
 <TableRow className="border-border hover:bg-transparent">
 <TableHead className="text-muted-foreground text-xs uppercase tracking-wide">Control</TableHead>
 <TableHead className="text-muted-foreground text-xs uppercase tracking-wide">Implementation</TableHead>
 <TableHead className="text-muted-foreground text-xs uppercase tracking-wide">Status</TableHead>
 <TableHead className="text-muted-foreground text-xs uppercase tracking-wide">Evidence</TableHead>
 </TableRow>
 </TableHeader>
 <TableBody>
 {securityControls.map((control, index) => (
 <TableRow key={index} className="border-border">
 <TableCell className="font-medium text-foreground">{control.control}</TableCell>
 <TableCell className="text-muted-foreground">{control.implementation}</TableCell>
 <TableCell>
 <Badge className="bg-green-500/20 text-green-600 dark:text-green-400 border-green-500/30 gap-1">
 <CheckCircle2 className="h-3 w-3" /> {control.status}
 </Badge>
 </TableCell>
 <TableCell className="text-sm text-muted-foreground/80">{control.evidence}</TableCell>
 </TableRow>
 ))}
 </TableBody>
 </Table>
 </Card>
 </div>
 </section>

 <section className="py-16 px-6 border-b border-border bg-muted/30" data-testid="section-responsible-disclosure">
 <div className="max-w-7xl mx-auto">
 <div className="grid lg:grid-cols-2 gap-12">
 <div>
 <Badge className="mb-4 bg-teal-500/20 text-teal-700 dark:text-teal-400 border-teal-500/30 text-xs uppercase tracking-wide">
 Responsible Disclosure
 </Badge>
 <h2 className="text-3xl font-bold text-foreground mb-4" data-testid="text-disclosure-title">
 Vulnerability Reporting
 </h2>
 <p className="text-muted-foreground mb-6">
 We take security seriously and welcome reports from security researchers. If you discover a vulnerability, we ask that you follow our responsible disclosure process.
 </p>
 <Card className="border-border mb-6">
 <CardContent className="p-6">
 <div className="flex items-center gap-3 mb-4">
 <div className="p-2 rounded-lg bg-primary/10">
 <Mail className="h-5 w-5 text-primary" />
 </div>
 <div>
 <p className="font-semibold text-foreground">Report a Vulnerability</p>
 <p className="text-sm text-muted-foreground">security@halogate.io</p>
 </div>
 </div>
 <div className="flex items-center gap-3">
 <div className="p-2 rounded-lg bg-primary/10">
 <Timer className="h-5 w-5 text-primary" />
 </div>
 <div>
 <p className="font-semibold text-foreground">Response Time</p>
 <p className="text-sm text-muted-foreground">Initial acknowledgment within 24 hours, triage within 72 hours</p>
 </div>
 </div>
 </CardContent>
 </Card>
 <h3 className="text-lg font-semibold text-foreground mb-3">Disclosure Guidelines</h3>
 <ul className="space-y-2">
 {responsibleDisclosureRules.map((rule, index) => (
 <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
 <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
 {rule}
 </li>
 ))}
 </ul>
 </div>
 <div>
 <Badge className="mb-4 bg-teal-500/20 text-teal-700 dark:text-teal-400 border-teal-500/30 text-xs uppercase tracking-wide">
 Scope
 </Badge>
 <h2 className="text-3xl font-bold text-foreground mb-4" data-testid="text-scope-title">
 In-Scope Assets
 </h2>
 <p className="text-muted-foreground mb-6">
 The following assets and attack surfaces are in scope for security research.
 </p>
 <Card className="border-border">
 <CardContent className="p-6 space-y-3">
 {inScopeAssets.map((asset, index) => (
 <div key={index} className="flex items-center gap-3 text-sm">
 <div className="h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
 <span className="text-foreground font-mono text-xs">{asset}</span>
 </div>
 ))}
 </CardContent>
 </Card>
 <Card className="border-border mt-6">
 <CardContent className="p-6">
 <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
 <BookOpen className="h-4 w-4 text-primary" /> Security Documentation
 </h3>
 <div className="space-y-3">
 <Link href="/trust" className="flex items-center justify-between text-sm text-muted-foreground hover:text-foreground transition-colors group">
 <span>Trust Center</span>
 <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
 </Link>
 <Link href="/subprocessors" className="flex items-center justify-between text-sm text-muted-foreground hover:text-foreground transition-colors group">
 <span>Subprocessors List</span>
 <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
 </Link>
 <Link href="/privacy-policy" className="flex items-center justify-between text-sm text-muted-foreground hover:text-foreground transition-colors group">
 <span>Privacy Policy</span>
 <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
 </Link>
 <Link href="/ai-transparency" className="flex items-center justify-between text-sm text-muted-foreground hover:text-foreground transition-colors group">
 <span>AI Transparency</span>
 <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
 </Link>
 </div>
 </CardContent>
 </Card>
 </div>
 </div>
 </div>
 </section>

 <section className="py-16 px-6">
 <div className="max-w-3xl mx-auto text-center">
 <h2 className="text-2xl font-bold text-foreground mb-4">
 Questions About Our Security Architecture?
 </h2>
 <p className="text-muted-foreground mb-8">
 Our security team is available to discuss architecture details and provide additional documentation for your due diligence process.
 </p>
 <div className="flex flex-wrap items-center justify-center gap-4">
 <Button className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 border-0 text-white" data-testid="button-request-demo" asChild>
 <Link href="/request-demo">
 Request Security Review
 </Link>
 </Button>
 <Button variant="outline" data-testid="button-trust-center-cta" asChild>
 <Link href="/trust">
 View Trust Center
 </Link>
 </Button>
 </div>
 </div>
 </section>

 </PublicLayout>
 );
}
