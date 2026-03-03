import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  Shield,
  CheckCircle2,
  Sparkles,
  FileCheck,
  AlertTriangle,
  Lock,
  Zap,
  Network,
  TrendingUp,
  BookOpen,
  Hexagon,
  ArrowRight,
  Globe,
  Building2,
  Scale,
  Eye,
  Coins,
  Clock,
  Mail,
} from "lucide-react";
import { Link } from "wouter";
import { DuskNetworkStatusBoth } from "@/components/integrations/DuskNetworkStatus";

export default function DuskCompliance() {
  return (
    <PublicLayout breadcrumbs={[{ label: "Platform", href: "/product" }, { label: "Dusk Compliance" }]}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8" data-testid="dusk-compliance-page">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-lg border bg-gradient-to-br from-violet-500/10 via-purple-500/10 to-indigo-500/10 p-8" data-testid="section-hero">
          <div className="absolute inset-0 bg-grid-white/5" />
          <div className="relative space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/20 border border-violet-500/30">
                <Hexagon className="h-8 w-8 text-violet-400" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent" data-testid="text-hero-title">
                  Compliance Infrastructure for Dusk Network
                </h1>
                <p className="text-lg text-muted-foreground mt-1" data-testid="text-hero-subtitle">
                  Enterprise-grade regulatory compliance for privacy-first institutional DeFi
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <Badge variant="outline" className="bg-violet-500/10 text-violet-400 border-violet-500/30" data-testid="badge-mica">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                MiCA Ready
              </Badge>
              <Badge variant="outline" className="bg-purple-500/10 text-purple-400 border-purple-500/30" data-testid="badge-dora">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                DORA Compliant
              </Badge>
              <Badge variant="outline" className="bg-indigo-500/10 text-indigo-400 border-indigo-500/30" data-testid="badge-npex">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                NPEX Compatible
              </Badge>
              <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/30" data-testid="badge-zk">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Zero-Knowledge Ready
              </Badge>
            </div>

            <p className="text-sm text-muted-foreground max-w-3xl pt-2">
              Halogate provides the comprehensive compliance infrastructure that Dusk Network developers
              and institutions need to build privacy-preserving, regulatory-compliant DeFi applications
              for tokenized securities and real-world assets.
            </p>
            
            <div className="flex flex-wrap gap-3 pt-4">
              <Button size="lg" className="bg-violet-600 hover:bg-violet-700" asChild data-testid="button-request-demo">
                <Link href="/request-demo?source=dusk-compliance">
                  <Mail className="h-4 w-4 mr-2" />
                  Request Demo
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild data-testid="button-integration-info">
                <Link href="/dusk-partnership">
                  Integration Details
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </div>

      {/* Live Network Connection Status - Cryptographic Proof */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-violet-500" />
          <h2 className="text-xl font-semibold">Live Network Connection</h2>
          <Badge variant="outline" className="text-xs border-green-500/50 text-green-400">
            Cryptographic Proof
          </Badge>
        </div>
        <DuskNetworkStatusBoth />
      </div>

      {/* Perfect Alignment Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-violet-500" />
            <CardTitle>Built for Dusk's Compliance-First Vision</CardTitle>
          </div>
          <CardDescription>
            Every feature aligned with Dusk Network's institutional-grade architecture
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg border bg-muted/30">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-violet-500/10 mt-1">
                  <Building2 className="h-5 w-5 text-violet-500" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">NPEX Integration Support</h3>
                  <p className="text-sm text-muted-foreground">
                    Automated compliance workflows for tokenized securities on NPEX's regulated
                    exchange. MTF, ECSP, and broker dealer license requirements covered.
                  </p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    <Badge variant="secondary" className="text-xs">MTF Compliance</Badge>
                    <Badge variant="secondary" className="text-xs">Securities Transfer Rules</Badge>
                    <Badge variant="secondary" className="text-xs">MiFID II Reporting</Badge>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg border bg-muted/30">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-purple-500/10 mt-1">
                  <Scale className="h-5 w-5 text-purple-500" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">MiCA Authorization Readiness</h3>
                  <p className="text-sm text-muted-foreground">
                    Complete MiCA compliance workflows for Dusk Pay and ecosystem participants.
                    Automated authorization readiness checks and documentation.
                  </p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    <Badge variant="secondary" className="text-xs">Crypto Asset Licensing</Badge>
                    <Badge variant="secondary" className="text-xs">GDPR Integration</Badge>
                    <Badge variant="secondary" className="text-xs">Risk Assessment</Badge>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg border bg-muted/30">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-indigo-500/10 mt-1">
                  <Network className="h-5 w-5 text-indigo-500" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Cross-Chain Travel Rule</h3>
                  <p className="text-sm text-muted-foreground">
                    Support for Dusk's Chainlink CCIP integration. VASP discovery, IVMS101 messaging,
                    and counterparty screening for cross-chain asset transfers.
                  </p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    <Badge variant="secondary" className="text-xs">VASP Messaging</Badge>
                    <Badge variant="secondary" className="text-xs">Multi-Protocol</Badge>
                    <Badge variant="secondary" className="text-xs">Transaction Screening</Badge>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg border bg-muted/30">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-blue-500/10 mt-1">
                  <Lock className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Privacy-Preserving Compliance</h3>
                  <p className="text-sm text-muted-foreground">
                    Crypto-shredding and privacy-first architecture that complements Dusk's
                    zero-knowledge proofs and Citadel identity system.
                  </p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    <Badge variant="secondary" className="text-xs">Crypto-Shredding</Badge>
                    <Badge variant="secondary" className="text-xs">GDPR Compliant</Badge>
                    <Badge variant="secondary" className="text-xs">ZK Compatible</Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* RWA & Tokenized Securities */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Coins className="h-5 w-5 text-amber-500" />
            <CardTitle>Real-World Assets & Tokenized Securities</CardTitle>
          </div>
          <CardDescription>
            Comprehensive compliance for institutional-grade asset tokenization
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <FileCheck className="h-4 w-4 text-green-500" />
                <span className="font-medium text-sm">Smart Contract Audit Prep</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Automated security vulnerability detection and privacy impact scanning for DuskEVM contracts
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-blue-500" />
                <span className="font-medium text-sm">Stablecoin Reserve Attestation</span>
              </div>
              <p className="text-sm text-muted-foreground">
                SHA-256 Merkle trees with on-chain publishing for Dusk Pay and stablecoin compliance
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-violet-500" />
                <span className="font-medium text-sm">Investor Accreditation</span>
              </div>
              <p className="text-sm text-muted-foreground">
                KYC/AML workflows with Citadel-compatible anonymous verification support
              </p>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-amber-500/5 border border-amber-500/20">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5" />
              <div>
                <h4 className="font-medium text-sm mb-1">Perfect for NPEX's €300M+ Securities Platform</h4>
                <p className="text-sm text-muted-foreground">
                  Every tokenized security on Dusk requires: transfer restrictions, investor verification,
                  regulatory reporting, audit trails, and incident response. Halogate automates all of this
                  with real-time compliance monitoring.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* DORA Resilience */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-orange-500" />
            <CardTitle>DORA Resilience Assessment</CardTitle>
          </div>
          <CardDescription>
            ICT risk management for Dusk Network infrastructure operators
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <p className="font-medium text-sm">ICT Risk Register & Incident Response Testing</p>
                <p className="text-sm text-muted-foreground">
                  Automated resilience assessments for node operators, validators, and infrastructure providers
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <p className="font-medium text-sm">Breach Sentinel & Control Drift Monitoring</p>
                <p className="text-sm text-muted-foreground">
                  AI-powered monitoring for bridge incidents, RPC failures, and security events
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <p className="font-medium text-sm">Third-Party Risk Management</p>
                <p className="text-sm text-muted-foreground">
                  Vendor assessment for Chainlink oracles, custody providers, and infrastructure dependencies
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Developer Ecosystem */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-cyan-500" />
            <CardTitle>DuskEVM Developer Experience</CardTitle>
          </div>
          <CardDescription>
            Turnkey compliance for every dApp built on Dusk Network
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg border bg-muted/30">
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-cyan-500" />
                Express Mode Onboarding
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                Automated privacy program generation with smart defaults for DeFi protocols,
                NFT marketplaces, and tokenized asset platforms.
              </p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>Setup compliance in &lt;30 minutes</span>
              </div>
            </div>

            <div className="p-4 rounded-lg border bg-muted/30">
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <Shield className="h-4 w-4 text-green-500" />
                270+ Policy Templates
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                Pre-built policies for financial services, crypto exchanges, DeFi protocols,
                and tokenized securities platforms.
              </p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <FileCheck className="h-3 w-3" />
                <span>5-level document hierarchy</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold mb-1">Ecosystem Integration Opportunity</h4>
                <p className="text-sm text-muted-foreground">
                  Embed Halogate compliance into Dusk developer docs and tooling
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-cyan-500" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Real-Time Monitoring */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-500" />
            <CardTitle>Real-Time Compliance Monitoring</CardTitle>
          </div>
          <CardDescription>
            Continuous compliance scoring and automated alerts for Dusk ecosystem
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center p-4 rounded-lg border bg-muted/30">
              <div className="text-3xl font-bold text-violet-500">1,390</div>
              <div className="text-sm text-muted-foreground mt-1">Compliance Controls</div>
              <div className="text-xs text-muted-foreground mt-1">Across 18 frameworks</div>
            </div>
            <div className="text-center p-4 rounded-lg border bg-muted/30">
              <div className="text-3xl font-bold text-purple-500">35+</div>
              <div className="text-sm text-muted-foreground mt-1">Blockchain Integrations</div>
              <div className="text-xs text-muted-foreground mt-1">Including Dusk Network</div>
            </div>
            <div className="text-center p-4 rounded-lg border bg-muted/30">
              <div className="text-3xl font-bold text-indigo-500">6</div>
              <div className="text-sm text-muted-foreground mt-1">Travel Rule Providers</div>
              <div className="text-xs text-muted-foreground mt-1">Multi-protocol support</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* CTA Section */}
      <Card className="border-violet-500/30 bg-gradient-to-br from-violet-500/5 to-purple-500/5">
        <CardContent className="p-8">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <h3 className="text-xl font-bold">Ready to build compliant DeFi on Dusk?</h3>
              <p className="text-muted-foreground max-w-xl">
                Get started with Halogate's comprehensive compliance infrastructure for Dusk Network.
              </p>
            </div>
            <div className="flex gap-3">
              <Button size="lg" className="bg-violet-600 hover:bg-violet-700" asChild data-testid="button-get-started">
                <Link href="/request-demo?source=dusk-compliance">
                  Get Started
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild data-testid="button-integration-details-cta">
                <Link href="/dusk-partnership">
                  Integration Details
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      </div>
    </PublicLayout>
  );
}
