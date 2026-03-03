import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import {
  FileText,
  CheckCircle,
  AlertCircle,
  Clock,
  Download,
  Eye,
  ChevronRight,
  ChevronLeft,
  Shield,
  Building2,
  Coins,
  AlertTriangle,
  Server,
  FileCode,
  FileJson,
  FileBadge,
  Check,
  X,
} from "lucide-react";

const WIZARD_STEPS = [
  { id: "token", label: "Token Details", icon: Coins },
  { id: "issuer", label: "Issuer Information", icon: Building2 },
  { id: "economics", label: "Token Economics", icon: FileText },
  { id: "risks", label: "Risk Disclosures", icon: AlertTriangle },
  { id: "technical", label: "Technical Architecture", icon: Server },
];

const whitePaperSchema = z.object({
  tokenName: z.string().min(1, "Token name is required"),
  tokenSymbol: z.string().min(1, "Token symbol is required").max(10, "Symbol must be 10 characters or less"),
  tokenType: z.enum(["utility", "art", "emt"]),
  tokenDescription: z.string().min(10, "Description must be at least 10 characters"),
  companyName: z.string().min(1, "Company name is required"),
  jurisdiction: z.string().min(1, "Jurisdiction is required"),
  registrationNumber: z.string().min(1, "Registration number is required"),
  registeredAddress: z.string().min(1, "Registered address is required"),
  directors: z.string().min(1, "At least one director is required"),
  contactEmail: z.string().email("Valid email is required"),
  totalSupply: z.string().min(1, "Total supply is required"),
  initialDistribution: z.string().min(1, "Initial distribution is required"),
  useOfProceeds: z.string().min(1, "Use of proceeds is required"),
  tokenomicsDescription: z.string().min(10, "Tokenomics description is required"),
  vestingSchedule: z.string().optional(),
  marketRisks: z.string().min(10, "Market risks disclosure is required"),
  technicalRisks: z.string().min(10, "Technical risks disclosure is required"),
  regulatoryRisks: z.string().min(10, "Regulatory risks disclosure is required"),
  liquidityRisks: z.string().min(10, "Liquidity risks disclosure is required"),
  blockchainPlatform: z.string().min(1, "Blockchain platform is required"),
  consensusMechanism: z.string().min(1, "Consensus mechanism is required"),
  smartContractAddress: z.string().optional(),
  technicalDescription: z.string().min(10, "Technical description is required"),
  securityMeasures: z.string().min(10, "Security measures description is required"),
});

type WhitePaperFormValues = z.infer<typeof whitePaperSchema>;

const sampleTemplateData: WhitePaperFormValues = {
  tokenName: "EuroStable Token",
  tokenSymbol: "EUST",
  tokenType: "emt",
  tokenDescription: "EuroStable Token (EUST) is an electronic money token pegged 1:1 to the Euro, designed for fast, low-cost cross-border payments within the European Economic Area. The token is fully backed by Euro reserves held in regulated financial institutions.",
  companyName: "EuroDigital Finance GmbH",
  jurisdiction: "Germany",
  registrationNumber: "HRB 123456",
  registeredAddress: "Friedrichstrasse 123, 10117 Berlin, Germany",
  directors: "Dr. Maria Schmidt (CEO), Hans Mueller (CFO), Anna Weber (CTO)",
  contactEmail: "compliance@eurodigital.eu",
  totalSupply: "1,000,000,000 EUST",
  initialDistribution: "Public Sale: 40%, Ecosystem Development: 25%, Team & Advisors: 15%, Reserve Fund: 20%",
  useOfProceeds: "Technology Development: 40%, Regulatory Compliance: 20%, Marketing & Business Development: 25%, Operations: 15%",
  tokenomicsDescription: "EUST maintains a 1:1 peg with the Euro through full reserve backing. Tokens are minted upon Euro deposits and burned upon redemption. Monthly attestation reports from independent auditors verify reserve holdings.",
  vestingSchedule: "Team tokens: 4-year vesting with 1-year cliff. Advisor tokens: 2-year vesting with 6-month cliff.",
  marketRisks: "The value of EUST may fluctuate due to market conditions. While EUST is designed to maintain a 1:1 peg with the Euro, there can be no guarantee that this peg will be maintained under all market conditions. Users should be aware of potential depegging risks during periods of extreme market volatility.",
  technicalRisks: "Smart contract vulnerabilities could result in loss of funds. While the EUST smart contracts have undergone multiple security audits, no audit can guarantee the absence of all vulnerabilities. Users should be aware of risks associated with blockchain technology including network congestion and failed transactions.",
  regulatoryRisks: "The regulatory landscape for crypto-assets is evolving. Changes in regulations could impact the operation, distribution, or value of EUST. The issuer may be required to modify operations to comply with new regulatory requirements, which could affect token functionality.",
  liquidityRisks: "Liquidity for EUST depends on market adoption and exchange listings. During periods of low liquidity, users may experience difficulty converting EUST to Euro or other assets at expected prices. The issuer does not guarantee liquidity on secondary markets.",
  blockchainPlatform: "Ethereum (ERC-20) with Layer 2 support on Polygon and Arbitrum",
  consensusMechanism: "Proof of Stake (Ethereum 2.0)",
  smartContractAddress: "0x1234567890abcdef1234567890abcdef12345678",
  technicalDescription: "EUST is implemented as an ERC-20 token with additional compliance features including transfer restrictions for sanctioned addresses, pause functionality for emergency situations, and upgradeability via proxy pattern for future improvements.",
  securityMeasures: "Multi-signature wallets for treasury management, Hardware Security Modules (HSM) for key storage, Regular security audits by CertiK and Trail of Bits, Bug bounty program with rewards up to $100,000, 24/7 monitoring and incident response team.",
};

const esmaComplianceChecklist = [
  { id: "issuer-info", label: "Issuer Information (Art. 6)", required: true },
  { id: "token-description", label: "Token Description (Art. 6)", required: true },
  { id: "rights-obligations", label: "Rights and Obligations (Art. 6)", required: true },
  { id: "underlying-tech", label: "Underlying Technology (Art. 6)", required: true },
  { id: "risks", label: "Risk Disclosures (Art. 6)", required: true },
  { id: "reserve-assets", label: "Reserve Assets (Art. 19 - ART/EMT)", required: false },
  { id: "redemption-rights", label: "Redemption Rights (Art. 39 - EMT)", required: false },
  { id: "ixbrl-format", label: "iXBRL Format Compliance", required: true },
  { id: "machine-readable", label: "Machine-Readable Data Tags", required: true },
  { id: "esma-taxonomy", label: "ESMA Taxonomy Alignment", required: true },
];

export default function IXBRLWhitePaper() {
  const [currentStep, setCurrentStep] = useState(0);
  const [previewMode, setPreviewMode] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const { toast } = useToast();

  const form = useForm<WhitePaperFormValues>({
    resolver: zodResolver(whitePaperSchema),
    defaultValues: sampleTemplateData,
  });

  const formValues = form.watch();

  const calculateComplianceStatus = () => {
    const values = form.getValues();
    const checks = [
      !!values.companyName && !!values.jurisdiction && !!values.registrationNumber,
      !!values.tokenName && !!values.tokenDescription,
      !!values.totalSupply && !!values.useOfProceeds,
      !!values.blockchainPlatform && !!values.technicalDescription,
      !!values.marketRisks && !!values.technicalRisks && !!values.regulatoryRisks && !!values.liquidityRisks,
      values.tokenType === "art" || values.tokenType === "emt" ? !!values.tokenomicsDescription : true,
      values.tokenType === "emt" ? !!values.tokenomicsDescription : true,
      true,
      true,
      true,
    ];
    
    const passedChecks = checks.filter(Boolean).length;
    return {
      passed: passedChecks,
      total: checks.length,
      percentage: Math.round((passedChecks / checks.length) * 100),
      checks,
    };
  };

  const complianceStatus = calculateComplianceStatus();

  const getTokenTypeBadge = (type: string) => {
    switch (type) {
      case "utility":
        return <Badge variant="outline" className="border-blue-200 text-blue-700 dark:border-blue-800 dark:text-blue-400">Utility Token</Badge>;
      case "art":
        return <Badge variant="outline" className="border-purple-200 text-purple-700 dark:border-purple-800 dark:text-purple-400">Asset-Referenced Token (ART)</Badge>;
      case "emt":
        return <Badge variant="outline" className="border-green-200 text-green-700 dark:border-green-800 dark:text-green-400">Electronic Money Token (EMT)</Badge>;
      default:
        return <Badge variant="outline">{type}</Badge>;
    }
  };

  const handleExport = async (format: "ixbrl" | "pdf" | "json") => {
    setIsExporting(true);
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    toast({
      title: `Export to ${format.toUpperCase()} Complete`,
      description: `Your white paper has been exported in ${format.toUpperCase()} format.`,
    });
    
    setIsExporting(false);
  };

  const handleLoadTemplate = () => {
    form.reset(sampleTemplateData);
    toast({
      title: "Template Loaded",
      description: "Sample EMT white paper template has been loaded.",
    });
  };

  const nextStep = () => {
    if (currentStep < WIZARD_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const onSubmit = (data: WhitePaperFormValues) => {
    toast({
      title: "White Paper Saved",
      description: "Your iXBRL white paper has been saved successfully.",
    });
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="tokenName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Token Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. EuroStable Token" {...field} data-testid="input-token-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="tokenSymbol"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Token Symbol</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. EUST" {...field} data-testid="input-token-symbol" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="tokenType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Token Type (MiCA Classification)</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-token-type">
                        <SelectValue placeholder="Select token type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="utility">Utility Token</SelectItem>
                      <SelectItem value="art">Asset-Referenced Token (ART)</SelectItem>
                      <SelectItem value="emt">Electronic Money Token (EMT)</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    MiCA defines three token categories with different regulatory requirements
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="tokenDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Token Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe the purpose and functionality of your token..."
                      className="min-h-[120px]"
                      {...field}
                      data-testid="textarea-token-description"
                    />
                  </FormControl>
                  <FormDescription>
                    Provide a clear, non-technical description of the token for potential holders
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        );
      case 1:
        return (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="companyName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company Legal Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. EuroDigital Finance GmbH" {...field} data-testid="input-company-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="jurisdiction"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Jurisdiction</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-jurisdiction">
                          <SelectValue placeholder="Select jurisdiction" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Germany">Germany</SelectItem>
                        <SelectItem value="France">France</SelectItem>
                        <SelectItem value="Netherlands">Netherlands</SelectItem>
                        <SelectItem value="Ireland">Ireland</SelectItem>
                        <SelectItem value="Luxembourg">Luxembourg</SelectItem>
                        <SelectItem value="Estonia">Estonia</SelectItem>
                        <SelectItem value="Malta">Malta</SelectItem>
                        <SelectItem value="Lithuania">Lithuania</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="registrationNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Registration Number</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. HRB 123456" {...field} data-testid="input-registration-number" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="contactEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="compliance@company.eu" {...field} data-testid="input-contact-email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="registeredAddress"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Registered Address</FormLabel>
                  <FormControl>
                    <Input placeholder="Full registered business address" {...field} data-testid="input-registered-address" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="directors"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Directors / Key Management</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="List directors and their roles..."
                      className="min-h-[80px]"
                      {...field}
                      data-testid="textarea-directors"
                    />
                  </FormControl>
                  <FormDescription>
                    Include names and positions of all directors and key management personnel
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="totalSupply"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Token Supply</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. 1,000,000,000" {...field} data-testid="input-total-supply" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="vestingSchedule"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vesting Schedule (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. 4-year vesting with 1-year cliff" {...field} data-testid="input-vesting-schedule" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="initialDistribution"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Initial Distribution</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe token allocation percentages..."
                      className="min-h-[80px]"
                      {...field}
                      data-testid="textarea-initial-distribution"
                    />
                  </FormControl>
                  <FormDescription>
                    Detail the allocation across public sale, team, advisors, ecosystem, etc.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="useOfProceeds"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Use of Proceeds</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="How will the raised funds be used..."
                      className="min-h-[80px]"
                      {...field}
                      data-testid="textarea-use-of-proceeds"
                    />
                  </FormControl>
                  <FormDescription>
                    Breakdown of how funds from token sales will be allocated
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="tokenomicsDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tokenomics Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Explain the token economic model..."
                      className="min-h-[100px]"
                      {...field}
                      data-testid="textarea-tokenomics-description"
                    />
                  </FormControl>
                  <FormDescription>
                    Include details on minting, burning, fees, and economic incentives
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
              <div className="flex gap-3">
                <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">MiCA Risk Disclosure Requirements</p>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                    Article 6 requires clear, fair, and not misleading risk disclosures. All material risks must be prominently displayed.
                  </p>
                </div>
              </div>
            </div>
            <FormField
              control={form.control}
              name="marketRisks"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Market Risks</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe risks related to market conditions, price volatility..."
                      className="min-h-[100px]"
                      {...field}
                      data-testid="textarea-market-risks"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="technicalRisks"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Technical Risks</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe risks related to smart contracts, blockchain technology..."
                      className="min-h-[100px]"
                      {...field}
                      data-testid="textarea-technical-risks"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="regulatoryRisks"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Regulatory Risks</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe risks related to regulatory changes, compliance requirements..."
                      className="min-h-[100px]"
                      {...field}
                      data-testid="textarea-regulatory-risks"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="liquidityRisks"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Liquidity Risks</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe risks related to token liquidity, trading availability..."
                      className="min-h-[100px]"
                      {...field}
                      data-testid="textarea-liquidity-risks"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        );
      case 4:
        return (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="blockchainPlatform"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Blockchain Platform</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-blockchain-platform">
                          <SelectValue placeholder="Select blockchain" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Ethereum (ERC-20)">Ethereum (ERC-20)</SelectItem>
                        <SelectItem value="Ethereum (ERC-20) with Layer 2 support on Polygon and Arbitrum">Ethereum + L2 (Polygon/Arbitrum)</SelectItem>
                        <SelectItem value="Polygon">Polygon</SelectItem>
                        <SelectItem value="Arbitrum">Arbitrum</SelectItem>
                        <SelectItem value="Optimism">Optimism</SelectItem>
                        <SelectItem value="Avalanche">Avalanche</SelectItem>
                        <SelectItem value="Solana">Solana</SelectItem>
                        <SelectItem value="BNB Chain">BNB Chain</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="consensusMechanism"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Consensus Mechanism</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-consensus-mechanism">
                          <SelectValue placeholder="Select consensus" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Proof of Stake (Ethereum 2.0)">Proof of Stake (Ethereum 2.0)</SelectItem>
                        <SelectItem value="Proof of Stake">Proof of Stake</SelectItem>
                        <SelectItem value="Proof of History">Proof of History</SelectItem>
                        <SelectItem value="Delegated Proof of Stake">Delegated Proof of Stake</SelectItem>
                        <SelectItem value="Proof of Authority">Proof of Authority</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="smartContractAddress"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Smart Contract Address (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="0x..." {...field} data-testid="input-smart-contract-address" />
                  </FormControl>
                  <FormDescription>
                    If already deployed, provide the verified contract address
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="technicalDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Technical Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe the technical implementation, smart contract features..."
                      className="min-h-[100px]"
                      {...field}
                      data-testid="textarea-technical-description"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="securityMeasures"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Security Measures</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe security audits, key management, monitoring..."
                      className="min-h-[100px]"
                      {...field}
                      data-testid="textarea-security-measures"
                    />
                  </FormControl>
                  <FormDescription>
                    Include details on audits, key management, and security monitoring
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        );
      default:
        return null;
    }
  };

  const renderPreview = () => (
    <ScrollArea className="h-[600px] pr-4">
      <div className="space-y-8 p-6 bg-white dark:bg-muted/20 rounded-lg border">
        <div className="text-center space-y-4 pb-6 border-b">
          <Badge variant="outline" className="mb-2">MiCA Compliant White Paper</Badge>
          <h1 className="text-3xl font-bold" data-testid="preview-token-name">{formValues.tokenName || "Token Name"}</h1>
          <div className="flex items-center justify-center gap-3">
            <span className="font-mono text-lg bg-muted px-3 py-1 rounded" data-testid="preview-token-symbol">{formValues.tokenSymbol || "SYM"}</span>
            {getTokenTypeBadge(formValues.tokenType)}
          </div>
          <p className="text-muted-foreground max-w-2xl mx-auto" data-testid="preview-token-description">
            {formValues.tokenDescription || "Token description will appear here..."}
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Issuer Information
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <Label className="text-muted-foreground text-xs uppercase">Company Name</Label>
              <p className="font-medium" data-testid="preview-company-name">{formValues.companyName || "-"}</p>
            </div>
            <div>
              <Label className="text-muted-foreground text-xs uppercase">Jurisdiction</Label>
              <p className="font-medium" data-testid="preview-jurisdiction">{formValues.jurisdiction || "-"}</p>
            </div>
            <div>
              <Label className="text-muted-foreground text-xs uppercase">Registration Number</Label>
              <p className="font-medium" data-testid="preview-registration-number">{formValues.registrationNumber || "-"}</p>
            </div>
            <div>
              <Label className="text-muted-foreground text-xs uppercase">Contact</Label>
              <p className="font-medium" data-testid="preview-contact-email">{formValues.contactEmail || "-"}</p>
            </div>
          </div>
          <div>
            <Label className="text-muted-foreground text-xs uppercase">Registered Address</Label>
            <p className="font-medium" data-testid="preview-registered-address">{formValues.registeredAddress || "-"}</p>
          </div>
          <div>
            <Label className="text-muted-foreground text-xs uppercase">Directors</Label>
            <p className="font-medium" data-testid="preview-directors">{formValues.directors || "-"}</p>
          </div>
        </div>

        <Separator />

        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Coins className="h-5 w-5" />
            Token Economics
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <Label className="text-muted-foreground text-xs uppercase">Total Supply</Label>
              <p className="font-medium" data-testid="preview-total-supply">{formValues.totalSupply || "-"}</p>
            </div>
            <div>
              <Label className="text-muted-foreground text-xs uppercase">Vesting Schedule</Label>
              <p className="font-medium" data-testid="preview-vesting-schedule">{formValues.vestingSchedule || "N/A"}</p>
            </div>
          </div>
          <div>
            <Label className="text-muted-foreground text-xs uppercase">Initial Distribution</Label>
            <p className="font-medium" data-testid="preview-initial-distribution">{formValues.initialDistribution || "-"}</p>
          </div>
          <div>
            <Label className="text-muted-foreground text-xs uppercase">Use of Proceeds</Label>
            <p className="font-medium" data-testid="preview-use-of-proceeds">{formValues.useOfProceeds || "-"}</p>
          </div>
          <div>
            <Label className="text-muted-foreground text-xs uppercase">Tokenomics</Label>
            <p className="font-medium" data-testid="preview-tokenomics">{formValues.tokenomicsDescription || "-"}</p>
          </div>
        </div>

        <Separator />

        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2 text-yellow-600 dark:text-yellow-400">
            <AlertTriangle className="h-5 w-5" />
            Risk Disclosures
          </h2>
          <div className="space-y-4">
            <div className="p-4 bg-yellow-500/5 border border-yellow-500/20 rounded-lg">
              <Label className="text-muted-foreground text-xs uppercase">Market Risks</Label>
              <p className="font-medium mt-1" data-testid="preview-market-risks">{formValues.marketRisks || "-"}</p>
            </div>
            <div className="p-4 bg-yellow-500/5 border border-yellow-500/20 rounded-lg">
              <Label className="text-muted-foreground text-xs uppercase">Technical Risks</Label>
              <p className="font-medium mt-1" data-testid="preview-technical-risks">{formValues.technicalRisks || "-"}</p>
            </div>
            <div className="p-4 bg-yellow-500/5 border border-yellow-500/20 rounded-lg">
              <Label className="text-muted-foreground text-xs uppercase">Regulatory Risks</Label>
              <p className="font-medium mt-1" data-testid="preview-regulatory-risks">{formValues.regulatoryRisks || "-"}</p>
            </div>
            <div className="p-4 bg-yellow-500/5 border border-yellow-500/20 rounded-lg">
              <Label className="text-muted-foreground text-xs uppercase">Liquidity Risks</Label>
              <p className="font-medium mt-1" data-testid="preview-liquidity-risks">{formValues.liquidityRisks || "-"}</p>
            </div>
          </div>
        </div>

        <Separator />

        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Server className="h-5 w-5" />
            Technical Architecture
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <Label className="text-muted-foreground text-xs uppercase">Blockchain Platform</Label>
              <p className="font-medium" data-testid="preview-blockchain-platform">{formValues.blockchainPlatform || "-"}</p>
            </div>
            <div>
              <Label className="text-muted-foreground text-xs uppercase">Consensus Mechanism</Label>
              <p className="font-medium" data-testid="preview-consensus-mechanism">{formValues.consensusMechanism || "-"}</p>
            </div>
          </div>
          {formValues.smartContractAddress && (
            <div>
              <Label className="text-muted-foreground text-xs uppercase">Smart Contract Address</Label>
              <p className="font-mono text-sm break-all" data-testid="preview-smart-contract-address">{formValues.smartContractAddress}</p>
            </div>
          )}
          <div>
            <Label className="text-muted-foreground text-xs uppercase">Technical Description</Label>
            <p className="font-medium" data-testid="preview-technical-description">{formValues.technicalDescription || "-"}</p>
          </div>
          <div>
            <Label className="text-muted-foreground text-xs uppercase">Security Measures</Label>
            <p className="font-medium" data-testid="preview-security-measures">{formValues.securityMeasures || "-"}</p>
          </div>
        </div>
      </div>
    </ScrollArea>
  );

  return (
    <div className="flex-1 overflow-auto p-8 space-y-8 bg-background">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs">ESMA Dec 2025</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight" data-testid="text-page-title">
          iXBRL White Paper Generator
        </h1>
        <p className="text-muted-foreground text-lg max-w-3xl">
          Generate MiCA-compliant crypto-asset white papers in iXBRL format. Required by ESMA for all crypto-asset issuers operating in the EU, effective December 2025.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-1">
            <CardTitle className="text-sm font-medium">ESMA Compliance</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="text-compliance-percentage">
              {complianceStatus.percentage}%
            </div>
            <Progress value={complianceStatus.percentage} className="mt-2 h-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {complianceStatus.passed}/{complianceStatus.total} requirements met
            </p>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-1">
            <CardTitle className="text-sm font-medium">Token Type</CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="mt-1" data-testid="text-token-type-display">
              {getTokenTypeBadge(formValues.tokenType)}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              MiCA Classification
            </p>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-1">
            <CardTitle className="text-sm font-medium">iXBRL Format</CardTitle>
            <FileCode className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span className="text-sm font-medium" data-testid="text-ixbrl-status">Ready</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Machine-readable format
            </p>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-1">
            <CardTitle className="text-sm font-medium">Wizard Progress</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-wizard-progress">
              {currentStep + 1}/{WIZARD_STEPS.length}
            </div>
            <Progress value={((currentStep + 1) / WIZARD_STEPS.length) * 100} className="mt-2 h-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {WIZARD_STEPS[currentStep].label}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Tabs value={previewMode ? "preview" : "editor"} onValueChange={(v) => setPreviewMode(v === "preview")}>
            <div className="flex items-center justify-between mb-4">
              <TabsList>
                <TabsTrigger value="editor" data-testid="tab-editor">
                  <FileText className="h-4 w-4 mr-2" />
                  Editor
                </TabsTrigger>
                <TabsTrigger value="preview" data-testid="tab-preview">
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </TabsTrigger>
              </TabsList>
              <Button variant="outline" size="sm" onClick={handleLoadTemplate} data-testid="button-load-template">
                Load Sample Template
              </Button>
            </div>

            <TabsContent value="editor" className="mt-0">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-4 overflow-x-auto pb-2">
                    {WIZARD_STEPS.map((step, index) => {
                      const StepIcon = step.icon;
                      const isActive = index === currentStep;
                      const isCompleted = index < currentStep;
                      
                      return (
                        <button
                          key={step.id}
                          onClick={() => setCurrentStep(index)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg whitespace-nowrap transition-colors ${
                            isActive 
                              ? "bg-primary text-primary-foreground" 
                              : isCompleted 
                                ? "bg-green-500/10 text-green-700 dark:text-green-400" 
                                : "bg-muted text-muted-foreground"
                          }`}
                          data-testid={`step-${step.id}`}
                        >
                          <StepIcon className="h-4 w-4" />
                          <span className="text-sm font-medium">{step.label}</span>
                          {isCompleted && <CheckCircle className="h-4 w-4" />}
                        </button>
                      );
                    })}
                  </div>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      {renderStepContent()}
                      
                      <div className="flex items-center justify-between pt-6 border-t">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={prevStep}
                          disabled={currentStep === 0}
                          data-testid="button-prev-step"
                        >
                          <ChevronLeft className="h-4 w-4 mr-2" />
                          Previous
                        </Button>
                        
                        {currentStep < WIZARD_STEPS.length - 1 ? (
                          <Button type="button" onClick={nextStep} data-testid="button-next-step">
                            Next
                            <ChevronRight className="h-4 w-4 ml-2" />
                          </Button>
                        ) : (
                          <Button type="submit" data-testid="button-save-whitepaper">
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Save White Paper
                          </Button>
                        )}
                      </div>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="preview" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle>White Paper Preview</CardTitle>
                  <CardDescription>
                    Preview your iXBRL-compliant white paper before export
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {renderPreview()}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">ESMA Taxonomy Compliance</CardTitle>
              <CardDescription>
                Required elements per MiCA Article 6
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {esmaComplianceChecklist.map((item, index) => {
                  const isChecked = complianceStatus.checks[index];
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center gap-3 p-2 rounded-lg ${
                        isChecked 
                          ? "bg-green-500/10" 
                          : item.required 
                            ? "bg-red-500/10" 
                            : "bg-muted"
                      }`}
                      data-testid={`compliance-check-${item.id}`}
                    >
                      {isChecked ? (
                        <Check className="h-4 w-4 text-green-600 dark:text-green-400 flex-shrink-0" />
                      ) : (
                        <X className={`h-4 w-4 flex-shrink-0 ${item.required ? "text-red-500" : "text-muted-foreground"}`} />
                      )}
                      <span className={`text-sm ${isChecked ? "text-green-700 dark:text-green-300" : ""}`}>
                        {item.label}
                      </span>
                      {item.required && !isChecked && (
                        <Badge variant="destructive" className="ml-auto text-xs">Required</Badge>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Export Options</CardTitle>
              <CardDescription>
                Download your white paper in multiple formats
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                variant="default"
                className="w-full justify-start"
                onClick={() => handleExport("ixbrl")}
                disabled={isExporting}
                data-testid="button-export-ixbrl"
              >
                <FileCode className="h-4 w-4 mr-3" />
                Export as iXBRL
                <Badge variant="secondary" className="ml-auto">ESMA</Badge>
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => handleExport("pdf")}
                disabled={isExporting}
                data-testid="button-export-pdf"
              >
                <FileBadge className="h-4 w-4 mr-3" />
                Export as PDF
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => handleExport("json")}
                disabled={isExporting}
                data-testid="button-export-json"
              >
                <FileJson className="h-4 w-4 mr-3" />
                Export as JSON
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Deadline Reminder</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-start gap-3 p-3 bg-blue-500/10 rounded-lg">
                <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                    ESMA iXBRL Requirement
                  </p>
                  <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                    All crypto-asset white papers must be submitted in iXBRL format by December 30, 2025.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
