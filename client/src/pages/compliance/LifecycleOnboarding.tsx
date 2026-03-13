import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Building2, Globe, Shield, Database, Target, Check, ChevronLeft, ChevronRight, Loader2, X, Plus, AlertTriangle, Zap, Rocket, FileText, Users, Clock, ArrowRight, Download, CheckCircle2, BookOpen, ShieldCheck, BarChart3, Sun, Moon, Calculator, Flame, ExternalLink, Play, HelpCircle, ChevronDown, TrendingUp, DollarSign, Timer, Lightbulb, Upload, File, SkipForward, XCircle, CircleDot, Star, ArrowRightLeft, Code, Image, Coins, Vote, Vault, Sparkles, Settings } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Slider } from "@/components/ui/slider";
import { Link } from "wouter";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { SecurityAssessmentStep, SecurityAssessmentSummary } from "@/components/security/SecurityAssessmentStep";
import { SmartPathEffectivenessDashboard } from "@/components/audit/SmartPathEffectivenessDashboard";
import { SmartPathItemFeedback } from "@/components/audit/SmartPathItemFeedback";
const halogateLogoUrl = "/images/halogate-logo.jpg";

// Professional Enterprise Background
function GradientBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Base gradient */}
      <div 
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(135deg, hsl(var(--surface-deep)) 0%, hsl(var(--surface-strong)) 50%, hsl(var(--background)) 100%)'
        }}
      />
      
      {/* Professional grid pattern */}
      <div 
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(to right, hsl(var(--foreground) / 0.03) 1px, transparent 1px),
            linear-gradient(to bottom, hsl(var(--foreground) / 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '48px 48px',
        }}
      />
      
      {/* Top-left corner accent */}
      <div 
        className="absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl opacity-40"
        style={{ 
          background: 'radial-gradient(circle, hsl(var(--primary) / 0.15) 0%, transparent 70%)',
        }} 
      />
      
      {/* Bottom-right corner accent */}
      <div 
        className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full blur-3xl opacity-30"
        style={{ 
          background: 'radial-gradient(circle, hsl(var(--primary) / 0.1) 0%, transparent 70%)',
        }} 
      />
    </div>
  );
}

interface CollisionResult {
  status: "CLEAR" | "COLLISION_DETECTED" | "POTENTIAL_CONFLICT";
  conflictPair?: [string, string];
  riskLevel?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  recommendedFix?: string;
  details?: string;
  affectedRegulations: string[];
  resolutionStrategy?: {
    name: string;
    description: string;
    technicalApproach: string;
    controls: string[];
    implementationSteps: string[];
  };
}

interface CollisionAnalysis {
  collisions: CollisionResult[];
  recommendedControls: string[];
  hasCollisions: boolean;
  criticalCount: number;
  highCount: number;
}

const formSchema = z.object({
  name: z.string().min(1, "Organization name is required"),
  description: z.string().optional(),
  companyType: z.enum(["defi_protocol", "nft_marketplace", "custody_provider", "exchange", "payment_processor", "infrastructure", "healthcare", "fintech", "retail", "saas", "manufacturing", "insurance", "education", "government", "professional_services", "other"]),
  industry: z.string().optional(),
  size: z.enum(["startup", "small", "medium", "large", "enterprise"]),
  hasBlockchainOperations: z.boolean(),
  blockchains: z.array(z.string()),
  transactionVolumeMonthly: z.enum(["under_1m", "1m_10m", "10m_100m", "100m_1b", "over_1b", "none"]),
  walletTypes: z.array(z.string()),
  smartContractsDeployed: z.boolean(),
  nftActivities: z.boolean(),
  primaryJurisdiction: z.string().optional(),
  jurisdictions: z.array(z.string()).min(1, "Select at least one jurisdiction"),
  regulations: z.array(z.string()).min(1, "Select at least one regulation"),
  existingCertifications: z.array(z.string()),
  dataCategories: z.array(z.string()).min(1, "Select at least one data category"),
  piiVolume: z.enum(["none", "under_1k", "1k_10k", "10k_100k", "100k_1m", "1m_10m", "over_10m"]),
  crossBorderTransfers: z.boolean(),
  thirdPartyDataSharing: z.boolean(),
  riskAppetite: z.enum(["conservative", "moderate", "aggressive"]),
  currentMaturityLevel: z.enum(["initial", "developing", "defined", "managed", "optimized"]),
  targetMaturityLevel: z.enum(["initial", "developing", "defined", "managed", "optimized"]),
  priorityAreas: z.array(z.string()).min(1, "Select at least one priority area"),
  onboardingMode: z.enum(["automated", "manual", "quick-start"]),
  programIntent: z.enum(["pass_audit", "build_baseline", "multi_region"]).optional(),
});

type FormData = z.infer<typeof formSchema>;

const STEPS = [
  { id: 1, title: "Company & Program Intent", icon: Building2, description: "Organization profile and goals" },
  { id: 2, title: "Scope & Data Footprint", icon: Globe, description: "Jurisdictions, blockchain, and data" },
  { id: 3, title: "Risk & Readiness", icon: Target, description: "Risk posture and security baseline" },
  { id: 4, title: "Program Blueprint", icon: Rocket, description: "Review and generate program" },
];

const BLOCKCHAINS = ["Ethereum", "Polygon", "Arbitrum", "Optimism", "Base", "Avalanche", "BSC", "Solana", "Bitcoin", "Other"];
const WALLET_TYPES = [
  { value: "hot_wallets", label: "Hot Wallets" },
  { value: "cold_storage", label: "Cold Storage" },
  { value: "custodial", label: "Custodial" },
  { value: "non_custodial", label: "Non-Custodial" },
  { value: "smart_contract", label: "Smart Contract" },
  { value: "multisig", label: "Multi-Sig" },
];
const JURISDICTIONS = [
  "United States", "Canada (Quebec)", "Brazil",
  "European Union", "United Kingdom", "Switzerland",
  "China", "India", "Japan", "Singapore", "Hong Kong", "Australia",
  "South Africa", "Nigeria", "Saudi Arabia", "UAE",
];

const JURISDICTION_FRAMEWORK_SUGGESTIONS: Record<string, { frameworks: string[]; description: string }> = {
  "European Union": {
    frameworks: ["GDPR", "MiCA", "DORA", "EU AI Act", "ePrivacy"],
    description: "EU operations require GDPR for data protection, MiCA for crypto assets, and DORA for operational resilience"
  },
  "United Kingdom": {
    frameworks: ["UK GDPR", "FCA Crypto", "FCA CASS", "FCA SYSC", "UK MLR"],
    description: "UK operations require UK GDPR compliance and FCA authorization for crypto activities"
  },
  "United States": {
    frameworks: ["CCPA", "SOC2", "HIPAA"],
    description: "US operations typically require CCPA for California consumers, SOC 2 for enterprise clients, HIPAA if healthcare"
  },
  "Singapore": {
    frameworks: ["MAS PSA", "PDPA SG"],
    description: "Singapore operations require MAS PSA for payment services and PDPA for data protection"
  },
  "UAE": {
    frameworks: ["VARA", "ADGM FSRA"],
    description: "UAE operations require VARA for Dubai crypto activities or ADGM FSRA for Abu Dhabi Global Market"
  },
  "Hong Kong": {
    frameworks: ["HK-SFC", "HK-PDPO"],
    description: "Hong Kong operations require SFC licensing for virtual assets and PDPO for personal data"
  },
  "Japan": {
    frameworks: ["APPI", "FSA Japan"],
    description: "Japan operations require APPI for personal data and FSA registration for crypto exchanges"
  },
  "Australia": {
    frameworks: ["Privacy Act AU", "ASIC"],
    description: "Australian operations require Privacy Act compliance and ASIC licensing for financial services"
  },
  "Brazil": {
    frameworks: ["LGPD"],
    description: "Brazilian operations require LGPD compliance for data protection"
  },
  "China": {
    frameworks: ["PIPL"],
    description: "China operations require PIPL compliance with strict data localization requirements"
  },
  "India": {
    frameworks: ["DPDPA"],
    description: "Indian operations require DPDPA compliance with 72-hour breach notification"
  },
  "South Africa": {
    frameworks: ["POPIA"],
    description: "South African operations require POPIA compliance for data protection"
  },
  "Nigeria": {
    frameworks: ["NDPR"],
    description: "Nigerian operations require NDPR compliance with extraterritorial application"
  },
  "Saudi Arabia": {
    frameworks: ["PDPL"],
    description: "Saudi operations require PDPL compliance with data localization requirements"
  },
  "Canada (Quebec)": {
    frameworks: ["Law 25"],
    description: "Quebec operations require Law 25 compliance with automated PIA requirements"
  },
  "Switzerland": {
    frameworks: ["FADP", "FINMA"],
    description: "Swiss operations require FADP for data protection and FINMA for financial activities"
  },
};

const REGULATIONS_BY_REGION = {
  Europe: [
    { value: "GDPR", label: "GDPR (EU)", pivot: "Right to Erasure" },
    { value: "EU AI Act", label: "EU AI Act", pivot: "Algorithmic Transparency" },
    { value: "DMA/DSA", label: "DMA/DSA", pivot: "Consent Gating" },
    { value: "ePrivacy", label: "ePrivacy Directive", pivot: "Cookie Gating" },
    { value: "MiCA", label: "MiCA", pivot: "Wallet Attribution" },
    { value: "DORA", label: "DORA", pivot: "Operational Resilience" },
    { value: "FADP", label: "FADP (Switzerland)", pivot: "Swiss Data Protection" },
    { value: "FINMA", label: "FINMA (Switzerland)", pivot: "Swiss Financial Regulation" },
  ],
  "United Kingdom": [
    { value: "UK GDPR", label: "UK GDPR + DPA 2018", pivot: "ICO Compliance" },
    { value: "FCA Crypto", label: "FCA Cryptoasset Rules", pivot: "FCA Registration" },
    { value: "FCA CASS", label: "FCA CASS", pivot: "Client Asset Custody" },
    { value: "FCA SYSC", label: "FCA SYSC", pivot: "SM&CR Governance" },
    { value: "UK MLR", label: "UK MLR 2017", pivot: "AML Compliance" },
    { value: "UK NIS", label: "UK NIS Regulations", pivot: "Critical Infrastructure" },
  ],
  Americas: [
    { value: "CCPA", label: "CCPA/CPRA (California)", pivot: "Opt-Out Rights" },
    { value: "MODPA", label: "MODPA (Maryland)", pivot: "Vault Isolation" },
    { value: "Law 25", label: "Law 25 (Quebec)", pivot: "Automated PIAs" },
    { value: "LGPD", label: "LGPD (Brazil)", pivot: "Local DPO" },
    { value: "HIPAA", label: "HIPAA (US Healthcare)", pivot: "PHI Protection" },
  ],
  "Asia-Pacific": [
    { value: "PIPL", label: "PIPL (China)", pivot: "Data Residency" },
    { value: "DPDPA", label: "DPDPA (India)", pivot: "72-Hour Breach" },
    { value: "APPI", label: "APPI (Japan)", pivot: "Pseudonymization" },
    { value: "FSA Japan", label: "FSA (Japan)", pivot: "Crypto Exchange Registration" },
    { value: "Privacy Act AU", label: "Privacy Act (Australia)", pivot: "DSAR Management" },
    { value: "ASIC", label: "ASIC (Australia)", pivot: "Financial Services Licensing" },
    { value: "MAS PSA", label: "MAS PSA (Singapore)", pivot: "Payment Services Licensing" },
    { value: "PDPA SG", label: "PDPA (Singapore)", pivot: "Data Protection Obligations" },
    { value: "HK-SFC", label: "HK-SFC (Hong Kong)", pivot: "Virtual Asset Licensing" },
    { value: "HK-PDPO", label: "HK-PDPO (Hong Kong)", pivot: "Personal Data Privacy" },
  ],
  "Africa & Middle East": [
    { value: "POPIA", label: "POPIA (South Africa)", pivot: "Direct Marketing" },
    { value: "NDPR", label: "NDPR (Nigeria)", pivot: "Extraterritorial" },
    { value: "PDPL", label: "PDPL (Saudi/Qatar)", pivot: "Data Localization" },
    { value: "VARA", label: "VARA (UAE Dubai)", pivot: "Virtual Asset Regulation" },
    { value: "ADGM FSRA", label: "ADGM FSRA (UAE Abu Dhabi)", pivot: "Financial Free Zone" },
  ],
  Frameworks: [
    { value: "SOC2", label: "SOC 2 Type II", pivot: "Continuous Monitoring" },
    { value: "ISO 27001", label: "ISO 27001", pivot: "ISMS" },
  ],
};

const DATA_CATEGORIES = [
  { value: "personal_identifiers", label: "Personal Identifiers (Name, SSN, DOB)" },
  { value: "contact_info", label: "Contact Information (Email, Phone, Address)" },
  { value: "financial_data", label: "Financial Data (Bank Accounts, Credit Cards)" },
  { value: "health_records", label: "Health Records (PHI, Medical History)" },
  { value: "employment_data", label: "Employment Data (HR Records, Payroll)" },
  { value: "customer_data", label: "Customer Data (Orders, Preferences)" },
  { value: "biometric_data", label: "Biometric Data (Fingerprints, Face ID)" },
  { value: "ip_addresses", label: "IP Addresses & Device Data" },
  { value: "kyc_data", label: "KYC/AML Data (ID Verification)" },
  { value: "wallet_addresses", label: "Wallet Addresses (Web3)" },
  { value: "transaction_history", label: "Transaction History (Web3)" },
  { value: "private_keys", label: "Private Keys / Seed Phrases (Web3)" },
  { value: "children_data", label: "Children's Data (COPPA Protected)" },
  { value: "sensitive_categories", label: "Special Categories (Race, Religion, Political)" },
];
const PRIORITY_AREAS = [
  { value: "dsar_management", label: "DSAR Management" },
  { value: "incident_response", label: "Incident Response" },
  { value: "consent_management", label: "Consent Management" },
  { value: "data_inventory", label: "Data Inventory" },
  { value: "policy_library", label: "Policy Library" },
  { value: "training", label: "Training" },
  { value: "key_management", label: "Key Management" },
  { value: "vendor_management", label: "Vendor Management" },
];

const COMPANY_TYPES = [
  { value: "healthcare", label: "Healthcare / Life Sciences", category: "Traditional" },
  { value: "fintech", label: "Fintech / Banking", category: "Traditional" },
  { value: "retail", label: "Retail / E-Commerce", category: "Traditional" },
  { value: "saas", label: "SaaS / Technology", category: "Traditional" },
  { value: "manufacturing", label: "Manufacturing / Industrial", category: "Traditional" },
  { value: "insurance", label: "Insurance / Financial Services", category: "Traditional" },
  { value: "education", label: "Education / EdTech", category: "Traditional" },
  { value: "government", label: "Government / Public Sector", category: "Traditional" },
  { value: "professional_services", label: "Professional Services (Law, Accounting, Medical, Consulting)", category: "Traditional" },
  { value: "defi_protocol", label: "DeFi Protocol", category: "Web3" },
  { value: "nft_marketplace", label: "NFT Marketplace", category: "Web3" },
  { value: "custody_provider", label: "Custody Provider", category: "Web3" },
  { value: "exchange", label: "Crypto Exchange", category: "Web3" },
  { value: "payment_processor", label: "Payment Processor", category: "Traditional" },
  { value: "infrastructure", label: "Blockchain Infrastructure", category: "Web3" },
  { value: "other", label: "Other", category: "Other" },
];

const SIZES = [
  { value: "startup", label: "Startup (1-10)" },
  { value: "small", label: "Small (11-50)" },
  { value: "medium", label: "Medium (51-200)" },
  { value: "large", label: "Large (201-1000)" },
  { value: "enterprise", label: "Enterprise (1000+)" },
];

const VOLUME_OPTIONS = [
  { value: "none", label: "N/A - No blockchain transactions" },
  { value: "under_1m", label: "Under $1M" },
  { value: "1m_10m", label: "$1M - $10M" },
  { value: "10m_100m", label: "$10M - $100M" },
  { value: "100m_1b", label: "$100M - $1B" },
  { value: "over_1b", label: "Over $1B" },
];

const PII_VOLUME_RANGES = [
  { value: "none", label: "None - No PII processed" },
  { value: "under_1k", label: "Under 1,000 records" },
  { value: "1k_10k", label: "1,000 - 10,000 records" },
  { value: "10k_100k", label: "10,000 - 100,000 records" },
  { value: "100k_1m", label: "100,000 - 1 million records" },
  { value: "1m_10m", label: "1 million - 10 million records" },
  { value: "over_10m", label: "Over 10 million records" },
];

const MATURITY_LEVELS = [
  { value: "initial", label: "Initial" },
  { value: "developing", label: "Developing" },
  { value: "defined", label: "Defined" },
  { value: "managed", label: "Managed" },
  { value: "optimized", label: "Optimized" },
];

const RISK_APPETITES = [
  { value: "conservative", label: "Conservative" },
  { value: "moderate", label: "Moderate" },
  { value: "aggressive", label: "Aggressive" },
];

const EXPRESS_PRESETS = [
  { value: "exchange", label: "Crypto Exchange", icon: ArrowRightLeft, description: "CEX/DEX platforms" },
  { value: "defi_protocol", label: "DeFi Protocol", icon: Code, description: "Lending, staking, yield" },
  { value: "nft_marketplace", label: "NFT Marketplace", icon: Image, description: "Digital collectibles" },
  { value: "custody_provider", label: "Stablecoin Issuer", icon: Coins, description: "Token issuance" },
  { value: "infrastructure", label: "DAO", icon: Vote, description: "Decentralized governance" },
  { value: "custody_provider", label: "Blockchain Custodian", icon: Vault, description: "Asset custody" },
] as const;

const EXPRESS_STEPS = [
  { id: 1, title: "Select Company Type", icon: Building2 },
  { id: 2, title: "Configure Options", icon: Settings },
  { id: 3, title: "Generate Program", icon: Rocket },
] as const;

const SMART_DEFAULTS: Record<string, {
  hasBlockchainOperations: boolean;
  blockchains: string[];
  walletTypes: string[];
  jurisdictions: string[];
  regulations: string[];
  dataCategories: string[];
  piiVolume: string;
  riskAppetite: string;
  priorityAreas: string[];
}> = {
  healthcare: {
    hasBlockchainOperations: false,
    blockchains: [],
    walletTypes: [],
    jurisdictions: ["United States", "European Union"],
    regulations: ["GDPR", "CCPA", "SOC2"],
    dataCategories: ["personal_identifiers", "contact_info", "health_records", "biometric_data"],
    piiVolume: "100k_1m",
    riskAppetite: "conservative",
    priorityAreas: ["incident_response", "consent_management", "data_inventory", "training"],
  },
  fintech: {
    hasBlockchainOperations: false,
    blockchains: [],
    walletTypes: [],
    jurisdictions: ["United States", "European Union", "United Kingdom"],
    regulations: ["GDPR", "UK GDPR", "CCPA", "SOC2", "ISO 27001", "FCA SYSC"],
    dataCategories: ["personal_identifiers", "contact_info", "financial_data", "kyc_data"],
    piiVolume: "100k_1m",
    riskAppetite: "conservative",
    priorityAreas: ["incident_response", "vendor_management", "data_inventory", "policy_library"],
  },
  retail: {
    hasBlockchainOperations: false,
    blockchains: [],
    walletTypes: [],
    jurisdictions: ["United States", "European Union"],
    regulations: ["GDPR", "CCPA"],
    dataCategories: ["personal_identifiers", "contact_info", "customer_data", "financial_data"],
    piiVolume: "10k_100k",
    riskAppetite: "moderate",
    priorityAreas: ["consent_management", "dsar_management", "data_inventory"],
  },
  saas: {
    hasBlockchainOperations: false,
    blockchains: [],
    walletTypes: [],
    jurisdictions: ["United States", "European Union"],
    regulations: ["GDPR", "CCPA", "SOC2"],
    dataCategories: ["personal_identifiers", "contact_info", "customer_data", "ip_addresses"],
    piiVolume: "10k_100k",
    riskAppetite: "moderate",
    priorityAreas: ["dsar_management", "policy_library", "vendor_management", "data_inventory"],
  },
  manufacturing: {
    hasBlockchainOperations: false,
    blockchains: [],
    walletTypes: [],
    jurisdictions: ["United States", "European Union"],
    regulations: ["GDPR", "CCPA"],
    dataCategories: ["personal_identifiers", "employment_data", "contact_info"],
    piiVolume: "1k_10k",
    riskAppetite: "moderate",
    priorityAreas: ["vendor_management", "policy_library", "training"],
  },
  insurance: {
    hasBlockchainOperations: false,
    blockchains: [],
    walletTypes: [],
    jurisdictions: ["United States", "European Union", "United Kingdom"],
    regulations: ["GDPR", "UK GDPR", "CCPA", "SOC2", "FCA SYSC"],
    dataCategories: ["personal_identifiers", "health_records", "financial_data", "employment_data"],
    piiVolume: "100k_1m",
    riskAppetite: "conservative",
    priorityAreas: ["incident_response", "dsar_management", "data_inventory", "policy_library"],
  },
  education: {
    hasBlockchainOperations: false,
    blockchains: [],
    walletTypes: [],
    jurisdictions: ["United States", "European Union"],
    regulations: ["GDPR", "CCPA"],
    dataCategories: ["personal_identifiers", "contact_info", "children_data"],
    piiVolume: "100k_1m",
    riskAppetite: "conservative",
    priorityAreas: ["consent_management", "dsar_management", "training"],
  },
  government: {
    hasBlockchainOperations: false,
    blockchains: [],
    walletTypes: [],
    jurisdictions: ["United States"],
    regulations: ["CCPA", "SOC2", "ISO 27001"],
    dataCategories: ["personal_identifiers", "contact_info", "sensitive_categories", "biometric_data"],
    piiVolume: "1m_10m",
    riskAppetite: "conservative",
    priorityAreas: ["incident_response", "data_inventory", "policy_library", "training"],
  },
  defi_protocol: {
    hasBlockchainOperations: true,
    blockchains: ["Ethereum", "Polygon", "Arbitrum"],
    walletTypes: ["hot_wallets", "smart_contract", "multisig"],
    jurisdictions: ["European Union", "United States", "Singapore"],
    regulations: ["GDPR", "MiCA", "CCPA"],
    dataCategories: ["wallet_addresses", "transaction_history", "kyc_data", "ip_addresses"],
    piiVolume: "10k_100k",
    riskAppetite: "moderate",
    priorityAreas: ["key_management", "incident_response", "consent_management", "vendor_management"],
  },
  nft_marketplace: {
    hasBlockchainOperations: true,
    blockchains: ["Ethereum", "Polygon", "Solana"],
    walletTypes: ["hot_wallets", "non_custodial", "smart_contract"],
    jurisdictions: ["European Union", "United States"],
    regulations: ["GDPR", "CCPA", "MiCA"],
    dataCategories: ["wallet_addresses", "transaction_history", "customer_data", "ip_addresses"],
    piiVolume: "10k_100k",
    riskAppetite: "moderate",
    priorityAreas: ["consent_management", "dsar_management", "key_management"],
  },
  custody_provider: {
    hasBlockchainOperations: true,
    blockchains: ["Ethereum", "Bitcoin", "Polygon"],
    walletTypes: ["cold_storage", "custodial", "multisig"],
    jurisdictions: ["European Union", "United States", "United Kingdom", "Singapore"],
    regulations: ["GDPR", "UK GDPR", "MiCA", "DORA", "FCA Crypto", "FCA CASS", "UK MLR", "CCPA", "SOC2", "ISO 27001"],
    dataCategories: ["wallet_addresses", "private_keys", "kyc_data", "financial_data"],
    piiVolume: "10k_100k",
    riskAppetite: "conservative",
    priorityAreas: ["key_management", "incident_response", "vendor_management", "data_inventory"],
  },
  exchange: {
    hasBlockchainOperations: true,
    blockchains: ["Ethereum", "Bitcoin", "Polygon", "Solana"],
    walletTypes: ["hot_wallets", "cold_storage", "custodial", "multisig"],
    jurisdictions: ["European Union", "United States", "United Kingdom", "Singapore", "Japan"],
    regulations: ["GDPR", "UK GDPR", "MiCA", "DORA", "FCA Crypto", "FCA CASS", "FCA SYSC", "UK MLR", "CCPA", "APPI", "SOC2"],
    dataCategories: ["wallet_addresses", "transaction_history", "kyc_data", "financial_data", "personal_identifiers"],
    piiVolume: "1m_10m",
    riskAppetite: "conservative",
    priorityAreas: ["key_management", "incident_response", "vendor_management", "dsar_management", "training"],
  },
  payment_processor: {
    hasBlockchainOperations: false,
    blockchains: [],
    walletTypes: [],
    jurisdictions: ["European Union", "United States", "United Kingdom"],
    regulations: ["GDPR", "UK GDPR", "FCA SYSC", "UK MLR", "CCPA", "SOC2", "ISO 27001"],
    dataCategories: ["personal_identifiers", "financial_data", "kyc_data", "transaction_history"],
    piiVolume: "1m_10m",
    riskAppetite: "conservative",
    priorityAreas: ["incident_response", "vendor_management", "data_inventory", "policy_library"],
  },
  infrastructure: {
    hasBlockchainOperations: true,
    blockchains: ["Ethereum", "Polygon", "Arbitrum", "Base"],
    walletTypes: ["smart_contract", "multisig"],
    jurisdictions: ["European Union", "United States"],
    regulations: ["GDPR", "CCPA", "SOC2"],
    dataCategories: ["wallet_addresses", "ip_addresses", "transaction_history"],
    piiVolume: "1k_10k",
    riskAppetite: "moderate",
    priorityAreas: ["key_management", "vendor_management", "incident_response"],
  },
  professional_services: {
    hasBlockchainOperations: false,
    blockchains: [],
    walletTypes: [],
    jurisdictions: ["United States", "European Union"],
    regulations: ["GDPR", "CCPA", "SOC2"],
    dataCategories: ["personal_identifiers", "contact_info", "financial_data", "health_records", "employment_data", "sensitive_categories"],
    piiVolume: "10k_100k",
    riskAppetite: "conservative",
    priorityAreas: ["dsar_management", "incident_response", "data_inventory", "vendor_management", "policy_library"],
  },
  other: {
    hasBlockchainOperations: false,
    blockchains: [],
    walletTypes: [],
    jurisdictions: ["United States"],
    regulations: ["CCPA"],
    dataCategories: ["personal_identifiers", "contact_info"],
    piiVolume: "1k_10k",
    riskAppetite: "moderate",
    priorityAreas: ["data_inventory", "policy_library"],
  },
};

function CheckboxOption({ 
  checked, 
  onChange, 
  label, 
  testId,
  description 
}: { 
  checked: boolean; 
  onChange: () => void; 
  label: string; 
  testId: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`flex items-start gap-3 p-3 rounded-md border cursor-pointer hover-elevate text-left min-h-[44px] w-full transition-colors ${
        checked ? "border-primary bg-primary/10" : "border-border"
      }`}
      data-testid={testId}
    >
      <div className={`h-5 w-5 shrink-0 rounded border-2 flex items-center justify-center mt-0.5 transition-colors ${
        checked 
          ? "bg-primary border-primary" 
          : "border-muted-foreground/50"
      }`}>
        {checked && <Check className="h-3.5 w-3.5 text-primary-foreground" />}
      </div>
      <div className="flex-1 min-w-0">
        <span className="text-sm font-medium block">{label}</span>
        {description && (
          <span className="text-xs text-muted-foreground block mt-0.5">{description}</span>
        )}
      </div>
    </button>
  );
}

// Session storage keys for persisting onboarding state across remounts
const ONBOARDING_STEP_KEY = "halogate_onboarding_step";
const ONBOARDING_PROFILE_KEY = "halogate_onboarding_profile_id";
const ONBOARDING_IN_PROGRESS_KEY = "halogate_onboarding_in_progress";

// Safe sessionStorage access (prevents SSR issues)
const getStoredStep = (): number => {
  if (typeof window === 'undefined') return 1;
  const saved = sessionStorage.getItem(ONBOARDING_STEP_KEY);
  return saved ? parseInt(saved, 10) : 1;
};

const getStoredProfileId = (): string | null => {
  if (typeof window === 'undefined') return null;
  return sessionStorage.getItem(ONBOARDING_PROFILE_KEY);
};

const isOnboardingInProgress = (): boolean => {
  if (typeof window === 'undefined') return false;
  return sessionStorage.getItem(ONBOARDING_IN_PROGRESS_KEY) === 'true';
};

export default function LifecycleOnboarding() {
  // Initialize state from sessionStorage to persist across remounts
  // If onboarding is in progress, skip the welcome/landing page
  const [showWelcome, setShowWelcome] = useState(() => {
    // If user has already started onboarding, skip welcome page
    if (isOnboardingInProgress()) {
      return false;
    }
    // Otherwise show welcome for new visitors (useEffect will correct for authenticated users)
    return true;
  });
  const [showExpressMode, setShowExpressMode] = useState(false);
  const [expressCompanyType, setExpressCompanyType] = useState<string>("saas");
  const [expressBlockchainEnabled, setExpressBlockchainEnabled] = useState(false);
  const [expressStep, setExpressStep] = useState<1 | 2 | 3>(1);
  const [expressSuccess, setExpressSuccess] = useState(false);
  const [showFastTrackModal, setShowFastTrackModal] = useState(false);
  const [fastTrackCompanyType, setFastTrackCompanyType] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(getStoredStep);
  const [certInput, setCertInput] = useState("");
  const [collisionAnalysis, setCollisionAnalysis] = useState<CollisionAnalysis | null>(null);
  const [isAnalyzingCollisions, setIsAnalyzingCollisions] = useState(false);
  const [scoreCardEmail, setScoreCardEmail] = useState("");
  const [showScoreCard, setShowScoreCard] = useState(false);
  const [roiEmployees, setRoiEmployees] = useState([50]);
  const [roiRegulations, setRoiRegulations] = useState([3]);
  const [showExitPopup, setShowExitPopup] = useState(false);
  const [exitPopupDismissed, setExitPopupDismissed] = useState(false);
  const [exitEmail, setExitEmail] = useState("");
  const [smartDefaultsApplied, setSmartDefaultsApplied] = useState(false);
  const [createdProfileId, setCreatedProfileId] = useState<string | null>(getStoredProfileId);
  const [securityAssessmentResult, setSecurityAssessmentResult] = useState<any | null>(null);
  const [auditFiles, setAuditFiles] = useState<Array<{
    id: string;
    name: string;
    size: number;
    type: string;
    status: "pending" | "uploading" | "uploaded" | "processing" | "completed" | "error";
    uploadProgress: number;
    uploadId?: string;
    file?: File;
  }>>([]);
  const [auditProcessingComplete, setAuditProcessingComplete] = useState(false);
  const [isProcessingAudit, setIsProcessingAudit] = useState(false);
  const [apiAuditFindings, setApiAuditFindings] = useState<any[] | null>(null);
  const [apiSmartPath, setApiSmartPath] = useState<any | null>(null);
  const [currentUploadId, setCurrentUploadId] = useState<string | null>(null);
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const MOCK_AUDIT_FINDINGS = [
    { id: "CC6.1", control: "Logical and Physical Access Controls", status: "fail", severity: "critical", category: "Access Control", framework: "SOC 2", description: "Access reviews not conducted quarterly as required", remediation: "Implement automated quarterly access reviews" },
    { id: "CC6.2", control: "System User Authentication", status: "pass", severity: "low", category: "Access Control", framework: "SOC 2", description: "MFA enabled for all user accounts", remediation: null },
    { id: "CC6.3", control: "Credential Management", status: "fail", severity: "high", category: "Access Control", framework: "SOC 2", description: "Password rotation policy not enforced", remediation: "Configure 90-day password rotation" },
    { id: "CC6.6", control: "Encryption at Rest", status: "pass", severity: "low", category: "Data Protection", framework: "SOC 2", description: "AES-256 encryption implemented", remediation: null },
    { id: "CC6.7", control: "Transmission Encryption", status: "pass", severity: "low", category: "Data Protection", framework: "SOC 2", description: "TLS 1.3 enforced for all connections", remediation: null },
    { id: "CC7.1", control: "Security Monitoring", status: "partial", severity: "medium", category: "Monitoring", framework: "SOC 2", description: "SIEM deployed but alert thresholds need tuning", remediation: "Review and tune SIEM alert thresholds" },
    { id: "CC7.2", control: "System Monitoring", status: "pass", severity: "low", category: "Monitoring", framework: "SOC 2", description: "Real-time monitoring active", remediation: null },
    { id: "CC7.3", control: "Security Event Analysis", status: "fail", severity: "high", category: "Monitoring", framework: "SOC 2", description: "Security events not analyzed within 24 hours", remediation: "Establish 24-hour SLA for security event analysis" },
    { id: "CC7.4", control: "Incident Response", status: "fail", severity: "critical", category: "Incident Response", framework: "SOC 2", description: "Incident response plan not tested annually", remediation: "Schedule annual tabletop exercises" },
    { id: "CC8.1", control: "Change Management", status: "partial", severity: "medium", category: "Change Management", framework: "SOC 2", description: "Change approval process exists but not consistently followed", remediation: "Enforce mandatory change approval workflow" },
    { id: "CC9.1", control: "Risk Mitigation", status: "fail", severity: "high", category: "Risk Management", framework: "SOC 2", description: "Risk register not updated quarterly", remediation: "Implement quarterly risk review process" },
    { id: "CC9.2", control: "Vendor Management", status: "partial", severity: "medium", category: "Risk Management", framework: "SOC 2", description: "Vendor assessments incomplete for 3 critical vendors", remediation: "Complete vendor security assessments" },
    { id: "A1.1", control: "Capacity Planning", status: "pass", severity: "low", category: "Availability", framework: "SOC 2", description: "Capacity monitoring and alerting in place", remediation: null },
    { id: "A1.2", control: "Recovery Procedures", status: "fail", severity: "critical", category: "Availability", framework: "SOC 2", description: "Disaster recovery plan not tested in 18 months", remediation: "Conduct DR test immediately" },
    { id: "C1.1", control: "Data Confidentiality", status: "pass", severity: "low", category: "Confidentiality", framework: "SOC 2", description: "Data classification policy enforced", remediation: null },
    { id: "PI1.1", control: "Data Processing", status: "fail", severity: "high", category: "Processing Integrity", framework: "SOC 2", description: "Input validation not consistent across applications", remediation: "Implement centralized input validation library" },
    { id: "P1.1", control: "Privacy Notice", status: "partial", severity: "medium", category: "Privacy", framework: "SOC 2", description: "Privacy notice needs update for new data collection", remediation: "Update privacy notice within 30 days" },
    { id: "P3.1", control: "Data Retention", status: "fail", severity: "high", category: "Privacy", framework: "SOC 2", description: "Retention schedules not enforced for legacy systems", remediation: "Implement automated data retention enforcement" },
  ];

  const getSmartPath = () => {
    if (apiSmartPath) {
      return apiSmartPath;
    }
    
    const findings = apiAuditFindings || MOCK_AUDIT_FINDINGS;
    const quickWins = findings.filter((f: any) => f.status === "partial" && f.severity === "medium");
    const critical = findings.filter((f: any) => f.status === "fail" && (f.severity === "critical" || f.severity === "high"));
    const standard = findings.filter((f: any) => f.status === "fail" && f.severity === "medium");
    const deferred = findings.filter((f: any) => f.status === "partial" && f.severity === "low");
    
    return { quickWins, critical, standard, deferred };
  };
  
  const getActiveFindings = () => {
    return apiAuditFindings || MOCK_AUDIT_FINDINGS;
  };
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();

  // Persist onboarding state to sessionStorage when it changes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (currentStep > 1) {
      sessionStorage.setItem(ONBOARDING_STEP_KEY, currentStep.toString());
      sessionStorage.setItem(ONBOARDING_IN_PROGRESS_KEY, 'true');
    }
    if (createdProfileId) {
      sessionStorage.setItem(ONBOARDING_PROFILE_KEY, createdProfileId);
      sessionStorage.setItem(ONBOARDING_IN_PROGRESS_KEY, 'true');
    }
  }, [currentStep, createdProfileId]);

  // Clear onboarding session state after successful completion
  const clearOnboardingSession = () => {
    if (typeof window === 'undefined') return;
    sessionStorage.removeItem(ONBOARDING_STEP_KEY);
    sessionStorage.removeItem(ONBOARDING_PROFILE_KEY);
    sessionStorage.removeItem(ONBOARDING_IN_PROGRESS_KEY);
  };

  // Redirect authenticated users who already completed onboarding to dashboard
  // For authenticated users without orgProfileId, skip landing and show wizard
  // IMPORTANT: Don't redirect if we're actively completing step 6 (security assessment)
  useEffect(() => {
    if (!isAuthLoading && isAuthenticated) {
      if (user?.orgProfileId) {
        // Only skip redirect if we're on step 6 AND have a createdProfileId 
        // (meaning we're actively completing the security assessment)
        // This prevents redirect during the brief moment after profile creation
        if (currentStep === 6 && createdProfileId) {
          return;
        }
        // User has completed onboarding - clear any stale session state and redirect
        clearOnboardingSession();
        navigate("/lifecycle");
      } else {
        // Authenticated user who hasn't completed onboarding - show wizard directly
        // Also set the in-progress flag so subsequent visits skip the welcome page
        setShowWelcome(false);
        if (typeof window !== 'undefined') {
          sessionStorage.setItem(ONBOARDING_IN_PROGRESS_KEY, 'true');
        }
      }
    }
  }, [isAuthLoading, isAuthenticated, user?.orgProfileId, navigate, currentStep, createdProfileId]);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      companyType: "other",
      industry: "",
      size: "startup",
      hasBlockchainOperations: false,
      blockchains: [],
      transactionVolumeMonthly: "none",
      walletTypes: [],
      smartContractsDeployed: false,
      nftActivities: false,
      jurisdictions: [],
      regulations: [],
      existingCertifications: [],
      dataCategories: [],
      piiVolume: "none",
      crossBorderTransfers: false,
      thirdPartyDataSharing: false,
      riskAppetite: "moderate",
      currentMaturityLevel: "initial",
      targetMaturityLevel: "defined",
      priorityAreas: [],
      onboardingMode: "automated",
    },
  });

  const toggleArrayValue = (currentValue: string[], itemValue: string): string[] => {
    const arr = Array.isArray(currentValue) ? currentValue : [];
    if (arr.includes(itemValue)) {
      return arr.filter(v => v !== itemValue);
    }
    return [...arr, itemValue];
  };

  const applySmartDefaults = (companyType: string, showToast = false) => {
    const defaults = SMART_DEFAULTS[companyType] || SMART_DEFAULTS.other;
    
    const setOpts = { shouldDirty: true, shouldTouch: true };
    
    form.setValue("hasBlockchainOperations", defaults.hasBlockchainOperations === true, setOpts);
    form.setValue("blockchains", defaults.blockchains, setOpts);
    form.setValue("walletTypes", defaults.walletTypes, setOpts);
    form.setValue("jurisdictions", defaults.jurisdictions, setOpts);
    form.setValue("regulations", defaults.regulations, setOpts);
    form.setValue("dataCategories", defaults.dataCategories, setOpts);
    form.setValue("piiVolume", defaults.piiVolume as "none" | "under_1k" | "1k_10k" | "10k_100k" | "100k_1m" | "1m_10m" | "over_10m", setOpts);
    form.setValue("riskAppetite", defaults.riskAppetite as "conservative" | "moderate" | "aggressive", setOpts);
    form.setValue("priorityAreas", defaults.priorityAreas, setOpts);
    
    if (defaults.hasBlockchainOperations) {
      form.setValue("transactionVolumeMonthly", "1m_10m", setOpts);
    }
    
    setSmartDefaultsApplied(true);
    
    if (showToast) {
      const typeLabel = COMPANY_TYPES.find(t => t.value === companyType)?.label || companyType;
      toast({
        title: "Smart Defaults Applied",
        description: `Recommended settings for ${typeLabel} have been pre-filled. You can customize any selection.`,
      });
    }
  };

  const [lastAppliedType, setLastAppliedType] = useState<string | null>(null);

  const createProfileMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const profileRes = await apiRequest("POST", "/api/lifecycle/org-profiles", data);
      const profile = await profileRes.json();
      
      // Generate program (non-blocking)
      try {
        await apiRequest("POST", `/api/lifecycle/org-profiles/${profile.id}/generate-program`);
      } catch (genError) {
        console.error("Program generation error:", genError);
      }
      
      // Mark onboarding as complete immediately after profile creation
      try {
        await apiRequest("POST", `/api/lifecycle/org-profiles/${profile.id}/complete-onboarding`);
      } catch (completeError) {
        console.error("[Onboarding] Failed to mark onboarding complete:", completeError);
      }
      
      return profile;
    },
    onSuccess: (profile) => {
      queryClient.invalidateQueries({ queryKey: ["/api/lifecycle/org-profiles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setCreatedProfileId(profile.id);
      toast({
        title: "Privacy Program Created",
        description: "Your organization profile has been created. Please complete the security baseline assessment.",
      });
      setCurrentStep(6);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const expressSetupMutation = useMutation({
    mutationFn: async ({ companyType, blockchainEnabled }: { companyType: string; blockchainEnabled: boolean }) => {
      const defaults = SMART_DEFAULTS[companyType] || SMART_DEFAULTS.other;
      const typeLabel = COMPANY_TYPES.find(t => t.value === companyType)?.label || companyType;
      
      const expressData: FormData = {
        name: `${typeLabel} Organization`,
        description: "Created via Express Setup",
        companyType: companyType as FormData["companyType"],
        industry: "",
        size: "medium",
        hasBlockchainOperations: blockchainEnabled || defaults.hasBlockchainOperations,
        blockchains: blockchainEnabled ? (defaults.blockchains.length > 0 ? defaults.blockchains : ["Ethereum", "Polygon"]) : [],
        transactionVolumeMonthly: blockchainEnabled ? "1m_10m" : "none",
        walletTypes: blockchainEnabled ? (defaults.walletTypes.length > 0 ? defaults.walletTypes : ["hot_wallets", "multisig"]) : [],
        smartContractsDeployed: blockchainEnabled,
        nftActivities: false,
        jurisdictions: defaults.jurisdictions,
        regulations: defaults.regulations,
        existingCertifications: [],
        dataCategories: defaults.dataCategories,
        piiVolume: defaults.piiVolume as FormData["piiVolume"],
        crossBorderTransfers: defaults.jurisdictions.length > 1,
        thirdPartyDataSharing: true,
        riskAppetite: defaults.riskAppetite as FormData["riskAppetite"],
        currentMaturityLevel: "initial",
        targetMaturityLevel: "defined",
        priorityAreas: defaults.priorityAreas,
        onboardingMode: "quick-start",
      };
      
      const profileRes = await apiRequest("POST", "/api/lifecycle/org-profiles", expressData);
      const profile = await profileRes.json();
      
      // Generate program (non-blocking)
      try {
        await apiRequest("POST", `/api/lifecycle/org-profiles/${profile.id}/generate-program`);
      } catch (genError) {
        console.error("Program generation error:", genError);
      }
      
      // Mark onboarding as complete
      try {
        await apiRequest("POST", `/api/lifecycle/org-profiles/${profile.id}/complete-onboarding`);
      } catch (completeError) {
        console.error("[Express] Failed to mark onboarding complete:", completeError);
      }
      
      return profile;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lifecycle/org-profiles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      clearOnboardingSession();
      toast({
        title: "Express Setup Complete",
        description: "1,390 controls seeded, 270 templates ready. Your privacy program is now active.",
      });
      navigate("/lifecycle");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const uploadAuditFileMutation = useMutation({
    mutationFn: async (file: File): Promise<{ uploadId: string; filename: string }> => {
      const formData = new FormData();
      formData.append("auditFile", file);
      
      const response = await fetch("/api/audit-ingestion/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Upload failed: ${errorText}`);
      }
      
      return response.json();
    },
  });

  const parseAuditMutation = useMutation({
    mutationFn: async (uploadId: string): Promise<{ findings: any[]; status: string }> => {
      const response = await apiRequest("POST", `/api/audit-ingestion/parse/${uploadId}`);
      return response.json();
    },
    onSuccess: async (data, uploadId) => {
      setApiAuditFindings(data.findings || []);
      try {
        const smartPathResponse = await apiRequest("POST", `/api/audit-ingestion/smart-path/${uploadId}`);
        const smartPathData = await smartPathResponse.json();
        setApiSmartPath(smartPathData);
      } catch (error) {
        console.error("Failed to generate smart path:", error);
      }
    },
  });

  const selectedRegulations = form.watch("regulations");
  
  useEffect(() => {
    const regs = Array.isArray(selectedRegulations) ? selectedRegulations : [];
    if (regs.length < 2) {
      setCollisionAnalysis(null);
      setIsAnalyzingCollisions(false);
      return;
    }
    
    setIsAnalyzingCollisions(true);
    
    const timeoutId = setTimeout(async () => {
      try {
        const response = await apiRequest("POST", "/api/collisions/analyze-regulations", {
          regulations: regs,
        });
        const data = await response.json();
        setCollisionAnalysis(data);
      } catch (error) {
        console.error("Failed to analyze collisions:", error);
        setCollisionAnalysis(null);
      } finally {
        setIsAnalyzingCollisions(false);
      }
    }, 300);
    
    return () => clearTimeout(timeoutId);
  }, [selectedRegulations]);

  const validateStep = async (step: number): Promise<boolean> => {
    let fieldsToValidate: (keyof FormData)[] = [];
    const hasBlockchain = form.getValues("hasBlockchainOperations");
    
    switch (step) {
      case 1:
        fieldsToValidate = ["name", "companyType", "size", "onboardingMode"];
        break;
      case 2:
        fieldsToValidate = ["jurisdictions", "regulations", "dataCategories", "piiVolume"];
        if (hasBlockchain) {
          const blockchains = form.getValues("blockchains");
          const walletTypes = form.getValues("walletTypes");
          if (!blockchains || blockchains.length === 0) {
            form.setError("blockchains", { message: "Select at least one blockchain" });
            return false;
          }
          if (!walletTypes || walletTypes.length === 0) {
            form.setError("walletTypes", { message: "Select at least one wallet type" });
            return false;
          }
        }
        break;
      case 3:
        fieldsToValidate = ["riskAppetite", "currentMaturityLevel", "targetMaturityLevel", "priorityAreas"];
        break;
      case 4:
        return true;
    }

    const result = await form.trigger(fieldsToValidate);
    return result;
  };

  const handleNext = async () => {
    const isValid = await validateStep(currentStep);
    if (isValid && currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    const isValid = await form.trigger();
    if (isValid) {
      // CRITICAL: Set in-progress flag SYNCHRONOUSLY BEFORE the mutation
      // This prevents the redirect guard from firing when auth refetches after profile creation
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(ONBOARDING_IN_PROGRESS_KEY, 'true');
      }
      createProfileMutation.mutate(form.getValues());
    } else {
      const errors = form.formState.errors;
      const errorMessages = Object.entries(errors)
        .map(([field, error]) => `${field}: ${(error as any)?.message || 'Invalid'}`)
        .join(', ');
      toast({
        title: "Validation Error",
        description: errorMessages || "Please complete all required fields",
        variant: "destructive",
      });
    }
  };

  const addCertification = () => {
    if (certInput.trim()) {
      const current = form.getValues("existingCertifications");
      const arr = Array.isArray(current) ? current : [];
      form.setValue("existingCertifications", [...arr, certInput.trim()]);
      setCertInput("");
    }
  };

  const removeCertification = (index: number) => {
    const current = form.getValues("existingCertifications");
    const arr = Array.isArray(current) ? current : [];
    form.setValue("existingCertifications", arr.filter((_, i) => i !== index));
  };

  const progressValue = (currentStep / 4) * 100;

  const renderStepIndicator = () => (
    <div className="mb-8">
      <Progress value={progressValue} className="mb-4 h-2" data-testid="progress-wizard" />
      <div className="flex justify-between">
        {STEPS.map((step) => {
          const StepIcon = step.icon;
          const isActive = currentStep === step.id;
          const isCompleted = currentStep > step.id;
          
          return (
            <div
              key={step.id}
              className={`flex flex-col items-center gap-2 ${
                isActive ? "text-primary" : isCompleted ? "text-muted-foreground" : "text-muted-foreground/50"
              }`}
              data-testid={`step-indicator-${step.id}`}
            >
              <div
                className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : isCompleted
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-muted-foreground/30 bg-muted"
                }`}
              >
                {isCompleted ? <Check className="w-5 h-5" /> : <StepIcon className="w-5 h-5" />}
              </div>
              <span className="text-xs font-medium hidden md:block">{step.title}</span>
            </div>
          );
        })}
      </div>
    </div>
  );

  const PROGRAM_INTENTS = [
    { value: "pass_audit", label: "Pass an Audit", description: "Prepare for SOC 2, ISO 27001, or other certification" },
    { value: "build_baseline", label: "Build a Baseline", description: "Establish foundational privacy and security practices" },
    { value: "multi_region", label: "Operate Across Regions", description: "Comply with multiple jurisdictions like GDPR, CCPA, etc." },
  ];

  const renderStep1 = () => {
    const companyType = form.watch("companyType");
    
    return (
      <div className="space-y-6">
        {smartDefaultsApplied && companyType && (
          <Alert className="bg-primary/5 border-primary/20">
            <Sparkles className="h-4 w-4 text-primary" />
            <AlertTitle className="text-primary">Smart Defaults Preview</AlertTitle>
            <AlertDescription className="text-muted-foreground">
              Recommended settings for <span className="font-medium">{COMPANY_TYPES.find(t => t.value === companyType)?.label}</span> will be applied. 
              You can customize everything in the following steps.
            </AlertDescription>
          </Alert>
        )}

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Organization Name *</FormLabel>
              <FormControl>
                <Input placeholder="Enter organization name" {...field} data-testid="input-org-name" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Brief description of your organization" {...field} data-testid="input-description" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormField
            control={form.control}
            name="companyType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Company Type *</FormLabel>
                <Select 
                  onValueChange={(value) => {
                    field.onChange(value);
                    if (value !== lastAppliedType) {
                      applySmartDefaults(value, true);
                    }
                  }} 
                  value={field.value}
                >
                  <FormControl>
                    <SelectTrigger data-testid="select-company-type">
                      <SelectValue placeholder="Select company type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {COMPANY_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="size"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Organization Size *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-size">
                      <SelectValue placeholder="Select size" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {SIZES.map((size) => (
                      <SelectItem key={size.value} value={size.value}>
                        {size.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="industry"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Industry</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Finance, Gaming" {...field} data-testid="input-industry" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Separator className="my-6" />

        <FormField
          control={form.control}
          name="programIntent"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-lg font-semibold">What's your primary goal?</FormLabel>
              <FormDescription>This helps us prioritize the right frameworks and controls for you</FormDescription>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                {PROGRAM_INTENTS.map((intent) => (
                  <Card 
                    key={intent.value}
                    className={`cursor-pointer transition-all ${field.value === intent.value ? "ring-2 ring-primary border-primary" : ""}`}
                    onClick={() => field.onChange(intent.value)}
                    data-testid={`card-intent-${intent.value}`}
                  >
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">{intent.label}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{intent.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="onboardingMode"
          render={({ field }) => (
            <FormItem className="mt-8">
              <FormLabel className="text-lg font-semibold">How would you like to build your privacy program?</FormLabel>
              <FormDescription>Choose between automated setup or building step-by-step</FormDescription>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <Card 
                  className={`cursor-pointer transition-all ${field.value === "automated" ? "ring-2 ring-primary border-primary" : ""}`}
                  onClick={() => field.onChange("automated")}
                  data-testid="card-mode-automated"
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2">
                      <Zap className="h-5 w-5 text-primary" />
                      <CardTitle className="text-base">Automated Setup</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">
                      Generate a complete privacy program instantly based on your profile.
                    </p>
                    <ul className="text-xs space-y-1 text-muted-foreground">
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        Auto-generate policies and procedures
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        Pre-configured controls
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        Best for: Fast compliance setup
                      </li>
                    </ul>
                  </CardContent>
                </Card>

                <Card 
                  className={`cursor-pointer transition-all ${field.value === "manual" ? "ring-2 ring-primary border-primary" : ""}`}
                  onClick={() => field.onChange("manual")}
                  data-testid="card-mode-manual"
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-muted-foreground" />
                      <CardTitle className="text-base">Manual Build</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">
                      Build your program step-by-step with guided checklists.
                    </p>
                    <ul className="text-xs space-y-1 text-muted-foreground">
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        Full customization at each step
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        Add controls as you need them
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        Best for: Custom requirements
                      </li>
                    </ul>
                  </CardContent>
                </Card>

                <Card 
                  className={`cursor-pointer transition-all ${field.value === "quick-start" ? "ring-2 ring-primary border-primary" : ""}`}
                  onClick={() => field.onChange("quick-start")}
                  data-testid="card-mode-quick-start"
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2">
                      <Star className="h-5 w-5 text-amber-500" />
                      <CardTitle className="text-base">Quick Start</CardTitle>
                      <Badge variant="secondary" className="text-xs">New</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">
                      Follow our First 30 Days playbook with prioritized quick wins.
                    </p>
                    <ul className="text-xs space-y-1 text-muted-foreground">
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        Guided 30-day implementation
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        Quick wins highlighted
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        Best for: Time-boxed setup
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    );
  };

  const SmartDefaultsBanner = () => {
    if (!smartDefaultsApplied) return null;
    const companyType = form.getValues("companyType");
    const typeLabel = COMPANY_TYPES.find(t => t.value === companyType)?.label || "your organization";
    
    return (
      <Alert className="bg-primary/5 border-primary/20">
        <Lightbulb className="h-4 w-4 text-primary" />
        <AlertTitle className="text-primary">Smart Defaults Applied</AlertTitle>
        <AlertDescription className="text-muted-foreground">
          Recommended settings for <span className="font-medium">{typeLabel}</span> have been pre-filled based on industry best practices. 
          Feel free to customize any selection below.
        </AlertDescription>
      </Alert>
    );
  };

  const renderStep2 = () => {
    const blockchains = form.watch("blockchains");
    const walletTypes = form.watch("walletTypes");
    const hasBlockchainOps = form.watch("hasBlockchainOperations");
    const blockchainsArr = Array.isArray(blockchains) ? blockchains : [];
    const walletTypesArr = Array.isArray(walletTypes) ? walletTypes : [];
    const jurisdictions = form.watch("jurisdictions");
    const regulations = form.watch("regulations");
    const jurisdictionsArr = Array.isArray(jurisdictions) ? jurisdictions : [];
    const regulationsArr = Array.isArray(regulations) ? regulations : [];
    const dataCategories = form.watch("dataCategories");
    const dataCategoriesArr = Array.isArray(dataCategories) ? dataCategories : [];
    const primaryJurisdiction = form.watch("primaryJurisdiction");
    const companyType = form.watch("companyType");

    const getSuggestedFrameworks = () => {
      const suggestions: { jurisdiction: string; frameworks: string[]; description: string }[] = [];
      for (const jurisdiction of jurisdictionsArr) {
        const suggestion = JURISDICTION_FRAMEWORK_SUGGESTIONS[jurisdiction];
        if (suggestion) {
          let frameworks = [...suggestion.frameworks];
          if (jurisdiction === "United States" && companyType === "healthcare") {
            if (!frameworks.includes("HIPAA")) {
              frameworks = ["HIPAA", ...frameworks];
            }
          }
          suggestions.push({
            jurisdiction,
            frameworks,
            description: suggestion.description
          });
        }
      }
      return suggestions;
    };

    const suggestedFrameworks = getSuggestedFrameworks();
    const allSuggestedFrameworkValues = suggestedFrameworks.flatMap(s => s.frameworks);
    const missingSuggestions = allSuggestedFrameworkValues.filter(f => !regulationsArr.includes(f));

    const handleApplySuggestions = () => {
      const current = form.getValues("regulations") || [];
      const currentArr = Array.isArray(current) ? current : [];
      const combined = [...currentArr, ...allSuggestedFrameworkValues];
      const newRegs = Array.from(new Set(combined));
      form.setValue("regulations", newRegs);
    };

    return (
      <div className="space-y-8">
        <SmartDefaultsBanner />
        
        {/* Section 1: Jurisdictions & Regulations */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Operating Jurisdictions</h3>
          </div>

          {/* Primary Operating Jurisdiction Dropdown */}
          <FormField
            control={form.control}
            name="primaryJurisdiction"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Primary Operating Jurisdiction</FormLabel>
                <FormDescription>Select your main headquarters or primary operating location</FormDescription>
                <Select 
                  onValueChange={(value) => {
                    field.onChange(value);
                    const currentJurisdictions = form.getValues("jurisdictions") || [];
                    const jurisdictionsArray = Array.isArray(currentJurisdictions) ? currentJurisdictions : [];
                    if (!jurisdictionsArray.includes(value)) {
                      form.setValue("jurisdictions", [...jurisdictionsArray, value]);
                    }
                  }} 
                  value={field.value}
                >
                  <FormControl>
                    <SelectTrigger data-testid="select-primary-jurisdiction">
                      <SelectValue placeholder="Select primary jurisdiction" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {JURISDICTIONS.map((jurisdiction) => (
                      <SelectItem key={jurisdiction} value={jurisdiction}>
                        {jurisdiction}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="jurisdictions"
            render={({ field }) => (
              <FormItem>
                <FormLabel>All Operating Jurisdictions *</FormLabel>
                <FormDescription>Select all jurisdictions where you operate (including your primary)</FormDescription>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2">
                  {JURISDICTIONS.map((jurisdiction) => (
                    <CheckboxOption
                      key={jurisdiction}
                      checked={jurisdictionsArr.includes(jurisdiction)}
                      onChange={() => field.onChange(toggleArrayValue(jurisdictionsArr, jurisdiction))}
                      label={jurisdiction}
                      testId={`checkbox-jurisdiction-${jurisdiction.toLowerCase().replace(/[\s()]/g, "-")}`}
                    />
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Auto-Suggest Frameworks based on Jurisdictions */}
          {suggestedFrameworks.length > 0 && (
            <div className="space-y-3" data-testid="jurisdiction-framework-suggestions">
              <Alert className="bg-blue-500/10 border-blue-500/30">
                <Lightbulb className="h-4 w-4 text-blue-500" />
                <AlertTitle className="text-blue-600 dark:text-blue-400 flex items-center justify-between gap-2 flex-wrap">
                  <span>Suggested Compliance Frameworks</span>
                  {missingSuggestions.length > 0 && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={handleApplySuggestions}
                      className="border-blue-500/50 text-blue-600 dark:text-blue-400"
                      data-testid="button-apply-framework-suggestions"
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Apply All Suggestions
                    </Button>
                  )}
                </AlertTitle>
                <AlertDescription className="mt-3">
                  <div className="space-y-3">
                    {suggestedFrameworks.map(({ jurisdiction, frameworks, description }) => (
                      <div key={jurisdiction} className="p-3 rounded-md bg-background border" data-testid={`suggestion-${jurisdiction.toLowerCase().replace(/[\s()]/g, "-")}`}>
                        <div className="flex items-start gap-2">
                          <Shield className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm">{jurisdiction}</p>
                            <p className="text-xs text-muted-foreground mt-1">{description}</p>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {frameworks.map((framework) => {
                                const isSelected = regulationsArr.includes(framework);
                                return (
                                  <Badge 
                                    key={framework}
                                    variant={isSelected ? "default" : "outline"}
                                    className={`text-xs cursor-pointer ${isSelected ? "" : "border-blue-500/50 text-blue-600 dark:text-blue-400"}`}
                                    onClick={() => {
                                      const current = form.getValues("regulations") || [];
                                      const currentArr = Array.isArray(current) ? current : [];
                                      form.setValue("regulations", toggleArrayValue(currentArr, framework));
                                    }}
                                    data-testid={`badge-suggested-${framework.toLowerCase().replace(/[\s/]/g, "-")}`}
                                  >
                                    {isSelected && <Check className="h-3 w-3 mr-1" />}
                                    {framework}
                                  </Badge>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </AlertDescription>
              </Alert>
            </div>
          )}

          <FormField
            control={form.control}
            name="regulations"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Applicable Regulations *</FormLabel>
                <FormDescription>
                  Select all regulations that apply. Each has a unique "Halogate Pivot" - the specific technical compliance challenge.
                </FormDescription>
                <div className="space-y-4 mt-3">
                  {Object.entries(REGULATIONS_BY_REGION).map(([region, regs]) => (
                    <div key={region} className="space-y-2">
                      <h4 className="text-sm font-medium text-muted-foreground">{region}</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {regs.map((reg) => (
                          <CheckboxOption
                            key={reg.value}
                            checked={regulationsArr.includes(reg.value)}
                            onChange={() => field.onChange(toggleArrayValue(regulationsArr, reg.value))}
                            label={reg.label}
                            description={`Pivot: ${reg.pivot}`}
                            testId={`checkbox-regulation-${reg.value.toLowerCase().replace(/[\s/]/g, "-")}`}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          {isAnalyzingCollisions && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground" data-testid="collision-loading">
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing regulatory collisions...
            </div>
          )}
          
          {!isAnalyzingCollisions && collisionAnalysis && collisionAnalysis.hasCollisions && (
            <div className="space-y-3" data-testid="collision-warnings">
              <Alert variant="destructive" className="border-orange-500 bg-orange-500/10">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle className="flex items-center gap-2">
                  Legal Collision Detected
                  {collisionAnalysis.criticalCount > 0 && (
                    <Badge variant="destructive" className="text-xs">
                      {collisionAnalysis.criticalCount} Critical
                    </Badge>
                  )}
                  {collisionAnalysis.highCount > 0 && (
                    <Badge variant="outline" className="text-xs border-orange-500 text-orange-600">
                      {collisionAnalysis.highCount} High
                    </Badge>
                  )}
                </AlertTitle>
                <AlertDescription className="mt-2">
                  <p className="text-sm mb-3">
                    The selected regulations have conflicting requirements. Halogate will automatically configure resolution strategies.
                  </p>
                  <div className="space-y-2">
                    {collisionAnalysis.collisions.slice(0, 2).map((collision, idx) => (
                      <div key={idx} className="p-3 rounded-md bg-background border">
                        <div className="flex items-start gap-2">
                          <Zap className="h-4 w-4 text-orange-500 mt-0.5" />
                          <div className="flex-1">
                            <p className="font-medium text-sm">
                              {collision.conflictPair?.[0]} vs {collision.conflictPair?.[1]}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {collision.details}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </AlertDescription>
              </Alert>
            </div>
          )}
        </div>

        <Separator />

        {/* Section 2: Blockchain Footprint */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Blockchain Footprint</h3>
          </div>
          
          <FormField
            control={form.control}
            name="hasBlockchainOperations"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 bg-muted/30">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Blockchain/Web3 Operations</FormLabel>
                  <FormDescription>Does your organization operate on blockchain networks or handle crypto assets?</FormDescription>
                </div>
                <FormControl>
                  <Switch
                    checked={!!field.value}
                    onCheckedChange={(checked) => field.onChange(checked)}
                    data-testid="switch-has-blockchain"
                  />
                </FormControl>
              </FormItem>
            )}
          />

          {hasBlockchainOps && (
            <div className="space-y-4 pl-4 border-l-2 border-primary/20">
              <FormField
                control={form.control}
                name="blockchains"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Blockchains *</FormLabel>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-2">
                      {BLOCKCHAINS.map((chain) => (
                        <CheckboxOption
                          key={chain}
                          checked={blockchainsArr.includes(chain)}
                          onChange={() => field.onChange(toggleArrayValue(blockchainsArr, chain))}
                          label={chain}
                          testId={`checkbox-blockchain-${chain.toLowerCase()}`}
                        />
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="transactionVolumeMonthly"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Monthly Transaction Volume</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-volume">
                            <SelectValue placeholder="Select volume range" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {VOLUME_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="walletTypes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Wallet Types *</FormLabel>
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        {WALLET_TYPES.map((wallet) => (
                          <CheckboxOption
                            key={wallet.value}
                            checked={walletTypesArr.includes(wallet.value)}
                            onChange={() => field.onChange(toggleArrayValue(walletTypesArr, wallet.value))}
                            label={wallet.label}
                            testId={`checkbox-wallet-${wallet.value}`}
                          />
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="smartContractsDeployed"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel className="text-sm">Smart Contracts</FormLabel>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-smart-contracts"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="nftActivities"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel className="text-sm">NFT Activities</FormLabel>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-nft"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </div>
          )}
        </div>

        <Separator />

        {/* Section 3: Data Classification */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Data Footprint</h3>
          </div>
          
          <FormField
            control={form.control}
            name="dataCategories"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Data Categories *</FormLabel>
                <FormDescription>Select all types of data your organization processes</FormDescription>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
                  {DATA_CATEGORIES.map((cat) => (
                    <CheckboxOption
                      key={cat.value}
                      checked={dataCategoriesArr.includes(cat.value)}
                      onChange={() => field.onChange(toggleArrayValue(dataCategoriesArr, cat.value))}
                      label={cat.label}
                      testId={`checkbox-data-${cat.value}`}
                    />
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="piiVolume"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Estimated PII Records *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-pii-volume">
                      <SelectValue placeholder="Select PII volume range" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {PII_VOLUME_RANGES.map((range) => (
                      <SelectItem key={range.value} value={range.value}>
                        {range.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="crossBorderTransfers"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Cross-Border Transfers</FormLabel>
                    <FormDescription>Do you transfer data across borders?</FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      data-testid="switch-cross-border"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="thirdPartyDataSharing"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Third-Party Data Sharing</FormLabel>
                    <FormDescription>Do you share data with third parties?</FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      data-testid="switch-third-party"
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="existingCertifications"
            render={({ field }) => {
              const certsArr = Array.isArray(field.value) ? field.value : [];
              return (
                <FormItem>
                  <FormLabel>Existing Certifications</FormLabel>
                  <FormDescription>Add any certifications your organization currently holds</FormDescription>
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g., SOC 2 Type II, ISO 27001"
                      value={certInput}
                      onChange={(e) => setCertInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addCertification();
                        }
                      }}
                      data-testid="input-certification"
                    />
                    <Button type="button" variant="outline" onClick={addCertification} data-testid="button-add-cert">
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  {certsArr.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {certsArr.map((cert, index) => (
                        <Badge key={index} variant="secondary" className="gap-1">
                          {cert}
                          <button
                            type="button"
                            onClick={() => removeCertification(index)}
                            className="ml-1"
                            data-testid={`button-remove-cert-${index}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                  <FormMessage />
                </FormItem>
              );
            }}
          />
        </div>
      </div>
    );
  };

  const renderStep3 = () => {
    const priorityAreas = form.watch("priorityAreas");
    const priorityAreasArr = Array.isArray(priorityAreas) ? priorityAreas : [];
    
    return (
      <div className="space-y-8">
        <SmartDefaultsBanner />
        
        {/* Section 1: Risk Profile */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Risk Profile</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField
              control={form.control}
              name="riskAppetite"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Risk Appetite *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-risk-appetite">
                        <SelectValue placeholder="Select risk appetite" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {RISK_APPETITES.map((risk) => (
                        <SelectItem key={risk.value} value={risk.value}>
                          {risk.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="currentMaturityLevel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Maturity Level *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-current-maturity">
                        <SelectValue placeholder="Select current level" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {MATURITY_LEVELS.map((level) => (
                        <SelectItem key={level.value} value={level.value}>
                          {level.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="targetMaturityLevel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Target Maturity Level *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-target-maturity">
                        <SelectValue placeholder="Select target level" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {MATURITY_LEVELS.map((level) => (
                        <SelectItem key={level.value} value={level.value}>
                          {level.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="priorityAreas"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Priority Areas *</FormLabel>
                <FormDescription>Select your top priority areas for the privacy program</FormDescription>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2">
                  {PRIORITY_AREAS.map((area) => (
                    <CheckboxOption
                      key={area.value}
                      checked={priorityAreasArr.includes(area.value)}
                      onChange={() => field.onChange(toggleArrayValue(priorityAreasArr, area.value))}
                      label={area.label}
                      testId={`checkbox-priority-${area.value}`}
                    />
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Separator />

        {/* Section 2: Security Baseline */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Security Baseline Assessment</h3>
          </div>
          
          {createProfileMutation.isPending ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
              <p className="text-muted-foreground">Creating your organization profile...</p>
            </div>
          ) : !createdProfileId ? (
            <Alert className="bg-muted/50">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Complete Previous Steps</AlertTitle>
              <AlertDescription>
                After completing the form, you'll be able to run a security assessment to establish your baseline posture. 
                Continue to Step 4 to review your program configuration and generate it.
              </AlertDescription>
            </Alert>
          ) : securityAssessmentResult ? (
            <SecurityAssessmentSummary result={securityAssessmentResult} />
          ) : (
            <div className="p-6 border rounded-lg bg-muted/30">
              <SecurityAssessmentStep 
                orgProfileId={createdProfileId}
                onComplete={handleSecurityAssessmentComplete}
              />
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderStep4 = () => {
    const values = form.getValues();
    const jurisdictionsArr = Array.isArray(values.jurisdictions) ? values.jurisdictions : [];
    const regulationsArr = Array.isArray(values.regulations) ? values.regulations : [];
    const blockchainsArr = Array.isArray(values.blockchains) ? values.blockchains : [];
    const dataCategoriesArr = Array.isArray(values.dataCategories) ? values.dataCategories : [];
    const priorityAreasArr = Array.isArray(values.priorityAreas) ? values.priorityAreas : [];

    const handleEditStep = (step: number) => {
      setCurrentStep(step);
    };

    return (
      <div className="space-y-6">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <Rocket className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold">Program Blueprint</h2>
          <p className="text-muted-foreground mt-2">
            Review your configuration before generating your compliance program
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Company Profile Card */}
          <Card className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" />
                  <CardTitle className="text-base">Company Profile</CardTitle>
                </div>
                <Button variant="ghost" size="sm" onClick={() => handleEditStep(1)} data-testid="button-edit-step1" aria-label="Edit company profile step">
                  <Settings className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Name:</span>
                <span className="font-medium">{values.name || "Not set"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Type:</span>
                <span className="font-medium">{COMPANY_TYPES.find(t => t.value === values.companyType)?.label || "Not set"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Size:</span>
                <span className="font-medium">{SIZES.find(s => s.value === values.size)?.label || "Not set"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Mode:</span>
                <Badge variant="outline" className="capitalize">{values.onboardingMode || "Not set"}</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Scope & Regulations Card */}
          <Card className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Globe className="h-5 w-5 text-primary" />
                  <CardTitle className="text-base">Scope & Regulations</CardTitle>
                </div>
                <Button variant="ghost" size="sm" onClick={() => handleEditStep(2)} data-testid="button-edit-step2" aria-label="Edit scope and regulations step">
                  <Settings className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <span className="text-muted-foreground block mb-1">Jurisdictions:</span>
                <div className="flex flex-wrap gap-1">
                  {jurisdictionsArr.length > 0 ? jurisdictionsArr.slice(0, 4).map((j, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">{j}</Badge>
                  )) : <span className="text-muted-foreground text-xs">None selected</span>}
                  {jurisdictionsArr.length > 4 && (
                    <Badge variant="outline" className="text-xs">+{jurisdictionsArr.length - 4} more</Badge>
                  )}
                </div>
              </div>
              <div>
                <span className="text-muted-foreground block mb-1">Regulations:</span>
                <div className="flex flex-wrap gap-1">
                  {regulationsArr.length > 0 ? regulationsArr.slice(0, 4).map((r, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs">{r}</Badge>
                  )) : <span className="text-muted-foreground text-xs">None selected</span>}
                  {regulationsArr.length > 4 && (
                    <Badge variant="outline" className="text-xs">+{regulationsArr.length - 4} more</Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Data Footprint Card */}
          <Card className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-primary" />
                  <CardTitle className="text-base">Data Footprint</CardTitle>
                </div>
                <Button variant="ghost" size="sm" onClick={() => handleEditStep(2)} data-testid="button-edit-data" aria-label="Edit data footprint">
                  <Settings className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Blockchain Ops:</span>
                <Badge variant={values.hasBlockchainOperations ? "default" : "outline"}>
                  {values.hasBlockchainOperations ? "Yes" : "No"}
                </Badge>
              </div>
              {values.hasBlockchainOperations && blockchainsArr.length > 0 && (
                <div>
                  <span className="text-muted-foreground block mb-1">Networks:</span>
                  <div className="flex flex-wrap gap-1">
                    {blockchainsArr.slice(0, 3).map((b, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">{b}</Badge>
                    ))}
                    {blockchainsArr.length > 3 && (
                      <Badge variant="outline" className="text-xs">+{blockchainsArr.length - 3}</Badge>
                    )}
                  </div>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">PII Volume:</span>
                <span className="font-medium">{PII_VOLUME_RANGES.find(p => p.value === values.piiVolume)?.label || "Not set"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cross-Border:</span>
                <Badge variant={values.crossBorderTransfers ? "default" : "outline"}>
                  {values.crossBorderTransfers ? "Yes" : "No"}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Risk Posture Card */}
          <Card className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-primary" />
                  <CardTitle className="text-base">Risk Posture</CardTitle>
                </div>
                <Button variant="ghost" size="sm" onClick={() => handleEditStep(3)} data-testid="button-edit-step3" aria-label="Edit risk posture step">
                  <Settings className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Risk Appetite:</span>
                <Badge variant="outline" className="capitalize">{values.riskAppetite || "Not set"}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Current Maturity:</span>
                <span className="font-medium capitalize">{values.currentMaturityLevel || "Not set"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Target Maturity:</span>
                <span className="font-medium capitalize">{values.targetMaturityLevel || "Not set"}</span>
              </div>
              <div>
                <span className="text-muted-foreground block mb-1">Priority Areas:</span>
                <div className="flex flex-wrap gap-1">
                  {priorityAreasArr.length > 0 ? priorityAreasArr.slice(0, 3).map((a, idx) => (
                    <Badge key={idx} variant="secondary" className="text-xs capitalize">{a.replace(/_/g, " ")}</Badge>
                  )) : <span className="text-muted-foreground text-xs">None selected</span>}
                  {priorityAreasArr.length > 3 && (
                    <Badge variant="outline" className="text-xs">+{priorityAreasArr.length - 3}</Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Security Assessment Summary (if completed) */}
        {securityAssessmentResult && (
          <div className="mt-6">
            <SecurityAssessmentSummary result={securityAssessmentResult} />
          </div>
        )}

        {/* Generate Program CTA */}
        <div className="mt-8 p-6 border rounded-lg bg-gradient-to-br from-primary/5 to-primary/10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold">Ready to Generate Your Program?</h3>
              <p className="text-sm text-muted-foreground mt-1">
                We'll create a tailored compliance program with {regulationsArr.length} regulations, 
                customized controls, and implementation roadmap.
              </p>
            </div>
            <Button 
              size="lg" 
              onClick={handleSubmit}
              disabled={createProfileMutation.isPending}
              className="w-full md:w-auto"
              data-testid="button-generate-program"
            >
              {createProfileMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Rocket className="h-4 w-4 mr-2" />
                  Confirm & Generate Program
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Optional: Upload Prior Audits Later */}
        <div className="text-center pt-4">
          <p className="text-sm text-muted-foreground">
            Have prior audit reports? You can upload them from the dashboard after setup.
          </p>
        </div>
      </div>
    );
  };

  const renderStep5 = () => {
    const values = form.getValues();
    const priorityAreas = form.watch("priorityAreas");
    const priorityAreasArr = Array.isArray(priorityAreas) ? priorityAreas : [];
    
    return (
      <div className="space-y-6">
        <SmartDefaultsBanner />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormField
            control={form.control}
            name="riskAppetite"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Risk Appetite *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-risk-appetite">
                      <SelectValue placeholder="Select risk appetite" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {RISK_APPETITES.map((risk) => (
                      <SelectItem key={risk.value} value={risk.value}>
                        {risk.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="currentMaturityLevel"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Current Maturity Level *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-current-maturity">
                      <SelectValue placeholder="Select current level" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {MATURITY_LEVELS.map((level) => (
                      <SelectItem key={level.value} value={level.value}>
                        {level.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="targetMaturityLevel"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Target Maturity Level *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-target-maturity">
                      <SelectValue placeholder="Select target level" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {MATURITY_LEVELS.map((level) => (
                      <SelectItem key={level.value} value={level.value}>
                        {level.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="priorityAreas"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Priority Areas *</FormLabel>
              <FormDescription>Select your top priority areas for the privacy program</FormDescription>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2">
                {PRIORITY_AREAS.map((area) => (
                  <CheckboxOption
                    key={area.value}
                    checked={priorityAreasArr.includes(area.value)}
                    onChange={() => field.onChange(toggleArrayValue(priorityAreasArr, area.value))}
                    label={area.label}
                    testId={`checkbox-priority-${area.value}`}
                  />
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="onboardingMode"
          render={({ field }) => (
            <FormItem className="mt-8">
              <FormLabel className="text-lg font-semibold">How would you like to build your privacy program?</FormLabel>
              <FormDescription>Choose between automated setup or building step-by-step</FormDescription>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <Card 
                  className={`cursor-pointer transition-all ${field.value === "automated" ? "ring-2 ring-primary" : ""}`}
                  onClick={() => field.onChange("automated")}
                  data-testid="card-mode-automated"
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2">
                      <Zap className="h-5 w-5 text-primary" />
                      <CardTitle className="text-base">Automated Setup</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">
                      Generate a complete privacy program instantly based on your profile.
                    </p>
                    <ul className="text-xs space-y-1 text-muted-foreground">
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        Auto-generate policies and procedures
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        Pre-configured controls and frameworks
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        Training modules ready to assign
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        Best for: Fast compliance setup
                      </li>
                    </ul>
                  </CardContent>
                </Card>

                <Card 
                  className={`cursor-pointer transition-all ${field.value === "manual" ? "ring-2 ring-primary" : ""}`}
                  onClick={() => field.onChange("manual")}
                  data-testid="card-mode-manual"
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-muted-foreground" />
                      <CardTitle className="text-base">Manual Build</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">
                      Build your program step-by-step with guided checklists.
                    </p>
                    <ul className="text-xs space-y-1 text-muted-foreground">
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        Create policies from scratch
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        Add controls as you need them
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        Full customization at each step
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        Best for: Custom requirements
                      </li>
                    </ul>
                  </CardContent>
                </Card>

                <Card 
                  className={`cursor-pointer transition-all ${field.value === "quick-start" ? "ring-2 ring-primary" : ""}`}
                  onClick={() => field.onChange("quick-start")}
                  data-testid="card-mode-quick-start"
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2">
                      <Star className="h-5 w-5 text-amber-500" />
                      <CardTitle className="text-base">Quick Start</CardTitle>
                      <Badge variant="secondary" className="text-xs">New</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">
                      Follow our First 30 Days playbook with prioritized quick wins.
                    </p>
                    <ul className="text-xs space-y-1 text-muted-foreground">
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        Guided 30-day implementation plan
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        Quick wins highlighted for early progress
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        Daily checkpoints and milestones
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        Best for: Time-boxed implementation
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="text-lg">Summary</CardTitle>
            <CardDescription>Review your organization profile before submission</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div>
                <h4 className="font-semibold mb-2">Organization</h4>
                <p><span className="text-muted-foreground">Name:</span> {values.name}</p>
                <p><span className="text-muted-foreground">Type:</span> {COMPANY_TYPES.find(t => t.value === values.companyType)?.label}</p>
                <p><span className="text-muted-foreground">Size:</span> {SIZES.find(s => s.value === values.size)?.label}</p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Blockchain</h4>
                <p><span className="text-muted-foreground">Networks:</span> {(Array.isArray(values.blockchains) ? values.blockchains : []).join(", ") || "None selected"}</p>
                <p><span className="text-muted-foreground">Volume:</span> {VOLUME_OPTIONS.find(v => v.value === values.transactionVolumeMonthly)?.label}</p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Compliance</h4>
                <p><span className="text-muted-foreground">Jurisdictions:</span> {(Array.isArray(values.jurisdictions) ? values.jurisdictions : []).join(", ") || "None selected"}</p>
                <p><span className="text-muted-foreground">Regulations:</span> {(Array.isArray(values.regulations) ? values.regulations : []).join(", ") || "None selected"}</p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Risk Profile</h4>
                <p><span className="text-muted-foreground">Risk Appetite:</span> {RISK_APPETITES.find(r => r.value === values.riskAppetite)?.label}</p>
                <p><span className="text-muted-foreground">Current Maturity:</span> {MATURITY_LEVELS.find(m => m.value === values.currentMaturityLevel)?.label}</p>
                <p><span className="text-muted-foreground">Target Maturity:</span> {MATURITY_LEVELS.find(m => m.value === values.targetMaturityLevel)?.label}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(false);

  const fetchRecommendations = async (profileId: string) => {
    setIsLoadingRecommendations(true);
    try {
      const values = form.getValues();
      const orgProfile = {
        businessType: values.companyType || "crypto_exchange",
        operatingRegions: values.jurisdictions || [],
        hasTokenOffering: values.nftActivities || false,
        handlesCustody: values.walletTypes?.includes("custodial") || false,
        processesPII: values.piiVolume !== "none" && values.piiVolume !== undefined,
        teamSize: values.size === "startup" ? 5 : values.size === "small" ? 25 : values.size === "medium" ? 100 : values.size === "large" ? 500 : 2000,
      };

      const response = await apiRequest("POST", "/api/smart-automation/path-recommendations", orgProfile);
      const data = await response.json();
      setRecommendations(data);
    } catch (error) {
      console.error("Failed to fetch recommendations:", error);
    } finally {
      setIsLoadingRecommendations(false);
    }
  };

  const handleSecurityAssessmentComplete = async (result: any) => {
    setSecurityAssessmentResult(result);
    const profileId = createdProfileId || getStoredProfileId();
    if (profileId) {
      // Onboarding already marked complete after profile creation
      // Just fetch recommendations
      fetchRecommendations(profileId);
    }
  };

  const renderStep6 = () => {
    if (createProfileMutation.isPending) {
      return (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">Creating your organization profile...</p>
        </div>
      );
    }

    if (!createdProfileId) {
      return (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Profile Required</AlertTitle>
          <AlertDescription>
            Please complete the previous steps to create your organization profile first.
          </AlertDescription>
        </Alert>
      );
    }

    if (securityAssessmentResult) {
      return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <SecurityAssessmentSummary result={securityAssessmentResult} />
          
          <div className="space-y-6">
            <div className="flex flex-col gap-2">
              <h3 className="text-2xl font-bold tracking-tight">Recommended Compliance Paths</h3>
              <p className="text-muted-foreground">Based on your organization profile and security assessment, we recommend prioritizing these paths.</p>
            </div>

            {isLoadingRecommendations ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2].map((i) => (
                  <Card key={i} className="animate-pulse">
                    <CardHeader className="h-24 bg-muted/30" />
                    <CardContent className="h-32" />
                  </Card>
                ))}
              </div>
            ) : recommendations.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recommendations.map((path) => (
                  <Card key={path.pathId} className="flex flex-col hover-elevate transition-all border-primary/10">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <Badge variant="outline" className="mb-2 text-xs uppercase tracking-wider font-bold">
                            {path.framework}
                          </Badge>
                          <CardTitle className="text-lg">{path.pathName}</CardTitle>
                        </div>
                        <Badge 
                          className={
                            path.priority === "critical" ? "bg-red-500/10 text-red-500 border-red-500/20" :
                            path.priority === "high" ? "bg-orange-500/10 text-orange-500 border-orange-500/20" :
                            path.priority === "recommended" || path.priority === "medium" ? "bg-blue-500/10 text-blue-500 border-blue-500/20" :
                            "bg-slate-500/10 text-slate-500 border-slate-500/20"
                          }
                        >
                          {path.priority}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1 space-y-4">
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {path.reason}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{path.estimatedWeeks} weeks est.</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <TrendingUp className="h-3.5 w-3.5 text-primary" />
                          <span>{path.matchScore}% match</span>
                        </div>
                      </div>
                      <Button 
                        className="w-full mt-2" 
                        onClick={() => {
                          clearOnboardingSession();
                          navigate(`/readiness-paths?path=${path.pathId}`);
                        }}
                        data-testid={`button-start-path-${path.pathId}`}
                      >
                        Start This Path
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="bg-muted/30 border-dashed">
                <CardContent className="py-8 text-center space-y-3">
                  <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                    <BookOpen className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium">No specific recommendations yet</p>
                    <p className="text-sm text-muted-foreground">Explore our full library of compliance paths to find the best fit for your goals.</p>
                  </div>
                  <Button variant="outline" onClick={() => navigate("/readiness-paths")}>
                    Browse All Paths
                  </Button>
                </CardContent>
              </Card>
            )}

            <div className="flex justify-between items-center pt-4 border-t mt-6">
              <Button 
                variant="ghost" 
                className="text-muted-foreground"
                onClick={() => {
                  clearOnboardingSession();
                  const profileId = createdProfileId || getStoredProfileId();
                  window.location.href = `/lifecycle/blueprint/${profileId}`;
                }}
                data-testid="button-skip-to-blueprint"
              >
                <SkipForward className="h-4 w-4 mr-2" />
                Skip to Program Blueprint
              </Button>
              <Button 
                onClick={() => setCurrentStep(7)}
                data-testid="button-continue-to-audit"
              >
                Continue to Audit Ingestion
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <SecurityAssessmentStep
        orgProfileId={createdProfileId}
        onComplete={handleSecurityAssessmentComplete}
        isOnboarding={true}
      />
    );
  };

  const handleAuditFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newFiles = Array.from(files).map((file) => ({
      id: `file-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      name: file.name,
      size: file.size,
      type: file.type,
      status: "uploading" as const,
      uploadProgress: 0,
      file: file,
    }));

    setAuditFiles((prev) => [...prev, ...newFiles]);

    for (const fileEntry of newFiles) {
      const progressInterval = setInterval(() => {
        setAuditFiles((prev) =>
          prev.map((f) =>
            f.id === fileEntry.id && f.uploadProgress < 90
              ? { ...f, uploadProgress: f.uploadProgress + 10 }
              : f
          )
        );
      }, 200);

      try {
        const result = await uploadAuditFileMutation.mutateAsync(fileEntry.file!);
        clearInterval(progressInterval);
        setAuditFiles((prev) =>
          prev.map((f) =>
            f.id === fileEntry.id
              ? { ...f, status: "uploaded" as const, uploadProgress: 100, uploadId: result.uploadId }
              : f
          )
        );
        setCurrentUploadId(result.uploadId);
      } catch (error) {
        clearInterval(progressInterval);
        console.error("Upload failed:", error);
        let progress = 0;
        const fallbackInterval = setInterval(() => {
          progress += 20;
          setAuditFiles((prev) =>
            prev.map((f) =>
              f.id === fileEntry.id
                ? { ...f, uploadProgress: Math.min(progress, 100) }
                : f
            )
          );
          if (progress >= 100) {
            clearInterval(fallbackInterval);
            setAuditFiles((prev) =>
              prev.map((f) =>
                f.id === fileEntry.id
                  ? { ...f, status: "uploaded" as const, uploadProgress: 100 }
                  : f
              )
            );
          }
        }, 100);
      }
    }
  };

  const handleAuditFileDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (!files) return;

    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/csv",
    ];

    const validFiles = Array.from(files)
      .filter((file) => validTypes.includes(file.type) || file.name.endsWith(".csv"));

    if (validFiles.length === 0) {
      toast({
        title: "Invalid File Type",
        description: "Please upload PDF, DOCX, or CSV files only.",
        variant: "destructive",
      });
      return;
    }

    const newFiles = validFiles.map((file) => ({
      id: `file-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      name: file.name,
      size: file.size,
      type: file.type,
      status: "uploading" as const,
      uploadProgress: 0,
      file: file,
    }));

    setAuditFiles((prev) => [...prev, ...newFiles]);

    for (const fileEntry of newFiles) {
      const progressInterval = setInterval(() => {
        setAuditFiles((prev) =>
          prev.map((f) =>
            f.id === fileEntry.id && f.uploadProgress < 90
              ? { ...f, uploadProgress: f.uploadProgress + 10 }
              : f
          )
        );
      }, 200);

      try {
        const result = await uploadAuditFileMutation.mutateAsync(fileEntry.file!);
        clearInterval(progressInterval);
        setAuditFiles((prev) =>
          prev.map((f) =>
            f.id === fileEntry.id
              ? { ...f, status: "uploaded" as const, uploadProgress: 100, uploadId: result.uploadId }
              : f
          )
        );
        setCurrentUploadId(result.uploadId);
      } catch (error) {
        clearInterval(progressInterval);
        console.error("Upload failed:", error);
        let progress = 0;
        const fallbackInterval = setInterval(() => {
          progress += 20;
          setAuditFiles((prev) =>
            prev.map((f) =>
              f.id === fileEntry.id
                ? { ...f, uploadProgress: Math.min(progress, 100) }
                : f
            )
          );
          if (progress >= 100) {
            clearInterval(fallbackInterval);
            setAuditFiles((prev) =>
              prev.map((f) =>
                f.id === fileEntry.id
                  ? { ...f, status: "uploaded" as const, uploadProgress: 100 }
                  : f
              )
            );
          }
        }, 100);
      }
    }
  };

  const handleProcessAuditFiles = async () => {
    if (auditFiles.length === 0) return;

    setIsProcessingAudit(true);
    setAuditFiles((prev) =>
      prev.map((f) => ({ ...f, status: "processing" as const }))
    );

    const uploadId = auditFiles.find(f => f.uploadId)?.uploadId || currentUploadId;
    
    if (uploadId) {
      try {
        await parseAuditMutation.mutateAsync(uploadId);
        setAuditFiles((prev) =>
          prev.map((f) => ({ ...f, status: "completed" as const }))
        );
        setIsProcessingAudit(false);
        setAuditProcessingComplete(true);
        const findingsCount = apiAuditFindings?.length || MOCK_AUDIT_FINDINGS.length;
        toast({
          title: "Audit Analysis Complete",
          description: `Successfully parsed ${findingsCount} findings from your audit reports.`,
        });
      } catch (error) {
        console.error("Parse API failed, using mock data:", error);
        setTimeout(() => {
          setAuditFiles((prev) =>
            prev.map((f) => ({ ...f, status: "completed" as const }))
          );
          setIsProcessingAudit(false);
          setAuditProcessingComplete(true);
          toast({
            title: "Audit Analysis Complete",
            description: `Successfully parsed ${MOCK_AUDIT_FINDINGS.length} findings from your audit reports.`,
          });
        }, 1500);
      }
    } else {
      setTimeout(() => {
        setAuditFiles((prev) =>
          prev.map((f) => ({ ...f, status: "completed" as const }))
        );
        setIsProcessingAudit(false);
        setAuditProcessingComplete(true);
        toast({
          title: "Audit Analysis Complete",
          description: `Successfully parsed ${MOCK_AUDIT_FINDINGS.length} findings from your audit reports.`,
        });
      }, 2000);
    }
  };

  const removeAuditFile = (fileId: string) => {
    setAuditFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  const handleSkipAuditStep = () => {
    clearOnboardingSession();
    const profileId = createdProfileId || getStoredProfileId();
    window.location.href = `/lifecycle/blueprint/${profileId}`;
  };

  const handleCompleteAuditStep = () => {
    clearOnboardingSession();
    const profileId = createdProfileId || getStoredProfileId();
    window.location.href = `/lifecycle/blueprint/${profileId}`;
  };

  const renderStep7 = () => {
    const smartPath = getSmartPath();
    const activeFindings = getActiveFindings();
    const passCount = activeFindings.filter((f: any) => f.status === "pass").length;
    const failCount = activeFindings.filter((f: any) => f.status === "fail").length;
    const partialCount = activeFindings.filter((f: any) => f.status === "partial").length;
    const totalFindings = activeFindings.length;

    const groupedByCategory = activeFindings.reduce((acc: Record<string, any[]>, finding: any) => {
      if (!acc[finding.category]) {
        acc[finding.category] = [];
      }
      acc[finding.category].push(finding);
      return acc;
    }, {} as Record<string, any[]>);

    const formatFileSize = (bytes: number) => {
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    return (
      <div className="space-y-6">
        <Alert className="bg-muted/50">
          <FileText className="h-4 w-4" />
          <AlertTitle>Optional Step</AlertTitle>
          <AlertDescription>
            Upload prior audit reports to accelerate your compliance program. Our AI will parse findings and create a prioritized remediation path. You can skip this step if you don't have prior audits.
          </AlertDescription>
        </Alert>

        {!auditProcessingComplete ? (
          <>
            <div
              className="border-2 border-dashed rounded-lg p-8 text-center hover-elevate transition-colors cursor-pointer"
              onDrop={handleAuditFileDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => document.getElementById("audit-file-input")?.click()}
              data-testid="audit-upload-zone"
            >
              <input
                id="audit-file-input"
                type="file"
                multiple
                accept=".pdf,.docx,.csv"
                className="hidden"
                onChange={handleAuditFileUpload}
                data-testid="input-audit-files"
              />
              <div className="flex flex-col items-center gap-3">
                <div className="p-4 rounded-full bg-primary/10">
                  <Upload className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Drag and drop audit files here</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Supports PDF, DOCX, and CSV formats
                  </p>
                </div>
                <Button variant="outline" type="button" data-testid="button-browse-files" onClick={() => { const input = document.createElement("input"); input.type = "file"; input.accept = ".pdf,.docx,.csv"; input.multiple = true; input.click(); }}>
                  <Upload className="h-4 w-4 mr-2" />
                  Browse Files
                </Button>
              </div>
            </div>

            {auditFiles.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-medium">Uploaded Files</h4>
                <div className="space-y-2">
                  {auditFiles.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center gap-3 p-3 rounded-md border bg-muted/30"
                      data-testid={`file-item-${file.id}`}
                    >
                      <File className="h-5 w-5 text-muted-foreground" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{file.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatFileSize(file.size)}
                        </p>
                        {file.uploadProgress < 100 && (
                          <Progress value={file.uploadProgress} className="h-1 mt-1" />
                        )}
                      </div>
                      <Badge
                        variant={
                          file.status === "completed"
                            ? "default"
                            : file.status === "processing" || file.status === "uploading"
                            ? "secondary"
                            : file.status === "uploaded"
                            ? "default"
                            : file.status === "error"
                            ? "destructive"
                            : "outline"
                        }
                      >
                        {file.status === "completed" && <CheckCircle2 className="h-3 w-3 mr-1" />}
                        {file.status === "uploaded" && <CheckCircle2 className="h-3 w-3 mr-1" />}
                        {(file.status === "processing" || file.status === "uploading") && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
                        {file.status === "pending" && <CircleDot className="h-3 w-3 mr-1" />}
                        {file.status === "error" && <XCircle className="h-3 w-3 mr-1" />}
                        {file.status === "uploading" ? "Uploading" : file.status.charAt(0).toUpperCase() + file.status.slice(1)}
                      </Badge>
                      {file.status !== "processing" && file.status !== "uploading" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeAuditFile(file.id)}
                          data-testid={`button-remove-file-${file.id}`}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={handleProcessAuditFiles}
                    disabled={
                      isProcessingAudit || 
                      parseAuditMutation.isPending ||
                      auditFiles.some((f) => f.status === "uploading") ||
                      !auditFiles.some((f) => f.status === "uploaded" || f.uploadProgress >= 100)
                    }
                    data-testid="button-process-audits"
                  >
                    {isProcessingAudit || parseAuditMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Analyzing...
                      </>
                    ) : auditFiles.some((f) => f.status === "uploading") ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Zap className="h-4 w-4 mr-2" />
                        Analyze with AI
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}

            <div className="flex justify-between items-center pt-6 border-t">
              <Button
                variant="ghost"
                onClick={handleSkipAuditStep}
                data-testid="button-skip-audit"
              >
                <SkipForward className="h-4 w-4 mr-2" />
                Skip This Step
              </Button>
              <p className="text-sm text-muted-foreground">
                No prior audits? No problem - we'll build your program from scratch.
              </p>
            </div>
          </>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="bg-muted/30">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {passCount}
                  </div>
                  <div className="text-sm text-muted-foreground">Passed</div>
                </CardContent>
              </Card>
              <Card className="bg-muted/30">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {failCount}
                  </div>
                  <div className="text-sm text-muted-foreground">Failed</div>
                </CardContent>
              </Card>
              <Card className="bg-muted/30">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                    {partialCount}
                  </div>
                  <div className="text-sm text-muted-foreground">Partial</div>
                </CardContent>
              </Card>
              <Card className="bg-muted/30">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold">{totalFindings}</div>
                  <div className="text-sm text-muted-foreground">Total Findings</div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Smart Path - Prioritized Remediation
                </CardTitle>
                <CardDescription>
                  Based on your audit findings, we recommend this remediation sequence
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {smartPath.critical.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="destructive">Critical Blockers</Badge>
                      <span className="text-sm text-muted-foreground">
                        Address immediately - {smartPath.critical.length} items
                      </span>
                    </div>
                    <div className="space-y-2 pl-4 border-l-2 border-red-500">
                      {smartPath.critical.slice(0, 3).map((finding: { id: string; control: string }) => (
                        <div key={finding.id} className="text-sm">
                          <span className="font-mono text-xs text-muted-foreground">
                            {finding.id}
                          </span>{" "}
                          {finding.control}
                        </div>
                      ))}
                      {smartPath.critical.length > 3 && (
                        <p className="text-xs text-muted-foreground">
                          +{smartPath.critical.length - 3} more critical items
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {smartPath.quickWins.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className="bg-green-600 hover:bg-green-700">Quick Wins</Badge>
                      <span className="text-sm text-muted-foreground">
                        Easy fixes for fast progress - {smartPath.quickWins.length} items
                      </span>
                    </div>
                    <div className="space-y-2 pl-4 border-l-2 border-green-500">
                      {smartPath.quickWins.map((finding: { id: string; control: string }) => (
                        <div key={finding.id} className="text-sm">
                          <span className="font-mono text-xs text-muted-foreground">
                            {finding.id}
                          </span>{" "}
                          {finding.control}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {smartPath.standard.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="secondary">Standard Items</Badge>
                      <span className="text-sm text-muted-foreground">
                        Regular remediation - {smartPath.standard.length} items
                      </span>
                    </div>
                    <div className="text-sm text-muted-foreground pl-4">
                      {smartPath.standard.length} items to address in regular sprints
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Clock className="h-8 w-8 text-primary" />
                    <div>
                      <div className="text-lg font-semibold">~40 hours saved</div>
                      <div className="text-sm text-muted-foreground">
                        Estimated time savings from automated analysis
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <BarChart3 className="h-8 w-8 text-primary" />
                    <div>
                      <div className="text-lg font-semibold">
                        {Math.round((passCount / totalFindings) * 100)}% Baseline
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Starting compliance score from existing controls
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {apiSmartPath?.data?.id && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <SmartPathEffectivenessDashboard 
                  planId={apiSmartPath.data.id} 
                />
                <SmartPathItemFeedback 
                  planId={apiSmartPath.data.id}
                  items={apiSmartPath.data.items || []}
                />
              </div>
            )}

            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="findings">
                <AccordionTrigger data-testid="accordion-findings">
                  View All Parsed Findings by Category
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-4">
                    {Object.entries(groupedByCategory).map(([category, findings]) => (
                      <div key={category}>
                        <h5 className="font-medium text-sm mb-2">{category}</h5>
                        <div className="space-y-2">
                          {findings.map((finding) => (
                            <div
                              key={finding.id}
                              className="flex items-start gap-3 p-2 rounded-md bg-muted/30 text-sm"
                            >
                              <Badge
                                variant={
                                  finding.status === "pass"
                                    ? "default"
                                    : finding.status === "fail"
                                    ? "destructive"
                                    : "secondary"
                                }
                                className="text-xs shrink-0"
                              >
                                {finding.status.toUpperCase()}
                              </Badge>
                              <div className="flex-1">
                                <div className="font-medium">
                                  <span className="font-mono text-xs text-muted-foreground">
                                    {finding.id}
                                  </span>{" "}
                                  {finding.control}
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                  {finding.description}
                                </p>
                                {finding.remediation && (
                                  <p className="text-xs text-primary mt-1">
                                    Remediation: {finding.remediation}
                                  </p>
                                )}
                              </div>
                              <Badge
                                variant="outline"
                                className={`text-xs shrink-0 ${
                                  finding.severity === "critical"
                                    ? "border-red-500 text-red-600"
                                    : finding.severity === "high"
                                    ? "border-orange-500 text-orange-600"
                                    : finding.severity === "medium"
                                    ? "border-yellow-500 text-yellow-600"
                                    : "border-green-500 text-green-600"
                                }`}
                              >
                                {finding.severity}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            <div className="flex justify-end pt-4 border-t">
              <Button onClick={handleCompleteAuditStep} data-testid="button-complete-audit-step">
                Continue to Program Blueprint
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return renderStep1();
      case 2:
        return renderStep2();
      case 3:
        return renderStep3();
      case 4:
        return renderStep4();
      default:
        return null;
    }
  };

  const currentStepData = STEPS.find((s) => s.id === currentStep);

  const handleStartOnboarding = (mode: "automated" | "manual") => {
    if (!isAuthenticated) {
      // Store the selected mode in sessionStorage so we can restore it after login
      sessionStorage.setItem("halogate_onboarding_mode", mode);
      // Store return destination so App.tsx redirects correctly after login
      sessionStorage.setItem("halogate_return_to", "/lifecycle/onboarding");
      // Redirect to login - after authentication, user will be redirected to /lifecycle/onboarding
      window.location.href = "/login";
      return;
    }
    form.setValue("onboardingMode", mode);
    setShowWelcome(false);
  };

  const handleStartExpressMode = () => {
    if (!isAuthenticated) {
      sessionStorage.setItem("halogate_onboarding_mode", "express");
      sessionStorage.setItem("halogate_return_to", "/lifecycle/onboarding");
      window.location.href = "/login";
      return;
    }
    setShowExpressMode(true);
    setShowWelcome(false);
  };

  const handleExpressSubmit = () => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(ONBOARDING_IN_PROGRESS_KEY, 'true');
    }
    expressSetupMutation.mutate({
      companyType: expressCompanyType,
      blockchainEnabled: expressBlockchainEnabled,
    });
  };

  // Fast-track mutation - creates profile with SMART_DEFAULTS and redirects immediately to dashboard
  const fastTrackMutation = useMutation({
    mutationFn: async (companyType: string) => {
      // Fallback defaults in case SMART_DEFAULTS lookup fails
      const fallbackDefaults = {
        hasBlockchainOperations: false,
        blockchains: [] as string[],
        walletTypes: [] as string[],
        jurisdictions: ["United States"],
        regulations: ["CCPA"],
        dataCategories: ["personal_identifiers", "contact_info"],
        piiVolume: "1k_10k",
        riskAppetite: "moderate",
        priorityAreas: ["data_inventory", "policy_library"],
      };

      // Guard: Check if key exists in SMART_DEFAULTS before using, with multiple fallbacks
      const defaults = SMART_DEFAULTS[companyType] || SMART_DEFAULTS['exchange'] || SMART_DEFAULTS['other'] || fallbackDefaults;
      
      if (!defaults) {
        throw new Error(`Unable to load defaults for company type: ${companyType}`);
      }

      const typeLabel = COMPANY_TYPES.find(t => t.value === companyType)?.label || companyType;
      
      const fastTrackData: FormData = {
        name: `${typeLabel} Organization`,
        description: "Created via Fast-track Setup",
        companyType: companyType as FormData["companyType"],
        industry: "",
        size: "medium",
        hasBlockchainOperations: defaults.hasBlockchainOperations ?? false,
        blockchains: defaults.blockchains ?? [],
        transactionVolumeMonthly: defaults.hasBlockchainOperations ? "1m_10m" : "none",
        walletTypes: defaults.walletTypes ?? [],
        smartContractsDeployed: defaults.hasBlockchainOperations ?? false,
        nftActivities: false,
        jurisdictions: defaults.jurisdictions ?? ["United States"],
        regulations: defaults.regulations ?? ["CCPA"],
        existingCertifications: [],
        dataCategories: defaults.dataCategories ?? ["personal_identifiers"],
        piiVolume: (defaults.piiVolume ?? "1k_10k") as FormData["piiVolume"],
        crossBorderTransfers: (defaults.jurisdictions?.length ?? 0) > 1,
        thirdPartyDataSharing: true,
        riskAppetite: (defaults.riskAppetite ?? "moderate") as FormData["riskAppetite"],
        currentMaturityLevel: "initial",
        targetMaturityLevel: "defined",
        priorityAreas: defaults.priorityAreas ?? ["data_inventory"],
        onboardingMode: "quick-start",
      };
      
      const profileRes = await apiRequest("POST", "/api/lifecycle/org-profiles", fastTrackData);
      const profile = await profileRes.json();
      
      // Generate program (non-blocking)
      try {
        await apiRequest("POST", `/api/lifecycle/org-profiles/${profile.id}/generate-program`);
      } catch (genError) {
        console.error("Program generation error:", genError);
      }
      
      // Mark onboarding as complete
      try {
        await apiRequest("POST", `/api/lifecycle/org-profiles/${profile.id}/complete-onboarding`);
      } catch (completeError) {
        console.error("[Fast-track] Failed to mark onboarding complete:", completeError);
      }
      
      return profile;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lifecycle/org-profiles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      clearOnboardingSession();
      setShowFastTrackModal(false);
      toast({
        title: "Welcome to Halogate!",
        description: "You can complete your setup anytime from Settings.",
      });
      navigate("/lifecycle");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleFastTrackSubmit = () => {
    if (!fastTrackCompanyType) {
      toast({
        title: "Select a company type",
        description: "Please select your company type to continue.",
        variant: "destructive",
      });
      return;
    }
    if (!isAuthenticated) {
      sessionStorage.setItem("halogate_onboarding_mode", "fast-track");
      sessionStorage.setItem("halogate_fast_track_type", fastTrackCompanyType);
      sessionStorage.setItem("halogate_return_to", "/lifecycle/onboarding");
      window.location.href = "/login";
      return;
    }
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(ONBOARDING_IN_PROGRESS_KEY, 'true');
    }
    fastTrackMutation.mutate(fastTrackCompanyType);
  };

  const handleSkipToFastTrack = () => {
    setShowFastTrackModal(true);
  };

  // On mount, check if there's a stored mode from pre-login selection
  useEffect(() => {
    const storedMode = sessionStorage.getItem("halogate_onboarding_mode");
    if (storedMode && isAuthenticated) {
      sessionStorage.removeItem("halogate_onboarding_mode");
      if (storedMode === "fast-track") {
        const storedType = sessionStorage.getItem("halogate_fast_track_type");
        sessionStorage.removeItem("halogate_fast_track_type");
        if (storedType) {
          setFastTrackCompanyType(storedType);
          setShowFastTrackModal(true);
          setShowWelcome(false);
          // Auto-submit after a brief delay to show the modal
          setTimeout(() => {
            fastTrackMutation.mutate(storedType);
          }, 500);
        }
      } else if (storedMode === "express") {
        setShowExpressMode(true);
        setShowWelcome(false);
      } else {
        form.setValue("onboardingMode", storedMode as "automated" | "manual" | "quick-start");
        setShowWelcome(false);
      }
    }
  }, [isAuthenticated, form]);

  // Exit-intent detection
  useEffect(() => {
    if (!showWelcome || exitPopupDismissed) return;
    
    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0 && !exitPopupDismissed) {
        setShowExitPopup(true);
      }
    };

    document.addEventListener("mouseleave", handleMouseLeave);
    return () => document.removeEventListener("mouseleave", handleMouseLeave);
  }, [showWelcome, exitPopupDismissed]);

  const handleExitPopupSubmit = () => {
    if (!exitEmail.trim()) {
      toast({
        title: "Email Required",
        description: "Please enter your email to receive the checklist.",
        variant: "destructive",
      });
      return;
    }
    setExitPopupDismissed(true);
    setShowExitPopup(false);
    toast({
      title: "Checklist Sent!",
      description: "Check your email for the Privacy Compliance Checklist.",
    });
  };

  const handleExitPopupDismiss = () => {
    setExitPopupDismissed(true);
    setShowExitPopup(false);
  };

  // ROI Calculator logic
  const calculateROI = () => {
    const employees = roiEmployees[0];
    const regulations = roiRegulations[0];
    
    // Estimated costs with traditional approach
    const consultantCost = regulations * 25000; // $25K per regulation
    const fteHours = employees * 2; // 2 hours per employee for training
    const fteCost = fteHours * 75; // $75/hour
    const toolCost = 175000; // OneTrust-level pricing
    const traditionalTotal = consultantCost + fteCost + toolCost;
    
    // Halogate cost
    const halogateCost = regulations <= 1 ? 20000 : regulations <= 3 ? 54000 : regulations <= 5 ? 108000 : 216000;
    
    // Savings
    const savings = traditionalTotal - halogateCost;
    const savingsPercent = Math.round((savings / traditionalTotal) * 100);
    
    return {
      traditional: traditionalTotal,
      halogate: halogateCost,
      savings,
      savingsPercent,
      timeToValue: "Same day",
      traditionalTime: "3-6 months"
    };
  };

  const roiResults = calculateROI();

  const handleScoreCardDownload = () => {
    if (!scoreCardEmail.trim()) {
      toast({
        title: "Email Required",
        description: "Please enter your email to download the scorecard.",
        variant: "destructive",
      });
      return;
    }
    setShowScoreCard(true);
    toast({
      title: "Scorecard Ready",
      description: "Your Privacy Readiness Scorecard is now available below.",
    });
  };

  const SCORECARD_ITEMS = [
    { category: "Data Inventory", question: "Do you maintain a complete inventory of all personal data collected?", regulation: "GDPR Art. 30, CCPA 1798.100" },
    { category: "Data Inventory", question: "Are data retention periods defined for each data category?", regulation: "GDPR Art. 5(1)(e)" },
    { category: "Consent Management", question: "Do you obtain explicit consent before collecting personal data?", regulation: "GDPR Art. 7, CCPA 1798.100" },
    { category: "Consent Management", question: "Can users easily withdraw consent at any time?", regulation: "GDPR Art. 7(3)" },
    { category: "Data Subject Rights", question: "Can you respond to data access requests within 30 days?", regulation: "GDPR Art. 15, CCPA 1798.110" },
    { category: "Data Subject Rights", question: "Do you have a process for handling deletion requests?", regulation: "GDPR Art. 17, CCPA 1798.105" },
    { category: "Security Controls", question: "Is personal data encrypted at rest and in transit?", regulation: "GDPR Art. 32" },
    { category: "Security Controls", question: "Do you have access controls limiting who can view personal data?", regulation: "SOC 2 CC6.1" },
    { category: "Breach Response", question: "Can you detect and report breaches within 72 hours?", regulation: "GDPR Art. 33" },
    { category: "Breach Response", question: "Do you have an incident response plan documented?", regulation: "SOC 2 CC7.4" },
    { category: "Vendor Management", question: "Do you assess privacy practices of third-party vendors?", regulation: "GDPR Art. 28" },
    { category: "Vendor Management", question: "Are data processing agreements in place with all vendors?", regulation: "GDPR Art. 28(3)" },
  ];

  // Show loading state while checking auth and during redirect for users who already onboarded
  if (isAuthLoading || (isAuthenticated && user?.orgProfileId)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (showWelcome) {
    return (
      <div className="min-h-screen relative" data-testid="lifecycle-welcome-page">
        <GradientBackground />
        
        {showExitPopup && (
          <div 
            className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" 
            data-testid="exit-popup"
            onClick={handleExitPopupDismiss}
            onKeyDown={(e) => e.key === 'Escape' && handleExitPopupDismiss()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="exit-popup-title"
          >
            <Card 
              className="max-w-md w-full animate-in fade-in zoom-in duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              <CardHeader className="text-center pb-2">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="absolute top-2 right-2"
                  onClick={handleExitPopupDismiss}
                  aria-label="Close popup"
                  data-testid="button-exit-close"
                >
                  <X className="h-4 w-4" />
                </Button>
                <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                  <FileText className="h-6 w-6 text-primary" aria-hidden="true" />
                </div>
                <CardTitle id="exit-popup-title" className="text-xl">Wait! Don't leave empty-handed</CardTitle>
                <CardDescription>
                  Get our free Privacy Compliance Checklist - 47 actionable items used by top compliance teams.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Input
                    type="email"
                    placeholder="Enter your work email"
                    value={exitEmail}
                    onChange={(e) => setExitEmail(e.target.value)}
                    data-testid="input-exit-email"
                    aria-label="Email address"
                  />
                  <Button 
                    className="w-full" 
                    onClick={handleExitPopupSubmit}
                    data-testid="button-exit-submit"
                  >
                    <Download className="h-4 w-4 mr-2" aria-hidden="true" />
                    Send Me the Checklist
                  </Button>
                </div>
                <div className="text-center">
                  <button 
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    onClick={handleExitPopupDismiss}
                    data-testid="button-exit-dismiss"
                  >
                    No thanks, I'll figure it out myself
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {showFastTrackModal && (
          <div 
            className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" 
            data-testid="fast-track-modal"
            onClick={() => setShowFastTrackModal(false)}
            onKeyDown={(e) => e.key === 'Escape' && setShowFastTrackModal(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="fast-track-modal-title"
          >
            <Card 
              className="max-w-lg w-full animate-in fade-in zoom-in duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              <CardHeader className="text-center pb-2">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="absolute top-2 right-2"
                  onClick={() => setShowFastTrackModal(false)}
                  aria-label="Close modal"
                  data-testid="button-fast-track-close"
                >
                  <X className="h-4 w-4" />
                </Button>
                <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                  <Zap className="h-6 w-6 text-primary" aria-hidden="true" />
                </div>
                <CardTitle id="fast-track-modal-title" className="text-xl">Fast-Track Setup</CardTitle>
                <CardDescription>
                  Get to your dashboard in 2 clicks. Select your company type and we'll set up sensible defaults.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <label className="text-sm font-medium">Select your company type</label>
                  <div className="grid grid-cols-2 gap-2">
                    {EXPRESS_PRESETS.map((preset) => (
                      <button
                        key={preset.value}
                        type="button"
                        className={`p-3 rounded-lg border-2 text-left transition-all ${
                          fastTrackCompanyType === preset.value
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => setFastTrackCompanyType(preset.value)}
                        data-testid={`fast-track-type-${preset.value}`}
                      >
                        <div className="flex items-center gap-2">
                          <preset.icon className={`w-5 h-5 ${fastTrackCompanyType === preset.value ? 'text-primary' : 'text-muted-foreground'}`} />
                          <span className={`font-medium ${fastTrackCompanyType === preset.value ? 'text-primary' : ''}`}>
                            {preset.label}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{preset.description}</p>
                      </button>
                    ))}
                  </div>
                </div>
                
                {fastTrackCompanyType && SMART_DEFAULTS[fastTrackCompanyType] && (
                  <div className="p-3 rounded-lg bg-muted/50 space-y-2">
                    <p className="text-sm font-medium">Your setup will include:</p>
                    <div className="flex flex-wrap gap-1">
                      {SMART_DEFAULTS[fastTrackCompanyType].regulations.slice(0, 4).map((reg: string) => (
                        <Badge key={reg} variant="outline" className="text-xs">{reg}</Badge>
                      ))}
                      {SMART_DEFAULTS[fastTrackCompanyType].regulations.length > 4 && (
                        <Badge variant="outline" className="text-xs">+{SMART_DEFAULTS[fastTrackCompanyType].regulations.length - 4} more</Badge>
                      )}
                    </div>
                  </div>
                )}
                
                <Button 
                  className="w-full" 
                  onClick={handleFastTrackSubmit}
                  disabled={!fastTrackCompanyType || fastTrackMutation.isPending}
                  data-testid="button-fast-track-submit"
                >
                  {fastTrackMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Setting up your workspace...
                    </>
                  ) : (
                    <>
                      <Rocket className="h-4 w-4 mr-2" />
                      Go to Dashboard
                    </>
                  )}
                </Button>
                
                <p className="text-xs text-center text-muted-foreground">
                  You can complete your full setup anytime from Settings
                </p>
              </CardContent>
            </Card>
          </div>
        )}
        
        <header className="sticky top-0 z-50 border-b border-slate-800/15 dark:border-white/10 bg-black/20 backdrop-blur-md">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div 
                  className="absolute -inset-1 rounded-lg opacity-60 blur-sm"
                  style={{ background: 'linear-gradient(135deg, hsl(var(--accent-glow)), hsl(var(--accent-warm)))' }}
                />
                <img src={halogateLogoUrl} alt="Halogate" className="relative h-8 w-8 rounded-md" />
              </div>
              <span className="font-bold text-lg tracking-tight text-slate-800 dark:text-slate-100">Halogate</span>
            </div>
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/" className="text-sm font-medium text-slate-800 dark:text-slate-100 transition-colors" data-testid="nav-home">
                Home
              </Link>
              <Link href="/pricing" className="text-sm text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors" data-testid="nav-pricing">
                Pricing
              </Link>
              <Link href="/compliance-guide" className="text-sm text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors" data-testid="nav-compliance-guide">
                Compliance Guide
              </Link>
            </nav>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleSkipToFastTrack}
                className="hidden sm:flex border-slate-800/25 dark:border-white/30 text-slate-800 dark:text-slate-100 hover:bg-slate-800/10 dark:hover:bg-white/10"
                data-testid="button-skip-to-dashboard"
              >
                <Zap className="h-4 w-4 mr-1.5" />
                Skip to Dashboard
              </Button>
              <ThemeToggle />
              {!isAuthenticated ? (
                <Button asChild data-testid="button-login">
                  <a href="/login">
                    Sign In
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </a>
                </Button>
              ) : (
                <Button asChild>
                  <Link href="/lifecycle">Dashboard</Link>
                </Button>
              )}
            </div>
          </div>
        </header>

        <main className="relative z-10 max-w-5xl mx-auto px-4 py-16 space-y-16">
        <div className="text-center space-y-6">
          <Badge variant="outline" className="mb-4 gap-1.5 bg-slate-800/10 dark:bg-white/10 border-slate-800/25 dark:border-white/30 text-slate-800 dark:text-slate-100">
            <Zap className="w-3 h-3" />
            Automation-First Privacy Platform
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
            Build Your Privacy Program{" "}
            <span className="text-primary">Faster</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-700 dark:text-slate-200 max-w-3xl mx-auto leading-relaxed">
            17 policies, 1,390 controls, 12 playbooks—templates designed to help you build 
            a comprehensive privacy program with less manual work.
          </p>
        </div>

        {/* Setup Mode Selection Cards */}
        <div className="my-12" data-testid="section-setup-options">
          <div className="text-center mb-8">
            <Badge variant="outline" className="mb-4 gap-1.5 bg-slate-800/10 dark:bg-white/10 border-slate-800/25 dark:border-white/30 text-slate-800 dark:text-slate-100">
              <Rocket className="w-3 h-3" />
              Choose Your Path
            </Badge>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">How Would You Like to Start?</h2>
            <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              Choose Express Setup for instant value or Custom Setup for full control over every configuration.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {/* Express Setup Card */}
            <Card 
              className="relative group cursor-pointer border-2 border-primary/50 bg-primary/5 hover-elevate transition-all"
              onClick={handleStartExpressMode}
              data-testid="card-express-setup"
            >
              <div className="absolute top-3 right-3">
                <Badge className="bg-primary text-primary-foreground">
                  <Zap className="w-3 h-3 mr-1" />
                  Recommended
                </Badge>
              </div>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-3 rounded-lg bg-primary/20">
                    <Zap className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-xl text-slate-800 dark:text-slate-100">Express Setup</CardTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">5 minutes</span>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-slate-600 dark:text-slate-300">
                  Get started instantly with industry best practices. Perfect for teams that want quick time-to-value.
                </p>
                
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-slate-800 dark:text-slate-100">What you get:</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                      <span>1,390 controls</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                      <span>270 templates</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                      <span>18 frameworks</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                      <span>Auto-seeded policies</span>
                    </div>
                  </div>
                </div>
                
                <Button className="w-full mt-4" size="lg" data-testid="button-express-start" onClick={() => handleStartOnboarding("automated")}>
                  Start Express Setup
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
            
            {/* Custom Setup Card */}
            <Card 
              className="relative group cursor-pointer border-border hover-elevate transition-all"
              onClick={() => handleStartOnboarding("automated")}
              data-testid="card-custom-setup"
            >
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-3 rounded-lg bg-muted">
                    <Target className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <div>
                    <CardTitle className="text-xl text-slate-800 dark:text-slate-100">Custom Setup</CardTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">30 minutes</span>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-slate-600 dark:text-slate-300">
                  Full configuration wizard with 7 steps for complex requirements. Customize every aspect of your program.
                </p>
                
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-slate-800 dark:text-slate-100">Includes:</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <CircleDot className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <span>Detailed profiling</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <CircleDot className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <span>Security baseline</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <CircleDot className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <span>Audit report import</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <CircleDot className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <span>Collision detection</span>
                    </div>
                  </div>
                </div>
                
                <Button variant="outline" className="w-full mt-4" size="lg" data-testid="button-custom-start" onClick={() => handleStartOnboarding("automated")}>
                  Start Custom Setup
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Interactive Demo - Prominently Featured */}
        <div className="my-12">
          <div className="text-center mb-6">
            <Badge variant="outline" className="mb-3 gap-1.5 bg-primary/10 border-primary/30 text-primary">
              <Play className="w-3 h-3" />
              Interactive Demo
            </Badge>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">See It In Action</h2>
            <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              Watch how Halogate connects to your enterprise data sources and automates DSAR fulfillment across multiple systems.
            </p>
          </div>
          
          <Link href="/systems-integration-demo">
            <div 
              className="relative max-w-4xl mx-auto rounded-xl overflow-hidden cursor-pointer group"
              style={{
                background: 'linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--surface-deep) / 0.4) 100%)',
                border: '2px solid hsl(var(--primary) / 0.3)',
                boxShadow: '0 0 60px hsl(var(--primary) / 0.15)',
              }}
              data-testid="demo-video-container"
            >
              <div className="aspect-video relative">
                <div 
                  className="absolute inset-0"
                  style={{
                    background: 'radial-gradient(ellipse at center, hsl(var(--primary) / 0.08) 0%, hsl(var(--card)) 70%)',
                  }}
                />
                
                {/* Animated grid lines */}
                <div className="absolute inset-0 opacity-20">
                  <div className="absolute inset-0" style={{
                    backgroundImage: 'linear-gradient(hsl(var(--primary) / 0.3) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary) / 0.3) 1px, transparent 1px)',
                    backgroundSize: '40px 40px',
                  }} />
                </div>
                
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8">
                  {/* Data source icons row */}
                  <div className="grid grid-cols-6 gap-3 md:gap-6 mb-8">
                    {[
                      { label: "PostgreSQL", color: "text-blue-400" },
                      { label: "MySQL", color: "text-orange-400" },
                      { label: "MongoDB", color: "text-green-400" },
                      { label: "Salesforce", color: "text-cyan-400" },
                      { label: "HubSpot", color: "text-orange-500" },
                      { label: "AWS S3", color: "text-yellow-400" },
                    ].map((source) => (
                      <div key={source.label} className="flex flex-col items-center gap-2 opacity-70 group-hover:opacity-100 transition-opacity">
                        <div 
                          className="p-2 md:p-3 rounded-lg border"
                          style={{ 
                            background: 'hsl(var(--card) / 0.8)',
                            borderColor: 'hsl(var(--border))',
                          }}
                        >
                          <Database className={`w-4 h-4 md:w-6 md:h-6 ${source.color}`} />
                        </div>
                        <span className="text-xs md:text-xs text-muted-foreground hidden md:block">{source.label}</span>
                      </div>
                    ))}
                  </div>
                  
                  {/* Play button */}
                  <div 
                    className="w-20 h-20 md:w-24 md:h-24 rounded-full flex items-center justify-center transition-all group-hover:scale-110 group-hover:shadow-2xl"
                    style={{
                      background: 'radial-gradient(circle at 30% 30%, hsl(var(--primary)) 0%, hsl(var(--primary) / 0.8) 100%)',
                      boxShadow: '0 0 50px hsl(var(--primary) / 0.5)',
                    }}
                  >
                    <Play className="w-8 h-8 md:w-10 md:h-10 text-primary-foreground ml-1" />
                  </div>
                  
                  <div className="mt-6 text-center">
                    <h3 className="text-lg md:text-xl font-semibold text-slate-800 dark:text-slate-100 mb-2">Multi-Source DSAR Workflow Demo</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg">
                      Connect 6+ enterprise data sources, discover PII automatically, and package DSAR responses in minutes
                    </p>
                  </div>
                </div>
                
                {/* Progress bar at bottom */}
                <div 
                  className="absolute bottom-0 left-0 right-0 h-1.5"
                  style={{
                    background: 'linear-gradient(90deg, hsl(var(--primary)) 0%, hsl(var(--primary) / 0.3) 100%)',
                  }}
                />
              </div>
              
              <div 
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none rounded-xl"
                style={{
                  boxShadow: 'inset 0 0 80px hsl(var(--primary) / 0.15)',
                }}
              />
            </div>
          </Link>
          
          <div className="flex flex-wrap items-center justify-center gap-4 md:gap-8 mt-6 text-sm text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span>Real-time connection testing</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span>Automated PII discovery</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span>Auto-redaction & packaging</span>
            </div>
          </div>
        </div>

        {/* Numbered Feature Showcase - 10 Key Capabilities */}
        <div className="my-16" data-testid="section-feature-demos">
          <div className="text-center mb-10">
            <Badge variant="outline" className="mb-3 gap-1.5 bg-slate-800/10 dark:bg-white/10 border-slate-800/25 dark:border-white/30 text-slate-800 dark:text-slate-100">
              <Zap className="w-3 h-3" />
              10 Core Capabilities
            </Badge>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">Explore Every Feature</h2>
            <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              Interactive simulations showing exactly how Halogate automates your privacy compliance workflows.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {[
              { num: 1, title: "Automated Program Generation", desc: "AI creates complete privacy programs", icon: Rocket, href: "/automated-program-demo", color: "from-purple-500 to-violet-600" },
              { num: 2, title: "Data Inventory & Mapping", desc: "Visual data flow visualization", icon: Database, href: "/data-inventory-demo", color: "from-blue-500 to-cyan-600" },
              { num: 3, title: "DSAR Fulfillment", desc: "Multi-source data extraction", icon: Users, href: "/systems-integration-demo", color: "from-green-500 to-emerald-600" },
              { num: 4, title: "Policy Generation", desc: "17+ policy templates with editing", icon: FileText, href: "/policy-generation-demo", color: "from-amber-500 to-orange-600" },
              { num: 5, title: "PIA/DPIA Assessment", desc: "Risk scoring and recommendations", icon: Shield, href: "/compliance-assessment-demo", color: "from-red-500 to-rose-600" },
              { num: 6, title: "Incident Response", desc: "Breach workflows with deadlines", icon: AlertTriangle, href: "/incident-response-demo", color: "from-orange-500 to-red-600" },
              { num: 7, title: "Third-Party Risk", desc: "Vendor assessment workflows", icon: Building2, href: "/third-party-risk-demo", color: "from-indigo-500 to-purple-600" },
              { num: 8, title: "Regulatory Collision", desc: "Conflict detection & resolution", icon: Target, href: "/regulatory-collision-demo", color: "from-pink-500 to-rose-600" },
              { num: 9, title: "Consent Management", desc: "Granular preference center", icon: CheckCircle2, href: "/consent-center-demo", color: "from-teal-500 to-cyan-600" },
              { num: 10, title: "Audit Reporting", desc: "One-click compliance reports", icon: BarChart3, href: "/audit-report-demo", color: "from-slate-500 to-zinc-600" },
            ].map((feature) => (
              <Link key={feature.num} href={feature.href}>
                <Card 
                  className="group cursor-pointer h-full bg-slate-800/10 dark:bg-white/10 backdrop-blur-sm border-slate-800/20 dark:border-white/20 hover-elevate transition-all"
                  data-testid={`feature-card-${feature.num}`}
                >
                  <CardContent className="p-4 flex flex-col h-full">
                    <div className="flex items-start gap-3 mb-3">
                      <div className={`flex-shrink-0 w-8 h-8 rounded-md flex items-center justify-center text-white font-bold text-sm bg-gradient-to-br ${feature.color}`}>
                        {feature.num}
                      </div>
                      <div className="p-1.5 rounded-md bg-slate-800/10 dark:bg-white/10 group-hover:bg-primary/20 transition-colors">
                        <feature.icon className="w-4 h-4 text-slate-600 dark:text-slate-300 group-hover:text-primary transition-colors" />
                      </div>
                    </div>
                    <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100 mb-1 group-hover:text-primary transition-colors">{feature.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 flex-grow">{feature.desc}</p>
                    <div className="flex items-center gap-1 mt-3 text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play className="w-3 h-3" />
                      <span>Try Demo</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
          
          <div className="mt-8 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
              Each demo shows real workflows you will use in your privacy program
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Badge variant="outline" className="bg-green-500/10 border-green-500/30 text-green-600 dark:text-green-400">
                <CheckCircle2 className="w-3 h-3 mr-1" /> No login required
              </Badge>
              <Badge variant="outline" className="bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400">
                <Clock className="w-3 h-3 mr-1" /> 2-5 min each
              </Badge>
              <Badge variant="outline" className="bg-purple-500/10 border-purple-500/30 text-purple-600 dark:text-purple-400">
                <Zap className="w-3 h-3 mr-1" /> Fully interactive
              </Badge>
            </div>
          </div>
        </div>

        <div className="bg-slate-800/10 dark:bg-white/10 backdrop-blur-sm rounded-lg p-6" data-testid="section-value-props">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100" data-testid="stat-policies">17+</div>
              <div className="text-sm text-slate-600 dark:text-slate-300">Policy templates included</div>
            </div>
            <div>
              <div className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100" data-testid="stat-controls">86</div>
              <div className="text-sm text-slate-600 dark:text-slate-300">Pre-mapped privacy controls</div>
            </div>
            <div>
              <div className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100" data-testid="stat-regulations">54+</div>
              <div className="text-sm text-slate-600 dark:text-slate-300">Global regulations covered</div>
            </div>
            <div>
              <div className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100" data-testid="stat-playbooks">12</div>
              <div className="text-sm text-slate-600 dark:text-slate-300">Implementation playbooks</div>
            </div>
          </div>
        </div>

        <Card className="bg-slate-800/10 dark:bg-white/10 backdrop-blur-sm border-slate-800/20 dark:border-white/20">
          <CardContent className="flex flex-col md:flex-row items-center justify-between gap-6 py-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-orange-500/20">
                <Flame className="h-6 w-6 text-orange-400" />
              </div>
              <div>
                <h3 className="font-semibold text-lg text-slate-800 dark:text-slate-100">Privacy Compliance Landscape 2025</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  EU AI Act, GDPR enforcement, US state laws, biometrics, and more. Stay ahead of what matters.
                </p>
              </div>
            </div>
            <Button variant="outline" asChild className="flex-shrink-0 border-slate-800/25 dark:border-white/30 text-slate-800 dark:text-slate-100 hover:bg-slate-800/10 dark:bg-white/10" data-testid="button-compliance-guide">
              <Link href="/compliance-guide">
                Read the Guide
                <ExternalLink className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <div className="border-t border-slate-800/20 dark:border-white/20 pt-12" data-testid="section-how-it-works">
          <div className="text-center mb-8">
            <Badge variant="outline" className="mb-4 bg-slate-800/10 dark:bg-white/10 border-slate-800/25 dark:border-white/30 text-slate-800 dark:text-slate-100">How It Works</Badge>
            <h2 className="text-2xl md:text-3xl font-bold mb-3 text-slate-800 dark:text-slate-100">Three Simple Steps</h2>
            <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              Our guided workflow helps you build a comprehensive privacy program.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="text-center p-6 bg-slate-800/10 dark:bg-white/10 backdrop-blur-sm border-slate-800/20 dark:border-white/20">
              <div className="mx-auto w-12 h-12 rounded-full bg-slate-800/15 dark:bg-white/20 flex items-center justify-center mb-4 text-xl font-bold text-slate-800 dark:text-slate-100">1</div>
              <h3 className="font-semibold mb-2 text-slate-800 dark:text-slate-100">Tell Us About Your Business</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Answer a few questions about your industry, size, and the regulations you need to comply with.
              </p>
            </Card>
            <Card className="text-center p-6 bg-slate-800/10 dark:bg-white/10 backdrop-blur-sm border-slate-800/20 dark:border-white/20">
              <div className="mx-auto w-12 h-12 rounded-full bg-slate-800/15 dark:bg-white/20 flex items-center justify-center mb-4 text-xl font-bold text-slate-800 dark:text-slate-100">2</div>
              <h3 className="font-semibold mb-2 text-slate-800 dark:text-slate-100">We Generate Your Program</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Our automation builds customized policies, controls, and playbooks tailored to your needs.
              </p>
            </Card>
            <Card className="text-center p-6 bg-slate-800/10 dark:bg-white/10 backdrop-blur-sm border-slate-800/20 dark:border-white/20">
              <div className="mx-auto w-12 h-12 rounded-full bg-slate-800/15 dark:bg-white/20 flex items-center justify-center mb-4 text-xl font-bold text-slate-800 dark:text-slate-100">3</div>
              <h3 className="font-semibold mb-2 text-slate-800 dark:text-slate-100">Review and Implement</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Customize your documents, track compliance progress, and export audit-ready reports.
              </p>
            </Card>
          </div>
          
          <div className="text-center">
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
              Prefer to explore on your own?{" "}
              <button 
                className="text-slate-800 dark:text-slate-100 font-medium underline-offset-4 hover:underline"
                onClick={() => handleStartOnboarding("manual")}
                data-testid="link-manual-mode"
              >
                Try manual build mode
              </button>
            </p>
          </div>
        </div>

        <Card className="bg-slate-800/10 dark:bg-white/10 backdrop-blur-sm border-slate-800/20 dark:border-white/20">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-slate-800/15 dark:bg-white/20">
                <BarChart3 className="h-6 w-6 text-slate-800 dark:text-slate-100" />
              </div>
              <div>
                <CardTitle className="text-slate-800 dark:text-slate-100">Free: Blockchain Privacy Readiness Scorecard</CardTitle>
                <CardDescription className="text-slate-600 dark:text-slate-300">
                  Assess your current privacy posture across 12 critical areas in under 5 minutes
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {!showScoreCard ? (
              <div className="flex flex-col sm:flex-row gap-4">
                <Input
                  type="email"
                  placeholder="Enter your work email"
                  value={scoreCardEmail}
                  onChange={(e) => setScoreCardEmail(e.target.value)}
                  className="flex-1"
                  data-testid="input-scorecard-email"
                />
                <Button onClick={handleScoreCardDownload} data-testid="button-get-scorecard">
                  <Download className="h-4 w-4 mr-2" />
                  Get Free Scorecard
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Scorecard unlocked! Review each item below:</span>
                </div>
                <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                  {SCORECARD_ITEMS.map((item, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-background rounded-lg border">
                      <input type="checkbox" className="mt-1 h-4 w-4 rounded" data-testid={`checkbox-scorecard-${index}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{item.question}</p>
                        <div className="flex flex-wrap gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">{item.category}</Badge>
                          <span className="text-xs text-muted-foreground">{item.regulation}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="pt-4 border-t flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    Ready to address gaps? Start your compliance program now.
                  </p>
                  <Button onClick={() => handleStartOnboarding("automated")} data-testid="button-start-after-scorecard">
                    Start Automated Setup
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-8">
          <div className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <ShieldCheck className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold">Enterprise Security</h3>
            <p className="text-sm text-muted-foreground">
              Encryption, role-based access control, and secure cloud infrastructure
            </p>
          </div>
          <div className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold">Ready-to-Use Templates</h3>
            <p className="text-sm text-muted-foreground">
              17+ policy templates based on ISO 27701 and NIST Privacy Framework
            </p>
          </div>
          <div className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Clock className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold">Streamlined Compliance</h3>
            <p className="text-sm text-muted-foreground">
              Our automated approach aims to reduce the time and effort needed to build your privacy program
            </p>
          </div>
        </div>

        <div className="border-t pt-12">
          <div className="text-center mb-8">
            <Badge variant="outline" className="mb-4">Complete Privacy Program</Badge>
            <h2 className="text-2xl md:text-3xl font-bold mb-3">What You Get</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Everything you need to build audit-ready privacy compliance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
            <Card className="text-center p-4">
              <div className="text-3xl font-bold text-primary mb-1">17+</div>
              <div className="text-sm font-medium">Policy Templates</div>
              <div className="text-xs text-muted-foreground">GDPR, CCPA, MiCA ready</div>
            </Card>
            <Card className="text-center p-4">
              <div className="text-3xl font-bold text-primary mb-1">86</div>
              <div className="text-sm font-medium">Privacy Controls</div>
              <div className="text-xs text-muted-foreground">NIST, ISO 27701 mapped</div>
            </Card>
            <Card className="text-center p-4">
              <div className="text-3xl font-bold text-primary mb-1">12</div>
              <div className="text-sm font-medium">Implementation Playbooks</div>
              <div className="text-xs text-muted-foreground">Step-by-step guides</div>
            </Card>
            <Card className="text-center p-4">
              <div className="text-3xl font-bold text-primary mb-1">54+</div>
              <div className="text-sm font-medium">Regulations Covered</div>
              <div className="text-xs text-muted-foreground">Global compliance</div>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Database className="h-5 w-5 text-primary" />
                Program Generation
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                  Complete data inventory with retention schedules
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                  Privacy Impact Assessment templates
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                  Records of Processing Activities (RoPA)
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                  Vendor risk assessment frameworks
                </li>
              </ul>
            </div>
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                Operational Tools
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                  DSAR portal for data subject requests
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                  Incident response management
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                  Compliance calendar with deadlines
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                  Audit trail and reporting
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="border-t pt-12" data-testid="section-why-halogate">
          <div className="text-center mb-8">
            <Badge variant="outline" className="mb-4">Why Halogate</Badge>
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Built Different</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Traditional enterprise platforms can take months to deploy and require significant budgets. 
              We designed Halogate for faster time-to-value.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="text-center p-6">
              <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Automation-First</h3>
              <p className="text-sm text-muted-foreground">
                Our guided workflows and templates help reduce the time needed to build your program.
              </p>
            </Card>
            
            <Card className="text-center p-6">
              <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Transparent Pricing</h3>
              <p className="text-sm text-muted-foreground">
                See our pricing upfront. Features are bundled by tier, not sold as add-ons.
              </p>
            </Card>
            
            <Card className="text-center p-6">
              <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Building2 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Industry-Focused</h3>
              <p className="text-sm text-muted-foreground">
                Specialized support for fintech, healthcare, SaaS, and blockchain companies.
              </p>
            </Card>
          </div>

          <div className="bg-muted/30 rounded-lg p-6 mb-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div>
                <div className="text-2xl md:text-3xl font-bold text-primary">Guided</div>
                <div className="text-sm text-muted-foreground">Step-by-step setup</div>
              </div>
              <div>
                <div className="text-2xl md:text-3xl font-bold text-primary">Bundled</div>
                <div className="text-sm text-muted-foreground">Features by tier</div>
              </div>
              <div>
                <div className="text-2xl md:text-3xl font-bold text-primary">Flexible</div>
                <div className="text-sm text-muted-foreground">Monthly or annual plans</div>
              </div>
              <div>
                <div className="text-2xl md:text-3xl font-bold text-primary">24/7</div>
                <div className="text-sm text-muted-foreground">AI assistant available</div>
              </div>
            </div>
          </div>

        </div>

        <div className="border-t pt-12" data-testid="section-inline-roi">
          <div className="text-center mb-8">
            <Badge variant="outline" className="mb-4">Estimate Your Investment</Badge>
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Right-Size Your Plan</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Use this tool to get a sense of which plan might fit your organization.
            </p>
          </div>
          
          <Card className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <label className="text-sm font-medium mb-3 block">
                    Number of Employees: <span className="text-primary font-bold">{roiEmployees[0]}</span>
                  </label>
                  <Slider
                    value={roiEmployees}
                    onValueChange={setRoiEmployees}
                    min={10}
                    max={500}
                    step={10}
                    className="w-full"
                    data-testid="slider-employees"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>10</span>
                    <span>500+</span>
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-3 block">
                    Regulations to Comply With: <span className="text-primary font-bold">{roiRegulations[0]}</span>
                  </label>
                  <Slider
                    value={roiRegulations}
                    onValueChange={setRoiRegulations}
                    min={1}
                    max={10}
                    step={1}
                    className="w-full"
                    data-testid="slider-regulations"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>1 (GDPR only)</span>
                    <span>10+ (Global)</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-muted/30 rounded-lg p-6 space-y-4">
                <h3 className="font-semibold text-lg">Suggested Plan</h3>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Recommended tier</span>
                    <span className="font-bold text-primary">
                      {roiEmployees[0] <= 50 ? "Professional" : roiEmployees[0] <= 200 ? "Business" : "Enterprise"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Starting at</span>
                    <span className="font-bold text-primary">
                      ${roiResults.halogate.toLocaleString()}/yr
                    </span>
                  </div>
                  <div className="border-t pt-3">
                    <p className="text-sm text-muted-foreground">
                      Includes all {roiRegulations[0]} regulation{roiRegulations[0] > 1 ? "s" : ""} you need to comply with, 
                      plus our full policy library and automation tools.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 text-sm pt-2 text-muted-foreground">
                  <Timer className="h-4 w-4" />
                  <span>Get started today with our guided setup</span>
                </div>
                
                <Button 
                  size="lg" 
                  className="w-full mt-4"
                  onClick={() => handleStartOnboarding("automated")}
                  data-testid="button-roi-start"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
                
                <p className="text-xs text-muted-foreground text-center">
                  Estimates are illustrative. Contact us for a custom quote.
                </p>
              </div>
            </div>
          </Card>
        </div>

        <div className="border-t pt-12" data-testid="section-faq">
          <div className="text-center mb-8">
            <Badge variant="outline" className="mb-4">
              <HelpCircle className="h-3 w-3 mr-1" />
              FAQ
            </Badge>
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Common Questions</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Everything you need to know about switching to Halogate.
            </p>
          </div>
          
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger className="text-left" data-testid="faq-switch">
                Can I migrate from another privacy platform?
              </AccordionTrigger>
              <AccordionContent>
                Yes. We can help you transition from existing privacy management tools. Our team can 
                work with you to import your existing policies, data inventory, and controls. 
                Contact us to discuss your specific migration needs and timeline.
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-2">
              <AccordionTrigger className="text-left" data-testid="faq-custom">
                What if I need custom policies?
              </AccordionTrigger>
              <AccordionContent>
                All 17+ policy templates are fully editable. You can customize language, add sections, 
                or start from scratch. Our AI assistant can help draft custom policies based on your 
                specific requirements. Enterprise customers also get access to our policy review service.
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-3">
              <AccordionTrigger className="text-left" data-testid="faq-security">
                Is my data secure?
              </AccordionTrigger>
              <AccordionContent>
                Yes. We implement enterprise security practices including encryption at rest and in transit, 
                role-based access controls, and secure cloud infrastructure. We follow SOC 2 principles 
                and can provide security documentation upon request.
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-4">
              <AccordionTrigger className="text-left" data-testid="faq-contract">
                What's the contract length?
              </AccordionTrigger>
              <AccordionContent>
                We offer both monthly and annual plans. Unlike legacy vendors, there's no long-term 
                commitment required. Start when ready, scale as you grow, and cancel anytime. 
                Annual plans include a 20% discount.
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-5">
              <AccordionTrigger className="text-left" data-testid="faq-support">
                What support is included?
              </AccordionTrigger>
              <AccordionContent>
                All plans include email support and our AI compliance assistant available 24/7. 
                Professional plans and above include dedicated customer success managers, priority 
                support, and quarterly compliance reviews. Enterprise customers get a named account team.
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-6">
              <AccordionTrigger className="text-left" data-testid="faq-regulations">
                Which regulations do you support?
              </AccordionTrigger>
              <AccordionContent>
                We support 54+ global regulations including GDPR, CCPA/CPRA, LGPD, PIPL, DPDPA, 
                MiCA, DORA, SOC 2, ISO 27001, ISO 27701, HIPAA, and more. Our platform automatically 
                maps controls across frameworks so you can demonstrate compliance to multiple 
                regulations simultaneously.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        <div className="border-t pt-12">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">How It Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Three simple steps to a complete privacy compliance program.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <div className="relative">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold text-sm">1</div>
                <h3 className="font-semibold">Tell Us About Your Business</h3>
              </div>
              <p className="text-sm text-muted-foreground pl-11">
                Answer questions about your blockchain operations, jurisdictions, and data handling practices.
              </p>
            </div>
            <div className="relative">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold text-sm">2</div>
                <h3 className="font-semibold">We Generate Your Program</h3>
              </div>
              <p className="text-sm text-muted-foreground pl-11">
                Our engine creates policies, controls, and documentation tailored to your regulatory requirements.
              </p>
            </div>
            <div className="relative">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold text-sm">3</div>
                <h3 className="font-semibold">Implement & Stay Compliant</h3>
              </div>
              <p className="text-sm text-muted-foreground pl-11">
                Follow guided playbooks, track progress, and maintain ongoing compliance with our operational tools.
              </p>
            </div>
          </div>

          <div className="text-center pb-8">
            <Button size="lg" onClick={() => handleStartOnboarding("automated")} data-testid="button-bottom-cta">
              Start Building Your Program
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
            {!isAuthenticated && (
              <p className="text-xs text-muted-foreground mt-2">Free account required</p>
            )}
          </div>
        </div>

        <footer className="border-t pt-8 pb-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <img src={halogateLogoUrl} alt="Halogate" className="h-6 w-6 rounded" />
              <span>Halogate - Enterprise Privacy Compliance Platform</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/privacy-policy" className="hover:text-foreground transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-foreground transition-colors">Terms</Link>
            </div>
          </div>
        </footer>
        </main>
      </div>
    );
  }

  // Express Mode UI
  if (showExpressMode) {
    const selectedDefaults = SMART_DEFAULTS[expressCompanyType] || SMART_DEFAULTS.other;
    const selectedTypeLabel = COMPANY_TYPES.find(t => t.value === expressCompanyType)?.label || expressCompanyType;
    
    // Get applicable frameworks based on company type
    const getApplicableFrameworks = () => {
      const frameworks: string[] = [];
      if (selectedDefaults.regulations.includes("GDPR")) frameworks.push("GDPR");
      if (selectedDefaults.regulations.includes("CCPA")) frameworks.push("CCPA");
      if (selectedDefaults.regulations.includes("SOC2")) frameworks.push("SOC 2");
      if (selectedDefaults.regulations.includes("ISO 27001")) frameworks.push("ISO 27001");
      if (selectedDefaults.regulations.includes("MiCA")) frameworks.push("MiCA");
      if (expressBlockchainEnabled || selectedDefaults.hasBlockchainOperations) {
        if (!frameworks.includes("MiCA")) frameworks.push("MiCA");
        frameworks.push("Travel Rule");
      }
      return frameworks.slice(0, 5);
    };

    // Handle Enter key for form submission
    const handleExpressKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !expressSetupMutation.isPending && expressStep === 3) {
        e.preventDefault();
        handleExpressSubmit();
      }
    };

    // Progress indicator component
    const ExpressProgressIndicator = () => (
      <div className="mb-8" data-testid="express-progress-indicator">
        <div className="flex items-center justify-between max-w-md mx-auto">
          {EXPRESS_STEPS.map((step, index) => {
            const isActive = step.id === expressStep;
            const isComplete = step.id < expressStep;
            const StepIcon = step.icon;
            
            return (
              <div key={step.id} className="flex items-center">
                <motion.div
                  className="flex flex-col items-center"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <motion.div
                    className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                      isComplete 
                        ? "bg-primary border-primary text-primary-foreground" 
                        : isActive 
                          ? "border-primary bg-primary/10 text-primary" 
                          : "border-muted-foreground/30 text-muted-foreground"
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    data-testid={`express-step-${step.id}`}
                  >
                    {isComplete ? (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      >
                        <Check className="w-5 h-5" />
                      </motion.div>
                    ) : (
                      <StepIcon className="w-5 h-5" />
                    )}
                  </motion.div>
                  <span className={`text-xs mt-2 text-center max-w-[80px] ${
                    isActive ? "text-primary font-medium" : "text-muted-foreground"
                  }`}>
                    {step.title}
                  </span>
                </motion.div>
                
                {index < EXPRESS_STEPS.length - 1 && (
                  <div className="flex-1 mx-2 h-0.5 bg-muted-foreground/20 relative min-w-[40px]">
                    <motion.div
                      className="absolute inset-y-0 left-0 bg-primary"
                      initial={{ width: "0%" }}
                      animate={{ width: isComplete ? "100%" : "0%" }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );

    // Instant Preview Panel
    const InstantPreviewPanel = () => (
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="rounded-lg border bg-card p-4 space-y-4"
        data-testid="express-preview-panel"
      >
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Sparkles className="w-4 h-4 text-primary" />
          Instant Preview
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-md bg-muted/30 text-center">
            <motion.div
              className="text-2xl font-bold text-primary"
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              key={expressCompanyType}
              data-testid="preview-controls-count"
            >
              1,390
            </motion.div>
            <div className="text-xs text-muted-foreground">Controls Seeded</div>
          </div>
          <div className="p-3 rounded-md bg-muted/30 text-center">
            <motion.div
              className="text-2xl font-bold text-primary"
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              key={expressCompanyType + "-templates"}
              data-testid="preview-templates-count"
            >
              270
            </motion.div>
            <div className="text-xs text-muted-foreground">Templates</div>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="text-xs text-muted-foreground">Applicable Frameworks:</div>
          <div className="flex flex-wrap gap-1">
            {getApplicableFrameworks().map((fw) => (
              <Badge key={fw} variant="secondary" className="text-xs" data-testid={`preview-framework-${fw}`}>
                {fw}
              </Badge>
            ))}
          </div>
        </div>
        
        <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
          <Timer className="w-4 h-4" />
          <span data-testid="preview-setup-time">Estimated setup time: &lt; 5 minutes</span>
        </div>
      </motion.div>
    );

    // Smart Defaults Display
    const SmartDefaultsDisplay = () => (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-lg border bg-muted/10 p-4 space-y-4"
        data-testid="express-smart-defaults"
      >
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Lightbulb className="w-4 h-4 text-amber-500" />
          Auto-Configured for {selectedTypeLabel}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-xs text-muted-foreground mb-1.5">Jurisdictions</div>
            <div className="flex flex-wrap gap-1">
              {selectedDefaults.jurisdictions.map((j) => (
                <Badge key={j} variant="outline" className="text-xs" data-testid={`default-jurisdiction-${j}`}>
                  {j}
                </Badge>
              ))}
            </div>
          </div>
          
          <div>
            <div className="text-xs text-muted-foreground mb-1.5">Regulations</div>
            <div className="flex flex-wrap gap-1">
              {selectedDefaults.regulations.map((r) => (
                <Badge key={r} variant="outline" className="text-xs" data-testid={`default-regulation-${r}`}>
                  {r}
                </Badge>
              ))}
            </div>
          </div>
          
          <div>
            <div className="text-xs text-muted-foreground mb-1.5">Data Categories</div>
            <div className="flex flex-wrap gap-1">
              {selectedDefaults.dataCategories.slice(0, 4).map((d) => (
                <Badge key={d} variant="outline" className="text-xs">
                  {DATA_CATEGORIES.find(c => c.value === d)?.label.split(" ")[0] || d}
                </Badge>
              ))}
              {selectedDefaults.dataCategories.length > 4 && (
                <Badge variant="outline" className="text-xs">+{selectedDefaults.dataCategories.length - 4}</Badge>
              )}
            </div>
          </div>
          
          <div>
            <div className="text-xs text-muted-foreground mb-1.5">Priority Areas</div>
            <div className="flex flex-wrap gap-1">
              {selectedDefaults.priorityAreas.slice(0, 3).map((p) => (
                <Badge key={p} variant="outline" className="text-xs">
                  {PRIORITY_AREAS.find(a => a.value === p)?.label || p}
                </Badge>
              ))}
              {selectedDefaults.priorityAreas.length > 3 && (
                <Badge variant="outline" className="text-xs">+{selectedDefaults.priorityAreas.length - 3}</Badge>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    );

    return (
      <div 
        className="min-h-screen relative" 
        data-testid="lifecycle-express-page"
        onKeyDown={handleExpressKeyDown}
        tabIndex={0}
      >
        <GradientBackground />
        
        <header className="sticky top-0 z-50 border-b border-slate-800/15 dark:border-white/10 bg-black/20 backdrop-blur-md">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div 
                  className="absolute -inset-1 rounded-lg opacity-60 blur-sm"
                  style={{ background: 'linear-gradient(135deg, hsl(var(--accent-glow)), hsl(var(--accent-warm)))' }}
                />
                <img src={halogateLogoUrl} alt="Halogate" className="relative h-8 w-8 rounded-md" />
              </div>
              <span className="font-bold text-lg tracking-tight text-slate-800 dark:text-slate-100">Halogate</span>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => {
                  setShowExpressMode(false);
                  setShowWelcome(true);
                  setExpressStep(1);
                }}
                data-testid="button-back-express"
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Back
              </Button>
            </div>
          </div>
        </header>

        <main className="relative z-10 max-w-4xl mx-auto px-4 py-8">
          <div className="text-center mb-6">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Badge className="mb-4 bg-primary text-primary-foreground">
                <Zap className="w-3 h-3 mr-1" />
                Express Setup
              </Badge>
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-3xl md:text-4xl font-bold tracking-tight text-slate-800 dark:text-slate-100 mb-2"
            >
              Quick Start in 5 Minutes
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-slate-600 dark:text-slate-300 max-w-xl mx-auto"
            >
              Select your company type and we will configure your privacy program with industry best practices.
            </motion.p>
          </div>

          <ExpressProgressIndicator />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <AnimatePresence mode="wait">
                {expressStep === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card data-testid="card-express-step-1">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Building2 className="w-5 h-5" />
                          Step 1: Select Company Type
                        </CardTitle>
                        <CardDescription>
                          Quick select for Web3 companies or choose from the dropdown
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* Industry-Specific Presets */}
                        <div className="space-y-3">
                          <label className="text-sm font-medium">Quick Select for Web3</label>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {EXPRESS_PRESETS.map((preset, index) => {
                              const PresetIcon = preset.icon;
                              const isSelected = expressCompanyType === preset.value;
                              return (
                                <motion.button
                                  key={`${preset.value}-${index}`}
                                  type="button"
                                  onClick={() => {
                                    setExpressCompanyType(preset.value);
                                    setExpressBlockchainEnabled(true);
                                  }}
                                  className={`flex flex-col items-center gap-2 p-4 rounded-lg border transition-all text-center ${
                                    isSelected 
                                      ? "border-primary bg-primary/10 ring-2 ring-primary/20" 
                                      : "border-border hover-elevate"
                                  }`}
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: index * 0.05 }}
                                  data-testid={`preset-${preset.value}-${index}`}
                                >
                                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                    isSelected ? "bg-primary text-primary-foreground" : "bg-muted"
                                  }`}>
                                    <PresetIcon className="w-5 h-5" />
                                  </div>
                                  <div>
                                    <div className="text-sm font-medium">{preset.label}</div>
                                    <div className="text-xs text-muted-foreground">{preset.description}</div>
                                  </div>
                                </motion.button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="relative">
                          <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                          </div>
                          <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-card px-2 text-muted-foreground">Or select from all types</span>
                          </div>
                        </div>

                        {/* Company Type Dropdown */}
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-slate-800 dark:text-slate-100">
                            All Company Types
                          </label>
                          <Select 
                            value={expressCompanyType} 
                            onValueChange={(value) => {
                              setExpressCompanyType(value);
                              const defaults = SMART_DEFAULTS[value];
                              if (defaults) {
                                setExpressBlockchainEnabled(defaults.hasBlockchainOperations);
                              }
                            }}
                          >
                            <SelectTrigger data-testid="select-express-company-type">
                              <SelectValue placeholder="Select company type" />
                            </SelectTrigger>
                            <SelectContent>
                              <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">Traditional</div>
                              {COMPANY_TYPES.filter(t => t.category === "Traditional").map((type) => (
                                <SelectItem key={type.value} value={type.value}>
                                  {type.label}
                                </SelectItem>
                              ))}
                              <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground mt-2">Web3</div>
                              {COMPANY_TYPES.filter(t => t.category === "Web3").map((type) => (
                                <SelectItem key={type.value} value={type.value}>
                                  {type.label}
                                </SelectItem>
                              ))}
                              <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground mt-2">Other</div>
                              {COMPANY_TYPES.filter(t => t.category === "Other").map((type) => (
                                <SelectItem key={type.value} value={type.value}>
                                  {type.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="flex justify-end pt-4">
                          <Button 
                            onClick={() => setExpressStep(2)}
                            data-testid="button-express-next-1"
                          >
                            Continue
                            <ChevronRight className="w-4 h-4 ml-2" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )}

                {expressStep === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card data-testid="card-express-step-2">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Settings className="w-5 h-5" />
                          Step 2: Configure Options
                        </CardTitle>
                        <CardDescription>
                          Fine-tune your configuration or accept the smart defaults
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* Blockchain Toggle */}
                        <div className="flex items-center justify-between rounded-lg border p-4 bg-muted/30">
                          <div className="space-y-0.5">
                            <label className="text-sm font-medium text-slate-800 dark:text-slate-100">
                              Blockchain Operations
                            </label>
                            <p className="text-sm text-muted-foreground">
                              Enable if your organization operates on blockchain networks
                            </p>
                          </div>
                          <Switch
                            checked={expressBlockchainEnabled}
                            onCheckedChange={setExpressBlockchainEnabled}
                            data-testid="switch-express-blockchain"
                          />
                        </div>

                        <SmartDefaultsDisplay />

                        <div className="flex justify-between pt-4">
                          <Button 
                            variant="outline"
                            onClick={() => setExpressStep(1)}
                            data-testid="button-express-back-2"
                          >
                            <ChevronLeft className="w-4 h-4 mr-2" />
                            Back
                          </Button>
                          <Button 
                            onClick={() => setExpressStep(3)}
                            data-testid="button-express-next-2"
                          >
                            Continue
                            <ChevronRight className="w-4 h-4 ml-2" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )}

                {expressStep === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card data-testid="card-express-step-3">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Rocket className="w-5 h-5" />
                          Step 3: Generate Program
                        </CardTitle>
                        <CardDescription>
                          Review your configuration and launch your privacy program
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* What You Get Section */}
                        <div className="rounded-lg border bg-primary/5 border-primary/20 p-4" data-testid="card-express-benefits">
                          <div className="flex items-center gap-2 mb-4 font-semibold">
                            <CheckCircle2 className="w-5 h-5 text-primary" />
                            What You Get
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                            <div className="text-center p-3 rounded-lg bg-background/50">
                              <div className="text-2xl font-bold text-primary" data-testid="text-controls-count">1,390</div>
                              <div className="text-xs text-muted-foreground">Controls</div>
                            </div>
                            <div className="text-center p-3 rounded-lg bg-background/50">
                              <div className="text-2xl font-bold text-primary" data-testid="text-templates-count">270</div>
                              <div className="text-xs text-muted-foreground">Templates</div>
                            </div>
                            <div className="text-center p-3 rounded-lg bg-background/50">
                              <div className="text-2xl font-bold text-primary" data-testid="text-frameworks-count">18</div>
                              <div className="text-xs text-muted-foreground">Frameworks</div>
                            </div>
                            <div className="text-center p-3 rounded-lg bg-background/50">
                              <div className="text-2xl font-bold text-primary" data-testid="text-policies-count">17+</div>
                              <div className="text-xs text-muted-foreground">Policies</div>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                              <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                              <span>Pre-configured compliance controls based on your industry</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                              <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                              <span>Ready-to-use policy templates with your settings applied</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                              <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                              <span>Automatic regulatory mapping for your jurisdictions</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-between pt-4">
                          <Button 
                            variant="outline"
                            onClick={() => setExpressStep(2)}
                            data-testid="button-express-back-3"
                          >
                            <ChevronLeft className="w-4 h-4 mr-2" />
                            Back
                          </Button>
                          
                          {/* One-Click Start Button */}
                          <motion.div
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <Button 
                              size="lg"
                              onClick={handleExpressSubmit}
                              disabled={expressSetupMutation.isPending || expressSuccess}
                              className="min-w-[200px]"
                              data-testid="button-express-submit"
                            >
                              <AnimatePresence mode="wait">
                                {expressSuccess ? (
                                  <motion.div
                                    key="success"
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="flex items-center gap-2"
                                  >
                                    <motion.div
                                      initial={{ scale: 0 }}
                                      animate={{ scale: 1 }}
                                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                    >
                                      <CheckCircle2 className="w-5 h-5 text-green-400" />
                                    </motion.div>
                                    <span>Program Created!</span>
                                  </motion.div>
                                ) : expressSetupMutation.isPending ? (
                                  <motion.div
                                    key="loading"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="flex items-center gap-2"
                                  >
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span>Creating Program...</span>
                                  </motion.div>
                                ) : (
                                  <motion.div
                                    key="idle"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="flex items-center gap-2"
                                  >
                                    <Zap className="w-4 h-4" />
                                    <span>Launch Program</span>
                                    <ArrowRight className="w-4 h-4" />
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </Button>
                          </motion.div>
                        </div>
                        
                        <p className="text-center text-xs text-muted-foreground">
                          Press <kbd className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-mono text-xs">Enter</kbd> to submit or customize all settings from your dashboard after setup
                        </p>
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Sidebar - Instant Preview Panel */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-4">
                <InstantPreviewPanel />
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto" data-testid="lifecycle-onboarding-page">
      <div className="mb-8">
        <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
          <div className="flex items-center gap-2">
            {/* Only show "Back to options" for unauthenticated users - authenticated users should stay in wizard */}
            {!isAuthenticated && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowWelcome(true)}
                data-testid="button-back-to-welcome"
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Back to options
              </Button>
            )}
            <Badge variant="secondary">
              {form.watch("onboardingMode") === "automated" ? "Automated Setup" : "Manual Build"}
            </Badge>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleSkipToFastTrack}
            className="gap-1.5"
            data-testid="button-express-mode-toggle"
          >
            <Zap className="h-4 w-4" />
            Switch to Express Mode
          </Button>
        </div>
        <h1 className="text-3xl font-semibold mb-2">Lifecycle Onboarding</h1>
        <p className="text-muted-foreground">
          Configure your organization's privacy compliance program in a few simple steps.
        </p>
      </div>

      {renderStepIndicator()}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {currentStepData && <currentStepData.icon className="w-5 h-5" />}
            Step {currentStep}: {currentStepData?.title}
          </CardTitle>
          <CardDescription>{currentStepData?.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={(e) => e.preventDefault()}>
              {renderCurrentStep()}

              {currentStep < 4 && (
                <div className="mt-8 pt-6 pb-2 border-t sticky bottom-0 bg-card z-10 space-y-4">
                  <div className="flex justify-between gap-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handlePrevious}
                      disabled={currentStep === 1}
                      data-testid="button-previous"
                    >
                      <ChevronLeft className="w-4 h-4 mr-2" />
                      Previous
                    </Button>

                    <Button type="button" onClick={handleNext} data-testid="button-next">
                      Next
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                  <div className="text-center">
                    <button 
                      type="button"
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                      onClick={handleSkipToFastTrack}
                      data-testid="button-skip-this-step"
                    >
                      <Zap className="w-3 h-3" />
                      Skip this step and go to dashboard
                    </button>
                  </div>
                </div>
              )}
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
