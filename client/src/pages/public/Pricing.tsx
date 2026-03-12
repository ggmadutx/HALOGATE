import { useState, useEffect, Fragment } from "react";
import { initializePaddle, Paddle } from '@paddle/paddle-js';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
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
import {
  ArrowLeft,
  ArrowRight,
  Check,
  X,
  Shield,
  Building2,
  Rocket,
  Crown,
  Zap,
  Users,
  Headphones,
  Wallet,
  Landmark,
  Globe,
  Sparkles,
  Calendar,
  Lock,
  FileCheck,
  Link2,
  Database,
} from "lucide-react";
import { SiBitcoin, SiEthereum } from "react-icons/si";

interface PricingTier {
  id: string;
  name: string;
  description: string;
  annualPrice: number;
  annualDisplay: string;
  icon: typeof Rocket;
  popular: boolean;
  track: "traditional" | "blockchain";
  target: string;
  supportLevel: string;
  cta: string;
  ctaLink: string;
  paddlePriceId?: string;
  caps: {
    users: string;
    regulations: string;
    dsars: string;
    integrations: string;
    aiQueries: string;
    chains?: string;
    wallets?: string;
  };
  features: string[];
  isCustom?: boolean;
}

const traditionalTiers: PricingTier[] = [
  {
    id: "starter",
    name: "Essentials",
    description: "Your first compliance certification, fully automated. Audit-ready in weeks, not months.",
    annualPrice: 20000,
    annualDisplay: "$20,000",
    icon: Rocket,
    popular: false,
    track: "traditional",
    target: "Seed/Series A, 10–50 employees",
    supportLevel: "In-app chat + email · 3 business days · Mon–Fri 9am–6pm CST",
    cta: "Book Demo",
    ctaLink: "/consultation?tier=essentials",
    caps: {
      users: "Up to 10",
      regulations: "1 framework",
      dsars: "50/year",
      integrations: "10",
      aiQueries: "500/month",
    },
    features: [
      "1 framework — SOC 2, GDPR, HIPAA, ISO 27001, or CCPA (your choice)",
      "Full control library with automated evidence collection",
      "Policy template library with lifecycle management and version history",
      "Risk register and compliance task tracking",
      "DSAR intake, SLA tracking, and multi-jurisdiction response templates",
      "Compliance readiness scoring with gap visibility",
      "Audit trail and evidence library",
      "Self-guided onboarding with video walkthroughs and knowledge base",
      "In-app chat and email support — 3 business day response, Mon–Fri 9am–6pm CST",
    ],
  },
  {
    id: "professional",
    name: "Professional",
    description: "Replace your DSAR tracker, vendor spreadsheet, and compliance checklist with one automated program.",
    annualPrice: 54000,
    annualDisplay: "$54,000",
    icon: Shield,
    popular: false,
    track: "traditional",
    target: "Series A/B, 50–150 employees",
    supportLevel: "Guided onboarding + email · 1 business day · Mon–Fri 9am–6pm CST",
    cta: "Book Demo",
    ctaLink: "/consultation?tier=professional",
    caps: {
      users: "Up to 25",
      regulations: "3 frameworks",
      dsars: "Unlimited",
      integrations: "15",
      aiQueries: "1,500/month",
    },
    features: [
      "Everything in Essentials, plus:",
      "3 frameworks — any combination from the full library",
      "Full DSAR workflow — multi-jurisdiction SLA, automated notifications, redaction",
      "Vendor risk management — onboarding, questionnaires, risk scoring (up to 15 vendors)",
      "Cross-framework gap analysis",
      "Policy acceptance workflows — employee sign-off, tracked and auditable",
      "Training program management with completion tracking",
      "Incident response tracking and breach notification workflows",
      "Regulatory change monitoring for all active frameworks",
      "Guided onboarding — 3 structured setup calls (kickoff, config review, go-live)",
      "Email and chat support — 1 business day response, Mon–Fri 9am–6pm CST",
    ],
  },
  {
    id: "business",
    name: "Business",
    description: "The platform that replaces a $150K+ stack of point solutions. AI runs your evidence. You run your business.",
    annualPrice: 108000,
    annualDisplay: "$108,000",
    icon: Building2,
    popular: true,
    track: "traditional",
    target: "Series B+, 150–500 employees",
    supportLevel: "Named account manager · Same-day response · Mon–Fri 9am–6pm CST",
    cta: "Book Demo",
    ctaLink: "/consultation?tier=business",
    caps: {
      users: "Up to 100",
      regulations: "All 75+ frameworks",
      dsars: "Unlimited",
      integrations: "50",
      aiQueries: "10,000/month",
    },
    features: [
      "Everything in Professional, plus:",
      "All 75+ frameworks — GDPR, SOC 2, ISO 27001, HIPAA, PCI DSS, NIST, and more",
      "AI compliance recommendations — gap remediation and control implementation guidance",
      "Automated evidence collection — workflow-driven and continuous, not manual uploads",
      "DSAR automation — AI-powered PII detection, automated redaction, crypto shredding",
      "Vendor risk — full lifecycle, continuous monitoring, unlimited vendors, DPA management",
      "Audit preparation suite — readiness scoring, pre-flight checks, auditor workspaces, evidence packaging",
      "BCDR planning, testing records, and continuity evidence",
      "API access + SSO/SAML",
      "OCC Charter Module eligible (add-on)",
      "Named account manager, monthly 30-min check-in, same-day response Mon–Fri 9am–6pm CST",
      "Critical incident escalation — 4-hour response during business hours for platform or audit emergencies",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Autonomous compliance at scale. Your team governs the program — agents run it.",
    annualPrice: 216000,
    annualDisplay: "$216,000+",
    icon: Crown,
    popular: false,
    track: "traditional",
    target: "Mid-market to Enterprise, 500+ employees",
    supportLevel: "Dedicated CSM · Slack channel · Quarterly reviews · After-hours critical line",
    cta: "Contact Sales",
    ctaLink: "/consultation?tier=enterprise",
    caps: {
      users: "Unlimited",
      regulations: "All 75+ frameworks",
      dsars: "Unlimited",
      integrations: "Unlimited",
      aiQueries: "Unlimited",
    },
    features: [
      "Everything in Business, plus:",
      "Predictive analytics — control failure forecasting, risk prediction, audit readiness scoring",
      "Autonomous compliance agents — continuous evidence collection, gap remediation, and monitoring",
      "Zero-knowledge proof support — compliance attestations without revealing underlying data",
      "Multi-entity governance — separate programs per entity with unified executive reporting",
      "Custom integrations and unlimited API",
      "White-glove onboarding — dedicated 6-week implementation program",
      "OCC Charter Module eligible (add-on)",
      "Dedicated customer success manager (single named contact)",
      "Direct Slack or Teams channel with the Halogate team",
      "Quarterly strategic reviews — program health, roadmap, upcoming audits",
      "Guaranteed same-day response Mon–Fri 9am–6pm CST",
      "After-hours critical incident line — platform outages, security events, live audit emergencies",
    ],
  },
];

const blockchainTiers: PricingTier[] = [
  {
    id: "protocol",
    name: "Protocol",
    description: "Everything a DeFi protocol needs to operate under MiCA — without assembling three separate tools.",
    annualPrice: 75000,
    annualDisplay: "$75,000",
    icon: Wallet,
    popular: false,
    track: "traditional",
    target: "DeFi protocols, NFT platforms, DAOs",
    supportLevel: "Guided onboarding + email · 1 business day · Mon–Fri 9am–6pm CST",
    cta: "Book Demo",
    ctaLink: "/consultation?tier=protocol",
    caps: {
      users: "Up to 25",
      regulations: "All + blockchain frameworks",
      dsars: "Unlimited",
      integrations: "25 (incl. blockchain)",
      aiQueries: "3,000/month",
      chains: "5 chains",
      wallets: "1,000 wallets",
    },
    features: [
      "All Professional features, plus:",
      "MiCA readiness pathway with NCA Passport tracker",
      "DORA awareness framework",
      "Travel Rule — IVMS101 format, VASP directory, transaction monitoring",
      "Wallet address inventory and compliance tracking",
      "Chainalysis, Elliptic, and TRM Labs integration",
      "VASP registration guidance and blockchain regulatory calendar",
      "Guided onboarding — 3 structured setup calls (kickoff, config review, go-live)",
      "Email and chat support — 1 business day response, Mon–Fri 9am–6pm CST",
    ],
  },
  {
    id: "exchange",
    name: "Exchange",
    description: "The only platform that handles your MiCA examination and SOC 2 audit in a single evidence chain.",
    annualPrice: 150000,
    annualDisplay: "$150,000",
    icon: Zap,
    popular: true,
    track: "traditional",
    target: "Regional exchanges, major protocols",
    supportLevel: "Named account manager · Same-day response · Mon–Fri 9am–6pm CST",
    cta: "Book Demo",
    ctaLink: "/consultation?tier=exchange",
    caps: {
      users: "Up to 75",
      regulations: "All + blockchain frameworks",
      dsars: "Unlimited",
      integrations: "75 (incl. blockchain)",
      aiQueries: "15,000/month",
      chains: "15 chains",
      wallets: "10,000 wallets",
    },
    features: [
      "All Protocol features, plus:",
      "Full MiCA compliance + DORA operational resilience workflows",
      "Travel Rule — 6 providers: Notabene, TRISA, Sygna, Veriscope, 21 Analytics, Sumsub",
      "On-chain attestation and Bitcoin/Ethereum evidence anchoring",
      "Chain Evidence Mesh — cryptographically verifiable audit trails across 15 networks",
      "AI compliance recommendations and automated evidence collection",
      "AML/KYC workflow coordination and stablecoin reserve monitoring",
      "Smart contract audit tracking",
      "Named account manager, monthly 30-min check-in, same-day response Mon–Fri 9am–6pm CST",
      "Critical incident escalation — 4-hour response during business hours",
    ],
  },
  {
    id: "global",
    name: "Global",
    description: "Autonomous blockchain compliance at institutional scale. Built for exchanges that can't afford gaps.",
    annualPrice: 300000,
    annualDisplay: "$300,000+",
    icon: Globe,
    popular: false,
    track: "traditional",
    target: "Top-tier exchanges, global platforms",
    supportLevel: "Dedicated CSM · Slack channel · Quarterly reviews · After-hours critical line",
    cta: "Contact Sales",
    ctaLink: "/consultation?tier=global",
    caps: {
      users: "Unlimited",
      regulations: "All 75+ frameworks",
      dsars: "Unlimited",
      integrations: "Unlimited",
      aiQueries: "Unlimited",
      chains: "30+ chains",
      wallets: "Unlimited",
    },
    features: [
      "All Exchange features, plus:",
      "Zero-knowledge compliance proofs — attest to regulators without revealing underlying data",
      "Autonomous blockchain compliance agents — continuous monitoring across 30+ networks",
      "Predictive risk analytics — control failure forecasting and audit readiness scoring",
      "Multi-jurisdiction VASP licensing and sovereign regulatory reporting (CARF)",
      "GENIUS Act compliance and DAO governance frameworks",
      "Multi-entity governance with unified executive reporting",
      "Dedicated customer success manager (single named contact)",
      "Direct Slack or Teams channel with the Halogate team",
      "Quarterly strategic reviews — program health, roadmap, upcoming regulatory changes",
      "Guaranteed same-day response Mon–Fri 9am–6pm CST",
      "After-hours critical incident line — platform outages, security events, live regulatory emergencies",
    ],
  },
];

// OCC module is an add-on, not a separate tier — surfaced as a callout below traditional cards

const comparisonFeatures = [
  { 
    category: "Core Compliance",
    features: [
      { name: "Controls Library", starter: "200+", professional: "500+", business: "1,200+", enterprise: "Full", protocol: "800+", exchange: "1,500+", global: "Full" },
      { name: "Frameworks Supported", starter: "5", professional: "15", business: "40+", enterprise: "All 75", protocol: "25", exchange: "50+", global: "All 75" },
      { name: "Policy Generation", starter: true, professional: true, business: true, enterprise: true, protocol: true, exchange: true, global: true },
      { name: "Gap Analysis", starter: "Basic", professional: true, business: true, enterprise: true, protocol: true, exchange: true, global: true },
      { name: "Risk Assessment", starter: "Basic", professional: "Standard", business: "Advanced", enterprise: "Enterprise", protocol: "Advanced", exchange: "Enterprise", global: "Enterprise" },
      { name: "Audit Trail", starter: "Basic", professional: true, business: true, enterprise: true, protocol: true, exchange: true, global: true },
    ]
  },
  {
    category: "DSAR & Privacy",
    features: [
      { name: "DSAR Workflow", starter: false, professional: "Basic", business: "Full", enterprise: "Full", protocol: "Basic", exchange: "Full", global: "Full" },
      { name: "Consent Management", starter: false, professional: "Basic", business: "Advanced", enterprise: "Enterprise", protocol: "Basic", exchange: "Advanced", global: "Enterprise" },
      { name: "Response Templates", starter: false, professional: true, business: true, enterprise: true, protocol: true, exchange: true, global: true },
      { name: "SLA Tracking", starter: false, professional: true, business: true, enterprise: true, protocol: true, exchange: true, global: true },
      { name: "Data Discovery", starter: false, professional: "Basic", business: "Advanced", enterprise: "Enterprise", protocol: "Advanced", exchange: "Enterprise", global: "Enterprise" },
    ]
  },
  {
    category: "Vendor Risk Management",
    features: [
      { name: "Vendor Assessments", starter: false, professional: "10/yr", business: "50/yr", enterprise: "Unlimited", protocol: "25/yr", exchange: "100/yr", global: "Unlimited" },
      { name: "Risk Scoring", starter: false, professional: true, business: true, enterprise: true, protocol: true, exchange: true, global: true },
      { name: "Questionnaire Library", starter: false, professional: "Basic", business: "Full", enterprise: "Custom", protocol: "Full", exchange: "Full", global: "Custom" },
      { name: "Continuous Monitoring", starter: false, professional: false, business: true, enterprise: true, protocol: false, exchange: true, global: true },
    ]
  },
  {
    category: "Blockchain Regulatory",
    features: [
      { name: "MiCA Compliance", starter: false, professional: false, business: false, enterprise: false, protocol: "Core", exchange: "Full", global: "Full + API" },
      { name: "DORA Compliance", starter: false, professional: false, business: false, enterprise: false, protocol: "Basic", exchange: "Full", global: "Full" },
      { name: "Travel Rule", starter: false, professional: false, business: false, enterprise: false, protocol: "Basic", exchange: "Full", global: "Full + API" },
      { name: "VASP Registration", starter: false, professional: false, business: false, enterprise: false, protocol: "Guidance", exchange: "Assisted", global: "Full Support" },
    ]
  },
  {
    category: "Blockchain Technical",
    features: [
      { name: "Chain Evidence Mesh", starter: false, professional: false, business: false, enterprise: false, protocol: "5 chains", exchange: "15 chains", global: "30+ chains" },
      { name: "Wallet Compliance", starter: false, professional: false, business: false, enterprise: false, protocol: "1,000", exchange: "10,000", global: "Unlimited" },
      { name: "Smart Contract Security", starter: false, professional: false, business: false, enterprise: false, protocol: "Basic", exchange: "Advanced", global: "Enterprise" },
      { name: "On-Chain Attestations", starter: false, professional: false, business: false, enterprise: false, protocol: false, exchange: "Preview", global: true },
    ]
  },
  {
    category: "Support & Services",
    features: [
      { name: "Onboarding", starter: "Self-service", professional: "Assisted", business: "Guided", enterprise: "White-glove", protocol: "Assisted", exchange: "Guided", global: "White-glove" },
      { name: "Success Manager", starter: false, professional: false, business: "Shared", enterprise: "Dedicated", protocol: false, exchange: "Shared", global: "Dedicated" },
      { name: "Review Calls", starter: false, professional: false, business: "Annual", enterprise: "Quarterly", protocol: false, exchange: "Annual", global: "Quarterly" },
      { name: "SSO/SAML", starter: false, professional: false, business: true, enterprise: true, protocol: false, exchange: true, global: true },
    ]
  },
];

const faqData = [
  {
    question: "Why are there two pricing tracks?",
    answer: "The Traditional track serves fintechs, enterprises, and regulated industries needing GDPR, SOC 2, ISO 27001, and HIPAA compliance. The Blockchain track includes all Traditional features PLUS blockchain-specific capabilities: MiCA, DORA, Travel Rule, and Chain Evidence Mesh. Banks entering digital asset custody can add the OCC Charter Module to any Business or Enterprise plan.",
  },
  {
    question: "Why doesn't Halogate show monthly pricing?",
    answer: "Enterprise compliance platforms work on annual contracts. This allows us to provide dedicated onboarding, committed SLAs, and strategic partnership rather than transactional service. Annual commitments also ensure continuity for audit cycles and regulatory deadlines.",
  },
  {
    question: "Can I get a trial or proof of concept?",
    answer: "Yes. We offer a 14-day guided proof-of-concept with your actual data and workflows. Our team works with you to demonstrate value before you commit. Book a demo to get started.",
  },
  {
    question: "Do Blockchain tiers include traditional compliance?",
    answer: "Yes! Blockchain tiers include ALL traditional compliance features plus blockchain-specific capabilities. Protocol includes Professional-level features, Exchange includes Business-level, and Global includes full Enterprise features. No separate subscriptions needed.",
  },
  {
    question: "How do you handle GDPR on blockchains?",
    answer: "We provide proprietary data governance technology that enables GDPR compliance on immutable blockchains. This includes advanced encryption, verifiable deletion workflows, and audit-ready documentation. Available in Exchange tier and above.",
  },
  {
    question: "What is Chain Evidence Mesh?",
    answer: "Chain Evidence Mesh provides cryptographically verifiable compliance telemetry across multiple blockchains. It creates tamper-proof audit trails that regulators can independently verify. Essential for MiCA compliance and audit defense.",
  },
  {
    question: "How does Halogate compare to Vanta or Drata?",
    answer: "We offer competitive pricing with broader framework coverage. While Vanta and Drata focus primarily on SOC 2, we cover 75+ frameworks including GDPR, HIPAA, and emerging regulations. Key difference: Vendor Risk Management and full DSAR automation are included in our pricing—competitors typically sell these as separate add-ons. Our Business tier provides unified coverage that would require multiple point solutions to replicate.",
  },
  {
    question: "Do you offer startup discounts?",
    answer: "Yes. Our Startup Program offers 50% off the first year for qualifying early-stage companies. Application required. We're looking for innovative companies we can grow with.",
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept wire transfer and ACH for all tiers. Blockchain customers can also pay via USDC/USDT stablecoins on Ethereum, Polygon, or Arbitrum. We don't use credit card processors to avoid crypto-industry friction.",
  },
  {
    question: "How long is implementation?",
    answer: "Most customers are live within 2-4 weeks. Enterprise deployments with complex integrations may take 6-8 weeks. We provide onboarding support appropriate to your tier.",
  },
  {
    question: "Do you offer OCC digital asset custody compliance?",
    answer: "Yes, as an add-on module to Business or Enterprise plans (+$75,000/yr). The OCC Charter Module adds 127 controls across 8 domains mapped to OCC Interpretive Letters 1170-1188, examination readiness workflows, policy templates, an examiner portal, and board reporting. A one-time Charter Readiness Assessment ($45,000) is also available for institutions that want a gap analysis before committing to an ongoing program. Contact sales to discuss.",
  },
  {
    question: "What are your support hours?",
    answer: "Halogate operates Monday through Friday, 9am–6pm Central Standard Time. All tiers include in-app chat and email support within those hours. Business and Exchange tiers include a named account manager with same-day response. Enterprise and Global tiers add a dedicated CSM, a direct Slack or Teams channel, and an after-hours critical incident line for genuine emergencies — platform outages, active security incidents, or live regulatory examinations. We believe in honest availability over overpromised 24/7 coverage.",
  },
  {
    question: "Is Halogate a law firm, auditor, or consulting firm?",
    answer: "No. Halogate is a compliance automation platform. We provide the framework, templates, workflows, and evidence infrastructure your organization needs to demonstrate compliance. We do not provide legal advice, conduct audits, file regulatory applications, or make governance decisions on your behalf. For the OCC program specifically, we prepare you for examination — the OCC examines you. We recommend working with qualified legal counsel alongside the platform.",
  },
];

function TierCard({ tier, showBlockchainCaps = false, onPaddleCheckout }: { tier: PricingTier; showBlockchainCaps?: boolean; onPaddleCheckout?: (tier: string, priceId?: string) => void }) {
  const Icon = tier.icon;
  const hasPaddleCheckout = !!tier.paddlePriceId && !!onPaddleCheckout;

  return (
    <Card className={`relative flex flex-col h-full ${tier.popular ? 'border-primary shadow-lg' : ''}`}>
      {tier.popular && (
        <Badge className="absolute -top-3 left-1/2 -translate-x-1/2" variant="default">
          Most Popular
        </Badge>
      )}
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-lg bg-primary/10">
            <Icon className="h-5 w-5 text-primary" />
          </div>
          <CardTitle className="text-xl">{tier.name}</CardTitle>
        </div>
        <CardDescription className="text-sm min-h-[40px]">{tier.description}</CardDescription>
        <div className="mt-4">
          <div className="text-3xl font-bold">{tier.annualDisplay}</div>
          <div className="text-sm text-muted-foreground">per year</div>
        </div>
        <div className="text-xs text-muted-foreground mt-2">{tier.target}</div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <div className="space-y-4 flex-1">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Users</span>
              <span className="font-medium">{tier.caps.users}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Regulations</span>
              <span className="font-medium">{tier.caps.regulations}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">DSARs</span>
              <span className="font-medium">{tier.caps.dsars}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Integrations</span>
              <span className="font-medium">{tier.caps.integrations}</span>
            </div>
            {showBlockchainCaps && tier.caps.chains && (
              <>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Blockchains</span>
                  <span className="font-medium">{tier.caps.chains}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Wallets</span>
                  <span className="font-medium">{tier.caps.wallets}</span>
                </div>
              </>
            )}
          </div>
          
          <div className="border-t pt-4">
            <ul className="space-y-2">
              {tier.features.slice(0, 6).map((feature, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
              {tier.features.length > 6 && (
                <li className="text-sm text-muted-foreground pl-6">
                  + {tier.features.length - 6} more features
                </li>
              )}
            </ul>
          </div>
        </div>
        
        <div className="mt-6 pt-4 border-t">
          {hasPaddleCheckout ? (
            <Button 
              className="w-full" 
              variant={tier.popular ? "default" : "outline"}
              data-testid={`button-${tier.id}-cta`}
              onClick={() => onPaddleCheckout(tier.id, tier.paddlePriceId)}
            >
              {tier.cta}
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button 
              className="w-full" 
              variant={tier.popular ? "default" : "outline"}
              data-testid={`button-${tier.id}-cta`}
              asChild
            >
              <Link href={tier.ctaLink}>
                {tier.cta}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          )}
          <p className="text-xs text-muted-foreground text-center mt-2">
            {tier.supportLevel}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Pricing() {
  const [activeTrack, setActiveTrack] = useState<"traditional" | "blockchain">("traditional");
  const [paddle, setPaddle] = useState<Paddle>();
  const [priceMap, setPriceMap] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch('/api/billing/paddle-config')
      .then(r => r.json())
      .then(config => {
        if (config.priceMap) {
          setPriceMap(config.priceMap);
        }
        if (config.clientToken) {
          initializePaddle({
            environment: config.environment || 'sandbox',
            token: config.clientToken,
          }).then(p => { if (p) setPaddle(p); });
        }
      })
      .catch(() => {});
  }, []);

  const openPaddleCheckout = (tier: string, priceId?: string) => {
    if (!paddle || !priceId) {
      window.location.href = `/consultation?tier=${tier}`;
      return;
    }
    paddle.Checkout.open({
      items: [{ priceId, quantity: 1 }],
      settings: {
        displayMode: "overlay",
        theme: "dark",
        successUrl: `${window.location.origin}/settings/billing?success=true`,
      },
    });
  };

  const applyPriceMap = (tiers: PricingTier[]): PricingTier[] => {
    return tiers.map(tier => ({
      ...tier,
      paddlePriceId: priceMap[tier.id] || undefined,
    }));
  };

  useEffect(() => {
    document.title = "Pricing | Halogate - Enterprise Compliance Plans";

    const setMetaTag = (property: string, content: string, isProperty = true) => {
      const attr = isProperty ? 'property' : 'name';
      let meta = document.querySelector(`meta[${attr}="${property}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attr, property);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    setMetaTag('description', 'Transparent pricing for blockchain compliance. From startup to enterprise, get audit-ready with pre-built controls, automated evidence collection, and cryptographic proof.', false);
    setMetaTag('og:title', 'Pricing | Halogate - Enterprise Compliance Plans');
    setMetaTag('og:description', 'Transparent pricing for blockchain compliance. From startup to enterprise, get audit-ready with pre-built controls, automated evidence collection, and cryptographic proof.');
    setMetaTag('og:type', 'website');
    setMetaTag('og:url', 'https://halogate.io/pricing');
    setMetaTag('og:site_name', 'Halogate');
    setMetaTag('twitter:card', 'summary_large_image', false);
    setMetaTag('twitter:title', 'Pricing | Halogate - Enterprise Compliance Plans', false);
    setMetaTag('twitter:description', 'Transparent pricing for blockchain compliance. From startup to enterprise, get audit-ready with pre-built controls, automated evidence collection, and cryptographic proof.', false);

    return () => {
      document.title = 'Halogate';
    };
  }, []);

  const breadcrumbs = [
    { label: "Product" },
    { label: "Pricing" },
  ];

  return (
    <PublicLayout breadcrumbs={breadcrumbs}>
      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* Hero */}
        <div className="text-center mb-12">
          <Badge variant="outline" className="mb-4">Simple Pricing</Badge>
          <h1 className="text-4xl font-bold mb-4">
            Know what you'll pay. No surprises.
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Published pricing because you shouldn't need a sales call just to see if you can afford it.
          </p>
        </div>

        {/* Track Toggle */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex rounded-lg border p-1 bg-muted/50">
            <Button
              variant={activeTrack === "traditional" ? "default" : "ghost"}
              className="gap-2"
              onClick={() => setActiveTrack("traditional")}
              data-testid="button-traditional-track"
            >
              <Landmark className="h-4 w-4" />
              Traditional
            </Button>
            <Button
              variant={activeTrack === "blockchain" ? "default" : "ghost"}
              className="gap-2"
              onClick={() => setActiveTrack("blockchain")}
              data-testid="button-blockchain-track"
            >
              <SiBitcoin className="h-4 w-4" />
              Blockchain
            </Button>
          </div>
        </div>

        {/* Track Description */}
        <div className="text-center mb-8">
          {activeTrack === "traditional" ? (
            <div className="max-w-2xl mx-auto">
              <h2 className="text-2xl font-semibold mb-2">Compliance Core</h2>
              <p className="text-muted-foreground">
                For fintechs, healthcare, and enterprises. GDPR, CCPA, SOC 2, ISO 27001, HIPAA, PCI DSS. OCC Banking add-on available on Business and Enterprise.
              </p>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto">
              <h2 className="text-2xl font-semibold mb-2">Blockchain Track</h2>
              <p className="text-muted-foreground">
                For exchanges, DeFi protocols, DAOs, and blockchain businesses. Includes all traditional features plus MiCA, DORA, GENIUS Act, Travel Rule, and Chain Evidence Mesh.
              </p>
            </div>
          )}
        </div>

        {/* Piecemeal vs Unified Comparison - Traditional Track Only */}
        {activeTrack === "traditional" && (
          <Card className="mb-12 overflow-hidden border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
            <CardContent className="p-8">
              <div className="text-center mb-6">
                <Badge variant="outline" className="mb-3">
                  <Wallet className="h-3 w-3 mr-1" />
                  Stop Paying for Point Solutions
                </Badge>
                <h3 className="text-xl font-bold">Piecemeal Tools vs. Halogate Unified Platform</h3>
                <p className="text-sm text-muted-foreground mt-2">VRM and DSAR automation included—competitors typically sell separately</p>
              </div>
              <div className="grid md:grid-cols-2 gap-8">
                {/* Piecemeal Column */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-4">
                    <X className="h-5 w-5 text-destructive" />
                    <span className="font-semibold text-destructive">Piecemeal Approach</span>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 rounded-lg bg-destructive/5 border border-destructive/20">
                      <span className="text-sm">SOC 2 / Compliance Tool</span>
                      <span className="text-muted-foreground text-sm">Base cost</span>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded-lg bg-destructive/5 border border-destructive/20">
                      <span className="text-sm">Vendor Risk Management</span>
                      <span className="text-muted-foreground text-sm">+ Add-on</span>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded-lg bg-destructive/5 border border-destructive/20">
                      <span className="text-sm">DSAR / Privacy Automation</span>
                      <span className="text-muted-foreground text-sm">+ Add-on</span>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded-lg bg-destructive/5 border border-destructive/20">
                      <span className="text-sm">Additional Frameworks</span>
                      <span className="text-muted-foreground text-sm">+ Add-on</span>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded-lg bg-destructive/10 border border-destructive/30">
                      <span className="font-semibold">Result</span>
                      <span className="font-semibold text-destructive">Costs add up fast</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">+ Integration headaches, multiple logins, data silos</p>
                </div>
                
                {/* Halogate Column */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-4">
                    <Check className="h-5 w-5 text-primary" />
                    <span className="font-semibold text-primary">Halogate Unified</span>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 rounded-lg bg-primary/5 border border-primary/20">
                      <span className="text-sm">65+ Frameworks (SOC 2, GDPR, HIPAA...)</span>
                      <span className="text-primary font-medium">Included</span>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded-lg bg-primary/5 border border-primary/20">
                      <span className="text-sm">Vendor Risk Management</span>
                      <span className="text-primary font-medium">Included</span>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded-lg bg-primary/5 border border-primary/20">
                      <span className="text-sm">Full DSAR Automation</span>
                      <span className="text-primary font-medium">Included</span>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded-lg bg-primary/5 border border-primary/20">
                      <span className="text-sm">Cryptographic Audit Proof</span>
                      <span className="text-primary font-medium">Included</span>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded-lg bg-primary/10 border border-primary/30">
                      <span className="font-semibold">Halogate Business</span>
                      <span className="font-mono font-bold text-primary">$108,000/yr</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">One platform, one login, unified data, cryptographic proof</p>
                </div>
              </div>
              <div className="mt-6 text-center">
                <p className="text-sm font-medium text-primary">All-inclusive pricing—no surprise add-on fees</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {applyPriceMap(activeTrack === "traditional" ? traditionalTiers : blockchainTiers).map((tier) => (
            <TierCard
              key={tier.id}
              tier={tier}
              showBlockchainCaps={activeTrack === "blockchain"}
              onPaddleCheckout={paddle ? openPaddleCheckout : undefined}
            />
          ))}
        </div>

        {/* OCC Add-On Callout — Traditional Track Only */}
        {activeTrack === "traditional" && (
          <Card className="mb-16 border-indigo-500/20 bg-gradient-to-r from-indigo-500/5 to-transparent">
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row gap-8 items-start">
                <div className="flex-1">
                  <Badge variant="outline" className="mb-3">
                    <Landmark className="h-3 w-3 mr-1" />
                    OCC Banking Add-On
                  </Badge>
                  <h3 className="text-xl font-bold mb-2">Entering Digital Asset Custody?</h3>
                  <p className="text-muted-foreground mb-4">
                    The OCC Charter Module adds examination readiness to any Business or Enterprise plan — 127 controls across 8 domains mapped to OCC Interpretive Letters 1170-1188. You keep everything in your base plan and get OCC compliance on top.
                  </p>
                  <ul className="space-y-2 mb-4">
                    <li className="flex items-center gap-2 text-sm"><Check className="h-4 w-4 text-primary shrink-0" />Examination readiness framework with 127 controls &amp; 65 procedures</li>
                    <li className="flex items-center gap-2 text-sm"><Check className="h-4 w-4 text-primary shrink-0" />Policy templates, evidence workflows, examiner portal</li>
                    <li className="flex items-center gap-2 text-sm"><Check className="h-4 w-4 text-primary shrink-0" />Unified evidence collection across all your compliance frameworks</li>
                    <li className="flex items-center gap-2 text-sm"><Check className="h-4 w-4 text-primary shrink-0" />Board reporting, regulatory change alerts, and audit trail</li>
                  </ul>
                  <p className="text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">Add-on: +$75,000/yr</span> on Business or Enterprise &nbsp;&bull;&nbsp; Charter Readiness Assessment: $45,000 one-time
                  </p>
                </div>
                <div className="flex-shrink-0 flex flex-col gap-3 pt-2">
                  <Button asChild data-testid="button-occ-addon-cta">
                    <Link href="/consultation?tier=occ-addon">
                      Talk to an Expert
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Link>
                  </Button>
                  <p className="text-xs text-muted-foreground text-center">Requires Business or Enterprise plan</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* What's Included */}
        <section className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold mb-2">What's Included in All Plans</h2>
            <p className="text-muted-foreground">Every Halogate plan includes these core capabilities</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Database className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold">Controls Library</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                2,000+ controls across 75+ frameworks. SOC 2, ISO 27001, GDPR, PCI DSS, NIST CSF, MiCA, DORA, and more.
              </p>
            </Card>
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-primary/10">
                  <FileCheck className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold">Policy Engine</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                AI-powered policy generation, gap analysis, and automated compliance program creation.
              </p>
            </Card>
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold">DSAR Management</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Full DSAR workflow with SLA tracking, response templates, and multi-jurisdiction support.
              </p>
            </Card>
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Shield className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold">Risk Assessment</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                AI-powered risk scoring, remediation tracking, and automated risk register management.
              </p>
            </Card>
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold">Audit Readiness</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Evidence collection, export capabilities, audit trails, and compliance calendar.
              </p>
            </Card>
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Link2 className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold">Integrations</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                170+ connectors for cloud, SaaS, and blockchain platforms. AWS, GCP, Azure, and more.
              </p>
            </Card>
          </div>
        </section>

        {/* Startup Program */}
        <section className="mb-16">
          <Card className="p-8 bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
            <div className="flex flex-col md:flex-row gap-8 items-center">
              <div className="flex-1">
                <Badge variant="outline" className="mb-4">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Startup Program
                </Badge>
                <h2 className="text-2xl font-bold mb-4">Building Something New?</h2>
                <p className="text-muted-foreground mb-6">
                  Early-stage companies in fintech, healthtech, blockchain, and other regulated industries may qualify for our Startup Program. Get enterprise-grade compliance at startup-friendly pricing.
                </p>
                <ul className="space-y-2 mb-6">
                  <li className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary" />
                    50% off your first year
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary" />
                    Full platform access
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary" />
                    Direct founder support
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary" />
                    Case study participation
                  </li>
                </ul>
                <p className="text-xs text-muted-foreground">
                  Available for both Traditional and Blockchain tracks. Application required.
                </p>
              </div>
              <div className="flex-shrink-0">
                <Button size="lg" data-testid="button-startup-apply" asChild>
                  <Link href="/consultation?startup=true">
                    Apply for Startup Program
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </div>
          </Card>
        </section>

        {/* Feature Comparison */}
        <section className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold mb-2">Feature Comparison</h2>
            <p className="text-muted-foreground">Detailed breakdown across tiers</p>
          </div>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[200px]">Feature</TableHead>
                    <TableHead className="text-center">Professional<br/><span className="text-xs font-normal text-muted-foreground">$54K/yr</span></TableHead>
                    <TableHead className="text-center">Business<br/><span className="text-xs font-normal text-muted-foreground">$108K/yr</span></TableHead>
                    <TableHead className="text-center">Enterprise<br/><span className="text-xs font-normal text-muted-foreground">$216K+/yr</span></TableHead>
                    <TableHead className="text-center border-l">Protocol<br/><span className="text-xs font-normal text-muted-foreground">$75K/yr</span></TableHead>
                    <TableHead className="text-center">Exchange<br/><span className="text-xs font-normal text-muted-foreground">$150K/yr</span></TableHead>
                    <TableHead className="text-center">Global<br/><span className="text-xs font-normal text-muted-foreground">$300K+/yr</span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {comparisonFeatures.map((category) => (
                    <Fragment key={category.category}>
                      <TableRow className="bg-muted/50">
                        <TableCell colSpan={7} className="font-semibold">
                          {category.category}
                        </TableCell>
                      </TableRow>
                      {category.features.map((feature) => (
                        <TableRow key={feature.name}>
                          <TableCell className="font-medium">{feature.name}</TableCell>
                          <TableCell className="text-center">
                            {typeof feature.professional === "boolean" ? (
                              feature.professional ? <Check className="h-4 w-4 text-primary mx-auto" /> : <X className="h-4 w-4 text-muted-foreground mx-auto" />
                            ) : feature.professional}
                          </TableCell>
                          <TableCell className="text-center">
                            {typeof feature.business === "boolean" ? (
                              feature.business ? <Check className="h-4 w-4 text-primary mx-auto" /> : <X className="h-4 w-4 text-muted-foreground mx-auto" />
                            ) : feature.business}
                          </TableCell>
                          <TableCell className="text-center">
                            {typeof feature.enterprise === "boolean" ? (
                              feature.enterprise ? <Check className="h-4 w-4 text-primary mx-auto" /> : <X className="h-4 w-4 text-muted-foreground mx-auto" />
                            ) : feature.enterprise}
                          </TableCell>
                          <TableCell className="text-center border-l">
                            {typeof feature.protocol === "boolean" ? (
                              feature.protocol ? <Check className="h-4 w-4 text-primary mx-auto" /> : <X className="h-4 w-4 text-muted-foreground mx-auto" />
                            ) : feature.protocol}
                          </TableCell>
                          <TableCell className="text-center">
                            {typeof feature.exchange === "boolean" ? (
                              feature.exchange ? <Check className="h-4 w-4 text-primary mx-auto" /> : <X className="h-4 w-4 text-muted-foreground mx-auto" />
                            ) : feature.exchange}
                          </TableCell>
                          <TableCell className="text-center">
                            {typeof feature.global === "boolean" ? (
                              feature.global ? <Check className="h-4 w-4 text-primary mx-auto" /> : <X className="h-4 w-4 text-muted-foreground mx-auto" />
                            ) : feature.global}
                          </TableCell>
                        </TableRow>
                      ))}
                    </Fragment>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </section>

        {/* FAQ */}
        <section className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold mb-2">Frequently Asked Questions</h2>
            <p className="text-muted-foreground">Common questions about pricing and plans</p>
          </div>
          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="w-full">
              {faqData.map((faq, idx) => (
                <AccordionItem key={idx} value={`faq-${idx}`}>
                  <AccordionTrigger className="text-left">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* CTA */}
        <section className="text-center py-12 px-8 rounded-2xl bg-gradient-to-r from-primary/10 to-primary/5 border">
          <h2 className="text-2xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Book a 30-minute demo to see how Halogate can transform your compliance program.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" data-testid="button-book-demo-cta" asChild>
              <Link href="/consultation">
                Book a Demo
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" data-testid="button-contact-sales" asChild>
              <Link href="/consultation?type=sales">
                Contact Sales
              </Link>
            </Button>
          </div>
        </section>
      </main>
    </PublicLayout>
  );
}
