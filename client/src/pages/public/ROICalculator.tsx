import { useState, useMemo, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DataCollectionDisclaimer } from "@/components/ui/data-collection-disclaimer";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  currencies,
  currencyList,
  type CurrencyCode,
  getStoredCurrency,
  setStoredCurrency,
  formatPriceWithConversion,
} from "@/lib/currencies";
import {
  ArrowRight,
  Calculator,
  TrendingDown,
  TrendingUp,
  Clock,
  DollarSign,
  Users,
  FileText,
  Shield,
  Building2,
  Rocket,
  Zap,
  Download,
  Share2,
  CheckCircle,
  ClipboardCheck,
  CalendarClock,
  ChevronDown,
  AlertTriangle,
  BookOpen,
  Briefcase,
  Scale,
  Info,
  Target,
  ShieldCheck,
  Percent,
  GraduationCap,
  Link2,
  Printer,
  BarChart3,
  Globe,
  MapPin,
  Quote,
  Factory,
  Coins,
  Landmark,
  CreditCard,
  RotateCcw,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";
const halogateLogoUrl = "/images/halogate-logo.jpg";

function GradientBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {" "}
      {/* Base gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, hsl(var(--surface-deep)) 0%, hsl(var(--surface-strong)) 50%, hsl(var(--background)) 100%)",
        }}
      />{" "}
      {/* Professional grid pattern */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
 linear-gradient(to right, hsl(var(--foreground) / 0.03) 1px, transparent 1px),
 linear-gradient(to bottom, hsl(var(--foreground) / 0.03) 1px, transparent 1px)
 `,
          backgroundSize: "48px 48px",
        }}
      />{" "}
      {/* Top-left corner accent */}
      <div
        className="absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl opacity-40"
        style={{
          background: "radial-gradient(circle, hsl(var(--primary) / 0.15) 0%, transparent 70%)",
        }}
      />{" "}
      {/* Bottom-right corner accent */}
      <div
        className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full blur-3xl opacity-30"
        style={{
          background: "radial-gradient(circle, hsl(var(--primary) / 0.1) 0%, transparent 70%)",
        }}
      />{" "}
    </div>
  );
}

interface InputSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  icon: React.ReactNode;
  suffix?: string;
  prefix?: string;
  testId: string;
  tooltip?: string;
  onChange: (value: number) => void;
}

function InputSlider({
  label,
  value,
  min,
  max,
  step,
  icon,
  suffix,
  prefix,
  testId,
  tooltip,
  onChange,
}: InputSliderProps) {
  return (
    <div className="space-y-3">
      {" "}
      <div className="flex items-center justify-between gap-4">
        {" "}
        <div className="flex items-center gap-2 text-sm font-medium">
          {" "}
          {icon}
          <span>{label}</span>{" "}
          {tooltip && (
            <span className="text-muted-foreground" title={tooltip}>
              {" "}
              <Info className="h-3 w-3" />{" "}
            </span>
          )}
        </div>{" "}
        <span className="text-lg font-semibold text-primary" data-testid={`value-${testId}`}>
          {" "}
          {prefix}
          {value.toLocaleString()}
          {suffix}
        </span>{" "}
      </div>{" "}
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={(vals) => onChange(vals[0])}
        data-testid={`slider-${testId}`}
      />{" "}
      <div className="flex justify-between text-xs text-muted-foreground">
        {" "}
        <span>
          {prefix}
          {min.toLocaleString()}
          {suffix}
        </span>{" "}
        <span>
          {prefix}
          {max.toLocaleString()}
          {suffix}
        </span>{" "}
      </div>{" "}
    </div>
  );
}

const pricingTiers = [
  {
    id: "starter",
    name: "Starter",
    maxEmployees: 5,
    monthlyPrice: 799,
    annualPrice: 7990,
    icon: Rocket,
  },
  {
    id: "growth",
    name: "Growth",
    maxEmployees: 15,
    monthlyPrice: 2499,
    annualPrice: 24990,
    icon: Rocket,
  },
  {
    id: "business",
    name: "Business",
    maxEmployees: 50,
    monthlyPrice: 5999,
    annualPrice: 59990,
    icon: Shield,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    maxEmployees: 150,
    monthlyPrice: 14999,
    annualPrice: 149990,
    icon: Building2,
  },
  {
    id: "institutional",
    name: "Institutional",
    maxEmployees: Infinity,
    monthlyPrice: 29999,
    annualPrice: 299990,
    icon: Building2,
  },
];

const EFFICIENCY_ASSUMPTIONS = {
  dsar: {
    rate: 0.75,
    source: "Based on automation of data discovery, identity verification, and response generation",
  },
  policy: {
    rate: 0.6,
    source: "AI-assisted policy drafting and regulatory mapping reduces manual review time",
  },
  audit: { rate: 0.5, source: "Pre-built evidence collection and automated control monitoring" },
  training: { rate: 0.4, source: "On-demand training modules replace scheduled sessions" },
  vendor: { rate: 0.55, source: "Automated questionnaire distribution and risk scoring" },
  breachRiskReduction: {
    rate: 0.35,
    source:
      "Ponemon Institute: Organizations with mature privacy programs experience 35% fewer breaches",
  },
  fineAvoidance: {
    rate: 0.7,
    source: "Proper documentation and controls demonstrated during regulatory review",
  },
};

const INDUSTRY_BENCHMARKS = {
  averageBreachCost: 4450000,
  averageGDPRFine: 1500000,
  averageCCPAFine: 750000,
  breachProbabilityBase: 0.24,
  complianceStaffCost: 125,
};

type RegionCode = "US" | "EU" | "UK" | "APAC" | "MIDDLE_EAST";

interface RegionConfig {
  code: RegionCode;
  name: string;
  description: string;
  currency: CurrencyCode;
  regulatoryMultiplier: number;
  keyRegulations: string[];
  averageFine: number;
}

const REGIONS: Record<RegionCode, RegionConfig> = {
  US: {
    code: "US",
    name: "United States",
    description: "SEC, FinCEN, State MTLs",
    currency: "USD",
    regulatoryMultiplier: 1.0,
    keyRegulations: [
      "SEC Crypto Asset Guidelines",
      "BSA/AML",
      "State Money Transmitter Licenses",
      "SOC 2 Type II",
    ],
    averageFine: 750000,
  },
  EU: {
    code: "EU",
    name: "European Union",
    description: "MiCA, GDPR, DORA",
    currency: "EUR",
    regulatoryMultiplier: 1.25,
    keyRegulations: [
      "MiCA (Markets in Crypto-Assets)",
      "GDPR",
      "DORA (Digital Operational Resilience)",
      "AMLD6",
    ],
    averageFine: 1500000,
  },
  UK: {
    code: "UK",
    name: "United Kingdom",
    description: "FCA, FSMA",
    currency: "GBP",
    regulatoryMultiplier: 1.15,
    keyRegulations: ["FCA Crypto Registration", "FSMA 2023", "UK GDPR", "FCA Consumer Duty"],
    averageFine: 1200000,
  },
  APAC: {
    code: "APAC",
    name: "Asia-Pacific",
    description: "MAS, JFSA, HKMA",
    currency: "SGD",
    regulatoryMultiplier: 1.1,
    keyRegulations: ["MAS PSA (Singapore)", "JFSA (Japan)", "SFC (Hong Kong)", "VASP Licensing"],
    averageFine: 900000,
  },
  MIDDLE_EAST: {
    code: "MIDDLE_EAST",
    name: "Middle East",
    description: "VARA, ADGM, DFSA",
    currency: "AED",
    regulatoryMultiplier: 1.2,
    keyRegulations: ["VARA (Dubai)", "ADGM FSRA", "DFSA Crypto Token Regime", "CBUAE Guidelines"],
    averageFine: 1000000,
  },
};

type IndustryCode =
  | "CRYPTO_EXCHANGE"
  | "DEFI_PROTOCOL"
  | "STABLECOIN_ISSUER"
  | "TRADITIONAL_FINTECH";

interface IndustryScenario {
  code: IndustryCode;
  name: string;
  icon: typeof Coins;
  description: string;
  keyBenefits: { title: string; savings: string; description: string }[];
  defaultValues: {
    employees: number;
    monthlyDsarRequests: number;
    auditsPerYear: number;
    vendorCount: number;
    regulationsCount: number;
  };
}

const INDUSTRY_SCENARIOS: Record<IndustryCode, IndustryScenario> = {
  CRYPTO_EXCHANGE: {
    code: "CRYPTO_EXCHANGE",
    name: "Crypto Exchange",
    icon: Coins,
    description: "Centralized exchanges handling customer assets and fiat on/off",
    keyBenefits: [
      {
        title: "Regulatory Fine Avoidance",
        savings: "Up to 70%",
        description: "Automated compliance monitoring prevents violations",
      },
      {
        title: "Audit Cost Savings",
        savings: "50% reduction",
        description: "Pre-built evidence collection for SOC 2, SOX compliance",
      },
      {
        title: "License Maintenance",
        savings: "40% time saved",
        description: "Multi-jurisdiction license tracking and renewal automation",
      },
      {
        title: "AML/KYC Efficiency",
        savings: "60% faster",
        description: "transaction monitoring and SAR filing",
      },
    ],
    defaultValues: {
      employees: 25,
      monthlyDsarRequests: 100,
      auditsPerYear: 6,
      vendorCount: 50,
      regulationsCount: 8,
    },
  },
  DEFI_PROTOCOL: {
    code: "DEFI_PROTOCOL",
    name: "DeFi Protocol",
    icon: Factory,
    description: "Decentralized protocols, DAOs, and smart contract platforms",
    keyBenefits: [
      {
        title: "Smart Contract Audit Efficiency",
        savings: "35% reduction",
        description: "Automated security documentation and audit trails",
      },
      {
        title: "Compliance Automation",
        savings: "55% time saved",
        description: "Regulatory mapping for evolving DeFi frameworks",
      },
      {
        title: "DAO Governance Documentation",
        savings: "45% faster",
        description: "Automated governance proposal tracking and compliance",
      },
      {
        title: "Cross-Chain Compliance",
        savings: "50% reduction",
        description: "Multi-chain regulatory monitoring and reporting",
      },
    ],
    defaultValues: {
      employees: 15,
      monthlyDsarRequests: 50,
      auditsPerYear: 4,
      vendorCount: 30,
      regulationsCount: 6,
    },
  },
  STABLECOIN_ISSUER: {
    code: "STABLECOIN_ISSUER",
    name: "Stablecoin Issuer",
    icon: Landmark,
    description: "Asset-backed stablecoin issuers and reserve managers",
    keyBenefits: [
      {
        title: "Reserve Attestation Automation",
        savings: "60% faster",
        description: "Real-time reserve proof and attestation workflows",
      },
      {
        title: "MiCA Compliance",
        savings: "70% reduction",
        description: "E-money token and asset-referenced token compliance",
      },
      {
        title: "Audit Trail Management",
        savings: "50% time saved",
        description: "Complete reserve transaction documentation",
      },
      {
        title: "Regulatory Reporting",
        savings: "45% automation",
        description: "Automated prudential and liquidity reporting",
      },
    ],
    defaultValues: {
      employees: 20,
      monthlyDsarRequests: 75,
      auditsPerYear: 8,
      vendorCount: 40,
      regulationsCount: 10,
    },
  },
  TRADITIONAL_FINTECH: {
    code: "TRADITIONAL_FINTECH",
    name: "Traditional Fintech",
    icon: CreditCard,
    description: "Payment processors, neobanks, and lending platforms",
    keyBenefits: [
      {
        title: "SOC 2 Audit Savings",
        savings: "50% reduction",
        description: "Continuous control monitoring and evidence collection",
      },
      {
        title: "GDPR Compliance",
        savings: "60% time saved",
        description: "Automated DSAR handling and consent management",
      },
      {
        title: "PCI-DSS Efficiency",
        savings: "40% faster",
        description: "payment card security compliance",
      },
      {
        title: "Multi-State Licensing",
        savings: "55% reduction",
        description: "State-by-state license tracking and renewal",
      },
    ],
    defaultValues: {
      employees: 30,
      monthlyDsarRequests: 150,
      auditsPerYear: 4,
      vendorCount: 60,
      regulationsCount: 7,
    },
  },
};

interface CaseStudy {
  id: string;
  title: string;
  industry: IndustryCode;
  region: RegionCode;
  challenge: string;
  solution: string;
  results: { metric: string; value: string }[];
  quote: { text: string; author: string; role: string };
  timeframe: string;
}

const CASE_STUDIES: CaseStudy[] = [
  {
    id: "eu-crypto-exchange",
    title: "Illustrative Example: European Crypto Exchange",
    industry: "CRYPTO_EXCHANGE",
    region: "EU",
    challenge:
      "A European crypto exchange facing MiCA compliance deadlines with a 12-person compliance team spending significant time on manual audit preparation across multiple EU jurisdictions.",
    solution:
      "Platform automation for evidence collection, regulatory mapping, control monitoring, audit-ready documentation, and real-time MiCA readiness tracking.",
    results: [
      { metric: "Audit Prep Time", value: "Projected 50-80% reduction" },
      { metric: "Compliance FTE", value: "Potential reallocation" },
      { metric: "MiCA Readiness", value: "Accelerated timeline" },
      { metric: "Cost Impact", value: "Varies by org size" },
    ],
    quote: {
      text: "This illustrative scenario shows typical efficiency gains from compliance automation. Actual results vary by organization.",
      author: "Halogate Team",
      role: "Based on Platform Capabilities",
    },
    timeframe: "Illustrative",
  },
  {
    id: "uk-defi-protocol",
    title: "Illustrative Example: DeFi Protocol Compliance",
    industry: "DEFI_PROTOCOL",
    region: "UK",
    challenge:
      "A DeFi lending protocol needing dual-jurisdiction compliance (MiCA + FCA) with a lean team managing smart contract audit documentation and DAO governance.",
    solution:
      "Unified compliance framework mapping DeFi-specific controls to regulatory requirements, with automated smart contract documentation and governance tracking.",
    results: [
      { metric: "Compliance Timeline", value: "Accelerated" },
      { metric: "Documentation", value: "Automated workflows" },
      { metric: "Audit Preparation", value: "Streamlined" },
      { metric: "Regulatory Filing", value: "Template-driven" },
    ],
    quote: {
      text: "This illustrative scenario demonstrates how DeFi protocols can benefit from purpose-built compliance tooling.",
      author: "Halogate Team",
      role: "Based on Platform Capabilities",
    },
    timeframe: "Illustrative",
  },
  {
    id: "singapore-vasp",
    title: "Illustrative Example: APAC VASP Licensing",
    industry: "CRYPTO_EXCHANGE",
    region: "APAC",
    challenge:
      "A digital asset service provider seeking MAS Payment Services Act (PSA) licensing with extensive documentation requirements and complex approval processes.",
    solution:
      "Pre-built MAS PSA compliance templates, automated policy generation, and real-time control monitoring to demonstrate operational readiness.",
    results: [
      { metric: "License Preparation", value: "Template-driven" },
      { metric: "Documentation", value: "coverage" },
      { metric: "Ongoing Compliance", value: "Continuous monitoring" },
      { metric: "Gap Analysis", value: "Automated identification" },
    ],
    quote: {
      text: "This illustrative scenario shows how VASP licensing preparation can be accelerated with purpose-built compliance tools.",
      author: "Halogate Team",
      role: "Based on Platform Capabilities",
    },
    timeframe: "Illustrative",
  },
  {
    id: "us-fintech-soc2",
    title: "Illustrative Example: SOC 2 Type II Journey",
    industry: "TRADITIONAL_FINTECH",
    region: "US",
    challenge:
      "A payment fintech needing SOC 2 Type II certification to close enterprise deals, with manual evidence collection threatening to delay business timelines.",
    solution:
      "Continuous control monitoring, automated evidence collection, and integration with existing tools for real-time compliance dashboards.",
    results: [
      { metric: "SOC 2 Timeline", value: "Accelerated preparation" },
      { metric: "Evidence Collection", value: "Automated workflows" },
      { metric: "Audit Efficiency", value: "process" },
      { metric: "Enterprise Readiness", value: "Faster time-to-value" },
    ],
    quote: {
      text: "This illustrative scenario shows typical SOC 2 preparation improvements. Actual timelines depend on organization readiness.",
      author: "Halogate Team",
      role: "Based on Platform Capabilities",
    },
    timeframe: "Illustrative",
  },
];

export default function ROICalculator() {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const resultsRef = useRef<HTMLDivElement>(null);
  const [methodologyOpen, setMethodologyOpen] = useState(false);
  const [mainView, setMainView] = useState<"calculator" | "comparison" | "case-studies">(
    "calculator",
  );
  const [companyName, setCompanyName] = useState("");

  // Currency and regional settings
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode>(() => getStoredCurrency());
  const [selectedRegion, setSelectedRegion] = useState<RegionCode>("US");
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryCode | null>(null);
  const [caseStudiesOpen, setCaseStudiesOpen] = useState(false);

  const handleCurrencyChange = (currency: CurrencyCode) => {
    setSelectedCurrency(currency);
    setStoredCurrency(currency);
  };

  const handleRegionChange = (region: RegionCode) => {
    setSelectedRegion(region);
    setSelectedCurrency(REGIONS[region].currency);
    setStoredCurrency(REGIONS[region].currency);
  };

  const handleIndustrySelect = (industry: IndustryCode) => {
    setSelectedIndustry(industry);
    const scenario = INDUSTRY_SCENARIOS[industry];
    setEmployees(scenario.defaultValues.employees);
    setMonthlyDsarRequests(scenario.defaultValues.monthlyDsarRequests);
    setAuditsPerYear(scenario.defaultValues.auditsPerYear);
    setVendorCount(scenario.defaultValues.vendorCount);
    setRegulationsCount(scenario.defaultValues.regulationsCount);
  };

  const currentRegion = REGIONS[selectedRegion];
  const currentIndustry = selectedIndustry ? INDUSTRY_SCENARIOS[selectedIndustry] : null;

  // Helper to enforce minimum values
  const enforceMinimum = (value: number, min: number) => Math.max(value, min);

  // Organization Inputs
  const [employees, setEmployees] = useState(10);
  const [hourlyRate, setHourlyRate] = useState(125);
  const [currentSoftwareSpend, setCurrentSoftwareSpend] = useState(50000);

  // DSAR & Requests
  const [monthlyDsarRequests, setMonthlyDsarRequests] = useState(50);
  const [dsarHoursPerRequest, setDsarHoursPerRequest] = useState(8);

  // Policy & Compliance
  const [policyHoursPerMonth, setPolicyHoursPerMonth] = useState(40);
  const [regulationsCount, setRegulationsCount] = useState(5);
  const [weeklyManualHours, setWeeklyManualHours] = useState(20);

  // Audits
  const [auditsPerYear, setAuditsPerYear] = useState(4);
  const [auditPrepHours, setAuditPrepHours] = useState(120);

  // Training
  const [trainingHoursPerEmployee, setTrainingHoursPerEmployee] = useState(8);

  // Vendors
  const [vendorCount, setVendorCount] = useState(25);
  const [hoursPerVendorReview, setHoursPerVendorReview] = useState(4);

  // Validated setter functions
  const handleEmployeesChange = (value: number) => setEmployees(enforceMinimum(value, 1));
  const handleHourlyRateChange = (value: number) => setHourlyRate(enforceMinimum(value, 1));
  const handleSoftwareSpendChange = (value: number) =>
    setCurrentSoftwareSpend(enforceMinimum(value, 0));
  const handleDsarRequestsChange = (value: number) =>
    setMonthlyDsarRequests(enforceMinimum(value, 1));
  const handleDsarHoursChange = (value: number) => setDsarHoursPerRequest(enforceMinimum(value, 1));
  const handlePolicyHoursChange = (value: number) =>
    setPolicyHoursPerMonth(enforceMinimum(value, 1));
  const handleRegulationsChange = (value: number) => setRegulationsCount(enforceMinimum(value, 1));
  const handleManualHoursChange = (value: number) => setWeeklyManualHours(enforceMinimum(value, 1));
  const handleAuditsChange = (value: number) => setAuditsPerYear(enforceMinimum(value, 1));
  const handleAuditHoursChange = (value: number) => setAuditPrepHours(enforceMinimum(value, 1));
  const handleTrainingHoursChange = (value: number) =>
    setTrainingHoursPerEmployee(enforceMinimum(value, 1));
  const handleVendorCountChange = (value: number) => setVendorCount(enforceMinimum(value, 1));
  const handleVendorHoursChange = (value: number) =>
    setHoursPerVendorReview(enforceMinimum(value, 1));

  const handleReset = () => {
    setEmployees(10);
    setHourlyRate(125);
    setCurrentSoftwareSpend(50000);
    setMonthlyDsarRequests(50);
    setDsarHoursPerRequest(8);
    setPolicyHoursPerMonth(40);
    setRegulationsCount(5);
    setWeeklyManualHours(20);
    setAuditsPerYear(4);
    setAuditPrepHours(120);
    setTrainingHoursPerEmployee(8);
    setVendorCount(25);
    setHoursPerVendorReview(4);
    setSelectedIndustry(null);
    setCompanyName("");
    toast({
      title: "Calculator Reset",
      description: "All values have been reset to defaults.",
    });
  };

  const calculations = useMemo(() => {
    // DSAR Processing Costs
    const annualDsarCost = monthlyDsarRequests * 12 * dsarHoursPerRequest * hourlyRate;
    const projectedDsarCost = annualDsarCost * (1 - EFFICIENCY_ASSUMPTIONS.dsar.rate);
    const dsarTimeSaved =
      monthlyDsarRequests * 12 * dsarHoursPerRequest * EFFICIENCY_ASSUMPTIONS.dsar.rate;

    // Policy Maintenance Costs
    const annualPolicyCost = policyHoursPerMonth * 12 * hourlyRate;
    const projectedPolicyCost = annualPolicyCost * (1 - EFFICIENCY_ASSUMPTIONS.policy.rate);
    const policyTimeSaved = policyHoursPerMonth * 12 * EFFICIENCY_ASSUMPTIONS.policy.rate;

    // Audit Preparation Costs
    const annualAuditCost = auditsPerYear * auditPrepHours * hourlyRate;
    const projectedAuditCost = annualAuditCost * (1 - EFFICIENCY_ASSUMPTIONS.audit.rate);
    const auditTimeSaved = auditsPerYear * auditPrepHours * EFFICIENCY_ASSUMPTIONS.audit.rate;

    // Training Costs
    const annualTrainingCost = employees * trainingHoursPerEmployee * hourlyRate;
    const projectedTrainingCost = annualTrainingCost * (1 - EFFICIENCY_ASSUMPTIONS.training.rate);
    const trainingTimeSaved =
      employees * trainingHoursPerEmployee * EFFICIENCY_ASSUMPTIONS.training.rate;

    // Vendor Management Costs
    const annualVendorCost = vendorCount * hoursPerVendorReview * 4 * hourlyRate; // Quarterly reviews
    const projectedVendorCost = annualVendorCost * (1 - EFFICIENCY_ASSUMPTIONS.vendor.rate);
    const vendorTimeSaved =
      vendorCount * hoursPerVendorReview * 4 * EFFICIENCY_ASSUMPTIONS.vendor.rate;

    // Manual Compliance Tasks
    const annualManualCost = weeklyManualHours * 52 * hourlyRate;
    const projectedManualCost = annualManualCost * 0.3; // 70% reduction in manual tasks
    const manualTimeSaved = weeklyManualHours * 52 * 0.7;

    // Risk Reduction Calculations
    const baseBreachProbability = INDUSTRY_BENCHMARKS.breachProbabilityBase;
    const reducedBreachProbability =
      baseBreachProbability * (1 - EFFICIENCY_ASSUMPTIONS.breachRiskReduction.rate);
    const breachRiskReduction = baseBreachProbability - reducedBreachProbability;

    // Expected fine avoidance value
    const regulatoryExposure =
      regulationsCount >= 3
        ? (INDUSTRY_BENCHMARKS.averageGDPRFine + INDUSTRY_BENCHMARKS.averageCCPAFine) / 2
        : INDUSTRY_BENCHMARKS.averageCCPAFine;
    const annualizedFineRisk = regulatoryExposure * baseBreachProbability * 0.15; // 15% chance of fine if breach
    const fineAvoidanceValue = annualizedFineRisk * EFFICIENCY_ASSUMPTIONS.fineAvoidance.rate;

    // Breach cost avoidance
    const breachCostAvoidance = INDUSTRY_BENCHMARKS.averageBreachCost * breachRiskReduction;

    // Total Current Costs
    const totalLaborCost =
      annualDsarCost +
      annualPolicyCost +
      annualAuditCost +
      annualTrainingCost +
      annualVendorCost +
      annualManualCost;
    const totalManualCost = totalLaborCost + currentSoftwareSpend;

    // Recommended tier and Halogate cost
    const recommendedTier =
      pricingTiers.find((tier) => employees <= tier.maxEmployees) || pricingTiers[2];
    const halogateAnnualCost = recommendedTier.annualPrice;

    // Total Projected Costs with Halogate
    const totalProjectedLabor =
      projectedDsarCost +
      projectedPolicyCost +
      projectedAuditCost +
      projectedTrainingCost +
      projectedVendorCost +
      projectedManualCost;
    const totalWithHalogate = totalProjectedLabor + halogateAnnualCost;

    // Savings
    const annualSavings = totalManualCost - totalWithHalogate;
    const totalTimeSaved = Math.round(
      dsarTimeSaved +
        policyTimeSaved +
        auditTimeSaved +
        trainingTimeSaved +
        vendorTimeSaved +
        manualTimeSaved,
    );

    // ROI & Payback
    const roiPercentage = halogateAnnualCost > 0 ? (annualSavings / halogateAnnualCost) * 100 : 0;
    const monthlySavings = annualSavings / 12;
    const paybackMonths = monthlySavings > 0 ? Math.ceil(halogateAnnualCost / monthlySavings) : 0;

    // 3-Year TCO
    const year1Current = totalManualCost;
    const year2Current = totalManualCost * 1.05; // 5% annual increase
    const year3Current = totalManualCost * 1.1; // 10% increase from baseline
    const threeYearCurrentTCO = year1Current + year2Current + year3Current;

    const year1Halogate = totalWithHalogate;
    const year2Halogate = totalProjectedLabor * 1.03 + halogateAnnualCost; // 3% labor increase
    const year3Halogate = totalProjectedLabor * 1.06 + halogateAnnualCost; // 6% increase from baseline
    const threeYearHalogateTCO = year1Halogate + year2Halogate + year3Halogate;

    const threeYearSavings = threeYearCurrentTCO - threeYearHalogateTCO;

    // Chart Data
    const costComparisonData = [
      {
        category: "DSAR Processing",
        current: Math.round(annualDsarCost / 1000),
        withHalogate: Math.round(projectedDsarCost / 1000),
      },
      {
        category: "Policy Mgmt",
        current: Math.round(annualPolicyCost / 1000),
        withHalogate: Math.round(projectedPolicyCost / 1000),
      },
      {
        category: "Audit Prep",
        current: Math.round(annualAuditCost / 1000),
        withHalogate: Math.round(projectedAuditCost / 1000),
      },
      {
        category: "Training",
        current: Math.round(annualTrainingCost / 1000),
        withHalogate: Math.round(projectedTrainingCost / 1000),
      },
      {
        category: "Vendor Mgmt",
        current: Math.round(annualVendorCost / 1000),
        withHalogate: Math.round(projectedVendorCost / 1000),
      },
      {
        category: "Software",
        current: Math.round(currentSoftwareSpend / 1000),
        withHalogate: Math.round(halogateAnnualCost / 1000),
      },
    ];

    const tcoComparisonData = [
      {
        year: "Year 1",
        current: Math.round(year1Current / 1000),
        withHalogate: Math.round(year1Halogate / 1000),
      },
      {
        year: "Year 2",
        current: Math.round(year2Current / 1000),
        withHalogate: Math.round(year2Halogate / 1000),
      },
      {
        year: "Year 3",
        current: Math.round(year3Current / 1000),
        withHalogate: Math.round(year3Halogate / 1000),
      },
    ];

    const timeSavingsData = [
      { name: "DSARs", value: Math.round(dsarTimeSaved), color: "hsl(var(--primary))" },
      { name: "Policy", value: Math.round(policyTimeSaved), color: "hsl(var(--accent-glow))" },
      { name: "Audits", value: Math.round(auditTimeSaved), color: "hsl(var(--accent-warm))" },
      { name: "Training", value: Math.round(trainingTimeSaved), color: "hsl(166 60% 50%)" },
      { name: "Vendors", value: Math.round(vendorTimeSaved), color: "hsl(220 70% 60%)" },
      { name: "Manual Tasks", value: Math.round(manualTimeSaved), color: "hsl(280 60% 60%)" },
    ];

    return {
      // Cost totals
      totalManualCost,
      totalWithHalogate,
      annualSavings,
      totalTimeSaved,
      roiPercentage,
      paybackMonths,
      recommendedTier,
      halogateAnnualCost,

      // Time savings breakdown
      timeSavings: {
        dsar: Math.round(dsarTimeSaved),
        policy: Math.round(policyTimeSaved),
        audit: Math.round(auditTimeSaved),
        training: Math.round(trainingTimeSaved),
        vendor: Math.round(vendorTimeSaved),
        manual: Math.round(manualTimeSaved),
      },

      // Cost savings breakdown
      costSavings: {
        dsar: annualDsarCost - projectedDsarCost,
        policy: annualPolicyCost - projectedPolicyCost,
        audit: annualAuditCost - projectedAuditCost,
        training: annualTrainingCost - projectedTrainingCost,
        vendor: annualVendorCost - projectedVendorCost,
        software: currentSoftwareSpend - halogateAnnualCost,
      },

      // Risk reduction
      riskReduction: {
        breachProbabilityReduction: breachRiskReduction * 100, // As percentage
        breachCostAvoidance,
        fineAvoidanceValue,
        totalRiskValue: breachCostAvoidance + fineAvoidanceValue,
      },

      // 3-Year TCO
      tco: {
        threeYearCurrentTCO,
        threeYearHalogateTCO,
        threeYearSavings,
      },

      // Chart data
      costComparisonData,
      tcoComparisonData,
      timeSavingsData,
    };
  }, [
    employees,
    hourlyRate,
    dsarHoursPerRequest,
    monthlyDsarRequests,
    policyHoursPerMonth,
    auditsPerYear,
    auditPrepHours,
    currentSoftwareSpend,
    regulationsCount,
    weeklyManualHours,
    trainingHoursPerEmployee,
    vendorCount,
    hoursPerVendorReview,
  ]);

  const formatCurrency = (value: number) => {
    return formatPriceWithConversion(value, selectedCurrency);
  };

  const formatCurrencyUSD = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const handleShare = async () => {
    const shareData = {
      title: "Halogate ROI Calculator Results",
      text: `My projected annual savings with Halogate: ${formatCurrency(calculations.annualSavings)} (${calculations.roiPercentage.toFixed(0)}% ROI)\n\n3-Year Savings: ${formatCurrency(calculations.tco.threeYearSavings)}\nTime Saved: ${calculations.totalTimeSaved.toLocaleString()} hours/year`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(`${shareData.text}\n${shareData.url}`);
        alert("Results copied to clipboard!");
      }
    } catch (err) {
      console.error("Share failed:", err);
    }
  };

  const handleDownload = () => {
    const summary = `
HALOGATE ROI CALCULATOR - DETAILED ANALYSIS
============================================
Generated: ${new Date().toLocaleString()}

ORGANIZATION PROFILE
--------------------
Compliance Team Size: ${employees} employees
Average Hourly Rate: ${formatCurrency(hourlyRate)}/hr
Current Software Spend: ${formatCurrency(currentSoftwareSpend)}/year
Regulations Tracked: ${regulationsCount}
Third-Party Vendors: ${vendorCount}

CURRENT COMPLIANCE OPERATIONS
-----------------------------
Monthly DSAR Requests: ${monthlyDsarRequests}
Hours per DSAR: ${dsarHoursPerRequest}
Policy Maintenance: ${policyHoursPerMonth} hrs/month
Weekly Manual Tasks: ${weeklyManualHours} hours
Annual Audits: ${auditsPerYear}
Hours per Audit Prep: ${auditPrepHours}
Training Hours/Employee: ${trainingHoursPerEmployee}
Hours per Vendor Review: ${hoursPerVendorReview}

COST ANALYSIS SUMMARY
---------------------
Current Annual Cost: ${formatCurrency(calculations.totalManualCost)}
Projected with Halogate: ${formatCurrency(calculations.totalWithHalogate)}
Annual Savings: ${formatCurrency(calculations.annualSavings)}
ROI: ${calculations.roiPercentage.toFixed(0)}%
Payback Period: ${calculations.paybackMonths} months

TIME SAVINGS BREAKDOWN (Hours/Year)
-----------------------------------
DSAR Processing: ${calculations.timeSavings.dsar.toLocaleString()} hours
Policy Management: ${calculations.timeSavings.policy.toLocaleString()} hours
Audit Preparation: ${calculations.timeSavings.audit.toLocaleString()} hours
Training: ${calculations.timeSavings.training.toLocaleString()} hours
Vendor Management: ${calculations.timeSavings.vendor.toLocaleString()} hours
Manual Tasks: ${calculations.timeSavings.manual.toLocaleString()} hours
TOTAL: ${calculations.totalTimeSaved.toLocaleString()} hours

COST SAVINGS BY CATEGORY
------------------------
DSAR Automation: ${formatCurrency(calculations.costSavings.dsar)}
Policy Management: ${formatCurrency(calculations.costSavings.policy)}
Audit Preparation: ${formatCurrency(calculations.costSavings.audit)}
Training Efficiency: ${formatCurrency(calculations.costSavings.training)}
Vendor Management: ${formatCurrency(calculations.costSavings.vendor)}

RISK REDUCTION ESTIMATES
------------------------
Breach Probability Reduction: ${calculations.riskReduction.breachProbabilityReduction.toFixed(1)}%
Estimated Breach Cost Avoidance: ${formatCurrency(calculations.riskReduction.breachCostAvoidance)}
Regulatory Fine Avoidance Value: ${formatCurrency(calculations.riskReduction.fineAvoidanceValue)}
Total Risk Value: ${formatCurrency(calculations.riskReduction.totalRiskValue)}

3-YEAR TCO COMPARISON
---------------------
Current State:
 Year 1: ${formatCurrency(calculations.tco.threeYearCurrentTCO / 3)}
 3-Year Total: ${formatCurrency(calculations.tco.threeYearCurrentTCO)}

With Halogate:
 Year 1: ${formatCurrency(calculations.tco.threeYearHalogateTCO / 3)}
 3-Year Total: ${formatCurrency(calculations.tco.threeYearHalogateTCO)}

3-Year Savings: ${formatCurrency(calculations.tco.threeYearSavings)}

RECOMMENDED PLAN
----------------
${calculations.recommendedTier.name}: ${formatCurrency(calculations.recommendedTier.monthlyPrice)}/month (${formatCurrency(calculations.recommendedTier.annualPrice)}/year)

METHODOLOGY NOTES
-----------------
Efficiency Assumptions (Based on Industry Research):
- DSAR Automation: ${(EFFICIENCY_ASSUMPTIONS.dsar.rate * 100).toFixed(0)}% time reduction
- Policy Management: ${(EFFICIENCY_ASSUMPTIONS.policy.rate * 100).toFixed(0)}% time reduction
- Audit Preparation: ${(EFFICIENCY_ASSUMPTIONS.audit.rate * 100).toFixed(0)}% time reduction
- Training: ${(EFFICIENCY_ASSUMPTIONS.training.rate * 100).toFixed(0)}% time reduction
- Vendor Management: ${(EFFICIENCY_ASSUMPTIONS.vendor.rate * 100).toFixed(0)}% time reduction

Risk Calculations:
- Baseline breach probability: 24% (Ponemon Institute 2024)
- Average data breach cost: $4.45M (IBM/Ponemon 2024)
- Breach risk reduction with automation: 35%

DISCLAIMER
----------
These projections are estimates based on typical efficiency improvements 
observed across similar organizations. Actual results may vary based on 
organization size, complexity, existing processes, and implementation 
approach. Contact Halogate for a customized assessment.

Learn more: https://halogate.com/pricing
 `.trim();

    const blob = new Blob([summary], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `halogate-roi-analysis-${new Date().toISOString().split("T")[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportPDF = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast({
        title: "Popup Blocked",
        description: "Please allow popups to export the PDF report.",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Generating Report",
      description: "Your PDF report is being prepared for printing.",
    });

    const currentDate = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const htmlContent = `
 <!DOCTYPE html> <html> <head> <title>Halogate ROI Analysis Report</title> <style> * { margin: 0; padding: 0; box-sizing: border-box; }
 body { 
 font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; 
 padding: 40px;
 color: #1a1a2e;
 line-height: 1.6;
 }
 .header {
 display: flex;
 align-items: center;
 justify-content: space-between;
 border-bottom: 3px solid #17B8A6;
 padding-bottom: 20px;
 margin-bottom: 30px;
 }
 .logo-section {
 display: flex;
 align-items: center;
 gap: 15px;
 }
 .logo {
 width: 50px;
 height: 50px;
 background: linear-gradient(135deg, #17B8A6, #0a8273);
 border-radius: 10px;
 display: flex;
 align-items: center;
 justify-content: center;
 color: white;
 font-weight: bold;
 font-size: 24px;
 }
 .company-name { font-size: 24px; font-weight: bold; color: #17B8A6; }
 .report-title { font-size: 12px; color: #666; text-transform: uppercase; letter-spacing: 1px; }
 .date-info { text-align: right; color: #666; font-size: 14px; }
 .client-name { font-weight: bold; color: #1a1a2e; font-size: 16px; }
 h1 { font-size: 28px; color: #1a1a2e; margin-bottom: 10px; }
 h2 { font-size: 18px; color: #17B8A6; margin: 25px 0 15px 0; border-bottom: 1px solid #e0e0e0; padding-bottom: 5px; }
 h3 { font-size: 14px; color: #666; margin: 15px 0 10px 0; text-transform: uppercase; letter-spacing: 0.5px; }
 .summary-grid {
 display: grid;
 grid-template-columns: repeat(4, 1fr);
 gap: 15px;
 margin: 20px 0;
 }
 .summary-box {
 background: #f8fafa;
 border: 1px solid #e0e0e0;
 border-radius: 8px;
 padding: 15px;
 text-align: center;
 }
 .summary-box.highlight {
 background: linear-gradient(135deg, #e8f8f6, #d5f5f1);
 border-color: #17B8A6;
 }
 .summary-label { font-size: 11px; color: #666; text-transform: uppercase; letter-spacing: 0.5px; }
 .summary-value { font-size: 24px; font-weight: bold; color: #17B8A6; margin-top: 5px; }
 .summary-value.negative { color: #dc2626; }
 .comparison-table {
 width: 100%;
 border-collapse: collapse;
 margin: 15px 0;
 }
 .comparison-table th, .comparison-table td {
 padding: 12px;
 text-align: left;
 border-bottom: 1px solid #e0e0e0;
 }
 .comparison-table th {
 background: #f8fafa;
 font-weight: 600;
 font-size: 12px;
 text-transform: uppercase;
 letter-spacing: 0.5px;
 color: #666;
 }
 .comparison-table .category { font-weight: 500; }
 .comparison-table .manual { color: #dc2626; }
 .comparison-table .halogate { color: #17B8A6; }
 .comparison-table .savings { color: #059669; font-weight: 600; }
 .comparison-table .savings-pct { 
 background: #d1fae5; 
 color: #065f46; 
 padding: 4px 8px; 
 border-radius: 4px; 
 font-size: 12px;
 font-weight: 600;
 }
 .total-row { background: #f0fdf4; font-weight: bold; }
 .total-row td { border-top: 2px solid #17B8A6; }
 .input-section {
 display: grid;
 grid-template-columns: repeat(2, 1fr);
 gap: 20px;
 margin: 15px 0;
 }
 .input-group { background: #f8fafa; padding: 15px; border-radius: 8px; }
 .input-item { display: flex; justify-content: space-between; padding: 5px 0; font-size: 13px; }
 .input-label { color: #666; }
 .input-value { font-weight: 600; }
 .footer {
 margin-top: 40px;
 padding-top: 20px;
 border-top: 1px solid #e0e0e0;
 font-size: 11px;
 color: #999;
 text-align: center;
 }
 .disclaimer {
 background: #fefce8;
 border: 1px solid #fcd34d;
 border-radius: 8px;
 padding: 15px;
 margin: 20px 0;
 font-size: 12px;
 color: #854d0e;
 }
 @media print {
 body { padding: 20px; }
 .no-print { display: none; }
 }
 </style> </head> <body> <div class="header"> <div class="logo-section"> <div class="logo">H</div> <div> <div class="company-name">Halogate</div> <div class="report-title">ROI Analysis Report</div> </div> </div> <div class="date-info"> ${companyName ? `<div class="client-name">${companyName}</div>` : ""}
 <div>${currentDate}</div> </div> </div> <h1>Compliance ROI Analysis</h1> <p style="color: #666; margin-bottom: 20px;">Projected savings and efficiency gains with Halogate's automated compliance platform.</p> <div class="summary-grid"> <div class="summary-box highlight"> <div class="summary-label">Annual Savings</div> <div class="summary-value">${formatCurrency(calculations.annualSavings)}</div> </div> <div class="summary-box highlight"> <div class="summary-label">Time Saved</div> <div class="summary-value">${calculations.totalTimeSaved.toLocaleString()} hrs</div> </div> <div class="summary-box"> <div class="summary-label">ROI</div> <div class="summary-value">${calculations.roiPercentage.toFixed(0)}%</div> </div> <div class="summary-box"> <div class="summary-label">Payback Period</div> <div class="summary-value">${calculations.paybackMonths} months</div> </div> </div> <h2>Cost Comparison: Manual Compliance vs. Halogate</h2> <table class="comparison-table"> <thead> <tr> <th>Category</th> <th>Manual Compliance</th> <th>With Halogate</th> <th>Annual Savings</th> <th>% Savings</th> </tr> </thead> <tbody> <tr> <td class="category">DSAR Processing (${monthlyDsarRequests * 12} requests/year)</td> <td class="manual">${formatCurrency(monthlyDsarRequests * 12 * dsarHoursPerRequest * hourlyRate)}</td> <td class="halogate">${formatCurrency(monthlyDsarRequests * 12 * dsarHoursPerRequest * hourlyRate * (1 - EFFICIENCY_ASSUMPTIONS.dsar.rate))}</td> <td class="savings">${formatCurrency(calculations.costSavings.dsar)}</td> <td><span class="savings-pct">${(EFFICIENCY_ASSUMPTIONS.dsar.rate * 100).toFixed(0)}%</span></td> </tr> <tr> <td class="category">Policy Management (${policyHoursPerMonth} hrs/month)</td> <td class="manual">${formatCurrency(policyHoursPerMonth * 12 * hourlyRate)}</td> <td class="halogate">${formatCurrency(policyHoursPerMonth * 12 * hourlyRate * (1 - EFFICIENCY_ASSUMPTIONS.policy.rate))}</td> <td class="savings">${formatCurrency(calculations.costSavings.policy)}</td> <td><span class="savings-pct">${(EFFICIENCY_ASSUMPTIONS.policy.rate * 100).toFixed(0)}%</span></td> </tr> <tr> <td class="category">Audit Preparation (${auditsPerYear} audits/year)</td> <td class="manual">${formatCurrency(auditsPerYear * auditPrepHours * hourlyRate)}</td> <td class="halogate">${formatCurrency(auditsPerYear * auditPrepHours * hourlyRate * (1 - EFFICIENCY_ASSUMPTIONS.audit.rate))}</td> <td class="savings">${formatCurrency(calculations.costSavings.audit)}</td> <td><span class="savings-pct">${(EFFICIENCY_ASSUMPTIONS.audit.rate * 100).toFixed(0)}%</span></td> </tr> <tr> <td class="category">Training (${employees} employees)</td> <td class="manual">${formatCurrency(employees * trainingHoursPerEmployee * hourlyRate)}</td> <td class="halogate">${formatCurrency(employees * trainingHoursPerEmployee * hourlyRate * (1 - EFFICIENCY_ASSUMPTIONS.training.rate))}</td> <td class="savings">${formatCurrency(calculations.costSavings.training)}</td> <td><span class="savings-pct">${(EFFICIENCY_ASSUMPTIONS.training.rate * 100).toFixed(0)}%</span></td> </tr> <tr> <td class="category">Vendor Management (${vendorCount} vendors)</td> <td class="manual">${formatCurrency(vendorCount * hoursPerVendorReview * 4 * hourlyRate)}</td> <td class="halogate">${formatCurrency(vendorCount * hoursPerVendorReview * 4 * hourlyRate * (1 - EFFICIENCY_ASSUMPTIONS.vendor.rate))}</td> <td class="savings">${formatCurrency(calculations.costSavings.vendor)}</td> <td><span class="savings-pct">${(EFFICIENCY_ASSUMPTIONS.vendor.rate * 100).toFixed(0)}%</span></td> </tr> <tr> <td class="category">Weekly Manual Tasks (${weeklyManualHours} hrs/week)</td> <td class="manual">${formatCurrency(weeklyManualHours * 52 * hourlyRate)}</td> <td class="halogate">${formatCurrency(weeklyManualHours * 52 * hourlyRate * 0.3)}</td> <td class="savings">${formatCurrency(weeklyManualHours * 52 * hourlyRate * 0.7)}</td> <td><span class="savings-pct">70%</span></td> </tr> <tr> <td class="category">Software/Platform Cost</td> <td class="manual">${formatCurrency(currentSoftwareSpend)}</td> <td class="halogate">${formatCurrency(calculations.halogateAnnualCost)}</td> <td class="savings">${formatCurrency(currentSoftwareSpend - calculations.halogateAnnualCost)}</td> <td><span class="savings-pct">-</span></td> </tr> <tr class="total-row"> <td class="category">Total Annual Cost</td> <td class="manual">${formatCurrency(calculations.totalManualCost)}</td> <td class="halogate">${formatCurrency(calculations.totalWithHalogate)}</td> <td class="savings">${formatCurrency(calculations.annualSavings)}</td> <td><span class="savings-pct">${((calculations.annualSavings / calculations.totalManualCost) * 100).toFixed(0)}%</span></td> </tr> </tbody> </table> <h2>Time Savings Breakdown</h2> <table class="comparison-table"> <thead> <tr> <th>Activity</th> <th>Hours/Week (Manual)</th> <th>Hours/Week (Halogate)</th> <th>Weekly Savings</th> <th>Annual Hours Saved</th> </tr> </thead> <tbody> <tr> <td class="category">DSAR Processing</td> <td class="manual">${((monthlyDsarRequests * dsarHoursPerRequest) / 4).toFixed(1)}</td> <td class="halogate">${((monthlyDsarRequests * dsarHoursPerRequest * (1 - EFFICIENCY_ASSUMPTIONS.dsar.rate)) / 4).toFixed(1)}</td> <td class="savings">${((monthlyDsarRequests * dsarHoursPerRequest * EFFICIENCY_ASSUMPTIONS.dsar.rate) / 4).toFixed(1)}</td> <td>${calculations.timeSavings.dsar.toLocaleString()}</td> </tr> <tr> <td class="category">Policy Management</td> <td class="manual">${(policyHoursPerMonth / 4).toFixed(1)}</td> <td class="halogate">${((policyHoursPerMonth * (1 - EFFICIENCY_ASSUMPTIONS.policy.rate)) / 4).toFixed(1)}</td> <td class="savings">${((policyHoursPerMonth * EFFICIENCY_ASSUMPTIONS.policy.rate) / 4).toFixed(1)}</td> <td>${calculations.timeSavings.policy.toLocaleString()}</td> </tr> <tr> <td class="category">Audit Preparation</td> <td class="manual">${((auditsPerYear * auditPrepHours) / 52).toFixed(1)}</td> <td class="halogate">${((auditsPerYear * auditPrepHours * (1 - EFFICIENCY_ASSUMPTIONS.audit.rate)) / 52).toFixed(1)}</td> <td class="savings">${((auditsPerYear * auditPrepHours * EFFICIENCY_ASSUMPTIONS.audit.rate) / 52).toFixed(1)}</td> <td>${calculations.timeSavings.audit.toLocaleString()}</td> </tr> <tr> <td class="category">Vendor Management</td> <td class="manual">${((vendorCount * hoursPerVendorReview * 4) / 52).toFixed(1)}</td> <td class="halogate">${((vendorCount * hoursPerVendorReview * 4 * (1 - EFFICIENCY_ASSUMPTIONS.vendor.rate)) / 52).toFixed(1)}</td> <td class="savings">${((vendorCount * hoursPerVendorReview * 4 * EFFICIENCY_ASSUMPTIONS.vendor.rate) / 52).toFixed(1)}</td> <td>${calculations.timeSavings.vendor.toLocaleString()}</td> </tr> <tr> <td class="category">Manual Compliance Tasks</td> <td class="manual">${weeklyManualHours}</td> <td class="halogate">${(weeklyManualHours * 0.3).toFixed(1)}</td> <td class="savings">${(weeklyManualHours * 0.7).toFixed(1)}</td> <td>${calculations.timeSavings.manual.toLocaleString()}</td> </tr> <tr class="total-row"> <td class="category">Total</td> <td colspan="3"></td> <td><strong>${calculations.totalTimeSaved.toLocaleString()} hours/year</strong></td> </tr> </tbody> </table> <h2>3-Year Total Cost of Ownership</h2> <table class="comparison-table"> <thead> <tr> <th>Year</th> <th>Manual Compliance</th> <th>With Halogate</th> <th>Cumulative Savings</th> </tr> </thead> <tbody> <tr> <td class="category">Year 1</td> <td class="manual">${formatCurrency(calculations.totalManualCost)}</td> <td class="halogate">${formatCurrency(calculations.totalWithHalogate)}</td> <td class="savings">${formatCurrency(calculations.annualSavings)}</td> </tr> <tr> <td class="category">Year 2</td> <td class="manual">${formatCurrency(calculations.totalManualCost * 1.05)}</td> <td class="halogate">${formatCurrency(calculations.tcoComparisonData[1]?.withHalogate * 1000 || 0)}</td> <td class="savings">${formatCurrency(calculations.annualSavings * 2.05)}</td> </tr> <tr> <td class="category">Year 3</td> <td class="manual">${formatCurrency(calculations.totalManualCost * 1.1)}</td> <td class="halogate">${formatCurrency(calculations.tcoComparisonData[2]?.withHalogate * 1000 || 0)}</td> <td class="savings">${formatCurrency(calculations.tco.threeYearSavings)}</td> </tr> <tr class="total-row"> <td class="category">3-Year Total</td> <td class="manual">${formatCurrency(calculations.tco.threeYearCurrentTCO)}</td> <td class="halogate">${formatCurrency(calculations.tco.threeYearHalogateTCO)}</td> <td class="savings">${formatCurrency(calculations.tco.threeYearSavings)}</td> </tr> </tbody> </table> <h2>Organization Inputs</h2> <div class="input-section"> <div class="input-group"> <h3>Organization Profile</h3> <div class="input-item"><span class="input-label">Compliance Team Size</span><span class="input-value">${employees} employees</span></div> <div class="input-item"><span class="input-label">Average Hourly Rate</span><span class="input-value">${formatCurrency(hourlyRate)}/hr</span></div> <div class="input-item"><span class="input-label">Current Software Spend</span><span class="input-value">${formatCurrency(currentSoftwareSpend)}/year</span></div> <div class="input-item"><span class="input-label">Regulations Tracked</span><span class="input-value">${regulationsCount}</span></div> <div class="input-item"><span class="input-label">Third-Party Vendors</span><span class="input-value">${vendorCount}</span></div> </div> <div class="input-group"> <h3>Operations</h3> <div class="input-item"><span class="input-label">Monthly DSAR Requests</span><span class="input-value">${monthlyDsarRequests}</span></div> <div class="input-item"><span class="input-label">Hours per DSAR</span><span class="input-value">${dsarHoursPerRequest} hours</span></div> <div class="input-item"><span class="input-label">Policy Hours/Month</span><span class="input-value">${policyHoursPerMonth} hours</span></div> <div class="input-item"><span class="input-label">Weekly Manual Hours</span><span class="input-value">${weeklyManualHours} hours</span></div> <div class="input-item"><span class="input-label">Audits per Year</span><span class="input-value">${auditsPerYear}</span></div> <div class="input-item"><span class="input-label">Audit Prep Hours</span><span class="input-value">${auditPrepHours} hours</span></div> </div> </div> <h2>Recommended Plan</h2> <div style="background: linear-gradient(135deg, #e8f8f6, #d5f5f1); border: 2px solid #17B8A6; border-radius: 12px; padding: 20px; margin: 15px 0;"> <div style="font-size: 20px; font-weight: bold; color: #17B8A6;">${calculations.recommendedTier.name}</div> <div style="color: #666; margin-top: 5px;">${formatCurrency(calculations.recommendedTier.monthlyPrice)}/month (${formatCurrency(calculations.recommendedTier.annualPrice)}/year)</div> </div> <div class="disclaimer"> <strong>Disclaimer:</strong> These projections are estimates based on typical efficiency improvements observed across similar organizations. 
 Actual results may vary based on organization size, complexity, existing processes, and implementation approach. 
 Contact Halogate for a customized assessment of your specific situation.
 </div> <div class="footer"> <p>Generated by Halogate ROI Calculator | ${currentDate}</p> <p style="margin-top: 5px;">© ${new Date().getFullYear()} Halogate Privacy Automation Platform | halogate.com</p> </div> <div class="no-print" style="text-align: center; margin-top: 30px;"> <button onclick="window.print()" style="background: #17B8A6; color: white; border: none; padding: 12px 30px; border-radius: 8px; font-size: 16px; cursor: pointer; font-weight: 600;"> Print / Save as PDF
 </button> </div> </body> </html> `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const breadcrumbs = [{ label: "Tools" }, { label: "ROI Calculator" }];

  const content = (
    <div data-testid="roi-calculator-page">
      {" "}
      <main>
        {" "}
        <section className="py-12 md:py-16 px-4">
          {" "}
          <div className="max-w-7xl mx-auto">
            {" "}
            <div className="text-center mb-10">
              {" "}
              <Badge
                variant="outline"
                className="mb-4 gap-1.5 bg-primary/10 border-primary/30 text-primary"
                data-testid="badge-roi-header"
              >
                {" "}
                <Calculator className="w-3 h-3" /> ROI Calculator
              </Badge>{" "}
              <h1
                className="text-2xl md:text-4xl font-bold tracking-tight mb-4"
                data-testid="text-roi-title"
              >
                {" "}
                <span className="bg-gradient-to-r from-foreground via-foreground to-muted-foreground bg-clip-text">
                  Calculate Your
                </span>{" "}
                <span className="text-primary">Compliance Savings</span>{" "}
              </h1>{" "}
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                See how much time and money your
              </p>{" "}
              <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
                {" "}
                <Button
                  variant={mainView === "calculator" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setMainView("calculator")}
                  data-testid="button-view-calculator"
                >
                  {" "}
                  <Calculator className="mr-2 h-4 w-4" /> Calculator
                </Button>{" "}
                <Button
                  variant={mainView === "comparison" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setMainView("comparison")}
                  data-testid="button-view-comparison"
                >
                  {" "}
                  <BarChart3 className="mr-2 h-4 w-4" /> Comparison Mode
                </Button>{" "}
                <Button
                  variant={mainView === "case-studies" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setMainView("case-studies")}
                  data-testid="button-view-case-studies"
                >
                  {" "}
                  <BookOpen className="mr-2 h-4 w-4" /> Case Studies
                </Button>{" "}
              </div>{" "}
              {/* Region, Currency, and Industry Selectors */}
              <div className="flex items-center justify-center gap-4 mt-6 flex-wrap">
                {" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Label className="text-sm text-muted-foreground flex items-center gap-1.5">
                    {" "}
                    <Globe className="h-3.5 w-3.5" /> Region:
                  </Label>{" "}
                  <Select
                    value={selectedRegion}
                    onValueChange={(v) => handleRegionChange(v as RegionCode)}
                  >
                    {" "}
                    <SelectTrigger className="w-40" data-testid="select-region">
                      {" "}
                      <SelectValue />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      {Object.values(REGIONS).map((region) => (
                        <SelectItem
                          key={region.code}
                          value={region.code}
                          data-testid={`select-region-${region.code}`}
                        >
                          {" "}
                          {region.name}
                        </SelectItem>
                      ))}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Label className="text-sm text-muted-foreground flex items-center gap-1.5">
                    {" "}
                    <DollarSign className="h-3.5 w-3.5" /> Currency:
                  </Label>{" "}
                  <Select
                    value={selectedCurrency}
                    onValueChange={(v) => handleCurrencyChange(v as CurrencyCode)}
                  >
                    {" "}
                    <SelectTrigger className="w-36" data-testid="select-currency">
                      {" "}
                      <SelectValue />{" "}
                    </SelectTrigger>{" "}
                    <SelectContent>
                      {" "}
                      {currencyList.map((currency) => (
                        <SelectItem
                          key={currency.code}
                          value={currency.code}
                          data-testid={`select-currency-${currency.code}`}
                        >
                          {" "}
                          {currency.symbol} {currency.code}
                        </SelectItem>
                      ))}
                    </SelectContent>{" "}
                  </Select>{" "}
                </div>{" "}
              </div>{" "}
              {/* Industry Scenario Quick Select */}
              <div className="mt-6">
                {" "}
                <p className="text-sm text-muted-foreground text-center mb-3">
                  Quick scenario presets:
                </p>{" "}
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  {" "}
                  {Object.values(INDUSTRY_SCENARIOS).map((scenario) => {
                    const Icon = scenario.icon;
                    return (
                      <Button
                        key={scenario.code}
                        variant={selectedIndustry === scenario.code ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleIndustrySelect(scenario.code)}
                        data-testid={`button-industry-${scenario.code.toLowerCase()}`}
                      >
                        {" "}
                        <Icon className="mr-2 h-4 w-4" /> {scenario.name}
                      </Button>
                    );
                  })}
                </div>{" "}
                {currentIndustry && (
                  <p className="text-xs text-muted-foreground text-center mt-2">
                    {" "}
                    {currentIndustry.description}
                  </p>
                )}
              </div>{" "}
              {/* Regional Regulations Info */}
              <Card className="mt-6 bg-muted/30" data-testid="card-region-info">
                {" "}
                <CardContent className="pt-4 pb-4">
                  {" "}
                  <div className="flex items-start gap-4 flex-wrap">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <MapPin className="h-4 w-4 text-primary" />{" "}
                      <span className="font-medium">{currentRegion.name}</span>{" "}
                      <Badge variant="secondary" className="text-xs">
                        {currentRegion.description}
                      </Badge>{" "}
                    </div>{" "}
                    <div className="flex-1 min-w-48">
                      {" "}
                      <p className="text-xs text-muted-foreground mb-1">Key Regulations:</p>{" "}
                      <div className="flex flex-wrap gap-1">
                        {" "}
                        {currentRegion.keyRegulations.map((reg, idx) => (
                          <Badge
                            key={idx}
                            variant="outline"
                            className="text-xs"
                            data-testid={`badge-regulation-${idx}`}
                          >
                            {" "}
                            {reg}
                          </Badge>
                        ))}
                      </div>{" "}
                    </div>{" "}
                    <div className="text-right">
                      {" "}
                      <p className="text-xs text-muted-foreground">Avg. Regulatory Fine</p>{" "}
                      <p className="font-semibold text-primary" data-testid="text-avg-fine">
                        {" "}
                        {formatCurrency(currentRegion.averageFine)}
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
            {mainView === "comparison" ? (
              <div className="space-y-6" data-testid="comparison-mode-view">
                {" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      {" "}
                      <div>
                        {" "}
                        <CardTitle className="flex items-center gap-2">
                          {" "}
                          <BarChart3 className="h-5 w-5 text-primary" /> Manual Compliance vs.
                          Halogate
                        </CardTitle>{" "}
                        <CardDescription>
                          Side-by-side comparison of your compliance costs
                        </CardDescription>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-3">
                        {" "}
                        <div className="flex flex-col gap-1.5">
                          {" "}
                          <Label
                            htmlFor="company-name-input"
                            className="text-xs text-muted-foreground"
                          >
                            Company Name (for PDF)
                          </Label>{" "}
                          <Input
                            id="company-name-input"
                            placeholder="Your Company Name"
                            value={companyName}
                            onChange={(e) => setCompanyName(e.target.value)}
                            className="w-48"
                            data-testid="input-company-name"
                          />{" "}
                        </div>{" "}
                        <Button onClick={handleExportPDF} data-testid="button-export-pdf">
                          {" "}
                          <Printer className="mr-2 h-4 w-4" /> Export PDF
                        </Button>{" "}
                      </div>{" "}
                      <DataCollectionDisclaimer variant="minimal" className="mt-2" />{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                      {" "}
                      <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-center">
                        {" "}
                        <p className="text-xs text-muted-foreground mb-1">Manual Compliance</p>{" "}
                        <p
                          className="text-2xl font-bold text-destructive"
                          data-testid="comparison-manual-cost"
                        >
                          {" "}
                          {formatCurrency(calculations.totalManualCost)}
                        </p>{" "}
                        <p className="text-xs text-muted-foreground mt-1">per year</p>{" "}
                      </div>{" "}
                      <div className="p-4 rounded-lg bg-primary/10 border border-primary/20 text-center">
                        {" "}
                        <p className="text-xs text-muted-foreground mb-1">With Halogate</p>{" "}
                        <p
                          className="text-2xl font-bold text-primary"
                          data-testid="comparison-halogate-cost"
                        >
                          {" "}
                          {formatCurrency(calculations.totalWithHalogate)}
                        </p>{" "}
                        <p className="text-xs text-muted-foreground mt-1">per year</p>{" "}
                      </div>{" "}
                      <div className="p-4 rounded-lg bg-primary/10 border border-primary/20 text-center">
                        {" "}
                        <p className="text-xs text-muted-foreground mb-1">Total Savings</p>{" "}
                        <p
                          className="text-2xl font-bold text-primary"
                          data-testid="comparison-total-savings"
                        >
                          {" "}
                          {formatCurrency(calculations.annualSavings)}
                        </p>{" "}
                        <p className="text-xs text-muted-foreground mt-1">
                          {(
                            (calculations.annualSavings / calculations.totalManualCost) *
                            100
                          ).toFixed(0)}
                          % reduction
                        </p>{" "}
                      </div>{" "}
                      <div className="p-4 rounded-lg bg-primary/10 border border-primary/20 text-center">
                        {" "}
                        <p className="text-xs text-muted-foreground mb-1">Time Saved</p>{" "}
                        <p
                          className="text-2xl font-bold text-primary"
                          data-testid="comparison-time-saved"
                        >
                          {" "}
                          {calculations.totalTimeSaved.toLocaleString()}
                        </p>{" "}
                        <p className="text-xs text-muted-foreground mt-1">hours/year</p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <Separator className="my-6" />{" "}
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      {" "}
                      <DollarSign className="h-4 w-4 text-primary" /> Cost Comparison by Category
                    </h3>{" "}
                    <div className="overflow-x-auto">
                      {" "}
                      <table className="w-full text-sm" data-testid="comparison-cost-table">
                        {" "}
                        <thead>
                          {" "}
                          <tr className="border-b">
                            {" "}
                            <th className="text-left py-3 px-2 font-medium text-muted-foreground">
                              Category
                            </th>{" "}
                            <th className="text-right py-3 px-2 font-medium text-destructive">
                              Manual Compliance
                            </th>{" "}
                            <th className="text-right py-3 px-2 font-medium text-primary">
                              With Halogate
                            </th>{" "}
                            <th className="text-right py-3 px-2 font-medium text-primary">
                              Savings
                            </th>{" "}
                            <th className="text-center py-3 px-2 font-medium text-primary">
                              % Saved
                            </th>{" "}
                          </tr>{" "}
                        </thead>{" "}
                        <tbody>
                          {" "}
                          <tr className="border-b">
                            {" "}
                            <td className="py-3 px-2 font-medium">DSAR Processing</td>{" "}
                            <td className="py-3 px-2 text-right text-destructive">
                              {formatCurrency(
                                monthlyDsarRequests * 12 * dsarHoursPerRequest * hourlyRate,
                              )}
                            </td>{" "}
                            <td className="py-3 px-2 text-right text-primary">
                              {formatCurrency(
                                monthlyDsarRequests *
                                  12 *
                                  dsarHoursPerRequest *
                                  hourlyRate *
                                  (1 - EFFICIENCY_ASSUMPTIONS.dsar.rate),
                              )}
                            </td>{" "}
                            <td className="py-3 px-2 text-right font-semibold text-primary">
                              {formatCurrency(calculations.costSavings.dsar)}
                            </td>{" "}
                            <td className="py-3 px-2 text-center">
                              {" "}
                              <Badge variant="secondary" className="bg-primary/10 text-primary">
                                {(EFFICIENCY_ASSUMPTIONS.dsar.rate * 100).toFixed(0)}%
                              </Badge>{" "}
                            </td>{" "}
                          </tr>{" "}
                          <tr className="border-b">
                            {" "}
                            <td className="py-3 px-2 font-medium">
                              Policy & Compliance Management
                            </td>{" "}
                            <td className="py-3 px-2 text-right text-destructive">
                              {formatCurrency(policyHoursPerMonth * 12 * hourlyRate)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right text-primary">
                              {formatCurrency(
                                policyHoursPerMonth *
                                  12 *
                                  hourlyRate *
                                  (1 - EFFICIENCY_ASSUMPTIONS.policy.rate),
                              )}
                            </td>{" "}
                            <td className="py-3 px-2 text-right font-semibold text-primary">
                              {formatCurrency(calculations.costSavings.policy)}
                            </td>{" "}
                            <td className="py-3 px-2 text-center">
                              {" "}
                              <Badge variant="secondary" className="bg-primary/10 text-primary">
                                {(EFFICIENCY_ASSUMPTIONS.policy.rate * 100).toFixed(0)}%
                              </Badge>{" "}
                            </td>{" "}
                          </tr>{" "}
                          <tr className="border-b">
                            {" "}
                            <td className="py-3 px-2 font-medium">Audit Preparation</td>{" "}
                            <td className="py-3 px-2 text-right text-destructive">
                              {formatCurrency(auditsPerYear * auditPrepHours * hourlyRate)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right text-primary">
                              {formatCurrency(
                                auditsPerYear *
                                  auditPrepHours *
                                  hourlyRate *
                                  (1 - EFFICIENCY_ASSUMPTIONS.audit.rate),
                              )}
                            </td>{" "}
                            <td className="py-3 px-2 text-right font-semibold text-primary">
                              {formatCurrency(calculations.costSavings.audit)}
                            </td>{" "}
                            <td className="py-3 px-2 text-center">
                              {" "}
                              <Badge variant="secondary" className="bg-primary/10 text-primary">
                                {(EFFICIENCY_ASSUMPTIONS.audit.rate * 100).toFixed(0)}%
                              </Badge>{" "}
                            </td>{" "}
                          </tr>{" "}
                          <tr className="border-b">
                            {" "}
                            <td className="py-3 px-2 font-medium">Employee Training</td>{" "}
                            <td className="py-3 px-2 text-right text-destructive">
                              {formatCurrency(employees * trainingHoursPerEmployee * hourlyRate)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right text-primary">
                              {formatCurrency(
                                employees *
                                  trainingHoursPerEmployee *
                                  hourlyRate *
                                  (1 - EFFICIENCY_ASSUMPTIONS.training.rate),
                              )}
                            </td>{" "}
                            <td className="py-3 px-2 text-right font-semibold text-primary">
                              {formatCurrency(calculations.costSavings.training)}
                            </td>{" "}
                            <td className="py-3 px-2 text-center">
                              {" "}
                              <Badge variant="secondary" className="bg-primary/10 text-primary">
                                {(EFFICIENCY_ASSUMPTIONS.training.rate * 100).toFixed(0)}%
                              </Badge>{" "}
                            </td>{" "}
                          </tr>{" "}
                          <tr className="border-b">
                            {" "}
                            <td className="py-3 px-2 font-medium">Vendor Management</td>{" "}
                            <td className="py-3 px-2 text-right text-destructive">
                              {formatCurrency(vendorCount * hoursPerVendorReview * 4 * hourlyRate)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right text-primary">
                              {formatCurrency(
                                vendorCount *
                                  hoursPerVendorReview *
                                  4 *
                                  hourlyRate *
                                  (1 - EFFICIENCY_ASSUMPTIONS.vendor.rate),
                              )}
                            </td>{" "}
                            <td className="py-3 px-2 text-right font-semibold text-primary">
                              {formatCurrency(calculations.costSavings.vendor)}
                            </td>{" "}
                            <td className="py-3 px-2 text-center">
                              {" "}
                              <Badge variant="secondary" className="bg-primary/10 text-primary">
                                {(EFFICIENCY_ASSUMPTIONS.vendor.rate * 100).toFixed(0)}%
                              </Badge>{" "}
                            </td>{" "}
                          </tr>{" "}
                          <tr className="border-b">
                            {" "}
                            <td className="py-3 px-2 font-medium">Manual Compliance Tasks</td>{" "}
                            <td className="py-3 px-2 text-right text-destructive">
                              {formatCurrency(weeklyManualHours * 52 * hourlyRate)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right text-primary">
                              {formatCurrency(weeklyManualHours * 52 * hourlyRate * 0.3)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right font-semibold text-primary">
                              {formatCurrency(weeklyManualHours * 52 * hourlyRate * 0.7)}
                            </td>{" "}
                            <td className="py-3 px-2 text-center">
                              {" "}
                              <Badge variant="secondary" className="bg-primary/10 text-primary">
                                70%
                              </Badge>{" "}
                            </td>{" "}
                          </tr>{" "}
                          <tr className="border-b">
                            {" "}
                            <td className="py-3 px-2 font-medium">Software/Platform Cost</td>{" "}
                            <td className="py-3 px-2 text-right text-destructive">
                              {formatCurrency(currentSoftwareSpend)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right text-primary">
                              {formatCurrency(calculations.halogateAnnualCost)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right font-semibold text-primary">
                              {formatCurrency(
                                currentSoftwareSpend - calculations.halogateAnnualCost,
                              )}
                            </td>{" "}
                            <td className="py-3 px-2 text-center">
                              {" "}
                              <Badge variant="secondary" className="bg-muted text-muted-foreground">
                                -
                              </Badge>{" "}
                            </td>{" "}
                          </tr>{" "}
                          <tr className="bg-muted/50 font-semibold">
                            {" "}
                            <td className="py-3 px-2">Total Annual Cost</td>{" "}
                            <td className="py-3 px-2 text-right text-destructive">
                              {formatCurrency(calculations.totalManualCost)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right text-primary">
                              {formatCurrency(calculations.totalWithHalogate)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right text-primary">
                              {formatCurrency(calculations.annualSavings)}
                            </td>{" "}
                            <td className="py-3 px-2 text-center">
                              {" "}
                              <Badge className="bg-primary text-primary-foreground">
                                {(
                                  (calculations.annualSavings / calculations.totalManualCost) *
                                  100
                                ).toFixed(0)}
                                %
                              </Badge>{" "}
                            </td>{" "}
                          </tr>{" "}
                        </tbody>{" "}
                      </table>{" "}
                    </div>{" "}
                    <Separator className="my-6" />{" "}
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      {" "}
                      <Clock className="h-4 w-4 text-primary" /> Time Comparison (Hours/Week)
                    </h3>{" "}
                    <div className="overflow-x-auto">
                      {" "}
                      <table className="w-full text-sm" data-testid="comparison-time-table">
                        {" "}
                        <thead>
                          {" "}
                          <tr className="border-b">
                            {" "}
                            <th className="text-left py-3 px-2 font-medium text-muted-foreground">
                              Activity
                            </th>{" "}
                            <th className="text-right py-3 px-2 font-medium text-destructive">
                              Manual (hrs/week)
                            </th>{" "}
                            <th className="text-right py-3 px-2 font-medium text-primary">
                              Halogate (hrs/week)
                            </th>{" "}
                            <th className="text-right py-3 px-2 font-medium text-primary">
                              Weekly Savings
                            </th>{" "}
                            <th className="text-right py-3 px-2 font-medium text-primary">
                              Annual Hours Saved
                            </th>{" "}
                            <th className="text-center py-3 px-2 font-medium text-primary">
                              % Saved
                            </th>{" "}
                          </tr>{" "}
                        </thead>{" "}
                        <tbody>
                          {" "}
                          <tr className="border-b">
                            {" "}
                            <td className="py-3 px-2 font-medium">DSAR Processing</td>{" "}
                            <td className="py-3 px-2 text-right text-destructive">
                              {((monthlyDsarRequests * dsarHoursPerRequest) / 4).toFixed(1)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right text-primary">
                              {(
                                (monthlyDsarRequests *
                                  dsarHoursPerRequest *
                                  (1 - EFFICIENCY_ASSUMPTIONS.dsar.rate)) /
                                4
                              ).toFixed(1)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right font-semibold text-primary">
                              {(
                                (monthlyDsarRequests *
                                  dsarHoursPerRequest *
                                  EFFICIENCY_ASSUMPTIONS.dsar.rate) /
                                4
                              ).toFixed(1)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right font-semibold text-primary">
                              {calculations.timeSavings.dsar.toLocaleString()}
                            </td>{" "}
                            <td className="py-3 px-2 text-center">
                              {" "}
                              <Badge variant="secondary" className="bg-primary/10 text-primary">
                                {(EFFICIENCY_ASSUMPTIONS.dsar.rate * 100).toFixed(0)}%
                              </Badge>{" "}
                            </td>{" "}
                          </tr>{" "}
                          <tr className="border-b">
                            {" "}
                            <td className="py-3 px-2 font-medium">Policy Management</td>{" "}
                            <td className="py-3 px-2 text-right text-destructive">
                              {(policyHoursPerMonth / 4).toFixed(1)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right text-primary">
                              {(
                                (policyHoursPerMonth * (1 - EFFICIENCY_ASSUMPTIONS.policy.rate)) /
                                4
                              ).toFixed(1)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right font-semibold text-primary">
                              {(
                                (policyHoursPerMonth * EFFICIENCY_ASSUMPTIONS.policy.rate) /
                                4
                              ).toFixed(1)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right font-semibold text-primary">
                              {calculations.timeSavings.policy.toLocaleString()}
                            </td>{" "}
                            <td className="py-3 px-2 text-center">
                              {" "}
                              <Badge variant="secondary" className="bg-primary/10 text-primary">
                                {(EFFICIENCY_ASSUMPTIONS.policy.rate * 100).toFixed(0)}%
                              </Badge>{" "}
                            </td>{" "}
                          </tr>{" "}
                          <tr className="border-b">
                            {" "}
                            <td className="py-3 px-2 font-medium">Audit Preparation</td>{" "}
                            <td className="py-3 px-2 text-right text-destructive">
                              {((auditsPerYear * auditPrepHours) / 52).toFixed(1)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right text-primary">
                              {(
                                (auditsPerYear *
                                  auditPrepHours *
                                  (1 - EFFICIENCY_ASSUMPTIONS.audit.rate)) /
                                52
                              ).toFixed(1)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right font-semibold text-primary">
                              {(
                                (auditsPerYear *
                                  auditPrepHours *
                                  EFFICIENCY_ASSUMPTIONS.audit.rate) /
                                52
                              ).toFixed(1)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right font-semibold text-primary">
                              {calculations.timeSavings.audit.toLocaleString()}
                            </td>{" "}
                            <td className="py-3 px-2 text-center">
                              {" "}
                              <Badge variant="secondary" className="bg-primary/10 text-primary">
                                {(EFFICIENCY_ASSUMPTIONS.audit.rate * 100).toFixed(0)}%
                              </Badge>{" "}
                            </td>{" "}
                          </tr>{" "}
                          <tr className="border-b">
                            {" "}
                            <td className="py-3 px-2 font-medium">Employee Training</td>{" "}
                            <td className="py-3 px-2 text-right text-destructive">
                              {((employees * trainingHoursPerEmployee) / 52).toFixed(1)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right text-primary">
                              {(
                                (employees *
                                  trainingHoursPerEmployee *
                                  (1 - EFFICIENCY_ASSUMPTIONS.training.rate)) /
                                52
                              ).toFixed(1)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right font-semibold text-primary">
                              {(
                                (employees *
                                  trainingHoursPerEmployee *
                                  EFFICIENCY_ASSUMPTIONS.training.rate) /
                                52
                              ).toFixed(1)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right font-semibold text-primary">
                              {calculations.timeSavings.training.toLocaleString()}
                            </td>{" "}
                            <td className="py-3 px-2 text-center">
                              {" "}
                              <Badge variant="secondary" className="bg-primary/10 text-primary">
                                {(EFFICIENCY_ASSUMPTIONS.training.rate * 100).toFixed(0)}%
                              </Badge>{" "}
                            </td>{" "}
                          </tr>{" "}
                          <tr className="border-b">
                            {" "}
                            <td className="py-3 px-2 font-medium">Vendor Reviews</td>{" "}
                            <td className="py-3 px-2 text-right text-destructive">
                              {((vendorCount * hoursPerVendorReview * 4) / 52).toFixed(1)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right text-primary">
                              {(
                                (vendorCount *
                                  hoursPerVendorReview *
                                  4 *
                                  (1 - EFFICIENCY_ASSUMPTIONS.vendor.rate)) /
                                52
                              ).toFixed(1)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right font-semibold text-primary">
                              {(
                                (vendorCount *
                                  hoursPerVendorReview *
                                  4 *
                                  EFFICIENCY_ASSUMPTIONS.vendor.rate) /
                                52
                              ).toFixed(1)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right font-semibold text-primary">
                              {calculations.timeSavings.vendor.toLocaleString()}
                            </td>{" "}
                            <td className="py-3 px-2 text-center">
                              {" "}
                              <Badge variant="secondary" className="bg-primary/10 text-primary">
                                {(EFFICIENCY_ASSUMPTIONS.vendor.rate * 100).toFixed(0)}%
                              </Badge>{" "}
                            </td>{" "}
                          </tr>{" "}
                          <tr className="border-b">
                            {" "}
                            <td className="py-3 px-2 font-medium">Manual Compliance Tasks</td>{" "}
                            <td className="py-3 px-2 text-right text-destructive">
                              {weeklyManualHours.toFixed(1)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right text-primary">
                              {(weeklyManualHours * 0.3).toFixed(1)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right font-semibold text-primary">
                              {(weeklyManualHours * 0.7).toFixed(1)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right font-semibold text-primary">
                              {calculations.timeSavings.manual.toLocaleString()}
                            </td>{" "}
                            <td className="py-3 px-2 text-center">
                              {" "}
                              <Badge variant="secondary" className="bg-primary/10 text-primary">
                                70%
                              </Badge>{" "}
                            </td>{" "}
                          </tr>{" "}
                          <tr className="bg-muted/50 font-semibold">
                            {" "}
                            <td className="py-3 px-2">Total</td>{" "}
                            <td className="py-3 px-2 text-right text-destructive">
                              {" "}
                              {(
                                (monthlyDsarRequests * dsarHoursPerRequest) / 4 +
                                policyHoursPerMonth / 4 +
                                (auditsPerYear * auditPrepHours) / 52 +
                                (employees * trainingHoursPerEmployee) / 52 +
                                (vendorCount * hoursPerVendorReview * 4) / 52 +
                                weeklyManualHours
                              ).toFixed(1)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right text-primary">
                              {" "}
                              {(
                                (monthlyDsarRequests *
                                  dsarHoursPerRequest *
                                  (1 - EFFICIENCY_ASSUMPTIONS.dsar.rate)) /
                                  4 +
                                (policyHoursPerMonth * (1 - EFFICIENCY_ASSUMPTIONS.policy.rate)) /
                                  4 +
                                (auditsPerYear *
                                  auditPrepHours *
                                  (1 - EFFICIENCY_ASSUMPTIONS.audit.rate)) /
                                  52 +
                                (employees *
                                  trainingHoursPerEmployee *
                                  (1 - EFFICIENCY_ASSUMPTIONS.training.rate)) /
                                  52 +
                                (vendorCount *
                                  hoursPerVendorReview *
                                  4 *
                                  (1 - EFFICIENCY_ASSUMPTIONS.vendor.rate)) /
                                  52 +
                                weeklyManualHours * 0.3
                              ).toFixed(1)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right text-primary">
                              {" "}
                              {(calculations.totalTimeSaved / 52).toFixed(1)}
                            </td>{" "}
                            <td className="py-3 px-2 text-right text-primary">
                              {calculations.totalTimeSaved.toLocaleString()}
                            </td>{" "}
                            <td className="py-3 px-2 text-center">
                              {" "}
                              <Badge className="bg-primary text-primary-foreground">
                                {" "}
                                {(
                                  (calculations.totalTimeSaved /
                                    (calculations.totalTimeSaved +
                                      (monthlyDsarRequests *
                                        dsarHoursPerRequest *
                                        (1 - EFFICIENCY_ASSUMPTIONS.dsar.rate) *
                                        12 +
                                        policyHoursPerMonth *
                                          (1 - EFFICIENCY_ASSUMPTIONS.policy.rate) *
                                          12 +
                                        auditsPerYear *
                                          auditPrepHours *
                                          (1 - EFFICIENCY_ASSUMPTIONS.audit.rate) +
                                        employees *
                                          trainingHoursPerEmployee *
                                          (1 - EFFICIENCY_ASSUMPTIONS.training.rate) +
                                        vendorCount *
                                          hoursPerVendorReview *
                                          4 *
                                          (1 - EFFICIENCY_ASSUMPTIONS.vendor.rate) +
                                        weeklyManualHours * 52 * 0.3))) *
                                  100
                                ).toFixed(0)}
                                %
                              </Badge>{" "}
                            </td>{" "}
                          </tr>{" "}
                        </tbody>{" "}
                      </table>{" "}
                    </div>{" "}
                    <Separator className="my-6" />{" "}
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      {" "}
                      <TrendingUp className="h-4 w-4 text-primary" /> 3-Year Total Cost of Ownership
                    </h3>{" "}
                    <div className="grid md:grid-cols-3 gap-4">
                      {" "}
                      <div className="p-4 rounded-lg bg-muted/50 text-center">
                        {" "}
                        <p className="text-sm text-muted-foreground mb-2">
                          Manual Compliance (3 years)
                        </p>{" "}
                        <p
                          className="text-2xl font-bold text-destructive"
                          data-testid="comparison-3yr-manual"
                        >
                          {formatCurrency(calculations.tco.threeYearCurrentTCO)}
                        </p>{" "}
                      </div>{" "}
                      <div className="p-4 rounded-lg bg-primary/10 border border-primary/20 text-center">
                        {" "}
                        <p className="text-sm text-muted-foreground mb-2">
                          With Halogate (3 years)
                        </p>{" "}
                        <p
                          className="text-2xl font-bold text-primary"
                          data-testid="comparison-3yr-halogate"
                        >
                          {formatCurrency(calculations.tco.threeYearHalogateTCO)}
                        </p>{" "}
                      </div>{" "}
                      <div className="p-4 rounded-lg bg-primary/10 border border-primary/20 text-center">
                        {" "}
                        <p className="text-sm text-muted-foreground mb-2">3-Year Savings</p>{" "}
                        <p
                          className="text-2xl font-bold text-primary"
                          data-testid="comparison-3yr-savings"
                        >
                          {formatCurrency(calculations.tco.threeYearSavings)}
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card data-testid="card-comparison-recommended">
                  {" "}
                  <CardHeader className="pb-2">
                    {" "}
                    <CardDescription>Recommended Plan</CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      {" "}
                      <div className="flex items-center gap-3">
                        {" "}
                        <div className="p-2 rounded-lg bg-primary/10">
                          {" "}
                          <calculations.recommendedTier.icon className="h-6 w-6 text-primary" />{" "}
                        </div>{" "}
                        <div>
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <p className="font-semibold text-lg">
                              {" "}
                              {calculations.recommendedTier.name}
                            </p>{" "}
                            <Badge
                              variant="secondary"
                              className="bg-primary/10 text-primary border-primary/20"
                            >
                              {" "}
                              <CheckCircle className="w-3 h-3 mr-1" /> Best Fit
                            </Badge>{" "}
                          </div>{" "}
                          <p className="text-sm text-muted-foreground">
                            {" "}
                            {formatCurrency(calculations.recommendedTier.monthlyPrice)}/month (
                            {formatCurrency(calculations.recommendedTier.annualPrice)}/year)
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="flex gap-3 flex-wrap">
                        {" "}
                        <Button
                          variant="outline"
                          onClick={handleExportPDF}
                          data-testid="button-export-pdf-bottom"
                        >
                          {" "}
                          <Printer className="mr-2 h-4 w-4" /> Export PDF
                        </Button>{" "}
                        <Button asChild data-testid="button-get-quote-comparison">
                          <Link href="/request-demo">
                            {" "}
                            Get Custom Quote
                            <ArrowRight className="ml-2 h-4 w-4" />{" "}
                          </Link>
                        </Button>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <div className="text-center">
                  {" "}
                  <Button
                    variant="outline"
                    onClick={() => setMainView("calculator")}
                    data-testid="button-back-to-calculator"
                  >
                    {" "}
                    <Calculator className="mr-2 h-4 w-4" /> Back to Calculator (Adjust Inputs)
                  </Button>{" "}
                </div>{" "}
              </div>
            ) : mainView === "case-studies" ? (
              <div className="space-y-6" data-testid="case-studies-view">
                {" "}
                <div className="text-center mb-8">
                  {" "}
                  <h2 className="text-2xl font-bold mb-2">Customer Success Stories</h2>{" "}
                  <p className="text-muted-foreground max-w-2xl mx-auto">
                    See how organizations across industries
                  </p>{" "}
                </div>{" "}
                {/* Industry-Specific Benefits Section */}
                {currentIndustry && (
                  <Card
                    className="border-primary/30 bg-primary/5"
                    data-testid="card-industry-benefits"
                  >
                    {" "}
                    <CardHeader>
                      {" "}
                      <div className="flex items-center gap-3">
                        {" "}
                        <div className="p-2 rounded-lg bg-primary/10">
                          {" "}
                          <currentIndustry.icon className="h-6 w-6 text-primary" />{" "}
                        </div>{" "}
                        <div>
                          {" "}
                          <CardTitle className="text-lg">
                            {currentIndustry.name} ROI Highlights
                          </CardTitle>{" "}
                          <CardDescription>{currentIndustry.description}</CardDescription>{" "}
                        </div>{" "}
                      </div>{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <div className="grid md:grid-cols-2 gap-4">
                        {" "}
                        {currentIndustry.keyBenefits.map((benefit, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-lg bg-background border"
                            data-testid={`industry-benefit-${idx}`}
                          >
                            {" "}
                            <div className="flex items-center justify-between gap-2 mb-2">
                              {" "}
                              <span className="font-medium">{benefit.title}</span>{" "}
                              <Badge className="bg-primary/10 text-primary border-primary/20">
                                {benefit.savings}
                              </Badge>{" "}
                            </div>{" "}
                            <p className="text-sm text-muted-foreground">
                              {benefit.description}
                            </p>{" "}
                          </div>
                        ))}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>
                )}
                {/* Case Studies Grid */}
                <div className="grid md:grid-cols-2 gap-6">
                  {" "}
                  {CASE_STUDIES.map((study) => {
                    const industryInfo = INDUSTRY_SCENARIOS[study.industry];
                    const regionInfo = REGIONS[study.region];
                    const IndustryIcon = industryInfo.icon;

                    return (
                      <Card
                        key={study.id}
                        className="overflow-hidden"
                        data-testid={`case-study-${study.id}`}
                      >
                        {" "}
                        <CardHeader className="pb-3">
                          {" "}
                          <div className="flex items-start justify-between gap-4">
                            {" "}
                            <div className="flex-1">
                              {" "}
                              <div className="flex flex-wrap gap-2 mb-2">
                                {" "}
                                <Badge variant="outline" className="text-xs">
                                  {" "}
                                  <IndustryIcon className="h-3 w-3 mr-1" /> {industryInfo.name}
                                </Badge>{" "}
                                <Badge variant="outline" className="text-xs">
                                  {" "}
                                  <MapPin className="h-3 w-3 mr-1" /> {regionInfo.name}
                                </Badge>{" "}
                                <Badge variant="secondary" className="text-xs">
                                  {" "}
                                  <Clock className="h-3 w-3 mr-1" /> {study.timeframe}
                                </Badge>{" "}
                              </div>{" "}
                              <CardTitle className="text-base leading-tight">
                                {study.title}
                              </CardTitle>{" "}
                            </div>{" "}
                          </div>{" "}
                        </CardHeader>{" "}
                        <CardContent className="space-y-4">
                          {" "}
                          <div>
                            {" "}
                            <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-1">
                              Challenge
                            </h4>{" "}
                            <p className="text-sm">{study.challenge}</p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-1">
                              Solution
                            </h4>{" "}
                            <p className="text-sm">{study.solution}</p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2">
                              Results
                            </h4>{" "}
                            <div className="grid grid-cols-2 gap-2">
                              {" "}
                              {study.results.map((result, idx) => (
                                <div
                                  key={idx}
                                  className="p-2 rounded bg-muted/50 text-center"
                                  data-testid={`result-${study.id}-${idx}`}
                                >
                                  {" "}
                                  <p className="text-lg font-bold text-primary">
                                    {result.value}
                                  </p>{" "}
                                  <p className="text-xs text-muted-foreground">
                                    {result.metric}
                                  </p>{" "}
                                </div>
                              ))}
                            </div>{" "}
                          </div>{" "}
                          <div className="border-t pt-4">
                            {" "}
                            <div className="flex items-start gap-2">
                              {" "}
                              <Quote className="h-4 w-4 text-primary shrink-0 mt-0.5" />{" "}
                              <div>
                                {" "}
                                <p className="text-sm italic mb-2">"{study.quote.text}"</p>{" "}
                                <div className="text-xs text-muted-foreground">
                                  {" "}
                                  <span className="font-medium">{study.quote.author}</span>{" "}
                                  <span className="mx-1">·</span>{" "}
                                  <span>{study.quote.role}</span>{" "}
                                </div>{" "}
                              </div>{" "}
                            </div>{" "}
                          </div>{" "}
                        </CardContent>{" "}
                      </Card>
                    );
                  })}
                </div>{" "}
                {/* CTA for Case Studies */}
                <Card
                  className="bg-primary/5 border-primary/20"
                  data-testid="card-case-studies-cta"
                >
                  {" "}
                  <CardContent className="py-6">
                    {" "}
                    <div className="text-center">
                      {" "}
                      <h3 className="text-lg font-semibold mb-2">See Your Own ROI</h3>{" "}
                      <p className="text-muted-foreground mb-4">
                        Use our calculator to estimate your
                      </p>{" "}
                      <div className="flex items-center justify-center gap-3 flex-wrap">
                        {" "}
                        <Button
                          onClick={() => setMainView("calculator")}
                          data-testid="button-case-study-to-calculator"
                        >
                          {" "}
                          <Calculator className="mr-2 h-4 w-4" /> Calculate Your ROI
                        </Button>{" "}
                        <Button
                          variant="outline"
                          asChild
                          data-testid="button-request-demo-case-studies"
                        >
                          <Link href="/request-demo">
                            {" "}
                            Request a Demo
                            <ArrowRight className="ml-2 h-4 w-4" />{" "}
                          </Link>
                        </Button>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </div>
            ) : (
              <div className="grid lg:grid-cols-5 gap-8">
                {" "}
                {/* Left Side - Inputs */}
                <div className="lg:col-span-2 space-y-6">
                  {" "}
                  <Card data-testid="card-inputs-org">
                    {" "}
                    <CardHeader className="flex flex-row items-center justify-between gap-2">
                      {" "}
                      <CardTitle className="flex items-center gap-2 text-lg">
                        {" "}
                        <Building2 className="h-5 w-5 text-primary" /> Organization Profile
                      </CardTitle>{" "}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleReset}
                        data-testid="button-reset-calculator"
                      >
                        {" "}
                        <RotateCcw className="h-4 w-4 mr-1" /> Reset
                      </Button>{" "}
                    </CardHeader>{" "}
                    <CardContent className="space-y-5">
                      {" "}
                      <InputSlider
                        label="Compliance Team Size"
                        value={employees}
                        min={1}
                        max={100}
                        step={1}
                        icon={<Users className="h-4 w-4 text-muted-foreground" />}
                        suffix=" employees"
                        testId="employees"
                        tooltip="Number of employees dedicated to privacy/compliance"
                        onChange={handleEmployeesChange}
                      />{" "}
                      <InputSlider
                        label="Average Hourly Rate"
                        value={hourlyRate}
                        min={50}
                        max={300}
                        step={5}
                        icon={<DollarSign className="h-4 w-4 text-muted-foreground" />}
                        prefix="$"
                        suffix="/hr"
                        testId="hourly-rate"
                        tooltip="Fully loaded cost including benefits"
                        onChange={handleHourlyRateChange}
                      />{" "}
                      <InputSlider
                        label="Current Software Spend"
                        value={currentSoftwareSpend}
                        min={0}
                        max={500000}
                        step={5000}
                        icon={<DollarSign className="h-4 w-4 text-muted-foreground" />}
                        prefix="$"
                        suffix="/year"
                        testId="current-software"
                        tooltip="Annual spend on compliance tools/software"
                        onChange={handleSoftwareSpendChange}
                      />{" "}
                      <InputSlider
                        label="Regulations to Comply With"
                        value={regulationsCount}
                        min={1}
                        max={20}
                        step={1}
                        icon={<Scale className="h-4 w-4 text-muted-foreground" />}
                        suffix=" regulations"
                        testId="regulations"
                        tooltip="GDPR, CCPA, SOC2, ISO, etc."
                        onChange={handleRegulationsChange}
                      />{" "}
                      <InputSlider
                        label="Third-Party Vendors"
                        value={vendorCount}
                        min={0}
                        max={200}
                        step={5}
                        icon={<Link2 className="h-4 w-4 text-muted-foreground" />}
                        suffix=" vendors"
                        testId="vendors"
                        tooltip="Vendors requiring privacy assessments"
                        onChange={handleVendorCountChange}
                      />{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                  <Card data-testid="card-inputs-operations">
                    {" "}
                    <CardHeader>
                      {" "}
                      <CardTitle className="flex items-center gap-2 text-lg">
                        {" "}
                        <ClipboardCheck className="h-5 w-5 text-primary" /> Compliance Operations
                      </CardTitle>{" "}
                    </CardHeader>{" "}
                    <CardContent className="space-y-5">
                      {" "}
                      <InputSlider
                        label="Monthly DSAR Requests"
                        value={monthlyDsarRequests}
                        min={1}
                        max={500}
                        step={5}
                        icon={<FileText className="h-4 w-4 text-muted-foreground" />}
                        suffix=" requests"
                        testId="monthly-dsars"
                        onChange={handleDsarRequestsChange}
                      />{" "}
                      <InputSlider
                        label="Hours per DSAR"
                        value={dsarHoursPerRequest}
                        min={1}
                        max={40}
                        step={1}
                        icon={<Clock className="h-4 w-4 text-muted-foreground" />}
                        suffix=" hours"
                        testId="dsar-hours"
                        onChange={handleDsarHoursChange}
                      />{" "}
                      <Separator />{" "}
                      <InputSlider
                        label="Weekly Manual Compliance Hours"
                        value={weeklyManualHours}
                        min={5}
                        max={100}
                        step={5}
                        icon={<Briefcase className="h-4 w-4 text-muted-foreground" />}
                        suffix=" hrs/week"
                        testId="weekly-manual"
                        tooltip="Time spent on repetitive compliance tasks"
                        onChange={handleManualHoursChange}
                      />{" "}
                      <InputSlider
                        label="Policy Hours per Month"
                        value={policyHoursPerMonth}
                        min={10}
                        max={200}
                        step={5}
                        icon={<BookOpen className="h-4 w-4 text-muted-foreground" />}
                        suffix=" hours"
                        testId="policy-hours"
                        onChange={handlePolicyHoursChange}
                      />{" "}
                      <Separator />{" "}
                      <InputSlider
                        label="Audits per Year"
                        value={auditsPerYear}
                        min={1}
                        max={12}
                        step={1}
                        icon={<CalendarClock className="h-4 w-4 text-muted-foreground" />}
                        suffix=" audits"
                        testId="audits-per-year"
                        onChange={handleAuditsChange}
                      />{" "}
                      <InputSlider
                        label="Hours per Audit Prep"
                        value={auditPrepHours}
                        min={20}
                        max={500}
                        step={10}
                        icon={<Clock className="h-4 w-4 text-muted-foreground" />}
                        suffix=" hours"
                        testId="audit-prep-hours"
                        onChange={handleAuditHoursChange}
                      />{" "}
                      <Separator />{" "}
                      <InputSlider
                        label="Training Hours per Employee"
                        value={trainingHoursPerEmployee}
                        min={2}
                        max={40}
                        step={2}
                        icon={<GraduationCap className="h-4 w-4 text-muted-foreground" />}
                        suffix=" hrs/year"
                        testId="training-hours"
                        onChange={handleTrainingHoursChange}
                      />{" "}
                      <InputSlider
                        label="Hours per Vendor Review"
                        value={hoursPerVendorReview}
                        min={1}
                        max={20}
                        step={1}
                        icon={<Briefcase className="h-4 w-4 text-muted-foreground" />}
                        suffix=" hours"
                        testId="vendor-review-hours"
                        onChange={handleVendorHoursChange}
                      />{" "}
                    </CardContent>{" "}
                  </Card>{" "}
                </div>{" "}
                {/* Right Side - Results */}
                <div className="lg:col-span-3" ref={resultsRef}>
                  {" "}
                  <div className="space-y-6">
                    {" "}
                    {/* Key Metrics Row */}
                    <div className="grid grid-cols-2 gap-4">
                      {" "}
                      <Card className="bg-muted/30" data-testid="card-current-cost">
                        {" "}
                        <CardHeader className="pb-2">
                          {" "}
                          <CardDescription className="flex items-center gap-2">
                            {" "}
                            <TrendingDown className="h-4 w-4" /> Current Annual Cost
                          </CardDescription>{" "}
                        </CardHeader>{" "}
                        <CardContent>
                          {" "}
                          <p
                            className="text-2xl font-bold text-destructive"
                            data-testid="text-current-cost"
                          >
                            {" "}
                            {formatCurrency(calculations.totalManualCost)}
                          </p>{" "}
                        </CardContent>{" "}
                      </Card>{" "}
                      <Card
                        className="bg-primary/5 border-primary/20"
                        data-testid="card-projected-cost"
                      >
                        {" "}
                        <CardHeader className="pb-2">
                          {" "}
                          <CardDescription className="flex items-center gap-2">
                            {" "}
                            <TrendingUp className="h-4 w-4" /> With Halogate
                          </CardDescription>{" "}
                        </CardHeader>{" "}
                        <CardContent>
                          {" "}
                          <p
                            className="text-2xl font-bold text-primary"
                            data-testid="text-projected-cost"
                          >
                            {" "}
                            {formatCurrency(calculations.totalWithHalogate)}
                          </p>{" "}
                        </CardContent>{" "}
                      </Card>{" "}
                    </div>{" "}
                    {/* Savings Summary Card */}
                    <Card
                      className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/30"
                      data-testid="card-savings-summary"
                    >
                      {" "}
                      <CardContent className="pt-6">
                        {" "}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                          {" "}
                          <div>
                            {" "}
                            <p className="text-sm text-muted-foreground mb-1">
                              Annual Savings
                            </p>{" "}
                            <p
                              className="text-xl md:text-2xl font-bold text-primary"
                              data-testid="text-annual-savings"
                            >
                              {" "}
                              {formatCurrency(calculations.annualSavings)}
                            </p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-sm text-muted-foreground mb-1">Time Saved</p>{" "}
                            <p
                              className="text-xl md:text-2xl font-bold text-primary"
                              data-testid="text-time-saved"
                            >
                              {" "}
                              {calculations.totalTimeSaved.toLocaleString()} hrs
                            </p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-sm text-muted-foreground mb-1">ROI</p>{" "}
                            <p
                              className="text-xl md:text-2xl font-bold text-primary"
                              data-testid="text-roi-percentage"
                            >
                              {" "}
                              {calculations.roiPercentage.toFixed(0)}%
                            </p>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <p className="text-sm text-muted-foreground mb-1">
                              Payback Period
                            </p>{" "}
                            <p
                              className="text-xl md:text-2xl font-bold text-primary"
                              data-testid="text-payback-period"
                            >
                              {" "}
                              {calculations.paybackMonths} mo
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                      </CardContent>{" "}
                    </Card>{" "}
                    {/* Detailed Results Tabs */}
                    <Tabs defaultValue="comparison" className="w-full">
                      {" "}
                      <TabsList className="grid w-full grid-cols-4">
                        {" "}
                        <TabsTrigger value="comparison" data-testid="tab-comparison">
                          Comparison
                        </TabsTrigger>{" "}
                        <TabsTrigger value="breakdown" data-testid="tab-breakdown">
                          Breakdown
                        </TabsTrigger>{" "}
                        <TabsTrigger value="risk" data-testid="tab-risk">
                          Risk
                        </TabsTrigger>{" "}
                        <TabsTrigger value="tco" data-testid="tab-tco">
                          3-Year TCO
                        </TabsTrigger>{" "}
                      </TabsList>{" "}
                      <TabsContent value="comparison" className="space-y-4 mt-4">
                        {" "}
                        <Card data-testid="card-cost-comparison">
                          {" "}
                          <CardHeader className="pb-2">
                            {" "}
                            <CardTitle className="text-lg">
                              Current State vs. Halogate
                            </CardTitle>{" "}
                            <CardDescription>
                              Annual costs by category (thousands USD)
                            </CardDescription>{" "}
                          </CardHeader>{" "}
                          <CardContent>
                            {" "}
                            <div className="h-72">
                              {" "}
                              <ResponsiveContainer width="100%" height="100%">
                                {" "}
                                <BarChart
                                  data={calculations.costComparisonData}
                                  margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
                                >
                                  {" "}
                                  <CartesianGrid
                                    strokeDasharray="3 3"
                                    className="stroke-muted"
                                  />{" "}
                                  <XAxis
                                    dataKey="category"
                                    tick={{ fontSize: 10 }}
                                    className="text-muted-foreground"
                                    angle={-20}
                                    textAnchor="end"
                                    height={60}
                                  />{" "}
                                  <YAxis
                                    tick={{ fontSize: 11 }}
                                    className="text-muted-foreground"
                                    tickFormatter={(value) => `$${value}k`}
                                  />{" "}
                                  <Tooltip
                                    formatter={(value: number) => [`$${value}k`, ""]}
                                    contentStyle={{
                                      backgroundColor: "hsl(var(--card))",
                                      border: "1px solid hsl(var(--border))",
                                      borderRadius: "8px",
                                    }}
                                  />{" "}
                                  <Legend />{" "}
                                  <Bar
                                    dataKey="current"
                                    name="Current Cost"
                                    fill="hsl(var(--destructive))"
                                    radius={[4, 4, 0, 0]}
                                  />{" "}
                                  <Bar
                                    dataKey="withHalogate"
                                    name="With Halogate"
                                    fill="hsl(var(--primary))"
                                    radius={[4, 4, 0, 0]}
                                  />{" "}
                                </BarChart>{" "}
                              </ResponsiveContainer>{" "}
                            </div>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                        {/* Comparison Table */}
                        <Card data-testid="card-comparison-table">
                          {" "}
                          <CardHeader className="pb-2">
                            {" "}
                            <CardTitle className="text-lg flex items-center gap-2">
                              {" "}
                              <Target className="h-4 w-4 text-primary" /> Manual vs. Automated
                              Approach
                            </CardTitle>{" "}
                          </CardHeader>{" "}
                          <CardContent>
                            {" "}
                            <div className="grid grid-cols-3 gap-4 text-sm">
                              {" "}
                              <div className="font-medium text-muted-foreground">Category</div>{" "}
                              <div className="font-medium text-destructive text-center">Manual</div>{" "}
                              <div className="font-medium text-primary text-center">Automated</div>{" "}
                              <div className="border-t pt-2">DSAR Response Time</div>{" "}
                              <div className="border-t pt-2 text-center">8-40 hours</div>{" "}
                              <div className="border-t pt-2 text-center">2-10 hours</div>{" "}
                              <div>Policy Updates</div>{" "}
                              <div className="text-center">Days/Weeks</div>{" "}
                              <div className="text-center">Hours</div> <div>Audit Preparation</div>{" "}
                              <div className="text-center">Weeks</div>{" "}
                              <div className="text-center">Days</div> <div>Vendor Assessments</div>{" "}
                              <div className="text-center">Manual spreadsheets</div>{" "}
                              <div className="text-center">Automated workflows</div>{" "}
                              <div>Compliance Monitoring</div>{" "}
                              <div className="text-center">Periodic reviews</div>{" "}
                              <div className="text-center">Real-time alerts</div>{" "}
                              <div>Evidence Collection</div>{" "}
                              <div className="text-center">Manual gathering</div>{" "}
                              <div className="text-center">Auto-generated</div>{" "}
                            </div>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                      </TabsContent>{" "}
                      <TabsContent value="breakdown" className="space-y-4 mt-4">
                        {" "}
                        <div className="grid md:grid-cols-2 gap-4">
                          {" "}
                          <Card data-testid="card-time-breakdown">
                            {" "}
                            <CardHeader className="pb-2">
                              {" "}
                              <CardTitle className="text-lg flex items-center gap-2">
                                {" "}
                                <Clock className="h-4 w-4 text-primary" /> Time Savings Breakdown
                              </CardTitle>{" "}
                              <CardDescription>
                                Hours saved per year by category
                              </CardDescription>{" "}
                            </CardHeader>{" "}
                            <CardContent>
                              {" "}
                              <div className="h-48">
                                {" "}
                                <ResponsiveContainer width="100%" height="100%">
                                  {" "}
                                  <PieChart>
                                    {" "}
                                    <Pie
                                      data={calculations.timeSavingsData}
                                      cx="50%"
                                      cy="50%"
                                      innerRadius={40}
                                      outerRadius={70}
                                      paddingAngle={2}
                                      dataKey="value"
                                      label={({ name, value }) => `${name}: ${value}h`}
                                      labelLine={false}
                                    >
                                      {" "}
                                      {calculations.timeSavingsData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                      ))}
                                    </Pie>{" "}
                                    <Tooltip
                                      formatter={(value: number) => [`${value} hours`, ""]}
                                    />{" "}
                                  </PieChart>{" "}
                                </ResponsiveContainer>{" "}
                              </div>{" "}
                              <div className="mt-4 space-y-2 text-sm">
                                {" "}
                                {calculations.timeSavingsData.map((item) => (
                                  <div
                                    key={item.name}
                                    className="flex justify-between items-center"
                                  >
                                    {" "}
                                    <span className="flex items-center gap-2">
                                      {" "}
                                      <span
                                        className="w-3 h-3 rounded-full"
                                        style={{ backgroundColor: item.color }}
                                      />{" "}
                                      {item.name}
                                    </span>{" "}
                                    <span className="font-medium">
                                      {item.value.toLocaleString()} hrs
                                    </span>{" "}
                                  </div>
                                ))}
                              </div>{" "}
                            </CardContent>{" "}
                          </Card>{" "}
                          <Card data-testid="card-cost-breakdown">
                            {" "}
                            <CardHeader className="pb-2">
                              {" "}
                              <CardTitle className="text-lg flex items-center gap-2">
                                {" "}
                                <DollarSign className="h-4 w-4 text-primary" /> Cost Savings by
                                Category
                              </CardTitle>{" "}
                              <CardDescription>Annual savings breakdown</CardDescription>{" "}
                            </CardHeader>{" "}
                            <CardContent>
                              {" "}
                              <div className="space-y-3">
                                {" "}
                                <div className="flex justify-between items-center py-2 border-b">
                                  {" "}
                                  <span className="text-sm">DSAR Automation</span>{" "}
                                  <span className="font-semibold text-primary">
                                    {formatCurrency(calculations.costSavings.dsar)}
                                  </span>{" "}
                                </div>{" "}
                                <div className="flex justify-between items-center py-2 border-b">
                                  {" "}
                                  <span className="text-sm">Policy Management</span>{" "}
                                  <span className="font-semibold text-primary">
                                    {formatCurrency(calculations.costSavings.policy)}
                                  </span>{" "}
                                </div>{" "}
                                <div className="flex justify-between items-center py-2 border-b">
                                  {" "}
                                  <span className="text-sm">Audit Preparation</span>{" "}
                                  <span className="font-semibold text-primary">
                                    {formatCurrency(calculations.costSavings.audit)}
                                  </span>{" "}
                                </div>{" "}
                                <div className="flex justify-between items-center py-2 border-b">
                                  {" "}
                                  <span className="text-sm">Training Efficiency</span>{" "}
                                  <span className="font-semibold text-primary">
                                    {formatCurrency(calculations.costSavings.training)}
                                  </span>{" "}
                                </div>{" "}
                                <div className="flex justify-between items-center py-2 border-b">
                                  {" "}
                                  <span className="text-sm">Vendor Management</span>{" "}
                                  <span className="font-semibold text-primary">
                                    {formatCurrency(calculations.costSavings.vendor)}
                                  </span>{" "}
                                </div>{" "}
                                <div className="flex justify-between items-center py-2 font-semibold">
                                  {" "}
                                  <span>Total Savings</span>{" "}
                                  <span className="text-primary text-lg">
                                    {formatCurrency(calculations.annualSavings)}
                                  </span>{" "}
                                </div>{" "}
                              </div>{" "}
                            </CardContent>{" "}
                          </Card>{" "}
                        </div>{" "}
                      </TabsContent>{" "}
                      <TabsContent value="risk" className="space-y-4 mt-4">
                        {" "}
                        <Card data-testid="card-risk-reduction">
                          {" "}
                          <CardHeader className="pb-2">
                            {" "}
                            <CardTitle className="text-lg flex items-center gap-2">
                              {" "}
                              <ShieldCheck className="h-4 w-4 text-primary" /> Risk Reduction
                              Estimates
                            </CardTitle>{" "}
                            <CardDescription>
                              Quantified risk value based on industry
                            </CardDescription>{" "}
                          </CardHeader>{" "}
                          <CardContent>
                            {" "}
                            <div className="grid md:grid-cols-2 gap-6">
                              {" "}
                              <div className="space-y-4">
                                {" "}
                                <div className="p-4 rounded-lg bg-muted/50">
                                  {" "}
                                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                    {" "}
                                    <Percent className="h-4 w-4" /> Breach Probability Reduction
                                  </div>{" "}
                                  <p
                                    className="text-2xl font-bold text-primary"
                                    data-testid="text-breach-reduction"
                                  >
                                    {" "}
                                    {calculations.riskReduction.breachProbabilityReduction.toFixed(
                                      1,
                                    )}
                                    %
                                  </p>{" "}
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {" "}
                                    Based on mature privacy program impact
                                  </p>{" "}
                                </div>{" "}
                                <div className="p-4 rounded-lg bg-muted/50">
                                  {" "}
                                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                    {" "}
                                    <AlertTriangle className="h-4 w-4" /> Breach Cost Avoidance
                                  </div>{" "}
                                  <p
                                    className="text-2xl font-bold text-primary"
                                    data-testid="text-breach-cost-avoidance"
                                  >
                                    {" "}
                                    {formatCurrency(calculations.riskReduction.breachCostAvoidance)}
                                  </p>{" "}
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {" "}
                                    Expected value based on $4.45M avg breach cost
                                  </p>{" "}
                                </div>{" "}
                              </div>{" "}
                              <div className="space-y-4">
                                {" "}
                                <div className="p-4 rounded-lg bg-muted/50">
                                  {" "}
                                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                    {" "}
                                    <Scale className="h-4 w-4" /> Regulatory Fine Avoidance
                                  </div>{" "}
                                  <p
                                    className="text-2xl font-bold text-primary"
                                    data-testid="text-fine-avoidance"
                                  >
                                    {" "}
                                    {formatCurrency(calculations.riskReduction.fineAvoidanceValue)}
                                  </p>{" "}
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {" "}
                                    Annualized expected value of avoided fines
                                  </p>{" "}
                                </div>{" "}
                                <div className="p-4 rounded-lg bg-primary/10 border border-primary/30">
                                  {" "}
                                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                    {" "}
                                    <Shield className="h-4 w-4" /> Total Risk Value
                                  </div>{" "}
                                  <p
                                    className="text-2xl font-bold text-primary"
                                    data-testid="text-total-risk-value"
                                  >
                                    {" "}
                                    {formatCurrency(calculations.riskReduction.totalRiskValue)}
                                  </p>{" "}
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {" "}
                                    Combined annual risk reduction value
                                  </p>{" "}
                                </div>{" "}
                              </div>{" "}
                            </div>{" "}
                            <div className="mt-4 p-3 rounded-lg bg-muted/30 text-xs text-muted-foreground">
                              {" "}
                              <strong>Note:</strong> Risk calculations are based on Ponemon
                              Institute and IBM Cost of a Data Breach studies. Actual risk reduction
                              depends on organization-specific factors including industry, data
                              types, and implementation completeness.
                            </div>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                      </TabsContent>{" "}
                      <TabsContent value="tco" className="space-y-4 mt-4">
                        {" "}
                        <Card data-testid="card-tco-comparison">
                          {" "}
                          <CardHeader className="pb-2">
                            {" "}
                            <CardTitle className="text-lg">
                              3-Year Total Cost of Ownership
                            </CardTitle>{" "}
                            <CardDescription>
                              Projected costs over a 3-year period
                            </CardDescription>{" "}
                          </CardHeader>{" "}
                          <CardContent>
                            {" "}
                            <div className="h-64">
                              {" "}
                              <ResponsiveContainer width="100%" height="100%">
                                {" "}
                                <LineChart
                                  data={calculations.tcoComparisonData}
                                  margin={{ top: 10, right: 30, left: 0, bottom: 5 }}
                                >
                                  {" "}
                                  <CartesianGrid
                                    strokeDasharray="3 3"
                                    className="stroke-muted"
                                  />{" "}
                                  <XAxis
                                    dataKey="year"
                                    tick={{ fontSize: 12 }}
                                    className="text-muted-foreground"
                                  />{" "}
                                  <YAxis
                                    tick={{ fontSize: 11 }}
                                    tickFormatter={(value) => `$${value}k`}
                                    className="text-muted-foreground"
                                  />{" "}
                                  <Tooltip
                                    formatter={(value: number) => [`$${value}k`, ""]}
                                    contentStyle={{
                                      backgroundColor: "hsl(var(--card))",
                                      border: "1px solid hsl(var(--border))",
                                      borderRadius: "8px",
                                    }}
                                  />{" "}
                                  <Legend />{" "}
                                  <Line
                                    type="monotone"
                                    dataKey="current"
                                    name="Current State"
                                    stroke="hsl(var(--destructive))"
                                    strokeWidth={2}
                                    dot={{ r: 4 }}
                                  />{" "}
                                  <Line
                                    type="monotone"
                                    dataKey="withHalogate"
                                    name="With Halogate"
                                    stroke="hsl(var(--primary))"
                                    strokeWidth={2}
                                    dot={{ r: 4 }}
                                  />{" "}
                                </LineChart>{" "}
                              </ResponsiveContainer>{" "}
                            </div>{" "}
                            <div className="mt-6 grid grid-cols-3 gap-4 text-center">
                              {" "}
                              <div className="p-3 rounded-lg bg-muted/50">
                                {" "}
                                <p className="text-sm text-muted-foreground mb-1">
                                  Current 3-Year TCO
                                </p>{" "}
                                <p
                                  className="text-xl font-bold text-destructive"
                                  data-testid="text-current-tco"
                                >
                                  {" "}
                                  {formatCurrency(calculations.tco.threeYearCurrentTCO)}
                                </p>{" "}
                              </div>{" "}
                              <div className="p-3 rounded-lg bg-primary/10 border border-primary/30">
                                {" "}
                                <p className="text-sm text-muted-foreground mb-1">
                                  Halogate 3-Year TCO
                                </p>{" "}
                                <p
                                  className="text-xl font-bold text-primary"
                                  data-testid="text-halogate-tco"
                                >
                                  {" "}
                                  {formatCurrency(calculations.tco.threeYearHalogateTCO)}
                                </p>{" "}
                              </div>{" "}
                              <div className="p-3 rounded-lg bg-primary/10 border border-primary/30">
                                {" "}
                                <p className="text-sm text-muted-foreground mb-1">
                                  3-Year Savings
                                </p>{" "}
                                <p
                                  className="text-xl font-bold text-primary"
                                  data-testid="text-three-year-savings"
                                >
                                  {" "}
                                  {formatCurrency(calculations.tco.threeYearSavings)}
                                </p>{" "}
                              </div>{" "}
                            </div>{" "}
                            <div className="mt-4 p-3 rounded-lg bg-muted/30 text-xs text-muted-foreground">
                              {" "}
                              <strong>Assumptions:</strong> Current state costs increase 5% annually
                              due to regulatory complexity. Halogate labor costs increase 3%
                              annually with platform costs fixed. Actual results may vary.
                            </div>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                      </TabsContent>{" "}
                    </Tabs>{" "}
                    {/* Recommended Tier */}
                    <Card data-testid="card-recommended-tier">
                      {" "}
                      <CardHeader className="pb-2">
                        {" "}
                        <CardDescription>Recommended Plan</CardDescription>{" "}
                      </CardHeader>{" "}
                      <CardContent>
                        {" "}
                        <div className="flex items-center justify-between gap-4 flex-wrap">
                          {" "}
                          <div className="flex items-center gap-3">
                            {" "}
                            <div className="p-2 rounded-lg bg-primary/10">
                              {" "}
                              <calculations.recommendedTier.icon className="h-6 w-6 text-primary" />{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <div className="flex items-center gap-2">
                                {" "}
                                <p
                                  className="font-semibold text-lg"
                                  data-testid="text-recommended-tier"
                                >
                                  {" "}
                                  {calculations.recommendedTier.name}
                                </p>{" "}
                                <Badge
                                  variant="secondary"
                                  className="bg-primary/10 text-primary border-primary/20"
                                  data-testid="badge-recommended"
                                >
                                  {" "}
                                  <CheckCircle className="w-3 h-3 mr-1" /> Best Fit
                                </Badge>{" "}
                              </div>{" "}
                              <p className="text-sm text-muted-foreground">
                                {" "}
                                {formatCurrency(calculations.recommendedTier.monthlyPrice)}/month (
                                {formatCurrency(calculations.recommendedTier.annualPrice)}/year)
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                          <Button asChild data-testid="button-get-quote">
                            <Link href="/request-demo">
                              {" "}
                              Get Custom Quote
                              <ArrowRight className="ml-2 h-4 w-4" />{" "}
                            </Link>
                          </Button>{" "}
                        </div>{" "}
                      </CardContent>{" "}
                    </Card>{" "}
                    {/* Methodology Section */}
                    <Collapsible open={methodologyOpen} onOpenChange={setMethodologyOpen}>
                      {" "}
                      <Card data-testid="card-methodology">
                        {" "}
                        <CollapsibleTrigger asChild>
                          <CardHeader className="cursor-pointer hover:bg-muted/30 transition-colors">
                            {" "}
                            <div className="flex items-center justify-between gap-4">
                              {" "}
                              <div>
                                {" "}
                                <CardTitle className="text-lg flex items-center gap-2">
                                  {" "}
                                  <Info className="h-4 w-4 text-primary" /> Methodology &
                                  Assumptions
                                </CardTitle>{" "}
                                <CardDescription>How we calculate your ROI</CardDescription>{" "}
                              </div>{" "}
                              <ChevronDown
                                className={`h-5 w-5 text-muted-foreground transition-transform ${methodologyOpen ? "rotate-180" : ""}`}
                              />{" "}
                            </div>{" "}
                          </CardHeader>
                        </CollapsibleTrigger>{" "}
                        <CollapsibleContent>
                          {" "}
                          <CardContent className="pt-0">
                            {" "}
                            <div className="space-y-4 text-sm">
                              {" "}
                              <div>
                                {" "}
                                <h4 className="font-semibold mb-2">Efficiency Assumptions</h4>{" "}
                                <div className="grid gap-2">
                                  {" "}
                                  <div className="flex justify-between items-start p-2 rounded bg-muted/30">
                                    {" "}
                                    <div>
                                      {" "}
                                      <span className="font-medium">DSAR Processing</span>{" "}
                                      <p className="text-xs text-muted-foreground mt-0.5">
                                        {EFFICIENCY_ASSUMPTIONS.dsar.source}
                                      </p>{" "}
                                    </div>{" "}
                                    <Badge variant="outline">
                                      {(EFFICIENCY_ASSUMPTIONS.dsar.rate * 100).toFixed(0)}% savings
                                    </Badge>{" "}
                                  </div>{" "}
                                  <div className="flex justify-between items-start p-2 rounded bg-muted/30">
                                    {" "}
                                    <div>
                                      {" "}
                                      <span className="font-medium">Policy Management</span>{" "}
                                      <p className="text-xs text-muted-foreground mt-0.5">
                                        {EFFICIENCY_ASSUMPTIONS.policy.source}
                                      </p>{" "}
                                    </div>{" "}
                                    <Badge variant="outline">
                                      {(EFFICIENCY_ASSUMPTIONS.policy.rate * 100).toFixed(0)}%
                                      savings
                                    </Badge>{" "}
                                  </div>{" "}
                                  <div className="flex justify-between items-start p-2 rounded bg-muted/30">
                                    {" "}
                                    <div>
                                      {" "}
                                      <span className="font-medium">Audit Preparation</span>{" "}
                                      <p className="text-xs text-muted-foreground mt-0.5">
                                        {EFFICIENCY_ASSUMPTIONS.audit.source}
                                      </p>{" "}
                                    </div>{" "}
                                    <Badge variant="outline">
                                      {(EFFICIENCY_ASSUMPTIONS.audit.rate * 100).toFixed(0)}%
                                      savings
                                    </Badge>{" "}
                                  </div>{" "}
                                  <div className="flex justify-between items-start p-2 rounded bg-muted/30">
                                    {" "}
                                    <div>
                                      {" "}
                                      <span className="font-medium">Training Delivery</span>{" "}
                                      <p className="text-xs text-muted-foreground mt-0.5">
                                        {EFFICIENCY_ASSUMPTIONS.training.source}
                                      </p>{" "}
                                    </div>{" "}
                                    <Badge variant="outline">
                                      {(EFFICIENCY_ASSUMPTIONS.training.rate * 100).toFixed(0)}%
                                      savings
                                    </Badge>{" "}
                                  </div>{" "}
                                  <div className="flex justify-between items-start p-2 rounded bg-muted/30">
                                    {" "}
                                    <div>
                                      {" "}
                                      <span className="font-medium">Vendor Management</span>{" "}
                                      <p className="text-xs text-muted-foreground mt-0.5">
                                        {EFFICIENCY_ASSUMPTIONS.vendor.source}
                                      </p>{" "}
                                    </div>{" "}
                                    <Badge variant="outline">
                                      {(EFFICIENCY_ASSUMPTIONS.vendor.rate * 100).toFixed(0)}%
                                      savings
                                    </Badge>{" "}
                                  </div>{" "}
                                </div>{" "}
                              </div>{" "}
                              <Separator />{" "}
                              <div>
                                {" "}
                                <h4 className="font-semibold mb-2">Risk Reduction Basis</h4>{" "}
                                <div className="space-y-2 text-muted-foreground">
                                  {" "}
                                  <p>
                                    <strong>Breach probability:</strong>{" "}
                                    {(INDUSTRY_BENCHMARKS.breachProbabilityBase * 100).toFixed(0)}%
                                    baseline annual probability (Ponemon Institute 2024)
                                  </p>{" "}
                                  <p>
                                    <strong>Average breach cost:</strong> $
                                    {(INDUSTRY_BENCHMARKS.averageBreachCost / 1000000).toFixed(2)}M
                                    (IBM Cost of Data Breach 2024)
                                  </p>{" "}
                                  <p>
                                    <strong>Risk reduction:</strong>{" "}
                                    {(
                                      EFFICIENCY_ASSUMPTIONS.breachRiskReduction.rate * 100
                                    ).toFixed(0)}
                                    % - {EFFICIENCY_ASSUMPTIONS.breachRiskReduction.source}
                                  </p>{" "}
                                </div>{" "}
                              </div>{" "}
                              <Separator />{" "}
                              <div>
                                {" "}
                                <h4 className="font-semibold mb-2">Important Disclaimers</h4>{" "}
                                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                                  {" "}
                                  <li>
                                    Projections are estimates based on typical implementation
                                    outcomes
                                  </li>{" "}
                                  <li>
                                    Actual results depend on organization size, complexity, and
                                    existing processes
                                  </li>{" "}
                                  <li>
                                    Risk calculations are expected values, not guaranteed outcomes
                                  </li>{" "}
                                  <li>TCO projections assume standard annual cost increases</li>{" "}
                                  <li>
                                    Contact Halogate for a customized assessment of your specific
                                    situation
                                  </li>{" "}
                                </ul>{" "}
                              </div>{" "}
                            </div>{" "}
                          </CardContent>{" "}
                        </CollapsibleContent>{" "}
                      </Card>{" "}
                    </Collapsible>{" "}
                    {/* Action Buttons */}
                    <div className="flex gap-3 flex-wrap">
                      {" "}
                      <Button
                        variant="outline"
                        onClick={handleExportPDF}
                        data-testid="button-export-pdf-calculator"
                      >
                        {" "}
                        <Printer className="mr-2 h-4 w-4" /> Export PDF
                      </Button>{" "}
                      <Button
                        variant="outline"
                        onClick={handleDownload}
                        data-testid="button-download-results"
                      >
                        {" "}
                        <Download className="mr-2 h-4 w-4" /> Download Report
                      </Button>{" "}
                      <Button
                        variant="outline"
                        onClick={handleShare}
                        data-testid="button-share-results"
                      >
                        {" "}
                        <Share2 className="mr-2 h-4 w-4" /> Share Results
                      </Button>{" "}
                      <Button asChild className="flex-1" data-testid="button-request-demo-main">
                        <Link href="/request-demo">
                          {" "}
                          Get Custom Quote
                          <ArrowRight className="ml-2 h-4 w-4" />{" "}
                        </Link>
                      </Button>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </div>
            )}
            <Separator className="my-12" /> {/* CTA Section */}
            <section className="text-center py-12" data-testid="section-cta">
              {" "}
              <div className="max-w-2xl mx-auto">
                {" "}
                <h2 className="text-2xl md:text-3xl font-bold mb-4">
                  {" "}
                  See These Savings in Action
                </h2>{" "}
                <p className="text-lg text-muted-foreground mb-8">
                  Schedule a personalized demo to see how
                </p>{" "}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  {" "}
                  <Button size="lg" asChild data-testid="button-request-demo">
                    <Link href="/request-demo">
                      {" "}
                      Request a Demo
                      <ArrowRight className="ml-2 h-4 w-4" />{" "}
                    </Link>
                  </Button>{" "}
                  <Button variant="outline" size="lg" asChild data-testid="button-view-pricing-cta">
                    <Link href="/pricing"> View Pricing Plans</Link>
                  </Button>{" "}
                </div>{" "}
              </div>{" "}
            </section>{" "}
          </div>{" "}
        </section>{" "}
      </main>{" "}
    </div>
  );

  if (isAuthenticated) {
    return content;
  }

  return <PublicLayout breadcrumbs={breadcrumbs}> {content}</PublicLayout>;
}
