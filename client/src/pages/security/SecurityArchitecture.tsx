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
} from "lucide-react";

const chainEvidenceFeatures = [
  {
    icon: Globe,
    title: "Multi-Chain Connectivity",
    description: "Native integration with 30 blockchain networks including Ethereum, Polygon, Arbitrum, Base, and Solana ecosystems",
    metric: "30 Networks",
  },
  {
    icon: Zap,
    title: "Circuit Breaker Patterns",
    description: "Automatic fault isolation prevents cascade failures across chain connectors with configurable thresholds",
    metric: "99.9% Uptime",
  },
  {
    icon: RefreshCw,
    title: "Multi-Provider Failover",
    description: "Redundant RPC providers per network with automatic failover for continuous evidence collection",
    metric: "3+ Providers/Chain",
  },
  {
    icon: Clock,
    title: "Per-Network Timeouts",
    description: "Configurable 8-second timeouts per network prevent slow chains from blocking evidence pipeline",
    metric: "8s Max Latency",
  },
  {
    icon: FileCheck,
    title: "Cryptographic Proof Generation",
    description: "SHA-256 hash chains and Merkle proofs for tamper-evident audit trails across all collected evidence",
    metric: "SHA-256 + Merkle",
  },
];

const byokFeatures = [
  {
    icon: Key,
    title: "AWS KMS Integration",
    description: "Enterprise-grade key management with FIPS 140-2 Level 3 validated HSMs for cryptographic operations",
    metric: "FIPS 140-2 L3",
  },
  {
    icon: Shield,
    title: "3-Point Handshake Protocol",
    description: "Secure key derivation with tenant, session, and operation binding for complete key provenance",
    metric: "Triple Binding",
  },
  {
    icon: Lock,
    title: "Envelope Encryption",
    description: "AES-256-GCM envelope encryption with unique Data Encryption Keys (DEKs) per record",
    metric: "AES-256-GCM",
  },
  {
    icon: AlertTriangle,
    title: "Instant Key Revocation",
    description: "Immediate cryptographic access termination with sub-second key revocation propagation",
    metric: "<1s Revocation",
  },
  {
    icon: RefreshCw,
    title: "Key Rotation Support",
    description: "Automated key rotation with zero-downtime re-encryption and full audit trail retention",
    metric: "Zero Downtime",
  },
];

const multiTenantFeatures = [
  {
    icon: Database,
    title: "Database-Level Isolation",
    description: "Complete schema separation with tenant-specific database contexts and connection pooling",
  },
  {
    icon: Lock,
    title: "Row-Level Security Policies",
    description: "PostgreSQL RLS policies enforce tenant boundaries at the database engine level",
  },
  {
    icon: Key,
    title: "Tenant-Specific Encryption Keys",
    description: "Unique Customer Master Keys (CMKs) per tenant with independent key lifecycle management",
  },
  {
    icon: Eye,
    title: "Audit Log Separation",
    description: "Isolated audit trails with cryptographic tenant binding prevent cross-tenant log access",
  },
  {
    icon: Network,
    title: "Network Segmentation",
    description: "VPC-level isolation with tenant-specific security groups and network ACLs",
  },
];

const dataClassificationLevels = [
  {
    level: "Public",
    color: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    description: "Information intended for public disclosure",
    examples: "Marketing materials, public documentation, published APIs",
    controls: "Standard access controls, version tracking",
  },
  {
    level: "Internal",
    color: "bg-green-500/20 text-green-400 border-green-500/30",
    description: "Business information for internal use",
    examples: "Internal procedures, non-sensitive business data",
    controls: "Authentication required, role-based access",
  },
  {
    level: "Confidential",
    color: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    description: "Sensitive business and customer data",
    examples: "Customer data, compliance evidence, audit logs",
    controls: "Encryption at rest, access logging, need-to-know basis",
  },
  {
    level: "Restricted",
    color: "bg-red-500/20 text-red-400 border-red-500/30",
    description: "Highly sensitive data requiring maximum protection",
    examples: "Encryption keys, credentials, PII, financial data",
    controls: "HSM storage, MFA required, real-time monitoring, audit trails",
  },
];

const complianceBadges = [
  {
    framework: "SOC 2 Type II",
    status: "Architected for SOC 2 Type II",
    label: "(Certification In Progress)",
    icon: Shield,
  },
  {
    framework: "ISO 27001",
    status: "Architected for ISO 27001",
    label: "(Certification In Progress)",
    icon: FileCheck,
  },
  {
    framework: "GDPR",
    status: "GDPR by Design",
    label: "(Privacy-First Architecture)",
    icon: Lock,
  },
];

const securityControls = [
  {
    control: "Access Control",
    implementation: "Role-Based Access Control (RBAC) with MFA enforcement",
    status: "Implemented",
    evidence: "SSO integration, session management, privilege escalation prevention",
  },
  {
    control: "Encryption at Rest",
    implementation: "AES-256-GCM with tenant-specific keys via AWS KMS",
    status: "Implemented",
    evidence: "All data encrypted with envelope encryption, key rotation enabled",
  },
  {
    control: "Encryption in Transit",
    implementation: "TLS 1.3 with perfect forward secrecy",
    status: "Implemented",
    evidence: "HSTS enabled, certificate pinning, modern cipher suites only",
  },
  {
    control: "Audit Logging",
    implementation: "Comprehensive event logging with cryptographic integrity",
    status: "Implemented",
    evidence: "Immutable audit trails, real-time monitoring, 90-day retention",
  },
  {
    control: "Vulnerability Management",
    implementation: "Continuous scanning with automated remediation workflows",
    status: "Implemented",
    evidence: "Weekly scans, dependency monitoring, penetration testing",
  },
  {
    control: "Incident Response",
    implementation: "Documented IR procedures with automated detection",
    status: "Implemented",
    evidence: "24/7 alerting, escalation procedures, post-incident reviews",
  },
];

export default function SecurityArchitecture() {
  const breadcrumbs = [
    { label: "Resources", href: "/guides" },
    { label: "Security Architecture" },
  ];
  
  return (
    <PublicLayout breadcrumbs={breadcrumbs}>
      <section className="py-20 px-6 border-b border-gray-200 dark:border-[#2D3F54]">
        <div className="max-w-7xl mx-auto text-center">
          <Badge className="mb-6 bg-[#17B8A6]/20 text-[#64FFDA] border-[#17B8A6]/30 text-xs uppercase tracking-wide">
            Technical Due Diligence
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-[#E8EEF2] tracking-tight mb-6" data-testid="text-page-title">
            Security Architecture
          </h1>
          <p className="text-xl text-[#A0B1C0] max-w-3xl mx-auto">
            Architected to meet SOC 2 and ISO 27001 requirements
          </p>
          <div className="flex items-center justify-center gap-4 mt-8">
            <Badge variant="outline" className="border-[#17B8A6]/50 text-[#64FFDA] gap-2 px-4 py-2">
              <Shield className="h-4 w-4" />
              Enterprise-Grade Security
            </Badge>
            <Badge variant="outline" className="border-[#17B8A6]/50 text-[#64FFDA] gap-2 px-4 py-2">
              <Lock className="h-4 w-4" />
              Zero-Trust Architecture
            </Badge>
          </div>
        </div>
      </section>

      <section className="py-16 px-6 border-b border-[#2D3F54]">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12">
            <Badge className="mb-4 bg-[#17B8A6]/20 text-[#64FFDA] border-[#17B8A6]/30 text-xs uppercase tracking-wide">
              Blockchain Infrastructure
            </Badge>
            <h2 className="text-3xl font-bold text-[#E8EEF2] mb-4" data-testid="text-chain-evidence-title">
              Chain Evidence Mesh
            </h2>
            <p className="text-[#A0B1C0] max-w-2xl">
              Enterprise-grade blockchain connectivity with resilience patterns designed for continuous compliance evidence collection.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {chainEvidenceFeatures.map((feature, index) => (
              <Card key={index} className="bg-[#1A2332] border-[#2D3F54] hover:border-[#17B8A6]/30 transition-colors">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="p-2 rounded-lg bg-[#17B8A6]/10">
                      <feature.icon className="h-5 w-5 text-[#64FFDA]" />
                    </div>
                    <Badge variant="outline" className="text-xs font-mono text-[#64FFDA] border-[#17B8A6]/30">
                      {feature.metric}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg text-[#E8EEF2] mt-3">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-[#A0B1C0]">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-6 border-b border-[#2D3F54] bg-[#1A2332]/30">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12">
            <Badge className="mb-4 bg-[#17B8A6]/20 text-[#64FFDA] border-[#17B8A6]/30 text-xs uppercase tracking-wide">
              Encryption Architecture
            </Badge>
            <h2 className="text-3xl font-bold text-[#E8EEF2] mb-4" data-testid="text-byok-title">
              BYOK Encryption Architecture
            </h2>
            <p className="text-[#A0B1C0] max-w-2xl">
              Bring Your Own Key (BYOK) architecture enabling complete customer control over encryption keys with enterprise HSM backing.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {byokFeatures.map((feature, index) => (
              <Card key={index} className="bg-[#1A2332] border-[#2D3F54] hover:border-[#17B8A6]/30 transition-colors">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="p-2 rounded-lg bg-[#17B8A6]/10">
                      <feature.icon className="h-5 w-5 text-[#64FFDA]" />
                    </div>
                    <Badge variant="outline" className="text-xs font-mono text-[#64FFDA] border-[#17B8A6]/30">
                      {feature.metric}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg text-[#E8EEF2] mt-3">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-[#A0B1C0]">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-6 border-b border-[#2D3F54]">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12">
            <Badge className="mb-4 bg-[#17B8A6]/20 text-[#64FFDA] border-[#17B8A6]/30 text-xs uppercase tracking-wide">
              Tenant Security
            </Badge>
            <h2 className="text-3xl font-bold text-[#E8EEF2] mb-4" data-testid="text-multi-tenant-title">
              Multi-Tenant Isolation
            </h2>
            <p className="text-[#A0B1C0] max-w-2xl">
              Defense-in-depth isolation architecture ensuring complete separation between tenant environments.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {multiTenantFeatures.map((feature, index) => (
              <Card key={index} className="bg-[#1A2332] border-[#2D3F54] hover:border-[#17B8A6]/30 transition-colors">
                <CardHeader className="pb-3">
                  <div className="p-2 rounded-lg bg-[#17B8A6]/10 w-fit">
                    <feature.icon className="h-5 w-5 text-[#64FFDA]" />
                  </div>
                  <CardTitle className="text-lg text-[#E8EEF2] mt-3">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-[#A0B1C0]">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-6 border-b border-[#2D3F54] bg-[#1A2332]/30">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12">
            <Badge className="mb-4 bg-[#17B8A6]/20 text-[#64FFDA] border-[#17B8A6]/30 text-xs uppercase tracking-wide">
              Data Governance
            </Badge>
            <h2 className="text-3xl font-bold text-[#E8EEF2] mb-4" data-testid="text-data-classification-title">
              Data Classification
            </h2>
            <p className="text-[#A0B1C0] max-w-2xl">
              Four-tier data classification framework with appropriate security controls at each level.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {dataClassificationLevels.map((level, index) => (
              <Card key={index} className="bg-[#1A2332] border-[#2D3F54]">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <Badge className={`${level.color} font-semibold`}>
                      {level.level}
                    </Badge>
                  </div>
                  <CardDescription className="text-[#A0B1C0] mt-2">
                    {level.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-xs text-[#6B7B8C] uppercase tracking-wide mb-1">Examples</p>
                    <p className="text-sm text-[#E8EEF2]">{level.examples}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#6B7B8C] uppercase tracking-wide mb-1">Security Controls</p>
                    <p className="text-sm text-[#64FFDA]">{level.controls}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-6 border-b border-[#2D3F54] bg-[#1A2332]/30">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12">
            <Badge className="mb-4 bg-[#17B8A6]/20 text-[#64FFDA] border-[#17B8A6]/30 text-xs uppercase tracking-wide">
              Control Framework
            </Badge>
            <h2 className="text-3xl font-bold text-[#E8EEF2] mb-4" data-testid="text-controls-title">
              Security Controls Summary
            </h2>
            <p className="text-[#A0B1C0] max-w-2xl">
              Comprehensive security controls mapped to SOC 2 Trust Service Criteria and ISO 27001 Annex A.
            </p>
          </div>
          <Card className="bg-[#1A2332] border-[#2D3F54]">
            <Table>
              <TableHeader>
                <TableRow className="border-[#2D3F54] hover:bg-transparent">
                  <TableHead className="text-[#A0B1C0] text-xs uppercase tracking-wide">Control</TableHead>
                  <TableHead className="text-[#A0B1C0] text-xs uppercase tracking-wide">Implementation</TableHead>
                  <TableHead className="text-[#A0B1C0] text-xs uppercase tracking-wide">Status</TableHead>
                  <TableHead className="text-[#A0B1C0] text-xs uppercase tracking-wide">Evidence</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {securityControls.map((control, index) => (
                  <TableRow key={index} className="border-[#2D3F54] hover:bg-[#243447]">
                    <TableCell className="font-medium text-[#E8EEF2]">{control.control}</TableCell>
                    <TableCell className="text-[#A0B1C0]">{control.implementation}</TableCell>
                    <TableCell>
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/30 gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        {control.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-[#6B7B8C]">{control.evidence}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      </section>

      <section className="py-16 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-[#E8EEF2] mb-4">
            Questions About Our Security Architecture?
          </h2>
          <p className="text-[#A0B1C0] mb-8">
            Our security team is available to discuss architecture details and provide additional documentation for your due diligence process.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button className="bg-[#17B8A6] hover:bg-[#159488] text-white" data-testid="button-request-demo" asChild>
              <Link href="/request-demo">
                Request Security Review
              </Link>
            </Button>
            <Button variant="outline" className="border-[#17B8A6]/50 text-[#64FFDA] hover:bg-[#17B8A6]/10" data-testid="button-security-posture" asChild>
              <Link href="/security-posture">
                View Security Posture
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
