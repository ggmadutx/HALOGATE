import { useState, useEffect, Fragment } from "react";
import { applySEO, resetSEO } from "@/lib/seoMeta";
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
  Flag,
  BadgeCheck,
  Scale,
  FileText,
} from "lucide-react";
import { SiBitcoin } from "react-icons/si";

interface PricingTier {
  id: string;
  name: string;
  description: string;
  annualPrice: number;
  annualDisplay: string;
  icon: typeof Rocket;
  popular: boolean;
  track: "traditional" | "blockchain" | "us-digital-asset";
  target: string;
  supportLevel: string;
  cta: string;
  ctaLink: string;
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
    id: "launch",
    name: "Launch",
    description: "SOC 2 readiness on autopilot for pre-seed and seed startups",
    annualPrice: 7500,
    annualDisplay: "$7,500",
    icon: Sparkles,
    popular: false,
    track: "traditional",
    target: "Pre-seed/Seed, under 25 employees",
    supportLevel: "Self-serve onboarding · Knowledge base + email · 5 business days",
    cta: "Start Free Trial",
    ctaLink: "/consultation?tier=launch",
    caps: {
      users: "Up to 5",
      regulations: "SOC 2 only",
      dsars: "—",
      integrations: "5",
      aiQueries: "200/month",
    },
    features: [
      "SOC 2 Type II readiness pathway with control library",
      "Automated evidence collection for core SOC 2 controls",
      "Policy templates — security, access, incident response",
      "Compliance readiness scoring with gap visibility",
      "Audit trail and evidence library",
      "Self-serve onboarding with video walkthroughs",
      "Email support — 5 business day response",
      "Available month-to-month or annual",
    ],
  },
  {
    id: "starter",
    name: "Essentials",
    description: "Your first compliance certification, streamlined and automated",
    annualPrice: 12000,
    annualDisplay: "$12,000",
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
    description:
      "Replace your DSAR tracker, vendor spreadsheet, and compliance silos with one unified platform",
    annualPrice: 42000,
    annualDisplay: "$42,000",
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
    description: "The complete platform for high-growth teams",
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
    description: "Automated compliance at scale",
    annualPrice: 216000,
    annualDisplay: "Custom",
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
      "Predictive risk scoring — early-warning signals on control health and audit readiness",
      "Automated compliance agents — continuous evidence collection and AI-assisted gap remediation",
      "Zero-knowledge proof framework — selective disclosure for compliance attestations (early access)",
      "Multi-entity governance — separate programs per entity with unified executive reporting",
      "Custom integrations and unlimited API",
      "Guided enterprise implementation — typical 6–8 weeks with a dedicated team",
      "OCC Charter Module eligible (add-on)",
      "Dedicated customer success manager (single named contact)",
      "Direct Slack or Teams channel with the Halogate team",
      "Quarterly strategic reviews — program health, roadmap, upcoming audits",
      "Guaranteed same-day response Mon–Fri 9am–6pm CST",
      "After-hours critical incident line — platform outages, security events, live audit emergencies",
    ],
  },
  {
    id: "sovereign",
    name: "Sovereign",
    description: "Maximum data sovereignty and isolation",
    annualPrice: 432000,
    annualDisplay: "Custom",
    icon: Shield,
    popular: false,
    track: "traditional",
    target: "Global Enterprises, Highly Regulated Governments",
    supportLevel: "24/7 critical incident line · Executive sponsor · Quarterly reviews",
    cta: "Contact Sales",
    ctaLink: "/consultation?tier=sovereign",
    caps: {
      users: "Unlimited",
      regulations: "Full Global Catalog",
      dsars: "Unlimited",
      integrations: "Unlimited / Private deployment",
      aiQueries: "Unlimited / Dedicated tenant",
    },
    features: [
      "Everything in Enterprise, plus:",
      "Private dedicated instance — isolated infrastructure and database",
      "BYOK (Bring Your Own Key) management — encrypted at rest and in transit",
      "Sovereign regulatory reporting — NCA-ready exports and auditor workspaces",
      "HSM / KMS integration support, scoped per deployment",
      "Guided implementation with onsite audit support available",
      "Private and isolated deployment options, scoped per engagement",
      "Geographic data pinning where supported by hosting region",
      "Priority roadmap collaboration and executive sponsorship",
      "Unlimited training and security certification support",
    ],
  },
];

const blockchainTiers: PricingTier[] = [
  {
    id: "protocol",
    name: "Protocol",
    description:
      "Everything a DeFi protocol needs to operate under MiCA, DORA, and digital asset regulation",
    annualPrice: 60000,
    annualDisplay: "$60,000",
    icon: Wallet,
    popular: false,
    track: "blockchain",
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
      "Wallet address inventory",
      "Chainalysis, Elliptic, and TRM Labs integration",
      "VASP registration guidance and blockchain regulatory calendar",
      "Guided onboarding — 3 structured setup calls (kickoff, config review, go-live)",
      "Email and chat support — 1 business day response, Mon–Fri 9am–6pm CST",
    ],
  },
  {
    id: "exchange",
    name: "Exchange",
    description: "Compliance for scaling high-volume crypto platforms",
    annualPrice: 150000,
    annualDisplay: "$150,000",
    icon: Zap,
    popular: true,
    track: "blockchain",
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
      "Full MiCA workflows and DORA operational resilience program",
      "Travel Rule — IVMS101 with adapters for major providers (Notabene, TRISA, Sygna, Veriscope, 21 Analytics, Sumsub)",
      "Bitcoin-anchored evidence with on-chain attestation support",
      "Chain Evidence Mesh — verifiable audit trails across major EVM networks and Bitcoin",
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
    description: "Automated compliance monitoring at institutional scale",
    annualPrice: 300000,
    annualDisplay: "Custom",
    icon: Globe,
    popular: false,
    track: "blockchain",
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
      "Zero-knowledge proof framework — selective disclosure for regulator attestations (early access)",
      "Automated compliance monitoring across supported EVM and Bitcoin networks",
      "Predictive risk scoring — early-warning signals on control health and audit readiness",
      "Multi-jurisdiction VASP licensing and sovereign regulatory reporting (CARF)",
      "GENIUS Act readiness pathway and DAO governance controls",
      "Multi-entity governance with unified executive reporting",
      "Dedicated customer success manager (single named contact)",
      "Direct Slack or Teams channel with the Halogate team",
      "Quarterly strategic reviews — program health, roadmap, upcoming regulatory changes",
      "Guaranteed same-day response Mon–Fri 9am–6pm CST",
      "After-hours critical incident line — platform outages, security events, live regulatory emergencies",
    ],
  },
  {
    id: "sovereign_blockchain",
    name: "Sovereign",
    description: "Institutional-grade sovereignty and regulatory isolation",
    annualPrice: 600000,
    annualDisplay: "Custom",
    icon: Shield,
    popular: false,
    track: "blockchain",
    target: "Institutional Custodians, Central Banks, Governments",
    supportLevel: "24/7 critical incident line · Executive sponsor · Institutional onboarding",
    cta: "Contact Sales",
    ctaLink: "/consultation?tier=sovereign_blockchain",
    caps: {
      users: "Unlimited",
      regulations: "Global + Blockchain Catalog",
      dsars: "Unlimited",
      integrations: "Custom / Private deployment",
      aiQueries: "Unlimited / Dedicated tenant",
      chains: "Custom (incl. private chains)",
      wallets: "Unlimited",
    },
    features: [
      "Everything in Global, plus:",
      "Private dedicated instance — isolated compliance infrastructure",
      "BYOK (Bring Your Own Key) management for cryptographic sovereignty",
      "Cross-chain attestation framework — NCA-ready evidence packages",
      "Support for permissioned and private chain deployments",
      "HSM and BYOK key management, scoped per deployment",
      "Guided implementation with on-chain audit and forensic support available",
      "Geographic data pinning for PII and transaction metadata where supported",
      "Priority roadmap collaboration and executive sponsorship",
      "Unlimited training and security certification support",
    ],
  },
];

const usDigitalAssetTiers: PricingTier[] = [
  {
    id: "us-lite",
    name: "US Lite",
    description: "FinCEN, OFAC, and state MTL tracking — your minimum viable US compliance stack",
    annualPrice: 14000,
    annualDisplay: "$14,000",
    icon: Sparkles,
    popular: false,
    track: "us-digital-asset",
    target: "Pre-seed US digital asset startups",
    supportLevel: "Self-serve onboarding + email · 3 business days",
    cta: "Book Demo",
    ctaLink: "/consultation?tier=us-lite",
    caps: {
      users: "Up to 5",
      regulations: "FinCEN + 50-state MTL",
      dsars: "25/year",
      integrations: "5",
      aiQueries: "300/month",
    },
    features: [
      "FinCEN BSA AML program — policies, risk assessments, control evidence",
      "50-state MTL tracker — know exactly where you need a license",
      "OFAC sanctions screening integration and blocked-address logging",
      "Bitcoin-anchored audit trail — Bitcoin-backed evidence for any examiner",
      "Policy template library — AML, KYC, data retention",
      "Compliance readiness score with gap visibility",
      "Self-serve onboarding with knowledge base",
      "Email support — 3 business day response",
      "Available month-to-month or annual",
    ],
  },
  {
    id: "us-starter",
    name: "US Starter",
    description: "Get your US compliance house in order before your first regulator shows up",
    annualPrice: 29000,
    annualDisplay: "$29,000",
    icon: Flag,
    popular: false,
    track: "us-digital-asset",
    target: "US digital asset startups, seed to Series A",
    supportLevel: "Guided onboarding + email · 2 business days · Mon–Fri 9am–6pm CST",
    cta: "Book Demo",
    ctaLink: "/consultation?tier=us-starter",
    caps: {
      users: "Up to 15",
      regulations: "3 US frameworks",
      dsars: "100/year",
      integrations: "10",
      aiQueries: "750/month",
    },
    features: [
      "SOC 2 Type II readiness pathway — the certification institutional clients require",
      "FinCEN BSA AML program — policies, risk assessments, and control evidence",
      "SEC/CFTC token classification engine — Howey Test analysis per token",
      "50-state MTL tracker — know exactly where you need a money transmitter license",
      "NYDFS BitLicense readiness pathway with document checklist",
      "IRS 1099-DA and CARF reporting readiness module",
      "OFAC sanctions screening integration and blocked-address logging",
      "Blockchain-anchored audit trail — Bitcoin-backed evidence for any examiner",
      "Policy template library — AML, KYC, data retention, incident response",
      "Compliance readiness score with gap visibility",
      "Guided onboarding — 3 setup calls (kickoff, config review, go-live)",
      "Email and chat support — 2 business day response, Mon–Fri 9am–6pm CST",
    ],
  },
  {
    id: "us-professional",
    name: "US Professional",
    description: "The complete US compliance stack — from FinCEN to SOC 2 to state licensing",
    annualPrice: 108000,
    annualDisplay: "$108,000",
    icon: Scale,
    popular: true,
    track: "us-digital-asset",
    target: "US exchanges, broker-dealers, digital asset RIAs",
    supportLevel: "Named account manager · Same-day response · Mon–Fri 9am–6pm CST",
    cta: "Book Demo",
    ctaLink: "/consultation?tier=us-professional",
    caps: {
      users: "Up to 50",
      regulations: "All US frameworks",
      dsars: "Unlimited",
      integrations: "30",
      aiQueries: "5,000/month",
    },
    features: [
      "Everything in US Starter, plus:",
      "Full SOC 2 Type II + ISO 27001 + HIPAA bundle — all three certifications, one platform",
      "SEC RIA digital asset compliance — Form ADV, custody rules, cybersecurity policies",
      "OCC Fintech Charter readiness module with application guidance",
      "GENIUS Act stablecoin compliance readiness pathway",
      "Full DSAR workflow — multi-jurisdiction SLA, automated notifications, redaction",
      "Cross-border gap analysis — see what transfers when you're ready to expand to EU or Africa",
      "Vendor risk management — onboarding, questionnaires, DPA management (50 vendors)",
      "AI compliance recommendations — gap remediation and control implementation guidance",
      "Automated evidence collection — continuous, not manual uploads",
      "Incident response and breach notification workflows",
      "Named account manager, monthly 30-min check-in, same-day response Mon–Fri 9am–6pm CST",
    ],
  },
  {
    id: "us-enterprise",
    name: "US Enterprise",
    description:
      "Full-stack compliance for large US digital asset operations — with cross-border expansion ready",
    annualPrice: 216000,
    annualDisplay: "Custom",
    icon: Building2,
    popular: false,
    track: "us-digital-asset",
    target: "Large exchanges, institutional custodians, banks entering digital assets",
    supportLevel: "Dedicated CSM · Slack channel · Quarterly reviews · After-hours critical line",
    cta: "Contact Sales",
    ctaLink: "/consultation?tier=us-enterprise",
    caps: {
      users: "Unlimited",
      regulations: "All US + Cross-Border",
      dsars: "Unlimited",
      integrations: "Unlimited",
      aiQueries: "Unlimited",
    },
    features: [
      "Everything in US Professional, plus:",
      "Cross-border expansion activation — EU (MiCA CASP) and Africa frameworks unlocked",
      "MiCA CASP authorization preparation module — NCA passport tracker, whitepaper generation",
      "Africa corridor mapping — FSCA, NDPA, POPIA, Kenya VASP Act",
      "Predictive risk scoring — control health and regulatory change tracking",
      "Zero-knowledge proof framework — selective disclosure for compliance attestations (early access)",
      "Multi-entity governance — separate compliance programs per subsidiary",
      "Custom integrations and unlimited API",
      "Guided enterprise implementation — typical 6–8 weeks with a dedicated team",
      "Dedicated customer success manager (single named contact)",
      "Direct Slack or Teams channel with the Halogate team",
      "Quarterly strategic reviews — program health, regulatory calendar, upcoming exams",
      "After-hours critical incident line — platform outages, security events, live audit emergencies",
    ],
  },
];

const usDigitalAssetComparisonFeatures = [
  {
    category: "US Compliance Frameworks",
    features: [
      { name: "SOC 2 Type II Readiness", starter: true, professional: true, enterprise: true },
      { name: "ISO 27001", starter: false, professional: true, enterprise: true },
      { name: "HIPAA", starter: false, professional: true, enterprise: true },
      { name: "FinCEN BSA/AML Program", starter: true, professional: true, enterprise: true },
      { name: "50-State MTL Tracker", starter: true, professional: true, enterprise: true },
      { name: "NYDFS BitLicense Pathway", starter: true, professional: true, enterprise: true },
      {
        name: "SEC/CFTC Token Classification (Howey)",
        starter: true,
        professional: true,
        enterprise: true,
      },
      {
        name: "GENIUS Act Stablecoin Pathway",
        starter: false,
        professional: true,
        enterprise: true,
      },
      {
        name: "OCC Fintech Charter Readiness",
        starter: false,
        professional: true,
        enterprise: true,
      },
      { name: "IRS 1099-DA / CARF Reporting", starter: true, professional: true, enterprise: true },
    ],
  },
  {
    category: "Privacy & DSAR",
    features: [
      { name: "DSAR Workflow", starter: "Basic", professional: "Full", enterprise: "Full" },
      {
        name: "Multi-Jurisdiction SLA Tracking",
        starter: false,
        professional: true,
        enterprise: true,
      },
      { name: "OFAC Sanctions Screening", starter: true, professional: true, enterprise: true },
      {
        name: "Automated Notifications & Redaction",
        starter: false,
        professional: true,
        enterprise: true,
      },
    ],
  },
  {
    category: "Cross-Border Step-Down",
    features: [
      {
        name: "Cross-Border Gap Analysis (EU/Africa)",
        starter: false,
        professional: "Visibility",
        enterprise: "Full Activation",
      },
      {
        name: "MiCA CASP Preparation Module",
        starter: false,
        professional: false,
        enterprise: true,
      },
      {
        name: "Africa Corridor Mapping (FSCA, POPIA, NDPA)",
        starter: false,
        professional: false,
        enterprise: true,
      },
      {
        name: "Multi-Entity / Subsidiary Governance",
        starter: false,
        professional: false,
        enterprise: true,
      },
      {
        name: "Zero-Knowledge Proof Framework (early access)",
        starter: false,
        professional: false,
        enterprise: true,
      },
    ],
  },
  {
    category: "Blockchain & Evidence",
    features: [
      {
        name: "Blockchain-Anchored Audit Trail",
        starter: true,
        professional: true,
        enterprise: true,
      },
      {
        name: "Automated Evidence Collection",
        starter: false,
        professional: true,
        enterprise: true,
      },
      {
        name: "Predictive Risk Scoring (control health signals)",
        starter: false,
        professional: false,
        enterprise: true,
      },
    ],
  },
  {
    category: "Vendor Risk",
    features: [
      {
        name: "Vendor Assessments",
        starter: "10/yr",
        professional: "50/yr",
        enterprise: "Unlimited",
      },
      { name: "DPA Management", starter: false, professional: true, enterprise: true },
      {
        name: "Continuous Vendor Monitoring",
        starter: false,
        professional: true,
        enterprise: true,
      },
    ],
  },
  {
    category: "Platform & Support",
    features: [
      { name: "Users", starter: "Up to 15", professional: "Up to 50", enterprise: "Unlimited" },
      {
        name: "Griot AI Queries / Month",
        starter: "750",
        professional: "5,000",
        enterprise: "Unlimited",
      },
      { name: "Integrations", starter: "10", professional: "30", enterprise: "Unlimited" },
      {
        name: "Onboarding",
        starter: "3 setup calls",
        professional: "Named account manager",
        enterprise: "6–8 week guided implementation",
      },
      {
        name: "Support SLA",
        starter: "2 business days",
        professional: "Same-day",
        enterprise: "After-hours critical line",
      },
    ],
  },
];

const comparisonFeatures = [
  {
    category: "Core Compliance",
    features: [
      {
        name: "Controls Library",
        professional: "500+",
        business: "1,200+",
        enterprise: "Full",
        sovereign: "Full",
        protocol: "800+",
        exchange: "1,500+",
        global: "Full",
        sovereign_blockchain: "Full",
      },
      {
        name: "Frameworks Supported",
        professional: "15",
        business: "40+",
        enterprise: "All 75",
        sovereign: "Full Catalog",
        protocol: "25",
        exchange: "50+",
        global: "All 75",
        sovereign_blockchain: "Full Catalog",
      },
      {
        name: "Policy Generation",
        professional: true,
        business: true,
        enterprise: true,
        sovereign: true,
        protocol: true,
        exchange: true,
        global: true,
        sovereign_blockchain: true,
      },
      {
        name: "Gap Analysis",
        professional: true,
        business: true,
        enterprise: true,
        sovereign: true,
        protocol: true,
        exchange: true,
        global: true,
        sovereign_blockchain: true,
      },
      {
        name: "Risk Assessment",
        professional: "Standard",
        business: "Advanced",
        enterprise: "Enterprise",
        sovereign: "Strategic",
        protocol: "Advanced",
        exchange: "Enterprise",
        global: "Enterprise",
        sovereign_blockchain: "Strategic",
      },
      {
        name: "Audit Trail",
        professional: true,
        business: true,
        enterprise: true,
        sovereign: "Immutable",
        protocol: true,
        exchange: true,
        global: true,
        sovereign_blockchain: "Immutable",
      },
    ],
  },
  {
    category: "Data Sovereignty",
    features: [
      {
        name: "Isolated Instance",
        professional: false,
        business: false,
        enterprise: false,
        sovereign: true,
        protocol: false,
        exchange: false,
        global: false,
        sovereign_blockchain: true,
      },
      {
        name: "BYOK Management",
        professional: false,
        business: false,
        enterprise: false,
        sovereign: true,
        protocol: false,
        exchange: false,
        global: false,
        sovereign_blockchain: true,
      },
      {
        name: "Geo-Pinning",
        professional: false,
        business: false,
        enterprise: false,
        sovereign: true,
        protocol: false,
        exchange: false,
        global: false,
        sovereign_blockchain: true,
      },
      {
        name: "HSM Integration",
        professional: false,
        business: false,
        enterprise: false,
        sovereign: "Custom",
        protocol: false,
        exchange: false,
        global: false,
        sovereign_blockchain: "Institutional",
      },
    ],
  },
  {
    category: "DSAR & Privacy",
    features: [
      {
        name: "DSAR Workflow",
        professional: "Basic",
        business: "Full",
        enterprise: "Full",
        sovereign: "Automated",
        protocol: "Basic",
        exchange: "Full",
        global: "Full",
        sovereign_blockchain: "Automated",
      },
      {
        name: "Consent Management",
        professional: "Basic",
        business: "Advanced",
        enterprise: "Enterprise",
        sovereign: "Enterprise",
        protocol: "Basic",
        exchange: "Advanced",
        global: "Enterprise",
        sovereign_blockchain: "Enterprise",
      },
      {
        name: "SLA Tracking",
        professional: true,
        business: true,
        enterprise: true,
        sovereign: true,
        protocol: true,
        exchange: true,
        global: true,
        sovereign_blockchain: true,
      },
      {
        name: "Data Discovery",
        professional: "Basic",
        business: "Advanced",
        enterprise: "Enterprise",
        sovereign: "Strategic",
        protocol: "Advanced",
        exchange: "Enterprise",
        global: "Enterprise",
        sovereign_blockchain: "Strategic",
      },
    ],
  },
  {
    category: "Vendor Risk",
    features: [
      {
        name: "Assessments",
        professional: "10/yr",
        business: "50/yr",
        enterprise: "Unlimited",
        sovereign: "Unlimited",
        protocol: "25/yr",
        exchange: "100/yr",
        global: "Unlimited",
        sovereign_blockchain: "Unlimited",
      },
      {
        name: "Continuous Monitoring",
        professional: false,
        business: true,
        enterprise: true,
        sovereign: true,
        protocol: false,
        exchange: true,
        global: true,
        sovereign_blockchain: true,
      },
      {
        name: "DPA Management",
        professional: false,
        business: true,
        enterprise: true,
        sovereign: true,
        protocol: false,
        exchange: true,
        global: true,
        sovereign_blockchain: true,
      },
    ],
  },
  {
    category: "Blockchain Technical",
    features: [
      {
        name: "MiCA Compliance",
        professional: false,
        business: false,
        enterprise: false,
        sovereign: false,
        protocol: "Core",
        exchange: "Full",
        global: "Full + API",
        sovereign_blockchain: "Sovereign",
      },
      {
        name: "Travel Rule",
        professional: false,
        business: false,
        enterprise: false,
        sovereign: false,
        protocol: "Basic",
        exchange: "Full",
        global: "Full + API",
        sovereign_blockchain: "Sovereign",
      },
      {
        name: "Chain Evidence Mesh",
        professional: false,
        business: false,
        enterprise: false,
        sovereign: false,
        protocol: "Core EVM + BTC",
        exchange: "Major EVM + BTC",
        global: "Extended EVM + BTC",
        sovereign_blockchain: "Custom (incl. private)",
      },
      {
        name: "Sovereign Proofs",
        professional: false,
        business: false,
        enterprise: false,
        sovereign: true,
        protocol: false,
        exchange: false,
        global: false,
        sovereign_blockchain: true,
      },
    ],
  },
  {
    category: "Support & Services",
    features: [
      {
        name: "Onboarding",
        professional: "Assisted",
        business: "Guided",
        enterprise: "White-glove",
        sovereign: "White-glove",
        protocol: "Assisted",
        exchange: "Guided",
        global: "White-glove",
        sovereign_blockchain: "White-glove",
      },
      {
        name: "Success Manager",
        professional: false,
        business: "Shared",
        enterprise: "Dedicated",
        sovereign: "Executive",
        protocol: false,
        exchange: "Shared",
        global: "Dedicated",
        sovereign_blockchain: "Executive",
      },
      {
        name: "Response Time",
        professional: "1 day",
        business: "Same day",
        enterprise: "Same day",
        sovereign: "24/7 critical line",
        protocol: "1 day",
        exchange: "Same day",
        global: "Same day",
        sovereign_blockchain: "24/7 critical line",
      },
      {
        name: "SSO/SAML",
        professional: false,
        business: true,
        enterprise: true,
        sovereign: true,
        protocol: false,
        exchange: true,
        global: true,
        sovereign_blockchain: true,
      },
    ],
  },
];

const faqData = [
  {
    question: "What is the Sovereign Tier?",
    answer:
      "The Sovereign Tier is Halogate's maximum-security offering designed for global enterprises and governments. It provides full data sovereignty through private dedicated instances, Bring Your Own Key (BYOK) management, and private/isolated deployment options scoped per engagement.",
  },
  {
    question: "Why are there three pricing tracks?",
    answer:
      "Each track represents a node in the corridor. The Traditional track is for fintechs, healthcare, and global enterprises building their GRC foundation (SOC 2, GDPR, HIPAA, ISO 27001). The US Digital Asset track is the US node — purpose-built for companies under SEC/CFTC, FinCEN BSA AML, NYDFS, IRS 1099-DA, and OFAC jurisdiction, with certification built in. The Cross-Border track is the full corridor — MiCA CASP, DORA, Travel Rule, NDPA, POPIA, FSCA, and Chain Evidence Mesh for organizations spanning Africa, the EU, and the US. You can start at any node and expand.",
  },
  {
    question: "Can I start with US Digital Asset and expand cross-border later?",
    answer:
      "Yes — that's the recommended path. Start on the US Digital Asset track to get your SEC, FinCEN, NYDFS, and certification obligations in order. When you're ready to expand into the EU (MiCA CASP) or Africa (FSCA, NDPA), upgrade to US Enterprise or Cross-Border. Your controls, evidence, and policies carry forward — no rebuilding from scratch.",
  },
  {
    question: "Why doesn't Halogate show monthly pricing?",
    answer:
      "Enterprise compliance platforms work on annual contracts. This allows us to provide dedicated onboarding, committed SLAs, and strategic partnership rather than transactional service. Annual commitments also ensure continuity for audit cycles and regulatory deadlines.",
  },
  {
    question: "What is the step-down model and how does corridor expansion work?",
    answer:
      "Halogate is built top-down. The platform's global framework handles the most complex multi-jurisdictional requirements — you step down to the specifics your business needs today. A US digital asset startup begins on the US track (SEC, FinCEN, NYDFS, certifications). When ready to enter the EU or Africa, US Enterprise activates MiCA CASP, NDPA, POPIA, and FSCA frameworks automatically. Your existing controls, evidence library, and audit trail carry forward. There is no migration, no rebuilding — the US node and the corridor node share the same foundation.",
  },
  {
    question: "Can I get a trial or proof of concept?",
    answer:
      "Yes. We offer guided proof-of-concept engagements with your data and workflows. Scope and duration are agreed during the demo so we can match the right team to your environment. Book a demo to get started.",
  },
  {
    question: "Do Blockchain tiers include traditional compliance?",
    answer:
      "Yes! Blockchain tiers include ALL traditional compliance features plus blockchain-specific capabilities. Protocol includes Professional-level features, Exchange includes Business-level, and Global includes full Enterprise features.",
  },
];

function TierCard({
  tier,
  showBlockchainCaps = false,
}: {
  tier: PricingTier;
  showBlockchainCaps?: boolean;
}) {
  const Icon = tier.icon;

  return (
    <Card
      className={`relative flex flex-col h-full ${tier.popular ? "border-primary shadow-lg" : ""} ${tier.id.includes("sovereign") ? "border-primary/50 bg-primary/5" : ""}`}
    >
      {tier.popular && (
        <Badge className="absolute -top-3 left-1/2 -translate-x-1/2" variant="default">
          Most Popular
        </Badge>
      )}
      {tier.id.includes("sovereign") && (
        <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-white hover:bg-amber-600 border-none">
          Sovereign Flagship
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
          <div className="text-sm text-muted-foreground">
            {tier.annualDisplay === "Custom" ? "Tailored to scope" : "per year"}
          </div>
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
          <Button
            className="w-full"
            variant={tier.popular || tier.id.includes("sovereign") ? "default" : "outline"}
            data-testid={`button-${tier.id}-cta`}
            asChild
          >
            <Link href={tier.ctaLink}>
              {tier.cta}
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
          <p className="text-xs text-muted-foreground text-center mt-2">{tier.supportLevel}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Pricing() {
  const [activeTrack, setActiveTrack] = useState<"traditional" | "us-digital-asset" | "blockchain">(
    "traditional",
  );

  useEffect(() => {
    applySEO({
      title: "Pricing | Halogate — US–Africa–EU Corridor Compliance",
      description:
        "Transparent pricing for cross-border compliance. From startup to sovereign, get audit-ready with private dedicated instances and cryptographic proof.",
      path: "/pricing",
    });
    return () => {
      resetSEO();
    };
  }, []);

  const breadcrumbs = [{ label: "Product" }, { label: "Pricing" }];

  return (
    <PublicLayout breadcrumbs={breadcrumbs}>
      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* Hero */}
        <div className="text-center mb-12">
          <Badge variant="outline" className="mb-4">
            Three Tracks. One Corridor.
          </Badge>
          <h1 className="text-4xl font-bold mb-4">Built for the US–Africa–EU Corridor.</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Start domestic. Expand cross-border when you're ready. Every tier is a stepping stone —
            your controls, evidence, and policies carry forward automatically.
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
              variant={activeTrack === "us-digital-asset" ? "default" : "ghost"}
              className="gap-2"
              onClick={() => setActiveTrack("us-digital-asset")}
              data-testid="button-us-digital-asset-track"
            >
              <Flag className="h-4 w-4" />
              US Digital Asset
            </Button>
            <Button
              variant={activeTrack === "blockchain" ? "default" : "ghost"}
              className="gap-2"
              onClick={() => setActiveTrack("blockchain")}
              data-testid="button-blockchain-track"
            >
              <SiBitcoin className="h-4 w-4" />
              Cross-Border
            </Button>
          </div>
        </div>

        {/* Track Description */}
        <div className="text-center mb-8">
          {activeTrack === "traditional" && (
            <div className="max-w-2xl mx-auto">
              <h2 className="text-2xl font-semibold mb-2">Compliance Core</h2>
              <p className="text-muted-foreground">
                For fintechs, healthcare, and global enterprises needing SOC 2, GDPR, HIPAA, or ISO
                27001. The foundation before corridor expansion.
              </p>
            </div>
          )}
          {activeTrack === "us-digital-asset" && (
            <div className="max-w-2xl mx-auto">
              <h2 className="text-2xl font-semibold mb-2">US Digital Asset — The US Node</h2>
              <p className="text-muted-foreground">
                The US terminus of the corridor mesh. Get your SEC, FinCEN, NYDFS, and certification
                stack in order — then activate EU and Africa expansion without rebuilding.
              </p>
              <div className="flex items-center justify-center gap-2 mt-4 text-sm font-medium text-muted-foreground">
                <span className="px-3 py-1 rounded-full bg-primary/10 text-primary">
                  US Starter
                </span>
                <ArrowRight className="h-4 w-4" />
                <span className="px-3 py-1 rounded-full bg-primary/10 text-primary">
                  US Professional
                </span>
                <ArrowRight className="h-4 w-4" />
                <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  US Enterprise → Corridor Activated
                </span>
              </div>
            </div>
          )}
          {activeTrack === "blockchain" && (
            <div className="max-w-2xl mx-auto">
              <h2 className="text-2xl font-semibold mb-2">Cross-Border Corridor</h2>
              <p className="text-muted-foreground">
                For organizations operating across the Africa–EU–US corridor — MiCA, Travel Rule,
                NDPA, POPIA, and Chain Evidence Mesh in a single platform. Step down from sovereign
                to protocol as your footprint requires.
              </p>
            </div>
          )}
        </div>

        {/* Pricing Cards */}
        <div
          className={`grid gap-6 mb-8 overflow-x-auto pb-4 ${
            activeTrack === "us-digital-asset"
              ? "md:grid-cols-2 lg:grid-cols-4"
              : activeTrack === "traditional"
                ? "md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
                : "md:grid-cols-2 lg:grid-cols-4"
          }`}
        >
          {(activeTrack === "traditional"
            ? traditionalTiers
            : activeTrack === "us-digital-asset"
              ? usDigitalAssetTiers
              : blockchainTiers
          ).map((tier) => (
            <TierCard key={tier.id} tier={tier} showBlockchainCaps={activeTrack === "blockchain"} />
          ))}
        </div>

        {/* Programs & Discounts */}
        <section className="mb-16 grid gap-4 md:grid-cols-3" aria-label="Pricing programs">
          <Card className="bg-muted/30">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold mb-1">Multi-year discounts</p>
                  <p className="text-sm text-muted-foreground">
                    Save 15% on a 2-year commitment, 25% on 3-year. Available on all annual tiers.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-muted/30">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <Sparkles className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold mb-1">Early-stage program</p>
                  <p className="text-sm text-muted-foreground">
                    50% off Launch and US Lite for pre-seed startups under $1M raised. Apply during
                    your demo.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-muted/30">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <Zap className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold mb-1">Flexible billing</p>
                  <p className="text-sm text-muted-foreground">
                    Launch, US Lite, and Protocol available month-to-month. Annual billing unlocks
                    every other tier.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Feature Comparison */}
        {activeTrack === "us-digital-asset" ? (
          <section className="mb-16">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold mb-2">US Digital Asset — Feature Comparison</h2>
              <p className="text-muted-foreground">
                Detailed breakdown across the main US tiers.{" "}
                <span className="text-xs">
                  US Lite is a simplified entry tier — see the card above.
                </span>
              </p>
            </div>
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[260px]">Feature</TableHead>
                      <TableHead className="text-center">
                        US Starter
                        <br />
                        <span className="text-xs font-normal text-muted-foreground">$29k/yr</span>
                      </TableHead>
                      <TableHead className="text-center bg-primary/5">
                        US Professional
                        <br />
                        <span className="text-xs font-normal text-muted-foreground">$108k/yr</span>
                      </TableHead>
                      <TableHead className="text-center">
                        US Enterprise
                        <br />
                        <span className="text-xs font-normal text-muted-foreground">Custom</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {usDigitalAssetComparisonFeatures.map((category) => (
                      <Fragment key={category.category}>
                        <TableRow className="bg-muted/50">
                          <TableCell colSpan={4} className="font-semibold">
                            {category.category}
                          </TableCell>
                        </TableRow>
                        {category.features.map((feature: any) => (
                          <TableRow key={feature.name}>
                            <TableCell className="font-medium">{feature.name}</TableCell>
                            <TableCell className="text-center">
                              {typeof feature.starter === "boolean" ? (
                                feature.starter ? (
                                  <Check className="h-4 w-4 text-primary mx-auto" />
                                ) : (
                                  <X className="h-4 w-4 text-muted-foreground mx-auto" />
                                )
                              ) : (
                                feature.starter
                              )}
                            </TableCell>
                            <TableCell className="text-center bg-primary/5">
                              {typeof feature.professional === "boolean" ? (
                                feature.professional ? (
                                  <Check className="h-4 w-4 text-primary mx-auto" />
                                ) : (
                                  <X className="h-4 w-4 text-muted-foreground mx-auto" />
                                )
                              ) : (
                                feature.professional
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              {typeof feature.enterprise === "boolean" ? (
                                feature.enterprise ? (
                                  <Check className="h-4 w-4 text-primary mx-auto" />
                                ) : (
                                  <X className="h-4 w-4 text-muted-foreground mx-auto" />
                                )
                              ) : (
                                feature.enterprise
                              )}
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
        ) : (
          <section className="mb-16">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold mb-2">Feature Comparison</h2>
              <p className="text-muted-foreground">
                Detailed breakdown across our operational tiers
              </p>
            </div>
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[200px]">Feature</TableHead>
                      <TableHead className="text-center">Professional</TableHead>
                      <TableHead className="text-center">Business</TableHead>
                      <TableHead className="text-center">Enterprise</TableHead>
                      <TableHead className="text-center bg-primary/5">Sovereign</TableHead>
                      <TableHead className="text-center border-l">Protocol</TableHead>
                      <TableHead className="text-center">Exchange</TableHead>
                      <TableHead className="text-center">Global</TableHead>
                      <TableHead className="text-center bg-primary/5">Sovereign BC</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {comparisonFeatures.map((category) => (
                      <Fragment key={category.category}>
                        <TableRow className="bg-muted/50">
                          <TableCell colSpan={9} className="font-semibold">
                            {category.category}
                          </TableCell>
                        </TableRow>
                        {category.features.map((feature: any) => (
                          <TableRow key={feature.name}>
                            <TableCell className="font-medium">{feature.name}</TableCell>
                            <TableCell className="text-center">
                              {typeof feature.professional === "boolean" ? (
                                feature.professional ? (
                                  <Check className="h-4 w-4 text-primary mx-auto" />
                                ) : (
                                  <X className="h-4 w-4 text-muted-foreground mx-auto" />
                                )
                              ) : (
                                feature.professional
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              {typeof feature.business === "boolean" ? (
                                feature.business ? (
                                  <Check className="h-4 w-4 text-primary mx-auto" />
                                ) : (
                                  <X className="h-4 w-4 text-muted-foreground mx-auto" />
                                )
                              ) : (
                                feature.business
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              {typeof feature.enterprise === "boolean" ? (
                                feature.enterprise ? (
                                  <Check className="h-4 w-4 text-primary mx-auto" />
                                ) : (
                                  <X className="h-4 w-4 text-muted-foreground mx-auto" />
                                )
                              ) : (
                                feature.enterprise
                              )}
                            </TableCell>
                            <TableCell className="text-center bg-primary/5">
                              {typeof feature.sovereign === "boolean" ? (
                                feature.sovereign ? (
                                  <Check className="h-4 w-4 text-primary mx-auto" />
                                ) : (
                                  <X className="h-4 w-4 text-muted-foreground mx-auto" />
                                )
                              ) : (
                                feature.sovereign
                              )}
                            </TableCell>
                            <TableCell className="text-center border-l">
                              {typeof feature.protocol === "boolean" ? (
                                feature.protocol ? (
                                  <Check className="h-4 w-4 text-primary mx-auto" />
                                ) : (
                                  <X className="h-4 w-4 text-muted-foreground mx-auto" />
                                )
                              ) : (
                                feature.protocol
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              {typeof feature.exchange === "boolean" ? (
                                feature.exchange ? (
                                  <Check className="h-4 w-4 text-primary mx-auto" />
                                ) : (
                                  <X className="h-4 w-4 text-muted-foreground mx-auto" />
                                )
                              ) : (
                                feature.exchange
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              {typeof feature.global === "boolean" ? (
                                feature.global ? (
                                  <Check className="h-4 w-4 text-primary mx-auto" />
                                ) : (
                                  <X className="h-4 w-4 text-muted-foreground mx-auto" />
                                )
                              ) : (
                                feature.global
                              )}
                            </TableCell>
                            <TableCell className="text-center bg-primary/5">
                              {typeof feature.sovereign_blockchain === "boolean" ? (
                                feature.sovereign_blockchain ? (
                                  <Check className="h-4 w-4 text-primary mx-auto" />
                                ) : (
                                  <X className="h-4 w-4 text-muted-foreground mx-auto" />
                                )
                              ) : (
                                feature.sovereign_blockchain
                              )}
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
        )}

        {/* FAQ */}
        <section className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold mb-2">Frequently Asked Questions</h2>
            <p className="text-muted-foreground">
              Common questions about Sovereign and Institutional data governance.
            </p>
          </div>
          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="w-full">
              {faqData.map((faq, idx) => (
                <AccordionItem key={idx} value={`faq-${idx}`}>
                  <AccordionTrigger className="text-left">{faq.question}</AccordionTrigger>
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
          <h2 className="text-2xl font-bold mb-4">
            Is Your Enterprise Ready for Data Sovereignty?
          </h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Book a strategy session with our advisors to discuss Private Dedicated Instances and
            BYOK implementation.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" data-testid="button-book-demo-cta" asChild>
              <Link href="/consultation">
                Book a Strategy Session
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" data-testid="button-contact-sales" asChild>
              <Link href="/consultation?type=sales">Contact Sovereign Ops</Link>
            </Button>
          </div>
        </section>
      </main>
    </PublicLayout>
  );
}
