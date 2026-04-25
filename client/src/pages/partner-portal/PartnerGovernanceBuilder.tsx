import { useState, useCallback, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Building2,
  Shield,
  FileText,
  Save,
  Download,
  Rocket,
  Plus,
  Trash2,
  Wallet,
  Users,
  FileCode,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Upload,
  Link as LinkIcon,
  Globe,
  Scale,
  Briefcase,
  Loader2,
} from "lucide-react";

interface ResellerManagedClient {
  id: string;
  clientName: string;
  clientType?: string;
  industry?: string;
  status?: string;
}

interface WalletAddress {
  id: string;
  address: string;
  label: string;
}

interface MultisigAddress {
  id: string;
  address: string;
  label: string;
  signersCount: number;
}

interface SmartContract {
  id: string;
  address: string;
  label: string;
  contractType: string;
}

interface PolicyDocument {
  id: string;
  uploaded: boolean;
  generatedFromTemplate: boolean;
}

interface GovernanceConfig {
  id?: string;
  clientId?: string;
  resellerId?: string;
  entityScope?: {
    legalEntityName?: string;
    entityType?: string;
    jurisdiction?: string;
    wallets?: WalletAddress[];
    multisigs?: MultisigAddress[];
    contracts?: SmartContract[];
  };
  riskProfile?: {
    frameworks?: string[];
    riskAppetite?: string;
    industryVertical?: string;
    autoGenerateControls?: boolean;
  };
  complianceRoadmap?: Record<string, unknown>;
  dataClassification?: Record<string, unknown>;
  reportingPreferences?: Record<string, unknown>;
  version?: number;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const entityTypes = [
  { value: "corporation", label: "Corporation" },
  { value: "llc", label: "LLC" },
  { value: "dao", label: "DAO" },
  { value: "foundation", label: "Foundation" },
  { value: "trust", label: "Trust" },
];

const jurisdictions = [
  { value: "us", label: "United States" },
  { value: "eu", label: "European Union" },
  { value: "uk", label: "United Kingdom" },
  { value: "cayman", label: "Cayman Islands" },
  { value: "bvi", label: "British Virgin Islands" },
  { value: "singapore", label: "Singapore" },
  { value: "switzerland", label: "Switzerland" },
  { value: "uae", label: "UAE" },
  { value: "nigeria", label: "Nigeria" },
  { value: "south_africa", label: "South Africa" },
  { value: "kenya", label: "Kenya" },
  { value: "ghana", label: "Ghana" },
];

const regulatoryFrameworks = [
  { id: "mica", label: "MiCA (EU Crypto)", description: "Markets in Crypto-Assets Regulation" },
  { id: "soc2", label: "SOC 2 Type II", description: "Service Organization Controls" },
  { id: "gdpr", label: "GDPR (Privacy)", description: "General Data Protection Regulation" },
  {
    id: "hipaa",
    label: "HIPAA (Healthcare)",
    description: "Health Insurance Portability and Accountability Act",
  },
  { id: "iso27001", label: "ISO 27001", description: "Information Security Management" },
  { id: "vasp", label: "VASP Requirements", description: "Virtual Asset Service Provider" },
  { id: "travel-rule", label: "Travel Rule", description: "FATF Travel Rule Compliance" },
  {
    id: "defi-custom",
    label: "Custom DeFi Framework",
    description: "Custom framework for DeFi protocols",
  },
  { id: "ndpa", label: "NDPA (Nigeria)", description: "Nigeria Data Protection Act 2023" },
  {
    id: "popia",
    label: "POPIA (South Africa)",
    description: "Protection of Personal Information Act",
  },
  { id: "ke-dpa", label: "KE-DPA (Kenya)", description: "Kenya Data Protection Act 2019" },
  {
    id: "ng-sec-vasp",
    label: "Nigeria SEC VASP",
    description: "SEC ARIP Registration Requirements",
  },
  {
    id: "za-fsca",
    label: "FSCA Crypto (SA)",
    description: "Financial Sector Conduct Authority Crypto Declaration",
  },
];

const industryVerticals = [
  { value: "exchange", label: "Exchange" },
  { value: "defi", label: "DeFi Protocol" },
  { value: "stablecoin", label: "Stablecoin Issuer" },
  { value: "nft", label: "NFT Marketplace" },
  { value: "dao", label: "DAO" },
  { value: "custodian", label: "Custodian" },
  { value: "traditional_finance", label: "Traditional Financial Institution" },
  { value: "payment_provider", label: "Payment Service Provider" },
  { value: "fintech_non_crypto", label: "FinTech (Non-Crypto)" },
];

const riskAppetites = [
  {
    value: "conservative",
    label: "Conservative",
    description: "Maximum controls, strictest compliance",
  },
  { value: "moderate", label: "Moderate", description: "Balanced approach to risk and compliance" },
  { value: "aggressive", label: "Aggressive", description: "Minimum viable compliance" },
];

const contractTypes = [
  { value: "token", label: "Token" },
  { value: "dex", label: "DEX" },
  { value: "lending", label: "Lending" },
  { value: "nft", label: "NFT" },
  { value: "staking", label: "Staking" },
  { value: "governance", label: "Governance" },
  { value: "other", label: "Other" },
];

const requiredPolicies = [
  {
    id: "key-management",
    label: "Key Management Policy",
    frameworks: ["soc2", "iso27001", "vasp"],
  },
  { id: "treasury", label: "Treasury Policy", frameworks: ["mica", "vasp", "defi-custom"] },
  {
    id: "incident-response",
    label: "Incident Response Policy",
    frameworks: ["soc2", "iso27001", "gdpr"],
  },
  { id: "data-retention", label: "Data Retention Policy", frameworks: ["gdpr", "hipaa"] },
  { id: "aml-kyc", label: "AML/KYC Policy", frameworks: ["mica", "vasp", "travel-rule"] },
  {
    id: "business-continuity",
    label: "Business Continuity Policy",
    frameworks: ["soc2", "iso27001"],
  },
];

export default function PartnerGovernanceBuilder() {
  const { toast } = useToast();
  const [selectedClient, setSelectedClient] = useState<string>("");
  const [activeTab, setActiveTab] = useState("entity-scope");

  const [legalEntityName, setLegalEntityName] = useState("");
  const [entityType, setEntityType] = useState("");
  const [jurisdiction, setJurisdiction] = useState("");
  const [wallets, setWallets] = useState<WalletAddress[]>([]);
  const [multisigs, setMultisigs] = useState<MultisigAddress[]>([]);
  const [contracts, setContracts] = useState<SmartContract[]>([]);

  const [selectedFrameworks, setSelectedFrameworks] = useState<string[]>([]);
  const [riskAppetite, setRiskAppetite] = useState("");
  const [industryVertical, setIndustryVertical] = useState("");
  const [autoGenerateControls, setAutoGenerateControls] = useState(true);

  const [policyDocuments, setPolicyDocuments] = useState<Record<string, PolicyDocument>>({});
  const [configVersion, setConfigVersion] = useState<number | undefined>(undefined);

  const {
    data: clients = [],
    isLoading: isLoadingClients,
    isError: clientsError,
  } = useQuery<ResellerManagedClient[]>({
    queryKey: ["/api/reseller/clients"],
  });

  const {
    data: governanceConfig,
    isLoading: isLoadingConfig,
    isError: configError,
    isFetching: isFetchingConfig,
  } = useQuery<GovernanceConfig>({
    queryKey: ["/api/reseller/clients", selectedClient, "governance", "active"],
    enabled: !!selectedClient,
  });

  useEffect(() => {
    if (governanceConfig) {
      const entityScope = governanceConfig.entityScope || {};
      const riskProfile = governanceConfig.riskProfile || {};

      setLegalEntityName(entityScope.legalEntityName || "");
      setEntityType(entityScope.entityType || "");
      setJurisdiction(entityScope.jurisdiction || "");
      setWallets(entityScope.wallets || []);
      setMultisigs(entityScope.multisigs || []);
      setContracts(entityScope.contracts || []);

      setSelectedFrameworks(riskProfile.frameworks || []);
      setRiskAppetite(riskProfile.riskAppetite || "");
      setIndustryVertical(riskProfile.industryVertical || "");
      setAutoGenerateControls(riskProfile.autoGenerateControls ?? true);

      setConfigVersion(governanceConfig.version);
    } else if (selectedClient) {
      setLegalEntityName("");
      setEntityType("");
      setJurisdiction("");
      setWallets([]);
      setMultisigs([]);
      setContracts([]);
      setSelectedFrameworks([]);
      setRiskAppetite("");
      setIndustryVertical("");
      setAutoGenerateControls(true);
      setPolicyDocuments({});
      setConfigVersion(undefined);
    }
  }, [governanceConfig, selectedClient]);

  const saveConfigMutation = useMutation({
    mutationFn: async (config: {
      entityScope: GovernanceConfig["entityScope"];
      riskProfile: GovernanceConfig["riskProfile"];
      version?: number;
      resellerId?: string;
    }) => {
      const response = await apiRequest(
        "PUT",
        `/api/reseller/clients/${selectedClient}/governance`,
        config,
      );
      return response.json();
    },
    onMutate: async (newConfig) => {
      await queryClient.cancelQueries({
        queryKey: ["/api/reseller/clients", selectedClient, "governance", "active"],
      });

      const previousConfig = queryClient.getQueryData<GovernanceConfig>([
        "/api/reseller/clients",
        selectedClient,
        "governance",
        "active",
      ]);

      queryClient.setQueryData<GovernanceConfig>(
        ["/api/reseller/clients", selectedClient, "governance", "active"],
        (old) => ({
          ...old,
          ...newConfig,
          version: (old?.version || 0) + 1,
        }),
      );

      return { previousConfig };
    },
    onError: (error: Error, _newConfig, context) => {
      if (context?.previousConfig) {
        queryClient.setQueryData(
          ["/api/reseller/clients", selectedClient, "governance", "active"],
          context.previousConfig,
        );
      }

      if (error.message.includes("409")) {
        toast({
          title: "Version Conflict",
          description: "This configuration has been modified by another user",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error Saving",
          description: error.message || "Failed to save configuration",
          variant: "destructive",
        });
      }
    },
    onSuccess: (data) => {
      setConfigVersion(data.version);
      queryClient.invalidateQueries({
        queryKey: ["/api/reseller/clients", selectedClient, "governance"],
      });
      toast({
        title: "Draft Saved",
        description: "Governance program configuration saved.",
      });
    },
  });

  const addWallet = () => {
    setWallets([...wallets, { id: `wallet-${Date.now()}`, address: "", label: "" }]);
  };

  const removeWallet = (id: string) => {
    setWallets(wallets.filter((w) => w.id !== id));
  };

  const updateWallet = (id: string, field: keyof WalletAddress, value: string) => {
    setWallets(wallets.map((w) => (w.id === id ? { ...w, [field]: value } : w)));
  };

  const addMultisig = () => {
    setMultisigs([
      ...multisigs,
      { id: `multisig-${Date.now()}`, address: "", label: "", signersCount: 3 },
    ]);
  };

  const removeMultisig = (id: string) => {
    setMultisigs(multisigs.filter((m) => m.id !== id));
  };

  const updateMultisig = (id: string, field: keyof MultisigAddress, value: string | number) => {
    setMultisigs(multisigs.map((m) => (m.id === id ? { ...m, [field]: value } : m)));
  };

  const addContract = () => {
    setContracts([
      ...contracts,
      { id: `contract-${Date.now()}`, address: "", label: "", contractType: "" },
    ]);
  };

  const removeContract = (id: string) => {
    setContracts(contracts.filter((c) => c.id !== id));
  };

  const updateContract = (id: string, field: keyof SmartContract, value: string) => {
    setContracts(contracts.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  const toggleFramework = (frameworkId: string) => {
    setSelectedFrameworks((prev) =>
      prev.includes(frameworkId) ? prev.filter((f) => f !== frameworkId) : [...prev, frameworkId],
    );
  };

  const getRequiredPoliciesForFrameworks = useCallback(() => {
    return requiredPolicies.filter((policy) =>
      policy.frameworks.some((f) => selectedFrameworks.includes(f)),
    );
  }, [selectedFrameworks]);

  const isPolicyComplete = (policyId: string) => {
    const doc = policyDocuments[policyId];
    return doc?.uploaded || doc?.generatedFromTemplate;
  };

  const handleUploadPolicy = (policyId: string) => {
    setPolicyDocuments((prev) => ({
      ...prev,
      [policyId]: { id: policyId, uploaded: true, generatedFromTemplate: false },
    }));
    toast({
      title: "Document Uploaded",
      description: "Policy document has been uploaded successfully.",
    });
  };

  const handleGenerateFromTemplate = (policyId: string) => {
    setPolicyDocuments((prev) => ({
      ...prev,
      [policyId]: { id: policyId, uploaded: false, generatedFromTemplate: true },
    }));
    toast({
      title: "Template Generated",
      description: "Policy document generated from template.",
    });
  };

  const calculateEntityScopeProgress = () => {
    let completed = 0;
    const total = 4;
    if (legalEntityName) completed++;
    if (entityType) completed++;
    if (jurisdiction) completed++;
    if (wallets.length > 0 || multisigs.length > 0 || contracts.length > 0) completed++;
    return Math.round((completed / total) * 100);
  };

  const calculateRiskProfileProgress = () => {
    let completed = 0;
    const total = 3;
    if (selectedFrameworks.length > 0) completed++;
    if (riskAppetite) completed++;
    if (industryVertical) completed++;
    return Math.round((completed / total) * 100);
  };

  const calculatePolicyProgress = () => {
    const required = getRequiredPoliciesForFrameworks();
    if (required.length === 0) return 0;
    const completed = required.filter((p) => isPolicyComplete(p.id)).length;
    return Math.round((completed / required.length) * 100);
  };

  const calculateOverallProgress = () => {
    const entityProgress = calculateEntityScopeProgress();
    const riskProgress = calculateRiskProfileProgress();
    const policyProgress = calculatePolicyProgress();
    return Math.round((entityProgress + riskProgress + policyProgress) / 3);
  };

  const handleSaveDraft = () => {
    if (!selectedClient) {
      toast({
        title: "No Client Selected",
        description: "Please select a client before saving.",
        variant: "destructive",
      });
      return;
    }

    saveConfigMutation.mutate({
      entityScope: {
        legalEntityName,
        entityType,
        jurisdiction,
        wallets,
        multisigs,
        contracts,
      },
      riskProfile: {
        frameworks: selectedFrameworks,
        riskAppetite,
        industryVertical,
        autoGenerateControls,
      },
      version: configVersion,
      resellerId: "default-reseller",
    });
  };

  const handleInitializeProgram = () => {
    if (!selectedClient) {
      toast({
        title: "No Client Selected",
        description: "Please select a client before initializing.",
        variant: "destructive",
      });
      return;
    }
    if (calculateOverallProgress() < 50) {
      toast({
        title: "Incomplete Configuration",
        description: "Please complete at least 50% of the configuration",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Program Initialized",
      description: "Governance program created successfully.",
    });
  };

  const handleExportConfig = () => {
    const config = {
      client: selectedClient,
      entityScope: {
        legalEntityName,
        entityType,
        jurisdiction,
        wallets,
        multisigs,
        contracts,
      },
      riskProfile: {
        frameworks: selectedFrameworks,
        riskAppetite,
        industryVertical,
        autoGenerateControls,
      },
      policies: policyDocuments,
      version: configVersion,
    };
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `governance-config-${selectedClient || "draft"}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast({
      title: "Configuration Exported",
      description: "JSON configuration has been downloaded.",
    });
  };

  const getRecommendedNextSteps = () => {
    const steps = [];
    if (!selectedClient) steps.push("Select a client to configure");
    if (!legalEntityName) steps.push("Enter legal entity name");
    if (!entityType) steps.push("Select entity type");
    if (!jurisdiction) steps.push("Select jurisdiction");
    if (wallets.length === 0) steps.push("Add at least one wallet address");
    if (selectedFrameworks.length === 0) steps.push("Select regulatory frameworks");
    if (!riskAppetite) steps.push("Define risk appetite");
    if (!industryVertical) steps.push("Select industry vertical");
    const requiredPoliciesForFrameworks = getRequiredPoliciesForFrameworks();
    const missingPolicies = requiredPoliciesForFrameworks.filter((p) => !isPolicyComplete(p.id));
    if (missingPolicies.length > 0) {
      steps.push(`Upload or generate ${missingPolicies.length} missing policies`);
    }
    return steps.slice(0, 5);
  };

  const isLoading = isLoadingClients || (selectedClient && isLoadingConfig);
  const isSaving = saveConfigMutation.isPending;

  return (
    <div className="flex gap-6">
      {" "}
      <div className="flex-1 space-y-6">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">
            {" "}
            Governance Program Builder
          </h1>{" "}
          <p className="text-muted-foreground">Configure client governance infrastructure</p>{" "}
        </div>{" "}
        <Card>
          {" "}
          <CardHeader className="pb-4">
            {" "}
            <CardTitle className="text-base flex items-center gap-2">
              {" "}
              <Users className="h-4 w-4" /> Client Selection
              {isFetchingConfig && selectedClient && (
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              )}
            </CardTitle>{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            {isLoadingClients ? (
              <Skeleton className="h-10 w-full max-w-md" data-testid="skeleton-client-select" />
            ) : clientsError ? (
              <div
                className="flex items-center gap-2 text-destructive text-sm"
                data-testid="error-clients"
              >
                {" "}
                <AlertCircle className="h-4 w-4 shrink-0" /> Failed to load clients. Please refresh
                the page.
              </div>
            ) : (
              <Select value={selectedClient} onValueChange={setSelectedClient}>
                {" "}
                <SelectTrigger className="w-full max-w-md" data-testid="select-client">
                  {" "}
                  <SelectValue placeholder="Select a client to configure" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {clients.map((client) => (
                    <SelectItem
                      key={client.id}
                      value={client.id}
                      data-testid={`select-client-${client.id}`}
                    >
                      {" "}
                      {client.clientName}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>
            )}
            {configVersion !== undefined && (
              <p className="text-xs text-muted-foreground mt-2">
                {" "}
                Configuration version: {configVersion}
              </p>
            )}
          </CardContent>{" "}
        </Card>{" "}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          {" "}
          <TabsList className="grid w-full grid-cols-3">
            {" "}
            <TabsTrigger
              value="entity-scope"
              data-testid="tab-entity-scope"
              className="flex items-center gap-2"
            >
              {" "}
              <Building2 className="h-4 w-4" />{" "}
              <span className="hidden sm:inline">Entity Scope</span>{" "}
            </TabsTrigger>{" "}
            <TabsTrigger
              value="risk-profile"
              data-testid="tab-risk-profile"
              className="flex items-center gap-2"
            >
              {" "}
              <Shield className="h-4 w-4" />{" "}
              <span className="hidden sm:inline">Risk Profile</span>{" "}
            </TabsTrigger>{" "}
            <TabsTrigger
              value="policy-setup"
              data-testid="tab-policy-setup"
              className="flex items-center gap-2"
            >
              {" "}
              <FileText className="h-4 w-4" />{" "}
              <span className="hidden sm:inline">Policy Setup</span>{" "}
            </TabsTrigger>{" "}
          </TabsList>{" "}
          <TabsContent value="entity-scope" className="space-y-6 mt-6">
            {" "}
            {isLoadingConfig && selectedClient ? (
              <div className="space-y-6">
                {" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <Skeleton className="h-5 w-48" /> <Skeleton className="h-4 w-64 mt-2" />{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <div className="grid gap-4 sm:grid-cols-2">
                      {" "}
                      <Skeleton className="h-10 w-full" /> <Skeleton className="h-10 w-full" />{" "}
                    </div>{" "}
                    <Skeleton className="h-10 w-full max-w-md" />{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </div>
            ) : configError ? (
              <div
                className="flex items-center gap-2 py-8 text-destructive justify-center"
                data-testid="error-governance-config"
              >
                {" "}
                <AlertCircle className="h-5 w-5 shrink-0" />{" "}
                <span className="text-sm">
                  Failed to load governance configuration. Please try again.
                </span>{" "}
              </div>
            ) : (
              <>
                {" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-base flex items-center gap-2">
                      {" "}
                      <Scale className="h-4 w-4" /> Legal Entity Information
                    </CardTitle>{" "}
                    <CardDescription>Define the legal structure of the</CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <div className="grid gap-4 sm:grid-cols-2">
                      {" "}
                      <div className="space-y-2">
                        {" "}
                        <Label htmlFor="legal-entity-name">Legal Entity Name</Label>{" "}
                        <Input
                          id="legal-entity-name"
                          placeholder="Enter legal entity name"
                          value={legalEntityName}
                          onChange={(e) => setLegalEntityName(e.target.value)}
                          data-testid="input-legal-entity-name"
                        />{" "}
                      </div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <Label htmlFor="entity-type">Entity Type</Label>{" "}
                        <Select value={entityType} onValueChange={setEntityType}>
                          {" "}
                          <SelectTrigger id="entity-type" data-testid="select-entity-type">
                            {" "}
                            <SelectValue placeholder="Select entity type" />{" "}
                          </SelectTrigger>{" "}
                          <SelectContent>
                            {" "}
                            {entityTypes.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {" "}
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>{" "}
                        </Select>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="jurisdiction">Jurisdiction</Label>{" "}
                      <Select value={jurisdiction} onValueChange={setJurisdiction}>
                        {" "}
                        <SelectTrigger
                          id="jurisdiction"
                          className="max-w-md"
                          data-testid="select-jurisdiction"
                        >
                          {" "}
                          <SelectValue placeholder="Select jurisdiction" />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          {jurisdictions.map((j) => (
                            <SelectItem key={j.value} value={j.value}>
                              {" "}
                              <div className="flex items-center gap-2">
                                {" "}
                                <Globe className="h-4 w-4 text-muted-foreground" /> {j.label}
                              </div>{" "}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-base flex items-center gap-2">
                      {" "}
                      <Wallet className="h-4 w-4" /> Corporate Wallet Addresses
                    </CardTitle>{" "}
                    <CardDescription>
                      Add corporate wallet addresses with labels
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    {wallets.map((wallet) => (
                      <div key={wallet.id} className="flex items-center gap-2">
                        {" "}
                        <Input
                          placeholder="Wallet address (0x...)"
                          value={wallet.address}
                          onChange={(e) => updateWallet(wallet.id, "address", e.target.value)}
                          className="flex-1 font-mono text-sm"
                          data-testid={`input-wallet-address-${wallet.id}`}
                        />{" "}
                        <Input
                          placeholder="Label"
                          value={wallet.label}
                          onChange={(e) => updateWallet(wallet.id, "label", e.target.value)}
                          className="w-40"
                          data-testid={`input-wallet-label-${wallet.id}`}
                        />{" "}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeWallet(wallet.id)}
                          data-testid={`button-remove-wallet-${wallet.id}`}
                        >
                          {" "}
                          <Trash2 className="h-4 w-4" />{" "}
                        </Button>{" "}
                      </div>
                    ))}
                    <Button variant="outline" onClick={addWallet} data-testid="button-add-wallet">
                      {" "}
                      <Plus className="h-4 w-4 mr-2" /> Add Wallet
                    </Button>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-base flex items-center gap-2">
                      {" "}
                      <Users className="h-4 w-4" /> Multisig Addresses
                    </CardTitle>{" "}
                    <CardDescription>
                      Add multisig addresses with signer counts
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    {multisigs.map((multisig) => (
                      <div key={multisig.id} className="flex items-center gap-2 flex-wrap">
                        {" "}
                        <Input
                          placeholder="Multisig address (0x...)"
                          value={multisig.address}
                          onChange={(e) => updateMultisig(multisig.id, "address", e.target.value)}
                          className="flex-1 min-w-[200px] font-mono text-sm"
                          data-testid={`input-multisig-address-${multisig.id}`}
                        />{" "}
                        <Input
                          placeholder="Label"
                          value={multisig.label}
                          onChange={(e) => updateMultisig(multisig.id, "label", e.target.value)}
                          className="w-32"
                          data-testid={`input-multisig-label-${multisig.id}`}
                        />{" "}
                        <Input
                          type="number"
                          placeholder="Signers"
                          value={multisig.signersCount}
                          onChange={(e) =>
                            updateMultisig(
                              multisig.id,
                              "signersCount",
                              parseInt(e.target.value) || 0,
                            )
                          }
                          className="w-20"
                          data-testid={`input-multisig-signers-${multisig.id}`}
                        />{" "}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeMultisig(multisig.id)}
                          data-testid={`button-remove-multisig-${multisig.id}`}
                        >
                          {" "}
                          <Trash2 className="h-4 w-4" />{" "}
                        </Button>{" "}
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      onClick={addMultisig}
                      data-testid="button-add-multisig"
                    >
                      {" "}
                      <Plus className="h-4 w-4 mr-2" /> Add Multisig
                    </Button>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-base flex items-center gap-2">
                      {" "}
                      <FileCode className="h-4 w-4" /> Smart Contract Addresses
                    </CardTitle>{" "}
                    <CardDescription>
                      Add smart contract addresses with contract
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    {contracts.map((contract) => (
                      <div key={contract.id} className="flex items-center gap-2 flex-wrap">
                        {" "}
                        <Input
                          placeholder="Contract address (0x...)"
                          value={contract.address}
                          onChange={(e) => updateContract(contract.id, "address", e.target.value)}
                          className="flex-1 min-w-[200px] font-mono text-sm"
                          data-testid={`input-contract-address-${contract.id}`}
                        />{" "}
                        <Input
                          placeholder="Label"
                          value={contract.label}
                          onChange={(e) => updateContract(contract.id, "label", e.target.value)}
                          className="w-32"
                          data-testid={`input-contract-label-${contract.id}`}
                        />{" "}
                        <Select
                          value={contract.contractType}
                          onValueChange={(value) =>
                            updateContract(contract.id, "contractType", value)
                          }
                        >
                          {" "}
                          <SelectTrigger
                            className="w-32"
                            data-testid={`select-contract-type-${contract.id}`}
                          >
                            {" "}
                            <SelectValue placeholder="Type" />{" "}
                          </SelectTrigger>{" "}
                          <SelectContent>
                            {" "}
                            {contractTypes.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {" "}
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>{" "}
                        </Select>{" "}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeContract(contract.id)}
                          data-testid={`button-remove-contract-${contract.id}`}
                        >
                          {" "}
                          <Trash2 className="h-4 w-4" />{" "}
                        </Button>{" "}
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      onClick={addContract}
                      data-testid="button-add-contract"
                    >
                      {" "}
                      <Plus className="h-4 w-4 mr-2" /> Add Contract
                    </Button>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                {(wallets.length > 0 || multisigs.length > 0 || contracts.length > 0) && (
                  <Card>
                    {" "}
                    <CardHeader>
                      {" "}
                      <CardTitle className="text-base flex items-center gap-2">
                        {" "}
                        <LinkIcon className="h-4 w-4" /> Entity Relationship Preview
                      </CardTitle>{" "}
                      <CardDescription>Visual overview of connected entities</CardDescription>{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <div className="border rounded-md p-4 bg-muted/30">
                        {" "}
                        <div className="flex flex-col items-center gap-4">
                          {" "}
                          <div className="flex items-center gap-2 p-3 rounded-md bg-background border">
                            {" "}
                            <Building2 className="h-5 w-5 text-primary" />{" "}
                            <span className="font-medium">{legalEntityName || "Legal Entity"}</span>{" "}
                            {entityType && (
                              <Badge variant="outline">
                                {" "}
                                {entityTypes.find((t) => t.value === entityType)?.label}
                              </Badge>
                            )}
                          </div>{" "}
                          <div className="h-6 w-px bg-border" />{" "}
                          <div className="flex flex-wrap justify-center gap-3">
                            {" "}
                            {wallets.length > 0 && (
                              <div className="flex items-center gap-2 p-2 rounded-md bg-background border">
                                {" "}
                                <Wallet className="h-4 w-4 text-blue-500" />{" "}
                                <span className="text-sm">
                                  {wallets.length} Wallet{wallets.length !== 1 && "s"}
                                </span>{" "}
                              </div>
                            )}
                            {multisigs.length > 0 && (
                              <div className="flex items-center gap-2 p-2 rounded-md bg-background border">
                                {" "}
                                <Users className="h-4 w-4 text-green-500" />{" "}
                                <span className="text-sm">
                                  {multisigs.length} Multisig{multisigs.length !== 1 && "s"}
                                </span>{" "}
                              </div>
                            )}
                            {contracts.length > 0 && (
                              <div className="flex items-center gap-2 p-2 rounded-md bg-background border">
                                {" "}
                                <FileCode className="h-4 w-4 text-purple-500" />{" "}
                                <span className="text-sm">
                                  {contracts.length} Contract{contracts.length !== 1 && "s"}
                                </span>{" "}
                              </div>
                            )}
                          </div>{" "}
                        </div>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>
                )}
              </>
            )}
          </TabsContent>{" "}
          <TabsContent value="risk-profile" className="space-y-6 mt-6">
            {" "}
            {isLoadingConfig && selectedClient ? (
              <div className="space-y-6">
                {" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <Skeleton className="h-5 w-48" /> <Skeleton className="h-4 w-64 mt-2" />{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="grid gap-4 sm:grid-cols-2">
                      {" "}
                      {[1, 2, 3, 4].map((i) => (
                        <Skeleton key={i} className="h-20 w-full" />
                      ))}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </div>
            ) : (
              <>
                {" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-base flex items-center gap-2">
                      {" "}
                      <Shield className="h-4 w-4" /> Regulatory Frameworks
                    </CardTitle>{" "}
                    <CardDescription>Select applicable regulatory frameworks</CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="grid gap-4 sm:grid-cols-2">
                      {" "}
                      {regulatoryFrameworks.map((framework) => (
                        <div
                          key={framework.id}
                          className="flex items-start gap-3 p-3 rounded-md border hover-elevate cursor-pointer"
                          onClick={() => toggleFramework(framework.id)}
                          data-testid={`checkbox-framework-${framework.id}`}
                        >
                          {" "}
                          <Checkbox
                            checked={selectedFrameworks.includes(framework.id)}
                            onCheckedChange={() => toggleFramework(framework.id)}
                          />{" "}
                          <div className="flex-1">
                            {" "}
                            <div className="font-medium text-sm">{framework.label}</div>{" "}
                            <div className="text-xs text-muted-foreground">
                              {framework.description}
                            </div>{" "}
                          </div>{" "}
                        </div>
                      ))}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-base flex items-center gap-2">
                      {" "}
                      <Briefcase className="h-4 w-4" /> Risk Configuration
                    </CardTitle>{" "}
                    <CardDescription>
                      Define risk appetite and industry classification
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-6">
                    {" "}
                    <div className="space-y-3">
                      {" "}
                      <Label>Risk Appetite</Label>{" "}
                      <div className="grid gap-3 sm:grid-cols-3">
                        {" "}
                        {riskAppetites.map((appetite) => (
                          <div
                            key={appetite.value}
                            className={`p-4 rounded-md border cursor-pointer hover-elevate ${
                              riskAppetite === appetite.value ? "border-primary bg-primary/5" : ""
                            }`}
                            onClick={() => setRiskAppetite(appetite.value)}
                            data-testid={`radio-risk-appetite-${appetite.value}`}
                          >
                            {" "}
                            <div className="font-medium text-sm">{appetite.label}</div>{" "}
                            <div className="text-xs text-muted-foreground mt-1">
                              {appetite.description}
                            </div>{" "}
                          </div>
                        ))}
                      </div>{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label htmlFor="industry-vertical">Industry Vertical</Label>{" "}
                      <Select value={industryVertical} onValueChange={setIndustryVertical}>
                        {" "}
                        <SelectTrigger
                          id="industry-vertical"
                          className="max-w-md"
                          data-testid="select-industry-vertical"
                        >
                          {" "}
                          <SelectValue placeholder="Select industry vertical" />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          {industryVerticals.map((vertical) => (
                            <SelectItem key={vertical.value} value={vertical.value}>
                              {" "}
                              {vertical.label}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                    <div className="flex items-center justify-between p-4 rounded-md border">
                      {" "}
                      <div>
                        {" "}
                        <div className="font-medium text-sm">Auto-generate Controls</div>{" "}
                        <div className="text-xs text-muted-foreground">
                          {" "}
                          Automatically seed relevant controls from selected frameworks
                        </div>{" "}
                      </div>{" "}
                      <Switch
                        checked={autoGenerateControls}
                        onCheckedChange={setAutoGenerateControls}
                        data-testid="switch-auto-generate-controls"
                      />{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </>
            )}
          </TabsContent>{" "}
          <TabsContent value="policy-setup" className="space-y-6 mt-6">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-base flex items-center gap-2">
                  {" "}
                  <FileText className="h-4 w-4" /> Required Policies
                </CardTitle>{" "}
                <CardDescription>
                  {" "}
                  {selectedFrameworks.length === 0
                    ? "Select regulatory frameworks to see required policies"
                    : `Based on selected frameworks: ${selectedFrameworks.length} framework${selectedFrameworks.length !== 1 ? "s" : ""}`}
                </CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                {selectedFrameworks.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    {" "}
                    <Shield className="h-12 w-12 mx-auto mb-3 opacity-50" />{" "}
                    <p>
                      Select regulatory frameworks in the Risk Profile tab to see required policies
                    </p>{" "}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {" "}
                    {getRequiredPoliciesForFrameworks().map((policy) => {
                      const isComplete = isPolicyComplete(policy.id);
                      return (
                        <div
                          key={policy.id}
                          className="flex items-center justify-between gap-4 p-4 rounded-md border"
                          data-testid={`policy-item-${policy.id}`}
                        >
                          {" "}
                          <div className="flex items-center gap-3">
                            {" "}
                            {isComplete ? (
                              <CheckCircle2 className="h-5 w-5 text-green-500" />
                            ) : (
                              <AlertCircle className="h-5 w-5 text-amber-500" />
                            )}
                            <div>
                              {" "}
                              <div className="font-medium text-sm">{policy.label}</div>{" "}
                              <div className="text-xs text-muted-foreground">
                                {" "}
                                Required for:{" "}
                                {policy.frameworks
                                  .filter((f) => selectedFrameworks.includes(f))
                                  .map((f) => regulatoryFrameworks.find((rf) => rf.id === f)?.label)
                                  .join(", ")}
                              </div>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-2 flex-wrap">
                            {" "}
                            {isComplete ? (
                              <Badge
                                variant="outline"
                                className="bg-green-500/10 text-green-600 dark:text-green-400"
                              >
                                {" "}
                                Complete
                              </Badge>
                            ) : (
                              <>
                                {" "}
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleUploadPolicy(policy.id)}
                                  data-testid={`button-upload-policy-${policy.id}`}
                                >
                                  {" "}
                                  <Upload className="h-4 w-4 mr-1" /> Upload
                                </Button>{" "}
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleGenerateFromTemplate(policy.id)}
                                  data-testid={`button-generate-policy-${policy.id}`}
                                >
                                  {" "}
                                  <FileText className="h-4 w-4 mr-1" /> Generate
                                </Button>{" "}
                              </>
                            )}
                          </div>{" "}
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>{" "}
            </Card>{" "}
            {selectedFrameworks.length > 0 && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="text-base flex items-center gap-2">
                    {" "}
                    <Shield className="h-4 w-4" /> Policy Gap Analysis
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-4">
                    {" "}
                    <div className="flex items-center justify-between">
                      {" "}
                      <span className="text-sm font-medium">Policy Completion</span>{" "}
                      <span className="text-sm text-muted-foreground">
                        {" "}
                        {
                          getRequiredPoliciesForFrameworks().filter((p) => isPolicyComplete(p.id))
                            .length
                        }{" "}
                        of {getRequiredPoliciesForFrameworks().length} policies
                      </span>{" "}
                    </div>{" "}
                    <Progress value={calculatePolicyProgress()} data-testid="progress-policies" />{" "}
                    <div className="flex items-center gap-4 text-sm">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <div className="h-3 w-3 rounded-full bg-green-500" />{" "}
                        <span>Complete</span>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <div className="h-3 w-3 rounded-full bg-amber-500" />{" "}
                        <span>Missing</span>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
          </TabsContent>{" "}
        </Tabs>{" "}
        <div className="flex items-center gap-3 flex-wrap">
          {" "}
          <Button
            variant="outline"
            onClick={handleSaveDraft}
            disabled={isSaving || !selectedClient}
            data-testid="button-save-draft"
          >
            {" "}
            {isSaving ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            {isSaving ? "Saving..." : "Save Draft"}
          </Button>{" "}
          <Button
            onClick={handleInitializeProgram}
            disabled={!selectedClient}
            data-testid="button-initialize-program"
          >
            {" "}
            <Rocket className="h-4 w-4 mr-2" /> Initialize Program
          </Button>{" "}
          <Button variant="outline" onClick={handleExportConfig} data-testid="button-export-config">
            {" "}
            <Download className="h-4 w-4 mr-2" /> Export Configuration
          </Button>{" "}
        </div>{" "}
      </div>{" "}
      <div className="w-72 shrink-0 hidden lg:block">
        {" "}
        <div className="sticky top-6 space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader className="pb-3">
              {" "}
              <CardTitle className="text-base">Program Readiness</CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="space-y-2">
                {" "}
                <div className="flex items-center justify-between text-sm">
                  {" "}
                  <span>Overall Progress</span>{" "}
                  <span className="font-medium">{calculateOverallProgress()}%</span>{" "}
                </div>{" "}
                <Progress value={calculateOverallProgress()} data-testid="progress-overall" />{" "}
              </div>{" "}
              <div className="space-y-3 pt-2">
                {" "}
                <div className="flex items-center justify-between text-sm">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Building2 className="h-4 w-4 text-muted-foreground" />{" "}
                    <span>Entity Scope</span>{" "}
                  </div>{" "}
                  <Badge
                    variant="outline"
                    className={
                      calculateEntityScopeProgress() === 100 ? "bg-green-500/10 text-green-600" : ""
                    }
                    data-testid="badge-entity-progress"
                  >
                    {" "}
                    {calculateEntityScopeProgress()}%
                  </Badge>{" "}
                </div>{" "}
                <div className="flex items-center justify-between text-sm">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Shield className="h-4 w-4 text-muted-foreground" />{" "}
                    <span>Risk Profile</span>{" "}
                  </div>{" "}
                  <Badge
                    variant="outline"
                    className={
                      calculateRiskProfileProgress() === 100 ? "bg-green-500/10 text-green-600" : ""
                    }
                    data-testid="badge-risk-progress"
                  >
                    {" "}
                    {calculateRiskProfileProgress()}%
                  </Badge>{" "}
                </div>{" "}
                <div className="flex items-center justify-between text-sm">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <FileText className="h-4 w-4 text-muted-foreground" />{" "}
                    <span>Policy Setup</span>{" "}
                  </div>{" "}
                  <Badge
                    variant="outline"
                    className={
                      calculatePolicyProgress() === 100 ? "bg-green-500/10 text-green-600" : ""
                    }
                    data-testid="badge-policy-progress"
                  >
                    {" "}
                    {calculatePolicyProgress()}%
                  </Badge>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader className="pb-3">
              {" "}
              <CardTitle className="text-base">Recommended Next Steps</CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="space-y-3">
                {" "}
                {getRecommendedNextSteps().map((step, index) => (
                  <div key={index} className="flex items-start gap-2 text-sm">
                    {" "}
                    <ArrowRight className="h-4 w-4 mt-0.5 text-primary shrink-0" />{" "}
                    <span className="text-muted-foreground">{step}</span>{" "}
                  </div>
                ))}
                {getRecommendedNextSteps().length === 0 && (
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    {" "}
                    <CheckCircle2 className="h-4 w-4" /> <span>All steps completed!</span>{" "}
                  </div>
                )}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
